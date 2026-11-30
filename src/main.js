// Setu / main.js: the whole Ramayana as a pop-up paper world. Watch the classic route, or draw your own line on the
// pencil map: it sings as you draw, then Rama, Sita and Lakshmana walk it and the world folds up around them, from
// Mithila to Lanka, and the Pushpaka carries them home to Ayodhya for Deepavali.
import * as THREE from 'three';
import { rng } from '../lib/paperkit-2d.js';
import { paperTextures, paperMaterial, paperLights, enableSoftShadows, fitShadow, PaperPost, hinge } from '../lib/paperkit-3d.js';
import { windSway } from '../lib/paper-motion.js';
import { RASAS, MAP, RIVERS, STATIONS, HOMECOMING, PUSHPAKA, biome, isWater, riverAt, inSea, epicRoute, sketchPrint, BIOME_NAMES, SKETCH_STAGES, stageMask } from './world.js';
import { KINDS, LANDMARKS, FIGURES, figure, bird, setPaper } from './pieces.js';
import { Song, noteFor, RAGAS, ragaFor, setScale } from './audio.js';
import { createKavad, KAVAD } from './kavad.js';
import { createWorldLife } from './life.js';
import { Film, FILM_SIZES, filmSupported } from './film.js';
import { STYLES, applyStyle, glowTargets, environmentFor, feltMaterial } from './styles.js';
import { Narrator, VOICES } from './narrator.js';
import { buildTableau, warmNext, TABLEAUX } from './tableau.js';

const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// ---- renderer, scene, camera, lens ---------------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#3a1c16');
const camera = new THREE.PerspectiveCamera(28, 16 / 9, 1, 900);
const paper = paperTextures(renderer, { color: '#f4ead6', seed: 7 }); setPaper(paper);
const lights = paperLights(scene, { shadowExtent: 34, mapSize: 2048, distance: 80 });
enableSoftShadows(lights.key, { softness: 0.22, maxPenumbra: 1.0 });
const post = new PaperPost(renderer, scene, camera, { maxBlur: 11, focusBand: 0.3, ramp: 0.4, haze: '#e6cfa0', hazeStart: 60, hazeEnd: 220, hazeAmount: 0.2, aoRadius: 1.2 });
const MW = MAP.x1 - MAP.x0, MD = MAP.z1 - MAP.z0;
let vw = 0, vh = 0;
let filmSize = null;   // while filming, the world renders at the film's own size
function fitView() {   // a hidden pane reports 0 x 0: wait for a real size, and refit whenever it changes
  const w = filmSize ? filmSize[0] : innerWidth, h = filmSize ? filmSize[1] : innerHeight; if (!w || !h || (w === vw && h === vh)) return; vw = w; vh = h;
  renderer.setSize(w, h, !filmSize); if (filmSize) { renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; }
  camera.aspect = w / h; camera.updateProjectionMatrix(); post.setSize(w, h);
  if (cam.mode === 'map') cam.want.dist = mapDist();
}

// ---- the page: a Pattachitra cloth under an inked map --------------------------------------------------------------
let clothMesh = null;
async function buildGround() {
  await Promise.race([document.fonts.load('40px Kalam'), new Promise((r) => setTimeout(r, 2500))]);
  const W = 4096, H = Math.round(W * MD / MW), c = document.createElement('canvas'); c.width = W; c.height = H;
  sketchPrint(c.getContext('2d'), W, H, { paper: paper.sheet });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // the intro: the map inks itself in, stage by stage, in the order an artist works (after anidoodle), on a half-size
  // sheet; then the full print takes over
  const w2 = 2048, h2 = Math.round(w2 * MD / MW), mk = () => { const cc = document.createElement('canvas'); cc.width = w2; cc.height = h2; return cc; };
  const live = mk(), lg = live.getContext('2d');
  const layers = SKETCH_STAGES.map((st) => { const cc = mk(); sketchPrint(cc.getContext('2d'), w2, h2, { paper: paper.sheet, only: [st] }); return cc; });
  const liveTex = new THREE.CanvasTexture(live); liveTex.colorSpace = THREE.SRGBColorSpace;
  const TIMES = { sheet: [0, 0.01], border: [0.1, 1.2], wash: [0.7, 1.1], rivers: [1.1, 1.2], coast: [1.8, 1.0], lanka: [2.4, 0.6], symbols: [2.6, 1.2], stations: [3.1, 1.6], labels: [3.8, 0.8], title: [4.1, 0.8], compass: [4.6, 0.6] };
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(MW * 6, MD * 6), paperMaterial({ color: '#7a3226', map: paper.map, normalMap: paper.normalMap }));
  cloth.rotation.x = -Math.PI / 2; cloth.position.y = -0.03; cloth.receiveShadow = true; cloth.userData.noStyle = true; scene.add(cloth); clothMesh = cloth;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(MW, MD), paperMaterial({ map: liveTex, normalMap: paper.normalMap, normalScale: 0.5 }));
  const t0 = performance.now();
  const ink = () => {
    const t = (performance.now() - t0) / 1000;
    lg.clearRect(0, 0, w2, h2);
    SKETCH_STAGES.forEach((st, i) => {
      const [a, d] = TIMES[st], p = Math.min(1, Math.max(0, (t - a) / d)); if (p <= 0) return;
      if (p >= 1) lg.drawImage(layers[i], 0, 0); else { lg.save(); stageMask(lg, st, p, w2, h2); lg.drawImage(layers[i], 0, 0); lg.restore(); }
    });
    liveTex.needsUpdate = true;
    if (t < 5.4) requestAnimationFrame(ink); else { g.material.map = tex; g.material.needsUpdate = true; setTimeout(() => liveTex.dispose(), 500); }
  };
  requestAnimationFrame(ink);
  g.rotation.x = -Math.PI / 2; g.position.set((MAP.x0 + MAP.x1) / 2, 0, (MAP.z0 + MAP.z1) / 2); g.receiveShadow = true; g.userData.role = 'page'; scene.add(g);
}

// ---- colour patches that drop onto the page (the world being painted in) ------------------------------------------
const TILE_COLORS = {
  kosala: ['#cfc76e', '#bdbf66', '#d6bf62', '#c4cc7a'], forest: ['#7e9a52', '#6f8c4a', '#8aa25c', '#73944c'], rocky: ['#c6a67a', '#b9986c', '#d0b088', '#c09e70'],
  coast: ['#a9b066', '#9eaa5e', '#b4b870'], sand: ['#ecd6a2', '#e4ca90', '#f1dfb0'], lanka: ['#d8b65e', '#cca650', '#e0c070'], sea: null,
};
function waterTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.drawImage(paper.sheet, 0, 0, 512, 512); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#3e98a2'; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = 'source-over'; const r = rng(4);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, s = 10 + r() * 14; g.strokeStyle = r() < 0.6 ? 'rgba(240,236,214,0.55)' : 'rgba(30,90,100,0.45)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, s, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 9, 1 / 9); return t;
}
let waterMat, sandMat;
const matCache = new Map();
const tileMat = (color) => { if (!matCache.has(color)) matCache.set(color, paperMaterial({ color, map: paper.map, normalMap: paper.normalMap, normalScale: 0.75 })); return matCache.get(color); };
const edgeCache = new Map();
function edgeMat(mat) {   // the cut edge of a coloured sheet: paler, where the fibre core shows through the dye
  if (!edgeCache.has(mat)) edgeCache.set(mat, paperMaterial({ color: '#' + mat.color.clone().lerp(new THREE.Color('#fff3dc'), 0.55).getHexString(), normalMap: paper.normalMap, normalScale: 0.4 }));
  return edgeCache.get(mat);
}
const drops = [];
/** a sheet of card cut to an outline, lying on the page: its top at y, a real thickness, a pale cut edge, a shadow */
function polyMesh(pts, mat, y, thick = 0.03) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-Math.PI / 2);
  const flat = new THREE.ShapeGeometry(shape); flat.rotateX(-Math.PI / 2); flat.translate(0, thick, 0);   // the top face alone (wool's knit layer)
  const m = new THREE.Mesh(geo, [mat, edgeMat(mat)]); m.position.y = y - thick; m.receiveShadow = true; m.castShadow = true; m.visible = false;
  m.userData.role = 'ground'; m.userData.flatGeo = flat; return m;
}
/** a hand-cut outline: a soft, lopsided round with the small facets scissors leave */
function cutOutline(r, rad, n = 22) {
  const ph = r() * 6.28, h2 = r() * 6.28, h3 = r() * 6.28, a2 = 0.07 + r() * 0.07, a3 = 0.04 + r() * 0.05, pts = [];
  for (let k = 0; k < n; k++) { const a = ph + k / n * Math.PI * 2, rr = rad * (1 + a2 * Math.sin(2 * a + h2) + a3 * Math.sin(3 * a + h3) + (r() - 0.5) * 0.04); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  return pts;
}
function buildPatches() {
  const r = rng(21), cell = 3.4; let i = 0;
  for (let gz = MAP.z0 + 1; gz < MAP.z1; gz += cell) for (let gx = MAP.x0 + 1; gx < MAP.x1; gx += cell) {
    const cx = gx + (r() - 0.5) * 1.4, cz = gz + (r() - 0.5) * 1.4, b = biome(cx, cz);
    const pts = cutOutline(r, 2.3 + r() * 0.5);
    const cols = TILE_COLORS[b], mat = cols ? tileMat(cols[Math.floor(r() * cols.length)]) : waterMat;
    const m = polyMesh(pts, mat, 0.03 + (i++ % 8) * 0.0055); m.position.x = cx; m.position.z = cz; scene.add(m);
    drops.push({ x: cx, z: cz, mesh: m, t: -1, y: m.position.y, spin: (r() - 0.5) * 2 });
  }
  for (const k in RIVERS) {
    const R = RIVERS[k], P = R.pts, n = P.length;
    const side = (i, s, pad) => { const [ax, az] = P[Math.max(0, i - 1)], [bx, bz] = P[Math.min(n - 1, i + 1)], L = Math.hypot(bx - ax, bz - az) || 1; const hw = (R.hw(i / (n - 1)) + pad) * s; return [P[i][0] - (bz - az) / L * hw, P[i][1] + (bx - ax) / L * hw]; };
    for (let i = 0; i < n - 1; i += 3) {
      const ids = []; for (let q = i; q <= Math.min(n - 1, i + 4); q++) ids.push(q);
      for (const [pad, mat, y, th] of [[0.7, sandMat, 0.075, 0.02], [0, waterMat, 0.09, 0.012]]) {
        const pts = [...ids.map((q) => side(q, 1, pad)), ...[...ids].reverse().map((q) => side(q, -1, pad))];
        const m = polyMesh(pts, mat, y, th); scene.add(m);
        const [mx, mz] = P[Math.min(n - 1, i + 2)]; drops.push({ x: mx, z: mz, mesh: m, t: -1, y: m.position.y, spin: 0, flow: true });
      }
    }
  }
}

// ---- prototypes: every kind printed in a few variants (cut once, cloned) ------------------------------------------
const protos = {}, glowMats = new Set();
const PLAN = [['mango', 3], ['sal', 3], ['banyan', 2], ['palm', 3], ['ashoka', 2], ['bush', 3], ['rock', 3], ['boulders', 1], ['hills', 3], ['rockhills', 2], ['reeds', 2], ['lotus', 1], ['marigolds', 2], ['deer', 2], ['peacock', 1], ['monkey', 1], ['elephant', 1], ['cow', 1], ['hut', 2], ['house', 3], ['diya', 1], ['wave', 3], ['boat', 3], ['stone', 3], ['stepping', 2]];
async function cutPaper(onProgress) {
  const jobs = [];
  for (const [k, n] of PLAN) for (let v = 0; v < n; v++) jobs.push(() => { (protos[k] ||= []).push(KINDS[k](rng(100 + v * 31 + k.length), v + 1)); });
  jobs.push(() => { protos.goldenDeer = [KINDS.deer(rng(7), 9, true)]; });
  for (const id of ['rama', 'sita', 'lakshmana', 'hanuman', 'shabari', 'guha', 'sitaCaptive', 'dasharatha', 'kaikeyi', 'manthara', 'janaka', 'vishwamitra', 'parashurama', 'bharata', 'shurpanakha', 'ravana', 'sugriva', 'jambavan', 'vibhishana', 'kumbhakarna', 'indrajit', 'nala', 'kausalya', 'shatrughna', 'bharadwaja', 'agastya', 'angada', 'mandodari', 'vali']) jobs.push(() => { protos[id] = [figure(id, 3)]; });
  for (const k of ['palace', 'gopuram', 'sandals', 'bow', 'pushpaka', 'jatayu']) jobs.push(() => { protos[k] = [LANDMARKS[k](1)]; });
  jobs.push(() => { protos.effigy = [LANDMARKS.ravana(1)]; });
  jobs.push(() => { protos.lankaTower = [LANDMARKS.lankaTower(1, 6), LANDMARKS.lankaTower(2, 8), LANDMARKS.lankaTower(3, 5)]; });
  jobs.push(() => { protos.ajanta = [LANDMARKS.ajantaShip(1)]; });
  jobs.push(() => { protos.barge = [LANDMARKS.peacockBarge(1)]; });
  jobs.push(() => { protos.bird = [bird(1)]; });
  const t0 = performance.now();
  const yieldNow = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });   // not throttled in background tabs, unlike setTimeout
  for (let i = 0; i < jobs.length; i++) { try { jobs[i](); } catch (e) { console.warn('Setu: a piece could not be cut and was left out', e); } onProgress(i + 1, jobs.length); await yieldNow(); }
  console.info(`Setu: cut ${jobs.length} pieces in ${Math.round(performance.now() - t0)} ms`);
  for (const k in protos) for (const p of protos[k]) p.traverse((o) => { if (o.isMesh) { o.castShadow = k !== 'bird'; o.receiveShadow = true; for (const m of [].concat(o.material)) if (m.emissiveMap) glowMats.add(m); } });
}
const pick = (k, r) => { const a = protos[k] && protos[k].length ? protos[k] : protos.bush; return a[Math.floor(r() * a.length)].clone(); };

// ---- glow sprites: a diya's flame, a sky lantern ------------------------------------------------------------------
function glowTexture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (kind === 'lantern') {
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,200,110,0.55)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#ffb04a'; g.beginPath(); g.moveTo(48, 44); g.lineTo(80, 44); g.lineTo(76, 88); g.lineTo(52, 88); g.closePath(); g.fill();
    g.fillStyle = '#fff0c0'; g.beginPath(); g.ellipse(64, 70, 8, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8402a'; g.fillRect(47, 42, 34, 5); g.fillRect(51, 86, 26, 4);
  } else {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.18, 'rgba(255,190,90,0.85)'); gr.addColorStop(0.5, 'rgba(255,140,50,0.22)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let flameMat, lanternMat, ringMat;
function ringTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(200,64,42,0.95)'; g.lineWidth = 10; g.setLineDash([18, 12]); g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 120); gr.addColorStop(0, 'rgba(226,165,49,0.35)'); gr.addColorStop(1, 'rgba(226,165,49,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- the path ----------------------------------------------------------------------------------------------------
let PATH = null;
function makePath(raw) {
  let p = raw.slice();
  for (let it = 0; it < 3; it++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); p = q; }
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) if (Math.hypot(p[i][0] - out[out.length - 1][0], p[i][1] - out[out.length - 1][1]) >= 0.5) out.push(p[i]);
  const s = [0]; for (let i = 1; i < out.length; i++) s.push(s[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, s, len: s[s.length - 1] };
}
function posAt(S) {
  const { pts, s } = PATH; S = Math.max(0, Math.min(PATH.len, S));
  let lo = 0, hi = s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; s[m] <= S ? lo = m : hi = m; }
  const t = (S - s[lo]) / Math.max(1e-6, s[hi] - s[lo]);
  return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t, Math.atan2(pts[hi][0] - pts[lo][0], pts[hi][1] - pts[lo][1])];
}
function nearestS(x, z) { let best = 1e9, bs = 0; const { pts, s } = PATH; for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < best) { best = d; bs = s[i]; } } return [Math.sqrt(best), bs]; }
function ribbon(pts, w0, y, brush = false) {
  const pos = [], idx = [], n = pts.length;
  for (let i = 0; i < pts.length; i++) {
    const w = brush ? w0 * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.min(i, n - 1 - i) / 14 + 0.02)), 0.6)) * (0.82 + 0.18 * Math.sin(i * 0.37) * Math.sin(i * 0.11 + 1)) : w0;   // a brush: pressure at the ends, a little wobble
    const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L * w / 2, nz = (bx - ax) / L * w / 2;
    pos.push(pts[i][0] + nx, y, pts[i][1] + nz, pts[i][0] - nx, y, pts[i][1] - nz);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ink = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#b23a22', transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })); ink.renderOrder = 2; scene.add(ink);
