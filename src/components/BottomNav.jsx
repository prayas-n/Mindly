import React from 'react';
import { useMindly } from '../context/MindlyContext';
import { getTranslations } from '../utils/translations';

export const BottomNav = () => {
  const { currentScreen, setScreen, userRole, selectedLanguage } = useMindly();
  const t = getTranslations(selectedLanguage);

  const isSenior = userRole === 'senior';

  const navItems = isSenior ? [
    { id: 'home', label: t.home, icon: 'home' },
    { id: 'journey', label: t.games, icon: 'extension' },
    { id: 'activities', label: t.activities, icon: 'potted_plant' },
    { id: 'profile', label: t.profile, icon: 'account_circle' }
  ] : [
    { id: 'family_overview', label: t.overview, icon: 'dashboard' },
    { id: 'family_routine', label: t.routine, icon: 'event_note' },
    { id: 'activities', label: t.activities, icon: 'potted_plant' },
    { id: 'profile', label: t.profile, icon: 'account_circle' }
  ];

  const isItemActive = (item) => {
    if (item.id === 'home') {
      return currentScreen === 'home';
    }
    if (item.id === 'journey') {
      return currentScreen === 'journey' || currentScreen === 'game';
    }
    return currentScreen === item.id;
  };

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-lowest border-t-2 border-outline-variant shadow-lg">
      {navItems.map(item => {
        const isActive = isItemActive(item);
        return (
          <button
            key={item.id}
            onClick={() => setScreen(item.id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            className={`flex flex-col items-center justify-center transition-all min-w-[56px] ${
              isActive
                ? 'bg-primary-container text-on-primary-container rounded-lg px-3 py-1 border-b-4 border-on-primary-fixed-variant -translate-y-0.5'
                : 'text-on-surface-variant p-2 hover:bg-surface-container-high rounded-lg'
            }`}
          >
            <span
              className="material-symbols-outlined text-2xl mb-0.5"
              style={{ fontVariationSettings: isActive ? '"FILL" 1' : '"FILL" 0' }}
            >
              {item.icon}
            </span>
            <span className="font-label-bold text-xs tracking-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
