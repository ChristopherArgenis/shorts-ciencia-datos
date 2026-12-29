import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, MONO } from "../../kit/theme";
import { DonErnesto, type Gesto, type Pose } from "../../kit/personajes/DonErnesto";
import {
  caraDe,
  type Escenario,
  FondoBiblioteca,
  FondoCalle,
  FondoCocina,
  FondoHorno,
  FondoMostrador,
  FrenteBiblioteca,
  FrenteCocina,
  FrenteMostrador,
  PUESTO,
} from "../../kit/personajes/Escenarios";
import { BolilloPan } from "../../kit/personajes/Panaderia";
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern3.json";

// Don Ernesto aprende IA #3 · "¿Puede la IA hacer un pan?"
// Le encargan cien bolillos y le pide a la IA que hornee por él: le contesta con una receta (los bolillos no salen del celular).
// La receta dice 20 min a 200 °C, pero su horno de 1970 calienta como volcán: a los 15 min la nariz le avisa y salen perfectos.
// Manda una foto: la IA dice que se ven doraditos, pero que no puede saber cómo están por dentro; luego le da el truco del
// golpecito (si suena hueco, ya está), el mismo que le enseñó su abuelo. Lo sabe porque lo leyó: aprendió de lo que la gente
// escribe, pero no tiene nariz, ni manos, ni conoce su horno. Respuesta al final: te da la receta y los trucos; el pan lo hacen
// tus manos. Los mensajes del chat son recreación. Mismo estilo que el #2: cámara 2D, fondos que cambian, gestos por frase.
// Reglas de la serie: pregunta en los primeros 5 s, giro cada ≤ 20 s, respuesta al final. Zona segura: x 48–888 · y 288–1248.

const S = "ern3" as const;
const DUR = duraciones[S] as Record<string, number>;
const D = datos as unknown as {
  boca: Record<string, number[]>;
  palabras: Record<string, { w: string; t0: number; t1: number }[]>;
};
const TINTA = "#1d1510";
const ROJO = "#e03131";
const N = 10;
const PAUSA = [0.3, 0.25, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.6];
const INICIO: number[] = [];
{
  let t = 0;
  for (let i = 0; i < N; i++) {
    INICIO.push(t);
    t += DUR[`q${i + 1}`] + PAUSA[i];
  }
  INICIO.push(t);
}
export const TOTAL_ERN3 = Math.ceil(INICIO[N] * 30);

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
const en = (q: number, s: number) => INICIO[q - 1] + s;
const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ]/g, "");
/** segundo absoluto en que empieza la n-ésima palabra de la frase q que empieza con `pre` (o `def` si no aparece) */
const palabra = (q: number, pre: string, def: number, n = 0) => {
  const exacta = pre.startsWith("=");
  const ps = (D.palabras[`q${q}`] ?? []).filter((w) => (exacta ? norm(w.w) === norm(pre.slice(1)) : norm(w.w).startsWith(norm(pre))));
  return INICIO[q - 1] + (ps[n] ? ps[n].t0 : def);
};

// momentos clave
const T = {
  pense: palabra(1, "y", 1.9),
  podra: palabra(1, "podra", 5.6),
  teclea1: [en(2, 0.45), palabra(2, "listo", 2.4) - 0.15] as const,
  respuesta: palabra(2, "me", 3.0),
  receta: palabra(2, "receta", 4.3),
  pero3: palabra(3, "pero", 2.6),
  amasar: palabra(3, "pues", 5.4),
  horno: palabra(4, "pero", 3.6),
  volcan: palabra(4, "volcan", 6.5),
  nariz: palabra(5, "nariz", 1.6),
  ya: palabra(5, "ya", 2.4),
  saque: palabra(5, "los", 2.9),
  sihago: palabra(5, "si", 5.0),
  queman: palabra(5, "queman", 6.4),
  teclea2: [palabra(6, "ya", 1.2), palabra(6, "y", 2.0)] as const,
  dijo: palabra(6, "se", 2.8),
  honesta: palabra(6, "honesta", 7.0) - 0.3,
  dale: palabra(7, "dale", 1.2),
  hueco: palabra(7, "si", 2.6),
  orale: palabra(7, "orale", 4.2),
  abuelo: palabra(7, "ese", 5.0),
  leyo: palabra(8, "porque", 3.0),
  miles: palabra(8, "miles", 4.0),
  pero9: palabra(9, "pero", 3.4),
  nariz9: palabra(9, "nariz", 4.2),
  manos9: palabra(9, "manos", 4.8),
  horno9: palabra(9, "sabe", 5.4),
  no: palabra(10, "no", 2.0),
  te: palabra(10, "te", 2.6),
  manos: palabra(10, "pero", 5.6),
};
const ERROR1 = T.queman;
const ERROR2 = T.pero9;

