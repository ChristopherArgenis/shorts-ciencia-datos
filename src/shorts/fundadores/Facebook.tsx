import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro, ZONA, ZONA_ANCHO } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, conPose, D, geoPieza, mezclaPose, type Aspecto, type DatosPieza, type Pose } from "../../kit/three/Humanoide";
import { CRUZADO, DE_PIE, SENALA_FRENTE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { Caja, mirarA, useTex } from "../../kit/three/Utileria";
import { azar, texBrillo } from "../../kit/three/Espacio";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { Fuente } from "./Google";
import fbJson from "../../kit/three/piezas/facebook.json";
import duraciones from "../../voz-duraciones.json";

// Fundadores #2: "Le ofrecieron mil millones por Facebook a los veintidós años, y dijo que no."
// Datos: en 2006 Yahoo ofreció cerca de 1,000 millones de dólares por Facebook; Zuckerberg (nacido en mayo de 1984)
// la rechazó aunque casi todo su equipo y su consejo querían vender (TechCrunch, 2013; CNBC, 2017).
// Facebook tiene más de 3,000 millones de usuarios activos al mes (Meta, 2024).
// Concepto: efecto de red. Con n teléfonos hay n(n-1)/2 conexiones posibles: el valor crece más rápido que los usuarios.
// Personas reales sin rostro (maniquíes); sin logotipos: las marcas van como texto.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.03× cortada en 7 frases (scripts/voz-elevenlabs.json).

const S = "fund2" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const FB = fbJson as Record<string, DatosPieza>;
const ROJO = "#e03131";
const r = (d: number) => (d * Math.PI) / 180;

/* ---------------- personas ---------------- */

const JOVEN: Aspecto = {
  piel: "#d9a066",
  torso: "#495057",
  brazos: "#495057",
  pantalon: "#1c3d7a",
  zapatos: "#f8f9fa",
  cabello: "#5c3d1e",
  peinado: "corto",
};

const traje = (torso: string, cabello: string, peinado: Aspecto["peinado"], piel: string, lentes = false): Aspecto => ({
  piel,
  torso,
  brazos: torso,
  cuello: "#ffffff",
  pantalon: torso,
  zapatos: "#111",
  cabello,
  peinado,
  lentes,
});

const CONSEJO: Aspecto[] = [
  traje("#212529", "#495057", "corto", "#c8957a", true),
  traje("#5c3d1e", "#14110f", "melena", "#8d5524"),
  traje("#1c3d7a", "#adb5bd", "corto", "#e0ac69"),
  traje("#862e9c", "#14110f", "chongo", "#c68642", true),
];

/** Rechaza: brazo derecho extendido hacia el cheque, mano abierta, y la cabeza volteada hacia el otro lado. */
const rechaza = (k: number): Pose =>
  conPose(DE_PIE, {
    cabeza: D(4, 20 + 18 * k, 0),
    columna: D(0, 6 * k, 0),
    hombroD: D(-30 - 10 * k, 0, -62 - 14 * k),
    codoD: r(-30 + 22 * k),
    munecaD: D(0, 0, 0),
    agarreD: 0,
    hombroI: D(2, 0, 7),
    codoI: r(-12),
  });

/* ---------------- el cheque gigante en su caballete ---------------- */

const useChequeTex = () =>
  useTex(1300, 600, (g) => {
    g.fillStyle = "#e6fcf5";
    g.fillRect(0, 0, 1300, 600);
    g.strokeStyle = "#96f2d7";
    g.lineWidth = 3;
    for (let i = -600; i < 1300; i += 26) {
      g.beginPath();
      g.moveTo(i, 600);
      g.lineTo(i + 600, 0);
      g.stroke();
    }
    g.strokeStyle = "#087f5b";
    g.lineWidth = 14;
    g.strokeRect(14, 14, 1272, 572);
    g.fillStyle = "#14110f";
    g.font = "900 64px sans-serif";
    g.textAlign = "left";
    g.fillText("YAHOO", 60, 110);
    g.font = "bold 34px sans-serif";
    g.textAlign = "right";
    g.fillText("Fecha: 2006", 1240, 100);
    g.textAlign = "left";
    g.font = "bold 40px sans-serif";
    g.fillText("Páguese a:  FACEBOOK", 60, 230);
    g.fillStyle = "#ffffff";
    g.fillRect(60, 280, 1180, 150);
    g.strokeStyle = "#14110f";
    g.lineWidth = 6;
    g.strokeRect(60, 280, 1180, 150);
    g.fillStyle = "#087f5b";
    g.font = "900 118px monospace";
    g.textAlign = "center";
    g.fillText("$1,000,000,000", 650, 397);
    g.fillStyle = "#14110f";
    g.font = "italic bold 36px sans-serif";
    g.textAlign = "left";
    g.fillText("Mil millones de dólares", 60, 500);
    g.strokeStyle = "#14110f";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(820, 530);
    g.lineTo(1240, 530);
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(860, 515);
    g.bezierCurveTo(900, 430, 930, 560, 970, 480);
    g.bezierCurveTo(1000, 440, 1030, 540, 1080, 490);
    g.bezierCurveTo(1110, 470, 1150, 500, 1200, 485);
    g.stroke();
  });

/** Caballete de Sculta con el cheque recargado en sus patas. `tiembla` mece el conjunto (radianes). */
const Cheque: React.FC<{ tiembla?: number }> = ({ tiembla = 0 }) => {
  const tex = useChequeTex();
  const inclina = Math.atan2(0.25, 1.75);
  return (
    <group rotation={[tiembla, 0, 0]}>
      <mesh castShadow receiveShadow geometry={geoPieza(FB.caballete)}>
        <meshStandardMaterial color="#8f5a2b" roughness={0.7} />
      </mesh>
      <mesh castShadow receiveShadow geometry={geoPieza(FB.bandeja)}>
        <meshStandardMaterial color="#8f5a2b" roughness={0.7} />
      </mesh>
      <group position={[0, 0.64 + 0.33 * Math.cos(inclina), 0.05 - 0.33 * Math.sin(inclina)]} rotation={[-inclina, 0, 0]}>
        <Caja a={[1.4, 0.66, 0.03]} c="#087f5b" />
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[1.38, 0.64]} />
          <meshStandardMaterial map={tex} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

/* ---------------- el teléfono de disco (Sculta) con su cordón ---------------- */

/** Cordón en espiral a lo largo de una curva. */
const useEspiral = (puntos: THREE.Vector3[], vueltas: number, radio: number, grosor: number) =>
  useMemo(() => {
    const base = new THREE.CatmullRomCurve3(puntos);
    const n = vueltas * 10;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = base.getPoint(t);
      const tan = base.getTangent(t);
      const a = new THREE.Vector3(0, 1, 0).cross(tan).normalize();
      if (a.lengthSq() < 1e-6) a.set(1, 0, 0);
      const b = tan.clone().cross(a).normalize();
      const ang = t * vueltas * Math.PI * 2;
      pts.push(p.add(a.multiplyScalar(Math.cos(ang) * radio)).add(b.multiplyScalar(Math.sin(ang) * radio)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, grosor, 6, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

const Telefono: React.FC<{ color?: string }> = ({ color = ROJO }) => {
  const cordon = useEspiral(
    [
      new THREE.Vector3(-0.17, 0.17, -0.04),
      new THREE.Vector3(-0.24, 0.08, 0.02),
      new THREE.Vector3(-0.22, 0.03, 0.12),
      new THREE.Vector3(-0.15, 0.05, 0.08),
    ],
    9,
    0.012,
    0.005,
  );
  return (
    <group>
      <mesh castShadow receiveShadow geometry={geoPieza(FB.base)}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh castShadow geometry={geoPieza(FB.disco)}>
        <meshStandardMaterial color="#fff3bf" roughness={0.4} />
      </mesh>
      <mesh castShadow geometry={geoPieza(FB.horquilla)}>
        <meshStandardMaterial color="#14110f" roughness={0.5} />
      </mesh>
      <mesh castShadow geometry={geoPieza(FB.auricular)}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh castShadow geometry={cordon}>
        <meshStandardMaterial color="#14110f" roughness={0.6} />
      </mesh>
    </group>
  );
};

/* ---------------- la red de teléfonos ---------------- */

const ESCALA_TEL = 2;
const ESCALA_RED = 1.6;
const RX_RED = 0.9;
const RZ_RED = 1.3;
const N_RED = 6;
const COLORES_TEL = [ROJO, "#1971c2", "#f08c00", "#2f9e44", "#862e9c", "#e8590c"];
/** Posición del teléfono i: el primero queda al frente (más cerca de la cámara). */
const posTel = (i: number): [number, number, number] => {
  const a = Math.PI / 2 + (i * Math.PI * 2) / N_RED;
  return [Math.cos(a) * RX_RED, 0, -RZ_RED + Math.sin(a) * RZ_RED];
};

/** Cable entre dos teléfonos, dibujado hasta la fracción `u`, que brilla con `brillo`. */
const Cable: React.FC<{ a: number; b: number; u: number; brillo: number }> = ({ a, b, u, brillo }) => {
  const geo = useMemo(() => {
    if (u <= 0.01) return null;
    const pa = new THREE.Vector3(...posTel(a)).add(new THREE.Vector3(0, 0.08, -0.12));
    const pb = new THREE.Vector3(...posTel(b)).add(new THREE.Vector3(0, 0.08, -0.12));
    const m = pa.clone().lerp(pb, 0.5);
    m.y += 0.35 + pa.distanceTo(pb) * 0.08;
    const curva = new THREE.QuadraticBezierCurve3(pa, m, pb);
    const pts = curva.getPoints(40).slice(0, Math.max(2, Math.round(41 * u)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 8, false);
  }, [a, b, u]);
  if (!geo) return null;
  return (
    <mesh castShadow geometry={geo}>
      <meshStandardMaterial color="#ffd43b" emissive="#ffd43b" emissiveIntensity={brillo} roughness={0.4} />
    </mesh>
  );
};

/** Teléfonos sobre el piso; `aparece[i]` (0..1) hace crecer cada uno y `tCable` (s) dibuja los cables. */
const Red: React.FC<{ aparece: number[]; cables: { a: number; b: number; u: number }[]; brillo: number }> = ({
  aparece,
  cables,
  brillo,
}) => (
  <>
    {aparece.map((k, i) =>
      k > 0 ? (
        <group key={i} position={posTel(i)} scale={ESCALA_RED * (k < 1 ? 0.3 + 0.7 * k + 0.12 * Math.sin(k * Math.PI) : 1)}>
          <Telefono color={COLORES_TEL[i]} />
        </group>
      ) : null,
    )}
    {cables.map((c) => (
      <Cable key={`${c.a}-${c.b}`} a={c.a} b={c.b} u={c.u} brillo={brillo} />
    ))}
  </>
);

/** Estado de la red en el tiempo `s` de la analogía: teléfonos que llegan y cables que se tienden. */
const T_LLEGA = [-10, 0.25, 0.8, 1.35, 1.9, 2.4];
const estadoRed = (s: number) => {
  const aparece = T_LLEGA.map((t0) => suave((s - t0) / 0.3));
  const cables: { a: number; b: number; u: number }[] = [];
  for (let b = 1; b < N_RED; b++)
    for (let a = 0; a < b; a++) cables.push({ a, b, u: suave((s - T_LLEGA[b] - 0.15 - a * 0.06) / 0.35) });
  const n = aparece.filter((k) => k >= 0.5).length;
  return { aparece, cables, n, conexiones: (n * (n - 1)) / 2 };
};

const Piso: React.FC<{ color: string }> = ({ color }) => (
  <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
    <planeGeometry args={[16, 16]} />
    <meshStandardMaterial color={color} roughness={0.85} />
  </mesh>
);

/* ---------------- 1 · Gancho: el cheque y el "no" ---------------- */

const CAM_INICIO: Camara = { pos: [0.3, 1.3, 5.6], mira: [0.3, 0.88, 0], fov: 46 };
const POS_JOVEN: [number, number, number] = [0.75, 0, 0.5];
const T_NO = 3.85;

const SetGancho: React.FC<{ cam: Camara; empuja: number; tiembla: number }> = ({ cam, empuja, tiembla }) => (
  <Lienzo cam={cam} fondo="#1864ab" ambiente={0.3} luz={{ pos: [3, 6, 5], intensidad: 4 }} contorno={0.004}>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#c2410c" roughness={0.8} />
    </mesh>
    <mesh receiveShadow position={[0, 3, -2.5]}>
      <planeGeometry args={[14, 6]} />
      <meshStandardMaterial color="#1864ab" roughness={0.9} />
    </mesh>
    <group position={[-0.25, 0, -0.3]}>
      <Cheque tiembla={tiembla} />
    </group>
    <group position={POS_JOVEN} rotation={[0, mirarA([POS_JOVEN[0], POS_JOVEN[2]], [-0.25, 3.5]), 0]}>
      <Humanoide pose={rechaza(empuja)} aspecto={JOVEN} />
    </group>
  </Lienzo>
);

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={100} color="#69db7c">
      $1,000,000,000
    </Grande>
    <Sub size={54} color={C.ink}>
      por Facebook, a los 22 años
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const empuja = suave((s - (T_NO - 0.25)) / 0.25);
  const tiembla = 0.05 * Math.sin((s - T_NO) * 14) * Math.exp(-(s - T_NO) * 3) * (s > T_NO ? 1 : 0);
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.3, 1.3, 5.1], mira: [0.3, 0.9, 0], fov: 46 }]], s);
  return (
    <>
      <SetGancho cam={cam} empuja={empuja} tiembla={tiembla} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={330} abajo />
      <CentroSeguro top={1140}>
        <Pop en={T_NO}>
          <Etiqueta fondo="#ff8787" size={60}>
            ✋ y dijo que no
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(T_NO * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía (1/2): un teléfono solo no sirve ---------------- */

/** Clavija del cable suelto, tirada en el piso. */
const Clavija: React.FC = () => (
  <group>
    <Caja a={[0.07, 0.05, 0.11]} c="#f8f9fa" />
    {[-0.015, 0.015].map((x) => (
      <Caja key={x} a={[0.008, 0.008, 0.05]} p={[x, 0, -0.075]} c="#adb5bd" m={0.8} />
    ))}
  </group>
);

const useCableSuelto = () =>
  useMemo(() => {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.1, 0.08, -0.25),
      new THREE.Vector3(0.35, 0.03, -0.55),
      new THREE.Vector3(0.85, 0.03, -0.45),
      new THREE.Vector3(1.05, 0.03, -0.05),
    ]);
    return new THREE.TubeGeometry(curva, 60, 0.022, 8, false);
  }, []);

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cable = useCableSuelto();
  const cam = camaraEn(
    [
      [0, { pos: [0.55, 3.1, 4.6], mira: [0.55, 0.15, -0.25], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [0.55, 2.9, 4.2], mira: [0.55, 0.15, -0.25], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b3d5c" ambiente={0.3} luz={{ pos: [2, 6, 3], intensidad: 4 }} contorno={0.004}>
        <Piso color="#0b7285" />
        <group scale={ESCALA_TEL}>
          <Telefono />
        </group>
        <mesh castShadow geometry={cable}>
          <meshStandardMaterial color="#14110f" roughness={0.6} />
        </mesh>
        <group position={[1.06, 0.025, 0.02]} rotation={[0, Math.PI * 0.92, 0]}>
          <Clavija />
        </group>
      </Lienzo>
      <Velo alto={540} />
      <CentroSeguro top={320} gap={12}>
        <Etiqueta fondo="#ffffff" size={56}>
          📞 un teléfono…
        </Etiqueta>
        <Pop en={1.55}>
          <Etiqueta fondo="#ff8787" size={56}>
            uno solo no sirve
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={Math.round(1.55 * 30)} volume={0.25} />
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): cada amigo conectado vale más ---------------- */

const CAM_RED: Camara = { pos: [0.2, 7.6, 3.0], mira: [0.2, 0.1, -0.95], fov: 46 };

const Contador: React.FC<{ n: number; conexiones: number; top: number }> = ({ n, conexiones, top }) => (
  <div
    style={{
      position: "absolute",
      left: ZONA.izq,
      width: ZONA_ANCHO,
      top,
      display: "flex",
      justifyContent: "center",
      gap: 22,
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: 50,
    }}
  >
    <span style={{ background: "#ffffff", color: "#0b1630", borderRadius: 16, padding: "4px 18px", border: "4px solid #14110f" }}>
      📞 {n}
    </span>
    <span style={{ background: "#ffd43b", color: "#0b1630", borderRadius: 16, padding: "4px 18px", border: "4px solid #14110f" }}>
      🔗 {conexiones} {conexiones === 1 ? "conexión" : "conexiones"}
    </span>
  </div>
);

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const red = estadoRed(s);
  const cam = camaraEn(
    [
      [0, { pos: [0.55, 2.9, 4.2], mira: [0.55, 0.15, -0.25], fov: 46 }],
      [1.1, CAM_RED],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b3d5c" ambiente={0.3} luz={{ pos: [2, 7, 3], intensidad: 4 }} contorno={0.004}>
        <Piso color="#0b7285" />
        <Red aparece={red.aparece} cables={red.cables} brillo={0.15 + red.conexiones * 0.05} />
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#94d82d" size={54}>
          👥 cada amigo suma
        </Etiqueta>
      </CentroSeguro>
      <Contador n={red.n} conexiones={red.conexiones} top={430} />
      <Velo alto={330} abajo />
      {T_LLEGA.slice(1).map((t0) => (
        <Sfx key={t0} src="pop.wav" at={Math.round((t0 + 0.15) * 30)} volume={0.2} />
      ))}
    </>
  );
};

/* ---------------- 3 · Concepto: efecto de red (gráfica 2D) ---------------- */

const N_MAX = 10;
const T_GRAFICA = 0.9;

const Grafica: React.FC<{ k: number }> = ({ k }) => {
  const W = 760;
  const H = 520;
  const pad = { l: 70, r: 30, t: 30, b: 70 };
  const x = (n: number) => pad.l + ((n - 1) / (N_MAX - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / 45) * (H - pad.t - pad.b);
  const hasta = 1 + k * (N_MAX - 1);
  const serie = (f: (n: number) => number) => {
    const pts: string[] = [];
    for (let n = 1; n <= hasta + 1e-6; n += 0.25) pts.push(`${x(n)},${y(f(n))}`);
    pts.push(`${x(hasta)},${y(f(hasta))}`);
    return pts.join(" ");
  };
  const usuarios = (n: number) => n;
  const conex = (n: number) => (n * (n - 1)) / 2;
  return (
    <svg width={W} height={H} style={{ display: "block" }}>
      <rect x={0} y={0} width={W} height={H} rx={24} fill="#fffdf5" stroke="#14110f" strokeWidth={6} />
      {[0, 15, 30, 45].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#dee2e6" strokeWidth={2} />
          <text x={pad.l - 14} y={y(v) + 9} textAnchor="end" fontFamily={MONO} fontSize={26} fill="#495057">
            {v}
          </text>
        </g>
      ))}
      {[1, 4, 7, 10].map((n) => (
        <text key={n} x={x(n)} y={H - pad.b + 36} textAnchor="middle" fontFamily={MONO} fontSize={26} fill="#495057">
          {n}
        </text>
      ))}
      <text x={(W + pad.l) / 2} y={H - 12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#14110f">
        usuarios
      </text>
      <polyline points={serie(usuarios)} fill="none" stroke="#1971c2" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={serie(conex)} fill="none" stroke="#e8590c" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(hasta)} cy={y(conex(hasta))} r={13} fill="#e8590c" stroke="#14110f" strokeWidth={4} />
      <circle cx={x(hasta)} cy={y(usuarios(hasta))} r={11} fill="#1971c2" stroke="#14110f" strokeWidth={4} />
      <text opacity={clamp01((k - 0.3) / 0.1)} x={x(hasta) - 18} y={y(conex(hasta)) + 8} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#e8590c">
        {Math.round(conex(hasta))} conexiones
      </text>
      <text opacity={clamp01((k - 0.3) / 0.1)} x={x(hasta) - 18} y={y(usuarios(hasta)) - 18} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#1971c2">
        {Math.round(hasta)} usuarios
      </text>
    </svg>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const red = estadoRed(10);
  const k = suave((s - T_GRAFICA) / 2.6);
  const cam = camaraEn(
    [
      [0, CAM_RED],
      [DUR.q4 + 0.1, { pos: [0.2, 8.2, 3.4], mira: [0.2, 0.1, -0.95], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b3d5c" ambiente={0.3} luz={{ pos: [2, 7, 3], intensidad: 4 }} contorno={0.004}>
        <Piso color="#0b7285" />
        <Red aparece={red.aparece} cables={red.cables} brillo={0.9 + 0.4 * Math.sin(s * 6)} />
      </Lienzo>
      <div style={{ position: "absolute", inset: 0, background: "#0b163088" }} />
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Pop en={0.7}>
          <Etiqueta fondo="#ffd43b" size={64}>
            🕸️ efecto de red
          </Etiqueta>
        </Pop>
        <Sub size={44} color={C.ink}>
          crece más rápido que los usuarios
        </Sub>
      </CentroSeguro>
      <div style={{ position: "absolute", left: ZONA.izq + (ZONA_ANCHO - 760) / 2, top: 590, opacity: suave((s - 0.5) / 0.3) }}>
        <Grafica k={k} />
        <div style={{ fontFamily: MONO, fontSize: 24, color: C.ink, textAlign: "center", marginTop: 12 }}>
          Ejemplo simplificado: conexiones posibles = n(n−1)/2
        </div>
      </div>
      <Sfx src="pop.wav" at={Math.round(0.7 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real (1/2): 2006, casi todos querían vender ---------------- */

const T_YAHOO = 2.1;
const T_TODOS = 2.9;
const POS_CHEQUE_SALA: [number, number, number] = [0, 0, -2.45];
const SILLAS: [number, number][] = [
  [-0.78, -1.25],
  [0.78, -1.25],
  [-0.78, -0.2],
  [0.78, -0.2],
];
const POS_JOVEN_SALA: [number, number] = [0.35, 1.05];

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const gira = suave((s - (T_TODOS - 0.2)) / 0.4);
  const cam = camaraEn(
    [
      [0, { pos: [0.22, 4.4, 5.3], mira: [0.22, 1.0, -1.0], fov: 46 }],
      [DUR.q5 + 0.1, { pos: [0.22, 4.2, 4.9], mira: [0.22, 1.0, -1.0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#2b3f8f" ambiente={0.3} luz={{ pos: [2, 6, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial color="#5f3dc4" roughness={0.85} />
        </mesh>
        <mesh receiveShadow position={[0, 3, -3.4]}>
          <planeGeometry args={[14, 6]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.9} />
        </mesh>
        {/* mesa de juntas a lo largo de la pantalla */}
        <Caja a={[1.1, 0.07, 2.6]} p={[0, 0.74, -0.7]} c="#8f5a2b" />
        {[
          [-0.45, -1.85],
          [0.45, -1.85],
          [-0.45, 0.45],
          [0.45, 0.45],
        ].map(([x, z]) => (
          <Caja key={`${x}${z}`} a={[0.08, 0.72, 0.08]} p={[x, 0.36, z]} c="#5c3d1e" />
        ))}
        <group position={POS_CHEQUE_SALA}>
          <Cheque />
        </group>
        {SILLAS.map(([x, z], i) => {
          const haciaMesa = x < 0 ? Math.PI / 2 : -Math.PI / 2;
          const haciaCheque = mirarA([x, z], [POS_CHEQUE_SALA[0], POS_CHEQUE_SALA[2]]);
          const rot = haciaMesa + (haciaCheque - haciaMesa) * gira;
          const pose = conPose(mezclaPose(DE_PIE, SENALA_FRENTE, gira), { columna: D(-8 * gira, 0, 0) });
          return (
            <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
              <Humanoide pose={pose} aspecto={CONSEJO[i]} />
            </group>
          );
        })}
        <group position={[POS_JOVEN_SALA[0], 0, POS_JOVEN_SALA[1]]} rotation={[0, mirarA(POS_JOVEN_SALA, [0, -0.6]), 0]}>
          <Humanoide pose={CRUZADO} aspecto={JOVEN} />
        </group>
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={8}>
        <Grande size={96} color={C.ink}>
          {s >= T_YAHOO ? "2006 · Yahoo" : "2006"}
        </Grande>
        {s >= T_TODOS ? (
          <Pop en={T_TODOS}>
            <Etiqueta fondo="#ffd43b" size={52}>
              👉 casi todos: ¡vende!
            </Etiqueta>
          </Pop>
        ) : null}
      </CentroSeguro>
      <Fuente texto="TechCrunch, 2013 · CNBC, 2017" top={1200} />
      <Sfx src="whoosh.wav" at={Math.round((T_TODOS - 0.2) * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real (2/2): más de 3,000 millones al mes ---------------- */

const N_LUCES = 1400;

const usePuntosPlaneta = () =>
  useMemo(() => {
    const rnd = azar(7);
    const pos = new Float32Array(N_LUCES * 3);
    for (let i = 0; i < N_LUCES; i++) {
      const u = rnd() * 2 - 1;
      const a = rnd() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      pos.set([q * Math.cos(a) * 1.02, u * 1.02, q * Math.sin(a) * 1.02], i * 3);
    }
    return pos;
  }, []);

const Planeta: React.FC<{ k: number; giro: number }> = ({ k, giro }) => {
  const pos = usePuntosPlaneta();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [pos]);
  geo.setDrawRange(0, Math.round(N_LUCES * k));
  const tex = texBrillo("#ffe066");
  return (
    <group rotation={[0.35, giro, 0]} scale={0.8}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 64, 48]} />
        <meshStandardMaterial color="#1c7ed6" roughness={0.6} />
      </mesh>
      {/* continentes simples */}
      {[
        [0.3, 0.4, 0.86, 0.32],
        [-0.55, -0.2, 0.8, 0.38],
        [0.7, -0.45, 0.55, 0.28],
        [-0.2, 0.75, 0.62, 0.25],
        [-0.4, 0.3, -0.85, 0.4],
        [0.5, -0.1, -0.8, 0.3],
      ].map(([x, y, z, rr], i) => (
        <mesh
          key={i}
          position={new THREE.Vector3(x, y, z).normalize().multiplyScalar(0.985)}
          quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).normalize())}
          scale={[rr, rr, 0.06]}
        >
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#2f9e44" roughness={0.8} />
        </mesh>
      ))}
      <points geometry={geo} userData={{ outlineParameters: { visible: false } }}>
        <pointsMaterial
          map={tex}
          size={0.07}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          userData={{ outlineParameters: { visible: false } }}
        />
      </points>
    </group>
  );
};

const Hoy = () => {
  const s = useCurrentFrame() / 30;
  const k = suave((s - 0.2) / 2.1);
  const valor = 3e9 * k;
  const cam = camaraEn(
    [
      [0, { pos: [0.16, 0.2, 5.6], mira: [0.16, -0.12, 0], fov: 46 }],
      [DUR.q6 + 0.1, { pos: [0.16, 0.2, 5.0], mira: [0.16, -0.12, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b1630" ambiente={0.3} luz={{ pos: [4, 3, 5], intensidad: 4 }} contorno={0.004}>
        <Planeta k={0.05 + 0.95 * k} giro={s * 0.25} />
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Grande size={86} color="#ffe066">
          {k >= 1 ? "3,000,000,000+" : Math.round(valor / 1e6).toLocaleString("en-US") + ",000,000"}
        </Grande>
        <Sub size={50} color={C.ink}>
          usuarios de Facebook al mes
        </Sub>
      </CentroSeguro>
      <Fuente texto="Meta, informe de resultados 2024" top={1200} />
      <Sfx src="ding.wav" at={Math.round(2.3 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 0.2;
  const cam = camaraEn([[0, { pos: [0.3, 1.3, 5.1], mira: [0.3, 0.9, 0], fov: 46 }], [fin, CAM_INICIO]], s);
  const fuera = suave((s - (fin - 0.5)) / 0.45);
  return (
    <>
      <SetGancho cam={cam} empuja={0} tiembla={0} />
      <Velo alto={560} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#ffd43b" size={60}>
            💡 y todo porque…
          </Etiqueta>
        </CentroSeguro>
      </div>
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={0} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho cheque 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía teléfono 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía red 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto efecto de red", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Yahoo 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "4 Ejemplo hoy 3D", voz: "q6", Comp: Hoy, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 12 },
];

export const TOTAL_FUND2 = linea(S, ESCENAS).total;

export const FacebookCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#69db7c" />;

export { SetGancho as SetFacebook, CAM_INICIO as CAM_FACEBOOK };
