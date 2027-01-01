# Mob Rush (`crowd`): crítica independiente, ronda 1

Fecha: 1 de enero de 2027. Sin comparación a ciegas: las imágenes de referencia no están disponibles, así que no hay porcentaje ni veredicto SHIP.

## 1. Resumen

Mob Rush es un juego de multitudes en vertical: arrastras a un líder por una ciudad, reclutas peatones y absorbes a grupos más pequeños en rondas de 2 minutos. **Ya no se cuelga**: arranca, se juega, termina, paga monedas y está dentro del APK. Las notas que lo daban por "sin terminar" están desfasadas.

- **Mayor problema:** los rivales casi no compiten. Un jugador simulado que camina al azar gana 12 de 16 rondas, y uno que va siempre al peatón más cercano gana 15 de 16 en las tres ciudades. Casi nunca hay choques entre multitudes, que es la gracia del género.
- **Lo más visible:** un fallo de arranque hace **invisibles a todas las personas del primer menú**. Se corrige con una línea.
- **Mayor virtud:** la ciudad. Calles, fachadas, parques, sombras y árboles forman un conjunto limpio y con personalidad.

Nota global: **5/10**. La base es buena y los arreglos más importantes son pequeños.

## 2. Notas

| Área | Nota | Motivo |
|---|---|---|
| Gráficos | 6 | Ciudad muy cuidada; personas diminutas, todas iguales y blancas sobre acera blanca |
| Interfaz | 7 | Clara, grande y coherente; etiquetas que se pisan y el logo tapa la multitud del menú |
| Mecánicas y sensación | 5 | El control responde, pero se recluta a goteo y casi no hay batallas |
| Dificultad | 3 | Caminar al azar gana el 75 % de las rondas; "Easy" y "Hard" salen igual |
| Niveles y variedad | 4 | Tres ciudades con las mismas reglas: cambian colores y número de rivales; un solo modo |
| Duración y rejugabilidad | 4 | 2 minutos es buena medida, pero cada ronda se parece a la anterior |
| Progresión y economía | 5 | Precios razonables; todo es cosmético, sin misiones ni niveles |
| Creatividad | 3 | Es la fórmula conocida del género, sin una idea propia |
| Sonido | 5 | Hay efecto para cada acción; la música es un bucle de unos 8 segundos |
| Técnica | 5 | Cero errores de consola, pero un fallo grave de arranque y mucha geometría |

## 3. Crítica

### El supuesto "cuelgue" y por qué nadie vio el juego real

**Verificado.**

- **Hoy no se cuelga.** El menú se capturó en 20 segundos con la herramienta del proyecto, sin errores. La versión completa, con ciudad y 1.500 peatones, también se dibuja en este ordenador sin tarjeta gráfica.
- **La solución anterior fue un atajo.** Si el juego detecta un navegador automático, cambia la ciudad por un plano liso (`citymesh.js:33`) y baja de 1.500 a 128 peatones (`main.js:46`). Por eso las capturas normales enseñan un fondo vacío que ningún jugador verá. Para esta revisión oculté esa señal y capturé el juego auténtico.
- **No pude reproducir el cuelgue antiguo.** Por los comentarios del código, deduzco que era lentitud extrema del dibujado por software, no un bloqueo del juego.

### Personas invisibles al abrir

**Verificado.** La primera imagen se calcula con un tiempo transcurrido de cero (`main.js:431`) y `sim.js` divide la velocidad entre ese tiempo (`sim.js:248`). El resultado no es un número válido y se queda guardado: en la prueba aislada, **1.508 de 1.508 personas** quedaron dañadas para siempre. El menú muestra globos con "136" o "140" sin nadie debajo, y los líderes tampoco tienen corona. Al pulsar PLAY la ronda se crea de nuevo y la gente aparece. La miniatura del juego en el menú general (`thumb.jpg`) se tomó con este fallo: no sale ninguna persona.

### Gráficos

- **Funciona:** fachadas con ventanas y toldos, pasos de cebra, parques, azoteas con rampas, sombras suaves. "Blossom Hills", con árboles rosas, es la ciudad más atractiva. Con 300 personas en pantalla, la masa azul luce bien.
- **Falla:** los peatones son casi blancos (`people.js:11`) sobre aceras casi blancas. Son el objetivo del juego y cuesta verlos, sobre todo en Pastel Bay. La ayuda los llama "grey people".
- **Falla:** toda la gente tiene el mismo cuerpo, sin cara, ropa, pelo ni estaturas distintas.
- **Falla:** los edificios tapan la acción. Miden hasta 40 unidades y, con esta cámara, uno de 22 esconde unas 17 de suelo detrás; una calle mide 10. No hay transparencia ni silueta.
- **Falla:** no hay tráfico, palomas ni animación ambiental; solo un leve balanceo de los árboles.

### Interfaz

- Cronómetro, clasificación, contador y flechas hacia los rivales se entienden de un vistazo. Resultados, tienda y pausa están bien resueltos.
- Las flechas se amontonan: se ven dos o tres círculos superpuestos en varias capturas. El nombre de un rival cercano queda bajo el globo del jugador.
- La ayuda inicial no explica la regla más importante: **el grupo más grande absorbe al pequeño**.
- Todos los textos están en inglés.

