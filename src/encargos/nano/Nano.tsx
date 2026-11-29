import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  getInputProps,
} from "remotion";
import { Audio } from "@remotion/media";
import { FONT } from "../../kit/theme";
import { Narracion, type Linea } from "../../kit/voz";
import duraciones from "../../voz-duraciones.json";
import VOZ from "../../../scripts/voz.json";
import { RelojCtx, type Gesto } from "./CarboVivo";
import type { Camara } from "../../kit/three/Lienzo";
import {
  Cabello,
  Camiseta,
  CieloSat,
  Compuesto,
  EnLab,
  Equipo,
  FuturoSats,
  GrafenoEsc,
  Lejos,
  Muestras,
  Oxigeno,
  Peligros,
  prog,
  Pruebas,
  SatEscudo,
  TierraSats,
  Zoom,
  type PropsEscena,
} from "./Escenas";

// "Space Armor: How Nanotechnology Protects Satellites!" — video vertical para niños de 10 a 13 años.
// Voz: Kokoro am_puck (inglés). Carbo explica y, mientras habla, se ve el fenómeno animado.

const DUR = duraciones.nano as Record<string, number>;
const TEXTO = VOZ.nano as Record<string, string>;
const FPS = 30;
const INTRO = 20;
const PAUSA = 12;
const CAMBIO = 36;
const OUTRO = 90;

type Over = (s: number, d: number, t: number[]) => React.ReactNode;
type Escena = {
  lineas: string[];
  Comp: React.FC<PropsEscena & { t: number[] }>;
  presentador?: Gesto | ((s: number, t: number[]) => Gesto);
  over?: Over;
};

// ---------- piezas 2D ----------

const usePopEn = (s: number, at: number) => {
  const { fps } = useVideoConfig();
  return spring({
    frame: Math.round((s - at) * fps),
    fps,
    config: { damping: 11 },
  });
};

const Titulo: React.FC<{
  s: number;
  at?: number;
  children: React.ReactNode;
  sub?: React.ReactNode;
  top?: number;
  color?: string;
  size?: number;
}> = ({
  s,
  at = 0,
  children,
  sub,
  top = 170,
  color = "#ffffff",
  size = 84,
}) => {
  const p = usePopEn(s, at);
  if (s < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 40,
        right: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
        opacity: Math.min(1, p * 1.5),
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          color,
          textAlign: "center",
          lineHeight: 1.05,
          textShadow: "0 6px 0 #0008, 0 0 30px #0009",
          WebkitTextStroke: "3px #0b1630",
        }}
      >
        {children}
      </div>
      {sub ? (
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: "#0b1630",
            background: "#ffd43b",
            borderRadius: 22,
            padding: "6px 26px",
            textAlign: "center",
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

const Tarjeta: React.FC<{
  s: number;
  at: number;
  icono: string;
  txt: string;
  color: string;
  x: number;
  y: number;
}> = ({ s, at, icono, txt, color, x, y }) => {
  const p = usePopEn(s, at);
  if (s < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${p})`,
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "#ffffffee",
        border: `6px solid ${color}`,
        borderRadius: 30,
        padding: "10px 26px",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 46,
        color: "#0b1630",
        boxShadow: "0 10px 30px #0006",
      }}
    >
      <span style={{ fontSize: 60 }}>{icono}</span>
      {txt}
    </div>
  );
};

/** Gráfica del estudio: pérdida de masa relativa con oxígeno atómico. */
const Grafica: React.FC<{ s: number; t: number[] }> = ({ s, t }) => {
  const barras = [
    { txt: "Polyimide", v: 100, at: t[0] + 1.5, color: "#e8890c", nota: "" },
    { txt: "+ Graphene", v: 53, at: t[0] + 6, color: "#748ffc", nota: "−47%" },
    {
      txt: "+ Graphene + Silica",
      v: 29,
      at: t[1] + 1,
      color: "#20c997",
      nota: "−71%",
    },
  ];
  return (
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 50,
        right: 50,
        background: "#ffffffee",
        borderRadius: 36,
        padding: "30px 36px",
        fontFamily: FONT,
        boxShadow: "0 12px 40px #0008",
      }}
    >
      <div
        style={{
          fontSize: 40,
          fontWeight: 900,
          color: "#0b1630",
          textAlign: "center",
        }}
      >
        Mass lost with atomic oxygen
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#495057",
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        polyimide alone = 100
      </div>
      {barras.map((b) => {
        const k = prog(s, b.at, b.at + 1);
        return (
          <div
            key={b.txt}
            style={{ marginBottom: 22, opacity: s >= b.at ? 1 : 0.15 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 38,
                fontWeight: 900,
                color: "#0b1630",
              }}
            >
              <span>{b.txt}</span>
              <span style={{ color: b.color }}>{b.nota}</span>
            </div>
            <div
              style={{
                height: 54,
                background: "#e9ecef",
                borderRadius: 27,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${b.v * k}%`,
                  height: "100%",
                  background: b.color,
                  borderRadius: 27,
                }}
              />
            </div>
          </div>
        );
      })}
      {s >= t[2] ? (
        <div
          style={{
            fontSize: 38,
            fontWeight: 900,
            color: "#2b8a3e",
            textAlign: "center",
          }}
        >
          Less mass lost = better armor! 🛡️
        </div>
      ) : null}
    </div>
  );
};

