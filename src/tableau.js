// Setu / tableau.js: every scene of the story shows its moment as a pop-up page. Behind the travellers, on a small
// paper plinth, four layers rise one after another the way a pop-up book's page opens: a painted arch (the sky of the
// moment: sun, moon, fire, waves, palace, forest, mountains, lotus or rays), a cut silhouette band, the people and
// props of the scene (posed, and moving: the bow snaps, fire flickers, the boat bobs, Ravana falls), and a cut paper
// frame in front. Prints are cut once and cached; the people are clones of the world's own figures.
import * as THREE from 'three';
import { fromDrawing, mix, shade } from '../lib/paperkit-2d.js';
import { hinge } from '../lib/paperkit-3d.js';
import { C, cut } from './pieces.js';
import { RASAS } from './world.js';
const { card, ell, poly, rect, circ, borderTri, dots } = cut;

// ---- the scenes ----------------------------------------------------------------------------------------------------
// bg: the arch's motif; mid: the silhouette band; front: the frame; sky: override the rasa's colour.
// cast: [what, x, opts]: what is a figure id, a prop below, or '@proto' (a world piece). opts: s scale, z depth,
// y lift, face -1 (turn to the left), lean (radians), lie (lying down), kneel, anim, ph (phase), hold (lifted by)
export const TABLEAUX = {
  'mithila-0': { bg: 'sun', mid: 'palace', front: 'flowers', cast: [['dasharatha', -2.2, { anim: 'sway' }], ['kausalya', 0.2, { anim: 'sway', ph: 1 }], ['rama', -0.9, { s: 0.55, z: 0.9, anim: 'hop' }], ['lakshmana', 0.9, { s: 0.5, z: 0.9, anim: 'hop', ph: 0.7 }], ['bharata', 1.9, { s: 0.5, z: 0.9, anim: 'hop', ph: 1.4 }], ['shatrughna', 2.8, { s: 0.48, z: 0.9, anim: 'hop', ph: 2 }], ['sparkle', -0.4, { y: 3.4, s: 0.8, anim: 'spin' }]] },
  'mithila-1': { bg: 'forest', mid: 'trees', front: 'grass', cast: [['vishwamitra', -3, {}], ['fire', -1.4, { s: 0.9, anim: 'flicker' }], ['rama', 0.6, { anim: 'aim' }], ['arrow', 2.2, { y: 1.9, anim: 'shoot' }], ['lakshmana', -0.2, { z: -0.5, s: 0.9 }], ['sparkle', 3.6, { y: 1.6, s: 0.9, anim: 'spin' }]] },
  'mithila-2': { bg: 'palace', mid: 'towers', front: 'flowers', cast: [['janaka', -3.3, { anim: 'sway' }], ['rama', -0.9, {}], ['bowL', -0.9, { y: 2.2, z: 0.4, anim: 'snapL' }], ['bowR', -0.9, { y: 2.2, z: 0.4, anim: 'snapR' }], ['sita', 1.5, { face: -1 }], ['garland', 0.6, { y: 1.7, z: 0.5, anim: 'pulse' }], ['sparkle', -0.9, { y: 3.6, s: 0.9, anim: 'spin' }]] },
  'mithila-3': { bg: 'mountains', sky: '#e8a05a', mid: 'hills', front: 'grass', cast: [['parashurama', 2.1, { face: -1, s: 1.1, anim: 'bowdown' }], ['rama', -1, { anim: 'pulse' }], ['sita', -2.6, { s: 0.9 }], ['sparkle', 0.5, { y: 3, s: 0.7, anim: 'spin' }]] },
  'ayodhya-0': { bg: 'moon', mid: 'palace', front: 'flowers', cast: [['throne', -2.6, { s: 0.75, z: -0.5 }], ['dasharatha', -2.4, { z: 0.3, anim: 'sway', lean: 0.22 }], ['kaikeyi', 0.4, { face: -1, anim: 'pulse' }], ['manthara', 1.8, { face: -1, s: 0.85, lean: -0.2, anim: 'sway', ph: 2 }]] },
  'ayodhya-1': { bg: 'palace', sky: '#e7c27a', mid: 'trees', front: 'grass', cast: [['rama', -0.4, { face: -1, anim: 'walk' }], ['sita', 0.6, { face: -1, anim: 'walk', ph: 0.4 }], ['lakshmana', 1.6, { face: -1, anim: 'walk', ph: 0.8 }], ['kausalya', 3.4, { s: 0.85, z: -0.5, anim: 'sway' }], ['shatrughna', 4.4, { s: 0.8, z: -0.6, anim: 'sway', ph: 1 }]] },
  'ganga-0': { bg: 'waves', sky: '#bfe0d8', mid: 'waves', front: 'waves', cast: [['@boat', 0, { s: 1.5, anim: 'bob' }], ['rama', -0.9, { y: 0.55, s: 0.8, anim: 'bob' }], ['sita', 0.1, { y: 0.55, s: 0.75, anim: 'bob' }], ['lakshmana', 1.0, { y: 0.55, s: 0.75, anim: 'bob' }], ['guha', 2.5, { y: 0.4, s: 0.8, face: -1, anim: 'bob' }]] },
  'prayag-0': { bg: 'rays', mid: 'waves', front: 'lotus', cast: [['bharadwaja', -2.6, { anim: 'sway' }], ['fire', -1.1, { s: 0.7, anim: 'flicker' }], ['rama', 0.6, { face: -1 }], ['sita', 1.6, { face: -1 }], ['lakshmana', 2.6, { face: -1 }]] },
  'chitrakoot-0': { bg: 'mountains', mid: 'hills', front: 'grass', cast: [['diya', -3.2, { s: 1.6, anim: 'flicker' }], ['rama', -1.2, { anim: 'pulse' }], ['bharata', 1.2, { face: -1, kneel: true }], ['kausalya', 2.8, { face: -1, s: 0.9, anim: 'sway' }]] },
  'chitrakoot-1': { bg: 'palace', sky: '#d7b46a', mid: 'trees', front: 'flowers', cast: [['rama', -2.4, {}], ['bharata', 0.4, { face: -1 }], ['@sandals', 0.6, { y: 2.6, s: 0.45, anim: 'rise' }], ['throne', 2.8, { s: 1.1 }], ['sparkle', 2.8, { y: 2.6, s: 0.6, anim: 'spin' }]] },
  'agastya-0': { bg: 'rays', sky: '#ffd27a', mid: 'trees', front: 'grass', cast: [['agastya', -2, { anim: 'sway' }], ['divineBow', 0, { y: 1.6, anim: 'rise' }], ['rama', 2, { face: -1 }], ['lakshmana', 3, { face: -1, s: 0.9, z: -0.4 }]] },
  'panchavati-0': { bg: 'forest', mid: 'trees', front: 'reeds', cast: [['@hut', -4, { s: 0.8, z: -0.6 }], ['sita', -1.7, { s: 0.9, z: 0.3 }], ['rama', -0.3, {}], ['lakshmana', 1.1, { anim: 'aim' }], ['shurpanakha', 2.8, { face: -1, anim: 'recoil' }]] },
  'panchavati-1': { bg: 'moon', mid: 'trees', front: 'grass', cast: [['@goldenDeer', -3.2, { s: 1, anim: 'leap' }], ['rama', -1.4, { face: -1, anim: 'walk' }], ['@pushpaka', 2, { s: 0.42, anim: 'fly' }], ['ravana', 1.6, { s: 0.62, anim: 'fly', y: 0.6 }], ['sita', 2.6, { s: 0.55, anim: 'fly', y: 0.6 }]] },
  'jatayu-0': { bg: 'sun', sky: '#e7865a', mid: 'mountains', front: 'rocks', cast: [['@jatayu', -0.4, { s: 0.75, y: 1.2, anim: 'sink' }], ['@pushpaka', 3, { s: 0.35, anim: 'away' }], ['rama', -3.2, { kneel: true }], ['lakshmana', -2.2, { kneel: true, s: 0.9 }]] },
  'pampa-0': { bg: 'lotus', sky: '#a9d6c8', mid: 'waves', front: 'lotus', cast: [['kabandha', 1.6, { anim: 'rise' }], ['sparkle', 1.6, { y: 3.4, anim: 'spin' }], ['rama', -1.6, {}], ['lakshmana', -2.6, { s: 0.9 }]] },
  'pampa-1': { bg: 'forest', sky: '#f0c07a', mid: 'trees', front: 'flowers', cast: [['shabari', 1.6, { face: -1, anim: 'sway' }], ['berries', 0.5, { y: 1.3, z: 0.4, s: 0.8, anim: 'pulse' }], ['rama', -0.7, { kneel: true }], ['lakshmana', -2, {}]] },
  'rishyamukha-0': { bg: 'mountains', mid: 'rocks', front: 'rocks', cast: [['sugriva', -3.2, { y: 1.2, anim: 'sway' }], ['hanuman', -0.6, { anim: 'walk' }], ['rama', 1.8, { face: -1 }], ['lakshmana', 2.9, { face: -1, s: 0.9 }]] },
  'kishkindha-0': { bg: 'sun', mid: 'rocks', front: 'rocks', cast: [['rama', -1.8, {}], ['fire', 0, { s: 0.9, anim: 'flicker' }], ['sugriva', 1.8, { face: -1 }], ['hanuman', -3.4, { kneel: true }], ['lakshmana', 3.4, { face: -1, s: 0.9 }]] },
  'kishkindha-1': { bg: 'mountains', sky: '#e09a5a', mid: 'rocks', front: 'grass', cast: [['rama', -3.4, { anim: 'aim' }], ['arrow', -1.6, { y: 1.9, anim: 'shoot' }], ['vali', 0.6, { s: 1.15, face: -1, anim: 'fall', ph: 1.4 }], ['sugriva', 2.8, { face: -1 }], ['crown', 2.8, { y: 3.4, s: 0.7, anim: 'rise' }]] },
  'kishkindha-2': { bg: 'waves', sky: '#9fc7d6', mid: 'rocks', front: 'rocks', cast: [['@jatayu', 2.4, { s: 0.6, y: 1.2, anim: 'sway' }], ['hanuman', -0.8, {}], ['angada', -2, { s: 0.9 }], ['jambavan', -3.2, { s: 0.9 }], ['@monkey', 0.6, { s: 1, anim: 'hop' }], ['sparkle', 4, { y: 4, s: 0.5, anim: 'spin' }]] },
  'rameswaram-0': { bg: 'moon', sky: '#5a6aa8', mid: 'waves', front: 'waves', cast: [['hanuman', -2, { s: 1.1, anim: 'bigleap' }], ['@ashoka', 2.6, { s: 0.7, z: -0.6 }], ['sitaCaptive', 2.2, { face: -1, s: 0.9 }], ['ring', 1, { y: 2.2, s: 0.7, anim: 'pulse' }]] },
  'rameswaram-1': { bg: 'flames', mid: 'towers', front: 'flames', cast: [['flame', -3, { s: 1.2, z: -0.7, anim: 'flicker' }], ['flame', 3, { s: 1.4, z: -0.7, anim: 'flicker', ph: 1 }], ['flame', -1.6, { s: 0.8, z: -0.6, y: 2.6, anim: 'flicker', ph: 2 }], ['flame', 1.7, { s: 0.9, z: -0.6, y: 2.2, anim: 'flicker', ph: 3 }], ['hanuman', 0, { z: 0.4, anim: 'hop' }]] },
  'rameswaram-2': { bg: 'waves', sky: '#9ab0c8', mid: 'towers', front: 'waves', cast: [['ravana', 3, { face: -1, s: 1.05, anim: 'recoil' }], ['vibhishana', 0.4, { face: -1, anim: 'walkL' }], ['rama', -2.6, { anim: 'pulse' }], ['lakshmana', -3.6, { s: 0.9 }]] },
  'rameswaram-3': { bg: 'waves', mid: 'waves', front: 'waves', cast: [['nala', -3.2, {}], ['@stone', -1.6, { s: 1, y: 1.55, anim: 'bob' }], ['@stone', 0, { s: 1, y: 1.55, anim: 'bob', ph: 0.8 }], ['@stone', 1.6, { s: 1, y: 1.55, anim: 'bob', ph: 1.6 }], ['@stone', 3.2, { s: 1, y: 1.55, anim: 'bob', ph: 2.4 }], ['@monkey', 0.8, { y: 0.6, anim: 'hop' }], ['@monkey', 2.4, { y: 0.6, face: -1, anim: 'hop', ph: 1 }]] },
  'lanka-0': { bg: 'flames', sky: '#d8704a', mid: 'towers', front: 'flames', cast: [['kumbhakarna', 2.4, { s: 1.45, face: -1, anim: 'fall', ph: 1.8 }], ['indrajit', -0.4, { face: -1, anim: 'aim' }], ['lakshmana', -2.6, { lie: true }], ['rama', -3.8, { kneel: true }]] },
  'lanka-1': { bg: 'mountains', sky: '#7a8ac8', mid: 'hills', front: 'grass', cast: [['hanuman', 1.2, { anim: 'fly', y: 0.4 }], ['@rockhills', 1.2, { s: 0.32, anim: 'fly', y: 3.2 }], ['lakshmana', -2.4, { lie: true }], ['rama', -3.4, { kneel: true }], ['sparkle', 1.2, { y: 5, s: 0.6, anim: 'spin' }]] },
  'lanka-2': { bg: 'sun', sky: '#f0a050', mid: 'towers', front: 'flames', cast: [['rama', -3.4, { anim: 'aim' }], ['arrow', -1.6, { y: 2, anim: 'shoot' }], ['ravana', 1.4, { s: 1.35, face: -1, anim: 'fall', ph: 1.3 }], ['vibhishana', 3.8, { face: -1 }], ['crown', 3.8, { y: 3.4, s: 0.7, anim: 'rise' }]] },
  'ashokavatika-0': { bg: 'lotus', mid: 'trees', front: 'flowers', cast: [['@ashoka', -3.4, { s: 0.7, z: -0.6 }], ['@ashoka', 3.4, { s: 0.7, z: -0.6 }], ['rama', -0.8, { anim: 'pulse' }], ['sita', 0.8, { face: -1, anim: 'pulse', ph: 0.3 }], ['garland', 0, { y: 3.2, s: 0.7, anim: 'spin' }]] },
  'ashokavatika-1': { bg: 'rays', sky: '#ffcf6a', mid: 'trees', front: 'flowers', cast: [['@pushpaka', 0, { s: 0.42, y: 2.6, anim: 'bob' }], ['hanuman', -1.6, { kneel: true }], ['rama', 0.2, {}], ['sita', 1.2, { face: -1 }], ['@monkey', -3.4, { anim: 'hop' }], ['@monkey', 3.4, { face: -1, anim: 'hop', ph: 1 }]] },
};

