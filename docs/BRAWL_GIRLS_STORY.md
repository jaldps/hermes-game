# Brawl Girls Fashion Life: modo Historia, "El hilo rojo" (The Red Thread)

Documento de diseño. El guion completo, en inglés, está en `web/games/fashionlife/story/script.js` y su ampliación en `script2.js` (secciones 12 a 16). Este modo se añade a los encargos que ya existen (`story.js`, `cast.js`), que no se tocan.

## 1. Premisa

Port Amparo, un pueblo de puerto. Los viernes, en el bar The Halfway, {name} (Nina por defecto, 23 años) gana siempre el concurso de pasarela sobre una tarima que cojea. Una noche una cazatalentos la mira, pero no le mira el cuerpo: le mira el **dobladillo**. "¿Quién te cosió eso?" Su madre, a mano, con hilo rojo, por dentro.

De esa pregunta sale todo: una carrera (pasarela, revista o redes), amigas, rivales, amores que se cruzan y un secreto de hace 24 años. El vestido más famoso del mundo, el **Tide Dress** de la gran diseñadora Ottilie Vane, lo hizo en realidad la madre de la protagonista. Lo llevó una sola vez, lo dejó en una silla y se fue a casa en bata, embarazada de ella.

**Tema:** quién es dueño de tu nombre y de tu imagen. Aparece en la cláusula 14 del contrato, en las fotos retocadas, en las canciones de Lexi, en las portadas de Ruby y en la etiqueta del vestido.

**Tono:** sensual, cómico y con corazón. Coqueteo, besos y fundidos a negro; nada explícito. Todos los personajes son adultos. El juego no regaña: cirugía, revistas atrevidas, favores o quedarse con el novio de la amiga son decisiones con consecuencias, no sermones.

## 2. La protagonista

{name} siempre conserva el cuerpo, la cara, el pelo y la ropa que ponga la jugadora. Por eso ningún diálogo describe su ropa, salvo "el dobladillo" y "el hilo rojo".

- **Quiere:** se decide en la segunda escena (que la miren, dinero para su madre, o salir del pueblo) y vuelve en la última.
- **Su don:** se va un instante antes de que acabe la pose. Cree que es natural; en realidad su madre le enseñó su propia forma de andar mientras le ponía alfileres.
- **Su defecto:** se va antes del final también con las personas.

## 3. Personajes

### Mujeres con cuerpo de modelo (8)

| id | Nombre | Cuerpo | Carácter y voz | Quiere | Secreto |
|---|---|---|---|---|---|
| lola | Lola | camila | Mejor amiga, camarera. Ruidosa, jura por Santa Rita | Una peluquería con fuente | La aceptaron en una academia de Lisboa y no se lo ha dicho a su novio |
| vesna | Vesna | astrid_r | Abre todos los desfiles. Seca, lo cuenta todo con números | No llegar nunca tarde ni quedarse sin sitio | Paga la casa y los estudios de su hermano; sigue enamorada de Emily |
| imani | Imani | zuri | Dirige la escuela. "Otra vez" es su palabra más cariñosa | Que alguien entienda la pose como una frase | Su primer marido fue Cassian, que le facturó la luna de miel |
| emily | Emily | emily | La Emily de `cast.js`: mecánica y dibujante de cómics, pelo azul | Terminar su cómic | La heroína que dibuja es la protagonista |
| lexi | Lexi | lexi | La Lexi de `cast.js`: cantante, lee contratos por gusto. Reina de Swoonly | Recuperar sus canciones | Se manda flores a sí misma en directo |
| ruby | Ruby | vela | Estrella de Scarlet Hour, madre de un niño de seis años, descarada y protectora | Elegir ella la foto | Cobra lo mismo que en su primera portada |
| yuna | Yuna | hana | Compañera de piso, 22 años, pide perdón y siempre tiene hambre | Pagar su deuda | Es The Loose Thread, la cuenta anónima de cotilleos |
| tess | Tess | sofia | La nueva del bar, 21 años. Callada, hace una sola pregunta y es la exacta | Saber qué hacer con las manos | Practica la pasarela cuando el bar cierra |

Solo Lexi y Emily son las mismas mujeres de los encargos. Los otros seis cuerpos hacen personajes nuevos, con nombre propio, y no contradicen las biografías existentes.

### Personas del público (11)

| id | Nombre | Sexo, look | Papel | Quiere | Secreto |
|---|---|---|---|---|---|
| rosa | Rosa Quill | f, 0 | Cazatalentos honesta, habla como si pagara por palabra | Reparar algo | Hace 24 años vio que faltaba el nombre de Marisol y avisó tarde |
| cass | Cassian Thorne | m, 1 | Dueño de la agencia; sus cumplidos parecen facturas | Venderla con todos los nombres dentro | Escribió la cláusula 14 que echó a la madre; compra los cotilleos |
| ottilie | Ottilie Vane | f, 10 | Diseñadora famosa, trata las telas como personas | Que no se sepa, y que se sepa | 24 cheques a Marisol en un cajón, sin enviar |
| mum | Mamá (Marisol Reyes) | f, 12 | Costurera, pocas palabras y muy buenas | Que alguien diga su nombre en voz alta | Hizo el Tide Dress |
| mateo | Mateo | m, 7 | Carpintero de escenarios, novio de Lola | No ser "el equipaje de nadie" | Un teatro le ofreció trabajo y no cogió el teléfono |
| leo | Leo Castell | m, 5 | Editor de Scarlet Hour, se ríe de sí mismo | Salvar la revista de su abuela | Está arruinado |
| gus | Gus | m, 3 | Dueño del bar, mezcla los refranes | Que todos coman | Llevó a Marisol a Port Amparo en su furgoneta |
| quist | Dra. Quist | f, 6 | Cirujana franca y graciosa | Una segunda clínica | Prefiere sus plantas a su piso |
| dot | Dot Finch | f, 8 | Periodista de larga memoria | Saber por qué se fue aquella chica | Era su primera crónica y se la recortaron |
| otis | Otis | m, 13 | Fotógrafo de poquísimas palabras | Su exposición de volcanes | Tarda once meses en notar que coquetean con él |
| bruno | Bruno Falk | m, 9 | Mánager de Lexi, encantado de oírse | Ser "complicado" | Cuenta lo que no debe si alguien le escucha |

