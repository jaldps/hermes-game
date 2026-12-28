// Building blocks for the tanks: plates, wheels and tubes, a parts collector that merges them per moving node, and the paint shader.
// Axes of a tank at rest: +x forward, +y up, +z towards the player. World units, ground at y = 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
/** Armour plate: a side profile [[x, y], ...] extruded to width w with chamfered edges. */
export function prism(pts, w, bevel = 0.03) {
  const depth = Math.max(0.001, w - bevel * 2);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(V2)), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 8 });
  return g.translate(0, 0, -depth / 2);
}
export function box(w, h, d, bevel = 0.02) { bevel = Math.min(bevel, w / 2.5, h / 2.5, d / 2.5); return prism([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, bevel); }
/** Solid of revolution around x: profile [[x, r], ...] from back to front. */
export function turned(profile, seg = 20) { return new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(Math.max(0.0001, r), x)), seg).rotateZ(-Math.PI / 2); }
/** Cylinder along x / y / z. */
export const rodX = (r, l, seg = 14) => new THREE.CylinderGeometry(r, r, l, seg).rotateZ(Math.PI / 2);
export const rodY = (r, l, seg = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, l, seg);
export const rodZ = (r, l, seg = 14) => new THREE.CylinderGeometry(r, r, l, seg).rotateX(Math.PI / 2);
export const ball = (r, seg = 16) => new THREE.SphereGeometry(r, seg, Math.max(8, seg >> 1));
export const ring = (r, t, seg = 18) => new THREE.TorusGeometry(r, t, 6, seg);
export const at = (g, x, y, z = 0, rz = 0, rx = 0, ry = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };

/** Paint slots of a part: the camouflage of the kit, or one of its plain colours. Anything else is a hex colour of its own. */
export const PAINT = 'paint', TRIM = 'trim', STEEL = 0x5b626c, DARK = 0x23262c, RUBBER = 0x1b1c1f, GLASS = 0x9fe4ff;
const _c = new THREE.Color();

/** Collects parts per node and merges each node into one geometry. */
export class Parts {
  constructor(colors, origins) { this.colors = colors; this.origins = origins; this.nodes = {}; }
  /** o: { rough, metal, glow } */
  add(node, g, color, o = {}) {
    if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.attributes.position.count, P = g.attributes.position.array, [ox, oy] = this.origins[node] ?? [0, 0], paint = color === PAINT ? 1 : 0;
    _c.set(color === PAINT ? 0xffffff : color === TRIM ? this.colors.trim : color);
    const col = new Float32Array(n * 3), pbr = new Float32Array(n * 4), rest = new Float32Array(n * 3), rough = o.rough ?? (paint ? 0.62 : 0.55), metal = o.metal ?? (paint ? 0.12 : 0.2);
    for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; pbr[i * 4] = rough; pbr[i * 4 + 1] = metal; pbr[i * 4 + 2] = o.glow ?? 0; pbr[i * 4 + 3] = paint; rest[i * 3] = P[i * 3] + ox; rest[i * 3 + 1] = P[i * 3 + 1] + oy; rest[i * 3 + 2] = P[i * 3 + 2]; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aPbr', new THREE.BufferAttribute(pbr, 4)); g.setAttribute('aRest', new THREE.BufferAttribute(rest, 3));
    (this.nodes[node] ??= []).push(g); return g;
  }
  /** the same part on both sides */
  pair(node, make, color, o) { for (const s of [1, -1]) this.add(node, make(s), color, o); }
  build() { const out = {}; for (const k in this.nodes) { out[k] = mergeGeometries(this.nodes[k]); out[k].computeBoundingSphere(); for (const g of this.nodes[k]) g.dispose(); } return out; }
}

