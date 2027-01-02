# Shorts de Ciencia de Datos: paquete de publicación

Canal: @UniversoCienciaDatos · Formato: vertical 1080×1920, 30 s, sin cara. Voz: Alex (Kokoro, gratis), solo frases clave.

## Por qué estos tres temas

Analicé 395 Shorts recientes de 12 canales de ciencia, matemáticas y programación en español
(Derivando, QuantumFracture, Soy Dalto, MoureDev, Ringa Tech, Codificando Bits, Datademia y otros).
Los ordené según cuánto superó cada Short la mediana de **su propio canal** (herramienta `swipe.py`
del plugin youtube-agent).

Patrón de los que más destacan: **una pregunta o paradoja concreta que parece imposible**, no una
definición. Ejemplos:
- "¿Cuál es el problema sin resolver más antiguo de las matemáticas?" → 20,9× su mediana
- "El problema del pasajero nº 100" → 3,9×
- "El algoritmo que casi acaba con las armas nucleares" → 2,8×
- Las definiciones tipo "¿Qué es la imputación de datos?" se quedan en ~3× en canales pequeños.

En tu canal, tu mejor Short ("3 métricas… analistas de fútbol") hizo 11,8× tu mediana. Tu mejor
video largo (Cadenas de Markov) une un tema técnico con cosas que todos conocen.

Esto es **potencial**, no una promesa: la herramienta mide qué títulos funcionaron, no por qué.

---

## Short 1: La paradoja del cumpleaños (publicar primero)

**Título:** ¿Cuántas personas para que 2 cumplan el mismo día? (98/100)
**Texto en pantalla (0–2 s):** la pregunta + "Pista: no son 183"
**Bucle:** termina con "Entonces… ¿cuántas personas necesitas?", que vuelve a la pregunta inicial.

**Descripción:**
> Con solo 23 personas, la probabilidad de que dos cumplan años el mismo día ya es de 50,7 %. Con 57, es del 99 %. La clave: no comparas tu cumpleaños con el de los demás, comparas las 253 parejas posibles.
>
> #cienciadedatos #probabilidad #matematicas #estadistica #shorts

**Comentario fijado:** ¿Cuántas personas habrías dicho antes de ver el video? 👇

---

## Short 2: Paradoja de Simpson

**Título:** La Paradoja de Simpson en 30 segundos (100/100)
**Alternativa:** Gana en TODOS los grupos… y pierde en total (80/100, más intriga)
**Bucle:** "Entonces… ¿cuál es mejor?"

**Descripción:**
> Un tratamiento gana en piedras pequeñas (93 % vs 87 %) y en grandes (73 % vs 69 %)… pero pierde en el total (78 % vs 83 %). ¿Por qué? Porque recibió los casos más difíciles. Antes de confiar en un promedio, pregunta cómo se agruparon los datos.
>
> Datos reales: Charig et al., British Medical Journal (1986), tratamiento de cálculos renales. A = cirugía abierta, B = nefrolitotomía percutánea.
>
> #cienciadedatos #estadistica #paradojadesimpson #datos #shorts

**Comentario fijado:** ¿Qué tratamiento elegirías tú? A o B 👇

---

## Short 3: ¿Cómo sabe Netflix qué vas a ver?

**Título:** ¿Cómo sabe Netflix qué vas a ver? (94/100)
**Bucle:** "…¿y cómo lo supo Netflix?"
**Nota:** las personas y películas son un ejemplo inventado para explicar la idea. El video no
afirma cómo funciona el sistema interno de Netflix, solo la idea base (filtrado colaborativo).
Publícalo el mismo día que tu video largo de sistemas de recomendación y enlázalo como "video
relacionado".

**Descripción:**
> Las plataformas de streaming no adivinan tus gustos: te comparan con personas que ven lo mismo que tú. Esa idea se llama filtrado colaborativo y es una de las bases de los sistemas de recomendación.
>
> #cienciadedatos #machinelearning #netflix #python #shorts

**Comentario fijado:** ¿Cuál fue la última serie que te recomendaron y te enganchó? 👇

---

## Short 4: Ciencia de Datos en la F1 (el undercut)

**Título:** Entró a boxes PRIMERO… y por eso ganó
**Alternativa:** El undercut de la F1 explicado con datos
**Bucle:** "¿Tú habrías entrado antes?"
**Nota:** 300 sensores y 1,1 millones de datos por segundo son cifras de AWS / Fórmula 1. El
undercut usa números ilustrativos y en pantalla dice "Ejemplo simplificado".

**Descripción:**
> Un auto de F1 lleva unos 300 sensores que envían cerca de 1,1 millones de datos por segundo (AWS / Fórmula 1). Con esos datos, los equipos deciden cuándo entrar a boxes. El undercut: parar antes que tu rival y usar llantas nuevas para salir adelante.
>
> #cienciadedatos #f1 #formula1 #datos #shorts

**Comentario fijado:** ¿Qué carrera recuerdas que se haya ganado por estrategia? 👇

---

## Short 5: Cómo funciona Claude, desde cero (~40 s)

**Título:** Cómo funciona Claude en 40 segundos (100/100)
**Alternativa:** Claude no lee palabras. Lee números. (90/100, más intriga)
**Bucle:** "¿Cuál será el siguiente token?"
**Nota:** explicación general de un modelo de lenguaje. Los cortes en tokens, los números y los
porcentajes son ilustrativos y así lo dice en pantalla.

**Descripción:**
> Claude no lee palabras: corta tu texto en tokens y los convierte en números. Luego cada token "mira" a los demás para entender el contexto (atención), predice el siguiente token, lo agrega y repite. Así se escribe cada respuesta. Aprendió leyendo muchísimo texto y después lo entrenaron para ser útil, honesto e inofensivo.
>
> #cienciadedatos #inteligenciaartificial #claude #machinelearning #shorts

**Comentario fijado:** ¿Qué otra IA quieres que explique desde cero? 👇

---

## Short 6: StatsBomb, la fuente de datos de los analistas de fútbol (~38 s)

**Título:** StatsBomb explicado en 38 segundos (100/100)
**Alternativa:** 3,300 datos por partido: así trabaja StatsBomb (94/100)
**Miniatura:** `Mini6-StatsBomb` → "3,300 DATOS" sobre una cancha llena de puntos
**Bucle:** "¿Cuántos datos crees que tiene TU partido?"
**Nota:** datos verificados en fuentes de StatsBomb/Hudl. Jugadas, posiciones y valores de xG son
ilustrativos y así lo dice en pantalla. No usa datos de StatsBomb ni su logo.

**Descripción:**
> Un partido de fútbol tiene unos 3,300 eventos registrados: cada pase, presión o tiro con su ubicación y su momento. Así trabaja StatsBomb, la fuente de datos que usan los analistas de fútbol para fichar, estudiar al rival y medir el rendimiento.
> Con su tecnología 360 congelan la posición de los jugadores visibles en cada evento, y con eso calculan el xG: qué tan probable era el gol. Nació como blog en 2013 y hoy es parte de Hudl. Parte de sus datos son gratis en GitHub (statsbombpy).
>
> Fuente: StatsBomb / Hudl. Ejemplos de jugadas simplificados.

**#:** #cienciadedatos #futbol #statsbomb #analisisdedatos #shorts

**Comentario fijado:** ¿Quieres que analicemos un partido real con sus datos gratis? 👇

---

## Short 7: 20% vs 15%: el delantero "mejor" es peor
**Título:** 20% vs 15%: el delantero "mejor" es peor
**Miniatura:** `Mini7-SimpsonFutbol` → "¿A QUIÉN FICHAS?"
**Descripción:**
> El delantero A convierte el 20% de sus tiros y B solo el 15%… pero B es mejor dentro del área (33.3% vs 30%) y fuera (11.8% vs 5%). ¿El truco? A casi siempre tira desde cerca. Es la paradoja de Simpson: antes de fichar, pregunta desde dónde tiró.
> Ejemplo simplificado con tiros ficticios.
**#:** #futbol #cienciadedatos #estadistica #paradojadesimpson #shorts

---

## Short 8: La parada perfecta en F1 es pura probabilidad
**Título:** La parada perfecta en F1 es pura probabilidad
**Miniatura:** `Mini8ParadaF1` → "¿99% BASTA?"
**Descripción:**
> Si 20 tareas deben salir bien al mismo tiempo y cada una acierta 99%, solo 81.8% de las paradas son perfectas (0.99²⁰); con 99.9%, 98%. Y decidir cuándo parar también es probabilidad: con 30% de auto de seguridad que ahorra 10 s, esperar vale 3 s en promedio (valor esperado).
> Ejemplo simplificado: tareas, probabilidades y tiempos ilustrativos.
**#:** #f1 #formula1 #probabilidad #cienciadedatos #shorts

---

## Short 9: Spotify te recomienda con 2 matrices
**Título:** Spotify te recomienda con 2 matrices
**Miniatura:** `Mini9Matriz` → "TÚ × CANCIÓN"
**Descripción:**
> Tus gustos caben en una tabla de personas × canciones. La factorización de matrices la parte en dos tablas pequeñas de gustos ocultos (R ≈ U × Vᵀ) y multiplica para llenar los huecos: Tú × Canción 2 = 4.7, te la recomienda; Canción 3 = 0.96, no.
> Ejemplo simplificado: es la idea base, no el sistema interno de ninguna app.
**#:** #cienciadedatos #algebralineal #machinelearning #spotify #shorts

## Short 10: Esto que ves son 6 millones de números
Primera prueba con las reglas de retención (cuadro 0 lleno, sin serie ni reto, cierre en bucle). 29.5 s.
**Título:** Esto que ves son 6 millones de números
**Miniatura:** `Mini10-Imagen` → "6,220,800 · CERO MAGIA"
**Descripción:**
> Una imagen es una matriz de números: cada píxel guarda 3 valores (rojo, verde y azul) del 0 al 255. Un Short vertical mide 1080 × 1920 píxeles, así que cada cuadro son 6,220,800 números.
> Por eso un filtro es pura matemática: 255 menos cada número invierte la foto (en Python, negativo = 255 - foto). El balón de 16 × 16 píxeles es un ejemplo simplificado.
**#:** #cienciadedatos #python #inteligenciaartificial #matematicas #shorts
**Medir en Studio:** "Se quedaron viendo" > 50 % (canal: 23.7 %) · porcentaje medio visto > 80 %.

---

# Serie: cómo ve una computadora (lista de reproducción, sin números en los videos)
Orden: 1 = Short 10 (6 millones de números). Guiones en `docs/serie-vision-guiones.md`.

## Visión 2: El amarillo de tu pantalla no existe
**Título:** El amarillo de tu pantalla no existe
**Miniatura:** `MiniVision2-Amarillo` → "SOLO 3 LUCES"
**Descripción:**
> Tu pantalla no tiene luz amarilla: cada píxel solo tiene luz roja, verde y azul, cada una del 0 al 255. Con rojo y verde a tope y azul en cero, tu ojo se inventa el amarillo.
> 256 × 256 × 256 = 16,777,216 colores salen de solo 3 números. Ejemplo simplificado: subpíxeles en tiras (hay pantallas con otros arreglos).
**#:** #cienciadedatos #vision #colores #python #shorts

## Visión 3: Subir el brillo borra tu foto para siempre
**Título:** Subir el brillo borra tu foto para siempre
**Miniatura:** `MiniVision3-Brillo` → "+50 = ADIÓS"
**Descripción:**
> Subir el brillo es sumar a cada número de la imagen, pero ningún píxel pasa de 255: el cielo y las nubes se vuelven el mismo blanco y esa información se pierde para siempre.
> Por eso bajar el brillo después no recupera las nubes, solo deja un gris liso. En Python: np.clip(foto + 50, 0, 255). Ejemplo simplificado.
**#:** #cienciadedatos #python #fotografia #vision #shorts

## Visión 4: La pantalla verde es una sola línea de código
**Título:** La pantalla verde es una sola línea de código
**Miniatura:** `MiniVision4-Verde` → "UN SOLO IF"
**Descripción:**
> La pantalla verde funciona con una sola pregunta por píxel: si el verde es mayor que el rojo y el azul juntos (G > R + B), ese píxel se cambia por el fondo nuevo.
> Se usa verde porque casi ningún tono de piel lo cumple, así que la persona se queda. Son 2,073,600 preguntas por cuadro. Ejemplo simplificado: el cine real además suaviza los bordes.
**#:** #cienciadedatos #python #cine #vision #shorts

## Visión 5: Desenfocar una foto es sacar promedios
**Título:** Desenfocar una foto es sacar promedios
**Miniatura:** `MiniVision5-Borroso` → "÷ 9"
**Descripción:**
> El desenfoque reemplaza cada píxel por el promedio de sus 9 vecinos. Esa ventanita de 3 × 3 se llama filtro (convolución), y si cambias sus números la misma operación afila la foto en vez de borrarla.
> Es la pieza base de las redes neuronales convolucionales, las IA que ven imágenes. Ejemplo simplificado: balón de 16 × 16 píxeles, convolución calculada de verdad.
**#:** #cienciadedatos #python #inteligenciaartificial #vision #shorts

## Visión 6: Tu celular no ve caras: ve restas
**Título:** Tu celular no ve caras: ve restas
**Miniatura:** `MiniVision6-Caras` → "CLARO − OSCURO"
**Descripción:**
> Para encontrar una cara, la computadora resta píxeles vecinos: donde la diferencia salta hay un borde. El método clásico de Viola y Jones (2001) detecta caras con restas de zonas claras y oscuras, como las mejillas contra la banda de los ojos.
> Fuente: Viola & Jones, "Rapid Object Detection using a Boosted Cascade of Simple Features", CVPR 2001. Ejemplo simplificado: cara de 18 × 18 píxeles, bordes calculados de verdad.
**#:** #cienciadedatos #vision #inteligenciaartificial #python #shorts

## Visión 7: Este video tiene la mitad del color que crees
**Título:** Este video tiene la mitad del color que crees
**Miniatura:** `MiniVision7-Color` → "¿NOTAS ALGO?"
**Descripción:**
> Los videos usan submuestreo de color 4:2:0: guardan el brillo de cada píxel pero un solo color por cada bloque de 4, porque tu ojo distingue mucho mejor la luz que el color. Un cuadro de 1080 × 1920 pasa de 6,220,800 a 3,110,400 números.
> Es el formato habitual de H.264, VP9 y AV1, los que usa YouTube. Ejemplo simplificado: la conversión YCbCr y los bloques se calcularon de verdad.
**#:** #cienciadedatos #video #youtube #vision #shorts

