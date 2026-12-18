import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro, ZONA, ZONA_ANCHO } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { geoPieza, type DatosPieza } from "../../kit/three/Humanoide";
import { camaraEn } from "../../kit/three/Camara";
import { useAdoquin, usePasto } from "../../kit/three/Ciudad";
import { Reflector } from "../../kit/three/Escenario";
import { Caja, useTex } from "../../kit/three/Utileria";
import { useFoto } from "../../kit/three/Foto";
import { azar } from "../../kit/three/Espacio";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { Fuente, Polaroid } from "./Google";
import abJson from "../../kit/three/piezas/airbnb.json";
import duraciones from "../../voz-duraciones.json";

// Fundadores #3: "Airbnb se salvó de la quiebra vendiendo cajas de cereal."
// Datos: en 2008 los fundadores de Airbnb diseñaron y vendieron cajas de cereal "Obama O's" y "Cap'n McCain's":
// unas 800 cajas a 40 dólares (≈ 30,000 dólares) que mantuvieron viva la empresa; en enero de 2009 entraron a la
// aceleradora Y Combinator (Fortune, 2023; TechCrunch, 2015).
// Concepto: sesgo de supervivencia (solo oímos a quienes lo lograron). El cementerio de cajas es un ejemplo simplificado.
// Fotos: recreaciones con IA entregadas por el dueño del canal (public/fotos/airbnb/CREDITOS.md), rotuladas en pantalla.
// Sin personas ni logotipos: las marcas van como texto. Voz: ElevenLabs (Emiliano), una toma a 1.1× en 7 frases.

const S = "fund3" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const AB = abJson as Record<string, DatosPieza>;
const ROJO = "#e03131";
const AZUL = "#1c3d7a";

/* ---------------- la caja de cereal ---------------- */

type Marca = "obama" | "mccain";

const estrellas = (g: CanvasRenderingContext2D, w: number, y: number) => {
  g.fillStyle = "#ffffff";
  g.font = "bold 34px sans-serif";
  g.textAlign = "center";
  for (let x = 30; x < w; x += 60) g.fillText("★", x, y);
};

