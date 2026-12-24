// Fits clothes made for MakeHuman (.mhclo) on the three heroines: same shaping and pose as Bake.java, applied to the garment.
// Every garment point hangs on three points of the base mesh, so it follows each body exactly; it is then kept clear of the skin.
// Usage: java -Xmx2g tools/body/Dress.java <mh dir, as for Bake.java> <unpacked asset packs> tools/body/dress.txt web/games/fashionlife/fit [only these ids]
import java.io.*; import java.nio.*; import java.nio.file.*; import java.util.*; import java.util.regex.*;

public class Dress {
  static void pack(java.nio.file.Path p, byte[] b) throws java.io.IOException { try (var o = new java.util.zip.GZIPOutputStream(java.nio.file.Files.newOutputStream(p)) {{ def.setLevel(9); }}) { o.write(b); } }   // unpack.js reads them
  static final String[] BONES = {"root","hips","spine","chest","neck","head","upperArmL","foreArmL","handL","upperArmR","foreArmR","handR","thighL","shinL","footL","thighR","shinR","footR"};
  static int bi(String n) { return Arrays.asList(BONES).indexOf(n); }
  static Path src; static double[][] base; static List<int[]> tris = new ArrayList<>(); static int[] kindOf;
  static Map<String,int[]> joints = new HashMap<>(); static Map<String,String[]> bones = new LinkedHashMap<>();
  static List<Map<String,Double>> w = new ArrayList<>();

  record Ch(String id, boolean f, double height, double legK, double headK, double heel, String t) {}
  static final String FEM = "macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions .9 macrodetails/height/female-young-averagemuscle-averageweight-maxheight .35 "
    + "measure/measure-waist-circ-decr 1 measure/measure-hips-circ-incr 1.1 measure/measure-thigh-circ-incr .5 measure/measure-bust-circ-incr 1.4 neck/neck-scale-vert-incr .3 "
    + "mouth/mouth-upperlip-volume-incr 1.1 mouth/mouth-lowerlip-volume-incr 1.1 mouth/mouth-cupidsbow-incr .4 nose/nose-scale-horiz-decr .6 nose/nose-volume-decr .5 nose/nose-point-up .35 nose/nose-width3-decr .4 "
    + "@cheek-bones-incr .6 @cheek-volume-decr .35 #eye-scale-incr .7 #eye-corner2-up .5 #eye-height2-incr .3 #eye-bag-decr .7 ";
  static final String MAL = "macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions .7 @cheek-bones-incr .4 #eye-bag-decr .5 ";
  static final Ch[] CHARS = {
    new Ch("vela", true, 2.2, 1.07, 1.1, 30, FEM + "macrodetails/caucasian-female-young 1 head/head-oval .5 chin/chin-triangle .4 mouth/mouth-angles-up .9 measure/measure-thigh-circ-incr .55 measure/measure-bust-circ-incr -.3 breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness 2.25 measure/measure-waist-circ-decr .5 measure/measure-hips-circ-incr 1.15 buttocks/buttocks-volume-incr 1.4"),
    new Ch("nyx", true, 2.26, 1.09, 1.1, 34, FEM + "macrodetails/caucasian-female-young .65 macrodetails/asian-female-young .35 head/head-invertedtriangular .5 chin/chin-triangle .6 #eye-corner2-up .5 @cheek-bones-incr .4 mouth/mouth-angles-up .9 measure/measure-thigh-circ-incr .4 measure/measure-bust-circ-incr -.35 breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness 1.6 measure/measure-hips-circ-incr .85 buttocks/buttocks-volume-incr 1"),
    new Ch("sahra", true, 2.2, 1.07, 1.1, 26, FEM + "macrodetails/african-female-young .55 macrodetails/caucasian-female-young .45 head/head-oval .5 mouth/mouth-angles-up .5 measure/measure-thigh-circ-incr .3 measure/measure-bust-circ-incr -.5 breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness 1.15 measure/measure-hips-circ-incr .6"),
    new Ch("brock", false, 2.2, 1, 1.05, 0, MAL + "macrodetails/caucasian-male-young .8 macrodetails/african-male-young .2 macrodetails/universal-male-young-maxmuscle-averageweight 1 torso/torso-vshape-incr 1 torso/torso-muscle-dorsi-incr 1 torso/torso-muscle-pectoral-incr 1 measure/measure-shoulder-dist-incr .8 measure/measure-upperarm-circ-incr 1 measure/measure-neck-circ-incr .8 measure/measure-thigh-circ-incr .7 measure/measure-calf-circ-incr .6 measure/measure-waist-circ-decr .4 head/head-square .8 chin/chin-width-incr .6 chin/chin-prominent-incr .5 chin/chin-bones-incr .6"),
    new Ch("kaito", false, 2.2, 1.04, 1.07, 0, MAL + "macrodetails/asian-male-young 1 macrodetails/universal-male-young-maxmuscle-averageweight .35 macrodetails/universal-male-young-maxmuscle-minweight .45 torso/torso-vshape-incr .6 measure/measure-waist-circ-decr .4 stomach/stomach-tone-incr 1 head/head-invertedtriangular .5 chin/chin-triangle .3 #eye-corner2-up .4"),
    new Ch("bjorn", false, 2.16, 1, 1.05, 0, MAL + "macrodetails/caucasian-male-young 1 macrodetails/universal-male-young-maxmuscle-averageweight .4 macrodetails/universal-male-young-maxmuscle-maxweight .6 torso/torso-vshape-incr .5 torso/torso-muscle-dorsi-incr 1 torso/torso-muscle-pectoral-incr .8 measure/measure-shoulder-dist-incr .6 measure/measure-upperarm-circ-incr 1 measure/measure-neck-circ-incr 1 measure/measure-calf-circ-incr .5 head/head-square .6 chin/chin-width-incr .5 nose/nose-hump-incr .4"),
  };

