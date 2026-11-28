// Setu / world.js: the map of the journey. Pure geometry (rivers, coast, Lanka, the stations, which land is where) and
// the pencil sketch printed on the page before anything is painted. North is -z (the top of the overview).
import { rng } from '../lib/paperkit-2d.js';

export const MAP = { x0: -64, x1: 64, z0: -46, z1: 48 };

// ---- rivers: polylines sampled once, with a half width ---------------------------------------------------------
function riverLine(ctrl, hw0, hw1) {
  const pts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const [a, b] = [ctrl[i], ctrl[i + 1]];
    const p0 = ctrl[Math.max(0, i - 1)], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) {
      const t = k / 12, t2 = t * t, t3 = t2 * t;
      const cr = (q0, q1, q2, q4) => 0.5 * (2 * q1 + (-q0 + q2) * t + (2 * q0 - 5 * q1 + 4 * q2 - q4) * t2 + (-q0 + 3 * q1 - 3 * q2 + q4) * t3);
      pts.push([cr(p0[0], a[0], b[0], p3[0]), cr(p0[1], a[1], b[1], p3[1])]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  return { pts, hw: (u) => hw0 + (hw1 - hw0) * u };
}
export const RIVERS = {
  ganga: riverLine([[-68, -22], [-48, -17], [-30, -23], [-12, -18], [6, -23], [24, -16], [44, -21], [68, -15]], 1.5, 2.1),
  godavari: riverLine([[-68, 3], [-46, 7], [-24, 2], [-4, 5], [12, 1], [30, 6], [48, 3], [68, 9]], 1.25, 1.8),
};
export const RIVER_NAMES = { ganga: 'Ganga · गंगा', godavari: 'Godavari · गोदावरी' };

function distToLine(pts, x, z) {
  let best = 1e9, bu = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; bu = (i + t) / (pts.length - 1); }
  }
  return [best, bu];
}
export function riverAt(x, z, pad = 0) {
  for (const k in RIVERS) { const R = RIVERS[k], [d, u] = distToLine(R.pts, x, z); if (d < R.hw(u) + pad) return k; }
  return null;
}

// ---- the coast, Lanka and the sea --------------------------------------------------------------------------------
export const shoreZ = (x) => 25 + 2.2 * Math.sin(x * 0.08 + 1) + 1.3 * Math.sin(x * 0.21 + 0.4) + 0.5 * Math.sin(x * 0.53);
export const LANKA = { x: 17, z: 39.5, rx: 12.5, rz: 6.2 };
export function lankaK(x, z) {   // < 1 inside the island; the outline wobbles like a cut
  const a = Math.atan2((z - LANKA.z) / LANKA.rz, (x - LANKA.x) / LANKA.rx);
  const wob = 1 + 0.08 * Math.sin(a * 3 + 0.7) + 0.05 * Math.sin(a * 7 + 2.1);
  return Math.hypot((x - LANKA.x) / LANKA.rx, (z - LANKA.z) / LANKA.rz) / wob;
}
export const inLanka = (x, z) => lankaK(x, z) < 1;
export const inSea = (x, z) => z > shoreZ(x) && !inLanka(x, z);
export const isWater = (x, z, pad = 0) => inSea(x, z) || !!riverAt(x, z, pad);

// ---- the stations of the epic, in story order -------------------------------------------------------------------
export const STATIONS = [
  { id: 'mithila', x: 16, z: -36, kanda: 'Bala Kanda', name: 'Mithila', dev: 'मिथिला', line: 'In King Janaka\u2019s court, Rama lifts Shiva\u2019s great bow and breaks it in two. Sita garlands him.', note: 7 },
  { id: 'ayodhya', x: -36, z: -33, kanda: 'Ayodhya Kanda', name: 'Ayodhya', dev: 'अयोध्या', line: 'Kaikeyi asks for her two boons. Rama leaves for fourteen years in the forest, with Sita and Lakshmana at his side.', note: 0 },
  { id: 'ganga', x: -22, z: -20.5, kanda: 'Ayodhya Kanda', name: 'Shringaverapura', dev: 'शृंगवेरपुर', line: 'Guha the boatman, his old friend, ferries the three exiles across the Ganga.', note: 2 },
  { id: 'chitrakoot', x: -13, z: -8, kanda: 'Ayodhya Kanda', name: 'Chitrakoot', dev: 'चित्रकूट', line: 'Bharata comes to bring Rama home. Rama keeps his word, so Bharata carries his sandals back to rule in his name.', note: 4 },
  { id: 'panchavati', x: -1, z: -1, kanda: 'Aranya Kanda', name: 'Panchavati', dev: 'पंचवटी', line: 'By the Godavari a golden deer runs through the trees. While the brothers chase it, Ravana carries Sita away.', note: 3 },
  { id: 'pampa', x: 15, z: -5, kanda: 'Aranya Kanda', name: 'Lake Pampa', dev: 'पम्पा सरोवर', line: 'Old Shabari has waited all her life. She offers Rama berries, tasting each one to give him only the sweet.', note: 6 },
  { id: 'kishkindha', x: 27, z: 12, kanda: 'Kishkindha Kanda', name: 'Kishkindha', dev: 'किष्किन्धा', line: 'In the rocky hills Hanuman bows to Rama, and Sugriva\u2019s vanaras go out in every direction to find Sita.', note: 5 },
  { id: 'rameswaram', x: 6, z: 20, kanda: 'Sundara Kanda', name: 'Rameswaram', dev: 'रामेश्वरम्', line: 'Hanuman leaps across the ocean, finds Sita in the Ashoka grove and brings back her jewel. Then the vanaras gather stones, each written with Rama\u2019s name.', note: 8 },
  { id: 'lanka', x: 17, z: 39, kanda: 'Yuddha Kanda', name: 'Lanka', dev: 'लंका', line: 'The stones float and the bridge reaches Lanka. Ravana falls, and Sita is free.', note: 9 },
];
export const HOMECOMING = { kanda: 'Uttara Kanda', name: 'Deepavali', dev: 'दीपावली', line: 'The Pushpaka carries them home. Rama is crowned in Ayodhya, and every lamp in the kingdom is lit.' };

