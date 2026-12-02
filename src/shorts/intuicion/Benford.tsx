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
import { azar } from "../../kit/three/Espacio";
import { camaraEn, orbita } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import { ASPECTO_PRESENTADOR, LEE, PIENSA } from "../../kit/three/poses";

// "El número 1 delata a los que hacen fraude" — ley de Benford: P(d) = log10(1 + 1/d) → 1: 30.1 %, 9: 4.6 %.
// Caso real: Rauch, Göttsche, Brähler y Engel (2011, German Economic Review 12(3)): entre los países del euro,
// los datos que Grecia reportó a Eurostat fueron los que más se alejaban de Benford. Alturas por país: ilustrativas.
// Estilo: sombras marcadas, paleta saturada, utilería con detalle. Plantilla de 5 bloques, ~27 s.

const S = "benford" as const;
const FONDO = "#14213d";
const BENFORD = Array.from({ length: 9 }, (_, i) =>
  Math.log10(1 + 1 / (i + 1)),
);
const AUDITOR: Aspecto = {
  ...ASPECTO_PRESENTADOR,
  peinado: "copete",
  cabello: "#2b1a10",
  torso: "#1d3557",
  lentes: true,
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

/** Etiqueta de texto que mira a la cámara. */
const Texto3D: React.FC<{
  txt: string;
  pos: [number, number, number];
  tam?: number;
  color?: string;
  fondo?: string;
}> = ({ txt, pos, tam = 0.4, color = "#ffffff", fondo = "transparent" }) => {
  const t = useMemo(
    () =>
      lienzo(256, 128, (g) => {
        if (fondo !== "transparent") {
          g.fillStyle = fondo;
          g.beginPath();
          g.roundRect(4, 4, 248, 120, 30);
          g.fill();
        }
        g.fillStyle = color;
        g.font = "bold 78px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(txt, 128, 68);
      }),
    [txt, color, fondo],
  );
  return (
    <sprite position={pos} scale={[tam, tam / 2, 1]}>
      <spriteMaterial map={t} />
    </sprite>
  );
};

/** Hoja de factura con renglones. */
const useFactura = () =>
  useMemo(
    () =>
      lienzo(128, 160, (g) => {
        g.fillStyle = "#f8f9fa";
        g.fillRect(0, 0, 128, 160);
        g.fillStyle = "#1c7ed6";
        g.fillRect(0, 0, 128, 22);
        g.fillStyle = "#868e96";
        for (let y = 36; y < 150; y += 14)
          g.fillRect(10, y, 70 + ((y * 7) % 40), 4);
        g.fillStyle = "#e03131";
        g.fillRect(84, 136, 34, 10);
      }),
    [],
  );

/** "1" gigante dorado hecho de piezas. */
const Uno: React.FC<{ brillo?: number }> = ({ brillo = 0.4 }) => {
  const mat = (
    <meshPhysicalMaterial
      color="#f59f00"
      metalness={0.7}
      roughness={0.25}
      clearcoat={1}
      emissive="#f08c00"
      emissiveIntensity={brillo}
    />
  );
  return (
    <group>
      <mesh castShadow position={[0, 0.5, 0]}>
        <boxGeometry args={[0.16, 1.0, 0.16]} />
        {mat}
      </mesh>
      <mesh castShadow position={[-0.11, 0.9, 0]} rotation={[0, 0, -0.75]}>
        <boxGeometry args={[0.14, 0.3, 0.16]} />
        {mat}
      </mesh>
      <mesh castShadow position={[0, 0.04, 0]}>
        <boxGeometry args={[0.46, 0.08, 0.18]} />
        {mat}
      </mesh>
    </group>
  );
};

/** Lupa (aro, cristal y mango). */
const Lupa: React.FC = () => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow position={[0, 0.16, 0]}>
      <torusGeometry args={[0.08, 0.014, 12, 32]} />
      <meshStandardMaterial color="#343a40" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <circleGeometry args={[0.075, 32]} />
      <meshPhysicalMaterial
        color="#d0ebff"
        transparent
        opacity={0.35}
        roughness={0.02}
        side={THREE.DoubleSide}
      />
    </mesh>
    <mesh castShadow position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.016, 0.018, 0.14, 12]} />
      <meshStandardMaterial color="#5c3a1e" roughness={0.6} />
    </mesh>
  </group>
);

