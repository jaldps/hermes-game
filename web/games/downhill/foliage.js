// Vegetation & rock geometries (built once) and shared materials with wind sway + near-camera dither fade.
import * as THREE from 'three';
import { mergeGeometries as mergeRaw, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
const mergeGeometries = arr => mergeRaw(arr.map(g => g.index ? g.toNonIndexed() : g));
import { mulberry, makeNoise } from './rng.js';
import { barkTexture, barkMap, pineBranchTexture, leafClusterTexture, grassCardTexture, rockTexture, rockMap, cactusTexture } from './textures.js';
import { U } from './terrain.js';
import { litSurface, cutout, cutoutCanvas } from './surface.js';
import { R as VIEW } from './render.js';

// ------------------------------------------------------------------ materials
const NOFLIP_NORMAL = THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '');
const HI = () => VIEW.quality !== 'low';
/** leaves and grass: no reflections, but light comes through them. normalMap on a trunk gives its bark relief. trans: how much light the leaf lets through */
export function windMaterial(params, { sway = 0.05, flutter = 0.03, card = false, fade = 2.6, key = 'w', trans = 1, board = false } = {}) {
  delete params.roughness; if (!HI()) delete params.normalMap; const m = new THREE.MeshLambertMaterial(params), soft = params.alphaTest && HI(); if (soft) m.alphaToCoverage = true;
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;' + (board ? ' attribute vec4 aBox;' : ''))   // aBox: half width, height, place in the picture
      .replace('#include <uv_vertex>', '#include <uv_vertex>' + (board ? '\n vMapUv.x = aBox.z + vMapUv.x * aBox.w;' : ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(modelMatrix[3][0], modelMatrix[3][1], modelMatrix[3][2]);
        #endif
        float ph = dot(ip.xz, vec2(0.13, 0.171));
        float hh = max(position.y, 0.0);
        float sw = sin(uTime * 1.3 + ph) * 0.7 + sin(uTime * 2.7 + ph * 1.7) * 0.3;
        ${board ? '' : `transformed.x += sw * ${sway.toFixed(3)} * hh;
        transformed.z += cos(uTime * 1.1 + ph * 1.3) * ${(sway * 0.6).toFixed(3)} * hh;
        transformed.xyz += normal * sin(uTime * 5.0 + dot(position, vec3(3.1, 2.3, 2.9)) + ph) * ${flutter.toFixed(3)} * min(hh, 1.0);`}
      `);
    if (board) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `   // a picture of a whole tree that always turns to the lens; lit as if it were round
        float bs = length(instanceMatrix[1].xyz); vec3 bq = (modelMatrix * vec4(ip, 1.0)).xyz, bt = cameraPosition - bq; bt.y = 0.0; bt = normalize(bt); vec3 br = vec3(bt.z, 0.0, -bt.x);
        float flip = step(0.5, fract(ph * 7.0)) * 2.0 - 1.0, by = position.y * aBox.y - 0.3; vec3 wp = bq + (br * (position.x * aBox.x * flip + sw * ${sway.toFixed(3)} * by) + vec3(0.0, by, 0.0)) * bs;
        vNormal = normalize((viewMatrix * vec4(br * normal.x * flip + vec3(0.0, normal.y, 0.0) + bt * normal.z, 0.0)).xyz); vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;`);
    if (fade > 0) sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { float cd = length(vViewPosition); float th = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (cd < ${fade.toFixed(2)} && th > (cd - 0.6) / ${(fade - 0.6).toFixed(2)}) discard; }`);
    if (card) { litSurface(sh, { leaf: true }); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', NOFLIP_NORMAL).replace('#include <map_fragment>', `#include <map_fragment>\n gTrans = ${trans.toFixed(2)};`); }
  };
  m.customProgramCacheKey = () => key + sway + flutter + card + fade + trans + board;
  return m;
}

// ------------------------------------------------------------------ helpers
function quad(p0, dirU, dirV, w, l, uv0, uv1, center, out, col = [1, 1, 1], inner = 1) {
  // quad starting at p0 extending l along dirU, width w along dirV (centred)
  const P = [], N = [], UV = [];
  const corners = [[0, -0.5], [1, -0.5], [1, 0.5], [0, 0.5]];
  for (const [a, b] of corners) {
    const x = p0.x + dirU.x * l * a + dirV.x * w * b, y = p0.y + dirU.y * l * a + dirV.y * w * b, z = p0.z + dirU.z * l * a + dirV.z * w * b;
    P.push(x, y, z);
    const n = new THREE.Vector3(x - center.x, (y - center.y) * 0.7 + 0.6, z - center.z).normalize(); N.push(n.x, n.y, n.z);
    UV.push(uv0[0] + (uv1[0] - uv0[0]) * a, uv0[1] + (uv1[1] - uv0[1]) * (b + 0.5));
  }
  const base = out.pos.length / 3;
  out.pos.push(...P); out.nor.push(...N); out.uv.push(...UV);
  for (const [a] of corners) { const k = inner + (1 - inner) * a; out.col.push(col[0] * k, col[1] * k, col[2] * k); }   // the part near the trunk lies in the shade of the rest
  out.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function newBuf() { return { pos: [], nor: [], uv: [], col: [], idx: [] }; }
function bufGeo(b) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3)); g.setIndex(b.idx);
  g.computeBoundingSphere(); return g;
}
function colorize(g, c) { const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function gradientColor(g, y0, y1, c0, c1) {
  const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const t = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))); for (let k = 0; k < 3; k++) a[i * 3 + k] = c0[k] + (c1[k] - c0[k]) * t; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const strip = g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); return g.index ? g : g; };
