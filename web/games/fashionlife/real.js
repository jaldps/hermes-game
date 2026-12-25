// The realistic women: one natural adult body (MakeHuman, CC0), eleven faces (three of them taken from finished characters, see CREDITS.md), sliders for face and figure, photographic skin, real hair.
// Data made by tools/body/Real.java and Skins.java. They use the same mesh as Bowbrawl's heroines, so clothes, poses and sliders are shared.
import * as THREE from 'three';
import { CHARACTERS } from '../archer/characters/index.js';
import { registerBody, scalp } from '../archer/characters/realbody.js';
import { registerShape } from '../archer/characters/shape.js';
import { BONES } from '../archer/characters/rig.js';
import { unpack } from './unpack.js';

const at = (f) => new URL('./real/' + f, import.meta.url), json = async (f) => (await fetch(at(f))).json(), [R, HAIRS, AVG, buf] = await Promise.all([json('real.json'), json('head.json'), json('skins.json'), unpack(at('real.bin'))]);
const { n: N, m: M, t: T } = R, K = 2.6 / 32000, P0 = Float32Array.from(new Int16Array(buf, 0, N * 3), (v) => v * K); let o = N * 6; const FROM = new Uint16Array(buf, o, M); o += M * 2; const UV = new Int16Array(buf, o, M * 2); o += M * 4; const IDX = new Uint16Array(buf, o, T * 3); o += T * 6; const M0 = o;
const memo = {}, morph = (k) => (memo[k] ??= (() => { const e = R.morphs[k], i = new Uint16Array(buf.slice(M0 + e.at, M0 + e.at + e.n * 2)), d = new Int16Array(buf.slice(M0 + e.at + e.n * 2, M0 + e.at + e.n * 8)), out = new Float32Array(N * 3); for (let q = 0; q < e.n; q++) for (let c = 0; c < 3; c++) out[i[q] * 3 + c] = d[q * 3 + c] * 1e-5; return out; })());

