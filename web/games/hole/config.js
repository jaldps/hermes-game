// Sinkhole City — tuning + content tables
export const ROUND_TIME = 120;

// City grid (world units ~ metres)
export const CITY = {
  NX: 7, NZ: 7,
  BLOCK: 26,     // block (incl. sidewalk) size
  ROAD: 9,       // road width
  WALK: 3.2,     // sidewalk width inside a block
  CURB_H: 0.16,  // block raised height
  BORDER: 9,     // promenade strip around the city
};
CITY.PITCH = CITY.BLOCK + CITY.ROAD;
CITY.SPAN = CITY.NX * CITY.PITCH + CITY.ROAD;          // road-to-road extent
CITY.X0 = -CITY.SPAN / 2;                              // first road starts here
CITY.HALF = CITY.SPAN / 2 + CITY.BORDER;               // platform half extent

// Hole growth: discrete levels, radius per level, mass needed per level
export const HOLE = {
  R0: 0.95,
  LEVEL_GROWTH: 1.165,
  MAX_LEVEL: 19,
  GROW: 0.21,            // fraction of swallowed footprint area added to the hole's area
  FIT: 0.94,             // object size must be < r*FIT to fall in
  SPEED_BASE: 7.2,
  SPEED_PER_R: 0.45,
  EAT_HOLE_RATIO: 1.22,  // radius ratio required to eat another hole
};
export const MODES = { classic: 'Classic', standing: 'Last Hole Standing', bite: 'Last Bite' };
// Growth keeps pace with the clock, so every round length reaches the big pieces at the end
export const TEMPO = { 60: 1.85, 90: 1.25, 120: 1, 180: 0.78 };

// The tide. Every stage is [seconds into the round when the siren sounds, half-size of the area that stays dry].
// The water waits `warn` seconds and then advances at SPEED, slower than the slowest hole, so it can always be outrun.
const RING = k => CITY.SPAN / 2 - k * CITY.PITCH;   // dry half-size once k rings of blocks are under water
export const TIDE = {
  SPEED: 6.5, LEVEL: 0.42, SEA: -1.1,
  GRACE: 1.5, SHRINK: 1.5,         // a hole in the water: seconds before it starts losing sizes, seconds per size lost
  DROWN: 6,                        // Last Hole Standing: seconds in the water before the hole is swept away
  SWEEP: 2.4,                      // king tide (Last Hole Standing): the smallest hole is swept away every so many seconds
  WARN: { 60: 8, 90: 10, 120: 12, 180: 12 },
  CALM: { 60: [[20, RING(1)]], 90: [[24, RING(1)], [54, RING(2)]], 120: [[30, RING(1)], [64, RING(2)]], 180: [[40, CITY.HALF - 18], [76, RING(1)], [114, RING(2)]] },
  // Last Bite: the sea leaves only the block of the great spire, so that is where the last bite is taken
  BITE: { 60: [[8, RING(1)], [21, RING(2)], [35, RING(3)]], 90: [[16, RING(1)], [36, RING(2)], [56, RING(3)]], 120: [[24, RING(1)], [50, RING(2)], [76, RING(3)]], 180: [[40, RING(1)], [80, RING(2)], [122, RING(3)]] },
  STANDING: { 60: [[4, RING(1)], [18, RING(2)], [32, RING(3)]], 90: [[12, RING(1)], [34, RING(2)], [56, RING(3)]], 120: [[20, RING(1)], [50, RING(2)], [78, RING(3)]], 180: [[30, RING(1)], [74, RING(2)], [118, RING(3)]] },
  KING: { 60: 48, 90: 74, 120: 100, 180: 158 },   // Last Hole Standing only: the water takes everything
};
// Seconds into the round when the three great pieces are announced
export const FEAST = { 60: 34, 90: 56, 120: 72, 180: 122 };

