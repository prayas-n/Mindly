/**
 * Mindly Speech Synthesis Service
 * Provides human-like, warm, natural female speech synthesis for seniors
 * and individuals with cognitive support needs.
 */

class SpeechService {
  constructor() {
    this.voices = [];
    this.isLoaded = false;
    this.init();
  }

  init() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const loadVoices = () => {
      this.voices = window.speechSynthesis.getVoices() || [];
      if (this.voices.length > 0) {
        this.isLoaded = true;
      }
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  /**
   * Finds the best available voice for a given BCP-47 language code.
   * Falls back to the best female English voice if no match.
   */
  getBestVoiceForLang(lang = 'en-US') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const allVoices = window.speechSynthesis.getVoices() || this.voices || [];
    if (allVoices.length === 0) return null;

    // 1. Exact lang match (e.g. "hi-IN")
    const exact = allVoices.find(v => v.lang === lang);
    if (exact) return exact;

    // 2. Prefix match (e.g. "hi")
    const prefix = lang.split('-')[0];
    const prefixMatch = allVoices.find(v => v.lang.startsWith(prefix));
    if (prefixMatch) return prefixMatch;

    // 3. Fallback to best female English voice
    return this.getBestFemaleVoice();
  }

  /**
   * Speaks text in the specified language.
   */
  speakInLang(text, lang = 'en-US', options = {}) {
    this.speak(text, { ...options, lang });
  }

  /**
   * Priority:
   * 1. Natural / Neural Online Female voices (Edge/Chrome: Jenny, Aria, Sonia, Ava, Emma)
   * 2. Google High Quality US/UK English Female
   * 3. Apple Natural Female (Samantha, Victoria, Karen)
   * 4. System Female (Microsoft Zira)
   */
  getBestFemaleVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }

    const allVoices = window.speechSynthesis.getVoices() || this.voices || [];
    if (allVoices.length === 0) return null;

    // Filter to English voices
    const englishVoices = allVoices.filter(v => v.lang && v.lang.startsWith('en'));
    const candidates = englishVoices.length > 0 ? englishVoices : allVoices;

    // 1. Natural Neural Online voices (Edge / Chrome)
    const naturalFemale = candidates.find(v => {
      const name = v.name.toLowerCase();
      const isNatural = name.includes('natural') || name.includes('online');
      const isFemale = name.includes('jenny') ||
                       name.includes('aria') ||
                       name.includes('ava') ||
                       name.includes('emma') ||
                       name.includes('michelle') ||
                       name.includes('sonia') ||
                       name.includes('libby') ||
                       name.includes('female');
      return isNatural && isFemale;
    });
    if (naturalFemale) return naturalFemale;

    // 2. Any voice explicitly named Jenny or Aria (high-quality Microsoft voices)
    const jennyOrAria = candidates.find(v => {
      const name = v.name.toLowerCase();
      return name.includes('jenny') || name.includes('aria');
    });
    if (jennyOrAria) return jennyOrAria;

    // 3. Google English Female
    const googleFemale = candidates.find(v => {
      const name = v.name.toLowerCase();
      return name.includes('google') && (name.includes('female') || name.includes('us english'));
    });
    if (googleFemale) return googleFemale;

    // 4. Apple High Quality Female (Samantha, Victoria, Karen, Moira, Tessa)
    const appleFemale = candidates.find(v => {
      const name = v.name.toLowerCase();
      return name.includes('samantha') ||
             name.includes('victoria') ||
             name.includes('karen') ||
             name.includes('moira') ||
             name.includes('tessa');
    });
    if (appleFemale) return appleFemale;

    // 5. Microsoft Zira Desktop (Default Windows Female)
    const zira = candidates.find(v => v.name.toLowerCase().includes('zira'));
    if (zira) return zira;

    // 6. Any voice with "female" or "woman" in name
    const genericFemale = candidates.find(v => {
      const name = v.name.toLowerCase();
      return name.includes('female') || name.includes('woman') || name.includes('girl');
    });
    if (genericFemale) return genericFemale;

    // 7. Any English voice that is NOT David or Mark
    const nonRoboticMale = candidates.find(v => {
      const name = v.name.toLowerCase();
      return !name.includes('david') && !name.includes('mark') && !name.includes('male') && !name.includes('george');
    });
    if (nonRoboticMale) return nonRoboticMale;

    // Fallback to first available candidate
    return candidates[0] || allVoices[0];
  }

  /**
   * Speaks the provided text with human-like prosody and warm female voicing
   */
  speak(text, options = {}) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (options.onError) options.onError(new Error("Speech synthesis not supported"));
      return;
    }

    // Cancel any active speech cleanly
    window.speechSynthesis.cancel();

    // Natural text pacing: expand conversational pauses slightly for natural breathing
    const polishedText = text.trim();
    const utterance = new SpeechSynthesisUtterance(polishedText);

    const voice = options.lang
      ? this.getBestVoiceForLang(options.lang)
      : this.getBestFemaleVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang  = options.lang || voice.lang || 'en-US';
    } else if (options.lang) {
      utterance.lang = options.lang;
    }

    // Conversational, warm female settings
    // 0.92 rate allows comfortable senior comprehension without robotic drag
    // 1.06 pitch produces a warm, bright, friendly female voice
    utterance.rate = options.rate !== undefined ? options.rate : 0.94;
    utterance.pitch = options.pitch !== undefined ? options.pitch : 1.08;
    utterance.volume = options.volume !== undefined ? options.volume : 1.0;

    if (options.onStart) {
      utterance.onstart = options.onStart;
    }

    utterance.onend = (e) => {
      if (options.onEnd) options.onEnd(e);
    };

    utterance.onerror = (e) => {
      // Don't treat user-cancelling as an application error
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn("Speech synthesis notice:", e);
      }
      if (options.onError) options.onError(e);
    };

    window.speechSynthesis.speak(utterance);
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  getVoiceName() {
    const v = this.getBestFemaleVoice();
    return v ? v.name : 'Natural Voice';
  }
}

export const speechService = new SpeechService();
