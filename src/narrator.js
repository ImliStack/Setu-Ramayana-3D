// Setu / narrator.js: a storyteller who tells each scene, in English or Hindi. The voice is pre-rendered with OmniVoice
// (k2-fsa, Apache-2.0; see tools/narrate.py) into small MP3s, so nothing heavy loads in the browser. It plays through
// the song's mixer, so the music ducks under it, Mute silences it and Make a film records it. If a line has no
// recording (or the browser refuses to play it), the browser's own speech voice reads it instead.
//
// One voice at a time: every line gets a ticket, and anything that arrives late (a recording that failed to load, a
// speech utterance that ends after the next line began) is ignored unless it still holds the current ticket.
const V = new URL(import.meta.url).search;   // the stamped ?v= of this build, so new recordings are never stale
const BASE = new URL('../audio/narration/', import.meta.url);
const SPEECH = typeof window !== 'undefined' ? window.speechSynthesis : null;

export const VOICES = { hi: { name: 'हिन्दी', short: 'हि', bcp: 'hi-IN' }, off: { name: 'Off', short: '·' } };   // one storyteller: a woman, in Hindi

// the browser keeps speaking across reloads; a fresh page starts silent, and a closing one stops talking
if (SPEECH) { SPEECH.cancel(); addEventListener('pagehide', () => SPEECH.cancel()); }

export class Narrator {
  constructor(song) {
    this.song = song; this.lang = 'hi'; this.manifest = {}; this.wired = false; this.speaking = false; this.paused = false; this.ticket = 0;
    this.audio = new Audio(); this.audio.preload = 'auto'; this.audio.crossOrigin = 'anonymous';
    this.audio.onended = () => this.duck(false);
  }
  async load() { try { this.manifest = await (await fetch(new URL('manifest.json' + V, BASE))).json(); } catch { this.manifest = {}; } }
  has(key) { return !!(this.manifest[this.lang] && this.manifest[this.lang][key]); }
  /** seconds the line takes (recorded length, or an estimate for the browser voice); 0 when narration is off */
  duration(key, text = '') {
    if (this.lang === 'off') return 0;
    return this.has(key) ? this.manifest[this.lang][key] : text.length / 12;
  }
  wire() {
    if (this.wired || !this.song.ctx) return;
    const ctx = this.song.ctx; this.node = ctx.createMediaElementSource(this.audio);
    this.gain = ctx.createGain(); this.gain.gain.value = 1.15; this.node.connect(this.gain); this.gain.connect(this.song.master);
    this.wired = true;
  }
  duck(on) { this.speaking = on; this.song.duck && this.song.duck(on); }
  /** tell one line (stopping whatever was being told); returns its duration in seconds */
  say(key, text) {
    this.stop(); if (this.lang === 'off' || this.song.muted) return 0;
    const t = this.ticket, lang = this.lang;
    this.song.unlock(); this.wire();
    if (this.has(key)) {
      this.audio.src = new URL(`${lang}/${key}.mp3${V}`, BASE).href; this.audio.currentTime = 0;
      this.duck(true);
      this.audio.play().catch(() => { if (t === this.ticket && lang === this.lang) this.speak(text); });   // late failures stay silent
      return this.manifest[lang][key];
    }
    return this.speak(text);
  }
  speak(text) {   // the browser's own voice, as a fallback
    if (!SPEECH || !text) return 0;
    SPEECH.cancel();
    const t = this.ticket, u = new SpeechSynthesisUtterance(text), bcp = VOICES[this.lang].bcp;
    u.lang = bcp; u.rate = 0.95; u.pitch = 0.9;
    const hi = SPEECH.getVoices().filter((x) => x.lang.replace('_', '-').startsWith('hi'));
    const v = hi.find((x) => /lekha|kalpana|swara|aditi|heera|female|woman|neerja|ananya/i.test(x.name)) || hi[0];   // a woman's voice where the device has one
    if (v) u.voice = v;
    u.onend = () => { if (t === this.ticket) this.duck(false); };
    this.duck(true); SPEECH.speak(u);
    return text.length / 12;
  }
  stop() {
    this.ticket++;
    this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load();   // drop the old line entirely, not just pause it
    if (SPEECH) SPEECH.cancel();
    if (this.speaking) this.duck(false);
  }
  pause() { this.paused = true; this.audio.pause(); if (SPEECH) SPEECH.pause(); }
  resume() {
    this.paused = false;
    if (this.speaking && this.audio.src && this.audio.currentTime < (this.audio.duration || 0)) this.audio.play().catch(() => {});
    if (SPEECH) SPEECH.resume();
  }
}
