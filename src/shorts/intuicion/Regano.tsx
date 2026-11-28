import React, { useLayoutEffect, useMemo, useRef } from "react";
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
import { Humanoide, poseEn, type Pose } from "../../kit/three/Humanoide";
import { Multitud, Sala } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { camaraEn, orbita, temblor } from "../../kit/three/Camara";
import { G, proyectil } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_PRESENTADOR,
  CELEBRA,
  CRUZADO,
  DE_PIE,
  SENALA_FRENTE,
} from "../../kit/three/poses";

// "Regaños que 'funcionan'… y es pura estadística". Historia de Daniel Kahneman (Pensar rápido, pensar despacio,
// cap. 17): instructores de vuelo de la Fuerza Aérea de Israel. Regresión a la media.
// Simulación propia: 100,000 personas con la misma puntería tiran dos veces; de los peores 20 % del primer tiro,
// 89.7 % mejoró; de los mejores 20 %, 89.8 % empeoró. Dardos con tiro parabólico (Three.js).

const S = "regano" as const;
const FONDO = "#10131c";
const VERDE = "#51cf66";
const ROJO = "#ff6b6b";
const DIANA: [number, number, number] = [0, 1.73, -2.4];
const R_DIANA = 0.45;
const MANO: [number, number, number] = [-0.03, 1.55, 0.05];

/** Textura de diana genérica: anillos concéntricos. */
const useDiana = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    const colores = ["#f8f9fa", "#212529", "#1c7ed6", "#e03131", "#fcc419"];
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.arc(256, 256, 256 - i * 25.6, 0, Math.PI * 2);
      g.fillStyle = colores[Math.floor(i / 2)];
      g.fill();
      g.strokeStyle = "#868e96";
      g.lineWidth = 2;
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

/** Dardo (apunta a -z). */
const Dardo: React.FC<{ pos: [number, number, number]; inclina?: number }> = ({
  pos,
  inclina = 0,
}) => (
  <group position={pos} rotation={[inclina, 0, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.09]}>
      <cylinderGeometry args={[0.012, 0.012, 0.16, 10]} />
      <meshStandardMaterial color="#343a40" metalness={0.6} roughness={0.3} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.01]}>
      <coneGeometry args={[0.012, 0.05, 10]} />
      <meshStandardMaterial color="#ced4da" metalness={0.9} roughness={0.2} />
    </mesh>
    {[0, 1].map((k) => (
      <mesh
        key={k}
        position={[0, 0, 0.17]}
        rotation={[0, 0, (k * Math.PI) / 2]}
      >
        <boxGeometry args={[0.08, 0.003, 0.06]} />
        <meshStandardMaterial color="#ff922b" />
      </mesh>
    ))}
  </group>
);

/**
 * Vuelo del dardo desde la mano hasta el punto (dx, dy) de la diana, con gravedad real.
 * Devuelve la posición en el tiempo t (s) desde el lanzamiento y si ya se clavó.
 */
const vuelo = (t: number, dx: number, dy: number, v0 = 8) => {
  const fin: [number, number, number] = [
    DIANA[0] + dx,
    DIANA[1] + dy,
    DIANA[2] + 0.03,
  ];
  const d = Math.hypot(fin[0] - MANO[0], fin[2] - MANO[2]);
  const subir = fin[1] - MANO[1];
  // ángulo que da en el blanco (bisección): y(d) = d·tan a − g·d²/(2·v0²·cos² a)
  let lo = -0.5;
  let hi = 0.9;
  for (let i = 0; i < 40; i++) {
    const a = (lo + hi) / 2;
    const y = d * Math.tan(a) - (G * d * d) / (2 * v0 * v0 * Math.cos(a) ** 2);
    if (y < subir) lo = a;
    else hi = a;
  }
  const a = (lo + hi) / 2;
  const T = d / (v0 * Math.cos(a));
  const tt = Math.max(0, Math.min(t, T));
  const [h, y] = proyectil(tt, v0, a, MANO[1]);
  const k = h / d;
  const vy = v0 * Math.sin(a) - G * tt;
  return {
    pos: [
      MANO[0] + (fin[0] - MANO[0]) * k,
      y,
      MANO[2] + (fin[2] - MANO[2]) * k,
    ] as [number, number, number],
    clavado: t >= T,
    inclina: -Math.atan2(vy, v0 * Math.cos(a)),
    T,
  };
};

