// The final feast: the spire, the stadium and the wheel light up near the end of a round and an arrow shows the way.
import * as THREE from 'three';
import { HOLE, levelRadius } from './config.js';
import { city, FEAST_NAMES } from './city.js';

let beam = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function initFeast(scene) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
  const geo = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true); geo.translate(0, 0.5, 0);
  beam = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd23f', alphaMap: new THREE.CanvasTexture(c), transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 3);
  beam.frustumCulled = false; beam.visible = false; beam.renderOrder = 4; scene.add(beam);
}
export function drawFeast(time, on) {
  let n = 0;
  if (on) for (const o of city.feast) if (o.state === 0) { const r = o.foot * 1.25 * (1 + Math.sin(time * 4) * 0.03); beam.setMatrixAt(n++, _m.compose(_p.set(o.x, 0.2, o.z), _q, _s.set(r, 46, r))); }
  beam.visible = n > 0; if (n) { beam.count = n; beam.instanceMatrix.needsUpdate = true; }
}
/** Smallest hole size that can swallow o. */
export function sizeNeeded(o) { let L = 1; while (L < HOLE.MAX_LEVEL && levelRadius(L) * HOLE.FIT <= o.size) L++; return L; }
/** The piece the arrow points at: the nearest one that fits, or else the one that will fit first. */
export function nextPiece(p) {
  let best = null, bs = 1e9;
  for (const o of city.feast) { if (o.state !== 0) continue; const need = sizeNeeded(o), s = Math.hypot(o.x - p.x, o.z - p.z) + Math.max(0, need - p.level) * 1000; if (s < bs) { bs = s; best = o; } }
  return best;
}
export const pieceName = o => FEAST_NAMES[o.type];
