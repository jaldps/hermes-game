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
  { id: 'road1', biome: 'desert', road: true, name: 'Canyon Highway', sub: 'Desert run', seed: 19, len: 3400, skill: 0.92, pace: 0.975, feat: 0.2 },
  { id: 'pine1', biome: 'pine', road: true, name: 'Pine Pass', sub: 'Alpine road', seed: 11, len: 3500, skill: 0.93, pace: 0.985, feat: 0.2 },
  { id: 'cliff1', biome: 'village', road: true, name: 'Whitecliff Coast', sub: 'Village by the sea', seed: 23, len: 3500, skill: 0.95, pace: 1.02, feat: 0.18 },
  { id: 'ember1', biome: 'autumn', road: true, name: 'Ember Road', sub: 'Autumn woods', seed: 41, len: 3700, skill: 0.97, pace: 1.0, feat: 0.22 },
  { id: 'canyon2', biome: 'desert', road: true, name: 'Mesa Run', sub: 'Pro · long desert', seed: 71, len: 4200, skill: 1.0, pace: 1.013, feat: 0.24 },
];

/** the look of a course: its landscape, and for a road the asphalt on top of it */
const ROAD = { trail: 'road', width: 11, grade: [-0.07, 0.02] };
export const bioOf = (c) => (c.road ? { ...BIOMES[c.biome], ...ROAD } : BIOMES[c.biome]);

export const UPGRADES = [
  { id: 'speed', name: 'ENGINE', desc: 'Top speed', icon: 'speed' },
  { id: 'grip', name: 'TYRES', desc: 'Cornering grip', icon: 'grip' },
  { id: 'armor', name: 'ARMOR', desc: 'Crash damage', icon: 'armor' },
  { id: 'boost', name: 'NITRO', desc: 'Power gain', icon: 'boost' },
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
export const LEVEL = { min: 1, max: 10, start: 1, step: 0.02, pace: (l) => 0.932 + (l - 1) * 0.0058, corner: (l) => 0.97 + l * 0.01, boost: (l) => Math.min(1.3, 0.1 + l * 0.22), after: (l, r) => Math.max(1, Math.min(10, l + (r.place === 1 ? (r.lead > 40 ? 2 : 1) : r.place >= 4 ? (r.gap > 90 ? -2 : -1) : 0))) };

/** How the pack rides around the player. hi (+ hiL per level) / chase: metres ahead from which the front two / the chasing two ease off, by easeK per metre up to ease; far: beyond this they really wait; lo: metres behind from which they push; end: the last metres, where hardly anything is evened out; wait / waitEnd: pace while the player is down; form: luck of the day */
export const PACK = { hi: 20, hiL: 3, chase: 4, easeK: 0.00065, ease: 0.085, far: 190, farChase: 95, lo: -12, loChase: -35, pushK: 0.0016, push: 0.18, end: 400, wait: 0.85, waitEnd: 0.42, slower: 0.985, form: 0.03 };
/** prize at each checkpoint for the place held there */
export const CP_PAY = [30, 20, 10];
/** what a day on the road costs, in coins */
export const COSTS = { crash: 8, bust: 100, down: 30 };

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
  G: 13,                 // a little heavier than real: jumps land sooner
  top: 55, accel: 17,    // motor: top speed (m/s) and pull from a standstill; the pull fades towards the top
  ease: 1.3,             // how quickly the bike comes back to its top speed after a downhill or the nitro
  brakeA: 20, roll: 0.3,
  boostA: 20, boostT: 2.1, boostV: 1.26,
  latAcc: 20,            // grip limit (m/s^2) before drifting wide
  latV0: 4.4, latV: 0.115, // sideways speed at full lean: base + share of the speed
  leanK: 16, turnK: 14,  // how fast the bike leans in, and how fast it changes line
  slide: 4.2,            // outward drift when a corner is taken too fast
  carry: 1.1,            // share of that drift already there below the limit: a corner taken without steering ends at its outer edge
  wall: { fall: 6.5, hold: 0.7, knock: 0.1, bite: 0.03, dent: 3, grind: 6, drag: 22, slow: 18 },   // stone walls: sideways speed that throws you off, seconds you can lean on one, speed lost on contact, damage, and how fast it grinds you down
  tow: 0.07, sling: 2.2, // slipstream: higher top speed in it, and the push when pulling out of it
  offRoad: 27,           // on the shoulder the bike falls back to this speed
  drift: { min: 14, lat: 0.55, slow: 5, gain: 0.45, ang: 0.42, kick: 4 },   // brake while steering: it holds the inside of the corner, fills the bar and pays back with a push
  hop: 3.4, earn: 0.3, landSoft: 9, landHard: 14, pop: 2.6,
  start: 27,             // speed after climbing back on
};

export const POS_NAMES = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
