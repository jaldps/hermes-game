// The rising tide: a siren, a warning, and then the sea floods the outer ring of blocks. This module owns the clock of the
// flood, what it does to the city (buildings sink, small things float away) and to the holes caught in it.
// The waterline is a square that closes in on the centre: a point is under water when max(|x|, |z|) > TD.line.
import * as THREE from 'three';
import { CITY, TIDE } from './config.js';
import { objects, gridRemove, hideObject } from './objects.js';
import { U } from './materials.js';

export const TD = { on: false, clock: 0, stages: [], next: 0, line: CITY.HALF, to: CITY.HALF, warnL: 0, warnT: 0, warn: 12, level: TIDE.SEA, king: 0, kingT: 0, kingUp: false, standing: false };
const washing = [];
let order = [], head = 0;      // static things sorted from the shore inwards: the waterline takes them one after another
const _ax = new THREE.Vector3();

export const ringOf = (x, z) => Math.max(Math.abs(x), Math.abs(z));
/** Half-size of the area that will still be dry after the flood that is running or announced. */
export const dryHalf = () => (TD.warnT > 0 ? TD.warnL : TD.to);
/** Seconds until the water reaches ring m (Infinity: no flood announced that gets there). */
export function waterEta(m) {
  if (m > TD.line) return 0;
  if (m > TD.to) return (TD.line - m) / TIDE.SPEED;
  if (TD.warnT > 0 && m > TD.warnL) return TD.warnT + (TD.to - m) / TIDE.SPEED;
  return Infinity;
}
/** Seconds until the next siren, or -1 when no more floods are coming. */
export const nextSiren = () => (TD.next < TD.stages.length ? TD.stages[TD.next][0] - TD.clock : TD.king > 0 && !TD.kingUp ? TD.king - TD.clock : -1);

export function resetTide(on, standing, duration) {
  Object.assign(TD, { on, standing, clock: 0, next: 0, line: CITY.HALF, to: CITY.HALF, warnL: 0, warnT: 0, warn: TIDE.WARN[duration] || 12, level: TIDE.SEA, king: standing ? TIDE.KING[duration] || 0 : 0, kingT: 0, kingUp: false,
    stages: on ? (standing ? TIDE.STANDING : TIDE.CALM)[duration] || [] : [] });
  washing.length = 0; head = 0;
  order = on ? objects.filter(o => !o.moving && o.state === 0).sort((a, b) => ringOf(b.x, b.z) - ringOf(a.x, a.z) || a.id - b.id) : [];
  syncUniforms(0);
}

export function updateTide(dt, movers, holes, events, timeLeft) {
  if (!TD.on) { stepWash(dt, events); return; }
  TD.clock += dt;
  if (TD.next < TD.stages.length && TD.clock >= TD.stages[TD.next][0]) {
    TD.warnL = TD.stages[TD.next][1]; TD.warnT = TD.warn; TD.next++;
    events.push({ type: 'siren', hole: null });
  }
  if (TD.warnT > 0) { TD.warnT -= dt; if (TD.warnT <= 0) { TD.warnT = 0; TD.to = TD.warnL; events.push({ type: 'flood', hole: null }); } }
  if (TD.king > 0 && !TD.kingUp && TD.clock >= TD.king) { TD.kingUp = true; TD.kingT = 4.5; events.push({ type: 'king', hole: null }); }
  const to = TD.kingUp ? 0 : TD.to;
  if (TD.line > to) {
    TD.line = Math.max(to, TD.line - TIDE.SPEED * dt);
    while (head < order.length) { const o = order[head]; if (ringOf(o.x, o.z) <= TD.line) break; head++; if (o.state === 0) wash(o); }
  }
  // the sea climbs to the brim of the wall during the last seconds of the first warning
  const up = TD.to < CITY.HALF || (TD.warnT > 0 && TD.warnT < 3.5);
  TD.level += Math.sign((up ? TIDE.LEVEL : TIDE.SEA) - TD.level) * Math.min(dt * 0.45, Math.abs((up ? TIDE.LEVEL : TIDE.SEA) - TD.level));
  if (TD.line < CITY.HALF) for (const list of movers) for (const o of list) if (o.state === 0 && ringOf(o.x, o.z) > TD.line) wash(o);
  stepHoles(dt, holes, events, timeLeft);
  stepWash(dt, events);
}

/** Things that arrive later (building sites) have to be known to the flood as well. */
export function trackObject(o) {
  const m = ringOf(o.x, o.z); let i = order.length;
  while (i > head && ringOf(order[i - 1].x, order[i - 1].z) < m) i--;
  order.splice(i, 0, o);
}

