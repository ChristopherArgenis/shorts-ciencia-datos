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
import { Humanoide, poseEn, type Aspecto } from "../../kit/three/Humanoide";
import { Multitud } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { camaraEn } from "../../kit/three/Camara";
import { rebote, resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  CRUZADO,
  PREOCUPADO,
} from "../../kit/three/poses";

// "Tu autobús pasa cada 10 min… y esperas 10" — paradoja de la inspección.
// Verificado con simulación: autobuses exactos cada 10 min → espera media 5 min; al azar con media 10 → 10 min.
// Salones (ilustrativo): 4 grupos de 10 y 1 de 60 → grupo promedio 20, el alumno promedio está en uno de 40
// (paradoja del tamaño de clase, Feld y Grofman 1977). Plantilla de 5 bloques, ~27 s.
// v2: sombras, paleta saturada (sin pasteles), autobuses detallados y canicas en la analogía.

const S = "autobus" as const;
const CIELO = "#3a86c8";
const PASAJERA: Aspecto = {
  ...ASPECTO_CONCURSANTE,
  peinado: "coleta",
  cabello: "#3b2414",
  torso: "#d6336c",
};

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

/** Caja de esquinas redondeadas (perfil extruido). */
const useCajaRedonda = (
  largo: number,
  alto: number,
  ancho: number,
  r: number,
) =>
  useMemo(() => {
    const s = new THREE.Shape();
    const x = largo / 2;
    const y = alto / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.quadraticCurveTo(x, -y, x, -y + r);
    s.lineTo(x, y - r);
    s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y);
    s.quadraticCurveTo(-x, y, -x, y - r);
    s.lineTo(-x, -y + r);
    s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: ancho - 0.08,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 4,
      curveSegments: 10,
    });
    g.translate(0, 0, -(ancho - 0.08) / 2);
    g.computeVertexNormals();
    return g;
  }, [largo, alto, ancho, r]);

/** Autobús urbano (mira a +x): carrocería redondeada, ventanas con marcos, puerta, faros, defensas y ruedas. */
const Bus: React.FC<{ color?: string; ruta?: string }> = ({
  color = "#e03131",
  ruta = "10",
}) => {
  const cuerpo = useCajaRedonda(2.7, 1.15, 0.98, 0.18);
  const letrero = useMemo(
    () =>
      lienzo(256, 64, (g) => {
        g.fillStyle = "#111";
        g.fillRect(0, 0, 256, 64);
        g.fillStyle = "#ffa94d";
        g.font = "bold 44px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(`${ruta} CENTRO`, 128, 34);
      }),
    [ruta],
  );
  const vidrio = (
    <meshPhysicalMaterial
      color="#14202e"
      roughness={0.08}
      metalness={0.3}
      clearcoat={1}
    />
  );
  return (
    <group>
      <mesh castShadow receiveShadow geometry={cuerpo} position={[0, 0.82, 0]}>
        <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[2.74, 0.1, 1.0]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[-0.2, 1.44, 0]}>
        <boxGeometry args={[1.6, 0.1, 0.7]} />
        <meshStandardMaterial color="#adb5bd" roughness={0.5} />
      </mesh>
      {[1, -1].map((lado) =>
        [-0.95, -0.5, -0.05, 0.4].map((x) => (
          <mesh key={`${lado}${x}`} position={[x, 1.0, 0.5 * lado]}>
            <boxGeometry args={[0.38, 0.38, 0.02]} />
            {vidrio}
          </mesh>
        )),
      )}
      <mesh position={[1.39, 0.98, 0]}>
        <boxGeometry args={[0.02, 0.5, 0.86]} />
        {vidrio}
      </mesh>
      <mesh position={[1.4, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.7, 0.16]} />
        <meshBasicMaterial map={letrero} />
      </mesh>
      <mesh position={[0.95, 0.78, 0.5]}>
        <boxGeometry args={[0.36, 0.86, 0.02]} />
        {vidrio}
      </mesh>
      {[0.32, -0.32].map((z) => (
        <mesh key={z} position={[1.42, 0.48, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 16]} />
          <meshStandardMaterial
            color="#fff9db"
            emissive="#ffe066"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
      {[1.42, -1.42].map((x) => (
        <mesh key={x} castShadow position={[x, 0.32, 0]}>
          <boxGeometry args={[0.08, 0.14, 1.02]} />
          <meshStandardMaterial color="#343a40" roughness={0.6} />
        </mesh>
      ))}
      {[
        [0.85, 0.5],
        [0.85, -0.5],
        [-0.85, 0.5],
        [-0.85, -0.5],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.24, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 24]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.085 * Math.sign(z), 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.01, 16]} />
            <meshStandardMaterial
              color="#ced4da"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Letrero de la parada: "cada 10 min". */
const Letrero: React.FC = () => {
  const t = useMemo(
    () =>
      lienzo(256, 256, (g) => {
        g.fillStyle = "#1864ab";
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.font = "bold 100px sans-serif";
        g.fillText("🚌", 128, 110);
        g.font = "bold 44px sans-serif";
        g.fillText("cada 10 min", 128, 200);
      }),
    [],
  );
  return (
    <group position={[-0.7, 0, 0.6]}>
      <mesh castShadow position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.2, 10]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 2.25, 0.03]}>
        <boxGeometry args={[0.7, 0.7, 0.03]} />
        <meshStandardMaterial map={t} />
      </mesh>
    </group>
  );
};

