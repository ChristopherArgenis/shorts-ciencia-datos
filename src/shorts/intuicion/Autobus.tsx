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
import { resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  CRUZADO,
  PREOCUPADO,
} from "../../kit/three/poses";

// "Tu autobús pasa cada 10 min… y esperas 10" — paradoja de la inspección.
// Verificado con simulación: autobuses exactos cada 10 min → espera media 5 min; al azar con media 10 → 10 min.
// Salones (ilustrativo): 4 grupos de 10 y 1 de 60 → grupo promedio 20, el alumno promedio está en uno de 40
// (paradoja del tamaño de clase, Feld y Grofman 1977). Plantilla de 5 bloques, ~27 s.

const S = "autobus" as const;
const CIELO = "#cfe8ff";
const PASAJERA: Aspecto = {
  ...ASPECTO_CONCURSANTE,
  peinado: "coleta",
  cabello: "#5c3a1e",
  torso: "#e64980",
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

/** Autobús de piezas (mira a +x). */
const Bus: React.FC<{ color?: string }> = ({ color = "#fab005" }) => (
  <group>
    <mesh castShadow position={[0, 0.75, 0]}>
      <boxGeometry args={[2.6, 1.1, 0.95]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh position={[0.05, 0.95, 0]}>
      <boxGeometry args={[2.4, 0.4, 0.97]} />
      <meshStandardMaterial color="#1c2a3a" roughness={0.2} metalness={0.4} />
    </mesh>
    <mesh position={[1.31, 0.9, 0]}>
      <boxGeometry args={[0.02, 0.55, 0.8]} />
      <meshStandardMaterial color="#1c2a3a" roughness={0.2} />
    </mesh>
    {[
      [0.85, 0.48],
      [0.85, -0.48],
      [-0.85, 0.48],
      [-0.85, -0.48],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.22, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.12, 20]} />
        <meshStandardMaterial color="#212529" />
      </mesh>
    ))}
  </group>
);

/** Letrero de la parada: "cada 10 min". */
const Letrero: React.FC = () => {
  const t = useMemo(
    () =>
      lienzo(256, 256, (g) => {
        g.fillStyle = "#1971c2";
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
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.2, 10]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} />
      </mesh>
      <mesh position={[0, 2.25, 0.03]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial map={t} />
      </mesh>
    </group>
  );
};

/** La parada: banqueta, calle, techo y la pasajera esperando. */
const Parada: React.FC<{
  cam: Camara;
  pose?: ReturnType<typeof poseEn>;
  buses?: number[]; // posiciones x de autobuses en la calle
  gente?: number; // personas esperando (además de la pasajera)
}> = ({ cam, pose = CRUZADO, buses = [], gente = 0 }) => (
  <Lienzo
    cam={cam}
    fondo={CIELO}
    ambiente={0.75}
    luz={{ pos: [4, 8, 5], intensidad: 2.4 }}
  >
    {/* calle y banqueta */}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.2]}>
      <planeGeometry args={[40, 2.6]} />
      <meshStandardMaterial color="#495057" roughness={0.9} />
    </mesh>
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh
        key={i}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-13 + i * 2, 0.005, 2.2]}
      >
        <planeGeometry args={[0.9, 0.08]} />
        <meshBasicMaterial color="#f8f9fa" />
      </mesh>
    ))}
    <mesh receiveShadow position={[0, 0.06, -0.6]}>
      <boxGeometry args={[40, 0.12, 3]} />
      <meshStandardMaterial color="#ced4da" roughness={0.9} />
    </mesh>
    {/* edificios al fondo */}
    {[-6, -3.5, -1, 1.5, 4, 6.5].map((x, i) => (
      <mesh key={i} position={[x, 1.6 + (i % 3) * 0.6, -3.2]}>
        <boxGeometry args={[2.2, 3.2 + (i % 3) * 1.2, 1]} />
        <meshStandardMaterial
          color={
            ["#ffd8a8", "#d0bfff", "#b2f2bb", "#ffc9c9", "#a5d8ff", "#fff3bf"][
              i
            ]
          }
        />
      </mesh>
    ))}
    {/* techo de la parada */}
    <group position={[0.3, 0.12, -0.6]}>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.1, -0.5]}>
          <boxGeometry args={[0.06, 2.2, 0.06]} />
          <meshStandardMaterial color="#495057" />
        </mesh>
      ))}
      <mesh position={[0, 2.2, -0.1]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[2.2, 0.06, 1.2]} />
        <meshPhysicalMaterial color="#a5d8ff" transparent opacity={0.6} />
      </mesh>
      <mesh position={[0, 1.1, -0.55]}>
        <boxGeometry args={[1.8, 1.6, 0.03]} />
        <meshPhysicalMaterial color="#e7f5ff" transparent opacity={0.35} />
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
        <Bus color={i % 2 ? "#4dabf7" : "#fab005"} />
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

