import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, MONO } from "../../kit/theme";
import { DonErnesto, type Gesto, type Pose } from "../../kit/personajes/DonErnesto";
import { Panaderia, ConchaMar, ConchaPan, Horno, Charola } from "../../kit/personajes/Panaderia";
import duraciones from "../../voz-duraciones.json";
import datos from "../../datos/ern1.json";

// Don Ernesto aprende IA #1 · "¿Puede la IA hornear mejor que un panadero?" (Short vertical de ~75 s).
// Reglas de la serie: pregunta en los primeros 5 s, respuesta solo al final, un giro al menos cada 20 s.
// Giros: la IA le habla de moluscos (≈15 s) → le da una receta impecable (≈35 s) → pero a 230 °C media hora (≈50 s) →
// él la corrige con su experiencia (≈60 s) → respuesta (final): "la IA no le ganó: le ayudó".
// Las respuestas equivocadas de la IA son una recreación (chip "Recreación" en pantalla). Dato de horneado verificado:
// las conchas se hornean a unos 175–180 °C de 15 a 20 minutos (recetas tradicionales de pan dulce mexicano).
// Todo 2D (SVG) con el estilo del personaje; voz de Don Ernesto diseñada con VoxCPM2 local (sin clonar a nadie).
// Zona segura: x 48–888 · y 288–1248 (cara de Don Ernesto, chat y textos dentro).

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
/** silencio (s) después de cada frase: deja tiempo para que la IA "conteste" y para ver los giros */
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
export const TOTAL_ERN1 = Math.ceil(INICIO[N] * 30);

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
/** índice de la frase que corresponde al segundo t y el tiempo dentro de ella */
const frase = (t: number) => {
  let i = 0;
  while (i < N - 1 && t >= INICIO[i + 1]) i++;
  return { i, s: t - INICIO[i] };
};
const finDe = (i: number) => INICIO[i] + DUR[`q${i + 1}`];
/** segundo en que dice "¿Horno a 230 grados…?": ahí aparece el horno y se corta la música */
const QUEMA = INICIO[6] + ((D.palabras.q7 ?? []).find((p) => p.w.toLowerCase().includes("horno"))?.t0 ?? 2.6);

/* ================= Piezas ================= */

const Caja: React.FC<{ children: React.ReactNode; fondo?: string; style?: React.CSSProperties }> = ({ children, fondo = "#ffffff", style }) => (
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

const Pregunta: React.FC<{ texto: string; size?: number; fondo?: string }> = ({ texto, size = 64, fondo = C.yellow }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top: 300, display: "flex", justifyContent: "center" }}>
    <Caja fondo={fondo} style={{ padding: "16px 28px", fontWeight: 900, fontSize: size, lineHeight: 1.08, textAlign: "center", transform: "rotate(-2deg)" }}>
      {texto}
    </Caja>
  </div>
);

/** Ventana de chat genérica (sin logotipos): lo que Don Ernesto ve en su celular. */
const Chat: React.FC<{ titulo?: string; children: React.ReactNode; recreacion?: boolean; top?: number }> = ({ titulo = "ChatGPT", children, recreacion, top = 300 }) => (
  <div style={{ position: "absolute", left: 70, width: 800, top }}>
    <Caja style={{ overflow: "hidden", padding: 0 }}>
      <div style={{ background: "#212529", color: "#ffffff", padding: "12px 24px", fontWeight: 800, fontSize: 34, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>💬 {titulo}</span>
        {recreacion ? <span style={{ fontFamily: MONO, fontSize: 22, background: "#495057", padding: "4px 10px", borderRadius: 8 }}>Recreación</span> : null}
      </div>
      <div style={{ padding: "18px 24px", display: "flex", flexDirection: "column", gap: 14, background: "#f8f9fa" }}>{children}</div>
    </Caja>
  </div>
);

const Burbuja: React.FC<{ yo?: boolean; children: React.ReactNode; color?: string }> = ({ yo, children, color }) => (
  <div style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "88%" }}>
    <div
      style={{
        background: color ?? (yo ? "#1c7ed6" : "#ffffff"),
        color: yo ? "#ffffff" : TINTA,
        border: `4px solid ${TINTA}`,
        borderRadius: 22,
        padding: "10px 18px",
        fontSize: 34,
        fontWeight: yo ? 700 : 600,
        lineHeight: 1.25,
      }}
    >
      {children}
    </div>
  </div>
);

