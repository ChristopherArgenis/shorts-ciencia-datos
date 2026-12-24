import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, solEn, colorSol, type CamaraCine, type Lente } from "../../kit/three/Cine";
import { azar } from "../../kit/three/Espacio";
import { useTexLetras } from "../../kit/three/Utileria";
import { pistaGiro, pistaPos, useMezclador } from "../../kit/three/Animacion";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #8 · "Un cohete de 370 millones explotó por un número que no cupo" (Ariane 5, vuelo 501, 4 jun 1996).
// Datos (Informe de la Junta de Investigación ARIANE 5 Flight 501, ESA/CNES, J. L. Lions, 19 jul 1996): el sistema de
// referencia inercial reusó software del Ariane 4; un valor ligado a la velocidad horizontal (BH, "horizontal bias"),
// guardado en 64 bits, se convirtió a un entero de 16 bits con signo (máximo 32,767). El Ariane 5 es más rápido, el valor
// no cupo, hubo un error de operando y los dos sistemas inerciales se apagaron a los ~37 s; el cohete se desvió, se rompió
// y se autodestruyó unos 39 s después del despegue. Pérdida: más de 370 millones de dólares (cohete y 4 satélites Cluster).
// Combina las tres herramientas aprobadas:
//  · Blender + Cinematic City (Prithvi-Web, MIT): dos tomas realistas en Cycles (la explosión y el cohete en la mesa,
//    public/cine/err8), con bruma ligera y etalonaje de esa skill; Remotion mueve la cámara encima.
//  · «threejs-animation» (CloudAI-X, MIT): cuentakilómetros con tambores que giran, bloques que se desbordan de su caja
//    y el despegue, todo con AnimationClip + pistas por claves en un AnimationMixer puesto en el instante de cada cuadro.
//  · «Three.js Cinematic» (Michael Heina, MIT): LienzoCine, aquí con desenfoque, distorsión y grano bajos (imagen nítida).
// Voz: VoxCPM2 local (voz "C", semilla 7), una toma cortada en 6 frases (scripts/voz-elevenlabs.json → err8).
// Zona segura: x 48–888 · y 288–1248.

const S = "err8" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const ORO = "#f59f00";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/** Lente nítida: foco amplio, poco desenfoque, casi sin distorsión ni aberración. */
const NITIDA: Lente = {
  dof: { k: 12, max: 2.5, bordes: 1.5 },
  exposicion: 1.35,
  bloom: 0.16,
  umbral: 1.15,
  grano: 0.022,
  distorsion: 0.015,
  aberracion: 0.0008,
};

/* ================= Tomas de Blender ================= */

