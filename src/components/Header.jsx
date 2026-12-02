import React from 'react';
import { useMindly } from '../context/MindlyContext';

export const Header = ({ title = "Mindly", showBack = false, onBack = null }) => {
  const { streak, xp, setScreen, userRole } = useMindly();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      if (userRole === 'senior') {
        setScreen('journey');
      } else {
        setScreen('family_overview');
      }
    }
  };

  return (
    <header className="bg-surface text-primary border-b-2 border-outline-variant full-width top-0 z-40 sticky shadow-sm">
      <div className="flex justify-between items-center w-full px-margin py-base max-w-[800px] mx-auto">
        {showBack ? (
          <button
            onClick={handleBack}
            aria-label="Go Back"
            className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '28px' }}>
              arrow_back
            </span>
          </button>
        ) : (
          <div
            onClick={() => setScreen(userRole === 'senior' ? 'home' : 'family_overview')}
            className="flex items-center gap-sm cursor-pointer hover:bg-surface-container-high rounded-full p-2 transition-all"
          >
            <span
              className="material-symbols-outlined text-primary text-[28px]"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              park
            </span>
            <h1 className="font-headline-md text-headline-md font-bold tracking-tight text-primary">
              {title}
            </h1>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* XP Pill */}
          <div className="hidden sm:flex items-center gap-1 text-xs font-label-bold bg-primary-fixed/40 border border-primary-container/30 px-3 py-1 rounded-full text-on-primary-fixed-variant">
            <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: '"FILL" 1' }}>
              stars
            </span>
            <span>{xp} XP</span>
          </div>

          {/* Streak Flame Component matching Stitch */}
          <div className="flex items-center gap-xs bg-surface-container-lowest px-3 py-1 rounded-full border-2 border-tertiary-fixed-dim shadow-sm">
            <span
              className="material-symbols-outlined text-tertiary-container text-[24px]"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              local_fire_department
            </span>
            <span className="font-headline-md text-headline-md text-on-surface font-bold">
              {streak}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
