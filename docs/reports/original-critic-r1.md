# Murmur (`original`): crítica independiente, ronda 1

## 1. Resumen

Murmur es un vuelo lateral: arrastras el dedo y una bandada viva te sigue por cinco cielos, del amanecer a la noche. Cada pájaro es una vida.
**Estado:** se juega de principio a fin, sin errores en consola y con una imagen muy bella, pero sus mecánicas estrella no funcionan como prometen.
**Mayor problema:** el juego engaña al jugador. Las luces lo invitan a cruzar arcos que son un muro cerrado, y los pájaros se dibujan lejos de donde chocan de verdad, sobre todo al dividir la bandada.
**Mayor fortaleza:** la idea y la atmósfera. La bandada es un protagonista poco visto y cada tramo tiene luz, clima y paleta propios.
**Veredicto:** NOT YET. Casi todo lo grave se arregla con esfuerzo pequeño o mediano.

## 2. Notas

| Área | Nota | Razón |
|---|---:|---|
| Gráficos | 8 | Cinco cielos con identidad; falla la lectura de la bandada |
| Interfaz | 6 | Limpia y elegante; botón final cortado en pantallas bajas |
| Mecánicas y sensación | 4 | Arco imposible, división desplazada y sin utilidad |
| Dificultad | 4 | El rayo es un muro sin explicación en el tramo III |
| Niveles y variedad | 5 | Mucha variedad visual; casi siempre se resuelve igual: volar por encima |
| Duración y rejugabilidad | 5 | Buena sesión (2 a 5 minutos); poco motivo para volver |
| Progresión y economía | 3 | Todo abierto en 2 a 6 partidas; estrellas regaladas |
| Creatividad | 7 | Gran concepto, todavía a medio cumplir |
| Sonido | 6 | Música generada por tramo; apenas reacciona a la bandada (solo leí el código) |
| Técnica | 6 | Estable y ligera en dibujo; sin ajuste automático para teléfonos lentos |

**Nota global: 5,5.** No hay comparación a ciegas: las imágenes de referencia no están disponibles. La auditoría anterior (`visual-audit-round1.md`) registró dos derrotas de Murmur, por bandada "pequeña y oscura".

## 3. Crítica

"Verificado" significa visto en pantalla o medido ejecutando las reglas reales del juego sin gráficos. Los jugadores simulados son el piloto automático del juego y una versión más torpe, con 0,3 s de retraso. No equivalen a personas.

### Mecánicas: lo más urgente (verificado)

- **El "Perfect Thread" es imposible.** El arco se ve de frente, pero choca como un objeto de perfil: sus dos patas son columnas macizas hasta el suelo (`level.js:93-111`). Dirigí 100 bandadas de 24 pájaros al centro exacto del hueco: **0 cruces y 0 supervivientes de 2.400**. Aun así, siete luces y un brillo llevan al jugador justo contra la pata (`level.js:212`, `render.js:206`). Hay unos 14 arcos por viaje. La pantalla de resultados de prueba muestra "2 perfect threads" porque el número está inventado (`main.js:330`).
- **La imagen no coincide con el choque.** Para que la bandada se viera mayor, se dibuja un 45 % más abierta, pero solo en el dibujo (`render.js:372`, `386`). Con la bandada unida, cada pájaro aparece de media a un 3 % de la altura de la pantalla de su posición real. Con la bandada dividida, el error sube al **8 %, con máximos del 15 %**. En mi prueba con dos dedos, la mitad superior salió casi de la pantalla y la inferior apareció unos 50 píxeles por debajo de su anillo. La cinta roja también se separa del líder, porque usa la posición real.
- **Al morir un pájaro, parte de la bandada se vuelve transparente.** Los vivos que preceden al muerto en la lista se desvanecen con él durante 1,2 s (`render.js:374-377`). En mi captura el marcador dice 8 pájaros y apenas se distinguen tres o cuatro. Justo cuando importa saber qué queda, el juego lo oculta.
- **Dividir no sirve.** El piloto que divide y el que nunca divide obtienen lo mismo: 147 y 157 s de mediana, y 21.247 y 20.542 puntos. Ningún obstáculo lo exige. Además, apoyar el segundo dedo no hace nada visible hasta que se arrastra (`flock.js:63-66`).
- **Lo que sí funciona:** el dedo no tapa la acción, la bandada ondula con gracia y ver llegar pájaros nuevos da gusto.

### Dificultad y justicia (verificado en simulación)

