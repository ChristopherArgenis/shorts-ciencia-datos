import React from "react";
import { BolilloPan, ConchaPan, Horno, PANES } from "./Panaderia";

// Escenarios 2D de Don Ernesto en coordenadas de "mundo" (más grandes que la pantalla de 1080×1920, para que la cámara
// pueda acercarse, panear y alejarse sin ver bordes). Cada escenario tiene un fondo (detrás de Don Ernesto) y, si hace falta,
// un frente (mostrador, mesa) que le tapa las piernas. Mismo estilo de caricatura: contorno grueso y colores saturados.

const TINTA = "#1d1510";
const trazo = { stroke: TINTA, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Lienzo del mundo: de x −600 a 1680 y de y −400 a 3000. */
export const Mundo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={2280} height={3400} viewBox="-600 -400 2280 3400" style={{ position: "absolute", left: -600, top: -400, overflow: "visible" }}>
    {children}
  </svg>
);

/** Dónde se para Don Ernesto en cada escenario (esquina superior izquierda y ancho de su dibujo). */
export const PUESTO = {
  mostrador: { x: 190, y: 832, w: 700 },
  cocina: { x: 190, y: 832, w: 700 },
  horno: { x: 470, y: 1080, w: 560 },
  calle: { x: 190, y: 832, w: 700 },
  biblioteca: { x: 190, y: 832, w: 700 },
} as const;
export type Escenario = keyof typeof PUESTO;

/** Centro de la cara de Don Ernesto en el mundo. */
export const caraDe = (p: { x: number; y: number; w: number }): [number, number] => [p.x + p.w / 2, p.y + (p.w * 350) / 600];

const Pan: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g>
    <ellipse cx={x} cy={y} rx={k % 3 ? 36 : 42} ry={22} fill={PANES[k % 4]} {...trazo} strokeWidth={5} />
    <path d={`M${x - 16} ${y - 6} Q${x} ${y - 20} ${x + 16} ${y - 6}`} fill="none" stroke="#fff3d6" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/* ================= Mostrador ================= */

export const FondoMostrador: React.FC = () => (
  <Mundo>
    <defs>
      <radialGradient id="mo-pared" cx="50%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#ffb347" />
        <stop offset="100%" stopColor="#c94a14" />
      </radialGradient>
    </defs>
    <rect x={-600} y={-400} width={2280} height={3400} fill="url(#mo-pared)" />
    {/* repisas con pan */}
    {[560, 780].map((y) => (
      <g key={y}>
        <rect x={-600} y={y} width={2280} height={28} fill="#8a4b20" {...trazo} />
        {Array.from({ length: 26 }).map((_, i) => (
          <Pan key={i} x={-560 + i * 90} y={y - 24} k={i + y} />
        ))}
      </g>
    ))}
    {/* letrero de precios */}
    <rect x={-40} y={880} width={300} height={200} rx={16} fill="#2b2f3a" {...trazo} />
    {["Concha .... $12", "Bolillo ... $3", "Oreja .... $14"].map((t, k) => (
      <text key={t} x={-20} y={940 + k * 52} fontFamily="Poppins" fontWeight={700} fontSize={32} fill="#ffffff">
        {t}
      </text>
    ))}
    {/* ventana con cortina */}
    <rect x={770} y={900} width={300} height={300} rx={16} fill="#74c0fc" {...trazo} />
    <path d="M920 900 L920 1200 M770 1050 L1070 1050" {...trazo} />
    <path d="M770 900 L1070 900 L1070 960 Q995 990 920 960 Q845 990 770 960 Z" fill="#e03131" {...trazo} />
    {/* horno pequeño al fondo, a la izquierda */}
    <Horno x={60} y={1500} w={300} brasa={0.5} />
    {/* azulejos bajos */}
    {Array.from({ length: 30 }).map((_, i) => (
      <rect key={i} x={-600 + i * 80} y={1500} width={78} height={1500} fill={i % 2 ? "#0f6e7a" : "#118a94"} stroke={TINTA} strokeWidth={4} />
    ))}
  </Mundo>
);

/** Mostrador delante de Don Ernesto: cubierta de madera y vitrina con conchas. */
export const FrenteMostrador: React.FC = () => (
  <Mundo>
    <rect x={-600} y={1750} width={2280} height={1410} fill="#7a3e16" {...trazo} />
    <rect x={-600} y={1730} width={2280} height={44} fill="#a0582a" {...trazo} />
    {/* vitrina */}
    <rect x={-120} y={1960} width={1320} height={260} rx={20} fill="#a5d8ff" opacity={0.55} {...trazo} />
    {Array.from({ length: 9 }).map((_, i) => (
      <ConchaPan key={i} x={-40 + i * 150} y={1960} w={130} cubierta={i % 2 ? "chocolate" : "vainilla"} />
    ))}
    <path d="M-100 1820 L-20 1820 M-100 1840 L-60 1840" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    <rect x={-600} y={2080} width={2280} height={30} fill="#5c2c0e" />
  </Mundo>
);

