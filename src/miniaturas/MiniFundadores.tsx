import React from "react";
import { Poster } from "./Poster";
import { Garaje } from "../shorts/fundadores/Google";

// Miniaturas póster de la serie Fundadores (escena 3D con contorno + título de máximo 3 palabras).

export const MiniFund1: React.FC = () => (
  <Poster
    acento="#ffd43b"
    arriba={200}
    fondo={<Garaje cam={{ pos: [0.05, 1.45, 4.7], mira: [0.05, 1.2, 0], fov: 46 }} t={0} />}
    lineas={[
      { t: "¿SOLO", color: "#14110f", size: 150, franja: "#ffd43b", giro: -5 },
      { t: "$750 MIL?", color: "#ffd43b", size: 190, giro: -3 },
    ]}
  />
);