- **El rayo decide la partida.** Desde el tramo I, 0 de 8 pilotos pasaron del III; el rayo causó el 66 % de las muertes. Siempre cae en la misma franja de la pantalla, pegada a la posición inicial de la bandada (`level.js:311`). Basta con retroceder un poco para que no alcance a nadie: con ese único cambio, **8 de 8** completaron el viaje. Nadie lo explica.
- **La curva está invertida:** empezando en IV o V, los 10 pilotos de cada prueba cruzaron la meta. El III es más difícil que lo que viene después.
- **No hacer nada no gana:** se muere en 5 a 21 s de mediana. Correcto. En el tramo I el arco es la primera causa de muerte en esa prueba.
- **Halcones:** la regla de "bandada compacta los confunde" funciona y es excelente. Pero el halcón se dibuja **más pequeño que los pájaros que caza** (escala 2,6 frente a 3,05; `render.js:375`, `426`). No da miedo.

### Objetivo y arco emocional

- El arco visual es precioso. El dramático no existe: **toda partida termina con la bandada entera muerta**, incluso si llegas. La llegada es un rótulo de 2,6 s y el vuelo sigue (`main.js:181`).
- Nunca se explica el objetivo. "FLY" no dice a dónde vas ni por qué conviene llegar con muchos pájaros.
- Cada pájaro es "una vida", pero nadie los recuerda después.

### Niveles y variedad

- Dunas (globos), cañón (mesetas), costa (rayos), valle (molinos y farolillos) y picos (agujas y nieve) se distinguen al instante.
- Cambian los objetos, no el modo de jugar. Solo el rayo usa el movimiento horizontal. El viento, la lluvia, la nieve y la oscuridad son decorado.
- No hay más modos que el viaje.

### Progresión y economía

- Una partida mediana da unas 340 luces. Las especies cuestan 300, 900 y 2.000: la primera llega en la primera partida y todas en unas seis. Un viaje completo da unas 1.300, así que bastan dos. Los cinco inicios se abren en un solo viaje de unos 4,5 minutos.
- Las especies cambian color y poco más (`render.js:364-378`).
- **Estrellas regaladas:** empecé en el tramo V, no toqué la pantalla, morí a los pocos segundos y recibí **2 estrellas**. Se cuenta el tramo alcanzado, no lo volado (`main.js:72-73`). Las estrellas tampoco se guardan.
- El aviso "New start point" no puede aparecer: el tramo se guarda durante el vuelo y al final ya no cuenta como nuevo (`main.js:79`, `184`; leído en el código).

### Interfaz

- En 780×360, si hay un desbloqueo, el botón **FLY AGAIN queda cortado** por abajo. Ocurre en el mejor momento de la partida.
- Ajustes, desde el menú, no tiene botón de cerrar: hay que adivinar que se toca fuera.
- En el tramo V la barra de progreso ya está llena al empezar (`ui.js:22`): falta información en el último esfuerzo.
- Los mensajes flotantes salen unos 90 píxeles a la izquierda de lo que anuncian (`main.js:106` no usa el encuadre de `main.js:310`).

### Gráficos

- Capas, bruma, resplandor y grano forman un estilo coherente. El valle al atardecer y los picos nevados son imágenes de portada.
- La bandada es una mancha oscura y densa; en el menú pasa sobre las letras.
- La luna parece una bola negra: el disco que la recorta es más oscuro que el cielo (`backdrop.js:204-206`).

### Sonido y técnica

- Cada tramo tiene sus acordes, y cada luz toca una nota. Pero la nota avanza por pasos en parte al azar (`audio.js:90`): volar bien no dibuja una melodía reconocible. Faltan aleteos y una música que sienta el tamaño de la bandada.
- Dibujo moderado: unas 45 formas, 34 imágenes y 17 degradados por fotograma en el tramo V. No baja la resolución sola si el teléfono sufre, aunque SPEC lo exige.
- Pausa, botón atrás y guardado están bien planteados. Por código, pausar con la bandada dividida puede dejar media bandada sin control hasta levantar el dedo (`main.js:263`); no lo probé.

## 4. Plan de mejoras

Archivos en `web/games/original/`. En cada fase, orden por efecto según esfuerzo.

