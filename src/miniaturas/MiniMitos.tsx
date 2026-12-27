import React from "react";
import { Poster } from "./Poster";
import { LienzoPrediccion } from "../shorts/mitos/SiguientePalabra";
import { LienzoErres } from "../shorts/mitos/Fresa";

// Miniaturas de la serie "Mitos de la IA" (sin número: el número solo va dentro del video).

export const MiniMit1: React.FC = () => (
  <Poster
    acento="#5f3dc4"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(250px) scale(1.08)", transformOrigin: "540px 1100px" }}>
        <LienzoPrediccion s={3.6} vuela={2.4} />
      </div>
    }
    lineas={[
      { t: "¿PIENSA?", color: "#14110f", size: 190, franja: "#ffd43b", giro: -4 },
      { t: "NO: APUESTA", color: "#ff6b6b", size: 140, giro: -3 },
    ]}
  />
);

export const MiniMit2: React.FC = () => (
  <Poster
    acento="#e03131"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(260px)" }}>
        <LienzoErres />
      </div>
    }
    lineas={[
      { t: "¿CUÁNTAS R?", color: "#14110f", size: 118, franja: "#ffd43b", giro: -4 },
      { t: "2 ✗", color: "#ff6b6b", size: 230, giro: -3 },
    ]}
  />
);
