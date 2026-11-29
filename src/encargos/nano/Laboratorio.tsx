import React from "react";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import {
  Etiqueta3D,
  FrascoSilice,
  Grafeno,
  RolloPoliimida,
  Satelite,
} from "./Nano3D";

// Laboratorio: pared azul, repisas con matraces que brillan y una repisa con los materiales del video
// (grafeno, nanotubos de carbono, sílice, poliimida y un satélite de juguete).

const Matraz: React.FC<{
  pos: [number, number, number];
  color: string;
  alto?: number;
}> = ({ pos, color, alto = 0.3 }) => (
  <group position={pos}>
    <mesh position={[0, alto * 0.35, 0]}>
      <cylinderGeometry args={[0.05, 0.12, alto * 0.7, 20]} />
      <meshPhysicalMaterial
        color="#d0ebff"
        transparent
        opacity={0.35}
        roughness={0.05}
      />
    </mesh>
    <mesh position={[0, alto * 0.2, 0]}>
      <cylinderGeometry args={[0.07, 0.11, alto * 0.38, 20]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.9}
      />
    </mesh>
    <mesh position={[0, alto * 0.82, 0]}>
      <cylinderGeometry args={[0.04, 0.045, alto * 0.25, 16]} />
      <meshPhysicalMaterial
        color="#d0ebff"
        transparent
        opacity={0.35}
        roughness={0.05}
      />
    </mesh>
  </group>
);

const Tabla: React.FC<{ pos: [number, number, number]; ancho?: number }> = ({
  pos,
  ancho = 1.5,
}) => (
  <mesh position={pos} castShadow receiveShadow>
    <boxGeometry args={[ancho, 0.05, 0.45]} />
    <meshStandardMaterial color="#2c3e66" roughness={0.6} />
  </mesh>
);

/** Repisa de materiales (lado derecho del cuadro). */
export const RepisaMateriales: React.FC<{ etiquetas?: boolean }> = ({
  etiquetas = true,
}) => (
  <group position={[1.15, 0, -1.5]} rotation={[0, -0.3, 0]}>
    {/* repisa de arriba: grafeno y nanotubo */}
    <Tabla pos={[0, 2.15, 0]} />
    <group position={[-0.38, 2.5, 0]} rotation={[0, 0.2, 0]} scale={0.55}>
      <Grafeno
        filas={6}
        cols={6}
        a={0.11}
        colorAtomo="#3b3e48"
        colorEnlace="#8a90a0"
      />
    </group>
    <group
      position={[0.4, 2.47, 0]}
      rotation={[0, 0, Math.PI / 2 - 0.25]}
      scale={0.6}
    >
      <Grafeno
        filas={8}
        cols={7}
        a={0.08}
        enrolla={1}
        colorAtomo="#3b3e48"
        colorEnlace="#8a90a0"
      />
    </group>
    {/* repisa de abajo: sílice, poliimida y satélite */}
    <Tabla pos={[0, 1.35, 0]} />
    <group position={[-0.5, 1.375, 0]}>
      <FrascoSilice />
    </group>
    <group position={[0.02, 1.47, 0]}>
      <RolloPoliimida />
    </group>
    <group position={[0.5, 1.6, 0]} scale={0.22} rotation={[0.2, -0.5, 0.1]}>
      <Satelite />
    </group>
    {etiquetas ? (
      <>
        <Etiqueta3D txt="Graphene" pos={[-0.38, 2.25, 0.25]} tam={0.42} />
        <Etiqueta3D txt="Nanotubes" pos={[0.4, 2.25, 0.25]} tam={0.42} />
        <Etiqueta3D txt="Silica" pos={[-0.5, 1.45, 0.3]} tam={0.32} />
        <Etiqueta3D txt="Polyimide" pos={[0.02, 1.45, 0.3]} tam={0.38} />
      </>
    ) : null}
  </group>
);

export const Laboratorio: React.FC<{
  cam: Camara;
  materiales?: boolean;
  children?: React.ReactNode;
}> = ({ cam, materiales = true, children }) => (
  <Lienzo
    cam={cam}
    fondo="#0b1630"
    ambiente={0.75}
    luz={{ pos: [1.5, 4, 3.5], intensidad: 2.4, color: "#fff6ea" }}
  >
    {/* piso y pared */}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#26324f" roughness={0.3} metalness={0.2} />
    </mesh>
    <mesh position={[0, 3, -2]}>
      <planeGeometry args={[20, 8]} />
      <meshStandardMaterial color="#163063" roughness={0.9} />
    </mesh>
    {/* repisas con matraces (izquierda) */}
    <group position={[-1.3, 0, -1.6]}>
      <Tabla pos={[0, 1.5, 0]} />
      <Tabla pos={[0, 2.3, 0]} />
      {["#69db7c", "#4dabf7", "#ffd43b", "#69db7c"].map((c, i) => (
        <Matraz
          key={i}
          pos={[-0.55 + i * 0.37, 1.525, 0]}
          color={c}
          alto={0.24 + (i % 2) * 0.1}
        />
      ))}
      {["#4dabf7", "#da77f2", "#4dabf7", "#ffa94d"].map((c, i) => (
        <Matraz
          key={i}
          pos={[-0.55 + i * 0.37, 2.325, 0]}
          color={c}
          alto={0.24 + ((i + 1) % 2) * 0.1}
        />
      ))}
    </group>
    {materiales ? <RepisaMateriales /> : null}
    <pointLight
      position={[-1.3, 2, -1]}
      color="#4dabf7"
      intensity={4}
      distance={4}
    />
    <pointLight
      position={[1.2, 2.4, -0.6]}
      color="#c5f6fa"
      intensity={3}
      distance={4}
    />
    {children}
  </Lienzo>
);
