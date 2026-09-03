/**
 * Comprehensive Language Support for Mindly
 * Focused specifically on:
 * 1. Hindi (हिन्दी)
 * 2. Bengali (বাংলা)
 * 3. Assamese (অসমীয়া)
 * With English as fallback.
 */

export const TRANSLATIONS = {
  english: {
    // Nav
    home: 'Home',
    games: 'Games',
    activities: 'Activities',
    profile: 'Profile',
    overview: 'Overview',
    routine: 'Routine',

    // Common actions & buttons
    continue: 'Continue',
    continueMyDay: 'Continue My Day',
    checkAnswer: 'Check Answer',
    skip: 'Skip',
    viewAll: 'View All',
    listenVoice: 'Listen Voice',
    listening: 'Listening...',
    clue: 'Clue',
    hideClue: 'Hide Clue',
    nextLevel: 'Next Level',
    playAgain: 'Play Again',
    completeLevel: 'Complete Level',
    exit: 'Exit',
    done: 'Done',
    tapToAdd: 'Tap +1',

    // Greetings & Dashboard
    greeting: (name) => `Hello, ${name}!`,
    subtitleGreeting: 'Ready for a fun and peaceful day?',
    allDone: 'All Done!',
    greatJob: 'Great Job!',
    keepGoing: 'Keep Going!',
    completedOf: (done, total) => `${done} of ${total} Completed`,
    doneOf: (done, total) => `${done} of ${total} Done`,

    // Family Recall Feature Card
    familySpotlightTitle: 'Family Recall',
    familySpotlightSubtitle: 'Recognize your family members, hear their voices, and explore warm memories.',
    playFamilyRecall: 'Play Family Recall',
    newGameBadge: 'New Game',

    // Family Cheer Card
    familyCheerTitle: 'Family Cheer',
    sentThisMorning: 'Sent this morning',
    sarahSender: 'Sarah (Daughter)',
    cheerQuote: "Great job on your morning walk, Mom! Remember to drink some warm water. Calling you after lunch!",
    listenToSarah: 'Listen to Sarah (0:15)',
    playingVoice: 'Playing Voice...',

    // Quick Health Check
    quickHealthCheck: 'Quick Health Check',
    todayBadge: 'Today',
    waterHabit: 'Water',
    glassesDrunk: (count) => `${count} Glasses drunk`,
    sunlightHabit: 'Sunlight',
    morningWalkHabit: 'Morning Walk',
    habitDone: 'Done',

    // Journey Screen
    journeyTitle: 'Your Cognitive Journey',
    journeySubtitle: 'Continue your path to a sharper mind.',
    todayActivities: "Today's Activities",
    lockedBadge: 'Locked',
    messageFrom: (from) => `Message from ${from}`,
    levelLabel: (id) => `Level ${id}`,

    // Activities Screen
    activitiesHeaderTitle: "Today's Activities",
    activitiesSubtitle: 'Take it easy, one step at a time.',

    // Periods
    periods: {
      Morning: 'Morning',
      Afternoon: 'Afternoon',
      Evening: 'Evening',
      Night: 'Night',
    },

    // Family Recall Game UI
    questionCounter: (cur, total) => `Question ${cur} of ${total}`,
    whoIsThis: 'Who is this family member?',
    canYouName: 'Can you name this person?',
    takeYourTime: 'Take your time. Tap the card that matches.',
    correctBanner: (name, relation) => `That's right! That is ${name} (${relation})!`,
    incorrectBanner: 'Not quite! Tap "Clue" or "Listen Voice" for a hint.',
    levelCompleteTitle: (id) => `Level ${id} Complete!`,
    levelCompleteMessage: "Wonderful memory recall! Your family loves you.",
    nextActivityPreview: 'Next Activity Preview',
    tapToContinue: 'Continue',
    hearClue: 'Helpful Clue',
  },

  hindi: {
    // Nav
    home: 'होम',
    games: 'गेम्स',
    activities: 'दिनचर्या',
    profile: 'प्रोफाइल',
    overview: 'अवलोकन',
    routine: 'रूटिन',

    // Common actions & buttons
    continue: 'आगे बढ़ें',
    continueMyDay: 'मेरा दिन जारी रखें',
    checkAnswer: 'उत्तर जांचें',
    skip: 'छोड़ें',
    viewAll: 'सब देखें',
    listenVoice: 'आवाज़ सुनें',
    listening: 'सुन रहे हैं...',
    clue: 'संकेत',
    hideClue: 'संकेत छुपाएँ',
    nextLevel: 'अगला स्तर',
    playAgain: 'फिर खेलें',
    completeLevel: 'स्तर पूरा करें',
    exit: 'बाहर जाएँ',
    done: 'पूर्ण',
    tapToAdd: '+1 जोड़ें',

    // Greetings & Dashboard
    greeting: (name) => `नमस्ते, ${name}!`,
    subtitleGreeting: 'एक सुखद और शांतिपूर्ण दिन के लिए तैयार हैं?',
    allDone: 'सब पूरा हुआ!',
    greatJob: 'शाबाश!',
    keepGoing: 'आगे बढ़ते रहें!',
    completedOf: (done, total) => `${done} / ${total} पूरे हुए`,
    doneOf: (done, total) => `${done} / ${total} पूर्ण`,

    // Family Recall Feature Card
    familySpotlightTitle: 'परिवार की पहचान',
    familySpotlightSubtitle: 'अपने परिवार के सदस्यों को पहचानें, उनकी आवाज़ सुनें और मधुर स्मृतियों को ताज़ा करें।',
    playFamilyRecall: 'परिवार की पहचान खेलें',
    newGameBadge: 'नया गेम',

    // Family Cheer Card
    familyCheerTitle: 'परिवार का संदेश',
    sentThisMorning: 'आज सुबह भेजा गया',
    sarahSender: 'सारा (बेटी)',
    cheerQuote: "सुबह की सैर के लिए बहुत बढ़िया, माँ! थोड़ा गुनगुना पानी ज़रूर पीना। दोपहर के खाने के बाद कॉल करती हूँ!",
    listenToSarah: 'सारा की आवाज़ सुनें (0:15)',
    playingVoice: 'आवाज़ बज रही है...',

    // Quick Health Check
    quickHealthCheck: 'त्वरित स्वास्थ्य जांच',
    todayBadge: 'आज',
    waterHabit: 'पानी',
    glassesDrunk: (count) => `${count} गिलास पानी पिया`,
    sunlightHabit: 'धूप',
    morningWalkHabit: 'सुबह की सैर',
    habitDone: 'हो गया',

    // Journey Screen
    journeyTitle: 'आपकी संज्ञानात्मक यात्रा',
    journeySubtitle: 'तीव्र और सक्रिय मन की ओर अपनी राह जारी रखें।',
    todayActivities: 'आज की गतिविधियाँ',
    lockedBadge: 'बंद',
    messageFrom: (from) => `${from} का संदेश`,
    levelLabel: (id) => `स्तर ${id}`,

    // Activities Screen
    activitiesHeaderTitle: 'आज की गतिविधियाँ',
    activitiesSubtitle: 'आराम से, एक-एक कदम आगे बढ़ें।',

    // Periods
    periods: {
      Morning: 'सुबह',
      Afternoon: 'दोपहर',
      Evening: 'शाम',
      Night: 'रात',
    },

    // Family Recall Game UI
    questionCounter: (cur, total) => `प्रश्न ${cur} / ${total}`,
    whoIsThis: 'यह परिवार का कौन सदस्य है?',
    canYouName: 'क्या आप इस व्यक्ति को पहचान सकते हैं?',
    takeYourTime: 'आराम से सोचें। सही कार्ड पर टैप करें।',
    correctBanner: (name, relation) => `बिल्कुल सही! यह ${name} (${relation}) हैं!`,
    incorrectBanner: 'थोड़ा और प्रयास करें! "संकेत" या "आवाज़ सुनें" पर टैप करें।',
    levelCompleteTitle: (id) => `स्तर ${id} पूरा हुआ!`,
    levelCompleteMessage: "बहुत खूब! आपकी याददाश्त बहुत अच्छी है। परिवार आपको बहुत प्यार करता है।",
    nextActivityPreview: 'अगली गतिविधि पूर्वावलोकन',
    tapToContinue: 'आगे बढ़ें',
    hearClue: 'मददगार संकेत',
  },

  bengali: {
    // Nav
    home: 'হোম',
    games: 'গেমস',
    activities: 'কার্যক্রম',
    profile: 'প্রোফাইল',
    overview: 'সারসংক্ষেপ',
    routine: 'রুটিন',

    // Common actions & buttons
    continue: 'এগিয়ে যান',
    continueMyDay: 'আমার দিন এগিয়ে নিয়ে যান',
    checkAnswer: 'উত্তর পরীক্ষা করুন',
    skip: 'এড়িয়ে যান',
    viewAll: 'সব দেখুন',
    listenVoice: 'কণ্ঠস্বর শুনুন',
    listening: 'শুনছি...',
    clue: 'ইঙ্গিত',
    hideClue: 'ইঙ্গিত লুকান',
    nextLevel: 'পরবর্তী স্তর',
    playAgain: 'আবার খেলুন',
    completeLevel: 'স্তর সম্পন্ন করুন',
    exit: 'বেরিয়ে যান',
    done: 'সম্পন্ন',
    tapToAdd: '+১ যোগ করুন',

    // Greetings & Dashboard
    greeting: (name) => `নমস্কার, ${name}!`,
    subtitleGreeting: 'একটি সুন্দর ও আনন্দময় দিনের জন্য তৈরি তো?',
    allDone: 'সব সম্পন্ন!',
    greatJob: 'দারুণ কাজ!',
    keepGoing: 'এগিয়ে চলুন!',
    completedOf: (done, total) => `${done} / ${total} সম্পন্ন হয়েছে`,
    doneOf: (done, total) => `${done} / ${total} সম্পন্ন`,

    // Family Recall Feature Card
    familySpotlightTitle: 'পারিবারিক স্মরণ',
    familySpotlightSubtitle: 'আপনার পরিবারের প্রিয়জনদের চিনুন, তাঁদের মিষ্টি কণ্ঠ শুনুন এবং সুন্দর স্মৃতি মনে করুন।',
    playFamilyRecall: 'পারিবারিক স্মরণ খেলুন',
    newGameBadge: 'নতুন খেলা',

    // Family Cheer Card
    familyCheerTitle: 'পারিবারিক শুভেচ্ছা',
    sentThisMorning: 'আজ সকালে পাঠানো হয়েছে',
    sarahSender: 'সারা (মেয়ে)',
    cheerQuote: "সকালের হাঁটার জন্য খুব ভালো করেছো মা! একটু উষ্ণ জল খেয়ে নিও। দুপুরের খাবারের পর ফোন করব!",
    listenToSarah: 'সারার কথা শুনুন (০:১৫)',
    playingVoice: 'কথা বলছে...',

    // Quick Health Check
    quickHealthCheck: 'দ্রুত স্বাস্থ্য পরীক্ষা',
    todayBadge: 'আজ',
    waterHabit: 'জল পান',
    glassesDrunk: (count) => `${count} গ্লাস জল খাওয়া হয়েছে`,
    sunlightHabit: 'রোদ পোহানো',
    morningWalkHabit: 'সকালের হাঁটা',
    habitDone: 'সম্পন্ন',

    // Journey Screen
    journeyTitle: 'আপনার জ্ঞানীয় যাত্রা',
    journeySubtitle: 'সতেজ ও তীক্ষ্ণ মনের পথে আপনার সফর জারি রাখুন।',
    todayActivities: 'আজকের কার্যক্রম',
    lockedBadge: 'বন্ধ',
    messageFrom: (from) => `${from}-এর বার্তা`,
    levelLabel: (id) => `স্তর ${id}`,

    // Activities Screen
    activitiesHeaderTitle: 'আজকের কার্যক্রম',
    activitiesSubtitle: 'ধীরে ধীরে, এক একটি করে ধাপ এগিয়ে যান।',

    // Periods
    periods: {
      Morning: 'সকাল',
      Afternoon: 'দুপুর',
      Evening: 'সন্ধ্যা',
      Night: 'রাত',
    },

    // Family Recall Game UI
    questionCounter: (cur, total) => `প্রশ্ন ${cur} / ${total}`,
    whoIsThis: 'এই পরিবারের সদস্য কে?',
    canYouName: 'আপনি কি এই মানুষটিকে চিনতে পারছেন?',
    takeYourTime: 'সময় নিন। সঠিক কার্ডটিতে আলতো চাপ দিন।',
    correctBanner: (name, relation) => `একদম ঠিক! ইনি ${name} (${relation})!`,
    incorrectBanner: 'আরেকটু ভেবে দেখুন! "ইঙ্গিত" বা "কণ্ঠস্বর শুনুন"-এ চাপ দিন।',
    levelCompleteTitle: (id) => `স্তর ${id} সম্পন্ন!`,
    levelCompleteMessage: "অসাধারণ স্মরণশক্তি! আপনার পরিবার আপনাকে অনেক ভালোবাসে।",
    nextActivityPreview: 'পরবর্তী কার্যক্রম এক ঝলকে',
    tapToContinue: 'এগিয়ে যান',
    hearClue: 'সাহায্যকারী ইঙ্গিত',
  },

  assamese: {
    // Nav
    home: 'হোম',
    games: 'গেমছ',
    activities: 'কাৰ্যক্ৰম',
    profile: 'প্ৰ\'ফাইল',
    overview: 'আলোকপাত',
    routine: 'ৰুটিন',

    // Common actions & buttons
    continue: 'আগবাঢ়ক',
    continueMyDay: 'মোৰ দিন আগবঢ়াওক',
    checkAnswer: 'উত্তৰ পৰীক্ষা কৰক',
    skip: 'এৰি যাওক',
    viewAll: 'সকলো চাওক',
    listenVoice: 'কণ্ঠস্বৰ শুনক',
    listening: 'শুনি আছোঁ...',
    clue: 'সংকেত',
    hideClue: 'সংকেত লুকাওক',
    nextLevel: 'পৰৱৰ্তী স্তৰ',
    playAgain: 'পুনৰ খেলক',
    completeLevel: 'স্তৰ সম্পূৰ্ণ কৰক',
    exit: 'ওলাই যাওক',
    done: 'সম্পূৰ্ণ',
    tapToAdd: '+১ যোগ কৰক',

    // Greetings & Dashboard
    greeting: (name) => `নমস্কাৰ, ${name}!`,
    subtitleGreeting: 'এটা সুন্দৰ আৰু শান্তিপূৰ্ণ দিনৰ বাবে সাজুনে?',
    allDone: 'সকলো সম্পূৰ্ণ!',
    greatJob: 'চমৎকাৰ!',
    keepGoing: 'আগবাঢ়ি থাকক!',
    completedOf: (done, total) => `${done} / ${total} সম্পূৰ্ণ হ\'ল`,
    doneOf: (done, total) => `${done} / ${total} সম্পূৰ্ণ`,

    // Family Recall Feature Card
    familySpotlightTitle: 'পৰিয়ালৰ স্মৃতি',
    familySpotlightSubtitle: 'আপোনাৰ পৰিয়ালৰ সদস্যসকলক চিনক, তেওঁলোকৰ মিঠা মাত শুনক আৰু মৰমৰ স্মৃতি সোঁৱৰক।',
    playFamilyRecall: 'পৰিয়ালৰ স্মৃতি খেলক',
    newGameBadge: 'নতুন খেল',

    // Family Cheer Card
    familyCheerTitle: 'পৰিয়ালৰ শুভেচ্ছা',
    sentThisMorning: 'আজি পুৱা প্ৰেৰণ কৰা হৈছে',
    sarahSender: 'ছাৰা (জীয়াৰী)',
    cheerQuote: "ৰাতিপুৱাৰ খোজকঢ়াৰ বাবে বহুত ভাল হৈছে মা! অলপ কুহুমীয়া পানী খাবলৈ নাপাহৰিব। দুপৰীয়াৰ আহাৰৰ পিছত ফোন কৰিম!",
    listenToSarah: 'ছাৰাৰ কথা শুনক (০:১৫)',
    playingVoice: 'কথা কৈ আছে...',

    // Quick Health Check
    quickHealthCheck: 'দ্ৰুত স্বাস্থ্য পৰীক্ষা',
    todayBadge: 'আজি',
    waterHabit: 'পানী খোৱা',
    glassesDrunk: (count) => `${count} গিলাছ পানী খোৱা হ\'ল`,
    sunlightHabit: 'ৰ\'দ লোৱা',
    morningWalkHabit: 'ৰাতিপুৱাৰ খোজকঢ়া',
    habitDone: 'সম্পূৰ্ণ',

    // Journey Screen
    journeyTitle: 'আপোনাৰ জ্ঞানমূলক যাত্ৰা',
    journeySubtitle: 'সতেজ আৰু তীক্ষ্ণ মনৰ বাবে আপোনাৰ যাত্ৰা অব্যাহত ৰাখক।',
    todayActivities: 'আজিৰ কাৰ্যক্ৰম',
    lockedBadge: 'বন্ধ',
    messageFrom: (from) => `${from}ৰ পৰা বাৰ্তা`,
    levelLabel: (id) => `স্তৰ ${id}`,

    // Activities Screen
    activitiesHeaderTitle: 'আজিৰ কাৰ্যক্ৰম',
    activitiesSubtitle: 'ধীৰে ধীৰে, এটা এটাকৈ খোজ আগবাঢ়ক।',

    // Periods
    periods: {
      Morning: 'ৰাতিপুৱা',
      Afternoon: 'দুপৰীয়া',
      Evening: 'গধূলি',
      Night: 'ৰাতি',
    },

    // Family Recall Game UI
    questionCounter: (cur, total) => `প্ৰশ্ন ${cur} / ${total}`,
    whoIsThis: 'এই পৰিয়ালৰ সদস্য কোন?',
    canYouName: 'আপুনি এই ব্যক্তিক চিনি পাইছেনে?',
    takeYourTime: 'সময় লওক। সঠিক কাৰ্ডখনত টিপক।',
    correctBanner: (name, relation) => `একেবাৰে সঠিক! এখেত ${name} (${relation})!`,
    incorrectBanner: 'আৰু এবাৰ চেষ্টা কৰক! "সংকেত" বা "কণ্ঠস্বৰ শুনক"ত টিপক।',
    levelCompleteTitle: (id) => `স্তৰ ${id} সম্পূৰ্ণ!`,
    levelCompleteMessage: "অপূৰ্ব স্মৃতিশক্তি! আপোনাৰ পৰিয়ালে আপোনাক বহুত ভাল পায়।",
    nextActivityPreview: 'পৰৱৰ্তী কাৰ্যক্ৰম এক দৃষ্টিত',
    tapToContinue: 'আগবাঢ়ক',
    hearClue: 'সহায়ক সংকেত',
  },
};

