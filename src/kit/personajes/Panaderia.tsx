import React from "react";

// Escenografía 2D de la panadería de Don Ernesto, con el mismo estilo de caricatura (contorno grueso, colores saturados):
// pared con azulejos, repisas con pan, horno de ladrillo, mostrador; y utilería: concha (de pan), concha de mar, charola.

const TINTA = "#1d1510";
const trazo = { stroke: TINTA, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PANES = ["#c9772f", "#e0a050", "#b5602a", "#f0c070"];

/** Concha de pan vista de frente: bollo con la costra de azúcar en forma de concha. `tostado` 0 = dorada, 1 = carbón. */
export const ConchaPan: React.FC<{ x: number; y: number; w?: number; tostado?: number; cubierta?: "vainilla" | "chocolate" }> = ({
  x,
  y,
  w = 120,
  tostado = 0,
  cubierta = "vainilla",
}) => {
  const mezcla = (a: [number, number, number], b: [number, number, number]) => {
    const k = Math.max(0, Math.min(1, tostado));
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
  };
  const pan = mezcla([214, 140, 62], [38, 26, 20]);
  const top = cubierta === "vainilla" ? mezcla([250, 236, 200], [52, 40, 32]) : mezcla([110, 62, 34], [30, 22, 18]);
  const h = w * 0.62;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={h * 0.18} rx={w / 2} ry={h * 0.42} fill={pan} {...trazo} />
      <path d={`M${-w * 0.47} ${h * 0.05} C${-w * 0.45} ${-h * 0.55} ${w * 0.45} ${-h * 0.55} ${w * 0.47} ${h * 0.05} C${w * 0.3} ${h * 0.2} ${-w * 0.3} ${h * 0.2} ${-w * 0.47} ${h * 0.05} Z`} fill={top} {...trazo} />
      {[-0.28, -0.1, 0.1, 0.28].map((k) => (
        <path key={k} d={`M0 ${h * 0.1} Q${w * k * 0.9} ${-h * 0.1} ${w * k * 1.4} ${-h * 0.32}`} fill="none" stroke={mezcla([200, 160, 110], [20, 14, 10])} strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  );
};

/** Bolillo visto de lado: pan alargado con la greña al centro. `tostado` 0 = dorado, 1 = carbón. */
export const BolilloPan: React.FC<{ x: number; y: number; w?: number; tostado?: number }> = ({ x, y, w = 120, tostado = 0 }) => {
  const k = Math.max(0, Math.min(1, tostado));
  const mezcla = (a: [number, number, number], b: [number, number, number]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
  const h = w * 0.42;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2} ${h * 0.2} C${-w / 2} ${-h * 0.6} ${-w * 0.2} ${-h * 0.7} 0 ${-h * 0.66} C${w * 0.2} ${-h * 0.7} ${w / 2} ${-h * 0.6} ${w / 2} ${h * 0.2} C${w / 2} ${h * 0.55} ${-w / 2} ${h * 0.55} ${-w / 2} ${h * 0.2} Z`} fill={mezcla([217, 144, 47], [38, 26, 20])} {...trazo} />
      <path d={`M${-w * 0.32} ${-h * 0.1} Q0 ${-h * 0.55} ${w * 0.32} ${-h * 0.1}`} fill="none" stroke={mezcla([246, 211, 143], [25, 18, 14])} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Concha de mar (vieira) para la respuesta equivocada. */
export const ConchaMar: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 120 }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 120})`}>
    <path d="M0 50 L-58 -10 C-50 -50 50 -50 58 -10 Z" fill="#ff8fa3" {...trazo} />
    {[-40, -20, 0, 20, 40].map((dx) => (
      <path key={dx} d={`M0 50 L${dx} -38`} stroke="#d6336c" strokeWidth={4} strokeLinecap="round" />
    ))}
    <path d="M-16 50 L-22 64 L22 64 L16 50 Z" fill="#ff8fa3" {...trazo} />
  </g>
);

/** Oreja (palmera de hojaldre): dos espirales doradas en forma de corazón. */
export const OrejaPan: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 120 }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 120})`}>
    <path d="M0 40 C-20 30 -62 10 -60 -18 C-58 -44 -24 -50 -6 -30 L0 -20 L6 -30 C24 -50 58 -44 60 -18 C62 10 20 30 0 40 Z" fill="#e0a050" {...trazo} />
    {[1, -1].map((s) => (
      <path key={s} transform={`scale(${s} 1)`} d="M-4 -16 C-14 -34 -44 -34 -46 -14 C-48 4 -24 10 -18 -6 C-14 -16 -26 -22 -30 -12" fill="none" stroke="#9c5a1f" strokeWidth={5} strokeLinecap="round" />
    ))}
    <ellipse cx={-30} cy={-24} rx={6} ry={3} fill="#fff3bf" opacity={0.8} />
    <ellipse cx={26} cy={-28} rx={5} ry={3} fill="#fff3bf" opacity={0.8} />
  </g>
);

/** Horno de ladrillo con boca de arco; `brasa` 0–1 sube el brillo; `humo` 0–1 dibuja humo negro saliendo. */
export const Horno: React.FC<{ x: number; y: number; w?: number; brasa?: number; humo?: number; t?: number; children?: React.ReactNode }> = ({
  x,
  y,
  w = 420,
  brasa = 0.6,
  humo = 0,
  t = 0,
  children,
}) => {
  const h = w * 0.86;
  const ladrillos: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 6; c++) {
      const bx = -w / 2 + c * (w / 6) + (r % 2 ? w / 12 : 0);
      if (bx > w / 2 - w / 12) continue;
      ladrillos.push(<rect key={`${r}-${c}`} x={bx + 3} y={-h + r * (h / 8) + 3} width={w / 6 - 6} height={h / 8 - 6} rx={4} fill={(r + c) % 3 ? "#b5452a" : "#9c3a22"} />);
    }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={18} fill="#7d2f1c" {...trazo} />
      {ladrillos}
      <path d={`M${-w * 0.3} 0 L${-w * 0.3} ${-h * 0.42} A${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.3} ${-h * 0.42} L${w * 0.3} 0 Z`} fill="#1b0f0a" {...trazo} />
      <ellipse cx={0} cy={-h * 0.08} rx={w * 0.24} ry={h * 0.06} fill={`rgba(255,${120 + 80 * brasa},40,${0.35 + 0.5 * brasa})`} />
      {children}
      {humo > 0
        ? [0, 1, 2, 3, 4].map((k) => {
            const f = (t * 0.9 + k / 5) % 1;
            const r = (30 + 50 * f) * humo;
            return <circle key={k} cx={Math.sin(k * 2.1 + t * 2) * 30 * f} cy={-h * 0.55 - f * h * 0.9} r={r} fill="#2b2b2b" opacity={(1 - f) * 0.85 * humo} stroke={TINTA} strokeWidth={3} />;
          })
        : null}
      <rect x={-w / 2 - 10} y={-6} width={w + 20} height={30} rx={8} fill="#5c3a21" {...trazo} />
    </g>
  );
};

/** Charola de metal con conchas doradas recién horneadas. */
export const Charola: React.FC<{ x: number; y: number; w?: number; vapor?: number; t?: number }> = ({ x, y, w = 600, vapor = 1, t = 0 }) => {
  const cols = 3;
  const filas = 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-30} width={w} height={60} rx={14} fill="#adb5bd" {...trazo} />
      <rect x={-w / 2 + 16} y={-22} width={w - 32} height={20} rx={8} fill="#ced4da" />
      {Array.from({ length: filas * cols }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return <ConchaPan key={i} x={-w / 3 + c * (w / 3) + (r ? w / 6 : 0) - (r ? w / 12 : 0)} y={-60 - r * 70 + (r ? 0 : 20)} w={w / 4} cubierta={i % 2 ? "chocolate" : "vainilla"} />;
      })}
      {vapor > 0
        ? [0, 1, 2].map((k) => {
            const f = (t * 0.6 + k / 3) % 1;
            return (
              <path
                key={k}
                d={`M${-w / 4 + k * (w / 4)} ${-150 - f * 120} q20 -25 0 -50 q-20 -25 0 -50`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={(1 - f) * 0.8 * vapor}
              />
            );
          })
        : null}
    </g>
  );
};

/** Fondo completo de la panadería (1080×1920). */
export const Panaderia: React.FC<{ t?: number }> = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id="pared" cx="50%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#ffb347" />
        <stop offset="100%" stopColor="#d4561c" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#pared)" />
    {/* ventana con el letrero de la panadería */}
    <rect x={70} y={330} width={330} height={260} rx={16} fill="#74c0fc" {...trazo} />
    <path d="M235 330 L235 590 M70 460 L400 460" {...trazo} />
    <path d="M90 350 L150 350 L100 400 Z" fill="#ffffff" opacity={0.6} />
    {/* repisas con pan */}
    {[700, 900].map((y) => (
      <g key={y}>
        <rect x={0} y={y} width={1080} height={26} fill="#8a4b20" {...trazo} />
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <ellipse cx={46 + i * 90} cy={y - 24} rx={i % 3 ? 36 : 42} ry={22} fill={PANES[i % 4]} {...trazo} strokeWidth={5} />
            <path d={`M${30 + i * 90} ${y - 30} Q${46 + i * 90} ${y - 44} ${62 + i * 90} ${y - 30}`} fill="none" stroke="#fff3d6" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
    {/* horno al fondo, a la derecha */}
    <g opacity={0.95}>
      <Horno x={830} y={690} w={360} brasa={0.5} />
    </g>
    {/* azulejos y mostrador abajo */}
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={i * 80} y={1450} width={78} height={470} fill={i % 2 ? "#0f6e7a" : "#118a94"} stroke={TINTA} strokeWidth={4} />
    ))}
    <rect x={-10} y={1430} width={1100} height={40} fill="#5c3a21" {...trazo} />
  </svg>
);
