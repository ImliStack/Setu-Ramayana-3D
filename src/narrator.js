// Setu / narrator.js: a woman tells each scene in Hindi.
//
// Where the device has a good Hindi voice of its own (Chrome's "Google हिन्दी", Edge's "Microsoft Swara", Apple's
// "Lekha"), she speaks with it: the browser's speech is free, needs no download and on those devices sounds the most
// natural. Otherwise, and always while a film is recording (the browser's speech cannot be captured), she plays the
// lines pre-rendered with OmniVoice (k2-fsa, Apache-2.0; see tools/narrate.py) through the song's mixer, so the music
// ducks under her, Mute silences her and Make a film records her.
//
// One voice at a time: every line gets a ticket, and anything that arrives late (a recording that failed to load, a
// speech utterance that ends after the next line began) is ignored unless it still holds the current ticket.
const V = new URL(import.meta.url).search;   // the stamped ?v= of this build, so new recordings are never stale
const BASE = new URL('../audio/narration/', import.meta.url);
const SPEECH = typeof window !== 'undefined' ? window.speechSynthesis : null;

export const VOICES = { hi: { name: 'हिन्दी', short: 'हि', bcp: 'hi-IN' }, off: { name: 'Off', short: '·' } };

// the browser keeps speaking across reloads; a fresh page starts silent, and a closing one stops talking
if (SPEECH) { SPEECH.cancel(); addEventListener('pagehide', () => SPEECH.cancel()); }

const MALE = /hemant|madhur|rishi|prabhat|aarav|kunal|male(?!.*female)/i;
/** the device's best Hindi woman's voice, or null: neural voices first, then the known women's voices */
function deviceVoice() {
  if (!SPEECH) return null;
  const hi = SPEECH.getVoices().filter((v) => /^hi([-_]|$)/i.test(v.lang) && !MALE.test(v.name));
  return hi.find((v) => /google/i.test(v.name)) || hi.find((v) => /swara|natural|online|neural/i.test(v.name))
    || hi.find((v) => /lekha|kalpana|neerja|aditi|ananya|female/i.test(v.name)) || null;
}

export class Narrator {
  constructor(song) {
    this.song = song; this.lang = 'hi'; this.manifest = {}; this.wired = false; this.speaking = false; this.paused = false; this.ticket = 0;
    this.filming = false;   // set while a film records: the recordings, which the film can hear
    this.voice = deviceVoice(); if (SPEECH) SPEECH.addEventListener?.('voiceschanged', () => { this.voice = deviceVoice(); });
    this.audio = new Audio(); this.audio.preload = 'auto'; this.audio.crossOrigin = 'anonymous';
    this.audio.onended = () => this.duck(false);
  }
  async load() { try { this.manifest = await (await fetch(new URL('manifest.json' + V, BASE))).json(); } catch { this.manifest = {}; } }
  has(key) { return !!(this.manifest.hi && this.manifest.hi[key]); }
  get live() { return !this.filming && !!this.voice; }   // speaking with the device's own voice
  /** about how long the line takes (the scene also waits until she has finished); 0 when she is silent */
  duration(key, text = '') {
    if (this.lang === 'off') return 0;
    return !this.live && this.has(key) ? this.manifest.hi[key] : text.length / 11;
  }
  wire() {
    if (this.wired || !this.song.ctx) return;
    const ctx = this.song.ctx; this.node = ctx.createMediaElementSource(this.audio);
    this.gain = ctx.createGain(); this.gain.gain.value = 1.15; this.node.connect(this.gain); this.gain.connect(this.song.master);
    this.wired = true;
  }
  duck(on) { this.speaking = on; this.song.duck && this.song.duck(on); }
  /** tell one line (stopping whatever was being told); returns about how long it takes */
  say(key, text) {
    this.stop(); if (this.lang === 'off' || this.song.muted) return 0;
    this.song.unlock();
    if (this.live) return this.speak(text);
    const t = this.ticket; this.wire();
    if (this.has(key)) {
      this.audio.src = new URL(`hi/${key}.mp3${V}`, BASE).href; this.audio.currentTime = 0;
      this.duck(true);
      this.audio.play().catch(() => { if (t === this.ticket && this.lang !== 'off') this.speak(text); });   // late failures stay silent
      return this.manifest.hi[key];
    }
    return this.speak(text);
  }
  speak(text) {
    if (!SPEECH || !text) return 0;
    SPEECH.cancel();
    const t = this.ticket, u = new SpeechSynthesisUtterance(text);
    u.lang = 'hi-IN'; u.rate = 0.9; u.pitch = 1;
    const v = this.voice || deviceVoice(); if (v) { u.voice = v; u.lang = v.lang; }
    u.onend = u.onerror = () => { if (t === this.ticket) this.duck(false); };
    this.duck(true); SPEECH.speak(u);
    return text.length / 11;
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
