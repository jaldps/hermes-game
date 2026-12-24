// The jury. Five parts, 100 points: Brief 25, Coherence 20, Colour 15, Creativity 20, Expression 20. Pure functions, no drawing.
// What a look covers or shows is not an input anywhere in this file (dev/balance.html checks that covered looks reach the same scores).
import { PIECE, STYLES, FABRICS, FABRIC_STYLE } from './pieces.js';
const WEIGHT = { set: 3.2, top: 1.5, bottom: 1.7, outer: 1.5, head: 0.5, neck: 0.45, waist: 0.35, bag: 0.4, hands: 0.4, legs: 0.45, shoes: 0.3 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), len = (v) => Math.hypot(...v) || 1, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const cos = (a, b) => dot(a, b) / len(a) / len(b);
export const MAX = { fit: 25, coherence: 20, color: 15, creativity: 20, expression: 20 };
export const PART = { fit: 'Brief', coherence: 'Coherence', color: 'Colour', creativity: 'Creativity', expression: 'Expression' };

/** The worn pieces, with the colour, fabric and style they have now. */
export function items(wear) {
  const out = []; for (const [slot, w] of Object.entries(wear)) { if (!w || !PIECE[w.id] || (wear.set && (slot === 'top' || slot === 'bottom'))) continue; const p = PIECE[w.id], m = w.m || p.m || 0, st = p.st.map((v, i) => v + (w.m && w.m !== p.m ? FABRIC_STYLE[w.m][i] : FABRIC_STYLE[m][i] * 0.25)); out.push({ slot, p, m, st, c: w.c ?? p.color, w: WEIGHT[slot], dyed: w.c != null && w.c !== p.color, cloth: !!w.m && w.m !== p.m }); } return out;
}
export function profileOf(wear) {
  const it = items(wear), st = [0, 0, 0, 0, 0]; let W = 0, f = 0, mv = 0; for (const i of it) { i.st.forEach((v, k) => (st[k] += v * i.w)); W += i.w; f += i.p.f * i.w; mv += i.p.mv * i.w; } if (!W) return { it, st, f: 0, warm: 0, mv: 0 };
  const warm = it.reduce((s, i) => s + i.p.w * { set: 0.75, top: 0.45, bottom: 0.4, outer: 0.8, neck: 0.25, legs: 0.3, hands: 0.2, head: 0.2 }[i.slot] || s, 0); return { it, st: st.map((v) => v / W), f: f / W, warm: Math.min(3, warm), mv: mv / W };
}
export function hsl(c) { const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; if (d < 1e-4) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
const neutral = ([h, s, l]) => l < 0.13 || l > 0.93 || s < 0.16 || (h > 18 && h < 48 && s < 0.45), gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
/** Colour families a client may ask for. */
export const FAMILY = {
  warm: ['warm colours', (h, s, l, n) => !n && (h < 65 || h > 320)], cool: ['cool colours', (h, s, l, n) => !n && h > 150 && h < 290], neutral: ['neutrals', (h, s, l, n) => n], pastel: ['pastels', (h, s, l) => l > 0.72 && s > 0.15], jewel: ['deep jewel tones', (h, s, l, n) => !n && l < 0.42 && s > 0.4],
  earth: ['earth tones', (h, s, l) => h > 8 && h < 100 && l < 0.72 && l > 0.12 && s > 0.1], red: ['red', (h, s, l) => (h < 16 || h > 342) && s > 0.4 && l > 0.15 && l < 0.65], green: ['green', (h, s) => h > 75 && h < 178 && s > 0.12], blue: ['blue', (h, s) => h > 185 && h < 255 && s > 0.25], gold: ['gold', (h, s, l) => h > 34 && h < 56 && s > 0.3 && l > 0.3], white: ['white', (h, s, l) => l > 0.88], black: ['black', (h, s, l) => l < 0.16], pink: ['pink', (h, s, l) => h > 305 && l > 0.5 && s > 0.3], purple: ['purple', (h, s) => h > 255 && h < 315 && s > 0.25],
};
export const inFamily = (c, k) => { const q = hsl(c); return FAMILY[k][1](...q, neutral(q)); };

function color(it, loud) {
  const parts = it.filter((i) => i.slot !== 'shoes' || !neutral(hsl(i.c))), hues = []; let neu = 0, tot = 0;
  for (const i of parts) { const q = hsl(i.c); tot += i.w; if (neutral(q)) { neu += i.w; continue; } const g = hues.find((x) => gap(x.h, q[0]) < 24); if (g) g.w += i.w; else hues.push({ h: q[0], w: i.w, l: q[2] }); }
  hues.sort((a, b) => b.w - a.w); const n = hues.length, dom = Math.max(neu, hues[0]?.w ?? 0) / (tot || 1); let v, why;
  if (!n) { const L = parts.map((i) => hsl(i.c)[2]), range = Math.max(...L) - Math.min(...L); v = range > 0.45 ? 0.92 : new Set(parts.map((i) => i.m)).size > 1 ? 0.86 : 0.74; why = range > 0.45 ? 'Neutrals with real contrast.' : 'All neutrals: quiet, a little flat.'; }
  else if (n === 1) { v = neu / tot > 0.15 ? 1 : 0.9; why = neu / tot > 0.15 ? 'One colour carried by neutrals. Clean.' : 'Head-to-toe in one colour. Decisive.'; }
  else if (n === 2) { const g = gap(hues[0].h, hues[1].h); [v, why] = g < 55 ? [0.95, 'Neighbouring colours melt into each other.'] : g > 145 ? [1, 'Opposite colours that make each other louder.'] : g > 100 ? [0.86, 'Two bright colours held in balance.'] : [0.62, 'The two colours sit too close to argue and too far to agree.']; }
  else if (n === 3) { const s = hues.slice(0, 3).map((x) => x.h).sort((a, b) => a - b), d = [s[1] - s[0], s[2] - s[1], 360 - s[2] + s[0]]; const tri = Math.max(...d.map((x) => Math.abs(x - 120))) < 38, near = 360 - Math.max(...d) < 85; [v, why] = tri ? [0.95, 'A true triad: three colours at equal distance.'] : near ? [0.88, 'Three steps of one gradient.'] : [0.5, 'Three colours, three conversations.']; }
  else { v = 0.36; why = 'Too many colours are competing.'; }
  if (n >= 3 && loud) { v = Math.min(0.95, v + 0.28); why += ' Here the noise is part of the idea.'; } if (n && dom < 0.42 && n > 1) { v -= 0.08; why += ' No colour leads.'; } return [clamp(v), why];
}
function coherence(pr, brief) {
  const it = pr.it, main = it.filter((i) => i.slot !== 'shoes'), loud = brief?.mix ? 1 : 0; let d = 0, k = 0; for (let a = 0; a < main.length; a++) for (let b = a + 1; b < main.length; b++) { const w = main[a].w * main[b].w; d += (1 - cos(main[a].st, main[b].st)) * w; k += w; }
  const dist = k ? d / k : 0.1, fs = main.map((i) => i.p.f), spread = fs.length ? Math.max(...fs) - Math.min(...fs) : 0, acc = main.filter((i) => ['head', 'neck', 'waist', 'bag', 'hands', 'legs'].includes(i.slot)).length, fab = new Set(main.map((i) => i.m).filter(Boolean)).size, notes = [];
  let v = 1 - clamp((dist - (loud ? 0.4 : 0.26)) / 0.5) * 0.75; if (dist > (loud ? 0.55 : 0.42)) { const [x, y] = clash(main); notes.push(`${x} and ${y} are telling different stories.`); } if (spread > 2 && !loud) { v -= 0.16; notes.push('Gala pieces next to street pieces need a reason.'); }
  if (!acc) { v -= 0.2; notes.push('It stops at the clothes. One accessory would finish the sentence.'); } else if (acc > 3 && !loud) { v -= 0.1 * (acc - 3); notes.push('Take one accessory off before she leaves.'); } if (fab > 4) { v -= 0.08; notes.push('Many fabrics, no family.'); }
  if (!main.some((i) => i.slot === 'set') && !(main.some((i) => i.slot === 'top') && main.some((i) => i.slot === 'bottom'))) { v = 0; notes.push('The look is not finished.'); } if (!notes.length) notes.push(dist < 0.16 ? 'Every piece speaks the same language.' : 'Different pieces, one point of view.'); return [clamp(v), notes[0], dist];
}
function clash(main) { let m = -1, r = ['The pieces', 'the idea']; for (const a of main) for (const b of main) if (a !== b) { const d = (1 - cos(a.st, b.st)) * a.w * b.w; if (d > m) { m = d; r = [a.p.n, b.p.n]; } } return r; }
/** Does a look answer one concrete request? */
export function meets(n, pr) { const [k, v] = Object.entries(n)[0]; switch (k) { case 'warm': return pr.warm >= v; case 'move': return pr.mv >= v; case 'formal': return pr.f >= v; case 'relaxed': return pr.f <= v; case 'slot': return pr.it.some((i) => i.slot === v); case 'fabric': return pr.it.some((i) => i.m === v); case 'color': return pr.it.some((i) => i.slot !== 'shoes' && inFamily(i.c, v)) && (['neutral', 'black', 'white', 'gold'].includes(v) || pr.it.filter((i) => inFamily(i.c, v)).reduce((s, i) => s + i.w, 0) / pr.it.reduce((s, i) => s + i.w, 0) > 0.18); case 'piece': return pr.it.some((i) => v.includes(i.p.id)); case 'own': return pr.it.filter((i) => i.dyed || i.cloth).length >= v; } return false; }
export const NEED = (n) => { const [k, v] = Object.entries(n)[0]; return { warm: 'Warm enough for the cold', move: 'Easy to move in', formal: 'Formal', relaxed: 'Relaxed, nothing formal', slot: { outer: 'A layer on top', head: 'Something on the head', neck: 'Something at the neck', legs: 'Something on the legs', hands: 'Something on the hands', waist: 'A marked waist' }[v], fabric: `Something in ${FABRICS[v]?.toLowerCase()}`, color: `Some ${FAMILY[v]?.[0]}`, piece: `One of: ${[].concat(v).map((q) => PIECE[q]?.n).join(', ')}`, own: 'Your own colours or fabrics' }[k]; };
function fit(pr, brief) {
  if (!brief?.want) return [0.85, 'No brief: judged on its own terms.']; const c = cos(pr.st, brief.want), v = clamp((c - 0.45) / 0.47), need = brief.need ?? [], ok = need.filter((n) => meets(n, pr)), miss = need.find((n) => !ok.includes(n)), s = (need.length ? 0.62 : 1) * v + (need.length ? 0.38 * ok.length / need.length : 0);
  if (v < 0.75) { const a = pr.st.map((x) => x / len(pr.st)), b = brief.want.map((x) => x / len(brief.want)), d = b.map((x, i) => x - a[i]), i = d.indexOf(Math.max(...d)), j = d.indexOf(Math.min(...d)); return [s, `Asked for more ${STYLES[i].toLowerCase()}, got more ${STYLES[j].toLowerCase()}.`]; } return [s, miss ? `Right spirit. Missing: ${NEED(miss).toLowerCase()}.` : 'Exactly what was asked for, and then some.'];
}
/** What a look is made of, for comparing it with earlier ones. */
export const fingerprint = (wear) => items(wear).filter((i) => i.slot !== 'shoes').map((i) => [i.p.id, i.dyed || i.cloth ? 1 : 0, i.w]);
function creativity(pr, wear, past, dist) {
  const me = fingerprint(wear); let near = 0; past.slice(0, 12).forEach((f, k) => { let s = 0, t = 0; for (const [id, , w] of me) { t += w; if (f.some((x) => x[0] === id)) s += w; } near = Math.max(near, s / (t || 1) * (1 - k * 0.05)); });
  const novel = 1 - clamp((near - 0.25) / 0.75), own = clamp(pr.it.filter((i) => i.slot !== 'shoes').reduce((s, i) => s + (i.dyed ? 0.3 : 0) + (i.cloth ? 0.34 : 0), 0)), ten = clamp(1 - Math.abs(dist - 0.27) / 0.24), n = pr.it.filter((i) => i.slot !== 'shoes').length, build = clamp((n - 1) / 3), v = 0.36 * novel + 0.28 * own + 0.2 * ten + 0.16 * build;
  const why = novel < 0.45 ? 'We have seen this from you before.' : own < 0.3 ? 'Good pieces, worn as they came. Dye something, change a fabric.' : ten > 0.6 ? 'An unexpected pairing that holds.' : 'Your own hand is all over it.'; return [clamp(v * 1.06), why];
}
/** Everything about the clothes; expression is added after the performance. */
export function judgeLook(wear, brief, past = []) { const pr = profileOf(wear), [co, coT, dist] = coherence(pr, brief), [cl, clT] = pr.it.length ? color(pr.it, brief?.mix) : [0, 'Nothing yet.'], [fi, fiT] = fit(pr, brief), [cr, crT] = creativity(pr, wear, past, dist), p = co === 0 ? 0 : 1; return { profile: pr, fit: [Math.round(25 * fi * p), fiT], coherence: [Math.round(20 * co), coT], color: [Math.round(15 * cl * p), clT], creativity: [Math.round(20 * cr * p), crT] }; }
/** shots: [{ mood, time 0..1, pose }]; arc = the feelings the brief asks for, in order; wish = she got the thing she asked for. */
export function judgePlay(shots, arc, hero, wish) {
  if (!shots.length) return [0, 'She never got to show it.']; let s = 0; const seen = new Set(); shots.forEach((q, i) => { const want = arc[Math.min(arc.length - 1, i)], m = q.mood === want ? 1 : arc.includes(q.mood) ? 0.62 : 0.25; s += Math.min(1, m + (hero.moods.includes(q.mood) ? 0.12 : 0)) * (0.62 + 0.38 * q.time); seen.add(q.pose); });
  const v = s / shots.length, vary = seen.size / shots.length, t = clamp(0.72 * v + 0.08 * vary + (wish ? 0.2 : 0)); return [Math.round(20 * t), v > 0.8 ? (wish ? 'She told the story, and it was hers.' : 'She told the story. It was not quite her own.') : v > 0.55 ? 'Some moments landed, some passed by.' : 'The face and the clothes were in different rooms.'];
}
export const total = (r) => Object.keys(MAX).reduce((s, k) => s + (r[k]?.[0] ?? 0), 0);
export const stars = (t) => (t >= 85 ? 3 : t >= 70 ? 2 : t >= 52 ? 1 : 0);
