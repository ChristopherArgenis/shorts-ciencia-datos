import React from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Centro, Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, mezclaPose, type Aspecto } from "../../kit/three/Humanoide";
import { DE_PIE, SENALA_FRENTE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { useAdoquin, useLadrillo } from "../../kit/three/Ciudad";
import { Caja, mirarA, useTex } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "./Llamada";
import duraciones from "../../voz-duraciones.json";

// "Un código de 6 números frena casi todo robo de cuenta" — verificación en dos pasos.
// Dato: Microsoft (20 ago 2019): la autenticación multifactor bloquea más del 99.9 % de los ataques AUTOMÁTICOS
// de robo de cuentas. Defensa: actívala y nunca compartas el código.
// Voz: ElevenLabs (Emiliano, es-MX), una sola toma cortada en 6 frases (scripts/voz-elevenlabs.json).
// Coherencia: la pantalla del celular y la de la laptop miran a la cámara; los robots y el ladrón miran lo que
// atacan; la puerta cerrada solo tiembla (no se abre); todo apoyado en el piso.

const S = "ciber6" as const;
const DUR = duraciones[S] as Record<string, number>;
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const SIN_CONTORNO = { outlineParameters: { visible: false } };
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;

/* ---------------- celular gigante con escudo ---------------- */

const pantallaCodigo = (g: CanvasRenderingContext2D, aviso: boolean) => {
  g.fillStyle = "#0b1d3a";
  g.fillRect(0, 0, 500, 1000);
  g.fillStyle = "#212529";
  g.fillRect(190, 30, 120, 26);
  g.textAlign = "center";
  if (aviso) {
    g.fillStyle = "#e9ecef";
    g.beginPath();
    g.roundRect(40, 300, 420, 300, 40);
    g.fill();
    g.fillStyle = "#c92a2a";
    g.font = "bold 46px sans-serif";
    g.fillText("Tu banco", 250, 370);
    g.fillStyle = "#212529";
    g.font = "bold 40px sans-serif";
    g.fillText("Dime el código", 250, 450);
    g.fillText("que te llegó", 250, 505);
    return;
  }
  g.fillStyle = "#adb5bd";
  g.font = "bold 44px sans-serif";
  g.fillText("Tu código", 250, 360);
  g.fillStyle = "#51cf66";
  g.font = "bold 118px monospace";
  g.fillText("482", 250, 500);
  g.fillText("913", 250, 630);
  g.strokeStyle = "#51cf66";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(250, 790, 46, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(228, 792);
  g.lineTo(246, 812);
  g.lineTo(276, 772);
  g.stroke();
};

/** Celular parado (pantalla hacia +Z). `alto` en metros. */
const Celular: React.FC<{ alto: number; aviso?: boolean }> = ({ alto, aviso = false }) => {
  const normal = useTex(500, 1000, (g) => pantallaCodigo(g, false));
  const banco = useTex(500, 1000, (g) => pantallaCodigo(g, true));
  const w = alto * 0.5;
  return (
    <group>
      <Caja a={[w, alto, alto * 0.06]} p={[0, alto / 2, 0]} c="#1a1a1a" m={0.4} />
      <Caja a={[w * 1.02, alto * 0.96, alto * 0.05]} p={[0, alto / 2, 0]} c="#495057" m={0.7} />
      <mesh position={[0, alto / 2, alto * 0.031]}>
        <planeGeometry args={[w * 0.9, alto * 0.92]} />
        <meshStandardMaterial
          map={aviso ? banco : normal}
          emissive="#ffffff"
          emissiveMap={aviso ? banco : normal}
          emissiveIntensity={0.7}
          userData={SIN_CONTORNO}
        />
      </mesh>
      {/* botones laterales */}
      <Caja a={[0.02, alto * 0.12, 0.03]} p={[w / 2 + 0.01, alto * 0.7, 0]} c="#868e96" m={0.7} />
      <Caja a={[0.02, alto * 0.06, 0.03]} p={[-w / 2 - 0.01, alto * 0.75, 0]} c="#868e96" m={0.7} />
    </group>
  );
};

/** Robot ladrón (mira a +Z): ruedas, cuerpo, cabeza con visor rojo y antifaz, antena y costal. */
export const Robot: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {[-0.1, 0.1].map((x) => (
      <mesh key={x} castShadow position={[x, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 16]} />
        <meshStandardMaterial color="#212529" />
      </mesh>
    ))}
    <mesh castShadow position={[0, 0.28, 0]}>
      <capsuleGeometry args={[0.14, 0.14, 6, 16]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.35} />
    </mesh>
    <Caja a={[0.1, 0.08, 0.02]} p={[0, 0.3, 0.14]} c="#ffd43b" e={0.5} />
    <Caja a={[0.26, 0.2, 0.22]} p={[0, 0.55, 0]} c="#adb5bd" m={0.6} />
    <Caja a={[0.27, 0.07, 0.23]} p={[0, 0.57, 0]} c="#111" />
    {[-0.06, 0.06].map((x) => (
      <Caja key={x} a={[0.045, 0.03, 0.01]} p={[x, 0.57, 0.117]} c="#ff2d2d" e={2} />
    ))}
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    <mesh position={[0, 0.79, 0]}>
      <sphereGeometry args={[0.025, 10, 8]} />
      <meshStandardMaterial color="#ff2d2d" emissive="#ff2d2d" emissiveIntensity={1.5} />
    </mesh>
    {/* brazos y costal */}
    {[-1, 1].map((sx) => (
      <Caja key={sx} a={[0.04, 0.2, 0.04]} p={[sx * 0.18, 0.3, 0.04]} r={[-0.5, 0, 0]} c="#868e96" m={0.6} />
    ))}
    <mesh castShadow position={[0.2, 0.18, -0.08]}>
      <sphereGeometry args={[0.09, 14, 12]} />
      <meshStandardMaterial color="#c9a227" roughness={0.9} />
    </mesh>
  </group>
);

const ANGULOS = [35, -35, 70, -70, 110, -110, 145, -145];
const COLORES_ROBOT = ["#5f3dc4", "#e8590c", "#1971c2", "#2b8a3e"];
const RX = 0.95; // radio del escudo (horizontal)
const CICLO = 1.6;

/** Distancia del robot al centro y si acaba de chocar (0..1, para el destello). */
const ataque = (s: number, off: number) => {
  const u = (((s + off) % CICLO) + CICLO) % CICLO;
  const r0 = 1.6;
  const rc = RX + 0.13;
  if (u < 0.6) return { r: r0 - (r0 - rc) * (u / 0.6) ** 2, golpe: 0, inclina: 0 };
  if (u < 1.15) {
    const k = (u - 0.6) / 0.55;
    return { r: rc + (r0 - rc) * easeOut(k), golpe: 1 - k, inclina: Math.sin(k * Math.PI) * 0.5 };
  }
  return { r: r0, golpe: 0, inclina: 0 };
};

const Escudo: React.FC<{ s: number; robots?: number; aviso?: boolean; cam: Camara }> = ({
  s,
  robots = 8,
  aviso = false,
  cam,
}) => {
  const ad = useAdoquin([8, 8]);
  return (
    <Lienzo cam={cam} fondo="#0b2a5b" ambiente={0.3} luz={{ pos: [2.5, 6, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={ad} color="#7d8ea3" roughness={0.85} />
      </mesh>
      {/* base del celular */}
      <mesh castShadow receiveShadow position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.45, 0.5, 0.08, 32]} />
        <meshStandardMaterial color="#343a40" metalness={0.5} />
      </mesh>
      <group position={[0, 0.08, 0]}>
        <Celular alto={1.5} aviso={aviso} />
      </group>
      {/* escudo de luz (cápsula vertical) */}
      <mesh position={[0, 0.85, 0]} scale={[RX, 1.05, RX]}>
        <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2 + 0.6]} />
        <meshStandardMaterial
          color="#3bc9db"
          emissive="#22b8cf"
          emissiveIntensity={0.6}
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
          userData={SIN_CONTORNO}
        />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[RX - 0.04, RX + 0.02, 48]} />
        <meshStandardMaterial color="#66d9e8" emissive="#3bc9db" emissiveIntensity={1.4} userData={SIN_CONTORNO} />
      </mesh>
      {ANGULOS.slice(0, robots).map((g, i) => {
        const a = (g * Math.PI) / 180;
        const { r, golpe, inclina } = ataque(s, i * 0.37);
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        const rot = mirarA([x, z], [0, 0]);
        return (
          <group key={g}>
            <group position={[x, Math.abs(Math.sin(s * 9 + i)) * 0.02, z]} rotation={[0, rot, 0]}>
              <group rotation={[-inclina, 0, 0]}>
                <group scale={1.3}>
                  <Robot color={COLORES_ROBOT[i % COLORES_ROBOT.length]} />
                </group>
              </group>
            </group>
            {golpe > 0 ? (
              <mesh
                position={[Math.sin(a) * (RX + 0.02), 0.5, Math.cos(a) * (RX + 0.02)]}
                rotation={[0, rot, 0]}
                scale={0.15 + (1 - golpe) * 0.35}
              >
                <ringGeometry args={[0.7, 1, 24]} />
                <meshStandardMaterial
                  color="#ffffff"
                  emissive="#99e9f2"
                  emissiveIntensity={2}
                  transparent
                  opacity={golpe}
                  side={THREE.DoubleSide}
                  userData={SIN_CONTORNO}
                />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </Lienzo>
  );
};

/* ---------------- 1 · Gancho ---------------- */

const CAM_INICIO: Camara = { pos: [0, 3.3, 4.6], mira: [0, 0.75, 0], fov: 48 };

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.3, 2.9, 4.0], mira: [0, 0.8, 0], fov: 48 }]], s);
  return (
    <>
      <Escudo s={s + 0.5} cam={cam} />
      <Velo alto={560} />
      <Centro top={130}>
        <Grande size={190} color={C.yellow}>
          99.9 %
        </Grande>
        <Sub size={48} color={C.ink}>
          de los robos automáticos, frenados
        </Sub>
      </Centro>
      <Centro top={1640}>
        <Pop en={0.8}>
          <Etiqueta fondo="#69db7c" size={60}>
            📱 6 números
          </Etiqueta>
        </Pop>
      </Centro>
      {Array.from({ length: 3 }, (_, i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((1.1 + i * 1.2) * 30)} volume={0.2} />
      ))}
      <Sfx src="pop.wav" at={24} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía: la puerta con dos cerraduras ---------------- */