function trunkGeo(rb, rt, h, seg, bend = 0, rows = 3) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, rows, true); g.translate(0, h / 2, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) + Math.sin(y * 2.5) * bend * y); }
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * h / 2);
  g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ PINE: a trunk with boughs that hang to both sides of their stem, uneven in length, with gaps
export function makePine(variant = 0) {
  const R = mulberry(100 + variant), H = [10.5, 13, 8.4][variant], wide = [2.5, 2.7, 2.2][variant];
  const trunk = gradientColor(trunkGeo(0.3, 0.05, H * 0.97, 7, 0.1), 0, 3.5, [0.6, 0.58, 0.55], [0.85, 0.85, 0.85]);
  const b = newBuf(), center = new THREE.Vector3(0, H * 0.4, 0), tiers = [13, 15, 11][variant], y0 = 1.1 + variant * 0.3, lop = R() * 6.28;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1), y = y0 + Math.pow(f, 0.92) * (H - y0 - 0.5), nb = f > 0.85 ? 3 : f > 0.5 ? 4 : 5, L0 = Math.pow(1 - f, 0.8) * wide + 0.4;
    for (let k = 0; k < nb; k++) {
      const a = (k + R() * 0.5) / nb * 6.283 + t * 2.4, L = L0 * (0.68 + R() * 0.45) * (1 + 0.14 * Math.cos(a - lop)); if (f < 0.5 && R() < 0.1) continue;   // a bough missing here and there
      const droop = 0.12 + (1 - f) * 0.34 + R() * 0.16 - (f > 0.8 ? 0.5 : 0), dir = new THREE.Vector3(Math.cos(a), -droop, Math.sin(a)).normalize(), side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), p0 = new THREE.Vector3(0, y + (R() - 0.5) * 0.3, 0), tone = 0.72 + 0.36 * f + R() * 0.22, warm = 0.94 + R() * 0.12;
      for (const q of [-1, 1]) { const hang = 0.62 + R() * 0.25, V = new THREE.Vector3(side.x * q * (1 - hang * 0.45), -hang, side.z * q * (1 - hang * 0.45)).normalize(), w = L * (0.52 + R() * 0.12); quad(p0.clone().addScaledVector(V, w * 0.5), dir, V, w, L, [0, 1], [1, 0.07], center, b, [tone * warm, tone, tone * 0.94], 0.3); }
    }
  }
  for (let k = 0; k < 3; k++) { const a = k * 2.09; quad(new THREE.Vector3(0, H - 1.5, 0).add(new THREE.Vector3(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17)), new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), 0.42, 1.65, [0, 1], [1, 0.3], center, b, [1.05, 1.08, 1]); }
  // what lies deep inside is dark, never see-through
  const core = new THREE.ConeGeometry(wide * 0.3, H * 0.84, 7, 1, true); core.translate(0, H * 0.42 + y0 + 0.3, 0); solidUV(core); gradientColor(core, y0, H, [0.3, 0.32, 0.3], [0.6, 0.62, 0.58]);
  return { trunk: strip(trunk), cards: mergeGeometries([bufGeo(b), strip(core)]), h: H };
}
function solidUV(g) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.985 + (i % 3) * 0.003, 0.012 + (i % 2) * 0.004); return g; }

