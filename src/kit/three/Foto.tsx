import { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Carga una imagen de `public/` como textura de Three.js y detiene el render hasta tenerla
 * (si no, los primeros cuadros saldrían sin foto).
 */
export const useFoto = (ruta: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [espera] = useState(() => delayRender(`foto ${ruta}`));
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile(ruta),
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
        continueRender(espera);
      },
      undefined,
      () => continueRender(espera),
    );
  }, [ruta, espera]);
  return tex;
};
