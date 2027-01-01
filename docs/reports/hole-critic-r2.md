# Sinkhole City (`hole`): crítica independiente, ronda 2

## 1. Resumen

Mueves un agujero por una ciudad, tragas lo que cabe, creces y compites contra siete rivales en rondas de 60 a 180 segundos.
**Estado:** se juega de principio a fin y sin errores en consola. De los 15 arreglos de la ronda 1, **ninguno está completo en esta versión**: 5 están a medias y 10 sin hacer.
**Mayor problema:** la partida se apaga justo cuando debería explotar. En el último minuto casi todos los edificios han desaparecido, queda una cuadrícula de losas vacías y no hay objetivo final. Los dos modos nuevos tampoco lo resuelven, porque nunca terminan como prometen.
**Mayor fortaleza:** los dos primeros tercios. La ciudad es colorida, densa y legible, y crecer desde tragar un cono hasta tragar una torre engancha.
**Nota global: 4,5 / 10.** NOT YET.

**Aviso:** una parte de los arreglos sí se programó, pero quedó en una rama que nunca se unió (ver 3.1).

## 2. Notas

| Área | Nota | Razón |
|---|---:|---|
| Gráficos | 6 | Muy buena al principio, vacía al final; edificios que caen fuera del agujero |
| Interfaz | 5 | Clara, pero los carteles superiores se tapan entre sí |
| Mecánicas y sensación | 5 | Crecer satisface; tragar una torre no se siente distinto de tragar un banco |
| Dificultad | 4 | Los rivales compiten en puntos, pero casi nunca amenazan y a veces se quedan parados |
| Niveles y variedad | 3 | Una sola ciudad; tres modos que se juegan igual |
| Duración y rejugabilidad | 4 | Buena duración; poco motivo para volver |
| Progresión y economía | 3 | La tienda se vacía en unas 4 rondas |
| Creatividad | 3 | Sigue muy de cerca a su referencia |
| Sonido | 5 | Efectos para todo; música de 8 segundos en bucle |
| Técnica | 6 | Sin errores y dibujo contenido; exceso de trabajo de memoria |

## 3. Crítica

### 3.1 Los 15 arreglos de la ronda 1

Comprobado en el código y en capturas.

| # | Arreglo | Estado | Prueba |
|---|---|---|---|
| 1 | Piezas gigantes para el final | No | Tope en nivel 19 (`config.js:22`); lo más grande es la torre de siempre; sin avisos de objetivo |
| 2 | Ciudad comida vacía | No | Quedan losas limpias; solo reaparecen peatones y coches (`traffic.js:113`) |
| 3 | Caída correcta en el borde | No | Las torres giran por su centro y la base sale del agujero (`objects.js:111`) |
| 4 | Cámara más cerca y baja | No | Al empezar, el agujero ocupa un 14 % del ancho; se pedía 20–25 % |
| 5 | Rivales peligrosos | No | Siguen creciendo al 78 % (`config.js:28`) y no buscan al jugador |
| 6 | Comienzo con comida | No | Se aparece en cruces vacíos (`main.js:50`) |
| 7 | Pozo como abismo | No | Sigue el halo ancho y la pared azul a rayas (`holes.js:55`, `holes.js:122`) |
| 8 | Impacto al tragar | A medias | Hay polvo y temblor y los puntos se agrupan; sin cámara lenta ni escombros, y los números aún se pisan |
| 9 | Carteles que se tapan | A medias | Tu etiqueta ya es una sola pieza; COMBO tapa ahora el modo y la tabla |
| 10 | Objetos de relleno | A medias | Parques con caminos y flores; los quioscos siguen siendo cajas crema sin textura |
| 11 | Peatones legibles | No | Mismo tamaño; no huyen (`traffic.js:83`) |
| 12 | Menú | No | El lema conserva la sombra doble y el agujero de fondo mide unos 30 puntos |
| 13 | Economía | A medias | El pago ya cuenta para el siguiente aspecto; precios y premios iguales, sin metas diarias |
| 14 | Más mapas | No | Una sola ciudad |
| 15 | Arranque | A medias | Ya se puede capturar sin fallos, pero no hay preparación previa de los gráficos (`compile`) |

