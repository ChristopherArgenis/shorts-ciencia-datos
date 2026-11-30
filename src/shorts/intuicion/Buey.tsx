import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import {
  Centro,
  Corto,
  type EscenaCorta,
  Grande,
  linea,
  Sub,
  usePop,
} from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, poseEn } from "../../kit/three/Humanoide";
import { Multitud, Reflector } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { camaraEn, temblor } from "../../kit/three/Camara";
import { proyectil, resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_OBSERVADOR,
  ASPECTO_PACIENTE,
  ASPECTO_PRESENTADOR,
  LEE,
  SENALA_FRENTE,
} from "../../kit/three/poses";

// "800 extraños adivinaron el peso de un buey". Galton, "Vox Populi", Nature (7 mar 1907): feria de Plymouth
// (1906), ~800 tarjetas, 787 legibles; mediana 1,207 lb ≈ 547 kg; peso en canal 1,198 lb ≈ 543 kg (error 0.8 %).
// Wallis (2014) corrige la mediana a 1,208 lb. La dispersión de las tarjetas en pantalla es ilustrativa.

const S = "buey" as const;
const CIELO = "#bde0fe";
const REAL = 543;
const MEDIANA = 547;
const ROJO = "#fa5252";
const AZUL = "#339af0";

// ---- tarjetas ilustrativas: 61 valores alrededor de la mediana (de 400 a 700 kg) ----
const N = 61;
const VALORES = (() => {
  const r = azar(19);
  const v: number[] = [];
  while (v.length < N - 1) {
    const u = Math.max(1e-9, r());
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
    const x = Math.round(MEDIANA + z * 55);
    if (x > 405 && x < 695) v.push(x);
  }
  v.push(MEDIANA);
  // forzar que la de en medio sea exactamente 547
  v.sort((a, b) => a - b);
  v[Math.floor(N / 2)] = MEDIANA;
  // barajar para el orden "de llegada"
  const idx = v.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.map((i) => ({
    v: v[i],
    rango: i,
    z: r() * 1.4 - 0.7,
    rot: r() * 2 - 1,
  }));
})();
const MEDIO = Math.floor(N / 2);
const xKg = (kg: number) => ((kg - 550) / 150) * 1.9; // regla: 400..700 kg → x de -1.9 a 1.9

// ---- piezas ----

const texto = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Buey de piezas (mira hacia +x). */
const BueyModelo: React.FC = () => {
  const cafe = "#8b5a2b";
  const claro = "#d9b38c";
  return (
    <group>
      <mesh castShadow position={[0, 1.15, 0]} scale={[1.35, 0.56, 0.55]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={cafe} roughness={0.85} />
      </mesh>
      {/* joroba y pecho */}
      <mesh castShadow position={[0.6, 1.45, 0]} scale={[0.5, 0.35, 0.45]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={cafe} roughness={0.85} />
      </mesh>
      {/* cabeza */}
      <group position={[1.35, 1.35, 0]} rotation={[0, 0, -0.35]}>
        <mesh castShadow scale={[0.5, 0.38, 0.34]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={cafe} roughness={0.8} />
        </mesh>
        <mesh position={[0.38, -0.08, 0]} scale={[0.2, 0.18, 0.24]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={claro} roughness={0.7} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            {/* cuernos */}
            <mesh position={[0.0, 0.32, 0.3 * s]} rotation={[0.9 * s, 0, 0.4]}>
              <coneGeometry args={[0.07, 0.55, 12]} />
              <meshStandardMaterial color="#f8f1e5" roughness={0.4} />
            </mesh>
            {/* orejas */}
            <mesh
              position={[-0.12, 0.12, 0.3 * s]}
              rotation={[0.5 * s, 0, 0]}
              scale={[0.1, 0.05, 0.16]}
            >
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color={cafe} />
            </mesh>
            {/* ojos */}
            <mesh position={[0.25, 0.08, 0.2 * s]}>
              <sphereGeometry args={[0.04, 10, 8]} />
              <meshStandardMaterial color="#111" />
            </mesh>
          </group>
        ))}
      </group>
      {/* patas */}
      {[
        [0.75, 0.3],
        [0.75, -0.3],
        [-0.75, 0.3],
        [-0.75, -0.3],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh castShadow position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.11, 0.09, 0.84, 12]} />
            <meshStandardMaterial color={cafe} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.1, 12]} />
            <meshStandardMaterial color="#2b2118" />
          </mesh>
        </group>
      ))}
      {/* cola */}
      <mesh position={[-1.25, 1.0, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.025, 0.02, 0.8, 8]} />
        <meshStandardMaterial color={cafe} />
      </mesh>
      <mesh position={[-1.35, 0.6, 0]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color="#2b2118" />
      </mesh>
    </group>
  );
};