const trailMat = paperMaterial({ color: '#e59a3e', map: paper.map, normalMap: paper.normalMap, normalScale: 0.6, side: THREE.DoubleSide });   // the road walked: saffron paper laid over the kraft
let trail = null;
// ---- the road: a raised strip of torn kraft card with a pale cut edge and a cream stitch down the middle -----------
const ROAD_H = 0.14;
const roadMats = [paperMaterial({ color: '#b07a40', map: paper.map, normalMap: paper.normalMap, normalScale: 0.9 }), paperMaterial({ color: '#f1e2c2', normalMap: paper.normalMap, normalScale: 0.4 })];
const stitchMat = paperMaterial({ color: '#fbf3e2' });
const road = new THREE.Group(); scene.add(road);
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function roadRuns(pts) {   // the road breaks where it crosses water: the boat and the Setu carry them there
  const runs = []; let cur = [];
  for (const p of pts) { if (isWater(p[0], p[1], 0.2)) { if (cur.length > 2) runs.push(cur); cur = []; } else cur.push(p); }
  if (cur.length > 2) runs.push(cur); return runs;
}
function ribbonRuns(runs, w, y) {   // several ribbons in one geometry (the walked road, broken at the water)
  const pos = [], idx = [];
  for (const run of runs) { const g = ribbon(run, w, y), o = pos.length / 3; pos.push(...g.attributes.position.array); for (const i of g.index.array) idx.push(i + o); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function roadStrip(pts, w, k0) {   // one run: a top face and two cut walls, each edge torn a little differently
  const top = [], tuv = [], wall = [], n = pts.length;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(n - 1, i + 1)], len = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / len, nz = (bx - ax) / len;
    const taper = Math.min(1, Math.min(i, n - 1 - i) / 3 + 0.35), k = k0 + i;
    const wl = w / 2 * taper * (1 + 0.07 * Math.sin(k * 1.9) + 0.09 * (hash(k) - 0.5)), wr = w / 2 * taper * (1 + 0.07 * Math.sin(k * 1.3 + 2) + 0.09 * (hash(k + 999) - 0.5));
    L.push([pts[i][0] + nx * wl, pts[i][1] + nz * wl]); R.push([pts[i][0] - nx * wr, pts[i][1] - nz * wr]);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = L[i], b = R[i], c = L[i + 1], d = R[i + 1];
    for (const [x, z] of [a, b, c, b, d, c]) { top.push(x, ROAD_H, z); tuv.push(x, -z); }
    for (const [p, q, flip] of [[a, c, false], [b, d, true]]) {   // the walls face outward
      const v = [[p, 0], [p, ROAD_H], [q, 0], [p, ROAD_H], [q, ROAD_H], [q, 0]];
      for (const [[x, z], y] of flip ? v.reverse() : v) wall.push(x, y, z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...top, ...wall], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([...tuv, ...new Array(wall.length / 3 * 2).fill(0)], 2));
  g.addGroup(0, top.length / 3, 0); g.addGroup(top.length / 3, wall.length / 3, 1); g.computeVertexNormals();
  const m = new THREE.Mesh(g, roadMats); m.castShadow = m.receiveShadow = true; return m;
}
function stitches(pts) {   // a dashed cream stitch: short slips of paper every 0.75 units along the middle
  const pos = [], n = pts.length; let acc = 0;
  for (let i = 1; i < n - 1; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / len, tz = (bz - az) / len;
    acc += Math.hypot(pts[i][0] - ax, pts[i][1] - az) / 2; if (acc < 0.75) continue; acc = 0;
    const [x, z] = pts[i], hl = 0.17, hw = 0.035, y = ROAD_H + 0.012;
    const c = [[x - tx * hl + tz * hw, z - tz * hl - tx * hw], [x + tx * hl + tz * hw, z + tz * hl - tx * hw], [x + tx * hl - tz * hw, z + tz * hl + tx * hw], [x - tx * hl - tz * hw, z - tz * hl + tx * hw]];
    for (const k of [0, 2, 1, 0, 3, 2]) pos.push(c[k][0], y, c[k][1]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, stitchMat);
}
function buildRoad(pts) {
  for (const m of [...road.children]) { m.geometry.dispose(); road.remove(m); }
  if (!pts || pts.length < 3) return;
  let k = 0; for (const run of roadRuns(pts)) { road.add(roadStrip(run, 1.4, k)); road.add(stitches(run)); k += run.length; }
}

// ---- the world placed along a path --------------------------------------------------------------------------------
const world = new THREE.Group(); scene.add(world);
const fx = new THREE.Group(); scene.add(fx);          // sprites: flames, lanterns, station rings
let pops = [], stones = [], diyas = [], ships = [], walkers = [], birds = [], lanterns = [], rings = [], stationsOnPath = [];
let goldenDeer = null, ravana = null, pushpaka = null, pond = null;
const WEIGHTS = {
  kosala: [['mango', 30], ['house', 14], ['cow', 8], ['bush', 14], ['marigolds', 12], ['elephant', 3], ['rock', 4], ['peacock', 4], ['banyan', 5]],
  forest: [['sal', 34], ['banyan', 9], ['mango', 9], ['bush', 14], ['deer', 7], ['peacock', 6], ['hut', 3], ['rock', 6], ['hills', 3]],
  rocky: [['boulders', 22], ['rock', 18], ['monkey', 10], ['bush', 10], ['mango', 10], ['rockhills', 6], ['sal', 6]],
  coast: [['palm', 40], ['bush', 14], ['hut', 7], ['marigolds', 10], ['rock', 8]],
  sand: [['palm', 16], ['rock', 8], ['boat', 4]],
  lanka: [['ashoka', 30], ['lankaTower', 18], ['bush', 10], ['peacock', 5], ['palm', 10], ['marigolds', 8]],
  sea: [['wave', 10]],
};
const SWAY = { mango: 0.8, sal: 0.6, banyan: 0.4, palm: 1.0, ashoka: 0.6, bush: 0.4, reeds: 0.9, lotus: 0.5, marigolds: 0.5 };
const NAMES = {
  mango: ['Mango tree', 'आम'], sal: ['Sal tree', 'साल'], banyan: ['Banyan tree', 'बरगद'], palm: ['Coconut palm', 'नारियल'], ashoka: ['Ashoka tree', 'अशोक'],
  bush: ['Flowering bush', 'झाड़ी'], rock: ['Rock', 'शिला'], boulders: ['Boulders of Kishkindha', 'शिलाएँ'], hills: ['Chitrakoot hills', 'चित्रकूट पर्वत'], rockhills: ['Rishyamukha hills', 'ऋष्यमूक'],
  reeds: ['Reeds', 'सरकंडे'], lotus: ['Lotus', 'कमल'], marigolds: ['Marigolds', 'गेंदा'], deer: ['Spotted deer', 'चीतल'], peacock: ['Peacock', 'मोर'], monkey: ['Vanara', 'वानर'],
  elephant: ['Royal elephant', 'हाथी'], cow: ['Cow', 'गाय'], hut: ['Forest hut', 'कुटिया'], house: ['Village house', 'घर'], diya: ['Diya', 'दीया'], wave: ['Wave', 'लहर'], boat: ['Boat', 'नाव'],
  stone: ['Setu stone, written with Rama’s name', 'राम'], stepping: ['Stepping stone', 'पत्थर'], goldenDeer: ['Maricha, the golden deer', 'मारीच'], palace: ['Palace', 'राजमहल'],
  gopuram: ['Ramanathaswamy temple', 'रामनाथस्वामी मंदिर'], sandals: ['Rama’s sandals', 'पादुका'], bow: ['Shiva’s bow, Pinaka', 'पिनाक'], ravana: ['Ravana', 'रावण'], jatayu: ['Jatayu', 'जटायु'],
  shabari: ['Shabari', 'शबरी'], guha: ['Guha the boatman', 'गुह'], lankaTower: ['Golden Lanka', 'स्वर्ण लंका'],
  rama: ['Rama', 'राम'], sita: ['Sita', 'सीता'], sitaCaptive: ['Sita in the Ashoka grove', 'अशोक वाटिका में सीता'], dasharatha: ['King Dasharatha', 'राजा दशरथ'], kaikeyi: ['Queen Kaikeyi', 'रानी कैकेयी'], manthara: ['Manthara', 'मंथरा'],
  janaka: ['King Janaka', 'राजा जनक'], vishwamitra: ['Sage Vishwamitra', 'विश्वामित्र'], parashurama: ['Parashurama', 'परशुराम'], bharata: ['Bharata', 'भरत'], shurpanakha: ['Shurpanakha', 'शूर्पणखा'],
  ravana: ['Ravana', 'रावण'], sugriva: ['Sugriva', 'सुग्रीव'], jambavan: ['Jambavan', 'जाम्बवान'], vibhishana: ['Vibhishana', 'विभीषण'], kumbhakarna: ['Kumbhakarna', 'कुम्भकर्ण'], indrajit: ['Indrajit', 'इन्द्रजीत'],
  nala: ['Nala, builder of the Setu', 'नल'], sampati: ['Sampati', 'सम्पाति'], kausalya: ['Queen Kausalya', 'रानी कौशल्या'], shatrughna: ['Shatrughna', 'शत्रुघ्न'], bharadwaja: ['Sage Bharadwaja', 'भरद्वाज'], agastya: ['Sage Agastya', 'अगस्त्य'], angada: ['Angada', 'अंगद'], mandodari: ['Queen Mandodari', 'मंदोदरी'], lakshmana: ['Lakshmana', 'लक्ष्मण'], hanuman: ['Hanuman', 'हनुमान'],
  ajanta: ['Ship from the Ajanta murals', 'प्राचीन जहाज़'], barge: ['Mayurpankhi, the peacock barge', 'मयूरपंखी'], pushpaka: ['Pushpaka Vimana', 'पुष्पक विमान'],
};
const tagName = (kind, station) => kind === 'palace' ? (station === 'mithila' ? ['Janaka’s palace', 'जनक महल'] : ['Palace of Ayodhya', 'अयोध्या राजमहल']) : NAMES[kind];
function tag(obj, kind, station = null, pop = null) { const n = tagName(kind, station); if (n) obj.userData.tag = { name: n[0], dev: n[1], kind, pop }; }

function choose(list, r) { let t = list.reduce((a, [, w]) => a + w, 0) * r(); for (const [k, w] of list) { if ((t -= w) <= 0) return k; } return list[0][0]; }
function addPop(node, x, z, { yaw = 0, scale = 1, kind = '', size = 0.4, station = null, y = 0 } = {}) {
  node.scale.setScalar(scale);
  const h = hinge(node, { at: new THREE.Vector3(x, y, z), yaw, open: 0, size });
  h.group.visible = false; world.add(h.group);
  const p = { h, x, z, kind, station, done: false, swayK: SWAY[kind] ?? 0, wiggle: 0, hop: 0, hold: null };
  tag(h.group, kind, station, p);
  pops.push(p); return p;
}
const lifeSys = createWorldLife({ scene, camera });
function clearWorld() {
  lifeSys.clear(); ravanaThief = sitaGrove = null; if (flight) flight = null;
  world.clear(); fx.clear();
  pops = []; stones = []; diyas = []; ships = []; walkers = []; birds = []; lanterns = []; rings = [];
  goldenDeer = ravana = pushpaka = pond = null;
  for (const d of drops) { d.t = -1; d.mesh.visible = false; }
  if (trail) { scene.remove(trail); trail = null; }
  buildRings();
}
function buildRings() {   // the places of the story, pulsing on the map while you choose or draw
  for (const st of STATIONS) { const s = new THREE.Sprite(ringMat); s.position.set(st.x, 0.6, st.z); s.scale.setScalar(7); s.material.depthWrite = false; s.userData.st = st; fx.add(s); rings.push(s); }
}
function placeWorld() {
  clearWorld();
  const r = rng(Math.floor(PATH.len * 13) + 5);
  stationsOnPath = [];
  for (const st of STATIONS) { const [d, s] = nearestS(st.x, st.z); st.onPath = d < 7.5; st.s = s; st.seen = false; if (st.onPath) stationsOnPath.push(st); }
  stationsOnPath.sort((a, b) => a.s - b.s);
  const nearStation = (x, z, d) => STATIONS.some((s) => Math.hypot(s.x - x, s.z - z) < d);
  // landmarks
  for (const st of STATIONS) {
    const KEY = ['palace', 'bow', 'guha', 'boat', 'sandals', 'goldenDeer', 'shabari', 'gopuram', 'ravana', 'hills', 'rockhills', 'jatayu', 'sitaCaptive', 'dasharatha', 'kaikeyi', 'manthara', 'janaka', 'vishwamitra', 'parashurama', 'bharata', 'shurpanakha', 'sugriva', 'jambavan', 'vibhishana', 'kumbhakarna', 'indrajit', 'nala', 'kausalya', 'shatrughna', 'bharadwaja', 'agastya', 'angada', 'mandodari'];
    const L = (k, dx, dz, o = {}) => {   // keep the road clear: dressing that lands on the path moves off it, or is left out
      let x = st.x + dx, z = st.z + dz; const [d, s] = nearestS(x, z);
      if (d < 2.6) { if (!KEY.includes(k)) return null; const [px, pz, yaw] = posAt(s), sd = Math.sign((x - px) * Math.cos(yaw) - (z - pz) * Math.sin(yaw)) || 1; x = px + Math.cos(yaw) * 3 * sd; z = pz - Math.sin(yaw) * 3 * sd; }
      return addPop(pick(k, r), x, z, { kind: k, size: 0.7, station: st.id, ...o });
    };
    const C2 = (id, dx, dz, o = {}) => { const p = L(id, dx, dz, { scale: 1.3, size: 0.5, ...o }); if (p && o.hold) p.hold = o.hold; return p; };
    if (st.id === 'mithila') { C2('janaka', 2.4, -1.6); C2('vishwamitra', -3.0, 0.4); C2('parashurama', 4.0, 1.4, { hold: 'mithila:3' }); L('palace', 0, -5, { scale: 0.75, size: 0.9 }); L('bow', 0, -0.5, { scale: 1.1 }); for (const [dx, dz] of [[-5.5, -1], [5.5, -1.5]]) L('house', dx, dz, { yaw: (r() - 0.5) * 0.5 }); L('marigolds', -2.5, 1.5); L('marigolds', 2.5, 1.6); }
    if (st.id === 'ayodhya') { C2('dasharatha', -1.8, -0.6); C2('kausalya', -3.4, 0.3); C2('kaikeyi', 1.6, -0.9); C2('manthara', 3.3, 0.4); C2('shatrughna', -5.0, 1.0); L('palace', 0, -3.5, { size: 0.9 }); for (const [dx, dz] of [[-6, -1], [5.5, -1.5], [-4, 2.5], [4.5, 2.8]]) L('house', dx, dz, { yaw: (r() - 0.5) * 0.5 }); L('elephant', 7, 1.5, { yaw: -0.3 }); }
    if (st.id === 'ganga') { L('boat', 1.5, 0.3, { scale: 1.3, size: 0.5 }); L('guha', -1.8, -2.6, { scale: 1.3 }); L('banyan', -5, -3.5); L('reeds', 3.5, -1.8); }
    if (st.id === 'prayag') { C2('bharadwaja', -1.6, -1.2); L('hut', 2.6, -2.2, { yaw: -0.3 }); L('banyan', -4.2, -3.4); L('lotus', 0.5, 2.6, { y: 0.1, size: 0.25 }); }
    if (st.id === 'agastya') { C2('agastya', 1.4, -1.0); L('hut', -2.6, -2.0, { yaw: 0.3 }); for (const dx of [-5, 4.5]) L('sal', dx, -3.5); L('deer', 3.6, 1.6, { yaw: -0.4 }); }
    if (st.id === 'rishyamukha') { for (let k = 0; k < 3; k++) L('rockhills', (k - 1) * 1.3, -4.6 - k * 1.4, { size: 0.9 }); C2('sugriva', -1.4, -0.4); L('boulders', 3.2, -0.6); L('monkey', 2.0, 1.6); }
    if (st.id === 'ashokavatika') { for (const [dx, dz] of [[-4, -2.5], [-1.5, -4], [1.8, -3.6], [4.2, -2.2], [-5.2, 0.8], [5.4, 1.2]]) L('ashoka', dx, dz); sitaGrove = C2('sitaCaptive', 0.6, -1.2); L('marigolds', -2, 1.8); L('marigolds', 2.4, 1.9); }
    if (st.id === 'chitrakoot') { C2('bharata', 2.0, 1.4, { hold: 'chitrakoot:0' }); for (let k = 0; k < 3; k++) L('hills', (k - 1) * 1.2, -5 - k * 1.6, { size: 0.9, scale: 1.1 - k * 0.05 }); L('sandals', 0, 0.5); L('hut', 4, -1, { yaw: -0.4 }); }
    if (st.id === 'panchavati') { C2('shurpanakha', -3.6, 1.3); ravanaThief = C2('ravana', 2.8, -0.4, { hold: 'panchavati:1' }); L('hut', -2.5, -1.8, { yaw: 0.3 }); for (const dx of [-5.5, 3.5, 5.5, -4, 1]) L('banyan', dx, -4.5 - r() * 2); goldenDeer = L('goldenDeer', 3.2, 1.5, { yaw: -0.5, scale: 1.2 }); }
    if (st.id === 'jatayu') { L('jatayu', 0.5, -2.5, { scale: 1.15 }); L('rock', -3, -1.5); L('rock', 3.5, -1); }
    if (st.id === 'pampa') {
      const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; pts.push([st.x - 3 + Math.cos(a) * 3.2 * (1 + 0.08 * Math.sin(a * 3)), st.z - 2.4 + Math.sin(a) * 2.2]); }
      pond = polyMesh(pts, waterMat, 0.1, 0.015); world.add(pond); drops.push({ x: st.x - 3, z: st.z - 2.4, mesh: pond, t: -1, y: pond.position.y, spin: 0, flow: true, temp: true });
      for (const [dx, dz] of [[-4.5, -2.5], [-2, -3], [-3.2, -1.4]]) L('lotus', dx, dz, { y: 0.1, size: 0.25 });
      L('shabari', 1.8, -0.6, { scale: 1.3 }); L('hut', 4, -2.5, { yaw: -0.3 }); L('bush', 3.2, 0.8);
    }
    if (st.id === 'kishkindha') { C2('angada', 1.6, 1.8); C2('jambavan', -2.2, 2.2); { const s = L('jatayu', 5.0, 1.5, { scale: 0.75, kind: 'sampati' }); if (s) s.hold = 'kishkindha:2'; } for (let k = 0; k < 3; k++) L('rockhills', (k - 1) * 1.4, -5 - k * 1.5, { size: 0.9 }); for (const [dx, dz] of [[-3, 1], [2.5, 2], [4, -1], [-1, -1.5]]) L('monkey', dx, dz, { yaw: (r() - 0.5) * 0.6 }); L('boulders', -5, -1); }
    if (st.id === 'rameswaram') { C2('vibhishana', 3.4, 1.6, { hold: 'rameswaram:2' }); C2('nala', -3.4, 2.4); L('gopuram', 0, -2.5, { size: 0.9, scale: 1.1 }); for (const dx of [-4, 4]) L('palm', dx, -1); for (const [dx, dz] of [[-2.5, 1.5], [2.8, 1.2]]) L('monkey', dx, dz); }
    if (st.id === 'lanka') { [[0, -2, 1], [-3.5, -1, 0], [3.5, -0.5, 2], [-6, 1, 2], [6.5, 1.5, 0], [1.5, -4.5, 1]].forEach(([dx, dz, v]) => addPop(protos.lankaTower[v].clone(), st.x + dx, st.z + dz, { kind: 'lankaTower', size: 0.8, station: 'lanka' })); ravana = C2('ravana', -1.2, 2.2, { scale: 2.6, size: 0.9 }); C2('kumbhakarna', -6.8, 0.8, { scale: 3.0, size: 0.9, hold: 'lanka:0' }); C2('indrajit', 4.6, 2.6, { scale: 1.6, hold: 'lanka:0' }); C2('mandodari', 2.4, -1.4); }
  }
  // the fill
  const ph = [r() * 6, r() * 6];
  const lush = (x, z) => 0.55 + 0.3 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.16 + ph[1]) + 0.15 * Math.sin(x * 0.31 - z * 0.23);
  const cell = 3.1;
  for (let gz = MAP.z0 + 2; gz < MAP.z1 - 1; gz += cell) for (let gx = MAP.x0 + 2; gx < MAP.x1 - 1; gx += cell) {
    const x = gx + (r() - 0.5) * cell * 0.8, z = gz + (r() - 0.5) * cell * 0.8, b = biome(x, z);
    const [dp] = nearestS(x, z); if (dp < 2.4 || nearStation(x, z, 7.5)) continue;
    const riv = riverAt(x, z, 2.2), wet = riverAt(x, z, 0.2) || inSea(x, z);
    if (riv && !wet) { if (r() < 0.55) addPop(pick('reeds', r), x, z, { kind: 'reeds', yaw: (r() - 0.5) * 0.6 }); continue; }
    if (riverAt(x, z, -0.4)) { if (r() < 0.25) addPop(pick('lotus', r), x, z, { kind: 'lotus', y: 0.1, size: 0.25 }); continue; }
    if (wet && b !== 'sea') continue;
    if (b === 'sea') { if (r() < 0.22) addPop(pick('wave', r), x, z, { kind: 'wave', y: 0.05, yaw: (r() - 0.5) * 0.3 }); continue; }
    if (r() > lush(x, z) + 0.15) continue;
    const k = choose(WEIGHTS[b], r), big = ['hills', 'rockhills'].includes(k);
    addPop(pick(k, r), x, z, { kind: k, yaw: big ? (r() - 0.5) * 0.3 : (r() - 0.5) * 0.7, scale: 0.85 + r() * 0.3, size: big ? 0.9 : 0.4 });
    if (r() < 0.35 && b !== 'sand') { const kk = choose([['bush', 3], ['marigolds', 2], ['rock', 2]], r); addPop(pick(kk, r), x + (r() - 0.5) * 2, z + 0.9 + r(), { kind: kk, scale: 0.6 + r() * 0.3, yaw: (r() - 0.5) * 0.6 }); }
  }
  // along the path: Setu stones on the sea (stepping stones in rivers), vanaras beside the Setu, diyas on dry land
  let lastDiya = -99, side = 1, n = 0;
  for (let S = 0.4; S < PATH.len; S += 0.95) {
    const [x, z, yaw] = posAt(S);
    if (isWater(x, z, 0.4)) {
      const sea = inSea(x, z), st = pick(sea ? 'stone' : 'stepping', r);
      st.rotation.set(-Math.PI / 2, 0, r() * 6.28); st.scale.setScalar(sea ? 1.35 : 1.1); st.position.set(x, -1.5, z); st.visible = false; world.add(st);
      stones.push({ node: st, s: S, t: -1 }); tag(st, sea ? 'stone' : 'stepping');
      if (sea && ++n % 4 === 0) { side = -side; addPop(pick('monkey', r), x + Math.cos(yaw) * 1.6 * side, z - Math.sin(yaw) * 1.6 * side, { kind: 'monkey', y: 0.12, yaw: (r() - 0.5) * 0.5, scale: 0.9 }); }
    } else if (S - lastDiya > 4.2) {
      lastDiya = S; side = -side;
      const dx = Math.cos(yaw) * 1.5 * side, dz = -Math.sin(yaw) * 1.5 * side;
      const d = addPop(pick('diya', r), x + dx, z + dz, { kind: 'diya', size: 0.2, scale: 1.2 });
      const fl = new THREE.Sprite(flameMat.clone()); fl.position.set(x + dx, 1.45, z + dz); fl.scale.setScalar(2.6); fl.material.opacity = 0; fx.add(fl);
      d.flame = fl; d.lit = 0; d.want = 0; d.s = S; diyas.push(d);
    }
  }
  // ships of the southern sea
  for (const [k, z0, x0, x1, sp] of [['ajanta', 34.5, -58, -6, 1.1], ['barge', 33, 34, 60, 0.9]]) { const node = protos[k][0].clone(); node.visible = false; world.add(node); ships.push({ node, z0, x0, x1, sp, x: (x0 + x1) / 2, dir: -1, shown: false, rise: 0 }); tag(node, k); }
  // travellers
  walkers = ['rama', 'sita', 'lakshmana'].map((id, i) => ({ id, gap: i * 2.1, node: protos[id][0].clone() }));
  walkers.push({ id: 'hanuman', gap: 6.3, node: protos.hanuman[0].clone(), waiting: true });
  for (const w of walkers) { w.flip = 1; w.hop = 0; w.node.scale.setScalar(1.35); w.h = hinge(w.node, { open: 0, size: 0.5 }); w.h.group.visible = false; world.add(w.h.group); tag(w.h.group, w.id, null, w); }
  // a flock of paper birds
  for (let i = 0; i < 7; i++) { const b = protos.bird[0].clone(); b.visible = false; world.add(b); birds.push({ node: b, a: i * 0.35, r: 9 + i * 0.8, h: 8 + (i % 3) * 0.7, ph: i * 0.9 }); }
  trail = new THREE.Mesh(new THREE.BufferGeometry(), trailMat); trail.receiveShadow = true; scene.add(trail);
  applyStyle([world], state.style, { role: (o) => o.userData.role || 'piece' });
  woolDecor();
  lifeSys.rebuild(pops);
}

