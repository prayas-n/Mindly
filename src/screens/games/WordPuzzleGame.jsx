import React, { useState, useEffect, useRef } from 'react';
import { useMindly } from '../../context/MindlyContext';
import { LevelCompleteModal } from '../../components/LevelCompleteModal';
import { LEVELS } from '../../data/levels';

export const WordPuzzleGame = ({ levelId }) => {
  const { setScreen, completeCurrentLevel, startLevel, showToast } = useMindly();
  const currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[1];

  const [grid, setGrid] = useState([]);
  const [targetWords, setTargetWords] = useState([]);
  const [selectedCoords, setSelectedCoords] = useState([]);
  const [foundWords, setFoundWords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [hintedLetter, setHintedLetter] = useState(null);
  const startTimeRef = useRef(Date.now());
  const [hintsUsed, setHintsUsed] = useState(0);

  useEffect(() => {
    const cfg = currentLevel.config;
    setGrid(cfg.grid || []);
    setTargetWords(cfg.words || []);
    setSelectedCoords([]);
    setFoundWords([]);
    setShowModal(false);
    setHintedLetter(null);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  }, [levelId]);

  const handleLetterClick = (r, c) => {
    // Check if coord already selected
    const isAlreadySelected = selectedCoords.some(([row, col]) => row === r && col === c);
    let newCoords;
    if (isAlreadySelected) {
      newCoords = selectedCoords.filter(([row, col]) => !(row === r && col === c));
    } else {
      newCoords = [...selectedCoords, [r, c]];
    }
    setSelectedCoords(newCoords);

    // Build the string from selected coordinates
    const selectedLetters = newCoords.map(([row, col]) => grid[row][col]).join('');
    const reversedLetters = selectedLetters.split('').reverse().join('');

    // Check if matches any unfound target word
    const matchedWordObj = targetWords.find(
      w => !foundWords.includes(w.word) && (w.word === selectedLetters || w.word === reversedLetters)
    );

    if (matchedWordObj) {
      const nextFound = [...foundWords, matchedWordObj.word];
      setFoundWords(nextFound);
      setSelectedCoords([]);
      showToast(`Found: ${matchedWordObj.word}! 🎉`, 'check_circle');

      if (nextFound.length === targetWords.length) {
        const accuracy = Math.max(50, 100 - hintsUsed * 10);
        const completionTimeSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        setTimeout(() => {
          completeCurrentLevel({
            levelId,
            gameType: 'word-puzzle',
            score: accuracy,
            accuracy,
            completionTimeSeconds
          });
          setShowModal(true);
        }, 600);
      }
    }
  };

  // Allow clicking a word pill directly as an accessibility helper or clue
  const handleWordPillClick = (wordObj) => {
    if (foundWords.includes(wordObj.word)) return;
    // Auto-select coordinates for this word
    if (wordObj.coords && wordObj.coords.length > 0) {
      setSelectedCoords(wordObj.coords);
      setTimeout(() => {
        const nextFound = [...foundWords, wordObj.word];
        setFoundWords(nextFound);
        setSelectedCoords([]);
        showToast(`Found: ${wordObj.word}! 🎉`, 'check_circle');

        if (nextFound.length === targetWords.length) {
          const accuracy = Math.max(50, 100 - hintsUsed * 10);
          const completionTimeSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
          setTimeout(() => {
            completeCurrentLevel({
              levelId,
              gameType: 'word-puzzle',
              score: accuracy,
              accuracy,
              completionTimeSeconds
            });
            setShowModal(true);
          }, 600);
        }
      }, 500);
    }
  };

  const handleHint = () => {
    const unfound = targetWords.find(w => !foundWords.includes(w.word));
    if (unfound && unfound.coords && unfound.coords[0]) {
      const [r, c] = unfound.coords[0];
      setHintedLetter([r, c]);
      setHintsUsed(prev => prev + 1);
      showToast(`Hint: Look for "${unfound.word[0]}" at row ${r + 1}, column ${c + 1}`, 'lightbulb');
      setTimeout(() => setHintedLetter(null), 3000);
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

  const totalWords = targetWords.length;
  const foundCount = foundWords.length;
  const progressPercent = totalWords > 0 ? (foundCount / totalWords) * 100 : 0;
  const gridSize = currentLevel.config.gridSize || 6;

  return (
    <div className="min-h-screen text-on-background flex flex-col font-body-md relative overflow-x-hidden pb-32">
      {/* Active Gameplay Header matching Stitch */}
      <header className="w-full top-0 sticky z-40 bg-surface shadow-sm border-b-2 border-surface-container-highest">
        <div className="flex justify-between items-center px-margin h-20 max-w-[800px] mx-auto">
          {/* Quit Option */}
          <button
            onClick={() => setScreen('journey')}
            aria-label="Quit Puzzle"
            className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container transition-colors text-error"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
              close
            </span>
          </button>

          {/* Progress Tracker */}
          <div className="flex-1 mx-6">
            <div className="w-full bg-surface-container-highest rounded-full h-4 overflow-hidden border-2 border-surface-container-highest">
              <div
                className="bg-primary-container h-full rounded-full transition-all duration-500 ease-in-out relative shadow-inner"
                style={{ width: `${Math.max(progressPercent, 10)}%` }}
              >
                <div className="absolute top-0 right-2 bottom-0 w-2 bg-white/30 rounded-full my-1"></div>
              </div>
            </div>
            <div className="flex justify-between mt-1 px-1">
              <span className="font-label-bold text-label-bold text-on-surface-variant text-sm">
                {foundCount} Found
              </span>
              <span className="font-label-bold text-label-bold text-on-surface-variant text-sm">
                {totalWords} Total
              </span>
            </div>
          </div>

          {/* Hint Option */}
          <button
            onClick={handleHint}
            className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-tertiary-container/20 transition-colors text-tertiary font-label-bold text-label-bold"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
              lightbulb
            </span>
            <span className="text-xs mt-1">Hint</span>
          </button>
        </div>
      </header>

      {/* Main Game Canvas */}
      <main className="flex-1 flex flex-col items-center px-margin py-lg max-w-[800px] mx-auto w-full">
        <div className="text-center mb-6">
          <h1 className="font-headline-lg text-headline-lg text-on-background mb-2">
            Focus Challenge • Level {currentLevel.id}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Find the words hidden in the grid.
          </p>
        </div>

        {/* Puzzle Grid Canvas */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border-2 border-surface-container-highest shadow-sm w-full max-w-md mb-8 relative">
          <div
            className="grid gap-2 sm:gap-3"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {grid.map((row, rIdx) =>
              row.map((letter, cIdx) => {
                const isSelected = selectedCoords.some(([r, c]) => r === rIdx && c === cIdx);
                const isHinted = hintedLetter && hintedLetter[0] === rIdx && hintedLetter[1] === cIdx;

                return (
                  <button
                    key={`${rIdx}-${cIdx}`}
                    onClick={() => handleLetterClick(rIdx, cIdx)}
                    className={`letter-btn bg-surface rounded-lg aspect-square flex items-center justify-center font-headline-md text-headline-md text-on-surface border-2 border-surface-container-highest hover:bg-surface-container select-none ${
                      isSelected ? 'selected' : ''
                    } ${isHinted ? 'ring-4 ring-tertiary animate-pulse' : ''}`}
                  >
                    {letter}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Words to Find Area matching Stitch */}
        <div className="w-full max-w-md">
          <h2 className="font-label-bold text-label-bold text-on-surface-variant mb-4 flex items-center">
            <span className="material-symbols-outlined mr-2">search</span> Words to Find
          </h2>
          <div className="flex flex-wrap gap-3">
            {targetWords.map((wordObj) => {
              const isFound = foundWords.includes(wordObj.word);
              return (
                <button
                  key={wordObj.word}
                  onClick={() => handleWordPillClick(wordObj)}
                  className={`word-pill px-4 py-3 rounded-full border-2 border-surface-container-highest font-label-bold text-label-bold flex items-center transition-all ${
                    isFound
                      ? 'found bg-surface-container-low text-on-surface-variant'
                      : 'bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-high'
                  }`}
                >
                  {isFound ? (
                    <>
                      <span className="material-symbols-outlined mr-2 text-primary" style={{ fontVariationSettings: '"FILL" 1' }}>
                        check_circle
                      </span>
                      {wordObj.word}
                    </>
                  ) : (
                    wordObj.word
                  )}
                </button>
              );
            })}
          </div>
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
