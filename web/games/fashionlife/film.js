// Photographic look for the realistic women: how skin, hair and cloth answer to light, soft contact shade, and the light of the studio.
// Everything happens in the one material of the figure, so it costs no extra draw calls.
import * as THREE from 'three';
import { BONES } from '../archer/characters/rig.js';

// the shade is measured once, with the arms down: what only their closeness darkens must not travel with a raised arm
const ARM = BONES.map((b) => (/^(foreArm|hand|finger|thumb)/.test(b) ? 0.72 : /^upperArm/.test(b) ? 0.6 : 0));

/** Contact shade: the dressed figure is poured into a coarse grid once, and every point looks outwards to see how much of the sky her own body, hair and clothes cover. */
export function occlude(geo, knot) {
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3, ix = geo.index.array, S = 0.02, PAD = 9, lo = [9, 9, 9], hi = [-9, -9, -9];
  for (let i = 0; i < n * 3; i++) { const c = i % 3; if (P[i] < lo[c]) lo[c] = P[i]; if (P[i] > hi[c]) hi[c] = P[i]; }
  const D = lo.map((v, c) => Math.ceil((hi[c] - v) / S) + PAD * 2), [X, Y, Z] = D, V = X * Y * Z, O = lo.map((v) => v - PAD * S), solid = new Uint8Array(V), at = (x, y, z) => ((x - O[0]) / S | 0) + X * (((y - O[1]) / S | 0) + Y * ((z - O[2]) / S | 0));
  for (let k = 0; k < ix.length; k += 3) { const a = ix[k] * 3, b = ix[k + 1] * 3, c = ix[k + 2] * 3; solid[at(P[a], P[a + 1], P[a + 2])] = 1; solid[at((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3)] = 1; solid[at((P[a] + P[b]) / 2, (P[a + 1] + P[b + 1]) / 2, (P[a + 2] + P[b + 2]) / 2)] = 1; }
  const st = new Int32Array(V); let q = 1; st[0] = 0; solid[0] = 2; const dir = [1, -1, X, -X, X * Y, -X * Y];   // whatever the outside air cannot reach is inside
  while (q) { const v = st[--q], x = v % X; for (let e = 0; e < 6; e++) { const w = v + dir[e]; if (w < 0 || w >= V || solid[w] || (e === 0 && x === X - 1) || (e === 1 && x === 0)) continue; solid[w] = 2; st[q++] = w; } }
  let F = new Float32Array(V); for (let i = 0; i < V; i++) F[i] = solid[i] === 2 ? 0 : 1;
  const blur = (src, r) => { let a = src; for (const [s, L] of [[1, X], [X, Y], [X * Y, Z]]) { const b = new Float32Array(V), w = 1 / (2 * r + 1); for (let i = 0; i < V; i++) { if (((i / s) | 0) % L) continue; let t = 0; for (let k = 0; k <= r; k++) t += a[i + k * s]; for (let k = 0; k < L; k++) { b[i + k * s] = t * w; if (k + r + 1 < L) t += a[i + (k + r + 1) * s]; if (k - r >= 0) t -= a[i + (k - r) * s]; } } a = b; } return a; };
  const SI = geo.attributes.skinIndex?.array, SW = geo.attributes.skinWeight?.array, FX = geo.attributes.aFx?.array, skin = (i) => !FX || FX[i * 2] < 1.5;
  const f1 = blur(F, 1), f2 = blur(F, 3), f3 = blur(f2, 4), out = new Float32Array(n);
  const get = (f, x, y, z) => { x = (x - O[0]) / S - 0.5; y = (y - O[1]) / S - 0.5; z = (z - O[2]) / S - 0.5; const i = x | 0, j = y | 0, k = z | 0; if (x < 0 || y < 0 || z < 0 || i > X - 2 || j > Y - 2 || k > Z - 2) return 0; const u = x - i, v = y - j, w = z - k, b = i + X * (j + Y * k), m = (a, c, t) => a + (c - a) * t; return m(m(m(f[b], f[b + 1], u), m(f[b + X], f[b + X + 1], u), v), m(m(f[b + X * Y], f[b + X * Y + 1], u), m(f[b + X * Y + X], f[b + X * Y + X + 1], u), v), w); };
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2], s = (f, d) => get(f, x + a * d, y + b * d, z + c * d); out[i] = Math.max(0.04, (1 - 0.75 * s(f1, 0.045)) * (1 - 0.8 * s(f2, 0.09)) * (1 - 0.75 * s(f3, 0.17))); let arm = 0; if (SI) for (let e = 0; e < 4; e++) arm += SW[i * 4 + e] * ARM[SI[i * 4 + e]]; if (skin(i) && out[i] < arm) out[i] += (arm - out[i]) * 0.9; }
  const T = strands(geo, n, knot), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { A[i * 4] = T[i * 3]; A[i * 4 + 1] = T[i * 3 + 1]; A[i * 4 + 2] = T[i * 3 + 2]; A[i * 4 + 3] = out[i]; }
  geo.setAttribute('aAo', new THREE.BufferAttribute(A, 4)); return out;
}
/** Which way the hair runs at every point: along the picture's long side, evened out over the seams between locks. */
function strands(geo, n, knot) {
  const P = geo.attributes.position.array, U = geo.attributes.aUv.array, ix = geo.index.array, T = new Float32Array(n * 3), sum = new Map(), key = (i) => Math.round(P[i * 3] * 2e3) + ',' + Math.round(P[i * 3 + 1] * 2e3) + ',' + Math.round(P[i * 3 + 2] * 2e3), hair = (i) => U[i * 4 + 2] < -2.5 && U[i * 4 + 2] > -3.5;
  if (knot === 'fall') { for (let i = 0; i < n; i++) if (hair(i)) { const x = P[i * 3], z = P[i * 3 + 2] + 0.02, r = Math.hypot(x, z) || 1, k = 0.35 + 0.65 * Math.min(1, Math.max(0, (P[i * 3 + 1] - 1.95) / 0.2)), l = Math.hypot(k, 1); T[i * 3] = x / r * k / l; T[i * 3 + 1] = -1 / l; T[i * 3 + 2] = z / r * k / l; } return T; }   // hair cut from a solid figure falls from the parting: its picture is a patchwork and says nothing about direction
  let same = 0, all = 0; const down = (a, b, c) => (U[b * 4 + 1] - U[a * 4 + 1]) * (U[c * 4] - U[a * 4]) - (U[c * 4 + 1] - U[a * 4 + 1]) * (U[b * 4] - U[a * 4]);
  for (let k = 0; k < ix.length; k += 3) {   // do the locks run from root to tip the same way in the picture? Then that tells their direction, also on the crown, where they lie level
    const a = ix[k], b = ix[k + 1], c = ix[k + 2]; if (!hair(a)) continue; const u1 = U[b * 4] - U[a * 4], u2 = U[c * 4] - U[a * 4], t = [0, 1, 2].map((e) => (P[b * 3 + e] - P[a * 3 + e]) * u2 - (P[c * 3 + e] - P[a * 3 + e]) * u1), v = down(a, b, c); if (!v || Math.abs(t[1]) < 0.7 * Math.hypot(...t)) continue; all++; if (t[1] > 0 === v > 0) same++;
  } const byPic = all > 0 && same / all > 0.95 ? 1 : all > 0 && same / all < 0.05 ? -1 : 0; geo.userData.strand = +(same / all).toFixed(3);
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k], b = ix[k + 1], c = ix[k + 2]; if (!hair(a)) continue; const u1 = U[b * 4] - U[a * 4], u2 = U[c * 4] - U[a * 4], t = [0, 0, 0]; let l = 0; for (let e = 0; e < 3; e++) { t[e] = (P[b * 3 + e] - P[a * 3 + e]) * u2 - (P[c * 3 + e] - P[a * 3 + e]) * u1; l += t[e] * t[e]; } l = Math.sqrt(l); if (l < 1e-12) continue;
    const s = ((byPic ? down(a, b, c) * byPic : t[1]) > 0 ? -1 : 1) / l; for (const i of [a, b, c]) { const q = key(i), m = sum.get(q) ?? [0, 0, 0]; for (let e = 0; e < 3; e++) m[e] += t[e] * s; sum.set(q, m); }
  }
  if (knot) { const Q = geo.attributes.normal.array; for (let i = 0; i < n; i++) { if (!hair(i)) continue; const v = [0, 1, 2].map((e) => knot[e] - P[i * 3 + e]), q = [Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]], near = Math.hypot(...v) < 0.055, w = near ? [q[1] * 0.6 + q[2] * 0.8, -q[0] * 0.6, -q[0] * 0.8] : v, d = w[0] * q[0] + w[1] * q[1] + w[2] * q[2], z = w.map((a, e) => a - q[e] * d), l = Math.hypot(...z) || 1; for (let e = 0; e < 3; e++) T[i * 3 + e] = z[e] / l; } return T; }   // pinned hair runs to the knot
  for (let i = 0; i < n; i++) { if (!hair(i)) continue; const m = sum.get(key(i)); if (!m) continue; const l = Math.hypot(...m) || 1; for (let e = 0; e < 3; e++) T[i * 3 + e] = m[e] / l; } return T;
}

