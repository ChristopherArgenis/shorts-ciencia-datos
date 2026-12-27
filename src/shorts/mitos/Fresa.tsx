import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "../errores/Cohete";
import duraciones from "../../voz-duraciones.json";

// Mitos de la IA #2 · "La IA que escribe ensayos no sabe contar las erres de una palabra".
// Un modelo de lenguaje no lee letras: el texto se corta antes en "tokens" (fichas) y cada ficha se vuelve un número.
// Verificado con el tokenizador de GPT-4 (cl100k_base, archivo tokenizer.json de Xenova/gpt-4 en Hugging Face):
//   · "Me encantan las fresas" → Me | enc | antan | las | f | resas → 7979, 3289, 67289, 5252, 282, 39054
//   · en "How many r's are in strawberry?", la palabra " strawberry" es UNA sola ficha: la 73700.
// Ejemplo real: en 2024 se volvió viral que GPT-4o y Claude respondían que "strawberry" tiene 2 erres (son 3).
// Fuente: TechCrunch, "Why AI can't spell 'strawberry'" (27 ago 2024). Los modelos que razonan paso a paso ya suelen acertar.
// Three.js (LienzoCine + lente nítida) y textos 2D. Voz VoxCPM2 local (voz "C"). Zona segura: x 48–888 · y 288–1248.

const S = "mit2" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const VIOLETA = "#5f3dc4";
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
/** salto con rebote de 0 a 1 (para fichas que aparecen) */
const rebote = (x: number) => {
  const k = clamp01(x);
  return 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 5) * (1 - k);
};

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, fuente = "Poppins") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/* ================= Ficha 3D con texto ================= */

const Ficha: React.FC<{
  t: string;
  color: string;
  tinta?: string;
  ancho?: number;
  alto?: number;
  pos?: [number, number, number];
  escala?: number;
  giro?: number;
  mono?: boolean;
}> = ({ t, color, tinta = TINTA, ancho = 0.5, alto = 0.5, pos = [0, 0, 0], escala = 1, giro = 0, mono }) => {
  const W = 512;
  const H = Math.round((512 * alto) / ancho);
  const tex = useTexLetras(W, H, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
    const size = Math.min(H * 0.62, (W * 1.5) / Math.max(1, t.length));
    texto(g, t, W / 2, H / 2 + size * 0.05, size, tinta, 800, mono ? MONO : "Poppins");
  });
  return (
    <group position={pos} scale={escala} rotation={[0, 0, giro]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[ancho, alto, 0.14]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.071]}>
        <planeGeometry args={[ancho * 0.94, alto * 0.94]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
    </group>
  );
};

/* ================= 1 · El chat en el celular ================= */

const dibujaChat = (g: CanvasRenderingContext2D) => {
  const W = 540;
  const H = 1100;
  g.fillStyle = "#f1f3f5";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#212529";
  g.fillRect(0, 0, W, 120);
  texto(g, "💬 Chat con IA", W / 2, 70, 38, "#ffffff", 800);
  // pregunta
  g.fillStyle = "#1c7ed6";
  g.beginPath();
  g.roundRect(110, 190, 400, 200, 34);
  g.fill();
  texto(g, "¿Cuántas r", 310, 245, 44, "#ffffff", 800);
  texto(g, "tiene", 310, 295, 44, "#ffffff", 800);
  texto(g, "strawberry?", 310, 347, 44, "#ffffff", 800);
  // respuesta equivocada
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(30, 440, 420, 220, 34);
  g.fill();
  g.strokeStyle = "#ced4da";
  g.lineWidth = 4;
  g.stroke();
  texto(g, "“strawberry”", 240, 500, 40, "#212529", 700);
  texto(g, "tiene", 240, 553, 40, "#212529", 700);
  texto(g, "2 r.", 240, 612, 62, ROJO, 900);
  // caja de texto
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(24, 960, W - 48, 90, 45);
  g.fill();
  g.strokeStyle = "#adb5bd";
  g.stroke();
  texto(g, "Escribe un mensaje…", W / 2 - 40, 1005, 32, "#adb5bd", 600);
};

const formaCelular = (W: number, H: number) => {
  const r = 0.14;
  const sh = new THREE.Shape();
  sh.moveTo(-W / 2 + r, -H / 2);
  sh.lineTo(W / 2 - r, -H / 2);
  sh.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
  sh.lineTo(W / 2, H / 2 - r);
  sh.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2);
  sh.lineTo(-W / 2 + r, H / 2);
  sh.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r);
  sh.lineTo(-W / 2, -H / 2 + r);
  sh.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -0.04);
  return g;
};

