import React from "react";

// Beto, el nieto de Don Ernesto (Don Ernesto #4). Muchacho de unos 20 años, pelo parado, sudadera verde con cordones.
// Se dibuja de medio cuerpo (viewBox 600×760), con el mismo contorno grueso de caricatura que Don Ernesto. Diseño original.

const TINTA = "#1d1510";
const PIEL = "#d9955f";
const PIEL_SOMBRA = "#b8743f";
const PELO = "#231a14";
const SUDADERA = "#0ca678";
const SUDADERA_SOMBRA = "#087f5b";
const trazo = { stroke: TINTA, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type GestoBeto = "feliz" | "dormido" | "sorprendido" | "risa";
export type PoseBeto = "saluda" | "telefono" | "abajo";

const Mano: React.FC<{ x: number; y: number; giro?: number }> = ({ x, y, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <path d="M-30 -8 C-32 -34 -8 -44 10 -40 C30 -36 36 -14 32 8 C28 30 -24 30 -30 -8 Z" fill={PIEL} {...trazo} strokeWidth={6} />
    <path d="M-8 -30 L-8 -12 M6 -32 L6 -12" stroke={PIEL_SOMBRA} strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const Beto: React.FC<{ gesto?: GestoBeto; pose?: PoseBeto; boca?: number; t?: number; ancho?: number; cabeza?: number; style?: React.CSSProperties }> = ({
  gesto = "feliz",
  pose = "abajo",
  boca = 0,
  t = 0,
  ancho = 600,
  cabeza = 0,
  style,
}) => {
  const respira = Math.sin(t * 2.4) * 4;
  const ola = Math.sin(t * 9) * 16;
  const dormido = gesto === "dormido";
  const abre = gesto === "sorprendido" ? 0.8 : gesto === "risa" ? 0.6 : Math.max(0.06, boca);
  return (
    <svg viewBox="0 0 600 760" width={ancho} height={(ancho * 760) / 600} style={{ overflow: "visible", ...style }}>
      <g transform={`translate(0 ${respira})`}>
        {/* brazo que saluda, detrás del cuerpo */}
        {pose === "saluda" ? (
          <g>
            <path d={`M430 560 Q520 520 ${520 + ola * 0.3} 420`} fill="none" stroke={TINTA} strokeWidth={60} strokeLinecap="round" />
            <path d={`M430 560 Q520 520 ${520 + ola * 0.3} 420`} fill="none" stroke={SUDADERA} strokeWidth={46} strokeLinecap="round" />
            <Mano x={522 + ola * 0.3} y={392} giro={ola} />
          </g>
        ) : null}
        {/* sudadera */}
        <path d="M150 760 C150 620 190 540 300 530 C410 540 450 620 450 760 Z" fill={SUDADERA} {...trazo} />
        <path d="M170 760 C172 660 190 600 220 570 C206 640 204 700 210 760 Z" fill={SUDADERA_SOMBRA} />
        {/* gorro de la sudadera detrás del cuello */}
        <path d="M210 548 C230 500 370 500 390 548 C360 580 240 580 210 548 Z" fill={SUDADERA_SOMBRA} {...trazo} strokeWidth={6} />
        {/* cordones */}
        <path d="M272 566 L266 650 M328 566 L334 650" stroke="#f8f9fa" strokeWidth={8} strokeLinecap="round" />
        <circle cx={266} cy={656} r={8} fill="#f8f9fa" stroke={TINTA} strokeWidth={4} />
        <circle cx={334} cy={656} r={8} fill="#f8f9fa" stroke={TINTA} strokeWidth={4} />
        {/* bolsa canguro */}
        <path d="M218 700 Q300 680 382 700 L392 760 L208 760 Z" fill={SUDADERA_SOMBRA} {...trazo} strokeWidth={5} />

        {/* cabeza */}
        <g transform={`rotate(${cabeza} 300 500)`}>
          <rect x={268} y={440} width={64} height={80} rx={20} fill={PIEL} {...trazo} strokeWidth={6} />
          <ellipse cx={168} cy={320} rx={24} ry={34} fill={PIEL} {...trazo} />
          <ellipse cx={432} cy={320} rx={24} ry={34} fill={PIEL} {...trazo} />
          <path d="M300 150 C395 150 440 220 440 310 C440 400 390 468 300 468 C210 468 160 400 160 310 C160 220 205 150 300 150 Z" fill={PIEL} {...trazo} />
          {/* pelo parado */}
          <path
            d="M160 300 C140 230 170 160 220 150 C214 120 240 96 270 112 C280 80 330 78 340 110 C366 90 404 104 400 136 C440 140 460 200 440 290 C420 240 396 214 360 206 C370 190 366 178 356 172 C340 196 300 204 260 200 C266 188 264 176 256 170 C236 196 200 222 184 270 Z"
            fill={PELO}
            {...trazo}
          />
          {/* cejas */}
          <path d={`M206 ${dormido ? 282 : gesto === "sorprendido" ? 250 : 264} Q236 ${dormido ? 276 : gesto === "sorprendido" ? 238 : 252} 264 ${dormido ? 284 : 262}`} fill="none" stroke={PELO} strokeWidth={14} strokeLinecap="round" />
          <path d={`M336 ${dormido ? 284 : 262} Q364 ${dormido ? 276 : gesto === "sorprendido" ? 238 : 252} 394 ${dormido ? 282 : gesto === "sorprendido" ? 250 : 264}`} fill="none" stroke={PELO} strokeWidth={14} strokeLinecap="round" />
          {/* ojos */}
          {[236, 364].map((cx) =>
            dormido ? (
              <path key={cx} d={`M${cx - 26} 314 Q${cx} 330 ${cx + 26} 314`} fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
            ) : gesto === "risa" ? (
              <path key={cx} d={`M${cx - 26} 318 Q${cx} 292 ${cx + 26} 318`} fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
            ) : (
              <g key={cx}>
                <ellipse cx={cx} cy={310} rx={gesto === "sorprendido" ? 30 : 26} ry={gesto === "sorprendido" ? 36 : 30} fill="#ffffff" {...trazo} strokeWidth={6} />
                <circle cx={cx + 4} cy={314} r={13} fill={TINTA} />
                <circle cx={cx + 9} cy={308} r={4} fill="#ffffff" />
              </g>
            ),
          )}
          {/* nariz */}
          <path d="M300 330 C318 352 320 376 300 384 C290 388 282 382 284 376" fill="none" stroke={PIEL_SOMBRA} strokeWidth={7} strokeLinecap="round" />
          {/* mejillas */}
          <ellipse cx={204} cy={372} rx={22} ry={13} fill="#e8775f" opacity={0.5} />
          <ellipse cx={396} cy={372} rx={22} ry={13} fill="#e8775f" opacity={0.5} />
          {/* boca */}
          {dormido && boca < 0.08 ? (
            <path d="M282 418 Q300 426 318 418" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
          ) : (
            <path d={`M262 406 Q300 ${414 + abre * 50} 338 406 Q300 ${414 - 4} 262 406 Z`} fill="#7a1f1f" {...trazo} strokeWidth={6} />
          )}
          {dormido ? <path d="M336 420 C344 440 336 452 330 452 C322 452 320 440 330 426 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={4} /> : null}
        </g>

        {/* brazo del frente */}
        {pose === "telefono" ? (
          <g>
            <path d="M180 600 Q110 520 150 380" fill="none" stroke={TINTA} strokeWidth={60} strokeLinecap="round" />
            <path d="M180 600 Q110 520 150 380" fill="none" stroke={SUDADERA} strokeWidth={46} strokeLinecap="round" />
            <g transform="rotate(-12 150 320)">
              <rect x={128} y={260} width={52} height={110} rx={13} fill="#343a40" {...trazo} strokeWidth={6} />
            </g>
            <Mano x={156} y={360} giro={160} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
