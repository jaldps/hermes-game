# Frostline Dash (`sled`): crítica independiente, ronda 1

## 1. Resumen
Carrera infinita en trineo por tres carriles: esquivar, saltar, agacharse, recoger monedas y huir de un yeti. Está completo y jugable de principio a fin: menú, tutorial, partida, pausa, resultados, tienda y misiones, sin errores en consola.

- **Mayor problema:** un deslizamiento normal del dedo (60 píxeles o más, cerca de 1 cm) mueve **dos** carriles en vez de uno. Desde un borde, el trineo se pasa de largo y acaba en el borde contrario. Hace que un juego justo parezca injusto.
- **Segundo problema:** todo lo que el juego tiene se ve en los primeros 15 segundos. Después solo cambian la velocidad, la distancia entre obstáculos y el decorado.
- **Mayor fortaleza:** la ambientación. El pueblo de noche, con guirnaldas, faroles y aurora, tiene calidad de juego comercial.

**Nota global: 5,5 / 10.** Con el control corregido, subiría a cerca de 6,5.

## 2. Notas

| Área | Nota | Motivo |
|---|---|---|
| Gráficos | 7 | Noche excelente; día demasiado blanco, yeti y túnel flojos |
| Interfaz | 7 | Limpia y legible; las misiones no muestran cifras |
| Mecánicas y sensación | 5 | Buena base, estropeada por el doble cambio de carril |
| Dificultad | 6 | Patrones justos, pero la curva se aplana a los 110 segundos |
| Niveles y variedad | 4 | Seis patrones; los escenarios no cambian cómo se juega |
| Duración y rejugabilidad | 4 | Sin retos diarios, metas durante la carrera ni finales |
| Progresión y economía | 5 | Precios razonables, pero solo siete compras y todas estéticas |
| Creatividad | 4 | El trineo es un disfraz: se juega como el modelo del género |
| Sonido | 6 | Completo y propio; la melodía se repite cada 15 segundos |
| Técnica | 6 | Estable, pero pesado en calidad alta; "Restart" borra lo ganado |

## 3. Crítica

**Cómo se probó.** *Verificado:* visto en pantalla, medido en el juego o leído en el código. *Simulado:* partidas calculadas con las reglas reales y jugadores artificiales cuyos reflejos y despistes supuse yo. Sirven para comparar, no para predecir a personas reales. Las capturas citadas son temporales y están en `critics-tmp/sled/`; no se guardan en el repositorio.

### Control y sensación
- **Verificado: el doble carril.** El juego cuenta un movimiento cada 24 píxeles del mismo gesto (`main.js:104-109`). Empezando en el carril izquierdo, deslicé distintas distancias:

| Deslizamiento | 30 | 40 | 50 | 60 | 80 | 100 | 130 |
|---|---|---|---|---|---|---|---|
| Carriles que se mueve | 1 | 1 | 1 | **2** | **2** | **2** | **2** |

- **Simulado:** si cada gesto lateral mueve dos carriles, la partida típica de un jugador medio baja de 234 a 38 segundos. Es el caso extremo, pero muestra la gravedad.
- **Verificado:** el resto responde bien. Cambio de carril de unos 0,15 segundos, salto de 0,62, salto guardado si se pide un instante antes de caer, y caída rápida al deslizar hacia abajo.
- Deslizar hacia fuera estando ya en el borde no hace nada (`game.js:17`). Es un gesto libre que se puede aprovechar.

### Dificultad y justicia

| Momento | Velocidad | Tiempo mínimo entre grupos | Del aviso al choque con la locomotora |
|---|---|---|---|
| Inicio | 56 km/h | 1,3 s | no aparece |
| 1 min | 73 km/h | 1,07 s | 2,0 s |
| 1 min 50 s | 84 km/h | 0,88 s | 1,7 s |
| 5 min | 103 km/h | 0,88 s | 1,5 s |
| 10 min | 110 km/h | 0,88 s | 1,4 s |

- **Los obstáculos son justos.** La separación se calcula en segundos, no en metros (`patterns.js:13`). El robot, en 60 partidas de 10 minutos, tropezó 7 veces y no perdió ninguna: no apareció ningún callejón sin salida habitual.
- El margen para acertar un salto es de unos 0,4 segundos y el de agacharse, de 0,55. Ambos son generosos y se mantienen a alta velocidad.
- **La curva se aplana.** Desde 1:50 no hay obstáculos más juntos ni patrones nuevos (`patterns.js:13`); solo sube algo la velocidad. En la simulación, más de la mitad de los expertos seguían vivos a los 15 minutos.
- No hay momentos de respiro ni de clímax: el ritmo es casi constante.
- **El aviso tapa el peligro.** El triángulo de 58 píxeles se dibuja encima de la locomotora, que a esa distancia es más pequeña (`A-loco.png`).
- **El yeti tapa la vista.** Tras un tropiezo ocupa cerca de la mitad del ancho inferior durante unos 5 segundos (`main.js:135`, `B-stumble.png`), justo cuando un segundo error termina la partida.
- No hacer nada no gana: se pierde en unos 6 segundos, 23 como máximo, fuera del tutorial.

