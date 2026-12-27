// The audience: guests and photographers baked by dev/bake_people.html from MakeHuman (CC0) bodies, and twelve women baked by dev/bake_guests.html
// from the faces, figures and clothes of Fashion Life, one of them a figure of her own (jav_03 by DENNISS75, CREDITS.md). Five sit the way she does.
import * as THREE from 'three';
const get = (n) => fetch(new URL('./' + n, import.meta.url)), low = matchMedia('(max-width: 0px)').matches;
const pic = async (n, w, h, srgb) => { const t = new THREE.Texture(await createImageBitmap(await (await get(n)).blob(), { imageOrientation: 'flipY', resizeWidth: w, resizeHeight: h, resizeQuality: 'high', colorSpaceConversion: 'none' })); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const small = (() => { try { return JSON.parse(localStorage.getItem('runway.profile'))?.set?.quality === 'low'; } catch { return false; } })() || low, K = small ? 0.5 : 0.75;
const load = async (n, w, h) => { const [meta, bin, map, cover] = await Promise.all([get(n + '.json').then((r) => r.json()), get(n + '.bin').then((r) => r.arrayBuffer()), pic(n + '.jpg', w * K, h * K, 1), pic(n + '_a.jpg', w / 2 * K, h / 2 * K)]); return meta.map((m) => Object.assign(m, { bin, map, cover })); };
const [OLD, NEW] = await Promise.all([load('people', 4096, 3072), load('guests', 4096, 2304)]), META = [...OLD, ...NEW];
const SEATED = META.flatMap((m, i) => (m.up ? [] : [i])), PRESS = META.flatMap((m, i) => (m.up ? [i] : [])), SIZE = 1.1;
export const SIDE = 16, STEP = 1.18, BENCH = 0.62;   // guests per side, metres between them, seat height over the floor
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function geometry(m) {
  const g = new THREE.BufferGeometry(); let o = m.off; const pad = (n) => n + (4 - n % 4) % 4, P = new Int16Array(m.bin, o, m.n * 3); o += pad(m.n * 6); const U = new Uint16Array(m.bin, o, m.n * 2); o += pad(m.n * 4); const N = new Int8Array(m.bin, o, m.n * 4); o += m.n * 4; const I = new Uint16Array(m.bin, o, m.i), pos = new Float32Array(m.n * 3), nor = new Float32Array(m.n * 3), life = new Float32Array(m.n * 2);
  for (let i = 0; i < m.n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = P[i * 3 + k] / 12000; nor[i * 3 + k] = N[i * 4 + k] / 127; } const h = Math.min(1, Math.max(0, (pos[i * 3 + 1] - m.neck[1] - 0.01 + 1.2 * Math.min(0.12, Math.max(0, pos[i * 3 + 2] - m.neck[2] - 0.02))) / 0.09)); life[i * 2] = N[i * 4 + 3]; const far = Math.min(1, Math.max(0, (Math.hypot(pos[i * 3] - m.neck[0], pos[i * 3 + 2] - m.neck[2]) - 0.25) / 0.06)); life[i * 2 + 1] = m.still ? 0 : h * h * (3 - 2 * h) * (1 - far); }
  { let z = 0, n = 0; for (let i = 0; i < m.n; i++) if (life[i * 2] > 1.5) { z += pos[i * 3 + 2] - m.neck[2]; n++; } if (n && z / n > 0.07) for (let i = 0; i < m.n; i++) life[i * 2 + 1] = 0; }   // who looks at her knees goes on doing so
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('aLife', new THREE.BufferAttribute(life, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
export function createPeople(H) {
  const root = new THREE.Group(), press = new THREE.Group(), r = rnd(4177), uT = { value: 0 }, uLook = { value: new THREE.Vector3(0, 1.4, 0) }, uSpan = { value: new THREE.Vector2(0, 1e3) }, color = new THREE.Color(1, 1, 1), mats = [];
  const make = (i, count) => {
    const m = META[i], mat = new THREE.MeshStandardMaterial({ map: m.map, alphaMap: m.cover, alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide }); mat.color = color; mats.push(mat);
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uT, uLook, uSpan, uNeck: { value: new THREE.Vector3(...m.neck) }, uHip: { value: m.up ? 0.2 : m.hip } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aLife; attribute float aSeed; uniform vec3 uNeck, uLook; uniform vec2 uSpan; uniform float uT, uHip; varying float vHair, vGone;
float turn(){ vec4 n = modelMatrix * instanceMatrix * vec4(uNeck, 1.); vec3 f = normalize((modelMatrix * instanceMatrix * vec4(0., 0., 1., 0.)).xyz), d = normalize(vec3(uLook.x - n.x, 0., uLook.z - n.z)); float a = atan(f.z * d.x - f.x * d.z, dot(f, d)); return clamp(a, -.8, .8) * smoothstep(2.6, 1.6, abs(a)) * (.7 + .3 * sin(uT * .23 + aSeed * 40.)) + .05 * sin(uT * .6 + aSeed * 70.); }`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat hA = aLife.y > 0. ? turn() * aLife.y : 0., hC = cos(hA), hS = sin(hA); objectNormal.xz = vec2(objectNormal.x * hC + objectNormal.z * hS, objectNormal.z * hC - objectNormal.x * hS);')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
vec2 hq = transformed.xz - uNeck.xz; transformed.xz = uNeck.xz + vec2(hq.x * hC + hq.y * hS, hq.y * hC - hq.x * hS);
float up = max(0., transformed.y - uHip); transformed.x += up * .018 * sin(uT * .7 + aSeed * 50.); transformed.z += up * (.012 * sin(uT * .9 + aSeed * 90.) + .004 * sin(uT * 2.1 + aSeed * 20.));
vHair = aLife.x; vGone = smoothstep(uSpan.y, uSpan.y - 1.6, abs((modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).z - uSpan.x));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHair, vGone;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vHair > .5) normal = normalize(vNormal);').replace('#include <alphatest_fragment>', 'if (vHair > 1.5 && diffuseColor.a < .5) discard; diffuseColor.a = 1.; if (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) >= vGone) discard;');
    };
    mat.customProgramCacheKey = () => 'runway-people-2';
    const g = geometry(m), e = new THREE.InstancedMesh(g, mat, count), seed = new Float32Array(count).map(() => r()); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1)); e.frustumCulled = false; e.receiveShadow = false; e.userData.m = m; return e;
  };
  // who sits where: everybody once before anybody comes back, and never near their double
  const order = []; for (let i = 0; i < SIDE * 2; i++) order.push(SEATED[(i * 7 + (i >= SEATED.length ? 3 : 0)) % SEATED.length]);
  const seats = [], meshes = new Map(); for (const i of SEATED) { const n = order.filter((o) => o === i).length; if (n) { const e = make(i, n); e.count = n; meshes.set(i, [e, 0]); root.add(e); } }
  order.forEach((i, k) => { const e = meshes.get(i); seats.push({ e: e[0], n: e[1]++, side: k % 2 ? 1 : -1, k: k >> 1, yaw: (r() - 0.5) * 0.24, s: SIZE * (0.97 + r() * 0.06), dz: (r() - 0.5) * 0.16 }); });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(); let last = null;
  const sit = (c) => { if (c === last) return; last = c; const dirty = new Set(); for (const s of seats) { const slot = s.k + Math.round((c - s.k) / SIDE) * SIDE, m = s.e.userData.m; M.compose(P.set(s.side * 3.12, -H + BENCH - m.seat * s.s, slot * STEP + s.dz), Q.setFromAxisAngle(Y, -s.side * Math.PI / 2 + s.yaw), S.setScalar(s.s)); s.e.setMatrixAt(s.n, M); dirty.add(s.e); } for (const e of dirty) e.instanceMatrix.needsUpdate = true; };
  const NP = 8, per = PRESS.map((_, j) => Array.from({ length: NP }, (_, i) => i).filter((i) => i % PRESS.length === j)); PRESS.forEach((i, j) => { const e = make(i, per[j].length); per[j].forEach((p, n) => { const back = p % 2; M.compose(P.set((p - 3.5) * 0.78 + (r() - 0.5) * 0.15, -H + (back ? 0.32 : 0), back ? 0.95 : 0), Q.setFromAxisAngle(Y, Math.PI - (p - 3.5) * 0.07), S.setScalar(SIZE)); e.setMatrixAt(n, M); }); e.instanceMatrix.needsUpdate = true; press.add(e); });
  sit(0);
  return { root, press, color, count: seats.length + NP, /** endless: the guests go along with the camera; show: they stay */ update(dt, look, c, endless) { uT.value += dt; uLook.value.copy(look); if (endless) { sit(Math.round(c / STEP)); uSpan.value.set(c, SIDE * STEP / 2); } else { sit(0); uSpan.value.set(0, 1e3); } } };
}
