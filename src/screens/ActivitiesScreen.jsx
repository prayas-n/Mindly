import React from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { getTranslations, localizeActivity } from '../utils/translations';

export const ActivitiesScreen = () => {
  const { dailyActivities, toggleActivity, selectedLanguage } = useMindly();
  const t = getTranslations(selectedLanguage);

  const totalCount = dailyActivities.length;
  const completedCount = dailyActivities.filter(a => a.completed).length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // SVG circle calculations for r=40 (circumference = 2 * PI * 40 = 251.327)
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const periods = [
    { name: 'Morning', label: t.periods?.Morning || 'Morning', icon: 'light_mode', color: 'text-secondary-container' },
    { name: 'Afternoon', label: t.periods?.Afternoon || 'Afternoon', icon: 'sunny', color: 'text-secondary' },
    { name: 'Evening', label: t.periods?.Evening || 'Evening', icon: 'nights_stay', color: 'text-tertiary-container' },
    { name: 'Night', label: t.periods?.Night || 'Night', icon: 'dark_mode', color: 'text-outline' }
  ];

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen flex flex-col pb-32 relative overflow-x-hidden">
      <Header title="Mindly" />

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-[800px] mx-auto px-margin py-md flex flex-col gap-lg pt-4">
        <header className="mb-sm text-center">
          <h2 className="font-display text-display text-on-surface">{t.activitiesHeaderTitle}</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-2">
            {t.activitiesSubtitle}
          </p>
        </header>

        {/* Dynamic Progress Circle */}
        <div className="flex justify-center items-center py-4 mb-sm">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                className="text-surface-variant stroke-current"
                cx="50"
                cy="50"
                fill="transparent"
                r={radius}
                strokeWidth="8"
              />
              <circle
                className="text-primary stroke-current transition-all duration-700 ease-out"
                cx="50"
                cy="50"
                fill="transparent"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                strokeWidth="8"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-display text-primary leading-none">
                {percentage}%
              </span>
              <span className="font-label-bold text-on-surface-variant mt-1 text-sm">
                {t.doneOf(completedCount, totalCount)}
              </span>
            </div>
          </div>
        </div>

        {/* Routine Sections */}
        {periods.map(period => {
          const sectionActivities = dailyActivities.filter(a => a.period === period.name);
          if (sectionActivities.length === 0) return null;

          return (
            <section key={period.name} className="flex flex-col gap-sm">
              <h3 className={`font-headline-md text-headline-md ${period.color} flex items-center gap-2`}>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
                  {period.icon}
                </span>
                {period.label}
              </h3>

              <div className="flex flex-col gap-3">
                {sectionActivities.map(rawActivity => {
                  const activity = localizeActivity(rawActivity, selectedLanguage);
                  return (
                    <label
                      key={activity.id}
                      className={`tactical-card p-md flex items-center justify-between cursor-pointer group transition-all select-none ${
                        activity.completed
                          ? 'bg-surface-container-low/60 border-primary/40 opacity-90'
                          : 'bg-surface-container-lowest hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-md">
                        <input
                          type="checkbox"
                          checked={activity.completed}
                          onChange={() => toggleActivity(activity.id)}
                          className="tactical-checkbox flex-shrink-0"
                        />
                        <div>
                          <h4
                            className={`font-headline-md text-[20px] text-on-surface ${
                              activity.completed ? 'line-through text-on-surface-variant opacity-75' : ''
                            }`}
                          >
                            {activity.name}
                          </h4>
                          <p className="font-body-md text-on-surface-variant text-sm">
                            {activity.time}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.completed
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-surface-variant text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                          {activity.icon || 'schedule'}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      <BottomNav />
    </div>
  );
};