// ---- the printed parts (cut once, cached) -----------------------------------------------------------------------------
const W = 11, H = 5, AH = 2.3;   // the arch: a panel W wide, H to the shoulders, AH more to the point
function archPath(g, w, h, ah) { g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, h); g.quadraticCurveTo(-w / 2, h + ah * 0.9, 0, h + ah); g.quadraticCurveTo(w / 2, h + ah * 0.9, w / 2, h); g.lineTo(w / 2, 0); g.closePath(); }
const MOTIF = {
  sun(g, sky) { const k = shade(sky, 0.35); g.fillStyle = C.gold; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; poly(g, [[Math.cos(a - 0.08) * 1.5, 4.4 + Math.sin(a - 0.08) * 1.5], [Math.cos(a) * 2.4, 4.4 + Math.sin(a) * 2.4], [Math.cos(a + 0.08) * 1.5, 4.4 + Math.sin(a + 0.08) * 1.5]]); } circ(g, 0, 4.4, 1.35); g.fillStyle = k; circ(g, 0, 4.4, 0.9); g.fillStyle = C.saffron; circ(g, 0, 4.4, 0.55); },
  moon(g, sky) { g.fillStyle = '#f6e6b0'; circ(g, 2.6, 5, 1.1); g.fillStyle = sky; circ(g, 3.1, 5.3, 0.95); g.fillStyle = '#f6e6b0'; for (const [x, y, s] of [[-3.8, 5.4, 0.16], [-2.2, 6.2, 0.12], [-1, 4.8, 0.1], [0.4, 6.4, 0.14], [-3, 3.9, 0.1], [4, 3.8, 0.1], [1.2, 5.6, 0.08], [-4.4, 4.4, 0.08]]) poly(g, [[x, y + s * 2], [x + s * 0.5, y + s * 0.5], [x + s * 2, y], [x + s * 0.5, y - s * 0.5], [x, y - s * 2], [x - s * 0.5, y - s * 0.5], [x - s * 2, y], [x - s * 0.5, y + s * 0.5]]); },
  flames(g) { for (const [c, hk] of [[C.maroon, 1], [C.vermilion, 0.8], [C.saffron, 0.6], [C.turmeric, 0.42]]) { g.fillStyle = c; for (let x = -5; x <= 5; x += 1.25) { const h = (3.4 + Math.sin(x * 2.1) * 1.2) * hk + 0.6, w = 0.75; g.beginPath(); g.moveTo(x - w, 0.4); g.quadraticCurveTo(x - w * 0.9, h * 0.55, x + 0.2, h); g.quadraticCurveTo(x + w * 0.2, h * 0.5, x + w, 0.4); g.fill(); } } },
  waves(g, sky) { const a = shade(sky, -0.35), b = shade(sky, 0.45); for (let row = 0; row < 6; row++) { g.strokeStyle = row % 2 ? a : b; g.lineWidth = 0.13; const y = 0.8 + row * 0.75, off = (row % 2) * 0.45; for (let x = -5.5 + off; x < 5.5; x += 0.9) { g.beginPath(); g.arc(x, y, 0.38, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); } } g.fillStyle = shade(sky, 0.45); circ(g, -3, 5.6, 0.7); },
  palace(g, sky) { g.fillStyle = shade(sky, -0.38); for (const [x, s] of [[-3.4, 0.8], [-1.7, 1], [0, 1.35], [1.7, 1], [3.4, 0.8]]) { rect(g, x - 0.75 * s, 0, 1.5 * s, 2.6 + s); ell(g, x, 3.4 + s * 1.05, 0.8 * s, 0.85 * s); rect(g, x - 0.04, 3.4 + s * 1.9, 0.08, 0.5); } g.fillStyle = shade(sky, 0.35); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 1.1 - 0.25, 0); g.lineTo(i * 1.1 - 0.25, 1.1); g.quadraticCurveTo(i * 1.1, 1.5, i * 1.1 + 0.25, 1.1); g.lineTo(i * 1.1 + 0.25, 0); g.fill(); } },
  forest(g, sky) { for (const [c, y0, s] of [[shade(sky, -0.25), 1.8, 0.9], [shade(sky, -0.45), 0.6, 1.1]]) { g.fillStyle = c; for (let x = -5.4; x <= 5.4; x += 1.35 * s) { rect(g, x - 0.08, 0, 0.16, y0 + 0.8); circ(g, x, y0 + 1.4 + Math.sin(x * 3) * 0.3, 0.75 * s); } } },
  mountains(g, sky) { for (const [c, y0, k] of [[shade(sky, -0.22), 1.2, 1], [shade(sky, -0.42), 0, 0.8]]) for (let x = -6; x <= 6; x += 2.4 * k) { const h = y0 + 3.2 * k + Math.sin(x * 1.7) * 0.8; g.fillStyle = c; poly(g, [[x - 1.9 * k, 0], [x, h], [x + 1.9 * k, 0]]); g.fillStyle = '#f8f0e0'; poly(g, [[x - 0.45 * k, h - 0.7 * k], [x, h], [x + 0.45 * k, h - 0.7 * k], [x + 0.15, h - 0.5 * k], [x - 0.15, h - 0.6 * k]]); } },
  lotus(g, sky) { const cx = 0, cy = 3.9; for (const [r, c, n] of [[2.6, shade(sky, -0.15), 16], [1.9, C.pink, 12], [1.2, shade(C.pink, 0.4), 8]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ell(g, cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, r * 0.5, r * 0.17, a); } } g.fillStyle = C.gold; circ(g, cx, cy, 0.5); },
  rays(g, sky) { g.fillStyle = shade(sky, 0.5); for (let i = 0; i < 24; i += 2) { const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2; poly(g, [[0, 3], [Math.cos(a) * 9, 3 + Math.sin(a) * 9], [Math.cos(b) * 9, 3 + Math.sin(b) * 9]]); } g.fillStyle = C.gold; circ(g, 0, 3, 0.9); g.fillStyle = shade(C.gold, 0.4); circ(g, 0, 3, 0.55); },
};
function backdrop(motif, sky) {
  const pts = fromDrawing((g) => { archPath(g, W, H, AH); g.fill(); }, { w: W + 0.2, h: H + AH + 0.2, res: 40, name: 'arch' });
  return card(pts, (P) => {
    P.fill(sky);
    P.parts((g) => { g.save(); archPath(g, W - 0.5, H - 0.25, AH - 0.2); g.clip(); MOTIF[motif](g, sky); g.restore(); });
    P.parts((g) => { g.strokeStyle = C.maroon; g.lineWidth = 0.22; archPath(g, W - 0.35, H - 0.17, AH - 0.12); g.stroke(); g.strokeStyle = C.gold; g.lineWidth = 0.07; archPath(g, W - 0.75, H - 0.35, AH - 0.3); g.stroke(); borderTri(g, -W / 2, W / 2, 0, 0.32, C.maroon); dots(g, -W / 2 + 0.2, W / 2 - 0.2, 0.5, 0.06, C.gold); }, { depth: 0.6 });
  }, { ppu: 30, t: 0.08, edge: 0.06, contact: { amount: 0.1, height: 0.5 } });
}
const BANDS = {   // the silhouette band and the front frame: [outline drawing, colour, details]
  palace: [(g) => { for (const [x, s] of [[-4.2, 0.8], [-2.4, 1], [0, 1.2], [2.4, 1], [4.2, 0.8]]) { rect(g, x - 0.9 * s, 0, 1.8 * s, 1.5 * s); ell(g, x, 1.6 * s, 0.85 * s, 0.75 * s); } rect(g, -5.5, 0, 11, 0.8); }, '#e9d2a0', (g) => { g.fillStyle = C.vermilion; rect(g, -5.5, 0.6, 11, 0.18); }],
  towers: [(g) => { for (const [x, h] of [[-4.6, 2.2], [-3, 3], [-1.2, 2.4], [0.8, 3.4], [2.6, 2.6], [4.4, 3]]) { rect(g, x - 0.55, 0, 1.1, h); poly(g, [[x - 0.7, h], [x, h + 0.9], [x + 0.7, h]]); } rect(g, -5.5, 0, 11, 0.9); }, '#8a3a2a', (g) => { g.fillStyle = C.gold; for (let x = -5; x <= 5; x += 0.8) rect(g, x, 1.1, 0.18, 0.3); }],
  trees: [(g) => { for (let x = -5.2; x <= 5.2; x += 1.3) { rect(g, x - 0.1, 0, 0.2, 1.2); circ(g, x, 1.7 + Math.sin(x * 2.3) * 0.25, 0.8); } rect(g, -5.5, 0, 11, 0.5); }, '#4f7a3a', (g) => { g.fillStyle = '#6f9a4a'; for (let x = -5.2; x <= 5.2; x += 1.3) circ(g, x - 0.2, 1.9 + Math.sin(x * 2.3) * 0.25, 0.35); }],
  hills: [(g) => { g.beginPath(); g.moveTo(-5.5, 0); for (let x = -5.5; x <= 5.5; x += 0.25) g.lineTo(x, 1 + Math.sin(x * 0.9) * 0.6 + Math.sin(x * 2.1) * 0.25 + 0.4); g.lineTo(5.5, 0); g.fill(); }, '#7e9a52', (g) => { g.fillStyle = '#9ab468'; for (let x = -5; x <= 5; x += 0.9) ell(g, x, 0.6, 0.3, 0.12); }],
  mountains: [(g) => { for (let x = -5.5; x <= 5.5; x += 1.6) poly(g, [[x - 1.3, 0], [x, 2.2 + Math.sin(x * 1.3) * 0.8], [x + 1.3, 0]]); }, '#6a5a4a', (g) => { g.fillStyle = '#8a7a64'; for (let x = -5.5; x <= 5.5; x += 1.6) poly(g, [[x, 2.2 + Math.sin(x * 1.3) * 0.8], [x + 0.6, 0.8], [x + 0.1, 0.9]]); }],
  rocks: [(g) => { for (let x = -5.4; x <= 5.4; x += 1.1) ell(g, x, 0.4, 0.8, 0.7 + Math.abs(Math.sin(x * 1.9)) * 0.6); rect(g, -5.5, 0, 11, 0.4); }, '#a88a66', (g) => { g.strokeStyle = '#6a5440'; g.lineWidth = 0.06; for (let x = -5.4; x <= 5.4; x += 1.1) { g.beginPath(); g.moveTo(x - 0.3, 0.5); g.lineTo(x + 0.2, 0.9); g.stroke(); } }],
  waves: [(g) => { g.beginPath(); g.moveTo(-5.5, 0); for (let x = -5.5; x <= 5.5; x += 0.1) g.lineTo(x, 0.9 + Math.abs(Math.sin(x * 2.6)) * 0.35); g.lineTo(5.5, 0); g.fill(); }, '#2f8a8a', (g) => { g.strokeStyle = '#d8efe6'; g.lineWidth = 0.08; for (let x = -5.2; x < 5.5; x += 1.2) { g.beginPath(); g.arc(x, 0.6, 0.3, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); } }],
  grass: [(g) => { g.beginPath(); g.moveTo(-6, 0); for (let i = 0; i <= 60; i++) { const x = -6 + i * 0.2; g.lineTo(x, i % 2 ? 0.35 : 0.75 + Math.sin(i * 1.7) * 0.3); } g.lineTo(6, 0); g.fill(); }, '#5f8a3a', (g) => { g.fillStyle = '#7fa64a'; for (let x = -5.6; x < 6; x += 0.8) poly(g, [[x, 0], [x + 0.1, 0.6], [x + 0.2, 0]]); }],
  flowers: [(g) => { rect(g, -6, 0, 12, 0.35); for (let x = -5.6; x <= 5.6; x += 0.8) { rect(g, x - 0.04, 0, 0.08, 0.6); circ(g, x, 0.75 + Math.sin(x * 3) * 0.12, 0.28); } }, '#5f8a3a', (g) => { for (let x = -5.6; x <= 5.6; x += 0.8) { g.fillStyle = Math.round(x / 0.8) % 2 ? C.saffron : C.turmeric; circ(g, x, 0.75 + Math.sin(x * 3) * 0.12, 0.26); g.fillStyle = C.vermilion; circ(g, x, 0.75 + Math.sin(x * 3) * 0.12, 0.08); } }],
  lotus: [(g) => { rect(g, -6, 0, 12, 0.3); for (let x = -5.4; x <= 5.4; x += 1.8) { ell(g, x, 0.35, 0.7, 0.25); for (const a of [-0.5, 0, 0.5]) ell(g, x + 0.9 + a * 0.4, 0.75, 0.15, 0.42, a); } }, '#3f7a5a', (g) => { for (let x = -5.4; x <= 5.4; x += 1.8) { g.fillStyle = C.pink; for (const a of [-0.5, 0, 0.5]) ell(g, x + 0.9 + a * 0.4, 0.75, 0.13, 0.4, a); } }],
  reeds: [(g) => { rect(g, -6, 0, 12, 0.3); for (let x = -5.6; x <= 5.6; x += 0.35) rect(g, x, 0, 0.08, 0.6 + Math.abs(Math.sin(x * 4.1)) * 0.9); }, '#7a8a3a', (g) => { g.fillStyle = '#6a4a26'; for (let x = -5.6; x <= 5.6; x += 1.05) ell(g, x + 0.04, 0.75 + Math.abs(Math.sin(x * 4.1)) * 0.9, 0.07, 0.22); }],
  flames: [(g) => { rect(g, -6, 0, 12, 0.3); for (let x = -5.6; x <= 5.6; x += 0.7) { const h = 0.8 + Math.abs(Math.sin(x * 2.3)) * 0.7; g.beginPath(); g.moveTo(x - 0.35, 0.2); g.quadraticCurveTo(x - 0.3, h * 0.6, x + 0.05, h); g.quadraticCurveTo(x + 0.1, h * 0.5, x + 0.35, 0.2); g.fill(); } }, '#c8402a', (g) => { g.fillStyle = C.turmeric; for (let x = -5.6; x <= 5.6; x += 0.7) { const h = 0.5 + Math.abs(Math.sin(x * 2.3)) * 0.4; g.beginPath(); g.moveTo(x - 0.18, 0.2); g.quadraticCurveTo(x - 0.15, h * 0.6, x + 0.03, h); g.quadraticCurveTo(x + 0.05, h * 0.5, x + 0.18, 0.2); g.fill(); } }],
};
function band(type, wide) {
  const [shapeFn, color, detail] = BANDS[type], k = wide ? 1.12 : 1;
  const pts = fromDrawing((g) => { g.save(); g.scale(k, 1); shapeFn(g); g.restore(); }, { w: 12 * k + 1.6, h: 4.6, res: 40, name: 'band-' + type });
  return card(pts, (P) => { P.fill(color); P.parts((g) => { g.save(); g.scale(k, 1); detail(g); g.restore(); }); }, { ppu: 34, t: 0.07, edge: 0.05, contact: { amount: 0.08, height: 0.3 } });
}
const PROPS = {
  bowL: () => half(-1), bowR: () => half(1),
  garland: () => { const pts = fromDrawing((g) => { for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 + 0.9 * i / 14); circ(g, Math.cos(a) * 0.75, 1 + Math.sin(a) * 0.95, 0.16); } }, { w: 2, h: 1.4, name: 'garland' }); return card(pts, (P) => { P.fill(C.saffron); P.parts((g) => { for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 + 0.9 * i / 14); g.fillStyle = i % 3 === 0 ? C.leaf : i % 2 ? C.turmeric : C.vermilion; circ(g, Math.cos(a) * 0.75, 1 + Math.sin(a) * 0.95, 0.12); } }); }, { ppu: 80 }); },
  fire: () => { const draw = (g) => { rect(g, -0.9, 0, 1.8, 0.55); rect(g, -1.1, 0.5, 2.2, 0.2); flameShape(g, 0, 0.7, 1, 1.9); }; return card(fromDrawing(draw, { w: 2.4, h: 2.8, name: 'fire' }), (P) => { P.fill(C.vermilion); P.parts((g) => { g.fillStyle = '#a8542e'; rect(g, -0.9, 0, 1.8, 0.55); rect(g, -1.1, 0.5, 2.2, 0.2); g.fillStyle = C.saffron; flameShape(g, 0, 0.7, 0.7, 1.4); }); P.parts((g) => { g.fillStyle = C.turmeric; flameShape(g, 0, 0.7, 0.4, 0.9); borderTri(g, -0.9, 0.9, 0.05, 0.14, C.cream); }, { depth: 0.6 }); P.glow((g) => { flameShape(g, 0, 0.7, 0.7, 1.4); }); }, { ppu: 70, glow: 1.2 }); },
  flame: () => card(fromDrawing((g) => flameShape(g, 0, 0, 1, 2.4), { w: 2.2, h: 2.6, name: 'flame' }), (P) => { P.fill(C.vermilion); P.parts((g) => { g.fillStyle = C.saffron; flameShape(g, 0, 0, 0.65, 1.7); g.fillStyle = C.turmeric; flameShape(g, 0, 0, 0.35, 1.0); }); P.glow((g) => flameShape(g, 0, 0, 0.65, 1.7)); }, { ppu: 60, glow: 1.4 }),
  arrow: () => card(fromDrawing((g) => { rect(g, -1.1, -0.04, 2.0, 0.08); poly(g, [[0.85, -0.17], [1.25, 0], [0.85, 0.17]]); poly(g, [[-1.1, 0], [-1.35, 0.2], [-0.95, 0.04]]); poly(g, [[-1.1, 0], [-1.35, -0.2], [-0.95, -0.04]]); }, { w: 2.8, h: 0.6, name: 'arrow' }).map(([x, y]) => [x, y - 0.3]), (P) => { P.fill('#7a4a22'); P.parts((g) => { g.fillStyle = C.gold; poly(g, [[0.85, -0.17], [1.25, 0], [0.85, 0.17]]); g.fillStyle = C.vermilion; poly(g, [[-1.1, 0], [-1.35, 0.2], [-0.95, 0.04]]); poly(g, [[-1.1, 0], [-1.35, -0.2], [-0.95, -0.04]]); }); }, { ppu: 90, folds: [] }),
  divineBow: () => card(fromDrawing((g) => { g.lineWidth = 0.22; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0.2, 1.3, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); g.lineWidth = 0.05; g.beginPath(); g.moveTo(Math.cos(0.25 * Math.PI) * 1.3, 0.2 + Math.sin(0.25 * Math.PI) * 1.3); g.lineTo(-Math.cos(0.25 * Math.PI) * 1.3, 0.2 + Math.sin(0.25 * Math.PI) * 1.3); g.stroke(); }, { w: 2.4, h: 1.7, name: 'divbow' }), (P) => { P.fill(C.gold); P.glow((g) => { g.lineWidth = 0.2; g.beginPath(); g.arc(0, 0.2, 1.3, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }); }, { ppu: 80, glow: 1.6, folds: [] }),
  throne: () => card(fromDrawing((g) => { rect(g, -1, 0, 2, 0.9); rect(g, -1, 0.8, 0.3, 1.1); rect(g, 0.7, 0.8, 0.3, 1.1); g.beginPath(); g.moveTo(-0.8, 0.9); g.lineTo(-0.8, 2.2); g.quadraticCurveTo(0, 2.9, 0.8, 2.2); g.lineTo(0.8, 0.9); g.fill(); }, { w: 2.2, h: 3, name: 'throne' }), (P) => { P.fill(C.gold); P.parts((g) => { g.fillStyle = C.vermilion; g.beginPath(); g.moveTo(-0.6, 1); g.lineTo(-0.6, 2.1); g.quadraticCurveTo(0, 2.6, 0.6, 2.1); g.lineTo(0.6, 1); g.fill(); g.fillStyle = C.maroon; rect(g, -1, 0.75, 2, 0.15); borderTri(g, -1, 1, 0, 0.15, C.maroon); }); P.parts((g) => dots(g, -0.6, 0.6, 1.8, 0.06, C.gold), { depth: 0.6 }); }, { ppu: 60 }),
  berries: () => card(fromDrawing((g) => { g.beginPath(); g.moveTo(-0.8, 0.5); g.quadraticCurveTo(0, -0.3, 0.8, 0.5); g.fill(); for (let i = 0; i < 7; i++) circ(g, -0.55 + i * 0.18, 0.55 + Math.sin(i * 1.3) * 0.06, 0.13); }, { w: 1.9, h: 0.9, name: 'berries' }), (P) => { P.fill('#a8743e'); P.parts((g) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? C.maroon : C.vermilion; circ(g, -0.55 + i * 0.18, 0.55 + Math.sin(i * 1.3) * 0.06, 0.11); } g.strokeStyle = '#6a4a26'; g.lineWidth = 0.04; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-0.6 + k * 0.1, 0.35 - k * 0.1); g.lineTo(0.6 - k * 0.1, 0.35 - k * 0.1); g.stroke(); } }); }, { ppu: 90 }),
  ring: () => card(fromDrawing((g) => { g.lineWidth = 0.18; g.beginPath(); g.arc(0, 0.6, 0.45, 0, Math.PI * 2); g.stroke(); poly(g, [[0, 1.0], [0.2, 1.25], [0, 1.45], [-0.2, 1.25]]); }, { w: 1.3, h: 1.6, name: 'ring' }), (P) => { P.fill(C.gold); P.glow((g) => { g.lineWidth = 0.14; g.beginPath(); g.arc(0, 0.6, 0.45, 0, Math.PI * 2); g.stroke(); }); P.parts((g) => { g.fillStyle = C.vermilion; poly(g, [[0, 1.05], [0.15, 1.25], [0, 1.4], [-0.15, 1.25]]); }); }, { ppu: 100, glow: 1.5, folds: [] }),
  crown: () => card(fromDrawing((g) => { rect(g, -0.6, 0, 1.2, 0.35); for (const x of [-0.45, 0, 0.45]) poly(g, [[x - 0.2, 0.3], [x, x ? 0.8 : 1.0], [x + 0.2, 0.3]]); }, { w: 1.5, h: 1.2, name: 'crown' }), (P) => { P.fill(C.gold); P.parts((g) => { g.fillStyle = C.vermilion; for (const x of [-0.45, 0, 0.45]) circ(g, x, 0.18, 0.07); }); P.glow((g) => rect(g, -0.6, 0, 1.2, 0.35)); }, { ppu: 100, glow: 0.8, folds: [] }),
  sparkle: () => card(fromDrawing((g) => star(g, 0, 0.7, 0.7), { w: 1.6, h: 1.6, name: 'sparkle' }).map(([x, y]) => [x, y - 0.7]), (P) => { P.fill(C.gold); P.parts((g) => { g.fillStyle = '#fff1c0'; star(g, 0, 0.7, 0.35); }); P.glow((g) => star(g, 0, 0.7, 0.5)); }, { ppu: 80, glow: 2, folds: [] }),
  kabandha: () => { const draw = (g) => { ell(g, 0, 1.6, 1.1, 1.4); for (const sd of [-1, 1]) { g.save(); g.translate(sd * 0.9, 2.3); g.rotate(sd * -0.6); rect(g, -0.18, 0, 0.36, 1.6); g.restore(); } rect(g, -0.6, 0, 0.35, 0.6); rect(g, 0.25, 0, 0.35, 0.6); }; return card(fromDrawing(draw, { w: 4, h: 3.6, name: 'kabandha' }), (P) => { P.fill('#6a7a4a'); P.parts((g) => { g.fillStyle = C.white; ell(g, -0.35, 1.9, 0.22, 0.16); ell(g, 0.35, 1.9, 0.22, 0.16); g.fillStyle = C.ink; circ(g, -0.33, 1.9, 0.09); circ(g, 0.37, 1.9, 0.09); g.fillStyle = C.maroon; g.beginPath(); g.ellipse(0, 1.15, 0.45, 0.22, 0, 0, Math.PI); g.fill(); g.fillStyle = C.white; poly(g, [[-0.3, 1.15], [-0.2, 0.98], [-0.1, 1.15]]); poly(g, [[0.1, 1.15], [0.2, 0.98], [0.3, 1.15]]); borderTri(g, -0.9, 0.9, 0.55, 0.14, C.turmeric); }); }, { ppu: 60 }); },
};
function half(sd) {   // Shiva's bow broken: one half, gold on maroon, cut with a jagged break at the middle
  const draw = (g) => { g.lineWidth = 0.28; g.lineCap = 'round'; g.beginPath(); g.moveTo(sd * 0.1, 1.9); g.quadraticCurveTo(sd * 1.3, 2.0, sd * 2.2, 0.9); g.stroke(); poly(g, [[sd * 0.0, 1.75], [sd * 0.25, 2.1], [sd * 0.12, 1.95], [sd * 0.3, 1.7]]); };
  return card(fromDrawing(draw, { w: 5, h: 2.6, name: 'bowhalf' }), (P) => { P.fill(C.maroon); P.parts((g) => { g.strokeStyle = C.gold; g.lineWidth = 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(sd * 0.2, 1.9); g.quadraticCurveTo(sd * 1.3, 2.0, sd * 2.1, 0.95); g.stroke(); }); }, { ppu: 70, folds: [] });
}
function flameShape(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 1.05, y + h * 0.55, x + w * 0.1, y + h); g.quadraticCurveTo(x - w * 0.1, y + h * 0.55, x + w * 0.35, y + h * 0.62); g.quadraticCurveTo(x + w * 1.1, y + h * 0.35, x + w, y); g.closePath(); g.fill(); }
function star(g, x, y, r) { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.32 : (i % 4 ? r * 0.65 : r); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poly(g, p); }
function plinth() {   // the stage the page stands on: a thick card with a folk border, lying flat
  const pts = fromDrawing((g) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = 1 + 0.03 * Math.cos(a * 24); g.lineTo(Math.cos(a) * 7.2 * r, 1.9 + Math.sin(a) * 1.9 * r); } g.fill(); }, { w: 15, h: 4, res: 30, name: 'plinth' });
  const m = card(pts, (P) => { P.fill('#8a3a2a'); P.parts((g) => { g.strokeStyle = C.gold; g.lineWidth = 0.1; g.beginPath(); g.ellipse(0, 1.9, 6.7, 1.55, 0, 0, Math.PI * 2); g.stroke(); dots(g, -6, 6, 1.9, 0.07, C.turmeric); }); }, { ppu: 24, t: 0.3, edge: 0.06, folds: [], contact: null });
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.15, 1.9); return m;   // front edge toward the viewer
}

