import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, MONO } from "../../kit/theme";
import { caraDe, type Escenario, FondoCalle, FondoCocina, FondoHorno, FondoMostrador, FrenteCocina, FrenteMostrador, PUESTO } from "../../kit/personajes/Escenarios";
import { Beto } from "../../kit/personajes/Beto";
import { ConchaPan, OrejaPan } from "../../kit/personajes/Panaderia";
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern4.json";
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
  MarcoCelular,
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

// Don Ernesto aprende IA #4 · "¿Era su nieto… o una IA?"
// A las seis de la mañana le llama "Beto", su nieto, llorando: chocó el carro y necesita dinero. Es su voz idéntica, pero Beto no
// tiene carro y a esa hora está dormido. Cuelga y le pregunta a la IA si se puede copiar una voz: sí, con unos segundos de
// grabación (y Beto sube videos con él haciendo conchas). Vuelven a llamar pidiendo 5,000 pesos; Don Ernesto hace una pregunta de
// panadero ("¿qué pan te guardo siempre?") y cuelgan. Le marca a Beto al número de siempre: estaba dormido. Respuesta al final:
// era una IA; cuelga y marca tú al número de siempre, y pónganse una palabra secreta.
// Datos: FTC (alerta del 20 de marzo de 2023) y McAfee, "Beware the Artificial Impostor" (mayo de 2023: con 3 s de audio, una
// coincidencia de voz del 85 %). Las voces de Beto y del impostor son la misma voz sintética (VoxCPM2), nunca una voz real.
// Reglas de la serie: pregunta en los primeros 5 s, giro cada ≤ 20 s, respuesta al final. Zona segura: x 48–888 · y 288–1248.

const S = "ern4" as const;
const DUR = duraciones[S] as Record<string, number>;
const D = datos as unknown as Datos;
/** quién habla en cada frase: E = Don Ernesto, B = la voz de Beto por teléfono */
const QUIEN = "EBEEEEBEEBEE";
const PAUSA = [0.3, 0.3, 0.3, 0.3, 0.3, 1.0, 0.3, 0.3, 1.1, 0.35, 0.3, 0.6];
const L = hazLinea(DUR, D, PAUSA);
const { N, INICIO, frase, finDe, palabra } = L;
export const TOTAL_ERN4 = L.total;

const T = {
  pero1: palabra(1, "pero", 3.8),
  ia1: palabra(1, "ia", 5.6),
  dinero: palabra(2, "dinero", 2.6),
  mama: palabra(2, "mama", 4.0),
  identica: palabra(3, "identica", 1.0),
  carro: palabra(3, "carro", 2.9),
  seis3: palabra(3, "=6", 4.4),
  dormido3: palabra(3, "dormido", 6.2),
  colgue: palabra(4, "colgue", 2.2),
  teclea: [palabra(4, "se", 3.4, 0), finDe(4) - 0.1] as const,
  contesto: palabra(5, "si", 1.1),
  segundos5: palabra(5, "segundos", 2.4),
  cualquiera: palabra(5, "cualquiera", 5.4),
  segundos6: palabra(6, "segundos", 0.6),
  videos: palabra(6, "videos", 1.8),
  ahi: palabra(6, "ahi", 3.8),
  quiera: palabra(6, "quiera", 5.0),
  ring2: finDe(6) + 0.1,
  urgente: palabra(7, "urgente", 2.6),
  pregunta8: palabra(8, "pregunta", 0.8),
  quepan: palabra(8, "=pan", 3.2),
  callado: palabra(8, "callado", 4.8),
  colgo: palabra(8, "colgo", 5.9),
  numero: palabra(9, "numero", 2.0),
  llamando: finDe(9) + 0.05,
  dormido10: palabra(10, "dormido", 1.6),
  quepaso: palabra(10, "que", 2.4),
  era: palabra(11, "era", 2.6, 1),
  imito: palabra(11, "imito", 3.8),
  orejas: palabra(11, "orejas", 6.0),
  cuelga: palabra(12, "cuelga", 0.9),
  marcale: palabra(12, "marcale", 1.5),
  palabraS: palabra(12, "palabra", 4.0),
  orejitas: palabra(12, "orejitas", 6.2),
};
const ERROR1 = T.carro;
const ERROR2 = T.callado;

