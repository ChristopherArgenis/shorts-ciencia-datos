import React from "react";
import { Poster } from "./Poster";
import { Espacio } from "../shorts/errores/Marte";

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