**Trabajo perdido.** El cambio `3de5014` («AAA upgrade pass», rama `origin/hermes-game/t_fcd75c7b-build-aaa-sinkhole-city-hole`) toca los puntos 1, 4, 5, 7, 9, 11, 13 y 15, pero no está en esta versión. **No conviene unirlo entero:**
- Sube el tope a nivel 30 sin añadir nada que comer a ese tamaño.
- Pasa la cámara de 42° a 50°. En este código eso la hace más cenital, lo contrario de lo que se busca.
- Iguala el crecimiento de los rivales. En mi prueba, junto con el arreglo del borde (3.3), el jugador medio pasó a ganar 0 de 16.

Sí son aprovechables su pozo más oscuro, los nombres de combo, los peatones 1,3 veces mayores y la preparación de gráficos.

### 3.2 Ritmo de la partida

Ejecuté el código real de la simulación sin dibujarla: 16 rondas de 120 segundos con un jugador automático experto. Una ronda comparada con el juego en pantalla dio resultados equivalentes.

| Segundo | Nivel | Parte de los puntos finales | Edificios en pie (de 158) |
|---:|---:|---:|---:|
| 30 | 8 | 9 % | 158 |
| 60 | 13 | 37 % | 128 |
| 90 | 16 | 73 % | 55 |
| 120 | 17 | 100 % | 14 |

- **Funciona:** la comida inicial existe y el experto traga 14 cosas en 10 segundos.
- **No funciona:** quien empieza aparece en un cruce vacío y no ve qué comer. Un jugador que se mueve al azar tragó de media menos de 3 cosas en 10 segundos. En mi partida real los controles respondieron, pero a los 2 segundos de reloj iba octavo con 0 puntos y el líder tenía 11.
- **Los modos no cumplen.** «Last Bite» exige comer unos 2.380 objetos, incluidas vallas y farolas. En 70 rondas simuladas acabó **siempre** por tiempo; tras 180 segundos quedaban unos 510. «Last Hole Standing» también acabó siempre por tiempo en 76 rondas; en las 16 en que conté supervivientes quedaban de 5 a 7 de 8.
- **Espera sin premio.** Si te eliminan en «Last Hole Standing», hay que mirar hasta el final; salir al menú no paga monedas (`main.js:250`).

### 3.3 Dificultad y justicia

| Jugador automático (120 s, clásico) | Gana | Puesto medio | Monedas |
|---|---:|---:|---:|
| Experto | 44 % | 3,0 | 1.671 |
| Medio | 38 % | 3,5 | 1.438 |
| Flojo | 13 % | 5,8 | 558 |
| Quieto | 0 % | 8,0 | 8 |

- No hacer nada no gana, y eso está bien.
- El jugador medio fue tragado solo 0,2 veces por ronda. Una persona esquiva peor que la máquina, pero nadie la persigue de forma especial.
- **Error nuevo: rivales atascados en la orilla.** Ven comida pegada al mar, pero otra regla los empuja hacia dentro y se quedan quietos (`bots.js:32`). Cerca del 10 % del tiempo un agujero automático apenas se mueve en 10 segundos. Al quitar ese empuje en una copia, bajó al 1–2 % y el experto subió de 44 % a 69 % de victorias.
- No hay niveles de dificultad: los rivales se sortean igual en la ronda 1 que en la 100.

### 3.4 Gráficos y cámara

- **Funciona:** color, sombras, fachadas variadas, plazas con sombrillas, tráfico y mar.
- **La torre rompe la ilusión.** En la captura, un rascacielos está tumbado sobre la calle con la base fuera del agujero mientras ya cuenta como tragado. Es el momento estrella y se ve como un fallo.
- **El agujero se esconde en la orilla.** La cámara deja de seguirte cerca del borde y, en el sur, el círculo SIZE tapa tu propio agujero. En el norte quedas pegado a los carteles.
- Los edificios que se vuelven transparentes muestran una trama de puntos.

### 3.5 Interfaz

