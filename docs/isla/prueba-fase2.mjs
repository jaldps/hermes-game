// Prueba de la vida en la isla (fase 2), sin gráficos. node docs/isla/prueba-fase2.mjs [partidas] [minutos] [perfil]
import { Sim } from '../../web/games/isla/sim.js';
import { Bot, shop } from '../../web/games/isla/bot.js';
import { Camp, freshCamp, campBot } from '../../web/games/isla/camp.js';
import { SHARK, NEED, noLevels } from '../../web/games/isla/config.js';
import { makeRng } from '../../web/games/isla/rng.js';
const DT = 1 / 30, sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const PERFILES = { novato: { k: 0.2, owl: 0.1, shore: 9 }, medio: { k: 0.6, owl: 0.2, shore: 9 }, bueno: { k: 0.95, owl: 0.3, shore: 8 }, noctámbulo: { k: 0.8, owl: 1, shore: 8 }, descuidado: { k: 0.5, owl: 0.2, shore: 7, careless: true } };
function partida(P, seed, minutos) {
  const r = makeRng(seed), S = { coins: 0, levels: noLevels(), camp: freshCamp() }, k = new Camp(S.camp, r), sim = new Sim({ seed, levels: S.levels, world: k.world() }), bot = new Bot(sim, P.k, r); let t = 0;
  const o = { salidas: 0, muertes: 0, mejorDia: 1, dias: 0, hambre: 0, sed: 0, n: 0, aviso: 99, sin: 0, choza: 0, mejoras10: 0, tiempo: 0, noche: 0, muNoche: 0, moNoche: 0, moDia: 0, tDia: 0, tNoche: 0, atascado: 0, madera: 0, primera: 0, obras: 0, peces: 0 };
  while (t < minutos * 60) {
    const c = S.camp; sim.world = k.world(); sim.setLevels(S.levels, k.condition()); sim.enter(); bot.reset(); o.salidas++; const night = k.night, avisos = new Set(); if (night) o.noche++; let g = 0;
    while (sim.place === 'water' && g++ < 7200) {
      sim.step(DT, bot.update(DT)); t += DT; const e0 = k.sea(DT, sum(S.levels)); k.drip(DT); if (e0) { sim.world = k.world(); }
      if (g % 30 === 0) { o.n++; if (c.food < NEED.low) o.hambre++; if (c.water < NEED.low) o.sed++; }
      for (const e of sim.events) { if (e.type === 'fin' || e.type === 'sink') avisos.add(e.type); if (e.type === 'wood') { k.addWood(); o.madera++; } if (e.type === 'ashore') { const m = e.bag.reduce((a, b) => a + b.coins, 0); S.coins += m; o.peces += e.bag.length; night ? (o.moNoche += m) : (o.moDia += m); e.bag.forEach((b) => k.store(b.kind)); } if (e.type === 'eaten') { o.muertes++; if (night) o.muNoche++; o.aviso = Math.min(o.aviso, e.warned); if (avisos.size < 2) o.sin++; } } sim.events.length = 0;
    }
    if (g >= 7200) o.atascado++; o.tiempo += sim.out.time; night ? (o.tNoche += sim.out.time) : (o.tDia += sim.out.time); o.mejorDia = Math.max(o.mejorDia, c.day); if (sim.place === 'eaten') { k.lose(); sim.wake(); } t += P.shore; k.drip(P.shore);
    if (campBot(k, S, { nightOwl: P.owl, rng: r, careless: P.careless })) { k.sleep(sum(S.levels)); o.dias++; } S.coins -= shop(S.levels, S.coins); if (!o.primera && sum(S.levels)) o.primera = t; if (!o.choza && c.hut) o.choza = t / 60; if (t <= 600) o.mejoras10 = sum(S.levels) + c.still + c.catcher + c.fire + c.hut; o.mejorDia = Math.max(o.mejorDia, c.day);
    for (const q of ['food', 'water', 'tank', 'wood', 'meat']) if (!(c[q] >= 0 && c[q] < 1000)) throw new Error(q + ' ' + c[q]);
  }
  o.obras = S.camp.still + S.camp.catcher + S.camp.fire + S.camp.hut; o.cuerpo = sum(S.levels); return o;
}
const N = +process.argv[2] || 12, MIN = +process.argv[3] || 30, f = (v, n = 1) => v.toFixed(n); let mal = 0;
for (const [nom, P] of Object.entries(PERFILES)) {
  if (process.argv[4] && !process.argv[4].split(',').includes(nom)) continue; const R = Array.from({ length: N }, (_, i) => partida(P, i * 77 + 5, MIN)), m = (k) => R.reduce((a, r) => a + r[k], 0) / N, aviso = Math.min(...R.map((r) => r.aviso)), sin = R.reduce((a, r) => a + r.sin + r.atascado, 0); if (aviso < SHARK.minWarning - 1e-6 || sin) mal = 1;
  console.log(`${nom.padEnd(11)} salidas/día ${f(m('salidas') / Math.max(1, m('dias')))} | récord de días ${f(m('mejorDia'))} (máx ${Math.max(...R.map((r) => r.mejorDia))}) | muere ${f(100 * m('muertes') / m('salidas'))} % (noche ${f(100 * m('muNoche') / Math.max(0.01, m('noche')))} %) | hambre ${f(100 * m('hambre') / m('n'), 0)} % sed ${f(100 * m('sed') / m('n'), 0)} % del tiempo | madera/día ${f(m('madera') / Math.max(1, m('dias')))} | 1ª compra ${f(m('primera'), 0)} s, ${f(m('mejoras10'))} en 10 min | choza min ${f(m('choza'))} | a los ${MIN} min: cuerpo ${f(m('cuerpo'), 0)}/36, isla ${f(m('obras'))}/12 | monedas/s día ${f(m('moDia') / m('tDia'), 2)} noche ${f(m('moNoche') / Math.max(1, m('tNoche')), 2)} | aviso mín ${f(aviso, 2)}, injustas ${sin}`);
}
process.exit(mal);
