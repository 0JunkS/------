import { CHARACTERS } from './storyData.js';

const BGM_PATTERNS = {
  orgel: {
    tempoMs: 520,
    wave: 'sine',
    gain: 0.055,
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46],
    bass: 261.63,
  },
  bright: {
    tempoMs: 360,
    wave: 'triangle',
    gain: 0.05,
    notes: [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 1046.5, 783.99],
    bass: 261.63,
  },
  uneasy: {
    tempoMs: 620,
    wave: 'triangle',
    gain: 0.05,
    notes: [329.63, 392.0, 311.13, 349.23, 293.66, 329.63, 261.63, 246.94],
    bass: 146.83,
  },
  explore: {
    tempoMs: 410,
    wave: 'triangle',
    gain: 0.052,
    notes: [392.0, 440.0, 493.88, 587.33, 493.88, 440.0, 392.0, 329.63],
    bass: 196.0,
  },
  battle: {
    tempoMs: 220,
    wave: 'sawtooth',
    gain: 0.042,
    notes: [293.66, 349.23, 440.0, 392.0, 293.66, 349.23, 523.25, 440.0],
    bass: 146.83,
  },
  sad: {
    tempoMs: 680,
    wave: 'sine',
    gain: 0.06,
    notes: [440.0, 392.0, 349.23, 329.63, 293.66, 329.63, 349.23, 261.63],
    bass: 174.61,
  },
  orchestra: {
    tempoMs: 450,
    wave: 'sawtooth',
    gain: 0.045,
    notes: [261.63, 392.0, 523.25, 659.25, 587.33, 493.88, 440.0, 392.0],
    bass: 130.81,
  },
};

