// Speed boosts: glowing lightning pads on the street crossings. Any hole that rolls over one moves faster for a few
// seconds; the pad then comes back at another crossing. Three instanced draws in total, nothing allocated per frame.
import * as THREE from 'three';
import { CITY, BOOST } from './config.js';
import { holes, events } from './holes.js';
import { rand } from './rng.js';
import { TD, dryHalf, ringOf } from './tide.js';

export const pads = [];       // { x, z, t: seconds until it is back (0 = ready), pop: 0..1 grow-in, node }
const nodes = [];
let base = null, bolt = null, beam = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FLAT = new THREE.Quaternion(), TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.6);
const BOLT = [[0.18, 1], [-0.52, -0.12], [-0.06, -0.12], [-0.2, -1], [0.54, 0.2], [0.07, 0.2]];

function padTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.translate(128, 128);
  const gr = g.createRadialGradient(0, 0, 60, 0, 0, 127);
  gr.addColorStop(0, 'rgba(255,196,0,0.95)'); gr.addColorStop(0.72, 'rgba(255,170,0,0.9)'); gr.addColorStop(0.8, 'rgba(255,214,60,0.55)'); gr.addColorStop(1, 'rgba(255,214,60,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 127, 0, 7); g.fill();
  g.fillStyle = '#1d2a44'; g.beginPath(); g.arc(0, 0, 88, 0, 7); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke();
  // four arrows pointing outwards: "go"
  g.fillStyle = '#ffd21f';
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -80); g.lineTo(24, -52); g.lineTo(-24, -52); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function beamTexture() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
  return new THREE.CanvasTexture(c);
}
export function initBoosts(scene) {
  const n = BOOST.COUNT;
  const disc = new THREE.PlaneGeometry(2, 2); disc.rotateX(-Math.PI / 2);
  base = new THREE.InstancedMesh(disc, new THREE.MeshBasicMaterial({ map: padTexture(), transparent: true, depthWrite: false, toneMapped: false }), n);
  const sh = new THREE.Shape(BOLT.map(([x, y]) => new THREE.Vector2(x, y)));
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 1 }); bg.translate(0, 0, -0.12);
  bolt = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: '#ffc400', emissive: '#ff9a00', emissiveIntensity: 0.75, roughness: 0.35 }), n);
  bolt.castShadow = true;
  const cg = new THREE.CylinderGeometry(0.72, 0.92, 1, 20, 1, true); cg.translate(0, 0.5, 0);
  beam = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ color: '#ffcf3a', alphaMap: beamTexture(), transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), n);
  base.renderOrder = 1; beam.renderOrder = 4;
  for (const m of [base, bolt, beam]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  for (let i = 0; i <= CITY.NX; i++) for (let j = 0; j <= CITY.NZ; j++) {
    if ((i === 0 || i === CITY.NX) && (j === 0 || j === CITY.NZ)) continue;   // not in the very corners of the map
    nodes.push({ x: CITY.X0 + i * CITY.PITCH + CITY.ROAD / 2, z: CITY.X0 + j * CITY.PITCH + CITY.ROAD / 2, used: false });
  }
  for (let k = 0; k < n; k++) pads.push({ x: 0, z: 0, t: 0, pop: 1, node: null });
}
/** As many pads as the dry part of the city has room for. */
const room = half => (half > CITY.HALF * 0.6 ? BOOST.COUNT : half > CITY.PITCH ? 8 : 2);
/** Move a pad to a free crossing, away from the holes and from the other pads, and never where the sea is or will be. */
function place(p) {
  if (p.node) p.node.used = false;
  const half = dryHalf(); let best = null, bestS = -1e9;
  p.off = pads.indexOf(p) >= room(half); if (p.off) { p.node = null; return; }
  for (let k = 0; k < 10; k++) {
    const n = nodes[Math.floor(rand() * nodes.length)]; if (n.used || n === p.node || ringOf(n.x, n.z) > half) continue;
    let d = 60; for (const h of holes) if (h.alive) d = Math.min(d, Math.hypot(h.x - n.x, h.z - n.z) - h.r);
    let e = 60; for (const q of pads) if (q !== p && q.node) e = Math.min(e, Math.hypot(q.x - n.x, q.z - n.z));
    const s = (d < 10 ? -100 : 0) + e + rand() * 10;
    if (s > bestS) { bestS = s; best = n; }
  }
  best = best || nodes.find(n => !n.used && ringOf(n.x, n.z) <= half);
  if (!best) { p.node = null; p.off = true; return; }
  best.used = true;
  p.node = best; p.x = best.x; p.z = best.z;
}
/** New round. One pad always waits a short ride away from `near` (the player), so everybody finds out what it does. */
export function resetBoosts(near = null) {
  for (const n of nodes) n.used = false;
  for (const p of pads) { p.node = null; p.t = 0; p.pop = 1; p.off = false; }
  for (const p of pads) place(p);
  if (near) {
    let n = null, bd = 1e9;
    for (const c of nodes) { const d = Math.hypot(c.x - near.x, c.z - near.z); if (d > 16 && d < bd) { bd = d; n = c; } }
    if (n && !n.used) { const p = pads[0]; p.node.used = false; n.used = true; p.node = n; p.x = n.x; p.z = n.z; }
  }
}
/** The siren: every pad in the blocks about to flood lights up again, and whoever is out there gets one on the way inland. */
export function rescueBoosts(list) {
  const half = dryHalf(); let k = 0;
  for (const p of pads) if (p.node && ringOf(p.x, p.z) > half && p.t > 0) { p.t = 0; p.pop = 0; }
  for (const h of list) {
    if (!h.alive || ringOf(h.x, h.z) <= half || (!h.isPlayer && k > 2)) continue;
    let n = null, bd = 1e9; const m = ringOf(h.x, h.z);
    for (const c of nodes) { const d = Math.hypot(c.x - h.x, c.z - h.z); if (ringOf(c.x, c.z) < m - 4 && d > h.r + 5 && d < bd) { bd = d; n = c; } }
    if (!n || n.used || bd > 40) continue;
    let far = null, fd = 0; for (const p of pads) if (p.node && ringOf(p.x, p.z) <= half) { const d = Math.hypot(p.x - h.x, p.z - h.z); if (d > fd) { fd = d; far = p; } }
    if (far && fd > 60) { far.node.used = false; far.node = n; n.used = true; far.x = n.x; far.z = n.z; far.t = 0; far.pop = 0; k++; }
  }
}
export function updateBoosts(dt) {
  const half = dryHalf();
  for (const p of pads) {
    if (p.off) continue;
    if (p.node && ringOf(p.x, p.z) > TD.line - 1) { place(p); p.t = 0; p.pop = 0; continue; }   // the water is here: move inland
    if (half < CITY.HALF && pads.indexOf(p) >= room(half) && p.t > 0) { place(p); continue; }
    if (p.t > 0) { p.t -= dt; if (p.t > 0) continue; p.t = 0; p.pop = 0; place(p); }
    p.pop = Math.min(1, p.pop + dt * 2.5);
    for (const h of holes) {
      if (!h.alive) continue;
      const dx = h.x - p.x, dz = h.z - p.z, r = h.r + BOOST.RADIUS * 0.7;
      if (dx * dx + dz * dz > r * r) continue;
      h.boostT = BOOST.TIME; p.t = BOOST.RESPAWN;
      events.push({ type: 'boost', hole: h, x: p.x, z: p.z }); break;
    }
  }
}
/** Nearest ready pad within `max`, for the bots. */
export function nearestBoost(x, z, max) {
  let best = null, bd = max;
  for (const p of pads) { if (p.t > 0 || p.off) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
  return best;
}
/** `size`: the camera distance decides how big the bolts are drawn, so they stay readable when the player is huge. */
export function drawBoosts(time, size) {
  const R = BOOST.RADIUS, big = 1 + Math.min(1.2, size * 0.1);
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i], k = p.t > 0 || p.off ? 0 : p.pop * (1 + Math.sin(time * 5 + i) * 0.04);
    base.setMatrixAt(i, _m.compose(_p.set(p.x, 0.035, p.z), FLAT, _s.set(R * k, 1, R * k)));
    _q.setFromAxisAngle(UP, Math.sin(time * 1.8 + i) * 0.45).multiply(TILT);   // leans back to face the high camera
    bolt.setMatrixAt(i, _m.compose(_p.set(p.x, (1.9 + Math.sin(time * 2.6 + i * 1.7) * 0.18) * big, p.z), _q, _s.setScalar(k * big * 1.35)));
    beam.setMatrixAt(i, _m.compose(_p.set(p.x, 0.05, p.z), FLAT, _s.set(R * k, 6 * big * k, R * k)));
  }
  base.instanceMatrix.needsUpdate = bolt.instanceMatrix.needsUpdate = beam.instanceMatrix.needsUpdate = true;
}
