// Opens the menu and every game in headless Chromium, collects errors, checks saves and takes pictures.
// Usage: node tools/serve.mjs 8080 & node tools/arcade-check.mjs <group> <outdir>
import { chromium } from 'playwright';
import fs from 'fs';
const [group, out] = process.argv.slice(2), base = 'http://127.0.0.1:8080/'; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const L = { width: 844, height: 390 }, Po = { width: 412, height: 860 }, res = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function job(name, vp, url, fn, { save = {}, dpr = 1.5 } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errs = [], notes = [], t0 = Date.now();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[${m.type()}] ${m.text()} ${m.location()?.url || ''}`.slice(0, 600)); });
  page.on('pageerror', (e) => errs.push('[pageerror] ' + (e.stack || e.message).slice(0, 600)));
  page.on('response', (r) => { if (r.status() >= 400) errs.push(`[${r.status()}] ${r.url()}`); });
  await page.addInitScript((s) => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, save);
  const api = { page, note: (x) => notes.push(x), snap: (n, o = {}) => page.screenshot({ path: `${out}/${name}-${n}.jpg`, type: 'jpeg', quality: 80, timeout: 120000, ...o }), ev: (f, a) => page.evaluate(f, a), tap: async (s) => { await page.locator(s).first().click({ timeout: 60000, force: true }); await wait(600); },
    ok: (c, m) => { if (!c) errs.push('[check failed] ' + m); else notes.push('ok ' + m); } };
  try { await page.goto(/^http/.test(url) ? url : base + url, { waitUntil: 'load', timeout: 120000 }); await fn(api); } catch (e) { errs.push('[script] ' + e.message.slice(0, 500)); try { await api.snap('failed'); } catch { /* page gone */ } }
  await ctx.close(); const uniq = [...new Set(errs)]; res.push({ name, seconds: Math.round((Date.now() - t0) / 1000), errors: uniq, notes }); console.log(name, uniq.length ? 'ERRORS\n  ' + uniq.join('\n  ') : 'clean', notes.join(' | ').slice(0, 900));
}
const A = 'games/archer/index.html', D = 'games/downhill/index.html', ready = (p) => p.waitForFunction(() => window.__game, null, { timeout: 120000 });
const OLD_A = { v: 1, coins: 100, xp: 50, level: 4, owned: { chars: ['vela', 'brock', 'nyx'], outfits: ['vela_leathers', 'vela_robes', 'brock_iron', 'nyx_robes'], arrows: ['standard', 'frost'] }, equipped: { char: 'nyx', outfit: { vela: 'vela_leathers', brock: 'brock_iron', nyx: 'nyx_robes' } }, campaign: { stage: 3, stars: {} }, stats: {} };
const RICH = { v: 2, coins: 99999, xp: 0, level: 9, owned: { chars: ['falcon', 'bulwark', 'tempest', 'viper', 'dunefox', 'mammoth'], outfits: [], arrows: ['standard'] }, equipped: { char: 'falcon', outfit: {} }, campaign: { stage: 4, stars: {} }, stats: {} };
const J = {
  menu: [
    () => job('menu', Po, 'index.html', async ({ page, snap, ev, ok }) => { await wait(3000); await snap('top'); const t = await ev(() => document.body.innerText); ok(!/brawl girls/i.test(t), 'no Brawl Girls in the menu'); const h = await ev(() => document.documentElement.innerHTML); ok(!/runway|fashionlife/.test(h), 'no links to them'); await snap('full', { fullPage: true }); await page.mouse.wheel(0, 900); await wait(800); await snap('scrolled'); }),
    ...['hole', 'crowd', 'sled', 'original'].map((g) => () => job('game-' + g, g === 'original' ? L : Po, `games/${g}/index.html?autoplay=1&seed=3&warp=6`, async ({ page, snap }) => { await wait(16000); await snap('play', { timeout: 200000 }); }, { dpr: 1 })),
  ],
  bow1: [
    () => job('bow-menu', L, A + '?seed=5', async ({ page, snap, tap, ev, ok }) => { await ready(page); await wait(5000); await snap('title'); ok(await ev(() => /falcon|bulwark|dunefox/.test(JSON.stringify(window.__game.actors))), 'tanks in the title'); await tap('.heroes-b'); await wait(4000); await snap('tanks');
      const ids = await ev(() => [...document.querySelectorAll('.htile')].map((b) => b.dataset.id)); ok(ids.length === 6, '6 tanks: ' + ids); for (const id of ids) { await tap(`.htile[data-id="${id}"]`); await wait(2500); await snap('tank-' + id); }
      const kits = await ev(() => [...document.querySelectorAll('.ochip')].map((b) => b.dataset.id)); ok(kits.length === 3, '3 kits: ' + kits); await tap(`.ochip[data-id="${kits[2]}"]`); await wait(2500); await snap('kit'); }, { save: { 'archer.profile': RICH } }),
    () => job('bow-shop', L, A + '?seed=5&scene=shop', async ({ page, snap, tap }) => { await ready(page); await wait(5000); await snap('tanks'); const tabs = page.locator('.shop .seg button, .shop .tab, .shop [data-tab]'); const n = await tabs.count(); for (let i = 0; i < Math.min(n, 3); i++) { await tabs.nth(i).click({ force: true }).catch(() => {}); await wait(2500); await snap('tab' + i); } }, { save: { 'archer.profile': RICH } }),
    () => job('bow-oldsave', L, A + '?seed=5', async ({ page, snap, ev, ok, note }) => { await ready(page); await wait(4000); await snap('menu'); await ev(() => document.querySelector('.heroes-b').click()); await wait(4000); await snap('tanks'); const own = await ev(() => [...document.querySelectorAll('.htile:not(.locked)')].map((b) => b.dataset.id)), on = await ev(() => document.querySelector('.htile.on').dataset.id); note('owns ' + own + ', drives ' + on); ok(on === 'tempest' && own.length === 3, 'old save converted'); }, { save: { 'archer.profile': OLD_A } }),
    () => job('bow-over', L, A + '?seed=5&scene=over', async ({ page, snap }) => { await ready(page); await wait(5000); await snap('results'); }),
    () => job('bow-campaign', L, A + '?seed=5', async ({ page, snap, tap }) => { await ready(page); await wait(3000); await tap('.campaign'); await wait(6000); await snap('ladder'); await tap('.pill-btn.back'); await wait(1500); await tap('.quick'); await wait(6000); await snap('setup'); }, { save: { 'archer.profile': RICH } }),
  ],
  bow2: [
    () => job('bow-play', L, A + '?seed=5&scene=play&map=sunspire', async ({ page, snap, ev, ok, note }) => { await ready(page); await page.waitForFunction(() => window.__game.phase === 'act', null, { timeout: 120000 }).catch(() => {}); await wait(2500); await snap('turn'); const n0 = await ev(() => window.__game.turn);
      await page.mouse.move(600, 200); await page.keyboard.down('ArrowUp'); await wait(1200); await page.keyboard.up('ArrowUp'); await snap('aim'); await page.keyboard.down('Space'); await wait(2600); await snap('load'); await page.keyboard.up('Space'); await wait(1200); await snap('shot1'); await wait(1500); await snap('shot2'); await wait(2500); await snap('shot3');
      note('phase ' + (await ev(() => window.__game.phase))); await page.waitForFunction((n) => window.__game.turn > n, n0, { timeout: 90000 }).then(() => ok(true, 'the shot ends the turn'), () => ok(false, 'the shot ends the turn')); }),
    ...['frostpeak', 'emberfall', '', '3', '4'].map((m, i) => () => job('bow-duel' + i, L, A + `?autoplay=1&seed=${11 + i * 7}&warp=${10 + i * 6}&char=${['mammoth', 'viper', 'dunefox', 'tempest', 'bulwark'][i]}`, async ({ page, snap, note, ev }) => { await ready(page); await wait(3000); note(await ev(() => JSON.stringify([window.__game.map, window.__game.actors.map((a) => a.char)]))); await snap('a'); await wait(6000); await snap('b'); })),
    () => job('bow-close', L, A + '?autoplay=1&seed=21&warp=4&hud=0', async ({ page, snap, ev }) => { await ready(page); await wait(2000); for (const i of [0, 1]) { await ev((k) => { const a = window.__game.actors[k]; window.__game.look(a.x, a.y + 1, 6); }, i); await wait(700); await snap('look' + i); } }),
  ],
  ridge1: [
    () => job('ridge-menu', Po, D, async ({ page, snap, tap, ev, ok, note }) => { await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); await wait(3000); await snap('race'); await tap('[data-a=tab][data-v=body]'); await wait(3500); await snap('woman-average');
      const set = async (v, n) => { await ev((x) => { for (const e of document.querySelectorAll('#menu input[type=range]')) window.__game.act('slide', e.dataset.k + ':' + x); }, v); await wait(4500); await snap(n); };
      note('sliders: ' + (await ev(() => [...document.querySelectorAll('#menu .sl label')].map((l) => l.innerText.trim() + ' ' + l.querySelector('input').min + '..' + l.querySelector('input').max).join(', ')))); await set(1, 'woman-max'); await set(0, 'woman-min');
      await tap('[data-a=gender][data-v=m]'); await wait(4500); await snap('man-average'); await set(1, 'man-max'); await set(0, 'man-min'); ok(true, 'sliders ran'); }, { save: { 'downhill.save': { fit: 3, coins: 9999, tutorial: true } } }),
    () => job('ridge-wear', Po, D, async ({ page, snap, tap, ev, note }) => { await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); await tap('[data-a=tab][data-v=wear]'); await wait(3000);
      for (const g of ['f', 'm']) { if (g === 'm') { await tap('[data-a=tab][data-v=body]'); await tap('[data-a=gender][data-v=m]'); await tap('[data-a=tab][data-v=wear]'); } for (const s of ['top', 'bottom', 'shoes']) { await tap(`[data-a=part][data-v=${s}]`); const ids = await ev(() => [...document.querySelectorAll('#menu .it')].map((b) => b.dataset.v)); note(g + ' ' + s + ': ' + ids); if (g === 'f' || s === 'top') for (const id of ids.slice(1)) { await tap(`[data-a=try][data-v="${id}"]`); await wait(2800); await snap(`${g}-${s}-${id}`); } } } }, { save: { 'downhill.save': { fit: 3, coins: 9999, tutorial: true } } }),
  ],
  ridge2: [
    ...[0, 1, 2, 3].map((c) => () => job('ridge-race' + c, Po, D + `?autoplay=1&seed=${3 + c}&course=${c}&warp=${8 + c * 6}`, async ({ page, snap }) => { await ready(page); await page.waitForFunction(() => window.__game.race && window.__game.mode === 'play', null, { timeout: 150000 }); await wait(6000); await snap('a'); await wait(4000); await snap('b'); })),
    () => job('ridge-oldsave', Po, D, async ({ page, snap, ev, ok, note }) => { await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); await wait(3000); await snap('menu'); const s = await ev(() => window.__game.S); note(JSON.stringify([s.coins, s.wear, s.looks]).slice(0, 700)); ok(s.looks.f.top === 'jersey' && Object.values(s.looks.f.body).every((v) => v >= 0 && v <= 1), 'old save converted'); },
      { save: { 'downhill.save': { coins: 10, fit: 2, g: 'f', tutorial: true, looks: { f: { g: 'f', body: { bust: 1.4, waist: 1, hips: 1.4, glutes: 1, thighs: 0.7 }, face: 2, skin: 3, hair: 1, color: 2, top: 'corset', bottom: 'capri', shoes: 'stiletto', set: null }, m: { g: 'm', body: { muscle: 1, shoulders: 1, arms: 1, waist: 1, legs: 1 }, face: 1, skin: 1, hair: 1, color: 1, top: 'tank', bottom: 'track', shoes: 'runner', set: null } }, wear: ['f:top:corset', 'f:bottom:capri', 'f:shoes:stiletto'] } } }),
    () => job('ridge-start', Po, D, async ({ page, snap, tap }) => { await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); await wait(1500); await tap('[data-a=play]'); await page.waitForFunction(() => window.__game.mode === 'play', null, { timeout: 200000 }); await wait(1500); await snap('grid1'); await wait(2500); await snap('grid2'); }, { save: { 'downhill.save': { fit: 3, coins: 9999, tutorial: true } } }),
  ],
};
const shape = async (api, v, n) => { await api.ev((x) => { for (const e of document.querySelectorAll('#menu input[type=range]')) window.__game.act('slide', e.dataset.k + ':' + x); }, v); await wait(4500); await api.snap(n); };
J.again1 = [
  J.bow1[2],
  () => job('thumb-bow', { width: 540, height: 720 }, A + '?seed=5&scene=play&map=sunspire&char=falcon&hud=0', async ({ page, snap, ev }) => { await ready(page); await page.waitForFunction(() => window.__game.phase === 'act', null, { timeout: 120000 }); await wait(1500); await ev(() => { window.__game.match.update = () => {}; }); for (const [n, dx, dy, h] of [['a', 0.4, 0.9, 5.4], ['b', 0.5, 1.4, 6.6], ['c', 1.4, 1.6, 8]]) { await ev(([x, y, k]) => { const a = window.__game.actors[0]; window.__game.look(a.x + x, a.y + y, k); }, [dx, dy, h]); await wait(1500); await snap(n); } }, { dpr: 2 }),
  () => job('bow-slope', L, A + '?autoplay=1&seed=11&warp=10&char=mammoth', async ({ page, snap }) => { await ready(page); await wait(2500); await snap('a'); }),
  J.bow1[0], J.bow1[1],
];
J.again2 = [
  J.ridge2[3],
  () => job('ridge-man', Po, D, async (api) => { const { page, snap, tap, ev } = api; await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); await wait(2000); await ev(() => { document.getElementById('ui').style.opacity = 0; }); await wait(1500); await snap('thumb'); await ev(() => { document.getElementById('ui').style.opacity = 1; }); await tap('[data-a=tab][data-v=body]'); await tap('[data-a=gender][data-v=m]'); await wait(4500); await snap('average'); await shape(api, 1, 'max'); await shape(api, 0, 'min'); }, { save: { 'downhill.save': { fit: 3, coins: 9999, tutorial: true } }, dpr: 2 }),
  ...['autoplay=1&seed=3', 'scene=play&seed=8'].map((u, i) => () => job('crowd' + i, Po, 'games/crowd/index.html?' + u, async ({ snap }) => { await wait(15000); await snap('play'); }, { dpr: 1 })),
];
J.solo = [J.bow1[2], J.bow1[1]];
// frames drawn in 12 s, before (port 8081) and now (port 8080), one page at a time
const frames = (n, url) => () => job('frames-' + n, L, url, async ({ page, note, ev }) => { await ready(page); await wait(6000); note('frames ' + await ev(() => new Promise((r) => { let k = 0; const t = performance.now(), f = () => { k++; performance.now() - t > 12000 ? r(k) : requestAnimationFrame(f); }; f(); }))); }, { dpr: 1 });
J.speed = ['?autoplay=1&seed=11&warp=3', '?scene=menu&seed=5'].flatMap((u, i) => [frames('old' + i, 'http://127.0.0.1:8081/' + A + u), frames('new' + i, A + u)]);
J.speed.push(J.menu[0]);
// Ridgeline riders: close-ups on the bench, then the real menu, races and speed
const B = 'games/downhill/dev/riders.html', wide = { width: 1400, height: 800 }, F7 = [0, 1, 2, 3, 4, 5, 6], F6 = [0, 1, 2, 3, 4, 5];
const hairF = [0, 2, 4, 1, 5, 0, 7], colF = [3, 2, 1, 1, 3, 1, 1], colM = [3, 1, 1, 1, 2, 3], hairM = [0, 4, 1, 0, 2, 0];
const women = F7.map((f) => ({ g: 'f', face: f, hair: hairF[f], color: colF[f] })), men = F6.map((f) => ({ g: 'm', face: f, hair: hairM[f], color: colM[f] }));
const ext = (g, v, o = {}) => ({ g, body: Object.fromEntries((g === 'f' ? ['build', 'waist', 'hips', 'legs'] : ['build', 'shoulders', 'waist', 'legs']).map((k) => [k, v])), ...o });
const bench = (name, list) => () => job(name, wide, B, async ({ page, snap, ev, note }) => { await page.waitForFunction(() => window.__ready, null, { timeout: 120000 }); for (const [n, looks, o] of list) { note(n + ' ' + await ev(async ([l, q]) => await window.__photo(l, q), [looks, { w: 1400, h: 800, ...o }])); await snap(n); } }, { dpr: 1 });
J.riders1 = [
  bench('faces', [['women-a', women.slice(0, 4), { H: 0.62, cy: 1.93, gap: 0.3, yaw: 0.3 }], ['women-b', women.slice(4), { H: 0.62, cy: 1.93, gap: 0.34, yaw: 0.3 }], ['women-front', women.slice(0, 4), { H: 0.62, cy: 1.93, gap: 0.3 }], ['women-side', women.slice(3), { H: 0.62, cy: 1.93, gap: 0.3, yaw: 1.2 }], ['men-a', men.slice(0, 3), { H: 0.62, cy: 2.02, gap: 0.36, yaw: 0.3 }], ['men-b', men.slice(3), { H: 0.62, cy: 2.02, gap: 0.36, yaw: 0.3 }], ['men-front', men.slice(0, 3), { H: 0.62, cy: 2.02, gap: 0.36 }]]),
  bench('bodies', [['women', women.slice(0, 4), { H: 2.4, cy: 1.1, gap: 1, turn: 0.5 }], ['men', men.slice(0, 4), { H: 2.4, cy: 1.1, gap: 1, turn: 0.5 }], ['women-sliders', [ext('f', 0), ext('f', 0.5), ext('f', 1), ext('f', 1, { top: 'aero', bottom: 'legging' })], { H: 2.4, cy: 1.1, gap: 1, yaw: 0.4 }], ['men-sliders', [ext('m', 0), ext('m', 0.5), ext('m', 1), ext('m', 1, { top: 'aero', bottom: 'legging' })], { H: 2.4, cy: 1.1, gap: 1, yaw: 0.4 }]]),
];
J.riders2 = [
  bench('bike', [['women-front', [women[0], women[2], women[4]], { bike: 1, H: 2.2, cy: 1, gap: 1.3, yaw: 0.6 }], ['women-side', [women[1], women[6]], { bike: 1, H: 2.2, cy: 1, gap: 2, yaw: 1.57 }], ['men-front', [men[0], men[1], men[4]], { bike: 1, H: 2.2, cy: 1, gap: 1.3, yaw: 0.6 }], ['men-side', [men[2], men[5]], { bike: 1, H: 2.2, cy: 1, gap: 2, yaw: 1.57 }], ['back', [women[3], men[3], women[5]], { bike: 1, H: 2.2, cy: 1, gap: 1.3, yaw: 2.7 }],
    ['extreme', [ext('f', 0), ext('f', 1), ext('m', 0), ext('m', 1)], { bike: 1, H: 2.6, cy: 1, gap: 1.15, yaw: 0.8 }], ['armour', [{ g: 'f', top: 'armour', bottom: 'dh', shoes: 'shin' }, { g: 'm', top: 'armour', bottom: 'dh', shoes: 'shin' }, { g: 'f', top: 'shell', bottom: 'pants', shoes: 'guard' }], { bike: 1, H: 2.2, cy: 1, gap: 1.3, yaw: 0.8 }], ['closeup-woman', [women[4]], { bike: 1, H: 0.9, cy: 1.55, yaw: 0.45 }], ['closeup-man', [men[0]], { bike: 1, H: 0.9, cy: 1.6, yaw: 0.45 }]]),
];
const RS = { 'downhill.save': { fit: 3, coins: 9999, tutorial: true } };
J.riders3 = [
  () => job('menu', Po, D, async (api) => { const { page, snap, tap, ev, ok, note } = api; const t0 = Date.now(); await ready(page); await page.waitForSelector('#menu.on .panel', { timeout: 150000 }); note('menu after ' + (Date.now() - t0) + ' ms'); await wait(4000); await snap('race'); await ev(() => { document.getElementById('ui').style.opacity = 0; }); await wait(1500); await snap('thumb'); await ev(() => { document.getElementById('ui').style.opacity = 1; }); await tap('[data-a=tab][data-v=body]'); await wait(4000); await snap('woman-average');
    for (const g of ['f', 'm']) { if (g === 'm') { await tap('[data-a=part][data-v=shape]').catch(() => {}); await tap('[data-a=gender][data-v=m]'); await wait(4500); await snap('man-average'); } await shape(api, 1, g + '-max'); await shape(api, 0, g + '-min'); await shape(api, 0.5, g + '-mid'); await tap('[data-a=part][data-v=face]'); await wait(2500); const n = await ev(() => [...document.querySelectorAll('[data-a=face]')].map((b) => b.innerText)); note(n.join()); ok(n.length === (g === 'f' ? 7 : 6), g + ' faces'); for (let i = 0; i < n.length; i++) { await tap(`[data-a=face][data-v="${i}"]`); await wait(4500); await snap(`${g}-face${i}`); } } }, { save: RS, dpr: 2 }),
  J.ridge2[4],
];
J.riders4 = [...J.ridge2.slice(0, 4), J.ridge2[5]];
J.riders5 = ['?autoplay=1&seed=3&warp=8', '?seed=5'].flatMap((u, i) => [frames('old' + i, 'http://127.0.0.1:8081/' + D + u), frames('new' + i, D + u)]);
const q = [...J[group]]; await Promise.all((/again2|solo|speed|riders/.test(group) ? [0] : [0, 1]).map(async () => { while (q.length) await q.shift()(); }));
await browser.close(); fs.writeFileSync(`${out}/${group}.json`, JSON.stringify(res, null, 1)); const bad = res.filter((r) => r.errors.length); console.log(bad.length ? 'WITH ERRORS: ' + bad.map((b) => b.name) : 'ALL CLEAN');
