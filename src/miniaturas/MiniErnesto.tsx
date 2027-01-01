import React from "react";
import { Poster } from "./Poster";
import { DonErnesto } from "../kit/personajes/DonErnesto";
import { Panaderia, Horno, ConchaPan } from "../kit/personajes/Panaderia";
import { FondoBiblioteca, FondoHorno, FondoMostrador, FrenteBiblioteca, FrenteMostrador } from "../kit/personajes/Escenarios";
import { Beto } from "../kit/personajes/Beto";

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

export const MiniErn2: React.FC = () => (
  <Poster
    acento="#5f3dc4"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0 }}>
        <FondoBiblioteca t={0} />
        <div style={{ position: "absolute", left: 190, top: 800 }}>
          <DonErnesto gesto="duda" pose="libro" boca={0.2} ancho={700} cabeza={-6} mirada={[0.4, 0.2]} t={0.3} />
        </div>
        <FrenteBiblioteca />
        {/* tache rojo enorme sobre el libro inventado */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1600) rotate(-8) scale(0.85)">
            <path d="M-110 -110 L110 110 M110 -110 L-110 110" stroke="#14110f" strokeWidth={62} strokeLinecap="round" />
            <path d="M-110 -110 L110 110 M110 -110 L-110 110" stroke="#e03131" strokeWidth={40} strokeLinecap="round" />
          </g>
        </svg>
      </div>
    }
    lineas={[{ t: "¿TE MINTIÓ?", color: "#14110f", size: 140, franja: "#ffd43b", giro: -4 }]}
  />
);

export const MiniErn3: React.FC = () => (
  <Poster
    acento="#e8590c"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(-40px, -60px)" }}>
          <FondoHorno pan="bolillos" tostado={0} humo={0} t={0.3} brasa={1} />
          <div style={{ position: "absolute", left: 430, top: 940 }}>
            <DonErnesto gesto="feliz" pose="jarras" boca={0.15} ancho={640} cabeza={-8} inclina={-5} parpado={0.85} mirada={[-0.8, -0.2]} t={0.3} />
          </div>
        </div>
        {/* líneas de aroma que salen del horno hacia la nariz */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${300 + k * 10} ${1090 + k * 34} C${400 + k * 10} ${1030 + k * 34} ${490} ${1170 + k * 30} ${560} ${1210 + k * 24} S${640} ${1280 + k * 12} ${670} ${1290 + k * 6}`} fill="none" stroke="#fff3bf" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
          ))}
        </svg>
      </div>
    }
    lineas={[
      { t: "IA vs.", color: "#14110f", size: 130, franja: "#ffd43b", giro: -4 },
      { t: "NARIZ", color: "#ff922b", size: 220, giro: -3 },
    ]}
  />
);

/** #4: Don Ernesto desconfiado con el teléfono; a un lado, la "llamada" de Beto con media cara de robot. */
export const MiniErn4: React.FC = () => (
  <Poster
    acento="#364fc7"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(-120px, -40px)" }}>
          <FondoMostrador />
          <div style={{ position: "absolute", left: 250, top: 860 }}>
            <DonErnesto gesto="duda" pose="telefono" ancho={660} mirada={[0.8, -0.1]} cabeza={-6} t={0.3} />
          </div>
          <FrenteMostrador />
        </div>
        {/* globo de la llamada: Beto… ¿o una máquina? */}
        <div style={{ position: "absolute", left: 580, top: 640, width: 440, height: 440, borderRadius: "50%", background: "#1b2a4a", border: "10px solid #1d1510", overflow: "hidden", boxShadow: "12px 12px 0 #1d1510" }}>
          <div style={{ position: "absolute", left: -10, top: -10 }}>
            <Beto gesto="sorprendido" ancho={460} t={0.2} />
          </div>
          {/* mitad robot */}
          <div style={{ position: "absolute", left: 220, top: 0, width: 220, height: 440, background: "repeating-linear-gradient(0deg, #adb5bd 0 18px, #868e96 18px 22px)", borderLeft: "8px solid #1d1510" }}>
            <div style={{ position: "absolute", left: 50, top: 180, width: 60, height: 60, borderRadius: "50%", background: "#ff6b6b", border: "6px solid #1d1510", boxShadow: "0 0 30px #ff6b6b" }} />
          </div>
        </div>
      </div>
    }
    lineas={[{ t: "¿ES ÉL?", color: "#14110f", size: 210, franja: "#ffd43b", giro: -4 }]}
  />
);

/** #5: Don Ernesto con el celular y el cuaderno de la receta con candado. */
export const MiniErn5: React.FC = () => (
  <Poster
    acento="#c2255c"
    arriba={230}
    fondo={
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(-40px, -40px)" }}>
          <FondoMostrador />
          <div style={{ position: "absolute", left: 200, top: 860 }}>
            <DonErnesto gesto="duda" pose="celular" ancho={660} mirada={[0, 0.8]} cabeza={6} t={0.3} />
          </div>
          <FrenteMostrador />
        </div>
        {/* cuaderno de la receta secreta con candado */}
        <div style={{ position: "absolute", left: 40, top: 1180, width: 240, height: 300, background: "#c92a2a", border: "9px solid #1d1510", borderRadius: 16, transform: "rotate(-10deg)", boxShadow: "10px 10px 0 #1d1510", fontFamily: "Poppins", fontWeight: 900, fontSize: 40, color: "#fff3bf", textAlign: "center", paddingTop: 40, lineHeight: 1.1 }}>
          RECETA
          <br />
          SECRETA
          <div style={{ fontSize: 110, marginTop: 10 }}>🔒</div>
        </div>
      </div>
    }
    lineas={[
      { t: "¿SE LO", color: "#14110f", size: 190, franja: "#ffd43b", giro: -4 },
      { t: "DIGO?", color: "#ff6b6b", size: 210, giro: -3 },
    ]}
  />
);