/* ================= Cocina ================= */

const Sarten: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <path d={`M${x} ${y - r - 70} L${x} ${y - r}`} stroke={TINTA} strokeWidth={6} />
    <rect x={x - 9} y={y - r - 70} width={18} height={70} rx={8} fill="#5c3a21" {...trazo} strokeWidth={5} />
    <circle cx={x} cy={y} r={r} fill="#495057" {...trazo} />
    <circle cx={x} cy={y} r={r * 0.75} fill="#343a40" />
    <path d={`M${x - r * 0.5} ${y - r * 0.3} Q${x - r * 0.2} ${y - r * 0.6} ${x + r * 0.2} ${y - r * 0.55}`} fill="none" stroke="#adb5bd" strokeWidth={6} strokeLinecap="round" />
  </g>
);

export const FondoCocina: React.FC = () => (
  <Mundo>
    <rect x={-600} y={-400} width={2280} height={3400} fill="#0b7285" />
    {/* azulejos blancos y verdes */}
    {Array.from({ length: 30 }).map((_, c) =>
      Array.from({ length: 24 }).map((_, r) => (
        <rect key={`${c}-${r}`} x={-600 + c * 80} y={400 + r * 80} width={78} height={78} fill={(c + r) % 2 ? "#0c8599" : "#15aabf"} stroke="#0b5563" strokeWidth={3} />
      )),
    )}
    <rect x={-600} y={-400} width={2280} height={800} fill="#f08c00" />
    <rect x={-600} y={392} width={2280} height={20} fill="#8a4b20" {...trazo} />
    {/* sartenes colgadas */}
    {[-60, 120, 300, 820, 1000].map((x, k) => (
      <Sarten key={x} x={x} y={620 + (k % 2) * 30} r={60 + (k % 3) * 12} />
    ))}
    {/* repisa con frascos de harina y azúcar */}
    <rect x={760} y={980} width={360} height={24} fill="#8a4b20" {...trazo} />
    {[
      ["HARINA", "#ffffff"],
      ["AZÚCAR", "#ffe066"],
      ["SAL", "#ffc9c9"],
    ].map(([t, c], k) => (
      <g key={t} transform={`translate(${800 + k * 110} 860)`}>
        <rect x={0} y={0} width={90} height={120} rx={18} fill={c} {...trazo} />
        <rect x={-4} y={-18} width={98} height={26} rx={8} fill="#c98a4b" {...trazo} />
        <text x={45} y={70} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={17} fill={TINTA}>
          {t}
        </text>
      </g>
    ))}
    {/* reloj de pared */}
    <circle cx={-20} cy={980} r={90} fill="#ffffff" {...trazo} />
    <path d="M-20 980 L-20 920 M-20 980 L20 1000" {...trazo} strokeWidth={8} />
  </Mundo>
);

