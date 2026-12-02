import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { EncouragementModal } from '../components/EncouragementModal';
import { MemoriesSection } from '../components/MemoriesSection';

export const FamilyOverviewScreen = () => {
  const {
    currentUser,
    activeSeniorId,
    dailyActivities,
    recentActivities,
    completedLevels,
    gameProgress,
    encouragementMessages,
    xp,
    streak,
    connectToSenior,
    showToast,
    setScreen
  } = useMindly();
  const [isEncouragementOpen, setIsEncouragementOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setConnecting(true);
    try {
      await connectToSenior(inviteCode);
      setInviteCode('');
    } catch (err) {
      showToast(err.message || 'Invalid invitation code', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const totalCount = dailyActivities.length;
  const completedCount = dailyActivities.filter(a => a.completed).length;

  // Circular progress for Daily Goal (r=46 -> circumference = 2 * PI * 46 = 289.026)
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = totalCount > 0 ? circumference - (completedCount / totalCount) * circumference : circumference;

  // Real memory & attention scores computed from game_progress accuracy
  const memoryGames = gameProgress.filter(g => g.completed && (g.game_type === 'memory-match' || g.game_type === 'family-recall'));
  const attentionGames = gameProgress.filter(g => g.completed && (g.game_type === 'word-puzzle' || g.game_type === 'honeycomb'));
  const memoryScore = memoryGames.length > 0
    ? Math.round(memoryGames.reduce((sum, g) => sum + Number(g.accuracy || 0), 0) / memoryGames.length)
    : 0;
  const attentionScore = attentionGames.length > 0
    ? Math.round(attentionGames.reduce((sum, g) => sum + Number(g.accuracy || 0), 0) / attentionGames.length)
    : 0;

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
                {activeSeniorId
                  ? `Here is how ${currentUser.name} is doing today. (${xp} XP • Level ${completedLevels.length}/20 • ${streak}d streak)`
                  : 'Connect to a Senior account to view progress and manage routines.'}
              </p>
            </div>
            {activeSeniorId && (
              <button
                onClick={() => setScreen('family_routine')}
                className="hidden sm:flex items-center gap-1 bg-surface-container-high text-on-surface font-label-bold text-sm px-4 py-2 rounded-xl border border-outline-variant hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">edit_calendar</span>
                Manage Routine
              </button>
            )}
          </div>
        </section>

        {/* Connect to Senior Card (shown when not yet linked) */}
        {!activeSeniorId && (
          <form
            onSubmit={handleConnect}
            className="card-elevated rounded-2xl p-6 flex flex-col gap-4 shadow-sm border-2 border-secondary-container"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">link</span>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Connect to Senior Account
                </h3>
                <p className="text-sm text-on-surface-variant">
                  Ask your senior family member for the 6-character invitation code on their Profile screen.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Enter 6-character code (e.g. A7K9P2)"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="flex-1 bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-widest"
              />
              <button
                type="submit"
                disabled={connecting}
                className="bg-primary-container text-on-primary-container font-label-bold px-6 py-3 rounded-xl tactile-button border-on-primary-fixed-variant"
              >
                {connecting ? 'Connecting...' : 'Connect Account'}
              </button>
            </div>
          </form>
        )}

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

        {/* Family-Shared Memories (Upload & Gallery) */}
        {activeSeniorId && <MemoriesSection canUpload={true} />}

        {/* Encouragement History */}
        {activeSeniorId && encouragementMessages.length > 0 && (
          <section className="flex flex-col gap-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Recent Encouragements
            </h3>
            <div className="card-elevated rounded-xl p-4 space-y-2 shadow-sm">
              {encouragementMessages.slice(0, 3).map((msg) => (
                <div key={msg.id} className="bg-surface-container-low rounded-lg p-3 flex justify-between items-start gap-2">
                  <div>
                    <p className="font-body-md text-sm text-on-surface font-semibold">"{msg.text}"</p>
                    <span className="text-xs text-on-surface-variant">From {msg.from}</span>
                  </div>
                  <span className="text-xs text-on-surface-variant whitespace-nowrap">{msg.time}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent Activity Feed matching Stitch */}
        <section className="flex flex-col gap-md">
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Recent Senior Activity
          </h3>
          <div className="card-elevated rounded-xl flex flex-col overflow-hidden shadow-sm">
            {recentActivities.length === 0 ? (
              <div className="p-6 text-center text-sm text-on-surface-variant">
                No completed activities or games recorded yet.
              </div>
            ) : (
              recentActivities.map((act, i) => (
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
              ))
            )}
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
