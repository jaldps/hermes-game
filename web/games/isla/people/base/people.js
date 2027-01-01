// The faces of Ridgeline: name and colours of each, and the two sets of proportions that hair ties and other loose pieces were drawn on.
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
const P = (g, id, name, palette, photo) => ({ id, name, gender: g, naturalArms: g === 'f', palette, photo, body: g === 'f' ? WOMAN : MAN });
/** photo: this face has its own picture of skin, brows and lips (skin_<id>.jpg); the others share one picture of plain skin. 2: brows drawn over it */
export const PEOPLE = {
  natural: P('f', 'natural', 'Sofia', { skin: 0xd3987e, hair: 0x4a3020, eyes: 0x4a3524, lips: 0xa04c48, brow: 0x34190c, shadow: 0x6a4a40 }, 1),
  noelle: P('f', 'noelle', 'Noelle', { skin: 0xb88f71, hair: 0x9a6a3c, eyes: 0x7a8a6a, lips: 0xc06a64, brow: 0x6e5232, shadow: 0x6a4a40 }, 1),
  anna: P('f', 'anna', 'Anna', { skin: 0x8e6354, hair: 0x2a1c14, eyes: 0x4a3020, lips: 0xa8584c, brow: 0x20140c, shadow: 0x4a302a }, 1),
  alina: P('f', 'alina', 'Mei', { skin: 0xcda48c, hair: 0x1a1412, eyes: 0x3a2418, lips: 0xb8606a, brow: 0x140e0c, shadow: 0x6a4a40 }, 1),
  walking: P('f', 'walking', 'Marisol', { skin: 0xbe9079, hair: 0x5a2f1a, eyes: 0x4a3020, lips: 0xb05a54, brow: 0x34190c, shadow: 0x6a4a40 }, 1),
  kira: P('f', 'kira', 'Kira', { skin: 0x805342, hair: 0x141218, eyes: 0x5a4a30, lips: 0xb0605c, brow: 0x100e14, shadow: 0x4a302a }, 1),
  amara: P('f', 'amara', 'Amara', { skin: 0x623f31, hair: 0x141218, eyes: 0x2a1810, lips: 0x9a4a40, brow: 0x100e14, shadow: 0x3a201a }, 2),
  plain: P('m', 'plain', 'Marco', { skin: 0xc48e6a, hair: 0x5a2f1a, eyes: 0x5a4a30, brow: 0x34190c, stubble: 1 }),
  h1: P('m', 'h1', 'Kofi', { skin: 0x6e4630, hair: 0x141218, eyes: 0x2a1810, brow: 0x100e14 }),
  h2: P('m', 'h2', 'Kenji', { skin: 0xd0a482, hair: 0x141218, eyes: 0x3a2214, brow: 0x100e14 }),
  h3: P('m', 'h3', 'Davi', { skin: 0x966448, hair: 0x141218, eyes: 0x4a3018, brow: 0x100e14, stubble: 1 }),
  h4: P('m', 'h4', 'Nico', { skin: 0xdcab88, hair: 0x9a6a3c, eyes: 0x5a7896, brow: 0x5a4028 }),
  h5: P('m', 'h5', 'Bjorn', { skin: 0xdcab88, hair: 0x5a2f1a, eyes: 0x4a6a80, brow: 0x34190c, stubble: 1 }),
};
