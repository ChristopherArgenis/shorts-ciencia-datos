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
import { camaraEn } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_DOCTORA,
  ASPECTO_OBSERVADOR,
  ASPECTO_PACIENTE,
  ASPECTO_PRESENTADOR,
  ASPECTO_ASTRONOMA,
  CELEBRA,
  CRUZADO,
  DE_PIE,
  LEE,
  PIENSA,
} from "../../kit/three/poses";

// "Rechaza al primer 37 % de tus citas" — parada óptima (problema de la secretaria).
// Simulación propia en Python (10,000 búsquedas de 100 candidatos): descartar el 37 % encuentra al mejor 37.1 % de
// las veces; al azar, 1 %. La curva de la gráfica es la fórmula exacta P(k) = (k/n)·Σ_{i=k}^{n-1} 1/i con n = 100.
// Plantilla oficial de 5 bloques: gancho · analogía · concepto · ejemplo real · cierre en bucle.

const S = "citas" as const;
const CIELO = "#ffd6e7";
const DESCARTA = 4; // ≈ 37 % de 10
const PUNTOS = [6, 8, 5, 7, 4, 10, 7, 9, 3, 6];
const ELEGIDA = 5; // la primera que supera a las 4 exploradas
const ASP: Aspecto[] = [
  ASPECTO_CONCURSANTE,
  ASPECTO_OBSERVADOR,
  ASPECTO_DOCTORA,
  ASPECTO_PACIENTE,
  ASPECTO_ASTRONOMA,
  ASPECTO_PRESENTADOR,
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

/** Corazón con número (o ❌ gris si está descartada). */
const Corazon: React.FC<{
  n: number;
  pos: [number, number, number];
  tachado?: boolean;
  brillo?: boolean;
  tam?: number;
}> = ({ n, pos, tachado = false, brillo = false, tam = 0.55 }) => {
  const t = useMemo(
    () =>
      lienzo(256, 256, (g) => {
        g.fillStyle = tachado ? "#868e96" : brillo ? "#ffd43b" : "#ff4d6d";
        g.beginPath();
        g.moveTo(128, 220);
        g.bezierCurveTo(20, 150, 10, 60, 70, 40);
        g.bezierCurveTo(105, 28, 125, 50, 128, 70);
        g.bezierCurveTo(131, 50, 151, 28, 186, 40);
        g.bezierCurveTo(246, 60, 236, 150, 128, 220);
        g.fill();
        g.fillStyle = "#ffffff";
        g.font = "bold 96px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(n), 128, 118);
        if (tachado) {
          g.strokeStyle = "#212529";
          g.lineWidth = 18;
          g.beginPath();
          g.moveTo(50, 40);
          g.lineTo(206, 210);
          g.moveTo(206, 40);
          g.lineTo(50, 210);
          g.stroke();
        }
      }),
    [n, tachado, brillo],
  );
  return (
    <sprite position={pos} scale={[tam, tam, 1]}>
      <spriteMaterial map={t} />
    </sprite>
  );
};

const X_FILA = (i: number) => -2.25 + i * 0.5;

/** Parque: la fila de 10 citas con su corazón, una banca y la persona que elige. */
const Parque: React.FC<{
  cam: Camara;
  tachadas?: number;
  elegida?: boolean;
  corte?: number;
  oficina?: boolean;
  pose?: ReturnType<typeof poseEn>;
}> = ({
  cam,
  tachadas = DESCARTA,
  elegida = false,
  corte = 0,
  oficina = false,
  pose = CRUZADO,
}) => (
  <Lienzo
    cam={cam}
    fondo={oficina ? "#dbe4ff" : CIELO}
    ambiente={0.75}
    luz={{ pos: [3, 7, 5], intensidad: 2.3 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        color={oficina ? "#ced4da" : "#8ce99a"}
        roughness={0.9}
      />
    </mesh>
    {oficina ? (
      <mesh position={[0, 2.5, -2.4]}>
        <planeGeometry args={[20, 5]} />
        <meshStandardMaterial color="#edf2ff" />
      </mesh>
    ) : (
      // árboles del parque
      [-4, -1.6, 1.6, 4].map((x, i) => (
        <group key={i} position={[x, 0, -3.2]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.12, 0.15, 1.4, 10]} />
            <meshStandardMaterial color="#8d5a2b" />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <sphereGeometry args={[0.8, 20, 16]} />
            <meshStandardMaterial color="#51cf66" roughness={0.8} />
          </mesh>
        </group>
      ))
    )}
    {PUNTOS.map((p, i) => {
      const tachada = i < tachadas;
      const brilla = elegida && i === ELEGIDA;
      return (
        <group key={i}>
          <Humanoide
            pose={{
              ...(oficina ? LEE : brilla ? CELEBRA : DE_PIE),
              pos: [X_FILA(i), 0.925, -1.2],
              rotY: 0,
            }}
            aspecto={ASP[i % ASP.length]}
            enManoD={
              oficina ? (
                <mesh rotation={[-0.4, 0, 0]} position={[0, 0, 0.05]}>
                  <planeGeometry args={[0.18, 0.24]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    side={THREE.DoubleSide}
                  />
                </mesh>
              ) : undefined
            }
          />
          <Corazon
            n={p}
            pos={[X_FILA(i), 2.15, -1.2]}
            tachado={tachada}
            brillo={brilla}
          />
        </group>
      );
    })}
    {/* línea de corte entre explorar y decidir */}
    {corte > 0 ? (
      <mesh
        position={[
          (X_FILA(DESCARTA - 1) + X_FILA(DESCARTA)) / 2,
          1.2 * corte,
          -1.2,
        ]}
      >
        <boxGeometry args={[0.05, 2.4 * corte, 0.05]} />
        <meshBasicMaterial color="#f03e3e" />
      </mesh>
    ) : null}
    {/* banca y la persona que elige */}
    <group position={[1.25, 0, 3.4]} rotation={[0, -0.3, 0]}>
      <mesh castShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.45]} />
        <meshStandardMaterial color="#9c6644" />
      </mesh>
      <mesh position={[0, 0.75, -0.2]}>
        <boxGeometry args={[1.4, 0.5, 0.06]} />
        <meshStandardMaterial color="#9c6644" />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]}>
          <boxGeometry args={[0.08, 0.44, 0.4]} />
          <meshStandardMaterial color="#495057" />
        </mesh>
      ))}
    </group>
    <Humanoide
      pose={{ ...pose, pos: [0.55, 0.925, 3.5], rotY: Math.PI + 0.2 }}
      aspecto={ASPECTO_CONCURSANTE}
    />
  </Lienzo>
);