// ---------- escenas ----------

const lab =
  (
    g: (s: number, t: number[]) => Gesto,
    cam?: (s: number) => Camara,
  ): Escena["Comp"] =>
  ({ s, d, t }) => <EnLab s={s} d={d} gesto={(x) => g(x, t)} cam={cam} />;

const ESCENAS: Escena[] = [
  {
    lineas: ["n01"],
    Comp: lab((s) => (s < 1.4 ? "celebra" : "saluda")),
    over: (s) => (
      <Titulo
        s={s}
        at={0.1}
        size={120}
        color="#ffd43b"
        sub="How Nanotechnology Protects Satellites!"
      >
        SPACE ARMOR
      </Titulo>
    ),
  },
  {
    lineas: ["n02"],
    Comp: ({ s, d }) => <CieloSat s={s} d={d} />,
    presentador: "arriba",
    over: (s) => (
      <Titulo s={s} at={0.2} sub="in outer space">
        How do satellites survive? 🛰️
      </Titulo>
    ),
  },
  {
    lineas: ["n03", "n04"],
    Comp: ({ s, d, t }) => (
      <TierraSats
        s={s}
        d={d}
        alerta={prog(s, t[1], t[1] + 0.4) * (0.6 + 0.4 * Math.sin(s * 10))}
      />
    ),
    presentador: "apunta",
    over: (s, d, t) => (
      <>
        <Tarjeta
          s={s}
          at={t[0] + 0.9}
          icono="🌦️"
          txt="Weather"
          color="#4dabf7"
          x={70}
          y={190}
        />
        <Tarjeta
          s={s}
          at={t[0] + 1.9}
          icono="📍"
          txt="GPS"
          color="#51cf66"
          x={600}
          y={190}
        />
        <Tarjeta
          s={s}
          at={t[0] + 2.7}
          icono="💬"
          txt="Talk"
          color="#fcc419"
          x={70}
          y={330}
        />
        <Tarjeta
          s={s}
          at={t[0] + 4.2}
          icono="📶"
          txt="Internet"
          color="#cc5de8"
          x={560}
          y={330}
        />
        {s >= t[1] ? (
          <Titulo s={s} at={t[1] + 0.3} top={500} color="#ff6b6b" size={96}>
            ⚠️ DANGER!
          </Titulo>
        ) : null}
      </>
    ),
  },
  {
    lineas: ["n05"],
    Comp: lab((s) => (s < 2.5 ? "explica" : "celebra")),
    over: (s) => (
      <Titulo
        s={s}
        at={2.6}
        color="#69db7c"
        size={92}
        sub="something extremely small ✨"
      >
        NANOTECHNOLOGY
      </Titulo>
    ),
  },
  {
    lineas: ["n06", "n07"],
    Comp: ({ s, d }) => <Camiseta s={s} d={d} />,
    presentador: (s, t) => (s >= t[1] ? "piensa" : "explica"),
    over: (s, d) => (
      <>
        {s < d * 0.5 ? (
          <Titulo s={s} at={0.6} color="#a5d8ff">
            ❄️ Freezing winter
          </Titulo>
        ) : (
          <Titulo s={s} at={d * 0.5} color="#ffa94d">
            🔥 Very hot fire!
          </Titulo>
        )}
      </>
    ),
  },
  {
    lineas: ["n08", "n09"],
    Comp: ({ s, d, t }) => (
      <Peligros s={s} d={d} fases={[t[1] + 0.6, t[1] + 2.4, t[1] + 4.3]} />
    ),
    presentador: "apunta",
    over: (s, d, t) => (
      <>
        <Titulo s={s} at={0.2}>
          Space challenges!
        </Titulo>
        <Tarjeta
          s={s}
          at={t[1] + 0.6}
          icono="🌡️"
          txt="Hot & cold"
          color="#ff6b6b"
          x={90}
          y={330}
        />
        <Tarjeta
          s={s}
          at={t[1] + 2.4}
          icono="☢️"
          txt="Radiation"
          color="#fcc419"
          x={530}
          y={330}
        />
        <Tarjeta
          s={s}
          at={t[1] + 4.3}
          icono="☄️"
          txt="Space debris"
          color="#adb5bd"
          x={250}
          y={470}
        />
      </>
    ),
  },
  {
    lineas: ["n10", "n11"],
    Comp: ({ s, d }) => <Oxigeno s={s} d={d} />,
    presentador: "apunta",
    over: (s, d, t) => (
      <>
        <Titulo s={s} at={0.3} color="#ff8787" sub="the invisible enemy">
          ATOMIC OXYGEN
        </Titulo>
        {s >= t[1] ? (
          <div
            style={{
              position: "absolute",
              top: 480,
              left: 90,
              right: 90,
              display: "flex",
              justifyContent: "space-around",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 40,
              color: "#fff",
              background: "#0b1630cc",
              borderRadius: 28,
              padding: "14px 0",
            }}
          >
            <span>🔴🔴 O₂ = air we breathe</span>
            <span>🔴 O = one atom alone</span>
          </div>
        ) : null}
      </>
    ),
  },
  {
    lineas: ["n12", "n13"],
    Comp: lab((s, t) => (s < t[1] ? "piensa" : "celebra")),
    over: (s, d, t) => (
      <>
        {s < t[1] ? (
          <Titulo s={s} at={0.2} size={110}>
            How? 🤔
          </Titulo>
        ) : (
          <Titulo s={s} at={t[1]} color="#ffd43b" size={92}>
            The exciting part! 🎉
          </Titulo>
        )}
      </>
    ),
  },
  {
    lineas: ["n14", "n15"],
    Comp: ({ s, d, t }) => <Cabello s={s} d={d} corte={t[1] + 2.2} />,
    presentador: "explica",
    over: (s, d, t) =>
      s < t[1] ? (
        <Titulo
          s={s}
          at={0.3}
          color="#0b1630"
          sub="working with incredibly tiny materials"
        >
          NANO = SUPER TINY
        </Titulo>
      ) : (
        <Titulo
          s={s}
          at={t[1] + 0.3}
          color="#0b1630"
          sub="thousands of tiny pieces!"
        >
          1 hair ➜ ✂️
        </Titulo>
      ),
  },
  {
    lineas: ["n16"],
    Comp: lab(
      () => "apunta",
      (s) => ({
        pos: [0.45 - s * 0.04, 1.55, 4.6],
        mira: [0.6, 1.55, -1.0],
        fov: 42,
      }),
    ),
    over: (s) => (
      <Titulo s={s} at={0.4} size={70} sub="graphene + carbon nanotubes">
        Carbon-based nanomaterials
      </Titulo>
    ),
  },
  {
    lineas: ["n17"],
    Comp: ({ s, d }) => <GrafenoEsc s={s} d={d} />,
    presentador: "apunta",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        color="#74c0fc"
        size={100}
        sub="carbon atoms in a honeycomb 🐝"
      >
        GRAPHENE
      </Titulo>
    ),
  },
  {
    lineas: ["n18"],
    Comp: ({ s, d }) => (
      <GrafenoEsc
        s={s}
        d={d}
        enrolla={Math.max(0.001, prog(s, 0.4, d - 0.6))}
      />
    ),
    presentador: "apunta",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        color="#74c0fc"
        size={88}
        sub="graphene rolled into a tiny tube"
      >
        CARBON NANOTUBE
      </Titulo>
    ),
  },
  {
    lineas: ["n19"],
    Comp: ({ s, d }) => {
      const a = d * 0.35;
      const b = d * 0.55;
      const c = d * 0.75;
      const dobla =
        s >= a && s < b
          ? Math.sin((s - a) * 6) * 0.35 * Math.exp(-(s - a) * 1.5)
          : 0;
      const elec = s >= b && s < c ? 0.6 + 0.4 * Math.sin(s * 14) : 0;
      const term = s >= c ? prog(s, c, c + 0.8) : 0;
      return (
        <GrafenoEsc
          s={s}
          d={d}
          enrolla={1}
          dobla={dobla}
          brillo={elec || term * 0.7}
          color={term > 0 ? "#e8590c" : elec > 0 ? "#fab005" : "#343844"}
        />
      );
    },
    presentador: "explica",
    over: (s, d) => (
      <>
        <Titulo s={s} at={0.2} size={70}>
          Amazing properties!
        </Titulo>
        <Tarjeta
          s={s}
          at={d * 0.35}
          icono="💪"
          txt="Mechanical"
          color="#4dabf7"
          x={70}
          y={330}
        />
        <Tarjeta
          s={s}
          at={d * 0.55}
          icono="⚡"
          txt="Electrical"
          color="#fcc419"
          x={560}
          y={330}
        />
        <Tarjeta
          s={s}
          at={d * 0.75}
          icono="🌡️"
          txt="Thermal"
          color="#ff6b6b"
          x={320}
          y={470}
        />
      </>
    ),
  },
  {
    lineas: ["n20"],
    Comp: ({ s, d }) => <Compuesto s={s} d={d} />,
    presentador: "apunta",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        color="#ffa94d"
        size={84}
        sub="tiny materials + other substances"
      >
        NANOCOMPOSITES
      </Titulo>
    ),
  },
  {
    lineas: ["n21"],
    Comp: ({ s, d }) => <Equipo s={s} d={d} />,
    presentador: "celebra",
    over: (s, d) => (
      <>
        <Titulo s={s} at={0.2} color="#ffd43b" size={92}>
          SUPERHERO TEAM! 🦸
        </Titulo>
        {s >= d * 0.6 ? (
          <Titulo s={s} at={d * 0.6} top={330} size={60} color="#66d9e8">
            stronger + more resistant
          </Titulo>
        ) : null}
      </>
    ),
  },
  {
    lineas: ["n22"],
    Comp: ({ s, d }) => <SatEscudo s={s} d={d} />,
    presentador: "apunta",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        color="#66d9e8"
        size={80}
        sub="against atomic oxygen"
      >
        🛡️ Space armor!
      </Titulo>
    ),
  },
  {
    lineas: ["n23", "n24", "n25"],
    Comp: ({ s, d }) => <Muestras s={s} d={d} />,
    presentador: "explica",
    over: (s, d, t) => (
      <>
        <Titulo s={s} at={0.1} size={62} top={150}>
          One study found… 🔬
        </Titulo>
        <Grafica s={s} t={t} />
      </>
    ),
  },
  {
    lineas: ["n26"],
    Comp: ({ s, d }) => <FuturoSats s={s} d={d} />,
    presentador: "celebra",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        size={70}
        color="#66d9e8"
        sub="for future space technology 🚀"
      >
        Better protection
      </Titulo>
    ),
  },
  {
    lineas: ["n27", "n28"],
    Comp: lab((s, t) => (s < t[1] ? "piensa" : "explica")),
    over: (s, d, t) => (
      <>
        {s < t[1] ? (
          <Titulo s={s} at={0.2} size={90}>
            What does it mean? 🤔
          </Titulo>
        ) : null}
        <Tarjeta
          s={s}
          at={t[1] + 2.6}
          icono="🪶"
          txt="Lighter"
          color="#4dabf7"
          x={80}
          y={190}
        />
        <Tarjeta
          s={s}
          at={t[1] + 3.4}
          icono="💪"
          txt="Stronger"
          color="#51cf66"
          x={570}
          y={190}
        />
        <Tarjeta
          s={s}
          at={t[1] + 4.4}
          icono="🛡️"
          txt="More resistant"
          color="#fcc419"
          x={230}
          y={330}
        />
      </>
    ),
  },
  {
    lineas: ["n29"],
    Comp: ({ s, d }) => <Pruebas s={s} d={d} gesto="piensa" />,
    over: (s) => (
      <Titulo s={s} at={0.3} size={70} sub="before they can be widely used">
        Test ➜ Improve ➜ Test again 🔁
      </Titulo>
    ),
  },
  {
    lineas: ["n30"],
    Comp: ({ s, d }) => <Zoom s={s} d={d} />,
    presentador: "celebra",
    over: (s) => (
      <Titulo
        s={s}
        at={0.3}
        size={66}
        color="#ffd43b"
        sub="come from the smallest things!"
      >
        The biggest discoveries…
      </Titulo>
    ),
  },
  {
    lineas: ["n31"],
    Comp: ({ s, d }) => <Lejos s={s} d={d} />,
    presentador: "arriba",
    over: (s) => (
      <Titulo s={s} at={0.5} size={80} color="#ffa94d">
        Explore even farther! 🚀
      </Titulo>
    ),
  },
  {
    lineas: ["n32"],
    Comp: lab(() => "saluda"),
    over: (s) => (
      <Titulo
        s={s}
        at={0.2}
        size={88}
        color="#ffd43b"
        sub="Never stop being curious about science! 🔬"
      >
        Thanks for watching!
      </Titulo>
    ),
  },
];

