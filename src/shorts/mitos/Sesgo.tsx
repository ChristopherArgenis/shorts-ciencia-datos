import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { G, rebote, resorte } from "../../kit/three/Fisica";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "../errores/Cohete";
import duraciones from "../../voz-duraciones.json";

// Mitos de la IA #6 · "Una máquina no tiene prejuicios" (falso).
// Caso real: Reuters (Jeffrey Dastin, 10 de octubre de 2018). Desde 2014, Amazon probó un sistema que calificaba currículums. Como
// aprendió de los currículums que la empresa recibió en 10 años, casi todos de hombres, bajaba la calificación a los que decían
// "women's" (p. ej., "women's chess club captain") y a las egresadas de dos universidades solo para mujeres. Amazon disolvió el
// equipo; dice que sus reclutadores nunca lo usaron para evaluar candidatos.
// Three.js (LienzoCine + lente nítida) y textos 2D. Voz VoxCPM2 local (voz "C"). Zona segura: x 48–888 · y 288–1248.

const S = "mit6" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const AZUL = "#1c7ed6";
const NARANJA = "#f76707";
const VIOLETA = "#5f3dc4";
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/** Momentos clave dentro de cada frase (segundos desde que empieza; salen de la transcripción). */
const T = {
  q1: { curriculum: 3.3, mujeres: 4.35 },
  q2: { dibuja: 2.15, bigote: 3.4 },
  q3: { copia: 2.25 },
  q4: { hombres: 2.6 },
  q5: { capitana: 0.85, abandono: 3.4 },
};

/* ================= Currículum ================= */

const dibujaCV = (linea: string, marca: boolean, tachada: boolean, sello?: string) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#fffdf5";
  g.fillRect(0, 0, 640, 820);
  g.fillStyle = "#1864ab";
  g.fillRect(0, 0, 640, 150);
  // foto
  g.fillStyle = "#ffd8a8";
  g.beginPath();
  g.arc(95, 75, 52, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#5c3a21";
  g.beginPath();
  g.arc(95, 62, 30, Math.PI, 0);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = '900 50px "Poppins"';
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText("CURRÍCULUM", 170, 60);
  g.font = '600 30px "Poppins"';
  g.fillText("Ana López · Ingeniera", 170, 108);
  g.fillStyle = "#212529";
  g.font = '800 34px "Poppins"';
  g.fillText("Experiencia", 50, 210);
  g.fillStyle = "#ced4da";
  for (const [y, w] of [
    [255, 480],
    [295, 420],
    [335, 500],
  ] as const)
    g.fillRect(50, y, w, 16);
  g.fillStyle = "#212529";
  g.font = '800 34px "Poppins"';
  g.fillText("Actividades", 50, 420);
  g.font = '800 46px "Poppins"';
  const partes = linea.split("|");
  let y = 490;
  for (const p of partes) {
    const w = g.measureText(p).width;
    if (marca) {
      g.fillStyle = "#ffe066";
      g.fillRect(42, y - 30, w + 16, 60);
    }
    g.fillStyle = "#212529";
    g.fillText(p, 50, y);
    if (tachada) {
      g.strokeStyle = "#e03131";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(44, y + 2);
      g.lineTo(58 + w, y - 2);
      g.stroke();
    }
    y += 62;
  }
  if (sello) {
    g.save();
    g.translate(330, 735);
    g.rotate(-0.12);
    g.font = '900 62px "Poppins"';
    const ws = g.measureText(sello).width;
    g.strokeStyle = "#e03131";
    g.lineWidth = 9;
    g.strokeRect(-ws / 2 - 22, -50, ws + 44, 100);
    g.fillStyle = "#e03131";
    g.textAlign = "center";
    g.fillText(sello, 0, 4);
    g.restore();
  }
};

const HojaCV: React.FC<{ linea: string; marca?: boolean; tachada?: boolean; sello?: string; pos?: [number, number, number]; giro?: number }> = ({ linea, marca = false, tachada = false, sello, pos = [0, 0.012, 0], giro = 0 }) => {
  const tex = useTexLetras(640, 820, dibujaCV(linea, marca, tachada, sello));
  return (
    <mesh castShadow receiveShadow rotation={[-Math.PI / 2, 0, giro]} position={pos}>
      <planeGeometry args={[1.6, 2.05]} />
      <meshStandardMaterial map={tex} roughness={0.85} />
    </mesh>
  );
};

