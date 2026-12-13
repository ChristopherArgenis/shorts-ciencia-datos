import zapatoJson from "./piezas/zapato.json";
import manoJson from "./piezas/mano.json";
import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Figura humanoide articulada, sin rasgos faciales (tipo maniquí), para las escenas 3D.
 * Todas las medidas en metros. La figura mira hacia +Z; su lado izquierdo es +X.
 * Cada articulación es un <group> que gira; las extremidades cuelgan hacia -Y desde la articulación.
 * La pose es un dato puro (sale del fotograma), como pide la skill threejs-remotion.
 */
export type V3 = [number, number, number];
export type Pose = {
  pos: V3; // posición de la pelvis
  rotY: number; // giro de todo el cuerpo
  columna: V3;
  cabeza: V3;
  hombroI: V3;
  codoI: number;
  munecaI: V3;
  hombroD: V3;
  codoD: number;
  munecaD: V3;
  caderaI: V3;
  rodillaI: number;
  tobilloI: number;
  caderaD: V3;
  rodillaD: number;
  tobilloD: number;
  agarreI: number;
  agarreD: number; // 0 mano abierta → 1 cerrada
};

export type Peinado =
  | "canas"
  | "corto"
  | "copete"
  | "chongo"
  | "melena"
  | "coleta"
  | "largo";
export const PEINADOS_MUJER: Peinado[] = [
  "chongo",
  "melena",
  "coleta",
  "largo",
];

export type Aspecto = {
  piel: string;
  torso: string; // suéter / blusa
  brazos?: string;
  pantalon: string;
  zapatos: string;
  cabello: string;
  /** Hombre: "corto" (o "canas", el mismo corte) y "copete". Mujer: "chongo", "melena", "coleta" y "largo". */
  peinado: Peinado;
  /** Fuerza cuerpo de mujer u hombre (por defecto lo decide el peinado). */
  mujer?: boolean;
  lentes?: boolean;
  escala?: number;
  cuello?: string; // cuello de la camisa
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export const mezclaPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = {} as Record<string, unknown>;
  for (const k of Object.keys(a) as (keyof Pose)[]) {
    const va = a[k],
      vb = b[k];
    out[k] = Array.isArray(va)
      ? lerp3(va as V3, vb as V3, t)
      : lerp(va as number, vb as number, t);
  }
  return out as Pose;
};

/** Pose en el segundo `s` a partir de fotogramas clave [segundo, pose] ordenados (transición suave). */
export const poseEn = (claves: [number, Pose][], s: number): Pose => {
  if (s <= claves[0][0]) return claves[0][1];
  for (let i = 0; i < claves.length - 1; i++) {
    const [t0, p0] = claves[i],
      [t1, p1] = claves[i + 1];
    if (s <= t1)
      return mezclaPose(p0, p1, smooth((s - t0) / Math.max(1e-6, t1 - t0)));
  }
  return claves[claves.length - 1][1];
};

const deg = (d: number) => (d * Math.PI) / 180;
export const D = (x: number, y = 0, z = 0): V3 => [deg(x), deg(y), deg(z)];

/**
 * Extremidad con forma: perfil suave (t = 0 arriba → 1 abajo, radio) torneado y redondeado en las puntas,
 * con sección ligeramente ovalada y un abultamiento de músculo hacia delante (`frente`) o atrás (`atras`).
 */
const geoMiembro = (
  largo: number,
  perfil: [number, number][],
  bulto: { t: number; k: number; lado: 1 | -1 } | null = null,
) => {
  const curva = new THREE.SplineCurve(
    perfil.map(([t, r]) => new THREE.Vector2(r, -t * largo)),
  );
  const medio = curva.getPoints(24);
  const r0 = perfil[0][1];
  const r1 = perfil[perfil.length - 1][1];
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        Math.max(1e-4, r1 * Math.sin(a)),
        -largo - r1 * Math.cos(a) * 0.9,
      ),
    );
  }
  for (let i = medio.length - 1; i >= 0; i--) pts.push(medio[i]);
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        Math.max(1e-4, r0 * Math.cos(a)),
        r0 * Math.sin(a) * 0.85,
      ),
    );
  }
  pts.sort((p, q) => p.y - q.y);
  const g = new THREE.LatheGeometry(pts, 32);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    let z = pos.getZ(i) * 0.9;
    if (bulto) {
      const t = -y / largo;
      const b = Math.exp(-(((t - bulto.t) / 0.18) ** 2));
      if (z * bulto.lado > 0) z *= 1 + bulto.k * b;
    }
    pos.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
};

