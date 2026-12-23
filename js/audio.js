/**
 * Sintetizador de áudio leve via Web Audio API (zero downloads, offline-first).
 * Sons curtos e agradáveis de acerto, combo, erro, carimbo e relógio.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
  }

  _tone(freq, duration, type = 'triangle', gainVal = 0.12, delay = 0, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this.init();
    this._tone(520, 0.06, 'sine', 0.07, 0, 620);
  }

  pick() {
    this.init();
    this._tone(440, 0.07, 'triangle', 0.09, 0, 587);
    this._tone(660, 0.08, 'sine', 0.07, 0.04, 780);
  }

  correct(combo = 1) {
    this.init();
    const boost = Math.min(combo - 1, 8) * 35;
    this._tone(523.25 + boost, 0.11, 'triangle', 0.12, 0);
    this._tone(659.25 + boost, 0.12, 'triangle', 0.11, 0.055);
    this._tone(783.99 + boost, 0.18, 'sine', 0.12, 0.11);
  }

  comboMilestone(combo = 3) {
    this.init();
    const base = combo >= 6 ? 659.25 : 587.33;
    this._tone(base, 0.11, 'triangle', 0.13, 0);
    this._tone(base * 1.25, 0.12, 'triangle', 0.13, 0.06);
    this._tone(base * 1.5, 0.14, 'triangle', 0.13, 0.12);
    this._tone(base * 2, 0.28, 'sine', 0.14, 0.18);
  }

  stampApprove() {
    this.init();
    // Thump + golden chime
    this._tone(160, 0.14, 'triangle', 0.18, 0, 75);
    this._tone(783.99, 0.16, 'sine', 0.11, 0.06);
    this._tone(1046.5, 0.28, 'sine', 0.13, 0.12);
  }

  stampReject() {
    this.init();
    this._tone(190, 0.14, 'sawtooth', 0.1, 0, 110);
    this._tone(520, 0.14, 'triangle', 0.1, 0.07, 460);
  }

  error() {
    this.init();
    this._tone(210, 0.16, 'sawtooth', 0.09, 0, 155);
    this._tone(165, 0.22, 'triangle', 0.11, 0.09, 115);
  }

  tick(urgent = false) {
    this.init();
    this._tone(urgent ? 980 : 720, 0.045, 'square', urgent ? 0.06 : 0.035, 0);
  }

  startShift() {
    this.init();
    this._tone(392, 0.11, 'triangle', 0.11, 0);
    this._tone(523.25, 0.12, 'triangle', 0.12, 0.09);
    this._tone(659.25, 0.22, 'sine', 0.13, 0.18);
  }

  endShift(isHigh = false) {
    this.init();
    if (isHigh) {
      this._tone(523.25, 0.14, 'triangle', 0.12, 0);
      this._tone(659.25, 0.14, 'triangle', 0.12, 0.11);
      this._tone(783.99, 0.16, 'triangle', 0.12, 0.22);
      this._tone(1046.5, 0.42, 'sine', 0.14, 0.34);
    } else {
      this._tone(440, 0.14, 'triangle', 0.11, 0);
      this._tone(523.25, 0.18, 'triangle', 0.11, 0.12);
      this._tone(659.25, 0.28, 'sine', 0.12, 0.25);
    }
  }
}

window.plantaoAudio = new SoundEngine();