const Velo: React.FC<{ alto?: number; color?: string }> = ({
  alto = 720,
  color = "#1a1033",
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: `linear-gradient(${color}ee 0%, ${color}aa 55%, transparent)`,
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
      color: "#1a1033",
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

const CAM_FILA: Camara = { pos: [0, 2.4, 7.2], mira: [0, 1.35, -0.6], fov: 54 };

// 1 · Gancho (y 7 · cierre): la fila con las primeras 4 tachadas.
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camaraEn(
    [
      [0, CAM_FILA],
      [5, { pos: [0, 2.3, 6.7], mira: [0, 1.35, -0.7], fov: 53 }],
    ],
    f / 30,
  );
  return (
    <>
      <Parque cam={cam} />
      <Velo />
      <Centro top={240}>
        <Grande size={200} color={C.yellow}>
          37 %
        </Grande>
        <Sub size={52} color={C.ink}>
          de tus citas: <span style={{ color: "#ff8787" }}>rechazadas</span>
        </Sub>
      </Centro>
    </>
  );
};

const Gancho = () => <Portada />;

// 2-3 · Analogía: probar helados.
const SABORES = [
  "#ffc9c9",
  "#8d5a2b",
  "#ffe066",
  "#b2f2bb",
  "#d0bfff",
  "#ff8787",
];
const NOTA_HELADO = [6, 7, 5, 6, 9, 8];
const Helados: React.FC<{ elige?: boolean }> = ({ elige = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const probado = elige ? 6 : Math.min(4, Math.floor(s / 0.9) + 1);
  const mejor = Math.max(...NOTA_HELADO.slice(0, Math.min(probado, 4)));
  const cam: Camara = elige
    ? { pos: [1.0, 1.9, 3.6], mira: [1.0, 1.2, 0], fov: 48 }
    : {
        pos: [-1.0 + Math.min(s, 3.5) * 0.35, 1.95, 4.0],
        mira: [-0.8 + Math.min(s, 3.5) * 0.35, 1.2, 0],
        fov: 50,
      };
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#fff0f6"
        ambiente={0.85}
        luz={{ pos: [2, 5, 4], intensidad: 2.2 }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#f8f0fc" />
        </mesh>
        {/* mostrador */}
        <mesh castShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[4.4, 0.9, 0.9]} />
          <meshStandardMaterial color="#e599f7" roughness={0.5} />
        </mesh>
        {SABORES.map((c, i) => {
          const x = -1.75 + i * 0.7;
          const gana = elige && i === 4;
          return (
            <group key={i} position={[x, 0.9, 0]}>
              <mesh>
                <cylinderGeometry args={[0.28, 0.25, 0.22, 24]} />
                <meshStandardMaterial
                  color="#dee2e6"
                  metalness={0.5}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0.14, 0]} scale={[1, 0.45, 1]}>
                <sphereGeometry args={[0.26, 24, 16]} />
                <meshStandardMaterial
                  color={c}
                  roughness={0.7}
                  emissive={gana ? "#ffd43b" : "#000"}
                  emissiveIntensity={gana ? 0.4 : 0}
                />
              </mesh>
              {i < probado ? (
                <Corazon
                  n={NOTA_HELADO[i]}
                  pos={[0, 0.65, 0]}
                  tam={0.42}
                  tachado={!elige && false}
                  brillo={gana}
                />
              ) : null}
            </group>
          );
        })}
        {/* cucharita que va probando */}
        {!elige ? (
          <group
            position={[
              -1.75 + (probado - 1) * 0.7,
              1.25 + Math.abs(Math.sin(s * 5)) * 0.1,
              0.1,
            ]}
            rotation={[0.3, 0, 0.6]}
          >
            <mesh>
              <boxGeometry args={[0.04, 0.3, 0.015]} />
              <meshStandardMaterial color="#ff922b" />
            </mesh>
            <mesh position={[0, -0.17, 0]} scale={[1, 1.3, 0.5]}>
              <sphereGeometry args={[0.04, 12, 8]} />
              <meshStandardMaterial color="#ff922b" />
            </mesh>
          </group>
        ) : null}
        {elige ? (
          <Humanoide
            pose={{ ...CELEBRA, pos: [1.0, 0.925, 1.2], rotY: Math.PI }}
            aspecto={ASPECTO_CONCURSANTE}
          />
        ) : null}
      </Lienzo>
      <Velo color="#5f3dc4" alto={640} />
      <Centro top={250}>
        {elige ? (
          <>
            <Etiqueta fondo="#ffe066">⭐ 9: ¡supera a todos!</Etiqueta>
            <Sub size={46} color={C.ink}>
              el primero que supera lo visto
            </Sub>
          </>
        ) : (
          <>
            <Grande mono={false} size={84} color={C.ink}>
              🍦 primero, prueba
            </Grande>
            <Sub size={48} color={C.ink}>
              lo mejor visto:{" "}
              <span style={{ color: C.yellow, fontFamily: MONO }}>{mejor}</span>
            </Sub>
          </>
        )}
      </Centro>
      {!elige ? (
        [0, 1, 2, 3].map((i) => (
          <Sfx
            key={i}
            src="pop.wav"
            at={Math.round(i * 0.9 * 30) + 2}
            volume={0.3}
          />
        ))
      ) : (
        <Sfx src="ding.wav" at={6} volume={0.4} />
      )}
    </>
  );
};
const Analogia1 = () => <Helados />;
const Analogia2 = () => <Helados elige />;

