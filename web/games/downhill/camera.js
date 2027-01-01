// Chase camera that lives on the trail: it follows the course behind the rider, so trees, walls and houses
// can never end up between the lens and the bike. Also the slow orbit used by the menu.
import * as THREE from 'three';
import { frameAt, trackY, lerpArr } from './track.js';
import { heightAt } from './terrain.js';
import { clamp, damp } from './rng.js';

const _f = { x: 0, z: 0, y: 0, th: 0, k: 0, bank: 0, w: 0 };
const pos = new THREE.Vector3(), look = new THREE.Vector3(), tgt = new THREE.Vector3();
const C = { s: 0, u: 0, y: 0, fov: 62, shake: 0, roll: 0, lu: 0, init: false };
const point = (T, s, u, out) => { frameAt(T, s, _f); out.x = _f.x - Math.cos(_f.th) * u; out.z = _f.z + Math.sin(_f.th) * u; out.y = _f.y; return out; };

export function snap() { C.init = false; C.shake = 0; }
export function shake(k) { C.shake = Math.min(1, Math.max(C.shake, k)); }

export function chase(cam, T, p, dt, time) {
  const portrait = cam.aspect < 1, fast = clamp((p.v - 8) / 47, 0, 1.25), back = (portrait ? 5 : 4.7) - 0.75 * fast;   // the faster, the closer and wider: the rider keeps their size and the road rushes past
  const tw = lerpArr(T.W, p.s) * 0.5, wantS = clamp(p.s - back, 0.5, T.N - 3), wantU = clamp(p.u * 0.97, -tw - 0.9, tw + 0.9);
  if (!C.init) { C.s = wantS; C.u = wantU; C.lu = p.u; }
  if (p.crashT <= 0) C.s += p.v * dt; C.s = damp(C.s, wantS - (p.boostT > 0 ? 1 : 0), p.crashT > 0 ? 5 : 9, dt); C.s = clamp(C.s, wantS - 2.2, Math.max(wantS + 1.5, p.crashT > 0 ? C.s - 30 * dt : 0)); C.u = damp(C.u, wantU, 9, dt); C.lu = damp(C.lu, p.u + clamp(p.lat * 0.1, -0.8, 0.8), 12, dt);
  point(T, C.s, C.u, pos);
  // height: above the ground under the lens and above the rider, whichever is higher
  const crash = p.crashT > 0, py = crash ? trackY(T, p.s) : p.y;
  const wantY = Math.max(heightAt(pos.x, pos.z) + 1.35, trackY(T, C.s) + 1.55, py + (portrait ? 2.3 : 1.95) - 0.5 * fast);
  C.y = C.init ? damp(C.y, wantY, 10, dt) : wantY; C.y = Math.max(C.y, wantY - 0.7); pos.y = C.y - clamp((p.springs.f + p.springs.r) / 2 - 0.22, -0.3, 0.7) * 0.16;   // the lens rides along with the suspension
  // aim between the rider and the trail ahead, so corners open up before you reach them
  const ahead = clamp(5 + p.v * 0.42, 5, 27); point(T, p.s + ahead, C.lu * 0.85, tgt);
  const w = crash ? p.world : null; const bx = w ? w.x : 0;
  point(T, p.s, C.lu, look); if (w) { look.x = look.x * 0.4 + bx * 0.6; look.z = look.z * 0.4 + w.z * 0.6; }
  const low = portrait ? 0.55 : 0; look.y = py + 0.95 - low; tgt.y = Math.min(tgt.y, py) + 0.7 - low; look.lerp(tgt, crash ? 0.12 : 0.3);   // on a phone the rider sits in the middle, above the thumbs
  if (fast > 0.5 && !crash && !p.air) { const a = (fast - 0.5) * (p.boostT > 0 ? 0.016 : 0.007); pos.x += Math.sin(time * 47) * a; pos.y += Math.sin(time * 59 + 1) * a; }   // the road comes through the lens
  if (C.shake > 0) { const a = C.shake * C.shake * 0.16; pos.x += Math.sin(time * 61) * a; pos.y += Math.sin(time * 73 + 1) * a; pos.z += Math.sin(time * 53 + 2) * a; C.shake = Math.max(0, C.shake - dt * 2.2); }
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look);
  C.roll = damp(C.roll, clamp(-p.lean * 0.2, -0.13, 0.13), 5, dt); cam.rotateZ(C.roll);
  const fov = (portrait ? 64 : 52) + 21 * Math.min(1.1, fast) + (p.boostT > 0 ? 9 : 0); C.fov = damp(C.fov, fov, 5, dt);
  if (Math.abs(cam.fov - C.fov) > 0.02) { cam.fov = C.fov; cam.updateProjectionMatrix(); }
  C.init = true;
}

