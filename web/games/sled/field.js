// What is on the track: obstacle sizes, coins and power-ups, free of rendering so the rules also run in plain node.
// obstacles.js extends Field and draws it.
import { LANES, COIN_SPACING } from './config.js';
export const CART_L = 7.6, CART_TOP = 2.3, RAMP_L = 4.6;
// pass: how it is cleared — jump, duck, pit (jump, a hole), none (change lane), top (wagon, rideable), ramp
// h height, len length along the track, w width; name: how the results screen calls it
export const DEF = {
  low:     { h: 1.0, len: 0.35, w: 1.9, pass: 'jump', name: 'a snow barrier' },
  log:     { h: 0.9, len: 0.95, w: 1.95, pass: 'jump', name: 'a log' },
  roll:    { h: 0.92, len: 0.95, w: 1.95, pass: 'jump', name: 'a rolling log' },
  gifts:   { h: 0.95, len: 0.8, w: 1.7, pass: 'jump', name: 'a pile of gifts' },
  crack:   { h: 0.5, len: 2.7, w: 1.9, pass: 'pit', name: 'broken ice' },
  high:    { h: 3.1, len: 0.3, w: 1.9, pass: 'duck', name: 'a festive banner' },
  tree:    { h: 3.1, len: 0.6, w: 1.95, pass: 'duck', name: 'a fallen tree' },
  beam:    { h: 3.1, len: 0.4, w: 1.9, pass: 'duck', name: 'a tunnel beam' },
  snowman: { h: 3.0, len: 1.3, w: 1.5, pass: 'none', name: 'a snowman' },
  ice:     { h: 1.9, len: 0.95, w: 1.8, pass: 'none', name: 'a wall of ice' },
  pine:    { h: 3.0, len: 1.2, w: 1.5, pass: 'none', name: 'a pine tree' },
  booth:   { h: 3.0, len: 1.5, w: 1.85, pass: 'none', name: 'a market stall' },
  barrels: { h: 2.0, len: 1.1, w: 1.8, pass: 'none', name: 'a stack of barrels' },
  cart:    { h: CART_TOP, len: CART_L, w: 1.86, pass: 'top', top: CART_TOP, name: 'a sleigh-wagon' },
  loco:    { h: CART_TOP, len: CART_L, w: 1.9, pass: 'top', top: CART_TOP, name: 'the snow train' },
  ramp:    { h: CART_TOP, len: RAMP_L, w: 1.82, pass: 'ramp', top: CART_TOP, name: 'a ramp' },
};
export const KINDS = ['magnet', 'kite', 'x2', 'shield', 'boots'];

