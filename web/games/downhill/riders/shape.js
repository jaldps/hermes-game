// The body sliders: what they are called, how far they reach, and the only way values get in.
/** The sliders of each rider, 0..1; 0.5 is an average rider. */
export const SLIDERS = {
  f: [['bust', 'Bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['glutes', 'Glutes'], ['legs', 'Legs'], ['build', 'Muscle']],
  m: [['build', 'Upper body'], ['shoulders', 'Shoulders'], ['waist', 'Waist'], ['legs', 'Legs']],
};
export const PRESETS = { f: [['Slim', 0.1], ['Average', 0.5], ['Curvy', 0.9]], m: [['Slim', 0.15], ['Average', 0.5], ['Strong', 0.9]] };
/** How far each figure step goes for slider values s: small shares of them, so every figure, slim or curvy, is one you could meet on a trail.
    Women's steps go both ways from their body as baked; their waist step narrows, so a wider waist is a negative share. */
export const STEPS = {
  f: (s) => ({ bust: s.bust - 0.84, waist: -0.5 - 2.3 * s.waist, hips: 1.12 * s.hips - 0.55, glutes: 1.25 * s.glutes - 0.45, thighs: 1.25 * s.legs - 0.45, calves: 0.8 * s.legs - 0.35, arms: 0.7 * s.build - 0.45, shoulders: 0.35 * s.build, tone: 0.5 * s.build }),
  m: (s) => ({ muscle: 0.8 * s.build, shoulders: 0.8 * s.shoulders - 0.9, arms: 0.6 * s.build - 0.3, waist: 0.5 - 1.3 * s.waist, legs: 0.9 * s.legs - 0.4 }),
};
/** sliders that were split in two: a save from before takes the value of the one they came from */
const FROM = { bust: 'build', glutes: 'hips' };
/** only known sliders, always numbers within 0..1 */
export const shapeOf = (g, shape) => Object.fromEntries(SLIDERS[g].map(([k]) => { const v = Number(shape?.[k] ?? shape?.[FROM[k]] ?? 0.5); return [k, Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5]; }));