export const FACES = [['natural', 'Sofia'], ['joy', 'Joy'], ['hana', 'Hana'], ['european', 'European'], ['nordic', 'Nordic'], ['latina', 'Latina'], ['afro', 'Afro'], ['asian', 'Asian'], ['arab', 'Arab'], ['indian', 'Indian'], ['bimbo', 'Bimbo']];
export const SKINS = [['natural', 'Sofia'], ['joy', 'Joy'], ['hana', 'Hana'], ['fair', 'Fair'], ['light', 'Light'], ['freckles', 'Freckles'], ['asian', 'Ivory'], ['olive', 'Olive'], ['bronze', 'Bronze'], ['brown', 'Brown'], ['deep', 'Deep']];
export const MANES = [['bun', 'Low bun'], ['mane_joy', 'Straight bob'], ['mane_hana', 'Long with fringe'], ['adrienne', 'Side sweep'], ['hazel', 'Loose waves'], ['daisy', 'Half up'], ['ashley', 'Soft curl'], ['katherine', 'Long bangs'], ['keylth', 'Sleek long'], ['wavybob', 'Wavy bob'], ['bobbangs', 'Bob with bangs'], ['buns', 'Space buns'], ['rows', 'Braided rows'], ['ponytail', 'Ponytail'], ['braid', 'Long braid'], ['updo', 'Vintage updo']];
export const BROWS = [['none', 'Her own'], ['brow_soft', 'Soft brows'], ['brow_arch', 'Arched'], ['brow_straight', 'Straight'], ['brow_feather', 'Feathered'], ['brow_thin', 'Thin']], LASHES = [['lash_soft', 'Natural lashes'], ['lash_full', 'Full lashes']];
export const HAIR_TONES = [0x14100f, 0x2a1710, 0x4a2c1c, 0x54301f, 0x7a4a2a, 0x9a4a24, 0xb8884a, 0xd8b878, 0xf0dca0, 0xb0b2b8];
/** Face sliders: key, label, lowest, highest. */
export const FEATURES = [['lips', 'Lips: natural to overfilled', -0.4, 1.3], ['mouth', 'Mouth width', -1, 1], ['eyes', 'Eye size', -0.8, 0.8], ['slant', 'Eye tilt', -0.8, 1], ['nose', 'Nose width', -0.8, 1], ['cheeks', 'Cheekbones', -0.8, 1], ['jaw', 'Jaw', -0.8, 1]];
export const FIGURE = [['bust', 'Bust'], ['waist', 'Waist (narrower)'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['arms', 'Arms'], ['thighs', 'Thighs'], ['calves', 'Calves']];

const who = (id, name, title, face, skin, hair, eyes, lips, mane, brow, feat, figure) => ({ id, name, title, look: { face, skin, tone: 1, mane, hair, iris: eyes, lipC: lips, lipK: 0.55, brow, lash: 'lash_soft', ...feat }, figure });
export const WOMEN = [
  who('sofia', 'Sofia', 'The quiet one', 'natural', 'natural', 0x4a3020, 0x4a3524, 0xa04c48, 'bun', 'none', { lipK: 0.3 }, { bust: 0.45, hips: 0.45, waist: 0.5 }),
  who('joy', 'Joy', 'Sharp lines', 'joy', 'joy', 0x54301f, 0x70806e, 0xb0544c, 'mane_joy', 'none', { lipK: 0.12 }, { bust: 0.4, hips: 0.4, waist: 0.5 }),
  who('hana', 'Hana', 'Front row', 'hana', 'hana', 0x4a3626, 0x3f8a96, 0xb8403c, 'mane_hana', 'none', { lipK: 0.12 }, { bust: 0.5, hips: 0.5, waist: 0.55, glutes: 0.45 }),
  who('elena', 'Elena', 'Gallery muse', 'european', 'light', 0x4a2c1c, 0x6a8a6a, 0xb04a50, 'hazel', 'brow_soft', { lips: 0.1 }, {}),
  who('astrid_r', 'Freya', 'Northern light', 'nordic', 'fair', 0xd8b878, 0x5a8fc0, 0xc06468, 'keylth', 'brow_soft', {}, { bust: 0.35, hips: 0.35 }),
  who('camila', 'Camila', 'Heat of the city', 'latina', 'olive', 0x2a1710, 0x5a3318, 0xa83a40, 'ashley', 'brow_arch', { lips: 0.3 }, { bust: 0.5, hips: 0.5, glutes: 0.65, thighs: 0.4, waist: 0.6 }),
  who('zuri', 'Zuri', 'Sculptor of shapes', 'afro', 'deep', 0x17100d, 0x3a2010, 0x7a2a34, 'rows', 'brow_arch', {}, { hips: 0.6, glutes: 0.8, thighs: 0.5, waist: 0.6 }),
  who('mei', 'Mei', 'Minimalist', 'asian', 'asian', 0x14100f, 0x3a2214, 0xc04a58, 'bobbangs', 'brow_soft', {}, { bust: 0.25, hips: 0.2 }),
  who('layla', 'Layla', 'Night bazaar', 'arab', 'bronze', 0x1c120e, 0x7a5a2a, 0x9a3440, 'adrienne', 'brow_arch', { lips: 0.25 }, { bust: 0.55, hips: 0.55, waist: 0.6 }),
  who('priya', 'Priya', 'Colour theorist', 'indian', 'brown', 0x120c0a, 0x3a2012, 0x8a2c3c, 'braid', 'brow_arch', { lips: 0.1 }, { bust: 0.45, hips: 0.5 }),
  who('lexi', 'Lexi', 'Bubblegum icon', 'bimbo', 'fair', 0xf0dca0, 0x4aa0e0, 0xe84a88, 'daisy', 'brow_soft', { lips: 1, lipK: 0.8, lash: 'lash_full' }, { bust: 1.15, waist: 1, hips: 0.8, glutes: 0.95, thighs: 0.6, calves: 0.4 }),
];
const byId = new Map(WOMEN.map((w) => [w.id, w])), texs = new Map(), heads = new Map(), state = new Map(), BI = Object.fromEntries(BONES.map((b, i) => [b, i])), base = CHARACTERS.find((c) => c.id === 'sahra').body;
/** Where pinned hair is gathered, if she wears it that way. */
export const knotOf = (id) => (state.get(id)?.look.mane === 'bun' ? [0, 2.146, -0.074] : null);
export const isReal = (id) => byId.has(id); export const WOMAN = (id) => byId.get(id);
/** Everything the player can change about her, on top of who she is. */
export const looksOf = (id, own) => { const l = { ...byId.get(id).look, ...(own ?? {}) }; if (!MANES.some(([k]) => k === l.mane)) l.mane = byId.get(id).look.mane; return l; };

const pic = (f, srgb) => { if (!texs.has(f)) texs.set(f, new THREE.TextureLoader().loadAsync(at(f).href).then((t) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; texs.set(f, t); return t; })); return texs.get(f); };
const headPart = (id) => { if (!heads.has(id)) heads.set(id, unpack(at(id + '.bin')).then((b) => { const [n, t] = new Uint32Array(b, 0, 2); let q = 8; const pos = new Int16Array(b, q, n * 3); q += n * 6; const uv = new Int16Array(b, q, n * 2); q += n * 4; const ref = new Uint16Array(b, q, n * 3); q += n * 6; const w = new Int16Array(b, q, n * 3); q += n * 6; const h = { n, t, pos, uv, ref, w, idx: new Uint16Array(b, q, t * 3) }; heads.set(id, h); return h; })); return heads.get(id); };