// ---- moods: dawn to the night of the lamps ------------------------------------------------------------------------
const MOODS = [
  { at: 0.0, key: '#ffd2a8', ki: 2.6, dir: [-0.85, 0.7, 0.5], fill: '#d0c8e0', fi: 0.85, sky: '#ffe8cc', gnd: '#a08a70', si: 0.45, exp: 0.84, haze: '#e8c8a0', shadow: '#3a200c', vig: 0.06, bg: '#3a1c16' },
  { at: 0.25, key: '#fff0d8', ki: 3.0, dir: [-0.8, 0.95, 0.55], fill: '#ecdcc4', fi: 0.95, sky: '#fff2dc', gnd: '#b39a78', si: 0.42, exp: 0.8, haze: '#e6cfa0', shadow: '#3a200c', vig: 0.06, bg: '#3a1c16' },
  { at: 0.62, key: '#ffc27a', ki: 3.2, dir: [-0.85, 0.55, 0.5], fill: '#c0bcd8', fi: 0.8, sky: '#ffe2c0', gnd: '#8a7a70', si: 0.42, exp: 0.86, haze: '#e6c08a', shadow: '#3c1c10', vig: 0.08, bg: '#34171a' },
  { at: 0.84, key: '#ff9e7a', ki: 2.5, dir: [-0.87, 0.42, 0.5], fill: '#7468b0', fi: 1.15, sky: '#b09ad0', gnd: '#5a4a78', si: 0.95, exp: 1.0, haze: '#c98fa0', shadow: '#1e2050', vig: 0.12, bg: '#24162e' },
  { at: 1.0, key: '#b8c6f4', ki: 1.9, dir: [-0.7, 0.8, 0.4], fill: '#6f86cc', fi: 1.0, sky: '#4a66c0', gnd: '#2a2c48', si: 1.15, exp: 1.12, haze: '#16204a', shadow: '#141c48', vig: 0.14, bg: '#10142c' },
];
const _c1 = new THREE.Color(), _c2 = new THREE.Color(), _v = new THREE.Vector3();
const lerpC = (a, b, k) => _c1.set(a).lerp(_c2.set(b), k);
let moodK = 0;
function applyMood(k) {
  let i = 0; while (i < MOODS.length - 2 && MOODS[i + 1].at <= k) i++;
  const A = MOODS[i], B = MOODS[i + 1], t = THREE.MathUtils.clamp((k - A.at) / (B.at - A.at), 0, 1), u = t * t * (3 - 2 * t);
  lights.key.color.copy(lerpC(A.key, B.key, u)); lights.key.intensity = A.ki + (B.ki - A.ki) * u;
  lights.fill.color.copy(lerpC(A.fill, B.fill, u)); lights.fill.intensity = A.fi + (B.fi - A.fi) * u;
  lights.sky.color.copy(lerpC(A.sky, B.sky, u)); lights.sky.groundColor.copy(lerpC(A.gnd, B.gnd, u)); lights.sky.intensity = A.si + (B.si - A.si) * u;
  _v.set(...A.dir.map((v, j) => v + (B.dir[j] - v) * u)).normalize().multiplyScalar(80); lights.key.position.copy(lights.key.target.position).add(_v);
  scene.background.copy(lerpC(STYLES[state.style].bg, '#10142c', THREE.MathUtils.smoothstep(k, 0.7, 1.0)));
  const o = post.o; o.exposure = (A.exp + (B.exp - A.exp) * u) * STYLES[state.style].exposure; o.haze = '#' + lerpC(A.haze, B.haze, u).getHexString(); o.shadowTint = '#' + lerpC(A.shadow, B.shadow, u).getHexString(); o.vignette = A.vig + (B.vig - A.vig) * u; o.aoTint = o.shadowTint;
  if (rasaK > 0.001) {   // the scene's rasa tints the key and fill, and deepens the corners for the sorrowful ones
    lights.key.color.lerp(rasaC, 0.32 * rasaK); lights.fill.color.lerp(rasaC, 0.28 * rasaK);
    o.vignette += rasaDim * rasaK;
  }
  post.apply();
  const night = THREE.MathUtils.smoothstep(k, 0.72, 1.0);
  for (const m of glowMats) for (const v of glowTargets(m)) v.emissiveIntensity = 0.25 + night * 2.2;
}

