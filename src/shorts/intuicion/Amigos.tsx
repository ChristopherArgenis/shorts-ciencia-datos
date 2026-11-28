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
import { Reflector } from "../../kit/three/Escenario";
import { camaraEn, orbita, temblor } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import R from "../../datos/red-amigos.json";

// "Tus amigos tienen más amigos que tú" (paradoja de la amistad, Feld 1991). Simulación propia
// (scripts/ml/red_amigos.py): red de 1,000 personas con enlace preferencial; 89.2 % tiene menos amigos que el
// promedio de sus amigos; promedio 4 contra 14; la persona más popular tiene 119 amigos. Red en 3D (Three.js).

const S = "amigos" as const;
const FONDO = "#0a0f1e";
const AZUL = "#4dabf7";
const ORO = "#ffd43b";
const NODOS = R.nodos as [number, number, number][];
const ARISTAS = R.aristas as [number, number][];
const N = NODOS.length;
const TU = R.tu;
const POP = R.popular;
const VECINOS: number[][] = (() => {
  const v: number[][] = Array.from({ length: N }, () => []);
  for (const [a, b] of ARISTAS) {
    v[a].push(b);
    v[b].push(a);
  }
  return v;
})();
const PROM_AMIGOS = VECINOS.map(
  (v) => v.reduce((s, j) => s + NODOS[j][2], 0) / v.length,
);
const MENOS = NODOS.map((n, i) => n[2] < PROM_AMIGOS[i]);
const AMIGOS_TU = VECINOS[TU];
const AMIGOS_POP = [...VECINOS[POP]].sort(
  (a, b) =>
    Math.hypot(NODOS[a][0] - NODOS[POP][0], NODOS[a][1] - NODOS[POP][1]) -
    Math.hypot(NODOS[b][0] - NODOS[POP][0], NODOS[b][1] - NODOS[POP][1]),
);
const P = (i: number): [number, number, number] => [
  NODOS[i][0],
  0,
  NODOS[i][1],
];

/** Personas (cuerpo + cabeza) en las posiciones de la red; alto y color por persona. */
const Gente: React.FC<{
  alto: (i: number) => number;
  color: (i: number) => string;
}> = ({ alto, color }) => {
  const cuerpos = useRef<THREE.InstancedMesh>(null);
  const cabezas = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    const q = new THREE.Quaternion();
    for (let i = 0; i < N; i++) {
      const h = Math.max(0.01, alto(i));
      const [x, , z] = P(i);
      m.compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(1, h, 1));
      cuerpos.current!.setMatrixAt(i, m);
      cuerpos.current!.setColorAt(i, c.set(color(i)));
      m.compose(
        new THREE.Vector3(x, h + 0.09, z),
        q,
        new THREE.Vector3(1, 1, 1).multiplyScalar(Math.min(1, h * 2)),
      );
      cabezas.current!.setMatrixAt(i, m);
      cabezas.current!.setColorAt(i, c.set("#f1c7a5"));
    }
    for (const im of [cuerpos.current!, cabezas.current!]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  });
  return (
    <group>
      <instancedMesh ref={cuerpos} args={[undefined, undefined, N]} castShadow>
        <cylinderGeometry args={[0.05, 0.075, 1, 10]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={cabezas} args={[undefined, undefined, N]}>
        <sphereGeometry args={[0.08, 12, 8]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  );
};

/** Todas las amistades como líneas finas sobre el piso. */
const Red: React.FC<{ opacidad: number }> = ({ opacidad }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v = new Float32Array(ARISTAS.length * 6);
    ARISTAS.forEach(([a, b], k) => {
      v.set(
        [NODOS[a][0], 0.03, NODOS[a][1], NODOS[b][0], 0.03, NODOS[b][1]],
        k * 6,
      );
    });
    g.setAttribute("position", new THREE.BufferAttribute(v, 3));
    return g;
  }, []);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#748ffc" transparent opacity={opacidad} />
    </lineSegments>
  );
};

