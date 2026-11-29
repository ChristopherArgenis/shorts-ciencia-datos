import React, { useMemo } from "react";
import * as THREE from "three";

// "Carbo": mascota de carbono (recreación del personaje del encargo) hecha con piezas de Three.js.
// Cabeza negra de paneles hexagonales, goggles amarillos, bata de laboratorio con gafete "C · Carbono · 12.01",
// playera negra con "C" blanca, guantes blancos de caricatura y tenis blancos con suela amarilla.
// Mira hacia +z. Altura total ≈ 2.1 (los pies en y = 0).

export type PoseCarbo = {
  /** Brazo derecho del personaje (lado +x de la pantalla): hombro [adelante, afuera] y codo (rad). */
  brazoD: [number, number, number];
  brazoI: [number, number, number];
  /** Apertura de la boca 0..1 (sincronía con la voz). */
  boca: number;
  /** Párpados 0 (abiertos) .. 1 (cerrados). */
  parpado: number;
  /** Hacia dónde miran los ojos [-1..1, -1..1]. */
  mirada: [number, number];
  /** Inclinación de la cabeza [x, y, z] (rad). */
  cabeza: [number, number, number];
  /** Rebote del cuerpo (m). */
  salto: number;
  /** Lápiz en la mano derecha. */
  lapiz: boolean;
};

export const POSE_CARBO: PoseCarbo = {
  brazoD: [0.3, 1.05, 1.5],
  brazoI: [0, 0.75, -1.75],
  boca: 0.75,
  parpado: 0.25,
  mirada: [0.25, 0.05],
  cabeza: [0, 0.12, -0.06],
  salto: 0,
  lapiz: true,
};

const NEGRO = "#1d1e24";
const BLANCO = "#f4f6f8";
const AMARILLO = "#f7b500";

const lienzo = (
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
  t.anisotropy = 4;
  return t;
};

/** Paneles hexagonales (como el grafeno) para la cabeza. */
const useHex = () =>
  useMemo(
    () =>
      lienzo(1024, 512, (g) => {
        g.fillStyle = "#26272e";
        g.fillRect(0, 0, 1024, 512);
        const r = 30;
        const w = Math.sqrt(3) * r;
        g.strokeStyle = "#0b0b0e";
        g.lineWidth = 6;
        for (let fila = -1; fila < 512 / (1.5 * r) + 1; fila++) {
          for (let col = -1; col < 1024 / w + 1; col++) {
            const cx = col * w + (fila % 2 ? w / 2 : 0);
            const cy = fila * 1.5 * r;
            g.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = Math.PI / 6 + (k * Math.PI) / 3;
              const x = cx + r * Math.cos(a);
              const y = cy + r * Math.sin(a);
              if (k === 0) g.moveTo(x, y);
              else g.lineTo(x, y);
            }
            g.closePath();
            g.stroke();
          }
        }
      }),
    [],
  );

const Mat: React.FC<{ c: string; r?: number; m?: number; cc?: number }> = ({
  c,
  r = 0.55,
  m = 0,
  cc = 0,
}) => (
  <meshPhysicalMaterial color={c} roughness={r} metalness={m} clearcoat={cc} />
);

/** Punto sobre la esfera de la cabeza: azimut a (rad, 0 = frente) y elevación e (rad). */
const enEsfera = (
  R: number,
  a: number,
  e: number,
): [number, number, number] => [
  R * Math.sin(a) * Math.cos(e),
  R * Math.sin(e),
  R * Math.cos(a) * Math.cos(e),
];