// ---- camera ------------------------------------------------------------------------------------------------------
const cam = { mode: 'map', target: new THREE.Vector3(0, 0, 1), az: 0, pitch: 70, dist: 260, want: { az: 0, pitch: 58, dist: 200, target: new THREE.Vector3(0, 0, 1) }, userAz: 0, userZoom: 1, follow: null };
function mapDist() { if (!isFinite(camera.aspect) || !camera.aspect) return 200; const f = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2); return Math.max((MD * 0.5) / f, (MW * 0.5) / (f * camera.aspect)) * 1.0; }
function setMapView() { cam.mode = 'map'; cam.want.pitch = 58; cam.want.dist = mapDist(); cam.want.target.set(0, 0, 1); }
function updateCamera(dt, t) {
  const W = cam.want;
  if (cam.mode === 'follow' && PATH) {
    const [ax, az] = posAt(state.S), [bx, bz] = posAt(state.S + 4);
    W.target.set((ax * 2 + bx) / 3, 0.8, (az * 2 + bz) / 3); W.az = Math.sin(t * 0.05) * 0.28 + cam.userAz; W.pitch = 40; W.dist = 36 * cam.userZoom;
    const shot = sceneShot();
    if (shot) { if (shot.target && shot.target[0] != null) W.target.set(shot.target[0], 0.8, shot.target[1]); W.az = shot.az + cam.userAz; W.pitch = shot.pitch; W.dist = shot.dist * cam.userZoom; if (shot.shake) { W.target.x += Math.sin(t * 23) * shot.shake; W.target.z += Math.cos(t * 19) * shot.shake; } }
    if (tab && tab.center) { const fa = tab.group.rotation.y; W.target.copy(tab.center); if ((filmSize ? filmSize[0] : innerWidth) > 720 && !(filmSize && filmSize[0] < filmSize[1])) { W.target.x += Math.cos(fa) * 3.4; W.target.z -= Math.sin(fa) * 3.4; }   /* wide screens: the page sits left of centre, clear of the caption card */ W.az = fa + THREE.MathUtils.clamp(W.az - fa, -0.32, 0.32); W.pitch = THREE.MathUtils.clamp(W.pitch, 14, 24); W.dist = THREE.MathUtils.clamp(W.dist, 27, 32) * cam.userZoom; }   // frame the scene's page, the travellers in front of it
  } else if (cam.mode === 'pushpaka' && pushpaka) {
    W.target.copy(pushpaka.node.position).setY(3); W.az = Math.sin(t * 0.08) * 0.35 + cam.userAz; W.pitch = 36; W.dist = 48 * cam.userZoom;
  } else if (cam.mode === 'kavad' && kavad) {
    W.target.copy(kavad.center()); W.az = Math.sin(t * 0.1) * 0.07 + cam.userAz * 0.5; W.pitch = 9;
    const f = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), wide = KAVAD.W + 2 * (KAVAD.W / 2) * Math.cos(22 * Math.PI / 180) + 1.5;
    W.dist = Math.max((KAVAD.H + 4.8) * 1.32 / 2 / f, wide * 1.12 / 2 / (f * camera.aspect)) * cam.userZoom;   // room for the chapter strip above and the controls below
  } else if (cam.mode === 'map') { W.az = cam.userAz * 0.3 + (state.phase === 'intro' ? Math.sin(t * 0.12) * 0.06 : 0); }
  const k = 1 - Math.exp(-dt * (cam.mode === 'map' ? 1.8 : 1.6));
  cam.target.lerp(W.target, k); cam.az += (W.az - cam.az) * k; cam.pitch += (W.pitch - cam.pitch) * k; cam.dist += (W.dist - cam.dist) * k;
  const p = THREE.MathUtils.degToRad(cam.pitch);
  camera.position.set(cam.target.x + Math.sin(cam.az) * Math.cos(p) * cam.dist, cam.target.y + Math.sin(p) * cam.dist, cam.target.z + Math.cos(cam.az) * Math.cos(p) * cam.dist);
  camera.lookAt(cam.target);
  post.focus.copy(cam.target);
  const far = cam.dist > 90, ext = far ? 75 : 34, sc = lights.key.shadow.camera;
  if (sc.right !== ext) { sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.updateProjectionMatrix(); }
  post.o.maxBlur = far ? 2.5 : 11; post.o.focusBand = far ? 0.7 : 0.3;
  fitShadow(lights, far ? new THREE.Vector3(0, 0, 0) : cam.target);
}

// ---- state machine: intro -> draw -> ready -> journey -> return -> end --------------------------------------------
const song = new Song();
// ---- the storyteller: every scene told aloud, in English or Hindi (OmniVoice recordings; the browser's voice if missing)
const narr = new Narrator(song); narr.load();
// the voice is always a woman telling it in Hindi (or silence); the captions and Kavad pages are English or Hindi
let textLang = 'en';
try { const v = localStorage.getItem('setu-voice'), t = localStorage.getItem('setu-text'); narr.lang = v === 'off' ? 'off' : 'hi'; textLang = t === 'hi' || (!t && v === 'hi') ? 'hi' : 'en'; } catch {}
for (const s of STATIONS) s.textOf = (i) => (textLang === 'hi' && s.hi ? s.hi[i] : s.events[i]);
const textOf = (c) => (textLang === 'hi' && c.hi ? c.hi : c.line);
const spoken = (st, i) => (st.hi ? st.hi[i] : st.events[i]);   // what the storyteller says: always the Hindi line
/** how long a scene holds: long enough to read it, and never shorter than the storyteller takes to tell it */
function beatTime(st, i) { return Math.max(readTime({ line: st.events[i] }), narr.duration(`${st.id}-${i}`, spoken(st, i)) + 0.8); }
function tell(key, text) { return state.fixedDt && !state.voiceInFilm ? 0 : narr.say(key, text); }
let savedLabels = true; try { savedLabels = localStorage.getItem('setu-labels') !== 'off'; } catch {}
const state = { labels: savedLabels, beats: null, carry: null, style: 'paper', phase: 'loading', S: 0, speed: 1, paused: false, pause: 0, notes: [], noteIdx: 0, t: 0, bloomR: 0, raw: [], pushS: 0, leap: null, endAt: 0, epic: false };
const BASE_SPEED = 4.4;
function setPhase(p) { state.phase = p; document.body.dataset.phase = p; }
function hint(t) { $('hint').textContent = t; }
function showCaption(c, beat = null) {
  const el = $('caption'); el.querySelector('.kanda').textContent = (c.kanda || '') + (beat ? `  ·  ${beat[0] + 1} / ${beat[1]}` : ''); el.querySelector('h2').textContent = c.name; el.querySelector('.dev').textContent = c.dev; el.querySelector('p').textContent = c.line;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
function hideCaption() { $('caption').classList.remove('show'); }
function buildChapters() {
  const ol = $('chapters').querySelector('ol'); ol.innerHTML = '';
  for (const st of stationsOnPath) { const li = document.createElement('li'); li.innerHTML = `<span>${st.name}</span>`; li.title = `${st.kanda} · ${st.name}`; li.dataset.id = st.id; ol.appendChild(li); }
  const li = document.createElement('li'); li.innerHTML = '<span>Home</span>'; li.dataset.id = 'home'; ol.appendChild(li);
}
function updateChapters() {
  const items = [...$('chapters').querySelectorAll('li')]; if (!items.length || !PATH) return;
  const done = state.phase === 'return' ? items.length - 1 : stationsOnPath.filter((s) => s.seen).length;
  items.forEach((li, i) => { li.classList.toggle('done', i < done - 1 || (state.phase === 'return' && i < items.length - 1)); li.classList.toggle('now', i === done - 1 && ['journey', 'kavad'].includes(state.phase) || (state.phase === 'return' && i === items.length - 1)); });
  const prog = state.phase === 'return' ? 1 : state.S / PATH.len;
  $('chapters').querySelector('.fill').style.width = `${(prog * 100).toFixed(1)}%`;
}

// drawing
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
function groundPoint(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, hit) ? [THREE.MathUtils.clamp(hit.x, MAP.x0 + 1, MAP.x1 - 1), THREE.MathUtils.clamp(hit.z, MAP.z0 + 1, MAP.z1 - 1)] : null; }
let drawing = false, lastNoteAt = 0, dragging = null;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => {
  song.unlock();
  if (state.phase === 'draw') {
    const p = groundPoint(e); if (!p) return;
    drawing = true; canvas.setPointerCapture(e.pointerId); state.raw = [p]; state.notes = []; lastNoteAt = 0; ink.geometry.dispose(); ink.geometry = new THREE.BufferGeometry();
    $('draw-msg').classList.remove('warn'); $('draw-msg').innerHTML = 'Keep going… <b>your line is singing</b>. Lift your finger at Lanka.';
  } else if (state.phase !== 'intro') { dragging = { x: e.clientX, az: cam.userAz }; }
});
canvas.addEventListener('pointermove', (e) => {
  if (drawing) {
    const p = groundPoint(e); if (!p) return; const q = state.raw[state.raw.length - 1];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 0.6) return;
    state.raw.push(p); lastNoteAt += d;
    if (lastNoteAt > 2.6) { lastNoteAt = 0; setRaga(ragaFor((p[1] - MAP.z0) / MD)); const deg = Math.floor((p[0] - MAP.x0) / MW * 11); song.pluck(noteFor(deg), { vel: 0.13, pan: (p[0] / MW) * 1.6 }); state.notes.push({ at: state.raw.length - 1, deg }); }
    ink.geometry.dispose(); ink.geometry = ribbon(state.raw, 0.75, 0.35, true);
  } else if (dragging) { cam.userAz = dragging.az - (e.clientX - dragging.x) * 0.004; }
});
// hover: a paper tag with the thing's name, and the thing wiggles; click: it hops
const pick3 = new THREE.Raycaster(); let hoverAt = null, hovered = null, hoverDirty = false, hoverCheck = 0;
canvas.addEventListener('pointermove', (e) => { hoverAt = drawing || dragging ? null : [e.clientX, e.clientY]; hoverDirty = true; });
canvas.addEventListener('pointerleave', () => { hoverAt = null; });
function found_cache(el) { const now = performance.now(); if (!hoverDirty && now - hoverCheck < 250) { if (hovered) el.style.transform = `translate(${hoverAt[0] + 16}px, ${hoverAt[1] - 12}px)`; return true; } hoverDirty = false; hoverCheck = now; return false; }
function findTag(o) { while (o) { if (o.userData.tag) return o; o = o.parent; } return null; }
function updateHover() {
  const el = $('tag');
  if (!hoverAt || !['journey', 'return', 'lamps', 'end', 'ready', 'kavad'].includes(state.phase)) { if (hovered) { hovered = null; el.classList.remove('show'); canvas.style.cursor = ''; } return; }
  if (found_cache(el)) return;   // the ray is cast only when the pointer moved, or every quarter second as the camera glides
  ndc.set(hoverAt[0] / innerWidth * 2 - 1, -(hoverAt[1] / innerHeight) * 2 + 1); pick3.setFromCamera(ndc, camera);
  const hits = pick3.intersectObjects(world.children, true);
  let found = null; for (const h of hits) { if (!h.object.visible) continue; const o = findTag(h.object); if (o && o.visible !== false) { found = o; break; } }
  if (found !== hovered) {
    hovered = found;
    if (found) { const T = found.userData.tag, A = tapFor(T.kind); el.innerHTML = `<b>${T.name}</b><span>${T.dev}</span>${A ? `<i>${A.hint}</i>` : ''}`; el.classList.toggle('show', state.labels); canvas.style.cursor = 'pointer'; if (T.pop) T.pop.wiggle = 1; song.tick(); }
    else { el.classList.remove('show'); canvas.style.cursor = ''; }
  }
  if (found) el.style.transform = `translate(${hoverAt[0] + 16}px, ${hoverAt[1] - 12}px)`;
}
canvas.addEventListener('click', () => { if (hovered) tapThing(hovered); });

canvas.addEventListener('pointerup', () => { if (drawing) { drawing = false; finishDrawing(); } dragging = null; });
canvas.addEventListener('wheel', (e) => { cam.userZoom = THREE.MathUtils.clamp(cam.userZoom * (1 + e.deltaY * 0.001), 0.5, 2.2); }, { passive: true });

function finishDrawing() {
  if (state.raw.length < 2) return;
  let len = 0; for (let i = 1; i < state.raw.length; i++) len += Math.hypot(state.raw[i][0] - state.raw[i - 1][0], state.raw[i][1] - state.raw[i - 1][1]);
  if (len < 24) { const m = $('draw-msg'); m.classList.add('warn'); m.innerHTML = 'That line is a little short. Draw a longer road, from the <b>north</b> of the map down toward <b>Lanka</b>.'; return; }
  adoptPath(state.raw, state.notes);
}
function adoptPath(raw, notes) {
  PATH = makePath(raw);
  state.notes = notes.map((n) => { const p = raw[Math.min(raw.length - 1, n.at)]; return { s: nearestS(p[0], p[1])[1], deg: n.deg }; }).sort((a, b) => a.s - b.s);
  ink.geometry.dispose(); ink.geometry = new THREE.BufferGeometry(); buildRoad(PATH.pts);   // the brush stroke becomes a paper road
  placeWorld();
  history.replaceState(null, '', '#p=' + encodePath(raw));
  const v = stationsOnPath.length;
  $('ready-msg').innerHTML = v === STATIONS.length ? `It passes <b>all fourteen places</b> of the story. The whole Ramayana will unfold.`
    : v ? `It passes <b>${v} of the ${STATIONS.length} places</b>: ${stationsOnPath.map((s) => s.name).join(', ')}. Those chapters will be told.`
    : 'It passes none of the circled places, so the land will unfold without the story. Redraw through the circles to hear it.';
  setPhase('ready'); hint('');
}
function encodePath(raw) {
  const q = []; let last = null;
  for (const p of raw) { if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.6) continue; last = p; q.push(Math.round(p[0] * 4), Math.round(p[1] * 4)); }
  return btoa(String.fromCharCode(...new Uint8Array(new Int16Array(q).buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodePath(str) {
  try { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const b = new Int16Array(u.buffer), out = []; for (let i = 0; i + 1 < b.length; i += 2) out.push([b[i] / 4, b[i + 1] / 4]); return out.length > 3 ? out : null; } catch { return null; }
}
function notesFor(raw) { const n = []; let acc = 0; for (let i = 1; i < raw.length; i++) { acc += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]); if (acc > 2.6) { acc = 0; n.push({ at: i, deg: Math.floor((raw[i][0] - MAP.x0) / MW * 11) }); } } return n; }

function toIntro() { song.stopDrone(); resetAll(); setPhase('intro'); hint(''); history.replaceState(null, '', location.pathname); }
function toDraw() {
  resetAll(); setPhase('draw');
  const m = $('draw-msg'); m.classList.remove('warn'); m.innerHTML = 'Press and drag. Start in the north at <b>Mithila</b> or <b>Ayodhya</b>, pass the glowing circles, and finish at <b>Lanka</b>, the island in the south.';
  hint('Each circle is a chapter of the story');
}
function resetAll() { narr.stop(); hideTableau(true); kandaNow = ''; setRasa(null); rasaK = 0; if (kavad) kavad.group.visible = false; state.kav = null; document.body.dataset.kpage = '0'; clearWorld(); PATH = null; ink.geometry.dispose(); ink.geometry = new THREE.BufferGeometry(); buildRoad(null); hideCaption(); moodK = 0; setMapView(); cam.userAz = 0; state.paused = false; }
function watchEpic() { song.unlock(); resetAll(); const raw = epicRoute(); adoptPath(raw, notesFor(raw)); state.epic = true; begin(); }
function begin() {
  if (!PATH) return;
  song.unlock(); song.startDrone();
  Object.assign(state, { S: 0, pause: 0, noteIdx: 0, bloomR: 0, t: 0, leap: null, paused: false, beats: null, carry: null });
  for (const st of STATIONS) st.seen = false;
  cam.mode = 'follow'; cam.userAz = 0; cam.userZoom = 1;
  walkers.forEach((w, i) => { if (!w.waiting) { w.h.group.visible = true; w.h.reset(0); w.h.set(1, 0.9 + i * 0.25); } });
  buildChapters(); setPhase('journey'); syncButtons();
  hint('Drag to look around · scroll to come closer');
  setTimeout(() => { if (state.phase === 'journey') hint(''); }, 6000);
}
// ---- raga by the hour, rasa by the scene ----------------------------------------------------------------------------
let ragaNow = null, rasaNowKey = null;
function setRaga(key) {
  if (key === ragaNow) return; ragaNow = key; setScale(key); song.setDrone(RAGAS[key].drone);
  const R = RAGAS[key], el = $('raga'); el.innerHTML = `<b>राग ${R.dev}</b>Raag ${R.name} · ${R.time}`; el.classList.remove('turn'); void el.offsetWidth; el.classList.add('turn');
}
const rasaC = new THREE.Color('#ffffff'); let rasaK = 0, rasaWant = 0, rasaDim = 0;
function setRasa(key) {
  const R = RASAS[key], el = $('caption').querySelector('.rasa'); rasaNowKey = R ? key : null;
  if (!R) { el.innerHTML = ''; rasaWant = 0; return; }
  rasaC.set(R.color); rasaWant = 1; rasaDim = R.dim || 0;
  el.innerHTML = `<i style="--c:${R.color}"></i>Rasa · ${R.name} <em>${R.dev}</em> · ${R.means}`;
  song.phrase(key);
}
const lankaAt = () => STATIONS.find((s) => s.id === 'lanka');
const _lifeC = new THREE.Vector3();

// ---- a Kanda's title drops in when the story enters it ----------------------------------------------------------
const KANDA_DEV = { 'Bala Kanda': 'बालकाण्ड', 'Ayodhya Kanda': 'अयोध्याकाण्ड', 'Aranya Kanda': 'अरण्यकाण्ड', 'Kishkindha Kanda': 'किष्किन्धाकाण्ड', 'Sundara Kanda': 'सुन्दरकाण्ड', 'Yuddha Kanda': 'युद्धकाण्ड', 'Uttara Kanda': 'उत्तरकाण्ड' };
let kandaNow = '';
function kandaBanner(k) {
  if (!k || k === kandaNow) return; kandaNow = k;
  const el = $('kanda'); el.querySelector('b').textContent = k; el.querySelector('span').textContent = KANDA_DEV[k] || '';
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); song.bell(noteFor(0) - 12, 0.09);
  clearTimeout(kandaBanner.t); kandaBanner.t = setTimeout(() => el.classList.remove('show'), 2800);
}

