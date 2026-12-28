// The body sliders: what they are called, how far they reach, and the only way values get in.
/** The four sliders of each rider, 0..1; 0.5 is an average rider. */
export const SLIDERS = {
  f: [['build', 'Upper body'], ['waist', 'Waist'], ['hips', 'Hips'], ['legs', 'Legs']],
  m: [['build', 'Upper body'], ['shoulders', 'Shoulders'], ['waist', 'Waist'], ['legs', 'Legs']],
};
export const PRESETS = [['Slim', 0.15], ['Average', 0.5], ['Strong', 0.9]];
/** How far each figure step goes for slider values s: small shares of them, so every figure is one you could meet on a trail.
    Women's steps go both ways from their body as baked; their waist step narrows, so a wider waist is a negative share. */
export const STEPS = {
  f: (s) => ({ bust: 0.7 * s.build - 0.85, waist: -1.5 - 1.5 * s.waist, hips: 0.7 * s.hips - 0.5, glutes: 0.6 * s.hips - 0.4, thighs: 0.9 * s.legs - 0.5, calves: 0.7 * s.legs - 0.35, arms: 0.6 * s.build - 0.4, shoulders: 0.3 * s.build, tone: 0.3 * (s.build + s.legs) / 2 }),
  m: (s) => ({ muscle: 0.8 * s.build, shoulders: 0.8 * s.shoulders - 0.9, arms: 0.6 * s.build - 0.3, waist: 0.5 - 1.3 * s.waist, legs: 0.9 * s.legs - 0.4 }),
};
/** only known sliders, always numbers within 0..1 */
export const shapeOf = (g, shape) => Object.fromEntries(SLIDERS[g].map(([k]) => { const v = Number(shape?.[k] ?? 0.5); return [k, Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5]; }));
