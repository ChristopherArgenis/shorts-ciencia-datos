import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C, MONO } from "../../kit/theme";
import {
  DonErnesto,
  type Gesto,
  type Pose,
} from "../../kit/personajes/DonErnesto";
import { ConchaMar } from "../../kit/personajes/Panaderia";
import {
  caraDe,
  type Escenario,
  FondoCalle,
  FondoCocina,
  FondoHorno,
  FondoMostrador,
  FrenteCocina,
  FrenteMostrador,
  Mundo,
  PUESTO,
} from "../../kit/personajes/Escenarios";
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern1.json";

// Don Ernesto aprende IA #1 · versión 2 (pedida por el dueño: "más dinamismo, fondos que cambian y más expresiones").
// Misma voz y mismos tiempos que la v1 (src/shorts/ernesto/Conchas.tsx); cambia toda la imagen:
//  · 33 planos de 2–5 s con cámara 2D (acercamientos a la cara, sacudidas en los sustos, paneos lentos).
//  · Cuatro escenarios: mostrador → cocina → horno → calle, más el celular en primer plano.
//  · Don Ernesto entra caminando, se inclina, brinca y sale por la puerta con la charola; sus gestos y poses cambian
//    varias veces por frase (orgullo, duda, susto, enojo, risa, preocupación con el bigote temblando).
// Reglas de la serie: pregunta en los primeros 5 s, giro cada ≤ 20 s y respuesta al final. Las respuestas equivocadas de
// la IA son recreación (chip "Recreación"). Conchas: unos 175–180 °C de 15 a 20 min (recetas tradicionales).
// Zona segura: x 48–888 · y 288–1248.

const S = "ern1" as const;
const DUR = duraciones[S] as Record<string, number>;
const D = datos as unknown as {
  boca: Record<string, number[]>;
  palabras: Record<string, { w: string; t0: number; t1: number }[]>;
};
const TINTA = "#1d1510";
const ROJO = "#e03131";
const VERDE = "#2b8a3e";
const N = 10;
const PAUSA = [0.2, 1.4, 0.3, 0.3, 2.2, 0.3, 1.0, 1.3, 0.3, 0.8];
const INICIO: number[] = [];
{
  let t = 0;
  for (let i = 0; i < N; i++) {
    INICIO.push(t);
    t += DUR[`q${i + 1}`] + PAUSA[i];
  }
  INICIO.push(t);
}
export const TOTAL_ERN1V2 = Math.ceil(INICIO[N] * 30);

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const frase = (t: number) => {
  let i = 0;
  while (i < N - 1 && t >= INICIO[i + 1]) i++;
  return { i, s: t - INICIO[i] };
};
const finDe = (i: number) => INICIO[i] + DUR[`q${i + 1}`];
/** segundo absoluto en que empieza una palabra de la frase q (o `def` si no aparece) */
const palabra = (q: number, empieza: string, def: number) => {
  const p = (D.palabras[`q${q}`] ?? []).find((w) =>
    w.w.toLowerCase().replace(/[¡¿]/g, "").startsWith(empieza),
  );
  return INICIO[q - 1] + (p ? p.t0 : def);
};
const QUEMA = palabra(7, "horno", 2.0);
const ERROR1 = finDe(1) + 0.9;

/* ================= Gestos y poses (cambian varias veces por frase) ================= */

type Clave = [number, Gesto, Pose, [number, number]?, number?];
const CLAVES: Clave[] = [
  [0, "orgulloso", "jarras"],
  [1.8, "duda", "jarras", [0.3, 0]],
  [2.9, "duda", "celular", [0.2, 0.8], -3],
  [4.5, "enojado", "celular", [0, 0], -2],
  [5.2, "curioso", "celular", [0, 0.9], 6],
  [7.0, "feliz", "celular", [0, 0.2]],
  [8.2, "risa", "celular"],
  [9.5, "curioso", "celular", [0, 0.9], 5],
  [14.7, "asustado", "cabeza"],
  [16.5, "enojado", "abiertos", [0, 0], 4],
  [18.4, "risa", "jarras"],
  [20.6, "duda", "pensando", [0.5, -0.6]],
  [21.0, "feliz", "pensando", [0.4, -0.5]],
  [21.6, "curioso", "senala", [0.4, -0.2]],
  [22.8, "duda", "abiertos"],
  [24.6, "risa", "abiertos"],
  [26.0, "orgulloso", "senala"],
  [29.2, "orgulloso", "jarras"],
  [31.5, "curioso", "celular", [0, 0.9], 5],
  [38.5, "sorprendido", "abiertos"],
  [40.3, "curioso", "celular", [0, 0.9]],
  [45.6, "sorprendido", "abiertos"],
  [46.5, "preocupado", "celular", [-0.3, 0.6], -3],
  [48.4, "duda", "senala", [0.3, -0.3]],
  [QUEMA, "asustado", "abiertos", [-0.8, -0.3]],
  [52.6, "asustado", "cabeza", [-0.8, -0.3]],
  [54.0, "enojado", "cabeza", [-0.6, 0]],
  [58.2, "orgulloso", "celular", [0, 0.8]],
  [65.2, "curioso", "celular", [0, 0.9]],
  [67.3, "risa", "jarras"],
  [68.9, "orgulloso", "senala"],
  [70.0, "feliz", "abiertos"],
  [71.4, "orgulloso", "jarras"],
  [72.9, "duda", "charola", [0.3, 0]],
  [74.5, "feliz", "charola"],
  [77.3, "orgulloso", "charola"],
  [79.9, "risa", "charola"],
];
const claveEn = (t: number) => {
  let k = 0;
  while (k < CLAVES.length - 1 && t >= CLAVES[k + 1][0]) k++;
  return CLAVES[k];
};