// ---- a camera shot for every scene, chosen by its rasa (after mg-styles' cue sheets), with a few written by hand --
const SH = (u) => u * u * (3 - 2 * u), LRP = (a, b, u) => a + (b - a) * SH(Math.min(1, Math.max(0, u)));
const RASA_SHOT = {
  shringara: (u) => ({ az: LRP(0.35, 0.15, u), pitch: 33, dist: LRP(34, 22, u) }),             // a slow push-in
  hasya: (u) => ({ az: LRP(-0.6, 0.6, u), pitch: 37, dist: 30 }),                               // a happy orbit
  karuna: (u) => ({ az: -0.25, pitch: LRP(30, 22, u), dist: LRP(30, 23, u) }),                 // low, close, still
  raudra: (u) => ({ az: 0.18, pitch: 31, dist: 24, shake: 0.18 * (1 - u) }),                    // tight, a tremor
  veera: (u) => ({ az: LRP(-0.1, 0.35, u), pitch: LRP(20, 48, u), dist: LRP(26, 42, u) }),     // a crane up
  bhayanaka: (u) => ({ az: LRP(-0.5, -0.35, u), pitch: 18, dist: 21 }),                         // low and uneasy
  adbhuta: (u) => ({ az: LRP(-0.7, 0.7, u), pitch: LRP(28, 46, u), dist: LRP(34, 46, u) }),    // a rising orbit
  shanta: (u) => ({ az: LRP(-0.1, 0.1, u), pitch: 46, dist: 50 }),                              // wide and calm
};
const HAND_SHOT = {
  'mithila:2': (u) => { const b = pops.find((p) => p.kind === 'bow'); return { target: b && [b.x, b.z], az: LRP(0.4, 0.1, u), pitch: 28, dist: LRP(22, 15, u) }; },
  'rameswaram:0': (u) => { const a = STATIONS.find((s) => s.id === 'rameswaram'), l = lankaAt(); return { target: [LRP(a.x, l.x, u * 1.4), LRP(a.z, l.z, u * 1.4)], az: 0.5, pitch: 40, dist: 62 }; },
  'rameswaram:3': (u) => { const a = STATIONS.find((s) => s.id === 'rameswaram'), l = lankaAt(); return { target: [LRP(a.x, l.x, 0.3 + u * 0.5), LRP(a.z, l.z, 0.3 + u * 0.5)], az: -0.35, pitch: LRP(16, 24, u), dist: 34 }; },
  'lanka:1': (u) => ({ az: LRP(-0.3, 0.3, u), pitch: 54, dist: 72 }),
  'lanka:2': (u) => { const r = ravana; return { target: r && [r.x, r.z], az: 0.1, pitch: LRP(24, 34, u), dist: LRP(26, 18, u) }; },
};
function sceneShot() {
  const B = state.beats; if (!B || state.phase !== 'journey' || !B.total) return null;
  const u = Math.min(1, Math.max(0, (B.total - B.left) / B.total)), f = HAND_SHOT[`${B.st.id}:${B.i}`] || RASA_SHOT[B.st.rasas && B.st.rasas[B.i]];
  return f ? f(u) : null;
}

// ---- tap a thing in the story and it acts (after diorama's tap-to-trigger) ------------------------------------------
const TREES = ['mango', 'sal', 'banyan', 'palm', 'ashoka'];
const topAt = (o, dy = 0) => { const b = new THREE.Box3().setFromObject(o), v = b.getCenter(new THREE.Vector3()); v.y = b.max.y + dy; return v; };
const TAP = {
  bow: { hint: 'tap to break the bow', act: (P, o) => { P.h.set(0); setTimeout(() => P.h.set(1), 1500); lifeSys.burst(topAt(o), { count: 42, colors: ['#f2a23a', '#f7c948', '#c8402a'], speed: 1.3 }); song.flap({ size: 1 }); song.bell(noteFor(7), 0.13); } },
  goldenDeer: { hint: 'tap and it runs', act: (P) => { P.h.set(1); P.run = 0.001; song.phrase('adbhuta'); } },
  boat: { hint: 'tap to cross the river', act: (P) => { if (!P.ferry) P.ferry = { t: 0, z0: P.h.group.position.z }; song.pluck(noteFor(3), { vel: 0.1 }); } },
  hanuman: { hint: 'tap and he leaps', act: (P) => { if (state.leap) return; const g = P.h.group.position; state.leap = { w: P, t: 0, to: { x: g.x + 5, z: g.z - 9 }, h: 9, dur: 1.2 }; song.phrase('veera'); } },
  rama: { hint: 'tap: “Ram”', act: (P) => { P.hop = 1; song.bell(noteFor(0), 0.1); } },
  sita: { hint: 'tap: “Sita”', act: (P) => { P.hop = 1; song.bell(noteFor(2), 0.1); } },
  lakshmana: { hint: 'tap: “Lakshmana”', act: (P) => { P.hop = 1; song.bell(noteFor(4), 0.1); } },
  diya: { hint: 'tap to light the lamp', act: (P, o) => { P.want = 1; lifeSys.burst(topAt(o, 0.2), { count: 10, colors: ['#ffd25a', '#ff9a2e'], speed: 0.5, scale: 0.6 }); song.pluck(noteFor(9), { vel: 0.08 }); } },
  ravana: { hint: 'tap and he falls', act: (P) => { P.h.set(0); song.flap({ size: 1 }); setTimeout(() => P.h.set(1), 2600); } },
  peacock: { hint: 'tap and it dances', act: (P, o) => { P.wiggle = 3; lifeSys.burst(topAt(o), { count: 24, colors: ['#2a58a8', '#2f6f5a', '#e2b23a'] }); song.phrase('shringara'); } },
  lotus: { hint: 'tap and it blooms', act: (P, o) => { P.hop = 1; lifeSys.burst(topAt(o), { count: 20, colors: ['#e27f8e', '#f0a0ac', '#ffffff'], speed: 0.7 }); } },
  palace: { hint: 'tap for a shower of flowers', act: (P, o) => { const v = topAt(o, 3); for (let i = 0; i < 4; i++) setTimeout(() => lifeSys.burst(v.clone().add(new THREE.Vector3((i - 1.5) * 2.6, 0, 0)), { count: 40, colors: ['#f2a23a', '#f7c948', '#e86a3a', '#ffffff'], speed: 0.8 }), i * 180); song.phrase('hasya'); } },
  gopuram: { hint: 'tap to ring the temple bell', act: () => { [0, 4, 7].forEach((d, i) => setTimeout(() => song.bell(noteFor(d) + 12, 0.12), i * 360)); } },
  elephant: { hint: 'tap and it trumpets', act: (P) => { P.hop = 1; song.flap({ size: 0.9 }); song.bell(noteFor(-5) - 12, 0.12); } },
  sandals: { hint: 'tap to bow to the sandals', act: (P) => { P.wiggle = 1.5; song.bell(noteFor(2), 0.1); } },
  shabari: { hint: 'tap and she offers berries', act: (P, o) => { P.hop = 1; lifeSys.burst(topAt(o), { count: 14, colors: ['#7a1f3a', '#c8402a', '#5a1a2a'], speed: 0.5, scale: 0.7 }); } },
  jatayu: { hint: 'tap and he spreads his wings', act: (P) => { P.wiggle = 2.5; song.phrase('karuna'); } },
  stone: { hint: 'a stone written with राम', act: (P, o) => { lifeSys.burst(topAt(o, 0.1), { count: 8, colors: ['#c8402a', '#f3e6c8'], speed: 0.4, scale: 0.6 }); song.pluck(noteFor(5), { vel: 0.1 }); } },
  tree: { hint: 'tap to shake the tree', act: (P, o) => { P.wiggle = 2.5; lifeSys.burst(topAt(o, -0.6), { count: 18, colors: P.kind === 'ashoka' ? ['#e8582e', '#f2a03a', '#3d6a3a'] : ['#7fa64a', '#5f8a3a', '#f2a23a'], speed: 0.6 }); song.flap({ size: 0.5 }); } },
};
const tapFor = (kind) => TAP[kind] || (TREES.includes(kind) ? TAP.tree : null);
function tapThing(o) {
  const T = o.userData.tag, P = T.pop, A = tapFor(T.kind);
  if (A) A.act(P, o); else if (P) { P.hop = 1; P.wiggle = 1; song.flap({ size: 0.5 }); }
}
let fires = [];
// ---- every scene rises as a pop-up page behind the travellers (tableau.js) -----------------------------------------
let tab = null, oldTabs = [], foldedForTab = [];
const KEEP = new Set();
const CAST = new Set([...Object.keys(FIGURES), 'goldenDeer', 'jatayu', 'ravana', 'sandals', 'pushpaka']);   // people of the story: only the page shows them during a scene   // the page tells the scene, so everything standing in front of it folds down
function foldForTab(p) {   // fold a piece out of the page's way, unless the story moves it first (then the story wins)
  if (p.tabFold) return; p.tabFold = true; const set = p.h.set; p._set = set;
  p.h.set = (o, d) => { p.tabFold = false; p.h.set = set; p.h.group.visible = true; set(o, d); };
  set(0, Math.random() * 0.25);
}
function foldWalker(w) {   // the travellers step out of the picture while the page tells the scene
  if (w.tabFold) return; w.tabFold = true; const set = w.h.set; w._set = set;
  w.h.set = (o, d) => { if (o > 0) return; w.tabFold = false; w.h.set = set; set(o, d); };   // the story may hide them, not raise them, mid-page
  if (w.h.open >= 0.5) set(0, Math.random() * 0.2);
}
function unfoldWalker(w) { if (!w.tabFold) return; w.tabFold = false; w.h.set = w._set; if (!w.taken && !w.waiting) { w.h.group.visible = true; w.h.set(1, 0.25 + Math.random() * 0.3); } }
function unfoldForTab(p) { if (!p.tabFold) return; p.tabFold = false; p.h.set = p._set; if (p.done) { p.h.group.visible = true; p.h.set(1, 0.5 + Math.random() * 0.4); } }
function showTableau(st, i) {
  const turning = !!tab || oldTabs.length > 0;   // the last page folds down first, then the next rises
  if (tab) { tab.close(); oldTabs.push(tab); tab = null; }
  const t = buildTableau(`${st.id}-${i}`, st.rasas && st.rasas[i], protos);
  if (!t) { foldedForTab.forEach(unfoldForTab); foldedForTab = []; walkers.forEach(unfoldWalker); return; }
  const [x, z] = PATH ? posAt(Math.min(state.S, PATH.len)) : [st.x, st.z];
  const az = cam.mode === 'follow' ? cam.az - cam.userAz * 0.5 : 0, gx = x - Math.sin(az) * 8.5, gz = z - Math.cos(az) * 8.5;
  t.group.position.set(gx, 0, gz); t.group.rotation.y = az; t.center = new THREE.Vector3(gx * 0.62 + x * 0.38, 3.1, gz * 0.62 + z * 0.38);
  world.add(t.group); applyStyle([t.group], state.style); t.open(turning ? 0.75 : 0); tab = t; song.flap({ size: 0.9 });
  const c = Math.cos(az), sn = Math.sin(az), next = new Set();
  for (const p of pops) {   // the page's footprint, and the line of sight to it: whatever stands there folds down
    if (!p.done || KEEP.has(p.kind) || (!p.tabFold && p.h.open < 0.5)) continue;
    const dx = p.x - gx, dz = p.z - gz, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    if ((Math.abs(lx) < 11 && lz > -4 && lz < 9) || (Math.abs(lx) < 4 + lz * 0.12 && lz >= 9 && lz < 26) || (CAST.has(p.kind) && (Math.hypot(dx, dz) < 70 || (lz > -4 && lz < 50 && Math.abs(lx) < 22)))) next.add(p);   // the page's footprint, the line of sight, and any of the story's people near it or in front of it
  }
  for (const p of foldedForTab) if (!next.has(p)) unfoldForTab(p);
  for (const p of next) foldForTab(p);
  foldedForTab = [...next];
  walkers.forEach(foldWalker);
}
function hideTableau(now = false) {
  if (tab) { tab.close(); oldTabs.push(tab); tab = null; }
  foldedForTab.forEach(unfoldForTab); foldedForTab = []; walkers.forEach(unfoldWalker);
  if (now) { for (const o of oldTabs) world.remove(o.group); oldTabs = []; }
}
function stepTableaux(dt) {
  if (tab) tab.update(dt);
  for (const p of pops) if (p.done) p.h.group.visible = p.h.open > 0 || p.h.p > 0.03;   // a piece folded down (by a page or by the story: fallen Ravana) is put away once flat; crossed cards fold only one plane
  for (const o of oldTabs) o.update(dt);
  oldTabs = oldTabs.filter((o) => { if (o.folded) { world.remove(o.group); return false; } return true; });
}
function warmTableaux() {   // cut every page's prints in the background, one every few frames, after the world is ready
  const keys = Object.keys(TABLEAUX), rasaOf = (k) => { const [id, i] = k.split('-'); const st = STATIONS.find((q) => q.id === id); return st && st.rasas && st.rasas[+i]; };
  const next = () => { if (warmNext(keys, rasaOf)) setTimeout(next, state.phase === 'intro' ? 30 : 160); };
  setTimeout(next, 400);
}
function onBeat(st, i) {
  setRasa(st.rasas && st.rasas[i]);
  for (const p of pops) if (p.hold === `${st.id}:${i}`) { p.hold = null; reveal(p, 0.15); }
  if (st.id === 'panchavati' && i === 1) abduction();
  if (st.id === 'rameswaram' && i === 1) song.flap({ size: 1 });   // Lanka burning is told on the page
  if (st.id === 'ashokavatika' && i === 0) { if (sitaGrove) sitaGrove.h.set(0); const s = walkers.find((w) => w.id === 'sita'); if (s && s.taken) { s.taken = false; setTimeout(() => s.h.set(1), 900); } }
  if (st.id === 'lanka' && i === 2) { if (ravana) { ravana.h.set(0); song.flap({ size: 1 }); } const s = walkers.find((w) => w.id === 'sita'); if (s.taken) { s.taken = false; setTimeout(() => s.h.set(1), 1200); } }
  showTableau(st, i);   // last: the page shows the scene, and everyone else steps out of it
}