const Cerebro: React.FC = () => (
  <group scale={0.055}>
    {[
      [-0.5, 0.25, 0, 0.7],
      [0.45, 0.3, 0, 0.72],
      [-0.55, -0.3, 0, 0.6],
      [0.5, -0.28, 0, 0.62],
      [0, 0.45, 0.1, 0.6],
      [0, -0.1, 0.15, 0.65],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} castShadow position={[x, y, z]}>
        <sphereGeometry args={[r, 14, 12]} />
        <meshStandardMaterial color="#f06595" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

/** Cerradura: placa de latón; `tipo` cerebro (lo que sabes) o celular (lo que tienes). `estado`: 1 verde, −1 roja. */
const Cerradura: React.FC<{ tipo: "cerebro" | "celular"; brillo: number; estado?: number }> = ({
  tipo,
  brillo,
  estado = 0,
}) => {
  const luz = estado > 0 ? "#40c057" : estado < 0 ? "#fa5252" : "#868e96";
  return (
    <group>
      <Caja a={[0.18, 0.26, 0.025]} c="#c9a227" m={0.8} e={brillo * 0.6} />
      <group position={[0, 0.06, 0.03]}>
        {tipo === "cerebro" ? (
          <Cerebro />
        ) : (
          <group>
            <Caja a={[0.06, 0.1, 0.012]} c="#111" />
            <Caja a={[0.05, 0.08, 0.004]} p={[0, 0, 0.008]} c="#51cf66" e={0.8} />
          </group>
        )}
      </group>
      {tipo === "cerebro" ? (
        <group position={[0, -0.06, 0.016]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.01, 14]} />
            <meshStandardMaterial color={TINTA} />
          </mesh>
          <Caja a={[0.012, 0.03, 0.01]} p={[0, -0.02, 0]} c={TINTA} />
        </group>
      ) : (
        Array.from({ length: 6 }, (_, i) => (
          <Caja key={i} a={[0.03, 0.022, 0.012]} p={[-0.035 + (i % 3) * 0.035, -0.05 - Math.floor(i / 3) * 0.03, 0.016]} c="#212529" />
        ))
      )}
      {/* foquito de estado */}
      <mesh position={[0.065, 0.105, 0.016]}>
        <sphereGeometry args={[0.014, 10, 8]} />
        <meshStandardMaterial color={luz} emissive={luz} emissiveIntensity={estado ? 2 : 0.2} />
      </mesh>
    </group>
  );
};

const ALTO_CEREBRO = 1.32;
const ALTO_CELULAR = 0.74;

/** Puerta con marco, tableros, bisagras, manija y las dos cerraduras. Mira a +Z. `tiembla` en radianes. */
export const PuertaDoble: React.FC<{
  color?: string;
  tablero?: string;
  cerraduras?: boolean;
  tiembla?: number;
  brilloA?: number;
  brilloB?: number;
  estadoA?: number;
  estadoB?: number;
}> = ({
  color = "#a23b1e",
  tablero = "#bf4b28",
  cerraduras = true,
  tiembla = 0,
  brilloA = 0,
  brilloB = 0,
  estadoA = 0,
  estadoB = 0,
}) => (
  <group>
    {/* marco */}
    {[-0.56, 0.56].map((x) => (
      <Caja key={x} a={[0.12, 2.24, 0.2]} p={[x, 1.12, 0]} c="#e9ecef" />
    ))}
    <Caja a={[1.24, 0.14, 0.22]} p={[0, 2.27, 0]} c="#e9ecef" />
    <Caja a={[1.5, 0.1, 0.5]} p={[0, 0.05, 0.2]} c="#868e96" />
    {/* hoja (bisagra a la izquierda) */}
    <group position={[-0.5, 0.1, 0]} rotation={[0, -tiembla, 0]}>
      <Caja a={[1.0, 2.1, 0.07]} p={[0.5, 1.05, 0]} c={color} />
      {[
        [0.27, 1.55],
        [0.73, 1.55],
        [0.27, 0.55],
        [0.73, 0.55],
      ].map(([x, y], i) => (
        <Caja key={i} a={[0.34, 0.78, 0.02]} p={[x, y, 0.04]} c={tablero} />
      ))}
      {[0.35, 1.05, 1.75].map((y) => (
        <Caja key={y} a={[0.04, 0.14, 0.08]} p={[0.01, y, 0.0]} c="#212529" m={0.6} />
      ))}
      {/* manija */}
      <Caja a={[0.06, 0.12, 0.03]} p={[0.88, 0.95, 0.05]} c="#c9a227" m={0.8} />
      <Caja a={[0.14, 0.025, 0.025]} p={[0.83, 0.95, 0.08]} c="#c9a227" m={0.8} />
      {cerraduras ? (
        <>
          <group position={[0.86, ALTO_CEREBRO - 0.1, 0.05]}>
            <Cerradura tipo="cerebro" brillo={brilloA} estado={estadoA} />
          </group>
          <group position={[0.86, ALTO_CELULAR - 0.1, 0.05]}>
            <Cerradura tipo="celular" brillo={brilloB} estado={estadoB} />
          </group>
        </>
      ) : null}
    </group>
  </group>
);

const LADRON: Aspecto = {
  piel: "#d9a27a",
  torso: "#212529",
  brazos: "#212529",
  pantalon: "#343a40",
  zapatos: "#111",
  cabello: "#111",
  peinado: "corto",
};
const POS_LADRON: [number, number] = [0.86, 0.6];
/** Señala/alcanza con la mano IZQUIERDA (la que ve la cámara desde la izquierda). */
const ALCANZA_IZQ = {
  ...DE_PIE,
  cabeza: SENALA_FRENTE.cabeza,
  hombroI: [SENALA_FRENTE.hombroD[0], -SENALA_FRENTE.hombroD[1], -SENALA_FRENTE.hombroD[2]] as [number, number, number],
  codoI: SENALA_FRENTE.codoD,
  munecaI: [SENALA_FRENTE.munecaD[0], -SENALA_FRENTE.munecaD[1], -SENALA_FRENTE.munecaD[2]] as [number, number, number],
  agarreI: 0.9,
};

const LlaveChica: React.FC = () => (
  <group rotation={[0, 0, -Math.PI / 2]} scale={0.6}>
    <mesh castShadow>
      <torusGeometry args={[0.05, 0.016, 10, 20]} />
      <meshStandardMaterial color="#f2b705" metalness={0.75} roughness={0.25} />
    </mesh>
    <mesh castShadow position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.012, 0.012, 0.18, 10]} />
      <meshStandardMaterial color="#f2b705" metalness={0.75} roughness={0.25} />
    </mesh>
    <Caja a={[0.02, 0.04, 0.015]} p={[0.19, -0.025, 0]} c="#f2b705" m={0.75} />
  </group>
);

