// The realistic women of Fashion Life: one natural adult body, a step for every slider, the faces, and hair, brows and lashes that follow them.
// Same mesh, vertex order, shaping and pose as Bake.java, so every garment made by Dress.java fits. Shapes: MakeHuman targets (CC0).
// Usage: java -Xmx2g tools/body/Real.java <mh dir> <unpacked asset packs> tools/body/real.txt web/games/fashionlife/real
import java.io.*; import java.nio.*; import java.nio.file.*; import java.util.*; import java.util.regex.*;

public class Real {
  static void pack(java.nio.file.Path p, byte[] b) throws java.io.IOException { try (var o = new java.util.zip.GZIPOutputStream(java.nio.file.Files.newOutputStream(p)) {{ def.setLevel(9); }}) { o.write(b); } }   // unpack.js reads them
  static final String[] BONES = {"root","hips","spine","chest","neck","head","upperArmL","foreArmL","handL","upperArmR","foreArmR","handR","thighL","shinL","footL","thighR","shinR","footR"};
  static int bi(String n) { return Arrays.asList(BONES).indexOf(n); }
  static Path src; static double[][] base; static List<int[]> tris = new ArrayList<>(); static int[] kindOf;
  static Map<String,int[]> joints = new HashMap<>(); static Map<String,String[]> bones = new LinkedHashMap<>();
  static List<Map<String,Double>> w = new ArrayList<>();