// 4 · Concepto: parada óptima = explorar 37 %, luego decidir.
const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const corte = resorte(s - 0.6);
  const cam = camaraEn(
    [
      [0, { pos: [-2.4, 2.0, 4.2], mira: [-1.8, 1.4, -1.2], fov: 48 }],
      [5.5, { pos: [0.6, 2.2, 5.6], mira: [0.0, 1.3, -1.2], fov: 50 }],
    ],
    s,
  );
  const elegida = s > 4.4;
  return (
    <>
      <Parque
        cam={cam}
        corte={corte}
        elegida={elegida}
        pose={poseEn(
          [
            [0, CRUZADO],
            [1, PIENSA],
          ],
          Math.min(1, s / 1.5),
        )}
      />
      <Velo />
      <Centro top={240}>
        <Grande mono={false} size={76} color={C.ink}>
          parada óptima
        </Grande>
        <div
          style={{
            display: "flex",
            width: 880,
            marginTop: 16,
            borderRadius: 22,
            overflow: "hidden",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 40,
          }}
        >
          <div
            style={{
              width: "37%",
              background: "#868e96",
              color: "#fff",
              padding: "12px 0",
              textAlign: "center",
            }}
          >
            EXPLORAR 37 %
          </div>
          <div
            style={{
              width: "63%",
              background: "#40c057",
              color: "#fff",
              padding: "12px 0",
              textAlign: "center",
            }}
          >
            DECIDIR
          </div>
        </div>
      </Centro>
      <Sfx src="whoosh.wav" at={18} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(4.4 * 30)} volume={0.35} />
    </>
  );
};

// 5 · Ejemplo real (negocio): el problema de la secretaria.
const Secretaria = () => {
  const f = useCurrentFrame();
  const cam = camaraEn(
    [
      [0, { pos: [0.5, 1.9, 4.6], mira: [-0.6, 1.4, -1.2], fov: 48 }],
      [4, { pos: [-0.5, 1.9, 4.8], mira: [-0.8, 1.4, -1.2], fov: 48 }],
    ],
    f / 30,
  );
  return (
    <>
      <Parque cam={cam} oficina corte={1} pose={LEE} />
      <Velo />
      <Centro top={250}>
        <Etiqueta fondo="#a5d8ff">💼 problema de la secretaria</Etiqueta>
        <Sub size={50} color={C.ink}>
          ¿a quién contratar?
        </Sub>
      </Centro>
    </>
  );
};