### Variedad
- **Verificado:** hay seis tipos de grupo: suelto, vallas, muro, vagones, locomotora y zigzag (`patterns.js:18`). Cinco salen desde el inicio y la locomotora, desde el segundo 14. Los cinco poderes también están disponibles desde el principio.
- Los vagones son cerca de uno de cada cuatro grupos. Encima de ellos nunca hay obstáculos: es una zona segura sin decisiones.
- **Los cinco escenarios son solo decorado.** El generador no sabe si se está en el bosque, el río o el túnel. El puente y la plaza duran 40 metros, unos 2 segundos: casi no se ven.
- El cielo cambia entre partidas, no durante ellas. Una partida larga ocurre siempre a la misma hora.
- Lo propio del trineo no existe: ni hielo resbaladizo, ni cuestas, ni derrapes, ni ventaja por aguantar una bajada.

### Gráficos
- **Funciona:** la noche (`D-plaza.png`), las casas nevadas, el personaje del menú y las monedas, legibles en todos los escenarios.
- **Día:** la nieve, los muñecos y el hielo son blanco sobre blanco. Los obstáculos pierden contraste justo cuando están lejos.
- **Túnel:** dentro está tan claro como fuera y el trineo proyecta sombra de sol bajo el techo. La montaña de encima parece una losa gris flotante.
- **Yeti:** brazos de tubo y cuerpo de bulto. Es el rival del juego y su modelo más pobre.
- **Estela:** bolas blancas separadas, algunas cortadas en línea recta (`D-plaza.png`), en vez de polvo de nieve.
- La cuarta parte inferior de la pantalla es pista vacía.

### Interfaz
- Botones grandes, textos claros y buen tutorial de tres gestos.
- Las misiones muestran una barra sin números ni premio: falta "15/60" y "+60 monedas". El aviso al completar una tampoco dice "completada".
- Durante la carrera no se ven la distancia ni cuánto falta para el récord.
- Siempre pone "Caught!"; no se explica con qué se chocó.
- Si faltan monedas, el botón de continuar desaparece sin explicación.
- Todo está en inglés.

### Progresión
- **Verificado:** hay cuatro personajes y tres trineos de pago, 19.500 monedas en total. Ninguno cambia la forma de jugar. Hay 26 misiones fijas y ninguna diaria, aunque el encargo original las pedía.
- **Simulado:** entre 120 y 140 monedas por minuto. Primera compra en unos 3-8 minutos, misiones agotadas en 1-2 horas y tienda vacía en 2-2,5 horas. Después no queda nada que conseguir.
- El multiplicador permanente llega a x9. Por eso el récord mide más las misiones hechas que la habilidad.

### Sonido (solo por código)
Música propia que se acelera con la velocidad, cascabeles, viento, bocina y monedas que suben de tono. Solo hay un tema de ocho compases y suena igual en todos los escenarios.

### Técnica
- **Fallo verificado:** pausar y pulsar "Restart" borra las monedas y la puntuación. Con 21 monedas y 456 puntos, tras reiniciar quedaron 0 monedas y récord 0 (`main.js:89`). "Quit" sí guarda.
- **Peso:** en calidad alta hay entre 188 y 238 órdenes de dibujo por imagen, frente al límite de 150 del proyecto, y entre 0,4 y 0,9 millones de triángulos. En calidad baja, 114 órdenes, pero sin sombras ni brillos.
- El juego baja la calidad solo si va lento. En un móvil medio es probable que se pierda parte de la belleza (inferencia).
- La pausa al salir de la app y el botón atrás están programados; no se probaron en un teléfono.

## 4. Plan de mejoras