/**
 * Localized routine activities by ID for English, Hindi, Bengali, Assamese
 */
export const LOCALIZED_ACTIVITIES = {
  'act-1': {
    english: 'Breakfast & Medication',
    hindi: 'नाश्ता और दवाई',
    bengali: 'সকালের জলখাবার ও ওষুধ',
    assamese: 'ৰাতিপুৱাৰ আহাৰ আৰু ঔষধ',
  },
  'act-2': {
    english: 'Light Stretching Exercise',
    hindi: 'हल्का व्यायाम व स्ट्रेचिंग',
    bengali: 'হালকা ব্যায়াম ও স্ট্রেচিং',
    assamese: 'পাতলীয়া ব্যায়াম আৰু শৰীৰ চৰ্চা',
  },
  'act-3': {
    english: 'Memory Match Practice',
    hindi: 'मेमोरी मैच अभ्यास',
    bengali: 'স্মৃতি মেলানোর অনুশীলন',
    assamese: 'স্মৃতি অনুশীলন',
  },
  'act-4': {
    english: 'Lunch Preparation & Rest',
    hindi: 'दोपहर का भोजन और विश्राम',
    bengali: 'দুপুরের খাবার ও বিশ্রাম',
    assamese: 'দুপৰীয়াৰ আহাৰ আৰু বিশ্ৰাম',
  },
  'act-5': {
    english: 'Garden Walk & Hydration',
    hindi: 'बगीचे में सैर व पानी पीना',
    bengali: 'বাগানে হাঁটা ও জলপান',
    assamese: 'ফুলনিত খোজকঢ়া আৰু পানী খোৱা',
  },
  'act-6': {
    english: 'Word Puzzle',
    hindi: 'शब्द पहेली',
    bengali: 'শব্দ ধাঁধা',
    assamese: 'শব্দৰ খেল',
  },
  'act-7': {
    english: 'Family Dinner',
    hindi: 'परिवार के साथ रात का खाना',
    bengali: 'পারিবারিক নৈশভোজ',
    assamese: 'পৰিয়ালৰ সৈতে নৈশ আহাৰ',
  },
  'act-8': {
    english: 'Sleep & Rest',
    hindi: 'नींद और विश्राम',
    bengali: 'ঘুম ও প্রশান্তি',
    assamese: 'টোপনি আৰু জিৰণি',
  },
};

