// Bakes the photographic look of Ridgeline's riders: skin maps, the skin's texture coordinates, and hair, all from MakeHuman's CC0 system assets.
// Usage: java tools/body/Look.java <mh dir, as for Bake.java> <unpacked system assets> <head.txt written by Bake.java riders> web/games/downhill/riders
import java.awt.*; import java.awt.geom.*; import java.awt.image.*; import java.io.*; import java.nio.*; import java.nio.file.*; import java.util.*; import java.util.List; import javax.imageio.*; import javax.imageio.stream.*;

public class Look {
  static final int S = 2048; static final double PX = .795, PY = .005;   // free corner of the skin map: iris and lashes are painted there
  static BufferedImage read(Path p) throws IOException { return ImageIO.read(p.toFile()); }
  static void jpg(BufferedImage m, Path p, float q) throws IOException { ImageWriter w = ImageIO.getImageWritersByFormatName("jpg").next(); ImageWriteParam a = w.getDefaultWriteParam(); a.setCompressionMode(ImageWriteParam.MODE_EXPLICIT); a.setCompressionQuality(q); a.setProgressiveMode(ImageWriteParam.MODE_DEFAULT); Files.deleteIfExists(p); try (ImageOutputStream o = ImageIO.createImageOutputStream(p.toFile())) { w.setOutput(o); w.write(null, new IIOImage(m, null, null), a); } System.out.println(p.getFileName() + " " + Files.size(p) / 1024 + " KB"); }
  static float[] blur(float[] a, int w, int r) { for (int it = 0; it < 3; it++) { a = pass(a, w, r, true); a = pass(a, w, r, false); } return a; }
  static float[] pass(float[] a, int w, int r, boolean h) { float[] o = new float[a.length]; for (int i = 0; i < w; i++) { double s = 0; for (int k = -r; k <= r; k++) s += a[at(i, Math.min(w-1, Math.max(0, k)), w, h)]; for (int k = 0; k < w; k++) { o[at(i, k, w, h)] = (float) (s / (2*r+1)); s += a[at(i, Math.min(w-1, k+r+1), w, h)] - a[at(i, Math.max(0, k-r), w, h)]; } } return o; }
  static int at(int i, int k, int w, boolean h) { return h ? i*w+k : k*w+i; }
  static List<double[]> verts(Path p) throws IOException { List<double[]> v = new ArrayList<>(); for (String l : Files.readAllLines(p)) if (l.startsWith("v ")) { String[] q = l.trim().split("\\s+"); v.add(new double[]{Double.parseDouble(q[1]), Double.parseDouble(q[2]), Double.parseDouble(q[3])}); } return v; }

