import React, { createContext, useContext, useState, useEffect } from 'react';
import { LEVELS } from '../data/levels';

const MindlyContext = createContext(null);

const STORAGE_KEY = 'mindly_demo_state_v4';

const INITIAL_ACTIVITIES = [
  { id: 'act-1', name: 'Breakfast & Medication', time: '8:00 AM', period: 'Morning', icon: 'medication', completed: true },
  { id: 'act-2', name: 'Light Stretching Exercise', time: '9:30 AM', period: 'Morning', icon: 'fitness_center', completed: true },
  { id: 'act-3', name: 'Memory Match Practice', time: '11:00 AM', period: 'Morning', icon: 'psychology', completed: true },
  { id: 'act-4', name: 'Lunch Preparation & Rest', time: '1:00 PM', period: 'Afternoon', icon: 'restaurant', completed: true },
  { id: 'act-5', name: 'Garden Walk & Hydration', time: '3:30 PM', period: 'Afternoon', icon: 'nature_people', completed: true },
  { id: 'act-6', name: 'Word Puzzle', time: '5:00 PM', period: 'Evening', icon: 'extension', completed: false },
  { id: 'act-7', name: 'Family Dinner', time: '6:00 PM', period: 'Evening', icon: 'family_restroom', completed: false },
  { id: 'act-8', name: 'Sleep & Rest', time: '10:00 PM', period: 'Night', icon: 'bedtime', completed: false }
];

const INITIAL_STATE = {
  currentUser: {
    name: "Anita",
    age: 68,
    condition: "Early-stage Dementia",
    address: "123 Maple Avenue, Springfield",
    phone: "6964018991",
    familyContactName: "Sarah (Daughter)",
    emergencyContacts: {
      family: "6964018991",
      police: "100",
      hospital: "108"
    }
  },
  userRole: 'senior', // 'senior' | 'family'
  currentScreen: 'welcome', // 'welcome' | 'language' | 'home' | 'journey' | 'game' | 'activities' | 'profile' | 'family_overview' | 'family_routine'
  selectedLanguage: 'Bengali',
  streak: 12,
  lastStreakDate: '2026-08-31',
  xp: 120,
  completedLevels: [1],
  unlockedLevels: [1, 2],
  activeGameLevelId: 2,
  dailyActivities: INITIAL_ACTIVITIES,
  dailyHabits: {
    water: 3,
    maxWater: 5,
    sunlight: true
  },
  encouragementMessages: [
    { id: 'enc-1', text: "Great job on your walk today, Mom! Call you later.", time: '10:15 AM', from: 'Sarah (Daughter)' }
  ],
  recentActivities: [
    { id: 'rec-1', title: 'Memory Match Challenge', subtitle: 'Completed level 1 with 100% accuracy', time: '1h ago', icon: 'psychology', color: 'primary' },
    { id: 'rec-2', title: 'Word Match Puzzle', subtitle: 'Completed with 90% accuracy', time: '2h ago', icon: 'extension', color: 'primary' },
    { id: 'rec-3', title: 'Garden Walk Activity', subtitle: 'Completed routine step', time: 'Yesterday', icon: 'nature_people', color: 'secondary' }
  ],
  activeToast: null
};

