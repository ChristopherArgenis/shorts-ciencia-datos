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

// Mitos de la IA #3 · "La IA no aprende de ti: la corriges hoy y mañana repite el error".
// Un modelo de lenguaje aprende una sola vez (entrenamiento) y sus pesos quedan fijos; en tu chat solo relee la conversación
// (la "ventana de contexto"). Las funciones de "memoria" de algunos chats guardan notas aparte: no cambian el modelo.
// Ejemplo real: Tay, el bot de Microsoft en Twitter que SÍ aprendía de cada mensaje. Salió el 23 de marzo de 2016, publicó más de
// 96,000 tuits y lo apagaron unas 16 horas después porque los usuarios le enseñaron insultos.
// Fuente: TechCrunch, "Microsoft silences its new A.I. bot Tay, after Twitter users teach it racism" (24 mar 2016).
// Three.js (LienzoCine + lente nítida) y textos 2D. Voz VoxCPM2 local (voz "C"). Zona segura: x 48–888 · y 288–1248.

const S = "mit3" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const VIOLETA = "#5f3dc4";
const HIELO = "#74c0fc";
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const rebote = (x: number) => {
  const k = clamp01(x);
  return 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 5) * (1 - k);
};

/** Momentos clave dentro de cada frase (segundos desde que empieza la frase; salen de la transcripción). */
const T = {
  q1: { manana: 3.62, error: 4.3 },
  q2: { raya: 1.53, imprenta: 2.79 },
  q3: { congela: 2.8, chat: 3.85 },
  q4: { tay: 2.28, aprende: 4.1 },
  q5: { insultos: 0.47, apagan: 1.43 },
};

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, alinea: CanvasTextAlign = "center") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "Poppins"`;
  g.textAlign = alinea;
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/* ================= Ficha 3D con texto ================= */

export const Ficha: React.FC<{ t: string; color: string; tinta?: string; ancho?: number; alto?: number; pos?: [number, number, number]; escala?: number; giro?: number; mono?: boolean }> = ({
  t,
  color,
  tinta = TINTA,
  ancho = 0.5,
  alto = 0.5,
  pos = [0, 0, 0],
  escala = 1,
  giro = 0,
  mono,
}) => {
  const W = 512;
  const H = Math.round((512 * alto) / ancho);
  const tex = useTexLetras(W, H, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
    const size = Math.min(H * 0.6, (W * 1.5) / Math.max(1, t.length));
    g.fillStyle = tinta;
    g.font = `800 ${size}px "${mono ? MONO : "Poppins"}"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(t, W / 2, H / 2 + size * 0.05);
  });
  return (
    <group position={pos} scale={escala} rotation={[0, 0, giro]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[ancho, alto, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.061]}>
        <planeGeometry args={[ancho * 0.94, alto * 0.94]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
    </group>
  );
};

/* ================= 1 · El chat: lo corriges hoy, mañana repite ================= */

export type Globo = { yo?: boolean; lineas: string[]; color?: string };

const dibujaChat = (titulo: string, globos: Globo[]) => (g: CanvasRenderingContext2D) => {
  const W = 540;
  const H = 1100;
  g.fillStyle = "#f1f3f5";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#212529";
  g.fillRect(0, 0, W, 120);
  texto(g, titulo, W / 2, 66, 34, "#ffffff", 800);
  let y = 170;
  for (const b of globos) {
    const alto = 34 + b.lineas.length * 56;
    const ancho = 400;
    const x = b.yo ? W - 30 - ancho : 30;
    g.fillStyle = b.yo ? "#1c7ed6" : "#ffffff";
    g.beginPath();
    g.roundRect(x, y, ancho, alto, 30);
    g.fill();
    if (!b.yo) {
      g.strokeStyle = "#ced4da";
      g.lineWidth = 4;
      g.stroke();
    }
    b.lineas.forEach((l, k) => texto(g, l, x + ancho / 2, y + 45 + k * 56, 42, b.color ?? (b.yo ? "#ffffff" : "#212529"), 800));
    y += alto + 26;
  }
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(24, 960, W - 48, 90, 45);
  g.fill();
  g.strokeStyle = "#adb5bd";
  g.lineWidth = 4;
  g.stroke();
  texto(g, "Escribe un mensaje…", W / 2 - 40, 1005, 32, "#adb5bd", 600);
};

