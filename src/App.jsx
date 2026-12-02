import React from 'react';
import { useMindly } from './context/MindlyContext';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { LanguageScreen } from './screens/LanguageScreen';
import { JourneyScreen } from './screens/JourneyScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { ActivitiesScreen } from './screens/ActivitiesScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { FamilyOverviewScreen } from './screens/FamilyOverviewScreen';
import { FamilyRoutineScreen } from './screens/FamilyRoutineScreen';
import { LiveLocationScreen } from './screens/LiveLocationScreen';
import { MemoryMatchGame } from './screens/games/MemoryMatchGame';
import { WordPuzzleGame } from './screens/games/WordPuzzleGame';
import { HoneycombGame } from './screens/games/HoneycombGame';
import { FamilyRecallGame } from './screens/games/FamilyRecallGame';
import { Toast } from './components/Toast';
import { LEVELS } from './data/levels';

export const App = () => {
  const { currentScreen, activeGameLevelId, authLoading, session } = useMindly();

  if (authLoading) {
    return (
      <div className="app-container min-h-screen bg-surface flex flex-col items-center justify-center gap-3">
        <span className="material-symbols-outlined text-primary text-5xl animate-pulse" style={{ fontVariationSettings: '"FILL" 1' }}>
          park
        </span>
        <p className="font-headline-md text-primary font-bold">Loading Mindly...</p>
      </div>
    );
  }

  const renderScreen = () => {
    if (!session) {
      return <WelcomeScreen />;
    }

    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'language':
        return <LanguageScreen />;
      case 'home':
        return <HomeDashboardScreen />;
      case 'journey':
        return <JourneyScreen />;
      case 'activities':
        return <ActivitiesScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'family_overview':
        return <FamilyOverviewScreen />;
      case 'family_routine':
        return <FamilyRoutineScreen />;
      case 'live_location':
        return <LiveLocationScreen />;
      case 'game': {
        const levelConfig = LEVELS.find(l => l.id === activeGameLevelId) || LEVELS[0];
        if (levelConfig.gameType === 'memory-match') {
          return <MemoryMatchGame levelId={levelConfig.id} />;
        } else if (levelConfig.gameType === 'word-puzzle') {
          return <WordPuzzleGame levelId={levelConfig.id} />;
        } else if (levelConfig.gameType === 'honeycomb') {
          return <HoneycombGame levelId={levelConfig.id} />;
        } else if (levelConfig.gameType === 'family-recall') {
          return <FamilyRecallGame levelId={levelConfig.id} />;
        }
        return <FamilyRecallGame levelId={levelConfig.id} />;
      }
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <div className="app-container min-h-screen bg-surface selection:bg-primary-container selection:text-on-primary-container">
      <Toast />
      {renderScreen()}
    </div>
  );
};
