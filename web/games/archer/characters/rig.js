// Procedural toon character rig (owner: Characters specialist).
//  RigBuilder  — collects coloured primitive parts bound to named bones and bakes them into ONE SkinnedMesh
//                (one draw call + one shadow call per character).
//  Character   — runtime: procedural animation (idle, walk, aim/draw, release, hit, fall, victory, defeat, dead),
//                two-bone IK for the bow arms, bow + string + nocked arrow, hit shapes, launch point.
// Rig space = the bind pose: standing at the origin, facing +Z, character's LEFT side on +X, arms straight down.
// The game always treats a character as facing +X ("right"); facing left is a mirror (holder.scale.x = -1).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, damp, lerp } from '../core/util.js';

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

// ---------------------------------------------------------------------------------------------
// Material: standard PBR + per-vertex roughness/metalness/emissive (aPbr), fresnel rim and hit flash.
export function createCharacterMaterial(look = null) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  const col = (h) => new THREE.Color(h ?? 0x000000), L = look ?? {};
  const u = { uRim: { value: new THREE.Color(0xfff2dd) }, uRimAmt: { value: look ? 0.16 : 0.45 }, uFlash: { value: new THREE.Color(0xffffff) }, uFlashAmt: { value: 0 },
    uEye: { value: new THREE.Vector3(...(L.eye ?? [0, 0, 0])) }, uIris: { value: col(L.iris) }, uLip: { value: col(L.lip) }, uBrow: { value: col(L.brow) }, uShadow: { value: col(L.shadow) }, uFem: { value: L.fem ? 1 : 0 }, uStub: { value: L.stubble ?? 0 },
    uMouth: { value: new THREE.Vector3(...(L.mouth ?? [0, 0, 0])) }, uSmile: { value: 0 } };
  mat.userData.u = u;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPbr; attribute vec2 aFx; uniform vec3 uMouth, uEye; uniform float uSmile; varying vec3 vPbr; varying vec2 vFx; varying vec3 vBind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPbr = aPbr; vFx = aFx; vBind = position;
      if (uSmile > 0. && aFx.x > .5 && aFx.x < 1.5) {            // smile: mouth corners out and up, cheeks lifted, lower lids raised
        vec2 m = vec2(abs(position.x) - uMouth.x, position.y - uMouth.y); float sd = sign(position.x), f = uSmile * smoothstep(uMouth.z - .06, uMouth.z - .015, position.z);
        vec2 c1 = m / vec2(.013, .013), c2 = (m - vec2(.012, .03)) / vec2(.018, .016), c3 = (vec2(abs(position.x) - uEye.x, position.y - uEye.y + .013)) / vec2(.018, .006);
        float a = exp(-dot(c1, c1)) * f, b = exp(-dot(c2, c2)) * f, c = exp(-dot(c3, c3)) * f;
        transformed += vec3(sd * (.0085 * a + .001 * b), .0095 * a + .003 * b + .0018 * c, -.0025 * a + .0035 * b);
      }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPbr; varying vec2 vFx; varying vec3 vBind; uniform vec3 uMouth; uniform float uSmile; uniform vec3 uRim, uFlash, uEye, uIris, uLip, uBrow, uShadow; uniform float uRimAmt, uFlashAmt, uFem, uStub;
