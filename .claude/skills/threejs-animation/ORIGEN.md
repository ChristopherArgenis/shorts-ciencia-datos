# Origen

Copia de la skill «threejs-animation» del repositorio **CloudAI-X/threejs-skills** (licencia MIT, ver `LICENSE`), commit 9dd1234
(23 dic 2026), pedida por el dueño del canal. Solo `SKILL.md`; las otras 17 skills del repositorio (fundamentos, luces, shaders…)
se quedan allá. Está escrita para three.js r188; aquí el proyecto usa three 0.187 y todo lo que se usa existe igual en esa versión
(AnimationClip, KeyframeTracks, AnimationMixer, SkinnedMesh, morph targets).

Adaptación a Remotion: `src/kit/three/Animacion.tsx`. En lugar de `mixer.update(delta)` con un reloj (como enseña la skill para
páginas en vivo), cada cuadro pone las acciones en el instante exacto (`action.time = t; mixer.update(0)`), así la pose solo
depende del tiempo y el render puede ir en cualquier orden. Reglas de la skill que se respetan: valores = tiempos × tamaño del valor,
`frustumCulled = false` en mallas con esqueleto, ajustes manuales después del mezclador.
Primer Short: Errores #7 (`src/shorts/errores/Genes.tsx`), con el look de «Three.js Cinematic» (`LienzoCine`).