// Leagues: rivals get better, grow faster and hunt you more. `need` points promote you (1st +3, 2nd +2, 3rd +1, 6th or worse -1)
export const LEAGUES = [
  { name: 'PUDDLE', color: '#7fd0f5', skill: [0.25, 0.55], grow: 0.76, hunt: 0 },
  { name: 'POTHOLE', color: '#8fe36b', skill: [0.32, 0.64], grow: 0.81, hunt: 0.1 },
  { name: 'CRATER', color: '#ffd23f', skill: [0.38, 0.72], grow: 0.85, hunt: 0.22 },
  { name: 'CANYON', color: '#ff9a4d', skill: [0.44, 0.77], grow: 0.88, hunt: 0.35 },
  { name: 'ABYSS', color: '#ff6fb1', skill: [0.5, 0.82], grow: 0.9, hunt: 0.5 },
];
export const LEAGUE_NEED = 6;
// Lightning pads: roll over one and the hole moves SPEED times faster for TIME seconds
export const BOOST = { COUNT: 16, SPEED: 1.6, TIME: 5, RESPAWN: 10, RADIUS: 2.3 };
export function levelRadius(L) { return HOLE.R0 * Math.pow(HOLE.LEVEL_GROWTH, L - 1); }
export function levelMass(L) { const a = levelRadius(L), b = levelRadius(L + 1); return Math.PI * (b * b - a * a) / HOLE.GROW; }
export function objectMass(size) { return Math.max(0.32, 3.2 * size * size); }

// Skins: rim styles (style index used by the rim shader)
export const SKINS = [
  { id: 'classic', name: 'Classic', price: 0, a: '#2f8cff', b: '#8fd0ff', style: 0 },
  { id: 'sunset', name: 'Sunset', price: 150, a: '#ff6a3d', b: '#ffcf5a', style: 1 },
  { id: 'toxic', name: 'Toxic', price: 300, a: '#59e000', b: '#e9ff6a', style: 2 },
  { id: 'candy', name: 'Candy', price: 450, a: '#ff4fa3', b: '#ffffff', style: 3 },
  { id: 'galaxy', name: 'Galaxy', price: 700, a: '#6a3dff', b: '#ff7ae6', style: 4 },
  { id: 'lava', name: 'Lava', price: 900, a: '#ff2a00', b: '#ffb000', style: 5 },
  { id: 'gold', name: 'Royal Gold', price: 1300, a: '#d9a521', b: '#fff1a8', style: 6 },
  { id: 'rainbow', name: 'Prism', price: 2000, a: '#ff3d6e', b: '#3dd6ff', style: 7 },
];

export const BOT_NAMES = ['Mango', 'Kraken', 'Zippy', 'Luna', 'Boltz', 'Pixel', 'Nova', 'Tacocat', 'Rubi', 'Gizmo', 'Yeti', 'Comet', 'Sushi', 'Wombat', 'Vortex', 'Pebble'];
export const BOT_COLORS = ['#ff4d4d', '#ffb02e', '#3ddc84', '#b46bff', '#ff5fb8', '#22d3ee', '#f5e04a', '#ff7a3d', '#8b9cff'];
export const NUM_BOTS = 7;

// Palette — warm, sunny, saturated
export const PAL = {
  walls: ['#f2a07b', '#f6c873', '#9fd8c8', '#b9a7e8', '#f4e3c3', '#ef8f8f', '#8ec5ef', '#f0b5cf', '#c9e08f', '#e9d1a6', '#ffd6a0', '#a5e0e4'],
  office: ['#7fb6e6', '#93c9d6', '#a7b9e8', '#c7d8e8', '#86c3b8'],
  roofs: ['#c75b4a', '#4f6ea8', '#6b7d5a', '#a8563f', '#5b5f73', '#d27a46'],
  cars: ['#e8433f', '#2f7de1', '#f7c531', '#ffffff', '#3a3f4a', '#35b26b', '#ff8a2a', '#9b5de5', '#e5e5e5', '#18a7c9'],
  shirts: ['#ff5a5f', '#3fa7ff', '#ffd23f', '#43d17a', '#b06bff', '#ff8c42', '#ffffff', '#2b2d42', '#ff70a6', '#20c4b5'],
  pants: ['#2b3a67', '#3d3d3d', '#6b4f3a', '#1f4e79', '#4a4a6a', '#7a7a7a', '#22303c'],
  foliage: ['#5fb83a', '#4ea832', '#78c443', '#3f9a3a', '#8acb4a', '#69b548'],
};