## Visión 8: La IA tira el 97 % de tu foto (y acierta)
**Título:** La IA tira el 97 % de tu foto (y acierta)
**Miniatura:** `MiniVision8-IA224` → "224 × 224"
**Descripción:**
> Muchos modelos de IA que reconocen imágenes, como ResNet, reciben fotos de 224 × 224 píxeles: 150,528 números, solo el 2.4 % de un cuadro de 1080 × 1920. Antes de mirar tu foto, la reducen.
> Con menos números aprenden más rápido, y para saber si hay un perro alcanza. Fuente: He et al., 2015, "Deep Residual Learning for Image Recognition". Ilustración propia.
**#:** #inteligenciaartificial #cienciadedatos #deeplearning #vision #shorts

## Visión 9: Para una IA, este 7 son solo 64 números
**Título:** Para una IA, este 7 son solo 64 números
**Miniatura:** `MiniVision9-Digito` → "8 × 8"
**Descripción:**
> Un dígito escrito a mano de 8 × 8 píxeles son 64 números del 0 al 16. Una regresión logística entrenada con 1,347 ejemplos con su respuesta reconoce 431 de 450 dígitos que nunca vio: 95.8 %.
> No aprende formas, aprende qué casillas suelen encenderse en cada número. Datos reales: conjunto Digits (UCI) en scikit-learn, modelo entrenado de verdad (scripts/ml/digitos.py).
**#:** #machinelearning #cienciadedatos #python #inteligenciaartificial #shorts

## Visión 10: Un ruido invisible engaña a la IA al 99 %
**Título:** Un ruido invisible engaña a la IA al 99 %
**Miniatura:** `MiniVision10-Panda` → "¿PANDA?"
**Descripción:**
> Un ruido invisible, menos del 1 % en cada número de la imagen, hizo que una red neuronal pasara de ver un panda (57.7 %) a ver un gibón con 99.3 % de seguridad. Se llama ejemplo adversario y el ruido se calcula para engañarla.
> Fuente: Goodfellow, Shlens y Szegedy (2015), "Explaining and Harnessing Adversarial Examples". Ilustración propia: el ruido del video es ilustrativo.
**#:** #inteligenciaartificial #cienciadedatos #deeplearning #ciberseguridad #shorts

---

# Serie: El marcador miente (deporte con datos · lista de reproducción, sin números en los videos)
Propuesta completa en `docs/propuesta-serie-deporte.md`; guiones en `docs/guiones-deporte-1-2.md`.

## Deporte 1: Federer ganó más puntos… y perdió la final
**Título:** Federer ganó más puntos… y perdió la final
**Miniatura:** `MiniDeporte1-Federer` → "218 > 204"
**Descripción:**
> En la final de Wimbledon 2019, Federer ganó 218 puntos y Djokovic 204, pero Djokovic se llevó el título: ganó los tres desempates y salvó dos puntos de campeonato con 8-7 y 40-15 en el quinto set. En tenis los puntos se agrupan en juegos y sets, y no todos valen lo mismo.
> Fue la final individual más larga en la historia de Wimbledon: 4 h 57 min. Fuente: estadísticas oficiales del partido. Ilustración propia.
**#:** #tenis #cienciadedatos #estadistica #deportes #shorts

## Deporte 2: El portero que no se mueve ataja más
**Título:** El portero que no se mueve ataja más
**Miniatura:** `MiniDeporte2-Portero` → "¡QUIETO!"
**Descripción:**
> En 286 penaltis de ligas de primer nivel, los porteros se lanzaron a un lado el 93.7 % de las veces. Pero quedándose al centro atajaron el 33.3 %, contra 14.2 % y 12.6 % lanzándose. Se llama sesgo de acción: preferimos fallar haciendo algo.
> Fuente: Bar-Eli et al. (2007), Journal of Economic Psychology. Si todos se quedaran al centro, los tiradores cambiarían de estrategia. Ilustración propia.
**#:** #futbol #penales #cienciadedatos #estadistica #shorts

---

# Serie: Cómo leemos el universo (astronomía con datos · lista de reproducción, sin números en los videos)
Plan en `docs/plan-serie-astronomia.md`; guiones en `docs/guiones-astro-1-2.md`.

## Astro 1: El Sol que ves es de hace 8 minutos
**Título:** El Sol que ves es de hace 8 minutos
**Miniatura:** `MiniAstro1-LuzSol` → "LUZ VIEJA"
**Descripción:**
> La luz del Sol tarda 8 minutos y 19 segundos en llegar a la Tierra: el Sol que ves es el de hace 8 minutos. A la Luna son 1.28 segundos, a la estrella más cercana más de 4 años, y a la galaxia de Andrómeda 2.5 millones de años.
> Mirar el cielo es mirar el pasado. Cálculo: 149.6 millones de km ÷ velocidad de la luz. Distancias: NASA. Ilustración propia.
**#:** #astronomia #ciencia #espacio #cienciadedatos #shorts

## Astro 2: Las estrellas rojas son las más frías
**Título:** Las estrellas rojas son las más frías
**Miniatura:** `MiniAstro2-Rojas` → "AZUL ARDE"
**Descripción:**
> El color de una estrella dice su temperatura: las rojas son las más frías y las azules las más calientes. Betelgeuse (3,600 K) brilla más en el infrarrojo y Rigel (12,100 K) en el ultravioleta, y las dos están en Orión.
> El Sol (5,772 K) tiene su pico en el verde-azul, pero emite todos los colores y por eso lo vemos blanco. Ley de Wien y curvas de Planck calculadas de verdad. Ilustración propia.
**#:** #astronomia #estrellas #ciencia #fisica #shorts

## Astro 3: Hallamos helio en el Sol antes que en la Tierra
**Título:** Hallamos helio en el Sol antes que en la Tierra
**Miniatura:** `MiniAstro3-Helio` → "SIN TOCARLO"
**Descripción:**
> Sabemos de qué está hecho el Sol por su luz: cada elemento deja rayas en colores exactos, como un código de barras. En 1868 apareció una raya amarilla que no era de ningún elemento conocido; la llamaron helio, por el Sol, y en la Tierra se aisló hasta 1895.
> Fuentes: American Physical Society y Smithsonian. Rayas del hidrógeno y del sodio con sus longitudes de onda reales. Ilustración propia.
**#:** #astronomia #quimica #ciencia #sol #shorts

## Astro 4: Puedes medir una estrella con tu pulgar
**Título:** Puedes medir una estrella con tu pulgar
**Miniatura:** `MiniAstro4-Pulgar` → "GUIÑA UN OJO"
**Descripción:**
> La paralaje es el truco del pulgar: cierra un ojo y luego el otro, y tu pulgar "salta". Los astrónomos miran la misma estrella desde lados opuestos de la órbita de la Tierra. Próxima Centauri se mueve 0.77 segundos de arco, como ver una moneda a 5 km de distancia: está a 4.24 años luz.
> La misión Gaia (ESA) midió así unos 1,460 millones de estrellas. Paralaje de Gaia DR3. Ilustración propia.
**#:** #astronomia #ciencia #espacio #matematicas #shorts

## Astro 5: La Tierra apaga al Sol solo un 0.008 %
**Título:** La Tierra apaga al Sol solo un 0.008 %
**Miniatura:** `MiniAstro5-Transito` → "PLANETA INVISIBLE"
**Descripción:**
> Los exoplanetas casi nunca se ven: se detectan porque, al pasar frente a su estrella, la apagan un poquito. Júpiter apagaría al Sol un 1 %; la Tierra, solo un 0.008 % (84 partes por millón). Con este método, la misión Kepler de NASA encontró más de 2,600 planetas.
> Cálculo: (radio del planeta ÷ radio de la estrella)². Curva de luz simulada. Ilustración propia.
**#:** #astronomia #exoplanetas #nasa #cienciadedatos #shorts

## Astro 6: Este telescopio guarda 20 TB cada noche (3D)
**Título:** Este telescopio guarda 20 TB cada noche
**Miniatura:** `MiniAstro6-Rubin` → "NADIE LO MIRA"
**Descripción:**
> El Observatorio Vera C. Rubin genera unos 20 terabytes de datos cada noche con una cámara de 3,200 megapíxeles, la más grande hecha para astronomía. Durante 10 años tomará unas mil imágenes por noche y marcará hasta 10 millones de cambios en el cielo.
> Por eso los datos los revisan algoritmos. Fuente: Observatorio Rubin (NOIRLab/SLAC). Comparación: 20 TB ≈ 78 celulares de 256 GB. Animación 3D ilustrativa.
**#:** #astronomia #bigdata #cienciadedatos #telescopio #shorts

## Astro 7: Una IA encontró un planeta que nadie vio (3D)
**Título:** Una IA encontró un planeta que nadie vio
**Miniatura:** `MiniAstro7-Kepler90` → "8 PLANETAS"
**Descripción:**
> En 2017, una red neuronal de Google y la Universidad de Texas revisó señales débiles en datos de Kepler que nadie había mirado y encontró Kepler-90i. Con él, la estrella Kepler-90 tiene 8 planetas y empata con nuestro Sistema Solar.
> La red aprendió con 15,000 señales ya revisadas y buscó en 670 nuevas; la IA marca candidatos y los científicos los confirman. Fuente: NASA. Animación 3D ilustrativa.
**#:** #inteligenciaartificial #astronomia #exoplanetas #machinelearning #shorts

## Astro 8: Las galaxias giran demasiado rápido (primer Short en 3D)
**Título:** Las galaxias giran demasiado rápido
**Miniatura:** `MiniAstro8-Galaxias` → "FALTA MASA"
**Descripción:**
> En los años setenta, Vera Rubin midió que las estrellas del borde de las galaxias giran casi igual de rápido que las del centro. Con la masa que vemos deberían ir más lento, como Neptuno, que va casi 9 veces más lento que Mercurio. Falta masa: la llamamos materia oscura, y sería cerca del 85 % de toda la materia.
> Aún no sabemos qué es; otra idea propone cambiar la gravedad a gran escala. El Observatorio Vera C. Rubin lleva su nombre. Fuentes: APS, NASA. Animación 3D ilustrativa.
**#:** #astronomia #materiaoscura #galaxias #ciencia #shorts

## Astro 9: Hubble falló por 7× (y aun así tenía razón) (3D)
**Título:** Hubble falló por 7× (y aun así tenía razón)
**Miniatura:** `MiniAstro9-Hubble` → "PAN CON PASAS"
**Descripción:**
> En 1929, Edwin Hubble descubrió que las galaxias lejanas se alejan más rápido: el universo se expande. Pero calculó unos 500 km/s por megapársec, y hoy medimos entre 67 y 73: se equivocó unas 7 veces, aunque acertó la idea.
> Como pasas en un pan que crece, cada galaxia ve a las demás alejarse; no hay centro. La diferencia entre 67 y 73 (la "tensión de Hubble") sigue sin resolverse. Animación 3D ilustrativa.
**#:** #astronomia #universo #hubble #ciencia #shorts

## Astro 10: La foto del agujero negro viajó en avión (3D)
**Título:** La foto del agujero negro viajó en avión
**Miniatura:** `MiniAstro10-Agujero` → "4 PETABYTES"
**Descripción:**
> La primera imagen de un agujero negro (M87*, publicada en 2019) salió de 8 radiotelescopios que observaron juntos en abril de 2017. Grabaron unos 4 petabytes en discos duros, demasiado para internet: los discos viajaron en avión, y los del Polo Sur esperaron meses a que hubiera vuelos.
> Algoritmos llenaron los huecos y armaron la imagen. Fuentes: Event Horizon Telescope, MIT Haystack, NSF. Cálculo: 4 PB a 100 Mb/s ≈ 10 años. Animación 3D ilustrativa.
**#:** #agujeronegro #astronomia #bigdata #cienciadedatos #shorts

---

# Serie 3D: Tu intuición pierde (lista de reproducción, sin números en los videos)
Plan en `docs/plan-serie-intuicion-3d.md`; guiones en `docs/guiones-intuicion-1-2.md`.

## Intuición 1: Diste positivo al 99 %… y casi seguro estás sano (3D)
**Título:** Diste positivo al 99 %… y casi seguro estás sano
**Miniatura:** `MiniIntuicion1-Positivo` → "1 DE 11"
**Descripción:**
> Si una enfermedad la tiene 1 de cada 1,000 personas y la prueba acierta el 99 %, de cada 11 positivos solo 1 está enfermo: un positivo significa 9 % de probabilidad, no 99 %. Los falsos positivos de los sanos superan a los enfermos reales.
> Por eso un positivo se confirma con una segunda prueba (teorema de Bayes, valor predictivo positivo). Ejemplo simplificado con cifras ilustrativas. Animación 3D.
**#:** #estadistica #probabilidad #salud #cienciadedatos #shorts

## Intuición 2: ¿Cambias de puerta? La mayoría elige mal (3D)
**Título:** ¿Cambias de puerta? La mayoría elige mal
**Miniatura:** `MiniIntuicion2-MontyHall` → "¿TE QUEDAS?"
**Descripción:**
> Tres puertas, un auto y dos cabras. Eliges una, el presentador abre otra con cabra y te deja cambiar. Cambiar gana 2 de cada 3 veces, porque tu primera elección solo acertó 1 de cada 3. Lo simulamos 10,000 veces: quedarse ganó 33 %, cambiar 67 %.
> Es el problema de Monty Hall; en experimentos, la mayoría de la gente no cambia (Granberg y Brown, 1995). Simulación hecha en Python. Animación 3D.
**#:** #probabilidad #estadistica #matematicas #cienciadedatos #shorts

## Intuición 3: Salió negro 26 veces seguidas y todos perdieron (3D)
**Título:** Salió negro 26 veces seguidas y todos perdieron
**Miniatura:** `MiniIntuicion3-Ruleta` → "¿ROJO AHORA?"
**Descripción:**
> En 1913, en el casino de Montecarlo, la ruleta cayó en negro 26 veces seguidas. Los jugadores apostaron todo al rojo, convencidos de que "ya tocaba", y perdieron millones. La ruleta no tiene memoria: en cada giro el rojo tiene la misma probabilidad (18/37 ≈ 48.6 %).
> Es la falacia del jugador, también llamada falacia de Montecarlo. Probabilidad de la racha calculada en Python (≈ 1 en 137 millones contando el cero). Animación 3D.
**#:** #probabilidad #estadistica #casino #cienciadedatos #shorts