// ------------------------------------------------------------------ deciduous (autumn), olive, bush: sprays of leaves around the ends of the branches
export function makeLeafy(kind, variant = 0) {
  const R = mulberry(300 + variant * 17 + kind.length), bush = kind === 'bush';
  let H, crownR, n, trunkR, crownY;
  if (kind === 'autumn') { H = [6.4, 8.2, 9.4][variant]; crownR = [2.5, 2.9, 2.6][variant]; n = [13, 16, 15][variant]; trunkR = 0.2; crownY = H * 0.66; }
  else if (kind === 'olive') { H = 3.4 + variant * 0.7; crownR = 1.75; n = 8; trunkR = 0.2; crownY = H * 0.78; }
  else { H = 0.6; crownR = 0.85; n = 4; trunkR = 0; crownY = 0.42; }
  const cl = [], parts = [], tall = bush ? 0.5 : kind === 'olive' ? 0.62 : [0.95, 1.05, 1.35][variant];
  for (let c = 0; c < n; c++) {   // ends of the branches, spread evenly over an egg with a ragged edge
    const q = (c + 0.5) / n, el = 1 - 1.55 * q, a = c * 2.39996 + R() * 0.7, r = Math.sqrt(Math.max(0, 1 - el * el)) * (bush ? 0.62 + R() * 0.34 : 0.55 + R() * 0.6);
    cl.push(new THREE.Vector3(Math.cos(a) * r * crownR, crownY + el * crownR * tall * 0.72 + (R() - 0.5) * (bush ? 0.3 : 1.1), Math.sin(a) * r * crownR));
  }
  if (trunkR) {
    const fork = crownY - crownR * tall * 0.55, bend = kind === 'olive' ? 0.45 : 0.15; parts.push(trunkGeo(trunkR * 1.25, trunkR * 0.55, fork + crownR * 0.7, 7, bend));
    cl.forEach((p, i) => { if (i % 2) return; const from = new THREE.Vector3(bend * 0.5, Math.max(1, fork * (0.8 + R() * 0.25)), 0), d = p.clone().sub(from), g = new THREE.CylinderGeometry(trunkR * 0.1, trunkR * 0.4, d.length(), 4, 1, true); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(from.x, from.y, from.z); parts.push(g); });
  }
  const trunk = parts.length ? gradientColor(mergeGeometries(parts.map(strip)), 0, 2, [0.6, 0.58, 0.55], [0.9, 0.9, 0.9]) : null, b = newBuf(), mid = new THREE.Vector3(0, crownY - crownR * 0.35, 0);
  for (const p of cl) {
    const cr = crownR * (bush ? 0.62 : 0.34 + R() * 0.24), out = p.clone().sub(mid).normalize(), nq = bush ? 5 : 7, hue = (R() - 0.5) * 0.2, c0 = mid.clone().lerp(p, bush ? 0.35 : 0.72);
    for (let q = 0; q < nq; q++) {
      const d = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), at = p.clone().addScaledVector(d, cr * 0.42), face = d.addScaledVector(out, 0.7).normalize(), U = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(face).normalize(), W = face.clone().cross(U), s = cr * (1.5 + R() * 0.55);
      const up = Math.max(0, Math.min(1, (at.y - crownY + crownR * tall) / (2 * crownR * tall))), depth = Math.min(1, at.distanceTo(mid) / crownR), lump = bush ? 0 : (at.y - p.y) / cr, tone = (0.48 + 0.3 * up + 0.26 * depth + 0.5 * lump) * (0.86 + R() * 0.28);
      quad(at.clone().addScaledVector(U, -s * 0.5), U, W, s, s, [0, 0], [1, 1], c0, b, [tone * (1 + hue * 0.5), tone * (1 - Math.abs(hue) * 0.3), tone * (1 - hue)]);
    }
  }
  // the inside of the crown: big dim sprays instead of holes
  for (let k = 0; k < (bush ? 2 : 5); k++) { const a = k * 1.257, s = crownR * (bush ? 1.75 : 1.35), U = new THREE.Vector3(Math.cos(a), (R() - 0.5) * 0.5, Math.sin(a)).normalize(), W = new THREE.Vector3(0, 1, 0).addScaledVector(U, -U.y).normalize(); quad(new THREE.Vector3(0, crownY, 0).addScaledVector(U, -s * 0.5), U, W, s * Math.min(1.1, tall), s, [0, 0], [1, 1], mid, b, [0.42, 0.38, 0.34]); }
  return { trunk, cards: bufGeo(b), h: H + crownR, r: crownR };
}