/** Toma de Blender con cámara virtual: acercamiento lento hacia un punto + leve cámara en mano. */
const Plano: React.FC<{ n: number; foco: [number, number]; zoom: [number, number]; dur: number; s: number; oscuro?: number; mano?: number }> = ({
  n,
  foco,
  zoom,
  dur,
  s,
  oscuro = 0,
  mano: fuerza = 1,
}) => {
  const k = suave(s / dur);
  const z = zoom[0] + (zoom[1] - zoom[0]) * k;
  const dx = (Math.sin(s * 0.71 + n) * 3 + Math.sin(s * 1.9 + 2 * n) * 1.2) * fuerza;
  const dy = (Math.sin(s * 0.53 + 1.3 * n) * 3 + Math.sin(s * 1.37 + n) * 1.2) * fuerza;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b0d12" }}>
      <Img
        src={staticFile(`cine/err8/plano${n}.jpg`)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: `${foco[0]}px ${foco[1]}px`,
          transform: `translate(${dx}px, ${dy}px) scale(${z * 1.012})`,
        }}
      />
      {oscuro > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(5,7,12,${oscuro})` }} /> : null}
    </div>
  );
};

/** Centro de la explosión en la toma 1 (px de pantalla), para acercarse a ella. */
const EXPL: [number, number] = [525, 545];
const Z_GANCHO: [number, number] = [1.18, 1.24];

/* ================= Texto en canvas ================= */

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, fuente = "Poppins") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/* ================= 2 · Cuentakilómetros (tambores con pistas de giro) ================= */

/** Textura de un tambor: los 10 dígitos en fila a lo largo de u (la vuelta del cilindro), girados para leerse de frente. */
const texTambor = (g: CanvasRenderingContext2D, fondo: string, tinta: string) => {
  const W = 1200;
  const H = 200;
  g.fillStyle = fondo;
  g.fillRect(0, 0, W, H);
  for (let d = 0; d < 10; d++) {
    g.save();
    g.translate((d + 0.5) * (W / 10), H / 2);
    g.rotate(Math.PI / 2);
    texto(g, String(d), 0, 6, 104, tinta, 700, MONO);
    g.restore();
  }
};

/** Giro de un tambor (grados) para mostrar el valor continuo v (0–10). */
const anguloTambor = (v: number) => -v * 36;

/** Valor mostrado por cada tambor (de izquierda a derecha) a partir de los km totales, con el arrastre clásico. */
const tambores = (km: number, n: number) => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = Math.pow(10, n - 1 - i);
    const entero = Math.floor(km / p) % 10;
    // el tambor solo gira mientras el de su derecha pasa de 9 a 0
    const resto = (km % p) / p;
    const arrastre = p === 1 ? km % 1 : Math.max(0, (resto - (1 - 1 / p)) * p);
    out.push(entero + (i === n - 1 ? km % 1 : arrastre));
  }
  return out;
};

const N_TAMBOR = 6; // 5 dígitos de km + décimas (rojo)

const Tambor: React.FC<{ x: number; r: number; ancho: number; rojo?: boolean; clip: THREE.AnimationClip; t: number }> = ({ x, r, ancho, rojo, clip, t }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => [clip], [clip]);
  useMezclador(ref, clips, t);
  const tex = useTexLetras(1200, 200, (g) => texTambor(g, rojo ? "#c92a2a" : "#111316", "#f8f9fa"));
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(r, r, ancho, 60, 1, true);
    g.rotateZ(Math.PI / 2);
    return g;
  }, [r, ancho]);
  return (
    <group position={[x, 0, 0]}>
      <group ref={ref}>
        <mesh geometry={geo} castShadow>
          <meshStandardMaterial map={tex} roughness={0.5} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12} />
        </mesh>
      </group>
    </group>
  );
};

/** km del cuentakilómetros según el segundo de la escena: 99,997.6 → 99,999.9 y luego el salto a 00,000. */
const KM = (s: number, salto: number) => {
  if (s < salto - 0.9) return 99997.6 + (s / (salto - 0.9)) * 2.2;
  return 99999.8 + 0.2 * suave((s - (salto - 0.9)) / 0.9);
};

const clipsOdometro = (dur: number, salto: number) => {
  const pasos = Math.ceil(dur * 30);
  const T = Array.from({ length: pasos + 1 }, (_, i) => i / 30);
  const valores = T.map((t) => tambores(KM(t, salto), N_TAMBOR));
  return Array.from(
    { length: N_TAMBOR },
    (_, i) =>
      new THREE.AnimationClip(`tambor${i}`, T[T.length - 1], [
        pistaGiro("", new THREE.Vector3(1, 0, 0), T, valores.map((v) => anguloTambor(v[i]))),
      ]),
  );
};

const texCaratula = (g: CanvasRenderingContext2D) => {
  const W = 1024;
  const c = W / 2;
  const fondo = g.createRadialGradient(c, c, 40, c, c, c);
  fondo.addColorStop(0, "#1b2a4a");
  fondo.addColorStop(1, "#0a1226");
  g.fillStyle = fondo;
  g.fillRect(0, 0, W, W);
  for (let v = 0; v <= 180; v += 10) {
    const a = THREE.MathUtils.degToRad(225 - (v / 180) * 270);
    const largo = v % 20 === 0 ? 46 : 26;
    g.strokeStyle = v >= 140 ? "#ff6b6b" : "#e9ecef";
    g.lineWidth = v % 20 === 0 ? 9 : 5;
    g.beginPath();
    g.moveTo(c + Math.cos(a) * 470, c - Math.sin(a) * 470);
    g.lineTo(c + Math.cos(a) * (470 - largo), c - Math.sin(a) * (470 - largo));
    g.stroke();
    if (v % 20 === 0) texto(g, String(v), c + Math.cos(a) * 375, c - Math.sin(a) * 375, 54, v >= 140 ? "#ff8787" : "#f1f3f5", 800);
  }
  texto(g, "km/h", c, c - 170, 44, "#adb5bd", 700);
};

const Odometro: React.FC<{ s: number; salto: number; dur: number }> = ({ s, salto, dur }) => {
  const clips = useMemo(() => clipsOdometro(dur + 0.5, salto), [dur, salto]);
  const aguja = useRef<THREE.Group>(null);
  const clipAguja = useMemo(() => {
    const T = Array.from({ length: 13 }, (_, i) => (i / 12) * (dur + 0.5));
    return [new THREE.AnimationClip("aguja", T[12], [pistaGiro("", new THREE.Vector3(0, 0, 1), T, T.map((t) => -(98 + 6 * Math.sin(t * 2.1) + 3 * Math.sin(t * 5.3))))])];
  }, [dur]);
  useMezclador(aguja, clipAguja, s);
  const caratula = useTexLetras(1024, 1024, texCaratula);
  const R = 0.36;
  const r = 0.038;
  const ancho = 0.05;
  const paso = 0.056;
  const x0 = -((N_TAMBOR - 1) * paso) / 2;
  const yv = -0.15;
  return (
    <group>
      {/* tablero de piel roja con costuras y bisel cromado */}
      <mesh receiveShadow position={[0, 0, -0.06]}>
        <boxGeometry args={[2.4, 2.4, 0.04]} />
        <meshStandardMaterial color="#7a1418" roughness={0.75} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -0.035]}>
        <cylinderGeometry args={[R + 0.07, R + 0.09, 0.05, 72]} />
        <meshStandardMaterial color="#14161a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[R + 0.02, 0.022, 20, 96]} />
        <meshStandardMaterial color="#dee2e6" metalness={1} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0, -0.01]} receiveShadow>
        <circleGeometry args={[R, 96]} />
        <meshStandardMaterial map={caratula} roughness={0.6} emissive="#ffffff" emissiveMap={caratula} emissiveIntensity={0.35} />
      </mesh>
      {/* aguja */}
      <group ref={aguja} position={[0, 0, 0.012]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.012, 0.29, 0.006]} />
          <meshStandardMaterial color="#ff6b35" emissive="#ff6b35" emissiveIntensity={0.8} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 0.02, 32]} />
        <meshStandardMaterial color="#212529" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* ventana del cuentakilómetros: marco negro, tambores detrás del vidrio */}
      <group position={[0, yv, 0.0]}>
        {[
          [0, 0.036, 0.37, 0.03],
          [0, -0.036, 0.37, 0.03],
          [-0.175, 0, 0.022, 0.1],
          [0.175, 0, 0.022, 0.1],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.012]} castShadow>
            <boxGeometry args={[w, h, 0.03]} />
            <meshStandardMaterial color="#c9ced6" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        <group position={[x0, 0, -r + 0.008]}>
          {clips.map((clip, i) => (
            <Tambor key={i} x={i * paso} r={r} ancho={ancho} rojo={i === N_TAMBOR - 1} clip={clip} t={s} />
          ))}
        </group>
      </group>
    </group>
  );
};

/* ================= 3 · Bloques que no caben en su caja ================= */

const texBloque = (g: CanvasRenderingContext2D, d: string, fondo: string, tinta: string) => {
  g.fillStyle = fondo;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(0,0,0,0.25)";
  g.lineWidth = 10;
  g.strokeRect(5, 5, 246, 246);
  texto(g, d, 128, 136, 190, tinta, 700, MONO);
};

const Bloque: React.FC<{ d: string; clip: THREE.AnimationClip; t: number; rojo?: boolean }> = ({ d, clip, t, rojo }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => [clip], [clip]);
  useMezclador(ref, clips, t);
  const cara = useTexLetras(256, 256, (g) => texBloque(g, d, rojo ? "#ffe3e3" : "#fff4d6", rojo ? ROJO : "#212529"));
  return (
    <group ref={ref}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.13, 0.13, 0.13]} />
        <meshStandardMaterial color={rojo ? "#ffc9c9" : "#ffe8a8"} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.0651]}>
        <planeGeometry args={[0.13, 0.13]} />
        <meshStandardMaterial map={cara} roughness={0.55} emissive="#ffffff" emissiveMap={cara} emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
};

const PASO_B = 0.15;
const xSlot = (i: number) => (i - 2) * PASO_B;

/**
 * Clips de los bloques: los cinco "9" esperan en la caja; cae un "+1" y todos se vuelven "0" (giran y muestran su cara de atrás);
 * el "1" que sobra no cabe: entra por la izquierda, empuja contra la pared y se cae por fuera de la caja.
 */
const clipsBloques = (en: number) => {
  const giro = (i: number) => {
    const t0 = en + 0.35 + (4 - i) * 0.12;
    const T = [0, t0, t0 + 0.25, t0 + 0.5];
    return new THREE.AnimationClip(`b${i}`, T[3], [
      pistaGiro("", new THREE.Vector3(0, 1, 0), T, [0, 0, 90, 180]),
      pistaPos("", T, [
        [xSlot(i), 0.075, 0],
        [xSlot(i), 0.075, 0],
        [xSlot(i), 0.2, 0.02],
        [xSlot(i), 0.075, 0],
      ]),
    ]);
  };
  const T1 = [0, en, en + 0.3, en + 0.9, en + 1.25, en + 1.6, en + 2.1];
  const uno = new THREE.AnimationClip("uno", T1[6], [
    pistaPos("", T1, [
      [xSlot(4) + 0.02, 0.9, 0.05],
      [xSlot(4) + 0.02, 0.9, 0.05],
      [xSlot(4), 0.25, 0.04],
      [xSlot(-1) + 0.02, 0.2, 0.03],
      [xSlot(-1) - 0.03, 0.17, 0.03],
      [xSlot(-1) - 0.14, 0.02, 0.06],
      [xSlot(-1) - 0.2, -0.7, 0.1],
    ]),
    pistaGiro("", new THREE.Vector3(0, 0, 1), T1, [0, 0, 0, 0, 12, 50, 120]),
  ]);
  return { giros: [0, 1, 2, 3, 4].map(giro), uno };
};

const Caja: React.FC<{ s: number; en: number }> = ({ s, en }) => {
  const { giros, uno } = useMemo(() => clipsBloques(en), [en]);
  const choque = Math.max(0, 1 - Math.abs(s - (en + 1.15)) / 0.25);
  const rojo = s > en + 1.05;
  return (
    <group>
      {/* mesa de trabajo azul y la caja: charola metálica con 5 ranuras */}
      <mesh receiveShadow position={[0, -0.02, 0]}>
        <boxGeometry args={[3, 0.04, 2]} />
        <meshStandardMaterial color="#1c3d7a" roughness={0.55} />
      </mesh>
      <group position={[0, 0, 0]} rotation={[0, 0, choque * 0.02]}>
        <mesh castShadow receiveShadow position={[0, 0.005, 0]}>
          <boxGeometry args={[PASO_B * 5 + 0.05, 0.01, 0.2]} />
          <meshStandardMaterial color="#343a40" metalness={0.6} roughness={0.35} />
        </mesh>
        {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => (
          <mesh key={k} castShadow receiveShadow position={[k * PASO_B, 0.05, 0]}>
            <boxGeometry args={[k === -2.5 || k === 2.5 ? 0.022 : 0.008, 0.09, 0.2]} />
            <meshStandardMaterial
              color={rojo && (k === -2.5 || k === 2.5) ? ROJO : "#868e96"}
              emissive={rojo && (k === -2.5 || k === 2.5) ? ROJO : "#000000"}
              emissiveIntensity={rojo ? 0.6 : 0}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
        {[0, 0.2].map((z) => (
          <mesh key={z} castShadow receiveShadow position={[0, 0.05, z - 0.1]}>
            <boxGeometry args={[PASO_B * 5 + 0.05, 0.09, 0.012]} />
            <meshStandardMaterial color="#868e96" metalness={0.7} roughness={0.3} transparent opacity={z > 0 ? 0.35 : 1} />
          </mesh>
        ))}
      </group>
      {giros.map((clip, i) => (
        <BloqueDoble key={i} clip={clip} t={s} />
      ))}
      <Bloque d="1" clip={uno} t={s} rojo />
    </group>
  );
};

/** Bloque de dos caras: "9" al frente y "0" atrás (se ve al girar 180°). */
const BloqueDoble: React.FC<{ clip: THREE.AnimationClip; t: number }> = ({ clip, t }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => [clip], [clip]);
  useMezclador(ref, clips, t);
  const nueve = useTexLetras(256, 256, (g) => texBloque(g, "9", "#fff4d6", "#212529"));
  const cero = useTexLetras(256, 256, (g) => texBloque(g, "0", "#fff4d6", "#212529"));
  return (
    <group ref={ref}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.13, 0.13, 0.13]} />
        <meshStandardMaterial color="#ffe8a8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.0651]}>
        <planeGeometry args={[0.13, 0.13]} />
        <meshStandardMaterial map={nueve} roughness={0.55} emissive="#ffffff" emissiveMap={nueve} emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, 0, -0.0651]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.13, 0.13]} />
        <meshStandardMaterial map={cero} roughness={0.55} emissive="#ffffff" emissiveMap={cero} emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
};

/* ================= 5 · El despegue (cohete con pistas de posición y giro) ================= */

/** Ariane 5 en Three.js con las mismas proporciones que el de Blender (m). */
const Ariane: React.FC = () => {
  const blanco = <meshStandardMaterial color="#e9ecef" roughness={0.42} metalness={0.05} />;
  const gris = <meshStandardMaterial color="#868e96" roughness={0.45} />;
  const oscuro = <meshStandardMaterial color="#1c1e22" roughness={0.4} metalness={0.4} />;
  const ojiva = useMemo(() => {
    const p = [1.0, 0.97, 0.88, 0.72, 0.5, 0.22, 0.02].map((k, i) => new THREE.Vector2(2.7 * k, [0, 1.2, 2.5, 3.7, 4.8, 5.6, 6.0][i]));
    return new THREE.LatheGeometry(p, 48);
  }, []);
  const acelerador = (x: number) => (
    <group position={[x, 0, 0]} key={x}>
      <mesh castShadow position={[0, 13.75, 0]}>
        <cylinderGeometry args={[1.52, 1.52, 27.5, 40]} />
        {blanco}
      </mesh>
      <mesh castShadow position={[0, 29.55, 0]}>
        <cylinderGeometry args={[0.25, 1.52, 4.1, 40]} />
        {blanco}
      </mesh>
      {[2, 13.5, 25.5].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[1.55, 1.55, 0.35, 40]} />
          {gris}
        </mesh>
      ))}
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[1.1, 1.55, 3.2, 32, 1, true]} />
        {oscuro}
      </mesh>
    </group>
  );
  return (
    <group>
      <mesh castShadow position={[0, 15.25, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 30.5, 56]} />
        {blanco}
      </mesh>
      {[1, 10, 22].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[2.73, 2.73, 0.25, 56]} />
          {gris}
        </mesh>
      ))}
      <mesh castShadow position={[0, 31.75, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 2.5, 56]} />
        {oscuro}
      </mesh>
      <mesh castShadow position={[0, 39, 0]}>
        <cylinderGeometry args={[2.7, 2.7, 12, 56]} />
        {blanco}
      </mesh>
      <mesh castShadow position={[0, 45, 0]} geometry={ojiva}>
        {blanco}
      </mesh>
      <mesh position={[0, -1.4, 0]}>
        <cylinderGeometry args={[0.9, 1.25, 2.8, 32, 1, true]} />
        {oscuro}
      </mesh>
      {acelerador(-4.4)}
      {acelerador(4.4)}
      {/* fuego: núcleos blancos y lenguas naranjas (brillan con el bloom) */}
      {[-4.4, 4.4].map((x) => (
        <group key={x} position={[x, -3.2, 0]}>
          <mesh position={[0, -9, 0]}>
            <coneGeometry args={[1.5, 18, 24, 1, true]} />
            <meshBasicMaterial color="#ffd8a8" toneMapped={false} transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -14, 0]}>
            <coneGeometry args={[2.6, 28, 24, 1, true]} />
            <meshBasicMaterial color={new THREE.Color(3.2, 1.3, 0.35)} toneMapped={false} transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -8, 0]}>
        <coneGeometry args={[0.8, 10, 20, 1, true]} />
        <meshBasicMaterial color={new THREE.Color(1.6, 1.8, 3)} toneMapped={false} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Altura del cohete (m) en el segundo s de la escena: arranca lento y acelera (tiempo de vuelo comprimido). */
const altura = (s: number) => 6 + 70 * Math.pow(Math.max(0, s - 0.15), 2.1);

const clipVuelo = (dur: number, giroEn: number) => {
  const n = 40;
  const T = Array.from({ length: n + 1 }, (_, i) => (i / n) * dur);
  return [
    new THREE.AnimationClip("vuelo", dur, [
      pistaPos("", T, T.map((t) => [Math.pow(Math.max(0, t - giroEn), 2) * 60, altura(t), 0] as [number, number, number])),
      pistaGiro("", new THREE.Vector3(0, 0, 1), T, T.map((t) => -55 * suave((t - giroEn) / 0.6))),
    ]),
  ];
};

/** Columna de humo del despegue: esferas instanciadas a lo largo de la trayectoria ya recorrida. */
const Humo: React.FC<{ s: number; giroEn: number }> = ({ s, giroEn }) => {
  const N = 260;
  const ref = useRef<THREE.InstancedMesh>(null);
  const r = useMemo(() => azar(8), []);
  const semillas = useMemo(() => Array.from({ length: N }, () => [r(), r(), r(), r()]), [r]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const h = altura(s);
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = semillas[i];
      const u = i / N; // 0 = recién salido, 1 = más viejo
      const t = Math.max(0, s - u * 2.6);
      const y = Math.min(h - 8, altura(t)) - 6;
      const x = Math.pow(Math.max(0, t - giroEn), 2) * 60 + (a - 0.5) * (3 + 14 * u);
      const z = (b - 0.5) * (3 + 14 * u);
      const esc = (t <= 0.15 ? 12 + 10 * c : 3 + 9 * u + 4 * c) * (s < 0.15 ? 0.3 : 1);
      m.compose(new THREE.Vector3(x, Math.max(1, y + (d - 0.5) * 4), z), new THREE.Quaternion(), new THREE.Vector3(esc, esc * 0.8, esc));
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} castShadow={false}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color="#e9e4dc" roughness={1} emissive="#ffb36b" emissiveIntensity={0.08} />
    </instancedMesh>
  );
};

const Nubes: React.FC = () => {
  const lista = useMemo(() => {
    const r = azar(31);
    return Array.from({ length: 60 }, () => ({
      p: [(r() - 0.5) * 900, 250 + r() * 1800, -250 - r() * 600] as [number, number, number],
      s: 40 + r() * 70,
    }));
  }, []);
  return (
    <>
      {lista.map((n, i) => (
        <mesh key={i} position={n.p} scale={[n.s * 1.8, n.s * 0.6, n.s]}>
          <icosahedronGeometry args={[1, 2]} />
          <meshStandardMaterial color="#ffffff" roughness={1} emissive="#dbe4ff" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </>
  );
};

/** El cohete con su clip de vuelo (el mezclador vive dentro del lienzo, donde existe el grupo). */
const CoheteVuelo: React.FC<{ s: number; dur: number; giroEn: number }> = ({ s, dur, giroEn }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => clipVuelo(dur + 0.5, giroEn), [dur, giroEn]);
  useMezclador(ref, clips, s);
  return (
    <group ref={ref}>
      <Ariane />
    </group>
  );
};

const Despegue: React.FC<{ s: number; dur: number; giroEn: number }> = ({ s, dur, giroEn }) => {
  const h = altura(s);
  const cam: CamaraCine = { pos: [-110, h + 14, 215], mira: [Math.pow(Math.max(0, s - giroEn), 2) * 50, h + 29, 0], fov: 42 };
  return (
    <LienzoCine
      cam={mano(cam, s, 1.4 + 3 * clamp01((s - giroEn) / 0.4))}
      fondo="#4f8fd6"
      sol={{ pos: solEn(-60, 30, 300, [0, h, 0]), color: colorSol(30), intensidad: 4.2, caja: 60, centro: [0, h + 20, 0] }}
      cielo={{ arriba: "#74c0fc", abajo: "#2b8a3e", intensidad: 0.8 }}
      ambiente={0.3}
      bruma={0.0004}
      lejos={3000}
      lente={{ ...NITIDA, bloom: 0.3 }}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color="#2f6b1f" roughness={0.9} />
      </mesh>
      <mesh receiveShadow castShadow position={[0, 2.6, 0]}>
        <boxGeometry args={[22, 5.2, 18]} />
        <meshStandardMaterial color="#25292e" roughness={0.6} metalness={0.4} />
      </mesh>
      <CoheteVuelo s={s} dur={dur} giroEn={giroEn} />
      <Humo s={s} giroEn={giroEn} />
      <Nubes />
    </LienzoCine>
  );
};

/* ================= Escenas ================= */

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={104} color={C.yellow}>
      $370 millones
    </Grande>
    <Sub size={50} color={C.ink}>
      explotaron por un número
    </Sub>
  </CentroSeguro>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1205 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", textShadow: "0 2px 6px #000" }}>{children}</div>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={1} foco={EXPL} zoom={Z_GANCHO} dur={DUR.q1} s={s} mano={suave(s / 0.8)} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={380} abajo />
      <Fuente>Ariane 5 · vuelo 501 · Kourou, 1996</Fuente>
      <Sfx src="boom.wav" at={0} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const salto = DUR.q2 - 0.9;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.18, 0.1, 3.3], mira: [0, -0.16, 0], fov: 32 }],
        [DUR.q2, { pos: [0.05, 0.0, 2.7], mira: [0, -0.18, 0], fov: 32 }],
      ],
      s,
    ),
    s,
    0.5,
  );
  const cero = s >= salto;
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#1a0d10"
        sol={{ pos: [-1.2, 1.6, 2.2], color: colorSol(28), intensidad: 3.6, caja: 1.2 }}
        cielo={{ arriba: "#a5d8ff", abajo: "#5c1a1a", intensidad: 0.5 }}
        ambiente={0.25}
        lente={NITIDA}
      >
        <Odometro s={s} salto={salto} dur={DUR.q2} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={54}>
          🚗 como un cuentakilómetros viejo
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <CentroSeguro top={1160}>
        <Pop en={cero ? salto : 99}>
          <Etiqueta fondo={ROJO} size={50}>
            <span style={{ color: "#ffffff" }}>99,999 → 00,000</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      {[0.6, 1.6, 2.6].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.2} />
      ))}
      <Sfx src="whoosh.wav" at={Math.round(salto * 30)} volume={0.25} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const en = 0.9;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.08, 0.95, 2.95], mira: [-0.04, 0.02, 0], fov: 34 }],
        [DUR.q3, { pos: [-0.02, 0.88, 2.7], mira: [-0.06, 0.02, 0], fov: 34 }],
      ],
      s,
    ),
    s,
    0.5 + 2 * Math.max(0, 1 - Math.abs(s - (en + 1.15)) / 0.3),
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#0d1630"
        sol={{ pos: [0.9, 2.2, 1.6], color: colorSol(30), intensidad: 4, caja: 1.2 }}
        cielo={{ arriba: "#74c0fc", abajo: "#1c3d7a", intensidad: 0.5 }}
        ambiente={0.28}
        lente={NITIDA}
      >
        <Caja s={s} en={en} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={ORO} size={62}>
          desbordamiento
        </Etiqueta>
        <div style={{ height: 14 }} />
        <Pop en={1.4}>
          <Sub size={46} color={C.ink}>
            el número no cabe en su caja
          </Sub>
        </Pop>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="pop.wav" at={Math.round((en + 0.3) * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round((en + 1.15) * 30)} volume={0.22} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={2} foco={[560, 700]} zoom={[1.0, 1.07]} dur={DUR.q4} s={s} />
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={52}>
          🚀 Ariane 5 · 4 de junio de 1996
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={360} abajo />
      <CentroSeguro top={1090}>
        <Pop en={0.85}>
          <Etiqueta fondo={ORO} size={44}>
            usó el programa del Ariane 4
          </Etiqueta>
        </Pop>
        <div style={{ height: 10 }} />
        <Pop en={1.8}>
          <Etiqueta fondo="#ffffff" size={40}>
            un cohete más lento
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(0.85 * 30)} volume={0.25} />
    </>
  );
};

/** Panel de 16 bits: el dato de velocidad sube hasta 32,767 (tope de un entero de 16 bits con signo) y se pasa. */
const Bits: React.FC<{ v: number }> = ({ v }) => {
  const pasa = v > 32767;
  const n = Math.min(32767, Math.floor(v));
  const bits = Array.from({ length: 16 }, (_, i) => (pasa ? 1 : (n >> (15 - i)) & 1));
  return (
    <div
      style={{
        background: "rgba(8,12,24,0.82)",
        border: `4px solid ${pasa ? ROJO : "#ffffff"}`,
        borderRadius: 22,
        padding: "18px 26px",
        fontFamily: MONO,
        color: "#ffffff",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 30, color: "#ced4da", fontFamily: "Poppins", fontWeight: 700 }}>dato de velocidad · caja de 16 bits</div>
      <div style={{ fontSize: 92, fontWeight: 700, color: pasa ? "#ff8787" : C.yellow, lineHeight: 1.15 }}>
        {Math.floor(v).toLocaleString("en-US")}
      </div>
      <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 6 }}>
        {bits.map((b, i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 40,
              borderRadius: 6,
              background: pasa ? ROJO : b ? C.yellow : "#2b3245",
              color: "#0b1020",
              fontSize: 26,
              fontWeight: 700,
              lineHeight: "40px",
            }}
          >
            {pasa ? "!" : b}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 30, marginTop: 10, color: pasa ? "#ff8787" : "#adb5bd", fontFamily: "Poppins", fontWeight: 800 }}>
        {pasa ? "✖ no cabe: tope 32,767" : "tope: 32,767"}
      </div>
    </div>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const giroEn = DUR.q5 - 1.95;
  const corte = DUR.q5 - 0.75;
  const tope = 2.2;
  const v = s < tope ? 32767 * Math.pow(s / tope, 1.15) : 32767 + (s - tope) * 9000;
  const flash = Math.max(0, 1 - Math.abs(s - corte) / 0.18);
  const reloj = Math.min(39, Math.floor((s / corte) * 39));
  return (
    <>
      {s < corte ? (
        <Despegue s={s} dur={DUR.q5} giroEn={giroEn} />
      ) : (
        <Plano n={1} foco={EXPL} zoom={[1.32, 1.3]} dur={1} s={s - corte} mano={2} />
      )}
      <Velo alto={380} />
      <CentroSeguro top={300}>
        <div style={{ opacity: s < corte ? 1 : 0 }}>
          <Bits v={v} />
        </div>
        <div style={{ height: 16 }} />
        <Etiqueta fondo={s >= corte ? ROJO : "#ffffff"} size={44}>
          <span style={{ color: s >= corte ? "#ffffff" : "#0b1630" }}>T+ 00:{String(reloj).padStart(2, "0")}</span>
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Fuente>Fuente: Informe Ariane 501, ESA/CNES (1996)</Fuente>
      <div style={{ position: "absolute", inset: 0, background: "#fff4e0", opacity: flash * 0.9 }} />
      <Sfx src="boom.wav" at={0} volume={0.18} />
      <Sfx src="tick.wav" at={Math.round(tope * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(corte * 30)} volume={0.42} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const k = suave(s / fin);
  const vuelta = suave((s - (fin - 1.0)) / 0.6);
  // del acercamiento del corte a la toma exacta del gancho (cuadro 0): así empata el bucle
  const z0 = 1.3 + (Z_GANCHO[0] - 1.3) * k;
  return (
    <>
      <Plano n={1} foco={EXPL} zoom={[z0, z0]} dur={1} s={0} mano={0} />
      <Velo alto={560} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo={ROJO} size={54}>
            <span style={{ color: "#ffffff" }}>💥 39 segundos de vuelo</span>
          </Etiqueta>
        </CentroSeguro>
      </div>
      <Velo alto={380} abajo />
      <div style={{ opacity: vuelta }}>
        <Fuente>Ariane 5 · vuelo 501 · Kourou, 1996</Fuente>
      </div>
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 370 millones (Blender)", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía cuentakilómetros (Three.js Animation)", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto desbordamiento (Three.js Animation)", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Ariane 5 en Kourou (Blender)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo 32,767 y despegue (Three.js)", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_ERR8 = linea(S, ESCENAS).total;

export const CoheteCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-tension.wav" />;

export { Odometro, Caja as CajaDigitos, NITIDA };
