# Bowbrawl (archer): crítica independiente, ronda 4

Fecha: 1 de enero de 2027. El juego ya no es un duelo de arqueros: es artillería por turnos con tanques sobre islas destruibles. Los informes r1 a r3 y `docs/briefs/archer.md` describen la versión anterior, así que aquí se juzga como artillería.

## 1. Resumen

- **Qué es**: duelos de 1 contra 1. Se elige ángulo, se mantiene pulsado para cargar potencia y se suelta. Hay viento, 8 proyectiles, 6 tanques, 5 escenarios, 10 fases de campaña y modo de 2 jugadores en un teléfono.
- **Estado**: funciona de principio a fin, sin errores de consola en lo probado. La base técnica y visual es buena; el diseño de la partida se queda corto.
- **Mayor problema**: no se puede aprender de un tiro al siguiente. El viento cambia por completo en cada turno: un tiro perfecto repetido en el turno siguiente solo acierta el 19 % de las veces. Los rivales finales, en cambio, aciertan casi siempre.
- **Mayor virtud**: el terreno se rompe de verdad y los impactos se sienten muy bien (congelación breve, cráter, humo, número de daño).
- **Nota global: 5,5 / 10.**

## 2. Notas

| Área | Nota | Motivo |
|---|---|---|
| Gráficos | 7 | Tanques detallados, escenarios con personalidad; nubes y algunos fondos toscos |
| Interfaz | 6 | Menús limpios; en partida, iconos sin nombre y textos de 7-8 px |
| Mecánicas y sensación | 5 | Buen impacto; viento y potencia impiden corregir el tiro; el proyectil casi no se ve |
| Dificultad | 4 | Salto brusco: de rival torpe a tirador casi perfecto |
| Niveles y variedad | 4 | 5 escenarios, pero siempre el mismo duelo y el mismo objetivo |
| Duración y rejugabilidad | 4 | 10 fases; las estrellas no sirven para nada |
| Progresión y economía | 4 | Los primeros premios llegan pronto; después solo queda acumular |
| Creatividad | 5 | Proyectiles y lugares con ideas; nada que lo distinga del género |
| Sonido | 6 | Música y ambiente por escenario, sonido por proyectil (juzgado por código) |
| Técnica | 8 | Estable y ligero de dibujar; un fallo que hace perder la partida |

## 3. Crítica

Los números de juego salen de **570 partidas simuladas** con el código real del juego, fuera del navegador. Los "jugadores" son modelos míos (novato, medio, hábil) con errores supuestos de ángulo, potencia y lectura del viento. Sirven para comparar, no son personas reales.

### Mecánicas y sensación
**Verificado**
- **El viento se sortea entero en cada turno**, fuerza y dirección (`core/match.js:207` y `:222`). Tomé 40 situaciones, calculé el tiro perfecto y lo repetí con vientos nuevos: solo el 19 % quedó dentro del radio de daño del proyectil normal, y el error mediano fue de 6,6 unidades. La marca de "último tiro", que existe para corregir, pierde casi todo su valor.
- **La potencia exige un pulso poco realista.** La barra se llena en 1,4-1,5 s (`core/config.js:24`). Con ángulo fijo, el margen mediano para dañar con el proyectil normal es de 1,75 puntos sobre 100: unos **24 milésimas de segundo** para soltar. No hay forma de ajustar ni de cancelar la carga.
- **La guía de puntería mide 3,2 unidades** y los tanques aparecen a unas 89 (`tanks/perks.js:29`, `core/match.js:519`). Además ignora el viento. Apenas ayuda.
- **El proyectil casi no se ve volar.** Medí la cámara en 25 partidas: está totalmente fuera de la pantalla entre el 48 % y el 66 % del vuelo, según el escenario. En zona despejada, solo el 18-29 %. Entre el 7 % y el 25 % del tiempo no se ve ni proyectil ni tanque (`sun-8000.png`, `sun-14000.png`). Es el arreglo número 1 de la ronda 3 y **sigue pendiente**. La causa es el límite de altura de `core/match.js:435` y `:453`.
- **Tirar al rival al vacío casi nunca ocurre**: 13 caídas en 540 partidas (2,4 %). Hacen falta unos 5 impactos explosivos a sus pies (3 o 4 en Sunspire), y solo se llevan 2 por partida. La promesa principal del juego, romper la isla bajo el rival, no llega a cumplirse.