### Mecánicas y control

- Probado desde el menú con toques: PLAY, arrastre, avance y botón Atrás (abre la pausa) funcionan.
- **Crecimiento lineal:** el jugador simulado "al más cercano" tuvo de media 11 personas a los 10 s, 29 a los 30 s, 58 al minuto y 123 al final. Es casi una por segundo toda la ronda. Falta el efecto bola de nieve.
- **Ciudad vacía para su tamaño:** mide 276 × 276 unidades y el primer contacto exige acercarse a 0,78. En mi prueba real, 20 segundos en línea recta (85 unidades) reclutaron a **cero** personas.
- **Batallas escasas:** ese jugador logró 0,0 eliminaciones por ronda y al final quedaban vivos 7,5 de 8 grupos. Una persona de diferencia ya decide el choque, sin margen para la habilidad.

### Dificultad

Rondas simuladas completas, con las reglas reales y sin gráficos:

| Cómo juega | Ciudad | Gana | Máximo medio | Monedas por ronda |
|---|---|---|---|---|
| No hace nada | Pastel (Easy) | 0 de 16 | 5 | 5 |
| Camina al azar | Pastel (Easy) | **12 de 16** | 49 | 72 |
| Al más cercano | Pastel (Easy) | **15 de 16** | 136 | 100 |
| Al más cercano | Sunset (Medium) | **15 de 16** | 139 | 101 |
| Al más cercano | Blossom (Hard) | **15 de 16** | 137 | 100 |
| Rival del juego, nivel máximo | Pastel | 1 de 16 | 23 | 33 |

No hacer nada no gana, y eso está bien. El "más cercano" conoce la posición de todos los peatones, así que una persona lo hará algo peor.

**Causa:** al llegar a un grupo de peatones, los rivales apuntan a su centro en vez de a las personas y dan vueltas alrededor (`ai.js:99`). En 6 rondas, 13 de 48 rivales pasaron el tiempo girando en una zona mínima; varios recorrieron 740 unidades y acabaron con 10 personas o menos.

**Probé un arreglo en una copia, fuera del proyecto:** que dentro del grupo vayan a la persona más cercana. Caminar al azar pasó de ganar el 75 % a **0 de 12**. El jugador ordenado bajó a 9 de 12 en Pastel y 7 de 12 en Blossom. Es una curva mucho más sana con muy poco cambio.

### Variedad, progresión y economía

- `buildWorld(cityId)` no usa el nombre de la ciudad: todas se construyen con las mismas reglas. El trazado cambia en cada partida, pero no su carácter.
- Comprarlo todo cuesta 7.710 monedas: 3.260 en colores, 2.450 en gorros y 2.000 en ciudades. A unas 100 por ronda son **77 rondas, unas 2,5 horas**. La primera compra llega en 2 rondas: buen ritmo.
- Nada de lo comprado cambia la partida. No hay misiones, retos ni niveles.
- Hay avisos de multitud hasta 2.000 personas, pero el máximo en 48 rondas del jugador ordenado fue 175. Los de 200 en adelante casi nunca se verán.

### Sonido (leído en el código, no escuchado)

Hay sonidos para reclutar (sube de tono con la racha), absorber, eliminar, perder y ganar. La música son 4 compases que se repiten cada 7,7 segundos, unas 15 veces por ronda. No crece con la multitud ni suena en el menú. No hay pasos ni rumor de gente.

### Técnica

- **Bien:** unas 60-74 órdenes de dibujo por imagen en calidad alta (límite del proyecto: 150) y unas 31 en baja.
- **Mal:** unos 1,2-1,4 millones de triángulos por imagen en alta y 0,6 en baja. Los árboles, farolas y coches de toda la ciudad se envían siempre, se vean o no. Deduzco que pesará en móviles medios; no lo medí en uno.
- Cambiar la calidad en la pausa no activa ni quita las sombras: solo se deciden al arrancar (`render.js:20`).
- Hay pequeñas creaciones de memoria en cada imagen (`standings()`, colores y degradados de `overlay.js:70`).
- `?warp=` descuenta el tiempo dos veces (`main.js:424`): con 45 quedan 30 segundos, no 75.

## 4. Plan de mejoras

Archivos en `web/games/crowd/`. Ordenado por efecto frente a esfuerzo.

