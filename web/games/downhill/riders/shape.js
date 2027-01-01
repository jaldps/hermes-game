// The body sliders: what they are called, how far they reach, and the only way values get in.
/** The sliders of each rider, 0..1; 0.5 is the rider as first met. Figure (Shape), Face and Mouth are three pages of the same list; hair has two more. */
const FACE = [['faceW', 'Face width'], ['jaw', 'Jaw'], ['chin', 'Chin'], ['cheek', 'Cheekbones'], ['nose', 'Nose size'], ['noseW', 'Nose width'], ['eyes', 'Eye size'], ['brow', 'Brow height']];
const MOUTH = [['mouthW', 'Mouth width'], ['lipU', 'Upper lip'], ['lipL', 'Lower lip']], HAIR = [['hairL', 'Length'], ['hairV', 'Volume']];
export const PAGES = {
  f: { shape: [['bust', 'Bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['thighs', 'Thighs'], ['calves', 'Calves'], ['arms', 'Arms'], ['shoulders', 'Shoulders'], ['build', 'Muscle']], face: FACE, mouth: MOUTH, hair: HAIR },
  m: { shape: [['chest', 'Chest'], ['waist', 'Waist'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['thighs', 'Thighs'], ['calves', 'Calves'], ['arms', 'Arms'], ['shoulders', 'Shoulders'], ['build', 'Muscle']], face: FACE, mouth: MOUTH, hair: HAIR },
};
export const SLIDERS = Object.fromEntries(['f', 'm'].map((g) => [g, Object.values(PAGES[g]).flat()]));
/** whole figures: only the sliders of the Shape page */
export const PRESETS = {
  f: [['Slim', { bust: 0.2, waist: 0.2, hips: 0.25, glutes: 0.25, thighs: 0.2, calves: 0.3, arms: 0.2, shoulders: 0.4, build: 0.35 }], ['Average', {}], ['Athletic', { bust: 0.35, waist: 0.35, hips: 0.45, glutes: 0.65, thighs: 0.65, calves: 0.65, arms: 0.7, shoulders: 0.75, build: 1 }],
    ['Curvy', { bust: 0.85, waist: 0.35, hips: 0.85, glutes: 0.85, thighs: 0.8, calves: 0.65, arms: 0.55, shoulders: 0.45, build: 0.3 }], ['Max', { bust: 1, waist: 0, hips: 1, glutes: 1, thighs: 1, calves: 1, arms: 0.6, shoulders: 0.5, build: 0.4 }]],
  m: [['Slim', { chest: 0.2, waist: 0.15, hips: 0.35, glutes: 0.3, thighs: 0.2, calves: 0.25, arms: 0.2, shoulders: 0.3, build: 0.2 }], ['Average', {}], ['Strong', { chest: 0.75, waist: 0.4, glutes: 0.6, thighs: 0.7, calves: 0.7, arms: 0.75, shoulders: 0.75, build: 0.85 }],
    ['Big', { chest: 0.8, waist: 1, hips: 0.9, glutes: 0.8, thighs: 0.85, calves: 0.8, arms: 0.8, shoulders: 0.6, build: 0.3 }], ['Max', { chest: 1, waist: 0.1, hips: 0.5, glutes: 0.7, thighs: 1, calves: 1, arms: 1, shoulders: 1, build: 1 }]],
};
/** How far each slider goes, as [at 0, at 0.5, at 1]. `steps` are shares of the baked figure steps (riders.bin), `sculpt` are the amounts of sculpt.js, which takes over where
    those steps would fold. The middle column is the rider as first met; both ends are meant to be a caricature. */
export const REACH = {
  f: {
    steps: { bust: ['bust', -1.25, -0.34, 0.2], waist: ['waist', -0.1, -1.65, -2.9], hips: ['hips', -1.6, 0.01, 0.4], glutes: ['glutes', -1.7, 0.175, 0.9], thighs: ['thighs', -1.5, 0.175, 1], calves: ['calves', -1.3, 0.05, 0.6], arms: ['arms', -1.3, -0.1, 1], shoulders: ['shoulders', 0, 0.175, 0.6], tone: ['build', 0, 0.25, 1.35] },
    sculpt: { bust: ['bust', -0.012, 0, 0.05], waist: ['waist', -0.17, 0, 0.34], hips: ['hips', -0.14, 0, 0.24], glutes: ['glutes', -0.02, 0, 0.075], thighs: ['thighs', -0.2, 0, 0.3], calves: ['calves', -0.2, 0, 0.36], arms: ['arms', -0.2, 0, 0.42], shoulders: ['shoulders', -0.026, 0, 0.045] },
  },
  m: {
    steps: { muscle: ['build', -0.5, 0.4, 1.7], shoulders: ['shoulders', -1.5, -0.5, 0.6], arms: ['arms', -1, 0, 1.2], waist: ['waist', 0.7, -0.15, -1.4], thighs: ['thighs', -1.1, 0.05, 1.1], calves: ['calves', -1.1, 0.05, 1.1] },
    sculpt: { chest: ['chest', -0.13, 0, 0.26], waist: ['waist', -0.13, 0, 0.34], hips: ['hips', -0.12, 0, 0.26], glutes: ['glutes', -0.022, 0, 0.055], thighs: ['thighs', -0.2, 0, 0.34], calves: ['calves', -0.2, 0, 0.34], arms: ['arms', -0.2, 0, 0.45], shoulders: ['shoulders', -0.01, 0, 0.05] },
  },
};
const at = (v, [, lo, mid, hi]) => (v < 0.5 ? lo + (mid - lo) * v * 2 : mid + (hi - mid) * (v - 0.5) * 2);
/** the amounts for slider values s */
export const amounts = (g, s) => Object.fromEntries(Object.entries(REACH[g]).map(([k, l]) => [k, Object.fromEntries(Object.entries(l).map(([n, r]) => [n, at(s[r[0]], r)]))]));
/** sliders that were split in two: a save from before takes the value of the one they came from */
const FROM = { bust: 'build', glutes: 'hips', thighs: 'legs', calves: 'legs', arms: 'build', shoulders: 'build', chest: 'build' };
/** How much of the new way from the middle the old sliders covered (saves up to fit 3), so a rider made then keeps the figure. */
const WAS = { f: { bust: 0.42, waist: 0.55, hips: 0.33, glutes: 0.32, thighs: 0.36, calves: 0.26, arms: 0.22, shoulders: 0.22, build: 0.3 }, m: { chest: 0.15, waist: 0.38, hips: 0, glutes: 0, thighs: 0.34, calves: 0.34, arms: 0.2, shoulders: 0.38, build: 0.34 } };
export function widen(g, old) {
  const b = old ?? {}, n = {}; for (const k in WAS[g]) { const own = k === 'shoulders' && g === 'f' ? undefined : b[k], v = Number(own ?? b[FROM[k]] ?? 0.5); n[k] = +(0.5 + ((Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5) - 0.5) * WAS[g][k]).toFixed(3); } return shapeOf(g, n);
}
/** only known sliders, always numbers within 0..1 */
export const shapeOf = (g, shape) => Object.fromEntries(SLIDERS[g].map(([k]) => { const v = Number(shape?.[k] ?? shape?.[FROM[k]] ?? 0.5); return [k, Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5]; }));
