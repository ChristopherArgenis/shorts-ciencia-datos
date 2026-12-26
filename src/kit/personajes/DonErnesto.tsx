import React from "react";

// Don Ernesto: panadero jubilado que aprende a usar la IA. Personaje original en 2D (SVG) con estilo de caricatura de
// YouTube: contorno grueso, cabeza grande, ojos expresivos, bigote blanco tupido, lentes redondos, gorro de panadero,
// filipina blanca, pañoleta roja y mandil azul con harina. Todo es paramétrico para animarlo cuadro a cuadro en Remotion:
// gesto, apertura de la boca (sincronía con la voz), parpadeo, mirada y pose de los brazos.

export type Gesto = "feliz" | "curioso" | "sorprendido" | "risa" | "preocupado";
export type Pose = "abiertos" | "celular" | "rodillo" | "saluda" | "pensando";

const TINTA = "#1d1510";
const PIEL = "#f4c39a";
const PIEL_SOMBRA = "#e3a477";
const CANAS = "#eef0f2";
const CANAS_SOMBRA = "#c9ced4";
const FILIPINA = "#fbf8f1";
const FILIPINA_SOMBRA = "#dcd6c8";
const MANDIL = "#1c49b8";
const PANOLETA = "#d6332b";
const T = 7; // grosor del contorno