### Fase 1: que el juego diga la verdad

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 1 | Arcos atravesables: que choque solo el dintel y dibujar las patas detrás de la bandada, más claras | Abre la mecánica estrella y elimina la trampa más común | `level.js`, `render.js` | Mediano | Se logra un "Perfect Thread" real; el piloto consigue varios por viaje |
| 2 | Quitar el 45 % del dibujo y abrir de verdad la formación; revisar huecos | La imagen y el choque deben coincidir | `render.js`, `flock.js`, `level.js` | Mediano | Puntos de choque superpuestos caen sobre cada pájaro, unido y dividido |
| 3 | Dibujar los pájaros muertos aparte de los vivos | La bandada no debe desaparecer al recibir un golpe | `render.js` | Pequeño | Muere uno y los demás siguen opacos |
| 4 | Rayo: marcar en el suelo dónde caerá, primera vez aislada con mensaje "retrocede o adelántate", y variar la franja | Convierte un muro en un reto justo | `level.js`, `main.js`, `render.js`, `bot.js` | Mediano | Al menos la mitad de los pilotos pasa el tramo III |
| 5 | Resultados con botones siempre visibles y botón de cerrar en Ajustes | Son bloqueos evitables | `style.css`, `index.html`, `main.js` | Pequeño | Correcto en 640×360 y 780×360 con desbloqueo |
| 6 | Estrellas por tramos volados y pájaros salvados; guardarlas; arreglar el aviso de tramo nuevo | El premio debe significar algo | `main.js`, `store.js`, `ui.js` | Pequeño | Morir al instante en V da 0 estrellas |
| 7 | Halcón 2,5 veces mayor, con sombra previa; mensajes y barra de progreso en su sitio | Amenaza y progreso legibles | `render.js`, `main.js`, `ui.js` | Pequeño | Se reconoce de un vistazo; la barra avanza en el V |

### Fase 2: profundidad

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 8 | Dar un final: cada tramo acaba en un árbol donde la bandada se posa; en el V, escena de llegada y elección entre descansar o seguir | Objetivo claro y emoción | `main.js`, `level.js`, `render.js`, `ui.js` | Grande | Se puede terminar con pájaros vivos y un cierre propio |
| 9 | División útil: pares de puertas, dos anillos que se encienden a la vez, pájaros arriba y abajo; separar al apoyar el segundo dedo | La mecánica única necesita motivos | `level.js`, `flock.js`, `main.js` | Mediano | Quien divide gana claramente más |
| 10 | Una regla por tramo: corrientes cálidas, ecos del cañón, viento de tormenta, aspas que empujan, oscuridad iluminada por las luces | Cinco cielos, cinco formas de volar | `level.js`, `flock.js` | Grande | Cada tramo se describe por lo que se hace |
| 11 | Especies con carácter: golondrinas ágiles, grullas que planean, polillas que atraen luz; precios y metas mayores | Más razones para probar | `store.js`, `flock.js`, `render.js` | Mediano | Se distinguen sin mirar el color; completar lleva horas |
| 12 | Modos: Viaje, Zen sin muertes y Cielo del día según la fecha, sin conexión | Motivos para volver | `main.js`, `ui.js`, `store.js` | Mediano | Mismo recorrido para la misma fecha |

### Fase 3: identidad y pulido

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 13 | Nota según la altura de la luz; instrumentos que entran al crecer la bandada; aleteo | Que volar sea tocar | `audio.js`, `main.js` | Mediano | La misma línea suena igual dos veces |
| 14 | Bandada con profundidad: pájaros cercanos grandes, lejanos pequeños y borde de sol más fino | Mejor lectura, menos mancha | `render.js` | Mediano | Se cuentan siluetas en un teléfono de 6" |
| 15 | Bajar la resolución automáticamente si el juego va lento; probar en un teléfono real | Fluidez y batería | `render.js`, `main.js` | Pequeño | Estable durante un viaje completo |
| 16 | Luna recortada con el cielo real, bandada lejos del título y textos también en español | Acabado | `backdrop.js`, `ui.js`, `style.css` | Pequeño | Sin disco negro ni letras tapadas |

## 5. Ideas creativas

1. **El árbol de los que llegan (recomendada).** Los supervivientes de cada viaje se posan en un gran árbol, que es el menú. Crece con los días, cambia de estación y guarda historias breves: "sobrevivió a tres tormentas". Da sentido a cada vida, aclara el objetivo y crea un lugar al que volver.
2. **Figuras en el cielo.** Constelaciones con forma de ola, pez o luna. Las completas moldeando la bandada con uno o dos dedos.
3. **Tu viaje es una canción.** Las luces recogidas forman una melodía que se escucha al llegar y se guarda.
4. **La noche que llevas contigo.** En Moon Peaks solo se ve lo que ilumina la bandada: dividirla ilumina dos caminos, pero la expone a los halcones.

## 6. Estado

