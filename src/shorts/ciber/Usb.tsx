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
import {
  Humanoide,
  SENTADO,
  poseEn,
  type Aspecto,
} from "../../kit/three/Humanoide";
import { Puerta } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { camaraEn } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import {
  ASPECTO_CONCURSANTE,
  ASPECTO_OBSERVADOR,
  DE_PIE,
  LEE,
  PIENSA,
  SENALA_FRENTE,
} from "../../kit/three/poses";

// "Tiraron 297 USB en un campus… y conectaron casi la mitad" — ataque de cebo.
// Tischer et al., IEEE S&P 2016 (Universidad de Illinois): 297 memorias; al menos 135 (45 %) conectadas y con
// archivos abiertos; la primera en menos de 6 minutos; 68 % dijo que buscaba al dueño. Las USB del estudio solo
// avisaban, no hacían daño. Regla de la serie: protegerse, no atacar. Estilo: sombras, sin pasteles, utilería.

const S = "ciber2" as const;
const CIELO = "#2c7be5";
const ESTUDIANTE: Aspecto = {
  ...ASPECTO_CONCURSANTE,
  peinado: "coleta",
  cabello: "#3b2414",
  torso: "#e8590c",
};
const CHICO: Aspecto = {
  ...ASPECTO_OBSERVADOR,
  peinado: "copete",
  cabello: "#1a1a1a",
  torso: "#1971c2",
};
const SOMBRA: Aspecto = {
  ...ASPECTO_OBSERVADOR,
  peinado: "corto",
  piel: "#1a1a1a",
  torso: "#111111",
  pantalon: "#111111",
  zapatos: "#000000",
  cabello: "#000000",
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

/** Memoria USB: cuerpo de plástico, conector metálico y argolla; se enciende en verde si está "conectada". */
const Memoria: React.FC<{ color?: string; luz?: number }> = ({
  color = "#e03131",
  luz = 0,
}) => (
  <group>
    <mesh castShadow position={[0, 0, 0]}>
      <boxGeometry args={[0.2, 0.05, 0.08]} />
      <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.8} />
    </mesh>
    <mesh castShadow position={[0.14, 0, 0]}>
      <boxGeometry args={[0.08, 0.03, 0.06]} />
      <meshStandardMaterial color="#ced4da" metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[-0.12, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.025, 0.006, 8, 16]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.9} />
    </mesh>
    <mesh position={[-0.04, 0.027, 0]}>
      <boxGeometry args={[0.03, 0.005, 0.03]} />
      <meshStandardMaterial
        color={luz > 0 ? "#51cf66" : "#343a40"}
        emissive="#40c057"
        emissiveIntensity={luz * 2}
      />
    </mesh>
  </group>
);

/** Edificio del campus: ladrillo, ventanas, columnas y escalones. */
const Edificio: React.FC = () => {
  const ventanas = useMemo(
    () =>
      lienzo(512, 256, (g) => {
        g.fillStyle = "#a63d2a";
        g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#7a2a1c";
        for (let y = 0; y < 256; y += 12)
          for (let x = (y / 12) % 2 ? 0 : 12; x < 512; x += 24)
            g.fillRect(x, y, 22, 1);
        g.fillStyle = "#1b263b";
        for (let r = 0; r < 3; r++)
          for (let c = 0; c < 8; c++)
            g.fillRect(20 + c * 62, 24 + r * 78, 34, 50);
        g.fillStyle = "#ffd43b";
        g.fillRect(20 + 2 * 62, 24 + 78, 34, 50);
      }),
    [],
  );
  return (
    <group position={[0, 0, -4.2]}>
      <mesh castShadow receiveShadow position={[0, 1.8, 0]}>
        <boxGeometry args={[8, 3.6, 1.6]} />
        <meshStandardMaterial map={ventanas} roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 3.75, 0]}>
        <boxGeometry args={[8.4, 0.3, 1.9]} />
        <meshStandardMaterial color="#e9ecef" roughness={0.6} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <mesh key={x} castShadow position={[x, 1.4, 1.05]}>
          <cylinderGeometry args={[0.12, 0.14, 2.8, 16]} />
          <meshStandardMaterial color="#f1f3f5" roughness={0.5} />
        </mesh>
      ))}
      {[0, 1, 2].map((k) => (
        <mesh
          key={k}
          receiveShadow
          castShadow
          position={[0, 0.06 + k * 0.12, 1.4 - k * 0.2]}
        >
          <boxGeometry args={[4 - k * 0.3, 0.12, 0.5]} />
          <meshStandardMaterial color="#ced4da" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
};

const Arbol: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <mesh castShadow position={[0, 0.7, 0]}>
      <cylinderGeometry args={[0.1, 0.14, 1.4, 10]} />
      <meshStandardMaterial color="#5c3a1e" />
    </mesh>
    {[
      [0, 1.8, 0, 0.7],
      [0.35, 1.5, 0.1, 0.5],
      [-0.3, 1.55, -0.1, 0.5],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} castShadow position={[x, y, z]}>
        <icosahedronGeometry args={[r, 1]} />
        <meshStandardMaterial color="#2b8a3e" roughness={0.8} flatShading />
      </mesh>
    ))}
  </group>
);