/** Sello de goma que baja sobre la hoja en el instante `en`. */
const SelloGoma: React.FC<{ s: number; en: number; pos: [number, number, number]; giro?: number; desde?: [number, number]; ancho?: number }> = ({ s, en, pos, giro = 0.15, desde = [1.55, 0.7], ancho = 0.96 }) => {
  const entra = suave((s - (en - 0.75)) / 0.4) * (1 - suave((s - en - 0.35) / 0.45));
  const baja = s < en ? 1 - suave((s - (en - 0.3)) / 0.3) : suave((s - en - 0.15) / 0.3);
  // en reposo está sobre el escritorio (y = 0); al estampar, sobre la hoja (y = pos[1])
  const y = entra * (pos[1] + baja * 0.35);
  const x = pos[0] + (1 - entra) * desde[0];
  const z = pos[2] + (1 - entra) * desde[1];
  return (
    // la cara de goma mide lo mismo que la marca impresa (0.96 × 0.26) y tiene su mismo ángulo
    <group position={[x, y, z]} rotation={[0, giro, 0]}>
      <mesh castShadow position={[0, 0.03, 0]}>
        <boxGeometry args={[ancho, 0.06, 0.26]} />
        <meshStandardMaterial color={ROJO} roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 0.1, 0]}>
        <boxGeometry args={[ancho + 0.06, 0.08, 0.32]} />
        <meshStandardMaterial color="#8a4b20" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.26, 14]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.11, 18, 14]} />
        <meshStandardMaterial color="#212529" roughness={0.4} />
      </mesh>
    </group>
  );
};

const Escritorio: React.FC<{ color?: string }> = ({ color = "#c2552d" }) => (
  <mesh receiveShadow position={[0, -0.03, 0]}>
    <boxGeometry args={[9, 0.06, 7]} />
    <meshStandardMaterial color={color} roughness={0.6} />
  </mesh>
);

/** Montón de currículums en el escritorio y el de Ana encima. */
const MesaCV: React.FC<{ s: number; selloEn: number }> = ({ s, selloEn }) => {
  const marcado = s >= selloEn;
  return (
    <group>
      <Escritorio />
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} castShadow receiveShadow position={[0.9 + k * 0.01, 0.01 + k * 0.012, -0.2 - k * 0.01]} rotation={[-Math.PI / 2, 0, 0.35 + k * 0.08]}>
          <planeGeometry args={[1.6, 2.05]} />
          <meshStandardMaterial color={k % 2 ? "#f8f9fa" : "#e9ecef"} roughness={0.9} />
        </mesh>
      ))}
      <HojaCV key={marcado ? "m" : "n"} linea="Club de robótica|de mujeres" marca={s >= selloEn - 1.2} sello={marcado ? "PENALIZADO" : undefined} pos={[-0.2, 0.062, 0.1]} giro={-0.06} />
      <SelloGoma s={s} en={selloEn} pos={[-0.175, 0.063, 0.91]} />
    </group>
  );
};

/* ================= Dibujo del niño ================= */