**Lo que funciona**: arrastrar para apuntar, el paso de 1° y mantener para disparar respondieron al toque. El impacto es excelente (`neon-3000.png`, `neon-9000.png`).

### Dificultad y rivales
| Rival | Impactos del rival | Gana el novato | Gana el medio | Gana el hábil |
|---|---|---|---|---|
| Fácil | 22-23 % | 35 % | 57 % | sin medir |
| Normal | 44-51 % | 13 % | 23 % | 53 % |
| Difícil | 66-76 % | sin medir | 12 % | 33 % |
| Experto | 93-95 % | sin medir | 5 % | 18 % |

- No hacer nada no gana: 0 de 30 (dos seguían sin terminar a los 10 minutos).
- Empezar primero no da ventaja: 31 de 80 y 43 de 80 entre rivales iguales.
- La campaña solo tiene 2 fases fáciles y termina en experto (`meta/modes.js:11`). Con esas cifras, el jugador medio necesitaría unas 80 partidas para acabarla y el hábil unas 30.
- **Los rivales juegan todos igual.** Usan normal, explosivo y racimo. En todas las simulaciones, el taladro salió 5 veces y el rebotador 1. Hielo, tormenta y teletransporte, ninguna, aunque los llevan. Su valoración solo mira el daño directo (`meta/ai.js:34`).

### Niveles, duración y progresión
- Las 10 fases son 1 contra 1 a eliminar. El motor ya admite más tanques y equipos, pero ningún modo los usa.
- Una partida dura entre 1 y 3 minutos según el rival, suponiendo unos 4 segundos para pensar cada tiro: **buena medida para móvil**.
- **Economía**: se ganan unas 95-155 monedas por partida (jugador medio o hábil). Todo cuesta 18.700. La primera mejora (800) llega en unas 3 partidas, pero completar la tienda pide unas 110-130, es decir, 3-5 horas repitiendo el mismo duelo.
- La pestaña SHELLS de la tienda no vende nada: los 8 proyectiles son gratis desde el inicio.
- Subir de nivel solo da 100 monedas y las estrellas no abren nada (`meta/progression.js:126`).
- Ganar por caída paga menos, porque se cobra por daño. Premia lo contrario de lo divertido.

### Interfaz
- **No hay tutorial.** La única explicación está en el menú de pausa (`meta/screens.js:268`).
- Los proyectiles muestran icono y cantidad, nunca nombre ni efecto (`core/hud.js:148`). Tres aparecen apagados con un "0" sin decir por qué: el jugador lleva 4 de 7 (`in_act.png`).
- "MOVE" mide 7 px y "ANGLE" 8 px. Ilegibles en un teléfono.
- Menú, campaña, tienda y resultados: claros, coherentes y atractivos.

### Gráficos
- **Bien**: tanques con camuflaje, orugas y metal creíbles; ruinas, lava y ciudad de neón se distinguen al instante.
- **Mal**: en Sunspire las nubes son masas grises lisas que ocupan buena parte del cielo (`sun-8000.png`). En Emberforge todo es naranja saturado y un tanque naranja se pierde (`ember-3000.png`). En Neón las ventanas del fondo parecen ruido.

### Sonido (solo leído en código)
Cada escenario tiene música y ambiente propios, y cada proyectil su sonido. No hay vibración en ningún momento, aunque la aplicación la ofrece.

