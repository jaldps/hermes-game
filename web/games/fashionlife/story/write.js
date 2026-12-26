// Scenes written the way one reads them. A few signs, one thing to a line:
//   @right irina crossed      she is already there        >mid me offL     comes in          <offR irina    leaves
//   ~seatB me                 walks there                 *me dance_bar    does it           *me hug irina  the two of them
//   irina: You are late. [nod]                            (I was not.)     what she thinks   -- An hour later.   the narrator
//   #close irina   camera      !flash  effect      %soft  music      /1.2  wait      +cash=100 seen_it   remember     =scene  go on there
//   {rep>=3 !cold} ... {else} ... {/}      only then
//   ? Say yes {charm>=5} | love_x=1 =next   an answer; the lines under it, two spaces in, happen when it is given
const val = (v) => (v === undefined || v === '' ? true : v === 'no' ? false : /^-?[\d.]+$/.test(v) ? +v : v);
/** "cash=100 seen left=no" */
export const facts = (s) => Object.fromEntries(s.trim().split(/\s+/).filter(Boolean).map((q) => { const i = q.indexOf('='); return i < 0 ? [q, true] : [q.slice(0, i), val(q.slice(i + 1))]; }));
/** "love_x>=2 !hurt_x path=run own:body:curves done:m_neon look=gala" */
export function when(s) { const o = {}; for (const q of s.trim().split(/\s+/).filter(Boolean)) { let m; if ((m = q.match(/^(own|done|notdone|wearing):(.+)$/))) o[m[1]] = o[m[1]] ? [].concat(o[m[1]], m[2]) : m[2]; else if ((m = q.match(/^(\w+)(>=|<=|>|<)(-?[\d.]+)$/))) o[m[1]] = m[2] + m[3]; else if ((m = q.match(/^(\w+)=(.+)$/))) o[m[1]] = m[2]; else if (q[0] === '!') o[q.slice(1)] = false; else o[q] = true; } return o; }
function read(lines) {
  const out = [], stack = [out]; let ask = null; const add = (...b) => { stack[stack.length - 1].push(b); };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], s = raw.trim(); if (!s) continue; const w = s.slice(1).trim().split(/\s+/), c = s[0]; if (c !== '?') ask = null;
    if (c === '?') { const [head, tail = ''] = s.slice(1).split('|'), m = head.match(/^(.*?)\{([^}]+)\}\s*$/), o = { t: (m ? m[1] : head).trim() }; if (m) o.if = when(m[2]); const go = tail.match(/(?:^|\s)=(\w+)/); if (go) o.go = go[1]; const fx = tail.replace(/(?:^|\s)=\w+/, ' ').trim(); if (fx) o.fx = facts(fx); const ind = raw.search(/\S/), body = []; while (i + 1 < lines.length && (!lines[i + 1].trim() || lines[i + 1].search(/\S/) > ind)) body.push(lines[++i]); if (body.some((q) => q.trim())) o.beats = read(body); if (!ask) { ask = []; add('choice', ask); } ask.push(o); }
    else if (s === '{else}') { stack.pop(); const f = stack[stack.length - 1], b = f[f.length - 1]; stack.push(b[3]); } else if (s === '{/}') stack.pop(); else if (c === '{' && s.endsWith('}')) { const b = ['if', when(s.slice(1, -1)), [], []]; stack[stack.length - 1].push(b); stack.push(b[2]); }
    else if (c === '@') add('put', w[1], w[0], w[2] ?? 'idle'); else if (c === '>') add('enter', w[1], w[0], w[2] ?? (/L$|A$/.test(w[0]) ? 'offL' : 'offR')); else if (c === '<') add('exit', w[1], w[0]); else if (c === '~') add('walk', w[1], w[0]); else if (c === '*') add('do', w[0], w[1], ...(w[2] ? [w[2]] : []));
    else if (c === '#') add('cam', w[0], w[1]); else if (c === '!') add('fx', w[0]); else if (c === '%') add('music', w[0]); else if (c === '/') add('wait', +w[0]); else if (c === '+') add('set', facts(s.slice(1))); else if (c === '=') add('go', w[0]);
    else if (c === '(') add('think', s.replace(/^\(|\)$/g, '')); else if (s.startsWith('--')) add('narr', s.slice(2).trim());
    else { const m = s.match(/^(\w+):\s*(.*?)(?:\s*\[(\w+)\])?$/); if (!m) throw new Error('cannot read: ' + s); add('say', m[1], m[2], ...(m[3] ? [m[3]] : [])); }
  } return out;
}
/** One text with many scenes, each headed by  ## id set time  */
export function scenes(text) { const o = {}; for (const part of text.split(/^## /m).slice(1)) { const [head, ...lines] = part.split('\n'), [id, set, time] = head.trim().split(/\s+/); if (o[id]) console.warn('twice', id); try { o[id] = { set, time: time ?? 'day', beats: read(lines) }; } catch (e) { throw new Error(id + ' ' + e.message); } } return o; }
