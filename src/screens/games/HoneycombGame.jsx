import React, { useState, useEffect, useRef } from 'react';
import { useMindly } from '../../context/MindlyContext';
import { LevelCompleteModal } from '../../components/LevelCompleteModal';
import { LEVELS } from '../../data/levels';

export const HoneycombGame = ({ levelId }) => {
  const { setScreen, completeCurrentLevel, startLevel, streak, showToast } = useMindly();
  const currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[2];

  const [phase, setPhase] = useState('preview'); // 'preview' | 'input' | 'completed'
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [timeLeft, setTimeLeft] = useState(100);
  const [showModal, setShowModal] = useState(false);
  const [retries, setRetries] = useState(0);
  const startTimeRef = useRef(Date.now());
  const timerRef = useRef(null);

  const rows = currentLevel.config.rows || [2, 3];
  const targetPattern = currentLevel.config.pattern || [0, 3];
  const previewSeconds = currentLevel.config.previewSeconds || 3;

  useEffect(() => {
    setPhase('preview');
    setSelectedIndices([]);
    setShowModal(false);
    setTimeLeft(100);

    const startTime = Date.now();
    const duration = previewSeconds * 1000;

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setTimeLeft(remaining);

      if (elapsed >= duration) {
        clearInterval(timerRef.current);
        setPhase('input');
      }
    }, 50);

    return () => clearInterval(timerRef.current);
  }, [levelId]);

  const handleTileClick = (cellIndex) => {
    if (phase !== 'input') return;

    let nextSelected;
    if (selectedIndices.includes(cellIndex)) {
      nextSelected = selectedIndices.filter(i => i !== cellIndex);
    } else {
      nextSelected = [...selectedIndices, cellIndex];
    }
    setSelectedIndices(nextSelected);

    // Auto-check when required count of cells is reached
    if (nextSelected.length === targetPattern.length) {
      const isCorrect = targetPattern.every(idx => nextSelected.includes(idx));
      if (isCorrect) {
        const accuracy = Math.max(50, 100 - retries * 15);
        const completionTimeSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        setTimeout(() => {
          completeCurrentLevel({
            levelId,
            gameType: 'honeycomb',
            score: accuracy,
            accuracy,
            completionTimeSeconds
          });
          setShowModal(true);
        }, 500);
      } else {
        setRetries(prev => prev + 1);
        showToast("Almost! Let's try again.", 'replay');
        setTimeout(() => {
          setSelectedIndices([]);
          setPhase('preview');
          setTimeLeft(100);
          const startTime = Date.now();
          const duration = previewSeconds * 1000;
          timerRef.current = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
            setTimeLeft(remaining);
            if (elapsed >= duration) {
              clearInterval(timerRef.current);
              setPhase('input');
            }
          }, 50);
        }, 1200);
      }
    }
  };

  const handleContinue = () => {
    setShowModal(false);
    const nextLevelId = Math.min(levelId + 1, 20);
    startLevel(nextLevelId);
  };

  const handleReplay = () => {
    setShowModal(false);
    startLevel(levelId);
  };

  // Compute cell indices for each row
  let runningIndex = 0;
  const gridRows = rows.map((count) => {
    const rowCells = [];
    for (let i = 0; i < count; i++) {
      rowCells.push(runningIndex);
      runningIndex++;
    }
    return rowCells;
  });

  return (
    <div className="font-body-md text-on-surface min-h-screen flex flex-col items-center pb-32">
      {/* Top Header matching Stitch */}
      <header className="bg-surface w-full z-10 border-b-2 border-outline-variant shadow-sm sticky top-0">
        <div className="flex justify-between items-center w-full px-margin py-base max-w-[800px] mx-auto">
          <button
            onClick={() => setScreen('journey')}
            aria-label="Quit game"
            className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '28px' }}>
              arrow_back
            </span>
          </button>

          <div className="text-center">
            <h1 className="font-headline-md text-headline-md font-bold text-primary">
              Pattern Recall
            </h1>
            <span className="text-xs font-label-bold text-on-surface-variant">
              Level {currentLevel.id} • {currentLevel.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-xs bg-tertiary-fixed text-on-tertiary-fixed px-sm py-xs rounded-full border-2 border-tertiary-fixed-dim">
            <span
              className="material-symbols-outlined text-tertiary-container text-[20px]"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              local_fire_department
            </span>
            <span className="font-label-bold text-label-bold text-on-tertiary-fixed">
              {streak}
            </span>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-grow w-full max-w-[800px] px-margin py-lg flex flex-col items-center justify-start gap-lg relative overflow-hidden">
        {/* Instructions & Timer Bar matching Stitch */}
        <div className="w-full flex flex-col items-center gap-md text-center">
          <h2 className="font-display text-display text-on-background">
            {phase === 'preview' ? 'Memorize Pattern' : 'Your Turn!'}
          </h2>

          {/* Progress Bar Timer */}
          <div className="w-full max-w-md h-4 bg-surface-container-highest rounded-full overflow-hidden border-2 border-surface-variant">
            <div
              className="h-full bg-primary progress-bar-fill rounded-full transition-all duration-75"
              style={{ width: `${phase === 'preview' ? timeLeft : 100}%` }}
            ></div>
          </div>

          <p className="font-body-lg text-body-lg text-on-surface-variant">
            {phase === 'preview'
              ? `Remember the highlighted ${targetPattern.length} cells`
              : `Tap the ${targetPattern.length} cells you remember (${selectedIndices.length}/${targetPattern.length})`}
          </p>
        </div>

        {/* Pointy-Topped Hexagonal Grid matching Stitch */}
        <div className="hex-grid w-full mt-4 select-none">
          {gridRows.map((rowCellIndices, rIdx) => (
            <div key={rIdx} className="hex-row">
              {rowCellIndices.map((cellIndex) => {
                const isTargetHighlighted = phase === 'preview' && targetPattern.includes(cellIndex);
                const isUserSelected = phase === 'input' && selectedIndices.includes(cellIndex);
                const isActive = isTargetHighlighted || isUserSelected;

                return (
                  <button
                    key={cellIndex}
                    onClick={() => handleTileClick(cellIndex)}
                    disabled={phase !== 'input'}
                    aria-label={`Tile ${cellIndex + 1}`}
                    className={`hex-btn ${isActive ? 'tile-active tile-pressed' : 'tile-inactive'}`}
                  >
                    <div className="hex-base"></div>
                    <div className="hex-inner flex items-center justify-center">
                      {isUserSelected && (
                        <span className="material-symbols-outlined text-white text-3xl font-bold" style={{ fontVariationSettings: '"FILL" 1' }}>
                          check
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </main>

      <LevelCompleteModal
        isOpen={showModal}
        level={currentLevel}
        onContinue={handleContinue}
        onReplay={handleReplay}
      />
    </div>
  );
};
