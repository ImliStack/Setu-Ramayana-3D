// Setu / audio.js: the song your line sings. Drawing plucks a harp on the Bhupali scale (Sa Re Ga Pa Dha), the journey
// sings the same notes back as the travellers pass where you drew them, over a soft tanpura-like drone; bells at the
// stations, and quiet paper flaps as the world folds up.
import { scheduleHarpPluck, scheduleWarmBell, makeHallIR } from '../lib/paper-music.js';
import { PaperSound } from '../lib/paper-sound.js';

const BHUPALI = [0, 2, 4, 7, 9];
export const noteFor = (i) => 62 + BHUPALI[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);

export class Song {
  constructor() { this.ctx = null; this.muted = false; this.sfx = new PaperSound({ spacing: 0.35, volume: 0.8 }); this.drone = null; }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      this.dry = this.ctx.createGain(); this.dry.gain.value = 0.8; this.dry.connect(this.master);
      const verb = this.ctx.createConvolver(); verb.buffer = makeHallIR(this.ctx, { duration: 2.6 });
      this.wet = this.ctx.createGain(); this.wet.gain.value = 0.45; verb.connect(this.wet); this.wet.connect(this.master);
      this.bus = this.ctx.createGain(); this.bus.connect(this.dry); this.bus.connect(verb);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.sfx.unlock();
  }
  setMuted(m) { this.muted = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05); this.sfx.setMuted(m); }
  pluck(midi, { vel = 0.16, pan = 0 } = {}) { if (!this.ctx || this.muted) return; scheduleHarpPluck(this.ctx, this.bus, midi, this.ctx.currentTime + 0.01, { vel, pan, dur: 1.8 }); }
  bell(midi, vel = 0.12) { if (!this.ctx || this.muted) return; scheduleWarmBell(this.ctx, this.bus, midi, this.ctx.currentTime + 0.02, { vel, dur: 3 }); }
  flap(o) { this.sfx.flap(o); }
  tick() {   // one short paper tick for every press, its pitch varied a little
    if (!this.ctx || this.muted) return; const ctx = this.ctx, t = ctx.currentTime, n = Math.floor(ctx.sampleRate * 0.05);
    const b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = 0.8 + Math.random() * 0.5;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = 0.22; s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  }
  startDrone() {
    if (!this.ctx || this.drone) return;
    const ctx = this.ctx, out = ctx.createGain(); out.gain.value = 0; out.connect(this.bus);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out);
    const oscs = [[50, 0.5], [57, 0.35], [62, 0.3], [38, 0.4]].map(([m, a]) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
      const g = ctx.createGain(); g.gain.value = a * 0.05; o.connect(g); g.connect(lp);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + Math.random() * 0.1; const lg = ctx.createGain(); lg.gain.value = a * 0.03; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.start(); return o;
    });
    out.gain.setTargetAtTime(0.5, ctx.currentTime, 2.5);
    this.drone = { out, oscs };
  }
  stopDrone() { if (!this.drone) return; const d = this.drone; d.out.gain.setTargetAtTime(0, this.ctx.currentTime, 1.2); setTimeout(() => d.oscs.forEach((o) => o.stop()), 5000); this.drone = null; }
}