- Botones grandes, tabla clara y resultados bien ordenados.
- En 360 puntos de ancho, el rótulo «LAST HOLE STANDING» queda cortado por la puntuación y la tabla.
- El menú pide elegir modo y duración antes de la primera partida.
- Inferido del diseño: los avisos de quién traga a quién coinciden con el cuadro de puntuación.

### 3.6 Progresión

Los siete aspectos cuestan 5.800 monedas: unas 4 rondas para un jugador medio y 10 para uno flojo. No hay experiencia, misiones, mapas ni récords por modo.

### 3.7 Sonido y técnica

Revisado en el código, no escuchado. El tono cambia con el tamaño y hay sonido de nivel, combo y trago. La música repite cuatro compases (unos 8 segundos) y no sube de intensidad al final.

- **Dibujo:** de 79 a 96 órdenes por imagen y 130.000 a 220.000 triángulos, dentro del límite de 150 órdenes.
- **Memoria:** cada paso crea cientos de objetos temporales (posiciones de unos 495 peatones y 70 coches, `traffic.js:51` y `89`) y recorre 2.900 objetos aunque el modo no lo necesite (`main.js:97`). Puede causar tirones; no medido en teléfono.
- **Inferido:** cada ronda nueva crea materiales y texturas que no se liberan (`main.js:37`).
- Guardado, pausa y botón atrás están bien resueltos en el código; la pausa la comprobé en pantalla.

## 4. Plan de mejoras

### Fase 1: lo que más se nota

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 1 | Quitar el empuje hacia dentro de los rivales; ya existe un límite firme | Dejan de regalar rondas | `bots.js` | Pequeño | Menos del 3 % del tiempo quietos en 16 rondas |
| 2 | Hacer que los edificios se inclinen desde el borde con la base dentro y luego bajen | Arregla el momento estrella | `holes.js`, `objects.js` | Mediano | En 5 caídas de torre, la base nunca sale del aro |
| 3 | «Last Bite»: contar solo edificios y mostrar cuántos faltan | A 180 s quedan 1 o 2 de media: meta alcanzable | `match-rules.js`, `main.js`, `hud.js` | Pequeño | Más de la mitad de las rondas de 180 s acaban con el último bocado |
| 4 | Seguir al agujero hasta la orilla y llevar SIZE a una esquina | Siempre ves lo que controlas | `render.js`, `style.css` | Pequeño | En las cuatro orillas, ningún cartel tapa el agujero |
| 5 | Reservar un sitio propio para modo, combo y avisos; usar nombres de combo | Lectura limpia | `hud.js`, `style.css` | Pequeño | Sin solapes a 360 y 412 de ancho |
| 6 | Aparecer junto a una plaza con 12 objetos pequeños a menos de 8 m | Un novato puntúa enseguida | `main.js`, `city.js` | Pequeño | Primer bocado antes de 3 s en partida real |
| 7 | Acercar la cámara inicial sin hacerla más cenital; oscurecer el pozo y afinar el halo | Más presencia y profundidad | `render.js`, `holes.js` | Pequeño | Agujero en 20–25 % del ancho al empezar |
| 8 | Rescatar de `3de5014` peatones mayores y preparación de gráficos | Trabajo ya hecho | `city.js`, `main.js` | Pequeño | Presentes y sin errores |

### Fase 2: profundidad

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 9 | Tres piezas finales (estadio, noria, gran aguja) con aviso, flecha y cámara lenta de 0,5 s; subir el tope solo lo necesario | Da un clímax | `city.js`, `geom.js`, `config.js`, `main.js` | Grande | Aparecen en el minuto final y se traga al menos una en la mitad de las rondas |
| 10 | Solares con cráter, tierra, tuberías y vallas; traer comida mediana nueva | Evita la cuadrícula vacía | `materials.js`, `traffic.js` | Mediano | A 20 s del final, ninguna pantalla sin comida |
| 11 | «Last Hole Standing»: reducir la zona segura y dar resultados y premio al ser eliminado | El modo cumple su nombre | `main.js`, `holes.js`, `bots.js` | Mediano | 80 % acaba con un superviviente |
| 12 | Cinco ligas que suban habilidad, crecimiento y caza; no igualar todo de golpe | Reto que crece | `main.js`, `bots.js`, `config.js` | Mediano | Jugador medio: 60 % de victorias en liga 1 y 20 % en la 5 |
| 13 | Premios de 80 a 250 monedas, tres encargos diarios y nivel de jugador | Motivo para volver | `main.js`, `store.js`, `hud.js` | Mediano | Aspectos completos en unas 35–50 rondas |
| 14 | Dos mapas con comida y trazado propios: puerto industrial y pueblo de montaña | Variedad real | `city.js`, `materials.js`, `render.js` | Grande | Se distinguen en una captura sin texto |