const Escribiendo: React.FC<{ t: number }> = ({ t }) => (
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

/** Texto que se va escribiendo letra por letra de t0 a t1. */
const teclea = (texto: string, t: number, t0: number, t1: number) => texto.slice(0, Math.round(texto.length * clamp01((t - t0) / (t1 - t0))));

/** Subtítulo de lo que dice Don Ernesto (bloques de hasta 5 palabras, la palabra actual resaltada). */
const Subtitulo: React.FC<{ t: number }> = ({ t }) => {
  const { i, s } = frase(t);
  const ps = D.palabras[`q${i + 1}`] ?? [];
  if (s > DUR[`q${i + 1}`] + 0.25) return null;
  let k = ps.findIndex((p) => p.t1 > s);
  if (k < 0) k = ps.length - 1;
  // bloques de hasta ~26 letras (una sola línea), que cortan después de puntuación cuando se puede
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
    <div style={{ position: "absolute", left: 60, width: 820, top: 872, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(20,14,10,0.85)", border: "4px solid #1d1510", borderRadius: 18, padding: "6px 20px", fontFamily: "Poppins", fontWeight: 800, fontSize: 44, color: "#ffffff", textAlign: "center", whiteSpace: "nowrap" }}>
        {bloque.map((j) => (
          <span key={j} style={{ color: j === k ? C.yellow : "#ffffff" }}>
            {ps[j].w}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ================= Guion: qué pasa en cada frase ================= */

type Estado = { gesto: Gesto; pose: Pose; mirada: [number, number]; cabeza: number };

const estado = (t: number): Estado => {
  const { i } = frase(t);
  switch (i) {
    case 0:
      return { gesto: "curioso", pose: "celular", mirada: [0.1, 0.8], cabeza: -4 };
    case 1:
      return { gesto: "curioso", pose: "celular", mirada: [0, 0.9], cabeza: 3 };
    case 2:
      return { gesto: "sorprendido", pose: "abiertos", mirada: [0, 0], cabeza: 0 };
    case 3:
      return { gesto: "feliz", pose: "pensando", mirada: [0.5, -0.6], cabeza: -5 };
    case 4:
      return { gesto: "curioso", pose: "celular", mirada: [0, 0.9], cabeza: 2 };
    case 5:
      return { gesto: "preocupado", pose: "celular", mirada: [-0.3, 0.6], cabeza: -3 };
    case 6:
      return { gesto: "sorprendido", pose: "abiertos", mirada: [0, 0], cabeza: 0 };
    case 7:
      return { gesto: "curioso", pose: "celular", mirada: [0, 0.9], cabeza: 2 };
    case 8:
      return { gesto: "feliz", pose: "abiertos", mirada: [0, 0], cabeza: 4 };
    default:
      return { gesto: "risa", pose: "rodillo", mirada: [0, 0], cabeza: 0 };
  }
};

const RECETA = [
  "Conchas de vainilla · 20 piezas",
  "Masa: 1 kg de harina · 150 g de azúcar",
  "150 g de mantequilla · 4 huevos · 300 ml de leche",
  "20 g de levadura · 12 g de sal",
  "Cubierta: 100 g de harina, azúcar glas y manteca",
  "Hornea a 230 °C durante 30 minutos.",
];

const Arriba: React.FC<{ t: number }> = ({ t }) => {
  const { i, s } = frase(t);
  // 1 · la pregunta del video (desde el cuadro 0)
  if (i === 0) return <Pregunta texto="¿Puede la IA hornear mejor que un panadero?" size={66} />;
  // 2–3 · "conchas" → moluscos
  if (i === 1 || i === 2) {
    const fin2 = finDe(1);
    const respuesta = t > fin2 + 0.9;
    return (
      <Chat recreacion={respuesta}>
        <Burbuja yo>{teclea("conchas", t, INICIO[1] + ((D.palabras.q2 ?? []).find((p) => p.w.toLowerCase().startsWith("escribo"))?.t1 ?? 2.5), fin2 - 0.4) || "…"}</Burbuja>
        {t > fin2 && !respuesta ? <Escribiendo t={t} /> : null}
        {respuesta ? (
          <Burbuja>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <svg width={110} height={100} viewBox="-60 -50 120 120">
                <ConchaMar x={0} y={0} w={110} />
              </svg>
              <span>Las conchas son el caparazón de moluscos marinos, como almejas y caracoles.</span>
            </div>
          </Burbuja>
        ) : null}
      </Chat>
    );
  }
  // 4 · la lección del panadero: cuál, cuánto y cómo
  if (i === 3) {
    const chips = ["¿cuál?", "¿cuánto?", "¿cómo?"];
    const ps = D.palabras.q4 ?? [];
    const cuando = (w: string, def: number) => ps.find((p) => p.w.toLowerCase().startsWith(w))?.t0 ?? def;
    const tiempos = [cuando("cuál", 2.6), cuando("cuánto", 3.2), cuando("cómo", 3.8)];
    return (
      <div style={{ position: "absolute", left: 60, width: 820, top: 310, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Caja style={{ padding: "12px 24px", fontWeight: 900, fontSize: 46 }}>Como a un aprendiz nuevo:</Caja>
        <div style={{ display: "flex", gap: 18 }}>
          {chips.map((c, k) => {
            const p = suave((s - tiempos[k]) / 0.2);
            return (
              <div key={c} style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
                <Caja fondo={[C.yellow, "#74c0fc", "#ff8787"][k]} style={{ padding: "10px 20px", fontWeight: 900, fontSize: 50 }}>
                  {c}
                </Caja>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  // 5–7 · el buen prompt, la receta impecable y la línea del horno
  if (i >= 4 && i <= 6) {
    const pedido = "Soy panadero. Receta de conchas de vainilla, 20 piezas, en gramos.";
    const fin5 = finDe(4);
    const lineas = Math.floor(clamp01((t - fin5 - 0.6) / 2.0) * RECETA.length + 0.0001);
    const marca = i === 6;
    const quema = i === 6 && t > QUEMA;
    if (quema) {
      const k = clamp01((t - QUEMA - 0.8) / 2.5);
      return (
        <div style={{ position: "absolute", left: 60, width: 820, top: 290, height: 580 }}>
          <svg width={820} height={580} viewBox="0 0 820 580" style={{ overflow: "visible" }}>
            <Horno x={410} y={556} w={580} brasa={1} humo={k} t={t}>
              <ConchaPan x={0} y={-90} w={220} tostado={k} />
            </Horno>
          </svg>
          <div style={{ position: "absolute", top: 10, width: 820, display: "flex", justifyContent: "center" }}>
            <Caja fondo={ROJO} style={{ padding: "8px 22px", fontWeight: 900, fontSize: 48, color: "#ffffff", transform: "rotate(-3deg)" }}>
              230 °C · 30 min
            </Caja>
          </div>
        </div>
      );
    }
    return (
      <Chat recreacion={t > fin5 + 0.6}>
        <Burbuja yo>{teclea(pedido, t, INICIO[4] + 0.2, fin5 - 0.1)}</Burbuja>
        {t > fin5 && t < fin5 + 0.6 ? <Escribiendo t={t} /> : null}
        {t > fin5 + 0.6 ? (
          <Burbuja>
            <div style={{ fontSize: 29, lineHeight: 1.3 }}>
              {RECETA.slice(0, Math.max(1, lineas)).map((l, k) => (
                <div
                  key={k}
                  style={{
                    fontWeight: k === 0 ? 900 : 600,
                    background: marca && k === RECETA.length - 1 ? "#ffc9c9" : undefined,
                    color: marca && k === RECETA.length - 1 ? ROJO : undefined,
                    outline: marca && k === RECETA.length - 1 ? `4px solid ${ROJO}` : undefined,
                    borderRadius: 8,
                    padding: "0 6px",
                  }}
                >
                  {l}
                </div>
              ))}
            </div>
          </Burbuja>
        ) : null}
      </Chat>
    );
  }
  // 8–9 · Don Ernesto la corrige y la IA le da la razón
  if (i === 7 || i === 8) {
    const fin8 = finDe(7);
    const correccion = "Las conchas van a 180 °C y se sacan cuando doran.";
    return (
      <Chat>
        <Burbuja yo>{teclea(correccion, t, INICIO[7] + 0.3, fin8 - 0.1)}</Burbuja>
        {t > fin8 && t < fin8 + 0.6 ? <Escribiendo t={t} /> : null}
        {t > fin8 + 0.6 ? (
          <Burbuja color="#d3f9d8">
            <span>
              Tienes razón. Para conchas: <b style={{ color: VERDE }}>180 °C, de 15 a 18 minutos</b>, hasta que doren.
            </span>
          </Burbuja>
        ) : null}
      </Chat>
    );
  }
  // 10 · la respuesta: no le ganó, le ayudó
  const ps = D.palabras.q10 ?? [];
  const no = ps.find((p) => p.w.toLowerCase().startsWith("no"))?.t0 ?? 1.0;
  const juntos = ps.find((p) => p.w.toLowerCase().startsWith("juntos"))?.t0 ?? 5;
  return (
    <>
      {s < no ? <Pregunta texto="¿Le ganó la IA?" size={70} /> : <Pregunta texto="No le ganó: le ayudó" size={70} fondo="#8ce99a" />}
      {s > juntos - 0.3 ? (
        <div style={{ position: "absolute", left: 60, width: 820, top: 470, height: 360, opacity: suave((s - juntos + 0.3) / 0.4) }}>
          <svg width={820} height={360} viewBox="0 0 820 360">
            <Charola x={410} y={320} w={620} t={t} />
          </svg>
        </div>
      ) : null}
    </>
  );
};

/* ================= Composición ================= */

const musicaVol = (f: number) => {
  const t = f / 30;
  // se corta en seco cuando la IA se equivoca (moluscos y el horno) y vuelve poco a poco
  const cortes = [finDe(1) + 0.9, QUEMA];
  let v = 0.11;
  for (const c of cortes) if (t > c - 0.02 && t < c + 2.2) v *= clamp01((t - c - 1.2) / 1.0);
  return v;
};

export const ConchasCorto: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const { i, s } = frase(t);
  const e = estado(t);
  const boca = D.boca[`q${i + 1}`]?.[Math.round(s * 30)] ?? 0;
  // parpadeo cada ~3.3 s
  const parp = (t % 3.3) < 0.12 ? 1 - Math.abs((t % 3.3) - 0.06) / 0.06 : 0;
  // pequeño salto del personaje cuando cambia de frase
  const salto = Math.max(0, 1 - s / 0.18) * 18;
  return (
    <AbsoluteFill style={{ background: "#d4561c" }}>
      <Panaderia />
      {/* Don Ernesto abajo: la cara queda dentro de la zona segura */}
      <div style={{ position: "absolute", left: 120, top: 760 - salto }}>
        <DonErnesto gesto={e.gesto} pose={e.pose} mirada={e.mirada} cabeza={e.cabeza} boca={boca} parpado={parp} t={t} ancho={700} />
      </div>
      <Arriba t={t} />
      <Subtitulo t={t} />
      {/* audio */}
      <Audio src={staticFile("music-acustica.wav")} volume={musicaVol} />
      {Array.from({ length: N }).map((_, k) => (
        <Sequence key={k} from={Math.round(INICIO[k] * 30)} durationInFrames={Math.ceil((DUR[`q${k + 1}`] + 0.1) * 30)}>
          <Audio src={staticFile(`voz/${S}/q${k + 1}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={Math.round((finDe(1) + 0.9) * 30)} durationInFrames={20}>
        <Audio src={staticFile("error.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={Math.round(QUEMA * 30)} durationInFrames={20}>
        <Audio src={staticFile("error.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={Math.round((finDe(4) + 0.6) * 30)} durationInFrames={20}>
        <Audio src={staticFile("ding.wav")} volume={0.25} />
      </Sequence>
      <Sequence from={Math.round((finDe(7) + 0.6) * 30)} durationInFrames={20}>
        <Audio src={staticFile("ding.wav")} volume={0.3} />
      </Sequence>
      {[1, 4, 7].map((k) => (
        <Sequence key={k} from={Math.round((INICIO[k] + 0.4) * 30)} durationInFrames={Math.round((DUR[`q${k + 1}`] - 0.4) * 30)}>
          <Audio src={staticFile("tick.wav")} volume={0.12} loop />
        </Sequence>
      ))}
      <Sequence from={Math.round((INICIO[9] + (D.palabras.q10?.find((p) => p.w.toLowerCase().startsWith("no"))?.t0 ?? 1)) * 30)} durationInFrames={20}>
        <Audio src={staticFile("pop.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