// ---- land: which ground is where ---------------------------------------------------------------------------------
const wob = (x, z) => 2.4 * Math.sin(x * 0.11 + z * 0.07) + 1.6 * Math.sin(z * 0.19 - x * 0.05 + 1.3);
export function biome(x, z) {
  if (inLanka(x, z)) return 'lanka';
  if (inSea(x, z)) return 'sea';
  const sz = shoreZ(x);
  if (z > sz - 3.2) return 'sand';
  if (z > sz - 7.5) return 'coast';
  if (z < -24 + wob(x, z)) return 'kosala';
  if (x > 13 + wob(z, x) && z > -12) return 'rocky';
  return 'forest';
}
export const BIOME_NAMES = { kosala: 'Kosala', forest: 'Dandaka forest', rocky: 'Kishkindha hills', coast: 'the southern coast', sand: 'the shore', sea: 'the sea', lanka: 'Lanka' };

// ---- the canonical route (the "follow the epic" button): through every station in order ------------------------
export function epicRoute() {
  const ctrl = [[19, -38], [16, -36], [8, -34], [-6, -36], [-20, -36], [-30, -35], [-36, -33], [-32, -28], [-26, -23], [-22, -20.5], [-19, -14], [-13, -8], [-7, -4], [-1, -1], [5, -4], [10, -6], [15, -5], [20, -1], [24, 5], [27, 12], [24, 16], [14, 18], [6, 20], [7, 25], [10, 30], [14, 34], [17, 38]];
  return riverLine(ctrl, 0, 0).pts;
}

