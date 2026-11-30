// Setu / kavad.js: the Kavad of Rajasthan, a painted wooden story-shrine whose hinged doors open one pair at a time.
// Each pair is a chapter: its fronts are painted with the place's emblem and name; opened, the left door is a live
// window into the pop-up world at that place and the right door is the painted page that tells its scenes. Opened
// doors fold back against the sides, as Kavad panels do; the innermost shrine holds Rama, Sita and Lakshmana.
import * as THREE from 'three';
import { RASAS } from './world.js';

export const KAVAD = { W: 9, H: 11, D: 4.2, base: 0.9 };
const PAL = [['#c8402a', '#e2a531'], ['#2f6f6a', '#f0c27a'], ['#2e4a7a', '#e2a531'], ['#7a2e22', '#f0c27a'], ['#4f7a3a', '#f3e6c8'], ['#a8342a', '#f3e6c8']];
const DOOR_W = KAVAD.W / 2 - 0.05, DOOR_H = KAVAD.H - 0.5, GAP = 0.13;
const deg = Math.PI / 180;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t };
}
// a painted panel: ground colour, a double rule, vermilion-and-gold triangles top and bottom, dots down the sides
function panel(g, w, h, col, acc) {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,240,210' : '40,20,10'},0.05)`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 1 + Math.random() * 2); }
  const m = w * 0.07;
  g.strokeStyle = acc; g.lineWidth = w * 0.016; g.strokeRect(m * 0.5, m * 0.5, w - m, h - m); g.lineWidth = w * 0.006; g.strokeRect(m * 0.95, m * 0.95, w - m * 1.9, h - m * 1.9);
  g.fillStyle = acc; const n = 11;
  for (let i = 0; i < n; i++) { const a = m + (w - 2 * m) * i / n, b = m + (w - 2 * m) * (i + 1) / n; for (const [y, d] of [[m, 1], [h - m, -1]]) { g.beginPath(); g.moveTo(a, y); g.lineTo((a + b) / 2, y + d * w * 0.045); g.lineTo(b, y); g.fill(); } }
  for (let y = m * 2; y < h - m * 2; y += w * 0.055) for (const x of [m * 0.72, w - m * 0.72]) { g.beginPath(); g.arc(x, y, w * 0.011, 0, 7); g.fill(); }
}
function lotus(g, x, y, r, petal, centre) {
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.fillStyle = petal; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.22, a, 0, 7); g.fill(); }
  g.fillStyle = centre; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
}
// a small painted emblem for each place, in the medallion on its door
function emblem(g, id, x, y, r, ink, acc) {
  g.save(); g.translate(x, y); g.fillStyle = acc; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.lineJoin = 'round';
  const R = r * 0.62;
  const P = (pts) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a * R, b * R) : g.moveTo(a * R, b * R))); g.closePath(); g.fill(); };
  switch (id) {
    case 'mithila': g.beginPath(); g.moveTo(-0.15 * R, -0.1 * R); g.quadraticCurveTo(-0.8 * R, -0.9 * R, -1 * R, 0.1 * R); g.moveTo(0.15 * R, -0.1 * R); g.quadraticCurveTo(0.8 * R, -0.9 * R, 1 * R, 0.1 * R); g.stroke(); break;
    case 'ayodhya': for (const [cx, s] of [[-0.6, 0.35], [0, 0.5], [0.6, 0.35]]) { g.beginPath(); g.arc(cx * R, 0.1 * R, s * R, Math.PI, 0); g.fill(); } g.fillRect(-0.95 * R, 0.1 * R, 1.9 * R, 0.6 * R); break;
    case 'ganga': P([[-1, 0.1], [1, 0.1], [0.7, 0.5], [-0.7, 0.5]]); P([[0.05, 0], [0.05, -0.9], [0.7, -0.05]]); break;
    case 'chitrakoot': for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.35 * R, 0, 0.25 * R, 0.6 * R, s * 0.1, 0, 7); g.fill(); } break;
    case 'panchavati': g.beginPath(); g.ellipse(0, 0.1 * R, 0.6 * R, 0.28 * R, 0, 0, 7); g.fill(); for (const lx of [-0.4, 0.4]) g.fillRect((lx - 0.05) * R, 0.2 * R, 0.1 * R, 0.6 * R); g.beginPath(); g.arc(0.65 * R, -0.25 * R, 0.2 * R, 0, 7); g.fill(); g.beginPath(); g.moveTo(0.6 * R, -0.4 * R); g.lineTo(0.5 * R, -0.85 * R); g.moveTo(0.75 * R, -0.4 * R); g.lineTo(0.85 * R, -0.85 * R); g.stroke(); break;
    case 'jatayu': P([[0, -0.1], [-1, -0.6], [-0.7, 0], [-0.9, 0.2], [0, 0.25], [0.9, 0.2], [0.7, 0], [1, -0.6]]); g.beginPath(); g.arc(0, -0.25 * R, 0.18 * R, 0, 7); g.fill(); break;
    case 'pampa': lotus(g, 0, 0, R, ink, acc); break;
    case 'kishkindha': g.fillRect(-0.08 * R, -0.3 * R, 0.16 * R, 1.1 * R); g.beginPath(); g.ellipse(0, -0.5 * R, 0.35 * R, 0.45 * R, 0, 0, 7); g.fill(); break;
    case 'rameswaram': for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 0.42 * R, 0.3 * R - Math.cos(i * 0.6) * 0.3 * R, 0.22 * R, 0.14 * R, 0, 0, 7); g.fill(); } break;
    case 'lanka': for (const [cx, h] of [[-0.6, 0.8], [0, 1.1], [0.6, 0.8]]) { g.fillRect((cx - 0.15) * R, (0.7 - h) * R, 0.3 * R, h * R); g.beginPath(); g.arc(cx * R, (0.7 - h) * R, 0.2 * R, 0, 7); g.fill(); } break;
    default: lotus(g, 0, 0, R, ink, acc);
  }
  g.restore();
}
function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; }
  if (line) g.fillText(line, x, yy); return yy;
}