export const MindlyProvider = ({ children }) => {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_STATE, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error("Failed to parse localStorage state", e);
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  }, [state]);

  const showToast = (message, icon = 'check_circle', duration = 3000) => {
    setState(prev => ({
      ...prev,
      activeToast: { message, icon, id: Date.now() }
    }));
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        activeToast: null
      }));
    }, duration);
  };

  const setRole = (role) => {
    setState(prev => ({
      ...prev,
      userRole: role
    }));
  };

  const setScreen = (screen) => {
    setState(prev => ({
      ...prev,
      currentScreen: screen
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectLanguage = (langLabel) => {
    setState(prev => ({
      ...prev,
      selectedLanguage: langLabel
    }));
  };

  const startLevel = (levelId) => {
    setState(prev => ({
      ...prev,
      activeGameLevelId: levelId,
      currentScreen: 'game'
    }));
  };

  const incrementWater = () => {
    setState(prev => {
      const current = prev.dailyHabits?.water || 0;
      const max = prev.dailyHabits?.maxWater || 5;
      const next = current >= max ? 1 : current + 1;
      showToast(next === max ? "💧 Daily hydration goal completed!" : `💧 Logged ${next}/${max} glasses of water!`, "water_drop");
      return {
        ...prev,
        dailyHabits: {
          ...prev.dailyHabits,
          water: next
        }
      };
    });
  };

  const toggleSunlight = () => {
    setState(prev => {
      const nextSunlight = !prev.dailyHabits?.sunlight;
      showToast(nextSunlight ? "☀️ Logged morning sunlight exposure!" : "☀️ Sunlight habit unmarked", "wb_sunny");
      return {
        ...prev,
        dailyHabits: {
          ...prev.dailyHabits,
          sunlight: nextSunlight
        }
      };
    });
  };

  // Streak update logic: exactly once per day on reaching target or completing game
  const updateStreakIfEligible = () => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => {
      if (prev.lastStreakDate !== today) {
        showToast("🔥 Streak Increased to " + (prev.streak + 1) + " Days!", "local_fire_department");
        return {
          ...prev,
          streak: prev.streak + 1,
          lastStreakDate: today
        };
      }
      return prev;
    });
  };

  const completeCurrentLevel = () => {
    const levelId = state.activeGameLevelId;
    const currentConfig = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    const rewardXp = currentConfig.xpReward || 10;
    const nextLevelId = Math.min(levelId + 1, 20);

    // Check streak advancement
    const today = new Date().toISOString().split('T')[0];
    let newStreak = state.streak;
    let newStreakDate = state.lastStreakDate;
    if (state.lastStreakDate !== today) {
      newStreak += 1;
      newStreakDate = today;
    }

    setState(prev => {
      const newCompleted = prev.completedLevels.includes(levelId)
        ? prev.completedLevels
        : [...prev.completedLevels, levelId];
      
      const newUnlocked = prev.unlockedLevels.includes(nextLevelId)
        ? prev.unlockedLevels
        : [...prev.unlockedLevels, nextLevelId];

      const newRecent = [
        {
          id: 'rec-' + Date.now(),
          title: currentConfig.title + ' (Level ' + levelId + ')',
          subtitle: 'Completed successfully! +' + rewardXp + ' XP',
          time: 'Just now',
          icon: currentConfig.gameType === 'memory-match' ? 'psychology' : currentConfig.gameType === 'word-puzzle' ? 'extension' : currentConfig.gameType === 'family-recall' ? 'face' : 'pattern',
          color: 'primary'
        },
        ...prev.recentActivities
      ].slice(0, 8);

      return {
        ...prev,
        xp: prev.xp + rewardXp,
        completedLevels: newCompleted,
        unlockedLevels: newUnlocked,
        streak: newStreak,
        lastStreakDate: newStreakDate,
        recentActivities: newRecent
      };
    });
  };

  const toggleActivity = (activityId) => {
    setState(prev => {
      const updated = prev.dailyActivities.map(act => {
        if (act.id === activityId) {
          return { ...act, completed: !act.completed };
        }
        return act;
      });

      const completedCount = updated.filter(a => a.completed).length;
      if (completedCount === updated.length) {
        updateStreakIfEligible();
      }

      return {
        ...prev,
        dailyActivities: updated
      };
    });
  };

  const addFamilyTask = (task) => {
    const newTask = {
      id: 'task-' + Date.now(),
      name: task.name || 'New Activity',
      time: task.time || '12:00 PM',
      period: task.period || 'Morning',
      icon: task.period === 'Morning' ? 'wb_sunny' : task.period === 'Afternoon' ? 'sunny' : task.period === 'Evening' ? 'nights_stay' : 'dark_mode',
      completed: false
    };

    setState(prev => ({
      ...prev,
      dailyActivities: [...prev.dailyActivities, newTask]
    }));
    showToast("Task added to routine: " + newTask.name);
  };

  const editFamilyTask = (updatedTask) => {
    setState(prev => ({
      ...prev,
      dailyActivities: prev.dailyActivities.map(act => act.id === updatedTask.id ? { ...act, ...updatedTask } : act)
    }));
    showToast("Task updated successfully");
  };

  const deleteFamilyTask = (taskId) => {
    setState(prev => ({
      ...prev,
      dailyActivities: prev.dailyActivities.filter(act => act.id !== taskId)
    }));
    showToast("Task removed from routine");
  };

  const sendEncouragement = (messageText) => {
    const newMsg = {
      id: 'enc-' + Date.now(),
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      from: 'Sarah (Daughter)'
    };
    setState(prev => ({
      ...prev,
      encouragementMessages: [newMsg, ...prev.encouragementMessages]
    }));
    showToast("Encouragement message sent to Anita!");
  };

  const resetDemo = () => {
    setState(INITIAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
    showToast("Demo reset to default state");
  };

  return (
    <MindlyContext.Provider
      value={{
        ...state,
        setRole,
        setScreen,
        selectLanguage,
        startLevel,
        completeCurrentLevel,
        toggleActivity,
        addFamilyTask,
        editFamilyTask,
        deleteFamilyTask,
        sendEncouragement,
        incrementWater,
        toggleSunlight,
        showToast,
        resetDemo
      }}
    >
      {children}
    </MindlyContext.Provider>
  );
};

export const useMindly = () => {
  const context = useContext(MindlyContext);
  if (!context) {
    throw new Error('useMindly must be used within a MindlyProvider');
  }
  return context;
};
