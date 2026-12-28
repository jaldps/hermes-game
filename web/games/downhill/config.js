// Static game data: biomes, career courses, upgrades, outfits, rivals, tuning.

export const BIOMES = {
  pine: {
    name: 'Alpine Pines', trail: 'dirt', width: 5.0,
    skyTop: '#3f7fd0', skyHor: '#cfe2ea', skyGround: '#8a9a80', fog: '#c6dae0', fogNear: 45, fogFar: 340,
    sun: '#fff0d8', sunI: 3.4, sunEl: 34, sunAz: 128, hemiSky: '#d4e8ff', hemiGnd: '#56663a', hemiI: 1.7, exposure: 1.22,
    hills: 16, wall: 4, clouds: 0.55, mountains: 'alpine', grade: [-0.13, -0.2],
    grass: ['#5e7e2e', '#4f6c26', '#6f8c38', '#80943f', '#3f5a20'], blade: ['#87aa45', '#a2c058', '#4b6a25', '#6c8f35', '#b5c46a'],
    dirt: ['#a57f55', '#967148', '#b48d61', '#87623f', '#c09a6c'], rock: ['#8d8c86', '#7a7a76', '#a3a29b', '#68686a'],
    trees: 'pine', grassTuft: 'green', flowers: true,
  },
  village: {
    name: 'Cliff Village', trail: 'cobble', width: 4.4,
    skyTop: '#2f7ee0', skyHor: '#d6ecf6', skyGround: '#c8d4d8', fog: '#d4e8f2', fogNear: 60, fogFar: 420,
    sun: '#fff6e6', sunI: 3.7, sunEl: 48, sunAz: -122, hemiSky: '#dbeeff', hemiGnd: '#b7a58a', hemiI: 1.35, exposure: 1.05,
    hills: 6, wall: 0, clouds: 0.25, mountains: 'sea', grade: [-0.12, -0.18],
    grass: ['#9a9a5a', '#86884c', '#aaa468', '#b3a273', '#7a7e44'], blade: ['#a8a85c', '#c2b86e', '#8a9248', '#d0c27c'],
    dirt: ['#cfc8bc', '#bdb5a8', '#ddd6ca', '#aaa294'], rock: ['#d8cdb8', '#c4b8a0', '#e6dcc8', '#b0a48c'],
    trees: 'olive', grassTuft: 'dry', flowers: true, houses: true,
  },
  desert: {
    name: 'Red Canyon', trail: 'sand', width: 5.4,
    skyTop: '#2c6bc4', skyHor: '#f2cfa6', skyGround: '#b07050', fog: '#e9c39c', fogNear: 50, fogFar: 380,
    sun: '#ffd9a8', sunI: 3.6, sunEl: 26, sunAz: 112, hemiSky: '#cfe0ff', hemiGnd: '#a85a34', hemiI: 1.4, exposure: 1.15,
    hills: 10, wall: 26, clouds: 0.18, mountains: 'mesa', grade: [-0.12, -0.19],
    grass: ['#cf9668', '#c2875a', '#dba97c', '#b67b52', '#e3b88f'], blade: ['#a29452', '#b8a25e', '#86803f', '#c9b070'],
    dirt: ['#dcaa7c', '#cf9b6e', '#e8bb90', '#c08b60', '#f0cba4'], rock: ['#c07c56', '#cf8f68', '#ac6b48', '#dfa882'],
    trees: 'cactus', grassTuft: 'sage', flowers: false,
  },
  autumn: {
    name: 'Autumn Woods', trail: 'dirt', width: 4.8,
    skyTop: '#5b8fcf', skyHor: '#f0dcbc', skyGround: '#8a6a4a', fog: '#dcc7a6', fogNear: 35, fogFar: 300,
    sun: '#ffd8a0', sunI: 3.3, sunEl: 24, sunAz: -108, hemiSky: '#e8dcc8', hemiGnd: '#6a4a2a', hemiI: 1.7, exposure: 1.25,
    hills: 14, wall: 3, clouds: 0.45, mountains: 'hills', grade: [-0.12, -0.19],
    grass: ['#8a6a2e', '#9a5a26', '#7a6a30', '#b0702a', '#6a5a2a'], blade: ['#a69a48', '#b8a452', '#7f8a3a', '#c48a3a', '#d0a040'],
    dirt: ['#94704e', '#846142', '#a47e58', '#745236', '#b08b64'], rock: ['#7f7a70', '#6d6a62', '#938d80', '#5a5852'],
    trees: 'autumn', grassTuft: 'fern', flowers: false, leaves: true,
  },
};