  record Ch(String id, boolean f, double height, double legK, double headK, double heel, String t) {}
  static final String BASE = "macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions .85 macrodetails/height/female-young-averagemuscle-averageweight-maxheight .45 macrodetails/universal-female-young-averagemuscle-minweight .3 measure/measure-shoulder-dist-decr .45 neck/neck-scale-vert-incr .2 measure/measure-neck-circ-decr .55 macrodetails/caucasian-female-young 1 chin/chin-width-decr .55 chin/chin-bones-decr .45 head/head-fat-decr .2 nose/nose-scale-horiz-decr .35 nose/nose-volume-decr .35 nose/nose-point-width-decr .4 nose/nose-scale-depth-decr .2 #eye-scale-incr .4 #eye-height2-decr .3 @cheek-bones-incr .35 mouth/mouth-angles-up .6 mouth/mouth-scale-horiz-incr .2 mouth/mouth-lowerlip-height-decr .4 mouth/mouth-lowerlip-volume-decr .15 ";
  static String body(double bust, double waist, double hips, double glutes, double thighs, double calves, double arms) { return BASE + "measure/measure-bust-circ-incr " + 1.1 * bust + " breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness " + (.15 + 2.1 * bust) + " measure/measure-waist-circ-decr " + (-.1 + 1.6 * waist) + " measure/measure-hips-circ-incr " + 2 * hips
    + " buttocks/buttocks-volume-incr " + 1.5 * glutes + " measure/measure-thigh-circ-incr " + 1.3 * (thighs - .25) + " measure/measure-calf-circ-incr " + 1.3 * (calves - .25) + " %upperarm-fat-incr " + 1.1 * (arms - .3) + " %lowerarm-fat-incr " + .8 * (arms - .3) + " "; }
  static final double[] OWN = {.3, .4, .25, .3, .25, .25, .3};
  static String step(int k, double to) { double[] q = OWN.clone(); if (k >= 0) q[k] = to; return body(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); }
  static final String[][] MORE = {{"shoulders+", "measure/measure-shoulder-dist-incr 1.1"}, {"neck+", "measure/measure-neck-circ-incr .8"}, {"tone+", "macrodetails/universal-female-young-maxmuscle-averageweight .7 stomach/stomach-tone-incr .5"}};
  static final String[] SLIDERS = {"bust", "waist", "hips", "glutes", "thighs", "calves", "arms"};
  /** Faces and face sliders: what is added to the plain face, value 1. */
  static final String[][] FACES = {
    {"f_european", "head/head-oval .6 nose/nose-scale-horiz-decr .35 nose/nose-width2-decr .4 @cheek-bones-incr .45 @cheek-volume-decr .25 #eye-scale-incr .35 #eye-bag-decr .6 #eye-corner2-up .2 chin/chin-triangle .3 mouth/mouth-upperlip-volume-incr .3 mouth/mouth-lowerlip-volume-incr .3"},
    {"f_nordic", "head/head-rectangular .3 head/head-oval .3 nose/nose-point-up .7 nose/nose-width1-decr .4 nose/nose-scale-vert-decr .4 @cheek-bones-incr .9 head/head-square .25 #eye-scale-incr .3 #eye-bag-decr .6 #eye-trans-out .25 chin/chin-width-incr .2 chin/chin-prominent-incr .2 mouth/mouth-lowerlip-volume-incr .35"},
    {"f_latina", "macrodetails/african-female-young .35 macrodetails/asian-female-young .3 macrodetails/caucasian-female-young -.6 head/head-round .25 head/head-oval .4 head/head-diamond .3 @cheek-bones-incr .5 #eye-scale-incr .5 #eye-corner2-up .35 #eye-bag-decr .6 nose/nose-width3-decr .3 mouth/mouth-upperlip-volume-incr .7 mouth/mouth-lowerlip-volume-incr .75 mouth/mouth-cupidsbow-incr .3 chin/chin-triangle .25"},
    {"f_afro", "macrodetails/african-female-young 1.15 macrodetails/caucasian-female-young -1.15 head/head-oval .4 @cheek-bones-incr .55 #eye-scale-incr .4 #eye-corner2-up .3 #eye-bag-decr .6 nose/nose-width3-decr .5 nose/nose-volume-decr .2 mouth/mouth-upperlip-volume-incr .35 mouth/mouth-lowerlip-volume-incr .3 chin/chin-triangle .2"},
    {"f_asian", "macrodetails/asian-female-young 1.35 macrodetails/caucasian-female-young -1.35 #eye-epicanthus-in .8 #eye-height2-decr .25 @cheek-bones-incr .3 head/head-oval .5 chin/chin-triangle .4 #eye-scale-incr .25 #eye-bag-decr .7 #eye-corner2-up .25 nose/nose-width3-decr .4 nose/nose-point-up .2 @cheek-volume-decr .2 mouth/mouth-upperlip-volume-incr .3 mouth/mouth-lowerlip-volume-incr .35"},
    {"f_arab", "macrodetails/african-female-young .08 macrodetails/caucasian-female-young -.08 head/head-oval .6 nose/nose-hump-incr .6 nose/nose-scale-vert-incr .45 nose/nose-scale-depth-decr -.3 chin/chin-prominent-incr .25 nose/nose-width2-decr .3 @cheek-bones-incr .55 #eye-scale-incr .7 #eye-corner2-up .4 #eye-height2-incr .25 #eye-bag-decr .6 mouth/mouth-upperlip-volume-incr .55 mouth/mouth-lowerlip-volume-incr .6 mouth/mouth-cupidsbow-incr .3 chin/chin-triangle .25"},
    {"f_indian", "macrodetails/african-female-young .35 macrodetails/asian-female-young .1 macrodetails/caucasian-female-young -.45 head/head-round .6 nose/nose-width3-incr .25 head/head-oval .3 #eye-scale-incr .65 #eye-height2-incr .2 #eye-bag-decr .6 nose/nose-width2-decr .2 @cheek-volume-incr .15 mouth/mouth-upperlip-volume-incr .6 mouth/mouth-lowerlip-volume-incr .6"},
    {"f_bimbo", "head/head-invertedtriangular .5 head/head-oval .35 chin/chin-triangle .55 @cheek-bones-incr 1 @cheek-volume-decr .4 @cheek-trans-up .4 nose/nose-scale-horiz-decr .8 nose/nose-width3-decr .6 nose/nose-volume-decr .6 nose/nose-point-up .6 nose/nose-width1-decr .5 #eye-scale-incr .85 #eye-corner2-up .8 #eye-bag-decr 1 #eye-height2-incr .2 mouth/mouth-upperlip-volume-incr .9 mouth/mouth-lowerlip-volume-incr .9 mouth/mouth-cupidsbow-incr .4"},
    {"lips", "mouth/mouth-upperlip-volume-incr 1.5 mouth/mouth-lowerlip-volume-incr 1.5 mouth/mouth-upperlip-height-incr .7 mouth/mouth-lowerlip-height-incr .6 mouth/mouth-trans-forward .15"},
    {"mouth", "mouth/mouth-scale-horiz-incr 1"}, {"eyes", "#eye-scale-incr 1"}, {"slant", "#eye-corner2-up 1"}, {"nose", "nose/nose-scale-horiz-incr .8 nose/nose-width3-incr .5"}, {"cheeks", "@cheek-bones-incr 1 @cheek-volume-decr .4"}, {"jaw", "chin/chin-width-incr 1 chin/chin-bones-incr .5"},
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
    src = Path.of(a[0]); packs = Path.of(a[1]); Path out = Path.of(a[3]); Files.createDirectories(out);
    List<double[]> vs = new ArrayList<>(); String g = ""; Map<Integer,Integer> kind = new HashMap<>(); List<int[]> raw = new ArrayList<>(), rawUv = new ArrayList<>(); List<double[]> uvs = new ArrayList<>();
    for (String l : Files.readAllLines(src.resolve("base.obj"))) {
      if (l.startsWith("v ")) { String[] p = l.trim().split("\\s+"); vs.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3])}); }
      else if (l.startsWith("vt ")) { String[] p = l.trim().split("\\s+"); uvs.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2])}); }
      else if (l.startsWith("g ")) g = l.substring(2).trim();
      else if (l.startsWith("f ")) {
        int k = g.equals("body") ? 1 : g.equals("helper-l-eye") || g.equals("helper-r-eye") ? 2 : g.contains("eyelashes") ? 3 : 0; if (k == 0) continue;   // the helpers only carry clothes
        String[] p = l.trim().split("\\s+"); int[] f = new int[p.length-1], u = new int[p.length-1]; for (int i = 1; i < p.length; i++) { f[i-1] = Integer.parseInt(p[i].split("/")[0]) - 1; u[i-1] = Integer.parseInt(p[i].split("/")[1]) - 1; kind.put(f[i-1], k); }
        raw.add(new int[]{f[0], f[1], f[2]}); if (f.length > 3) raw.add(new int[]{f[0], f[2], f[3]}); rawUv.add(new int[]{u[0], u[1], u[2]}); if (f.length > 3) rawUv.add(new int[]{u[0], u[2], u[3]});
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
    // neighbours (for smoothing)
    List<Set<Integer>> nb = new ArrayList<>(); for (int i = 0; i < base.length; i++) nb.add(new TreeSet<>()); for (int[] t : raw) for (int i = 0; i < 3; i++) { nb.get(t[i]).add(t[(i+1)%3]); nb.get(t[(i+1)%3]).add(t[i]); }

    List<String[]> todo = new ArrayList<>(); todo.add(new String[]{"base", step(-1, 0)}); for (int i = 0; i < SLIDERS.length; i++) { todo.add(new String[]{SLIDERS[i] + "+", step(i, 1.1)}); todo.add(new String[]{SLIDERS[i] + "-", step(i, 0)}); } for (String[] f : FACES) todo.add(new String[]{f[0], step(-1, 0) + f[1]});
    if (Boolean.getBoolean("figure")) { todo = new ArrayList<>(todo.subList(0, 1)); for (String[] f : MORE) todo.add(new String[]{f[0], step(-1, 0) + " " + f[1]}); }   // -Dfigure=true: only the extra figure sliders, for Figure.java
    double[][] B0 = null; double[] eye0 = null; double fk = 0, ff = 0, fz = 0; StringBuilder js = new StringBuilder(), ms = new StringBuilder(); ByteArrayOutputStream mb = new ByteArrayOutputStream(); double[][] bases = null; Map<String,double[][]> steps = new LinkedHashMap<>(); int mo = 0;
    for (String[] job : todo) { Ch c = new Ch(job[0], true, 2.18, 1.08, 1.05, 30, job[1]); final String like = job[0].equals("bust+") ? "vela" : "sahra";
      double[][] v = new double[base.length][]; for (int i = 0; i < v.length; i++) v[i] = base[i].clone();
      String[] tk = c.t.trim().split("\\s+");
      for (int i = 0; i < tk.length; i += 2) { double k = Double.parseDouble(tk[i+1]); String t = tk[i]; if (t.equals("-")) continue;
        if (t.startsWith("@") || t.startsWith("#") || t.startsWith("%")) { String d = t.startsWith("@") ? "cheek/" : "eyes/"; target(v, d.replace("eyes/", t.startsWith("%") ? "armslegs/" : "eyes/") + "l-" + t.substring(1), k); target(v, d.replace("eyes/", t.startsWith("%") ? "armslegs/" : "eyes/") + "r-" + t.substring(1), k); } else target(v, t, k); }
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
      if (B0 == null) { double lo = 1e9, hi = -1e9; for (double[] q : r) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); } fk = c.height / (hi - lo); ff = lo; fz = T.get("thighL")[2]; }
      final double k = fk, flo = ff, oz = fz; java.util.function.Function<double[],double[]> F = q -> new double[]{q[0]*k, (q[1]-flo)*k, (q[2]-oz)*k}; for (int i = 0; i < n; i++) r[i] = F.apply(r[i]); double[] eye = F.apply(ap(M.get("head"), J(v, "eye.L____head")));
      if (B0 == null) { B0 = r; eye0 = eye; Map<String,double[]> JO = new LinkedHashMap<>(); double[] th = F.apply(T.get("thighL"));
        JO.put("root", new double[]{0,0,0}); JO.put("hips", new double[]{0, th[1]+.02, 0}); JO.put("spine", F.apply(J(v, "spine05____tail"))); JO.put("chest", F.apply(J(v, "spine03____head"))); JO.put("neck", F.apply(J(v, "neck01____head"))); JO.put("head", F.apply(S.get("head")));
        for (String q : new String[]{"upperArm","foreArm","hand","thigh","shin","foot"}) for (String s : new String[]{"L","R"}) JO.put(q+s, F.apply(T.get(q+s)));
        for (String s : new String[]{"L","R"}) { JO.put("eye"+s, F.apply(ap(M.get("head"), J(v, "eye."+s+"____head")))); for (int f = 1; f <= 5; f++) JO.put("tip"+f+s, F.apply(ap(MB.get("finger"+f+"-3."+s), J(v, "finger"+f+"-3."+s+"____tail")))); JO.put("palm"+s, F.apply(ap(M.get("hand"+s), J(v, "finger3-1."+s+"____head")))); }
        js.append("\"J\":{"); int e = 0; for (var q : JO.entrySet()) js.append(e++ > 0 ? "," : "").append(String.format(Locale.ROOT, "\"%s\":[%.4f,%.4f,%.4f]", q.getKey(), q.getValue()[0], q.getValue()[1], q.getValue()[2])); js.append("}");
        StringBuilder hs = new StringBuilder("{\n"); boolean one = true; for (String l : Files.readAllLines(Path.of(a[2]))) if (!l.isBlank() && !l.startsWith("#")) { Cloth cl = new Cloth(l.trim().split("\\s+")); hs.append(one ? "" : ",\n").append("\"" + cl.id + "\":" + head(cl, v, MB, M, F, map, out)); one = false; } Files.writeString(out.resolve("head.json"), hs.append("\n}\n").toString()); continue; }
      boolean face = job[0].equals("f_" + job[0].replace("f_", "")) || !job[0].endsWith("+") && !job[0].endsWith("-");
      List<Integer> id2 = new ArrayList<>(); double[][] D = new double[n][3]; double[] G = new double[n]; for (int i = 0; i < n; i++) { double g2 = 1; if (face) { double hw = 0; for (var e : w.get(keep.get(i)).entrySet()) if (group(e.getKey()).equals("head")) hw += e.getValue(); double z0 = B0[i][2] - eye0[2], y0 = B0[i][1] - eye0[1]; g2 = hw * sm(-.15, -.07, z0) * (1 - sm(.03, .115, y0)); if (kind.get(keep.get(i)) != 1) g2 = 1; } G[i] = g2; }
      // a whole face also makes the head bigger or moves it: that part is taken out, so it meets the same skull, hair and neck
      double[] fa = new double[3], fb = new double[3]; if (job[0].startsWith("f_")) for (int d = 0; d < 3; d++) { double m0 = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (int i = 0; i < n; i++) if (kind.get(keep.get(i)) == 1 && G[i] > .05 && G[i] < .95) { double x = B0[i][d], y = r[i][d] - x; m0++; sx += x; sy += y; xx += x * x; xy += x * y; } double e = m0 * xx - sx * sx; fb[d] = e > 1e-9 ? (m0 * xy - sx * sy) / e : 0; fb[d] *= .4; fa[d] = (sy - fb[d] * sx) / m0; }
      for (int d = 0; d < 3; d++) eye[d] -= fa[d] + fb[d] * eye0[d];
      for (int i = 0; i < n; i++) { double L = 0; for (int d = 0; d < 3; d++) { D[i][d] = (r[i][d] - B0[i][d] - fa[d] - fb[d] * B0[i][d]) * G[i]; L += Math.abs(D[i][d]); } if (L > 6e-5) id2.add(i); }
      ByteBuffer q = ByteBuffer.allocate(id2.size() * 8).order(ByteOrder.LITTLE_ENDIAN); for (int i : id2) q.putShort((short) i); for (int i : id2) for (int d = 0; d < 3; d++) q.putShort((short) Math.round(Math.max(-.32, Math.min(.32, D[i][d])) * 1e5)); mb.write(q.array());
      ms.append(ms.length() > 0 ? ",\n" : "").append(String.format(Locale.ROOT, "\"%s\":{\"at\":%d,\"n\":%d,\"eye\":[%.5f,%.5f,%.5f]}", job[0], mo, id2.size(), eye[0]-eye0[0], eye[1]-eye0[1], eye[2]-eye0[2])); mo += q.capacity(); System.out.println(job[0] + " " + id2.size());
    }
    // skin corners: every (vertex, place on the picture) once
    Map<Long,Integer> seen = new LinkedHashMap<>(); int[] ix = new int[raw.size() * 3]; int c0 = 0; List<int[]> vv = new ArrayList<>(); for (int f = 0; f < raw.size(); f++) for (int i = 0; i < 3; i++) { int s = map[raw.get(f)[i]], u = rawUv.get(f)[i]; ix[c0++] = seen.computeIfAbsent((long) s << 32 | u, z -> { vv.add(new int[]{s, u}); return vv.size() - 1; }); }
    ByteBuffer b = ByteBuffer.allocate(n * 6 + vv.size() * 6 + ix.length * 2).order(ByteOrder.LITTLE_ENDIAN); for (double[] q : B0) for (double d : q) b.putShort((short) Math.round(d * 32000 / 2.6)); for (int[] q : vv) b.putShort((short) q[0]); for (int[] q : vv) for (int d = 0; d < 2; d++) b.putShort((short) Math.round(uvs.get(q[1])[d] * 32000)); for (int i : ix) b.putShort((short) i);
    var ra = new ByteArrayOutputStream(); ra.write(b.array()); ra.write(mb.toByteArray()); pack(out.resolve("real.bin"), ra.toByteArray());
    Files.writeString(out.resolve("real.json"), "{\"n\":" + n + ",\"m\":" + vv.size() + ",\"t\":" + raw.size() + ",\"heel\":30," + js + ",\"own\":{" + own() + "},\"morphs\":{\n" + ms + "\n}}\n"); System.out.println(vv.size() + " corners");
  }
  static String own() { StringBuilder s = new StringBuilder(); for (int i = 0; i < SLIDERS.length; i++) s.append(i > 0 ? "," : "").append("\"" + SLIDERS[i] + "\":" + OWN[i]); return s.toString(); }
  static double sm(double a, double b, double x) { double t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  /** Hair, brows, lashes: placed on the plain face, with the three skin points each vertex hangs on, so faces and sliders carry them along. */
  static String head(Cloth c, double[][] v, Map<String,double[]> MB, Map<String,double[]> M, java.util.function.Function<double[],double[]> F, int[] map, Path out) throws IOException {
    double[] s = new double[3]; for (int d = 0; d < 3; d++) s[d] = c.sc[d] == null ? 1 : Math.abs(v[c.sc[d][0]][d] - v[c.sc[d][1]][d]) / c.den[d]; int nv = c.ref.length; double[][] p = new double[nv][];
    for (int i = 0; i < nv; i++) { double[] q = new double[3]; for (int e = 0; e < 3; e++) for (int d = 0; d < 3; d++) q[d] += v[c.ref[i][e]][d] * c.w[i][e]; for (int d = 0; d < 3; d++) q[d] += c.off[i][d] * s[d]; p[i] = F.apply(ap(M.get("head"), q)); }
    List<int[]> vs = new ArrayList<>(); Map<Long,Integer> seen = new HashMap<>(); int[] ix = new int[c.t.length * 3]; int k = 0; for (int f = 0; f < c.t.length; f++) for (int i = 0; i < 3; i++) { int x = c.t[f][i], u = c.uvt[f][i]; ix[k++] = seen.computeIfAbsent((long) x << 32 | u, z -> { vs.add(new int[]{x, u}); return vs.size() - 1; }); }
    ByteBuffer b = ByteBuffer.allocate(8 + vs.size() * 22 + ix.length * 2).order(ByteOrder.LITTLE_ENDIAN); b.putInt(vs.size()); b.putInt(c.t.length); for (int[] q : vs) for (double d : p[q[0]]) b.putShort((short) Math.round(d * 32000 / 2.6)); for (int[] q : vs) for (int d = 0; d < 2; d++) b.putShort((short) Math.max(-32000, Math.min(32000, Math.round(c.uv[q[1]][d] * 16000))));
    for (int[] q : vs) for (int e = 0; e < 3; e++) { int m = map[c.ref[q[0]][e]]; b.putShort((short) (m < 0 ? 65535 : m)); } for (int[] q : vs) { double[] W = c.w[q[0]]; double z = 0; boolean wild = false; for (double x : W) { z += Math.max(0, x); wild |= x < -.4; } for (int e = 0; e < 3; e++) b.putShort((short) Math.round((wild ? Math.max(0, W[e]) / Math.max(z, 1e-6) : Math.max(-1, Math.min(2, W[e]))) * 10000)); }   // hair far from the skin follows it, it does not exaggerate it
    for (int i : ix) b.putShort((short) i); pack(out.resolve(c.id + ".bin"), b.array());
    if (c.img == null) return "{}"; int px = (int) c.opt("px", 1024), W = c.img.getWidth(), H = c.img.getHeight(), h = Math.max(1, (int) Math.round(px * (double) H / W)); h = px;
    var o = new java.awt.image.BufferedImage(px, px, 1); var al = new java.awt.image.BufferedImage(px, px, 1); double[] av = new double[4]; float[][] A = new float[px * px][]; for (int y = 0; y < px; y++) for (int x = 0; x < px; x++) { double r = 0, g = 0, bl = 0, t = 0; int cn = 0; for (int yy = y * H / px; yy < Math.max(y * H / px + 1, (y + 1) * H / px); yy++) for (int xx = x * W / px; xx < Math.max(x * W / px + 1, (x + 1) * W / px); xx++) { int q = c.img.getRGB(xx, yy); double e = (q >>> 24) / 255.0; r += (q >> 16 & 255) * e; g += (q >> 8 & 255) * e; bl += (q & 255) * e; t += e; cn++; } double f = Math.max(t, 1e-6); A[y * px + x] = new float[]{(float) (r / f), (float) (g / f), (float) (bl / f), (float) (t / cn)}; av[0] += r / cn; av[1] += g / cn; av[2] += bl / cn; av[3] += t / cn; }
    for (int i = 0; i < 3; i++) av[i] /= Math.max(1e-6, av[3]); double am = av[0] * .3 + av[1] * .59 + av[2] * .11; for (int i = 0; i < px * px; i++) { float[] q = A[i]; double l = q[3] < .02 ? am : q[0] * .3 + q[1] * .59 + q[2] * .11; int z = (int) Math.max(0, Math.min(255, 128 * Math.pow((l + 6) / (am + 6), .85))), e = Math.round(q[3] * 255); o.setRGB(i % px, i / px, z << 16 | e << 8 | z); }   // shade in red, coverage in green
    jpg(o, out.resolve(c.id + ".jpg"), (float) c.opt("q", .82)); return String.format(Locale.ROOT, "{\"v\":%d,\"t\":%d,\"name\":\"%s\",\"by\":\"%s\",\"lic\":\"%s\"}", vs.size(), c.t.length, c.name, c.author.replace("\"", ""), c.lic.replace("\"", ""));
  }
  static void jpg(java.awt.image.BufferedImage m, Path p, float q) throws IOException { var w = javax.imageio.ImageIO.getImageWritersByFormatName("jpg").next(); var pr = w.getDefaultWriteParam(); pr.setCompressionMode(2); pr.setCompressionQuality(q); Files.deleteIfExists(p); try (var o = javax.imageio.ImageIO.createImageOutputStream(p.toFile())) { w.setOutput(o); w.write(null, new javax.imageio.IIOImage(m, null, null), pr); } w.dispose(); }
  static Path packs;

  /** One garment. Line of dress.txt: id  folder/name  key=value...   gap (cm from the skin), len (share of the length kept below the hip), hem (>1: a cropped top reaches lower), bridge=0 (cloth may sink between the breasts), sub (finer mesh), tex (picture), px (its size), y0/y1 (cut below/above, share of the height), sheer=1 */
  static class Cloth {
    String id, name, author = "?", lic = "?"; Map<String,String> o = new HashMap<>(); int[][] ref, t, uvt; double[][] w, off, uv; int[][] sc = new int[3][]; double[] den = new double[3]; Map<String,Double>[] bw; Path dir, tex; double[][][] pos = new double[3][][]; BitSet[] hide = new BitSet[3]; int[] src; java.awt.image.BufferedImage img;
    double opt(String k, double d) { return o.containsKey(k) ? Double.parseDouble(o.get(k)) : d; }
    @SuppressWarnings("unchecked") Cloth(String[] f) throws IOException {
      id = f[0]; name = f[1].substring(f[1].indexOf('/') + 1); for (int i = 2; i < f.length; i++) { String[] q = f[i].split("=", 2); o.put(q[0], q[1]); } dir = packs.resolve(f[1].substring(0, f[1].indexOf('/'))).resolve(f[1].contains("eyebrow") ? "eyebrows" : f[1].contains("eyelash") ? "eyelashes" : "hair").resolve(name); Path m; try (var s = Files.list(dir)) { m = s.filter(p -> p.toString().endsWith(".mhclo")).findFirst().get(); }
      String obj = "", mat = ""; boolean in = false; List<int[]> R = new ArrayList<>(); List<double[]> W = new ArrayList<>(), O = new ArrayList<>();
      for (String l : Files.readAllLines(m, java.nio.charset.StandardCharsets.ISO_8859_1)) { l = l.trim(); String[] p = l.split("\\s+"); if (l.startsWith("#")) { if (p.length > 2 && p[1].startsWith("author")) author = l.replaceFirst("#\\s*author:?\\s*", ""); if (p.length > 2 && p[1].startsWith("license")) lic = l.replaceFirst("#\\s*license:?\\s*", ""); continue; } if (l.isEmpty()) continue;
        if (p[0].equals("obj_file")) obj = l.substring(9).trim(); else if (p[0].equals("material")) mat = l.substring(9).trim(); else if (p[0].matches("[xyz]_scale")) { int d = p[0].charAt(0) - 'x'; sc[d] = new int[]{Integer.parseInt(p[1]), Integer.parseInt(p[2])}; den[d] = Double.parseDouble(p[3]); }
        else if (p[0].equals("verts")) in = true; else if (in) { if (!p[0].matches("\\d+")) { in = false; continue; } if (p.length == 1) { int i = Integer.parseInt(p[0]); R.add(new int[]{i, i, i}); W.add(new double[]{1, 0, 0}); O.add(new double[3]); } else { R.add(new int[]{Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])}); W.add(new double[]{Double.parseDouble(p[3]), Double.parseDouble(p[4]), Double.parseDouble(p[5])}); O.add(p.length > 8 ? new double[]{Double.parseDouble(p[6]), Double.parseDouble(p[7]), Double.parseDouble(p[8])} : new double[3]); } } }
      ref = R.toArray(new int[0][]); w = W.toArray(new double[0][]); off = O.toArray(new double[0][]);
      List<double[]> U = new ArrayList<>(); List<int[]> T = new ArrayList<>(), TU = new ArrayList<>(); for (String l : Files.readAllLines(dir.resolve(obj), java.nio.charset.StandardCharsets.ISO_8859_1)) { String[] p = l.trim().split("\\s+"); if (p[0].equals("vt")) U.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2])}); else if (p[0].equals("f")) for (int i = 2; i + 1 < p.length; i++) { int[] q = new int[3], u = new int[3]; int c = 0; for (int j : new int[]{1, i, i + 1}) { String[] e = p[j].split("/"); q[c] = Integer.parseInt(e[0]) - 1; u[c++] = e.length > 1 && !e[1].isEmpty() ? Integer.parseInt(e[1]) - 1 : 0; } T.add(q); TU.add(u); } }
      if (U.isEmpty()) U.add(new double[2]); t = T.toArray(new int[0][]); uvt = TU.toArray(new int[0][]); uv = U.toArray(new double[0][]);
      if (o.containsKey("tex")) tex = dir.resolve(o.get("tex").replace("~", " ")); else if (!mat.isEmpty()) { Path mp = dir.resolve(mat); if (Files.exists(mp)) for (String l : Files.readAllLines(mp, java.nio.charset.StandardCharsets.ISO_8859_1)) if (l.trim().startsWith("diffuseTexture")) tex = dir.resolve(l.trim().substring(14).trim()); }
      if (tex != null && Files.exists(tex) && !"none".equals(o.get("tex"))) img = javax.imageio.ImageIO.read(tex.toFile()); else img = null;
      bw = new Map[ref.length]; for (int i = 0; i < ref.length; i++) { bw[i] = new HashMap<>(); double s = 0; for (int e = 0; e < 3; e++) { double k = Math.max(0, w[i][e]); for (var q : Real.w.get(ref[i][e]).entrySet()) { bw[i].merge(q.getKey(), k * q.getValue(), Double::sum); s += k * q.getValue(); } } if (s <= 0) bw[i].put("root", 1.0); else { final double z = s; bw[i].replaceAll((k, q) -> q / z); } }
    }
  }
}
