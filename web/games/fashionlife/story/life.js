// The rules of the living part: the week and its clashes, who doubts her and what she told them, romances that cool, Cassandra's moves,
// clothes, mishaps, practice and the map of the story. The words are in script4.js. Everything it remembers lies in the save as S.story.x.
import { FORKS, HELLO, HELLO_BACK, INVITE, EXCUSE, TALKS, LOVE, DOUBTERS, CASSANDRA, MISHAPS, STATES, STYLE_ASK } from './script4.js';
import { PIECE } from '../pieces.js';
import { Director } from './engine.js';
import { esc, money } from './screens.js';

const rnd = Math.random, pick = (l) => l[Math.floor(rnd() * l.length)], mix = (l) => [...l].sort(() => rnd() - 0.5), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], dayName = (d) => DAYS[(d + 3) % 7];
const FRIENDS = ['lola', 'vesna', 'ruby', 'yuna', 'lexi', 'tess'], DONE = { spoke_for_ruby: ['ruby', 'defended'], accused_vesna: ['vesna', 'hurt'], accused_lexi: ['lexi', 'hurt'], betrayed_lola: ['lola', 'hurt'] }, ACT = { stood: 'crossed', bribed: 'shrug', defended: 'nod', lied: 'think', kept: 'laugh', kind: 'shy', hurt: 'crossed', truth: 'nod' };
const DAILY = /^(date_|friend_|party_|par_|charm_|rest_|rand_|eve_|hang_|wit_|gig_|sign_|exp_|foil_|dan_|__buy)/, STEP = [3, 7, 12];