// ---- the pencil sketch: the page before anything is painted ------------------------------------------------------
export function sketchPrint(g, W, H, { paper }) {
  const sx = W / (MAP.x1 - MAP.x0), sz = H / (MAP.z1 - MAP.z0);
  const X = (x) => (x - MAP.x0) * sx, Z = (z) => (z - MAP.z0) * sz;
  const r = rng(11);
  // the sheet
  const pat = g.createPattern(paper, 'repeat');
  g.fillStyle = pat; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(244,232,206,0.55)'; g.fillRect(0, 0, W, H);
  const pencil = (a = 0.5, w = 1.6) => { g.strokeStyle = `rgba(70,50,36,${Math.min(1, a * 1.45)})`; g.lineWidth = w * sx / 14; g.lineCap = 'round'; g.lineJoin = 'round'; };
  const wobbleLine = (pts, off = 0, jit = 0.6) => {
    g.beginPath();
    pts.forEach(([x, z], i) => { const px = X(x) + (r() - 0.5) * jit, pz = Z(z + off) + (r() - 0.5) * jit; i ? g.lineTo(px, pz) : g.moveTo(px, pz); });
    g.stroke();
  };
  // rivers: two banks and a few flow strokes
  for (const k in RIVERS) {
    const R = RIVERS[k], n = R.pts.length;
    for (const side of [-1, 1]) {
      pencil(0.55, 2);
      g.beginPath();
      R.pts.forEach(([x, z], i) => {
        const [ax, az] = R.pts[Math.max(0, i - 1)], [bx, bz] = R.pts[Math.min(n - 1, i + 1)], len = Math.hypot(bx - ax, bz - az) || 1;
        const nx = -(bz - az) / len, nz = (bx - ax) / len, hw = R.hw(i / (n - 1)) * side;
        const px = X(x + nx * hw), pz = Z(z + nz * hw); i ? g.lineTo(px, pz) : g.moveTo(px, pz);
      });
      g.stroke();
    }
    pencil(0.28, 1.4);
    for (let i = 3; i < n - 3; i += 5) { const [x, z] = R.pts[i]; g.beginPath(); g.moveTo(X(x - 0.8), Z(z)); g.quadraticCurveTo(X(x), Z(z - 0.4), X(x + 0.8), Z(z)); g.stroke(); }
  }
  // the coast and the sea's wave marks
  pencil(0.6, 2.2);
  g.beginPath(); for (let x = MAP.x0; x <= MAP.x1; x += 0.5) { const p = [X(x), Z(shoreZ(x))]; x === MAP.x0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
  pencil(0.3, 1.2);
  g.beginPath(); for (let x = MAP.x0; x <= MAP.x1; x += 0.5) { const p = [X(x), Z(shoreZ(x) - 1.2)]; x === MAP.x0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
  // Lanka's outline
  pencil(0.6, 2.2); g.beginPath();
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
    let lo = 0, hi = 2; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; lankaK(LANKA.x + Math.cos(a) * LANKA.rx * m, LANKA.z + Math.sin(a) * LANKA.rz * m) < 1 ? lo = m : hi = m; }
    const p = [X(LANKA.x + Math.cos(a) * LANKA.rx * lo), Z(LANKA.z + Math.sin(a) * LANKA.rz * lo)]; a ? g.lineTo(...p) : g.moveTo(...p);
  }
  g.stroke();
  // a faint watercolour wash per land, so the regions read before anything is painted
  const WASH = { kosala: 'rgba(214,196,98,0.16)', forest: 'rgba(110,150,80,0.15)', rocky: 'rgba(196,150,100,0.17)', coast: 'rgba(160,170,90,0.14)', sand: 'rgba(236,206,140,0.2)', sea: 'rgba(70,150,165,0.2)', lanka: 'rgba(220,170,70,0.25)' };
  for (let gz = MAP.z0; gz < MAP.z1; gz += 1.2) for (let gx = MAP.x0; gx < MAP.x1; gx += 1.2) { const b = biome(gx + 0.6, gz + 0.6); g.fillStyle = riverAt(gx + 0.6, gz + 0.6) ? 'rgba(70,150,165,0.22)' : WASH[b]; g.beginPath(); g.arc(X(gx + 0.6), Z(gz + 0.6), sx * (0.95 + r() * 0.35), 0, Math.PI * 2); g.fill(); }
  // a Madhubani border: two ink rules with a band of vermilion triangles between them
  const m = sx * 1.1, bw = sx * 1.2;
  g.strokeStyle = 'rgba(59,36,22,0.85)'; g.lineWidth = sx * 0.16; g.strokeRect(m, m, W - 2 * m, H - 2 * m); g.lineWidth = sx * 0.08; g.strokeRect(m + bw, m + bw, W - 2 * (m + bw), H - 2 * (m + bw));
  g.fillStyle = 'rgba(200,64,42,0.8)';
  const tri = (x0, y0, x1, y1, inward) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (sx * 1.0)); for (let i = 0; i < n; i++) { const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n, bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo((ax + bx) / 2 + inward[0] * bw * 0.8, (ay + by) / 2 + inward[1] * bw * 0.8); g.fill(); } };
  tri(m, m, W - m, m, [0, 1]); tri(m, H - m, W - m, H - m, [0, -1]); tri(m, m, m, H - m, [1, 0]); tri(W - m, m, W - m, H - m, [-1, 0]);
  for (const [cx, cy] of [[m + bw / 2, m + bw / 2], [W - m - bw / 2, m + bw / 2], [m + bw / 2, H - m - bw / 2], [W - m - bw / 2, H - m - bw / 2]]) { g.fillStyle = '#e2a531'; g.beginPath(); g.arc(cx, cy, bw * 0.7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8402a'; g.beginPath(); g.arc(cx, cy, bw * 0.32, 0, Math.PI * 2); g.fill(); }
  // a compass rose, north up
  { const cx = X(MAP.x1 - 9), cy = Z(MAP.z0 + 9), R = sx * 4; g.fillStyle = 'rgba(59,36,22,0.8)'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, L = k % 2 ? R * 0.55 : R; g.beginPath(); g.moveTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.lineTo(cx + Math.cos(a + 0.35) * R * 0.18, cy + Math.sin(a + 0.35) * R * 0.18); g.lineTo(cx + Math.cos(a - 0.35) * R * 0.18, cy + Math.sin(a - 0.35) * R * 0.18); g.fill(); } g.fillStyle = '#c8402a'; g.font = `700 ${Math.round(sx * 1.6)}px Kalam, serif`; g.textAlign = 'center'; g.fillText('N', cx, cy - R - sx * 0.6); }
  // the map's title
  g.fillStyle = 'rgba(59,36,22,0.85)'; g.textAlign = 'center'; g.font = `italic 600 ${Math.round(sx * 2.3)}px "Cormorant Garamond", Georgia, serif`; g.fillText('The Road of the Ramayana', X(0), Z(MAP.z0 + 4.6));
  g.fillStyle = 'rgba(200,64,42,0.8)'; g.font = `${Math.round(sx * 1.4)}px Kalam, serif`; g.fillText('रामायण मार्ग', X(0), Z(MAP.z0 + 6.6));
  // little sketched symbols, by the land they stand on
  for (let i = 0; i < 1500; i++) {
    const x = MAP.x0 + r() * (MAP.x1 - MAP.x0), z = MAP.z0 + r() * (MAP.z1 - MAP.z0), b = biome(x, z);
    if (riverAt(x, z, 0.8) || STATIONS.some((s) => Math.hypot(s.x - x, s.z - z) < 5.5)) continue;
    const px = X(x), pz = Z(z), u = sx;
    pencil(0.32 + r() * 0.15, 1.3);
    g.beginPath();
    if (b === 'sea') { if (r() < 0.5) { g.arc(px, pz, u * 0.5, Math.PI * 1.15, Math.PI * 1.85); g.moveTo(px + u * 0.6, pz); g.arc(px + u * 1.1, pz, u * 0.5, Math.PI * 1.15, Math.PI * 1.85); } }
    else if (b === 'forest' && r() < 0.6) { g.arc(px, pz - u * 0.7, u * 0.55, 0, Math.PI * 2); g.moveTo(px, pz - u * 0.15); g.lineTo(px, pz + u * 0.3); }
    else if (b === 'rocky' && r() < 0.5) { g.moveTo(px - u * 0.9, pz + u * 0.3); g.lineTo(px - u * 0.2, pz - u * 0.8); g.lineTo(px + u * 0.3, pz - u * 0.2); g.lineTo(px + u * 0.6, pz - u * 0.5); g.lineTo(px + u * 1.1, pz + u * 0.3); }
    else if (b === 'kosala' && r() < 0.45) { for (let k = 0; k < 4; k++) { g.moveTo(px - u, pz + k * u * 0.3); g.lineTo(px + u, pz + k * u * 0.3 - u * 0.15); } }
    else if ((b === 'coast' || b === 'sand') && r() < 0.5) { g.moveTo(px, pz + u * 0.4); g.quadraticCurveTo(px + u * 0.2, pz - u * 0.3, px + u * 0.1, pz - u * 0.8); for (const s of [-1, 1]) { g.moveTo(px + u * 0.1, pz - u * 0.8); g.quadraticCurveTo(px + s * u * 0.5, pz - u * 1.1, px + s * u * 0.8, pz - u * 0.6); } }
    else if (b === 'lanka' && r() < 0.5) { g.rect(px - u * 0.3, pz - u * 0.8, u * 0.6, u * 0.8); g.moveTo(px - u * 0.3, pz - u * 0.8); g.lineTo(px, pz - u * 1.3); g.lineTo(px + u * 0.3, pz - u * 0.8); }
    g.stroke();
  }
  // stations: a dotted ring and a hand-lettered name
  for (const s of STATIONS) {
    g.save(); g.setLineDash([sx * 0.35, sx * 0.35]); pencil(0.55, 2); g.beginPath(); g.arc(X(s.x), Z(s.z), sx * 3.2, 0, Math.PI * 2); g.stroke(); g.restore();
    g.fillStyle = 'rgba(80,60,44,0.78)'; g.textAlign = 'center';
    g.font = `700 ${Math.round(sx * 1.9)}px Kalam, "Segoe Print", cursive`; g.fillStyle = 'rgba(59,36,22,0.92)'; g.fillText(s.name, X(s.x), Z(s.z) + sx * 5.0);
    g.font = `${Math.round(sx * 1.45)}px Kalam, cursive`; g.fillStyle = 'rgba(176,56,34,0.85)'; g.fillText(s.dev, X(s.x), Z(s.z) + sx * 6.7);
  }
  for (const k in RIVERS) {
    const R = RIVERS[k], [x, z] = R.pts[Math.floor(R.pts.length * 0.12)];
    g.fillStyle = 'rgba(40,90,110,0.85)'; g.font = `italic ${Math.round(sx * 1.5)}px Kalam, cursive`; g.textAlign = 'left'; g.fillText(RIVER_NAMES[k], X(x), Z(z - 2.6));
  }
  g.fillStyle = 'rgba(40,90,110,0.8)'; g.font = `italic ${Math.round(sx * 1.9)}px Kalam, cursive`; g.textAlign = 'center';
  g.fillText('the southern sea · दक्षिण सागर', X(-30), Z(34));
}
