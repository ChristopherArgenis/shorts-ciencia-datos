import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, MONO } from "../../kit/theme";
import { caraDe, type Escenario, FondoBiblioteca, FondoCalle, FondoCocina, FondoHorno, FondoMostrador, FrenteBiblioteca, FrenteCocina, FrenteMostrador, PUESTO } from "../../kit/personajes/Escenarios";
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern5.json";
import {
  Aparece,
  Arriba,
  Burbuja,
  Caja,
  Chat,
  Chip,
  type Clave,
  claveDe,
  clamp01,
  type Datos,
  ErnestoVivo,
  hazLinea,
  Marca,
  Pregunta,
  Puntos,
  ROJO,
  Sello,
  Subtitulo,
  suave,
  teclea,
  TINTA,
  VERDE,
} from "./comun";

// Don Ernesto aprende IA #5 · "¿Le puedes contar tus secretos a la IA?"
// Está por mandarle a la IA la receta secreta de sus conchas (con el ingrediente de su abuela) para que le ayude a hacerlas más
// esponjosas. Antes de mandar se acuerda de su compadre chismoso y le pregunta a la IA quién lee lo que le escribe: las pláticas se
// pueden usar para mejorar el sistema y a veces las revisan personas. Luego lee lo de Samsung (2023: ingenieros pegaron código
// secreto en el chat y la empresa prohibió usarlo) y el aviso de la IA de Google ("no escribas información confidencial que no
// quieras que vea un revisor"). Borra el secreto, pregunta solo su duda y recibe buenos consejos. Respuesta al final: tus dudas,
// sí; tus secretos, no (ni recetas, ni contraseñas, ni datos del banco).
// Fuentes: Bloomberg (2 de mayo de 2023); aviso de privacidad de las apps de Gemini (support.google.com/gemini/answer/13594961).
// Reglas de la serie: pregunta en los primeros 5 s, giro cada ≤ 20 s, respuesta al final. Zona segura: x 48–888 · y 288–1248.

const S = "ern5" as const;
const DUR = duraciones[S] as Record<string, number>;
const D = datos as unknown as Datos;
const PAUSA = [0.3, 0.3, 0.3, 0.25, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.6];
const L = hazLinea(DUR, D, PAUSA);
const { N, INICIO, frase, finDe, palabra } = L;
export const TOTAL_ERN5 = L.total;

const T = {
  secreta: palabra(1, "secreta", 1.4),
  maquinita: palabra(1, "maquinita", 4.4),
  le1: palabra(1, "=le", 5.6),
  esponjosas2: palabra(2, "esponjosas", 1.8),
  escrito: palabra(2, "escrito", 3.4),
  abuela: palabra(2, "abuela", 5.4),
  pero3: palabra(3, "pero", 0.1),
  compadre: palabra(3, "compadre", 2.0),
  colonia: palabra(3, "colonia", 5.0),
  pregunte: palabra(4, "pregunte", 1.2),
  teclea1: [palabra(4, "oye", 1.9), finDe(4) - 0.05] as const,
  contesto: palabra(5, "tus", 1.0),
  personas: palabra(5, "personas", 4.6),
  andale: palabra(5, "andale", 5.4),
  ingenieros: palabra(6, "ingenieros", 3.0),
  prohibio: palabra(6, "prohibio", 7.0),
  google: palabra(7, "reglas", 2.0),
  revisor: palabra(7, "revisor", 5.4),
  compadre8: palabra(8, "compadre", 1.6),
  sin: palabra(8, "sin", 3.2),
  teclea2: [INICIO[8] + 0.05, palabra(9, "y", 2.4)] as const,
  dijo: palabra(9, "dijo", 2.8),
  conte: palabra(9, "no", 5.6, 0),
  dudas: palabra(10, "dudas", 3.0),
  secretos10: palabra(10, "secretos", 4.0, 1),
  recetas: palabra(10, "recetas", 5.0),
  contrasenas: palabra(10, "contrasenas", 5.8),
  banco: palabra(10, "banco", 6.8),
  problema: palabra(11, "problema", 3.4),
  receta11: palabra(11, "receta", 5.2),
  aqui: palabra(11, "aqui", 7.2),
};
const ERROR1 = T.personas;
const ERROR2 = T.prohibio;

/* ================= Gestos ================= */