export function makeCypress(variant = 0) {
  const R = mulberry(700 + variant), H = 6 + variant * 1.8, trunk = colorize(strip(trunkGeo(0.16, 0.06, H * 0.5, 6, 0, 1)), [0.6, 0.6, 0.6]), b = newBuf(), center = new THREE.Vector3(0, H * 0.4, 0);
  for (let i = 0; i < 44; i++) {
    const t = Math.pow(i / 44, 0.9), y = 0.35 + t * (H - 1.5), rad = Math.sin(Math.min(1, t * 0.86 + 0.16) * Math.PI) * 0.62 + 0.1, a = i * 2.39996 + R() * 0.5, o = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), dir = new THREE.Vector3(o.x * 0.12, 1, o.z * 0.12).normalize(), side = new THREE.Vector3(-Math.sin(a) + o.x * 0.35, 0, Math.cos(a) + o.z * 0.35).normalize(), tone = (0.62 + 0.3 * t) * (0.85 + R() * 0.3);
    quad(o.clone().multiplyScalar(rad * 0.75).setY(y - 0.2), dir, side, rad * 1.5, 1.5 + R() * 0.4, [0, 1], [1, 0.1], center, b, [tone * 0.86, tone, tone * 0.8], 0.55);
  }
  const core = new THREE.CylinderGeometry(0.12, 0.5, H - 1, 7, 1, true); core.translate(0, H / 2 + 0.1, 0); solidUV(core);
  return { trunk, cards: mergeGeometries([bufGeo(b), gradientColor(strip(core), 0, H, [0.35, 0.4, 0.35], [0.6, 0.7, 0.6])]), h: H, r: 1 };
}

