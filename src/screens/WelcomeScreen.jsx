import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';

export const WelcomeScreen = () => {
  const { signIn, signUp, isSupabaseConfigured, showToast } = useMindly();
  const [selectedRole, setSelectedRole] = useState('senior'); // 'senior' | 'family'
  const [authMode, setAuthMode] = useState(null); // null | 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleOpenAuth = (mode) => {
    setErrorMsg('');
    setAuthMode(mode);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
      return;
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await signIn({ email, password });
        showToast('Welcome back!', 'check_circle');
      } else {
        if (!name.trim()) {
          setErrorMsg('Please enter your name.');
          setSubmitting(false);
          return;
        }
        const res = await signUp({
          email,
          password,
          name,
          age,
          role: selectedRole,
          preferredLanguage: 'English'
        });
        if (res?.user && !res?.session) {
          showToast('Account created! Please check your email to confirm, then log in.', 'mark_email_read', 6000);
          setAuthMode('login');
        } else {
          showToast('Account created!', 'check_circle');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body-md text-body-md min-h-screen flex flex-col items-center justify-center p-margin relative">
      {/* Decorative Background Elements from Stitch */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <svg
          className="absolute top-0 left-0 w-full opacity-30 text-[#EDF7E7]"
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,128L48,138.7C96,149,192,171,288,165.3C384,160,480,128,576,133.3C672,139,768,181,864,186.7C960,192,1056,160,1152,149.3C1248,139,1344,149,1392,154.7L1440,160L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"
            fill="currentColor"
            fillOpacity="1"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <main className="w-full max-w-[500px] flex flex-col items-center gap-xl relative z-10">
        {/* Branding Header */}
        <div className="flex flex-col items-center text-center gap-sm">
          <div className="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center text-primary mb-1">
            <span
              className="material-symbols-outlined text-[42px]"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              park
            </span>
          </div>
          <h1 className="font-display text-display text-primary">Mindly</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-sm">
            Cognitive games and daily support for seniors and families.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="w-full bg-error-container border-2 border-error/40 text-on-error-container rounded-2xl p-4 text-sm font-body-md">
            <p className="font-bold mb-1">Supabase Configuration Required</p>
            <p className="text-xs">
              Create a <code>.env</code> file with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see <code>.env.example</code>) and run <code>supabase/schema.sql</code> in your Supabase SQL Editor.
            </p>
          </div>
        )}

        {/* Role Selection */}
        <div className="w-full flex flex-col gap-md">
          {/* Senior Option */}
          <button
            type="button"
            onClick={() => setSelectedRole('senior')}
            className={`w-full card-depth rounded-xl p-md flex items-center gap-md transition-all group relative overflow-hidden text-left ${
              selectedRole === 'senior'
                ? 'bg-surface-container-low border-primary ring-2 ring-primary/40 shadow-sm'
                : 'bg-surface-container-lowest hover:bg-surface-container-low'
            }`}
          >
            <div
              className={`p-sm rounded-full flex-shrink-0 transition-colors ${
                selectedRole === 'senior'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-variant text-on-surface group-hover:bg-primary-container group-hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                face
              </span>
            </div>
            <div className="text-left flex-grow">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-on-surface">Senior</h2>
                {selectedRole === 'senior' && (
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                    check_circle
                  </span>
                )}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">I'm a Senior</p>
            </div>
          </button>

          {/* Family Option */}
          <button
            type="button"
            onClick={() => setSelectedRole('family')}
            className={`w-full card-depth rounded-xl p-md flex items-center gap-md transition-all group relative overflow-hidden text-left ${
              selectedRole === 'family'
                ? 'bg-surface-container-low border-secondary-container ring-2 ring-secondary-container/40 shadow-sm'
                : 'bg-surface-container-lowest hover:bg-surface-container-low'
            }`}
          >
            <div
              className={`p-sm rounded-full flex-shrink-0 transition-colors ${
                selectedRole === 'family'
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-surface-variant text-on-surface group-hover:bg-tertiary-container group-hover:text-on-tertiary-container'
              }`}
            >
              <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: '"FILL" 1' }}>
                family_restroom
              </span>
            </div>
            <div className="text-left flex-grow">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-on-surface">Family</h2>
                {selectedRole === 'family' && (
                  <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>
                    check_circle
                  </span>
                )}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">I'm a Family Member</p>
            </div>
          </button>
        </div>

        {/* Auth Form or Action Buttons */}
        {authMode ? (
          <form
            onSubmit={handleAuthSubmit}
            className="w-full bg-surface-container-lowest border-2 border-outline-variant rounded-2xl p-5 shadow-md flex flex-col gap-3.5 animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                {authMode === 'login' ? 'Log in' : `Create ${selectedRole === 'senior' ? 'Senior' : 'Family'} Account`}
              </h3>
              <button
                type="button"
                onClick={() => setAuthMode(null)}
                className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high"
                aria-label="Close form"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {errorMsg && (
              <div className="bg-error-container text-on-error-container text-xs font-bold p-3 rounded-xl">
                {errorMsg}
              </div>
            )}

            {authMode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anita Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    placeholder="68"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-label-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-container-low border-2 border-surface-variant rounded-xl px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary-container text-on-primary-container font-label-bold text-label-bold rounded-lg py-3.5 px-margin tactile-button border-on-primary-fixed-variant border-b-[4px] hover:bg-primary hover:text-on-primary min-h-[56px] flex items-center justify-center disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : authMode === 'login' ? 'Log in' : 'Create an account'}
            </button>

            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="text-xs font-label-bold text-secondary hover:underline text-center"
            >
              {authMode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Log in'}
            </button>
          </form>
        ) : (
          <div className="w-full flex flex-col gap-sm mt-2">
            <button
              type="button"
              onClick={() => handleOpenAuth('login')}
              className="w-full bg-primary-container text-on-primary-container font-label-bold text-label-bold rounded-lg py-md px-margin tactile-button border-on-primary-fixed-variant border-b-[4px] hover:bg-primary hover:text-on-primary min-h-[64px] flex items-center justify-center"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => handleOpenAuth('signup')}
              className="w-full bg-surface-container-highest text-on-surface font-label-bold text-label-bold rounded-lg py-md px-margin tactile-button border-outline border-b-[4px] hover:bg-surface-dim min-h-[64px] flex items-center justify-center"
            >
              Create an account
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
