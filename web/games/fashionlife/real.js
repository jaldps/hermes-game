// The realistic women: one natural adult body (MakeHuman, CC0), eleven faces (three of them taken from finished characters, see CREDITS.md), sliders for face and figure, photographic skin, real hair.
// Data made by tools/body/Real.java and Skins.java. They use the same mesh as Bowbrawl's heroines, so clothes, poses and sliders are shared.
import * as THREE from 'three';
import { CHARACTERS } from '../archer/characters/index.js';
import { registerBody, scalp, bodyOf } from '../archer/characters/realbody.js';
import { registerShape, moreSliders } from '../archer/characters/shape.js';
import { BONES } from '../archer/characters/rig.js';
import { unpack } from './unpack.js';
import { bustOf } from './bust.js';
let bust = null;

const at = (f) => new URL('./real/' + f, import.meta.url), json = async (f) => (await fetch(at(f))).json(), [R, HAIRS, AVG, buf] = await Promise.all([json('real.json'), json('head.json'), json('skins.json'), unpack(at('real.bin'))]);
R.own.legs ??= 0; R.own.drop ??= 0;   // a step of our own, see legStep
const { n: N, m: M, t: T } = R, K = 2.6 / 32000, P0 = Float32Array.from(new Int16Array(buf, 0, N * 3), (v) => v * K), BODY = P0; let o = N * 6; const FROM = new Uint16Array(buf, o, M); o += M * 2; const UV = new Int16Array(buf, o, M * 2); o += M * 4; const IDX = new Uint16Array(buf, o, T * 3); o += T * 6; const M0 = o;
/** Fuller legs: round their own middle line from the hip to under the knee. The thigh slider only rounds the top of them. */
function legStep(P0 = BODY, J = R.J) {
  const d = new Float32Array(N * 3), hip = J.thighL[1], kn = J.shinL[1], an = J.footL[1], n = 28, y1 = hip + 0.02, h = (y1 - an) / n, on = (i) => scalp.KIND[i] === 1 && scalp.armW[i] < 0.05, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mid = [1, -1].map((s) => { const l = Array.from({ length: n + 1 }, () => [9, -9, 9, -9]); for (let i = 0; i < N; i++) if (on(i) && P0[i * 3] * s > 0) { const k = Math.round((P0[i * 3 + 1] - an) / h), x = P0[i * 3], z = P0[i * 3 + 2]; if (k >= 0 && k <= n) { const q = l[k]; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], z); q[3] = Math.max(q[3], z); } } const c = l.map((q) => (q[1] > q[0] ? [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2] : null)); for (let k = 1; k <= n; k++) c[k] ??= c[k - 1]; for (let k = n; k--;) c[k] ??= c[k + 1]; return c; });
  for (let i = 0; i < N; i++) { const q = i * 3, x = P0[q], y = P0[q + 1]; if (!on(i) || y < an || y > hip + 0.1) continue; const s = x > 0 ? 1 : -1, t = Math.min(n - 0.001, (y - an) / h), k = Math.floor(t), u = t - k, c = mid[s > 0 ? 0 : 1], cx = c[k][0] * (1 - u) + c[k + 1][0] * u, cz = c[k][1] * (1 - u) + c[k + 1][1] * u;
    const w = 0.42 * (0.42 * ss(an + 0.06, an + 0.3, y) + 0.58 * ss(kn - 0.08, kn + 0.22, y)) * (1 - ss(hip - 0.17, hip + 0.03, y)); let dx = (x - cx) * w; if (dx * s < 0) dx *= ss(0.004, 0.05, x * s); d[q] = dx; const dz = P0[q + 2] - cz; d[q + 2] = dz * w * (dz > 0 ? 1 - 0.55 * ss(hip - 0.4, hip, y) : 1); }
  return d;
}
/** However wide the hips are, seen from the front they stay one curve: out from the waist to the widest point and in again to the knee. */
function roundHips(out, P, shape) {
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, amount = Math.max(ss(1, 1.3, shape.hips ?? 0), ss(0, 0.5, shape.legs ?? 0)); if (!amount) return;
  const J = R.J, y0 = J.shinL[1] + 0.02, yp = J.thighL[1] - 0.06, y1 = J.spine[1] + 0.12, n = 40, h = (y1 - y0) / n, on = (i) => scalp.KIND[i] === 1 && scalp.armW[i] < 0.05;
  for (const s of [1, -1]) {
    const E = new Float32Array(n + 1).fill(-1); for (let i = 0; i < N; i++) if (on(i)) { const k = Math.round((P[i * 3 + 1] - y0) / h); if (k >= 0 && k <= n) E[k] = Math.max(E[k], (P[i * 3] + out[i * 3]) * s); } for (let k = 1; k <= n; k++) if (E[k] < 0) E[k] = E[k - 1];
    for (let r = 0; r < 2; r++) for (let k = 1; k < n; k++) E[k] = (E[k - 1] + 2 * E[k] + E[k + 1]) / 4;
    const kp = Math.round((yp - y0) / h); let top = 0; for (let k = kp - 3; k <= kp + 7; k++) top = Math.max(top, E[k]);
    const to = E.map((e, k) => { const y = y0 + k * h, t = y > yp ? E[n] + (top - E[n]) * (1 - ss(0, 1, ((y - yp) / (y1 - yp)) ** 0.95)) : E[0] + (top - E[0]) * (1 - ss(0, 1, ((yp - y) / (yp - y0)) ** 0.88)); return (t - e) * amount; });
    for (let i = 0; i < N; i++) { if (!on(i) || P[i * 3] * s <= 0) continue; const y = P[i * 3 + 1], t = (y - y0) / h; if (t < 0 || t >= n) continue; const k = Math.floor(t), u = t - k, e = E[k] * (1 - u) + E[k + 1] * u, d = to[k] * (1 - u) + to[k + 1] * u, x = (P[i * 3] + out[i * 3]) * s; out[i * 3] += d * s * ss(0.15, 1, x / e); }
  }
  // Smooth the displacement field, preserving the underlying anatomical detail.
  // Only connect vertices on the same leg, even when the inner thighs touch.
  smoothLegs(out, P, amount);
}
let legEdges;
function smoothLegs(out, P, amount) {
  const { shinL, spine, footL } = R.J;
  if (!legEdges) {
    const edges = [], tri = scalp.TRI;
    for (let i = 0; i < tri.length; i += 3) for (let j = 0; j < 3; j++) {
      const a = tri[i + j], b = tri[i + (j + 1) % 3], y = P[3*a + 1];
      if (y < footL[1] || y > spine[1] + 0.18 || scalp.KIND[a] !== 1 || scalp.KIND[b] !== 1 ||
          scalp.armW[a] > 0.05 || scalp.armW[b] > 0.05 || P[3*a] * P[3*b] < 0) continue;
      edges.push(3*a, 3*b);
    }
    legEdges = new Uint32Array(edges);
  }
  const sum = new Float32Array(out.length), degree = new Uint16Array(N);
  for (let i = 0; i < legEdges.length; i += 2) degree[legEdges[i]/3]++;
  for (let pass = 0; pass < 7; pass++) {
    sum.fill(0);
    for (let i = 0; i < legEdges.length; i += 2) {
      const a = legEdges[i], b = legEdges[i+1];
      for (let k = 0; k < 3; k++) sum[a+k] += out[b+k];
    }
    for (let i = 0; i < N; i++) if (degree[i]) {
      const y = P[3*i+1], w = 0.68 * amount * Math.max(0, Math.min(1, (spine[1]+0.16-y)/0.16, (y-footL[1])/0.2, 0.55+(y-shinL[1])*2));
      for (let k = i*3; k < i*3+3; k++) out[k] += w * (sum[k]/degree[i] - out[k]);
    }
  }
}
const memo = {}, morph = (k) => (memo[k] ??= k === 'legs+' ? legStep() : k === 'drop+' ? new Float32Array(N * 3) : (() => { const e = R.morphs[k], i = new Uint16Array(buf.slice(M0 + e.at, M0 + e.at + e.n * 2)), d = new Int16Array(buf.slice(M0 + e.at + e.n * 2, M0 + e.at + e.n * 8)), out = new Float32Array(N * 3); for (let q = 0; q < e.n; q++) for (let c = 0; c < 3; c++) out[i[q] * 3 + c] = d[q * 3 + c] * 1e-5; return out; })());

