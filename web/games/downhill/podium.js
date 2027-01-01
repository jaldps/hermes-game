// The winner's scene: just past the finish line the first three stand next to their bikes; the winner celebrates, the others applaud.
import * as Cam from './camera.js';
import * as Fx from './fx.js';
import { ROUTINES } from './riders/victory.js';

const bag = { f: [], m: [] };
/** which celebration comes next: every one once, in a new order each round */
function next(g) { const b = bag[g]; if (!b.length) { for (let i = 0; i < ROUTINES[g]; i++) b.splice(Math.floor(Math.random() * (b.length + 1)), 0, i); if (b.length > 1 && b[b.length - 1] === b.last) b.unshift(b.pop()); } return (b.last = b.pop()); }

export function winScene(race, T) {
  const s = Math.min(T.N - 9, T.finish + 9), first = race.player, rest = race.order.filter((r) => r !== first && !r.out && r.rider).slice(0, 2), who = (r) => r.rider.g;
  const cast = [[first, { s, u: 0.33, yaw: 0.22, face: -0.2, side: 1, kind: who(first), pick: next(who(first)) }]];
  if (rest[0]) cast.push([rest[0], { s: s - 1.7, u: 1.72, yaw: 0.12, face: -0.05, side: 1, kind: who(rest[0]) + 2 }]);
  if (rest[1]) cast.push([rest[1], { s: s - 1.9, u: -1.5, yaw: -0.12, face: 0.05, side: -1, kind: who(rest[1]) + 2 }]);
  for (const r of race.racers) if (!cast.some((c) => c[0] === r)) { r.bikeRoot.visible = r.riderRoot.visible = false; }
  cast.forEach(([r], i) => { r.rider.setLod(i ? 1 : 0); r.rider.u.uSmile.value = i ? 0.35 : 0.8; });
  return {
    t: 0, next: 0,
    update(dt, clock) { this.t += dt; cast.forEach(([r, at], i) => r.poseWin(dt, clock, this.t + i * 0.37, at)); if (this.t > this.next && this.t < 7) { this.next += 0.9; Fx.confetti(first.world, 45); } },
    look(cam, clock) { Cam.podium(cam, T, s, 0, this.t, clock); },
  };
}