type Tiro = { dx: number; dy: number; at: number };

const Pista: React.FC<{
  cam: Camara;
  s: number;
  tiros: Tiro[];
  coach: Pose;
  lanza?: Pose;
  conGente?: boolean;
}> = ({ cam, s, tiros, coach, lanza, conGente = true }) => {
  const tex = useDiana();
  const lanzaPose =
    lanza ??
    poseEn(
      [
        [0, DE_PIE],
        [0.2, SENALA_FRENTE],
      ],
      Math.max(
        0,
        ...tiros.map((t) => (s >= t.at - 0.25 ? s - (t.at - 0.25) : 0)),
      ),
    );
  return (
    <Lienzo
      cam={cam}
      fondo={FONDO}
      ambiente={0.55}
      luz={{ pos: [2, 5, 3], intensidad: 2.2 }}
    >
      <Sala piso="#3b2f2f" pared="#2b3a55" fondo={2.5} ancho={16} />
      {/* tablero y diana */}
      <mesh castShadow position={[DIANA[0], DIANA[1], DIANA[2] - 0.06]}>
        <boxGeometry args={[1.25, 1.25, 0.06]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.7} />
      </mesh>
      <mesh position={[DIANA[0], DIANA[1], DIANA[2] - 0.02]}>
        <circleGeometry args={[R_DIANA, 64]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      {/* línea de tiro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.05, 0.005, 0.35]}>
        <planeGeometry args={[1.2, 0.05]} />
        <meshStandardMaterial color="#f8f9fa" />
      </mesh>
      {tiros.map((t, i) => {
        if (s < t.at) return null;
        const v = vuelo(s - t.at, t.dx, t.dy);
        return (
          <Dardo key={i} pos={v.pos} inclina={v.clavado ? 0.12 : v.inclina} />
        );
      })}
      {conGente ? (
        <>
          <Humanoide
            pose={{ ...lanzaPose, pos: [-0.2, 0.925, 0.25], rotY: Math.PI }}
            aspecto={ASPECTO_CONCURSANTE}
          />
          <Humanoide
            pose={{ ...coach, pos: [0.75, 0.925, -0.3], rotY: -0.9 }}
            aspecto={ASPECTO_PRESENTADOR}
          />
        </>
      ) : null}
    </Lienzo>
  );
};

const Velo: React.FC<{ alto?: number }> = ({ alto = 760 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: `linear-gradient(${FONDO}f2 0%, ${FONDO}bb 60%, transparent)`,
    }}
  />
);

/** Tarjeta de marcador: "tiro N · puntos". */
const Marca: React.FC<{
  n: number;
  pts: number;
  color: string;
  on: boolean;
}> = ({ n, pts, color, on }) => (
  <div
    style={{
      display: "flex",
      gap: 24,
      alignItems: "baseline",
      opacity: on ? 1 : 0.25,
      fontFamily: FONT,
    }}
  >
    <span style={{ fontSize: 46, color: C.dim, fontWeight: 700 }}>
      tiro {n}
    </span>
    <span style={{ fontFamily: MONO, fontSize: 96, fontWeight: 800, color }}>
      {pts}
    </span>
    <span style={{ fontSize: 40, color: C.dim }}>pts</span>
  </div>
);

/** Globo de grito/aplauso en 2D. */
const Globo: React.FC<{ txt: string; color: string; x: number; y: number }> = ({
  txt,
  color,
  x,
  y,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        background: color,
        color: "#10131c",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 58,
        padding: "10px 28px",
        borderRadius: 30,
        rotate: `${-4 + Math.sin(f * 0.9) * 2}deg`,
        boxShadow: "0 8px 30px #0008",
      }}
    >
      {txt}
    </div>
  );
};

const CAM_TIRO: Camara = {
  pos: [-0.55, 1.95, 3.4],
  mira: [0.25, 1.35, -1.0],
  fov: 54,
};
const GRITA = SENALA_FRENTE;

// 1 y 7 · El entrenador grita; el siguiente dardo sale mejor.
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const tiros: Tiro[] = [
    { dx: 0.33, dy: -0.27, at: -5 },
    { dx: 0.03, dy: 0.04, at: 0.9 },
  ];
  const v = vuelo(s - 0.9, 0.03, 0.04);
  const pega = s - 0.9 >= v.T;
  const cam = temblor(
    camaraEn(
      [
        [0, CAM_TIRO],
        [4, { pos: [-0.45, 1.9, 2.9], mira: [0.25, 1.4, -1.1], fov: 52 }],
      ],
      s,
    ),
    s,
    pega ? Math.max(0, 1 - (s - 0.9 - v.T) * 5) * 0.35 : 0,
  );
  return (
    <>
      <Pista cam={cam} s={s} tiros={tiros} coach={GRITA} />
      <Velo />
      <Centro top={230}>
        <Marca n={1} pts={2} color={ROJO} on />
        <Marca n={2} pts={9} color={VERDE} on={pega} />
        <div
          style={{
            marginTop: 10,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 84,
            color: VERDE,
            opacity: pega ? 1 : 0,
          }}
        >
          ¡FUNCIONA!
        </div>
      </Centro>
      <Globo txt="¡¡CONCÉNTRATE!!" color={C.yellow} x={500} y={1500} />
      <Sfx src="whoosh.wav" at={27} volume={0.3} />
      <Sfx src="tick.wav" at={27 + Math.round(v.T * 30)} volume={0.45} />
    </>
  );
};

const Gancho = () => <Portada />;

// 2 · Kahneman y los instructores de vuelo.
const Kahneman = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = orbita([0, 1.3, 0.2], 3.4, 1.9, 0.9 - s * 0.18, 50);
  return (
    <>
      <Pista
        cam={cam}
        s={s}
        tiros={[
          { dx: 0.33, dy: -0.27, at: -5 },
          { dx: 0.03, dy: 0.04, at: -5 },
        ]}
        coach={CRUZADO}
        lanza={DE_PIE}
      />
      <Velo />
      <Centro top={270}>
        <Grande mono={false} size={92} color={C.ink}>
          Daniel Kahneman
        </Grande>
        <Sub size={46} color={C.yellow}>
          y los instructores de vuelo de Israel
        </Sub>
      </Centro>
    </>
  );
};

