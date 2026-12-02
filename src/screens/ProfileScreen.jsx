import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { Header } from '../components/Header';
import { BottomNav } from '../components/BottomNav';
import { SpeedDialModal } from '../components/SpeedDialModal';

export const ProfileScreen = () => {
  const {
    currentUser,
    ownProfile,
    familyLinks,
    emergencyContacts,
    setScreen,
    userRole,
    selectedLanguage,
    signOut,
    updateProfileInfo,
    saveEmergencyContact,
    deleteEmergencyContact,
    connectToSenior,
    disconnectFamilyLink,
    showToast
  } = useMindly();

  const [activeSpeedDial, setActiveSpeedDial] = useState(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: currentUser.name || '',
    age: currentUser.age || '',
    condition: currentUser.condition || '',
    address: currentUser.address || ''
  });

  const [editingContact, setEditingContact] = useState(null);
  const [contactForm, setContactForm] = useState({
    contact_name: '',
    relationship: '',
    phone_number: '',
    contact_type: 'family'
  });

  const [inviteInput, setInviteInput] = useState('');
  const [linking, setLinking] = useState(false);

  const handleOpenSpeedDial = (type, number, name) => {
    setActiveSpeedDial({ type, number, name });
  };

  const handleOpenEditProfile = () => {
    setProfileForm({
      name: currentUser.name || '',
      age: currentUser.age || '',
      condition: currentUser.condition || '',
      address: currentUser.address || ''
    });
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfileInfo(profileForm);
    setIsEditProfileOpen(false);
  };

  const handleOpenAddContact = () => {
    setContactForm({ contact_name: '', relationship: '', phone_number: '', contact_type: 'family' });
    setEditingContact({ isNew: true });
  };

  const handleOpenEditContact = (c) => {
    setContactForm({
      id: c.id,
      contact_name: c.contact_name,
      relationship: c.relationship,
      phone_number: c.phone_number,
      contact_type: c.contact_type
    });
    setEditingContact({ isNew: false });
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    await saveEmergencyContact(contactForm);
    setEditingContact(null);
  };

  const handleLinkSenior = async (e) => {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    setLinking(true);
    try {
      await connectToSenior(inviteInput);
      setInviteInput('');
    } catch (err) {
      showToast(err.message || 'Invalid invitation code', 'error');
    } finally {
      setLinking(false);
    }
  };

  const handleCopyInvite = () => {
    if (!currentUser.invitationCode) return;
    navigator.clipboard?.writeText(currentUser.invitationCode);
    showToast(`Invitation code ${currentUser.invitationCode} copied!`, 'content_copy');
  };

  const familyContactObj = emergencyContacts.find(c => c.contact_type === 'family');
  const policeContactObj = emergencyContacts.find(c => c.contact_type === 'police');
  const hospitalContactObj = emergencyContacts.find(c => c.contact_type === 'hospital');

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header title="My Profile" />

      <main className="max-w-[800px] mx-auto px-margin py-lg space-y-lg pt-4">
        {/* Profile Header */}
        <section className="flex flex-col items-center justify-center space-y-md">
          <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-primary-container bg-surface-container-high shadow-md flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-7xl" style={{ fontVariationSettings: '"FILL" 1' }}>
              {userRole === 'senior' ? 'face' : 'family_restroom'}
            </span>
          </div>
          <div className="text-center">
            <h2 className="font-display text-display text-on-surface font-extrabold bricolage-font">
              {userRole === 'senior' ? currentUser.name : (ownProfile?.name || 'Family Member')}
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <span className="font-body-md text-on-surface-variant text-sm">
                {userRole === 'senior' && currentUser.age ? `Age ${currentUser.age} • ` : ''}
                Role: <strong className="capitalize">{userRole}</strong> • Language: <strong>{selectedLanguage}</strong>
              </span>
              <button
                onClick={() => setScreen('language')}
                className="text-xs px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                title="Change language"
              >
                <span className="material-symbols-outlined text-sm">translate</span>
                Change
              </button>
              <button
                onClick={handleOpenEditProfile}
                className="text-xs px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                Edit Info
              </button>
            </div>
          </div>
        </section>

        {/* Family Linking / Invitation Code Card */}
        <section className="tactile-card rounded-xl p-margin space-y-3">
          {userRole === 'senior' ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Family Invitation Code
                </h3>
                <p className="text-sm text-on-surface-variant">
                  Share this code with your family member so they can connect to your account.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-extrabold tracking-widest bg-primary-fixed/40 text-on-primary-fixed px-4 py-2 rounded-xl border-2 border-primary-container">
                  {currentUser.invitationCode || '------'}
                </span>
                <button
                  onClick={handleCopyInvite}
                  className="p-2.5 rounded-xl bg-surface-container-high hover:bg-surface-variant text-on-surface"
                  title="Copy code"
                >
                  <span className="material-symbols-outlined">content_copy</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLinkSenior} className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex-1">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-1">
                  Connect to Senior Account
                </h3>
                <p className="text-xs text-on-surface-variant mb-2">
                  {currentUser.id && ownProfile?.id !== currentUser.id
                    ? `Currently connected to: ${currentUser.name}`
                    : 'Enter the 6-character invitation code from your senior family member.'}
                </p>
                <input
                  type="text"
                  placeholder="Enter 6-character code (e.g. A7K9P2)"
                  value={inviteInput}
                  onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
                  className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2 text-sm uppercase tracking-widest font-bold"
                />
              </div>
              <button
                type="submit"
                disabled={linking}
                className="bg-primary-container text-on-primary-container font-label-bold px-5 py-2.5 rounded-xl tactile-button border-on-primary-fixed-variant"
              >
                {linking ? 'Connecting...' : 'Connect'}
              </button>
            </form>
          )}

          {familyLinks.length > 0 && (
            <div className="pt-2 border-t border-surface-variant space-y-2">
              <p className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant">
                Connected Accounts
              </p>
              {familyLinks.map((link) => (
                <div key={link.id} className="flex items-center justify-between text-sm bg-surface-container-low px-3 py-2 rounded-lg">
                  <span>{link.family?.name || currentUser.name} ({link.connection_status})</span>
                  <button
                    onClick={() => disconnectFamilyLink(link.id)}
                    className="text-xs text-error font-bold hover:underline"
                  >
                    Disconnect
                  </button>
                </div>
              ))}
            </div>
          )}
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
                  {familyContactObj
                    ? `${familyContactObj.contact_name} (${familyContactObj.relationship}) • ${familyContactObj.phone_number}`
                    : 'Not configured'}
                </p>
              </div>
            </div>
            {familyContactObj && (
              <button
                onClick={() => handleOpenSpeedDial('family', familyContactObj.phone_number, familyContactObj.contact_name)}
                className="tactile-btn bg-primary-container text-on-primary-container font-label-bold text-label-bold px-lg py-sm rounded-lg flex items-center justify-center space-x-base border-b-[6px] border-[#46A302]"
              >
                <span className="material-symbols-outlined">call</span>
                <span>Call</span>
              </button>
            )}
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
          <div className="flex items-center justify-between">
            <h2 className="font-headline-lg text-headline-lg text-error bricolage-font font-bold flex items-center space-x-base">
              <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                warning
              </span>
              <span>Emergency Help</span>
            </h2>
            <button
              onClick={handleOpenAddContact}
              className="text-xs font-label-bold bg-surface-container-high px-3 py-1.5 rounded-xl border border-outline-variant hover:bg-surface-variant flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              Add Contact
            </button>
          </div>

          <div className="grid grid-cols-2 gap-gutter">
            <button
              onClick={() =>
                handleOpenSpeedDial(
                  'police',
                  policeContactObj?.phone_number || '100',
                  policeContactObj?.contact_name || 'Police Department'
                )
              }
              className="tactile-btn bg-secondary text-on-secondary rounded-xl p-margin flex flex-col items-center justify-center space-y-sm min-h-[120px] border-b-[6px] border-[#004c6e]"
            >
              <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                local_police
              </span>
              <span className="font-headline-md text-headline-md font-bold">Police</span>
            </button>

            <button
              onClick={() =>
                handleOpenSpeedDial(
                  'hospital',
                  hospitalContactObj?.phone_number || '108',
                  hospitalContactObj?.contact_name || 'Emergency Hospital'
                )
              }
              className="tactile-btn bg-error text-on-error rounded-xl p-margin flex flex-col items-center justify-center space-y-sm min-h-[120px] border-b-[6px] border-[#93000a]"
            >
              <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                ambulance
              </span>
              <span className="font-headline-md text-headline-md font-bold">Hospital</span>
            </button>
          </div>

          {/* All Saved Emergency Contacts */}
          {emergencyContacts.length > 0 && (
            <div className="space-y-2 pt-2">
              {emergencyContacts.map((c) => (
                <div key={c.id} className="tactile-card rounded-xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-label-bold text-sm text-on-surface">
                      {c.contact_name} <span className="text-xs text-on-surface-variant">({c.relationship || c.contact_type})</span>
                    </p>
                    <a href={`tel:${c.phone_number}`} className="text-xs text-secondary font-bold hover:underline">
                      {c.phone_number}
                    </a>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditContact(c)}
                      className="p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant"
                      aria-label={`Edit ${c.contact_name}`}
                    >
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <button
                      onClick={() => deleteEmergencyContact(c.id)}
                      className="p-2 rounded-full hover:bg-error-container text-error"
                      aria-label={`Delete ${c.contact_name}`}
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Log Out */}
        <section className="pt-md border-t-2 border-surface-variant flex flex-col sm:flex-row gap-3">
          <button
            onClick={signOut}
            className="flex-1 bg-surface-container-highest text-error font-label-bold py-3 rounded-xl tactile-button border-outline flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">logout</span>
            Log Out
          </button>
        </section>
      </main>

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
          >
            <h3 className="font-headline-md text-headline-md text-on-surface">Edit Profile Information</h3>
            <input
              type="text"
              required
              placeholder="Name"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Age"
              value={profileForm.age}
              onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Health Condition"
              value={profileForm.condition}
              onChange={(e) => setProfileForm({ ...profileForm, condition: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Home Address"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="flex-1 bg-surface-container-high py-3 rounded-xl font-label-bold tactile-button border-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-primary-container text-on-primary-container py-3 rounded-xl font-label-bold tactile-button border-on-primary-fixed-variant"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Emergency Contact Modal */}
      {editingContact && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveContact}
            className="bg-surface-container-lowest border-2 border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
          >
            <h3 className="font-headline-md text-headline-md text-on-surface">
              {editingContact.isNew ? 'Add Emergency Contact' : 'Edit Emergency Contact'}
            </h3>
            <input
              type="text"
              required
              placeholder="Contact Name"
              value={contactForm.contact_name}
              onChange={(e) => setContactForm({ ...contactForm, contact_name: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Relationship (e.g. Daughter, Doctor)"
              value={contactForm.relationship}
              onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={contactForm.phone_number}
              onChange={(e) => setContactForm({ ...contactForm, phone_number: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm"
            />
            <select
              value={contactForm.contact_type}
              onChange={(e) => setContactForm({ ...contactForm, contact_type: e.target.value })}
              className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="family">Family</option>
              <option value="police">Police</option>
              <option value="hospital">Hospital</option>
              <option value="other">Other</option>
            </select>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditingContact(null)}
                className="flex-1 bg-surface-container-high py-3 rounded-xl font-label-bold tactile-button border-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-primary-container text-on-primary-container py-3 rounded-xl font-label-bold tactile-button border-on-primary-fixed-variant"
              >
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}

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