/** Amistad resaltada: barra brillante entre dos personas (crece de a hacia b con `k`). */
const Enlace: React.FC<{
  a: number;
  b: number;
  color: string;
  k?: number;
  grosor?: number;
}> = ({ a, b, color, k = 1, grosor = 0.05 }) => {
  const [ax, , az] = P(a);
  const [bx, , bz] = P(b);
  const dx = (bx - ax) * k;
  const dz = (bz - az) * k;
  const largo = Math.hypot(dx, dz);
  if (largo < 1e-3) return null;
  return (
    <mesh
      position={[ax + dx / 2, 0.08, az + dz / 2]}
      rotation={[0, -Math.atan2(dz, dx), 0]}
    >
      <boxGeometry args={[largo, grosor, grosor]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
};

/** Etiqueta flotante (sprite que siempre mira a la cámara). */
const Etiqueta: React.FC<{
  i: number;
  txt: string;
  color: string;
  alto?: number;
  tam?: number;
}> = ({ i, txt, color, alto = 1.3, tam = 0.9 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(8, 8, 240, 112, 40);
    g.fill();
    g.fillStyle = "#0a0f1e";
    g.font = "bold 80px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(txt, 128, 70);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [txt, color]);
  const [x, , z] = P(i);
  return (
    <sprite position={[x, alto, z]} scale={[tam, tam / 2, 1]}>
      <spriteMaterial map={tex} depthTest={false} />
    </sprite>
  );
};

const Escena: React.FC<{
  cam: Camara;
  children: React.ReactNode;
  luz?: boolean;
}> = ({ cam, children, luz }) => (
  <Lienzo
    cam={cam}
    fondo={FONDO}
    ambiente={0.6}
    luz={{ pos: [3, 9, 4], intensidad: 1.6 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[11, 64]} />
      <meshStandardMaterial color="#141b33" roughness={0.9} />
    </mesh>
    {luz ? (
      <Reflector
        pos={[NODOS[POP][0], 9, NODOS[POP][1] + 1]}
        objetivo={P(POP)}
        color="#fff3bf"
        intensidad={80}
      />
    ) : null}
    {children}
  </Lienzo>
);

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

const ALTO_NORMAL = () => 0.3;
const GRIS = "#5c6784";

// Cámara que encuadra a "tú" y sus 3 amigos.
const CENTRO_TU = (() => {
  const ids = [TU, ...AMIGOS_TU];
  const x = ids.reduce((s, i) => s + NODOS[i][0], 0) / ids.length;
  const z = ids.reduce((s, i) => s + NODOS[i][1], 0) / ids.length;
  const r = Math.max(
    ...ids.map((i) => Math.hypot(NODOS[i][0] - x, NODOS[i][1] - z)),
  );
  return { x, z, r };
})();
const CAM_TU: Camara = {
  pos: [
    CENTRO_TU.x,
    1.6 + CENTRO_TU.r * 3.4,
    CENTRO_TU.z + 1.4 + CENTRO_TU.r * 3.0,
  ],
  mira: [CENTRO_TU.x, 0.2, CENTRO_TU.z - CENTRO_TU.r * 0.5],
  fov: 50,
};
const CAM_RED: Camara = { pos: [0, 15, 13], mira: [0, 0, -1.2], fov: 50 };

const TuYAmigos: React.FC<{ cam: Camara }> = ({ cam }) => (
  <Escena cam={cam}>
    <Red opacidad={0.18} />
    <Gente
      alto={(i) => (i === TU || AMIGOS_TU.includes(i) ? 0.75 : 0.25)}
      color={(i) => (i === TU ? ORO : AMIGOS_TU.includes(i) ? AZUL : "#3d4766")}
    />
    {AMIGOS_TU.map((j) => (
      <Enlace key={j} a={TU} b={j} color={ORO} grosor={0.09} />
    ))}
    <Etiqueta i={TU} txt="TÚ" color={ORO} />
    {AMIGOS_TU.map((j) => (
      <Etiqueta key={j} i={j} txt={String(NODOS[j][2])} color={AZUL} />
    ))}
  </Escena>
);

const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_TU],
      [
        5,
        {
          ...CAM_TU,
          pos: [CAM_TU.pos[0] + 0.6, CAM_TU.pos[1] - 0.4, CAM_TU.pos[2] - 0.6],
        },
      ],
    ],
    s,
  );
  return (
    <>
      <TuYAmigos cam={cam} />
      <Velo />
      <Centro top={250}>
        <div
          style={{
            display: "flex",
            gap: 50,
            alignItems: "baseline",
            fontFamily: FONT,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 46, color: C.dim, fontWeight: 700 }}>
              tú
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 170,
                fontWeight: 800,
                color: ORO,
                lineHeight: 1,
              }}
            >
              3
            </div>
          </div>
          <div style={{ fontSize: 70, color: C.dim, fontWeight: 800 }}>vs</div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 46, color: C.dim, fontWeight: 700 }}>
              tus amigos
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 170,
                fontWeight: 800,
                color: AZUL,
                lineHeight: 1,
              }}
            >
              14
            </div>
          </div>
        </div>
        <Sub size={42} color={C.dim}>
          amigos en promedio
        </Sub>
      </Centro>
    </>
  );
};

const Gancho = () => <Portada />;