/** Carátula de la báscula: 400–700 kg; la aguja apunta a `kg`. */
const Bascula: React.FC<{ kg: number }> = ({ kg }) => {
  const tex = useMemo(
    () =>
      texto(512, 512, (g) => {
        g.fillStyle = "#fffdf5";
        g.beginPath();
        g.arc(256, 256, 250, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#343a40";
        g.lineWidth = 12;
        g.stroke();
        g.fillStyle = "#212529";
        g.textAlign = "center";
        g.textBaseline = "middle";
        for (let k = 400; k <= 700; k += 10) {
          const a = -Math.PI * 1.25 + ((k - 400) / 300) * Math.PI * 1.5;
          const largo = k % 50 === 0 ? 40 : 18;
          g.lineWidth = k % 50 === 0 ? 7 : 3;
          g.beginPath();
          g.moveTo(256 + Math.cos(a) * 220, 256 + Math.sin(a) * 220);
          g.lineTo(
            256 + Math.cos(a) * (220 - largo),
            256 + Math.sin(a) * (220 - largo),
          );
          g.stroke();
          if (k % 100 === 0) {
            g.font = "bold 46px sans-serif";
            g.fillText(
              String(k),
              256 + Math.cos(a) * 150,
              256 + Math.sin(a) * 150,
            );
          }
        }
        g.font = "bold 40px sans-serif";
        g.fillText("kg", 256, 360);
      }),
    [],
  );
  const a = -Math.PI * 1.25 + ((kg - 400) / 300) * Math.PI * 1.5;
  return (
    <group>
      <mesh castShadow position={[0, 1.1, 0]}>
        <boxGeometry args={[0.18, 2.2, 0.18]} />
        <meshStandardMaterial color="#c92a2a" roughness={0.5} />
      </mesh>
      <group position={[0, 2.5, 0.12]}>
        <mesh>
          <cylinderGeometry args={[0.62, 0.62, 0.12, 48]} />
          <meshStandardMaterial
            color="#c92a2a"
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 0, 0.065]} rotation={[0, 0, 0]}>
          <circleGeometry args={[0.55, 48]} />
          <meshStandardMaterial map={tex} roughness={0.5} />
        </mesh>
        {/* aguja (el canvas tiene y hacia abajo: invertimos el ángulo) */}
        <group position={[0, 0, 0.08]} rotation={[0, 0, -a]}>
          <mesh position={[0.22, 0, 0]}>
            <boxGeometry args={[0.44, 0.03, 0.01]} />
            <meshStandardMaterial color="#212529" />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.09]}>
          <circleGeometry args={[0.04, 16]} />
          <meshStandardMaterial color="#212529" />
        </mesh>
      </group>
    </group>
  );
};

/** Tarjeta con número (o de color, sin número). */
const Tarjeta: React.FC<{
  num?: number;
  color?: string;
  pos: [number, number, number];
  rot?: [number, number, number];
  tam?: number;
}> = ({ num, color = "#ffffff", pos, rot = [0, 0, 0], tam = 1 }) => {
  const tex = useMemo(
    () =>
      num === undefined
        ? null
        : texto(256, 160, (g) => {
            g.fillStyle = "#fffdf5";
            g.fillRect(0, 0, 256, 160);
            g.strokeStyle = "#868e96";
            g.lineWidth = 8;
            g.strokeRect(4, 4, 248, 152);
            g.fillStyle = "#212529";
            g.font = "bold 92px sans-serif";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(String(num), 128, 86);
          }),
    [num],
  );
  return (
    <mesh position={pos} rotation={rot} scale={tam} castShadow>
      <planeGeometry args={[0.32, 0.2]} />
      <meshStandardMaterial
        color={tex ? "#ffffff" : color}
        map={tex}
        side={THREE.DoubleSide}
        roughness={0.6}
      />
    </mesh>
  );
};