### Fase 1: arreglos que más se notan

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 1 | Un gesto, un movimiento. Para otro, levantar el dedo o invertir la dirección | Es la mayor causa de choques injustos | `main.js` | Pequeño | De 30 a 200 píxeles: siempre un carril |
| 2 | Guardar monedas, misiones y récord al pulsar "Restart" | Se pierde lo ganado | `main.js` | Pequeño | Reiniciar con 21 monedas y verlas en el menú |
| 3 | Poner el aviso sobre la locomotora, con una flecha de carril, y que dure siempre 2 segundos o más | Ahora tapa el peligro y se acorta con la velocidad | `main.js`, `patterns.js`, `style.css` | Pequeño | A máxima velocidad se ven aviso y locomotora, con 2 s |
| 4 | Apartar el yeti: más bajo, a un lado y a cuerpo entero solo 1 segundo; luego, sombra y rugido | Tapa la pista en el peor momento | `main.js` | Pequeño | Ocupa menos del 20 % del ancho tras el primer segundo |
| 5 | Misiones con "15/60", premio y "¡Completada!"; distancia y marca del récord en carrera; causa del choque al final | Da metas visibles y deseo de repetir | `ui.js`, `main.js` | Pequeño | Se ve en menú, carrera y resultados |
| 6 | Día menos blanco: nieve más azulada, y bordes oscuros o detalles de color en hielo y muñecos | Se leen antes los peligros | `render.js`, `obstacles.js` | Pequeño | Captura de día en gris: se distinguen a 45 metros |

### Fase 2: profundidad

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 7 | Reglas por escenario: bosque con troncos rodantes, río con hielo que se rompe, túnel con vagones, plaza con puestos. Mínimo 200 metros cada uno | Convierte el decorado en niveles | `patterns.js`, `world.js`, `game.js` | Grande | Sin ver el fondo, se reconoce el escenario por sus obstáculos |
| 8 | Pasar de 6 a 18-20 patrones y estrenar uno cada 20-30 segundos hasta los 5 minutos | Siempre queda algo por descubrir | `patterns.js` | Mediano | La prueba automática confirma estrenos y salida posible |
| 9 | Ritmo en olas: 25 s de tensión, 6 s de monedas y un gran momento por minuto | Rompe la monotonía | `patterns.js`, `audio.js` | Mediano | La gráfica de obstáculos por minuto muestra subidas y bajadas |
| 10 | Obstáculos y saltos entre carriles sobre los vagones, con más monedas | Hoy es una zona segura y vacía | `patterns.js`, `game.js` | Mediano | Ir por arriba paga más y exige acciones |
| 11 | Tres retos diarios, racha de días y carrera del día igual para todos, calculados con la fecha del móvil | Da una razón para volver mañana, sin internet | `store.js`, `config.js`, `main.js`, `ui.js` | Mediano | Al cambiar la fecha cambian los retos |
| 12 | Trineos distintos (estable, rápido, planeador) y mejora de poderes en cinco niveles | Las monedas ganan utilidad tras las 2 primeras horas | `config.js`, `game.js`, `ui.js` | Mediano | Cada trineo cambia una cifra visible; economía de 8 horas o más |
| 13 | Premiar la habilidad: esquivar por poco, encadenar saltos, derrape | El récord mediría destreza | `game.js`, `ui.js`, `audio.js` | Mediano | Un pase arriesgado vale más que uno seguro |

### Fase 3: identidad y pulido

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 14 | Rehacer el yeti: silueta, manos, cara y tres gestos | Es la cara del peligro | `character.js` | Mediano | Se reconoce en una miniatura |
| 15 | Cielo que pasa de tarde a noche durante la carrera; túnel oscuro y sin sombra de sol; montaña integrada | Hace sentir el viaje | `render.js`, `world.js`, `prefabs.js` | Mediano | Una partida de 3 minutos muestra dos momentos del día |
| 16 | Estela de polvo continuo y surcos; sin círculos cortados | Más velocidad y nieve creíble | `fx.js` | Pequeño | No hay bordes rectos en las capturas |
| 17 | Bajar a menos de 150 órdenes de dibujo: unir piezas y quitar sombras lejanas | Conserva la belleza en móviles medios | `geom.js`, `world.js`, `render.js` | Mediano | Medición inferior a 150 y prueba en un teléfono real |
| 18 | Tres temas musicales con capas según escenario y peligro; textos en español | Evita el cansancio y acerca el juego | `audio.js`, `ui.js`, `config.js` | Mediano | La melodía tarda al menos 60 segundos en repetirse |