### Fase 3: identidad y pulido

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 15 | Peatones que huyen y coches que frenan ante el agujero | La ciudad reacciona | `traffic.js`, `materials.js` | Mediano | Se ve la huida a 5 m |
| 16 | Escombros, polvo grande y tejados, letreros y toldos en quioscos | Peso y acabado | `fx.js`, `geom.js` | Mediano | Ningún objeto con caras lisas en primer plano |
| 17 | Menú con un agujero grande tragando y elección de modo en segunda pantalla | Mejor primera impresión | `main.js`, `index.html`, `style.css` | Mediano | De abrir a jugar: un toque |
| 18 | Música con capas que suben en los últimos 30 s | Tensión final | `audio.js` | Mediano | La intensidad cambia al escucharla |
| 19 | Reutilizar datos temporales y liberar materiales entre rondas | Evita tirones | `traffic.js`, `main.js`, `render.js` | Mediano | Memoria estable tras 10 rondas en un teléfono |

## 5. Ideas creativas

1. **La marea sube (recomendada).** La ciudad ya está rodeada de mar. Cada 30 segundos suena una sirena y el agua cubre las manzanas exteriores. Los agujeros se ven forzados al centro, donde espera la pieza gigante. Resuelve a la vez el final vacío, la falta de peligro y el modo de supervivencia.
2. **Bajo la ciudad.** Tragar un edificio abre su sótano: túneles de metro, cuevas y ruinas, con una segunda capa de comida.
3. **Devolver el golpe.** Guardas el último objeto grande y puedes lanzarlo para bloquear una calle o frenar a un rival.
4. **Museo de lo tragado.** Cada objeto distinto llena una vitrina con fichas divertidas; completar salas abre barrios.
5. **Encargos del alcalde.** Una misión breve por ronda, como despejar un atasco o dejar intacto el parque, con premio propio.

## 6. Estado

**Fases 1 y 2 aplicadas salvo el punto 14, más la idea 1 («La marea sube») y el punto 19.** Fecha: 1 de enero de 2027 (UTC). Rama `work/hole`. Falta una nueva revisión independiente.

Todas las cifras de partidas vienen de jugadores automáticos, no de personas, con 8 a 24 rondas por caso: son orientativas. «Medio» y «flojo» son perfiles con reflejos más lentos que el experto de la primera revisión.

### Punto por punto

