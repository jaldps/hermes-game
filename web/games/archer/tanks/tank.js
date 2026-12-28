// A tank on screen: hull, turret, gun and running gear built from models.js, with its animation. The match drives it like
// any combatant: setAnim / setAim / setFacing / update, and reads hitShapes (turret = weak spot, hull = body) and muzzle().
import * as THREE from 'three';
import { MODELS, addModules } from './models.js';
import { Parts, wheelGeometry, shoeGeometry, belt, tankMaterial } from './kit.js';
import { clamp, damp } from '../core/util.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), _o = [0, 0, 0];
const cache = new Map();   // kit id -> geometries, shared by every copy of the same tank
function geometries(def, kit) {
  const hit = cache.get(kit.id); if (hit) return hit;
  const T = MODELS[def.id], tx = T.turret[0], ty = T.turret[1], G = [tx + T.gun[0], ty + T.gun[1]], look = { ...kit.look, type: kit.type };
  const p = new Parts(kit.look, { hull: [0, 0], turret: [tx, ty], cradle: G, barrel: G });
  T.hull(p, look); T.top(p, look); addModules(p, look, T);
  const g = p.build(); g.wheel = wheelGeometry(T.gear.kind, kit.look); g.shoe = T.gear.shoes ? shoeGeometry(kit.look) : null; g.belt = T.gear.shoes ? belt([...T.gear.road, ...T.gear.ends], 0.035, T.gear.shoes) : null;
  cache.set(kit.id, g); return g;
}

