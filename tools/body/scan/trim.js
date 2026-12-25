/** Leaves out pieces that our own cap replaces (a scalp with a picture of its own). */
export function trim(H, who) { if (who !== 'isabella') return H; const r = []; for (let t = 0; t < H.I.length; t += 3) if (H.Q[H.I[t]] === 0) r.push(H.I[t], H.I[t + 1], H.I[t + 2]); return { ...H, I: new Uint32Array(r) }; }