const trazo = { stroke: TINTA, strokeWidth: T, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Tubo con contorno: un trazo oscuro grueso y encima uno del color, como brazo de caricatura. */
const Tubo: React.FC<{ d: string; color: string; ancho: number }> = ({ d, color, ancho }) => (
  <>
    <path d={d} fill="none" stroke={TINTA} strokeWidth={ancho + T * 2} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Mano de caricatura (cuatro dedos) centrada en (x, y), girada `giro` grados; espejo = mano izquierda. */
const Mano: React.FC<{ x: number; y: number; giro?: number; espejo?: boolean; puno?: boolean }> = ({ x, y, giro = 0, espejo, puno }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${espejo ? -1 : 1} 1)`}>
    {puno ? (
      <path d="M-30 -18 C-34 -40 30 -42 32 -16 C40 10 20 32 -4 30 C-26 30 -34 8 -30 -18 Z" fill={PIEL} {...trazo} />
    ) : (
      <>
        <path
          d="M-26 10 C-34 -6 -30 -30 -22 -44 C-18 -52 -8 -50 -9 -40 L-10 -26 L-6 -58 C-4 -68 8 -68 8 -56 L6 -28 L14 -60 C16 -70 28 -68 27 -57 L20 -26 L30 -50 C34 -60 46 -56 43 -45 L30 -6 C40 -14 52 -10 48 -2 C40 14 26 30 4 32 C-12 33 -22 24 -26 10 Z"
          fill={PIEL}
          {...trazo}
        />
        <path d="M-6 -24 L-4 -8 M8 -24 L8 -8" stroke={PIEL_SOMBRA} strokeWidth={4} strokeLinecap="round" />
      </>
    )}
  </g>
);

const Ojo: React.FC<{ cx: number; cy: number; gesto: Gesto; parpado: number; mx: number; my: number }> = ({ cx, cy, gesto, parpado, mx, my }) => {
  if (gesto === "feliz" || gesto === "risa") {
    // ojos cerrados de alegría: arco hacia arriba
    return <path d={`M${cx - 22} ${cy + 8} Q${cx} ${cy - 22} ${cx + 22} ${cy + 8}`} fill="none" {...trazo} strokeWidth={8} />;
  }
  const rx = gesto === "sorprendido" ? 27 : 24;
  const ry = gesto === "sorprendido" ? 33 : 28;
  const pr = gesto === "sorprendido" ? 8 : 11;
  const cierra = Math.max(0, Math.min(1, parpado));
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry * (1 - 0.95 * cierra)} fill="#ffffff" {...trazo} strokeWidth={5} />
      {cierra < 0.7 ? <circle cx={cx + mx * 9} cy={cy + my * 10} r={pr} fill={TINTA} /> : null}
      {cierra < 0.7 ? <circle cx={cx + mx * 9 + 4} cy={cy + my * 10 - 4} r={3.5} fill="#ffffff" /> : null}
    </g>
  );
};

/** Ceja tupida y blanca; `alza` en px hacia arriba, `ang` en grados. */
const Ceja: React.FC<{ cx: number; cy: number; alza: number; ang: number; izq: boolean }> = ({ cx, cy, alza, ang, izq }) => (
  <g transform={`translate(${cx} ${cy - alza}) rotate(${izq ? -ang : ang}) scale(${izq ? 1 : -1} 1)`}>
    <path
      d="M-40 10 C-42 -4 -30 -16 -14 -16 C-6 -24 10 -22 16 -14 C28 -16 40 -8 40 4 C30 0 20 4 12 2 C2 6 -10 4 -18 8 C-26 6 -34 10 -40 10 Z"
      fill={CANAS}
      {...trazo}
      strokeWidth={5}
    />
  </g>
);

const Boca: React.FC<{ gesto: Gesto; abre: number }> = ({ gesto, abre }) => {
  const a = Math.max(0, Math.min(1, abre));
  if (gesto === "sorprendido") {
    const r = 16 + 14 * a;
    return (
      <g>
        <ellipse cx={300} cy={474 + r * 0.4} rx={r * 0.85} ry={r} fill="#7a1f1a" {...trazo} strokeWidth={6} />
        <ellipse cx={300} cy={474 + r * 0.9} rx={r * 0.5} ry={r * 0.35} fill="#e0605a" />
      </g>
    );
  }
  if (gesto === "preocupado") {
    const h = 6 + 18 * a;
    return <path d={`M266 ${482} Q300 ${470 - h * 0.3} 334 482 Q300 ${482 + h} 266 482 Z`} fill="#7a1f1a" {...trazo} strokeWidth={6} />;
  }
  // feliz, risa y curioso: sonrisa que se abre con la voz
  const h = (gesto === "risa" ? 34 : gesto === "feliz" ? 24 : 12) + 30 * a;
  const w = gesto === "curioso" ? 30 : 46;
  return (
    <g>
      <path d={`M${300 - w} 470 Q300 ${470 + h * 1.25} ${300 + w} 470 Q300 ${480} ${300 - w} 470 Z`} fill="#7a1f1a" {...trazo} strokeWidth={6} />
      {h > 22 ? <path d={`M${300 - w * 0.5} ${470 + h * 0.75} Q300 ${470 + h * 0.45} ${300 + w * 0.5} ${470 + h * 0.75} Q300 ${470 + h * 1.02} ${300 - w * 0.5} ${470 + h * 0.75} Z`} fill="#e0605a" /> : null}
    </g>
  );
};

const Brazos: React.FC<{ pose: Pose; t: number; delante: boolean }> = ({ pose, t, delante }) => {
  const ola = Math.sin(t * 9) * 14;
  if (pose === "abiertos") {
    if (delante) return null;
    return (
      <g>
        <Tubo d="M186 560 Q120 640 92 700 Q70 690 64 640" color={FILIPINA} ancho={46} />
        <Tubo d="M414 560 Q480 640 508 700 Q530 690 536 640" color={FILIPINA} ancho={46} />
        <Mano x={58} y={612} giro={-20} espejo />
        <Mano x={542} y={612} giro={20} />
      </g>
    );
  }
  if (pose === "saluda") {
    if (delante) return null;
    return (
      <g>
        <Tubo d="M186 560 Q140 680 190 760" color={FILIPINA} ancho={46} />
        <Mano x={204} y={786} giro={160} puno />
        <Tubo d={`M414 560 Q500 540 ${520 + ola * 0.3} 440`} color={FILIPINA} ancho={46} />
        <Mano x={526 + ola * 0.4} y={400} giro={10 + ola} />
      </g>
    );
  }
  if (pose === "pensando") {
    if (delante) {
      return (
        <g>
          <Tubo d="M414 560 Q470 660 380 610 Q350 560 338 520" color={FILIPINA} ancho={46} />
          <Mano x={334} y={512} giro={-150} puno />
        </g>
      );
    }
    return (
      <g>
        <Tubo d="M186 560 Q150 690 250 690" color={FILIPINA} ancho={46} />
        <Mano x={276} y={690} giro={100} puno />
      </g>
    );
  }
  if (pose === "celular") {
    if (!delante) return null;
    // sostiene el teléfono frente a él: vemos el reverso (la pantalla mira a Don Ernesto)
    return (
      <g>
        <Tubo d="M186 560 Q170 680 250 700" color={FILIPINA} ancho={46} />
        <Tubo d="M414 560 Q430 680 350 700" color={FILIPINA} ancho={46} />
        <rect x={252} y={590} width={96} height={170} rx={18} fill="#2b2f3a" {...trazo} />
        <rect x={266} y={604} width={30} height={42} rx={10} fill="#454b5a" stroke={TINTA} strokeWidth={4} />
        <circle cx={281} cy={616} r={7} fill="#11141a" />
        <circle cx={281} cy={634} r={6} fill="#11141a" />
        <Mano x={256} y={704} giro={70} espejo />
        <Mano x={344} y={704} giro={-70} />
      </g>
    );
  }
  // rodillo
  if (!delante) return null;
  return (
    <g>
      <Tubo d="M186 560 Q160 680 220 720" color={FILIPINA} ancho={46} />
      <Tubo d="M414 560 Q440 680 380 720" color={FILIPINA} ancho={46} />
      <rect x={150} y={698} width={300} height={52} rx={26} fill="#c98a4b" {...trazo} />
      <path d="M180 712 L420 712" stroke="#e3ac6f" strokeWidth={6} strokeLinecap="round" />
      <rect x={96} y={710} width={60} height={28} rx={14} fill="#a8692f" {...trazo} />
      <rect x={444} y={710} width={60} height={28} rx={14} fill="#a8692f" {...trazo} />
      <Mano x={214} y={724} giro={90} puno />
      <Mano x={386} y={724} giro={-90} puno />
    </g>
  );
};

export const DonErnesto: React.FC<{
  gesto?: Gesto;
  pose?: Pose;
  /** apertura de la boca 0–1 (sincronía con la voz) */
  boca?: number;
  /** 0 = ojos abiertos, 1 = cerrados */
  parpado?: number;
  /** mirada: -1…1 en x y y */
  mirada?: [number, number];
  /** segundos, para movimientos cíclicos (saludo, respiración) */
  t?: number;
  /** inclinación de la cabeza en grados */
  cabeza?: number;
  ancho?: number;
  style?: React.CSSProperties;
}> = ({ gesto = "feliz", pose = "abiertos", boca = 0, parpado = 0, mirada = [0, 0], t = 0, cabeza = 0, ancho = 600, style }) => {
  const respira = Math.sin(t * 2.2) * 4;
  const cejaAlza = gesto === "sorprendido" ? 22 : gesto === "curioso" ? 0 : gesto === "preocupado" ? 6 : 6;
  const cejaAng = gesto === "preocupado" ? -16 : gesto === "risa" ? 6 : 0;
  return (
    <svg viewBox="0 0 600 900" width={ancho} height={(ancho * 900) / 600} style={{ overflow: "visible", ...style }}>
      {/* sombra en el piso */}
      <ellipse cx={300} cy={892} rx={210} ry={18} fill="rgba(0,0,0,0.28)" />
      <g transform={`translate(0 ${respira})`}>
        <Brazos pose={pose} t={t} delante={false} />
        {/* cuerpo: filipina blanca cruzada */}
        <path d="M178 520 C150 600 128 760 120 900 L480 900 C472 760 450 600 422 520 C380 500 220 500 178 520 Z" fill={FILIPINA} {...trazo} />
        <path d="M150 700 C140 780 132 850 128 900 L170 900 C172 820 178 760 186 700 Z" fill={FILIPINA_SOMBRA} />
        {/* mandil azul con harina */}
        <path d="M168 660 L432 660 C440 740 450 820 456 900 L144 900 C150 820 160 740 168 660 Z" fill={MANDIL} {...trazo} />
        <path d="M168 660 L250 520 M432 660 L350 520" stroke={MANDIL} strokeWidth={16} />
        <path d="M168 660 L250 520 M432 660 L350 520" fill="none" stroke={TINTA} strokeWidth={3} />
        <rect x={250} y={720} width={100} height={70} rx={10} fill="#163a94" {...trazo} strokeWidth={5} />
        <ellipse cx={210} cy={820} rx={26} ry={14} fill="#ffffff" opacity={0.75} />
        <ellipse cx={392} cy={760} rx={18} ry={10} fill="#ffffff" opacity={0.7} />
        <ellipse cx={330} cy={856} rx={14} ry={8} fill="#ffffff" opacity={0.65} />
        {/* botones de la filipina */}
        {[560, 610].map((y) => (
          <g key={y}>
            <circle cx={232} cy={y} r={8} fill="#d8d2c4" {...trazo} strokeWidth={4} />
            <circle cx={368} cy={y} r={8} fill="#d8d2c4" {...trazo} strokeWidth={4} />
          </g>
        ))}
        {/* pañoleta roja */}
        <path d="M228 500 C260 520 340 520 372 500 L344 548 C330 560 314 566 300 570 C286 566 270 560 256 548 Z" fill={PANOLETA} {...trazo} />
        <path d="M290 556 L276 610 L300 600 L324 610 L310 556 Z" fill={PANOLETA} {...trazo} strokeWidth={5} />

        {/* cabeza */}
        <g transform={`rotate(${cabeza} 300 480)`}>
          {/* orejas */}
          <ellipse cx={150} cy={360} rx={28} ry={40} fill={PIEL} {...trazo} />
          <ellipse cx={450} cy={360} rx={28} ry={40} fill={PIEL} {...trazo} />
          <path d="M152 344 Q140 360 154 378 M448 344 Q460 360 446 378" fill="none" stroke={PIEL_SOMBRA} strokeWidth={5} strokeLinecap="round" />
          <path d="M300 170 C400 170 452 250 452 350 C452 440 400 508 300 508 C200 508 148 440 148 350 C148 250 200 170 300 170 Z" fill={PIEL} {...trazo} />
          {/* canas a los lados */}
          <path d="M150 300 C130 320 132 360 146 380 C152 362 160 346 170 336 C168 360 176 380 186 390 C186 352 190 320 200 296 Z" fill={CANAS} {...trazo} strokeWidth={5} />
          <path d="M450 300 C470 320 468 360 454 380 C448 362 440 346 430 336 C432 360 424 380 414 390 C414 352 410 320 400 296 Z" fill={CANAS} {...trazo} strokeWidth={5} />
          {/* mejillas */}
          <ellipse cx={200} cy={420} rx={30} ry={18} fill="#ef8f7d" opacity={0.6} />
          <ellipse cx={400} cy={420} rx={30} ry={18} fill="#ef8f7d" opacity={0.6} />
          {/* ojos detrás de los lentes */}
          <Ojo cx={240} cy={340} gesto={gesto} parpado={parpado} mx={mirada[0]} my={mirada[1]} />
          <Ojo cx={360} cy={340} gesto={gesto} parpado={parpado} mx={mirada[0]} my={mirada[1]} />
          {/* lentes redondos */}
          <circle cx={240} cy={340} r={50} fill="rgba(200,230,255,0.18)" stroke={TINTA} strokeWidth={8} />
          <circle cx={360} cy={340} r={50} fill="rgba(200,230,255,0.18)" stroke={TINTA} strokeWidth={8} />
          <path d="M290 336 Q300 326 310 336" fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
          <path d="M190 330 L156 322 M410 330 L444 322" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
          <path d="M214 312 Q224 302 238 302" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          <path d="M334 312 Q344 302 358 302" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          {/* cejas */}
          <Ceja cx={240} cy={268} alza={cejaAlza + (gesto === "curioso" ? 18 : 0)} ang={cejaAng + (gesto === "curioso" ? -10 : 0)} izq />
          <Ceja cx={360} cy={268} alza={cejaAlza} ang={cejaAng} izq={false} />
          {/* boca (debajo del bigote) */}
          <Boca gesto={gesto} abre={boca} />
          {/* nariz de bola */}
          <path d="M300 352 C330 352 346 376 342 398 C338 420 318 428 300 426 C282 428 262 420 258 398 C254 376 270 352 300 352 Z" fill="#ec9a7c" {...trazo} />
          <ellipse cx={288} cy={378} rx={9} ry={6} fill="#ffffff" opacity={0.55} />
          {/* bigote tupido de morsa */}
          {[1, -1].map((s) => (
            <path
              key={s}
              transform={`translate(300 0) scale(${s} 1) translate(-300 0)`}
              d="M300 420 C282 412 254 410 232 420 C206 430 184 446 178 470 C192 462 204 462 212 470 C222 458 236 458 244 468 C254 456 270 458 278 466 C286 456 296 456 300 462 Z"
              fill={CANAS}
              {...trazo}
              strokeWidth={6}
            />
          ))}
          <path d="M300 426 L300 456" stroke={CANAS_SOMBRA} strokeWidth={4} strokeLinecap="round" />
          {/* gorro de panadero */}
          <g transform="rotate(-6 300 200)">
            <path
              d="M196 214 C150 200 140 130 186 108 C190 60 250 40 280 70 C300 30 370 36 382 82 C430 70 470 120 440 170 C460 196 430 222 404 214 Z"
              fill="#ffffff"
              {...trazo}
            />
            <path d="M250 200 C246 150 252 110 262 84 M300 204 C300 150 304 104 312 74 M350 202 C356 156 360 120 372 96" fill="none" stroke="#d9dde3" strokeWidth={6} strokeLinecap="round" />
            <path d="M190 196 C260 214 340 214 410 196 L412 236 C340 254 260 254 188 236 Z" fill="#ffffff" {...trazo} />
            <path d="M196 226 C262 240 340 240 404 226" fill="none" stroke="#d9dde3" strokeWidth={5} />
          </g>
        </g>
        <Brazos pose={pose} t={t} delante />
      </g>
    </svg>
  );
};