const HOY: Globo[] = [
  { yo: true, lineas: ["¿Capital de", "Australia?"] },
  { lineas: ["Sídney."], color: ROJO },
  { yo: true, lineas: ["No, es Canberra."] },
  { lineas: ["¡Tienes razón!", "Gracias por", "corregirme."] },
];
const MANANA: Globo[] = [
  { yo: true, lineas: ["¿Capital de", "Australia?"] },
  { lineas: ["Sídney."], color: ROJO },
];

export const formaCelular = (W: number, H: number) => {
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

export const Pantalla: React.FC<{ titulo: string; globos: Globo[]; W: number; H: number }> = ({ titulo, globos, W, H }) => {
  const tex = useTexLetras(540, 1100, dibujaChat(titulo, globos));
  return (
    <mesh position={[0, 0, 0.068]}>
      <planeGeometry args={[W - 0.08, H - 0.1]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.2} />
    </mesh>
  );
};

const Celular: React.FC<{ s: number; manana: number }> = ({ s, manana }) => {
  const W = 1.0;
  const H = 2.04;
  const forma = useMemo(() => formaCelular(W, H), []);
  // al llegar "mañana", el celular da una vuelta y muestra un chat nuevo
  const v = suave((s - manana + 0.25) / 0.5);
  const giro = v * Math.PI * 2;
  const otro = s > manana;
  const gy = -0.2 + Math.sin(s * 1.3) * 0.04 + giro;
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
        {otro ? <Pantalla key="m" titulo="Chat nuevo · al otro día" globos={MANANA} W={W} H={H} /> : <Pantalla key="h" titulo="💬 Chat con IA" globos={HOY} W={W} H={H} />}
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

const LienzoChat: React.FC<{ s: number; manana: number }> = ({ s, manana }) => {
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.35, 0.55, 6.3], mira: [0, 0.2, 0], fov: 40 }],
        [5, { pos: [0.15, 0.5, 5.9], mira: [0, 0.2, 0], fov: 40 }],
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
      <Celular s={s} manana={manana} />
    </LienzoCine>
  );
};

/* ================= 2 · El libro impreso y la imprenta ================= */

const dibujaPagina = (rayada: number) => (g: CanvasRenderingContext2D) => {
  const W = 512;
  const H = 640;
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#ced4da";
  for (let k = 0; k < 9; k++) g.fillRect(50, 70 + k * 58, k % 3 === 2 ? 260 : 412, 16);
  texto(g, "Capital de Australia:", W / 2, 360, 40, "#212529", 700);
  texto(g, "Sídney", W / 2, 440, 76, "#212529", 900);
  if (rayada > 0) {
    g.strokeStyle = ROJO;
    g.lineWidth = 14;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(130, 450);
    g.lineTo(380, 425);
    g.stroke();
  }
  if (rayada > 1) {
    g.save();
    g.translate(W / 2, 545);
    g.rotate(-0.06);
    texto(g, "Canberra ✓", 0, 0, 62, ROJO, 900);
    g.restore();
  }
};

const Hoja: React.FC<{ rayada: number; pos: [number, number, number]; rot: [number, number, number] }> = ({ rayada, pos, rot }) => {
  const tex = useTexLetras(512, 640, dibujaPagina(rayada));
  return (
    <mesh position={pos} rotation={rot} receiveShadow>
      <planeGeometry args={[1.0, 1.25]} />
      <meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Libro abierto: tapas, bloque de páginas y la página con el dato. */
const LibroAbierto: React.FC<{ rayada: number; pos: [number, number, number]; tapa: string }> = ({ rayada, pos, tapa }) => (
  <group position={pos}>
    <mesh castShadow receiveShadow position={[0, 0.02, 0]}>
      <boxGeometry args={[2.25, 0.04, 1.42]} />
      <meshStandardMaterial color={tapa} roughness={0.6} />
    </mesh>
    {[-1, 1].map((l) => (
      <mesh key={l} castShadow receiveShadow position={[l * 0.54, 0.08, 0]}>
        <boxGeometry args={[1.06, 0.08, 1.32]} />
        <meshStandardMaterial color="#f8f0e3" roughness={0.9} />
      </mesh>
    ))}
    <Hoja key={`r${rayada}`} rayada={rayada} pos={[0.54, 0.125, 0]} rot={[-Math.PI / 2, 0, 0]} />
    <mesh position={[-0.54, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1.0, 1.25]} />
      <meshStandardMaterial color="#fffaf0" roughness={0.9} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <mesh key={k} position={[-0.54, 0.13, -0.45 + k * 0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.8, 0.04]} />
        <meshStandardMaterial color="#ced4da" />
      </mesh>
    ))}
  </group>
);