  public static void main(String[] a) throws Exception {
    Path mh = Path.of(a[0]), sys = Path.of(a[1]), out = Path.of(a[3]);
    // ---- texture coordinates: the body's vertices in the order of Bake.java, split where the map has a seam ----
    List<double[]> V = verts(mh.resolve("base.obj")), T = new ArrayList<>(); List<int[]> tri = new ArrayList<>(), tuv = new ArrayList<>(); Map<Integer,Integer> kind = new HashMap<>(); String g = "";
    for (String l : Files.readAllLines(mh.resolve("base.obj"))) {
      if (l.startsWith("vt ")) { String[] p = l.trim().split("\\s+"); T.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2])}); } else if (l.startsWith("g ")) g = l.substring(2).trim();
      else if (l.startsWith("f ")) { int k = g.equals("body") ? 1 : g.equals("helper-l-eye") || g.equals("helper-r-eye") ? 2 : g.contains("eyelashes") ? 3 : 0; if (k == 0) continue;
        String[] p = l.trim().split("\\s+"); int[] f = new int[p.length-1], u = new int[p.length-1]; for (int i = 1; i < p.length; i++) { String[] q = p[i].split("/"); f[i-1] = Integer.parseInt(q[0])-1; u[i-1] = Integer.parseInt(q[1])-1; kind.put(f[i-1], k); }
        tri.add(new int[]{f[0], f[1], f[2]}); tuv.add(new int[]{u[0], u[1], u[2]}); if (f.length > 3) { tri.add(new int[]{f[0], f[2], f[3]}); tuv.add(new int[]{u[0], u[2], u[3]}); } } }
    int[] map = new int[V.size()]; int n = 0, l0 = -1; for (int i = 0; i < map.length; i++) if (kind.containsKey(i)) { if (kind.get(i) == 3 && l0 < 0) l0 = i; map[i] = n++; }
    // the lashes carry the coordinates of their own picture
    Map<Integer,double[]> lash = new HashMap<>(); { List<double[]> t = new ArrayList<>(); for (String l : Files.readAllLines(sys.resolve("eyelashes/eyelashes01/eyelashes01.obj"))) if (l.startsWith("vt ")) { String[] p = l.trim().split("\\s+"); t.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2])}); } else if (l.startsWith("f ")) for (String q : l.substring(2).trim().split("\\s+")) { String[] e = q.split("/"); lash.put(l0 + Integer.parseInt(e[0]) - 1, t.get(Integer.parseInt(e[1]) - 1)); } }
    List<Integer> src = new ArrayList<>(); List<double[]> uv = new ArrayList<>(); Map<Long,Integer> seen = new HashMap<>(); int[] first = new int[n]; Arrays.fill(first, -1); int[][] nt = new int[tri.size()][3];
    for (int i = 0; i < n; i++) { src.add(i); uv.add(new double[]{0, 0}); }
    for (int t = 0; t < nt.length; t++) for (int c = 0; c < 3; c++) { int vi = tri.get(t)[c], v = map[vi], k = kind.get(vi), u = k == 1 ? tuv.get(t)[c] : 0; long key = (long) v * 100000 + u; Integer id = seen.get(key);
      if (id == null) { double[] p = k == 1 ? T.get(u) : k == 3 && lash.containsKey(vi) ? new double[]{PX + .1 + lash.get(vi)[0] * .1, 1 - PY - (1 - lash.get(vi)[1]) * .1} : new double[]{0, 0}; if (first[v] < 0) { id = v; first[v] = u; uv.set(v, p); } else { id = src.size(); src.add(v); uv.add(p); } seen.put(key, id); } nt[t][c] = id; }
    ByteBuffer b = ByteBuffer.allocate(8 + src.size() * 6 + nt.length * 6).order(ByteOrder.LITTLE_ENDIAN); b.putInt(src.size()); b.putInt(nt.length); for (int s : src) b.putShort((short) s); for (double[] p : uv) { b.putShort((short) Math.round(p[0] * 65535)); b.putShort((short) Math.round(p[1] * 65535)); } for (int[] t : nt) for (int i : t) b.putShort((short) i);
    Files.write(out.resolve("skin.bin"), b.array()); System.out.println("skin.bin " + src.size() + " points, " + b.capacity() / 1024 + " KB");

    // ---- skin maps: stored as the tone relative to the plain skin, so one map serves every skin colour ----
    // chest and pelvis are evened out: riders are always dressed there
    BufferedImage mk = new BufferedImage(S, S, BufferedImage.TYPE_BYTE_GRAY); Graphics2D mg = mk.createGraphics(); mg.setColor(Color.WHITE); boolean[] zone = new boolean[V.size()];
    int[] top = {-1, -1}; for (int i = 0; i < V.size(); i++) if (kind.getOrDefault(i, 0) == 1) { double[] p = V.get(i); if (Math.abs(p[0]) > .4 && Math.abs(p[0]) < 1.6 && p[1] > 2.6 && p[1] < 4.8) { int s = p[0] > 0 ? 0 : 1; if (top[s] < 0 || p[2] > V.get(top[s])[2]) top[s] = i; } }
    double hy = 0; for (int i = 0; i < V.size(); i++) if (kind.getOrDefault(i, 0) == 1 && Math.abs(V.get(i)[0]) < .06 && V.get(i)[1] < 0) hy = Math.min(hy, V.get(i)[1] < -2.5 ? 0 : V.get(i)[1]);
    for (int i = 0; i < V.size(); i++) if (kind.getOrDefault(i, 0) == 1) { double[] p = V.get(i); for (int s : top) { double[] q = V.get(s); if (Math.hypot(p[0]-q[0], Math.hypot(p[1]-q[1], p[2]-q[2])) < .62) zone[i] = true; } if (Math.abs(p[0]) < .85 && p[1] > hy - .8 && p[1] < hy + 1.25) zone[i] = true; }
    System.out.println("chest " + Arrays.toString(V.get(top[0])) + " fork " + hy);
    for (int t = 0; t < nt.length; t++) if (kind.get(tri.get(t)[0]) == 1 && (zone[tri.get(t)[0]] || zone[tri.get(t)[1]] || zone[tri.get(t)[2]])) { int[] x = new int[3], y = new int[3]; for (int c = 0; c < 3; c++) { double[] p = T.get(tuv.get(t)[c]); x[c] = (int) (p[0]*S); y[c] = (int) ((1-p[1])*S); } mg.fillPolygon(x, y, 3); mg.drawPolygon(x, y, 3); }
    float[] M = new float[S*S]; { byte[] d = ((DataBufferByte) mk.getRaster().getDataBuffer()).getData(); for (int i = 0; i < M.length; i++) M[i] = (d[i] & 255) / 255f; } M = blur(M, S, 9); for (int i = 0; i < M.length; i++) M[i] = Math.min(1, M[i] * 2);
    BufferedImage eye = read(sys.resolve("eyes/materials/grey_eye.png")), ls = read(sys.resolve("eyelashes/eyelashes01/eyelashes01.png"));
    String[][] maps = {{"f0", "young_caucasian_female/young_lightskinned_female_diffuse.png"}, {"f1", "young_african_female/young_darkskinned_female_diffuse.png"}, {"m0", "young_caucasian_male/young_lightskinned_male_diffuse.png"}, {"m1", "young_african_male/young_darkskinned_male_diffuse.png"}};
    for (String[] m : maps) {
      BufferedImage im = read(sys.resolve("skins").resolve(m[1])), o = new BufferedImage(S, S, BufferedImage.TYPE_INT_RGB); int[] px = im.getRGB(0, 0, S, S, null, 0, S), r = new int[S*S]; float[][] ch = new float[3][S*S];
      for (int c = 16; c >= 0; c -= 8) { float[] f = new float[S*S]; for (int i = 0; i < f.length; i++) f[i] = (px[i] >> c) & 255;
        double s = 0; int q = 0; for (int y = (int) (S*.12); y < S*.42; y++) for (int x = (int) (S*.28); x < S*.48; x++) { s += f[y*S+x]; q++; } s /= q; double z0 = 0; q = 0; for (int y = (int) (S*.43); y < S*.6; y++) for (int x = (int) (S*.82); x < S*.93; x++) { z0 += f[y*S+x]; q++; } s = (s + 2 * z0 / q) / 3;   // the plain tone: the front of the trunk and, above all, the face
        float[] w = new float[f.length]; for (int i = 0; i < f.length; i++) w[i] = f[i] * (1.0001f - M[i]); w = blur(w, S, 34); float[] wn = new float[f.length]; for (int i = 0; i < f.length; i++) wn[i] = 1.0001f - M[i]; wn = blur(wn, S, 34);
        for (int i = 0; i < f.length; i++) { double v = f[i] * (1 - M[i]) + M[i] * (w[i] / Math.max(1e-6, wn[i])); ch[c / 8][i] = (float) (v / s); } }
      boolean dark = m[0].endsWith("1"); for (int i = 0; i < r.length; i++) { double L = (ch[2][i] + ch[1][i] * 2 + ch[0][i]) / 4, e = dark ? Math.pow(L, L > 1 ? .45 : .8) : L; for (int c = 0; c < 3; c++) { double v = dark ? e * (1 + (ch[c][i] / Math.max(.05, L) - 1) * .35) : ch[c][i]; r[i] |= Math.min(255, (int) Math.round(v * 200)) << (c * 8); } }   // dark skins: calmer, their contrast is relative to a small number
      o.setRGB(0, 0, S, S, r, 0, S); Graphics2D d = o.createGraphics(); d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
      int x0 = (int) (PX*S), y0 = (int) (PY*S), z = (int) (.1*S); d.setColor(Color.BLACK); d.fillRect(x0 - 8, y0 - 8, 2*z + 16, z + 16);
      double es = eye.getWidth(), ex = es * .294, ey = es * .702, er = es * .128; d.drawImage(eye, x0, y0, x0+z, y0+z, (int) (ex-er), (int) (ey-er), (int) (ex+er), (int) (ey+er), null);
      BufferedImage al = new BufferedImage(ls.getWidth(), ls.getHeight(), 1); for (int y = 0; y < ls.getHeight(); y++) for (int x = 0; x < ls.getWidth(); x++) { int t = ls.getRGB(x, y) >>> 24; al.setRGB(x, y, t * 0x10101); } d.drawImage(al, x0+z, y0, z, z, null);
      jpg(o, out.resolve("skin_" + m[0] + ".jpg"), .86f);
    }

    // ---- hair: fitted to the two heads Bake.java wrote down, one picture per style (upper half: shine and strands, lower half: how much hair there is) ----
    String[] styles = {"long01", "bob01", "ponytail01", "bob02", "braid01", "short03", "short04", "afro01", "short01", "short02"}; double[][][] head = new double[2][][];
    { List<String> L = Files.readAllLines(Path.of(a[2])); int p = 0; for (int h = 0; h < 2; h++) { int c = Integer.parseInt(L.get(p++).trim()); head[h] = new double[c][]; for (int i = 0; i < c; i++) { String[] q = L.get(p++).split(" "); head[h][i] = new double[]{Double.parseDouble(q[0]), Double.parseDouble(q[1]), Double.parseDouble(q[2])}; } } }
    ByteArrayOutputStream bin = new ByteArrayOutputStream(); StringBuilder js = new StringBuilder("{");
    for (String st : styles) { Path d = sys.resolve("hair/" + st); double[][][] P = new double[2][][];
      List<double[]> own = verts(d.resolve(st + ".obj")), t = new ArrayList<>(); List<String> cl = Files.readAllLines(d.resolve(st + ".mhclo")); double[][] sc = new double[3][]; List<double[]> bind = new ArrayList<>();
      for (String l : cl) { String[] q = l.trim().split("\\s+"); if (q[0].endsWith("_scale") && q.length == 4) sc["xyz".indexOf(q[0].charAt(0))] = new double[]{Double.parseDouble(q[1]), Double.parseDouble(q[2]), Double.parseDouble(q[3])}; else if (q.length == 9) bind.add(Arrays.stream(q).mapToDouble(Double::parseDouble).toArray()); }
      for (int h = 0; h < 2; h++) { double[][] B = head[h]; double[] k = new double[3]; for (int c = 0; c < 3; c++) k[c] = Math.abs(B[(int) sc[c][0]][c] - B[(int) sc[c][1]][c]) / sc[c][2]; P[h] = new double[bind.size()][3]; for (int i = 0; i < bind.size(); i++) { double[] q = bind.get(i); for (int c = 0; c < 3; c++) P[h][i][c] = q[3]*B[(int) q[0]][c] + q[4]*B[(int) q[1]][c] + q[5]*B[(int) q[2]][c] + q[6+c]*k[c]; } }
      Map<String,Integer> id = new LinkedHashMap<>(); List<int[]> pt = new ArrayList<>(); List<Integer> ix = new ArrayList<>();
      for (String l : Files.readAllLines(d.resolve(st + ".obj"))) if (l.startsWith("vt ")) { String[] q = l.trim().split("\\s+"); t.add(new double[]{Double.parseDouble(q[1]), Double.parseDouble(q[2])}); } else if (l.startsWith("f ")) { String[] q = l.substring(2).trim().split("\\s+"); int[] f = new int[q.length]; for (int i = 0; i < q.length; i++) { String key = q[i].split("/")[0] + "/" + q[i].split("/")[1]; Integer j = id.get(key); if (j == null) { j = pt.size(); id.put(key, j); String[] e = key.split("/"); pt.add(new int[]{Integer.parseInt(e[0])-1, Integer.parseInt(e[1])-1}); } f[i] = j; } for (int i = 2; i < f.length; i++) { ix.add(f[0]); ix.add(f[i-1]); ix.add(f[i]); } }
      ByteBuffer w = ByteBuffer.allocate(pt.size() * 16 + ix.size() * 2 + (ix.size() % 2) * 2).order(ByteOrder.LITTLE_ENDIAN); double q15 = 32000 / 2.6; for (int h = 0; h < 2; h++) for (int[] p : pt) for (double c : P[h][p[0]]) w.putShort((short) Math.round(c * q15)); for (int[] p : pt) { double[] q = t.get(p[1]); w.putShort((short) Math.round(Math.min(1, Math.max(0, q[0])) * 65535)); w.putShort((short) Math.round(Math.min(1, Math.max(0, q[1])) * 65535)); } for (int i : ix) w.putShort((short) i);
      js.append(js.length() > 1 ? "," : "").append("\"" + st + "\":{\"off\":" + bin.size() + ",\"n\":" + pt.size() + ",\"tris\":" + ix.size() / 3 + "}"); bin.write(w.array());
      BufferedImage im = read(st.equals("afro01") ? d.resolve("afro_diffuse.png") : d.resolve(st + "_diffuse.png")); int Q = 1024, f = im.getWidth() / Q; double[] lum = new double[Q*Q], al = new double[Q*Q]; double s = 0, sw = 0;
      for (int y = 0; y < Q; y++) for (int x = 0; x < Q; x++) { double L = 0, A = 0; for (int j = 0; j < f; j++) for (int i = 0; i < f; i++) { int c = im.getRGB(x*f+i, y*f+j); double e = (c >>> 24) / 255.; A += e; L += e * (((c >> 16) & 255) * .4 + ((c >> 8) & 255) * .4 + (c & 255) * .2); } if (A > 0) L /= A; lum[y*Q+x] = L; al[y*Q+x] = A / (f*f); if (A > f*f*.5) { s += L; sw++; } }
      s /= sw; double v = 0; for (int i = 0; i < lum.length; i++) if (al[i] > .5) v += Math.pow(lum[i] - s, 2); double sd = Math.max(1, Math.sqrt(v / sw)), k = Math.min(38 / sd, 4);
      for (int it = 0; it < 6; it++) { double[] nl = lum.clone(); for (int y = 1; y < Q-1; y++) for (int x = 1; x < Q-1; x++) { int i = y*Q+x; if (al[i] > .02) continue; double z = 0; int c = 0; for (int j : new int[]{i-1, i+1, i-Q, i+Q}) if (al[j] > .02 || lum[j] > 0) { z += lum[j]; c++; } if (c > 0) nl[i] = z / c; } lum = nl; }
      BufferedImage o = new BufferedImage(Q, 2*Q, BufferedImage.TYPE_BYTE_GRAY); byte[] od = ((DataBufferByte) o.getRaster().getDataBuffer()).getData(); for (int i = 0; i < lum.length; i++) { od[i] = (byte) (int) Math.max(0, Math.min(255, lum[i] == 0 ? 128 : 128 + (lum[i] - s) * k)); od[Q*Q+i] = (byte) (int) Math.round(255 * al[i]); }
      jpg(o, out.resolve("hair_" + st + ".jpg"), .8f); System.out.println(st + " " + pt.size() + " points " + ix.size() / 3 + " tris");
    }
    Files.write(out.resolve("hair.bin"), bin.toByteArray()); Files.writeString(out.resolve("hair.json"), js.append("}").toString()); System.out.println("hair.bin " + bin.size() / 1024 + " KB");
  }
}
