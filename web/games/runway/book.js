// The photo-mode pose book of both games: families for the buttons, and the one function that puts models and furniture in place.
import { STAND, SIT, FLOOR, BACK, DUO, TRIO, flip } from './poses.js';
import { KNEEL, LYING, GLAM, BOUDOIR, COUPLES, FRIENDS } from './poses_more.js';
import * as REF from './poses_ref.js';
import * as REF2 from './poses_ref2.js';
import * as REF3 from './poses_ref3.js';
import FC from './poses_fc.js';
import { makeProp, bedTop } from './props.js';
import { DANCE_BOOK } from './dances.js';

const fc = (test) => FC.filter((q) => test(q[2], q[3])).map(([, n, , , p]) => ({ n, ...p })), ACTION = ['stand-bend', 'stand-lunge', 'run', 'stairs', 'inverted'];
export const BOOK = [
  ['fashion', 'Fashion', [...STAND, ...fc((f, s) => (f === 'standing' || s === 'walk') && !ACTION.includes(s)), ...REF.R_FASHION]],
  ['dance', 'Dances', DANCE_BOOK],
  ['glamour', 'Glamour & pin-up', [...GLAM, ...REF.R_GLAMOUR]],
  ['boudoir', 'Boudoir', [...BOUDOIR, ...REF.R_BOUDOIR]],
  ['couples', 'Couples', [...COUPLES, ...REF3.R_COUPLE]],
  ['chair', 'On a chair', [...SIT, ...fc((f, s) => f === 'sitting' && !s.startsWith('sit-floor')), ...REF2.R_CHAIR]],
  ['floor', 'On the floor', [...FLOOR.slice(0, 5), ...fc((f, s) => s.startsWith('sit-floor')), ...REF2.R_FLOOR]],
  ['kneel', 'Kneeling & squatting', [...FLOOR.slice(5, 8), ...KNEEL, ...fc((f) => f === 'kneeling'), ...REF2.R_KNEEL]],
  ['lying', 'Lying down', [...FLOOR.slice(8), ...LYING, ...fc((f) => f === 'lying'), ...REF2.R_LYING]],
  ['upper', 'Upper body', [...fc((f) => f === 'half-body').map((p) => ({ ...p, crop: 1 })), ...REF2.R_UPPER]],
  ['two', 'Two people', [...FRIENDS, ...DUO, ...REF3.R_DUO]],
  ['back', 'Back view', BACK],
  ['action', 'Dance & action', fc((f, s) => f === 'jumping' || ACTION.includes(s))],
  ['trio', 'Trio', TRIO],
];
export const peopleIn = (p) => p.g?.length ?? 1;
const STILL = new Set(['dance', 'fashion', 'glamour', 'upper', 'back']);
/** Can she move from the pose before into this one, or does the picture cut? */
export const flows = (fam, p) => STILL.has(fam) && !p.g && !p.prop && !p.wall && !p.rail && !p.bed;
/** Put the models in place, solve them, and build what they sit, lie or lean on. Returns the furniture, already in the scene. */
export function arrange(scene, girls, base, mirror = false, blend = 0) {
  const list = (base.g ?? [base]).map((p) => { if (!mirror) return p; const q = flip(p); if (p.at) q.at = [-p.at[0], p.at[1]]; return q; }), used = girls.slice(0, list.length), props = [];
  if (base.hug && used[1]) { const [a, b] = list, [wa, wb, more] = base.hug, dx = b.at[0] - a.at[0], dz = b.at[1] - a.at[1], d = Math.hypot(dx, dz), f = (wa * used[0].size.bust + wb * used[1].size.bust + more) / d / 2, x = (a.at[0] + b.at[0]) / 2, z = (a.at[1] + b.at[1]) / 2; list[0] = { ...a, at: [x - dx * f, z - dz * f] }; list[1] = { ...b, at: [x + dx * f, z + dz * f] }; }   // as close as their figures allow
  used.forEach((g, i) => { const p = list[i]; g.root.position.set((p.at?.[0] ?? 0) * g.S, 0, (p.at?.[1] ?? 0) * g.S); g.heading = p.ry ?? 0; g.strike(p, blend); });
  const leans = list.some((p) => p.wall || p.rail); if (leans) { for (const g of used) g.begin(0.0001); for (const g of used) g.end(used); }   // a wall goes where her back really is
  used.forEach((g, i) => {
    const p = list[i], kind = p.wall ? 'pillar' : p.rail ? 'rail' : p.bed ? (p.bed === 1 ? 'bed' : null) : p.prop;
    if (kind) { const m = makeProp(kind, g.k); m.position.copy(g.root.position); m.userData.set(p, g); scene.add(m); props.push(m); } if (p.bed) g.root.position.y = p.bed === 1 || used.length === 1 ? bedTop(g.k) : bedTop(used[0].k);
  });
  return props;
}
