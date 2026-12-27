import * as THREE from 'three';
// Fabrics drawn on top of the shared character shader. aFx.x >= 10 marks cloth: 10 = as designed, 11.. = MATERIALS; aFx.y = opacity.
const CLOTH = `float bmpH = 0., bmpK = 0., sheen = 0., glint = 0.; vec3 fb = vBind; float px = length(fwidth(fb));
if (kd > 10) {
  int mk = kd - 10; float near = clamp(1.4 - px * 260., 0., 1.);
  if (mk == 1) { float w = sin(fb.x * 1500.) * sin(fb.y * 1500.); diffuseColor.rgb *= .95 + .08 * n3(fb * 60.) + .05 * w * near; }
  else if (mk == 2) { float w = sin((fb.x * .8 + fb.z * .8 + fb.y) * 1100.); diffuseColor.rgb *= .8 + .22 * n3(fb * vec3(420., 40., 420.)) + .16 * n3(fb * 18.) + .12 * w * near; bmpH = w; bmpK = .00012 * near; }
  else if (mk == 3) { float g = n3(fb * 210.) * .6 + n3(fb * 430.) * .4; diffuseColor.rgb *= .9 + .14 * g; bmpH = g; bmpK = .0011 * near; fxR += .16 * (g - .5); }
  else if (mk == 4) { sheen = .12; }
  else if (mk == 5) { sheen = .5; diffuseColor.rgb *= .9 + .2 * n3(fb * vec3(9., 3., 9.)); }
  else if (mk == 6) { sheen = 1.3; diffuseColor.rgb *= .5 + .16 * n3(fb * 30.); }
  else if (mk == 7) { vec3 q = fb * 115.; vec3 id = floor(q), f = fract(q) - .5; float r = h31(id), r2 = h31(id + 7.3); float ph = dot(normalize(vViewPosition), vec3(r - .5, r2 - .5, .6)); glint = pow(max(0., sin(ph * 60. + r * 40.)), 18.) * (.35 + r2) * clamp(1.6 - px * 90., .25, 1.); diffuseColor.rgb *= (.55 + .75 * r) * mix(1., .45 + .55 * smoothstep(.62, .42, length(f)), near); fxR += .3 * (r2 - .5); bmpH = dot(f, f); bmpK = .0016 * near; }
  else if (mk == 8) { fxR += .1 * n3(fb * vec3(40., 3., 40.)); }
  else if (mk == 9) { vec2 u = vec2(fb.x + fb.z * .6, fb.y) * 46.; vec2 c = fract(u) - .5; float a = atan(c.y, c.x), d = length(c), fl = smoothstep(.05, .0, abs(d - .3 - .07 * cos(a * 5.))) + smoothstep(.12, .07, d), net = smoothstep(.86, 1., max(abs(sin(u.x * 9.42)), abs(sin(u.y * 9.42)))); laceK = clamp(fl + net * .6, 0., 1.); diffuseColor.rgb *= .62 + .5 * laceK; bmpH = fl; bmpK = .001 * near; }
  else if (mk == 10) { vec2 u = vec2(atan(fb.x, fb.z) * 26., fb.y * 95.); float w = abs(sin(u.x * 3.14 + sin(u.y * 3.14) * .5)) * .6 + .4 * abs(sin(u.y * 3.14)); diffuseColor.rgb *= .72 + .36 * w; bmpH = w; bmpK = .0022 * near; }
}
`;
const BUMP = `
if (bmpK > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec2 dh = vec2(dFdx(bmpH), dFdy(bmpH)) * bmpK; normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`;
// A broad fabric displacement with a rounded centre. Use bind space so both
// faces of a lined garment move together, before skinning. The fragment
// gradient follows exactly the same profile even on a coarse imported mesh.
const PROFILE = `
uniform vec4 uClothPeak;
varying float vTop;
vec2 clothProfile(float r2) {
  // Scale both the vertex displacement and the shading on larger cups.
  float scale = 1. + .34 * smoothstep(.12, .29, uClothPeak.z);
  vec2 widths = vec2(.00059, .00017) * scale * scale;
  vec2 height = vec2(.0036, .0056) * scale * exp(-r2 / widths);
  return vec2(height.x + height.y, -dot(height,1. / widths));
}
`;
const PUSH = `
vTop = aTop;
if (aTop > .5 && position.z > uClothPeak.z) {
  vec2 delta = vec2(abs(position.x),position.y) - uClothPeak.xy;
  float height = clothProfile(dot(delta,delta)).x * uClothPeak.w;
  height *= smoothstep(uClothPeak.z,uClothPeak.z+.035,position.z);
  transformed += height * normalize(vec3(sign(position.x)*.15,-.06,1.));
}
`;
const PRESSURE = `
  vec2 offsetTop = vec2(abs(vBind.x),vBind.y) - uClothPeak.xy;
  float radius2 = dot(offsetTop,offsetTop);
  float gradientTop = clothProfile(radius2).y;
  float strength = vTop * uClothPeak.w * smoothstep(uClothPeak.z,uClothPeak.z+.035,vBind.z)
                 * (1.-smoothstep(.009,.024,px));
  vec2 slope = 2.*gradientTop*vec2(dot(offsetTop,dFdx(offsetTop)),dot(offsetTop,dFdy(offsetTop)));
  vec3 dxTop = dFdx(-vViewPosition), dyTop = dFdy(-vViewPosition);
  if (strength > .001 && radius2 < .0036) {
    vec3 aTopX = cross(dyTop,normal), aTopY = cross(normal,dxTop);
    float detTop = dot(dxTop,aTopX);
    if (abs(detTop) > 1.e-12) normal = normalize(abs(detTop)*normal - sign(detTop)*strength*(slope.x*aTopX+slope.y*aTopY));
  }
`;
export function fabricShader(m, veil) {
  if (!veil) m.userData.clothPeak = { value:new THREE.Vector4(0,0,0,0) };
  const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    if (veil) {
      s.vertexShader = s.vertexShader.replace('.016 * aPbr.z', '(aFx.x > 9.5 ? .02 : .016 * aPbr.z)');
      s.fragmentShader = s.fragmentShader.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, 'if (vFx.x > 9.5) { float o = clamp(vFx.y, 0., 1.); diffuseColor.a = mix(o, 1., .45 * pow(1. - nv, 2.) * (1. - o)); if (kd == 19) diffuseColor.a = mix(diffuseColor.a, 1., laceK * .85); }\n#include <opaque_fragment>'); return;
    }
    if (m.userData.clothPeak.value.z) {
      s.uniforms.uClothPeak = m.userData.clothPeak;
      s.vertexShader = 'attribute float aTop;\n' + PROFILE + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + PUSH);
      s.fragmentShader = PROFILE + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + PRESSURE);
    }
    s.fragmentShader = s.fragmentShader.replace('float roughnessFactor =', 'float laceK = 0.; ' + CLOTH + 'float roughnessFactor =').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + BUMP)
      .replace('outgoingLight += uRim * fr * uRimAmt;', 'outgoingLight += uRim * fr * uRimAmt; outgoingLight += (diffuseColor.rgb * 1.6 + .04) * sheen * pow(1. - nv, 2.) + vec3(1., .97, .9) * glint * (.4 + 1.6 * diffuseColor.rgb);');
  };
  m.customProgramCacheKey = () => key + (veil ? '-veil2' : m.userData.clothPeak.value.z ? '-fab5-top' : '-fab3'); return m;
}