export const COURSES = [
  { id: 'road1', biome: 'desert', road: true, name: 'Canyon Highway', sub: 'Open road', seed: 19, len: 1900, skill: 0.92, pace: 1.1, feat: 0.45 },
  { id: 'pine1', biome: 'pine', name: 'Pine Ridge', sub: 'Alpine singletrack', seed: 11, len: 1450, skill: 0.84, pace: 0.890, feat: 1.0 },
  { id: 'cliff1', biome: 'village', name: 'Whitecliff Steps', sub: 'Cobbles & stairs', seed: 23, len: 1350, skill: 0.87, pace: 0.925, feat: 1.0 },
  { id: 'canyon1', biome: 'desert', name: 'Red Canyon', sub: 'Desert slickrock', seed: 37, len: 1550, skill: 0.9, pace: 0.935, feat: 1.1 },
  { id: 'ember1', biome: 'autumn', name: 'Ember Woods', sub: 'Roots & berms', seed: 41, len: 1550, skill: 0.92, pace: 0.980, feat: 1.1 },
  { id: 'pine2', biome: 'pine', name: 'Glacier Line', sub: 'Pro · alpine', seed: 53, len: 1750, skill: 0.95, pace: 0.985, feat: 1.25 },
  { id: 'cliff2', biome: 'village', name: 'Harbor Plunge', sub: 'Pro · cliff village', seed: 67, len: 1600, skill: 0.97, pace: 1.035, feat: 1.25 },
  { id: 'canyon2', biome: 'desert', name: 'Mesa Drop', sub: 'Pro · canyon', seed: 71, len: 1800, skill: 0.99, pace: 1.060, feat: 1.35 },
  { id: 'ember2', biome: 'autumn', name: 'Hollow Falls', sub: 'Pro · woods', seed: 83, len: 1800, skill: 1.01, pace: 1.083, feat: 1.35 },
];

/** the look of a course: its landscape, and for a road the asphalt on top of it */
const ROAD = { trail: 'road', width: 9.4, grade: [-0.075, -0.115] };
export const bioOf = (c) => (c.road ? { ...BIOMES[c.biome], ...ROAD } : BIOMES[c.biome]);

export const UPGRADES = [
  { id: 'speed', name: 'FRAME', desc: 'Top speed', icon: 'speed' },
  { id: 'grip', name: 'TYRES', desc: 'Cornering grip', icon: 'grip' },
  { id: 'armor', name: 'ARMOR', desc: 'Crash damage', icon: 'armor' },
  { id: 'boost', name: 'BOOST', desc: 'Power gain', icon: 'boost' },
];
export const UP_COST = [120, 260, 450, 700, 1000];
export const UP_MAX = 5;

export const PAINTS = [
  { name: 'Lava', cost: 0, frame: '#e53b1e', acc: '#1a1a1a', fork: '#f2b632', rim: '#1a1a1a' },
  { name: 'Ice', cost: 250, frame: '#e9eef2', acc: '#2aa7ff', fork: '#2aa7ff', rim: '#2aa7ff' },
  { name: 'Toxic', cost: 400, frame: '#9be81e', acc: '#111', fork: '#111', rim: '#9be81e' },
  { name: 'Midnight', cost: 550, frame: '#1f2a44', acc: '#ff7a1a', fork: '#ff7a1a', rim: '#111' },
  { name: 'Bubblegum', cost: 750, frame: '#ff5fb0', acc: '#ffffff', fork: '#ffffff', rim: '#ff5fb0' },
  { name: 'Carbon', cost: 1000, frame: '#26282c', acc: '#f2c230', fork: '#f2c230', rim: '#f2c230' },
];

/** the four rivals' form; who they are is decided at the start line (riders/lineup.js) */
/** att: how readily they try to pass; def: how readily they cover their line; risk: how often it goes wrong; temper: racer (minds its own business), hothead (starts it), grudge (never forgets), gang (hit one and the other comes too); armed: how often they bring something */
export const RIVALS = [{ name: 'A', skill: 1.0, att: 0.6, def: 0.35, risk: 0.5, temper: 'racer' }, { name: 'B', skill: 0.985, att: 1, def: 0.3, risk: 1.1, temper: 'hothead', armed: 0.7 }, { name: 'C', skill: 0.975, att: 0.5, def: 1, risk: 0.7, temper: 'gang', armed: 0.55 }, { name: 'D', skill: 0.965, att: 0.9, def: 0.6, risk: 1.3, temper: 'gang', armed: 0.35 }, { name: 'E', skill: 0.955, att: 0.7, def: 0.5, risk: 0.9, temper: 'grudge', armed: 0.2 }];
/** Rival level 1 to 10: set before the start by how the last races went, shown to the player, and never touched during a race. */
export const LEVEL = { min: 1, max: 10, start: 4, step: 0.02, pace: (l) => 1 + (l - 4) * 0.02, corner: (l) => 1 + (l - 4) * (l < 4 ? 0.05 : 0.01), boost: (l) => Math.min(1.3, 0.1 + l * 0.22), after: (l, r) => Math.max(1, Math.min(10, l + (r.place === 1 ? (r.lead > 40 ? 2 : 1) : r.place >= 4 ? (r.gap > 90 ? -2 : -1) : 0))) };