/** h: what the story lends: { T, SC, S, ui, dir, album, lovers(), gigs(), side(), play, pass, party, mission, unlock, watching() } */
export function createLife(h) {
  const { T, SC, S, ui, dir } = h, x = () => { const s = T.s; return (s.x ??= { last: {}, plans: [], ali: {}, mast: {}, at: {}, rang: {}, asked: {} }); }, now = () => T.s.day * 2 + T.s.night, name = (id) => SC.CAST[id]?.n.split(' ')[0] ?? id, met = (id) => (x().last[id] != null) || Object.keys(T.s.seen).some((k) => SC.SCENES[k] && Director.people(SC.SCENES[k].beats).has(id)), stat = (k, v) => { T.s.stats[k] = v; };
  const doubt = (id, n) => { const k = 'doubt_' + id; stat(k, clamp((T.s.stats[k] ?? 0) + n, 0, 100)); }, deed = (id, what) => { T.s.flags['deed_' + id] = what; x().at[id] = now(); }, loves = () => h.lovers().filter((id) => LOVE[id]);

  // ---------------------------------------------------------------- every change of the story passes here
  const raw = T.apply.bind(T); let deep = 0;
  T.apply = (e) => {
    raw(e); if (!e || !T.s || deep) return; deep = 1;
    for (const [k, v] of Object.entries(e)) {
      const i = k.indexOf('_'), who = k.slice(i + 1); if (k.startsWith('doubt_')) stat(k, clamp(T.s.stats[k] ?? 0, 0, 100)); else if (k.startsWith('deed_')) x().at[who] = now(); else if (k.startsWith('hush_') && HELLO[who]) { const d = { money: 'bribed', favour: 'kind', truth: 'truth' }[v]; if (d) deed(who, d); } else if (DONE[k] && v === true) deed(...DONE[k]); else if (k.startsWith('friend_') && HELLO[who] && !e['deed_' + who]) { if (v >= 2) deed(who, 'kind'); else if (v <= -2) deed(who, 'hurt'); }
      if (k === 'parted' && v) { Object.assign(T.s.flags, { ['hurt_' + v]: true, ['affair_' + v]: false, parted: '' }); if (T.s.flags.partner === v) T.s.flags.partner = 'none'; for (const q of ['love_', 'doubt_']) stat(q + v, 0); ui.note(`${esc(name(v))} and she: over`, 'dn'); }
      if (k === 'wild' && v > 0 && !T.flag('expecting')) x().drunk = now(); if (!h.watching() && FORKS.some((f) => f.k === k && f.o[v])) { const l = ((S.storyMap ??= {})[k] ??= []); if (!l.includes(String(v))) l.push(String(v)); }
    } deep = 0; T.save();
  };

  // ---------------------------------------------------------------- what the clothes say
  function look(w = T.s.me.wear) {
    let e = 0, s = 0, f = 0, sp = 0, cs = 0; for (const q of Object.values(w ?? {})) { const p = PIECE[q?.id]; if (!p || p.slot === 'shoes') continue; const k = p.slot === 'set' ? 1.35 : 0.7; e += p.st[0] * k; sp += p.st[1] * k; s += p.st[3] * k; cs += p.st[4] * k; f = Math.max(f, p.f); }
    return f >= 2 && e >= 1.8 && e >= s * 0.62 ? 'gala' : s >= 2.1 && s > cs ? 'daring' : s < 1.25 && e + cs + sp > 0 ? 'discreet' : 'casual';
  }
  const get = T.get.bind(T); T.get = (k) => (k === 'look' ? look() : get(k));
  dir.bump = () => { const s = T.s; if (!s) return 0; const f = s.flags; if (f.pregnant) return 1; if (f.baby) return 0; if (f.expecting) return clamp(0.34 + 0.05 * (s.day - (s.since.expecting ?? s.day)), 0.34, 0.86); return s.ch >= 5 && (s.stats.drift ?? 0) >= 7 && Object.keys(s.seen).some((k) => k.startsWith('sign_')) ? 0.14 : 0; };

  // ---------------------------------------------------------------- the first words of somebody who remembers
  let greeted = null; const newScene = (id) => { greeted = new Set(); const q = SC.SCENES[id]; if (q && !/^(who_|__)/.test(id)) for (const p of Director.people(q.beats)) if (p !== 'me') x().last[p] = T.s.day; };
  dir.hello = (id, scene) => {
    if (!DAILY.test(scene ?? '') || !greeted || greeted.has(id)) return null; greeted.add(id); const d = T.s.flags['deed_' + id], line = HELLO[id]?.[d]; if (!line || (x().at[id] ?? 0) >= now()) return null; T.s.flags['deed_' + id] = ''; const sad = ['stood', 'lied', 'hurt'].includes(d), k = (LOVE[id] && (T.s.stats['love_' + id] ?? 0) > 0 ? 'love_' : 'friend_') + id;
    return [['say', id, line, ACT[d]], ...(sad ? [['choice', HELLO_BACK.map((o) => ({ t: o.t, fx: o.fx.friend ? { [k]: 1 } : o.fx, beats: [['do', 'me', o.beats]] }))]] : [])];
  };

  // ---------------------------------------------------------------- the week
  const panel = (title, text, rows) => new Promise((r) => { ui.keep = 0; ui.top(null); ui.over(`<div class="done p"><div><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="jobs">${rows.map(([n, t], i) => `<button class="job open" data-a="go:${i}"><b>${esc(n)}</b><span>${esc(t ?? '')}</span></button>`).join('')}</div></div></div>`, { go: (i) => { ui.clear(); r(+i); } }); });
  function invite() {
    const s = T.s, q = x(), day = s.day + 2, l = []; const love = loves().filter((id) => !(id === 'dario' && T.flag('dario_gone'))).sort((a, b) => (q.last[a] ?? 0) - (q.last[b] ?? 0)), pals = FRIENDS.filter((id) => met(id) && T.get('friend_' + id) >= 0 && !(id === 'lola' && T.flag('betrayed_lola')) && !love.includes(id)).sort((a, b) => (q.last[a] ?? 0) - (q.last[b] ?? 0));
    const line = (k, who) => pick(INVITE[k]).replace('{who}', name(who)); if (love[0]) l.push({ kind: 'date', who: love[0], text: line('date', love[0]) }); if (love[1] && rnd() < 0.55) l.push({ kind: 'date', who: love[1], text: line('date', love[1]) });
    const w = pick(h.gigs().filter((m) => ['show', 'shoot', 'live', 'dance'].includes(m.type)) ), more = mix([...(pals[0] ? [{ kind: 'friend', who: pals[0], text: line('friend', pals[0]) }] : []), { kind: 'party', text: line('party') }, ...(w ? [{ kind: 'work', id: w.id, who: w.by, text: line('work') }] : [])]); while (l.length < 2 && more.length) l.push(more.pop()); if (rnd() < 0.4 && more.length) l.push(more.pop());
    for (const p of l) q.plans.push({ ...p, day }); q.clash = s.day + 5 + Math.floor(rnd() * 3); ui.note(`${dayName(day)}: ${l.length} invitations`, 'up');
  }
  const linked = (a, b) => TALKS.some(([p, q]) => (p === a && q === b) || (p === b && q === a)), heart = (id) => (loves().includes(id) ? 'love_' : 'friend_') + id;
  /** She was asked by several and can only be in one place. The rest want to hear why. */
  async function excuse(id, went) {
    const q = x(), ks = Object.keys(EXCUSE), k = ks[await panel(`What does ${name(id)} hear?`, went ? 'She has to remember what she says now.' : 'She is staying in. That needs a reason, too.', ks.map((e) => EXCUSE[e]))]; const lover = heart(id).startsWith('love_');
    if (k === 'none') { deed(id, 'stood'); T.apply({ [heart(id)]: -1 }); doubt(id, 10); return; } if (k === 'truth') { deed(id, 'truth'); if (went?.kind === 'date' && lover) { T.apply({ [heart(id)]: -1 }); doubt(id, 22); } else doubt(id, -10); return; }
    if (k === 'work' && went?.kind === 'work') { doubt(id, -4); return; } const old = q.ali[id]; q.ali[id] = { kind: k, day: T.s.day }; if (old?.kind === k && T.s.day - old.day < 12) doubt(id, 12); else doubt(id, 6);
    for (const [o, a] of Object.entries(q.ali)) if (o !== id && a.day === T.s.day && a.kind !== k && linked(o, id)) { doubt(id, 18); doubt(o, 18); ui.note(`${esc(name(o))} and ${esc(name(id))} talk to each other`, 'dn'); } if (went?.kind === 'party' && k !== 'work' && rnd() < 0.5) { doubt(id, 22); ui.note('Somebody posted a picture of the party', 'dn'); }
  }
  async function tonight(due) {
    const q = x(), i = await panel(`Tonight, ${dayName(T.s.day)}`, due.length > 1 ? `${due.length} places, one of her. Whom does she let down?` : 'She said maybe. Now it is tonight.', [...due.map((p) => [p.text, p.kind === 'date' ? 'A date' : p.kind === 'friend' ? 'A friend' : p.kind === 'party' ? 'A party' : 'Work, paid']), ['Stay in', 'Sofa, soup, phone face down']]), went = due[i]; q.plans = q.plans.filter((p) => p.day > T.s.day);
    for (const p of due) if (p !== went && p.who && p.who !== went?.who) { if (p.kind === 'work') { T.apply({ rep: -2 }); ui.note(`${esc(name(p.who))} had to find somebody else`, 'dn'); } else await excuse(p.who, went); } if (went?.who && went.kind !== 'work' && due.length > 1) deed(went.who, 'kept');
    if (!went) { T.apply({ heat: -6 }); h.pass(30); return; } if (went.kind === 'party') return h.party(); if (went.kind === 'work') { const m = h.gigs().find((g) => g.id === went.id); if (!m) return h.pass(-6); await h.mission(m); delete T.s.done[m.id]; return; } await evening(went.kind, went.who);
  }
  const less = (l) => { l = l.filter((k) => SC.SCENES[k]); const n = Math.min(...l.map((k) => T.s.seen[k] ?? 0)); return pick(l.filter((k) => (T.s.seen[k] ?? 0) === n)); };
  /** A date or an evening with a friend: the written ones first, then the ordinary ones, which are the point. */
  async function evening(kind, id) {
    const scene = h.fresh(kind, id) ?? less(kind === 'date' ? ['eve_din_' + id, 'eve_dan_' + id, 'eve_sea_' + id] : ['hang_' + id]) ?? h.again?.(kind, id); if (scene && !await h.play(scene)) return; if (kind === 'date') dated(id); h.pass(-6);
  }
  /** Somebody saw it, and somebody knows somebody. */
  function dated(id) { const q = x(); q.last[id] = T.s.day; doubt(id, -6); T.s.gossip = 1; const l = loves(); for (const o of l) if (o !== id) doubt(o, (l.length > 2 ? 8 : 4) + (linked(o, id) ? 8 : 0)); }
  const wonders = (id) => { const d = T.get('doubt_' + id); return d >= 65 ? 'Checking her story' : d >= 40 ? 'Has begun to wonder' : d >= 15 ? 'Raised an eyebrow' : ''; };
  function week(back) {
    const s = T.s, q = x(), row = (d) => { const l = q.plans.map((p, i) => [p, i]).filter(([p]) => p.day === d), rent = d % 6 === 0; return `<div class="row2 ${l.length > 1 ? 'clash' : ''}"><div><b>${d === s.day ? 'Today' : dayName(d)}</b>${l.map(([p, i]) => `<p>${esc(p.text)} <button class="btn" data-a="no:${i}">Cancel</button></p>`).join('') || '<p>Nothing yet</p>'}${rent ? '<p>The rent is due</p>' : ''}${q.move?.known && q.move.day === d ? '<p>Cassandra makes her move</p>' : ''}</div></div>`; };
    ui.keep = 0; ui.page('The week', `<p>Evenings that ask for her. Two on one night, and somebody is let down.</p>${Array.from({ length: 6 }, (_, i) => row(s.day + i)).join('')}<p class="note">Cancelling early costs little. An excuse has to be the same one the next time somebody asks.</p>`, { no: (i) => { const p = q.plans[+i]; q.plans.splice(+i, 1); if (p?.who) doubt(p.who, 3); T.save(); week(back); } }, back);
  }

  // ---------------------------------------------------------------- Cassandra
  const hunting = () => T.flag('cas_met') && !T.flag('cas_done') && !['truce', 'ally'].includes(T.flag('cassa'));
  function plot() {
    const q = x(), l = []; const jobs = [...h.side().filter((m) => m.type !== 'date' && m.type !== 'surgery' && m.by !== 'cassandra'), ...h.gigs()], pals = FRIENDS.filter((id) => met(id) && T.get('friend_' + id) >= 1), love = loves().filter((id) => id !== 'cassandra'); if (jobs.length) l.push({ kind: 'job', id: pick(jobs).id }); if (pals.length) l.push({ kind: 'friend', who: pick(pals) }); if (love.length) l.push({ kind: 'lover', who: pick(love) }, { kind: 'lover', who: pick(love) }); l.push({ kind: 'secret' });
    const c = l.filter((m) => m.kind !== q.lastMove); q.move = { ...pick(c.length ? c : l), day: T.s.day + 3 }; q.lastMove = q.move.kind;
  }
  async function strike() {
    const q = x(), m = q.move; q.move = null; q.nextMove = T.s.day + 4 + Math.floor(rnd() * 3); if (m.trap) return h.play('cas_trap'); if (m.stopped) return h.play('foil_' + m.kind);
    if (m.kind === 'job') { q.taken = { id: m.id, until: T.s.day + 4 }; return h.play('cas_job'); } if (m.kind === 'friend') { T.apply({ ['friend_' + m.who]: -1 }); doubt(m.who, 12); return h.play('tempt_' + m.who); } if (m.kind === 'lover' && loves().includes(m.who)) { T.apply({ ['love_' + m.who]: -1 }); doubt(m.who, 10); return h.play('steal_' + m.who); } return h.play('cas_secret');
  }
  function rival(back) {
    const q = x(), m = q.move, f = T.flag('cassa'), who = m?.who && name(m.who), A = []; if (m?.known && !m.stopped) {
      if (m.kind === 'job') A.push(['dawn', 'Be there first, at six', 'Costs 14 energy'], ...(T.get('charm') >= 4 ? [['ring', 'Ring the client and be charming', 'Costs a little gossip']] : [])); if (m.kind === 'friend') A.push(['friend', `Ring ${who} before she does`, 'Costs 6 energy']); if (m.kind === 'secret') A.push(['buy', 'Buy the secret first', 'Costs $250'], ['tell', 'Say it out loud myself', 'Costs some reputation']); if (m.kind === 'lover') A.push(['date', `Take ${who} out tonight`, 'Takes the evening']); if (T.flag('cas_known') && T.get('charm') >= 6 && !T.s.seen.cas_trap) A.push(['trap', 'Let her find something that isn’t true', 'Costs $60 and a straight face']); }
    const text = f === 'ally' || f === 'truce' ? 'She has stopped working against you. Now and then a door opens, and it smells of plums.' : f === 'loyal' ? 'She is back in his office.' : f === 'free' ? 'She has a flat, a bath and no telephone.' : f === 'owner' ? 'She runs the agency now.' : !m ? 'She is quiet. That is never the same as resting.' : m.stopped ? 'You got there first. She doesn’t know it yet.' : m.known ? { job: 'She is after your next job.', friend: `She has sent ${who} a present.`, secret: 'She is buying something that is true about you.', lover: `She has asked ${who} to dinner.` }[m.kind] + ` You have until ${dayName(m.day)}.` : 'She has been seen putting on lipstick at an odd hour.';
    ui.keep = 0; ui.page('Cassandra', `<p>${text}</p>${A.map(([k, n, t]) => `<div class="row2"><div><b>${esc(n)}</b><p>${esc(t)}</p></div><button class="btn hot" data-a="do:${k}">Do it</button></div>`).join('')}${m && !m.known && hunting() ? '<div class="row2"><div><b>Ask around</b><p>A drink for Gus, a coffee for Dot. Costs $30</p></div><button class="btn hot" data-a="do:ask">Ask</button></div>' : ''}<p class="note">${'♥'.repeat(clamp(Math.ceil(T.get('friend_cassandra')), 0, 8)) || 'She doesn’t know yet what to make of you.'}</p>`, { do: (k) => {
      const pay = (n) => { if (T.get('cash') < n) { ui.note('Not enough cash', 'dn'); return false; } T.apply({ cash: -n }); return true; }; if (k === 'ask') { if (pay(30)) { if (rnd() < 0.75) m.known = true; else ui.note('Nobody has seen a thing', ''); } } else if (k === 'dawn') { T.apply({ energy: -14 }); m.stopped = 1; } else if (k === 'ring') { T.apply({ heat: 5 }); m.stopped = 1; } else if (k === 'friend') { T.apply({ energy: -6, ['friend_' + m.who]: 1 }); m.stopped = 1; } else if (k === 'buy') { if (pay(250)) m.stopped = 1; } else if (k === 'tell') { T.apply({ rep: -3, heat: -12 }); m.stopped = 1; } else if (k === 'trap') { if (pay(60)) m.trap = m.stopped = 1; } else if (k === 'date') { m.stopped = 1; T.save(); h.go(() => evening('date', m.who)); return; } T.save(); rival(back);
    } }, back);
  }

  // ---------------------------------------------------------------- what happens by itself, at most one thing each half day
  async function events() {
    const s = T.s, q = x(), n = loves(), quiet = now() - (q.ev ?? -9) < 2; q.clash ??= s.day + 2; q.nextMove ??= s.day + 2; if (q.taken && q.taken.until <= s.day) q.taken = null; q.plans = q.plans.filter((p) => p.day >= s.day); for (const id of n) q.last[id] ??= s.day;
    if (!s.night) for (const id of DOUBTERS) if (T.s.stats['doubt_' + id]) doubt(id, n.includes(id) && T.get('heat') >= 60 ? 4 : -1);
    const due = s.night ? q.plans.filter((p) => p.day === s.day) : []; if (due.length) { await tonight(due); return true; } const on = async (id) => { q.ev = now(); await h.play(id); return true; };
    if (hunting() && q.move && s.day >= q.move.day) { q.ev = now(); await strike(); return true; } if (s.done.m_debut && s.day >= q.clash && !q.plans.length) invite(); if (quiet) return false;
    for (const c of CASSANDRA) if (!s.seen[c.scene] && T.test(c.need) && s.day >= (q.casAt ?? 0) + (c.gap ?? 0)) { q.casAt = s.day; if (c.scene === 'cas_enter') q.nextMove = s.day + 3; return on(c.scene); }
    if (hunting() && !q.move && s.day >= q.nextMove) { plot(); if (rnd() < 0.8) { q.move.known = true; const tip = 'tip_' + q.move.kind; if (!s.seen[tip]) return on(tip); ui.note(`Cassandra is up to something. You have until ${dayName(q.move.day)}`, 'dn'); } } if (['ally', 'truce'].includes(T.flag('cassa')) && s.day >= q.nextMove) { q.nextMove = s.day + 6; T.apply({ fame: 1, cash: 160 }); ui.note('Cassandra put in a word for you', 'up'); }
    const ask = DOUBTERS.filter((id) => T.get('doubt_' + id) >= 40 && s.day >= (q.asked[id] ?? -9) + 4 && met(id) && (!LOVE[id] || FRIENDS.includes(id) || n.includes(id))).sort((a, b) => T.get('doubt_' + b) - T.get('doubt_' + a))[0]; if (ask) { q.asked[ask] = s.day; const a = q.ali[ask]; Object.assign(s.flags, { said: a?.kind ?? 'none', said_day: `${dayName(a?.day ?? s.day - 1)} night`, told: '' }); await on('doubt_' + ask); const t = T.s?.flags.told; if (t) q.ali[ask] = { kind: t, day: a?.day ?? s.day - 1 }; return true; }
    for (const id of mix(n)) { const far = s.day - q.last[id]; if (id === 'dario' && T.flag('dario_gone')) continue; if (T.flag('other_' + id) && far >= 6 && T.flag('partner') !== id) { T.apply({ parted: id }); q.last[id] = s.day; continue; } if (far >= 9 && T.flag('cold_' + id) && !T.flag('other_' + id)) { s.flags['other_' + id] = true; T.apply({ ['love_' + id]: -1 }); return on('other_' + id); } if (far >= 5 && !T.flag('cold_' + id)) { s.flags['cold_' + id] = true; const l = q.last[id]; await on('cool_' + id); if (T.flag('cold_' + id)) q.last[id] = l; return true; } if (n.length > 1 && T.get('doubt_' + id) >= 28 && s.day >= (q.asked['j' + id] ?? -9) + 8 && rnd() < 0.4) { q.asked['j' + id] = s.day; return on('jeal_' + id); } } return false;
  }
  /** A short call: it does not replace an evening. */
  function ring(id) { const q = x(); if (q.rang[id] === T.s.day) return false; q.rang[id] = T.s.day; q.last[id] = Math.max(q.last[id] ?? 0, Math.min(T.s.day, (q.last[id] ?? T.s.day) + 2)); doubt(id, -5); T.save(); return true; }

  // ---------------------------------------------------------------- at work
  const level = (f) => STEP.filter((n) => (x().mast[f] ?? 0) >= n).length;
  function practise(f, q) { const m = x().mast, was = level(f); m[f] = (m[f] ?? 0) + (q > 0.8 ? 1.5 : q > 0.4 ? 1 : 0.5); const l = level(f); if (l > was) { ui.note(l === 3 ? 'A style of her own!' : l === 2 ? 'This one is getting good' : 'This pose is hers now', 'up'); if (l === 3 && !T.has('poses:' + f)) T.own('poses:' + f); } }
  const styles = () => Object.keys(x().mast).filter((f) => STYLE_ASK[f] && level(f) === 3 && (x().asked['sty_' + f] ?? -9) <= T.s.day - 3).map((f) => ({ id: 'sty_' + f, ch: 1, gig: 1, style: f, n: `Asked for by name: ${h.famName(f)}`, by: ['leo', 'otis'][f.length % 2], type: 'shoot', brief: STYLE_ASK[f], goal: { shots: 4, brief: [f, f, f, 'fashion'], score: 58 }, reward: { cash: 260 + 110 * T.s.ch, mag: 1, fame: 2, energy: -14 } }));
  /** Something goes wrong, now and then: never twice in a short time. */
  function trouble(type) { const q = x(); let l = MISHAPS.filter((m) => m.type.includes(type)); if (q.force) l = l.filter((m) => m.id === q.force); else if (rnd() > 0.24 || now() - (q.mis ?? -9) < 4 || !T.s.done.m_debut) return null; if (!l.length) return null; const fresh = l.filter((m) => m.id !== q.lastMis), m = pick(fresh.length ? fresh : l), who = m.who?.find((id) => id !== 'cassandra' || T.flag('cas_met')); q.mis = now(); q.lastMis = m.id; q.force = null; return { ...m, who, say: m.say.replaceAll('{who}', who ? name(who) : '') }; }
  /** 2: still drunk, 1: the morning after, 0: fine. Asked once, before the work. */
  function state() { const q = x(), d = q.drunk == null ? 9 : now() - q.drunk; if (q.forceState) { const v = q.forceState; q.forceState = 0; return STATES[v]; } if (d !== 1 || rnd() < 0.35 || T.flag('expecting')) return null; q.drunk = null; return STATES[T.s.night ? 2 : 1]; }
  async function afterWork(m, r) { const s = T.s; if (r.pass && s.ch >= 2 && ['show', 'shoot', 'dance'].includes(m.type) && !s.seen.mis_admirer && !m.after && (x().forceAdmirer || rnd() < 0.09)) return h.play('mis_admirer'); return true; }

  // ---------------------------------------------------------------- the map
  const found = (k, v) => (S.storyMap?.[k] ?? []).includes(v);
  async function snapshot(ch, img) { if (h.watching()) return; const all = await h.album.all('chapters'), s = T.s; for (const o of all.filter((c) => c.run === s.run && c.ch === ch && ch !== 'now')) await h.album.drop('chapters', o.id); if (all.length >= 60) await h.album.drop('chapters', all[all.length - 1].id); await h.album.put('chapters', { run: s.run, ch, name: T.name, day: s.day, state: JSON.parse(JSON.stringify(s)), img, line: [money(T.get('cash')), ...(s.ch >= 4 && T.flag('path') ? [{ run: 'runway', mag: 'magazines', inf: 'followers' }[T.flag('path')]] : []), ...loves().slice(0, 3).map(name)].join(', ') }); }
  async function mapPage() {
    if (T.s && !h.watching()) for (const f of FORKS) { const v = String(T.flag(f.k)); if (f.o[v] && !found(f.k, v)) ((S.storyMap ??= {})[f.k] ??= []).push(v); }
    const all = await h.album.all('chapters'), chapters = SC.CHAPTERS; return `<p>Every road she has taken in any life, and the ones still in the dark. Going back keeps the story you are in now.</p>${all.filter((c) => c.ch === 'now').map((c) => stop(c, 'Where you left off')).join('')}${chapters.map((c, i) => { const n = i + 1, seen = all.some((q) => q.ch === n) || (T.s?.ch ?? 0) >= n || FORKS.some((f) => f.ch >= n && S.storyMap?.[f.k]); return `<div class="mapc ${seen ? '' : 'no'}"><h3><i>${n}</i>${seen ? esc(c.n) : 'Not reached yet'}</h3>${FORKS.filter((f) => f.ch === n).map((f) => `<div class="fork"><small>${seen ? esc(f.n) : '…'}</small>${Object.entries(f.o).map(([v, t]) => { const on = found(f.k, v), here = T.s && String(T.flag(f.k)) === v; return `<span class="${on ? 'on' : ''} ${here ? 'here' : ''}">${on ? esc(t) : '?'}</span>`; }).join('')}</div>`).join('')}${all.filter((q) => q.ch === n).map((q) => stop(q, `Start of chapter ${n}`)).join('')}</div>`; }).join('')}`;
  }
  const stop = (c, n) => `<div class="tape">${c.img ? `<img alt="" src="${c.img}">` : ''}<div><b>${esc(n)}</b><p>${esc(c.name)}, day ${c.day}. ${esc(c.line)}</p></div><button class="btn" data-a="cdel:${c.id}">Delete</button><button class="btn hot" data-a="back_to:${c.id}">Go back</button></div>`;
  return { x, look, newScene, events, week, rival, evening, dated, wonders, ring, level, practise, styles, trouble, state, afterWork, snapshot, mapPage, panel, loves, linked, dayName, found, taken: (m) => x().taken?.id === m.id, called: (m) => { if (m.style) x().asked['sty_' + m.style] = T.s.day; }, canHang: (id) => (FRIENDS.includes(id) || (id === 'paz' && h.pazOk())) && met(id) && T.get('friend_' + id) >= 1 && T.s.day >= (x().last[id] ?? -9) + 2, count: () => x().plans.length, rivalOn: () => !!T.flag('cas_met'), move: () => x().move };
}
