// Setu / styles.js: one world, four crafts. Every piece keeps its print (the colours and motifs); a style swaps the
// material it is made of, how thick the pieces are, the ground's weave and the cloth it sits on.
//   paper  Sanjhi papercut: matte card, thin cut edges (the default; the papercraft kit's own paper lighting)
//   wool   needle-felted wool on a knitted ground: fibre sheen at the edges, chunky felted pieces, a plum night cloth
//   clay   claymation plasticine: soft highlights, thumbprints, thick squashy slabs
//   wood   Channapatna lacquer toys (Karnataka): glossy lacquer over turned wood, visible grain
import * as THREE from 'three';
import { normalMap, rng } from '../lib/paperkit-2d.js';

export const STYLES = {
  paper: { name: 'Paper', note: 'Sanjhi papercut', exposure: 1, thick: 1, bevel: 0, cloth: '#7a3226', bg: '#3a1c16', swatch: ['#f3e6c8', '#c8402a'] },
  wool: { name: 'Wool', note: 'needle felt and knit', exposure: 0.95, thick: 4.5, bevel: 0.45, shells: 2, fins: 0.16, cloth: '#4a2244', bg: '#2e1430', swatch: ['#e9a6b8', '#6a3a6a'] },
  clay: { name: 'Clay', note: 'claymation', exposure: 0.62, thick: 5, bevel: 0.48, cloth: '#2f4a5a', bg: '#1e2f3a', swatch: ['#f0b46a', '#3f7ab0'] },
  wood: { name: 'Wood', note: 'Channapatna lacquer toys', exposure: 0.66, thick: 4, bevel: 0.38, cloth: '#4a2a16', bg: '#2a170c', swatch: ['#e8b43a', '#b8302a'] },
};