/* ================= Gestos ================= */

const CLAVES: Clave[] = [
  [0, "sorprendido", "telefono", [0.6, 0]],
  [palabra(1, "asustado", 2.6), "asustado", "telefono", [0.6, 0]],
  [T.pero1, "duda", "pensando", [0.5, -0.6]],
  [INICIO[1], "asustado", "telefono", [0.5, 0]],
  [T.mama, "preocupado", "telefono", [0.4, 0.3]],
  [INICIO[2], "duda", "telefono", [0.6, -0.2], -3],
  [T.carro, "enojado", "senala"],
  [T.seis3, "orgulloso", "jarras"],
  [T.dormido3, "risa", "abiertos"],
  [INICIO[3], "curioso", "telefono", [0.6, 0]],
  [T.colgue, "curioso", "celular", [0, 0.8], 4],
  [T.cualquiera, "asustado", "abiertos"],
  [INICIO[5], "asustado", "cabeza"],
  [T.videos, "sorprendido", "celular", [0, 0.8]],
  [T.quiera, "preocupado", "pensando", [0.5, 0.4]],
  [INICIO[6], "preocupado", "telefono", [0.5, 0]],
  [INICIO[7], "orgulloso", "senala"],
  [T.quepan, "curioso", "telefono", [0.6, -0.2], 4],
  [T.callado, "duda", "telefono", [0.6, 0], -3],
  [T.colgo, "orgulloso", "jarras"],
  [INICIO[8], "curioso", "telefono", [0.6, 0]],
  [INICIO[10], "feliz", "abiertos"],
  [T.era, "orgulloso", "senala"],
  [T.orejas, "risa", "abiertos"],
  [INICIO[11], "orgulloso", "senala"],
  [T.marcale, "curioso", "telefono", [0.6, 0]],
  [T.palabraS, "orgulloso", "senala"],
  [T.orejitas, "risa", "abiertos"],
];

/* ================= Planos ================= */