/** Ojo grande: blanco, iris café oscuro con brillos y párpado superior (mirada pícara). */
const Ojo: React.FC<{
  a: number;
  mirada: [number, number];
  parpado: number;
  espejo: number;
}> = ({ a, mirada, parpado, espejo }) => (
  <group
    position={enEsfera(0.49, a, 0.17)}
    rotation={[-0.17, a, 0]}
    scale={0.76}
  >
    <mesh scale={[1, 1.1, 0.6]}>
      <sphereGeometry args={[0.19, 32, 24]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.15} clearcoat={1} />
    </mesh>
    <group position={[mirada[0] * 0.06, -0.02 + mirada[1] * 0.05, 0.1]}>
      <mesh scale={[1, 1.1, 0.4]}>
        <sphereGeometry args={[0.105, 28, 20]} />
        <meshPhysicalMaterial color="#2b1a10" roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, 0.02]} scale={[1, 1.1, 0.4]}>
        <sphereGeometry args={[0.065, 24, 16]} />
        <meshBasicMaterial color="#050505" />
      </mesh>
      <mesh position={[0.035 * espejo, 0.045, 0.045]}>
        <sphereGeometry args={[0.028, 12, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.03 * espejo, -0.035, 0.045]}>
        <sphereGeometry args={[0.012, 10, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
    {/* párpado: casquete del color de la cabeza que baja desde arriba */}
    <mesh scale={[1.06, 1.14, 0.68]} rotation={[0, 0, 0.1 * espejo]}>
      <sphereGeometry
        args={[0.19, 32, 16, 0, Math.PI * 2, 0, 0.3 + parpado * 1.5]}
      />
      <meshPhysicalMaterial color="#2a2b33" roughness={0.35} clearcoat={0.8} />
    </mesh>
  </group>
);

/** Goggles: marco amarillo (tubo que sigue la curva de la cabeza) y mica transparente. */
const Goggles: React.FC = () => {
  const R = 0.6;
  const U = 0.64; // medio ancho (azimut)
  const V = 0.25; // media altura (elevación)
  const E = 0.17; // elevación del centro
  const marco = useMemo(() => {
    // rectángulo redondeado en (azimut, elevación), proyectado sobre la esfera
    const pts: THREE.Vector3[] = [];
    const rr = 0.16;
    const esquinas: [number, number, number][] = [
      [U - rr, V - rr, 0],
      [-U + rr, V - rr, Math.PI / 2],
      [-U + rr, -V + rr, Math.PI],
      [U - rr, -V + rr, (3 * Math.PI) / 2],
    ];
    for (const [cu, cv, a0] of esquinas) {
      for (let k = 0; k <= 8; k++) {
        const t = a0 + (k / 8) * (Math.PI / 2);
        const u = cu + rr * Math.cos(t);
        const v = cv + rr * Math.sin(t) * 0.85;
        pts.push(new THREE.Vector3(...enEsfera(R, u, E + v)));
      }
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts, true),
      160,
      0.05,
      12,
      true,
    );
  }, []);
  return (
    <group>
      <mesh geometry={marco} castShadow scale={[1, 1, 1]}>
        <meshPhysicalMaterial
          color={AMARILLO}
          roughness={0.3}
          clearcoat={0.9}
        />
      </mesh>
      {/* mica */}
      <mesh>
        <sphereGeometry
          args={[
            R - 0.01,
            48,
            24,
            Math.PI / 2 - U,
            2 * U,
            Math.PI / 2 - E - V,
            2 * V,
          ]}
        />
        <meshPhysicalMaterial
          color="#e7f5ff"
          transparent
          opacity={0.1}
          roughness={0.02}
          clearcoat={1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* correa: solo por detrás de la cabeza */}
      <mesh
        position={[0, Math.sin(E) * 0.58, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.575, 0.055, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#111114" roughness={0.6} />
      </mesh>
      {/* broches a los lados y almohadillas arriba */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh
            position={enEsfera(0.6, (U + 0.1) * s, E)}
            rotation={[0, (U + 0.1) * s, 0]}
          >
            <boxGeometry args={[0.07, 0.17, 0.08]} />
            <meshStandardMaterial color="#1a1b20" roughness={0.5} />
          </mesh>
          <mesh
            position={enEsfera(0.55, 0.32 * s, 1.0)}
            rotation={[-0.9, 0.3 * s, 0]}
            scale={[1, 0.45, 0.7]}
          >
            <capsuleGeometry args={[0.07, 0.12, 8, 16]} />
            <meshPhysicalMaterial
              color="#15161a"
              roughness={0.4}
              clearcoat={0.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Boca abierta: interior rojo, dientes de arriba y lengua. */
const Boca: React.FC<{ abre: number }> = ({ abre }) => {
  const a = 0.25 + abre * 0.75;
  return (
    <group position={[0.02, -0.2, 0.5]} rotation={[-0.35, 0, 0]}>
      <mesh scale={[1, a, 1]}>
        <circleGeometry args={[0.17, 40, Math.PI, Math.PI]} />
        <meshBasicMaterial color="#5c0a0a" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.001, 0.003]} scale={[1, 0.18, 1]}>
        <circleGeometry args={[0.15, 30, Math.PI, Math.PI]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.02, -0.12 * a, 0.004]} scale={[1, 0.55 * a, 1]}>
        <circleGeometry args={[0.09, 30]} />
        <meshBasicMaterial color="#ff6b7d" />
      </mesh>
      {/* labio: borde negro brillante */}
      <mesh scale={[1, a, 1]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.17, 0.014, 8, 40, Math.PI]} />
        <meshStandardMaterial color="#0d0d10" />
      </mesh>
    </group>
  );
};

const Cabeza: React.FC<{ p: PoseCarbo }> = ({ p }) => {
  const hex = useHex();
  return (
    <group position={[0, 1.42, 0]} rotation={p.cabeza}>
      <mesh castShadow>
        <sphereGeometry args={[0.56, 64, 48]} />
        <meshPhysicalMaterial
          map={hex}
          bumpMap={hex}
          bumpScale={1.5}
          roughness={0.38}
          clearcoat={0.7}
          clearcoatRoughness={0.25}
        />
      </mesh>
      <Ojo a={-0.3} mirada={p.mirada} parpado={p.parpado} espejo={-1} />
      <Ojo a={0.3} mirada={p.mirada} parpado={p.parpado} espejo={1} />
      <Goggles />
      <Boca abre={p.boca} />
    </group>
  );
};

/** Guante blanco de caricatura (4 dedos) con puño. */
const Guante: React.FC<{ cierra?: number; children?: React.ReactNode }> = ({
  cierra = 0.2,
  children,
}) => (
  <group>
    <mesh position={[0, 0.01, 0]}>
      <torusGeometry args={[0.075, 0.03, 10, 24]} />
      <Mat c={BLANCO} r={0.6} />
    </mesh>
    <mesh position={[0, -0.09, 0]} scale={[1, 0.9, 0.7]} castShadow>
      <sphereGeometry args={[0.09, 20, 16]} />
      <Mat c={BLANCO} r={0.6} />
    </mesh>
    {[-0.05, -0.017, 0.017, 0.05].map((x, i) => (
      <mesh
        key={i}
        position={[x, -0.17, 0.02 * cierra]}
        rotation={[cierra, 0, 0]}
        castShadow
      >
        <capsuleGeometry args={[0.024, 0.07, 6, 10]} />
        <Mat c={BLANCO} r={0.6} />
      </mesh>
    ))}
    <mesh position={[0.085, -0.1, 0.03]} rotation={[0, 0, 0.9]}>
      <capsuleGeometry args={[0.025, 0.05, 6, 10]} />
      <Mat c={BLANCO} r={0.6} />
    </mesh>
    <group position={[0, -0.14, 0.04]}>{children}</group>
  </group>
);

const Lapiz: React.FC = () => (
  <group rotation={[0, 0, -0.5]}>
    <mesh>
      <cylinderGeometry args={[0.018, 0.018, 0.36, 6]} />
      <meshStandardMaterial color={AMARILLO} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <coneGeometry args={[0.018, 0.05, 6]} />
      <meshStandardMaterial color="#e9c89a" />
    </mesh>
    <mesh position={[0, 0.232, 0]}>
      <coneGeometry args={[0.006, 0.014, 6]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh position={[0, -0.19, 0]}>
      <cylinderGeometry args={[0.019, 0.019, 0.03, 10]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
    </mesh>
  </group>
);

/** Brazo: manga blanca (hombro → codo → mano). lado = 1 (+x) o -1. */
const Brazo: React.FC<{
  lado: 1 | -1;
  ang: [number, number, number];
  mano?: React.ReactNode;
}> = ({ lado, ang, mano }) => (
  <group position={[0.36 * lado, 1.0, 0]} rotation={[ang[0], 0, ang[1] * lado]}>
    <mesh position={[0, -0.15, 0]} castShadow>
      <capsuleGeometry args={[0.085, 0.2, 8, 16]} />
      <Mat c={BLANCO} r={0.75} />
    </mesh>
    <group position={[0, -0.3, 0]} rotation={[0, 0, ang[2] * lado]}>
      <mesh position={[0, -0.12, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.17, 8, 16]} />
        <Mat c={BLANCO} r={0.75} />
      </mesh>
      <group position={[0, -0.25, 0]}>
        <Guante cierra={mano ? 1.1 : 0.25}>{mano}</Guante>
      </group>
    </group>
  </group>
);

/** Gafete con broche: "C · Carbono · 12.01". */
const Gafete: React.FC = () => {
  const tex = useMemo(
    () =>
      lienzo(256, 300, (g) => {
        g.fillStyle = "#ffffff";
        g.fillRect(0, 0, 256, 300);
        g.strokeStyle = "#222";
        g.lineWidth = 8;
        g.strokeRect(10, 10, 236, 280);
        g.fillStyle = "#111";
        g.textAlign = "center";
        g.font = "bold 130px sans-serif";
        g.fillText("C", 128, 140);
        g.font = "bold 44px sans-serif";
        g.fillText("Carbon", 128, 210);
        g.font = "40px sans-serif";
        g.fillText("12.01", 128, 265);
      }),
    [],
  );
  return (
    <group position={[-0.2, 0.86, 0.38]} rotation={[-0.08, -0.35, 0.04]}>
      <mesh>
        <planeGeometry args={[0.15, 0.18]} />
        <meshStandardMaterial map={tex} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.1, 0.005]}>
        <boxGeometry args={[0.05, 0.03, 0.012]} />
        <meshStandardMaterial color="#868e96" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
};

/** Bolsillo con plumas (azul, amarilla y blanca). */
const Bolsillo: React.FC = () => (
  <group position={[0.2, 0.78, 0.37]} rotation={[-0.05, 0.4, 0]}>
    {[
      ["#1c7ed6", -0.035, 0.07],
      [AMARILLO, 0, 0.09],
      ["#e9ecef", 0.035, 0.06],
    ].map(([c, x, h], i) => (
      <mesh key={i} position={[x as number, 0.03 + (h as number) / 2, -0.01]}>
        <cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
        <meshStandardMaterial color={c as string} />
      </mesh>
    ))}
    <mesh>
      <boxGeometry args={[0.15, 0.13, 0.015]} />
      <Mat c="#e9edf1" r={0.8} />
    </mesh>
  </group>
);

/** Letra "C" blanca sobre la playera negra. */
const LetraC: React.FC = () => {
  const tex = useMemo(
    () =>
      lienzo(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256);
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold 220px sans-serif";
        g.fillText("C", 128, 138);
      }),
    [],
  );
  return (
    <mesh position={[0, 0.83, 0.3]}>
      <planeGeometry args={[0.2, 0.2]} />
      <meshBasicMaterial map={tex} transparent />
    </mesh>
  );
};

const Tenis: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 0.04]}>
    <mesh position={[0, 0.035, 0.03]} scale={[1, 0.35, 1.35]} castShadow>
      <sphereGeometry args={[0.15, 24, 16]} />
      <meshPhysicalMaterial color={AMARILLO} roughness={0.4} clearcoat={0.5} />
    </mesh>
    <mesh position={[0, 0.1, 0.02]} scale={[1, 0.65, 1.3]} castShadow>
      <sphereGeometry args={[0.14, 24, 16]} />
      <Mat c="#e7e9ee" r={0.5} />
    </mesh>
    <mesh position={[0, 0.17, -0.02]}>
      <torusGeometry args={[0.07, 0.025, 10, 24]} />
      <meshStandardMaterial color="#212529" />
    </mesh>
    <mesh position={[0, 0.115, 0.17]} rotation={[0.3, 0, 0]}>
      <boxGeometry args={[0.14, 0.03, 0.08]} />
      <meshStandardMaterial color="#212529" />
    </mesh>
  </group>
);