/** Regla gigante en el piso: 400 a 700 kg. */
const Regla: React.FC = () => {
  const tex = useMemo(
    () =>
      texto(1024, 128, (g) => {
        g.fillStyle = "#fff3bf";
        g.fillRect(0, 0, 1024, 128);
        g.fillStyle = "#212529";
        g.textAlign = "center";
        for (let k = 400; k <= 700; k += 10) {
          const x = 12 + ((k - 400) / 300) * 1000;
          const grande = k % 50 === 0;
          g.fillRect(x - (grande ? 3 : 1), 0, grande ? 6 : 2, grande ? 44 : 22);
          if (grande) {
            g.font = "bold 40px sans-serif";
            g.fillText(String(k), x, 96);
          }
        }
      }),
    [],
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xKg(550), 0.01, 1.3]}>
      <planeGeometry args={[3.8 * (1024 / 1000), 0.6]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  );
};

/** Gato sencillo, sentado (mira a +z). */
const Gato: React.FC = () => {
  const c = "#f08c00";
  return (
    <group>
      <mesh castShadow position={[0, 0.17, 0]} scale={[0.17, 0.2, 0.22]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.42, 0.06]}>
        <sphereGeometry args={[0.12, 20, 16]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0.07 * s, 0.53, 0.06]} rotation={[0, 0, -0.3 * s]}>
            <coneGeometry args={[0.04, 0.09, 4]} />
            <meshStandardMaterial color={c} />
          </mesh>
          <mesh position={[0.045 * s, 0.44, 0.17]}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.2, -0.22]} rotation={[0.9, 0, 0]}>
        <torusGeometry args={[0.12, 0.025, 8, 16, Math.PI]} />
        <meshStandardMaterial color={c} />
      </mesh>
    </group>
  );
};

