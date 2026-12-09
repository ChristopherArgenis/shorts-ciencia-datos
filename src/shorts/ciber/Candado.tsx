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
  poseEn,
  type Aspecto,
  type V3,
} from "../../kit/three/Humanoide";
import {
  CRUZADO,
  DE_PIE,
  PIENSA,
  PREOCUPADO,
  SENALA_FRENTE,
} from "../../kit/three/poses";
import { EdificioModerno, Farol, useAdoquin } from "../../kit/three/Ciudad";
import { camaraEn } from "../../kit/three/Camara";
import duraciones from "../../voz-duraciones.json";

// "El candado del navegador no significa 'seguro'" — HTTPS cifra el viaje, no garantiza al sitio.
// APWG: ya en el 1.er trimestre de 2019, el 58 % de los sitios de phishing usaban HTTPS (candado).
// Regla de la serie: protegerse, no atacar. Estilo: sombras, sin pasteles, utilería con detalle, contorno de tinta.
// Orientación: todo lo que se lee (pantallas, letreros, cartas) mira a +Z, hacia la cámara; las personas
// miran a +Z con rotY = 0 y se giran hacia lo que tocan o miran.

const S = "ciber3" as const;
const DUR = duraciones[S] as Record<string, number>;
const TINTA = "#14110f";
const DORADO = "#f2b705";

const LADRON: Aspecto = {
  piel: "#c68b59",
  torso: "#212529",
  brazos: "#212529",
  pantalon: "#343a40",
  zapatos: "#111111",
  cabello: "#111111",
  peinado: "corto",
};
const LADRON2: Aspecto = {
  ...LADRON,
  piel: "#e0ac85",
  torso: "#3b2a5c",
  brazos: "#3b2a5c",
  peinado: "copete",
  cabello: "#5c3a12",
};

/* ---------------- utilería ---------------- */

const useTex = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

const Caja: React.FC<{
  a: V3;
  p?: V3;
  c: string;
  r?: V3;
  e?: number;
  m?: number;
}> = ({ a, p = [0, 0, 0], c, r = [0, 0, 0], e = 0, m = 0.1 }) => (
  <mesh castShadow receiveShadow position={p} rotation={r}>
    <boxGeometry args={a} />
    <meshStandardMaterial
      color={c}
      roughness={0.55}
      metalness={m}
      emissive={e ? c : "#000"}
      emissiveIntensity={e}
    />
  </mesh>
);

/** Candadito dibujado en un canvas (para barras de dirección y pantallas). */
const dibujaCandado = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  k: number,
  color = "#2b8a3e",
) => {
  g.strokeStyle = color;
  g.lineWidth = 7 * k;
  g.beginPath();
  g.arc(x + 20 * k, y + 22 * k, 13 * k, Math.PI, 0);
  g.stroke();
  g.fillStyle = color;
  g.fillRect(x + 2 * k, y + 22 * k, 36 * k, 30 * k);
};