## Intuición 4: Regaños que "funcionan"… y es pura estadística (3D)
**Título:** Regaños que "funcionan"… y es pura estadística
**Miniatura:** `MiniIntuicion4-Regano` → "SUERTE, NO GRITOS"
**Descripción:**
> ¿Regañar funciona? Un instructor de vuelo notaba que tras gritar un mal intento el siguiente salía mejor, y tras felicitar uno bueno salía peor. Daniel Kahneman le mostró que era regresión a la media: después de un resultado extremo, el siguiente casi siempre vuelve al promedio, con regaño o sin él.
> Simulamos 100,000 personas con la misma puntería: el 90 % de los peores mejoró y el 90 % de los mejores empeoró, sin que nadie las regañara. Animación 3D.
**#:** #estadistica #psicologia #kahneman #cienciadedatos #shorts

## Intuición 5: Tus amigos tienen más amigos que tú (3D)
**Título:** Tus amigos tienen más amigos que tú
**Miniatura:** `MiniIntuicion5-Amigos` → "3 VS 14"
**Descripción:**
> ¿Sientes que tus amigos tienen más amigos que tú? Probablemente es cierto, y a casi todos nos pasa: es la paradoja de la amistad (Scott Feld, 1991). Las personas populares aparecen en muchas listas de amigos, así que pesan de más en el promedio.
> Simulamos una red de 1,000 personas: el 89 % tiene menos amigos que el promedio de sus amigos (4 contra 14). Simulación hecha en Python. Animación 3D.
**#:** #estadistica #redes #psicologia #cienciadedatos #shorts

## Intuición 6: 800 extraños adivinaron el peso de un buey (3D)
**Título:** 800 extraños adivinaron el peso de un buey
**Miniatura:** `MiniIntuicion6-Buey` → "543 KG"
**Descripción:**
> En 1906, en una feria de Inglaterra, casi 800 personas apostaron cuánto pesaría un buey. Casi nadie atinó, pero la apuesta de en medio (547 kg) quedó a solo 4 kilos del peso real (543 kg): lo que pesa un gato. Los errores de unos cancelan los de otros, siempre que cada quien piense por su cuenta.
> Es la "sabiduría de las masas", publicada por Francis Galton en Nature en 1907 ("Vox Populi"). Peso en canal. Animación 3D.
**#:** #estadistica #sabiduriadelasmasas #datos #cienciadedatos #shorts

## Intuición 7: Rechaza al primer 37 % de tus citas (3D)
**Título:** Rechaza al primer 37 % de tus citas
**Miniatura:** `MiniIntuicion7-Citas` → "PRUEBA, NO ELIJAS"
**Descripción:**
> ¿Cuándo dejar de buscar y elegir? Las matemáticas dicen: explora el primer 37 % de las opciones sin elegir y luego quédate con la primera que supere a todas. Es la "parada óptima", también llamada el problema de la secretaria.
> Lo simulamos en Python con 10,000 búsquedas de 100 candidatos: la regla encontró al mejor 37 % de las veces; elegir al azar, solo 1 %. Modelo matemático simplificado. Animación 3D.
**#:** #probabilidad #matematicas #cienciadedatos #citas #shorts

## Intuición 8: Tu autobús pasa cada 10 min… y esperas 10 (3D)
**Título:** Tu autobús pasa cada 10 min… y esperas 10
**Miniatura:** `MiniIntuicion8-Autobus` → "¿NO ERAN 5?"
**Descripción:**
> Si tu autobús pasa "cada 10 minutos" pero llega de forma irregular, no esperas 5 minutos en promedio: puedes esperar 10. Es más probable llegar a la parada durante un hueco largo que durante uno corto.
> Es la paradoja de la inspección. Por lo mismo, casi todos los alumnos están en los grupos más llenos. Ejemplo simplificado con autobuses que llegan al azar. Animación 3D.
**#:** #probabilidad #estadistica #transporte #cienciadedatos #shorts

## Intuición 9: El número 1 delata a los que hacen fraude (3D)
**Título:** El número 1 delata a los que hacen fraude
**Miniatura:** `MiniIntuicion9-Benford` → "30 % EMPIEZA ASÍ"
**Descripción:**
> En los números reales, casi 1 de cada 3 empieza con 1 y menos del 5 % empieza con 9. Es la ley de Benford, y los auditores la usan para detectar cifras inventadas, porque quien inventa reparte los dígitos parejo.
> En 2011, un estudio encontró que los datos que Grecia reportó a la Unión Europea eran los que más se alejaban de esta ley entre los países del euro (Rauch et al., German Economic Review). Animación 3D.
**#:** #estadistica #matematicas #fraude #cienciadedatos #shorts

## Intuición 10: Estás a 3.5 personas de cualquier desconocido (3D · cierre de la serie)
**Título:** Estás a 3.5 personas de cualquier desconocido
**Miniatura:** `MiniIntuicion10-Mundo` → "SOLO 4 SALTOS"
**Descripción:**
> Entre tú y casi cualquier desconocido de Facebook hay, en promedio, solo 3.57 personas de por medio (Facebook Research, 2016, con 1,600 millones de usuarios). En 1967, el experimento de Milgram con cartas de Nebraska a Boston encontró unas 5.
> Es el efecto "mundo pequeño": unos pocos amigos lejanos acortan todos los caminos. Animación 3D.
**#:** #redes #estadistica #seisgrados #cienciadedatos #shorts

---

# Serie: Matemáticas que sí usa un científico de datos (8 partes)

Plantilla: `src/kit/serie.tsx` (etiqueta "Parte N/8", fórmula, avance). Ritmo sugerido: 2 por semana.
Plan: 1 Promedio vs mediana · 2 Desviación estándar · 3 Distribución normal · 4 Bayes ·
5 Correlación ≠ causalidad · 6 Regresión lineal · 7 Vectores y similitud · 8 Descenso de gradiente.

## Parte 1: Promedio vs mediana
**Título:** Promedio vs mediana | Mates de científico de datos #1
**Miniatura:** `MiniMates1` → "¿MEDIO MILLÓN?"
**Descripción:**
> 9 personas ganan unos $15,000 al mes. Entra un multimillonario y el promedio sube a $513,500… pero la mediana sigue en $15,000. Por eso muchos reportes de sueldos y precios de casas usan la mediana: no la mueven los valores extremos.
> Parte 1 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #estadistica #matematicas #mediana #shorts

## Parte 2: Desviación estándar
**Título:** Desviación estándar | Mates de científico de datos #2
**Miniatura:** `MiniMates2` → "¿EN CUÁL CONFÍAS?"
**Descripción:**
> Dos repartidores tardan 30 minutos en promedio, pero uno siempre llega a tiempo y el otro tarda de 10 a 50 minutos. La desviación estándar mide qué tan lejos caen los datos del promedio: σ = 0.6 vs σ = 15.8 minutos. Así se mide qué tan confiable es un servicio, la calidad de una fábrica o el riesgo de una inversión.
> Parte 2 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #estadistica #matematicas #desviacionestandar #shorts

## Parte 3: Distribución normal y puntaje z
**Título:** Distribución normal | Mates de científico de datos #3
**Miniatura:** `MiniMates3` → "¿FUISTE TÚ?"
**Descripción:**
> Muchos datos forman una campana: la distribución normal. El 68 % cae a 1 desviación del promedio, el 95 % a 2 y el 99.7 % a 3. El puntaje z = (x − μ)/σ dice qué tan lejos está un dato: una compra de $380 da z = 0.25 (normal) y una de $9,500 da z = 76 (alerta). Es la idea base de la detección de fraude.
> Parte 3 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado: los bancos usan modelos más complejos.
**#:** #cienciadedatos #estadistica #distribucionnormal #matematicas #shorts

## Parte 4: Teorema de Bayes
**Título:** Teorema de Bayes | Mates de científico de datos #4
**Miniatura:** `MiniMates4` → "¿ES SPAM?"
**Descripción:**
> De cada 100 correos, 30 son spam. Pero si el correo dice "GRATIS", la probabilidad sube: de 25 correos con esa palabra, 18 son spam → 72 %. Eso es probabilidad condicional y el Teorema de Bayes, la base de los filtros de spam "Bayes ingenuo", que repiten el cálculo con cada palabra.
> Parte 4 de 8 de la serie "Matemáticas que sí usa un científico de datos". Números ilustrativos.
**#:** #cienciadedatos #probabilidad #teoremadebayes #matematicas #shorts

## Parte 5: Correlación ≠ causalidad
**Título:** Correlación vs causalidad | Mates de científico de datos #5
**Miniatura:** `MiniMates5` → "¿EL HELADO MATA?"
**Descripción:**
> Cuando suben las ventas de helado, suben los ahogados: correlación de 0.92. ¿El helado es peligroso? No: hay una variable escondida, el calor. La correlación (de −1 a 1) solo dice si dos cosas se mueven juntas, no por qué. Por eso las empresas deciden con experimentos como las pruebas A/B.
> Parte 5 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #estadistica #correlacion #matematicas #shorts

## Parte 6: Regresión lineal
**Título:** Regresión lineal | Mates de científico de datos #6
**Miniatura:** `MiniMates6` → "¿CUÁNTO CUESTA?"
**Descripción:**
> Con una línea puedes estimar el precio de una casa. La regresión lineal (y = m·x + b) busca la recta con el menor error: la suma de las distancias al cuadrado de cada punto. En este ejemplo, una casa de 130 m² costaría unos $2.65 millones. Se usa para estimar precios, ventas y demanda.
> Parte 6 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #regresionlineal #machinelearning #matematicas #shorts

## Parte 7: Vectores y similitud coseno
**Título:** Vectores y similitud | Mates de científico de datos #7
**Miniatura:** `MiniMates7` → "TÚ = FLECHA"
**Descripción:**
> Para una app de música, tus gustos son una flecha: cuánto rock y cuánto reguetón escuchas. Si dos flechas apuntan al mismo lado, sus gustos se parecen. La similitud coseno mide ese ángulo: Tú y Ana 0.99, Tú y Luis 0.35. Así funcionan las recomendaciones y las búsquedas por significado, con cientos de dimensiones.
> Parte 7 de 8 de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #algebralineal #machinelearning #matematicas #shorts

## Parte 8: Derivadas y descenso de gradiente (final)
**Título:** Descenso de gradiente | Mates de científico de datos #8
**Miniatura:** `MiniMates8` → "¿CÓMO APRENDE?"
**Descripción:**
> Así aprende una IA: bajando una montaña con los ojos vendados. La montaña es el error del modelo, la derivada es la pendiente que indica hacia dónde bajar, y cada paso (w ← w − α·f′(w)) reduce el error. Eso es el descenso de gradiente: con él se entrenan las redes neuronales y los modelos de lenguaje como Claude.
> Parte 8 de 8, final de la serie "Matemáticas que sí usa un científico de datos". Ejemplo simplificado.
**#:** #cienciadedatos #inteligenciaartificial #machinelearning #matematicas #shorts

---

# Serie: Estructuras de Datos y Algoritmos (10 partes)

Misma plantilla que la serie de mates (`src/kit/serie.tsx`, `SERIE_ALGORITMOS`, color azul).
Plan: 1 Arreglos · 2 Big O · 3 Búsqueda binaria · 4 Tablas hash · 5 Pilas y colas ·
6 Ordenamiento · 7 Árboles · 8 Grafos · 9 Camino más corto · 10 Programación dinámica.

## Parte 1: Arreglos
**Título:** Arreglos | Estructuras y algoritmos #1
**Miniatura:** `MiniAlgo1` → "TU PLAYLIST"
**Descripción:**
> Tu playlist es una estructura de datos: un arreglo. Cada canción vive en una cajita numerada (desde el 0), así que puedes saltar directo a cualquiera en un paso. Pero si metes una al inicio, todas se recorren. Cada columna de una tabla en pandas o NumPy es un arreglo: por eso un científico de datos suma millones de números de un solo golpe.
> Parte 1 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #programacion #python #estructurasdedatos #shorts

## Parte 2: Notación Big O
**Título:** Notación Big O | Estructuras y algoritmos #2
**Miniatura:** `MiniAlgo2` → "¿SEGUNDOS O HORAS?"
**Descripción:**
> Buscar correos repetidos en 100,000 filas: comparar todos con todos son 10,000 millones de pasos, O(n²), casi 3 horas. Revisar cada correo una sola vez con un set son 100,000 pasos, O(n), una décima de segundo. La notación Big O dice cómo crece el tiempo cuando crecen los datos.
> Parte 2 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado: 1 paso = 1 microsegundo.
**#:** #cienciadedatos #programacion #algoritmos #bigo #shorts

## Parte 3: Búsqueda binaria
**Título:** Búsqueda binaria | Estructuras y algoritmos #3
**Miniatura:** `MiniAlgo3` → "20 INTENTOS"
**Descripción:**
> Piensa un número del 1 al 1,000,000: lo adivino en 20 intentos o menos. Cada respuesta "más alto / más bajo" descarta la mitad, porque log₂(1,000,000) ≈ 20. Eso es búsqueda binaria, y solo funciona con datos ordenados. Un científico de datos la usa para buscar fechas o identificadores sin revisar fila por fila (searchsorted).
> Parte 3 de 10 de la serie "Estructuras de Datos y Algoritmos".
**#:** #cienciadedatos #programacion #algoritmos #python #shorts

## Parte 4: Tablas hash
**Título:** Tablas hash | Estructuras y algoritmos #4
**Miniatura:** `MiniAlgo4` → "¿AL INSTANTE?"
**Descripción:**
> Como un guardarropa: entregas tu abrigo y te dan una ficha. Una función hash convierte tu nombre en un número de casillero, siempre el mismo, para encontrarte directo sin revisar todo (y a veces dos nombres caen juntos: colisión). En Python son los diccionarios y los conjuntos: contar, quitar duplicados y unir tablas.
> Parte 4 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #programacion #python #estructurasdedatos #shorts