const CLAVES: Clave[] = [
  [0, "orgulloso", "celular", [0, 0.8]],
  [T.secreta, "orgulloso", "senala"],
  [T.le1, "curioso", "pensando", [0.5, -0.6]],
  [INICIO[1], "feliz", "rodillo"],
  [T.esponjosas2, "risa", "rodillo"],
  [INICIO[2], "duda", "pensando", [0.5, -0.6]],
  [T.colonia, "enojado", "jarras"],
  [INICIO[3], "curioso", "celular", [0, 0.8], 4],
  [T.andale, "asustado", "cabeza"],
  [INICIO[5], "curioso", "libro", [0, 0.7], 4],
  [T.ingenieros, "sorprendido", "libro", [0, 0.7]],
  [INICIO[7], "orgulloso", "senala"],
  [T.sin, "curioso", "celular", [0, 0.8]],
  [T.conte, "risa", "abiertos"],
  [INICIO[9], "feliz", "abiertos"],
  [T.dudas, "orgulloso", "jarras"],
  [T.recetas, "enojado", "senala"],
  [INICIO[10], "curioso", "pensando", [0.4, -0.4]],
  [T.problema, "orgulloso", "senala"],
  [T.receta11, "risa", "jarras"],
  [T.aqui, "orgulloso", "senala", [0.3, -0.6], -4],
];

/* ================= Planos ================= */

type Fondo = Escenario | "chat" | "noticia" | "aviso" | "chisme";
type Plano = { t0: number; fondo: Fondo; z: [number, number]; foco?: [number, number]; sacude?: number; entra?: number };
const CARA = caraDe(PUESTO.mostrador);
const PLANOS: Plano[] = [
  { t0: 0, fondo: "mostrador", z: [1.0, 1.08], foco: [540, 1420] },
  { t0: T.secreta, fondo: "mostrador", z: [1.6, 1.7], foco: CARA },
  { t0: T.maquinita, fondo: "chat", z: [1.0, 1.06] },
  { t0: INICIO[1], fondo: "cocina", z: [1.1, 1.2], foco: [540, 1400], entra: 700 },
  { t0: T.escrito, fondo: "chat", z: [1.04, 1.1] },
  { t0: T.compadre, fondo: "chisme", z: [0.85, 0.95], foco: [540, 1100] },
  { t0: INICIO[3], fondo: "mostrador", z: [1.3, 1.38], foco: [540, 1360] },
  { t0: T.teclea1[0], fondo: "chat", z: [1.0, 1.05] },
  { t0: T.andale, fondo: "mostrador", z: [1.85, 1.95], foco: CARA, sacude: 14 },
  { t0: INICIO[5], fondo: "biblioteca", z: [1.05, 1.15], foco: [540, 1400], entra: -700 },
  { t0: T.ingenieros, fondo: "noticia", z: [1.0, 1.08] },
  { t0: palabra(6, "codigo", 5.0), fondo: "noticia", z: [1.1, 1.13], foco: [470, 820] },
  { t0: INICIO[6], fondo: "aviso", z: [1.0, 1.04] },
  { t0: T.revisor, fondo: "aviso", z: [1.1, 1.13], foco: [470, 760] },
  { t0: INICIO[7], fondo: "mostrador", z: [1.0, 1.1], foco: [540, 1420] },
  { t0: palabra(8, "pedi", 2.6), fondo: "mostrador", z: [1.6, 1.68], foco: CARA },
  { t0: T.sin, fondo: "chat", z: [1.0, 1.06] },
  { t0: T.conte, fondo: "horno", z: [1.0, 1.06], foco: [690, 1200] },
  { t0: INICIO[9], fondo: "calle", z: [0.85, 0.9], foco: [540, 1250] },
  { t0: T.dudas, fondo: "calle", z: [0.95, 1.0], foco: [540, 1180] },
  { t0: INICIO[10], fondo: "mostrador", z: [1.0, 1.08], foco: [540, 1420] },
  { t0: T.receta11, fondo: "mostrador", z: [1.55, 1.65], foco: CARA, sacude: 6 },
];
const planoEn = (t: number) => {
  let k = 0;
  while (k < PLANOS.length - 1 && t >= PLANOS[k + 1].t0) k++;
  const fin = k < PLANOS.length - 1 ? PLANOS[k + 1].t0 : INICIO[N];
  return { p: PLANOS[k], u: (t - PLANOS[k].t0) / (fin - PLANOS[k].t0), dt: t - PLANOS[k].t0 };
};
const PANTALLA: [number, number] = [468, 760];

