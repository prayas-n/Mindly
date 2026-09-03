/**
 * Mindly — 20 Defined and Verified Progressive Levels
 * Rotating across 4 game types:
 * 1. Memory Match (memory-match)
 * 2. Family Recall (family-recall) - NEW Stitch Game
 * 3. Find the Word (word-puzzle)
 * 4. Honeycomb Pattern (honeycomb)
 */

const SARAH_QUESTION = {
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
};

const PRIYA_QUESTION = {
  id: 'q-priya',
  correctOptionId: 'opt-priya-2',
  personName: 'Priya Patel',
  relationship: 'Granddaughter',
  location: 'Studies in Boston, MA',
  clue: 'Studies architecture in college. Always calls you on Tuesdays to hear your stories.',
  voicePhrase: "Hi Dadi! It's Priya! Can't wait to show you my new university drawings!",
  photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
  options: [
    { id: 'opt-priya-1', letter: 'A', relation: 'Niece', name: 'Kavita Sen' },
    { id: 'opt-priya-2', letter: 'B', relation: 'Granddaughter', name: 'Priya Patel' },
    { id: 'opt-priya-3', letter: 'C', relation: 'Daughter', name: 'Sarah Miller' },
    { id: 'opt-priya-4', letter: 'D', relation: 'Caregiver', name: 'Nurse Joy' }
  ]
};

const DAVID_QUESTION = {
  id: 'q-david',
  correctOptionId: 'opt-david-1',
  personName: 'David Miller',
  relationship: 'Son-in-law',
  location: 'Lives in Chicago, IL',
  clue: "Sarah's husband. He planted the beautiful yellow marigolds in your front garden.",
  voicePhrase: "Hey Mom, David here! The garden flowers you love are blooming nicely today!",
  photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
  options: [
    { id: 'opt-david-1', letter: 'A', relation: 'Son-in-law', name: 'David Miller' },
    { id: 'opt-david-2', letter: 'B', relation: 'Brother', name: 'Ramesh Sen' },
    { id: 'opt-david-3', letter: 'C', relation: 'Doctor', name: 'Dr. Banner' },
    { id: 'opt-david-4', letter: 'D', relation: 'Neighbor', name: 'Mr. Wilson' }
  ]
};

const EMMA_QUESTION = {
  id: 'q-emma',
  correctOptionId: 'opt-emma-1',
  personName: 'Emma Miller',
  relationship: 'Granddaughter',
  location: 'Lives in Chicago, IL',
  clue: 'Age 6. Loves drawing pictures of sunny mornings and hugging your favorite blanket.',
  voicePhrase: 'Grandma! I drew a bright yellow butterfly for you today! Love you!',
  photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
  options: [
    { id: 'opt-emma-1', letter: 'A', relation: 'Granddaughter', name: 'Emma Miller' },
    { id: 'opt-emma-2', letter: 'B', relation: 'Neighbor child', name: 'Lily' },
    { id: 'opt-emma-3', letter: 'C', relation: 'Niece', name: 'Maya' },
    { id: 'opt-emma-4', letter: 'D', relation: 'Cousin', name: 'Tina' }
  ]
};