// ---- Kavad mode: the story told door by door ----------------------------------------------------------------------
let kavad = null;
const stationCam = new THREE.PerspectiveCamera(34, (KAVAD.W / 2 - 0.95) / (KAVAD.H - 3.1), 1, 400);
function aimStation(c, st) { c.position.set(st.x + 3, 21, st.z + 22); c.lookAt(st.x, 0.6, st.z - 1.5); c.updateMatrixWorld(); fitShadow(lights, new THREE.Vector3(st.x, 0, st.z)); }
function ensureKavad() {
  if (!kavad) {
    const figs = ['lakshmana', 'rama', 'sita', 'hanuman'].map((id) => protos[id][0].clone());
    kavad = createKavad({ scene, renderer, position: new THREE.Vector3(0, 0, MAP.z1 + 62), figures: figs });
    applyStyle([kavad.group], state.style);   // the figures take the craft; the box stays painted wood
  }
  return kavad;
}
function openKavad() {
  song.unlock(); resetAll();
  const raw = epicRoute(); adoptPath(raw, notesFor(raw));
  ensureKavad().build(stationsOnPath); kavad.group.visible = true;
  Object.assign(state, { S: 0, pause: 0, noteIdx: 0, bloomR: 0, t: 0, leap: null, paused: false, beats: null, carry: null });
  stationsOnPath.forEach((s) => (s.seen = false));
  state.kav = { i: -1, beat: 0, left: 2.4, done: 0 };
  walkers.forEach((w) => { if (!w.waiting) { w.h.group.visible = true; w.h.reset(1); } });
  cam.mode = 'kavad'; cam.userAz = 0; cam.userZoom = 1; moodK = 0;
  buildChapters(); setPhase('kavad'); document.body.dataset.kpage = '1'; syncButtons(); song.startDrone();
  hint('One pair of doors for each place · Next and Back turn the scenes');
  setTimeout(() => { if (state.phase === 'kavad') hint(''); }, 7000);
}
function kavadShow() {
  const K = state.kav, st = stationsOnPath[K.i];
  kavad.page(K.i, K.beat); K.left = beatTime(st, K.beat) + (K.beat === 0 ? 1.4 : 0.4); tell(`${st.id}-${K.beat}`, spoken(st, K.beat));
  if (K.beat) song.pluck(noteFor(st.note + K.beat), { vel: 0.08 });
  onBeat(st, K.beat);
  $('caption').querySelector('p').textContent = st.textOf(K.beat);   // screen readers still hear the scene
}
function kavadOpen(i) {
  const K = state.kav; K.i = i; K.beat = 0; K.done = 0; document.body.dataset.kpage = '1'; hideCaption();
  stationsOnPath.forEach((s, k) => (s.seen = k <= i));
  const st = stationsOnPath[i]; state.S = st.s; state.leap = null; kandaBanner(st.kanda);
  storyFlags(); revealUpTo(state.S);
  kavad.setOpen(i); kavad.goLive(i, 16); song.bell(noteFor(st.note) - 12, 0.12); song.flap({ size: 0.9 });
  kavadShow();
}
function kavadFinale() {
  const K = state.kav, n = stationsOnPath.length; K.i = n; K.done = state.t; setRasa(HOMECOMING.rasa); hideTableau();
  stationsOnPath.forEach((s) => (s.seen = true)); storyFlags();
  kavad.setOpen(n); song.flap({ size: 1 }); song.stopDrone();
  document.body.dataset.kpage = '0'; showCaption({ ...HOMECOMING, line: textOf(HOMECOMING) }); const told = tell('homecoming', HOMECOMING.hi);
  [0, 4, 7, 9, 12, 16].forEach((d, i) => setTimeout(() => song.bell(62 + d, 0.1), 600 + i * 650));
  setTimeout(() => { if (state.phase === 'kavad' && state.kav && state.kav.done) { setPhase('end'); hideCaption(); } }, Math.max(11000, told * 1000 + 1500));
}
function kavadNext() {
  const K = state.kav, n = stationsOnPath.length; if (!K) return;
  if (K.i >= 0 && K.i < n && K.beat < stationsOnPath[K.i].events.length - 1) { K.beat++; kavadShow(); }
  else if (K.i < n - 1) kavadOpen(K.i + 1);
  else if (K.i === n - 1) kavadFinale();
}
function kavadPrev() {
  const K = state.kav, n = stationsOnPath.length; if (!K) return;
  if (K.i >= 0 && K.i < n && K.beat > 0) { K.beat--; kavadShow(); }
  else if (K.i > 0 && K.i < n) kavadOpen(K.i - 1);
  else if (K.i === n) kavadOpen(n - 1);
}

// ---- Ravana takes Sita: he rises at Panchavati, she folds away, his chariot flies her south to Lanka ----------------
let ravanaThief = null, sitaGrove = null, flight = null;
function abduction() {
  const sita = walkers.find((w) => w.id === 'sita'); if (!sita || flight) return;
  const from = STATIONS.find((s) => s.id === 'panchavati'), to = lankaAt();
  setTimeout(() => {
    if (state.phase !== 'journey' && state.phase !== 'kavad') return;
    sita.taken = true; sita.h.set(0); if (ravanaThief) ravanaThief.h.set(0);
    // the flight itself is told on the scene's page (one Ravana, one Sita on screen)
    song.flap({ size: 1 }); song.phrase('bhayanaka');
  }, 1800);
}
function flyAbduction(dt) {
  if (!flight) return; const F = flight; F.t += dt;
  const up = Math.min(1, F.t / 1.6), u = THREE.MathUtils.smoothstep(F.t, 1.2, 9), n = F.node;
  n.position.lerpVectors(F.from, F.to, u); n.position.y = 9 * Math.sin(Math.PI * Math.min(1, u)) * up + up * 1.5 * (1 - u);
  n.rotation.y = Math.atan2(F.to.x - F.from.x, F.to.z - F.from.z) - Math.PI / 2; n.rotation.z = Math.sin(F.t * 1.3) * 0.05;
  if (F.t > 9.5) { world.remove(n); flight = null; }
}

function homecoming() {   // the Pushpaka carries them home along the same road, lighting every lamp it passes
  setPhase('return'); hideCaption(); hint(''); hideTableau();
  for (const w of walkers) w.h.set(0, Math.random() * 0.3);
  const node = protos.pushpaka[0].clone();
  ['rama', 'sita', 'lakshmana', 'hanuman'].forEach((id, i) => { const f = protos[id][0].clone(); f.scale.setScalar(0.62); f.position.set(-1.6 + i * 0.9, 0.85, (i % 2 ? 0.25 : -0.25)); f.rotation.y = Math.PI / 2 * 0; node.add(f); });
  const [x, z] = posAt(PATH.len); node.position.set(x, 0, z); world.add(node); applyStyle([node], state.style);
  pushpaka = { node, t: 0 }; tag(node, 'pushpaka'); state.pushS = PATH.len; cam.mode = 'pushpaka'; cam.userAz = 0;
  showCaption({ ...PUSHPAKA, line: textOf(PUSHPAKA) }); const told = tell('pushpaka', PUSHPAKA.hi);
  setTimeout(() => { if (state.phase === 'return') hideCaption(); }, Math.max(5200, told * 1000 + 600));
  song.bell(74, 0.1);
}
function finale() {
  setPhase('lamps'); song.stopDrone(); state.bloomR = 0; state.endAt = state.t;
  setMapView(); cam.want.dist *= 0.92;
  showCaption({ ...HOMECOMING, line: textOf(HOMECOMING) }); tell('homecoming', HOMECOMING.hi); setRasa(HOMECOMING.rasa); kandaBanner(HOMECOMING.kanda);
  [0, 4, 7, 9, 12, 16].forEach((d, i) => setTimeout(() => song.bell(62 + d, 0.1), 400 + i * 650));
  // sky lanterns over the whole land
  const r = rng(77);
  for (let i = 0; i < 90; i++) { let x, z; do { x = MAP.x0 + 4 + r() * (MW - 8); z = MAP.z0 + 4 + r() * (MD - 8); } while (inSea(x, z)); const s = new THREE.Sprite(lanternMat); s.position.set(x, -2, z); s.scale.setScalar(1.6 + r() * 0.8); s.visible = false; fx.add(s); lanterns.push({ s, x, z, at: 1.5 + r() * 9, v: 1.2 + r() * 1.2, ph: r() * 6 }); }
}

