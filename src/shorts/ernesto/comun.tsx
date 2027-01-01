import React from "react";
import { AbsoluteFill } from "remotion";
import { C, MONO } from "../../kit/theme";
import { DonErnesto, type Gesto, type Pose } from "../../kit/personajes/DonErnesto";

// Piezas comunes de Don Ernesto #4 en adelante: tiempos de las frases, cajas de texto, chat del celular, teclado, subtítulos
// y el dibujo de Don Ernesto con sus movimientos (respira, brinca, se estira al cambiar de gesto, parpadea).

export const TINTA = "#1d1510";
export const ROJO = "#e03131";
export const VERDE = "#8ce99a";
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

export type Palabra = { w: string; t0: number; t1: number };
export type Datos = { boca: Record<string, number[]>; palabras: Record<string, Palabra[]> };

const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ]/g, "");

/** Línea de tiempo de un episodio: dónde empieza cada frase y cómo encontrar el segundo exacto de una palabra. */
export const hazLinea = (DUR: Record<string, number>, D: Datos, pausa: number[]) => {
  const N = pausa.length;
  const INICIO: number[] = [];
  let t = 0;
  for (let i = 0; i < N; i++) {
    INICIO.push(t);
    t += DUR[`q${i + 1}`] + pausa[i];
  }
  INICIO.push(t);
  const frase = (x: number) => {
    let i = 0;
    while (i < N - 1 && x >= INICIO[i + 1]) i++;
    return { i, s: x - INICIO[i] };
  };
  const en = (q: number, s: number) => INICIO[q - 1] + s;
  const finDe = (q: number) => INICIO[q - 1] + DUR[`q${q}`];
  /** segundo absoluto en que empieza la n-ésima palabra de la frase q que empieza con `pre` ("=" para palabra exacta) */
  const palabra = (q: number, pre: string, def: number, n = 0) => {
    const exacta = pre.startsWith("=");
    const ps = (D.palabras[`q${q}`] ?? []).filter((w) => (exacta ? norm(w.w) === norm(pre.slice(1)) : norm(w.w).startsWith(norm(pre))));
    return INICIO[q - 1] + (ps[n] ? ps[n].t0 : def);
  };
  const boca = (x: number) => {
    const { i, s } = frase(x);
    return D.boca[`q${i + 1}`]?.[Math.round(s * 30)] ?? 0;
  };
  return { N, INICIO, frase, en, finDe, palabra, boca, total: Math.ceil(t * 30) };
};

/* ================= Cajas y textos ================= */

export const Caja: React.FC<{ children: React.ReactNode; fondo?: string; style?: React.CSSProperties }> = ({ children, fondo = "#ffffff", style }) => (
  <div style={{ background: fondo, border: `6px solid ${TINTA}`, borderRadius: 28, boxShadow: `9px 9px 0 ${TINTA}`, fontFamily: "Poppins", color: TINTA, ...style }}>{children}</div>
);

export const Pregunta: React.FC<{ texto: React.ReactNode; size?: number; fondo?: string; t?: number; top?: number; color?: string }> = ({ texto, size = 58, fondo = C.yellow, t = 1, top = 300, color }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", justifyContent: "center" }}>
    <Caja fondo={fondo} style={{ padding: "14px 26px", fontWeight: 900, fontSize: size, lineHeight: 1.08, textAlign: "center", color: color ?? TINTA, transform: `rotate(${-2 + Math.sin(t * 2) * 0.8}deg)` }}>
      {texto}
    </Caja>
  </div>
);

export const Aparece: React.FC<{ en: number; t: number; children: React.ReactNode }> = ({ en, t, children }) => {
  const p = suave((t - en) / 0.2);
  if (p <= 0) return null;
  return <div style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>{children}</div>;
};

export const Arriba: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 300, gap = 12 }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);