export const LEVELS = [
  // LEVEL 1: Memory Match - Easy (4 cards / 2 pairs)
  {
    id: 1,
    title: "Memory Challenge",
    subtitle: "Remember these objects",
    gameType: "memory-match",
    difficulty: "Easy",
    xpReward: 10,
    config: {
      pairs: [
        { id: "coffee", icon: "coffee", label: "Coffee", color: "text-secondary" },
        { id: "key", icon: "key", label: "Key", color: "text-tertiary" }
      ]
    }
  },

  // LEVEL 2: Family Recall - Easy (2 family members)
  {
    id: 2,
    title: "Family Recall",
    subtitle: "Who is this family member?",
    gameType: "family-recall",
    difficulty: "Easy",
    xpReward: 10,
    config: {
      questions: [SARAH_QUESTION, PRIYA_QUESTION]
    }
  },

  // LEVEL 3: Find the Word - Easy (5x5 grid, 2 target words)
  {
    id: 3,
    title: "Focus Challenge",
    subtitle: "Find the words hidden in the grid.",
    gameType: "word-puzzle",
    difficulty: "Easy",
    xpReward: 10,
    config: {
      gridSize: 5,
      grid: [
        ['B', 'O', 'O', 'K', 'X'],
        ['T', 'R', 'E', 'E', 'Y'],
        ['A', 'P', 'P', 'L', 'E'],
        ['M', 'N', 'O', 'P', 'Q'],
        ['S', 'U', 'N', 'N', 'Y']
      ],
      words: [
        { word: "BOOK", found: false, coords: [[0,0],[0,1],[0,2],[0,3]] },
        { word: "TREE", found: false, coords: [[1,0],[1,1],[1,2],[1,3]] }
      ]
    }
  },

  // LEVEL 4: Honeycomb - Easy (5 cells, 2 highlighted)
  {
    id: 4,
    title: "Pattern Recall",
    subtitle: "Repeat the pattern",
    gameType: "honeycomb",
    difficulty: "Easy",
    xpReward: 10,
    config: {
      rows: [2, 3],
      pattern: [0, 3],
      previewSeconds: 3
    }
  },

  // LEVEL 5: Memory Match - Easy (6 cards / 3 pairs)
  {
    id: 5,
    title: "Memory Challenge",
    subtitle: "Remember these objects",
    gameType: "memory-match",
    difficulty: "Easy",
    xpReward: 10,
    config: {
      pairs: [
        { id: "coffee", icon: "coffee", label: "Coffee", color: "text-secondary" },
        { id: "key", icon: "key", label: "Key", color: "text-tertiary" },
        { id: "flower", icon: "local_florist", label: "Flower", color: "text-primary" }
      ]
    }
  },

  // LEVEL 6: Family Recall - Medium (3 questions: Sarah, Priya, David)
  {
    id: 6,
    title: "Family Recall",
    subtitle: "Who is this family member?",
    gameType: "family-recall",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      questions: [SARAH_QUESTION, PRIYA_QUESTION, DAVID_QUESTION]
    }
  },

  // LEVEL 7: Find the Word - Medium (6x6 grid, 3 target words)
  {
    id: 7,
    title: "Focus Challenge",
    subtitle: "Find the words hidden in the grid.",
    gameType: "word-puzzle",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      gridSize: 6,
      grid: [
        ['F', 'L', 'O', 'W', 'E', 'R'],
        ['C', 'H', 'A', 'I', 'R', 'K'],
        ['A', 'P', 'P', 'L', 'E', 'M'],
        ['B', 'R', 'U', 'S', 'H', 'T'],
        ['S', 'U', 'N', 'L', 'I', 'T'],
        ['G', 'A', 'R', 'D', 'E', 'N']
      ],
      words: [
        { word: "FLOWER", found: false, coords: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]] },
        { word: "CHAIR", found: false, coords: [[1,0],[1,1],[1,2],[1,3],[1,4]] },
        { word: "APPLE", found: false, coords: [[2,0],[2,1],[2,2],[2,3],[2,4]] }
      ]
    }
  },

  // LEVEL 8: Honeycomb - Medium (7 cells, 3 highlighted)
  {
    id: 8,
    title: "Pattern Recall",
    subtitle: "Repeat the pattern",
    gameType: "honeycomb",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      rows: [2, 3, 2],
      pattern: [1, 3, 5],
      previewSeconds: 3
    }
  },

  // LEVEL 9: Memory Match - Medium (8 cards / 4 pairs)
  {
    id: 9,
    title: "Memory Challenge",
    subtitle: "Remember these objects",
    gameType: "memory-match",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      pairs: [
        { id: "coffee", icon: "coffee", label: "Coffee", color: "text-secondary" },
        { id: "key", icon: "key", label: "Key", color: "text-tertiary" },
        { id: "nutrition", icon: "nutrition", label: "Apple", color: "text-error" },
        { id: "book", icon: "menu_book", label: "Book", color: "text-primary" }
      ]
    }
  },

  // LEVEL 10: Family Recall - Medium (3 questions: Sarah, David, Emma)
  {
    id: 10,
    title: "Family Recall",
    subtitle: "Who is this family member?",
    gameType: "family-recall",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      questions: [SARAH_QUESTION, DAVID_QUESTION, EMMA_QUESTION]
    }
  },

  // LEVEL 11: Find the Word - Medium (6x6 grid, 5 target words — Exact Match to Stitch Mockup)
  {
    id: 11,
    title: "Focus Challenge",
    subtitle: "Find the words hidden in the grid.",
    gameType: "word-puzzle",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      gridSize: 6,
      grid: [
        ['C', 'O', 'F', 'F', 'E', 'E'],
        ['B', 'X', 'L', 'M', 'Q', 'T'],
        ['R', 'W', 'A', 'L', 'K', 'D'],
        ['U', 'P', 'Y', 'V', 'Z', 'N'],
        ['S', 'H', 'O', 'W', 'E', 'R'],
        ['H', 'T', 'O', 'A', 'S', 'T']
      ],
      words: [
        { word: "COFFEE", found: false, coords: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]] },
        { word: "SHOWER", found: false, coords: [[4,0],[4,1],[4,2],[4,3],[4,4],[4,5]] },
        { word: "BRUSH", found: false, coords: [[1,0],[2,0],[3,0],[4,0],[5,0]] },
        { word: "TOAST", found: false, coords: [[5,1],[5,2],[5,3],[5,4],[5,5]] },
        { word: "WALK", found: false, coords: [[2,1],[2,2],[2,3],[2,4]] }
      ]
    }
  },

  // LEVEL 12: Honeycomb - Medium (7 cells, 3 pattern tiles)
  {
    id: 12,
    title: "Pattern Recall",
    subtitle: "Repeat the pattern",
    gameType: "honeycomb",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      rows: [2, 3, 2],
      pattern: [0, 2, 6],
      previewSeconds: 2.5
    }
  },

  // LEVEL 13: Memory Match - Medium (8 cards / 4 pairs)
  {
    id: 13,
    title: "Memory Challenge",
    subtitle: "Remember these objects",
    gameType: "memory-match",
    difficulty: "Medium",
    xpReward: 15,
    config: {
      pairs: [
        { id: "umbrella", icon: "umbrella", label: "Umbrella", color: "text-secondary" },
        { id: "clock", icon: "schedule", label: "Clock", color: "text-tertiary-container" },
        { id: "flower", icon: "local_florist", label: "Flower", color: "text-primary" },
        { id: "home", icon: "home", label: "Home", color: "text-primary-fixed" }
      ]
    }
  },

  // LEVEL 14: Family Recall - Hard (4 questions: Sarah, Priya, David, Emma)
  {
    id: 14,
    title: "Family Recall",
    subtitle: "Who is this family member?",
    gameType: "family-recall",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      questions: [SARAH_QUESTION, PRIYA_QUESTION, DAVID_QUESTION, EMMA_QUESTION]
    }
  },

  // LEVEL 15: Find the Word - Hard (6x6 grid, 4 target words)
  {
    id: 15,
    title: "Focus Challenge",
    subtitle: "Find the words hidden in the grid.",
    gameType: "word-puzzle",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      gridSize: 6,
      grid: [
        ['G', 'A', 'R', 'D', 'E', 'N'],
        ['S', 'M', 'I', 'L', 'E', 'P'],
        ['W', 'A', 'T', 'E', 'R', 'L'],
        ['S', 'U', 'N', 'N', 'Y', 'A'],
        ['P', 'E', 'A', 'C', 'E', 'N'],
        ['C', 'A', 'L', 'M', 'L', 'T']
      ],
      words: [
        { word: "GARDEN", found: false, coords: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]] },
        { word: "SMILE", found: false, coords: [[1,0],[1,1],[1,2],[1,3],[1,4]] },
        { word: "WATER", found: false, coords: [[2,0],[2,1],[2,2],[2,3],[2,4]] },
        { word: "SUNNY", found: false, coords: [[3,0],[3,1],[3,2],[3,3],[3,4]] }
      ]
    }
  },

  // LEVEL 16: Honeycomb - Hard (9 cells, 4 highlighted)
  {
    id: 16,
    title: "Pattern Recall",
    subtitle: "Repeat the pattern",
    gameType: "honeycomb",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      rows: [3, 3, 3],
      pattern: [0, 4, 6, 8],
      previewSeconds: 2.5
    }
  },

  // LEVEL 17: Memory Match - Hard (12 cards / 6 pairs)
  {
    id: 17,
    title: "Memory Challenge",
    subtitle: "Remember these objects",
    gameType: "memory-match",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      pairs: [
        { id: "coffee", icon: "coffee", label: "Coffee", color: "text-secondary" },
        { id: "key", icon: "key", label: "Key", color: "text-tertiary" },
        { id: "nutrition", icon: "nutrition", label: "Apple", color: "text-error" },
        { id: "book", icon: "menu_book", label: "Book", color: "text-primary" },
        { id: "flower", icon: "local_florist", label: "Flower", color: "text-primary-fixed" },
        { id: "schedule", icon: "schedule", label: "Clock", color: "text-secondary-container" }
      ]
    }
  },

  // LEVEL 18: Family Recall - Master (All 4 family members in fast challenge)
  {
    id: 18,
    title: "Family Recall",
    subtitle: "Who is this family member?",
    gameType: "family-recall",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      questions: [EMMA_QUESTION, DAVID_QUESTION, PRIYA_QUESTION, SARAH_QUESTION]
    }
  },

  // LEVEL 19: Find the Word - Master (6x6 grid, 4 longer words)
  {
    id: 19,
    title: "Focus Challenge",
    subtitle: "Find the words hidden in the grid.",
    gameType: "word-puzzle",
    difficulty: "Hard",
    xpReward: 20,
    config: {
      gridSize: 6,
      grid: [
        ['B', 'R', 'E', 'E', 'Z', 'E'],
        ['M', 'E', 'A', 'D', 'O', 'W'],
        ['N', 'A', 'T', 'U', 'R', 'E'],
        ['S', 'P', 'R', 'I', 'N', 'G'],
        ['C', 'L', 'O', 'U', 'D', 'Y'],
        ['F', 'O', 'R', 'E', 'S', 'T']
      ],
      words: [
        { word: "BREEZE", found: false, coords: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]] },
        { word: "MEADOW", found: false, coords: [[1,0],[1,1],[1,2],[1,3],[1,4],[1,5]] },
        { word: "NATURE", found: false, coords: [[2,0],[2,1],[2,2],[2,3],[2,4],[2,5]] },
        { word: "SPRING", found: false, coords: [[3,0],[3,1],[3,2],[3,3],[3,4],[3,5]] }
      ]
    }
  },

  // LEVEL 20: Honeycomb Master Finale (11 cells, 5 complex pattern tiles)
  {
    id: 20,
    title: "Master Pattern Recall",
    subtitle: "Grand cognitive challenge",
    gameType: "honeycomb",
    difficulty: "Master",
    xpReward: 30,
    config: {
      rows: [3, 5, 3], // 11 cells
      pattern: [1, 4, 5, 6, 9],
      previewSeconds: 2.0
    }
  }
];

