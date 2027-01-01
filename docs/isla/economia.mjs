// Simulación de la economía de «Sobrevive a la isla». Ejecutar: node docs/isla/economia.mjs
// Es un modelo simplificado para fijar precios y ritmo ANTES de programar el juego; los jugadores son artificiales.
// Cada salida: nadar hacia fuera, pescar, volver a tierra antes que el tiburón. Con lo ganado se mejora.
export const MARES = ['Playa', 'Arrecife', 'Canal', 'Mar abierto', 'Cementerio de barcos', 'Fosa', 'Aguas del megalodón', "R'lyeh"];
export const E = {
  salida: [30, 50, 65, 75, 80, 85, 90, 90], orilla: [14, 20, 25, 30, 35, 35, 35, 35],   // segundos por salida y de gestión en la isla
  salto: 1.5,                           // al estrenar un mar se gana 1,5 veces lo que se ganaba al final del anterior
  precio: 0.6, precioNivel: 1.082,      // la primera mejora de un mar cuesta menos de una salida; subida por nivel
  nivelesMar: [16, 30, 45, 58, 70, 80, 88, 95],   // niveles de mejora que pide cada mar antes de poder cruzar
  travesia: 6,                          // la embarcación y provisiones para cruzar cuestan 6 salidas medias
  pasivo: 0.02, topeHoras: 8,           // trampas sin mejorar: 2 % de lo que se gana jugando; se acumulan como mucho 8 h
};
// Lo que aporta cada rama a una salida (todas suman; repartir da un pequeño extra, así las mezclas también sirven)
const RAMAS = {
  fuerza:    { valor: 1.0565, riesgo: 0.000, pasivo: 1.00 },    // peces grandes y peleas ganadas
  velocidad: { valor: 1.0545, riesgo: -0.0016, pasivo: 1.00 },   // más viajes, más lejos y mejores escapadas
  ingenio:   { valor: 1.0515, riesgo: -0.0012, pasivo: 1.02 },   // herramientas, señuelos y trampas
};
/** Valor base de la captura en cada mar: sigue a las mejoras, así que cruzar nunca es un paso atrás. */
export const VALOR = MARES.reduce((v, _, i) => (i ? [...v, v[i - 1] * E.salto * Math.pow(1.054, E.nivelesMar[i - 1])] : [3]), []);
export function simular({ reparto, habilidad = 0.85, sesionMin = 15, sesionesDia = 3, semilla = 1 }) {
  let r = semilla >>> 0; const azar = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
  let oro = 0, activo = 0, dias = 0, muertes = 0, salidas = 0, compras = 0, enSesion = 0, primera = 0, compras10 = 0; const filas = [];
  for (let mar = 0; mar < MARES.length; mar++) {
    const n = { fuerza: 0, velocidad: 0, ingenio: 0 }, t0 = activo, d0 = dias, m0 = muertes; let media = 0, sinComprar = 0, peor = 0, barco = false;
    while (!barco) {
      const prod = (k) => Object.keys(n).reduce((a, b) => a * Math.pow(RAMAS[b][k], n[b]), 1);
      const mezcla = 1 + 0.05 * Object.values(n).filter((v) => v >= 3).length / 3, ciclo = E.salida[mar] + E.orilla[mar];
      const base = VALOR[mar] * prod('valor') * mezcla * (0.35 + 0.75 * habilidad);   // mejor jugador = llega más lejos
      const riesgo = Math.max(0.03, (1 - habilidad) * 0.9 + n.velocidad * RAMAS.velocidad.riesgo + n.ingenio * RAMAS.ingenio.riesgo);
      salidas++; activo += ciclo; enSesion += ciclo; sinComprar += ciclo;
      if (azar() < riesgo) muertes++; else { oro += base * (0.75 + azar() * 0.5); }
      media = media ? media * 0.8 + base * 0.2 : base;
      // comprar: la rama que peor va respecto al reparto elegido
      for (;;) {
        const total = n.fuerza + n.velocidad + n.ingenio, quiere = Object.keys(reparto).sort((a, b) => n[a] / reparto[a] - n[b] / reparto[b])[0];
        const precio = E.precio * VALOR[mar] * Math.pow(E.precioNivel, total);
        if (total >= E.nivelesMar[mar]) { const c = E.travesia * media; if (oro >= c) { oro -= c; barco = true; } break; }
        if (oro < precio) break;
        oro -= precio; n[quiere]++; compras++; peor = Math.max(peor, sinComprar); sinComprar = 0;
        if (!primera) primera = activo; if (activo <= 600) compras10++;
      }
      if (enSesion >= sesionMin * 60) {       // cierra el juego: las trampas siguen, con tope
        enSesion = 0; dias += 1 / sesionesDia; const horas = Math.min(E.topeHoras, 24 / sesionesDia - sesionMin / 60);
        oro += media * (horas * 3600 / ciclo) * E.pasivo * prod('pasivo');
      }
    }
    filas.push({ mar: MARES[mar], horas: (activo - t0) / 3600, dias: dias - d0, muertes: muertes - m0, peorEsperaMin: peor / 60 });
  }
  return { filas, horas: activo / 3600, dias, muertes, salidas, compras, primeraCompraSeg: primera, compras10 };
}
const PERFILES = { Fuerza: { fuerza: 6, velocidad: 2, ingenio: 2 }, Velocidad: { fuerza: 2, velocidad: 6, ingenio: 2 }, Ingenio: { fuerza: 2, velocidad: 2, ingenio: 6 }, Equilibrado: { fuerza: 1, velocidad: 1, ingenio: 1 } };
if (import.meta.url === 'file://' + process.argv[1]) {
  const media = (f, n = 40) => { let a = 0; for (let i = 1; i <= n; i++) a += f(i * 7919); return a / n; };
  console.log('Por camino (habilidad media, 3 sesiones de 15 min al día):');
  for (const [nom, reparto] of Object.entries(PERFILES)) console.log(nom.padEnd(12), 'horas', media((s) => simular({ reparto, semilla: s }).horas).toFixed(1), 'días', media((s) => simular({ reparto, semilla: s }).dias).toFixed(0), 'muertes', media((s) => simular({ reparto, semilla: s }).muertes).toFixed(0));
  console.log('\nPor habilidad (equilibrado):');
  for (const h of [0.6, 0.75, 0.85, 0.95]) console.log(h, 'horas', media((s) => simular({ reparto: PERFILES.Equilibrado, habilidad: h, semilla: s }).horas).toFixed(1));
  console.log('\nPor mar (equilibrado):'); const N = 40, runs = Array.from({ length: N }, (_, i) => simular({ reparto: PERFILES.Equilibrado, semilla: (i + 1) * 7919 }));
  let ac = 0; MARES.forEach((m, i) => { const h = runs.reduce((a, r) => a + r.filas[i].horas, 0) / N; ac += h; console.log(m.padEnd(22), 'horas', h.toFixed(2), 'acumulado', ac.toFixed(1), 'espera máx. entre compras (min)', (runs.reduce((a, r) => a + r.filas[i].peorEsperaMin, 0) / N).toFixed(1)); });
  const av = (k) => (runs.reduce((a, r) => a + r[k], 0) / N).toFixed(1); console.log('\nfinal: peces de', VALOR.at(-1).toExponential(1), 'monedas; primera compra (s)', av('primeraCompraSeg'), '| compras en 10 min', av('compras10'), '| compras totales', av('compras'), '| salidas', av('salidas'));
}