// ---------- línea de tiempo ----------

type Tramo = { esc: Escena; desde: number; hasta: number; t: number[] };
const LINEAS: Linea[] = [];
const TRAMOS: Tramo[] = (() => {
  let f = INTRO;
  const out: Tramo[] = [];
  ESCENAS.forEach((esc, k) => {
    const desde = k === 0 ? 0 : f;
    const t: number[] = [];
    esc.lineas.forEach((id, j) => {
      t.push((f - desde) / FPS);
      LINEAS.push({ id, at: f });
      f +=
        Math.ceil(DUR[id] * FPS) + (j < esc.lineas.length - 1 ? PAUSA : CAMBIO);
    });
    out.push({
      esc,
      desde,
      hasta: k === ESCENAS.length - 1 ? f + OUTRO : f,
      t,
    });
  });
  return out;
})();
export const TOTAL_NANO = TRAMOS[TRAMOS.length - 1].hasta;
/** El video se entrega a 24 fps (20 % menos cuadros); internamente todo se calcula en cuadros de 30 fps. */
export const FPS_NANO = 24;
export const CUADROS_NANO = Math.ceil((TOTAL_NANO * FPS_NANO) / FPS);

/** Subtítulos: la frase en pedazos de ~6 palabras, repartidos según su largo. */
const Subtitulos: React.FC<{ f: number; lado: boolean }> = ({ f, lado }) => {
  const l = LINEAS.find((x) => f >= x.at && f < x.at + DUR[x.id] * FPS + 8);
  if (!l) return null;
  const palabras = TEXTO[l.id].split(" ");
  const trozos: string[] = [];
  for (let i = 0; i < palabras.length; i += 6)
    trozos.push(palabras.slice(i, i + 6).join(" "));
  const total = trozos.reduce((a, b) => a + b.length, 0);
  const t = (f - l.at) / (DUR[l.id] * FPS);
  let acum = 0;
  let actual = trozos[trozos.length - 1];
  for (const tr of trozos) {
    acum += tr.length / total;
    if (t <= acum) {
      actual = tr;
      break;
    }
  }
  return (
    <div
      style={{
        position: "absolute",
        left: lado ? 470 : 60,
        right: lado ? 30 : 60,
        top: lado ? 1560 : 1640,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#0b1630dd",
          border: "4px solid #ffd43b",
          borderRadius: 26,
          padding: "14px 26px",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: lado ? 42 : 48,
          lineHeight: 1.2,
          color: "#ffffff",
          textAlign: "center",
        }}
      >
        {actual}
      </div>
    </div>
  );
};