/** Balanza de dos platos: gato contra una pesa de 4 kg (en equilibrio). */
const Balanza: React.FC<{ k: number }> = ({ k }) => {
  const inclina = (1 - k) * 0.25 * Math.cos(k * 12);
  return (
    <group>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.2, 12]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.35, 0.4, 0.05, 32]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} />
      </mesh>
      <group position={[0, 1.2, 0]} rotation={[0, 0, inclina]}>
        <mesh>
          <boxGeometry args={[1.8, 0.05, 0.05]} />
          <meshStandardMaterial
            color="#adb5bd"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
        {[-1, 1].map((s) => (
          <group
            key={s}
            position={[0.85 * s, 0, 0]}
            rotation={[0, 0, -inclina]}
          >
            <mesh position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
              <meshStandardMaterial color="#495057" />
            </mesh>
            <mesh position={[0, -0.5, 0]}>
              <cylinderGeometry args={[0.32, 0.26, 0.04, 32]} />
              <meshStandardMaterial
                color="#ced4da"
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
            <group position={[0, -0.48, 0]}>
              {s < 0 ? (
                <Gato />
              ) : (
                <group>
                  <mesh castShadow position={[0, 0.13, 0]}>
                    <cylinderGeometry args={[0.12, 0.17, 0.26, 24]} />
                    <meshStandardMaterial
                      color="#343a40"
                      metalness={0.6}
                      roughness={0.4}
                    />
                  </mesh>
                  <mesh position={[0, 0.3, 0]}>
                    <torusGeometry args={[0.06, 0.02, 8, 16]} />
                    <meshStandardMaterial color="#343a40" metalness={0.6} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
};

const POS_GENTE: [number, number][] = [
  [-0.5, 2.6],
  [0.25, 3.0],
  [1.0, 2.7],
  [1.75, 3.1],
];
const ASPECTOS = [
  ASPECTO_CONCURSANTE,
  ASPECTO_OBSERVADOR,
  ASPECTO_PACIENTE,
  ASPECTO_PRESENTADOR,
];

/** La feria: pasto, carpas, cerca, el buey en la báscula y la gente con tarjetas. */
const Feria: React.FC<{
  cam: Camara;
  kg?: number;
  gente?: boolean;
  poseGente?: (i: number) => ReturnType<typeof poseEn>;
  buey?: boolean;
  children?: React.ReactNode;
}> = ({ cam, kg = 400, gente = true, poseGente, buey = true, children }) => (
  <Lienzo
    cam={cam}
    fondo={CIELO}
    ambiente={0.7}
    luz={{ pos: [4, 8, 5], intensidad: 2.6 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#74b816" roughness={0.95} />
    </mesh>
    {/* carpas a rayas al fondo */}
    {[-4, -1.5, 1.5, 4].map((x, i) => (
      <group key={i} position={[x, 0, -5.5]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[1, 1, 1.6, 12]} />
          <meshStandardMaterial color={i % 2 ? "#ffffff" : "#e03131"} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <coneGeometry args={[1.25, 1.1, 12]} />
          <meshStandardMaterial color={i % 2 ? "#e03131" : "#ffffff"} />
        </mesh>
      </group>
    ))}
    <group position={[0, 0, -7.5]}>
      <Multitud filas={2} columnas={26} sep={0.6} semilla={8} />
    </group>
    {/* cerca */}
    {Array.from({ length: 11 }).map((_, i) => (
      <mesh key={i} position={[-5 + i, 0.4, -3.2]}>
        <boxGeometry args={[0.08, 0.8, 0.08]} />
        <meshStandardMaterial color="#9c6644" />
      </mesh>
    ))}
    <mesh position={[0, 0.6, -3.2]}>
      <boxGeometry args={[10, 0.06, 0.05]} />
      <meshStandardMaterial color="#9c6644" />
    </mesh>
    {buey ? (
      <group position={[0.6, 0, -0.9]}>
        <mesh receiveShadow position={[0, 0.08, 0]}>
          <boxGeometry args={[3.2, 0.16, 1.6]} />
          <meshStandardMaterial
            color="#adb5bd"
            metalness={0.4}
            roughness={0.5}
          />
        </mesh>
        <group position={[0, 0.16, 0]} rotation={[0, 0.25, 0]}>
          <BueyModelo />
        </group>
        <group position={[2.0, 0, -0.4]}>
          <Bascula kg={kg} />
        </group>
      </group>
    ) : null}
    {gente
      ? POS_GENTE.map(([x, z], i) => (
          <Humanoide
            key={i}
            pose={{
              ...(poseGente ? poseGente(i) : LEE),
              pos: [x, 0.925, z],
              rotY: Math.PI - 0.15,
            }}
            aspecto={ASPECTOS[i]}
            enManoD={
              <Tarjeta pos={[0, 0, 0.05]} rot={[-0.4, 0, 0]} tam={0.6} />
            }
          />
        ))
      : null}
    {children}
  </Lienzo>
);

const Velo: React.FC<{ alto?: number }> = ({ alto = 700 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: "linear-gradient(#0b1630e6 0%, #0b1630aa 55%, transparent)",
    }}
  />
);

const Insignia: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
}> = ({ children, color = C.yellow, size = 70 }) => (
  <div
    style={{
      background: color,
      color: "#0b1630",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      borderRadius: 26,
      padding: "6px 34px",
    }}
  >
    {children}
  </div>
);

const CAM_FERIA: Camara = {
  pos: [0.4, 2.7, 8.4],
  mira: [1.0, 1.4, -0.6],
  fov: 50,
};

// 1 y 7 · El buey en la báscula; "¿Cuánto crees que pesa?"
const Portada: React.FC<{ error?: boolean }> = ({ error = true }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_FERIA],
      [6, { pos: [0.6, 2.6, 7.6], mira: [1.0, 1.4, -0.7], fov: 49 }],
    ],
    s,
  );
  const ver = error && s >= 3.4;
  const p = usePop(Math.round(3.4 * 30), 9);
  return (
    <>
      <Feria cam={cam} kg={400 + 143 * Math.min(1, s / 1.2)} />
      <Velo />
      <Centro top={250}>
        <Grande mono={false} size={88} color={C.ink}>
          ¿Cuánto crees
        </Grande>
        <Grande mono={false} size={88} color={C.ink}>
          que pesa? 🤔
        </Grande>
        <div
          style={{
            marginTop: 14,
            opacity: ver ? 1 : 0,
            scale: interpolate(p, [0, 1], [1.6, 1]),
          }}
        >
          <Insignia>800 personas · error: 4 kg</Insignia>
        </div>
      </Centro>
      {error ? (
        <Sfx src="ding.wav" at={Math.round(3.4 * 30)} volume={0.35} />
      ) : null}
    </>
  );
};

const Gancho = () => <Portada />;

// 2 · Cada quien anotó un número: las tarjetas vuelan a la urna.
const URNA: [number, number, number] = [0.6, 0, 1.6];
const Anotan = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, { pos: [-1.6, 2.2, 6.6], mira: [0.6, 1.1, 2.0], fov: 48 }],
      [3.8, { pos: [-0.8, 2.3, 6.0], mira: [0.6, 1.0, 1.8], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Feria
        cam={cam}
        kg={543}
        poseGente={(i) =>
          poseEn(
            [
              [0, LEE],
              [0.3, SENALA_FRENTE],
            ],
            Math.max(0, s - 0.4 - i * 0.35),
          )
        }
      >
        {/* urna */}
        <group position={URNA}>
          <mesh castShadow position={[0, 0.45, 0]}>
            <boxGeometry args={[0.7, 0.9, 0.7]} />
            <meshPhysicalMaterial
              color="#d0ebff"
              transparent
              opacity={0.45}
              roughness={0.05}
            />
          </mesh>
          <mesh position={[0, 0.91, 0]}>
            <boxGeometry args={[0.72, 0.03, 0.72]} />
            <meshStandardMaterial color="#1c7ed6" />
          </mesh>
          {/* tarjetas acumuladas */}
          {Array.from({ length: Math.min(14, Math.floor(s * 4)) }).map(
            (_, i) => (
              <Tarjeta
                key={i}
                pos={[
                  (i % 3) * 0.15 - 0.15,
                  0.06 + i * 0.03,
                  ((i * 7) % 3) * 0.12 - 0.12,
                ]}
                rot={[-Math.PI / 2, 0, i]}
                tam={0.7}
              />
            ),
          )}
        </group>
        {POS_GENTE.map(([x, z], i) => {
          const t = s - 0.6 - i * 0.35;
          if (t < 0 || t > 0.9) return null;
          // de la mano a la urna con tiro parabólico
          const dx = URNA[0] - x;
          const dz = URNA[2] - z;
          const d = Math.hypot(dx, dz);
          const [h, y] = proyectil(t, d / 0.75 / Math.cos(0.9), 0.9, 1.3);
          const k = Math.min(1, h / d);
          return (
            <Tarjeta
              key={i}
              num={VALORES[i * 7].v}
              pos={[x + dx * k, Math.max(0.95, y), z + dz * k]}
              rot={[0, t * 9, 0]}
              tam={0.9}
            />
          );
        })}
      </Feria>
      <Velo alto={780} />
      <Centro top={250}>
        <Insignia color="#fff3bf" size={60}>
          Inglaterra · 1906
        </Insignia>
        <Sub size={48} color={C.ink}>
          cada quien anotó su número
        </Sub>
      </Centro>
      {[0, 1, 2, 3].map((i) => (
        <Sfx
          key={i}
          src="whoosh.wav"
          at={Math.round((0.6 + i * 0.35) * 30)}
          volume={0.2}
        />
      ))}
    </>
  );
};

