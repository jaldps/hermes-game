// Saves from before the riding wardrobe (fit 0 to 2): sliders become the new four, clothes that are no longer made go back
// to the starter kit, and every coin paid for them is returned. Changes the save in place.
import { SLIDERS } from './riders/shape.js';

const PAID = {
  'f:top': { halter: 420, split: 560, corset: 700, keyhole: 640, coast: 420, racerback: 460, sunset: 540, moto: 640, vneck: 440, scoop: 480, halfzip: 620, biker: 560, plate: 760 },
  'f:bottom': { track: 240, denim: 380, sprinter: 340, sidecut: 560, lowrise: 480, micro: 520, cutoff: 460, sidetie: 600, lowshorts: 420, lowsprint: 400, lowjeans: 600, lowcargo: 620, leather: 520 },
  'f:shoes': { stiletto: 380, thigh: 620, gladiator: 520, stocking: 560, biker: 420, tall: 580, greaves: 620 },
  'm:top': { tank: 260, vest: 520, plate: 760 },
  'm:bottom': { leather: 520, denim: 460 },
  'm:shoes': { biker: 420, greaves: 620 },
};
/** complete outfits, by the part of their id after the name */
const SETS = { leathers: 350, lagoon: 750, silk: 850, gilded: 950, halo: 900, patent: 950, tear: 900, tide: 950, shadow: 900, crystal: 1000, ranger: 350, nomad: 850, oasis: 750, veil: 850, beach: 350, iron: 950, brawler: 850, shinobi: 350, oni: 1000, monk: 850, raider: 350, skald: 900 };
const ODD = { vela_robes: 800, nyx_robes: 350, bjorn_beach: 800 };
const START = { top: ['jersey', 'jersey'], bottom: ['cycle', 'track'], shoes: ['runner', 'runner'] }, KEPT = { top: ['jersey', 'crew', 'aero', 'summit'], bottom: ['cycle', 'track', 'legging', 'capri', 'pants'], shoes: ['runner', 'hightop', 'race', 'guard'] };
/** what one entry of the old `wear` list cost if it is gone (or free now) */
export function refundOf(key) {
  const [g, slot, id] = String(key).split(':'); if (slot === 'set') { return ODD[id] ?? SETS[String(id).split('_')[1]] ?? 0; }
  return PAID[g + ':' + slot]?.[id] ?? 0;
}
export function restyle(o, fit) {
  const wear = [...new Set(Array.isArray(o.wear) ? o.wear : [])].map((k) => (!fit && k === 'f:bottom:denim' ? 'f:bottom:cutoff' : k));   // before fit 1 that id named other shorts
  for (const k of wear) o.coins += refundOf(k); o.wear = wear.filter((k) => { const [, slot, id] = k.split(':'); return !refundOf(k) && KEPT[slot]?.includes(id); });
  for (const g of ['f', 'm']) {
    const L = o.looks[g], b = L.body ?? {}, top = fit === 1 ? 1 : 1.4, v = (k) => Math.min(1, Math.max(0, (Number(b[k]) || 0) / top)), was = 'build' in b ? b : Object.keys(b).length ? { build: v(g === 'f' ? 'bust' : 'muscle'), shoulders: v('shoulders'), waist: 1 - v('waist'), hips: v('hips'), legs: v(g === 'f' ? 'thighs' : 'legs') } : {};
    L.body = Object.fromEntries(SLIDERS[g].map(([k]) => [k, +(was[k] ?? 0.5).toFixed(2)])); delete L.set;
    for (const s in START) if (!KEPT[s].includes(L[s])) L[s] = START[s][g === 'f' ? 0 : 1];
  }
  o.fit = 3; return o;
}