/** Torso con forma: cintura, pecho, espalda y curva lumbar (perfil torneado + ajustes por altura). */
const geoTorso = (mujer: boolean) => {
  const perfil: [number, number][] = mujer
    ? [
        [0.001, -0.03],
        [0.12, -0.01],
        [0.128, 0.04],
        [0.118, 0.12],
        [0.108, 0.2],
        [0.122, 0.28],
        [0.142, 0.36],
        [0.152, 0.42],
        [0.148, 0.47],
        [0.12, 0.505],
        [0.07, 0.525],
        [0.001, 0.53],
      ]
    : [
        [0.001, -0.03],
        [0.14, -0.01],
        [0.148, 0.05],
        [0.142, 0.13],
        [0.14, 0.2],
        [0.152, 0.28],
        [0.168, 0.36],
        [0.178, 0.42],
        [0.172, 0.475],
        [0.14, 0.512],
        [0.075, 0.532],
        [0.001, 0.538],
      ];
  const curva = new THREE.SplineCurve(
    perfil.map(([r, y]) => new THREE.Vector2(r, y)),
  );
  const g = new THREE.LatheGeometry(curva.getPoints(40), 40);
  const pos = g.attributes.position;
  const gauss = (y: number, c: number, w: number) =>
    Math.exp(-(((y - c) / w) ** 2));
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    let z = pos.getZ(i) * 0.6;
    if (z > 0) z *= 1 + (mujer ? 0.28 : 0.14) * gauss(y, 0.36, 0.07); // pecho
    if (z < 0) z *= 1 + 0.1 * gauss(y, 0.4, 0.1) + 0.12 * gauss(y, 0.0, 0.06); // omóplatos y glúteo
    z += -0.012 * gauss(y, 0.16, 0.07); // curva lumbar
    pos.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
};

/** Cabeza ovoide (cráneo amplio, mandíbula y barbilla), sin rasgos. */
const geoCabeza = () => {
  const perfil: [number, number][] = [
    [0.001, -0.108],
    [0.03, -0.104],
    [0.055, -0.09],
    [0.07, -0.06],
    [0.08, -0.02],
    [0.086, 0.02],
    [0.087, 0.05],
    [0.08, 0.08],
    [0.062, 0.1],
    [0.034, 0.112],
    [0.001, 0.116],
  ];
  const curva = new THREE.SplineCurve(
    perfil.map(([r, y]) => new THREE.Vector2(r, y)),
  );
  const g = new THREE.LatheGeometry(curva.getPoints(36), 40);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // cráneo más profundo atrás, cara más plana adelante
    pos.setZ(i, z > 0 ? z * (y < -0.03 ? 1.02 : 1.08) : z * 1.16);
    pos.setX(i, pos.getX(i) * 0.94);
  }
  g.computeVertexNormals();
  return g;
};

/* Piezas modeladas en Sculta (scripts/sculta/*.sculta → .glb → scripts/glb_a_json.py → piezas/*.json). */
export type DatosPieza = { p: number[]; n: number[]; i: number[] };
const cache = new Map<DatosPieza, THREE.BufferGeometry>();
export const geoPieza = (d: DatosPieza) => {
  let g = cache.get(d);
  if (!g) {
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(d.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(d.n, 3));
    g.setIndex(d.i);
    cache.set(d, g);
  }
  return g;
};
const ZAP = zapatoJson as Record<string, DatosPieza>;
const MAN = manoJson as Record<string, DatosPieza>;

/** Tenis: suela con ranuras, empeine con boca para el tobillo, puntera y agujetas. Origen = tobillo. */
const Tenis: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, -0.064, 0.05]}>
    <mesh castShadow receiveShadow geometry={geoPieza(ZAP.suela)}>
      <Mat color="#f1f3f5" rough={0.7} />
    </mesh>
    <mesh castShadow geometry={geoPieza(ZAP.empeine)}>
      <Mat color={color} rough={0.45} />
    </mesh>
    <mesh castShadow geometry={geoPieza(ZAP.puntera)}>
      <Mat color="#f1f3f5" rough={0.6} />
    </mesh>
    <mesh castShadow geometry={geoPieza(ZAP.agujetas)}>
      <Mat color="#f8f9fa" rough={0.8} />
    </mesh>
  </group>
);