### Técnica
- Unas 50 órdenes de dibujo y 165.000-264.000 triángulos por imagen en la escena de puntería de tres escenarios: razonable, conviene vigilar los triángulos.
- **Fallo (leído en código)**: cambiar GRAPHICS en la pausa recarga la página y se pierde la partida, sin aviso (`main.js:57`).
- Si ambos tanques caen a la vez, el resultado saldría como derrota; no existe el empate (`core/match.js:244`). Leído en código.
- El rival calcula cada proyectil en un solo fotograma: 17 ms de mediana y 55 de máximo en este ordenador. En un teléfono probablemente cause tirones (inferencia).

### ¿Sigue encajando el nombre?
**No.** "Bow" es arco y no queda ninguno jugable. Solo sobrevive una estatua con un arco gigante en Sunspire, que confunde más. Propongo **Craterline**: habla de cráteres y combina con Ridgeline y Frostline Dash. Hay que comprobar antes que esté libre. El identificador interno `archer` no debe cambiar, para no borrar partidas guardadas.

## 4. Plan de mejoras

### Fase 1: arreglos que más se notan
| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 1 | Viento que evoluciona: cambia como mucho 1 punto por turno y se sortea de nuevo cada 6 turnos, avisando un turno antes | Permite corregir el tiro | `core/match.js`, `core/hud.js` | Pequeño | Repetir un tiro perfecto acierta ≥ 65 % (simulado: 69 % con cambio de 1; 36 % con 2) |
| 2 | Carga más precisa: más lenta cerca de la última marca, deslizar fuera para cancelar y opción "fijar potencia y disparar" | 24 ms es azar, no habilidad | `core/input.js`, `core/match.js`, `core/hud.js` | Mediano | Margen mediano ≥ 80 ms; cancelar no gasta turno |
| 3 | Cámara de vuelo que siga al proyectil y aleje la vista en tiros altos; los tanques, en la ventana pequeña | Es el momento más emocionante y no se ve | `core/match.js`, `core/camera.js` | Mediano | Prueba automática: proyectil visible ≥ 90 % en los 5 escenarios |
| 4 | Tutorial de 3 tiros guiados: ángulo, potencia, viento | Hoy nadie explica el juego | `meta/`, `core/hud.js` | Mediano | Una persona nueva acierta antes de 2 minutos |
| 5 | Nombre y frase del proyectil al tocarlo; ocultar los no equipados; textos ≥ 11 px | Se elige a ciegas | `core/hud.js`, `style.css` | Pequeño | Captura a 915×412 legible; ningún "0" sin motivo |
| 6 | Cambiar gráficos sin recargar, o avisar y dejarlo solo en el menú | Se pierde la partida | `main.js`, `meta/screens.js` | Pequeño | Pausar, cambiar y seguir con la misma vida |
| 7 | Curva de campaña: 4 fases fáciles y experto con 65-70 % de acierto | Evita el muro final | `meta/ai.js`, `meta/modes.js` | Pequeño | Jugador medio simulado: 70 % al inicio, 35-40 % al final |

### Fase 2: profundidad
| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 8 | Hacer viable la caída: bordes más finos, más empuje cerca del borde y premio "RING-OUT" de 75 monedas | Es la esencia del terreno destruible | `maps/`, `arrows/index.js`, `meta/progression.js` | Mediano | 15-25 % de las partidas acaban en caída |
| 9 | Rivales con carácter: excavador, saltador, francotirador, congelador | Hoy todos juegan igual | `meta/ai.js`, `meta/modes.js` | Mediano | Cada uno usa su proyectil favorito en ≥ 30 % de sus tiros |
| 10 | Campaña de 30 fases con objetivos: derribar un puente, acertar con pocos tiros, sobrevivir, 1 contra 2 | 10 duelos iguales se agotan pronto | `meta/modes.js`, `core/match.js`, `maps/` | Grande | 30 fases, ≥ 6 objetivos, todas superadas en simulación |
| 11 | Equipos de 2 contra 2 con la IA y partida libre de 3-4 tanques | El motor ya tiene la base | `meta/modes.js`, `meta/screens.js`, `core/match.js` | Mediano | Partidas completas sin errores y turnos bien ordenados |
| 12 | Estrellas y niveles que abran proyectiles, escenarios y pinturas; empezar con 3 proyectiles | Da un motivo para volver | `meta/progression.js`, `meta/shop.js`, `arrows/index.js` | Mediano | Algo nuevo cada 2-3 partidas durante la primera hora; lo ya comprado se conserva |
| 13 | Reto diario sin conexión: mismo mapa y vientos para todos ese día, 5 tiros, mejor marca | Sesión corta con regreso | `meta/`, `main.js` | Mediano | La misma fecha genera siempre el mismo reto |

