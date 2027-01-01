// localStorage persistence (prefix "sled.") — all access wrapped in try/catch
const P = 'sled.';
export function load(k, d) { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
export function save(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }
export const S = {
  best: Math.floor(load('best', 0)), coins: load('coins', 0), mute: load('mute', false), quality: load('quality', 'high'),
  char: load('char', 'pip'), sled: load('sled', 'classic'), owned: load('owned', ['pip', 'classic']),
  music: load('music', true), autoQ: load('autoQ', true),
  missions: load('missions', null), multLevel: load('multLevel', 0), tutorial: load('tutorial', 0), runs: load('runs', 0),
  bestDist: load('bestDist', 0), up: load('up', null), daily: load('daily', null), streak: load('streak', null), village: load('village', null), taught: load('taught', 0),
};
let frozen = false; export function noSave() { frozen = true; }   // demo and test pages never touch the player's progress
export function persist() { if (!frozen) for (const k in S) save(k, S[k]); }