## 4. Las tres carreras

| Camino | Quién la guía | Conflicto | Misiones propias |
|---|---|---|---|
| Pasarela (`run`) | Imani y Vesna | La ponen en el sitio de Vesna: aceptarlo, compartirlo o preguntarle | You Float, I Cut; Forty-Four Metres; The Grand Season |
| Revista sensual (`mag`) | Ruby y Leo | Le retocan el cuerpo sin permiso; la revista está a punto de venderse | Whose Waist Is That?; Three on a Sofa; Number Six Hundred |
| Influencer (`inf`, app inventada **Swoonly**) | Lexi | Publicidad falsa, peleas fingidas, no saber apagar el móvil | The Night Bus; Enormous; Eleven Million |

Durante los capítulos 1 a 3 las opciones suman puntos en las tres. Al final del capítulo 3 (`crossroads`) la jugadora se compromete con una.

## 5. Estructura

1. **The Halfway.** Bar, tarjeta, madre, contrato con la cláusula 14, primeras fotos, escuela y debut.
2. **Girls Who Say Yes.** Piso con Yuna, Lexi, Ruby, el Neon, Emily y Vesna. Aparece The Loose Thread. Lola confiesa lo de Lisboa; Mateo, lo del teatro.
3. **The Tide.** Ottilie reconoce el hilo rojo. Clínica, playa con Leo y Ruby, azotea y elección de carrera.
4. **Three Roads.** Dos misiones de la carrera elegida. Tess viene a preguntar por las manos. Fiesta en el ático: a medianoche hay que elegir.
5. **The Red Thread.** Filtración, el vestido, la verdad de la madre, la de Rosa y la de Yuna. En la gala se decide qué hacer con el secreto.
6. **Whose Name Is on the Door.** Cassian quiere vender su nombre. Lola antes de irse, la misión final y la última puerta.

**El misterio y sus pistas:** la pregunta de Rosa; la madre se pincha; Rosa dice "ella siempre leía"; Imani nota que esas frases no son de costurera; el cajón de Ottilie; "la última chica a la que regalé un vestido me dejó otro"; Leo guarda una foto de una espalda; Gus dice "tu madre lo dijo igual". Para la filtradora: el cotilleo sabe que el hilo es *rojo*, y publica un chiste que solo oyeron tres personas.

## 6. Misiones y desbloqueos

"Op." es opcional. Una partida solo con lo obligatorio tiene 17 misiones; con opcionales, unas 21.

| Cap. | Misión | Tipo | Desbloquea |
|---|---|---|---|
| 1 | Clean Face, Flat Shoes | fotos | Satin Crop |
| 1 | The Hip Is the Verb | curso | poses de moda |
| 1 | Third on the List | desfile Noir & Gold | Black Patent, Neon Club |
| 2 | Half a Second Late | directo | Lemon String, poses de torso |
| 2 | It's Your Sofa | curso | poses boudoir, Violetta, dúo con Ruby |
| 2 | The Fourth Plank | desfile Neon | Sequin Night, andar sway, azotea |
| 2 op. | Two Girls from Port Amparo | fotos a dúo | **dúo con Lola**, Denim Strap |
| 2 op. | About Some Shelves | cita | historia de Mateo |
| 3 | What Other Girls Are Afraid Of | diseñadora | **Violet Latex, Red Vinyl** |
| 3 op. | The Volume Up | **cirujana** | curvas |
| 3 | The Ring and the Harness | diseñadora | **Night Harness, Playsuit Garter**, poses de espalda |
| 3 | The Sun Is Leaving | fotos con Ruby | White Teardrop |
| 3 op. | Page Forty | cita | romance con Emily |
| 3 | Wind from the West | desfile azotea | Laced Midnight, White Gallery |
| 4 run | You Float, I Cut | curso | poses de acción, dúo con Vesna |
| 4 run | Forty-Four Metres | desfile White Gallery | Mercury Body, andar akimbo |
| 4 mag | Whose Waist Is That? | fotos | Net over Red Lace, poses tumbada |
| 4 mag | Three on a Sofa | fotos a trío | **trío Ruby + Yuna**, Silvana |
| 4 inf | The Night Bus | directo | Pink Moto |
| 4 inf | Enormous | fotos con Lexi | **dúo con Lexi**, Racer Red |
| 4 op. | One Towel, No Husbands | fotos a trío | **trío Lola + Yuna**, poses de rodillas |
| 4 op. | The Page Called Opera | cirujana | reloj de arena y resto del catálogo |
| 4 | One Mouth, One Midnight | fiesta | Crystal Black, pareja |
| 5 | The Tide Dress | diseñadora | Turquoise Tide |
| 5 | Small, Small, Long | cita con la madre | la verdad |
| 5 | Twenty-Four Tides | desfile Emerald Garden | Mirage Silk, Emerald Garden |
| 6 op. | A Tray of Ice | cita con Lola | reconciliación |
| 6 | Una final por carrera | desfile, fotos o directo | la última puerta |

