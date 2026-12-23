// Coins and energy bolts along the trail: where they lie, and drawing them.
import * as THREE from 'three';
import { mulberry, clamp } from './rng.js';
import { frameAt, trackY, propOffset } from './track.js';

const _f = {}, _po = { kind: 0, wall: 0 };
/** items sorted by s: {s, u, y, k} k: 0 coin, 1 bolt. y is absolute (centre of the item). */
export function planItems(T, seed) {
  const R = mulberry(seed * 13 + 7), rr = (a, b) => a + (b - a) * R(), out = [], used = new Uint8Array(T.N);
  const put = (s, u, k, y) => { if (s < 40 || s > T.finish - 6) return; frameAt(T, s, _f); const tw = _f.w / 2 - 0.55; u = clamp(u, -tw, tw); for (const o of T.obstacles) if (Math.abs(o.s - s) < 1.6 && Math.abs(o.u - u) < o.r + 0.6) return; out.push({ s, u, k, y: y ?? _f.y + _f.bank * u + propOffset(T, s, u, _po) + (k ? 0.95 : 0.75) }); };
  for (const f of T.feats) {
    for (let s = Math.max(0, Math.floor(f.s0) - 6); s < Math.min(T.N, f.s1 + 10); s++) used[s] = 1;
    if (f.type === 'rocks') for (let k = 0; k < 6; k++) put(f.s0 + 2 + k * 3, f.lane, 0);
    else if (f.lip !== undefined && f.type !== 'drop') { const u = f.u0 ?? 0, y0 = trackY(T, f.lip) + (f.type === 'kicker' ? f.H : 0) + 1; for (let k = 0; k < 5; k++) { const x = 1.5 + k * 2.1, t = x / 14; put(f.lip + x, u, 0, y0 + 4.6 * t - 4.9 * t * t); } }   // an arc over the jump
    else if (f.type === 'bridge' || f.type === 'stairs') for (let s = f.s0 + 1; s < f.s1; s += 2.2) put(s, 0, 0);
  }
  let s = 46, side = R() < 0.5 ? 1 : -1, sinceBolt = 0;
  while (s < T.finish - 20) {
    const n = 5 + Math.floor(R() * 3), len = n * 2.2; let free = true; for (let j = Math.floor(s); j < s + len; j++) if (used[j]) free = false;
    if (!free) { s += 6; continue; }
    frameAt(T, s + len / 2, _f); const tw = _f.w / 2 - 0.7, curve = Math.abs(_f.k) > 0.02;
    const a = curve ? Math.sign(_f.k) * tw * 0.75 : side * tw * rr(0.3, 1), b = curve ? a : -side * tw * rr(-0.2, 0.9);   // corners: on the banked outside
    for (let k = 0; k < n; k++) { const t = k / (n - 1), q = t * t * (3 - 2 * t); put(s + k * 2.2, a + (b - a) * q, 0); }
    sinceBolt++; if (sinceBolt >= 5) { sinceBolt = 0; put(s + len + 6, -b || tw, 1); }
    side = -side; s += len + rr(12, 24);
  }
  return out.sort((x, y) => x.s - y.s);
}

/** Two instanced meshes; only items near the player are drawn. */
export class ItemView {
  constructor(scene, T) {
    this.scene = scene; this.T = T;
    const coin = new THREE.CylinderGeometry(0.24, 0.24, 0.055, 18).rotateX(Math.PI / 2), bolt = new THREE.ExtrudeGeometry(new THREE.Shape([[0.06, 0.34], [-0.2, -0.05], [-0.02, -0.05], [-0.08, -0.34], [0.2, 0.08], [0.02, 0.08]].map((p) => new THREE.Vector2(p[0], p[1]))), { depth: 0.09, bevelEnabled: false }).translate(0, 0, -0.045);
    this.mesh = [new THREE.InstancedMesh(coin, new THREE.MeshStandardMaterial({ color: 0xffc02a, emissive: 0xb06a00, emissiveIntensity: 0.75, metalness: 0.5, roughness: 0.3 }), 48), new THREE.InstancedMesh(bolt, new THREE.MeshStandardMaterial({ color: 0x5fe0ff, emissive: 0x19a8ff, emissiveIntensity: 1.1, roughness: 0.35 }), 8)];
    this.mesh.forEach((m) => { m.frustumCulled = false; m.count = 0; scene.add(m); });
  }
  update(race, time) {
    const n = [0, 0], p = race.player, it = this.T.items, taken = race.taken;
    for (let i = 0; i < it.length; i++) {
      const o = it[i]; if (o.s < p.s - 6) continue; if (o.s > p.s + 70) break; if (taken[i]) continue; const m = this.mesh[o.k]; if (n[o.k] >= m.instanceMatrix.count) continue;
      frameAt(this.T, o.s, _f); _e.set(0, time * 2.6 + o.s * 0.35, 0); _q.setFromEuler(_e); _p.set(_f.x - Math.cos(_f.th) * o.u, o.y + Math.sin(time * 3 + o.s) * 0.05, _f.z + Math.sin(_f.th) * o.u); m.setMatrixAt(n[o.k]++, _m.compose(_p, _q, _s.setScalar(o.k ? 1.25 : 1)));
    }
    this.mesh.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; m.visible = n[k] > 0; });
  }
  dispose() { this.mesh.forEach((m) => { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); }); }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