export const Nano: React.FC = () => {
  const f = Math.round((useCurrentFrame() * FPS) / FPS_NANO);
  const tramo =
    TRAMOS.find((x) => f >= x.desde && f < x.hasta) ??
    TRAMOS[TRAMOS.length - 1];
  const l = [...LINEAS].reverse().find((x) => f >= x.at) ?? null;
  const reloj = { f, frase: l ? l.id : null, desde: l ? l.at : 0 };
  const s = (f - tramo.desde) / FPS;
  const d = (tramo.hasta - tramo.desde) / FPS;
  const { esc, t } = tramo;
  const entra = interpolate(f - tramo.desde, [0, 8], [1.06, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <RelojCtx.Provider value={reloj}>
      <AbsoluteFill style={{ backgroundColor: "#0b1630" }}>
        <AbsoluteFill style={{ transform: `scale(${entra})` }}>
          <esc.Comp s={s} d={d} t={t} />
        </AbsoluteFill>
        {esc.over ? esc.over(s, d, t) : null}
        <Subtitulos f={f} lado={false} />
      </AbsoluteFill>
      {getInputProps().sinAudio ? null : (
        <>
          <Narracion short="nano" lineas={LINEAS} />
          <Sequence layout="none" name="Música">
            <Audio
              src={staticFile("music-curious.wav")}
              loop
              volume={(fr) => {
                const habla = LINEAS.some(
                  (x) => fr >= x.at - 4 && fr < x.at + DUR[x.id] * FPS + 6,
                );
                const fin = interpolate(
                  fr,
                  [TOTAL_NANO - 40, TOTAL_NANO],
                  [1, 0],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  },
                );
                return (habla ? 0.07 : 0.18) * fin;
              }}
            />
          </Sequence>
        </>
      )}
    </RelojCtx.Provider>
  );
};
