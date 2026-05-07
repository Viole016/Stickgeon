export class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMusic(on) {
    this.musicOn = on;
    if (on) this.startMusic();
    else this.stopMusic();
  }

  startMusic() {
    this.ensure();
    if (!this.musicOn || this.musicTimer) return;
    const notes = [110, 146.83, 164.81, 130.81, 110, 196, 164.81, 146.83];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn) return;
      const freq = notes[this.step % notes.length];
      this.playTone(freq, 0.09, 'triangle', 0.035, 0.01);
      if (this.step % 4 === 0) this.playTone(freq / 2, 0.18, 'sine', 0.025, 0.01);
      this.step += 1;
    }, 360);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  playWeapon(id, crit = false) {
    this.ensure();
    if (id === 'sword') {
      this.playTone(crit ? 880 : 620, 0.055, 'square', 0.08, 0.015);
      this.playTone(crit ? 1320 : 920, 0.045, 'triangle', 0.05, 0.04);
    }
    if (id === 'axe') {
      this.playTone(210, 0.08, 'sawtooth', 0.1, 0.01);
      this.playTone(380, 0.06, 'triangle', 0.07, 0.045);
    }
    if (id === 'hammer') {
      this.playTone(90, 0.12, 'sine', 0.14, 0.01);
      this.playTone(160, 0.08, 'square', 0.055, 0.04);
    }
  }

  playHurt() {
    this.ensure();
    this.playTone(95, 0.14, 'sawtooth', 0.12, 0.01);
    this.playTone(65, 0.16, 'square', 0.08, 0.05);
  }

  playTone(freq, duration, type, volume, delay = 0) {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }
}
