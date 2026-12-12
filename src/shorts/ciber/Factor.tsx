import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Centro, Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, conPose, D, type Aspecto, type Peinado, type Pose } from "../../kit/three/Humanoide";
import { DE_PIE, SENALA_FRENTE, caminar } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { usePasto, Arbol } from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, mirarA, useTex } from "../../kit/three/Utileria";
import { pendulo } from "../../kit/three/Fisica";
import { Etiqueta, Pop, Velo } from "./Llamada";
import { Robot } from "./DobleLlave";
import duraciones from "../../voz-duraciones.json";

// "6 de cada 10 hackeos pasan por una persona" — el factor humano.
// Datos: Verizon, Data Breach Investigations Report 2025: 22,052 incidentes y 12,195 filtraciones confirmadas;
// el elemento humano estuvo en cerca del 60 % (un error, un engaño o una clave robada). Defensa: piénsalo antes del clic.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.1× cortada en 6 frases (scripts/voz-elevenlabs.json).
// Coherencia: el puente levadizo gira sobre su bisagra al pie de la puerta y sus cadenas siguen la punta;
// el visitante toca la campana que tiene enfrente; el guardia mira a quien entra; las carpetas se apilan en el piso.

const S = "ciber8" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const SIN_CONTORNO = { outlineParameters: { visible: false } };
const ROJO = "#e03131";

/* ---------------- la fila de 10 personas ---------------- */

const PEINADOS: Peinado[] = ["corto", "chongo", "copete", "melena", "coleta", "largo", "corto", "coleta", "copete", "melena"];
const PIELES = ["#e0ac8a", "#a8785a", "#c8957a", "#8d5a3b", "#f1c7a5"];
const ROPA_FRIA = ["#1864ab", "#0b7285", "#5f3dc4", "#495057"];
// 3 al frente, 4 en medio y 3 atrás (encuadre vertical); 6 encendidos en rojo.
const LUGARES: [number, number][] = [
  [-0.75, 0.9], [0, 0.9], [0.75, 0.9],
  [-1.125, 0], [-0.375, 0], [0.375, 0], [1.125, 0],
  [-0.75, -0.9], [0, -0.9], [0.75, -0.9],
];
const ES_ROJO = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1];

const aspectoFila = (i: number): Aspecto => {
  const rojo = ES_ROJO[i] === 1;
  const ropa = rojo ? ROJO : ROPA_FRIA[i % ROPA_FRIA.length];
  return {
    piel: PIELES[i % PIELES.length],
    torso: ropa,
    brazos: ropa,
    pantalon: "#212529",
    zapatos: "#111",
    cabello: i % 3 === 0 ? "#3b2414" : i % 3 === 1 ? "#111" : "#7a4a1d",
    peinado: PEINADOS[i],
  };
};

const CAM_INICIO: Camara = { pos: [0, 3.9, 7.0], mira: [0, 0.85, -0.1], fov: 44 };

const Fila: React.FC<{ cam: Camara; s: number; pulso: number }> = ({ cam, s, pulso }) => (
  <Lienzo cam={cam} fondo="#0b1d4a" ambiente={0.3} luz={{ pos: [2, 6, 4], intensidad: 4 }} contorno={0.004}>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#1c3d7a" roughness={0.75} />
    </mesh>
    {/* tarima */}
    <Caja a={[3.6, 0.08, 2.9]} p={[0, 0.04, 0]} c="#22408a" />
    {LUGARES.map(([x, z], i) => {
      const rojo = ES_ROJO[i] === 1;
      const pose = conPose(DE_PIE, {
        pos: [0, 0.925 + 0.08, 0],
        cabeza: D(4 + Math.sin(s * 1.3 + i) * 3, Math.sin(s * 0.9 + i * 2) * 6, 0),
      });
      return (
        <group key={i} position={[x, 0, z]}>
          <Humanoide pose={pose} aspecto={aspectoFila(i)} />
          {rojo ? (
            <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.34, 32]} />
              <meshStandardMaterial
                color={ROJO}
                emissive={ROJO}
                emissiveIntensity={1.4 + pulso}
                transparent
                opacity={0.9}
                depthWrite={false}
                userData={SIN_CONTORNO}
              />
            </mesh>
          ) : null}
        </group>
      );
    })}
  </Lienzo>
);