Además hay **5 trabajos sueltos** repetibles para los días libres y **4 encargos de favor** (gratis o casi), que aparecen cuando alguien se cobra un secreto.

## 7. Dinero, encanto, secretos y sospechas

**Dinero.** Empieza con 150. Sin gastar nada se acaba con unos 8.000; la tienda entera cuesta más, así que hay que elegir. La tienda (`SHOP`) tiene 5 pasos de cirugía, 12 conjuntos, 5 cursos, 4 regalos y 3 cosas de casa.

**Encanto (`charm`).** Sube con coqueteos, fiestas, cursos y cirugía. Con la cirujana, la diseñadora, el jefe o el fotógrafo ella puede *elegir* coquetear por un descuento: 30 %, 60 % o gratis según su nivel. Siempre empieza ella, se queda en una mirada, un baile o un beso, y en toda escena puede parar sin castigo. A veces sale mal y tiene gracia: Gus cree que se le ha metido algo en el ojo y avisa a su madre.

**Secretos.** Cada favor de Quist, Ottilie, Cassian u Otis deja un secreto. Después piden algo a cambio, y **siempre es trabajo**:

| Respuesta | Resultado |
|---|---|
| Hacer el trabajo gratis | Secreto saldado; cansa y no paga |
| Pagar lo ahorrado | Secreto saldado, sin más |
| Negarse | Puede filtrarse y bajar la reputación |
| Contarlo ella misma | Se acaba para siempre; pierde poca reputación, o incluso gana, y gana respeto |

El de Ottilie se cruza con el misterio: "la última chica a la que regalé un vestido me dejó otro". El de Cassian se cruza con el capítulo 6: si ella ya lo contó, su libro verde no sirve de nada.

**Sospecha (`heat`, 0 a 100).** Sube con cada favor, con los móviles y con las dobles vidas; baja con el descanso. A 40, 70 y 90 alguien pregunta. **La buena respuesta es la que coincide con lo que pasó de verdad:** cada cita de encanto guarda dónde estuvo (terraza, coche, puerto) y qué bebió (sidra, champán, té). Quien prestó atención se salva. Quien falla pierde dinero, reputación o confianza, y se abre otro hilo. Siempre puede decir la verdad.

**Días libres (`LIFE`).** Dos huecos por día: trabajar, fiesta (5), citas (3 por romance), amigas (2 por cada una de 6), curso, descanso (4), tienda o clínica. Hay 10 sucesos al azar. Si vive de fiesta, Rosa se presenta en el piso: "He tenido que describirte de memoria".

## 8. Relaciones y triángulos

- **Primer triángulo: {name}, Lola y Mateo.** Lola se quiere ir y no se atreve a decirlo; él está solo aunque tenga pareja. No es un premio: "No digas que me has robado. No soy una bicicleta". Se puede contar a Lola antes, y duele pero sana, o besarle a escondidas: Lola aparece con una bandeja de hielo.
- **Segundo triángulo: {name}, Emily y Vesna.** Vesna dejó a Emily con una lista numerada de razones y se arrepiente. Se puede quedar con Emily, dejar que Vesna diga su frase o hacerse a un lado.
- **Donde se cruzan:** en la fiesta del ático están todos. Elegir a uno hiere a quien esperaba: si besa a Mateo, Emily cancela "la página 41"; si elige a Emily, Mateo ya había dejado a Lola por ella.
- **Tercer romance:** Leo, con el dinero y las portadas de por medio.
- Cada tercera cita puede acabar en pareja, ruptura o lío doble.
- **Rival que puede ser aliada:** Vesna. Lleva la cuenta de los favores; con amistad suficiente, el día del contrato entran 31 renuncias a la vez.

## 9. Los finales

Son seis. El sexto, *Names on a Napkin*, tiene su propio camino desde el capítulo 1 y está en la sección 12; se comprueba antes que estos cinco.

Se comprueban en este orden. La decisión `fin` se toma en `last_door`.

| Final | Condición exacta | Resumen |
|---|---|---|
| 1. The House with the Good Lamp | `fin: home` y `partner: mateo` | Pedida en la playa, boda y, un año después, embarazada: da cursos online de modelaje desde casa y hace shows de poses en directo. Tess lleva la agenda, Mateo sale en el plano. Termina con el bebé |
| 2. Halfway to Everything (sorpresa) | `fin: house`, `marisol_named` y `friend_vesna >= 3` | Funda la casa de moda REYES con su madre y Vesna en un almacén de pescado. Ottilie pide trabajo cosiendo dobladillos. El primer desfile es en el bar, y ella lo mira desde el taburete de Rosa |
| 3. Supermodel | `fin: road` y `path: run` | París, la pasarela más larga del mundo, el último desfile de Vesna |
| 4. Scarlet Hour | `fin: road` y `path: mag` | Portada y directora de la revista con Ruby. Cassian viene a pedir trabajo: el espejo necesita limpieza |
| 5. Closed for Dinner | siempre disponible (llega quien siguió `inf`) | Dueña de un tercio de Swoonly, en el antiguo despacho de Cassian. Una tarde apaga el directo ante once millones y se va a cenar |