const cache = new Map();
function cached(key, make) { if (!cache.has(key)) cache.set(key, make()); return cache.get(key).clone(); }
const skyOf = (T, rasa) => T.sky || mix(RASAS[rasa] ? RASAS[rasa].color : '#f0d8a8', '#f3e6c8', 0.45);
/** cut the prints a scene needs ahead of time (one call cuts one print; returns false when there is nothing left) */
export function warmNext(keys, rasaOf) {
  for (const key of keys) {
    const T = TABLEAUX[key]; if (!T) continue; const sky = skyOf(T, rasaOf(key));
    const jobs = [['bg:' + T.bg + sky, () => backdrop(T.bg, sky)], ['mid:' + T.mid, () => band(T.mid, false)], ['front:' + T.front, () => band(T.front, true)], ...T.cast.filter(([w]) => PROPS[w]).map(([w]) => ['prop:' + w, PROPS[w]]), ['plinth', plinth]];
    for (const [k, make] of jobs) if (!cache.has(k)) { cache.set(k, make()); return true; }
  }
  return false;
}

// ---- motion: each actor moves inside its own wrapper, on top of its pose ----------------------------------------
const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const ANIM = {
  bob: (o, t, ph) => { o.position.y += Math.sin(t * 2 + ph) * 0.12; o.rotation.z += Math.sin(t * 1.6 + ph) * 0.04; },
  sway: (o, t, ph) => { o.rotation.z += Math.sin(t * 1.3 + ph) * 0.06; },
  hop: (o, t, ph) => { o.position.y += Math.abs(Math.sin(t * 3 + ph)) * 0.55; },
  walk: (o, t, ph) => { o.position.y += Math.abs(Math.sin(t * 5 + ph)) * 0.12; o.rotation.z += Math.sin(t * 5 + ph) * 0.05; o.position.x -= Math.min(t, 8) * 0.12; },
  walkL: (o, t, ph) => { o.position.y += Math.abs(Math.sin(t * 5 + ph)) * 0.12; o.rotation.z += Math.sin(t * 5 + ph) * 0.05; o.position.x -= ease(t / 4) * 1.4; },
  leap: (o, t, ph) => { const u = (t * 0.5 + ph) % 1; o.position.y += Math.sin(u * Math.PI) * 1.6; o.position.x -= u * 1.5; },
  bigleap: (o, t) => { const u = (t * 0.28) % 1; o.position.y += Math.sin(u * Math.PI) * 3.4; o.position.x += (u - 0.2) * 6; o.rotation.z -= Math.sin(u * Math.PI) * 0.3; },
  fly: (o, t, ph) => { o.position.y += 1.6 + Math.sin(t * 1.6 + ph) * 0.3; o.position.x += Math.sin(t * 0.5) * 1.1; },
  away: (o, t) => { const u = ease(t / 5); o.position.y += 1.5 + u * 2.6; o.position.x += u * 2.5; o.scale.multiplyScalar(1 - u * 0.4); },
  sink: (o, t) => { const u = ease((t - 1.2) / 2.5); o.rotation.z -= u * 0.5 + Math.sin(t * 6) * 0.06 * (1 - u); o.position.y -= u * 1.1; },   // wounded, the wings still beating, sinking to earth
  rise: (o, t) => { o.position.y += ease(t / 2.2) * 0.9 + Math.sin(t * 2) * 0.08; },
  fall: (o, t, ph) => { const u = ease((t - ph) / 1.2); o.rotation.z += u * 1.42 * (o.userData.face || 1); o.position.y += Math.sin(Math.min(1, Math.max(0, (t - ph) / 1.2)) * Math.PI) * 0.25; },
  snapL: (o, t) => { const u = ease((t - 1.1) * 2.2); o.rotation.z += u * 0.5; o.position.x -= u * 0.55; o.position.y += u * 0.2 - ease((t - 1.6) * 1.5) * 1.6; },
  snapR: (o, t) => { const u = ease((t - 1.1) * 2.2); o.rotation.z -= u * 0.5; o.position.x += u * 0.55; o.position.y += u * 0.2 - ease((t - 1.6) * 1.5) * 1.6; },
  flicker: (o, t, ph) => { o.scale.y *= 1 + Math.sin(t * 9 + ph) * 0.08 + Math.sin(t * 14 + ph * 2) * 0.05; o.rotation.z += Math.sin(t * 7 + ph) * 0.04; },
  pulse: (o, t, ph) => { o.scale.multiplyScalar(1 + Math.sin(t * 2.6 + ph) * 0.035); },
  spin: (o, t, ph) => { o.rotation.z += t * 0.9 + ph; o.scale.multiplyScalar(0.9 + Math.sin(t * 3) * 0.1); },
  recoil: (o, t) => { const k = Math.max(0, 1 - t / 2.5); o.position.x += Math.sin(t * 28) * 0.08 * k + ease(t / 0.6) * 0.5 * (o.userData.face === -1 ? 1 : -1); },
  aim: (o, t) => { o.rotation.z += -0.06 + Math.sin(t * 1.2) * 0.02; },
  bowdown: (o, t) => { o.rotation.x -= ease((t - 1.5) / 1.5) * 0.45; },
  shoot: (o, t) => { const u = ((t - 0.8) % 3) / 0.7; o.visible = t > 0.8 && u < 1; o.position.x += ease(u) * 3.6; },
};