const Banca: React.FC<{ pos: [number, number, number]; rot?: number }> = ({
  pos,
  rot = 0,
}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    {[0, 1, 2].map((k) => (
      <mesh key={k} castShadow position={[0, 0.45, -0.12 + k * 0.12]}>
        <boxGeometry args={[1.4, 0.04, 0.1]} />
        <meshStandardMaterial color="#9c6644" roughness={0.6} />
      </mesh>
    ))}
    {[0, 1].map((k) => (
      <mesh key={`r${k}`} castShadow position={[0, 0.7 + k * 0.14, -0.2]}>
        <boxGeometry args={[1.4, 0.08, 0.04]} />
        <meshStandardMaterial color="#9c6644" roughness={0.6} />
      </mesh>
    ))}
    {[-0.6, 0.6].map((x) => (
      <mesh key={x} castShadow position={[x, 0.3, -0.05]}>
        <boxGeometry args={[0.06, 0.6, 0.4]} />
        <meshStandardMaterial color="#212529" metalness={0.6} />
      </mesh>
    ))}
  </group>
);

const USBS = (() => {
  const r = azar(16);
  const colores = [
    "#e03131",
    "#1971c2",
    "#f08c00",
    "#2f9e44",
    "#7048e8",
    "#212529",
  ];
  return Array.from({ length: 36 }, (_, i) => ({
    x: r() * 7 - 3.5,
    z: r() * 4 - 1.6,
    rot: r() * 6,
    color: colores[i % colores.length],
    conecta: r() < 0.46,
    t: 0.4 + r() * 3.2,
  }));
})();

