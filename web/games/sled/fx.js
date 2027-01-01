// Snowfall, pooled particles, contact shadow, shield bubble and the kite over the rider.
import * as THREE from 'three';
import { R, curved } from './render.js';
import { Builder, G } from './geom.js';
import { M } from './materials.js';
import { buildPowerMesh } from './obstacles.js';
const N = 420;
/** arrows running down a lane towards the rider: the snow train is coming through here */
function laneArrows() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#ff3b2e'; g.lineWidth = 15; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(7, 30); g.lineTo(32, 74); g.lineTo(57, 30); g.stroke(); g.fillStyle = 'rgba(255,60,46,.3)'; g.fillRect(0, 0, 3, 128); g.fillRect(61, 0, 3, 128);
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1, 15); return t;
}
/** the yeti's shadow: horned head, shoulders and raised arms */
function yetiShade() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(3px)'; g.fillStyle = '#0d1a3c'; g.beginPath(); g.ellipse(64, 88, 32, 36, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 42, 19, 18, 0, 0, 7); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#0d1a3c'; g.lineWidth = 17; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 24, 68); g.lineTo(64 + s * 44, 52); g.lineTo(64 + s * 43, 24); g.stroke(); g.beginPath(); g.moveTo(64 + s * 12, 30); g.lineTo(64 + s * 25, 11); g.lineTo(64 + s * 20, 36); g.fill(); }
  const t = new THREE.CanvasTexture(c); return t;
}
export class FX {
  constructor(scene) {
    this.i = 0; this.p = Array.from({ length: N }, () => ({ l: 0, m: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0 }));
    const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(N * 3).fill(-999); this.col = new Float32Array(N * 3); this.sz = new Float32Array(N * 2);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); geo.setAttribute('aS', new THREE.BufferAttribute(this.sz, 2));
    this.uS = { value: 600 };
    const frag = 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.12, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
    this.pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: { uS: this.uS }, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 color; attribute vec2 aS; uniform float uS; varying vec3 vC; varying float vA; void main(){ vC = color; vA = aS.y; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aS.x * uS / max(0.5, -m.z); gl_Position = projectionMatrix * m; }', fragmentShader: frag }));
    this.pts.frustumCulled = false; scene.add(this.pts);
    const M = 520, sp = new Float32Array(M * 3); for (let i = 0; i < sp.length; i++) sp[i] = Math.random();
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); this.snowU = { uS: this.uS, uT: { value: 0 }, uC: { value: new THREE.Vector3() } };
    this.snow = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: this.snowU, transparent: true, depthWrite: false, vertexShader: 'uniform float uS, uT; uniform vec3 uC; varying vec3 vC; varying float vA; void main(){ vec3 B = vec3(26.0, 15.0, 44.0); vec3 q = position * B + vec3(sin(uT * 0.7 + position.x * 40.0) * 0.7, -uT * (1.5 + position.x), uT * 0.4); vec3 o = uC + vec3(-13.0, -5.0, -42.0); vec3 w = o + mod(q - o, B); vec4 m = viewMatrix * vec4(w, 1.0); vC = vec3(1.0); vA = 0.75 * smoothstep(1.0, 4.0, -m.z) * smoothstep(42.0, 26.0, -m.z); gl_PointSize = (0.05 + 0.06 * position.y) * uS / max(1.0, -m.z); gl_Position = projectionMatrix * m; }', fragmentShader: frag }));
    this.snow.frustumCulled = false; scene.add(this.snow);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(20,30,70,.6)'); gr.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false })); this.blob.renderOrder = 2; scene.add(this.blob);
    this.shade = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: yetiShade(), transparent: true, depthWrite: false, fog: false })); this.shade.renderOrder = 2; this.shade.visible = false; scene.add(this.shade);
    this.arrowTex = laneArrows(); const lg = new THREE.PlaneGeometry(1.75, 90, 1, 30).rotateX(-Math.PI / 2).translate(0, 0.045, -45), lm = curved(new THREE.MeshBasicMaterial({ map: this.arrowTex, transparent: true, depthWrite: false, fog: false })); lm.userData.key = 'arrows';
    this.lanes = [0, 1].map(() => { const m = new THREE.Mesh(lg, lm); m.frustumCulled = false; m.renderOrder = 1; m.visible = false; scene.add(m); return m; });
    // golden edge: from here to there a parcel can be thrown outwards
    const ec = document.createElement('canvas'); ec.width = ec.height = 64; const eg = ec.getContext('2d'); eg.fillStyle = '#ffc21f'; eg.fillRect(0, 0, 64, 64); eg.strokeStyle = '#fff8dc'; eg.lineWidth = 11; eg.beginPath(); eg.moveTo(20, 8); eg.lineTo(46, 32); eg.lineTo(20, 56); eg.stroke(); this.edgeTex = new THREE.CanvasTexture(ec); this.edgeTex.wrapT = THREE.RepeatWrapping; this.edgeTex.colorSpace = THREE.SRGBColorSpace;
    const em = curved(new THREE.MeshBasicMaterial({ map: this.edgeTex, transparent: true, depthWrite: false, fog: false })); em.userData.key = 'edge'; this.edge = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1, 1, 24).rotateX(-Math.PI / 2).translate(0, 0, -0.5), em); this.edge.frustumCulled = false; this.edge.renderOrder = 1; this.edge.visible = false; scene.add(this.edge);
    // the gate that stands where the longest run so far ended
    const B = new Builder(); for (const q of [-1, 1]) { B.add('stripes', G.cyl(0.13, 0.13, 5.4, 10), '#fff', [q * 4.3, 2.7, 0], [0, 0, 0], [1, 1, 1], [1, 9]); B.add('lamp', G.sph(0.24, 10, 8), '#fff', [q * 4.3, 5.5, 0]); } const parts = B.build();
    this.gate = new THREE.Group(); for (const k in parts) this.gate.add(new THREE.Mesh(parts[k], M[k])); this.gateCv = document.createElement('canvas'); this.gateCv.width = 512; this.gateCv.height = 84; this.gateTex = new THREE.CanvasTexture(this.gateCv); this.gateTex.colorSpace = THREE.SRGBColorSpace;
    const gm = curved(new THREE.MeshBasicMaterial({ map: this.gateTex, side: THREE.DoubleSide })); gm.userData.key = 'gate'; const sheet = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.4), gm); sheet.position.y = 4.75; this.gate.add(sheet); this.gate.traverse((m) => { m.frustumCulled = false; }); this.gate.visible = false; scene.add(this.gate);
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); vY = position.y; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float uT; varying vec3 vN, vV; varying float vY; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); float b = smoothstep(0.86, 1.0, sin(vY * 5.0 - uT * 5.0)); gl_FragColor = vec4(vec3(0.55, 0.88, 1.0), f * 0.85 + b * 0.12 + 0.05); }' })); this.shield.visible = false; scene.add(this.shield);
    this.kite = buildPowerMesh('kite'); this.kite.children[this.kite.children.length - 1].visible = false; this.kite.scale.setScalar(2.3); this.kite.visible = false; scene.add(this.kite);
  }
  emit(x, y, z, vx, vy, vz, life, size, col, g = 9) { const p = this.p[this.i], i = this.i; this.i = (this.i + 1) % N; Object.assign(p, { x, y, z, vx, vy, vz, l: life, m: life, s: size, g }); this.col[i * 3] = col[0]; this.col[i * 3 + 1] = col[1]; this.col[i * 3 + 2] = col[2]; this.colDirty = true; }
  burst(x, y, z, n, col, pow = 4, size = 0.16, life = 0.6, vz = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.4 - 0.2, q = pow * (0.4 + Math.random() * 0.6); this.emit(x, y, z, Math.cos(a) * Math.cos(e) * q, Math.sin(e) * q + pow * 0.3, Math.sin(a) * Math.cos(e) * q + vz, life * (0.6 + Math.random() * 0.6), size * (0.6 + Math.random() * 0.8), col); } }
  spray(x, y, z, side, v, dt) { this.acc = (this.acc || 0) + dt * (26 + Math.abs(side) * 90); while (this.acc > 1) { this.acc--; const s = Math.random() < 0.5 ? -1 : 1; this.emit(x + s * 0.33, y + 0.08, z + 0.7, s * (0.5 + Math.random()) - side * 3, 0.8 + Math.random() * 1.8 + Math.abs(side), -v * 0.45 + Math.random() * 2, 0.35 + Math.random() * 0.3, 0.13 + Math.random() * 0.14, SNOW, 7); } }
  /** write the record on the gate */
  gateText(t) { const g = this.gateCv.getContext('2d'); g.fillStyle = '#c9252c'; g.fillRect(0, 0, 512, 84); g.fillStyle = '#ffd34a'; g.fillRect(0, 0, 512, 7); g.fillRect(0, 77, 512, 7); g.font = '50px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(t, 256, 45); this.gateTex.needsUpdate = true; }
  shift(dz) { for (const p of this.p) p.z += dz; }
  update(dt, cam) {
    this.uS.value = R.renderer.domElement.height * 0.9; this.snowU.uT.value += dt; this.snowU.uC.value.copy(cam.position); this.shield.material.uniforms.uT.value += dt;
    this.arrowTex.offset.y = (this.arrowTex.offset.y + dt * 2.6) % 1;
    for (let i = 0; i < N; i++) { const p = this.p[i]; if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } const k = Math.max(0, p.l / p.m); this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z; this.sz[i * 2] = p.s * (1.5 - 0.5 * k); this.sz[i * 2 + 1] = Math.min(1, k * 1.6) * 0.9; }
    const a = this.pts.geometry.attributes; a.position.needsUpdate = a.aS.needsUpdate = true; if (this.colDirty) { a.color.needsUpdate = true; this.colDirty = false; }
  }
}
export const SNOW = [0.95, 0.98, 1], GOLD = [1, 0.78, 0.2], ICE = [0.55, 0.88, 1];
