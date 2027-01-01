// Looks a couple of seconds ahead and finds moves that clear everything. It drives the autoplay demo, and check.mjs uses
// it to prove that the track always leaves a way out. Obstacles move the same whatever the rider does sideways, so the
// future of the track is played once and every candidate line is tested against it with the real rules from game.js.
import { Game } from './game.js';
const KEYS = ['x', 'y', 'vy', 'air', 'duck', 'lane', 'from', 'buffer', 'bufT', 'boots'], nop = () => {};
const MOVES = ['', 'L', 'R', 'J', 'D'];

export class Planner {
  /** pad: seconds of slack demanded before and after every obstacle; rest: layers between two moves */
  constructor({ layer = 0.2, sub = 6, pad = 0, rest = 1 } = {}) {
    Object.assign(this, { layer, sub, pad, rest, near: [] }); const g = this.g = Object.create(Game.prototype);
    Object.assign(g, { mode: 'play', kite: 0, laneT: 9, dirLast: 0, from: 1, on: nop, style: nop, threat: () => false, stats: {}, obs: { list: this.near } });
  }
  begin(game) { this.k = 0; this.sled = this.g.sled = game.sled; this.t = { z: game.z, speed: game.speed, list: game.obs.list.filter((o) => !o.dead).map((o) => ({ ...o, src: o })), coins: game.obs.coins }; this.states = [this.read(game)]; return this; }
  read(g) { const s = { cool: 0, score: 0, first: '', parent: null }; for (const k of KEYS) s[k] = g[k]; return s; }
  add(list) { for (const o of list) this.t.list.push({ ...o, src: o }); }
  /** one layer: every state tries every move; those that touch something are dropped */
  advance(speed) {
    const late = (this.k = (this.k || 0) + 1) * 0.06, { g, t, near } = this, dt = this.layer / this.sub, next = new Map(), track = [], pad = this.pad * speed;
    for (let i = 0; i < this.sub; i++) { t.z -= speed * dt; for (const o of t.list) { if (o.moving) { if (!o.active && t.z - o.z < (speed + o.vz) * o.warn) o.active = true; if (o.active) o.z += o.vz * dt; } } track.push(t.z); }
    // replay from the start of the layer with only what is close
    const z1 = t.z, z0 = z1 + speed * this.layer; near.length = 0; t.list = t.list.filter((o) => o.z - o.len < z0 + 4);
    for (const o of t.list) if (o.z > z1 - 3 - pad && o.z - o.len - (o.vz ? o.vz * this.layer : 0) < z0 + 2 + pad) { o.zEnd = o.z; near.push(o); }
    const coins = t.coins.filter((c) => !c.taken && c.z < z0 && c.z > z1 - 1);
    for (const s of this.states) for (const m of MOVES) {
      if (m && s.cool > 0) continue; if (m === 'L' && s.lane === 0 || m === 'R' && s.lane === 2 || (m === 'J' && s.air && s.y > 1.2)) continue;
      for (const k of KEYS) g[k] = s[k]; g.laneT = 9; let c = s.score;
      if (m === 'L') g.move(-1); else if (m === 'R') g.move(1); else if (m === 'J') g.jump(); else if (m === 'D') g.dive(); if (m) c -= 0.6 + late;
      let ok = true;
      for (let i = 0; ok && i < this.sub; i++) {
        g.z = track[i]; for (const o of near) if (o.active && o.moving) o.z = o.zEnd - o.vz * dt * (this.sub - 1 - i);
        for (const k of ['duck', 'bufT', 'boots']) if (g[k] > 0) g[k] = Math.max(0, g[k] - dt); g.body(dt);
        for (const o of near) { if (g.touch(o) > 0) { ok = false; break; } if (pad && !o.top) { g.z = track[i] + pad; const a = g.touch(o); g.z = track[i] - pad; const b = g.touch(o); g.z = track[i]; if (a > 0 || b > 0) { ok = false; break; } } }
        for (const q of coins) if (Math.abs(q.z - g.z) < speed * dt * 0.5 && Math.abs(q.x - g.x) < 0.95 && Math.abs(q.y - g.y - 0.8) < 1.25) c += 0.5;
      }
      if (!ok) continue;
      const n = { cool: m ? this.rest : Math.max(0, s.cool - 1), score: c, first: '', parent: s, move: m }; for (const k of KEYS) n[k] = g[k];
      const key = n.lane + '|' + Math.round(n.x * 2) + '|' + Math.round(n.y * 4) + '|' + Math.round(n.vy / 2.5) + '|' + Math.ceil(n.duck * 5) + '|' + n.cool + (n.bufT > 0 ? 'b' : ''), old = next.get(key); if (!old || old.score < c) next.set(key, n);
    }
    for (const o of near) o.z = o.zEnd;
    this.states = [...next.values()]; return this.states.length;
  }
  /** the best moves for the next `sec` seconds, one per layer; null if no line survives */
  plan(game, sec = 2.4) {
    this.begin(game); let last = this.states; const n = Math.round(sec / this.layer);
    let k = 0; for (; k < n; k++) { const prev = this.states; if (!this.advance(game.speed)) { last = prev; break; } last = this.states; }
    let best = null; for (const s of last) if (!best || s.score > best.score) best = s; const out = []; for (let s = best; s?.parent; s = s.parent) out.unshift(s.move); this.depth = k * this.layer; return out;
  }
}
const pilot = new Planner({ sub: 4 });
/** one tick of the demo rider: thinks five times a second */
export function autopilot(game, dt) {
  if (game.mode !== 'play' || game.kite > 0) return; game.thinkT = (game.thinkT || 0) - dt; if (game.thinkT > 0) return; game.thinkT = 0.2;
  const o = game.door; if (o?.open && o.lane === game.lane) { game.move(o.side); return; }
  act(game, pilot.plan(game, 2.2)[0]);
}
export function act(game, m) { if (m === 'L') game.move(-1); else if (m === 'R') game.move(1); else if (m === 'J') game.jump(); else if (m === 'D') game.dive(); }