const useFrenteTex = (m: Marca) =>
  useTex(300, 420, (g) => {
    g.fillStyle = "#fff3bf";
    g.fillRect(0, 0, 300, 420);
    g.fillStyle = AZUL;
    g.fillRect(0, 0, 300, 70);
    estrellas(g, 300, 48);
    g.fillStyle = ROJO;
    g.fillRect(0, 380, 300, 40);
    g.textAlign = "center";
    if (m === "obama") {
      g.fillStyle = AZUL;
      g.font = "900 62px sans-serif";
      g.fillText("OBAMA", 150, 140);
      g.fillStyle = ROJO;
      g.font = "900 70px sans-serif";
      g.fillText("O's", 150, 205);
      // tazón con aritos
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(150, 290, 95, 28, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#d9a066";
      for (let i = 0; i < 14; i++) {
        g.beginPath();
        g.arc(80 + ((i * 37) % 140), 282 + ((i * 13) % 14), 11, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = AZUL;
      g.beginPath();
      g.moveTo(55, 292);
      g.quadraticCurveTo(150, 390, 245, 292);
      g.fill();
    } else {
      g.fillStyle = ROJO;
      g.font = "900 54px sans-serif";
      g.fillText("CAP'N", 150, 130);
      g.fillStyle = AZUL;
      g.font = "900 46px sans-serif";
      g.fillText("McCAIN'S", 150, 185);
      // barco
      g.fillStyle = "#8f5a2b";
      g.beginPath();
      g.moveTo(70, 320);
      g.lineTo(230, 320);
      g.lineTo(205, 355);
      g.lineTo(95, 355);
      g.fill();
      g.fillStyle = "#ffffff";
      g.strokeStyle = AZUL;
      g.lineWidth = 4;
      for (const [x, h] of [
        [110, 90],
        [150, 115],
        [190, 85],
      ]) {
        g.fillRect(x - 20, 315 - h, 40, h - 10);
        g.strokeRect(x - 20, 315 - h, 40, h - 10);
      }
      g.fillStyle = AZUL;
      g.fillRect(40, 355, 220, 14);
    }
  });

const useLadoTex = () =>
  useTex(100, 420, (g) => {
    g.fillStyle = "#fff3bf";
    g.fillRect(0, 0, 100, 420);
    g.fillStyle = AZUL;
    g.fillRect(0, 0, 100, 70);
    g.fillStyle = ROJO;
    g.fillRect(0, 380, 100, 40);
    g.fillStyle = "#adb5bd";
    for (let i = 0; i < 9; i++) g.fillRect(14, 110 + i * 26, 72 - (i % 3) * 12, 8);
  });

const useMateriales = (m: Marca, gris = false) => {
  const frente = useFrenteTex(m);
  const lado = useLadoTex();
  return useMemo(() => {
    const color = gris ? "#868e96" : "#ffffff";
    const mk = (map?: THREE.Texture, c = color) =>
      new THREE.MeshStandardMaterial({ ...(map && !gris ? { map } : {}), color: gris ? "#868e96" : c, roughness: 0.6 });
    // orden de boxGeometry: +x, -x, +y, -y, +z (frente), -z
    return [mk(lado), mk(lado), mk(undefined, AZUL), mk(undefined, AZUL), mk(frente), mk(frente)];
  }, [frente, lado, gris]);
};

const CAJA: [number, number, number] = [0.3, 0.42, 0.1];

const CajaCereal: React.FC<{ m: Marca; gris?: boolean }> = ({ m, gris = false }) => {
  const mats = useMateriales(m, gris);
  return (
    <mesh castShadow receiveShadow position={[0, CAJA[1] / 2, 0]} material={mats}>
      <boxGeometry args={CAJA} />
    </mesh>
  );
};

/** Torre de cajas (3 + 2 + 1) apoyada en el piso de su grupo. */
const Torre: React.FC = () => {
  const filas = [3, 2, 1];
  return (
    <group>
      {filas.map((n, f) =>
        Array.from({ length: n }, (_, i) => (
          <group key={`${f}-${i}`} position={[(i - (n - 1) / 2) * 0.33, f * CAJA[1], 0]} rotation={[0, ((i + f) % 3) * 0.04 - 0.04, 0]}>
            <CajaCereal m={(i + f) % 2 === 0 ? "obama" : "mccain"} />
          </group>
        )),
      )}
    </group>
  );
};

const usePrecioTex = () =>
  useTex(260, 180, (g) => {
    g.fillStyle = "#ffd43b";
    g.fillRect(0, 0, 260, 180);
    g.strokeStyle = "#14110f";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 250, 170);
    g.fillStyle = "#14110f";
    g.font = "900 96px sans-serif";
    g.textAlign = "center";
    g.fillText("$40", 130, 120);
    g.font = "bold 30px sans-serif";
    g.fillText("cada caja", 130, 160);
  });

/* ---------------- 1 · Gancho: la torre de cereal sobre el colchón ---------------- */

const CAM_INICIO: Camara = { pos: [0.36, 1.5, 5.0], mira: [0.36, 0.62, 0], fov: 46 };
const CAM_CERCA: Camara = { pos: [0.36, 1.45, 4.6], mira: [0.36, 0.64, 0], fov: 46 };

const SetDepa: React.FC<{ cam: Camara }> = ({ cam }) => {
  const foto = useFoto("fotos/airbnb/departamento.jpg");
  const precio = usePrecioTex();
  return (
    <Lienzo cam={cam} fondo="#8f5a2b" ambiente={0.3} luz={{ pos: [3, 6, 5], intensidad: 4 }} contorno={0.004}>
      {foto ? (
        <mesh position={[0.2, 1.6, -2.6]}>
          <planeGeometry args={[6.4, 4.8]} />
          <meshBasicMaterial map={foto} toneMapped={false} userData={{ outlineParameters: { visible: false } }} />
        </mesh>
      ) : null}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#8f5a2b" roughness={0.75} />
      </mesh>
      {/* colchón inflable con su almohada */}
      <group rotation={[0, 0.08, 0]}>
        <mesh castShadow receiveShadow geometry={geoPieza(AB.colchon)}>
          <meshStandardMaterial color="#1c3d7a" roughness={0.35} metalness={0.05} />
        </mesh>
        <mesh castShadow receiveShadow geometry={geoPieza(AB.almohada)}>
          <meshStandardMaterial color="#f8f9fa" roughness={0.8} />
        </mesh>
        <group position={[0.2, 0.2, 0]}>
          <Torre />
        </group>
        {/* letrero de precio recargado en la torre */}
        <group position={[-0.42, 0.2, 0.25]} rotation={[-0.18, 0.3, 0]}>
          <Caja a={[0.34, 0.24, 0.015]} p={[0, 0.12, 0]} c="#ffd43b" />
          <mesh position={[0, 0.12, 0.009]}>
            <planeGeometry args={[0.33, 0.23]} />
            <meshStandardMaterial map={precio} roughness={0.7} />
          </mesh>
        </group>
      </group>
    </Lienzo>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={100} color="#ffd43b">
      $40 la caja
    </Grande>
    <Sub size={52} color={C.ink}>
      así se salvó Airbnb de quebrar
    </Sub>
  </CentroSeguro>
);

const PieDepa: React.FC = () => <Fuente texto="Su departamento en San Francisco · recreación con IA" top={496} />;

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, CAM_CERCA]], s);
  return (
    <>
      <SetDepa cam={cam} />
      <Velo alto={560} />
      <TituloGancho />
      <PieDepa />
      <Velo alto={330} abajo />
      <CentroSeguro top={1140}>
        <Pop en={2.2}>
          <Etiqueta fondo="#94d82d" size={58}>
            🥣 cajas de cereal
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(2.2 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía (1/2): pagar la renta con una venta de garaje ---------------- */

const useCartelTex = () =>
  useTex(600, 260, (g) => {
    g.fillStyle = "#d9a066";
    g.fillRect(0, 0, 600, 260);
    g.fillStyle = "#14110f";
    g.font = "900 84px sans-serif";
    g.textAlign = "center";
    g.fillText("VENTA DE", 300, 110);
    g.fillStyle = ROJO;
    g.fillText("GARAJE", 300, 210);
  });

const useEtiquetaTex = (t: string) =>
  useTex(120, 80, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 120, 80);
    g.fillStyle = "#14110f";
    g.font = "900 46px sans-serif";
    g.textAlign = "center";
    g.fillText(t, 60, 58);
  });