- `partner: mateo` exige `love_mateo >= 3` en la fiesta y no romper después. Los puntos salen de escenas opcionales, así que hay que buscarlos.
- `marisol_named` se consigue en la gala, sacando el hilo a la luz o haciendo que Ottilie lo diga.
- Reputación, encanto, pareja y dinero cambian frases dentro de los finales, pero no los cierran: se llega a los cinco coqueteando siempre o nunca.

## 10. Consecuencias que vuelven

★ marca las inesperadas.

| Elección | Marca | Dónde vuelve |
|---|---|---|
| ★ Qué contestar a la mesa nueve | `nine` | Era la Dra. Quist de vacaciones; lo recuerda en la clínica |
| ★ El chiste de los presidentes y las papadas | `chin_joke` | Sale publicado, llaman embajadas, delata a Yuna y un ministro la pide para una foto |
| ★ Leer, corregir o burlarse del poema del camarero | `poem` | Es sobrino de Dot; cambia cómo la trata en el capítulo 5 |
| ★ Preguntar por los maridos de Imani | `imani_husband` | El primero era Cassian; sirve para tumbar el contrato |
| ★ Ser amable con Tess | `friend_tess` | Vende a Cassian una mentira sobre lirios que lo delata; si no, le vende una verdad |
| ★ Dar comida a las limpiadoras | `cleaners`, `shred_bag` | Le entregan los papeles triturados de Cassian |
| ★ Empujar a Lola al frente de la foto | `lola_front` | La academia de Lisboa la enmarca |
| ★ Firmar el programa de la fila dos | `signed_row2` | Esa compradora hace el primer pedido de la casa Reyes |
| ★ Contar a Bruno la caída de Yuna | `bruno_yuna` | Yuna acaba con película propia |
| ★ Regalar el zapato y la canción | `cheap_roses` | Las flores anónimas de Lexi traen un zapato y una pera |
| Dar a Yuna todo el bocadillo | `roll` | No envió la peor foto |
| Prestarle cien | `lent_yuna` | Primera página de su carpeta |
| "Sigues siendo mi compañera" | `still_flatmate` | Dejó de escribir ese día |
| Preguntar quién la llama | `saw_calls` | "No hay ningún dentista" |
| Dejar ver, guardar o enmarcar la factura | `bill_seen`, `bill_framed` | Se filtra, o la doctora se emociona |
| Leer el contrato con mamá | `clause_out` | Gana el capítulo 6 en el acto |
| Preguntar por la cláusula 14 | `asked_clause` | "Dije que me acordaría" |
| Leer la página nueve en el sofá | `page_nine` | Reconoce el hueco del contrato |
| Coser el tirante de Vesna | `helped_vesna` | Vesna reconoce la puntada en el Tide Dress |
| Darle el abrigo | `gave_coat` | Lo devuelve remendado con hilo rojo |
| Caerse once veces con ella | `falls` | Imani se entera y vuelve en París |
| Media tarta | `cake` | Vesna lleva la lista de tartas que ha comido |
| Compartir el puesto de París | `split_slot` | Abren juntas |
| Preguntar por la rodilla de Imani | `asked_knee` | Lleva su viejo número en el zapato |
| Su "no" en el estudio | `my_rule` | Las fotos retocadas |
| "Pide el doble" | `ruby_double` | Ruby lo pide de verdad, en su nombre |
| Preguntar por el niño y los cangrejos | `ruby_boy` | Sostiene el reflector en la portada final |
| Preguntar por el volcán | `volcano` | Otis cancela justo ese |
| Contar el secreto de Lisboa | `told_secret` | Lola lo sabe y duele |
| Dinero en la maleta | `suitcase` | "¿Quién esconde dinero en un calcetín roto?" |
| Decirle que la ciudad es solitaria | `told_lonely` | Llama a las siete incluso cuando la odia |
| Meterse en el armario | `wardrobe` | Está en la casa nueva, con la puerta abierta |
| Vender el té | `sold_tea` | Pepita solo quería hablar |
| Vivir de fiesta | `wild` | El portero devuelve el zapato; Rosa se presenta |
| Horquillas para todas | `hairpins` | Las llevan en el White Gallery |
| Rima para la canción | `song_line` | El dos por ciento le compra un sillón |
| Vuelo de un día para Tess | `tess_flew` | La tarjeta de embarque en su zapato |
| Deseo de la primera noche | `want` | La última escena en el bar |

## 11. Mapa de escenas

Principales, en orden. Las del capítulo 4 dependen del camino.

- **1:** `bar_open` → `street_card` → `mum_first`; `agency_first`, `studio_polaroids`; `school_first`, `school_after`; `backstage_debut`, `debut_after` (o `debut_fail`)
- **2:** `loft_move`; `lexi_meet`, `lexi_after`; `ruby_meet`, `ruby_after`; `club_neon`, `club_after`; op. `lola_shoot`, `lola_shoot_after`, `cafe_mateo`
- **3:** `atelier_open`, `atelier_praise`, `atelier_hem`; `beach_call`, `beach_sunset`; `backstage_rooftop`, `crossroads`; op. `clinic_visit`, `clinic_after`, `street_emily`
- **4:** `roads`; run `run_class_b`, `run_white_after`; mag `mag_cover_b`, `mag_trio_after`; inf `inf_live_after`, `inf_collab_b`; `penthouse_party` → `mid_mateo`, `mid_emily`, `mid_leo` o `mid_alone`; op. `trio_b`, `clinic_two`
- **5:** `thread_leak`; `tide_fitting`, `tide_hem`; `mum_truth` → `rosa_truth` → `yuna_truth`; `gala_before`, `gala_after`
- **6:** `contract_war`; op. `lola_reckoning`; `fin_run_b`, `fin_mag_b` o `fin_inf_b`; `last_door`
- **Finales:** `end_home`, `end_house`, `end_run`, `end_mag`, `end_inf`, cada uno con una segunda parte en otro decorado (`..2`)

