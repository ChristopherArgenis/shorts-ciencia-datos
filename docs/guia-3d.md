# Guía del 3D (Three.js + Remotion) — para replicarlo en otro proyecto

Todo es gratis y local: Remotion 4, `@remotion/three`, three 0.187, `@react-three/fiber` 9.

## Dónde está el código

### `src/kit/three/`: kit reutilizable

| Archivo | Qué hace |
|---|---|
| `Lienzo.tsx` | `ThreeCanvas` de 1080×1920 con iluminación `RoomEnvironment` (sin imágenes externas), sombras y cámara `{pos, mira, fov}`. También exporta `Ambiente`. |
| `Humanoide.tsx` | Maniquí sin rostro de 18 articulaciones (viene del repo meditrack). Exporta `Pose`, `Aspecto`, `poseEn` (interpola poses en el tiempo) y `conPose`. |
| `poses.ts` | Poses (de pie, señalar, pensar, preocupado, celebrar, leer, brazos cruzados), `caminar(s)` y aspectos (ropa y piel). |
| `Camara.ts` | `camaraEn` (viajes por claves con suavizado), `orbita` y `temblor`. |
| `Fisica.ts` | Fórmulas cerradas que dependen solo del tiempo: rebote, proyectil, péndulo, resorte y frenado. Esto hace que cualquier cuadro se pueda renderizar suelto. |
| `Escenario.tsx` | `Multitud` (miles de personas con InstancedMesh), `Sala`, `Puerta` con bisagra, `Cabra` y `Reflector`. |
| `Espacio.tsx` | `azar` (PRNG mulberry32), estrellas, planetas, órbitas, `Cielo`, `Galaxia3D`, `Observatorio` y `RedNeuronal`. |
| `Telescopio.tsx` | Telescopio de aficionado. |
| `PruebaKit.tsx`, `Prueba3D.tsx` | Composiciones para probar el kit. |

### Personaje con voz: `src/encargos/nano/`

| Archivo | Qué hace |
|---|---|
| `Carbo.tsx` | Personaje hecho solo con piezas de three: cabeza de hexágonos (textura canvas + bump), ojos con párpado, goggles como tubo proyectado sobre la esfera, bata, guantes y tenis. |
| `CarboVivo.tsx` | Le da vida: boca sincronizada con la voz, parpadeo, vaivén y gestos. `Presentador` es un lienzo con fondo transparente para ponerlo en una esquina. |
| `Nano3D.tsx` | Piezas: `Grafeno` (red de panal instanciada que se enrolla en nanotubo con `enrolla` 0→1), `Satelite`, `FrascoSilice`, `RolloPoliimida` y `Etiqueta3D` (sprite). |
| `Escenas.tsx` | Escenas: Tierra, peligros del espacio, oxígeno atómico, cabello que se rebana, etc. |
| `Nano.tsx` | Línea de tiempo con varias escenas y frases, títulos, subtítulos y gráfica. |

### Shorts 3D de ejemplo

- `src/shorts/intuicion/`: `Positivo`, `MontyHall`, `Ruleta`, `Regano` y `Amigos`.
- `src/shorts/astro/`: `Rubin`, `Kepler90`, `Galaxias`, `Hubble` y `AgujeroNegro`.

### Scripts

| Script | Qué hace |
|---|---|
| `scripts/make_voice.py` | Voz con Kokoro local. En `scripts/voz.json`, la clave `_voces` elige la voz e idioma por video (por ejemplo `am_puck` y `en-us`). |
| `scripts/boca.py` | Saca de cada `.wav` la apertura de la boca por cuadro (JSON) para sincronizar los labios. |
| `scripts/render_nano.sh` | Render largo por partes, sin vigilancia. |
| `scripts/ml/red_amigos.py` | Ejemplo de datos simulados en Python que luego se dibujan en 3D. |

## Lecciones aprendidas (lo que fallaba y cómo se arregló)

### Render

- `remotion.config.ts` usa `Config.setChromiumOpenGlRenderer("swangle")`: WebGL por software, que funciona sin GPU.
  - Es lento: unos 0.3–0.5 cuadros por segundo.
  - Renderiza un video a la vez.
- Videos largos:
  - Renderízalos por partes con `--frames=a-b`.
  - Usa `--timeout=180000` (el arranque puede tardar más de 30 s).
  - Usa `--concurrency=3`.
  - Une las partes con `ffmpeg -f concat -c copy`.
- Para menos cuadros, entrega a 24 fps y calcula todo internamente en "tiempo de 30 fps" con `f30 = round(f * 30 / 24)`.
- Audio con muchas frases:
  - Remotion se tarda extrayéndolo y da timeout.
  - Solución: renderiza el video sin componentes de audio (prop `sinAudio`) y arma el audio aparte con ffmpeg: `adelay` por frase, música con `-stream_loop` y volumen que baja mientras se habla.
- Cada lienzo extra cuesta. Un segundo `ThreeCanvas` (el presentador) casi duplica el tiempo de render.

### Encuadre vertical (1080×1920)

- El campo de visión horizontal es angosto: los objetos se salen por los lados. Aleja la cámara o baja el `fov` antes de agrandar los objetos.
- Revisa siempre con cuadros sueltos antes de renderizar:
  - Haz `npx remotion bundle` una vez.
  - Luego `npx remotion still <bundle> <id> f.png --frame=N --scale=0.3`, hasta 3 en paralelo.
  - Arma una hoja de contactos con PIL.
- El texto 2D encima del 3D necesita un degradado oscuro detrás o una tarjeta con fondo.

### Errores típicos

- **Números pseudoaleatorios que salen "en filas":** el hash que se usaba (no el PRNG) alineaba los puntos. Usa `azar` (mulberry32).
- **Sprites con `depthTest={false}`:** se ven a través de los objetos. Déjalo en `true`.
- **Ojos o caras sobre una esfera:** colócalos con azimut y elevación (`enEsfera`) y empújalos lo suficiente para que salgan de la superficie. Si no, quedan hundidos.
- **Accesorios curvos (goggles):** en vez de doblar un `ExtrudeGeometry`, proyecta puntos sobre una esfera y usa `TubeGeometry` con `CatmullRomCurve3`.
- **Una correa en torus completo cruza la cara:** usa solo medio torus por detrás (`arc = π`).
- **Patas de trípode invertidas:** revisa los signos de la rotación al repartir piezas en círculo.
- **Prettier reformatea el archivo** y luego fallan los reemplazos exactos: localiza las líneas con `grep -n` y edita esas.

### Sincronía de labios

- `scripts/boca.py` convierte el volumen de la voz en una apertura 0..1 por cuadro: de −42 dB (cerrada) a −16 dB (abierta), suavizada.
- En el personaje se usa `boca = 0.12 + k * 0.88`, donde `k` es el valor del JSON para el cuadro actual de la frase que suena.

## Cómo replicarlo en otro proyecto

1. Copia `src/kit/three/` completo y, si quieres el personaje, `src/encargos/nano/`.
2. Instala `@remotion/three`, `three`, `@react-three/fiber` y `@types/three`, con las mismas versiones de `package.json`.
3. Copia la línea `swangle` de `remotion.config.ts`.
4. Para la voz: `pip install kokoro-onnx soundfile numpy`, más el modelo `kokoro-v1.0.onnx` y `voices-v1.0.bin`. Los enlaces están en la cabecera de `scripts/make_voice.py`.
