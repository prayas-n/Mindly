import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useMindly } from '../../context/MindlyContext';
import { LevelCompleteModal } from '../../components/LevelCompleteModal';
import { LEVELS } from '../../data/levels';
import { speechService } from '../../utils/speechService';
import { getTranslations, localizeQuestion } from '../../utils/translations';
import confetti from 'canvas-confetti';

const RecallState = ({ setScreen, icon, title, message }) => (
  <div className="bg-[#f9f9f6] text-[#2b2b2b] font-body-md min-h-screen flex items-center justify-center p-6">
    <div className="max-w-md w-full bg-white rounded-3xl border-2 border-[#e5e5e0] shadow-md p-7 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-green-100 text-[#46a302] flex items-center justify-center">
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h1 className="font-display font-extrabold text-2xl mb-2">{title}</h1>
      <p className="text-[#6b7280] leading-relaxed mb-6">{message}</p>
      <button onClick={() => setScreen('journey')} className="tactile-btn tactile-btn-primary w-full bg-[#58cc02] border-2 border-[#46a302] text-white font-display font-extrabold py-3 rounded-2xl cursor-pointer">Back to activities</button>
    </div>
  </div>
);

// Stable per-question shuffle: the answer order changes between questions/levels,
// but does not reshuffle while a senior is considering an answer.
const shuffleOptions = (people, seedText) => {
  let seed = [...seedText].reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 0);
  const shuffled = [...people];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    seed = ((seed * 1664525) + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export const FamilyRecallGame = ({ levelId }) => {
  const { setScreen, completeCurrentLevel, startLevel, streak, selectedLanguage, memories, memoriesLoading, memoriesError } = useMindly();
  const currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const t = getTranslations(selectedLanguage);

  // These are the only people this game can use: actual, private Family Recall
  // cards for the active senior. Sorting establishes a stable five-card set.
  const selectedRecallCards = useMemo(() => memories
    .filter(memory => memory.is_recall_card && memory.person_name && memory.relationship && memory.signedUrl)
    .sort((a, b) => `${a.upload_date || ''}-${a.id}`.localeCompare(`${b.upload_date || ''}-${b.id}`))
    .slice(0, 5), [memories]);

  // Rotate the same selected people by level; no placeholders or newly uploaded
  // sixth-plus cards are introduced into any round.
  const questions = useMemo(() => {
    if (!selectedRecallCards.length) return [];
    const offset = (Math.max(levelId, 1) - 1) % selectedRecallCards.length;
    const roundCards = [...selectedRecallCards.slice(offset), ...selectedRecallCards.slice(0, offset)];
    return roundCards.map(card => {
      // One correct person plus no more than three real family members. This
      // naturally produces 2 or 3 choices when fewer cards exist.
      const optionPeople = shuffleOptions(
        [card, ...roundCards.filter(person => person.id !== card.id).slice(0, 3)],
        `${levelId}-${card.id}`
      );
      const options = optionPeople.map((person, optionIndex) => ({
        id: `recall-${card.id}-${person.id}`,
        letter: String.fromCharCode(65 + optionIndex),
        relation: person.relationship,
        name: person.person_name
      }));
      return localizeQuestion({
        id: `uploaded-${card.id}`,
        correctOptionId: `recall-${card.id}-${card.id}`,
        personName: card.person_name,
        relationship: card.relationship,
        location: `${card.relationship} of your family`,
        clue: `This is ${card.person_name}, your ${card.relationship}. Take your time and listen to their greeting.`,
        photoUrl: card.signedUrl,
        audioUrl: card.audioSignedUrl,
        options
      }, selectedLanguage);
    });
  }, [levelId, selectedLanguage, selectedRecallCards]);

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [answeredState, setAnsweredState] = useState(null); // null | 'correct' | 'incorrect'
  const [showClueModal, setShowClueModal] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [totalChecks, setTotalChecks] = useState(0);
  const startTimeRef = useRef(Date.now());
  const audioRef = useRef(null);

  const currentQ = questions[currentQIndex] || questions[0];
  const totalQuestions = questions.length;
  const progressPercent = totalQuestions ? Math.round(((currentQIndex + 1) / totalQuestions) * 100) : 0;

  // Stop audio on unmount or question change
  useEffect(() => {
    speechService.stop();
    audioRef.current?.pause();
    return () => {
      speechService.stop();
    };
  }, []);

  // Reset question interaction state on index change
  useEffect(() => {
    speechService.stop();
    audioRef.current?.pause();
    setSelectedOptionId(null);
    setAnsweredState(null);
    setShowClueModal(false);
    setIsPlayingAudio(false);
  }, [currentQIndex, levelId, selectedLanguage]);

  // Audio / Speech Synthesis for "Listen Voice" with language-appropriate voice
  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      speechService.stop();
      audioRef.current?.pause();
      setIsPlayingAudio(false);
      return;
    }

    if (currentQ.audioUrl) {
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = 0;
      audio.play().then(() => setIsPlayingAudio(true)).catch(() => setIsPlayingAudio(false));
      return;
    }

    setIsPlayingAudio(true);
    setIsPlayingAudio(false);
  };

  const playTone = (freq, duration) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("AudioContext not supported", e);
    }
  };

  const handleSelectOption = (optId) => {
    if (answeredState === 'correct') return;
    setSelectedOptionId(optId);
    setAnsweredState(null);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId) return;
    setTotalChecks(prev => prev + 1);

    if (selectedOptionId === currentQ.correctOptionId) {
      // Correct!
      setAnsweredState('correct');
      playTone(587.33, 0.4); // D5 chime
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch (e) {}
    } else {
      // Incorrect
      setWrongChecks(prev => prev + 1);
      setAnsweredState('incorrect');
      playTone(293.66, 0.3);
    }
  };

  const handleNext = () => {
    speechService.stop();
    if (currentQIndex + 1 < totalQuestions) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      const checks = Math.max(totalChecks, 1);
      const accuracy = Math.max(0, Math.min(100, Math.round(((checks - wrongChecks) / checks) * 100)));
      const completionTimeSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      completeCurrentLevel({
        levelId,
        gameType: 'family-recall',
        score: accuracy,
        accuracy,
        completionTimeSeconds
      });
      setShowCompleteModal(true);
    }
  };

  const handleSkip = () => {
    speechService.stop();
    handleNext();
  };

  const handleContinueNextLevel = () => {
    speechService.stop();
    setShowCompleteModal(false);
    const nextLevelId = Math.min(levelId + 1, 20);
    startLevel(nextLevelId);
  };

  const handleReplay = () => {
    speechService.stop();
    setShowCompleteModal(false);
    setCurrentQIndex(0);
    setSelectedOptionId(null);
    setAnsweredState(null);
  };

  if (memoriesLoading) {
    return <RecallState setScreen={setScreen} icon="hourglass_top" title="Loading family photos" message="Please wait while we securely load your family’s recall cards." />;
  }

  if (memoriesError) {
    return <RecallState setScreen={setScreen} icon="error" title="Family Recall could not load" message={memoriesError} />;
  }

  if (!questions.length) {
    return <RecallState setScreen={setScreen} icon="photo_library" title="No family recall cards yet" message="Ask a linked family member to add a family photo and voice message. Only real family cards will appear here." />;
  }

  if (selectedRecallCards.length === 1) {
    return <RecallState setScreen={setScreen} icon="groups" title="Add one more family member" message="Family Recall needs at least two uploaded family members before it can offer a choice. Ask a linked family member to add another recall card." />;
  }

  return (
    <div className="bg-[#f9f9f6] text-[#2b2b2b] font-body-md antialiased min-h-screen flex flex-col justify-between select-none">
      
      {/* Top Header / Navigation */}
      <header className="sticky top-0 z-30 bg-[#f9f9f6]/95 backdrop-blur-md px-4 sm:px-8 pt-4 pb-3 border-b border-[#e5e5e0]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 sm:gap-6">
          {/* Close / Back Button */}
          <button
            onClick={() => {
              speechService.stop();
              setScreen('journey');
            }}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-white border-2 border-[#e5e5e0] text-[#6b7280] hover:bg-gray-100 active:bg-gray-200 transition-all cursor-pointer shadow-sm flex-shrink-0"
            aria-label="Exit Game"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>

          {/* Progress Bar */}
          <div className="flex-1 max-w-2xl px-2">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#6b7280] mb-1.5">
              <span className="font-display tracking-wide uppercase text-[12px] sm:text-xs text-[#46a302] font-extrabold">
                {t.familySpotlightTitle} • {t.levelLabel(levelId)}
              </span>
              <span>{t.questionCounter(currentQIndex + 1, totalQuestions)}</span>
            </div>
            <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden p-0.5 border border-gray-300">
              <div
                className="bg-[#58cc02] h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Streak Badge */}
          <div className="flex items-center gap-1.5 bg-amber-50 border-2 border-amber-200 px-3.5 py-1.5 rounded-full text-amber-700 font-bold text-sm sm:text-base shadow-sm flex-shrink-0">
            <span className="material-symbols-outlined text-xl text-amber-500 icon-fill">
              local_fire_department
            </span>
            <span>{streak}</span>
          </div>
        </div>
      </header>

      {/* Main Game Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col justify-center">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT COLUMN (Photo Card & Voice Clues) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            
            {/* Family Member Photo Card */}
            <div className="relative bg-white rounded-3xl p-4 sm:p-5 border-2 border-[#e5e5e0] tactile-card w-full max-w-[360px] sm:max-w-[400px] shadow-md">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner">
                {currentQ.audioUrl && <audio ref={audioRef} src={currentQ.audioUrl} onEnded={() => setIsPlayingAudio(false)} onPause={() => setIsPlayingAudio(false)} />}
                <img
                  src={currentQ.photoUrl}
                  alt="Family member portrait"
                  className="w-full h-full object-cover"
                />
                
                {currentQ.audioUrl ? (
                  <button
                    onClick={handlePlayVoice}
                    className={`absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm hover:bg-white text-[#2b2b2b] px-4 py-2 rounded-full text-sm font-bold border border-gray-200 shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${isPlayingAudio ? 'ring-2 ring-[#1cb0f6] bg-blue-50 text-[#1cb0f6]' : ''}`}
                    title="Play or pause this person's recorded voice"
                  >
                    <span className={`material-symbols-outlined text-lg ${isPlayingAudio ? 'text-[#1cb0f6] animate-pulse' : 'text-[#1cb0f6]'}`}>{isPlayingAudio ? 'pause' : 'volume_up'}</span>
                    <span>{isPlayingAudio ? t.listening : t.listenVoice}</span>
                  </button>
                ) : (
                  <span className="absolute bottom-3 right-3 bg-white/95 text-[#6b7280] px-3 py-2 rounded-full text-xs font-bold border border-gray-200 shadow-lg">No voice message yet</span>
                )}
              </div>

              {/* Relationship Location & Clue Toggle */}
              <div className="mt-3 px-1 flex items-center justify-between text-sm text-[#6b7280]">
                <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <span className="material-symbols-outlined text-base text-emerald-600 icon-fill">
                    verified
                  </span>
                  {currentQ.location}
                </span>
                <button
                  onClick={() => setShowClueModal(prev => !prev)}
                  className="text-[#1cb0f6] font-bold hover:underline flex items-center gap-1 text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">lightbulb</span>
                  {showClueModal ? t.hideClue : t.clue}
                </button>
              </div>

              {/* Expandable Clue Tip */}
              {showClueModal && (
                <div className="mt-3 p-3 bg-amber-50/90 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900 animate-fade-in flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-lg text-amber-600 flex-shrink-0 mt-0.5">
                    tips_and_updates
                  </span>
                  <p className="leading-snug">{currentQ.clue}</p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN (Question & 4 Multiple Choice Option Buttons) */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full">
            
            {/* Question Headline */}
            <div className="text-left mb-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-100 text-[#46a302] text-xs sm:text-sm font-bold font-display uppercase tracking-wider mb-2">
                <span className="material-symbols-outlined text-base">face</span>
                {t.whoIsThis}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#2b2b2b] tracking-tight">
                {t.canYouName}
              </h1>
              <p className="text-base text-[#6b7280] mt-1">
                {t.takeYourTime}
              </p>
            </div>

            {/* 4 Multiple Choice Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full mb-6">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isCorrect = answeredState !== null && opt.id === currentQ.correctOptionId;
                const isWrongSelection = answeredState === 'incorrect' && isSelected;

                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`tactile-btn text-left p-4 sm:p-5 rounded-2xl flex flex-col justify-between transition-all group relative overflow-hidden cursor-pointer min-h-[96px] ${
                      isCorrect
                        ? 'tactile-btn-primary bg-green-50 border-2 border-[#58cc02]'
                        : isWrongSelection
                        ? 'bg-amber-50 border-2 border-amber-500'
                        : isSelected
                        ? 'tactile-btn-selected bg-blue-50 border-2 border-[#1cb0f6]'
                        : 'bg-white border-2 border-[#e5e5e0] hover:border-gray-300 hover:bg-gray-50/60 active:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full mb-1.5">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs sm:text-sm font-black font-display ${
                          isCorrect
                            ? 'bg-[#58cc02] text-white'
                            : isSelected
                            ? 'bg-[#1cb0f6] text-white'
                            : 'bg-gray-100 text-[#6b7280]'
                        }`}
                      >
                        {opt.letter}
                      </span>
                      {(isSelected || isCorrect) && (
                        <span
                          className={`material-symbols-outlined text-xl ${
                            isCorrect
                              ? 'text-[#58cc02]'
                              : isWrongSelection
                              ? 'text-amber-600'
                              : 'text-[#1cb0f6]'
                          }`}
                        >
                          {isCorrect ? 'check_circle' : isWrongSelection ? 'help' : 'check_circle'}
                        </span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`text-xs uppercase font-extrabold tracking-wider block mb-0.5 ${
                          isCorrect
                            ? 'text-[#46a302]'
                            : isSelected
                            ? 'text-[#1cb0f6]'
                            : 'text-[#6b7280]'
                        }`}
                      >
                        {opt.relation}
                      </span>
                      <span className="text-lg sm:text-xl font-display font-extrabold text-[#2b2b2b] leading-tight">
                        {opt.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Feedback Message Bar */}
            {answeredState === 'correct' && (
              <div className="w-full p-4 bg-green-100/90 border-2 border-[#58cc02] text-green-900 rounded-2xl flex items-center gap-3 mb-4 animate-bounce shadow-sm">
                <span className="material-symbols-outlined text-3xl text-[#46a302] icon-fill flex-shrink-0">
                  task_alt
                </span>
                <div className="text-base font-bold">
                  {t.correctBanner(currentQ.personName, currentQ.relationship)}
                </div>
              </div>
            )}

            {answeredState === 'incorrect' && (
              <div className="w-full p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-2xl flex items-center gap-3 mb-4 animate-fade-in shadow-sm">
                <span className="material-symbols-outlined text-3xl text-amber-600 flex-shrink-0">
                  lightbulb
                </span>
                <div className="text-sm">
                  {t.incorrectBanner}
                </div>
              </div>
            )}

            {/* In-column Desktop Action Buttons */}
            <div className="hidden lg:flex items-center gap-4 mt-2">
              <button
                onClick={handleSkip}
                className="tactile-btn bg-gray-100 border-2 border-gray-200 text-[#6b7280] font-bold px-6 py-4 rounded-2xl text-base flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
              >
                {t.skip}
              </button>

              {answeredState === 'correct' ? (
                <button
                  onClick={handleNext}
                  className="tactile-btn tactile-btn-primary flex-1 bg-[#58cc02] border-2 border-[#46a302] text-white font-display font-extrabold text-xl py-4 px-8 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#52be02] transition-all cursor-pointer shadow-lg"
                >
                  <span>{currentQIndex + 1 === totalQuestions ? t.completeLevel : t.continue}</span>
                  <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                </button>
              ) : (
                <button
                  onClick={handleCheckAnswer}
                  disabled={!selectedOptionId}
                  className={`tactile-btn flex-1 font-display font-extrabold text-xl py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedOptionId
                      ? 'tactile-btn-primary bg-[#58cc02] border-2 border-[#46a302] text-white hover:bg-[#52be02] shadow-lg'
                      : 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
                  }`}
                >
                  <span>{t.checkAnswer}</span>
                  <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                </button>
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Bottom Sticky Action Bar (For Mobile & Smaller Displays) */}
      <footer className="lg:hidden z-30 bg-white border-t-2 border-[#e5e5e0] p-4 shadow-lg sticky bottom-0">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button
            onClick={handleSkip}
            className="tactile-btn bg-gray-100 border-2 border-gray-200 text-[#6b7280] font-bold px-4 py-3.5 rounded-2xl text-sm flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
          >
            {t.skip}
          </button>

          {answeredState === 'correct' ? (
            <button
              onClick={handleNext}
              className="tactile-btn tactile-btn-primary flex-1 bg-[#58cc02] border-2 border-[#46a302] text-white font-display font-extrabold text-lg py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#52be02] transition-all cursor-pointer"
            >
              <span>{currentQIndex + 1 === totalQuestions ? t.completeLevel : t.continue}</span>
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </button>
          ) : (
            <button
              onClick={handleCheckAnswer}
              disabled={!selectedOptionId}
              className={`tactile-btn flex-1 font-display font-extrabold text-lg py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                selectedOptionId
                  ? 'tactile-btn-primary bg-[#58cc02] border-2 border-[#46a302] text-white hover:bg-[#52be02]'
                  : 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
              }`}
            >
              <span>{t.checkAnswer}</span>
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </button>
          )}
        </div>
      </footer>

      {/* Level Completion Modal */}
      <LevelCompleteModal
        isOpen={showCompleteModal}
        level={currentLevel}
        onContinue={handleContinueNextLevel}
        onReplay={handleReplay}
      />

    </div>
  );
};