Vida diaria: `charm_*` (8), `sus_*` (10), `ask_*`, `leak_*` y `own_*` (12), `party_*` (5), `date_*` (9), `friend_*` (12), `rest_*` (4) y `rand_*` (10).

Total de `script.js`: 138 escenas y 158 momentos de elección. Las de `script2.js` están en la sección 16.

---

# Ampliación (`script2.js`)

Tres personas nuevas del público: **Dario** (m, 11), trompetista del Halfway, llega y se va siempre dejándose algo; **Anselm Roth** (m, 15), joyero, casado con su tienda; **Paloma Serrat** (f, 14), dueña de un yate que nunca ha salido del muelle porque se marea.

## 12. El sexto final: Names on a Napkin

Ella espera un bebé, no sabe de quién es y termina donde empezó: un viernes en el Halfway, desfilando embarazada sobre la tercera tabla. Es un círculo, no un castigo. Nadie la riñe y ella es la única tranquila.

**Se elige jugando, no por accidente.** `drift` crece cada vez que deja en el aire la pregunta "¿somos algo?". Hace falta `drift >= 7` y que, en el capítulo 5, sigan vivas al menos dos relaciones con hombres con los que ha habido "una mañana con dos tazas" (`morn_mateo`, `morn_leo`, `morn_dario`, `morn_bruno`). Con un solo hombre, el camino no se abre. Y en `who_strange` todavía puede decir "es el arenque": entonces era el arenque y el camino se cierra.

| Cap. | Escena | Detrás de | Qué pasa |
|---|---|---|---|
| 1 | `who_trumpet` | `bar_open` | Dario pregunta por primera vez "¿somos algo?". Se deja el cepillo de dientes |
| 1 | `who_calendar` | `mum_first` | El calendario de la carnicería. Tinta, "dentista" para todo lo bueno, o en blanco. Mamá: "tuve una idea muy aproximada de cuándo" |
| 1 | `who_bakery` | `debut_after` | Las cuatro de la mañana. Quedarse, un beso o que la acompañe tocando |
| 2 | `who_brush` | `loft_move` | Cinco cepillos para dos personas. La profecía de Lola |
| 2 | `who_pavement` | `club_after` | Dario se va seis semanas en un crucero y vuelve a preguntar |
| 3 | `who_pier` | `beach_sunset` | Leo y su barca con agujeros, achicando hasta que sale el sol |
| 3 | `who_dentist` | `crossroads` | Vesna lee el calendario: "Nueve dentistas en un mes". Cuenta mejor que ella |
| 4 | `who_doors` | `roads` | Mateo, Leo y Dario coinciden en el piso. Tres salidas en diecinueve segundos, o la verdad |
| 4 | `who_cups_*` | escenas de medianoche | La mañana siguiente con Mateo, Leo o Dario |
| 5 | `who_strange` | `tide_fitting` | Se marea con el Tide Dress puesto. Ottilie: "la última chica que lo llevó se puso de ese color" (era su madre, embarazada de ella) |
| 5 | `who_test`, `who_napkin` | `yuna_truth` | La prueba junto al salero, con Tess y Lola (o Lola al teléfono, si está enfadada). Los nombres en la servilleta, incluido el suyo, y la cuenta de Vesna |
| 5 | `who_tell` → `who_table` o `who_doorstep` | `gala_after` | Lo cuenta a todos a la vez, uno a uno o a nadie. Mateo se arrodilla con una arandela, Leo compra un cochecito con matrícula, Dario huye y se deja la trompeta, Bruno manda cuarenta peras |
| 6 | `who_sides` | `contract_war` | Las amigas toman partido: hay una porra en la pizarra del bar. Vesna apostó cien a "datos insuficientes" |
| 6 | `who_door` | `last_door` | Un sobre con la respuesta: al dobladillo, a la estufa o bajo la mesa coja. Ella decide qué forma tiene su familia |
| Final | `end_who`, `end_who2` | | Espejo de `bar_open`. Tónica con tres limas. Mamá confiesa que no hubo un saxofón, sino varios: "Te miré y se me olvidó preguntar". Última imagen: ella posando, embarazada, bajo el foco |

`pregnant: true` se pone al empezar `end_who` y no se quita: en este final no aparece el bebé. "home" sigue disponible para quien es fiel a Mateo.

## 13. Testigos

El motor cuenta los romances (`romances`) y, tras fiestas, citas y favores, alguien puede haber visto algo. Siempre es idea de ella ofrecer dinero, un favor, una cena o la verdad; quien pide algo pide dinero o trabajo. `hush_<id>` recuerda el trato y la escena de vuelta depende de él.