// 3 · Casi nadie atinó: las tarjetas caen sobre la regla (rojas de más, azules de menos).
const CAM_REGLA: Camara = { pos: [0, 4.4, 5.6], mira: [0, 0, 1.2], fov: 46 };
const posRegla = (i: number): [number, number, number] => [
  xKg(VALORES[i].v),
  0.03,
  1.3 + VALORES[i].z * 0.9,
];
const Regla3 = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  return (
    <>
      <Feria cam={CAM_REGLA} kg={543} gente={false} buey={false}>
        <Regla />
        {/* línea dorada: peso real */}
        <mesh position={[xKg(REAL), 0.03, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 2.4]} />
          <meshBasicMaterial color="#f59f00" />
        </mesh>
        {VALORES.map((c, i) => {
          const t = s - i * 0.035;
          if (t < 0) return null;
          const [x, , z] = posRegla(i);
          const y = Math.max(0.03, 2.5 - 4.9 * t * t);
          return (
            <Tarjeta
              key={i}
              color={c.v > REAL ? ROJO : AZUL}
              pos={[x, y, z]}
              rot={[-Math.PI / 2, 0, c.rot]}
              tam={0.5}
            />
          );
        })}
      </Feria>
      <Velo alto={780} />
      <Centro top={250}>
        <Grande mono={false} size={84} color={C.ink}>
          casi nadie atinó
        </Grande>
        <div
          style={{
            display: "flex",
            gap: 24,
            marginTop: 10,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 46,
          }}
        >
          <span style={{ color: "#74c0fc" }}>■ de menos</span>
          <span style={{ color: "#ff8787" }}>■ de más</span>
        </div>
        <div
          style={{ fontFamily: MONO, fontSize: 28, color: C.dim, marginTop: 6 }}
        >
          reparto ilustrativo
        </div>
      </Centro>
    </>
  );
};