/** Mesa de trabajo delante de Don Ernesto: harina, tazón, huevos y rodillo. */
export const FrenteCocina: React.FC = () => (
  <Mundo>
    <rect x={-600} y={1750} width={2280} height={1400} fill="#8a4b20" {...trazo} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${-600 + i * 200} 1790 L${-600 + i * 200} 3000`} stroke="#6b3a17" strokeWidth={6} />
    ))}
    <rect x={-600} y={1720} width={2280} height={48} fill="#c98a4b" {...trazo} />
    {/* harina */}
    <path d="M-40 1730 Q60 1640 160 1730 Z" fill="#ffffff" {...trazo} />
    <circle cx={200} cy={1726} r={8} fill="#ffffff" />
    {/* tazón */}
    <path d="M640 1650 L900 1650 Q890 1740 770 1742 Q650 1740 640 1650 Z" fill="#e03131" {...trazo} />
    <ellipse cx={770} cy={1650} rx={130} ry={22} fill="#f2d3a0" {...trazo} />
    {/* huevos */}
    {[960, 1010].map((x) => (
      <ellipse key={x} cx={x} cy={1702} rx={24} ry={30} fill="#fff4e6" {...trazo} strokeWidth={5} />
    ))}
    {/* rodillo */}
    <rect x={240} y={1690} width={300} height={36} rx={18} fill="#c98a4b" {...trazo} />
  </Mundo>
);

/* ================= Horno ================= */

export const FondoHorno: React.FC<{ tostado: number; humo: number; t: number; brasa?: number; pan?: "concha" | "bolillos" }> = ({ tostado, humo, t, brasa = 1, pan = "concha" }) => (
  <Mundo>
    <rect x={-600} y={-400} width={2280} height={3400} fill="#5c2214" />
    {Array.from({ length: 40 }).map((_, r) =>
      Array.from({ length: 16 }).map((_, c) => (
        <rect key={`${r}-${c}`} x={-600 + c * 150 + (r % 2 ? 75 : 0)} y={-400 + r * 60} width={146} height={56} rx={5} fill={(r + c) % 3 ? "#7d2f1c" : "#6b2716"} />
      )),
    )}
    <Horno x={330} y={1250} w={640} brasa={brasa} humo={humo} t={t}>
      {pan === "concha" ? (
        <ConchaPan x={0} y={-80} w={230} tostado={tostado} />
      ) : (
        [-110, 0, 110].map((dx, k) => <BolilloPan key={dx} x={dx} y={-62 - (k % 2) * 10} w={120} tostado={tostado} />)
      )}
    </Horno>
    {/* pala de panadero recargada */}
    <g transform="rotate(12 -120 1200)">
      <rect x={-140} y={600} width={26} height={600} rx={10} fill="#c98a4b" {...trazo} />
      <path d="M-200 1180 L-50 1180 L-70 1300 L-180 1300 Z" fill="#c98a4b" {...trazo} />
    </g>
    {/* piso */}
    <rect x={-600} y={1250} width={2280} height={1800} fill="#3b1d0b" />
    {Array.from({ length: 16 }).map((_, i) => (
      <path key={i} d={`M${-600 + i * 160} 1250 L${-900 + i * 200} 3000`} stroke="#2b1408" strokeWidth={5} />
    ))}
  </Mundo>
);

/* ================= Calle ================= */

const PAPEL = ["#e03131", "#f59f00", "#2f9e44", "#1c7ed6", "#ae3ec9", "#ff6b6b"];

export const FondoCalle: React.FC<{ t: number }> = ({ t }) => (
  <Mundo>
    <rect x={-600} y={-400} width={2280} height={3400} fill="#4dabf7" />
    <circle cx={1200} cy={0} r={150} fill="#ffd43b" stroke="#f59f00" strokeWidth={10} />
    {/* fachada */}
    <rect x={-600} y={420} width={2280} height={1400} fill="#c2552d" {...trazo} />
    {Array.from({ length: 20 }).map((_, r) =>
      Array.from({ length: 16 }).map((_, c) => (
        <rect key={`${r}-${c}`} x={-600 + c * 150 + (r % 2 ? 75 : 0)} y={420 + r * 70} width={140} height={60} rx={6} fill={(r * 3 + c) % 4 ? "#cf6237" : "#b84a24"} opacity={0.55} />
      )),
    )}
    {/* letrero */}
    <rect x={40} y={480} width={1000} height={170} rx={24} fill="#fff3bf" {...trazo} strokeWidth={8} />
    <text x={540} y={590} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={84} fill="#c92a2a">
      PANADERÍA
    </text>
    {/* toldo a rayas */}
    <g>
      {Array.from({ length: 30 }).map((_, i) => (
        <path key={i} d={`M${-600 + i * 80} 700 L${-520 + i * 80} 700 L${-520 + i * 80} 830 Q${-560 + i * 80} 870 ${-600 + i * 80} 830 Z`} fill={i % 2 ? "#ffffff" : "#e03131"} stroke={TINTA} strokeWidth={4} />
      ))}
      <rect x={-600} y={680} width={2280} height={28} fill="#c92a2a" {...trazo} />
    </g>
    {/* puerta */}
    <rect x={360} y={900} width={360} height={950} rx={20} fill="#5c3a21" {...trazo} />
    <rect x={400} y={940} width={280} height={360} rx={12} fill="#ffe8a3" {...trazo} />
    {/* aparadores con pan */}
    {[-280, 820].map((x) => (
      <g key={x}>
        <rect x={x} y={940} width={420} height={420} rx={18} fill="#ffe8a3" {...trazo} />
        <rect x={x + 20} y={1180} width={380} height={20} fill="#8a4b20" />
        {[0, 1, 2].map((k) => (
          <ConchaPan key={k} x={x + 90 + k * 120} y={1150} w={110} cubierta={k % 2 ? "chocolate" : "vainilla"} />
        ))}
      </g>
    ))}
    {/* papel picado que ondea */}
    <path d="M-600 330 Q540 420 1680 330" fill="none" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: 22 }).map((_, i) => {
      const x = -560 + i * 105;
      const y = 330 + 90 * (1 - Math.pow((x - 540) / 1140, 2)) - 2;
      const g = Math.sin(t * 3 + i) * 6;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${g})`}>
          <path d="M-40 0 L40 0 L40 90 L28 100 L14 90 L0 100 L-14 90 L-28 100 L-40 90 Z" fill={PAPEL[i % PAPEL.length]} stroke={TINTA} strokeWidth={3} />
          <circle cx={0} cy={40} r={12} fill="rgba(255,255,255,0.55)" />
        </g>
      );
    })}
    {/* banqueta */}
    <rect x={-600} y={1820} width={2280} height={1200} fill="#868e96" />
    {Array.from({ length: 16 }).map((_, i) => (
      <path key={i} d={`M${-600 + i * 160} 1820 L${-600 + i * 160} 3000`} stroke="#6c757d" strokeWidth={5} />
    ))}
  </Mundo>
);

