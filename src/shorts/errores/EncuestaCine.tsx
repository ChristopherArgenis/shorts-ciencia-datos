import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, solEn, colorSol, type CamaraCine, type Lente } from "../../kit/three/Cine";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import {
  Pueblo,
  selRico,
  selAzar,
  Olla,
  TelefonoCandelero,
  Libro,
  portada,
  Barra,
  TituloGancho,
  RICO,
  COLS,
  SEP,
  MESA_Y,
  DUR,
  AZUL,
  ROJO,
  ORO,
  VERDE,
  clamp01,
  suave,
  type Persona,
} from "./Encuesta";

// Errores con datos #5 · versión 2 "de cine" (mismo guion, misma voz C de VoxCPM2 y mismos tiempos que la v1 en
// Encuesta.tsx). Hecha con la skill «threejs-cinematic-scenes» de Michael Heina (MIT): lente de cine (src/kit/three/Cine.tsx),
// sol de hora dorada con su color según la altura, bruma, cámara en mano, foco que cambia de plano ("rack focus"),
// vapor en la olla, persianas y polvo en la luz del escritorio de 1936. Sin contorno de tinta: el look es de película.
// Coherencia: igual que la v1 (colores = voto; boleta sobre la cabeza de los encuestados; la cuchara solo toca la crema;
// el teléfono tiene su cable). Las sombras largas caen hacia la cámara porque el sol está detrás de la multitud.

const CAM_PAIS: CamaraCine = { pos: [0, 20, 9], mira: [0, 0, 0.4], fov: 40 };
const CAM_BARRIO: CamaraCine = { pos: [0, 12, 6.2], mira: [0, 0, 0.5], fov: 40 };
const CAM_LEJOS: CamaraCine = { pos: [0, 25, 13], mira: [0, 0, 0.2], fov: 44 };

/* ================= La plaza al atardecer ================= */

/** Adoquín cálido (piedra ocre y terracota) para la plaza. */
const usePiedra = () => {
  const t = useTex(256, 256, (g) => {
    g.fillStyle = "#5a4632";
    g.fillRect(0, 0, 256, 256);
    const r = azar(77);
    const tonos = ["#a0764e", "#8f6844", "#b0845a", "#9a6b3f", "#86603e"];
    for (let y = 0; y < 256; y += 32)
      for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) {
        g.fillStyle = tonos[Math.floor(r() * tonos.length)];
        g.beginPath();
        g.roundRect(x + 3, y + 3, 58, 26, 8);
        g.fill();
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 20);
  return t;
};

/** Poste de latón con cordón de terciopelo (como en la entrada de un lugar exclusivo). */
const Poste: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh castShadow receiveShadow position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.12, 0.14, 0.04, 20]} />
      <meshStandardMaterial color="#c9a227" metalness={0.85} roughness={0.32} />
    </mesh>
    <mesh castShadow position={[0, 0.48, 0]}>
      <cylinderGeometry args={[0.03, 0.035, 0.9, 12]} />
      <meshStandardMaterial color="#c9a227" metalness={0.85} roughness={0.3} />
    </mesh>
    <mesh castShadow position={[0, 0.95, 0]}>
      <sphereGeometry args={[0.055, 16, 12]} />
      <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} />
    </mesh>
  </group>
);

const Cordon: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const geo = useMemo(() => {
    const curva = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(a[0], 0.9, a[1]),
      new THREE.Vector3((a[0] + b[0]) / 2, 0.62, (a[1] + b[1]) / 2),
      new THREE.Vector3(b[0], 0.9, b[1]),
    );
    return new THREE.TubeGeometry(curva, 20, 0.022, 8, false);
  }, [a[0], a[1], b[0], b[1]]);
  return (
    <mesh castShadow geometry={geo}>
      <meshStandardMaterial color="#a61e4d" roughness={0.9} />
    </mesh>
  );
};

const LENTE_PLAZA: Lente = { dof: { k: 340, max: 12, bordes: 7 }, exposicion: 1.9, bloom: 0.12, umbral: 1.2 };

