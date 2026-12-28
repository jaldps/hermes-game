// The tanks and their kits: names, stats, prices, paint. Ids are save data: never rename one.
// kit: { id, char, name, type (perk), price, mods, perkText, look: { a, b, c (camouflage), pattern, trim, seed } }
const T = (id, name, title, price, stats, look, blurb) => ({ id, name, title, price, stats, palette: { skin: look.a, hair: look.b, hair2: look.trim, eyes: 0xffeebb }, look, blurb });
export const CHARACTERS = [
  T('falcon', 'Falcon', 'Light Howitzer', 0, { hp: 95, move: 1.08, windResist: 0, drawSpeed: 1.1 }, { a: 0x6f8a3f, b: 0x3d5a2c, trim: 0xe0a83a }, 'Quick to load and easy to steer. The gun every crew learns on.'),
  T('bulwark', 'Bulwark', 'Heavy Tank', 0, { hp: 112, move: 0.92, windResist: 0.12, drawSpeed: 0.95 }, { a: 0xb7473a, b: 0x7d2b28, trim: 0x4a4f59 }, 'Thick plates and a thicker barrel. Slow, stubborn and hard to push.'),
  T('tempest', 'Tempest', 'Rocket Artillery', 1600, { hp: 92, move: 1.0, windResist: 0.12, drawSpeed: 1.0 }, { a: 0x44508c, b: 0x2a2f5e, trim: 0x59d8ff }, 'Eight tubes and a weather radar. It reads the wind before it answers.'),
  T('viper', 'Viper', 'Tank Destroyer', 1500, { hp: 90, move: 1.15, windResist: 0.05, drawSpeed: 1.06 }, { a: 0x2f3a3d, b: 0x1c2326, trim: 0xd8483a }, 'Low, fast and built around one very long gun.'),
  T('dunefox', 'Dunefox', 'Desert Scout', 1400, { hp: 100, move: 1.12, windResist: 0.1, drawSpeed: 1.0 }, { a: 0xd9b36c, b: 0xa87a42, trim: 0x2f9aa0 }, 'Six wheels, spare fuel and no fear of sand.'),
  T('mammoth', 'Mammoth', 'Siege Mortar', 1800, { hp: 118, move: 0.88, windResist: 0.15, drawSpeed: 0.92 }, { a: 0x8fa3b4, b: 0x5d7183, trim: 0xe8783a }, 'A snow plough at the front and a mortar as wide as a barrel of tar.'),
];
const K = (char, id, name, type, price, mods, perkText, look) => ({ id: `${char}_${id}`, char, name, type, price, mods, perkText, look });
export const OUTFITS = [
  K('falcon', 'woodland', 'Woodland Gunner', 'gunnery', 0, { headshot: 0.25, direct: 0.25 }, '+25% turret and direct hits', { a: 0x7d9446, b: 0x3f5d2e, c: 0x5b4630, pattern: 'blotch', trim: 0xe0a83a, seed: 1 }),
  K('falcon', 'skywatch', 'Skywatch Optics', 'optics', 900, { windResist: 0.3, preview: 0.6 }, '+30% wind resist, longer aim guide', { a: 0x7fa6c9, b: 0x4f7aa3, c: 0xdfe8ee, pattern: 'digital', trim: 0xf2c14a, seed: 2 }),
  K('falcon', 'courier', 'Rapid Courier', 'engine', 800, { move: 0.28, delay: -0.12 }, '+28% move, faster turns', { a: 0xe9e4d6, b: 0xd8483a, c: 0x2b3a55, pattern: 'racing', trim: 0x2b3a55, seed: 0 }),
  K('bulwark', 'runner', 'Factory Runner', 'engine', 0, { move: 0.3, delay: -0.12 }, '+30% move, faster turns', { a: 0xc24a3c, b: 0x8c302c, c: 0xe8dcc0, pattern: 'racing', trim: 0x474c56, seed: 0 }),
  K('bulwark', 'iron', 'Iron Bulwark', 'armor', 1200, { hp: 25, knockback: -0.35, move: -0.15 }, '+25 HP, -35% knockback', { a: 0x6c747f, b: 0x4c535d, c: 0x8c949e, pattern: 'splinter', trim: 0xc9a24a, seed: 3 }),
  K('bulwark', 'breach', 'Breach Gun', 'gunnery', 1000, { headshot: 0.2, direct: 0.3 }, '+20% turret, +30% direct hits', { a: 0x4f5b3a, b: 0x2f3826, c: 0xa8783e, pattern: 'tiger', trim: 0xe0702c, seed: 4 }),
  K('tempest', 'radar', 'Night Radar', 'optics', 0, { windResist: 0.25, preview: 0.7 }, '+25% wind resist, longer aim guide', { a: 0x46558f, b: 0x2b3263, c: 0x6d84c4, pattern: 'digital', trim: 0x59d8ff, seed: 5 }),
  K('tempest', 'rocketeer', 'Rocketeer', 'gunnery', 1100, { headshot: 0.2, direct: 0.3 }, '+20% turret, +30% direct hits', { a: 0xe08a34, b: 0x34373f, c: 0xf2e3c2, pattern: 'splinter', trim: 0xffd24a, seed: 6 }),
  K('tempest', 'stormplate', 'Storm Plate', 'armor', 1300, { hp: 22, knockback: -0.3, move: -0.12 }, '+22 HP, -30% knockback', { a: 0x5f6f86, b: 0x3a465c, c: 0x9fb6d4, pattern: 'blotch', trim: 0xb48cff, seed: 7 }),
  K('viper', 'ambush', 'Ambush', 'gunnery', 0, { headshot: 0.3, direct: 0.15 }, '+30% turret, +15% direct hits', { a: 0x465443, b: 0x242c2a, c: 0x7c7a4e, pattern: 'tiger', trim: 0xd8483a, seed: 8 }),
  K('viper', 'lacquer', 'Lacquer Plate', 'armor', 1300, { hp: 20, knockback: -0.3, move: -0.12 }, '+20 HP, -30% knockback', { a: 0xa3262c, b: 0x1d1f24, c: 0xd9a441, pattern: 'splinter', trim: 0xd9a441, seed: 9 }),
  K('viper', 'longsight', 'Long Sight', 'optics', 1000, { windResist: 0.25, preview: 0.5 }, '+25% wind resist, longer aim guide', { a: 0xd8d5c8, b: 0x7f8c86, c: 0x3f5d5c, pattern: 'digital', trim: 0x39b0a0, seed: 10 }),
  K('dunefox', 'ranger', 'Dune Ranger', 'gunnery', 0, { headshot: 0.25, direct: 0.2 }, '+25% turret, +20% direct hits', { a: 0xddb871, b: 0xa9793f, c: 0x7c5a34, pattern: 'blotch', trim: 0x2f9aa0, seed: 11 }),
  K('dunefox', 'mirage', 'Mirage Optics', 'optics', 1000, { windResist: 0.3, preview: 0.4 }, '+30% wind resist, longer aim guide', { a: 0xe9d9b4, b: 0xc78f8a, c: 0x9fb8b4, pattern: 'digital', trim: 0xc2527a, seed: 12 }),
  K('dunefox', 'oasis', 'Oasis Runner', 'engine', 800, { move: 0.28, delay: -0.14 }, '+28% move, faster turns', { a: 0x2f9a96, b: 0xf0e2bd, c: 0xe8783a, pattern: 'racing', trim: 0xe8783a, seed: 0 }),
  K('mammoth', 'fjord', 'Fjord Plate', 'armor', 0, { hp: 18, knockback: -0.25, move: -0.1 }, '+18 HP, -25% knockback', { a: 0x8fa3b4, b: 0x5a6f82, c: 0xe6edf2, pattern: 'splinter', trim: 0xe8783a, seed: 13 }),
  K('mammoth', 'frost', 'Frost Optics', 'optics', 1100, { windResist: 0.22, preview: 0.45 }, '+22% wind resist, longer aim guide', { a: 0xeef3f6, b: 0xb4c6d4, c: 0x7f9bb0, pattern: 'blotch', trim: 0x3f8fd6, seed: 14 }),
  K('mammoth', 'longhaul', 'Longhaul Engine', 'engine', 900, { move: 0.25, delay: -0.1 }, '+25% move, faster turns', { a: 0xf0b32e, b: 0x2b2e35, c: 0xf4ead0, pattern: 'racing', trim: 0x2b2e35, seed: 0 }),
];