export const REGIONAL_LANGUAGES = [
  { id: 'english',  native: 'English',    label: 'English',         greeting: 'Hello! Welcome to Mindly.' },
  { id: 'hindi',    native: 'हिन्दी',      label: 'Hindi',           greeting: 'नमस्ते! माइंडली में आपका स्वागत है।' },
  { id: 'bengali',  native: 'বাংলা',       label: 'Bengali',         greeting: 'নমস্কার! মাইন্ডলিতে স্বাগতম।' },
  { id: 'assamese', native: 'অসমীয়া',     label: 'Assamese',        greeting: 'নমস্কাৰ! মাইণ্ডলিলৈ স্বাগতম।' },
  { id: 'bodo',     native: "बर'",         label: 'Bodo',            greeting: 'Boro bhaasha.' },
  { id: 'meitei',   native: 'ꯃꯤꯇꯩꯂꯣꯟ',   label: 'Meitei/Manipuri', greeting: 'Haijao! Mindly-da leibak yaiphare.' },
  { id: 'khasi',    native: 'Khasi',       label: 'Khasi',           greeting: 'Khublei! Shong sha Mindly.' },
  { id: 'mizo',     native: 'Mizo ṭawng',  label: 'Mizo',            greeting: 'Chibai! Mindly-a kal ula.' },
  { id: 'nepali',   native: 'नेपाली',      label: 'Nepali',          greeting: 'नमस्ते! माइन्डलीमा स्वागत छ।' },
  { id: 'garo',     native: 'A·chik',      label: 'Garo',            greeting: 'Garo bhaasha.' },
  { id: 'kokborok', native: 'ককবরক',       label: 'Kokborok',        greeting: 'Kokborok bhaasha.' },
];