// ---- holes in the water
function stepHoles(dt, holes, events, timeLeft) {
  let alive = 0;
  for (const h of holes) {
    if (!h.alive) { h.wet = 0; h.inWater = false; continue; }
    alive++;
    if (TD.kingUp) { h.wet = 0; h.inWater = false; continue; }
    h.inWater = ringOf(h.x, h.z) > TD.line + 0.5;
    if (!h.inWater) { h.wet = Math.max(0, h.wet - dt * 3); h.wetStep = 0; continue; }
    if (h.wet <= 0) events.push({ type: 'wet', hole: h });
    h.wet += dt;
    if (TD.standing && h.wet >= TIDE.DROWN) { sweep(h, events); alive--; continue; }
    if (h.wet < TIDE.GRACE) continue;
    h.wetStep -= dt;
    if (h.wetStep <= 0) { h.wetStep = TIDE.SHRINK; if (h.shrink()) events.push({ type: 'shrink', hole: h }); }
  }
  if (!TD.kingUp || alive < 2) return;
  TD.kingT -= dt;
  if (TD.kingT > 0) return;
  let small = null;
  for (const h of holes) if (h.alive && (!small || (h.level - small.level || h.mass - small.mass || h.score - small.score) < 0)) small = h;
  sweep(small, events);
  TD.kingT = Math.min(TIDE.SWEEP, Math.max(0.4, (timeLeft - 0.8) / alive));
}
function sweep(h, events) {
  h.alive = false; h.eliminated = true; h.noRespawn = true; h.group.visible = false; h.boostT = 0;
  events.push({ type: 'swept', hole: h });
}

// ---- things in the water
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
function wash(o) {
  gridRemove(o); o.state = 3; o.lean = 0; o.leanT = 0; o.wt = 0; o.wk = hash(o.id + 1);
  if (!o.vis) { finish(o); return; }   // nobody sees it: no need to animate it
  o.wy = o.y; washing.push(o);
  if (o.kind === 'person') { const p = o.parts[0]; p.pool.setAttr('aAnim', p.id, o.wk * 6, 1, 3); }   // arms up
}
function finish(o) { o.state = 2; o.ring = false; o.dirty = false; hideObject(o); }
function stepWash(dt, events) {
  let n = 0;
  for (let i = 0; i < washing.length; i++) {
    const o = washing[i]; if (o.state !== 3) continue;
    o.wt += dt;
    const ax = Math.abs(o.x) > Math.abs(o.z), ox = ax ? Math.sign(o.x) : 0, oz = ax ? 0 : Math.sign(o.z);   // out to sea
    if (o.kind === 'building') {
      // the ground gives way: the whole building goes down like a ship, listing a little
      const T = 3.2 + o.h * 0.035, u = Math.min(1, o.wt / T), e = u * u * (0.5 + 0.5 * u);
      o.y = -(o.h + 2) * e; const lean = Math.min(0.2, 2.2 / o.h + 0.05) * Math.sin(u * 1.57) * (o.wk > 0.5 ? 1 : -1);
      o.q.setFromAxisAngle(_ax.set(oz, 0, -ox), lean);
      if (((o.wt - dt) * 3 | 0) !== (o.wt * 3 | 0)) events.push({ type: 'splash', x: o.x, z: o.z, s: o.size });
      if (u >= 1) { finish(o); continue; }
    } else {
      const person = o.kind === 'person', tall = !person && o.h > o.size * 2.6, life = 5 + o.wk * 3, lift = Math.min(1, o.wt * 1.4);
      const gone = Math.max(0, o.wt - life), bob = Math.sin(o.wt * 2.4 + o.wk * 6) * 0.07;
      const rest = TIDE.LEVEL - o.base - (tall ? o.h * 0.5 : person ? 1.05 : Math.min(o.h * 0.42, 0.75));
      o.y = o.wy + (rest - o.wy) * lift + bob * lift - gone * gone * (1.2 + o.h * 0.4);
      const sp = (0.7 + o.wk * 1.1) * lift; o.x += (ox * sp + oz * Math.sin(o.wt + o.wk * 9) * 0.3) * dt; o.z += (oz * sp + ox * Math.sin(o.wt + o.wk * 9) * 0.3) * dt;
      o.yaw += (o.wk - 0.5) * 0.9 * dt;
      o.q.setFromAxisAngle(_ax.set(Math.cos(o.wk * 6.3), 0, Math.sin(o.wk * 6.3)), tall ? lift * lift * 1.42 : bob * 1.6);
      o.ring = person && gone === 0 && lift > 0.3;
      if (gone > 1.6) { finish(o); continue; }
    }
    o.dirty = true; washing[n++] = o;
  }
  washing.length = n;
}

// ---- visuals that belong to the flood: swim rings under the people who did not run in time
const RINGS = 48; let rings = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
export function initTide(scene) {
  const g = new THREE.TorusGeometry(0.46, 0.17, 7, 14); g.rotateX(Math.PI / 2);
  const col = new Float32Array(g.attributes.position.count * 3); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const w = Math.floor(uv.getX(i) * 14 + 0.01) % 4 < 2; col[i * 3] = 1; col[i * 3 + 1] = col[i * 3 + 2] = w ? 1 : 0.16; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  rings = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), RINGS);
  rings.frustumCulled = false; rings.visible = false; rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(rings);
}
export function drawTide() {
  let n = 0;
  if (washing.length) for (const o of washing) if (o.ring && n < RINGS) rings.setMatrixAt(n++, _m.compose(_p.set(o.x, TIDE.LEVEL + 0.06 + Math.sin(o.wt * 2.4 + o.wk * 6) * 0.07, o.z), _q, _s));
  rings.visible = n > 0; if (n) { rings.count = n; rings.instanceMatrix.needsUpdate = true; }
  const s = TD.warnT > 0 ? Math.min(1, (TD.warn - TD.warnT) * 2) : TD.line > TD.to ? 1 : 0;
  syncUniforms(s);
}
function syncUniforms(s) {
  U.uTide.value.set(TD.line, s > 0 ? (TD.warnT > 0 ? TD.warnL : TD.to) : 1e4, s, TD.level);
}