/** Candado 3D: cuerpo dorado, arco metálico y bocallave al frente (+Z). */
export const Candado3D: React.FC<{ abre?: number }> = ({ abre = 0 }) => (
  <group>
    <Caja a={[1.1, 0.9, 0.42]} c={DORADO} m={0.6} />
    <Caja a={[1.14, 0.08, 0.46]} p={[0, 0.4, 0]} c="#d99a00" m={0.6} />
    <group position={[0, 0.45 + abre * 0.25, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.36, 0.09, 16, 40, Math.PI]} />
        <meshStandardMaterial
          color="#adb5bd"
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>
      {[-0.36, 0.36].map((x) => (
        <mesh key={x} castShadow position={[x, -0.1, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.2, 16]} />
          <meshStandardMaterial
            color="#adb5bd"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
    <mesh position={[0, 0.06, 0.215]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
      <meshStandardMaterial color={TINTA} />
    </mesh>
    <Caja a={[0.07, 0.2, 0.02]} p={[0, -0.08, 0.215]} c={TINTA} />
    {/* tornillos */}
    {[-0.42, 0.42].map((x) =>
      [-0.32, 0.28].map((y) => (
        <mesh
          key={`${x}${y}`}
          position={[x, y, 0.215]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.035, 0.035, 0.02, 12]} />
          <meshStandardMaterial color="#b07d00" metalness={0.7} />
        </mesh>
      )),
    )}
  </group>
);

/** Ventana de navegador con la página de un banco falso. Mira a +Z. */
export const Navegador: React.FC<{ resalta?: number }> = ({ resalta = 0 }) => {
  const barra = useTex(1200, 128, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 1200, 128);
    dibujaCandado(g, 30, 34, 1.1);
    g.font = "bold 62px sans-serif";
    g.textBaseline = "middle";
    let x = 100;
    const pon = (t: string, c: string) => {
      g.fillStyle = c;
      g.fillText(t, x, 66);
      x += g.measureText(t).width;
    };
    pon("https://", "#868e96");
    pon("banco-segur", "#212529");
    pon("0", "#e03131");
    pon(".com", "#212529");
  });
  const pagina = useTex(800, 1000, (g) => {
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 0, 800, 1000);
    g.fillStyle = "#0b3d91";
    g.fillRect(0, 0, 800, 170);
    g.fillStyle = "#ffd43b";
    g.beginPath();
    g.arc(110, 85, 50, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.font = "bold 92px sans-serif";
    g.fillText("BANCO", 190, 118);
    g.font = "bold 46px sans-serif";
    ["Usuario", "Contraseña"].forEach((t, i) => {
      g.fillStyle = "#fff";
      g.fillText(t, 80, 300 + i * 220);
      g.fillStyle = "#e9ecef";
      g.fillRect(80, 330 + i * 220, 640, 100);
    });
    g.fillStyle = "#adb5bd";
    g.font = "bold 60px sans-serif";
    g.fillText("••••••••", 110, 760);
    g.fillStyle = "#fab005";
    g.fillRect(80, 820, 640, 120);
    g.fillStyle = TINTA;
    g.font = "bold 64px sans-serif";
    g.fillText("ENTRAR", 285, 903);
  });
  return (
    <group>
      <Caja a={[2.7, 3.5, 0.12]} c="#212529" />
      <Caja a={[2.6, 0.5, 0.05]} p={[0, 1.45, 0.07]} c="#495057" />
      {["#fa5252", "#fab005", "#40c057"].map((c, i) => (
        <mesh
          key={c}
          position={[-1.12 + i * 0.17, 1.45, 0.11]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.03, 16]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
      <mesh position={[0.28, 1.45, 0.1]}>
        <planeGeometry args={[1.95, 0.3]} />
        <meshStandardMaterial
          map={barra}
          emissive="#ffffff"
          emissiveMap={barra}
          emissiveIntensity={0.15 + resalta * 0.5}
        />
      </mesh>
      {/* marco rojo que resalta la dirección */}
      {resalta > 0
        ? (
            [
              [0, 0.17, 2.0, 0.03],
              [0, -0.17, 2.0, 0.03],
              [-1.0, 0, 0.03, 0.37],
              [1.0, 0, 0.03, 0.37],
            ] as const
          ).map(([x, y, w, h], i) => (
            <Caja
              key={i}
              a={[w, h, 0.02]}
              p={[0.28 + x, 1.45 + y, 0.12]}
              c="#e03131"
              e={resalta}
            />
          ))
        : null}
      <mesh position={[0, -0.27, 0.065]}>
        <planeGeometry args={[2.5, 2.85]} />
        <meshStandardMaterial map={pagina} roughness={0.7} />
      </mesh>
    </group>
  );
};

/** Sobre visto por detrás (solapa y sello de lacre) mirando a +Z; la carta sale por arriba. */
const triangulo = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0);
  s.lineTo(0.45, 0);
  s.lineTo(0, -0.36);
  s.lineTo(-0.45, 0);
  return s;
})();

/** `frente`: se ve el lado de la dirección y la solapa queda detrás (para la escena de la carta). */
const Sobre3D: React.FC<{
  abre?: number;
  carta?: number;
  sello?: boolean;
  frente?: boolean;
}> = ({ abre = 0, carta = 0, sello = true, frente = false }) => {
  const texFrente = useTex(640, 420, (g) => {
    g.fillStyle = "#e9c46a";
    g.fillRect(0, 0, 640, 420);
    g.fillStyle = "#c92a2a";
    g.fillRect(500, 30, 110, 130);
    g.strokeStyle = "#fff";
    g.lineWidth = 6;
    g.setLineDash([10, 8]);
    g.strokeRect(508, 38, 94, 114);
    g.setLineDash([]);
    g.fillStyle = "#14110f";
    g.font = "italic bold 54px serif";
    g.fillText("Para: tú", 170, 270);
    g.fillRect(170, 300, 330, 5);
  });
  const texCarta = useTex(800, 540, (g) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, 800, 540);
    g.fillStyle = "#0b3d91";
    g.font = "bold 62px sans-serif";
    g.fillText("Hola, soy tu banco.", 40, 90);
    g.fillStyle = "#212529";
    g.font = "44px sans-serif";
    g.fillText("Escribe aquí tu contraseña:", 40, 175);
    g.strokeStyle = "#212529";
    g.lineWidth = 5;
    g.strokeRect(40, 205, 720, 90);
    g.font = "italic 44px serif";
    g.fillText("Atentamente,", 40, 390);
    g.fillStyle = "#e03131";
    g.font = "bold italic 66px serif";
    g.fillText("¿¿Tu Banco??", 40, 475);
  });
  return (
    <group>
      {/* carta: escondida dentro del sobre (z = 0) y sale por arriba */}
      <mesh position={[0, -0.25 + carta * 0.56, 0]} castShadow>
        <planeGeometry args={[0.82, 0.55]} />
        <meshStandardMaterial map={texCarta} side={THREE.DoubleSide} />
      </mesh>
      <Caja a={[0.92, 0.6, 0.03]} p={[0, -0.25, 0]} c="#e9c46a" />
      {/* solapa con bisagra en el borde superior: se abre hacia atrás, para no tapar la carta */}
      {frente ? (
        <mesh position={[0, -0.25, 0.016]}>
          <planeGeometry args={[0.92, 0.6]} />
          <meshStandardMaterial map={texFrente} roughness={0.8} />
        </mesh>
      ) : null}
      <group
        position={[0, 0.05, frente ? -0.017 : 0.017]}
        rotation={[abre * Math.PI * 0.95, 0, 0]}
      >
        <mesh castShadow>
          <shapeGeometry args={[triangulo]} />
          <meshStandardMaterial color="#d4a84f" side={THREE.DoubleSide} />
        </mesh>
        {sello && !frente ? (
          <mesh
            position={[0, -0.3, 0.015]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.075, 0.085, 0.03, 20]} />
            <meshStandardMaterial color="#c92a2a" roughness={0.35} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

/** Laptop con la pantalla mirando a +Z. */
const Laptop: React.FC = () => {
  const pantalla = useTex(640, 400, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#e9ecef";
    g.fillRect(0, 0, 640, 60);
    dibujaCandado(g, 14, 10, 0.75);
    g.fillStyle = "#212529";
    g.font = "bold 32px sans-serif";
    g.fillText("banco-segur0.com", 60, 42);
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 60, 640, 340);
    g.fillStyle = "#fff";
    g.font = "bold 56px sans-serif";
    g.fillText("BANCO", 60, 150);
    g.fillStyle = "#e9ecef";
    g.fillRect(60, 190, 520, 60);
    g.fillRect(60, 280, 520, 60);
  });
  return (
    <group>
      <Caja a={[1.2, 0.05, 0.8]} p={[0, 0.025, 0]} c="#adb5bd" m={0.6} />
      <Caja a={[1.05, 0.01, 0.4]} p={[0, 0.055, -0.12]} c="#343a40" />
      <Caja a={[0.4, 0.01, 0.22]} p={[0, 0.055, 0.24]} c="#868e96" />
      <group position={[0, 0.05, -0.4]} rotation={[-0.25, 0, 0]}>
        <Caja a={[1.2, 0.78, 0.04]} p={[0, 0.39, 0]} c="#adb5bd" m={0.6} />
        <mesh position={[0, 0.4, 0.021]}>
          <planeGeometry args={[1.1, 0.68]} />
          <meshStandardMaterial
            map={pantalla}
            emissive="#ffffff"
            emissiveMap={pantalla}
            emissiveIntensity={0.55}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ---------------- 2D ---------------- */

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
      border: `6px solid ${TINTA}`,
      boxShadow: `8px 8px 0 ${TINTA}`,
    }}
  >
    {children}
  </div>
);