export const Carbo: React.FC<{ pose?: Partial<PoseCarbo> }> = ({ pose }) => {
  const p = { ...POSE_CARBO, ...pose };
  return (
    <group position={[0, p.salto, 0]}>
      {/* piernas y tenis */}
      {[-0.13, 0.13].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.27, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.12, 8, 16]} />
            <meshStandardMaterial color={NEGRO} roughness={0.6} />
          </mesh>
          <group scale={1.3} position={[x * -0.3, 0, 0.02]}>
            <Tenis x={x} />
          </group>
        </group>
      ))}
      <group position={[0, -0.1, 0]}>
        {/* torso con playera negra */}
        <mesh position={[0, 0.78, 0]} castShadow>
          <capsuleGeometry args={[0.29, 0.3, 10, 24]} />
          <meshStandardMaterial color={NEGRO} roughness={0.7} />
        </mesh>
        <LetraC />
        {/* bata: cilindro abierto al frente, con vuelo abajo */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry
            args={[0.32, 0.4, 0.62, 40, 1, true, 0.55, Math.PI * 2 - 1.1]}
          />
          <meshStandardMaterial
            color={BLANCO}
            roughness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* hombros de la bata y solapas */}
        <mesh position={[0, 1.01, 0]} scale={[1, 0.45, 0.85]}>
          <sphereGeometry
            args={[0.36, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial color={BLANCO} roughness={0.8} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[0.11 * s, 0.93, 0.27]}
            rotation={[-0.25, 0.35 * s, 0.38 * s]}
          >
            <boxGeometry args={[0.1, 0.24, 0.02]} />
            <meshStandardMaterial color="#e3e7ec" roughness={0.8} />
          </mesh>
        ))}
        <Gafete />
        <Bolsillo />
        <Brazo lado={1} ang={p.brazoD} mano={p.lapiz ? <Lapiz /> : undefined} />
        <Brazo lado={-1} ang={p.brazoI} />
      </group>
      <Cabeza p={p} />
    </group>
  );
};
