// Aim guide for the human player: only the first stretch of the shot, fading out. It deliberately does not show where the
// shell lands (that is the game); optics outfits make it longer. Same physics as the live shell, wind included. Before
// loading it assumes the power of the last shot (or TURN.guidePower); while FIRE is held it follows the power bar.
import * as THREE from 'three';
import { TURN, PHYS } from './config.js';
import { stepBody, launchSpeed } from './physics.js';
import { getArrow } from '../arrows/index.js';

const MAX = 48, GAP = 0.5, INK = new THREE.Color(0x0a1228), WHITE = new THREE.Color(0xffffff);
const IDLE = new THREE.Color(0xfff2a8), LOAD = new THREE.Color(0xffc21a);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _b = { x: 0, y: 0, vx: 0, vy: 0 };

/** A disc with a dark border, so the dots read over snow, clouds and lava alike. */
function dotGeometry() {
  const pos = [], col = [];
  for (const [r, c] of [[1, INK], [0.68, WHITE]]) {
    const g = new THREE.CircleGeometry(r, 12), t = g.toNonIndexed(), a = t.attributes.position;
    for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), 0); col.push(c.r, c.g, c.b); }
    g.dispose(); t.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

export class AimGuide {
  constructor(root, match) {
    this.match = match;
    this.dots = new THREE.InstancedMesh(dotGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }), MAX);
    this.dots.frustumCulled = false; this.dots.count = 0; this.dots.renderOrder = 7; root.add(this.dots);
  }
  update() {
    const m = this.match, a = m.active, D = this.dots, T = m.terrain;
    if (m.phase !== 'act' || !a || !a.human || !a.alive || a.walking) { D.count = 0; return; }
    const ang = a.aimWorld(T), o = m.muzzle(a, ang), sp = launchSpeed(a.charging ? Math.max(a.power, 8) : a.lastPower > 0 ? a.lastPower : TURN.guidePower);
    _b.x = o.x; _b.y = o.y; _b.vx = Math.cos(ang) * sp; _b.vy = Math.sin(ang) * sp;
    const ph = getArrow(a.arrowId).physics, len = a.stats.previewLen; let dist = 0, next = GAP, n = 0;
    for (let k = 0; k < 900 && n < MAX && dist < len; k++) {
      const ox = _b.x, oy = _b.y; stepBody(_b, PHYS.substep, m.wind, ph, a.stats.windResist); dist += Math.hypot(_b.x - ox, _b.y - oy);
      if (T.solid(_b.x, _b.y)) break;
      if (dist < next) continue;
      next += GAP; const s = (a.charging ? 0.155 : 0.14) * (1 - 0.75 * dist / len);
      D.setMatrixAt(n++, _m.compose(_p.set(_b.x, _b.y, 0), _q, _s.set(s, s, 1)));
    }
    D.material.color.copy(a.charging ? LOAD : IDLE); D.count = n; D.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.dots.geometry.dispose(); this.dots.material.dispose(); this.dots.dispose(); }
}