/** The fuller-leg, calf and bust-length sliders for Bowbrawl's three, whose mesh is the same. */
moreSliders(['vela', 'nyx', 'sahra'], [['legs', 'Full legs (thigh to knee)'], ['calves', 'Calves'], ['drop', 'Bust length']], (k, id, D) => {
  const { P, J } = bodyOf(id); if (k === 'legs') return legStep(P, J); if (k === 'calves') return morph('calves+').map((v) => v / 1.1);
  const d = new Float32Array(N * 3), b = D.bust, w = new Float32Array(N); let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, w[i] = Math.hypot(b[i * 3], b[i * 3 + 1], b[i * 3 + 2])); for (let i = 0; i < N; i++) { const q = w[i] / m; if (scalp.KIND[i] !== 1 || scalp.armW[i] > 0.4 || q < 0.02) continue; d[i * 3] = Math.sign(P[i * 3]) * 0.008 * q; d[i * 3 + 1] = -0.052 * q; d[i * 3 + 2] = -0.004 * q; } return d;
}, (out, P, shape) => { if (shape.legs > 0) roundHips(out, P, { legs: shape.legs }); });

const TAKEN = [['joy', 'Joy'], ['hana', 'Hana'], ['isabella', 'Isabella'], ['emily', 'Emily'], ['lilith', 'Lilith'], ['asia', 'Asia'], ['julia', 'Julia'], ['alyssia', 'Alyssia'], ['ruby', 'Ruby'], ['alina', 'Alina'], ['anna', 'Anna'], ['afrique', 'Nala'], ['asila', 'Asila'], ['walking', 'Marisol'], ['adriana', 'Vera'], ['arianna', 'Paola'], ['angelica', 'Dahlia'], ['dove', 'Bianca'], ['kira', 'Kira'], ['desiree', 'Coral'], ['noelle', 'Noelle'], ['amara', 'Amara'], ['tina', 'Greta'], ['tessa', 'Tessa'], ['minim', 'Sabine'], ['selene', 'Ondine'], ['leather', 'Noor'], ['jeans', 'Greer']], OWNMANE = new Set(TAKEN.map(([k]) => k));   // finished characters fitted to our body: face, skin and hair share one name
export const FACES = [['natural', 'Sofia'], ...TAKEN, ['european', 'European'], ['nordic', 'Nordic'], ['latina', 'Latina'], ['afro', 'Afro'], ['asian', 'Asian'], ['arab', 'Arab'], ['indian', 'Indian'], ['bimbo', 'Bimbo']];
export const SKINS = [['natural', 'Sofia'], ...TAKEN, ['fair', 'Fair'], ['light', 'Light'], ['freckles', 'Freckles'], ['asian', 'Ivory'], ['olive', 'Olive'], ['bronze', 'Bronze'], ['brown', 'Brown'], ['deep', 'Deep']];
export const MANES = [['bun', 'Low bun'], ['mane_joy', 'Straight bob'], ['mane_hana', 'Long with fringe'], ['mane_isabella', 'Long and straight'], ['mane_emily', 'Wild short'], ['mane_lilith', 'Heavy waves'], ['mane_asia', 'Dark layers'], ['mane_alyssia', 'Blunt bob'], ['mane_ruby', 'Red Hollywood waves'], ['mane_desiree', 'Angled bob'], ['mane_kira', 'Two buns, half down'], ['mane_dove', 'Long platinum'], ['mane_angelica', 'Dark wavy bob'], ['mane_adriana', 'Side-parted waves'], ['mane_walking', 'Afro puff'], ['mane_asila', 'High ponytail'], ['mane_afrique', 'Twist-out'], ['mane_alina', 'Loose with a fringe'], ['adrienne', 'Side sweep'], ['hazel', 'Loose waves'], ['daisy', 'Half up'], ['ashley', 'Soft curl'], ['katherine', 'Long bangs'], ['keylth', 'Sleek long'], ['wavybob', 'Wavy bob'], ['bobbangs', 'Bob with bangs'], ['buns', 'Space buns'], ['rows', 'Braided rows'], ['ponytail', 'Ponytail'], ['braid', 'Long braid'], ['updo', 'Vintage updo']];
export const BROWS = [['none', 'Her own'], ['brow_soft', 'Soft brows'], ['brow_arch', 'Arched'], ['brow_straight', 'Straight'], ['brow_feather', 'Feathered'], ['brow_thin', 'Thin']], LASHES = [['lash_soft', 'Natural lashes'], ['lash_full', 'Full lashes']];
export const HAIR_TONES = [0x14100f, 0x2a1710, 0x4a2c1c, 0x54301f, 0x7a4a2a, 0x9a4a24, 0xb8884a, 0xd8b878, 0xf0dca0, 0xb0b2b8, 0x8a1016, 0x2f6fc8];
/** Face sliders: key, label, lowest, highest. */
export const FEATURES = [['lips', 'Lips: natural to overfilled', -0.4, 1.3], ['mouth', 'Mouth width', -1, 1], ['eyes', 'Eye size', -0.8, 0.8], ['slant', 'Eye tilt', -0.8, 1], ['nose', 'Nose width', -0.8, 1], ['cheeks', 'Cheekbones', -0.8, 1], ['jaw', 'Jaw', -0.8, 1]];
export const FIGURE = [['bust', 'Bust'], ['drop', 'Bust length (fuller busts)'], ['waist', 'Waist (narrower)'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['arms', 'Arms'], ['thighs', 'Thighs'], ['legs', 'Full legs (thigh to knee)'], ['calves', 'Calves'], ['shoulders', 'Shoulders'], ['neck', 'Neck'], ['tone', 'Muscle tone'], ['thick', 'Thick (whole build)']];

const who = (id, name, title, face, skin, hair, eyes, lips, mane, brow, feat, figure) => ({ id, name, title, look: { face, skin, tone: 1, mane, hair, iris: eyes, lipC: lips, lipK: 0.55, brow, lash: 'lash_soft', ...feat }, figure });
export const WOMEN = [
  who('sofia', 'Sofia', 'The quiet one', 'natural', 'natural', 0x4a3020, 0x4a3524, 0xa04c48, 'bun', 'none', { lipK: 0.3 }, { bust: 0.45, hips: 0.45, waist: 0.5 }),
  who('joy', 'Joy', 'Sharp lines', 'joy', 'joy', 0x54301f, 0x70806e, 0xb0544c, 'mane_joy', 'none', { lipK: 0.12 }, { bust: 0.4, hips: 0.4, waist: 0.5 }),
  who('hana', 'Hana', 'Front row', 'hana', 'hana', 0x4a3626, 0x3f8a96, 0xb8403c, 'mane_hana', 'none', { lipK: 0.12 }, { bust: 0.5, hips: 0.5, waist: 0.55, glutes: 0.45 }),
  who('isabella', 'Isabella', 'Slow burn', 'isabella', 'isabella', 0x1a1210, 0x4a2814, 0xa8443c, 'mane_isabella', 'none', { lipK: 0.12 }, { bust: 0.55, hips: 0.55, waist: 0.6, glutes: 0.5 }),
  who('emily', 'Emily', 'Blue static', 'emily', 'emily', 0x2f6fc8, 0x7a8f86, 0xc8706a, 'mane_emily', 'none', { lipK: 0.12 }, { bust: 0.4, hips: 0.4, waist: 0.55, glutes: 0.4 }),
  who('lilith', 'Lilith', 'Midnight red', 'lilith', 'lilith', 0x8a1016, 0xa03030, 0xb01c24, 'mane_lilith', 'none', { lipK: 0.12 }, { bust: 0.6, hips: 0.6, waist: 0.7, glutes: 0.55, thighs: 0.3 }),
  who('asia', 'Asia', 'Ember eyes', 'asia', 'asia', 0x17130f, 0x4a3020, 0xb8706a, 'mane_asia', 'none', { lipK: 0.12 }, { bust: 0.5, hips: 0.45, waist: 0.55, glutes: 0.45 }),
  who('julia', 'Julia', 'First light', 'julia', 'julia', 0xb8945c, 0x6a8a5a, 0xc07860, 'katherine', 'brow_soft', { lipK: 0.25 }, { bust: 0.35, hips: 0.35, waist: 0.45 }),
  who('alyssia', 'Alyssia', 'Night shift', 'alyssia', 'alyssia', 0x1a1a22, 0x7a7a50, 0xa01824, 'mane_alyssia', 'none', { lipK: 0.12 }, { bust: 0.6, hips: 0.5, waist: 0.6, glutes: 0.5 }),
  who('alina', 'Alina', 'Silver minute', 'alina', 'alina', 0x2a1c16, 0x3a2418, 0xb8606a, 'mane_alina', 'none', { lipK: 0.12 }, { bust: 0.7, waist: 0, hips: 0.3, glutes: 1.2, thighs: 0.8, calves: 0.9 }),
  who('anna', 'Anna', 'Salt and freckles', 'anna', 'anna', 0x4a3020, 0x4a3020, 0xa8584c, 'mane_alina', 'none', { lipK: 0.12 }, { bust: 0.5, waist: 0.4, hips: 0, glutes: 1.2, thighs: 0.7, calves: 0.7 }),
  who('afrique', 'Nala', 'Second encore', 'afrique', 'afrique', 0x1a1210, 0x3a2010, 0x8a3a3c, 'mane_afrique', 'none', { lipK: 0.12 }, { bust: 0.7, waist: 1.1, hips: 0.2, glutes: 1.2, thighs: 1.2, calves: 0.9 }),
  who('asila', 'Asila', 'Clean serve', 'asila', 'asila', 0x1c1310, 0x4a3018, 0xb0605a, 'mane_asila', 'none', { lipK: 0.12 }, { bust: 0.4, waist: 0.7, hips: 0.3, glutes: 1.2, thighs: 0.9, calves: 1 }),
  who('walking', 'Marisol', 'Long way home', 'walking', 'walking', 0x2a1a12, 0x4a3020, 0xb05a54, 'mane_walking', 'none', { lipK: 0.12 }, { bust: 0.7, waist: 0, hips: 0, glutes: 0.9, thighs: 0.5, calves: 0.4 }),
  who('adriana', 'Vera', 'Last word', 'adriana', 'adriana', 0x4a3020, 0x5a4a30, 0xa8504c, 'mane_adriana', 'none', { lipK: 0.12 }, { bust: 0.6, waist: 0, hips: 0, glutes: 1, thighs: 0.1, calves: 0.5 }),
  who('arianna', 'Paola', 'Corner office', 'arianna', 'arianna', 0x2a1a14, 0x4a3020, 0xb0585a, 'mane_asila', 'none', { lipK: 0.12 }, { bust: 0.75, waist: 0.5, hips: 0, glutes: 1.2, thighs: 0.6, calves: 0.5 }),
  who('angelica', 'Dahlia', 'Velvet hour', 'angelica', 'angelica', 0x2a1a14, 0x4a3020, 0xb0605c, 'mane_angelica', 'none', { lipK: 0.12 }, { bust: 0.6, hips: 0.5, waist: 0.6, glutes: 0.5 }),
  who('dove', 'Bianca', 'White noise', 'dove', 'dove', 0xd8c8a8, 0x5a7a90, 0xb8545c, 'mane_dove', 'none', { lipK: 0.12 }, { bust: 0.45, hips: 0.4, waist: 0.6, glutes: 0.4 }),
  who('kira', 'Kira', 'Two buns, no brakes', 'kira', 'kira', 0x5a4a48, 0x5a4a30, 0xb0605c, 'mane_kira', 'none', { lipK: 0.12 }, { bust: 0.4, hips: 0.4, waist: 0.6, glutes: 0.6, thighs: 0.3 }),
  who('desiree', 'Coral', 'High tide', 'desiree', 'desiree', 0x2a1710, 0x4a3018, 0xb0584c, 'mane_desiree', 'brow_arch', { lipK: 0.12 }, { bust: 0.6, waist: 0.6, hips: 0.3, glutes: 1.2, thighs: 1.2, calves: 0.7 }),
  who('noelle', 'Noelle', 'Soft focus', 'noelle', 'noelle', 0x4a2c1c, 0x7a8a6a, 0xc06a64, 'mane_isabella', 'none', { lipK: 0.12 }, { bust: 0.35, hips: 0.35, waist: 0.5 }),
  who('amara', 'Amara', 'Still water', 'amara', 'amara', 0x14100f, 0x2a1810, 0x9a4a40, 'rows', 'none', { lipK: 0.12 }, { bust: 0.4, hips: 0.5, waist: 0.7, glutes: 0.7, thighs: 0.4 }),
  who('tessa', 'Tessa', 'Everybody’s friend', 'tessa', 'tessa', 0xd8b878, 0x5a4028, 0xc06a68, 'mane_hana', 'none', { lipK: 0.12 }, { bust: 0.6, hips: 0.5, waist: 0.4, glutes: 0.5 }),
  who('selene', 'Ondine', 'Red signature', 'selene', 'selene', 0x2a2024, 0x6a7a74, 0xa01424, 'mane_lilith', 'none', { lipK: 0.12 }, { bust: 0.55, hips: 0.35, waist: 0.7, glutes: 0.6, thighs: 0.2 }),
  who('jeans', 'Greer', 'Main street', 'jeans', 'jeans', 0xb89058, 0x5a7896, 0xb0504c, 'hazel', 'none', { lipK: 0.12 }, { bust: 0.85, hips: 0.45, waist: 0.8, glutes: 0.8, thighs: 0.4, calves: 0.4 }),
  who('leather', 'Noor', 'Backstage pass', 'leather', 'leather', 0x14100f, 0x3a2416, 0xb05a50, 'mane_hana', 'none', { lipK: 0.12 }, { bust: 1, hips: 0.8, waist: 0.9, glutes: 1.2, thighs: 0.9, calves: 0.8 }),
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
export const knotOf = (id) => { const m = state.get(id)?.look.mane; return m === 'bun' ? [0, 2.146, -0.074] : HAIRS[m]?.solid ? 'fall' : null; };
/** Somebody of the story: a face, a skin and a figure of her own, kept apart from the models the player can choose. */
export const hire = (id, name, title, look, figure) => { if (!byId.has(id)) byId.set(id, { id, name, title, extra: 1, look: { face: "european", skin: "light", tone: 1, mane: "hazel", hair: 0x4a2c1c, iris: 0x4a3524, lipC: 0xa04c48, lipK: 0.5, brow: "brow_soft", lash: "lash_soft", ...look }, figure }); };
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
/** fine: the skin of the body gets up to four times the triangles, for scenes with one woman seen from near. */
export const detail = { fine: true };
/** Long edges are cut in two and the new points bulge out to the round of the surface. They hang on the same skin points, so sliders and poses move them alike. */
function finer(m, top, E = 0.013, chestOnly = false) {
  const pos = Array.from(m.pos), nor = Array.from(m.nor), si = Array.from(m.si), sw = Array.from(m.sw), fx = Array.from(m.fx), uv = Array.from(m.uv), src = m.src.slice(), idx = [], mid = new Map();
  const cut = (a, b) => {
    const A = a * 3, B = b * 3;
    if (chestOnly && (Math.abs(pos[A]) > .235 || Math.abs(pos[B]) > .235 ||
      Math.min(pos[A+1],pos[B+1]) < 1.36 || Math.max(pos[A+1],pos[B+1]) > 1.78 ||
      Math.max(pos[A+2],pos[B+2]) < .01)) return -1;
    if (pos[A + 1] > top || pos[B + 1] > top || (pos[A] - pos[B]) ** 2 + (pos[A + 1] - pos[B + 1]) ** 2 + (pos[A + 2] - pos[B + 2]) ** 2 < E * E) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a, had = mid.get(k); if (had !== undefined) return had; const n = pos.length / 3; mid.set(k, n);
    let da = 0, db = 0; for (let c = 0; c < 3; c++) { const h = (pos[B + c] - pos[A + c]) / 2; da += h * nor[A + c]; db -= h * nor[B + c]; } const q = []; for (let c = 0; c < 3; c++) { pos.push((pos[A + c] + pos[B + c]) / 2 - 0.36 * (da * nor[A + c] + db * nor[B + c])); q.push(nor[A + c] + nor[B + c]); } const l = Math.hypot(...q) || 1; nor.push(q[0] / l, q[1] / l, q[2] / l);
    const w = new Map(); for (const v of [a, b]) for (let e = 0; e < 4; e++) if (sw[v * 4 + e]) w.set(si[v * 4 + e], (w.get(si[v * 4 + e]) ?? 0) + sw[v * 4 + e] / 2); const t = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), s = t.reduce((x, y) => x + y[1], 0); for (let e = 0; e < 4; e++) { si.push(t[e]?.[0] ?? 0); sw.push((t[e]?.[1] ?? 0) / s); }
    for (let c = 0; c < 2; c++) { fx.push(c ? (fx[a * 2 + 1] + fx[b * 2 + 1]) / 2 : fx[a * 2]); uv.push((uv[a * 2 + c] + uv[b * 2 + c]) / 2); } src.push([...m.src[a],...m.src[b]].map(([i,w])=>[i,w*.5])); return n;
  };
  for (let t = 0; t < m.idx.length; t += 3) {
    const v = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], e = [cut(v[0], v[1]), cut(v[1], v[2]), cut(v[2], v[0])], n = (e[0] >= 0) + (e[1] >= 0) + (e[2] >= 0); if (!n) { idx.push(...v); continue; }
    if (n === 3) { idx.push(v[0], e[0], e[2], e[0], v[1], e[1], e[2], e[1], v[2], e[0], e[1], e[2]); continue; } const r = n === 1 ? e.findIndex((x) => x >= 0) : (e.findIndex((x) => x < 0) + 1) % 3, [a, b, c] = [v[r], v[(r + 1) % 3], v[(r + 2) % 3]], p = e[r], q = e[(r + 1) % 3];
    if (n === 1) idx.push(a, p, c, p, b, c); else idx.push(a, p, c, p, q, c, p, b, q);
  }
  return { pos, nor, idx, si, sw, src, fx: Float32Array.from(fx), uv };
}
function skin(ctx) {
  const { real: B, rig, covered } = ctx, s = state.get(ctx.def.id), pos = new Float32Array(M * 3), nor = new Float32Array(M * 3), si = new Uint8Array(M * 4), sw = new Float32Array(M * 4), fx = new Float32Array(M * 2), idx = [], src = [];
  const own = state.get(ctx.def.id)?.look.mane?.startsWith("mane_"), rooted = (v) => { if (!own || scalp.KIND[v] !== 1) return 0; const y = P0[v * 3 + 1] - 1.25 * (P0[v * 3 + 2] - 0.055) - 2.052, t = Math.min(1, Math.max(0, y / 0.02)); return P0[v * 3 + 1] > 2 ? t * t * (3 - 2 * t) : 0; };   // under her hair the scalp takes the colour of the roots
  for (let i = 0; i < M; i++) { const v = FROM[i]; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = B.P[v * 3 + c]; nor[i * 3 + c] = B.N[v * 3 + c]; } for (let c = 0; c < 4; c++) { si[i * 4 + c] = B.SI[v * 4 + c]; sw[i * 4 + c] = B.SW[v * 4 + c] / 255; } fx[i * 2] = scalp.KIND[v]; fx[i * 2 + 1] = scalp.LIP[v] / 255 - rooted(v); src.push([[v, 1]]); }
  for (let t = 0; t < IDX.length; t += 3) { const a = FROM[IDX[t]], b = FROM[IDX[t + 1]], c = FROM[IDX[t + 2]]; if (scalp.KIND[a] === 3 || (covered[a] && covered[b] && covered[c])) continue; idx.push(IDX[t], IDX[t + 1], IDX[t + 2]); }
  if (s.look.mane === 'mane_joy') for (let i = 0; i < M; i++) { const x = pos[i * 3], a = Math.abs(x); if (a > 0.076 && pos[i * 3 + 1] > 1.96) pos[i * 3] = Math.sign(x) * (0.076 + (a - 0.076) * 0.2); }   /* the bob hangs straight down over her ears */
  if (s.look.mane === 'bun') { const under = (i) => { const v = FROM[i] * 3, x = Math.abs(P0[v]), y = P0[v + 1], z = P0[v + 2]; return y > 2.0 && y - 1.25 * (z - 0.055) > (z > 0.03 ? 2.05 : 2.026) && !(x > 0.083 && z < 0.056 && z > 0.004 && y < 2.05); }; for (let t = idx.length - 3; t >= 0; t -= 3) if (under(idx[t]) && under(idx[t + 1]) && under(idx[t + 2])) idx.splice(t, 3); }   /* pinned hair lies closer than her scalp */
  const body = { pos, nor, idx, si, sw, src, fx, uv: UV };
  const base = detail.fine ? finer(body, ctx.real.J.neck[1] + .05) : body;
  // The lateral and lower arcs stretch furthest. Refine only those torso triangles.
  const F = finer(base, 1.78, .006, true), n = F.pos.length / 3;
  const g = rig.addSkinned(F, 0xffffff, { rough: 0.5, fx: F.fx, outline: 0 }), a = AVG[s.look.skin], c = new THREE.Color().setRGB(...a, THREE.SRGBColorSpace), C = g.attributes.color.array; for (let i = 0; i < n; i++) { C[i * 3] = Math.min(1, c.r * s.look.tone); C[i * 3 + 1] = Math.min(1, c.g * s.look.tone); C[i * 3 + 2] = Math.min(1, c.b * s.look.tone); }
  g.userData.face = { kind: -2, uv: F.uv, n };
}
function mane(ctx) { const l = state.get(ctx.def.id).look; addHead(ctx, l.mane, l.hair, -3, { rough: 0.5 }); if (l.brow !== 'none') addHead(ctx, l.brow, new THREE.Color(l.hair).lerp(new THREE.Color(0x120c08), 0.82).getHex(), -4, { rough: 0.8 }); addHead(ctx, l.lash ?? 'lash_soft', 0x0a0706, -5, { rough: 0.7 }); }

