import React from "react";
import { Poster } from "./Poster";
import { DonErnesto } from "../kit/personajes/DonErnesto";
import { Panaderia, Horno, ConchaPan } from "../kit/personajes/Panaderia";

// Miniaturas de "Don Ernesto aprende IA": máximo 3 palabras, sin logotipos.

export const MiniErn1: React.FC = () => (
  <Poster
    acento="#e8590c"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0 }}>
        <Panaderia />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Horno x={270} y={1330} w={440} brasa={1} humo={0.9} t={0.4}>
            <ConchaPan x={0} y={-80} w={170} tostado={0.95} />
          </Horno>
        </svg>
        <div style={{ position: "absolute", left: 330, top: 760 }}>
          <DonErnesto gesto="asustado" pose="cabeza" boca={0.7} ancho={700} cabeza={-4} t={0.2} />
        </div>
      </div>
    }
    lineas={[{ t: "¿QUIÉN GANA?", color: "#14110f", size: 128, franja: "#ffd43b", giro: -4 }]}
  />
);
