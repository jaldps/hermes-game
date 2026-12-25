// Poses worked out by hand from the mannequin pictures of the WaveSpeed AI Pose Gallery (see CREDITS.md; the pictures are not here). Same pose space as poses.js.
// Q(id, name, turn, torso, legs, left arm, right arm, more): the id is the picture's family and number.
const HP = (s, o = {}) => ({ on: 'side', a: [-0.035, 0.15, -0.01], k: [s, 0.1, -0.75], h: [0.35, 0.2, -0.75], tw: 0.5, ...o }), HG = (s, x = 0.075, y = -0.05, z = 0.03) => ({ on: 'side', a: [x, y, z], k: [s * 0.35, 0, -1] });
const hd = (s, x, y, z, k, h) => ({ on: 'head', a: [s * x, y, z], k, h }), BH = (s) => hd(s, 0.1, 0.03, -0.09, [s, 0.6, -0.1], [0.2, 0, 0.7]), NK = (s) => hd(s, 0.09, -0.07, -0.07, [s, 0.35, 0.05], [0.2, 0, 0.6]), HR = (s) => hd(s, 0.13, 0.08, -0.02, [s, 0.3, 0.1], [0.3, 0, 0.5]);
const CK = (s) => hd(s, 0.1, -0.09, 0.11, [s * 0.5, -1, 0.4], [-0.2, 0, 0.2]), CN = (s) => hd(s, 0.03, -0.18, 0.13, [s * 0.3, -1, 0.5], [-0.3, 0, 0.2]), TM = (s) => hd(s, 0.15, -0.05, 0.09, [s * 0.6, -1, 0.3], [0, 0, 0.35]), LIP = (s) => hd(s, 0.03, -0.12, 0.17, [s * 0.6, -1, 0.3], [0, 0, 0.2]), EAR = (s) => hd(s, 0.14, -0.05, 0.03, [s * 0.7, -1, 0.3], [0, 0, 0.3]);
const UJ = (s, x = 0.03, y = 0.35) => hd(s, x, y, 0.01, [s, 0.05, 0.05], [0, 0, 0.2]), UX = (s) => hd(s, -0.05, 0.32, s * 0.03, [s, 0.05, 0.05], [0, 0, 0]), U1 = (s) => hd(s, 0.17, 0.4, 0, [s, 0, 0], [0, 0, 0]), CHEER = (s) => hd(s, 0.44, 0.3, 0.02, [s * 0.4, -1, -0.2], [0, 0, 0]), OV = (s) => hd(s, 0.07, 0.17, 0.0, [s, 0.3, 0.05], [0, 0, 1.2]), BROW = (s) => hd(s, 0.12, 0.09, 0.13, [s, 0.05, 0.1], [0, 0, 0.7]);
const at = (x, y, z, k, h = [0.1, 0, 0.2]) => ({ on: 'chest', a: [x, y, z], k, h }), HT = (s) => at(-s * 0.02, 0.26, 0.2, [s, -0.8, 0.2]), OS = (s) => at(-s * 0.13, 0.36, 0.13, [s, -0.7, 0.4], [0.1, 0, 0.4]), OA = (s) => at(-s * 0.2, -0.05, 0.14, [s, -0.6, 0.1], [0, 0, 0.3]), WA = (s) => at(-s * 0.12, -0.02, 0.22, [s, -0.6, 0], [0, 0, 0.3]), XA = (s) => at(-s * 0.13, s > 0 ? 0.03 : 0.08, 0.3, [s, -0.5, -0.1]), PR = (s, y = 0.18) => at(s * 0.05, y, 0.32, [s, -0.7, 0], [-0.2, 0, -0.7]), CL = (s, y = 0.3) => at(s * 0.055, y, 0.27, [s * 0.6, -1, 0], [-0.2, 0, -0.5]);
const OUT = (s, y = -0.05, z = 0) => at(s * 0.5, y, z, [s * 0.2, -0.2, -1], [0, 0, 0.3]), TEE = (s) => at(s * 0.72, 0.3, 0.02, [0, -1, -0.3], [0, 0, 0]), FWD = (s, y = 0.3) => at(s * 0.17, y, 0.6, [s, -0.6, 0], [0, 0, 0]);
const hip = (x, y, z, k, h = [0.1, 0, 0.2]) => ({ on: 'hips', a: [x, y, z], k, h }), LO = (s, y = -0.06) => hip(s * 0.03, y, 0.21, [s, 0, -0.5]), BL = (s) => hip(s * 0.06, 0.08, -0.2, [s, 0.1, -0.6], [0.3, 0, 0.3]), TUM = (s) => hip(s * 0.05, 0.2, 0.19, [s, 0, -0.1], [0.2, 0, 0.3]);
const TH = (s, y = -0.3, o = {}) => ({ on: s > 0 ? 'thighL' : 'thighR', a: [0, y, 0.13], k: [s * 0.8, 0, -0.8], h: [0.2, 0, 0], ...o }), XT = (s, y = -0.3, o = {}) => ({ on: s > 0 ? 'thighR' : 'thighL', a: [s * 0.03, y, 0.13], k: [s, 0, -0.5], h: [0.2, 0, 0.2], ...o }), SH = (s, y = -0.2, o = {}) => ({ on: s > 0 ? 'shinL' : 'shinR', a: [-s * 0.02, y, 0.12], k: [s, -0.4, 0], h: [0.2, 0.2, 0], ...o }), XS = (s, y = -0.2) => ({ on: s > 0 ? 'shinR' : 'shinL', a: [s * 0.03, y, 0.12], k: [s, -0.4, 0], h: [0.2, 0.2, 0.2] });
const FL = (x, z, y = 0.1, o = {}) => ({ on: 'floor', a: [x, y, z], k: [Math.sign(x) * 0.5, 0, -1], h: [-0.9, 0, 0], ...o }), EL = (x, z, o = {}) => ({ on: 'floor', a: [x, 0.08, z], k: [Math.sign(x) * 0.4, -1, -0.6], kw: 1, h: [0, 0, 0], ...o });
const OK_ = (s, x = 0.05) => KN_(s, x), KN_ = (s, x = 0.03) => ({ on: s > 0 ? 'shinL' : 'shinR', a: [-s * x, -0.1, 0.15], k: [s, -0.35, 0.1], h: [0.5, 0, 0.1], lax: 1 });   // forearm over the knee, sitting low / on the floor
const LEG = (x, z = 0, o = {}) => ({ a: [x, 0, z], ...o }), FREE = (x, z = 0, o = {}) => ({ a: [x, 0, z], free: 1, ...o }), RAW = (x, y, z, k, p = 0.7) => ({ a: [x, y, z], raw: 1, free: 1, k, p });
// torso: t = hip towards her left (minus: right), tw = turn of the chest, le = lean, hx nod, hz head tilt
const T = (t = 0, tw = 0, le = 0, hx = 0, hz = 0) => ({ hr: [le, 0, t], sp: [-0.04, tw * 0.4, -t * 0.9], ch: [-0.06, tw * 0.6, -t * 0.4], hd: [hx, 0, hz] });
const flipLegs = (o) => { const f = (l) => ({ ...l, a: [-l.a[0], l.a[1], l.a[2]], ...(l.k && { k: [-l.k[0], l.k[1], l.k[2]] }), ...(l.y != null && { y: -l.y }) }); return { ...o, L: f(o.R), R: f(o.L) }; };
// standing legs, weight on her left; flipLegs = on her right
const TOG = { L: LEG(0.055, 0, { y: 0.05, k: [0.02, 0, 1] }), R: LEG(-0.055, 0, { y: -0.05, k: [-0.02, 0, 1] }) }, APART = (w = 0.13) => ({ L: LEG(w, 0, { y: 0.2, k: [0.1, 0, 1] }), R: LEG(-w, 0, { y: -0.2, k: [-0.1, 0, 1] }) }), X = { L: LEG(0.03, -0.04, { y: 0.08 }), R: FREE(0.12, 0.12, { k: [0.15, 0, 1], y: 0.15 }) }, REL = { L: LEG(0.04, 0, { y: 0.05 }), R: FREE(-0.13, 0.12, { k: [-0.08, 0, 1], y: -0.2 }) }, POP = { L: LEG(0.04, 0), R: FREE(-0.03, 0.12, { a: [-0.05, 0.07, 0.1], k: [0.35, 0.1, 1], p: 0.5 }) }, SIDE = { L: LEG(0.04, 0), R: FREE(-0.36, 0.06, { k: [-0.2, 0, 1], y: -0.4 }) }, WALK = { hip: [0, null, 0.04], L: LEG(0.02, 0.24, { y: 0 }), R: FREE(-0.02, -0.24, { a: [-0.02, 0.11, -0.26], t: 0.5, y: 0 }) }, UPB = (z = -0.3, y = 0.35) => ({ L: LEG(0.03, 0), R: FREE(-0.06, z, { a: [-0.06, y, z], k: [0, 0, 1], p: 0.7 }) });
const Xm = flipLegs(X), RELm = flipLegs(REL), POPm = flipLegs(POP), SIDEm = flipLegs(SIDE), WALKm = flipLegs(WALK), UPBm = (z, y) => flipLegs(UPB(z, y));
// seats
const CH = 0.6, on = (prop, z, o = {}) => ({ prop, seat: prop === 'stool' ? 0.86 : CH, hip: [0, null, z], ...o }), CUBE = on('cube', -0.18), CHAIR = on('chair', -0.1), BENCH = on('bench', -0.16), EDGE = on('bed', -0.15, { propZ: -0.98 }), STOOL = on('stool', -0.1);
const S2 = (w = 0.08, z = 0.34, o = {}) => ({ L: LEG(w, z, { k: [w * 0.6, 0.6, 1], y: w, ...o }), R: LEG(-w, z, { k: [-w * 0.6, 0.6, 1], y: -w, ...o }) }), SX = { L: LEG(0.02, 0.32, { k: [0, 0.6, 1] }), R: FREE(0.2, 0.46, { a: [0.22, 0.17, 0.48], k: [0.14, 1, 0.8], p: 0.4 }) }, SXm = flipLegs(SX), S4 = { L: LEG(0.1, 0.34, { k: [0.1, 0.6, 1] }), R: RAW(0.17, 0.66, 0.2, [-1, 0.25, 0.8], 0.2) }, S4m = flipLegs(S4), SLANT = (s = -1) => ({ L: LEG(s * 0.2 + 0.05, 0.36, { k: [s * 0.1, 0.6, 1], y: s * 0.2 }), R: LEG(s * 0.2 - 0.05, 0.36, { k: [s * 0.1, 0.6, 1], y: s * 0.2 }) }), SOUT = { L: LEG(0.05, 0.72, { k: [0, 1, 0.4], y: 0.1 }), R: FREE(0.06, 0.74, { a: [0.06, 0.1, 0.74], k: [0, 1, 0.4], y: 0.1 }) };
// floor
const FS = { hip: [0, 0.07, -0.12], fat: 0.45 }, LOT = { ...FS, L: RAW(-0.17, 0.12, 0.3, [1, 0.35, 0.7]), R: RAW(0.17, 0.12, 0.42, [-1, 0.35, 0.7]) }, HUG = { ...FS, L: { a: [0.06, 0, 0.42], k: [0.04, 1, 0.5], y: 0.04 }, R: { a: [-0.06, 0, 0.42], k: [-0.04, 1, 0.5], y: -0.04 } }, LONGL = { ...FS, L: RAW(0.07, 0.14, 0.88, [0, 1, 0.1], 0.5), R: RAW(-0.07, 0.14, 0.88, [0, 1, 0.1], 0.5) }, LONGX = { ...FS, L: RAW(0.0, 0.12, 0.88, [0, 1, 0.1], 0.6), R: RAW(0.03, 0.24, 0.85, [0, 1, 0.1], 0.6) }, UPL = { ...FS, L: { a: [0.12, 0, 0.42], k: [0.1, 1, 0.5], y: 0.1 }, R: RAW(-0.07, 0.13, 0.88, [0, 1, 0.1], 0.5) }, UPLX = { ...FS, L: { a: [0.12, 0, 0.42], k: [0.1, 1, 0.5], y: 0.1 }, R: RAW(0.1, 0.12, 0.34, [-1, 0.25, 0.6], 0.6) }, UPm = flipLegs(UPL), UPXm = flipLegs(UPLX);
const MER = { hip: [0, 0.08, 0], fat: 0.45, L: RAW(0.42, 0.13, 0.12, [-0.3, 0.15, 1]), R: RAW(0.4, 0.13, -0.14, [-0.6, 0.15, 1]) }, MERm = flipLegs(MER), TALL = (w = 0.08) => ({ hip: [0, 0.585, 0], fat: 0, L: RAW(w, 0.13, -0.5, [w * 0.5, 0, 1], 0.85), R: RAW(-w, 0.13, -0.47, [-w * 0.5, 0, 1], 0.85) }), HEEL = (w = 0.07) => ({ hip: [0, 0.3, -0.12], fat: 0, L: RAW(w, 0.13, -0.2, [w * 1.2, 0, 1], 0.85), R: RAW(-w, 0.13, -0.2, [-w * 1.2, 0, 1], 0.85) }), HALF = { hip: [0, 0.6, 0], L: { a: [0.13, 0, 0.42], k: [0.1, 0.8, 1], y: 0.05 }, R: RAW(-0.11, 0.13, -0.48, [-0.05, 0, 1], 0.6) }, HALFm = flipLegs(HALF), SQ = (w = 0.2, o = {}) => ({ hip: [0, 0.4, -0.27], L: LEG(w, 0.05, { k: [w * 1.6, 0.6, 1], y: w * 1.6 }), R: LEG(-w, 0.05, { k: [-w * 1.6, 0.6, 1], y: -w * 1.6 }), ...o });
// lying: on her back (seen from above, el), on her side, on her front
const BK = { hip: [0, 0.03, 0], fat: 0.9, hr: [-1.5, 0, 0], sp: [0.05, 0, 0], ch: [0.06, 0, 0], el: 0.95 }, LG = (s, x = 0.07, y = 0.14, z = 1.0) => RAW(s * x, y, z, [0, 1, 0.1], 0.75), KN = (s, z = 0.48, x = 0.09) => ({ a: [s * x, 0, z], k: [s * 0.05, 1, 0.4], y: 0 }), SD = { hip: [-0.1, 0.235, 0], fat: 0, hr: [0, 0, 1.4], sp: [0, 0, -0.3], ch: [0, 0, -0.42], look: 0.9 }, SR = RAW(0.84, 0.16, 0.02, [0.1, 0, 1]), SL = RAW(0.8, 0.26, -0.02, [0.1, 0.1, 1]), FT = { hip: [0, 0.16, -0.45], fat: 0, hr: [1.45, 0, 0], sp: [-0.24, 0, 0], ch: [-0.3, 0, 0] }, FD = (s, x = 0.08) => RAW(s * x, 0.17, -1.52, [s, -0.1, 0]), FU = (s, x = 0.05, y = 0.57) => RAW(s * x, y, -0.96, [0, -1, 0.1]), ELB = { on: 'floor', a: [-0.68, 0.06, 0.3], k: [-0.7, -1, 0.4], kw: 1, h: [0, 0, 0] }, HH = hd(-1, 0.12, 0.0, 0.02, [-1, -0.2, 0.3], [0.2, 0, 0.4]), TOP = { on: 'side', a: [-0.03, 0.02, 0.02], k: [0.3, 1, -0.4], h: [0.3, 0, -0.3] };
const BED = { bed: 1 }, PI = Math.PI;
const Q = (r, n, ry, t, legs, aL, aR, o = {}) => ({ n, r, clear: 1, ry, ...t, ...legs, aL, aR, ...o });

