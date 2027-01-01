// Prueba de las reglas de la fase 1, sin gráficos. Ejecutar: node docs/isla/prueba-fase1.mjs
import { Sim } from '../../web/games/isla/sim.js';
import { Bot, shop } from '../../web/games/isla/bot.js';
import { UPGRADES, SHARK, noLevels } from '../../web/games/isla/config.js';
import { makeRng } from '../../web/games/isla/rng.js';
const DT = 1 / 30, total = UPGRADES.reduce((a, u) => a + u.max, 0);
function partida(skill, seed, mood, minutos) {
  const lv = noLevels(), r = makeRng(seed), sim = new Sim({ seed, levels: lv, mood }), bot = new Bot(sim, skill, r); let coins = 0, t = 0;
  const o = { salidas: 0, muertes: 0, aviso: 99, sinAviso: 0, primera: 0, compras10: 0, meta: 0, dur: 0, esquives: 0, cebos: 0, lejos: 0, completo: 0, monedas: 0, visto: 0 };
  while (t < minutos * 60) {
    sim.enter(); bot.reset(); o.salidas++; let avisos = new Set(), g = 0;
    while (sim.place === 'water' && g++ < 30 * 240) { sim.step(DT, bot.update(DT)); t += DT; for (const e of sim.events) { if (e.type === 'fin' || e.type === 'sink') avisos.add(e.type); if (e.type === 'bait') o.cebos++; if (e.type === 'ashore') { const c = e.bag.reduce((a, b) => a + b.coins, 0); coins += c; o.monedas += c; } if (e.type === 'eaten') { o.muertes++; o.aviso = Math.min(o.aviso, e.warned); if (!avisos.has('fin') || !avisos.has('sink')) o.sinAviso++; } if (e.type === 'goal' && !o.meta) o.meta = t / 60; } sim.events.length = 0; }
    if (g >= 30 * 240) throw new Error('salida sin fin');
    o.dur += sim.out.time; o.esquives += sim.out.dodges; o.lejos = Math.max(o.lejos, sim.out.far); if (avisos.has('fin')) o.visto++;
    if (sim.place === 'eaten') sim.wake(); t += 9;
    const antes = Object.values(lv).reduce((a, b) => a + b, 0); coins -= shop(lv, coins); const ahora = Object.values(lv).reduce((a, b) => a + b, 0); sim.setLevels(lv);
    if (ahora > antes && !o.primera) o.primera = t; if (t <= 600) o.compras10 = ahora; if (ahora === total && !o.completo) o.completo = t / 60;
  }
  return o;
}
const N = +process.argv[2] || 24, MIN = +process.argv[3] || 45, f = (v, n = 1) => v.toFixed(n).padStart(6);
let peor = 99, sin = 0, tot = 0;
for (const mood of process.argv[4] ? [process.argv[4]] : ['calm', 'normal', 'fierce']) for (const sk of [0.15, 0.45, 0.7, 0.95]) {
  const R = Array.from({ length: N }, (_, i) => partida(sk, i * 101 + 7, mood, MIN)), m = (k) => R.reduce((a, r) => a + r[k], 0) / N, med = (k) => { const v = R.map((r) => r[k] || 999).sort((a, b) => a - b); return v[N >> 1]; };
  peor = Math.min(peor, ...R.map((r) => r.aviso)); sin += R.reduce((a, r) => a + r.sinAviso, 0); tot += R.reduce((a, r) => a + r.salidas, 0);
  console.log(mood.padEnd(7), 'hab', sk, '| dura', f(m('dur') / m('salidas')), 's | muere', f(100 * m('muertes') / m('salidas')), '% | ve aleta', f(100 * m('visto') / m('salidas'), 0), '% | 1ª compra', f(med('primera'), 0), 's | compras 10 min', f(m('compras10')), '| llega a la boya', f(med('meta')), 'min | todo comprado', f(med('completo')), 'min | más lejos', f(m('lejos')), '| esquives', f(m('esquives') / m('salidas'), 2), '| cebos', f(m('cebos') / m('salidas'), 2));
}
console.log(`\n${tot} salidas. Aviso más corto antes de un mordisco: ${peor.toFixed(2)} s (mínimo prometido ${SHARK.minWarning}). Muertes sin haber visto aleta y hundimiento: ${sin}`);
if (peor < SHARK.minWarning - 1e-6 || sin) process.exit(1);