type Fondo = Escenario | "llamada" | "chat" | "video" | "cuarto";
type Plano = { t0: number; fondo: Fondo; z: [number, number]; foco?: [number, number]; sacude?: number; entra?: number };
const CARA = caraDe(PUESTO.mostrador);
const CARA_H = caraDe(PUESTO.horno);
const PLANOS: Plano[] = [
  { t0: 0, fondo: "horno", z: [1.0, 1.08], foco: [560, 1160] },
  { t0: T.pero1, fondo: "horno", z: [1.7, 1.8], foco: CARA_H, sacude: 8 },
  { t0: INICIO[1], fondo: "llamada", z: [1.0, 1.06] },
  { t0: T.dinero, fondo: "horno", z: [1.9, 2.0], foco: CARA_H, sacude: 12 },
  { t0: INICIO[2], fondo: "mostrador", z: [1.25, 1.32], foco: [540, 1360] },
  { t0: T.carro, fondo: "mostrador", z: [1.7, 1.78], foco: CARA, sacude: 10 },
  { t0: T.seis3, fondo: "mostrador", z: [1.0, 1.1], foco: [540, 1420] },
  { t0: INICIO[3], fondo: "mostrador", z: [1.35, 1.42], foco: [540, 1340] },
  { t0: palabra(4, "pregunte", 2.8), fondo: "chat", z: [1.0, 1.05] },
  { t0: T.cualquiera, fondo: "mostrador", z: [1.85, 1.95], foco: CARA, sacude: 14 },
  { t0: INICIO[5], fondo: "cocina", z: [1.1, 1.2], foco: [540, 1380], entra: 700 },
  { t0: T.videos, fondo: "video", z: [1.0, 1.06] },
  { t0: T.quiera, fondo: "cocina", z: [1.6, 1.7], foco: CARA },
  { t0: T.ring2, fondo: "llamada", z: [1.0, 1.06] },
  { t0: INICIO[7], fondo: "cocina", z: [1.0, 1.1], foco: [540, 1420] },
  { t0: T.quepan, fondo: "cocina", z: [1.55, 1.65], foco: CARA },
  { t0: T.callado, fondo: "llamada", z: [1.04, 1.1] },
  { t0: INICIO[8], fondo: "mostrador", z: [1.2, 1.3], foco: [540, 1380] },
  { t0: T.numero, fondo: "llamada", z: [1.0, 1.05] },
  { t0: INICIO[9], fondo: "cuarto", z: [1.0, 1.06] },
  { t0: T.dormido10, fondo: "cuarto", z: [1.35, 1.45], foco: [530, 860] },
  { t0: INICIO[10], fondo: "calle", z: [0.85, 0.9], foco: [540, 1250] },
  { t0: T.era, fondo: "calle", z: [1.0, 1.1], foco: [540, 1330] },
  { t0: T.orejas, fondo: "calle", z: [1.55, 1.62], foco: CARA, sacude: 6 },
  { t0: INICIO[11], fondo: "mostrador", z: [0.95, 1.0], foco: [540, 1100] },
  { t0: T.palabraS, fondo: "mostrador", z: [1.12, 1.18], foco: [540, 1130] },
];
const planoEn = (t: number) => {
  let k = 0;
  while (k < PLANOS.length - 1 && t >= PLANOS[k + 1].t0) k++;
  const fin = k < PLANOS.length - 1 ? PLANOS[k + 1].t0 : INICIO[N];
  return { p: PLANOS[k], u: (t - PLANOS[k].t0) / (fin - PLANOS[k].t0), dt: t - PLANOS[k].t0 };
};
const PANTALLA: [number, number] = [468, 760];
const ALBA = INICIO[3];

/* ================= Pantallas del celular ================= */

/** Carita de Beto recortada en un círculo (foto del contacto). */
const FotoBeto: React.FC<{ d: number; t: number }> = ({ d, t }) => (
  <div style={{ width: d, height: d, borderRadius: "50%", overflow: "hidden", border: `6px solid ${TINTA}`, background: "#63e6be", position: "relative" }}>
    <div style={{ position: "absolute", left: -d * 0.2, top: -d * 0.12 }}>
      <Beto gesto="risa" t={t} ancho={d * 1.4} />
    </div>
  </div>
);

