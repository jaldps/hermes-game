// Terrain height field built around the course: smoothed "mountain" base fitted to the track, natural hills,
// canyon walls, trail cut + shoulders + berm lips. Detailed 128 m tiles near the course, a coarse far mesh to the horizon,
// and the trail ribbon (dirt/cobble blended into the ground in-shader).
import * as THREE from 'three';
import { makeNoise, smoothstep, clamp } from './rng.js';
import { nearest, trackY, lerpArr } from './track.js';
import { groundTexture, groundMap, trailTexture, rockTexture, rockMap, roadMap, roadMarks, noiseTexture } from './textures.js';
import { litSurface } from './surface.js';

let T = null, BIO = null, NZ = null;
const BG = { x0: 0, z0: 0, nx: 0, nz: 0, cell: 10, h: null }; // base height grid
const _q = { i: 0, s: 0, u: 0, d: 0 };
let plane = [0, 0, 0];

export function initTerrain(track, bio, seed) {
  T = track; BIO = bio; NZ = makeNoise(seed * 3 + 1);
  // least-squares plane through the course
  let n = 0, sx = 0, sz = 0, sy = 0, sxx = 0, szz = 0, sxz = 0, sxy = 0, szy = 0;
  for (let i = 0; i < T.N; i += 4) { const x = T.X[i], z = T.Z[i], y = T.Y[i]; n++; sx += x; sz += z; sy += y; sxx += x * x; szz += z * z; sxz += x * z; sxy += x * y; szy += z * y; }
  // solve 3x3 normal equations
  const A = [[n, sx, sz], [sx, sxx, sxz], [sz, sxz, szz]], bb = [sy, sxy, szy];
  plane = solve3(A, bb);
  // kernel-smoothed course heights on a coarse grid (scatter)
  const M = 420; BG.x0 = T.minX - M; BG.z0 = T.minZ - M;
  BG.nx = Math.ceil((T.maxX - T.minX + 2 * M) / BG.cell) + 1; BG.nz = Math.ceil((T.maxZ - T.minZ + 2 * M) / BG.cell) + 1;
  const num = new Float32Array(BG.nx * BG.nz), den = new Float32Array(BG.nx * BG.nz);
  const sig = 34, cut = 105, rc = Math.ceil(cut / BG.cell);
  for (let i = 0; i < T.N; i += 3) {
    const cx = Math.round((T.X[i] - BG.x0) / BG.cell), cz = Math.round((T.Z[i] - BG.z0) / BG.cell);
    for (let dz = -rc; dz <= rc; dz++) for (let dx = -rc; dx <= rc; dx++) {
      const X = cx + dx, Z = cz + dz; if (X < 0 || Z < 0 || X >= BG.nx || Z >= BG.nz) continue;
      const px = BG.x0 + X * BG.cell - T.X[i], pz = BG.z0 + Z * BG.cell - T.Z[i]; const d2 = px * px + pz * pz; if (d2 > cut * cut) continue;
      const w = Math.exp(-d2 / (2 * sig * sig)); const k = Z * BG.nx + X; num[k] += w * T.Y[i]; den[k] += w;
    }
  }
  BG.h = new Float32Array(BG.nx * BG.nz);
  for (let Z = 0; Z < BG.nz; Z++) for (let X = 0; X < BG.nx; X++) {
    const k = Z * BG.nx + X; const x = BG.x0 + X * BG.cell, z = BG.z0 + Z * BG.cell;
    const w0 = 0.04; BG.h[k] = (num[k] + w0 * planeY(x, z)) / (den[k] + w0);
  }
}
function solve3(A, b) {
  const m = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k < 4; k++) m[r][k] -= f * m[c][k]; } }
  return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]];
}
const planeY = (x, z) => plane[0] + plane[1] * x + plane[2] * z;
function baseGrid(x, z) {
  const fx = (x - BG.x0) / BG.cell, fz = (z - BG.z0) / BG.cell;
  if (fx < 0 || fz < 0 || fx >= BG.nx - 1 || fz >= BG.nz - 1) return planeY(x, z);
  const X = Math.floor(fx), Z = Math.floor(fz), tx = fx - X, tz = fz - Z, k = Z * BG.nx + X;
  const a = BG.h[k], b = BG.h[k + 1], c = BG.h[k + BG.nx], d = BG.h[k + BG.nx + 1];
  return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
}
function hills(x, z) {
  const b = BIO;
  let h = NZ.fbm(x * 0.006, z * 0.006, 4) * b.hills + NZ.fbm(x * 0.022 + 7, z * 0.022, 3) * b.hills * 0.25;
  if (T.biome === 'desert') h += Math.max(0, NZ.ridge(x * 0.004, z * 0.004, 3) - 0.55) * 60;
  return h;
}
function wall(d, x, z) {
  if (!BIO.wall) return 0;
  const n = NZ.fbm(x * 0.012, z * 0.012, 3), dry = T.biome === 'desert';
  let start = dry ? 13 + n * 5 : 18;
  if (dry) start += 5.5 * Math.pow(Math.max(0, NZ.ridge(x * 0.021, z * 0.021, 2) - 0.35), 1.5);   // gullies and buttresses; they only cut away from the road
  let w = BIO.wall * smoothstep(start, start + (dry ? 9 : 30), d) * (0.75 + 0.35 * n);
  if (dry) { w += smoothstep(start + 9, start + 40, d) * 18 * (0.5 + 0.5 * NZ.fbm(x * 0.008 + 3, z * 0.008, 2)); const q = (w + 1.6 * n) / 7.5, k = Math.floor(q), f = q - k; w += (k + smoothstep(0.3, 0.95, f) - q) * 7.5 * 0.55 * smoothstep(3, 9, w); }   // hard beds stand out as ledges
  return w;
}
export function baseHeight(x, z) { return baseGrid(x, z) + hills(x, z); }