/* ================= Gestos y poses ================= */

type Clave = [number, Gesto, Pose, [number, number]?, number?];
const CLAVES: Clave[] = [
  [0, "sorprendido", "celular", [0, 0.8]],
  [palabra(1, "bolillos", 1.0), "risa", "abiertos"],
  [T.pense, "duda", "pensando", [0.5, -0.6]],
  [T.podra, "curioso", "celular", [0, 0.8], 5],
  [INICIO[1], "curioso", "celular", [0, 0.9], 4],
  [T.receta, "sorprendido", "abiertos"],
  [INICIO[2], "duda", "celular", [0, 0.8]],
  [T.pero3, "enojado", "celular", [0, 0.6], -4],
  [palabra(3, "celular", 4.2), "risa", "abiertos"],
  [T.amasar, "orgulloso", "rodillo"],
  [INICIO[3], "duda", "pensando", [-0.6, -0.4]],
  [T.horno, "orgulloso", "senala", [-0.8, 0]],
  [T.volcan, "asustado", "abiertos"],
  [INICIO[4], "curioso", "jarras", [-0.8, -0.2]],
  [T.ya, "sorprendido", "senala"],
  [T.saque, "orgulloso", "bolillos"],
  [palabra(5, "perfectos", 4.0), "risa", "bolillos"],
  [INICIO[5], "curioso", "celular", [0, 0.8], 4],
  [T.honesta, "risa", "abiertos"],
  [INICIO[6], "curioso", "celular", [0, 0.8]],
  [T.hueco, "curioso", "toca", [-0.3, 0.3], 4],
  [T.orale, "sorprendido", "toca"],
  [T.abuelo, "orgulloso", "abiertos"],
  [INICIO[7], "duda", "pensando", [0.5, -0.6]],
  [T.leyo, "curioso", "libro", [0, 0.7], 4],
  [T.miles, "sorprendido", "abiertos"],
  [INICIO[8], "orgulloso", "senala"],
  [T.pero9, "duda", "jarras", [0.3, 0]],
  [T.nariz9, "risa", "abiertos"],
  [T.horno9, "orgulloso", "jarras"],
  [INICIO[9], "curioso", "bolillos", [0.3, 0]],
  [T.no, "orgulloso", "bolillos"],
  [T.manos, "risa", "bolillos"],
];
const claveEn = (t: number) => {
  let k = 0;
  while (k < CLAVES.length - 1 && t >= CLAVES[k + 1][0]) k++;
  return CLAVES[k];
};

/* ================= Planos y cámara ================= */