/** Plumón rojo que raya la página. */
const Plumon: React.FC<{ s: number; raya: number }> = ({ s, raya }) => {
  const k = clamp01((s - raya + 0.3) / 1.4);
  const base = 0.15 + 0.55 * Math.min(1, k * 1.6) - (k > 0.62 ? 0.4 * suave((k - 0.62) / 0.38) : 0);
  const sale = suave((s - raya - 1.1) / 0.45);
  const x = base + (1.2 - base) * sale;
  const z = k > 0.62 ? 0.22 : 0.05;
  const alto = k <= 0 ? 0.4 : k >= 1 ? 0.08 + 0.32 * Math.min(1, sale * 2) : 0.08 + Math.abs(Math.sin(k * 30)) * 0.03;
  return (
    <group position={[x, 0.15 + alto, z + 0.2]} rotation={[0.5, 0, -0.6]}>
      <mesh castShadow position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.55, 20]} />
        <meshStandardMaterial color={ROJO} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.16, 20]} />
        <meshStandardMaterial color="#212529" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.02, 0]}>
        <coneGeometry args={[0.05, 0.1, 16]} />
        <meshStandardMaterial color="#c92a2a" roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Libro cerrado nuevo, recién salido de la imprenta. */
const LibroCerrado: React.FC<{ pos: [number, number, number]; e: number; color: string }> = ({ pos, e, color }) => (
  <group position={pos} scale={[1, e, 1]}>
    <mesh castShadow receiveShadow position={[0, 0.09, 0]}>
      <boxGeometry args={[1.1, 0.18, 1.4]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <mesh position={[0.02, 0.09, 0]}>
      <boxGeometry args={[1.07, 0.15, 1.36]} />
      <meshStandardMaterial color="#f8f0e3" roughness={0.9} />
    </mesh>
  </group>
);

const Imprenta: React.FC<{ s: number; imprenta: number }> = ({ s, imprenta }) => {
  const n = 5;
  const colores = ["#1971c2", "#2b8a3e", "#e8590c", "#1971c2", "#2b8a3e", "#e8590c", "#1971c2"];
  return (
    <group position={[0, 0, -0.1]}>
      {Array.from({ length: n }).map((_, k) => {
        const e = rebote((s - imprenta - k * 0.22) / 0.4);
        if (e < 0.02) return null;
        return <LibroCerrado key={k} pos={[0, k * 0.185, 0]} e={e} color={colores[k]} />;
      })}
      <Ficha t="ORIGINAL" color={C.yellow} ancho={1.0} alto={0.28} pos={[0, 0.3, 0.78]} escala={rebote((s - imprenta - 0.9) / 0.4)} />
    </group>
  );
};

const LibroEImprenta: React.FC<{ s: number }> = ({ s }) => {
  const rayada = s > T.q2.raya + 0.35 ? (s > T.q2.raya + 0.95 ? 2 : 1) : 0;
  return (
    <group>
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <boxGeometry args={[12, 0.1, 10]} />
        <meshStandardMaterial color="#8a4b20" roughness={0.6} />
      </mesh>
      <group position={[-0.54, 0, 0.3]}>
        <LibroAbierto rayada={rayada} pos={[0, 0, 0]} tapa="#c92a2a" />
        <Plumon s={s} raya={T.q2.raya} />
      </group>
      <group position={[0, 0, -1.4]}>
        <Imprenta s={s} imprenta={T.q2.imprenta} />
      </group>
    </group>
  );
};

/* ================= 3 · Entrenamiento: aprende una vez y se congela ================= */

const CAPAS = [3, 4, 4, 3];
const NODOS = CAPAS.flatMap((n, c) => Array.from({ length: n }, (_, k) => [(-1.5 + c) * 0.62, (k - (n - 1) / 2) * 0.5, 0] as [number, number, number]));
const ARISTAS: [number, number][] = [];
{
  let a = 0;
  for (let c = 0; c < CAPAS.length - 1; c++) {
    for (let i = 0; i < CAPAS[c]; i++) for (let j = 0; j < CAPAS[c + 1]; j++) ARISTAS.push([a + i, a + CAPAS[c] + j]);
    a += CAPAS[c];
  }
}
const COLORES_RED = ["#ffd43b", "#ff8787", "#8ce99a", "#da77f2", "#ffa94d"];

const Arista: React.FC<{ a: [number, number, number]; b: [number, number, number]; color: string }> = ({ a, b, color }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const len = va.distanceTo(vb);
  const ang = Math.atan2(vb.y - va.y, vb.x - va.x);
  return (
    <mesh position={mid} rotation={[0, 0, ang - Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, len, 8]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
};

const Red: React.FC<{ s: number; congela: number; chat: number }> = ({ s, congela, chat }) => {
  const hielo = suave((s - congela) / 0.5);
  const viva = s < congela;
  return (
    <group>
      <mesh receiveShadow position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#0b4a5e" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -1.4]}>
        <boxGeometry args={[16, 10, 0.1]} />
        <meshStandardMaterial color="#0c5d74" roughness={0.8} />
      </mesh>
      <group position={[0, 0.55, 0]} rotation={[0, Math.sin(s * 0.8) * 0.25, 0]}>
        {ARISTAS.map(([i, j], k) => {
          const pulso = viva ? 0.5 + 0.5 * Math.sin(s * 9 - k * 0.7) : 0;
          const color = viva ? (pulso > 0.75 ? "#ffd43b" : "#e9ecef") : "#d0ebff";
          return <Arista key={k} a={NODOS[i]} b={NODOS[j]} color={color} />;
        })}
        {NODOS.map((p, k) => {
          const c = viva ? COLORES_RED[(k + Math.floor(s * 6)) % COLORES_RED.length] : "#a5d8ff";
          return (
            <mesh key={k} position={p} castShadow>
              <sphereGeometry args={[0.13, 24, 18]} />
              <meshStandardMaterial color={c} roughness={0.3} emissive={c} emissiveIntensity={viva ? 0.35 : 0.1} />
            </mesh>
          );
        })}
        {/* bloque de hielo que la encierra */}
        {hielo > 0.01 ? (
          <group scale={[hielo, hielo, hielo]}>
            <mesh castShadow>
              <boxGeometry args={[2.45, 2.25, 0.9]} />
              <meshStandardMaterial color={HIELO} transparent opacity={0.42} roughness={0.15} metalness={0.1} depthWrite={false} />
            </mesh>
            {[
              [-1.0, 1.0],
              [0.9, 0.95],
              [-0.95, -0.9],
              [1.05, -1.0],
            ].map(([x, y], k) => (
              <mesh key={k} position={[x, y, 0.46]} rotation={[0, 0, k]}>
                <circleGeometry args={[0.16, 6]} />
                <meshStandardMaterial color="#ffffff" transparent opacity={0.85} />
              </mesh>
            ))}
          </group>
        ) : null}
      </group>
      {/* la plática: tarjetas que la red relee en cada mensaje */}
      {s > chat - 0.1 ? <Platica s={s - chat} /> : null}
    </group>
  );
};

const Platica: React.FC<{ s: number }> = ({ s }) => {
  const k = rebote(s / 0.5);
  const lee = (s * 1.6) % 1;
  return (
    <group position={[0, -0.5, 0.62]} scale={k}>
      {[
        ["Tú: ¿Capital de Australia?", "#1c7ed6", "#ffffff"],
        ["IA: Sídney", "#ffffff", ROJO],
        ["Tú: No, es Canberra", "#1c7ed6", "#ffffff"],
      ].map(([t, c, tinta], i) => (
        <Ficha key={i} t={t} color={c} tinta={tinta} ancho={2.3} alto={0.24} pos={[0, -i * 0.29, 0]} />
      ))}
      {/* franja que relee la plática de arriba abajo */}
      <mesh position={[0, 0.12 - lee * 0.85, 0.08]}>
        <planeGeometry args={[2.4, 0.06]} />
        <meshBasicMaterial color={C.yellow} toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ================= 4–5 · Tay: el robot que sí aprendía ================= */

const MENSAJES_BUENOS = ["¡hola!", "😊", "¿qué tal?", "jajaja", "¡te quiero!", "buen día"];
const MENSAJES_MALOS = ["#$%&!", "@!#%", "&%$#!", "#@!&", "%#@$!", "$#&%!"];

const Robot: React.FC<{ s: number; enojo: number; apagado: number }> = ({ s, enojo, apagado }) => {
  const ojos = apagado > 0.5 ? "#111" : enojo > 0.5 ? ROJO : "#3bc9db";
  const cab = Math.sin(s * 2.2) * 0.08 * (1 - apagado);
  return (
    <group position={[0, 0.4 - apagado * 0.15, 0]} rotation={[apagado * 0.25, cab, 0]}>
      {/* cabeza */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.2, 1.1]} />
        <meshStandardMaterial color="#f1f3f5" roughness={0.35} metalness={0.2} />
      </mesh>
      {/* pantalla de la cara */}
      <mesh position={[0, 0, 0.56]}>
        <boxGeometry args={[1.25, 0.9, 0.04]} />
        <meshStandardMaterial color="#1a1b1e" roughness={0.2} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.1, 0.585]} rotation={[0, 0, enojo > 0.5 ? (x < 0 ? -0.5 : 0.5) : 0]}>
          <boxGeometry args={[0.24, enojo > 0.5 ? 0.12 : 0.24, 0.02]} />
          <meshStandardMaterial color={ojos} emissive={ojos} emissiveIntensity={apagado > 0.5 ? 0 : 1.2} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, -0.22, 0.585]}>
        <boxGeometry args={[enojo > 0.5 ? 0.5 : 0.36, 0.06, 0.02]} />
        <meshStandardMaterial color={ojos} emissive={ojos} emissiveIntensity={apagado > 0.5 ? 0 : 1.2} toneMapped={false} />
      </mesh>
      {/* antena y orejas */}
      <mesh castShadow position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.4, 10]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 1.03, 0]}>
        <sphereGeometry args={[0.1, 20, 14]} />
        <meshStandardMaterial color={apagado > 0.5 ? "#495057" : ojos} emissive={apagado > 0.5 ? "#000" : ojos} emissiveIntensity={0.8} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} castShadow position={[l * 0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.12, 24]} />
          <meshStandardMaterial color={VIOLETA} roughness={0.4} />
        </mesh>
      ))}
      {/* cuello y cuerpo */}
      <mesh castShadow position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.2, 0.25, 0.3, 20]} />
        <meshStandardMaterial color="#868e96" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, -1.35, 0]}>
        <boxGeometry args={[1.3, 0.9, 0.9]} />
        <meshStandardMaterial color={VIOLETA} roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Tarjetas de mensajes que vuelan hacia el robot (las "aprende"). */
