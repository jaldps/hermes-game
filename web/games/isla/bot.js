// Automatic player used by ?autoplay=1 and by the balance tests. skill 0..1: reaction time, nerve and how well it dodges.
import { FISH, SEA, SHARK, UPGRADES, price } from './config.js';
import { shore } from './sim.js';

export class Bot {
  constructor(sim, skill = 0.8, rng = Math.random) { this.s = sim; this.k = skill; this.r = rng; this.inp = { x: 0, d: 0 }; this.reset(); }
  reset() { this.seen = 0; this.home = false; this.swerve = 0; this.think = 0; this.target = null; this.nerve = 0.55 + this.r() * 0.6; this.trip = 0; this.greed = this.r() < 0.45 - 0.3 * this.k ? 99 : this.r() * 3; }
  _to(x, d, mag) { const s = this.s.me, a = Math.atan2(x - s.x, d - s.d); this.inp.x = Math.sin(a) * mag; this.inp.d = Math.cos(a) * mag; }
  _goHome(mag) { const m = this.s.me, dx = -m.x, dd = -21 - m.d, l = Math.hypot(dx, dd) || 1; this.inp.x = dx / l * mag; this.inp.d = dd / l * mag; }
  update(dt) {
    const S = this.s, m = S.me, sh = S.shark, k = this.k, land = S.land, react = 0.25 + (1 - k) * 1.5; this.trip += dt;
    if (S.fight) { const g = S.fight; this.lag = (this.lag ?? g.dir) + Math.atan2(Math.sin(g.dir - (this.lag ?? g.dir)), Math.cos(g.dir - (this.lag ?? g.dir))) * Math.min(1, dt * (2 + 6 * k)); this.inp.x = -Math.sin(this.lag) * 0.9; this.inp.d = -Math.cos(this.lag) * 0.9; return this.inp; }
    this.lag = undefined;
    // the shark: react to what a person can see (the fin, the fin sinking)
    const danger = sh.state === 'sink' || sh.state === 'charge', watched = sh.state === 'stalk' || danger || (sh.state === 'curious' && k > 0.7);
    this.seen = watched ? this.seen + dt : 0;
    const canMakeIt = land / (S.stats.swim * 1.25) < 4.2;
    if (danger && this.seen > react) {
      this.home = true;
      if (!canMakeIt && S.bag.length && this.r() < dt * (0.4 + 3 * k)) S.dropBait();
      const D = sh.dist ?? 99;
      if (sh.state === 'charge' && D < 3.4 && this.swerve <= 0 && this.r() < k * 0.9) { this.swerve = 0.9; this.sw = this.r() < 0.5 ? -1 : 1; }
      if (this.swerve > 0) { this.swerve -= dt; const a = Math.atan2(m.x - sh.x, m.d - sh.d) + this.sw * 1.45; this.inp.x = Math.sin(a); this.inp.d = Math.cos(a); return this.inp; }
      this._goHome(1); return this.inp;
    }
    const full = S.bag.length >= S.stats.bag, maxOut = this.maxOut();
    if (full || this.trip > 70 || (sh.state === 'stalk' && this.seen > react + this.greed && (land > 14 * this.nerve || S.bag.length))) this.home = true;
    if (this.home) { this._goHome(sh.state === 'stalk' || land < 12 ? 1 : 0.9); return this.inp; }
    this.think -= dt;
    if (!this.target || this.target.gone > 0 || this.think <= 0) {
      this.think = 1.2; let best = null, bs = 0;
      for (const f of S.fish) {
        if (f.gone > 0) continue; const F = FISH[f.kind], o = shore(f.x, f.d); if (o > maxOut || F.str > S.stats.strength * (1.1 + k * 0.6)) continue;
        const D = Math.hypot(f.x - m.x, f.d - m.d), v = F.coins * (f.lucky ? 2 : 1) / (D + 5 + o * 0.5); if (v > bs) { bs = v; best = f; }
      }
      this.target = best;
    }
    const f = this.target; if (!f) { this._goHome(0.8); this.home = true; return this.inp; }
    const D = Math.hypot(f.x - m.x, f.d - m.d); this._to(f.x + Math.sin(f.dir) * f.v * 0.4, f.d + Math.cos(f.dir) * f.v * 0.4, D > 5 ? 0.9 : k > 0.5 && f.flee <= 0 && D > 1.6 ? 0.6 : 1); return this.inp;
  }
  maxOut() { const S = this.s.stats; return Math.min(SEA.max, (9 + (S.swim - 2.7) * 16 + S.breath * 1.3 + (S.strength - 1) * 7) * this.nerve * (0.7 + 0.5 * this.k)); }
}
/** What the bot buys: the cheapest upgrade, with a slight taste for one of them. */
export function shop(levels, coins, taste = null) {
  let spent = 0;
  for (;;) {
    let best = null, bp = 1e9; for (const u of UPGRADES) { if (levels[u.id] >= u.max) continue; const p = price(u, levels[u.id]), w = p * (u.id === taste ? 0.6 : 1); if (w < bp) { bp = w; best = u; } }
    if (!best) return spent; const p = price(best, levels[best.id]); if (p > coins - spent) return spent; spent += p; levels[best.id]++;
  }
}
