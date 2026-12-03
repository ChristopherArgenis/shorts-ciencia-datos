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
import { Humanoide, type Aspecto, type Pose } from "../../kit/three/Humanoide";
import { Multitud } from "../../kit/three/Escenario";
import { Cielo, azar } from "../../kit/three/Espacio";
import { camaraEn } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_DOCTORA,
  ASPECTO_OBSERVADOR,
  ASPECTO_PRESENTADOR,
  CELEBRA,
  DE_PIE,
  SENALA_FRENTE,
} from "../../kit/three/poses";

// "Estás a 3.5 personas de cualquier desconocido" — mundo pequeño.
// Travers y Milgram (1969): cartas de Nebraska a Boston, 5.2 intermediarios en promedio.
// Facebook Research (2016): 3.57 intermediarios entre ~1,600 millones de usuarios.
// Chisme 100⁴ = 100 millones: ejemplo simplificado (no cuenta amigos repetidos). Estilo: sombras, sin pasteles.

const S = "mundo" as const;
const ESPACIO = "#070b1f";
const R = 2;
const ASP: Aspecto[] = [
  { ...ASPECTO_CONCURSANTE, peinado: "melena", cabello: "#3b2414" },
  { ...ASPECTO_OBSERVADOR, peinado: "corto" },
  { ...ASPECTO_DOCTORA, peinado: "coleta", cabello: "#b5651d" },
  { ...ASPECTO_PRESENTADOR, peinado: "copete" },
  {
    ...ASPECTO_CONCURSANTE,
    peinado: "largo",
    cabello: "#1f1410",
    torso: "#2a9d8f",
  },
];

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
  return t;
};

/** Punto en la esfera (lat, lon en grados). */
const xyz = (lat: number, lon: number, r = R) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(
    r * Math.cos(la) * Math.sin(lo),
    r * Math.sin(la),
    r * Math.cos(la) * Math.cos(lo),
  );
};

/** Tierra con océano y continentes (ilustrativos), con sombra. */
const Tierra: React.FC<{ giro: number; children?: React.ReactNode }> = ({
  giro,
  children,
}) => {
  const t = useMemo(
    () =>
      lienzo(1024, 512, (g) => {
        g.fillStyle = "#1864ab";
        g.fillRect(0, 0, 1024, 512);
        const r = azar(11);
        g.fillStyle = "#2f9e44";
        for (let k = 0; k < 9; k++) {
          const cx = r() * 1024;
          const cy = 110 + r() * 290;
          for (let j = 0; j < 26; j++) {
            g.beginPath();
            g.arc(
              cx + (r() - 0.5) * 190,
              cy + (r() - 0.5) * 110,
              16 + r() * 38,
              0,
              Math.PI * 2,
            );
            g.fill();
          }
        }
      }),
    [],
  );
  return (
    <group rotation={[0.25, giro, 0]}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[R, 64, 48]} />
        <meshStandardMaterial map={t} roughness={0.75} />
      </mesh>
      <mesh>
        <sphereGeometry args={[R * 1.03, 48, 32]} />
        <meshStandardMaterial
          color="#4dabf7"
          transparent
          opacity={0.15}
          emissive="#339af0"
          emissiveIntensity={0.5}
        />
      </mesh>
      {children}
    </group>
  );
};

/** Persona parada sobre la esfera, en (lat, lon). */
const EnGlobo: React.FC<{
  lat: number;
  lon: number;
  aspecto: Aspecto;
  pose?: Pose;
  escala?: number;
}> = ({ lat, lon, aspecto, pose = DE_PIE, escala = 0.5 }) => {
  const p = xyz(lat, lon);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    p.clone().normalize(),
  );
  return (
    <group position={p} quaternion={q} scale={escala}>
      <Humanoide
        pose={{ ...pose, pos: [0, 0.925, 0], rotY: 0 }}
        aspecto={aspecto}
      />
    </group>
  );
};

