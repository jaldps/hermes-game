// Rig of the riders: collects coloured parts bound to named bones and bakes them into ONE SkinnedMesh.
// Rig space = the bind pose: standing at the origin, facing +Z, the rider's LEFT side on +X, arms straight down.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head',
  'upperArmL', 'foreArmL', 'handL', 'upperArmR', 'foreArmR', 'handR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const PARENT = { root: null, hips: 'root', spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck',
  upperArmL: 'chest', foreArmL: 'upperArmL', handL: 'foreArmL', upperArmR: 'chest', foreArmR: 'upperArmR', handR: 'foreArmR',
  thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR' };
const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));

/** Bind-pose joint positions (rig space) from body proportions B. */
export function jointPositions(B) {
  if (B.J) return B.J;                       // baked realistic body
  const ank = B.legLen - 0.02 - B.thighLen - B.shinLen;
  const J = {
    root: [0, 0, 0], hips: [0, B.legLen, 0], spine: [0, B.legLen + 0.08, 0], chest: [0, B.waistY, 0],
    neck: [0, B.neckY, 0], head: [0, B.neckY + B.neckLen, 0],
    upperArmL: [B.shoulderW, B.shoulderY, 0], foreArmL: [B.shoulderW, B.shoulderY - B.upperArm, 0], handL: [B.shoulderW, B.shoulderY - B.upperArm - B.foreArm, 0],
    thighL: [B.hipW, B.legLen - 0.02, 0], shinL: [B.hipW, B.legLen - 0.02 - B.thighLen, 0], footL: [B.hipW, ank, 0],
  };
  for (const k of ['upperArm', 'foreArm', 'hand', 'thigh', 'shin', 'foot']) { const p = J[k + 'L']; J[k + 'R'] = [-p[0], p[1], p[2]]; }
  return J;
}

export function createOutlineMaterial(width, color) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOutline = { value: width };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOutline; attribute float aOut;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * uOutline * aOut;');
  };
  m.customProgramCacheKey = () => 'ridge-outline-v1';
  return m;
}