// 3 · Felicita un buen tiro… y el siguiente sale peor.
const Felicita = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const v1 = vuelo(s - 0.1, 0.0, 0.01);
  const v2 = vuelo(s - 1.9, -0.31, 0.27);
  const pega1 = s - 0.1 >= v1.T;
  const pega2 = s - 1.9 >= v2.T;
  const coach = poseEn(
    [
      [0, DE_PIE],
      [0.5, CELEBRA],
    ],
    pega1 ? s - 0.1 - v1.T : 0,
  );
  const cam = camaraEn(
    [
      [0, { pos: [-1.6, 1.9, 2.8], mira: [0, 1.4, -1.1], fov: 50 }],
      [3.6, { pos: [-1.2, 1.85, 2.3], mira: [0, 1.5, -1.4], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Pista
        cam={cam}
        s={s}
        tiros={[
          { dx: 0.0, dy: 0.01, at: 0.1 },
          { dx: -0.31, dy: 0.27, at: 1.9 },
        ]}
        coach={coach}
      />
      <Velo />
      <Centro top={230}>
        <Marca n={1} pts={10} color={VERDE} on={pega1} />
        <Marca n={2} pts={2} color={ROJO} on={pega2} />
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 64,
            color: ROJO,
            opacity: pega2 ? 1 : 0,
          }}
        >
          felicitó → peor ↓
        </div>
      </Centro>
      {pega1 ? <Globo txt="¡BRAVO! 👏" color={VERDE} x={560} y={1450} /> : null}
      <Sfx src="tick.wav" at={3 + Math.round(v1.T * 30)} volume={0.45} />
      <Sfx src="tick.wav" at={57 + Math.round(v2.T * 30)} volume={0.45} />
    </>
  );
};