/* ================= Planos y cámara ================= */

type Plano = {
  t0: number;
  fondo: Escenario | "celular";
  /** zoom al inicio y al final del plano */
  z: [number, number];
  /** punto del mundo que la cámara sigue (al inicio y al final) */
  foco?: [[number, number], [number, number]];
  sacude?: number;
  entra?: number;
  /** plano sin Don Ernesto (solo la utilería) */
  sin?: boolean;
};
const CARA = caraDe(PUESTO.mostrador);
const CARA_H = caraDe(PUESTO.horno);
const f1 = (x: number, y: number): [[number, number], [number, number]] => [
  [x, y],
  [x, y],
];
const PLANOS: Plano[] = [
  { t0: 0, fondo: "mostrador", z: [1.0, 1.08], foco: f1(540, 1420) },
  { t0: 2.8, fondo: "mostrador", z: [1.55, 1.65], foco: f1(CARA[0], CARA[1]) },
  { t0: 5.1, fondo: "mostrador", z: [1.2, 1.32], foco: f1(540, 1360) },
  {
    t0: 7.0,
    fondo: "mostrador",
    z: [0.88, 0.95],
    foco: f1(540, 1420),
    entra: 760,
  },
  { t0: 9.5, fondo: "celular", z: [1.0, 1.06] },
  {
    t0: 14.7,
    fondo: "mostrador",
    z: [1.9, 1.95],
    foco: f1(CARA[0], CARA[1]),
    sacude: 16,
  },
  {
    t0: 16.4,
    fondo: "mostrador",
    z: [1.15, 1.25],
    foco: f1(540, 1400),
    sacude: 10,
  },
  { t0: 18.3, fondo: "mostrador", z: [1.0, 0.9], foco: f1(540, 1420) },
  {
    t0: 20.6,
    fondo: "cocina",
    z: [1.0, 1.0],
    foco: [
      [400, 1420],
      [540, 1420],
    ],
    entra: -760,
  },
  { t0: 22.8, fondo: "cocina", z: [0.88, 0.86], foco: f1(540, 1440) },
  { t0: 25.9, fondo: "cocina", z: [1.35, 1.45], foco: f1(540, 1330) },
  { t0: 29.2, fondo: "cocina", z: [1.05, 1.2], foco: f1(540, 1400) },
  { t0: 31.5, fondo: "celular", z: [1.0, 1.05] },
  {
    t0: 34.4,
    fondo: "cocina",
    z: [1.7, 1.75],
    foco: f1(CARA[0], CARA[1] + 20),
  },
  { t0: 36.4, fondo: "celular", z: [1.02, 1.06] },
  {
    t0: 38.5,
    fondo: "cocina",
    z: [1.6, 1.75],
    foco: f1(CARA[0], CARA[1]),
    sacude: 8,
  },
  { t0: 40.3, fondo: "celular", z: [1.0, 1.12] },
  {
    t0: 45.5,
    fondo: "cocina",
    z: [1.0, 1.65],
    foco: [
      [540, 1400],
      [CARA[0], CARA[1]],
    ],
  },
  { t0: 48.4, fondo: "cocina", z: [1.3, 1.36], foco: f1(540, 1360) },
  {
    t0: QUEMA,
    fondo: "horno",
    z: [1.35, 1.5],
    foco: f1(330, 1040),
    sacude: 14,
    sin: true,
  },
  { t0: 52.6, fondo: "horno", z: [1.0, 1.05], foco: f1(560, 1160) },
  {
    t0: 54.0,
    fondo: "horno",
    z: [1.25, 1.38],
    foco: f1(640, 1260),
    sacude: 14,
  },
  { t0: 58.2, fondo: "horno", z: [1.0, 1.06], foco: f1(560, 1200) },
  { t0: 60.5, fondo: "celular", z: [1.0, 1.05] },
  { t0: 63.4, fondo: "horno", z: [1.6, 1.68], foco: f1(CARA_H[0], CARA_H[1]) },
  { t0: 65.2, fondo: "celular", z: [1.04, 1.08] },
  { t0: 67.3, fondo: "horno", z: [1.0, 1.15], foco: f1(600, 1250) },
  {
    t0: 68.9,
    fondo: "horno",
    z: [1.5, 1.55],
    foco: f1(CARA_H[0], CARA_H[1] - 20),
  },
  { t0: 70.0, fondo: "horno", z: [1.05, 0.92], foco: f1(560, 1200) },
  { t0: 72.9, fondo: "calle", z: [0.85, 0.9], foco: f1(540, 1250) },
  { t0: 74.5, fondo: "calle", z: [1.0, 1.1], foco: f1(540, 1330) },
  { t0: 77.3, fondo: "calle", z: [1.5, 1.6], foco: f1(CARA[0], CARA[1]) },
  { t0: 79.9, fondo: "calle", z: [1.0, 0.84], foco: f1(540, 1300) },
];
const planoEn = (t: number) => {
  let k = 0;
  while (k < PLANOS.length - 1 && t >= PLANOS[k + 1].t0) k++;
  const fin = k < PLANOS.length - 1 ? PLANOS[k + 1].t0 : INICIO[N];
  return {
    p: PLANOS[k],
    k,
    u: (t - PLANOS[k].t0) / (fin - PLANOS[k].t0),
    dt: t - PLANOS[k].t0,
  };
};
/** el punto de la cámara queda en esta posición de la pantalla (centro de la zona segura) */
const PANTALLA: [number, number] = [468, 760];

