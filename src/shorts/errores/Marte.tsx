import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, type Aspecto, type V3 } from "../../kit/three/Humanoide";
import { LEE, SENALA_FRENTE } from "../../kit/three/poses";
import { camaraEn, temblor } from "../../kit/three/Camara";
import { azar, Cielo, Halo } from "../../kit/three/Espacio";
import { Caja, mirarA, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #1 · "Una nave de 125 millones se perdió en Marte por usar libras" (Mars Climate Orbiter).
// Datos: NASA, informe de la junta investigadora (fase I, 10 nov 1999): el archivo "Small Forces" del software de
// tierra daba el impulso de los propulsores en libras-fuerza·segundo y la navegación lo leía en newtons·segundo
// (efecto subestimado por un factor de 4.45). La nave pasó a unos 57 km de Marte; el mínimo para sobrevivir era
// ~80 km. Se perdió el 23 sep 1999. Costo: 125 millones de dólares (CNN y Reuters, 30 sep / 1 oct 1999).
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.1× cortada en 7 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: la tarjeta de receta se apoya en la repisa y mira a la cámara; la taza se levanta antes de vaciar;
// las pesas descansan sobre los platillos (que siguen horizontales al inclinarse el brazo); la tarjeta de datos
// mira siempre a la cámara mientras viaja de un equipo al otro.

const S = "err1" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const SIN_CONTORNO = { outlineParameters: { visible: false } };
const LIBRAS = "#ff922b";
const NEWTONS = "#4dabf7";

/* ================= texturas ================= */

const useMarteTex = () =>
  useTex(1024, 512, (g) => {
    g.fillStyle = "#c4511f";
    g.fillRect(0, 0, 1024, 512);
    const r = azar(4);
    for (let i = 0; i < 260; i++) {
      const x = r() * 1024;
      const y = 60 + r() * 392;
      const rad = 10 + r() * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const oscuro = r() < 0.55;
      const c = oscuro ? "122,40,12" : "236,128,64";
      gr.addColorStop(0, `rgba(${c},${0.35 + r() * 0.3})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x, y, rad * 1.6, rad, 0, 0, Math.PI * 2);
      g.fill();
    }
    // el gran cañón (Valles Marineris)
    g.strokeStyle = "rgba(90,28,8,0.8)";
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(380, 270);
    g.bezierCurveTo(450, 255, 520, 285, 610, 262);
    g.stroke();
    // cráteres
    for (let i = 0; i < 70; i++) {
      const x = r() * 1024;
      const y = 80 + r() * 352;
      const rad = 3 + r() * 9;
      g.strokeStyle = "rgba(95,30,10,0.55)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.stroke();
    }
    // casquetes polares
    g.fillStyle = "#f8e0c8";
    g.fillRect(0, 0, 1024, 10);
    g.fillRect(0, 504, 1024, 8);
  });

const useOroTex = () =>
  useTex(256, 256, (g) => {
    g.fillStyle = "#e0a82e";
    g.fillRect(0, 0, 256, 256);
    const r = azar(9);
    for (let i = 0; i < 90; i++) {
      const claro = r() < 0.5;
      g.fillStyle = claro ? "rgba(255,236,160,0.55)" : "rgba(140,84,10,0.5)";
      g.beginPath();
      const x = r() * 256;
      const y = r() * 256;
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 70, y + (r() - 0.5) * 70);
      g.lineTo(x + (r() - 0.5) * 70, y + (r() - 0.5) * 70);
      g.fill();
    }
  });

const usePanelTex = () =>
  useTex(256, 320, (g) => {
    g.fillStyle = "#c9ced6";
    g.fillRect(0, 0, 256, 320);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++) {
        g.fillStyle = (i + j) % 2 ? "#1c3d99" : "#2049b5";
        g.fillRect(8 + i * 62, 8 + j * 62, 56, 56);
        g.strokeStyle = "#6f8de0";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(8 + i * 62, 36 + j * 62);
        g.lineTo(64 + i * 62, 36 + j * 62);
        g.stroke();
      }
  });

/* ================= la nave (Mars Climate Orbiter) ================= */

const lathe = (pts: [number, number][], seg = 32) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );

/** Sonda: cuerpo con aislante dorado, un ala de paneles solares, antena de plato, tobera y propulsores. */
const Sonda: React.FC<{ calor?: number }> = ({ calor = 0 }) => {
  const oro = useOroTex();
  const panel = usePanelTex();
  const plato = useMemo(
    () =>
      lathe(
        Array.from({ length: 13 }, (_, i) => {
          const k = i / 12;
          return [0.01 + 0.27 * k, 0.11 * k * k] as [number, number];
        }),
      ),
    [],
  );
  const tobera = useMemo(
    () =>
      lathe([
        [0.05, 0],
        [0.06, -0.04],
        [0.1, -0.14],
        [0.13, -0.2],
      ]),
    [],
  );
  const brillo = 0.9 * calor;
  return (
    <group>
      {/* cuerpo */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.44, 0.44]} />
        <meshStandardMaterial
          map={oro}
          metalness={0.35}
          roughness={0.38}
          emissive="#ff5a00"
          emissiveIntensity={brillo}
        />
      </mesh>
      {/* cubierta superior blanca */}
      <Caja a={[0.52, 0.04, 0.46]} p={[0, 0.24, 0]} c="#f1f3f5" />
      {/* instrumento (radiómetro) */}
      <Caja a={[0.16, 0.14, 0.14]} p={[-0.12, 0.33, 0.1]} c="#343a40" />
      <mesh position={[-0.12, 0.33, 0.175]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 20]} />
        <meshStandardMaterial color="#74c0fc" emissive="#4dabf7" emissiveIntensity={0.5} />
      </mesh>
      {/* mástil y antena de plato */}
      <mesh castShadow position={[0.1, 0.34, -0.05]}>
        <cylinderGeometry args={[0.02, 0.02, 0.18, 10]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.5} />
      </mesh>
      <group position={[0.1, 0.43, -0.05]} rotation={[0.5, 0, -0.25]}>
        <mesh castShadow geometry={plato}>
          <meshStandardMaterial color="#f8f9fa" side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
          <meshStandardMaterial color="#495057" />
        </mesh>
      </group>
      {/* tobera principal y propulsores chicos */}
      <mesh castShadow geometry={tobera} position={[0, -0.22, 0]}>
        <meshStandardMaterial color="#495057" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {[
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, -0.25, z]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.03, 0.07, 10]} />
          <meshStandardMaterial color="#868e96" metalness={0.5} />
        </mesh>
      ))}
      {/* ala de paneles solares */}
      <mesh castShadow position={[0.37, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.25, 8]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0.73 + i * 0.47, 0.02, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.02, 0.58]} />
            <meshStandardMaterial color="#c9ced6" metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.43, 0.56]} />
            <meshStandardMaterial
              map={panel}
              metalness={0.3}
              roughness={0.3}
              emissive="#ff5a00"
              emissiveIntensity={brillo * 0.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Marte con su atmósfera (capa brillante sin contorno). */
const Marte: React.FC<{ r: number; atm?: number }> = ({ r, atm = 0.06 }) => {
  const tex = useMarteTex();
  return (
    <group>
      <mesh receiveShadow rotation={[1.15, 0.6, 0.12]}>
        <sphereGeometry args={[r, 96, 64]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
      <mesh>
        <sphereGeometry args={[r * (1 + atm), 96, 64]} />
        <meshBasicMaterial
          color="#ff8c42"
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          userData={SIN_CONTORNO}
        />
      </mesh>
    </group>
  );
};

/** Estela de fuego detrás de la nave (sprites aditivos, sin contorno). */
const Estela: React.FC<{ puntos: V3[]; calor: number; tam?: number }> = ({
  puntos,
  calor,
  tam = 0.6,
}) =>
  calor <= 0 ? null : (
    <>
      {puntos.map((p, k) => (
        <group key={k} position={p}>
          <Halo
            color={k < 2 ? "#ffe066" : "#ff6b00"}
            tam={tam * (1 - k / (puntos.length + 2))}
            opacidad={calor * (1 - k / (puntos.length + 1))}
          />
        </group>
      ))}
    </>
  );

/* ================= 1 · Gancho y 7 · Cierre: la nave cae hacia Marte ================= */

const R_M = 3;
const C_M: V3 = [0, -3.35, 0];
/** Posición de la nave en el gancho (t en s; t = 0 es el cuadro 0; en el cierre t llega a 0 por la izquierda). */
const posNave = (t: number): V3 => [
  -0.55 + 0.17 * t,
  0.45 - 0.1 * t - 0.014 * t * t,
  0.9 - 0.05 * t,
];
const calorNave = (t: number) => suave((t - 3.4) / 0.9);

const CAM_INICIO: Camara = { pos: [0.35, 1.05, 5.6], mira: [0.2, -0.2, 0], fov: 50 };
const CAM_CERCA: Camara = { pos: [0.55, 0.75, 4.6], mira: [0.35, -0.15, 0.3], fov: 50 };

export const Espacio: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => {
  const p = posNave(t);
  const calor = calorNave(t);
  const estela = Array.from({ length: 8 }, (_, k) => posNave(t - (k + 1) * 0.07));
  return (
    <Lienzo
      cam={cam}
      fondo="#0b1033"
      ambiente={0.3}
      luz={{ pos: [-4, 5, 5], intensidad: 4 }}
      contorno={0.004}
    >
      <Cielo n={1100} radio={40} />
      <group position={C_M}>
        <Marte r={R_M} />
      </group>
      <Estela puntos={estela} calor={calor} tam={0.75} />
      <group position={p} rotation={[0.35 + t * 0.04, -0.5 + t * 0.06, -0.35]} scale={0.6}>
        <Sonda calor={calor} />
      </group>
      {calor > 0 ? (
        <group position={p}>
          <Halo color="#ff922b" tam={1.4} opacidad={calor * 0.9} />
        </group>
      ) : null}
    </Lienzo>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={120} color={C.yellow}>
      $125,000,000
    </Grande>
    <Sub size={54} color={C.ink}>
      perdidos en Marte
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = temblor(
    camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.15, CAM_CERCA]], s),
    s,
    calorNave(s) * 0.8,
  );
  return (
    <>
      <Espacio cam={cam} t={s} />
      <Velo alto={600} />
      <TituloGancho />
      <CentroSeguro top={510}>
        <Pop en={3.7}>
          <Etiqueta fondo={LIBRAS} size={60}>
            ⚖️ por usar libras
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(3.6 * 30)} volume={0.22} />
      <Sfx src="pop.wav" at={Math.round(3.7 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2–3 · Analogía: la receta ================= */

const TOPE = 0.96; // altura de la cubierta de la cocina

const useAzulejo = () =>
  useTex(512, 512, (g) => {
    g.fillStyle = "#f4ead5";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#c2410c" : "#d9480f";
        g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120);
      }
  });

const useMadera = () =>
  useTex(256, 256, (g) => {
    g.fillStyle = "#9c5b28";
    g.fillRect(0, 0, 256, 256);
    const r = azar(3);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(80,40,10,${0.15 + r() * 0.3})`;
      g.lineWidth = 1 + r() * 3;
      const y = r() * 256;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(80, y + (r() - 0.5) * 20, 170, y + (r() - 0.5) * 20, 256, y);
      g.stroke();
    }
  });

const Tarjeta: React.FC = () => {
  const tex = useTexLetras(480, 640, (g) => {
    g.fillStyle = "#fff9db";
    g.fillRect(0, 0, 480, 640);
    g.fillStyle = "#e03131";
    g.fillRect(0, 0, 480, 22);
    g.fillStyle = "#14110f";
    g.font = `400 74px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("PASTEL", 240, 120);
    g.strokeStyle = "#a5d8ff";
    g.lineWidth = 3;
    for (let y = 170; y < 620; y += 90) {
      g.beginPath();
      g.moveTo(30, y + 30);
      g.lineTo(450, y + 30);
      g.stroke();
    }
    g.textAlign = "left";
    g.font = `800 50px Poppins`;
    g.fillText("• 3 huevos", 40, 240);
    g.fillStyle = "#ffe066";
    g.fillRect(28, 290, 430, 78);
    g.fillStyle = "#c92a2a";
    g.font = `900 56px Poppins`;
    g.fillText("• 2 de azúcar", 40, 350);
    g.fillStyle = "#14110f";
    g.font = `800 50px Poppins`;
    g.fillText("• 1 de leche", 40, 440);
    g.fillText("• 30 min", 40, 530);
  });
  return (
    <mesh castShadow>
      <boxGeometry args={[0.36, 0.48, 0.008]} />
      <meshStandardMaterial attach="material-0" color="#fff9db" />
      <meshStandardMaterial attach="material-1" color="#fff9db" />
      <meshStandardMaterial attach="material-2" color="#fff9db" />
      <meshStandardMaterial attach="material-3" color="#fff9db" />
      <meshStandardMaterial attach="material-4" map={tex} roughness={0.8} />
      <meshStandardMaterial attach="material-5" color="#fff9db" />
    </mesh>
  );
};

const BolsaAzucar: React.FC = () => {
  const tex = useTexLetras(300, 420, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 300, 420);
    g.fillStyle = "#1971c2";
    g.fillRect(0, 150, 300, 120);
    g.fillStyle = "#ffffff";
    g.font = `400 62px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("AZÚCAR", 150, 232);
    g.fillStyle = "#1971c2";
    g.font = `800 30px Poppins`;
    g.fillText("1 kg", 150, 330);
  });
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[0.26, 0.4, 0.15]} />
        <meshStandardMaterial attach="material-0" color="#f1f3f5" />
        <meshStandardMaterial attach="material-1" color="#f1f3f5" />
        <meshStandardMaterial attach="material-2" color="#f1f3f5" />
        <meshStandardMaterial attach="material-3" color="#f1f3f5" />
        <meshStandardMaterial attach="material-4" map={tex} roughness={0.8} />
        <meshStandardMaterial attach="material-5" color="#f1f3f5" />
      </mesh>
      {/* doblez de arriba */}
      <Caja a={[0.27, 0.05, 0.08]} p={[0, 0.42, 0]} c="#e9ecef" />
    </group>
  );
};