// 4 · Nadie cambió: fue suerte (vista de frente a la diana).
const Suerte = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const p = usePop(6, 8);
  const cam = temblor(
    camaraEn(
      [
        [0, { pos: [0, 1.73, -0.4], mira: [0, 1.6, -2.4], fov: 50 }],
        [2.4, { pos: [0, 1.73, -0.9], mira: [0, 1.6, -2.4], fov: 50 }],
      ],
      s,
    ),
    s,
    Math.max(0, 1 - Math.abs(s - 0.3) * 4) * 0.25,
  );
  return (
    <>
      <Pista
        cam={cam}
        s={s}
        tiros={[
          { dx: 0.33, dy: -0.27, at: -5 },
          { dx: 0.03, dy: 0.04, at: -5 },
          { dx: 0.0, dy: 0.01, at: -5 },
          { dx: -0.31, dy: 0.27, at: -5 },
        ]}
        coach={DE_PIE}
        conGente={false}
      />
      <Velo alto={640} />
      <Centro top={250}>
        <Sub size={54} color={C.ink}>
          nadie cambió
        </Sub>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 190,
            color: C.yellow,
            scale: interpolate(p, [0, 1], [1.8, 1]),
            textShadow: "0 8px 30px #000",
          }}
        >
          SUERTE
        </div>
      </Centro>
      <Sfx src="boom.wav" at={6} volume={0.35} />
    </>
  );
};

// ---- Simulación: muchas personas con la misma puntería, dos tiros ----
const N = 400;
const SIM = (() => {
  const r = azar(77);
  const normal = () => {
    const u = Math.max(1e-9, r());
    const v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const t = Array.from({ length: N }).map(() => ({
    a: [normal(), normal()] as [number, number],
    b: [normal(), normal()] as [number, number],
  }));
  const d = t.map((x) => Math.hypot(...x.a));
  const orden = [...d].sort((x, y) => x - y);
  const q20 = orden[Math.floor(N * 0.2)];
  const q80 = orden[Math.floor(N * 0.8)];
  return t.map((x, i) => ({
    ...x,
    grupo: d[i] >= q80 ? "peor" : d[i] <= q20 ? "mejor" : "medio",
  }));
})();
const ESCALA = 1.1; // metros por desviación estándar en la diana gigante
const MEDIA_R = 1.2533 * ESCALA; // distancia media de una normal 2D (σ·√(π/2))

const Puntos: React.FC<{ k: number; mostrarGrupos: boolean }> = ({
  k,
  mostrarGrupos,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    SIM.forEach((p, i) => {
      const x = (p.a[0] + (p.b[0] - p.a[0]) * k) * ESCALA;
      const z = (p.a[1] + (p.b[1] - p.a[1]) * k) * ESCALA;
      m.makeTranslation(x, 0.06, z);
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(
        i,
        c.set(
          !mostrarGrupos
            ? "#dee2e6"
            : p.grupo === "peor"
              ? ROJO
              : p.grupo === "mejor"
                ? VERDE
                : "#495057",
        ),
      );
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor)
      ref.current!.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} castShadow>
      <sphereGeometry args={[0.06, 12, 8]} />
      <meshStandardMaterial roughness={0.4} />
    </instancedMesh>
  );
};

const Campo: React.FC<{
  s: number;
  k: number;
  grupos: boolean;
  anillo?: number;
}> = ({ s, k, grupos, anillo = 0 }) => {
  const tex = useDiana();
  return (
    <Lienzo
      cam={orbita([0, 0, 0.4], 7.6, 9.2, 0.2 + s * 0.05, 46)}
      fondo={FONDO}
      ambiente={0.6}
    >
      <Sala piso="#1f2433" pared="#161a26" ancho={40} fondo={12} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[3.6, 96]} />
        <meshStandardMaterial
          map={tex}
          roughness={0.9}
          transparent
          opacity={0.55}
        />
      </mesh>
      {anillo > 0 ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[MEDIA_R - 0.05, MEDIA_R + 0.05, 96]} />
          <meshBasicMaterial color={C.yellow} transparent opacity={anillo} />
        </mesh>
      ) : null}
      <Puntos k={k} mostrarGrupos={grupos} />
      <group position={[0, 0, -6.5]}>
        <Multitud filas={3} columnas={22} sep={0.6} semilla={5} />
      </group>
    </Lienzo>
  );
};

