import React, { useState } from 'react';

export const SpeedDialModal = ({ isOpen, onClose, contactType, contactNumber, contactName }) => {
  const [callState, setCallState] = useState('calling'); // 'calling' | 'connected'

  if (!isOpen) return null;

  const isEmergency = contactType === 'police' || contactType === 'hospital';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl flex flex-col items-center gap-4 animate-fade-in">
        {/* Animated Avatar / Icon */}
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center text-white ${
            contactType === 'police'
              ? 'bg-secondary border-4 border-secondary-fixed'
              : contactType === 'hospital'
              ? 'bg-error border-4 border-error-container'
              : 'bg-primary border-4 border-primary-container'
          } animate-pulse`}
        >
          <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: '"FILL" 1' }}>
            {contactType === 'police' ? 'local_police' : contactType === 'hospital' ? 'ambulance' : 'phone_in_talk'}
          </span>
        </div>

        <div>
          <span className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant">
            {isEmergency ? 'Emergency Speed Dial' : 'Family Speed Dial'}
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface mt-1">
            {contactName || (contactType === 'police' ? 'Police Department' : 'Emergency Hospital')}
          </h3>
          <p className="font-headline-lg text-primary font-bold mt-1 tracking-wider">
            {contactNumber}
          </p>
        </div>

        <p className="font-body-md text-sm text-on-surface-variant bg-surface-container-low px-4 py-2 rounded-lg border border-surface-variant">
          {callState === 'calling' ? 'Connecting to speed dial contact...' : 'Call active in demonstration mode.'}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 w-full mt-2">
          <a
            href={`tel:${contactNumber}`}
            className="w-full bg-primary-container text-on-primary-container font-label-bold py-3 rounded-xl tactile-button border-on-primary-fixed-variant flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">call</span>
            Dial Number Directly
          </a>

          <button
            onClick={onClose}
            className="w-full bg-error text-on-error font-label-bold py-3 rounded-xl tactile-button border-[#93000a] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">call_end</span>
            End Call
          </button>
        </div>
      </div>
    </div>
  );
};