/** Unit wheel (radius 1, width 1, axis z): tyre or steel rim with bolts. */
export function wheelGeometry(kind, colors) {
  const p = new Parts(colors, {});
  if (kind === 'tyre') {
    p.add('w', new THREE.LatheGeometry([[0.58, -0.42], [0.86, -0.5], [0.98, -0.36], [1, -0.12], [1, 0.12], [0.98, 0.36], [0.86, 0.5], [0.58, 0.42]].map(V2), 26).rotateX(Math.PI / 2), RUBBER, { rough: 0.95, metal: 0 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; for (const s of [1, -1]) p.add('w', at(box(0.09, 0.05, 0.42, 0.01), 0, 1.0, s * 0.23, 0, 0, s * 0.35).rotateZ(a + (s > 0 ? 0.09 : 0)), 0x26272b, { rough: 1, metal: 0 }); }
    p.add('w', new THREE.LatheGeometry([[0.0001, -0.3], [0.3, -0.34], [0.5, -0.24], [0.62, -0.42], [0.62, 0.42], [0.5, 0.24], [0.3, 0.34], [0.0001, 0.3]].map(V2), 20).rotateX(Math.PI / 2), TRIM, { rough: 0.5 });
  } else {
    p.add('w', new THREE.LatheGeometry([[0.8, -0.5], [1, -0.46], [1, 0.46], [0.8, 0.5]].map(V2), 24).rotateX(Math.PI / 2), RUBBER, { rough: 0.9, metal: 0 });
    p.add('w', new THREE.LatheGeometry([[0.0001, -0.42], [0.22, -0.5], [0.3, -0.3], [0.66, -0.2], [0.82, -0.44], [0.82, 0.44], [0.66, 0.2], [0.3, 0.3], [0.22, 0.5], [0.0001, 0.42]].map(V2), 24).rotateX(Math.PI / 2), TRIM, { rough: 0.55 });
  }
  for (const s of [1, -1]) { p.add('w', at(rodZ(0.16, 0.12, 8), 0, 0, s * 0.42), STEEL, { metal: 0.7, rough: 0.4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.add('w', at(rodZ(0.055, 0.1, 6), Math.cos(a) * 0.46, Math.sin(a) * 0.46, s * 0.26), DARK, { metal: 0.6, rough: 0.4 }); } }
  return p.build().w;
}
/** One track shoe: length 1 along x, outer side +y, width 1 along z. */
export function shoeGeometry(colors) {
  const p = new Parts(colors, {}); p.add('s', box(0.9, 0.36, 1, 0.08), 0x34363b, { metal: 0.55, rough: 0.55 }); p.add('s', at(box(0.26, 0.36, 0.98, 0.05), 0.12, 0.3), 0x4a4d54, { metal: 0.6, rough: 0.45 });
  p.pair('s', (s) => at(box(0.5, 0.3, 0.12, 0.03), 0, -0.25, s * 0.18), 0x2a2c30, { metal: 0.5, rough: 0.6 }); return p.build().s;
}
/** Closed belt around circles [[x, y, r], ...]: their convex hull, grown by t, as evenly spaced [x, y, angle]. */
export function belt(circles, t, count) {
  const pts = []; for (const [x, y, r] of circles) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([x + Math.cos(a) * (r + t), y + Math.sin(a) * (r + t)]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (l) => { const h = []; for (const p of l) { while (h.length > 1) { const [a, b] = [h[h.length - 2], h[h.length - 1]]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; };
  const H = [...half(pts), ...half(pts.reverse())], L = [0]; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = L[H.length];
  /** place k + shift (0..1 of one shoe) on the belt; runs forward along the bottom when the tank drives backwards */
  const point = (s, out) => { s = ((s % total) + total) % total; let i = 0; while (L[i + 1] < s) i++; const a = H[i], b = H[(i + 1) % H.length], u = (s - L[i]) / Math.max(1e-6, L[i + 1] - L[i]); out[0] = a[0] + (b[0] - a[0]) * u; out[1] = a[1] + (b[1] - a[1]) * u; out[2] = Math.atan2(b[1] - a[1], b[0] - a[0]); return out; };
  return { total, step: total / count, count, point };
}

export const PATTERNS = { plain: 0, blotch: 1, splinter: 2, tiger: 3, digital: 4, racing: 5 };
/** Paint: camouflage, worn paint, dust from the ground up, soot when wrecked, a flash when hit. */
export function tankMaterial(c) {
  const col = (h) => ({ value: new THREE.Color(h) });
  const u = { uA: col(c.a), uB: col(c.b), uC: col(c.c), uPat: { value: PATTERNS[c.pattern] ?? 0 }, uSeed: { value: c.seed ?? 0 }, uFlash: { value: 0 }, uBurn: { value: 0 }, uHeat: { value: 0 }, uDust: col(c.dust ?? 0x9a8a6c) };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); mat.userData.u = u;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPbr; attribute vec3 aRest; varying vec4 vPbr; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr; vRest = aRest;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vPbr; varying vec3 vRest; uniform vec3 uA, uB, uC, uDust; uniform float uPat, uSeed, uFlash, uBurn, uHeat;
float th(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(th(i),th(i+vec3(1,0,0)),f.x),mix(th(i+vec3(0,1,0)),th(i+vec3(1,1,0)),f.x),f.y),mix(mix(th(i+vec3(0,0,1)),th(i+vec3(1,0,1)),f.x),mix(th(i+vec3(0,1,1)),th(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 camo(vec3 p){
  vec3 q = p + uSeed * 7.3; float e = .02;
  if (uPat < .5) return uA;
  if (uPat < 1.5) { float a = tn(q * 2.4) + .35 * tn(q * 6.), b = tn(q * 2.1 + 19.) + .3 * tn(q * 7. + 5.); vec3 c = mix(uA, uB, smoothstep(.74 - e, .74 + e, a)); return mix(c, uC, smoothstep(.86 - e, .86 + e, b)); }
  if (uPat < 2.5) { float k = q.x * 1.5 + q.y * 1.1 + q.z * .7, m = abs(fract(k) - .5) * 2., n = abs(fract(q.x * 1.1 - q.y * 1.7 + q.z * .4 + .3) - .5) * 2.; vec3 c = mix(uA, uB, smoothstep(.55 - e, .55 + e, m)); return mix(c, uC, smoothstep(.74 - e, .74 + e, n)); }
  if (uPat < 3.5) { float m = sin(q.x * 9. + tn(q * 3.) * 5. + q.z * 2.); vec3 c = mix(uA, uB, smoothstep(.35, .45, m)); return mix(c, uC, smoothstep(.93, .97, m)); }
  if (uPat < 4.5) { vec3 g = floor(q * 11.) / 11.; float a = tn(g * 2.6) + .4 * th(g * 9.), b = tn(g * 2.3 + 31.) + .4 * th(g * 5.); vec3 c = mix(uA, uB, step(.78, a)); return mix(c, uC, step(.95, b)); }
  float d = p.y - .30 * p.x; vec3 c = mix(uA, uB, smoothstep(.98 - e, .98 + e, d)); return mix(c, uC, smoothstep(.90 - e, .90 + e, d) * (1. - smoothstep(.98 - e, .98 + e, d)));
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float grit = tn(vRest * 9.) * .6 + tn(vRest * 31.) * .4, chip = 0.;
      if (vPbr.w > .5) { diffuseColor.rgb = camo(vRest); chip = smoothstep(.80, .84, tn(vRest * 14. + 3.) * .7 + tn(vRest * 47.) * .3); diffuseColor.rgb = mix(diffuseColor.rgb * (.9 + .2 * grit), vec3(.30, .31, .33), chip * .7); }
      float dust = smoothstep(.75, .05, vRest.y + (grit - .5) * .35) * .55 * (1. - step(.5, vPbr.z)); diffuseColor.rgb = mix(diffuseColor.rgb, uDust * (.75 + .4 * grit), dust);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .032, .03) * (.6 + grit), uBurn * smoothstep(.15, .6, grit + uBurn * .5));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + (grit - .5) * .22 + dust * .4 - chip * .2 + uBurn * .3, .08, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(vPbr.y + chip * .5, 0., 1.) * (1. - uBurn * .7);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPbr.z * (1. + uHeat * 1.6) * (1. - uBurn);')
      .replace('#include <opaque_fragment>', `float nv = saturate(dot(normal, normalize(vViewPosition))), fr = pow(1. - nv, 3.); outgoingLight += vec3(.85, .93, 1.) * fr * .16 * (1. - uBurn);
        outgoingLight = mix(outgoingLight, vec3(1.), uFlash);
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'bowbrawl-tank-v1';
  return mat;
}
