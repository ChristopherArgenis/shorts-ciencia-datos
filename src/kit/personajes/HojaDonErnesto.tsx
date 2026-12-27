import React from "react";
import { AbsoluteFill } from "remotion";
import { DonErnesto, type Gesto, type Pose } from "./DonErnesto";

// Hoja de personaje de Don Ernesto (para aprobar el diseño): cuatro gestos y poses sobre su panadería.
const POSES: { gesto: Gesto; pose: Pose; titulo: string; mirada: [number, number]; boca: number }[] = [
  { gesto: "feliz", pose: "saluda", titulo: "¡Buenas, buenas!", mirada: [0, 0], boca: 0.6 },
  { gesto: "curioso", pose: "celular", titulo: "¿Y esto cómo se usa?", mirada: [0.2, 0.7], boca: 0.2 },
  { gesto: "sorprendido", pose: "abiertos", titulo: "¡¿Cómo que no sabe?!", mirada: [0, 0], boca: 0.8 },
  { gesto: "risa", pose: "rodillo", titulo: "50 años de pan", mirada: [0, 0], boca: 0.7 },
];

const Pan: React.FC<{ x: number; y: number; c: string; w?: number }> = ({ x, y, c, w = 70 }) => (
  <g>
    <ellipse cx={x} cy={y} rx={w / 2} ry={w / 3.2} fill={c} stroke="#1d1510" strokeWidth={5} />
    <path d={`M${x - w / 4} ${y - 4} Q${x} ${y - w / 4} ${x + w / 4} ${y - 4}`} fill="none" stroke="#fff3d6" strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const HojaDonErnesto: React.FC = () => (
  <AbsoluteFill style={{ background: "#f08c2a" }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="luz" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffd27a" />
          <stop offset="100%" stopColor="#d9631c" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#luz)" />
      {/* azulejos de la pared y repisas con pan */}
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={i * 80} y={860} width={78} height={220} fill={i % 2 ? "#0f6e7a" : "#118a94"} stroke="#1d1510" strokeWidth={4} />
      ))}
      {[260, 520].map((y) => (
        <g key={y}>
          <rect x={0} y={y} width={1920} height={26} fill="#8a4b20" stroke="#1d1510" strokeWidth={5} />
          {Array.from({ length: 22 }).map((_, i) => (
            <Pan key={i} x={50 + i * 88} y={y - 22} c={["#c9772f", "#e0a050", "#b5602a", "#f0c070"][i % 4]} w={i % 3 ? 70 : 84} />
          ))}
        </g>
      ))}
    </svg>
    {POSES.map((p, i) => (
      <div key={i} style={{ position: "absolute", left: 40 + i * 470, top: 70, width: 430, textAlign: "center" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 110,
            background: "#ffffff",
            border: "6px solid #1d1510",
            borderRadius: 26,
            padding: "10px 22px",
            fontFamily: "Poppins",
            fontWeight: 900,
            fontSize: 38,
            color: "#1d1510",
            boxShadow: "8px 8px 0 #1d1510",
          }}
        >
          {p.titulo}
        </div>
        <div style={{ position: "absolute", top: 170, left: 0 }}>
          <DonErnesto gesto={p.gesto} pose={p.pose} mirada={p.mirada} boca={p.boca} t={0.18} ancho={430} />
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

/** Hoja de gestos y poses (revisión de expresiones). */
export const HojaGestos: React.FC = () => {
  const gestos: [Gesto, Pose][] = [
    ["enojado", "cabeza"],
    ["duda", "pensando"],
    ["orgulloso", "jarras"],
    ["asustado", "cabeza"],
    ["preocupado", "celular"],
    ["curioso", "senala"],
    ["risa", "charola"],
    ["sorprendido", "abiertos"],
  ];
  return (
    <AbsoluteFill style={{ background: "#e8590c" }}>
      {gestos.map(([g, p], k) => (
        <div key={k} style={{ position: "absolute", left: (k % 4) * 480 + 20, top: Math.floor(k / 4) * 540 + 20 }}>
          <DonErnesto gesto={g} pose={p} boca={0.5} t={0.3} ancho={340} />
          <div style={{ position: "absolute", top: 0, left: 0, fontFamily: "Poppins", fontWeight: 800, fontSize: 30, color: "#fff" }}>
            {g} · {p}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