/** Campus: pasto, caminos, edificio, árboles, bancas y USB tiradas. */
const Campus: React.FC<{
  cam: Camara;
  s: number;
  usbs?: boolean;
  children?: React.ReactNode;
}> = ({ cam, s, usbs = true, children }) => (
  <Lienzo
    cam={cam}
    fondo={CIELO}
    ambiente={0.3}
    luz={{ pos: [4, 8, 5], intensidad: 4 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#2f9e44" roughness={0.95} />
    </mesh>
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.005, 0]}
    >
      <planeGeometry args={[1.4, 20]} />
      <meshStandardMaterial color="#ced4da" roughness={0.8} />
    </mesh>
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      position={[0, 0.006, 1.2]}
    >
      <planeGeometry args={[1.2, 20]} />
      <meshStandardMaterial color="#ced4da" roughness={0.8} />
    </mesh>
    <Edificio />
    <Arbol pos={[-3.2, 0, -1.6]} />
    <Arbol pos={[3.4, 0, -1.2]} />
    <Arbol pos={[-4.4, 0, 1.8]} />
    <Banca pos={[-1.9, 0, -0.4]} rot={0.2} />
    <Banca pos={[2.1, 0, 0.3]} rot={-0.3} />
    {usbs
      ? USBS.map((u, i) => (
          <group
            key={i}
            position={[u.x, 0.03, u.z]}
            rotation={[0, u.rot, 0]}
            scale={1.4}
          >
            <Memoria color={u.color} luz={u.conecta && s >= u.t ? 1 : 0} />
          </group>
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

const CAM_CAMPUS: Camara = {
  pos: [0, 4.6, 6.8],
  mira: [0, 0.4, -0.6],
  fov: 50,
};

// 1 · Gancho (y cierre): USB tiradas que se van encendiendo.
const Portada: React.FC<{ cierre?: boolean }> = ({ cierre = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  const t = cierre ? 10 : s;
  const conectadas = Math.round(135 * Math.min(1, t / 3.6));
  const cam = camaraEn(
    [
      [0, CAM_CAMPUS],
      [6, { pos: [0.3, 4.0, 6.0], mira: [0, 0.4, -0.5], fov: 50 }],
    ],
    s,
  );
  return (
    <>
      <Campus
        cam={
          cierre
            ? { pos: [0.9, 1.7, 3.4], mira: [0.9, 0.1, 0.4], fov: 46 }
            : cam
        }
        s={t}
      >
        {cierre ? null : (
          <Humanoide
            pose={{ ...LEE, pos: [1.2, 0.925, 1.6], rotY: -0.6 }}
            aspecto={CHICO}
            enManoD={
              <group rotation={[0, 0, 1.2]}>
                <Memoria color="#1971c2" luz={1} />
              </group>
            }
          />
        )}
      </Campus>
      <Velo />
      <Centro top={240}>
        {cierre ? (
          <Etiqueta fondo="#ff8787" size={58}>
            🚫 no la conectes
          </Etiqueta>
        ) : (
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 150,
              color: C.ink,
              lineHeight: 1,
            }}
          >
            297 <span style={{ color: C.dim, fontSize: 90 }}>→</span>{" "}
            <span style={{ color: "#69db7c" }}>{conectadas}</span>
          </div>
        )}
        <Sub size={46} color={C.ink}>
          {cierre ? "entrégala a sistemas" : "USB tiradas → conectadas"}
        </Sub>
      </Centro>
    </>
  );
};
const Gancho = () => <Portada />;

// 2a · Analogía: una cartera tirada; quieres saber de quién es.
const Cartera: React.FC<{ abre: number }> = ({ abre }) => (
  <group>
    <mesh castShadow position={[0, 0, 0]}>
      <boxGeometry args={[0.2, 0.02, 0.14]} />
      <meshStandardMaterial color="#5c3a1e" roughness={0.7} />
    </mesh>
    <group position={[0, 0.01, -0.07]} rotation={[-abre * 2.4, 0, 0]}>
      <mesh castShadow position={[0, 0, 0.07]}>
        <boxGeometry args={[0.2, 0.02, 0.14]} />
        <meshStandardMaterial color="#6f4524" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.012, 0.07]}>
        <boxGeometry args={[0.15, 0.004, 0.09]} />
        <meshStandardMaterial color="#74c0fc" />
      </mesh>
    </group>
  </group>
);
const Analogia1 = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const abre = resorte(s - 1.0, 1.2, 3);
  return (
    <>
      <Campus
        cam={{ pos: [-1.0, 1.4, 1.9], mira: [-1.9, 0.75, -0.4], fov: 46 }}
        s={0}
        usbs={false}
      >
        <Humanoide
          pose={{ ...SENTADO, pos: [-1.9, 0.5, -0.35], rotY: 0.2 }}
          aspecto={ESTUDIANTE}
        />
        <group
          position={[-1.78, 0.62, -0.1]}
          rotation={[0.3, 0.2, 0]}
          scale={1.3}
        >
          <Cartera abre={Math.min(1, abre)} />
        </group>
      </Campus>
      <Velo alto={640} />
      <Centro top={240}>
        <Grande mono={false} size={96} color={C.ink}>
          👛 ¿de quién es?
        </Grande>
      </Centro>
    </>
  );
};

