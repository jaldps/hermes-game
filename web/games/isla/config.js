// Sobrevive a la isla: every number of the game lives here. Distances in metres, times in seconds.
export const ISLAND = { cx: 0, cd: -21, r: 21 };          // round island; its shore touches d = 0 in front of the player
export const SEA = { halfW: 34, max: 78, goal: 60 };      // playable width, where the outer current pushes back, and the buoy
export const PLAYER = { swim: 2.7, sprint: 1.5, slow: 0.45, accel: 5, turn: 7, breath: 5, breathBack: 0.75, reach: 0.95, loadSlow: 0.32 };

// Fish of the first sea. band: distance from land where they live · flee: how soon they bolt · str: needed to win the fight
export const FISH = [
  { id: 'sardine', band: [1.5, 15], n: 20, school: 5, len: 0.34, coins: 1, smell: 0.5, weight: 0.5, str: 0.2, speed: 1.5, flee: 1.7, calm: 1.6 },
  { id: 'mullet',  band: [8, 30],   n: 9,  school: 1, len: 0.5,  coins: 4, smell: 0.9, weight: 0.8, str: 1.0, speed: 2.2, flee: 2.3, calm: 1.5 },
  { id: 'snapper', band: [22, 50],  n: 8,  school: 1, len: 0.75, coins: 14, smell: 1.4, weight: 1.3, str: 1.9, speed: 2.9, flee: 2.7, calm: 1.4 },
  { id: 'grouper', band: [40, 72],  n: 5,  school: 1, len: 1.15, coins: 48, smell: 2.1, weight: 2.3, str: 3.2, speed: 2.2, flee: 2.2, calm: 1.6 },
];
export const LUCK = { chance: 0.07, mult: 4 };            // a fish with a surprise in its belly (it shines a little)

// The shark. It is an animal in the water, never a hidden timer: unaware -> curious -> stalk -> sink (the warning) -> charge
export const SHARK = {
  spawn: 25, curiousR: 12, stalkR: 7.2, cruise: 3.4, circle: 3.0,
  aware: { base: 0.012, perMetre: 0.0011, perSmell: 0.014, sprint: 0.035, fight: 0.03, fade: 0.05 },
  curious: [5, 8], stalk: [2.6, 5.2], sink: 1.5,
  minWarning: 3,                                          // never bites sooner than this after the fin goes down
  charge: 7.4, chargeTime: 7, turn: 1.5, bite: 1.15, rest: [6, 9], baitTime: 5.5, leave: 9,
};
/** Three sharks for the prototype: the owner picks the one that feels right. */
export const MOODS = { calm: { aware: 0.75, charge: 0.9, turn: 0.9 }, normal: { aware: 1, charge: 1, turn: 1 }, fierce: { aware: 1.5, charge: 1.15, turn: 1.15 } };

// Six upgrades. Price = cost * grow^level, rounded.
export const UPGRADES = [
  { id: 'arms',  cost: 4,  grow: 2.0, max: 7 },          // wins fights sooner, grabs from farther
  { id: 'legs',  cost: 4,  grow: 1.92, max: 8 },           // swims faster
  { id: 'lungs', cost: 6,  grow: 2.0, max: 6 },           // more breath for sprinting
  { id: 'bag',   cost: 9,  grow: 2.35, max: 5 },          // carries one more fish
  { id: 'knife', cost: 12,  grow: 2.0, max: 6 },           // finds more coins in each belly
  { id: 'eyes',  cost: 9,  grow: 2.1, max: 4 },           // notices the shark from farther away and earlier
];
export const price = (u, level) => Math.round(u.cost * Math.pow(u.grow, level));
export function statsOf(lv) {
  return {
    strength: 1 + 0.42 * lv.arms, reach: PLAYER.reach + 0.07 * lv.arms,
    swim: PLAYER.swim * (1 + 0.065 * lv.legs), breath: PLAYER.breath * (1 + 0.24 * lv.lungs),
    bag: 2 + lv.bag, coins: 1 + 0.16 * lv.knife, sight: 13 + 5 * lv.eyes,
  };
}
export const noLevels = () => Object.fromEntries(UPGRADES.map((u) => [u.id, 0]));
