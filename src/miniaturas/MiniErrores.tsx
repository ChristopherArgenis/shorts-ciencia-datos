import React from "react";
import { Img, staticFile } from "remotion";
import { Poster } from "./Poster";
import { Espacio } from "../shorts/errores/Marte";
import { Tablero } from "../shorts/errores/Excel";
import { Cielo3D } from "../shorts/errores/Avion";
import { SalaServidores } from "../shorts/errores/Knight";
import { Pais, selRico } from "../shorts/errores/Encuesta";
import { PlazaCine } from "../shorts/errores/EncuestaCine";
import { LaboratorioGenes, ZONAS_GENES } from "../shorts/errores/Genes";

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

/** #4 · Knight Capital (2012): tres versiones para elegir; `MiniErr4` es la elegida (la que usa subir.py). */
export const MiniErr4v1: React.FC = () => (
  <Poster
    acento="#fa5252"
    fondo={
      <SalaServidores
        cam={{ pos: [0.4, 0.7, 3.5], mira: [-0.02, 0.58, 0], fov: 44 }}
        e={{ nuevos: 7, alerta: true, parpadeo: 1 }}
      />
    }
    lineas={[
      { t: "1 SERVIDOR", color: "#14110f", size: 150, franja: "#fa5252", giro: -5 },
      { t: "OLVIDADO", color: "#ffd43b", size: 170, giro: -3 },
    ]}
  />
);

export const MiniErr4v2: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={
      <SalaServidores
        cam={{ pos: [1.0, 1.6, 6.2], mira: [0.15, 1.0, 0], fov: 42 }}
        e={{ nuevos: 7, alerta: true, parpadeo: 1, ordenes: 1.0, ordenesFuera: true }}
      />
    }
    lineas={[{ t: "¿Y EL 8?", color: "#14110f", size: 220, franja: "#ffd43b", giro: -5 }]}
  />
);

export const MiniErr4v3: React.FC = () => (
  <Poster
    acento="#ff922b"
    fondo={
      <SalaServidores
        cam={{ pos: [1.1, 0.15, 3.0], mira: [0.1, 1.1, 0], fov: 50 }}
        e={{ nuevos: 7, alerta: true, parpadeo: 1, ordenes: 0.9, ordenesFuera: true }}
      />
    }
    lineas={[
      { t: "CÓDIGO", color: "#14110f", size: 200, franja: "#ff922b", giro: -5 },
      { t: "VIEJO", color: "#ff6b6b", size: 220, giro: -3 },
    ]}
  />
);

export const MiniErr4 = MiniErr4v3;

/** #5 · La encuesta de 2.4 millones que solo preguntó al barrio con dinero (Literary Digest, 1936). */
export const MiniErr5v1: React.FC = () => (
  <Poster
    acento="#f59f00"
    fondo={<Pais cam={{ pos: [1.6, 9.5, 7.2], mira: [0.1, 0.6, -0.4], fov: 46 }} sel={(p) => selRico(p)} />}
    lineas={[
      { t: "PREGUNTARON", color: "#14110f", size: 118, franja: "#f59f00", giro: -5 },
      { t: "MAL", color: "#ff6b6b", size: 260, giro: -3 },
    ]}
  />
);

/** #5 versión de cine (skill «threejs-cinematic-scenes»): la plaza al atardecer, el barrio rico tras el cordón. */
export const MiniErr5: React.FC = () => (
  <Poster
    acento="#f59f00"
    fondo={
      <PlazaCine
        cam={{ pos: [1.6, 9.5, 7.2], mira: [0.1, 0.6, -0.4], fov: 46 }}
        sel={(p) => selRico(p)}
        lente={{ dof: { k: 420, max: 12, bordes: 6 }, exposicion: 1.1, bloom: 0.14, umbral: 1.0, grano: 0.03 }}
      />
    }
    lineas={[
      { t: "PREGUNTARON", color: "#14110f", size: 118, franja: "#f59f00", giro: -5 },
      { t: "MAL", color: "#ff6b6b", size: 260, giro: -3 },
    ]}
  />
);