export const R_FASHION = [
  Q('f01', 'Runway walk', 0.05, T(0.09), WALK, HG(1, 0.05, 0, -0.14), HG(-1, 0.05, 0, 0.16)),
  Q('f02', 'Hand on hip, looking away', 0.05, T(-0.08, 0, 0, 0, 0), SIDEm, HG(1), HP(-1), { look: 0, nk: [0, 0.35, 0], hd: [0, 0.6, 0] }),
  Q('f03', 'Hand in hair, hand on thigh', 0, T(-0.12, 0, 0, 0, -0.08), { ...Xm }, TH(1, -0.12), HR(-1)),
  Q('f04', 'Sitting on the step', 0, T(0, 0, 0.2, 0.05), { ...on('cube', -0.2), ...S2(0.24, 0.24) }, OK_(1), OK_(-1)),
  Q('f05', 'Side on, hand at the collar', -1.15, T(0, 0.3), { ...WALK }, HT(1), HG(-1)),
  Q('f06', 'Forearms on the rail', -1.1, { hr: [0.42, 0, 0], sp: [0.02, 0, 0], ch: [-0.1, 0, 0], hd: [0, 0, 0] }, { hip: [0, 1.17, -0.12], rail: 'front', L: LEG(0.07, 0.12), R: LEG(-0.07, -0.26) }, at(0.02, 0.12, 0.38, [1, -0.8, 0]), at(-0.02, 0.15, 0.4, [-1, -0.8, 0])),
  Q('f07', 'Legs crossed, hands low', 0, T(0.03), X, LO(1), LO(-1, -0.02)),
  Q('f08', 'Coat held open', 0, T(0, 0, 0, -0.08), APART(0.2), HP(1), HP(-1)),
  Q('f09', 'Fixing her collar', -0.1, T(0.05, 0, 0, 0, -0.1), flipLegs(WALK), hd(1, 0.09, -0.17, 0.07, [1, -0.6, 0.2], [0, 0, 0.3]), hd(-1, 0.09, -0.17, 0.07, [-1, -0.6, 0.2], [0, 0, 0.3])),
  Q('f10', 'Fixing her cuff', 0, T(0, 0, 0, 0.25), APART(0.12), at(-0.06, -0.02, 0.28, [1, -0.5, -0.1]), at(0.05, -0.05, 0.26, [-1, -0.5, -0.1])),
  Q('f11', 'Wide stance, hands at the pockets', 0, T(), APART(0.27), HP(1, { a: [-0.02, 0.02, 0.03], h: [0.1, 0, -0.2] }), HP(-1, { a: [-0.02, 0.02, 0.03], h: [0.1, 0, -0.2] })),
  Q('f12', 'Walking away, glance back', PI + 0.1, T(-0.09, -0.45), WALKm, CL(1, 0.24), HG(-1, 0.1, 0, -0.1)),
  Q('f13', 'Arm across the waist', 0, T(0.04, 0, 0, 0, 0.05), TOG, OA(1), HG(-1)),
  Q('f14', 'Against the column', 0.15, T(-0.05, 0, 0, 0, -0.16), { ...SIDEm }, HP(1, { a: [-0.02, 0.05, 0.0] }), HG(-1), { wall: 'R' }),
  Q('f15', 'Straight on, chin up', 0, T(0, 0, 0, -0.18), TOG, HG(1), HG(-1)),
  Q('f16', 'Low crouch, one hand down', 0.05, T(0, 0, 0.1), SQ(0.3), FL(0.12, 0.2), OK_(-1)),
  Q('f17', 'Perched, holding her knee', -0.1, T(), { ...STOOL, L: FREE(0.08, 0.3, { a: [0.07, 0.42, 0.36], k: [0.05, 1, 0.8], p: 0.3 }), R: LEG(-0.08, 0.55, { k: [0, 0.6, 1] }) }, SH(1, 0.0), XS(-1, 0.04)),
  Q('f18', 'Turning mid-step', -0.15, T(-0.12, 0.3), flipLegs({ L: LEG(0.03, 0), R: FREE(-0.3, -0.25, { a: [-0.32, 0.3, -0.25], k: [-0.1, 0, 1], p: 0.8 }) }), OUT(1, -0.1, -0.05), OUT(-1, -0.12, -0.05), { look: 0.3, hd: [0, 0.4, 0] }),
  Q('f19', 'Fingertips to the jaw', 0.1, T(0.03, 0, 0, 0.05, 0.14), TOG, HG(1), CK(-1)),
  Q('f20', 'Foot on the ledge', 0.1, T(0, 0, 0.04), { prop: 'cube', propX: 0.5, propZ: 0.1, L: FREE(0.4, 0.25, { a: [0.42, 0.6, 0.22], k: [0.5, 0.6, 1], y: 0.5 }), R: LEG(-0.05, 0) }, TH(1, -0.36), HP(-1)),
  Q('f21', 'Against the wall, one foot up', 0, T(), { wall: 'back', L: FREE(0.08, 0, { a: [0.09, 0.4, -0.06], k: [0.05, 0.3, 1], p: 0.5 }), R: LEG(-0.05, 0.2) }, BL(1), BL(-1)),
  Q('f22', 'Looking down at her feet', -0.1, T(0, 0, 0.03, 0.42), { L: FREE(0.16, 0.14, { k: [0.2, 0, 1], y: 0.5 }), R: LEG(-0.07, 0.03) }, HP(1, { a: [-0.02, 0.02, 0.03], h: [0.1, 0, -0.2] }), HP(-1, { a: [-0.02, 0.02, 0.03], h: [0.1, 0, -0.2] }), { look: 0 }),
  Q('f23', 'Square on, arms down', 0, T(), APART(0.14), HG(1, 0.13), HG(-1, 0.13)),
  Q('f24', 'Hand at the neck, looking up', 0, T(-0.14, 0, 0, -0.3, 0.1), Xm, HG(1), NK(-1)),
  Q('f25', 'On the floor, hands behind', 0, T(), { ...FS, L: HUG.L, R: HUG.R }, FL(0.34, -0.3), FL(-0.34, -0.3), { hr: [-0.14, 0, 0] }),
];

