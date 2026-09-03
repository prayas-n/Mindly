import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { EncouragementModal } from '../components/EncouragementModal';

export const FamilyOverviewScreen = () => {
  const { currentUser, dailyActivities, recentActivities, completedLevels, setScreen } = useMindly();
  const [isEncouragementOpen, setIsEncouragementOpen] = useState(false);

  const totalCount = dailyActivities.length;
  const completedCount = dailyActivities.filter(a => a.completed).length;

  // Circular progress for Daily Goal (r=46 -> circumference = 2 * PI * 46 = 289.026)
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = totalCount > 0 ? circumference - (completedCount / totalCount) * circumference : circumference;

  // Dynamic memory & attention scores reflecting game completions
  const memoryScore = Math.min(95, 75 + completedLevels.length * 3);
  const attentionScore = Math.min(90, 70 + completedLevels.length * 2);

  return (
    <div className="font-body-md text-on-surface pb-32 min-h-screen bg-background">
      <Header title="Mindly" />

      <main className="max-w-[800px] mx-auto px-margin py-lg flex flex-col gap-lg pt-4">
        {/* Header Section */}
        <section className="flex flex-col gap-xs">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-display text-display text-on-surface">Family Overview</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Here is how Anita is doing today.
              </p>
            </div>
            <button
              onClick={() => setScreen('family_routine')}
              className="hidden sm:flex items-center gap-1 bg-surface-container-high text-on-surface font-label-bold text-sm px-4 py-2 rounded-xl border border-outline-variant hover:bg-surface-variant"
            >
              <span className="material-symbols-outlined text-[18px]">edit_calendar</span>
              Manage Routine
            </button>
          </div>
        </section>

        {/* Progress Overview Bento Grid matching Stitch */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-md">
          {/* Memory Card */}
          <div className="card-elevated rounded-xl p-md flex flex-col gap-sm relative overflow-hidden shadow-sm">
            <div className="flex justify-between items-start">
              <h3 className="font-headline-md text-headline-md text-on-surface">Memory</h3>
              <div className="bg-primary-container text-on-primary-container rounded-full p-2">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  neurology
                </span>
              </div>
            </div>
            <div className="mt-auto pt-lg">
              <div className="flex items-end gap-2">
                <span className="font-display text-display text-primary">{memoryScore}%</span>
                <span className="font-label-bold text-label-bold text-on-surface-variant mb-2 text-sm">
                  avg score
                </span>
              </div>
              <div className="w-full bg-surface-container-highest rounded-full h-3 mt-4 overflow-hidden border border-surface-dim">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-700"
                  style={{ width: `${memoryScore}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Attention Card */}
          <div className="card-elevated rounded-xl p-md flex flex-col gap-sm shadow-sm">
            <div className="flex justify-between items-start">
              <h3 className="font-headline-md text-headline-md text-on-surface">Attention</h3>
              <div className="bg-secondary-container text-on-secondary-container rounded-full p-2">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  visibility
                </span>
              </div>
            </div>
            <div className="mt-auto pt-lg">
              <div className="flex items-end gap-2">
                <span className="font-display text-display text-secondary">{attentionScore}%</span>
                <span className="font-label-bold text-label-bold text-on-surface-variant mb-2 text-sm">
                  avg score
                </span>
              </div>
              <div className="w-full bg-surface-container-highest rounded-full h-3 mt-4 overflow-hidden border border-surface-dim">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-700"
                  style={{ width: `${attentionScore}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Activity Summary (Spans 2 cols) */}
          <div className="card-elevated rounded-xl p-md md:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-md border-b-4 border-outline-variant shadow-sm">
            <div className="flex items-center gap-md w-full">
              <div className="w-20 h-20 rounded-full bg-tertiary-fixed flex items-center justify-center flex-shrink-0 border-2 border-tertiary-container relative">
                <span className="font-headline-md text-headline-md text-on-tertiary-container font-bold">
                  {completedCount}/{totalCount}
                </span>
                {/* SVG Circle indicator matching Stitch */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r={radius}
                    stroke="rgba(221, 173, 0, 0.3)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r={radius}
                    stroke="#ddad00"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    strokeWidth="8"
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
              </div>

              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">Daily Goal</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {completedCount} of {totalCount} activities completed today.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEncouragementOpen(true)}
              className="btn-primary w-full sm:w-auto bg-primary text-on-primary font-label-bold text-label-bold py-3 px-6 rounded-lg whitespace-nowrap text-center tactile-button border-on-primary-fixed-variant"
            >
              Send Encouragement
            </button>
          </div>

          {/* Live Location Card matching Stitch */}
          <div className="card-elevated rounded-xl p-md md:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-md border-b-4 border-outline-variant bg-surface-container-lowest shadow-sm">
            <div className="flex items-center gap-md w-full">
              <div className="w-16 h-16 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center flex-shrink-0 border-2 border-secondary-fixed-dim">
                <span className="material-symbols-outlined text-3xl text-secondary" style={{ fontVariationSettings: '"FILL" 1' }}>
                  location_on
                </span>
              </div>
              <div className="flex flex-col gap-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse"></span>
                  <span className="font-label-bold text-label-bold text-xs uppercase tracking-wider text-primary">
                    Safe Zone • Updated 2m ago
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  {currentUser?.name || 'Anita'}'s Live Location
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Central Park Recreation Trail
                </p>
              </div>
            </div>

            <button
              onClick={() => setScreen('live_location')}
              className="btn-primary w-full sm:w-auto bg-primary text-on-primary font-label-bold text-label-bold py-3 px-6 rounded-lg whitespace-nowrap text-center inline-flex items-center justify-center gap-2 tactile-button border-on-primary-fixed-variant"
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                near_me
              </span>
              <span>Track Live Location</span>
            </button>
          </div>
        </section>

        {/* AI Insight Card matching Stitch */}
        <section>
          <div className="card-elevated rounded-xl p-md bg-surface-container-low flex gap-md items-start shadow-sm">
            <div className="bg-secondary-fixed text-on-secondary-fixed rounded-full p-3 flex-shrink-0 mt-1 border-2 border-secondary-fixed-dim">
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                lightbulb
              </span>
            </div>
            <div className="flex flex-col gap-xs">
              <h3 className="font-label-bold text-label-bold text-on-surface uppercase tracking-wider text-sm">
                AI Routine Insight
              </h3>
              <p className="font-body-md text-body-md text-on-surface">
                Recent progress: Memory and pattern exercises have been completed with high consistency. Routine completion is active. Consider maintaining this healthy daily schedule.
              </p>
            </div>
          </div>
        </section>

        {/* Recent Activity Feed matching Stitch */}
        <section className="flex flex-col gap-md">
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Recent Senior Activity
          </h3>
          <div className="card-elevated rounded-xl flex flex-col overflow-hidden shadow-sm">
            {recentActivities.map((act, i) => (
              <div
                key={act.id || i}
                className="p-md border-b-2 border-surface-variant flex items-start gap-md hover:bg-surface-container transition-colors last:border-b-0"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    act.color === 'secondary'
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
                    {act.icon || 'extension'}
                  </span>
                </div>
                <div className="flex flex-col flex-grow">
                  <div className="flex justify-between items-start w-full">
                    <h4 className="font-label-bold text-label-bold text-on-surface">
                      {act.title}
                    </h4>
                    <span className="font-body-md text-xs text-on-surface-variant">
                      {act.time}
                    </span>
                  </div>
                  <p className="font-body-md text-sm text-on-surface-variant">
                    {act.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <EncouragementModal
        isOpen={isEncouragementOpen}
        onClose={() => setIsEncouragementOpen(false)}
      />

      <BottomNav />
    </div>
  );
};
