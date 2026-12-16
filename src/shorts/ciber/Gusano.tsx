import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import {
  Centro,
  Corto,
  type EscenaCorta,
  Grande,
  linea,
  Sub,
} from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import {
  Humanoide,
  conPose,
  D,
  geoPieza,
  type Aspecto,
  type DatosPieza,
} from "../../kit/three/Humanoide";
import { DE_PIE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import {
  usePasto,
  useAdoquin,
  EdificioClasico,
  Farol,
  Arbol,
} from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "./Llamada";
import compuJson from "../../kit/three/piezas/compu80.json";
import buzonJson from "../../kit/three/piezas/buzon.json";
import duraciones from "../../voz-duraciones.json";

// "Un estudiante tumbó una de cada diez computadoras de internet… sin querer" — el gusano Morris (1988).
// Datos: FBI ("The Morris Worm", 2018) y Cornell: unas 6,000 de ~60,000 computadoras conectadas (estimación de la época).
// Defensa: actualizar (el gusano usó fallas conocidas sin arreglar). No se explica cómo funciona por dentro.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.06× cortada en 6 frases (scripts/voz-elevenlabs.json).
// Utilería nueva modelada en Sculta: computadora ochentera y buzón (scripts/sculta/compu80, buzon).
// Coherencia: las pantallas miran a la cámara o a quien teclea; el estudiante mira su pantalla con las manos en
// el teclado; los sobres salen por la puerta abierta del buzón y caen al piso (no lo atraviesan).

const S = "ciber9" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const ROJO = "#ff2b2b";
const VERDE = "#51cf66";
const rad = (g: number) => (g * Math.PI) / 180;

/* ---------------- utilería Sculta ---------------- */

const PC = compuJson as Record<string, DatosPieza>;
const BZ = buzonJson as Record<string, DatosPieza>;
const BEIGE = "#c9a467";
const COLOR_PC: Record<string, string> = {
  base: BEIGE,
  carcasa: BEIGE,
  ventilas: "#3d3428",
  marco: "#2b2a28",
  teclado: "#a8844a",
  teclas: "#3d3428",
};
const ALZA = -0.02; // la carcasa baja 2 cm para asentarse sobre la base

/** Computadora de los 80 (monitor de tubo sobre su base, con teclado). Pantalla mira a +Z. */
export const Compu: React.FC<{ pant: string; children?: React.ReactNode }> = ({
  pant,
  children,
}) => (
  <group>
    {["base", "teclado", "teclas"].map((k) => (
      <mesh key={k} castShadow receiveShadow geometry={geoPieza(PC[k])}>
        <meshStandardMaterial color={COLOR_PC[k]} roughness={0.6} />
      </mesh>
    ))}
    <group position={[0, ALZA, 0]}>
      {["carcasa", "ventilas", "marco"].map((k) => (
        <mesh key={k} castShadow receiveShadow geometry={geoPieza(PC[k])}>
          <meshStandardMaterial color={COLOR_PC[k]} roughness={0.6} />
        </mesh>
      ))}
      <mesh geometry={geoPieza(PC.pantalla)}>
        <meshBasicMaterial color={pant} toneMapped={false} />
      </mesh>
      {children}
    </group>
  </group>
);

/** Muchas computadoras iguales (una malla instanciada por pieza). */
const CompusMasa: React.FC<{
  lugares: [number, number][];
  escala: number;
  pantallas: string[];
}> = ({ lugares, escala, pantallas }) => {
  const refs = useRef<Record<string, THREE.InstancedMesh | null>>({});
  const n = lugares.length;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    for (const [k, im] of Object.entries(refs.current)) {
      if (!im) continue;
      const alza = ["carcasa", "ventilas", "marco", "pantalla"].includes(k)
        ? ALZA
        : 0;
      lugares.forEach(([x, z], i) => {
        m.makeScale(escala, escala, escala).setPosition(x, alza * escala, z);
        im.setMatrixAt(i, m);
        if (k === "pantalla") im.setColorAt(i, col.set(pantallas[i]));
      });
      im.count = n;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  });
  return (
    <>
      {Object.keys(PC).map((k) => (
        <instancedMesh
          key={k}
          ref={(r) => {
            refs.current[k] = r;
          }}
          args={[geoPieza(PC[k]), undefined, n]}
          castShadow={k !== "pantalla"}
          receiveShadow
        >
          {k === "pantalla" ? (
            <meshBasicMaterial toneMapped={false} />
          ) : (
            <meshStandardMaterial color={COLOR_PC[k]} roughness={0.6} />
          )}
        </instancedMesh>
      ))}
    </>
  );
};