export function makeCactus(variant = 0, far = false) {
  const R = mulberry(500 + variant), parts = [], H = 3.6 + variant * 1.3, r = 0.27 + variant * 0.04, n = far ? 6 : 14, arms = variant === 0 ? 1 : 2;
  const col = (rad, h, x, y, seg) => { const g = new THREE.CylinderGeometry(rad, rad * 1.02, h, seg, far ? 1 : 3, true); g.translate(x, y + h / 2, 0); parts.push(g); const c = new THREE.SphereGeometry(rad, seg, far ? 2 : 4, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(1, 1.25, 1); c.translate(x, y + h, 0); parts.push(c); };
  col(r, H, 0, 0, n);
  for (let k = 0; k < arms; k++) { const side = k ? -1 : 1, ay = H * (0.35 + R() * 0.2), ah = H * (0.25 + R() * 0.2), ar = r * 0.72, out = 0.75, el = new THREE.TorusGeometry(out * 0.5, ar, far ? 4 : 10, far ? 3 : 6, Math.PI / 2); el.rotateY(side > 0 ? 0 : Math.PI); el.rotateX(Math.PI); el.translate(side * out * 0.5, ay + out * 0.5, 0); parts.push(el); col(ar, ah, side * out, ay + out * 0.5, far ? 5 : 10); }
  const g = mergeGeometries(parts.map((p) => strip(p.index ? p.toNonIndexed() : p))), p = g.attributes.position;
  if (!far) for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.05 * Math.cos(a * 7) + 0.03 * Math.sin(p.getY(i) * 2.3 + variant); p.setX(i, x * k); p.setZ(i, z * k); }
  gradientColor(g, 0, H, [0.7, 0.68, 0.6], [1.05, 1.05, 1]); return { trunk: g, cards: null, h: H };
}

export function makeGrassTuft(scale = 1) {
  const b = newBuf(); const center = new THREE.Vector3(0, -0.6, 0);
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI / 3; const side = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    quad(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), side, 1.0 * scale, 0.5 * scale, [0, 0], [1, 1], center, b, [1, 1, 1]);
  }
  // uv: u along height -> map to texture v; swap so texture is upright
  const g = bufGeo(b); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, u); }
  gradientColor(g, 0, 0.5 * scale, [0.5, 0.5, 0.5], [1.1, 1.1, 1.1]);
  return g;
}

export function makeRock(variant = 0, detail = 2) {
  const N = makeNoise(900 + variant), R = mulberry(40 + variant), cuts = Array.from({ length: 11 }, () => { const a = R() * 6.28, y = R() * 1.5 - 0.5; return [new THREE.Vector3(Math.cos(a), y, Math.sin(a)).normalize(), 0.72 + R() * 0.3]; });
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1.05 + 0.26 * N.fbm(v.x * 1.3 + variant, v.y * 1.3 + v.z * 0.7, 3)); for (const [n, d] of cuts) { const o = v.dot(n) - d; if (o > 0) v.addScaledVector(n, -o * 0.92); }   // flat broken faces
    p.setXYZ(i, v.x, v.y > 0 ? v.y * (variant === 2 ? 1.1 : 0.78) : v.y * 0.5, v.z);
  }
  g = toCreasedNormals(g, 0.6); const q = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(q.count * 2);
  for (let i = 0; i < q.count; i += 3) { let ax = 0, ay = 0, az = 0; for (let j = i; j < i + 3; j++) { ax += Math.abs(n.getX(j)); ay += Math.abs(n.getY(j)); az += Math.abs(n.getZ(j)); } for (let j = i; j < i + 3; j++) { const x = q.getX(j), y = q.getY(j), z = q.getZ(j); uv.set(ay > ax && ay > az ? [x * 0.4, z * 0.4] : ax > az ? [z * 0.4, y * 0.4] : [x * 0.4, y * 0.4], j * 2); } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return gradientColor(g, -0.4, 0.9, [0.5, 0.48, 0.46], [1.05, 1.05, 1.05]);
}

