// The island, the sea floor and what grows on them. All procedural.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ISLAND, SEA } from './config.js';
import { shore } from './sim.js';
import { bedAt, submerge, U } from './water.js';

const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
function sandTexture(rng) {
  const [c, g] = canvas(512); g.fillStyle = '#e9cf9f'; g.fillRect(0, 0, 512, 512);
  const wrap = (x, y, r, col) => { g.fillStyle = col; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { if (x + ox + r < 0 || x + ox - r > 512 || y + oy + r < 0 || y + oy - r > 512) continue; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); } };
  for (let i = 0; i < 130; i++) wrap(rng() * 512, rng() * 512, 20 + rng() * 60, i % 2 ? 'rgba(255,240,205,.07)' : 'rgba(150,110,65,.06)');
  for (let i = 0; i < 9000; i++) wrap(rng() * 512, rng() * 512, 0.5 + rng() * 0.9, ['rgba(120,85,50,.35)', 'rgba(255,250,232,.5)', 'rgba(190,150,100,.4)'][i % 3]);
  g.strokeStyle = 'rgba(140,100,58,.13)'; g.lineWidth = 5; for (let k = 0; k < 16; k++) { g.beginPath(); for (let x = -10; x <= 522; x += 8) g.lineTo(x, k * 32 + 8 + Math.sin(x / 512 * 12.566 + k) * 6); g.stroke(); }
  return tex(c, true);
}
/** A palm leaf: rib and leaflets on a transparent canvas. */
function frondTexture() {
  const [c, g] = canvas(128, 512); g.lineCap = 'round';
  for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const t = i / 46, y = 500 - t * 470, l = 58 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)), 0.6); const gr = g.createLinearGradient(64, 0, 64 + s * l, 0); gr.addColorStop(0, '#5f8a2c'); gr.addColorStop(1, i % 3 ? '#8fae45' : '#b7b257'); g.fillStyle = gr; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * l * 0.6, y - 16, 64 + s * l, y - 34 - t * 18); g.quadraticCurveTo(64 + s * l * 0.5, y - 2, 64, y + 7); g.fill(); }
  g.strokeStyle = '#c9b06a'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 22); g.stroke(); return tex(c);
}
function barkTexture(rng) { const [c, g] = canvas(64, 256); g.fillStyle = '#a58660'; g.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(70,48,28,.6)'; g.fillRect(0, y, 64, 3 + rng() * 2); g.fillStyle = 'rgba(232,206,160,.28)'; g.fillRect(0, y + 5, 64, 4); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(60,40,22,${rng() * 0.3})`; g.fillRect(rng() * 64, rng() * 256, 1, 4 + rng() * 9); } return tex(c, true); }

export function rockGeometry(rng, detail = 2) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, a = rng() * 9, b = rng() * 9, v = new THREE.Vector3(), col = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 2.3 + a) * 0.17 + Math.sin(v.y * 3.1 + b) * 0.13 + Math.sin(v.z * 2.7 + a * b) * 0.16 + Math.sin(v.x * 7 + v.z * 6 + b) * 0.05; v.multiplyScalar(1 + n); v.y *= 0.68; p.setXYZ(i, v.x, v.y, v.z); const k = 0.5 + v.y * 0.28 + Math.sin(v.x * 9 + v.z * 7) * 0.06; col.push(k * 0.98, k * 0.9, k * 0.8); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function palm(rng, h, lean, frondMat, barkMat) {
  const G = new THREE.Group(), pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.sin(lean) * t * t * h * 0.42, t * h, Math.cos(lean) * t * t * h * 0.42)); }
  const curve = new THREE.CatmullRomCurve3(pts), trunk = new THREE.TubeGeometry(curve, 14, 0.17, 8), tp = trunk.attributes.position, top = pts[6], v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < tp.count; i++) { const t = Math.floor(i / 9) / 14; curve.getPointAt(Math.min(1, t), q); v.fromBufferAttribute(tp, i).sub(q).multiplyScalar(1.5 - t * 0.75 + (t < 0.08 ? 0.45 : 0)).add(q); tp.setXYZ(i, v.x, v.y, v.z); } trunk.computeVertexNormals();
  const tr = new THREE.Mesh(trunk, barkMat); tr.castShadow = true; G.add(tr);
  const leaves = []; const N = 13;
  for (let i = 0; i < N; i++) {
    const L = 2.5 + rng() * 0.9, g = new THREE.PlaneGeometry(1.05, L, 2, 9); g.translate(0, L / 2, 0); const p = g.attributes.position, up = 0.95 - (i % 3) * 0.42 + rng() * 0.15;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), s = p.getY(k) / L, droop = up - s * 1.75; p.setXYZ(k, x, Math.sin(up) * s * L * 0.75 - s * s * L * (0.62 + (1 - up) * 0.2) - Math.abs(x) * 0.42, s * L * Math.cos(droop * 0.55) * 0.86); }
    g.rotateY(i / N * 6.283 * 2.6 + rng() * 0.4); g.translate(top.x, top.y, top.z); g.computeVertexNormals(); leaves.push(g);
  }
  const le = new THREE.Mesh(mergeGeometries(leaves), frondMat); le.castShadow = true; G.add(le);
  const nuts = []; for (let i = 0; i < 4; i++) { const s = new THREE.SphereGeometry(0.15, 10, 8); s.translate(top.x + Math.sin(i * 1.7) * 0.25, top.y - 0.16, top.z + Math.cos(i * 1.7) * 0.25); nuts.push(s); }
  G.add(new THREE.Mesh(mergeGeometries(nuts), new THREE.MeshStandardMaterial({ color: 0x6d4a26, roughness: 0.8 }))); return G;
}
export function buildWorld(scene, rng) {
  const W = { fire: null, buoy: null };
  // ---- sand, above and below the water, in one piece
  const w = 130, h = 170, g = new THREE.PlaneGeometry(w, h, 130, 170).rotateX(-Math.PI / 2); g.translate(0, 0, -(h / 2 - 50)); const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), d = -p.getZ(i), s = shore(x, d); p.setY(i, bedAt(x, d)); uv.setXY(i, x / 5, d / 5);
    let k = 1; if (s > -1.3 && s < 0.4) k = 0.72 + Math.max(0, -s - 0.7) * 0.4; const reef = Math.sin(x * 0.31 + 2) * Math.cos(d * 0.26) + Math.sin(x * 0.13 - d * 0.17); const dark = s > 9 ? Math.min(1, (s - 9) / 8) * Math.max(0, reef - 0.25) * 0.75 : 0;
    col[i * 3] = k * (1 - dark * 0.75); col[i * 3 + 1] = k * (1 - dark * 0.5); col[i * 3 + 2] = k * (1 - dark * 0.55);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const sand = new THREE.Mesh(g, submerge(new THREE.MeshStandardMaterial({ map: sandTexture(rng), vertexColors: true, roughness: 0.95 }))); sand.receiveShadow = true; scene.add(sand);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x031420 })); far.position.set(0, -14.5, -60); scene.add(far);

  // ---- rocks, weeds and coral
  const rockM = submerge(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  const scatter = (geo, mat, n, place, shadow) => { const im = new THREE.InstancedMesh(geo, mat, n); let k = 0; for (let t = 0; t < n * 12 && k < n; t++) { const o = place(); if (!o) continue; Q.setFromEuler(E.set(o.rx || 0, rng() * 6.28, o.rz || 0)); im.setMatrixAt(k, M.compose(P.set(o.x, bedAt(o.x, o.d) + (o.y || 0), -o.d), Q, S.set(o.s * (o.w || 1), o.s * (o.h || 1), o.s * (o.w || 1)))); if (o.c) im.setColorAt(k, o.c); k++; } im.count = k; im.castShadow = !!shadow; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
  const inSea = (lo, hi) => { const x = rng.range(-46, 46), d = rng.range(-16, 88), s = shore(x, d); return s > lo && s < hi ? { x, d, s } : null; };
  const C = new THREE.Color();
  for (let v = 0; v < 2; v++) scatter(rockGeometry(rng, 2), rockM, 90, () => { const o = inSea(5, 75); return o && { x: o.x, d: o.d, s: 0.35 + rng() * (o.s > 14 ? 1.7 : 0.7), y: 0.05 }; }, false);
  scatter(rockGeometry(rng, 3), rockM, 16, () => { const x = rng.range(-24, 24), d = rng.range(-24, 3), s = shore(x, d); return s > -5 && s < 1.2 && Math.abs(x) > 4.4 ? { x, d, s: 0.3 + rng() * 0.75, y: 0.06 } : null; }, true);
  const blade = new THREE.PlaneGeometry(0.16, 1, 1, 6); blade.translate(0, 0.5, 0); const weeds = []; for (let i = 0; i < 7; i++) { const b = blade.clone(); const q = b.attributes.position; for (let k = 0; k < q.count; k++) q.setX(k, q.getX(k) * (1 - q.getY(k) * 0.8)); b.scale(1, 0.55 + rng() * 0.6, 1); b.rotateY(rng() * 3.14); b.translate((rng() - 0.5) * 0.5, 0, (rng() - 0.5) * 0.5); weeds.push(b); }
  const weedG = mergeGeometries(weeds), sway = 'float k=position.y; transformed.x+=sin(uTime*1.3+k*2.5+instanceMatrix[3].x)*.22*k*k; transformed.z+=cos(uTime*1.1+k*2.+instanceMatrix[3].z)*.16*k*k;';
  scatter(weedG, submerge(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide }), sway), 230, () => { const o = inSea(4, 55); return o && { x: o.x, d: o.d, s: 0.7 + rng() * 1.3, c: C.setHSL(0.24 + rng() * 0.12, 0.5, 0.2 + rng() * 0.12) }; });
  const branches = []; for (let i = 0; i < 9; i++) { const b = new THREE.CylinderGeometry(0.03, 0.09, 0.8, 5, 1); b.translate(0, 0.4, 0); b.rotateZ((rng() - 0.5) * 1.5); b.rotateY(rng() * 6.28); branches.push(b); } branches.push(new THREE.SphereGeometry(0.2, 7, 4));
  scatter(mergeGeometries(branches.map((b) => b.toNonIndexed())), submerge(new THREE.MeshStandardMaterial({ roughness: 0.8 })), 110, () => { const o = inSea(9, 46); return o && { x: o.x, d: o.d, s: 0.6 + rng() * 1.1, c: C.setHSL([0.02, 0.95, 0.09, 0.78][Math.floor(rng() * 4)], 0.65, 0.5) }; });

  // ---- the island
  const fr = frondTexture(), frondMat = new THREE.MeshStandardMaterial({ map: fr, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.65 }), barkMat = new THREE.MeshStandardMaterial({ map: barkTexture(rng), roughness: 0.95 });
  frondMat.onBeforeCompile = (sh) => { sh.uniforms.uTime = U.uTime; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float wk=smoothstep(2.,6.,position.y); transformed.x+=sin(uTime*1.1+position.z*.9)*.09*wk; transformed.y+=sin(uTime*1.7+position.x*1.3)*.05*wk;'); };
  for (const [x, d, hh, le] of [[-6.6, -7.5, 5.6, -2.1], [-8.6, -10.5, 6.6, -1.2], [7.2, -8.6, 6.1, 1.9], [9.6, -13, 5.2, 1.1], [-2.5, -24, 6.5, 0.2], [4, -26, 7, 3], [-12, -19, 6, -1.7], [13, -22, 6.2, 1.5]]) { const t = palm(rng, hh, le, frondMat, barkMat); t.position.set(x, bedAt(x, d) - 0.1, -d); scene.add(t); }
  const tuft = []; for (let i = 0; i < 12; i++) { const b = new THREE.PlaneGeometry(0.07, 0.6, 1, 4); b.translate(0, 0.3, 0); const q = b.attributes.position; for (let k = 0; k < q.count; k++) { const t = q.getY(k) / 0.6; q.setX(k, q.getX(k) * (1 - t * 0.9)); q.setZ(k, t * t * 0.3); } b.rotateY(i * 0.9); tuft.push(b); }
  scatter(mergeGeometries(tuft), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), 150, () => { const x = rng.range(-20, 20), d = rng.range(-40, -7), s = shore(x, d); return s < -6.5 && (Math.abs(x) > 4 || d < -17) ? { x, d, s: 0.7 + rng() * 1.1, c: C.setHSL(0.2 + rng() * 0.07, 0.48, 0.3 + rng() * 0.14) } : null; }, true);
  // camp: fire, the little cup that distils water, a crate, a drying line
  const camp = new THREE.Group(); camp.position.set(1.45, bedAt(1.45, -4.9), 4.9); scene.add(camp);
  const wood = new THREE.MeshStandardMaterial({ map: barkMat.map, roughness: 0.95, color: 0x9a7a5c }), stoneG = []; for (let i = 0; i < 9; i++) { const s = rockGeometry(rng, 1); s.scale(0.15, 0.15, 0.13); s.translate(Math.sin(i * 0.698) * 0.5, 0.05, Math.cos(i * 0.698) * 0.5); stoneG.push(s); }
  const ring = new THREE.Mesh(mergeGeometries(stoneG), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); ring.castShadow = ring.receiveShadow = true; camp.add(ring);
  const logs = []; for (let i = 0; i < 5; i++) { const l = new THREE.CylinderGeometry(0.05, 0.065, 0.75, 7); l.rotateZ(1.15); l.translate(0.16, 0.14, 0); l.rotateY(i * 1.257); logs.push(l); } const log = new THREE.Mesh(mergeGeometries(logs), wood); log.castShadow = true; camp.add(log);
  const flameM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.); m.x+=position.x; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 vU; uniform float uTime; float n(vec2 p){ return sin(p.x*7.+sin(p.y*5.-uTime*7.)*1.4)*sin(p.y*6.-uTime*9.+p.x*3.); } void main(){ vec2 u=vU; u.x+=n(u*1.3)*.07*u.y; float w=.36*pow(1.-u.y,.7)*smoothstep(0.,.18,u.y+.06); float a=1.-smoothstep(w*.35,w,abs(u.x-.5)); a*=.75+.25*n(u*2.); vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.85,.4),clamp(a*1.3-u.y*.8,0.,1.)); gl_FragColor=vec4(c*1.25,smoothstep(.05,.7,a)); }' });
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95).translate(0, 0.5, 0), flameM); flame.renderOrder = 7; camp.add(flame);
  W.fire = new THREE.PointLight(0xff8a3c, 5, 7, 1.8); W.fire.position.set(0, 0.7, 0); camp.add(W.fire);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe3e0, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.55 }), metal = new THREE.MeshStandardMaterial({ color: 0x8c979b, roughness: 0.4, metalness: 0.25 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.22, 16, 1, true), glass); cup.position.set(-0.95, 0.12, 0.15); glass.side = THREE.DoubleSide; camp.add(cup);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.07, 16), new THREE.MeshStandardMaterial({ color: 0x5fc4d8, roughness: 0.05, transparent: true, opacity: 0.8 })); water.position.set(-0.95, 0.06, 0.15); camp.add(water);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 16), metal); can.position.set(0, 0.42, 0); can.castShadow = true; camp.add(can); const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.54, 0), new THREE.Vector3(-0.3, 0.72, 0.05), new THREE.Vector3(-0.75, 0.52, 0.12), new THREE.Vector3(-0.94, 0.28, 0.15)]), 16, 0.018, 6), metal); camp.add(pipe);
  const crateG = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(0.78, 0.13, 0.04); b.translate(0, 0.09 + i * 0.16, s * 0.34); crateG.push(b); const e = new THREE.BoxGeometry(0.04, 0.13, 0.7); e.translate(s * 0.38, 0.09 + i * 0.16, 0); crateG.push(e); } const crate = new THREE.Mesh(mergeGeometries(crateG), wood); crate.position.set(-3.3, 0.06, 1.0); crate.rotation.y = 0.5; crate.castShadow = crate.receiveShadow = true; camp.add(crate);
  const drift = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1, 0.1, 0), new THREE.Vector3(-0.3, 0.2, 0.1), new THREE.Vector3(0.5, 0.15, -0.08), new THREE.Vector3(1.2, 0.34, 0.1)]), 12, 0.13, 8), wood); drift.position.set(1.5, 0, 0.6); drift.rotation.y = 0.9; drift.castShadow = true; camp.add(drift);

  // ---- the buoy that marks the end of the first sea
  const b = W.buoy = new THREE.Group(), red = submerge(new THREE.MeshStandardMaterial({ color: 0xe0392b, roughness: 0.45 })), white = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.7], [0.55, -0.55], [0.85, -0.1], [0.8, 0.18], [0.42, 0.42], [0.3, 1.5], [0, 1.55]].map(([r, y]) => new THREE.Vector2(r, y)), 24), red); b.add(body); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.3, 24), white); band.position.y = 0.75; b.add(band); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe28a })); lamp.position.y = 1.72; b.add(lamp);
  let bd = SEA.goal; for (let i = 0; i < 9; i++) bd += SEA.goal - shore(0, bd); b.position.set(0, 0, -bd); W.buoyD = bd; scene.add(b);
  // ---- sky, only seen from the beach
  const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform float uTime; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
    void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(vec3(1.,.80,.58),vec3(.52,.70,.84),smoothstep(0.,.16,y)); c=mix(c,vec3(.13,.36,.68),smoothstep(.1,.7,y)); vec3 s=normalize(vec3(uSun.x,.2,uSun.z)); float k=max(dot(d,s),0.); c+=vec3(1.,.6,.28)*(pow(k,8.)*.35+pow(k,900.)*12.);
      vec2 p=d.xz/(d.y+.12)*1.6+uTime*.004; float f=n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3)*.15+n(p*9.)*.08; c=mix(c,mix(vec3(1.,.86,.72),vec3(1.),y*2.),smoothstep(.5,.8,f)*.75*smoothstep(.01,.12,y)); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); sky.renderOrder = -5; sky.frustumCulled = false; scene.add(sky); W.sky = sky; return W;
}