/** Taza medidora roja (abierta arriba) con asa; base en y = 0. */
const Taza: React.FC = () => {
  const geo = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.1, 0],
        [0.115, 0.17],
        [0.105, 0.17],
        [0.09, 0.012],
        [0, 0.012],
      ]),
    [],
  );
  return (
    <group>
      <mesh castShadow receiveShadow geometry={geo}>
        <meshStandardMaterial color="#e03131" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0.125, 0.095, 0]}>
        <torusGeometry args={[0.05, 0.014, 10, 24, Math.PI]} />
        <meshStandardMaterial color="#c92a2a" />
      </mesh>
      {/* rayitas de medida */}
      {[0.05, 0.09, 0.13].map((y) => (
        <Caja key={y} a={[0.05, 0.008, 0.005]} p={[-0.02, y, 0.105]} c="#ffffff" />
      ))}
    </group>
  );
};

/** Cuchara de medir acostada sobre la cubierta (base en y = 0). */
const Cuchara: React.FC = () => (
  <group>
    <mesh castShadow position={[0, 0.022, 0]} scale={[1, 0.5, 1.25]}>
      <sphereGeometry args={[0.045, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#ced4da" metalness={0.5} roughness={0.3} side={THREE.DoubleSide} />
    </mesh>
    <Caja a={[0.022, 0.008, 0.18]} p={[0, 0.026, 0.14]} c="#adb5bd" m={0.5} />
  </group>
);

/** Tazón amarillo (abierto) con el montón de azúcar que crece con `azucar` (0–1). */
const Tazon: React.FC<{ azucar: number }> = ({ azucar }) => {
  const geo = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.1, 0],
        [0.19, 0.1],
        [0.2, 0.14],
        [0.185, 0.14],
        [0.175, 0.1],
        [0.09, 0.015],
        [0, 0.015],
      ]),
    [],
  );
  const h = 0.02 + azucar * 0.3;
  const rb = 0.1 + azucar * 0.16;
  return (
    <group>
      <mesh castShadow receiveShadow geometry={geo}>
        <meshStandardMaterial color="#f59f00" roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      {azucar > 0 ? (
        <mesh castShadow receiveShadow position={[0, 0.015 + h / 2, 0]}>
          <coneGeometry args={[rb, h, 28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.95} />
        </mesh>
      ) : null}
    </group>
  );
};