## Parte 5: Pilas y colas
**Título:** Pilas y colas | Estructuras y algoritmos #5
**Miniatura:** `MiniAlgo5` → "CTRL+Z VS FILA"
**Descripción:**
> Una pila es una torre de platos: el último que entra es el primero que sale, por eso Ctrl+Z deshace lo último que hiciste. Una cola es la fila del banco: el primero que llega es el primero que atienden. Los científicos de datos usan colas para procesar pedidos, mensajes o lecturas de sensores en el orden en que llegan (deque en Python).
> Parte 5 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #programacion #python #estructurasdedatos #shorts

## Parte 6: Ordenamiento
**Título:** Ordenamiento | Estructuras y algoritmos #6
**Miniatura:** `MiniAlgo6` → "1,000 EXÁMENES"
**Descripción:**
> Ordenar 1,000 exámenes buscando el menor una y otra vez cuesta unas 500,000 comparaciones. Merge sort divide la pila a la mitad hasta tener exámenes sueltos y luego junta pares ya ordenados: unas 10,000 comparaciones, O(n log n). Es la base de rankings, top de ventas y la mediana; Python usa Timsort, basado en merge sort.
> Parte 6 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #programacion #algoritmos #python #shorts

## Parte 7: Árboles
**Título:** Árboles | Estructuras y algoritmos #7
**Miniatura:** `MiniAlgo7` → "¿CRÉDITO APROBADO?"
**Descripción:**
> Las carpetas de tu computadora son un árbol: raíz, ramas y hojas. Para llegar a un archivo no revisas todo, bajas por la rama correcta. Un árbol de decisión hace lo mismo con preguntas (¿ingreso alto? ¿pagos atrasados?) y los científicos de datos los entrenan para aprobar créditos, detectar fraudes o predecir si un cliente se va.
> Parte 7 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #machinelearning #algoritmos #python #shorts

## Parte 8: Grafos
**Título:** Grafos | Estructuras y algoritmos #8
**Miniatura:** `MiniAlgo8` → "¿LA CONOCES?"
**Descripción:**
> Tú, tus amigos y los amigos de tus amigos forman un grafo: personas = nodos, amistades = aristas. Sara no es tu amiga, pero tiene 2 amigos en común contigo: por eso una red social te la sugeriría. Los científicos de datos usan grafos para recomendar y para detectar fraudes, como varias cuentas conectadas a la misma tarjeta.
> Parte 8 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #grafos #algoritmos #python #shorts

## Parte 9: Camino más corto
**Título:** Camino más corto | Estructuras y algoritmos #9
**Miniatura:** `MiniAlgo9` → "18 MIN vs 13 MIN"
**Descripción:**
> Las calles son un grafo y cada tramo tiene un tiempo. La ruta que parece directa toma 18 minutos; el algoritmo de Dijkstra explora siempre lo más cercano primero y encuentra una de 13. Se usa en logística: rutas de reparto, tiempos de entrega y cadenas de suministro. Las apps de mapas usan versiones más avanzadas con tráfico en vivo.
> Parte 9 de 10 de la serie "Estructuras de Datos y Algoritmos". Ejemplo simplificado.
**#:** #cienciadedatos #algoritmos #grafos #python #shorts

## Parte 10: Programación dinámica
**Título:** Programación dinámica | Estructuras y algoritmos #10
**Miniatura:** `MiniAlgo10` → "¿GATP = GATO?"
**Descripción:**
> ¿Cómo saber que "gatp" era "gato"? Con la distancia de edición: cuántos cambios separan dos palabras. En vez de probar todo, se llena una tabla guardando respuestas pequeñas: eso es programación dinámica. Los científicos de datos la usan para limpiar datos, como saber que "José Pérez" y "Jose Perez" son la misma persona.
> Parte 10 de 10 de la serie "Estructuras de Datos y Algoritmos". Final de la serie. Ejemplo simplificado.
**#:** #cienciadedatos #programacion #algoritmos #python #shorts

---

# Serie: Programación en Ciencia de Datos (10 partes)

Caso ficticio en toda la serie: Café Datos. Plantilla `SERIE_PRACTICA` (verde). Título: `[Tema] | Ciencia de datos en práctica #N`.
Plan: 1 Ciclo · 2 Pregunta · 3 Recolección · 4 Datos ordenados · 5 Limpieza · 6 Atípicos · 7 Transformar · 8 EDA · 9 Los 4 tipos de análisis · 10 Comunicar y decidir.

## Parte 1: Ciclo de un proyecto
**Título:** Ciclo de un proyecto | Ciencia de datos en práctica #1
**Miniatura:** `MiniPrac1` → "NO SON MODELOS"
**Descripción:**
> Un dicho entre científicos de datos: la mayor parte del trabajo no son los modelos. El ciclo de un proyecto: pregunta, datos, limpieza, exploración, análisis y comunicar para decidir… y casi nunca es una línea recta. Seguiremos a Café Datos, un café ficticio que quiere vender más, durante las 10 partes.
> Parte 1 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #analisisdedatos #python #datascience #shorts

## Parte 2: La pregunta correcta
**Título:** La pregunta correcta | Ciencia de datos en práctica #2
**Miniatura:** `MiniPrac2` → "¿VENDER MÁS?"
**Descripción:**
> "Quiero vender más" no es una pregunta de datos: es un deseo. Una buena pregunta dice qué se mide, en qué grupo y en qué tiempo: ¿qué producto se vende menos por las tardes, entre semana, en el último mes? Así sabes qué datos pedir y cuándo terminaste.
> Parte 2 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #analisisdedatos #datascience #negocios #shorts

## Parte 3: Recolección de datos
**Título:** Recolección de datos | Ciencia de datos en práctica #3
**Miniatura:** `MiniPrac3` → "¿DE DÓNDE SALEN?"
**Descripción:**
> Cada vez que pagas, generas una fila de datos. Café Datos tiene caja registradora, inventario y reseñas; los datos viven en bases de datos (SQL), archivos Excel/CSV o llegan por una API, y con pandas se cargan en una línea (pd.read_csv). Siempre con permiso: los datos personales se protegen.
> Parte 3 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #python #pandas #datascience #shorts

## Parte 4: Datos ordenados
**Título:** Datos ordenados | Ciencia de datos en práctica #4
**Miniatura:** `MiniPrac4` → "TABLA MAL HECHA"
**Descripción:**
> Una tabla con un mes por columna se ve bonita pero es difícil de analizar. En datos ordenados (tidy), cada fila es una observación y cada columna una variable, y cada variable tiene su tipo: número, categoría, fecha o texto. Con melt, pandas convierte la tabla ancha en larga.
> Parte 4 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #python #pandas #datascience #shorts

## Parte 5: Limpieza de datos
**Título:** Limpieza de datos | Ciencia de datos en práctica #5
**Miniatura:** `MiniPrac5` → "CDMX ≠ cdmx"
**Descripción:**
> "CDMX", "Ciudad de México" y "cdmx" son el mismo lugar, pero para la computadora son tres. Limpiar datos es revisar faltantes, duplicados, formatos distintos y errores de captura (como un pan dulce de $250). Con pandas: drop_duplicates, replace y str.strip.
> Parte 5 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #python #pandas #limpiezadedatos #shorts

## Parte 6: Datos atípicos
**Título:** Datos atípicos | Ciencia de datos en práctica #6
**Miniatura:** `MiniPrac6` → "¿CAFÉ DE $15,000?"
**Descripción:**
> Un ticket de $15,000 en un café: ¿error o el cliente del año? Un dato atípico queda muy lejos de los demás. Con la regla del rango intercuartílico (IQR = Q3 − Q1) todo lo que pase de Q3 + 1.5·IQR (aquí $144.5) se revisa. Revisar no es borrar: un cero de más se corrige; un pedido real para una boda es un hallazgo.
> Parte 6 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #estadistica #python #pandas #shorts

## Parte 7: Transformar datos
**Título:** Transformar datos | Ciencia de datos en práctica #7
**Miniatura:** `MiniPrac7` → "3 COMANDOS"
**Descripción:**
> ¿Qué día vende más Café Datos? Con 3 comandos de pandas: filtrar (solo este mes), agrupar por día y sumar (groupby: gana el sábado) y unir con el inventario (merge: el fin de semana se acaba el pan). Filtrar, agrupar y unir: el día a día de un científico de datos.
> Parte 7 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #python #pandas #datascience #shorts

## Parte 8: Análisis exploratorio
**Título:** Análisis exploratorio | Ciencia de datos en práctica #8
**Miniatura:** `MiniPrac8` → "¿POR QUÉ LUNES?"
**Descripción:**
> Antes de concluir, mira tus datos. El análisis exploratorio (EDA) es hacerle preguntas a los datos con gráficas: un histograma muestra que la mayoría de los tickets están entre $50 y $100, y al cruzar producto y día aparece algo: los lunes casi no se vende pan dulce. Explorar no da respuestas finales, da buenas preguntas.
> Parte 8 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #analisisdedatos #python #visualizacion #shorts

## Parte 9: Los 4 tipos de análisis
**Título:** Los 4 tipos de análisis | Ciencia de datos en práctica #9
**Miniatura:** `MiniPrac9` → "4 ANÁLISIS"
**Descripción:**
> Un café, cuatro preguntas. Descriptivo: ¿qué pasó? (ventas −15%). Diagnóstico: ¿por qué? (llovió 5 días). Predictivo: ¿qué pasará? (más lluvia). Prescriptivo: ¿qué hago? (promo de chocolate caliente y más envíos). Cada tipo es más difícil y aporta más valor.
> Parte 9 de 10 de la serie "Programación en Ciencia de Datos". Café Datos es un caso ficticio.
**#:** #cienciadedatos #analisisdedatos #datascience #negocios #shorts

## Parte 10: Comunicar y decidir
**Título:** Comunicar y decidir | Ciencia de datos en práctica #10
**Miniatura:** `MiniPrac10` → "¿SE DISPARARON?"
**Descripción:**
> Un análisis que nadie entiende no sirve. Una gráfica con el eje empezando en 4,000 hace ver enorme un cambio de +6.5%. Para comunicar: una idea por gráfica, la gráfica correcta y una recomendación clara; y que sea repetible con un notebook y Git. Así Café Datos decide: más pan los fines de semana. Próxima serie: Aprendizaje Automático.
> Parte 10 de 10 de la serie "Programación en Ciencia de Datos". Final de la serie. Café Datos es un caso ficticio.
**#:** #cienciadedatos #visualizacion #datascience #storytelling #shorts

---

# Serie: Aprendizaje Automático (20 partes)

Tronco común (4, dorado) → rama Supervisado (8, naranja) y rama No supervisado (7, morado) → Gran Final (1).
Cada capítulo: reto "Tú vs. el modelo" + mapa de metro al final. Números reales: `python3 scripts/ml/tronco.py` (scikit-learn).
Playlist principal "Aprendizaje Automático" + una por rama.

## Tronco 0: ¿Qué es aprender?
**Título:** ¿Qué es aprender? | Aprendizaje automático #0
**Miniatura:** `MiniML0` → "¿LO APRENDIÓ?"
**Descripción:**
> Nadie le escribió a tu correo qué es spam: lo aprendió. Con reglas ("si dice GRATIS, es spam") todo se rompe; el aprendizaje automático no recibe reglas, recibe ejemplos y encuentra el patrón solo. Hay dos caminos: supervisado (con respuestas) y no supervisado (sin respuestas). Arranca la serie: 20 partes en forma de mapa de metro.
> Tronco común, parte 0 de la serie "Aprendizaje Automático". Café Datos es un caso ficticio; los modelos se entrenaron de verdad.
**#:** #machinelearning #inteligenciaartificial #cienciadedatos #python #shorts

## Tronco 1: Entrenamiento y prueba
**Título:** Entrenamiento y prueba | Aprendizaje automático #1
**Miniatura:** `MiniML1` → "¿HICISTE TRAMPA?"
**Descripción:**
> Si estudias con el examen, sacas 10 y no aprendiste nada. Por eso los datos se separan: 160 días de Café Datos para entrenar y 40 que el modelo nunca ve, como examen (train_test_split). Resultado real: se equivoca por unas 8.1 tazas al día. Ese número sí es creíble.
> Tronco común, parte 1 de la serie "Aprendizaje Automático". Café Datos es un caso ficticio; los modelos se entrenaron de verdad.
**#:** #machinelearning #cienciadedatos #python #scikitlearn #shorts

## Tronco 2: Sobreajuste
**Título:** Sobreajuste | Aprendizaje automático #2
**Miniatura:** `MiniML2` → "100% = PÉSIMO"
**Descripción:**
> Tres modelos, mismos datos. La recta es muy simple (subajuste). La curva loca pasa por todos los puntos: error 0.0 en entrenamiento… y 59.7 en datos nuevos: memorizó (sobreajuste). La curva suave gana: 4.0 y 6.9. Para elegirla se usa validación cruzada.
> Tronco común, parte 2 de la serie "Aprendizaje Automático". Café Datos es un caso ficticio; los modelos se entrenaron de verdad.
**#:** #machinelearning #cienciadedatos #python #scikitlearn #shorts

## Tronco 3: Variables
**Título:** Variables | Aprendizaje automático #3
**Miniatura:** `MiniML3` → "¿Y LA LLUVIA?"
**Descripción:**
> El modelo no ve la lluvia a menos que se la des. Con temperatura y fin de semana, se equivoca por 19.1 tazas al día; al agregar "¿llovió?", el error baja a 8.1. Elegir y crear buenas variables (features) es uno de los trabajos más importantes. Siguiente: aprendizaje supervisado.
> Tronco común, parte 3 de la serie "Aprendizaje Automático". Café Datos es un caso ficticio; los modelos se entrenaron de verdad.
**#:** #machinelearning #cienciadedatos #python #featureengineering #shorts

### Rama Supervisado (8, naranja) — playlist "Aprendizaje supervisado"
Números reales: `python3 scripts/ml/supervisado.py` (scikit-learn + palmerpenguins).

## Supervisado 1: Regresión vs clasificación
**Título:** Regresión vs clasificación | Aprendizaje supervisado #1
**Miniatura:** `MiniSup1` → "¿NÚMERO O ESPECIE?"
**Descripción:**
> ¿Cuánto pesa este pingüino? ¿De qué especie es? Si la respuesta es un número, es regresión (el modelo falla por ±280 g); si es una categoría, es clasificación (acierta 98.8%). En los dos casos aprendió con respuestas conocidas: eso es aprendizaje supervisado.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 1 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #python #scikitlearn #shorts

