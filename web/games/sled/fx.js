// Snowfall, pooled particles, contact shadow, shield bubble and the kite over the rider.
import * as THREE from 'three';
import { R } from './render.js';
import { buildPowerMesh } from './obstacles.js';
const N = 420;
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
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); vY = position.y; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float uT; varying vec3 vN, vV; varying float vY; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); float b = smoothstep(0.86, 1.0, sin(vY * 5.0 - uT * 5.0)); gl_FragColor = vec4(vec3(0.55, 0.88, 1.0), f * 0.85 + b * 0.12 + 0.05); }' })); this.shield.visible = false; scene.add(this.shield);
    this.kite = buildPowerMesh('kite'); this.kite.children[this.kite.children.length - 1].visible = false; this.kite.scale.setScalar(2.3); this.kite.visible = false; scene.add(this.kite);
  }
  emit(x, y, z, vx, vy, vz, life, size, col, g = 9) { const p = this.p[this.i], i = this.i; this.i = (this.i + 1) % N; Object.assign(p, { x, y, z, vx, vy, vz, l: life, m: life, s: size, g }); this.col[i * 3] = col[0]; this.col[i * 3 + 1] = col[1]; this.col[i * 3 + 2] = col[2]; this.colDirty = true; }
  burst(x, y, z, n, col, pow = 4, size = 0.16, life = 0.6, vz = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.4 - 0.2, q = pow * (0.4 + Math.random() * 0.6); this.emit(x, y, z, Math.cos(a) * Math.cos(e) * q, Math.sin(e) * q + pow * 0.3, Math.sin(a) * Math.cos(e) * q + vz, life * (0.6 + Math.random() * 0.6), size * (0.6 + Math.random() * 0.8), col); } }
  spray(x, y, z, side, v, dt) { this.acc = (this.acc || 0) + dt * (26 + Math.abs(side) * 90); while (this.acc > 1) { this.acc--; const s = Math.random() < 0.5 ? -1 : 1; this.emit(x + s * 0.33, y + 0.08, z + 0.7, s * (0.5 + Math.random()) - side * 3, 0.8 + Math.random() * 1.8 + Math.abs(side), -v * 0.45 + Math.random() * 2, 0.35 + Math.random() * 0.3, 0.13 + Math.random() * 0.14, SNOW, 7); } }
  shift(dz) { for (const p of this.p) p.z += dz; }
  update(dt, cam) {
    this.uS.value = R.renderer.domElement.height * 0.9; this.snowU.uT.value += dt; this.snowU.uC.value.copy(cam.position); this.shield.material.uniforms.uT.value += dt;
    for (let i = 0; i < N; i++) { const p = this.p[i]; if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } const k = Math.max(0, p.l / p.m); this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z; this.sz[i * 2] = p.s * (1.5 - 0.5 * k); this.sz[i * 2 + 1] = Math.min(1, k * 1.6) * 0.9; }
    const a = this.pts.geometry.attributes; a.position.needsUpdate = a.aS.needsUpdate = true; if (this.colDirty) { a.color.needsUpdate = true; this.colDirty = false; }
  }
}
export const SNOW = [0.95, 0.98, 1], GOLD = [1, 0.78, 0.2], ICE = [0.55, 0.88, 1];
