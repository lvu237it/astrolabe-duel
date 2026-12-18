/**
 * Procedural Web Audio synthesizer for tactile card & combat sound effects.
 * 100% offline, zero external audio assets.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  cardHover() {
    this.playTone(520, 0.04, 'triangle', 0.035, 0, 620);
  }

  cardPlay() {
    this.playTone(170, 0.11, 'triangle', 0.16, 0, 75);
    this.playTone(340, 0.08, 'sine', 0.07, 0.02, 220);
  }

  cardCycle() {
    this.playTone(380, 0.12, 'sine', 0.08, 0, 640);
  }

  resonance() {
    this.playTone(523.25, 0.18, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.22, 'triangle', 0.1, 0.06);
    this.playTone(783.99, 0.28, 'sine', 0.11, 0.12);
  }

  counterBreak() {
    this.playTone(120, 0.22, 'sawtooth', 0.12, 0, 55);
    this.playTone(880, 0.16, 'square', 0.06, 0.03, 440);
    this.playTone(1174, 0.22, 'triangle', 0.09, 0.08);
  }

  turnEnd() {
    this.playTone(330, 0.1, 'sine', 0.07, 0, 260);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.35, 'triangle', 0.12, i * 0.09));
  }

  defeat() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.playTone(n, 0.38, 'sawtooth', 0.07, i * 0.12));
  }
}

export const sound = new SoundEngine();
