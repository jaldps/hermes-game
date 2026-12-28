// Profile migration: saves from before the tanks (v1) keep their progress. Each old fighter becomes one tank and each old
// perk outfit the kit with the same perk; paid outfits that have no kit are given back in coins. Pure function.
const TANK = { vela: 'falcon', brock: 'bulwark', nyx: 'tempest', kaito: 'viper', sahra: 'dunefox', bjorn: 'mammoth' };
const KIT = {
  vela_leathers: 'falcon_woodland', vela_robes: 'falcon_skywatch', vela_lagoon: 'falcon_courier', brock_beach: 'bulwark_runner', brock_iron: 'bulwark_iron', brock_brawler: 'bulwark_breach',
  nyx_robes: 'tempest_radar', nyx_shadow: 'tempest_rocketeer', nyx_crystal: 'tempest_stormplate', kaito_shinobi: 'viper_ambush', kaito_oni: 'viper_lacquer', kaito_monk: 'viper_longsight',
  sahra_ranger: 'dunefox_ranger', sahra_nomad: 'dunefox_mirage', sahra_oasis: 'dunefox_oasis', bjorn_raider: 'mammoth_fjord', bjorn_skald: 'mammoth_frost', bjorn_beach: 'mammoth_longhaul',
};
/** what the retired outfits cost, by the part of their id after the name */
const REFUND = { silk: 1000, veil: 1000, gilded: 1200, halo: 1100, patent: 1200, tear: 1100, tide: 1200 };

export function migrate(p) {
  if (p.v !== 1) return p;
  const list = (l, f) => [...new Set((Array.isArray(l) ? l : []).map(f).filter(Boolean))], tank = (id) => TANK[id] ?? null, old = Array.isArray(p.owned?.outfits) ? p.owned.outfits : [];
  const back = [...new Set(old)].reduce((s, id) => { const [who, what] = String(id).split('_'); return s + (TANK[who] && !KIT[id] ? REFUND[what] ?? 0 : 0); }, 0);
  const out = { ...p, v: 2, coins: (Number(p.coins) || 0) + back, owned: { ...p.owned, chars: list(p.owned?.chars, tank), outfits: list(old, (id) => KIT[id]) } };
  const worn = {}; for (const [who, id] of Object.entries(p.equipped?.outfit ?? {})) if (TANK[who] && KIT[id]) worn[TANK[who]] = KIT[id];
  out.equipped = { ...p.equipped, char: tank(p.equipped?.char) ?? 'falcon', outfit: worn };
  if (p.quick) out.quick = { ...p.quick, foe: tank(p.quick.foe) }; if (p.hotseat) out.hotseat = { ...p.hotseat, p2: tank(p.hotseat.p2) };
  delete out.shape; return out;
}
