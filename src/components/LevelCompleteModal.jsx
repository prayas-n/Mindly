import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useMindly } from '../context/MindlyContext';
import { getTranslations } from '../utils/translations';

export const LevelCompleteModal = ({ isOpen, level, onContinue, onReplay }) => {
  const { streak, selectedLanguage } = useMindly();
  const t = getTranslations(selectedLanguage);

  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Fallback if canvas-confetti is not loaded
      }
    }
  }, [isOpen]);

  if (!isOpen || !level) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl flex flex-col items-center gap-4 animate-scale-up">
        {/* Trophy / Check Circle */}
        <div className="w-24 h-24 rounded-full bg-primary-container border-4 border-on-primary-fixed-variant flex items-center justify-center text-on-primary-container shadow-md">
          <span
            className="material-symbols-outlined text-6xl"
            style={{ fontVariationSettings: '"FILL" 1' }}
          >
            check_circle
          </span>
        </div>

        <div>
          <span className="text-xs font-label-bold uppercase tracking-wider text-primary">
            {t.levelCompleteTitle(level.id)}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">
            {t.greatJob}
          </h2>
          <p className="font-body-md text-on-surface-variant mt-1 text-sm">
            {t.levelCompleteMessage}
          </p>
        </div>

        {/* XP and Streak rewards */}
        <div className="flex justify-center items-center gap-4 w-full bg-surface-container-low p-3 rounded-xl border border-surface-variant">
          <div className="flex items-center gap-1 text-primary font-headline-md">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              stars
            </span>
            <span>+{level.xpReward || 10} XP</span>
          </div>
          <div className="h-6 w-0.5 bg-surface-variant"></div>
          <div className="flex items-center gap-1 text-tertiary-container font-headline-md">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              local_fire_department
            </span>
            <span>{streak || 14} Days</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 w-full mt-2">
          <button
            onClick={onContinue}
            className="w-full bg-primary-container text-on-primary-container font-label-bold text-label-bold py-3.5 rounded-xl tactile-button border-on-primary-fixed-variant flex items-center justify-center gap-2 min-h-[56px] cursor-pointer"
          >
            <span>{t.nextLevel}</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
          
          <button
            onClick={onReplay}
            className="w-full bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button border-outline text-sm cursor-pointer"
          >
            {t.playAgain}
          </button>
        </div>
      </div>
    </div>
  );
};