const Celular: React.FC<{ s: number }> = ({ s }) => {
  const W = 1.0;
  const H = 2.04;
  const forma = useMemo(() => formaCelular(W, H), []);
  const pantalla = useTexLetras(540, 1100, dibujaChat);
  const gy = -0.24 + Math.sin(s * 1.3) * 0.04;
  return (
    <group>
      <mesh receiveShadow position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#5f3dc4" roughness={0.6} />
      </mesh>
      <group rotation={[0, gy, 0.04]}>
        <mesh geometry={forma} castShadow receiveShadow>
          <meshStandardMaterial color="#212529" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[W - 0.08, H - 0.1]} />
          <meshStandardMaterial map={pantalla} emissiveMap={pantalla} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.2} />
        </mesh>
        <mesh position={[0, H / 2 - 0.09, 0.07]}>
          <boxGeometry args={[0.22, 0.05, 0.01]} />
          <meshStandardMaterial color="#0b0d12" />
        </mesh>
        {[0.45, 0.25].map((y) => (
          <mesh key={y} castShadow position={[W / 2 + 0.03, y, 0]}>
            <boxGeometry args={[0.03, 0.14, 0.04]} />
            <meshStandardMaterial color="#343a40" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const LienzoChat: React.FC<{ s: number }> = ({ s }) => {
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.35, 0.45, 6.4], mira: [0, 0.1, 0], fov: 40 }],
        [6, { pos: [0.15, 0.4, 6.0], mira: [0, 0.1, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.3,
  );
  return (
    <LienzoCine
      cam={cam}
      fondo="#3b1d8f"
      sol={{ pos: [2, 3, 4], color: colorSol(35), intensidad: 4, caja: 3 }}
      cielo={{ arriba: "#ffe8cc", abajo: "#3b1d8f", intensidad: 0.5 }}
      ambiente={0.3}
      lente={NITIDA}
    >
      <Celular s={s} />
    </LienzoCine>
  );
};

/* ================= 2 · Leer con sellos ================= */

const Sello: React.FC<{ silaba: string; x: number; baja: number; s: number; color: string }> = ({ silaba, x, baja, s, color }) => {
  // baja en 0.25 s, se queda 0.15 s y sube en 0.35 s
  const d = s - baja;
  const y = d < -0.25 ? 1.4 : d < 0 ? 1.4 - 1.4 * suave((d + 0.25) / 0.25) : d < 0.15 ? 0 : 1.4 * suave((d - 0.15) / 0.35) * 0.8;
  const huella = useTexLetras(512, 256, (g) => {
    g.clearRect(0, 0, 512, 256);
    texto(g, silaba, 256, 136, 200, color, 900);
  });
  return (
    <group position={[x, 0, 0]}>
      {/* huella de tinta en el papel */}
      {s > baja ? (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.45]} />
          <meshBasicMaterial map={huella} transparent toneMapped={false} />
        </mesh>
      ) : null}
      <group position={[0, y, 0]}>
        {/* hule */}
        <mesh castShadow position={[0, 0.04, 0]}>
          <boxGeometry args={[0.9, 0.08, 0.5]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
        {/* base de madera */}
        <mesh castShadow receiveShadow position={[0, 0.17, 0]}>
          <boxGeometry args={[0.98, 0.18, 0.56]} />
          <meshStandardMaterial color="#a0522d" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.09, 0.12, 0.34, 24]} />
          <meshStandardMaterial color="#8b4513" roughness={0.5} />
        </mesh>
        <mesh castShadow position={[0, 0.66, 0]}>
          <sphereGeometry args={[0.17, 28, 20]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.35} />
        </mesh>
        {/* etiqueta del sello (la sílaba al derecho, para que se lea) */}
        <Ficha t={silaba} color="#fff3bf" ancho={0.5} alto={0.14} pos={[0, 0.17, 0.285]} />
      </group>
    </group>
  );
};