type Fondo = Escenario | "celular";
type Plano = { t0: number; fondo: Fondo; z: [number, number]; foco?: [[number, number], [number, number]]; sacude?: number; entra?: number; sale?: number; sin?: boolean; tiembla?: boolean };
const CARA = caraDe(PUESTO.mostrador);
const CARA_H = caraDe(PUESTO.horno);
const f1 = (x: number, y: number): [[number, number], [number, number]] => [
  [x, y],
  [x, y],
];
const PLANOS: Plano[] = [
  { t0: 0, fondo: "mostrador", z: [1.0, 1.1], foco: f1(540, 1420) },
  { t0: T.pense, fondo: "mostrador", z: [1.6, 1.7], foco: f1(CARA[0], CARA[1]) },
  { t0: T.podra, fondo: "mostrador", z: [1.2, 1.3], foco: f1(540, 1360) },
  { t0: INICIO[1], fondo: "celular", z: [1.0, 1.06] },
  { t0: T.receta, fondo: "mostrador", z: [1.85, 1.95], foco: f1(CARA[0], CARA[1]), sacude: 10 },
  { t0: INICIO[2], fondo: "celular", z: [1.04, 1.12] },
  { t0: T.pero3, fondo: "mostrador", z: [1.3, 1.35], foco: f1(540, 1380), tiembla: true },
  { t0: T.amasar, fondo: "cocina", z: [0.95, 1.05], foco: f1(540, 1420), entra: 760 },
  { t0: INICIO[3], fondo: "horno", z: [1.0, 1.08], foco: f1(330, 1060), sin: true },
  { t0: T.horno, fondo: "horno", z: [0.95, 1.0], foco: f1(560, 1160) },
  { t0: T.volcan, fondo: "horno", z: [1.05, 1.1], foco: f1(600, 1180), sacude: 16 },
  { t0: INICIO[4], fondo: "horno", z: [1.0, 1.1], foco: f1(560, 1160) },
  { t0: T.ya, fondo: "horno", z: [1.7, 1.8], foco: f1(CARA_H[0], CARA_H[1]), sacude: 12 },
  { t0: T.saque, fondo: "cocina", z: [1.2, 1.3], foco: f1(540, 1400) },
  { t0: T.sihago, fondo: "horno", z: [1.05, 1.2], foco: f1(330, 1060), sin: true },
  { t0: INICIO[5], fondo: "celular", z: [1.0, 1.08] },
  { t0: T.honesta, fondo: "mostrador", z: [1.7, 1.8], foco: f1(CARA[0], CARA[1]), sacude: 6 },
  { t0: INICIO[6], fondo: "celular", z: [1.04, 1.1] },
  { t0: T.hueco, fondo: "cocina", z: [1.45, 1.55], foco: f1(540, 1330) },
  { t0: T.orale, fondo: "cocina", z: [1.9, 2.0], foco: f1(CARA[0], CARA[1] + 20), sacude: 12 },
  { t0: T.abuelo, fondo: "cocina", z: [1.15, 1.25], foco: f1(540, 1380) },
  { t0: INICIO[7], fondo: "biblioteca", z: [0.95, 1.05], foco: f1(540, 1420), entra: -760 },
  { t0: T.leyo, fondo: "biblioteca", z: [1.35, 1.45], foco: f1(540, 1360) },
  { t0: T.miles, fondo: "biblioteca", z: [1.0, 0.9], foco: f1(540, 1380) },
  { t0: INICIO[8], fondo: "mostrador", z: [1.0, 1.1], foco: f1(540, 1420) },
  { t0: T.pero9, fondo: "mostrador", z: [1.1, 1.15], foco: f1(540, 1130) },
  { t0: INICIO[9], fondo: "calle", z: [0.85, 0.9], foco: f1(540, 1250) },
  { t0: T.no, fondo: "calle", z: [1.0, 1.1], foco: f1(540, 1330) },
  { t0: T.manos, fondo: "calle", z: [1.05, 1.12], foco: f1(540, 1240) },
];
const planoEn = (t: number) => {
  let k = 0;
  while (k < PLANOS.length - 1 && t >= PLANOS[k + 1].t0) k++;
  const fin = k < PLANOS.length - 1 ? PLANOS[k + 1].t0 : INICIO[N];
  return { p: PLANOS[k], u: (t - PLANOS[k].t0) / (fin - PLANOS[k].t0), dt: t - PLANOS[k].t0, fin };
};
const PANTALLA: [number, number] = [468, 760];

/* ================= Piezas 2D ================= */

const Caja: React.FC<{ children: React.ReactNode; fondo?: string; style?: React.CSSProperties }> = ({ children, fondo = "#ffffff", style }) => (
  <div style={{ background: fondo, border: `6px solid ${TINTA}`, borderRadius: 28, boxShadow: `9px 9px 0 ${TINTA}`, fontFamily: "Poppins", color: TINTA, ...style }}>{children}</div>
);

const Pregunta: React.FC<{ texto: string; size?: number; fondo?: string; t?: number; top?: number }> = ({ texto, size = 58, fondo = C.yellow, t = 1, top = 300 }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", justifyContent: "center" }}>
    <Caja fondo={fondo} style={{ padding: "14px 26px", fontWeight: 900, fontSize: size, lineHeight: 1.08, textAlign: "center", transform: `rotate(${-2 + Math.sin(t * 2) * 0.8}deg)` }}>
      {texto}
    </Caja>
  </div>
);

const Aparece: React.FC<{ en: number; t: number; children: React.ReactNode }> = ({ en, t, children }) => {
  const p = suave((t - en) / 0.2);
  if (p <= 0) return null;
  return <div style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>{children}</div>;
};

const Burbuja: React.FC<{ yo?: boolean; children: React.ReactNode; color?: string; size?: number }> = ({ yo, children, color, size = 34 }) => (
  <div style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "92%" }}>
    <div style={{ background: color ?? (yo ? "#1c7ed6" : "#ffffff"), color: yo ? "#ffffff" : TINTA, border: `4px solid ${TINTA}`, borderRadius: 22, padding: "10px 18px", fontSize: size, fontWeight: yo ? 700 : 600, lineHeight: 1.25 }}>
      {children}
    </div>
  </div>
);