/* ================= Piezas 2D ================= */

const Caja: React.FC<{
  children: React.ReactNode;
  fondo?: string;
  style?: React.CSSProperties;
}> = ({ children, fondo = "#ffffff", style }) => (
  <div
    style={{
      background: fondo,
      border: `6px solid ${TINTA}`,
      borderRadius: 28,
      boxShadow: `9px 9px 0 ${TINTA}`,
      fontFamily: "Poppins",
      color: TINTA,
      ...style,
    }}
  >
    {children}
  </div>
);

const Pregunta: React.FC<{
  texto: string;
  size?: number;
  fondo?: string;
  t?: number;
}> = ({ texto, size = 58, fondo = C.yellow, t = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      width: 820,
      top: 300,
      display: "flex",
      justifyContent: "center",
    }}
  >
    <Caja
      fondo={fondo}
      style={{
        padding: "14px 26px",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.08,
        textAlign: "center",
        transform: `rotate(${-2 + Math.sin(t * 2) * 0.8}deg)`,
      }}
    >
      {texto}
    </Caja>
  </div>
);

const Burbuja: React.FC<{
  yo?: boolean;
  children: React.ReactNode;
  color?: string;
  size?: number;
}> = ({ yo, children, color, size = 36 }) => (
  <div style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "90%" }}>
    <div
      style={{
        background: color ?? (yo ? "#1c7ed6" : "#ffffff"),
        color: yo ? "#ffffff" : TINTA,
        border: `4px solid ${TINTA}`,
        borderRadius: 22,
        padding: "10px 18px",
        fontSize: size,
        fontWeight: yo ? 700 : 600,
        lineHeight: 1.25,
      }}
    >
      {children}
    </div>
  </div>
);

const Puntos: React.FC<{ t: number }> = ({ t }) => (
  <Burbuja>
    <span style={{ letterSpacing: 6, fontWeight: 900 }}>
      {[0, 1, 2].map((k) => (
        <span
          key={k}
          style={{ opacity: 0.3 + 0.7 * (Math.sin(t * 10 - k) > 0 ? 1 : 0) }}
        >
          •
        </span>
      ))}
    </span>
  </Burbuja>
);

const teclea = (texto: string, t: number, t0: number, t1: number) =>
  texto.slice(0, Math.round(texto.length * clamp01((t - t0) / (t1 - t0))));

/* ================= El celular en primer plano ================= */