| Testigo | Desde | Dinero | Favor | Romance | Qué pasa luego |
|---|---|---|---|---|---|
| Tess | 1 | sí | dice que está "en la bodega" | no | Un cliente pide ver los nabos |
| Yuna | 2 | sí | fregar | no | Con favor es leal; pagada, se le escapa que cobró |
| Cassian | 2 | sí | aparcamientos | "tendría que facturarle las flores" | **Vuelve a pedir más** ("era la edición de primavera") |
| Otis | 2 | sí | trípode | **sí** | La expone como volcán número trece: "Dormido" |
| Ruby | 2 | se ofende | canguro | se ríe | La cubre con cuarenta minutos de tiburones |
| Vesna | 2 | **emite un recibo** | ensayo de las cinco | no | Dot encuentra el recibo |
| Bruno | 2 | sí | escuchar lo de las peras | **sí** | Quiere hacerlo oficial con nota de prensa |
| Quist | 2 | la recepcionista sospecha más | regar 61 helechos | **sí** | Celosa: pone a los cactus los nombres de los otros |
| Anselm | 2 | sí | lucir diamantes | halagado, pero casado con su tienda | Lo menciona en el trabajo de la joya |
| Paloma | 2 | sí | dar de comer al gato | **sí** | Suelta amarras para tenerla solo para ella: nueve metros |
| Lexi | 3 | sí, con contrato | gominolas | se ríe: no le quedan miércoles | Defiende el contrato |
| Ottilie | 3 | - | ordenar botones | **sí** | Le vacía un cajón |
| Dot | 3 | **es el titular** | algo mejor el domingo | dice que sí a la cena **y lo publica igual** | Se acuerda de la cena |
| **Rosa, Imani, Mamá y Gus** | 2-3 | empeora | empeora | empeora | Honestos: solo sirve la verdad. La sorpresa es Gus: guardó un secreto 24 años gratis. Con Gus y Mamá se puede arreglar en la segunda escena |

**Se encuentran por casualidad:** `meet_lift` (Mateo y Leo encerrados en un ascensor), `meet_soup` (Emily y Leo, misma hora, mesas vecinas), `meet_encore` (Leo contrata a Dario para una serenata). **Todo sale a la luz:** `out_cards`, la mala (cuatrocientos invitados y todas las tarjetas dicen "acompañante de {name}"; pierde dinero, reputación y los romances nuevos), y `out_team`, la buena (sus romances forman el equipo ganador del concurso del bar, "Los Dentistas").

## 14. Trabajos de alto nivel

Repetibles; la escena previa cambia a partir de la segunda vez.

| Cap. | Trabajo | Se abre con | Paga |
|---|---|---|---|
| 3 | Orchard, the Perfume | Curves | 600 |
| 3 | A Garage in Every Town (calendario) | Curves + Playsuit Garter | 750 |
| 4 | Read It First (vídeo de Lexi) | Pink Halo + fama 20 | 850 |
| 4 | Six Hundred Thousand Glasses (champán) | Hourglass | 900 |
| 4 | The Ship That Stays (yate) | Gold Lame | 1000 |
| 4 | Nought to Dinner in Four (salón del automóvil) | Full Bust | 1100 |
| 5 | Nineteen Steps in the Desert (revista) | Grand Finale | 1500 |
| 5 | The Northern Tear (joya) | Hourglass + Gilded Strap | 1900 |
| 6 | The Goddess in Act Three (ópera) | Opera | 3000 |

Trabajos de favor, una vez cada uno y casi sin paga: Cassian, Vesna, Dot, Ottilie, Lexi y Anselm (`j_w_*`).

## 15. Lujos

| Objeto | Precio | Quién puede | En casa | Cada mañana |
|---|---|---|---|---|
| The Word MINE, in Pink | 800 | tras Swoonly | neón | redes +1 |
| A Week Without a Telephone | 1200 | sospecha 40 | - | baja mucho la sospecha, una vez |
| Nine Songs, Seven of Them Hymns | 1400 | fiestera (3) | gramola | energía +4 |
| A Brass Telescope | 1800 | fama 20 | telescopio | energía +3 |
| The Dresser with the Three Mirrors | 2200 | tiene Gilded Strap | tocador | encanto +1 |
| A Bar of Her Own ● | 2600 | fiestera (5) | barra | energía +6, -20 |
| One Leg of a Racehorse ● | 2800 | lleva puesto Gold Lame | - | -30 |
| The Pearls from the Closed Shop ● | 3200 | lleva puesto Mirage Silk | - | - |
| Nine Fish Who Are Friends | 3400 | Curves | acuario | energía +7, -25 |
| A Scooter That Rattles in Tune | 3800 | tiene Ring Catsuit | scooter | energía +6 |
| Woman Leaving a Party ● | 4200 | fama 30 | cuadro | reputación +1 |
| Herself, in Gold ● | 5200 | Hourglass + Grand Finale | estatua | +40 |
| Lot Nineteen: A Piano ● | 6000 | tras el ático, fama 30 | piano (el que perdió Leo) | energía +8 |
| The Lamp from the Honeymoon Suite | 7500 | Full Bust | lámpara de araña | reputación +1 |
| A Box at the Opera, for Life | 7800 | Opera | - | reputación y encanto +1 |
| The Very Serious Car ● | 9500 | Grand Finale + revista del desierto | coche | encanto +1, -60 |
| The Northern Tear | 30000 | lleva Gilded Strap + trabajo de la joya | - | fama +10, encanto +5, una vez |

● tiene escena propia. **Pegas que se descubren después:** Bruno se cuela a tocar el piano, los nueve peces acaban siendo uno, el cuadro es falso (lo pintó Otis, y la espalda es la de su madre), a la estatua le rezan los que van a examinarse, la factura del veterinario se divide entre cuatro patas y el telescopio enseña a Cassian bailando solo.

