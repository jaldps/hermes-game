// Dust, dirt clods, sparks and confetti in one pooled point cloud, plus soft contact shadows under every bike and car and the
// tyre marks that drifting and hard braking leave on the road.
import * as THREE from 'three';

const N = 420; let geo, pts, P, V, A, C, life, max, size, grav, head = 0, blobs, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), mat;
export function initFx(scene) {
  P = new Float32Array(N * 3); V = new Float32Array(N * 3); A = new Float32Array(N * 2); C = new Float32Array(N * 3); life = new Float32Array(N); max = new Float32Array(N).fill(1); size = new Float32Array(N); grav = new Float32Array(N);
  geo = new THREE.BufferGeometry(); const at = (a, n) => { const b = new THREE.BufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b; };
  geo.setAttribute('position', at(P, 3)); geo.setAttribute('aS', at(A, 2)); geo.setAttribute('aC', at(C, 3));
  mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } },
    vertexShader: 'attribute vec2 aS; attribute vec3 aC; varying float vA; varying vec3 vC; varying float vK; uniform float uH; void main(){ vC=aC; vA=abs(aS.y); vK=aS.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(uH*.45,aS.x*uH*projectionMatrix[1][1]*.5/max(.3,-p.z)); vA*=smoothstep(.6,2.2,-p.z); if(aS.y==0.) gl_Position=vec4(2.,2.,2.,1.); }',
    fragmentShader: 'varying float vA; varying vec3 vC; varying float vK; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d); float a=vK<0. ? step(max(abs(d.x),abs(d.y)*1.6),.42) : pow(max(0.,1.-r*2.),1.4); if(a*vA<.01) discard; gl_FragColor=vec4(vC,a*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.78)'); gr.addColorStop(.35, 'rgba(0,0,0,.5)'); gr.addColorStop(.7, 'rgba(0,0,0,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const bg = new THREE.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2);
  blobs = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), BLOBS); blobs.frustumCulled = false; blobs.renderOrder = 2; blobs.count = 0; scene.add(blobs);
  // tyre marks: a ring of short pieces, the oldest are overwritten
  const sg = new THREE.BufferGeometry(), ix = new Uint16Array(MARKS * 6); skP = new Float32Array(MARKS * 12); skA = new Float32Array(MARKS * 4); const su = new Float32Array(MARKS * 4); for (let i = 0; i < MARKS; i++) { ix.set([0, 1, 2, 1, 3, 2].map((k) => k + i * 4), i * 6); su.set([0, 1, 0, 1], i * 4); }
  sg.setAttribute('position', at(skP, 3)); sg.setAttribute('aA', at(skA, 1)); sg.setAttribute('aU', new THREE.BufferAttribute(su, 1)); sg.setIndex(new THREE.BufferAttribute(ix, 1));
  marks = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'attribute float aA, aU; varying float vA, vU, vD; varying vec3 vP; void main() { vA = aA; vU = aU; vP = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float vA, vU, vD; varying vec3 vP; float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.99, 78.23))) * 43758.5); } void main() { float e = smoothstep(0.0, 0.18, vU) * smoothstep(1.0, 0.82, vU), rib = 0.72 + 0.28 * step(0.3, abs(fract(vU * 3.0) - 0.5) * 2.0); gl_FragColor = vec4(vec3(0.012), vA * e * rib * (0.75 + 0.25 * h(vP.xz * 40.0)) * smoothstep(150.0, 60.0, vD)); }' })); marks.frustumCulled = false; marks.renderOrder = 1; scene.add(marks);
}
const MARKS = 420, BLOBS = 18, _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0); let skP, skA, marks, skHead = 0;
/** lays the next piece of a tyre mark behind the rear wheel, as wide as the tyre */
function mark(r) {
  const on = !r.air && r.crashT <= 0 && r.v > 7 && !r.offTrail ? Math.min(0.62, (r.drifting ? 0.5 : 0) + (r.skid || 0) * 0.5 + (r.braking && r.v > 20 ? 0.16 : 0)) : 0, k = r.skidMark ??= { on: 0, x: 0, z: 0, l: null };
  if (on < 0.08) { k.on = 0; k.l = null; return; } const a = r.phi || 0, x = r.world.x - Math.sin(a) * 0.7, z = r.world.z - Math.cos(a) * 0.7, dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz); if (!k.l && d < 0.01) return;
  const y = r.groundAt(r.s, r.u) + 0.02; if (!k.l || d > 4) { k.x = x; k.z = z; k.l = [x, y, z, x, y, z]; k.on = 0; k.first = true; return; } if (d < 0.45) return;
  const w = 0.075, nx = -dz / d * w, nz = dx / d * w, i = skHead; skHead = (skHead + 1) % MARKS; const L = k.first ? [k.x + nx, k.l[1], k.z + nz, k.x - nx, k.l[1], k.z - nz] : k.l, N = [x + nx, y, z + nz, x - nx, y, z - nz]; k.first = false;
  skP.set(L, i * 12); skP.set(N, i * 12 + 6); skA[i * 4] = skA[i * 4 + 1] = k.on; skA[i * 4 + 2] = skA[i * 4 + 3] = on; k.on = on; k.l = N; k.x = x; k.z = z; marks.geometry.attributes.position.needsUpdate = marks.geometry.attributes.aA.needsUpdate = true;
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
export function updateFx(dt, racers, h, cars) {
  mat.uniforms.uH.value = h;
  for (let i = 0; i < N; i++) {
    if (life[i] <= 0) { A[i * 2 + 1] = 0; continue; } life[i] -= dt; const k = i * 3, hard = size[i] < 0, q = Math.max(0, life[i] / max[i]), dr = Math.exp(-dt * (hard ? 1 : 2.4));
    V[k] *= dr; V[k + 2] *= dr; V[k + 1] = V[k + 1] * dr - grav[i] * dt; P[k] += V[k] * dt; P[k + 1] += V[k + 1] * dt; P[k + 2] += V[k + 2] * dt;
    A[i * 2] = hard ? -size[i] : size[i] * (1 + (1 - q) * 2); A[i * 2 + 1] = hard ? -Math.min(1, q * 3) : q * 0.27;
  }
  for (const a of ['position', 'aS', 'aC']) geo.attributes[a].needsUpdate = true;
  let n = 0;
  for (const r of racers) {
    const lamp = r.bike?.mats[0].userData.brake; if (lamp) lamp.value = r.braking ? 1 : 0; if (dt > 0) mark(r);
    if (!r.bikeRoot.visible || n > BLOBS - 12) continue; const w = r.bikeRoot.position, o = r.riderRoot.position, apart = r.crashT <= 0 && Math.hypot(o.x - w.x, o.z - w.z) > 0.45, still = r.crashT > 0 || apart, y = still ? r.floorAt(w.x, w.z) : r.groundAt(r.s, r.u), lift = Math.max(0, w.y - y), k = Math.max(0.35, 1 - lift * 0.16);
    const pit = r.air || still ? 0 : r.pitch; if (apart) _q.setFromAxisAngle(UP, 2 * Math.atan2(r.bikeRoot.quaternion.y, r.bikeRoot.quaternion.w)); else _q.setFromEuler(_e.set(pit, r.phi || 0, 0, "YXZ")); blobs.setMatrixAt(n++, _m.compose(_p.set(w.x, y + 0.045, w.z), _q, _s.set(0.95 * k, 1, 2.3 * k)));
    if (apart && r.riderRoot.visible) blobs.setMatrixAt(n++, _m.compose(_p.set(o.x, r.floorAt(o.x, o.z) + 0.04, o.z), _q, _s.set(0.95, 1, 0.8)));   // someone standing next to the bike
  }
  if (cars) for (const c of cars) if (c.visible && n < BLOBS) { c.geometry.boundingBox || c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox; blobs.setMatrixAt(n++, _m.compose(_p.copy(c.position).setY(c.position.y + 0.05), c.quaternion, _s.set((b.max.x - b.min.x) * 1.5, 1, (b.max.z - b.min.z) * 1.22))); }
  blobs.count = n; blobs.instanceMatrix.needsUpdate = true;
}
export function clearFx() { life.fill(0); skA.fill(0); skP.fill(0); marks.geometry.attributes.aA.needsUpdate = true; }
