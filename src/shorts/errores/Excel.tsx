import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import type { V3 } from "../../kit/three/Humanoide";
import { camaraEn } from "../../kit/three/Camara";
import { Multitud } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #2 · "Excel borró 16,000 casos de COVID en Inglaterra" (Public Health England, octubre de 2020).
// Datos: 15,841 casos con fecha de muestra del 25 sep al 2 oct de 2020 quedaron fuera del conteo diario (PHE y
// tablero oficial del gobierno del Reino Unido, 3–4 oct 2020). Un proceso automático pasaba los CSV de los laboratorios
// a archivos .xls (formato viejo, máximo 65,536 filas); cada prueba ocupaba varias filas, así que cada archivo cabía en
// ~1,400 casos y lo demás se descartaba sin error. Sus contactos no se rastrearon a tiempo.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.12× cortada en 7 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: los registros caen por gravedad desde la tolva; si la hoja está llena siguen de largo hasta el pozo
// (desaparecen bajo el piso); el cuaderno está apoyado en la mesa y las líneas que no caben caen al suelo.

const S = "err2" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const G = 7;
const VERDE = "#2b8a3e";
const COLORES = ["#339af0", "#fcc419", "#40c057", "#ff6b6b"];

/* ================= la hoja de cálculo gigante ================= */

const N_FILAS = 16;
const HOJA_W = 1.66;
const HOJA_H = 1.62;
const Y_BASE_HOJA = 0.3;
const CAB = (82 / 664) * HOJA_H; // barra y letras de columna
const FILA_H = (HOJA_H - CAB) / N_FILAS;
const Y_TOP = Y_BASE_HOJA + HOJA_H - CAB; // borde superior de la primera fila
const yFila = (i: number) => Y_TOP - FILA_H * (i + 0.5);
const X_FILA = 0.15; // centro de las filas (a la derecha del margen de números)
const Z_FILA = 0.07;
const POZO: V3 = [0.1, 0, 0.6];

const NUMS = [
  ...Array.from({ length: 12 }, (_, i) => String(i + 1)),
  "⋮",
  "65,534",
  "65,535",
  "65,536",
];

const useHojaTex = () =>
  useTexLetras(680, 664, (g) => {
    const W = 680;
    const H = 664;
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, W, H);
    // barra superior
    g.fillStyle = VERDE;
    g.fillRect(0, 0, W, 52);
    g.fillStyle = "#ffffff";
    g.font = `800 30px Poppins`;
    g.textAlign = "left";
    g.fillText("casos_covid.xls", 20, 37);
    // letras de columna
    g.fillStyle = "#dee2e6";
    g.fillRect(0, 52, W, 30);
    g.fillStyle = "#495057";
    g.font = `700 20px "JetBrains Mono"`;
    g.textAlign = "center";
    "ABCDE".split("").forEach((l, i) => g.fillText(l, 130 + 52 + i * 106, 74));
    // margen de números de fila
    const y0 = 82;
    const fh = (H - y0) / N_FILAS;
    g.fillStyle = "#e9ecef";
    g.fillRect(0, y0, 128, H - y0);
    NUMS.forEach((n, i) => {
      const ult = i === N_FILAS - 1;
      if (ult) {
        g.fillStyle = "#e03131";
        g.fillRect(0, y0 + i * fh, 128, fh);
      }
      g.fillStyle = ult ? "#ffffff" : "#495057";
      g.font = `700 ${n.length > 3 ? 21 : 22}px "JetBrains Mono"`;
      g.textAlign = "right";
      g.fillText(n, 118, y0 + i * fh + fh * 0.68);
    });
    // cuadrícula
    g.strokeStyle = "#ced4da";
    g.lineWidth = 2;
    for (let i = 0; i <= N_FILAS; i++) {
      g.beginPath();
      g.moveTo(0, y0 + i * fh);
      g.lineTo(W, y0 + i * fh);
      g.stroke();
    }
    for (let j = 0; j <= 5; j++) {
      g.beginPath();
      g.moveTo(128 + j * 106, 52);
      g.lineTo(128 + j * 106, H);
      g.stroke();
    }
  });

