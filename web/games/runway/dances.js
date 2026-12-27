// Recorded dances, for the models and guests of Brawl Girls Modeling and Fashion Life. A dance is a pose that moves: { n, clip } goes wherever a pose goes
// (g.strike, the photo book, the scenes of the story). Every bone's direction comes from the recording; feet, heels and arms are fitted to the figure that dances.
import * as THREE from 'three';
import { BONES } from '../archer/characters/rig.js';
import DATA from './dance_data.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), BI = Object.fromEntries(BONES.map((n, i) => [n, i])), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REC = ['hips', 'spine', 'chest', 'neck', 'head', 'upperArmL', 'foreArmL', 'handL', 'upperArmR', 'foreArmR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'], SIZE = 77, FPS = 20, other = (b) => (/[LR]$/.test(b) ? b.slice(0, -1) + (b.endsWith('L') ? 'R' : 'L') : b);
/** id, name, line under it. back: it is played forwards and then backwards, because it ends somewhere else. pole: where the pole stands in front of her, in leg lengths; hold: the hand that keeps it. */
export const DANCES = [
  { id: 'arms', n: 'Arms hip hop', d: 'all shoulders and elbows' }, { id: 'snake', n: 'Snake hip hop', d: 'a wave from head to heel' }, { id: 'booty', n: 'Booty hip hop', d: 'forward and back again', back: 1 }, { id: 'twerk', n: 'Twerk', d: 'low, quick and on the beat' },
  { id: 'rumba', n: 'Rumba', d: 'small steps, big hips' }, { id: 'belly', n: 'Belly dance', d: 'arms up and once round the room' }, { id: 'pole', n: 'Pole dance', d: 'down, round and up again', pole: 0.363, hold: 'L' },
  { id: 'polesway', n: 'Pole sway', d: 'one hand on the brass, hips to the beat', rec: 'lambada', pole: 0.42, hold: 'L', spot: 1 }, { id: 'polesnake', n: 'Pole snake', d: 'a wave, from the hand down', rec: 'snake', pole: 0.42, hold: 'R', spot: 1 }, { id: 'polelow', n: 'Pole, low', d: 'down there and staying', rec: 'twerk', pole: 0.44, hold: 'L', spot: 1 },
  { id: 'lambada', n: 'Lambada', d: 'close, even without anybody', roam: 0.4 }, { id: 'whirl', n: 'Whirl', d: 'across the floor and round', roam: 0.55 }, { id: 'charleston', n: 'Charleston', d: 'kicks, 1926' }, { id: 'modern', n: 'Modern dance', d: 'one long breath', roam: 0.35, back: 1 }, { id: 'pirouette', n: 'Pirouette', d: 'prepare, up, hold', back: 1 },
  { id: 'temple', n: 'Temple dance', d: 'bent knees, clear hands' }, { id: 'lotus', n: 'Lotus dance', d: 'one foot up, eyes ahead', roam: 0.4 }, { id: 'yoga', n: 'Yoga', d: 'the tree and the dancer', back: 1 },
];
/** Two halves of one dance, recorded together: they share the middle of the floor. */
const HALVES = [{ id: 'salsa', n: 'Salsa', back: 1 }, { id: 'salsa2', n: 'Salsa', back: 1 }];
const BY = Object.fromEntries([...DANCES, ...HALVES].map((d) => [d.id, d])), ready = new Map();
export const danceOf = (id) => BY[id];
/** The dance as a pose. o: from = second it starts at, sp = speed, mir = left and right changed, at / ry = place and direction in a group. */
export const danceTo = (id, o = {}) => ({ n: BY[id].n, clip: id, L: {}, R: {}, clear: 1, ...(BY[id].pole && { prop: 'pole', ry: 0.95 }), ...o });   // at the pole she stands sideways, or it would hide her
export const lengthOf = (id) => DATA[BY[id].rec ?? id].n / FPS;
function open(id) {   // unpacked the first time somebody dances it
  if (ready.has(id)) return ready.get(id); const { n, d } = DATA[BY[id].rec ?? id], s = atob(d), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); const a = new Int16Array(u.buffer), back = BY[id].back;
  const drift = [68, 70].map((k) => (back ? 0 : (a[(n - 1) * SIZE + k] - a[k]) / (n - 1))); for (let i = 0; i < n; i++) { a[i * SIZE + 68] -= drift[0] * (i - n / 2); a[i * SIZE + 70] -= drift[1] * (i - n / 2); }   // the end meets the beginning
  const r = { a, n, back }; ready.set(id, r); return r;
}
const _a = Qn(), _b = Qn(), _q = Qn(), T = V(), K = V(), W = V(), S = V(), d1 = V(), d2 = V(), mv = V(), p = V(), pole = V(), off = V(), pts = [V(), V(), V()], qs = Object.fromEntries(REC.map((b) => [b, Qn()]));
/** The moment t of a dance: directions in qs, hip joints and ankles in pts. */
function sample(D, t, mir) {
  let x = t * FPS, i, j; if (D.back) { const m = 2 * (D.n - 1); x = ((x % m) + m) % m; if (x > D.n - 1) x = m - x; i = Math.min(D.n - 2, Math.floor(x)); j = i + 1; } else { x = ((x % D.n) + D.n) % D.n; i = Math.floor(x) % D.n; j = (i + 1) % D.n; } const f = x - i, A = D.a, I = i * SIZE, J = j * SIZE;
  REC.forEach((b, k) => { _a.fromArray(A, I + k * 4); _b.fromArray(A, J + k * 4); _a.normalize(); _b.normalize(); _a.slerp(_b, f); if (mir) _a.set(_a.x, -_a.y, -_a.z, _a.w); qs[mir ? other(b) : b].copy(_a); });
  for (let k = 0; k < 3; k++) { const o = 68 + k * 3, v = pts[mir && k ? 3 - k : k]; v.set(0, 0, 0); for (let e = 0; e < 3; e++) v.setComponent(e, (A[I + o + e] * (1 - f) + A[J + o + e] * f) / 10000); if (mir) v.x = -v.x; }
}
/** How far in front of her the pole stands: as recorded, and further out for a full bust. */
export const poleOf = (g, id) => (BY[id]?.pole ?? 0.36) * (g.len.th + g.len.sh) + Math.max(0, g.size.bust - 0.15);
const turnTo = (q, from, to) => q.premultiply(_q.setFromUnitVectors(d1.copy(from).normalize(), d2.copy(to).normalize()));
/** Write this moment of the dance into g.Q / g.P. */
export function solveDance(g, pose) {
  const now = g.poseT ?? 0, D = open(pose.clip), info = BY[pose.clip], mir = !!pose.mir, J = g.J, leg = g.len.th + g.len.sh, sole = g.size.sole, G = (g.ground = -(g.B.lift ?? 0)); sample(D, (pose.from ?? 0) + now * (pose.sp ?? 1), mir);
  g.Q[0].identity(); g.P[0].set(0, 0, 0); for (const b of REC) g.Q[BI[b]].copy(qs[b]); const [h, fl, fr] = pts; if (info.spot) h.x = h.z = 0; else if (info.roam) { h.x *= info.roam; h.z *= info.roam; } const mid = off.set(0, J.thighL[1] - J.hips[1], J.thighL[2] - J.hips[2]).applyQuaternion(g.Q[1]), hx = h.x * leg, hy = G + sole + (h.y - 0.012) * leg, hz = h.z * leg; g.P[1].set(hx - mid.x, hy - mid.y, hz - mid.z);
  for (const b of ['spine', 'chest', 'neck', 'head']) g._joint(b);
  for (const [k, s, F] of [['L', 1, fl], ['R', -1, fr]]) {
    const foot = BI['foot' + k], q = g.Q[foot]; T.set(hx + F.x * leg + s * 0.012, hy + F.y * leg, hz + F.z * leg); let low = 0; for (const z of [0.12, -0.06]) low = Math.min(low, p.set(0, -sole, z).applyQuaternion(q).y); T.y = Math.max(T.y, G - low);   // neither the toe nor the heel goes into the floor
    _b.copy(q); K.set(0, -g.len.th, 0).applyQuaternion(g.Q[BI['thigh' + k]]); S.copy(K).add(p.set(0, -g.len.sh, 0).applyQuaternion(g.Q[BI['shin' + k]])); pole.set(0, 0, 0.03).applyQuaternion(info.pole ? g.Q[foot] : g.Q[BI['thigh' + k]]).add(K).addScaledVector(S, -K.dot(S) / S.lengthSq());   // the knee points where it pointed; straight legs: forwards
    g._limb('thigh' + k, 'shin' + k, 'foot' + k, T, pole, g.len.th, g.len.sh, 1); g.Q[foot].copy(_b);
  }
  const dt = clamp(now - (g.danceT ?? 0), 0, 0.1), ease = g.danced !== pose || now < 0.02 ? 1 : 1 - Math.exp(-34 * dt); g.danced = pose; g.danceT = now; g.keep ??= { L: [V(), V()], R: [V(), V()] };
  for (const k of ['L', 'R']) {
    // where the recording has the elbow and the wrist, then out of her bust, waist, hips and thighs
    const u = BI['upperArm' + k], f = BI['foreArm' + k], w = BI['hand' + k], ua = g.len.ua, fa = g.len.fa; S.copy(g._joint('upperArm' + k)); const K0 = K.set(0, -ua, 0).applyQuaternion(g.Q[u]).add(S).clone(), W0 = W.set(0, -fa, 0).applyQuaternion(g.Q[f]).add(K).clone(), holds = info.hold === (mir ? other('x' + k)[1] : k);
    if (holds) { W0.set(0, W0.y, poleOf(g, pose.clip)); W.copy(W0); }
    const place = () => {   // the elbow for this wrist, as near as can be to where it was
      d1.copy(W).sub(S); const len = clamp(d1.length(), Math.abs(ua - fa) + 0.04, (ua + fa) * 0.998); d1.normalize(); W.copy(S).addScaledVector(d1, len); const x = (ua * ua - fa * fa + len * len) / (2 * len), r = Math.sqrt(Math.max(0, ua * ua - x * x)); d2.copy(K).sub(S).addScaledVector(d1, -d2.copy(K).sub(S).dot(d1)); if (d2.lengthSq() < 1e-7) d2.set(0, -1, -0.2).addScaledVector(d1, -d1.dot(d2)); K.copy(S).addScaledVector(d1, x).addScaledVector(d2.normalize(), r); };
    place(); for (let i = 0; i < 9; i++) { let deep = 0.004; for (const t of [0.6, 0.85, 1]) { p.copy(S).lerp(K, t); const e = g._inside(p, 0.04, mv, -1); if (e > 0.004) { K.addScaledVector(mv, 1); deep = Math.max(deep, e); } } if (!holds) for (const t of [0.35, 0.65, 0.95, 1.2]) { p.copy(K).lerp(W, t); const e = g._inside(p, t > 1 ? 0.02 : 0.035, mv, -1); if (e > 0.004) { W.addScaledVector(mv, Math.min(1, 0.6 + t * 0.4)); deep = Math.max(deep, e); } } if (deep <= 0.004) break; place(); }
    const [kw, kk] = g.keep[k]; kw.lerp(mv.copy(W).sub(W0), ease); kk.lerp(mv.copy(K).sub(K0), ease); W.copy(W0).add(kw); K.copy(K0).add(kk); place();   // she moves out of the way, she does not jump
    turnTo(g.Q[u], p.set(0, -1, 0).applyQuaternion(g.Q[u]).clone(), mv.copy(K).sub(S)); const was = p.set(0, -1, 0).applyQuaternion(g.Q[f]).clone(); turnTo(g.Q[f], was, mv.copy(W).sub(K)); g.Q[w].premultiply(_q); g.P[f].copy(K); g.P[w].copy(W);
  }
}
/** For the photo book: each alone, and some for two and three. */
const line = (id, k, o = {}) => Array.from({ length: k }, (_, i) => danceTo(id, { at: k === 2 ? [i ? 0.72 : -0.72, 0] : [[0, 0.5], [-1.15, -0.35], [1.15, -0.35]][i], ...o }));
export const DANCE_BOOK = [...DANCES.map((d) => danceTo(d.id)), ...['arms', 'snake', 'rumba', 'twerk', 'lambada', 'charleston', 'temple'].flatMap((id) => [{ n: `${BY[id].n}, two`, g: line(id, 2) }, { n: `${BY[id].n}, three`, g: line(id, 3) }]), { n: 'Salsa for two', g: [danceTo('salsa', { at: [0, 0] }), danceTo('salsa2', { at: [0, 0] })] }, { n: 'Rumba, face to face', g: [danceTo('rumba', { at: [-0.55, 0], ry: 1.35 }), danceTo('rumba', { at: [0.55, 0], ry: -1.35, mir: 1 })] }];
