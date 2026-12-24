// Studio furniture: cube, stool and chair. userData.set(pose, girl) puts it under her.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const cyl = (a, b, h, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(a, b, h, 20); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; }, torus = (R, r, y) => new THREE.TorusGeometry(R, r, 10, 40).rotateX(Math.PI / 2).translate(0, y, 0);
const flat = (l) => mergeGeometries(l.map((g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return g; }));
export const propLook = { color: 0xf2f0ee, accent: 0xd8b26a };
export function makeProp(kind, k = 1) {
  const g = new THREE.Group(), H = { cube: 0.6, chair: 0.6, stool: 0.86 }[kind] * k * 1.2, body = new THREE.MeshStandardMaterial({ color: propLook.color, roughness: 0.55 }), trim = new THREE.MeshStandardMaterial({ color: propLook.accent, metalness: 0.9, roughness: 0.25 });
  if (kind === 'cube') g.add(new THREE.Mesh(new RoundedBoxGeometry(0.66, H, 0.62, 4, 0.03).translate(0, H / 2, 0), body));
  else if (kind === 'stool') { g.add(new THREE.Mesh(flat([cyl(0.23, 0.22, 0.07, 0, H - 0.035, 0)]), body)); const l = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = new THREE.CylinderGeometry(0.016, 0.016, H, 10); q.rotateZ(-0.12 * c); q.rotateX(0.12 * s); q.translate(c * 0.2, H / 2 - 0.03, s * 0.2); l.push(q); } l.push(torus(0.225, 0.013, 0.34 * k)); g.add(new THREE.Mesh(flat(l), trim)); }
  else { const W = 0.27, D = 0.25, T = H + 0.68, l = []; for (const x of [-W, W]) { l.push(cyl(0.017, 0.015, H, x, H / 2, D), cyl(0.017, 0.015, T, x, T / 2, -D)); } for (const y of [T - 0.03, T - 0.22, T - 0.41]) l.push(cyl(0.014, 0.014, W * 2, 0, y, -D, 0, Math.PI / 2)); l.push(cyl(0.011, 0.011, W * 2, 0, H * 0.45, D, 0, Math.PI / 2)); g.add(new THREE.Mesh(flat(l), trim), new THREE.Mesh(new RoundedBoxGeometry(W * 2 + 0.05, 0.06, D * 2 + 0.05, 3, 0.025).translate(0, H - 0.03, 0), body)); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.layers.enable(1); } });
  g.userData.set = (pose, girl) => { const a = girl.heading, z = (pose.hip?.[2] ?? 0) * girl.k * girl.S + (pose.propZ ?? 0), r = pose.propY ?? 0; g.position.x += Math.sin(a) * z; g.position.z += Math.cos(a) * z; g.rotation.y = a + r; };
  g.userData.dispose = () => { g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }; return g;
}