// 2b · Analogía: pero esta puede abrirle la puerta a un ladrón.
const Laptop: React.FC<{ usb?: boolean }> = ({ usb = true }) => {
  const pantalla = useMemo(
    () =>
      lienzo(256, 160, (g) => {
        g.fillStyle = "#0b7285";
        g.fillRect(0, 0, 256, 160);
        g.fillStyle = "#ffffff";
        g.fillRect(30, 40, 60, 50);
        g.fillRect(110, 40, 60, 50);
        g.fillStyle = "#ffd43b";
        g.fillRect(190, 40, 40, 50);
        g.fillStyle = "#e9ecef";
        g.font = "bold 18px sans-serif";
        g.fillText("USB (E:)", 30, 130);
      }),
    [],
  );
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.015, 0]}>
        <boxGeometry args={[0.5, 0.03, 0.34]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
      </mesh>
      <group position={[0, 0.03, -0.17]} rotation={[-0.25, 0, 0]}>
        <mesh castShadow position={[0, 0.17, 0]}>
          <boxGeometry args={[0.5, 0.34, 0.02]} />
          <meshStandardMaterial
            color="#868e96"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.17, 0.011]}>
          <planeGeometry args={[0.46, 0.29]} />
          <meshStandardMaterial
            map={pantalla}
            emissive="#ffffff"
            emissiveMap={pantalla}
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>
      {usb ? (
        <group position={[0.31, 0.02, 0.05]} scale={0.7}>
          <Memoria color="#1971c2" luz={1} />
        </group>
      ) : null}
    </group>
  );
};
const Analogia2 = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const abre = resorte(s - 0.5, 1.2, 3);
  const entra = Math.max(0, Math.min(1, (s - 1.4) / 1.2));
  return (
    <>
      <Campus
        cam={{ pos: [0.2, 1.3, 2.4], mira: [0, 0.75, 0], fov: 46 }}
        s={0}
        usbs={false}
      >
        <Banca pos={[0, 0, 0.2]} />
        <group position={[0.1, 0.48, 0.25]} scale={1.4}>
          <Laptop />
        </group>
        {/* puerta que sale de la pantalla */}
        <group position={[0.1, 0.9, -0.15]} scale={0.32}>
          <Puerta color="#e03131" abre={Math.min(1, abre)} />
        </group>
        <pointLight
          position={[0.1, 1.2, 0]}
          color="#ff6b6b"
          intensity={2 * abre}
          distance={2}
        />
        <group
          position={[0.1 - 0.15 * entra, 0.9, -0.5 + entra * 0.4]}
          scale={0.3}
        >
          <Humanoide
            pose={{ ...DE_PIE, pos: [0, 0.925, 0], rotY: 0 }}
            aspecto={SOMBRA}
          />
        </group>
      </Campus>
      <Velo alto={640} />
      <Centro top={240}>
        <Grande mono={false} size={84} color={C.ink}>
          …y le abre la puerta
        </Grande>
        <Sub size={50} color="#ff8787">
          a un ladrón
        </Sub>
      </Centro>
      <Sfx src="whoosh.wav" at={16} volume={0.3} />
    </>
  );
};

// 3 · Concepto: ataque de cebo (anzuelo con USB que baja sobre una mano).
const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const baja = Math.min(1, s / 2.2);
  const y = 3.2 - baja * 1.6 + Math.sin(s * 3) * 0.04;
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 1.6, 3.4], mira: [0, 1.5, 0], fov: 46 }}
        fondo="#1864ab"
        ambiente={0.3}
        luz={{ pos: [2, 6, 4], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#2f9e44" />
        </mesh>
        {/* hilo */}
        <mesh position={[0, y + 2.2, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 4.4, 6]} />
          <meshStandardMaterial color="#f8f9fa" />
        </mesh>
        {/* anzuelo */}
        <group position={[0, y, 0]}>
          <mesh castShadow position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 10]} />
            <meshStandardMaterial
              color="#adb5bd"
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
          <mesh castShadow position={[0.12, 0, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.12, 0.02, 10, 24, Math.PI * 1.2]} />
            <meshStandardMaterial
              color="#adb5bd"
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
          <group
            position={[0.24, -0.05, 0]}
            rotation={[0, 0, -1.3]}
            scale={2.4}
          >
            <Memoria color="#f08c00" />
          </group>
        </group>
        <Humanoide
          pose={{
            ...SENALA_FRENTE,
            pos: [0.75, 0.925, 0.2],
            rotY: Math.PI - 0.7,
          }}
          aspecto={CHICO}
        />
      </Lienzo>
      <Velo alto={600} />
      <Centro top={240}>
        <Etiqueta>🎣 ataque de cebo</Etiqueta>
        <Sub size={46} color={C.ink}>
          el anzuelo + tu curiosidad
        </Sub>
      </Centro>
    </>
  );
};