const Mat: React.FC<{
  color: string;
  rough?: number;
  metal?: number;
  emissive?: string;
  ei?: number;
}> = ({ color, rough = 0.85, metal = 0, emissive, ei = 0 }) => (
  <meshStandardMaterial
    color={color}
    roughness={rough}
    metalness={metal}
    emissive={emissive ?? "#000"}
    emissiveIntensity={ei}
  />
);

/** Mano simple: palma, bloque de dedos que se cierra con `agarre` y pulgar. `lado` = 1 izquierda, -1 derecha. */
const Mano: React.FC<{
  piel: string;
  agarre: number;
  lado: 1 | -1;
  clasica?: boolean;
  children?: React.ReactNode;
}> = ({ piel, agarre, lado, clasica = false, children }) => (
  <group>
    {clasica ? (
      <mesh castShadow position={[0, -0.045, 0]} scale={[0.042, 0.05, 0.018]}>
        <sphereGeometry args={[1, 20, 14]} />
        <Mat color={piel} rough={0.5} />
      </mesh>
    ) : (
      <mesh
        castShadow
        geometry={geoPieza(lado === 1 ? MAN.palmaI : MAN.palmaD)}
      >
        <Mat color={piel} rough={0.5} />
      </mesh>
    )}
    {/* dedos */}
    <group position={[0, -0.085, 0.004]} rotation={[deg(-75 * agarre), 0, 0]}>
      {[-0.024, -0.008, 0.008, 0.024].map((x, i) => (
        <mesh
          key={i}
          castShadow
          position={[x, -0.032 + (i === 0 || i === 3 ? 0.006 : 0), 0]}
          rotation={[0, 0, 0]}
        >
          <capsuleGeometry
            args={[0.0085, i === 0 || i === 3 ? 0.036 : 0.046, 4, 10]}
          />
          <Mat color={piel} rough={0.5} />
        </mesh>
      ))}
    </group>
    {/* pulgar */}
    <group
      position={[0.036 * lado, -0.03, 0.012]}
      rotation={[deg(-30 - 30 * agarre), 0, deg(28 * lado)]}
    >
      <mesh castShadow position={[0, -0.025, 0]}>
        <capsuleGeometry args={[0.01, 0.034, 4, 10]} />
        <Mat color={piel} rough={0.5} />
      </mesh>
    </group>
    {/* punto donde se sostienen objetos (centro del puño) */}
    <group position={[0, -0.075, 0.035]}>{children}</group>
  </group>
);

/**
 * Casquete de cabello: la parte de arriba se inclina hacia atrás para dejar la frente libre
 * y una pieza aparte cubre los lados y la nuca. `alto` (0..1) baja la nuca.
 */
const Casquete: React.FC<{ color: string; alto?: number; rough?: number }> = ({
  color,
  alto = 0.62,
  rough = 0.85,
}) => (
  <>
    <mesh
      castShadow
      position={[0, 0.01, -0.004]}
      scale={[0.1, 0.126, 0.126]}
      rotation={[deg(-16), 0, 0]}
    >
      <sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <Mat color={color} rough={rough} />
    </mesh>
    <mesh castShadow position={[0, 0.008, -0.006]} scale={[0.1, 0.126, 0.124]}>
      <sphereGeometry
        args={[
          1,
          32,
          20,
          Math.PI / 2 + 1.15,
          Math.PI * 2 - 2.3,
          Math.PI * 0.3,
          Math.PI * (alto - 0.3),
        ]}
      />
      <Mat color={color} rough={rough} />
    </mesh>
  </>
);

