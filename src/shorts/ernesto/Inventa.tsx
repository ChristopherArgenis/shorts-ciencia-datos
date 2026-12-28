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
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern2.json";

// Don Ernesto aprende IA #2 · "¿Le puedes creer todo a la IA?"
// Su nieto le pide ayuda con la tarea: ¿quién inventó la concha? La IA responde con mucha seguridad un inventor, una fecha y
// hasta un libro… todo inventado (recreación). Don Ernesto desconfía con su lógica de panadero ("si es cierto, enséñame de
// dónde lo sacaste"), busca el libro y no existe. La IA se disculpa: no tenía fuente. Eso es una "alucinación".
// Respuesta al final: úsala, pero pide la fuente y revísala tú. Dato real del remate: no hay un inventor documentado de la concha;
// lo más aceptado es que viene de masas tipo brioche traídas por panaderos franceses (fuentes: Chilango, Gastrolab, Wikipedia).
// Mismo estilo que la v2 del #1: cámara 2D, fondos que cambian, gestos que cambian varias veces por frase.
// Reglas de la serie: pregunta en los primeros 5 s, giro cada ≤ 20 s, respuesta al final. Zona segura: x 48–888 · y 288–1248.

const S = "ern2" as const;
const DUR = duraciones[S] as Record<string, number>;
const D = datos as unknown as {
  boca: Record<string, number[]>;
  palabras: Record<string, { w: string; t0: number; t1: number }[]>;
};
const TINTA = "#1d1510";
const ROJO = "#e03131";
const N = 10;
const PAUSA = [0.25, 0.25, 0.3, 0.3, 0.25, 0.35, 0.3, 0.3, 0.35, 0.6];
const INICIO: number[] = [];
{
  let t = 0;
  for (let i = 0; i < N; i++) {
    INICIO.push(t);
    t += DUR[`q${i + 1}`] + PAUSA[i];
  }
  INICIO.push(t);
}
export const TOTAL_ERN2 = Math.ceil(INICIO[N] * 30);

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
const finDe = (q: number) => INICIO[q - 1] + DUR[`q${q}`];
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
  nieto: 0,
  teclea1: [en(2, 0.5), palabra(2, "listo", 3.0) - 0.15] as const,
  respuesta: finDe(2) + 0.5,
  nombre: palabra(3, "juan", 2.6),
  fecha: palabra(3, "1823", 4.6),
  duda: INICIO[3],
  huele: palabra(4, "huele", 4.2),
  muchacha: palabra(5, "=a", 4.2, 1),
  teclea2: [palabra(5, "dame", 5.2), finDe(5) - 0.1] as const,
  libro: palabra(6, "el", 1.2),
  buscar: palabra(6, "pues", 5.2),
  internet: palabra(7, "en", 1.5, 1) - 0.1,
  compadre: palabra(7, "compadre", 3.4),
  noExiste: palabra(7, "ese", 5.6),
  teclea3: [en(8, 0.2), palabra(8, "y", 1.0)] as const,
  disculpa: palabra(8, "tiene", 1.8),
  caray: palabra(8, "ah", 5.0),
  porque: palabra(8, "y", 6.0, 1),
  alucina: palabra(9, "alucinacion", 8.6),
  aprendiz: palabra(9, "como", 6.0),
  no: palabra(10, "no", 2.0),
  usala: palabra(10, "usala", 2.6),
  concha: palabra(10, "y", 6.0, 1),
  mejores: palabra(10, "pero", 9.0, 1),
};
const ERROR1 = T.duda;
const ERROR2 = T.noExiste;

/* ================= Gestos y poses ================= */

