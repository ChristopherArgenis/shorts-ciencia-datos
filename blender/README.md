# Escenas de Blender (skill «cinematic-blender-shots» de Cinematic City)

Para los Shorts con imagen hecha en Blender. Todo es gratis y local: Blender 5.3.1 (GPL) como módulo de Python, numpy, scipy,
OpenImageIO y ffmpeg. No hace falta GPU: Cycles corre en la CPU.

## Preparar (una vez por sesión)
```bash
git clone --depth 1 https://github.com/Prithvi-Web/cinematic-city-blender.git <dir>/repo        # MIT
uv venv -p python3.13 <dir>/bl && VIRTUAL_ENV=<dir>/bl uv pip install bpy==5.3.1 numpy scipy OpenImageIO
bash <dir>/repo/skill/cinematic-blender-shots/scripts/new_shot.sh <dir>/err6                   # proyecto vacío
cp -R blender/err6/. <dir>/err6/                                                                 # nuestra escena encima
```
`blender_shim.py` hace de ejecutable `blender` (los scripts de la skill lo llaman así). Crear `<dir>/bin/blender`:
```bash
#!/bin/bash
exec <dir>/bl/bin/python <ruta>/blender/blender_shim.py "$@"
```
y exportar `BLENDER=<dir>/bin/blender PYTHON=<dir>/bl/bin/python OIDN_LIB=<dir>/bl/lib/python3.13/site-packages/bpy/lib/libOpenImageDenoise.so.2`.
Luego `cd <dir>/err6 && "$PYTHON" lib/textures.py` (unos 4 min: ladrillo, estuco, asfalto…).

En `render_pass.py` (línea 14) se cambia `use_motion_blur = True` por
`use_motion_blur = __import__('os').environ.get('NOMB') is None`: cada "cuadro" de `shot.json` es un plano distinto, y sin esto
el desenfoque de movimiento mezcla un plano con el siguiente. `final.sh` ya exporta `NOMB=1`.

## Renderizar
- Vista rápida sin bruma: `./preview.sh dhahran,patriot out/p1.png --frame 1 --w 300 --spp 8` (unos 15 s).
- Cadena completa chica: `NOMB=1 ./look_test.sh lt1 360 16 1` (unos 40 s).
- Fotogramas finales: `./final.sh 1242 32` → `out/fin1..5.png`, unos 3 min por plano. Pasarlos a
  `public/cine/err6/planoN.jpg` (JPEG calidad 92).

## Lecciones (Errores #6)
- Cuidar la memoria: 30 millones de triángulos agotaron los 16 GB. Pocas variantes de utilería (`seed % 6`) y cajas simples lejos.
- La bruma de la skill está pensada para cuadros horizontales: en vertical, poner `"W": 300, "H": 540` en `look.json`.
- Con el sol de frente la bruma se quema a blanco: bajar `haze.sun` (la skill lo explica en "Common failures").

## Errores #8 (Ariane 5) · `blender/err8`
Mismo procedimiento con `err8` en lugar de `err6` (módulos `kourou,ariane`). Dos planos: 1 = explosión (`EXPL=1`, estela, bola de
fuego, humo y restos) y 2 = el cohete en la mesa con mástil umbilical y pararrayos. `./final.sh` ya pone `EXPL=1` en el plano 1.
- Imagen nítida: bruma muy baja (`haze.dens` 0.00012) y grano casi nulo (0.002); no usar desenfoque.
- Solo hay 4 variantes de árbol (`variant` 0–3); otra da `IndexError` en `trees._variant`.

## Errores #9 (Pepsi Number Fever) · `blender/err9`
Módulo `fiebre`: tienda sari-sari y montón de tapitas de corona (21 pliegues) con el forro "349" como textura. Las texturas
salen de `tools/texturas.py` (PIL, del sistema) y ya están en `textures/err9`. Plano 1 = tapitas en el mostrador (cámara
a 30 cm, `clip` de 1 cm en `shot.json`), plano 2 = la tienda. Las tapitas se apilan con un mapa de alturas para no atravesarse.

## Errores #10 (el Vasa, 1628) · `blender/err10`
Módulo `vasa`: galeón ilustrativo de 47 m (casco por secciones con `ancho(x, z)`, dos filas de portas con tapas rojas, popa
roja y dorada con galerías, león dorado en la proa, tres mástiles con cofas, vergas, obenques y banderas suecas), agua `sea`,
espuma, Estocolmo con casas de frontón, el castillo de las tres coronas y nubes planas. Con `HEEL=1` el barco navega con
4 velas y se escora 31° a babor (plano 1); sin ella está amarrado al muelle (plano 2). `final.sh` ya pasa `HEEL=1` al plano 1.
Babor es +y en el modelo; la ciudad y las nubes se giran 180° para quedar detrás de la cámara del plano 1.