export class Field {
  constructor() { this.list = []; this.coins = []; this.powers = []; this.doors = []; }
  // ---- drawing hooks ----
  show() {} hide() {} draw() {} showCoin() {} hideCoin() {} drawCoin() {} showPower() {} hidePower() {} drawPower() {} showDoor() {} hideDoor() {} drawDoor() {} shiftArt() {}
  // ---- contents ----
  reset() {
    for (const o of this.list) this.hide(o); for (const c of this.coins) this.hideCoin(c); for (const p of this.powers) this.hidePower(p); for (const d of this.doors) this.hideDoor(d);
    this.list = []; this.coins = []; this.powers = []; this.doors = [];
  }
  /** z is the front edge, nearest the player; the obstacle runs to z - len. `by` is the height it stands on. */
  add(type, lane, z, extra) { const o = { type, lane, x: LANES[lane], z, by: 0, vz: 0, moving: false, active: false, dead: false, counted: false, past: false, ...DEF[type], ...extra }; this.list.push(o); this.show(o); return o; }
  coin(x, y, z) { const c = { x, y, z, h: -1, taken: false, t: 0 }; this.coins.push(c); this.showCoin(c); }
  coinLine(lane, z0, n, y = 0.95) { for (let i = 0; i < n; i++) this.coin(LANES[lane], y, z0 - i * COIN_SPACING); }
  coinArc(lane, zc, n, base = 0.95, peak = 2.6) { for (let i = 0; i < n; i++) { const t = i / (n - 1); this.coin(LANES[lane], base + Math.sin(t * Math.PI) * (peak - base), zc + (0.5 - t) * (n - 1) * COIN_SPACING * 0.95); } }
  power(kind, lane, z, y = 1.2) { const p = { kind, x: LANES[lane], y, z, taken: false }; this.powers.push(p); this.showPower(p); }
  /** a house on side -1 or 1 whose open door, at z, waits for a parcel: wait > ask > done or missed */
  door(side, z) { const d = { side, lane: side < 0 ? 0 : 2, z, state: 'wait', open: false, fly: -1, lit: 0, x0: 0, y0: 0, z0: 0, dur: 0.5 }; this.doors.push(d); this.showDoor(d); return d; }
  /** remove everything behind the player */
  cull(pz) {
    for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if (o.z - o.len > pz + 12 || (o.knock && o.knock.t > 1.1)) { this.hide(o); this.list.splice(i, 1); } }
    for (let i = this.coins.length - 1; i >= 0; i--) { const c = this.coins[i]; if (c.z > pz + 10 || (c.taken && c.t > 0.5)) { this.hideCoin(c); this.coins.splice(i, 1); } }
    for (let i = this.powers.length - 1; i >= 0; i--) { const p = this.powers[i]; if (p.z > pz + 10 || p.taken) { this.hidePower(p); this.powers.splice(i, 1); } }
    for (let i = this.doors.length - 1; i >= 0; i--) if (this.doors[i].z > pz + 14) { this.hideDoor(this.doors[i]); this.doors.splice(i, 1); }
  }
  clearAhead(pz, dist) { for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if (o.z - o.len < pz + 2 && o.z > pz - dist) { this.hide(o); this.list.splice(i, 1); } } }
  shift(dz) { for (const o of this.list) { o.z += dz; if (o.kz !== undefined) o.kz += dz; } for (const c of this.coins) c.z += dz; for (const p of this.powers) p.z += dz; for (const d of this.doors) { d.z += dz; d.z0 += dz; } this.shiftArt(dz); }
  /** moving obstacles set off so that they always take `o.warn` seconds to reach the player, whatever the speed */
  roll(o, dt, P, on) {
    if (!o.active && P.z - o.z < (P.speed + o.vz) * o.warn) { o.active = true; on?.(o.type, o); }
    if (o.active) o.z += o.vz * dt;
  }
  update(dt, t, P, magnet, on) {
    for (const c of this.coins) {
      if (c.taken) c.t += dt;
      else if (magnet && Math.abs(c.z - P.z) < 16 && c.z < P.z + 1) {
        const dx = P.x - c.x, dy = (P.y + 0.8) - c.y, dz = P.z - c.z, d = Math.hypot(dx, dy, dz);
        if (d < 9) { const k = Math.min(1, dt * (8 + 30 / (d + 0.5))); c.x += dx * k; c.y += dy * k; c.z += dz * k; }
      }
      this.drawCoin(c, t, P);
    }
    for (const p of this.powers) this.drawPower(p, t);
    for (const d of this.doors) { if (d.fly >= 0 && d.fly < 1) { d.fly = Math.min(1, d.fly + dt / d.dur); if (d.fly === 1) on?.('lit', d); } else if (d.fly === 1 && d.lit < 1) d.lit = Math.min(1, d.lit + dt * 2.5); this.drawDoor(d, t, P); }
    for (const o of this.list) {
      if (o.knock) { const k = o.knock; k.t += dt; k.y += k.vy * dt; k.vy -= 24 * dt; o.kx = (o.kx ?? o.x) + k.vx * dt; o.kz = (o.kz ?? o.z - o.len / 2) + k.vz * dt; this.draw(o, t); }
      else if (o.moving) { this.roll(o, dt, P, on); if (o.active) this.draw(o, t); }
      else if (o.pass === 'pit' && !o.open && P.z - o.z < P.speed * 1.5) { o.open = 0.001; on?.('crack', o); }
      if (o.open && o.open < 1) { o.open = Math.min(1, o.open + dt * 3.2); this.draw(o, t); }
    }
  }
}