type Clave = [number, Gesto, Pose, [number, number]?, number?];
const CLAVES: Clave[] = [
  [0, "feliz", "celular", [0, 0.8]],
  [palabra(1, "quien", 1.6), "curioso", "celular", [0, 0.9], 4],
  [palabra(1, "uy", 3.2), "duda", "pensando", [0.5, -0.6]],
  [palabra(1, "le", 5.0), "curioso", "celular", [0, 0.8], 5],
  [INICIO[2], "sorprendido", "abiertos"],
  [T.nombre, "curioso", "celular", [0, 0.9], 4],
  [palabra(3, "hasta", 6.0), "risa", "abiertos"],
  [T.duda, "duda", "pensando", [0.4, -0.5]],
  [palabra(4, "50", 1.2), "duda", "jarras", [0.3, 0]],
  [T.huele, "enojado", "abiertos", [0, -0.2], -3],
  [INICIO[4], "orgulloso", "senala"],
  [T.muchacha, "curioso", "celular", [0, 0.8], 5],
  [INICIO[5], "sorprendido", "celular", [0, 0.8]],
  [T.buscar, "feliz", "abiertos"],
  [INICIO[6], "duda", "libro", [0, 0.7], 4],
  [T.compadre, "curioso", "telefono", [0.3, 0]],
  [T.noExiste, "asustado", "cabeza"],
  [INICIO[7], "enojado", "celular", [0, 0.8], 4],
  [T.caray, "enojado", "jarras"],
  [T.porque, "duda", "pensando", [0.5, -0.6]],
  [INICIO[8], "orgulloso", "senala"],
  [T.aprendiz, "risa", "abiertos"],
  [T.alucina, "orgulloso", "jarras"],
  [INICIO[9], "duda", "charola", [0.3, 0]],
  [T.no, "orgulloso", "charola"],
  [T.concha, "curioso", "charola", [0.2, -0.3]],
  [T.mejores, "risa", "charola"],
];
const claveEn = (t: number) => {
  let k = 0;
  while (k < CLAVES.length - 1 && t >= CLAVES[k + 1][0]) k++;
  return CLAVES[k];
};

/* ================= Planos y cámara ================= */

