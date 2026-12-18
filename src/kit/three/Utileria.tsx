import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import { FUENTES_LISTAS } from "../theme";
import type { V3 } from "./Humanoide";

// Piezas chicas reutilizables: textura dibujada en canvas, caja con sombras y un ayudante de orientación.

/** Textura dibujada con canvas 2D (para pantallas, letreros, tarjetas). Se crea una sola vez. */
export const useTex = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

let fuentesYa = false;
const fuentes = FUENTES_LISTAS.then(
  () => document.fonts.ready,
).then(() => {
  fuentesYa = true;
});

/**
 * Como `useTex`, pero espera a que las fuentes del proyecto (Poppins, JetBrains Mono, Lilita One) estén cargadas
 * antes de dibujar: así el texto del canvas nunca sale con la letra genérica del navegador.
 */
export const useFuentesListas = () => {
  const [listo, setListo] = useState(fuentesYa);
  useEffect(() => {
    if (listo) return;
    const espera = delayRender("fuentes para texturas");
    fuentes.then(() => {
      setListo(true);
      continueRender(espera);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return listo;
};

export const useTexLetras = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) => {
  const listo = useFuentesListas();
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    if (listo) dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo]);
};

/** Caja con sombras. `e` = brillo propio (pantallas, focos). */
export const Caja: React.FC<{
  a: V3;
  p?: V3;
  c: string;
  r?: V3;
  e?: number;
  m?: number;
}> = ({ a, p = [0, 0, 0], c, r = [0, 0, 0], e = 0, m = 0.1 }) => (
  <mesh castShadow receiveShadow position={p} rotation={r}>
    <boxGeometry args={a} />
    <meshStandardMaterial
      color={c}
      roughness={0.55}
      metalness={m}
      emissive={e ? c : "#000"}
      emissiveIntensity={e}
    />
  </mesh>
);

/**
 * rotY para que algo en `desde` mire hacia `hacia` (las personas y las pantallas miran a +Z con rotY = 0).
 * Úsalo para que las personas miren lo que tocan y las pantallas miren a quien las usa.
 */
export const mirarA = (desde: [number, number], hacia: [number, number]) =>
  Math.atan2(hacia[0] - desde[0], hacia[1] - desde[1]);
