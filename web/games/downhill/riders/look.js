// How Ridgeline's riders are shaded: living skin (light bleeding through at the shadow line, uneven tone, pores), natural eyes, brows and lips,
// hair that shines strand by strand, cloth with folds and a weave. Same inputs as Bowbrawl's character material (aPbr, aFx, the look), other paint.
import * as THREE from 'three';

// photographs of skin and hair (MakeHuman, CC0; prepared by tools/body/Look.java). Skin is stored relative to the plain tone, hair as brightness above and cover below.
const saved = (() => { try { return JSON.parse(localStorage.getItem('downhill.save')) ?? {}; } catch { return {}; } })(), LOW = (new URLSearchParams(location.search).get('quality') || saved.autoQ || saved.quality) === 'low', HAIRS = ['long01', 'bob01', 'ponytail01', 'bob02', 'braid01', 'short03', 'short04', 'afro01', 'short01', 'short02'];
async function photo(name, w, h, color, rgb) {
  const b = await (await fetch(new URL(`./${name}.jpg`, import.meta.url))).blob(), k = LOW ? 0.5 : 1, img = await createImageBitmap(b, { imageOrientation: 'flipY', resizeWidth: w * k, resizeHeight: h * k, colorSpaceConversion: 'none' });
  const t = new THREE.Texture(img); t.flipY = false; t.anisotropy = 4; if (color) t.colorSpace = THREE.SRGBColorSpace; else if (!rgb) { t.format = THREE.RedFormat; t.unpackAlignment = 1; } t.needsUpdate = true; return t;
}
const [FOLD, hairs] = await Promise.all([photo('folds', 1024, 1024, 0, 1), Promise.all(HAIRS.map((n) => photo('hair_' + n, 1024, 2048, 0)))]);
const HAIR = Object.fromEntries(HAIRS.map((n, i) => [n, hairs[i]]));

// Skin pictures are big: each is fetched when a rider first needs it and let go when nobody at the start line has that face.
const SKIN = new Map(), PLAIN = new THREE.DataTexture(new Uint8Array([199, 199, 199, 255]), 1, 1); PLAIN.colorSpace = THREE.SRGBColorSpace; PLAIN.needsUpdate = true;
/** waits for the skins asked for so far */
export const skinsReady = () => Promise.all([...SKIN.values()].map((s) => s.job));
function wearSkin(name, u) {
  let s = SKIN.get(name); if (!s) { s = { n: 0, tex: null, on: new Set() }; SKIN.set(name, s); s.job = photo('skin_' + name, 2048, 2048, 1).then((t) => { if (SKIN.get(name) !== s) { t.dispose(); return; } s.tex = t; for (const q of s.on) q.value = t; }).catch((e) => console.warn('skin ' + name, e)); }
  s.on.add(u); u.value = s.tex ?? PLAIN; let gone = false;
  return () => { if (gone) return; gone = true; s.on.delete(u); setTimeout(() => { if (!s.on.size && SKIN.get(name) === s) { SKIN.delete(name); s.tex?.dispose(); } }, 4000); };   // the same face often comes straight back
}

const hsl = { h: 0, s: 0, l: 0 };
/** make-up and eye colours toned down to what they are on a person */
function iris(hex) { const c = new THREE.Color(hex ?? 0x5a4632); c.getHSL(hsl, THREE.SRGBColorSpace); let { h, s, l } = hsl; if (h > 0.66 && h < 0.95) h = 0.6; return c.setHSL(h, Math.min(0.34, s * 0.42), Math.min(0.3, l * 0.62), THREE.SRGBColorSpace); }
function calm(hex, ks, kl = 1) { const c = new THREE.Color(hex ?? 0); c.getHSL(hsl, THREE.SRGBColorSpace); return c.setHSL(hsl.h, hsl.s * ks, hsl.l * kl, THREE.SRGBColorSpace); }
/** skin as it photographs: a little less orange than the palette, and dark skin lifted, since the game's light and tone curve swallow its shades */
export function skinTone(hex) { const c = calm(hex, 0.7, 0.98), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; return c.multiplyScalar(1 + 0.9 * (1 - THREE.MathUtils.smoothstep(l, 0.05, 0.36))).getHex(); }

