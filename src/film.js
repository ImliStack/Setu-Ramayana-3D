// Setu / film.js: record the journey as a film, in the browser. The world renders at the film's own size (1920x1080 or a
// 1080x1920 Reel); each frame is composited onto a 2D canvas with the story drawn in (caption card, chapter dots, the raga,
// a small mark), and MediaRecorder joins it with the music. MP4 where the browser can, WebM otherwise.

const TYPES = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
export const FILM_SIZES = { landscape: [1920, 1080], reel: [1080, 1920], hd: [1280, 720] };
export function filmSupported() { return typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream; }
const pickType = () => TYPES.find((t) => MediaRecorder.isTypeSupported(t)) || '';

const INK = '#3b2416', INK2 = '#6a4a32', CREAM = '#f3e6c8', VERM = '#c8402a', TURM = '#e2a531';

function wrap(g, text, maxW) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function triBand(g, x0, x1, y, h, color) { g.fillStyle = color; const n = Math.max(4, Math.round((x1 - x0) / (h * 1.4))); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; g.beginPath(); g.moveTo(a, y); g.lineTo((a + b) / 2, y + h); g.lineTo(b, y); g.fill(); } }

export class Film {
  constructor({ source, audio }) { this.source = source; this.audio = audio; this.rec = null; this.capK = 0; this.capKey = ''; this.titleK = 1; }
  get active() { return !!this.rec; }

  start({ format = 'landscape', name = 'setu' } = {}) {
    const [W, H] = FILM_SIZES[format];
    this.W = W; this.H = H; this.name = name; this.format = format;
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H; this.g = this.canvas.getContext('2d');
    const stream = this.canvas.captureStream(30);
    if (this.audio && this.audio.ctx) {
      this.dest = this.audio.ctx.createMediaStreamDestination(); this.audio.master.connect(this.dest);
      for (const tr of this.dest.stream.getAudioTracks()) stream.addTrack(tr);
    }
    this.type = pickType(); this.chunks = []; this.t0 = performance.now();
    this.rec = new MediaRecorder(stream, { ...(this.type ? { mimeType: this.type } : {}), videoBitsPerSecond: format === 'reel' ? 10e6 : 14e6, audioBitsPerSecond: 192e3 });
    this.rec.ondataavailable = (e) => { if (e.data && e.data.size) this.chunks.push(e.data); };
    this.rec.start(1000);
    return [W, H];
  }

  /** a film canvas without a recorder (frame-exact captures) */
  prepare(format = 'hd') { const [W, H] = FILM_SIZES[format]; this.W = W; this.H = H; this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H; this.g = this.canvas.getContext('2d'); this.t0 = performance.now() - 10000; this.titleK = 0; }

  /** stop; resolves with { blob, url, filename } (or null when cancelled) */
  stop(save = true) {
    return new Promise((res) => {
      const rec = this.rec; if (!rec) return res(null);
      rec.onstop = () => {
        try { this.audio.master.disconnect(this.dest); } catch {}
        this.rec = null;
        if (!save) return res(null);
        const type = this.type.split(';')[0] || 'video/webm', blob = new Blob(this.chunks, { type });
        const ext = type.includes('mp4') ? 'mp4' : 'webm', filename = `${this.name}.${ext}`, url = URL.createObjectURL(blob);
        res({ blob, url, filename, seconds: (performance.now() - this.t0) / 1000 });
      };
      rec.stop();
    });
  }

  /** one film frame: the rendered world, then the story painted over it. o = { caption, chapters, raga, title } */
  frame(o) {
    const { g, W, H } = this, src = this.source, s = Math.min(W, H) / 1080, reel = H > W;
    // the world (the renderer already draws at the film's size; cover-fit in case it does not)
    const sw = src.width, sh = src.height, k = Math.max(W / sw, H / sh);
    g.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);

    // the title card for the first seconds
    const age = (performance.now() - this.t0) / 1000;
    this.titleK = age < 3.2 ? 1 : Math.max(0, this.titleK - 0.03);
    if (this.titleK > 0) this.card(g, (W - 760 * s) / 2, H * (reel ? 0.36 : 0.32), 760 * s, (o.title.sub ? 250 : 200) * s, this.titleK, (x, y, w) => {
      g.textAlign = 'center'; g.fillStyle = VERM; g.font = `600 ${22 * s}px "Cormorant Garamond", serif`; g.fillText(o.title.eyebrow.toUpperCase(), x + w / 2, y + 62 * s);
      g.fillStyle = INK; g.font = `700 ${64 * s}px "Cormorant Garamond", serif`; g.fillText(o.title.text, x + w / 2, y + 128 * s);
      if (o.title.sub) { g.fillStyle = VERM; g.font = `${34 * s}px Kalam, serif`; g.fillText(o.title.sub, x + w / 2, y + 186 * s); }
    });

