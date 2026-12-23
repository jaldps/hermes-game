// Dust, dirt clods, sparks and confetti in one pooled point cloud, plus soft contact shadows under every bike.
import * as THREE from 'three';

const N = 420; let geo, pts, P, V, A, C, life, max, size, grav, head = 0, blobs, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), mat;
export function initFx(scene) {
  P = new Float32Array(N * 3); V = new Float32Array(N * 3); A = new Float32Array(N * 2); C = new Float32Array(N * 3); life = new Float32Array(N); max = new Float32Array(N).fill(1); size = new Float32Array(N); grav = new Float32Array(N);
  geo = new THREE.BufferGeometry(); const at = (a, n) => { const b = new THREE.BufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b; };
  geo.setAttribute('position', at(P, 3)); geo.setAttribute('aS', at(A, 2)); geo.setAttribute('aC', at(C, 3));
  mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } },
    vertexShader: 'attribute vec2 aS; attribute vec3 aC; varying float vA; varying vec3 vC; varying float vK; uniform float uH; void main(){ vC=aC; vA=abs(aS.y); vK=aS.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(uH*.45,aS.x*uH*projectionMatrix[1][1]*.5/max(.3,-p.z)); vA*=smoothstep(.6,2.2,-p.z); if(aS.y==0.) gl_Position=vec4(2.,2.,2.,1.); }',
    fragmentShader: 'varying float vA; varying vec3 vC; varying float vK; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d); float a=vK<0. ? step(max(abs(d.x),abs(d.y)*1.6),.42) : pow(max(0.,1.-r*2.),1.4); if(a*vA<.01) discard; gl_FragColor=vec4(vC,a*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.5, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const bg = new THREE.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2);
  blobs = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 5); blobs.frustumCulled = false; blobs.renderOrder = 2; blobs.count = 0; scene.add(blobs);
}
/** kind>0 soft puff, kind<0 hard flake */
export function emit(x, y, z, vx, vy, vz, sz, t, col, g = 0, hard = false) {
  const i = head; head = (head + 1) % N; const k = i * 3; P[k] = x; P[k + 1] = y; P[k + 2] = z; V[k] = vx; V[k + 1] = vy; V[k + 2] = vz; size[i] = hard ? -sz : sz; life[i] = max[i] = t; grav[i] = g; C[k] = col.r; C[k + 1] = col.g; C[k + 2] = col.b;
}
const rnd = (a) => (Math.random() - 0.5) * 2 * a;
export function dust(r, col, n, k = 1) {
  const th = r.phi || 0, fx = Math.sin(th), fz = Math.cos(th), w = r.world;
  for (let i = 0; i < n; i++) emit(w.x - fx * 0.75 + rnd(0.14), w.y + 0.12, w.z - fz * 0.75 + rnd(0.14), fx * r.v * 0.25 + rnd(0.7), 0.5 + Math.random() * 0.9 * k, fz * r.v * 0.25 + rnd(0.7), (0.3 + Math.random() * 0.35) * k, 0.5 + Math.random() * 0.45, col, -0.2);
}
export function burst(w, col, n, sp, hard) { for (let i = 0; i < n; i++) emit(w.x + rnd(0.3), w.y + 0.25, w.z + rnd(0.3), rnd(sp), Math.random() * sp * 1.1, rnd(sp), hard ? 0.05 + Math.random() * 0.06 : 0.4 + Math.random() * 0.6, 0.55 + Math.random() * 0.5, col, hard ? 9 : 0, hard); }
const CONF = ['#ff5a1a', '#1f8fff', '#ffd21a', '#39d98a', '#ff5fb0', '#ffffff'].map((c) => new THREE.Color(c));
export function confetti(w, n = 90) { for (let i = 0; i < n; i++) emit(w.x + rnd(3), w.y + 3 + Math.random() * 2, w.z + rnd(3), rnd(2.5), Math.random() * 4, rnd(2.5), 0.09 + Math.random() * 0.06, 2 + Math.random() * 1.4, CONF[i % 6], 3, true); }
export function updateFx(dt, racers, h) {
  mat.uniforms.uH.value = h;
  for (let i = 0; i < N; i++) {
    if (life[i] <= 0) { A[i * 2 + 1] = 0; continue; } life[i] -= dt; const k = i * 3, hard = size[i] < 0, q = Math.max(0, life[i] / max[i]), dr = Math.exp(-dt * (hard ? 1 : 2.4));
    V[k] *= dr; V[k + 2] *= dr; V[k + 1] = V[k + 1] * dr - grav[i] * dt; P[k] += V[k] * dt; P[k + 1] += V[k + 1] * dt; P[k + 2] += V[k + 2] * dt;
    A[i * 2] = hard ? -size[i] : size[i] * (1 + (1 - q) * 2); A[i * 2 + 1] = hard ? -Math.min(1, q * 3) : q * 0.27;
  }
  for (const a of ['position', 'aS', 'aC']) geo.attributes[a].needsUpdate = true;
  let n = 0;
  for (const r of racers) {
    if (!r.bikeRoot.visible || n >= 5) continue; const w = r.world, y = r.crashT > 0 ? r.floorAt(w.x, w.z) : r.groundAt(r.s, r.u), lift = Math.max(0, w.y - y), k = Math.max(0.35, 1 - lift * 0.16);
    _n.set(0, 1, 0); const pit = r.air || r.crashT > 0 ? 0 : r.pitch; _q.setFromEuler(new THREE.Euler(pit, r.phi || 0, 0, 'YXZ')); blobs.setMatrixAt(n++, _m.compose(_p.set(w.x, y + 0.045, w.z), _q, _s.set(0.95 * k, 1, 2.25 * k)));
  }
  blobs.count = n; blobs.instanceMatrix.needsUpdate = true;
}
export function clearFx() { life.fill(0); }