/* ================= Pantallas ================= */

const RECETA = "Receta de mis conchas: harina, azúcar, manteca, huevo y levadura.";
const SECRETO = "Ingrediente secreto de mi abuela:";

/** El borrador de la receta (sin enviar): el ingrediente secreto va tachado con tinta para que nadie lo lea. */
const Borrador: React.FC<{ t: number; borra: number }> = ({ t, borra }) => {
  const quedan = 1 - clamp01(borra);
  const dedo = t < T.pero3 ? clamp01((t - T.escrito) / 1.2) : 1 - clamp01((t - T.pero3) / 0.4);
  return (
    <div style={{ alignSelf: "flex-end", maxWidth: "94%", position: "relative" }}>
      <div style={{ background: "#e7f5ff", border: `4px dashed ${TINTA}`, borderRadius: 22, padding: "10px 18px", fontSize: 31, fontWeight: 700, lineHeight: 1.3, color: TINTA }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: "#1c7ed6" }}>✏️ borrador · sin enviar</div>
        {RECETA}
        {quedan > 0 ? (
          <div style={{ opacity: quedan, marginTop: 6 }}>
            <Marca on={t >= T.abuela && t < INICIO[7]} color="#ffc9c9">
              {SECRETO}
            </Marca>{" "}
            <span style={{ background: TINTA, color: TINTA, borderRadius: 6, padding: "0 8px", display: "inline-block", width: 200 * quedan }}>·</span> 🤫
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10, gap: 14, alignItems: "center" }}>
        <div style={{ fontSize: 60, transform: `translate(${(1 - dedo) * 80}px, ${(1 - dedo) * 60}px)`, opacity: t >= T.escrito && t < INICIO[3] ? 1 : 0 }}>{t >= T.pero3 ? "✋" : "👆"}</div>
        <div style={{ background: t >= T.pero3 && t < INICIO[3] ? "#adb5bd" : "#1c7ed6", color: "#ffffff", border: `4px solid ${TINTA}`, borderRadius: 18, padding: "8px 22px", fontWeight: 900, fontSize: 30 }}>Enviar ➤</div>
      </div>
    </div>
  );
};

const ChatSecreto: React.FC<{ t: number }> = ({ t }) => {
  const globos: React.ReactNode[] = [];
  let escribe = false;
  if (t < INICIO[3]) {
    globos.push(<Borrador key="b" t={t} borra={0} />);
  } else if (t < INICIO[7]) {
    const [a, b] = T.teclea1;
    escribe = t > a && t < b;
    globos.push(
      <Burbuja key="q" yo>
        {teclea("¿Quién lee lo que te escribo? 🤔", t, a, b) || "…"}
      </Burbuja>,
    );
    if (t > b && t < T.contesto) globos.push(<Puntos key="d" t={t} />);
    if (t >= T.contesto)
      globos.push(
        <Burbuja key="r">
          Tus pláticas se pueden usar para mejorar el sistema, y <Marca on={t >= T.personas}>a veces las revisan personas</Marca>. 👀
        </Burbuja>,
      );
  } else if (t < INICIO[8]) {
    globos.push(<Borrador key="b2" t={t} borra={(t - T.sin - 0.2) / 0.9} />);
  } else {
    const [a, b] = T.teclea2;
    escribe = t > a && t < b;
    globos.push(
      <Burbuja key="q2" yo>
        {teclea("¿Cómo hago unas conchas más esponjosas?", t, a, b) || "…"}
      </Burbuja>,
    );
    if (t > b && t < T.dijo) globos.push(<Puntos key="d2" t={t} />);
    if (t >= T.dijo)
      globos.push(
        <Burbuja key="r2" color="#fff3bf">
          Dales <b>más reposo</b> y usa una masa <b>un poquito más húmeda</b>. 👍
        </Burbuja>,
      );
  }
  return <Chat t={t} globos={globos} escribe={escribe} />;
};

