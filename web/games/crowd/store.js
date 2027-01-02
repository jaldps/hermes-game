// localStorage persistence (prefix crowd.)
const K = 'crowd.';
function get(k, d) { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
export const store = {
  get coins() { return get('coins', 0); }, set coins(v) { set('coins', v); },
  get best() { return get('best', 0); }, set best(v) { set('best', v); },
  get owned() { return get('owned', ['sky']); }, set owned(v) { set('owned', v); },
  get skin() { return get('skin', 'sky'); }, set skin(v) { set('skin', v); },
  get hats() { return get('hats', ['none']); }, set hats(v) { set('hats', v); },
  get hat() { return get('hat', 'none'); }, set hat(v) { set('hat', v); },
  get cities() { return get('cities', ['pastel']); }, set cities(v) { set('cities', v); },
  get city() { return get('city', 'pastel'); }, set city(v) { set('city', v); },
  get quality() { return get('quality', 'high'); }, set quality(v) { set('quality', v); },
  get mode() { return get('mode', 'classic'); }, set mode(v) { set('mode', v); },
  get bestLast() { return get('bestLast', 0); }, set bestLast(v) { set('bestLast', v); },       // Last Mob wins
  get bestTrial() { return get('bestTrial', 0); }, set bestTrial(v) { set('bestTrial', v); },   // fastest time trial, seconds
  get chMiss() { return get('chMiss', 0); }, set chMiss(v) { set('chMiss', v); },   // misses in a row at the next challenge: three open the one after it
  get challenges() { return get('challenges', 0); }, set challenges(v) { set('challenges', v); }, // how many are beaten, in order
  get missions() { return get('missions', null); }, set missions(v) { set('missions', v); },
  get played() { return get('played', 0); }, set played(v) { set('played', v); },
  get wins() { return get('wins', 0); }, set wins(v) { set('wins', v); },
};