const dibujaDoctor = (bigote: boolean) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#fffdf5";
  g.fillRect(0, 0, 640, 820);
  g.lineCap = "round";
  g.lineJoin = "round";
  // bata
  g.strokeStyle = "#343a40";
  g.lineWidth = 10;
  g.fillStyle = "#f1f3f5";
  g.beginPath();
  g.moveTo(200, 420);
  g.lineTo(440, 420);
  g.lineTo(480, 720);
  g.lineTo(160, 720);
  g.closePath();
  g.fill();
  g.stroke();
  // estetoscopio
  g.strokeStyle = "#1c7ed6";
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(270, 430);
  g.quadraticCurveTo(250, 560, 320, 580);
  g.quadraticCurveTo(390, 560, 370, 430);
  g.stroke();
  g.fillStyle = "#1c7ed6";
  g.beginPath();
  g.arc(320, 590, 18, 0, Math.PI * 2);
  g.fill();
  // cabeza
  g.fillStyle = "#ffc9a3";
  g.strokeStyle = "#343a40";
  g.lineWidth = 10;
  g.beginPath();
  g.arc(320, 300, 110, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#343a40";
  g.beginPath();
  g.arc(282, 285, 11, 0, Math.PI * 2);
  g.arc(358, 285, 11, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#c92a2a";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(320, 340, 34, 0.2, Math.PI - 0.2);
  g.stroke();
  // pelo
  g.strokeStyle = "#5c3a21";
  g.lineWidth = 14;
  for (let k = 0; k < 7; k++) {
    g.beginPath();
    g.moveTo(240 + k * 26, 215);
    g.lineTo(230 + k * 28, 185);
    g.stroke();
  }
  if (bigote) {
    g.fillStyle = "#212529";
    g.beginPath();
    g.moveTo(320, 322);
    g.bezierCurveTo(290, 300, 240, 310, 236, 340);
    g.bezierCurveTo(262, 330, 290, 336, 320, 334);
    g.bezierCurveTo(350, 336, 378, 330, 404, 340);
    g.bezierCurveTo(400, 310, 350, 300, 320, 322);
    g.fill();
  }
  g.fillStyle = "#e03131";
  g.font = '900 56px "Poppins"';
  g.textAlign = "center";
  g.fillText("MI DOCTOR", 320, 90);
};

const Crayola: React.FC<{ pos: [number, number, number]; color: string; giro: number }> = ({ pos, color, giro }) => (
  <group position={pos} rotation={[0, giro, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.055, 0.055, 0.6, 10]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
    <mesh castShadow position={[0, -0.36, 0]}>
      <coneGeometry args={[0.055, 0.12, 10]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.057, 0.057, 0.28, 10]} />
      <meshStandardMaterial color="#f8f9fa" roughness={0.9} />
    </mesh>
  </group>
);

const Dibujo: React.FC<{ s: number; bigoteEn: number }> = ({ s, bigoteEn }) => {
  const b = s >= bigoteEn;
  const tex = useTexLetras(640, 820, dibujaDoctor(b));
  return (
    <group>
      <Escritorio color="#0b7285" />
      <mesh key={b ? "b" : "s"} castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0.04]} position={[0, 0.012, 0]}>
        <planeGeometry args={[1.6, 2.05]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      <Crayola pos={[0.95, 0.057, -0.5]} color="#e03131" giro={0.4} />
      <Crayola pos={[1.0, 0.057, -0.1]} color="#fcc419" giro={-0.3} />
      <Crayola pos={[0.95, 0.057, 0.4]} color="#212529" giro={0.9} />
    </group>
  );
};

/* ================= Balanza ================= */

/** Balanza escolar de platillos: los platillos van sobre el brazo y siempre quedan horizontales.
 *  Física: cada cubo azul cae con gravedad (rebote pequeño) y al tocar el platillo el brazo busca su nuevo
 *  equilibrio con una oscilación amortiguada. Al inicio solo hay un cubo naranja: ese lado empieza abajo. */
const CAIDA = 3.2; // altura desde la que cae cada cubo (unidades de escena, fuera de cuadro)
const T_CAE = Math.sqrt((2 * CAIDA) / G);
const LLEGA = (k: number) => 0.55 + k * 0.17; // instante en que el cubo k toca el platillo
const angulo = (n: number) => 0.3 * ((n - 1) / (n + 1)); // + = baja el lado izquierdo (azul)
const LADO = 1.2; // del pivote a cada platillo
const ALTO_VASTAGO = 0.32;
const CUBO = 0.2;

const inclinacion = (s: number) => {
  let a = angulo(0);
  for (let k = 0; k < 9; k++) a += (angulo(k + 1) - angulo(k)) * resorte(s - LLEGA(k), 1.3, 3.2);
  return a;
};

const Cubo: React.FC<{ color: string; pos: [number, number, number] }> = ({ color, pos }) => (
  <mesh castShadow receiveShadow position={pos}>
    <boxGeometry args={[CUBO, CUBO, CUBO]} />
    <meshStandardMaterial color={color} roughness={0.5} />
  </mesh>
);

const Platillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <group position={[x, y, 0]}>
    {/* perno en la punta del brazo y vástago vertical */}
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.16, 14]} />
      <meshStandardMaterial color="#495057" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh castShadow position={[0, ALTO_VASTAGO / 2, 0]}>
      <cylinderGeometry args={[0.035, 0.035, ALTO_VASTAGO, 12]} />
      <meshStandardMaterial color="#fab005" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, ALTO_VASTAGO, 0]}>
      <cylinderGeometry args={[0.5, 0.44, 0.06, 32]} />
      <meshStandardMaterial color="#fab005" metalness={0.6} roughness={0.35} />
    </mesh>
  </group>
);

