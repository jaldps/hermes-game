// The six faces of Ridgeline: colours of each, and the two sets of proportions that hair ties and other loose pieces were drawn on.
const WOMAN = {
    legLen: 1.08, hipW: 0.112, thighLen: 0.5, shinLen: 0.5,
    thighR: [0.154, 0.076], shinR: [0.08, 0.043],
    footL: 0.22, footW: 0.09, footH: 0.09,
    waistY: 1.32, shoulderY: 1.645, shoulderW: 0.225, neckY: 1.73, neckLen: 0.1, neckR: 0.052,
    upperArm: 0.3, foreArm: 0.28, upperArmR: [0.06, 0.046], foreArmR: [0.048, 0.033], deltR: 0.07, handR: 0.05,
    shape: { bicep: 0.15, tricep: 0.1, fore: 0.25, quad: 0.3, ham: 0.4, calf: 0.65, knee: 0.16 },
    headR: 0.22, bodyR: 0.2,
    torso: [
      [0.975, 0.07, 0.06, 0], [1.03, 0.218, 0.14, -0.018], [1.11, 0.256, 0.158, -0.022], [1.19, 0.208, 0.13, -0.008],
      [1.27, 0.134, 0.096, 0.002], [1.33, 0.106, 0.083, 0.006], [1.4, 0.128, 0.096, 0.014], [1.46, 0.162, 0.123, 0.034],
      [1.525, 0.186, 0.147, 0.044], [1.585, 0.19, 0.133, 0.028], [1.645, 0.176, 0.104, 0.0], [1.7, 0.13, 0.085, -0.01], [1.745, 0.06, 0.05, -0.005],
    ],
  }, MAN = {
    legLen: 0.98, hipW: 0.14, thighLen: 0.46, shinLen: 0.44,
    thighR: [0.172, 0.104], shinR: [0.106, 0.064],
    footL: 0.29, footW: 0.13, footH: 0.11,
    waistY: 1.22, shoulderY: 1.555, shoulderW: 0.43, neckY: 1.66, neckLen: 0.07, neckR: 0.13,
    upperArm: 0.34, foreArm: 0.31, upperArmR: [0.112, 0.086], foreArmR: [0.108, 0.064], deltR: 0.15, handR: 0.084,
    shape: { bicep: 0.55, tricep: 0.45, fore: 0.6, quad: 0.7, ham: 0.4, calf: 0.75, knee: 0.14, def: 1 },
    headR: 0.218, bodyR: 0.32,
    torso: [
      [0.86, 0.1, 0.08, 0], [0.93, 0.2, 0.15, 0], [1.02, 0.212, 0.152, -0.005], [1.12, 0.198, 0.148, 0.01],
      [1.22, 0.212, 0.156, 0.02], [1.32, 0.29, 0.178, 0.025], [1.42, 0.375, 0.2, 0.03], [1.5, 0.415, 0.208, 0.02],
      [1.57, 0.4, 0.19, 0], [1.63, 0.3, 0.155, -0.02], [1.69, 0.14, 0.115, -0.01],
    ],
  };
const P = (id, name, gender, palette) => ({ id, name, gender, naturalArms: gender === 'f', palette, body: gender === 'f' ? WOMAN : MAN });
export const PEOPLE = {
  vela: P('vela', 'Vela', 'f', { skin: 0xf0cdb2, hair: 0xd23a1f, hair2: 0xff7a3a, eyes: 0x2fae66, lips: 0xd02a48, brow: 0x7a2a16, shadow: 0x8a3a4a }),
  nyx: P('nyx', 'Nyx', 'f', { skin: 0xf7d2bc, hair: 0x2c1850, hair2: 0x6a3cc0, eyes: 0xb04aff, lips: 0xa01e5e, brow: 0x22143a, shadow: 0x6a2aa8 }),
  sahra: P('sahra', 'Sahra', 'f', { skin: 0xb98a66, hair: 0xb9803a, hair2: 0xf0cf86, eyes: 0x22c0a8, lips: 0xb0343e, brow: 0x5a3a1c, shadow: 0x9a5a28 }),
  brock: P('brock', 'Brock', 'm', { skin: 0xc79a78, hair: 0x2b1a10, hair2: 0x5a3820, eyes: 0x3a78d8, brow: 0x24150c, stubble: 0x8a5a40 }),
  kaito: P('kaito', 'Kaito', 'm', { skin: 0xe9b58c, hair: 0x1b1626, hair2: 0x3a3058, eyes: 0xe0a22a, brow: 0x1b1626 }),
  bjorn: P('bjorn', 'Bjorn', 'm', { skin: 0xf2b48c, hair: 0xe0862a, hair2: 0xffb648, eyes: 0x3a8ad8, brow: 0xc0641a }),
};