const Mensajes: React.FC<{ s: number; malos: number }> = ({ s, malos }) => {
  const n = 9;
  return (
    <group>
      {Array.from({ length: n }).map((_, k) => {
        const periodo = 1.4;
        const fase = (s / periodo + k / n) % 1;
        const lado = k % 2 ? 1 : -1;
        const ang = (k * 2.4) % (Math.PI * 2);
        const r = 2.4 * (1 - fase);
        const x = lado * (0.9 + r * Math.abs(Math.cos(ang)) * 0.55);
        const y = 0.4 + Math.sin(ang) * r * 0.55 + 0.3;
        const tSalida = s - fase * periodo;
        const malo = tSalida > malos;
        const t = malo ? MENSAJES_MALOS[k % MENSAJES_MALOS.length] : MENSAJES_BUENOS[k % MENSAJES_BUENOS.length];
        const e = fase < 0.85 ? 1 : 1 - (fase - 0.85) / 0.15;
        return <Ficha key={`${k}-${malo}`} t={t} color={malo ? ROJO : "#ffffff"} tinta={malo ? "#ffffff" : TINTA} ancho={0.9} alto={0.34} pos={[x, y, 0.4 + fase * 0.3]} escala={e * 0.9} giro={lado * 0.08} />;
      })}
    </group>
  );
};

