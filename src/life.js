// Setu / life.js: the world is alive, with the epic's own life. Built on the papercraft kit's paper-life (weather,
// flyers, flocks, mist, cloud shadows, bursts, creatures with behaviours), plus chimney smoke from the houses that have
// actually risen. Each land has its weather: marigold petals over Kosala, leaves in the Dandaka forest, the monsoon at
// Kishkindha; mist on the rivers at dawn, fireflies at night, cloud shadows by day. Deer bolt when Rama passes.
import * as THREE from 'three';
import { createLife } from '../lib/paper-life.js';

const BEHAVIOUR = { deer: { behaviour: 'shy', roam: 1.4, run: 5 }, cow: { behaviour: 'graze', roam: 1.0, speed: 0.5 }, monkey: { behaviour: 'peck', roam: 1.2 }, peacock: { behaviour: 'graze', roam: 0.9, speed: 0.45 }, elephant: { behaviour: 'graze', roam: 0.6, speed: 0.35 } };
const SMOKE = { house: 3.9, hut: 3.0 };   // chimney height of each kind (its own units)

export function createWorldLife({ scene, camera }) {
  let life = null, kinds = {}, emitters = [];
  const hero = new THREE.Vector3(1e6, 0, 1e6);
  // ---- chimney smoke: paper discs that curl up from the houses that have risen --------------------------------------
  const puffGeo = new THREE.CircleGeometry(0.5, 18), puffs = [];
  const puffMat = new THREE.MeshLambertMaterial({ color: '#f3e8d2', transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const puffGroup = new THREE.Group(); scene.add(puffGroup);
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(puffGeo, puffMat.clone()); m.visible = false; m.userData.noStyle = true; puffGroup.add(m); puffs.push({ m, age: 0, life: 1, on: false, vx: 0, vz: 0 }); }
  let puffNext = 0;
  function puff(x, y, z) {
    const p = puffs[puffNext++ % puffs.length]; Object.assign(p, { on: true, age: 0, life: 3.6 + Math.random() * 1.4, vx: 0.35 + Math.random() * 0.2, vz: 0.1 * (Math.random() - 0.5) });
    p.m.position.set(x, y, z); p.m.visible = true; p.m.scale.setScalar(0.25);
  }

  const api = {
    hero,
    clear() { if (life) { scene.remove(life.group); life = null; } kinds = {}; emitters = []; },
    /** rebuild for a new world: weather, air, flyers, critters bound to the placed pops, the smoke emitters */
    rebuild(pops) {
      api.clear();
      life = createLife({ scene, camera, heroHeight: 2.5, seed: 21, wind: [0.9, 0.35], box: { w: 26, d: 20, h: 6 } });
      life.group.traverse((o) => { o.userData.noStyle = true; });
      kinds.petals = life.fallers({ count: 46, cut: 'petal', colors: ['#f2a23a', '#f7c948', '#e86a3a', '#f4b8c8'], size: [0.12, 0.2], fall: [0.35, 0.6], sway: 0.7 });
      kinds.leaves = life.fallers({ count: 40, cut: 'leaf', colors: ['#7e9a52', '#c9a43a', '#9c6a2e', '#5f8a3a'], size: [0.16, 0.26], fall: [0.5, 0.8] });
      kinds.rain = life.fallers({ count: 220, cut: 'streak', streak: true, colors: ['#cfe0e8', '#e8f0f4'], size: [0.35, 0.6], fall: [5, 7], wind: 0.4, land: 0.25 });
      kinds.pollen = life.motes({ count: 40, colors: ['#f6e7b0', '#fff4cc'], size: [0.04, 0.07] });
      kinds.fireflies = life.flyers({ count: 34, glow: 1.6, colors: ['#ffe98a', '#d8ff9a'], height: [0.3, 1.4], day: 0, night: 1 });
      kinds.butterflies = life.flyers({ count: 10, colors: ['#f2a23a', '#4a7ab8', '#e05a8a'], size: 0.2, day: 1, night: 0 });
      kinds.mist = life.mist({ count: 6, alpha: 0.12, color: '#eef2ee', y: 0.6 });
      kinds.clouds = life.cloudShadows({ count: 4, alpha: 0.13, color: '#1a1430' });
      kinds.burst = life.bursts({ capacity: 220, cut: 'petal', size: [0.14, 0.24], colors: ['#f2a23a', '#f7c948', '#e86a3a'] });
      for (const p of pops) {
        if (BEHAVIOUR[p.kind] && p.h.group.position.y === 0) life.critter(p.h.group, { ...BEHAVIOUR[p.kind], hero });
        if (SMOKE[p.kind]) emitters.push({ p, next: Math.random() * 2, top: SMOKE[p.kind] });
      }
      life.group.traverse((o) => { o.userData.noStyle = true; });
    },
    /** a burst of paper petals (or any colours) from a point: the tap-to-trigger flourish */
    burst(origin, { count = 28, colors = null, speed = 1, scale = 1 } = {}) { if (kinds.burst) kinds.burst.spawn(origin, { count, ...(colors ? { colors } : {}), speed, scale }); },
    /**
     * env: { center (Vector3), night (0..1), dawn (0..1), land ('kosala' | 'forest' | ...), monsoon (0..1), rasa }
     */
    update(dt, env) {
      if (!life) return;
      const L = env.land, set = (k, d, n = d) => { if (kinds[k]) { kinds[k].day = d; kinds[k].night = n; } };
      set('petals', L === 'kosala' ? 1 : L === 'lanka' ? 0.6 : 0.12, 0.3);
      set('leaves', L === 'forest' ? 1 : L === 'rocky' ? 0.35 : 0.1, 0.4);
      set('rain', env.monsoon, env.monsoon);
      set('pollen', L === 'kosala' || L === 'forest' || L === 'coast' ? 0.9 : 0.2, 0);
      set('butterflies', L === 'forest' || L === 'kosala' || L === 'coast' ? 1 : 0.2, 0);
      set('fireflies', 0, L === 'sea' ? 0.2 : 1);
      set('mist', env.dawn, 0.6);
      set('clouds', env.monsoon > 0.3 ? 0.4 : 1, 0);
      life.setNight(env.night);
      life.update(dt, env.center);
      // smoke from risen houses near the camera
      for (const e of emitters) {
        const { p } = e; if (!p.done || p.h.p < 0.9) continue;
        const g = p.h.group.position; if (Math.abs(g.x - env.center.x) > 40 || Math.abs(g.z - env.center.z) > 34) continue;
        if ((e.next -= dt) <= 0) { e.next = 1.3 + Math.random() * 1.2; const s = p.h.pivot.children[0].scale.y || 1; puff(g.x + 0.6 * s, g.y + e.top * s, g.z - 0.2); }
      }
      for (const q of puffs) {
        if (!q.on) continue; q.age += dt; const u = q.age / q.life;
        if (u >= 1) { q.on = false; q.m.visible = false; continue; }
        q.m.position.x += q.vx * dt * (0.4 + u); q.m.position.y += dt * (0.9 - u * 0.4); q.m.position.z += q.vz * dt;
        q.m.scale.setScalar(0.28 + u * 0.9); q.m.material.opacity = Math.min(1, u * 6) * (1 - u) * 0.85;
        q.m.quaternion.copy(camera.quaternion);
      }
    },
  };
  return api;
}