/** terrain height at world (x,z). dip=true sinks the ground under the trail ribbon (terrain mesh only). info receives nearest result */
export function heightAt(x, z, dip = false, info = null) {
  const ok = nearest(T, x, z, 160, _q);
  if (!ok) return baseHeight(x, z) + wall(160, x, z);
  const s = _q.s, u = _q.u, d = _q.d; const i = Math.round(s);
  const tw = T.W[i] * 0.5;
  const bank = lerpArr(T.BANK, s);
  const surf = trackY(T, s) + bank * clamp(u, -tw - 0.6, tw + 0.6);
  const n = NZ.n2(x * 0.035, z * 0.035);
  const sh = (T.biome === 'village' ? 4 : 6.5) + 4.5 * (n * 0.5 + 0.5);
  const t = smoothstep(tw + 0.35, tw + sh, d);
  const base = baseHeight(x, z) + wall(d, x, z);
  let h = surf + (base - surf) * t;
  if (u * bank > 0) { const e = (d - tw - 0.9) / 1.5; h += Math.abs(bank) * 2.4 * Math.exp(-e * e); }
  const e2 = (d - tw - 0.35) / 0.45; h += 0.1 * Math.exp(-e2 * e2);
  if (dip) h -= 0.8 * (1 - smoothstep(tw + 0.9, tw + 3.2, d)); // the ribbon covers this strip
  if (info) { info.s = s; info.u = u; info.d = d; info.tw = tw; }
  return h;
}