export const PlazaCine: React.FC<{ cam: CamaraCine; sel: (p: Persona) => number; todos?: number; lente?: Lente }> = ({
  cam,
  sel,
  todos,
  lente = LENTE_PLAZA,
}) => {
  const piedra = usePiedra();
  const x0 = (RICO.c0 - (COLS - 1) / 2) * SEP - SEP / 2 - 0.15;
  const x1 = (RICO.c1 - (COLS - 1) / 2) * SEP + SEP / 2 + 0.15;
  const z0 = 9.75 - RICO.f1 * SEP - SEP / 2 - 0.15;
  const z1 = 9.75 - RICO.f0 * SEP + SEP / 2 + 0.15;
  const postes = useMemo(() => {
    const out: [number, number][] = [];
    const nx = 4;
    const nz = 5;
    for (let i = 0; i <= nx; i++) out.push([x0 + ((x1 - x0) * i) / nx, z1]);
    for (let j = 1; j <= nz; j++) out.push([x1, z1 - ((z1 - z0) * j) / nz]);
    for (let i = nx - 1; i >= 0; i--) out.push([x0 + ((x1 - x0) * i) / nx, z0]);
    for (let j = nz - 1; j >= 1; j--) out.push([x0, z1 - ((z1 - z0) * j) / nz]);
    return out;
  }, [x0, x1, z0, z1]);
  return (
    <LienzoCine
      cam={cam}
      fondo="#8f9db0"
      bruma={0.016}
      sol={{ pos: solEn(205, 17, 30), color: colorSol(17), intensidad: 7, caja: 9 }}
      cielo={{ arriba: "#8fb0d9", abajo: "#7a5636", intensidad: 0.4 }}
      ambiente={0.15}
      lente={lente}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 70]} />
        <meshStandardMaterial map={piedra} roughness={0.85} />
      </mesh>
      {/* el barrio con teléfono y auto: alfombra dorada, cordón de terciopelo y postes de latón */}
      <Caja a={[x1 - x0 - 0.2, 0.03, z1 - z0 - 0.2]} p={[(x0 + x1) / 2, 0.015, (z0 + z1) / 2]} c={ORO} m={0.2} />
      {postes.map((p, i) => (
        <Poste key={i} p={[p[0], 0, p[1]]} />
      ))}
      {postes.map((p, i) => (
        <Cordon key={i} a={p} b={postes[(i + 1) % postes.length]} />
      ))}
      <Pueblo sel={sel} todos={todos} brilloBoleta={0.35} minLuz={0.3} />
      {/* reflector cálido sobre el barrio encuestado: los "elegidos" de la encuesta */}
      <spotLight
        position={[0.4, 9, 3]}
        target-position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]}
        angle={0.26}
        penumbra={0.5}
        intensity={140}
        distance={30}
        decay={1.6}
        color="#ffd8a8"
      />
    </LienzoCine>
  );
};

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  // la mano entra suave desde el cuadro 0 (así el último cuadro, sin mano, empata con el primero) y tiembla con el golpe
  const fuerza = 0.8 * suave(s / 0.6) + 2.5 * Math.max(0, 1 - Math.abs(s - 4.6) / 0.4) * (s > 4.4 ? 1 : 0);
  const cam = mano(camaraEn([[0, CAM_PAIS], [DUR.q1, { pos: [0, 19.2, 8.6], mira: [0, 0, 0.4], fov: 40 }]], s), s, fuerza);
  return (
    <>
      <PlazaCine cam={cam} sel={(p) => selRico(p)} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={420} abajo />
      <CentroSeguro top={1165}>
        <Pop en={4.4}>
          <Etiqueta fondo={ROJO} size={50}>
            <span style={{ color: "#ffffff" }}>✖ falló por casi 20 puntos</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="boom.wav" at={Math.round(4.4 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2 · La cocina con luz de ventana y vapor ================= */

const useVaho = () =>
  useTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.5, "rgba(255,255,255,0.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const Vapor: React.FC<{ t: number; y0: number }> = ({ t, y0 }) => {
  const tex = useVaho();
  const datos = useMemo(() => {
    const r = azar(4);
    return Array.from({ length: 18 }, (_, i) => ({ fase: i / 18, x: (r() - 0.5) * 1.1, z: (r() - 0.5) * 0.8 - 0.2, giro: r() * 6 }));
  }, []);
  return (
    <group>
      {datos.map((d, i) => {
        const k = (t * 0.32 + d.fase) % 1;
        const op = Math.sin(k * Math.PI) * 0.32;
        const esc = 0.5 + k * 1.2;
        return (
          <sprite key={i} position={[d.x + Math.sin(t * 0.8 + d.giro) * 0.15 * k, y0 + k * 1.6, d.z]} scale={[esc, esc, esc]}>
            <spriteMaterial map={tex} transparent opacity={op} depthWrite={false} color="#fff4e6" fog={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Riel con utensilios colgados en la pared (cucharón, espátula y colador). */
const Utensilios: React.FC = () => (
  <group position={[0, 2.85, -1.5]}>
    <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.025, 0.025, 2.4, 12]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.9} roughness={0.3} />
    </mesh>
    {[-0.8, -0.1, 0.65].map((x, i) => (
      <group key={x} position={[x, -0.05, 0.03]}>
        <mesh castShadow position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 8]} />
          <meshStandardMaterial color={i === 1 ? "#8a4b20" : "#ced4da"} metalness={i === 1 ? 0 : 0.85} roughness={0.35} />
        </mesh>
        {i === 0 ? (
          <mesh castShadow position={[0, -0.68, 0.05]} rotation={[-0.3, 0, 0]}>
            <sphereGeometry args={[0.12, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#ced4da" metalness={0.85} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        ) : i === 1 ? (
          <Caja a={[0.16, 0.22, 0.02]} p={[0, -0.72, 0]} c="#8a4b20" />
        ) : (
          <mesh castShadow position={[0, -0.7, 0.04]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 8, 24]} />
            <meshStandardMaterial color="#ced4da" metalness={0.85} roughness={0.3} />
          </mesh>
        )}
      </group>
    ))}
  </group>
);

const CocinaCine: React.FC<{ cam: CamaraCine; cuchara: number; t: number }> = ({ cam, cuchara, t }) => {
  const azulejo = useTex(256, 256, (g) => {
    g.fillStyle = "#b8461b";
    g.fillRect(0, 0, 256, 256);
    const r = azar(3);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        g.fillStyle = ["#c2410c", "#b23a10", "#cc4b16"][Math.floor(r() * 3)];
        g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
      }
  });
  azulejo.wrapS = azulejo.wrapT = THREE.RepeatWrapping;
  azulejo.repeat.set(4, 3);
  const Y_ESTUFA = 0.9;
  return (
    <LienzoCine
      cam={cam}
      fondo="#3b1d10"
      sol={{ pos: solEn(-62, 22, 12, [0, 1.6, 0]), color: colorSol(22), intensidad: 5, caja: 3.5, centro: [0, 1.4, -0.3] }}
      cielo={{ arriba: "#7f9cc4", abajo: "#5b3420", intensidad: 0.45 }}
      ambiente={0.3}
      lente={{ dof: { k: 300, foco: 9.0, max: 11, bordes: 7 }, exposicion: 1.1, bloom: 0.1 }}
    >
      <mesh receiveShadow position={[0, 2.5, -1.6]}>
        <planeGeometry args={[12, 7]} />
        <meshStandardMaterial map={azulejo} roughness={0.45} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#2b2f36" roughness={0.75} />
      </mesh>
      <Utensilios />
      <Caja a={[3.0, Y_ESTUFA - 0.05, 2.0]} p={[0, (Y_ESTUFA - 0.05) / 2, -0.4]} c="#dee2e6" m={0.2} />
      <Caja a={[3.1, 0.05, 2.1]} p={[0, Y_ESTUFA - 0.025, -0.4]} c="#1c1f24" m={0.4} />
      {[-0.9, -0.45, 0.45, 0.9].map((x) => (
        <mesh key={x} castShadow position={[x, Y_ESTUFA - 0.25, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 16]} />
          <meshStandardMaterial color="#1c1f24" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      {/* flama azul bajo la olla: brilla y da bloom */}
      <mesh position={[0, Y_ESTUFA + 0.02, 0]}>
        <torusGeometry args={[0.55, 0.03, 8, 40]} />
        <meshStandardMaterial color="#4dabf7" emissive="#4dabf7" emissiveIntensity={3} />
      </mesh>
      <pointLight position={[0, Y_ESTUFA + 0.1, 0.6]} color="#74c0fc" intensity={2} distance={2} decay={2} />
      <group position={[0, Y_ESTUFA + 0.05, 0]}>
        <Olla cuchara={cuchara} />
      </group>
      <Vapor t={t} y0={Y_ESTUFA + 1.15} />
    </LienzoCine>
  );
};

const CAM_OLLA: CamaraCine = { pos: [0.3, 4.6, 8.6], mira: [0.15, 1.1, 0], fov: 40 };

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(camaraEn([[0, { pos: [0.35, 4.8, 9.2], mira: [0.15, 1.1, 0], fov: 40 }], [DUR.q2, CAM_OLLA]], s), s, 1);
  const cuchara = clamp01((s - 0.3) / 1.5);
  return (
    <>
      <CocinaCine cam={cam} cuchara={cuchara} t={s + 3} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.5}>
          <Etiqueta fondo={ORO} size={52}>
            🥄 arriba: “no pica”
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={2.0}>
          <Etiqueta fondo={ROJO} size={52}>
            <span style={{ color: "#ffffff" }}>🌶️ abajo sí pica</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.5 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(2.0 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 3 · Concepto: sesgo de muestreo (foco que entra al barrio) ================= */

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn([[0, { pos: [0, 19.2, 8.6], mira: [0, 0, 0.4], fov: 40 }], [1.2, CAM_BARRIO], [DUR.q3, { pos: [0, 12.6, 6.5], mira: [0, 0, 0.5], fov: 40 }]], s),
    s,
    1,
  );
  const k = 0.15 + 0.85 * suave((s - 1.6) / 2.2);
  return (
    <>
      <PlazaCine cam={cam} sel={(p) => selRico(p, k)} lente={{ ...LENTE_PLAZA, dof: { k: 420, max: 13, bordes: 7 } }} />
      <Velo alto={440} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={C.yellow} size={58}>
          sesgo de muestreo
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={460} abajo />
      <CentroSeguro top={1050} gap={16}>
        <Pop en={1.8}>
          <Barra rojo={72} titulo="muestra" />
        </Pop>
        <Pop en={3.0}>
          <Barra rojo={36} titulo="país" />
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(1.8 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(3.0 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 4 · El escritorio de 1936: persianas, polvo en la luz y cambio de foco ================= */

/** Persiana fuera de cuadro, entre el sol y el escritorio: proyecta las rayas de luz. */
const Persiana: React.FC<{ pos: [number, number, number]; mira: [number, number, number] }> = ({ pos, mira }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.lookAt(...mira);
  });
  return (
    <group ref={ref} position={pos}>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} castShadow position={[0, (i - 7.5) * 0.17, 0]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[2.4, 0.1, 0.01]} />
          <meshStandardMaterial color="#e9ecef" />
        </mesh>
      ))}
    </group>
  );
};

/** Polvo flotando en la luz (instanciado; posición = función del tiempo). */
const Polvo: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const datos = useMemo(() => {
    const r = azar(12);
    return Array.from({ length: 55 }, () => ({
      x: -0.95 + r() * 1.9,
      y: 0.95 + r() * 1.4,
      z: -0.5 + r() * 1.5,
      f: r() * 6.28,
      v: 0.01 + r() * 0.025,
      s: 0.6 + r() * 0.8,
    }));
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    datos.forEach((d, i) => {
      const y = 0.95 + ((d.y - 0.95 + t * d.v) % 1.4);
      m.makeScale(d.s, d.s, d.s);
      m.setPosition(d.x + Math.sin(t * 0.4 + d.f) * 0.04, y, d.z + Math.cos(t * 0.33 + d.f) * 0.03);
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, datos.length]}>
      <sphereGeometry args={[0.0045, 6, 4]} />
      <meshStandardMaterial color="#ffe8cc" emissive="#ffd8a8" emissiveIntensity={2.2} />
    </instancedMesh>
  );
};

const SOL_MESA = solEn(38, 26, 12, [0, 1.0, 0]);
const DIR_MESA = (() => {
  const v = new THREE.Vector3(SOL_MESA[0], SOL_MESA[1] - 1, SOL_MESA[2]).normalize();
  return [v.x * 3.4, 1 + v.y * 3.4, v.z * 3.4] as [number, number, number];
})();

const EscritorioCine: React.FC<{ cam: CamaraCine; sobres: number; foco: number; t: number }> = ({ cam, sobres, foco, t }) => {
  const guia = useTexLetras(400, 540, (g) => portada(g, "#1864ab", "GUÍA", "TELEFÓNICA", "☎"));
  const autos = useTexLetras(400, 540, (g) => portada(g, "#2b8a3e", "REGISTRO", "DE AUTOS", "🚗"));
  const calendario = useTexLetras(400, 480, (g) => {
    g.fillStyle = "#fff9db";
    g.fillRect(0, 0, 400, 480);
    g.fillStyle = "#c92a2a";
    g.fillRect(0, 0, 400, 130);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 92px "Poppins"`;
    g.fillText("1936", 200, 70);
    g.fillStyle = "#212529";
    g.font = `700 30px "JetBrains Mono"`;
    for (let f = 0; f < 5; f++)
      for (let c = 0; c < 7; c++) {
        const n = f * 7 + c + 1;
        if (n <= 31) g.fillText(String(n), 40 + c * 53, 175 + f * 62);
      }
  });
  const papel = useTex(256, 256, (g) => {
    g.fillStyle = "#2f4a7a";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#34518a";
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256);
  });
  papel.wrapS = papel.wrapT = THREE.RepeatWrapping;
  papel.repeat.set(6, 3);
  const datosSobres = useMemo(() => {
    const r = azar(19);
    return Array.from({ length: 14 }, (_, i) => ({ dx: (r() - 0.5) * 0.06, giro: (r() - 0.5) * 0.3, i }));
  }, []);
  return (
    <LienzoCine
      cam={cam}
      fondo="#1b2a44"
      sol={{ pos: SOL_MESA, color: colorSol(26), intensidad: 6.5, caja: 3.6, centro: [0, 1.0, 0] }}
      cielo={{ arriba: "#6f8fbf", abajo: "#4a2e1c", intensidad: 0.4 }}
      ambiente={0.22}
      lente={{ dof: { k: 420, foco, max: 10, bordes: 6 }, exposicion: 1.5, bloom: 0.12, umbral: 1.1 }}
    >
      <mesh receiveShadow position={[0, 2, -0.7]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial map={papel} roughness={0.9} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#4a2e1c" roughness={0.6} />
      </mesh>
      <Persiana pos={DIR_MESA} mira={[0, 1.0, 0]} />
      <mesh castShadow receiveShadow position={[-0.1, 1.75, -0.68]}>
        <planeGeometry args={[0.6, 0.72]} />
        <meshStandardMaterial map={calendario} roughness={0.7} />
      </mesh>
      <Caja a={[2.4, 0.07, 1.1]} p={[0, MESA_Y - 0.035, 0]} c="#7a3e17" />
      {[-1.1, 1.1].map((x) => (
        <Caja key={x} a={[0.09, MESA_Y - 0.07, 1.0]} p={[x, (MESA_Y - 0.07) / 2, 0]} c="#4a2e1c" />
      ))}
      <group position={[0.52, MESA_Y, -0.28]}>
        <TelefonoCandelero />
      </group>
      {[
        { x: -0.6, tex: guia, color: "#1864ab", giro: 0.12 },
        { x: -0.02, tex: autos, color: "#2b8a3e", giro: -0.08 },
      ].map((b) => (
        <group key={b.x} position={[b.x, MESA_Y, -0.15]} rotation={[0, b.giro, 0]}>
          <Caja a={[0.5, 0.03, 0.3]} p={[0, 0.015, -0.02]} c="#4a2e1c" />
          <Caja a={[0.44, 0.5, 0.03]} p={[0, 0.27, -0.16]} r={[-0.22, 0, 0]} c="#4a2e1c" />
          <group position={[0, 0.03, 0.02]} rotation={[-0.22, 0, 0]}>
            <group position={[0, 0.35, -0.07]}>
              <Libro portada={b.tex} color={b.color} a={[0.5, 0.68, 0.12]} />
            </group>
          </group>
        </group>
      ))}
      {datosSobres.slice(0, Math.round(sobres * datosSobres.length)).map((d) => (
        <group key={d.i} position={[0.5 + d.dx, MESA_Y + 0.012 + d.i * 0.022, 0.3]} rotation={[0, d.giro, 0]}>
          <Caja a={[0.36, 0.018, 0.24]} p={[0, 0, 0]} c="#f8f0e3" />
          <Caja a={[0.07, 0.004, 0.07]} p={[0.12, 0.011, -0.07]} c="#c92a2a" />
        </group>
      ))}
      <Polvo t={t} />
    </LienzoCine>
  );
};

const CAM_MESA: CamaraCine = { pos: [0.05, 3.0, 5.6], mira: [0.0, 1.1, 0], fov: 40 };

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(camaraEn([[0, { pos: [0.1, 3.1, 6.0], mira: [0.0, 1.1, 0], fov: 40 }], [DUR.q4, CAM_MESA]], s), s, 1);
  const sobres = clamp01((s - 0.4) / 3.2);
  // cambio de foco en dioptrías: calendario (1936) → libros → sobres, medido desde la cámara de cada cuadro
  const dist = (q: [number, number, number]) => Math.hypot(q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]);
  const dCal = 1 / dist([-0.1, 1.75, -0.68]);
  const dLib = 1 / dist([-0.3, 1.2, -0.2]);
  const dSob = 1 / dist([0.5, 0.95, 0.3]);
  const dioptria =
    s < 0.9
      ? dCal
      : s < 1.5
        ? dCal + (dLib - dCal) * suave((s - 0.9) / 0.6)
        : s < 2.9
          ? dLib
          : dLib + (dSob - dLib) * suave((s - 2.9) / 0.6);
  return (
    <>
      <EscritorioCine cam={cam} sobres={sobres} foco={1 / dioptria} t={s + 5} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.2}>
          <Etiqueta fondo="#ffffff" size={50}>
            Literary Digest · 1936
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={400} abajo />
      <CentroSeguro top={1172}>
        <Pop en={3.1}>
          <Etiqueta fondo={ORO} size={40}>
            en plena crisis: 💰 gente con dinero
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.2 * 30)} volume={0.28} />
      {[0.8, 1.6, 2.4].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.18} />
      ))}
      <Sfx src="ding.wav" at={Math.round(3.1 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 5 · Resultado ================= */

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(camaraEn([[0, CAM_BARRIO], [1.6, CAM_LEJOS], [DUR.q5 + 0.2, { pos: [0, 25.6, 13.4], mira: [0, 0, 0.2], fov: 44 }]], s), s, 0.7);
  const todos = suave((s - 1.5) / 0.6);
  return (
    <>
      <PlazaCine cam={cam} sel={(p) => selRico(p)} todos={todos} />
      <Velo alto={500} />
      <CentroSeguro top={296} gap={14}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff" }}>🔴 Landon · 🔵 Roosevelt</div>
        <Barra rojo={57} titulo="predijo" />
        <Pop en={1.7}>
          <Barra rojo={38} titulo="real" />
        </Pop>
      </CentroSeguro>
      <Velo alto={420} abajo />
      <CentroSeguro top={1100}>
        <Pop en={1.9}>
          <Etiqueta fondo={AZUL} size={46}>
            <span style={{ color: "#ffffff" }}>Roosevelt: 46 de 48 estados</span>
          </Etiqueta>
        </Pop>
        <div
          style={{
            marginTop: 14,
            fontFamily: MONO,
            fontSize: 25,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
            textAlign: "center",
          }}
        >
          Fuente: Freedman, Pisani y Purves, Statistics
        </div>
      </CentroSeguro>
      <Sfx src="boom.wav" at={Math.round(1.7 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(1.9 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 6 · Cierre en bucle ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const base = camaraEn([[0, CAM_LEJOS], [1.4, { pos: [0, 23, 11.5], mira: [0, 0, 0.3], fov: 42 }], [fin, CAM_PAIS]], s);
  const vuelta = suave((s - 3.2) / 0.5);
  // la mano se calma al final para que el último cuadro empate con el primero
  const cam = mano(base, s, 0.7 * (1 - suave((s - 3.2) / 0.9)));
  const k = clamp01((s - 0.2) / 1.6);
  return (
    <>
      <PlazaCine cam={cam} sel={(p) => selAzar(p, k) * (1 - vuelta) + selRico(p) * vuelta} />
      <Velo alto={560} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={320}>
          <Etiqueta fondo="#ffffff" size={52}>
            Gallup: 50,000 bien elegidos
          </Etiqueta>
        </CentroSeguro>
        <Velo alto={380} abajo />
        <CentroSeguro top={1140}>
          <Pop en={2.0}>
            <Etiqueta fondo={VERDE} size={56}>
              ✅ acertó
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.28} />
      {[0.4, 0.8, 1.2, 1.6].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.16} />
      ))}
      <Sfx src="ding.wav" at={Math.round(2.0 * 30)} volume={0.28} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 2.4 millones (cine)", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía la sopa sin revolver (cine)", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto sesgo de muestreo (cine)", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo escritorio 1936 (cine)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo Roosevelt arrasó (cine)", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle Gallup (cine)", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_ERR5_CINE = linea("err5", ESCENAS).total;

export const EncuestaCineCorto: React.FC = () => (
  <Corto short="err5" escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />
);

export { CAM_PAIS as CAM_PAIS_CINE };
