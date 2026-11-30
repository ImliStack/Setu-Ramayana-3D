// Setu / pieces.js: every paper piece of the world, designed for this subject: Indian folk prints (Madhubani /
// Pattachitra borders, Sanjhi cut-paper motifs) on matte card. Each kind builds a PROTOTYPE group once per variant
// (makeCard prints it); the world places clones, which share geometry and printed materials.
import * as THREE from 'three';
import { shape, fromDrawing, fillLeaf, rng, mix, shade } from '../lib/paperkit-2d.js';
import { makeCard } from '../lib/paperkit-3d.js';

export const C = {
  ink: '#3b2416', cream: '#f3e6c8', paper: '#efe2c6', vermilion: '#c8402a', turmeric: '#e2a531', indigo: '#2e4a7a',
  leaf: '#5f8a3a', leaf2: '#7fa64a', deep: '#3f6b34', gold: '#dcaa3c', pink: '#e27f8e', rama: '#3d6fb4', saffron: '#e8892b',
  maroon: '#8a2c2a', teal: '#2f8a8a', bark: '#6e4426', stone: '#b9a487', sand: '#e9d3a0', white: '#fbf3e2', green: '#4f8f5a',
};

let PAPER = null;
export function setPaper(p) { PAPER = p; }

// ---- small drawing helpers (shape units, y up) -----------------------------------------------------------------
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); g.fill(); };
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const rect = (g, x, y, w, h) => { g.beginPath(); g.rect(x, y, w, h); g.fill(); };
const circ = (g, x, y, r) => ell(g, x, y, r, r);
function card(pts, paint, o = {}) {
  return makeCard(pts, { paper: PAPER, seed: o.seed ?? 1, paint, thickness: o.t ?? 0.06, edgeWidth: o.edge ?? 0.05, back: o.back ?? 'mirror', pxPerUnit: o.ppu ?? 44, contact: o.contact ?? { amount: 0.12, height: 0.4 }, folds: o.folds ?? ['bottom'], glow: o.glow ?? 0.4, glowColor: o.glowColor ?? '#ffc45a', effects: o.effects ?? 1 });
}
const cross = (a, b) => { const g = new THREE.Group(); b.rotation.y = Math.PI / 2; g.add(a, b); return g; };
const wrap = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };
// a folk border: a band of little triangles or dots along the bottom of a region
function borderTri(g, x0, x1, y, h, color) { g.fillStyle = color; g.beginPath(); const n = Math.max(3, Math.round((x1 - x0) / h)); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; g.moveTo(a, y); g.lineTo((a + b) / 2, y + h); g.lineTo(b, y); } g.fill(); }
function dots(g, x0, x1, y, r, color) { g.fillStyle = color; g.beginPath(); for (let x = x0 + r * 2; x < x1 - r; x += r * 3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill(); }

// =================================================================================================================
// TREES (slotted crosses, both planes printed)
// =================================================================================================================
function folkCrown(P, { base, light, dark, accent, cx, cy, rx, ry, leaves = 22, seed = 1 }) {
  const r = rng(seed);
  P.parts((g) => {
    g.fillStyle = dark; ell(g, cx, cy - ry * 0.08, rx * 0.86, ry * 0.8);                 // a darker inner sheet
    for (let i = 0; i < leaves; i++) {                                                     // big countable leaves
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.78, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      g.fillStyle = r() < 0.5 ? light : base; fillLeaf(g, x, y, Math.min(rx, ry) * (0.34 + r() * 0.12), a + (r() - 0.5), 0.36); g.fill();
    }
  });
  P.parts((g) => { const n = 7 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.7; g.fillStyle = accent; circ(g, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.min(rx, ry) * 0.1); } }, { depth: 0.7 });
}
function trunk(P, w, top, color = C.bark) {
  P.parts((g) => { g.fillStyle = color; poly(g, [[-w, 0], [w, 0], [w * 0.55, top], [-w * 0.55, top]]); g.fillStyle = shade(color, -0.25); for (const s of [-1, 1]) poly(g, [[s * w * 0.2, top * 0.55], [s * w * 1.9, top * 1.05], [s * w * 1.4, top * 1.12], [s * w * 0.05, top * 0.72]]); });
}
export const KINDS = {
  mango(r, seed) {   // Kosala & forest: a round folk tree with fruit
    const w = 3.4 + r() * 0.8, h = 4.6 + r() * 0.8, pts = shape.radial(r, { cx: 0, cy: h - w * 0.42, rx: w / 2, ry: w * 0.42, lobes: 8, depth: 0.12, stalk: { w: 0.5, base: 0 } });
    const base = [C.leaf, C.green, C.leaf2][seed % 3];
    const paint = (P) => { P.fill(base); trunk(P, 0.25, h - w * 0.75); folkCrown(P, { base, light: mix(base, '#e8e0a0', 0.35), dark: shade(base, -0.3), accent: [C.turmeric, C.saffron, C.vermilion][seed % 3], cx: 0, cy: h - w * 0.42, rx: w / 2, ry: w * 0.42, seed }); P.felt(0.35); };
    return cross(card(pts, paint, { seed }), card(pts, paint, { seed: seed + 50 }));
  },
  sal(r, seed) {     // Dandaka forest: tall oval canopy
    const w = 2.6 + r() * 0.6, h = 6 + r() * 1.4, pts = shape.radial(r, { cx: 0, cy: h - w * 0.75, rx: w / 2, ry: w * 0.78, lobes: 9, depth: 0.1, stalk: { w: 0.42, base: 0 } });
    const base = [C.deep, '#4a7a3c', '#567f3a'][seed % 3];
    const paint = (P) => { P.fill(base); trunk(P, 0.21, h - w * 1.3, '#5a3a22'); folkCrown(P, { base, light: mix(base, '#c8d890', 0.35), dark: shade(base, -0.35), accent: '#f0d27a', cx: 0, cy: h - w * 0.75, rx: w / 2, ry: w * 0.78, leaves: 26, seed }); P.felt(0.3); };
    return cross(card(pts, paint, { seed }), card(pts, paint, { seed: seed + 50 }));
  },
  banyan(r, seed) {  // a wide banyan with hanging roots
    const w = 6 + r(), h = 4.8 + r() * 0.6;
    const pts = fromDrawing((g) => { ell(g, 0, h - 1.4, w / 2, 1.4); rect(g, -0.45, 0, 0.9, h - 1.4); for (const x of [-w * 0.36, -w * 0.18, w * 0.2, w * 0.36]) rect(g, x - 0.09, 0, 0.18, h - 1.6); rect(g, -w * 0.38, 0, w * 0.76, 0.12); }, { w: w + 0.2, h: h + 0.1, name: 'banyan' });
    const paint = (P) => { P.fill(C.deep); P.parts((g) => { g.fillStyle = C.bark; rect(g, -0.45, 0, 0.9, h - 1.4); for (const x of [-w * 0.36, -w * 0.18, w * 0.2, w * 0.36]) rect(g, x - 0.09, 0, 0.18, h - 1.5); }); folkCrown(P, { base: C.leaf, light: C.leaf2, dark: C.deep, accent: C.vermilion, cx: 0, cy: h - 1.4, rx: w / 2, ry: 1.4, leaves: 34, seed }); P.felt(0.3); };
    return cross(card(pts, paint, { seed }), card(pts, paint, { seed: seed + 50 }));
  },
  palm(r, seed) {    // the coast: curved trunk, fronds
    const h = 5.2 + r() * 1.2, lean = (r() - 0.5) * 0.9;
    const draw = (g) => {
      g.beginPath(); g.moveTo(-0.28, 0); g.quadraticCurveTo(lean * 0.4 - 0.16, h * 0.55, lean - 0.12, h - 0.3); g.lineTo(lean + 0.12, h - 0.3); g.quadraticCurveTo(lean * 0.4 + 0.16, h * 0.55, 0.28, 0); g.fill();
      for (let i = 0; i < 7; i++) { const a = Math.PI * (0.05 + i / 6 * 0.9); g.save(); g.translate(lean, h - 0.3); g.rotate(a - Math.PI / 2); ell(g, 0, 1.3, 0.38, 1.4); g.restore(); }
      circ(g, lean, h - 0.3, 0.5);
    };
    const pts = fromDrawing(draw, { w: 7.4, h: h + 2.6, name: 'palm' });
    const paint = (P) => {
      P.fill('#5d8a3a');
      P.parts((g) => { g.fillStyle = '#9a6a3c'; g.beginPath(); g.moveTo(-0.28, 0); g.quadraticCurveTo(lean * 0.4 - 0.16, h * 0.55, lean - 0.12, h - 0.3); g.lineTo(lean + 0.12, h - 0.3); g.quadraticCurveTo(lean * 0.4 + 0.16, h * 0.55, 0.28, 0); g.fill(); });
      P.marks('stripe', { color: '#6e4426', alpha: 0.5, size: 0.18, units: true, region: { x0: -1, x1: 1, y0: 0, y1: h - 1 } });
      P.parts((g) => { for (let i = 0; i < 7; i++) { const a = Math.PI * (0.05 + i / 6 * 0.9); g.save(); g.translate(lean, h - 0.3); g.rotate(a - Math.PI / 2); g.fillStyle = i % 2 ? '#4f7f34' : '#6f9a40'; ell(g, 0, 1.3, 0.34, 1.35); g.fillStyle = '#a7c46a'; for (let k = 0; k < 5; k++) { g.save(); g.translate(0, 0.4 + k * 0.45); fillLeaf(g, 0, 0, 0.32, Math.PI / 2 + (k % 2 ? 0.8 : -0.8), 0.3); g.fill(); g.restore(); } g.restore(); } });
      P.parts((g) => { g.fillStyle = '#8a5a2a'; for (const [dx, dy] of [[-0.25, -0.15], [0.22, -0.2], [0, -0.42]]) circ(g, lean + dx, h - 0.3 + dy, 0.24); });
    };
    return cross(card(pts, paint, { seed }), card(pts, paint, { seed: seed + 50 }));
  },
  ashoka(r, seed) {  // Lanka's Ashoka grove: tall and narrow, red blossom
    const w = 2.2 + r() * 0.4, h = 5.6 + r(), pts = shape.radial(r, { cx: 0, cy: h - w * 0.85, rx: w / 2, ry: w * 0.9, lobes: 10, depth: 0.08, stalk: { w: 0.36, base: 0 } });
    const paint = (P) => { P.fill('#3d6a3a'); trunk(P, 0.18, h - w * 1.6, '#5a3020'); folkCrown(P, { base: '#3d6a3a', light: '#6a9a48', dark: '#2a4a2c', accent: C.vermilion, cx: 0, cy: h - w * 0.85, rx: w / 2, ry: w * 0.9, leaves: 24, seed }); P.parts((g) => { const rr = rng(seed + 9); for (let i = 0; i < 9; i++) { g.fillStyle = rr() < 0.5 ? '#e8582e' : '#f2a03a'; circ(g, (rr() - 0.5) * w * 0.8, h - w * 0.85 + (rr() - 0.5) * w * 1.4, 0.2); } }); P.felt(0.3); };
    return cross(card(pts, paint, { seed }), card(pts, paint, { seed: seed + 50 }));
  },
  // ---- low things: single cards facing the camera ------------------------------------------------------------
  bush(r, seed) {
    const w = 2 + r() * 0.8, h = w * 0.5, pts = shape.mound(r, { w, h, lobes: 6 });
    const base = [C.leaf, C.green, '#6c8f3c'][seed % 3], fl = [C.turmeric, C.saffron, C.pink][seed % 3];
    return wrap(card(pts, (P) => { P.fill(base); P.parts((g) => { const rr = rng(seed); for (let i = 0; i < 14; i++) { g.fillStyle = rr() < 0.5 ? mix(base, '#e0e0a0', 0.3) : shade(base, -0.2); fillLeaf(g, (rr() - 0.5) * w * 0.8, rr() * h * 0.8, h * 0.45, rr() * 6, 0.35); g.fill(); } }); P.parts((g) => { const rr = rng(seed + 3); for (let i = 0; i < 6; i++) { const x = (rr() - 0.5) * w * 0.7, y = h * (0.3 + rr() * 0.5); g.fillStyle = fl; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; circ(g, x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, 0.09); } g.fillStyle = C.maroon; circ(g, x, y, 0.07); } }, { depth: 0.6 }); }, { seed }));
  },
  rock(r, seed) {
    const w = 1.8 + r() * 1.6, h = w * (0.5 + r() * 0.25), pts = shape.mound(r, { w, h, lobes: 3, depth: 0.25 });
    const base = ['#b9a487', '#a8927a', '#c2ab8c'][seed % 3];
    return wrap(card(pts, (P) => { P.fill(base); P.parts((g) => { const rr = rng(seed); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? shade(base, -0.15) : mix(base, '#f4e8d0', 0.3); poly(g, [[(rr() - 0.5) * w, rr() * h * 0.6], [(rr() - 0.5) * w * 0.6, h * (0.5 + rr() * 0.4)], [(rr() - 0.2) * w * 0.5, rr() * h * 0.4]]); } }); P.marks('tick', { color: '#5a4630', alpha: 0.4, size: 0.12 }); }, { seed }));
  },
  boulders(r, seed) {  // Kishkindha: a stack of round boulders
    const pts = fromDrawing((g) => { circ(g, -0.9, 0.9, 0.95); circ(g, 0.8, 0.8, 0.85); circ(g, 0, 2.0, 0.88); rect(g, -1.8, 0, 3.5, 0.6); }, { w: 4, h: 3.2, name: 'boulders' });
    return wrap(card(pts, (P) => { P.fill('#c4a47c'); P.parts((g) => { g.fillStyle = '#b08e66'; circ(g, -0.9, 0.9, 0.82); g.fillStyle = '#d0b28a'; circ(g, 0.8, 0.8, 0.72); g.fillStyle = '#bc9a70'; circ(g, 0, 2.0, 0.78); }); P.marks('dab', { color: '#8a6a48', alpha: 0.35, size: 0.1 }); }, { seed }));
  },
  hills(r, seed) {     // Chitrakoot / Kishkindha backdrops: one hill card (the world stacks 3)
    const w = 9 + r() * 3, h = 3.6 + r() * 1.6, pts = shape.hill(r, { w, h, bumps: 2 });
    const base = [C.leaf, '#6a8f44', '#86a252'][seed % 3];
    return wrap(card(pts, (P) => { P.fill(base); P.marks('scallop', { color: shade(base, -0.25), alpha: 0.55, size: 0.5, units: true }); P.parts((g) => { const rr = rng(seed); for (let i = 0; i < 6; i++) { const x = (rr() - 0.5) * w * 0.7; g.fillStyle = C.deep; ell(g, x, h * 0.25 + rr() * h * 0.3, 0.4, 0.6); } }, { depth: 0.6 }); P.felt(0.3); }, { seed, ppu: 32 }));
  },
  rockhills(r, seed) {
    const w = 9 + r() * 3, h = 4 + r() * 1.6, pts = shape.hill(r, { w, h, bumps: 3 });
    const base = ['#c09a6e', '#b48c62', '#caa57a'][seed % 3];
    return wrap(card(pts, (P) => { P.fill(base); P.marks('brick', { color: shade(base, -0.2), alpha: 0.4, size: 0.5, units: true }); P.parts((g) => { const rr = rng(seed); for (let i = 0; i < 5; i++) { g.fillStyle = C.green; ell(g, (rr() - 0.5) * w * 0.7, h * 0.2 + rr() * h * 0.3, 0.35, 0.45); } }, { depth: 0.6 }); }, { seed, ppu: 32 }));
  },
  reeds(r, seed) {
    const pts = fromDrawing((g) => { for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * 0.07); rect(g, i * 0.18 - 0.05, 0, 0.1, 1.6 + (i % 2) * 0.4); ell(g, i * 0.18, 1.5 + (i % 2) * 0.4, 0.09, 0.28); g.restore(); } rect(g, -0.7, 0, 1.4, 0.2); }, { w: 1.8, h: 2.4, name: 'reeds' });
    return wrap(card(pts, (P) => { P.fill('#6f9a44'); P.parts((g) => { g.fillStyle = '#7a4a2a'; for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * 0.07); ell(g, i * 0.18, 1.5 + (i % 2) * 0.4, 0.08, 0.24); g.restore(); } }); }, { seed }));
  },
  lotus(r, seed) {     // a pink lotus standing on the water
    const pts = fromDrawing((g) => { for (let k = -2; k <= 2; k++) { g.save(); g.translate(0, 0.35); g.rotate(k * 0.42); ell(g, 0, 0.5, 0.24, 0.55); g.restore(); } ell(g, 0, 0.3, 0.55, 0.3); rect(g, -0.5, 0, 1.0, 0.3); }, { w: 2.2, h: 1.6, name: 'lotus' });
    return wrap(card(pts, (P) => { P.fill(C.pink); P.parts((g) => { for (let k = -2; k <= 2; k++) { g.save(); g.translate(0, 0.35); g.rotate(k * 0.42); g.fillStyle = Math.abs(k) === 1 ? '#f0a0ac' : '#d9607a'; ell(g, 0, 0.55, 0.18, 0.5); g.restore(); } g.fillStyle = C.turmeric; circ(g, 0, 0.45, 0.1); }); }, { seed }));
  },
  marigolds(r, seed) {
    const pts = shape.mound(r, { w: 1.6, h: 0.9, lobes: 5 });
    return wrap(card(pts, (P) => { P.fill(C.green); P.parts((g) => { const rr = rng(seed); for (let i = 0; i < 7; i++) { g.fillStyle = rr() < 0.5 ? C.saffron : C.turmeric; circ(g, (rr() - 0.5) * 1.2, 0.3 + rr() * 0.45, 0.17); } }); P.marks('dot', { color: C.maroon, alpha: 0.6, size: 0.05 }); }, { seed }));
  },
  // ---- creatures ---------------------------------------------------------------------------------------------
  deer(r, seed, gold = false) {
    const draw = (g) => { ell(g, 0, 1.0, 0.75, 0.32); for (const x of [-0.5, -0.3, 0.35, 0.55]) rect(g, x - 0.05, 0, 0.1, 1.0); g.save(); g.translate(0.7, 1.25); g.rotate(-0.6); rect(g, -0.1, 0, 0.22, 0.5); g.restore(); ell(g, 1.0, 1.62, 0.26, 0.16, -0.3); g.beginPath(); g.moveTo(0.85, 1.6); g.lineTo(0.75, 2.25); g.lineTo(0.95, 1.85); g.lineTo(1.1, 2.3); g.lineTo(1.08, 1.6); g.fill(); };
    const pts = fromDrawing(draw, { w: 2.8, h: 2.5, name: 'deer' });
    const body = gold ? '#e3b13a' : '#c07a3a';
    return wrap(card(pts, (P) => { P.fill(body); P.parts((g) => { g.fillStyle = gold ? '#fff1b0' : '#f4e2c0'; ell(g, 0.05, 0.85, 0.55, 0.12); }); P.parts((g) => { const rr = rng(seed); g.fillStyle = gold ? '#9a5a14' : '#f8ecd4'; for (let i = 0; i < 12; i++) circ(g, (rr() - 0.5) * 1.2, 0.95 + (rr() - 0.3) * 0.35, 0.06); g.fillStyle = C.ink; circ(g, 1.08, 1.66, 0.04); }); if (gold) P.glow((g) => { g.globalAlpha = 0.35; ell(g, 0, 1.0, 0.75, 0.32); }); }, { seed, glow: 1.2, glowColor: '#ffcf5a' }));
  },
  peacock(r, seed) {
    const pts = fromDrawing((g) => { g.beginPath(); g.moveTo(-0.2, 0.3); for (let a = 0; a <= Math.PI; a += 0.1) g.lineTo(-0.2 + Math.cos(a + Math.PI / 2) * 1.5 * 0 + -Math.cos(a) * 1.4, 0.5 + Math.sin(a) * 1.5); g.fill(); ell(g, 0.2, 0.6, 0.38, 0.3); rect(g, 0.35, 0.6, 0.12, 0.8); circ(g, 0.43, 1.4, 0.14); rect(g, 0.0, 0, 0.08, 0.5); rect(g, 0.25, 0, 0.08, 0.5); }, { w: 3.2, h: 2.2, name: 'peacock' });
    return wrap(card(pts, (P) => {
      P.fill('#2f6f5a');
      P.parts((g) => { for (let a = 0.1; a < Math.PI; a += 0.26) { const x = -0.2 - Math.cos(a) * 1.15, y = 0.5 + Math.sin(a) * 1.2; g.fillStyle = '#e2b23a'; ell(g, x, y, 0.2, 0.26, -a + Math.PI / 2); } });
      P.parts((g) => { for (let a = 0.1; a < Math.PI; a += 0.26) { const x = -0.2 - Math.cos(a) * 1.15, y = 0.5 + Math.sin(a) * 1.2; g.fillStyle = C.indigo; circ(g, x, y, 0.11); } }, { depth: 0.6 });
      P.parts((g) => { g.fillStyle = '#2a58a8'; ell(g, 0.2, 0.6, 0.34, 0.26); rect(g, 0.36, 0.6, 0.1, 0.8); circ(g, 0.43, 1.4, 0.12); g.fillStyle = C.ink; circ(g, 0.47, 1.43, 0.03); });
    }, { seed }));
  },
  monkey(r, seed) {
    const pts = fromDrawing((g) => { ell(g, 0, 0.75, 0.38, 0.5); circ(g, 0, 1.45, 0.3); rect(g, -0.32, 0, 0.16, 0.7); rect(g, 0.16, 0, 0.16, 0.7); g.lineWidth = 0.1; g.beginPath(); g.moveTo(0.3, 0.6); g.quadraticCurveTo(1.0, 0.6, 0.85, 1.4); g.stroke(); }, { w: 2, h: 1.9, name: 'monkey' });
    return wrap(card(pts, (P) => { P.fill('#9a6a3a'); P.parts((g) => { g.fillStyle = '#e9c9a0'; ell(g, 0, 1.4, 0.2, 0.17); ell(g, 0, 0.72, 0.22, 0.32); g.fillStyle = C.ink; circ(g, -0.08, 1.48, 0.035); circ(g, 0.08, 1.48, 0.035); }); }, { seed }));
  },
  elephant(r, seed) {
    const pts = fromDrawing((g) => { ell(g, 0, 1.4, 1.3, 0.8); for (const x of [-0.9, -0.45, 0.4, 0.85]) rect(g, x - 0.18, 0, 0.36, 1.2); circ(g, 1.25, 1.75, 0.55); g.beginPath(); g.moveTo(1.6, 1.6); g.quadraticCurveTo(1.95, 0.9, 1.75, 0.35); g.lineTo(1.55, 0.4); g.quadraticCurveTo(1.7, 0.9, 1.35, 1.4); g.fill(); }, { w: 4.2, h: 2.5, name: 'elephant' });
    return wrap(card(pts, (P) => { P.fill('#8f8c92'); P.parts((g) => { g.fillStyle = C.vermilion; poly(g, [[-0.6, 2.15], [0.5, 2.15], [0.65, 1.2], [-0.75, 1.2]]); }); P.parts((g) => { borderTri(g, -0.75, 0.65, 1.2, 0.18, C.turmeric); g.fillStyle = C.turmeric; circ(g, 1.35, 2.0, 0.14); g.fillStyle = C.ink; circ(g, 1.45, 1.8, 0.05); g.fillStyle = C.white; poly(g, [[1.55, 1.3], [1.9, 1.15], [1.6, 1.4]]); }, { depth: 0.6 }); }, { seed }));
  },
  cow(r, seed) {
    const pts = fromDrawing((g) => { ell(g, 0, 1.0, 0.9, 0.42); for (const x of [-0.6, -0.35, 0.4, 0.62]) rect(g, x - 0.07, 0, 0.14, 0.9); ell(g, 1.0, 1.25, 0.28, 0.22); g.beginPath(); g.moveTo(0.95, 1.4); g.lineTo(0.85, 1.75); g.lineTo(1.05, 1.42); g.lineTo(1.25, 1.75); g.lineTo(1.15, 1.4); g.fill(); }, { w: 2.8, h: 1.9, name: 'cow' });
    return wrap(card(pts, (P) => { P.fill('#f1e7d4'); P.parts((g) => { g.fillStyle = '#c8b090'; ell(g, -0.2, 1.1, 0.35, 0.22); g.fillStyle = C.vermilion; rect(g, 0.6, 0.95, 0.16, 0.4); }); P.parts((g) => { dots(g, -0.8, 0.8, 0.72, 0.05, C.turmeric); g.fillStyle = C.ink; circ(g, 1.08, 1.3, 0.035); }, { depth: 0.5 }); }, { seed }));
  },
  // ---- built things --------------------------------------------------------------------------------------------
  hut(r, seed) {      // a forest kutir: mud walls and a thatch roof (a folded box)
    const w = 2.6, d = 2.2, h = 1.6, rh = 1.3, wall = ['#d9b98a', '#cfa87a', '#e0c49a'][seed % 3];
    const front = card([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rh], [-w / 2, h]], (P) => {
      P.fill(wall); P.parts((g) => { g.fillStyle = '#c9a06a'; poly(g, [[-w / 2 - 0.1, h - 0.05], [0, h + rh + 0.05], [w / 2 + 0.1, h - 0.05], [w / 2 - 0.25, h - 0.05], [0, h + rh - 0.4], [-w / 2 + 0.25, h - 0.05]]); });
      P.marks('hatch', { color: '#8a6a3a', alpha: 0.5, size: 0.14, units: true, angle: 0.6, region: { x0: -w / 2, x1: w / 2, y0: h, y1: h + rh } });
      P.parts((g) => { g.fillStyle = '#5a3a22'; rect(g, -0.32, 0, 0.64, 1.1); g.fillStyle = C.vermilion; borderTri(g, -w / 2, w / 2, 0.02, 0.16, C.vermilion); g.fillStyle = C.white; dots(g, -w / 2, w / 2, 1.35, 0.05, C.white); });
    }, { seed, folds: ['bottom', 'left', 'right'] });
    const side = card(shape.rect(d, h), (P) => { P.fill(shade(wall, -0.08)); P.parts((g) => { dots(g, -d / 2, d / 2, 0.9, 0.05, C.white); borderTri(g, -d / 2, d / 2, 0.02, 0.16, C.vermilion); }); }, { seed: seed + 1, folds: ['bottom', 'left', 'right'] });
    const roofLen = Math.hypot(w / 2 + 0.2, rh) + 0.1;
    const roof = card(shape.rect(d + 0.5, roofLen), (P) => { P.fill('#b8904e'); P.marks('stripe', { color: '#8a6a32', alpha: 0.55, size: 0.12, units: true }); P.marks('hatch', { color: '#e0c07a', alpha: 0.4, size: 0.1, units: true, angle: 1.2 }); }, { seed: seed + 2, folds: [] });
    return box(front, side, roof, w, d, h, rh);
  },
  house(r, seed) {    // Kosala village house: painted walls (Madhubani band), tiled roof
    const w = 3.0, d = 2.6, h = 2.3, rh = 1.2, wall = ['#f0dcb2', '#e8c99a', '#f2e2c0'][seed % 3], roofC = [C.vermilion, C.maroon, '#b5552e'][seed % 3];
    const front = card([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rh], [-w / 2, h]], (P) => {
      P.fill(wall);
      P.parts((g) => { g.fillStyle = C.indigo; rect(g, -0.35, 0, 0.7, 1.3); g.fillStyle = C.turmeric; rect(g, -w / 2, h - 0.35, w, 0.35); });
      P.parts((g) => { borderTri(g, -w / 2, w / 2, h - 0.35, 0.22, C.vermilion); g.fillStyle = '#6a3a22'; for (const x of [-0.95, 0.95]) rect(g, x - 0.25, 0.9, 0.5, 0.55); g.fillStyle = C.vermilion; ell(g, 0, h + 0.4, 0.22, 0.22); });
      P.glow((g) => { for (const x of [-0.95, 0.95]) rect(g, x - 0.2, 0.95, 0.4, 0.45); });
      P.parts((g) => { g.fillStyle = '#ffd88a'; for (const x of [-0.95, 0.95]) rect(g, x - 0.18, 0.97, 0.36, 0.41); g.fillStyle = '#6a3a22'; for (const x of [-0.95, 0.95]) rect(g, x - 0.02, 0.95, 0.04, 0.45); });
    }, { seed, folds: ['bottom', 'left', 'right'], glow: 0.3 });
    const side = card(shape.rect(d, h), (P) => { P.fill(shade(wall, -0.07)); P.parts((g) => { g.fillStyle = C.turmeric; rect(g, -d / 2, h - 0.35, d, 0.35); borderTri(g, -d / 2, d / 2, h - 0.35, 0.22, C.vermilion); }); }, { seed: seed + 1, folds: ['bottom', 'left', 'right'] });
    const roofLen = Math.hypot(w / 2 + 0.2, rh) + 0.1;
    const roof = card(shape.rect(d + 0.5, roofLen), (P) => { P.fill(roofC); P.marks('scale', { color: shade(roofC, -0.2), alpha: 0.6, size: 0.22, units: true }); }, { seed: seed + 2, folds: [] });
    return box(front, side, roof, w, d, h, rh);
  },
  diya(r, seed) {     // a clay lamp on a little stand: dark by day, alight at night (emissive)
    const pts = fromDrawing((g) => { ell(g, 0, 0.55, 0.36, 0.16); rect(g, -0.07, 0, 0.14, 0.5); rect(g, -0.22, 0, 0.44, 0.08); g.beginPath(); g.moveTo(-0.1, 0.66); g.quadraticCurveTo(0, 1.2, 0.04, 1.25); g.quadraticCurveTo(0.14, 0.9, 0.1, 0.66); g.fill(); }, { w: 0.9, h: 1.35, name: 'diya' });
    return wrap(card(pts, (P) => { P.fill('#b5552e'); P.parts((g) => { g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(-0.08, 0.68); g.quadraticCurveTo(0, 1.15, 0.04, 1.2); g.quadraticCurveTo(0.12, 0.9, 0.08, 0.68); g.fill(); g.fillStyle = C.turmeric; dots(g, -0.32, 0.32, 0.52, 0.035, C.turmeric); }); P.glow((g) => { g.beginPath(); g.moveTo(-0.1, 0.66); g.quadraticCurveTo(0, 1.2, 0.04, 1.25); g.quadraticCurveTo(0.14, 0.9, 0.1, 0.66); g.fill(); }); }, { seed, ppu: 90, glow: 0.05, glowColor: '#ffb347' }));
  },
  wave(r, seed) {     // a printed wave crest standing in the sea
    const w = 3 + r() * 2, pts = shape.waves(r, { w, h: 0.55, crests: 3 });
    return wrap(card(pts, (P) => { P.fill('#3f96a0'); P.parts((g) => { g.fillStyle = '#f4ecd8'; for (let i = 0; i < 3; i++) { const x = -w / 2 + w * (i + 0.5) / 3; ell(g, x, 0.42, w / 7, 0.11); } }); P.marks('wave', { color: '#2a6f7a', alpha: 0.5, size: 0.25, units: true }); }, { seed, contact: { amount: 0.05, height: 0.2 } }));
  },
  boat(r, seed) {     // a small river boat (Guha's ferry and fishing boats)
    const pts = fromDrawing((g) => { g.beginPath(); g.moveTo(-1.5, 0.55); g.quadraticCurveTo(0, -0.1, 1.5, 0.55); g.lineTo(1.1, 0.3); g.lineTo(-1.1, 0.3); g.fill(); rect(g, -1.15, 0, 2.3, 0.35); rect(g, -0.05, 0.3, 0.1, 1.6); poly(g, [[0.05, 0.6], [0.05, 1.85], [0.9, 0.7]]); }, { w: 3.2, h: 2.0, name: 'boat' });
    return wrap(card(pts, (P) => { P.fill('#8a5a32'); P.parts((g) => { g.fillStyle = [C.vermilion, C.turmeric, C.white][seed % 3]; poly(g, [[0.05, 0.6], [0.05, 1.85], [0.9, 0.7]]); g.fillStyle = C.turmeric; rect(g, -1.2, 0.25, 2.4, 0.1); }); P.parts((g) => { dots(g, -1, 1, 0.15, 0.05, C.white); }, { depth: 0.5 }); }, { seed }));
  },
  stepping(r, seed) {  // a river stepping stone (no writing)
    const pts = shape.ngon(8, 0.6, { phase: r() });
    return wrap(card(pts, (P) => { P.fill(['#a8957a', '#b8a284', '#9c8a70'][seed % 3]); P.parts((g) => { g.fillStyle = '#c8b494'; ell(g, -0.1, 0.1, 0.32, 0.24); }); }, { seed, ppu: 60, back: 'kraft', folds: [] }));
  },
  stone(r, seed) {    // a Setu stone: a flat cut disc written with राम
    const pts = shape.ngon(9, 0.75, { phase: r() });
    return wrap(card(pts.map(([x, y]) => [x * (1 + r() * 0.2), y]), (P) => { P.fill(['#b8a284', '#c4ae8e', '#a8957a'][seed % 3]); P.parts((g) => { g.fillStyle = mix('#b8a284', '#f0e4c8', 0.4); ell(g, -0.12, 0.1, 0.45, 0.35); }); P.draw((g) => { g.save(); g.scale(1, -1); g.fillStyle = C.vermilion; g.font = 'bold 0.5px Kalam, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('राम', 0, 0.02); g.restore(); }); }, { seed, ppu: 80, back: 'kraft', folds: [] }));
  },
};

// a folded box: front + back (same print), two sides, a two-sided roof; the group stands on y = 0, front faces +z
function box(front, side, roof, w, d, h, rh) {
  const g = new THREE.Group();
  const f = front, b = front.clone(); f.position.z = d / 2; b.position.z = -d / 2; b.rotation.y = Math.PI;
  const s1 = side, s2 = side.clone(); s1.rotation.y = Math.PI / 2; s1.position.x = w / 2; s2.rotation.y = -Math.PI / 2; s2.position.x = -w / 2;
  const slope = Math.atan2(rh + 0.15, w / 2 + 0.2);
  for (const sd of [-1, 1]) {
    const rf = sd < 0 ? roof : roof.clone(); rf.rotation.y = sd * Math.PI / 2;   // width along z, print facing out
    const q = new THREE.Group(); q.add(rf); q.position.set(sd * (w / 2 + 0.2), h - 0.15, 0); q.rotation.z = sd * (Math.PI / 2 - slope); g.add(q);
  }
  g.add(f, b, s1, s2);
  return g;
}

// =================================================================================================================
// LANDMARKS
// =================================================================================================================
export const LANDMARKS = {
  palace(seed = 1) {   // Ayodhya: a domed palace facade, two crossed planes + a pavilion row
    const W = 9, H = 6.4;
    const draw = (g) => { rect(g, -W / 2, 0, W, 3.6); for (const [x, s] of [[-3.2, 1], [3.2, 1], [0, 1.5]]) { rect(g, x - 0.9 * s, 3.4, 1.8 * s, 0.9 * s); ell(g, x, 4.3 * (s > 1 ? 1.05 : 1), 0.95 * s, 1.0 * s); rect(g, x - 0.05, 4.3 + s, 0.1, 0.7); } };
    const pts = fromDrawing(draw, { w: W + 0.2, h: H + 1.4, name: 'palace' });
    const paint = (P) => {
      P.fill('#f2e0b8');
      P.parts((g) => { g.fillStyle = C.vermilion; rect(g, -W / 2, 2.9, W, 0.7); g.fillStyle = '#e8c890'; for (const [x, s] of [[-3.2, 1], [3.2, 1], [0, 1.5]]) rect(g, x - 0.9 * s, 3.4, 1.8 * s, 0.9 * s); });
      P.parts((g) => { for (const [x, s] of [[-3.2, 1], [3.2, 1], [0, 1.5]]) { g.fillStyle = C.gold; ell(g, x, 4.3 * (s > 1 ? 1.05 : 1), 0.95 * s, 1.0 * s); } borderTri(g, -W / 2, W / 2, 3.6, 0.3, C.turmeric); });
      P.parts((g) => { g.fillStyle = C.indigo; for (let i = -3; i <= 3; i++) { const x = i * 1.2; g.beginPath(); g.moveTo(x - 0.4, 0); g.lineTo(x - 0.4, 1.6); g.quadraticCurveTo(x, 2.3, x + 0.4, 1.6); g.lineTo(x + 0.4, 0); g.fill(); } });
      P.parts((g) => { dots(g, -W / 2, W / 2, 3.25, 0.09, C.white); for (const [x, s] of [[-3.2, 1], [3.2, 1], [0, 1.5]]) { g.fillStyle = C.vermilion; poly(g, [[x + 0.05, 4.3 + s + 0.7], [x + 0.75, 4.3 + s + 0.5], [x + 0.05, 4.3 + s + 0.3]]); } }, { depth: 0.6 });
      P.glow((g) => { for (let i = -3; i <= 3; i++) { const x = i * 1.2; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(x - 0.3, 0.2); g.lineTo(x - 0.3, 1.5); g.quadraticCurveTo(x, 2.0, x + 0.3, 1.5); g.lineTo(x + 0.3, 0.2); g.fill(); } });
      P.felt(0.3);
    };
    const front = card(pts, paint, { seed, ppu: 40, glow: 0.2 });
    const g = new THREE.Group(); g.add(front);
    const wing = card(pts, paint, { seed: seed + 3, ppu: 30, glow: 0.2 }); wing.scale.setScalar(0.6); wing.position.set(0, 0, -2.2); g.add(wing);
    return g;
  },
  gopuram(seed = 1) {  // Rameswaram: a stepped temple tower, slotted cross
    const draw = (g) => { for (let i = 0; i < 7; i++) { const w = 3.4 - i * 0.42, y = i * 0.9; rect(g, -w / 2, y, w, 0.95); } ell(g, 0, 6.6, 0.7, 0.45); rect(g, -0.06, 6.9, 0.12, 0.6); };
    const pts = fromDrawing(draw, { w: 3.6, h: 7.6, name: 'gopuram' });
    const paint = (P) => {
      P.fill('#e8c48a');
      P.parts((g) => { for (let i = 0; i < 7; i++) { const w = 3.4 - i * 0.42, y = i * 0.9; g.fillStyle = i % 2 ? '#d9a86a' : '#f0d8a8'; rect(g, -w / 2 + 0.08, y + 0.08, w - 0.16, 0.75); } });
      P.parts((g) => { for (let i = 0; i < 7; i++) { const w = 3.4 - i * 0.42, y = i * 0.9; for (let k = -2; k <= 2; k++) { if (Math.abs(k) * 0.55 > w / 2 - 0.3) continue; g.fillStyle = [C.vermilion, C.teal, C.turmeric][(i + k + 6) % 3]; ell(g, k * 0.55, y + 0.45, 0.14, 0.24); } } g.fillStyle = C.gold; ell(g, 0, 6.6, 0.6, 0.38); });
      P.parts((g) => { g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(-0.45, 0); g.lineTo(-0.45, 1.0); g.quadraticCurveTo(0, 1.5, 0.45, 1.0); g.lineTo(0.45, 0); g.fill(); });
      P.glow((g) => { g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-0.35, 0.1); g.lineTo(-0.35, 0.95); g.quadraticCurveTo(0, 1.35, 0.35, 0.95); g.lineTo(0.35, 0.1); g.fill(); });
    };
    return cross(card(pts, paint, { seed, ppu: 48 }), card(pts, paint, { seed: seed + 1, ppu: 48 }));
  },
  lankaTower(seed = 1, h = 6) {   // golden Lanka: tall gilded towers with onion tops
    const draw = (g) => { rect(g, -0.9, 0, 1.8, h - 1.6); ell(g, 0, h - 1.2, 1.1, 0.9); poly(g, [[-0.3, h - 0.6], [0, h + 0.4], [0.3, h - 0.6]]); };
    const pts = fromDrawing(draw, { w: 2.4, h: h + 0.5, name: 'lanka tower' });
    const paint = (P) => {
      P.fill(C.gold);
      P.marks('panel', { color: '#9a6a1a', alpha: 0.4, size: 0.5, units: true, region: { x0: -0.9, x1: 0.9, y0: 0, y1: h - 1.6 } });
      P.parts((g) => { g.fillStyle = '#f2cf6a'; ell(g, 0, h - 1.2, 0.95, 0.75); g.fillStyle = C.vermilion; for (let y = 0.8; y < h - 2; y += 1.1) { rect(g, -0.25, y, 0.5, 0.7); } });
      P.parts((g) => { borderTri(g, -0.9, 0.9, h - 1.65, 0.2, C.maroon); dots(g, -0.9, 0.9, 0.25, 0.06, C.white); }, { depth: 0.6 });
      P.glow((g) => { for (let y = 0.8; y < h - 2; y += 1.1) rect(g, -0.2, y + 0.05, 0.4, 0.6); });
    };
    return cross(card(pts, paint, { seed, ppu: 44, glow: 0.3 }), card(pts, paint, { seed: seed + 1, ppu: 44, glow: 0.3 }));
  },
  sandals(seed = 1) {  // Chitrakoot: Rama's paduka on a little throne
    const pts = fromDrawing((g) => { rect(g, -1.2, 0, 2.4, 1.1); ell(g, 0, 1.2, 1.3, 0.3); rect(g, -1.0, 1.1, 2.0, 1.2); ell(g, 0, 2.35, 1.0, 0.35); }, { w: 2.8, h: 2.8, name: 'throne' });
    return wrap(card(pts, (P) => { P.fill(C.maroon); P.parts((g) => { g.fillStyle = C.gold; ell(g, 0, 1.2, 1.2, 0.24); rect(g, -0.9, 1.2, 1.8, 1.0); }); P.parts((g) => { g.fillStyle = '#7a4a22'; ell(g, -0.35, 1.7, 0.22, 0.42); ell(g, 0.35, 1.7, 0.22, 0.42); g.fillStyle = C.vermilion; circ(g, -0.35, 1.95, 0.06); circ(g, 0.35, 1.95, 0.06); borderTri(g, -1.2, 1.2, 0.0, 0.2, C.turmeric); }); }, { seed }));
  },
  // ---- the big ships of the southern sea ---------------------------------------------------------------------
  ajantaShip(seed = 1) {   // after the Ajanta mural ship: high stem and stern, three oblong sails, steering oars
    const L = 13, H = 2.2;
    const hull = (g) => { g.beginPath(); g.moveTo(-L / 2 - 0.6, H + 1.6); g.quadraticCurveTo(-L / 2 + 0.6, 0.2, 0, 0); g.quadraticCurveTo(L / 2 - 0.6, 0.2, L / 2 + 0.6, H + 2.0); g.lineTo(L / 2 - 0.4, H); g.lineTo(-L / 2 + 0.4, H); g.closePath(); g.fill(); };
    const hullPts = fromDrawing(hull, { w: L + 1.8, h: H + 2.4, name: 'ship hull' });
    const hullPaint = (P) => {
      P.fill('#7a4a28');
      P.parts((g) => { g.fillStyle = C.maroon; rect(g, -L / 2, H - 0.6, L, 0.6); g.fillStyle = C.turmeric; rect(g, -L / 2, 0.7, L, 0.22); });
      P.parts((g) => { borderTri(g, -L / 2 + 0.5, L / 2 - 0.5, H - 0.6, 0.3, C.turmeric); g.fillStyle = C.white; for (let x = -L / 2 + 1.5; x < L / 2 - 1; x += 1.1) { circ(g, x, 1.35, 0.22); } g.fillStyle = C.indigo; for (let x = -L / 2 + 1.5; x < L / 2 - 1; x += 1.1) circ(g, x, 1.35, 0.1); }, { depth: 0.7 });
      P.parts((g) => { g.fillStyle = C.gold; ell(g, L / 2 + 0.35, H + 1.8, 0.4, 0.3); ell(g, -L / 2 - 0.3, H + 1.45, 0.35, 0.28); });
      P.marks('stripe', { color: '#5a321a', alpha: 0.35, size: 0.12, units: true, region: { x0: -L / 2, x1: L / 2, y0: 0, y1: 0.6 } });
    };
    const sail = (w, h, col, i) => card(fromDrawing((g) => { g.beginPath(); g.moveTo(-w / 2, 0.2); g.quadraticCurveTo(0, -0.2, w / 2, 0.2); g.lineTo(w / 2 + 0.15, h); g.quadraticCurveTo(0, h + 0.35, -w / 2 - 0.15, h); g.fill(); rect(g, -0.08, -1.0, 0.16, 1.4); }, { w: w + 0.6, h: h + 1.6, name: 'sail' }).map(([x, y]) => [x, y + 1.0]),
      (P) => { P.fill(col); P.marks('stripe', { color: shade(col, -0.18), alpha: 0.6, size: 0.3, units: true }); P.parts((g) => { g.fillStyle = C.cream; circ(g, 0, 1.0 + h * 0.5, Math.min(w, h) * 0.22); }); P.parts((g) => { g.fillStyle = col; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ell(g, Math.cos(a) * 0.32, 1.0 + h * 0.5 + Math.sin(a) * 0.32, 0.1, 0.18, a + Math.PI / 2); } }, { depth: 0.5 }); },
      { seed: seed + i, ppu: 28, back: 'mirror' });
    const g = new THREE.Group();
    const h1 = card(hullPts, hullPaint, { seed, ppu: 26 }); h1.position.z = 0.9; g.add(h1);
    const h2 = h1.clone(); h2.position.z = -0.9; h2.rotation.y = Math.PI; g.add(h2);
    const deck = card(shape.rect(1.8, L - 1), (P) => { P.fill('#a8743e'); P.marks('stripe', { color: '#7a4a28', alpha: 0.5, size: 0.2, units: true }); }, { seed: seed + 9, ppu: 20, folds: [] });
    deck.rotation.set(-Math.PI / 2, 0, Math.PI / 2); deck.position.set(L / 2 - 0.5, H - 0.25, 0); g.add(deck);
    [[-3.6, 2.6, 3.4, '#e8d6b0'], [0, 3.4, 4.6, C.vermilion], [3.6, 2.6, 3.4, '#e8d6b0']].forEach(([x, w, h, col], i) => { const s = sail(w, h, col, i); s.position.set(x, H - 1.2, 0); s.rotation.y = 0.12; g.add(s); });
    for (const sd of [-1, 1]) { const oar = card(shape.rect(0.25, 3.2), (P) => { P.fill('#6e4426'); }, { seed: seed + 20, ppu: 30, folds: [] }); oar.position.set(-L / 2 + 0.8, 0.2, sd * 1.05); oar.rotation.z = -0.5; g.add(oar); }
    return g;
  },
  peacockBarge(seed = 1) {  // mayurpankhi: a royal barge with a peacock prow and a makara stern
    const L = 10;
    const hull = (g) => { g.beginPath(); g.moveTo(-L / 2, 1.6); g.quadraticCurveTo(-L / 2 + 1, 0, 0, 0); g.quadraticCurveTo(L / 2 - 1, 0, L / 2, 1.4); g.lineTo(-L / 2, 1.6); g.fill(); g.beginPath(); g.moveTo(L / 2 - 0.6, 1.2); g.quadraticCurveTo(L / 2 + 0.6, 2.6, L / 2 + 0.1, 4.0); g.lineTo(L / 2 + 0.7, 4.1); g.quadraticCurveTo(L / 2 + 1.2, 2.4, L / 2 + 0.2, 1.2); g.fill(); circ(g, L / 2 + 0.45, 4.1, 0.42); g.beginPath(); g.moveTo(-L / 2 + 0.4, 1.5); g.quadraticCurveTo(-L / 2 - 1.2, 2.2, -L / 2 - 0.6, 3.4); g.lineTo(-L / 2 - 0.1, 3.0); g.quadraticCurveTo(-L / 2 - 0.4, 2.2, -L / 2 + 0.6, 1.4); g.fill(); };
    const pts = fromDrawing(hull, { w: L + 3.4, h: 4.8, name: 'barge' });
    const paint = (P) => {
      P.fill('#2f6f6a');
      P.parts((g) => { g.fillStyle = '#2a58a8'; g.beginPath(); g.moveTo(L / 2 - 0.6, 1.2); g.quadraticCurveTo(L / 2 + 0.6, 2.6, L / 2 + 0.1, 4.0); g.lineTo(L / 2 + 0.7, 4.1); g.quadraticCurveTo(L / 2 + 1.2, 2.4, L / 2 + 0.2, 1.2); g.fill(); circ(g, L / 2 + 0.45, 4.1, 0.36); });
      P.parts((g) => { for (let x = -L / 2 + 0.8; x < L / 2 - 0.5; x += 0.55) { g.fillStyle = C.gold; ell(g, x, 0.9, 0.2, 0.42); } }, { depth: 0.7 });
      P.parts((g) => { for (let x = -L / 2 + 0.8; x < L / 2 - 0.5; x += 0.55) { g.fillStyle = C.indigo; circ(g, x, 1.0, 0.09); } g.fillStyle = C.gold; poly(g, [[L / 2 + 0.75, 4.3], [L / 2 + 0.55, 4.9], [L / 2 + 0.4, 4.4]]); g.fillStyle = C.ink; circ(g, L / 2 + 0.6, 4.15, 0.06); g.fillStyle = C.vermilion; circ(g, -L / 2 - 0.5, 3.2, 0.2); });
    };
    const g = new THREE.Group();
    const a = card(pts, paint, { seed, ppu: 30 }); a.position.z = 0.8; g.add(a);
    const b = a.clone(); b.position.z = -0.8; b.rotation.y = Math.PI; g.add(b);
    // a canopy pavilion amidships
    const canopyPts = fromDrawing((g2) => { for (const x of [-1.4, 1.4]) rect(g2, x - 0.08, 0, 0.16, 1.8); ell(g2, 0, 2.0, 1.8, 0.7); rect(g2, -1.8, 1.7, 3.6, 0.3); }, { w: 3.8, h: 2.8, name: 'canopy' });
    const canopy = card(canopyPts, (P) => { P.fill(C.vermilion); P.parts((g2) => { g2.fillStyle = C.gold; ell(g2, 0, 2.0, 1.6, 0.55); borderTri(g2, -1.8, 1.8, 1.7, 0.25, C.turmeric); }); }, { seed: seed + 5, ppu: 30 });
    const can = cross(canopy, canopy.clone()); can.position.set(-0.6, 1.3, 0); g.add(can);
    return g;
  },
};

// Mithila: Shiva's great bow, broken in two, on a garlanded stand
LANDMARKS.bow = function (seed = 1) {
  const draw = (g) => { rect(g, -2.2, 0, 4.4, 0.5); rect(g, -0.15, 0.5, 0.3, 1.2); g.lineWidth = 0.32; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 0.25, 1.75); g.quadraticCurveTo(sd * 1.4, 2.6, sd * 2.1, 1.9); g.stroke(); } };
  const pts = fromDrawing(draw, { w: 5.2, h: 3.0, name: 'bow' });
  return wrap(card(pts, (P) => { P.fill(C.maroon); P.parts((g) => { g.fillStyle = C.gold; rect(g, -2.1, 0.08, 4.2, 0.34); g.strokeStyle = '#7a4a22'; g.lineWidth = 0.24; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 0.25, 1.75); g.quadraticCurveTo(sd * 1.4, 2.6, sd * 2.1, 1.9); g.stroke(); } }); P.parts((g) => { borderTri(g, -2.1, 2.1, 0.42, 0.16, C.vermilion); g.fillStyle = C.saffron; for (let x = -1.8; x <= 1.8; x += 0.3) circ(g, x, 0.22, 0.1); g.fillStyle = C.turmeric; for (const sd of [-1, 1]) circ(g, sd * 2.1, 1.9, 0.14); }, { depth: 0.6 }); }, { seed, ppu: 60 }));
};
// Jatayu: the old vulture king, wings spread
LANDMARKS.jatayu = function (seed = 1) {
  const draw = (g) => { ell(g, 0, 1.4, 0.7, 0.5); circ(g, 0.65, 2.0, 0.32); poly(g, [[0.9, 2.0], [1.35, 1.85], [0.9, 1.85]]); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 1.6); g.quadraticCurveTo(sd * 1.6, 2.9, sd * 3.0, 2.4); g.lineTo(sd * 2.4, 1.9); g.lineTo(sd * 2.6, 1.5); g.lineTo(sd * 1.9, 1.3); g.lineTo(sd * 1.9, 1.0); g.quadraticCurveTo(sd * 0.9, 1.0, 0, 1.2); g.fill(); } rect(g, -0.25, 0, 0.12, 1.1); rect(g, 0.12, 0, 0.12, 1.1); poly(g, [[-0.6, 1.1], [-1.2, 0.7], [-0.5, 0.95]]); };
  const pts = fromDrawing(draw, { w: 6.6, h: 3.3, name: 'jatayu' });
  return wrap(card(pts, (P) => {
    P.fill('#6a4a32');
    P.parts((g) => { for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#8a6040' : '#4a3020'; ell(g, sd * (1.0 + k * 0.42), 1.55 + k * 0.12, 0.28, 0.6, sd * 0.5); } g.fillStyle = '#f2e6cc'; circ(g, 0.65, 2.0, 0.28); ell(g, 0.1, 1.5, 0.35, 0.28); });
    P.parts((g) => { g.fillStyle = C.turmeric; poly(g, [[0.9, 2.0], [1.3, 1.88], [0.9, 1.86]]); g.fillStyle = C.ink; circ(g, 0.72, 2.06, 0.05); g.fillStyle = C.gold; poly(g, [[0.5, 2.25], [0.65, 2.5], [0.8, 2.25]]); dots(g, -0.6, 0.7, 1.15, 0.05, C.vermilion); }, { depth: 0.6 });
  }, { seed, ppu: 50 }));
};

// Lanka: a ten-headed effigy, as Dussehra builds it (it rises, then falls)
LANDMARKS.ravana = function (seed = 1) {
  const draw = (g) => { poly(g, [[-1.3, 0], [1.3, 0], [1.0, 3.6], [-1.0, 3.6]]); rect(g, -1.9, 2.4, 3.8, 0.7); for (let i = -4; i <= 5; i++) circ(g, (i - 0.5) * 0.62, 4.25, 0.36); rect(g, -3.1, 3.9, 6.2, 0.6); poly(g, [[-0.3, 4.6], [0, 5.4], [0.3, 4.6]]); };
  const pts = fromDrawing(draw, { w: 7.0, h: 5.6, name: 'ravana' });
  return wrap(card(pts, (P) => {
    P.fill('#2f5a3a');
    P.parts((g) => { g.fillStyle = C.vermilion; poly(g, [[-1.1, 0.1], [1.1, 0.1], [0.9, 2.4], [-0.9, 2.4]]); g.fillStyle = C.gold; rect(g, -3.0, 3.95, 6.0, 0.5); for (let i = -4; i <= 5; i++) { g.fillStyle = '#e9b98c'; circ(g, (i - 0.5) * 0.62, 4.25, 0.3); } });
    P.parts((g) => { for (let i = -4; i <= 5; i++) { const x = (i - 0.5) * 0.62; g.fillStyle = C.ink; circ(g, x - 0.1, 4.3, 0.045); circ(g, x + 0.1, 4.3, 0.045); rect(g, x - 0.12, 4.08, 0.24, 0.04); g.fillStyle = C.gold; poly(g, [[x - 0.2, 4.5], [x, 4.75], [x + 0.2, 4.5]]); } borderTri(g, -1.1, 1.1, 0.1, 0.25, C.turmeric); dots(g, -1.8, 1.8, 2.75, 0.08, C.turmeric); }, { depth: 0.6 });
  }, { seed, ppu: 50 }));
};

// the Pushpaka vimana: a flying pavilion on a swan-prowed deck (two hull cards, a domed pavilion cross)
LANDMARKS.pushpaka = function (seed = 1) {
  const L = 6.5;
  const hullPts = fromDrawing((g) => { g.beginPath(); g.moveTo(-L / 2, 0.9); g.quadraticCurveTo(-L / 2 + 0.6, 0, 0, 0); g.quadraticCurveTo(L / 2 - 0.8, 0, L / 2 - 0.3, 0.9); g.closePath(); g.fill(); g.beginPath(); g.moveTo(L / 2 - 0.9, 0.6); g.quadraticCurveTo(L / 2 + 0.3, 1.2, L / 2 - 0.1, 2.3); g.lineTo(L / 2 + 0.35, 2.4); g.quadraticCurveTo(L / 2 + 0.8, 1.1, L / 2 - 0.4, 0.5); g.fill(); circ(g, L / 2 + 0.15, 2.45, 0.32); g.beginPath(); g.moveTo(-L / 2 + 0.2, 0.8); g.quadraticCurveTo(-L / 2 - 0.9, 1.5, -L / 2 - 0.6, 2.2); g.lineTo(-L / 2 + 0.3, 1.0); g.fill(); }, { w: L + 2.6, h: 3.0, name: 'pushpaka hull' });
  const hullPaint = (P) => { P.fill(C.gold); P.parts((g) => { g.fillStyle = C.vermilion; rect(g, -L / 2, 0.45, L, 0.4); g.fillStyle = C.white; g.beginPath(); g.moveTo(L / 2 - 0.9, 0.6); g.quadraticCurveTo(L / 2 + 0.3, 1.2, L / 2 - 0.1, 2.3); g.lineTo(L / 2 + 0.35, 2.4); g.quadraticCurveTo(L / 2 + 0.8, 1.1, L / 2 - 0.4, 0.5); g.fill(); circ(g, L / 2 + 0.15, 2.45, 0.28); }); P.parts((g) => { borderTri(g, -L / 2 + 0.4, L / 2 - 0.4, 0.45, 0.2, C.turmeric); g.fillStyle = C.ink; circ(g, L / 2 + 0.25, 2.5, 0.05); g.fillStyle = C.saffron; poly(g, [[L / 2 + 0.42, 2.45], [L / 2 + 0.75, 2.35], [L / 2 + 0.42, 2.32]]); dots(g, -L / 2 + 0.6, L / 2 - 0.6, 0.22, 0.06, C.white); }, { depth: 0.6 }); P.glow((g) => { g.globalAlpha = 0.25; rect(g, -L / 2, 0, L, 0.9); }); };
  const g = new THREE.Group();
  const a = card(hullPts, hullPaint, { seed, ppu: 50, glow: 0.6, glowColor: '#ffcf6a', folds: [] }); a.position.z = 0.9; g.add(a);
  const b = a.clone(); b.position.z = -0.9; b.rotation.y = Math.PI; g.add(b);
  const deck = card(shape.rect(1.8, L - 0.6), (P) => { P.fill('#c8902e'); P.marks('stripe', { color: '#9a6a1a', alpha: 0.5, size: 0.2, units: true }); }, { seed: seed + 4, ppu: 30, folds: [] });
  deck.rotation.set(-Math.PI / 2, 0, Math.PI / 2); deck.position.set(L / 2 - 0.4, 0.75, 0); g.add(deck);
  const pav = fromDrawing((g2) => { for (const x of [-1.0, 1.0]) rect(g2, x - 0.1, 0, 0.2, 1.4); ell(g2, 0, 1.75, 1.3, 0.55); ell(g2, 0, 2.4, 0.8, 0.8); poly(g2, [[-0.12, 3.0], [0, 3.6], [0.12, 3.0]]); }, { w: 2.9, h: 3.8, name: 'pavilion' });
  const pavPaint = (P) => { P.fill(C.vermilion); P.parts((g2) => { g2.fillStyle = C.gold; ell(g2, 0, 2.4, 0.7, 0.7); ell(g2, 0, 1.75, 1.15, 0.4); }); P.parts((g2) => { g2.fillStyle = C.vermilion; for (let k = 0; k < 6; k++) { const a2 = k / 6 * Math.PI * 2; circ(g2, Math.cos(a2) * 0.35, 2.4 + Math.sin(a2) * 0.35, 0.09); } borderTri(g2, -1.2, 1.2, 1.55, 0.2, C.turmeric); }, { depth: 0.6 }); };
  const p1 = card(pav, pavPaint, { seed: seed + 6, ppu: 50 }), pv = cross(p1, p1.clone()); pv.position.set(-0.6, 0.8, 0); g.add(pv);
  return g;
};

// a paper bird: a flat body and two wings that flap about the body's long axis (seen from above)
export function bird(seed = 1) {
  const body = card(fromDrawing((g) => { ell(g, 0, 0.5, 0.12, 0.5); circ(g, 0, 1.0, 0.11); poly(g, [[-0.12, 0.05], [0, -0.05], [0.12, 0.05], [0, 0.2]]); }, { w: 0.5, h: 1.3, name: 'bird' }), (P) => { P.fill(C.white); P.parts((g) => { g.fillStyle = C.saffron; poly(g, [[-0.04, 1.08], [0, 1.22], [0.04, 1.08]]); }); }, { seed, ppu: 120, folds: [] });
  const wingPts = [[0, 0], [1.1, 0.2], [0.9, 0.55], [0, 0.6]];
  const wingPaint = (P) => { P.fill('#f3ead6'); P.parts((g) => { g.fillStyle = C.indigo; poly(g, [[0.7, 0.25], [1.1, 0.2], [0.9, 0.55]]); }); };
  const wR = card(wingPts, wingPaint, { seed: seed + 1, ppu: 100, folds: [] }), wL = card(wingPts.map(([x, y]) => [-x, y]), wingPaint, { seed: seed + 2, ppu: 100, folds: [] });
  const g = new THREE.Group(), lay = new THREE.Group(); lay.rotation.x = -Math.PI / 2; g.add(lay);
  lay.add(body);
  const pR = new THREE.Group(), pL = new THREE.Group(); pR.position.y = 0.35; pL.position.y = 0.35; pR.add(wR); pL.add(wL); lay.add(pR, pL);
  g.userData.flap = (a) => { pR.rotation.y = -a; pL.rotation.y = a; };
  return g;
}

// =================================================================================================================
// FIGURES (folk-print puppets; one card each, they turn to face the camera)
// =================================================================================================================
export const FIGURES = {
  rama: { skin: '#3d6fb4', cloth: '#e8b22e', sash: C.vermilion, crown: C.gold, bow: true },
  sita: { skin: '#e9b98c', cloth: '#c8302a', sash: C.turmeric, crown: '#2a1a10', sari: true },
  lakshmana: { skin: '#e2b07c', cloth: '#3f8a5a', sash: C.turmeric, crown: C.gold, bow: true },
  hanuman: { skin: '#e07a2a', cloth: C.vermilion, sash: C.gold, crown: C.gold, mace: true, tail: true },
  shabari: { skin: '#b98a5e', cloth: '#efe4cc', sash: '#a8743e', crown: null, sari: true },
  guha: { skin: '#8a5a3a', cloth: C.teal, sash: C.turmeric, crown: null },
  sitaCaptive: { skin: '#e9b98c', cloth: '#c8302a', sash: C.turmeric, crown: '#2a1a10', sari: true },
  dasharatha: { skin: '#e2b07c', cloth: C.turmeric, sash: C.maroon, crown: C.gold, beard: '#f3efe6', staff: true },
  kaikeyi: { skin: '#e9b98c', cloth: '#2f8a5a', sash: C.gold, crown: C.gold, sari: true },
  manthara: { skin: '#c99a6a', cloth: '#7a5a3a', sash: '#a8743e', crown: null, sari: true, hunch: true },
  janaka: { skin: '#e2b07c', cloth: '#f3efe6', sash: C.vermilion, crown: C.gold, beard: '#f3efe6' },
  vishwamitra: { skin: '#d9a878', cloth: C.saffron, sash: '#c8402a', crown: null, beard: '#f3efe6', staff: true, topknot: true },
  parashurama: { skin: '#c98a5a', cloth: C.saffron, sash: C.maroon, crown: null, beard: '#3a2a20', axe: true, topknot: true },
  bharata: { skin: '#4a6fa0', cloth: C.maroon, sash: C.turmeric, crown: C.gold, sandals: true },
  shurpanakha: { skin: '#7a9a4a', cloth: '#8a2c6a', sash: C.turmeric, crown: '#2a1a10', sari: true, wild: true },
  ravana: { skin: '#5a6a3a', cloth: C.vermilion, sash: C.gold, crown: C.gold, heads: 10, sword: true, beard: '#2a1a10' },
  sugriva: { skin: '#c07a3a', cloth: C.turmeric, sash: C.vermilion, crown: C.gold, tail: true },
  jambavan: { skin: '#3a2a22', cloth: '#4f7a3a', sash: C.turmeric, crown: null, ears: true, staff: true },
  vibhishana: { skin: '#6a7a9a', cloth: '#f3efe6', sash: C.indigo, crown: C.gold },
  kumbhakarna: { skin: '#5a6a3a', cloth: '#3f6b34', sash: C.gold, crown: C.gold, mace: true, beard: '#2a1a10' },
  indrajit: { skin: '#5a6a3a', cloth: C.indigo, sash: C.gold, crown: C.gold, bow: true },
  nala: { skin: '#b07a40', cloth: C.teal, sash: C.turmeric, crown: null, tail: true, stone: true },
  kausalya: { skin: '#e2b07c', cloth: '#f3efe6', sash: C.gold, crown: C.gold, sari: true },
  shatrughna: { skin: '#d9a878', cloth: C.teal, sash: C.vermilion, crown: C.gold, bow: true },
  bharadwaja: { skin: '#d0a070', cloth: C.saffron, sash: C.maroon, crown: null, beard: '#f3efe6', staff: true, topknot: true },
  agastya: { skin: '#c4925f', cloth: '#e8b22e', sash: C.vermilion, crown: null, beard: '#f3efe6', staff: true, topknot: true },
  angada: { skin: '#d08a40', cloth: '#3f8a5a', sash: C.gold, crown: C.gold, tail: true, mace: true },
  mandodari: { skin: '#e0b48a', cloth: C.indigo, sash: C.gold, crown: C.gold, sari: true },
  vali: { skin: '#9a5a2a', cloth: C.maroon, sash: C.gold, crown: C.gold, tail: true, mace: true, beard: '#5a3a1a' },   // Sugriva's elder brother: darker, bearded, a king's mace
};
export function figure(id, seed = 1) {
  const F = FIGURES[id], H = 2.5;
  const headXs = F.heads ? Array.from({ length: F.heads }, (_, i) => (i - (F.heads - 1) / 2) * 0.36) : [0];
  const draw = (g) => {
    if (F.heads) for (const x of headXs) { circ(g, x, 1.98 - Math.abs(x) * 0.08, 0.22); if (F.crown) poly(g, [[x - 0.16, 2.12 - Math.abs(x) * 0.08], [x, 2.5 - Math.abs(x) * 0.08], [x + 0.16, 2.12 - Math.abs(x) * 0.08]]); }
    if (F.beard) poly(g, [[-0.2, 1.92], [0.2, 1.92], [0, 1.42]]);
    if (F.staff || F.axe) rect(g, 0.52, 0, 0.09, 2.55);
    if (F.axe) { g.beginPath(); g.moveTo(0.6, 2.5); g.quadraticCurveTo(1.05, 2.4, 0.95, 2.0); g.lineTo(0.6, 2.15); g.fill(); }
    if (F.sword) { g.save(); g.translate(0.45, 1.2); g.rotate(-0.5); rect(g, -0.05, 0, 0.1, 1.2); g.restore(); }
    if (F.hunch) circ(g, -0.28, 1.62, 0.28);
    if (F.ears) { circ(g, -0.22, 2.2, 0.1); circ(g, 0.22, 2.2, 0.1); }
    if (F.topknot) circ(g, 0, 2.3, 0.13);
    if (F.wild) for (const a of [-0.9, -0.4, 0.4, 0.9]) { g.save(); g.translate(0, 2.05); g.rotate(a); rect(g, -0.05, 0.1, 0.1, 0.42); g.restore(); }
    if (F.stone) circ(g, 0.62, 1.2, 0.24);
    if (F.sandals) { ell(g, -0.62, 1.35, 0.12, 0.3); ell(g, -0.84, 1.35, 0.12, 0.3); }
    if (F.sari) { g.beginPath(); g.moveTo(-0.45, 0); g.lineTo(0.45, 0); g.lineTo(0.3, 1.3); g.lineTo(-0.3, 1.3); g.fill(); }
    else { rect(g, -0.28, 0, 0.2, 1.0); rect(g, 0.08, 0, 0.2, 1.0); poly(g, [[-0.38, 0.55], [0.38, 0.55], [0.3, 1.1], [-0.3, 1.1]]); }
    poly(g, [[-0.32, 1.0], [0.32, 1.0], [0.36, 1.75], [-0.36, 1.75]]);
    circ(g, 0, 1.98, 0.27);
    if (F.crown) poly(g, [[-0.22, 2.12], [0, 2.62], [0.22, 2.12]]);
    rect(g, 0.32, 1.15, 0.14, 0.6); rect(g, -0.46, 1.15, 0.14, 0.6);
    if (F.bow) { g.lineWidth = 0.1; g.beginPath(); g.arc(-0.62, 1.4, 0.75, -1.2, 1.2); g.stroke(); }
    if (F.mace) { rect(g, 0.42, 1.0, 0.1, 1.2); circ(g, 0.47, 2.25, 0.24); }
    if (F.tail) { g.lineWidth = 0.12; g.beginPath(); g.moveTo(-0.2, 0.9); g.quadraticCurveTo(-1.0, 0.6, -0.9, 1.7); g.stroke(); }
  };
  const pts = fromDrawing(draw, { w: F.heads ? 4.2 : 2.6, h: 2.9, name: id });
  return wrap(card(pts, (P) => {
    P.fill(F.skin);
    P.parts((g) => {
      g.fillStyle = F.cloth;
      if (F.sari) { g.beginPath(); g.moveTo(-0.45, 0); g.lineTo(0.45, 0); g.lineTo(0.3, 1.3); g.lineTo(-0.3, 1.3); g.fill(); poly(g, [[-0.32, 1.0], [0.32, 1.0], [0.36, 1.75], [-0.1, 1.75]]); }
      else { poly(g, [[-0.38, 0.55], [0.38, 0.55], [0.3, 1.1], [-0.3, 1.1]]); }
      if (F.crown) { g.fillStyle = F.crown; poly(g, [[-0.22, 2.12], [0, 2.62], [0.22, 2.12]]); }
      if (F.bow) { g.strokeStyle = '#7a4a22'; g.lineWidth = 0.09; g.beginPath(); g.arc(-0.62, 1.4, 0.75, -1.2, 1.2); g.stroke(); }
      if (F.mace) { g.fillStyle = '#7a4a22'; rect(g, 0.42, 1.0, 0.1, 1.2); g.fillStyle = C.gold; circ(g, 0.47, 2.25, 0.22); }
      if (F.tail) { g.strokeStyle = F.skin; }
      if (F.staff || F.axe) { g.fillStyle = '#7a4a22'; rect(g, 0.52, 0, 0.09, 2.55); }
      if (F.axe) { g.fillStyle = '#c8ccd0'; g.beginPath(); g.moveTo(0.6, 2.5); g.quadraticCurveTo(1.05, 2.4, 0.95, 2.0); g.lineTo(0.6, 2.15); g.fill(); }
      if (F.sword) { g.save(); g.translate(0.45, 1.2); g.rotate(-0.5); g.fillStyle = '#d8dce0'; rect(g, -0.04, 0.2, 0.08, 1.0); g.fillStyle = C.gold; rect(g, -0.1, 0.15, 0.2, 0.08); g.restore(); }
      if (F.hunch) { g.fillStyle = F.cloth; circ(g, -0.28, 1.62, 0.26); }
      if (F.stone) { g.fillStyle = '#b8a284'; circ(g, 0.62, 1.2, 0.22); }
      if (F.sandals) { g.fillStyle = '#7a4a22'; ell(g, -0.62, 1.35, 0.1, 0.27); ell(g, -0.84, 1.35, 0.1, 0.27); }
      if (F.wild) { g.fillStyle = '#2a1a10'; for (const a of [-0.9, -0.4, 0.4, 0.9]) { g.save(); g.translate(0, 2.05); g.rotate(a); rect(g, -0.045, 0.1, 0.09, 0.4); g.restore(); } }
      if (F.heads) for (const x of headXs) { if (!x) continue; const y = 1.98 - Math.abs(x) * 0.08; g.fillStyle = F.skin; circ(g, x, y, 0.2); if (F.crown) { g.fillStyle = F.crown; poly(g, [[x - 0.15, y + 0.13], [x, y + 0.5], [x + 0.15, y + 0.13]]); } }
    });
    P.parts((g) => {
      g.fillStyle = F.sash; poly(g, [[-0.32, 1.0], [0.32, 1.65], [0.32, 1.75], [-0.32, 1.12]]);
      borderTri(g, -0.36, 0.36, 0.55, 0.1, F.sash);
      g.fillStyle = C.white; circ(g, -0.1, 2.0, 0.06); circ(g, 0.1, 2.0, 0.06); g.fillStyle = C.ink; circ(g, -0.09, 2.0, 0.035); circ(g, 0.11, 2.0, 0.035);
      g.fillStyle = C.vermilion; rect(g, -0.02, 2.1, 0.04, 0.1);
      g.fillStyle = '#2a1a10'; if (!F.sari) { g.beginPath(); g.arc(0, 2.04, 0.27, 0.1, Math.PI - 0.1); g.fill(); } else { g.beginPath(); g.arc(0, 2.02, 0.29, 0.0, Math.PI); g.fill(); rect(g, -0.32, 1.45, 0.14, 0.6); }
      if (F.crown) { g.fillStyle = C.vermilion; circ(g, 0, 2.3, 0.05); }
      if (F.beard) { g.fillStyle = F.beard; poly(g, [[-0.19, 1.9], [0.19, 1.9], [0, 1.44]]); }
      if (F.topknot) { g.fillStyle = '#2a1a10'; circ(g, 0, 2.3, 0.12); }
      if (F.ears) { g.fillStyle = F.skin; circ(g, -0.22, 2.2, 0.09); circ(g, 0.22, 2.2, 0.09); }
      if (F.heads) for (const x of headXs) { if (!x) continue; const y = 1.98 - Math.abs(x) * 0.08; g.fillStyle = C.white; circ(g, x - 0.07, y + 0.02, 0.045); circ(g, x + 0.07, y + 0.02, 0.045); g.fillStyle = C.ink; circ(g, x - 0.06, y + 0.02, 0.025); circ(g, x + 0.08, y + 0.02, 0.025); g.fillStyle = '#2a1a10'; rect(g, x - 0.1, y - 0.12, 0.2, 0.04); }
    }, { depth: 0.6 });
  }, { seed, ppu: 110, contact: { amount: 0.08, height: 0.2 } }));
}

// the cutting tools, for the scene pop-ups (tableau.js)
export const cut = { card, ell, poly, rect, circ, borderTri, dots, wrap };