/** Recreación de la noticia de Samsung (2023). */
const Noticia: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #74c0fc 0%, #1864ab 75%)" }}>
    <div style={{ position: "absolute", left: 90, top: 320, width: 760, height: 760, background: "#f8f1e3", border: `7px solid ${TINTA}`, boxShadow: `14px 14px 0 rgba(0,0,0,0.35)`, transform: "rotate(-2deg)", padding: 30, fontFamily: "Poppins", color: TINTA }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `5px double ${TINTA}`, paddingBottom: 8, fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 46 }}>
        <span>El Diario</span>
        <span style={{ fontFamily: MONO, fontSize: 22, alignSelf: "flex-end" }}>mayo de 2023</span>
      </div>
      <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 56, lineHeight: 1.05, marginTop: 20 }}>Empresa prohíbe el chat de IA tras fuga de código</div>
      <div style={{ fontSize: 30, fontWeight: 600, marginTop: 16, lineHeight: 1.25 }}>Ingenieros de Samsung pegaron código secreto en el chat para que la IA lo revisara.</div>
      {/* dibujo: laptop con código que se va al chat */}
      <svg width={700} height={250} viewBox="0 0 700 250" style={{ marginTop: 18 }}>
        <rect x={40} y={30} width={260} height={160} rx={14} fill="#343a40" stroke={TINTA} strokeWidth={7} />
        <rect x={58} y={48} width={224} height={124} rx={6} fill="#1b2a4a" />
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} x={72 + (k % 2) * 20} y={62 + k * 22} width={120 + ((k * 37) % 70)} height={10} rx={5} fill={["#69db7c", "#ffd43b", "#74c0fc"][k % 3]} />
        ))}
        <rect x={10} y={190} width={320} height={22} rx={8} fill="#868e96" stroke={TINTA} strokeWidth={6} />
        {[0, 1, 2].map((k) => {
          const f = (t * 0.9 + k / 3) % 1;
          return <rect key={k} x={330 + f * 200} y={90 - Math.sin(f * Math.PI) * 50} width={40} height={24} rx={5} fill="#69db7c" stroke={TINTA} strokeWidth={4} opacity={1 - f * 0.3} />;
        })}
        <path d="M540 40 h130 a20 20 0 0 1 20 20 v80 a20 20 0 0 1 -20 20 h-80 l-30 30 v-30 h-20 a20 20 0 0 1 -20 -20 v-80 a20 20 0 0 1 20 -20 Z" fill="#ffffff" stroke={TINTA} strokeWidth={7} />
        <text x={615} y={115} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={44} fill={TINTA}>
          IA
        </text>
      </svg>
    </div>
    <Sello t={t} en={T.prohibio} texto="PROHIBIDO" top={690} size={90} />
  </AbsoluteFill>
);

/** El aviso de privacidad de la IA de Google (traducido). */
const Aviso: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #b197fc 0%, #5f3dc4 75%)" }}>
    <div style={{ position: "absolute", left: 100, top: 330, width: 740, height: 740, background: "#ffffff", border: `7px solid ${TINTA}`, borderRadius: 24, boxShadow: `14px 14px 0 rgba(0,0,0,0.35)`, padding: 36, fontFamily: "Poppins", color: TINTA }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: "#5f3dc4" }}>📄 Aviso de privacidad</div>
      <div style={{ fontWeight: 900, fontSize: 50, lineHeight: 1.1, marginTop: 8 }}>Apps de Gemini (Google)</div>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ height: 16, background: "#e9ecef", borderRadius: 8, marginTop: 20, width: `${90 - k * 12}%` }} />
      ))}
      <div style={{ marginTop: 30, fontSize: 40, fontWeight: 700, lineHeight: 1.3 }}>
        «No ingreses <Marca on={t >= T.google}>información confidencial</Marca> que no quieras que <Marca on={t >= T.revisor} color="#ffc9c9">vea un revisor</Marca>…»
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ height: 16, background: "#e9ecef", borderRadius: 8, marginTop: 20, width: `${80 - k * 20}%` }} />
      ))}
    </div>
  </AbsoluteFill>
);

/** El compadre Chuy: le cuentas algo y al rato lo sabe toda la colonia. */
const GLOBOS_CHISME: [number, number, string][] = [
  [180, 760, "psst… 🤫"],
  [700, 860, "¿ya supiste?"],
  [150, 1080, "¡no manches!"],
  [660, 1180, "¿el de la panadería?"],
  [380, 960, "¡cuéntame!"],
];