// ---- procedural textures --------------------------------------------------------------------------------------
function canvas(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
function tex(c, { srgb = false, rep = 1 } = {}) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
function fibres(n = 512, count = 14000, seed = 3) {     // short curly fibres, light and dark, on mid grey
  const c = canvas(n), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = r() * n, y = r() * n, a = r() * Math.PI * 2, L = 4 + r() * 10, k = (r() - 0.5) * 1.2;
    g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.15 + r() * 0.2})` : `rgba(0,0,0,${0.12 + r() * 0.18})`; g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + k) * L * 0.6, y + Math.sin(a + k) * L * 0.6, x + Math.cos(a) * L, y + Math.sin(a) * L);
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) if (dx || dy) { g.save(); g.translate(dx, dy); g.stroke(); g.restore(); }
    g.stroke();
  }
  return c;
}
function knit(n = 256, seed = 5) {   // rows of V stitches (stockinette), cream with shading: a colour map tinted by the patch
  const c = canvas(n), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#b4a49e'; g.fillRect(0, 0, n, n);
  const cols = 8, rows = 10, w = n / cols, h = n / rows;
  for (let j = -1; j <= rows; j++) for (let i = 0; i <= cols; i++) for (const sd of [-1, 1]) {
    const cx = i * w + w / 2 + sd * w * 0.22, cy = j * h + h / 2;
    const gr = g.createLinearGradient(cx, cy - h * 0.6, cx, cy + h * 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#f6eeea'); gr.addColorStop(1, '#cbbcb6');
    g.fillStyle = gr; g.save(); g.translate(cx, cy); g.rotate(sd * 0.55); g.beginPath(); g.ellipse(0, 0, w * 0.26, h * 0.62, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.globalAlpha = 0.5; g.drawImage(fibres(n, 3000, seed + 1), 0, 0); g.globalAlpha = 1;
  return c;
}
function thumbprints(n = 512, seed = 9) {   // soft dents and concentric fingerprint ridges
  const c = canvas(n), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 40; i++) { const x = r() * n, y = r() * n, R = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 7; i++) { const x = r() * n, y = r() * n; g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1.2; for (let k = 3; k < 30; k += 3) { g.beginPath(); g.ellipse(x, y, k * 1.2, k, r(), 0, Math.PI * 2); g.stroke(); } }
  return c;
}
function grain(n = 512, seed = 13) {   // wood grain under the lacquer
  const c = canvas(n), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let y = 0; y < n; y += 3) { g.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); for (let x = 0; x <= n; x += 8) { const yy = y + Math.sin(x * 0.02 + y * 0.07) * 4 + Math.sin(x * 0.007) * 6; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
  return c;
}
function fuzzAlpha(n = 256, seed = 21) {   // white fibres on black: the alpha that clips each wool shell
  const c = canvas(n), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
  for (let i = 0; i < 2600; i++) { const x = r() * n, y = r() * n, a = r() * 6.28, L = 2 + r() * 7; g.strokeStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.lineWidth = 0.8 + r() * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  return c;
}
function finTexture(w = 256, h = 64, seed = 31) {   // fibre strands standing out of the edge: rooted at the bottom, wispy at the top
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, h, 0, h * 0.75); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, h * 0.7, w, h * 0.3);
  g.lineCap = 'round';
  for (let i = 0; i < 520; i++) {
    const x = r() * w, L = h * (0.3 + r() * 0.7), lean = (r() - 0.5) * 22, curl = (r() - 0.5) * 18;
    g.strokeStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; g.lineWidth = 0.7 + r() * 1.1;
    g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + curl, h - L * 0.6, x + lean, h - L); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t;
}
let T = null;
function textures() {
  if (T) return T;
  T = {
    fibreN: tex(normalMap(fibres(), 2.2), { rep: 1.6 }),
    fibrePage: tex(normalMap(fibres(), 1.6), { rep: 40 }),
    thumbPage: tex(normalMap(thumbprints(), 2.0), { rep: 14 }),
    grainPage: tex(normalMap(grain(), 1.0), { rep: 18 }),
    fuzz: tex(fuzzAlpha(), { rep: 2.2 }),
    fin: finTexture(),
    knit: tex(knit(), { srgb: true, rep: 0.55 }),
    knitN: tex(normalMap(knit(), 3.5), { rep: 0.55 }),
    thumbN: tex(normalMap(thumbprints(), 2.5), { rep: 0.5 }),
    grainN: tex(normalMap(grain(), 1.4), { rep: 0.6 }),
  };
  return T;
}

// ---- material variants ----------------------------------------------------------------------------------------
const cache = new Map();   // original material -> { wool, clay, wood }
function common(m) { return { color: m.color.clone(), map: m.map, side: m.side, emissive: m.emissive?.clone(), emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity }; }
function variant(m, style, role) {
  if (style === 'paper') return m;
  let v = cache.get(m); if (!v) { v = {}; cache.set(m, v); }
  if (v[style]) return v[style];
  const t = textures(), base = common(m);
  if (style === 'wool' || style === 'clay' || style === 'wood') base.side = THREE.FrontSide;
  const water = !!m.userData.water, page = role === 'page';
  if (style === 'wool') {
    const ground = role === 'ground';
    v.wool = new THREE.MeshPhysicalMaterial({ ...base, map: ground ? t.knit : base.map, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffd9e6').multiplyScalar(0.55), normalMap: ground ? t.knitN : page ? t.fibrePage : t.fibreN, normalScale: new THREE.Vector2(1.1, 1.1) });
    if (water) v.wool.color.set('#5aa6b4');
  } else if (style === 'clay') {
    v.clay = new THREE.MeshStandardMaterial({ ...base, map: role === 'ground' ? null : base.map, roughness: 0.5, metalness: 0, normalMap: page ? t.thumbPage : t.thumbN, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 0.18 });
    if (!water && role === 'ground') v.clay.color.multiplyScalar(0.92);
    if (water) { v.clay.color.set('#3f9cb0'); v.clay.roughness = 0.25; }
  } else if (style === 'wood') {
    v.wood = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.38, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.14, normalMap: page ? t.grainPage : t.grainN, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.22 });
  }
  if (style === 'woolFin') {
    v[style] = new THREE.MeshLambertMaterial({ color: base.color.clone().multiplyScalar(1.12), alphaMap: t.fin, alphaTest: 0.42, side: THREE.DoubleSide });
    v[style].userData.styleOf = m; return v[style];
  }
  if (style.startsWith('woolShell')) {
    const k = style === 'woolShell1' ? 0.45 : 0.72;
    v[style] = new THREE.MeshLambertMaterial({ color: base.color.clone().multiplyScalar(1.08), map: base.map, alphaMap: t.fuzz, alphaTest: k, side: THREE.DoubleSide });
    if (water) v[style].color.set('#6ab0bc');
  }
  v[style].userData.styleOf = m;
  return v[style];
}

// The glowing materials (windows, the Pushpaka) are driven every frame by the moods: hand them the variant too.
export function feltMaterial(color) {
  const t = textures();
  return new THREE.MeshPhysicalMaterial({ color, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffe0ea').multiplyScalar(0.6), normalMap: t.fibreN, normalScale: new THREE.Vector2(1.2, 1.2) });
}
export function feltFinMaterial(color) { return new THREE.MeshLambertMaterial({ color, alphaMap: textures().fin, alphaTest: 0.42, side: THREE.DoubleSide }); }
export function glowTargets(m) { const v = cache.get(m); return v ? [m, ...Object.values(v)] : [m]; }

// ---- shape: each craft rounds the cut card into its own body ----------------------------------------------------
const geoCache = new Map();   // original geometry -> { style: geometry, styleShell: geometry }
function splitLids(geo) {      // as makeCard does: back lid -> material 2, front lid -> 0, sides -> 1
  const lids = geo.groups.find((g) => g.materialIndex === 0), sides = geo.groups.find((g) => g.materialIndex === 1);
  geo.clearGroups(); geo.addGroup(lids.start, lids.count / 2, 2); geo.addGroup(lids.start + lids.count / 2, lids.count / 2, 0); geo.addGroup(sides.start, sides.count, 1);
}
function roundedGeometry(orig, card, S, three) {
  let c = geoCache.get(orig); if (!c) { c = {}; geoCache.set(orig, c); }
  const key = S.name; if (c[key]) return c[key];
  const pts = card.outline; if (!pts || pts.length < 3) return orig;
  let minW = Infinity; { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } minW = Math.min(x1 - x0, y1 - y0); }
  const T = card.thickness * S.thick, b = Math.min(T * S.bevel, minW * 0.08, 0.22), d = Math.max(0.005, T - 2 * b);
  let geo;
  try {
    geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.9, bevelOffset: -b * 0.9, bevelSegments: 3, curveSegments: 1 });
  } catch { return orig; }
  geo.translate(0, 0, -d / 2);
  if (three) splitLids(geo);
  geo.computeVertexNormals();
  geo.userData.styleOf = orig;
  c[key] = geo; return geo;
}
function finGeometry(orig, card, len) {
  let c = geoCache.get(orig); if (!c) { c = {}; geoCache.set(orig, c); }
  if (c.fin) return c.fin;
  let pts = card.outline; if (!pts || pts.length < 3) return null;
  if (pts.length > 160) { const st = Math.ceil(pts.length / 160); pts = pts.filter((_, i) => i % st === 0); }
  let area = 0; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; area += ax * by - bx * ay; }
  const sgn = area > 0 ? 1 : -1, n = pts.length, pos = [], uv = [], idx = [];
  const T = card.thickness * 4.5, zs = [-T * 0.3, 0, T * 0.3];
  let per = 0;
  const nrm = pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; return [sgn * dy / l, -sgn * dx / l]; });
  const us = pts.map((p, i) => { if (i) per += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return per; });
  for (const z of zs) {
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const k = i % n, [x, y] = pts[k], [nx, ny] = nrm[k], u = (i === n ? per + Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : us[k]) * 1.6;
      const foot = y < 0.05 && ny < -0.5;   // no fuzz hanging under the base
      const L = foot ? 0.001 : len * (0.8 + 0.4 * Math.sin(k * 1.7 + z * 30));
      pos.push(x - nx * 0.04, y - ny * 0.04, z, x + nx * L, y + ny * L, z); uv.push(u, 0, u, 1);
      if (i < n) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  c.fin = g; return g;
}
function shellGeometry(geo, k) {   // the body pushed out along its normals: one wool shell
  const key = 'shell' + k; if (geo.userData[key]) return geo.userData[key];
  const s = geo.clone(), p = s.attributes.position, n = s.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k);
  p.needsUpdate = true; geo.userData[key] = s; return s;
}

/** Re-skin everything under the given roots. role(mesh) -> 'ground' for the page, patches and water. */
export function applyStyle(roots, style, { role = () => 'piece' } = {}) {
  const S = STYLES[style];
  const meshes = []; for (const root of roots) root.traverse((o) => { if (o.isMesh && !o.userData.noStyle) meshes.push(o); });
  for (const o of meshes) {
    for (const ch of [...o.children]) if (ch.userData.shell) o.remove(ch);
    if (o.userData.baseZ === undefined) o.userData.baseZ = o.scale.z;
    const cur = o.material, orig = Array.isArray(cur) ? cur.map((m) => m.userData.styleOf || m) : (cur.userData.styleOf || cur), rl = role(o);
    if (!['MeshLambertMaterial', 'MeshStandardMaterial', 'MeshPhysicalMaterial'].includes((Array.isArray(orig) ? orig[0] : orig).type)) continue;
    o.material = Array.isArray(orig) ? orig.map((m) => variant(m, style, rl)) : variant(orig, style, rl);
    if (o.userData.card) {
      const og = o.geometry.userData.styleOf || o.geometry;
      o.geometry = S.bevel ? roundedGeometry(og, o.userData.card, S, Array.isArray(orig) && orig.length > 2) : og;
      o.scale.z = o.userData.baseZ;
      if (S.fins) {   // fuzzy silhouette: fibres standing out of the outline (shells cover the faces, fins the edges)
        const fg = finGeometry(og, o.userData.card, S.fins);
        if (fg) {
          const edgeMat = Array.isArray(orig) ? (orig[1] || orig[0]) : orig, fm = variant(edgeMat, 'woolFin', rl);
          if (!fm.userData.colored && o.userData.card.color) { fm.color.set(o.userData.card.color).lerp(new THREE.Color('#fff4ee'), 0.18); fm.userData.colored = true; }   // the fuzz is the felt's own colour, a touch paler at the tips
          const fin = new THREE.Mesh(fg, fm); fin.userData.shell = true; fin.userData.noStyle = true; fin.castShadow = false; fin.receiveShadow = true; fin.renderOrder = 1; o.add(fin); }
      }
      if (S.shells) for (let k = 1; k <= S.shells; k++) {
        const sh = new THREE.Mesh(shellGeometry(o.geometry, 0.035 * k), Array.isArray(orig) ? orig.map((m) => variant(m, 'woolShell' + k, rl)) : variant(orig, 'woolShell' + k, rl));
        sh.userData.shell = true; sh.userData.noStyle = true; sh.castShadow = false; sh.receiveShadow = true; o.add(sh);
      }
    } else if (S.shells && rl === 'ground' && (o.userData.flatGeo || o.geometry.type === 'ShapeGeometry')) {
      // knitted ground: one fuzz layer just above each patch's top face
      const sh = new THREE.Mesh(o.userData.flatGeo || o.geometry, variant(Array.isArray(orig) ? orig[0] : orig, 'woolShell1', rl)); sh.position.y = 0.025; sh.userData.shell = true; sh.userData.noStyle = true; o.add(sh);
    }
  }
}

let envTex = null;
export async function environmentFor(renderer, style) {
  if (style !== 'clay' && style !== 'wood') return null;
  if (envTex) return envTex;
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const pm = new THREE.PMREMGenerator(renderer); envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  return envTex;
}