// ------------------------------------------------------------------ materials
export const U = { uTime: { value: 0 } };
const LAND_PARS = `varying vec3 vWPos; varying vec3 vWN; uniform sampler2D tRock, tRockN, tGroundN, tNoise; uniform vec3 uTint2; uniform vec3 uRockK; vec3 gN = vec3(0.0, 1.0, 0.0);
  vec3 land(sampler2D tG, out vec3 Nw) {   // ground cover seen from above, rock on the steep parts seen from the side
    vec2 tuv = vWPos.xz * 0.25; vec3 N = normalize(vWN), A = abs(N);
    float mn = texture2D(tNoise, vWPos.xz * 0.0045).r, mn2 = texture2D(tNoise, vWPos.xz * 0.027 + 0.3).r;
    vec4 gn = texture2D(tGroundN, tuv); vec3 gc = mix(texture2D(tG, tuv).rgb, texture2D(tG, tuv * 0.27 + vec2(0.37, 0.11)).rgb, 0.35 + 0.3 * (mn2 - 0.5));
    gc *= (0.72 + 0.5 * mn) * (0.74 + 0.5 * gn.b); gc = mix(gc, gc * uTint2, smoothstep(0.42, 0.72, mn2) * 0.85);
    vec3 nG = N + vec3(gn.x * 2.0 - 1.0, 0.0, gn.y * 2.0 - 1.0) * 0.55;
    float rk = smoothstep(uRockK.x, uRockK.y, 1.0 - N.y + (mn2 - 0.5) * 0.25 + (gn.b - 0.5) * 0.12);
    vec2 ua = vec2(vWPos.z, vWPos.y) * uRockK.z, ub = vec2(vWPos.x + 3.7, vWPos.y) * uRockK.z; vec2 uax = dFdx(ua), uay = dFdy(ua), ubx = dFdx(ub), uby = dFdy(ub);
    Nw = normalize(nG);
    if (rk > 0.01) {
      float side = smoothstep(0.3, 0.7, A.z / (A.x + A.z + 1e-4)); vec3 c = mix(textureGrad(tRock, ua, uax, uay).rgb, textureGrad(tRock, ub, ubx, uby).rgb, side);
      vec4 p = mix(textureGrad(tRockN, ua, uax, uay), textureGrad(tRockN, ub, ubx, uby), side), q = side > 0.5 ? textureGrad(tRockN, ub * 4.3, ubx * 4.3, uby * 4.3) : textureGrad(tRockN, ua * 4.3, uax * 4.3, uay * 4.3);
      vec2 t = (p.xy * 2.0 - 1.0) * 1.15 + (q.xy * 2.0 - 1.0) * 0.5; vec3 T = mix(vec3(0.0, 0.0, 1.0), vec3(1.0, 0.0, 0.0), side);
      c *= (0.78 + 0.5 * p.b) * (0.8 + 0.34 * q.b) * (0.84 + 0.36 * mn); c = mix(c, c * vec3(0.72, 0.68, 0.66), smoothstep(0.55, 0.8, texture2D(tNoise, vec2((vWPos.x + vWPos.z) * 0.02, vWPos.y * 0.0035)).r) * 0.6);   // dark varnish runs down the face
      c = mix(c, gc, smoothstep(0.55, 0.9, N.y) * 0.5); Nw = normalize(mix(nG, N + T * t.x + vec3(0.0, 1.0, 0.0) * t.y, rk)); gc = mix(gc, c, rk); gSpec = 0.03 * rk; gRough = 0.75;
    } return gc;
  }`;