/** Buzón de poste. `abre` 0 = puerta cerrada, 1 = abierta hacia el frente (+Z). */
const Buzon: React.FC<{ abre: number; color?: string }> = ({
  abre,
  color = "#1c7ed6",
}) => (
  <group>
    <mesh castShadow receiveShadow geometry={geoPieza(BZ.poste)}>
      <meshStandardMaterial color="#5c3d1e" roughness={0.8} />
    </mesh>
    <mesh castShadow receiveShadow geometry={geoPieza(BZ.caja)}>
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
    </mesh>
    <mesh castShadow geometry={geoPieza(BZ.bandera)}>
      <meshStandardMaterial color="#e03131" roughness={0.5} />
    </mesh>
    {/* interior oscuro, visible con la puerta abierta */}
    <mesh position={[0, 1.13, 0.2]}>
      <planeGeometry args={[0.17, 0.2]} />
      <meshStandardMaterial color="#141414" />
    </mesh>
    <group position={[0, 1.02, 0.214]} rotation={[rad(98) * abre, 0, 0]}>
      <mesh
        castShadow
        geometry={geoPieza(BZ.puerta)}
        position={[0, -1.02, -0.214]}
      >
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
      </mesh>
    </group>
  </group>
);

/* ---------------- la red de computadoras ---------------- */

const NODOS_BASE: [number, number][] = [
  [-1.25, -3.2],
  [0.45, -3.35],
  [1.55, -2.2],
  [-0.35, -2.0],
  [-1.55, -0.85],
  [0.7, -0.75],
  [1.6, 0.5],
  [-0.6, 0.35],
  [0.55, 1.55],
  [-1.5, 1.5],
];
const NODOS = NODOS_BASE.map(([x, z]): [number, number] => [x * 0.8, z]);
const ENLACES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 3],
  [3, 5],
  [2, 5],
  [3, 4],
  [4, 7],
  [5, 7],
  [5, 6],
  [6, 8],
  [7, 8],
  [7, 9],
  [4, 9],
];
const CAIDA = 5;
const ESC_RED = 1.5;

const Cable: React.FC<{
  a: [number, number];
  b: [number, number];
  s: number;
  i: number;
}> = ({ a, b, s, i }) => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz);
  const k = (s * 0.7 + i * 0.37) % 1; // pulso de datos que recorre el cable
  return (
    <group position={[a[0], 0, a[1]]} rotation={[0, Math.atan2(dx, dz), 0]}>
      <mesh position={[0, 0.03, l / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, l, 8]} />
        <meshStandardMaterial
          color="#22b8cf"
          emissive="#22b8cf"
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, 0.05, l * k]}>
        <sphereGeometry args={[0.06, 12, 10]} />
        <meshBasicMaterial color="#e3fafc" />
      </mesh>
    </group>
  );
};

/** Anillo en el piso que marca una máquina caída. */
const Alarma: React.FC<{ s: number }> = ({ s }) => (
  <mesh
    position={[0, 0.015, 0]}
    rotation={[-Math.PI / 2, 0, 0]}
    scale={1 + 0.12 * Math.sin(s * 7)}
  >
    <ringGeometry args={[0.55, 0.68, 40]} />
    <meshBasicMaterial color={ROJO} toneMapped={false} />
  </mesh>
);