type Fondo = Escenario | "celular" | "buscador";
type Plano = { t0: number; fondo: Fondo; z: [number, number]; foco?: [[number, number], [number, number]]; sacude?: number; entra?: number; sale?: number; sin?: boolean };
const CARA = caraDe(PUESTO.mostrador);
const f1 = (x: number, y: number): [[number, number], [number, number]] => [
  [x, y],
  [x, y],
];
const PLANOS: Plano[] = [
  { t0: 0, fondo: "mostrador", z: [1.0, 1.1], foco: f1(540, 1420) },
  { t0: palabra(1, "uy", 3.2), fondo: "mostrador", z: [1.6, 1.7], foco: f1(CARA[0], CARA[1]) },
  { t0: palabra(1, "le", 5.0), fondo: "mostrador", z: [1.2, 1.3], foco: f1(540, 1360) },
  { t0: INICIO[1], fondo: "celular", z: [1.0, 1.06] },
  { t0: INICIO[2], fondo: "mostrador", z: [1.85, 1.95], foco: f1(CARA[0], CARA[1]), sacude: 8 },
  { t0: palabra(3, "dice", 1.0), fondo: "celular", z: [1.0, 1.12] },
  { t0: palabra(3, "hasta", 6.0), fondo: "mostrador", z: [1.05, 0.95], foco: f1(540, 1420) },
  { t0: T.duda, fondo: "mostrador", z: [2.0, 2.15], foco: f1(CARA[0], CARA[1]), sacude: 12 },
  { t0: palabra(4, "50", 1.2), fondo: "cocina", z: [0.95, 1.05], foco: f1(540, 1420), entra: 760 },
  { t0: T.huele, fondo: "horno", z: [1.0, 1.15], foco: f1(560, 1160), sacude: 6 },
  { t0: INICIO[4], fondo: "cocina", z: [1.3, 1.42], foco: f1(540, 1340) },
  { t0: T.muchacha, fondo: "cocina", z: [1.65, 1.75], foco: f1(CARA[0], CARA[1] + 20) },
  { t0: T.teclea2[0], fondo: "celular", z: [1.0, 1.05] },
  { t0: INICIO[5], fondo: "celular", z: [1.04, 1.12] },
  { t0: T.buscar, fondo: "mostrador", z: [1.0, 0.92], foco: f1(540, 1420), sale: 900 },
  { t0: INICIO[6], fondo: "biblioteca", z: [0.95, 1.05], foco: f1(540, 1420), entra: -760 },
  { t0: T.internet, fondo: "buscador", z: [1.0, 1.08] },
  { t0: T.compadre, fondo: "biblioteca", z: [1.35, 1.45], foco: f1(560, 1330) },
  { t0: T.noExiste, fondo: "biblioteca", z: [1.9, 2.0], foco: f1(CARA[0], CARA[1]), sacude: 16 },
  { t0: INICIO[7], fondo: "celular", z: [1.0, 1.08] },
  { t0: T.caray, fondo: "mostrador", z: [1.75, 1.8], foco: f1(CARA[0], CARA[1]), sacude: 10 },
  { t0: T.porque, fondo: "mostrador", z: [1.15, 1.25], foco: f1(540, 1380) },
  { t0: INICIO[8], fondo: "cocina", z: [1.0, 1.1], foco: f1(540, 1420) },
  { t0: palabra(9, "inventa", 3.0), fondo: "cocina", z: [1.5, 1.6], foco: f1(CARA[0], CARA[1] + 30) },
  { t0: T.aprendiz, fondo: "cocina", z: [1.1, 1.0], foco: f1(540, 1400) },
  { t0: T.alucina, fondo: "cocina", z: [1.25, 1.35], foco: f1(540, 1360) },
  { t0: INICIO[9], fondo: "calle", z: [0.85, 0.9], foco: f1(540, 1250) },
  { t0: T.no, fondo: "calle", z: [1.0, 1.1], foco: f1(540, 1330) },
  { t0: T.concha, fondo: "calle", z: [1.5, 1.6], foco: f1(CARA[0], CARA[1]) },
  { t0: T.mejores, fondo: "calle", z: [1.0, 0.84], foco: f1(540, 1300) },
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

/** Libro inventado (lo que "cita" la IA). */
const LibroFalso: React.FC<{ tachado?: boolean }> = ({ tachado }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
    <div style={{ width: 90, height: 120, background: "#a61e4d", border: `4px solid ${TINTA}`, borderRadius: 8, boxShadow: `4px 4px 0 ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", color: "#ffd43b", fontWeight: 900, fontSize: 18, textAlign: "center", lineHeight: 1.05 }}>
      EL GRAN LIBRO
    </div>
    <div style={{ fontSize: 28, lineHeight: 1.25, textDecoration: tachado ? "line-through" : undefined, textDecorationColor: ROJO, textDecorationThickness: 5 }}>
      <i>El gran libro de la concha</i>
      <br />
      J. P. Conchár, 1890
    </div>
  </div>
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

/** El celular en primer plano: la plática con la IA (las respuestas inventadas son recreación). */
const CelularGrande: React.FC<{ t: number }> = ({ t }) => {
  let escribe = false;
  const globos: React.ReactNode[] = [];
  const pregunta = "¿Quién inventó la concha?";
  const [a1, b1] = T.teclea1;
  escribe = t > a1 && t < b1;
  globos.push(
    <Burbuja key="p1" yo>
      {teclea(pregunta, t, a1, b1) || "…"}
    </Burbuja>,
  );
  if (t > finDe(2) && t < T.respuesta) globos.push(<Puntos key="d1" t={t} />);
  const corto = t >= INICIO[4];
  if (t > T.respuesta) {
    globos.push(
      <Burbuja key="r1" size={corto ? 26 : 34}>
        La concha la inventó el panadero francés <Marca on={t >= T.nombre && t < T.fecha + 1.2 && !corto}>Juan Pedro Conchár</Marca>, en Puebla, en{" "}
        <Marca on={t >= T.fecha && !corto}>1823</Marca>. 🥖
      </Burbuja>,
    );
  }
  if (t >= INICIO[4]) {
    const [a2, b2] = T.teclea2;
    if (t > a2) escribe = escribe || t < b2;
    globos.push(
      <Burbuja key="p2" yo>
        {teclea("¿De dónde sacaste eso? Dame tu fuente.", t, a2, b2) || "…"}
      </Burbuja>,
    );
    const llega = Math.min(b2 + 0.5, INICIO[5] + 0.3);
    if (t > b2 && t < llega) globos.push(<Puntos key="d2" t={t} />);
    if (t > llega)
      globos.push(
        <Burbuja key="r2" size={30}>
          Fuente:
          <LibroFalso tachado={t > T.noExiste} />
        </Burbuja>,
      );
  }
  if (t >= INICIO[7]) {
    globos.length = 0;
    const [a3, b3] = T.teclea3;
    escribe = t > a3 && t < b3;
    globos.push(
      <Burbuja key="p3" yo>
        {teclea("Ese libro no existe.", t, a3, b3) || "…"}
      </Burbuja>,
    );
    if (t > b3 && t < T.disculpa) globos.push(<Puntos key="d3" t={t} />);
    if (t > T.disculpa)
      globos.push(
        <Burbuja key="r3" color="#fff3bf">
          Tiene razón, disculpe. <b>No encontré una fuente confiable</b> sobre quién inventó la concha.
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
            {t > T.respuesta ? <span style={{ fontFamily: MONO, fontSize: 22, background: "#495057", padding: "4px 10px", borderRadius: 8 }}>Recreación</span> : null}
          </div>
          <div style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14, fontFamily: "Poppins", overflow: "hidden", justifyContent: "flex-end" }}>{globos}</div>
          {escribe ? <Teclado t={t} escribe /> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Pantalla de computadora: busca el libro y no hay resultados. */
const Buscador: React.FC<{ t: number }> = ({ t }) => {
  const q = "El gran libro de la concha, Conchár 1890";
  const a = T.internet + 0.1;
  const b = a + 0.55;
  const hay = t > b + 0.15;
  return (
    <AbsoluteFill>
      <FondoDesenfocado color={["#748ffc", "#364fc7"]} />
      <div style={{ position: "absolute", left: 80, top: 330, width: 780, height: 640, background: "#212529", borderRadius: 30, border: `7px solid ${TINTA}`, padding: 20, boxShadow: `12px 12px 0 rgba(0,0,0,0.35)` }}>
        <div style={{ width: "100%", height: "100%", background: "#ffffff", borderRadius: 14, padding: 30, fontFamily: "Poppins", color: TINTA, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontWeight: 900, fontSize: 44, color: "#364fc7" }}>🔎 Buscador</div>
          <div style={{ border: `4px solid ${TINTA}`, borderRadius: 40, padding: "12px 22px", fontSize: 28, fontWeight: 600, minHeight: 44 }}>
            {teclea(q, t, a, b)}
            {t < b && Math.floor(t * 4) % 2 ? "|" : ""}
          </div>
          {hay ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>0 resultados</div>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ height: 26, width: `${80 - k * 14}%`, background: "#e9ecef", borderRadius: 8 }} />
              ))}
              <div style={{ fontSize: 26, color: "#868e96" }}>Ningún libro con ese título.</div>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ position: "absolute", left: 400, top: 975, width: 140, height: 90, background: "#343a40", border: `6px solid ${TINTA}` }} />
      <div style={{ position: "absolute", left: 300, top: 1060, width: 340, height: 30, borderRadius: 12, background: "#495057", border: `6px solid ${TINTA}` }} />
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

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { p, u, dt, fin } = planoEn(t);
  const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
  if (p.fondo === "celular" || p.fondo === "buscador") {
    return (
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "470px 720px" }}>
        {p.fondo === "celular" ? <CelularGrande t={t} /> : <Buscador t={t} />}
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
    // se va caminando hacia un lado en el último segundo del plano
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
  const [kt, gesto, pose, mirada = [0, 0], inclina = 0] = claveEn(t);
  const { i, s } = frase(t);
  const boca = D.boca[`q${i + 1}`]?.[Math.round(s * 30)] ?? 0;
  const parp = t % 3.3 < 0.12 ? 1 - Math.abs((t % 3.3) - 0.06) / 0.06 : 0;
  const estiron = 1 + 0.05 * Math.max(0, 1 - (t - kt) / 0.15);
  const brinco = gesto === "asustado" ? Math.max(0, Math.sin(Math.min(1, (t - kt) / 0.35) * Math.PI)) * 60 : 0;
  const vaiven = Math.sin(t * 1.6) * 6;
  const cabeza = Math.sin(t * 1.3) * 2 + boca * 3 + (gesto === "duda" ? -6 : gesto === "orgulloso" ? 4 : 0);
  const huele = fondo === "horno";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
        {fondo === "mostrador" ? (
          <FondoMostrador />
        ) : fondo === "cocina" ? (
          <FondoCocina />
        ) : fondo === "horno" ? (
          <FondoHorno tostado={clamp01((t - T.huele) / 1.0) * 0.9 + 0.1} humo={clamp01((t - T.huele) / 0.6)} t={t} />
        ) : fondo === "biblioteca" ? (
          <FondoBiblioteca t={t} />
        ) : (
          <FondoCalle t={t} />
        )}
        {p.sin ? null : (
          <div style={{ position: "absolute", left: x + vaiven, top: y - paso - brinco, transform: `scaleY(${estiron})`, transformOrigin: `${w / 2}px ${w * 1.5}px` }}>
            <DonErnesto gesto={gesto} pose={pose} mirada={huele ? [-0.8, -0.2] : mirada} cabeza={cabeza} inclina={inclina + (paso ? Math.sin(t * 13) * 3 : 0)} boca={boca} parpado={parp} t={t} ancho={w} />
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

/** Mensaje del nieto que llega como notificación al inicio. */
const Notificacion: React.FC<{ t: number }> = ({ t }) => {
  const y = 470 + (1 - suave(t / 0.2)) * -40;
  return (
    <div style={{ position: "absolute", left: 70, width: 800, top: y }}>
      <Caja style={{ padding: "12px 20px", display: "flex", gap: 16, alignItems: "center", fontSize: 32, fontWeight: 700 }}>
        <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#74c0fc", border: `4px solid ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, flexShrink: 0 }}>👦</div>
        <div>
          <div style={{ fontSize: 24, color: "#868e96" }}>Nieto · ahora</div>
          Abuelo, mi tarea: ¿quién inventó la concha? 🙏
        </div>
      </Caja>
    </div>
  );
};

