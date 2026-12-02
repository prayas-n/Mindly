import React, { useState } from 'react';
import { useMindly } from '../context/MindlyContext';
import { REGIONAL_LANGUAGES } from '../data/levels';
import { speechService } from '../utils/speechService';
import { getSpeechLang } from '../utils/translations';

export const LanguageScreen = () => {
  const { selectedLanguage, selectLanguage, setScreen } = useMindly();
  const [playingId, setPlayingId] = useState(null);

  const handleContinue = () => {
    setScreen('home');
  };

  const handlePlayAudio = (e, lang) => {
    e.stopPropagation();
    if (playingId === lang.id) {
      speechService.stop();
      setPlayingId(null);
      return;
    }
    setPlayingId(lang.id);
    speechService.speak(lang.greeting || lang.native, {
      lang: getSpeechLang(lang.label),
      rate: 0.9,
      pitch: 1.08,
      onEnd: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  };

  return (
    <div
      className="text-on-surface font-body-md min-h-screen flex flex-col items-center"
      style={{
        backgroundColor: '#F7F7F7',
        backgroundImage: `
          radial-gradient(circle at 50% 100%, #EDF7E7 0%, transparent 60%),
          radial-gradient(circle at 100% 50%, #EDF7E7 0%, transparent 50%),
          radial-gradient(circle at 0% 0%, #EDF7E7 0%, transparent 40%)`,
        backgroundSize: '100vw 100vh',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Top App Bar */}
      <header className="bg-surface/95 backdrop-blur-sm text-primary font-headline-md w-full px-margin py-base max-w-[560px] mx-auto sticky top-0 z-20 flex justify-between items-center border-b border-surface-container-high">
        <button
          onClick={() => setScreen('welcome')}
          aria-label="Go back"
          className="text-on-surface-variant hover:bg-surface-container-high p-2 rounded-full transition-colors flex items-center justify-center active:scale-95"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>
            arrow_back
          </span>
        </button>
        <span className="font-headline-md text-headline-md font-bold text-primary text-center flex-grow">
          Mindly
        </span>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="w-full max-w-[560px] px-margin pt-6 pb-36 flex-grow flex flex-col">
        {/* Headline */}
        <div className="text-center mb-6">
          <h1 className="font-display font-extrabold text-3xl leading-tight text-on-surface mb-2 tracking-tight">
            Which language feels<br />most comfortable?
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            We'll set up your village in this language.
          </p>
        </div>

        {/* Language Cards */}
        <div
          className="flex flex-col gap-3.5 flex-grow"
          role="radiogroup"
          aria-label="Choose your preferred language"
        >
          {REGIONAL_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.label;
            const isPlaying  = playingId === lang.id;

            return (
              <div
                key={lang.id}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => selectLanguage(lang.label)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    selectLanguage(lang.label);
                  }
                }}
                className={`
                  group flex items-center justify-between gap-3 cursor-pointer
                  rounded-2xl p-3.5 border-2 transition-all select-none
                  ${isSelected
                    ? 'bg-[#f0f9ff] border-[#2fb8ff]'
                    : 'bg-white border-outline-variant hover:bg-surface-container-low'
                  }
                `}
                style={{
                  boxShadow: isSelected
                    ? '0 4px 0 #006590'
                    : '0 4px 0 #becbb1',
                  transform: 'translateY(0)',
                  transition: 'box-shadow 0.12s ease, transform 0.12s ease, border-color 0.12s ease',
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(3px)';
                  e.currentTarget.style.boxShadow = isSelected ? '0 1px 0 #006590' : '0 1px 0 #becbb1';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = isSelected ? '0 4px 0 #006590' : '0 4px 0 #becbb1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = isSelected ? '0 4px 0 #006590' : '0 4px 0 #becbb1';
                }}
              >
                {/* Left: Audio button + Language names */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Speaker / Audio button */}
                  <button
                    onClick={(e) => handlePlayAudio(e, lang)}
                    aria-label={`Hear pronunciation for ${lang.label}`}
                    title={`Hear ${lang.label}`}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 border transition-all active:scale-95 ${
                      isPlaying
                        ? 'bg-[#dcf5ff] border-[#2fb8ff] text-[#006590]'
                        : isSelected
                        ? 'bg-[#dcf5ff] border-[#88ceff] text-[#006590]'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container'
                    }`}
                    style={{
                      boxShadow: '0 2px 0 #becbb1',
                      transition: 'box-shadow 0.1s ease',
                    }}
                    onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(2px)'; e.currentTarget.style.boxShadow = 'none'; }}
                    onMouseUp={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 0 #becbb1'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 0 #becbb1'; }}
                  >
                    <span className={`material-symbols-outlined text-[22px] ${isPlaying ? 'animate-pulse' : ''}`}>
                      {isPlaying ? 'graphic_eq' : 'volume_up'}
                    </span>
                  </button>

                  {/* Language name in native script + English label */}
                  <div className="flex flex-col min-w-0 text-left">
                    <span
                      className={`font-headline-md font-bold text-[22px] leading-tight ${
                        isSelected ? 'text-[#006590]' : 'text-on-surface'
                      }`}
                    >
                      {lang.native}
                    </span>
                    <span className="font-body-md text-sm text-on-surface-variant">
                      {lang.label}
                    </span>
                  </div>
                </div>

                {/* Right: Radio indicator circle */}
                <div
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    isSelected
                      ? 'border-[#2fb8ff] bg-[#2fb8ff]'
                      : 'border-outline-variant bg-transparent'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-white text-lg font-bold transition-all ${
                      isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                    }`}
                  >
                    check
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Sticky Bottom Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 max-w-[560px] mx-auto px-margin pt-4 pb-6 z-20 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, #F7F7F7 60%, transparent)',
        }}
      >
        <button
          onClick={handleContinue}
          disabled={!selectedLanguage}
          className="pointer-events-auto w-full bg-primary-container text-white font-headline-md font-bold text-lg py-4 px-lg rounded-2xl min-h-[60px] flex items-center justify-center uppercase tracking-wider focus:outline-none focus:ring-4 focus:ring-primary-fixed active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            boxShadow: selectedLanguage ? '0 4px 0 #1e5000' : 'none',
          }}
          onMouseDown={(e) => { if (selectedLanguage) { e.currentTarget.style.transform = 'translateY(3px)'; e.currentTarget.style.boxShadow = '0 1px 0 #1e5000'; } }}
          onMouseUp={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = selectedLanguage ? '0 4px 0 #1e5000' : 'none'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = selectedLanguage ? '0 4px 0 #1e5000' : 'none'; }}
        >
          Continue
        </button>
      </div>
    </div>
  );
};
