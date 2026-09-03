import React, { useEffect, useRef } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { LEVELS } from '../data/levels';
import { getTranslations, localizeActivity } from '../utils/translations';

export const JourneyScreen = () => {
  const {
    completedLevels,
    unlockedLevels,
    startLevel,
    setScreen,
    dailyActivities,
    encouragementMessages,
    showToast,
    selectedLanguage
  } = useMindly();

  const t = getTranslations(selectedLanguage);
  const activeNodeRef = useRef(null);

  useEffect(() => {
    if (activeNodeRef.current) {
      setTimeout(() => {
        activeNodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }
  }, []);

  // Display levels descending: level 20 at top, level 1 at bottom
  const reversedLevels = [...LEVELS].reverse();

  const handleNodeClick = (level) => {
    if (completedLevels.includes(level.id) || unlockedLevels.includes(level.id)) {
      startLevel(level.id);
    } else {
      showToast(`${t.lockedBadge}: ${t.levelLabel(level.id - 1)} first!`, 'lock');
    }
  };

  const rawNextActivity = dailyActivities.find(a => !a.completed) || dailyActivities[0];
  const nextActivity = rawNextActivity ? localizeActivity(rawNextActivity, selectedLanguage) : null;
  const latestEncouragement = encouragementMessages[0];

  const getGameIcon = (gameType) => {
    switch (gameType) {
      case 'memory-match':  return 'psychology';
      case 'word-puzzle':   return 'search';
      case 'family-recall': return 'face';
      case 'honeycomb':     return 'hive';
      default:              return 'extension';
    }
  };

  const getLocalizedLevelTitle = (level) => {
    if (level.gameType === 'family-recall') return t.familyRecallTitle || level.title;
    return level.title;
  };

  return (
    <div className="bg-[#f9f9f9] text-on-surface font-body-md min-h-screen flex flex-col pb-32">
      <Header title="Mindly" />

      <main className="flex-grow w-full flex flex-col items-center relative z-10 pt-4">

        {/* Encouragement Banner */}
        {latestEncouragement && (
          <div className="w-full max-w-md px-4 mb-4">
            <div className="bg-primary-container/15 border-2 border-primary-container rounded-2xl p-4 flex items-center gap-3 shadow-sm animate-fade-in">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>favorite</span>
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-baseline">
                  <span className="font-label-bold text-xs uppercase tracking-wider text-primary">
                    {t.messageFrom(t.sarahSender || latestEncouragement.from)}
                  </span>
                  <span className="text-xs text-on-surface-variant">{latestEncouragement.time}</span>
                </div>
                <p className="font-body-md text-sm text-on-surface font-bold mt-0.5">
                  "{t.cheerQuote || latestEncouragement.text}"
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-6 px-4">
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-1">
            {t.journeyTitle}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {t.journeySubtitle}
          </p>
        </div>

        {/* ═══ WINDING PATH — narrow column, centered ═══ */}
        <div
          className="relative mx-auto mb-8"
          style={{ width: '280px', minHeight: `${reversedLevels.length * 90 + 80}px` }}
        >
          {/* SVG Path */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox={`0 0 280 ${reversedLevels.length * 90 + 80}`}
            preserveAspectRatio="none"
          >
            {(() => {
              const xPositions = reversedLevels.map((_, i) => {
                const mod = i % 4;
                if (mod === 0) return 190;
                if (mod === 1) return 90;
                if (mod === 2) return 200;
                return 80;
              });
              const yPositions = reversedLevels.map((_, i) => 50 + i * 90);

              let d = `M ${xPositions[0]} ${yPositions[0]}`;
              for (let i = 1; i < xPositions.length; i++) {
                const x0 = xPositions[i - 1], y0 = yPositions[i - 1];
                const x1 = xPositions[i], y1 = yPositions[i];
                const cy = (y0 + y1) / 2;
                d += ` C ${x0} ${cy}, ${x1} ${cy}, ${x1} ${y1}`;
              }

              return (
                <path
                  d={d}
                  fill="none"
                  stroke="#d1d5db"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              );
            })()}
          </svg>

          {/* Nodes */}
          {reversedLevels.map((level, idx) => {
            const isCompleted = completedLevels.includes(level.id);
            const isUnlocked  = unlockedLevels.includes(level.id);
            const isCurrent   = isUnlocked && !isCompleted;
            const isLocked    = !isUnlocked && !isCompleted;

            const mod = idx % 4;
            const nodeSize = isCurrent ? 96 : 80;
            const nodeX = mod === 0 ? 190 : mod === 1 ? 90 : mod === 2 ? 200 : 80;
            const nodeY = 50 + idx * 90;

            const gameIcon = getGameIcon(level.gameType);
            const title = getLocalizedLevelTitle(level);

            return (
              <div
                key={level.id}
                ref={isCurrent ? activeNodeRef : null}
                className="absolute flex flex-col items-center"
                style={{
                  left: `${nodeX - nodeSize / 2}px`,
                  top:  `${nodeY - nodeSize / 2}px`,
                  zIndex: 10,
                }}
              >
                {/* Label above node */}
                {(isCurrent || isLocked) && (
                  <div
                    className={`mb-1 px-3 py-0.5 rounded-full text-xs font-bold whitespace-nowrap border-2 shadow-sm bg-white ${
                      isCurrent
                        ? 'border-outline-variant text-primary'
                        : 'border-outline-variant text-on-surface-variant opacity-70'
                    }`}
                    style={{ marginTop: '-28px' }}
                  >
                    {isLocked ? t.lockedBadge : title}
                  </div>
                )}

                {/* Node Button */}
                <button
                  onClick={() => handleNodeClick(level)}
                  aria-label={`${title} – ${t.levelLabel(level.id)}`}
                  style={{ width: nodeSize, height: nodeSize }}
                  className={`rounded-full flex items-center justify-center transition-all relative group
                    ${isCurrent
                      ? 'bg-secondary-container border-b-[8px] border-b-secondary border-2 border-transparent cursor-pointer pulse-node active:border-b-[2px] active:translate-y-[6px]'
                      : isCompleted
                      ? 'bg-primary-container border-b-[8px] border-b-primary border-2 border-transparent shadow cursor-pointer active:border-b-[2px] active:translate-y-[6px]'
                      : 'bg-surface-variant border-b-[8px] border-b-outline border-2 border-transparent shadow opacity-60 cursor-not-allowed'
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined ${
                      isCurrent   ? 'text-on-secondary-container text-5xl' :
                      isCompleted ? 'text-on-primary-container text-4xl' :
                                    'text-outline text-4xl'
                    }`}
                    style={{ fontVariationSettings: (isCurrent || isCompleted) ? '"FILL" 1' : '"FILL" 0' }}
                  >
                    {isLocked ? 'lock' : isCompleted ? 'check' : gameIcon}
                  </span>

                  {/* Tooltip */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-3 py-1 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 shadow">
                    {t.levelLabel(level.id)}: {title}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Today's Activities Card */}
        <div className="w-full max-w-md px-4 mb-6">
          <div className="bg-white border-2 border-outline-variant rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-headline-md text-headline-md text-on-surface">{t.todayActivities}</h3>
              <button
                onClick={() => setScreen('activities')}
                className="font-label-bold text-label-bold text-primary hover:underline text-sm"
              >
                {t.viewAll}
              </button>
            </div>
            <div
              onClick={() => setScreen('activities')}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors cursor-pointer border border-transparent hover:border-outline-variant"
            >
              <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container flex-shrink-0">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
                  {nextActivity?.icon || 'menu_book'}
                </span>
              </div>
              <div className="flex-grow">
                <h4 className="font-label-bold text-label-bold text-on-surface">{nextActivity?.name || 'Read Aloud'}</h4>
                <p className="font-body-md text-sm text-on-surface-variant">
                  {nextActivity?.periodDisplay || nextActivity?.period || 'Morning'} • {nextActivity?.time || '5 mins'}
                </p>
              </div>
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </div>
          </div>
        </div>

      </main>

      <BottomNav />
    </div>
  );
};