const Sellos: React.FC<{ s: number; bajadas: [number, number] }> = ({ s, bajadas }) => (
  <group>
    <mesh receiveShadow position={[0, -0.06, 0]}>
      <boxGeometry args={[8, 0.1, 6]} />
      <meshStandardMaterial color="#0b7285" roughness={0.6} />
    </mesh>
    <mesh receiveShadow position={[0, 0.0, 0.05]}>
      <boxGeometry args={[2.4, 0.01, 1.4]} />
      <meshStandardMaterial color="#fffdf5" roughness={0.9} />
    </mesh>
    <Sello silaba="FRE" x={-0.5} baja={bajadas[0]} s={s} color={ROJO} />
    <Sello silaba="SA" x={0.5} baja={bajadas[1]} s={s} color={ROJO} />
  </group>
);

/* ================= 3 · Tokenización: texto → fichas → números ================= */

const TOKENS = [
  { t: "Me", n: "7979", c: "#ffd43b" },
  { t: "enc", n: "3289", c: "#74c0fc" },
  { t: "antan", n: "67289", c: "#ff8787" },
  { t: "las", n: "5252", c: "#8ce99a" },
  { t: "f", n: "282", c: "#ffa94d" },
  { t: "resas", n: "39054", c: "#da77f2" },
];

const Fichas: React.FC<{ s: number; corta: number; numeros: number }> = ({ s, corta, numeros }) => {
  const sep = suave((s - corta) / 0.5);
  const anchos = [0.55, 0.62, 0.95, 0.62, 0.36, 0.95];
  // dos renglones: "Me enc antan" / "las f resas"
  const fila = (k: number) => (k < 3 ? 0 : 1);
  const pos = TOKENS.map((_, k) => {
    const r = fila(k);
    const idx = [0, 1, 2].map((j) => j + r * 3);
    const gap = 0.02 + 0.2 * sep;
    const total = idx.reduce((a, j) => a + anchos[j], 0) + gap * 2;
    let x = -total / 2;
    for (const j of idx) {
      if (j === k) return [x + anchos[j] / 2, r === 0 ? 0.75 : -0.35, 0] as [number, number, number];
      x += anchos[j] + gap;
    }
    return [0, 0, 0] as [number, number, number];
  });
  return (
    <group>
      <mesh receiveShadow position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#1864ab" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -0.4]}>
        <boxGeometry args={[14, 8, 0.1]} />
        <meshStandardMaterial color="#1971c2" roughness={0.8} />
      </mesh>
      {TOKENS.map((tk, k) => {
        const p = pos[k];
        const sube = sep * (k % 2 ? 0.06 : -0.06);
        const n = rebote((s - numeros - k * 0.16) / 0.5);
        return (
          <group key={tk.t}>
            <Ficha t={tk.t} color={tk.c} ancho={anchos[k]} alto={0.46} pos={[p[0], p[1] + sube, 0]} giro={sep * (k % 2 ? 0.05 : -0.05)} />
            {n > 0.01 ? <Ficha t={tk.n} color="#ffffff" ancho={Math.max(0.5, anchos[k])} alto={0.26} pos={[p[0], p[1] - 0.42, 0.02]} escala={n} mono /> : null}
          </group>
        );
      })}
    </group>
  );
};

/* ================= 4–5 · STRAW / BERRY en fichas de letras ================= */

const LETRAS = "STRAWBERRY".split("");
const ES_R = LETRAS.map((l) => l === "R");

const Letras: React.FC<{ s: number; erres: number[] | null; junta: number | null; numero: number | null }> = ({ s, erres, junta, numero }) => {
  const j = junta === null ? 0 : suave((s - junta) / 0.6);
  let cuenta = 0;
  const grande = junta === null ? 0 : rebote((s - junta - 0.45) / 0.6);
  const voltea = numero === null ? 0 : suave((s - numero) / 0.4);
  return (
    <group>
      <mesh receiveShadow position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#c92a2a" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -0.5]}>
        <boxGeometry args={[16, 9, 0.1]} />
        <meshStandardMaterial color="#e03131" roughness={0.8} />
      </mesh>
      {LETRAS.map((l, k) => {
        const r = k < 5 ? 0 : 1;
        const c = k % 5;
        const x0 = (c - 2) * 0.62;
        const y0 = r === 0 ? 0.55 : -0.25;
        let alza = 0;
        let color = "#ffffff";
        if (ES_R[k] && erres) {
          const en = erres[cuenta++];
          const a = rebote((s - en) / 0.45);
          alza = 0.18 * a;
          if (s > en) color = C.yellow;
        }
        // al juntarse, todas vuelan al centro y se encogen
        const x = x0 * (1 - j);
        const y = (y0 + alza) * (1 - j) + 0.15 * j;
        const e = 1 - j;
        if (e < 0.02) return null;
        // la clave incluye el color: así la ficha se vuelve a montar y su textura cambia a amarillo
        return <Ficha key={`${k}-${color}`} t={l} color={color} ancho={0.54} alto={0.62} pos={[x, y, 0]} escala={e} />;
      })}
      {grande > 0.01 ? (
        <group position={[0, 0.15, 0.05]} rotation={[voltea * Math.PI, 0, 0]} scale={grande}>
          <Ficha t="strawberry" color={C.yellow} ancho={2.3} alto={0.8} />
          <group rotation={[Math.PI, 0, 0]}>
            <Ficha t="73,700" color="#ffffff" ancho={2.3} alto={0.8} pos={[0, 0, 0.0]} mono />
          </group>
        </group>
      ) : null}
    </group>
  );
};