float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fxR = 0., fxE = 0., skinK = 0.; int kd = int(vFx.x + .5);
      if (kd == 1) {                                             // skin + painted make-up
        skinK = 1.; vec2 e = vec2(abs(vBind.x) - uEye.x, vBind.y - uEye.y); float face = smoothstep(uEye.z - .03, uEye.z - .012, vBind.z);
        diffuseColor.rgb *= .94 + .1 * n3(vBind * 55.) + .04 * n3(vBind * 260.);
        float ck = exp(-dot((e - vec2(.016, -.043)) / vec2(.024, .017), (e - vec2(.016, -.043)) / vec2(.024, .017)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.04, .74, .7), ck * face * (.18 + .26 * uFem));
        float lid = smoothstep(.034, .012, length((e - vec2(.003, .012)) / vec2(1.25, .8))) * step(-.004, e.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, uShadow, lid * face * .62 * uFem);
        float ln = smoothstep(.0215, .0185, length(e / vec2(1.05, .62))) + smoothstep(.0035, .001, abs(e.y - .004 - (e.x - .017) * .55)) * smoothstep(.015, .019, e.x) * smoothstep(.032, .026, e.x);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .01, .014), clamp(ln, 0., 1.) * face * (.25 + .65 * uFem));
        float bx = (e.x + .022) / .056, by = mix(.027, .0365, uFem) + sin(clamp(bx, 0., 1.) * 2.5) * mix(.004, .009, uFem) - .004 * bx, bw = mix(.0055, .0034, uFem) * (1. - .65 * clamp(bx, 0., 1.));
        float br = smoothstep(bw + .0018, bw - .001, abs(e.y - by)) * smoothstep(-.03, .06, bx) * smoothstep(1.04, .9, bx) * (.75 + .25 * sin((e.x * 1.4 + e.y) * 1900.));
        diffuseColor.rgb = mix(diffuseColor.rgb, uBrow, br * face * .92);
        float lp = smoothstep(.25, .55, vFx.y); diffuseColor.rgb = mix(diffuseColor.rgb, uFem > .5 ? uLip : diffuseColor.rgb * vec3(.92, .6, .58), lp * (.35 + .6 * uFem)); fxR = -.36 * lp * uFem;
        if (uSmile > 0.) {                                       // teeth between the lips + a soft crease past the corners
          float mx = abs(vBind.x) / uMouth.x, my = vBind.y - uMouth.y - .0008, hh = .0056 * (1. - mx * mx * 1.15);
          float th = smoothstep(.0007, -.0004, abs(my) - hh) * step(mx, .92) * step(uMouth.z - .012, vBind.z) * uSmile, up = smoothstep(-.0022, -.0008, my);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .56, .53), vec3(.95, .93, .89), up), th); fxR = mix(fxR, -.2, th);
          vec2 k = (vec2(abs(vBind.x), vBind.y) - uMouth.xy - vec2(.003, .001)) / vec2(.0035, .0045); diffuseColor.rgb *= 1. - .35 * uSmile * exp(-dot(k, k)) * face;
        }
        float jaw = smoothstep(uEye.y - .055, uEye.y - .085, vBind.y) * smoothstep(uEye.y - .19, uEye.y - .14, vBind.y) * step(abs(vBind.x), .11); diffuseColor.rgb = mix(diffuseColor.rgb, uBrow, jaw * uStub * (.4 + .6 * h31(floor(vBind * 700.))) * (1. - lp));
      } else if (kd == 2) {                                      // eyeball
        vec3 c = vec3(vBind.x > 0. ? uEye.x : -uEye.x, uEye.yz), d = normalize(vBind - c); float a = acos(clamp(d.z, -1., 1.)), th = atan(d.y, d.x);
        vec3 w = vec3(.86, .85, .84) * (1. - .3 * smoothstep(.0, .5, d.y)); vec3 ir = uIris * (.65 + .8 * n3(vec3(th * 7., a * 6., 1.))) * mix(1.5, .75, smoothstep(-.35, .35, d.y)); ir *= smoothstep(.72, .6, a);
        diffuseColor.rgb = mix(ir, w, smoothstep(.66, .72, a)) * mix(1., .35, smoothstep(.3, .62, d.y)); diffuseColor.rgb *= smoothstep(.27, .31, a);
        fxE = smoothstep(.13, .09, length(d.xy - vec2(.16, .24))); fxR = -.45;
      } else if (kd == 3) diffuseColor.rgb = vec3(.012, .008, .01);
      else if (kd == 4) { float sx = vFx.y * 42.; diffuseColor.rgb *= .42 + .75 * n3(vec3(sx, vBind.y * 5., 0.)) + .4 * n3(vec3(sx * 3.1, vBind.y * 9., 4.)); fxR = .12 * n3(vec3(sx * 2., vBind.y * 7., 9.)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + fxR, .06, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPbr.z + vec3(fxE) * 1.2;')
      .replace('#include <opaque_fragment>', `float nv = saturate(dot(normal, normalize(vViewPosition))), fr = pow(1.0 - nv, 2.6);
        outgoingLight += uRim * fr * uRimAmt;
        outgoingLight += skinK * diffuseColor.rgb * vec3(.09, .025, .012) * (1. - .5 * nv);      // cheap subsurface warmth
        outgoingLight = mix(outgoingLight, uFlash, uFlashAmt);
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'archer-char-v3';
  return mat;
}

export function createOutlineMaterial(width, color) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOutline = { value: width };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOutline; attribute float aOut;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * uOutline * aOut;');
  };
  m.customProgramCacheKey = () => 'archer-outline-v2';
  return m;
}

/** Translucent silk: same shading as the character (shares its uniforms); denser where the cloth turns away from the eye and in the shade of its folds (pale silk has its own density, or it would vanish). Silk never glows, so its emissive channel says how much lining lies under it: 1 = opaque, with the same folds. */
function sheerMaterial(base) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, transparent: true, depthWrite: false });
  m.onBeforeCompile = (s) => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 near = projectionMatrix * (mvPosition + vec4(0., 0., .016 * aPbr.z, 0.)); gl_Position.z = near.z / near.w * gl_Position.w;');   // over its lining the silk always wins
    s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb * vPbr.z', 'vec3(0.)').replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(mix(.4, .9, pow(1. - nv, 1.4)) + mix((.42 - vColor.r) * .9, .17 + (.92 - vColor.r) * .75, smoothstep(.62, .72, vColor.r)), .34, .94);\nfloat lined = clamp(vPbr.z, 0., 1.); outgoingLight *= 1. - lined * (1. - diffuseColor.a) * vec3(.42, .56, .66); diffuseColor.a = mix(diffuseColor.a, 1., lined);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'archer-sheer-v7';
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
    geo.userData.sheer = !!opts.sheer; this.parts.push(geo);
    return geo;
  }
  /** Part with its own 4-bone skinning. d: { pos, nor, idx, si, sw }; opts also: fx (kind, value per vertex), kind, out. */
  addSkinned(d, color, opts = {}) {
    const n = d.pos.length / 3, geo = new THREE.BufferGeometry(), col = new Float32Array(n * 3), pbr = new Float32Array(n * 3), fx = opts.fx ?? new Float32Array(n * 2), fn = typeof color === 'function' ? color : null; if (!fn) _c.set(color).convertSRGBToLinear();
    for (let i = 0; i < n; i++) {
      if (fn) _c.set(fn(d.pos[i * 3], d.pos[i * 3 + 1], d.pos[i * 3 + 2])).convertSRGBToLinear();
      col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; pbr[i * 3] = opts.rough ?? 0.62; pbr[i * 3 + 1] = opts.metal ?? 0; pbr[i * 3 + 2] = d.lined ? d.lined[i] : opts.emissive ?? 0;
      if (opts.kind) { fx[i * 2] = opts.kind; fx[i * 2 + 1] = d.pos[i * 3] * 14; }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(d.pos), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(d.nor), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(d.idx), 1));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(d.si), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(d.sw), 4));
    geo.setAttribute('aPbr', new THREE.BufferAttribute(pbr, 3)); geo.setAttribute('aOut', new THREE.BufferAttribute(opts.out ?? new Float32Array(n).fill(opts.outline ?? 1), 1)); geo.setAttribute('aFx', new THREE.BufferAttribute(fx, 2));
    geo.userData.sheer = !!opts.sheer; if (d.src) geo.userData.src = d.src; this.parts.push(geo); return geo;
  }
  /** Same as add() for a geometry built relative to a bone joint (e.g. a hand mitten at the wrist). */
  addLocal(bone, geo, color, opts = {}) { return this.add(bone, geo, color, { ...opts, local: true }); }
  /** Symmetric helper: geo built for the LEFT side (+x); adds it to boneL and a mirrored copy to boneR. */
  addPair(boneBase, geoL, color, opts = {}) {
    const g2 = geoL.clone(); g2.scale(-1, 1, 1); flipWinding(g2);
    this.add(boneBase + 'L', geoL, color, opts); this.add(boneBase + 'R', g2, color, opts);
  }
  build(material) {
    const ready = (list) => list.map((g) => (g.index ? g : indexify(g))), sheer = this.parts.filter((g) => g.userData.sheer), indexed = ready(this.parts.filter((g) => !g.userData.sheer));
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
    // see-through cloth: its own mesh on the same skeleton, drawn after the body (1 extra draw, only for outfits that use it)
    let veil = null;
    if (sheer.length) {
      const vg = mergeGeometries(ready(sheer), false); under(sheer, vg); vg.boundingSphere = geo.boundingSphere;
      veil = new THREE.SkinnedMesh(vg, sheerMaterial(material)); veil.bind(skeleton, mesh.bindMatrix); veil.castShadow = false; veil.frustumCulled = false; veil.renderOrder = 1; mesh.add(veil);
    }
    return { mesh, bones, outline, veil };
  }
}
function flipWinding(g) {
  if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.index.needsUpdate = true; }
  const n = g.attributes.normal; if (n) for (let i = 0; i < n.count; i++) n.setX(i, n.getX(i)); // normals already mirrored by scale()
  return g;
}
function indexify(g) { const n = g.attributes.position.count, idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; }

// ---------------------------------------------------------------------------------------------
// Runtime
const ARM_BONES = ['upperArmL', 'foreArmL', 'upperArmR', 'foreArmR'];
const ANIMS = ['idle', 'pose', 'walk', 'aim', 'release', 'hit', 'fall', 'victory', 'defeat', 'dead', 'cover', 'strut'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qc = new THREE.Quaternion();
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(), _pole = new THREE.Vector3();
const _q3 = new THREE.Quaternion();
const DOWN = new THREE.Vector3(0, -1, 0), YAXIS = new THREE.Vector3(0, 1, 0), ZAXIS = new THREE.Vector3(0, 0, 1), XAXIS = new THREE.Vector3(1, 0, 0), _t = new THREE.Vector3();

export class Character {
  /**
   * @param {object} parts  { mesh, bones } from RigBuilder.build
   * @param {object} B      body proportions
   * @param {object} bow    { group, setString(stringX), length } from buildBow (bow-local: grip at origin, arrow along +X)
   */
  constructor(parts, B, bow, def) {
    this.def = def; this.B = B;
    this.root = new THREE.Group(); this.root.name = 'character:' + def.id;
    this.tilt = new THREE.Group(); this.yawNode = new THREE.Group();
    this.root.add(this.tilt); this.tilt.add(this.yawNode);
    this.mesh = parts.mesh; this.outline = parts.outline; this.veil = parts.veil; this.bones = {}; parts.bones.forEach((b) => (this.bones[b.name] = b));
    this.yawNode.add(this.mesh);
    this.boneList = parts.bones; this.rest = parts.bones.map((b) => b.position.clone());
    this.rig = parts.bones.map(() => new THREE.Matrix4());
    this.cur = new Float32Array(BONES.length * 3); this.tgt = new Float32Array(BONES.length * 3);
    this.bow = bow; this.bowNode = new THREE.Group(); this.bowNode.add(bow.group); this.yawNode.add(this.bowNode);
    this.nock = new THREE.Group(); bow.group.add(this.nock); this.nocked = null;
    this.S = def.scale ?? 1.2;                       // global hero scale (world units = rig units * S)
    this.root.scale.setScalar(this.S);
    this.facing = 1; this.anim = 'idle'; this.animT = 0; this.t = Math.random() * 10;
    this.aimAngle = 0.6; this.draw = 0; this.aimBlend = 0; this.walkPhase = 0; this.walkSpeed = 0;
    this.yaw = 0.6; this.hitK = 0; this.flashT = 0; this.releaseT = 9; this.hipsDY = 0; this.hipsDX = 0; this.tiltZ = 0; this.tiltY = 0;
    this.readyBlend = 0; this.strutBlend = 0; this.stroll = false;
    this.boneRest = []; parts.bones.forEach((b, i) => { const q = PARENT[BONES[i]]; this.boneRest.push(q ? this.boneRest[BI[q]].clone().add(this.rest[i]) : this.rest[i].clone()); });
    const S0 = def.scale ?? 1.2;
    this.hitShapes = { hx: 0, hy: 0, hr: (B.hitR ?? B.headR) * 1.2 * S0, ax: 0, ay: 0, bx: 0, by: 0, br: (B.bodyR ?? 0.3) * S0 };
    this.height = (B.neckY + B.neckLen + B.headR * 2) * S0;
    this.material = this.mesh.material;
    this._t1 = new THREE.Vector3(); this._t2 = new THREE.Vector3(); this._pl = new THREE.Vector3(); this._S = new THREE.Vector3();
  }
  setFacing(f) { this.facing = f >= 0 ? 1 : -1; this.root.scale.x = this.facing * this.S; }
  /** Anim names: idle | walk | aim | release | hit | fall | victory | defeat | dead */
  setAnim(name) { if (name !== this.anim && ANIMS.includes(name)) { this.anim = name; this.animT = 0; if (name === 'release') this.releaseT = 0; } }
  /** Aim angle in WORLD radians (0 = +x, PI/2 = up); draw 0..1. */
  setAim(angle, draw) { this.aimAngle = angle; this.draw = clamp(draw, 0, 1); }
  /** 0..1, realistic heads only */
  setSmile(k) { const u = this.material.userData.u; if (u) u.uSmile.value = k; }
  setWalkSpeed(s) { this.walkSpeed = s; }
  hit(strength = 1) { this.hitK = Math.min(1.4, this.hitK + strength); this.flashT = 0.16; }
  /** Attach the arrow model shown on the string (or null). Model convention: tip at origin, shaft along -X. */
  setNockedArrow(obj) {
    if (this.nocked === obj) return;
    if (this.nocked) this.nock.remove(this.nocked);
    this.nocked = obj; if (obj) this.nock.add(obj);
  }
  _rigAngle() { return this.facing > 0 ? this.aimAngle : Math.PI - this.aimAngle; }

  // ---- pose targets (euler XYZ-ish per bone, order YXZ) ----
  _set(name, x, y, z) { const i = BI[name] * 3; this.tgt[i] = x; this.tgt[i + 1] = y; this.tgt[i + 2] = z; }
  _pose(dt) {
    this.tgt.fill(0);
    const t = this.t, a = this.anim, B = this.B;
    let hipsDY = 0, yaw = 0.95, tiltZ = 0, tiltY = 0;
    const br = Math.sin(t * 2.1);
    // idle baseline
    this._set('spine', 0.03 * br, 0, 0); this._set('chest', 0.02 * br, 0, 0); this._set('neck', -0.02 * br, 0, 0);
    this._set('head', 0.03 * Math.sin(t * 0.9), 0.18 * Math.sin(t * 0.37), 0);
    this._set('upperArmL', 0.06, 0, 0.14 + 0.02 * br); this._set('upperArmR', 0.06, 0, -0.14 - 0.02 * br);
    this._set('foreArmL', -0.25, 0, 0); this._set('foreArmR', -0.25, 0, 0);
    this._set('thighL', -0.04, 0, 0.04); this._set('thighR', 0.06, 0, -0.06); this._set('shinR', 0.08, 0, 0);
    hipsDY = 0.008 * br;
    if (a === 'walk') {
      const p = this.walkPhase, s = Math.sin(p), c = Math.cos(p);
      this._set('thighL', -0.62 * s - 0.08, 0, 0.02); this._set('thighR', 0.62 * s - 0.08, 0, -0.02);
      this._set('shinL', Math.max(0, -c) * 1.0 + 0.1, 0, 0); this._set('shinR', Math.max(0, c) * 1.0 + 0.1, 0, 0);
      this._set('footL', 0.25 * s, 0, 0); this._set('footR', -0.25 * s, 0, 0);
      this._set('upperArmL', 0.5 * s, 0, 0.12); this._set('upperArmR', -0.5 * s, 0, -0.12);
      this._set('foreArmL', -0.45, 0, 0); this._set('foreArmR', -0.45, 0, 0);
      this._set('hips', 0, 0.16 * s, 0); this._set('chest', 0.08, -0.22 * s, 0); this._set('spine', 0.06, 0, 0);
      hipsDY = -0.05 * Math.abs(c) + 0.02;
      if (this.stroll) yaw = 0.42;
    } else if (a === 'strut') {                      // runway walk (heroines in the hero viewer): one foot in front of the other, hips over the standing leg, shoulders calm. Legs: _strutLegs
      const p = this.walkPhase, step = Math.cos(p), over = Math.cos(p - 1.95), late = Math.cos(p - 2.35);   // step 1 = left foot in front; over 1 = weight on the left leg
      yaw = 0.42; hipsDY = -0.036 + 0.014 * Math.cos(2 * p - 3.9);
      this._set('hips', 0.03, -0.2 * step, 0.21 * over); this._set('spine', -0.05, 0.09 * step, -0.19 * late); this._set('chest', -0.05 + 0.015 * br, 0.2 * step, -0.07 * late);
      this._set('neck', 0.03, -0.05 * step, 0.02 * late); this._set('head', -0.02, -0.03 * step + 0.05 * Math.sin(t * 0.5), 0.045 * late);
      this._set('upperArmL', 0.1 + 0.3 * step, 0, 0.2); this._set('upperArmR', 0.1 - 0.3 * step, 0, -0.2);
      this._set('foreArmL', -0.24 + 0.1 * step, 0, 0); this._set('foreArmR', -0.24 - 0.1 * step, 0, 0);
    } else if (a === 'pose') {                       // menu / shop showcase: confident stance facing the camera
      yaw = 0.42 + Math.sin(t * 0.4) * 0.08;
      this._set('thighL', -0.06, 0, 0.12); this._set('thighR', 0.04, 0, -0.16); this._set('shinL', 0.08, 0, 0);
      this._set('hips', 0, 0, 0.05); this._set('spine', 0.02 * br, 0, -0.04); this._set('chest', 0.02 * br, -0.1, 0.03);
      this._set('upperArmR', 0.15, 0, -0.62); this._set('foreArmR', -0.35, 0, 1.75);
      if (B.natural) { this._set('upperArmR', 0.18, 0, -0.64); this._set('foreArmR', -0.22, 0, 1.4); }   // hand rests on the hip
      this._set('upperArmL', 0.1, 0, 0.18); this._set('foreArmL', -0.3, 0, 0);
      this._set('head', -0.06 + 0.03 * Math.sin(t * 0.9), -0.25 + 0.12 * Math.sin(t * 0.37), 0.08);
      hipsDY = 0.006 * br;
    } else if (a === 'cover') {                      // title-screen group: 0 = centre, 1 = screen left (waves), 2 = screen right, 3+ = back row
      const cp = this.coverPose ?? 0, v = Math.min(cp, 2), sw = Math.sin(t * 0.9), h = 0.03 * Math.sin(t * 0.8);
      yaw = (cp > 2 ? [0.2, -0.15, -0.35][cp - 3] : [-0.12, 0.3, -0.38][v]) + 0.03 * sw;
      const s = v === 2 ? -1 : 1;                    // weight on one leg, the outer pair leans toward the centre
      this._set('hips', 0, 0, 0.06 * s + 0.012 * sw); this._set('spine', 0.02 * br, 0, -0.05 * s); this._set('chest', -0.03 + 0.02 * br, 0, -0.03 * s);
      this._set('thighL', -0.08, 0, 0.1 - 0.06 * s); this._set('thighR', -0.02, 0, -0.12 - 0.06 * s); this._set('shinL', 0.12, 0, 0); this._set('shinR', 0.05, 0, 0);
      this._set('upperArmL', 0.1, 0, 0.16); this._set('foreArmL', -0.3, 0, 0);
      if (v === 1) { this._set('upperArmR', -0.15, 0, -0.95); this._set('foreArmR', -0.3, 0, -2.0 + 0.22 * Math.sin(t * 4.2)); }
      else { this._set('upperArmR', 0.18, 0, -0.64); this._set('foreArmR', -0.22, 0, 1.4); }
      this._set('head', -0.05 + h, [0.08, -0.22, 0.28][v], [0.09, -0.08, 0.1][v] + 0.02 * sw);
      hipsDY = 0.006 * br;
    } else if (a === 'fall') {
      const f = Math.sin(t * 14);
      this._set('upperArmL', -0.3, 0, 2.2 + 0.25 * f); this._set('upperArmR', -0.3, 0, -2.2 - 0.25 * f);
      this._set('foreArmL', -0.5, 0, 0); this._set('foreArmR', -0.5, 0, 0);
      this._set('thighL', -0.7, 0, 0.1); this._set('thighR', -0.2, 0, -0.1); this._set('shinL', 1.1, 0, 0); this._set('shinR', 0.7, 0, 0);
      this._set('spine', -0.15, 0, 0); this._set('head', -0.2, 0, 0);
    } else if (a === 'victory') {
      const hop = Math.abs(Math.sin(this.animT * 5.5));
      hipsDY = hop * 0.22;
      this._set('upperArmL', -0.2, 0, 2.7); this._set('foreArmL', -0.2, 0, 0);
      this._set('upperArmR', -0.6 - 0.4 * hop, 0, -0.5); this._set('foreArmR', -1.9, 0, 0);
      this._set('thighL', -0.2 - hop * 0.4, 0, 0.12); this._set('thighR', -0.1, 0, -0.12); this._set('shinL', hop * 0.8, 0, 0);
      this._set('spine', -0.08, 0, 0); this._set('head', -0.25, 0.4, 0); yaw = 0.45;
    } else if (a === 'defeat') {
      hipsDY = -0.42;
      this._set('thighL', -1.5, 0, 0.1); this._set('shinL', 1.55, 0, 0); this._set('thighR', -0.15, 0, -0.1); this._set('shinR', 1.95, 0, 0); this._set('footR', 0.6, 0, 0);
      this._set('spine', 0.35, 0, 0); this._set('chest', 0.2, 0, 0); this._set('head', 0.45, 0, 0);
      this._set('upperArmL', 0.3, 0, 0.1); this._set('upperArmR', 0.2, 0, -0.1); this._set('foreArmL', -0.4, 0, 0); this._set('foreArmR', -0.3, 0, 0);
      yaw = 0.6;
    } else if (a === 'dead') {
      tiltZ = Math.PI / 2 * 0.96; tiltY = (B.bodyR ?? 0.25) * 0.9;
      this._set('upperArmL', -0.2, 0, 1.4); this._set('upperArmR', 0.2, 0, -0.9); this._set('foreArmL', -0.3, 0, 0);
      this._set('thighL', -0.3, 0, 0.1); this._set('shinL', 0.6, 0, 0); this._set('head', -0.3, 0, 0.3);
      yaw = 0.15;
    }
    // ready stance (idle / waiting for a turn): bow up in front, string hand on the string, body turned toward the
    // target, slow breathing and a side-to-side weight shift. The arms are solved by IK in update() (readyBlend).
    this.readyBlend = damp(this.readyBlend, a === 'idle' ? 1 : 0, 7, dt);
    let hipsDX = 0;
    if (this.readyBlend > 0.001) {
      const k = this.readyBlend, sw = Math.sin(t * 0.85), sw2 = Math.sin(t * 0.85 + 0.6);
      yaw = lerp(yaw, 0.6, k);
      this._mix('thighL', -0.22 + 0.03 * sw, 0, 0.17 + 0.04 * sw, k); this._mix('thighR', 0.16 - 0.03 * sw, 0, -0.15 + 0.04 * sw, k);
      this._mix('shinL', 0.24 - 0.04 * sw, 0, 0, k); this._mix('shinR', 0.12 + 0.05 * sw, 0, 0, k);
      this._mix('footL', 0.02, 0, -0.04 * sw, k); this._mix('footR', -0.04, 0, -0.04 * sw, k);
      this._mix('hips', 0, 0.06 * sw2, -0.045 * sw, k);
      this._mix('spine', -0.03 + 0.045 * br, -0.05, 0.035 * sw, k); this._mix('chest', -0.02 + 0.04 * br, -0.07, 0.015 * sw, k);
      this._mix('neck', -0.02 * br, 0.08, -0.03 * sw, k);
      if (B.real) { if (B.natural) { this._mix('upperArmR', -0.16, 0, -0.42 - 0.015 * br, k); this._mix('foreArmR', -1.05, 0, 0.15, k); } else if (B.heroine) { this._mix('upperArmR', 0.15, 0, -0.6, k); this._mix('foreArmR', -0.35, 0, 1.7, k); } else { this._mix('upperArmR', 0.22, 0, -0.16, k); this._mix('foreArmR', -0.35, 0, 0, k); } }   // string arm at rest
      this._mix('head', -0.05 + 0.03 * Math.sin(t * 0.9), 0.22 + 0.08 * Math.sin(t * 0.37), 0.04 * sw, k);
      hipsDY = lerp(hipsDY, -0.035 + 0.012 * br - 0.008 * Math.abs(sw), k); hipsDX = 0.03 * sw * k;
    }
    if (a === 'strut') hipsDX = 0.075 * Math.cos(this.walkPhase - 1.95);
    const aiming = a === 'aim' || (a === 'release' && this.releaseT < 0.45);
    this.aimBlend = damp(this.aimBlend, aiming ? 1 : 0, 12, dt);
    if (this.aimBlend > 0.001) {
      const k = this.aimBlend, ang = this._rigAngle(), d = this.draw;
      yaw = lerp(yaw, 0.32, k);
      // archer stance: wide base, lean back slightly and twist the chest open as the draw builds
      this._mix('thighL', -0.2, 0, 0.22, k); this._mix('thighR', 0.14, 0, -0.2, k); this._mix('shinL', 0.16, 0, 0, k); this._mix('shinR', 0.1, 0, 0, k);
      this._mix('spine', -0.05 - 0.05 * d + 0.02 * br, 0.05, -0.05 * Math.sin(ang), k); this._mix('chest', -0.06 - 0.04 * d, 0.08 + 0.1 * d, 0, k);
      this._mix('head', -clamp(ang - 0.2, -0.6, 1.2) * 0.45, 0.78, -0.1, k);
      hipsDY = lerp(hipsDY, -0.045 - 0.015 * d, k);
    }
    this.hipsDX = damp(this.hipsDX, hipsDX, 8, dt);
    // hit reaction (additive): lean back + head snap
    if (this.hitK > 0.001) {
      const h = this.hitK;
      this.tgt[BI.spine * 3] -= 0.45 * h; this.tgt[BI.chest * 3] -= 0.3 * h; this.tgt[BI.head * 3] -= 0.5 * h;
      this.tgt[BI.upperArmL * 3 + 2] += 0.6 * h; this.tgt[BI.upperArmR * 3 + 2] -= 0.6 * h;
    }
    this.hipsDY = damp(this.hipsDY, hipsDY, 16, dt);
    this.yaw = damp(this.yaw, yaw, 10, dt);
    this.tiltZ = damp(this.tiltZ, tiltZ, 7, dt); this.tiltY = damp(this.tiltY, tiltY, 7, dt);
  }
  _mix(name, x, y, z, k) { const i = BI[name] * 3, T = this.tgt; T[i] += (x - T[i]) * k; T[i + 1] += (y - T[i + 1]) * k; T[i + 2] += (z - T[i + 2]) * k; }

  _rigMatrices() {
    const L = this.boneList;
    for (let i = 0; i < L.length; i++) {
      const b = L[i]; b.updateMatrix();
      const p = PARENT[BONES[i]];
      if (p) this.rig[i].multiplyMatrices(this.rig[BI[p]], b.matrix); else this.rig[i].copy(b.matrix);
    }
  }
  /** Two-bone IK in rig space: aim bone chain (upper, fore) so the wrist reaches target; pole biases the elbow. */
  _ik(upper, fore, target, pole) {
    const iu = BI[upper], ifo = BI[fore], ip = BI[PARENT[upper]];
    const l1 = this.rest[ifo].length(), l2 = this.rest[BI[fore.replace('foreArm', 'hand')]].length();
    const S = _v.setFromMatrixPosition(this.rig[iu]);
    _d.subVectors(target, S); let dist = _d.length();
    dist = clamp(dist, 0.05, (l1 + l2) * 0.999); _d.normalize();
    const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    _pole.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
    const E = _v2.copy(S).addScaledVector(_d, a).addScaledVector(_pole, h);
    const T = _v3.copy(S).addScaledVector(_d, dist);
    // upper: parent rig rotation^-1 * fromUnitVectors(down, E-S)
    _q.setFromRotationMatrix(this.rig[ip]).invert();
    _q2.setFromUnitVectors(DOWN, _v4.subVectors(E, S).normalize());
    const bu = this.boneList[iu]; bu.quaternion.multiplyQuaternions(_q, _q2);
    _qa.copy(_q2); // rig rotation of upper
    _q.copy(_qa).invert();
    _q2.setFromUnitVectors(DOWN, _v4.subVectors(T, E).normalize());
    this.boneList[ifo].quaternion.multiplyQuaternions(_q, _q2);
  }

  /** Runway steps: each foot rolls along one narrow line, lands under a nearly straight leg, leaves from the ball of the foot. */
  _strutLegs(k) {
    const at = (n) => this.boneRest[BI[n]], smooth = THREE.MathUtils.smoothstep;
    for (const s of ['L', 'R']) {
      const it = BI['thigh' + s], is = BI['shin' + s], ia = BI['foot' + s], hip0 = at('thigh' + s), knee0 = at('shin' + s), ank0 = at('foot' + s), l1 = knee0.distanceTo(hip0), l2 = ank0.distanceTo(knee0), leg = l1 + l2;
      const u = ((this.walkPhase / (2 * Math.PI) + (s === 'L' ? 0 : 0.5)) % 1 + 1) % 1, ST = 0.58, reach = 0.225 * leg, sw = clamp((u - ST) / (1 - ST), 0, 1), e = sw * sw * (3 - 2 * sw);
      const z = u < ST ? reach * (1 - 2 * u / ST) : reach * (2 * e - 1), lift = Math.sin(Math.PI * sw) * 0.045 * leg, side = Math.sin(Math.PI * sw) * 0.42 + 0.3;
      const roll = u < ST ? 0.5 * smooth(u, ST * 0.62, ST) : 0.5 * (1 - smooth(sw, 0.15, 0.95)) + 0.16 * Math.sin(Math.PI * sw);   // heel up, turning on the ball of the foot
      const by = -(this.B.lift ?? 0), bz = ank0.z + 0.12, dy = ank0.y - by, dz = ank0.z - bz, c = Math.cos(roll), n = Math.sin(roll);
      const T = this._t1.set(ank0.x * side + this.hipsDX * 0.25, by + lift + dy * c - dz * n, bz + z + dy * n + dz * c);
      const H = _v.setFromMatrixPosition(this.rig[it]); _d.subVectors(T, H); const dist = clamp(_d.length(), 0.1, leg * 0.998); _d.normalize();
      const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); _pole.set(0, 0, 1).addScaledVector(_d, -_d.z).normalize();
      const K = _v2.copy(H).addScaledVector(_d, a).addScaledVector(_pole, h), A = _v3.copy(H).addScaledVector(_d, dist);
      _q2.setFromUnitVectors(_t.subVectors(knee0, hip0).normalize(), _v4.subVectors(K, H).normalize()); _q.setFromRotationMatrix(this.rig[BI.hips]).invert();
      this.boneList[it].quaternion.slerp(_qc.multiplyQuaternions(_q, _q2), k); _qa.copy(_q2).invert();
      _q3.setFromUnitVectors(_t.subVectors(ank0, knee0).normalize(), _v4.subVectors(A, K).normalize()); this.boneList[is].quaternion.slerp(_qc.multiplyQuaternions(_qa, _q3), k);
      _q2.setFromAxisAngle(XAXIS, roll); this.boneList[ia].quaternion.slerp(_qc.multiplyQuaternions(_q3.invert(), _q2), k);
    }
    this._rigMatrices();
  }

  update(dt) {
    this.t += dt; this.animT += dt; this.releaseT += dt;
    this.hitK = damp(this.hitK, 0, 5, dt);
    if (this.anim === 'walk') this.walkPhase += dt * (5.5 + this.walkSpeed * 1.6); else if (this.anim === 'strut') this.walkPhase += dt * 5.2;
    this.strutBlend = damp(this.strutBlend, this.anim === 'strut' ? 1 : 0, 9, dt);
    this._pose(dt);
    // damp current toward targets and write bone rotations
    const C = this.cur, T = this.tgt, L = this.boneList, k = 1 - Math.exp(-16 * dt);
    const aw = this.B.armOut ?? 0;   // broad chests push the hanging arms outwards
    for (let i = 0; i < L.length; i++) {
      const o = i * 3; C[o] += (T[o] - C[o]) * k; C[o + 1] += (T[o + 1] - C[o + 1]) * k; C[o + 2] += (T[o + 2] - C[o + 2]) * k;
      L[i].rotation.set(C[o], C[o + 1], C[o + 2] + (i === BI.upperArmL ? aw : i === BI.upperArmR ? -aw : 0));
    }
    L[BI.hips].position.y = this.rest[BI.hips].y + this.hipsDY;
    L[BI.hips].position.x = this.rest[BI.hips].x + this.hipsDX;
    this.yawNode.rotation.y = this.yaw; this.yawNode.position.y = this.B.lift ?? 0;
    this.tilt.rotation.z = this.tiltZ; this.tilt.position.y = this.tiltY;
    this._rigMatrices(); if (this.strutBlend > 0.002) this._strutLegs(this.strutBlend);

    // ---- bow arms ----  IK whenever aiming (aimBlend) or in the ready stance (readyBlend)
    const kA = Math.max(this.aimBlend, this.readyBlend), wAim = this.aimBlend / Math.max(1e-3, kA), yaw = this.yaw;
    const readyAng = -0.1 + 0.04 * Math.sin(this.t * 1.1);
    const ang = lerp(readyAng, this._rigAngle(), wAim);
    const drawEff = lerp(0.12 + 0.03 * Math.sin(this.t * 2.1), this.draw, wAim);
    const reachK = lerp(0.84, 0.96, wAim);
    // aim direction (holder xy plane) -> rig space (undo yaw)
    _d.set(Math.cos(ang), Math.sin(ang), 0).applyAxisAngle(YAXIS, -yaw);
    const aimDir = _v4.copy(_d); // careful: _v4 reused below — copy into locals
    const ax = aimDir.x, ay = aimDir.y, az = aimDir.z;
    const S = this._S.setFromMatrixPosition(this.rig[BI.upperArmL]);
    if (kA > 0.01) {
      const B0 = this.B;
      const reach = (this.rest[BI.foreArmL].length() + this.rest[BI.handL].length()) * reachK;
      const T1 = this._t1.set(S.x + ax * reach, S.y + ay * reach, S.z + az * reach);
      if (B0.real) { _v4.set(T1.x - S.x, T1.y - S.y, T1.z - S.z + B0.chestZ * wAim).setLength(reach); T1.copy(S).add(_v4); }   // string passes in front of the chest
      this._pl.set(0, -1, -0.4);
      this._ik('upperArmL', 'foreArmL', T1, this._pl);
      const stringX = -0.1 - (this.bow.drawLen ?? 0.6) * drawEff;
      const sX = stringX + (B0.grip ? B0.grip - 0.1 : 0), T2 = this._t2.set(T1.x + ax * sX, T1.y + ay * sX, T1.z + az * sX + (B0.grip ? 0.02 : 0.05));
      if (B0.real) T2.z = Math.max(T2.z, lerp(T2.z, B0.front, wAim));   // never inside the chest
      if (B0.real) this._pl.set(-ax, 0.35 - ay * 0.3, 0.1); else this._pl.set(-ax, 0.6 - ay * 0.3, -0.5);
      this._ik('upperArmR', 'foreArmR', T2, this._pl);
      // blend IK result with the FK pose by aimBlend
      const kR = B0.real ? kA * THREE.MathUtils.smoothstep(drawEff, B0.heroine ? 0.02 : 0.16, B0.heroine ? 0.3 : 0.36) : kA;   // string arm hangs free until the draw starts (the men's broad hips need it fully at the side: half way it crosses the body)
      if (Math.min(kA, kR) < 0.999) for (let q = 0; q < ARM_BONES.length; q++) { const n = ARM_BONES[q];
        const b = this.boneList[BI[n]], o = BI[n] * 3; _qc.copy(b.quaternion); b.rotation.set(C[o], C[o + 1], C[o + 2] + (q === 0 ? aw : q === 2 ? -aw : 0)); b.quaternion.slerp(_qc, q > 1 ? kR : kA);
      }
      this._rigMatrices();
    }
    // ---- bow placement ----
    const hand = _v.setFromMatrixPosition(this.rig[BI.handL]);
    _q.setFromRotationMatrix(this.rig[BI.handL]); // carry: hand rotation * (arrow axis forward, limbs vertical)
    _q2.setFromAxisAngle(YAXIS, -Math.PI / 2); _qc.multiplyQuaternions(_q, _q2);
    _qa.setFromAxisAngle(ZAXIS, ang); _q.setFromAxisAngle(YAXIS, -yaw); _qa.premultiply(_q);
    this.bowNode.quaternion.copy(_qc).slerp(_qa, kA);
    this.bowNode.position.copy(hand).addScaledVector(_d.set(ax, ay, az), (this.B.grip ?? 0.02) * kA); if (this.B.grip && kA < 1) this.bowNode.position.addScaledVector(_d.set(0, -1, 0).applyQuaternion(_q3.setFromRotationMatrix(this.rig[BI.handL])), this.B.grip * (1 - kA));
    const sx = -0.1 - (this.bow.drawLen ?? 0.6) * drawEff * kA;
    this.bow.setString(sx + (this.releaseT < 0.25 ? Math.sin(this.releaseT * 60) * 0.04 * (1 - this.releaseT * 4) : 0));
    this.bow.setDraw?.(drawEff * kA);
    this.nock.position.set(sx + (this.bow.arrowLen ?? 1.0), 0, 0.0);
    this.nock.visible = kA > 0.5 && this.anim === 'aim';
    // ---- flash ----
    this.flashT = Math.max(0, this.flashT - dt);
    this.material.userData.u.uFlashAmt.value = this.flashT > 0 ? Math.min(0.75, this.flashT * 6) : 0;
    // ---- hit shapes (world) ----
    const hs = this.hitShapes, B = this.B;
    this._toWorld(_v.setFromMatrixPosition(this.rig[BI.head]).add(_v2.set(0, B.headR * 0.95, 0).applyQuaternion(_q.setFromRotationMatrix(this.rig[BI.head]))), _v3);
    hs.hx = _v3.x; hs.hy = _v3.y;
    this._toWorld(_v.setFromMatrixPosition(this.rig[BI.hips]), _v3); hs.ax = _v3.x; hs.ay = _v3.y;
    this._toWorld(_v.setFromMatrixPosition(this.rig[BI.neck]), _v3); hs.bx = _v3.x; hs.by = _v3.y;
  }
  /** rig space -> world (uses the holder transform, avoids a full matrixWorld update). */
  _toWorld(p, out) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy, y1 = p.y + (this.B.lift ?? 0);
    const ct = Math.cos(this.tiltZ), st = Math.sin(this.tiltZ);
    const x2 = x1 * ct - y1 * st, y2 = x1 * st + y1 * ct + this.tiltY;
    const S = this.S;
    out.set(this.root.position.x + x2 * this.facing * S, this.root.position.y + y2 * S, this.root.position.z + z1 * S);
    return out;
  }
  /** World launch point of the arrow (writes out.x/out.y). */
  getMuzzle(out) {
    const ang = this._rigAngle();
    _d.set(Math.cos(ang), Math.sin(ang), 0).applyAxisAngle(YAXIS, -this.yaw);
    this._toWorld(_v.copy(this.bowNode.position).addScaledVector(_d, 0.3), _v3);
    out.x = _v3.x; out.y = _v3.y; return out;
  }
  dispose() { this.mesh.geometry.dispose(); this.material.dispose(); this.outline?.material.dispose(); this.veil?.geometry.dispose(); this.veil?.material.dispose(); this.bow.dispose?.(); }
}