## Supervisado 2: K vecinos más cercanos
**Título:** K vecinos más cercanos | Aprendizaje supervisado #2
**Miniatura:** `MiniSup2` → "¿CON QUIÉN ANDAS?"
**Descripción:**
> Dime con quién andas y te diré qué pingüino eres. K vecinos más cercanos (KNN) busca los 5 pingüinos más parecidos por su pico y los pone a votar: los 5 dicen Barbijo. Con k=1 acierta 94.0%; con k=5, 98.8%.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 2 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #knn #python #shorts

## Supervisado 3: Regresión logística
**Título:** Regresión logística | Aprendizaje supervisado #3
**Miniatura:** `MiniSup3` → "¿VUELVE? 93%"
**Descripción:**
> ¿Este cliente va a regresar? La regresión logística convierte los datos en una probabilidad: Ana (8 visitas) 93%, Luis (2 visitas) 13%. Con un corte de 50% se decide quién recibe la promoción.
> Café Datos es un caso ficticio. Modelo entrenado de verdad. Parte 3 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #python #regresionlogistica #shorts

## Supervisado 4: Bosques aleatorios
**Título:** Bosques aleatorios | Aprendizaje supervisado #4
**Miniatura:** `MiniSup4` → "100 ÁRBOLES"
**Descripción:**
> Un árbol de decisión falla en 4 de 84 pingüinos; un bosque aleatorio de 100 árboles que votan falla solo en 2. Además dice qué importa más: el largo del pico (42%) y la aleta (32%).
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 4 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #randomforest #python #shorts

## Supervisado 5: Matriz de confusión
**Título:** Matriz de confusión | Aprendizaje supervisado #5
**Miniatura:** `MiniSup5` → "99% INÚTIL"
**Descripción:**
> Un detector de fraude que siempre dice "no es fraude" acierta 98.9%… y no atrapa ningún fraude. La matriz de confusión lo revela: este modelo atrapa 30 de 33 fraudes (exhaustividad 91%), pero de 213 alarmas solo 30 son reales (precisión 14%).
> Pagos ficticios; modelos entrenados de verdad. Parte 5 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #python #metricas #shorts

## Supervisado 6: Boosting
**Título:** Boosting | Aprendizaje supervisado #6
**Miniatura:** `MiniSup6` → "¿MÁS ES MEJOR?"
**Descripción:**
> Boosting entrena árboles pequeños en cadena: cada uno corrige los errores del anterior. El primero falla por ±27.2 tazas; con 20 árboles, ±10.4; con 100, ±9.5… y con 200 empeora a ±9.8. Más no siempre es mejor.
> Café Datos es un caso ficticio. Modelo entrenado de verdad. Parte 6 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #boosting #python #shorts

## Supervisado 7: Redes neuronales
**Título:** Redes neuronales | Aprendizaje supervisado #7
**Miniatura:** `MiniSup7` → "243 PERILLAS"
**Descripción:**
> Una red neuronal con capas 4 → 16 → 8 → 3: entran cuatro medidas de un pingüino y salen tres especies. Sus 243 "perillas" se ajustan solas con descenso de gradiente durante 440 rondas. Resultado: 98.8% de aciertos. Los modelos de lenguaje funcionan igual, con miles de millones de perillas.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 7 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #redesneuronales #inteligenciaartificial #python #shorts

## Supervisado 8: Proyecto completo
**Título:** Proyecto completo | Aprendizaje supervisado #8
**Miniatura:** `MiniSup8` → "DATOS → PREDICCIÓN"
**Descripción:**
> De datos crudos a una predicción: cargar 344 pingüinos, limpiar (quedan 333), separar, escalar, entrenar un bosque aleatorio y evaluar: 97.6% en el examen. ¿Y el pingüino que nadie había visto? Papúa. Final de la rama supervisada.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 8 de 8 de la rama Supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #python #scikitlearn #shorts

### Rama No supervisado (7, morado) — playlist "Aprendizaje no supervisado" + Gran Final
Números reales: `python3 scripts/ml/nosupervisado.py`.

## No supervisado 1: Aprender sin respuestas
**Título:** Aprender sin respuestas | Aprendizaje no supervisado #1
**Miniatura:** `MiniNos1` → "SIN RESPUESTAS"
**Descripción:**
> Nadie le dijo qué buscar y encontró 3 grupos. En el aprendizaje no supervisado no hay respuestas, solo datos: el modelo agrupa lo que se parece. ¿Coinciden los grupos con las especies reales de pingüinos? Lo revelamos en el Gran Final.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 1 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #clustering #python #shorts

## No supervisado 2: K-means
**Título:** K-means | Aprendizaje no supervisado #2
**Miniatura:** `MiniNos2` → "¿QUÉ TIPO DE CLIENTE?"
**Descripción:**
> ¿Cuántos tipos de cliente tiene tu café? K-means pone 3 centros, cada cliente se une al más cercano y los centros se mueven al promedio de su grupo hasta que ya no cambian. Resultado: frecuentes (~12 visitas/mes), ocasionales (~3) y de ticket alto (~$140).
> Clientes ficticios de Café Datos; modelo entrenado de verdad. Parte 2 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #kmeans #cienciadedatos #python #shorts

## No supervisado 3: Método del codo
**Título:** Método del codo | Aprendizaje no supervisado #3
**Miniatura:** `MiniNos3` → "¿CUÁNTOS GRUPOS?"
**Descripción:**
> Con más grupos el error siempre baja, pero un grupo por cliente no sirve. El método del codo busca dónde la curva deja de bajar rápido: aquí en 3. La silueta lo confirma: 0.77 con 3 grupos, la mejor separación.
> Clientes ficticios de Café Datos; modelos entrenados de verdad. Parte 3 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #kmeans #cienciadedatos #python #shorts

## No supervisado 4: DBSCAN vs K-means
**Título:** DBSCAN vs K-means | Aprendizaje no supervisado #4
**Miniatura:** `MiniNos4` → "K-MEANS FALLA"
**Descripción:**
> Dos lunas: K-means busca grupos redondos y las corta a la mitad (23% de acierto). DBSCAN agrupa por densidad, conecta puntos con muchos vecinos cerca y separa las dos lunas perfectamente (100%). Cada algoritmo ve una forma distinta.
> Datos sintéticos (make_moons); modelos entrenados de verdad. Parte 4 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #clustering #dbscan #python #shorts

## No supervisado 5: PCA
**Título:** PCA | Aprendizaje no supervisado #5
**Miniatura:** `MiniNos5` → "4D → 2D"
**Descripción:**
> Cada pingüino tiene 4 medidas, imposible de dibujar. PCA busca las direcciones donde los datos cambian más y proyecta todo ahí, como una sombra bien elegida: con 2 ejes conserva el 88% de la información (69% + 19%) y las especies se ven separadas.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Parte 5 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #pca #cienciadedatos #python #shorts

## No supervisado 6: Detectar anomalías
**Título:** Detectar anomalías | Aprendizaje no supervisado #6
**Miniatura:** `MiniNos6` → "12/12 RARAS"
**Descripción:**
> ¿Se pueden encontrar fraudes sin ejemplos de fraude? Sí: el bosque de aislamiento hace cortes al azar y lo raro queda solo rápido. Escondimos 12 compras extrañas entre 2,000 (montos enormes de madrugada): el modelo marcó 20 sospechosas y ahí estaban las 12.
> Transacciones ficticias; modelo entrenado de verdad. Parte 6 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #deteccionanomalias #cienciadedatos #python #shorts

## No supervisado 7: Reglas de asociación
**Título:** Reglas de asociación | Aprendizaje no supervisado #7
**Miniatura:** `MiniNos7` → "LATTE + ¿QUÉ?"
**Descripción:**
> Quien compra latte, ¿qué más compra? En 1,000 tickets, latte y pan dulce salen juntos en el 21.8% (soporte) y el 49% de quienes piden latte piden pan (confianza): 1.57× más de lo esperado por azar (lift). Así nacen los combos.
> Tickets ficticios de Café Datos; reglas calculadas de verdad. Parte 7 de 7 de la rama No supervisado (serie "Aprendizaje Automático").
**#:** #machinelearning #cienciadedatos #analisisdecanasta #python #shorts

## Gran Final: Gran Final
**Título:** Gran Final | Aprendizaje automático
**Miniatura:** `MiniFinal` → "GRAN FINAL"
**Descripción:**
> Los mismos pingüinos, dos mundos: supervisado (aprendió con la especie) vs no supervisado (nunca la vio). Al comparar los grupos con las especies reales, Papúa queda perfecto y Adelia y Barbijo se mezclan un poco. Sin ver ni una etiqueta coincidió en 91.9%; con etiquetas, 97.6%. Fin de la serie.
> Datos reales: pingüinos de Palmer (Gorman, Williams & Fraser 2014, Palmer Station LTER). Gran Final de la serie "Aprendizaje Automático".
**#:** #machinelearning #inteligenciaartificial #cienciadedatos #python #shorts

---

## Semana tipo (20–30 h)

Basado en `yt-plan`: un video principal, uno sencillo, y Shorts. Con la plantilla de Remotion ya
hecha, cada Short nuevo cuesta unas **2–3 h** (idea + verificar datos + adaptar escenas + render).

| Día | Formato | Qué | Horas |
| --- | --- | --- | --- |
| Lun | Short | Paradoja del cumpleaños (listo) | 0,5 |
| Mar | Short | Nuevo Short (plantilla) | 3 |
| Mié | Short | Paradoja de Simpson (listo) | 0,5 |
| Jue | Short | Nuevo Short (plantilla) | 3 |
| Sáb | Video largo | Sistemas de recomendación con Python (sin cara: animación + pantalla) | 12–15 |
| Sáb | Short | ¿Cómo sabe Netflix…? (listo, enlazado al largo) | 0,5 |
| Dom | — | Responder comentarios + ver qué Short retuvo más | 1–2 |

**Total:** ~21–25 h. **Si la semana se complica:** quita primero el video largo y deja los Shorts.

Ideas propias para próximos Shorts: temas explicados desde cero con ejemplos originales (cómo funciona una IA, qué datos genera tu celular en un día, cómo se predice el clima).

**Antes de publicar:** revisa en YouTube Analytics el día y la hora en que tu audiencia está más
activa. No asumas un día fijo.

---

# Serie: Ciberseguridad (3D)

## Ciber 1: Tu contraseña de 8 letras cae en 2 segundos (3D)
**Título:** Tu contraseña de 8 letras cae en 2 segundos
**Miniatura:** `MiniCiber1-Contrasena` → "PRUEBA TODO"
**Descripción:**
> Una contraseña de 8 letras minúsculas tiene unos 200 mil millones de combinaciones, y una sola tarjeta gráfica de videojuegos puede probar unas 100 mil millones por segundo: cae en 2 segundos si se filtra. Cinco palabras al azar tardarían unos 9 años.
> Es la "fuerza bruta": cada letra extra multiplica el trabajo. Usa frases de palabras al azar y verificación en dos pasos. Ejemplo simplificado. Animación 3D.
**#:** #ciberseguridad #contraseñas #seguridadinformatica #cienciadedatos #shorts

## Ciber 2: Tiraron 297 USB en un campus… y conectaron casi la mitad (3D)
**Título:** Tiraron 297 USB en un campus… y conectaron casi la mitad
**Miniatura:** `MiniCiber2-Usb` → "¿TÚ LO HARÍAS?"
**Descripción:**
> En 2016, unos investigadores dejaron 297 memorias USB en la Universidad de Illinois: al menos el 45 % fueron conectadas y abiertas, y la primera en menos de 6 minutos. La mayoría lo hizo para encontrar al dueño.
> Es un "ataque de cebo": la curiosidad hace el trabajo. Si encuentras una USB, no la conectes: entrégala a sistemas. (Tischer et al., IEEE S&P 2016). Animación 3D.
**#:** #ciberseguridad #usb #seguridadinformatica #cienciadedatos #shorts

## Ciber 3: El candado del navegador no significa "seguro" (3D)
**Título:** El candado del navegador no significa "seguro"
**Miniatura:** `MiniCiber3-Candado` → "NO TE FÍES"
**Descripción:**
> El candado de tu navegador (HTTPS) solo indica que la conexión va cifrada, no que la página sea honesta: ya en 2019, el 58 % de las páginas de phishing tenían candado, según el APWG.
> Antes de escribir tu contraseña, revisa el nombre exacto de la dirección o entra desde tus favoritos. Animación 3D.
**#:** #ciberseguridad #phishing #seguridadinformatica #cienciadedatos #shorts

## Ciber 4: Un chico de 17 años hackeó a Obama… con una llamada (3D)
**Título:** Un chico de 17 años hackeó a Obama… con una llamada
**Miniatura:** `MiniCiber4-Llamada` → "SOLO LLAMÓ"
**Descripción:**
> En julio de 2020, un chico de 17 años y sus cómplices tomaron unas 130 cuentas de Twitter, entre ellas las de Obama y Elon Musk, llamando a empleados y fingiendo ser soporte técnico. Juntaron más de 100,000 dólares en bitcoin.
> Es ingeniería social: engañan a la persona, no a la computadora. Si te llaman pidiendo una clave o un código, cuelga y llama tú al número oficial. Animación 3D.
**#:** #ciberseguridad #ingenieriasocial #twitter #seguridadinformatica #shorts

## Ciber 5: La máquina "imposible" cayó por un saludo y el clima (3D)
**Título:** La máquina "imposible" cayó por un saludo y el clima
**Miniatura:** `MiniCiber5-Enigma` → "ROTA POR REPETIR"
**Descripción:**
> La máquina Enigma parecía irrompible, pero sus mensajes repetían frases predecibles: el parte del clima ("WETTER"), saludos y "sin novedades". En Bletchley Park usaron esas frases (texto conocido o cribs), y el hecho de que Enigma nunca cifraba una letra como sí misma, para descartar miles de opciones.
> La lección para tus contraseñas: lo predecible se adivina. No uses patrones como "Nombre2025!". Animación 3D.
**#:** #ciberseguridad #enigma #historia #criptografia #shorts