/* ================= Biblioteca ================= */

const LOMOS = ["#c92a2a", "#1971c2", "#2b8a3e", "#e67700", "#5f3dc4", "#0b7285", "#a61e4d", "#5c3a21"];

export const FondoBiblioteca: React.FC<{ t: number }> = ({ t }) => (
  <Mundo>
    <rect x={-600} y={-400} width={2280} height={3400} fill="#3b2a6b" />
    {/* libreros a todo lo ancho */}
    {[-600, 160, 920].map((x0) => (
      <g key={x0}>
        <rect x={x0} y={-200} width={740} height={2000} fill="#6b3a17" {...trazo} />
        {Array.from({ length: 8 }).map((_, r) => {
          const y = -150 + r * 240;
          return (
            <g key={r}>
              {Array.from({ length: 16 }).map((_, k) => {
                const w = 30 + ((k * 7 + r * 3) % 4) * 6;
                const h = 150 + ((k * 5 + r) % 3) * 22;
                const x = x0 + 20 + k * 44;
                const inclinado = (k + r) % 9 === 4;
                return (
                  <g key={k} transform={inclinado ? `rotate(12 ${x} ${y + 200})` : undefined}>
                    <rect x={x} y={y + 200 - h} width={w} height={h} rx={4} fill={LOMOS[(k + r * 3) % LOMOS.length]} stroke={TINTA} strokeWidth={4} />
                    <rect x={x + 5} y={y + 200 - h + 24} width={w - 10} height={10} fill="#ffd43b" opacity={0.85} />
                  </g>
                );
              })}
              <rect x={x0} y={y + 200} width={740} height={30} fill="#8a4b20" {...trazo} />
            </g>
          );
        })}
      </g>
    ))}
    {/* escalera recargada */}
    <g transform="rotate(-10 1000 1700)">
      <rect x={940} y={300} width={22} height={1450} fill="#c98a4b" {...trazo} />
      <rect x={1100} y={300} width={22} height={1450} fill="#c98a4b" {...trazo} />
      {Array.from({ length: 10 }).map((_, k) => (
        <rect key={k} x={950} y={400 + k * 135} width={160} height={18} fill="#c98a4b" {...trazo} />
      ))}
    </g>
    {/* lámpara colgante que se mece */}
    <g transform={`rotate(${Math.sin(t * 1.5) * 3} 540 -400)`}>
      <path d="M540 -400 L540 380" stroke={TINTA} strokeWidth={6} />
      <path d="M440 470 L640 470 L590 380 L490 380 Z" fill="#2f9e44" {...trazo} />
      <ellipse cx={540} cy={478} rx={60} ry={16} fill="#fff3bf" />
    </g>
    <rect x={-600} y={1800} width={2280} height={1200} fill="#5c2c0e" />
  </Mundo>
);

/** Mesa de lectura delante de Don Ernesto con libros apilados y una lupa. */
export const FrenteBiblioteca: React.FC = () => (
  <Mundo>
    <rect x={-600} y={1750} width={2280} height={1400} fill="#7a3e16" {...trazo} />
    <rect x={-600} y={1730} width={2280} height={44} fill="#a0582a" {...trazo} />
    {[0, 1, 2, 3].map((k) => (
      <rect key={k} x={-60 + k * 14} y={1690 - k * 44} width={250 - k * 20} height={44} rx={6} fill={LOMOS[k + 2]} {...trazo} />
    ))}
    <g transform="rotate(-25 840 1690)">
      <circle cx={840} cy={1660} r={60} fill="#a5d8ff" opacity={0.7} {...trazo} strokeWidth={10} />
      <rect x={828} y={1720} width={24} height={110} rx={10} fill="#5c3a21" {...trazo} />
    </g>
  </Mundo>
);
