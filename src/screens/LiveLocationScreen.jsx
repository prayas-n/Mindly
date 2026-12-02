import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { BottomNav } from '../components/BottomNav';
import { getTranslations } from '../utils/translations';

export const LiveLocationScreen = () => {
  const { currentUser, setScreen, selectedLanguage, showToast } = useMindly();
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isCalling, setIsCalling] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);

  const t = getTranslations(selectedLanguage || 'en');
  const seniorName = currentUser?.name || 'Anita';

  // Play a soft attention chime for "Sound Ring / Alert"
  const handleSoundRing = () => {
    setIsRinging(true);
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const playTone = (freq, delay, dur) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + dur);
        }, delay);
      };
      // Pleasant two-tone chime sequence
      playTone(587.33, 0, 0.4);   // D5
      playTone(880, 200, 0.6);     // A5
      playTone(1174.66, 400, 0.8); // D6
    } catch (e) {
      console.warn('AudioContext not supported or allowed yet', e);
    }

    if (showToast) {
      showToast(`Chime alert sent to ${seniorName}'s device`, 'success');
    }
    setTimeout(() => setIsRinging(false), 3000);
  };

  const handleCallSenior = () => {
    setIsCalling(true);
    if (showToast) {
      showToast(`Connecting direct call to ${seniorName}...`, 'info');
    }
  };

  return (
    <div className="font-body-md text-on-surface pb-32 min-h-screen bg-background">
      {/* Header Section: Back button, Live Tracker title, and status chip */}
      <header className="bg-surface border-b-2 border-outline-variant full-width top-0 z-40 sticky">
        <div className="flex justify-between items-center w-full px-margin py-base max-w-[800px] mx-auto">
          <div className="flex items-center gap-sm">
            <button
              onClick={() => setScreen('family_overview')}
              aria-label="Go back"
              className="w-10 h-10 rounded-full border-2 border-outline-variant bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors tactile-button"
            >
              <span className="material-symbols-outlined text-2xl">arrow_back</span>
            </button>
            <div>
              <h1 className="font-headline-md text-headline-md font-bold text-on-surface leading-tight">
                Live Tracker
              </h1>
              <p className="text-xs font-label-bold text-on-surface-variant">
                {seniorName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center bg-primary-container/20 text-on-primary-container rounded-full px-3 py-1 font-label-bold text-sm border-2 border-primary-container gap-1.5 shadow-[0_2px_0_#2b6c00]">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
              <span className="font-bold tracking-tight">Live • Safe</span>
            </div>
          </div>
        </div>
      </header>

      {/* Simulated Incoming / Active Call Banner */}
      {isCalling && (
        <div className="max-w-[800px] mx-auto px-margin pt-4">
          <div className="bg-primary text-on-primary rounded-xl p-4 flex items-center justify-between shadow-lg border-2 border-on-primary-fixed-variant animate-bounce-short">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                <span className="material-symbols-outlined text-2xl">call</span>
              </div>
              <div>
                <p className="font-label-bold text-sm">Connecting audio call...</p>
                <p className="text-xs text-white/80">{seniorName}'s Phone ({currentUser?.phone || 'Not set'})</p>
              </div>
            </div>
            <button
              onClick={() => setIsCalling(false)}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-label-bold px-3 py-1.5 rounded-lg border border-white/40 shadow-sm"
            >
              End Call
            </button>
          </div>
        </div>
      )}

      <main className="max-w-[800px] mx-auto px-margin py-md flex flex-col gap-lg">
        {/* Map View: Stylized block grid map with safe zone & path */}
        <section className="card-elevated rounded-xl p-3 flex flex-col gap-3 overflow-hidden shadow-sm">
          <div
            className="relative w-full h-72 sm:h-84 rounded-lg overflow-hidden bg-[#eaf2e8] border border-outline-variant transition-transform duration-300"
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
          >
            {/* Stylized Block Map Vector Layers matching Stitch */}
            <svg
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
              viewBox="0 0 400 300"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* City Block Grid */}
              <rect fill="#f4f7f2" height="70" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="110" x="10" y="10" />
              <rect fill="#f4f7f2" height="70" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="120" x="135" y="10" />
              <rect fill="#d9eed1" height="70" rx="8" stroke="#b9dbad" strokeWidth="1.5" width="120" x="270" y="10" />
              <rect fill="#f4f7f2" height="90" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="110" x="10" y="95" />

              {/* Park block */}
              <rect fill="#cdeaca" height="90" rx="8" stroke="#a4d49a" strokeWidth="2" width="120" x="135" y="95" />
              <rect fill="#f4f7f2" height="90" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="120" x="270" y="95" />
              <rect fill="#f4f7f2" height="90" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="170" x="10" y="200" />
              <rect fill="#f4f7f2" height="90" rx="8" stroke="#d5e2ce" strokeWidth="1.5" width="195" x="195" y="200" />

              {/* Street Road network */}
              <path d="M 0 88 L 400 88" stroke="#ffffff" strokeWidth="12" />
              <path d="M 0 192 L 400 192" stroke="#ffffff" strokeWidth="12" />
              <path d="M 128 0 L 128 300" stroke="#ffffff" strokeWidth="12" />
              <path d="M 262 0 L 262 300" stroke="#ffffff" strokeWidth="12" />

              {/* Safe Zone Boundary: Friendly dashed green line */}
              <rect
                fill="rgba(88, 204, 2, 0.08)"
                height="225"
                rx="28"
                stroke="#58cc02"
                strokeDasharray="8 6"
                strokeWidth="3"
                width="330"
                x="35"
                y="40"
              />

              {/* Trajectory / Morning Walk Path (Dotted Path) */}
              <path
                d="M 70 240 Q 128 240 128 150 T 205 140"
                fill="none"
                stroke="#2b6c00"
                strokeDasharray="1 8"
                strokeLinecap="round"
                strokeWidth="4"
              />

              {/* Waypoint 1: Left Home */}
              <circle cx="70" cy="240" fill="#ffffff" r="7" stroke="#2b6c00" strokeWidth="3" />
              {/* Waypoint 2: Pharmacy */}
              <circle cx="128" cy="150" fill="#ffffff" r="7" stroke="#006590" strokeWidth="3" />
            </svg>

            {/* Safe Zone Indicator Tag */}
            <div className="absolute top-3 left-3 bg-surface-container-lowest/95 backdrop-blur-sm border-2 border-primary-container px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm pointer-events-none">
              <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: '"FILL" 1' }}>
                shield
              </span>
              <span className="text-xs font-label-bold text-on-surface">Safe Geofence Zone</span>
            </div>

            {/* Map Control Buttons */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
              <button
                onClick={() => setZoomLevel(1)}
                title="Recenter map"
                aria-label="Recenter map"
                className="w-8 h-8 rounded-lg bg-surface-container-lowest border border-outline-variant shadow flex items-center justify-center text-on-surface hover:bg-surface-container transition-transform active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">my_location</span>
              </button>
              <button
                onClick={() => setZoomLevel(prev => (prev >= 1.3 ? 1 : prev + 0.15))}
                title="Zoom in / out"
                aria-label="Zoom in"
                className="w-8 h-8 rounded-lg bg-surface-container-lowest border border-outline-variant shadow flex items-center justify-center text-on-surface hover:bg-surface-container transition-transform active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">
                  {zoomLevel > 1.1 ? 'zoom_out' : 'add'}
                </span>
              </button>
            </div>

            {/* Live Location Pin with Glowing Ripple */}
            <div
              className="absolute"
              style={{ top: '140px', left: '205px', transform: 'translate(-50%, -50%)' }}
            >
              {/* Glowing ripple rings */}
              <div className="absolute -inset-4 rounded-full bg-primary-container/40 animate-pulse-ring pointer-events-none"></div>
              <div className="absolute -inset-2 rounded-full bg-primary-container/60 pointer-events-none"></div>

              {/* Pin Container with Avatar / Photo */}
              <div className="relative w-12 h-12 rounded-full border-3 border-white shadow-lg overflow-hidden bg-primary-container ring-2 ring-primary flex items-center justify-center">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={seniorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="material-symbols-outlined text-on-primary-container text-2xl font-bold">
                    elderly
                  </span>
                )}
              </div>

              {/* Live Indicator Badge */}
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-primary text-on-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white uppercase tracking-wider shadow">
                Now
              </span>
            </div>

            {/* Live Location Floating Info Bar at bottom of map */}
            <div className="absolute bottom-3 inset-x-3 bg-surface-container-lowest/95 backdrop-blur-md border border-outline-variant rounded-lg p-2.5 flex items-center justify-between shadow">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary-container/30 text-primary flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: '"FILL" 1' }}>
                    navigation
                  </span>
                </div>
                <div className="text-left">
                  <p className="font-label-bold text-xs text-on-surface">Central Park North Bench</p>
                  <p className="text-[11px] text-on-surface-variant">Accuracy: within 4 meters • Battery 84%</p>
                </div>
              </div>
              <span className="text-xs font-label-bold text-primary bg-primary-fixed/40 px-2 py-0.5 rounded border border-primary/20">
                Inside Safe Zone
              </span>
            </div>
          </div>
        </section>

        {/* Quick Action Grid matching Stitch */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
          {/* Big Primary Green Button: Call Senior */}
          <button
            onClick={handleCallSenior}
            className="btn-primary w-full bg-primary hover:bg-[#235800] text-on-primary font-label-bold text-label-bold py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm tactile-button border-on-primary-fixed-variant"
          >
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              call
            </span>
            <span>Call {seniorName}</span>
          </button>

          {/* Secondary Button: Sound Ring / Alert */}
          <button
            onClick={handleSoundRing}
            className={`btn-secondary w-full ${
              isRinging ? 'bg-secondary-container text-on-secondary-container' : 'bg-secondary hover:bg-[#005175] text-on-secondary'
            } font-label-bold text-label-bold py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm tactile-button`}
          >
            <span
              className={`material-symbols-outlined text-2xl ${isRinging ? 'animate-bounce' : ''}`}
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              ring_volume
            </span>
            <span>{isRinging ? 'Ringing Device...' : 'Sound Ring / Alert'}</span>
          </button>

          {/* Sub-action / Geofence Settings */}
          <div className="card-elevated rounded-lg p-3 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface flex-shrink-0">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  share_location
                </span>
              </div>
              <div>
                <h4 className="font-label-bold text-sm text-on-surface">Safe Geofence Alerts</h4>
                <p className="text-xs text-on-surface-variant">
                  Instant notification if {seniorName} exits 1.5 mi radius
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowGeofenceModal(true)}
              className="font-label-bold text-sm text-primary hover:underline px-3 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-center tactile-button"
            >
              View Geofence
            </button>
          </div>
        </section>

        {/* Geofence Detail Modal */}
        {showGeofenceModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-outline-variant animate-scale-up">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                    shield
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface">Geofence Perimeter</h3>
                </div>
                <button
                  onClick={() => setShowGeofenceModal(false)}
                  className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>

              <div className="space-y-3 text-sm text-on-surface-variant">
                <div className="bg-surface-container-lowest p-3 rounded-xl border border-outline-variant flex items-center justify-between">
                  <div>
                    <p className="font-label-bold text-on-surface text-sm">Designated Safe Radius</p>
                    <p className="text-xs">1.5 miles around Home Base</p>
                  </div>
                  <span className="font-display text-primary text-lg font-bold">1.5 mi</span>
                </div>

                <div className="bg-surface-container-lowest p-3 rounded-xl border border-outline-variant">
                  <p className="font-label-bold text-on-surface text-sm mb-1">Approved Safe Locations</p>
                  <ul className="text-xs space-y-1">
                    <li className="flex items-center gap-1.5 text-primary">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      Home ({currentUser?.address || 'Address not set'})
                    </li>
                    <li className="flex items-center gap-1.5 text-primary">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      Central Park & Recreation Trail
                    </li>
                    <li className="flex items-center gap-1.5 text-primary">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      Green Valley Pharmacy
                    </li>
                  </ul>
                </div>

                <p className="text-xs text-on-surface-variant italic">
                  Emergency contacts will automatically receive SMS and push notification alerts if motion is detected outside this boundary.
                </p>
              </div>

              <button
                onClick={() => setShowGeofenceModal(false)}
                className="mt-6 w-full btn-primary bg-primary text-on-primary font-label-bold py-3 rounded-xl text-center"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Today's Route Timeline matching Stitch */}
        <section className="flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Today's Route Timeline
            </h3>
            <span className="text-xs font-label-bold text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full border border-outline-variant/60">
              Today, {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
            </span>
          </div>

          <div className="card-elevated rounded-xl p-md flex flex-col gap-0 overflow-hidden shadow-sm">
            {/* Timeline Item 1 (Current): Central Park Bench */}
            <div className="relative flex items-start gap-md pb-6">
              {/* Connecting Line */}
              <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-primary"></div>
              {/* Timeline Marker */}
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0 z-10 shadow-sm ring-4 ring-primary-fixed/40">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  park
                </span>
              </div>
              {/* Content */}
              <div className="flex-grow pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-bold text-sm text-primary">10:15 AM (Current)</span>
                  <span className="text-xs bg-primary-fixed text-on-primary-fixed font-bold px-2 py-0.5 rounded-full">
                    Stationary 5 min
                  </span>
                </div>
                <h4 className="font-label-bold text-base text-on-surface mt-0.5">Central Park Bench</h4>
                <p className="font-body-md text-sm text-on-surface-variant">
                  Resting near the rose conservatory fountain. Safe zone intact.
                </p>
              </div>
            </div>

            {/* Timeline Item 2: Green Valley Pharmacy */}
            <div className="relative flex items-start gap-md pb-6">
              {/* Connecting Line */}
              <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-outline-variant"></div>
              {/* Timeline Marker */}
              <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center flex-shrink-0 z-10">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  local_pharmacy
                </span>
              </div>
              {/* Content */}
              <div className="flex-grow pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-bold text-sm text-on-surface-variant">09:50 AM</span>
                  <span className="text-xs bg-surface-container text-on-surface-variant font-bold px-2 py-0.5 rounded-full">
                    Completed task
                  </span>
                </div>
                <h4 className="font-label-bold text-base text-on-surface mt-0.5">Green Valley Pharmacy</h4>
                <p className="font-body-md text-sm text-on-surface-variant">
                  Stopped for 12 minutes. Medication reminder checked off.
                </p>
              </div>
            </div>

            {/* Timeline Item 3: Left Home */}
            <div className="relative flex items-start gap-md">
              {/* Timeline Marker */}
              <div className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center flex-shrink-0 z-10">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  home
                </span>
              </div>
              {/* Content */}
              <div className="flex-grow pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-bold text-sm text-on-surface-variant">09:20 AM</span>
                  <span className="text-xs bg-outline-variant/30 text-on-surface-variant font-bold px-2 py-0.5 rounded-full">
                    Departure confirmed
                  </span>
                </div>
                <h4 className="font-label-bold text-base text-on-surface mt-0.5">Left Home</h4>
                <p className="font-body-md text-sm text-on-surface-variant">
                  Safe Zone departure confirmed with door sensor pairing.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};
