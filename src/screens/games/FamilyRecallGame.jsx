import React, { useState, useEffect } from 'react';
import { useMindly } from '../../context/MindlyContext';
import { LevelCompleteModal } from '../../components/LevelCompleteModal';
import { LEVELS } from '../../data/levels';
import { speechService } from '../../utils/speechService';
import { getTranslations, getSpeechLang, localizeQuestion } from '../../utils/translations';
import confetti from 'canvas-confetti';

export const FamilyRecallGame = ({ levelId }) => {
  const { setScreen, completeCurrentLevel, startLevel, streak, selectedLanguage } = useMindly();
  const currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const t = getTranslations(selectedLanguage);
  const speechLang = getSpeechLang(selectedLanguage);

  const rawQuestions = currentLevel.config.questions || [
    {
      id: 'q-sarah',
      correctOptionId: 'opt-sarah-1',
      personName: 'Sarah Miller',
      relationship: 'Daughter',
      location: 'Lives in Chicago, IL',
      clue: 'She visits every Sunday, loves making ginger tea with you, and sent you a voice note this morning.',
      voicePhrase: "Hi Mom, it's Sarah! I'm so proud of you and love you so much!",
      photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDvVyTfZz-PXXZOGcXYINs6DudsKOO2yEyezppsDuKziOWixaT94kTb2k3S-oguEyQ5u4OPwoJgB2two9DVcWSY9eX2mIxCLx-dOtd1IDm60G0zD9C90HcoyqyeVIUbyWpPuDIe-d6qMUIO9BwcFfZUbq0QK06UlBxBhtKPQumvCPUOszn1q7fQQNtfFYUx7nJ0id0EDE-Syl9b1Db9LpoHDgbbRv-9PQgS2Tc-YFdvkHYvRUBQpJRA',
      options: [
        { id: 'opt-sarah-1', letter: 'A', relation: 'Daughter', name: 'Sarah Miller' },
        { id: 'opt-sarah-2', letter: 'B', relation: 'Granddaughter', name: 'Priya Patel' },
        { id: 'opt-sarah-3', letter: 'C', relation: 'Sister', name: 'Meera Sharma' },
        { id: 'opt-sarah-4', letter: 'D', relation: 'Friend / Neighbor', name: 'Anita Roy' }
      ]
    }
  ];

  // Localize each question for the selected language
  const questions = rawQuestions.map(q => localizeQuestion(q, selectedLanguage));

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [answeredState, setAnsweredState] = useState(null); // null | 'correct' | 'incorrect'
  const [showClueModal, setShowClueModal] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const currentQ = questions[currentQIndex] || questions[0];
  const totalQuestions = questions.length;
  const progressPercent = Math.round(((currentQIndex + 1) / totalQuestions) * 100);

  // Stop audio on unmount or question change
  useEffect(() => {
    speechService.stop();
    return () => {
      speechService.stop();
    };
  }, []);

  // Reset question interaction state on index change
  useEffect(() => {
    speechService.stop();
    setSelectedOptionId(null);
    setAnsweredState(null);
    setShowClueModal(false);
    setIsPlayingAudio(false);
  }, [currentQIndex, levelId, selectedLanguage]);

  // Audio / Speech Synthesis for "Listen Voice" with language-appropriate voice
  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      speechService.stop();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    speechService.speak(currentQ.voicePhrase, {
      lang: speechLang,
      pitch: 1.08,
      rate: 0.94,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => {
        playTone(440, 0.3);
        setIsPlayingAudio(false);
      }
    });
  };

  const playTone = (freq, duration) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("AudioContext not supported", e);
    }
  };

  const handleSelectOption = (optId) => {
    if (answeredState === 'correct') return;
    setSelectedOptionId(optId);
    setAnsweredState(null);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId) return;

    if (selectedOptionId === currentQ.correctOptionId) {
      // Correct!
      setAnsweredState('correct');
      playTone(587.33, 0.4); // D5 chime
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch (e) {}
    } else {
      // Incorrect
      setAnsweredState('incorrect');
      playTone(293.66, 0.3);
    }
  };

  const handleNext = () => {
    speechService.stop();
    if (currentQIndex + 1 < totalQuestions) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      completeCurrentLevel();
      setShowCompleteModal(true);
    }
  };

  const handleSkip = () => {
    speechService.stop();
    handleNext();
  };

  const handleContinueNextLevel = () => {
    speechService.stop();
    setShowCompleteModal(false);
    const nextLevelId = Math.min(levelId + 1, 20);
    startLevel(nextLevelId);
  };

  const handleReplay = () => {
    speechService.stop();
    setShowCompleteModal(false);
    setCurrentQIndex(0);
    setSelectedOptionId(null);
    setAnsweredState(null);
  };

  return (
    <div className="bg-[#f9f9f6] text-[#2b2b2b] font-body-md antialiased min-h-screen flex flex-col justify-between select-none">
      
      {/* Top Header / Navigation */}
      <header className="sticky top-0 z-30 bg-[#f9f9f6]/95 backdrop-blur-md px-4 sm:px-8 pt-4 pb-3 border-b border-[#e5e5e0]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 sm:gap-6">
          {/* Close / Back Button */}
          <button
            onClick={() => {
              speechService.stop();
              setScreen('journey');
            }}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-white border-2 border-[#e5e5e0] text-[#6b7280] hover:bg-gray-100 active:bg-gray-200 transition-all cursor-pointer shadow-sm flex-shrink-0"
            aria-label="Exit Game"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>

          {/* Progress Bar */}
          <div className="flex-1 max-w-2xl px-2">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#6b7280] mb-1.5">
              <span className="font-display tracking-wide uppercase text-[12px] sm:text-xs text-[#46a302] font-extrabold">
                {t.familySpotlightTitle} • {t.levelLabel(levelId)}
              </span>
              <span>{t.questionCounter(currentQIndex + 1, totalQuestions)}</span>
            </div>
            <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden p-0.5 border border-gray-300">
              <div
                className="bg-[#58cc02] h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Streak Badge */}
          <div className="flex items-center gap-1.5 bg-amber-50 border-2 border-amber-200 px-3.5 py-1.5 rounded-full text-amber-700 font-bold text-sm sm:text-base shadow-sm flex-shrink-0">
            <span className="material-symbols-outlined text-xl text-amber-500 icon-fill">
              local_fire_department
            </span>
            <span>{streak || 14}</span>
          </div>
        </div>
      </header>

      {/* Main Game Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col justify-center">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT COLUMN (Photo Card & Voice Clues) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            
            {/* Family Member Photo Card */}
            <div className="relative bg-white rounded-3xl p-4 sm:p-5 border-2 border-[#e5e5e0] tactile-card w-full max-w-[360px] sm:max-w-[400px] shadow-md">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner">
                <img
                  src={currentQ.photoUrl}
                  alt="Family member portrait"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80';
                  }}
                />
                
                {/* Audio Pronunciation / Voice Hint Button */}
                <button
                  onClick={handlePlayVoice}
                  className={`absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm hover:bg-white text-[#2b2b2b] px-4 py-2 rounded-full text-sm font-bold border border-gray-200 shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
                    isPlayingAudio ? 'ring-2 ring-[#1cb0f6] bg-blue-50 text-[#1cb0f6]' : ''
                  }`}
                  title="Listen to this person's voice"
                >
                  <span className={`material-symbols-outlined text-lg ${isPlayingAudio ? 'text-[#1cb0f6] animate-pulse' : 'text-[#1cb0f6]'}`}>
                    volume_up
                  </span>
                  <span>{isPlayingAudio ? t.listening : t.listenVoice}</span>
                </button>
              </div>

              {/* Relationship Location & Clue Toggle */}
              <div className="mt-3 px-1 flex items-center justify-between text-sm text-[#6b7280]">
                <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <span className="material-symbols-outlined text-base text-emerald-600 icon-fill">
                    verified
                  </span>
                  {currentQ.location}
                </span>
                <button
                  onClick={() => setShowClueModal(prev => !prev)}
                  className="text-[#1cb0f6] font-bold hover:underline flex items-center gap-1 text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">lightbulb</span>
                  {showClueModal ? t.hideClue : t.clue}
                </button>
              </div>

              {/* Expandable Clue Tip */}
              {showClueModal && (
                <div className="mt-3 p-3 bg-amber-50/90 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900 animate-fade-in flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-lg text-amber-600 flex-shrink-0 mt-0.5">
                    tips_and_updates
                  </span>
                  <p className="leading-snug">{currentQ.clue}</p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN (Question & 4 Multiple Choice Option Buttons) */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full">
            
            {/* Question Headline */}
            <div className="text-left mb-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-100 text-[#46a302] text-xs sm:text-sm font-bold font-display uppercase tracking-wider mb-2">
                <span className="material-symbols-outlined text-base">face</span>
                {t.whoIsThis}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#2b2b2b] tracking-tight">
                {t.canYouName}
              </h1>
              <p className="text-base text-[#6b7280] mt-1">
                {t.takeYourTime}
              </p>
            </div>

            {/* 4 Multiple Choice Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full mb-6">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isCorrect = answeredState === 'correct' && opt.id === currentQ.correctOptionId;
                const isWrongSelection = answeredState === 'incorrect' && isSelected;

                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`tactile-btn text-left p-4 sm:p-5 rounded-2xl flex flex-col justify-between transition-all group relative overflow-hidden cursor-pointer min-h-[96px] ${
                      isCorrect
                        ? 'tactile-btn-primary bg-green-50 border-2 border-[#58cc02]'
                        : isWrongSelection
                        ? 'bg-amber-50 border-2 border-amber-500'
                        : isSelected
                        ? 'tactile-btn-selected bg-blue-50 border-2 border-[#1cb0f6]'
                        : 'bg-white border-2 border-[#e5e5e0] hover:border-gray-300 hover:bg-gray-50/60 active:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full mb-1.5">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs sm:text-sm font-black font-display ${
                          isCorrect
                            ? 'bg-[#58cc02] text-white'
                            : isSelected
                            ? 'bg-[#1cb0f6] text-white'
                            : 'bg-gray-100 text-[#6b7280]'
                        }`}
                      >
                        {opt.letter}
                      </span>
                      {isSelected && (
                        <span
                          className={`material-symbols-outlined text-xl ${
                            isCorrect
                              ? 'text-[#58cc02]'
                              : isWrongSelection
                              ? 'text-amber-600'
                              : 'text-[#1cb0f6]'
                          }`}
                        >
                          {isCorrect ? 'check_circle' : isWrongSelection ? 'help' : 'check_circle'}
                        </span>
                      )}
                    </div>
                    <div>
                      <span
                        className={`text-xs uppercase font-extrabold tracking-wider block mb-0.5 ${
                          isCorrect
                            ? 'text-[#46a302]'
                            : isSelected
                            ? 'text-[#1cb0f6]'
                            : 'text-[#6b7280]'
                        }`}
                      >
                        {opt.relation}
                      </span>
                      <span className="text-lg sm:text-xl font-display font-extrabold text-[#2b2b2b] leading-tight">
                        {opt.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Feedback Message Bar */}
            {answeredState === 'correct' && (
              <div className="w-full p-4 bg-green-100/90 border-2 border-[#58cc02] text-green-900 rounded-2xl flex items-center gap-3 mb-4 animate-bounce shadow-sm">
                <span className="material-symbols-outlined text-3xl text-[#46a302] icon-fill flex-shrink-0">
                  task_alt
                </span>
                <div className="text-base font-bold">
                  {t.correctBanner(currentQ.personName, currentQ.relationship)}
                </div>
              </div>
            )}

            {answeredState === 'incorrect' && (
              <div className="w-full p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-2xl flex items-center gap-3 mb-4 animate-fade-in shadow-sm">
                <span className="material-symbols-outlined text-3xl text-amber-600 flex-shrink-0">
                  lightbulb
                </span>
                <div className="text-sm">
                  {t.incorrectBanner}
                </div>
              </div>
            )}

            {/* In-column Desktop Action Buttons */}
            <div className="hidden lg:flex items-center gap-4 mt-2">
              <button
                onClick={handleSkip}
                className="tactile-btn bg-gray-100 border-2 border-gray-200 text-[#6b7280] font-bold px-6 py-4 rounded-2xl text-base flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
              >
                {t.skip}
              </button>

              {answeredState === 'correct' ? (
                <button
                  onClick={handleNext}
                  className="tactile-btn tactile-btn-primary flex-1 bg-[#58cc02] border-2 border-[#46a302] text-white font-display font-extrabold text-xl py-4 px-8 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#52be02] transition-all cursor-pointer shadow-lg"
                >
                  <span>{currentQIndex + 1 === totalQuestions ? t.completeLevel : t.continue}</span>
                  <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                </button>
              ) : (
                <button
                  onClick={handleCheckAnswer}
                  disabled={!selectedOptionId}
                  className={`tactile-btn flex-1 font-display font-extrabold text-xl py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedOptionId
                      ? 'tactile-btn-primary bg-[#58cc02] border-2 border-[#46a302] text-white hover:bg-[#52be02] shadow-lg'
                      : 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
                  }`}
                >
                  <span>{t.checkAnswer}</span>
                  <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                </button>
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Bottom Sticky Action Bar (For Mobile & Smaller Displays) */}
      <footer className="lg:hidden z-30 bg-white border-t-2 border-[#e5e5e0] p-4 shadow-lg sticky bottom-0">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button
            onClick={handleSkip}
            className="tactile-btn bg-gray-100 border-2 border-gray-200 text-[#6b7280] font-bold px-4 py-3.5 rounded-2xl text-sm flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
          >
            {t.skip}
          </button>

          {answeredState === 'correct' ? (
            <button
              onClick={handleNext}
              className="tactile-btn tactile-btn-primary flex-1 bg-[#58cc02] border-2 border-[#46a302] text-white font-display font-extrabold text-lg py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#52be02] transition-all cursor-pointer"
            >
              <span>{currentQIndex + 1 === totalQuestions ? t.completeLevel : t.continue}</span>
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </button>
          ) : (
            <button
              onClick={handleCheckAnswer}
              disabled={!selectedOptionId}
              className={`tactile-btn flex-1 font-display font-extrabold text-lg py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                selectedOptionId
                  ? 'tactile-btn-primary bg-[#58cc02] border-2 border-[#46a302] text-white hover:bg-[#52be02]'
                  : 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
              }`}
            >
              <span>{t.checkAnswer}</span>
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </button>
          )}
        </div>
      </footer>

      {/* Level Completion Modal */}
      <LevelCompleteModal
        isOpen={showCompleteModal}
        level={currentLevel}
        onContinue={handleContinueNextLevel}
        onReplay={handleReplay}
      />

    </div>
  );
};