export class Tank {
  constructor(def, kit) {
    this.def = def; this.outfit = kit; this.T = MODELS[def.id]; this.S = 1.06; this.B = { lift: 0 };
    const T = this.T, g = this.geo = geometries(def, kit), mat = this.mat = tankMaterial(kit.look), node = (geo, parent) => { const n = geo ? new THREE.Mesh(geo, mat) : new THREE.Group(); n.castShadow = n.receiveShadow = !!geo; parent.add(n); return n; };
    this.root = new THREE.Group(); this.root.name = 'tank:' + def.id;
    this.tilt = new THREE.Group(); this.root.add(this.tilt); this.body = new THREE.Group(); this.tilt.add(this.body); this.body.rotation.y = T.yaw;
    this.hull = node(g.hull, this.body); this.turret = node(g.turret, this.tilt); this.gun = new THREE.Group(); this.gun.position.set(T.gun[0], T.gun[1], 0); this.turret.add(this.gun);
    if (g.cradle) node(g.cradle, this.gun); this.barrel = node(g.barrel, this.gun); if (g.dish) { this.dish = node(g.dish, this.turret); this.dish.position.set(T.roof[0] - 0.24, T.roof[1] + 0.12, 0); }
    this.turret.position.set(T.turret[0], T.turret[1], 0);
    const W = this.wheels = [...T.gear.road, ...T.gear.ends]; this.wheel = new THREE.InstancedMesh(g.wheel, mat, W.length * 2); this.wheel.castShadow = this.wheel.receiveShadow = true; this.wheel.frustumCulled = false; this.body.add(this.wheel);
    if (g.shoe) { this.shoe = new THREE.InstancedMesh(g.shoe, mat, g.belt.count * 2); this.shoe.castShadow = this.shoe.receiveShadow = true; this.shoe.frustumCulled = false; this.body.add(this.shoe); }
    this.height = T.height * this.S; this.viewH = Math.max(T.height + 0.5, 2.9) * this.S; this.hitShapes = { hx: 0, hy: 0, hr: T.hit.tur[2] * this.S, ax: 0, ay: 0, bx: 0, by: 0, br: T.hit.hull[2] * this.S };
    this.facing = 1; this.anim = 'idle'; this.animT = 0; this.t = Math.random() * 9; this.slope = 0; this.slopeTo = 0; this.lift = 0; this.elev = 0.35; this.aimAngle = 0.6; this.draw = 0;
    this.roll = 0; this.speed = 0; this.recoil = 0; this.kick = 0; this.shock = 0; this.flash = 0; this.lastX = null; this.coverPose = 0; this.turn = 0; this.drop = 0; this.nod = 0; this.stroll = false;
    this._gear(); this._apply();
  }
  // ---------------------------------------------------------------- driven by the match
  setFacing(f) { this.facing = f < 0 ? -1 : 1; }
  setAnim(a) { if (a === this.anim) return; if (a === 'release') { this.recoil = 1; this.kick = 1; } this.anim = a; this.animT = 0; }
  setAim(world, draw = 0) { this.aimAngle = world; this.draw = draw; }
  setWalkSpeed() {} setSmile() {} setNockedArrow() {}
  /** ground under the tank: slope (radians, uphill to +x) and how far the middle of the tracks sits above the feet point */
  setGround(slope, lift = 0) { this.slopeTo = slope; this.liftTo = lift; }
  hit(k = 1) { this.shock = Math.min(1.4, this.shock + k); this.flash = 1; }
  /** world position of the muzzle when aiming at `ang` from (x, y) on a slope, `back` units short of the end */
  muzzle(ang, x, y, slope, facing, out, back = 0) {
    const T = this.T, S = this.S, px = (T.turret[0] + T.gun[0]) * S * facing, py = (T.turret[1] + T.gun[1]) * S, c = Math.cos(slope), s = Math.sin(slope), r = Math.max(0, T.len * S + 0.06 - back);
    out.x = x + px * c - py * s + Math.cos(ang) * r; out.y = y + px * s + py * c + Math.sin(ang) * r; return out;
  }
  // ---------------------------------------------------------------- animation
  update(dt) {
    dt = Math.min(dt, 0.05); this.t += dt; this.animT += dt; const T = this.T, A = this.anim, t = this.t, k = this.animT, dead = A === 'dead';
    const x = this.root.position.x, stroll = A === 'walk' && this.stroll, moved = this.lastX === null ? 0 : x - this.lastX; this.lastX = x;
    const v = stroll ? 1.5 : Math.abs(moved) > 1.5 ? 0 : moved * this.facing / Math.max(dt, 1e-4); this.speed = damp(this.speed, A === 'fall' ? 4 : v, 12, dt); if (Math.abs(this.speed) > 0.02) { this.roll += this.speed * dt; this._gear(); }
    this.slope = damp(this.slope, this.slopeTo, 9, dt); this.lift = damp(this.lift, this.liftTo ?? 0, 9, dt);
    this.recoil = damp(this.recoil, 0, 3.2, dt); this.kick = damp(this.kick, 0, 7, dt); this.shock = damp(this.shock, 0, 6, dt); this.flash = Math.max(0, this.flash - dt * 6);
    // where the gun wants to be
    const local = this.facing > 0 ? this.aimAngle - this.slope : Math.PI - this.aimAngle + this.slope; let want = Math.atan2(Math.sin(local), Math.cos(local)), turn = 0, drop = 0, rate = 14;
    if (A === 'pose' || (A === 'walk' && this.stroll)) { want = 0.34 + Math.sin(t * 0.6) * 0.1; rate = 3; turn = Math.sin(t * 0.43) * 0.16; }
    else if (A === 'idle' || A === 'fall') { want = clamp(want, 0.15, 0.9) * 0.6; rate = 3; }
    else if (A === 'cover') { want = [0.42, 0.62, 0.52][this.coverPose % 3]; rate = 30; turn = [0, -0.22, 0.2][this.coverPose % 3]; }
    else if (A === 'victory') { want = 0.75 + Math.sin(k * 3.4) * 0.28; rate = 8; turn = Math.sin(k * 1.7) * 0.5; }
    else if (A === 'defeat') { want = -0.12; rate = 2; }
    else if (dead) { want = -0.24; rate = 5; turn = 0.5; drop = 1; }
    this.elev = damp(this.elev, want, rate, dt); this.turn = damp(this.turn, turn, dead ? 3 : 5, dt); this.drop = damp(this.drop, drop, 5, dt);
    const u = this.mat.userData.u; u.uFlash.value = this.flash * 0.75; u.uBurn.value = damp(u.uBurn.value, dead ? 1 : 0, 3, dt); u.uHeat.value = this.draw;
    // body: engine rumble, nose up when pulling away, rocked back by the shot
    const rumble = dead ? 0 : (0.004 + 0.006 * Math.min(1, Math.abs(this.speed))), hop = A === 'victory' ? Math.abs(Math.sin(k * 5.1)) * 0.09 : 0;
    this.nod = damp(this.nod, clamp(this.speed * 0.012, -0.05, 0.05) + this.draw * 0.012, 6, dt);
    this.hull.position.y = Math.sin(t * 41) * rumble + hop - this.drop * 0.04; this.hull.rotation.z = this.nod + this.kick * 0.09 * Math.cos(Math.min(1.4, this.elev)) + Math.sin(t * 33) * this.shock * 0.05 + (Math.abs(this.speed) > 0.3 ? Math.sin(this.roll * 7) * 0.008 : 0);
    this.barrel.position.x = -(T.recoil ?? 0.22) * this.recoil * (1 - Math.exp(-k * 60)) + Math.sin(t * 70) * this.draw * 0.004; if (this.dish) this.dish.rotation.y = dead ? this.dish.rotation.y : t * 1.5;
    this._apply();
  }
  _apply() {
    const T = this.T, h = this.hull, a = h.rotation.z, tx = T.turret[0], ty = T.turret[1], S = this.S;
    this.root.scale.set(this.facing * S, S, S); this.tilt.rotation.z = this.slope * this.facing; this.tilt.position.y = this.lift / S;
    // the turret rides on the rocking hull
    this.turret.position.set(tx - Math.sin(a) * ty, ty + h.position.y + Math.sin(a) * tx - this.drop * 0.05, 0); this.turret.rotation.set(this.drop * 0.1, this.turn, a + this.drop * 0.13); this.gun.rotation.z = this.elev - a;
    const s = this.hitShapes, sl = this.slope, c = Math.cos(sl), n = Math.sin(sl), P = this.root.position, put = (lx, ly) => { lx *= S * this.facing; ly *= S; _o[0] = P.x + lx * c - ly * n; _o[1] = P.y + lx * n + ly * c; };
    put(tx + T.hit.tur[0], ty + T.hit.tur[1]); s.hx = _o[0]; s.hy = _o[1]; put(-T.hit.hull[0], T.hit.hull[1]); s.ax = _o[0]; s.ay = _o[1]; put(T.hit.hull[0], T.hit.hull[1]); s.bx = _o[0]; s.by = _o[1];
  }
  /** wheels and track shoes for the distance rolled so far */
  _gear() {
    const G = this.T.gear; let n = 0;
    for (const sd of [1, -1]) for (const [x, y, r] of this.wheels) { _q.setFromAxisAngle(Z, -this.roll / r); _m.compose(_p.set(x, y, sd * G.z), _q, _s.set(r, r, G.w)); this.wheel.setMatrixAt(n++, _m); }
    this.wheel.instanceMatrix.needsUpdate = true; if (!this.shoe) return; const b = this.geo.belt; n = 0;
    // the belt runs counter-clockwise seen from +z, so along the ground it moves to +x: driving forward turns it the other way
    for (const sd of [1, -1]) for (let i = 0; i < b.count; i++) { b.point(i * b.step - this.roll, _o); _q.setFromAxisAngle(Z, _o[2] + Math.PI); _m.compose(_p.set(_o[0], _o[1], sd * G.z), _q, _s.set(b.step, 0.075, G.w)); this.shoe.setMatrixAt(n++, _m); }
    this.shoe.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.wheel.dispose(); this.shoe?.dispose(); this.mat.dispose(); }
}