## Ciber 6: Un código de 6 números frena casi todo robo de cuenta (3D, voz ElevenLabs)
**Título:** Un código de 6 números frena casi todo robo de cuenta
**Miniatura:** `MiniCiber6-DosPasos` → "DOBLE LLAVE"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4, 844 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> La verificación en dos pasos bloquea el 99.9 % de los ataques automáticos de robo de cuentas, según Microsoft (2019): aunque roben tu contraseña, les falta el código de tu celular.
> Actívala en la sección de seguridad de tus cuentas y nunca compartas ese código, ni aunque digan ser tu banco. Animación 3D.
**#:** #ciberseguridad #verificacionendospasos #2fa #seguridadinformatica #shorts

## Ciber 7: La contraseña más usada del mundo cae en 1 segundo (3D, voz ElevenLabs)
**Título:** La contraseña más usada del mundo cae en 1 segundo
**Miniatura:** `MiniCiber7-Tapete` → "¿LA TUYA?"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4, 846 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> "123456" es otra vez la contraseña más usada del mundo en la lista de NordPass de 2025, y se adivina en menos de un segundo: los atacantes prueban primero las claves más repetidas (ataque de diccionario).
> Si la tuya se parece, cámbiala por una frase de palabras al azar o usa un gestor de contraseñas. Animación 3D.
**#:** #ciberseguridad #contraseñas #123456 #seguridadinformatica #shorts

## Ciber 8: 6 de cada 10 hackeos pasan por una persona (3D, voz ElevenLabs)
**Título:** 6 de cada 10 hackeos pasan por una persona
**Miniatura:** `MiniCiber8-Humano` → "UN SOLO CLIC"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.1×, 902 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> El informe DBIR 2025 de Verizon revisó más de 12,000 filtraciones reales: en cerca del 60 % hubo una persona en medio (un clic, una clave robada o prestada, o un error).
> Desconfía de los mensajes urgentes, no prestes tus claves y reporta lo raro. Animación 3D.
**#:** #ciberseguridad #phishing #verizon #seguridadinformatica #shorts

## Ciber 9: Un estudiante tumbó el 10 % de internet sin querer (3D, voz ElevenLabs)
**Título:** Un estudiante tumbó el 10 % de internet sin querer
**Miniatura:** `MiniCiber9-Gusano` → "SE LE ESCAPÓ"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.06×, una toma, 401 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Utilería Sculta:** computadora de los 80 y buzón (`scripts/sculta/compu80.sculta`, `buzon.sculta`).
**Descripción:**
> En 1988, el estudiante Robert Morris soltó un programa para medir el tamaño de internet, pero un error lo hizo copiarse sin control: se estima que dejó fuera de servicio unas 6,000 de las 60,000 computadoras conectadas.
> Fue el gusano Morris, y aprovechaba fallas sin parchar. Mantén tus equipos actualizados. Animación 3D.
> Fuentes: FBI ("The Morris Worm"), Universidad Cornell.
**#:** #ciberseguridad #historiadeinternet #gusanomorris #seguridadinformatica #shorts

## Ciber 10: Tu correo ya se filtró (y puedes comprobarlo) (3D, voz ElevenLabs) — cierra la serie
**Título:** Tu correo ya se filtró (y puedes comprobarlo)
**Miniatura:** `MiniCiber10-Filtrado` → "BÚSCATE AQUÍ"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.06×, una toma, 421 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Utilería Sculta:** llave, rosa y bombín de la cerradura (`scripts/sculta/llave.sculta`). Primer Short revisado con la zona segura de Shorts.
**Descripción:**
> Comprueba gratis si tu correo apareció en una filtración de datos: Have I Been Pwned reúne más de 15,000 millones de cuentas filtradas y te dice en cuáles apareció el tuyo, sin pedir tu contraseña.
> Si aparece, cambia esa clave (y las que sean iguales) y activa la verificación en dos pasos. Animación 3D.
> Fuente: Have I Been Pwned (haveibeenpwned.com), 2025.
**#:** #ciberseguridad #filtraciondedatos #haveibeenpwned #seguridadinformatica #shorts

## Fundadores 1: Google estuvo en venta por menos de 1 millón (3D + fotos, voz ElevenLabs)
**Título:** Google estuvo en venta por menos de 1 millón
**Miniatura:** `MiniFund1-Google` → "¿SOLO $750 MIL?"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.06×, una toma, 418 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Imágenes:** garaje (fuera y dentro), prototipo de Lego y primeros servidores: recreaciones con IA aportadas por el dueño del canal,
marcadas en pantalla como "recreación con IA" (ver `public/fotos/google/CREDITOS.md`). Utilería Sculta: letrero, urna y sello (`scripts/sculta/google.sculta`).
**Descripción:**
> En 1999 los fundadores de Google intentaron venderlo a Excite por menos de un millón de dólares, y Excite dijo que no. Su ventaja era PageRank: contar cada enlace como un voto.
> La historia de la venta que no fue y la idea de datos que hoy vale más de un millón de millones. Animación 3D; las fotos del garaje y los servidores son recreaciones hechas con IA.
> Fuentes: Fortune y TechCrunch (2010), CNBC (2015).
**#:** #google #pagerank #emprendimiento #cienciadedatos #shorts

## Fundadores 2: Le ofrecieron $1,000 millones y dijo que no (3D, voz ElevenLabs)
**Título:** Le ofrecieron $1,000 millones y dijo que no
**Miniatura:** `MiniFund2-Facebook` → "DIJO QUE NO"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.03×, una toma, 379 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Utilería Sculta:** teléfono de disco y caballete del cheque gigante (`scripts/sculta/facebook.sculta`).
**Descripción:**
> A los 22 años, Mark Zuckerberg rechazó cerca de 1,000 millones de dólares de Yahoo por Facebook. La razón tiene nombre en ciencia de datos: el efecto de red.
> Por qué cada usuario nuevo vuelve más valiosa una red, explicado con teléfonos. Animación 3D.
> Fuentes: TechCrunch (2013), CNBC (2017), Meta (2024).
**#:** #facebook #efectodered #emprendimiento #cienciadedatos #shorts

## Fundadores 3: Airbnb casi quiebra y lo salvó el cereal (3D, voz ElevenLabs; rehecho)
**Título:** Airbnb casi quiebra… y lo salvó el cereal
**Miniatura:** `MiniFund3-Airbnb` → "¿$40 LA CAJA?"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.1×, una toma, 446 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Imágenes:** departamento con colchones, mesa de armado y frasco con dinero: recreaciones con IA aportadas por el
dueño del canal, solo como polaroids marcadas "recreación con IA" (ver `public/fotos/airbnb/CREDITOS.md`).
**3D:** cuarto con piso de duela, ventana y colchones inflables (Sculta, `scripts/sculta/airbnb.sculta`); cajas de cereal
rediseñadas con letra Lilita One (OFL, `public/fonts/LilitaOne-400.woff2`).
**Descripción:**
> En 2008 Airbnb estaba por quebrar: casi nadie rentaba sus colchones inflables y debían miles en tarjetas. Los salvó el cereal.
> Armaron cajas de Obama O's y Cap'n McCain's a 40 dólares, juntaron unos 30,000 y Y Combinator los aceptó. Pero ojo: es sesgo de supervivencia, solo oímos a quien ganó.
> Animación 3D; las fotos son recreaciones hechas con IA. Fuentes: Fortune (2023), TechCrunch (2015).
**#:** #airbnb #emprendimiento #sesgodesupervivencia #cienciadedatos #shorts

## Errores 1: Una nave de $125 millones se perdió por usar libras (3D, voz ElevenLabs) — abre la serie "Errores con datos que costaron carísimo"
**Título:** Una nave de $125 millones se perdió por usar libras
**Miniatura:** `MiniErr1-Marte` → "¿LIBRAS O NEWTONS?"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.1×, una toma, 417 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Nota:** el título de la lista decía "pulgadas"; se corrigió a "libras" porque el error real fue libras-fuerza contra newtons.
**Descripción:**
> En 1999 la NASA perdió la nave Mars Climate Orbiter, de 125 millones de dólares, por un error de unidades: un equipo mandó la fuerza en libras y el otro la leyó en newtons.
> La nave bajó a unos 57 km de Marte, cuando el mínimo para sobrevivir era unos 80 km. Por qué un número sin su unidad no dice nada. Animación 3D.
> Fuentes: NASA, informe de la junta investigadora de la Mars Climate Orbiter (1999); CNN y Reuters (1999).
**#:** #nasa #marte #errores #cienciadedatos #shorts

## Errores 2: Un Excel viejo perdió casi 16,000 casos de COVID (3D, voz ElevenLabs)
**Título:** Un Excel viejo perdió casi 16,000 casos de COVID
**Miniatura:** `MiniErr2-Excel` → "FILA 65,536"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.12×, una toma, 437 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> En octubre de 2020, Inglaterra dejó fuera de su conteo 15,841 casos de COVID porque los resultados pasaban por archivos .xls, el formato viejo de Excel que solo aguanta 65,536 filas.
> Lo que no cabía se cortaba sin ningún mensaje de error: pérdida silenciosa de datos. Y durante días no se avisó a sus contactos. Animación 3D.
> Fuentes: Public Health England y tablero oficial de COVID del gobierno del Reino Unido (oct 2020); Press Association y Digital Health (oct 2020).
**#:** #excel #covid #errores #cienciadedatos #shorts

## Errores 3: Un avión se quedó sin combustible por kilos y libras (3D, voz ElevenLabs)
**Título:** Un avión se quedó sin combustible por kilos y libras
**Miniatura:** `MiniErr3-Avion` → "22,300 ¿QUÉ?"
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.14×, una toma, 457 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> En 1983 un Boeing 767 de Air Canada se quedó sin combustible a 12,000 metros de altura por un error de conversión: necesitaba 22,300 kilos y le cargaron 22,300 libras, menos de la mitad.
> Usaron el factor de libras por litro (1.77) en lugar de kilos por litro (0.8). El avión planeó hasta Gimli, en Canadá, y aterrizó sin muertos. Animación 3D.
> Fuentes: FAA Lessons Learned (Air Canada 143, 23 jul 1983); archivo de la CBC.
**#:** #aviacion #errores #unidades #cienciadedatos #shorts

## Errores 4: Una empresa perdió $460 millones en 45 minutos (3D, voz ElevenLabs)
**Título:** Una empresa perdió $460 millones en 45 minutos
**Miniatura:** `MiniErr4-Knight` → "CÓDIGO VIEJO" (versión 3 de 3, elegida por el dueño)
**Voz:** ElevenLabs "Emiliano" (es-MX), eleven_v4 a 1.15×, una toma, 469 créditos gratuitos (ver `scripts/voz-elevenlabs.json`).
**Nota:** la lista decía "440 millones" (estimación inicial de la prensa en 2012); se usa la cifra de la SEC: más de 460 millones.
**Descripción:**
> El 1 de agosto de 2012, Knight Capital perdió más de 460 millones de dólares en 45 minutos por un error de despliegue: el código nuevo se copió en siete de sus ocho servidores y uno se quedó con el viejo.
> Ese servidor activó "Power Peg", una función sin usarse desde 2003, y lanzó más de 4 millones de operaciones en la bolsa de Nueva York. Animación 3D.
> Fuente: SEC, orden contra Knight Capital Americas y comunicado 2013-222 (16 oct 2013).
**#:** #bolsa #errores #programacion #cienciadedatos #shorts

## Errores 5: Una encuesta de 2.4 millones de personas falló la elección (3D de cine, voz VoxCPM2)
**Título:** Una encuesta de 2.4 millones de personas falló la elección
**Miniatura:** `MiniErr5-Encuesta` → "PREGUNTARON MAL" (versión de cine)
**Versión:** v2 "de cine" con la skill «Three.js Cinematic» (`EncuestaCine.tsx`), pedida por el dueño. La v1 se guarda como
`Err5-Encuesta-v1` / `MiniErr5-Encuesta-v1` (no se sube).
**Voz:** VoxCPM2 local y gratuito (voz diseñada "C", semilla 7), una toma de 26.4 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> En 1936, la revista Literary Digest encuestó a 2.4 millones de personas y predijo que Roosevelt perdería. Roosevelt ganó 46 de los 48 estados: la encuesta falló por casi 20 puntos.
> El error se llama sesgo de muestreo: las listas salieron de guías telefónicas y registros de autos, gente con dinero en plena crisis. Gallup, con 50,000 personas bien elegidas, acertó. Animación 3D.
> Fuente: Freedman, Pisani y Purves, "Statistics" (cap. 19); Squire, Public Opinion Quarterly (1988).
**#:** #estadistica #encuestas #cienciadedatos #historia #shorts

## Errores 6: Un error de 0.34 segundos dejó pasar un misil (3D en Blender con Cinematic City, voz VoxCPM2)
**Título:** Un error de 0.34 segundos dejó pasar un misil
**Miniatura:** `MiniErr6-Misil` → "RELOJ ATRASADO"
**Imagen:** escena hecha con código en Blender 5.3 (Cycles) con la skill «cinematic-blender-shots» del repositorio Cinematic City
(Prithvi-Web, MIT): un fotograma de cine por plano (`public/cine/err6/`), movido en Remotion. Ciudad y batería ilustrativas.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 25.9 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> En 1991, una batería de misiles Patriot en Dhahran, Arabia Saudita, no detuvo un Scud por un error de 0.34 segundos en su reloj. Murieron 28 soldados.
> La causa fue un error de redondeo: la computadora no podía guardar 0.1 exacto en binario y lo recortaba; tras 100 horas encendida, el atraso movió la búsqueda del radar casi 700 metros. Animación 3D.
> Fuente: GAO, "Patriot Missile Defense: Software Problem Led to System Failure at Dhahran" (GAO/IMTEC-92-26, 1992).
**#:** #matematicas #programacion #historia #cienciadedatos #shorts

## Errores 7: Excel obligó a renombrar 27 genes humanos (3D con Three.js Animation + Cinematic, voz VoxCPM2)
**Título:** Excel obligó a renombrar 27 genes humanos
**Miniatura:** `MiniErr7-Genes` → "¿GEN O FECHA?"
**Imagen:** Three.js con la skill «threejs-animation» (CloudAI-X, MIT): hélice de ADN con esqueleto, calendario con morph targets,
fichas, celular y artículos animados con clips por claves; look de cine con `LienzoCine` («Three.js Cinematic»).
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 27.2 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> Excel convertía nombres de genes en fechas: SEPT2 se volvía "2-sep" y MARCH1, "1-mar". En 2020, los científicos cambiaron el nombre de unos 27 genes humanos para evitarlo.
> Un estudio encontró el error en cerca de 1 de cada 5 artículos científicos con listas de genes en Excel. Así funciona la conversión automática de datos y por qué es peligrosa. Animación 3D.
> Fuentes: Ziemann, Eren y El-Osta, "Gene name errors are widespread in the scientific literature", Genome Biology (2016); Bruford et al., HGNC, Nature Genetics (2020).
**#:** #excel #cienciadedatos #genetica #datos #shorts