const Llamada: React.FC<{ t: number }> = ({ t }) => {
  const q = frase(t).i + 1;
  const segunda = t >= T.ring2 && t < INICIO[8];
  const aBeto = t >= INICIO[8];
  const colgada = t >= T.colgo && t < INICIO[8];
  const suena = (segunda && t < INICIO[6]) || (aBeto && t < INICIO[9]);
  const inicio = aBeto ? INICIO[9] : segunda ? INICIO[6] : 0;
  const seg = Math.max(0, Math.floor(t - inicio));
  const habla = QUIEN[q - 1] === "B" && !colgada ? L.boca(t) : 0;
  const callado = t >= T.callado && t < INICIO[8];
  const estado = colgada ? "Llamada terminada" : suena ? (aBeto ? "Llamando…" : "Llamada entrante…") : `en llamada · 00:${String(seg).padStart(2, "0")}`;
  const vibra = suena ? Math.sin(t * 60) * 6 : 0;
  return (
    <MarcoCelular color={colgada ? ["#ff8787", "#c92a2a"] : aBeto ? ["#96f2d7", "#0ca678"] : ["#91a7ff", "#364fc7"]}>
      <div style={{ flex: 1, background: colgada ? "#495057" : "#1b2a4a", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 22, fontFamily: "Poppins", color: "#ffffff", transform: `translateX(${vibra}px)` }}>
        {aBeto ? (
          <FotoBeto d={220} t={t} />
        ) : (
          <div style={{ width: 220, height: 220, borderRadius: "50%", background: "#868e96", border: `6px solid ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 130, fontWeight: 900 }}>?</div>
        )}
        <div style={{ fontWeight: 900, fontSize: 56, textAlign: "center", lineHeight: 1.1 }}>{aBeto ? "Beto 💙" : "Número desconocido"}</div>
        <div style={{ fontFamily: MONO, fontSize: 30, color: colgada ? "#ffc9c9" : "#ced4da" }}>{aBeto && !suena ? "número de siempre" : estado}</div>
        {aBeto && !suena ? <div style={{ fontFamily: MONO, fontSize: 28, color: "#ced4da" }}>{`00:${String(seg).padStart(2, "0")}`}</div> : null}
        {/* onda de la voz */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", height: 170, marginTop: 10 }}>
          {Array.from({ length: 17 }).map((_, k) => {
            const h = colgada || suena ? 8 : 10 + habla * 150 * (0.45 + 0.55 * Math.abs(Math.sin(k * 1.7 + t * 13)));
            return <div key={k} style={{ width: 16, height: callado && !colgada ? 8 : h, borderRadius: 8, background: colgada ? "#868e96" : "#74c0fc" }} />;
          })}
        </div>
        {callado && !colgada ? <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: 10 }}>…</div> : null}
        {/* botones */}
        <div style={{ position: "absolute", bottom: 60, display: "flex", gap: 90 }}>
          {["🔇", "📞", "🔊"].map((b, k) => (
            <div key={b} style={{ width: 110, height: 110, borderRadius: "50%", border: `5px solid ${TINTA}`, background: k === 1 ? ROJO : "#495057", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, transform: k === 1 ? "rotate(135deg)" : undefined }}>
              {b}
            </div>
          ))}
        </div>
      </div>
    </MarcoCelular>
  );
};

const ChatVoz: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = T.teclea;
  const globos: React.ReactNode[] = [
    <Burbuja key="p" yo>
      {teclea("¿Se puede copiar la voz de alguien?", t, a, b) || "…"}
    </Burbuja>,
  ];
  if (t > b && t < T.contesto) globos.push(<Puntos key="d" t={t} />);
  if (t >= T.contesto)
    globos.push(
      <Burbuja key="r">
        Sí. Con <Marca on={t >= T.segundos5}>unos cuantos segundos de grabación</Marca>, hay programas que imitan la voz de cualquiera.
      </Burbuja>,
    );
  return <Chat t={t} globos={globos} escribe={t > a && t < b} color={["#91a7ff", "#364fc7"]} />;
};

/** El video que sube Beto: él y su abuelo haciendo conchas. Ahí está su voz. */
const VideoBeto: React.FC<{ t: number }> = ({ t }) => {
  const dt = t - T.videos;
  const voz = t >= T.ahi;
  return (
    <MarcoCelular color={["#ffa8a8", "#c2255c"]}>
      <div style={{ flex: 1, position: "relative", background: "linear-gradient(#ffd8a8, #e8590c)", overflow: "hidden" }}>
        {/* repisa con panes */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 26, background: "#8a4b20", borderTop: `5px solid ${TINTA}`, borderBottom: `5px solid ${TINTA}` }} />
        <svg width={684} height={160} style={{ position: "absolute", left: 0, top: 20 }}>
          {[80, 200, 320, 440, 560].map((x, k) => (
            <ConchaPan key={x} x={x} y={90} w={90} cubierta={k % 2 ? "chocolate" : "vainilla"} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 250, top: 150 }}>
          <Beto gesto={dt % 2.4 < 1.2 ? "risa" : "feliz"} pose="saluda" boca={Math.abs(Math.sin(t * 9)) * 0.6} t={t} ancho={430} />
        </div>
        {/* mesa con una concha en primer plano */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "#c98a4b", borderTop: `6px solid ${TINTA}` }} />
        <svg width={684} height={200} style={{ position: "absolute", left: 0, bottom: 40 }}>
          <ConchaPan x={170} y={120} w={170} />
        </svg>
        {/* interfaz de la red social (genérica) */}
        <div style={{ position: "absolute", left: 20, top: 20, fontFamily: "Poppins", fontWeight: 800, fontSize: 28, color: "#ffffff", textShadow: `2px 2px 0 ${TINTA}` }}>@beto_y_el_abuelo</div>
        <div style={{ position: "absolute", right: 20, top: 260, display: "flex", flexDirection: "column", gap: 20, alignItems: "center", fontFamily: "Poppins", fontWeight: 800, fontSize: 24, color: "#ffffff", textShadow: `2px 2px 0 ${TINTA}` }}>
          <span style={{ fontSize: 56 }}>❤️</span>12 mil<span style={{ fontSize: 56 }}>💬</span>380
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 20, right: 20, height: 10, background: "rgba(255,255,255,0.4)", borderRadius: 5 }}>
          <div style={{ width: `${clamp01(dt / 4) * 100}%`, height: "100%", background: "#ffffff", borderRadius: 5 }} />
        </div>
        {voz ? (
          <div style={{ position: "absolute", left: 20, top: 80 }}>
            <Aparece en={T.ahi} t={t}>
              <Caja fondo={C.yellow} style={{ padding: "8px 16px", fontWeight: 900, fontSize: 34 }}>
                🔊 la voz de Beto
              </Caja>
            </Aparece>
          </div>
        ) : null}
      </div>
    </MarcoCelular>
  );
};

/** El cuarto de Beto: el verdadero, dormido. */
const Cuarto: React.FC<{ t: number }> = ({ t }) => {
  const habla = frase(t).i === 9 ? L.boca(t) : 0;
  const gesto = t < T.quepaso ? "dormido" : "sorprendido";
  return (
    <AbsoluteFill style={{ background: "#3b2a6b" }}>
      {/* ventana con el amanecer */}
      <div style={{ position: "absolute", left: 560, top: 360, width: 300, height: 360, background: "linear-gradient(#364fc7, #f59f00)", border: `10px solid ${TINTA}`, borderRadius: 16 }}>
        <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 10, background: TINTA }} />
        <div style={{ position: "absolute", top: 170, left: 0, right: 0, height: 10, background: TINTA }} />
      </div>
      {/* póster */}
      <div style={{ position: "absolute", left: 110, top: 380, width: 200, height: 260, background: "#ff6b6b", border: `8px solid ${TINTA}`, transform: "rotate(-4deg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110 }}>⚽</div>
      {/* cabecera de la cama */}
      <div style={{ position: "absolute", left: 60, top: 780, width: 960, height: 200, background: "#a0682e", border: `10px solid ${TINTA}`, borderRadius: "40px 40px 0 0" }} />
      {/* almohada */}
      <div style={{ position: "absolute", left: 150, top: 900, width: 520, height: 180, background: "#f8f9fa", border: `8px solid ${TINTA}`, borderRadius: 80 }} />
      <div style={{ position: "absolute", left: 270, top: 640, transform: "rotate(-8deg)" }}>
        <Beto gesto={gesto} pose="telefono" boca={habla} t={t} ancho={520} cabeza={-6} />
      </div>
      {/* cobija */}
      <div style={{ position: "absolute", left: 20, top: 1130, width: 1040, height: 900, background: "#1c7ed6", border: `10px solid ${TINTA}`, borderRadius: "70px 70px 0 0" }}>
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: "absolute", left: 60 + k * 200, top: 40, width: 90, height: 90, borderRadius: "50%", background: "#4dabf7" }} />
        ))}
      </div>
      {/* zzz */}
      {t < T.quepaso
        ? ["z", "Z", "Z"].map((z, k) => {
            const f = (t * 0.8 + k * 0.33) % 1;
            return (
              <div key={k} style={{ position: "absolute", left: 640 + f * 120, top: 760 - f * 260, fontFamily: "Poppins", fontWeight: 900, fontSize: 60 + k * 14, color: "#ffffff", opacity: 1 - f, WebkitTextStroke: `3px ${TINTA}` }}>
                {z}
              </div>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

/* ================= Escena con cámara ================= */

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { p, u, dt } = planoEn(t);
  const z = p.z[0] + (p.z[1] - p.z[0]) * suave(u);
  if (p.fondo === "llamada" || p.fondo === "chat" || p.fondo === "video" || p.fondo === "cuarto") {
    const foco = p.foco ?? [470, 720];
    return (
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${foco[0]}px ${foco[1]}px` }}>
        {p.fondo === "llamada" ? <Llamada t={t} /> : p.fondo === "chat" ? <ChatVoz t={t} /> : p.fondo === "video" ? <VideoBeto t={t} /> : <Cuarto t={t} />}
      </AbsoluteFill>
    );
  }
  const fondo = p.fondo;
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
  if (fondo === "calle" && t < T.era) {
    const k = suave((t - INICIO[10]) / 1.0);
    const e = 0.62 + 0.38 * k;
    w = base.w * e;
    x = 540 - w / 2;
    y = 1700 - w * 1.5 + (base.y + base.w * 1.5 - 1700) * k;
    if (k < 1) paso = Math.abs(Math.sin((t - INICIO[10]) * 12)) * 14;
  }
  const q = frase(t).i + 1;
  const boca = QUIEN[q - 1] === "E" ? L.boca(t) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
        {fondo === "mostrador" ? <FondoMostrador /> : fondo === "cocina" ? <FondoCocina /> : fondo === "horno" ? <FondoHorno tostado={0.45} humo={0} t={t} brasa={0.8} /> : <FondoCalle t={t} />}
        <ErnestoVivo t={t} clave={claveDe(CLAVES, t)} boca={boca} x={x} y={y} w={w} paso={paso} />
        {fondo === "mostrador" ? <FrenteMostrador /> : null}
        {fondo === "cocina" ? <FrenteCocina /> : null}
      </div>
      {/* amanecer: todo un poco azul hasta que se aclara la historia */}
      {t < ALBA ? <AbsoluteFill style={{ background: "rgba(40,50,150,0.28)", mixBlendMode: "multiply" }} /> : null}
    </AbsoluteFill>
  );
};