## 5. Ideas creativas
1. **Reparto nocturno (recomendada).** El trineo lleva paquetes. Una casa con la puerta iluminada pide uno: hay que llegar al carril de ese lado y deslizar **hacia fuera** para lanzarlo. Cada entrega enciende más luces y cada pueblo servido abre el siguiente. Da meta, riesgo y motivo para usar los bordes; aprovecha un gesto libre y las casas y regalos ya hechos.
2. **Avalancha.** Cada pocos minutos la montaña se desprende: 20 segundos con una pared de nieve detrás, atajos entre árboles y una salida al aire.
3. **Cruces del valle.** Carteles permiten elegir ruta: bosque difícil con premio o río tranquilo. Un mapa guarda los lugares descubiertos.
4. **El yeti cambia de bando.** Se le distrae con comida recogida por el camino; tras varias partidas puede ayudar una vez por carrera.
5. **Tu huella.** El surco de la mejor carrera queda en la nieve para competir contra uno mismo.

## 6. Estado

Fecha: 1 de enero de 2027. Puntos 1 a 13 y "Reparto nocturno": **aplicados**. Fase 3 (14 a 18): **no aplicada**, quedaba fuera de este encargo. Falta una segunda ronda de crítica independiente.

Las medidas de tiempo de partida son de jugadores artificiales, no de personas.

| # | Estado | Qué se hizo y cómo se comprobó |
|---|---|---|
| 1 | Aplicado | Gestos táctiles de 30, 40, 50, 60, 80, 100, 130 y 200 píxeles: siempre un carril. Dos gestos rápidos: dos carriles. Volver atrás sin levantar el dedo también cuenta |
| 2 | Aplicado | Pausa y "Restart" con 21 monedas: se guardan una vez. Igual al salir, chocar, seguir, pasar a segundo plano y en la carrera del día. Las misiones tampoco se pierden ni se duplican |
| 3 | Aplicado | Aviso encima de la locomotora y flechas rojas en su carril. Dura 2,6 s a cualquier velocidad |
| 4 | Aplicado | El yeti ocupa hasta un 36 % del ancho durante unos 0,7 s. Después quedan su sombra (19 %) y el rugido |
| 5 | Aplicado | Misiones con cifras, premio y aviso al completarlas; distancia y marca del récord en carrera; causa del choque al final |
| 6 | Aplicado | Nieve más azul y bordes oscuros. En gris y a 45 m, el contraste medio del muñeco sube de 25 a 38 y el del hielo de 27 a 56 |
| 7 | Aplicado | Cada escenario tiene sus propios obstáculos y dura entre 200 y 400 m |
| 8 | Aplicado | 20 patrones que se estrenan poco a poco. `check.mjs` comprueba que siempre hay salida desde cualquier carril |
| 9 | Aplicado | Olas de tensión y descanso; un gran momento cada 65 s de media |
| 10 | Aplicado | Obstáculos, huecos y cambios de carril sobre los vagones, con más monedas que por abajo |
| 11 | Aplicado | Tres retos diarios, racha y carrera del día con la fecha del móvil. Un día libre no rompe la racha; una pausa más larga resta un paso por día |
| 12 | Aplicado | Cuatro trineos con cifras distintas y cinco niveles por poder. Comprarlo todo lleva unas 8,1 horas (cálculo con el jugador medio simulado) |
| 13 | Aplicado | Esquivar por poco, encadenar saltos y derrapar dan puntos: 78 por un pase arriesgado y 48 por uno seguro |
| 14-18 | No aplicado | Yeti rehecho, cielo cambiante, estela, menos de 150 órdenes de dibujo siempre, música y textos en español |

**Reparto nocturno, aplicado.** Una casa con la puerta abierta pide un paquete y se lanza deslizando hacia fuera desde el carril del borde. Avisa al menos 2,47 s antes de poder lanzar. La comprobación automática confirma que ese carril se puede alcanzar y sigue libre. Fallar no cuesta vida ni tropiezo, solo reduce la serie. Cada entrega ilumina más el paisaje. Hay seis pueblos seguidos, con progreso en el menú y en los resultados. Funciona de día y de noche; no obliga a que sea de noche.

**Duración de partida (mediana simulada).** Antes, con la mitad de los gestos dobles: floja 81 s, media 186 s. Ahora: floja 109 s, media 183 s, experta 573 s. No hacer nada termina en unos 7 s (17 s como máximo).

**Órdenes de dibujo en una carrera de prueba (mediana / máximo).** Calidad alta: antes 201 / 233, ahora 152 / 222. Calidad baja: antes 106 / 123, ahora 80 / 119.

No se pudo comprobar: comparación a ciegas (faltan las imágenes de referencia), fluidez y tacto en un teléfono real, sonido de oído, ni partidas con personas. `docs/NEXT_STEPS.md` dice que este juego aún no está construido: ese texto está desactualizado.
