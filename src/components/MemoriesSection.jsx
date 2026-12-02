import React, { useEffect, useRef, useState } from 'react';
import { useMindly } from '../context/MindlyContext';

const PREFERRED_RECORDING_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4'
];

const getRecorderOptions = () => {
  const supportedType = PREFERRED_RECORDING_TYPES.find(type =>
    typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)
  );
  return supportedType ? { mimeType: supportedType } : undefined;
};

const RecallCardForm = ({ onClose, onSave, initialCard }) => {
  const [file, setFile] = useState(null);
  const [personName, setPersonName] = useState(initialCard?.person_name || '');
  const [relationship, setRelationship] = useState(initialCard?.relationship || '');
  const [recording, setRecording] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [recordingState, setRecordingState] = useState('idle');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, [previewUrl]);

  const stopTracks = () => streamRef.current?.getTracks().forEach(track => track.stop());
  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage('Voice recording is not supported by this browser. You can still save the photo.');
      return;
    }
    try {
      setMessage('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      // Each browser supports a different set of recordable audio containers.
      // When none of our preferred types works, let the browser select its own default.
      const recorder = new MediaRecorder(stream, getRecorderOptions());
      recorderRef.current = recorder;
      recorder.ondataavailable = event => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const actualMimeType = recorder.mimeType || chunksRef.current.find(chunk => chunk.type)?.type || '';
        const blob = actualMimeType
          ? new Blob(chunksRef.current, { type: actualMimeType })
          : new Blob(chunksRef.current);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setRecording(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        setRecordingState('ready');
        stopTracks();
      };
      recorder.start();
      setRecordingState('recording');
    } catch (error) {
      setMessage(error?.name === 'NotAllowedError'
        ? 'Microphone access was blocked. Allow microphone access in your browser settings, then try again.'
        : 'We could not start the microphone. Please check that a microphone is connected.');
    }
  };
  const stopRecording = () => recorderRef.current?.state === 'recording' && recorderRef.current.stop();
  const submit = async (event) => {
    event.preventDefault();
    if (initialCard) {
      setSaving(true);
      try { await onSave({ personName, relationship }); onClose(); } catch (err) { setMessage(err.message || 'Could not update the card.'); } finally { setSaving(false); }
      return;
    }
    if (!file) return setMessage('Please choose a family photo.');
    setSaving(true);
    try { await onSave({ file, personName, relationship, audioBlob: recording, audioMimeType: recording?.type }); onClose(); } catch (err) { setMessage(err.message || 'Could not save the recall card.'); } finally { setSaving(false); }
  };

  return <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <form onSubmit={submit} className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-4">
      <div className="flex justify-between items-center border-b-2 border-surface-variant pb-3"><h3 className="font-headline-md text-headline-md text-on-surface">{initialCard ? 'Edit Family Recall card' : 'Create Family Recall card'}</h3><button type="button" onClick={onClose} className="p-1 rounded-full"><span className="material-symbols-outlined">close</span></button></div>
      {message && <div className="bg-error-container text-on-error-container text-sm font-bold p-3 rounded-xl">{message}</div>}
      <div><label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">{initialCard ? 'Replace family photo (optional)' : 'Family photo (JPEG, PNG, WebP or GIF; max 50 MB)'}</label><input required={!initialCard} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full text-sm" /></div>
      <div><label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">Person's name</label><input required value={personName} onChange={e => setPersonName(e.target.value)} placeholder="e.g. Priya Patel" className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm" /></div>
      <div><label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">Relationship to the senior</label><input required value={relationship} onChange={e => setRelationship(e.target.value)} placeholder="e.g. Granddaughter" className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm" /></div>
      {!initialCard && <div className="bg-surface-container-low rounded-xl p-4"><p className="font-label-bold text-sm text-on-surface mb-2">Personal voice message <span className="font-normal text-on-surface-variant">(optional)</span></p>{recordingState === 'recording' ? <button type="button" onClick={stopRecording} className="w-full bg-error text-on-error font-label-bold py-3 rounded-xl tactile-button">Stop recording</button> : <button type="button" onClick={startRecording} className="w-full bg-secondary-fixed text-on-secondary-fixed font-label-bold py-3 rounded-xl tactile-button">{recording ? 'Re-record voice message' : 'Start recording'}</button>}{previewUrl && <div className="mt-3 flex items-center gap-2"><audio src={previewUrl} controls className="w-full" /><span className="text-xs text-primary font-bold">Preview</span></div>}<p className="text-xs text-on-surface-variant mt-2">Record a short greeting in your own voice.</p></div>}
      <div className="flex gap-3 mt-1"><button type="button" onClick={onClose} className="flex-1 bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button">Cancel</button><button disabled={saving} className="flex-1 bg-primary-container text-on-primary-container font-label-bold py-3 rounded-xl tactile-button disabled:opacity-60">{saving ? 'Saving...' : 'Save card'}</button></div>
    </form>
  </div>;
};