function addHead(ctx, id, hex, kind, o = {}) {
  const h = heads.get(id), { n } = h, J = ctx.real.J, dv = state.get(ctx.def.id).delta, pos = new Float32Array(n * 3), si = [], sw = []; for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { let s = 0; if (kind !== -3) for (let e = 0; e < 3; e++) { const r = h.ref[i * 3 + e]; if (r < N) s += dv[r * 3 + c] * h.w[i * 3 + e] * 1e-4; } pos[i * 3 + c] = h.pos[i * 3 + c] * K + s; } const y = pos[i * 3 + 1], t = Math.min(1, Math.max(0, (J.neck[1] + 0.09 - y) / 0.16)); si.push(BI.head, BI.chest, 0, 0); sw.push(1 - t, t, 0, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(h.idx, 1)); g.computeVertexNormals(); const nor = g.attributes.normal.array, two = kind !== -4 && h.t < 24500, idx = Array.from(h.idx);
  if (kind === -3) {   // locks are flat cards: smooth over the picture's seams and lean on the round of the head, both faces alike
    const m = new Map(), c = [0, J.eyeL[1] + 0.03, J.eyeL[2] - 0.12]; for (let i = 0; i < n; i++) { const k = h.pos[i * 3] + ',' + h.pos[i * 3 + 1] + ',' + h.pos[i * 3 + 2], a = m.get(k) ?? [0, 0, 0]; for (let e = 0; e < 3; e++) a[e] += nor[i * 3 + e]; m.set(k, a); }
    for (let i = 0; i < n; i++) { const a = m.get(h.pos[i * 3] + ',' + h.pos[i * 3 + 1] + ',' + h.pos[i * 3 + 2]), x = pos[i * 3], y = Math.max(0, pos[i * 3 + 1] - c[1]), z = pos[i * 3 + 2] - c[2], l = Math.hypot(...a) || 1, q = Math.hypot(x, y, z) || 1, s = (a[0] * x + a[1] * y + a[2] * z < 0 ? -1 : 1) * 0.5 / l, v = [a[0] * s + x / q * 0.6, a[1] * s + y / q * 0.6, a[2] * s + z / q * 0.6], w = Math.hypot(...v) || 1; for (let e = 0; e < 3; e++) nor[i * 3 + e] = v[e] / w; }
  }
  if (two) for (let k = 0; k < h.idx.length; k += 3) idx.push(n + h.idx[k], n + h.idx[k + 2], n + h.idx[k + 1]); const twice = (a, s = 1) => (two ? [...a, ...Array.from(a, (v) => v * s)] : Array.from(a));
  const p = ctx.rig.addSkinned({ pos: twice(pos), nor: twice(nor, kind === -3 ? 1 : -1), idx, si: twice(si), sw: twice(sw) }, kind === -3 ? new THREE.Color(hex).convertLinearToSRGB().getHex() : hex, { outline: 0, ...o }); p.userData.face = { kind, uv: h.uv, n }; return p;
}
function skin(ctx) {
  const { real: B, rig, covered } = ctx, s = state.get(ctx.def.id), pos = new Float32Array(M * 3), nor = new Float32Array(M * 3), si = new Uint8Array(M * 4), sw = new Float32Array(M * 4), fx = new Float32Array(M * 2), idx = [], src = [];
  for (let i = 0; i < M; i++) { const v = FROM[i]; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = B.P[v * 3 + c]; nor[i * 3 + c] = B.N[v * 3 + c]; } for (let c = 0; c < 4; c++) { si[i * 4 + c] = B.SI[v * 4 + c]; sw[i * 4 + c] = B.SW[v * 4 + c] / 255; } fx[i * 2] = scalp.KIND[v]; fx[i * 2 + 1] = scalp.LIP[v] / 255; src.push([[v, 1]]); }
  for (let t = 0; t < IDX.length; t += 3) { const a = FROM[IDX[t]], b = FROM[IDX[t + 1]], c = FROM[IDX[t + 2]]; if (scalp.KIND[a] === 3 || (covered[a] && covered[b] && covered[c])) continue; idx.push(IDX[t], IDX[t + 1], IDX[t + 2]); }
  if (s.look.mane === 'mane_joy') for (let i = 0; i < M; i++) { const x = pos[i * 3], a = Math.abs(x); if (a > 0.076 && pos[i * 3 + 1] > 1.96) pos[i * 3] = Math.sign(x) * (0.076 + (a - 0.076) * 0.2); }   /* the bob hangs straight down over her ears */
  if (s.look.mane === 'bun') { const under = (i) => { const v = FROM[i] * 3, x = Math.abs(P0[v]), y = P0[v + 1], z = P0[v + 2]; return y > 2.0 && y - 1.25 * (z - 0.055) > (z > 0.03 ? 2.05 : 2.026) && !(x > 0.083 && z < 0.056 && z > 0.004 && y < 2.05); }; for (let t = idx.length - 3; t >= 0; t -= 3) if (under(idx[t]) && under(idx[t + 1]) && under(idx[t + 2])) idx.splice(t, 3); }   /* pinned hair lies closer than her scalp */
  const g = rig.addSkinned({ pos, nor, idx, si, sw, src }, 0xffffff, { rough: 0.5, fx, outline: 0 }), a = AVG[s.look.skin], c = new THREE.Color().setRGB(...a, THREE.SRGBColorSpace), C = g.attributes.color.array; for (let i = 0; i < M; i++) { C[i * 3] = Math.min(1, c.r * s.look.tone); C[i * 3 + 1] = Math.min(1, c.g * s.look.tone); C[i * 3 + 2] = Math.min(1, c.b * s.look.tone); }
  g.userData.face = { kind: -2, uv: UV, n: M };
}
function mane(ctx) { const l = state.get(ctx.def.id).look; addHead(ctx, l.mane, l.hair, -3, { rough: 0.5 }); if (l.brow !== 'none') addHead(ctx, l.brow, new THREE.Color(l.hair).lerp(new THREE.Color(0x120c08), 0.82).getHex(), -4, { rough: 0.8 }); addHead(ctx, l.lash ?? 'lash_soft', 0x0a0706, -5, { rough: 0.7 }); }