| # | Estado | Antes | Después |
|---|---|---|---|
| 1 | Aplicado | Rivales quietos en torno al 5 % del tiempo (hasta 8,6 % con el jugador experto) | 0,0 % en todos los casos |
| 2 | Aplicado | La base salía hasta 2,7–3,6 radios del centro, de 35 a 67 fotogramas por caída | 1,08–1,14 radios, dentro del aro (1,27), en las 5 torres medidas de principio a fin. El rascacielos mayor asoma un fotograma, justo antes de deslizarse |
| 3 | Aplicado | Siempre acababa por tiempo | Con el último bocado: 12 de 12 a 180 s y a 120 s, 10 de 12 a 90 s, 6 de 12 a 60 s |
| 4 | Aplicado | Los carteles tapaban el agujero en las orillas | Ningún cartel lo tapa en las cuatro orillas ni en una esquina, a 360×640 y 390×844 |
| 5 | Aplicado | Modo, combo y avisos compartían sitio | Cada uno tiene su línea; los puntos flotantes no suben hasta ellas. Revisado a 360 y 390 de ancho, no a 412 |
| 6 | Aplicado | De 1 a 3 objetos pequeños a menos de 8 m | 12 o 13. Con toque real, primer bocado antes de 2 s |
| 7 | Aplicado | — | El agujero con su aro ocupa un 24 % del ancho al empezar; solo la parte negra, un 17 % |
| 8 | Aplicado | — | Peatones mayores y preparación de gráficos, reescritos a partir de `3de5014` |
| 9 | Aplicado | Último minuto vacío | Noria, estadio y gran aguja con haz de luz, flecha, tamaño necesario y cámara lenta. Alguien traga al menos una en el 69–94 % de las rondas; el jugador medio, en el 25–56 % según la liga |
| 10 | Aplicado casi del todo | — | Solares con tierra, grúas, excavadoras, hormigoneras y tuberías. A 20 s del final, a 120 s no hubo ninguna pantalla sin comida (77 vistas); a 180 s quedó 1 de 44 |
| 11 | Aplicado | Siempre por tiempo, con 5 o 6 supervivientes | Un solo superviviente en 40 de 40 rondas. Al ser eliminado salen los resultados y el premio en menos de dos segundos |
| 12 | Aplicado | — | Cinco ligas. El jugador medio gana un 58–69 % en la 1, 21–50 % en la 3 y 13 % en la 5 (objetivo: 60 % y 20 %) |
| 13 | Aplicado | Todos los aspectos en unas 4 rondas | Unas 34 rondas para el medio, contando encargos y niveles; el flojo ronda las 50 |
| 14 | **No aplicado** | — | Dos mapas nuevos: fuera del encargo |
| 15–18 | **No aplicados** | — | Fase 3. Los peatones sí huyen de la marea, no del agujero |
| 19 | Aplicado | Dos texturas más por ronda sin liberar | Texturas y geometrías estables tras cinco rondas en el navegador. No medido en un teléfono |

### La marea

- **Aviso.** Sirena, cartel, cuenta atrás y flecha «DRY LAND» 12 s antes (8 s en rondas de 60 s, 10 s en las de 90). Las manzanas condenadas se pintan con franjas azules y una valla a rayas marca el límite. Una ficha roja avisa solo a quien está en peligro.
- **Ritmo.** En Classic de 120 s la sirena suena a los 30 y a los 72 s. Con una tercera crecida quedaba poco sitio para la pelea final.
- **Castigo.** El agujero mojado dispone de 1,5 s para salir y luego pierde una talla cada 1,5 s; nunca pierde puntos ni muere. Duele en el momento, se entiende en pantalla y permite recuperarse, que es lo justo para un jugador flojo. En «Last Hole Standing», donde la marea es la zona segura, a los 6 s el agua se lo lleva.
- **Marea real.** Solo en ese modo: si al final quedan varios, el mar cubre todo y se lleva primero al más pequeño. Así siempre hay un ganador.
- **Last Bite.** Tiene su propio ritmo de mareas y deja seca solo la manzana de la gran aguja, que suele ser el último bocado. Lo que se hunde deja de contar: cero descuadres en unos 8.900 pasos comprobados.
- **Objetos.** Los edificios se hunden como barcos, lo pequeño flota mar adentro y los peatones sacan flotador.
- **Plataformas de velocidad.** Siguen en todos los modos. Ninguna quedó bajo el agua en unos 33.700 pasos, y al sonar la sirena algunas se colocan cerca de quien tiene que huir. Sin ellas, el jugador medio baja del 50 al 25 % de victorias en la liga 3 (16 rondas).

### Coste de dibujo (misma semilla, 390×844)

| Momento | Antes: llamadas / triángulos | Después |
|---|---|---|
| Inicio | 76 / 105.520 | 65 / 44.217 |
| Mitad | 84 / 123.696 | 64 / 59.038 |
| Final | 75 / 88.443 | 79 / 74.053 |

La simulación sin dibujo pasa de 0,43 a 0,58 ms de media por paso en este ordenador.

### Sin comprobar

- Fluidez y calor en un teléfono real; sonido al oído (sirena, olas y avisos nuevos).
- Una ronda completa jugada por una persona. El control se probó con toques reales simulados, no jugando.
- Comparación a ciegas: siguen faltando las imágenes de referencia.
- El modo horizontal solo se miró en una captura.
