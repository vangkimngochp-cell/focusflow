import type { AlarmToneId, RarityTier } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private alarmTimer: number | null = null;
  private expirationTimer: number | null = null;

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) {
      this.stopAlarmLoop();
      this.stopExpirationLoop();
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Call inside any button click handler on iOS to unlock Web Audio */
  unlock() {
    this.getContext();
  }

  private tone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playTickReward() {
    if (!this.enabled) return;
    this.tone(783.99, 0, 0.14, 'triangle', 0.12);
    this.tone(1046.5, 0.07, 0.22, 'sine', 0.14);
  }

  playPrimogemDrop(isBonus = false) {
    if (!this.enabled) return;
    const notes = isBonus
      ? [659.25, 880, 1174.66, 1567.98]
      : [587.33, 880, 1174.66];
    notes.forEach((f, idx) => {
      this.tone(f, idx * 0.085, 0.38, 'sine', 0.13);
      this.tone(f * 2, idx * 0.085, 0.24, 'triangle', 0.04);
    });
  }

  playGentleChime() {
    if (!this.enabled) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.tone(f, idx * 0.12, 0.75, 'sine', 0.14);
    });
  }

  playWarning() {
    if (!this.enabled) return;
    this.tone(440, 0, 0.18, 'sawtooth', 0.07);
    this.tone(349.23, 0.2, 0.28, 'sawtooth', 0.07);
  }

  playWishMeteor(rarity: RarityTier) {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    // 1. Rising cosmic whoosh (filtered white noise + ascending sine)
    const whooshDur = 1.45;
    const bufferSize = Math.floor(ctx.sampleRate * whooshDur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.5, ctx.currentTime);
    filter.frequency.setValueAtTime(240, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2800, ctx.currentTime + whooshDur);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, ctx.currentTime);
    nGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.05);
    nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + whooshDur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + whooshDur);

    // Ascending celestial shimmer tone
    this.tone(261.63, 0.05, 1.35, 'sine', 0.09, 1046.5);
    this.tone(392.0, 0.15, 1.25, 'triangle', 0.05, 1567.98);

    // 2. Burst fanfare at 1.38s tuned to rarity
    const burstAt = 1.38;
    if (rarity === 'zzz-troll') {
      // Playful sleepy lullaby / comical descending chord
      [659.25, 587.33, 493.88, 392.0].forEach((f, i) => {
        this.tone(f, burstAt + i * 0.15, 0.55, 'triangle', 0.14);
      });
      return;
    }

    if (rarity === 'red' || rarity === 'net-ticket' || rarity === 'net-2h') {
      // Mythic orchestral chime cascade
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
        this.tone(f, burstAt + i * 0.065, 1.15, 'sine', 0.15);
        this.tone(f * 0.5, burstAt + i * 0.065, 0.9, 'triangle', 0.07);
      });
    } else if (rarity === 'gold') {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        this.tone(f, burstAt + i * 0.075, 0.95, 'sine', 0.15);
      });
    } else if (rarity === 'purple') {
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
        this.tone(f, burstAt + i * 0.08, 0.72, 'sine', 0.14);
      });
    } else if (rarity === 'blue') {
      [523.25, 659.25, 783.99].forEach((f, i) => {
        this.tone(f, burstAt + i * 0.09, 0.55, 'sine', 0.12);
      });
    } else {
      this.tone(587.33, burstAt, 0.4, 'sine', 0.11);
      this.tone(783.99, burstAt + 0.1, 0.45, 'sine', 0.11);
    }
  }

  playAlarmTone(toneId: AlarmToneId, forcePlay = false) {
    if (!this.enabled && !forcePlay) return;
    switch (toneId) {
      case 'cryo-chime':
        [659.25, 783.99, 987.77, 1318.51, 987.77].forEach((f, i) => {
          this.tone(f, i * 0.16, 0.55, 'sine', 0.16);
        });
        break;
      case 'hydro-harp':
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1046.5].forEach((f, i) => {
          this.tone(f, i * 0.13, 0.6, 'triangle', 0.15);
        });
        break;
      case 'ellen-pulse':
        [440, 440, 587.33, 440, 659.25].forEach((f, i) => {
          this.tone(f, i * 0.16, 0.14, 'square', 0.08);
          this.tone(f * 2, i * 0.16, 0.14, 'sine', 0.09);
        });
        break;
      case 'digital-beep':
        [880, 880, 880, 1174.66].forEach((f, i) => {
          this.tone(f, i * 0.18, 0.11, 'square', 0.09);
        });
        break;
    }
  }

  startAlarmLoop(toneId: AlarmToneId) {
    this.stopAlarmLoop();
    // Alarms always ring even if UI effects are muted, unless explicitly stopped
    this.playAlarmTone(toneId, true);
    this.alarmTimer = window.setInterval(() => {
      this.playAlarmTone(toneId, true);
    }, 1800);
  }

  stopAlarmLoop() {
    if (this.alarmTimer !== null) {
      clearInterval(this.alarmTimer);
      this.alarmTimer = null;
    }
  }

  startExpirationLoop() {
    this.stopExpirationLoop();
    const ring = () => {
      [783.99, 987.77, 1174.66, 987.77, 1318.51].forEach((f, i) => {
        this.tone(f, i * 0.12, 0.24, 'triangle', 0.17);
      });
    };
    ring();
    this.expirationTimer = window.setInterval(ring, 1600);
  }

  stopExpirationLoop() {
    if (this.expirationTimer !== null) {
      clearInterval(this.expirationTimer);
      this.expirationTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();

export const ALARM_TONE_LABELS: Record<AlarmToneId, string> = {
  'cryo-chime': 'Chuông Băng Tinh (Cryo Chime)',
  'hydro-harp': 'Đàn Thủy Thần (Hydro Harp)',
  'ellen-pulse': 'Nhịp Cá Mập (Ellen Pulse)',
  'digital-beep': 'Chuông Điện Tử Rõ Ràng',
};
