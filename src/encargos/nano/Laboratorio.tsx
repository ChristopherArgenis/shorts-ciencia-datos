import React, { useMemo } from "react";
import * as THREE from "three";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";

// Laboratorio de fondo: pared azul oscura, repisas con matraces que brillan y una pantalla con un diamante y un
// nanotubo dibujados con líneas (como en la imagen del personaje).

const tex = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Pantalla con diamante (facetas) y nanotubo (malla hexagonal) en líneas cian. */
const usePantalla = () =>
  useMemo(
    () =>
      tex(512, 768, (g) => {
        g.fillStyle = "#061a33";
        g.fillRect(0, 0, 512, 768);
        g.strokeStyle = "#5ce1ff";
        g.lineWidth = 3;
        g.shadowColor = "#5ce1ff";
        g.shadowBlur = 12;
        // diamante
        const cx = 256;
        const top = 90;
        g.beginPath();
        g.moveTo(cx - 150, top + 70);
        g.lineTo(cx - 90, top);
        g.lineTo(cx + 90, top);
        g.lineTo(cx + 150, top + 70);
        g.lineTo(cx, top + 270);
        g.closePath();
        g.moveTo(cx - 150, top + 70);
        g.lineTo(cx + 150, top + 70);
        for (const x of [-90, -30, 30, 90]) {
          g.moveTo(cx + x, top);
          g.lineTo(cx + x * 0.6, top + 70);
          g.lineTo(cx, top + 270);
        }
        g.stroke();
        // nanotubo: hexágonos sobre un cilindro inclinado
        g.save();
        g.translate(256, 560);
        g.rotate(-0.35);
        const r = 16;
        const w = Math.sqrt(3) * r;
        for (let fila = 0; fila < 6; fila++) {
          for (let col = -6; col < 7; col++) {
            const x = col * w + (fila % 2 ? w / 2 : 0);
            const y = (fila - 2.5) * 1.5 * r;
            const k = Math.cos((y / 70) * (Math.PI / 2));
            g.beginPath();
            for (let j = 0; j < 6; j++) {
              const a = Math.PI / 6 + (j * Math.PI) / 3;
              const px = x + r * Math.cos(a);
              const py = (y + r * Math.sin(a)) * 0.9;
              if (j === 0) g.moveTo(px, py);
              else g.lineTo(px, py);
            }
            g.closePath();
            g.globalAlpha = 0.35 + 0.65 * Math.max(0, k);
            g.stroke();
          }
        }
        g.restore();
        g.globalAlpha = 1;
        g.strokeStyle = "#1b6fa8";
        g.lineWidth = 6;
        g.strokeRect(6, 6, 500, 756);
      }),
    [],
  );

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

const Repisa: React.FC<{ y: number; x: number; colores: string[] }> = ({
  y,
  x,
  colores,
}) => (
  <group position={[x, y, -1.6]}>
    <mesh>
      <boxGeometry args={[1.5, 0.05, 0.4]} />
      <meshStandardMaterial color="#2c3e66" roughness={0.6} />
    </mesh>
    {colores.map((c, i) => (
      <Matraz
        key={i}
        pos={[-0.55 + i * 0.37, 0.025, 0]}
        color={c}
        alto={0.24 + (i % 2) * 0.1}
      />
    ))}
  </group>
);

export const Laboratorio: React.FC<{
  cam: Camara;
  pantalla?: boolean;
  children: React.ReactNode;
}> = ({ cam, pantalla = true, children }) => {
  const pan = usePantalla();
  return (
    <Lienzo
      cam={cam}
      fondo="#0b1630"
      ambiente={0.7}
      luz={{ pos: [1.5, 4, 3.5], intensidad: 2.4, color: "#fff6ea" }}
    >
      {/* piso y pared */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#26324f" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 3, -2]}>
        <planeGeometry args={[20, 8]} />
        <meshStandardMaterial color="#13244a" roughness={0.9} />
      </mesh>
      <Repisa
        x={-1.2}
        y={1.5}
        colores={["#69db7c", "#4dabf7", "#ffd43b", "#69db7c"]}
      />
      <Repisa
        x={-1.2}
        y={2.3}
        colores={["#4dabf7", "#da77f2", "#4dabf7", "#ffa94d"]}
      />
      {pantalla ? (
        <group position={[1.25, 1.75, -1.5]} rotation={[0, -0.35, 0]}>
          <mesh>
            <planeGeometry args={[1.3, 1.95]} />
            <meshBasicMaterial map={pan} toneMapped={false} />
          </mesh>
          <pointLight
            position={[0, 0, 0.6]}
            color="#5ce1ff"
            intensity={6}
            distance={4}
          />
        </group>
      ) : null}
      <pointLight
        position={[-1.2, 2, -1]}
        color="#4dabf7"
        intensity={4}
        distance={4}
      />
      {children}
    </Lienzo>
  );
};