/** build the page for one scene; protos: the world's printed pieces. Returns null if the scene has no page. */
export function buildTableau(key, rasa, protos) {
  const T = TABLEAUX[key]; if (!T) return null;
  const group = new THREE.Group(), sky = skyOf(T, rasa), actors = [], hinges = [];
  group.add(cached('plinth', plinth));
  const layer = (node, z, delay, size = 0.5) => { const h = hinge(node, { at: new THREE.Vector3(0, 0.3, z), open: 0, size, delay }); h.reset(0); group.add(h.group); hinges.push(h); return h; };
  layer(cached('bg:' + T.bg + sky, () => backdrop(T.bg, sky)), -2.4, 0, 0.6);
  layer(cached('mid:' + T.mid, () => band(T.mid, false)), -1.3, 0.25);
  T.cast.forEach(([what, x, o = {}], i) => {
    let node;
    if (what[0] === '@') { const p = protos[what.slice(1)]; if (!p) return; node = p[0].clone(); }
    else if (PROPS[what]) node = cached('prop:' + what, PROPS[what]);
    else if (protos[what]) node = protos[what][0].clone();
    else return;
    const s = (o.s || 1) * 1.5, face = o.face || 1;
    node.scale.set(s * face, s * (o.kneel ? 0.78 : 1), s);
    if (o.lie) { node.rotation.z = Math.PI / 2 * -face; }
    if (o.upright) node.rotation.x += Math.PI / 2;   // pieces made to lie on the ground (the Setu stones) stand up to be seen
    node.rotation.z += (o.lean || 0) + (o.kneel ? 0.12 * face : 0);
    const wrap = new THREE.Group(); wrap.add(node); wrap.userData.face = face;
    const inner = new THREE.Group(); inner.add(wrap);
    const base = { x: 0, y: (o.y || 0) + (o.lie ? 0.35 : 0) };
    const h = layer(inner, (o.z || 0) - 0.1 + i * 0.02, 0.55 + i * 0.12, 0.45); h.group.position.x = x;
    actors.push({ wrap, base, anim: ANIM[o.anim], ph: o.ph || 0, s: node.scale.clone() });
  });
  layer(cached('front:' + T.front, () => band(T.front, true)), 1.6, 0.5 + T.cast.length * 0.12 + 0.2);
  let t = 0, closing = false;
  return {
    group, key,
    update(dt) {
      t += dt; for (const h of hinges) h.update(dt);
      for (const a of actors) {
        const w = a.wrap; w.position.set(a.base.x, a.base.y, 0); w.rotation.set(0, 0, 0); w.scale.set(1, 1, 1); w.visible = true;
        if (a.anim && !closing) a.anim(w, t, a.ph);
      }
    },
    open(after = 0) { hinges.forEach((h) => h.set(1, h.delay + after)); },
    close() { closing = true; hinges.forEach((h, i) => h.set(0, (hinges.length - i) * 0.05)); },
    get folded() { return hinges.every((h) => h.p < 0.02); },
  };
}
