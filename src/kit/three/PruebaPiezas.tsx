import React from "react";
import { useCurrentFrame } from "remotion";
import { Lienzo, type Camara } from "./Lienzo";
import { Humanoide, conPose, D, type Aspecto } from "./Humanoide";
import { DE_PIE } from "./poses";

// Comparación: maniquí anterior (izquierda) contra el que usa piezas de Sculta (derecha).
const A: Aspecto = {
  piel: "#c68b59",
  torso: "#1864ab",
  brazos: "#1864ab",
  pantalon: "#212529",
  zapatos: "#c92a2a",
  cabello: "#3b2414",
  peinado: "corto",
};
const POSE = conPose(DE_PIE, {
  hombroD: D(-60, 0, -10),
  codoD: -0.9,
  agarreD: 0.5,
  hombroI: D(-20, 0, 15),
  agarreI: 0.1,
});
const CAMS: Camara[] = [
  { pos: [0, 1.2, 3.4], mira: [0, 0.95, 0], fov: 40 },
  { pos: [0, 0.4, 1.7], mira: [0, 0.07, 0.05], fov: 40 },
  { pos: [0.2, 1.0, 1.45], mira: [0.2, 0.82, 0.05], fov: 42 },
];

export const PruebaPiezas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Lienzo cam={CAMS[f % 3]} fondo="#1c3d7a" ambiente={0.3} luz={{ pos: [2, 5, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#e8590c" roughness={0.8} />
      </mesh>
      <group position={[-0.32, 0, 0]}>
        <Humanoide pose={POSE} aspecto={A} clasico />
      </group>
      <group position={[0.32, 0, 0]}>
        <Humanoide pose={POSE} aspecto={A} />
      </group>
    </Lienzo>
  );
};