const Precio: React.FC<{ t: string; p: [number, number, number] }> = ({ t, p }) => {
  const tex = useEtiquetaTex(t);
  return (
    <mesh position={p} rotation={[-0.35, 0, 0]}>
      <planeGeometry args={[0.12, 0.08]} />
      <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Frasco de vidrio con monedas que suben con `k`. */
const Frasco: React.FC<{ k: number }> = ({ k }) => {
  const n = Math.round(4 + 22 * k);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[((i * 37) % 9) * 0.012 - 0.05, 0.012 + i * 0.009, ((i * 53) % 7) * 0.012 - 0.035]} rotation={[0.2 * Math.sin(i), 0, 0.2 * Math.cos(i)]}>
          <cylinderGeometry args={[0.03, 0.03, 0.008, 16]} />
          <meshStandardMaterial color={i % 3 === 0 ? "#adb5bd" : "#e0a800"} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.28, 32, 1, true]} />
        <meshStandardMaterial color="#d0ebff" transparent opacity={0.35} roughness={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.03, 32]} />
        <meshStandardMaterial color="#c92a2a" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
};

const VentaGaraje: React.FC<{ k: number }> = ({ k }) => {
  const cartel = useCartelTex();
  const adoquin = useAdoquin([6, 6]);
  return (
    <>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={adoquin} color="#ced4da" roughness={0.9} />
      </mesh>
      {/* portón del garaje al fondo */}
      <Caja a={[3.2, 2.4, 0.1]} p={[0, 1.2, -1.6]} c="#f8f9fa" />
      {[0.5, 1.0, 1.5, 2.0].map((y) => (
        <Caja key={y} a={[3.1, 0.04, 0.03]} p={[0, y, -1.53]} c="#ced4da" />
      ))}
      <Caja a={[3.6, 0.3, 0.14]} p={[0, 2.5, -1.6]} c={ROJO} />
      {/* mesa plegable */}
      <Caja a={[1.6, 0.05, 0.7]} p={[0, 0.74, 0]} c="#495057" />
      {[
        [-0.72, -0.28],
        [0.72, -0.28],
        [-0.72, 0.28],
        [0.72, 0.28],
      ].map(([x, z]) => (
        <Caja key={`${x}${z}`} a={[0.04, 0.72, 0.04]} p={[x, 0.36, z]} c="#212529" m={0.6} />
      ))}
      {/* lámpara */}
      <group position={[-0.55, 0.765, -0.1]}>
        <mesh castShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.09, 0.1, 0.04, 24]} />
          <meshStandardMaterial color="#212529" />
        </mesh>
        <mesh castShadow position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.36, 12]} />
          <meshStandardMaterial color="#e0a800" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.1, 0.18, 0.18, 24, 1, true]} />
          <meshStandardMaterial color="#0ca678" side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* libros */}
      {["#c92a2a", "#1971c2", "#f08c00", "#2f9e44"].map((c, i) => (
        <Caja key={c} a={[0.3 - i * 0.02, 0.05, 0.22]} p={[-0.18, 0.79 + i * 0.05, 0.12]} r={[0, i * 0.12, 0]} c={c} />
      ))}
      {/* radio antiguo */}
      <group position={[0.28, 0.765, -0.12]}>
        <Caja a={[0.34, 0.22, 0.14]} p={[0, 0.11, 0]} c="#8f5a2b" />
        <Caja a={[0.16, 0.14, 0.01]} p={[-0.06, 0.11, 0.073]} c="#f8f9fa" />
        <mesh position={[0.1, 0.11, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
          <meshStandardMaterial color="#212529" />
        </mesh>
      </group>
      <group position={[0.6, 0.765, 0.12]}>
        <Frasco k={k} />
      </group>
      <Precio t="$5" p={[-0.55, 0.8, 0.12]} />
      <Precio t="$2" p={[-0.18, 1.0, 0.26]} />
      <Precio t="$8" p={[0.28, 1.04, -0.02]} />
      {/* cartel de cartón recargado en la mesa */}
      <group position={[0, 0.36, 0.38]} rotation={[-0.12, 0, 0]}>
        <Caja a={[0.9, 0.39, 0.012]} c="#d9a066" />
        <mesh position={[0, 0, 0.007]}>
          <planeGeometry args={[0.88, 0.37]} />
          <meshStandardMaterial map={cartel} roughness={0.9} />
        </mesh>
      </group>
    </>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.16, 1.9, 4.5], mira: [0.16, 0.62, 0], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [0.16, 1.8, 4.1], mira: [0.16, 0.62, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#1864ab" ambiente={0.3} luz={{ pos: [3, 6, 5], intensidad: 4 }} contorno={0.004}>
        <VentaGaraje k={suave(s / 2.4)} />
      </Lienzo>
      <Velo alto={540} />
      <CentroSeguro top={320} gap={12}>
        <Etiqueta fondo="#ffffff" size={56}>
          🏠 pagar la renta…
        </Etiqueta>
        <Pop en={1.4}>
          <Etiqueta fondo="#ffd43b" size={46}>
            …con una venta de garaje
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={Math.round(1.4 * 30)} volume={0.25} />
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): no arregla el negocio, pero compra tiempo ---------------- */

/** Radio interior del vidrio del reloj a la altura y (perfil del .sculta). */
const PERFIL: [number, number][] = [
  [0.06, 0.2],
  [0.08, 0.2],
  [0.16, 0.24],
  [0.3, 0.21],
  [0.42, 0.12],
  [0.5, 0.03],
  [0.52, 0.025],
  [0.54, 0.03],
  [0.62, 0.12],
  [0.74, 0.21],
  [0.88, 0.24],
  [0.96, 0.2],
  [0.98, 0.0],
];
const radioEn = (y: number) => {
  for (let i = 1; i < PERFIL.length; i++) {
    const [y0, r0] = PERFIL[i - 1];
    const [y1, r1] = PERFIL[i];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0);
  }
  return 0;
};