/** Barra 2D horizontal. */
const Barra: React.FC<{ txt: string; v: number; color: string; p: number }> = ({
  txt,
  v,
  color,
  p,
}) => (
  <div style={{ width: 860, fontFamily: FONT }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: 42,
        fontWeight: 800,
        color,
      }}
    >
      <span>{txt}</span>
      <span style={{ fontFamily: MONO }}>{Math.round(v * p)} %</span>
    </div>
    <div
      style={{
        height: 34,
        background: "#ffffff22",
        borderRadius: 17,
        marginTop: 6,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${v * p}%`,
          height: "100%",
          background: color,
          borderRadius: 17,
        }}
      />
    </div>
  </div>
);

// 5 · Cien mil personas, misma puntería, sin regaños.
const CienMil = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = interpolate(f, [70, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = interpolate(f, [80, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Campo s={s} k={k} grupos={f >= 30} />
      <Velo alto={880} />
      <Centro top={220}>
        <Sub size={46} color={C.dim}>
          {f < 70 ? "tiro 1 · sin regaños" : "tiro 2 · sin regaños"}
        </Sub>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 26,
            marginTop: 18,
            background: `${FONDO}dd`,
            borderRadius: 30,
            padding: "22px 30px",
          }}
        >
          <Barra txt="los peores que mejoraron" v={89.7} color={ROJO} p={p} />
          <Barra
            txt="los mejores que empeoraron"
            v={89.8}
            color={VERDE}
            p={p}
          />
          <div
            style={{
              fontFamily: MONO,
              fontSize: 28,
              color: C.dim,
              textAlign: "center",
            }}
          >
            simulación de 100,000 · se muestran 400
          </div>
        </div>
      </Centro>
      <Sfx src="whoosh.wav" at={70} volume={0.3} />
    </>
  );
};

// 6 · Regresión a la media: casi todos caen cerca del promedio.
const Media = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const anillo = interpolate(f, [30, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Campo s={s + 6} k={1} grupos anillo={anillo} />
      <Velo alto={760} />
      <Centro top={250}>
        <Grande mono={false} size={88} color={C.ink}>
          vuelve al <span style={{ color: C.yellow }}>promedio</span>
        </Grande>
        <Sub size={46} color={C.dim}>
          regresión a la media
        </Sub>
      </Centro>
      <Sfx src="ding.wav" at={40} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "Grita y mejora 3D", voz: "g1", Comp: Gancho, aire: 5 },
  { nombre: "Kahneman 3D", voz: "g2", Comp: Kahneman, aire: 5 },
  { nombre: "Felicita y empeora 3D", voz: "g3", Comp: Felicita, aire: 6 },
  { nombre: "Suerte", voz: "g4", Comp: Suerte, aire: 6 },
  { nombre: "Simulación 3D", voz: "g5", Comp: CienMil, aire: 8 },
  { nombre: "Regresión a la media 3D", voz: "g6", Comp: Media, aire: 8 },
  { nombre: "Final", voz: "g7", Comp: Final, aire: 4 },
];

export const TOTAL_REGANO = linea(S, ESCENAS).total;

export const Regano: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={C.yellow} />
);

/** Entrenador gritando junto a la diana, para la miniatura. */
export const ReganoMini: React.FC = () => (
  <Pista
    cam={{ pos: [-0.5, 1.9, 3.2], mira: [0.25, 1.2, -1.0], fov: 54 }}
    s={5}
    tiros={[
      { dx: 0.33, dy: -0.27, at: 0 },
      { dx: 0.03, dy: 0.04, at: 0 },
    ]}
    coach={GRITA}
  />
);