/** Arco que brilla entre dos puntos del globo; `k` 0..1 = cuánto se ha dibujado. */
const Arco: React.FC<{
  a: [number, number];
  b: [number, number];
  k: number;
  color?: string;
  alto?: number;
  grosor?: number;
}> = ({ a, b, k, color = "#ffd43b", alto = 1.28, grosor = 0.02 }) => {
  const geo = useMemo(() => {
    const A = xyz(a[0], a[1], R * 1.02);
    const B = xyz(b[0], b[1], R * 1.02);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const v = A.clone()
        .lerp(B, t)
        .normalize()
        .multiplyScalar(R * (1.02 + (alto - 1) * Math.sin(Math.PI * t)));
      pts.push(v);
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      48,
      grosor,
      8,
      false,
    );
  }, [a, b, alto, grosor]);
  if (k <= 0) return null;
  const n = geo.index ? geo.index.count : 0;
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.2}
      />
      <primitive
        object={geo}
        attach="geometry"
        drawRange={{ start: 0, count: Math.floor(n * Math.min(1, k)) }}
      />
    </mesh>
  );
};

// cadena: tú (Sudamérica) → 3 personas → desconocido (Asia)
const CADENA: [number, number][] = [
  [-15, -55],
  [5, -20],
  [25, 10],
  [30, 45],
  [20, 85],
];

const Globo: React.FC<{
  s: number;
  cam: Camara;
  arcos?: number;
  red?: number;
}> = ({ s, cam, arcos = 1, red = 0 }) => {
  const puntos = useMemo(() => {
    const r = azar(21);
    return Array.from(
      { length: 220 },
      () => [r() * 140 - 70, r() * 360 - 180] as [number, number],
    );
  }, []);
  const lazos = useMemo(() => {
    const r = azar(7);
    return Array.from({ length: 40 }, () => {
      const i = Math.floor(r() * puntos.length);
      const j = Math.floor(r() * puntos.length);
      return [puntos[i], puntos[j]] as [[number, number], [number, number]];
    });
  }, [puntos]);
  return (
    <Lienzo
      cam={cam}
      fondo={ESPACIO}
      ambiente={0.3}
      luz={{ pos: [5, 4, 6], intensidad: 4 }}
    >
      <Cielo n={1200} radio={40} />
      <Tierra giro={-0.1 + s * 0.04}>
        {CADENA.map(([la, lo], i) => (
          <EnGlobo
            key={i}
            lat={la}
            lon={lo}
            aspecto={ASP[i]}
            pose={i === 0 || i === 4 ? SENALA_FRENTE : DE_PIE}
          />
        ))}
        {CADENA.slice(0, -1).map((p, i) => (
          <Arco
            key={i}
            a={p}
            b={CADENA[i + 1]}
            k={Math.min(1, arcos * 4 - i)}
          />
        ))}
        {red > 0
          ? puntos.map(([la, lo], i) => {
              const v = xyz(la, lo, R * 1.01);
              return (
                <mesh key={i} position={v}>
                  <sphereGeometry args={[0.022, 8, 6]} />
                  <meshBasicMaterial color="#ffd43b" />
                </mesh>
              );
            })
          : null}
        {red > 0
          ? lazos.map(([a, b], i) => (
              <Arco
                key={`l${i}`}
                a={a}
                b={b}
                k={Math.min(1, red * 2 - i / 40)}
                color="#74c0fc"
                alto={1.18}
                grosor={0.008}
              />
            ))
          : null}
      </Tierra>
    </Lienzo>
  );
};

const Velo: React.FC<{ alto?: number }> = ({ alto = 700 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: `linear-gradient(${ESPACIO}f2 0%, ${ESPACIO}aa 55%, transparent)`,
    }}
  />
);

const Etiqueta: React.FC<{
  children: React.ReactNode;
  fondo?: string;
  size?: number;
}> = ({ children, fondo = C.yellow, size = 60 }) => (
  <div
    style={{
      background: fondo,
      color: ESPACIO,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      borderRadius: 24,
      padding: "6px 30px",
    }}
  >
    {children}
  </div>
);

const CAM_GLOBO: Camara = { pos: [0, 0.4, 10.5], mira: [0, -0.6, 0], fov: 46 };