// ------------------------------------------------------------------ whole-tree pictures for everything that is not close: taken from the detailed trees themselves, so the two look alike
const SHOT = { w: 256, h: 512 };
function takePictures(trees) {
  const W = SHOT.w * trees.length, rt = new THREE.WebGLRenderTarget(W, SHOT.h, { depthBuffer: true, samples: 4 }), sc = new THREE.Scene(), r = VIEW.renderer, mats = [], boards = [], keepC = r.getClearColor(new THREE.Color()), keepA = r.getClearAlpha(), auto = r.autoClear;
  const flat = (map, test) => { const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: test, side: THREE.DoubleSide, toneMapped: false }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor = vec4(pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(0.4545)), 1.0);'); }; m.customProgramCacheKey = () => 'shot'; mats.push(m); return m; };
  r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.autoClear = false;
  trees.forEach((t, i) => {
    sc.clear(); const ht = t.h * 1.04 + 0.2, hw = ht / 4 > t.rad ? ht / 4 : t.rad; if (t.trunk) sc.add(new THREE.Mesh(t.trunk, flat(t.bark, 0))); sc.add(new THREE.Mesh(t.cards, flat(t.leaf, 0.4)));
    const cam = new THREE.OrthographicCamera(-hw, hw, ht - 0.3, -0.3, 0.1, 100); cam.position.set(0, 0, 50); cam.updateMatrixWorld(); rt.viewport.set(i * SHOT.w, 0, SHOT.w, SHOT.h); rt.scissor.set(i * SHOT.w, 0, SHOT.w, SHOT.h); rt.scissorTest = true; r.setRenderTarget(rt); r.render(sc, cam);
    boards.push([hw, ht, (i + 0.004) / trees.length, 0.992 / trees.length]);
  });
  const px = new Uint8Array(W * SHOT.h * 4); r.readRenderTargetPixels(rt, 0, 0, W, SHOT.h, px); r.setRenderTarget(null); r.setClearColor(keepC, keepA); r.autoClear = auto; rt.dispose(); mats.forEach((m) => m.dispose());
  for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; if (a > 0 && a < 255) for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, px[i + k] * 255 / a); }   // soft edges were mixed with the empty background
  return { map: cutout(new Uint8ClampedArray(px.buffer), W, SHOT.h), boards };
}
/** one card for a whole mixed group of tree pictures: boxes[i] says which picture tree i shows, and how big */
export function boardGeo(boxes) {
  const g = new THREE.PlaneGeometry(2, 1, 2, 3); g.translate(0, 0.5, 0); const p = g.attributes.position, n = g.attributes.normal; for (let j = 0; j < p.count; j++) n.setXYZ(j, p.getX(j) * 0.85, 0.3 + p.getY(j) * 0.45, 0.55);
  colorize(g, [1, 1, 1]); g.setAttribute('aBox', new THREE.InstancedBufferAttribute(new Float32Array(boxes.flat()), 4)); const h = Math.max(...boxes.map((b) => b[1])); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), h * 0.75); return g;
}