// ---- the loop ----------------------------------------------------------------------------------------------------
const clock = new THREE.Clock();
function reveal(p, delay) { p.done = true; p.h.group.visible = true; p.h.set(1, delay); p.h.onStart = () => { if (Math.random() < 0.35) song.flap({ size: ['hills', 'rockhills', 'palace', 'ravana'].includes(p.kind) ? 0.8 : 0.4, distance: Math.hypot(p.x - cam.target.x, p.z - cam.target.z) * 0.3 }); }; }
function readTime(c) { return (2.6 + c.line.length * 0.034) / Math.sqrt(state.speed); }
function tick() { step(); requestAnimationFrame(tick); }
function step() {
  fitView();
  if (!vw) return;
  const real = Math.min(0.05, clock.getDelta()), dt = state.fixedDt || real; state.t += dt; const t = state.t;
  const ph = state.phase, run = !state.paused;
  stepTableaux(dt);

  if (ph === 'journey' && run) {
    if (state.beats) {   // a place tells its scenes one after another
      const B = state.beats; B.left -= dt;
      if (B.left <= 0) {
        B.i++;
        if (B.i < B.st.events.length) { B.left = B.total = beatTime(B.st, B.i); showCaption({ ...B.st, line: B.st.textOf(B.i) }, [B.i, B.st.events.length]); tell(`${B.st.id}-${B.i}`, spoken(B.st, B.i)); song.pluck(noteFor(B.st.note + B.i), { vel: 0.08 }); onBeat(B.st, B.i); }
        else { state.beats = null; state.pause = 0.6; hideCaption(); hideTableau(); }
      }
    } else if (state.pause > 0) { state.pause -= dt; if (state.pause <= 0) hideCaption(); }
    else state.S = Math.min(PATH.len, state.S + BASE_SPEED * state.speed * dt);
    for (const st of stationsOnPath) if (!st.seen && state.S >= st.s) {
      st.seen = true; kandaBanner(st.kanda); state.beats = { st, i: 0, left: beatTime(st, 0) + 1.2 }; state.beats.total = state.beats.left; showCaption({ ...st, line: st.textOf(0) }, [0, st.events.length]); tell(`${st.id}-0`, spoken(st, 0)); state.pause = 1e9; song.bell(noteFor(st.note) - 12, 0.12); onBeat(st, 0);
      if (st.id === 'kishkindha') { const h = walkers.find((w) => w.id === 'hanuman'); h.waiting = false; h.h.group.visible = true; h.h.set(1, 0.8); }
      if (st.id === 'panchavati') { const s = walkers.find((w) => w.id === 'sita'); s.taken = true; setTimeout(() => s.h.set(0), 2600); if (goldenDeer) goldenDeer.run = 0.001; }
    }
    while (state.noteIdx < state.notes.length && state.notes[state.noteIdx].s <= state.S) { song.pluck(noteFor(state.notes[state.noteIdx].deg), { vel: 0.1 }); state.noteIdx++; }
    moodK = 0.92 * state.S / PATH.len;
    if (state.S >= PATH.len && state.pause <= 0) homecoming();
  }
  if (ph === 'kavad' && run && state.kav) {
    const K = state.kav;
    if (!K.done) { K.left -= dt; if (K.left <= 0) kavadNext(); }
    const want = K.i >= stationsOnPath.length ? 1 : 0.92 * state.S / PATH.len; moodK += (want - moodK) * Math.min(1, dt * 0.7);
  }
  if (ph === 'return' && run) {
    pushpaka.t += dt;
    const up = Math.min(1, pushpaka.t / 2.5), e = 1 - (1 - up) ** 3;
    if (pushpaka.t > 1.6) state.pushS = Math.max(0, state.pushS - 15 * state.speed * dt * Math.min(1, (pushpaka.t - 1.6) / 2));
    const [x, z] = posAt(state.pushS), [x2, z2] = posAt(state.pushS - 1);
    const n = pushpaka.node; n.position.set(x, e * 7 + Math.sin(t * 1.4) * 0.25 - (state.pushS <= 0 ? Math.min(6.5, (pushpaka.t - pushpaka.landAt) * 3) : 0), z);
    if (Math.hypot(x2 - x, z2 - z) > 1e-4) n.rotation.y += ((Math.atan2(x2 - x, z2 - z) - Math.PI / 2 - n.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 3);
    n.rotation.z = Math.sin(t * 0.9) * 0.04;
    for (const d of diyas) if (!d.want && Math.hypot(d.x - x, d.z - z) < 9) { d.want = 1; if (Math.random() < 0.3) song.pluck(noteFor(5 + Math.floor(Math.random() * 6)), { vel: 0.05 }); }
    moodK = Math.min(1, moodK + dt * 0.05);
    if (state.pushS <= 0 && !pushpaka.landAt) pushpaka.landAt = pushpaka.t;
    if (pushpaka.landAt && pushpaka.t - pushpaka.landAt > 2.2) finale();
  }
  if (ph === 'lamps' || ph === 'end') {
    state.bloomR += dt * 24; moodK = 1;
    for (const d of diyas) d.want = 1;
    for (const L of lanterns) { const k = t - state.endAt - L.at; if (k > 0) { L.s.visible = true; L.s.position.set(L.x + Math.sin(k * 0.5 + L.ph) * 0.8, -2 + k * L.v, L.z + Math.cos(k * 0.4 + L.ph) * 0.6); L.s.material.opacity = Math.max(0, 1 - Math.max(0, L.s.position.y - 26) / 14); } }
    if (ph === 'lamps' && t - state.endAt > 8) { setPhase('end'); hideCaption(); }
  }
  if (['journey', 'return', 'kavad', 'lamps', 'end'].includes(ph)) setRaga(ragaFor(moodK));
  {   // the living world: weather by land, the monsoon at Kishkindha, mist at dawn, fireflies at night
    const rama = walkers[0]; if (rama) lifeSys.hero.copy(rama.h.group.position);
    const c = ph === 'kavad' && PATH ? (() => { const [x, z] = posAt(state.S); return _lifeC.set(x, 0, z); })() : cam.target;
    const kis = STATIONS.find((s) => s.id === 'kishkindha'), near = Math.hypot(c.x - kis.x, c.z - kis.z);
    const monsoon = ['journey', 'kavad'].includes(ph) ? THREE.MathUtils.clamp(1 - (near - 9) / 12, 0, 1) : 0;
    lifeSys.update(dt, { center: c, night: THREE.MathUtils.smoothstep(moodK, 0.7, 1), dawn: 1 - THREE.MathUtils.smoothstep(moodK, 0.05, 0.22), land: biome(c.x, c.z), monsoon });
  }
  if (ph === 'journey' && !state.beats && state.pause <= 0) rasaWant = 0;   // walking between places: the colour fades
  rasaK += (rasaWant - rasaK) * Math.min(1, dt * 1.2);
  applyMood(moodK);

  // what blooms: near the walkers (or the Pushpaka), then everything from home outward at the end
  const focus = ph === 'return' && pushpaka ? [pushpaka.node.position.x, pushpaka.node.position.z] : (PATH && ['journey', 'lamps', 'end'].includes(ph) ? posAt(ph === 'journey' ? state.S : 0) : null);
  const near = (x, z, R) => focus && ((ph === 'journey' || ph === 'return') ? Math.hypot(x - focus[0], z - focus[1]) < R : Math.hypot(x - focus[0], z - focus[1]) < state.bloomR);
  for (const d of drops) {
    if (d.t < 0 && near(d.x, d.z, d.flow ? 15 : 17)) { d.t = 0; d.mesh.visible = true; d.delay = Math.random() * 0.4; }
    if (d.t >= 0 && d.t < 1.4) {
      d.t += dt; const u = THREE.MathUtils.clamp((d.t - d.delay) / 0.85, 0, 1), e = 1 - (1 - u) ** 3, bounce = Math.sin(u * Math.PI) * 0.15 * (1 - u);
      d.mesh.position.y = d.y + (1 - e) * (d.flow ? 0.6 : 3.2) + bounce; d.mesh.rotation.set((1 - e) * 0.7 * d.spin, 0, (1 - e) * 0.5 * d.spin); d.mesh.visible = d.t > d.delay;
    }
  }
  for (const p of pops) {
    if (!p.done && !p.hold && near(p.x, p.z, p.station ? 15 : 13)) reveal(p, Math.random() * 0.45 + (p.station ? 0.3 : 0));
    if (p.done) {
      p.h.sway = (p.swayK ? windSway(t, p.x, p.z, { amp: p.swayK * 1.6, heroHeight: 2.5 }) : 0) + p.wiggle * Math.sin(t * 22) * 0.22;
      p.wiggle = Math.max(0, p.wiggle - dt * 1.6);
      if (p.ferry) { p.ferry.t += dt; const u = Math.min(1, p.ferry.t / 4.5); p.h.group.position.z = p.ferry.z0 - Math.sin(Math.PI * u) * 3.6; if (u >= 1) p.ferry = null; }
      if (p.hop > 0) { p.hop = Math.max(0, p.hop - dt * 2.2); p.h.group.position.y = (p.baseY ??= p.h.group.position.y) + Math.sin(p.hop * Math.PI) * 0.9; }
      p.h.update(dt);
    }
  }
  flyAbduction(dt);
  if (goldenDeer && goldenDeer.run) { goldenDeer.run += dt; const g = goldenDeer.h.group; g.position.x += dt * 3.4; g.position.z -= dt * 1.5; g.position.y = Math.abs(Math.sin(goldenDeer.run * 7)) * 0.5; if (goldenDeer.run > 3.8) { goldenDeer.h.set(0); goldenDeer.run = 0; } }
  for (const st of stones) {
    if (st.t < 0 && ((ph === 'journey' && st.s < state.S + 3.5) || ph === 'lamps' || ph === 'end' || ph === 'return')) { st.t = 0; st.node.visible = true; if (Math.random() < 0.4) song.flap({ size: 0.25 }); }
    if (st.t >= 0) { st.t += dt; const u = Math.min(1, st.t / 0.9), e = 1 - (1 - u) ** 3; st.node.position.y = -1.2 + e * 1.36 + Math.sin(t * 1.6 + st.s) * 0.03; }
  }
  for (const f of fires) { f.t += dt; const k = Math.min(1, f.t / 0.6) * Math.max(0, 1 - (f.t - f.life + 2) / 2); f.s.material.opacity = k * (0.75 + 0.25 * Math.sin(t * 13 + f.s.position.x)); f.s.position.y += dt * 0.6; }
  fires = fires.filter((f) => { if (f.t > f.life) { fx.remove(f.s); return false; } return true; });
  for (const d of diyas) { d.lit += (d.want - d.lit) * Math.min(1, dt * 2.5); d.flame.material.opacity = d.lit * (0.85 + 0.15 * Math.sin(t * 9 + d.x * 3)); d.flame.visible = d.done && d.lit > 0.01; }
  for (const s of ships) {
    if (!s.shown && near(s.x, s.z0, 34)) { s.shown = true; s.node.visible = true; }
    if (!s.shown) continue;
    s.rise = Math.min(1, s.rise + dt * 0.6); s.x += s.dir * s.sp * dt; if (s.x < s.x0) s.dir = 1; if (s.x > s.x1) s.dir = -1;
    s.node.position.set(s.x, -2.4 * (1 - s.rise) ** 2 + 0.05, s.z0 + Math.sin(t * 0.3 + s.z0) * 0.4);
    s.node.rotation.set(Math.sin(t * 0.9 + s.z0) * 0.03, s.dir > 0 ? 0 : Math.PI, Math.sin(t * 0.7) * 0.04);
  }
  // birds by day, around whatever the camera looks at
  const day = ph === 'journey' && moodK < 0.7;
  for (const b of birds) {
    b.node.visible = day; if (!day) continue;
    b.a += dt * 0.22; const x = cam.target.x + Math.cos(b.a) * b.r, z = cam.target.z + Math.sin(b.a) * b.r * 0.7;
    b.node.position.set(x, b.h + Math.sin(t * 0.8 + b.ph) * 0.4, z); b.node.rotation.y = -b.a - Math.PI;
    const lay = b.node.children[0], fl = Math.sin(t * 9 + b.ph) * 0.6; lay.children[1].rotation.y = -fl; lay.children[2].rotation.y = fl;
  }
  // walkers: puppets facing the camera, mirrored to the way they walk; Hanuman's leap to Lanka and back
  if (kavad && kavad.group.visible) { kavad.update(dt); kavad.lamps(state.kav && state.kav.done ? Math.min(1, (t - state.kav.done) / 3) : ph === 'end' ? 1 : 0); }
  if (PATH && ['journey', 'return', 'kavad'].includes(ph)) {
    const camRight = _v.set(1, 0, 0).applyQuaternion(camera.quaternion);
    for (const w of walkers) {
      if (w.waiting) continue;
      const S = Math.max(0, state.S - w.gap), [x, z] = posAt(S), [x2, z2] = posAt(S + 0.5), moving = ph === 'journey' && state.pause <= 0 && run && state.S < PATH.len;
      let px = x, py = (isWater(x, z, 0.3) ? 0.18 : 0) + (moving ? Math.abs(Math.sin(S * 2.2)) * 0.12 : 0), pz = z;
      if (state.leap && state.leap.w === w) {
        const L = state.leap, D = L.dur; if (run) L.t += dt; const lk = L.to;
        const u = L.t < D ? L.t / D : L.t < D + 1 ? 1 : Math.max(0, 1 - (L.t - D - 1) / D), e = u * u * (3 - 2 * u);
        px = x + (lk.x - x) * e; pz = z + (lk.z - z) * e; py += Math.sin(Math.PI * e) * L.h;
        if (state.carry) state.carry.visible = L.t > D + 0.5;
        if (L.t > D * 2 + 1) { state.leap = null; if (state.carry) { setTimeout(() => { state.carry?.removeFromParent(); state.carry = null; }, 2500); } }
      }
      if (w.hop > 0) { w.hop = Math.max(0, w.hop - dt * 2.2); py += Math.sin(w.hop * Math.PI) * 1.1; }
      w.h.group.position.set(px, py, pz);
      w.h.group.visible = !((w.taken || w.tabFold) && w.h.p < 0.05);
      w.h.group.rotation.y = Math.atan2(camera.position.x - px, camera.position.z - pz);
      const sgn = Math.sign((x2 - x) * camRight.x + (z2 - z) * camRight.z) || w.flip; w.flip += (sgn - w.flip) * Math.min(1, dt * 8);
      w.node.scale.x = 1.35 * (Math.abs(w.flip) < 0.05 ? 0.05 : w.flip);
      w.h.update(dt);
    }
    if (trail && ph === 'journey') { let n = PATH.s.findIndex((s) => s > state.S); if (n < 0) n = PATH.pts.length; if (n > 1 && n !== trail.userData.n) { trail.userData.n = n; trail.geometry.dispose(); trail.geometry = ribbonRuns(roadRuns(PATH.pts.slice(0, n)), 1.0, ROAD_H + 0.006); } }
    updateChapters();
  }
  // the station rings pulse while you choose or draw
  const showRings = ['intro', 'draw', 'ready'].includes(ph);
  for (const s of rings) { s.visible = showRings; if (showRings) { const st = s.userData.st, on = PATH && st.onPath; s.scale.setScalar((on ? 8.5 : 7) * (1 + Math.sin(t * 2.4 + st.x) * 0.06)); s.material.opacity = on ? 1 : 0.7; } }
  // fairy lights twinkle (stronger as night falls); felt stars bob and turn
  if (state.style === 'wool') {
    const night = THREE.MathUtils.smoothstep(moodK, 0.55, 1.0), base = 0.35 + 0.65 * night;
    bulbMats.forEach((m, k) => { m.opacity = base * (0.7 + 0.3 * Math.sin(t * 2.3 + k * 2.1)); });
    if (stars) for (const m of stars.children) { const f = m.userData.float; if (f) { m.position.y = f.y + Math.sin(t * 0.6 + f.ph) * 0.5; m.rotation.y += f.spin * dt; } }
  }
  updateHover();
  updateCamera(dt, t);
  if (kavad && kavad.group.visible) { kavad.renderViews(stationCam, aimStation); fitShadow(lights, cam.target); }
  post.render(t);
  if (film && film.active) filmTick(t);
}

// ---- pushable card buttons and their paper tick -------------------------------------------------------------------
const ICON = {
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  follow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3"/><path d="M6 20c1-4 3.5-6 6-6s5 2 6 6"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="2.6" height="14" rx="1"/><path d="M19 5.5v13L8.5 12z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="16.4" y="5" width="2.6" height="14" rx="1"/><path d="M5 5.5v13L15.5 12z"/></svg>',
  voice: '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 3.5h21v13.5H12l-5.5 4.5v-4.5h-3z"/></svg>',
  voiceOff: '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M3.5 3.5h21v13.5H12l-5.5 4.5v-4.5h-3z"/><path d="M9 7.5l10 6M19 7.5l-10 6"/></svg>',
  names: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 12V5h7l10 10-7 7z"/><circle cx="7" cy="9" r="1.4" fill="currentColor"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="7" width="13" height="11" rx="2"/><path d="M16 11l5-3v9l-5-3z"/><path d="M6 7l2-3M10 7l2-3" stroke-linecap="round"/></svg>',
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/></svg>',
};
function pushable(el) {
  if (el.classList.contains('push')) return;
  const front = document.createElement('span'); front.className = 'p-front';
  while (el.firstChild) front.appendChild(el.firstChild);
  el.append(Object.assign(document.createElement('span'), { className: 'p-shadow' }), Object.assign(document.createElement('span'), { className: 'p-edge' }), front);
  el.classList.add('push');
  el.addEventListener('pointerdown', () => { song.unlock(); song.tick(); });
}
const label = (el, html) => { (el.querySelector('.p-front') || el).innerHTML = html; };
$$('.btn, .choice, .craft, .icon-btn, .opt').forEach(pushable);

// ---- the wool world's own decorations: felt stars over the cloth, fairy lights on the houses ------------------------
let stars = null; const bulbMats = [];
function feltStars() {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const r = rng(404), cols = ['#f3b8c8', '#f7d6dc', '#e9a6b8', '#fff0e6', '#f0c27a'];
  const mats = cols.map((c) => feltMaterial(c));
  const geos = [0, 1, 2].map((k) => {
    const R = 1.3 + k * 0.35, rr = R * 0.48, sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr : R; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.26, bevelOffset: -0.18, bevelSegments: 4, curveSegments: 1 }); geo.center(); return geo;
  });
  for (let i = 0; i < 90; i++) {
    let x, z; do { x = (r() - 0.5) * MW * 1.9; z = (r() - 0.5) * MD * 1.9; } while (Math.abs(x) < MW / 2 + 4 && z > MAP.z0 - 4 && z < MAP.z1 + 4);
    const m = new THREE.Mesh(geos[i % 3], mats[Math.floor(r() * mats.length)]); m.castShadow = true; m.receiveShadow = true; m.userData.noStyle = true;
    const floating = r() < 0.55;
    m.position.set(x, floating ? 3 + r() * 14 : 0.3, z);
    if (floating) m.rotation.set(-0.5 + (r() - 0.5) * 0.6, r() * 6.28, (r() - 0.5) * 0.6); else m.rotation.set(-Math.PI / 2, 0, r() * 6.28);
    m.userData.float = floating ? { y: m.position.y, ph: r() * 6.28, spin: (r() - 0.5) * 0.3 } : null;
    g.add(m);
  }
  return g;
}
// a string of bulbs on a sagging wire across a front, in the piece's own frame: [x0, x1, y, z, sag, bulbs]
const FAIRY = { house: [-1.55, 1.55, 2.2, 1.55, 0.35, 9], hut: [-1.35, 1.35, 1.5, 1.35, 0.3, 8], palace: [-4.4, 4.4, 3.45, 0.4, 0.55, 17], boat: [-1.0, 0.05, 1.7, 0.1, 0.25, 6] };
function fairyLights(kind) {
  const [x0, x1, y, z, sag, n] = FAIRY[kind], g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, y - sag * 4 * u * (1 - u), z)); }
  const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#3a2a20' })); wire.userData.noStyle = true; g.add(wire);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, b = new THREE.Sprite(bulbMats[i % bulbMats.length]); b.position.set(x0 + (x1 - x0) * u, y - sag * 4 * u * (1 - u) - 0.08, z + 0.02); b.scale.setScalar(0.55); g.add(b); }
  g.userData.fairy = true; return g;
}
function woolDecor() {
  const on = state.style === 'wool';
  if (!bulbMats.length) for (let k = 0; k < 3; k++) bulbMats.push(new THREE.SpriteMaterial({ map: flameMat.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.4, 1.7, 1.0) }));
  if (on && !stars) stars = feltStars();
  if (stars) stars.visible = on;
  for (const p of pops) {
    if (!FAIRY[p.kind]) continue;
    const node = p.h.pivot.children[0];
    if (on && !p.fairy) { p.fairy = fairyLights(p.kind); node.add(p.fairy); }
    if (!on && p.fairy) { node.remove(p.fairy); p.fairy = null; }
  }
}

