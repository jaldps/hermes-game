// Ways of walking, for the models of Brawl Girls Modeling and Fashion Life. "catwalk" is the strut of the rig itself (archer/characters/rig.js);
// the others play a recorded walk (walk_soft.js, baked with tools/body/scan/gait.html): every bone's direction comes from the recording,
// the feet are set down again for this figure's legs and heels, and the arms keep clear of her hips.
import * as THREE from 'three';
import { BONES } from '../archer/characters/rig.js';
import SOFT from './walk_soft.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), BI = Object.fromEntries(BONES.map((n, i) => [n, i])), X = V(1), Z = V(0, 0, 1), _q = Qn(), _r = Qn(), _v = V(), _w = V(), _u = V(), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hip = (s) => ({ on: 'side', a: [-0.02, 0.06, 0.03], k: [s * 1, 0, -0.35], h: [0.1, 0.3, 0.5] });
/** id, name, recording, then: pace, how far the hips and back swing (1 = as recorded), how far the arms swing, arms held in a pose */
export const WALKS = [
  { id: 'catwalk', n: 'Catwalk' }, { id: 'soft', n: 'Easy walk', d: SOFT, pace: 1, sway: 1, arms: 1 }, { id: 'sway', n: 'Slow sway', d: SOFT, pace: 0.8, sway: 1.9, arms: 0.75 },
  { id: 'brisk', n: 'Brisk', d: SOFT, pace: 1.22, sway: 1.15, arms: 1.35 }, { id: 'akimbo', n: 'Hands on hips', d: SOFT, pace: 0.92, sway: 1.5, arms: 1, hold: { aL: hip(1), aR: hip(-1) } },
  // Use a forward-facing cycle for these styles. Width is measured from the runway centre, independent of pelvic sway.
  { id: 'proud', n: 'Head high', d: SOFT, pace: 1.04, sway: 1.12, arms: .82, chin: .105, width: .043 },
  { id: 'cross', n: 'Foot over foot', d: SOFT, pace: .93, sway: 1.38, arms: .78, width: -.014 },
  { id: 'hips', n: 'All hips', d: SOFT, pace: .91, sway: 2.05, arms: .72, roll: .055, width: .032 },
  { id: 'silk', n: 'Silk glide', d: SOFT, pace: .84, sway: 1.32, arms: .52, chin: .045, width: .019, step: .86 },
  { id: 'velvet', n: 'Velvet sway', d: SOFT, pace: .96, sway: 1.66, arms: .68, roll: .035, width: .012, hold: { aL: hip(1) } },
];
export const walkOf = (id) => WALKS.find((w) => w.id === (id === 'cheer' ? 'silk' : id === 'swagger' ? 'velvet' : id)) ?? WALKS[0];
const TORSO = ['hips', 'spine', 'chest', 'neck', 'head'], ARMS = ['upperArmL', 'foreArmL', 'handL', 'upperArmR', 'foreArmR', 'handR'];
/** Unpack a recording once: quaternions per bone, their mean, feet as seen from the hip joints, and the ground speed of a foot that stands. */
function ready(D) {
  if (D.ok) return D.ok; const n = D.n, o = (D.ok = { n, t: D.t, q: {}, mean: {}, foot: D.foot, hipY: D.hipY, hipX: D.hipX, pitch: D.pitch, stride: D.stride });
  for (const b in D.q) { o.q[b] = Array.from({ length: n }, (_, i) => Qn().fromArray(D.q[b], i * 4).normalize()); const m = Qn().set(0, 0, 0, 0); for (const q of o.q[b]) { const s = q.dot(o.q[b][0]) < 0 ? -1 : 1; m.x += q.x * s; m.y += q.y * s; m.z += q.z * s; m.w += q.w * s; } o.mean[b] = m.normalize(); } return o;
}
const mix = (a, i, j, f) => a[i] * (1 - f) + a[j] * f;
export const strideOf = (w) => ready(w.d).stride * (w.step ?? 1) * (w.pace ?? 1) / ready(w.d).t;
/** Write the pose of this moment into g.Q / g.P. ph: 0..1 through the two steps. */
export function solveWalk(g, w, ph) {
  const D = ready(w.d), at = ph * D.n, i = Math.floor(at) % D.n, j = (i + 1) % D.n, f = at - Math.floor(at), J = g.J, leg = g.len.th + g.len.sh, sole = g.size.sole, G = -(g.B.lift ?? 0); g.ground = G;
  const get = (b, k, out) => { _q.slerpQuaternions(D.q[b][i], D.q[b][j], f); if (k === 1) return out.copy(_q); _r.copy(D.mean[b]).invert().multiply(_q); if (_r.w < 0) _r.set(-_r.x, -_r.y, -_r.z, -_r.w); const a = 2 * Math.acos(clamp(_r.w, -1, 1)), s = Math.sqrt(Math.max(1e-12, 1 - _r.w * _r.w)); return out.copy(D.mean[b]).multiply(_q.setFromAxisAngle(_v.set(_r.x / s, _r.y / s, _r.z / s), a * k)); };
  for (const b of TORSO) get(b, b === 'hips' ? w.sway : b === 'spine' ? 1 + (w.sway - 1) * 0.5 : 1, g.Q[BI[b]]); g.Q[0].identity(); g.P[0].set(0, 0, 0);
  if (w.chin) {
    g.Q[BI.head].premultiply(_q.setFromAxisAngle(X, -w.chin));
    g.Q[BI.neck].premultiply(_q.setFromAxisAngle(X, -w.chin * .5));
  }
  if (w.roll) g.Q[BI.hips].premultiply(_q.setFromAxisAngle(Z, w.roll * Math.sin(2*Math.PI*ph - 1.1)));
  // the hip joints ride at the recorded height over the standing foot
  const off = _u.set(0, J.thighL[1] - J.hips[1], J.thighL[2] - J.hips[2]).applyQuaternion(g.Q[1]), P = g.P[1].set(mix(D.hipX, i, j, f) * leg * w.sway, G + sole + (mix(D.hipY, i, j, f) - 0.012) * leg - off.y, J.hips[2]); const mx = P.x + off.x, my = P.y + off.y, mz = P.z + off.z;
  for (const b of ['spine', 'chest', 'neck', 'head']) g._joint(b);
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const F = D.foot[k], pit = mix(D.pitch[k], i, j, f), T = V(mx + mix(F, i * 3, j * 3, f) * leg * 0.9 + s * 0.012, 0, mz + mix(F, i * 3 + 2, j * 3 + 2, f) * leg * (w.step ?? 1));
    if (w.width != null) {
      // Swing the free foot around the planted ankle, then land on the style's track.
      const passing = Math.max(0, s * Math.cos(2*Math.PI*ph));
      T.x = s * leg * (w.width + (.115 - w.width) * passing ** 4);
    }
    let y = my + mix(F, i * 3 + 1, j * 3 + 1, f) * leg;
    // the sole never goes below the floor: at the ball when the heel is up, at the heel when the toes are
    const c = Math.cos(pit), n = Math.sin(pit); y = Math.max(y, G + sole * c + Math.max(0.12 * n, -0.07 * n)); T.y = y;
    g._limb('thigh' + k, 'shin' + k, 'foot' + k, T, _w.set(s * 0.1, 0, 1), g.len.th, g.len.sh, 1); g.Q[BI['foot' + k]].setFromEuler(new THREE.Euler(pit, s * 0.1, 0, 'YXZ'));
  }
  if (w.hold?.aL && w.hold?.aR) return;
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const U = g.Q[BI['upperArm' + k]], F = g.Q[BI['foreArm' + k]], H = g.Q[BI['hand' + k]]; get('upperArm' + k, w.arms, U); get('foreArm' + k, w.arms, F); get('hand' + k, w.arms, H);
    const A = g._joint('upperArm' + k), hand = _w.set(0, -g.len.ua, 0).applyQuaternion(U).add(_v.set(0, -g.len.fa, 0).applyQuaternion(F)).add(A), need = g.size.hipW + 0.085 - s * (hand.x - P.x * 0.5), turn = s * clamp((g.B.armOut ?? 0) * 0.5 + 0.02 + Math.max(0, need) / (g.len.ua + g.len.fa), 0, 0.55); _q.setFromAxisAngle(Z, turn); U.premultiply(_q); F.premultiply(_q); H.premultiply(_q); g._joint('foreArm' + k); g._joint('hand' + k);
  }
}
