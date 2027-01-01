// One pool of soft particles: splashes, bubbles, glints, drifting foam and the scent of the catch.
import * as THREE from 'three';
const MAX = 420;
export class Fx {
  constructor(scene) {
    this.n = 0; this.p = Array.from({ length: MAX }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s0: 1, s1: 1, a: 1, drift: 0 }));
    this.pos = new Float32Array(MAX * 3); this.col = new Float32Array(MAX * 4); this.siz = new Float32Array(MAX);
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('aS', new THREE.BufferAttribute(this.siz, 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute vec4 aC; attribute float aS; varying vec4 vC; uniform float uH; void main(){ vC=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aS*uH/-m.z; }', fragmentShader: 'varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.15,r); gl_FragColor=vec4(vC.rgb,vC.a*a); }' });
    const pts = new THREE.Points(g, this.mat); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
  }
  add(x, y, z, o) { const q = this.p[this.n = (this.n + 1) % MAX]; q.x = x; q.y = y; q.z = z; q.vx = o.vx || 0; q.vy = o.vy || 0; q.vz = o.vz || 0; q.g = o.g || 0; q.life = q.max = o.life || 1; q.s0 = o.s0 || 0.2; q.s1 = o.s1 ?? q.s0; q.a = o.a ?? 1; q.r = o.r ?? 1; q.gg = o.gg ?? 1; q.b = o.b ?? 1; }
  splash(x, d, k = 1) { const n = Math.round(9 * k); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (0.5 + Math.random() * 1.4) * Math.sqrt(k); this.add(x, 0.05, -d, { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (1.2 + Math.random() * 2.2) * Math.sqrt(k), g: 7.5, life: 0.45 + Math.random() * 0.35, s0: 0.1 + Math.random() * 0.12 * k, s1: 0.03, a: 0.9 }); } this.add(x, 0.06, -d, { life: 0.8, s0: 0.5 * k, s1: 1.9 * k, a: 0.4 }); }
  glint(x, y, d, n = 10) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.4; this.add(x, y, -d, { vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: 1 + Math.random() * 1.6, g: 3, life: 0.6 + Math.random() * 0.3, s0: 0.16, s1: 0.02, r: 1, gg: 0.82, b: 0.3 }); } }
  update(dt) {
    for (let i = 0; i < MAX; i++) {
      const q = this.p[i]; if (q.life > 0) { q.life -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
      const k = Math.max(0, q.life / q.max), j = i * 3, c = i * 4; this.pos[j] = q.x; this.pos[j + 1] = q.y; this.pos[j + 2] = q.z; this.siz[i] = k > 0 ? q.s1 + (q.s0 - q.s1) * k : 0;
      this.col[c] = q.r; this.col[c + 1] = q.gg; this.col[c + 2] = q.b; this.col[c + 3] = k > 0 ? q.a * Math.min(1, k * 2.2) * Math.min(1, (1 - k) * 8 + 0.15) : 0;
    }
    for (const k in this.geo.attributes) this.geo.attributes[k].needsUpdate = true;
  }
}
