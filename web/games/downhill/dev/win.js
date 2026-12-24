// dev only: ride to the finish as g, force a win and save frames of the winner's scene as one sheet
export async function frames(g, name, times, look = null) {
  const G = __game, wait = (ms) => new Promise((k) => setTimeout(k, ms)); if (G.mode !== 'menu') { G.act('menu'); await wait(1500); } if (G.S.g !== g) G.act('gender', g); if (look) { Object.assign(G.S.looks[g], look); G.act('tab', 'race'); G.act('gender', g === 'f' ? 'm' : 'f'); G.act('gender', g); } G.act('play'); await wait(4500);
  G.run(5); for (let i = 0; i < 14000 && !G.race.over; i++) G.race.tick(1 / 60, null); Object.defineProperty(G.race, 'place', { get: () => 1, configurable: true }); G.run(9, () => G.mode === 'win');
  const cv = document.getElementById('cv'), W = 414, H = 896, o = document.createElement('canvas'); o.width = W * times.length; o.height = H; const c = o.getContext('2d'); let t = 0; for (let i = 0; i < times.length; i++) { G.run(times[i] - t); t = times[i]; c.drawImage(cv, i * W, 0, W, H); }
  const b = await new Promise((k) => o.toBlob(k, 'image/jpeg', 0.88)); await fetch('http://localhost:8081/' + name, { method: 'POST', body: await b.arrayBuffer() }); return [G.mode, G.race.order.map((r) => r.name + r.rider.g).join()];
}