// 1 · Gancho (y cierre): la cadena de 5 personas sobre la Tierra.
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_GLOBO],
      [5, { pos: [0.4, 0.4, 9.8], mira: [0, -0.6, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Globo s={s} cam={cam} arcos={1} />
      <Velo />
      <Centro top={240}>
        <Grande size={210} color={C.yellow}>
          3.57
        </Grande>
        <Sub size={50} color={C.ink}>
          personas entre tú y un desconocido
        </Sub>
      </Centro>
    </>
  );
};
const Gancho = () => <Portada />;

// 2-3 · Analogía: el chisme que se multiplica (1 → 100 → … → 100 millones).
/** Grupos de 100 del centro hacia afuera. */
const ORDEN: [number, number][] = Array.from(
  { length: 25 },
  (_, i) => [(i % 5) - 2, Math.floor(i / 5) - 2] as [number, number],
).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

const Chisme: React.FC<{ salto?: boolean }> = ({ salto = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = resorte(s - 0.4);
  const cuadros = salto ? Math.min(25, 1 + Math.floor(s * 12)) : 1;
  const etapas = ["100", "10,000", "1,000,000", "100,000,000"];
  const etapa = salto
    ? Math.min(3, Math.floor(s / 0.55) + 1)
    : s > 0.4
      ? 0
      : -1;
  const cam: Camara = salto
    ? { pos: [0, 4 + s * 7, 5 + s * 7], mira: [0, 0, 0], fov: 48 }
    : { pos: [0, 5.2, 4.2], mira: [0, 0.5, 0.2], fov: 48 };
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1d3557"
        ambiente={0.3}
        luz={{ pos: [3, 8, 5], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#457b9d" roughness={0.9} />
        </mesh>
        <Humanoide
          pose={{ ...SENALA_FRENTE, pos: [0, 0.925, 0], rotY: 0.4 }}
          aspecto={ASP[0]}
        />
        {Array.from({ length: cuadros }).map((_, i) => {
          const [gx, gz] = ORDEN[i];
          return (
            <group
              key={i}
              position={[gx * 6.2, 0, gz * 6.2]}
              scale={[1, i === 0 ? k : 1, 1]}
            >
              <Multitud
                filas={10}
                columnas={10}
                sep={0.55}
                semilla={i + 3}
                apagar={(j) => i === 12 && j >= 44 && j <= 55 && false}
              />
            </group>
          );
        })}
      </Lienzo>
      <Velo alto={640} />
      <Centro top={240}>
        <Grande size={140} color={C.yellow}>
          {etapa >= 0 ? etapas[etapa] : "1"}
        </Grande>
        <Sub size={46} color={C.ink}>
          {salto ? `${etapa + 1} saltos` : "cada quien lo cuenta a 100"}
        </Sub>
        {salto ? (
          <div
            style={{
              fontFamily: MONO,
              fontSize: 28,
              color: C.dim,
              marginTop: 6,
            }}
          >
            ejemplo simplificado · sin amigos repetidos
          </div>
        ) : null}
      </Centro>
      <Sfx
        src={salto ? "whoosh.wav" : "pop.wav"}
        at={salto ? 2 : 12}
        volume={0.3}
      />
    </>
  );
};
const Analogia1 = () => <Chisme />;
const Analogia2 = () => <Chisme salto />;

// 4 · Concepto: red en anillo; 3 puentes largos acortan el camino de 6 a 2 saltos.
const N = 24;
const nodo = (i: number, r = 2.3) =>
  new THREE.Vector3(
    Math.cos((i / N) * Math.PI * 2) * r,
    0,
    Math.sin((i / N) * Math.PI * 2) * r,
  );
const Tubo: React.FC<{
  a: THREE.Vector3;
  b: THREE.Vector3;
  color: string;
  r?: number;
  brillo?: number;
}> = ({ a, b, color, r = 0.02, brillo = 0 }) => {
  const m = a.clone().add(b).multiplyScalar(0.5);
  const d = b.clone().sub(a);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    d.clone().normalize(),
  );
  return (
    <mesh castShadow position={[m.x, 0.35, m.z]} quaternion={q}>
      <cylinderGeometry args={[r, r, d.length(), 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={brillo}
      />
    </mesh>
  );
};
const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const puentes: [number, number][] = [
    [0, 11],
    [5, 17],
    [8, 20],
  ];
  const nP = Math.min(3, Math.max(0, Math.floor((s - 0.6) / 0.5) + 1));
  const atajo = s > 2.4;
  const camino = atajo ? [0, 11, 12] : [0, 2, 4, 6, 8, 10, 12];
  const enCamino = (i: number) => camino.includes(i);
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 6.2, 5.4], mira: [0, 0, 0.3], fov: 46 }}
        fondo="#14213d"
        ambiente={0.3}
        luz={{ pos: [3, 8, 4], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#1d3557" roughness={0.9} />
        </mesh>
        {Array.from({ length: N }).map((_, i) => (
          <group key={i}>
            <Tubo a={nodo(i)} b={nodo((i + 1) % N)} color="#868e96" />
            <Tubo a={nodo(i)} b={nodo((i + 2) % N)} color="#5c677d" r={0.012} />
            <group position={nodo(i)} scale={0.38}>
              <Humanoide
                pose={{
                  ...(enCamino(i) ? CELEBRA : DE_PIE),
                  pos: [0, 0.925, 0],
                  rotY: -((i / N) * Math.PI * 2) - Math.PI / 2,
                }}
                aspecto={
                  enCamino(i) ? { ...ASP[i % 5], torso: "#f59f00" } : ASP[i % 5]
                }
              />
            </group>
          </group>
        ))}
        {puentes.slice(0, nP).map(([a, b], i) => (
          <Tubo
            key={i}
            a={nodo(a)}
            b={nodo(b)}
            color="#ffd43b"
            r={0.035}
            brillo={0.9}
          />
        ))}
      </Lienzo>
      <Velo alto={640} />
      <Centro top={240}>
        <Etiqueta>mundo pequeño</Etiqueta>
        <Sub size={48} color={C.ink}>
          de un lado al otro:{" "}
          <span style={{ color: C.yellow, fontFamily: MONO }}>
            {atajo ? 2 : 6}
          </span>{" "}
          saltos
        </Sub>
      </Centro>
      {[0, 1, 2].map((i) => (
        <Sfx
          key={i}
          src="ding.wav"
          at={Math.round((0.6 + i * 0.5) * 30)}
          volume={0.25}
        />
      ))}
    </>
  );
};

// 5 · Ejemplo real: la carta de Milgram, de Nebraska a Boston, de mano en mano.
const MAPA_PUNTOS: [number, number][] = [
  [-1.4, 0.2],
  [-0.75, 0.05],
  [-0.15, 0.25],
  [0.4, 0.0],
  [0.95, 0.15],
  [1.45, -0.05],
];
const Mapa: React.FC = () => {
  const t = useMemo(
    () =>
      lienzo(1024, 600, (g) => {
        g.fillStyle = "#264653";
        g.fillRect(0, 0, 1024, 600);
        // silueta simplificada de EE. UU. contiguo (ilustrativa)
        g.fillStyle = "#e9c46a";
        g.beginPath();
        const p = [
          [60, 120],
          [300, 90],
          [560, 100],
          [760, 120],
          [880, 90],
          [960, 150],
          [930, 250],
          [860, 330],
          [800, 430],
          [700, 470],
          [600, 520],
          [520, 470],
          [400, 500],
          [300, 450],
          [160, 420],
          [80, 300],
        ];
        g.moveTo(p[0][0], p[0][1]);
        for (const [x, y] of p.slice(1)) g.lineTo(x, y);
        g.closePath();
        g.fill();
        g.strokeStyle = "#9c6644";
        g.lineWidth = 6;
        g.stroke();
      }),
    [],
  );
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[3.8, 2.2]} />
      <meshStandardMaterial map={t} roughness={0.9} />
    </mesh>
  );
};
const Sobre: React.FC = () => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.32, 0.02, 0.22]} />
      <meshStandardMaterial color="#f8f9fa" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.012, -0.03]} rotation={[-Math.PI / 2, 0, Math.PI]}>
      <circleGeometry args={[0.16, 3]} />
      <meshStandardMaterial color="#dee2e6" />
    </mesh>
    <mesh position={[0.1, 0.013, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.06, 0.07]} />
      <meshStandardMaterial color="#e03131" />
    </mesh>
  </group>
);
const Carta = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = Math.min(MAPA_PUNTOS.length - 1.001, Math.max(0, (s - 0.4) * 1.05));
  const i = Math.floor(k);
  const u = k - i;
  const [ax, az] = MAPA_PUNTOS[i];
  const [bx, bz] = MAPA_PUNTOS[i + 1];
  const x = ax + (bx - ax) * u;
  const z = az + (bz - az) * u;
  const y = 0.62 + Math.sin(Math.PI * u) * 0.35;
  const p = usePop(Math.round(5.2 * 30), 9);
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 3.6, 3.6], mira: [0, 0.2, 0.1], fov: 46 }}
        fondo="#14213d"
        ambiente={0.3}
        luz={{ pos: [2, 7, 4], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#1d3557" roughness={0.9} />
        </mesh>
        <Mapa />
        {MAPA_PUNTOS.map(([px, pz], j) => (
          <group key={j} position={[px, 0, pz]} scale={0.34}>
            <Humanoide
              pose={{
                ...(j <= i ? SENALA_FRENTE : DE_PIE),
                pos: [0, 0.925, 0],
                rotY: Math.PI / 2,
              }}
              aspecto={ASP[j % 5]}
            />
          </group>
        ))}
        <group position={[x, y, z]} rotation={[0.2, s * 2, 0]}>
          <Sobre />
        </group>
      </Lienzo>
      <Velo alto={640} />
      <Centro top={240}>
        <Etiqueta fondo="#e9c46a">✉️ Nebraska → Boston · 1967</Etiqueta>
        <Sub size={48} color={C.ink}>
          personas en medio:{" "}
          <span style={{ color: C.yellow, fontFamily: MONO }}>
            {Math.min(5, i)}
          </span>
        </Sub>
        <div
          style={{
            marginTop: 10,
            opacity: s >= 5.2 ? 1 : 0,
            scale: interpolate(p, [0, 1], [1.4, 1]),
          }}
        >
          <Etiqueta fondo="#74c0fc" size={46}>
            Milgram: 5.2 en promedio
          </Etiqueta>
        </div>
      </Centro>
      {[1, 2, 3, 4, 5].map((j) => (
        <Sfx
          key={j}
          src="tick.wav"
          at={Math.round((0.4 + j / 1.05) * 30)}
          volume={0.25}
        />
      ))}
    </>
  );
};