// 2 · La cámara se aleja: la red completa sube del piso.
const RedCompleta = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_TU],
      [1.6, CAM_RED],
    ],
    s,
  );
  return (
    <>
      <Escena cam={cam}>
        <Red
          opacidad={interpolate(f, [10, 50], [0.18, 0.4], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
        <Gente
          alto={(i) =>
            i === TU
              ? 0.55
              : 0.55 *
                resorte(
                  s - 0.4 - (Math.hypot(NODOS[i][0], NODOS[i][1]) / 7) * 0.6,
                )
          }
          color={(i) => (i === TU ? ORO : GRIS)}
        />
        <Etiqueta i={TU} txt="TÚ" color={ORO} alto={1.6} tam={1.4} />
      </Escena>
      <Velo alto={640} />
      <Centro top={250}>
        <Grande size={150} color={C.ink}>
          1,000
        </Grande>
        <Sub size={48}>personas y sus amistades</Sub>
      </Centro>
      <Sfx src="whoosh.wav" at={4} volume={0.3} />
    </>
  );
};

/** Alto de torre según los amigos (raíz cuadrada para que quepa el más popular). */
const torre = (i: number) => 0.2 + Math.sqrt(NODOS[i][2]) * 0.34;
const colorTorre = (g: number) =>
  g >= 30 ? "#ff6b6b" : g >= 10 ? "#ff922b" : g >= 5 ? "#ffd43b" : GRIS;
const BINS: [string, (g: number) => boolean][] = [
  ["2", (g) => g <= 2],
  ["3", (g) => g === 3],
  ["4–9", (g) => g >= 4 && g <= 9],
  ["10–29", (g) => g >= 10 && g <= 29],
  ["30+", (g) => g >= 30],
];
const CUENTAS = BINS.map(([, ok]) => NODOS.filter((n) => ok(n[2])).length);

// 3 · Casi todos tienen 2 o 3 amigos; unos pocos, muchísimos.
const Torres = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = resorte(s - 0.2, 1.6, 3);
  const cam = orbita([0, 0.5, -0.5], 15.5, 9.5, 0.15 + s * 0.08, 50);
  return (
    <>
      <Escena cam={cam}>
        <Red opacidad={0.3} />
        <Gente
          alto={(i) => 0.55 + (torre(i) - 0.55) * k}
          color={(i) => colorTorre(NODOS[i][2])}
        />
      </Escena>
      <Velo alto={820} />
      <Centro top={220}>
        <Sub size={44} color={C.dim}>
          personas según sus amigos
        </Sub>
        <div
          style={{
            display: "flex",
            gap: 22,
            alignItems: "flex-end",
            height: 300,
            marginTop: 50,
          }}
        >
          {BINS.map(([t], i) => {
            const h = (CUENTAS[i] / Math.max(...CUENTAS)) * 230 * k;
            const color =
              i === 0 || i === 1
                ? GRIS
                : i === 2
                  ? "#ffd43b"
                  : i === 3
                    ? "#ff922b"
                    : "#ff6b6b";
            return (
              <div
                key={t}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: 150,
                }}
              >
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 34,
                    color: C.ink,
                    fontWeight: 700,
                  }}
                >
                  {CUENTAS[i]}
                </div>
                <div
                  style={{
                    width: 110,
                    height: Math.max(4, h),
                    background: color,
                    borderRadius: 10,
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 34,
                    color: C.dim,
                    fontWeight: 700,
                    marginTop: 6,
                  }}
                >
                  {t}
                </div>
              </div>
            );
          })}
        </div>
      </Centro>
    </>
  );
};

// 4 · El popular aparece en 119 listas.
const Popular = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const n = Math.min(
    AMIGOS_POP.length,
    Math.floor(
      interpolate(f, [12, 90], [0, AMIGOS_POP.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  const [px, , pz] = P(POP);
  const cam = temblor(
    camaraEn(
      [
        [0, { pos: [px, 12, pz + 7], mira: [px, 0, pz - 1.2], fov: 50 }],
        [
          3.5,
          { pos: [px + 0.6, 14, pz + 8.5], mira: [px, 0, pz - 1.5], fov: 52 },
        ],
      ],
      s,
    ),
    s,
    Math.max(0, 1 - Math.abs(s - 0.4) * 4) * 0.3,
  );
  return (
    <>
      <Escena cam={cam} luz>
        <Red opacidad={0.22} />
        <Gente
          alto={(i) => (i === POP ? torre(i) : 0.25)}
          color={(i) =>
            i === POP
              ? "#ff6b6b"
              : AMIGOS_POP.slice(0, n).includes(i)
                ? AZUL
                : GRIS
          }
        />
        {AMIGOS_POP.slice(0, n).map((j) => (
          <Enlace key={j} a={POP} b={j} color="#ffa8a8" grosor={0.035} />
        ))}
        <Etiqueta
          i={POP}
          txt={String(n)}
          color="#ff6b6b"
          alto={torre(POP) + 0.8}
          tam={1.6}
        />
      </Escena>
      <Velo alto={700} />
      <Centro top={250}>
        <Grande size={96} color={C.ink}>
          en <span style={{ color: "#ff6b6b" }}>{n}</span> listas
        </Grande>
        <Sub size={46} color={C.dim}>
          la persona más popular
        </Sub>
      </Centro>
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx key={i} src="tick.wav" at={12 + i * 10} volume={0.25} />
      ))}
    </>
  );
};