export class StoryAudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmEnabled = true;
    this.voiceEnabled = true;
    this.currentMood = null;
    this.bgmTimer = 0;
    this.bgmStep = 0;
    this.speechToken = 0;
    this.fallbackTimer = 0;
    this.voices = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshVoices = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    }
  }

  ensureCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setBgmEnabled(val) {
    this.bgmEnabled = Boolean(val);
    if (!this.bgmEnabled) {
      this.stopBgmTimer();
    } else if (this.currentMood) {
      const mood = this.currentMood;
      this.currentMood = null;
      this.playBgm(mood);
    }
  }

  setVoiceEnabled(val) {
    this.voiceEnabled = Boolean(val);
    if (!this.voiceEnabled) {
      this.cancelSpeech();
    }
  }

  stopBgmTimer() {
    if (this.bgmTimer) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = 0;
    }
  }

  playBgm(mood) {
    if (mood === this.currentMood && this.bgmTimer) return;
    this.currentMood = mood;
    this.stopBgmTimer();
    if (!this.bgmEnabled || !mood) return;

    const pattern = BGM_PATTERNS[mood] || BGM_PATTERNS.orgel;
    this.bgmStep = 0;

    const tickNote = () => {
      if (!this.bgmEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;

      const freq = pattern.notes[this.bgmStep % pattern.notes.length];
      const dur = (pattern.tempoMs / 1000) * 0.92;
      this.playTone(freq, dur, pattern.wave, pattern.gain);

      if (this.bgmStep % 2 === 0) {
        this.playTone(pattern.bass, dur * 1.6, 'sine', pattern.gain * 0.65);
      }
      this.bgmStep += 1;
    };

    tickNote();
    this.bgmTimer = window.setInterval(tickNote, pattern.tempoMs);
  }

  stopAll() {
    this.currentMood = null;
    this.stopBgmTimer();
    this.cancelSpeech();
  }

  playTone(freq, durationSec, type = 'sine', gainVal = 0.06, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch (_err) {
      // Ignore scheduling errors
    }
  }

  playNoiseBurst(durationSec = 0.25, filterFreq = 800, gainVal = 0.08) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + durationSec);
    } catch (_err) {
      // Ignore noise errors
    }
  }

  playSfx(sfx) {
    if (!sfx) return;
    switch (sfx) {
      case 'thud':
        this.playTone(135, 0.26, 'sine', 0.16, 42);
        this.playNoiseBurst(0.14, 240, 0.09);
        break;
      case 'door_creak':
        this.playTone(260, 0.45, 'sawtooth', 0.035, 340);
        break;
      case 'chime':
        this.playTone(880, 0.55, 'sine', 0.075);
        window.setTimeout(() => this.playTone(1318.5, 0.65, 'sine', 0.06), 90);
        break;
      case 'rumble':
        this.playTone(72, 0.8, 'triangle', 0.12, 48);
        this.playNoiseBurst(0.65, 160, 0.07);
        break;
      case 'click':
        this.playTone(920, 0.06, 'square', 0.06, 520);
        break;
      case 'footsteps':
        this.playTone(140, 0.07, 'sine', 0.05, 80);
        window.setTimeout(() => this.playTone(150, 0.07, 'sine', 0.05, 82), 210);
        break;
      case 'magic_fire':
        this.playNoiseBurst(0.38, 620, 0.11);
        this.playTone(320, 0.34, 'sawtooth', 0.07, 140);
        break;
      case 'magic_water':
        this.playTone(680, 0.32, 'sine', 0.075, 1180);
        window.setTimeout(() => this.playTone(1046, 0.28, 'sine', 0.06, 1560), 80);
        break;
      case 'magic_wind':
        this.playNoiseBurst(0.45, 1400, 0.09);
        this.playTone(540, 0.3, 'triangle', 0.05, 920);
        break;
      case 'magic_earth':
        this.playTone(110, 0.5, 'triangle', 0.14, 55);
        this.playNoiseBurst(0.35, 220, 0.09);
        break;
      case 'magic_lightning':
        this.playTone(980, 0.16, 'sawtooth', 0.08, 220);
        this.playNoiseBurst(0.18, 2600, 0.09);
        break;
      case 'magic_combo':
        [440, 554.37, 659.25, 880, 1174.66].forEach((f, idx) => {
          window.setTimeout(() => this.playTone(f, 0.45, 'triangle', 0.065), idx * 65);
        });
        window.setTimeout(() => this.playNoiseBurst(0.48, 900, 0.11), 260);
        break;
      case 'boom':
        this.playTone(145, 0.7, 'sawtooth', 0.13, 36);
        this.playNoiseBurst(0.65, 320, 0.14);
        break;
      case 'shatter':
        this.playNoiseBurst(0.22, 3200, 0.1);
        this.playTone(1450, 0.18, 'triangle', 0.07, 600);
        break;
      case 'static':
        this.playNoiseBurst(0.32, 1900, 0.07);
        break;
      default:
        break;
    }
  }

  pickKoreanVoiceProfile(voiceCfg) {
    if (
      this.voices.length === 0 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }

    const koVoices = this.voices.filter((v) =>
      (v.lang || '').toLowerCase().startsWith('ko')
    );

    const malePattern =
      /injoon|hyunsu|bongjin|gookmin|minsu|male|man|인준|현수|봉진|국민|민수/i;
    const femalePattern =
      /heami|sunhi|jiyoung|seoyeon|yuna|sohyun|female|woman|해미|선히|지영|서연|유나|소현|google 한국의/i;

    const maleVoices = koVoices.filter((v) => malePattern.test(v.name || ''));
    const femaleVoices = koVoices.filter((v) => femalePattern.test(v.name || ''));

    const gender = voiceCfg?.gender || 'neutral';
    const hint = Number(voiceCfg?.voiceIndexHint) || 0;

    let chosen = null;
    let chosenIsMale = false;

    if (gender === 'male') {
      if (maleVoices.length > 0) {
        chosen = maleVoices[hint % maleVoices.length];
        chosenIsMale = true;
      } else if (koVoices.length > 0) {
        chosen = koVoices[hint % koVoices.length];
        chosenIsMale = malePattern.test(chosen.name || '');
      }
    } else if (gender === 'female') {
      if (femaleVoices.length > 0) {
        chosen = femaleVoices[hint % femaleVoices.length];
      } else if (koVoices.length > 0) {
        chosen = koVoices[hint % koVoices.length];
      }
      chosenIsMale = chosen ? malePattern.test(chosen.name || '') : false;
    } else if (koVoices.length > 0) {
      chosen = koVoices[0];
      chosenIsMale = malePattern.test(chosen.name || '');
    }

    // Choose native male pitch vs female-voice-shifted pitch so male characters
    // still sound distinctly masculine even when the OS only has female voices.
    let basePitch = voiceCfg?.nativePitch ?? 1.0;
    if (gender === 'male' && !chosenIsMale && voiceCfg?.femaleFallbackPitch) {
      basePitch = voiceCfg.femaleFallbackPitch;
    } else if (gender === 'female' && chosenIsMale) {
      basePitch = Math.min(1.8, (voiceCfg?.nativePitch ?? 1.15) + 0.25);
    }

    return {
      voice: chosen,
      basePitch,
      baseRate: voiceCfg?.rate ?? 1.0,
    };
  }

  getEmotionMod(emotion) {
    switch (emotion) {
      case 'happy':
        return { pitch: 0.08, rate: 0.05 };
      case 'angry':
        return { pitch: 0.07, rate: 0.09 };
      case 'shocked':
        return { pitch: 0.14, rate: 0.1 };
      case 'determined':
        return { pitch: 0.04, rate: 0.06 };
      case 'sad':
      case 'worried':
        return { pitch: -0.07, rate: -0.09 };
      case 'mysterious':
        return { pitch: -0.06, rate: -0.06 };
      case 'smirk':
        return { pitch: 0.04, rate: 0.03 };
      default:
        return { pitch: 0, rate: 0 };
    }
  }

  cancelSpeech() {
    this.speechToken += 1;
    if (this.fallbackTimer) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_err) {
        // Ignore speech cancel error
      }
    }
  }

  /**
   * Speaks the dialogue line using character-specific gender, pitch, rate,
   * and emotion modulation, and invokes `onDone()` when speech finishes.
   */
  speakLine(speakerId, text, onDone, emotion = 'normal') {
    this.cancelSpeech();
    const token = this.speechToken;
    const char = CHARACTERS[speakerId] || CHARACTERS.narration;

    // Subtle character voice timbre cue
    if (this.voiceEnabled && char.voice?.toneFreq) {
      const wave =
        char.voice.gender === 'male'
          ? 'triangle'
          : char.voice.gender === 'female'
          ? 'sine'
          : 'sine';
      this.playTone(char.voice.toneFreq, 0.09, wave, 0.034);
    }

    const estimatedMs = Math.max(1500, Math.min(7500, text.length * 72));
    const completeOnce = () => {
      if (token !== this.speechToken) return;
      if (this.fallbackTimer) {
        window.clearTimeout(this.fallbackTimer);
        this.fallbackTimer = 0;
      }
      if (typeof onDone === 'function') onDone();
    };

    if (
      this.voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance === 'function'
    ) {
      try {
        const profile = this.pickKoreanVoiceProfile(char.voice);
        const emoMod = this.getEmotionMod(emotion);

        const utter = new window.SpeechSynthesisUtterance(text);
        utter.lang = 'ko-KR';
        utter.pitch = Math.max(
          0.35,
          Math.min(1.85, profile.basePitch + emoMod.pitch)
        );
        utter.rate = Math.max(
          0.72,
          Math.min(1.38, profile.baseRate + emoMod.rate)
        );
        utter.volume = 0.94;
        if (profile.voice) utter.voice = profile.voice;

        utter.onend = completeOnce;
        utter.onerror = completeOnce;

        window.speechSynthesis.speak(utter);
        // Safety fallback in case browser TTS hangs without firing onend
        this.fallbackTimer = window.setTimeout(completeOnce, estimatedMs + 3500);
        return;
      } catch (_err) {
        // Fall through to timer fallback
      }
    }

    this.fallbackTimer = window.setTimeout(completeOnce, estimatedMs);
  }
}