### Fase 1: arreglos que más se notan

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 1 | No simular si el tiempo es cero y proteger la división | Devuelve la gente al menú | `main.js`, `sim.js` | Pequeño | El primer menú muestra multitudes bajo los globos |
| 2 | Rivales que vayan a la persona más cercana dentro del grupo | Devuelve el reto | `ai.js` | Pequeño | Caminar al azar gana menos del 15 % en 30 rondas |
| 3 | Peatones en gris azulado más oscuro, con contorno o sombra más fuerte | Son el objetivo y no se ven | `people.js`, `materials.js` | Pequeño | Se cuentan a simple vista en una captura de móvil en las 3 ciudades |
| 4 | Quitar el modo falso de las pruebas; si hace falta, activarlo solo con un parámetro | Ahora se revisa un juego que no existe | `main.js`, `citymesh.js`, `render.js` | Pequeño | `tools/shot.sh` enseña la ciudad |
| 5 | Más gente (2.600 probados) y peatones en grupos de 5 a 15, más cerca de la salida | Arranque lento | `config.js`, `sim.js` | Pequeño | 25 personas antes de 20 s; más de 190 de máximo medio |
| 6 | Edificio translúcido o silueta de color cuando tape al jugador o a un rival cercano | Se pierde la acción | `citymesh.js`, `materials.js` | Mediano | El líder se ve siempre al rodear una manzana |
| 7 | Nueva miniatura con una multitud grande | Es la portada en el menú general | `thumb.jpg` | Pequeño | Se ven dos multitudes chocando |

### Fase 2: profundidad

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 8 | Batallas con frente: absorción más rápida cuanto mayor la ventaja, y 1-2 s para escapar si es pequeña | El choque debe ser el mejor momento | `sim.js`, `fx.js`, `audio.js` | Mediano | De 2 a 4 eliminaciones por ronda |
| 9 | Dar papeles a los rivales: cazador, recolector, oportunista; el nivel de ciudad cambia su decisión | "Hard" debe ser difícil | `ai.js`, `config.js` | Mediano | El jugador ordenado gana cerca del 70 / 50 / 35 % por ciudad |
| 10 | Ciudades con reglas propias: puerto con puentes, colinas con escaleras, centro con tráfico que dispersa | Ahora solo cambian los colores | `world.js`, `citymesh.js`, `config.js` | Grande | Se reconoce la ciudad en una captura en gris |
| 11 | Mejoras en el mapa: silbato, zapatillas, megáfono, cada 20-25 s | Da decisiones y remontadas | `sim.js`, `hud.js`, archivo nuevo | Mediano | Aparecen de 4 a 6 por ronda y los rivales compiten por ellas |
| 12 | Campaña de 20-30 retos cortos y tres misiones por ronda | Motivo para volver | `store.js`, `hud.js`, `main.js` | Grande | Cada ronda avanza al menos un objetivo |
| 13 | Modos: última multitud en pie y contrarreloj | Rompe la repetición | `main.js`, `hud.js` | Mediano | Se eligen en el menú y guardan récord propio |

### Fase 3: identidad y pulido

| # | Qué hacer | Por qué | Archivos | Esfuerzo | Cómo comprobarlo |
|---|---|---|---|---|---|
| 14 | De 4 a 6 siluetas de peatón, con ropa, pelo, mochilas y alturas distintas | La masa parece clonada | `geom.js`, `people.js`, `materials.js` | Mediano | Cinco personas juntas no son iguales |
| 15 | Música por capas según el tamaño, pasos y murmullo | Sentir que crece | `audio.js` | Mediano | Bucle de 30 s o más; cambia a 25, 100 y 250 personas |
| 16 | No dibujar objetos fuera de cámara; árboles lejanos simples; calidad que cambie las sombras al momento | Fluidez y batería | `citymesh.js`, `geom.js`, `main.js` | Mediano | Menos de 500.000 triángulos en alta |
| 17 | Separar flechas que coincidan, ayuda con la regla "el grande absorbe al pequeño", textos en español | Lectura | `overlay.js`, `index.html`, `hud.js`, `main.js` | Pequeño | Ninguna flecha tapa a otra |

Los porcentajes de los puntos 2, 8 y 9 son objetivos propuestos, no resultados medidos.

## 5. Ideas creativas

1. **El desfile (recomendada).** La multitud no solo crece: adquiere oficio. Reclutas músicos, bailarines, ciclistas o cocineros, y cada proporción cambia cómo se mueve y suena tu grupo. Los músicos atraen gente de lejos, los ciclistas aceleran, los cocineros frenan a los rivales. La música del juego *es* tu desfile. Da identidad visual, sonora y estratégica, y aprovecha los puntos 14 y 15.
2. **Ciudad que despierta.** Cada barrio que recorres recupera color, luces y banderines; ganar es también ver la ciudad cambiar.
3. **Formas con el dedo.** Mantener pulsado junta la masa en cuña para romper a un rival; soltar la abre en red para reclutar. Añade habilidad sin botones.
4. **Hora punta.** Semáforos, metro y salidas del estadio sueltan oleadas a horas anunciadas en el mapa; todos corren hacia el mismo sitio y la batalla llega sola.

## 6. Estado

**Ninguno de estos arreglos está aplicado** a 1 de enero de 2027. El código revisado es idéntico al del APK de `dist/`.

No se pudo comprobar: fluidez y temperatura en un móvil real, el sonido de oído, la comparación con el juego de referencia ni una ronda entera jugada por una persona. Las pantallas de derrota y de victoria se revisaron solo en el código. La dificultad sale de simulaciones de 12 a 16 rondas por caso: sirve para ver tendencias grandes, no diferencias de pocos puntos.