/**
 * Localized questions for Family Recall Game
 */
export const LOCALIZED_FAMILY_QUESTIONS = {
  'q-sarah': {
    hindi: {
      relationship: 'बेटी',
      location: 'शिकागो में रहती हैं',
      clue: 'वह हर रविवार आती हैं, आपके साथ अदरक वाली चाय बनाती हैं, और आज सुबह उन्होंने आपको एक प्यार भरा वॉइस नोट भेजा है।',
      voicePhrase: 'नमस्ते माँ, मैं सारा हूँ! मुझे आप पर बहुत गर्व है और मैं आपसे बहुत प्यार करती हूँ!',
      options: [
        { id: 'opt-sarah-1', letter: 'A', relation: 'बेटी', name: 'सारा (Sarah Miller)' },
        { id: 'opt-sarah-2', letter: 'B', relation: 'पोती', name: 'प्रिया (Priya Patel)' },
        { id: 'opt-sarah-3', letter: 'C', relation: 'बहन', name: 'मीरा शर्मा (Meera Sharma)' },
        { id: 'opt-sarah-4', letter: 'D', relation: 'पड़ोसी / मित्र', name: 'अनिता रॉय (Anita Roy)' }
      ]
    },
    bengali: {
      relationship: 'মেয়ে',
      location: 'শিকাগোতে থাকেন',
      clue: 'তিনি প্রতি রবিবার দেখা করতে আসেন, আপনার সাথে আদা চা বানাতে ভালোবাসেন এবং আজ সকালেই আপনাকে একটি মিষ্টি ভয়েস নোট পাঠিয়েছেন।',
      voicePhrase: 'নমস্কার মা, আমি সারা! আমি তোমাকে নিয়ে ভীষণ গর্বিত এবং তোমাকে খুব ভালোবাসি!',
      options: [
        { id: 'opt-sarah-1', letter: 'A', relation: 'মেয়ে', name: 'সারা (Sarah Miller)' },
        { id: 'opt-sarah-2', letter: 'B', relation: 'নাতনি', name: 'প্রিয়া (Priya Patel)' },
        { id: 'opt-sarah-3', letter: 'C', relation: 'বোন', name: 'মীরা শর্মা (Meera Sharma)' },
        { id: 'opt-sarah-4', letter: 'D', relation: 'প্রতিবেশী / বান্ধবী', name: 'অনিতা রায় (Anita Roy)' }
      ]
    },
    assamese: {
      relationship: 'জীয়াৰী',
      location: 'চিকাগোত থাকে',
      clue: 'তেওঁ প্ৰতি দেওবাৰে আহে, আপোনাৰ লগত আদা দিয়া চাহ খাই ভাল পায়, আৰু আজি পুৱা আপোনাক এটা মৰমৰ বাৰ্তা পঠিয়াইছে।',
      voicePhrase: 'নমস্কাৰ মা, মই ছাৰা! মই তোমাক লৈ অতি গৌৰৱান্বিত আৰু তোমাক বহুত ভাল পাওঁ!',
      options: [
        { id: 'opt-sarah-1', letter: 'A', relation: 'জীয়াৰী', name: 'ছাৰা (Sarah Miller)' },
        { id: 'opt-sarah-2', letter: 'B', relation: 'নাতিনী', name: 'প্ৰিয়া (Priya Patel)' },
        { id: 'opt-sarah-3', letter: 'C', relation: 'ভনী', name: 'মীৰা শৰ্মা (Meera Sharma)' },
        { id: 'opt-sarah-4', letter: 'D', relation: 'চুবুৰীয়া / বান্ধৱী', name: 'অনিতা ৰায় (Anita Roy)' }
      ]
    }
  },
  'q-priya': {
    hindi: {
      relationship: 'पोती',
      location: 'बॉस्टन में पढ़ाई करती हैं',
      clue: 'कॉलेज में आर्किटेक्चर की पढ़ाई कर रही हैं। हर मंगलवार आपकी कहानियाँ सुनने के लिए फोन करती हैं।',
      voicePhrase: 'नमस्ते दादी! मैं प्रिया हूँ! आपको अपनी कॉलेज की नई तस्वीरें और ड्रॉइंग दिखाने का इंतज़ार नहीं कर सकती!',
      options: [
        { id: 'opt-priya-1', letter: 'A', relation: 'भतीजी', name: 'कविता सेन (Kavita Sen)' },
        { id: 'opt-priya-2', letter: 'B', relation: 'पोती', name: 'प्रिया (Priya Patel)' },
        { id: 'opt-priya-3', letter: 'C', relation: 'बेटी', name: 'सारा (Sarah Miller)' },
        { id: 'opt-priya-4', letter: 'D', relation: 'देखभालकर्ता', name: 'नर्स जॉय (Nurse Joy)' }
      ]
    },
    bengali: {
      relationship: 'নাতনি',
      location: 'বোস্টনে পড়াশোনা করছে',
      clue: 'কলেজে আর্কিটেকচার পড়ছে। প্রতি মঙ্গলবার আপনার জীবনের সুন্দর গল্প শোনার জন্য ফোন করে।',
      voicePhrase: 'নমস্কার দিদিমা! আমি প্রিয়া! তোমাকে আমার নতুন কলেজের সব ছবি দেখানোর জন্য একদম তর সইছে না!',
      options: [
        { id: 'opt-priya-1', letter: 'A', relation: 'ভাগ্নি', name: 'কবিতা সেন (Kavita Sen)' },
        { id: 'opt-priya-2', letter: 'B', relation: 'নাতনি', name: 'প্রিয়া (Priya Patel)' },
        { id: 'opt-priya-3', letter: 'C', relation: 'মেয়ে', name: 'সারা (Sarah Miller)' },
        { id: 'opt-priya-4', letter: 'D', relation: 'সেবিকা', name: 'নার্স জয় (Nurse Joy)' }
      ]
    },
    assamese: {
      relationship: 'নাতিনী',
      location: 'বষ্টনত পঢ়ি আছে',
      clue: 'কলেজত আৰ্কিটেকচাৰ পঢ়ি আছে। প্ৰতি মঙলবাৰে আপোনাৰ সাধু আৰু অতীতৰ কথা শুনিবলৈ ফোন কৰে।',
      voicePhrase: 'নমস্কাৰ আইতা! মই প্ৰিয়া! মোৰ নতুন ছবিবোৰ তোমাক দেখুৱাবলৈ মই ৰৈ থাকিব নোৱাৰোঁ!',
      options: [
        { id: 'opt-priya-1', letter: 'A', relation: 'ভাগিনী', name: 'কবিতা সেন (Kavita Sen)' },
        { id: 'opt-priya-2', letter: 'B', relation: 'নাতিনী', name: 'প্ৰিয়া (Priya Patel)' },
        { id: 'opt-priya-3', letter: 'C', relation: 'জীয়াৰী', name: 'ছাৰা (Sarah Miller)' },
        { id: 'opt-priya-4', letter: 'D', relation: 'শুশ্ৰূষাকাৰী', name: 'নাৰ্ছ জয় (Nurse Joy)' }
      ]
    }
  },
  'q-david': {
    hindi: {
      relationship: 'दामाद',
      location: 'शिकागो में रहते हैं',
      clue: 'सारा के पति। उन्होंने आपके सामने वाले बगीचे में सुंदर पीले गेंदे के फूल लगाए थे।',
      voicePhrase: 'नमस्ते माँ, मैं डेविड हूँ! आपके बगीचे के सुंदर फूल आज बहुत खिले हुए हैं!',
      options: [
        { id: 'opt-david-1', letter: 'A', relation: 'दामाद', name: 'डेविड मिलर (David Miller)' },
        { id: 'opt-david-2', letter: 'B', relation: 'भाई', name: 'रमेश सेन (Ramesh Sen)' },
        { id: 'opt-david-3', letter: 'C', relation: 'डॉक्टर', name: 'डॉ. बैनर (Dr. Banner)' },
        { id: 'opt-david-4', letter: 'D', relation: 'पड़ोसी', name: 'मिस्टर विल्सन (Mr. Wilson)' }
      ]
    },
    bengali: {
      relationship: 'জামাই',
      location: 'শিকাগোতে থাকেন',
      clue: 'সারার স্বামী। তিনি আপনার সামনের বাগানে সুন্দর হলুদ গাঁদা ফুলের গাছ লাগিয়েছিলেন।',
      voicePhrase: 'মা, ডেভিড বলছি! বাগানের সুন্দর ফুলগুলো আজ খুব সুন্দর ফুটেছে!',
      options: [
        { id: 'opt-david-1', letter: 'A', relation: 'জামাই', name: 'ডেভিড মিলার (David Miller)' },
        { id: 'opt-david-2', letter: 'B', relation: 'ভাই', name: 'রমেশ সেন (Ramesh Sen)' },
        { id: 'opt-david-3', letter: 'C', relation: 'ডাক্তার', name: 'ডা. ব্যানার (Dr. Banner)' },
        { id: 'opt-david-4', letter: 'D', relation: 'প্রতিবেশী', name: 'মিস্টার উইলসন (Mr. Wilson)' }
      ]
    },
    assamese: {
      relationship: 'জোঁৱাই',
      location: 'চিকাগোত থাকে',
      clue: 'ছাৰাৰ স্বামী। তেওঁ আপোনাৰ ফুলনিত ধুনীয়া হালধীয়া নাৰ্জী ফুল ৰুইছিল।',
      voicePhrase: 'মা, ডেভিদে কৈছোঁ! ফুলনিৰ ধুনীয়া ফুলবোৰ আজি বৰ ধুনীয়াকৈ ফুলিছে!',
      options: [
        { id: 'opt-david-1', letter: 'A', relation: 'জোঁৱাই', name: 'ডেভিড মিলাৰ (David Miller)' },
        { id: 'opt-david-2', letter: 'B', relation: 'ভাই', name: 'ৰমেশ সেন (Ramesh Sen)' },
        { id: 'opt-david-3', letter: 'C', relation: 'চিকিৎসক', name: 'ডা. বেনাৰ (Dr. Banner)' },
        { id: 'opt-david-4', letter: 'D', relation: 'চুবুৰীয়া', name: 'মিষ্টাৰ উইলছন (Mr. Wilson)' }
      ]
    }
  },
  'q-emma': {
    hindi: {
      relationship: 'पोती',
      location: 'शिकागो में रहती हैं',
      clue: 'उम्र 6 वर्ष। धूप वाली सुबह के चित्र बनाना और आपके पसंदीदा कंबल को गले लगाना पसंद करती हैं।',
      voicePhrase: 'दादी! मैंने आज आपके लिए एक सुंदर पीली तितली बनाई है! लव यू!',
      options: [
        { id: 'opt-emma-1', letter: 'A', relation: 'पोती', name: 'एम्मा मिलर (Emma Miller)' },
        { id: 'opt-emma-2', letter: 'B', relation: 'पड़ोसी बच्ची', name: 'लिली (Lily)' },
        { id: 'opt-emma-3', letter: 'C', relation: 'भांजी', name: 'माया (Maya)' },
        { id: 'opt-emma-4', letter: 'D', relation: 'चचेरी बहन', name: 'टीना (Tina)' }
      ]
    },
    bengali: {
      relationship: 'নাতনি',
      location: 'শিকাগোতে থাকে',
      clue: 'বয়স ৬ বছর। রোদেলা সকালের ছবি আঁকতে এবং আপনার প্রিয় চাদর জড়িয়ে থাকতে ভালোবাসে।',
      voicePhrase: 'দিদিমা! আমি আজ তোমার জন্য একটা সুন্দর হলুদ প্রজাপতি এঁকেছি! তোমাকে খুব ভালোবাসি!',
      options: [
        { id: 'opt-emma-1', letter: 'A', relation: 'নাতনি', name: 'এমা মিলার (Emma Miller)' },
        { id: 'opt-emma-2', letter: 'B', relation: 'প্রতিবেশী শিশু', name: 'লিলি (Lily)' },
        { id: 'opt-emma-3', letter: 'C', relation: 'ভাগ্নি', name: 'মায়া (Maya)' },
        { id: 'opt-emma-4', letter: 'D', relation: 'তুতো বোন', name: 'টিনা (Tina)' }
      ]
    },
    assamese: {
      relationship: 'নাতিনী',
      location: 'চিকাগোত থাকে',
      clue: 'বয়স ৬ বছৰ। ছবি আঁকি আৰু আপোনাৰ মৰমৰ কাপোৰখন গাত মেৰিয়াই থাকি ভাল পায়।',
      voicePhrase: 'আইতা! মই আজি তোমাৰ বাবে এটা ধুনীয়া হালধীয়া পখিলা আঁকিছোঁ! তোমাক বহুত মৰম কৰোঁ!',
      options: [
        { id: 'opt-emma-1', letter: 'A', relation: 'নাতিনী', name: 'এমা মিলাৰ (Emma Miller)' },
        { id: 'opt-emma-2', letter: 'B', relation: 'চুবুৰীয়া শিশু', name: 'লিলি (Lily)' },
        { id: 'opt-emma-3', letter: 'C', relation: 'ভাগিনী', name: 'মায়া (Maya)' },
        { id: 'opt-emma-4', letter: 'D', relation: 'সম্পৰ্কীয় ভগ্নী', name: 'টিনা (Tina)' }
      ]
    }
  }
};

