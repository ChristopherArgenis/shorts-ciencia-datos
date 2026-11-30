import React from "react";
import { Lienzo } from "./Lienzo";
import { Humanoide, type Aspecto, type Peinado } from "./Humanoide";
import { Sala } from "./Escenario";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_DOCTORA,
  ASPECTO_OBSERVADOR,
  ASPECTO_PRESENTADOR,
  CELEBRA,
  DE_PIE,
  PIENSA,
  SENALA_FRENTE,
} from "./poses";

// Prueba visual de las personas (4 aspectos y poses). `grupo` cambia los peinados:
// 0 → corto, chongo, copete, melena · 1 → corto, coleta, copete, largo.
const GRUPOS: [Peinado, string][][] = [
  [
    ["corto", "#3b2a1a"],
    ["chongo", "#2b1d12"],
    ["copete", "#1c1c1c"],
    ["melena", "#6b3e1f"],
  ],
  [
    ["corto", "#9a9a9a"],
    ["coleta", "#b5651d"],
    ["copete", "#4a2c17"],
    ["largo", "#1f1410"],
  ],
];
const BASES: Aspecto[] = [
  ASPECTO_CONCURSANTE,
  ASPECTO_DOCTORA,
  ASPECTO_PRESENTADOR,
  ASPECTO_OBSERVADOR,
];

export const PruebaPersonas: React.FC<{ grupo?: number }> = ({ grupo = 0 }) => {
  const asp = (i: number): Aspecto => {
    const [peinado, cabello] = GRUPOS[grupo][i];
    return { ...BASES[i], peinado, cabello, mujer: undefined, lentes: false };
  };
  return (
    <Lienzo
      cam={{ pos: [0, 1.6, 3.9], mira: [0, 1.35, -0.1], fov: 46 }}
      fondo="#e9e3da"
    >
      <Sala piso="#d6ccc2" pared="#edede9" fondo={2} />
      <Humanoide
        pose={{ ...DE_PIE, pos: [-0.7, 0.925, 0], rotY: 0.55 }}
        aspecto={asp(0)}
      />
      <Humanoide
        pose={{ ...PIENSA, pos: [-0.22, 0.925, -0.45], rotY: -0.6 }}
        aspecto={asp(1)}
      />
      <Humanoide
        pose={{ ...SENALA_FRENTE, pos: [0.28, 0.925, -0.3], rotY: 0.7 }}
        aspecto={asp(2)}
      />
      <Humanoide
        pose={{ ...CELEBRA, pos: [0.75, 0.925, 0.15], rotY: -0.9 }}
        aspecto={asp(3)}
      />
    </Lienzo>
  );
};