export const Entrada: React.FC<{ cam: Camara; children: React.ReactNode }> = ({ cam, children }) => {
  const ladrillo = useLadrillo([6, 4]);
  const ad = useAdoquin([6, 6]);
  return (
    <Lienzo cam={cam} fondo="#1864ab" ambiente={0.3} luz={{ pos: [2.5, 5, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={ad} roughness={0.85} />
      </mesh>
      {/* muro con hueco para la puerta */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} receiveShadow castShadow position={[sx * 2.31, 1.75, -0.1]}>
          <boxGeometry args={[3.5, 3.5, 0.2]} />
          <meshStandardMaterial map={ladrillo} roughness={0.9} />
        </mesh>
      ))}
      <mesh receiveShadow castShadow position={[0, 2.97, -0.1]}>
        <boxGeometry args={[1.12, 1.06, 0.2]} />
        <meshStandardMaterial map={ladrillo} roughness={0.9} />
      </mesh>
      {/* lámpara junto a la puerta y número */}
      <group position={[-0.95, 2.0, 0.08]}>
        <Caja a={[0.14, 0.24, 0.14]} c="#212529" />
        <Caja a={[0.1, 0.16, 0.1]} p={[0, -0.02, 0.03]} c="#ffe066" e={1.2} />
      </group>
      <Caja a={[0.3, 0.2, 0.02]} p={[0.95, 1.95, 0.01]} c="#f8f9fa" />
      <Caja a={[0.04, 0.12, 0.01]} p={[0.95, 1.95, 0.025]} c="#212529" />
      {children}
    </Lienzo>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.4, 1.6, 4.6], mira: [0.1, 1.25, 0], fov: 42 }],
      [2.2, { pos: [0.35, 1.45, 3.3], mira: [0.25, 1.1, 0], fov: 42 }],
      [DUR.q2 + 0.1, { pos: [0.45, 1.15, 2.1], mira: [0.36, 1.0, 0], fov: 42 }],
    ],
    s,
  );
  const a = clamp01((s - 2.6) / 0.3);
  const b = clamp01((s - 4.0) / 0.3);
  return (
    <>
      <Entrada cam={cam}>
        <PuertaDoble brilloA={a * (s < 4.0 ? 1 : 0.3)} brilloB={b} />
      </Entrada>
      <Velo alto={420} />
      <Centro top={150}>
        <Etiqueta fondo="#ffffff" size={62}>
          🚪 2 cerraduras
        </Etiqueta>
      </Centro>
      <Velo alto={420} abajo />
      <Centro top={1600}>
        <div style={{ display: "flex", gap: 20 }}>
          <Pop en={2.6}>
            <Etiqueta fondo="#f783ac" size={50}>
              🧠 en tu cabeza
            </Etiqueta>
          </Pop>
          <Pop en={4.0}>
            <Etiqueta fondo="#69db7c" size={50}>
              📱 en tu bolsillo
            </Etiqueta>
          </Pop>
        </div>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(2.6 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(4.0 * 30)} volume={0.3} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [-0.55, 1.6, 3.7], mira: [0.55, 1.0, 0], fov: 42 }],
      [DUR.q3 + 0.1, { pos: [-0.45, 1.55, 3.4], mira: [0.55, 0.98, 0], fov: 42 }],
    ],
    s,
  );
  const abreA = s > 0.9 ? 1 : 0;
  const empuja = s > 1.4 && s < 2.2 ? Math.sin((s - 1.4) * 40) * 0.02 * (1 - (s - 1.4) / 0.8) : 0;
  return (
    <>
      <Entrada cam={cam}>
        <PuertaDoble tiembla={empuja} estadoA={abreA} estadoB={s > 1.4 ? -1 : 0} brilloB={s > 1.4 ? 0.8 : 0} />
        <Humanoide
          pose={{
            ...mezclaPose(DE_PIE, ALCANZA_IZQ, clamp01((s - 0.1) / 0.5)),
            pos: [POS_LADRON[0], 0.925, POS_LADRON[1]],
            rotY: mirarA(POS_LADRON, [0.5, 0.05]),
          }}
          aspecto={LADRON}
          enManoI={<LlaveChica />}
        />
      </Entrada>
      <Velo alto={420} />
      <Centro top={140}>
        <Pop en={0.9}>
          <Etiqueta fondo="#69db7c" size={58}>
            ✅ copió tu clave
          </Etiqueta>
        </Pop>
        <div style={{ height: 18 }} />
        <Pop en={1.5}>
          <Etiqueta fondo="#ff8787" size={58}>
            ❌ le falta tu celular
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="ding.wav" at={Math.round(0.9 * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(1.4 * 30)} volume={0.35} />
    </>
  );
};