/** what a day on the road costs, in coins */
export const COSTS = { crash: 12, bust: 120, down: 30 };

/** one side goal per race, worth extra prize money */
export const GOALS = [
  { trail: true, name: 'Hop over 3 logs', pay: 80, n: 3, get: (r) => r.stats.hops },
  { name: 'Land 4 tricks', pay: 80, n: 4, get: (r) => r.stats.tricks },
  { name: 'Knock 1 rival off', pay: 90, n: 1, get: (r) => r.stats.downs, race: true },
  { trail: true, name: 'Ride 3 berms', pay: 70, n: 3, get: (r) => r.stats.berms },
  { name: '3 perfect jumps', pay: 80, n: 3, get: (r) => r.stats.pops },
  { name: 'Drift out of 3 corners', pay: 80, n: 3, get: (r) => r.stats.drifts },
  { name: 'Knock 2 rivals off', pay: 120, n: 2, get: (r) => r.stats.downs, race: true, road: true },
  { name: 'Take a weapon from a rival', pay: 100, n: 1, get: (r) => r.stats.grabs, race: true, road: true },
  { name: 'Shake off the patrol', pay: 120, n: 1, get: (r) => r.stats.escapes, race: true, road: true, only: true },
  { name: 'Finish without crashing', pay: 90, n: 1, get: (r) => (r.player.finished && !r.player.crashes ? 1 : 0) },
];
GOALS.forEach((g) => { g.test = (r) => g.get(r) >= g.n; });
/** Sponsors (invented brands): one at a time. The perk works while they sponsor you; their goal counts over several races and grows after each deal. */
export const SPONSORS = [
  { id: 'kurvanti', name: 'Kurvanti Tyres', col: ['#e0246a', '#ffffff'], perk: 'More grip in corners', up: { grip: 1 }, goal: 'Drift out of corners', n: 6, pay: 260, get: (r) => r.stats.drifts },
  { id: 'brumbix', name: 'Brumbix Energy', col: ['#1fa857', '#fff27a'], perk: 'Start with 2 boosts', power: 2, goal: 'Use boosts', n: 10, pay: 240, get: (r) => r.stats.boosts },
  { id: 'pikkaro', name: 'Pikkaro Helmets', col: ['#1f6fe0', '#ffffff'], perk: 'Crashes do less damage', up: { armor: 2 }, goal: 'Finish races without a crash', n: 2, pay: 280, get: (r) => (r.player.finished && !r.player.crashes ? 1 : 0) },
  { id: 'valdrisk', name: 'Valdrisk Gear', col: ['#ff7a1a', '#14203a'], perk: '20% more prize money', prize: 1.2, goal: 'Finish in the top 3', n: 3, pay: 320, get: (r) => (r.mode !== 'show' && r.player.finished && r.place <= 3 ? 1 : 0) },
  { id: 'trompazo', name: 'Trompazo Gloves', col: ['#7a2be0', '#ffe14a'], perk: 'Your hits land harder', up: { fist: 1 }, goal: 'Knock rivals off', n: 4, pay: 280, get: (r) => r.stats.downs },
];
export const DEAL_MAX = 5;
/** what sponsor s asks and pays at level l (0 = the first deal) */
export const dealOf = (s, l) => { const k = 1 + 0.5 * Math.min(l, DEAL_MAX - 1); return { n: Math.round(s.n * k), pay: Math.round((s.pay * k) / 10) * 10 }; };
export const MODES = [
  { id: 'race', name: 'Race', sub: 'First to the finish' },
  { id: 'out', name: 'Knockout', sub: 'Last at each checkpoint is out' },
  { id: 'show', name: 'Trick show', sub: 'Alone, for points' },
];
/** trick show: points for 1, 2 and 3 stars, per kilometre */
export const SHOW = [2500, 6000, 11000];

export const TUNE = {
  G: 13,                 // a little heavier than real: jumps land sooner and the wheels are back on the trail for the next turn
  drag: 0.0028,         // aero drag coefficient (per m)
  roll: 0.3,           // rolling resistance m/s^2
  pedalV: 15.5,          // rider pedals below this speed
  pedalA: 4,
  brakeA: 9.5,
  boostA: 9, boostT: 2.1, boostV: 1.36,
  latAcc: 11,          // grip limit (m/s^2) before drifting wide
  latV0: 3.8, latV: 0.17, // sideways speed at full lean: base + share of the speed
  leanK: 16, turnK: 14,  // how fast the bike leans in, and how fast it changes line
  slide: 4.2,           // outward drift when a corner is taken too fast
  offTrailA: 2.6,
  drift: { min: 9, lat: 0.55, slow: 2.4, gain: 0.45, ang: 0.42, kick: 1.8 },   // brake while steering: it holds the inside of the corner, fills the bar and pays back with a push
  hop: 3.2, earn: 0.42, landSoft: 4.6, landHard: 9.5, pop: 3.6,
  trickT: 0.62,
};

export const POS_NAMES = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