const LienzoLetras: React.FC<{ s: number; cam: ReturnType<typeof camaraEn>; erres: number[] | null; junta: number | null; numero: number | null }> = ({
  s,
  cam,
  erres,
  junta,
  numero,
}) => (
  <LienzoCine
    cam={cam}
    fondo="#a61e1e"
    sol={{ pos: [2.5, 4, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
    cielo={{ arriba: "#ffe8cc", abajo: "#a61e1e", intensidad: 0.5 }}
    ambiente={0.3}
    lente={NITIDA}
  >
    <Letras s={s} erres={erres} junta={junta} numero={numero} />
  </LienzoCine>
);

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: `3px solid ${TINTA}` }}>
    Mito #2
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1190 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const TituloGancho: React.FC = () => (
  <CentroSeguro top={360}>
    <Etiqueta fondo="#ffffff" size={46}>
      escribe ensayos…
    </Etiqueta>
    <div style={{ height: 10 }} />
    <Etiqueta fondo={C.yellow} size={50}>
      pero no sabe contar letras
    </Etiqueta>
  </CentroSeguro>
);

/** Tache rojo grande sobre la respuesta equivocada (ya visible en el cuadro 0). */
const TacheRojo: React.FC<{ s: number; top?: number; left?: number }> = ({ s, top = 1000, left = 600 }) => {
  const k = 1 + 0.25 * Math.max(0, 1 - s / 0.25);
  return (
    <div style={{ position: "absolute", left, top, width: 220, height: 220, transform: `scale(${k}) rotate(-8deg)` }}>
      <svg viewBox="0 0 100 100" width={220} height={220}>
        <path d="M18 18 L82 82 M82 18 L18 82" stroke={TINTA} strokeWidth={24} strokeLinecap="round" />
        <path d="M18 18 L82 82 M82 18 L18 82" stroke={ROJO} strokeWidth={15} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoChat s={s} />
      <Velo alto={560} />
      <Chip />
      <TituloGancho />
      <TacheRojo s={s} />
      <Velo alto={300} abajo />
      <Sfx src="error.wav" at={2} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const b1 = 0.85;
  const b2 = 2.6;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.2, 4.4, 5.0], mira: [0, 0.35, 0], fov: 40 }],
        [DUR.q2, { pos: [0.05, 4.1, 4.6], mira: [0, 0.1, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#0b4a5e"
        sol={{ pos: [2, 4, 3], color: colorSol(35), intensidad: 4, caja: 3 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#0b4a5e", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Sellos s={s} bajadas={[b1, b2]} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={46}>
          como leer con sellos
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={Math.min(3.75, DUR.q2 - 0.8)}>
          <Etiqueta fondo={ROJO} size={42}>
            <span style={{ color: "#ffffff" }}>nunca ves las letras</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="pop.wav" at={Math.round(b1 * 30)} volume={0.4} />
      <Sfx src="pop.wav" at={Math.round(b2 * 30)} volume={0.4} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const corta = 3.0;
  const numeros = Math.min(4.2, DUR.q3 - 1.2);
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.1, 0.0, 9.2], mira: [0, -0.2, 0], fov: 40 }],
        [DUR.q3, { pos: [0.0, -0.05, 8.8], mira: [0, -0.2, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#1864ab"
        sol={{ pos: [2, 3, 5], color: colorSol(35), intensidad: 4, caja: 3 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#1864ab", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Fichas s={s} corta={corta} numeros={numeros} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo={C.yellow} size={54}>
          tokenización
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={numeros}>
          <Etiqueta fondo="#ffffff" size={40}>
            texto → fichas → números
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Tokenizador real de GPT-4</Fuente>
      <Sfx src="whoosh.wav" at={Math.round(corta * 30)} volume={0.3} />
      <Sfx src="tick.wav" at={Math.round(numeros * 30)} volume={0.3} />
    </>
  );
};

const camLetras = (s: number, d: number) =>
  mano(
    camaraEn(
      [
        [0, { pos: [0.3, 0.2, 9.6], mira: [0, 0.1, 0], fov: 40 }],
        [d, { pos: [0.1, 0.15, 8.8], mira: [0, 0.1, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );

const Respuesta: React.FC<{ quien: string; en: number }> = ({ quien, en }) => (
  <Pop en={en}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#ffffff", border: `5px solid ${TINTA}`, borderRadius: 24, padding: "10px 22px", boxShadow: `7px 7px 0 ${TINTA}`, fontFamily: "Poppins", fontWeight: 800, fontSize: 40, color: TINTA }}>
      <span>{quien}:</span>
      <span style={{ color: ROJO, fontSize: 52 }}>2 r</span>
      <span style={{ fontSize: 44 }}>❌</span>
    </div>
  </Pop>
);

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoLetras s={s} cam={camLetras(s, DUR.q4 + DUR.q5)} erres={null} junta={null} numero={null} />
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          2024 · “strawberry” = fresa
        </Etiqueta>
        <div style={{ height: 16 }} />
        <Respuesta quien="ChatGPT" en={1.4} />
        <div style={{ height: 12 }} />
        <Respuesta quien="Claude" en={2.25} />
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Fuente: TechCrunch, “Why AI can’t spell ‘strawberry’” (ago 2024)</Fuente>
      <Sfx src="error.wav" at={Math.round(1.4 * 30)} volume={0.2} />
      <Sfx src="error.wav" at={Math.round(2.25 * 30)} volume={0.2} />
    </>
  );
};

// tiempos dentro de q5 ("Son tres. Pero la IA solo vio una ficha: la número 73,700.")
const E5 = { erres: [0.2, 0.4, 0.6], junta: 1.3, numero: 3.6 };

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const numero = Math.min(E5.numero, DUR.q5 - 1.5);
  return (
    <>
      <LienzoLetras s={s} cam={camLetras(s + Math.ceil(DUR.q4 * 30) / 30, DUR.q4 + DUR.q5)} erres={E5.erres} junta={E5.junta} numero={numero} />
      <Velo alto={560} />
      <CentroSeguro top={310}>
        {s < E5.junta ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Etiqueta fondo="#ffffff" size={48}>
                son
              </Etiqueta>
              <Grande size={150} color={C.yellow}>
                3
              </Grande>
              <Etiqueta fondo={C.yellow} size={48}>
                erres
              </Etiqueta>
            </div>
          </>
        ) : (
          <>
            <Etiqueta fondo="#ffffff" size={44}>
              la IA solo vio una ficha:
            </Etiqueta>
            <div style={{ height: 10 }} />
            <Pop en={numero}>
              <Etiqueta fondo={C.yellow} size={50}>
                la número 73,700
              </Etiqueta>
            </Pop>
          </>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Tokenizador de GPT-4 · hoy los modelos que razonan ya suelen acertar</Fuente>
      {E5.erres.map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.35} />
      ))}
      <Sfx src="whoosh.wav" at={Math.round(E5.junta * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(numero * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoChat s={0} />
      <Velo alto={560} />
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho />
        <TacheRojo s={1} />
      </div>
      <Velo alto={300} abajo />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: no sabe contar las erres", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: leer con sellos", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: tokenización", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: strawberry tiene dos erres (2024)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: son tres, pero vio una ficha", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT2 = linea(S, ESCENAS).total;

export const FresaCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

/** Fondo de la miniatura: STRAW / BERRY con las tres erres resaltadas. */
export const LienzoErres: React.FC = () => (
  <LienzoLetras
    s={2}
    cam={camaraEn([[0, { pos: [0.3, 0.1, 8.4], mira: [0, 0.1, 0], fov: 40 }]], 0)}
    erres={[0, 0, 0]}
    junta={null}
    numero={null}
  />
);