// ------------------------------------------------------------------ material sets per biome
const cards = new Map();   // cut-out textures, made once
export function foliageSet(biomeId, bio) {
  const S = {}, bark = (k, key) => windMaterial({ map: barkTexture(k), normalMap: barkMap(k), vertexColors: true }, { sway: 0.004, flutter: 0, key });
  const barkKind = biomeId === 'pine' ? 'pine' : biomeId === 'village' ? 'olive' : 'oak'; S.trunkMat = bark(barkKind, 'trunk'); S.birchMat = bark('birch', 'trunk');
  const card = (tex, key, extra = {}) => {
    const img = tex.image, id = img.width + key; if (!cards.has(id)) { if (key === 'pine') { const g = img.getContext('2d'); g.fillStyle = '#24381f'; g.fillRect(img.width - 12, img.height - 12, 12, 12); } cards.set(id, cutoutCanvas(img)); }   // one solid corner for what must not be see-through
    return windMaterial({ map: cards.get(id), alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true }, { sway: extra.sway ?? 0.02, flutter: extra.flutter ?? 0.04, card: true, key: 'card', trans: extra.trans ?? 1 });
  };
  const board = (list, trans) => { const k = 'shot' + biomeId; if (!cards.has(k)) cards.set(k, takePictures(list)); const s = cards.get(k); S.far = s.boards; S.farMat = windMaterial({ map: s.map, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true }, { sway: 0.008, card: true, fade: 0, key: 'board', trans, board: true }); };
  const bt = (k) => barkTexture(k);
  if (biomeId === 'pine') {
    S.cardMat = card(pineBranchTexture(), 'pine', { sway: 0.012, flutter: 0.02, trans: 0.55 }); S.trees = [0, 1, 2].map((v) => makePine(v));
    board(S.trees.map((t, i) => ({ ...t, bark: bt('pine'), leaf: S.cardMat.map, rad: [3, 3.2, 2.7][i] })), 0.5);
  } else if (biomeId === 'autumn') {
    S.cardMat = card(leafClusterTexture('autumn'), 'autumn', { sway: 0.014, flutter: 0.045, trans: 1.1 }); S.trees = [0, 1, 2].map((v) => makeLeafy('autumn', v));
    S.pineCard = card(pineBranchTexture(), 'pine', { sway: 0.012, flutter: 0.02, trans: 0.55 }); S.pines = [makePine(1)];
    board([...S.trees.map((t, i) => ({ ...t, h: t.h - 0.4, bark: bt(i === 1 ? 'birch' : 'oak'), leaf: S.cardMat.map, rad: t.r + 1 })), { ...S.pines[0], bark: bt('pine'), leaf: S.pineCard.map, rad: 3.2 }], 1); S.farPine = 3;
  } else if (biomeId === 'village') {
    S.cardMat = card(leafClusterTexture('olive'), 'olive', { sway: 0.014, trans: 0.7 }); S.trees = [makeLeafy('olive', 0), makeLeafy('olive', 1)];
    S.cypMat = card(pineBranchTexture(), 'pine', { sway: 0.01, flutter: 0.02, trans: 0.4 }); S.cypress = [makeCypress(0), makeCypress(1)];
    S.bougMat = card(leafClusterTexture('bougain'), 'boug', { sway: 0.01 });
    board([...S.trees.map((t) => ({ ...t, bark: bt('olive'), leaf: S.cardMat.map, rad: 2.7 })), ...S.cypress.map((t) => ({ ...t, h: t.h + 0.4, bark: bt('pine'), leaf: S.cypMat.map, rad: 1 }))], 0.6); S.farCyp = 2;
  } else {
    S.cactusMat = new THREE.MeshLambertMaterial({ map: cactusTexture(), vertexColors: true }); S.trees = [makeCactus(0), makeCactus(1)]; S.slim = [makeCactus(0, true), makeCactus(1, true)];
  }
  S.bushMat = card(leafClusterTexture('bush'), 'bush', { sway: 0.01 }); S.bush = makeLeafy('bush', 0);
  const gk = bio.grassTuft, gt = 'grass' + gk; if (!cards.has(gt)) cards.set(gt, cutoutCanvas(grassCardTexture(gk).image, 0.4));
  S.grassMat = windMaterial({ map: cards.get(gt), alphaTest: 0.38, side: THREE.DoubleSide, vertexColors: true }, { sway: 0.12, flutter: 0.02, card: true, fade: 0, key: 'card', trans: 0.8 }); S.grass = makeGrassTuft(1);
  const rm = rockTexture(bio, biomeId); S.rockMat = new THREE.MeshLambertMaterial({ map: rm, vertexColors: true }); if (HI()) { S.rockMat.normalMap = rockMap(bio, biomeId); S.rockMat.normalScale.set(1.1, 1.1); }
  S.rocks = [0, 1, 2].map((v) => makeRock(v)); S.pebbles = [0, 1, 2].map((v) => makeRock(v, 1));
  return S;
}