export const Sello: React.FC<{ t: number; en: number; texto: string; color?: string; top?: number; size?: number }> = ({ t, en: e, texto, color = ROJO, top = 300, size = 96 }) => {
  if (t < e) return null;
  const k = 1 + 0.6 * Math.max(0, 1 - (t - e) / 0.2);
  return (
    <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-10deg) scale(${k})`, border: `10px solid ${color}`, color, borderRadius: 20, padding: "6px 30px", fontFamily: "Poppins", fontWeight: 900, fontSize: size, background: "rgba(255,255,255,0.9)", whiteSpace: "nowrap" }}>{texto}</div>
    </div>
  );
};

/** Chip chico de fuente o aviso, dentro de la zona segura. */
export const Chip: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1090 }) => (
  <div style={{ position: "absolute", left: 60, width: 820, top, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontSize: 24, color: "#f1f3f5", background: "rgba(8,10,16,0.78)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </div>
);

/* ================= Chat del celular ================= */

export const Burbuja: React.FC<{ yo?: boolean; children: React.ReactNode; color?: string; size?: number }> = ({ yo, children, color, size = 34 }) => (
  <div style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "92%" }}>
    <div style={{ background: color ?? (yo ? "#1c7ed6" : "#ffffff"), color: yo ? "#ffffff" : TINTA, border: `4px solid ${TINTA}`, borderRadius: 22, padding: "10px 18px", fontSize: size, fontWeight: yo ? 700 : 600, lineHeight: 1.25 }}>
      {children}
    </div>
  </div>
);

export const Puntos: React.FC<{ t: number }> = ({ t }) => (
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

export const teclea = (texto: string, t: number, t0: number, t1: number) => texto.slice(0, Math.round(texto.length * clamp01((t - t0) / (t1 - t0))));

export const Marca: React.FC<{ on: boolean; children: React.ReactNode; color?: string }> = ({ on, children, color = C.yellow }) => (
  <span style={{ background: on ? color : undefined, borderRadius: 6, padding: on ? "0 4px" : 0, fontWeight: on ? 900 : undefined }}>{children}</span>
);

export const Teclado: React.FC<{ t: number; escribe: boolean }> = ({ t, escribe }) => {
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

export const FondoDesenfocado: React.FC<{ color?: [string, string] }> = ({ color = ["#ffa94d", "#d9480f"] }) => (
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

/** Marco del celular en primer plano (pantalla de 684×794 aprox.). */
export const MarcoCelular: React.FC<{ children: React.ReactNode; color?: [string, string] }> = ({ children, color }) => (
  <AbsoluteFill>
    <FondoDesenfocado color={color} />
    <div style={{ position: "absolute", left: 110, top: 296, width: 720, height: 830, background: "#212529", borderRadius: 56, border: `7px solid ${TINTA}`, boxShadow: `12px 12px 0 rgba(0,0,0,0.35)`, padding: 18 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 40, overflow: "hidden", background: "#f1f3f5", display: "flex", flexDirection: "column", position: "relative" }}>{children}</div>
    </div>
  </AbsoluteFill>
);

/** Pantalla de chat con la IA (los mensajes son recreación). */
export const Chat: React.FC<{ t: number; globos: React.ReactNode[]; escribe?: boolean; color?: [string, string] }> = ({ t, globos, escribe = false, color }) => (
  <MarcoCelular color={color}>
    <div style={{ background: "#212529", color: "#ffffff", padding: "14px 24px", fontFamily: "Poppins", fontWeight: 800, fontSize: 34, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span>💬 Chat con IA</span>
      <span style={{ fontFamily: MONO, fontSize: 22, background: "#495057", padding: "4px 10px", borderRadius: 8 }}>Recreación</span>
    </div>
    <div style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14, fontFamily: "Poppins", overflow: "hidden", justifyContent: "flex-end" }}>{globos}</div>
    {escribe ? <Teclado t={t} escribe /> : null}
  </MarcoCelular>
);

/* ================= Subtítulos ================= */

export const Subtitulo: React.FC<{ ps: Palabra[]; s: number; dur: number; otro?: string }> = ({ ps, s, dur, otro }) => {
  if (s > dur + 0.25 || !ps.length) return null;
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
      <div style={{ background: otro ?? "rgba(20,14,10,0.85)", border: `4px solid ${TINTA}`, borderRadius: 18, padding: "6px 20px", fontFamily: "Poppins", fontWeight: 800, fontSize: 44, color: "#ffffff", textAlign: "center", whiteSpace: "nowrap" }}>
        {otro ? "📞 " : null}
        {bloque.map((j) => (
          <span key={j} style={{ color: j === k ? C.yellow : "#ffffff" }}>
            {ps[j].w}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ================= Don Ernesto con movimiento ================= */

export type Clave = [number, Gesto, Pose, [number, number]?, number?];
export const claveDe = (claves: Clave[], t: number) => {
  let k = 0;
  while (k < claves.length - 1 && t >= claves[k + 1][0]) k++;
  return claves[k];
};

export const ErnestoVivo: React.FC<{ t: number; clave: Clave; boca: number; x: number; y: number; w: number; paso?: number; dx?: number }> = ({ t, clave, boca, x, y, w, paso = 0, dx = 0 }) => {
  const [kt, gesto, pose, mirada = [0, 0], inclina = 0] = clave;
  const parp = t % 3.3 < 0.12 ? 1 - Math.abs((t % 3.3) - 0.06) / 0.06 : 0;
  const estiron = 1 + 0.05 * Math.max(0, 1 - (t - kt) / 0.15);
  const brinco = gesto === "asustado" ? Math.max(0, Math.sin(Math.min(1, (t - kt) / 0.35) * Math.PI)) * 60 : 0;
  const vaiven = Math.sin(t * 1.6) * 6;
  const cabeza = Math.sin(t * 1.3) * 2 + boca * 3 + (gesto === "duda" ? -6 : gesto === "orgulloso" ? 4 : 0);
  return (
    <div style={{ position: "absolute", left: x + vaiven + dx, top: y - paso - brinco, transform: `scaleY(${estiron})`, transformOrigin: `${w / 2}px ${w * 1.5}px` }}>
      <DonErnesto gesto={gesto} pose={pose} mirada={mirada} cabeza={cabeza} inclina={inclina + (paso ? Math.sin(t * 13) * 3 : 0)} boca={boca} parpado={parp} t={t} ancho={w} />
    </div>
  );
};