const S = { y: 0, d: 4, init: false };
/** what the editor shows: [lowest point, highest point, nearest, farthest] in metres */
const VIEW = { full: [0, 1.88, 4.4, 6.2], shape: [0, 1.88, 4.6, 6.6], hair: [0.95, 1.9, 2.6, 3.6], head: [1.42, 1.9, 1.75, 2.2], feet: [0, 0.6, 2, 2.9] }, FLAT = { full: [0.95, 4.2], shape: [0.95, 4.2], hair: [1.35, 2.6], head: [1.55, 1.9], feet: [0.35, 2.3] };
/** wardrobe and body editor: the rider stands beside the bike, drag turns the view. view: full | shape | hair | head | feet. On a phone the part in question fits between the bar at the top and the panel. */
export function stage(cam, p, time, spin, view, dt = 1 / 60) {
  const r = p.riderRoot.position, portrait = cam.aspect < 1, a = p.phi - 0.35 - spin + Math.sin(time * 0.4) * 0.06; let [y, d] = FLAT[view];
  if (portrait) { const H = innerHeight, end = 0.79 * H - 289, [lo, hi, d0, d1] = VIEW[view], tall = 2 * Math.tan(Math.PI * 25 / 180), room = Math.max(0.12, (end - 62) / H); d = clamp((hi - lo + 0.06) / tall / room, d0, d1); const seen = room * tall * d; y = Math.max((lo + hi) / 2, hi + 0.03 - seen / 2) - (0.5 - (62 + end) / 2 / H) * tall * d; if (view === 'feet') y = Math.min(y, 0.3 - (0.5 - (62 + end) / 2 / H) * tall * d); }
  S.y = S.init ? damp(S.y, y, 6, dt) : y; S.d = S.init ? damp(S.d, d, 6, dt) : d; S.init = true;
  pos.set(r.x + Math.sin(a) * S.d, r.y + S.y + 0.35, r.z + Math.cos(a) * S.d); pos.y = Math.max(pos.y, heightAt(pos.x, pos.z) + 0.3);
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look.set(r.x, r.y + S.y, r.z)); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } C.fov = 50; C.init = false;
}
/** before the start: along the line of riders, looking at their faces. k 0..1 */
export function grid(cam, T, racers, k) {
  const l = racers.slice().sort((a, b) => a.u - b.u), n = l.length, e = Math.min(0.999, Math.max(0, k)) * (n - 1), i = Math.min(n - 1, Math.floor(e)), j = Math.min(n - 1, i + 1), f = e - i, u = l[i].u + (l[j].u - l[i].u) * f, s = l[0].s;
  point(T, s + 3.1, u + 0.7, pos); pos.y = Math.max(heightAt(pos.x, pos.z) + 0.4, trackY(T, s) + 1.3); point(T, s, u, look); look.y = trackY(T, s) + 1.05;
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); const v = cam.aspect < 1 ? 58 : 44; if (cam.fov !== v) { cam.fov = v; cam.updateProjectionMatrix(); } C.fov = v; C.init = false;
}
/** the winner next to the bike: from low and near to a calm view of the three, the finish behind them. t = seconds since the scene began */
export function podium(cam, T, s, u, t, time) {
  const k = 1 - Math.pow(1 - clamp(t / 3.2, 0, 1), 3), portrait = cam.aspect < 1, d = (portrait ? 2.7 : 2.6) + k * (portrait ? 1.5 : 1.2), sway = Math.sin(time * 0.3) * 0.28 + (1 - k) * 0.9;
  point(T, s, u, look); const y0 = look.y = trackY(T, s); point(T, s + d, u + sway, pos); pos.y = Math.max(heightAt(pos.x, pos.z) + 0.35, y0 + 0.55 + 0.75 * k); look.y += portrait ? 0.98 : 1.02;
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); const v = portrait ? 50 : 42; if (cam.fov !== v) { cam.fov = v; cam.updateProjectionMatrix(); } C.fov = v; C.init = false;
}
/** menu / finish: slow look around the rider, standing on the trail side of the scenery */
export function orbit(cam, T, p, time, o = {}) {
  const th = lerpArr(T.TH, p.s) + (o.base ?? 0.62) + Math.sin(time * 0.35) * (o.swing ?? 0.38), portrait = cam.aspect < 1, d = (o.dist ?? 1) * (portrait ? 3.9 : 3.7);
  const w = p.world; pos.set(w.x + Math.sin(th) * d, 0, w.z + Math.cos(th) * d); pos.y = Math.max(heightAt(pos.x, pos.z) + 0.5, w.y + 1.15);
  cam.position.copy(pos); cam.up.set(0, 1, 0); look.set(w.x, w.y + (portrait ? o.y ?? 0.4 : 0.8), w.z);
  if (!portrait) { look.x += Math.cos(th) * 0.9; look.z -= Math.sin(th) * 0.9; } cam.lookAt(look);
  const f = portrait ? 56 : 44; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } C.fov = f; C.init = false;
}