/** Concha de cabello alrededor de la cabeza, abierta al frente (para melena y largo). `largo` en radianes desde arriba. */
const Cortina: React.FC<{
  color: string;
  largo: number;
  abierto?: number;
  escala?: number;
}> = ({ color, largo, abierto = 0.95, escala = 1 }) => (
  <mesh
    castShadow
    position={[0, 0.008, -0.004]}
    scale={[0.106 * escala, 0.13, 0.128 * escala]}
  >
    <sphereGeometry
      args={[
        1,
        36,
        22,
        Math.PI / 2 + abierto,
        Math.PI * 2 - abierto * 2,
        0,
        largo,
      ]}
    />
    <meshStandardMaterial
      color={color}
      roughness={0.8}
      side={THREE.DoubleSide}
    />
  </mesh>
);

/** Peinados: 2 de hombre (corto, copete) y 4 de mujer (chongo, melena, coleta, largo). */
const Cabello: React.FC<{ peinado: Peinado; color: string }> = ({
  peinado,
  color,
}) => {
  switch (peinado) {
    case "canas":
    case "corto":
      return (
        <>
          <Casquete color={color} alto={0.52} rough={0.95} />
          {/* patillas y nuca */}
          {[1, -1].map((s) => (
            <mesh
              key={s}
              castShadow
              position={[0.077 * s, -0.018, -0.022]}
              scale={[0.026, 0.05, 0.06]}
            >
              <sphereGeometry args={[1, 14, 10]} />
              <Mat color={color} rough={0.95} />
            </mesh>
          ))}
          <mesh
            castShadow
            position={[0, -0.03, -0.075]}
            scale={[0.075, 0.055, 0.04]}
          >
            <sphereGeometry args={[1, 18, 12]} />
            <Mat color={color} rough={0.95} />
          </mesh>
        </>
      );
    case "copete":
      return (
        <>
          <Casquete color={color} alto={0.5} rough={0.7} />
          {/* copete: volumen al frente, peinado hacia arriba y atrás */}
          <mesh
            castShadow
            position={[0, 0.1, 0.035]}
            rotation={[deg(-25), 0, 0]}
            scale={[0.07, 0.04, 0.07]}
          >
            <sphereGeometry args={[1, 24, 16]} />
            <Mat color={color} rough={0.7} />
          </mesh>
          <mesh
            castShadow
            position={[0.012, 0.118, 0.0]}
            rotation={[deg(-10), 0, deg(-8)]}
            scale={[0.06, 0.03, 0.08]}
          >
            <sphereGeometry args={[1, 20, 14]} />
            <Mat color={color} rough={0.7} />
          </mesh>
          {/* lados rapados (más cortos) */}
          {[1, -1].map((s) => (
            <mesh
              key={s}
              castShadow
              position={[0.079 * s, -0.005, -0.02]}
              scale={[0.018, 0.045, 0.06]}
            >
              <sphereGeometry args={[1, 14, 10]} />
              <Mat color={color} rough={0.95} />
            </mesh>
          ))}
        </>
      );
    case "chongo":
      return (
        <>
          <Casquete color={color} alto={0.6} rough={0.75} />
          <mesh
            castShadow
            position={[0, 0.06, -0.12]}
            scale={[0.052, 0.05, 0.046]}
          >
            <sphereGeometry args={[1, 22, 16]} />
            <Mat color={color} rough={0.75} />
          </mesh>
        </>
      );
    case "melena":
      return (
        <>
          <Casquete color={color} alto={0.58} rough={0.7} />
          {/* melena a la altura de la mandíbula, con fleco de lado */}
          <Cortina
            color={color}
            largo={Math.PI * 0.74}
            abierto={0.85}
            escala={1.06}
          />
          <mesh
            castShadow
            position={[0.02, 0.07, 0.085]}
            rotation={[deg(-30), 0, deg(-18)]}
            scale={[0.07, 0.03, 0.035]}
          >
            <sphereGeometry args={[1, 20, 12]} />
            <Mat color={color} rough={0.7} />
          </mesh>
        </>
      );
    case "coleta":
      return (
        <>
          <Casquete color={color} alto={0.6} rough={0.7} />
          {/* liga y coleta que cae por la espalda */}
          <mesh position={[0, 0.07, -0.122]} rotation={[deg(70), 0, 0]}>
            <torusGeometry args={[0.022, 0.008, 8, 16]} />
            <Mat color="#e64980" rough={0.5} />
          </mesh>
          <group position={[0, 0.07, -0.13]} rotation={[deg(18), 0, 0]}>
            <mesh castShadow position={[0, -0.1, -0.02]} scale={[1, 1, 0.85]}>
              <capsuleGeometry args={[0.03, 0.16, 8, 16]} />
              <Mat color={color} rough={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.2, -0.035]}>
              <coneGeometry args={[0.028, 0.08, 14]} />
              <Mat color={color} rough={0.7} />
            </mesh>
          </group>
        </>
      );
    case "largo":
      return (
        <>
          <Casquete color={color} alto={0.6} rough={0.7} />
          <Cortina
            color={color}
            largo={Math.PI * 0.8}
            abierto={0.8}
            escala={1.05}
          />
          {/* caída larga por la espalda (hasta media espalda) */}
          <mesh
            castShadow
            position={[0, -0.16, -0.085]}
            rotation={[deg(6), 0, 0]}
            scale={[1, 1, 0.45]}
          >
            <capsuleGeometry args={[0.085, 0.2, 8, 20]} />
            <Mat color={color} rough={0.7} />
          </mesh>
          {/* mechones al frente sobre los hombros */}
          {[1, -1].map((s) => (
            <mesh
              key={s}
              castShadow
              position={[0.085 * s, -0.12, 0.0]}
              rotation={[deg(-6), 0, deg(4 * s)]}
              scale={[0.5, 1, 0.6]}
            >
              <capsuleGeometry args={[0.03, 0.14, 6, 12]} />
              <Mat color={color} rough={0.7} />
            </mesh>
          ))}
        </>
      );
  }
};