/* ---------------- escenas ---------------- */

const CAM_INICIO: Camara = {
  pos: [0.45, 2.9, 7.4],
  mira: [0.3, 2.55, 0],
  fov: 40,
};
const CAM_CERCA: Camara = {
  pos: [0.35, 2.75, 6.5],
  mira: [0.35, 2.4, 0],
  fov: 40,
};

/** Banco falso con candado: abre el video (cuadro 0 lleno) y lo cierra en el mismo encuadre (bucle). */
const Escaparate: React.FC<{
  cam: Camara;
  s: number;
  asoma: number;
  resalta?: number;
}> = ({ cam, s, asoma, resalta = 0 }) => (
  <Lienzo
    cam={cam}
    fondo="#0b7285"
    ambiente={0.3}
    luz={{ pos: [3, 6, 5], intensidad: 4 }}
    contorno={0.004}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#c2410c" roughness={0.9} />
    </mesh>
    <group position={[-0.2, 2.1, -0.3]}>
      <Navegador resalta={resalta} />
    </group>
    {/* el ladrón se asoma por detrás de la ventana y mira hacia el candado (a su izquierda) */}
    <Humanoide
      pose={{
        ...poseEn(
          [
            [0, PIENSA],
            [1.2, PIENSA],
          ],
          s,
        ),
        pos: [1.2 + asoma * 0.4, 0.925, -0.7],
        rotY: -0.7,
      }}
      aspecto={LADRON}
    />
    <group
      position={[-0.45, 0.75 + Math.sin(s * 2) * 0.03, 0.6]}
      rotation={[0, 0.25, 0]}
      scale={1.35}
    >
      <Candado3D />
    </group>
    <pointLight
      position={[-0.3, 1.2, 1.8]}
      color="#ffd43b"
      intensity={2}
      distance={3}
    />
  </Lienzo>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_INICIO],
      [DUR.q1 + 0.2, CAM_CERCA],
    ],
    s,
  );
  return (
    <>
      <Escaparate cam={cam} s={s} asoma={Math.min(1, s / 1.2)} />
      <Velo alto={560} />
      <Centro top={230}>
        <Etiqueta fondo="#ffd43b" size={92}>
          🔒 ≠ SEGURO
        </Etiqueta>
      </Centro>
    </>
  );
};