// 1 · Gancho (y cierre): la parada, el letrero y un reloj que ya marca 10:00.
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
          esperas <span style={{ color: "#ff8787" }}>10</span>, no{" "}
          <span style={{ color: "#69db7c" }}>5</span>
        </Sub>
      </Centro>
    </>
  );
};
const Gancho = () => <Portada />;

// 2-3 · Analogía: regla con huecos desiguales y dardos que caen en los grandes.
const MARCAS = [0, 0.4, 2.6, 3.0, 3.3, 5.8, 6.1, 6.5, 8.6]; // posiciones de los autobuses (huecos desiguales)
const X0 = -4.3;
const huecoDe = (x: number) => {
  for (let i = 0; i < MARCAS.length - 1; i++)
    if (x >= MARCAS[i] && x < MARCAS[i + 1]) return i;
  return -1;
};
const DARDOS = (() => {
  const r = azar(12);
  return Array.from({ length: 30 }, (_, i) => ({
    x: r() * MARCAS[MARCAS.length - 1],
    z: r() * 0.5 - 0.25,
    t: 0.2 + i * 0.09,
  }));
})();

const Regla: React.FC<{ dardos?: boolean }> = ({ dardos = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const caidos = DARDOS.filter((d) => s >= d.t + 0.45);
  const cuenta = new Map<number, number>();
  caidos.forEach((d) =>
    cuenta.set(huecoDe(d.x), (cuenta.get(huecoDe(d.x)) ?? 0) + 1),
  );
  const cam: Camara = { pos: [0, 2.5, 2.9], mira: [0, 0, 0.15], fov: 50 };
  const grandes = caidos.filter(
    (d) => MARCAS[huecoDe(d.x) + 1] - MARCAS[huecoDe(d.x)] > 1.5,
  ).length;
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#fff9db"
        ambiente={0.85}
        luz={{ pos: [2, 6, 4], intensidad: 2.2 }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#fff3bf" />
        </mesh>
        <group scale={0.22}>
          {MARCAS.slice(0, -1).map((m, i) => {
            const ancho = MARCAS[i + 1] - m;
            const lleno = dardos ? Math.min(1, (cuenta.get(i) ?? 0) / 4) : 0;
            return (
              <mesh
                key={i}
                position={[X0 + m + ancho / 2, 0.02, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[ancho - 0.04, 0.9]} />
                <meshStandardMaterial
                  color={ancho > 1.5 ? "#74c0fc" : "#ffc9c9"}
                  emissive={ancho > 1.5 ? "#339af0" : "#000"}
                  emissiveIntensity={lleno * 0.6}
                />
              </mesh>
            );
          })}
          {MARCAS.map((m, i) => (
            <group
              key={i}
              position={[X0 + m, 0, -0.75]}
              scale={0.18}
              rotation={[0, Math.PI / 2, 0]}
            >
              <Bus color="#fab005" />
            </group>
          ))}
          {dardos
            ? DARDOS.map((d, i) => {
                const dt = s - d.t;
                if (dt < 0) return null;
                const y = Math.max(0.12, 3 - 14 * dt * dt);
                return (
                  <group
                    key={i}
                    position={[X0 + d.x, y, d.z]}
                    rotation={[Math.PI, 0, 0]}
                  >
                    <mesh position={[0, -0.1, 0]}>
                      <cylinderGeometry args={[0.012, 0.012, 0.2, 6]} />
                      <meshStandardMaterial color="#343a40" />
                    </mesh>
                    <mesh position={[0, 0.02, 0]}>
                      <coneGeometry args={[0.014, 0.05, 6]} />
                      <meshStandardMaterial color="#adb5bd" metalness={0.8} />
                    </mesh>
                    <mesh position={[0, -0.22, 0]}>
                      <boxGeometry args={[0.08, 0.06, 0.005]} />
                      <meshStandardMaterial color="#e03131" />
                    </mesh>
                  </group>
                );
              })
            : null}
        </group>
      </Lienzo>
      <Velo alto={640} />
      <Centro top={250}>
        {dardos ? (
          <>
            <Grande mono={false} size={84} color={C.ink}>
              🎯 casi siempre: el grande
            </Grande>
            <Sub size={46} color={C.dim}>
              en huecos grandes:{" "}
              <span style={{ color: "#74c0fc", fontFamily: MONO }}>
                {grandes}
              </span>{" "}
              de {caidos.length}
            </Sub>
          </>
        ) : (
          <>
            <Grande mono={false} size={84} color={C.ink}>
              huecos grandes y chicos
            </Grande>
            <Sub size={46} color={C.dim}>
              🚌 = un autobús
            </Sub>
          </>
        )}
      </Centro>
      {dardos
        ? [0, 1, 2, 3, 4].map((i) => (
            <Sfx
              key={i}
              src="tick.wav"
              at={Math.round((0.65 + i * 0.45) * 30)}
              volume={0.25}
            />
          ))
        : null}
    </>
  );
};
const Analogia1 = () => <Regla />;
const Analogia2 = () => <Regla dardos />;

// 4 · Concepto: autobuses que llegan juntos y luego un hueco largo; la gente se acumula en el hueco.
const LLEGADAS = [0.2, 0.9, 4.6]; // segundos en que pasa un autobús por la parada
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
        <Etiqueta fondo="#a5d8ff">paradoja de la inspección</Etiqueta>
        <Sub size={48} color={C.ink}>
          la mayoría llega en la espera{" "}
          <span style={{ color: "#ff8787" }}>larga</span>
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

// 5 · Ejemplo real: exactos 5 min vs al azar 10 min (dos líneas de tiempo en 2D).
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
        {fila(REGULAR, "#69db7c", "exactos", 5, 1.4)}
        {fila(ALAZAR, "#ff8787", "al azar", 10, 2.2)}
        <div
          style={{
            marginTop: 34,
            scale: interpolate(p, [0, 1], [1.5, 1]),
            opacity: s >= 2.2 ? 1 : 0,
          }}
        >
          <Etiqueta fondo="#ffc9c9">¡el doble!</Etiqueta>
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
      <Lienzo cam={cam} fondo="#e7f5ff" ambiente={0.8}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#dee2e6" />
        </mesh>
        {chicos.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <planeGeometry args={[1.4, 1.4]} />
              <meshStandardMaterial color="#ffe8cc" />
            </mesh>
            <group scale={[0.42, 0.42 * sube, 0.42]}>
              <Multitud filas={2} columnas={5} sep={0.62} semilla={i + 2} />
            </group>
          </group>
        ))}
        <group position={[1.9, 0, -0.65]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <planeGeometry args={[2.8, 3.1]} />
            <meshStandardMaterial color="#ffc9c9" />
          </mesh>
          <group scale={[0.42, 0.42 * sube, 0.42]}>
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
  { nombre: "2 Analogía dardos 3D", voz: "u3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto 3D", voz: "u4", Comp: Concepto, aire: 6 },
  { nombre: "4 Ejemplo relojes", voz: "u5", Comp: Relojes, aire: 6 },
  { nombre: "4 Ejemplo salones 3D", voz: "u6", Comp: Salones, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "u7", Comp: Final, aire: 3 },
];

export const TOTAL_AUTOBUS = linea(S, ESCENAS).total;

export const Autobus: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#4dabf7" />
);

/** La parada con el letrero, para la miniatura. */
export const AutobusMini: React.FC = () => (
  <Parada cam={CAM_PARADA} pose={PREOCUPADO} />
);
