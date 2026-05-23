/**
 * Speech Synthesis Wrapper for Trilingual Pronunciation (English, Mandarin Chinese, and Cantonese)
 * Helps children learn correct pronunciations of body parts and sentences.
 */

class SpeechSynthManager {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
    }
  }

  get isSupported(): boolean {
    return !!this.synth;
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.currentUtterance = null;
    }
  }

  /**
   * Speak a text with appropriate voice language and optional callbacks
   */
  speak(
    text: string,
    lang: 'en' | 'zh' | 'cantonese',
    options?: {
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (err: any) => void;
    }
  ) {
    if (!this.synth) {
      if (options?.onError) options.onError(new Error('Speech Synthesis not supported'));
      return;
    }

    try {
      // Cancel existing speech
      this.synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      this.currentUtterance = utterance;

      // Set language codes
      if (lang === 'en') {
        utterance.lang = 'en-US';
      } else if (lang === 'cantonese') {
        utterance.lang = 'zh-HK';
      } else {
        utterance.lang = 'zh-CN';
      }
      
      // Kid friendly or slower rate for learning
      utterance.rate = options?.rate ?? (lang === 'en' ? 0.9 : 1.0);
      utterance.pitch = options?.pitch ?? 1.15; // slightly higher childish/friendly tone

      // Voice selection helper
      const voices = this.synth.getVoices();
      if (voices && voices.length > 0) {
        // Try to find premium and natural sounding voices
        const targetVoices = voices.filter(v => {
          const vLang = v.lang.toLowerCase();
          const vName = v.name.toLowerCase();
          if (lang === 'en') {
            return vLang.startsWith('en') && (vName.includes('google') || vName.includes('natural') || vName.includes('samantha') || vName.includes('zira'));
          } else if (lang === 'cantonese') {
            return vLang.startsWith('zh-hk') || vLang.startsWith('zh-yue') || vName.includes('hk') || vName.includes('hong")') || vName.includes('cantonese') || vName.includes('sinji') || vName.includes('hiu');
          } else {
            // Mandarin / default Chinese (prevent picking Cantonese/Taiwanese voices for Mandarin)
            return vLang.startsWith('zh') && !vLang.includes('hk') && !vLang.includes('tw') && !vName.includes('sinji') && !vName.includes('hiu') && (vName.includes('google') || vName.includes('tingting') || vName.includes('huihui') || vName.includes('xiaochen'));
          }
        });

        if (targetVoices.length > 0) {
          utterance.voice = targetVoices[0];
        } else {
          // Fallback of basic language filter
          const filterLang = lang === 'en' ? 'en' : lang === 'cantonese' ? 'zh-hk' : 'zh';
          const langVoices = voices.filter(v => v.lang.toLowerCase().startsWith(filterLang) || (lang === 'cantonese' && v.lang.toLowerCase().startsWith('zh-yue')));
          if (langVoices.length > 0) {
            utterance.voice = langVoices[0];
          }
        }
      }

      utterance.onstart = () => {
        if (options?.onStart) options.onStart();
      };

      utterance.onend = () => {
        if (this.currentUtterance === utterance) {
          this.currentUtterance = null;
        }
        if (options?.onEnd) options.onEnd();
      };

      utterance.onerror = (err) => {
        if (this.currentUtterance === utterance) {
          this.currentUtterance = null;
        }
        if (options?.onError) options.onError(err);
      };

      this.synth.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis execute failed', e);
      if (options?.onError) options.onError(e);
    }
  }
}

export const speechSynth = new SpeechSynthManager();
