import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';

const PRESET_MESSAGES = [
  "You're doing fantastic today! Keep going! 🌟",
  "So proud of your progress! Love from family! ❤️",
  "Great job completing your morning routine! ☀️",
  "Sending you warm thoughts and big smiles! 😊",
  "Every step forward is a victory! 🏆"
];

export const EncouragementModal = ({ isOpen, onClose }) => {
  const { sendEncouragement, currentUser } = useMindly();
  const [selectedPreset, setSelectedPreset] = useState(PRESET_MESSAGES[0]);
  const [customText, setCustomText] = useState('');

  if (!isOpen) return null;

  const handleSend = () => {
    const messageToSend = customText.trim() || selectedPreset;
    sendEncouragement(messageToSend);
    setCustomText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex justify-between items-center border-b-2 border-surface-variant pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              volunteer_activism
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Send Encouragement
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <p className="font-body-md text-sm text-on-surface-variant">
          Choose a heartfelt message to inspire {currentUser?.name || 'your loved one'} today:
        </p>

        {/* Preset list */}
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
          {PRESET_MESSAGES.map((msg, i) => (
            <button
              key={i}
              onClick={() => { setSelectedPreset(msg); setCustomText(''); }}
              className={`p-3 rounded-xl text-left font-body-md text-sm border-2 transition-all ${
                selectedPreset === msg && !customText
                  ? 'border-primary bg-primary-container/20 text-on-surface font-bold'
                  : 'border-surface-variant bg-surface-container-low text-on-surface-variant hover:border-outline-variant'
              }`}
            >
              {msg}
            </button>
          ))}
        </div>

        {/* Custom text */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant">
            Or write your own:
          </label>
          <input
            type="text"
            placeholder="Type your message..."
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 font-body-md text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-2">
          <button
            onClick={onClose}
            className="flex-1 bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button border-outline"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="flex-1 bg-primary-container text-on-primary-container font-label-bold py-3 rounded-xl tactile-button border-on-primary-fixed-variant flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">send</span>
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
};
