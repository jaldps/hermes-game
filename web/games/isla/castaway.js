// The castaway: a real human figure (body, face, hair and clothes chosen by the player) that swims, waits by the fire and grows stronger.
import * as THREE from 'three';
import { buildRider } from './people/rider.js';
import { skinsReady } from './people/look.js';
import { SLIDERS, PRESETS, shapeOf } from './people/shape.js';
import { FACES } from './people/body.js';
import { HAIR, HAIR_COLORS, LIPS, SKINS } from './people/hair.js';
import { WARDROBE } from './people/wardrobe.js';
import { alsoSubmerge } from './water.js';
export { skinsReady };

/** what there is to wear on the island, in the order of the menu */
export const CLOTHES = {
  f: { top: ['brax', 'bandeau', 'knot', 'ribtank', 'croptee', 'rash', 'tee', 'henley', 'denim', 'hoodie'], bottom: ['lowrise', 'sprint', 'fitness', 'runshort', 'skater', 'denimskirt', 'legging', 'jeans'], shoes: ['bare', 'canvas', 'platform', 'ankle', 'combat'] },
  m: { top: ['none', 'racetank', 'rash', 'tee', 'crew', 'henley', 'sleeveless', 'denim', 'hoodie'], bottom: ['track', 'denimshort', 'chino', 'runshort', 'fitness', 'jeans', 'jogger'], shoes: ['bare', 'canvas', 'ankle', 'combat'] },
};
for (const g of ['f', 'm']) for (const s in CLOTHES[g]) CLOTHES[g][s] = CLOTHES[g][s].filter((id) => WARDROBE[g][s].some((p) => p.id === id));
export const pieces = (g, slot) => CLOTHES[g][slot].map((id) => WARDROBE[g][slot].find((p) => p.id === id));
export const CHOICES = { FACES, HAIR, HAIR_COLORS, LIPS, SKINS, SLIDERS, PRESETS };
const START = {
  f: { g: 'f', face: 4, skin: -1, hair: 0, color: 3, lips: 1, body: { bust: 0.6, waist: 0.35, hips: 0.62, glutes: 0.62, thighs: 0.52, build: 0.5 }, top: 'brax', bottom: 'lowrise', shoes: 'bare', dye: {} },
  m: { g: 'm', face: 4, skin: -1, hair: 1, color: 3, lips: -1, body: {}, top: 'none', bottom: 'track', shoes: 'bare', dye: {} },
};
const int = (v, n, d) => (Number.isInteger(v) && v >= (d < 0 ? -1 : 0) && v < n ? v : d);
/** only what exists, whatever an old or broken save says */
export function lookOf(g, l = {}) {
  const d = START[g], q = l && typeof l === 'object' ? l : {}, o = { g, face: int(q.face, FACES[g].length, d.face), skin: int(q.skin, SKINS.length, -1), hair: int(q.hair, HAIR[g].length, d.hair), color: int(q.color, HAIR_COLORS.length, d.color), lips: g === 'f' ? int(q.lips, LIPS.length, q.lips === -1 ? -1 : d.lips) : -1, body: shapeOf(g, { ...d.body, ...q.body }), dye: {} };
  for (const s of ['top', 'bottom', 'shoes']) { o[s] = CLOTHES[g][s].includes(q[s]) ? q[s] : d[s]; o.dye[s] = int(q.dye?.[s], 1 + pieces(g, s).find((p) => p.id === o[s]).dyes.length, 0); } return o;
}
/** Training shows: every level of arms and legs adds to the figure the player chose. a, l: 0..1 */
export function trained(look, a, l) {
  const b = { ...look.body }, up = (k, n) => { if (b[k] !== undefined) b[k] = Math.min(1, b[k] + n); }, f = look.g === 'f';
  up('arms', a * (f ? 0.2 : 0.3)); up('shoulders', a * (f ? 0.16 : 0.26)); up('chest', a * 0.26); up('build', (a + l) * (f ? 0.24 : 0.22)); up('thighs', l * 0.13); up('calves', l * 0.16); return { ...look, body: b };
}
const PI2 = Math.PI * 2, S = Math.sin, up0 = (v) => Math.max(0, v), mix = (a, b, k) => a + (b - a) * k;
export class Castaway {
  constructor(scene) { this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.pivot = new THREE.Group(); this.root.add(this.pivot); scene.add(this.root); this.ph = 0; this.swim = 0; this.mv = 0; this.turn = 0; }
  build(look, arms = 0, legs = 0) {
    const L = trained(look, Math.round(arms * 7) / 7, Math.round(legs * 4) / 4), key = JSON.stringify(L); if (key === this.key) return; this.key = key;
    const old = this.p; this.p = buildRider(L, this.slot = this.slot === 'a' ? 'b' : 'a', { smile: 0.5 }); const m = this.p.mesh; alsoSubmerge(m.material); m.receiveShadow = true; m.frustumCulled = false;
    if (old) { this.pivot.remove(old.mesh); old.mesh.geometry.dispose(); old.mesh.material.dispose(); old.mesh.skeleton.dispose(); }
    this.pivot.add(m); this.hip = (this.p.rest[1].y + this.p.lift) * this.p.s; this.lod = -1;
  }
  detail(k) { if (this.lod !== k) { this.lod = k; this.p.setLod(k); } }
  /** pose: 'stand' | 'swim'. v: speed in m/s. Everything in the water turns about the hips. */
  update(dt, pose, { v = 0, x, y, d, dir, sprint = false, fight = false, tired = false, t = 0 }) {
    const R = this.root, P = this.p, k = Math.min(1, dt * 7); if (!P) return;
    if (pose !== 'swim') { this.swim = 0; R.position.set(x, y, -d); R.scale.setScalar(1); R.rotation.set(0, Math.PI - dir, 0); this.pivot.position.set(0, 0, 0); P.stand(t); P.wind(0.05, 0.012, t); return; }
    this.swim = 1; this.ph += dt * (fight ? 11 : 2.2 + v * 1.75) * (tired ? 0.7 : 1); const p = this.ph; this.mv += (Math.min(1, v / 1.2) * (fight ? 0.4 : 1) - this.mv) * k; const mv = this.mv, idle = 1 - mv;
    R.position.set(x, mix(-0.3, -0.15, mv) + S(p) * 0.03, -d); R.scale.setScalar(1.22); R.rotation.set(Math.PI / 2 - 0.06 - idle * 0.75, Math.PI - dir, 0); this.pivot.position.set(0, -this.hip, 0);
    const roll = S(p) * 0.42 * mv, e = { hips: [0, 0, 0], spine: [-0.05, roll * 0.4, 0], chest: [-0.08, roll * 0.6, 0], neck: [-0.25 - idle * 0.1, -roll * 0.4, 0], head: [-0.42 - idle * 0.15, up0(S(p * 0.5)) * 0.7 * mv - roll * 0.5, 0] };
    for (let i = 0; i < 2; i++) {
      const n = i ? 'L' : 'R', sg = i ? 1 : -1, a = ((p + i * Math.PI) % PI2 + PI2) % PI2, air = up0(S(a)), tread = S(p * 1.2 + i * 2);
      // crawl: one arm pulls under the body while the other comes forward over the water, elbow high; standing still, the hands scull
      e['upperArm' + n] = mv > 0.15 ? [a, 0, sg * (0.14 + air * 0.32)] : [-0.75 + tread * 0.3, 0, sg * (0.75 + tread * 0.2)];
      e['foreArm' + n] = mv > 0.15 ? [-(0.2 + air * 1.15), 0, 0] : [-0.75 - tread * 0.35, 0, sg * -0.3]; e['hand' + n] = [mv > 0.15 ? 0 : 0.3 * tread, 0, 0];
      const kick = S(p * 2.4 + i * Math.PI) * (sprint ? 0.36 : 0.22), bike = S(p * 1.3 + i * Math.PI); e['thigh' + n] = [mix(-0.5 + bike * 0.4, kick, mv), 0, sg * (0.03 + idle * 0.16)]; e['shin' + n] = [mix(0.75 - bike * 0.45, up0(-kick) * 1.3 + 0.06, mv), 0, 0]; e['foot' + n] = [0.95, 0, 0];
    }
    P._euler(e); P.bones[1].position.copy(P.rest[1]); P.bones[1].position.y += P.lift; P.w.uSwing.value.set(S(p) * 0.06, 0.1 * mv, -0.14); P.wind(0.02, 0.1, t);
  }
}
