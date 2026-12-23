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
  const portrait = cam.aspect < 1, back = (portrait ? 5.1 : 4.6) + clamp(p.v * 0.045, 0, 1.1) + (p.boostT > 0 ? 0.5 : 0);
  const tw = lerpArr(T.W, p.s) * 0.5, wantS = clamp(p.s - back, 0.5, T.N - 3), wantU = clamp(p.u * 0.82, -tw - 0.9, tw + 0.9);
  if (!C.init) { C.s = wantS; C.u = wantU; C.lu = p.u; }
  C.s = damp(C.s, wantS, 14, dt); C.s = clamp(C.s, wantS - 2.2, wantS + 1.5); C.u = damp(C.u, wantU, 5, dt); C.lu = damp(C.lu, p.u, 7, dt);
  point(T, C.s, C.u, pos);
  // height: above the ground under the lens and above the rider, whichever is higher
  const crash = p.crashT > 0, py = crash ? trackY(T, p.s) : p.y;
  const wantY = Math.max(heightAt(pos.x, pos.z) + 1.35, trackY(T, C.s) + 1.55, py + (portrait ? 2.35 : 1.95));
  C.y = C.init ? damp(C.y, wantY, 10, dt) : wantY; C.y = Math.max(C.y, wantY - 0.7); pos.y = C.y;
  // aim between the rider and the trail ahead, so corners open up before you reach them
  const ahead = clamp(5 + p.v * 0.42, 5, 13); point(T, p.s + ahead, C.lu * 0.5, tgt);
  const w = crash ? p.world : null; const bx = w ? w.x : 0;
  point(T, p.s, C.lu, look); if (w) { look.x = look.x * 0.4 + bx * 0.6; look.z = look.z * 0.4 + w.z * 0.6; }
  look.y = py + 0.95; tgt.y = Math.min(tgt.y, py) + 0.7; look.lerp(tgt, crash ? 0.12 : 0.42);
  if (C.shake > 0) { const a = C.shake * C.shake * 0.16; pos.x += Math.sin(time * 61) * a; pos.y += Math.sin(time * 73 + 1) * a; pos.z += Math.sin(time * 53 + 2) * a; C.shake = Math.max(0, C.shake - dt * 2.2); }
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look);
  C.roll = damp(C.roll, clamp(-p.lean * 0.16, -0.09, 0.09), 5, dt); cam.rotateZ(C.roll);
  const fov = (portrait ? 63 : 52) + clamp((p.v - 9) * 0.7, 0, 8) + (p.boostT > 0 ? 7 : 0); C.fov = damp(C.fov, fov, 5, dt);
  if (Math.abs(cam.fov - C.fov) > 0.02) { cam.fov = C.fov; cam.updateProjectionMatrix(); }
  C.init = true;
}

/** menu / finish: slow look around the rider, standing on the trail side of the scenery */
export function orbit(cam, T, p, time, o = {}) {
  const th = lerpArr(T.TH, p.s) + (o.base ?? 0.62) + Math.sin(time * 0.35) * (o.swing ?? 0.38), portrait = cam.aspect < 1, d = (o.dist ?? 1) * (portrait ? 3.9 : 3.7);
  const w = p.world; pos.set(w.x + Math.sin(th) * d, 0, w.z + Math.cos(th) * d); pos.y = Math.max(heightAt(pos.x, pos.z) + 0.5, w.y + 1.15);
  cam.position.copy(pos); cam.up.set(0, 1, 0); look.set(w.x, w.y + (portrait ? o.y ?? 0.4 : 0.8), w.z);
  if (!portrait) { look.x += Math.cos(th) * 0.9; look.z -= Math.sin(th) * 0.9; } cam.lookAt(look);
  const f = portrait ? 56 : 44; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } C.fov = f; C.init = false;
}
