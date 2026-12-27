# Reglas del proyecto

## Todo gratuito (regla del dueño del canal)
- Solo herramientas 100 % gratuitas. Si una herramienta tiene cualquier costo, aunque sea mínimo
  u oculto (créditos, plan de pago, API con cobro, prueba gratis que luego cobra), NO se usa.
  Si hay duda, preguntar antes.
- Ya aprobadas: Remotion (gratis para 1 persona), Kokoro TTS local (voz `em_alex`),
  Whisper local (faster-whisper / `hyperframes transcribe`), `hyperframes remove-background`
  (local), ffmpeg, Python (numpy/scipy, scikit-learn).
- **Sculta** (`wrong-nebula/sculta`, GPL-3, aprobada dic 2026): modelador 3D local (WASM, sin GPU ni internet) para
  utilería con biselados, booleanos, engranes y texto 3D (`text3d`); exporta `.glb`. Uso:
  `node <clon>/bin/sculta.mjs eval --strict --scene --out pieza.glb --render pieza.png < pieza.sculta`
  (o `npx -y sculta-3d`). Solo como herramienta: no se copia su código al proyecto.
- Skills de motion graphics (iart-ai, MIT): `tiktok-video-skills`, `explainer-video-skills`,
  `data-animation-skills`. Sin sus alternativas de pago (transcripción en la nube, After Effects).
- No usar: HeyGen, `hyperframes cloud`/`lambda`, Remotion Lambda, ni servicios de pago.
- **Excepción ElevenLabs (aprobada por el dueño, dic 2026):** se permite solo con los 10,000 créditos gratuitos
  de su cuenta. Nunca plan de pago, recarga ni uso que genere cobro; si los créditos se acaban o no alcanzan
  para una tarea, parar y avisar. La voz por defecto sigue siendo Kokoro (`em_alex`).