// 4 · Galton las ordena y toma la de en medio: 547 kg.
const posOrden = (rango: number): [number, number, number] => [
  (rango - MEDIO) * 0.06,
  0.55,
  0.9,
];
const Mediana = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = Math.min(1, Math.max(0, (s - 0.2) / 1.6));
  const kk = k * k * (3 - 2 * k);
  const sube = resorte(s - 2.0);
  const cam = camaraEn(
    [
      [0, CAM_REGLA],
      [1.8, { pos: [0, 1.7, 5.8], mira: [0, 0.75, 0.9], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Feria cam={cam} kg={543} gente={false} buey={false}>
        <Regla />
        {s > 2.0 ? (
          <Reflector pos={[0, 5, 3]} objetivo={[0, 1.2, 0.9]} intensidad={60} />
        ) : null}
        {VALORES.map((c, i) => {
          const a = posRegla(i);
          const b = posOrden(c.rango);
          const medio = c.rango === MEDIO;
          const pos: [number, number, number] = [
            a[0] + (b[0] - a[0]) * kk,
            a[1] + (b[1] - a[1]) * kk + (medio ? sube * 0.45 : 0),
            a[2] + (b[2] - a[2]) * kk + (medio ? sube * 0.3 : 0),
          ];
          const rot: [number, number, number] = [
            (-Math.PI / 2) * (1 - kk),
            0,
            c.rot * (1 - kk),
          ];
          return medio ? (
            <Tarjeta
              key={i}
              num={MEDIANA}
              pos={pos}
              rot={rot}
              tam={0.75 + sube * 1.3}
            />
          ) : (
            <Tarjeta
              key={i}
              color={c.v > REAL ? ROJO : AZUL}
              pos={pos}
              rot={rot}
              tam={0.75 - kk * 0.3}
            />
          );
        })}
      </Feria>
      <Velo alto={780} />
      <Centro top={250}>
        <Sub size={50} color={C.ink}>
          ordenadas de menor a mayor
        </Sub>
        <div style={{ opacity: s >= 2.1 ? 1 : 0 }}>
          <Grande size={150} color={C.yellow}>
            547 kg
          </Grande>
          <Sub size={44} color={C.dim}>
            la de en medio
          </Sub>
        </div>
      </Centro>
      <Sfx src="boom.wav" at={62} volume={0.3} />
    </>
  );
};

// 5 · El buey pesó 543: 4 kg de error… lo que pesa un gato.
const Gato5 = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const mitad = 2.1;
  const kg = 400 + 143 * Math.min(1.04, resorte(s - 0.15, 1.2, 2.2));
  if (s < mitad) {
    return (
      <>
        <Feria
          cam={temblor(
            { pos: [2.4, 2.5, 2.6], mira: [2.6, 2.4, -1.2], fov: 42 },
            s,
            0,
          )}
          kg={kg}
          gente={false}
        />
        <Velo alto={760} />
        <Centro top={250}>
          <Grande size={120} color={C.ink}>
            {Math.round(kg)} kg
          </Grande>
          <Sub size={46} color={C.dim}>
            peso real (en canal)
          </Sub>
        </Centro>
        <Sfx src="tick.wav" at={30} volume={0.4} />
      </>
    );
  }
  const k = Math.min(1, (s - mitad) / 1.4);
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 1.15, 4.9], mira: [0, 0.95, 0], fov: 46 }}
        fondo="#fff3bf"
        ambiente={0.8}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#e9c46a" roughness={0.9} />
        </mesh>
        <Balanza k={k} />
      </Lienzo>
      <Centro top={260}>
        <Grande size={96} color="#0b1630">
          547 − 543 = 4 kg
        </Grande>
        <div style={{ marginTop: 16 }}>
          <Insignia color="#ffa94d" size={64}>
            🐱 = 4 kg
          </Insignia>
        </div>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(mitad * 30)} volume={0.35} />
    </>
  );
};

