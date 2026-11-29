import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Piezas 3D del encargo: grafeno (que se enrolla en nanotubo), sílice, poliimida, satélite y etiquetas.

export const texto = (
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

/** Etiqueta 3D que siempre mira a la cámara. */
export const Etiqueta3D: React.FC<{
  txt: string;
  pos: [number, number, number];
  tam?: number;
  fondo?: string;
  color?: string;
}> = ({ txt, pos, tam = 0.5, fondo = "#ffffff", color = "#0b1630" }) => {
  const t = useMemo(
    () =>
      texto(512, 128, (g) => {
        g.fillStyle = fondo;
        g.beginPath();
        g.roundRect(6, 6, 500, 116, 40);
        g.fill();
        g.fillStyle = color;
        g.font = "bold 62px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(txt, 256, 68);
      }),
    [txt, fondo, color],
  );
  return (
    <sprite position={pos} scale={[tam, tam / 4, 1]}>
      <spriteMaterial map={t} />
    </sprite>
  );
};

/**
 * Red de grafeno (panal de átomos de carbono). `enrolla` 0 = hoja plana, 1 = nanotubo.
 * Cada átomo es una esfera; cada enlace, un cilindro (todo instanciado).
 */
export const Grafeno: React.FC<{
  filas?: number;
  cols?: number;
  a?: number;
  enrolla?: number;
  colorAtomo?: string;
  colorEnlace?: string;
  brillo?: number;
  radioAtomo?: number;
}> = ({
  filas = 10,
  cols = 16,
  a = 0.14,
  enrolla = 0,
  colorAtomo = "#2b2d35",
  colorEnlace = "#5c6170",
  brillo = 0,
  radioAtomo,
}) => {
  // posiciones planas de una red de panal (zigzag)
  const { plano, enlaces, ancho } = useMemo(() => {
    const pts: [number, number][] = [];
    const idx = new Map<string, number>();
    const dx = Math.sqrt(3) * a;
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const x0 = c * dx + (f % 2 ? dx / 2 : 0);
        const y0 = f * 1.5 * a;
        // dos átomos por celda
        for (const [k, yy] of [
          [0, y0],
          [1, y0 + a],
        ] as [number, number][]) {
          idx.set(`${f},${c},${k}`, pts.length);
          pts.push([x0, yy]);
        }
      }
    }
    const lim = a * 1.05;
    const enl: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < lim) enl.push([i, j]);
      }
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    return {
      plano: pts.map(([x, y]) => [x - cx, y - cy] as [number, number]),
      enlaces: enl,
      ancho: Math.max(...xs) - Math.min(...xs) + dx / 2,
    };
  }, [filas, cols, a]);

  const pos = useMemo(() => {
    const R = ancho / (2 * Math.PI);
    return plano.map(([x, y]) => {
      if (enrolla <= 0.001) return new THREE.Vector3(x, y, 0);
      // enrollar alrededor del eje Y: ángulo proporcional a x
      const ang = (x / ancho) * 2 * Math.PI * enrolla;
      const r = R / Math.max(enrolla, 1e-3);
      return new THREE.Vector3(
        r * Math.sin(ang),
        y,
        r - r * Math.cos(ang) - r * 0,
      );
    });
  }, [plano, enrolla, ancho]);

  const atomos = useRef<THREE.InstancedMesh>(null);
  const barras = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    pos.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      atomos.current!.setMatrixAt(i, m);
    });
    enlaces.forEach(([i, j], k) => {
      const A = pos[i];
      const B = pos[j];
      const d = new THREE.Vector3().subVectors(B, A);
      const l = d.length();
      q.setFromUnitVectors(up, d.clone().normalize());
      m.compose(
        new THREE.Vector3().addVectors(A, B).multiplyScalar(0.5),
        q,
        new THREE.Vector3(1, l, 1),
      );
      barras.current!.setMatrixAt(k, m);
    });
    atomos.current!.instanceMatrix.needsUpdate = true;
    barras.current!.instanceMatrix.needsUpdate = true;
  });
  const rA = radioAtomo ?? a * 0.28;
  return (
    <group>
      <instancedMesh
        ref={atomos}
        args={[undefined, undefined, plano.length]}
        castShadow
      >
        <sphereGeometry args={[rA, 16, 12]} />
        <meshPhysicalMaterial
          color={colorAtomo}
          roughness={0.3}
          clearcoat={0.8}
          emissive={colorAtomo}
          emissiveIntensity={brillo}
        />
      </instancedMesh>
      <instancedMesh ref={barras} args={[undefined, undefined, enlaces.length]}>
        <cylinderGeometry args={[a * 0.08, a * 0.08, 1, 8]} />
        <meshStandardMaterial
          color={colorEnlace}
          roughness={0.5}
          emissive={colorEnlace}
          emissiveIntensity={brillo}
        />
      </instancedMesh>
    </group>
  );
};

