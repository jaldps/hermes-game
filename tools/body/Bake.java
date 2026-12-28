// Bakes the MakeHuman CC0 base mesh + shape targets into the compact bodies the archer game loads.
// Usage: java tools/body/Bake.java <dir with base.obj, default.mhskel, default_weights.mhw, targets/> web/games/archer/characters/bodies
//        java tools/body/Bake.java <same dir> web/games/downhill/riders riders   (slider steps for the Ridgeline riders)
import java.io.*; import java.nio.*; import java.nio.file.*; import java.util.*; import java.util.regex.*;

public class Bake {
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
  // the men: an average young man (MakeHuman's own averages, nothing sculpted) and steps towards a trained one; hN = the same man with another face
  static final String[] MEN = {
    "macrodetails/caucasian-male-young 1 head/head-oval .5 chin/chin-width-decr .2 nose/nose-hump-incr .2 #eye-bag-decr .3 ",
    "macrodetails/african-male-young 1 head/head-oval .3 chin/chin-prominent-incr .2 #eye-bag-decr .4 ",
    "macrodetails/asian-male-young 1 head/head-oval .3 @cheek-volume-decr .3 #eye-bag-decr .4 ",
    "macrodetails/caucasian-male-young .55 macrodetails/african-male-young .45 head/head-rectangular .4 chin/chin-triangle .2 nose/nose-scale-horiz-decr .3 #eye-bag-decr .4 ",
    "macrodetails/caucasian-male-young .6 macrodetails/asian-male-young .4 head/head-square .3 chin/chin-prominent-incr .4 nose/nose-hump-incr .4 nose/nose-scale-vert-incr .3 ",
    "macrodetails/caucasian-male-young 1 head/head-rectangular .5 head/head-age-incr .35 nose/nose-scale-vert-incr .4 nose/nose-point-down .3 chin/chin-width-incr .3 @cheek-bones-incr .4 ",
  };
  static String rf(double bust, double cup, double waist, double hips, double glutes, double thighs) { return RF + "measure/measure-bust-circ-incr " + bust + " breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness " + cup + " measure/measure-waist-circ-decr " + waist + " measure/measure-hips-circ-incr " + hips + " buttocks/buttocks-volume-incr " + glutes + " measure/measure-thigh-circ-incr " + thighs; }
  static String rm(int face, double mus, double sho, double arm, double waist, double leg) { return MEN[face] + "macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions .5 "
    + "macrodetails/universal-male-young-averagemuscle-averageweight " + (1 - .7 * mus) + " macrodetails/universal-male-young-maxmuscle-averageweight " + .7 * mus + " torso/torso-vshape-incr " + .3 * sho + " measure/measure-shoulder-dist-incr " + sho
    + " measure/measure-upperarm-circ-incr " + arm + " measure/measure-neck-circ-incr " + .5 * arm + " measure/measure-waist-circ-decr " + waist + " measure/measure-thigh-circ-incr " + leg + " measure/measure-calf-circ-incr " + .8 * leg; }
  static Ch f(String id, double heel, String t) { return new Ch(id, true, 2.2, 1.07, 1.1, heel, t); }
  static Ch m(String id, String t) { return new Ch(id, false, 2.2, 1, 1, 0, t); }
  static final Ch[] RIDERS = {
    f("f0", 30, rf(0, .2, .3, .2, .15, 0)), f("f1", 30, rf(1.1, 2.25, .3, .2, .15, 0)), f("f2", 30, rf(1.1, 2.25, 1.5, .2, .15, 0)), f("f3", 30, rf(1.1, 2.25, 1.5, 2.25, .15, 0)),
    f("f4", 30, rf(1.1, 2.25, 1.5, 2.25, 1.4, 0)), f("f5", 30, rf(1.1, 2.25, 1.5, 2.25, 1.4, 1.05)), f("f6", 0, rf(1.1, 2.25, 1.5, 2.25, 1.4, 1.05)),   // f6 = f5 on flat feet, for sports shoes
    m("m0", rm(0, 0, 0, 0, 0, 0)), m("m1", rm(0, 1, 0, 0, 0, 0)), m("m2", rm(0, 1, 1, 0, 0, 0)), m("m3", rm(0, 1, 1, 1, 0, 0)), m("m4", rm(0, 1, 1, 1, 1, 0)), m("m5", rm(0, 1, 1, 1, 1, 1)),
    m("h1", rm(1, 0, 0, 0, 0, 0)), m("h2", rm(2, 0, 0, 0, 0, 0)), m("h3", rm(3, 0, 0, 0, 0, 0)), m("h4", rm(4, 0, 0, 0, 0, 0)), m("h5", rm(5, 0, 0, 0, 0, 0)),
  };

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
    src = Path.of(a[0]); Path out = Path.of(a[1]);
    List<double[]> vs = new ArrayList<>(); String g = ""; Map<Integer,Integer> kind = new HashMap<>(); List<int[]> raw = new ArrayList<>();
    for (String l : Files.readAllLines(src.resolve("base.obj"))) {
      if (l.startsWith("v ")) { String[] p = l.trim().split("\\s+"); vs.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3])}); }
      else if (l.startsWith("g ")) g = l.substring(2).trim();
      else if (l.startsWith("f ")) {
        int k = g.equals("body") ? 1 : g.equals("helper-l-eye") || g.equals("helper-r-eye") ? 2 : g.contains("eyelashes") ? 3 : 0; if (k == 0) continue;
        String[] p = l.trim().split("\\s+"); int[] f = new int[p.length-1]; for (int i = 1; i < p.length; i++) { f[i-1] = Integer.parseInt(p[i].split("/")[0]) - 1; kind.put(f[i-1], k); }
        raw.add(new int[]{f[0], f[1], f[2]}); if (f.length > 3) raw.add(new int[]{f[0], f[2], f[3]});
      }
    }
    base = vs.toArray(new double[0][]);
    String sk = Files.readString(src.resolve("default.mhskel")).replaceAll("\\s", "");
    Matcher m = Pattern.compile("\"([^\"]+)\":\\[([0-9,]+)\\]").matcher(sk); while (m.find()) joints.put(m.group(1), Arrays.stream(m.group(2).split(",")).mapToInt(Integer::parseInt).toArray());
    m = Pattern.compile("\"([^\"]+)\":\\{\"head\":\"([^\"]+)\",\"parent\":(null|\"[^\"]*\").*?\"tail\":\"([^\"]+)\"").matcher(sk); while (m.find()) bones.put(m.group(1), new String[]{m.group(2), m.group(3).replace("\"", ""), m.group(4)});
    for (int i = 0; i < base.length; i++) w.add(new HashMap<>());
    String ws = Files.readString(src.resolve("default_weights.mhw")).replaceAll("\\s", ""); ws = ws.substring(ws.indexOf("\"weights\":{") + 11);
    for (int p0 = 0, s0; (s0 = ws.indexOf("\":[[", p0)) >= 0; ) { int e0 = ws.indexOf("]]", s0); String bn = ws.substring(ws.lastIndexOf("\"", s0 - 1) + 1, s0), body = ws.substring(s0 + 3, e0 + 1); p0 = e0;
      Matcher q = Pattern.compile("\\[(\\d+),([0-9.eE+-]+)\\]").matcher(body); while (q.find()) w.get(Integer.parseInt(q.group(1))).merge(bn, Double.parseDouble(q.group(2)), Double::sum); }
    // compact vertex set
    int[] map = new int[base.length]; Arrays.fill(map, -1); List<Integer> keep = new ArrayList<>();
    for (int i = 0; i < base.length; i++) if (kind.containsKey(i)) { map[i] = keep.size(); keep.add(i); }
    int n = keep.size(); if (n > 65535) throw new RuntimeException("too many verts");
    for (int i : keep) { Map<String,Double> q = w.get(i); if (kind.get(i) != 1 || q.isEmpty()) { q.clear(); q.put("head", 1.0); } double s = q.values().stream().mapToDouble(d -> d).sum(); q.replaceAll((k2, v2) -> v2 / s); }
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
    for (Ch c : riders ? RIDERS : CHARS) { final String like = !riders ? c.id : !c.f ? "brock" : c.id.equals("f0") ? "sahra" : "vela";
      double[][] v = new double[base.length][]; for (int i = 0; i < v.length; i++) v[i] = base[i].clone();
      String[] tk = c.t.trim().split("\\s+");
      for (int i = 0; i < tk.length; i += 2) { double k = Double.parseDouble(tk[i+1]); String t = tk[i];
        if (t.startsWith("@") || t.startsWith("#")) { String d = t.startsWith("@") ? "cheek/" : "eyes/"; target(v, d + "l-" + t.substring(1), k); target(v, d + "r-" + t.substring(1), k); } else target(v, t, k); }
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
        boolean soft = riders || like.equals("sahra") || like.equals("nyx") || like.equals("vela"); double[] cu = f == 1 ? new double[]{10, 25, 30} : s.equals("L") ? new double[]{48, 62, 38} : new double[]{38 + f*3, 62, 34}; if (soft) cu = f == 1 ? new double[]{22, 26, 20} : s.equals("L") ? cu : new double[]{20 + f*4, 34, 20};   // relaxed hand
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
      if (a.length > 3 && (c.id.equals("f0") || c.id.equals("m0"))) { StringBuilder h = new StringBuilder(v.length + "\n"); for (double[] p : v) { double[] q = F.apply(ap(M.get("head"), p)); h.append(String.format(Locale.US, "%.5f %.5f %.5f\n", q[0], q[1], q[2])); } Files.writeString(Path.of(a[3]), h.toString(), StandardOpenOption.CREATE, c.id.equals("f0") ? StandardOpenOption.TRUNCATE_EXISTING : StandardOpenOption.APPEND); }   // the whole mesh as the head sees it: Look.java fits the hair on it
      double q15 = 32000 / 2.6; ByteBuffer pb = ByteBuffer.allocate(n*6).order(ByteOrder.LITTLE_ENDIAN);
      for (double[] q : r) { double[] p = F.apply(q); for (double d : p) pb.putShort((short) Math.round(d * q15)); }
      js.append(first ? "" : ",").append("\"").append(c.id).append("\":{\"off\":").append(bin.size()).append(",\"heel\":").append(c.heel).append(",\"J\":{"); first = false;
      bin.write(pb.array()); if (bin.size() % 4 != 0) { bin.write(0); bin.write(0); }
      boolean f2 = true; for (var e : JO.entrySet()) { js.append(f2 ? "" : ",").append(String.format(Locale.US, "\"%s\":[%.4f,%.4f,%.4f]", e.getKey(), e.getValue()[0], e.getValue()[1], e.getValue()[2])); f2 = false; }
      js.append("}}"); System.out.println(c.id + " " + JO.get("hips")[1] + " shoulder " + Arrays.toString(JO.get("upperArmL")) + " head " + Arrays.toString(JO.get("head")));
    }
    js.append("}}"); Files.write(out.resolve(riders ? "riders.bin" : "bodies.bin"), bin.toByteArray()); Files.writeString(out.resolve(riders ? "riders.json" : "bodies.json"), js.toString());
    System.out.println("verts " + n + " tris " + raw.size() + " bytes " + bin.size());
  }
}
