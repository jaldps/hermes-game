import * as THREE from 'three';
// Adhesive tops follow the same skinned surface as the torso. Positions
// are in the deformed bind pose, so moving the arms can't drag the print.
function placement(g, shape, out) {
  const {position:p, aFx:fx} = g.mesh.geometry.attributes;
  const bust = shape?.bust ?? .5, y0 = 1.60 - .055 * (shape?.drop ?? 0);
  const torso = i => fx.getX(i) === 1 && Math.abs(p.getY(i)-y0) < .16 &&
    Math.abs(p.getX(i)) < .33 && Math.abs(p.getX(i)) > .025;
  let z = 0, x = 0, y = 0, weight = 0;
  for (let i=0; i<p.count; i++) if (torso(i)) z = Math.max(z, p.getZ(i));
  for (let i=0; i<p.count; i++) {
    const w = p.getZ(i) - z + .014;
    if (w <= 0 || !torso(i)) continue;
    x += Math.abs(p.getX(i))*w;
    y += p.getY(i)*w;
    weight += w;
  }
  out.set(weight ? x/weight+.003 : .1, weight ? y/weight-.004 : y0,
    (.042 + .008*bust) * .90, z-.065);
}

const pattern = `
if (kd == 1 && vBind.z > uPatch.w) {
  vec2 q = (vec2(abs(vBind.x),vBind.y)-uPatch.xy)/uPatch.z;
  float d;
  if (uHeart) {
    float x = abs(q.x);
    float y = q.y+.32-.68*sqrt(x);
    d = length(vec2(x,y))-.915;
  } else {
    vec2 b = abs(vec2(q.x+q.y,q.x-q.y)*.70710678);
    vec2 edge = vec2(max(b.x,b.y)-1.02,min(b.x,b.y)-.26);
    d = length(max(edge,0.))+min(max(edge.x,edge.y),0.)-.105;
  }
  float aa = max(.006,fwidth(d));
  float mask = 1.-smoothstep(-aa,aa,d);
  float rim = 1.-smoothstep(.010,.010+aa,abs(d+.06));
  vec3 matte = diffuseColor.rgb * (.68-.12*rim);
  diffuseColor.rgb = mix(diffuseColor.rgb,matte,mask);
  roughnessFactor = mix(roughnessFactor,.86,mask);
}
`;

export function adhesive(g, style, shape) {
  const m = g.mesh.material, base = m.onBeforeCompile, key = m.customProgramCacheKey();
  const center = m.userData.clothPeak.value.clone();
  // The stickers are printed on the skinned body; share the garment relief
  // shader but restrict its displacement to torso vertices.
  const geo = g.mesh.geometry, fx = geo.attributes.aFx;
  const mask = new Float32Array(fx.count);
  for (let i = 0; i < fx.count; i++) mask[i] = fx.getX(i) === 1 ? 1 : 0;
  geo.setAttribute('aTop', new THREE.BufferAttribute(mask, 1));
  g.updateAdhesive = next => {
    placement(g, next, center);
    m.userData.clothPeak.value.set(center.x, center.y, center.w, 1);
  };
  g.updateAdhesive(shape);
  m.onBeforeCompile = (s,r) => {
    base.call(m,s,r);
    s.uniforms.uPatch = { value:center };
    s.uniforms.uHeart = { value:style === 'heart' };
    const hook = 'float metalnessFactor = vPbr.y;';
    if (!s.fragmentShader.includes(hook)) throw new Error('Adhesive material hook missing');
    s.fragmentShader = 'uniform vec4 uPatch; uniform bool uHeart;\n' +
      s.fragmentShader.replace(hook, pattern+hook);
  };
  m.customProgramCacheKey = () => key+'-adhesive3';
  m.needsUpdate = true;
}
