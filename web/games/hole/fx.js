// Particle bursts (dust puffs, sparkles, confetti) — one instanced mesh, pooled.
import * as THREE from 'three';

const N = 420;
let mesh = null; const P = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
let head = 0;

export function initFx(scene) {
  const g = new THREE.OctahedronGeometry(0.5, 0);
  const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
  mesh = new THREE.InstancedMesh(g, m, N); mesh.frustumCulled = false; mesh.renderOrder = 5;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < N; i++) { P.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, g: 0, rx: 0, ry: 0, spin: 0 }); mesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); mesh.setColorAt(i, _c.set(1, 1, 1)); }
  scene.add(mesh);
}
export function resetFx() { for (let i = 0; i < N; i++) { P[i].life = 0; mesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); } mesh.instanceMatrix.needsUpdate = true; }

function emit(x, y, z, vx, vy, vz, life, s, color, g = 0) {
  const p = P[head]; const i = head; head = (head + 1) % N;
  p.life = p.max = life; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.g = g; p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.spin = (Math.random() - 0.5) * 10;
  mesh.setColorAt(i, _c.set(color));
}

export function puff(x, z, r, size) {
  const n = Math.min(10, 3 + Math.floor(size * 2));
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, rr = r * (0.7 + Math.random() * 0.4);
    emit(x + Math.cos(a) * rr, 0.3, z + Math.sin(a) * rr, Math.cos(a) * 0.5, 1.5 + Math.random() * 2, Math.sin(a) * 0.5, 0.5 + Math.random() * 0.4, (0.15 + size * 0.08) * (0.6 + Math.random()), Math.random() < 0.5 ? '#f3e6cf' : '#ffffff', -2);
  }
}
export function stars(x, z, r, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, rr = r * Math.random() * 0.8;
    emit(x + Math.cos(a) * rr, 0.6, z + Math.sin(a) * rr, Math.cos(a) * 1.5, 4 + Math.random() * 5, Math.sin(a) * 1.5, 0.7 + Math.random() * 0.4, 0.14 + r * 0.035, Math.random() < 0.7 ? '#ffd84a' : '#ffffff', -9);
  }
}
export function sparkleRing(x, z, r, color) {
  for (let k = 0; k < 36; k++) {
    const a = k / 36 * Math.PI * 2;
    emit(x + Math.cos(a) * r, 0.4, z + Math.sin(a) * r, Math.cos(a) * r * 0.6, 3 + Math.random() * 4, Math.sin(a) * r * 0.6, 0.9 + Math.random() * 0.5, 0.18 + r * 0.05, k % 3 === 0 ? '#ffffff' : (k % 3 === 1 ? '#ffe066' : color), -5);
  }
}
export function burst(x, z, r, color) {
  for (let k = 0; k < 60; k++) {
    const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 10;
    emit(x, 0.5, z, Math.cos(a) * sp, 6 + Math.random() * 10, Math.sin(a) * sp, 1.2 + Math.random() * 0.6, 0.25 + r * 0.06, k % 2 ? color : (k % 3 ? '#ffffff' : '#ffd23f'), -16);
  }
}

/** Water thrown up: something went under, or a hole is being flooded. */
export function splash(x, z, r) {
  const n = Math.min(26, 8 + Math.floor(r * 3));
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), out = 0.6 + r * 0.5;
    emit(x + c * r * 0.9, 0.5, z + s * r * 0.9, c * out, 3 + Math.random() * (3 + r * 0.6), s * out, 0.6 + Math.random() * 0.4, (0.16 + r * 0.05) * (0.6 + Math.random()), k % 3 ? '#e9fbff' : '#8fdcf0', -11);
  }
}
const BRICKS = ['#d9c7ae', '#b9a48c', '#ffffff', '#c98a68', '#9aa3ad'];
/** A building lets go: a ring of dust rolls over the lip and lumps of masonry jump up. */
export function thump(x, z, r, size) {
  const n = Math.min(34, 10 + Math.floor(size * 2.4));
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), chunk = k % 3 === 0;
    if (chunk) emit(x + c * r * 0.9, 0.4, z + s * r * 0.9, -c * size * 0.3, 5 + Math.random() * 7, -s * size * 0.3, 1 + Math.random() * 0.4, 0.14 + size * 0.05 * (0.5 + Math.random()), BRICKS[k % 5], -18);
    else emit(x + c * r * 1.05, 0.35, z + s * r * 1.05, c * (1 + size * 0.45), 0.9 + Math.random() * 1.5, s * (1 + size * 0.45), 0.8 + Math.random() * 0.5, 0.35 + size * 0.11, k % 2 ? '#f0e2ca' : '#dccbb0', -0.8);
  }
}

/** One spark left behind by a boosted hole. */
export function spark(x, z, r, vx, vz) {
  const a = Math.random() * Math.PI * 2;
  emit(x + Math.cos(a) * r, 0.35, z + Math.sin(a) * r, -vx * 0.25, 1.2 + Math.random() * 2.2, -vz * 0.25, 0.45 + Math.random() * 0.3, 0.16 + r * 0.05, Math.random() < 0.7 ? '#ffd21f' : '#ffffff', -3);
}

export function updateFx(dt) {
  let any = false;
  for (let i = 0; i < N; i++) {
    const p = P[i]; if (p.life <= 0) continue;
    p.life -= dt; any = true;
    if (p.life <= 0) { mesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2;
    p.rx += p.spin * dt;
    const t = p.life / p.max; const s = p.s * Math.min(1, t * 3) * (0.6 + 0.4 * t);
    _e.set(p.rx, p.ry, 0); _q.setFromEuler(_e);
    _m.compose(_v.set(p.x, p.y, p.z), _q, _s.set(s, s, s)); mesh.setMatrixAt(i, _m);
  }
  if (any) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; }
}