// ---------------------------------------------------------------------------------------------
const _c = new THREE.Color();
export class RigBuilder {
  constructor(B) {
    this.B = B; this.J = jointPositions(B); this.parts = [];
  }
  /**
   * Add a part. geo is in RIG space (bind pose) unless opts.local is true (then it is relative to the bone joint).
   * color: hex | (x,y,z)=>hex.  opts: { rough=0.6, metal=0, emissive=0, bind: (x,y,z)=>[boneA, boneB, wB] }
   */
  add(bone, geo, color, opts = {}) {
    if (!(bone in BI)) throw new Error('unknown bone ' + bone);
    if (opts.local) { const p = this.J[bone]; geo.translate(p[0], p[1], p[2]); }
    if (geo.index === null) geo = geo; // non-indexed supported as-is
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    const pos = geo.attributes.position, n = pos.count;
    const col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), pbr = new Float32Array(n * 3);
    const out = new Float32Array(n).fill(opts.outline ?? 1);   // toon-outline weight (0 = no ink line, e.g. pupils)
    const fn = typeof color === 'function' ? color : null; if (!fn) _c.set(color).convertSRGBToLinear();
    for (let i = 0; i < n; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (fn) _c.set(fn(x, y, z)).convertSRGBToLinear();
      col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b;
      if (opts.bind) { const [a, b, w] = opts.bind(x, y, z); si[i * 4] = BI[a]; si[i * 4 + 1] = BI[b]; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
      else { si[i * 4] = BI[bone]; sw[i * 4] = 1; }
      pbr[i * 3] = opts.rough ?? 0.62; pbr[i * 3 + 1] = opts.metal ?? 0; pbr[i * 3 + 2] = opts.emissive ?? 0;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    geo.setAttribute('aPbr', new THREE.BufferAttribute(pbr, 3));
    geo.setAttribute('aOut', new THREE.BufferAttribute(out, 1));
    geo.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    this.parts.push(geo);
    return geo;
  }
  /** Part with its own 4-bone skinning. d: { pos, nor, idx, si, sw }; opts also: fx (kind, value per vertex), kind, out. */
  addSkinned(d, color, opts = {}) {
    const n = d.pos.length / 3, geo = new THREE.BufferGeometry(), col = new Float32Array(n * 3), pbr = new Float32Array(n * 3), fx = opts.fx ?? new Float32Array(n * 2), fn = typeof color === 'function' ? color : null; if (!fn) _c.set(color).convertSRGBToLinear();
    for (let i = 0; i < n; i++) {
      if (fn) _c.set(fn(d.pos[i * 3], d.pos[i * 3 + 1], d.pos[i * 3 + 2])).convertSRGBToLinear();
      col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; pbr[i * 3] = opts.rough ?? 0.62; pbr[i * 3 + 1] = opts.metal ?? 0; pbr[i * 3 + 2] = opts.emissive ?? 0;
      if (opts.kind) { fx[i * 2] = opts.kind; fx[i * 2 + 1] = d.pos[i * 3] * 14; }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(d.pos), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(d.nor), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(d.idx), 1));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(d.si), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(d.sw), 4));
    geo.setAttribute('aPbr', new THREE.BufferAttribute(pbr, 3)); geo.setAttribute('aOut', new THREE.BufferAttribute(opts.out ?? new Float32Array(n).fill(opts.outline ?? 1), 1)); geo.setAttribute('aFx', new THREE.BufferAttribute(fx, 2));
    if (d.src) geo.userData.src = d.src; this.parts.push(geo); return geo;
  }
  /** Same as add() for a geometry built relative to a bone joint (e.g. a hand mitten at the wrist). */
  addLocal(bone, geo, color, opts = {}) { return this.add(bone, geo, color, { ...opts, local: true }); }
  /** Symmetric helper: geo built for the LEFT side (+x); adds it to boneL and a mirrored copy to boneR. */
  addPair(boneBase, geoL, color, opts = {}) {
    const g2 = geoL.clone(); g2.scale(-1, 1, 1); flipWinding(g2);
    this.add(boneBase + 'L', geoL, color, opts); this.add(boneBase + 'R', g2, color, opts);
  }
  build(material) {
    const ready = (list) => list.map((g) => (g.index ? g : indexify(g))), indexed = ready(this.parts);
    const geo = mergeGeometries(indexed, false), under = (list, g) => { let at = 0; g.userData.src = []; for (const p of list) { if (p.userData.src) g.userData.src.push([at, p.userData.src]); at += p.attributes.position.count; } };   // the skin each garment lies on (for shape.js)
    under(indexed, geo);
    geo.computeBoundingSphere();
    const bones = BONES.map((name) => { const b = new THREE.Bone(); b.name = name; return b; });
    BONES.forEach((name, i) => {
      const p = this.J[name], par = PARENT[name];
      if (par) { const q = this.J[par]; bones[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bones[BI[par]].add(bones[i]); }
      else bones[i].position.set(p[0], p[1], p[2]);
      bones[i].rotation.order = 'YXZ';
    });
    const mesh = new THREE.SkinnedMesh(geo, material);
    mesh.add(bones[0]);
    mesh.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(bones);
    mesh.bind(skeleton);
    mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
    // toon outline: inverted hull sharing the skeleton (1 extra draw, no shadow)
    // only parts that want a contour (hair and lashes do not) go in the hull: same buffers, shorter index
    const oGeo = new THREE.BufferGeometry(), ix = geo.index.array, ao = geo.attributes.aOut.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (ao[ix[i]] > 0) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    for (const k of ['position', 'normal', 'skinIndex', 'skinWeight', 'aOut']) oGeo.setAttribute(k, geo.attributes[k]); oGeo.setIndex(new THREE.BufferAttribute(new Uint32Array(keep), 1)); oGeo.boundingSphere = geo.boundingSphere;
    const outline = new THREE.SkinnedMesh(oGeo, createOutlineMaterial(this.outline ?? (this.B.real ? 0.0028 : 0.011), this.outlineColor ?? 0x1a1030));
    outline.bind(skeleton, mesh.bindMatrix); outline.castShadow = false; outline.frustumCulled = false; outline.renderOrder = -1;
    mesh.add(outline);
    return { mesh, bones, outline };
  }
}
function flipWinding(g) {
  if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.index.needsUpdate = true; }
  const n = g.attributes.normal; if (n) for (let i = 0; i < n.count; i++) n.setX(i, n.getX(i)); // normals already mirrored by scale()
  return g;
}
function indexify(g) { const n = g.attributes.position.count, idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; }

