import React, { useState, useEffect } from 'react';
import { useMindly } from '../context/MindlyContext';
import { BottomNav } from '../components/BottomNav';
import { LEVELS } from '../data/levels';
import { speechService } from '../utils/speechService';
import { getTranslations, getSpeechLang } from '../utils/translations';

export const HomeDashboardScreen = () => {
  const {
    currentUser,
    dailyActivities,
    dailyHabits,
    incrementWater,
    toggleSunlight,
    activeGameLevelId,
    startLevel,
    setScreen,
    streak,
    encouragementMessages,
    showToast,
    selectedLanguage
  } = useMindly();

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const t = getTranslations(selectedLanguage);
  const speechLang = getSpeechLang(selectedLanguage);

  const totalActivities = dailyActivities.length;
  const completedActivities = dailyActivities.filter(a => a.completed).length;
  const activityPercentage = totalActivities > 0
    ? Math.round((completedActivities / totalActivities) * 100)
    : 0;

  // Huge circular progress meter calculations for r=58 (circumference = 364.4)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (activityPercentage / 100) * circumference;

  const currentLevel = LEVELS.find(l => l.id === activeGameLevelId) || LEVELS[0];
  const familyRecallLevel = LEVELS.find(l => l.gameType === 'family-recall') || LEVELS[1];

  const cheerText = t.cheerQuote || encouragementMessages[0]?.text || "Thinking of you, Mom! We're so proud of your streak!";
  const cheerSender = t.sarahSender || encouragementMessages[0]?.from || "Sarah (Daughter)";

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  // Play voice note using Natural Language-aware Female Speech
  const handlePlayVoiceNote = () => {
    if (isPlayingAudio) {
      speechService.stop();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    speechService.speak(cheerText, {
      lang: speechLang,
      pitch: 1.08,
      rate: 0.94,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false)
    });
  };

  const handleContinueDay = () => {
    const hasUnfinishedActivity = dailyActivities.some(a => !a.completed);
    if (hasUnfinishedActivity) {
      setScreen('activities');
    } else {
      startLevel(activeGameLevelId || 2);
    }
  };

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] font-body-md min-h-screen flex flex-col selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Header matching Stitch Oversized Minimalist */}
      <header className="fixed top-0 w-full z-50 bg-[#f9f9f9]/90 backdrop-blur-md pt-safe border-b border-surface-container-highest/60">
        <div className="h-16 px-6 flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm">
              <span className="material-symbols-outlined text-[26px]">potted_plant</span>
            </div>
            <span className="font-headline-lg text-[28px] text-primary tracking-tight font-bold">
              Mindly
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-label={`${streak || 14} Day Streak`}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-tertiary-fixed rounded-full text-on-tertiary-fixed shadow-sm border border-tertiary-container/30"
            >
              <span className="material-symbols-outlined text-[20px] leading-none icon-fill text-amber-500">
                local_fire_department
              </span>
              <span className="font-headline-md text-[20px] font-bold leading-none">
                {streak || 14}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col pt-24 pb-36 px-5 max-w-lg mx-auto w-full space-y-6">
        
        {/* Large uplifting welcome message */}
        <div className="pt-2 px-1">
          <h1 className="font-headline-lg text-[34px] text-on-surface tracking-tight leading-tight">
            {t.greeting(currentUser?.name || 'Anita')}
          </h1>
          <p className="font-body-lg text-[20px] text-on-surface-variant mt-1 leading-snug">
            {t.subtitleGreeting}
          </p>
        </div>

        {/* Oversized Clean Progress Card Hero */}
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-[0_8px_24px_rgba(0,0,0,0.06)] border-2 border-surface-container-high/60 flex flex-col items-center text-center relative overflow-hidden">
          {/* Ambient subtle background glow */}
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-primary-fixed/25 pointer-events-none blur-3xl" />
          <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-secondary-fixed/30 pointer-events-none blur-3xl" />

          {/* Circular progress meter */}
          <div
            onClick={() => setScreen('activities')}
            className="relative w-52 h-52 flex items-center justify-center my-3 cursor-pointer hover:scale-[1.02] transition-transform"
            title="Tap to see daily activities"
          >
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle
                className="text-surface-container stroke-current"
                cx="70"
                cy="70"
                fill="transparent"
                r={radius}
                strokeWidth="16"
              />
              <circle
                className="text-primary-container stroke-current transition-all duration-1000 ease-out"
                cx="70"
                cy="70"
                fill="transparent"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                strokeWidth="16"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="font-display text-[52px] text-on-surface font-extrabold tracking-tight leading-none">
                {activityPercentage}%
              </span>
              <span className="font-label-bold text-[16px] text-primary uppercase font-bold tracking-wider mt-1">
                {activityPercentage >= 100 ? t.allDone : activityPercentage >= 50 ? t.greatJob : t.keepGoing}
              </span>
            </div>
          </div>

          {/* Completed Badge Info */}
          <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary-fixed/40 rounded-full text-on-primary-fixed-variant mt-2 mb-6 border border-primary-container/20">
            <span className="material-symbols-outlined text-[24px] text-primary icon-fill">
              task_alt
            </span>
            <span className="font-label-bold text-[18px] font-bold">
              {t.completedOf(completedActivities, totalActivities)}
            </span>
          </div>

          {/* Enormous Tactile Green Button with 3D pressable shadow */}
          <button
            onClick={handleContinueDay}
            className="w-full min-h-[76px] bg-primary-container hover:bg-[#4ebb00] text-on-primary rounded-2xl flex items-center justify-center gap-3 px-6 font-headline-lg text-[24px] font-bold shadow-[0_8px_0_#1e5000] active:translate-y-1.5 active:shadow-[0_2px_0_#1e5000] transition-all cursor-pointer"
            type="button"
          >
            <span>{t.continueMyDay}</span>
            <span className="material-symbols-outlined text-[28px]">arrow_forward</span>
          </button>
        </div>

        {/* Family Recall Game Spotlight */}
        <div className="bg-gradient-to-br from-blue-50 to-emerald-50 rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.05)] border-2 border-primary/20 flex flex-col gap-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1cb0f6]/15 text-[#006590] text-xs font-bold font-display uppercase tracking-wider">
              <span className="material-symbols-outlined text-sm icon-fill">stars</span>
              {t.newGameBadge}
            </div>
            <span className="text-xs font-bold text-on-surface-variant">{t.levelLabel(familyRecallLevel.id)}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-[#1cb0f6]/40 flex items-center justify-center text-[#1cb0f6] shadow-sm flex-shrink-0">
              <span className="material-symbols-outlined text-[36px]">diversity_1</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-headline-md text-[22px] text-on-surface font-bold">
                {t.familySpotlightTitle}
              </h2>
              <p className="font-body-md text-[15px] text-on-surface-variant leading-snug">
                {t.familySpotlightSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={() => startLevel(familyRecallLevel.id)}
            className="w-full min-h-[58px] bg-[#1cb0f6] hover:bg-[#1899d6] text-white rounded-xl flex items-center justify-center gap-2 font-headline-md text-[18px] font-bold shadow-[0_4px_0_#0e75a7] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[24px]">play_circle</span>
            <span>{t.playFamilyRecall}</span>
          </button>
        </div>

        {/* CARD 1: Sarah's Cheer (Family Cheer) */}
        <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.05)] border-2 border-surface-container-high/60 flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                alt="Sarah and grandkid smiling"
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-tertiary-fixed shadow-md"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvVyTfZz-PXXZOGcXYINs6DudsKOO2yEyezppsDuKziOWixaT94kTb2k3S-oguEyQ5u4OPwoJgB2two9DVcWSY9eX2mIxCLx-dOtd1IDm60G0zD9C90HcoyqyeVIUbyWpPuDIe-d6qMUIO9BwcFfZUbq0QK06UlBxBhtKPQumvCPUOszn1q7fQQNtfFYUx7nJ0id0EDE-Syl9b1Db9LpoHDgbbRv-9PQgS2Tc-YFdvkHYvRUBQpJRA"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[18px] icon-fill">favorite</span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <span className="font-label-bold text-[14px] uppercase tracking-wider text-tertiary font-bold">
                {t.familyCheerTitle}
              </span>
              <h2 className="font-headline-md text-[22px] text-on-surface font-bold truncate">
                {cheerSender}
              </h2>
              <span className="font-body-md text-[15px] text-on-surface-variant">
                {t.sentThisMorning}
              </span>
            </div>
          </div>

          {/* Speech Bubble */}
          <div className="relative bg-tertiary-fixed/35 rounded-2xl p-4 border border-tertiary-container/30">
            <p className="font-body-lg text-[20px] text-on-surface font-medium italic leading-relaxed">
              "{cheerText}"
            </p>
          </div>

          {/* Audio Listen Button */}
          <button
            onClick={handlePlayVoiceNote}
            className="w-full min-h-[68px] bg-tertiary-fixed hover:bg-tertiary-fixed-dim text-on-tertiary-fixed rounded-2xl px-6 flex items-center justify-between shadow-[0_6px_0_#b58b00] active:translate-y-1.5 active:shadow-[0_1px_0_#b58b00] transition-all cursor-pointer border border-tertiary-container/40"
            id="voice-note-btn"
            type="button"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[28px]" id="play-icon">
                  {isPlayingAudio ? 'stop' : 'play_arrow'}
                </span>
              </div>
              <span className="font-headline-md text-[20px] font-bold text-on-tertiary-fixed" id="play-text">
                {isPlayingAudio ? t.playingVoice : t.listenToSarah}
              </span>
            </div>

            <div className="flex items-center gap-1.5 h-6">
              <span
                className={`w-1.5 h-3.5 bg-tertiary rounded-full ${isPlayingAudio ? 'animate-pulse' : ''}`}
              />
              <span
                className={`w-1.5 h-7 bg-tertiary rounded-full ${isPlayingAudio ? 'animate-pulse' : ''}`}
                style={{ animationDelay: '0.2s' }}
              />
              <span
                className={`w-1.5 h-5 bg-tertiary rounded-full ${isPlayingAudio ? 'animate-pulse' : ''}`}
                style={{ animationDelay: '0.4s' }}
              />
            </div>
          </button>
        </div>

        {/* CARD 2: Quick Health Check */}
        <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.05)] border-2 border-surface-container-high/60 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-md text-[24px] text-on-surface font-bold">
              {t.quickHealthCheck}
            </h2>
            <span className="text-secondary font-label-bold text-[15px] font-bold bg-secondary-fixed/50 px-3 py-1 rounded-full">
              {t.todayBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
            {/* Water Habit */}
            <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/40 flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[26px] text-secondary">
                    water_drop
                  </span>
                  <span className="font-label-bold text-[18px] text-on-surface font-bold">
                    {t.waterHabit}
                  </span>
                </div>
                <span
                  className="text-[15px] font-bold text-secondary bg-secondary-fixed px-2.5 py-0.5 rounded-full"
                  id="water-fraction"
                >
                  {dailyHabits?.water || 3} / {dailyHabits?.maxWater || 6}
                </span>
              </div>

              <div className="mt-3">
                <p className="font-headline-md text-[20px] text-on-surface mb-2.5" id="water-status">
                  {t.glassesDrunk(dailyHabits?.water || 3)}
                </p>
                <button
                  onClick={() => {
                    incrementWater();
                    showToast('Hydration recorded! 💧', 'water_drop');
                  }}
                  className="w-full min-h-[54px] bg-secondary hover:bg-[#005477] text-on-secondary rounded-xl flex items-center justify-center gap-2 font-headline-md text-[18px] font-bold shadow-[0_4px_0_#004666] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                  id="add-water-btn"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[26px]">water_drop</span>
                  <span>+1 {t.waterHabit}</span>
                </button>
              </div>
            </div>

            {/* Sunlight Walk */}
            <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/40 flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[26px] text-tertiary">
                    wb_sunny
                  </span>
                  <span className="font-label-bold text-[18px] text-on-surface font-bold">
                    {t.morningWalkHabit}
                  </span>
                </div>
                <span
                  className={`text-[15px] font-bold px-2.5 py-0.5 rounded-full ${
                    dailyHabits?.sunlight
                      ? 'text-primary bg-primary-fixed'
                      : 'text-on-surface-variant bg-surface-container-highest'
                  }`}
                  id="walk-badge"
                >
                  {dailyHabits?.sunlight ? `✓ ${t.habitDone}` : 'Pending'}
                </span>
              </div>

              <div className="mt-3">
                <p className="font-headline-md text-[20px] text-on-surface mb-2.5" id="walk-status">
                  {dailyHabits?.sunlight ? `20 mins ${t.habitDone}` : 'Ready for fresh air'}
                </p>
                <button
                  onClick={() => {
                    toggleSunlight();
                    showToast(
                      dailyHabits?.sunlight ? 'Walk reset' : 'Sunlight walk completed! ☀️',
                      'wb_sunny'
                    );
                  }}
                  className={`w-full min-h-[54px] rounded-xl flex items-center justify-center gap-2 font-headline-md text-[18px] font-bold active:translate-y-1 active:shadow-none transition-all cursor-pointer ${
                    dailyHabits?.sunlight
                      ? 'bg-surface-container-highest text-on-surface shadow-[0_4px_0_#becbb1]'
                      : 'bg-tertiary text-on-tertiary shadow-[0_4px_0_#594400]'
                  }`}
                  id="toggle-walk-btn"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[26px]">wb_sunny</span>
                  <span>{dailyHabits?.sunlight ? t.habitDone : t.morningWalkHabit}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Bottom Nav Bar */}
      <BottomNav />
    </div>
  );
};