const POS_TAZA: V3 = [0.2, TOPE, 0.26];
const POS_TAZON: V3 = [-0.14, TOPE, -0.02];

const Cocina: React.FC<{
  cam: Camara;
  taza: { p: V3; giro: number };
  cuchara?: number;
  azucar?: number;
  chorro?: number;
}> = ({ cam, taza, cuchara = 0, azucar = 0, chorro = 0 }) => {
  const azulejo = useAzulejo();
  const madera = useMadera();
  azulejo.wrapS = azulejo.wrapT = THREE.RepeatWrapping;
  azulejo.repeat.set(4, 3);
  const boca: V3 = [
    taza.p[0] - Math.sin(taza.giro) * 0.17 - 0.08 * Math.sin(taza.giro),
    taza.p[1] + Math.cos(taza.giro) * 0.17,
    taza.p[2],
  ];
  const piso = POS_TAZON[1] + 0.03 + azucar * 0.3;
  return (
    <Lienzo
      cam={cam}
      fondo="#1b2a6b"
      ambiente={0.3}
      luz={{ pos: [-2, 4.5, 3.5], intensidad: 4 }}
      contorno={0.004}
    >
      {/* pared de azulejo y repisa */}
      <mesh receiveShadow position={[0, 1.9, -0.52]}>
        <planeGeometry args={[4, 2.2]} />
        <meshStandardMaterial map={azulejo} roughness={0.5} />
      </mesh>
      <Caja a={[1.1, 0.04, 0.2]} p={[-0.05, 1.5, -0.42]} c="#6b3e1f" />
      {[-0.45, 0.35].map((x) => (
        <Caja key={x} a={[0.04, 0.12, 0.16]} p={[x, 1.42, -0.44]} c="#3d2412" />
      ))}
      <group position={[-0.08, 1.52 + 0.24, -0.47]} rotation={[-0.1, 0.05, 0]}>
        <Tarjeta />
      </group>
      {/* frascos en la repisa */}
      {[
        [-0.42, "#2f9e44"],
        [0.3, "#1971c2"],
      ].map(([x, c]) => (
        <group key={x as number} position={[x as number, 1.52, -0.42]}>
          <mesh castShadow position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.18, 20]} />
            <meshStandardMaterial color="#e7f5ff" transparent opacity={0.75} />
          </mesh>
          <mesh castShadow position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 20]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
        </group>
      ))}
      {/* cubierta y gabinetes */}
      <mesh castShadow receiveShadow position={[0, TOPE - 0.03, 0]}>
        <boxGeometry args={[4, 0.06, 1.05]} />
        <meshStandardMaterial map={madera} roughness={0.6} />
      </mesh>
      <Caja a={[4, TOPE - 0.06, 0.98]} p={[0, (TOPE - 0.06) / 2, -0.02]} c="#0b7285" />
      {[-0.9, -0.3, 0.3, 0.9].map((x) => (
        <Caja key={x} a={[0.18, 0.025, 0.03]} p={[x, TOPE - 0.16, 0.48]} c="#ced4da" m={0.6} />
      ))}
      {/* sobre la cubierta */}
      <group position={[0.3, TOPE, -0.3]} rotation={[0, -0.3, 0]}>
        <BolsaAzucar />
      </group>
      <group position={POS_TAZON}>
        <Tazon azucar={azucar} />
      </group>
      <group position={taza.p} rotation={[0, 0, taza.giro]}>
        <Taza />
      </group>
      <group position={[-0.16, TOPE + cuchara, 0.34]} rotation={[0, 0.5, 0]}>
        <Cuchara />
      </group>
      {chorro > 0 ? (
        <mesh position={[(boca[0] + POS_TAZON[0]) / 2, (boca[1] + piso) / 2, POS_TAZON[2]]}>
          <cylinderGeometry args={[0.018 * chorro, 0.03 * chorro, Math.max(0.01, boca[1] - piso), 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ) : null}
    </Lienzo>
  );
};

