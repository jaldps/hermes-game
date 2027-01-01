// Tuning constants for Frostline Dash
export const LANE_W = 2.1;
export const LANES = [-LANE_W, 0, LANE_W];
export const TRACK_HALF = 3.55;          // half-width of the packed sled track
export const CHUNK = 40;                 // world chunk length (units, along -Z)
export const AHEAD = 250;                // how far ahead the world is built
export const BEHIND = 30;
export const SPEED0 = 15.5, SPEEDMAX = 31, SPEED_TAU = 160;   // speed(t) = 15.5 + (31-15.5)*(1-exp(-t/160))
export const GRAV = 34, JUMP_V = 10.6, SUPER_JUMP_V = 17.5, FASTFALL_V = -24;
export const DUCK_TIME = 0.62;
export const LANE_TIME = 0.15;           // approx lane switch time
export const PLAYER_HALF_W = 0.42;
export const STUMBLE_WINDOW = 7.5;       // seconds the pursuer stays close after a stumble
export const WARN = 2.6;                 // seconds of warning before the snow train arrives, at any speed
export const ROLL_WARN = 2.3;            // the same for rolling logs
// night delivery: seconds before the door when it starts to ask, when the throw opens, and the grace after passing it
export const DOOR_ASK = 3.7, DOOR_OPEN = 1.2, DOOR_LATE = -0.1, THROW_BUFFER = 0.35;
export const FLOW_TIME = 5, FLOW_MAX = 10;   // skill combo: seconds to keep it alive, highest step
/** how fast the sled goes after `t` seconds */
export const speedAt = (t) => SPEED0 + (SPEEDMAX - SPEED0) * (1 - Math.exp(-t / SPEED_TAU));
// power-ups: what each upgrade level gives (seconds; for the shield, seconds of safety after it breaks)
export const POWERS = [
  { id: 'magnet', name: 'Magnet', does: 'Pulls coins', v: [11, 13, 15, 18, 22] },
  { id: 'shield', name: 'Ice shield', does: 'Safe after a hit', v: [1.5, 2, 2.5, 3.2, 4] },
  { id: 'x2', name: 'Double score', does: 'For', v: [14, 17, 20, 24, 30] },
  { id: 'kite', name: 'Kite', does: 'Glide for', v: [8, 9, 10, 11.5, 13] },
  { id: 'boots', name: 'Super jump', does: 'High leaps', v: [12, 14, 17, 20, 25] },
];
export const UP_COST = [350, 1300, 4500, 14500];
export const powerTimes = (up = {}) => Object.fromEntries(POWERS.map((p) => [p.id, p.v[up[p.id] || 0]]));
export const KITE_Y = 6.2;
export const COIN_SPACING = 2.4;
export const REBASE = 3000;
// characters + sleds (unlockables)
export const CHARACTERS = [
  { id: 'pip',   name: 'Pip',    price: 0,    parka: '#e8443a', parka2: '#b52a26', hat: '#ffcf3a', hat2: '#ffffff', scarf: '#2fb7c9', skin: '#ffd2b0', hair: '#6b3a22', pants: '#33426b', hatType: 'beanie', bag: '#3e8f4f' },
  { id: 'juno',  name: 'Juno',   price: 600,  parka: '#22b3a6', parka2: '#147a72', hat: '#ff7eb6', hat2: '#ffe3f0', scarf: '#ffd23f', skin: '#f2c19d', hair: '#2a1a14', pants: '#4a3a6b', hatType: 'muffs', bag: '#ff8a3d' },
  { id: 'bram',  name: 'Bram',   price: 1500, parka: '#ff9a2e', parka2: '#c4661a', hat: '#7a4a2a', hat2: '#f4e2c8', scarf: '#d93a4b', skin: '#c98a62', hair: '#1c120c', pants: '#2c3b52', hatType: 'aviator', bag: '#3a6fd8' },
  { id: 'yuki',  name: 'Yuki',   price: 3000, parka: '#f4f1ff', parka2: '#b9b0e6', hat: '#ffffff', hat2: '#ffb3d1', scarf: '#8b5cf6', skin: '#ffe0c7', hair: '#1a1a2a', pants: '#6b4fb8', hatType: 'bunny', bag: '#ff5d8f' },
  { id: 'rex',   name: 'Rex',    price: 6000, parka: '#5cc24a', parka2: '#3a8a2e', hat: '#5cc24a', hat2: '#ffe066', scarf: '#ff6b3d', skin: '#ffd2b0', hair: '#5a3a1a', pants: '#2f5a3a', hatType: 'dino', bag: '#ffe066' },
];
// each sled rides differently: speed, gravity in the air and how long the yeti stays close after a slip
export const SLEDS = [
  { id: 'classic', name: 'Toboggan',      price: 0,    wood: '#c98a4e', trim: '#8a5a2e', runner: '#d23b3b', glow: null, speed: 1, grav: 1, chase: 1, dist: 1, perk: 'All-rounder', stats: ['Speed 100%', 'Jump 0.6 s', 'Chase 7.5 s'] },
  { id: 'racer',   name: 'Red Racer',     price: 900,  wood: '#e03a3a', trim: '#ffffff', runner: '#ffd34a', glow: null, speed: 1.08, grav: 1, chase: 1, dist: 1.25, perk: 'Fast: +25% distance score', stats: ['Speed 108%', 'Jump 0.6 s', 'Chase 7.5 s'] },
  { id: 'glacier', name: 'Glacier Board', price: 2500, wood: '#8fe3ff', trim: '#e8fbff', runner: '#4fc3ff', glow: '#5fd8ff', speed: 1, grav: 1, chase: 0.6, dist: 1, perk: 'Steady: shakes the yeti sooner', stats: ['Speed 100%', 'Jump 0.6 s', 'Chase 4.5 s'] },
  { id: 'comet',   name: 'Golden Comet',  price: 5000, wood: '#ffcc3d', trim: '#fff1b8', runner: '#ff7a1a', glow: '#ffb02e', speed: 1, grav: 0.78, chase: 1, dist: 1, perk: 'Glider: longer, higher jumps', stats: ['Speed 100%', 'Jump 0.8 s', 'Chase 7.5 s'] },
];
export const MISSIONS = [
  { k: 'coins',   n: [60, 150, 300, 500],     t: 'Collect {n} coins in one run' },
  { k: 'jumps',   n: [15, 30, 50],            t: 'Jump {n} times' },
  { k: 'rolls',   n: [10, 25, 40],            t: 'Duck under {n} times' },
  { k: 'dist',    n: [500, 1200, 2500],       t: 'Sled {n} m in one run' },
  { k: 'powers',  n: [2, 4, 7],               t: 'Grab {n} power-ups' },
  { k: 'tops',    n: [3, 8, 15],              t: 'Ride on top of {n} sleigh-carts' },
  { k: 'score',   n: [5000, 15000, 40000],    t: 'Score {n} in one run' },
  { k: 'kites',   n: [1, 3],                  t: 'Glide with the kite {n} times' },
  { k: 'lanes',   n: [60, 150],               t: 'Switch lanes {n} times' },
  { k: 'close',   n: [3, 12, 30],             t: 'Make {n} close calls' },
  { k: 'hops',    n: [5, 20, 45],             t: 'Chain {n} jumps' },
  { k: 'delivered', n: [3, 10, 25],           t: 'Deliver {n} parcels' },
  { k: 'moments', n: [1, 3, 8],               t: 'Clear {n} big moments without a slip' },
];
export const MULT_MAX = 9;               // the permanent multiplier stops here, so records keep measuring skill
// daily challenges: three a day, one from each group, picked from the phone's local date
export const CHALLENGES = [
  [{ k: 'coins', n: [150, 200, 250], t: 'Collect {n} coins today' }, { k: 'dist', n: [1500, 2000, 2500], t: 'Sled {n} m today' }, { k: 'jumps', n: [25, 35, 45], t: 'Jump {n} times today' }, { k: 'rolls', n: [12, 18, 24], t: 'Duck {n} times today' }],
  [{ k: 'dist', one: 1, n: [800, 1000, 1200], t: 'Sled {n} m in one run' }, { k: 'coins', one: 1, n: [90, 120, 150], t: 'Collect {n} coins in one run' }, { k: 'powers', n: [5, 6, 8], t: 'Grab {n} power-ups today' }, { k: 'tops', n: [5, 7, 10], t: 'Ride on {n} sleigh-wagons today' }, { k: 'delivered', n: [3, 4, 6], t: 'Deliver {n} parcels today' }],
  [{ k: 'close', n: [5, 8, 12], t: 'Make {n} close calls today' }, { k: 'hops', n: [6, 9, 12], t: 'Chain {n} jumps today' }, { k: 'moments', n: [1, 2], t: 'Clear {n} big moments today' }, { k: 'drifts', n: [3, 5, 7], t: 'Drift out of danger {n} times today' }],
];
// villages to serve, one after another: deliveries needed, and the colours of their houses
export const VILLAGES = [{ n: 'Pinehollow', need: 5 }, { n: 'Candlewick', need: 8 }, { n: 'Bellmere', need: 12 }, { n: 'Lanternby', need: 16 }, { n: 'Snowdrop Hill', need: 20 }, { n: 'Starfall', need: 25 }];
export const CHALLENGE_PAY = [60, 90, 130], CHALLENGE_ALL = 120;
export const MEDALS = [{ n: 'Bronze', at: 600, pay: 40, c: '#d98a4a' }, { n: 'Silver', at: 1500, pay: 80, c: '#b9c9de' }, { n: 'Gold', at: 3000, pay: 160, c: '#ffc52e' }];