/** #6 · El Patriot cuyo reloj se atrasó 0.34 s (fondo: fotograma de Blender hecho con la skill de Cinematic City). */
export const MiniErr6: React.FC = () => (
  <Poster
    acento="#f59f00"
    fondo={
      <Img
        src={staticFile("cine/err6/plano1.jpg")}
        style={{ width: 1080, height: 1920, objectFit: "cover", transform: "scale(1.12)", transformOrigin: "560px 1000px" }}
      />
    }
    lineas={[
      { t: "RELOJ", color: "#14110f", size: 190, franja: "#f59f00", giro: -5 },
      { t: "ATRASADO", color: "#ff6b6b", size: 150, giro: -3 },
    ]}
  />
);

/** #7 · Los genes que Excel convertía en fechas (fondo: la hoja de cálculo de fichas ya volteadas, con look de cine). */
export const MiniErr7: React.FC = () => (
  <Poster
    acento="#e03131"
    fondo={
      <LaboratorioGenes
        cam={{ pos: [ZONAS_GENES.hoja + 0.06, 0.6, 0.5], mira: [ZONAS_GENES.hoja - 0.005, 0, -0.07], fov: 38 }}
        zona={ZONAS_GENES.hoja}
        e={{ adnT: 0, s: 0, hoja: 9 }}
        lente={{ dof: { k: 60, max: 9, bordes: 6 }, exposicion: 1.45, bloom: 0.2, umbral: 1.05, grano: 0.03 }}
      />
    }
    lineas={[
      { t: "¿GEN", color: "#14110f", size: 200, franja: "#f59f00", giro: -5 },
      { t: "O FECHA?", color: "#ff6b6b", size: 170, giro: -3 },
    ]}
  />
);

/** #8 · El Ariane 5 que explotó por un número que no cupo (fondo: la toma de Blender de la explosión). */
export const MiniErr8: React.FC = () => (
  <Poster
    acento="#f59f00"
    fondo={
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#5aa6db, #7bbce4)" }}>
        <Img
          src={staticFile("cine/err8/plano1.jpg")}
          style={{ width: 1080, height: 1920, transform: "translateY(520px) scale(1.6)", transformOrigin: "525px 545px" }}
        />
      </div>
    }
    lineas={[
      { t: "NO", color: "#14110f", size: 230, franja: "#f59f00", giro: -5 },
      { t: "CUPO", color: "#ff6b6b", size: 210, giro: -3 },
    ]}
  />
);

/** #9 · Pepsi y el 349 impreso en 800,000 tapitas (fondo: la toma de Blender de las tapitas en el mostrador). */
export const MiniErr9: React.FC = () => (
  <Poster
    acento="#1c3faa"
    fondo={
      <Img
        src={staticFile("cine/err9/plano1.jpg")}
        style={{ width: 1080, height: 1920, transform: "translateY(-150px) scale(1.4)", transformOrigin: "470px 1500px" }}
      />
    }
    lineas={[
      { t: "349", color: "#14110f", size: 260, franja: "#f59f00", giro: -5 },
      { t: "¿TÚ GANASTE?", color: "#ff6b6b", size: 130, giro: -3 },
    ]}
  />
);

export const MiniErr10: React.FC = () => (
  <Poster
    acento="#c92a2a"
    fondo={
      <Img
        src={staticFile("cine/err10/plano1.jpg")}
        style={{ width: 1080, height: 1920, transform: "scale(1.45)", transformOrigin: "540px 1080px" }}
      />
    }
    lineas={[
      { t: "12 ≠ 11", color: "#14110f", size: 220, franja: "#f59f00", giro: -5 },
      { t: "¡SE HUNDE!", color: "#ff6b6b", size: 140, giro: -3 },
    ]}
  />
);
