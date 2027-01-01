// The journey: which scenery comes after which. Pure and seeded, shared by the world (art) and the pattern generator
// (rules), so the obstacles always belong to the place they stand in.
import { CHUNK } from './config.js';
import { makeRng } from './rng.js';
const OTHERS = ['forest', 'river', 'plaza', 'tunnel'];
export class Route {
  constructor(seed) { this.r = makeRng(seed * 7 + 5); this.c = []; this.bag = []; this.last = 'village'; this.stage('village', 6); }
  /** a stretch is never shorter than 5 chunks (200 m) and grows with distance so it still lasts at speed */
  stage(b, n) { for (let k = 0; k < n; k++) this.c.push({ b, k, n }); this.last = b; }
  grow() {
    const r = this.r, n = 5 + r.int(0, 1) + Math.min(3, Math.floor(this.c.length / 45));
    if (this.last !== 'village' && r.chance(0.5)) { this.stage('village', n); return; }
    if (!this.bag.length) this.bag = [...OTHERS];
    let i = r.int(0, this.bag.length - 1); if (this.bag[i] === this.last) i = (i + 1) % this.bag.length;
    if (this.bag[i] === this.last) { this.bag.length = 0; this.stage('village', n); return; }
    this.stage(this.bag.splice(i, 1)[0], n + (r.chance(0.5) ? 1 : 0));
  }
  chunk(i) { while (this.c.length <= i) this.grow(); return this.c[Math.max(0, i)]; }
  /** scenery at `s` metres from the start */
  at(s) { return this.chunk(Math.floor(s / CHUNK)).b; }
  /** metres of the same scenery still ahead of `s` */
  left(s) { const i = Math.max(0, Math.floor(s / CHUNK)), c = this.chunk(i); return (i - c.k + c.n) * CHUNK - s; }
}