const EDIFICIOS = [
  "#c8553d",
  "#2a9d8f",
  "#e9c46a",
  "#264653",
  "#f28f3b",
  "#6c757d",
];

/** La parada: banqueta, calle, techo y la pasajera esperando. */
const Parada: React.FC<{
  cam: Camara;
  pose?: ReturnType<typeof poseEn>;
  buses?: number[];
  gente?: number;
}> = ({ cam, pose = CRUZADO, buses = [], gente = 0 }) => (
  <Lienzo
    cam={cam}
    fondo={CIELO}
    ambiente={0.32}
    luz={{ pos: [3.5, 7, 4], intensidad: 4 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.2]}>
      <planeGeometry args={[40, 2.6]} />
      <meshStandardMaterial color="#3d4248" roughness={0.9} />
    </mesh>
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh
        key={i}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-13 + i * 2, 0.005, 2.2]}
      >
        <planeGeometry args={[0.9, 0.08]} />
        <meshStandardMaterial color="#f1f3f5" />
      </mesh>
    ))}
    <mesh receiveShadow castShadow position={[0, 0.06, -0.6]}>
      <boxGeometry args={[40, 0.12, 3]} />
      <meshStandardMaterial color="#adb5bd" roughness={0.9} />
    </mesh>
    {[-6, -3.5, -1, 1.5, 4, 6.5].map((x, i) => (
      <mesh
        key={i}
        castShadow
        receiveShadow
        position={[x, 1.6 + (i % 3) * 0.6, -3.2]}
      >
        <boxGeometry args={[2.2, 3.2 + (i % 3) * 1.2, 1]} />
        <meshStandardMaterial color={EDIFICIOS[i]} roughness={0.8} />
      </mesh>
    ))}
    <group position={[0.3, 0.12, -0.6]}>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} castShadow position={[x, 1.1, -0.5]}>
          <boxGeometry args={[0.06, 2.2, 0.06]} />
          <meshStandardMaterial color="#343a40" />
        </mesh>
      ))}
      <mesh castShadow position={[0, 2.2, -0.1]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[2.2, 0.06, 1.2]} />
        <meshStandardMaterial color="#1c7ed6" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.1, -0.55]}>
        <boxGeometry args={[1.8, 1.6, 0.03]} />
        <meshPhysicalMaterial color="#a5d8ff" transparent opacity={0.3} />
      </mesh>
    </group>
    <Letrero />
    <Humanoide
      pose={{ ...pose, pos: [0.1, 1.045, 0.2], rotY: 0.5 }}
      aspecto={PASAJERA}
    />
    {gente > 0 ? (
      <group position={[1.4, 0.12, -0.2]}>
        <Multitud
          filas={Math.ceil(gente / 5)}
          columnas={5}
          sep={0.42}
          semilla={4}
        />
      </group>
    ) : null}
    {buses.map((x, i) => (
      <group key={i} position={[x, 0, 2.2]}>
        <Bus color={i % 2 ? "#1971c2" : "#e03131"} />
      </group>
    ))}
  </Lienzo>
);

