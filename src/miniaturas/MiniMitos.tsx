import React from "react";
import { Poster } from "./Poster";
import { LienzoPrediccion } from "../shorts/mitos/SiguientePalabra";
import { LienzoErres } from "../shorts/mitos/Fresa";
import { LienzoHielo } from "../shorts/mitos/Congelada";
import { LienzoExpedientes } from "../shorts/mitos/Abogado";
import { LienzoKiwis } from "../shorts/mitos/Kiwis";
import { LienzoSesgo } from "../shorts/mitos/Sesgo";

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

export const MiniMit3: React.FC = () => (
  <Poster
    acento="#1c7ed6"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(240px)" }}>
        <LienzoHielo />
      </div>
    }
    lineas={[
      { t: "¿TE ESCUCHA?", color: "#14110f", size: 124, franja: "#ffd43b", giro: -4 },
      { t: "NO", color: "#74c0fc", size: 260, giro: -3 },
    ]}
  />
);

export const MiniMit4: React.FC = () => (
  <Poster
    acento="#e03131"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(220px)" }}>
        <LienzoExpedientes />
      </div>
    }
    lineas={[
      { t: "MUY SEGURA", color: "#14110f", size: 128, franja: "#ffd43b", giro: -4 },
      { t: "INVENTÓ", color: "#ff6b6b", size: 200, giro: -3 },
    ]}
  />
);

export const MiniMit5: React.FC = () => (
  <Poster
    acento="#2b8a3e"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(200px)" }}>
        <LienzoKiwis />
      </div>
    }
    lineas={[
      { t: "¿190", color: "#14110f", size: 190, franja: "#ffd43b", giro: -4 },
      { t: "O 185?", color: "#ff6b6b", size: 190, giro: -3 },
    ]}
  />
);

export const MiniMit6: React.FC = () => (
  <Poster
    acento="#c2552d"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0, transform: "translateY(230px)" }}>
        <LienzoSesgo />
      </div>
    }
    lineas={[
      { t: "¿POR SER", color: "#14110f", size: 170, franja: "#ffd43b", giro: -4 },
      { t: "MUJER?", color: "#ff6b6b", size: 200, giro: -3 },
    ]}
  />
);
