# Origen

Copia de la skill «cinematic-blender-shots» del repositorio **Cinematic City** (Prithvi-Web/cinematic-city-blender, licencia MIT,
ver `LICENSE`), commit e507bb4 (16 dic 2026). Solo `SKILL.md`, `scripts/` y `templates/`; la librería (`source/`), los capítulos
(`docs/`), los ejemplos y las imágenes se quedan en el repositorio original (unos 175 MB).

Uso en este proyecto (sin GPU): Blender 5.3.1 como módulo de Python (`pip install bpy==5.3.1`, GPL, gratis) con una envoltura
`blender` que emula `blender -b archivo.blend --python script.py -- args` (ver `blender/README.md`). Cycles en CPU tarda unos
3 min por fotograma de 1242×2208, así que se renderiza **un fotograma de cine por plano** y Remotion mueve la cámara encima.
Primer Short: Errores #6 (`src/shorts/errores/Misil.tsx`, escena en `blender/err6/`).
