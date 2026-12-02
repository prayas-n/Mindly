import React, { useState, useEffect, useRef } from 'react';
import { useMindly } from '../../context/MindlyContext';
import { LevelCompleteModal } from '../../components/LevelCompleteModal';
import { LEVELS } from '../../data/levels';

export const MemoryMatchGame = ({ levelId }) => {
  const { setScreen, completeCurrentLevel, startLevel, streak } = useMindly();
  const currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const [phase, setPhase] = useState('preview'); // 'preview' | 'playing' | 'completed'
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [isLocked, setIsLocked] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [moves, setMoves] = useState(0);
  const startTimeRef = useRef(Date.now());

  // Initialize and shuffle cards on mount or level change
  useEffect(() => {
    const rawPairs = currentLevel.config.pairs || [];
    const deck = [];
    rawPairs.forEach((pair, pairIdx) => {
      deck.push({
        uid: `${pair.id}-1`,
        pairId: pair.id,
        icon: pair.icon,
        label: pair.label,
        color: pair.color
      });
      deck.push({
        uid: `${pair.id}-2`,
        pairId: pair.id,
        icon: pair.icon,
        label: pair.label,
        color: pair.color
      });
    });

    // Fisher-Yates shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    setCards(deck);
    setPhase('preview');
    setFlippedIndices([]);
    setMatchedIds([]);
    setIsLocked(false);
    setShowModal(false);
    setMoves(0);
    startTimeRef.current = Date.now();
  }, [levelId]);

  const handleReady = () => {
    setPhase('playing');
    setFlippedIndices([]);
  };

  const handleCardClick = (index) => {
    if (phase !== 'playing' || isLocked) return;
    if (flippedIndices.includes(index)) return;
    if (matchedIds.includes(cards[index].pairId)) return;

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstIdx, secondIdx] = newFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        // Matched!
        const newMatched = [...matchedIds, firstCard.pairId];
        setMatchedIds(newMatched);
        setFlippedIndices([]);
        setIsLocked(false);

        // Check if all pairs matched
        const totalPairs = (currentLevel.config.pairs || []).length;
        if (newMatched.length === totalPairs) {
          const accuracy = Math.min(100, Math.round((totalPairs / Math.max(nextMoves, 1)) * 100));
          const completionTimeSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
          setTimeout(() => {
            completeCurrentLevel({
              levelId,
              gameType: 'memory-match',
              score: accuracy,
              accuracy,
              completionTimeSeconds
            });
            setShowModal(true);
          }, 600);
        }
      } else {
        // Mismatched - flip back after 800ms
        setTimeout(() => {
          setFlippedIndices([]);
          setIsLocked(false);
        }, 800);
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

  const gridColsClass = cards.length <= 4
    ? 'grid-cols-2 max-w-[400px]'
    : cards.length <= 8
    ? 'grid-cols-2 md:grid-cols-4 max-w-[550px]'
    : 'grid-cols-3 md:grid-cols-4 max-w-[600px]';

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen pb-32 flex flex-col items-center">
      {/* Top Header matching Stitch */}
      <header className="bg-surface text-primary border-b-2 border-outline-variant flex justify-between items-center w-full px-margin py-base max-w-[800px] mx-auto z-40 sticky top-0 shadow-sm">
        <button
          onClick={() => setScreen('journey')}
          aria-label="Quit game"
          className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container-high transition-colors text-error"
        >
          <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: '"FILL" 1' }}>
            close
          </span>
        </button>

        <div className="text-center">
          <h1 className="font-headline-md text-headline-md font-bold text-primary">
            Level {currentLevel.id}
          </h1>
          <span className="text-xs font-label-bold text-on-surface-variant">
            {currentLevel.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-xs bg-surface-container-high px-sm py-xs rounded-full border-2 border-tertiary-fixed-dim">
          <span
            className="material-symbols-outlined text-tertiary-container text-[24px]"
            style={{ fontVariationSettings: '"FILL" 1' }}
          >
            local_fire_department
          </span>
          <span className="font-headline-md text-headline-md text-tertiary-container">
            {streak}
          </span>
        </div>
      </header>

      {/* Main Game Canvas */}
      <main className="max-w-[800px] mx-auto px-margin pt-lg pb-xl flex flex-col items-center w-full">
        {/* Game Header */}
        <div className="w-full text-center mb-lg">
          <h2 className="font-headline-lg text-headline-lg mb-xs text-on-surface">
            {phase === 'preview' ? 'Memory Challenge' : 'Find the Pairs!'}
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            {phase === 'preview'
              ? 'Remember these objects, then tap Ready'
              : 'Tap cards to find all matching pairs'}
          </p>
        </div>

        {/* Cards Grid */}
        <div className={`grid ${gridColsClass} gap-md w-full mb-xl`}>
          {cards.map((card, idx) => {
            const isFlipped = phase === 'preview' || flippedIndices.includes(idx) || matchedIds.includes(card.pairId);
            const isMatched = matchedIds.includes(card.pairId);

            return (
              <button
                key={card.uid}
                onClick={() => handleCardClick(idx)}
                disabled={phase === 'preview' || isMatched}
                className={`tactile-card rounded-2xl p-md flex items-center justify-center aspect-square shadow-sm transition-all relative select-none ${
                  isMatched
                    ? 'bg-primary-container/20 border-primary ring-2 ring-primary scale-[0.98]'
                    : isFlipped
                    ? 'bg-surface-container-lowest border-surface-variant'
                    : 'bg-surface-container border-outline-variant hover:bg-surface-container-high cursor-pointer'
                }`}
              >
                {isFlipped ? (
                  <div className="flex flex-col items-center justify-center animate-flip-in">
                    <span
                      className={`material-symbols-outlined text-[54px] sm:text-[64px] ${card.color}`}
                      style={{ fontVariationSettings: '"FILL" 1' }}
                    >
                      {card.icon}
                    </span>
                    <span className="text-xs font-label-bold text-on-surface-variant mt-1">
                      {card.label}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <span
                      className="material-symbols-outlined text-outline text-4xl opacity-50"
                      style={{ fontVariationSettings: '"FILL" 1' }}
                    >
                      psychology
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Area */}
        <div className="w-full max-w-[400px]">
          {phase === 'preview' ? (
            <button
              onClick={handleReady}
              className="tactile-btn w-full bg-primary-container text-on-primary-container font-headline-md text-headline-md py-sm px-lg rounded-full border-[#46A302] min-h-[64px] flex items-center justify-center gap-sm"
            >
              I'm Ready
              <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
                arrow_forward
              </span>
            </button>
          ) : (
            <div className="text-center bg-surface-container-low p-3 rounded-xl border border-surface-variant">
              <span className="font-label-bold text-on-surface-variant">
                Matched {matchedIds.length} of {(currentLevel.config.pairs || []).length} Pairs
              </span>
            </div>
          )}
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