/* ---------------- 3 · Concepto: clave + algo que tienes ---------------- */

const Laptop: React.FC = () => {
  const t = useTex(480, 300, (g) => {
    g.fillStyle = "#e9ecef";
    g.fillRect(0, 0, 480, 300);
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 0, 480, 40);
    g.fillStyle = "#212529";
    g.font = "bold 30px sans-serif";
    g.fillText("Iniciar sesión", 140, 90);
    g.fillStyle = "#fff";
    g.fillRect(90, 120, 300, 52);
    g.fillRect(90, 190, 300, 52);
    g.strokeStyle = "#adb5bd";
    g.lineWidth = 3;
    g.strokeRect(90, 120, 300, 52);
    g.strokeRect(90, 190, 300, 52);
    g.fillStyle = "#495057";
    g.font = "26px sans-serif";
    g.fillText("tu@correo.com", 105, 155);
    g.font = "bold 40px sans-serif";
    g.fillText("• • • • • • • •", 105, 228);
  });
  return (
    <group>
      <Caja a={[0.9, 0.035, 0.6]} p={[0, 0.0175, 0]} c="#adb5bd" m={0.6} />
      {Array.from({ length: 36 }, (_, i) => (
        <Caja key={i} a={[0.06, 0.008, 0.05]} p={[-0.36 + (i % 12) * 0.065, 0.039, -0.2 + Math.floor(i / 12) * 0.065]} c="#343a40" />
      ))}
      <Caja a={[0.26, 0.004, 0.14]} p={[0, 0.037, 0.18]} c="#868e96" />
      <group position={[0, 0.035, -0.29]} rotation={[-0.25, 0, 0]}>
        <Caja a={[0.9, 0.58, 0.025]} p={[0, 0.29, 0]} c="#868e96" m={0.6} />
        <mesh position={[0, 0.29, 0.0135]}>
          <planeGeometry args={[0.82, 0.51]} />
          <meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.5} userData={SIN_CONTORNO} />
        </mesh>
      </group>
    </group>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.12, 2.05, 2.85], mira: [0.12, 0.95, -0.1], fov: 42 }],
      [DUR.q4 + 0.1, { pos: [0.15, 1.95, 2.55], mira: [0.15, 0.95, -0.1], fov: 42 }],
    ],
    s,
  );
  const ad = useAdoquin([4, 4]);
  return (
    <>
      <Lienzo cam={cam} fondo="#0b7285" ambiente={0.3} luz={{ pos: [2, 5, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial map={ad} color="#c9a227" roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[0, 2, -1.5]}>
          <planeGeometry args={[10, 4]} />
          <meshStandardMaterial color="#0b7285" />
        </mesh>
        {/* mesa */}
        <Caja a={[1.8, 0.05, 0.9]} p={[0.2, 0.745, -0.1]} c="#6b3e1f" />
        {[-0.6, 1.0].map((x) =>
          [-0.45, 0.25].map((z) => <Caja key={`${x}${z}`} a={[0.06, 0.72, 0.06]} p={[x, 0.36, z]} c="#3d2412" />),
        )}
        <group position={[-0.22, 0.77, -0.15]}>
          <Laptop />
        </group>
        {/* celular en su soporte, pantalla hacia la cámara */}
        <group position={[0.5, 0.77, 0.05]} rotation={[0, -0.2, 0]}>
          <Caja a={[0.14, 0.02, 0.12]} p={[0, 0.01, 0]} c="#212529" />
          <group position={[0, 0.02, -0.02]} rotation={[-0.2, 0, 0]}>
            <Celular alto={0.36} />
          </group>
        </group>
      </Lienzo>
      <Velo alto={460} />
      <Centro top={140}>
        <Etiqueta fondo="#ffd43b" size={66}>
          🔐 verificación en 2 pasos
        </Etiqueta>
      </Centro>
      <Velo alto={460} abajo />
      <Centro top={1560}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Pop en={2.9}>
            <Etiqueta fondo="#ffffff" size={52}>
              🔑 clave
            </Etiqueta>
          </Pop>
          <Pop en={3.5}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.ink }}>+</span>
          </Pop>
          <Pop en={3.6}>
            <Etiqueta fondo="#69db7c" size={52}>
              📱 código
            </Etiqueta>
          </Pop>
        </div>
        <div style={{ height: 14 }} />
        <Pop en={5.0}>
          <Sub size={48} color={C.yellow}>
            lo que sabes + lo que tienes
          </Sub>
        </Pop>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(2.9 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(3.6 * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(5.0 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Microsoft y el código que no se comparte ---------------- */

const COLS = 50;
const FILAS = 20;
const PASA = 20 * 50 - 37; // el único ataque que pasa

const Barra: React.FC<{ s: number }> = ({ s }) => {
  const n = Math.round(interpolate(s, [1.2, 3.4], [0, COLS * FILAS], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div
      style={{
        background: "#0b1630f2",
        border: `6px solid ${TINTA}`,
        borderRadius: 28,
        boxShadow: `10px 10px 0 ${TINTA}`,
        padding: "16px 22px 18px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.ink }}>1,000 ataques automáticos</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 16px)`, gap: 2, marginTop: 10 }}>
        {Array.from({ length: COLS * FILAS }, (_, i) => {
          const hecho = i < n;
          const pasa = i === PASA;
          return (
            <div
              key={i}
              style={{
                width: 16,
                height: 16,
                borderRadius: 3,
                background: !hecho ? "#343a40" : pasa ? "#51cf66" : "#e03131",
              }}
            />
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 30, marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 44 }}>
        <span style={{ color: "#ff8787" }}>■ 999 frenados</span>
        <span style={{ color: "#8ce99a" }}>■ 1 pasa</span>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 28, color: C.dim, marginTop: 6 }}>Microsoft · 2019</div>
    </div>
  );
};

const CORTE_CODIGO = 5.7;

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const aviso = s >= CORTE_CODIGO;
  const cam = camaraEn(
    [
      [0, { pos: [0.6, 3.4, 4.9], mira: [0, 0.6, 0], fov: 44 }],
      [CORTE_CODIGO, { pos: [0.4, 3.0, 4.2], mira: [0, 0.7, 0], fov: 44 }],
      [CORTE_CODIGO + 0.6, { pos: [0, 1.3, 2.4], mira: [0, 0.83, 0], fov: 42 }],
      [DUR.q5 + 0.1, { pos: [0, 1.25, 2.2], mira: [0, 0.83, 0], fov: 42 }],
    ],
    s,
  );
  const tacha = clamp01((s - CORTE_CODIGO - 1.0) / 0.3);
  return (
    <>
      <Escudo s={s} cam={cam} aviso={aviso} />
      {!aviso ? (
        <>
          <Velo alto={720} abajo />
          <Centro top={1150}>
            <Barra s={s} />
          </Centro>
          <Centro top={150}>
            <Pop en={1.8}>
              <Grande size={150} color={C.yellow}>
                99.9 %
              </Grande>
            </Pop>
          </Centro>
        </>
      ) : (
        <>
          <Velo alto={460} />
          <Centro top={150}>
            <Etiqueta fondo="#ff8787" size={62}>
              🚫 nunca compartas el código
            </Etiqueta>
          </Centro>
          <div
            style={{
              position: "absolute",
              left: 120,
              right: 120,
              top: 1500,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div style={{ position: "relative" }}>
              <Etiqueta fondo="#ffffff" size={50}>
                💬 «Soy tu banco: dame el código»
              </Etiqueta>
              <div
                style={{
                  position: "absolute",
                  left: -10,
                  top: "48%",
                  height: 14,
                  width: `${tacha * 104}%`,
                  background: "#e03131",
                  borderRadius: 7,
                  rotate: "-3deg",
                }}
              />
            </div>
          </div>
        </>
      )}
      <Sfx src="whoosh.wav" at={Math.round(1.2 * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(3.4 * 30)} volume={0.3} />
      <Sfx src="whoosh.wav" at={Math.round(CORTE_CODIGO * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round((CORTE_CODIGO + 1.0) * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0, 1.8, 3.0], mira: [0, 0.83, 0], fov: 42 }], [DUR.q6 + 0.05, CAM_INICIO]], s);
  return (
    <>
      <Escudo s={s + 0.2} cam={cam} />
      <Velo alto={460} />
      <Centro top={170}>
        <Etiqueta fondo="#69db7c" size={74}>
          ✅ Actívala hoy
        </Etiqueta>
      </Centro>
      <Sfx src="pop.wav" at={6} volume={0.35} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho escudo 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía puerta 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía ladrón 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto laptop 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Microsoft 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "5 Cierre actívala 3D", voz: "q6", Comp: Final, aire: 2 },
];

export const TOTAL_CIBER6 = linea(S, ESCENAS).total;

export const DobleLlave: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#69db7c" />;