- **VoxCPM2** (`openbmb/VoxCPM2`, pesos Apache-2.0; paquete `pip install "voxcpm>=2.0.3"` con `torch==2.8.*` CPU,
  aprobado dic 2026 tras revisar VoiceStudio): voz local y gratis en CPU, ~9× la duración del audio. **Voz de la
  serie Errores desde el #5: "C"**, diseñada con el prefijo `(Young Mexican man, bright and energetic YouTube science
  narrator, fast lively pace, clear diction)` + texto, semilla 7, cfg 2.0, 10 pasos; todo el guion en una sola toma y
  cortes en los silencios (ver `scripts/voz-elevenlabs.json` → `err5`). Nombres extranjeros escritos como se dicen
  ("Rúsvelt", "Gálup"). Descarga del modelo con `HF_HUB_DISABLE_XET=1`. De VoiceStudio (debpalash, AGPL-3) solo se
  toma la idea: no se copia su código, y su motor por defecto OmniVoice **no se usa** (pesos CC-BY-NC, no comercial).
  Nunca clonar voces de otras personas ni de la biblioteca de ElevenLabs.
- **Skill «Three.js Cinematic»** (`threejs-cinematic-scenes`, Michael Heina, MIT, aprobada por el dueño dic 2026):
  copia en `.claude/skills/threejs-cinematic-scenes/` (ver `ORIGEN.md`). Adaptada a Remotion en `src/kit/three/Cine.tsx`:
  `LienzoCine` (HDR + MSAA, desenfoque por profundidad con bokeh ovalado, bloom, halación, distorsión y aberración de
  lente, curva Hable, etalonaje cálido/frío, viñeta y grano), `mano` (cámara en mano), `colorSol`/`solEn` (sol de hora
  dorada). En los Shorts hechos con ella **no va contorno de tinta** (el look es de película); lo demás sigue igual:
  paleta saturada, sombras, zona segura, coherencia. Cambio de foco siempre en dioptrías. Primer uso: Errores #5 v2.
- **Blender + skill «cinematic-blender-shots»** (repositorio Cinematic City, `Prithvi-Web/cinematic-city-blender`, MIT; pedido por
  el dueño dic 2026): Blender 5.3.1 como módulo `bpy` de PyPI (GPL, gratis), Cycles en CPU, con la librería de materiales,
  bruma con mapa de sol y etalonaje de esa skill. Copia en `.claude/skills/cinematic-blender-shots/` y receta en `blender/README.md`.
  Aquí tarda ~3 min por fotograma de 1242×2208: **un fotograma por plano** y la cámara se mueve en Remotion. Escenas en `blender/`.
  Primer uso: Errores #6.
- **Skill «threejs-animation»** (`CloudAI-X/threejs-skills`, MIT, pedida por el dueño dic 2026): copia en
  `.claude/skills/threejs-animation/` (ver `ORIGEN.md`). Animación con `AnimationClip` + pistas por claves, `AnimationMixer`,
  esqueletos (`SkinnedMesh`) y morph targets, adaptada a Remotion en `src/kit/three/Animacion.tsx` (`useMezclador` pone el mezclador
  en el instante exacto de cada cuadro; `ADN` con esqueleto; `geoPagina` + `clipPasaPagina`). Se combina con `LienzoCine`.
  Primer uso: Errores #7.
- **Combinación de las tres (Errores #8):** tomas fijas de Blender para lo realista + piezas animadas con «threejs-animation» +
  `LienzoCine`. El dueño pidió que **no se vea difuminado**: usar la lente nítida (`NITIDA` en `src/shorts/errores/Cohete.tsx`:
  `dof.max` ≈ 2.5, grano ≈ 0.02, `distorsion`/`aberracion` casi en 0) y bruma baja en Blender. `LienzoCine` acepta `lejos`
  (plano lejano de la cámara) para escenas grandes. Los `useMezclador` van en componentes **dentro** del lienzo.

## Series nuevas (dic 2026, pedidas por el dueño)
- **Mitos de la IA:** cosas que la gente cree que la IA hace y no hace. Número en el video (chip chico "Mito #N", nunca etiqueta
  grande en el cuadro 0) y **no** en la miniatura. Misma plantilla de guion y voz "C". Código en `src/shorts/mitos/`,
  miniaturas en `src/miniaturas/MiniMitos.tsx`.
- **Don Ernesto aprende IA:** panadero jubilado, amable, curioso y chistoso, que aprende a usar Gemini, ChatGPT y Claude (solo se
  nombran, sin logotipos). Personaje 2D de caricatura **con cara** (excepción al "sin cara", pedida por el dueño), estilo
  YouTube de contorno grueso: `src/kit/personajes/DonErnesto.tsx` (gestos, poses, boca para la voz, parpadeo). Diseño original:
  no copiar mascotas de marcas (p. ej., el señor de Monopoly). Hoja: `<Still id="DonErnesto-Hoja">`.
  - **Diseño aprobado por el dueño (dic 2026).** Reglas propias de esta serie (mandan sobre las de los Shorts de 30 s):
    0. Formato **vertical 1080×1920 (Short)**, con la misma zona segura.
    1. Duración de **1 a 2 minutos**, ni más ni menos.
    2. En los **primeros 5 s** se plantea una pregunta al espectador que le deje con ganas de saber la respuesta.
    3. La respuesta llega **hasta los últimos segundos** del video, nunca antes.
    4. **Un giro al menos cada 20 s** en medio del video; el final responde la pregunta del inicio.
    Guion en tabla Tiempo | Bloque | Voz | En pantalla, con cada giro marcado.
  - **Consejos de la IA de YouTube Studio (dic 2026, datos de 28 días):** Shorts = 98 % de las vistas; "se quedaron viendo"
    promedio 43.3 % (mejores: código de 6 números 53.9 %, Excel COVID 49.7 %; lo abstracto cae a ~21 %). Para Don Ernesto:
    Short de **70–85 s** (cumple 1–2 min y su sugerencia de 55–90 s); abrir con acción + pregunta concreta en pantalla;
    escalada cada 15–20 s (pide algo ingenuo → la IA responde absurdo → él corrige con lógica de panadero → respuesta real);
    música acústica cálida que se corta en seco con un efecto de error cuando la IA falla; **nunca hacerlo ver tonto**: su
    experiencia resuelve. Título con el reto primero y la serie al final ("¿Puede la IA hornear mejor que un panadero? |
    Don Ernesto #1"); miniatura con máximo 3 palabras ("¿QUIÉN GANA?") y sin logotipos. Horario (hora de México): Mitos
    martes y jueves 14:00, Don Ernesto sábado 12:00. Puente entre series con "Video relacionado" de Studio.
  - **Opinión del dueño sobre el #1 (dic 2026): "buen primer borrador", pero plano y aburrido.** Para la v2 y los siguientes:
    más **dinamismo** (Don Ernesto se mueve: camina, se inclina, gesticula, entra y sale de cuadro; cámara 2D con zooms,
    paneos y cortes a primer plano), **fondos que cambian** (mostrador, horno, cocina, calle, primer plano del celular; nunca
    el mismo fondo todo el video) y **más expresiones faciales** (enojo, asombro, risa, duda, orgullo, cejas y ojos animados
    por frase, no un gesto fijo por línea). Cambio visual cada ≤ 4 s también en esta serie.

## Formato de los Shorts
- Vertical 1080×1920, ~30 s, sin cara. Voz: Alex (Kokoro), solo frases clave.
- Datos reales con fuente en pantalla; ejemplos ilustrativos marcados como "Ejemplo simplificado".

## Retención (datos de YouTube Studio, nov 2026)
Promedio "Se quedaron viendo": 23.7 %. Meta: >70 %. Porcentaje medio visto: 35–45 %. Meta: >80 %.
Mejor caso: StatsBomb (57.8 %), que abría con un número grande y una cancha llenándose desde el cuadro 0.
- Cuadro 0 lleno: nada de textos que entran desde opacidad 0. El primer cuadro ya muestra el dato
  contraintuitivo o la imagen que lo prueba.
- Prohibido abrir con definición, presentación del concepto, etiqueta de serie grande o pausa de "reto".
  El reto, si existe, va dentro del gancho, no como escena aparte.
- Estructura: resultado sorprendente → por qué → giro. Nunca definición → funcionamiento → ejemplo.
- 20–30 s máximo (ideal 24–28 s, 65–75 palabras). Una sola idea.
- Cierre en bucle: la última frase completa la primera. Sin "síguenos", "fin" ni avance de la siguiente parte.
- Títulos de curiosidad, no de tema: "Por qué casi todo mide lo mismo (y tú eres el raro)",
  no "Distribución normal | Mates #3". El linter de títulos mide forma, no curiosidad.

### PLANTILLA OFICIAL DE GUION (desde nov 2026; basada en el Short top: 189 % de retención por repeticiones)
24–28 s (máx. 30), 65–75 palabras. Cada guion muestra en una columna **Bloque** qué parte cumple cada frase:
1. **Gancho (1 frase):** problema cotidiano que resuelve o dato que sorprende. Se escribe sabiendo que la
   última frase del guion debe conectar gramaticalmente con ella.
2. **Analogía (2 frases):** ¿a qué objeto o situación del día a día se parece?
3. **Concepto (1 frase):** cómo se llama en ciencia de datos y cómo funciona.
4. **Ejemplo real (2 frases):** un caso de la vida real, historia, negocio o dato verificado (como en los Shorts
   anteriores). Sin mencionar Python en la voz; las simulaciones solo verifican números o van como "simulación".
5. **Cierre en bucle (1 frase):** oración incompleta o de transición que encaja con la primera palabra del
   gancho, para que el video se reinicie sin pausa ni despedida ("…y esa es la razón por la que" → inicio).
Formato del guion: tabla Tiempo | Bloque | Voz | En pantalla. Lo de abajo (fórmula de los ganadores y
plantilla del dueño) sigue valiendo para el ritmo, el cuadro 0 y los cambios visuales cada ≤ 4 s.

### Lo que funciona en el canal (análisis de la IA de YouTube sobre los 5 Shorts con más Me gusta)
Ganadores: "La foto del agujero negro viajó en avión", "El amarillo de tu pantalla no existe",
"El Sol que ves es de hace 8 minutos" (94 % visto), "Puedes medir una estrella con tu pulgar" y
"3,300 datos por partido: así trabaja StatsBomb". Se quedaron viendo 51–59 %; porcentaje medio visto 56–94 %.
StatsBomb duró 39 s y bajó a 42.4 % visto: **no pasar de 30 s** (ideal 24–28 s, 65–75 palabras).
1. **El choque (0–4 s):** una sola frase corta que niega algo que el espectador da por hecho o une dos
   cosas opuestas ("Tu [objeto cotidiano] no hace X, hace Y"; "no viajó por internet, viajó en avión").
2. **El mecanismo simple (5–12 s):** cómo funciona en una oración. Todo término técnico se traduce de inmediato.
3. **La escala tangible (13–22 s):** comparar el número con algo físico o cotidiano ("una moneda vista a 5 km"),
   o escalar paso a paso (Luna 1 s → Sol 8 min → estrella 4 años → Andrómeda 2.5 millones de años).
4. **El remate (23–28 s):** reflexión rápida o dato práctico, y cortar justo al terminar la idea (invita a repetir).
- **Anclar lo abstracto al cuerpo o a la pantalla del espectador:** pedir una acción física ("estira el brazo y
  cierra un ojo") o usar su propia pantalla como prueba en tiempo real.
- **Ritmo:** cada frase aporta un dato nuevo o sube la escala, cada 4–6 s, sin relleno.

### Plantilla fija de guion (aportes del dueño del canal)
1. **Primera frase = conflicto o paradoja:** [premisa común que parece lógica] + [dato real que la
   contradice]. Prohibido contextualizar ("En el fútbol moderno, los datos…") o anunciar ("Hoy veremos…").
2. **Micro-recompensas cada 5–7 s** (evita el bache entre los segundos 10 y 20):
   0–3 s enigma · 4–10 s por qué falla la intuición · 11–18 s giro ("y no es por lo que crees") ·
   19–30 s revelación visual o conclusión práctica.
3. **Guion en tabla de tres columnas:** Tiempo | Voz (máx. 2 palabras por segundo) | En pantalla.
   Nunca más de 4 s sin un cambio visual (zoom, texto de impacto, gráfico, corte).
4. **Bucle sin costura:** la última frase se completa gramaticalmente con la primera
   ("…por tres colores" → "Esto que ves son seis millones de números"). Sin despedidas ni llamados a la acción.
- Lenguaje de 6.º grado: cero tecnicismos sin metáfora visual inmediata. Sin saludos ni presentación.
- En Remotion: no usar la plantilla `Capitulo` (etiqueta de serie + transiciones lentas) para estos
  Shorts; ejemplo de referencia: `src/shorts/sueltos/ImagenNumeros.tsx`.

### 3D con Three.js (como en meditrack)
- Cuando haya personas, o cuando el 3D explique mejor que el 2D (galaxias, órbitas, objetos), usar
  Three.js con `@remotion/three` y el kit `src/kit/three/`: `Humanoide` (maniquí sin rostro, 18
  articulaciones), `poses.ts` (de pie, mirar al cielo, señalar), `Lienzo` (cámara, luces, sombras)
  y `Espacio.tsx` (estrellas, planetas, órbitas, galaxia de partículas, observatorio, red neuronal).
- Números, gráficas y textos siguen en 2D, encima del lienzo 3D.
- Kit ampliado: `Camara.ts` (camaraEn por claves, orbita, temblor), `Fisica.ts` (rebote, proyectil,
  pendulo, resorte, frenado: fórmulas cerradas, solo dependen del tiempo), `Escenario.tsx` (Multitud
  instanciada de miles, Sala, Puerta con bisagra, Cabra, Reflector) y más poses en `poses.ts`
  (caminar, preocupado, celebra, señala, lee, cruzado) con aspectos nuevos. Prueba: composición `PruebaKit`.
- Render con WebGL por software (`swangle`, ya en `remotion.config.ts`); es más lento: renderizar de uno en uno.
- **Render (ya optimizado, no cambiar):** `bash scripts/render_corto.sh <Id>` (video sin audio + audio aparte +
  mezcla con −14 LUFS; ~13 min por Short). Para corregir una escena, renderizar solo sus cuadros (`--frames=a-b`)
  y pegarla con ffmpeg en el video, sin rehacer todo.
- **Revisión de coherencia obligatoria en todos los Shorts** (hoja de cuadros antes del render y cuadros del video final):
  - Lo que se lee (pantallas, letreros, cartas, tarjetas) mira a la cámara y no sale al revés.
  - Las personas miran hacia lo que tocan, señalan o les habla; las pantallas miran a quien las usa.
  - Nada flota ni se hunde: objetos apoyados exactamente sobre mesas, pisos y mostradores.
  - Objetos coherentes con la acción: un teléfono con cable necesita su cable (si no, inalámbrico), una carta sale
    de un sobre abierto, etc. Nada que a medio movimiento parezca otra cosa (ej.: solapa = "pastel").
  - Nada importante tapado por los textos 2D ni cortado por el borde del cuadro.
  - **Zona segura de YouTube Shorts (desde el Ciber #10):** la interfaz tapa 288 px arriba, 192 px a la derecha
    (Me gusta, comentarios, compartir), 672 px abajo (canal, título, Suscribirme) y 48 px a la izquierda. Todo lo
    importante (textos, cifras y el objeto que explica la idea) va dentro de x 48–888 · y 288–1248. Usar
    `CentroSeguro`/`ZONA` de `src/kit/zona.tsx` y revisar la hoja con `python3 scripts/zona_segura.py hoja.png f*.png`
    (pinta en rojo lo que queda tapado).
- **Estilo visual 3D obligatorio (desde el #8 rehecho):**
  - **Sombras para dar profundidad:** todo objeto con `castShadow`, pisos y superficies con `receiveShadow`,
    `Lienzo` con `ambiente` ≈ 0.3 y `luz.intensidad` ≈ 4 (luz direccional fuerte, poca luz ambiental).
  - **Nada de colores pastel:** fondos y objetos con paleta saturada y contrastada (azules intensos, terracota,
    verde petróleo, mostaza, rojo). Los pastel cansan la vista.
  - **Utilería con detalle:** nada de cajas simples (ejemplo: el autobús de `Autobus.tsx`, con carrocería
    redondeada, ventanas, faros, defensas y ruedas con rin).
  - **Encuadre vertical:** si algo es largo, se acomoda a lo largo de la pantalla (eje vertical), no a lo ancho.
  - **Contorno de tinta (desde el Ciber #2 rehecho):** todo `Lienzo` lleva `contorno={0.004}` (OutlineEffect de
    Three.js: borde negro en cada objeto, estilo animación). En sprites de texto, desactivarlo si estorba.
  - **Edificios y ciudad con detalle:** usar `src/kit/three/Ciudad.tsx` (`EdificioClasico` con ventanas 3D, frontón,
    reloj, columnas y puerta; `EdificioModerno`, `TorreReloj`, `Farol`, `Bote`, `Seto`, `Jardinera`, `Arbol`,
    `Banca`, texturas `usePasto`, `useAdoquin`, `useLadrillo`). Nada de cajas lisas como edificio.
- **Personas:** `Humanoide` con forma (músculos, torso, cabeza ovoide) y 6 peinados que definen el cuerpo:
  hombre `corto`/`copete`; mujer `chongo`/`melena`/`coleta`/`largo`.

## Entrega de cada video nuevo
Al terminar cada video, entregar SIEMPRE en el chat, listo para copiar a YouTube:
- **Título** (≤ 60 caracteres, verificado con `yt-package/title.py`)
- **Descripción** (las 2 primeras líneas dicen qué da el video, con las palabras que la gente busca)
- **#** (3 a 5 hashtags relevantes + #shorts; YouTube muestra los 3 primeros sobre el título)
- **Miniatura** PNG 1080×1920: máximo 3 palabras, distintas al título, legible al tamaño del feed.
  **Estilo póster obligatorio:** componente `Poster` (`src/miniaturas/Poster.tsx`): escena 3D con contorno de fondo,
  rayos de sol, trama de puntos, grano, marco crema y título con franja inclinada + borde grueso y sombra dura.
  Se hace como `<Still>` en `src/miniaturas/Miniaturas.tsx` y se exporta con
  `npx remotion still <id> out/miniaturas/<id>.png`.
Y agregarlo también a `PUBLICAR.md`.

## Subir a YouTube (privado) — `tools/youtube-uploader/`
- Flujo: renderizar video y miniatura → agregar a `PUBLICAR.md` → mostrar al usuario título, descripción, tags y
  miniatura (`python tools/youtube-uploader/subir.py <ID>` solo revisa) → **tras su visto bueno**,
  `python tools/youtube-uploader/subir.py <ID> --subir`. Siempre privado; no publicar ni usar `--publish-at` salvo
  que lo pida.
- La autorización de Google abre navegador y guarda `token_<perfil>.json`: se hace en la computadora del usuario
  (la sesión en la nube no tiene su navegador y se reinicia). Guía: `tools/youtube-uploader/GUIA_ILUSTRADA.md`.
- Nunca pedir, leer, imprimir ni subir a GitHub `client_secret.json` ni `token_*.json` (ya están en `.gitignore`).
- Si la miniatura falla (canal sin verificar) decirlo claro; si sale `quotaExceeded`, avisar y no reintentar.