const CAM_COCINA: Camara = { pos: [0.16, 1.8, 1.75], mira: [0.06, 0.98, -0.02], fov: 46 };

const brinco = (s: number, en: number) => {
  const k = (s - en) / 0.35;
  return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 0.07 : 0;
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.0, 2.05, 1.25], mira: [-0.04, 1.62, -0.3], fov: 44 }],
      [2.3, { pos: [0.0, 2.05, 1.25], mira: [-0.04, 1.62, -0.3], fov: 44 }],
      [3.0, CAM_COCINA],
    ],
    s,
  );
  const p: V3 = [POS_TAZA[0], POS_TAZA[1] + brinco(s, 3.05), POS_TAZA[2]];
  return (
    <>
      <Cocina cam={cam} taza={{ p, giro: 0 }} cuchara={brinco(s, 3.85)} />
      <div style={{ opacity: 1 - suave((s - 2.6) / 0.3) }}>
        <CentroSeguro top={1110}>
          <Pop en={1.75}>
            <Etiqueta fondo={C.yellow} size={64}>
              “2 de azúcar”
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      </div>
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <div style={{ display: "flex", gap: 22 }}>
          <Pop en={3.05}>
            <Etiqueta fondo="#ff8787" size={54}>
              ¿tazas?
            </Etiqueta>
          </Pop>
          <Pop en={3.85}>
            <Etiqueta fondo="#ced4da" size={54}>
              ¿cucharadas?
            </Etiqueta>
          </Pop>
        </div>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.22} />
      <Sfx src="pop.wav" at={Math.round(1.75 * 30)} volume={0.28} />
      <Sfx src="tick.wav" at={Math.round(3.05 * 30)} volume={0.35} />
      <Sfx src="tick.wav" at={Math.round(3.85 * 30)} volume={0.35} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_COCINA],
      [DUR.q3, { pos: [0.08, 1.7, 1.4], mira: [0.0, 1.02, 0.0], fov: 46 }],
    ],
    s,
  );
  const sube = suave(s / 0.45);
  const p: V3 = [
    POS_TAZA[0] + (0.06 - POS_TAZA[0]) * sube,
    POS_TAZA[1] + 0.34 * sube,
    POS_TAZA[2] + (POS_TAZON[2] - POS_TAZA[2]) * sube,
  ];
  const giro = 2.0 * suave((s - 0.35) / 0.4);
  const vierte = clamp01((s - 0.6) / 1.7);
  const chorro = s > 0.6 && s < 2.45 ? 1 : 0;
  return (
    <>
      <Cocina cam={cam} taza={{ p, giro }} azucar={vierte} chorro={chorro} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <div style={{ display: "flex", gap: 22 }}>
          <Etiqueta fondo="#94d82d" size={58}>
            2 ✅
          </Etiqueta>
          <Pop en={1.5}>
            <Etiqueta fondo="#ff8787" size={58}>
              unidad ❌
            </Etiqueta>
          </Pop>
        </div>
      </CentroSeguro>
      <CentroSeguro top={1130}>
        <Pop en={1.9}>
          <Etiqueta fondo={C.yellow} size={46}>
            2 tazas = 32 cucharadas
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(0.6 * 30)} volume={0.2} />
      <Sfx src="boom.wav" at={Math.round(1.5 * 30)} volume={0.18} />
      <Sfx src="pop.wav" at={Math.round(1.9 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 4 · Concepto: la balanza ================= */

const BRAZO = 0.72; // media longitud del brazo
const PIVOTE = 1.3;
const CUELGA = 0.48;

const usePesaTex = (unidad: string, color: string) =>
  useTexLetras(420, 300, (g) => {
    g.fillStyle = "#343a40";
    g.fillRect(0, 0, 420, 300);
    g.fillStyle = "#f8f9fa";
    g.font = `700 150px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText("100", 210, unidad ? 160 : 205);
    if (unidad) {
      g.fillStyle = color;
      g.font = `900 76px Poppins`;
      g.fillText(unidad, 210, 270);
    }
  });

const Pesa: React.FC<{ tex: THREE.Texture; ancho: number }> = ({ tex, ancho }) => (
  <group>
    <mesh castShadow receiveShadow position={[0, 0.17, 0]}>
      <boxGeometry args={[ancho, 0.34, 0.26]} />
      <meshStandardMaterial attach="material-0" color="#343a40" metalness={0.4} />
      <meshStandardMaterial attach="material-1" color="#343a40" metalness={0.4} />
      <meshStandardMaterial attach="material-2" color="#495057" metalness={0.4} />
      <meshStandardMaterial attach="material-3" color="#343a40" metalness={0.4} />
      <meshStandardMaterial attach="material-4" map={tex} />
      <meshStandardMaterial attach="material-5" color="#343a40" metalness={0.4} />
    </mesh>
    {/* asa */}
    <mesh castShadow position={[0, 0.36, 0]}>
      <torusGeometry args={[0.06, 0.016, 8, 20, Math.PI]} />
      <meshStandardMaterial color="#495057" metalness={0.5} />
    </mesh>
  </group>
);

const Platillo: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    {/* tres cadenas */}
    {[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const x = Math.cos(a) * 0.15;
      const z = Math.sin(a) * 0.15;
      const largo = Math.hypot(x, CUELGA, z);
      return (
        <mesh
          key={i}
          position={[x / 2, CUELGA / 2, z / 2]}
          rotation={[Math.atan2(z, CUELGA), 0, -Math.atan2(x, CUELGA)]}
        >
          <cylinderGeometry args={[0.006, 0.006, largo, 6]} />
          <meshStandardMaterial color="#e8b04a" metalness={0.6} roughness={0.3} />
        </mesh>
      );
    })}
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.26, 0.04, 40]} />
      <meshStandardMaterial color="#e8b04a" metalness={0.6} roughness={0.3} />
    </mesh>
    <group position={[0, 0.02, 0]}>{children}</group>
  </group>
);

const Balanza: React.FC<{ ang: number; unidades: boolean }> = ({ ang, unidades }) => {
  const sola = usePesaTex("", "#fff");
  const lb = usePesaTex("libras", LIBRAS);
  const n = usePesaTex("newtons", NEWTONS);
  const extremo = (lado: -1 | 1): V3 => [
    lado * BRAZO * Math.cos(ang),
    PIVOTE - lado * BRAZO * Math.sin(ang) - CUELGA,
    0,
  ];
  return (
    <group>
      {/* base y columna */}
      <mesh castShadow receiveShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.4, 0.46, 0.1, 40]} />
        <meshStandardMaterial color="#5c3a1e" />
      </mesh>
      <mesh castShadow position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 1.2, 20]} />
        <meshStandardMaterial color="#e8b04a" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* brazo */}
      <group position={[0, PIVOTE, 0]} rotation={[0, 0, ang]}>
        <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, BRAZO * 2 + 0.06, 16]} />
          <meshStandardMaterial color="#e8b04a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.07, 20, 14]} />
          <meshStandardMaterial color="#c92a2a" />
        </mesh>
        {/* aguja */}
        <mesh position={[0, 0.2, 0.02]}>
          <coneGeometry args={[0.03, 0.4, 10]} />
          <meshStandardMaterial color="#c92a2a" />
        </mesh>
      </group>
      <group position={extremo(-1)}>
        <Platillo>
          <Pesa tex={unidades ? lb : sola} ancho={0.48} />
        </Platillo>
      </group>
      <group position={extremo(1)}>
        <Platillo>
          <Pesa tex={unidades ? n : sola} ancho={0.48} />
        </Platillo>
      </group>
    </group>
  );
};

const T_UNIDAD = 2.2;

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const k = (s - T_UNIDAD - 0.1) / 0.7;
  // se inclina hacia las libras (pesan 4.45 veces más) con un pequeño rebote
  const ang = k <= 0 ? 0 : 0.3 * (1 - Math.exp(-4 * k) * Math.cos(6 * k));
  const cam: Camara = camaraEn(
    [
      [0, { pos: [0.16, 1.5, 5.3], mira: [0.16, 0.9, 0], fov: 46 }],
      [DUR.q4, { pos: [0.14, 1.45, 4.9], mira: [0.14, 0.9, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b2a6b"
        ambiente={0.3}
        luz={{ pos: [-2, 5, 4], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.85} />
        </mesh>
        <Balanza ang={ang} unidades={s >= T_UNIDAD} />
      </Lienzo>
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.55}>
          <Etiqueta fondo={C.yellow} size={62}>
            error de unidades
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <CentroSeguro top={1120}>
        <Pop en={2.9}>
          <Etiqueta fondo="#ffffff" size={46}>
            1 libra-fuerza = 4.45 newtons
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.55 * 30)} volume={0.28} />
      <Sfx src="boom.wav" at={Math.round((T_UNIDAD + 0.15) * 30)} volume={0.22} />
      <Sfx src="ding.wav" at={Math.round(2.9 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 5 · Ejemplo (1/2): dos equipos ================= */

const ASP_A: Aspecto = {
  piel: "#d9a57f",
  torso: "#e8590c",
  brazos: "#e8590c",
  cuello: "#fff3bf",
  pantalon: "#343a40",
  zapatos: "#212529",
  cabello: "#3b2a22",
  peinado: "corto",
};
const ASP_B: Aspecto = {
  piel: "#a5704f",
  torso: "#1971c2",
  brazos: "#1971c2",
  cuello: "#e7f5ff",
  pantalon: "#212529",
  zapatos: "#000000",
  cabello: "#1b1b1b",
  peinado: "coleta",
};

const PA: [number, number] = [-0.55, -1.5];
const PB: [number, number] = [0.45, 0.75];

const useDatoTex = (unidad: string, color: string) =>
  useTexLetras(400, 260, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 400, 260);
    g.fillStyle = color;
    g.fillRect(0, 0, 400, 26);
    g.fillStyle = "#14110f";
    g.font = `700 120px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText("10", 200, 150);
    g.fillStyle = color;
    g.font = `900 62px Poppins`;
    g.fillText(unidad, 200, 232);
  });

/** Tarjeta de datos que siempre mira a la cámara. */
const Dato: React.FC<{ p: V3; cam: V3; tex: THREE.Texture; esc: number }> = ({ p, cam, tex, esc }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.lookAt(new THREE.Vector3(...cam));
  });
  return (
    <group ref={ref} position={p} scale={esc}>
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.325, 0.012]} />
        <meshStandardMaterial attach="material-0" color="#ffffff" />
        <meshStandardMaterial attach="material-1" color="#ffffff" />
        <meshStandardMaterial attach="material-2" color="#ffffff" />
        <meshStandardMaterial attach="material-3" color="#ffffff" />
        <meshStandardMaterial attach="material-4" map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} />
        <meshStandardMaterial attach="material-5" color="#ffffff" />
      </mesh>
    </group>
  );
};