export function createRiderMaterial(L = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide });
  const at = (b) => ({ value: new THREE.Vector3(...(L.J?.[b] ?? [0, 0, 0])) }), u = { uRim: { value: new THREE.Color(0xfff2dd) }, uRimAmt: { value: 0.03 }, uFlash: { value: new THREE.Color(0xffffff) }, uFlashAmt: { value: 0 },
    uEye: { value: new THREE.Vector3(...(L.eye ?? [0, 0, 0])) }, uIris: { value: iris(L.iris) }, uLip: { value: L.paint ? calm(L.lip, 0.95, 0.9) : calm(L.lip, 0.62, L.dark ? 0.6 : 0.92) }, uBrow: { value: calm(L.brow, L.dark ? 0.3 : 0.6, L.dark ? 0.3 : 0.62) }, uShadow: { value: calm(L.shadow, 0.4, 0.8) }, uFem: { value: L.fem ? 1 : 0 }, uStub: { value: L.stubble ?? 0 },
    uEyeK: { value: L.eyeK ?? 1 }, uBrowY: { value: L.browY ?? 0 }, uLipK: { value: L.paint ? 0.8 : L.fem ? 0.42 : 0 }, uRoot: { value: new THREE.Color(L.hair ?? 0x2a1c14).multiplyScalar(0.3) },
    uMouth: { value: new THREE.Vector3(...(L.mouth ?? [0, 0, 0])) }, uSmile: { value: 0 }, uShl: at('upperArmL'), uElb: at('foreArmL'), uThi: at('thighL'), uKne: at('shinL'), uAnk: at('footL'), uWri: at('handL'), uFold: { value: FOLD }, uSkin: { value: PLAIN }, uOwn: { value: L.photo ? 1 : 0 }, uDraw: { value: L.photo && !L.brows ? 0 : 1 }, uGloss: { value: L.style === 'afro01' ? 0.06 : 0.5 }, uHair: { value: HAIR[L.style] ?? HAIR.long01 } };
  mat.userData.u = u; mat.addEventListener('dispose', wearSkin(L.photo ?? (L.dark ? 'm1' : 'm0'), u.uSkin));
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPbr; attribute vec2 aFx, aUv; varying vec2 vMap; varying vec3 vSide, vRise; uniform vec3 uMouth, uEye; uniform float uSmile; varying vec3 vPbr; varying vec2 vFx; varying vec3 vBind;')
      .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\nvSide = (modelViewMatrix * skinMatrix * vec4(1., 0., 0., 0.)).xyz; vRise = (modelViewMatrix * skinMatrix * vec4(0., 1., 0., 0.)).xyz;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvPbr = aPbr; vFx = aFx; vMap = aUv; vBind = position;
      if (uSmile > 0. && aFx.x > .5 && aFx.x < 1.5) {            // smile: mouth corners out and up, cheeks lifted, lower lids raised
        vec2 m = vec2(abs(position.x) - uMouth.x, position.y - uMouth.y); float sd = sign(position.x), f = uSmile * smoothstep(uMouth.z - .06, uMouth.z - .015, position.z);
        vec2 c1 = m / vec2(.016, .013), c2 = (m - vec2(.012, .03)) / vec2(.018, .016), c3 = (vec2(abs(position.x) - uEye.x, position.y - uEye.y + .013)) / vec2(.018, .006);
        float a = exp(-dot(c1, c1)) * f, b = exp(-dot(c2, c2)) * f, c = exp(-dot(c3, c3)) * f;
        transformed += vec3(sd * (.0065 * a + .001 * b), .0072 * a + .003 * b + .0018 * c, -.002 * a + .0035 * b);
      }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPbr; varying vec2 vFx, vMap; varying vec3 vBind, vSide; uniform sampler2D uSkin, uHair; uniform float uGloss; uniform vec3 uMouth; uniform float uSmile; uniform vec3 uRim, uFlash, uEye, uIris, uLip, uBrow, uShadow; uniform float uRimAmt, uFlashAmt, uFem, uStub, uOwn, uDraw, uEyeK, uBrowY, uLipK; uniform vec3 uRoot;   // uOwn: her picture already has the lids and cheeks, and the brows unless uDraw
