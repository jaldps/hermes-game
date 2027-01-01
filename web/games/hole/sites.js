// What a swallowed building leaves behind: torn-up earth painted into the ground, and a building site that moves in with
// diggers, pipes and a crane, so the last minute of a round still has something to eat on every street.
import * as THREE from 'three';
import { CITY } from './config.js';
import { U } from './materials.js';
import { dryHalf, ringOf, waterEta } from './tide.js';
import { revive } from './traffic.js';
import { rand, range } from './rng.js';

// ---- scars: a low resolution map of the platform, 255 = middle of a pit. The ground shader turns it into earth.
const N = 256, data = new Uint8Array(N * N);
const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
U.uDirt.value = tex;
export function scar(x, z, w, d) {
  const k = N / (CITY.HALF * 2), cx = (x + CITY.HALF) * k, cz = (z + CITY.HALF) * k, hw = w * 0.5 * k + 1, hd = d * 0.5 * k + 1;
  for (let j = Math.max(0, Math.floor(cz - hd)); j <= Math.min(N - 1, Math.ceil(cz + hd)); j++) for (let i = Math.max(0, Math.floor(cx - hw)); i <= Math.min(N - 1, Math.ceil(cx + hw)); i++) {
    const u = Math.abs(i + 0.5 - cx) / hw, v = Math.abs(j + 0.5 - cz) / hd, e = Math.pow(u * u * u * u + v * v * v * v, 0.25);   // rounded square
    const s = Math.round(255 * Math.max(0, Math.min(1, 1.25 - e * 0.95))); if (e < 1.15 && s > data[j * N + i]) data[j * N + i] = s;
  }
  tex.needsUpdate = true;
}

// ---- building sites
const DELIVERY = { crane: 10, digger: 32, mixer: 26, pipes: 38, rubble: 54, roadblock: 60 };
const free = {}; const sites = [], drops = [];
export const stuff = [];   // every thing of every site, on duty or not (the flood has to know them)
/** Called while the city is being built: everything the sites will need gets its place in the GPU buffers now. */
export function reserveSites(make) {
  data.fill(0); tex.needsUpdate = true; sites.length = 0; drops.length = 0; stuff.length = 0;
  for (const type in DELIVERY) { free[type] = []; for (let k = 0; k < DELIVERY[type]; k++) { const o = make(type); o.state = 2; free[type].push(o); stuff.push(o); } }
}
const BIG = [['crane', 0, 0], ['digger', -5.2, 3.6], ['mixer', 5, -3.8], ['pipes', 4.6, 4.8], ['rubble', -5, -4.6], ['roadblock', -3, 8.4], ['roadblock', 3, 8.4], ['roadblock', -3, -8.4], ['roadblock', 3, -8.4]];
const MID = [[['digger', -0.4, -0.6], ['rubble', 2.4, 2.4], ['roadblock', -1.4, 3.6]], [['mixer', 0, -0.4], ['roadblock', -1.3, 3.5], ['roadblock', 1.5, 3.5]], [['pipes', -1.2, -1.2], ['rubble', 1.9, 1.5], ['rubble', -1.8, 2], ['roadblock', 0, 3.7]], [['crane', 0, 0], ['rubble', 2.6, 2.4], ['pipes', -2.4, 2.2]]];
const LOW = [[['pipes', 0, 0], ['roadblock', 0, 2.3]], [['rubble', -0.9, 0.3], ['rubble', 1.1, -0.5], ['roadblock', 0, 2.3]], [['digger', 0, 0]]];

export function demolish(o) {
  scar(o.x, o.z, o.size * 2.05, o.size * 2.05);
  const big = o.size > 6, low = o.type === 'house';
  sites.push({ x: o.x, z: o.z, r: big ? 9 : 4.5, t: range(2.5, 4.5), set: big ? BIG : low ? LOW[Math.floor(rand() * LOW.length)] : MID[Math.floor(rand() * MID.length)], items: [] });
}
/** The last stretch: works start on every free corner of the blocks that stay dry, so nobody runs out of food. */
export function openSites(blocks, buildings) {
  const half = dryHalf();
  for (const b of blocks) {
    if (ringOf(b.cx, b.cz) > half) continue;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = b.cx + sx * 6, z = b.cz + sz * 6;
      if (sites.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 2.5) || buildings.some(o => o.state === 0 && Math.hypot(o.x - x, o.z - z) < o.size + 4)) continue;
      sites.push({ x, z, r: 4.5, t: range(0.5, 7), fresh: true, set: MID[Math.floor(rand() * MID.length)], items: [] });
    }
  }
}
export function updateSites(dt, holes, events) {
  for (const s of sites) {
    s.t -= dt; if (s.t > 0) continue;
    s.t = 0.7;
    const m = ringOf(s.x, s.z); if (m > dryHalf() || waterEta(m) < 12) continue;
    if (s.items.some(o => o.state === 0)) continue;   // still something left to eat
    let near = false; for (const h of holes) if (h.alive && Math.hypot(h.x - s.x, h.z - s.z) < h.r + 1.5) near = true;
    if (near) continue;
    s.items.length = 0; if (s.fresh) { s.fresh = false; scar(s.x, s.z, 8, 8); }
    for (const [type, dx, dz] of s.set) {
      const o = free[type].find(q => q.state >= 2); if (!o) continue;
      o.x = s.x + dx + range(-0.4, 0.4); o.z = s.z + dz + range(-0.4, 0.4); o.yaw = type === 'roadblock' ? 0 : range(0, 6.28);
      revive(o); o.y = 9 + s.items.length * 2.5; o.dirty = true; s.items.push(o); drops.push(o);
    }
    s.t = 3;
  }
  // deliveries land with a thump
  let n = 0;
  for (const o of drops) {
    if (o.state !== 0) continue;
    o.y = Math.max(0, o.y - (10 + (12 - Math.min(12, o.y)) * 1.5) * dt); o.dirty = true;
    if (o.y > 0) drops[n++] = o; else events.push({ type: 'land', x: o.x, z: o.z, s: o.size });
  }
  drops.length = n;
}