/* ================= Textos encima ================= */

const Reloj: React.FC = () => (
  <div style={{ position: "absolute", left: 60, width: 820, top: 440, display: "flex", justifyContent: "center" }}>
    <Caja fondo="#1b2a4a" style={{ padding: "6px 18px", fontWeight: 900, fontSize: 40, color: "#ffffff", fontFamily: MONO }}>
      🕕 6:00 a.m.
    </Caja>
  </div>
);

const Encima: React.FC<{ t: number }> = ({ t }) => {
  const { p } = planoEn(t);
  const out: React.ReactNode[] = [];
  if (t < INICIO[1]) {
    out.push(<Pregunta key="p" texto="¿Era su nieto… o una IA?" t={t} />);
    out.push(<Reloj key="r" />);
  }
  if (t >= T.dinero && t < INICIO[2]) out.push(<Pregunta key="d" texto="“¡Necesito dinero ya!” 😱" size={52} fondo="#ffffff" t={t} />);
  if (t >= INICIO[2] && t < T.carro) out.push(<Pregunta key="v" texto="Su voz, idéntica 🎙️" size={56} fondo="#ffffff" t={t} />);
  if (t >= T.carro && t < T.seis3) out.push(<Pregunta key="c" texto="Beto no tiene carro 🚗 ✗" size={54} fondo={ROJO} color="#ffffff" t={t} />);
  if (t >= T.seis3 && t < INICIO[3])
    out.push(
      <Pregunta
        key="s"
        texto={
          <>
            6 a.m. = Beto dormido 😴
          </>
        }
        size={52}
        fondo={C.yellow}
        t={t}
      />,
    );
  if (t >= INICIO[3] && t < T.colgue) out.push(<Pregunta key="m" texto="“Ahorita te marco, mijo.” 📵" size={48} fondo="#ffffff" t={t} />);
  if (t >= T.cualquiera && t < INICIO[5]) out.push(<Pregunta key="q" texto="¿La voz de cualquiera? 😨" size={54} fondo={C.yellow} t={t} />);
  if (t >= INICIO[5] && t < T.videos) out.push(<Pregunta key="u" texto="¿Unos segundos? 😱" size={60} fondo="#ffffff" t={t} />);
  if (t >= T.quiera && t < T.ring2) out.push(<Pregunta key="i" texto="Su voz está en internet 🌐" size={52} fondo={C.yellow} t={t} />);
  if (t >= INICIO[7] && t < T.quepan) out.push(<Pregunta key="pp" texto="Pregunta de panadero 🥖" size={54} fondo={C.yellow} t={t} />);
  if (t >= T.quepan && t < T.callado) out.push(<Pregunta key="qp" texto="¿Qué pan te guardo siempre?" size={50} fondo="#ffffff" t={t} />);
  if (t >= T.colgo && t < INICIO[8]) out.push(<Sello key="cg" t={t} en={T.colgo} texto="¡COLGÓ!" />);
  if (t >= INICIO[8] && t < T.numero) out.push(<Pregunta key="n" texto="Al número de siempre 📞" size={52} fondo="#ffffff" t={t} />);
  if (p.fondo === "cuarto") out.push(<Pregunta key="vb" texto="El Beto de verdad 😴" size={54} fondo="#ffffff" t={t} />);
  if (t >= INICIO[10] && t < INICIO[11]) {
    if (t < T.era) out.push(<Pregunta key="f" texto="¿Era su nieto… o una IA?" t={t} />);
    else
      out.push(
        <Arriba key="ia">
          <Caja fondo={ROJO} style={{ padding: "10px 28px", fontWeight: 900, fontSize: 66, color: "#ffffff" }}>
            Era una IA 🤖
          </Caja>
          <Aparece en={T.imito} t={t}>
            <Caja fondo="#ffffff" style={{ padding: "6px 22px", fontWeight: 900, fontSize: 40 }}>
              copió su voz <span style={{ color: "#2b8a3e" }}>✓</span>
            </Caja>
          </Aparece>
          <Aparece en={T.orejas} t={t}>
            <Caja fondo={C.yellow} style={{ padding: "6px 22px", fontWeight: 900, fontSize: 40, display: "flex", alignItems: "center", gap: 10 }}>
              no sabía lo de sus orejas
              <svg width={70} height={56} viewBox="-60 -50 120 95">
                <OrejaPan x={0} y={0} w={110} />
              </svg>
              <span style={{ color: ROJO }}>✗</span>
            </Caja>
          </Aparece>
        </Arriba>,
      );
  }
  if (t >= INICIO[11])
    out.push(
      <Arriba key="tips" gap={10}>
        <Caja fondo={VERDE} style={{ padding: "8px 24px", fontWeight: 900, fontSize: 46 }}>
          Si te pasa:
        </Caja>
        <Aparece en={T.cuelga} t={t}>
          <Caja style={{ padding: "6px 22px", fontWeight: 900, fontSize: 40 }}>📵 cuelga</Caja>
        </Aparece>
        <Aparece en={T.marcale} t={t}>
          <Caja style={{ padding: "6px 22px", fontWeight: 900, fontSize: 38 }}>📞 márcale tú al número de siempre</Caja>
        </Aparece>
        <Aparece en={T.palabraS} t={t}>
          <Caja fondo={C.yellow} style={{ padding: "6px 22px", fontWeight: 900, fontSize: 40 }}>
            🔑 palabra secreta{t >= T.orejitas ? ": orejitas" : ""}
          </Caja>
        </Aparece>
      </Arriba>,
    );
  if (t >= INICIO[3] && t < INICIO[5] && p.fondo === "chat") out.push(<Chip key="f1" top={1110}>Así funcionan las estafas con voz clonada (FTC, 2023)</Chip>);
  if (p.fondo === "video") out.push(<Chip key="f2" top={1110}>3 s de audio = clon con 85 % de parecido (McAfee 2023)</Chip>);
  return <>{out}</>;
};

