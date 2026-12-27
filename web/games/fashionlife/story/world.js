// The bigger life: stories that go on by themselves, the sister and whom she goes out with, private clients, shopping with the girls, and seven cities.
// The words are in script5.js and script6.js. What it remembers lies in the save under S.story.x.
import { LINES, CLIENTS as PRIVATE } from './script5.js';
import { CLIENTS7 } from './script7.js';
import { CLIENTS8, AFTER8 } from './script8.js';
import { SISTERS, COMPANY } from './script9.js';
import { CITIES, DONE_CITY, EVES, TOAST, TIPSY } from './script6.js';
import { STYLES } from './gestures.js';
import { PIECE } from '../pieces.js';
import { billboard } from './sets.js';
import { album } from './album.js';
import { esc, money } from './screens.js';

const rnd = Math.random, pick = (l) => l[Math.floor(rnd() * l.length)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CLIENTS = { ...PRIVATE, ...CLIENTS7, ...CLIENTS8 }, HOME_CLIENTS = ['holt', 'odile', 'varga'], SHOPPERS = ['vesna', 'yuna', 'lexi', 'lola', 'ruby', 'tess', 'paz', 'mum', 'emily', 'imani'];
export const CARDS = [['The Lamp', 'Somebody is looking at you kindly. Let them.', { charm: 1 }], ['The Tin', 'What is lost is in the kitchen.', { energy: 14 }], ['Two Cups', 'Ring the one who does not ring.', { rep: 2 }], ['The Stairs', 'Mind the third one.', { energy: -5 }], ['The Coin', 'It comes back, with a friend.', { cash: 160 }], ['The Closed Door', 'It was never locked. You were only tired.', { heat: -10 }], ['The Peacock', 'Tonight they will all talk about it.', { fame: 1, heat: 3 }], ['The Thread', 'It holds.', { friend_mum: 1 }], ['The Moon, Upside Down', 'Do nothing on a Tuesday.', { rep: 1 }]];

const above = (v, a, b) => (v >= b ? 2 : v >= a ? 1 : 0), FIG = {
  sand: ['an hourglass', 'imani', 'A clinic could draw you that in an afternoon. It is your afternoon.', (f) => above((f.waist + f.hips) / 2, 0.7, 1.05)],
  bust: ['a leading lady’s bust', 'cass', 'One would simply mention the clinic. And the lunchboxes.', (f) => above(f.bust, 0.7, 1.1)],
  exit: ['an exit people remember', 'lexi', 'Get the Grand Finale, sweetheart! It comes with a cushion!', (f) => above((f.glutes * 2 + f.hips) / 3, 0.7, 1.08)],
  line: ['one thin line', 'ottilie', 'Nothing to add. The sliders at the mirror go down as well as up.', (f) => above(1 - (f.bust + f.hips + f.glutes) / 3, 0.5, 0.78)],
}, CITY_FIG = { moscow: 'sand', la: 'bust', rio: 'exit', shanghai: 'line', tokyo: 'line' }, JOB_FIG = { m_mag_cover: 'sand', g_pinup: 'bust', g_cars: 'exit', g_launch: 'bust', g_yacht: 'sand', g_revue: 'exit', g_jewel: 'bust', g_pole: 'exit' };

/** h: { T, SC, S, ui, dir, jobs, life, stage, covers, play, pass, go, hubBack, panel, unlock, lovers, city page helpers } */
export function createWorld(h) {
  const { T, SC, S, ui, life, two } = h, x = () => life.x(), now = () => T.s.day * 2 + T.s.night, city = () => T.flag('city') || '', C = () => CITIES[city()], name = (id) => SC.CAST[id]?.n ?? id, alive = () => h.on();
  const work = (m) => { h.setMode('job'); ui.clear(); ui.top(null); return h.jobs.run(m); };
  const use = (o) => Object.assign(h, o), pazOk = () => T.flag('paz_here') && !T.flag('paz_gone') && !T.flag('paz_war');

  // ---------------------------------------------------------------- what happens by itself, one thing each half day at most
  /** The next page of a story that is ready to be told. */
  function next(line, last, per) { for (const s of line) { if (T.s.seen[s.scene] || !SC.SCENES[s.scene] || !T.test(s.need)) continue; return now() >= (last ?? -99) + s.gap * per ? s.scene : null; } return null; }
  async function events() {
    const q = x(), at = (q.lineAt ??= {}); if (city()) { const w = C(), s = next(w.story, at[city()], 1); if (s) { at[city()] = now(); await h.play(s); return true; } return false; }
    if (T.s.stats.vodka) { T.s.stats.vodka = 0; } if (await two.events()) { at.any = now(); return true; } if ((q.after ??= []).length && q.after[0].day <= T.s.day) { const e = q.after.shift(); T.save(); if (T.test(e.need)) { await h.play(e.scene); return true; } }
    if ((at.any ?? -9) >= now() - (rnd() < 0.5 ? 1 : 0)) return false; const both = crossing(); if (both) { at.any = now(); await meetTwo(both); return true; }
    const keys = Object.keys(LINES).sort((a, b) => (at[a] ?? -99) - (at[b] ?? -99)); if (!T.flag('paz_here')) keys.sort((a, b) => (b === 'paz') - (a === 'paz')); for (const k of keys) { const s = next(LINES[k], at[k], 2); if (s) { at[k] = at.any = now(); await h.play(s); return true; } } return false;
  }

  // ---------------------------------------------------------------- what they measure at the door
  const shape = () => ({ bust: 0.4, waist: 0.4, hips: 0.4, glutes: 0.4, ...(S.shape[T.s.me.hero] ?? {}) });
  /** The figure a job is looking for: its name, how near she is (2 there, 1 nearly, 0 not), and who says so. */
  function wish(m) { const k = JOB_FIG[m.id] ?? (m.city ? CITY_FIG[m.city] : null); if (!k || !['show', 'shoot', 'dance', 'live'].includes(m.type)) return null; const [n, who, tip, f] = FIG[k], q = Math.min(f(shape()), two.on() && two.bump() > 0.5 && (k === 'sand' || k === 'line') ? 1 : 2); return { n, who, tip, q, up: q === 2 ? 0.5 : q === 1 ? 0.15 : 0 }; }
  const wishText = (m) => { const w = wish(m); return !w ? '' : w.q === 2 ? `They want ${w.n}. She has it: 50% more.` : `They want ${w.n}: 50% more for it${w.q ? ', 15% as she is' : ''}. ${name(w.who).split(' ').slice(-1)[0]}: “${w.tip}”`; };

  // ---------------------------------------------------------------- Paz and whoever else is hers
  function crossing() { const q = x(); if (!T.flag('paz_here') || T.flag('paz_gone') || T.flag('paz_path') !== 'charm' || T.flag('two_done') || T.s.day < (q.twoAt ?? 0) || !T.s.seen.paz_door || rnd() > 0.35) return null; const l = h.lovers().filter((id) => SC.SCENES['two_' + id] && !T.flag('share_' + id) && T.flag('paz_with') !== id && T.flag('partner') !== id); return l.length ? pick(l) : null; }
  async function meetTwo(id) {
    x().twoAt = T.s.day + 14; T.apply({ two_end: '', paz_tells: T.get('friend_paz') >= 5 }); if (!await h.play('two_' + id) || !alive()) return; if (T.flag('two_end') !== 'duel') return;
    const i = await h.panel('How is it decided?', `${name(id)} has been given a chair. Your sister has already taken off her jacket.`, [['On the pole', 'The better dancer has the evening'], ['On the carpet', 'Three turns each, and a jury of waiters']]); const m = i === 0 ? { id: '__duel', n: 'Reyes against Reyes', type: 'dance', by: 'paz', goal: { set: 'club', steps: 'dance_pole', moves: 12, score: 56 + Math.min(16, T.get('paz_skill') * 2), with: ['paz'], against: 1 } } : { id: '__duel', n: 'Reyes against Reyes', type: 'show', by: 'paz', goal: { set: 'mansion', host: id, with: ['paz'], rivals: 0, score: 58 + Math.min(16, T.get('paz_skill') * 2) } };
    const r = await work(m); if (!r || !alive()) return; if (r.pass) { T.apply({ ['love_' + id]: 2, two_done: true }); await h.play('duel_won'); } else { T.apply({ parted: id, paz_with: id, two_done: true }); await h.play('duel_lost'); }
  }

  // ---------------------------------------------------------------- private clients
  const clients = () => { const w = T.get('whisper'); if (city()) return C().client && T.s.seen[C().story[0].scene] ? [C().client] : []; const own = two.clients(); if (!T.s.done.m_beach) return own; return [...own, ...HOME_CLIENTS.filter((id, i) => i === 0 || (id === 'odile' ? w >= 1 || T.get('fame') >= 18 : w >= 2 || (w >= 1 && T.get('fame') >= 25))), ...Object.keys(CLIENTS8).filter((id) => T.test(CLIENTS8[id].need))]; };
  const clientsOpen = () => clients().length, rest = (id) => Math.max(0, (x().pv?.[id] ?? -9) + 5 - T.s.day);
  function clientPage(back) {
    ui.keep = 0; const w = T.get('whisper'), b = T.get('brands'); ui.page('Private showings', `<p>A house, a chair, twelve looks, and somebody used to getting what they ask for. A dance is a dance, it stops when she stops, and she knows where the door is. Some of them will offer more, for more. The answer is hers, every time.</p>${clients().map((id) => { const c = CLIENTS[id], n = T.flag('night_' + id), r = rest(id); return `<div class="row2"><div><b>${esc(name(id))}</b><p>${esc(SC.CAST[id].role)}</p><p>From ${money(fee(id) / 2)} to ${money(fee(id) * 2)}${n === 'yes' ? ' · She stayed once' : n === false || n === 'no2' ? ' · She went home' : ''}${{ yes: ' · A hand, where she said', dark: ' · The lamp went out', look: ' · Eyes only', no: ' · Hands off' }[T.flag('touch_' + id)] ?? ''}</p></div>${r ? `<p>Again in ${r} days</p>` : `${pazOk() && T.get('friend_paz') >= 4 && T.flag('paz_said') !== false && T.s.seen['pv_' + id] ? `<button class="btn" data-a="b:${id}">Take Paz along</button>` : ''}<button class="btn hot" data-a="c:${id}">Go</button>`}</div>`; }).join('')}<p class="note">${w ? `${w} ${w === 1 ? 'person has' : 'people have'} been passing her name on. ` : 'Nobody passes her name on yet. '}${b < 0 ? `${-b} respectable ${b === -1 ? 'house has' : 'houses have'} stopped ringing.` : b > 0 ? `${b} respectable ${b === 1 ? 'house' : 'houses'} would like to hear from her.` : ''}</p>${T.flag('my_new') && pazOk() && (!city() || T.flag('paz_abroad')) ? '<p><button class="btn hot" data-a="tell:1">Tell Paz about the last evening</button></p>' : ''}`, { tell: () => h.go(async () => { if (await tell()) h.pass(4); }), c: (id) => h.go(() => showing(id)), b: (id) => h.go(() => showing(id, true)) }, back);
  }
  const fee = (id) => Math.round(CLIENTS[id].pay * (1 + Math.min(0.6, T.get('whisper') * 0.1)) / 10) * 10;
  async function showing(id, both) {
    const c = CLIENTS[id], base = fee(id); if (T.get('energy') < 20) { ui.note('Too tired for company', 'dn'); return; } if (two.on() && two.CLIENTS7[id]) return admired(id, base); T.apply({ pv: '', pv_night: '', my_did: '', my_new: '' }); if (!await h.play('pv_' + id) || !alive()) return; const how = T.flag('pv') || 'cold'; if (both && !await h.play('pv_both')) return; if (!alive()) return; ui.top(null); (x().pv ??= {})[id] = T.s.day;
    const m = how === 'pole' ? { id: '__pv', n: `An evening at ${name(id)}'s`, type: 'dance', by: id, goal: { set: c.set, steps: 'dance_pole', moves: 12, score: 50 } } : { id: '__pv', n: `An evening at ${name(id)}'s`, type: 'show', by: id, goal: { set: c.set, host: id, rivals: 0, score: 46, ...(both ? { with: ['paz'] } : {}) } };
    h.sober(); const r = await work(m); if (!r || !alive()) return; const pay = Math.round(base * ({ close: 2, cold: 0.5, pole: 1 }[how]) * (both ? 1.5 : 1) * (r.pass ? 1 : 0.5) / 10) * 10; T.apply({ cash: pay, energy: two.tire(-14) }); if (both) T.apply({ friend_paz: 1 });
    if (r.pass && !both) { if (!await proposal(id, base, pay)) { if (alive()) h.pass(-4); return; } if (asksForPaz(id)) { const s = await sister(id, base); if (!alive()) return; if (s) return h.pass(-4); ui.top(null); } }
    if (r.pass && !both && T.flag('night_' + id) !== 'no2') { if (T.flag('night_' + id) === false) T.s.flags['night_' + id] = 'no2'; if (!await h.play('pn_' + id) || !alive()) return; await night(id, base); } if (alive()) h.pass(-4);
  }
  /** Somebody who admires a woman who arrives in twos: her terms, a slow evening, and what they offer at the door. */
  async function admired(id, base) {
    const c = CLIENTS[id]; T.apply({ pv: '' }); if (!await h.play('pc7_' + id) || !alive()) return; const how = T.flag('pv') || 'cold'; ui.top(null); (x().pv ??= {})[id] = T.s.day;
    const m = how === 'sway' || how === 'pole' ? { id: '__pv', n: `An evening at ${name(id)}'s`, type: 'dance', by: id, goal: { set: c.set, steps: how === 'pole' ? 'dance_pole' : 'dance_sway', moves: 10, score: 46 } } : { id: '__pv', n: `An evening at ${name(id)}'s`, type: 'show', by: id, goal: { set: c.set, host: id, rivals: 0, score: 44 } };
    h.sober(); const r = await work(m); if (!r || !alive()) return; T.apply({ cash: Math.round(base * ({ close: 2, cold: 0.5, sway: 1, pole: 1 }[how] ?? 1) * (r.pass ? 1 : 0.5) / 10) * 10, energy: two.tire(-12) }); if (r.pass) T.apply(c.brings); if (r.pass && !T.s.seen['pn7_' + id] && !await h.play('pn7_' + id)) return; if (alive()) h.pass(-4);
  }
  /** After the last look they say what they have been thinking, and what it would be worth to them. False: the evening is over. */
  async function proposal(id, base, pay) {
    const was = T.flag('touch_' + id); if (was === 'no2') return true; T.apply({ pv_touch: '', pv_skin: false }); if (!await h.play('pt_' + id) || !alive()) return false; const v = T.flag('pv_touch');
    if (v === 'no' || v === 'docked' || v === 'loud') T.s.flags['touch_' + id] = was === 'no' ? 'no2' : 'no'; if (v === 'docked') T.apply({ cash: -Math.round(pay * 0.25 / 10) * 10 }); if (v === 'docked' || v === 'loud') { later(id, 'sour'); return false; }
    const k = { bust: 0.9, hips: 0.8, dark: 1.8, look: 0.3 }[v]; const fee = Math.round(base * (k ?? 0) / 10) * 10;
    const paid = T.flag('pv_skin') && (v === 'hips' || v === 'bust') ? fee * 1.5 : fee;
    if (paid) T.apply({ cash: paid });
    if (paid > fee) ui.note(`Contact · ${money(paid)} (+50%)`, 'up');
    mine(id, k ? v : '', paid); if (v === 'dark') T.s.gossip = 1; if (k && v !== 'look') { jealous(v === 'dark' ? 8 : 4); later(id, v === 'dark' ? 'dark' : 'touch'); } else if (v === 'no') later(id, 'no'); return true;
  }
  /** What she will have to tell her sister. */
  const cashOf = (n) => money(Math.round(n / 10) * 10), mine = (id, did, pay) => T.apply({ my_did: did, my_who: CLIENTS[id].n, my_pay: money(pay), my_new: true });
  // ---------------------------------------------------------------- the sister clause
  const asksForPaz = (id) => !!SISTERS[id] && pazOk() && (!city() || T.flag('paz_abroad')) && !T.flag('sis_burn') && !T.flag('sis_' + id) && Object.keys(T.s.seen).filter((k) => k.startsWith('pv_') && CLIENTS[k.slice(3)]).length >= 2;
  /** They offer more for both. She passes it on, or she does not; the two of them work the evening together. True: this visit is over. */
  async function sister(id, base) {
    T.apply({ sis: '' }); if (!await h.play('ps_' + id) || !alive()) return true; const s = T.flag('sis'); if (s === 'later') return false; T.s.flags['sis_' + id] = s === 'no' ? 'no' : 'asked'; if (s === 'no') return false;
    const rate = s === 'up' ? 1.5 : 1.25, half = (k) => Math.round(base * rate * k / 10) * 10; T.apply({ sis_go: '', sis_do: '', sis_deal: '', sis_end: '', sis_two: '', sis_shared: '', sis_dance: '', sis_me_skin: false, sis_paz_skin: false, sis_touch: '', sis_late: '', paz_did: '', sis_fee: cashOf(half(1)) }); if (!await h.play('sis_talk') || !alive()) return true; const go = T.flag('sis_go'); if (!['yes', 'walk', 'trick'].includes(go)) return true;
    const after = (scene, d = 1, need) => { if (!T.s.seen[scene] && !(x().after ??= []).some((e) => e.scene === scene)) x().after.push({ day: T.s.day + d, scene, need }); }, here = { paz_gone: false }, bare = (v) => { h.stage.undress(); return v; };
    ui.clear(); await h.stage.open({ set: 'loft', time: 'evening', with: ['paz'], title: 'What do they wear?', say: 'An outfit and a colour for each of them. They keep them on all evening.', free: true, wearOut: true, fam: 'fashion', doneText: 'The taxi is here' }); if (!alive()) return bare(true); await h.card('Friday', `An evening at ${name(id)}'s`, go === 'trick' ? 'Two coats, one taxi, and no gloves.' : 'Two coats, one taxi, one word for home.'); if (!alive()) return bare(true);
    if (go === 'trick') { T.s.flags.sis_burn = true; const ok = await h.play('st_' + id); bare(); if (!ok || !alive()) return true; const e = T.flag('sis_end'); if (e === 'stay') T.apply({ cash: half(1), energy: two.tire(-14) }); if (e !== 'push') after('sis_trick_after', 1, here); after('sis_mum', 3); return true; }
    if (!await h.play('sh_' + id) || !alive()) return bare(true); const d = T.flag('sis_do'), deal = T.flag('sis_deal'); let k = { good: 1.4, best: 2, far: 1 }[deal] ?? 1;
    if (d !== 'team') { const g = { set: CLIENTS[id].set, with: ['paz'] }; ui.top(null); h.sober(); const r = await work(d === 'pole' ? { id: '__pv', n: 'Reyes and Reyes', type: 'dance', by: id, goal: { ...g, steps: 'dance_pole', moves: 12, score: 48 } } : { id: '__pv', n: 'Reyes and Reyes', type: 'show', by: id, goal: { ...g, host: id, rivals: 0, score: 44 } }); if (!r || !alive()) return bare(true); k = (d === 'pole' ? 1.2 : 1) * (r.pass ? 1 : 0.6); }
    T.apply({ cash: half(k), energy: two.tire(-14), friend_paz: 1, paz_skill: 1, paz_need: -1, heat: 5, fame: 1 }); ui.note(`${cashOf(half(k))} for her, ${cashOf(half(k))} for Paz`, 'up'); const co = COMPANY[id]; T.apply({ paz_who: co ? CLIENTS[co[0]]?.n ?? name(co[0]) : CLIENTS[id].n }); if (!await h.play((co ? 'sq_' : 'sd_') + id) || !alive()) return bare(true);
    const did = T.flag('paz_did'), two_ = T.flag('sis_two'), tq = T.flag('sis_touch');
    const touchFee = Math.round(base * 0.8 / 10) * 10;
    const hand = tq === 'both' || tq === 'me' ? touchFee * (T.flag('sis_me_skin') ? 1.5 : 1) : 0;
    const pazHand = did === 'touch' || tq === 'coats' || tq === 'both' || tq === 'paz' ? touchFee * (T.flag('sis_paz_skin') ? 1.5 : 1) : 0;
    if (hand > touchFee || pazHand > touchFee) ui.note(`Contact · ${money(hand)} for her, ${money(pazHand)} for Paz`, 'up');
    const nightFee = Math.round(base * (CLIENTS[id].night ?? 0.8) / 10) * 10;
    const stay = nightFee * (two_ === 'both' ? 3 : 1);
    if (two_ === 'both') {
      if (T.flag('sis_shared')) T.apply({ paz_who: CLIENTS[id].n });
      ui.note(`Night · ${cashOf(stay)} each (3x)`, 'up');
    }
    if (hand) { T.apply({ cash: hand }); mine(id, 'hips', hand); jealous(4); } if (two_ === 'both' || two_ === 'me') { T.apply({ cash: Math.round(stay / 10) * 10, ['night_' + id]: 'yes' }); if (CLIENTS[id].brings) T.apply(CLIENTS[id].brings); else perk(id); mine(id, 'night', stay + hand); jealous(12); later(id, 'night'); T.s.gossip = 1; } if (did === 'night' || two_ === 'me') { T.apply({ sis_late: true }); bare(); }
    T.apply({ paz_pay: money(half(k) + (did === 'night' ? stay : 0) + pazHand), sis_did: true }); T.s.stats.sis_n_ = (T.s.stats.sis_n_ ?? 0) + 1; await tell(); bare(); after('sis_good', 2, here); if (did === 'night' || T.s.stats.sis_n_ >= 2) after('sis_mum', 4); return true;
  }
  /** Two in the morning, a teapot: each tells the other what happened. */
  async function tell() { if (!await h.play('sis_tell') || !alive()) return false; T.apply({ my_new: '', paz_did: '', sis_touch: '', sis_two: '', sis_shared: '', sis_dance: '' }); return true; }
  /** Whoever loves her notices something. */
  const jealous = (n) => { const more = two.on(); for (const l of h.lovers()) T.apply({ ['doubt_' + l]: more ? Math.round(n * 1.4) : n }); if (more && n >= 8) T.apply({ rep: -2 }); };
  /** One thing may come of it the day after, good or bad; each is told once, and never two for one evening. */
  function later(id, what) {
    const l = ((x().after ??= []), AFTER8.filter((a) => a.on.includes(what) && (!a.by || a.by.includes(id)) && !T.s.seen[a.id] && T.test(a.need) && !x().after.some((e) => e.scene === a.id))); if (!l.length) return; const own = l.filter((a) => a.by), e = { day: T.s.day + 1, scene: (own.length ? pick(own) : pick(l)).id, of: id }, q = x().after, i = q.findIndex((o) => o.of === id && o.day === e.day); if (i >= 0) q[i] = e; else q.push(e);
  }
  async function night(id, base) {
    const v = T.flag('pv_night'); if (v === 'yes') { T.apply({ cash: Math.round(base * (CLIENTS[id].night ?? 0.8) / 10) * 10 }); if (CLIENTS[id].brings) T.apply(CLIENTS[id].brings); else perk(id); mine(id, 'night', Math.round(base * (CLIENTS[id].night ?? 0.8) / 10) * 10); jealous(12); later(id, 'night'); const n = T.get('whisper'); if (n === 1) ui.note('Two new names in her telephone', 'up'); T.s.gossip = 1; }
    if (v !== 'paz') return; T.apply({ paz_said: '' }); if (!await h.play('paz_night_ask') || !alive()) return; const s = T.flag('paz_said'); if (s === false) return; T.apply({ cash: Math.round(base * 0.35 / 10) * 10 }); (x().after ??= []).push({ day: T.s.day + 1, scene: 'paz_night_after', need: { paz_gone: false } });
  }
  /** What each of them opens. */
  function perk(id) { const p = { holt: { fame: 2 }, varga: { rep: 3 }, odile: { mag: 2, fame: 2 }, viktor: { run: 2, friend_irina: 1 }, tanabe: { friend_rei: 2 }, sterling: { fame: 4 }, aurelio: { run: 1, fame: 2 }, americo: { charm: 2, friend_thais: 1 }, harlan: { fame: 6 }, gu: { fame: 3, run: 1 } }[id]; T.apply(p); }

  // ---------------------------------------------------------------- shopping, and a free hour with the girls
  const pals = () => SHOPPERS.filter((id) => (id === 'mum' ? T.s.seen.mum_first : id === 'paz' ? pazOk() : id === 'lola' ? !T.flag('betrayed_lola') && T.get('friend_lola') >= 1 : T.get('friend_' + id) >= 1 || T.get('love_' + id) >= 1)), cityPals = () => (city() ? [...C().loves, ...Object.keys(SC.CAST).filter((id) => T.get('friend_' + id) >= 1 && SC.CAST[id].hero && C().story.some((s) => T.s.seen[s.scene] && JSON.stringify(SC.SCENES[s.scene].beats).includes(`"${id}"`))), ...(T.flag('paz_abroad') ? ['paz'] : [])] : []).filter((v, i, l) => l.indexOf(v) === i && SC.CAST[v]?.hero && (T.get('friend_' + v) >= 1 || T.get('love_' + v) >= 1 || v === 'paz'));
  function together(back, o = {}) {
    ui.keep = 0; const l = city() ? cityPals() : pals(), sel = new Set(); const draw = () => ui.page(o.title ?? 'Shopping with the girls', `<p>${o.line ?? 'La Vitrina has three mirrors and no patience. Try on anything, pose, dance, take pictures and films. Whatever she likes can be bought, for herself or as a present.'} Up to two can come.</p>${l.map((id) => `<div class="row2"><div><b>${esc(name(id))}</b><p>${esc(SC.CAST[id].role)}</p></div><button class="btn ${sel.has(id) ? 'hot' : ''}" data-a="s:${id}">${sel.has(id) ? 'Coming along' : 'Ask her'}</button></div>`).join('') || '<p>Nobody has time today.</p>'}<p><button class="btn hot" data-a="ok">${sel.size ? 'Let’s go' : 'Go by herself'}</button></p>`, { s: (id) => { if (sel.has(id)) sel.delete(id); else { if (sel.size > 1) sel.delete([...sel][0]); sel.add(id); } draw(); }, ok: () => h.go(() => outing([...sel], o)) }, back); draw();
  }
  async function outing(ids, o) {
    ui.clear(); const r = await h.stage.open({ set: o.set ?? 'boutique', time: o.time ?? 'day', with: ids, title: o.name ?? 'La Vitrina', shop: o.shop ?? !o.set, frames: o.frames, fam: 'fashion', grp: ids.length > 0, say: o.say ?? 'Try on anything. Turn round them with a finger.' }); if (!alive()) return; const fun = r.shots + r.films * 2; for (const id of ids) if (fun) T.apply({ [(T.get('love_' + id) >= 1 && id !== 'mum' ? 'love_' : 'friend_') + id]: fun > 3 ? 2 : 1 }); for (const id of ids) x().last[id] = T.s.day; if (fun > 2) T.apply({ inf: 1 }); h.pass(-8);
  }

  // ---------------------------------------------------------------- away
  const fare = (c) => c.fare, openCity = (k) => T.test(CITIES[k].need);
  function travelPage(back) {
    ui.keep = 0; const paz = pazOk(); ui.page('Travel', `<p>${money(T.get('cash'))} in her purse. A ticket goes there and back. She can stay as long as she likes; the rent does not wait.</p>${Object.entries(CITIES).map(([k, c]) => { const on = openCity(k), done = T.flag(DONE_CITY[k]); return `<div class="row2 ${on ? '' : 'no'}"><div><b>${esc(c.n)}</b><p>${esc(c.line)}</p><p>${done ? 'She knows her way around. ' : ''}${money(fare(c))}</p></div>${on ? `<button class="btn hot" data-a="f:${k}" ${T.get('cash') >= fare(c) ? '' : 'disabled style="opacity:.45"'}>Fly</button>` : '<p>Nobody has rung from there yet</p>'}</div>`; }).join('')}${paz ? '<p class="note">Paz can come along, or be sent for once she is there.</p>' : ''}`, { f: (k) => h.go(() => fly(k)) }, back);
  }
  async function fly(k) {
    const c = CITIES[k]; if (T.get('cash') < fare(c)) return; T.apply({ cash: -fare(c), city: k, away_since: undefined }); const q = x(); q.awayFrom = T.s.day; q.plans = []; h.changed(); await h.card(c.n, c.line, `${money(fare(c))}, a window seat, and somebody's elbow.`); if (!alive()) return; if (pazOk() && T.get('cash') >= Math.round(c.fare * 0.7)) { /* asked for later, from there */ } h.pass(-6);
  }
  async function home() {
    const q = x(), n = Math.max(0, T.s.day - (q.awayFrom ?? T.s.day)); for (const id of Object.keys(q.last)) q.last[id] += n; if (q.nextMove) q.nextMove += n; if (q.move) q.move.day += n; if (q.clash) q.clash += n; T.apply({ city: '', paz_abroad: false, paz_fare: '' }); T.s.stats.vodka = 0; if (!T.s.seen.air_home) await h.play('air_home'); h.pass(-6);
  }
  async function invitePaz() {
    const c = C(), price = Math.round(c.fare * 0.8), charming = T.get('charm') >= 6, need = T.get('paz_need'); const rows = [[`Pay for her ticket: ${money(price)}`, T.get('cash') >= price ? 'She will hum all the way' : 'Not enough cash', 'paid', T.get('cash') >= price], ['Ask somebody for a favour', charming ? `${c.client ? name(c.client) : name(c.loves[0])} has more tickets than friends` : 'Charm 6 needed', 'favour', charming], ['Let her pay for it herself', need >= 3 ? 'She is behind with everything already' : 'Out of the tin on the fridge', 'own', T.get('friend_paz') >= 2], ['Let her talk somebody at the airport into it', T.flag('paz_path') === 'charm' ? 'She has already picked the desk' : 'She does not do that', 'smile', T.flag('paz_path') === 'charm'], ['Another time', '', null, true]].filter((r) => r[3] || r[2] === 'paid');
    const i = await h.panel('Send for Paz', `A bed in ${c.n}, a sister in Port Amparo, and a sea in between.`, rows.map((r) => [r[0], r[1]])), k = rows[i]; if (!k[2] || !k[3]) return; if (k[2] === 'paid') T.apply({ cash: -price, friend_paz: 1 }); if (k[2] === 'favour') T.apply({ heat: 6, charm: 1 }); if (k[2] === 'own') T.apply({ paz_need: 2 }); if (k[2] === 'smile') T.apply({ paz_charm: 1, paz_need: -1 }); T.apply({ paz_fare: k[2] }); if (!await h.play('air_paz_ask') || !alive()) return; T.apply({ paz_abroad: true }); h.pass(-2); await h.play(c.paz);
  }
  /** The one thing only this city has. */
  async function only() {
    const k = city(); if (k === 'moscow') return toastPage(); if (k === 'tokyo') return together(h.hubBack, { set: 'tokyo', time: 'night', title: 'Sticker booth', name: 'Sticker booth', frames: true, shop: false, line: 'Four flashes, five frames, and ears if you want them.', say: 'Choose a frame, make a face.' }); if (k === 'la') return together(h.hubBack, { set: 'hollywood', time: 'evening', title: 'The rushes', name: 'Take three', shop: false, line: 'Marlowe has left the lights on. Twenty seconds a reel.', say: 'Pick a dance or a pose, then Film.' });
    if (k === 'rio') return h.go(() => samba()); if (k === 'ny') return board(); if (k === 'shanghai') return h.go(() => tailor()); return h.go(() => cards());
  }
  function toastPage() { h.go(async () => { const i = await h.panel('A toast', pick(TOAST.say), TOAST.ways.map(([a, b]) => [a, b])); await drink(TOAST.ways[i][2]); if (alive()) h.pass(TOAST.ways[i][2] ? -4 : 6); }); }
  async function drink(n) { if (n && T.flag('expecting')) { ui.note('Tea. For two.', 'up'); return; } if (n) { T.apply({ vodka: n, charm: 1 }); x().drunk = now(); const v = T.get('vodka'); if (v > 3) ui.note('Somebody has put a chair behind her', ''); } else T.apply({ energy: 5, rep: 1 }); }
  /** Before any work in Moscow somebody lifts a glass. Returns what the vodka does to it. */
  async function before(m) {
    if (city() !== 'moscow' || !['show', 'shoot', 'dance'].includes(m.type)) return null; if (!T.flag('expecting')) { const i = await h.panel('First, a toast', `${SC.CAST[m.by]?.n ?? 'Somebody'}: “${pick(TOAST.say)}”`, TOAST.ways.map(([a, b]) => [a, b])); if (!alive()) return null; await drink(TOAST.ways[i][2]); } const q = TIPSY[clamp(Math.round(T.get('vodka')), 0, 4)]; if (q) ui.note(q.say, ''); return q ? { sum: q.sum, sway: q.sway, e: 0, fx: {}, yes: '' } : null;
  }
  async function samba() { h.sober(); const r = await work({ id: '__samba', n: 'Rehearsal', type: 'dance', by: 'thais', goal: { set: 'rio', steps: 'dance_samba', moves: 12, score: 45, ...(T.get('friend_jussara') >= 3 ? { with: ['jussara'] } : {}) } }); if (!r || !alive()) return; T.apply(r.pass ? { walk: 1, charm: 1, friend_thais: 1 } : { friend_thais: 1 }); h.pass(-16); }
  async function cards() { if (T.get('cash') < 40) { ui.note('Forty dollars, says Doña Itzel', 'dn'); return; } T.apply({ cash: -40 }); const l = [...CARDS].sort(() => rnd() - 0.5).slice(0, 3); const i = await h.panel('Doña Itzel lays out three cards', 'Face down. One of them is warm.', l.map((_, k) => [['The left one', 'The middle one', 'The right one'][k], ''])); const [n, t, fx] = l[i]; await h.panel(n, t, [['Thank her', '']]); T.apply(fx); h.pass(2); }
  async function tailor() {
    const cuts = [['qipao', 'Qipao, high collar'], ['column', 'Column, long sleeves'], ['backless', 'Bare back'], ['cocktail', 'Short and straight'], ['haltermidi', 'Halter, below the knee'], ['minitube', 'One tube, no mercy']], cols = [['Vermilion', 0xc0202c], ['Ink', 0x14141c], ['Jade', 0x1f7a5c], ['Gold', 0xd8a840], ['Moon', 0xf0ece0], ['Plum', 0x5a1a4a], ['River blue', 0x1c4a86]], cloth = [['Silk', 5], ['Velvet', 6], ['Sequins', 7], ['As the cloth falls', 0]]; const price = 600; if (T.get('cash') < price) { ui.note(`${money(price)} for the cloth, says Madame Lin`, 'dn'); return; }
    const a = await h.panel('Madame Lin looks at you', 'She has already measured. What shall it be?', cuts.map((q) => [q[1], ''])); if (!alive()) return; const b = await h.panel('The colour', 'She holds seven rolls against the window.', cols.map((q) => [q[0], ''])); if (!alive()) return; const c = await h.panel('The cloth', 'Close your eyes and touch it.', cloth.map((q) => [q[0], ''])); if (!alive()) return; T.apply({ cash: -price, rep: 1 }); const id = cuts[a][0], w = { id, c: cols[b][1], ...(cloth[c][1] ? { m: cloth[c][1] } : {}) }; T.s.x.tailor = { id, c: w.c }; T.s.me.wear = { set: w, shoes: T.s.me.wear.shoes ?? { id: 'heels' } }; h.own(id); h.changed(); ui.note('It fits nobody else', 'up'); await h.dress('set'); h.pass(-4);
  }
  /** Three storeys high: whichever of her covers she likes best. */
  async function board() {
    const l = await h.covers.best(); ui.keep = 0; ui.page('The board', `<p>${l.length ? 'June has the glue ready. Which one goes up?' : 'June has the glue ready, but there is no cover yet. Sit for a magazine first.'}</p><div class="pf cov">${l.map((p) => `<button data-a="u:${p.id}"><img alt="" src="${p.thumb}"><div>${esc(p.title)}</div></button>`).join('')}</div>`, { u: async (id) => { T.s.x.board = id; await hang(); h.redo(); ui.note('Forty metres up, slightly crooked', 'up'); T.apply({ fame: T.flag('board_up') ? 0 : 3, board_up: true }); h.hub(); } }, h.hubBack);
  }
  async function hang() { const id = T.s?.x?.board, p = id && await album.full('photos', id); if (!p) { billboard(null); return; } await new Promise((r) => { const im = new Image(); im.onload = () => { billboard(im); r(); }; im.onerror = r; im.src = p.img; }); }

  // ---------------------------------------------------------------- the page behind "Go out", and the planner abroad
  function outPage(back) {
    ui.keep = 0; const card = (a, n, t, on = true) => `<button class="job ${on ? 'open' : ''}" data-a="${a}" ${on ? '' : 'disabled style="opacity:.5"'}><b>${n}</b><span>${t}</span></button>`; ui.page('Out and about', `<div class="jobs">${card('shop', 'Shopping with the girls', 'Try things on, pose, dance, photos, films, presents')}${card('covers', 'Magazine covers', 'Eighteen titles. Choose the pose, the clothes and the layout')}${card('clients', 'Private showings', clientsOpen() ? 'Demanding people, in their own houses' : 'Somebody will have to hear of her first', clientsOpen())}${card('travel', 'Travel', 'Moscow, Tokyo, Los Angeles, Mexico, Rio, New York, Shanghai')}${card('dance', 'Dance somewhere', 'Any dance, any place, by herself. The pole, too')}${card('girls', 'Portfolios', 'The photos, covers and films of every girl')}${card('album', 'Album', 'Endings, scenes, photos and films')}${card('map', 'Map', 'Roads taken')}${two.on() ? card('two', 'Two at once', `Week ${two.weeks()}. What it brings, and what it costs`) : ''}</div>`, { shop: () => together(() => outPage(back)), covers: () => h.covers.page(() => outPage(back)), clients: () => clientPage(() => outPage(back)), travel: () => travelPage(() => outPage(back)), dance: () => h.go(() => alone()), girls: () => h.albumPage('girls', () => outPage(back)), two: () => two.page(() => outPage(back)), album: () => h.albumPage('ends', () => outPage(back)), map: () => h.albumPage('map', () => outPage(back)) }, back);
  }
  /** An evening of dancing alone, any style. */
  async function alone(set) {
    const places = [['club', 'The Neon', 'Lights, a brass pole, strangers'], ['bar', 'The Halfway', 'Gus holds the door'], ['beach', 'The beach', 'Nobody, and the sea'], ['penthouse', 'Somebody’s penthouse', 'A party she was half invited to'], ['loft', 'At home', 'In front of the big window']]; const p = set ? [set] : places[await h.panel('Where?', 'By herself tonight, and no hurry.', places.map((q) => [q[1], q[2]]))]; if (!alive()) return; const st = await style('dance_pole', 'What does she dance?'); if (!alive()) return; h.sober();
    const r = await work({ id: '__alone', n: STYLES[st][0], type: 'dance', by: 'bruno', goal: { set: p[0], steps: st, moves: 12, score: 44 } }); if (!r || !alive()) return; T.apply(r.pass ? { charm: 1, energy: -10, ...(p[0] === 'club' || p[0] === 'penthouse' ? { fame: 1, heat: st === 'dance_pole' || st === 'dance_low' ? 4 : 2, cash: 60 + Math.round(r.score) } : p[0] === 'bar' ? { cash: 40 + Math.round(r.score / 2), friend_gus: 1 } : { heat: -4, energy: 6 }) } : { energy: -10 }); h.pass(0);
  }
  async function style(asked, title = 'Which dance?') { const l = Object.keys(STYLES).filter((k) => two.on() || k !== 'dance_sway').sort((a, b) => (b === asked) - (a === asked)); return l[await h.panel(title, asked && title === 'Which dance?' ? 'What they asked for comes first. She decides.' : 'Whatever the feet want.', l.map((k) => [STYLES[k][0], STYLES[k][1]]))]; }
  function buttons() {
    const c = C(), done = T.flag(DONE_CITY[city()]), pz = pazOk() && !T.flag('paz_abroad'); return [['work', 'Work', `${h.jobsHere()} jobs`, h.jobsHere()], ['party', 'Party', 'the local way', T.s.seen[c.story[0].scene]], ['date', 'Date', h.people('date').length || 'nobody yet', h.people('date').length], ['only', c.only[0] === 'wish' ? 'Cards' : c.only[1], c.only[2], T.s.seen[c.story[Math.min(1, c.story.length - 1)].scene]], ['clients', 'Client', c.client ? name(c.client) : '', clientsOpen()], ['covers', 'Covers', 'magazines', 1], ...(c.body ? [['shop:surgery', 'Clinic', name(c.doctor), T.s.seen[c.story[0].scene]]] : [['together', 'Photos', 'with the girls', 1]]), ['mirror', 'Mirror', 'her look', 1], ['rest', 'Rest', '+energy', 1], pz ? ['paz', 'Send for Paz', 'your sister', 1] : ['together', 'Photos', T.flag('paz_abroad') ? 'Paz is here' : 'with the girls', 1], ['log', 'Phone', 'people', 1], ['home', 'Fly home', done ? 'until next time' : 'the story waits', 1]].filter((b, i, l) => l.findIndex((q) => q[0] === b[0]) === i);
  }
  const map = { party: () => h.go(async () => { const c = C(); const i = await h.panel(`A night out in ${c.n}`, c.line, [['See who is there', 'The usual crowd'], ['Dance by herself', 'Any style, the pole too']]); if (i === 1) return alone('club'); if (!await h.play(c.party) || !alive()) return; T.apply({ charm: 1 }); h.pass(-12); }), only: () => only(), clients: () => clientPage(h.hubBack), covers: () => h.covers.page(h.hubBack), together: () => together(h.hubBack, { set: C().set, time: city() === 'la' ? 'day' : 'evening', title: 'A free hour', name: C().n, shop: false, line: 'Whoever has time, the best light of the day, a camera.' }), paz: () => h.go(() => invitePaz()), home: () => h.go(() => home()) };
  const hint = () => { const c = C(), s = c.story.find((q) => !T.s.seen[q.scene]); if (!s) return 'Everybody here knows your name now. Come back whenever you like.'; const m = SC.MISSIONS.filter((q) => q.city === city() && !q.gig && !T.s.done[q.id] && T.test(q.need)); return m.length ? `${m[0].n}: ${m[0].brief}` : T.test(s.need) ? 'Something is about to happen. Give it half a day.' : c.line; };
  return { use, wish, wishText, city, C, events, outPage, clientPage, together, travelPage, buttons, map, hint, before, style, alone, hang, pazOk, clientsOpen, showing, fly, home, meetTwo, EVES, cityOk: (id) => { const w = Object.entries(CITIES).find(([, c]) => c.loves.includes(id)); return w ? w[0] === city() : !city(); } };
}
