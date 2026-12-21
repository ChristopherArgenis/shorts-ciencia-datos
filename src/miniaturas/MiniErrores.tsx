import React from "react";
import { Poster } from "./Poster";
import { Espacio } from "../shorts/errores/Marte";
import { Tablero } from "../shorts/errores/Excel";
import { Cielo3D } from "../shorts/errores/Avion";
import { SalaServidores } from "../shorts/errores/Knight";

// Miniaturas póster de la serie "Errores con datos que costaron carísimo".

/** #1 · La nave de Marte que se perdió por mezclar libras con newtons. */
export const MiniErr1: React.FC = () => (
  <Poster
    acento="#ff922b"
    fondo={
      <Espacio
        cam={{ pos: [0.45, 1.05, 3.7], mira: [0.2, 0.15, 0.6], fov: 55 }}
        t={3.75}
      />
    }
    lineas={[
      {
        t: "¿LIBRAS",
        color: "#14110f",
        size: 190,
        franja: "#ff922b",
        giro: -5,
      },
      { t: "O NEWTONS?", color: "#4dabf7", size: 128, giro: -3 },
    ]}
  />
);

/** #2 · El Excel viejo que dejó fuera 15,841 casos de COVID. */
export const MiniErr2: React.FC = () => (
  <Poster
    acento="#40c057"
    fondo={
      <Tablero
        cam={{ pos: [0.95, 2.0, 3.9], mira: [0.15, 1.05, 0.2], fov: 50 }}
        t={6.2}
      />
    }
    lineas={[
      {
        t: "FILA",
        color: "#14110f",
        size: 190,
        franja: "#40c057",
        giro: -5,
      },
      { t: "65,536", color: "#ff6b6b", size: 210, giro: -3 },
    ]}
  />
);

/** #3 · El avión que se quedó sin combustible por kilos y libras (Air Canada 143, 1983). */
export const MiniErr3: React.FC = () => (
  <Poster
    acento="#ff922b"
    fondo={<Cielo3D cam={{ pos: [6.2, 4.6, 3.1], mira: [0.1, -0.35, -0.2], fov: 46 }} t={1.5} />}
    lineas={[
      {
        t: "22,300",
        color: "#14110f",
        size: 210,
        franja: "#ff922b",
        giro: -5,
      },
      { t: "¿QUÉ?", color: "#ffd43b", size: 200, giro: -3 },
    ]}
  />
);

/** #4 · Knight Capital: el servidor olvidado que perdió más de 460 millones de dólares en 45 minutos (2012). */
export const MiniErr4: React.FC = () => (
  <Poster
    acento="#fa5252"
    fondo={
      <SalaServidores
        cam={{ pos: [1.0, 1.15, 4.8], mira: [0.15, 0.62, 0], fov: 46 }}
        e={{ nuevos: 7, alerta: true, parpadeo: 1, ordenes: 0.75 }}
      />
    }
    lineas={[
      { t: "1 SERVIDOR", color: "#14110f", size: 150, franja: "#fa5252", giro: -5 },
      { t: "OLVIDADO", color: "#ffd43b", size: 170, giro: -3 },
    ]}
  />
);