/** Escritorio de auditor: cubierta de madera, lámpara, montaña de facturas, el "1" y el auditor con lupa. */
const Escritorio: React.FC<{ cam: Camara; s: number; brillo?: number }> = ({
  cam,
  s,
  brillo = 0.4,
}) => {
  const factura = useFactura();
  const hojas = useMemo(() => {
    const r = azar(5);
    return Array.from({ length: 34 }, (_, i) => ({
      x: (r() - 0.5) * 0.5,
      z: (r() - 0.5) * 0.4,
      y: 0.82 + i * 0.012,
      rot: (r() - 0.5) * 0.8,
    }));
  }, []);
  return (
    <Lienzo
      cam={cam}
      fondo={FONDO}
      ambiente={0.3}
      luz={{ pos: [2.5, 6, 4], intensidad: 4 }}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#3d2c1e" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 2.5, -2]}>
        <planeGeometry args={[20, 6]} />
        <meshStandardMaterial color="#1d3557" roughness={0.9} />
      </mesh>
      {/* escritorio */}
      <mesh castShadow receiveShadow position={[0, 0.78, 0]}>
        <boxGeometry args={[2.4, 0.06, 1.1]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.5} />
      </mesh>
      {[
        [1.1, 0.48],
        [1.1, -0.48],
        [-1.1, 0.48],
        [-1.1, -0.48],
      ].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 0.38, z]}>
          <boxGeometry args={[0.07, 0.76, 0.07]} />
          <meshStandardMaterial color="#5c3a1e" />
        </mesh>
      ))}
      {/* montaña de facturas */}
      {hojas.map((h, i) => (
        <mesh
          key={i}
          castShadow
          receiveShadow
          position={[h.x - 0.35, h.y, h.z]}
          rotation={[-Math.PI / 2, 0, h.rot]}
        >
          <planeGeometry args={[0.3, 0.38]} />
          <meshStandardMaterial map={factura} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* el "1" que brilla sobre las facturas */}
      <group
        position={[-0.35, 1.25 + Math.sin(s * 2) * 0.03, 0]}
        rotation={[0, Math.sin(s * 0.8) * 0.4, 0]}
      >
        <Uno brillo={brillo} />
      </group>
      <pointLight
        position={[-0.35, 1.8, 0.4]}
        color="#ffd43b"
        intensity={3 * brillo + 1}
        distance={3}
      />
      {/* lámpara de escritorio */}
      <group position={[0.85, 0.81, -0.3]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.04, 24]} />
          <meshStandardMaterial color="#212529" metalness={0.5} />
        </mesh>
        <mesh castShadow position={[0, 0.3, 0]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
          <meshStandardMaterial color="#212529" metalness={0.5} />
        </mesh>
        <mesh castShadow position={[-0.12, 0.6, 0]} rotation={[0, 0, 0.9]}>
          <coneGeometry args={[0.12, 0.18, 24, 1, true]} />
          <meshStandardMaterial
            color="#c92a2a"
            side={THREE.DoubleSide}
            roughness={0.4}
          />
        </mesh>
        <pointLight
          position={[-0.2, 0.52, 0]}
          color="#fff3bf"
          intensity={4}
          distance={2.5}
          castShadow
        />
      </group>
      <Humanoide
        pose={{
          ...poseEn(
            [
              [0, LEE],
              [1.5, PIENSA],
            ],
            (s % 6) * 0.5,
          ),
          pos: [0.95, 0.925, 0.7],
          rotY: Math.PI - 0.7,
        }}
        aspecto={AUDITOR}
        enManoD={<Lupa />}
      />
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
      background: `linear-gradient(${FONDO}f2 0%, ${FONDO}aa 55%, transparent)`,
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
      color: FONDO,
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

const CAM_ESC: Camara = {
  pos: [1.1, 2.2, 3.4],
  mira: [-0.3, 1.45, 0],
  fov: 46,
};

// 1 · Gancho (y cierre)
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const cam = camaraEn(
    [
      [0, CAM_ESC],
      [5, { pos: [0.9, 2.1, 3.0], mira: [-0.3, 1.45, 0], fov: 44 }],
    ],
    s,
  );
  return (
    <>
      <Escritorio cam={cam} s={s} />
      <Velo />
      <Centro top={240}>
        <Grande size={200} color={C.yellow}>
          30 %
        </Grande>
        <Sub size={50} color={C.ink}>
          de los números reales empieza con{" "}
          <span style={{ color: C.yellow }}>1</span>
        </Sub>
      </Centro>
    </>
  );
};
const Gancho = () => <Portada />;

// 2-3 · Analogía: el ahorro crece por porcentaje; de 100 a 200 tarda, de 900 a 1,000 vuela.
const Alcancia: React.FC<{ monedas: number }> = ({ monedas }) => (
  <group>
    <mesh castShadow position={[0, 0.55, 0]} scale={[1.2, 0.95, 0.95]}>
      <sphereGeometry args={[0.45, 32, 24]} />
      <meshPhysicalMaterial color="#d6336c" roughness={0.3} clearcoat={0.8} />
    </mesh>
    <mesh castShadow position={[0.55, 0.55, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.14, 0.16, 0.14, 24]} />
      <meshPhysicalMaterial color="#c2255c" roughness={0.3} clearcoat={0.8} />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh
          castShadow
          position={[0.3, 0.92, 0.2 * s]}
          rotation={[0.3 * s, 0, -0.4]}
        >
          <coneGeometry args={[0.09, 0.18, 12]} />
          <meshPhysicalMaterial color="#c2255c" roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0.38, 0.7, 0.24 * s]}>
          <sphereGeometry args={[0.035, 12, 10]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>
    ))}
    {[
      [0.3, 0.25],
      [0.3, -0.25],
      [-0.3, 0.25],
      [-0.3, -0.25],
    ].map(([x, z], i) => (
      <mesh key={i} castShadow position={[x, 0.12, z]}>
        <cylinderGeometry args={[0.08, 0.07, 0.24, 14]} />
        <meshPhysicalMaterial color="#c2255c" roughness={0.3} />
      </mesh>
    ))}
    <mesh position={[0, 0.98, 0]}>
      <boxGeometry args={[0.22, 0.02, 0.04]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    {/* torre de monedas a un lado */}
    {Array.from({ length: monedas }).map((_, i) => (
      <mesh
        key={i}
        castShadow
        receiveShadow
        position={[-0.95, 0.03 + i * 0.045, 0.2]}
      >
        <cylinderGeometry args={[0.13, 0.13, 0.04, 28]} />
        <meshStandardMaterial
          color="#f59f00"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>
    ))}
  </group>
);

