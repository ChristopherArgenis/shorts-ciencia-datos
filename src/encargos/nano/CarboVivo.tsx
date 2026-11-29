import React, { createContext, useContext } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { Ambiente, type Camara } from "../../kit/three/Lienzo";
import { Carbo, type PoseCarbo } from "./Carbo";
import BOCA from "../../datos/boca-nano.json";

// Carbo con vida: boca sincronizada con la voz, parpadeo, respiración y gestos por escena.

/** Tiempo global del video (cuadro) y frase que suena (id y cuadro de inicio). */
export type Reloj = { f: number; frase: string | null; desde: number };
export const RelojCtx = createContext<Reloj>({ f: 0, frase: null, desde: 0 });

export type Gesto =
  | "apunta"
  | "cintura"
  | "saluda"
  | "piensa"
  | "celebra"
  | "arriba"
  | "explica";

const GESTOS: Record<Gesto, Partial<PoseCarbo>> = {
  // lápiz apuntando hacia el fenómeno (arriba a la derecha)
  apunta: {
    brazoD: [0.3, 1.05, 1.5],
    brazoI: [0, 0.75, -1.75],
    lapiz: true,
    mirada: [0.3, 0.1],
  },
  cintura: {
    brazoD: [0, 0.75, -1.75],
    brazoI: [0, 0.75, -1.75],
    lapiz: false,
    mirada: [0, 0],
  },
  saluda: {
    brazoD: [0.1, 2.5, 0.5],
    brazoI: [0, 0.75, -1.75],
    lapiz: false,
    mirada: [0, 0],
  },
  piensa: {
    brazoD: [0.9, 0.5, 2.2],
    brazoI: [0, 0.75, -1.75],
    lapiz: false,
    mirada: [0.3, 0.5],
  },
  celebra: {
    brazoD: [0, 2.6, 0.3],
    brazoI: [0, 2.6, 0.3],
    lapiz: false,
    mirada: [0, 0.2],
  },
  arriba: {
    brazoD: [0.3, 1.05, 1.5],
    brazoI: [0, 0.4, 0.2],
    lapiz: true,
    mirada: [0.1, 0.9],
  },
  explica: {
    brazoD: [0.6, 0.7, 1.2],
    brazoI: [0.6, 0.7, 1.2],
    lapiz: false,
    mirada: [0, 0],
  },
};

const BOCAS = BOCA as Record<string, number[]>;

/** Pose completa del cuadro: gesto + voz + parpadeo + vaivén. */
export const usePoseViva = (
  gesto: Gesto,
  extra?: Partial<PoseCarbo>,
): PoseCarbo => {
  const { f, frase, desde } = useContext(RelojCtx);
  const s = f / 30;
  const env = frase ? BOCAS[frase] : undefined;
  const k = env ? (env[f - desde] ?? 0) : 0;
  // parpadeo: cada ~3.3 s, dura 5 cuadros
  const ciclo = f % 100;
  const parpado =
    ciclo < 5 ? 0.25 + 0.75 * Math.sin((ciclo / 5) * Math.PI) : 0.25;
  const g = GESTOS[gesto];
  let brazoD = g.brazoD ?? [0, 0.75, -1.75];
  if (gesto === "saluda")
    brazoD = [brazoD[0], brazoD[1], brazoD[2] + Math.sin(s * 9) * 0.45];
  if (gesto === "celebra") {
    const b = Math.sin(s * 8) * 0.2;
    return {
      ...(g as PoseCarbo),
      brazoD: [0, 2.6 + b, 0.3],
      brazoI: [0, 2.6 - b, 0.3],
      boca: 0.35 + k * 0.65,
      parpado,
      mirada: g.mirada ?? [0, 0],
      cabeza: [
        Math.sin(s * 2.1) * 0.04,
        Math.sin(s * 1.3) * 0.1,
        Math.sin(s * 1.7) * 0.05,
      ],
      salto: Math.abs(Math.sin(s * 5)) * 0.12,
      lapiz: false,
      ...extra,
    };
  }
  return {
    brazoD: [
      brazoD[0] + Math.sin(s * 1.6) * 0.04,
      brazoD[1],
      brazoD[2] + Math.sin(s * 2.3) * 0.05,
    ],
    brazoI: g.brazoI ?? [0, 0.75, -1.75],
    boca: 0.12 + k * 0.88,
    parpado,
    mirada: g.mirada ?? [0, 0],
    cabeza: [
      Math.sin(s * 2.1) * 0.03 - k * 0.04,
      Math.sin(s * 0.9) * 0.08,
      Math.sin(s * 1.3) * 0.04,
    ],
    salto: Math.abs(Math.sin(s * 2.2)) * 0.015,
    lapiz: g.lapiz ?? false,
    ...extra,
  };
};

export const CarboVivo: React.FC<{
  gesto: Gesto;
  extra?: Partial<PoseCarbo>;
}> = ({ gesto, extra }) => <Carbo pose={usePoseViva(gesto, extra)} />;

const Rig: React.FC<{ cam: Camara }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.fov = cam.fov ?? 35;
    camera.lookAt(...cam.mira);
    camera.updateProjectionMatrix();
  });
  return null;
};

/**
 * Carbo como presentador en una esquina: lienzo 3D propio con fondo transparente,
 * encima de la escena del fenómeno.
 */
export const Presentador: React.FC<{
  gesto?: Gesto;
  izquierda?: number;
  arriba?: number;
  ancho?: number;
  alto?: number;
  giro?: number;
}> = ({
  gesto = "apunta",
  izquierda = -30,
  arriba = 1150,
  ancho = 560,
  alto = 780,
  giro = 0.35,
}) => (
  <div
    style={{
      position: "absolute",
      left: izquierda,
      top: arriba,
      width: ancho,
      height: alto,
    }}
  >
    <ThreeCanvas
      width={ancho}
      height={alto}
      dpr={1}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 30, near: 0.05, far: 30 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Rig cam={{ pos: [0, 1.15, 5.2], mira: [0, 1.05, 0], fov: 30 }} />
      <Ambiente intensidad={0.8} />
      <hemisphereLight args={["#fff8ee", "#7f8fb3", 0.6]} />
      <directionalLight position={[2, 4, 4]} intensity={2.2} color="#fff4e5" />
      <directionalLight
        position={[-3, 2, -2]}
        intensity={1.2}
        color="#74c0fc"
      />
      <group rotation={[0, giro, 0]}>
        <CarboVivo gesto={gesto} />
      </group>
    </ThreeCanvas>
  </div>
);
