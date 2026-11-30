import React from "react";
import { Lienzo } from "./Lienzo";
import { Humanoide } from "./Humanoide";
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

/** Prueba visual de las personas: 4 aspectos y poses de cerca. */
export const PruebaPersonas: React.FC = () => (
  <Lienzo
    cam={{ pos: [0, 1.35, 4.2], mira: [0, 1.0, 0], fov: 42 }}
    fondo="#e9e3da"
  >
    <Sala piso="#d6ccc2" pared="#edede9" fondo={2} />
    <Humanoide
      pose={{ ...DE_PIE, pos: [-0.75, 0.925, 0], rotY: 0.35 }}
      aspecto={ASPECTO_CONCURSANTE}
    />
    <Humanoide
      pose={{ ...PIENSA, pos: [-0.25, 0.925, -0.5], rotY: 0.1 }}
      aspecto={ASPECTO_DOCTORA}
    />
    <Humanoide
      pose={{ ...SENALA_FRENTE, pos: [0.3, 0.925, -0.3], rotY: -0.5 }}
      aspecto={ASPECTO_PRESENTADOR}
    />
    <Humanoide
      pose={{ ...CELEBRA, pos: [0.8, 0.925, 0.2], rotY: -0.3 }}
      aspecto={ASPECTO_OBSERVADOR}
    />
  </Lienzo>
);
