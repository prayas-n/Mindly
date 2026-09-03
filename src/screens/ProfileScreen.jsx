import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { SpeedDialModal } from '../components/SpeedDialModal';

export const ProfileScreen = () => {
  const { currentUser, setScreen, setRole, userRole, selectedLanguage } = useMindly();

  const [activeSpeedDial, setActiveSpeedDial] = useState(null); // { type, number, name }

  const handleOpenSpeedDial = (type, number, name) => {
    setActiveSpeedDial({ type, number, name });
  };

  const handleLogout = () => {
    setScreen('welcome');
  };

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header title="My Profile" />

      <main className="max-w-[800px] mx-auto px-margin py-lg space-y-lg pt-4">
        {/* Profile Header */}
        <section className="flex flex-col items-center justify-center space-y-md">
          <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-primary-container bg-surface-container-high shadow-md">
            <img
              alt={currentUser.name}
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80";
              }}
            />
          </div>
          <div className="text-center">
            <h2 className="font-display text-display text-on-surface font-extrabold bricolage-font">
              {currentUser.name}
            </h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="font-body-md text-on-surface-variant text-sm">
                Age {currentUser.age} • Language: <strong>{selectedLanguage}</strong>
              </span>
              <button
                onClick={() => setScreen('language')}
                className="text-xs px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                title="Change language"
              >
                <span className="material-symbols-outlined text-sm">translate</span>
                Change
              </button>
            </div>
          </div>
        </section>

        {/* Information Cards matching Stitch */}
        <section className="space-y-md">
          {/* Health Status */}
          <div className="tactile-card rounded-xl p-margin flex items-center space-x-md">
            <div className="bg-secondary-container text-on-secondary-container p-3 rounded-full flex-shrink-0">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                monitor_heart
              </span>
            </div>
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface bricolage-font mb-xs">
                Health Status
              </h3>
              <p className="font-body-lg text-body-lg text-on-surface-variant font-bold">
                Condition: {currentUser.condition}
              </p>
            </div>
          </div>

          {/* Family Contact */}
          <div className="tactile-card rounded-xl p-margin flex flex-col md:flex-row md:items-center justify-between space-y-md md:space-y-0">
            <div className="flex items-center space-x-md">
              <div className="bg-tertiary-container text-on-tertiary-container p-3 rounded-full flex-shrink-0">
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                  contact_phone
                </span>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface bricolage-font mb-xs">
                  Family Contact
                </h3>
                <p className="font-body-lg text-body-lg text-on-surface-variant font-bold">
                  {currentUser.familyContactName} ({currentUser.phone})
                </p>
              </div>
            </div>
            <button
              onClick={() => handleOpenSpeedDial('family', currentUser.phone, currentUser.familyContactName)}
              className="tactile-btn bg-primary-container text-on-primary-container font-label-bold text-label-bold px-lg py-sm rounded-lg flex items-center justify-center space-x-base border-b-[6px] border-[#46A302]"
            >
              <span className="material-symbols-outlined">call</span>
              <span>Call</span>
            </button>
          </div>

          {/* Home Address */}
          <div className="tactile-card rounded-xl p-margin flex items-center space-x-md">
            <div className="bg-surface-container-high text-on-surface p-3 rounded-full flex-shrink-0">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                home
              </span>
            </div>
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface bricolage-font mb-xs">
                Home Address
              </h3>
              <p className="font-body-lg text-body-lg text-on-surface-variant font-bold">
                {currentUser.address}
              </p>
            </div>
          </div>
        </section>

        {/* Emergency Section matching Stitch */}
        <section className="mt-xl pt-lg border-t-2 border-outline-variant space-y-md">
          <h2 className="font-headline-lg text-headline-lg text-error bricolage-font font-bold flex items-center space-x-base">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              warning
            </span>
            <span>Emergency Help</span>
          </h2>

          <div className="grid grid-cols-2 gap-gutter">
            {/* Police Button */}
            <button
              onClick={() => handleOpenSpeedDial('police', currentUser.emergencyContacts.police, 'Police Department')}
              className="tactile-btn bg-secondary text-on-secondary rounded-xl p-margin flex flex-col items-center justify-center space-y-sm min-h-[120px] border-b-[6px] border-[#004c6e]"
            >
              <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                local_police
              </span>
              <span className="font-headline-md text-headline-md font-bold">
                Police
              </span>
            </button>

            {/* Hospital Button */}
            <button
              onClick={() => handleOpenSpeedDial('hospital', currentUser.emergencyContacts.hospital, 'Emergency Hospital')}
              className="tactile-btn bg-error text-on-error rounded-xl p-margin flex flex-col items-center justify-center space-y-sm min-h-[120px] border-b-[6px] border-[#93000a]"
            >
              <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                ambulance
              </span>
              <span className="font-headline-md text-headline-md font-bold">
                Hospital
              </span>
            </button>
          </div>
        </section>

        {/* Switch Role or Log Out */}
        <section className="pt-md border-t-2 border-surface-variant flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              if (userRole === 'senior') {
                setRole('family');
                setScreen('family_overview');
              } else {
                setRole('senior');
                setScreen('journey');
              }
            }}
            className="flex-1 bg-surface-container-high text-on-surface font-label-bold py-3 rounded-xl tactile-button border-outline flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">swap_horiz</span>
            Switch to {userRole === 'senior' ? 'Family View' : 'Senior View'}
          </button>

          <button
            onClick={handleLogout}
            className="flex-1 bg-surface-container-highest text-error font-label-bold py-3 rounded-xl tactile-button border-outline flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">logout</span>
            Log Out
          </button>
        </section>
      </main>

      <SpeedDialModal
        isOpen={!!activeSpeedDial}
        onClose={() => setActiveSpeedDial(null)}
        contactType={activeSpeedDial?.type}
        contactNumber={activeSpeedDial?.number}
        contactName={activeSpeedDial?.name}
      />

      <BottomNav />
    </div>
  );
};