export function createKavad({ scene, renderer, position = new THREE.Vector3(0, 0, 108), figures = [] }) {
  const { W, H, D, base } = KAVAD;
  const group = new THREE.Group(); group.position.copy(position); group.visible = false; scene.add(group);
  const wood = (color, map = null) => new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.5, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35 });
  const mark = (m) => { m.castShadow = true; m.receiveShadow = true; m.userData.noStyle = true; return m; };

  // ---- the box: plinth, cabinet (sides, back, top), a crest with a peacock finial -------------------------------
  const sideTex = canvasTex(256, 640, (g, w, h) => { panel(g, w, h, '#a8342a', '#e2a531'); for (let y = h * 0.2; y < h * 0.85; y += h * 0.16) lotus(g, w / 2, y, w * 0.22, '#f0c27a', '#2e4a7a'); }).t;
  const backTex = canvasTex(512, 640, (g, w, h) => {   // the innermost panel: a haloed shrine
    panel(g, w, h, '#e9a83a', '#c8402a');
    const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.5); gr.addColorStop(0, '#fff1c0'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8402a'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.36, Math.PI, 0); g.lineTo(w * 0.86, h * 0.88); g.lineTo(w * 0.14, h * 0.88); g.closePath(); g.stroke();
    lotus(g, w / 2, h * 0.2, w * 0.1, '#c8402a', '#2e4a7a');
    g.fillStyle = '#7a2e22'; g.font = `700 ${Math.round(w * 0.075)}px Kalam, serif`; g.textAlign = 'center'; g.fillText('श्री राम जय राम', w / 2, h * 0.94);
  }).t;
  const plinth = mark(new THREE.Mesh(new THREE.BoxGeometry(W + 1.6, base, D + 2.8), wood('#5a2a1c'))); plinth.position.set(0, base / 2, 0.6); group.add(plinth);
  const back = mark(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.25), [wood('#7a2e22'), wood('#7a2e22'), wood('#7a2e22'), wood('#7a2e22'), wood('#ffffff', backTex), wood('#7a2e22')])); back.position.set(0, base + H / 2, -D / 2); group.add(back);
  for (const s of [-1, 1]) { const side = mark(new THREE.Mesh(new THREE.BoxGeometry(0.25, H, D), [wood('#ffffff', sideTex), wood('#ffffff', sideTex), wood('#7a2e22'), wood('#7a2e22'), wood('#7a2e22'), wood('#7a2e22')])); side.position.set(s * (W / 2 - 0.125), base + H / 2, 0); group.add(side); }
  const top = mark(new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.45, D + 0.8), wood('#e2a531'))); top.position.set(0, base + H + 0.22, 0); group.add(top);
  const crestShape = new THREE.Shape(); crestShape.moveTo(-W / 2, 0); crestShape.quadraticCurveTo(-W / 2, 2.2, 0, 3.1); crestShape.quadraticCurveTo(W / 2, 2.2, W / 2, 0); crestShape.closePath();
  const crestTex = canvasTex(512, 200, (g, w, h) => { panel(g, w, h, '#c8402a', '#e2a531'); g.fillStyle = '#2f6f6a'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(w / 2 + k * w * 0.11, h * 0.62, w * 0.035, h * 0.16, 0, 0, 7); g.fill(); } g.fillStyle = '#e2a531'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(w / 2 + k * w * 0.11, h * 0.62, w * 0.014, 0, 7); g.fill(); } }).t;
  crestTex.repeat.set(1 / W, 1 / 3.1); crestTex.offset.set(0.5, 0);
  const crest = mark(new THREE.Mesh(new THREE.ExtrudeGeometry(crestShape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 }), wood('#ffffff', crestTex))); crest.position.set(0, base + H + 0.45, D / 2 - 0.2); group.add(crest);
  const finial = mark(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), wood('#e2a531'))); finial.position.set(0, base + H + 3.75, D / 2 - 0.05); group.add(finial);

  // ---- the shrine inside: the figures and their lamps -------------------------------------------------------------
  const shrine = new THREE.Group(); shrine.position.set(0, base, -D / 2 + 1.2); group.add(shrine);
  figures.forEach((f, i) => { f.position.set((i - (figures.length - 1) / 2) * 1.7, 0.05, (i % 2) * 0.35); f.scale.setScalar(1.55); shrine.add(f); });
  const lampMats = [];
  const glow = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.25, 'rgba(255,180,80,0.8)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }).t;
  for (let i = 0; i < 7; i++) { const m = new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 1.6, 1), opacity: 0 }); lampMats.push(m); const s = new THREE.Sprite(m); s.position.set((i - 3) * 1.15, 0.35, 1.3); s.scale.setScalar(1.2); shrine.add(s); }

  // ---- the doors: one pair per chapter, stacked in front, outermost first -------------------------------------------
  const doors = [];   // { pivots: [L, R], a: [cur], v: [vel], t: [target], frontL, frontR, innerL (rt), innerR (page) }
  const winW = DOOR_W - 0.9, winH = DOOR_H - 2.6;
  function makeDoorPair(k, st, n) {
    const [col, acc] = PAL[k % PAL.length];
    const frontL = canvasTex(400, 960, (g, w, h) => {
      panel(g, w, h, col, acc); emblem(g, st.id, w / 2, h * 0.36, w * 0.28, col, acc);
      g.fillStyle = acc; g.textAlign = 'center'; g.font = `600 ${Math.round(w * 0.055)}px "Cormorant Garamond", serif`; g.fillText(st.kanda.toUpperCase(), w / 2, h * 0.62);
      g.font = `700 ${Math.round(w * (st.name.length > 12 ? 0.085 : 0.11))}px "Cormorant Garamond", serif`; g.fillStyle = '#fbf3e2'; g.fillText(st.name, w / 2, h * 0.72);
    }).t;
    const frontR = canvasTex(400, 960, (g, w, h) => {
      panel(g, w, h, col, acc); lotus(g, w / 2, h * 0.3, w * 0.2, acc, '#fbf3e2');
      g.fillStyle = '#fbf3e2'; g.textAlign = 'center'; g.font = `700 ${Math.round(w * 0.12)}px Kalam, serif`; g.fillText(st.dev, w / 2, h * 0.58);
      g.fillStyle = acc; g.font = `600 ${Math.round(w * 0.06)}px "Cormorant Garamond", serif`; g.fillText(`${k + 1} of ${n}`, w / 2, h * 0.7);
    }).t;
    const innerL = canvasTex(400, 960, (g, w, h) => panel(g, w, h, '#3b2416', acc)).t;
    const page = canvasTex(400, 960, () => {});
    const rt = new THREE.WebGLRenderTarget(400, Math.round(400 * winH / winW), { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    const edge = wood('#6a3a22');
    const pair = { pivots: [], a: [0, 0], v: [0, 0], t: [0, 0], rt, page, st, k, live: 0, rendered: false };
    [-1, 1].forEach((s, j) => {
      const pivot = new THREE.Group(); pivot.position.set(s * (W / 2 - 0.02), base + 0.15, D / 2 + 0.06 + (n - 1 - k) * GAP);
      const mats = [edge, edge, edge, edge, wood('#ffffff', s < 0 ? frontL : frontR), wood('#ffffff', s < 0 ? innerL : page.t)];
      const door = mark(new THREE.Mesh(new THREE.BoxGeometry(DOOR_W, DOOR_H, 0.08), mats)); door.position.set(-s * DOOR_W / 2, DOOR_H / 2, 0); pivot.add(door);
      if (s < 0) {   // the living window on the inside of the left door
        const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })); win.rotation.y = Math.PI; win.position.set(-s * DOOR_W / 2, DOOR_H / 2 - 0.15, -0.045); win.userData.noStyle = true; pivot.add(win);
      }
      // brass hinges
      for (const y of [1.2, DOOR_H / 2, DOOR_H - 1.2]) { const h = mark(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.35, metalness: 0.8 }))); h.position.set(0, y, 0); pivot.add(h); }
      group.add(pivot); pair.pivots.push(pivot);
    });
    return pair;
  }

  // the page: kanda, names, one scene of the story in hand lettering, and a counter
  function writePage(pair, beat, prog = 1) {
    const { st } = pair, g = pair.page.c.getContext('2d'), w = pair.page.c.width, h = pair.page.c.height;
    g.clearRect(0, 0, w, h); panel(g, w, h, '#f3e6c8', '#c8402a');
    g.textAlign = 'center'; g.fillStyle = '#6a4a32'; g.font = `600 ${Math.round(w * 0.05)}px "Cormorant Garamond", serif`; g.fillText(st.kanda.toUpperCase(), w / 2, h * 0.12);
    g.fillStyle = '#c8402a'; g.font = `${Math.round(w * 0.085)}px Kalam, serif`; g.fillText(st.dev, w / 2, h * 0.19);
    g.fillStyle = '#3b2416'; g.font = `700 ${Math.round(w * 0.1)}px "Cormorant Garamond", serif`; g.fillText(st.name, w / 2, h * 0.27);
    g.strokeStyle = '#c8402a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.3, h * 0.3); g.lineTo(w * 0.7, h * 0.3); g.stroke();
    g.fillStyle = '#3b2416'; g.font = `italic 500 ${Math.round(w * 0.072)}px "Cormorant Garamond", serif`;
    {   // the scene writes itself in, letter by letter, as a hand would
      const text = st.textOf ? st.textOf(beat) : st.events[beat], words = text.split(' '), lines = []; let line = '';
      for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > w * 0.76 && line) { lines.push(line); line = wd; } else line = tt; }
      if (line) lines.push(line);
      let left = Math.floor(text.length * Math.min(1, prog * 1.15));
      lines.forEach((l, i) => { if (left <= 0) return; g.fillText(l.slice(0, left), w / 2 - (left < l.length ? (g.measureText(l).width - g.measureText(l.slice(0, left)).width) / 2 : 0), h * 0.38 + i * w * 0.088); left -= l.length + 1; });
    }
    const R = st.rasas && RASAS[st.rasas[beat]];
    if (R) { g.fillStyle = R.color; g.beginPath(); g.arc(w * 0.27, h * 0.835 - w * 0.016, w * 0.028, 0, 7); g.fill(); g.strokeStyle = '#3b2416'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#6a4a32'; g.font = `600 ${Math.round(w * 0.048)}px "Cormorant Garamond", serif`; g.fillText(`${R.name} · ${R.dev} · ${R.means}`, w * 0.54, h * 0.835); }
    g.fillStyle = '#6a4a32'; g.font = `600 ${Math.round(w * 0.05)}px "Cormorant Garamond", serif`; g.fillText(`${beat + 1} / ${st.events.length}`, w / 2, h * 0.9);
    pair.page.t.needsUpdate = true;
  }

  const api = {
    group, doors, open: -1,
    center: () => new THREE.Vector3(position.x, base + (H + 3.8) * 0.5 - 0.2, position.z + 1.5),
    build(stations) {
      for (const d of doors) for (const p of d.pivots) group.remove(p);
      doors.length = 0;
      stations.forEach((st, k) => doors.push(makeDoorPair(k, st, stations.length)));
      api.setOpen(-1, true);
    },
    /** open pair i (its scene shows), fold the ones before it back against the sides; i = n: all folded, the shrine */
    setOpen(i, snap = false) {
      api.open = i;
      doors.forEach((d, k) => {
        const target = k < i ? 245 + k * 1.6 : k === i ? 158 : 0;
        d.t = [target, target];
        if (snap) { d.a = [target, target]; d.v = [0, 0]; }
      });
    },
    page(i, beat) { if (doors[i]) { doors[i].anim = { beat, t: 0 }; writePage(doors[i], beat, 0); } },
    goLive(i, seconds = 9) { if (doors[i]) doors[i].live = seconds; },
    lamps(k) { lampMats.forEach((m, j) => { m.opacity = k * (0.8 + 0.2 * Math.sin(performance.now() / 300 + j * 1.7)); }); },
    update(dt) {
      for (const d of doors) if (d.anim) { d.anim.t += dt; const p = Math.min(1, d.anim.t / 2.2); writePage(d, d.anim.beat, p); if (p >= 1) d.anim = null; }
      for (const d of doors) for (let j = 0; j < 2; j++) {
        const acc = (d.t[j] - d.a[j]) * 55 - d.v[j] * 9.5; d.v[j] += acc * dt; d.a[j] += d.v[j] * dt;   // a door swings with a small overshoot
        const s = j === 0 ? -1 : 1; d.pivots[j].rotation.y = s * d.a[j] * deg;
      }
    },
    /** render the live windows: the pop-up world at each open chapter's place, seen from the south */
    renderViews(stationCam, aim) {
      for (const d of doors) {
        if (d.live <= 0 && d.rendered) continue;
        d.live = Math.max(0, d.live - 1 / 60);
        aim(stationCam, d.st);
        renderer.setRenderTarget(d.rt); renderer.render(scene, stationCam); renderer.setRenderTarget(null);
        d.rendered = true;
      }
    },
  };
  return api;
}