const LienzoTay: React.FC<{ s: number; d: number; malos: number; apaga: number }> = ({ s, d, malos, apaga }) => {
  const enojo = s > malos + 0.6 ? 1 : 0;
  const apagado = suave((s - apaga) / 0.35);
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.3, 0.6, 7.8], mira: [0, 0.15, 0], fov: 40 }],
        [d, { pos: [0.1, 0.55, 7.0], mira: [0, 0.15, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <LienzoCine
      cam={cam}
      fondo={apagado > 0.5 ? "#212529" : "#1864ab"}
      sol={{ pos: [2, 4, 5], color: colorSol(35), intensidad: 4 * (1 - apagado * 0.6), caja: 4 }}
      cielo={{ arriba: "#ffe8cc", abajo: "#1864ab", intensidad: 0.5 }}
      ambiente={0.3}
      lente={NITIDA}
    >
      <mesh receiveShadow position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color={apagado > 0.5 ? "#343a40" : "#1971c2"} roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -1.6]}>
        <boxGeometry args={[16, 10, 0.1]} />
        <meshStandardMaterial color={apagado > 0.5 ? "#2b2f33" : "#1c7ed6"} roughness={0.8} />
      </mesh>
      <Robot s={s} enojo={enojo} apagado={apagado} />
      {apagado < 0.5 ? <Mensajes s={s} malos={malos} /> : null}
    </LienzoCine>
  );
};

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: `3px solid ${TINTA}` }}>
    Mito #3
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1190 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const TituloGancho: React.FC<{ s: number }> = ({ s }) => (
  <CentroSeguro top={360}>
    <Etiqueta fondo="#ffffff" size={48}>
      la corriges hoy…
    </Etiqueta>
    <div style={{ height: 10 }} />
    {s < T.q1.manana ? (
      <Etiqueta fondo={C.yellow} size={48}>
        ¿y mañana?
      </Etiqueta>
    ) : (
      <Pop en={T.q1.manana}>
        <Etiqueta fondo={ROJO} size={50}>
          <span style={{ color: "#ffffff" }}>repite el error</span>
        </Etiqueta>
      </Pop>
    )}
  </CentroSeguro>
);