const Balanza: React.FC<{ s: number }> = ({ s }) => {
  const inclina = inclinacion(s);
  const punta = (lado: number) => [lado * LADO * Math.cos(inclina), 0.85 + lado * LADO * Math.sin(inclina)] as const;
  const [lx, ly] = punta(-1);
  const [rx, ry] = punta(1);
  const base = ALTO_VASTAGO + 0.03 + CUBO / 2; // centro de un cubo apoyado en el platillo
  return (
    <group position={[0, -0.6, 0]}>
      <mesh receiveShadow position={[0, -0.95, 0]}>
        <boxGeometry args={[30, 0.1, 30]} />
        <meshStandardMaterial color="#e8590c" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 1, -1.5]}>
        <boxGeometry args={[10, 8, 0.1]} />
        <meshStandardMaterial color={VIOLETA} roughness={0.8} />
      </mesh>
      {/* base apoyada en el piso (su cara de abajo en y = −0.9) y poste */}
      <mesh castShadow receiveShadow position={[0, -0.83, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 0.14, 24]} />
        <meshStandardMaterial color="#343a40" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 1.7, 14]} />
        <meshStandardMaterial color="#fab005" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* brazo que gira sobre el pivote */}
      <group position={[0, 0.85, 0]} rotation={[0, 0, inclina]}>
        <mesh castShadow>
          <boxGeometry args={[2 * LADO, 0.08, 0.1]} />
          <meshStandardMaterial color="#fab005" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* aguja que marca el equilibrio */}
        <mesh castShadow position={[0, 0.2, 0.06]}>
          <boxGeometry args={[0.03, 0.34, 0.02]} />
          <meshStandardMaterial color={ROJO} roughness={0.5} />
        </mesh>
      </group>
      <mesh castShadow position={[0, 0.85, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.08, 16]} />
        <meshStandardMaterial color="#343a40" metalness={0.6} roughness={0.35} />
      </mesh>
      <Platillo x={lx} y={ly} />
      <Platillo x={rx} y={ry} />
      {/* cubo naranja: ya está en el platillo derecho desde el principio */}
      <group position={[rx, ry, 0]}>
        <Cubo color={NARANJA} pos={[0, base, 0]} />
      </group>
      {/* cubos azules: caen uno por uno y se apilan de 3 en 3 */}
      <group position={[lx, ly, 0]}>
        {Array.from({ length: 9 }).map((_, k) => {
          const t = s - (LLEGA(k) - T_CAE);
          if (t < 0) return null;
          const alto = rebote(t, CAIDA, 0.12);
          return <Cubo key={k} color={AZUL} pos={[((k % 3) - 1) * 0.22, base + Math.floor(k / 3) * CUBO + alto, 0]} />;
        })}
      </group>
    </group>
  );
};

/* ================= Diez años de currículums ================= */