const PARS = `
float gSkin = 0., gHair = 0., gCloth = 0., gVar = 0.; vec3 gT = vec3(0., 1., 0.);
#if NUM_DIR_LIGHT_SHADOWS > 0
float softShadow(sampler2DShadow m, vec2 size, float k, float bias, float radius, vec4 c) {   // wide and even, like the shade of a window
  c.xyz /= c.w; c.z += bias; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.;
  float ph = interleavedGradientNoise(gl_FragCoord.xy) * PI2, r = radius * 2.2 / size.x, s = 0.; for (int i = 0; i < 12; i++) s += texture(m, vec3(c.xy + vogelDiskSample(i, 12, ph) * r, c.z)); return mix(1., s / 12., k);
}
#endif
vec3 bleed(float s) { return gSkin > .5 ? pow(vec3(s), vec3(.68, 1.04, 1.18)) : vec3(s); }   // light creeps under the skin into the edge of a shadow, red first
void RE_Direct_Real(const in IncidentLight dl, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gc, const in PhysicalMaterial mt, inout ReflectedLight rl) {
  float nl = dot(gn, dl.direction);
  if (gHair > .5) {   // strands: a sharp pale streak, a broad one in the colour of the hair, and light passing through from behind
    vec3 h = normalize(dl.direction + gv), t1 = normalize(gT + gn * (.10 + gVar)), t2 = normalize(gT - gn * (.12 - gVar)); float a = dot(t1, h), b = dot(t2, h), at = smoothstep(-.25, .5, nl);
    float s1 = pow(max(0., 1. - a * a), 90.), s2 = pow(max(0., 1. - b * b), 14.), w = clamp((nl + .5) / 1.5, 0., 1.); vec3 hc = mt.diffuseColor;
    rl.directDiffuse += dl.color * hc * RECIPROCAL_PI * w * w * .62; rl.directSpecular += dl.color * at * (vec3(.016, .0145, .013) * s1 + hc * .75 * s2) * mix(.35, 1., vAo);
    rl.directSpecular += dl.color * sqrt(hc) * .10 * pow(max(0., dot(-gv, dl.direction)), 5.);
  } else if (gSkin > .5) {
    vec3 w = vec3(.36, .13, .06), k = pow(clamp((vec3(nl) + w) / (1. + w), 0., 1.), 1. + w); rl.directDiffuse += k * dl.color * BRDF_Lambert(mt.diffuseColor);
    PhysicalMaterial m2 = mt; float s = clamp(nl, 0., 1.); m2.roughness = min(1., mt.roughness * 1.15); vec3 sp = BRDF_GGX(dl.direction, gv, gn, m2) * .7; m2.roughness = max(.2, mt.roughness * .62); sp += BRDF_GGX(dl.direction, gv, gn, m2) * .22; rl.directSpecular += s * dl.color * sp;
  } else RE_Direct_Physical(dl, gp, gn, gv, gc, mt, rl);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Real
`;
const SURFACE = `
gSkin = skinK; gHair = vUv4.z < -2.5 && vUv4.z > -3.5 ? 1. : 0.;
if (gHair > .5) { gT = normalize(vStrand - normal * dot(vStrand, normal) + 1e-5); gVar = (n3(vec3(vUv4.x * 300., vUv4.y * 5., 2.)) - .5) * .42; }
`;
/** Height of folds, weave and pores in metres, before the bump step. */
const RELIEF = `
if (skinK > .5) { float nr = clamp(1.5 - px * 420., 0., 1.); bmpH = skL * (.0002 + .0003 * uDeep) + (n3(vBind * 900.) + .6 * n3(vBind * 1700.)) * .000028 * nr; bmpK = 1.; }
else if (vUv4.z > -.5 && (kd <= 10 || kd > 20) && vPbr.x > .42 && vPbr.y < .3) {
  float nr = clamp(1.4 - px * 900., 0., 1.), wv = sin(fb.x * 1700. + fb.z * 900.) * sin(fb.y * 1700.), warp = n3(fb * 7.) * 1.6; vec3 q = vec3(fb.x * 9. + warp, fb.y * 24. + sqrt(fb.x * fb.x + .004) * 13. + warp * 2., fb.z * 9.);
  float t1 = n3(q) * 2. - 1., t2 = n3(q * 2.1 + 5.) * 2. - 1., r1 = 1. - sqrt(t1 * t1 + .03), r2 = 1. - sqrt(t2 * t2 + .03), chest = smoothstep(1.36, 1.44, fb.y) * smoothstep(1.86, 1.76, fb.y) * smoothstep(-.02, .05, fb.z) * smoothstep(.27, .22, abs(fb.x)), fold = (1. - .97 * chest) * (r1 * r1 * .7 + r2 * r2 * .3); gCloth = 1.;
  bmpH = fold * .0055 + wv * .00012 * nr + gLum * .0012; bmpK = 1.; diffuseColor.rgb *= (.93 + .1 * fold) * (1. + .07 * wv * nr) * (.96 + .08 * n3(fb * 340.));
}
if (vUv4.z < -2.5 && vUv4.z > -3.5) { bmpH = skL * .0004; bmpK = 1.; float yl = smoothstep(uEye.y + .12, uEye.y - .34, vBind.y), sv = n3(vec3(vUv4.x * 90., vUv4.y * 2., 5.)); float gy = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(vec3(gy), diffuseColor.rgb, .82) * mix(.6, 1.55, yl) * mix(.78, 1.28, sv); }   /* darker at the root, lighter at the ends, no two locks alike */
`;
const SHADE = `
{ float ao = clamp(vAo, 0., 1.); vec3 ac = gSkin > .5 ? pow(vec3(ao), vec3(.8, 1.12, 1.2)) : vec3(ao); reflectedLight.indirectDiffuse *= ac; reflectedLight.directDiffuse *= mix(vec3(1.), ac, .38); reflectedLight.directSpecular *= mix(1., ao, .6) * (gSkin > .5 ? smoothstep(.12, .45, skL) : 1.);
  reflectedLight.indirectSpecular *= ao * ao * (vUv4.z < -3.5 ? 0. : gHair > .5 ? .12 : gSkin > .5 ? .62 : gCloth > .5 ? .4 : 1.); }
`;
/** Give the material of a finished figure this light. Runs after pictures(). */
export function film(g, knot) {
  occlude(g.mesh.geometry, knot); const m = g.mesh.material, base = m.onBeforeCompile, k = m.customProgramCacheKey(), C = THREE.ShaderChunk;
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aAo; varying float vAo; varying vec3 vStrand;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = aAo.w; vec4 sT = vec4(aAo.xyz, 0.);\n#ifdef USE_SKINNING\nsT = skinMatrix * sT;\n#endif\nvStrand = (modelViewMatrix * vec4(sT.xyz, 0.)).xyz;');
    const lit = C.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \]([^;]*?)\) : 1\.0;/, 'directLight.color *= bleed((directLight.visible && receiveShadow) ? softShadow(directionalShadowMap[ i ]$1) : 1.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo; varying vec3 vStrand; float gLum = 0.;').replace('#include <shadowmap_pars_fragment>', C.shadowmap_pars_fragment + PARS).replace('#include <lights_fragment_begin>', lit).replace('#include <aomap_fragment>', SHADE)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n/*SURF*/').replace('float l = pow(dot(r, vec3(.3, .6, .1)), .75);', 'float l = pow(dot(r, vec3(.3, .6, .1)), .75); gLum = clamp(l, 0., 1.6);').replace(/if \(skinK > \.5\) \{ bmpH = skL;[^}]*\}/, RELIEF)
      .replace('outgoingLight += uRim * fr * uRimAmt * (1. - hr) * mix(1., .35, skinK);', 'outgoingLight += uRim * fr * uRimAmt * (1. - hr) * (1. - skinK) * mix(1., .12, gCloth) * vAo;').replace('vec3(.09, .025, .012) * (1. - .5 * nv)', 'vec3(.05, .014, .007) * vAo');
    s.fragmentShader = s.fragmentShader.replace('vec3 ir = pow(uIris, vec3(1.12)) * .85', 'vec3 ir = mix(vec3(dot(uIris, vec3(.33))), uIris, .72) * .5').replace('vec3 w = vec3(.66, .62, .6)', 'vec3 w = vec3(.5, .46, .44)').replace('vec3 lc = uLip *', 'vec3 lc = uLip * .8 *').replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, 'outgoingLight = max(vec3(0.), mix(vec3(dot(outgoingLight, vec3(.2126, .7152, .0722))), outgoingLight, 1.06));\n#include <opaque_fragment>');
    const FALL = 'abs(atan(vBind.x, vBind.z + .02)) + .25 * n3(vBind * 14.)'; if (knot === 'fall') s.fragmentShader = s.fragmentShader.replace(RELIEF, RELIEF.replace(/sv = n3\(vec3\([^)]*\)\)/, `sf = ${FALL}, sv = .6 * n3(vec3(sf * 13., vBind.y * 2.4, 5.)) + .4 * n3(vec3(sf * 70., vBind.y * 3., 8.))`)); else if (knot) s.fragmentShader = s.fragmentShader.replace(RELIEF, RELIEF.replace(/sv = n3\(vec3\([^)]*\)\)/, 'sv = n3(vBind * vec3(60., 60., 14.))').replace('uEye.y + .12, uEye.y - .34', '3., 2.3').replace('mix(.6, 1.55, yl)', '1.1'));
    s.fragmentShader = s.fragmentShader.replace(/#include <lights_physical_fragment>/, (knot === 'fall' ? SURFACE.replace(/gVar = [^;]*;/, `float sf = ${FALL}; gVar = (.5 * n3(vec3(sf * 42., vBind.y * 6., 2.)) + .5 * n3(vec3(sf * 150., vBind.y * 7., 4.)) - .5) * .5;`) : knot ? SURFACE.replace(/gVar = [^;]*;/, 'gVar = (skL - 1.) * .12;') : SURFACE) + '#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey = () => k + (knot === 'fall' ? '-fall' : knot ? '-pin' : '') + '-film7'; m.needsUpdate = true;
}

/** A dim warm room with one big window: skin needs light that comes from somewhere. */
export function windowRoom() {
  const s = new THREE.Scene(), box = (w, h, d, x, y, z, c, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(12, 7, 12, 0, 2, 0, 0x6e5c4e, 0.55); box(0.1, 3.4, 4.6, -5.6, 2.6, 1.6, 0xfff0dc, 11); box(3, 0.1, 3, 1.4, 5.3, 1.5, 0xffe2c0, 5); box(0.1, 2.6, 1.6, 5.6, 2.2, -2.4, 0xd8e4ff, 3.5); box(12, 0.1, 12, 0, -1.4, 0, 0x8a6a50, 0.55);
  return s;
}