/** Isla de cada equipo: tapete redondo con escritorio y laptop (la pantalla mira a la persona). */
const Puesto: React.FC<{ color: string; rot: number }> = ({ color, rot }) => (
  <group>
    <mesh receiveShadow position={[0, 0.01, 0]}>
      <cylinderGeometry args={[0.85, 0.85, 0.02, 48]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
    {/* escritorio detrás de la persona */}
    <group rotation={[0, rot, 0]}>
      <group position={[0, 0, -0.55]}>
        <Caja a={[0.9, 0.04, 0.42]} p={[0, 0.76, 0]} c="#6b3e1f" />
        {[-0.4, 0.4].map((x) => (
          <Caja key={x} a={[0.04, 0.74, 0.38]} p={[x, 0.37, 0]} c="#3d2412" />
        ))}
        {/* laptop cerrada a medias, mirando al frente de la persona */}
        <Caja a={[0.36, 0.02, 0.24]} p={[0.15, 0.79, 0.02]} c="#adb5bd" m={0.6} />
        <Caja a={[0.36, 0.24, 0.02]} p={[0.15, 0.91, -0.1]} r={[-0.25, 0, 0]} c="#868e96" m={0.6} />
      </group>
    </group>
  </group>
);

const T_SALE = 0.35;
const T_LLEGA = 2.9;
const T_LEE = 3.3;

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam: Camara = camaraEn(
    [
      [0, { pos: [1.2, 3.3, 4.2], mira: [0.15, 0.78, -0.3], fov: 57 }],
      [DUR.q5, { pos: [1.0, 3.0, 3.8], mira: [0.15, 0.78, -0.2], fov: 56 }],
    ],
    s,
  );
  const rotA = mirarA(PA, PB);
  const rotB = mirarA(PB, [cam.pos[0], cam.pos[2]]) - 1.0;
  const ini: V3 = [PA[0] + Math.sin(rotA) * 0.6, 1.12, PA[1] + Math.cos(rotA) * 0.6];
  const fin: V3 = [PB[0] + Math.sin(rotB) * 0.5, 1.38, PB[1] + Math.cos(rotB) * 0.5];
  const k = suave((s - T_SALE) / (T_LLEGA - T_SALE));
  const p: V3 = [
    ini[0] + (fin[0] - ini[0]) * k,
    ini[1] + (fin[1] - ini[1]) * k + Math.sin(k * Math.PI) * 0.55,
    ini[2] + (fin[2] - ini[2]) * k,
  ];
  const lb = useDatoTex("libras", LIBRAS);
  const nw = useDatoTex("newtons", NEWTONS);
  const leido = s >= T_LEE;
  const esc = 1.3 * (1 + (leido ? 0.25 * Math.max(0, 1 - (s - T_LEE) / 0.25) : 0));
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b2a6b"
        ambiente={0.3}
        luz={{ pos: [-2.5, 5, 3.5], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.85} />
        </mesh>
        <group position={[PA[0], 0, PA[1]]}>
          <Puesto color={LIBRAS} rot={rotA} />
        </group>
        <group position={[PB[0], 0, PB[1]]}>
          <Puesto color={NEWTONS} rot={rotB} />
        </group>
        <group position={[PA[0], 0, PA[1]]} rotation={[0, rotA, 0]}>
          <Humanoide pose={SENALA_FRENTE} aspecto={ASP_A} />
        </group>
        <group position={[PB[0], 0, PB[1]]} rotation={[0, rotB, 0]}>
          <Humanoide pose={LEE} aspecto={ASP_B} />
        </group>
        <Dato p={p} cam={cam.pos} tex={leido ? nw : lb} esc={esc} />
      </Lienzo>
      <CentroSeguro top={300}>
        <Etiqueta fondo={LIBRAS} size={50}>
          🏭 fabricante: libras
        </Etiqueta>
      </CentroSeguro>
      <CentroSeguro top={1160}>
        <Pop en={T_LEE - 0.1}>
          <Etiqueta fondo={NEWTONS} size={50}>
            🛰️ NASA: newtons
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(T_SALE * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(T_LEE * 30)} volume={0.3} />
    </>
  );
};