**Cuatro fiestas más:** `party_yacht` (tener Gold Lame), `party_casino` (si lo lleva puesto, "ha venido vestida de premio"), `party_view` (fama 18) y `party_pool` (Curves).

## 16. Mapa y marcas nuevas

Camino `who_*` y `end_who*` (21); testigos `wit_*` (30); encuentros y revelaciones `meet_*`, `out_*` (5); fiestas (4); trabajos `gig_*`, `job_favour` (10); compras `buy_*` (7); percances `lux_*` (6); azar `rand_*` (4).

Total de `script2.js`: 87 escenas y 97 momentos de elección.

Marcas: `affair_<id>` (Otis, Quist, Bruno, Ottilie, Paloma, Dario), `hush_<id>`, `job_w_<id>`, `drift`, `morn_<id>`, `cand_<id>` (los nombres de la servilleta), `expecting`, `expecting_unknown`, `all_out` ("badly" o "well"), `lux_<objeto>`. `script2.js` nunca cambia `partner`, `fin`, `path` ni `thread`.

## 17. Finales largos y créditos (`script3.js`)

Cada final se ve así: sus dos escenas de siempre, hasta cuatro **epílogos** de personajes que la jugadora ha tratado (`EPILOGUE`: Lola en Lisboa, la deuda de Yuna, Vesna de maestra, el cómic de Emily, Ruby, Lexi, Cassian y Rosa, Otis y la doctora, Tess, la madre y Gus, Dot, y la villa si hay lujos), una **última escena** propia (`coda_<final>`) y unos **créditos** en los que ella posa mientras pasan sus cifras, las fotos que guardó y el reparto. `no` indica en qué finales sobra un epílogo porque ya se cuenta.

`empty: 1` en una escena deja el decorado sin clientes (el bar cerrado).

## 18. Álbum (`album.js`)

- **Finales:** se guardan solos. "Watch" los repite con el cuerpo, la ropa, las marcas y las respuestas de entonces.
- **Escenas:** la estrella de la barra superior guarda la que se está viendo.
- **Fotos:** la cámara de la barra superior, en escenas y en casa; y tocando una foto al acabar un trabajo.

Se entra desde Story, desde People o desde la tarjeta del final. Cada cinta guarda el estado del día en que empezó y las respuestas elegidas, no un vídeo. Al repetir, la partida de hoy se aparta y vuelve intacta (`watch()` apaga `canSave` mientras dura). Va en IndexedDB (`fashionlife.album`), con tope de 120 cintas y 240 fotos. Si cambia el texto de una respuesta en el guion, las cintas viejas toman la primera opción en ese punto.

## 19. La cuarta entrega (`script4.js` textos, `life.js` reglas)

Todo lo que recuerda `life.js` va en `S.story.x`; las partidas antiguas lo crean al cargar.

- **Cassandra** (cara de la agencia y novia de Cassian, que la usa). Orden: `cas_enter` (cap. 2), `cas_orders`, `cas_sofa`, `cas_crack`, `cas_book`, `cas_kiss` (opcional) y `cas_last`. Cada 4 a 6 días prepara una jugada: un trabajo, una amiga, un secreto o un romance. Se avisa con `tip_*` y hay tres días para adelantarse desde su página; si sale bien, `foil_*` o `cas_trap`; si no, `cas_job`, `tempt_*`, `cas_secret` o `steal_*`. Tres salidas: libre, dueña o de vuelta con él.
- **Memoria.** `deed_<id>` guarda lo último que ella le hizo a cada persona (plantar, sobornar, defender, mentir, cumplir, cuidar, herir, decir la verdad). La próxima vez que hablan en una escena de diario, esa persona saluda con la frase de `HELLO`. Las escenas `def_*` dan ocasión de defender a una amiga.
- **Romances.** A los 5 días sin verse, `cool_*`; a los 9, `other_*`; con dudas y varios romances, `jeal_*`. Llamar gana dos días. `eve_*` y `hang_*` son citas y tardes que se pueden repetir.
- **Semana.** Cada 5 a 7 días llegan dos o tres invitaciones para la misma noche. A quien se deja plantado se le dice la verdad, una excusa o nada.
- **Dudas.** `doubt_<id>` de 0 a 100 por persona. Con 40 o más pregunta (`doubt_*`), y hay que repetir la excusa que oyó. Las parejas de `TALKS` se cuentan las cosas.
- **Ropa.** `look` vale `gala`, `daring`, `discreet` o `casual` según las prendas. `DRESSED` añade respuestas a escenas que ya existían, con su etiqueta.
- **Embarazo.** Señales `sign_*` desde el capítulo 5 y escenas `exp_*`; la barriga crece por días; trabajos `g_round`, `g_high` y `g_names`.
- **Trabajos.** Tipo nuevo `dance` (`d_bar`, `d_club`, `d_stage`, `d_rival`, `g_dance`, `g_pole`). Los pasos son bailes grabados (`runway/dances.js`); `MOVES` en `story/gestures.js` dice qué baile y desde qué segundo. Imprevistos en `MISHAPS`, como mucho uno por trabajo. Resaca o copas de más en `STATES`, la mañana siguiente a una noche larga. `mis_admirer` es una escena rara: ella lo para y él paga las consecuencias.
- **Poses.** Cada familia sube con el uso (3, 7 y 12): más margen y más puntos, y al final es su estilo y llegan encargos `sty_*`.
- **Mapa.** Al empezar cada capítulo se guarda el estado (`chapters` en el álbum). Volver atrás conserva la partida de ahora como "Where you left off". `FORKS` lista los caminos.
- **Cámara y pantalla.** Un dedo gira, dos acercan o desplazan, la rueda acerca; un toque pasa el texto. "Give the camera back" la devuelve. La pantalla gira con el móvil; en la app hay un botón para girarla y un ajuste para fijarla.