const RECETA = [
  "Conchas de vainilla · 20 piezas",
  "Harina: 1 kg",
  "Mantequilla: 150 g",
  "Azúcar: 150 g",
  "Levadura: 20 g",
  "4 huevos · 300 ml de leche · 12 g de sal",
  "Cubierta: harina, azúcar glas y manteca",
  "Hornea a 230 °C durante 30 minutos.",
];

const Teclado: React.FC<{ t: number; escribe: boolean }> = ({ t, escribe }) => {
  const filas = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
  const tecla = Math.floor(t * 7);
  const fx = 60 + ((tecla * 137) % 520);
  const fy = 30 + ((tecla * 61) % 3) * 64;
  const baja = escribe ? Math.abs(Math.sin(t * 22)) : 1;
  return (
    <div
      style={{
        position: "relative",
        height: 220,
        background: "#ced4da",
        borderTop: `4px solid ${TINTA}`,
      }}
    >
      {filas.map((f, r) => (
        <div
          key={f}
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 6,
            marginTop: r === 0 ? 14 : 8,
          }}
        >
          {f.split("").map((c) => (
            <div
              key={c}
              style={{
                width: 52,
                height: 56,
                background: "#ffffff",
                borderRadius: 8,
                border: "2px solid #868e96",
                fontFamily: "Poppins",
                fontWeight: 600,
                fontSize: 26,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: TINTA,
              }}
            >
              {c}
            </div>
          ))}
        </div>
      ))}
      {escribe ? (
        // el dedo de Don Ernesto que teclea con calma
        <svg
          width={220}
          height={420}
          viewBox="0 0 220 420"
          style={{
            position: "absolute",
            left: fx - 50,
            top: fy - 6 - baja * 26,
            overflow: "visible",
          }}
        >
          <path
            d="M40 30 C40 6 90 6 90 30 L96 220 C130 230 180 260 200 420 L0 420 C10 300 20 250 40 220 Z"
            fill="#f4c39a"
            stroke={TINTA}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d="M50 34 C50 20 80 20 80 34 L80 60 L50 60 Z"
            fill="#fde2cc"
            stroke={TINTA}
            strokeWidth={4}
          />
          <path
            d="M45 130 Q65 120 88 130 M48 170 Q66 160 90 170"
            fill="none"
            stroke="#e3a477"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </div>
  );
};