### Fase 3: identidad y pulido
| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 14 | Nombre nuevo y retirar la estatua del arco; actualizar portada y brief | El nombre promete otro juego | `index.html`, `meta.json`, `meta/screens.js`, `maps/`, `docs/` | Pequeño | No queda "Bow" a la vista; las partidas guardadas siguen |
| 15 | Nubes con volumen, Emberforge con fondo más oscuro, ventanas de Neón más limpias, contorno suave al tanque | Separar lo jugable del fondo | `maps/sky.js`, `maps/emberforge.js`, `maps/neon.js` | Mediano | En gris, el tanque se distingue en los 5 escenarios |
| 16 | Vibración al disparar e impactar, con interruptor; música más tensa con poca vida | Refuerza lo que ya funciona | `core/match.js`, `audio/music.js`, ajustes | Pequeño | Se nota en un teléfono real y se puede apagar |
| 17 | Repartir el cálculo del rival en varios fotogramas; pantalla de empate | Evita tirones y una derrota injusta | `meta/ai.js`, `core/match.js`, `meta/screens.js` | Pequeño | Máximo 4 ms por fotograma aquí; un empate forzado dice "EMPATE" |

## 5. Ideas creativas

1. **Isla viva (recomendada).** El terreno reacciona: puentes que ceden, pilares que derrumban lo que sostienen, depósitos de agua que apagan lava, hielo que resbala. Se gana leyendo la estructura, no solo el ángulo. Aprovecha la mayor virtud actual y da identidad propia.
2. **Huella del tiro.** Queda dibujada la trayectoria de tus dos últimos disparos y la del rival. Cada turno enseña algo.
3. **Meteorología con turnos anunciados.** Ráfaga, calma, tormenta: un parte muestra los próximos tres turnos y permite planificar.
4. **Construir en vez de destruir.** Un proyectil que levanta un muro o un puente, para cubrirse o cruzar.
5. **Repetición de la jugada.** El tiro ganador se vuelve a ver a cámara lenta desde cerca.

## 6. Estado

**Ninguno de estos arreglos está aplicado a 1 de enero de 2027.**

Arreglos de la ronda 3 revisados: la cámara de vuelo (1) no está resuelta; los impactos (3) sí mejoraron mucho; los de personajes ya no aplican.

No se pudo comprobar: comparación a ciegas con referencias (no disponibles, así que no hay puntuación ciega ni veredicto SHIP), velocidad en un teléfono real, sonido de oído, modo de 2 jugadores en pantalla, Frostpeak en imagen y dificultad con personas. La prueba táctil real recorrió menú → campaña; apuntar, disparar y pausar se probó entrando directamente en una partida, porque la primera prueba encadenada agotó el tiempo por la carga del equipo.

Capturas: `/tmp/claude-0/s/134245936676/scratchpad/critics-tmp/archer/` (`menu`, `real`, `in_*`, `sun`, `ember`, `neon`, `shop`, `over`).

**Actualización:** la versión revisada (`829fd89`) es anterior al commit `1a88f1d`. Ese commit ya aplica el punto del viento (dura 3 turnos por tanque en pie, con un máximo de 8), alarga la guía de tiro sin mostrar la caída, dispara con la potencia exacta que marca la barra y evita que FIRE se corte en pantallas estrechas. El resto del plan sigue sin aplicar.