const Sello: React.FC<{ t: number; en: number; texto: string; color?: string }> = ({ t, en: e, texto, color = ROJO }) => {
  if (t < e) return null;
  const k = 1 + 0.6 * Math.max(0, 1 - (t - e) / 0.2);
  return (
    <div style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-10deg) scale(${k})`, border: `10px solid ${color}`, color, borderRadius: 20, padding: "6px 30px", fontFamily: "Poppins", fontWeight: 900, fontSize: 96, background: "rgba(255,255,255,0.85)" }}>{texto}</div>
    </div>
  );
};

const Encima: React.FC<{ t: number }> = ({ t }) => {
  const out: React.ReactNode[] = [];
  if (t < INICIO[1]) {
    out.push(<Pregunta key="p" texto="¿Le puedes creer todo a la IA?" t={t} />);
    if (t < palabra(1, "uy", 3.2)) out.push(<Notificacion key="n" t={t} />);
  }
  if (t >= INICIO[2] && t < palabra(3, "dice", 1.0)) out.push(<Pregunta key="o" texto="¡Respondió en 2 segundos!" size={50} fondo="#ffffff" t={t} />);
  if (t >= palabra(3, "hasta", 6.0) && t < T.duda) out.push(<Pregunta key="s" texto="Nombre, lugar y fecha 🤓" size={52} fondo="#8ce99a" t={t} />);
  if (t >= T.duda && t < T.huele) out.push(<Pregunta key="d" texto="¿Conchár? 🤨" size={66} fondo={C.yellow} t={t} />);
  if (t >= T.huele && t < INICIO[4]) out.push(<Pregunta key="h" texto="…huele a pan quemado" size={54} fondo={ROJO} t={t} />);
  if (t >= INICIO[4] && t < T.muchacha)
    out.push(
      <div key="r" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", justifyContent: "center" }}>
        <Caja fondo={C.yellow} style={{ padding: "12px 24px", fontWeight: 900, fontSize: 46, textAlign: "center", lineHeight: 1.15 }}>
          Regla del panadero:
          <br />
          <span style={{ fontSize: 40 }}>“enséñame de dónde lo sacaste”</span>
        </Caja>
      </div>,
    );
  if (t >= T.buscar && t < INICIO[6]) out.push(<Pregunta key="b" texto="¡A buscar el libro! 📕" size={52} t={t} />);
  if (t >= INICIO[6] && t < T.internet)
    out.push(
      <div key="bi" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", justifyContent: "center" }}>
        <Caja style={{ padding: "8px 22px", fontWeight: 900, fontSize: 44 }}>1 · la biblioteca ✗</Caja>
      </div>,
    );
  if (t >= T.internet && t < T.compadre)
    out.push(
      <div key="in" style={{ position: "absolute", left: 60, width: 820, top: 1010, display: "flex", justifyContent: "center" }}>
        <Caja style={{ padding: "8px 22px", fontWeight: 900, fontSize: 44 }}>2 · internet ✗</Caja>
      </div>,
    );
  if (t >= T.compadre && t < T.noExiste)
    out.push(
      <div key="co" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Caja style={{ padding: "8px 22px", fontWeight: 900, fontSize: 40 }}>3 · su compadre historiador 📞</Caja>
      </div>,
    );
  if (t >= T.noExiste && t < INICIO[7]) out.push(<Sello key="se" t={t} en={T.noExiste} texto="NO EXISTE" />);
  if (t >= T.porque && t < INICIO[8]) out.push(<Pregunta key="pq" texto="¿Y por qué tan seguro?" size={56} fondo="#ffffff" t={t} />);
  if (t >= INICIO[8] && t < INICIO[9]) {
    out.push(
      <div key="al" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Caja fondo="#ffffff" style={{ padding: "10px 22px", fontWeight: 900, fontSize: 44 }}>
          cuando no sabe… <span style={{ color: ROJO }}>inventa</span>
        </Caja>
        <Aparece en={T.alucina} t={t}>
          <Caja fondo={C.yellow} style={{ padding: "10px 26px", fontWeight: 900, fontSize: 58 }}>
            = alucinación
          </Caja>
        </Aparece>
      </div>,
    );
  }
  if (t >= INICIO[9]) {
    if (t < T.no) out.push(<Pregunta key="f1" texto="¿Le puedes creer todo a la IA?" size={58} t={t} />);
    else if (t < T.concha)
      out.push(
        <div key="f2" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Caja fondo="#8ce99a" style={{ padding: "10px 24px", fontWeight: 900, fontSize: 64 }}>
            No.
          </Caja>
          <Aparece en={T.usala} t={t}>
            <Caja style={{ padding: "8px 22px", fontWeight: 900, fontSize: 38, textAlign: "center", lineHeight: 1.15 }}>
              Úsala, pero pide la fuente
              <br />y revísala tú ✓
            </Caja>
          </Aparece>
        </div>,
      );
    else
      out.push(
        <div key="f3" style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Caja fondo="#ffffff" style={{ padding: "10px 22px", fontWeight: 800, fontSize: 34, textAlign: "center", lineHeight: 1.2 }}>
            ¿Quién inventó la concha? <b>Nadie lo sabe:</b>
            <br />
            se cree que viene del brioche francés
          </Caja>
          <div style={{ fontFamily: MONO, fontSize: 22, color: "#ffffff", background: "rgba(8,10,16,0.75)", padding: "4px 12px", borderRadius: 8 }}>Fuentes: Chilango · Gastrolab · Wikipedia</div>
        </div>,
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

export const InventaCorto: React.FC = () => {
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
      {[T.respuesta, palabra(6, "me", 0.2), T.disculpa].map((c) => (
        <Sequence key={`d${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("ding.wav")} volume={0.22} />
        </Sequence>
      ))}
      {cortes.map((c) => (
        <Sequence key={`w${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.2} />
        </Sequence>
      ))}
      {[T.teclea1, T.teclea2, T.teclea3, [T.internet + 0.1, T.internet + 0.65] as const].map(([a, b]) => (
        <Sequence key={`t${a}`} from={Math.round(a * 30)} durationInFrames={Math.max(1, Math.round((b - a) * 30))}>
          <Audio src={staticFile("tick.wav")} volume={0.12} loop />
        </Sequence>
      ))}
      {[T.alucina, T.no].map((c) => (
        <Sequence key={`p${c}`} from={Math.round(c * 30)} durationInFrames={15}>
          <Audio src={staticFile("pop.wav")} volume={0.35} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T.noExiste * 30)} durationInFrames={30}>
        <Audio src={staticFile("boom.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};

