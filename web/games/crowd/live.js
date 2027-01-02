// Things that move on the map besides people: vehicles with their warning strip, and pick-ups with a light beam.
import * as THREE from 'three';
import { POWERS } from './config.js';
import { S } from './sim.js';
import { PU, powerLeft } from './powerups.js';
import { TR } from './traffic.js';
import { prop as propGeo } from './geom.js';
import { paintMaterial } from './materials.js';

const MAXV = 8, KINDS = Object.keys(POWERS), COLORS = ['#ffd43b', '#ff6b6b', '#4dabf7', '#ffffff', '#69db7c', '#b197fc', '#ff922b', '#63e6be'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
let cars, buses, strip, beam, disc; const items = {};

function inst(scene, g, m, n, shadow = true) { const im = new THREE.InstancedMesh(g, m, n); im.count = 0; im.frustumCulled = false; im.castShadow = shadow; im.receiveShadow = shadow; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, _c.set('#fff')); scene.add(im); return im; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function initLive(scene) {
  const mat = paintMaterial({ rough: 0.3, metal: 0.1, env: 1.2, aoH: 0.7, aoMin: 0.55 });
  cars = inst(scene, propGeo('car', {}), mat, MAXV); buses = inst(scene, propGeo('bus', {}), mat, MAXV);
  // chevrons on the road ahead of a moving vehicle
  const chev = canvasTex(64, 256, g => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; for (let k = 0; k < 4; k++) { g.globalAlpha = 0.25 + k * 0.22; g.beginPath(); g.moveTo(10, 48 + k * 62); g.lineTo(32, 24 + k * 62); g.lineTo(54, 48 + k * 62); g.stroke(); } });
  const sg = new THREE.PlaneGeometry(2.2, 8); sg.rotateX(-Math.PI / 2); sg.rotateY(Math.PI);      // texture top points along +z, the way vehicles face
  strip = inst(scene, sg, new THREE.MeshBasicMaterial({ map: chev, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), MAXV, false); strip.renderOrder = 1;
  const pm = paintMaterial({ rough: 0.28, metal: 0.15, env: 1.3, aoMin: 0.85, see: false });
  for (const k of KINDS) items[k] = inst(scene, propGeo('pu_' + k, {}), pm, PU.items.length);
  const fade = canvasTex(4, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.55, 'rgba(255,255,255,.28)'); l.addColorStop(1, 'rgba(255,255,255,.85)'); g.fillStyle = l; g.fillRect(0, 0, 4, 64); });
  const bg = new THREE.CylinderGeometry(1.25, 1.0, 11, 20, 1, true); bg.translate(0, 5.5, 0);
  beam = inst(scene, bg, new THREE.MeshBasicMaterial({ map: fade, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), PU.items.length, false); beam.renderOrder = 3;
  const ring = canvasTex(128, 128, g => { g.translate(64, 64); g.strokeStyle = '#fff'; g.lineWidth = 9; g.setLineDash([26, 12]); g.beginPath(); g.arc(0, 0, 56, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); });
  const dg = new THREE.PlaneGeometry(4.4, 4.4); dg.rotateX(-Math.PI / 2);
  disc = inst(scene, dg, new THREE.MeshBasicMaterial({ map: ring, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), PU.items.length, false); disc.renderOrder = 1;
}
function put(im, x, y, z, rot, s, color, sz = s) {
  const i = im.count++; _q.setFromAxisAngle(UP, rot); im.setMatrixAt(i, _m.compose(_v.set(x, y, z), _q, _s.set(s, s, sz))); im.setColorAt(i, _c.set(color));
}
const flush = im => { if (!im.count) return; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; };

export function updateLive(vb, t) {
  cars.count = buses.count = strip.count = beam.count = disc.count = 0; for (const k of KINDS) items[k].count = 0;
  for (const v of TR.list) {
    if (v.x < vb.x0 - 12 || v.x > vb.x1 + 12 || v.z < vb.z0 - 12 || v.z > vb.z1 + 12) continue;
    const rot = v.axis ? (v.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (v.dir > 0 ? 0 : Math.PI);
    put(v.bus ? buses : cars, v.x, v.blocked ? 0.03 * Math.abs(Math.sin(t * 22)) : 0, v.z, rot, 1, v.bus ? '#ff7a59' : COLORS[v.color]);
    const k = Math.min(1, v.v / v.vmax); if (k < 0.3) continue;
    const a = v.hl + 4.4 * k; put(strip, v.x + (v.axis ? v.dir * a : 0), 0.05, v.z + (v.axis ? 0 : v.dir * a), rot, 1, '#ffb21f', k);
  }
  for (const it of PU.items) {
    if (!it.on) continue;
    const age = S.time - it.born, pop = Math.min(1, age * 3), left = powerLeft(it); if (left < 0.17 && Math.sin(t * 18) < -0.2) continue;      // blink before it goes
    const s = pop * (1 + 0.06 * Math.sin(t * 5)), col = POWERS[it.kind].color;
    put(items[it.kind], it.x, it.y + 1.0 + 0.22 * Math.sin(t * 3), it.z, t * 1.6, s * 1.5, '#ffffff');
    put(beam, it.x, it.y, it.z, 0, pop, col); put(disc, it.x, it.y + 0.05, it.z, t * 0.8, pop * (1 + 0.05 * Math.sin(t * 5)), col);
  }
  flush(cars); flush(buses); flush(strip); flush(beam); flush(disc); for (const k of KINDS) flush(items[k]);
}