// ---- crafts: paper, wool, clay, wood ----------------------------------------------------------------------------
const styleRoots = () => [scene, ...Object.values(protos).flat()];
async function setStyle(name, { save = true } = {}) {
  if (!STYLES[name]) name = 'paper';
  state.style = name; document.body.dataset.style = name;
  applyStyle(styleRoots(), name, { role: (o) => o.userData.role || 'piece' });
  scene.environment = await environmentFor(renderer, name);
  if (clothMesh) clothMesh.material.color.set(STYLES[name].cloth);
  $$('.craft[data-style]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.style === name)));
  label($('btn-style'), `<i class="swatch" style="--a:${STYLES[name].swatch[0]};--b:${STYLES[name].swatch[1]}"></i>`); $('btn-style').title = `Made of ${STYLES[name].name.toLowerCase()} · tap to change`;
  $('intro-title').querySelector('span').textContent = `in ${STYLES[name].name.toLowerCase()}.`;
  $('intro').querySelector('.eyebrow').textContent = `A pop-up Ramayana · ${STYLES[name].note}`;
  document.title = `Setu · the Ramayana in ${STYLES[name].name.toLowerCase()}`;
  if (save) try { localStorage.setItem('setu-style', name); } catch {}
  if (flameMat) woolDecor();
}
$$('.craft[data-style]').forEach((b) => (b.onclick = () => setStyle(b.dataset.style)));
function setVoice(l) {   // the storyteller on (Hindi) or off
  if (!VOICES[l]) return; narr.stop(); narr.lang = l; try { localStorage.setItem('setu-voice', l); } catch {}
  syncButtons();
  const B = state.beats;
  if (l !== 'off' && state.phase === 'journey' && B && B.i < B.st.events.length) { B.left = Math.max(B.left, beatTime(B.st, B.i)); tell(`${B.st.id}-${B.i}`, spoken(B.st, B.i)); }
  if (l !== 'off' && state.phase === 'kavad' && state.kav && state.kav.i >= 0 && state.kav.i < stationsOnPath.length) kavadShow();
  if (l !== 'off' && !['journey', 'kavad'].includes(state.phase)) toast('कथा हिन्दी में सुनाई जाएगी · told in Hindi', 2400);
}
function setText(l) {   // the captions and the Kavad's painted pages, in English or Hindi
  if (l !== 'en' && l !== 'hi') return; textLang = l; try { localStorage.setItem('setu-text', l); } catch {}
  syncButtons();
  const B = state.beats, K = state.kav;
  if (state.phase === 'journey' && B && B.i < B.st.events.length) $('caption').querySelector('p').textContent = B.st.textOf(B.i);
  if (state.phase === 'kavad' && K && K.i >= 0 && K.i < stationsOnPath.length) { kavad.page(K.i, K.beat); $('caption').querySelector('p').textContent = stationsOnPath[K.i].textOf(K.beat); }
}
$$('.craft[data-voice]').forEach((b) => (b.onclick = () => { song.unlock(); setVoice(b.dataset.voice); }));
$$('.craft[data-text]').forEach((b) => (b.onclick = () => setText(b.dataset.text)));
$('btn-voice').onclick = () => { song.unlock(); setVoice(narr.lang === 'off' ? 'hi' : 'off'); };
$$('.craft[data-voice]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.voice === narr.lang)));
$$('.craft[data-text]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.text === textLang)));
$('btn-style').onclick = () => { const k = Object.keys(STYLES); setStyle(k[(k.indexOf(state.style) + 1) % k.length]); };

// ---- make a film: play the story and record it, captions drawn in -------------------------------------------------
let film = null, filmInfo = null;
const filmOpts = { format: 'landscape', story: 'walk', pace: 'short' };
$$('.optrow').forEach((row) => row.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
  filmOpts[row.dataset.key] = b.dataset.v; row.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
})));
function openFilmSheet() {
  if (!filmSupported()) { toast('This browser cannot record video. Try Chrome, Edge or Safari on a computer.'); return; }
  state.paused = true; syncButtons(); $('filmsheet').classList.add('open');
}
function closeFilmSheet() { $('filmsheet').classList.remove('open'); }
function toast(html, ms = 6000) { const el = $('toast'); el.innerHTML = html; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), ms); }
function filmOverlay() {
  const el = $('caption'), K = state.kav;
  let caption = null;
  if (state.phase === 'kavad' && K && K.i >= 0 && K.i < stationsOnPath.length) {
    if (filmInfo.format === 'reel') { const st = stationsOnPath[K.i]; caption = { kanda: st.kanda, dev: st.dev, name: st.name, line: st.textOf(K.beat), rasa: RASAS[st.rasas[K.beat]] }; }
  } else if (el.classList.contains('show')) {
    caption = { kanda: el.querySelector('.kanda').textContent.split('·')[0].trim(), dev: el.querySelector('.dev').textContent, name: el.querySelector('h2').textContent, line: el.querySelector('p').textContent, rasa: rasaNowKey ? RASAS[rasaNowKey] : null };
  }
  const R = ragaNow && RAGAS[ragaNow];
  const kb = $('kanda');
  return {
    banner: kb.classList.contains('show') ? { name: kb.querySelector('b').textContent, dev: kb.querySelector('span').textContent } : null,
    caption,
    chapters: ['journey', 'return', 'kavad'].includes(state.phase) ? stationsOnPath.map((s) => ({ name: s.name, seen: s.seen })) : null,
    raga: R && ['journey', 'return', 'kavad', 'lamps'].includes(state.phase) ? { dev: `राग ${R.dev}`, text: `Raag ${R.name} · ${R.time}` } : null,
    title: { eyebrow: `A pop-up Ramayana · ${STYLES[state.style].note}`, text: filmInfo.story === 'kavad' ? 'The Kavad of the Ramayana' : `Setu · the Ramayana in ${STYLES[state.style].name.toLowerCase()}`, sub: 'सेतु · रामायण' },
  };
}
let filmVoice = null;
function startFilm() {
  if (!ready) { toast('Still cutting the paper. Try again in a moment.'); return; }
  closeFilmSheet(); song.unlock();
  film ||= new Film({ source: renderer.domElement, audio: song });
  filmSize = FILM_SIZES[filmOpts.format]; renderer.setPixelRatio(1); vw = 0; fitView();
  document.body.classList.add('filming');
  filmVoice = narr.lang; if (filmOpts.pace === 'short') narr.lang = 'off';   // a short film is music only; the full one is told aloud
  if (filmOpts.story === 'kavad') openKavad(); else watchEpic();
  state.speed = filmOpts.pace === 'short' ? 3 : 1.5; state.paused = false; syncButtons();
  filmInfo = { ...filmOpts, ending: 0, t0: state.t };
  film.start({ format: filmOpts.format, name: `setu-ramayana-${filmOpts.story}-${filmOpts.format}` });
}
function filmTick(t) {
  film.frame(filmOverlay());
  const sec = Math.floor((performance.now() - film.t0) / 1000); $('rec').querySelector('span').textContent = `REC ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  if (state.phase === 'end') { filmInfo.ending ||= t; if (t - filmInfo.ending > 2.5) finishFilm(true); }
}
async function finishFilm(save) {
  if (!film || !film.active) return;
  const r = await film.stop(save);
  filmSize = null; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); vw = 0; fitView();
  document.body.classList.remove('filming'); state.speed = 1; if (filmVoice) { narr.lang = filmVoice; filmVoice = null; } syncButtons();
  if (!r) return;
  window.__setu.lastFilm = { bytes: r.blob.size, type: r.blob.type, seconds: Math.round(r.seconds) };
  if (!window.__setuNoDownload) { const a = document.createElement('a'); a.href = r.url; a.download = r.filename; document.body.appendChild(a); a.click(); a.remove(); }
  toast(`Your film is saved: <b>${r.filename}</b> (${(r.blob.size / 1e6).toFixed(1)} MB). <a href="${r.url}" download="${r.filename}">Save it again</a>`, 12000);
}
$('c-film').onclick = () => openFilmSheet();
$('btn-film').onclick = () => openFilmSheet();
$('btn-film-end').onclick = () => openFilmSheet();
$('btn-film-cancel').onclick = () => { closeFilmSheet(); };
$('btn-rec').onclick = () => startFilm();
$('btn-rec-stop').onclick = () => finishFilm(true);

// ---- buttons ------------------------------------------------------------------------------------------------------
function syncButtons() {
  label($('btn-pause'), state.paused ? `${ICON.play}<span class="lbl">Play</span>` : `${ICON.pause}<span class="lbl">Pause</span>`);
  if (state.phase === 'kavad') label($('btn-view'), cam.mode === 'kavad' ? `${ICON.follow}<span class="lbl">Step inside</span>` : `${ICON.map}<span class="lbl">The Kavad</span>`);
  else label($('btn-view'), cam.mode === 'map' ? `${ICON.follow}<span class="lbl">Follow them</span>` : `${ICON.map}<span class="lbl">Map view</span>`);
  label($('btn-speed'), `${state.speed}×`); $('btn-speed').title = `Speed ${state.speed}×`;
  label($('btn-film'), ICON.film);
  label($('btn-prev'), `${ICON.prev}<span class="lbl">Back</span>`);
  label($('btn-next'), `<span class="lbl">Next</span>${ICON.next}`);
  label($('btn-voice'), narr.lang === 'off' ? ICON.voiceOff : `<span class="vb">${ICON.voice}<b lang="hi">हि</b></span>`); $('btn-voice').setAttribute('aria-label', narr.lang === 'off' ? 'Storyteller off' : 'Storyteller on, in Hindi'); $('btn-voice').title = `Storyteller: ${narr.lang === 'off' ? 'off' : 'हिन्दी'} (V)`; $('btn-voice').classList.toggle('off', narr.lang === 'off');
  $$('.craft[data-voice]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.voice === narr.lang)));
  $$('.craft[data-text]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.text === textLang)));
  label($('btn-names'), ICON.names); $('btn-names').title = `Names on hover: ${state.labels ? 'on' : 'off'} (N)`; $('btn-names').setAttribute('aria-pressed', String(state.labels));
}
let ready = false, queued = null;
const whenReady = (fn) => () => { song.unlock(); if (ready) fn(); else { queued = fn; $('intro').classList.add('waiting'); } };
$('c-watch').onclick = whenReady(() => watchEpic());
$('c-draw').onclick = whenReady(() => toDraw());
$('c-kavad').onclick = whenReady(() => openKavad());
$('btn-clear').onclick = () => toDraw();
$('btn-back').onclick = () => toIntro();
$('btn-redraw').onclick = () => toDraw();
$('btn-begin').onclick = () => begin();
$('btn-again').onclick = () => watchEpic();
$('btn-kavad-again').onclick = () => openKavad();
$('btn-own').onclick = () => { song.unlock(); toDraw(); };
// ---- back / next: scene by scene, place by place -------------------------------------------------------------------
function storyFlags() {   // who is where follows from which places have been seen
  const seen = (id) => stationsOnPath.some((s) => s.id === id && s.seen);
  const sita = walkers.find((w) => w.id === 'sita'), hanu = walkers.find((w) => w.id === 'hanuman');
  const taken = seen('panchavati') && !seen('ashokavatika');
  if (sita && sita.taken !== taken) { sita.taken = taken; sita.h.set(taken ? 0 : 1); }
  if (hanu) { const joined = seen('kishkindha'); if (joined && hanu.waiting) { hanu.waiting = false; hanu.h.group.visible = true; hanu.h.set(1, 0.2); } if (!joined && !hanu.waiting) { hanu.waiting = true; hanu.h.group.visible = false; hanu.h.reset(0); } }
  if (ravana && seen('lanka') === false && ravana.done) ravana.h.set(1);
}
function revealUpTo(S) {   // everything the travellers have already passed stands up at once
  for (const p of pops) if (!p.done && !p.hold) { const [d, s] = nearestS(p.x, p.z); if (s <= S + 4 && d < (p.station ? 15 : 13)) reveal(p, Math.random() * 0.3); }
  for (const d of drops) if (d.t < 0) { const [dd, s] = nearestS(d.x, d.z); if (s <= S + 4 && dd < (d.flow ? 15 : 17)) { d.t = 0; d.mesh.visible = true; d.delay = Math.random() * 0.3; } }
}
function gotoStation(i) {
  if (state.phase !== 'journey') return;
  state.leap = null; state.beats = null; state.pause = 0; hideCaption(); narr.stop(); hideTableau(true);
  if (i >= stationsOnPath.length) { stationsOnPath.forEach((s) => (s.seen = true)); storyFlags(); state.S = PATH.len; revealUpTo(PATH.len); return; }
  i = Math.max(0, i);
  stationsOnPath.forEach((s, k) => (s.seen = k < i));
  state.S = Math.max(0, stationsOnPath[i].s - 0.01); state.noteIdx = state.notes.findIndex((n) => n.s > state.S); if (state.noteIdx < 0) state.noteIdx = state.notes.length;
  storyFlags(); revealUpTo(state.S);
}
const currentStation = () => { let k = -1; stationsOnPath.forEach((s, i) => { if (s.seen) k = i; }); return k; };
function nextScene() {
  if (state.phase === 'kavad') return kavadNext();
  const B = state.beats;
  if (B && B.i < B.st.events.length - 1) { B.left = 0; return; }
  gotoStation(currentStation() + 1);
}
function prevScene() {
  if (state.phase === 'kavad') return kavadPrev();
  const B = state.beats;
  if (B && B.i > 0) { B.i -= 2; B.left = 0; return; }
  const k = currentStation(); gotoStation(B ? k - 1 : k);
}
$('btn-next').onclick = () => nextScene();
$('btn-prev').onclick = () => prevScene();
$('btn-names').onclick = () => { state.labels = !state.labels; try { localStorage.setItem('setu-labels', state.labels ? 'on' : 'off'); } catch {} if (!state.labels) $('tag').classList.remove('show'); syncButtons(); };

$('btn-pause').onclick = () => { state.paused = !state.paused; state.paused ? narr.pause() : narr.resume(); syncButtons(); };
$('btn-view').onclick = () => { if (state.phase === 'kavad') cam.mode = cam.mode === 'kavad' ? 'follow' : 'kavad'; else if (cam.mode === 'map') cam.mode = 'follow'; else setMapView(); syncButtons(); };
$('btn-speed').onclick = () => { state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 0.5 : 1; syncButtons(); };
$('btn-sound').onclick = () => { song.unlock(); song.setMuted(!song.muted); if (song.muted) narr.stop(); $('btn-sound').classList.toggle('muted', song.muted); $('btn-sound').setAttribute('aria-label', song.muted ? 'Turn sound on' : 'Turn sound off'); };
$$('.btn-share').forEach((b) => (b.onclick = async () => { const f = b.querySelector('.p-front') || b, old = f.innerHTML; try { await navigator.clipboard.writeText(location.href); f.textContent = 'Link copied ✓'; } catch { f.textContent = 'Copy the address bar'; } setTimeout(() => (f.innerHTML = old), 2200); }));
addEventListener('keydown', (e) => { if (['journey', 'kavad'].includes(state.phase)) { if (e.key === 'ArrowRight') nextScene(); if (e.key === 'ArrowLeft') prevScene(); } if (e.key === 'n' || e.key === 'N') $('btn-names').click(); if (e.key === 'v' || e.key === 'V') $('btn-voice').click(); if (e.key === ' ' && ['journey', 'kavad'].includes(state.phase)) { e.preventDefault(); $('btn-pause').click(); } if (e.key === 'Escape' && ['draw', 'ready'].includes(state.phase)) toIntro(); });

// ---- start ----------------------------------------------------------------------------------------------------------
function loadFailed(err) {
  console.error('Setu could not start', err);
  const card = $('loading'); setPhase('loading');
  card.innerHTML = `<p>The paper tore while cutting.</p><small>This usually means the browser kept an old copy of one file after an update.</small><button class="btn primary" id="btn-reload" style="margin-top:14px">Reload Setu</button>`;
  const b = $('btn-reload'); pushable(b); b.onclick = () => { location.replace(location.pathname + '?fresh=' + Date.now() + location.hash); };
  $('intro').classList.remove('waiting'); const pr = $('intro').querySelector('.prep span'); if (pr) pr.textContent = 'the paper tore. Reload to try again.';
}
window.addEventListener('unhandledrejection', (e) => { if (!ready) loadFailed(e.reason); });
(async () => {
  setPhase('loading'); requestAnimationFrame(tick);
  flameMat = new THREE.SpriteMaterial({ map: glowTexture('flame'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 1.6, 1.0) });
  lanternMat = new THREE.SpriteMaterial({ map: glowTexture('lantern'), transparent: true, depthWrite: false, color: new THREE.Color(1.8, 1.5, 1.2) });
  ringMat = new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, depthWrite: false, depthTest: false });
  await buildGround();
  waterMat = paperMaterial({ map: waterTexture(), normalMap: paper.normalMap, normalScale: 0.4 }); waterMat.userData.water = true;
  edgeCache.set(waterMat, paperMaterial({ color: '#cfe8e2', normalMap: paper.normalMap, normalScale: 0.4 }));   // cut teal paper shows a pale edge
  sandMat = tileMat('#e3cf9c');
  buildPatches(); buildRings();
  let saved = null; try { saved = new URLSearchParams(location.search).get('style') || localStorage.getItem('setu-style'); } catch {}
  await setStyle(saved || 'paper', { save: false });
  setMapView();
  const shared = location.hash.startsWith('#p=') ? decodePath(location.hash.slice(3)) : null;
  setPhase(shared ? 'loading' : 'intro');   // the welcome card is readable while the paper is cut
  const bar = $('loading').querySelector('i'), small = $('loading').querySelector('small'), prog = $('intro-progress');
  await cutPaper((i, n) => { const pc = Math.round((i / n) * 100); bar.style.width = `${pc}%`; small.textContent = `${i} / ${n} pieces`; prog.style.width = `${pc}%`; });
  await setStyle(state.style, { save: false });   // the new pieces take the chosen craft
  ready = true; warmTableaux(); $('intro').classList.remove('waiting'); $('intro').classList.add('is-ready');
  if (shared) { toDraw(); adoptPath(shared, notesFor(shared)); $('ready-msg').innerHTML = 'Someone drew this road for you. ' + $('ready-msg').innerHTML; }
  if (queued) { const f = queued; queued = null; f(); }
  window.__setu = { frames: (n) => { for (let i = 0; i < n; i++) step(); return state.t.toFixed(2); },
    // frame-exact capture for README stills and the highlight video: fixed 1/fps steps, the film's overlays drawn in
    capStart: (format = 'hd', fps = 24) => { film ||= new Film({ source: renderer.domElement, audio: song }); filmSize = FILM_SIZES[format]; renderer.setPixelRatio(1); vw = 0; fitView(); film.prepare(format); filmInfo = { story: 'walk', format, ending: 0 }; state.fixedDt = 1 / fps; return filmSize.join('x'); },
    capEnd: () => { state.fixedDt = 0; filmSize = null; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); vw = 0; fitView(); return 'ok'; },
    cap: async (name, n = 1, from = 0, url = 'http://localhost:5196/f/') => { for (let i = 0; i < n; i++) { step(); film.frame(filmOverlay()); await fetch(`${url}${name}-${String(from + i).padStart(4, '0')}.jpg`, { method: 'POST', body: film.canvas.toDataURL('image/jpeg', 0.9) }); } return from + n; },
    next: () => nextScene(),
    go: (id, b = 0) => { const i = stationsOnPath.findIndex((q) => q.id === id); if (i < 0) return null; gotoStation(i); for (let k = 0; k < 600 && !(state.beats && state.beats.st.id === id); k++) step(); for (let k = 0; k < b; k++) { nextScene(); step(); step(); } return state.beats && [state.beats.st.id, state.beats.i]; }, state2: () => ({ phase: state.phase, beat: state.beats && [state.beats.st.id, state.beats.i], kav: state.kav && [state.kav.i, state.kav.beat], S: +state.S.toFixed(1) }), tap: (kind) => { const p = pops.find((q) => q.kind === kind && q.done); if (p) tapThing(p.h.group); return !!p; }, film: () => film, finishFilm, filmOpts, startFilm, stations: STATIONS, state, cam, get path() { return PATH; }, pops: () => pops.length, begin, watchEpic, skip: (s) => { state.S = s; } };
})();