const LANG_KEY_MAP = {
  'English': 'english',
  'Hindi': 'hindi',
  'Bengali': 'bengali',
  'Assamese': 'assamese',
};

/**
 * Returns translation bundle for the given selectedLanguage
 */
export const getTranslations = (selectedLanguage) => {
  const key = LANG_KEY_MAP[selectedLanguage] || 'english';
  return TRANSLATIONS[key] || TRANSLATIONS.english;
};

/**
 * Returns BCP-47 tag for SpeechSynthesis
 */
export const getSpeechLang = (selectedLanguage) => {
  switch (selectedLanguage) {
    case 'Hindi': return 'hi-IN';
    case 'Bengali': return 'bn-IN';
    case 'Assamese': return 'as-IN';
    default: return 'en-US';
  }
};

/**
 * Returns a question localized to the selected language
 */
export const localizeQuestion = (rawQ, selectedLanguage) => {
  const langKey = LANG_KEY_MAP[selectedLanguage];
  if (!langKey || langKey === 'english') return rawQ;

  const locMap = LOCALIZED_FAMILY_QUESTIONS[rawQ.id];
  if (!locMap || !locMap[langKey]) return rawQ;

  const loc = locMap[langKey];
  return {
    ...rawQ,
    relationship: loc.relationship || rawQ.relationship,
    location: loc.location || rawQ.location,
    clue: loc.clue || rawQ.clue,
    voicePhrase: loc.voicePhrase || rawQ.voicePhrase,
    options: loc.options || rawQ.options,
  };
};

/**
 * Returns an activity item localized to the selected language
 */
export const localizeActivity = (activity, selectedLanguage) => {
  const langKey = LANG_KEY_MAP[selectedLanguage];
  if (!langKey || langKey === 'english') return activity;

  const localizedNames = LOCALIZED_ACTIVITIES[activity.id];
  if (!localizedNames || !localizedNames[langKey]) return activity;

  const t = getTranslations(selectedLanguage);
  const localizedPeriod = t.periods?.[activity.period] || activity.period;

  return {
    ...activity,
    name: localizedNames[langKey],
    periodDisplay: localizedPeriod,
  };
};