const Red: React.FC<{
  cam: Camara;
  s: number;
  caidas: number[];
  children?: React.ReactNode;
}> = ({ cam, s, caidas, children }) => {
  const parpadeo = Math.sin(s * 9) > -0.3;
  return (
    <Lienzo
      cam={cam}
      fondo="#0b1d4a"
      ambiente={0.3}
      luz={{ pos: [2.5, 7, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#173a7a" roughness={0.8} />
      </mesh>
      {ENLACES.map(([a, b], i) => (
        <Cable key={i} a={NODOS[a]} b={NODOS[b]} s={s} i={i} />
      ))}
      {NODOS.map(([x, z], i) => {
        const cae = caidas.includes(i);
        return (
          <group key={i} position={[x, 0, z]}>
            <group rotation={[0, -x * 0.08, 0]} scale={ESC_RED}>
              <Compu pant={cae ? (parpadeo ? ROJO : "#8a1010") : VERDE} />
            </group>
            {cae ? <Alarma s={s} /> : null}
          </group>
        );
      })}
      {children}
    </Lienzo>
  );
};

const CAM_INICIO: Camara = { pos: [0, 7.3, 6.5], mira: [0, 0, -0.9], fov: 46 };

const TituloRed: React.FC = () => (
  <Centro top={170}>
    <Grande size={200} color={C.ink}>
      <span style={{ color: "#ff6b6b" }}>1</span> / 10
    </Grande>
    <Sub size={52} color={C.ink}>
      computadoras de internet, tumbadas
    </Sub>
    <div
      style={{
        fontFamily: MONO,
        fontSize: 34,
        color: "#ffffff",
        marginTop: 12,
        background: "#0b1630cc",
        borderRadius: 14,
        padding: "4px 18px",
      }}
    >
      1988 · se estima
    </div>
  </Centro>
);

/* ---------------- 1 · Gancho ---------------- */

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_INICIO],
      [DUR.q1 + 0.1, { pos: [0, 6.7, 5.8], mira: [0, 0, -0.9], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Red cam={cam} s={s} caidas={[CAIDA]} />
      <Velo alto={560} />
      <TituloRed />
      <Velo alto={380} abajo />
      <Centro top={1600}>
        <Pop en={3.3}>
          <Etiqueta fondo="#ff8787" size={62}>
            😳 …sin querer
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="boom.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(3.3 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía: cadena de mensajes en buzones ---------------- */

const BUZONES: [number, number][] = [
  [-0.5, 0.7],
  [0.5, -0.5],
  [-0.5, -1.7],
  [0.5, -2.9],
  [-0.5, -4.1],
];
const BOCA = (i: number) =>
  new THREE.Vector3(BUZONES[i][0], 1.13, BUZONES[i][1] + 0.3);

const useSobreTex = () =>
  useTex(256, 176, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 256, 176);
    g.strokeStyle = "#868e96";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(128, 100);
    g.lineTo(256, 0);
    g.stroke();
    g.fillStyle = "#e03131";
    g.fillRect(196, 118, 40, 40);
  });

const Sobre: React.FC<{ tex: THREE.Texture }> = ({ tex }) => (
  <group>
    <Caja a={[0.26, 0.18, 0.012]} c="#dee2e6" />
    <mesh position={[0, 0, 0.0065]}>
      <planeGeometry args={[0.26, 0.18]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  </group>
);

const Calle: React.FC<{ cam: Camara; children: React.ReactNode }> = ({
  cam,
  children,
}) => {
  const pasto = usePasto();
  const adoquin = useAdoquin([2, 12]);
  return (
    <Lienzo
      cam={cam}
      fondo="#1e3a8a"
      ambiente={0.3}
      luz={{ pos: [3, 7, 5], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={pasto} color="#2f9e44" roughness={0.9} />
      </mesh>
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, -1]}
      >
        <planeGeometry args={[1.9, 12]} />
        <meshStandardMaterial map={adoquin} color="#ced4da" roughness={0.85} />
      </mesh>
      {[-2.0, 2.1].map((x, i) => (
        <group key={x} position={[x, 0, -1.6 - i * 1.3]} scale={0.8}>
          <Arbol />
        </group>
      ))}
      {children}
    </Lienzo>
  );
};

const T_SALTO = 0.72;
const DUR_SALTO = 0.58;

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const tex = useSobreTex();
  const cam = camaraEn(
    [
      [0, { pos: [0.3, 2.9, 4.4], mira: [0, 1.0, -1.6], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [0.1, 2.7, 3.6], mira: [0, 1.0, -2.0], fov: 46 }],
    ],
    s,
  );
  // salto k: 2^k sobres van del buzón k al k+1
  const k = Math.min(3, Math.max(0, Math.floor((s - 0.15) / T_SALTO)));
  const tk = s - 0.15 - k * T_SALTO;
  const vuela = s >= 0.15 && tk < DUR_SALTO;
  const llegados = s < 0.15 ? 0 : tk >= DUR_SALTO ? k + 1 : k;
  const n = 2 ** llegados;
  const sobres: React.ReactNode[] = [];
  if (vuela) {
    const a = BOCA(k);
    const b = BOCA(k + 1);
    const u = suave(tk / DUR_SALTO);
    for (let j = 0; j < 2 ** k; j++) {
      const off = (j - (2 ** k - 1) / 2) * 0.12;
      const p = a.clone().lerp(b, u);
      p.y += Math.sin(u * Math.PI) * 0.75 + Math.abs(off) * 0.3;
      p.x += off;
      sobres.push(
        <group
          key={`v${j}`}
          position={p}
          rotation={[0.2, 0, Math.sin(u * 6 + j) * 0.4]}
        >
          <Sobre tex={tex} />
        </group>,
      );
    }
  } else {
    const b = BOCA(llegados);
    for (let j = 0; j < n; j++) {
      const off = (j - (n - 1) / 2) * 0.07;
      sobres.push(
        <group
          key={`q${j}`}
          position={[b.x + off, b.y + 0.02 + (j % 2) * 0.03, b.z]}
          rotation={[0.2, 0, off * 1.5]}
        >
          <Sobre tex={tex} />
        </group>,
      );
    }
  }
  const cuenta = vuela ? 2 ** (k + 1) : n;
  return (
    <>
      <Calle cam={cam}>
        {BUZONES.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <Buzon abre={1} />
          </group>
        ))}
        {sobres}
      </Calle>
      <Velo alto={420} />
      <Centro top={140}>
        <Etiqueta fondo="#ffffff" size={60}>
          📨 cadena de mensajes
        </Etiqueta>
      </Centro>
      <Velo alto={400} abajo />
      <Centro top={1560}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 130,
            color: "#ffd43b",
            textShadow: "0 7px 0 #14110f",
          }}
        >
          × {cuenta}
        </div>
      </Centro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx
          key={i}
          src="pop.wav"
          at={Math.round((0.15 + i * T_SALTO + DUR_SALTO) * 30)}
          volume={0.25}
        />
      ))}
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): buzones saturados ---------------- */