const PISO_DEBATE: React.FC = () => (
  <>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#2a9d8f" roughness={0.8} />
    </mesh>
    <mesh receiveShadow position={[0, 2.5, -2.5]}>
      <planeGeometry args={[20, 6]} />
      <meshStandardMaterial color="#264653" roughness={0.9} />
    </mesh>
  </>
);

const Ahorro: React.FC<{ fin?: boolean }> = ({ fin = false }) => {
  const f = useCurrentFrame();
  const s = f / 30;
  // crece al mismo ritmo (se duplica cada 3.4 s): de 100 a 200 tarda 3.4 s; de 900 a 1,000, ≈ 0.5 s
  const v = fin
    ? Math.min(1000, 880 * Math.pow(2, Math.max(0, s - 0.3) / 3.4))
    : Math.min(200, 100 * Math.pow(2, s / 3.4));
  const monedas = Math.round(4 + (fin ? 24 : (v - 100) / 6));
  const primero = String(Math.floor(v))[0];
  const cam: Camara = { pos: [-0.1, 1.5, 4.0], mira: [-0.2, 0.6, 0], fov: 46 };
  const tramos = BENFORD;
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#264653"
        ambiente={0.3}
        luz={{ pos: [2.5, 6, 4], intensidad: 4 }}
      >
        <PISO_DEBATE />
        <group position={[0.15, 0, 0]}>
          <Alcancia monedas={monedas} />
        </group>
      </Lienzo>
      <Velo alto={760} />
      <Centro top={230}>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 170,
            color: C.ink,
            lineHeight: 1,
          }}
        >
          <span style={{ color: C.yellow }}>{primero}</span>
          {Math.floor(v).toLocaleString("en-US").slice(1)}
        </div>
        <Sub size={46} color={C.ink}>
          {fin
            ? "de 900 a 1,000: ¡casi nada!"
            : "de 100 a 200: hay que duplicar"}
        </Sub>
        {/* tiempo que pasa con cada primer dígito, de 100 a 1,000 */}
        <div
          style={{
            display: "flex",
            width: 900,
            height: 62,
            marginTop: 18,
            borderRadius: 16,
            overflow: "hidden",
            opacity: fin ? 1 : 0.9,
          }}
        >
          {tramos.map((p, i) => {
            const activo = String(i + 1) === primero;
            return (
              <div
                key={i}
                style={{
                  width: `${p * 100}%`,
                  background: activo
                    ? C.yellow
                    : i === 0
                      ? "#e9c46a"
                      : i === 8
                        ? "#e76f51"
                        : "#457b9d",
                  borderRight: "3px solid #14213d",
                  color: FONDO,
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 34,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
        <div
          style={{ fontFamily: MONO, fontSize: 28, color: C.dim, marginTop: 8 }}
        >
          tiempo con cada primer dígito
        </div>
      </Centro>
      <Sfx src="tick.wav" at={fin ? 20 : 4} volume={0.3} />
    </>
  );
};
const Analogia1 = () => <Ahorro />;
const Analogia2 = () => <Ahorro fin />;

// 4-5 · Concepto y facturas inventadas: barras 3D con sombra.
const COLORES = [
  "#f59f00",
  "#e76f51",
  "#e63946",
  "#d6336c",
  "#ae3ec9",
  "#7048e8",
  "#1c7ed6",
  "#1098ad",
  "#2a9d8f",
];
const Barras: React.FC<{ s: number; parejo?: number; cam: Camara }> = ({
  s,
  parejo = 0,
  cam,
}) => (
  <Lienzo
    cam={cam}
    fondo={FONDO}
    ambiente={0.3}
    luz={{ pos: [3, 7, 5], intensidad: 4 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#1d3557" roughness={0.8} />
    </mesh>
    {BENFORD.map((p, i) => {
      const k = resorte(s - 0.15 - i * 0.07);
      const h = Math.max(0.01, (p * (1 - parejo) + (1 / 9) * parejo) * 7 * k);
      const x = (i - 4) * 0.36;
      return (
        <group key={i} position={[x, 0, 0]}>
          {/* fantasma de la ley real cuando se muestran las cifras inventadas */}
          {parejo > 0 ? (
            <mesh position={[0, (p * 7) / 2, 0]}>
              <boxGeometry args={[0.3, p * 7, 0.3]} />
              <meshStandardMaterial
                color="#74c0fc"
                transparent
                opacity={0.22}
              />
            </mesh>
          ) : null}
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[0.24, h, 0.24]} />
            <meshPhysicalMaterial
              color={parejo > 0.5 ? "#e03131" : COLORES[i]}
              roughness={0.3}
              clearcoat={0.6}
            />
          </mesh>
          <Texto3D
            txt={String(i + 1)}
            pos={[0, -0.0 + 0.16, 0.32]}
            tam={0.36}
          />
          {parejo < 0.5 && k > 0.6 ? (
            <Texto3D
              txt={`${(p * 100).toFixed(p > 0.1 ? 0 : 1)}%`}
              pos={[0, h + 0.18, 0]}
              tam={0.42}
              color="#ffd43b"
            />
          ) : null}
        </group>
      );
    })}
  </Lienzo>
);

const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  return (
    <>
      <Barras s={s} cam={orbita([0, 0.9, 0], 6.4, 1.7, 0.0 + s * 0.03, 46)} />
      <Velo alto={640} />
      <Centro top={250}>
        <Etiqueta>ley de Benford</Etiqueta>
        <Sub size={48} color={C.ink}>
          el <span style={{ color: C.yellow }}>1</span> va primero en 3 de cada
          10
        </Sub>
      </Centro>
      <Sfx src="whoosh.wav" at={4} volume={0.3} />
    </>
  );
};

const Inventadas = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const parejo = interpolate(s, [0.3, 1.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Barras
        s={s + 3}
        parejo={parejo}
        cam={orbita([0, 0.9, 0], 6.4, 1.7, 0.1 + s * 0.03, 46)}
      />
      <Velo alto={640} />
      <Centro top={250}>
        <Etiqueta fondo="#ff6b6b">❌ cifras inventadas</Etiqueta>
        <Sub size={48} color={C.ink}>
          todos los dígitos <span style={{ color: "#ff8787" }}>parejos</span>
        </Sub>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 30,
            color: "#74c0fc",
            marginTop: 6,
          }}
        >
          azul claro: lo que dice la ley
        </div>
      </Centro>
      <Sfx src="boom.wav" at={30} volume={0.3} />
    </>
  );
};

// 6 · Grecia: la mayor desviación entre los países del euro (alturas ilustrativas).
const PAISES: [string, number, string][] = [
  ["DE", 0.35, "#495057"],
  ["FR", 0.4, "#495057"],
  ["ES", 0.3, "#495057"],
  ["IT", 0.38, "#495057"],
  ["PT", 0.33, "#495057"],
  ["BE", 0.62, "#495057"],
  ["GR", 1.0, "#1c7ed6"],
];
const Grecia = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const p = usePop(Math.round(2.4 * 30), 9);
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.6, 6.6], mira: [0, 0.9, 0], fov: 46 }],
      [5.5, { pos: [0.5, 1.6, 6.0], mira: [0.3, 1.0, 0], fov: 46 }],
    ],
    s,
  );
  const rayas = useMemo(
    () =>
      lienzo(64, 256, (g) => {
        for (let i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? "#ffffff" : "#0d5eaf";
          g.fillRect(0, (i * 256) / 9, 64, 256 / 9 + 1);
        }
      }),
    [],
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo={FONDO}
        ambiente={0.3}
        luz={{ pos: [3, 7, 5], intensidad: 4 }}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#1d3557" roughness={0.8} />
        </mesh>
        {PAISES.map(([pais, v, c], i) => {
          const k = resorte(s - 0.2 - i * 0.12);
          const h = Math.max(0.01, v * 2.4 * k);
          const gr = pais === "GR";
          return (
            <group key={pais} position={[(i - 3) * 0.42, 0, 0]}>
              <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
                <boxGeometry args={[0.3, h, 0.3]} />
                {gr ? (
                  <meshStandardMaterial map={rayas} roughness={0.4} />
                ) : (
                  <meshStandardMaterial color={c} roughness={0.5} />
                )}
              </mesh>
              <Texto3D txt={pais} pos={[0, 0.16, 0.36]} tam={0.36} />
            </group>
          );
        })}
      </Lienzo>
      <Velo alto={720} />
      <Centro top={240}>
        <Sub size={46} color={C.dim}>
          qué tanto se alejan de la ley · 2011
        </Sub>
        <div
          style={{
            marginTop: 12,
            opacity: s >= 2.4 ? 1 : 0,
            scale: interpolate(p, [0, 1], [1.5, 1]),
          }}
        >
          <Etiqueta fondo="#74c0fc" size={62}>
            🇬🇷 Grecia: la que más
          </Etiqueta>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 28,
            color: C.dim,
            marginTop: 12,
          }}
        >
          Rauch et al., German Economic Review (2011) · alturas ilustrativas
        </div>
      </Centro>
      <Sfx src="ding.wav" at={72} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 3D", voz: "f1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía ahorro 3D", voz: "f2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía 900 a 1000 3D", voz: "f3", Comp: Analogia2, aire: 4 },
  { nombre: "3 Concepto barras 3D", voz: "f4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo inventadas 3D", voz: "f5", Comp: Inventadas, aire: 4 },
  { nombre: "4 Ejemplo Grecia 3D", voz: "f6", Comp: Grecia, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "f7", Comp: Final, aire: 3 },
];

export const TOTAL_BENFORD = linea(S, ESCENAS).total;

export const Benford: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#f59f00" />
);

/** El escritorio con el "1" dorado, para la miniatura. */
export const BenfordMini: React.FC = () => (
  <Escritorio
    cam={{ pos: [0.9, 2.1, 3.0], mira: [-0.3, 1.45, 0], fov: 44 }}
    s={1}
    brillo={0.8}
  />
);