const TituloFila: React.FC = () => (
  <Centro top={130}>
    <Grande size={210} color={C.ink}>
      <span style={{ color: "#ff6b6b" }}>6</span> / 10
    </Grande>
    <Sub size={54} color={C.ink}>
      de cada 10 hackeos
    </Sub>
  </Centro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0, 3.5, 6.2], mira: [0, 0.9, -0.1], fov: 44 }]], s);
  const pulso = s > 3.3 ? Math.max(0, 1 - (s - 3.3) * 1.5) * 2 : 0;
  return (
    <>
      <Fila cam={cam} s={s} pulso={pulso} />
      <Velo alto={520} />
      <TituloFila />
      <Velo alto={420} abajo />
      <Centro top={1540}>
        <Pop en={2.1}>
          <Etiqueta fondo="#ffffff" size={56}>
            🖥️ no rompen la máquina
          </Etiqueta>
        </Pop>
        <div style={{ height: 16 }} />
        <Pop en={3.3}>
          <Etiqueta fondo="#ff8787" size={54}>
            👤 pasan por una persona
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(2.1 * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(3.3 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- el castillo ---------------- */

/** Piedra: bloques grises con juntas oscuras. */
const usePiedra = () => {
  const t = useTex(256, 256, (g) => {
    g.fillStyle = "#3d4450";
    g.fillRect(0, 0, 256, 256);
    const r = azar(7);
    for (let fila = 0; fila < 8; fila++) {
      const off = fila % 2 ? 0 : 32;
      for (let k = -1; k < 5; k++) {
        const l = 70 + Math.floor(r() * 30);
        g.fillStyle = ["#7d8597", "#868e96", "#6f7787", "#8f96a3"][Math.floor(r() * 4)];
        g.fillRect(off + k * 64 + 3, fila * 32 + 3, 58, 26);
        g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.05})`;
        g.fillRect(off + k * 64 + 3, fila * 32 + 3, 58, 5);
        void l;
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 3);
  return t;
};

const Bloque: React.FC<{ a: [number, number, number]; p: [number, number, number]; tex: THREE.Texture; c?: string }> = ({
  a,
  p,
  tex,
  c = "#ffffff",
}) => (
  <mesh castShadow receiveShadow position={p}>
    <boxGeometry args={a} />
    <meshStandardMaterial map={tex} color={c} roughness={0.9} />
  </mesh>
);

/** Almenas a lo largo de x, sobre un muro de grosor `g`. */
const Almenas: React.FC<{ x0: number; x1: number; y: number; z: number; g: number }> = ({ x0, x1, y, z, g }) => {
  const n = Math.max(1, Math.round((x1 - x0) / 0.55));
  const paso = (x1 - x0) / n;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <Caja key={i} a={[paso * 0.55, 0.42, g]} p={[x0 + paso * (i + 0.5), y + 0.21, z]} c="#7d8597" />
      ))}
    </group>
  );
};

const Torre: React.FC<{ tex: THREE.Texture; s: number }> = ({ tex, s }) => (
  <group>
    <mesh castShadow receiveShadow position={[0, 3, 0]}>
      <cylinderGeometry args={[0.72, 0.8, 6, 28]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
    <mesh castShadow position={[0, 6.12, 0]}>
      <cylinderGeometry args={[0.86, 0.78, 0.25, 28]} />
      <meshStandardMaterial color="#6f7787" />
    </mesh>
    <mesh castShadow position={[0, 7.05, 0]}>
      <coneGeometry args={[0.95, 1.65, 28]} />
      <meshStandardMaterial color="#c92a2a" roughness={0.6} />
    </mesh>
    {/* troneras */}
    {[2.2, 3.8, 5.2].map((y) => (
      <Caja key={y} a={[0.1, 0.42, 0.05]} p={[0, y, 0.78]} c="#14110f" />
    ))}
    {/* asta y bandera ondeando */}
    <mesh castShadow position={[0, 8.1, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
      <meshStandardMaterial color="#343a40" />
    </mesh>
    <group position={[0, 8.3, 0]} rotation={[0, Math.sin(s * 3) * 0.25, 0]}>
      <Caja a={[0.5, 0.28, 0.015]} p={[0.25, 0, 0]} c="#ffd43b" />
    </group>
  </group>
);

/** Cilindro entre dos puntos (cadenas, cuerdas). */
const Segmento: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r?: number; c?: string }> = ({ a, b, r = 0.025, c = "#343a40" }) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  return (
    <mesh castShadow position={m} quaternion={q}>
      <cylinderGeometry args={[r, r, d.length(), 8]} />
      <meshStandardMaterial color={c} metalness={0.6} roughness={0.4} />
    </mesh>
  );
};

const L_PUENTE = 2.5;
const Z_BISAGRA = 0.45;
const Y_BISAGRA = 0.06;

/** Puente levadizo: `baja` 0 = levantado (tapa la puerta), 1 = bajado sobre el foso. */
const Puente: React.FC<{ baja: number }> = ({ baja }) => {
  const phi = (1 - baja) * (Math.PI / 2); // ángulo sobre la horizontal
  const punta = (x: number) =>
    new THREE.Vector3(x, Y_BISAGRA + L_PUENTE * Math.sin(phi), Z_BISAGRA + L_PUENTE * Math.cos(phi));
  return (
    <group>
      <group position={[0, Y_BISAGRA, Z_BISAGRA]} rotation={[-phi, 0, 0]}>
        <Caja a={[1.3, 0.1, L_PUENTE]} p={[0, 0, L_PUENTE / 2]} c="#8a5a2b" />
        {Array.from({ length: 9 }, (_, i) => (
          <Caja key={i} a={[1.3, 0.012, 0.02]} p={[0, 0.056, 0.14 + i * 0.28]} c="#5c3a1a" />
        ))}
        {[0.35, 2.15].map((z) => (
          <Caja key={z} a={[1.34, 0.03, 0.08]} p={[0, 0.06, z]} c="#343a40" />
        ))}
      </group>
      {[-0.6, 0.6].map((x) => (
        <Segmento key={x} a={new THREE.Vector3(x, 3.15, 0.41)} b={punta(x)} r={0.022} />
      ))}
    </group>
  );
};

/** Campana colgada de un poste, al borde del foso. */
const Campana: React.FC<{ s: number; golpe: number }> = ({ s, golpe }) => {
  const ang = golpe >= 0 && s > golpe ? pendulo(s - golpe, 0.35, 0.35, 0.6) : 0;
  return (
    <group>
      <Caja a={[0.1, 2.0, 0.1]} p={[0, 1.0, 0]} c="#6b4423" />
      <Caja a={[0.5, 0.08, 0.08]} p={[-0.22, 1.96, 0]} c="#6b4423" />
      <group position={[-0.4, 1.92, 0]} rotation={[0, 0, ang]}>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
          <meshStandardMaterial color="#343a40" />
        </mesh>
        <mesh castShadow position={[0, -0.27, 0]}>
          <cylinderGeometry args={[0.05, 0.13, 0.24, 20, 1, true]} />
          <meshStandardMaterial color="#f59f00" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh castShadow position={[0, -0.15, 0]}>
          <sphereGeometry args={[0.05, 14, 10]} />
          <meshStandardMaterial color="#f59f00" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

const Castillo: React.FC<{ baja: number; s: number }> = ({ baja, s }) => {
  const piedra = usePiedra();
  return (
    <group>
      {/* muros a los lados de la puerta y dintel */}
      <Bloque a={[1.35, 4.5, 0.8]} p={[-1.375, 2.25, 0]} tex={piedra} />
      <Bloque a={[1.35, 4.5, 0.8]} p={[1.375, 2.25, 0]} tex={piedra} />
      <Bloque a={[1.4, 2.1, 0.8]} p={[0, 3.45, 0]} tex={piedra} />
      <Almenas x0={-2.05} x1={2.05} y={4.5} z={0.25} g={0.3} />
      {/* rastrillo levantado dentro del paso */}
      {Array.from({ length: 6 }, (_, i) => (
        <Caja key={i} a={[0.04, 0.4, 0.04]} p={[-0.55 + i * 0.22, 2.2, 0.1]} c="#212529" />
      ))}
      <Caja a={[1.3, 0.05, 0.05]} p={[0, 2.05, 0.1]} c="#212529" />
      {/* escudo sobre la puerta */}
      <Caja a={[0.42, 0.5, 0.05]} p={[0, 3.75, 0.42]} c="#1864ab" />
      <Caja a={[0.12, 0.3, 0.06]} p={[0, 3.75, 0.43]} c="#ffd43b" />
      {[-2.4, 2.4].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Torre tex={piedra} s={s} />
        </group>
      ))}
      {/* torre del homenaje, detrás */}
      <Bloque a={[2.2, 6.2, 2.0]} p={[0.3, 3.1, -3.4]} tex={piedra} c="#d0d4dc" />
      <Almenas x0={-0.8} x1={1.4} y={6.2} z={-2.5} g={0.25} />
      {[4.2, 5.2].map((y) =>
        [-0.2, 0.8].map((x) => <Caja key={`${x}${y}`} a={[0.14, 0.45, 0.05]} p={[x, y, -2.38]} c="#14110f" />),
      )}
      {/* foso con orillas de piedra */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 1.7]}>
        <planeGeometry args={[14, 2.4]} />
        <meshStandardMaterial color="#1c7ed6" roughness={0.15} metalness={0.3} />
      </mesh>
      {[0.47, 2.93].map((z) => (
        <Caja key={z} a={[14, 0.06, 0.12]} p={[0, 0.03, z]} c="#495057" />
      ))}
      <Puente baja={baja} />
    </group>
  );
};

const Campo: React.FC<{ cam: Camara; children: React.ReactNode }> = ({ cam, children }) => {
  const pasto = usePasto();
  return (
    <Lienzo cam={cam} fondo="#1971c2" ambiente={0.3} luz={{ pos: [3, 7, 5], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={pasto} roughness={0.95} />
      </mesh>
      {[
        [-3.6, 4.2],
        [5.6, 6.5],
        [-4.5, -1.5],
        [4.6, -2.0],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Arbol />
        </group>
      ))}
      {children}
    </Lienzo>
  );
};

/* ---------------- 2 · Analogía (1/2): murallas que nadie escala ---------------- */

const COLORES_ROBOT = ["#5f3dc4", "#e8590c", "#1971c2", "#2b8a3e", "#c2255c", "#f08c00", "#0b7285"];
const SITIOS = [-1.9, -1.25, -0.6, 0.05, 0.7, 1.35, 2.0];
const CICLO = 1.3;

/** Avanza hacia la orilla del foso y rebota: nadie lo cruza. */
const embiste = (s: number, off: number) => {
  const u = (((s + off) % CICLO) + CICLO) % CICLO;
  if (u < 0.55) return 4.3 - 1.05 * (u / 0.55) ** 2;
  return 3.25 + 1.05 * Math.sin(((u - 0.55) / 0.75) * (Math.PI / 2));
};

/** Garfio que vuela hacia el muro, choca a media altura y cae al foso. */
const Garfio: React.FC<{ s: number; t0: number; x: number }> = ({ s, t0, x }) => {
  const t = s - t0;
  if (t < 0 || t > 1.5) return null;
  let p: [number, number, number];
  if (t < 0.7) {
    const k = t / 0.7;
    p = [x, 0.8 + 3.2 * k - 1.6 * k * k + 0.6 * k, 3.6 - 3.0 * k];
  } else {
    const k = t - 0.7;
    p = [x, Math.max(0.02, 3.0 - 4.9 * k * k), 0.6 + 0.3 * k];
  }
  return (
    <group position={p} rotation={[t * 6, 0, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.09, 0.02, 8, 16, Math.PI * 1.3]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [5.0, 3.4, 14.0], mira: [0, 2.7, 1.2], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [4.2, 3.0, 12.4], mira: [0, 2.6, 1.4], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Campo cam={cam}>
        <Castillo baja={0} s={s} />
        {SITIOS.map((x, i) => {
          const z = embiste(s, i * 0.37);
          return (
            <group key={i} position={[x, 0, z]} rotation={[0, Math.PI, 0]} scale={1.15}>
              <Robot color={COLORES_ROBOT[i]} />
            </group>
          );
        })}
        <Garfio s={s} t0={0.4} x={-1.2} />
        <Garfio s={s} t0={1.5} x={1.1} />
        <Garfio s={s} t0={2.5} x={-0.4} />
      </Campo>
      <Velo alto={440} />
      <Centro top={150}>
        <Pop en={0.6}>
          <Etiqueta fondo="#ffd43b" size={62}>
            🏰 murallas gigantes
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={2.7}>
          <Sub size={52} color={C.ink}>
            …nadie puede escalarlas
          </Sub>
        </Pop>
      </Centro>
      {[0.4, 1.5, 2.5].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round((t + 0.7) * 30)} volume={0.25} />
      ))}
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): alguien abre desde adentro ---------------- */

const GUARDIA: Aspecto = {
  piel: "#d9a27a",
  torso: "#1864ab",
  brazos: "#1864ab",
  pantalon: "#212529",
  zapatos: "#111",
  cabello: "#3b2414",
  peinado: "corto",
};
const VISITANTE: Aspecto = {
  piel: "#c68b59",
  torso: "#5f3dc4",
  brazos: "#5f3dc4",
  pantalon: "#212529",
  zapatos: "#111",
  cabello: "#111",
  peinado: "corto",
};

/** Saluda con la mano derecha en alto. */
const saluda = (s: number): Pose =>
  conPose(DE_PIE, {
    hombroD: D(-20, 0, -150 + Math.sin(s * 9) * 12),
    codoD: -0.5,
    agarreD: 0.1,
  });

/** Capa negra del visitante (detrás de los hombros; mira a +Z como el maniquí). */
const Capa: React.FC = () => (
  <mesh castShadow position={[0, 1.0, -0.04]} rotation={[0, Math.PI, 0]}>
    <cylinderGeometry args={[0.2, 0.38, 0.95, 20, 1, true, -Math.PI / 2, Math.PI]} />
    <meshStandardMaterial color="#212529" roughness={0.8} side={THREE.DoubleSide} />
  </mesh>
);

const POS_VIS: [number, number] = [0.15, 3.45];
const T_GOLPES = [0.25, 0.75];
const T_BAJA = 1.1;

const tocaPose = (s: number): Pose => {
  // golpecitos con los nudillos en la campana
  const g = T_GOLPES.reduce((m, t) => Math.max(m, Math.max(0, 1 - Math.abs(s - t) / 0.18)), 0);
  return conPose(SENALA_FRENTE, { codoD: -0.25 - 0.55 * (1 - g), agarreD: 1 });
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const baja = suave((s - T_BAJA) / 1.5);
  const cam = camaraEn(
    [
      [0, { pos: [-2.3, 2.7, 9.4], mira: [0.45, 1.35, 1.4], fov: 42 }],
      [DUR.q3 + 0.1, { pos: [-2.0, 2.5, 8.6], mira: [0.35, 1.3, 1.2], fov: 42 }],
    ],
    s,
  );
  const visPose = s < 1.05 ? tocaPose(s) : DE_PIE;
  const guardPose = s > 2.3 ? saluda(s) : DE_PIE;
  return (
    <>
      <Campo cam={cam}>
        <Castillo baja={baja} s={s} />
        <group position={[0, 0, -0.1]}>
          <Humanoide pose={guardPose} aspecto={GUARDIA} />
        </group>
        <group position={[POS_VIS[0], 0, POS_VIS[1]]} rotation={[0, Math.PI, 0]}>
          <Humanoide pose={visPose} aspecto={VISITANTE} />
          <Capa />
        </group>
        <group position={[1.12, 0, 3.0]}>
          <Campana s={s} golpe={T_GOLPES[0]} />
        </group>
      </Campo>
      <Velo alto={440} />
      <Centro top={150}>
        <Pop en={0.2}>
          <Etiqueta fondo="#ffffff" size={60}>
            🔔 toc, toc
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={2.3}>
          <Etiqueta fondo="#ff8787" size={60}>
            🚪 le abren desde adentro
          </Etiqueta>
        </Pop>
      </Centro>
      {T_GOLPES.map((t) => (
        <Sfx key={t} src="ding.wav" at={Math.round(t * 30)} volume={0.3} />
      ))}
      <Sfx src="whoosh.wav" at={Math.round(T_BAJA * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: factor humano ---------------- */

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [2.2, 3.4, 7.6], mira: [0, 1.2, 0.8], fov: 44 }],
      [DUR.q4 + 0.1, { pos: [1.7, 3.9, 6.0], mira: [0, 1.0, 0.5], fov: 44 }],
    ],
    s,
  );
  const vel = 0.55;
  const tCam = Math.max(0, s - 0.3);
  const zVis = Math.max(0.55, POS_VIS[1] - tCam * vel);
  const andando = zVis > 0.55;
  const visPose = andando ? caminar(tCam, vel) : DE_PIE;
  const xGuard = -0.45 * suave(s / 1.0);
  const guardRot = mirarA([xGuard, -0.1], [POS_VIS[0], zVis]);
  return (
    <>
      <Campo cam={cam}>
        <Castillo baja={1} s={s} />
        <group position={[xGuard, 0, -0.1]} rotation={[0, guardRot, 0]}>
          <Humanoide pose={DE_PIE} aspecto={GUARDIA} />
        </group>
        <group position={[POS_VIS[0], zVis < 2.95 ? 0.1 : 0, POS_VIS[1]]} rotation={[0, Math.PI, 0]}>
          <Humanoide pose={andando ? visPose : conPose(DE_PIE, { pos: [0, 0.925, POS_VIS[1] - zVis] })} aspecto={VISITANTE} />
          <group position={[0, 0, POS_VIS[1] - zVis]}>
            <Capa />
          </group>
        </group>
      </Campo>
      <Velo alto={440} />
      <Centro top={150}>
        <Etiqueta fondo="#ffd43b" size={66}>
          👤 factor humano
        </Etiqueta>
      </Centro>
      <Velo alto={560} abajo />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1380,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        {[
          [2.1, "🖱️ un clic"],
          [2.85, "🔑 una clave prestada"],
          [4.3, "😬 un descuido"],
        ].map(([t, txt]) => (
          <Pop key={txt as string} en={t as number}>
            <Etiqueta fondo="#ffffff" size={56}>
              {txt}
            </Etiqueta>
          </Pop>
        ))}
      </div>
      {[2.1, 2.85, 4.3].map((t) => (
        <Sfx key={t} src="pop.wav" at={Math.round(t * 30)} volume={0.3} />
      ))}
    </>
  );
};

/* ---------------- 4 · Ejemplo real: la torre de 12,195 filtraciones ---------------- */

const N = 12195;
const LADO = 10;
const PX = 0.135;
const PZ = 0.105;
const PY = 0.037;

const TorreCarpetas: React.FC<{ visibles: number; rojas: number }> = ({ visibles, rojas }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => {
    const r = azar(12);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    return Array.from({ length: N }, (_, i) => {
      const capa = Math.floor(i / (LADO * LADO));
      const k = i % (LADO * LADO);
      const x = ((k % LADO) - (LADO - 1) / 2) * PX + (r() - 0.5) * 0.012;
      const z = (Math.floor(k / LADO) - (LADO - 1) / 2) * PZ + (r() - 0.5) * 0.01;
      q.setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.12, 0));
      return m.compose(new THREE.Vector3(x, PY / 2 + capa * PY, z), q, new THREE.Vector3(1, 1, 1)).clone();
    });
  }, []);
  const tonos = useMemo(() => {
    const r = azar(5);
    return Array.from({ length: N }, () => ["#f08c00", "#f59f00", "#e8890c", "#fab005"][Math.floor(r() * 4)]);
  }, []);
  useLayoutEffect(() => {
    const im = ref.current!;
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      im.setMatrixAt(i, mats[i]);
      im.setColorAt(i, c.set(i < rojas ? (i % 3 ? "#e03131" : "#c92a2a") : tonos[i]));
    }
    im.count = Math.max(1, Math.min(N, Math.round(visibles)));
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} castShadow receiveShadow>
      <boxGeometry args={[PX * 0.94, PY * 0.9, PZ * 0.94]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
};

const ALTO_TORRE = Math.ceil(N / (LADO * LADO)) * PY;

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const construye = 1 - (1 - clamp01(s / 1.9)) ** 2;
  const visibles = N * construye;
  const kRojo = suave((s - 5.75) / 1.4);
  const rojas = Math.round(N * 0.6 * kRojo);
  const ang = 0.62 - s * 0.045;
  const d = 6.2;
  const cam: Camara = {
    pos: [Math.sin(ang) * d, 2.4 + s * 0.04, Math.cos(ang) * d],
    mira: [0, interpolate(s, [0, 2], [1.0, 2.15], { extrapolateRight: "clamp" }), 0],
    fov: 50,
  };
  const persona = mirarA([0.95, 1.05], [0, 0]);
  return (
    <>
      <Lienzo cam={cam} fondo="#12355b" ambiente={0.3} luz={{ pos: [2.5, 7, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 16]} />
          <meshStandardMaterial color="#1864ab" roughness={0.8} />
        </mesh>
        <TorreCarpetas visibles={visibles} rojas={rojas} />
        {/* marca del 60 % */}
        {kRojo > 0.95 ? (
          <mesh position={[0, ALTO_TORRE * 0.6, 0]}>
            <boxGeometry args={[LADO * PX + 0.12, 0.03, LADO * PZ + 0.12]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
          </mesh>
        ) : null}
        <group position={[0.95, 0, 1.05]} rotation={[0, persona, 0]}>
          <Humanoide pose={conPose(DE_PIE, { cabeza: D(-35) })} aspecto={{ ...VISITANTE, torso: "#e03131", brazos: "#e03131", peinado: "coleta", cabello: "#3b2414" }} />
        </group>
      </Lienzo>
      <Velo alto={460} />
      <Centro top={130}>
        <Grande size={130} color={C.ink}>
          📁 {Math.round(visibles).toLocaleString("en-US")}
        </Grande>
        <Sub size={48} color={C.ink}>
          filtraciones reales revisadas
        </Sub>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 32,
            color: "#ffffff",
            marginTop: 10,
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "4px 16px",
          }}
        >
          Verizon · DBIR 2025
        </div>
      </Centro>
      <Velo alto={420} abajo />
      <Centro top={1560}>
        {s > 5.75 ? (
          <Pop en={5.75}>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 120,
                color: "#ff6b6b",
                textShadow: "0 6px 0 #14110f",
              }}
            >
              ≈ {Math.round(60 * kRojo)} %
            </div>
          </Pop>
        ) : null}
        <Pop en={7.3}>
          <Etiqueta fondo="#ff8787" size={54}>
            👤 con una persona en medio
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="whoosh.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(1.9 * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(5.75 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(7.3 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Cursor: React.FC = () => (
  <svg width="70" height="90" viewBox="0 0 70 90">
    <path d="M5 5 L5 75 L22 58 L34 85 L46 80 L34 53 L58 53 Z" fill="#ffffff" stroke="#14110f" strokeWidth="5" />
  </svg>
);

const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0, 3.0, 5.4], mira: [0, 1.0, -0.1], fov: 44 }], [DUR.q6 + 0.05, CAM_INICIO]], s);
  const fuera = suave((s - 2.0) / 0.35);
  const llega = suave(s / 1.3);
  const cx = interpolate(llega, [0, 1], [900, 640]);
  const cy = interpolate(llega, [0, 1], [1500, 1035]);
  return (
    <>
      <Fila cam={cam} s={s} pulso={0} />
      <Velo alto={520} />
      <div style={{ opacity: fuera }}>
        <TituloFila />
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 760,
          opacity: 1 - fuera,
          scale: String(1 - 0.15 * fuera),
          background: "#ffffff",
          borderRadius: 36,
          border: "6px solid #14110f",
          boxShadow: "0 14px 0 #14110f",
          padding: "40px 40px 44px",
          fontFamily: FONT,
          textAlign: "center",
          color: "#14110f",
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 64, color: ROJO }}>⚠️ URGENTE</div>
        <div style={{ fontWeight: 700, fontSize: 44, marginTop: 10 }}>Tu cuenta se cerrará hoy</div>
        <div
          style={{
            margin: "30px auto 0",
            width: 520,
            background: ROJO,
            color: "#ffffff",
            fontWeight: 900,
            fontSize: 50,
            borderRadius: 22,
            padding: "18px 0",
          }}
        >
          Verificar ahora
        </div>
      </div>
      <div style={{ position: "absolute", left: cx, top: cy, opacity: 1 - fuera }}>
        <Cursor />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, opacity: 1 - fuera }}>
        <Centro top={0}>
          <Pop en={1.4}>
            <Etiqueta fondo="#ffd43b" size={62}>
              ✋ piénsalo
            </Etiqueta>
          </Pop>
        </Centro>
      </div>
      <Sfx src="pop.wav" at={Math.round(1.4 * 30)} volume={0.35} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 6 de 10 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía castillo 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía puente 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto factor humano 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Verizon 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "5 Cierre piénsalo 3D", voz: "q6", Comp: Final, aire: 2 },
];

export const TOTAL_CIBER8 = linea(S, ESCENAS).total;

export const FactorCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#ff6b6b" />;