## Errores 8: Un cohete de $370 millones explotó por un número (Blender + Three.js Animation + Cinematic, voz VoxCPM2)
**Título:** Un cohete de $370 millones explotó por un número
**Miniatura:** `MiniErr8-Cohete` → "NO CUPO"
**Imagen:** combina las tres herramientas: dos tomas realistas en Blender con Cinematic City (la explosión y el Ariane 5 en
la mesa de lanzamiento de Kourou, `blender/err8`), piezas animadas con la skill «threejs-animation» (cuentakilómetros de
tambores, bloques que se desbordan de su caja y el despegue) y `LienzoCine` con lente nítida (poco desenfoque y grano).
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 22.6 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> El cohete Ariane 5 explotó a los 39 segundos de su primer vuelo (1996) por un desbordamiento de enteros: un dato de su velocidad no cupo en una caja de 16 bits, cuyo tope es 32,767.
> Usó el programa del Ariane 4, un cohete más lento, y la pérdida pasó de 370 millones de dólares. Así funciona un desbordamiento, explicado con un cuentakilómetros. Animación 3D.
> Fuente: Informe de la Junta de Investigación del vuelo 501 del Ariane 5, ESA/CNES (J. L. Lions, 1996).
**#:** #cienciadedatos #programacion #cohetes #datos #shorts

## Errores 9: Pepsi esperaba 2 ganadores y salieron 800,000 (Blender + Three.js Animation + Cinematic, voz VoxCPM2)
**Título:** Pepsi esperaba 2 ganadores y salieron 800,000
**Miniatura:** `MiniErr9-Pepsi` → "349 ¿TÚ GANASTE?"
**Imagen:** como el #8: dos tomas de Blender con Cinematic City (las tapitas con el 349 en el mostrador y una tienda sari-sari,
`blender/err9`), piezas animadas con «threejs-animation» (la tómbola, la imprenta que estampa el 349 y el mar de tapitas
iguales) y una multitud en Three.js, todo con la lente nítida. Sin logotipos: la marca solo se nombra.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 23.7 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> En 1992, Pepsi Filipinas anunció el 349 como número ganador de un millón de pesos. Debía haber 2 tapitas premiadas, pero el número estaba impreso en unas 800,000.
> Pagarles a todos habría costado unos 32 mil millones de dólares. Así se ve un dato duplicado, el error de datos que convierte un premio en un desastre. Animación 3D.
> Fuentes: Bloomberg Businessweek, "Number Fever: The Pepsi Contest That Became a Deadly Fiasco" (2020); Christian Science Monitor (1993); TIME (1993).
**#:** #cienciadedatos #pepsi #marketing #datos #shorts

## Errores 10: Un barco de guerra se hundió por usar dos reglas (Blender + Three.js Animation + Cinematic, voz VoxCPM2)
**Título:** Un barco de guerra se hundió por usar dos reglas
**Miniatura:** `MiniErr10-Vasa` → "12 ≠ 11 ¡SE HUNDE!"
**Imagen:** como el #8 y el #9: dos tomas de Blender con Cinematic City (el Vasa escorándose en el puerto de Estocolmo y
amarrado al muelle, `blender/err10`), piezas animadas con «threejs-animation» (el librero chueco medido con dos cintas, las dos
reglas que crecen a 10 pies y el corte del casco que se voltea hacia el lado pesado), todo con la lente nítida.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 25.3 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> El buque de guerra Vasa se hundió en su primer viaje (Estocolmo, 1628) a unos 1,300 metros del muelle. En el pecio aparecieron reglas suecas, con pies de 12 pulgadas, y holandesas, con pies de 11.
> Un costado quedó más pesado que el otro: unidades inconsistentes, el mismo número con distinto tamaño. Así se ve el error de datos que hunde proyectos, explicado con un librero chueco. Animación 3D.
> Fuentes: Museo Vasa, "Fragment of a carpenter's rule" (vasamuseet.se); The World / PRI (2013); Archaeology (2012).
**#:** #cienciadedatos #historia #datos #barcos #shorts

## Mitos de la IA 1: La IA no sabe nada, solo adivina la siguiente palabra (Three.js Animation + Cinematic, voz VoxCPM2)
**Título:** La IA no sabe nada: solo adivina la siguiente palabra
**Miniatura:** `MiniMit1-SiguientePalabra` → "¿PIENSA? NO: APUESTA" (sin número de serie; "Mito #1" solo va dentro del video)
**Imagen:** Three.js con `LienzoCine` y lente nítida + «threejs-animation»: fichas de palabras con barras de probabilidad
(ejemplo simplificado), un celular con sugerencias del teclado, mil pilas de libros que aparecen en ola, el artículo inventado
de Galactica con su sello y el calendario que pasa del 15 al 17 de noviembre de 2022.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 23.4 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ChatGPT, Gemini y Claude no buscan la respuesta en una lista de datos verdaderos: un modelo de lenguaje adivina cuál es la palabra más probable que sigue, como el teclado de tu celular.
> Por eso puede sonar experto y aun así inventar. En 2022, Meta lanzó Galactica, una IA para escribir ciencia, y la retiró a los tres días porque inventaba datos. Mitos de la IA #1. Animación 3D.
> Fuente: MIT Technology Review, "Why Meta's latest large language model survived only three days online" (2022).
**#:** #inteligenciaartificial #chatgpt #ia #cienciadedatos #shorts