const CelularGrande: React.FC<{ t: number }> = ({ t }) => {
  let recreacion = false;
  let escribe = false;
  let cuerpo: React.ReactNode = null;
  if (t < 20) {
    const t0 = palabra(2, "escribo", 2.6) + 0.4;
    const t1 = palabra(2, "listo", 5.8) - 0.2;
    escribe = t > t0 && t < t1;
    recreacion = t > ERROR1;
    cuerpo = (
      <>
        <Burbuja yo>{teclea("conchas", t, t0, t1) || "…"}</Burbuja>
        {t > finDe(1) && t < ERROR1 ? <Puntos t={t} /> : null}
        {t > ERROR1 ? (
          <Burbuja>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <svg width={120} height={110} viewBox="-60 -50 120 120">
                <ConchaMar x={0} y={0} w={110} />
              </svg>
              <span>
                Las conchas son el caparazón de moluscos marinos, como almejas y
                caracoles.
              </span>
            </div>
          </Burbuja>
        ) : null}
      </>
    );
  } else if (t < 55) {
    const pedido =
      "Soy panadero. Receta de conchas de vainilla, 20 piezas, en gramos.";
    const t0 = INICIO[4] + 0.3;
    const t1 = finDe(4) - 0.15;
    const llega = finDe(4) + 0.6;
    escribe = t > t0 && t < t1;
    recreacion = t > llega;
    const lineas = Math.floor(
      clamp01((t - llega) / 1.5) * RECETA.length + 0.0001,
    );
    const marcas = [
      palabra(6, "harina", 2),
      palabra(6, "mantequilla", 3.4),
      palabra(6, "azúcar", 4.8),
      palabra(6, "levadura", 6.2),
      palabra(6, "está", 7.1),
    ];
    let marca = -1;
    for (let k = 0; k < 4; k++)
      if (t >= marcas[k] && t < marcas[k + 1]) marca = k + 1;
    cuerpo = (
      <>
        <Burbuja yo size={32}>
          {teclea(pedido, t, t0, t1)}
        </Burbuja>
        {t > finDe(4) && t < llega ? <Puntos t={t} /> : null}
        {t > llega ? (
          <Burbuja size={30}>
            <div style={{ lineHeight: 1.35 }}>
              {RECETA.slice(0, Math.max(1, lineas)).map((l, k) => (
                <div
                  key={k}
                  style={{
                    fontWeight: k === 0 ? 900 : 600,
                    background: k === marca ? C.yellow : undefined,
                    transform: k === marca ? "scale(1.04)" : undefined,
                    borderRadius: 8,
                    padding: "0 6px",
                  }}
                >
                  {k === marca ? "✓ " : ""}
                  {l}
                </div>
              ))}
            </div>
          </Burbuja>
        ) : null}
      </>
    );
  } else {
    const correccion = "Las conchas van a 180 °C y se sacan cuando doran.";
    const t0 = INICIO[7] + 0.4;
    const t1 = finDe(7) - 0.2;
    const llega = finDe(7) + 0.6;
    escribe = t > t0 && t < t1;
    cuerpo = (
      <>
        <Burbuja yo>{teclea(correccion, t, t0, t1)}</Burbuja>
        {t > finDe(7) && t < llega ? <Puntos t={t} /> : null}
        {t > llega ? (
          <Burbuja color="#d3f9d8">
            <span>
              Tienes razón. Para conchas:{" "}
              <b style={{ color: VERDE }}>180 °C, de 15 a 18 minutos</b>, hasta
              que doren.
            </span>
          </Burbuja>
        ) : null}
      </>
    );
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 40%, #ffa94d 0%, #d9480f 70%)",
        }}
      />
      {/* luces desenfocadas de la panadería */}
      {[
        [120, 260, 110, "#ffe066"],
        [930, 420, 150, "#ffd8a8"],
        [80, 1500, 160, "#ffc078"],
        [980, 1400, 120, "#fff3bf"],
      ].map(([x, y, r, c], k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: (x as number) - (r as number),
            top: (y as number) - (r as number),
            width: (r as number) * 2,
            height: (r as number) * 2,
            borderRadius: "50%",
            background: c as string,
            opacity: 0.35,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 296,
          width: 720,
          height: 830,
          background: "#212529",
          borderRadius: 56,
          border: `7px solid ${TINTA}`,
          boxShadow: `12px 12px 0 rgba(0,0,0,0.35)`,
          padding: 18,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 40,
            overflow: "hidden",
            background: "#f1f3f5",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              background: "#212529",
              color: "#ffffff",
              padding: "14px 24px",
              fontFamily: "Poppins",
              fontWeight: 800,
              fontSize: 34,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>💬 ChatGPT</span>
            {recreacion ? (
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 22,
                  background: "#495057",
                  padding: "4px 10px",
                  borderRadius: 8,
                }}
              >
                Recreación
              </span>
            ) : null}
          </div>
          <div
            style={{
              flex: 1,
              padding: "18px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              fontFamily: "Poppins",
              overflow: "hidden",
            }}
          >
            {cuerpo}
          </div>
          {escribe || (t > 9 && t < palabra(2, "listo", 5.8)) ? (
            <Teclado t={t} escribe={escribe} />
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= Utilería que salta en la cocina ("me trae cualquier cosa") ================= */

const Antojo: React.FC<{
  tipo: number;
  x: number;
  y: number;
  en: number;
  t: number;
}> = ({ tipo, x, y, en, t }) => {
  const k = clamp01((t - en) / 0.35);
  if (k <= 0) return null;
  const e =
    k < 1
      ? 1.25 * Math.sin(k * Math.PI * 0.75)
      : 1 + Math.sin((t - en) * 6) * 0.03;
  const tr = {
    stroke: TINTA,
    strokeWidth: 6,
    strokeLinejoin: "round" as const,
  };
  return (
    <g
      transform={`translate(${x} ${y - 60 * k}) scale(${e}) rotate(${Math.sin((t - en) * 4) * 8})`}
    >
      {tipo === 0 ? (
        <g>
          <circle r={62} fill="#d08a3e" {...tr} />
          <circle r={56} fill="#ff6fa3" {...tr} strokeWidth={4} />
          <circle r={20} fill="#fff4e6" {...tr} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={Math.cos(i) * 38 - 4}
              y={Math.sin(i) * 38 - 9}
              width={8}
              height={18}
              rx={4}
              fill={["#ffd43b", "#74c0fc", "#8ce99a"][i % 3]}
              transform={`rotate(${i * 50} ${Math.cos(i) * 38} ${Math.sin(i) * 38})`}
            />
          ))}
        </g>
      ) : tipo === 1 ? (
        <g>
          <ellipse rx={80} ry={40} fill="#e0a050" {...tr} />
          <path
            d="M-30 -20 Q0 -40 30 -20"
            fill="none"
            stroke="#fff3d6"
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
      ) : tipo === 2 ? (
        <g>
          <circle r={56} fill="#c98a4b" {...tr} />
          {[
            [-20, -14],
            [16, -22],
            [8, 16],
            [-24, 20],
            [28, 10],
          ].map(([a, b], i) => (
            <circle key={i} cx={a} cy={b} r={8} fill="#4a2a16" />
          ))}
        </g>
      ) : (
        <g>
          <path d="M-60 40 L60 40 L60 -10 L-60 -40 Z" fill="#fff0f6" {...tr} />
          <path
            d="M-60 -40 L60 -10 L60 6 L-60 -22 Z"
            fill="#e64980"
            {...tr}
            strokeWidth={4}
          />
          <circle
            cx={-30}
            cy={-50}
            r={14}
            fill={ROJO}
            {...tr}
            strokeWidth={4}
          />
        </g>
      )}
      <text
        x={70}
        y={-50}
        fontFamily="Poppins"
        fontWeight={900}
        fontSize={60}
        fill="#ffffff"
        stroke={TINTA}
        strokeWidth={4}
        paintOrder="stroke"
      >
        ?
      </text>
    </g>
  );
};