// 5 · Al promediar a tus amigos, los populares cuentan muchas veces: 4 → 14.
const Promedio = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const v = interpolate(f, [25, 85], [R.prom_grado, R.prom_amigos], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cam = orbita([0, 0.5, -0.5], 15.5, 10, 0.9 + s * 0.08, 50);
  return (
    <>
      <Escena cam={cam}>
        <Red opacidad={0.3} />
        <Gente alto={(i) => torre(i)} color={(i) => colorTorre(NODOS[i][2])} />
      </Escena>
      <Velo alto={820} />
      <Centro top={230}>
        <div
          style={{
            background: `${FONDO}dd`,
            borderRadius: 30,
            padding: "18px 40px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 30,
              alignItems: "baseline",
              fontFamily: FONT,
            }}
          >
            <span
              style={{
                fontSize: 46,
                color: C.dim,
                fontWeight: 700,
                width: 380,
              }}
            >
              cada persona
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 110,
                color: ORO,
                fontWeight: 800,
              }}
            >
              {R.prom_grado.toFixed(0)}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: 30,
              alignItems: "baseline",
              fontFamily: FONT,
            }}
          >
            <span
              style={{
                fontSize: 46,
                color: C.dim,
                fontWeight: 700,
                width: 380,
              }}
            >
              sus amigos
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 110,
                color: AZUL,
                fontWeight: 800,
              }}
            >
              {Math.round(v)}
            </span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 30, color: C.dim }}>
            amigos en promedio · simulación
          </div>
        </div>
      </Centro>
    </>
  );
};

// 6 · El 89 % tiene menos amigos que sus amigos.
const Ochenta = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const p = usePop(24, 9);
  const k = interpolate(f, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const cam = camaraEn(
    [
      [0, CAM_RED],
      [4, { pos: [0, 13.5, 11.5], mira: [0, 0, -1.2], fov: 50 }],
    ],
    s,
  );
  return (
    <>
      <Escena cam={cam}>
        <Red opacidad={0.25} />
        <Gente
          alto={ALTO_NORMAL}
          color={(i) => {
            const orden = Math.hypot(NODOS[i][0], NODOS[i][1]) / 8;
            if (orden > k) return GRIS;
            return MENOS[i] ? AZUL : "#343a52";
          }}
        />
      </Escena>
      <Velo alto={700} />
      <Centro top={240}>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 210,
            color: AZUL,
            lineHeight: 1,
            scale: interpolate(p, [0, 1], [1.6, 1]),
            opacity: f >= 24 ? 1 : 0,
          }}
        >
          {Math.round(R.pct)} %
        </div>
        <Sub size={46} color={C.ink}>
          tiene menos amigos que sus amigos
        </Sub>
        <div
          style={{ fontFamily: MONO, fontSize: 30, color: C.dim, marginTop: 6 }}
        >
          simulación · 1,000 personas
        </div>
      </Centro>
      <Sfx src="boom.wav" at={24} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "Tú y tus amigos 3D", voz: "a1", Comp: Gancho, aire: 5 },
  { nombre: "Red completa 3D", voz: "a2", Comp: RedCompleta, aire: 5 },
  { nombre: "Torres 3D", voz: "a3", Comp: Torres, aire: 6 },
  { nombre: "119 listas 3D", voz: "a4", Comp: Popular, aire: 8 },
  { nombre: "4 contra 14 3D", voz: "a5", Comp: Promedio, aire: 6 },
  { nombre: "89 % 3D", voz: "a6", Comp: Ochenta, aire: 8 },
  { nombre: "Final", voz: "a7", Comp: Final, aire: 5 },
];

export const TOTAL_AMIGOS = linea(S, ESCENAS).total;

export const Amigos: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={AZUL} />
);

/** "Tú" y tus 3 amigos con sus números, para la miniatura. */
export const AmigosMini: React.FC = () => <TuYAmigos cam={CAM_TU} />;
