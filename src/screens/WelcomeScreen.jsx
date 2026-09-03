import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';

export const WelcomeScreen = () => {
  const { setRole, setScreen } = useMindly();
  const [selectedRole, setSelectedRole] = useState('senior'); // 'senior' | 'family'

  const handleContinue = () => {
    setRole(selectedRole);
    if (selectedRole === 'senior') {
      setScreen('language');
    } else {
      setScreen('family_overview');
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body-md text-body-md min-h-screen flex flex-col items-center justify-center p-margin relative">
      {/* Decorative Background Elements from Stitch */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <svg
          className="absolute top-0 left-0 w-full opacity-30 text-[#EDF7E7]"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,128L48,138.7C96,149,192,171,288,165.3C384,160,480,128,576,133.3C672,139,768,181,864,186.7C960,192,1056,160,1152,149.3C1248,139,1344,149,1392,154.7L1440,160L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"
            fill="currentColor"
            fillOpacity="1"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <main className="w-full max-w-[500px] flex flex-col items-center gap-xl relative z-10">
        {/* Branding Header */}
        <div className="flex flex-col items-center text-center gap-sm">
          <div className="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center text-primary mb-1">
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              park
            </span>
          </div>
          <h1 className="font-display text-display text-primary">Mindly</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-sm">
            Cognitive games and daily support for seniors and families.
          </p>
        </div>

        {/* Role Selection */}
        <div className="w-full flex flex-col gap-md">
          {/* Senior Option */}
          <button
            onClick={() => setSelectedRole('senior')}
            className={`w-full card-depth rounded-xl p-md flex items-center gap-md transition-all group relative overflow-hidden text-left ${
              selectedRole === 'senior'
                ? 'bg-surface-container-low border-primary ring-2 ring-primary/40 shadow-sm'
                : 'bg-surface-container-lowest hover:bg-surface-container-low'
            }`}
          >
            <div
              className={`p-sm rounded-full flex-shrink-0 transition-colors ${
                selectedRole === 'senior'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-variant text-on-surface group-hover:bg-primary-container group-hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                face
              </span>
            </div>
            <div className="text-left flex-grow">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-on-surface">Senior</h2>
                {selectedRole === 'senior' && (
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                    check_circle
                  </span>
                )}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">I'm a Senior</p>
            </div>
          </button>

          {/* Family Option */}
          <button
            onClick={() => setSelectedRole('family')}
            className={`w-full card-depth rounded-xl p-md flex items-center gap-md transition-all group relative overflow-hidden text-left ${
              selectedRole === 'family'
                ? 'bg-surface-container-low border-secondary-container ring-2 ring-secondary-container/40 shadow-sm'
                : 'bg-surface-container-lowest hover:bg-surface-container-low'
            }`}
          >
            <div
              className={`p-sm rounded-full flex-shrink-0 transition-colors ${
                selectedRole === 'family'
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-surface-variant text-on-surface group-hover:bg-tertiary-container group-hover:text-on-tertiary-container'
              }`}
            >
              <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                family_restroom
              </span>
            </div>
            <div className="text-left flex-grow">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-on-surface">Family</h2>
                {selectedRole === 'family' && (
                  <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                    check_circle
                  </span>
                )}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">I'm a Family Member</p>
            </div>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-sm mt-2">
          <button
            onClick={handleContinue}
            className="w-full bg-primary-container text-on-primary-container font-label-bold text-label-bold rounded-lg py-md px-margin tactile-button border-on-primary-fixed-variant border-b-[4px] hover:bg-primary hover:text-on-primary min-h-[64px] flex items-center justify-center"
          >
            Log in
          </button>
          <button
            onClick={handleContinue}
            className="w-full bg-surface-container-highest text-on-surface font-label-bold text-label-bold rounded-lg py-md px-margin tactile-button border-outline border-b-[4px] hover:bg-surface-dim min-h-[64px] flex items-center justify-center"
          >
            Create an account
          </button>
        </div>
      </main>
    </div>
  );
};