  // Ridgeline riders: a natural body and one step per slider. Each step adds one area, so the last one is Vela (women) / Brock (men) exactly.
  static final String RF = "macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions .9 macrodetails/height/female-young-averagemuscle-averageweight-maxheight .35 neck/neck-scale-vert-incr .3 "
    + "mouth/mouth-upperlip-volume-incr 1.1 mouth/mouth-lowerlip-volume-incr 1.1 mouth/mouth-cupidsbow-incr .4 nose/nose-scale-horiz-decr .6 nose/nose-volume-decr .5 nose/nose-point-up .35 nose/nose-width3-decr .4 "
    + "@cheek-bones-incr .6 @cheek-volume-decr .35 #eye-scale-incr .7 #eye-corner2-up .5 #eye-height2-incr .3 #eye-bag-decr .7 macrodetails/caucasian-female-young 1 head/head-oval .5 chin/chin-triangle .4 mouth/mouth-angles-up .9 ";
  static final String RM = MAL + "macrodetails/caucasian-male-young .8 macrodetails/african-male-young .2 head/head-square .8 chin/chin-width-incr .6 chin/chin-prominent-incr .5 chin/chin-bones-incr .6 ";
  static String rf(double bust, double cup, double waist, double hips, double glutes, double thighs) { return RF + "measure/measure-bust-circ-incr " + bust + " breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness " + cup + " measure/measure-waist-circ-decr " + waist + " measure/measure-hips-circ-incr " + hips + " buttocks/buttocks-volume-incr " + glutes + " measure/measure-thigh-circ-incr " + thighs; }
  static String rm(double mus, double sho, double arm, double waist, double leg) { return RM + "macrodetails/universal-male-young-maxmuscle-averageweight " + (.1 + .9 * mus) + " torso/torso-muscle-dorsi-incr " + mus + " torso/torso-muscle-pectoral-incr " + mus + " torso/torso-vshape-incr " + sho + " measure/measure-shoulder-dist-incr " + .8 * sho + " measure/measure-upperarm-circ-incr " + arm + " measure/measure-neck-circ-incr " + .8 * arm + " measure/measure-waist-circ-decr " + .4 * waist + " measure/measure-thigh-circ-incr " + .7 * leg + " measure/measure-calf-circ-incr " + .6 * leg; }
  static Ch f(String id, double heel, String t) { return new Ch(id, true, 2.2, 1.07, 1.1, heel, t); }
  static Ch m(String id, String t) { return new Ch(id, false, 2.2, 1, 1.05, 0, t); }
  static final Ch[] RIDERS = {
    f("f0", 30, rf(0, .2, .3, .2, .15, 0)), f("f1", 30, rf(1.1, 2.25, .3, .2, .15, 0)), f("f2", 30, rf(1.1, 2.25, 1.5, .2, .15, 0)), f("f3", 30, rf(1.1, 2.25, 1.5, 2.25, .15, 0)),
    f("f4", 30, rf(1.1, 2.25, 1.5, 2.25, 1.4, 0)), f("f5", 30, rf(1.1, 2.25, 1.5, 2.25, 1.4, 1.05)), f("f6", 0, rf(1.1, 2.25, 1.5, 2.25, 1.4, 1.05)),   // f6 = f5 on flat feet, for sports shoes
    m("m0", rm(0, 0, 0, 0, 0)), m("m1", rm(1, 0, 0, 0, 0)), m("m2", rm(1, 1, 0, 0, 0)), m("m3", rm(1, 1, 1, 0, 0)), m("m4", rm(1, 1, 1, 1, 0)), m("m5", rm(1, 1, 1, 1, 1)),
  };

  // ---- the natural body of the realistic women (Real.java) ----
  static final String BASE = "macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions .85 macrodetails/height/female-young-averagemuscle-averageweight-maxheight .45 macrodetails/universal-female-young-averagemuscle-minweight .3 measure/measure-shoulder-dist-decr .45 neck/neck-scale-vert-incr .2 measure/measure-neck-circ-decr .55 macrodetails/caucasian-female-young 1 chin/chin-width-decr .55 chin/chin-bones-decr .45 head/head-fat-decr .2 nose/nose-scale-horiz-decr .35 nose/nose-volume-decr .35 nose/nose-point-width-decr .4 nose/nose-scale-depth-decr .2 #eye-scale-incr .4 #eye-height2-decr .3 @cheek-bones-incr .35 mouth/mouth-angles-up .6 mouth/mouth-scale-horiz-incr .2 mouth/mouth-lowerlip-height-decr .4 mouth/mouth-lowerlip-volume-decr .15 ";
  static String body(double bust, double waist, double hips, double glutes, double thighs, double calves, double arms) { return BASE + "measure/measure-bust-circ-incr " + 1.1 * bust + " breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness " + (.15 + 2.1 * bust) + " measure/measure-waist-circ-decr " + (-.1 + 1.6 * waist) + " measure/measure-hips-circ-incr " + 2 * hips
    + " buttocks/buttocks-volume-incr " + 1.5 * glutes + " measure/measure-thigh-circ-incr " + 1.3 * (thighs - .25) + " measure/measure-calf-circ-incr " + 1.3 * (calves - .25) + " %upperarm-fat-incr " + 1.1 * (arms - .3) + " %lowerarm-fat-incr " + .8 * (arms - .3) + " "; }
  static final double[] OWN = {.3, .4, .25, .3, .25, .25, .3};
  static String step(int k, double to) { double[] q = OWN.clone(); if (k >= 0) q[k] = to; return body(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); }
  static final String[] SLIDERS = {"bust", "waist", "hips", "glutes", "thighs", "calves", "arms"};

