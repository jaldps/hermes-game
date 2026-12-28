// The body sliders: what they are called, how far they reach, and the only way values get in.
/** The four sliders of each rider, 0..1; 0.5 is an average rider. */
export const SLIDERS = {
  f: [['build', 'Upper body'], ['waist', 'Waist'], ['hips', 'Hips'], ['legs', 'Legs']],
  m: [['build', 'Upper body'], ['shoulders', 'Shoulders'], ['waist', 'Waist'], ['legs', 'Legs']],
};
export const PRESETS = [['Slim', 0.15], ['Average', 0.5], ['Strong', 0.9]];
/** How far each baked step goes for slider values s: small shares of them, so every figure is one you could meet on a trail
    The waist step narrows, so a wider waist is a negative share. */
export const STEPS = {
  f: (s) => ({ bust: 0.1 + 0.2 * s.build, waist: -0.4 - 0.9 * s.waist - 0.25 * s.build, hips: 0.02 + 0.26 * s.hips, glutes: 0.1 * s.hips, thighs: 0.45 * s.legs }),
  m: (s) => ({ muscle: 0.1 + 0.4 * s.build, shoulders: 0.05 + 0.3 * s.shoulders, arms: 0.05 + 0.25 * s.build, waist: 0.4 - 1.1 * s.waist, legs: 0.05 + 0.4 * s.legs }),
};
/** only known sliders, always numbers within 0..1 */
export const shapeOf = (g, shape) => Object.fromEntries(SLIDERS[g].map(([k]) => { const v = Number(shape?.[k] ?? 0.5); return [k, Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5]; }));