const Puntos: React.FC<{ t: number }> = ({ t }) => (
  <Burbuja>
    <span style={{ letterSpacing: 6, fontWeight: 900 }}>
      {[0, 1, 2].map((k) => (
        <span key={k} style={{ opacity: 0.3 + 0.7 * (Math.sin(t * 10 - k) > 0 ? 1 : 0) }}>
          •
        </span>
      ))}
    </span>
  </Burbuja>
);

const teclea = (texto: string, t: number, t0: number, t1: number) => texto.slice(0, Math.round(texto.length * clamp01((t - t0) / (t1 - t0))));
const Marca: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ background: on ? C.yellow : undefined, borderRadius: 6, padding: on ? "0 4px" : 0, fontWeight: on ? 900 : undefined }}>{children}</span>
);

const Teclado: React.FC<{ t: number; escribe: boolean }> = ({ t, escribe }) => {
  const filas = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
  const tecla = Math.floor(t * 7);
  const fx = 60 + ((tecla * 137) % 520);
  const fy = 30 + ((tecla * 61) % 3) * 64;
  const baja = escribe ? Math.abs(Math.sin(t * 22)) : 1;
  return (
    <div style={{ position: "relative", height: 220, background: "#ced4da", borderTop: `4px solid ${TINTA}` }}>
      {filas.map((f, r) => (
        <div key={f} style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: r === 0 ? 14 : 8 }}>
          {f.split("").map((c) => (
            <div key={c} style={{ width: 52, height: 56, background: "#ffffff", borderRadius: 8, border: "2px solid #868e96", fontFamily: "Poppins", fontWeight: 600, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", color: TINTA }}>
              {c}
            </div>
          ))}
        </div>
      ))}
      {escribe ? (
        <svg width={220} height={420} viewBox="0 0 220 420" style={{ position: "absolute", left: fx - 50, top: fy - 6 - baja * 26, overflow: "visible" }}>
          <path d="M40 30 C40 6 90 6 90 30 L96 220 C130 230 180 260 200 420 L0 420 C10 300 20 250 40 220 Z" fill="#f4c39a" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
          <path d="M50 34 C50 20 80 20 80 34 L80 60 L50 60 Z" fill="#fde2cc" stroke={TINTA} strokeWidth={4} />
          <path d="M45 130 Q65 120 88 130 M48 170 Q66 160 90 170" fill="none" stroke="#e3a477" strokeWidth={5} strokeLinecap="round" />
        </svg>
      ) : null}
    </div>
  );
};