export const R_GLAMOUR = [
  Q('g001', 'S-curve, legs crossed', 0, T(0.16, 0, 0, 0, 0.18), Xm, HP(1), HG(-1)),
  Q('g002', 'Hands on hips from behind', PI + 0.15, T(-0.08, -0.45), { L: FREE(0.2, 0, { a: [0.2, 0.06, -0.02], k: [0.2, 0, 1], p: 0.4 }), R: LEG(-0.08, 0) }, HP(1), HP(-1)),
  Q('g003', 'Pin-up sit, legs slanted', 0.1, T(0.04), { ...CUBE, ...SLANT(-1) }, FL(0.34, -0.2, 0.7), TH(-1, -0.2)),
  Q('g004', 'Hands in her hair, hip out', 0, T(0.2, 0, 0, -0.05, 0.12), POPm, BH(1), BH(-1)),
  Q('g005', 'Side recline on her elbow', 0, SD, { R: SR, L: RAW(0.4, 0.2, 0.1, [0.5, 0.35, 1]) }, TOP, ELB),
  Q('g006', 'Chin on both hands, ankles crossed', -0.35, FT, { L: FU(1, -0.03, 0.62), R: FU(-1, -0.03, 0.5) }, hd(1, 0.05, -0.2, 0.13, [0.7, -1, 0.3], [-0.3, 0, 0.8]), hd(-1, 0.05, -0.18, 0.13, [-0.7, -1, 0.3], [-0.3, 0, 0.8])),
  Q('g007', 'Kneeling arch, hands in hair', 0, { hr: [0.06, 0, 0], sp: [-0.14, 0, 0], ch: [-0.16, 0, 0], hd: [-0.18, 0, 0.12] }, TALL(0.05), BH(1), BH(-1)),
  Q('g008', 'Side sit, one arm back', 0.2, T(0.1, 0, 0, 0, 0.08), MER, XT(1, -0.14), FL(-0.34, -0.06)),
  Q('g009', 'Hands on the wall, knee up', 0, T(), { wall: 'back', L: LEG(0.03, 0.2), R: FREE(-0.05, 0, { a: [-0.04, 0.42, -0.02], k: [0.05, 0.4, 1], p: 0.6 }) }, OUT(1, -0.12, -0.14), OUT(-1, -0.12, -0.14)),
  Q('g010', 'Leaning in, hands on her thighs', 0, { hr: [0.5, 0, 0], sp: [0, 0, 0], ch: [-0.14, 0, 0], hd: [0, 0, 0.05] }, { hip: [0, 1.17, -0.14], ...TOG }, TH(1, -0.34), TH(-1, -0.34)),
  Q('g011', 'Hand on the collarbone', 0, T(0.06, 0, 0, 0.08, -0.08), REL, HG(1), HT(-1)),
  Q('g012', 'Lying stretch, wrists crossed', -0.15, BK, { L: LG(1, 0.02), R: RAW(0.02, 0.28, 0.9, [0.4, 1, 0.1]) }, UX(1), UX(-1), { hr: [-1.45, 0.25, 0], sp: [0, -0.12, 0], ch: [0, -0.12, 0] }),
  Q('g013', 'Over the shoulder, one heel up', PI - 0.1, T(0.1, -0.45), { L: LEG(0.03, 0), R: FREE(-0.05, -0.16, { a: [-0.05, 0.16, -0.18], k: [0, 0, 1], p: 0.7 }) }, HP(1, { a: [-0.05, 0.1, 0.08] }), HG(-1)),
  Q('g014', 'Hand at the shoulder strap', 0, T(-0.06, 0, 0, 0.12, -0.08), POPm, HG(1), OS(-1)),
  Q('g015', 'Hair flip', 0.25, T(-0.12, 0, -0.04, -0.25, -0.1), { L: FREE(0.26, 0.06, { a: [0.28, 0.07, 0.04], k: [0.5, 0.1, 1], p: 0.4 }), R: LEG(-0.04, 0) }, BH(1), OUT(-1, -0.05, -0.05)),
  Q('g016', 'Perched, wrists crossed on her knee', 0, T(0, 0, 0.03, 0, -0.04), { ...CUBE, ...SX, propY: 0.3 }, XT(1, -0.34), { ...XT(1, -0.28), k: [-1, 0, -0.5] }),
  Q('g017', 'Hand on hip, leg out', 0.1, T(0.12, 0, 0, 0, 0.04), SIDE, HP(1), HG(-1, 0.1)),
  Q('g018', 'Tiptoe, hands joined overhead', 0, T(0, 0, 0, -0.22), TOG, UJ(1), UJ(-1)),
  Q('g019', 'On her heels, hands in her lap', 0, T(), HEEL(0.05), TH(1, -0.26, { a: [-0.05, -0.28, 0.13] }), TH(-1, -0.26, { a: [0.05, -0.28, 0.13] })),
  Q('g020', 'Mermaid, hand on the floor', 0.35, T(0.1), { hip: [0.02, 0.28, -0.08], fat: 0, L: RAW(-0.04, 0.13, -0.2, [0.7, 0, 1]), R: RAW(-0.18, 0.13, -0.16, [0.6, 0, 1]) }, TH(1, -0.2), FL(-0.4, 0.1)),
  Q('g021', 'On her back, knee raised', 0.1, BK, { L: KN(1), R: LG(-1, 0.12) }, TUM(1), BH(-1)),
  Q('g022', 'Legs straight up, crossed', 0.5, { ...BK, el: 0.25 }, { L: RAW(-0.02, 1.02, 0.12, [0, 0.2, 1]), R: RAW(0.03, 1.0, 0.18, [0, 0.2, 1]) }, FL(0.4, 0.0), FL(-0.4, 0.0)),
  Q('g023', 'On her side, head on her hand', 0, SD, { R: SR, L: SL }, TOP, HH),
  Q('g024', 'Curled up, hands at the ankles', 0, { hr: [0.2, 0, 0], sp: [0.3, 0, 0], ch: [0.24, 0, 0], hd: [0.3, 0, 0.08] }, HUG, XS(1, -0.28), XS(-1, -0.32), { look: 0 }),
  Q('g025', 'Chin to the shoulder', 0.1, T(-0.06, 0.1, 0, 0.12, 0.1), Xm, LO(1, -0.08), HG(-1, 0.03)),
  Q('g026', 'Ankles crossed, hand on hip', 0, T(-0.1, 0, 0, 0, 0.05), X, HG(1), HP(-1)),
  Q('g027', 'Catwalk stride', 0, T(-0.08), WALKm, HG(1, 0.1, 0, 0.08), HG(-1, 0.1, 0, -0.08)),
  Q('g028', 'Seated, leaning back on her hands', 0, { hr: [-0.24, 0, 0], sp: [-0.06, 0, 0], ch: [-0.04, 0, 0], hd: [0, 0, 0.1] }, { ...BENCH, L: LEG(0.0, 0.62, { k: [0.1, 1, 0.6] }), R: FREE(0.04, 0.6, { a: [0.05, 0.1, 0.64], k: [-0.1, 1, 0.6], p: 0.4 }) }, FL(0.42, -0.34, 0.7), FL(-0.42, -0.34, 0.7)),
  Q('g029', 'Tall stool perch', 0, T(0.03), { ...STOOL, L: LEG(0.04, 0.55, { k: [0, 0.5, 1] }), R: FREE(-0.1, 0.4, { a: [0.0, 0.5, 0.46], k: [-0.2, 1, 0.8], p: 0.4 }) }, FL(0.3, -0.12, 0.95), TH(-1, -0.4)),
  Q('g030', 'On her forearms, hands joined', 0, FT, { L: FD(1, 0.14), R: FD(-1, 0.14) }, EL(0.06, 0.4, { k: [1, -0.6, -0.2], h: [0, 0, 0.4] }), EL(-0.06, 0.42, { k: [-1, -0.6, -0.2], h: [0, 0, 0.4] })),
  Q('g031', 'One-knee kneel, twist', -0.4, T(0, 0.15, 0.1), HALF, XT(1, -0.4, { on: 'thighL', a: [-0.04, -0.4, 0.13] }), TH(-1, -0.3)),
  Q('g032', 'Forearms resting on her head', 0, T(0.16, 0, 0, 0.05), Xm, OV(1), hd(-1, -0.02, 0.23, 0.06, [-1, 0.3, 0.05], [0, 0, 0.7])),
  Q('g033', 'Fingertips at the temple', 0, T(0.02), REL, HG(1), TM(-1), { crop: 1 }),
  Q('g034', 'Face framed in her hands', 0, T(0, 0, 0, 0.05), TOG, CK(1), CK(-1), { crop: 1 }),
  Q('g035', 'On the floor, back to the camera', PI - 0.35, T(0.03, 0.35), LOT, FL(0.36, -0.08), TH(-1, -0.4)),
  Q('g036', 'Knee pop, hand on hip', 0, T(0.13, 0, 0, 0.1, -0.05), POP, HP(1), HG(-1, 0.03)),
  Q('g037', 'Forearm on the doorframe', 0, T(-0.08, 0, 0, 0, -0.05), Xm, HP(1), OV(-1), { wall: 'R' }),
  Q('g038', 'Leaning on her elbows', 0, { hr: [0.45, 0, 0], sp: [0.05, 0, 0], ch: [-0.08, 0, 0], hd: [0, 0, 0] }, { hip: [0, 1.17, -0.12], rail: 'front', ...X }, at(0.02, 0.12, 0.36, [1, -0.8, 0]), at(-0.02, 0.15, 0.38, [-1, -0.8, 0])),
  Q('g039', 'Side lounge from behind', PI - 0.35, { hr: [-0.45, 0, 0], sp: [-0.04, 0.15, 0], ch: [-0.02, 0.25, 0], hd: [0, 0, 0] }, { ...FS, L: RAW(0.1, 0.14, 0.94, [0, 1, 0.1]), R: RAW(-0.12, 0.13, 0.9, [-0.3, 1, 0.1]) }, FL(0.3, -0.52), TH(-1, -0.08), { ry: 1.95 }),
  Q('g040', 'Side-saddle on the chair', 0.1, T(0.02), { ...CHAIR, propY: PI / 2, ...SLANT(-1) }, at(0.4, 0.14, 0.05, [0.9, 0.6, -0.4], [0.9, 0, 0]), TH(-1, -0.26)),
  Q('g041', 'Curled on her side, hand by the face', 0, { ...SD, sp: [0.05, 0, -0.1], ch: [0.05, 0, -0.08] }, { R: RAW(0.5, 0.15, -0.16, [0.6, 0, 1]), L: RAW(0.5, 0.28, -0.1, [0.6, 0.15, 1]) }, FL(-0.36, 0.34, 0.1, { k: [0.2, 1, 0], kw: 1 }), hd(-1, 0.02, 0.1, -0.02, [-0.8, -0.2, 0.5], [0.2, 0, 0.3])),
  Q('g042', 'Standing side bend', 0, { hr: [0, 0, -0.08], sp: [0, 0, -0.18], ch: [-0.04, 0, -0.2], hd: [0, 0, -0.1] }, TOG, HP(1), hd(-1, 0.02, 0.27, 0.02, [-1, 0.2, 0], [0, 0, 0.7])),
  Q('g043', 'Chaise recline', -0.15, { hr: [-0.55, 0, 0], sp: [0, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0] }, { prop: 'bench', seat: CH, propY: PI / 2, hip: [0, null, -0.1], L: RAW(0.02, 0.76, 0.96, [0, 1, 0.2]), R: RAW(-0.05, 0.7, 1.0, [0, 1, 0.2]) }, TH(1, -0.12), BH(-1), { ry: 1.0 }),
  Q('g044', 'Upright kneel, hands on thighs', 0, T(), TALL(0.045), TH(1, -0.16), TH(-1, -0.16)),
  Q('g045', 'Heel up behind, hands at the chest', 0, T(0.03), { L: LEG(0.02, 0), R: FREE(-0.1, -0.3, { a: [-0.12, 0.56, -0.36], k: [-0.1, 0, 1], p: 0.7 }) }, CL(1, 0.32), CL(-1, 0.32)),
  Q('g046', 'Arched back, hands behind her head', -0.4, { ...BK, el: 0.7, sp: [-0.12, 0, 0], ch: [-0.14, 0, 0] }, { L: LG(1), R: KN(-1, 0.42, 0.14) }, BH(1), BH(-1)),
  Q('g047', 'Up on her hands, ankles crossed', -0.5, { hip: [0, 0.16, -0.45], hr: [1.1, 0, 0], sp: [-0.5, 0, 0], ch: [-0.42, 0, 0], hd: [0, 0, 0] }, { fat: 0, L: FU(1, -0.03, 0.6), R: FU(-1, -0.03, 0.5) }, FL(0.2, 0.18, 0.1, { k: [0.4, -0.2, -1] }), FL(-0.2, 0.18, 0.1, { k: [-0.4, -0.2, -1] })),
  Q('g048', 'On her heels, hands wide behind', 0, { hr: [-0.18, 0, 0], sp: [-0.12, 0, 0], ch: [-0.1, 0, 0], hd: [-0.1, 0, -0.2] }, HEEL(0.05), FL(0.4, -0.34), FL(-0.4, -0.34)),
  Q('g050', 'Long-leg side lie', 0, SD, { R: RAW(0.42, 0.15, -0.16, [0.6, 0, 1]), L: RAW(0.88, 0.2, 0.05, [0.1, 0.4, 1]) }, { on: 'thighL', a: [0.1, -0.12, 0.06], k: [0, 1, -0.5], kw: 1, h: [0, 0, 0] }, ELB),
  Q('g051', 'Knees drawn up, from behind', PI + 0.12, { hr: [0.06, 0, 0], sp: [0.1, 0, 0], ch: [0.04, -0.12, 0], hd: [0, 0, 0] }, HUG, SH(1, -0.12, { a: [-0.12, -0.12, 0.13], lax: 1 }), SH(-1, -0.08, { a: [0.12, -0.08, 0.13], lax: 1 })),
  Q('g052', 'Hip out, hand at the neck', 0, T(0.17, 0, 0, 0.12, -0.12), Xm, NK(1), TH(-1, -0.1)),
  Q('g053', 'Deep arch, lifting her hair', 0, T(0, 0, 0, -0.32), POP, BH(1), BH(-1), { sp: [-0.12, 0, 0], ch: [-0.14, 0, 0] }),
  Q('g054', 'Holding her own arm', 0, T(0.12, 0, 0, 0.15, -0.1), Xm, OA(1), HG(-1)),
  Q('g055', 'From behind, hand on her head', PI - 0.1, T(-0.17, 0.35), { L: FREE(0.03, -0.12, { a: [0.02, 0.13, -0.12], k: [-0.2, 0, 1], p: 0.6 }), R: LEG(-0.04, 0) }, HP(1), OV(-1)),
  Q('g056', 'Sweeping her hair back', 0, T(-0.1, 0, 0, -0.3), WALKm, OV(1), OV(-1)),
  Q('g057', 'On her heels, one arm over her head', 0.1, T(-0.06, 0, 0, -0.12, -0.14), HEEL(0.05), TH(1, -0.2), OV(-1)),
  Q('g058', 'Beach recline, one knee up', 0.1, { hr: [-0.3, 0, 0], sp: [-0.1, 0, 0], ch: [-0.08, 0, 0], hd: [-0.35, 0, 0] }, { ...UPL }, FL(0.36, -0.5), FL(-0.36, -0.5)),
  Q('g059', 'Wading step', 0, T(0.05, 0, 0, 0, 0), { L: LEG(0.02, 0), R: FREE(-0.02, 0.1, { a: [0.0, 0.5, 0.1], k: [-0.1, 0.5, 1], p: 0.6 }) }, OUT(1, -0.1), OUT(-1, -0.1), { look: 0.4, hd: [0.05, 0.35, 0] }),
  Q('g060', 'Chair reversed, arms on the back', 0, { hr: [0.1, 0, 0], sp: [0.08, 0, 0], ch: [0, 0, 0], hd: [0.05, 0, 0.1] }, { prop: 'chair', propY: PI, seat: CH, hip: [0, null, -0.06], L: LEG(0.42, 0.2, { k: [0.9, 0.3, 0.8], y: 0.7 }), R: LEG(-0.42, 0.2, { k: [-0.9, 0.3, 0.8], y: -0.7 }) }, { on: 'floor', a: [-0.12, 1.2, 0.36], k: [1, -0.25, 0.1], h: [0, 0.3, 0.2] }, { on: 'floor', a: [0.12, 1.24, 0.38], k: [-1, -0.25, 0.1], h: [0, 0.3, 0.2] }),
  Q('g061', 'Kneeling on the chair', 0, { hr: [0.14, 0, 0], sp: [0.1, 0, 0], ch: [0.04, 0, 0], hd: [0.15, 0, 0.3] }, { prop: 'chair', propY: PI, hip: [0, 0.96, -0.12], L: RAW(0.07, 0.75, -0.2, [0.05, 0, 1]), R: RAW(-0.07, 0.75, -0.2, [-0.05, 0, 1]) }, HG(1), { on: 'floor', a: [0.12, 1.26, 0.24], k: [-1, -0.25, 0.1], h: [0, 0.3, 0.2] }),
  Q('g062', 'Sideways on the bench, legs over', 0.5, { hr: [-0.4, 0, 0], sp: [0, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0] }, { ...on('bench', -0.1, { propY: PI / 2 }), L: LEG(0.05, 0.5, { k: [0, 0.8, 1] }), R: LEG(-0.05, 0.5, { k: [0, 0.8, 1] }) }, TH(1, -0.34), BH(-1), { ry: 0.85 }),
  Q('g063', 'Stool, arching back', 0, { hr: [-0.12, 0, 0], sp: [-0.14, 0, 0], ch: [-0.12, 0, 0], hd: [-0.3, 0, 0] }, { ...STOOL, L: LEG(0.04, 0.62, { k: [0, 0.6, 1] }), R: FREE(-0.05, 0.34, { a: [-0.05, 0.42, 0.4], k: [-0.05, 1, 0.8], p: 0.6 }) }, FL(0.26, -0.26, 0.95), FL(-0.26, -0.26, 0.95)),
  Q('g064', 'Legs crossed, leaning forward', 0, { hr: [0.26, 0, 0], sp: [0.08, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0] }, { ...CUBE, ...SX }, XT(1, -0.4), { ...XT(1, -0.44), k: [-1, 0, -0.5] }),
  Q('g065', 'High kick', -0.6, { hr: [-0.12, 0, 0], sp: [-0.05, 0, 0], ch: [-0.04, 0, 0], hd: [0, 0, 0] }, { L: LEG(0.02, 0), R: FREE(-0.06, 0.9, { a: [-0.1, 1.3, 1.0], k: [0, 1, 0.2], p: 0.7 }) }, HP(1), at(-0.34, 0.8, 0.5, [-0.6, -1, 0])),
  Q('g066', 'Hands on her knee, heel kicked up', 0, { hr: [0.6, 0, 0], sp: [0, 0, 0], ch: [-0.16, 0, 0], hd: [0, 0, 0] }, { hip: [0, 1.17, -0.14], L: FREE(0.22, -0.4, { a: [0.4, 1.36, -0.5], k: [1, -0.4, -0.3], p: 0.7 }), R: LEG(-0.02, 0) }, XT(1, -0.44), TH(-1, -0.42, { a: [-0.03, -0.44, 0.13] })),
  Q('g068', 'Edge of the bed, shoulders up', 0, T(0, 0, 0.03, 0.05, 0.05), { ...EDGE, L: LEG(0.04, 0.42, { k: [0, 0.6, 1] }), R: LEG(-0.04, 0.42, { k: [0, 0.6, 1] }) }, FL(0.36, -0.12, 0.7), FL(-0.36, -0.12, 0.7), { look: 0.3, hd: [0.1, 0.35, 0] }),
  Q('g069', 'Kneeling, hip out, hand in hair', 0, T(0.18, 0, 0, 0, 0.12), TALL(0.05), HG(1, 0.03), BH(-1)),
  Q('g070', 'On her side, arm over her head', 0, { ...SD, sp: [0, 0, -0.06], ch: [0, 0, -0.06] }, { R: SR, L: RAW(0.42, 0.14, 0.24, [0.5, 0.6, 1]) }, hd(1, -0.05, 0.3, 0.06, [0.3, 1, 0], [0, 0, 0.5]), hd(-1, 0.06, 0.06, -0.02, [-1, 0.1, 0.3], [0.2, 0, 0.6])),
  Q('g071', 'On her front, turned to look up', -0.95, { ...FT, sp: [-0.35, 0.1, 0], ch: [-0.4, 0.14, 0], hd: [0, 0, 0] }, { L: FU(1, 0.04, 0.58), R: FD(-1) }, EL(0.14, 0.36), EL(-0.06, 0.42)),
  Q('g072', 'Side sit, hand on her shoulder', 0.2, T(0.1, 0, 0, 0.12, 0.05), MER, OS(1), FL(-0.36, -0.02)),
  Q('g073', 'Head over the edge of the bed', PI, { ...BK, el: 0.5, hr: [-1.55, 0, 0], sp: [-0.12, 0, 0], ch: [-0.16, 0, 0], hd: [-0.5, 0, 0] }, { ...BED, propY: PI / 2, propZ: 0.5, look: 0, L: KN(1, 0.44), R: KN(-1, 0.44) }, at(0.36, 0.62, -0.36, [1, 0, 0]), at(-0.36, 0.62, -0.36, [-1, 0, 0])),
  Q('g074', 'On her heels from behind, hand at the neck', PI + 0.35, T(0, -0.35), HEEL(0.08), NK(1), FL(-0.38, -0.08)),
  Q('g075', 'Floor twist, wrists crossed overhead', 0.1, { ...BK, hr: [-1.4, 0.5, 0], sp: [0, -0.24, 0], ch: [0, -0.26, 0] }, { L: RAW(0.2, 0.14, 0.72, [1, 0.3, 0.4]), R: RAW(0.05, 0.3, 0.62, [1, 0.8, 0.4]) }, UX(1), UX(-1)),
  Q('g076', 'Facing the wall, arms up', PI + 0.1, T(0.1, -0.2), { wall: 'front', L: LEG(0.02, 0), R: FREE(-0.06, -0.2, { a: [-0.05, 0.14, -0.22], k: [0, 0, 1], p: 0.7 }) }, hd(1, 0.18, 0.28, 0.16, [1, -0.3, 0], [-0.3, 0, 0]), OV(-1)),
  Q('g077', 'Foot forward, hands on her thigh', 0.15, { hr: [0.4, 0, 0], sp: [0.02, 0, 0], ch: [-0.12, 0, 0], hd: [0, 0, 0] }, { hip: [0, 1.12, -0.12], L: FREE(0.2, -0.36, { a: [0.2, 0.1, -0.38], k: [0.1, 0, 1], t: 0.5 }), R: LEG(-0.1, 0.24, { k: [-0.05, 0.1, 1] }) }, XT(1, -0.4), TH(-1, -0.4)),
  Q('g078', 'One arm reaching up', 0.1, T(0.02, 0.15, 0, -0.1, -0.05), TOG, HG(1, 0.03), U1(-1)),
  Q('g079', 'Kneeling, wrists crossed overhead', 0, T(0.05, 0, 0, -0.05), TALL(0.05), UX(1), UX(-1)),
  Q('g080', 'Leaning back, ankles crossed', 0, { hr: [-0.26, 0, 0], sp: [-0.04, 0, 0], ch: [-0.04, 0, 0], hd: [0, 0, 0.08] }, LONGX, FL(0.38, -0.44), FL(-0.38, -0.44)),
  Q('g081', 'Foot up on the cube, leaning in', -0.1, { hr: [0.24, 0, 0], sp: [0.04, 0, 0], ch: [-0.04, 0, 0], hd: [0, 0, 0] }, { prop: 'cube', propX: -0.42, propZ: 0.3, L: LEG(0.05, 0), R: FREE(-0.34, 0.3, { a: [-0.34, 0.6, 0.3], k: [-0.4, 0.6, 1], y: -0.3 }) }, HP(1), TH(-1, -0.38)),
  Q('g082', 'Side lounge, arm over her head', 0, { ...SD, hip: [-0.1, 0.2, 0], hr: [0, 0, 1.05], sp: [0, 0, -0.26], ch: [0, 0, -0.3] }, { R: RAW(0.8, 0.15, 0.0, [0.1, 0, 1]), L: RAW(0.7, 0.24, 0.12, [0.1, 0.4, 1]) }, OV(1), FL(-0.62, 0.05, 0.1, { k: [-0.2, 0, -1], kw: 1 })),
  Q('g083', 'Squat, chin on her hand', 0, { hr: [0.16, 0, 0], sp: [0.1, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0.05] }, SQ(0.055), CN(1), XT(-1, -0.5)),
  Q('g084', 'Hands at the waist, arching', 0, T(-0.1, 0, 0, -0.32), POPm, HP(1, { a: [-0.06, 0.24, 0.02] }), HP(-1, { a: [-0.06, 0.24, 0.02] }), { sp: [-0.1, 0, 0.08], ch: [-0.12, 0, 0.04] }),
  Q('g085', 'Reaching along her leg', -0.35, { hr: [0, 0, 0], sp: [0.08, 0.1, 0], ch: [0.04, 0.1, 0], hd: [0.2, 0, 0.1] }, { ...FS, L: RAW(0.12, 0.13, 0.84, [0, 1, 0.1]), R: { a: [0.0, 0, 0.42], k: [0, 1, 0.5], y: 0 } }, SH(1, -0.2), FL(-0.36, -0.14), { look: 0.4 }),
];