    // chapter dots along the top
    if (o.chapters && o.chapters.length) {
      const n = o.chapters.length, x0 = W * (reel ? 0.1 : 0.22), x1 = W * (reel ? 0.9 : 0.78), y = (reel ? 150 : 70) * s;
      g.strokeStyle = 'rgba(255,244,222,.45)'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      const done = o.chapters.filter((c) => c.seen).length;
      g.strokeStyle = TURM; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * Math.max(0, done - 1) / Math.max(1, n - 1), y); g.stroke();
      o.chapters.forEach((c, i) => {
        const x = x0 + (x1 - x0) * i / Math.max(1, n - 1), now = i === done - 1;
        g.fillStyle = c.seen ? (now ? VERM : TURM) : '#5a3a28'; g.strokeStyle = 'rgba(255,244,222,.85)'; g.lineWidth = 2.5 * s;
        g.beginPath(); g.arc(x, y, (now ? 11 : 7.5) * s, 0, 7); g.fill(); g.stroke();
        if (now) { g.textAlign = 'center'; g.font = `600 ${21 * s}px "Cormorant Garamond", serif`; g.fillStyle = '#fff'; g.shadowColor = 'rgba(20,10,4,.8)'; g.shadowBlur = 6 * s; g.fillText(c.name.toUpperCase(), x, y + 42 * s); g.shadowBlur = 0; }
      });
    }

    // the caption card: slides in like a sheet, the scene in italic, the rasa underneath
    const c = o.caption, key = c ? c.name + c.line : '';
    if (key !== this.capKey) { this.capKey = key; this.capK = c ? 0 : this.capK; }
    this.capK = c ? Math.min(1, this.capK + 0.06) : Math.max(0, this.capK - 0.08);
    if (this.capK > 0 && (c || this.last)) {
      const C = c || this.last; this.last = C;
      const w = reel ? W - 120 * s : 640 * s, pad = 40 * s;
      g.font = `italic 500 ${34 * s}px "Cormorant Garamond", serif`;
      const lines = wrap(g, C.line, w - pad * 2), h = (205 + lines.length * 46 + (C.rasa ? 52 : 0)) * s;
      const e = 1 - (1 - this.capK) ** 3, x = reel ? 60 * s : W - w - 60 * s, y = reel ? H - h - 260 * s : H * 0.2;
      this.card(g, x + (1 - e) * (reel ? 0 : 120 * s), y + (reel ? (1 - e) * 80 * s : 0), w, h, e, (cx, cy) => {
        g.textAlign = 'left'; g.fillStyle = INK2; g.font = `600 ${20 * s}px "Cormorant Garamond", serif`; g.fillText((C.kanda || '').toUpperCase(), cx + pad, cy + 62 * s);
        g.fillStyle = VERM; g.font = `${34 * s}px Kalam, serif`; g.fillText(C.dev || '', cx + pad, cy + 108 * s);
        g.fillStyle = INK; g.font = `700 ${50 * s}px "Cormorant Garamond", serif`; g.fillText(C.name, cx + pad, cy + 160 * s);
        g.font = `italic 500 ${34 * s}px "Cormorant Garamond", serif`; lines.forEach((l, i) => g.fillText(l, cx + pad, cy + (212 + i * 46) * s));
        if (C.rasa) { const ry = cy + (212 + lines.length * 46 + 14) * s; g.fillStyle = C.rasa.color; g.beginPath(); g.arc(cx + pad + 9 * s, ry - 8 * s, 9 * s, 0, 7); g.fill(); g.fillStyle = INK2; g.font = `600 ${20 * s}px "Cormorant Garamond", serif`; g.fillText(`RASA · ${C.rasa.name.toUpperCase()} · ${C.rasa.means.toUpperCase()}`, cx + pad + 28 * s, ry); }
      });
    }

    // a Kanda's title as the story enters it
    if (o.banner) {
      g.save(); g.textAlign = 'center'; g.shadowColor = 'rgba(20,10,4,.85)'; g.shadowBlur = 18 * s;
      g.fillStyle = '#fff4de'; g.font = `700 ${(reel ? 70 : 84) * s}px "Cormorant Garamond", serif`; g.fillText(o.banner.name.toUpperCase(), W / 2, H * (reel ? 0.3 : 0.74));
      g.fillStyle = '#ffd88a'; g.font = `${44 * s}px Kalam, serif`; g.fillText(o.banner.dev, W / 2, H * (reel ? 0.3 : 0.74) + 64 * s);
      g.shadowBlur = 0; triBand(g, W * 0.32, W * 0.68, H * (reel ? 0.3 : 0.74) + 92 * s, 12 * s, VERM); g.restore();
    }
    // the raga, and the mark
    g.shadowColor = 'rgba(20,10,4,.85)'; g.shadowBlur = 6 * s;
    if (o.raga) { g.textAlign = 'center'; g.fillStyle = '#ffd88a'; g.font = `${28 * s}px Kalam, serif`; g.fillText(o.raga.dev, W / 2, H - (reel ? 150 : 66) * s); g.fillStyle = 'rgba(255,244,222,.92)'; g.font = `italic 500 ${24 * s}px "Cormorant Garamond", serif`; g.fillText(o.raga.text, W / 2, H - (reel ? 116 : 34) * s); }
    g.textAlign = 'right'; g.fillStyle = 'rgba(255,244,222,.85)'; g.font = `600 ${20 * s}px "Cormorant Garamond", serif`; g.fillText('SETU · सेतु  ·  BY IMLISTACK', W - 36 * s, reel ? 64 * s : H - 30 * s);
    g.shadowBlur = 0;
  }

  // a sheet of card: cream, an inner rule, vermilion triangles along the top
  card(g, x, y, w, h, alpha, body) {
    const s = Math.min(this.W, this.H) / 1080;
    g.save(); g.globalAlpha = Math.min(1, alpha * 1.4);
    g.shadowColor = 'rgba(30,14,6,.45)'; g.shadowBlur = 30 * s; g.shadowOffsetY = 12 * s;
    g.fillStyle = CREAM; g.fillRect(x, y, w, h); g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.strokeStyle = 'rgba(59,36,22,.42)'; g.lineWidth = 1.5 * s; g.strokeRect(x + 12 * s, y + 12 * s, w - 24 * s, h - 24 * s);
    triBand(g, x + 12 * s, x + w - 12 * s, y + 12 * s, 12 * s, VERM);
    body(x, y, w, h);
    g.restore();
  }
}