/** Arena que llena el vidrio entre las alturas y0 y y1 (con un montículo arriba si `monte`). */
const Arena: React.FC<{ y0: number; y1: number; monte?: number }> = ({ y0, y1, monte = 0 }) => {
  const geo = useMemo(() => {
    if (y1 - y0 < 0.005) return null;
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, y0)];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n;
      pts.push(new THREE.Vector2(radioEn(y) * 0.9, y));
    }
    pts.push(new THREE.Vector2(0.0001, y1 + monte));
    return new THREE.LatheGeometry(pts, 40);
  }, [y0, y1, monte]);
  if (!geo) return null;
  return (
    <mesh geometry={geo} userData={{ outlineParameters: { visible: false } }}>
      <meshStandardMaterial color="#f08c00" roughness={0.9} />
    </mesh>
  );
};

const T_VOLTEA = 1.45;
const T_COMPRA = 1.5;

const Reloj: React.FC<{ s: number }> = ({ s }) => {
  const gira = suave((s - T_VOLTEA) / 0.4);
  const antes = s < T_VOLTEA + 0.4;
  // antes de voltear: casi toda la arena abajo; ya volteado, la arena llena arriba y vuelve a bajar
  const fArriba = antes ? 0.06 : 0.94 - 0.12 * clamp01((s - T_VOLTEA - 0.4) / 1.5);
  const yArribaTope = 0.54 + 0.36 * fArriba;
  const yAbajoTope = 0.08 + 0.36 * (1 - fArriba);
  return (
    <group position={[0, 0, 0]}>
      <group position={[0, 0.52, 0]} rotation={[0, 0, antes ? gira * Math.PI : 0]}>
        <group position={[0, -0.52, 0]}>
          <mesh castShadow receiveShadow geometry={geoPieza(AB.marco)}>
            <meshStandardMaterial color="#8f5a2b" roughness={0.55} />
          </mesh>
          <Arena y0={0.54} y1={yArribaTope} />
          <Arena y0={0.08} y1={yAbajoTope} monte={0.05} />
          {/* hilo de arena que cae por el cuello */}
          {!antes || s < T_VOLTEA ? (
            <mesh position={[0, (0.08 + 0.54) / 2, 0]} userData={{ outlineParameters: { visible: false } }}>
              <cylinderGeometry args={[0.008, 0.008, 0.46, 8]} />
              <meshStandardMaterial color="#f08c00" />
            </mesh>
          ) : null}
          <mesh geometry={geoPieza(AB.vidrio)} userData={{ outlineParameters: { visible: false } }}>
            <meshStandardMaterial color="#d0ebff" transparent opacity={0.28} roughness={0.05} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.13, 1.0, 4.0], mira: [0.13, 0.42, 0], fov: 46 }],
      [DUR.q3 + 0.1, { pos: [0.13, 0.95, 3.7], mira: [0.13, 0.42, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#5f3dc4" ambiente={0.3} luz={{ pos: [2, 4, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#8f5a2b" roughness={0.75} />
        </mesh>
        <Reloj s={s} />
      </Lienzo>
      <Velo alto={540} />
      <CentroSeguro top={320} gap={12}>
        <Etiqueta fondo="#ff8787" size={54}>
          ❌ no arregla el negocio
        </Etiqueta>
        <Pop en={T_COMPRA}>
          <Etiqueta fondo="#94d82d" size={58}>
            ⏳ pero compra tiempo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <Sfx src="whoosh.wav" at={Math.round(T_VOLTEA * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: sesgo de supervivencia (cementerio de cajas) ---------------- */

const TUMBAS = (() => {
  const rnd = azar(11);
  const out: { x: number; z: number; giro: number; inclina: number; m: Marca }[] = [];
  for (let f = 0; f < 7; f++)
    for (let c = 0; c < 5; c++) {
      const x = (c - 2) * 0.62 + (rnd() - 0.5) * 0.12;
      const z = -f * 0.75 + (rnd() - 0.5) * 0.12;
      if (c === 2 && f === 0) continue; // el lugar de la sobreviviente
      out.push({ x, z, giro: (rnd() - 0.5) * 0.5, inclina: (rnd() - 0.5) * 0.45, m: rnd() < 0.5 ? "obama" : "mccain" });
    }
  return out;
})();

const T_SESGO = 0.6;
const T_SOLO = 2.25;

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const pasto = usePasto();
  const luz = suave((s - T_SOLO + 0.3) / 0.4);
  const cam = camaraEn(
    [
      [0, { pos: [0.15, 2.7, 3.8], mira: [0.15, 0.2, -1.6], fov: 46 }],
      [DUR.q4 + 0.1, { pos: [0.15, 1.7, 2.6], mira: [0.15, 0.3, -0.15], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b1630" ambiente={0.3 - 0.12 * luz} luz={{ pos: [3, 6, 4], intensidad: 4 - 2.2 * luz }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={pasto} color="#2b8a3e" roughness={0.9} />
        </mesh>
        {TUMBAS.map((t, i) => (
          <group key={i} position={[t.x, 0, t.z]} rotation={[t.inclina * 0.4, t.giro, t.inclina]}>
            <CajaCereal m={t.m} gris />
          </group>
        ))}
        {/* la sobreviviente: a color y con reflector */}
        <group position={[0, 0, 0]} scale={1.25 + 0.2 * luz}>
          <CajaCereal m="obama" />
        </group>
        <Reflector pos={[0, 4, 1.6]} objetivo={[0, 0.25, 0]} intensidad={10 + 60 * luz} />
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Pop en={T_SESGO}>
          <Etiqueta fondo="#ffd43b" size={50}>
            👀 sesgo de supervivencia
          </Etiqueta>
        </Pop>
        {s >= T_SOLO ? (
          <Pop en={T_SOLO}>
            <Sub size={48} color={C.ink}>
              solo vemos a la que sobrevivió
            </Sub>
          </Pop>
        ) : null}
      </CentroSeguro>
      <Fuente texto="Ejemplo simplificado" top={1200} />
      <Sfx src="pop.wav" at={Math.round(T_SESGO * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(T_SOLO * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real (1/2): 800 cajas a $40 ---------------- */

const T_800 = 1.2;
const T_NOMBRES = 3.15;
const T_40 = 4.3;
const T_TOTAL = 5.0;

const MuroCajas: React.FC<{ n: number }> = ({ n }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const fila = Math.floor(i / 9);
      const col = i % 9;
      return (
        <group key={i} position={[(col - 4) * 0.32, fila * CAJA[1], -0.3]}>
          <CajaCereal m={(col + fila) % 2 === 0 ? "obama" : "mccain"} />
        </group>
      );
    })}
  </group>
);

const Cifra: React.FC<{ texto: string; color: string; en: number }> = ({ texto, color, en }) => (
  <Pop en={en}>
    <span
      style={{
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: 66,
        color,
        background: "#0b1630ee",
        border: "4px solid #14110f",
        borderRadius: 18,
        padding: "2px 18px",
      }}
    >
      {texto}
    </span>
  </Pop>
);

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const n = Math.round(9 + 45 * suave((s - 0.2) / 4.5));
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.4, 4.6], mira: [0, 1.1, 0], fov: 46 }],
      [DUR.q5 + 0.1, { pos: [0, 1.6, 4.2], mira: [0, 1.2, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#c2410c" ambiente={0.3} luz={{ pos: [3, 5, 5], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#8f5a2b" roughness={0.75} />
        </mesh>
        <MuroCajas n={n} />
      </Lienzo>
      <div style={{ position: "absolute", inset: 0, background: "#0b163055" }} />
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Grande size={110} color={C.ink}>
          2008
        </Grande>
      </CentroSeguro>
      <Polaroid src="fotos/airbnb/cajas.jpg" pie="Obama O's y Cap'n McCain's" ancho={560} x={ZONA.izq + ZONA_ANCHO / 2} y={450} giro={-3} />
      <div
        style={{
          position: "absolute",
          left: ZONA.izq,
          width: ZONA_ANCHO,
          top: 1010,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: 12,
        }}
      >
        {s >= T_800 ? <Cifra texto="800 cajas" color="#ffffff" en={T_800} /> : null}
        {s >= T_40 ? <Cifra texto="× $40" color="#ffd43b" en={T_40} /> : null}
        {s >= T_TOTAL ? <Cifra texto="= $32,000" color="#69db7c" en={T_TOTAL} /> : null}
      </div>
      {s >= T_NOMBRES ? (
        <div style={{ position: "absolute", left: ZONA.izq, width: ZONA_ANCHO, top: 960, textAlign: "center" }}>
          <Pop en={T_NOMBRES}>
            <span style={{ fontFamily: MONO, fontSize: 30, color: C.ink, background: "#0b1630dd", borderRadius: 12, padding: "4px 14px" }}>
              cajas de edición especial por las elecciones
            </span>
          </Pop>
        </div>
      ) : null}
      <Fuente texto="Fortune, 2023 · TechCrunch, 2015" top={1205} />
      <Sfx src="pop.wav" at={Math.round(T_800 * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(T_40 * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(T_TOTAL * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real (2/2): siguieron vivos y los aceptaron ---------------- */

const T_ACELERA = 2.55;

const useCartaTex = () =>
  useTex(520, 380, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 520, 380);
    g.fillStyle = "#2b8a3e";
    g.font = "900 78px sans-serif";
    g.textAlign = "center";
    g.fillText("¡ACEPTADOS!", 260, 120);
    g.fillStyle = "#14110f";
    g.font = "bold 34px sans-serif";
    g.fillText("Aceleradora", 260, 200);
    g.fillText("Y Combinator", 260, 245);
    g.font = "30px sans-serif";
    g.fillStyle = "#495057";
    g.fillText("enero de 2009", 260, 310);
  });

/** Sobre abierto: la solapa gira hacia atrás y la carta sale por arriba. */
const Sobre: React.FC<{ abre: number; sale: number }> = ({ abre, sale }) => {
  const carta = useCartaTex();
  const solapa = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.45, 0);
    sh.lineTo(0.45, 0);
    sh.lineTo(0, -0.32);
    sh.lineTo(-0.45, 0);
    return new THREE.ShapeGeometry(sh);
  }, []);
  return (
    <group>
      <mesh castShadow position={[0, 0.02 + sale * 0.5, -0.004]}>
        <planeGeometry args={[0.8, 0.58]} />
        <meshStandardMaterial map={carta} side={THREE.DoubleSide} />
      </mesh>
      <Caja a={[0.9, 0.6, 0.02]} p={[0, -0.0, 0.012]} c="#e9c46a" />
      <group position={[0, 0.3, 0.0]} rotation={[abre * Math.PI * 0.9, 0, 0]}>
        <mesh geometry={solapa} position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial color="#d4a72c" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const fuera = suave((s - (T_ACELERA - 0.35)) / 0.35);
  const abre = suave((s - T_ACELERA + 0.1) / 0.35);
  const sale = suave((s - T_ACELERA - 0.25) / 0.5);
  const cam = camaraEn(
    [
      [0, { pos: [0.13, 1.7, 3.4], mira: [0.13, 1.0, 0], fov: 46 }],
      [DUR.q6 + 0.1, { pos: [0.13, 1.6, 3.1], mira: [0.13, 1.02, 0], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b7285" ambiente={0.3} luz={{ pos: [2, 5, 4], intensidad: 4 }} contorno={0.004}>
        <Caja a={[2.4, 0.06, 1.4]} p={[0, 0.72, -0.2]} c="#8f5a2b" />
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#1864ab" roughness={0.85} />
        </mesh>
        {/* el sobre recargado en una caja de cereal, sobre la mesa */}
        <group position={[0.35, 0.75, -0.45]}>
          <CajaCereal m="mccain" />
        </group>
        <group position={[0, 1.0, -0.2]} rotation={[-0.2, 0, 0]} scale={0.7}>
          <Sobre abre={abre} sale={sale} />
        </group>
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Grande size={96} color="#69db7c">
          ≈ $30,000
        </Grande>
        <Sub size={48} color={C.ink}>
          {s >= T_ACELERA ? "y una aceleradora los aceptó" : "para seguir vivos"}
        </Sub>
      </CentroSeguro>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/airbnb/dinero.jpg"
          pie="Lo que juntaron con el cereal"
          ancho={560}
          x={ZONA.izq + ZONA_ANCHO / 2 - 900 * fuera}
          y={560}
          giro={3 - 16 * fuera}
        />
      ) : null}
      <Fuente texto="Fortune, 2023 · TechCrunch, 2015" top={1205} />
      <Sfx src="whoosh.wav" at={Math.round((T_ACELERA - 0.35) * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round((T_ACELERA + 0.4) * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const T_TERCO = 1.45;
const T_REGRESA = 2.5;

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 0.35;
  const cam = camaraEn([[0, CAM_CERCA], [T_REGRESA, CAM_CERCA], [fin, CAM_INICIO]], s);
  const fuera = suave((s - T_REGRESA) / 0.4);
  const titulo = suave((s - T_REGRESA - 0.2) / 0.45);
  return (
    <>
      <SetDepa cam={cam} />
      <Velo alto={560} />
      <div style={{ opacity: titulo }}>
        <TituloGancho />
        <PieDepa />
      </div>
      <div style={{ opacity: 1 - titulo }}>
        <CentroSeguro top={300} gap={10}>
          <Etiqueta fondo="#ff8787" size={54}>
            ❌ no copies el cereal
          </Etiqueta>
          {s >= T_TERCO ? (
            <Pop en={T_TERCO}>
              <Etiqueta fondo="#94d82d" size={58}>
                ✅ copia la terquedad
              </Etiqueta>
            </Pop>
          ) : null}
        </CentroSeguro>
      </div>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/airbnb/armado.jpg"
          pie="Armaron las cajas a mano"
          ancho={560}
          x={ZONA.izq + ZONA_ANCHO / 2 + 900 * fuera}
          y={540}
          giro={-3 + 16 * fuera}
        />
      ) : null}
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={Math.round(T_TERCO * 30)} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho torre de cereal 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía venta de garaje 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía reloj de arena 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto cementerio de cajas 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo 800 cajas", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "4 Ejemplo aceptados 3D", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 12 },
];

export const TOTAL_FUND3 = linea(S, ESCENAS).total;

export const AirbnbCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />;

export { SetDepa, CAM_INICIO as CAM_AIRBNB };