**Revisado y corregido el 2 de enero de 2027 (UTC), rama `work/murmur`.** Las cifras "antes" y "después" salen de simular las reglas reales del juego con pilotos automáticos (12 a 20 vuelos por caso, desde el tramo I, a 844×390). "Torpe" es el mismo piloto con 0,3 s de retraso. No son personas.

| # | Estado | Qué se hizo y cómo se midió |
|---|---|---|
| 1 | Aplicado | Solo choca la bóveda; las patas son un plano lejano y pálido. 100 bandadas de 24 al centro: de 0 cruces y 0 supervivientes a 100 cruces y 2.387 de 2.400. De 0 a 8 "Perfect Thread" por viaje |
| 2 | Aplicado | Se quitó el 45 % del dibujo y la formación real se abre un 25 %. Puntos de choque superpuestos: caen sobre cada pájaro, con la bandada unida y dividida |
| 3 | Aplicado | Los caídos se dibujan aparte; los vivos siguen opacos |
| 4 | Aplicado | Mástil con anillos que se cierran donde caerá el rayo, primera vez aislada y explicada, franja variable y golpe letal solo mientras brilla. Pasan el tramo III: de 2 de 12 a 20 de 20 (torpe: de 2 de 12 a 16 de 20) |
| 5 | Aplicado | Resultados en dos columnas y botón de cerrar en Ajustes. Botones dentro de la pantalla en 640×360, 740×340, 780×360, 844×390, 390×844 y 360×640, con desbloqueo |
| 6 | Aplicado | Estrellas por cielos volados y pájaros salvados, guardadas por cielo y por vuelo. Morir al instante en V da 0. El aviso de tramo nuevo ya aparece |
| 7 | Aplicado | Halcón rehecho, más del doble que un pájaro, con sombra previa. Mensajes en su sitio (error de 90 píxeles a 0). La barra avanza en el V y termina en un árbol |
| 8 | Aplicado con cambios | En el V hay llegada propia: la bandada gira, se posa pájaro a pájaro en el Gran Árbol y se elige descansar o seguir. En los otros cuatro cielos hay un árbol con tres faroles (las estrellas ganadas) y pájaros que se unen, pero la bandada no se detiene, para no cortar el vuelo |
| 9 | Aplicado | La bandada se separa al apoyar el segundo dedo, sin arrastrar. Aros gemelos que solo se completan divididos. Dividir da un 23 % más de puntos (73.991 frente a 59.931) y más pájaros; el piloto torpe gana un 12 %, pero llega algo menos (14 frente a 16 de 20) |
| 10 | Aplicado | Aire cálido (I), ecos que valen doble (II), viento de tormenta (III), aire que empujan las aspas (IV) y oscuridad que abren las luces (V). Cada regla sale al menos una vez y se explica una sola vez |
| 11 | Aplicado | Cada especie vuela distinto y tiene silueta propia. Metas de luz: 1.000, 5.000 y 16.000. Quien ya tenía una especie la conserva. Las estrellas de los cielos abren tres cintas nuevas |
| 12 | Aplicado | Journey, Today's sky (mismo recorrido para la misma fecha, sin conexión) y Zen (sin muertes, puntos ni luz) |
| 13 | Aplicado, sin escuchar | La altura de la luz decide la nota; bajo, cuerdas y campanas entran con 12, 24 y 40 pájaros; aleteo. Solo se comprobó que funciona sin errores y que repite las mismas notas |
| 14 | Aplicado | Pájaros lejanos pequeños y cercanos grandes, borde más fino y contorno individual |
| 15 | En parte | La resolución baja sola si el juego va lento (de 1688 a 844 píxeles de ancho en la prueba). Falta probarlo en un teléfono real |
| 16 | En parte | Luna creciente de verdad y bandada lejos del título. **No se tradujo al español:** la norma vigente es que los textos del juego estén en inglés |

También se corrigió la pausa con la bandada dividida, que dejaba media bandada sin control, y el menú, que se salía por la derecha en pantallas de 844 píxeles o menos.

**No aplicado a propósito** (ideas del apartado 5, a decisión del dueño): árbol como menú con historias, figuras en el cielo, canción del viaje y noche que separa caminos.

**Sin comprobar:** teléfono real, fluidez real, sonido al oído, comparación a ciegas y personas jugando. El piloto ideal llega ahora siempre al final; si a personas reales les resulta fácil, conviene endurecer los tramos IV y V. El arco es hoy la principal causa de muerte del piloto torpe, casi siempre por entrar demasiado alto y dar contra el borde de la bóveda.
