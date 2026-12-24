// bench pictures (dev only): run() saves faces, sets and a mix of the wardrobe through the local image receiver
export async function run() {
  const W = __W.WARDROBE, S = __W.SETS, F = { g: 'f', top: 'racerback', bottom: 'denim', shoes: 'runner' }, M = { g: 'm', top: 'tank', bottom: W.m.bottom[1].id, shoes: W.m.shoes[0].id }, c = [1, 3, 2, 0];
  const f = [{ ...F, skin: 1, hair: 0, face: 0, color: 3 }, { ...F, top: 'jersey', bottom: 'legging', skin: 2, hair: 2, face: 1, color: 1 }, { ...F, top: 'coast', bottom: 'pants', skin: 4, hair: 5, face: 2, color: 0 }], m = [{ ...M, skin: 1, hair: 0, face: 0, color: 1 }, { ...M, top: 'jersey', bottom: 'baggy', skin: 2, hair: 1, face: 1, color: 3 }, { ...M, top: 'vest', bottom: 'denim', skin: 0, hair: 2, face: 2, color: 3 }];
  for (const [n, a] of [['f', f], ['m', m]]) { __show(a, { w: 1500, h: 800, H: 0.42, cy: 1.58, gap: 0.27 }); await __save(`c_${n}.jpg`); }
  const o = { w: 1900, h: 760, gap: 0.6, H: 2, cy: 0.95 }, mix = W.f.top.map((p, i) => ({ g: 'f', top: p.id, bottom: W.f.bottom[i % W.f.bottom.length].id, shoes: W.f.shoes[i % W.f.shoes.length].id, hair: i % 10, color: c[i % 4], skin: i % 7, face: i % 3 }));
  __show(S.f.map((x) => ({ g: 'f', set: x.id, hair: 0, color: 3, skin: 1 })), o); await __save('sets_f.jpg'); __show(S.f.map((x) => ({ g: 'f', set: x.id, hair: 0, color: 3, skin: 1 })), { ...o, yaw: 2.6 }); await __save('sets_fb.jpg');
  __show(mix.slice(0, 9), o); await __save('w1.jpg'); __show(mix.slice(9), o); await __save('w2.jpg');
  __show([...S.m.map((x) => ({ g: 'm', set: x.id, hair: 1, color: 3, skin: 1 })), ...W.m.top.map((p, i) => ({ g: 'm', top: p.id, bottom: W.m.bottom[i].id, shoes: W.m.shoes[i].id, hair: i, color: c[i], skin: i, face: i % 3 }))], { ...o, gap: 0.66, H: 2.2 }); await __save('men.jpg');
  return JSON.stringify([S.f.map((x) => x.id), S.m.map((x) => x.id)]);
}
