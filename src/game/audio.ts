import { ElementType } from './types';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterGain: GainNode | null = null;

  public unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.34;
    this.masterGain.connect(this.ctx.destination);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.34, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playAttack(element: ElementType): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (element === 'api') {
      this.playNoiseBurst(now, 0.16, 480, 1.8, 0.32);
      this.playTone(now, 'sawtooth', 240, 82, 0.14, 0.14);
    } else if (element === 'petir') {
      this.playTone(now, 'triangle', 1280, 320, 0.11, 0.22);
      this.playNoiseBurst(now, 0.1, 2200, 3.0, 0.24);
    } else if (element === 'tanah') {
      this.playTone(now, 'triangle', 320, 88, 0.16, 0.26);
      this.playNoiseBurst(now, 0.14, 720, 1.8, 0.24);
    } else if (element === 'cahaya') {
      this.playTone(now, 'triangle', 1080, 480, 0.13, 0.24);
      this.playTone(now + 0.02, 'sine', 1620, 820, 0.12, 0.16);
      this.playNoiseBurst(now, 0.12, 2600, 2.6, 0.22);
    } else {
      this.playTone(now, 'sine', 640, 290, 0.14, 0.2);
      this.playNoiseBurst(now, 0.13, 1300, 2.2, 0.2);
    }
  }

  public playHit(strong: boolean, blocked: boolean): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (blocked) {
      this.playTone(now, 'square', 680, 420, 0.09, 0.16);
      this.playTone(now + 0.02, 'triangle', 1120, 740, 0.12, 0.12);
      return;
    }

    const lowStart = strong ? 190 : 140;
    this.playTone(now, 'sawtooth', lowStart, 42, strong ? 0.22 : 0.14, strong ? 0.36 : 0.24);
    this.playNoiseBurst(now, strong ? 0.18 : 0.1, strong ? 900 : 1400, 1.2, strong ? 0.38 : 0.22);
    if (strong) {
      this.playTone(now, 'triangle', 520, 180, 0.16, 0.2);
    }
  }

  public playDash(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playNoiseBurst(now, 0.14, 1600, 2.5, 0.22);
    this.playTone(now, 'sine', 220, 560, 0.11, 0.14);
  }

  public playUltimate(element: ElementType): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Dramatic charge riser
    this.playTone(now, 'sawtooth', 120, 480, 0.34, 0.22);
    this.playNoiseBurst(now, 0.36, 950, 1.5, 0.26);

    if (element === 'api') {
      // Roaring inferno burst
      this.playNoiseBurst(now + 0.24, 0.65, 360, 0.9, 0.45);
      this.playTone(now + 0.24, 'sawtooth', 165, 38, 0.58, 0.32);
    } else if (element === 'petir') {
      // Sharp thunder crack
      this.playNoiseBurst(now + 0.22, 0.52, 2400, 0.8, 0.46);
      this.playTone(now + 0.22, 'sawtooth', 920, 90, 0.32, 0.28);
      this.playTone(now + 0.32, 'square', 680, 62, 0.38, 0.2);
    } else if (element === 'tanah') {
      // Heavy Javanese gong + resonant blade cleave + earth shatter
      this.playTone(now + 0.18, 'triangle', 148, 56, 0.72, 0.38);
      this.playTone(now + 0.2, 'sawtooth', 520, 110, 0.3, 0.24);
      this.playNoiseBurst(now + 0.22, 0.58, 420, 0.9, 0.44);
    } else if (element === 'cahaya') {
      // Radiant golden sun-lightning strike + shimmering harmonic chord
      this.playTone(now + 0.18, 'triangle', 523.25, 1046.5, 0.42, 0.28);
      this.playTone(now + 0.22, 'sawtooth', 1120, 140, 0.44, 0.28);
      this.playTone(now + 0.28, 'sine', 1568, 784, 0.58, 0.2);
      this.playNoiseBurst(now + 0.22, 0.58, 2200, 0.85, 0.42);
    } else {
      // Swirling crimson tempest
      this.playNoiseBurst(now + 0.2, 0.62, 1200, 1.8, 0.38);
      this.playTone(now + 0.2, 'triangle', 440, 880, 0.28, 0.22);
      this.playTone(now + 0.42, 'sawtooth', 360, 92, 0.4, 0.25);
    }
  }

  public playKo(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playNoiseBurst(now, 0.55, 520, 0.7, 0.42);
    this.playTone(now, 'sawtooth', 180, 32, 0.62, 0.35);
    this.playTone(now + 0.14, 'triangle', 320, 110, 0.48, 0.24);
  }

  public playVictory(won: boolean): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = won ? [523.25, 659.25, 783.99, 1046.5] : [392, 349.23, 311.13, 261.63];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.12;
      this.playTone(start, 'triangle', freq, freq, 0.36, 0.22);
    });
  }

  public playSelect(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playTone(now, 'sine', 440, 620, 0.08, 0.15);
  }

  public playPurchase(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playTone(now, 'triangle', 659.25, 659.25, 0.12, 0.22);
    this.playTone(now + 0.08, 'triangle', 880, 880, 0.14, 0.22);
    this.playTone(now + 0.16, 'triangle', 1318.5, 1318.5, 0.32, 0.24);
  }

  private playTone(
    startTime: number,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseBurst(
    startTime: number,
    duration: number,
    filterFreq: number,
    q: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(startTime);
    source.stop(startTime + duration + 0.02);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