const Velo: React.FC<{ alto?: number }> = ({ alto = 720 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: "linear-gradient(#0b1630ee 0%, #0b1630aa 55%, transparent)",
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
      color: "#0b1630",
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

const CAM_PARADA: Camara = {
  pos: [0.4, 1.9, 6.6],
  mira: [0.2, 1.2, 0],
  fov: 50,
};

// 1 · Gancho (y cierre)
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_PARADA],
      [5, { pos: [0.3, 1.8, 5.8], mira: [0.1, 1.25, 0], fov: 48 }],
    ],
    s,
  );
  return (
    <>
      <Parada
        cam={cam}
        pose={poseEn(
          [
            [0, CRUZADO],
            [2, PREOCUPADO],
          ],
          s,
        )}
      />
      <Velo />
      <Centro top={240}>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 170,
            color: C.ink,
            lineHeight: 1,
          }}
        >
          ⏱ 10:00
        </div>
        <Sub size={54} color={C.ink}>
          esperas <span style={{ color: "#ff6b6b" }}>10</span>, no{" "}
          <span style={{ color: "#51cf66" }}>5</span>
        </Sub>
      </Centro>
    </>
  );
};
const Gancho = () => <Portada />;

// 2-3 · Analogía: regla a lo largo de la pantalla con huecos grandes y chicos; caen canicas.
const MARCAS = [0, 0.4, 2.6, 3.0, 3.3, 5.8, 6.1, 6.5, 8.6];
const L = 0.44;
const Z0 = -1.9;
const zDe = (u: number) => Z0 + u * L;
const huecoDe = (u: number) => {
  for (let i = 0; i < MARCAS.length - 1; i++)
    if (u >= MARCAS[i] && u < MARCAS[i + 1]) return i;
  return -1;
};
const grande = (i: number) => MARCAS[i + 1] - MARCAS[i] > 1.5;
const CANICAS = (() => {
  const r = azar(12);
  const colores = [
    "#e03131",
    "#1971c2",
    "#2f9e44",
    "#f08c00",
    "#9c36b5",
    "#0c8599",
  ];
  return Array.from({ length: 28 }, (_, i) => {
    const u = r() * MARCAS[MARCAS.length - 1];
    const h = huecoDe(u);
    const a = MARCAS[h] + 0.12;
    const b = MARCAS[h + 1] - 0.12;
    return {
      u: Math.min(b, Math.max(a, u)),
      x: r() * 0.6 - 0.3,
      t: 0.15 + i * 0.1,
      color: colores[i % colores.length],
    };
  });
})();

const Regla: React.FC<{ canicas?: boolean }> = ({ canicas = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.0, 5.6, 2.3], mira: [0, 0, 0.05], fov: 50 }],
      [3, { pos: [0.0, 5.2, 2.1], mira: [0, 0, 0.05], fov: 50 }],
    ],
    s,
  );
  const caidas = canicas ? CANICAS.filter((c) => s >= c.t + 0.5) : [];
  const cuenta = new Map<number, number>();
  caidas.forEach((c) =>
    cuenta.set(huecoDe(c.u), (cuenta.get(huecoDe(c.u)) ?? 0) + 1),
  );
  const enGrandes = caidas.filter((c) => grande(huecoDe(c.u))).length;
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b263b"
        ambiente={0.3}
        luz={{ pos: [2.5, 6, 3], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#415a77" roughness={0.8} />
        </mesh>
        {MARCAS.slice(0, -1).map((m, i) => {
          const largo = (MARCAS[i + 1] - m) * L;
          const lleno = Math.min(1, (cuenta.get(i) ?? 0) / 4);
          return (
            <mesh
              key={i}
              receiveShadow
              position={[0, 0.02, zDe(m) + largo / 2]}
            >
              <boxGeometry args={[0.9, 0.04, largo - 0.03]} />
              <meshStandardMaterial
                color={grande(i) ? "#1c7ed6" : "#e03131"}
                emissive={grande(i) ? "#1c7ed6" : "#000"}
                emissiveIntensity={lleno * 0.5}
                roughness={0.5}
              />
            </mesh>
          );
        })}
        {MARCAS.map((m, i) => (
          <group
            key={i}
            position={[0.62, 0, zDe(m)]}
            scale={0.14}
            rotation={[0, Math.PI / 2, 0]}
          >
            <Bus color={i % 2 ? "#1971c2" : "#e03131"} />
          </group>
        ))}
        {MARCAS.map((m, i) => (
          <mesh key={`s${i}`} castShadow position={[0, 0.06, zDe(m)]}>
            <boxGeometry args={[0.95, 0.08, 0.025]} />
            <meshStandardMaterial color="#f8f9fa" />
          </mesh>
        ))}
        {canicas
          ? CANICAS.map((c, i) => {
              const dt = s - c.t;
              if (dt < 0) return null;
              const y = 0.065 + rebote(dt, 1.6, 0.45);
              return (
                <mesh key={i} castShadow position={[c.x, y, zDe(c.u)]}>
                  <sphereGeometry args={[0.055, 24, 16]} />
                  <meshPhysicalMaterial
                    color={c.color}
                    roughness={0.05}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                    metalness={0.1}
                  />
                </mesh>
              );
            })
          : null}
      </Lienzo>
      <Velo alto={600} />
      <Centro top={250}>
        {canicas ? (
          <>
            <Grande mono={false} size={74} color={C.ink}>
              casi siempre: el grande
            </Grande>
            <Sub size={46} color={C.dim}>
              en huecos grandes:{" "}
              <span style={{ color: "#74c0fc", fontFamily: MONO }}>
                {enGrandes}
              </span>{" "}
              de {caidas.length}
            </Sub>
          </>
        ) : (
          <>
            <Grande mono={false} size={74} color={C.ink}>
              huecos grandes y chicos
            </Grande>
            <Sub size={46} color={C.dim}>
              🚌 = un autobús
            </Sub>
          </>
        )}
      </Centro>
      {canicas
        ? [0, 1, 2, 3, 4, 5].map((i) => (
            <Sfx
              key={i}
              src="tick.wav"
              at={Math.round((0.75 + i * 0.4) * 30)}
              volume={0.22}
            />
          ))
        : null}
    </>
  );
};
const Analogia1 = () => <Regla />;
const Analogia2 = () => <Regla canicas />;

