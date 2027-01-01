// Life on the island: hunger, thirst, fire, rain, nights and days. Pure rules, no graphics. Nothing here can kill you:
// an empty stomach only makes you weaker, and everything that runs low can be found again within reach of the beach.
import { DAY, NIGHT, NEED, MEAT, WOOD, RUN, RAIN, STILL, CATCHER, FIRE, HUT, BUILD, FISH } from './config.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const freshCamp = () => ({ day: 1, hour: DAY.start, food: 55, water: 70, tank: 8, wood: 1, meat: 0, still: 0, catcher: 0, fire: 0, hut: 0, rainAt: 99, rainFor: 0, dry: 0, rested: 0, tired: false, t: 0 });

export class Camp {
  constructor(data, rng = Math.random) { this.c = data; this.r = rng; }
  get night() { return this.c.hour >= DAY.dusk; }
  get raining() { const c = this.c; return c.hour >= c.rainAt && c.hour < c.rainAt + c.rainFor; }
  /** 0..1, grows during the two hours before the rain: a darkening sky is a forecast anyone can read. */
  get clouds() { const c = this.c; return this.raining ? 1 : clamp(1 - (c.rainAt - c.hour) / 2, 0, 1) * (c.hour < c.rainAt ? 1 : 0) || (c.hour >= c.rainAt ? clamp(1 - (c.hour - c.rainAt - c.rainFor), 0, 1) : 0); }
  get tankMax() { return STILL[this.c.still].tank + CATCHER[this.c.catcher].tank; } get woodMax() { return HUT[this.c.hut].wood; } get meatMax() { return HUT[this.c.hut].meat; }
  get bonus() { return 1 + Math.min(RUN.max, RUN.perDay * (this.c.day - 1)); }
  /** How you feel: multiplies your stats. Well fed and watered is a real advantage, empty is a real handicap. */
  condition() {
    const c = this.c, f = c.food >= NEED.good ? 1.06 : c.food >= NEED.low ? 1 : 0.8 + 0.2 * c.food / NEED.low, w = c.water >= NEED.good ? 1.12 : c.water >= NEED.low ? 1 : 0.7 + 0.3 * c.water / NEED.low;
    return { swim: f, strength: c.food >= NEED.low ? (c.food >= NEED.good ? 1.08 : 1) : 0.75 + 0.25 * c.food / NEED.low, breath: w * (1 + c.rested) * (c.tired ? 0.75 : 1) };
  }
  world() { return { night: this.night, aware: this.night ? NIGHT.aware : 1, coins: this.bonus * (this.night ? NIGHT.coins : 1) }; }
  _hours(h, levels, asleep) {
    const c = this.c, k = asleep ? NEED.asleep : 1; c.food = Math.max(0, c.food - (NEED.food + NEED.perLevel * levels) * h * k); c.water = Math.max(0, c.water - NEED.water * h * k);
    const a = c.hour, b = a + h, rain = Math.max(0, Math.min(b, c.rainAt + c.rainFor) - Math.max(a, c.rainAt)); if (rain > 0) c.tank = Math.min(this.tankMax, c.tank + rain * CATCHER[c.catcher].hour); c.hour = b;
  }
  /** Time spent at sea. Returns 'dusk' or 'dawn' when the sun crosses the horizon. */
  sea(dt, levels) { const was = this.night; this._hours(dt * DAY.perSecond, levels, false); if (this.c.hour >= 24 + DAY.dawn) { this._dawn(false); return 'dawn'; } return this.night && !was ? 'dusk' : null; }
  /** The still drips in real time, also while the game is closed: the tank is small, so the clock of the phone is no use for cheating. */
  drip(seconds) { const c = this.c; c.tank = Math.max(c.tank, Math.min(this.tankMax, c.tank + STILL[c.still].drip * clamp(seconds, 0, 8 * 3600) / 60)); }
  store(kind) { const c = this.c; c.meat = Math.min(this.meatMax, c.meat + MEAT[FISH[kind].id]); }
  addWood(n = 1) { const c = this.c, w = Math.min(this.woodMax, c.wood + n); const got = w - c.wood; c.wood = w; return got > 0; }
  _feed(mult) { const c = this.c, use = Math.min(c.meat, (100 - c.food) / mult); c.meat -= use; c.food = Math.min(100, c.food + use * mult); if (c.meat < 0.5) c.meat = 0; return use; }
  get canEat() { return this.c.meat > 0 && this.c.food < 98; } get canCook() { return this.canEat && this.c.wood > 0; } get canDrink() { return this.c.tank >= 1 && this.c.water < 98; } get canStoke() { return this.c.wood > 0 && this.c.tank < this.tankMax - 1; }
  eat() { return this.canEat && this._feed(1) > 0; }
  cook() { if (!this.canCook) return false; this.c.wood--; this._feed(FIRE[this.c.fire].cook); return true; }
  drink() { if (!this.canDrink) return false; const c = this.c, n = Math.min(c.tank, 100 - c.water); c.tank -= n; c.water += n; return true; }
  stoke() { if (!this.canStoke) return false; const c = this.c; c.wood--; c.tank = Math.min(this.tankMax, c.tank + FIRE[c.fire].stoke); return true; }
  price(id) { const b = BUILD.find((q) => q.id === id), l = this.c[id]; return l >= b.cost.length ? null : { coins: b.cost[l], wood: b.wood[l] }; }
  can(id, coins) { const p = this.price(id); return !!p && coins >= p.coins && this.c.wood >= p.wood; }
  /** Returns the coins spent, or 0 if it cannot be built. */
  build(id, coins) { if (!this.can(id, coins)) return 0; const p = this.price(id); this.c.wood -= p.wood; this.c[id]++; return p.coins; }
  sleep(levels) { const c = this.c, h = 24 + DAY.dawn - c.hour; this._hours(h, levels, true); this._dawn(true); }
  _dawn(slept) {
    const c = this.c, h = HUT[c.hut]; c.hour = slept ? DAY.start : DAY.dawn; c.day++; c.rested = slept ? h.rest : 0; c.tired = !slept; const lost = c.meat * h.rot; c.meat -= lost; c.rotten = lost; this.addWood(WOOD.dawn);
    const rains = c.day === RAIN.first || c.dry >= RAIN.maxDry || this.r() < RAIN.chance; c.rainAt = rains ? 8.5 + this.r() * 8 : 99; c.rainFor = rains ? RAIN.hours[0] + this.r() * (RAIN.hours[1] - RAIN.hours[0]) : 0; c.dry = rains ? 0 : c.dry + 1;
  }
  /** Caught by the shark: the count of days starts again, the island stays. */
  lose() { const c = this.c, days = c.day; Object.assign(c, { day: 1, hour: DAY.start, food: Math.max(c.food, 45), water: Math.max(c.water, 45), rainAt: 99, rainFor: 0, dry: 0, rested: 0, tired: false }); return days; }
}
/** The automatic player at the camp: looks after itself, sleeps at night, spends on whatever is cheapest. */
export function campBot(k, S, { nightOwl = 0, rng = Math.random, careless = false } = {}) {
  const c = k.c; if (!careless) {
    if (c.water < 75) { k.drink(); if (c.water < 50 && k.stoke()) k.drink(); } if (c.food < 75) { if (c.meat < 60 && c.wood > 1) k.cook(); else k.eat(); if (c.food < 60) k.eat(); }
  }
  for (const b of BUILD) { const p = k.price(b.id); if (p && k.can(b.id, S.coins) && S.coins >= p.coins * 1.1) S.coins -= k.build(b.id, S.coins); }
  return k.night && !(rng() < nightOwl);      // true = go to bed
}