const N_SOBRES = 420;
const G = 6.5;

type Vuelo = {
  m: number;
  t0: number;
  vx: number;
  vy: number;
  vz: number;
  giro: number;
  piso: number;
  yaw: number;
};

const useVuelos = () =>
  useMemo(() => {
    const r = azar(909);
    return Array.from(
      { length: N_SOBRES },
      (_, i): Vuelo => ({
        m: i % BUZONES.length,
        t0: -0.5 + r() * 2.6,
        vx: (r() - 0.5) * 1.8,
        vy: 0.6 + r() * 1.6,
        vz: 0.6 + r() * 1.3,
        giro: 4 + r() * 8,
        piso: 0.012 + (i % 9) * 0.007,
        yaw: r() * Math.PI,
      }),
    );
  }, []);

const Lluvia: React.FC<{ s: number; vuelos: Vuelo[]; tex: THREE.Texture }> = ({
  s,
  vuelos,
  tex,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    let c = 0;
    for (const v of vuelos) {
      const t = s - v.t0;
      if (t < 0) continue;
      const a = BOCA(v.m);
      // tiempo en que toca el piso (raíz positiva)
      const h = a.y - v.piso;
      const tPiso = (v.vy + Math.sqrt(v.vy * v.vy + 2 * G * h)) / G;
      const tt = Math.min(t, tPiso);
      o.position.set(
        a.x + v.vx * tt,
        a.y + v.vy * tt - 0.5 * G * tt * tt,
        a.z + v.vz * tt,
      );
      if (t >= tPiso) {
        o.position.y = v.piso;
        o.rotation.set(-Math.PI / 2, 0, v.yaw);
      } else {
        o.rotation.set(tt * v.giro, v.yaw, tt * v.giro * 0.6);
      }
      o.updateMatrix();
      im.setMatrixAt(c++, o.matrix);
    }
    im.count = c;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, vuelos.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[0.18, 0.125, 0.01]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </instancedMesh>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const tex = useSobreTex();
  const vuelos = useVuelos();
  const cam = camaraEn(
    [
      [0, { pos: [0.1, 2.7, 3.6], mira: [0, 1.0, -2.0], fov: 46 }],
      [DUR.q3 + 0.1, { pos: [0.5, 2.3, 3.4], mira: [0, 0.8, -1.0], fov: 48 }],
    ],
    s,
  );
  return (
    <>
      <Calle cam={cam}>
        {BUZONES.map(([x, z], i) => (
          <group
            key={i}
            position={[x, 0, z]}
            rotation={[0, 0, Math.sin(s * 30 + i * 2) * 0.025]}
          >
            <Buzon abre={1} />
          </group>
        ))}
        <Lluvia s={s} vuelos={vuelos} tex={tex} />
      </Calle>
      <Velo alto={420} />
      <Centro top={140}>
        <Etiqueta fondo="#ffffff" size={60}>
          🚫 sin freno
        </Etiqueta>
      </Centro>
      <Velo alto={400} abajo />
      <Centro top={1560}>
        <Pop en={1.0}>
          <Etiqueta fondo="#ff8787" size={64}>
            📬 ¡saturados!
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="whoosh.wav" at={0} volume={0.3} />
      <Sfx src="boom.wav" at={30} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: el gusano ---------------- */

const RUTA = [CAIDA, 7, 4, 3, 0, 1, 2];
const ESPACIO = 0.17;
const SEGMENTOS = 9;

const puntoRuta = (() => {
  const pts = RUTA.map((i) => new THREE.Vector3(NODOS[i][0], 0, NODOS[i][1]));
  const largos = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
  const total = largos.reduce((a, b) => a + b, 0);
  const en = (u: number) => {
    let d = Math.max(0, Math.min(total, u));
    for (let i = 0; i < largos.length; i++) {
      if (d <= largos[i] || i === largos.length - 1)
        return pts[i].clone().lerp(pts[i + 1], Math.min(1, d / largos[i]));
      d -= largos[i];
    }
    return pts[pts.length - 1].clone();
  };
  // distancia acumulada al llegar a cada nodo de la ruta
  const llegada = [0];
  largos.forEach((l, i) => llegada.push(llegada[i] + l));
  return { en, total, llegada };
})();

const Gusano: React.FC<{ u: number; s: number }> = ({ u, s }) => {
  const seg = Array.from({ length: SEGMENTOS }, (_, i) => {
    const p = puntoRuta.en(u - i * ESPACIO);
    const r = 0.15 - i * 0.008;
    p.y = r + Math.max(0, Math.sin(s * 10 - i * 0.9)) * 0.05;
    return { p, r };
  });
  const cab = seg[0].p;
  const sig = puntoRuta.en(u + 0.05);
  const yaw = Math.atan2(sig.x - cab.x, sig.z - cab.z);
  return (
    <group>
      {seg.map(({ p, r }, i) => (
        <mesh key={i} castShadow position={p}>
          <sphereGeometry args={[r, 20, 16]} />
          <meshStandardMaterial
            color={i % 2 ? "#74b816" : "#4c7a0e"}
            roughness={0.45}
          />
        </mesh>
      ))}
      <group position={cab} rotation={[0, yaw, 0]} scale={1.4}>
        {[-0.05, 0.05].map((x) => (
          <group key={x} position={[x, 0.06, 0.08]}>
            <mesh>
              <sphereGeometry args={[0.035, 14, 12]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.025]}>
              <sphereGeometry args={[0.017, 10, 8]} />
              <meshStandardMaterial color="#14110f" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const vel = puntoRuta.total / (DUR.q4 - 0.4);
  const u = s * vel + 0.05;
  const caidas = RUTA.filter((_, i) => puntoRuta.llegada[i] <= u - 0.1);
  const cam = camaraEn(
    [
      [0, { pos: [0, 6.7, 5.8], mira: [0, 0, -0.9], fov: 46 }],
      [DUR.q4 + 0.1, { pos: [-0.4, 5.6, 4.4], mira: [0, 0, -1.2], fov: 46 }],
    ],
    s,
  );
  const saltos = puntoRuta.llegada.slice(1).map((d) => (d + 0.1 - 0.05) / vel);
  return (
    <>
      <Red cam={cam} s={s} caidas={caidas}>
        <Gusano u={u} s={s} />
      </Red>
      <Velo alto={420} />
      <Centro top={140}>
        <Etiqueta fondo="#94d82d" size={66}>
          🐛 gusano informático
        </Etiqueta>
      </Centro>
      <Velo alto={480} abajo />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1500,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <Pop en={1.2}>
          <Etiqueta fondo="#ffffff" size={56}>
            🔁 salta solo
          </Etiqueta>
        </Pop>
        <Pop en={3.3}>
          <Etiqueta fondo="#ffd43b" size={56}>
            🔓 por fallas sin arreglar
          </Etiqueta>
        </Pop>
      </div>
      {saltos.map((t) => (
        <Sfx key={t} src="pop.wav" at={Math.round(t * 30)} volume={0.2} />
      ))}
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Morris, 1988 ---------------- */

const ESTUDIANTE: Aspecto = {
  piel: "#e0ac8a",
  torso: "#c92a2a",
  brazos: "#c92a2a",
  pantalon: "#1c3d7a",
  zapatos: "#212529",
  cabello: "#3b2414",
  peinado: "corto",
};

/** De pie frente al mostrador, manos sobre el teclado, mirando la pantalla. */
const TECLEA = (s: number) =>
  conPose(DE_PIE, {
    columna: D(6),
    cabeza: D(12),
    hombroI: D(-42 + Math.sin(s * 14) * 3, 0, -10),
    codoI: rad(-32),
    munecaI: D(10),
    hombroD: D(-42 + Math.sin(s * 14 + 2) * 3, 0, 10),
    codoD: rad(-32),
    munecaD: D(10),
    agarreI: 0.35,
    agarreD: 0.35,
  });

const ALTO_MESA = 1.02;
const T_CORTE = 6.3; // de la terminal a las 60 computadoras
const T_ERROR = 4.4;

/** Copias que llenan la pantalla (cuadritos verdes que se multiplican) hasta ponerla en rojo. */
const Copias: React.FC<{ s: number }> = ({ s }) => {
  const n =
    s < T_ERROR ? 1 : Math.min(48, Math.floor(2 ** ((s - T_ERROR) * 3.2)));
  const rojo = s > T_ERROR + 1.3;
  return (
    <group position={[0, 0.31, 0.206]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh
          key={i}
          position={[
            -0.13 + (i % 8) * 0.037,
            0.095 - Math.floor(i / 8) * 0.037,
            0,
          ]}
        >
          <planeGeometry args={[0.028, 0.028]} />
          <meshBasicMaterial
            color={rojo ? "#ffc9c9" : "#b2f2bb"}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

const Campus: React.FC<{ s: number }> = ({ s }) => {
  const pasto = usePasto();
  const cam = camaraEn(
    [
      [0, { pos: [2.9, 2.0, 3.6], mira: [-0.1, 1.15, 0.15], fov: 48 }],
      [T_CORTE, { pos: [2.2, 1.9, 2.9], mira: [-0.1, 1.2, 0.2], fov: 48 }],
    ],
    s,
  );
  const enRojo = s > T_ERROR + 1.3;
  return (
    <Lienzo
      cam={cam}
      fondo="#0b1640"
      ambiente={0.3}
      luz={{ pos: [3, 6, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={pasto} color="#2b6b3a" roughness={0.9} />
      </mesh>
      <group position={[-0.8, 0, -5.2]}>
        <EdificioClasico ancho={8} pisos={2} />
      </group>
      <group position={[-2.2, 0, -1.2]}>
        <Farol encendido />
      </group>
      <group position={[2.6, 0, -2.6]}>
        <Arbol />
      </group>
      {/* mostrador de la sala de cómputo */}
      <Caja a={[1.2, 0.05, 0.7]} p={[0, ALTO_MESA - 0.025, 0.15]} c="#8f5a2b" />
      {[-0.55, 0.55].map((x) => (
        <Caja
          key={x}
          a={[0.06, ALTO_MESA - 0.05, 0.6]}
          p={[x, (ALTO_MESA - 0.05) / 2, 0.15]}
          c="#5c3d1e"
        />
      ))}
      <group position={[0, ALTO_MESA, 0]}>
        <Compu pant={enRojo ? ROJO : "#0b3d1e"}>
          <Copias s={s} />
        </Compu>
      </group>
      <group position={[0, 0, 0.88]} rotation={[0, Math.PI, 0]}>
        <Humanoide pose={TECLEA(s)} aspecto={ESTUDIANTE} />
      </group>
    </Lienzo>
  );
};

const COLS = 6;
const FILAS = 10;
const PASO = 0.62;
const LUGARES_60: [number, number][] = Array.from(
  { length: COLS * FILAS },
  (_, i) => [
    ((i % COLS) - (COLS - 1) / 2) * PASO,
    (Math.floor(i / COLS) - (FILAS - 1) / 2) * PASO - 0.4,
  ],
);
const CAEN = [8, 15, 27, 34, 46, 53];
const T_CAEN0 = 6.9;
const T_CAEN1 = 9.0;

const Sesenta: React.FC<{ s: number }> = ({ s }) => {
  const t = s - T_CORTE;
  const cam = camaraEn(
    [
      [0, { pos: [0, 4.2, 4.6], mira: [0, 0, -0.8], fov: 50 }],
      [
        DUR.q5 - T_CORTE + 0.1,
        { pos: [0, 5.6, 4.4], mira: [0, 0, -0.9], fov: 50 },
      ],
    ],
    t,
  );
  const caidas = CAEN.filter(
    (_, i) => s >= T_CAEN0 + (i * (T_CAEN1 - T_CAEN0)) / (CAEN.length - 1),
  );
  const pantallas = LUGARES_60.map((_, i) =>
    caidas.includes(i) ? ROJO : VERDE,
  );
  return (
    <Lienzo
      cam={cam}
      fondo="#0b1d4a"
      ambiente={0.3}
      luz={{ pos: [2.5, 7, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#173a7a" roughness={0.8} />
      </mesh>
      <CompusMasa lugares={LUGARES_60} escala={1} pantallas={pantallas} />
      {caidas.map((i) => (
        <group
          key={i}
          position={[LUGARES_60[i][0], 0, LUGARES_60[i][1]]}
          scale={0.48}
        >
          <Alarma s={s} />
        </group>
      ))}
    </Lienzo>
  );
};

const Fuente: React.FC<{ texto: string }> = ({ texto }) => (
  <div
    style={{
      fontFamily: MONO,
      fontSize: 32,
      color: "#ffffff",
      marginTop: 12,
      background: "#0b1630cc",
      borderRadius: 14,
      padding: "4px 18px",
    }}
  >
    {texto}
  </div>
);

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const antes = s < T_CORTE;
  const k = suave((s - T_CAEN0 + 0.2) / (T_CAEN1 - T_CAEN0 + 0.2));
  const cuenta = Math.round((6000 * k) / 100) * 100;
  return (
    <>
      {antes ? <Campus s={s} /> : <Sesenta s={s} />}
      <Velo alto={antes ? 560 : 500} />
      {antes ? (
        <Centro top={170}>
          <Grande size={170} color={C.ink}>
            1988
          </Grande>
          <Sub size={50} color={C.ink}>
            Robert Morris, estudiante
          </Sub>
          <Fuente texto="Universidad Cornell · FBI" />
        </Centro>
      ) : (
        <Centro top={170}>
          <Grande size={140} color={C.ink}>
            <span style={{ color: "#ff6b6b" }}>
              {cuenta.toLocaleString("en-US")}
            </span>
          </Grande>
          <Sub size={56} color={C.ink}>
            de 60,000 computadoras
          </Sub>
          <Fuente texto="se estima · FBI · Cornell" />
        </Centro>
      )}
      <Velo alto={420} abajo />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1520,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        {antes ? (
          <>
            <Pop en={2.3}>
              <Etiqueta fondo="#ffffff" size={54}>
                📏 quería medir internet
              </Etiqueta>
            </Pop>
            <Pop en={T_ERROR}>
              <Etiqueta fondo="#ff8787" size={54}>
                🐛 un error: copias sin parar
              </Etiqueta>
            </Pop>
          </>
        ) : (
          <Etiqueta fondo="#ffffff" size={50}>
            🖥️ = 1,000 computadoras
          </Etiqueta>
        )}
      </div>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(2.3 * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(T_ERROR * 30)} volume={0.3} />
      <Sfx src="whoosh.wav" at={Math.round(T_CORTE * 30)} volume={0.3} />
      {CAEN.map((_, i) => (
        <Sfx
          key={i}
          src="pop.wav"
          at={Math.round(
            (T_CAEN0 + (i * (T_CAEN1 - T_CAEN0)) / (CAEN.length - 1)) * 30,
          )}
          volume={0.22}
        />
      ))}
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0, 6.2, 5.2], mira: [0, 0, -0.9], fov: 46 }],
      [DUR.q6 + 0.1, CAM_INICIO],
    ],
    s,
  );
  const barra = suave((s - 0.35) / 1.2);
  const fuera = suave((s - 2.05) / 0.45);
  return (
    <>
      <Red cam={cam} s={s} caidas={[CAIDA]} />
      <Velo alto={560} />
      <div style={{ opacity: fuera }}>
        <TituloRed />
      </div>
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 700,
          opacity: 1 - fuera,
          scale: String(1 - 0.15 * fuera),
          background: "#ffffff",
          borderRadius: 36,
          border: "6px solid #14110f",
          boxShadow: "0 14px 0 #14110f",
          padding: "40px 44px 44px",
          fontFamily: FONT,
          textAlign: "center",
          color: "#14110f",
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 64 }}>🔄 Actualizar</div>
        <div
          style={{
            margin: "28px auto 0",
            height: 40,
            borderRadius: 20,
            border: "5px solid #14110f",
            background: "#e9ecef",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${barra * 100}%`,
              height: "100%",
              background: "#1c7ed6",
            }}
          />
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 46,
            marginTop: 20,
            color: barra >= 1 ? "#2b8a3e" : "#495057",
          }}
        >
          {barra >= 1 ? "✅ falla cerrada" : `${Math.round(barra * 100)} %`}
        </div>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(1.6 * 30)} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 1 de 10 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía cadena 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía buzones 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto gusano 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Morris 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "5 Cierre actualiza 3D", voz: "q6", Comp: Final, aire: 4 },
];

export const TOTAL_CIBER9 = linea(S, ESCENAS).total;

export const GusanoCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#94d82d" />
);