/* ================= Subtítulos ================= */

const Subtitulo: React.FC<{ t: number }> = ({ t }) => {
  const { i, s } = frase(t);
  const ps = D.palabras[`q${i + 1}`] ?? [];
  if (s > DUR[`q${i + 1}`] + 0.25) return null;
  let k = ps.findIndex((p) => p.t1 > s);
  if (k < 0) k = ps.length - 1;
  const bloques: number[][] = [];
  let actual: number[] = [];
  let largo = 0;
  ps.forEach((p, j) => {
    if (actual.length && largo + p.w.length > 26) {
      bloques.push(actual);
      actual = [];
      largo = 0;
    }
    actual.push(j);
    largo += p.w.length + 1;
    if (/[.!?…]$/.test(p.w) && largo > 12) {
      bloques.push(actual);
      actual = [];
      largo = 0;
    }
  });
  if (actual.length) bloques.push(actual);
  const bloque = bloques.find((b) => b.includes(k)) ?? [];
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        width: 820,
        top: 1150,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "rgba(20,14,10,0.85)",
          border: `4px solid ${TINTA}`,
          borderRadius: 18,
          padding: "6px 20px",
          fontFamily: "Poppins",
          fontWeight: 800,
          fontSize: 44,
          color: "#ffffff",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {bloque.map((j) => (
          <span key={j} style={{ color: j === k ? C.yellow : "#ffffff" }}>
            {ps[j].w}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ================= Escena con cámara ================= */

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { p, u, dt } = planoEn(t);
  if (p.fondo === "celular") {
    const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
    return (
      <AbsoluteFill
        style={{ transform: `scale(${z})`, transformOrigin: "470px 720px" }}
      >
        <CelularGrande t={t} />
      </AbsoluteFill>
    );
  }
  const fondo = p.fondo;
  const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
  const foco = p.foco ?? f1(540, 1300);
  const fx = foco[0][0] + (foco[1][0] - foco[0][0]) * suave(u);
  const fy = foco[0][1] + (foco[1][1] - foco[0][1]) * suave(u);
  const amp = (p.sacude ?? 0) * Math.max(0, 1 - dt / 0.5);
  const jx = Math.sin(t * 61) * amp;
  const jy = Math.cos(t * 47) * amp;
  const tx = PANTALLA[0] - fx * z + jx;
  const ty = PANTALLA[1] - fy * z + jy;

  // Don Ernesto: puesto del escenario, entrada caminando, salida por la puerta en la calle
  const base = PUESTO[fondo];
  let x = base.x;
  let y = base.y;
  let w = base.w;
  let paso = 0;
  if (p.entra) {
    const k = suave(dt / 0.8);
    x += p.entra * (1 - k);
    if (k < 1) paso = Math.abs(Math.sin(dt * 13)) * 22;
  }
  if (fondo === "calle" && t < 74.5) {
    // sale por la puerta y camina hacia la cámara
    const k = suave((t - 72.9) / 1.0);
    const e = 0.62 + 0.38 * k;
    w = base.w * e;
    x = 540 - w / 2;
    y = 1700 - w * 1.5 + (base.y + base.w * 1.5 - 1700) * k;
    if (k < 1) paso = Math.abs(Math.sin((t - 72.9) * 12)) * 14;
  }
  const [kt, gesto, pose, mirada = [0, 0], inclina = 0] = claveEn(t);
  const { i, s } = frase(t);
  const boca = D.boca[`q${i + 1}`]?.[Math.round(s * 30)] ?? 0;
  const parp = t % 3.3 < 0.12 ? 1 - Math.abs((t % 3.3) - 0.06) / 0.06 : 0;
  // pequeño estirón cada vez que cambia de gesto
  const estiron = 1 + 0.05 * Math.max(0, 1 - (t - kt) / 0.15);
  const brinco =
    gesto === "asustado"
      ? Math.max(0, Math.sin(Math.min(1, (t - kt) / 0.35) * Math.PI)) * 60
      : 0;
  const vaiven = Math.sin(t * 1.6) * 6;
  const cabeza =
    Math.sin(t * 1.3) * 2 +
    boca * 3 +
    (gesto === "duda" ? -6 : gesto === "orgulloso" ? 4 : 0);

  const tostado =
    fondo === "horno" && t < 58.2 ? clamp01((t - QUEMA - 0.6) / 3.0) : 0;
  const humo =
    fondo === "horno" && t < 58.2 ? clamp01((t - QUEMA - 0.6) / 2.0) : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translate(${tx}px, ${ty}px) scale(${z})`,
          transformOrigin: "0 0",
        }}
      >
        {fondo === "mostrador" ? (
          <FondoMostrador />
        ) : fondo === "cocina" ? (
          <FondoCocina />
        ) : fondo === "horno" ? (
          <FondoHorno
            tostado={tostado}
            humo={humo}
            t={t}
            brasa={t < 58.2 ? 1 : 0.6}
          />
        ) : (
          <FondoCalle t={t} />
        )}
        {p.sin ? null : (
          <div
            style={{
              position: "absolute",
              left: x + vaiven,
              top: y - paso - brinco,
              transform: `scaleY(${estiron})`,
              transformOrigin: `${w / 2}px ${w * 1.5}px`,
            }}
          >
            <DonErnesto
              gesto={gesto}
              pose={pose}
              mirada={mirada}
              cabeza={cabeza}
              inclina={inclina + (paso ? Math.sin(t * 13) * 3 : 0)}
              boca={boca}
              parpado={parp}
              t={t}
              ancho={w}
            />
          </div>
        )}
        {fondo === "mostrador" ? <FrenteMostrador /> : null}
        {fondo === "cocina" ? <FrenteCocina /> : null}
        {fondo === "cocina" && t >= 22.8 && t < 25.9 ? (
          <Mundo>
            {[0, 1, 2, 3].map((k) => (
              <Antojo
                key={k}
                tipo={k}
                x={[130, 330, 750, 930][k]}
                y={1660}
                en={palabra(4, "trae", 4.0) - 0.15 + k * 0.28}
                t={t}
              />
            ))}
          </Mundo>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ================= Textos encima ================= */

const Encima: React.FC<{ t: number }> = ({ t }) => {
  if (t < INICIO[1])
    return (
      <Pregunta texto="¿Puede la IA hornear mejor que un panadero?" t={t} />
    );
  // la respuesta absurda, pequeñita arriba, mientras reacciona
  if (t >= INICIO[2] && t < 18.3)
    return (
      <div
        style={{
          position: "absolute",
          left: 70,
          width: 800,
          top: 300,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Caja
          style={{
            padding: "10px 18px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 32,
            fontWeight: 700,
          }}
        >
          <svg width={80} height={74} viewBox="-60 -50 120 120">
            <ConchaMar x={0} y={0} w={110} />
          </svg>
          <span>
            “moluscos marinos” <span style={{ color: ROJO }}>✗</span>
          </span>
        </Caja>
      </div>
    );
  if (t >= 25.9 && t < INICIO[4]) {
    const chips = ["¿cuál?", "¿cuánto?", "¿cómo?"];
    const tiempos = [
      palabra(4, "cuál", 6.2),
      palabra(4, "cuánto", 6.5),
      palabra(4, "cómo", 7.1),
    ];
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          width: 820,
          top: 310,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Caja style={{ padding: "10px 22px", fontWeight: 900, fontSize: 42 }}>
          Como a un aprendiz nuevo:
        </Caja>
        <div style={{ display: "flex", gap: 16 }}>
          {chips.map((c, k) => {
            const p = suave((t - tiempos[k]) / 0.2);
            return (
              <div
                key={c}
                style={{
                  transform: `scale(${0.6 + 0.4 * p}) rotate(${(k - 1) * 4}deg)`,
                  opacity: p,
                }}
              >
                <Caja
                  fondo={[C.yellow, "#74c0fc", "#ff8787"][k]}
                  style={{ padding: "8px 18px", fontWeight: 900, fontSize: 48 }}
                >
                  {c}
                </Caja>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  if (t >= QUEMA && t < INICIO[7])
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          width: 820,
          top: 310,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Caja
          fondo={ROJO}
          style={{
            padding: "8px 22px",
            fontWeight: 900,
            fontSize: 50,
            color: "#ffffff",
            transform: `rotate(-3deg) scale(${1 + 0.15 * Math.max(0, 1 - (t - QUEMA) / 0.25)})`,
          }}
        >
          230 °C · 30 min
        </Caja>
      </div>
    );
  if (t >= 70.0 && t < INICIO[9]) {
    const a = suave((t - palabra(9, "pedirle", 3.9)) / 0.2);
    const b = suave((t - palabra(9, "corregirle", 5.2)) / 0.2);
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          width: 820,
          top: 310,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ opacity: a, transform: `scale(${0.7 + 0.3 * a})` }}>
          <Caja
            fondo={C.yellow}
            style={{ padding: "8px 22px", fontWeight: 900, fontSize: 46 }}
          >
            ✓ saber pedirle
          </Caja>
        </div>
        <div style={{ opacity: b, transform: `scale(${0.7 + 0.3 * b})` }}>
          <Caja
            fondo="#8ce99a"
            style={{ padding: "8px 22px", fontWeight: 900, fontSize: 46 }}
          >
            ✓ saber corregirle
          </Caja>
        </div>
      </div>
    );
  }
  if (t >= INICIO[9]) {
    const no = palabra(10, "no", 1.6);
    return t < no ? (
      <Pregunta texto="¿Le ganó la IA?" size={66} t={t} />
    ) : (
      <Pregunta texto="No le ganó: le ayudó" size={66} fondo="#8ce99a" t={t} />
    );
  }
  return null;
};

/* ================= Composición ================= */

const musicaVol = (f: number) => {
  const t = f / 30;
  let v = 0.11;
  for (const c of [ERROR1, QUEMA])
    if (t > c - 0.02 && t < c + 2.2) v *= clamp01((t - c - 1.2) / 1.0);
  // baja un poco en el momento de duda ("¿Me habrá ganado?")
  if (t > 46.4 && t < 48.4) v *= 0.5;
  return v;
};

export const ConchasV2Corto: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cambios = PLANOS.filter(
    (p, k) =>
      k > 0 &&
      p.fondo !== PLANOS[k - 1].fondo &&
      p.fondo !== "celular" &&
      PLANOS[k - 1].fondo !== "celular",
  ).map((p) => p.t0);
  return (
    <AbsoluteFill style={{ background: "#d4561c" }}>
      <Escena t={t} />
      <Encima t={t} />
      <Subtitulo t={t} />
      <Audio src={staticFile("music-acustica.wav")} volume={musicaVol} />
      {Array.from({ length: N }).map((_, k) => (
        <Sequence
          key={k}
          from={Math.round(INICIO[k] * 30)}
          durationInFrames={Math.ceil((DUR[`q${k + 1}`] + 0.1) * 30)}
        >
          <Audio src={staticFile(`voz/${S}/q${k + 1}.wav`)} />
        </Sequence>
      ))}
      {[ERROR1, QUEMA].map((c) => (
        <Sequence key={c} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("error.wav")} volume={0.5} />
        </Sequence>
      ))}
      {[finDe(4) + 0.6, finDe(7) + 0.6].map((c) => (
        <Sequence key={c} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("ding.wav")} volume={0.28} />
        </Sequence>
      ))}
      {[...cambios, 7.0].map((c) => (
        <Sequence key={`w${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.22} />
        </Sequence>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <Sequence
          key={`p${k}`}
          from={Math.round((palabra(4, "trae", 4.0) - 0.15 + k * 0.28) * 30)}
          durationInFrames={15}
        >
          <Audio src={staticFile("pop.wav")} volume={0.3} />
        </Sequence>
      ))}
      {[
        [palabra(2, "escribo", 2.6) + 0.4, palabra(2, "listo", 5.8) - 0.2],
        [INICIO[4] + 0.3, finDe(4) - 0.15],
        [INICIO[7] + 0.4, finDe(7) - 0.2],
      ].map(([a, b]) => (
        <Sequence
          key={`t${a}`}
          from={Math.round(a * 30)}
          durationInFrames={Math.round((b - a) * 30)}
        >
          <Audio src={staticFile("tick.wav")} volume={0.12} loop />
        </Sequence>
      ))}
      <Sequence
        from={Math.round(palabra(10, "no", 1.6) * 30)}
        durationInFrames={20}
      >
        <Audio src={staticFile("pop.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
