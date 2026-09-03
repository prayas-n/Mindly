import { LEVELS, REGIONAL_LANGUAGES } from './src/data/levels.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    failed++;
  }
}

console.log('=== 1. VERIFYING 20 DEFINED LEVELS ===');
assert(LEVELS.length === 20, `Total level count is exactly 20 (got ${LEVELS.length})`);

// Check level IDs 1 to 20 sequentially
for (let i = 1; i <= 20; i++) {
  const lvl = LEVELS.find(l => l.id === i);
  assert(lvl !== undefined, `Level ${i} exists`);
  assert(lvl.title && lvl.difficulty && lvl.gameType && lvl.config, `Level ${i} has title, difficulty, gameType, and config`);
}

console.log('\n=== 2. VERIFYING GAME TYPE ROTATION (4-GAME PROGRESSION) ===');
const expectedRotation = [
  'memory-match', 'family-recall', 'word-puzzle', 'honeycomb',
  'memory-match', 'family-recall', 'word-puzzle', 'honeycomb',
  'memory-match', 'family-recall', 'word-puzzle', 'honeycomb',
  'memory-match', 'family-recall', 'word-puzzle', 'honeycomb',
  'memory-match', 'family-recall', 'word-puzzle', 'honeycomb'
];

LEVELS.forEach((lvl, idx) => {
  assert(lvl.gameType === expectedRotation[idx], `Level ${lvl.id} has gameType "${lvl.gameType}"`);
});

console.log('\n=== 3. VERIFYING MEMORY MATCH PUZZLES ===');
const memoryLevels = LEVELS.filter(l => l.gameType === 'memory-match');
memoryLevels.forEach(lvl => {
  const pairs = lvl.config.pairs;
  assert(pairs && pairs.length >= 2, `Level ${lvl.id} has at least 2 pairs (has ${pairs.length})`);
  const uniqueIds = new Set(pairs.map(p => p.id));
  assert(uniqueIds.size === pairs.length, `Level ${lvl.id} pairs all have unique IDs`);
});

console.log('\n=== 4. VERIFYING FAMILY RECALL QUESTIONS ===');
const familyLevels = LEVELS.filter(l => l.gameType === 'family-recall');
familyLevels.forEach(lvl => {
  const questions = lvl.config.questions;
  assert(questions && questions.length >= 2, `Level ${lvl.id} has at least 2 questions (has ${questions.length})`);
  questions.forEach((q, qIdx) => {
    assert(q.personName && q.relationship && q.photoUrl && q.correctOptionId, `Level ${lvl.id} question ${qIdx + 1} has personName, relationship, photoUrl, and correctOptionId`);
    assert(q.options && q.options.length === 4, `Level ${lvl.id} question ${qIdx + 1} has 4 options`);
    const hasCorrect = q.options.some(opt => opt.id === q.correctOptionId);
    assert(hasCorrect, `Level ${lvl.id} question ${qIdx + 1} options include correctOptionId`);
  });
});

console.log('\n=== 5. VERIFYING WORD PUZZLE GRIDS & WORDS ===');
const wordLevels = LEVELS.filter(l => l.gameType === 'word-puzzle');
wordLevels.forEach(lvl => {
  const { grid, words, gridSize } = lvl.config;
  assert(grid.length === gridSize, `Level ${lvl.id} grid rows (${grid.length}) match gridSize (${gridSize})`);
  assert(words.length >= 2, `Level ${lvl.id} has at least 2 target words (has ${words.length})`);

  // Verify that every coordinate for every word points to the exact correct letter
  words.forEach(wordObj => {
    const letters = wordObj.coords.map(([r, c]) => grid[r][c]).join('');
    const reversed = letters.split('').reverse().join('');
    const matches = letters === wordObj.word || reversed === wordObj.word;
    assert(matches, `Level ${lvl.id} target word "${wordObj.word}" physically exists at specified coordinates (found "${letters}")`);
  });
});

console.log('\n=== 6. VERIFYING HONEYCOMB GRIDS & PATTERNS ===');
const honeyLevels = LEVELS.filter(l => l.gameType === 'honeycomb');
honeyLevels.forEach(lvl => {
  const { rows, pattern } = lvl.config;
  const totalCells = rows.reduce((acc, count) => acc + count, 0);
  assert(pattern.length >= 2, `Level ${lvl.id} pattern has at least 2 cells (has ${pattern.length})`);
  const allValid = pattern.every(idx => idx >= 0 && idx < totalCells);
  assert(allValid, `Level ${lvl.id} all pattern cell indices are within bounds (0 to ${totalCells - 1})`);
});

console.log('\n=== 7. VERIFYING REGIONAL LANGUAGES ===');
assert(REGIONAL_LANGUAGES.length === 9, `9 regional languages defined (got ${REGIONAL_LANGUAGES.length})`);
const bengali = REGIONAL_LANGUAGES.find(l => l.id === 'bengali');
assert(bengali && bengali.native === 'বাংলা', 'Bengali language option exists with correct native text');

console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
if (failed > 0) process.exit(1);