export const Humanoide: React.FC<{
  pose: Pose;
  aspecto: Aspecto;
  /** Objeto en la mano izquierda / derecha (se dibuja en el centro del puño). */
  enManoI?: React.ReactNode;
  enManoD?: React.ReactNode;
  /** Algo en la muñeca izquierda (el reloj). */
  enMunecaI?: React.ReactNode;
  /** Sin las piezas de Sculta (para comparar con la versión anterior). */
  clasico?: boolean;
}> = ({
  pose: p,
  aspecto: a,
  enManoI,
  enManoD,
  enMunecaI,
  clasico = false,
}) => {
  const mujer = a.mujer ?? PEINADOS_MUJER.includes(a.peinado);
  const k = (r: number) => (mujer ? r * 0.9 : r);
  const geo = useMemo(
    () => ({
      torso: geoTorso(mujer),
      cabeza: geoCabeza(),
      // [t, radio]: hombro → bíceps → codo
      brazo: geoMiembro(
        0.27,
        [
          [0, k(0.052)],
          [0.3, k(0.054)],
          [0.7, k(0.044)],
          [1, k(0.04)],
        ],
        { t: 0.35, k: 0.18, lado: 1 },
      ),
      // codo → antebrazo → muñeca
      ante: geoMiembro(
        0.24,
        [
          [0, k(0.041)],
          [0.25, k(0.044)],
          [0.7, k(0.033)],
          [1, k(0.028)],
        ],
        { t: 0.25, k: 0.12, lado: -1 },
      ),
      // cadera → muslo → rodilla
      muslo: geoMiembro(
        0.41,
        [
          [0, k(0.08)],
          [0.25, k(0.08)],
          [0.75, k(0.06)],
          [1, k(0.052)],
        ],
        { t: 0.3, k: 0.12, lado: 1 },
      ),
      // rodilla → pantorrilla → tobillo
      pierna: geoMiembro(
        0.4,
        [
          [0, k(0.052)],
          [0.28, k(0.058)],
          [0.75, k(0.04)],
          [1, k(0.034)],
        ],
        { t: 0.28, k: 0.28, lado: -1 },
      ),
    }),
    [mujer],
  );
  const brazos = a.brazos ?? a.torso;
  const hx = mujer ? 0.165 : 0.185; // ancho de hombros
  const pierna = (
    lado: 1 | -1,
    cadera: V3,
    rodilla: number,
    tobillo: number,
  ) => (
    <group position={[0.09 * lado, -0.02, 0]} rotation={cadera}>
      <mesh castShadow geometry={geo.muslo}>
        <Mat color={a.pantalon} />
      </mesh>
      <group position={[0, -0.41, 0]} rotation={[rodilla, 0, 0]}>
        <mesh castShadow geometry={geo.pierna}>
          <Mat color={a.pantalon} />
        </mesh>
        {/* dobladillo del pantalón */}
        <mesh position={[0, -0.39, 0]}>
          <cylinderGeometry args={[k(0.04), k(0.042), 0.025, 20]} />
          <Mat color={a.pantalon} rough={0.9} />
        </mesh>
        <group position={[0, -0.42, 0]} rotation={[tobillo, 0, 0]}>
          {clasico ? (
            <>
              <mesh
                castShadow
                position={[0, -0.028, 0.05]}
                scale={[0.046, 0.038, 0.115]}
              >
                <sphereGeometry
                  args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]}
                />
                <Mat color={a.zapatos} rough={0.45} />
              </mesh>
              <mesh
                castShadow
                position={[0, -0.052, 0.05]}
                scale={[0.05, 0.012, 0.122]}
              >
                <sphereGeometry args={[1, 24, 10]} />
                <Mat color="#f1f3f5" rough={0.7} />
              </mesh>
            </>
          ) : (
            <Tenis color={a.zapatos} />
          )}
        </group>
      </group>
    </group>
  );
  const brazo = (
    lado: 1 | -1,
    hombro: V3,
    codo: number,
    muneca: V3,
    agarre: number,
    enMano?: React.ReactNode,
    enMuneca?: React.ReactNode,
  ) => (
    <group position={[hx * lado, 0.445, 0]} rotation={hombro}>
      <mesh castShadow position={[0, 0.01, 0]} scale={[0.06, 0.055, 0.06]}>
        <sphereGeometry args={[1, 18, 12]} />
        <Mat color={brazos} />
      </mesh>
      <mesh castShadow geometry={geo.brazo}>
        <Mat color={brazos} />
      </mesh>
      <group position={[0, -0.27, 0]} rotation={[codo, 0, 0]}>
        <mesh castShadow geometry={geo.ante}>
          <Mat color={brazos} />
        </mesh>
        {/* puño de la manga */}
        <mesh castShadow position={[0, -0.225, 0]}>
          <cylinderGeometry args={[0.036, 0.034, 0.03, 20]} />
          <Mat color={brazos} />
        </mesh>
        <group position={[0, -0.255, 0]} rotation={muneca}>
          <mesh castShadow position={[0, 0.0, 0]}>
            <cylinderGeometry args={[0.025, 0.026, 0.03, 16]} />
            <Mat color={a.piel} rough={0.5} />
          </mesh>
          {enMuneca}
          <group position={[0, -0.01, 0]}>
            <Mano piel={a.piel} agarre={agarre} lado={lado} clasica={clasico}>
              {enMano}
            </Mano>
          </group>
        </group>
      </group>
    </group>
  );
  return (
    <group position={p.pos} rotation={[0, p.rotY, 0]} scale={a.escala ?? 1}>
      {/* pelvis */}
      <mesh
        castShadow
        position={[0, 0.02, 0]}
        scale={[mujer ? 0.128 : 0.142, 0.1, 0.098]}
      >
        <sphereGeometry args={[1, 28, 18]} />
        <Mat color={a.pantalon} />
      </mesh>
      {/* cinturón */}
      <mesh
        position={[0, 0.07, 0]}
        scale={[1, 1, 0.68]}
        rotation={[deg(90), 0, 0]}
      >
        <torusGeometry args={[mujer ? 0.122 : 0.142, 0.012, 8, 40]} />
        <Mat color="#3b2f2f" rough={0.5} />
      </mesh>
      {clasico ? null : (
        <mesh
          castShadow
          position={[0, 0.07, (mujer ? 0.122 : 0.142) * 0.68 + 0.008]}
          geometry={geoPieza(MAN.hebilla)}
        >
          <Mat color="#d4a72c" rough={0.3} metal={0.8} />
        </mesh>
      )}
      {pierna(1, p.caderaI, p.rodillaI, p.tobilloI)}
      {pierna(-1, p.caderaD, p.rodillaD, p.tobilloD)}
      {/* columna: torso, brazos, cuello y cabeza */}
      <group position={[0, 0.06, 0]} rotation={p.columna}>
        <mesh castShadow geometry={geo.torso}>
          <Mat color={a.torso} />
        </mesh>
        {/* trapecios: caída suave del cuello a los hombros */}
        {[1, -1].map((s) => (
          <mesh
            key={s}
            castShadow
            position={[0.085 * s, 0.475, -0.01]}
            rotation={[0, 0, deg(-24 * s)]}
            scale={[0.1, 0.035, 0.065]}
          >
            <sphereGeometry args={[1, 20, 12]} />
            <Mat color={a.torso} />
          </mesh>
        ))}
        {/* cuello de la camisa */}
        <mesh
          castShadow
          position={[0, 0.5, 0]}
          rotation={[deg(90), 0, 0]}
          scale={[1, 0.8, 1]}
        >
          <torusGeometry args={[0.058, 0.018, 10, 24]} />
          <Mat color={a.cuello ?? a.torso} />
        </mesh>
        {brazo(1, p.hombroI, p.codoI, p.munecaI, p.agarreI, enManoI, enMunecaI)}
        {brazo(-1, p.hombroD, p.codoD, p.munecaD, p.agarreD, enManoD)}
        <group position={[0, 0.52, 0]} rotation={p.cabeza}>
          <mesh castShadow position={[0, 0.035, -0.004]} scale={[1, 1, 0.92]}>
            <cylinderGeometry args={[0.04, 0.05, 0.09, 24]} />
            <Mat color={a.piel} rough={0.5} />
          </mesh>
          {/* cabeza lisa, sin rostro */}
          <group position={[0, 0.15, 0.012]}>
            <mesh castShadow geometry={geo.cabeza}>
              <Mat color={a.piel} rough={0.45} />
            </mesh>
            {/* nariz sutil (sin otros rasgos: estilo maniquí) */}
            <mesh
              castShadow
              position={[0, -0.005, 0.098]}
              rotation={[deg(-12), 0, 0]}
              scale={[0.012, 0.024, 0.016]}
            >
              <sphereGeometry args={[1, 12, 10]} />
              <Mat color={a.piel} rough={0.45} />
            </mesh>
            {/* orejas */}
            {[1, -1].map((s) => (
              <mesh
                key={s}
                castShadow
                position={[0.083 * s, -0.005, -0.004]}
                scale={[0.012, 0.026, 0.017]}
              >
                <sphereGeometry args={[1, 12, 10]} />
                <Mat color={a.piel} rough={0.5} />
              </mesh>
            ))}
            <Cabello peinado={a.peinado} color={a.cabello} />
            {/* lentes */}
            {a.lentes && (
              <group position={[0, 0.012, 0.094]}>
                {[1, -1].map((s) => (
                  <mesh key={s} position={[0.033 * s, 0, 0]}>
                    <torusGeometry args={[0.022, 0.0035, 8, 28]} />
                    <Mat color="#2b2f33" rough={0.3} metal={0.6} />
                  </mesh>
                ))}
                <mesh position={[0, 0.004, 0]} rotation={[0, 0, deg(90)]}>
                  <cylinderGeometry args={[0.0025, 0.0025, 0.022, 8]} />
                  <Mat color="#2b2f33" rough={0.3} metal={0.6} />
                </mesh>
                {[1, -1].map((s) => (
                  <mesh
                    key={s}
                    position={[0.08 * s, 0.004, -0.05]}
                    rotation={[deg(90), 0, 0]}
                  >
                    <cylinderGeometry args={[0.0025, 0.0025, 0.1, 8]} />
                    <Mat color="#2b2f33" rough={0.3} metal={0.6} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

/** Pose sentada neutra (manos sobre los muslos). */
export const SENTADO: Pose = {
  pos: [0, 0.5, 0],
  rotY: 0,
  columna: D(-4),
  cabeza: D(4),
  hombroI: D(-28, 0, 6),
  codoI: deg(-48),
  munecaI: D(0, 0, 0),
  hombroD: D(-28, 0, -6),
  codoD: deg(-48),
  munecaD: D(0, 0, 0),
  caderaI: D(-88, 0, 4),
  rodillaI: deg(86),
  tobilloI: deg(-2),
  caderaD: D(-88, 0, -4),
  rodillaD: deg(86),
  tobilloD: deg(-2),
  agarreI: 0.25,
  agarreD: 0.25,
};

export const conPose = (base: Pose, cambios: Partial<Pose>): Pose => ({
  ...base,
  ...cambios,
});
