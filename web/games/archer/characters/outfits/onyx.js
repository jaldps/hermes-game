// Black patent jumpsuit. All pattern heights are relative to the hip joint.
import { torus, box } from '../parts.js';
import { METAL } from './kit.js';

const patent = { rough: 0.19, metal: 0.19, outline: 0 };
const piping = { rough: 0.24, metal: 0.25, outline: 0, coverAt: 9 };
const pewter = 0xe2e2eb, edge = 0x39393f;

export const onyx = {
  name: 'Onyx · Lace-up', top: 0x292931, trim: 0x101015,
  wear(ctx, t, c) {
    const { H, y, x, z, yn, ab, arm, low, cloth, add, cord } = t;
    const { J, P } = ctx.real;
    const ankle = J.footL[1] - H, knee = J.shinL[1] - H;
    const hem = i => y(i) - 0.07 - 0.098 * Math.max(0, 1 - (ab(i)/0.19)**2) * t.f(i);
    const neck = i => z(i) > 0
      ? yn - 0.164 + 1.88 * ab(i) - y(i)
      : 0.09 * (Math.hypot(ab(i)/0.087, (y(i)-yn+0.143)/0.14) - 1);
    const cap = i => yn + 0.021 - y(i);
    const upper = [hem, cap, neck, arm];
    cloth(upper, 0.013, c, patent);
    t.collar(c, patent, 0.035);
    t.sleeves(c, -0.015, 0.54, patent, 0.018);
    t.sleeves(edge, 0.515, 0.548, piping, 0.022);
    const seam = (cuts, lift, color = edge, material = piping) =>
      ctx.garment(cuts, lift, color, { ...material, outline: 0, coverAt: 9, sub: 1, relax: 24 });
    seam([...upper, i => 0.007 - hem(i)], 0.016);
    seam([...upper, i => 0.006 - neck(i)], 0.016);
    // Zip tape and metal teeth follow the same skin weights as the bodice.
    const zip = width => [hem, i => yn - 0.158 - y(i), z, i => width - x(i), i => width + x(i)];
    seam(zip(0.014), 0.019, 0x08090e);
    seam(zip(0.005), 0.022, pewter, { ...METAL, surfaceOnly: true, emissive: 0.15 });
    const tip = yn - 0.176;
    add('chest', box(0.014, 0.032, 0.006, 0.002).translate(0, H + tip, t.front(0, tip) + 0.029), pewter, METAL);
    for (const side of [-1, 1]) for (const v of [0.245, 0.282, 0.319]) {
      const X = side * 0.109, r = 0.005;
      const disk = Array.from({ length: 8 }, (_, k) => {
        const a = k * Math.PI / 4;
        return i => r + (x(i)-X)*Math.cos(a) + (y(i)-v)*Math.sin(a);
      });
      seam([i => z(i)-0.064, arm, ...disk], 0.019, pewter, { ...METAL, surfaceOnly: true, emissive: 0.16 });
    }

    // Separate high-cut opaque brief and side panels, open over the hips.
    ctx.onyxBrief(-0.012, 0.0115);
    const back = i => -z(i) - 0.015;
    ctx.garment([low, back, i => y(i)+0.023, i => 0.105-y(i),
      i => ab(i) - 0.006 - 0.052*Math.max(0, 1-y(i)/0.108)], 0.012, c, { ...patent, sub: 1, relax: 14, coverAt: 0.003 });
    const arch = i => 0.006 + 0.165 * Math.sqrt(Math.max(0, 1 - ((y(i)+0.081)/0.258)**2));
    const opening = i => y(i) > -0.35 ? ab(i) - arch(i) : 0.12;
    const panels = [low, i => y(i)-knee+0.064, i => 0.172-y(i), opening];
    // Shallow folds in the patent leather above the kneecap.
    const relief = (p, i) => {
      const h = p[i+1] - J.shinL[1], a = Math.abs(p[i]) - J.shinL[0];
      if (h < 0 || h > 0.26) return;
      const u = h + 0.31*a + 0.011*Math.sin(h*35);
      const lift = 0.005 * Math.exp(-((h-0.117)**2)/0.006) * (1 + Math.sin(121*u));
      const r = Math.hypot(a, p[i+2]) || 1;
      p[i] += Math.sign(p[i])*a*lift/r;
      p[i+2] += p[i+2]*lift/r;
    };
    ctx.garment(panels, 0.012, c, { ...patent, coverAt: 0.003, sub: 2, relax: 14, relief });
    seam([...panels, i => 0.006 - opening(i)], 0.014);
    // Small eyelets and criss-cross cords at the back waist and down each shin.
    // Sample the local surface of this particular model before applying sliders.
    function surface(X, Y, dir) {
      let depth = -Infinity;
      for (let i = 0; i < P.length/3; i++) {
        if (ctx.armShare(i) > 0.05) continue;
        const d = (x(i)-X)**2 + (y(i)-Y)**2;
        if (d < 0.0064) depth = Math.max(depth, dir*z(i) - 7*d);
      }
      return dir * (depth + 0.021);
    }
    function lace(bone, center, start, end, n, dir, width) {
      const points = [];
      for (let k = 0; k <= n; k++) {
        const u = k/n, Y = start+(end-start)*u, w = width(u);
        const row = [-1, 1].map(s => {
          const X = center + s*w, p = [X, H+Y, surface(X,Y,dir)];
          add(bone, torus(0.0065, 0.0026, 12, 6).translate(...p), pewter, { ...METAL, metal: 0.5, emissive: 0.12 });
          return p;
        });
        if (k) for (let j = 0; j < 2; j++) {
          const a = points[k-1][j], b = row[1-j], mid = (a[1]+b[1])/2;
          cord(bone, [a, [center, mid, surface(center, mid-H, dir)+dir*(0.004+j*0.003)], b], 0x121215, 0.0033);
        }
        points.push(row);
      }
      for (let j = 0; j < 2; j++) cord(bone, points.map(row => row[j]), edge, 0.002);
    }
    lace('hips', 0, 0.104, -0.015, 4, -1, u => 0.023+0.056*u);
    ctx.limbShell('shin', 0.045, 1.07, c, 0.029, patent);
    ctx.limbShell('shin', 0.038, 0.073, edge, 0.033, piping);
    for (const side of ['L','R']) {
      const joint = J['shin'+side];
      lace('shin'+side, joint[0], knee-0.048, ankle+0.021, 11, 1, u => 0.039-0.017*u);
    }
  },
};