/* ================= Composición ================= */

const musicaVol = (f: number) => {
  const t = f / 30;
  let v = 0.1;
  for (const c of [ERROR1, ERROR2]) if (t > c - 0.02 && t < c + 2.4) v *= clamp01((t - c - 1.4) / 1.0);
  return v;
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const { i, s } = frase(t);
  return <Subtitulo ps={D.palabras[`q${i + 1}`] ?? []} s={s} dur={DUR[`q${i + 1}`]} otro={QUIEN[i] === "B" ? "rgba(24,100,171,0.92)" : undefined} />;
};

export const TelefonoCorto: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const cortes = PLANOS.filter((p, k) => k > 0 && p.fondo !== PLANOS[k - 1].fondo).map((p) => p.t0);
  return (
    <AbsoluteFill style={{ background: "#1b2a4a" }}>
      <Escena t={t} />
      <Encima t={t} />
      <Subs t={t} />
      <Audio src={staticFile("music-acustica.wav")} volume={musicaVol} />
      {Array.from({ length: N }).map((_, k) => (
        <Sequence key={k} from={Math.round(INICIO[k] * 30)} durationInFrames={Math.ceil((DUR[`q${k + 1}`] + 0.1) * 30)}>
          <Audio src={staticFile(`voz/${S}/q${k + 1}.wav`)} />
        </Sequence>
      ))}
      {[0, T.ring2].map((c) => (
        <Sequence key={`r${c}`} from={Math.round(c * 30)} durationInFrames={48}>
          <Audio src={staticFile("ring.wav")} volume={c === 0 ? 0.18 : 0.3} />
        </Sequence>
      ))}
      {/* tono de marcado al llamarle a Beto */}
      {[0, 0.5].map((d) => (
        <Sequence key={`m${d}`} from={Math.round((T.llamando + d) * 30)} durationInFrames={10}>
          <Audio src={staticFile("tick.wav")} volume={0.3} />
        </Sequence>
      ))}
      {[ERROR1, ERROR2].map((c) => (
        <Sequence key={c} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("error.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T.contesto * 30)} durationInFrames={20}>
        <Audio src={staticFile("ding.wav")} volume={0.22} />
      </Sequence>
      {cortes.map((c) => (
        <Sequence key={`w${c}`} from={Math.round(c * 30)} durationInFrames={20}>
          <Audio src={staticFile("whoosh.wav")} volume={0.2} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T.teclea[0] * 30)} durationInFrames={Math.max(1, Math.round((T.teclea[1] - T.teclea[0]) * 30))}>
        <Audio src={staticFile("tick.wav")} volume={0.12} loop />
      </Sequence>
      {[T.imito, T.orejas, T.cuelga, T.marcale, T.palabraS].map((c) => (
        <Sequence key={`p${c}`} from={Math.round(c * 30)} durationInFrames={15}>
          <Audio src={staticFile("pop.wav")} volume={0.35} />
        </Sequence>
      ))}
      {[T.colgo, T.era].map((c) => (
        <Sequence key={`b${c}`} from={Math.round(c * 30)} durationInFrames={30}>
          <Audio src={staticFile("boom.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

