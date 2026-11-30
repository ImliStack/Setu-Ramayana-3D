// Setu / audio.js: the song your line sings. Drawing plucks a harp on the Bhupali scale (Sa Re Ga Pa Dha), the journey
// sings the same notes back as the travellers pass where you drew them, over a soft tanpura-like drone; bells at the
// stations, and quiet paper flaps as the world folds up.
import { scheduleHarpPluck, scheduleWarmBell, makeHallIR } from '../lib/paper-music.js';
import { PaperSound } from '../lib/paper-sound.js';

// Ragas by the hour (the prahar time theory): the journey's light runs dawn -> night, and so does its music.
// Scales are the notes the melody may use (semitones above Sa = D); drone: the tanpura's second string (Pa = 7, Ma = 5).
export const RAGAS = {
  bhairav: { name: 'Bhairav', dev: 'भैरव', time: 'dawn', scale: [0, 1, 4, 5, 7, 8, 11], drone: 7 },
  sarang: { name: 'Brindavani Sarang', dev: 'वृंदावनी सारंग', time: 'midday', scale: [0, 2, 5, 7, 10], drone: 7 },
  bhimpalasi: { name: 'Bhimpalasi', dev: 'भीमपलासी', time: 'afternoon', scale: [0, 3, 5, 7, 10], drone: 7 },
  yaman: { name: 'Yaman', dev: 'यमन', time: 'evening', scale: [0, 2, 4, 6, 7, 9, 11], drone: 7 },
  malkauns: { name: 'Malkauns', dev: 'मालकौंस', time: 'night', scale: [0, 3, 5, 8, 10], drone: 5 },
};
export function ragaFor(k) { return k < 0.18 ? 'bhairav' : k < 0.5 ? 'sarang' : k < 0.68 ? 'bhimpalasi' : k < 0.86 ? 'yaman' : 'malkauns'; }
let SCALE = RAGAS.bhairav.scale;
export function setScale(key) { SCALE = RAGAS[key].scale; }
/** the i-th note of the current raga, upward from Sa (D4); negative i goes below */
export const noteFor = (i) => { const n = SCALE.length, k = ((i % n) + n) % n; return 62 + SCALE[k] + 12 * Math.floor(i / n); };

// A short phrase for each rasa, in whatever raga is playing: [scale steps], seconds between notes, loudness
const PHRASES = {
  shringara: [[0, 2, 4, 3, 2], 0.34, 0.11], hasya: [[0, 2, 4, 5, 7, 5], 0.15, 0.1], karuna: [[4, 3, 2, 1, 0, -1], 0.55, 0.08],
  raudra: [[0, 0, 4, 0, 5, 4], 0.13, 0.15], veera: [[0, 2, 4, 5, 7, 9], 0.19, 0.13], bhayanaka: [[0, -1, 0, -2, -3], 0.42, 0.09],
  adbhuta: [[0, 4, 7, 9, 11], 0.3, 0.1], shanta: [[0, 4, 2], 0.95, 0.08],
};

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
  duck(on) { if (this.ctx) this.bus.gain.setTargetAtTime(on ? 0.4 : 1, this.ctx.currentTime, on ? 0.15 : 0.6); }   // the music steps back while the storyteller speaks
  phrase(rasa) {   // the mood of a scene, sung once in the current raga
    const P = PHRASES[rasa]; if (!P || !this.ctx || this.muted) return;
    const [steps, gap, vel] = P, t0 = this.ctx.currentTime + 0.25;
    steps.forEach((d, i) => scheduleHarpPluck(this.ctx, this.bus, noteFor(d + 5), t0 + i * gap * (0.9 + Math.random() * 0.2), { vel, pan: -0.2 + i * 0.08, dur: 2.2 }));
  }
  setDrone(second) {   // the tanpura retunes its second string: Pa for most ragas, Ma for Malkauns
    if (!this.drone || this.drone.second === second) return;
    this.drone.second = second; const f = 440 * 2 ** ((50 + second - 69) / 12);
    this.drone.oscs[1].frequency.setTargetAtTime(f, this.ctx.currentTime, 0.8);
  }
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
    this.drone = { out, oscs, second: 7 };
  }
  stopDrone() { if (!this.drone) return; const d = this.drone; d.out.gain.setTargetAtTime(0, this.ctx.currentTime, 1.2); setTimeout(() => d.oscs.forEach((o) => o.stop()), 5000); this.drone = null; }
}