const V_PARS = '#include <common>\nvarying vec3 vWPos; varying vec3 vWN;', V_POS = '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);';
/** slope where rock starts, slope where it is all rock, repeats per metre */
const ROCK_K = (id) => (id === 'desert' ? new THREE.Vector3(0.2, 0.36, 1 / 11) : new THREE.Vector3(0.3, 0.46, 1 / 7));
const tint2Of = (id) => new THREE.Color(id === 'desert' ? '#e6b890' : id === 'autumn' ? '#d09a5c' : id === 'village' ? '#cfc08e' : '#b9c07a');
function landUniforms(sh, bio, id) {
  Object.assign(sh.uniforms, { tRock: { value: rockTexture(bio, id) }, tRockN: { value: rockMap(bio, id) }, tGroundN: { value: groundMap(bio, id) }, tNoise: { value: noiseTexture() }, uTint2: { value: tint2Of(id) }, uRockK: { value: ROCK_K(id) } });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', V_PARS).replace('#include <worldpos_vertex>', V_POS);
}
export function makeTerrainMaterial(bio, id, quality = 'high') {
  const ground = groundTexture(bio, id);
  // On low-end devices, avoid the multi-texture terrain shader. The low
  // pixel budget already hides its fine detail; the ground picture, and the
  // rock picture on steep faces, are much cheaper and keep the race responsive.
  if (quality === 'low') {
    const m = new THREE.MeshLambertMaterial({ map: ground, vertexColors: true }); m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { tRock: { value: rockTexture(bio, id) }, uRockK: { value: ROCK_K(id) } }); sh.vertexShader = sh.vertexShader.replace('#include <common>', V_PARS).replace('#include <worldpos_vertex>', V_POS);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWN; uniform sampler2D tRock; uniform vec3 uRockK;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tRock, vec2(vWPos.x + vWPos.z, vWPos.y) * uRockK.z).rgb, smoothstep(uRockK.x, uRockK.y, 1.0 - normalize(vWN).y));');
    }; m.customProgramCacheKey = () => 'terrain_low'; return m;
  }
  const m = new THREE.MeshLambertMaterial({ map: ground, vertexColors: true });
  m.onBeforeCompile = sh => {
    landUniforms(sh, bio, id); litSurface(sh, { pars: LAND_PARS });
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= land(map, gN);').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);');
  };
  m.customProgramCacheKey = () => 'terrain2';
  return m;
}
/** the road: grit, worn wheel tracks, seams, patches, cracks, tyre marks, oil and paint, all from where you are on it (vT: across, half width, along) */
const ROAD = `
  float u = vT.x, tw = vT.y, s = vT.z, au = abs(u), x = au / tw; vec3 nT; vec3 terr = land(tGround, nT);
  float n3 = texture2D(tNoise, vWPos.xz * 0.19).r, n1 = texture2D(tNoise, vec2(s * 0.013, u * 0.035)).r, n4 = texture2D(tNoise, vec2(u * 0.31, s * 0.011 + 0.4)).r;
  vec4 g = texture2D(tRoad, vec2(u, s) * 0.56), g2 = texture2D(tRoad, vec2(s, -u) * 0.171 + 0.31);
  float trk = exp(-pow((abs(au - tw * 0.5) - 0.82) / 0.36, 2.0)) * (0.65 + 0.7 * n4), mid = exp(-pow((au - tw * 0.5) / 0.38, 2.0));
  float grit = mix(g.b, g2.b, 0.35) * 2.0, deep = g.a; vec3 c = uRoad * (0.34 + 0.66 * grit) * (0.8 + 0.44 * n1) * (0.9 + 0.2 * n4); float bump = 0.62, rough = 0.9;
  c *= 1.0 + 0.16 * trk; c *= 1.0 - 0.2 * mid * n4; c *= 0.86 + 0.2 * smoothstep(0.05, 0.45, deep); rough -= 0.24 * trk;
  // mended pieces: newer, darker, finer
  float pc = s / 19.0, pi = floor(pc), h1 = fract(sin(pi * 12.9898) * 43758.5), h2 = fract(h1 * 57.31), h3 = fract(h2 * 91.7); vec2 pp = vec2(u - (h2 - 0.5) * tw * 1.1, (fract(pc) - 0.5) * 19.0), ph = vec2(0.9 + 1.6 * h3, 1.2 + 5.0 * h2);
  vec2 pe = ph - abs(pp) + (n3 - 0.5) * 0.12; float pin = min(pe.x, pe.y), patchK = step(h1, 0.5); c = mix(c, uRoad * (0.42 + 0.34 * grit) * (0.85 + 0.25 * n1), smoothstep(0.0, 0.05, pin) * patchK * 0.8); float tar = (1.0 - smoothstep(0.03, 0.06, abs(pin))) * patchK;
  // joints across, a seam between the lanes, and the sheet of marks
  float jn = floor(s / 31.0), jo = fract(sin(jn * 78.233) * 43758.5); tar = max(tar, (1.0 - smoothstep(0.02, 0.05, abs((fract(s / 31.0) - 0.2 - 0.6 * jo) * 31.0 + (n3 - 0.5) * 0.3))) * step(jo, 0.7)); tar = max(tar, (1.0 - smoothstep(0.012, 0.035, abs(u + 0.24 + (n4 - 0.5) * 0.14))) * smoothstep(0.42, 0.55, n1));
  vec2 mu = vec2(x, s / 15.0), mx = dFdx(mu), my = dFdy(mu); if (abs(mx.x) > 0.2) mx = my * 0.0; float ci = floor(mu.y) + step(0.0, u) * 71.0, k1 = fract(sin(ci * 41.37) * 9631.7), k2 = fract(k1 * 37.7), k3 = fract(k2 * 53.3), k4 = fract(k3 * 71.9), fy = fract(mu.y), ends = smoothstep(0.0, 0.05, fy) * smoothstep(1.0, 0.95, fy);
  vec4 mk = textureGrad(tMarks, vec2(k4 > 0.5 ? x : 1.0 - x, mu.y), mx, my) * vec4(step(k1, 0.4), step(k2, 0.45), step(k3, 0.4), step(k4, 0.3)) * ends * step(x, 1.0);
  tar = max(tar, mk.a * 0.9); float crack = mk.b * (1.0 - tar);
  c = mix(c, uRoad * 0.36, tar * 0.75); rough = mix(rough, 0.42, tar); bump *= 1.0 - 0.75 * tar; c *= 1.0 - 0.6 * crack; c = mix(c, uRoad * 0.24, mk.r * 0.72); rough = mix(rough, 0.7, mk.r); c = mix(c, uRoad * vec3(0.27, 0.25, 0.24), mk.g * 0.78); rough = mix(rough, 0.34, mk.g * 0.8);
  // paint sits on the stones and wears off them first in the tracks
  float worn = smoothstep(0.05, 0.3, 0.72 - 0.5 * n3 - 0.35 * deep + 0.3 * n4 - 0.3 * crack) * (0.72 + 0.28 * n4), ln = 1.0 - smoothstep(0.065, 0.085, abs(au - tw + 0.42)), ds = (1.0 - smoothstep(0.07, 0.09, au)) * step(fract(s / 12.0), 0.42); float pnt = max(ln, ds) * worn * (1.0 - 0.8 * tar);
  c = mix(c, mix(vec3(0.58, 0.57, 0.54), vec3(0.6, 0.36, 0.055), step(au, 0.5)) * (0.8 + 0.25 * grit) * (1.0 - 0.45 * mk.r), pnt); rough = mix(rough, 0.55, pnt); bump *= 1.0 - 0.5 * pnt;
  // dust gathers along the edges, and the border crumbles into gravel
  float dust = smoothstep(tw - 1.5, tw + 0.1, au + (n3 - 0.5) * 1.5) * (0.35 + 0.65 * n3) * 0.7 + 0.1 * smoothstep(0.5, 0.8, n1); vec3 dirt = uDirt * (0.5 + 0.55 * grit); c = mix(c, dirt, clamp(dust, 0.0, 0.85));
  float edge = tw + 0.1 + (n3 - 0.5) * 0.5 + (deep - 0.4) * 0.25, m = 1.0 - smoothstep(edge - 0.05, edge + 0.05, au), sh = 1.0 - smoothstep(tw + 0.5, tw + 1.7, au + (n3 - 0.5) * 1.8);
  terr = mix(terr, dirt * (0.75 + 0.5 * g2.b), sh * 0.85) * (1.0 - 0.35 * smoothstep(0.22, 0.0, abs(au - edge)) * (1.0 - m)); diffuseColor.rgb *= mix(terr, c, m);
  gN = nT; gMix = m; gRoadN = unpackN(mix(vec4(0.5, 0.5, 0.0, 0.0), g, bump), 0.95); gRough = mix(0.95, rough, m); gSpec = mix(0.02, 0.05, m);
`;
export function makeTrailMaterial(bio, id, quality = 'high') {
  const road = bio.trail === 'road', trail = road && quality !== 'low' ? null : trailTexture(bio, id), dirt = new THREE.Color(bio.dirt[1]).lerp(new THREE.Color(bio.grass[0]), id === 'desert' ? 0 : 0.35);
  if (quality === 'low') {
    const m = new THREE.MeshLambertMaterial({ map: trail, vertexColors: true }); if (!road) return m;
    m.onBeforeCompile = (sh) => {   // the light version of the road still needs its lines
      sh.uniforms.uDirt = { value: dirt }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aT; varying vec3 vT;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvT = aT;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT; uniform vec3 uDirt;').replace('#include <map_fragment>', `#include <map_fragment>
        float au = abs(vT.x), onR = step(au, vT.y + 0.1); vec3 rd = diffuseColor.rgb * (1.0 + 0.14 * exp(-pow((abs(au - vT.y * 0.5) - 0.82) / 0.36, 2.0))); rd = mix(rd, vec3(0.6, 0.6, 0.57), 1.0 - smoothstep(0.06, 0.1, abs(au - vT.y + 0.42))); rd = mix(rd, vec3(0.62, 0.38, 0.07), (1.0 - smoothstep(0.07, 0.11, au)) * step(fract(vT.z / 12.0), 0.42)); diffuseColor.rgb = mix(uDirt * (0.5 + diffuseColor.r * 4.0), rd, onR);`);
    }; m.customProgramCacheKey = () => 'trail_low_road'; return m;
  }
  const m = new THREE.MeshLambertMaterial({ map: trail, vertexColors: true });
  m.onBeforeCompile = sh => {
    landUniforms(sh, bio, id); Object.assign(sh.uniforms, { tGround: { value: groundTexture(bio, id) }, tRoad: { value: roadMap() }, tMarks: { value: roadMarks() }, uDirt: { value: dirt }, uRoad: { value: new THREE.Color(id === 'desert' ? '#68625e' : id === 'autumn' ? '#5f5b57' : id === 'village' ? '#6b6864' : '#5d5e60') }, uSkyC: { value: new THREE.Color(bio.skyHor) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aT; varying vec3 vT;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvT = aT;');
    litSurface(sh, { pars: LAND_PARS + 'varying vec3 vT; uniform sampler2D tGround, tRoad, tMarks; uniform vec3 uDirt, uRoad, uSkyC; float gMix = 1.0; vec3 gRoadN = vec3(0.0, 0.0, 1.0);' });
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', road ? ROAD : `
        float u = vT.x, tw = vT.y, s = vT.z, n1 = texture2D(tNoise, vec2(s * 0.031, u * 0.05)).r, n3 = texture2D(tNoise, vWPos.xz * 0.21).r; vec3 terr = land(tGround, gN); gMix = 0.0;
        ${bio.trail === 'cobble' ? 'float edge = tw + 0.05, m = 1.0 - smoothstep(edge - 0.06, edge + 0.06, abs(u));' : 'float edge = tw - 0.1 + (n1 - 0.5) * 1.2 + (n3 - 0.5) * 0.6, m = 1.0 - smoothstep(edge - 0.3, edge + 0.3, abs(u));'}
        diffuseColor.rgb *= mix(terr, texture2D(map, vMapUv).rgb * (1.0 - 0.22 * smoothstep(0.5, 1.0, abs(u) / tw)) * (0.9 + 0.2 * n3), m);`)
      .replace('#include <normal_fragment_maps>', `vec3 rn = normalize(frameOf(-vViewPosition, normal, vT.xz) * gRoadN); normal = normalize(mix((viewMatrix * vec4(gN, 0.0)).xyz, rn, gMix));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n float gz = pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 5.0); totalEmissiveRadiance += uSkyC * gz * (1.0 - gRough) * 0.5 * gMix * vColor.rgb;   // a low view along the road mirrors the sky a little`);
  };
  m.customProgramCacheKey = () => 'trail2_' + bio.trail;
  return m;
}