/** Frasco con partículas de sílice (esferitas blancas). */
export const FrascoSilice: React.FC<{ n?: number }> = ({ n = 60 }) => {
  const pts = useMemo(() => {
    const out: [number, number, number][] = [];
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.11;
      out.push([Math.cos(ang) * rad, 0.02 + r() * 0.13, Math.sin(ang) * rad]);
    }
    return out;
  }, [n]);
  return (
    <group>
      {pts.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial color="#f1f3f5" roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.26, 24, 1, true]} />
        <meshPhysicalMaterial
          color="#e7f5ff"
          transparent
          opacity={0.25}
          roughness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 24]} />
        <meshStandardMaterial color="#1c7ed6" roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Rollo de película de poliimida (color ámbar, como la cinta Kapton). */
export const RolloPoliimida: React.FC = () => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <mesh>
      <cylinderGeometry args={[0.09, 0.09, 0.32, 28]} />
      <meshPhysicalMaterial
        color="#e8890c"
        roughness={0.25}
        clearcoat={1}
        transmission={0.2}
      />
    </mesh>
    <mesh>
      <cylinderGeometry args={[0.035, 0.035, 0.34, 16]} />
      <meshStandardMaterial color="#dee2e6" />
    </mesh>
    {/* tira desenrollada */}
    <mesh position={[0.05, -0.09, 0.12]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
      <planeGeometry args={[0.32, 0.22]} />
      <meshPhysicalMaterial
        color="#f08c00"
        roughness={0.2}
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
      />
    </mesh>
  </group>
);

/** Satélite: cuerpo dorado (aislante), paneles solares azules y antena. */
export const Satelite: React.FC<{
  cuerpo?: string;
  escudo?: number;
  desgaste?: number;
}> = ({ cuerpo = "#e6b422", escudo = 0, desgaste = 0 }) => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.6, 0.6, 0.8]} />
      <meshPhysicalMaterial
        color={new THREE.Color(cuerpo).lerp(
          new THREE.Color("#6b5a3a"),
          desgaste,
        )}
        metalness={0.45}
        roughness={0.3 + desgaste * 0.5}
        clearcoat={1 - desgaste}
      />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.05, 0, 0]}>
        <mesh position={[-s * 0.3, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
          <meshStandardMaterial color="#adb5bd" metalness={0.8} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.02, 0.6]} />
          <meshStandardMaterial
            color={new THREE.Color("#1c3d7a").lerp(
              new THREE.Color("#4a4a4a"),
              desgaste,
            )}
            metalness={0.6}
            roughness={0.25}
          />
        </mesh>
        {[-0.35, 0, 0.35].map((x) => (
          <mesh key={x} position={[x, 0.012, 0]}>
            <boxGeometry args={[0.01, 0.005, 0.6]} />
            <meshStandardMaterial color="#adb5bd" />
          </mesh>
        ))}
      </group>
    ))}
    <mesh position={[0, 0.45, 0.1]} rotation={[0.4, 0, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.35, 8]} />
      <meshStandardMaterial color="#dee2e6" metalness={0.8} />
    </mesh>
    <mesh position={[0, 0.2, 0.5]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}>
      <sphereGeometry args={[0.25, 24, 12, 0, Math.PI * 2, 0, 0.9]} />
      <meshStandardMaterial
        color="#f1f3f5"
        metalness={0.3}
        roughness={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
    {escudo > 0 ? (
      <mesh scale={[1, 1, 1.25]}>
        <sphereGeometry args={[0.62, 32, 24]} />
        <meshPhysicalMaterial
          color="#66d9e8"
          transparent
          opacity={0.22 * escudo}
          emissive="#3bc9db"
          emissiveIntensity={0.6 * escudo}
          depthWrite={false}
        />
      </mesh>
    ) : null}
  </group>
);