## 20. La quinta entrega: la hermana, los clientes y siete ciudades

Textos en `script5.js` (casa) y `script6.js` (viajes), escritos con el lenguaje corto de `write.js`. Las reglas están en `world.js`; el escenario libre, en `stage.js`; las portadas, en `covers.js`.

- **Líneas que avanzan solas.** `LINES` (Paz, Nico, Vesna, trabajo, madre) enseña una escena como mucho cada medio día, con los días de descanso que dice cada una. Lo que ya pasó queda en `S.story.seen`.
- **Paz.** Mayor de edad (22). `paz_path`: `charm` (abrir puertas con su encanto), `work` (trabajar) u `own` (lo suyo). `friend_paz`, `paz_need` (deudas), `paz_skill` y `paz_star` deciden qué acepta y cómo termina. Con `charm` puede salir con alguien que ya sale con la protagonista (`two_<id>`): compartir por separado, dejar que elija, ceder o un duelo de pole o de pasarela.
- **Nico.** El novio rico de Paz. `affair_nico`, `nico_gifts`; salidas en `nico_done`: `told`, `silent`, `quit`, `found`, `warned`.
- **Clientes privados.** `CLIENTS`. Antes del desfile se acuerda el trato: bailar cerca cobra el doble, sin contacto cobra la mitad, un pole cobra lo normal. Después, `pn_<id>` ofrece pasar la noche (fundido a negro): `whisper` abre clientes y `brands` cuenta las marcas respetables, que suben o bajan. A Paz se le cuenta siempre qué es antes de que conteste.
- **Viajes.** `CITIES`: Moscú, Tokio, Los Ángeles, México, Río, Nueva York y Shanghái. Fuera hay otro planificador; el tiempo con la gente de casa se detiene. Cada ciudad tiene arco, romances, cliente, fiesta, clínica (menos México) y algo propio: brindis, cabina de fotos, rodaje, cartas, escuela de samba, la valla con su portada y un vestido a medida.
- **Vodka.** En Moscú se brinda antes de trabajar (`TOAST`). El nivel cambia la cámara, los puntos y el guión (`TIPSY`). Siempre hay té; embarazada, solo té.
- **Bailes.** En cualquier trabajo de baile se elige el estilo (`STYLES`), pole incluido. En "Party" y "Go out" puede bailar sola.
- **Go out.** Compras con las chicas (probar, regalar, posar, bailar, foto y video), portadas, clientes, viajes, portafolios, álbum y mapa.
- **Portadas.** `MAGS`: 18 revistas inventadas, cinco diseños y tres titulares. El pago depende de la ropa, la pose y, en algunas, la figura. Se guardan como fotos con `kind: 'cover'`.
- **Álbum.** Hasta 2000 fotos y 60 videos (IndexedDB). Cada foto lleva `who`, y con eso se arma el portafolio de cada chica.
- **Finales nuevos.** `sisters` ("Two Names on the Door") y `paz` ("The Other Miss Reyes"). Las puertas se añaden a la última pregunta con `LAST_DOOR`.

Dos reglas que se pasan por alto: los trabajos grandes de la historia dejan de uno a tres días libres entre sí (`mainAt`), así que una vida dura de 37 a
50 días y unas 150 escenas; y algunos trabajos dicen qué figura buscan (`wish()` en `world.js`): +50 % si la tiene, +15 % si casi.

## 21. Dos a la vez (embarazo)

`script7.js` (textos), `two.js` (reglas), `moves7.js` (gestos y parejas), `poses7.js` (26 fotos, el baile lento `dance_sway` y el andar).

- **Tres entradas, una por vida** (`bump_career`): `first` empieza en el capítulo 1 o 2 con un ex; `second`, en el 3 o 4, con un padre que es de otra
  (`exp_who` = `nico` o `cassian`); `event` se ofrece varias veces desde el día 4 (un amante, el ex o nadie sabe quién). En la prueba decide el jugador:
  "Two lines" o "One line", que cierra esa puerta y deja las demás abiertas.
- **Finales**: `one` ("Let Out") y `two7` ("An Unlikely Household"). Con `event` siguen abiertos todos los demás, con la barriga y una escena `bump_<final>`.
- **La barriga** (`dir.bump`): de 0,2 a 0,86 a lo largo de la historia. `BELLY.value` y `swell.k` se actualizan en cada cuadro y las manos la siguen.
- **Mientras dura**: ni copas, ni cirugía, ni pole, ni `dance_low`, ni poses boca abajo (`facedown`) (esos trabajos pasan a `dance_sway`), ni ofertas para pasar la noche. A cambio, trabajos
  propios (`MISSIONS7`), tres clientes privados (`pc7_`, `pn7_`: mano en la barriga, el doble; distancia, la mitad; baile lento, precio completo), la
  familia de poses "Two at once" e incidentes (`MISHAPS7`), más frecuentes. La página "Two at once", en Go out, lo resume con la semana.