// ------------------------------------------------------------------ AO occluders (filled by scenery before terrain meshes are built)
const OCC = { cell: 6, map: new Map() };
export function clearOccluders() { OCC.map.clear(); }
export function addOccluder(x, z, r, k = 0.4) {
  const key = Math.floor(x / OCC.cell) + ',' + Math.floor(z / OCC.cell);
  let a = OCC.map.get(key); if (!a) OCC.map.set(key, a = []); a.push(x, z, r, k);
}
function aoAt(x, z) {
  let ao = 1; const cx = Math.floor(x / OCC.cell), cz = Math.floor(z / OCC.cell);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const a = OCC.map.get((cx + dx) + ',' + (cz + dz)); if (!a) continue;
    for (let i = 0; i < a.length; i += 4) { const ex = x - a[i], ez = z - a[i + 1], r = a[i + 2]; const d2 = (ex * ex + ez * ez) / (r * r); if (d2 < 4) ao *= 1 - a[i + 3] * Math.exp(-d2 * 1.4); }
  }
  return ao;
}

// ------------------------------------------------------------------ meshes
const TILE = 128, SEG = 64;
export function buildTerrain(scene, mat, quality = 'high') {
  const tiles = new Set();
  const stride = quality === 'low' ? 40 : 12;
  const samples = Array.from({ length: Math.ceil(T.N / stride) }, (_, k) => k * stride);
  if (quality === 'low') samples.push(Math.round(T.start));
  for (const i of samples) {
    const r = 120;
    for (let tx = Math.floor((T.X[i] - r) / TILE); tx <= Math.floor((T.X[i] + r) / TILE); tx++)
      for (let tz = Math.floor((T.Z[i] - r) / TILE); tz <= Math.floor((T.Z[i] + r) / TILE); tz++) {
        const cx = (tx + 0.5) * TILE - T.X[i], cz = (tz + 0.5) * TILE - T.Z[i];
        if (Math.hypot(cx, cz) < r + TILE * 0.5) tiles.add(tx + ',' + tz);
      }
  }
  const meshes = [];
  for (const key of tiles) {
    const [tx, tz] = key.split(',').map(Number);
    const geo = tileGeometry(tx * TILE, tz * TILE, TILE, quality === 'low' ? 32 : T.biome === 'desert' ? 60 : 48, quality !== 'low');
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; coarser(m);
    scene.add(m); meshes.push(m);
  }
  // far terrain to the horizon (coarse), sunk where detailed tiles exist
  const far = farGeometry(tiles, quality === 'low' ? 120 : 48);
  const fm = new THREE.Mesh(far, mat); fm.receiveShadow = false; fm.matrixAutoUpdate = false; scene.add(fm); meshes.push(fm);
  return meshes;
}