const TacheRojo: React.FC<{ s: number; en: number; top?: number; left?: number }> = ({ s, en, top = 860, left = 640 }) => {
  if (s < en) return null;
  const k = 1 + 0.3 * Math.max(0, 1 - (s - en) / 0.25);
  return (
    <div style={{ position: "absolute", left, top, width: 200, height: 200, transform: `scale(${k}) rotate(-8deg)` }}>
      <svg viewBox="0 0 100 100" width={200} height={200}>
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
      <LienzoChat s={s} manana={T.q1.manana} />
      <Velo alto={560} />
      <Chip />
      <TituloGancho s={s} />
      <TacheRojo s={s} en={T.q1.error} />
      <Velo alto={300} abajo />
      <div style={{ position: "absolute", left: 232, top: 300, fontFamily: MONO, fontSize: 24, color: "#ffffff", background: "rgba(8,10,16,0.72)", padding: "8px 12px", borderRadius: 8 }}>Ejemplo simplificado</div>
      <Sfx src="whoosh.wav" at={Math.round((T.q1.manana - 0.25) * 30)} volume={0.3} />
      <Sfx src="error.wav" at={Math.round(T.q1.error * 30)} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.1, 3.1, 5.2], mira: [0, 0, -0.25], fov: 40 }],
        [DUR.q2, { pos: [0, 2.95, 4.95], mira: [0, 0, -0.25], fov: 40 }],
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
        fondo="#5c2c0e"
        sol={{ pos: [2, 5, 3], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#5c2c0e", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <LibroEImprenta s={s} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={46}>
          rayas tu copia ✏️
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={T.q2.imprenta}>
          <Etiqueta fondo={C.yellow} size={44}>
            la imprenta sigue igual
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="tick.wav" at={Math.round(T.q2.raya * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(T.q2.imprenta * 30)} volume={0.35} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.2, 0.2, 9.8], mira: [0, -0.6, 0], fov: 40 }],
        [DUR.q3, { pos: [0.05, 0.15, 9.2], mira: [0, -0.6, 0], fov: 40 }],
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
        sol={{ pos: [2, 3, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#0b4a5e", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Red s={s} congela={T.q3.congela} chat={T.q3.chat} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo={C.yellow} size={54}>
          entrenamiento
        </Etiqueta>
        <div style={{ height: 12 }} />
        {s < T.q3.chat ? (
          <Pop en={T.q3.congela}>
            <Etiqueta fondo={HIELO} size={42}>
              aprende una vez → ❄️ se congela
            </Etiqueta>
          </Pop>
        ) : (
          <Pop en={T.q3.chat}>
            <Etiqueta fondo="#ffffff" size={42}>
              tu chat: solo lo relee
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente top={1215}>La “memoria” de algunos chats guarda notas: no cambia el modelo</Fuente>
      <Sfx src="whoosh.wav" at={Math.round(T.q3.congela * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(T.q3.chat * 30)} volume={0.3} />
    </>
  );
};

/** Contador de tuits que sube de 0 a más de 96,000 a lo largo de las dos escenas de Tay. */
const Contador: React.FC<{ s: number; total: number }> = ({ s, total }) => {
  const n = Math.round(96000 * Math.pow(clamp01(s / total), 1.6));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#ffffff", border: `5px solid ${TINTA}`, borderRadius: 22, padding: "6px 20px", boxShadow: `6px 6px 0 ${TINTA}`, fontFamily: "Poppins", fontWeight: 800, fontSize: 38, color: TINTA }}>
      <span>tuits:</span>
      <span style={{ fontFamily: MONO, fontSize: 46, color: VIOLETA, minWidth: 190, textAlign: "right" }}>{n.toLocaleString("en-US")}</span>
    </div>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const total = DUR.q4 + DUR.q5;
  return (
    <>
      <LienzoTay s={s} d={total} malos={99} apaga={99} />
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          2016 · Microsoft
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={T.q4.tay}>
          <Etiqueta fondo={C.yellow} size={56}>
            Tay
          </Etiqueta>
        </Pop>
        <div style={{ height: 10 }} />
        <Pop en={T.q4.aprende}>
          <Etiqueta fondo="#8ce99a" size={40}>
            sí aprendía de cada mensaje
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente top={1120}>
        <Contador s={s} total={total} />
      </Fuente>
      <Fuente>Fuente: TechCrunch (24 mar 2016)</Fuente>
      <Sfx src="pop.wav" at={Math.round(T.q4.tay * 30)} volume={0.35} />
      <Sfx src="ding.wav" at={Math.round(T.q4.aprende * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const antes = Math.ceil(DUR.q4 * 30) / 30;
  const total = DUR.q4 + DUR.q5;
  const apaga = T.q5.apagan;
  return (
    <>
      <LienzoTay s={s + antes} d={total} malos={antes + T.q5.insultos - 1.2} apaga={antes + apaga} />
      <Velo alto={560} />
      <CentroSeguro top={310}>
        {s < apaga ? (
          <Pop en={T.q5.insultos}>
            <Etiqueta fondo={ROJO} size={50}>
              <span style={{ color: "#ffffff" }}>le enseñaron insultos</span>
            </Etiqueta>
          </Pop>
        ) : (
          <>
            <Etiqueta fondo="#ffffff" size={46}>
              apagado en
            </Etiqueta>
            <div style={{ height: 4 }} />
            <Pop en={apaga}>
              <Grande size={170} color={C.yellow}>
                16 h
              </Grande>
            </Pop>
          </>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente top={1120}>
        <Contador s={s + antes} total={total} />
      </Fuente>
      <Fuente>Fuente: TechCrunch (24 mar 2016)</Fuente>
      <Sfx src="error.wav" at={Math.round(T.q5.insultos * 30)} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(apaga * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoChat s={0} manana={99} />
      <Velo alto={560} />
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={360}>
          <Etiqueta fondo="#ffffff" size={50}>
            “gracias por corregirme”
          </Etiqueta>
        </CentroSeguro>
      </div>
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho s={0} />
      </div>
      <Velo alto={300} abajo />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: la corriges hoy, mañana repite", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: el libro impreso", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: entrenamiento congelado", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: Tay sí aprendía (2016)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: insultos y apagado en 16 h", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT3 = linea(S, ESCENAS).total;

export const CongeladaCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

/** Fondo de la miniatura: la red neuronal encerrada en hielo. */
export const LienzoHielo: React.FC = () => (
  <LienzoCine
    cam={camaraEn([[0, { pos: [0.2, 0.4, 6.6], mira: [0, 0.1, 0], fov: 40 }]], 0)}
    fondo="#0b4a5e"
    sol={{ pos: [2, 3, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
    cielo={{ arriba: "#ffe8cc", abajo: "#0b4a5e", intensidad: 0.5 }}
    ambiente={0.3}
    lente={NITIDA}
  >
    <Red s={3} congela={0} chat={99} />
  </LienzoCine>
);
