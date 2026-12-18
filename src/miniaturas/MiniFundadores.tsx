import React from "react";
import { Poster } from "./Poster";
import { Garaje } from "../shorts/fundadores/Google";
import { SetFacebook } from "../shorts/fundadores/Facebook";
import { SetDepa } from "../shorts/fundadores/Airbnb";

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

export const MiniFund2: React.FC = () => (
  <Poster
    acento="#69db7c"
    arriba={200}
    fondo={<SetFacebook cam={{ pos: [0.18, 1.3, 5.0], mira: [0.18, 1.08, 0], fov: 46 }} empuja={1} tiembla={0} />}
    lineas={[
      { t: "DIJO", color: "#14110f", size: 160, franja: "#69db7c", giro: -5 },
      { t: "QUE NO", color: "#ff6b6b", size: 220, giro: -3 },
    ]}
  />
);

export const MiniFund3: React.FC = () => (
  <Poster
    acento="#ffd43b"
    arriba={200}
    fondo={<SetDepa cam={{ pos: [0.06, 1.25, 3.5], mira: [0.06, 0.92, 0], fov: 46 }} />}
    lineas={[
      { t: "CEREAL", color: "#14110f", size: 150, franja: "#ffd43b", giro: -5 },
      { t: "SALVAVIDAS", color: "#ff6b6b", size: 132, giro: -3 },
    ]}
  />
);