export const R_BOUDOIR = [
  Q('b001', 'Cheek on her arms, one heel up', -1.2, { ...FT, sp: [-0.1, 0, 0], ch: [-0.1, 0, 0], hd: [0.05, 0, 0.3] }, { ...BED, propZ: 0.2, propY: PI, L: FU(1), R: FD(-1) }, EL(-0.12, 0.34, { k: [1, -0.4, 0.2] }), EL(0.14, 0.4, { k: [-1, -0.4, 0.2] })),
  Q('b002', 'Up on her hands, looking back', PI - 0.75, { hip: [0, 0.16, -0.45], hr: [1.1, 0, 0], sp: [-0.42, 0.1, 0], ch: [-0.36, 0.16, 0], hd: [0, 0, 0] }, { ...BED, propZ: 0.2, propY: PI, fat: 0, L: FD(1), R: FD(-1) }, FL(0.24, 0.16, 0.1, { k: [0.4, 0, -1] }), FL(-0.24, 0.18, 0.1, { k: [-0.4, 0, -1] })),
  Q('b003', 'Forearm over her eyes', 0, BK, { ...BED, propZ: 0.15, L: LG(1, 0.03), R: RAW(0.05, 0.22, 0.66, [-0.7, 1, 0.1]) }, hd(1, -0.04, 0.14, 0.14, [1, 0.2, 0], [0, 0, 0.6]), TUM(-1)),
  Q('b004', 'Hugging the pillow', PI - 0.1, { ...FT, sp: [-0.06, 0, 0], ch: [-0.06, 0, 0], hd: [0, 0, 0.3], el: 0.8 }, { ...BED, propZ: 0.2, propY: PI, L: FD(1, 0.05), R: RAW(-0.6, 0.15, -0.84, [-1, -0.1, 0.8]) }, EL(0.1, 0.42, { k: [1, -0.3, 0] }), EL(-0.1, 0.42, { k: [-1, -0.3, 0] })),
  Q('b005', 'Legs up, hands by her head', PI - 0.35, { ...BK, el: 0.5 }, { ...BED, propZ: 0.15, propY: PI, L: RAW(0.02, 1.02, 0.1, [0, 0.2, 1]), R: RAW(-0.03, 1.0, 0.16, [0, 0.2, 1]) }, hd(1, 0.2, 0.14, 0.04, [1, 0, 0], [0, 0, 0.2]), hd(-1, 0.2, 0.14, 0.04, [-1, 0, 0], [0, 0, 0.2])),
  Q('b006', 'Kneeling, hand at the neck, look back', PI - 0.4, T(0, 0.35), { ...BED, propY: PI, ...TALL(0.16) }, HG(1), NK(-1)),
  Q('b007', 'Kneeling at the headboard', PI - 0.2, T(0, 0.3), { ...BED, propZ: -0.8, propY: PI, ...TALL(0.05) }, at(0.26, 0.26, 0.34, [1, -0.8, 0]), at(-0.26, 0.26, 0.34, [-1, -0.8, 0])),
  Q('b008', 'On her heels, leaning on her hands', 0.1, { hr: [0.4, 0, 0], sp: [0.06, 0, 0], ch: [-0.06, 0, 0], hd: [0, 0, -0.2] }, { ...BED, ...HEEL(0.09) }, FL(0.12, 0.42), FL(-0.12, 0.42)),
  Q('b009', 'Edge of the bed, reclined, legs crossed', 0, { hr: [-0.4, 0, 0], sp: [0, 0, 0], ch: [0, 0, 0], hd: [0, 0, 0] }, { ...EDGE, ...SX }, BH(1), BH(-1)),
  Q('b010', 'Edge of the bed, long stretch', 0, { hr: [-0.05, 0, 0], sp: [-0.08, 0, 0], ch: [-0.1, 0, 0], hd: [-0.18, 0, 0.1] }, { ...EDGE, ...S2(0.045, 0.4) }, UX(1), UX(-1)),
  Q('b011', 'Mirror selfie, hip out', 0.1, T(-0.14), POPm, hd(1, 0.05, -0.1, 0.24, [0.7, -1, 0], [-0.2, 0, 0.2]), HP(-1)),
  Q('b012', 'Mirror selfie, arm high', 0.35, T(-0.1), SIDEm, hd(1, 0.26, 0.08, 0.22, [0.8, -1, 0], [0, 0, 0]), HP(-1, { a: [-0.05, 0.1, -0.08] })),
  Q('b014', 'Both hands on her hair, from the side', PI - 0.75, T(0.12, 0.1, 0, -0.18), { L: LEG(0.03, 0), R: FREE(-0.03, -0.14, { a: [-0.03, 0.13, -0.14], k: [0, 0, 1], p: 0.6 }) }, OV(1), OV(-1), { look: 0 }),
  Q('b015', 'Holding her hair up, from behind', PI, T(0.14), { L: LEG(0.03, 0), R: FREE(0, -0.14, { a: [0, 0.13, -0.14], k: [0, 0, 1], p: 0.6 }) }, OV(1), OV(-1), { look: 0 }),
  Q('b016', 'Leaning in, hands clasped low', 0, { hr: [0.3, 0, 0], sp: [0.06, 0, 0], ch: [-0.06, 0, 0], hd: [0, 0, 0.1] }, { hip: [0, null, -0.08], ...TOG }, LO(1, -0.14), LO(-1, -0.12), { crop: 1 }),
  Q('b017', 'Chin up, hand at the neck', 0.45, T(0, 0, 0, -0.35, 0.1), REL, HG(1), NK(-1), { crop: 1, look: 0.4 }),
  Q('b018', 'Hand on her shoulder, from behind', PI, T(0, -0.4), TOG, HG(1), at(0.13, 0.4, 0.03, [-0.6, -0.8, 0.6], [0.3, 0, 0.5]), { crop: 1 }),
  Q('b019', 'Doorway stretch', 0, T(-0.14, 0, 0, 0, -0.2), Xm, hd(1, 0.36, 0.28, 0.02, [0.8, -0.6, 0], [0, 0, 0]), hd(-1, 0.4, 0.24, 0.02, [-0.8, -0.6, 0], [0, 0, 0])),
  Q('b022', 'Lying stretch, one foot down', 0.15, { ...BK, el: 0.8, hr: [-1.35, 0, 0] }, { ...BED, propZ: 0.15, L: LG(1, 0.16), R: KN(-1, 0.42, 0.18) }, UJ(1), UJ(-1)),
  Q('b024', 'Leg up, rolling her stocking', -0.1, { hr: [0.34, 0, 0], sp: [0.14, 0, 0], ch: [0.04, 0, 0], hd: [0, 0, 0] }, { L: LEG(0.04, 0), R: FREE(-0.06, 0.5, { a: [-0.16, 0.86, 0.46], k: [0.5, 1, 0.4], p: 0.4 }) }, XS(1, -0.2), SH(-1, -0.28), { ry: -0.6 }),
  Q('b025', 'Holding her heel behind', PI - 0.25, T(0.03, -0.35, 0.1), { L: FREE(0.08, -0.4, { a: [0.1, 0.72, -0.4], k: [0.05, -0.1, 1], p: 0.6 }), R: LEG(-0.02, 0) }, { on: 'side', a: [-0.02, -0.12, -0.34], k: [0.4, 0.2, -1], h: [0, 0, 0] }, OUT(-1, 0.02, 0)),
  Q('b027', 'Edge of the bed, face in her hands', 0, { hr: [0.32, 0, 0], sp: [0.16, 0, 0], ch: [0.04, 0, 0], hd: [0, 0, 0.1] }, { ...EDGE, ...S2(0.05, 0.32) }, CK(1), CK(-1)),
  Q('b028', 'Upside down, hands behind her head', PI, { ...BK, el: 0.6 }, { ...BED, propZ: 0.15, propY: PI, L: KN(1, 0.44), R: KN(-1, 0.44) }, BH(1), BH(-1)),
  Q('b029', 'Wrists crossed overhead', 0, T(0.1, 0, 0, 0, 0.04), { L: LEG(0.03, 0), R: FREE(-0.05, 0.14, { a: [-0.05, 0.06, 0.12], k: [0.15, 0, 1], p: 0.4 }) }, UX(1), UX(-1)),
  Q('b030', 'Leaning at the vanity, from behind', PI - 0.1, { hr: [0.18, 0, 0], sp: [-0.06, 0.06, 0], ch: [-0.08, 0.12, 0], hd: [0, 0, 0] }, { rail: 'front', L: LEG(0.03, 0), R: FREE(-0.04, -0.14, { a: [-0.03, 0.12, -0.14], k: [0, 0, 1], p: 0.6 }) }, hip(0.3, 0.02, 0.24, [0.6, 0, -1]), hip(-0.3, 0.02, 0.24, [-0.6, 0, -1])),
  Q('b031', 'Sitting by the bed, hand at her head', 0.2, T(0, 0, -0.06, 0.05, -0.2), { prop: 'bed', propZ: -1.62, ...UPLX }, KN_(1), HR(-1)),
  Q('b032', 'Hands behind her, one knee in', 0, T(0.03, 0, 0, 0.1), POP, BL(1), BL(-1)),
  Q('b033', 'Reclined on the pillows', 0.1, { hr: [-0.35, 0, 0], sp: [-0.04, 0, 0], ch: [-0.02, 0, 0], hd: [0, 0, -0.08] }, { ...EDGE, ...SX }, BH(1), FL(-0.4, -0.42, 0.7)),
  Q('b035', 'On her side, hand on her hip', 0, SD, { ...BED, propY: PI / 2, propX: 0.2, R: SR, L: RAW(0.42, 0.14, 0.3, [0.5, 0.6, 1]) }, TOP, HH),
  Q('b036', 'Hands in her hair, arching', 0, T(0.03, 0, 0, -0.1, 0.15), REL, HR(1), BH(-1), { crop: 1, sp: [-0.1, 0, 0], ch: [-0.14, 0, 0] }),
];
export { OK_, KN_, HP, HG, BH, NK, HR, CK, CN, TM, LIP, EAR, UJ, UX, U1, CHEER, OV, BROW, at, HT, OS, OA, WA, XA, PR, CL, OUT, TEE, FWD, hip, LO, BL, TUM, TH, XT, SH, XS, FL, EL, LEG, FREE, RAW, T, flipLegs, TOG, APART, X, REL, POP, SIDE, WALK, Xm, RELm, POPm, SIDEm, WALKm, on, CUBE, CHAIR, BENCH, EDGE, STOOL, S2, SX, SXm, S4, S4m, SLANT, SOUT, CH, FS, LOT, HUG, LONGL, LONGX, UPL, UPLX, UPm, UPXm, MER, MERm, TALL, HEEL, HALF, HALFm, SQ, BK, LG, KN, SD, SR, SL, FT, FD, FU, ELB, HH, TOP, BED, Q };