/** 2a · Un sobre cerrado viaja por un tubo de vidrio (vertical): los ladrones no lo pueden abrir. */
const Tubo: React.FC = () => (
  <group>
    <mesh position={[0, 2.2, 0]}>
      <cylinderGeometry args={[0.6, 0.6, 4.4, 32, 1, true]} />
      <meshStandardMaterial
        color="#a5d8ff"
        transparent
        opacity={0.22}
        roughness={0.05}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
    {[0.15, 1.2, 2.25, 3.3, 4.35].map((y) => (
      <mesh
        key={y}
        castShadow
        position={[0, y, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.62, 0.05, 10, 40]} />
        <meshStandardMaterial color="#868e96" metalness={0.8} roughness={0.3} />
      </mesh>
    ))}
    <Caja a={[1.6, 0.3, 1.6]} p={[0, 0.15, 0]} c="#495057" m={0.5} />
  </group>
);

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const y = interpolate(s, [0, DUR.q2 + 0.2], [0.75, 3.1], {
    extrapolateRight: "clamp",
  });
  const choque = (t: number) =>
    poseEn(
      [
        [0, DE_PIE],
        [0.5, SENALA_FRENTE],
        [1.1, SENALA_FRENTE],
        [1.6, PREOCUPADO],
      ],
      t,
    );
  return (
    <>
      <Lienzo
        cam={{ pos: [0, 2.0, 6.0], mira: [0, 2.15, 0], fov: 42 }}
        fondo="#1864ab"
        ambiente={0.3}
        luz={{ pos: [3, 6, 5], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#2b2d42" roughness={0.9} />
        </mesh>
        <Tubo />
        <group
          position={[0, y, 0]}
          rotation={[0, Math.sin(s * 3) * 0.15, Math.sin(s * 2) * 0.05]}
        >
          <Sobre3D />
        </group>
        {/* izquierdo mira a +X (hacia el tubo), derecho a −X; los dos un poco hacia la cámara */}
        <Humanoide
          pose={{
            ...choque(s),
            pos: [-1.25, 0.925, 0.35],
            rotY: Math.PI / 2 - 0.35,
          }}
          aspecto={LADRON}
        />
        <Humanoide
          pose={{
            ...choque(s - 0.3),
            pos: [1.25, 0.925, 0.35],
            rotY: -Math.PI / 2 + 0.35,
          }}
          aspecto={LADRON2}
        />
      </Lienzo>
      <Velo alto={520} />
      <Centro top={230}>
        <Etiqueta fondo="#69db7c" size={70}>
          ✉️ cerrado en el camino
        </Etiqueta>
      </Centro>
      <Sfx src="whoosh.wav" at={4} volume={0.3} />
    </>
  );
};

/** 2b · El sobre llega, se abre y la carta la firma… ¿tu banco? Detrás, el ladrón con la pluma. */
const Pluma: React.FC = () => (
  <group rotation={[0, 0, -0.4]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.015, 0.015, 0.22, 10]} />
      <meshStandardMaterial color="#1c7ed6" />
    </mesh>
    <mesh position={[0, -0.13, 0]}>
      <coneGeometry args={[0.015, 0.04, 10]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.8} />
    </mesh>
  </group>
);

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  // la solapa ya llega abierta (doblada hacia atrás): a medio abrir parecía una rebanada de pastel
  const abre = 1;
  const carta = interpolate(s, [0.5, 1.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const entra = interpolate(s, [1.0, 1.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = usePop(Math.round(1.1 * 30), 10);
  return (
    <>
      <Lienzo
        cam={{ pos: [0.2, 2.0, 4.3], mira: [0.1, 1.45, 0], fov: 42 }}
        fondo="#7048e8"
        ambiente={0.3}
        luz={{ pos: [2, 5, 4], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#8a5a2b" roughness={0.9} />
        </mesh>
        {/* mesa */}
        <Caja a={[2.0, 0.08, 1.0]} p={[0, 0.76, 0.2]} c="#6b3e1f" />
        {[-0.9, 0.9].map((x) =>
          [-0.2, 0.6].map((z) => (
            <Caja
              key={`${x}${z}`}
              a={[0.07, 0.76, 0.07]}
              p={[x, 0.38, z]}
              c="#4a2a14"
            />
          )),
        )}
        {/* el sobre, de pie sobre la mesa, mirando a la cámara */}
        <group position={[0, 1.38, 0.45]} scale={1.05}>
          <Sobre3D abre={abre} carta={carta} frente />
        </group>
        {/* el ladrón llega por detrás, de frente a la cámara, con la pluma */}
        <Humanoide
          pose={{
            ...poseEn(
              [
                [0, DE_PIE],
                [1, SENALA_FRENTE],
              ],
              entra,
            ),
            pos: [0.95 - entra * 0.15, 0.925, -0.55 + entra * 0.1],
            rotY: -0.35,
          }}
          aspecto={LADRON}
          enManoD={entra > 0.5 ? <Pluma /> : undefined}
        />
      </Lienzo>
      <Velo alto={480} />
      <Centro top={230}>
        <div
          style={{
            scale: String(interpolate(p, [0, 1], [1.3, 1])),
            opacity: s > 1.1 ? 1 : 0,
          }}
        >
          <Etiqueta fondo="#ff8787" size={74}>
            ¿quién lo escribió?
          </Etiqueta>
        </div>
      </Centro>
      <Sfx src="pop.wav" at={34} volume={0.35} />
    </>
  );
};

/** 3 · Concepto: túnel de vidrio de tu laptop al sitio. Cifrado = el túnel; el sitio puede ser de un ladrón. */
const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const piso = useAdoquin([4, 12]);
  const letrero = useTex(800, 200, (g) => {
    g.fillStyle = "#212529";
    g.fillRect(0, 0, 800, 200);
    g.fillStyle = "#ff8787";
    g.font = "bold 92px sans-serif";
    g.textAlign = "center";
    g.fillText("banco-segur0", 400, 132);
  });
  const p = usePop(Math.round(DUR.q4 * 0.55 * 30), 10);
  const cam = camaraEn(
    [
      [0, { pos: [1.4, 1.9, 3.1], mira: [0.15, 1.25, -1.6], fov: 46 }],
      [DUR.q4, { pos: [1.1, 1.85, 2.4], mira: [0.15, 1.25, -1.9], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#0b7285"
        ambiente={0.3}
        luz={{ pos: [3, 6, 4], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#2b8a3e" roughness={0.95} />
        </mesh>
        <mesh
          receiveShadow
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.005, -1]}
        >
          <planeGeometry args={[2.2, 8]} />
          <meshStandardMaterial map={piso} roughness={0.85} />
        </mesh>
        {/* escritorio con la laptop: la pantalla mira a la cámara (+Z) */}
        <Caja a={[1.8, 0.08, 1.1]} p={[0, 0.76, 1.3]} c="#6b3e1f" />
        {[-0.8, 0.8].map((x) =>
          [0.85, 1.75].map((z) => (
            <Caja
              key={`${x}${z}`}
              a={[0.07, 0.76, 0.07]}
              p={[x, 0.38, z]}
              c="#4a2a14"
            />
          )),
        )}
        <group position={[0, 0.8, 1.45]}>
          {/* la pantalla mira a la cámara (tú); el túnel sale por detrás de ella, hacia el sitio */}
          <Laptop />
        </group>
        {/* túnel de vidrio: de la laptop (z = 1) al sitio (z = −3.6) */}
        <mesh position={[0, 1.15, -1.3]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 4.6, 28, 1, true]} />
          <meshStandardMaterial
            color="#99e9f2"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {[0.8, -0.4, -1.6, -2.8].map((z) => (
          <mesh key={z} castShadow position={[0, 1.15, z]}>
            <torusGeometry args={[0.33, 0.03, 8, 32]} />
            <meshStandardMaterial
              color="#adb5bd"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
        ))}
        {/* paquetes cifrados (cubitos dorados) viajando por el túnel */}
        {Array.from({ length: 6 }, (_, i) => {
          const z = 0.9 - (((s * 1.6 + i * 0.75) % 4.5) + 0);
          return (
            <mesh
              key={i}
              position={[0, 1.15, z]}
              rotation={[s * 2 + i, s * 3 + i, 0]}
            >
              <boxGeometry args={[0.13, 0.13, 0.13]} />
              <meshStandardMaterial
                color={DORADO}
                emissive={DORADO}
                emissiveIntensity={0.7}
                metalness={0.4}
              />
            </mesh>
          );
        })}
        {/* el sitio: edificio moderno con letrero, y en la puerta, el ladrón (de frente a la cámara) */}
        <group position={[0, 0, -4.4]}>
          <EdificioModerno ancho={2.6} alto={3.4} color="#495057" />
          <mesh position={[0, 2.0, 1.02]}>
            <planeGeometry args={[2.0, 0.5]} />
            <meshStandardMaterial
              map={letrero}
              emissive="#ffffff"
              emissiveMap={letrero}
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
        <Humanoide
          pose={{ ...CRUZADO, pos: [0.75, 0.925, -3.1], rotY: -0.25 }}
          aspecto={LADRON}
        />
        <group position={[-1.4, 0, -3.0]}>
          <Farol encendido />
        </group>
      </Lienzo>
      <Velo alto={540} />
      <Centro top={220}>
        <Etiqueta fondo="#99e9f2" size={66}>
          🔒 HTTPS = túnel
        </Etiqueta>
        <div
          style={{
            scale: String(interpolate(p, [0, 1], [1.3, 1])),
            opacity: p > 0.01 ? 1 : 0,
            marginTop: 26,
          }}
        >
          <Etiqueta fondo="#ff8787" size={60}>
            no garantía del sitio
          </Etiqueta>
        </div>
      </Centro>
    </>
  );
};

/** 4 · Ejemplo real: 58 de cada 100 páginas de phishing con candado (APWG, 2019) y luego: mira la dirección. */
const PAGINAS = (() => {
  // orden fijo y "al azar" en que se encienden las 58
  const orden = Array.from({ length: 100 }, (_, i) => i);
  let x = 7;
  for (let i = 99; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = Math.floor((x / 233280) * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  const rango = new Array(100).fill(-1);
  orden.slice(0, 58).forEach((p, k) => (rango[p] = k));
  return rango;
})();

const Cuadricula: React.FC<{ n: number }> = ({ n }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(10, 74px)",
      gap: 10,
    }}
  >
    {PAGINAS.map((k, i) => {
      const on = k >= 0 && k < n;
      return (
        <div
          key={i}
          style={{
            width: 74,
            height: 74,
            borderRadius: 12,
            background: on ? "#ffd43b" : "#ffffff22",
            border: `4px solid ${on ? TINTA : "#ffffff33"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
          }}
        >
          {on ? "🔒" : ""}
        </div>
      );
    })}
  </div>
);

const Ejemplo = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const corte = DUR.q5 * 0.6;
  const n = Math.round(
    interpolate(s, [0.3, corte - 0.8], [0, 58], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const segunda = s >= corte;
  const cam = camaraEn(
    [
      [0, CAM_INICIO],
      [corte, CAM_INICIO],
      [
        corte + 1.2,
        { pos: [0.5, 3.45, 2.2], mira: [0.4, 3.45, -0.3], fov: 38 },
      ],
    ],
    s,
  );
  const resalta = segunda ? 0.6 + 0.4 * Math.sin((s - corte) * 6) : 0;
  return (
    <>
      <Escaparate cam={cam} s={3} asoma={1} resalta={resalta} />
      {segunda ? null : (
        <div
          style={{ position: "absolute", inset: 0, background: "#0b1630dd" }}
        />
      )}
      {segunda ? (
        <>
          <Velo alto={520} />
          <Centro top={230}>
            <Etiqueta fondo="#ffd43b" size={66}>
              👀 mira la dirección
            </Etiqueta>
          </Centro>
          <Centro top={1180}>
            <div
              style={{
                background: "#f8f9fa",
                border: `6px solid ${TINTA}`,
                borderRadius: 20,
                padding: "14px 26px",
                fontFamily: MONO,
                fontWeight: 800,
                fontSize: 50,
                color: "#212529",
                boxShadow: `8px 8px 0 ${TINTA}`,
              }}
            >
              <div>
                ✅ banco<span style={{ color: "#2b8a3e" }}>seguro</span>.com
              </div>
              <div style={{ marginTop: 8 }}>
                ❌ banco<span style={{ color: "#e03131" }}>-segur0</span>.com
              </div>
            </div>
          </Centro>
        </>
      ) : (
        <Centro top={250}>
          <Sub size={46} color={C.dim}>
            páginas de phishing · 2019
          </Sub>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 18,
              marginBottom: 26,
            }}
          >
            <Grande size={170} color={C.yellow}>
              {n}
            </Grande>
            <span
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 60,
                color: C.ink,
              }}
            >
              de cada 100 🔒
            </span>
          </div>
          <Cuadricula n={n} />
          <div
            style={{
              fontFamily: MONO,
              fontSize: 30,
              color: C.dim,
              marginTop: 24,
            }}
          >
            APWG · 1.er trimestre de 2019
          </div>
        </Centro>
      )}
      <Sfx src="tick.wav" at={20} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round((corte - 0.8) * 30)} volume={0.35} />
      <Sfx src="whoosh.wav" at={Math.round(corte * 30)} volume={0.3} />
    </>
  );
};

/** 5 · Cierre en bucle: vuelve exactamente al encuadre del cuadro 0. */
const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_CERCA],
      [DUR.q6 + 0.1, CAM_INICIO],
    ],
    s,
  );
  return (
    <>
      <Escaparate cam={cam} s={0} asoma={0} />
      <Velo alto={560} />
      <Centro top={230}>
        <Etiqueta fondo="#ffd43b" size={70}>
          👀 revisa la dirección
        </Etiqueta>
      </Centro>
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho candado 3D", voz: "q1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía tubo 3D", voz: "q2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía carta 3D", voz: "q3", Comp: Analogia2, aire: 6 },
  { nombre: "3 Concepto túnel 3D", voz: "q4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo APWG", voz: "q5", Comp: Ejemplo, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 3 },
];

export const TOTAL_CIBER3 = linea(S, ESCENAS).total;

export const Candado: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />
);
