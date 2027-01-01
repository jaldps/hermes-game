const ES = {
  title: 'Sobrevive a la isla', sub: 'Sin comida. Sin barco. No estás solo en el agua.', start: 'Empezar', cont: 'Continuar', sea: 'Al mar', who_m: 'Él', who_f: 'Ella',
  m: 'm', record: 'Récord', streak: 'Salidas seguidas con vida', coins: 'monedas', full: 'Bolsa llena. ¡A tierra!', bait: 'Soltar pez', eat: 'Comer',
  h_swim: 'Arrastra el dedo para nadar', h_slow: 'Despacio no se asustan', h_back: 'Ya tienes uno. ¿Otro más, o vuelves a la orilla?', h_home: 'Baja hasta la arena para salvar lo que llevas', h_fight: '¡Tira al lado contrario!', h_fast: 'Arrastra a fondo para nadar a tope', h_smell: 'Los peces huelen, y el olor lo atrae', h_bait: 'Suelta un pez: irá a por él', h_tired: 'Sin aire. Afloja un momento',
  fin: '¡TIBURÓN!', fin2: 'Vuelve a tierra', sink: '¡LA ALETA SE HUNDIÓ!', sink2: 'Viene a por ti', dodge: '¡Lo esquivaste!', distracted: 'Va a por el pez', escaped: 'Se escapó', goal: '¡Llegaste a la boya!', goal2: 'Hasta aquí llega el primer mar',
  open: 'Toca para abrirlo', inside: 'Tenía algo dentro', lucky: '¡Qué barriga!', empty: 'Vuelves con las manos vacías', close: '¡Por los pelos!', home: 'A salvo', haul: 'Dentro había', go_shop: 'Ponerme más fuerte',
  camp: 'Campamento', max: 'Al máximo', dead: 'Te atrapó', dead_far: 'a {m} m de la orilla', lost: 'Perdiste {n} peces y unas {c} monedas', lost1: 'Perdiste 1 pez y unas {c} monedas', lost0: 'No llevabas nada encima', keep: 'Conservas tus mejoras y tus monedas', wake: 'Despertar en la arena', streakWas: 'Saliste con vida {n} veces seguidas',
  tip_smell: 'Llevabas mucho pescado. Cuanto más cargas, más hueles.', tip_bait: 'Podías soltarle un pez para distraerlo.', tip_far: 'Cuando veas la aleta, ya deberías estar volviendo.', tip_dodge: 'Cerca de ti gira mal: cámbiale el rumbo en el último momento.',
  pause: 'Pausa', resume: 'Seguir', exit: 'Salir del juego', sound: 'Sonido', on: 'Sí', off: 'No', quality: 'Gráficos', high: 'Altos', low: 'Ligeros', mood: 'Tiburón', calm: 'Tranquilo', normal: 'Normal', fierce: 'Feroz', body: 'Personaje', leave: 'Si sales ahora pierdes lo que llevas', current: 'Corriente',
  arms: 'Brazos', legs: 'Piernas', lungs: 'Pulmones', bag: 'Bolsa', knife: 'Cuchillo', eyes: 'Vista',
  d_arms: 'Ganas antes las peleas', d_legs: 'Nadas más rápido', d_lungs: 'Aguantas más a tope', d_bag: 'Llevas un pez más', d_knife: 'Sacas más monedas', d_eyes: 'Ves antes al tiburón',
  sardine: 'Sardina', mullet: 'Lisa', snapper: 'Pargo', grouper: 'Mero',
};
const EN = {
  title: 'Survive the Island', sub: 'No food. No boat. And something in the water.', start: 'Start', cont: 'Continue', sea: 'Into the sea', who_m: 'Him', who_f: 'Her',
  m: 'm', record: 'Record', streak: 'Trips survived in a row', coins: 'coins', full: 'Bag full. Back to land!', bait: 'Drop fish', eat: 'Eat',
  h_swim: 'Drag your finger to swim', h_slow: 'Go slowly and they stay', h_back: 'You have one. Another, or back to shore?', h_home: 'Swim down to the sand to keep your catch', h_fight: 'Pull the other way!', h_fast: 'Drag all the way to sprint', h_smell: 'Fish smell, and the smell attracts it', h_bait: 'Drop a fish: it will go for that', h_tired: 'Out of breath. Ease off a little',
  fin: 'SHARK!', fin2: 'Get back to land', sink: 'THE FIN WENT DOWN!', sink2: 'It is coming for you', dodge: 'You dodged it!', distracted: 'It goes for the fish', escaped: 'It got away', goal: 'You reached the buoy!', goal2: 'The first sea ends here',
  open: 'Tap to open it', inside: 'Something was inside', lucky: 'What a belly!', empty: 'You return empty-handed', close: 'That was close!', home: 'Safe', haul: 'Inside there were', go_shop: 'Get stronger',
  camp: 'Camp', max: 'Maxed', dead: 'It got you', dead_far: '{m} m from the shore', lost: 'You lost {n} fish and about {c} coins', lost1: 'You lost 1 fish and about {c} coins', lost0: 'You were carrying nothing', keep: 'You keep your upgrades and coins', wake: 'Wake up on the sand', streakWas: 'You made it back {n} times in a row',
  tip_smell: 'You carried a lot of fish. The more you carry, the more you smell.', tip_bait: 'You could have dropped a fish to distract it.', tip_far: 'When you see the fin you should already be heading back.', tip_dodge: 'It turns badly up close: change direction at the last moment.',
  pause: 'Paused', resume: 'Resume', exit: 'Leave the game', sound: 'Sound', on: 'On', off: 'Off', quality: 'Graphics', high: 'High', low: 'Light', mood: 'Shark', calm: 'Calm', normal: 'Normal', fierce: 'Fierce', body: 'Character', leave: 'If you leave now you lose your catch', current: 'Current',
  arms: 'Arms', legs: 'Legs', lungs: 'Lungs', bag: 'Bag', knife: 'Knife', eyes: 'Sight',
  d_arms: 'Win fights sooner', d_legs: 'Swim faster', d_lungs: 'Sprint for longer', d_bag: 'Carry one more fish', d_knife: 'Find more coins', d_eyes: 'Spot the shark sooner',
  sardine: 'Sardine', mullet: 'Mullet', snapper: 'Snapper', grouper: 'Grouper',
};
const want = new URLSearchParams(location.search).get('lang') || navigator.language || 'es';
export const lang = want.toLowerCase().startsWith('es') ? 'es' : 'en'; const T = lang === 'es' ? ES : EN;
export const t = (k, v) => { let s = T[k] ?? k; if (v) for (const n in v) s = s.replace(`{${n}}`, v[n]); return s; };
document.documentElement.lang = lang; document.title = T.title;