const FondoDesenfocado: React.FC<{ color?: [string, string] }> = ({ color = ["#ffa94d", "#d9480f"] }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${color[0]} 0%, ${color[1]} 70%)` }} />
    {[
      [120, 260, 110, "#ffe066"],
      [930, 420, 150, "#ffd8a8"],
      [80, 1500, 160, "#ffc078"],
      [980, 1400, 120, "#fff3bf"],
    ].map(([x, y, r, c], k) => (
      <div key={k} style={{ position: "absolute", left: (x as number) - (r as number), top: (y as number) - (r as number), width: (r as number) * 2, height: (r as number) * 2, borderRadius: "50%", background: c as string, opacity: 0.35 }} />
    ))}
  </>
);

const Receta: React.FC<{ marca: boolean; corta: boolean }> = ({ marca, corta }) => (
  <Burbuja size={corta ? 28 : 34}>
    ¡Claro! Aquí tienes la receta 🥖
    <div style={{ fontSize: corta ? 24 : 30, lineHeight: 1.35, marginTop: 6 }}>
      • 1 kg de harina · 600 ml de agua
      <br />• 20 g de sal · 10 g de levadura
      <br />• Amasa, deja crecer y forma los bolillos
      <br />• Hornea <Marca on={marca}>20 min a 200 °C</Marca>
    </div>
  </Burbuja>
);

/** La "foto" que manda Don Ernesto: tres bolillos en la charola. */
const Foto: React.FC = () => (
  <div style={{ alignSelf: "flex-end", border: `4px solid ${TINTA}`, borderRadius: 18, overflow: "hidden", background: "#1c7ed6", padding: 8 }}>
    <svg width={300} height={170} viewBox="-150 -95 300 170" style={{ display: "block", background: "#5c2214", borderRadius: 12 }}>
      <rect x={-140} y={30} width={280} height={22} rx={8} fill="#adb5bd" stroke={TINTA} strokeWidth={5} />
      {[-85, 0, 85].map((x, k) => (
        <BolilloPan key={x} x={x} y={-2 - (k % 2) * 8} w={92} />
      ))}
    </svg>
  </div>
);

/** El celular en primer plano: la plática con la IA (las respuestas son recreación). */
const CelularGrande: React.FC<{ t: number }> = ({ t }) => {
  let escribe = false;
  const globos: React.ReactNode[] = [];
  if (t < INICIO[5]) {
    const [a1, b1] = T.teclea1;
    escribe = t > a1 && t < b1;
    globos.push(
      <Burbuja key="p1" yo>
        {teclea("Hazme cien bolillos 🙏", t, a1, b1) || "…"}
      </Burbuja>,
    );
    if (t > b1 && t < T.respuesta) globos.push(<Puntos key="d1" t={t} />);
    if (t > T.respuesta) globos.push(<Receta key="r1" marca={t >= INICIO[2] + 0.6} corta={false} />);
  } else {
    const [a2, b2] = T.teclea2;
    escribe = t > a2 && t < b2;
    if (t < INICIO[6]) globos.push(<Foto key="f" />);
    globos.push(
      <Burbuja key="p2" yo>
        {teclea("¿Ya están?", t, a2, b2) || "…"}
      </Burbuja>,
    );
    if (t > b2 && t < T.dijo) globos.push(<Puntos key="d2" t={t} />);
    if (t > T.dijo)
      globos.push(
        <Burbuja key="r2" size={t >= INICIO[6] ? 28 : 32}>
          Se ven doraditos 👌 pero <b>no puedo saber cómo están por dentro.</b>
        </Burbuja>,
      );
    if (t >= INICIO[6] && t < T.dale) globos.push(<Puntos key="d3" t={t} />);
    if (t >= T.dale)
      globos.push(
        <Burbuja key="r3" color="#fff3bf">
          Dale un golpecito abajo: <b>si suena hueco, ya está.</b> 🔊
        </Burbuja>,
      );
  }
  return (
    <AbsoluteFill>
      <FondoDesenfocado />
      <div style={{ position: "absolute", left: 110, top: 296, width: 720, height: 830, background: "#212529", borderRadius: 56, border: `7px solid ${TINTA}`, boxShadow: `12px 12px 0 rgba(0,0,0,0.35)`, padding: 18 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 40, overflow: "hidden", background: "#f1f3f5", display: "flex", flexDirection: "column" }}>
          <div style={{ background: "#212529", color: "#ffffff", padding: "14px 24px", fontFamily: "Poppins", fontWeight: 800, fontSize: 34, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>💬 Chat con IA</span>
            <span style={{ fontFamily: MONO, fontSize: 22, background: "#495057", padding: "4px 10px", borderRadius: 8 }}>Recreación</span>
          </div>
          <div style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14, fontFamily: "Poppins", overflow: "hidden", justifyContent: "flex-end" }}>{globos}</div>
          {escribe ? <Teclado t={t} escribe /> : null}
        </div>
      </div>
    </AbsoluteFill>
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
    <div style={{ position: "absolute", left: 60, width: 820, top: 1150, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(20,14,10,0.85)", border: `4px solid ${TINTA}`, borderRadius: 18, padding: "6px 20px", fontFamily: "Poppins", fontWeight: 800, fontSize: 44, color: "#ffffff", textAlign: "center", whiteSpace: "nowrap" }}>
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

const tostadoEn = (t: number) => (t < T.sihago ? 0 : 0.25 + 0.7 * clamp01((t - T.sihago - 0.3) / 1.6));

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { p, u, dt, fin } = planoEn(t);
  const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
  if (p.fondo === "celular") {
    return (
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "470px 720px" }}>
        <CelularGrande t={t} />
      </AbsoluteFill>
    );
  }
  const fondo = p.fondo;
  const foco = p.foco ?? f1(540, 1300);
  const fx = foco[0][0] + (foco[1][0] - foco[0][0]) * suave(u);
  const fy = foco[0][1] + (foco[1][1] - foco[0][1]) * suave(u);
  const amp = (p.sacude ?? 0) * Math.max(0, 1 - dt / 0.5);
  const tx = PANTALLA[0] - fx * z + Math.sin(t * 61) * amp;
  const ty = PANTALLA[1] - fy * z + Math.cos(t * 47) * amp;

  const base = PUESTO[fondo];
  let x: number = base.x;
  let y: number = base.y;
  let w: number = base.w;
  let paso = 0;
  if (p.entra) {
    const k = suave(dt / 0.8);
    x += p.entra * (1 - k);
    if (k < 1) paso = Math.abs(Math.sin(dt * 13)) * 22;
  }
  if (p.sale) {
    const k = suave((t - (fin - 0.9)) / 0.9);
    x += p.sale * k;
    if (k > 0 && k < 1) paso = Math.abs(Math.sin(t * 13)) * 22;
  }
  if (fondo === "calle" && t < T.no) {
    const k = suave((t - INICIO[9]) / 1.0);
    const e = 0.62 + 0.38 * k;
    w = base.w * e;
    x = 540 - w / 2;
    y = 1700 - w * 1.5 + (base.y + base.w * 1.5 - 1700) * k;
    if (k < 1) paso = Math.abs(Math.sin((t - INICIO[9]) * 12)) * 14;
  }
  // sacude el celular buscando los bolillos
  const sacudeCel = p.tiembla ? Math.sin(t * 38) * 14 * Math.min(1, dt / 0.2) : 0;
  const [kt, gesto, pose, mirada = [0, 0], inclina = 0] = claveEn(t);
  const { i, s } = frase(t);
  const boca = D.boca[`q${i + 1}`]?.[Math.round(s * 30)] ?? 0;
  const parp = t % 3.3 < 0.12 ? 1 - Math.abs((t % 3.3) - 0.06) / 0.06 : 0;
  const estiron = 1 + 0.05 * Math.max(0, 1 - (t - kt) / 0.15);
  const brinco = gesto === "asustado" ? Math.max(0, Math.sin(Math.min(1, (t - kt) / 0.35) * Math.PI)) * 60 : 0;
  const vaiven = Math.sin(t * 1.6) * 6;
  const cabeza = Math.sin(t * 1.3) * 2 + boca * 3 + (gesto === "duda" ? -6 : gesto === "orgulloso" ? 4 : 0);
  const huele = fondo === "horno" && t >= INICIO[4] && t < T.ya;
  const tost = tostadoEn(t);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
        {fondo === "mostrador" ? (
          <FondoMostrador />
        ) : fondo === "cocina" ? (
          <FondoCocina />
        ) : fondo === "horno" ? (
          <FondoHorno pan="bolillos" tostado={tost} humo={t >= T.sihago ? clamp01((t - T.sihago - 0.6) / 0.6) : 0} t={t} brasa={t >= T.volcan && t < T.sihago ? 1 : 0.7} />
        ) : fondo === "biblioteca" ? (
          <FondoBiblioteca t={t} />
        ) : (
          <FondoCalle t={t} />
        )}
        {p.sin ? null : (
          <div style={{ position: "absolute", left: x + vaiven + sacudeCel, top: y - paso - brinco, transform: `scaleY(${estiron})`, transformOrigin: `${w / 2}px ${w * 1.5}px` }}>
            <DonErnesto gesto={gesto} pose={pose} mirada={huele ? [-0.8, -0.2] : mirada} cabeza={cabeza + (huele ? Math.sin(t * 7) * 4 : 0)} inclina={inclina + (paso ? Math.sin(t * 13) * 3 : 0) + (huele ? -5 : 0)} boca={boca} parpado={huele ? 0.85 : parp} t={t} ancho={w} />
          </div>
        )}
        {fondo === "mostrador" ? <FrenteMostrador /> : null}
        {fondo === "cocina" ? <FrenteCocina /> : null}
        {fondo === "biblioteca" ? <FrenteBiblioteca /> : null}
      </div>
    </AbsoluteFill>
  );
};

/* ================= Textos encima ================= */

/** Pedido que llega como notificación al inicio. */
const Notificacion: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 70, width: 800, top: 470 + (1 - suave(t / 0.2)) * -40 }}>
    <Caja style={{ padding: "12px 20px", display: "flex", gap: 16, alignItems: "center", fontSize: 32, fontWeight: 700 }}>
      <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#ffa8a8", border: `4px solid ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, flexShrink: 0 }}>👩</div>
      <div>
        <div style={{ fontSize: 24, color: "#868e96" }}>Doña Lupe · ahora</div>
        ¿Me hace 100 bolillos para mañana? 🎉
      </div>
    </Caja>
  </div>
);

