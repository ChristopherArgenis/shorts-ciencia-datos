import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../kit/theme";

// Miniatura estilo póster: escena 3D con contorno de fondo + rayos de sol, trama de puntos (halftone), grano de papel,
// viñeta, marco crema y título con borde grueso y sombra dura. Máximo 3 palabras (regla de CLAUDE.md).

export type LineaPoster = {
  t: string;
  color: string;
  size: number;
  franja?: string;
  giro?: number;
};

const Titulo: React.FC<{ l: LineaPoster }> = ({ l }) => {
  const texto = (
    <span
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: l.size,
        lineHeight: 0.95,
        color: l.color,
        WebkitTextStroke: l.franja
          ? "0px"
          : `${Math.round(l.size / 11)}px #14110f`,
        paintOrder: "stroke fill",
        textShadow: l.franja
          ? "none"
          : `${Math.round(l.size / 14)}px ${Math.round(l.size / 14)}px 0 #14110f`,
        letterSpacing: 2,
        whiteSpace: "nowrap",
      }}
    >
      {l.t}
    </span>
  );
  return (
    <div
      style={{
        rotate: `${l.giro ?? -4}deg`,
        display: "flex",
        justifyContent: "center",
      }}
    >
      {l.franja ? (
        <div
          style={{
            background: l.franja,
            border: "8px solid #14110f",
            boxShadow: "14px 14px 0 #14110f",
            padding: "4px 36px 14px",
            borderRadius: 18,
          }}
        >
          {texto}
        </div>
      ) : (
        texto
      )}
    </div>
  );
};

export const Poster: React.FC<{
  fondo: React.ReactNode;
  lineas: LineaPoster[];
  acento: string;
  arriba?: number;
}> = ({ fondo, lineas, acento, arriba = 210 }) => (
  <AbsoluteFill style={{ backgroundColor: "#14110f" }}>
    {fondo}
    {/* rayos de sol detrás del título */}
    <AbsoluteFill
      style={{
        background: `repeating-conic-gradient(from 0deg at 50% 26%, ${acento}55 0deg 7deg, transparent 7deg 15deg)`,
        WebkitMaskImage:
          "radial-gradient(circle at 50% 26%, black 0%, black 30%, transparent 62%)",
        maskImage:
          "radial-gradient(circle at 50% 26%, black 0%, black 30%, transparent 62%)",
        mixBlendMode: "screen",
      }}
    />
    {/* viñeta y oscurecido arriba para el título */}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(#14110fcc 0%, #14110f55 30%, transparent 48%), radial-gradient(ellipse at 50% 55%, transparent 45%, #14110fcc 100%)",
      }}
    />
    {/* trama de puntos de imprenta abajo */}
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(circle, #14110f 1.6px, transparent 2.2px)",
        backgroundSize: "13px 13px",
        opacity: 0.35,
        WebkitMaskImage: "linear-gradient(transparent 62%, black 100%)",
        maskImage: "linear-gradient(transparent 62%, black 100%)",
      }}
    />
    {/* grano de papel */}
    <svg
      width="1080"
      height="1920"
      style={{
        position: "absolute",
        inset: 0,
        opacity: 0.16,
        mixBlendMode: "overlay",
      }}
    >
      <filter id="grano">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grano)" />
    </svg>
    {/* título */}
    <AbsoluteFill style={{ alignItems: "center", paddingTop: arriba, gap: 26 }}>
      {lineas.map((l, i) => (
        <Titulo key={i} l={l} />
      ))}
    </AbsoluteFill>
    {/* marco crema con filete oscuro */}
    <AbsoluteFill
      style={{
        border: "26px solid #f4ecd8",
        boxShadow: "inset 0 0 0 8px #14110f",
      }}
    />
  </AbsoluteFill>
);