// 4 · Concepto: autobuses juntos y luego un hueco largo; la gente se acumula.
const LLEGADAS = [0.2, 0.9, 4.6];
const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const ultimo = Math.max(...LLEGADAS.filter((t) => t <= s), 0);
  const gente = Math.min(20, Math.floor((s - ultimo) * 5));
  const buses = LLEGADAS.map((t) => -9 + (s - t + 1.2) * 7.5).filter(
    (x) => x > -10 && x < 10,
  );
  return (
    <>
      <Parada
        cam={{ pos: [0.6, 2.4, 7.4], mira: [0.4, 1.1, 0.4], fov: 50 }}
        buses={buses}
        gente={gente}
        pose={PREOCUPADO}
      />
      <Velo />
      <Centro top={240}>
        <Etiqueta fondo="#74c0fc">paradoja de la inspección</Etiqueta>
        <Sub size={48} color={C.ink}>
          la mayoría llega en la espera{" "}
          <span style={{ color: "#ff6b6b" }}>larga</span>
        </Sub>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 44,
            color: C.yellow,
            marginTop: 6,
          }}
        >
          esperando: {gente + 1}
        </div>
      </Centro>
      {LLEGADAS.map((t, i) => (
        <Sfx key={i} src="whoosh.wav" at={Math.round(t * 30)} volume={0.3} />
      ))}
    </>
  );
};