/* ================= 6 · Ejemplo (2/2): 57 km ================= */

const R_G = 6; // Marte grande (vista de cerca, escala exagerada)
const C_G: V3 = [0, -6.55, 0];
const R_MIN = 6.34; // "80 km": mínimo para sobrevivir
const R_REAL = 6.14; // "57 km": lo que pasó
const angG = (t: number) => ((101 - 11 * (t / 2.85)) * Math.PI) / 180;
const radG = (a: number) => R_REAL + 2.5 * (((a * 180) / Math.PI - 90) / 12) ** 2;
const posG = (t: number): V3 => {
  const a = angG(t);
  const r = radG(a);
  return [C_G[0] + r * Math.cos(a), C_G[1] + r * Math.sin(a), 0.2];
};

const Trayecto: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let u = -0.6; u <= t; u += 0.03) pts.push(new THREE.Vector3(...posG(u)));
    if (pts.length < 2) return null;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.025, 8);
  }, [t]);
  return geo ? (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#ff4d4d" />
    </mesh>
  ) : null;
};

const Linea80: React.FC = () => (
  <group position={C_G}>
    {Array.from({ length: 70 }, (_, i) => (
      <mesh key={i} rotation={[0, 0, Math.PI / 2 - 0.5 + i * (1 / 70)]}>
        <torusGeometry args={[R_MIN, 0.014, 6, 4, 0.008]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    ))}
  </group>
);

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const t = Math.min(s, 3.9);
  const p = posG(t);
  const calor = suave((s - 2.2) / 0.6);
  const estela = Array.from({ length: 8 }, (_, k) => posG(t - (k + 1) * 0.06));
  const cam = temblor(
    { pos: [0.1, 0.15, 4.4], mira: [0.1, -0.45, 0], fov: 46 },
    s,
    calor * 0.6,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#0b1033"
        ambiente={0.3}
        luz={{ pos: [-4, 5, 5], intensidad: 4 }}
        contorno={0.004}
      >
        <Cielo n={900} radio={40} />
        <group position={C_G}>
          <Marte r={R_G} atm={0.05} />
        </group>
        <Linea80 />
        <Trayecto t={t} />
        <Estela puntos={estela} calor={calor} tam={0.5} />
        <group position={p} rotation={[0.4, -0.4, -0.2 - t * 0.05]} scale={0.4}>
          <Sonda calor={calor} />
        </group>
        {calor > 0 ? (
          <group position={p}>
            <Halo color="#ff922b" tam={0.9} opacidad={calor * 0.9} />
          </group>
        ) : null}
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Pop en={0.85}>
          <Grande size={150} color="#ff6b6b">
            57 km
          </Grande>
        </Pop>
        <Pop en={1.7}>
          <Sub size={46} color={C.ink}>
            sobre Marte
          </Sub>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1060}>
        <Pop en={2.75}>
          <Etiqueta fondo="#ffffff" size={46}>
            mínimo para sobrevivir: 80 km
          </Etiqueta>
        </Pop>
        <div
          style={{
            marginTop: 18,
            fontFamily: MONO,
            fontSize: 25,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
            textAlign: "center",
            lineHeight: 1.35,
          }}
        >
          Fuente: NASA, informe de la falla (1999) · CNN
          <br />
          Escala exagerada
        </div>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.85 * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(2.4 * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(2.75 * 30)} volume={0.22} />
    </>
  );
};

/* ================= 7 · Cierre en bucle ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.3, 1.6, 6.6], mira: [0.2, 0.1, 0], fov: 50 }],
      [fin, CAM_INICIO],
    ],
    s,
  );
  const fuera = suave((s - 2.15) / 0.45);
  return (
    <>
      <Espacio cam={cam} t={s - fin} />
      <Velo alto={600} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#94d82d" size={64}>
            ✅ revisa la unidad
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={1120}>
          <Pop en={1.3}>
            <div style={{ display: "flex", gap: 18 }}>
              <Etiqueta fondo={LIBRAS} size={50}>
                lb
              </Etiqueta>
              <Etiqueta fondo="#ffffff" size={50}>
                ≠
              </Etiqueta>
              <Etiqueta fondo={NEWTONS} size={50}>
                N
              </Etiqueta>
            </div>
          </Pop>
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(1.3 * 30)} volume={0.25} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho nave hacia Marte 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía receta 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía taza vertida 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto balanza 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo dos equipos 3D", voz: "q5", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo 57 km 3D", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR1 = linea(S, ESCENAS).total;

export const MarteCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={LIBRAS} musica="music-tension.wav" />
);