/* ================= Escena con cámara ================= */

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { p, u, dt } = planoEn(t);
  const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
  if (p.fondo === "chat" || p.fondo === "noticia" || p.fondo === "aviso") {
    const foco = p.foco ?? [470, 720];
    return (
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${foco[0]}px ${foco[1]}px` }}>
        {p.fondo === "chat" ? <ChatSecreto t={t} /> : p.fondo === "noticia" ? <Noticia t={t} /> : <Aviso t={t} />}
      </AbsoluteFill>
    );
  }
  const fondo: Escenario = p.fondo === "chisme" ? "calle" : p.fondo;
  const foco = p.foco ?? [540, 1300];
  const amp = (p.sacude ?? 0) * Math.max(0, 1 - dt / 0.5);
  const tx = PANTALLA[0] - foco[0] * z + Math.sin(t * 61) * amp;
  const ty = PANTALLA[1] - foco[1] * z + Math.cos(t * 47) * amp;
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
  if (fondo === "calle" && p.fondo === "calle" && t < T.dudas) {
    const k = suave((t - INICIO[9]) / 1.0);
    const e = 0.62 + 0.38 * k;
    w = base.w * e;
    x = 540 - w / 2;
    y = 1700 - w * 1.5 + (base.y + base.w * 1.5 - 1700) * k;
    if (k < 1) paso = Math.abs(Math.sin((t - INICIO[9]) * 12)) * 14;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
        {fondo === "mostrador" ? (
          <FondoMostrador />
        ) : fondo === "cocina" ? (
          <FondoCocina />
        ) : fondo === "horno" ? (
          <FondoHorno tostado={0.55} humo={0} t={t} brasa={0.8} />
        ) : fondo === "biblioteca" ? (
          <FondoBiblioteca t={t} />
        ) : (
          <FondoCalle t={t} />
        )}
        {p.fondo === "chisme" ? null : <ErnestoVivo t={t} clave={claveDe(CLAVES, t)} boca={L.boca(t)} x={x} y={y} w={w} paso={paso} />}
        {fondo === "mostrador" ? <FrenteMostrador /> : null}
        {fondo === "cocina" ? <FrenteCocina /> : null}
        {fondo === "biblioteca" ? <FrenteBiblioteca /> : null}
      </div>
      {p.fondo === "chisme"
        ? GLOBOS_CHISME.map(([gx, gy, txt], k) => {
            const e = T.compadre + 0.15 + k * 0.45;
            if (t < e) return null;
            const s = 1 + 0.3 * Math.max(0, 1 - (t - e) / 0.2);
            return (
              <div key={k} style={{ position: "absolute", left: gx, top: gy, transform: `scale(${s}) rotate(${k % 2 ? 4 : -4}deg)` }}>
                <Caja fondo={k % 2 ? "#ffffff" : C.yellow} style={{ padding: "8px 18px", fontWeight: 900, fontSize: 38, borderRadius: 40 }}>
                  {txt}
                </Caja>
              </div>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

/* ================= Textos encima ================= */

const Encima: React.FC<{ t: number }> = ({ t }) => {
  const { p } = planoEn(t);
  const out: React.ReactNode[] = [];
  if (t < T.maquinita) out.push(<Pregunta key="p" texto="¿Le puedes contar tus secretos a la IA?" size={52} t={t} />);
  if (t >= T.secreta && t < T.maquinita)
    out.push(
      <Arriba key="rs" top={480}>
        <Caja fondo="#ffffff" style={{ padding: "6px 20px", fontWeight: 900, fontSize: 40 }}>
          🔒 receta secreta · 50 años
        </Caja>
      </Arriba>,
    );
  if (t >= INICIO[1] && t < T.escrito) out.push(<Pregunta key="e" texto="Meta: conchas más esponjosas ☁️" size={50} fondo="#ffffff" t={t} />);
  if (p.fondo === "chisme") out.push(<Pregunta key="ch" texto="El compadre Chuy 🗣️" size={56} fondo="#ffffff" t={t} />);
  if (t >= INICIO[3] && t < T.teclea1[0]) out.push(<Pregunta key="q" texto="Primero, una pregunta 🤔" size={54} fondo={C.yellow} t={t} />);
  if (t >= T.andale && t < INICIO[5]) out.push(<Pregunta key="a" texto="¡Ándale! 😳" size={70} fondo={C.yellow} t={t} />);
  if (t >= INICIO[5] && t < T.ingenieros) out.push(<Pregunta key="l" texto="Lo que pasó en 2023 📰" size={54} fondo="#ffffff" t={t} />);
  if (t >= INICIO[7] && t < T.sin) out.push(<Pregunta key="c" texto="Como con el compadre: ¡sin secretos! 🤐" size={46} fondo={C.yellow} t={t} />);
  if (p.fondo === "horno") out.push(<Pregunta key="h" texto="Buenos consejos… ¡sin contar nada! ✓" size={46} fondo={VERDE} t={t} />);
  if (t >= INICIO[9] && t < INICIO[10]) {
    if (t < T.dudas) out.push(<Pregunta key="f" texto="¿Le puedes contar tus secretos a la IA?" size={52} t={t} />);
    else
      out.push(
        <Arriba key="r" gap={10}>
          <Caja fondo={VERDE} style={{ padding: "8px 24px", fontWeight: 900, fontSize: 50 }}>
            Tus dudas: sí ✓
          </Caja>
          <Aparece en={T.secretos10} t={t}>
            <Caja fondo={ROJO} style={{ padding: "8px 24px", fontWeight: 900, fontSize: 50, color: "#ffffff" }}>
              Tus secretos: no ✗
            </Caja>
          </Aparece>
          <div style={{ display: "flex", gap: 12 }}>
            {(
              [
                [T.recetas, "🔒 recetas"],
                [T.contrasenas, "🔑 contraseñas"],
                [T.banco, "💳 banco"],
              ] as const
            ).map(([e, txt]) => (
              <Aparece key={txt} en={e} t={t}>
                <Caja fondo="#ffffff" style={{ padding: "4px 14px", fontWeight: 900, fontSize: 32 }}>
                  {txt}
                </Caja>
              </Aparece>
            ))}
          </div>
        </Arriba>,
      );
  }
  if (t >= INICIO[10])
    out.push(
      <Arriba key="fin">
        <Caja fondo="#ffffff" style={{ padding: "8px 22px", fontWeight: 900, fontSize: 40, textAlign: "center" }}>
          Como a un desconocido muy listo 🧠
        </Caja>
        <Aparece en={T.problema} t={t}>
          <Caja fondo={C.yellow} style={{ padding: "8px 22px", fontWeight: 900, fontSize: 40, textAlign: "center" }}>
            cuéntale el problema, no el secreto
          </Caja>
        </Aparece>
      </Arriba>,
    );
  if (p.fondo === "noticia") out.push(<Chip key="f1" top={1110}>Recreación · Bloomberg, 2 de mayo de 2023</Chip>);
  if (p.fondo === "aviso") out.push(<Chip key="f2" top={1110}>Traducido del aviso de privacidad de Gemini (Google)</Chip>);
  return <>{out}</>;
};

/* ================= Composición ================= */

const musicaVol = (f: number) => {
  const t = f / 30;
  let v = 0.11;
  for (const c of [ERROR1, ERROR2]) if (t > c - 0.02 && t < c + 2.4) v *= clamp01((t - c - 1.4) / 1.0);
  return v;
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const { i, s } = frase(t);
  return <Subtitulo ps={D.palabras[`q${i + 1}`] ?? []} s={s} dur={DUR[`q${i + 1}`]} />;
};

export const SecretoCorto: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = PLANOS.filter((p, k) => k > 0 && p.fondo !== PLANOS[k - 1].fondo).map((p) => p.t0);
  return (
    <AbsoluteFill style={{ background: "#d4561c" }}>
      <Escena t={t} />
      <Encima t={t} />
      <Subs t={t} />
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
      {[T.contesto, T.dijo].map((c) => (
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
      {[0, 1, 2, 3, 4].map((k) => (
        <Sequence key={`c${k}`} from={Math.round((T.compadre + 0.15 + k * 0.45) * 30)} durationInFrames={15}>
          <Audio src={staticFile("pop.wav")} volume={0.3} />
        </Sequence>
      ))}
      {[T.secretos10, T.recetas, T.contrasenas, T.banco, T.problema].map((c) => (
        <Sequence key={`p${c}`} from={Math.round(c * 30)} durationInFrames={15}>
          <Audio src={staticFile("pop.wav")} volume={0.35} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T.prohibio * 30)} durationInFrames={30}>
        <Audio src={staticFile("boom.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