/** a tile whose nearest corner is far off is drawn with a quarter of its triangles */
function coarser(m) {
  const g = m.geometry, full = g.index.count * 0.8, b = g.boundingBox, c = new THREE.Vector3(); g.setDrawRange(0, full);
  m.onBeforeRender = (r, s, cam) => { b.clampPoint(cam.position, c); const far = c.distanceToSquared(cam.position) > 90 * 90; g.setDrawRange(far ? full : 0, far ? full / 4 : full); };
}
function tileGeometry(x0, z0, size, seg, detailed) {
  const n = seg + 1, st = size / seg;
  // extended grid (+1 border) for normals & cavity
  const E = n + 2; const H = new Float32Array(E * E);
  for (let j = 0; j < E; j++) for (let i = 0; i < E; i++) H[j * E + i] = heightAt(x0 + (i - 1) * st, z0 + (j - 1) * st, true);
  const pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), col = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, e = (j + 1) * E + (i + 1);
    const x = x0 + i * st, z = z0 + j * st, y = H[e];
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    const hx = H[e + 1] - H[e - 1], hz = H[e + E] - H[e - E];
    let nx = -hx, ny = 2 * st, nz = -hz; const l = Math.hypot(nx, ny, nz); nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l;
    uv[k * 2] = x * 0.25; uv[k * 2 + 1] = z * 0.25;
    const cav = (H[e + 1] + H[e - 1] + H[e + E] + H[e - E]) * 0.25 - y;
    let ao = clamp(1 - cav * 0.35, 0.6, 1.08) * (detailed ? aoAt(x, z) : 1);
    col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = ao;
  }
  const idx = new Uint32Array(seg * seg * 7.5); let p = 0;   // the full grid, then one with every other line for tiles far away
  for (const q of [1, 2]) for (let j = 0; j < seg; j += q) for (let i = 0; i < seg; i += q) { const a = j * n + i, b = a + q, c = a + n * q, d = c + q; idx[p++] = a; idx[p++] = c; idx[p++] = b; idx[p++] = b; idx[p++] = c; idx[p++] = d; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
function farGeometry(tiles, st = 34) {
  const M = 1700;
  const x0 = T.minX - M, z0 = T.minZ - M, nx = Math.ceil((T.maxX - T.minX + 2 * M) / st) + 1, nz = Math.ceil((T.maxZ - T.minZ + 2 * M) / st) + 1;
  const inside = new Uint8Array(nx * nz), pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = x0 + i * st, z = z0 + j * st;
    const inTile = tiles.has(Math.floor(x / TILE) + ',' + Math.floor(z / TILE));
    let y;
    const ok = nearest(T, x, z, 200, _q);
    if (ok && _q.d < 150) y = heightAt(x, z); else y = baseHeight(x, z) + wall(200, x, z);
    // big far ridges rising away from the course
    const dist = ok ? _q.d : 200;
    y += smoothstep(140, 900, dist) * (40 + 70 * NZ.ridge(x * 0.0016, z * 0.0016, 4)) * (T.biome === 'village' ? 0.35 : 1);
    if (inTile) y -= 8; inside[k] = inTile ? 1 : 0;
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x * 0.25; uv[k * 2 + 1] = z * 0.25;
    col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = 0.92;
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let p = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (inside[a] && inside[b] && inside[c] && inside[d]) continue; idx[p++] = a; idx[p++] = c; idx[p++] = b; idx[p++] = b; idx[p++] = c; idx[p++] = d; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx.slice(0, p), 1)); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