const Pilas: React.FC<{ s: number }> = ({ s }) => {
  const alturas = useMemo(() => Array.from({ length: 10 }).map((_, k) => 0.9 + ((k * 37) % 10) * 0.05 + k * 0.03), []);
  return (
    <group>
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <boxGeometry args={[40, 0.1, 40]} />
        <meshStandardMaterial color="#2b8a3e" roughness={0.6} />
      </mesh>
      {alturas.map((h, k) => {
        const col = k % 5;
        const fila = Math.floor(k / 5);
        const crece = suave((s - 0.15 - k * 0.12) / 0.5);
        const hh = Math.max(0.01, h * crece);
        const mujeres = 0.12 * crece;
        return (
          <group key={k} position={[(col - 2) * 0.62, 0, fila * -0.9 + 0.2]}>
            <mesh castShadow receiveShadow position={[0, hh / 2, 0]}>
              <boxGeometry args={[0.42, hh, 0.56]} />
              <meshStandardMaterial color={AZUL} roughness={0.5} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, hh + mujeres / 2, 0]}>
              <boxGeometry args={[0.42, Math.max(0.01, mujeres), 0.56]} />
              <meshStandardMaterial color={NARANJA} roughness={0.5} />
            </mesh>
            {/* rayitas de hojas */}
            {Array.from({ length: Math.floor(hh / 0.12) }).map((_, j) => (
              <mesh key={j} position={[0, 0.06 + j * 0.12, 0.281]}>
                <planeGeometry args={[0.38, 0.012]} />
                <meshStandardMaterial color="#a5d8ff" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/* ================= Ajedrez ================= */

const Reina: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const geo = useMemo(() => {
    const pts = [
      [0, 0],
      [0.32, 0],
      [0.32, 0.08],
      [0.24, 0.14],
      [0.16, 0.2],
      [0.12, 0.5],
      [0.1, 0.8],
      [0.2, 0.86],
      [0.14, 0.92],
      [0.18, 1.0],
      [0.1, 1.08],
      [0, 1.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 32);
  }, []);
  return (
    <group position={pos}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#f8f0e3" roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 1.16, 0]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color="#f8f0e3" roughness={0.35} />
      </mesh>
    </group>
  );
};

const MesaAjedrez: React.FC<{ s: number; capitana: number; abandono: number }> = ({ s, capitana, abandono }) => {
  const tachada = s >= capitana + 0.8;
  const sello = s >= abandono ? "ABANDONADA" : undefined;
  return (
    <group>
      <Escritorio color="#862e9c" />
      <HojaCV key={`${tachada}${sello}`} linea="Capitana del club|de ajedrez femenil" marca={s >= capitana} tachada={tachada} sello={sello} pos={[-0.25, 0.012, 0]} giro={0.05} />
      {/* entra desde abajo a la derecha, lejos de la reina */}
      <SelloGoma s={s} en={abandono} pos={[-0.15, 0.013, 0.82]} giro={0.23} ancho={1.1} desde={[1.6, 1.15]} />
      <group scale={0.75}>
        <Reina pos={[1.15, 0, 1.2]} />
      </group>
    </group>
  );
};

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: `3px solid ${TINTA}` }}>
    Mito #6
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1190 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

/** Cámara cenital sobre una hoja del escritorio. */
const camHoja = (s: number, d: number) =>
  mano(
    camaraEn(
      [
        [0, { pos: [0, 8.0, 1.6], mira: [0, 0, 0.3], fov: 40 }],
        [d, { pos: [0, 7.6, 1.55], mira: [0, 0, 0.3], fov: 40 }],
      ],
      s,
    ),
    s,
    0.2,
  );

const sol = { pos: [2, 5, 3] as [number, number, number], color: colorSol(35), intensidad: 4, caja: 3 };

const LienzoCV: React.FC<{ s: number; d: number; selloEn: number }> = ({ s, d, selloEn }) => (
  <LienzoCine cam={camHoja(s, d)} fondo="#c2552d" sol={sol} cielo={{ arriba: "#ffe8cc", abajo: "#c2552d", intensidad: 0.5 }} ambiente={0.3} lente={NITIDA}>
    <MesaCV s={s} selloEn={selloEn} />
  </LienzoCine>
);

const TituloGancho: React.FC<{ s: number; castiga: number }> = ({ s, castiga }) => (
  <CentroSeguro top={340}>
    <Etiqueta fondo="#ffffff" size={46}>
      IA de Amazon para contratar 🤖
    </Etiqueta>
    <div style={{ height: 10 }} />
    {s >= castiga ? (
      <Pop en={castiga}>
        <Etiqueta fondo={ROJO} size={52}>
          <span style={{ color: "#ffffff" }}>«de mujeres» = − puntos ✗</span>
        </Etiqueta>
      </Pop>
    ) : (
      <Etiqueta fondo={C.yellow} size={50}>
        ¿a quién contrata?
      </Etiqueta>
    )}
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoCV s={s} d={DUR.q1} selloEn={T.q1.mujeres} />
      <Velo alto={560} />
      <Chip />
      <TituloGancho s={s} castiga={T.q1.mujeres} />
      <Velo alto={300} abajo />
      <Sfx src="boom.wav" at={Math.round(T.q1.mujeres * 30)} volume={0.3} />
      <Sfx src="error.wav" at={Math.round((T.q1.mujeres + 0.1) * 30)} volume={0.22} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoCine cam={camHoja(s, DUR.q2)} fondo="#0b7285" sol={sol} cielo={{ arriba: "#ffe8cc", abajo: "#0b7285", intensidad: 0.5 }} ambiente={0.3} lente={NITIDA}>
        <Dibujo s={s} bigoteEn={T.q2.bigote} />
      </LienzoCine>
      <Velo alto={480} />
      <CentroSeguro top={320}>
        {s < T.q2.dibuja ? (
          <Etiqueta fondo="#ffffff" size={44}>
            solo vio doctores hombres 👨‍⚕️
          </Etiqueta>
        ) : (
          <Pop en={T.q2.dibuja}>
            <Etiqueta fondo={C.yellow} size={46}>
              {s >= T.q2.bigote ? "…y le pone bigote 🥸" : "dibuja un doctor ✏️"}
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="pop.wav" at={Math.round(T.q2.bigote * 30)} volume={0.3} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.3, 0.2, 11.0], mira: [0.3, -0.55, 0], fov: 40 }],
        [DUR.q3, { pos: [0.3, 0.15, 10.6], mira: [0.3, -0.55, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine cam={cam} fondo={VIOLETA} sol={{ pos: [2, 4, 5], color: colorSol(35), intensidad: 4, caja: 4 }} cielo={{ arriba: "#ffe8cc", abajo: VIOLETA, intensidad: 0.5 }} ambiente={0.3} lente={NITIDA}>
        <Balanza s={s} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo={C.yellow} size={60}>
          sesgo
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={T.q3.copia}>
          <Etiqueta fondo="#ffffff" size={40}>
            no opina: copia sus datos 📊
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Ejemplo simplificado</Fuente>
      {Array.from({ length: 9 }).map((_, k) => (
        <Sfx key={k} src="tick.wav" at={Math.round(LLEGA(k) * 30)} volume={0.16} />
      ))}
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.25, 5.2, 12.5], mira: [0.25, -0.6, -0.3], fov: 40 }],
        [DUR.q4, { pos: [0.25, 5.0, 11.8], mira: [0.25, -0.6, -0.3], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine cam={cam} fondo="#2b8a3e" sol={{ pos: [2, 5, 4], color: colorSol(35), intensidad: 4, caja: 4 }} cielo={{ arriba: "#ffe8cc", abajo: "#2b8a3e", intensidad: 0.5 }} ambiente={0.3} lente={NITIDA}>
        <Pilas s={s} />
      </LienzoCine>
      <Velo alto={540} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={46}>
          10 años de currículums 📚
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={T.q4.hombres}>
          <Etiqueta fondo={C.yellow} size={44}>
            <span style={{ color: AZUL }}>■</span> casi todos de hombres
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Proporción: ejemplo simplificado · Reuters (2018)</Fuente>
      {Array.from({ length: 10 }).map((_, k) => (
        <Sfx key={k} src="tick.wav" at={Math.round((0.2 + k * 0.12) * 30)} volume={0.12} />
      ))}
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoCine cam={camHoja(s, DUR.q5)} fondo="#862e9c" sol={sol} cielo={{ arriba: "#ffe8cc", abajo: "#862e9c", intensidad: 0.5 }} ambiente={0.3} lente={NITIDA}>
        <MesaAjedrez s={s} capitana={T.q5.capitana} abandono={T.q5.abandono} />
      </LienzoCine>
      <Velo alto={480} />
      <CentroSeguro top={320}>
        {s < T.q5.abandono ? (
          <Etiqueta fondo="#ffffff" size={44}>
            castigaba hasta esto ♛
          </Etiqueta>
        ) : (
          <Pop en={T.q5.abandono}>
            <Etiqueta fondo={ROJO} size={50}>
              <span style={{ color: "#ffffff" }}>Amazon la abandonó</span>
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente top={1205}>Reuters, 10 de octubre de 2018</Fuente>
      <Sfx src="error.wav" at={Math.round((T.q5.capitana + 0.8) * 30)} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(T.q5.abandono * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoCV s={0} d={1} selloEn={99} />
      <Velo alto={560} />
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={360}>
          <Etiqueta fondo={C.yellow} size={48}>
            sin que nadie se lo pidiera… 🤖
          </Etiqueta>
        </CentroSeguro>
      </div>
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho s={0} castiga={99} />
      </div>
      <Velo alto={300} abajo />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: la IA de Amazon castigaba «de mujeres»", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: el niño que dibuja doctores con bigote", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: sesgo", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: 10 años de currículums", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: capitana del club de ajedrez", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT6 = linea(S, ESCENAS).total;

export const SesgoCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

/** Fondo de la miniatura: el currículum con el sello. */
export const LienzoSesgo: React.FC = () => <LienzoCV s={6} d={1} selloEn={0.5} />;