const Sello: React.FC<{ t: number; en: number; texto: string; color?: string }> = ({ t, en: e, texto, color = ROJO }) => {
  if (t < e) return null;
  const k = 1 + 0.6 * Math.max(0, 1 - (t - e) / 0.2);
  return (
    <div style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-10deg) scale(${k})`, border: `10px solid ${color}`, color, borderRadius: 20, padding: "6px 30px", fontFamily: "Poppins", fontWeight: 900, fontSize: 96, background: "rgba(255,255,255,0.85)" }}>{texto}</div>
    </div>
  );
};

const Arriba: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 300, gap = 12 }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);

const Lista: React.FC<{ t: number }> = ({ t }) => (
  <Arriba gap={10}>
    <Caja fondo="#ffffff" style={{ padding: "8px 22px", fontWeight: 900, fontSize: 40, textAlign: "center" }}>
      aprendió de lo que la gente <span style={{ color: "#1c7ed6" }}>escribe</span>
    </Caja>
    {(
      [
        [T.nariz9, "👃 nariz"],
        [T.manos9, "✋ manos"],
        [T.horno9, "🔥 tu horno"],
      ] as const
    ).map(([e, txt]) => (
      <Aparece key={txt} en={e} t={t}>
        <Caja fondo="#ffc9c9" style={{ padding: "6px 22px", fontWeight: 900, fontSize: 42 }}>
          {txt} <span style={{ color: ROJO }}>✗</span>
        </Caja>
      </Aparece>
    ))}
  </Arriba>
);

const Encima: React.FC<{ t: number }> = ({ t }) => {
  const out: React.ReactNode[] = [];
  if (t < INICIO[1]) {
    out.push(<Pregunta key="p" texto="¿Puede la IA hacer un pan?" t={t} />);
    if (t < T.pense) out.push(<Notificacion key="n" t={t} />);
  }
  if (t >= T.receta && t < INICIO[2]) out.push(<Pregunta key="r" texto="¿…una receta? 🤨" size={62} fondo="#ffffff" t={t} />);
  if (t >= T.pero3 && t < T.amasar) out.push(<Pregunta key="c" texto="Bolillos que salieron del celular: 0" size={46} fondo={C.yellow} t={t} />);
  if (t >= INICIO[3] && t < T.horno)
    out.push(
      <Arriba key="rc">
        <Caja fondo="#ffffff" style={{ padding: "10px 24px", fontWeight: 900, fontSize: 50 }}>
          Receta: 20 min · 200 °C
        </Caja>
      </Arriba>,
    );
  if (t >= T.horno && t < INICIO[4])
    out.push(
      <Arriba key="ho">
        <Caja fondo={t >= T.volcan ? ROJO : C.yellow} style={{ padding: "10px 24px", fontWeight: 900, fontSize: 48, color: t >= T.volcan ? "#ffffff" : TINTA }}>
          {t >= T.volcan ? "Horno de 1970 = volcán 🌋" : "Su horno: modelo 1970"}
        </Caja>
      </Arriba>,
    );
  if (t >= INICIO[4] && t < T.ya)
    out.push(
      <Arriba key="tm">
        <Caja fondo="#ffffff" style={{ padding: "10px 24px", fontWeight: 900, fontSize: 60, fontFamily: MONO }}>
          ⏱ {String(Math.min(15, 13 + Math.floor((t - INICIO[4]) * 1.2))).padStart(2, "0")}:00
        </Caja>
      </Arriba>,
    );
  if (t >= T.ya && t < T.saque) out.push(<Sello key="ya" t={t} en={T.ya} texto="¡YA! 👃" color="#e8590c" />);
  if (t >= T.saque && t < T.sihago) out.push(<Pregunta key="pf" texto="15 min: ¡perfectos! ✓" size={56} fondo="#8ce99a" t={t} />);
  if (t >= T.sihago && t < INICIO[5]) out.push(<Pregunta key="qm" texto="Con la receta: 20 min 🔥" size={54} fondo={ROJO} t={t} />);
  if (t >= T.honesta && t < INICIO[6]) out.push(<Pregunta key="hn" texto="¡Qué honesta! 😄" size={60} fondo="#8ce99a" t={t} />);
  if (t >= T.hueco && t < T.orale) out.push(<Pregunta key="tc" texto="toc, toc… 🔊 ¡hueco!" size={56} fondo="#ffffff" t={t} />);
  if (t >= T.abuelo && t < INICIO[7]) out.push(<Pregunta key="ab" texto="¡El truco de su abuelo! 👴" size={52} fondo={C.yellow} t={t} />);
  if (t >= INICIO[7] && t < T.leyo) out.push(<Pregunta key="cs" texto="¿Cómo lo sabe? 🤔" size={60} fondo="#ffffff" t={t} />);
  if (t >= T.leyo && t < INICIO[8])
    out.push(
      <Arriba key="ly">
        <Caja fondo={C.yellow} style={{ padding: "10px 24px", fontWeight: 900, fontSize: 54 }}>
          Lo leyó 📚
        </Caja>
        <Aparece en={T.miles} t={t}>
          <Caja fondo="#ffffff" style={{ padding: "8px 22px", fontWeight: 800, fontSize: 38 }}>
            miles de panaderos lo escribieron
          </Caja>
        </Aparece>
      </Arriba>,
    );
  if (t >= INICIO[8] && t < INICIO[9]) out.push(<Lista key="ls" t={t} />);
  if (t >= INICIO[9]) {
    if (t < T.no) out.push(<Pregunta key="f1" texto="¿Puede la IA hacer un pan?" size={58} t={t} />);
    else
      out.push(
        <Arriba key="f2">
          <Caja fondo="#8ce99a" style={{ padding: "10px 24px", fontWeight: 900, fontSize: 64 }}>
            No.
          </Caja>
          <Aparece en={T.te} t={t}>
            <Caja style={{ padding: "8px 22px", fontWeight: 900, fontSize: 38, textAlign: "center" }}>
              Te da la receta y los trucos ✓
            </Caja>
          </Aparece>
          <Aparece en={T.manos} t={t}>
            <Caja fondo={C.yellow} style={{ padding: "8px 22px", fontWeight: 900, fontSize: 42, textAlign: "center" }}>
              El pan lo hacen tus manos 🥖
            </Caja>
          </Aparece>
        </Arriba>,
      );
  }
  return <>{out}</>;
};

/* ================= Composición ================= */

const musicaVol = (f: number) => {
  const t = f / 30;
  let v = 0.11;
  for (const c of [ERROR1, ERROR2]) if (t > c - 0.02 && t < c + 2.4) v *= clamp01((t - c - 1.4) / 1.0);
  return v;
};

export const HornoCorto: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = PLANOS.filter((p, k) => k > 0 && p.fondo !== PLANOS[k - 1].fondo).map((p) => p.t0);
  return (
    <AbsoluteFill style={{ background: "#d4561c" }}>
      <Escena t={t} />
      <Encima t={t} />
      <Subtitulo t={t} />
      <Audio src={staticFile("music-acustica.wav")} volume={musicaVol} />
      {Array.from({ length: N }).map((_, k) => (
        <Sequence key={k} from={Math.round(INICIO[k] * 30)} durationInFrames={Math.ceil((DUR[`q${k + 1}`] + 0.1) * 30)}>
          <Audio src={staticFile(`voz/${S}/q${k + 1}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={0} durationInFrames={20}>
        <Audio src={staticFile("ding.wav")} volume={0.25} />
      </Sequence>
      {[ERROR1, ERROR2].map((c) => (
        <Sequence key={c} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("error.wav")} volume={0.5} />
        </Sequence>
      ))}
      {[T.respuesta, T.dijo, T.dale].map((c) => (
        <Sequence key={`d${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("ding.wav")} volume={0.22} />
        </Sequence>
      ))}
      {cortes.map((c) => (
        <Sequence key={`w${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.2} />
        </Sequence>
      ))}
      {[T.teclea1, T.teclea2].map(([a, b]) => (
        <Sequence key={`t${a}`} from={Math.round(a * 30)} durationInFrames={Math.max(1, Math.round((b - a) * 30))}>
          <Audio src={staticFile("tick.wav")} volume={0.12} loop />
        </Sequence>
      ))}
      {/* toc, toc: golpecitos al bolillo */}
      {[0, 0.35].map((d) => (
        <Sequence key={`k${d}`} from={Math.round((T.hueco + 0.2 + d) * 30)} durationInFrames={8}>
          <Audio src={staticFile("tick.wav")} volume={0.5} />
        </Sequence>
      ))}
      {[T.saque, T.nariz9, T.manos9, T.horno9, T.no].map((c) => (
        <Sequence key={`p${c}`} from={Math.round(c * 30)} durationInFrames={15}>
          <Audio src={staticFile("pop.wav")} volume={0.35} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T.ya * 30)} durationInFrames={30}>
        <Audio src={staticFile("boom.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