/** Load what she needs and shape her head. Call before building her. */
export async function cast(id, own) {
  const l = looksOf(id, own), high = l.face === 'natural' && l.mane !== 'bun' || (l.face === 'joy' || l.face === 'hana') && l.mane !== 'mane_' + l.face, key = JSON.stringify([l.face, high, FEATURES.map((f) => l[f[0]] ?? 0)]); await Promise.all([pic(`skin_${l.skin}.jpg`, true), pic(`${l.mane}.jpg`), headPart(l.mane), l.brow === 'none' ? 0 : headPart(l.brow), headPart(l.lash ?? 'lash_soft'), l.brow === 'none' ? 0 : pic(`${l.brow}.jpg`), pic(`${l.lash ?? 'lash_soft'}.jpg`)]);
  let s = state.get(id); if (!s) { s = {}; state.set(id, s); const def = { id, name: byId.get(id).name, naturalArms: true, title: byId.get(id).title, gender: 'f', price: 0, blurb: '', stats: {}, outfits: [], bow: {}, body: base, face: {}, skin, mane, real: true }; s.def = def; CHARACTERS.push(def); }
  if (s.key !== key) {
    const P = P0.slice(), d = new Float32Array(N * 3), eye = [0, 0, 0]; for (const [k, v] of [['f_' + l.face, 1], ...FEATURES.map((f) => [f[0], l[f[0]] ?? 0])]) { if (!v) continue; const m = morph(k); for (let i = 0; i < d.length; i++) d[i] += m[i] * v; for (let c = 0; c < 3; c++) eye[c] += R.morphs[k].eye[c] * v; } if (high) for (let i = 0; i < N; i++) { const t = Math.min(1, Math.max(0, (P0[i * 3 + 1] - 2.085) / 0.05)), f = 1 - t * t * (3 - 2 * t); if (f < 1) for (let c = 0; c < 3; c++) d[i * 3 + c] *= f; }   /* under other hair her forehead ends where that hair begins */ for (let i = 0; i < d.length; i++) P[i] += d[i];
    const J = structuredClone(R.J); J.eyeL = J.eyeL.map((v, c) => v + eye[c]); J.eyeR = [-J.eyeL[0], J.eyeL[1], J.eyeL[2]]; registerBody(id, P, J, R.heel); s.delta = d; s.key = key;
    s.steps ??= Object.fromEntries(FIGURE.map(([k]) => [k, morph(k + '+').map((v) => v / (1.1 - R.own[k]))])); registerShape(id, { ...R.own }, s.steps);
  }
  s.look = l; s.def.palette = { skin: new THREE.Color().setRGB(...AVG[l.skin], THREE.SRGBColorSpace).getHex(), hair: l.hair, hair2: l.hair, eyes: l.iris, lips: l.lipC, brow: l.hair, shadow: 0x3a2420 }; s.def.figure = { ...R.own, ...byId.get(id).figure };
}
export const figureOf = (id) => ({ ...R.own, ...byId.get(id).figure });
/** Pictures and values her material needs. */
export const paint = (id) => { const s = state.get(id); if (!s) return null; const a = new THREE.Color().setRGB(...AVG[s.look.skin], THREE.SRGBColorSpace); return { deep: Math.min(1, Math.max(0, (a.r * 0.3 + a.g * 0.6 + a.b * 0.1 - 0.03) / 0.25)), skin: texs.get(`skin_${s.look.skin}.jpg`), hair: texs.get(`${s.look.mane}.jpg`), brow: texs.get(`${s.look.brow}.jpg`) ?? texs.get(`${s.look.lash ?? 'lash_soft'}.jpg`), lash: texs.get(`${s.look.lash ?? 'lash_soft'}.jpg`), avg: new THREE.Vector3(a.r, a.g, a.b), lipK: s.look.lipK }; };
export const REAL_GLSL = `if (kd == 1) {
  skinK = 1.; vec3 sk = texture2D(uSkin, vUv4.xy).rgb; vec3 tone = diffuseColor.rgb; diffuseColor.rgb *= sk / uSkinAvg; skL = dot(sk / uSkinAvg, vec3(.3, .6, .1)); vec2 e = vec2(abs(vBind.x) - uEye.x, vBind.y - uEye.y); float face = smoothstep(uEye.z - .05, uEye.z - .02, vBind.z);
  float lp = smoothstep(.22, .6, vFx.y) * face; vec3 lc = uLip * (.35 + .75 * clamp(skL * 1.25, .3, 1.5)); diffuseColor.rgb = mix(diffuseColor.rgb, lc, lp * uLipK); fxR = -.22 * lp;
  float lid = smoothstep(.030, .012, length((e - vec2(.002, .008)) / vec2(1.3, .75))) * smoothstep(-.002, .004, e.y); diffuseColor.rgb *= mix(vec3(1.), vec3(.6, .5, .5), lid * face * .55);
  float ck = exp(-dot((e - vec2(.016, -.04)) / vec2(.022, .016), (e - vec2(.016, -.04)) / vec2(.022, .016))); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, .8, .78), ck * face * .4);
  fxR += .06 * (n3(vBind * 420.) - .5) - .05 * face * uDeep + .1 * (1. - uDeep);
} else if (kd == 2) {
  vec3 c = vec3(vBind.x > 0. ? uEye.x : -uEye.x, uEye.yz), d = normalize(vBind - c); float a = acos(clamp(d.z, -1., 1.)), th = atan(d.y, d.x);
  a *= .86; float fib = n3(vec3(th * 14., a * 5., 1.)) * .6 + n3(vec3(th * 34., a * 9., 3.)) * .4; vec3 ir = pow(uIris, vec3(1.12)) * .85 * (.45 + .9 * fib) * mix(1.35, .8, smoothstep(-.4, .4, d.y)); ir = mix(ir * vec3(1.25, 1.1, .8), ir, smoothstep(.2, .34, a)); ir *= mix(1., .28, smoothstep(.44, .54, a)); ir *= smoothstep(.17, .2, a);
  vec3 w = vec3(.66, .62, .6) * (1. - .35 * smoothstep(.5, 1.1, a)); w = mix(w, vec3(.7, .42, .38), .35 * smoothstep(.75, 1.25, a) * n3(vec3(th * 20., a * 20., 7.)));
  diffuseColor.rgb = mix(ir, w, smoothstep(.52, .57, a)) * mix(1., .4, smoothstep(.22, .6, d.y)); fxE = smoothstep(.1, .06, length(d.xy - vec2(.14, .2))) * .7; fxR = -.4;
} else if (vUv4.z < -2.5) {
  vec4 h = vUv4.z < -4.5 ? texture2D(uLash, vUv4.xy) : vUv4.z < -3.5 ? texture2D(uBrowT, vUv4.xy) : texture2D(uHair, vUv4.xy); bool mn = vUv4.z > -3.5; float al = h.g; if (mn) al = clamp((al - .42) / max(fwidth(al), .02) + .5, 0., 1.); if (al < .06) discard; diffuseColor.a = al; float s = mn ? h.r * 2. : 1.; diffuseColor.rgb *= clamp(.25 + .8 * s * s, .1, 2.2) * mix(.72, 1.05, smoothstep(uEye.y + .16, uEye.y - .1, vBind.y)); skL = s; fxR = .16 * (1. - s);
} else `;