/** trail ribbon meshes, one per 100 m chunk. Lateral span covers the trail plus a feathered grass margin. */
export function buildTrail(scene, mat) {
  const CH = 200, meshes = [];
  const LAT = T.road ? [-1, -0.5, 0, 0.5, 1] : [-1.0, -0.8, -0.55, -0.3, -0.1, 0.1, 0.3, 0.55, 0.8, 1.0]; // fractions of (tw) inside, extended below
  const EXT = 3.6; // grass margin beyond trail edge
  for (let c0 = 0; c0 < T.N - 1; c0 += CH) {
    const c1 = Math.min(T.N - 1, c0 + CH);
    const rows = c1 - c0 + 1, cols = LAT.length + 6;
    const pos = new Float32Array(rows * cols * 3), uv = new Float32Array(rows * cols * 2), at = new Float32Array(rows * cols * 3), col = new Float32Array(rows * cols * 3);
    for (let r = 0; r < rows; r++) {
      const i = c0 + r; const th = T.TH[i]; const rx = -Math.cos(th), rz = Math.sin(th); const tw = T.W[i] * 0.5;
      const lat = [-(tw + EXT), -(tw + 2.3), -(tw + 1.1), ...LAT.map(f => f * tw), tw + 1.1, tw + 2.3, tw + EXT];
      for (let c = 0; c < cols; c++) {
        const u = lat[c], k = r * cols + c;
        const x = T.X[i] + rx * u, z = T.Z[i] + rz * u;
        const y = heightAt(x, z) + (c === 0 || c === cols - 1 ? -0.35 : 0.02); // outer edge dives under the grass
        pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
        uv[k * 2] = u * 0.4; uv[k * 2 + 1] = i * 0.4;
        at[k * 3] = u; at[k * 3 + 1] = tw; at[k * 3 + 2] = i;
        const ao = aoAt(x, z); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = ao;
      }
    }
    const idx = []; for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1; idx.push(a, b, d, b, e, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aT', new THREE.BufferAttribute(at, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); meshes.push(m);
  }
  return meshes;
}