## Don Ernesto 1: ¿Puede la IA hornear mejor que un panadero? (2D de caricatura, voz VoxCPM2)
**Versión 2 (la que se sube):** composición `Ernesto1-ConchasV2` → `out/Ernesto1-ConchasV2.mp4`. Pedida por el dueño tras ver la v1
("plano y aburrido"): 33 planos de 2–5 s con cámara 2D (acercamientos, sacudidas, paneos), cuatro escenarios (mostrador, cocina,
horno, calle) más el celular en primer plano, Don Ernesto que entra caminando, brinca y sale por la puerta con la charola, y nueve
gestos (orgullo, duda, susto, enojo, risa, preocupación con el bigote temblando…) que cambian varias veces por frase.
Misma voz y mismos tiempos que la v1.
**Título:** ¿Puede la IA hornear mejor que un panadero? | Don Ernesto #1
**Miniatura:** `MiniErn1-Conchas` → "¿QUIÉN GANA?" (sin logotipos)
**Horario sugerido:** sábado 12:00 (hora de México). En Studio, poner Mitos de la IA #1 como "Video relacionado".
**Imagen:** 2D de caricatura con contorno grueso (`src/kit/personajes/`): Don Ernesto en su panadería, una ventana de chat
genérica con lo que responde la IA (las respuestas equivocadas llevan el chip "Recreación"), el horno donde se quema la concha
y la charola de conchas doradas al final. Música acústica sintetizada en local que se corta en seco con un efecto de error.
**Voz:** VoxCPM2 local y gratuito, voz de Don Ernesto diseñada con texto ("Elderly Mexican man in his seventies, warm friendly
grandfather, slightly raspy voice, cheerful, relaxed pace", semilla 7), una toma por frase, 75.8 s de voz, 0 créditos.
Duración: 83.9 s (reglas de la serie: 1–2 min; pregunta en los primeros 5 s, giro cada ≤ 20 s, respuesta al final).
**Descripción:**
> ¿Puede la IA hacer conchas mejor que un panadero con 50 años de oficio? Don Ernesto le pide una receta al chat y descubre cómo pedirle las cosas: como a un aprendiz nuevo, diciéndole cuál, cuánto y cómo.
> La receta sale bien hecha… hasta que manda hornear a 230 °C media hora. Su experiencia lo corrige: las conchas van a unos 180 °C, de 15 a 18 minutos. Saber pedirle y saber corregirle. Don Ernesto aprende IA #1. Recreación animada.
**#:** #inteligenciaartificial #chatgpt #panaderia #ia #shorts

## Mitos de la IA 2: La IA que escribe ensayos no sabe contar letras (Three.js + Cinematic, voz VoxCPM2)
**Título:** La IA que escribe ensayos no sabe contar letras
**Miniatura:** `MiniMit2-Fresa` → "¿CUÁNTAS R? 2 ✗" (sin número de serie; "Mito #2" solo va dentro del video)
**Horario sugerido:** martes o jueves 14:00 (hora de México). En Studio, poner Mitos #1 como "Video relacionado".
**Imagen:** Three.js con `LienzoCine` y lente nítida: el chat con la respuesta equivocada, dos sellos que estampan "FRE" y "SA",
la frase "Me encantan las fresas" cortada en fichas con su número real y STRAW/BERRY en fichas de letras que se juntan en una
sola ficha, la 73,700.
**Dato verificado:** tokenizador de GPT-4 (cl100k): "Me encantan las fresas" → Me | enc | antan | las | f | resas
(7979, 3289, 67289, 5252, 282, 39054); en la pregunta, " strawberry" es una sola ficha: la 73700.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 26.7 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ¿Por qué ChatGPT o Claude pueden escribir un ensayo pero fallan al contar las erres de "strawberry" (fresa en inglés)? Porque la IA no lee letras: corta el texto en fichas llamadas tokens y cada ficha se vuelve un número.
> En 2024 se volvió viral: respondían que "strawberry" tiene dos erres, pero son tres. Para la IA esa palabra es una sola ficha, la número 73,700. Así funciona la tokenización. Mitos de la IA #2. Animación 3D.
> Fuente: TechCrunch, "Why AI can't spell 'strawberry'" (27 de agosto de 2024). Tokens verificados con el tokenizador de GPT-4.
**#:** #inteligenciaartificial #chatgpt #tokens #ia #shorts

## Mitos de la IA 3: La IA no aprende de ti (Three.js + Cinematic, voz VoxCPM2)
**Título:** La IA no aprende de ti (aunque te dé la razón)
**Miniatura:** `MiniMit3-Congelada` → "¿TE ESCUCHA? NO" (sin número de serie; "Mito #3" solo va dentro del video)
**Horario sugerido:** martes o jueves 14:00 (hora de México). En Studio, poner Mitos #2 como "Video relacionado".
**Imagen:** Three.js con `LienzoCine` y lente nítida: el celular con la corrección ("No, es Canberra" → "¡Tienes razón!") que da
la vuelta y al otro día repite "Sídney" (ejemplo simplificado); un libro impreso que se raya con plumón mientras la imprenta saca
originales; una red neuronal que se congela en un bloque de hielo y una plática que solo se relee; un robot genérico (Tay) que se
traga mensajes, se enoja con los insultos y se apaga, con el contador de tuits hasta 96,000 y "16 h".
**Dato verificado:** Tay salió el 23 de marzo de 2016, publicó más de 96,000 tuits y Microsoft la apagó unas 16 horas después.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 26.9 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ¿Corregiste a ChatGPT, te dio la razón… y al otro día repitió el error? Un modelo de lenguaje aprende una sola vez, en su entrenamiento, y luego se congela: en tu chat solo relee la conversación. La "memoria" de algunos chats guarda notas, pero no cambia el modelo.
> En 2016, Microsoft lanzó Tay, un bot de Twitter que sí aprendía de cada mensaje: le enseñaron insultos y lo apagaron en 16 horas. Por eso las IA de hoy no aprenden de lo que les escribes. Mitos de la IA #3. Animación 3D.
> Fuente: TechCrunch, "Microsoft silences its new A.I. bot Tay, after Twitter users teach it racism" (24 de marzo de 2016).
**#:** #inteligenciaartificial #chatgpt #ia #cienciadedatos #shorts

## Don Ernesto 2: ¿Le puedes creer todo a la IA? (2D de caricatura, voz VoxCPM2)
**Título:** ¿Le puedes creer todo a la IA? | Don Ernesto #2
**Miniatura:** `MiniErn2-Inventa` → "¿TE MINTIÓ?" (Don Ernesto escéptico en la biblioteca con el libro tachado; sin logotipos)
**Horario sugerido:** sábado 12:00 (hora de México). En Studio, poner Don Ernesto #1 como "Video relacionado".
**Imagen:** mismo estilo que la v2 del #1 (cámara 2D con acercamientos y sacudidas, gestos que cambian varias veces por frase),
con cinco escenarios (mostrador, cocina, horno, biblioteca nueva y calle) más el celular y una computadora en primer plano.
El nieto le manda la tarea por mensaje; la IA responde un inventor, una fecha y un libro inventados (chip "Recreación");
Don Ernesto busca el libro en la biblioteca, en internet y con su compadre: sello "NO EXISTE". Poses nuevas: teléfono y libro.
**Dato del remate:** no hay un inventor documentado de la concha; lo más aceptado es que viene de masas tipo brioche traídas por
panaderos franceses (Chilango, Gastrolab, Wikipedia).
**Voz:** VoxCPM2 local y gratuito, la voz de Don Ernesto del #1 (semilla 7), una toma por frase, 81.6 s de voz, 0 créditos.
Duración: 84.9 s (pregunta en los primeros 5 s; giros en 13 s, 22 s, 38 s, 51 s y 61 s; respuesta en los últimos 13 s).
**Descripción:**
> ¿Le puedes creer todo a ChatGPT, Gemini o Claude? Don Ernesto le pregunta a la IA quién inventó la concha y le responde con nombre, fecha y hasta un libro… que no existe. Eso es una alucinación: cuando la IA no sabe, inventa algo que suena bien.
> Su regla de panadero: "si es cierto, enséñame de dónde lo sacaste". Úsala, pero pídele la fuente y revísala tú. (¿Y la concha? Nadie sabe quién la inventó: se cree que viene del brioche francés.) Don Ernesto aprende IA #2. Recreación animada.
**#:** #inteligenciaartificial #chatgpt #panaderia #ia #shorts

## Mitos de la IA 4: Si la IA lo dice muy segura, es verdad (Three.js + Cinematic, voz VoxCPM2)
**Título:** La IA le dijo que sí… y le costó 5,000 dólares
**Miniatura:** `MiniMit4-Abogado` → "MUY SEGURA / INVENTÓ" (sin número de serie; "Mito #4" solo va dentro del video)
**Horario sugerido:** martes o jueves 14:00 (hora de México). En Studio, poner Mitos #3 o Don Ernesto #2 como "Video relacionado".
**Imagen:** Three.js con `LienzoCine` y lente nítida: el chat del abogado ("¿Varghese es un caso real?" → "Sí" → sello ERA FALSO);
un GPS muy tranquilo que manda un coche al lago; fichas con su probabilidad que arman la cita falsa "Varghese v. China Southern
Airlines (2019)" (porcentajes: ejemplo simplificado); seis expedientes sellados "NO EXISTE"; el mazo del juez y "$5,000".
**Dato verificado:** Mata contra Avianca (Nueva York). El abogado Steven Schwartz citó seis casos inventados por ChatGPT; antes de
presentarlos le preguntó si eran reales y le dijo que sí. El 22 de junio de 2023 el juez P. Kevin Castel multó con 5,000 dólares
a los dos abogados y a su despacho.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 25.1 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ¿Si ChatGPT lo dice muy seguro, es verdad? En 2023 un abogado de Nueva York le preguntó a la IA si sus casos eran reales, le dijo que sí… y los seis eran inventados. Eso es una alucinación: la IA arma la respuesta más probable, aunque no exista.
> Al abogado y a su despacho les pusieron una multa de 5,000 dólares (caso Mata contra Avianca). Sonar seguro no es saber: pide la fuente y revísala. Mitos de la IA #4. Animación 3D.
> Fuentes: CBS News y Bloomberg Law (22 de junio de 2023); Engadget (mayo de 2023).
**#:** #inteligenciaartificial #chatgpt #ia #abogados #shorts

## Don Ernesto 3: ¿Puede la IA hacer un pan? (2D de caricatura, voz VoxCPM2)
**Título:** ¿Puede la IA hacer un pan? | Don Ernesto #3
**Miniatura:** `MiniErn3-Horno` → "IA vs. NARIZ" (Don Ernesto huele los bolillos frente al horno; sin logotipos)
**Horario sugerido:** sábado 12:00 (hora de México). En Studio, poner Don Ernesto #2 como "Video relacionado".
**Imagen:** mismo estilo que el #2 (cámara 2D, gestos que cambian por frase) con mostrador, cocina, horno con bolillos, biblioteca y
calle, más el celular en primer plano. Doña Lupe le encarga 100 bolillos; la IA le da una receta (los bolillos no salen del celular);
la receta dice 20 min a 200 °C, pero su horno de 1970 calienta como volcán: a los 15 min la nariz le avisa (con la receta, se queman).
Manda una foto: "se ven doraditos, pero no puedo saber cómo están por dentro"; luego el truco del golpecito (si suena hueco, ya está),
el mismo de su abuelo. Poses nuevas: charola de bolillos y "toc, toc" al bolillo. Mensajes del chat: recreación.
**Idea central:** un chatbot sabe lo que la gente escribió (por eso conoce el truco del golpecito), pero no huele, no toca y no conoce
tu horno: te da la receta y los trucos; el pan lo hacen tus manos.
**Voz:** VoxCPM2 local y gratuito, la voz de Don Ernesto (semilla 7), una toma por frase, 76.1 s de voz, 0 créditos.
Duración: 79.4 s (pregunta en los primeros 5 s; giros en 10 s, 17 s, 24 s, 33 s, 41 s, 49 s, 56 s y 63 s; respuesta en los últimos 8 s).
**Descripción:**
> ¿Puede ChatGPT, Gemini o Claude hornear un pan? Don Ernesto le pide a la IA cien bolillos y le contesta… con una receta. Su horno de 1970 calienta como volcán y la receta los habría quemado: la nariz de un panadero avisa antes.
> La IA sabe hasta el truco del golpecito porque lo leyó: aprendió de lo que la gente escribe, pero no huele, no toca y no conoce tu horno. Te da la receta y los trucos; el pan lo hacen tus manos. Don Ernesto aprende IA #3. Recreación animada.
**#:** #inteligenciaartificial #chatgpt #panaderia #ia #shorts

## Mitos de la IA 5: La IA entiende lo que dice (Three.js + Cinematic, voz VoxCPM2)
**Título:** 5 kiwis chiquitos hicieron fallar a la IA
**Miniatura:** `MiniMit5-Kiwis` → "¿190 O 185?" (sin número de serie; "Mito #5" solo va dentro del video)
**Horario sugerido:** martes o jueves 14:00 (hora de México). En Studio, poner Mitos #4 como "Video relacionado".
**Imagen:** Three.js con `LienzoCine` y lente nítida: una caja de kiwis (algunos partidos) con cinco chiquitos marcados en rojo; un
examen que cambia "manzanas" por "peras" y pasa de 10 a 5; fichas "pero 5 se cayeron → −5", "pero 5 se comieron → −5",
"pero 5 eran chiquitos → −5 ✗" (ejemplo simplificado); el celular con el problema real traducido y la respuesta 185; barras de
aciertos que caen.
**Dato verificado:** GSM-Symbolic (Mirzadeh et al., Apple, octubre de 2024; ICLR 2025). Al agregar a problemas de primaria una frase
que parece importante pero no cambia la respuesta, el rendimiento cayó hasta 65 % en todos los modelos probados. Ejemplo del estudio:
Oliver junta 44 kiwis el viernes, 58 el sábado y el domingo el doble que el viernes, "pero cinco eran un poco más chicos": la
respuesta es 190 y varios modelos restaron los cinco (185).
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 25.6 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ¿La IA entiende lo que dice? Si le cuentas que cinco de 190 kiwis eran chiquitos, responde que hay 185. No razona como tú: reconoce patrones, y "pero cinco…" casi siempre significa restar.
> En 2024, investigadores de Apple agregaron frases que no importaban a problemas de primaria y los aciertos de los modelos cayeron hasta 65 %. Mitos de la IA #5. Animación 3D.
> Fuente: Mirzadeh et al., "GSM-Symbolic: Understanding the Limitations of Mathematical Reasoning in Large Language Models" (Apple, 2024).
**#:** #inteligenciaartificial #chatgpt #ia #matematicas #shorts

## Don Ernesto 4: ¿Puede la IA imitar la voz de tu nieto? (2D de caricatura, voz VoxCPM2)
**Título:** ¿Puede la IA imitar la voz de tu nieto? | Don Ernesto #4
**Miniatura:** `MiniErn4-Telefono` → "¿ES ÉL?" (Don Ernesto desconfiado con el teléfono y la cara de Beto mitad robot; sin logotipos)
**Horario sugerido:** sábado 12:00 (hora de México). En Studio, poner Don Ernesto #3 como "Video relacionado".
**Imagen:** mismo estilo que el #3 (cámara 2D, gestos que cambian por frase) con horno al amanecer (tono azul), mostrador, cocina y
calle, más cuatro pantallas en primer plano: la llamada de "Número desconocido" con la onda de la voz, el chat con la IA, el video
que sube Beto con su abuelo (ahí está su voz) y el cuarto de Beto dormido. Personaje nuevo: Beto, el nieto (`src/kit/personajes/Beto.tsx`).
**Historia:** a las 6 a.m. "Beto" llama llorando: chocó el carro y necesita dinero. Es su voz, pero Beto no tiene carro y a esa hora
duerme. La IA le confirma que con unos segundos de grabación se puede imitar una voz. Vuelven a llamar pidiendo 5,000 pesos; Don
Ernesto pregunta "¿qué pan te guardo siempre?" y cuelgan. Le marca a Beto al número de siempre: estaba dormido. Era una IA.
**Datos verificados:** FTC, alerta del 20 de marzo de 2023 (llamadas de "familiares en apuros" con voces clonadas; consejo: llamar
al número que ya conoces). McAfee, "Beware the Artificial Impostor" (mayo de 2023): en una prueba, 3 segundos de audio bastaron para
un clon con 85 % de parecido. Las voces de Beto y del impostor son la misma voz sintética (VoxCPM2), nunca la de una persona real.
**Voz:** VoxCPM2 local y gratuito: Don Ernesto (semilla 7) y Beto (voz diseñada con texto, filtro de teléfono), una toma por frase,
72.4 s de voz, 0 créditos. Duración: 77.9 s (pregunta en el cuadro 0; giros en 6 s, 14 s, 28 s, 37 s, 44 s, 52 s y 57 s; respuesta en los últimos 17 s).
**Descripción:**
> ¿Puede la IA imitar la voz de tu nieto? A Don Ernesto le llamó "Beto" a las seis de la mañana pidiendo dinero… con su voz idéntica. Con unos segundos de grabación, hay programas que copian la voz de cualquiera.
> Su truco de panadero: hacer una pregunta que solo su nieto sabe, colgar y marcarle al número de siempre. Pónganse una palabra secreta en familia. Don Ernesto aprende IA #4. Recreación animada.
> Fuentes: FTC (alerta del 20 de marzo de 2023); McAfee, "Beware the Artificial Impostor" (2023).
**#:** #inteligenciaartificial #estafas #fraude #ia #shorts

## Don Ernesto 5: ¿Le contarías tu receta secreta a la IA? (2D de caricatura, voz VoxCPM2)
**Título:** ¿Le contarías tu receta secreta a la IA? | Don Ernesto #5
**Miniatura:** `MiniErn5-Secreto` → "¿SE LO DIGO?" (Don Ernesto con el celular y el cuaderno "RECETA SECRETA" con candado; sin logotipos)
**Horario sugerido:** sábado 12:00 (hora de México). En Studio, poner Don Ernesto #4 como "Video relacionado".
**Imagen:** mostrador, cocina, calle (el chisme del compadre Chuy con globos "psst…"), biblioteca y horno, más el chat con el
borrador de la receta (el ingrediente secreto tachado con tinta y el botón "Enviar" que no aprieta), la recreación de la noticia de
2023 con el sello "PROHIBIDO" y el aviso de privacidad de Gemini traducido.
**Historia:** está por mandarle a la IA la receta de sus conchas con el ingrediente de su abuela. Se acuerda del compadre chismoso y
primero pregunta quién lee lo que escribe: las pláticas se pueden usar para mejorar el sistema y a veces las revisan personas. Lo
de Samsung y el aviso de Google lo confirman. Borra el secreto, pregunta solo su duda y recibe buenos consejos.
**Datos verificados:** Bloomberg, 2 de mayo de 2023: Samsung prohibió a su personal usar ChatGPT y otras IA después de que unos
ingenieros subieran código interno. Aviso de privacidad de las apps de Gemini: "no ingreses información confidencial que no quieras
que vea un revisor"; algunas pláticas las revisan personas.
**Voz:** VoxCPM2 local y gratuito, la voz de Don Ernesto (semilla 7), una toma por frase con los silencios internos acortados,
80.3 s de voz, 0 créditos. Duración: 83.9 s (pregunta en el cuadro 0; giros en 17 s, 31 s, 36 s, 43 s, 51 s y 58 s; respuesta en los últimos 20 s).
**Descripción:**
> ¿Le contarías tu receta secreta a ChatGPT, Gemini o Claude? Don Ernesto casi le manda a la IA la receta de sus conchas… hasta que le preguntó quién lee lo que le escribe: tus pláticas pueden servir para mejorar el sistema y a veces las revisan personas.
> En 2023 Samsung prohibió estas herramientas después de que sus ingenieros pegaran código secreto en el chat. Regla de panadero: tus dudas, sí; tus secretos, no (ni recetas, ni contraseñas, ni datos del banco). Don Ernesto aprende IA #5. Recreación animada.
> Fuentes: Bloomberg (2 de mayo de 2023); aviso de privacidad de las apps de Gemini (Google).
**#:** #inteligenciaartificial #chatgpt #privacidad #ia #shorts

## Mitos de la IA 6: Una máquina no tiene prejuicios (Three.js + Cinematic, voz VoxCPM2)
**Título:** La IA de Amazon que descartaba a las mujeres
**Miniatura:** `MiniMit6-Sesgo` → "¿POR SER MUJER?" (sin número de serie; "Mito #6" solo va dentro del video; sin logotipos)
**Horario sugerido:** martes o jueves 14:00 (hora de México). En Studio, poner Mitos #5 como "Video relacionado".
**Imagen:** Three.js con `LienzoCine` y lente nítida: un currículum en el escritorio ("Club de robótica de mujeres") que recibe el
sello "PENALIZADO" (el sello entra, estampa y se va; su cara mide lo mismo que la marca); el dibujo de un niño que le pone bigote al
doctor; una balanza escolar que empieza inclinada hacia el único cubo naranja y, al caer uno por uno nueve cubos azules (gravedad
y rebote), oscila y se va del lado azul (ejemplo simplificado); diez pilas de currículums casi todas azules; "Capitana del club de ajedrez femenil" tachada y el sello
"ABANDONADA". Cierre en bucle: "Y así, sin que nadie se lo pidiera," → "La inteligencia artificial de Amazon…".
**Dato verificado:** Reuters (Jeffrey Dastin, 10 de octubre de 2018). Desde 2014 Amazon probó un sistema para calificar currículums
que aprendió de los que recibió en 10 años, casi todos de hombres; penalizaba los que decían "women's" (como "women's chess club
captain") y a egresadas de dos universidades solo para mujeres. Amazon abandonó el proyecto y dice que sus reclutadores nunca lo
usaron para evaluar candidatos. El nombre "Ana López" y la proporción de las pilas son ilustrativos.
**Voz:** VoxCPM2 local y gratuito (voz "C", semilla 7), una toma de 25.8 s, 0 créditos (ver `scripts/voz-elevenlabs.json`).
**Descripción:**
> ¿Una máquina no tiene prejuicios? La IA que Amazon probó para contratar gente le bajaba puntos a los currículums que decían "de mujeres", como "capitana del club de ajedrez femenil". Nadie se lo pidió: la IA copia los patrones de sus datos, y aprendió de 10 años de currículums, casi todos de hombres.
> Eso se llama sesgo, y por eso Amazon abandonó el proyecto. Mitos de la IA #6. Animación 3D; currículum de ejemplo.
> Fuente: Reuters, "Amazon scraps secret AI recruiting tool that showed bias against women" (10 de octubre de 2018).
**#:** #inteligenciaartificial #sesgo #ia #cienciadedatos #shorts