export const MemoriesSection = ({ canUpload = false }) => {
  const { memories, uploadMemory, uploadRecallCard, updateRecallCard, deleteMemory, authUser } = useMindly();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [album, setAlbum] = useState('Family Album');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isRecallOpen, setIsRecallOpen] = useState(false);
  const [editingRecall, setEditingRecall] = useState(null);
  const recallCards = memories.filter(memory => memory.is_recall_card);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg('Please select a photo or video file.');
      return;
    }
    setErrorMsg('');
    setUploading(true);
    try {
      await uploadMemory({ file, title, description, album });
      setFile(null);
      setTitle('');
      setDescription('');
      setAlbum('Family Album');
      setIsUploadOpen(false);
    } catch (err) {
      setErrorMsg(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (e, mem) => {
    e.stopPropagation();
    await deleteMemory(mem);
    if (selectedMemory?.id === mem.id) {
      setSelectedMemory(null);
    }
  };

  return (
    <section className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.05)] border-2 border-surface-container-high/60 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              photo_library
            </span>
          </div>
          <div>
            <h3 className="font-headline-md text-[22px] text-on-surface font-bold leading-tight">
              Family Memories
            </h3>
            <p className="text-xs text-on-surface-variant">
              {memories.length} {memories.length === 1 ? 'memory' : 'memories'} shared
            </p>
          </div>
        </div>

        {canUpload && (
          <div className="flex gap-2"><button type="button" onClick={() => setIsRecallOpen(true)} className="bg-primary-container text-on-primary-container font-label-bold text-sm px-4 py-2.5 rounded-xl tactile-button border-on-primary-fixed-variant flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-lg">face</span><span>Recall card</span></button><button type="button" onClick={() => setIsUploadOpen(true)} className="bg-secondary-fixed text-on-secondary-fixed font-label-bold text-sm px-3 py-2.5 rounded-xl tactile-button flex items-center cursor-pointer" aria-label="Share media"><span className="material-symbols-outlined text-lg">add_a_photo</span></button></div>
        )}
      </div>

      {memories.length === 0 ? (
        <div className="bg-surface-container-low rounded-2xl p-6 text-center border border-outline-variant/50">
          <span className="material-symbols-outlined text-4xl text-outline mb-2">
            collections
          </span>
          <p className="font-body-md text-sm text-on-surface-variant">
            {canUpload
              ? 'No photos or videos shared yet. Tap "Share Media" to upload a cherished memory.'
              : 'No family photos or videos shared yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {memories.map((mem) => {
            const isOwn = mem.uploader_id === authUser?.id;
            return (
              <div
                key={mem.id}
                onClick={() => setSelectedMemory(mem)}
                className="group relative rounded-2xl overflow-hidden border-2 border-surface-variant bg-surface-container-low cursor-pointer hover:border-primary transition-all aspect-square"
              >
                {mem.signedUrl ? (
                  mem.file_type === 'video' ? (
                    <div className="w-full h-full relative bg-black flex items-center justify-center">
                      <video
                        src={mem.signedUrl}
                        className="w-full h-full object-cover opacity-80"
                        muted
                        playsInline
                      />
                      <span className="material-symbols-outlined text-white text-4xl absolute drop-shadow-md">
                        play_circle
                      </span>
                    </div>
                  ) : (
                    <img
                      src={mem.signedUrl}
                      alt={mem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-outline">
                    <span className="material-symbols-outlined text-3xl">broken_image</span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2.5">
                  <p className="text-white font-label-bold text-xs truncate">{mem.title}</p>
                </div>

                {canUpload && isOwn && (
                  <div className="absolute top-2 right-2 flex gap-1">{mem.is_recall_card && <button type="button" onClick={(e) => { e.stopPropagation(); setEditingRecall(mem); }} aria-label={`Edit ${mem.title}`} className="w-7 h-7 rounded-full bg-white text-on-surface flex items-center justify-center shadow"><span className="material-symbols-outlined text-sm">edit</span></button>}<button type="button" onClick={(e) => handleDelete(e, mem)} aria-label={`Delete ${mem.title}`} className="w-7 h-7 rounded-full bg-error text-on-error flex items-center justify-center opacity-90 hover:opacity-100 shadow"><span className="material-symbols-outlined text-sm">delete</span></button></div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {canUpload && <p className="text-xs text-on-surface-variant">{recallCards.length} family photo{recallCards.length === 1 ? '' : 's'} ready for Family Recall. Only linked family and the senior can view these private files.</p>}

      {isRecallOpen && <RecallCardForm onClose={() => setIsRecallOpen(false)} onSave={uploadRecallCard} />}
      {editingRecall && <RecallCardForm initialCard={editingRecall} onClose={() => setEditingRecall(null)} onSave={(data) => updateRecallCard(editingRecall, data)} />}

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadSubmit}
            className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex justify-between items-center border-b-2 border-surface-variant pb-3">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Share Photo or Video
              </h3>
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {errorMsg && (
              <div className="bg-error-container text-on-error-container text-xs font-bold p-3 rounded-xl">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Photo or Video (Max 50 MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-on-surface file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-secondary-fixed file:text-on-secondary-fixed hover:file:bg-secondary-container"
                required
              />
            </div>

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sunday Garden Tea"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Description
              </label>
              <textarea
                rows={2}
                placeholder="Add a warm note about this memory..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Album
              </label>
              <input
                type="text"
                placeholder="Family Album"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="flex-1 bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button border-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="flex-1 bg-primary-container text-on-primary-container font-label-bold py-3 rounded-xl tactile-button border-on-primary-fixed-variant disabled:opacity-60"
              >
                {uploading ? 'Uploading...' : 'Upload Memory'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lightbox Modal for Viewing Photo / Playing Video */}
      {selectedMemory && (
        <div
          onClick={() => setSelectedMemory(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <div className="bg-black flex items-center justify-center max-h-[60vh]">
              {selectedMemory.file_type === 'video' ? (
                <video
                  src={selectedMemory.signedUrl}
                  controls
                  autoPlay
                  className="max-h-[60vh] w-full"
                />
              ) : (
                <img
                  src={selectedMemory.signedUrl}
                  alt={selectedMemory.title}
                  className="max-h-[60vh] w-full object-contain"
                />
              )}
            </div>
            <div className="p-5 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-label-bold uppercase tracking-wider text-primary">
                    {selectedMemory.album || 'Family Album'}
                  </span>
                  <h4 className="font-headline-md text-headline-md text-on-surface">
                    {selectedMemory.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMemory(null)}
                  className="p-1.5 rounded-full hover:bg-surface-container-high text-on-surface-variant"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              {selectedMemory.description && (
                <p className="font-body-md text-sm text-on-surface-variant">
                  {selectedMemory.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