// 6 · Los errores se cancelan… si nadie copia.
const Cancelan = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = Math.min(1, Math.max(0, (s - 0.2) / 1.6));
  const kk = k * k * (3 - 2 * k);
  return (
    <>
      <Feria
        cam={{ pos: [0, 4.0, 5.4], mira: [0, 0.2, 1.1], fov: 46 }}
        kg={543}
        gente={false}
        buey={false}
      >
        <Regla />
        <mesh position={[xKg(REAL), 0.03, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 2.4]} />
          <meshBasicMaterial color="#f59f00" />
        </mesh>
        {VALORES.map((c, i) => {
          const a = posRegla(i);
          const x = a[0] + (xKg(MEDIANA) - a[0]) * kk;
          if (kk > 0.97) return null;
          return (
            <Tarjeta
              key={i}
              color={c.v > REAL ? ROJO : AZUL}
              pos={[x, 0.03 + kk * 0.4, a[2] * (1 - kk) + 1.3 * kk]}
              rot={[-Math.PI / 2, 0, c.rot]}
              tam={0.75 * (1 - kk * 0.6)}
            />
          );
        })}
        {kk > 0.9 ? (
          <Tarjeta num={MEDIANA} pos={[xKg(MEDIANA), 0.6, 1.3]} tam={2} />
        ) : null}
      </Feria>
      <Velo alto={640} />
      <Centro top={240}>
        <Grande mono={false} size={76} color={C.ink}>
          los errores se cancelan
        </Grande>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            marginTop: 14,
            opacity: s >= 1.6 ? 1 : 0,
          }}
        >
          <Insignia color="#b2f2bb" size={50}>
            ✅ cada quien piensa solo
          </Insignia>
          <Insignia color="#ffc9c9" size={50}>
            ❌ copiar al de al lado
          </Insignia>
        </div>
      </Centro>
    </>
  );
};

const Final = () => <Portada error={false} />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "Buey en la báscula 3D", voz: "b1", Comp: Gancho, aire: 5 },
  { nombre: "Tarjetas a la urna 3D", voz: "b2", Comp: Anotan, aire: 5 },
  { nombre: "Regla 3D", voz: "b3", Comp: Regla3, aire: 6 },
  { nombre: "La de en medio 3D", voz: "b4", Comp: Mediana, aire: 8 },
  { nombre: "543 y el gato 3D", voz: "b5", Comp: Gato5, aire: 8 },
  { nombre: "Se cancelan 3D", voz: "b6", Comp: Cancelan, aire: 8 },
  { nombre: "Final", voz: "b7", Comp: Final, aire: 4 },
];

export const TOTAL_BUEY = linea(S, ESCENAS).total;

export const Buey: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={C.yellow} />
);

/** El buey en la báscula marcando 543, para la miniatura. */
export const BueyMini: React.FC = () => (
  <Feria
    cam={{ pos: [0.2, 2.4, 6.0], mira: [0.6, 1.4, -0.8], fov: 48 }}
    kg={543}
  />
);