// 4 · Ejemplo real: Illinois 2016 — 6 minutos; 68 % quería devolverla.
const Illinois = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const min = Math.min(6, Math.floor(s * 2.2));
  const p = usePop(Math.round(3.6 * 30), 9);
  const barra = interpolate(s, [3.6, 4.8], [0, 68], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Campus
        cam={{ pos: [2.6, 1.4, 2.6], mira: [2.1, 0.7, 0.3], fov: 46 }}
        s={0}
        usbs={false}
      >
        <Humanoide
          pose={{
            ...poseEn(
              [
                [0, PIENSA],
                [1.5, SENALA_FRENTE],
              ],
              s,
            ),
            ...SENTADO,
            hombroD: SENALA_FRENTE.hombroD,
            codoD: SENALA_FRENTE.codoD,
            pos: [2.1, 0.5, 0.3],
            rotY: -0.3,
          }}
          aspecto={CHICO}
        />
        <group position={[2.25, 0.73, 0.65]} rotation={[0, -0.3, 0]}>
          <Laptop usb={s > 2.6} />
        </group>
      </Campus>
      <Velo alto={720} />
      <Centro top={230}>
        <Sub size={44} color={C.dim}>
          Universidad de Illinois · 2016
        </Sub>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 130,
            color: C.yellow,
            lineHeight: 1.05,
          }}
        >
          ⏱ {min} min
        </div>
        <div
          style={{
            width: 860,
            marginTop: 14,
            opacity: s >= 3.6 ? 1 : 0,
            scale: interpolate(p, [0, 1], [1.3, 1]),
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 40,
              color: C.ink,
            }}
          >
            <span>para encontrar al dueño</span>
            <span style={{ color: "#69db7c", fontFamily: MONO }}>
              {Math.round(barra)} %
            </span>
          </div>
          <div
            style={{
              height: 34,
              background: "#ffffff22",
              borderRadius: 17,
              overflow: "hidden",
              marginTop: 6,
            }}
          >
            <div
              style={{
                width: `${barra}%`,
                height: "100%",
                background: "#40c057",
                borderRadius: 17,
              }}
            />
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 26,
            color: C.dim,
            marginTop: 10,
          }}
        >
          Tischer et al., IEEE S&amp;P 2016 · las USB del estudio solo avisaban
        </div>
      </Centro>
      <Sfx src="tick.wav" at={80} volume={0.35} />
      <Sfx src="ding.wav" at={108} volume={0.35} />
    </>
  );
};

const Final = () => <Portada cierre />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho campus 3D", voz: "q1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía cartera 3D", voz: "q2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía puerta 3D", voz: "q3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto anzuelo 3D", voz: "q4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo Illinois 3D", voz: "q5", Comp: Illinois, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 3 },
];

export const TOTAL_CIBER2 = linea(S, ESCENAS).total;

export const Usb: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#40c057" />
);

/** USB brillante en el pasto, para la miniatura. */
export const UsbMini: React.FC = () => (
  <Campus cam={{ pos: [0.9, 1.7, 3.4], mira: [0.9, 0.1, 0.4], fov: 46 }} s={10}>
    <group position={[0.9, 0.04, 0.9]} rotation={[0, 0.5, 0]} scale={2.6}>
      <Memoria color="#1971c2" luz={1} />
    </group>
  </Campus>
);