// 6 · Ejemplo real (Python): curva exacta y simulación 37 % vs 1 %.
const N = 100;
const exito = (k: number) => {
  if (k === 0) return 1 / N;
  let sum = 0;
  for (let i = k; i < N; i++) sum += 1 / i;
  return (k / N) * sum;
};
const CURVA = Array.from({ length: 96 }, (_, k) => exito(k + 1));

const Python = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const dibuja = interpolate(s, [0.3, 2.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barras = interpolate(s, [3.4, 4.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = usePop(Math.round(5.6 * 30), 9);
  const W = 860;
  const H = 360;
  const pts = CURVA.slice(0, Math.max(2, Math.round(CURVA.length * dibuja)))
    .map((v, i) => `${(i / 95) * W},${H - (v / 0.4) * H}`)
    .join(" ");
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 9, 9], mira: [0, 0, 0], fov: 46 }}
        fondo="#1a1033"
        ambiente={0.6}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#2b2147" />
        </mesh>
        <Multitud
          filas={10}
          columnas={10}
          sep={0.7}
          semilla={3}
          apagar={(i) => i < 37}
          resaltar={(i) => (i === 58 ? "#ffd43b" : null)}
        />
      </Lienzo>
      <div
        style={{ position: "absolute", inset: 0, background: "#1a1033e6" }}
      />
      <Centro top={200}>
        <Sub size={44} color={C.dim}>
          🐍 Python · 10,000 búsquedas · 100 candidatos
        </Sub>
        <svg width={W + 40} height={H + 60} style={{ marginTop: 10 }}>
          <g transform="translate(20,10)">
            <line
              x1={0}
              y1={H}
              x2={W}
              y2={H}
              stroke="#868e96"
              strokeWidth={3}
            />
            <line
              x1={(36 / 95) * W}
              y1={0}
              x2={(36 / 95) * W}
              y2={H}
              stroke="#f03e3e"
              strokeWidth={3}
              strokeDasharray="10 8"
              opacity={dibuja > 0.4 ? 1 : 0}
            />
            <polyline
              points={pts}
              fill="none"
              stroke="#ffd43b"
              strokeWidth={8}
              strokeLinejoin="round"
            />
            <text
              x={(36 / 95) * W + 12}
              y={34}
              fill="#ff8787"
              fontFamily={FONT}
              fontWeight={900}
              fontSize={34}
              opacity={dibuja > 0.4 ? 1 : 0}
            >
              pico: descartar 37 %
            </text>
            <text
              x={0}
              y={H + 44}
              fill="#adb5bd"
              fontFamily={FONT}
              fontSize={28}
            >
              % que descartas →
            </text>
          </g>
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            width: 860,
            marginTop: 10,
          }}
        >
          {[
            { t: "regla del 37 %", v: 37.1, c: "#40c057" },
            { t: "al azar", v: 1, c: "#868e96" },
          ].map((b) => (
            <div
              key={b.t}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 40,
                color: C.ink,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{b.t}</span>
                <span style={{ fontFamily: MONO, color: b.c }}>
                  {Math.round(b.v * barras)} %
                </span>
              </div>
              <div
                style={{
                  height: 36,
                  background: "#ffffff22",
                  borderRadius: 18,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(1.5, b.v * barras * 2.2)}%`,
                    height: "100%",
                    background: b.c,
                    borderRadius: 18,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 18,
            opacity: s >= 5.6 ? 1 : 0,
            scale: interpolate(p, [0, 1], [1.5, 1]),
          }}
        >
          <Etiqueta fondo="#b2f2bb" size={52}>
            37 de cada 100 vs 1 de cada 100
          </Etiqueta>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 26,
            color: C.dim,
            marginTop: 10,
          }}
        >
          simulación propia · modelo: solo cuenta acertar con el mejor
        </div>
      </Centro>
      <Sfx src="ding.wav" at={Math.round(5.6 * 30)} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 3D", voz: "c1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía helados 3D", voz: "c2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía elige 3D", voz: "c3", Comp: Analogia2, aire: 4 },
  { nombre: "3 Concepto 3D", voz: "c4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo negocio 3D", voz: "c5", Comp: Secretaria, aire: 4 },
  { nombre: "4 Ejemplo Python", voz: "c6", Comp: Python, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "c7", Comp: Final, aire: 3 },
];

export const TOTAL_CITAS = linea(S, ESCENAS).total;

export const Citas: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ff4d6d" />
);

/** La fila con las primeras 4 tachadas, para la miniatura. */
export const CitasMini: React.FC = () => (
  <Parque cam={{ pos: [0, 2.3, 6.8], mira: [0, 1.4, -0.8], fov: 54 }} />
);
