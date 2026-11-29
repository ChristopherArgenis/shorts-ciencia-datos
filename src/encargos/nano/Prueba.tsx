import React from "react";
import { AbsoluteFill } from "remotion";
import { Carbo } from "./Carbo";
import { Laboratorio } from "./Laboratorio";

/** Cuadro de prueba del personaje para aprobarlo antes de producir el video. */
export const NanoPrueba: React.FC = () => (
  <AbsoluteFill>
    <Laboratorio
      cam={{ pos: [0.2, 1.25, 4.6], mira: [0.15, 1.15, 0], fov: 38 }}
    >
      <Carbo />
    </Laboratorio>
  </AbsoluteFill>
);

/** Vista de cerca de la cara. */
export const NanoPruebaCara: React.FC = () => (
  <AbsoluteFill>
    <Laboratorio cam={{ pos: [0.1, 1.6, 2.2], mira: [0.05, 1.45, 0], fov: 38 }}>
      <Carbo />
    </Laboratorio>
  </AbsoluteFill>
);