/** Load what she needs and shape her head. Call before building her. */
export async function cast(id, own) {
  const l = looksOf(id, own), high = l.face === 'natural' && l.mane !== 'bun' || OWNMANE.has(l.face) && l.mane !== 'mane_' + l.face, key = JSON.stringify([l.face, high, FEATURES.map((f) => l[f[0]] ?? 0)]); await Promise.all([pic(`skin_${l.skin}.jpg`, true), pic(`${l.mane}.jpg`), headPart(l.mane), l.brow === 'none' ? 0 : headPart(l.brow), headPart(l.lash ?? 'lash_soft'), l.brow === 'none' ? 0 : pic(`${l.brow}.jpg`), pic(`${l.lash ?? 'lash_soft'}.jpg`)]);
  let s = state.get(id); if (!s) { s = {}; state.set(id, s); const def = { id, name: byId.get(id).name, naturalArms: true, title: byId.get(id).title, gender: 'f', price: 0, blurb: '', stats: {}, outfits: [], bow: {}, body: base, face: {}, skin, mane, real: true }; s.def = def; CHARACTERS.push(def); }
  if (s.key !== key) {
    const P = P0.slice(), d = new Float32Array(N * 3), eye = [0, 0, 0]; for (const [k, v] of [['f_' + l.face, 1], ...FEATURES.map((f) => [f[0], l[f[0]] ?? 0])]) { if (!v) continue; const m = morph(k); for (let i = 0; i < d.length; i++) d[i] += m[i] * v; for (let c = 0; c < 3; c++) eye[c] += R.morphs[k].eye[c] * v; } if (high) for (let i = 0; i < N; i++) { const t = Math.min(1, Math.max(0, (P0[i * 3 + 1] - 2.085) / 0.05)), f = 1 - t * t * (3 - 2 * t); if (f < 1) for (let c = 0; c < 3; c++) d[i * 3 + c] *= f; }   /* under other hair her forehead ends where that hair begins */ for (let i = 0; i < d.length; i++) P[i] += d[i];
    const J = structuredClone(R.J); J.eyeL = J.eyeL.map((v, c) => v + eye[c]); J.eyeR = [-J.eyeL[0], J.eyeL[1], J.eyeL[2]]; registerBody(id, P, J, R.heel); s.delta = d; s.key = key;
    s.steps ??= Object.fromEntries(FIGURE.map(([k]) => [k, morph(k + '+').map((v) => v / (1.1 - R.own[k]))])); registerShape(id, { ...R.own }, s.steps, (bust ??= bustOf(P0, scalp.TRI, (i) => scalp.KIND[i] !== 1 || scalp.armW[i] > 0.4)), roundHips);
  }
  s.look = l; s.def.palette = { skin: new THREE.Color().setRGB(...AVG[l.skin], THREE.SRGBColorSpace).getHex(), hair: l.hair, hair2: l.hair, eyes: l.iris, lips: l.lipC, brow: l.hair, shadow: 0x3a2420 }; s.def.figure = { ...R.own, ...byId.get(id).figure };
}
export const figureOf = (id) => ({ ...R.own, ...byId.get(id).figure });
/** Pictures and values her material needs. */
export const paint = (id) => { const s = state.get(id); if (!s) return null; const a = new THREE.Color().setRGB(...AVG[s.look.skin], THREE.SRGBColorSpace); return { root: new THREE.Color(s.look.hair).multiplyScalar(0.45), age: s.look.age ?? 0, deep: Math.min(1, Math.max(0, (a.r * 0.3 + a.g * 0.6 + a.b * 0.1 - 0.03) / 0.25)), skin: texs.get(`skin_${s.look.skin}.jpg`), hair: texs.get(`${s.look.mane}.jpg`), brow: texs.get(`${s.look.brow}.jpg`) ?? texs.get(`${s.look.lash ?? 'lash_soft'}.jpg`), lash: texs.get(`${s.look.lash ?? 'lash_soft'}.jpg`), avg: new THREE.Vector3(a.r, a.g, a.b), lipK: s.look.lipK }; };
export const REAL_GLSL = `if (kd == 1) {
  skinK = 1.; vec3 sk = texture2D(uSkin, vUv4.xy).rgb; vec3 tone = diffuseColor.rgb; float smoothBust = smoothstep(.075,.16,vBind.z) * (1. - smoothstep(.185,.25,abs(vBind.y-1.56))); diffuseColor.rgb *= mix(sk/uSkinAvg, vec3(1.), .56*smoothBust); skL = dot(sk / uSkinAvg, vec3(.3, .6, .1)); vec2 e = vec2(abs(vBind.x) - uEye.x, vBind.y - uEye.y); float face = smoothstep(uEye.z - .05, uEye.z - .02, vBind.z);
  float lp = smoothstep(.22, .6, vFx.y) * face; vec3 lc = uLip * (.35 + .75 * clamp(skL * 1.25, .3, 1.5)); diffuseColor.rgb = mix(diffuseColor.rgb, lc, lp * uLipK); fxR = -.22 * lp; diffuseColor.rgb = mix(diffuseColor.rgb, uRoot * (.75 + .5 * skL), smoothstep(.1, .8, -vFx.y));
  float lid = smoothstep(.030, .012, length((e - vec2(.002, .008)) / vec2(1.3, .75))) * smoothstep(-.002, .004, e.y); diffuseColor.rgb *= mix(vec3(1.), vec3(.6, .5, .5), lid * face * .55);
  float ck = exp(-dot((e - vec2(.016, -.04)) / vec2(.022, .016), (e - vec2(.016, -.04)) / vec2(.022, .016))); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, .8, .78), ck * face * .4);
  if (uAge > 0. && face > 0.) {   // fine lines: beside the nose and mouth, at the outer corners of the eyes, under them, on the forehead
    float ax = abs(vBind.x), my = vBind.y - uMouth.y, t = clamp((my + .006) / .046, 0., 1.), cx = mix(.034, .0185, t) + .004 * sin(t * 3.14), ln = exp(-pow((ax - cx) / .0017, 2.)) * smoothstep(-.014, .006, my) * smoothstep(.046, .03, my);
    vec2 q = e - vec2(.026, -.001); float an = atan(q.y, q.x), rr = length(q); ln += .75 * pow(max(0., cos(an * 11.)), 10.) * smoothstep(.002, .007, rr) * smoothstep(.022, .010, rr) * step(abs(an), .75) * step(0., q.x);
    ln += .5 * exp(-pow((e.y + .0165 - .22 * abs(e.x) * abs(e.x) / .03) / .0012, 2.)) * smoothstep(.024, .010, abs(e.x));
    float fy = e.y - .052 + .003 * sin(ax * 40.); ln += .35 * exp(-pow((fract(fy / .0125) - .5) / .10, 2.)) * smoothstep(-.004, .004, fy) * smoothstep(.036, .028, fy) * smoothstep(.05, .02, ax);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.62, .5, .46), clamp(ln, 0., 1.) * uAge);
  }
  fxR += .06 * (1. - .9*smoothBust) * (n3(vBind * 420.) - .5) - .05 * face * uDeep + .1 * (1. - uDeep);
} else if (kd == 2) {
  vec3 c = vec3(vBind.x > 0. ? uEye.x : -uEye.x, uEye.yz), d = normalize(vBind - c); float a = acos(clamp(d.z, -1., 1.)), th = atan(d.y, d.x);
  a *= .86; float fib = n3(vec3(th * 14., a * 5., 1.)) * .6 + n3(vec3(th * 34., a * 9., 3.)) * .4; vec3 ir = pow(uIris, vec3(1.12)) * .85 * (.45 + .9 * fib) * mix(1.35, .8, smoothstep(-.4, .4, d.y)); ir = mix(ir * vec3(1.25, 1.1, .8), ir, smoothstep(.2, .34, a)); ir *= mix(1., .28, smoothstep(.44, .54, a)); ir *= smoothstep(.17, .2, a);
  vec3 w = vec3(.66, .62, .6) * (1. - .35 * smoothstep(.5, 1.1, a)); w = mix(w, vec3(.7, .42, .38), .35 * smoothstep(.75, 1.25, a) * n3(vec3(th * 20., a * 20., 7.)));
  diffuseColor.rgb = mix(ir, w, smoothstep(.52, .57, a)) * mix(1., .4, smoothstep(.22, .6, d.y)); fxE = smoothstep(.1, .06, length(d.xy - vec2(.14, .2))) * .7; fxR = -.4;
} else if (vUv4.z < -2.5) {
  vec4 h = vUv4.z < -4.5 ? texture2D(uLash, vUv4.xy) : vUv4.z < -3.5 ? texture2D(uBrowT, vUv4.xy) : texture2D(uHair, vUv4.xy); bool mn = vUv4.z > -3.5; float al = h.g; if (mn) al = clamp((al - .42) / max(fwidth(al), .02) + .5, 0., 1.); if (al < .06) discard; diffuseColor.a = al; float s = mn ? h.r * 2. : 1.; diffuseColor.rgb *= clamp(.25 + .8 * s * s, .1, 2.2) * mix(.72, 1.05, smoothstep(uEye.y + .16, uEye.y - .1, vBind.y)); skL = s; fxR = .16 * (1. - s);
} else `;
