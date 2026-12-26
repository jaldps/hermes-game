// Studio furniture: cube, bench, stool, chair, bed, pillar and rail. userData.set(pose, girl) puts it under (or behind) her.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { poleOf } from './dances.js';
const cyl = (a, b, h, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(a, b, h, 20); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; }, torus = (R, r, y) => new THREE.TorusGeometry(R, r, 10, 40).rotateX(Math.PI / 2).translate(0, y, 0);
const flat = (l) => mergeGeometries(l.map((g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return g; })), box = (w, h, d, r, x, y, z) => new RoundedBoxGeometry(w, h, d, 4, r).translate(x, y, z);
export const propLook = { color: 0xf2f0ee, accent: 0xd8b26a };
/** How high the bed is, for the poses that lie on it (`bed: 1`). */
export const bedTop = (k = 1) => 0.6 * k * 1.2;
export function makeProp(kind, k = 1) {
  const g = new THREE.Group(), H = { cube: 0.6, bench: 0.6, bed: 0.6, chair: 0.6, stool: 0.86 }[kind] * k * 1.2, body = new THREE.MeshStandardMaterial({ color: propLook.color, roughness: 0.55 }), trim = new THREE.MeshStandardMaterial({ color: propLook.accent, metalness: 0.9, roughness: 0.25 });
  if (kind === 'cube') g.add(new THREE.Mesh(new RoundedBoxGeometry(0.66, H, 0.62, 4, 0.03).translate(0, H / 2, 0), body));
  else if (kind === 'bench') { const l = []; for (const x of [-0.78, 0.78]) for (const z of [-0.2, 0.2]) l.push(cyl(0.018, 0.015, H - 0.08, x, (H - 0.08) / 2, z)); g.add(new THREE.Mesh(box(1.8, 0.1, 0.58, 0.04, 0, H - 0.05, 0), body), new THREE.Mesh(flat(l), trim)); }
  else if (kind === 'bed') { const l = []; for (const x of [-0.86, 0.86]) for (const z of [-1.2, 1.2]) l.push(cyl(0.03, 0.024, 0.16, x, 0.08, z)); g.add(new THREE.Mesh(flat([box(1.9, 0.2, 2.6, 0.04, 0, 0.26, 0), box(1.9, 0.62, 0.1, 0.05, 0, H + 0.22, -1.33)]), body), new THREE.Mesh(flat(l), trim), new THREE.Mesh(flat([box(1.84, H - 0.36, 2.54, 0.09, 0, H - (H - 0.36) / 2, 0), box(0.72, 0.17, 0.42, 0.08, -0.45, H + 0.1, -1.02).rotateX(0), box(0.72, 0.17, 0.42, 0.08, 0.45, H + 0.1, -1.02)]), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }))); }
  else if (kind === 'pillar') g.add(new THREE.Mesh(box(0.62, 3.5, 0.3, 0.02, 0, 1.75, 0), body));
  else if (kind === 'pole') g.add(new THREE.Mesh(flat([cyl(0.024, 0.024, 4.2, 0, 2.1, 0), cyl(0.13, 0.15, 0.03, 0, 0.015, 0)]), trim));
  else if (kind === 'rail') { const l = [cyl(0.024, 0.024, 1.7, 0, 0, 0, 0, Math.PI / 2)]; for (const x of [-0.8, 0.8]) l.push(cyl(0.018, 0.018, 1, x, -0.5, 0)); g.add(new THREE.Mesh(flat(l), trim)); }
  else if (kind === 'stool') { g.add(new THREE.Mesh(flat([cyl(0.23, 0.22, 0.07, 0, H - 0.035, 0)]), body)); const l = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = new THREE.CylinderGeometry(0.016, 0.016, H, 10); q.rotateZ(-0.12 * c); q.rotateX(0.12 * s); q.translate(c * 0.2, H / 2 - 0.03, s * 0.2); l.push(q); } l.push(torus(0.225, 0.013, 0.34 * k)); g.add(new THREE.Mesh(flat(l), trim)); }
  else { const W = 0.27, D = 0.25, T = H + 0.68, l = []; for (const x of [-W, W]) { l.push(cyl(0.017, 0.015, H, x, H / 2, D), cyl(0.017, 0.015, T, x, T / 2, -D)); } for (const y of [T - 0.03, T - 0.22, T - 0.41]) l.push(cyl(0.014, 0.014, W * 2, 0, y, -D, 0, Math.PI / 2)); l.push(cyl(0.011, 0.011, W * 2, 0, H * 0.45, D, 0, Math.PI / 2)); g.add(new THREE.Mesh(flat(l), trim), new THREE.Mesh(new RoundedBoxGeometry(W * 2 + 0.05, 0.06, D * 2 + 0.05, 3, 0.025).translate(0, H - 0.03, 0), body)); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.layers.enable(1); } });
  g.userData.set = (pose, girl) => {
    const a = girl.heading, S = girl.S; if (kind === 'pillar' || kind === 'rail') return lean(g, kind, pose, girl, a, S); if (kind === 'pole') { const z = poleOf(girl, pose.clip) * S; g.position.x += Math.sin(a) * z; g.position.z += Math.cos(a) * z; g.position.y = 0; return; }
    const z = (pose.hip?.[2] ?? 0) * girl.k * S + (pose.propZ ?? 0), r = pose.propY ?? 0, x = pose.propX ?? 0; g.position.y = 0; g.position.x += Math.sin(a) * z + Math.cos(a) * x; g.position.z += Math.cos(a) * z - Math.sin(a) * x; g.rotation.y = a + r;
  };
  g.userData.dispose = () => { g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }; return g;
}
/** pose.wall / pose.rail = the side of her it is on: back, front, L (her left) or R. It goes where her body, as posed, ends. */
function lean(g, kind, pose, girl, a, S) {
  const P = girl.P, side = pose.wall ?? pose.rail, seat = girl.size.seat; let x = 0, z = 0, y = 0; const ends = (l, k) => l.map((i) => P[i][k]);
  if (side === 'back') { z = Math.min(P[1].z - seat * 0.9, P[3].z - 0.13, kind === 'rail' ? 9 : P[5].z - 0.12); x = P[1].x; } else if (side === 'front') { z = Math.max(...ends([8, 11], 'z')) + 0.09; x = (P[8].x + P[11].x) / 2; }
  else { const s = side === 'L' ? 1 : -1, l = s > 0 ? [6, 7, 8] : [9, 10, 11]; x = s * Math.max(...ends(l, 'x').map((v) => v * s)) + s * (kind === 'rail' ? 0 : 0.07); z = kind === 'rail' ? P[l[2]].z : P[l[0]].z; }
  const lift = girl.yawNode.position.y; if (kind === 'rail') { y = (side === 'back' ? P[1].y + 0.02 : side === 'front' ? Math.min(P[8].y, P[11].y) - 0.07 : P[side === 'L' ? 8 : 11].y - 0.06) + lift; g.children[0].scale.y = 1; }
  else if (side === 'back') z -= 0.125; else if (side === 'front') z += 0.125; else x += (side === 'L' ? 1 : -1) * 0.125;
  g.position.x += (Math.cos(a) * x + Math.sin(a) * z) * S; g.position.z += (-Math.sin(a) * x + Math.cos(a) * z) * S; g.position.y = y * S; g.rotation.y = a + (side === 'L' || side === 'R' ? Math.PI / 2 : 0); if (kind === 'rail') { const o = g.children[0]; o.scale.setScalar(1); const h = g.position.y; if (h > 0) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.9) p.setY(i, -h); p.needsUpdate = true; } }
}
