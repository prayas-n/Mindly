import React from 'react';
import { useMindly } from '../context/MindlyContext';

export const Header = ({ title = "Mindly", showBack = false, onBack = null, isGame = false }) => {
  const { streak, currentScreen, setScreen, userRole, setRole } = useMindly();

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

  const handleSwitchRole = () => {
    if (userRole === 'senior') {
      setRole('family');
      setScreen('family_overview');
    } else {
      setRole('senior');
      setScreen('journey');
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
            onClick={() => setScreen(userRole === 'senior' ? 'journey' : 'family_overview')}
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
          {/* Role Switcher pill */}
          <button
            onClick={handleSwitchRole}
            title={`Switch to ${userRole === 'senior' ? 'Family View' : 'Senior View'}`}
            className="hidden sm:flex items-center gap-1 text-xs font-label-bold bg-surface-container border-2 border-outline-variant px-2.5 py-1 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">
              {userRole === 'senior' ? 'family_restroom' : 'face'}
            </span>
            <span>{userRole === 'senior' ? 'Family Mode' : 'Senior Mode'}</span>
          </button>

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