/** Textura de un registro (fila): celdas con "datos" claros que se tiñen por instancia. */
const useFilaTex = () =>
  useTex(512, 32, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 512, 32);
    g.strokeStyle = "#868e96";
    g.lineWidth = 3;
    g.strokeRect(1, 1, 510, 30);
    for (let j = 1; j < 5; j++) {
      g.beginPath();
      g.moveTo(j * 102.4, 0);
      g.lineTo(j * 102.4, 32);
      g.stroke();
    }
    const r = azar(5);
    g.fillStyle = "#343a40";
    for (let j = 0; j < 5; j++) g.fillRect(j * 102.4 + 12, 12, 30 + r() * 45, 8);
  });

type Registro = { t0: number; color: string; giro: number; dx: number };

/** Registros que caen de la tolva: los primeros llenan la hoja; el resto pasa de largo y cae al pozo. */
const Registros: React.FC<{ t: number; llenos: number; caen: Registro[] }> = ({ t, llenos, caen }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tex = useFilaTex();
  const total = N_FILAS + caen.length;
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    let k = 0;
    for (let i = 0; i < Math.min(llenos, N_FILAS); i++) {
      o.position.set(X_FILA, yFila(i), Z_FILA);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      im.setMatrixAt(k, o.matrix);
      im.setColorAt(k, c.set(COLORES[Math.floor(i / 3) % COLORES.length]));
      k++;
    }
    const Y0 = Y_BASE_HOJA + HOJA_H + 0.25;
    const yFin = Y_BASE_HOJA - 0.05;
    const tBorde = Math.sqrt((2 * (Y0 - yFin)) / G);
    for (const r of caen) {
      const tt = t - r.t0;
      if (tt < 0) continue;
      let x = X_FILA + r.dx;
      let y = Y0 - 0.5 * G * tt * tt;
      let z = Z_FILA + 0.12;
      let rx = 0;
      let rz = 0;
      if (tt > tBorde) {
        // sale por abajo de la hoja: se va hacia el pozo y gira
        const u = tt - tBorde;
        const kz = clamp01(u / 0.35);
        z = Z_FILA + 0.12 + (POZO[2] - Z_FILA - 0.12) * kz;
        x = X_FILA + r.dx + (POZO[0] - X_FILA - r.dx) * kz;
        rx = u * r.giro;
        rz = u * r.giro * 0.4;
      }
      if (y < -0.6) continue;
      o.position.set(x, y, z);
      o.rotation.set(rx, 0, rz);
      o.updateMatrix();
      im.setMatrixAt(k, o.matrix);
      im.setColorAt(k, c.set(r.color));
      k++;
    }
    im.count = k;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, total]} castShadow>
      <boxGeometry args={[1.26, FILA_H * 0.8, 0.02]} />
      <meshStandardMaterial map={tex} roughness={0.7} />
    </instancedMesh>
  );
};

const lathe = (pts: [number, number][], seg = 32) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );

/** Tolva de los laboratorios: embudo con letrero "CSV". */
const Tolva: React.FC = () => {
  const geo = useMemo(
    () =>
      lathe([
        [0.12, 0],
        [0.14, 0.05],
        [0.5, 0.42],
        [0.52, 0.48],
      ]),
    [],
  );
  const letrero = useTexLetras(256, 96, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#14110f";
    g.font = `400 66px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("CSV", 128, 74);
  });
  return (
    <group>
      <mesh castShadow geometry={geo}>
        <meshStandardMaterial color="#e8590c" side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <torusGeometry args={[0.52, 0.03, 8, 40]} />
        <meshStandardMaterial color="#c2410c" />
      </mesh>
      <mesh position={[0, 0.27, 0.38]} rotation={[-0.75, 0, 0]}>
        <planeGeometry args={[0.36, 0.135]} />
        <meshStandardMaterial map={letrero} />
      </mesh>
      {/* soportes hasta el marco de la hoja */}
      {[-0.42, 0.42].map((x) => (
        <Caja key={x} a={[0.04, 0.3, 0.04]} p={[x, -0.1, -0.05]} c="#495057" />
      ))}
    </group>
  );
};

const Tablero: React.FC<{ cam: Camara; t: number; llenos?: number }> = ({ cam, t, llenos = N_FILAS }) => {
  const hoja = useHojaTex();
  const caen = useMemo(() => {
    const r = azar(21);
    return Array.from({ length: 220 }, (_, i) => ({
      t0: -2 + i * 0.17,
      color: COLORES[Math.floor(i / 3) % COLORES.length],
      giro: 3 + r() * 5,
      dx: (r() - 0.5) * 0.12,
    }));
  }, []);
  return (
    <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [-2.5, 5.5, 4.5], intensidad: 4 }} contorno={0.004}>
      {/* plataforma con el pozo */}
      <mesh receiveShadow castShadow position={[0, -0.2, 0.3]}>
        <boxGeometry args={[3.4, 0.4, 2.4]} />
        <meshStandardMaterial color="#0b7285" roughness={0.7} />
      </mesh>
      <mesh position={[POZO[0], 0.004, POZO[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 48]} />
        <meshBasicMaterial color="#05060f" />
      </mesh>
      <mesh position={[POZO[0], 0.02, POZO[2]]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.035, 8, 48]} />
        <meshStandardMaterial color="#ffd43b" />
      </mesh>
      {/* marco y pantalla de la hoja */}
      <Caja a={[HOJA_W + 0.12, HOJA_H + 0.1, 0.1]} p={[0, Y_BASE_HOJA + HOJA_H / 2, -0.03]} c="#343a40" />
      <mesh position={[0, Y_BASE_HOJA + HOJA_H / 2, 0.025]}>
        <planeGeometry args={[HOJA_W, HOJA_H]} />
        <meshStandardMaterial map={hoja} roughness={0.6} />
      </mesh>
      {/* patas */}
      {[-0.7, 0.7].map((x) => (
        <Caja key={x} a={[0.12, Y_BASE_HOJA, 0.4]} p={[x, Y_BASE_HOJA / 2, -0.03]} c="#212529" />
      ))}
      <group position={[X_FILA, Y_BASE_HOJA + HOJA_H + 0.3, 0.1]}>
        <Tolva />
      </group>
      <Registros t={t} llenos={llenos} caen={caen} />
    </Lienzo>
  );
};

/* ================= 1 · Gancho ================= */

const CAM_INICIO: Camara = { pos: [0.45, 2.2, 7.6], mira: [0.3, 0.62, 0.3], fov: 44 };

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={112} color="#ff6b6b">
      15,841
    </Grande>
    <Sub size={44} color={C.ink}>
      casos de COVID perdidos
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.45, 2.1, 7.0], mira: [0.3, 0.62, 0.3], fov: 44 }]], s);
  return (
    <>
      <Tablero cam={cam} t={s} />
      <Velo alto={560} />
      <TituloGancho />
      <CentroSeguro top={492}>
        <Pop en={3.25}>
          <Etiqueta fondo="#8ce99a" size={44}>
            📄 por un Excel viejo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(3.25 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2–3 · Analogía: el cuaderno de cien hojas ================= */

const MESA = 0.76;
const N_RENG = 16;
const RENG_Z0 = -0.42; // primer renglón (lejos de la cámara)
const RENG_DZ = 0.055;
const zReng = (i: number) => RENG_Z0 + i * RENG_DZ;

const usePaginaTex = () =>
  useTexLetras(560, 760, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 560, 760);
    g.strokeStyle = "#74c0fc";
    g.lineWidth = 3;
    for (let i = 0; i < 17; i++) {
      const y = 92 + i * 39.5;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(560, y);
      g.stroke();
    }
    g.strokeStyle = "#ff8787";
    g.beginPath();
    g.moveTo(70, 0);
    g.lineTo(70, 760);
    g.stroke();
    g.fillStyle = "#e03131";
    g.font = `800 34px Poppins`;
    g.textAlign = "right";
    g.fillText("hoja 100", 540, 56);
  });

const useTrazoTex = () =>
  useTex(256, 32, (g) => {
    g.clearRect(0, 0, 256, 32);
    g.strokeStyle = "#1c2b5a";
    g.lineWidth = 5;
    g.lineCap = "round";
    const r = azar(8);
    let x = 8;
    while (x < 240) {
      const w = 20 + r() * 40;
      g.beginPath();
      g.moveTo(x, 18);
      for (let k = 0; k < w; k += 6) g.lineTo(x + k, 18 + Math.sin(k * 0.7) * 6);
      g.stroke();
      x += w + 12;
    }
  });

/** Lista larga desenrollada a la derecha (cuelga del borde de la mesa). */
const Lista: React.FC = () => {
  const tex = useTex(128, 1024, (g) => {
    g.fillStyle = "#fff9db";
    g.fillRect(0, 0, 128, 1024);
    g.strokeStyle = "#495057";
    g.lineWidth = 4;
    for (let y = 20; y < 1024; y += 26) {
      g.beginPath();
      g.moveTo(12, y);
      g.lineTo(12 + 40 + ((y * 37) % 60), y);
      g.stroke();
    }
  });
  return (
    <group position={[0.58, MESA, 0]}>
      {/* tramo sobre la mesa */}
      <mesh receiveShadow position={[0, 0.004, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.24, 1.1]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
      {/* rollo al fondo */}
      <mesh castShadow position={[0, 0.06, -0.58]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.26, 20]} />
        <meshStandardMaterial color="#fff3bf" />
      </mesh>
      {/* tramo que cuelga del borde */}
      <mesh position={[0, -0.3, 0.552]}>
        <planeGeometry args={[0.24, 0.6]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const Cuaderno: React.FC<{ cam: Camara; escritos: number; caen: number[]; s: number }> = ({
  cam,
  escritos,
  caen,
  s,
}) => {
  const pag = usePaginaTex();
  const trazo = useTrazoTex();
  const tira = useTex(256, 32, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 256, 32);
    g.strokeStyle = "#1c2b5a";
    g.lineWidth = 5;
    for (let x = 10; x < 240; x += 46) {
      g.beginPath();
      g.moveTo(x, 18);
      for (let k = 0; k < 34; k += 6) g.lineTo(x + k, 18 + Math.sin(k * 0.7) * 6);
      g.stroke();
    }
  });
  const madera = useTex(256, 256, (g) => {
    g.fillStyle = "#8a4b20";
    g.fillRect(0, 0, 256, 256);
    const r = azar(2);
    for (let i = 0; i < 36; i++) {
      g.strokeStyle = `rgba(60,28,8,${0.15 + r() * 0.3})`;
      g.lineWidth = 1 + r() * 3;
      const y = r() * 256;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(90, y + (r() - 0.5) * 18, 170, y + (r() - 0.5) * 18, 256, y);
      g.stroke();
    }
  });
  const n = Math.min(N_RENG, Math.floor(escritos));
  const ultimo = escritos >= N_RENG ? N_RENG - 1 : Math.floor(escritos);
  const avance = escritos >= N_RENG ? 1 : escritos - Math.floor(escritos);
  // lápiz: en la punta del renglón que se escribe
  const lapX = -0.32 + 0.6 * avance;
  const lapZ = zReng(Math.min(ultimo + (escritos >= N_RENG ? 1 : 0), N_RENG));
  return (
    <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [-2, 5, 3], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#2b3f8f" roughness={0.9} />
      </mesh>
      {/* mesa */}
      <mesh castShadow receiveShadow position={[0.1, MESA - 0.03, 0]}>
        <boxGeometry args={[1.8, 0.06, 1.1]} />
        <meshStandardMaterial map={madera} roughness={0.6} />
      </mesh>
      {[-0.7, 0.9].map((x) =>
        [-0.45, 0.45].map((z) => (
          <Caja key={`${x}${z}`} a={[0.06, MESA - 0.06, 0.06]} p={[x, (MESA - 0.06) / 2, z]} c="#4a2a12" />
        )),
      )}
      {/* cuaderno: cartón, hojas y espiral */}
      <Caja a={[0.74, 0.03, 0.98]} p={[0, MESA + 0.015, 0]} c="#1864ab" />
      <mesh receiveShadow position={[0, MESA + 0.032, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.7, 0.95]} />
        <meshStandardMaterial map={pag} roughness={0.8} />
      </mesh>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[-0.3 + i * 0.05, MESA + 0.04, -0.47]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.022, 0.005, 6, 16]} />
          <meshStandardMaterial color="#adb5bd" metalness={0.6} />
        </mesh>
      ))}
      {/* renglones escritos */}
      {Array.from({ length: n + (escritos < N_RENG ? 1 : 0) }, (_, i) => {
        const w = i < n ? 0.6 : 0.6 * avance;
        if (w <= 0.01) return null;
        return (
          <mesh key={i} position={[-0.32 + w / 2, MESA + 0.034, zReng(i) + 0.012]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w, 0.04]} />
            <meshBasicMaterial map={trazo} transparent color="#ffffff" />
          </mesh>
        );
      })}
      {/* renglones que ya no caben: caen por el borde de la mesa */}
      {caen.map((t0, i) => {
        const tt = s - t0;
        if (tt < 0) return null;
        const z0 = zReng(N_RENG) + 0.04;
        const desliza = Math.min(tt, 0.35);
        const z = z0 + desliza * 1.4;
        const cae = Math.max(0, tt - 0.35);
        const y = MESA + 0.04 - 0.5 * G * cae * cae;
        if (y < 0.01) return null;
        return (
          <mesh
            key={`c${i}`}
            position={[-0.02 + (i % 3) * 0.06, y, z + cae * 0.4]}
            rotation={[-Math.PI / 2 + cae * 4, 0, cae * 2]}
          >
            <planeGeometry args={[0.6, 0.07]} />
            <meshStandardMaterial map={tira} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      {/* lápiz */}
      <group position={[lapX, MESA + 0.1, lapZ + 0.03]} rotation={[0.9, 0.4, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.22, 6]} />
          <meshStandardMaterial color="#fab005" />
        </mesh>
        <mesh position={[0, -0.125, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.014, 0.03, 6]} />
          <meshStandardMaterial color="#f4d6a8" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.025, 10]} />
          <meshStandardMaterial color="#ff8787" />
        </mesh>
      </group>
      <Lista />
    </Lienzo>
  );
};

const CAM_CUADERNO: Camara = { pos: [0.24, 2.15, 1.05], mira: [0.18, MESA, 0.02], fov: 48 };

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.36, 2.3, 1.35], mira: [0.26, MESA, 0.05], fov: 50 }],
      [DUR.q2, CAM_CUADERNO],
    ],
    s,
  );
  const escritos = 4 + (N_RENG - 4) * clamp01(s / (DUR.q2 - 0.2));
  return (
    <>
      <Cuaderno cam={cam} escritos={escritos} caen={[]} s={s} />
      <CentroSeguro top={310}>
        <Pop en={0.7}>
          <Etiqueta fondo="#fff3bf" size={56}>
            📜 lista larga
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1130}>
        <Pop en={2.0}>
          <Etiqueta fondo="#74c0fc" size={56}>
            📒 solo 100 hojas
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(0.7 * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(2.0 * 30)} volume={0.28} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_CUADERNO],
      [DUR.q3, { pos: [0.2, 1.75, 1.75], mira: [0.12, 0.55, 0.45], fov: 50 }],
    ],
    s,
  );
  const caen = useMemo(() => Array.from({ length: 12 }, (_, i) => 0.25 + i * 0.27), []);
  return (
    <>
      <Cuaderno cam={cam} escritos={N_RENG} caen={caen} s={s} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ff8787" size={56}>
          lo que no cabe…
        </Etiqueta>
      </CentroSeguro>
      <CentroSeguro top={1130}>
        <Pop en={2.3}>
          <Etiqueta fondo="#ced4da" size={56}>
            🤫 nadie te avisa
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(0.4 * 30)} volume={0.18} />
      <Sfx src="tick.wav" at={Math.round(2.3 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 4 · Concepto: pérdida silenciosa ================= */

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.6, 2.5, 3.4], mira: [0.25, 0.55, 0.45], fov: 48 }],
      [DUR.q4, { pos: [0.55, 2.3, 3.0], mira: [0.25, 0.5, 0.5], fov: 48 }],
    ],
    s,
  );
  return (
    <>
      <Tablero cam={cam} t={s + 4.5} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.7}>
          <Etiqueta fondo={C.yellow} size={54}>
            pérdida silenciosa de datos
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <CentroSeguro top={1130}>
        <Pop en={3.95}>
          <Etiqueta fondo="#ffffff" size={52}>
            🔕 0 mensajes de error
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.7 * 30)} volume={0.28} />
      <Sfx src="ding.wav" at={Math.round(3.95 * 30)} volume={0.22} />
    </>
  );
};

/* ================= 5 · Ejemplo (1/2): 65,536 filas ================= */

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.4, 1.7, 3.6], mira: [0.3, 1.05, 0], fov: 46 }],
      [1.1, { pos: [-0.45, 0.62, 1.9], mira: [-0.55, 0.22, 0], fov: 46 }],
      [DUR.q5, { pos: [-0.4, 1.0, 2.7], mira: [-0.42, 0.45, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Tablero cam={cam} t={s + 9.3} />
      <Velo alto={500} />
      <CentroSeguro top={300}>
        <Pop en={1.25}>
          <Grande size={140} color={C.yellow}>
            65,536
          </Grande>
        </Pop>
        <Pop en={1.6}>
          <Sub size={44} color={C.ink}>
            filas como máximo (.xls)
          </Sub>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <CentroSeguro top={1080}>
        <Pop en={3.2}>
          <Etiqueta fondo="#74c0fc" size={46}>
            1 prueba = varias filas
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={4.1}>
          <Etiqueta fondo="#ffffff" size={46}>
            ≈ 1,400 casos por archivo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="boom.wav" at={Math.round(1.25 * 30)} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(3.2 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(4.1 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 6 · Ejemplo (2/2): contactos sin aviso ================= */

const FIL_M = 10;
const COL_M = 7;
const POSITIVOS = [9, 23, 31, 46, 52];
const vecinos = (i: number) => {
  const f = Math.floor(i / COL_M);
  const c = i % COL_M;
  const v: number[] = [];
  for (const [df, dc] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    if (f + df >= 0 && f + df < FIL_M && c + dc >= 0 && c + dc < COL_M) v.push((f + df) * COL_M + c + dc);
  return v;
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.55, 8.0, 4.4], mira: [0.35, 0, 0.5], fov: 46 }],
      [DUR.q6, { pos: [0.5, 7.4, 4.0], mira: [0.35, 0, 0.5], fov: 46 }],
    ],
    s,
  );
  const contactos = useMemo(() => new Set(POSITIVOS.flatMap(vecinos)), []);
  const enciende = s > 1.2;
  const parpadeo = Math.floor(s * 4) % 2 === 0;
  return (
    <>
      <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [-3, 6, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.9} />
        </mesh>
        <Multitud
          filas={FIL_M}
          columnas={COL_M}
          sep={0.62}
          semilla={4}
          resaltar={(i) =>
            POSITIVOS.includes(i) ? "#e03131" : enciende && contactos.has(i) ? (parpadeo ? "#ff922b" : "#ffd8a8") : null
          }
          apagar={(i) => !POSITIVOS.includes(i) && !contactos.has(i)}
        />
      </Lienzo>
      <Velo alto={460} />
      <CentroSeguro top={300}>
        <Etiqueta fondo="#ff8787" size={54}>
          🔴 casos sin contar
        </Etiqueta>
        <div style={{ height: 16 }} />
        <Pop en={1.2}>
          <Etiqueta fondo="#ffa94d" size={54}>
            📵 contactos sin aviso
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={260} abajo />
      <CentroSeguro top={1180}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 25,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
            textAlign: "center",
          }}
        >
          Fuente: Public Health England y gobierno del Reino Unido (oct 2020)
        </div>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="tick.wav" at={Math.round(1.2 * 30)} volume={0.3} />
      <Sfx src="tick.wav" at={Math.round(1.7 * 30)} volume={0.25} />
      <Sfx src="tick.wav" at={Math.round(2.2 * 30)} volume={0.2} />
    </>
  );
};

/* ================= 7 · Cierre en bucle ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.45, 1.9, 5.0], mira: [0.3, 0.8, 0.3], fov: 44 }],
      [fin, CAM_INICIO],
    ],
    s,
  );
  const fuera = suave((s - 2.6) / 0.45);
  return (
    <>
      <Tablero cam={cam} t={s - fin} />
      <Velo alto={560} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#94d82d" size={44}>
            ✅ revisa cuántas filas entraron
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={420}>
          <Pop en={1.45}>
            <Etiqueta fondo="#ffffff" size={44}>
              🔢 llegaron vs. guardadas
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      </div>
      <Velo alto={300} abajo />
      <Sfx src="pop.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(1.45 * 30)} volume={0.25} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho hoja llena 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía cuaderno 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía no cabe 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto pérdida silenciosa 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo 65,536 filas 3D", voz: "q5", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo contactos 3D", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR2 = linea(S, ESCENAS).total;

export const ExcelCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#8ce99a" musica="music-tension.wav" />
);

export { Tablero };