  static String group(String b) {
    String s = b.endsWith(".L") ? "L" : b.endsWith(".R") ? "R" : "";
    if (b.startsWith("root") || b.startsWith("pelvis")) return "hips";
    if (b.startsWith("spine05") || b.startsWith("spine04")) return "spine";
    if (b.startsWith("spine") || b.startsWith("breast") || b.startsWith("clavicle") || b.startsWith("shoulder")) return "chest";
    if (b.startsWith("neck")) return "neck";
    if (b.startsWith("upperarm")) return "upperArm" + s;
    if (b.startsWith("lowerarm")) return "foreArm" + s;
    if (b.startsWith("wrist") || b.startsWith("metacarpal") || b.startsWith("finger")) return "hand" + s;
    if (b.startsWith("upperleg")) return "thigh" + s;
    if (b.startsWith("lowerleg")) return "shin" + s;
    if (b.startsWith("foot") || b.startsWith("toe")) return "foot" + s;
    return "head";
  }
  // ---- tiny matrix helpers: 3x4 row-major affine ----
  static double[] rot(double[] ax, double a) { double c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = ax[0], y = ax[1], z = ax[2];
    return new double[]{t*x*x+c, t*x*y-s*z, t*x*z+s*y, 0, t*x*y+s*z, t*y*y+c, t*y*z-s*x, 0, t*x*z-s*y, t*y*z+s*x, t*z*z+c, 0}; }
  static double[] mul(double[] a, double[] b) { double[] r = new double[12]; for (int i = 0; i < 3; i++) for (int j = 0; j < 4; j++) { double v = j == 3 ? a[i*4+3] : 0; for (int k = 0; k < 3; k++) v += a[i*4+k] * b[k*4+j]; r[i*4+j] = v; } return r; }
  static double[] ap(double[] m, double[] p) { return new double[]{m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]}; }
  static double[] tr(double x, double y, double z) { return new double[]{1,0,0,x, 0,1,0,y, 0,0,1,z}; }
  static double[] sc(double x, double y, double z) { return new double[]{x,0,0,0, 0,y,0,0, 0,0,z,0}; }
  /** maps joint S to T with rotation/scale r */
  static double[] about(double[] r, double[] S, double[] T) { return mul(tr(T[0],T[1],T[2]), mul(r, tr(-S[0],-S[1],-S[2]))); }
  static double[] toDown(double[] a, double[] b) { double x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2], l = Math.sqrt(x*x+y*y+z*z); x/=l; y/=l; z/=l;
    double[] ax = {z, 0, -x}; double n = Math.hypot(ax[0], ax[2]); if (n < 1e-6) return rot(new double[]{1,0,0}, 0); ax[0]/=n; ax[2]/=n; return rot(ax, Math.acos(Math.max(-1, Math.min(1, -y)))); }
  static double dist(double[] a, double[] b) { return Math.sqrt(Math.pow(a[0]-b[0],2)+Math.pow(a[1]-b[1],2)+Math.pow(a[2]-b[2],2)); }

  static void target(double[][] v, String name, double k) throws IOException {
    for (String l : Files.readAllLines(src.resolve("targets/" + name + ".target"))) { if (l.isBlank() || l.startsWith("#")) continue; String[] p = l.trim().split("\\s+"); int i = Integer.parseInt(p[0]); for (int c = 0; c < 3; c++) v[i][c] += k * Double.parseDouble(p[c+1]); }
  }
  static double[] J(double[][] v, String n) { double[] r = new double[3]; int[] a = joints.get(n); for (int i : a) for (int c = 0; c < 3; c++) r[c] += v[i][c] / a.length; return r; }

  public static void main(String[] a) throws Exception {
    src = Path.of(a[0]); packs = Path.of(a[1]); Path out = Path.of(a[3]); Files.createDirectories(out); Set<String> only = new HashSet<>(Arrays.asList(a).subList(4, a.length));
    List<double[]> vs = new ArrayList<>(); String g = ""; Map<Integer,Integer> kind = new HashMap<>(); List<int[]> raw = new ArrayList<>();
    for (String l : Files.readAllLines(src.resolve("base.obj"))) {
      if (l.startsWith("v ")) { String[] p = l.trim().split("\\s+"); vs.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3])}); }
      else if (l.startsWith("g ")) g = l.substring(2).trim();
      else if (l.startsWith("f ")) {
        int k = g.equals("body") ? 1 : g.equals("helper-l-eye") || g.equals("helper-r-eye") ? 2 : g.contains("eyelashes") ? 3 : 0; if (k == 0) continue;   // the helpers only carry clothes
        String[] p = l.trim().split("\\s+"); int[] f = new int[p.length-1]; for (int i = 1; i < p.length; i++) { f[i-1] = Integer.parseInt(p[i].split("/")[0]) - 1; kind.put(f[i-1], k); }
        raw.add(new int[]{f[0], f[1], f[2]}); if (f.length > 3) raw.add(new int[]{f[0], f[2], f[3]});
      }
    }
    base = vs.toArray(new double[0][]);
    String skel = Files.readString(src.resolve("default.mhskel")).replaceAll("\\s", "");
    Matcher m = Pattern.compile("\"([^\"]+)\":\\[([0-9,]+)\\]").matcher(skel); while (m.find()) joints.put(m.group(1), Arrays.stream(m.group(2).split(",")).mapToInt(Integer::parseInt).toArray());
    m = Pattern.compile("\"([^\"]+)\":\\{\"head\":\"([^\"]+)\",\"parent\":(null|\"[^\"]*\").*?\"tail\":\"([^\"]+)\"").matcher(skel); while (m.find()) bones.put(m.group(1), new String[]{m.group(2), m.group(3).replace("\"", ""), m.group(4)});
    for (int i = 0; i < base.length; i++) w.add(new HashMap<>());
    String ws = Files.readString(src.resolve("default_weights.mhw")).replaceAll("\\s", ""); ws = ws.substring(ws.indexOf("\"weights\":{") + 11);
    for (int p0 = 0, s0; (s0 = ws.indexOf("\":[[", p0)) >= 0; ) { int e0 = ws.indexOf("]]", s0); String bn = ws.substring(ws.lastIndexOf("\"", s0 - 1) + 1, s0), body = ws.substring(s0 + 3, e0 + 1); p0 = e0;
      Matcher q = Pattern.compile("\\[(\\d+),([0-9.eE+-]+)\\]").matcher(body); while (q.find()) w.get(Integer.parseInt(q.group(1))).merge(bn, Double.parseDouble(q.group(2)), Double::sum); }
    // compact vertex set
    int[] map = new int[base.length]; Arrays.fill(map, -1); List<Integer> keep = new ArrayList<>();
    for (int i = 0; i < base.length; i++) if (kind.containsKey(i)) { map[i] = keep.size(); keep.add(i); }
    int n = keep.size(); if (n > 65535) throw new RuntimeException("too many verts");
    for (int i : keep) { Map<String,Double> q = w.get(i); if (kind.get(i) != 1 || q.isEmpty()) { q.clear(); q.put("head", 1.0); } double s = q.values().stream().mapToDouble(d -> d).sum(); q.replaceAll((k2, v2) -> v2 / s); }
    for (int i = 0; i < base.length; i++) if (map[i] < 0) { Map<String,Double> q = w.get(i); double s = q.values().stream().mapToDouble(d -> d).sum(); if (s > 0) q.replaceAll((k2, v2) -> v2 / s); }
    List<Cloth> cloths = new ArrayList<>(); for (String l : Files.readAllLines(Path.of(a[2]))) if (!l.isBlank() && !l.startsWith("#")) { Cloth c = new Cloth(l.trim().split("\\s+")); if (only.isEmpty() || only.contains(c.id)) cloths.add(c); }
    // lip mask from the lip-volume targets
    double[][] z = new double[base.length][3]; target(z, "mouth/mouth-upperlip-volume-incr", 1); target(z, "mouth/mouth-lowerlip-volume-incr", 1);
    double mx = 0; for (double[] d : z) mx = Math.max(mx, Math.hypot(Math.hypot(d[0], d[1]), d[2]));
    // neighbours (for smoothing)
    List<Set<Integer>> nb = new ArrayList<>(); for (int i = 0; i < base.length; i++) nb.add(new TreeSet<>()); for (int[] t : raw) for (int i = 0; i < 3; i++) { nb.get(t[i]).add(t[(i+1)%3]); nb.get(t[(i+1)%3]).add(t[i]); }

    ByteArrayOutputStream bin = new ByteArrayOutputStream(); ByteBuffer b = ByteBuffer.allocate(raw.size() * 6 + n * 10 + 4).order(ByteOrder.LITTLE_ENDIAN);
    for (int[] t : raw) for (int i : t) b.putShort((short) map[i]);
    byte[] W = new byte[n*4], I = new byte[n*4];
    for (int k = 0; k < n; k++) { double[] q = new double[BONES.length]; for (var e : w.get(keep.get(k)).entrySet()) q[bi(group(e.getKey()))] += e.getValue();
      Integer[] o = new Integer[q.length]; for (int i = 0; i < o.length; i++) o[i] = i; Arrays.sort(o, (x, y) -> Double.compare(q[y], q[x])); double s = 0; for (int i = 0; i < 4; i++) s += q[o[i]];
      int rest = 255; for (int i = 3; i >= 1; i--) { int v = (int) Math.round(q[o[i]] / s * 255); W[k*4+i] = (byte) v; I[k*4+i] = (byte) (int) o[i]; rest -= v; } W[k*4] = (byte) rest; I[k*4] = (byte) (int) o[0]; }
    b.put(I); b.put(W); for (int i : keep) b.put((byte) (int) kind.get(i)); for (int i : keep) b.put((byte) (int) Math.round(255 * Math.min(1, 1.6 * Math.hypot(Math.hypot(z[i][0], z[i][1]), z[i][2]) / mx)));
    int len = b.position(); bin.write(b.array(), 0, len);  if (len % 4 != 0) for (int i = len % 4; i < 4; i++) bin.write(0);
    StringBuilder js = new StringBuilder("{\"verts\":" + n + ",\"tris\":" + raw.size() + ",\"chars\":{");

    boolean first = true, riders = a.length > 2; double lastK = 1; if (riders) bin.reset();   // riders share the triangles and weights of the archer file
    riders = false; for (int hero = 0; hero < 4; hero++) { Ch c = hero == 3 ? new Ch("real", true, 2.18, 1.08, 1.05, 30, step(-1, 0)) : CHARS[hero]; final String like = hero == 3 ? "sahra" : !riders ? c.id : !c.f ? "brock" : c.id.equals("f0") ? "sahra" : "vela";
      double[][] v = new double[base.length][]; for (int i = 0; i < v.length; i++) v[i] = base[i].clone();
      String[] tk = c.t.trim().split("\\s+");
      for (int i = 0; i < tk.length; i += 2) { double k = Double.parseDouble(tk[i+1]); String t = tk[i];
        if (t.startsWith("@") || t.startsWith("#") || t.startsWith("%")) { String d = t.startsWith("@") ? "cheek/" : t.startsWith("%") ? "armslegs/" : "eyes/"; target(v, d + "l-" + t.substring(1), k); target(v, d + "r-" + t.substring(1), k); } else target(v, t, k); }
      // featureless chest: melt fine relief around the chest apex (found on the undeformed base mesh AND after shaping), always
      boolean ve = like.equals("vela"), big = ve || like.equals("nyx"); double rad = ve ? .75 : big ? .62 : .5;
      for (int s : new int[]{1, -1}) { Set<Integer> zone = new HashSet<>(); String bn = s > 0 ? "breast.L" : "breast.R";
        for (double[][] src : big ? new double[][][]{base, v} : new double[][][]{v}) { int top = -1; for (int i : keep) if (kind.get(i) == 1 && w.get(i).getOrDefault(bn, 0.0) > .3 && (top < 0 || src[i][2] > src[top][2])) top = i;
          for (int i : keep) if (kind.get(i) == 1 && dist(v[i], v[top]) < (ve && src == base ? .4 : rad)) zone.add(i); }
        for (int it = 0; it < (ve ? 300 : big ? 400 : 200); it++) { Map<Integer,double[]> nv = new HashMap<>(); for (int i : zone) { double[] q = new double[3]; for (int j : nb.get(i)) for (int d = 0; d < 3; d++) q[d] += v[j][d] / nb.get(i).size(); nv.put(i, q); } for (var e : nv.entrySet()) v[e.getKey()] = e.getValue(); } }
      // ---- repose ----
      Map<String,double[]> S = new HashMap<>(), T = new HashMap<>(), M = new HashMap<>();
      double[] id = tr(0,0,0); for (String q : new String[]{"root","hips","spine","chest","neck"}) M.put(q, id);
      S.put("head", J(v, "head____head")); T.put("head", S.get("head")); M.put("head", about(sc(c.headK, c.headK, c.headK), S.get("head"), S.get("head")));
      for (String s : new String[]{"L","R"}) {
        double[] sh = J(v, "upperarm01."+s+"____head"), el = J(v, "lowerarm01."+s+"____head"), wr = J(v, "wrist."+s+"____head"), fi = J(v, "finger3-1."+s+"____head");
        double[] t1 = {sh[0], sh[1]-dist(sh, el), sh[2]}, t2 = {sh[0], t1[1]-dist(el, wr), sh[2]};
        M.put("upperArm"+s, about(toDown(sh, el), sh, sh)); M.put("foreArm"+s, about(toDown(el, wr), el, t1)); M.put("hand"+s, about(toDown(wr, fi), wr, t2));
        T.put("upperArm"+s, sh); T.put("foreArm"+s, t1); T.put("hand"+s, t2);
        double[] hp = J(v, "upperleg01."+s+"____head"), kn = J(v, "lowerleg01."+s+"____head"), an = J(v, "foot."+s+"____head"), to = J(v, "toe2-1."+s+"____head");
        double[] k1 = {hp[0], hp[1]-dist(hp, kn)*c.legK, hp[2]}, k2 = {hp[0], k1[1]-dist(kn, an)*c.legK, hp[2]};
        M.put("thigh"+s, about(mul(sc(1, c.legK, 1), toDown(hp, kn)), hp, hp)); M.put("shin"+s, about(mul(sc(1, c.legK, 1), toDown(kn, an)), kn, k1));
        double[] fr = rot(new double[]{1,0,0}, Math.toRadians(c.heel)); M.put("foot"+s, about(fr, an, k2));
        double[] tp = ap(M.get("foot"+s), to); M.put("toes"+s, about(id, to, tp));
        T.put("thigh"+s, hp); T.put("shin"+s, k1); T.put("foot"+s, k2);
      }
      Map<String,double[]> MB = new HashMap<>();
      for (String q : bones.keySet()) { String gr = group(q); String s = q.endsWith(".L") ? "L" : "R"; double[] mm = M.get(gr); if (q.startsWith("toe")) mm = M.get("toes"+s); MB.put(q, mm); }
      for (String s : new String[]{"L","R"}) for (int f = 1; f <= 5; f++) { double[] p = M.get("hand"+s); double sg = s.equals("L") ? -1 : 1;
        boolean soft = like.equals("sahra") || like.equals("nyx") || like.equals("vela"); double[] cu = f == 1 ? new double[]{10, 25, 30} : s.equals("L") ? new double[]{48, 62, 38} : new double[]{38 + f*3, 62, 34}; if (soft) cu = f == 1 ? new double[]{22, 26, 20} : s.equals("L") ? cu : new double[]{20 + f*4, 34, 20};   // relaxed hand
        for (int k = 1; k <= 3; k++) { double[] o = J(v, "finger"+f+"-"+k+"."+s+"____head"), q = ap(p, o); p = mul(about(soft && f == 1 ? rot(new double[]{1,0,0}, Math.toRadians(cu[k-1])) : rot(new double[]{0,0,1}, sg*Math.toRadians(cu[k-1])), q, q), p); MB.put("finger"+f+"-"+k+"."+s, p); } }
      double[][] r = new double[n][];
      for (int k = 0; k < n; k++) { int i = keep.get(k); double[] q = new double[3]; for (var e : w.get(i).entrySet()) { double[] p = ap(MB.getOrDefault(e.getKey(), M.get("head")), v[i]); for (int d = 0; d < 3; d++) q[d] += p[d] * e.getValue(); } r[k] = q; }
      double lo = 1e9, hi = -1e9; for (double[] q : r) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
      double k = c.id.equals("f6") ? lastK : c.height / (hi - lo); lastK = k; double oz = (T.get("thighL")[2]); final double flo = lo;
      java.util.function.Function<double[],double[]> F = q -> new double[]{q[0]*k, (q[1]-flo)*k, (q[2]-oz)*k};
      Map<String,double[]> JO = new LinkedHashMap<>(); double[] th = F.apply(T.get("thighL"));
      JO.put("root", new double[]{0,0,0}); JO.put("hips", new double[]{0, th[1]+.02, 0}); JO.put("spine", F.apply(J(v, "spine05____tail"))); JO.put("chest", F.apply(J(v, "spine03____head"))); JO.put("neck", F.apply(J(v, "neck01____head"))); JO.put("head", F.apply(S.get("head")));
      for (String q : new String[]{"upperArm","foreArm","hand","thigh","shin","foot"}) for (String s : new String[]{"L","R"}) JO.put(q+s, F.apply(T.get(q+s)));
      for (String s : new String[]{"L","R"}) { JO.put("eye"+s, F.apply(ap(M.get("head"), J(v, "eye."+s+"____head")))); for (int f = 1; f <= 5; f++) JO.put("tip"+f+s, F.apply(ap(MB.get("finger"+f+"-3."+s), J(v, "finger"+f+"-3."+s+"____tail")))); JO.put("palm"+s, F.apply(ap(M.get("hand"+s), J(v, "finger3-1."+s+"____head")))); }
      Skin sk = new Skin(); sk.p = new double[n][]; for (int i = 0; i < n; i++) sk.p[i] = F.apply(r[i]); sk.t = new int[raw.size()][]; for (int t = 0; t < sk.t.length; t++) { int[] q = raw.get(t); sk.t[t] = new int[]{map[q[0]], map[q[1]], map[q[2]]}; }
      sk.arm = new double[n]; sk.off = new boolean[n]; for (int i = 0; i < n; i++) { double ar = 0, no = 0; for (var e : w.get(keep.get(i)).entrySet()) { String gr = group(e.getKey()); if (gr.contains("Arm") || gr.startsWith("hand")) ar += e.getValue(); if (gr.startsWith("hand") || gr.equals("head") || gr.startsWith("foot")) no += e.getValue(); } sk.arm[i] = ar; sk.off[i] = no > .5 || kind.get(keep.get(i)) != 1; } sk.ready();
      final int H = hero; cloths.parallelStream().forEach(cl -> { double[][] o = new double[cl.ref.length][]; double[] s = new double[3]; for (int d = 0; d < 3; d++) s[d] = cl.sc[d] == null ? 1 : Math.abs(v[cl.sc[d][0]][d] - v[cl.sc[d][1]][d]) / cl.den[d];
        for (int i = 0; i < o.length; i++) { double[] p = new double[3]; for (int e = 0; e < 3; e++) for (int d = 0; d < 3; d++) p[d] += v[cl.ref[i][e]][d] * cl.w[i][e]; for (int d = 0; d < 3; d++) p[d] += cl.off[i][d] * s[d];
          double[] q = new double[3]; for (var e : cl.bw[i].entrySet()) { double[] t = ap(MB.getOrDefault(e.getKey(), M.get("head")), p); for (int d = 0; d < 3; d++) q[d] += t[d] * e.getValue(); } o[i] = F.apply(q); }
        cl.fit(H, o, sk, n); });
      System.out.println(c.id + " dressed");
    }
    StringBuilder ix = new StringBuilder("{"); Path ij = out.resolve("fit.json"); Map<String,String> old = new TreeMap<>(); if (Files.exists(ij)) for (String l : Files.readAllLines(ij)) { Matcher q = Pattern.compile("^\"([^\"]+)\":(\\{.*\\}),?$").matcher(l.trim()); if (q.find()) old.put(q.group(1), q.group(2)); }
    for (Cloth cl : cloths) old.put(cl.id, cl.write(out, n)); StringBuilder jo = new StringBuilder("{\n"); int left = old.size(); for (var e : old.entrySet()) jo.append("\"").append(e.getKey()).append("\":").append(e.getValue()).append(--left > 0 ? ",\n" : "\n"); Files.writeString(ij, jo.append("}\n").toString());
  }
  static Path packs;

  /** The finished body: points, normals, and a grid to find what is near. */
  static class Skin { double[][] p, nn; int[][] t; double[] arm; boolean[] off; Map<Long,List<Integer>> grid = new HashMap<>(); List<Set<Integer>> nb = new ArrayList<>(); static final double C = .05;
    static long key(int x, int y, int z) { return ((long) (x + 500) << 40) | ((long) (y + 500) << 20) | (z + 500); }
    void ready() { nn = normals(p, t); for (int i = 0; i < p.length; i++) { nb.add(new HashSet<>()); if (!off[i]) grid.computeIfAbsent(key((int) Math.floor(p[i][0]/C), (int) Math.floor(p[i][1]/C), (int) Math.floor(p[i][2]/C)), k -> new ArrayList<>()).add(i); } for (int[] q : t) for (int i = 0; i < 3; i++) { nb.get(q[i]).add(q[(i+1)%3]); nb.get(q[(i+1)%3]).add(q[i]); } }
    int near(double[] g, double ar, int R) { int bx = (int) Math.floor(g[0]/C), by = (int) Math.floor(g[1]/C), bz = (int) Math.floor(g[2]/C), b = -1; double m = 1e9; for (int x = -R; x <= R; x++) for (int y = -R; y <= R; y++) for (int z = -R; z <= R; z++) { List<Integer> l = grid.get(key(bx+x, by+y, bz+z)); if (l != null) for (int i : l) { if (Math.abs(arm[i] - ar) > .6) continue; double d = dist(p[i], g); if (d < m) { m = d; b = i; } } } return b; }
  }
  static double[][] normals(double[][] p, int[][] t) { double[][] n = new double[p.length][3]; for (int[] q : t) { double[] a = p[q[0]], b = p[q[1]], c = p[q[2]], u = {b[0]-a[0], b[1]-a[1], b[2]-a[2]}, v = {c[0]-a[0], c[1]-a[1], c[2]-a[2]}, x = {u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]}; for (int i : q) for (int d = 0; d < 3; d++) n[i][d] += x[d]; } for (double[] q : n) { double l = Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]) + 1e-12; for (int d = 0; d < 3; d++) q[d] /= l; } return n; }

  /** One garment. Line of dress.txt: id  folder/name  key=value...   gap (cm from the skin), len (share of the length kept below the hip), hem (>1: a cropped top reaches lower), bridge=0 (cloth may sink between the breasts), sub (finer mesh), tex (picture), px (its size), y0/y1 (cut below/above, share of the height), sheer=1 */
  static class Cloth {
    String id, name, author = "?", lic = "?"; Map<String,String> o = new HashMap<>(); int[][] ref, t, uvt; double[][] w, off, uv; int[][] sc = new int[3][]; double[] den = new double[3]; Map<String,Double>[] bw; Path dir, tex; double[][][] pos = new double[4][][]; BitSet[] hide = new BitSet[4]; int[] src; java.awt.image.BufferedImage img;
    double opt(String k, double d) { return o.containsKey(k) ? Double.parseDouble(o.get(k)) : d; }
    @SuppressWarnings("unchecked") Cloth(String[] f) throws IOException {
      id = f[0]; name = f[1].substring(f[1].indexOf('/') + 1); for (int i = 2; i < f.length; i++) { String[] q = f[i].split("=", 2); o.put(q[0], q[1]); } dir = packs.resolve(f[1].substring(0, f[1].indexOf('/'))).resolve("clothes").resolve(name); Path m; try (var s = Files.list(dir)) { m = s.filter(p -> p.toString().endsWith(".mhclo")).findFirst().get(); }
      String obj = "", mat = ""; boolean in = false; List<int[]> R = new ArrayList<>(); List<double[]> W = new ArrayList<>(), O = new ArrayList<>();
      for (String l : Files.readAllLines(m, java.nio.charset.StandardCharsets.ISO_8859_1)) { l = l.trim(); String[] p = l.split("\\s+"); if (l.startsWith("#")) { if (p.length > 2 && p[1].startsWith("author")) author = l.replaceFirst("#\\s*author:?\\s*", ""); if (p.length > 2 && p[1].startsWith("license")) lic = l.replaceFirst("#\\s*license:?\\s*", ""); continue; } if (l.isEmpty()) continue;
        if (p[0].equals("obj_file")) obj = l.substring(9).trim(); else if (p[0].equals("material")) mat = l.substring(9).trim(); else if (p[0].matches("[xyz]_scale")) { int d = p[0].charAt(0) - 'x'; sc[d] = new int[]{Integer.parseInt(p[1]), Integer.parseInt(p[2])}; den[d] = Double.parseDouble(p[3]); }
        else if (p[0].equals("verts")) in = true; else if (in) { if (!p[0].matches("\\d+")) { in = false; continue; } if (p.length == 1) { int i = Integer.parseInt(p[0]); R.add(new int[]{i, i, i}); W.add(new double[]{1, 0, 0}); O.add(new double[3]); } else { R.add(new int[]{Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])}); W.add(new double[]{Double.parseDouble(p[3]), Double.parseDouble(p[4]), Double.parseDouble(p[5])}); O.add(p.length > 8 ? new double[]{Double.parseDouble(p[6]), Double.parseDouble(p[7]), Double.parseDouble(p[8])} : new double[3]); } } }
      ref = R.toArray(new int[0][]); w = W.toArray(new double[0][]); off = O.toArray(new double[0][]);
      List<double[]> U = new ArrayList<>(); List<int[]> T = new ArrayList<>(), TU = new ArrayList<>(); for (String l : Files.readAllLines(dir.resolve(obj), java.nio.charset.StandardCharsets.ISO_8859_1)) { String[] p = l.trim().split("\\s+"); if (p[0].equals("vt")) U.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2])}); else if (p[0].equals("f")) for (int i = 2; i + 1 < p.length; i++) { int[] q = new int[3], u = new int[3]; int c = 0; for (int j : new int[]{1, i, i + 1}) { String[] e = p[j].split("/"); q[c] = Integer.parseInt(e[0]) - 1; u[c++] = e.length > 1 && !e[1].isEmpty() ? Integer.parseInt(e[1]) - 1 : 0; } T.add(q); TU.add(u); } }
      if (U.isEmpty()) U.add(new double[2]); t = T.toArray(new int[0][]); uvt = TU.toArray(new int[0][]); uv = U.toArray(new double[0][]);
      if (o.containsKey("tex")) tex = dir.resolve(o.get("tex").replace("~", " ")); else if (!mat.isEmpty()) { Path mp = dir.resolve(mat); if (Files.exists(mp)) for (String l : Files.readAllLines(mp, java.nio.charset.StandardCharsets.ISO_8859_1)) if (l.trim().startsWith("diffuseTexture")) tex = dir.resolve(l.trim().substring(14).trim()); }
      if (tex != null && Files.exists(tex) && !"none".equals(o.get("tex"))) img = javax.imageio.ImageIO.read(tex.toFile()); else img = null;
      bw = new Map[ref.length]; for (int i = 0; i < ref.length; i++) { bw[i] = new HashMap<>(); double s = 0; for (int e = 0; e < 3; e++) { double k = Math.max(0, w[i][e]); for (var q : Dress.w.get(ref[i][e]).entrySet()) { bw[i].merge(q.getKey(), k * q.getValue(), Double::sum); s += k * q.getValue(); } } if (s <= 0) bw[i].put("root", 1.0); else { final double z = s; bw[i].replaceAll((k, q) -> q / z); } }
    }
    double alpha(double u, double v) { if (img == null || !img.getColorModel().hasAlpha()) return 1; int W = img.getWidth(), Hh = img.getHeight(); int x = Math.floorMod((int) (u * W), W), y = Math.floorMod((int) ((1 - v) * Hh), Hh); return (img.getRGB(x, y) >>> 24) / 255.0; }
    /** Every triangle becomes four. */
    synchronized void split(double[][] p) { if (!o.containsKey("sub") || o.containsKey("#cut")) return; o.put("#cut", "1"); Map<Long,Integer> e = new HashMap<>(), eu = new HashMap<>(); List<int[]> T = new ArrayList<>(), TU = new ArrayList<>(); List<double[]> U = new ArrayList<>(Arrays.asList(uv)); int nv = ref.length; List<int[]> pairs = new ArrayList<>();
      for (int f = 0; f < t.length; f++) { int[] q = t[f], u = uvt[f], m = new int[3], mu = new int[3]; for (int i = 0; i < 3; i++) { int x = Math.min(q[i], q[(i+1)%3]), y = Math.max(q[i], q[(i+1)%3]); m[i] = e.computeIfAbsent((long) x << 32 | y, k -> { pairs.add(new int[]{x, y}); return nv + pairs.size() - 1; }); int a = Math.min(u[i], u[(i+1)%3]), b = Math.max(u[i], u[(i+1)%3]); mu[i] = eu.computeIfAbsent((long) a << 32 | b, k -> { double[] A = U.get(a), B = U.get(b); U.add(new double[]{(A[0]+B[0])/2, (A[1]+B[1])/2}); return U.size() - 1; }); }
        for (int[] z : new int[][]{{0, 3, 5}, {3, 1, 4}, {5, 4, 2}, {3, 4, 5}}) { int[] k = new int[3], ku = new int[3]; for (int i = 0; i < 3; i++) { k[i] = z[i] < 3 ? q[z[i]] : m[z[i]-3]; ku[i] = z[i] < 3 ? u[z[i]] : mu[z[i]-3]; } T.add(k); TU.add(ku); } }
      mids = pairs; t = T.toArray(new int[0][]); uvt = TU.toArray(new int[0][]); uv = U.toArray(new double[0][]); }
    List<int[]> mids = null;
    void fit(int hero, double[][] p, Skin sk, int n) {
      split(p); int nv0 = p.length; if (mids != null) { p = Arrays.copyOf(p, nv0 + mids.size()); if (bw.length < p.length) { bw = Arrays.copyOf(bw, p.length); } for (int i = 0; i < mids.size(); i++) { int[] m = mids.get(i); double[] A = p[m[0]], B = p[m[1]]; p[nv0+i] = new double[]{(A[0]+B[0])/2, (A[1]+B[1])/2, (A[2]+B[2])/2}; if (bw[nv0+i] == null) { Map<String,Double> q = new HashMap<>(); bw[m[0]].forEach((k, x) -> q.merge(k, x / 2, Double::sum)); bw[m[1]].forEach((k, x) -> q.merge(k, x / 2, Double::sum)); bw[nv0+i] = q; } } }
      int nv = p.length; List<Set<Integer>> nb = new ArrayList<>(); for (int i = 0; i < nv; i++) nb.add(new HashSet<>()); Map<Long,Integer> ed = new HashMap<>(); for (int[] q : t) for (int i = 0; i < 3; i++) { int x = q[i], y = q[(i+1)%3]; nb.get(x).add(y); nb.get(y).add(x); ed.merge((long) Math.min(x, y) << 32 | Math.max(x, y), 1, Integer::sum); } boolean[] rim = new boolean[nv]; ed.forEach((k, c) -> { if (c == 1) { rim[(int) (k >> 32)] = true; rim[(int) (long) k] = true; } });
      double[] ar = new double[nv]; for (int i = 0; i < nv; i++) for (var e : bw[i].entrySet()) { String g = group(e.getKey()); if (g.contains("Arm") || g.startsWith("hand")) ar[i] += e.getValue(); }
      if (mids != null) for (int it = 0; it < 2; it++) { double[][] q = new double[nv][]; for (int i = 0; i < nv; i++) { q[i] = p[i]; if (rim[i] || nb.get(i).isEmpty()) continue; double[] s = new double[3]; for (int j : nb.get(i)) for (int d = 0; d < 3; d++) s[d] += p[j][d] / nb.get(i).size(); for (int d = 0; d < 3; d++) s[d] = p[i][d] * .55 + s[d] * .45; q[i] = s; } p = q; }
      if (o.containsKey("len")) { double L = opt("len", 1), Y = 1.17; p = p.clone(); for (int i = 0; i < nv; i++) if (p[i][1] < Y) p[i] = new double[]{p[i][0], Y + (p[i][1] - Y) * L, p[i][2]}; }
      if (o.containsKey("hem")) { double L = opt("hem", 1), Y = 1.62; p = p.clone(); for (int i = 0; i < nv; i++) if (p[i][1] < Y && ar[i] < .5) p[i] = new double[]{p[i][0], Y + (p[i][1] - Y) * L, p[i][2]}; }
      double gap = opt("gap", .7) / 100; int[] nr = new int[nv];
      for (int it = 0; it < 14; it++) { double[][] mv = new double[nv][3]; for (int i = 0; i < nv; i++) { int b = nr[i] = sk.near(p[i], ar[i], 1); if (b < 0) continue; double[] bn = sk.nn[b], bp = sk.p[b]; double d = 0; for (int c = 0; c < 3; c++) d += (p[i][c] - bp[c]) * bn[c]; if (d < gap && d > -.09) for (int c = 0; c < 3; c++) mv[i][c] = bn[c] * (gap - d); }
        if (it > 3) rays(p, sk, mv, gap * .8, null, .02); int sm = it < 10 ? 3 : 1; for (int s = 0; s < sm; s++) { double[][] q = new double[nv][3]; for (int i = 0; i < nv; i++) { int c = nb.get(i).size(); if (c == 0) { q[i] = mv[i]; continue; } double[] z = new double[3]; for (int j : nb.get(i)) for (int d = 0; d < 3; d++) z[d] += mv[j][d] / c; double A = len(z), B = len(mv[i]); for (int d = 0; d < 3; d++) q[i][d] = A > B ? z[d] * .8 + mv[i][d] * .2 : mv[i][d] * .8 + z[d] * .2; } mv = q; }
        if (it == 11 && opt("bridge", 1) > 0) for (int s = 0; s < 160; s++) for (int i = 0; i < nv; i++) if (Math.abs(p[i][0]) < .13 && p[i][2] > .02 && p[i][1] > 1.42 && p[i][1] < 1.8 && ar[i] < .3 && nb.get(i).size() > 3) { double z = 0; for (int j : nb.get(i)) z += p[j][2] / nb.get(i).size(); if (z > p[i][2]) p[i] = new double[]{p[i][0], p[i][1], z}; }   // taut across the middle of the chest
        double k = it < 12 ? .7 : 1; for (int i = 0; i < nv; i++) for (int d = 0; d < 3; d++) p[i][d] += mv[i][d] * k; }
      pos[hero] = p; if (hero == 0) { src = new int[nv]; for (int i = 0; i < nv; i++) { int b = -1; for (int R = 1; R < 9 && b < 0; R++) b = sk.near(p[i], ar[i], R); src[i] = Math.max(0, b); } }
      BitSet h = new BitSet(n); if (opt("sheer", 0) == 0) { rays(p, sk, null, 0, h, opt("under", 3.5) / 100); for (int e = 0; e < 1; e++) { BitSet q = (BitSet) h.clone(); for (int i = h.nextSetBit(0); i >= 0; i = h.nextSetBit(i + 1)) for (int j : sk.nb.get(i)) if (!h.get(j)) { q.clear(i); break; } h = q; } } hide[hero] = h;
    }
    static double len(double[] v) { return Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]); }
    /** From every skin point straight out: where the cloth is too close, move it (mv); where there is cloth above, note it (h). */
    void rays(double[][] p, Skin sk, double[][] mv, double gap, BitSet h, double far) {
      double back = mv == null ? .004 : .03; for (int f = 0; f < t.length; f++) { double[] A = p[t[f][0]], B = p[t[f][1]], C = p[t[f][2]]; double pad = Math.max(far, back) + .002; int[] lo = new int[3], hi = new int[3]; boolean bad = false; for (int d = 0; d < 3; d++) { lo[d] = (int) Math.floor((Math.min(A[d], Math.min(B[d], C[d])) - pad) / Skin.C); hi[d] = (int) Math.floor((Math.max(A[d], Math.max(B[d], C[d])) + pad) / Skin.C); if (hi[d] - lo[d] > 14) bad = true; } if (bad) continue;
        double[] e1 = {B[0]-A[0], B[1]-A[1], B[2]-A[2]}, e2 = {C[0]-A[0], C[1]-A[1], C[2]-A[2]};
        for (int x = lo[0]; x <= hi[0]; x++) for (int y = lo[1]; y <= hi[1]; y++) for (int z = lo[2]; z <= hi[2]; z++) { List<Integer> l = sk.grid.get(Skin.key(x, y, z)); if (l == null) continue; for (int b : l) { if (h != null && h.get(b)) continue; double[] D = sk.nn[b], O = sk.p[b], P = {D[1]*e2[2]-D[2]*e2[1], D[2]*e2[0]-D[0]*e2[2], D[0]*e2[1]-D[1]*e2[0]}; double det = e1[0]*P[0]+e1[1]*P[1]+e1[2]*P[2]; if (Math.abs(det) < 1e-12) continue; double[] T = {O[0]-A[0], O[1]-A[1], O[2]-A[2]}; double u = (T[0]*P[0]+T[1]*P[1]+T[2]*P[2]) / det; if (u < 0 || u > 1) continue; double[] Q = {T[1]*e1[2]-T[2]*e1[1], T[2]*e1[0]-T[0]*e1[2], T[0]*e1[1]-T[1]*e1[0]}; double v = (D[0]*Q[0]+D[1]*Q[1]+D[2]*Q[2]) / det; if (v < 0 || u + v > 1) continue; double s = (e2[0]*Q[0]+e2[1]*Q[1]+e2[2]*Q[2]) / det; if (s < -back || s > far) continue;
          if (h != null) { double[] a = uv[uvt[f][0]], bb = uv[uvt[f][1]], c = uv[uvt[f][2]]; if (alpha(a[0]*(1-u-v)+bb[0]*u+c[0]*v, a[1]*(1-u-v)+bb[1]*u+c[1]*v) > .5) h.set(b); } else if (s < gap && Math.abs(armOf(f) - sk.arm[b]) < .6) for (int i : t[f]) if ((gap - s) > len(mv[i])) for (int d = 0; d < 3; d++) mv[i][d] = D[d] * (gap - s); } } } }
    double[] arc; double armOf(int f) { if (arc == null) { double[] q = new double[t.length]; for (int i = 0; i < q.length; i++) for (var e : bw[t[i][0]].entrySet()) { String g = group(e.getKey()); if (g.contains("Arm") || g.startsWith("hand")) q[i] += e.getValue(); } arc = q; } return arc[f]; }
    String write(Path out, int n) throws IOException {
      int nv = pos[0].length; double y0 = opt("y0", -9), y1 = opt("y1", 9); List<Integer> F = new ArrayList<>(); for (int f = 0; f < t.length; f++) { double y = (pos[0][t[f][0]][1] + pos[0][t[f][1]][1] + pos[0][t[f][2]][1]) / 3; if (y > y0 && y < y1) F.add(f); }
      List<int[]> vs = new ArrayList<>(); Map<Long,Integer> seen = new HashMap<>(); int[] ix = new int[F.size() * 3]; int c = 0; for (int f : F) for (int i = 0; i < 3; i++) { int a = t[f][i], u = uvt[f][i]; ix[c++] = seen.computeIfAbsent((long) a << 32 | u, k -> { vs.add(new int[]{a, u}); return vs.size() - 1; }); } int m = vs.size(); if (m > 65535) throw new RuntimeException(id + " too fine");
      double[][] W = new double[nv][BONES.length]; for (int i = 0; i < nv; i++) for (var e : bw[i].entrySet()) W[i][bi(group(e.getKey()))] += e.getValue(); int soft = (int) opt("soft", 6); List<Set<Integer>> nb = new ArrayList<>(); for (int i = 0; i < nv; i++) nb.add(new HashSet<>()); for (int[] q : t) for (int i = 0; i < 3; i++) { nb.get(q[i]).add(q[(i+1)%3]); nb.get(q[(i+1)%3]).add(q[i]); }
      for (int it = 0; it < soft; it++) { double[][] q = new double[nv][]; for (int i = 0; i < nv; i++) { q[i] = W[i].clone(); int k = nb.get(i).size(); if (k > 0) for (int b = 0; b < q[i].length; b++) { double s = 0; for (int j : nb.get(i)) s += W[j][b]; q[i][b] = (W[i][b] + s / k) / 2; } } W = q; }
      int hb = (n + 7) / 8; ByteBuffer b = ByteBuffer.allocate(8 + m * (24 + 8 + 4 + 2) + 4 * hb + ix.length * 2 + 8).order(ByteOrder.LITTLE_ENDIAN); b.putInt(m); b.putInt(ix.length / 3); for (int h = 0; h < 4; h++) for (int[] q : vs) for (int d = 0; d < 3; d++) b.putShort((short) Math.round(pos[h][q[0]][d] * 32000 / 2.6));
      for (int[] q : vs) for (int d = 0; d < 2; d++) b.putShort((short) Math.max(-32000, Math.min(32000, Math.round(uv[q[1]][d] * 4096)))); for (int[] q : vs) b.putShort((short) src[q[0]]); for (int i : ix) b.putShort((short) i);
      byte[] SI = new byte[m*4], SW = new byte[m*4]; for (int k = 0; k < m; k++) { double[] q = W[vs.get(k)[0]]; Integer[] or = new Integer[q.length]; for (int i = 0; i < or.length; i++) or[i] = i; Arrays.sort(or, (x, y) -> Double.compare(q[y], q[x])); double s = 0; for (int i = 0; i < 4; i++) s += q[or[i]]; int rest = 255; for (int i = 3; i >= 1; i--) { int z = (int) Math.round(q[or[i]] / s * 255); SW[k*4+i] = (byte) z; SI[k*4+i] = (byte) (int) or[i]; rest -= z; } SW[k*4] = (byte) rest; SI[k*4] = (byte) (int) or[0]; } b.put(SI); b.put(SW);
      for (int h = 0; h < 4; h++) { byte[] z = Arrays.copyOf(hide[h].toByteArray(), hb); b.put(z); } byte[] all = Arrays.copyOf(b.array(), b.position()); pack(out.resolve(id + ".bin"), all);
      double[] av = {.5, .5, .5}; String tx = ""; if (img != null) { double A = 0; av = new double[3]; boolean holes = false; int IW = img.getWidth(), IH = img.getHeight(); for (int f : F) { double[] p = uv[uvt[f][0]], q = uv[uvt[f][1]], r = uv[uvt[f][2]]; double ar = Math.abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])); for (int s = 0; s < 12; s++) { double u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } double X = p[0]+(q[0]-p[0])*u+(r[0]-p[0])*v, Y = p[1]+(q[1]-p[1])*u+(r[1]-p[1])*v; int rgb = img.getRGB(Math.floorMod((int) (X * IW), IW), Math.floorMod((int) ((1 - Y) * IH), IH)); double al = img.getColorModel().hasAlpha() ? (rgb >>> 24) / 255.0 : 1; if (al < .5) { holes = true; continue; } A += ar; for (int d = 0; d < 3; d++) av[d] += ar * Math.pow((rgb >> (16 - 8 * d) & 255) / 255.0, 2.2); } } for (int d = 0; d < 3; d++) av[d] = Math.pow(av[d] / Math.max(1e-9, A), 1 / 2.2);
        int px = (int) opt("px", 512); if (holes) { save(scaled(true, px), out.resolve(id + "_a.jpg"), .7f); } save(scaled(false, px), out.resolve(id + ".jpg"), .8f); tx = ",\"tex\":1" + (holes ? ",\"holes\":1" : ""); }
      String r = String.format(Locale.US, "{\"v\":%d,\"t\":%d,\"avg\":[%.3f,%.3f,%.3f]%s,\"name\":\"%s\",\"by\":\"%s\",\"lic\":\"%s\"}", m, ix.length / 3, av[0], av[1], av[2], tx, name, author.replace("\"", ""), lic.replace("\"", "")); System.out.println(id + " " + all.length / 1024 + " KB hidden " + hide[0].cardinality() + " " + r); return r;
    }
    /** The picture in the size the game uses; holes are filled with the colour around them, so no pale seam shows. */
    java.awt.image.BufferedImage scaled(boolean al, int px) { int W = img.getWidth(), Hh = img.getHeight(); double[] s = new double[4]; int[] a = img.getRGB(0, 0, W, Hh, null, 0, W); boolean ha = img.getColorModel().hasAlpha(); double[] m = new double[4]; for (int c : a) { double k = ha ? (c >>> 24) / 255.0 : 1; m[3] += k; for (int d = 0; d < 3; d++) m[d] += (c >> (16 - 8*d) & 255) * k; } java.awt.image.BufferedImage o = new java.awt.image.BufferedImage(px, px, java.awt.image.BufferedImage.TYPE_INT_RGB);
      for (int y = 0; y < px; y++) for (int x = 0; x < px; x++) { int x0 = x * W / px, x1 = Math.max(x0 + 1, (x + 1) * W / px), v0 = y * Hh / px, v1 = Math.max(v0 + 1, (y + 1) * Hh / px); Arrays.fill(s, 0); int k = 0; for (int v = v0; v < v1; v++) for (int u = x0; u < x1; u++) { int c = a[v * W + u]; double q = ha ? (c >>> 24) / 255.0 : 1; s[3] += q; k++; for (int d = 0; d < 3; d++) s[d] += (c >> (16 - 8*d) & 255) * q; } int rgb = 0; for (int d = 0; d < 3; d++) { double z = al ? 255 * s[3] / k : s[3] > .02 ? s[d] / s[3] : m[d] / Math.max(1, m[3]); rgb = rgb << 8 | (int) Math.round(Math.min(255, z)); } o.setRGB(x, y, rgb); } return o; }
    static void save(java.awt.image.BufferedImage m, Path p, float q) throws IOException { var wr = javax.imageio.ImageIO.getImageWritersByFormatName("jpg").next(); var a = wr.getDefaultWriteParam(); a.setCompressionMode(javax.imageio.ImageWriteParam.MODE_EXPLICIT); a.setCompressionQuality(q); Files.deleteIfExists(p); try (var o = javax.imageio.ImageIO.createImageOutputStream(p.toFile())) { wr.setOutput(o); wr.write(null, new javax.imageio.IIOImage(m, null, null), a); } }
  }
}
