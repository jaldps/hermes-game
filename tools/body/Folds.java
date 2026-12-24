// Bakes the folds of worn cloth for Ridgeline's riders: the sculpted folds of three MakeHuman suits (CC0 system assets: T-shirt, shirt sleeves, jeans),
// unrolled around the torso, one arm and one leg, so any garment on any figure can use them.
// Usage: java tools/body/Folds.java <mh dir, as for Bake.java> <unpacked system assets> web/games/downhill/riders
// Output: folds.jpg, 1024x1024. Red/green: how the surface tilts sideways/upwards (128 = not at all), blue: light that reaches the fold.
// Top half: torso, all the way round, thigh joint to shoulder. Bottom left: leg, hip-knee-ankle. Bottom right: arm, shoulder-elbow-wrist.
import java.awt.image.*; import java.io.*; import java.nio.file.*; import java.util.*; import java.util.regex.*; import javax.imageio.*; import javax.imageio.stream.*;

public class Folds {
  static final int S = 1024; static final double T0 = -.05, T1 = 1.25, L0 = -.35, L1 = 2.1;   // stretch of each chart along the body, in joint lengths
  static double[][] base; static Map<String,int[]> joints = new HashMap<>();
  static double[] J(String n) { double[] r = new double[3]; int[] a = joints.get(n); for (int i : a) for (int c = 0; c < 3; c++) r[c] += base[i][c] / a.length; return r; }
  static double[] sub(double[] a, double[] b) { return new double[]{a[0]-b[0], a[1]-b[1], a[2]-b[2]}; }
  static double[] cross(double[] a, double[] b) { return new double[]{a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]}; }
  static double dot(double[] a, double[] b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  static double[] unit(double[] a) { double l = Math.sqrt(dot(a, a)); return l < 1e-12 ? new double[]{0,0,0} : new double[]{a[0]/l, a[1]/l, a[2]/l}; }
  static double[] num(String l) { String[] p = l.trim().split("\\s+"); double[] r = new double[p.length-1]; for (int i = 0; i < r.length; i++) r[i] = Double.parseDouble(p[i+1]); return r; }

  static class Suit { List<double[]> v = new ArrayList<>(), t = new ArrayList<>(); List<int[]> f = new ArrayList<>(), ft = new ArrayList<>(); double[][] n; BufferedImage nor, ao;
    Suit(Path d, String name) throws IOException { Path p = d.resolve("clothes/" + name);
      for (String l : Files.readAllLines(p.resolve(name + ".obj"))) if (l.startsWith("v ")) v.add(num(l)); else if (l.startsWith("vt ")) t.add(num(l)); else if (l.startsWith("f ")) { String[] q = l.trim().split("\\s+"); int k = q.length-1; int[] a = new int[k], b = new int[k]; for (int i = 0; i < k; i++) { String[] w = q[i+1].split("/"); a[i] = Integer.parseInt(w[0])-1; b[i] = Integer.parseInt(w[1])-1; } for (int i = 2; i < k; i++) { f.add(new int[]{a[0], a[i-1], a[i]}); ft.add(new int[]{b[0], b[i-1], b[i]}); } }
      // put the suit on the base body: every point hangs on three of its points, plus an offset that scales with the body
      double[] sc = {1,1,1}; boolean on = false; int k0 = 0; for (String l : Files.readAllLines(p.resolve(name + ".mhclo"))) { String[] q = l.trim().split("\\s+"); if (l.matches("[xyz]_scale .*")) { int e = l.charAt(0)-'x'; sc[e] = Math.abs(base[Integer.parseInt(q[1])][e] - base[Integer.parseInt(q[2])][e]) / Double.parseDouble(q[3]); } else if (l.startsWith("verts")) on = true; else if (on && q.length >= 1 && q[0].matches("\\d+") && k0 < v.size()) {
        double[] r = new double[3]; if (q.length < 9) r = base[Integer.parseInt(q[0])].clone(); else for (int e = 0; e < 3; e++) { for (int i = 0; i < 3; i++) r[e] += base[Integer.parseInt(q[i])][e] * Double.parseDouble(q[3+i]); r[e] += sc[e] * Double.parseDouble(q[6+e]); } v.set(k0++, r); } else if (on && k0 > 0) on = false; } System.out.println(name + " fitted " + k0 + " of " + v.size());
      n = new double[v.size()][3]; for (int[] a : f) { double[] c = cross(sub(v.get(a[1]), v.get(a[0])), sub(v.get(a[2]), v.get(a[0]))); for (int i : a) for (int e = 0; e < 3; e++) n[i][e] += c[e]; } for (int i = 0; i < n.length; i++) n[i] = unit(n[i]);
      nor = ImageIO.read(p.resolve(name + "_normal.png").toFile()); ao = ImageIO.read(p.resolve(name + "_ao.png").toFile()); } }
  static double[] tex(BufferedImage m, double u, double v) { u -= Math.floor(u); v -= Math.floor(v); double[] r = new double[3]; int R = Math.max(1, m.getWidth() / 2048), x = (int) (u * m.getWidth()), y = (int) ((1-v) * m.getHeight()), c = 0; for (int a = 0; a < R; a++) for (int b = 0; b < R; b++) { int p = m.getRGB(Math.min(m.getWidth()-1, x+a), Math.min(m.getHeight()-1, Math.max(0, y+b))); r[0] += p >> 16 & 255; r[1] += p >> 8 & 255; r[2] += p & 255; c++; } for (int e = 0; e < 3; e++) r[e] /= 255. * c; return r; }

  /** limb = joints along it; a chart is (turn around the limb, joint lengths along it) */
  static double[] frame(double[][] jt, double[] p, boolean torso) {   // -> turn (0..1), along, distance, then side, up and front axes
    if (torso) { double lo = jt[0][1], hi = jt[1][1], x = p[0], z = (p[2] - jt[0][2]) * 1.5; return new double[]{Math.atan2(x, z) / (2*Math.PI) + .5, (p[1]-lo)/(hi-lo), Math.hypot(x, z)}; }
    int k = 0; double[] a = unit(sub(jt[1], jt[0])), b = unit(sub(jt[2], jt[1])); double t = dot(sub(p, jt[0]), a) / Math.sqrt(dot(sub(jt[1], jt[0]), sub(jt[1], jt[0]))); if (t > 1) { k = 1; a = b; t = 1 + Math.max(0, dot(sub(p, jt[1]), a) / Math.sqrt(dot(sub(jt[2], jt[1]), sub(jt[2], jt[1])))); }
    double[] d = sub(p, jt[k]), up = {-a[0], -a[1], -a[2]}, fr = unit(sub(new double[]{0,0,1}, new double[]{a[0]*a[2], a[1]*a[2], a[2]*a[2]})), sd = cross(up, fr); double x = dot(d, sd), z = dot(d, fr); return new double[]{Math.atan2(x, z) / (2*Math.PI) + .5, t, Math.hypot(x, z), sd[0], sd[1], sd[2], up[0], up[1], up[2], fr[0], fr[1], fr[2]};
  }
  static void bake(float[][] out, Suit s, double[][] jt, boolean torso, double[] arm, int X, int Y, int W, int H, double t0, double t1, double far) {
    float[] depth = new float[W*H]; float[][] o = new float[3][W*H]; Arrays.fill(depth, -1);
    for (int q = 0; q < s.f.size(); q++) { int[] f = s.f.get(q), g = s.ft.get(q); double[][] c = new double[3][]; boolean ok = true;
      for (int i = 0; i < 3; i++) { double[] p = s.v.get(f[i]); c[i] = frame(jt, p, torso); if (c[i][1] < t0 - .05 || c[i][1] > t1 + .05 || c[i][2] > far) ok = false; if (torso && Math.abs(p[0]) > arm[0]) ok = false; if (!torso && p[0] < .02) ok = false; } if (!ok) continue;
      for (int i = 1; i < 3; i++) c[i][0] += Math.round(c[0][0] - c[i][0]);                  // keep a triangle together across the back seam
      double[] p0 = s.v.get(f[0]), e1 = sub(s.v.get(f[1]), p0), e2 = sub(s.v.get(f[2]), p0), a = s.t.get(g[0]), b = s.t.get(g[1]), d = s.t.get(g[2]); double u1 = b[0]-a[0], v1 = b[1]-a[1], u2 = d[0]-a[0], v2 = d[1]-a[1], det = u1*v2-u2*v1; if (Math.abs(det) < 1e-14) continue;
      double[] tg = new double[3], bt = new double[3]; for (int e = 0; e < 3; e++) { tg[e] = (e1[e]*v2 - e2[e]*v1)/det; bt[e] = (e2[e]*u1 - e1[e]*u2)/det; } tg = unit(tg); bt = unit(bt);
      for (int sh = -1; sh <= 1; sh++) { double[] x = new double[3], y = new double[3]; for (int i = 0; i < 3; i++) { x[i] = (c[i][0]+sh)*W; y[i] = (t1-c[i][1])/(t1-t0)*H; } double ar = (x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]); if (Math.abs(ar) < 1e-9) continue;
        for (int i = (int) Math.max(0, Math.floor(Math.min(x[0], Math.min(x[1], x[2])))); i <= Math.min(W-1, Math.max(x[0], Math.max(x[1], x[2]))); i++) for (int j = (int) Math.max(0, Math.floor(Math.min(y[0], Math.min(y[1], y[2])))); j <= Math.min(H-1, Math.max(y[0], Math.max(y[1], y[2]))); j++) {
          double w1 = ((i+.5-x[0])*(y[2]-y[0])-(x[2]-x[0])*(j+.5-y[0]))/ar, w2 = ((x[1]-x[0])*(j+.5-y[0])-(i+.5-x[0])*(y[1]-y[0]))/ar, w0 = 1-w1-w2; if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue; double r = w0*c[0][2]+w1*c[1][2]+w2*c[2][2]; int k = j*W+i; if (r <= depth[k]) continue;
          double[] n = new double[3], p = new double[3]; for (int e = 0; e < 3; e++) { n[e] = w0*s.n[f[0]][e]+w1*s.n[f[1]][e]+w2*s.n[f[2]][e]; p[e] = w0*s.v.get(f[0])[e]+w1*s.v.get(f[1])[e]+w2*s.v.get(f[2])[e]; } n = unit(n); double[] fr = frame(jt, p, torso);
          double tu = w0*a[0]+w1*b[0]+w2*d[0], tv = w0*a[1]+w1*b[1]+w2*d[1]; double[] m = tex(s.nor, tu, tv), l = tex(s.ao, tu, tv), D = new double[3]; if (m[2] < .5) continue; double mx = m[0]*2-1, my = m[1]*2-1; for (int e = 0; e < 3; e++) D[e] = tg[e]*mx + bt[e]*my; double q1 = dot(D, n); for (int e = 0; e < 3; e++) D[e] -= n[e]*q1;
          double[] sd = torso ? new double[]{1,0,0} : new double[]{fr[3],fr[4],fr[5]}, up = torso ? new double[]{0,1,0} : new double[]{fr[6],fr[7],fr[8]}, ff = torso ? new double[]{0,0,1} : new double[]{fr[9],fr[10],fr[11]}; double th = (fr[0]-.5)*2*Math.PI; double[] ring = new double[3]; for (int e = 0; e < 3; e++) ring[e] = sd[e]*Math.cos(th) - ff[e]*Math.sin(th);
          depth[k] = (float) r; o[0][k] = (float) dot(D, ring); o[1][k] = (float) dot(D, up); o[2][k] = (float) l[0]; } } }
    // no cloth there: calm, fully lit, with a soft way over
    float[] in = new float[W*H]; for (int k = 0; k < in.length; k++) in[k] = depth[k] < 0 ? 0 : 1; int cov = 0; for (float v : in) cov += v; System.out.println("chart " + X + "," + Y + " covered " + cov * 100 / in.length + "%");
    for (int it = 0; it < 14; it++) { float[] z = in.clone(); for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { float m = 1; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { int y = j+b; if (y >= 0 && y < H) m = Math.min(m, z[y*W+(i+a+W)%W]); } in[j*W+i] = Math.min(z[j*W+i], m + 1/14f); } }
    // the light map also holds the shade of the whole body: keep only what differs from around it
    float[] l = o[2].clone(); for (int k = 0; k < l.length; k++) if (depth[k] < 0) l[k] = -1; float[] m = blur(l, W, H, 34);
    for (int k = 0; k < in.length; k++) { int p = (Y + k/W)*S + X + k%W; out[0][p] = o[0][k]*in[k]; out[1][p] = o[1][k]*in[k]; out[2][p] = depth[k] < 0 ? 1 : 1 + (Math.min(1.1f, l[k]/Math.max(.1f, m[k])) - 1) * in[k]; }
  }
  static float[] blur(float[] a, int W, int H, int r) { float[] o = new float[a.length], w = new float[a.length]; for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { float s = 0, n = 0; for (int k = -r; k <= r; k++) { float v = a[j*W+(i+k+W)%W]; if (v >= 0) { s += v; n++; } } o[j*W+i] = s; w[j*W+i] = n; } float[] z = new float[a.length]; for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { float s = 0, n = 0; for (int k = -r; k <= r; k++) { int y = j+k; if (y >= 0 && y < H) { s += o[y*W+i]; n += w[y*W+i]; } } z[j*W+i] = n > 0 ? s/n : 1; } return z; }

  public static void main(String[] a) throws Exception {
    Path mh = Path.of(a[0]), sys = Path.of(a[1]); List<double[]> v = new ArrayList<>(); for (String l : Files.readAllLines(mh.resolve("base.obj"))) if (l.startsWith("v ")) v.add(num(l)); base = v.toArray(new double[0][]);
    Matcher m = Pattern.compile("\"([^\"]+)\":\\[([0-9,]+)\\]").matcher(Files.readString(mh.resolve("default.mhskel")).replaceAll("\\s", "")); while (m.find()) joints.put(m.group(1), Arrays.stream(m.group(2).split(",")).mapToInt(Integer::parseInt).toArray());
    double[] sh = J("upperarm01.L____head"), el = J("lowerarm01.L____head"), wr = J("wrist.L____head"), hp = J("upperleg01.L____head"), kn = J("lowerleg01.L____head"), an = J("foot.L____head"); System.out.println("shoulder " + Arrays.toString(sh) + " hip " + Arrays.toString(hp));
    float[][] o = new float[3][S*S]; Arrays.fill(o[2], 1); int h = S/2;
    bake(o, new Suit(sys, "male_casualsuit06"), new double[][]{{0, hp[1], hp[2]}, {0, sh[1], sh[2]}}, true, new double[]{sh[0]*1.12}, 0, 0, S, h, T0, T1, 9);
    bake(o, new Suit(sys, "male_casualsuit04"), new double[][]{hp, kn, an}, false, null, 0, h, h, h, L0, L1, 2.4);
    bake(o, new Suit(sys, "male_casualsuit03"), new double[][]{sh, el, wr}, false, null, h, h, h, h, L0, L1, 1.3);
    BufferedImage im = new BufferedImage(S, S, BufferedImage.TYPE_INT_RGB); for (int k = 0; k < S*S; k++) im.setRGB(k%S, k/S, b(.5+.7*o[0][k]) << 16 | b(.5+.7*o[1][k]) << 8 | b(o[2][k]*.85));
    ImageWriter w = ImageIO.getImageWritersByFormatName("jpg").next(); ImageWriteParam p = w.getDefaultWriteParam(); p.setCompressionMode(ImageWriteParam.MODE_EXPLICIT); p.setCompressionQuality(.88f); File f = Path.of(a[2]).resolve("folds.jpg").toFile(); f.delete(); try (ImageOutputStream s = ImageIO.createImageOutputStream(f)) { w.setOutput(s); w.write(null, new IIOImage(im, null, null), p); } System.out.println(f.length()/1024 + " KB");
  }
  static int b(double v) { return (int) Math.max(0, Math.min(255, Math.round(v*255))); }
}