// 6 · Ejemplo real: Facebook 2016, 3.57.
const Facebook = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const p = usePop(Math.round(1.6 * 30), 9);
  return (
    <>
      <Globo
        s={s + 5}
        cam={{ pos: [0, 0.4, 10.5], mira: [0, -0.6, 0], fov: 46 }}
        arcos={1}
        red={Math.min(1, s / 1.4)}
      />
      <Velo />
      <Centro top={240}>
        <Sub size={46} color={C.dim}>
          Facebook 2016 · 1,600 millones de usuarios
        </Sub>
        <div
          style={{
            scale: interpolate(p, [0, 1], [1.5, 1]),
            opacity: s >= 1.6 ? 1 : 0.3,
          }}
        >
          <Grande size={200} color={C.yellow}>
            3.57
          </Grande>
        </div>
        <Sub size={44} color={C.ink}>
          personas de por medio
        </Sub>
      </Centro>
      <Sfx src="boom.wav" at={48} volume={0.3} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 3D", voz: "w1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía chisme 3D", voz: "w2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía 100 millones 3D", voz: "w3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto mundo pequeño 3D", voz: "w4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo Milgram 3D", voz: "w5", Comp: Carta, aire: 5 },
  { nombre: "4 Ejemplo Facebook 3D", voz: "w6", Comp: Facebook, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "w7", Comp: Final, aire: 4 },
];

export const TOTAL_MUNDO = linea(S, ESCENAS).total;

export const Mundo: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />
);

/** La Tierra con la cadena de 5 personas, para la miniatura. */
export const MundoMini: React.FC = () => (
  <Globo s={0} cam={CAM_GLOBO} arcos={1} />
);