float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float bell(vec2 p){ return exp(-dot(p, p)); }
uniform vec3 uShl, uElb, uWri, uThi, uKne, uAnk; uniform sampler2D uFold; varying vec3 vRise;
/** the baked folds of worn cloth at a point of the resting body: how it tilts (in body axes) and how much light gets in */
vec4 chart(vec2 turn, float along, vec4 box, float px, float up){   // turn = across and to the front of the limb; box = place on the picture
  float a = atan(turn.x, turn.y) / 6.2831853 + .5, r = length(turn), g = px / (6.2831853 * max(r, .03)); vec2 uv = box.xy + vec2(clamp(a, .004, .996), 1. - clamp(along, .004, .996)) * box.zw; uv.y = 1. - uv.y;
  vec3 c = textureGrad(uFold, uv, vec2(g * box.z, 0.), vec2(0., up * box.w)).rgb; vec2 d = (c.rg - .502) / .7; float s = turn.x / max(r, 1e-4), k = turn.y / max(r, 1e-4); return vec4(d.x * k, d.y, -d.x * s, c.b / .85);
}
vec4 folds(vec3 p, float px){
  float sg = p.x < 0. ? -1. : 1.; vec3 q = vec3(abs(p.x), p.yz); vec4 o = vec4(0., 0., 0., 1.);
  vec3 a = uElb - uShl; float la = length(a); a /= la; vec3 v = q - uShl; float t = dot(v, a) / la, d = length(v - a * t * la), arm = smoothstep(-.02, .22, t) * smoothstep(.15, .11, d) * smoothstep(uShl.x - .085, uShl.x - .04, q.x);
  float H = uShl.y - uThi.y, leg = (1. - arm) * smoothstep(uThi.y + .03, uThi.y - .03, p.y), body = 1. - arm - leg;
  if (arm > .01) { float s = t < 1. ? t : 1. + (uElb.y - q.y) / (uElb.y - uWri.y); vec4 c = chart(vec2(q.x - uShl.x, q.z - uShl.z), (s + .35) / 2.45, vec4(.5, .5, .5, .5), px, px / la / 2.45); c.x *= sg; o += arm * (c - vec4(0., 0., 0., 1.)); }
  if (leg > .01) { float s = q.y > uKne.y ? (uThi.y - q.y) / (uThi.y - uKne.y) : 1. + (uKne.y - q.y) / (uKne.y - uAnk.y); vec4 c = chart(vec2(q.x - uThi.x, q.z - uThi.z), (s + .35) / 2.45, vec4(0., .5, .5, .5), px, px / (uThi.y - uKne.y) / 2.45); c.x *= sg; o += leg * (c - vec4(0., 0., 0., 1.)); }
  if (body > .01) { vec4 c = chart(vec2(p.x, (p.z - uThi.z) * 1.5), ((p.y - uThi.y) / H + .05) / 1.3, vec4(0., 0., 1., .5), px, px / H / 1.3); o += body * (c - vec4(0., 0., 0., 1.)); }
  return o;
}
`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fxR = 0., fxE = 0., skinK = 0., hairK = 0., bump = 0., strand = 0., lift = 0.; vec3 tilt = vec3(0.); int kd = int(vFx.x + .5); vec2 mx = dFdx(vMap), my = dFdy(vMap); bool card = kd == 4 && vMap.x > .0002; if (!gl_FrontFacing && !card) discard;
      float px = length(fwidth(vBind)), fine = smoothstep(.0011, .0003, px), mid = smoothstep(.006, .0015, px);   // metres per pixel: detail too small to see is not drawn
      if (kd == 1) {                                             // skin
        skinK = 1.; vec2 e = vec2(abs(vBind.x) - uEye.x, vBind.y - uEye.y), le = e / uEyeK; float face = smoothstep(uEye.z - .03, uEye.z - .012, vBind.z), head = step(uEye.y - .16, vBind.y) * step(abs(vBind.x), .12);
        float a = n3(vBind * 13.), b = n3(vBind * 47. + 3.), c = n3(vBind * 190.);
        diffuseColor.rgb *= mix(vec3(.985, 1.003, 1.005), vec3(1.012, .99, .985), a) * (.985 + .03 * c);
        vec3 tx = textureGrad(uSkin, vMap, mx, my).rgb / .578; diffuseColor.rgb *= tx; bump += dot(tx, vec3(.33)) * .0007 * mid;
        float red = bell((e - vec2(.017, -.041)) / vec2(.024, .019)) * .8 + bell(vec2(vBind.x, e.y + .043) / vec2(.013, .012)) * .65 + smoothstep(.066, .078, abs(vBind.x)) * (1. - face) * .7 + bell(vec2(vBind.x, e.y + .098) / vec2(.018, .01)) * .3;
        diffuseColor.rgb *= mix(vec3(1.), vec3(1.02, .9, .88), clamp(red, 0., 1.) * head * (.3 + .25 * uFem) * (1. - .8 * uOwn));
        diffuseColor.rgb *= 1. - vec3(.03, .04, .03) * bell((le - vec2(-.004, -.0145)) / vec2(.017, .006)) * face;                    // under the eyes
        diffuseColor.rgb *= 1. - vec3(.06, .08, .08) * bell((e - vec2(-.018, .004)) / vec2(.008, .014)) * face;                      // inner corner, side of the nose
        diffuseColor.rgb *= 1. - .1 * head * smoothstep(uEye.y - .1, uEye.y - .125, vBind.y);                                       // under the chin
        float lid = smoothstep(.03, .013, length((le - vec2(.003, .009)) / vec2(1.2, .75))) * smoothstep(-.002, .006, le.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .45 + uShadow * .4, lid * face * (.06 + .12 * uFem) * (1. - uOwn));
        float rim = length(le / vec2(1.02, le.y > 0. ? mix(.6, .5, uFem) : .6)), ln = smoothstep(.0205, .0165, rim) * mix(.3, 1., smoothstep(-.003, .003, le.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .017, .014), ln * face * (.2 + .35 * uFem) * (1. - .5 * uOwn));
        // the scalp under the hair takes its colour, so no gap shows skin; not on the ears
        float dz = uEye.z - vBind.z, line = .118 - .02 * smoothstep(.03, .07, dz) - .06 * smoothstep(.07, .1, dz) - .02 * smoothstep(.1, .125, dz) - .08 * smoothstep(.13, .18, dz), ear = smoothstep(.07, .076, abs(vBind.x)) * smoothstep(.155, .145, dz) * smoothstep(.034, .026, e.y);
        float root = smoothstep(-.006, .006, e.y - line + (n3(vBind * 420.) - .5) * .012) * smoothstep(.02, .04, dz) * (1. - ear) * step(uEye.y - .1, vBind.y); diffuseColor.rgb = mix(diffuseColor.rgb, uRoot, .88 * root); fxR += .25 * root;
        // brows: separate hairs, sparse at the inner end, leaning outwards
        float bx = (e.x + .022) / .054, k = clamp(bx, 0., 1.), by = uBrowY + mix(.0245, .0292, uFem) + sin(k * 2.5) * mix(.003, .0056, uFem) - .003 * bx, bw = mix(.0068, .0057, uFem) * (1. - .58 * k) * smoothstep(-.2, .25, bx);
        float hs = n3(vec3((e.x - (e.y - by) * mix(.5, 2.2, k)) * 1900., (e.y - by) * 160., 2.)), br = smoothstep(bw * 1.35, bw * .2, abs(e.y - by) + (hs - .5) * .0022) * smoothstep(-.04, .1, bx) * smoothstep(1.06, .86, bx);
        diffuseColor.rgb = mix(diffuseColor.rgb, uBrow, uDraw * br * face * mix(.82, .58 + .4 * smoothstep(.25, .7, hs), fine));
        // lips: skin that turns darker and redder, with fine creases
        float lp = smoothstep(.2, 1., vFx.y + (b - .5) * .2), cr = n3(vec3(vBind.x * 620., vBind.y * 70., 1.)); vec3 bare = diffuseColor.rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(bare * mix(vec3(.86, .8, .8), vec3(1.), uFem), uLip * (.42 + .56 * dot(tx, vec3(.33))), uLipK) * (.88 + .16 * cr), lp); fxR = -lp * max(.13 * uFem, .2 * step(.5, uLipK)); bump -= lp * .00022 * smoothstep(.55, .2, cr) * fine;
        diffuseColor.rgb *= 1. - .45 * bell(vec2(max(0., abs(vBind.x) - uMouth.x * .86) / .006, (vBind.y - uMouth.y - .0012 * uSmile * smoothstep(.4, 1., abs(vBind.x) / uMouth.x)) / .0011)) * face;    // where the lips meet
        float jaw = smoothstep(uEye.y - .055, uEye.y - .085, vBind.y) * smoothstep(uEye.y - .19, uEye.y - .14, vBind.y) * step(abs(vBind.x), .11); diffuseColor.rgb = mix(diffuseColor.rgb, uBrow, jaw * uStub * mix(.42, .3 + .6 * n3(vBind * 1500.), fine) * (1. - lp));
        float oil = max(bell((e - vec2(-uEye.x, .045)) / vec2(.03, .022)), bell(vec2(vBind.x, e.y + .025) / vec2(.009, .025))) * face; fxR += -.1 * oil + .1 * (b - .5) + .1 + .16 * smoothstep(.3, .05, diffuseColor.g);
        if (mid > 0.) bump += (n3(vBind * 1300.) * .00004 + n3(vBind * 900.) * .00006 + n3(vBind * 420.) * .00008) * fine * (1. - lp) + (n3(vBind * 120.) * .0003 + n3(vBind * 260.) * .00016) * mid;
      } else if (kd == 2) {                                      // eyeball
        vec3 c = vec3(vBind.x > 0. ? uEye.x : -uEye.x, uEye.yz), d = normalize(vBind - c); float a = acos(clamp(d.z, -1., 1.)), th = atan(d.y, d.x);
        vec3 w = mix(vec3(.47, .44, .425), vec3(.42, .27, .245), smoothstep(.45, 1.05, abs(d.x)) * .8), ir = uIris * (.15 + 2.3 * textureLod(uSkin, vec2(.845, .945) + d.xy * .097, 0.).g) * mix(1.35, .85, smoothstep(-.4, .3, d.y));
        ir = mix(ir, ir * vec3(1.5, 1.1, .7) + vec3(.03, .015, 0.), smoothstep(.38, .25, a) * .6); ir *= 1. - .75 * smoothstep(.38, .49, a);
        diffuseColor.rgb = mix(ir, w, smoothstep(.46, .52, a)) * smoothstep(.2, .24, a) * mix(1., .2, smoothstep(.02, .4, d.y)) * mix(1., .75, smoothstep(-.3, -.55, d.y));
        fxE = smoothstep(.075, .04, length((d.xy - vec2(.13, .16)) * vec2(1., .85))) * .7 + smoothstep(.16, .02, length(d.xy - vec2(-.13, -.17))) * .05; fxR = -.44;     // window light, and its soft echo on the other side
      } else if (kd == 3) { if (textureGrad(uSkin, vMap, mx, my).r < (vBind.y < uEye.y - .003 ? .42 : .16)) discard; diffuseColor.rgb = vec3(.02, .013, .012); fxR = .3; }
      else if (card) {                                // hair from a photograph
        hairK = 1.; vec2 hf = vec2(1., .5); float L = textureGrad(uHair, vMap * hf + vec2(0., .5), mx * hf, my * hf).r; if (uGloss < .1) L = mix(.4, .1 + .9 * n3(vBind * 260. + 3. * n3(vBind * 90.)), mix(.4, 1., mid)); float al = textureGrad(uHair, vMap * hf, mx * hf, my * hf).r; if (al < .12 + .6 * mix(.45, n3(vec3(vFx.y * 170., vBind.yz * 45.)), smoothstep(.0016, .0005, px)) + .3 * (.5 - L)) discard;
        if (uGloss < .1) bump = n3(vBind * 260.) * .002 * mid;
        float s1 = n3(vec3(vMap.x * 420., vMap.y * 7., 1.)), s2 = n3(vec3(vMap.x * 1300., vMap.y * 11., 5.)), fine2 = smoothstep(.0022, .0006, px); if (uGloss > .1) { L = clamp(L * mix(1., .62 + .76 * mix(s1, s2, .45), .7 * fine2), 0., 1.); }
        strand = L; diffuseColor.rgb *= .1 + 1.35 * L * L + .4 * L; fxR = uGloss < .1 ? .6 : .42; bump += L * .0012 * mid;
      } else if (kd == 4) {                                      // hair: many thin strands, loose ones at the edges and tips
        hairK = 1.; float sx = vFx.y * 42., bare = clamp((vFx.x - 4.) / .45, 0., 1.), s1 = n3(vec3(sx, vBind.y * 3., 0.)), s2 = n3(vec3(sx * 3.7, vBind.y * 5., 4.)), s3 = n3(vec3(sx * 11., vBind.y * 7., 8.));
        float w = fwidth(sx), k2 = smoothstep(.5, .12, w), k3 = smoothstep(.17, .05, w); s2 = mix(.5, s2, k2); s3 = mix(.5, s3, k3); strand = s1 * .42 + s2 * .33 + s3 * .25; if (bare > .97 || bare > .02 && bare * 1.12 > .1 + 1.05 * n3(vec3(sx * 4.5, vBind.y * 5., 4.))) discard;
        diffuseColor.rgb *= .34 + 1.02 * strand; fxR = .34; bump = s1 * .0012 * smoothstep(1.2, .4, w);
      } else if (vPbr.y < .3) {                                  // cloth: soft folds, a weave up close, worn unevenness
        float soft = smoothstep(.2, .5, vPbr.x), fab = vFx.x * 10.; fxR = .16 * soft; bool denim = abs(fab - 1.) < .4, hide = abs(fab - 2.) < .4, knit = abs(fab - 3.) < .4, flat1 = fab > 3.6; if (mid > 0.) { float f1 = n3(vBind * vec3(17., 9., 17.) + 2.), f2 = n3(vBind * vec3(34., 15., 34.) + n3(vBind * 12.) * 2.5);
        bump = (f1 * .0024 + f2 * .0009) * (.3 + .7 * soft) * mid; diffuseColor.rgb *= 1. + (.07 * (n3(vBind * 75.) - .5) * soft + .06 * (f1 - .5)) * mid;
        vec2 wv = vec2(vBind.x + vBind.z, vBind.y) * 1500.; bump += (sin(wv.x + wv.y) * .5 + sin(wv.x - wv.y) * .5) * .00012 * soft * (denim || hide || knit ? 0. : 1.) * smoothstep(.0008, .0003, px); fxR += .1 * (f2 - .5) * mid; }
        if (vBind.y < uAnk.y - .02) { fxR += .16; bump += (sin(vBind.x * 1900.) * sin((vBind.y + vBind.z) * 1900.)) * .00016 * smoothstep(.0009, .0003, px); diffuseColor.rgb *= .84 + .2 * n3(vBind * 60.); }
        if (denim) {                                            // twill: slanting blue threads over pale ones, worn pale where it rubs, sewn with tan thread
          float tw = sin((vBind.x + vBind.z * .8) * 2600. + vBind.y * 3900.), nearT = smoothstep(.0007, .00022, px), slub = n3(vec3((vBind.x + vBind.z) * 260., vBind.y * 34., 3.)), rub = n3(vBind * 21.) * .6 + n3(vBind * 55.) * .4;
          bump += tw * .00016 * nearT; diffuseColor.rgb *= (1. + .2 * tw * nearT) * (.86 + .28 * slub * mid); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + .025, smoothstep(.42, .8, rub) * .5 + .35 * smoothstep(.75, 1., vFx.y)); fxR += .1;
          if (vBind.y > uThi.y - .17 && vBind.y < uThi.y + .11 && abs(vBind.x) < uShl.x + .09) { vec2 h = vec2(abs(vBind.x), vBind.y - uThi.y); float ln = 1.;
            if (vBind.z > .01) { ln = abs(length(h - vec2(.185, .075)) - .068); ln = min(ln, max(abs(vBind.x - .021), -h.y - .045)); ln = min(ln, max(abs(vBind.x), -h.y - .075) + .0006); } else { vec2 p = abs(h - vec2(.088, -.012)) - vec2(.036, .038); p.y += max(0., -(h.y + .012)) > .03 ? abs(h.x - .088) * .3 : 0.; ln = abs(max(p.x, p.y)); ln = min(ln, abs(vBind.x) + .0006); }
            float sh = smoothstep(.0042, .0012, ln), st = smoothstep(.0017, .0006, abs(ln - .0026)) * smoothstep(-.2, .3, sin((vBind.x + vBind.y) * 1500.)); diffuseColor.rgb *= 1. - .3 * sh * smoothstep(.0035, .001, px); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .27, .09), st * .8 * smoothstep(.0016, .0005, px)); bump -= sh * .0006 * mid; }
        } else if (hide) {                                         // leather: grain, creases where it bends, a dull bloom over a soft shine
          float g1 = n3(vBind * 520.), g2 = n3(vBind * 190.), cr = abs(n3(vec3(vBind.x * 30., vBind.y * 75., vBind.z * 30.)) - .5); bump += (g1 * .00022 * smoothstep(.0012, .0004, px) + g2 * .0004 * mid) - smoothstep(.06, 0., cr) * .0007 * mid * smoothstep(uKne.y, uAnk.y, vBind.y);
          fxR += (g2 - .5) * .22 - .04; diffuseColor.rgb *= .84 + .3 * n3(vBind * 26.); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .01, .25 * smoothstep(.06, 0., cr) * mid);
        } else if (knit) {                                         // ribs running down the body and down the arms
          float side = smoothstep(uShl.x - .045, uShl.x - .035, abs(vBind.x)) * step(uThi.y - .1, vBind.y), a = side > .5 ? atan(abs(vBind.x) - uShl.x, vBind.z - uShl.z) * .05 : atan(vBind.x, vBind.z + .02) * .13, rb = sin(a * 1500.), nr = smoothstep(.0016, .0005, px); bump += rb * .00042 * nr; diffuseColor.rgb *= 1. + .1 * rb * nr; fxR += .12;
        }
        if (vBind.y > uAnk.y - .02 && !flat1) { vec4 fd = folds(vBind, px); tilt = fd.xyz * mix(.75, 1.25, soft) * (hide ? .7 : denim ? .85 : 1.); diffuseColor.rgb *= mix(1., fd.w, .8) * (1. - .22 * min(1., length(fd.xyz))); }
        if (vFx.y > 0.) { float hd = (1. - vFx.y) * .04, sew = smoothstep(.0016, .0004, px), near = smoothstep(.0026, .0009, px), run = sin((vBind.x * 1.3 + vBind.y + vBind.z * 1.3) * 1700.);      // the edge: turned in, sewn down
          bump += near * .0011 * smoothstep(.0056, .0046, hd) * smoothstep(0., .0018, hd); float ln = exp(-pow2((hd - .0052) / .0008)); bump -= ln * .0005 * near; diffuseColor.rgb *= 1. - .3 * ln * near - .22 * smoothstep(.003, 0., hd);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .03, exp(-pow2((hd - .0038) / .0005)) * smoothstep(-.1, .3, run) * sew * .75); }
      } else { float g = n3(vBind * 160.); fxR = .12 * (g - .4); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + fxR, .08, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1), dt = max(abs(det), 1e-12), flat0 = smoothstep(.12, .4, dt / max(1e-12, length(dpx) * length(dpy)));
        if (kd == 0) { vec3 X = normalize(vSide), Y = normalize(vRise); normal = normalize(normal + X * tilt.x + Y * tilt.y + cross(X, Y) * tilt.z); }
        vec3 hairT = normalize(cross(normal, sign(det) * (dFdx(vFx.y) * r1 + dFdy(vFx.y) * r2) / dt) + vec3(0., 1e-5, 0.));
        if (card) hairT = normalize(cross(normal, normalize(vSide)) + vec3(0., 1e-5, 0.));
        normal = normalize(normal - clamp(sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2) / dt, -.45, .45) * flat0);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPbr.z + vec3(fxE);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif (kd == 0 && vPbr.y < .3) material.specularF90 = mix(1., .25, smoothstep(.2, .5, vPbr.x)); if (kd == 4) material.specularF90 = .3;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 ld = directionalLights[0].direction, lc = directionalLights[0].color * RECIPROCAL_PI; float nl = dot(normal, ld);
          if (skinK > 0.) { float wr = pow2(saturate((nl + .4) / 1.4)) - saturate(nl), back = pow(saturate(dot(geometryViewDir, -normalize(ld + normal * .35))), 4.);      // light wraps around, bleeds through at the shadow line and glows in thin places against the sun
            reflectedLight.directDiffuse += skinK * diffuseColor.rgb * lc * (vec3(.34, .085, .04) * exp(-pow2((nl - .02) / .26)) + max(0., wr) * vec3(.42, .2, .14) + back * vec3(.3, .07, .03));
            vec3 hv = normalize(ld + geometryViewDir); float nh = saturate(dot(normal, hv)); reflectedLight.directSpecular += skinK * lc * saturate(nl) * (.035 * pow(nh, 14.) + .05 * pow(nh, 90.) * (1. - saturate(roughnessFactor - .3))); }   // the two lobes of skin: a soft sheen and a fine oily one
          if (hairK > 0.) { vec3 hv = normalize(ld + geometryViewDir); float t1 = dot(normalize(hairT + normal * (strand - .62) * .5), hv), t2 = dot(normalize(hairT + normal * (strand - .25) * .6), hv), on = smoothstep(-.15, .45, nl);
            reflectedLight.directSpecular += lc * on * (vec3(.13) * smoothstep(.25, .8, strand) * pow(max(0., 1. - t1 * t1), 70.) + (diffuseColor.rgb * 1.5 + .02) * pow(max(0., 1. - t2 * t2), 22.)) * (.35 + .9 * strand) * uGloss; } }
        #endif`)
      .replace('#include <opaque_fragment>', `float nv = saturate(dot(normal, normalize(vViewPosition))), fr = pow(1.0 - nv, 2.6);
        outgoingLight += uRim * fr * uRimAmt;
        outgoingLight += skinK * diffuseColor.rgb * vec3(.18, .12, .1);   // light bounced back onto the skin, so a face turned from the sun stays readable
        outgoingLight = mix(outgoingLight, uFlash, uFlashAmt);
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'ridge-rider-v4';
  return mat;
}