// 5 · Ejemplo real: exactos 5 min vs al azar 10 min.
const REGULAR = [0, 10, 20, 30, 40, 50];
const ALAZAR = [0, 3, 4, 17, 19, 31, 50];
const Relojes = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const k = interpolate(s, [0.2, 1.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = usePop(Math.round(2.2 * 30), 9);
  const fila = (
    t: number[],
    color: string,
    etiqueta: string,
    minutos: number,
    at: number,
  ) => (
    <div style={{ width: 900, marginTop: 30 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 46,
          color: C.ink,
        }}
      >
        <span>{etiqueta}</span>
        <span style={{ color, fontFamily: MONO, opacity: s >= at ? 1 : 0 }}>
          ⏱ {minutos} min
        </span>
      </div>
      <div
        style={{
          position: "relative",
          height: 90,
          marginTop: 10,
          background: "#ffffff1a",
          borderRadius: 20,
        }}
      >
        {t.map((m) => (
          <div
            key={m}
            style={{
              position: "absolute",
              left: `${(m / 50) * 92 + 2}%`,
              top: 14,
              fontSize: 54,
              opacity: m / 50 <= k ? 1 : 0,
            }}
          >
            🚌
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <>
      <Parada cam={CAM_PARADA} />
      <div
        style={{ position: "absolute", inset: 0, background: "#0b1630e0" }}
      />
      <Centro top={260}>
        <Sub size={46} color={C.dim}>
          espera promedio
        </Sub>
        {fila(REGULAR, "#51cf66", "exactos", 5, 1.4)}
        {fila(ALAZAR, "#ff6b6b", "al azar", 10, 2.2)}
        <div
          style={{
            marginTop: 34,
            scale: interpolate(p, [0, 1], [1.5, 1]),
            opacity: s >= 2.2 ? 1 : 0,
          }}
        >
          <Etiqueta fondo="#ff8787">¡el doble!</Etiqueta>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 28,
            color: C.dim,
            marginTop: 14,
          }}
        >
          ejemplo simplificado · promedio 10 min en ambos
        </div>
      </Centro>
      <Sfx src="ding.wav" at={66} volume={0.35} />
    </>
  );
};

// 6 · Ejemplo real: 4 salones de 10 y uno de 60.
const Piso: React.FC<{ w: number; d: number; color: string }> = ({
  w,
  d,
  color,
}) => (
  <mesh receiveShadow castShadow position={[0, 0.04, 0]}>
    <boxGeometry args={[w, 0.08, d]} />
    <meshStandardMaterial color={color} roughness={0.7} />
  </mesh>
);
const Salones = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const sube = resorte(s - 0.2);
  const cam = camaraEn(
    [
      [0, { pos: [0, 7.5, 7.5], mira: [0, 0, 0], fov: 48 }],
      [3.5, { pos: [0.6, 6.8, 6.6], mira: [0.3, 0, 0], fov: 48 }],
    ],
    s,
  );
  const chicos: [number, number][] = [
    [-2.6, -1.5],
    [-0.9, -1.5],
    [-2.6, 0.2],
    [-0.9, 0.2],
  ];
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1d3557"
        ambiente={0.32}
        luz={{ pos: [3, 8, 4], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#457b9d" roughness={0.9} />
        </mesh>
        {chicos.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <Piso w={1.4} d={1.4} color="#b5835a" />
            <group position={[0, 0.08, 0]} scale={[0.42, 0.42 * sube, 0.42]}>
              <Multitud filas={2} columnas={5} sep={0.62} semilla={i + 2} />
            </group>
          </group>
        ))}
        <group position={[1.9, 0, -0.65]}>
          <Piso w={2.8} d={3.1} color="#c8553d" />
          <group position={[0, 0.08, 0]} scale={[0.42, 0.42 * sube, 0.42]}>
            <Multitud
              filas={10}
              columnas={6}
              sep={0.64}
              semilla={9}
              resaltar={(i) => (i === 33 ? "#ffd43b" : null)}
            />
          </group>
        </group>
      </Lienzo>
      <Velo />
      <Centro top={240}>
        <div
          style={{
            display: "flex",
            gap: 26,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 52,
            color: C.ink,
          }}
        >
          <span>
            grupo promedio:{" "}
            <span style={{ color: "#74c0fc", fontFamily: MONO }}>20</span>
          </span>
        </div>
        <div style={{ marginTop: 12, opacity: s >= 1.6 ? 1 : 0 }}>
          <Etiqueta fondo="#ffd43b" size={64}>
            tu grupo: 40
          </Etiqueta>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 28,
            color: C.dim,
            marginTop: 10,
          }}
        >
          ejemplo · 4 grupos de 10 y uno de 60
        </div>
      </Centro>
      <Sfx src="pop.wav" at={48} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 3D", voz: "u1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía regla 3D", voz: "u2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía canicas 3D", voz: "u3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto 3D", voz: "u4", Comp: Concepto, aire: 6 },
  { nombre: "4 Ejemplo relojes", voz: "u5", Comp: Relojes, aire: 6 },
  { nombre: "4 Ejemplo salones 3D", voz: "u6", Comp: Salones, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "u7", Comp: Final, aire: 3 },
];

export const TOTAL_AUTOBUS = linea(S, ESCENAS).total;

export const Autobus: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#1c7ed6" />
);

/** La parada con el letrero y un autobús llegando, para la miniatura. */
export const AutobusMini: React.FC = () => (
  <Parada cam={CAM_PARADA} pose={PREOCUPADO} buses={[3.6]} />
);
