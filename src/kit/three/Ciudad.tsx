import React, { useMemo } from "react";
import * as THREE from "three";

// Utilería urbana con detalle (para usar con contorno de tinta y sombras):
// edificio clásico de ladrillo, edificio moderno de vidrio, torre de reloj, faroles, botes, setos, jardineras,
// banca, árbol, pasto podado en franjas y caminos de adoquín. Todo hecho con piezas de Three.js.

const tex = (w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void, repetir?: [number, number]) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetir) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repetir);
  }
  return t;
};

/** Ladrillo con juntas y variación de tono. */
export const useLadrillo = (repetir: [number, number] = [4, 3]) =>
  useMemo(
    () =>
      tex(
        256,
        256,
        (g) => {
          g.fillStyle = "#d9cbb7";
          g.fillRect(0, 0, 256, 256);
          const tonos = ["#a63d2a", "#b4472f", "#963625", "#bd5236", "#8f3322"];
          let k = 0;
          for (let y = 0; y < 256; y += 16) {
            const off = (y / 16) % 2 ? 16 : 0;
            for (let x = -32 + off; x < 256; x += 32) {
              g.fillStyle = tonos[k++ % tonos.length];
              g.fillRect(x + 1, y + 1, 30, 14);
            }
          }
        },
        repetir,
      ),
    [repetir[0], repetir[1]],
  );

/** Pasto podado en franjas. */
export const usePasto = () =>
  useMemo(
    () =>
      tex(
        256,
        256,
        (g) => {
          for (let i = 0; i < 8; i++) {
            g.fillStyle = i % 2 ? "#2b8a3e" : "#37b24d";
            g.fillRect(i * 32, 0, 32, 256);
          }
        },
        [10, 10],
      ),
    [],
  );

/** Adoquín gris en espiga simple. */
export const useAdoquin = (repetir: [number, number] = [2, 14]) =>
  useMemo(
    () =>
      tex(
        128,
        128,
        (g) => {
          g.fillStyle = "#868e96";
          g.fillRect(0, 0, 128, 128);
          for (let y = 0; y < 128; y += 16)
            for (let x = (y / 16) % 2 ? -16 : 0; x < 128; x += 32) {
              g.fillStyle = (x + y) % 64 ? "#adb5bd" : "#ced4da";
              g.fillRect(x + 1, y + 1, 30, 14);
            }
        },
        repetir,
      ),
    [repetir[0], repetir[1]],
  );

const Mat: React.FC<{ c: string; r?: number; m?: number }> = ({ c, r = 0.7, m = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} />
);
const Vidrio: React.FC<{ luz?: boolean }> = ({ luz = false }) => (
  <meshPhysicalMaterial
    color={luz ? "#ffe066" : "#1c3d5a"}
    roughness={0.05}
    metalness={0.2}
    clearcoat={1}
    emissive={luz ? "#fab005" : "#000000"}
    emissiveIntensity={luz ? 0.6 : 0}
  />
);

/** Ventana 3D: marco, vidrio, travesaño, alféizar y dintel. */
export const Ventana: React.FC<{ w?: number; h?: number; luz?: boolean; marco?: string }> = ({
  w = 0.5,
  h = 0.75,
  luz = false,
  marco = "#f1f3f5",
}) => (
  <group>
    <mesh position={[0, 0, 0.01]}>
      <boxGeometry args={[w, h, 0.02]} />
      <Vidrio luz={luz} />
    </mesh>
    {[
      [0, h / 2, w + 0.06, 0.05],
      [0, -h / 2, w + 0.06, 0.05],
      [0, 0, w, 0.03],
    ].map(([x, y, ww, hh], i) => (
      <mesh key={i} castShadow position={[x, y, 0.04]}>
        <boxGeometry args={[ww, hh, 0.06]} />
        <Mat c={marco} r={0.5} />
      </mesh>
    ))}
    {[-w / 2, 0, w / 2].map((x, i) => (
      <mesh key={`v${i}`} castShadow position={[x, 0, 0.04]}>
        <boxGeometry args={[i === 1 ? 0.03 : 0.05, h, 0.06]} />
        <Mat c={marco} r={0.5} />
      </mesh>
    ))}
    {/* alféizar y dintel de piedra */}
    <mesh castShadow position={[0, -h / 2 - 0.06, 0.08]}>
      <boxGeometry args={[w + 0.2, 0.06, 0.16]} />
      <Mat c="#e9ecef" />
    </mesh>
    <mesh castShadow position={[0, h / 2 + 0.08, 0.05]}>
      <boxGeometry args={[w + 0.16, 0.1, 0.1]} />
      <Mat c="#dee2e6" />
    </mesh>
  </group>
);

/** Columna clásica: base, fuste y capitel. */
export const Columna: React.FC<{ alto?: number }> = ({ alto = 2.6 }) => (
  <group>
    <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
      <boxGeometry args={[0.36, 0.16, 0.36]} />
      <Mat c="#e9ecef" />
    </mesh>
    <mesh castShadow position={[0, alto / 2, 0]}>
      <cylinderGeometry args={[0.12, 0.14, alto - 0.3, 20]} />
      <Mat c="#f8f9fa" r={0.5} />
    </mesh>
    <mesh castShadow position={[0, alto - 0.08, 0]}>
      <boxGeometry args={[0.36, 0.14, 0.36]} />
      <Mat c="#e9ecef" />
    </mesh>
  </group>
);

/** Reloj de carátula (para frontón o torre). */
export const Reloj: React.FC<{ r?: number }> = ({ r = 0.32 }) => {
  const t = useMemo(
    () =>
      tex(256, 256, (g) => {
        g.fillStyle = "#fffdf5";
        g.beginPath();
        g.arc(128, 128, 124, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#212529";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          g.fillRect(128 + Math.cos(a) * 100 - 4, 128 + Math.sin(a) * 100 - 4, 8, 8);
        }
        g.strokeStyle = "#212529";
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(128, 128);
        g.lineTo(128, 50);
        g.moveTo(128, 128);
        g.lineTo(180, 140);
        g.stroke();
      }),
    [],
  );
  return (
    <group>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 1.12, r * 1.12, 0.06, 40]} />
        <Mat c="#343a40" m={0.5} r={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <circleGeometry args={[r, 40]} />
        <meshStandardMaterial map={t} />
      </mesh>
    </group>
  );
};

/** Edificio clásico de ladrillo: ventanas 3D, frontón con reloj, columnas, puerta doble, escalones y barandal. */
export const EdificioClasico: React.FC<{ ancho?: number; pisos?: number }> = ({ ancho = 8, pisos = 2 }) => {
  const ladrillo = useLadrillo([ancho / 1.2, (pisos * 1.6) / 1.2]);
  const alto = pisos * 1.6 + 0.4;
  const frontonGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.2, 0);
    s.lineTo(2.2, 0);
    s.lineTo(0, 1.0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
    g.translate(0, 0, -0.15);
    return g;
  }, []);
  const cols = Math.floor(ancho / 0.9);
  return (
    <group>
      {/* cuerpo */}
      <mesh castShadow receiveShadow position={[0, alto / 2, 0]}>
        <boxGeometry args={[ancho, alto, 1.6]} />
        <meshStandardMaterial map={ladrillo} roughness={0.9} />
      </mesh>
      {/* basamento y cornisas */}
      <mesh castShadow receiveShadow position={[0, 0.2, 0.02]}>
        <boxGeometry args={[ancho + 0.1, 0.4, 1.66]} />
        <Mat c="#ced4da" />
      </mesh>
      {[1.6 + 0.2, alto].map((y, i) => (
        <mesh key={i} castShadow position={[0, y, 0.03]}>
          <boxGeometry args={[ancho + 0.25, i ? 0.22 : 0.12, 1.75]} />
          <Mat c="#f1f3f5" r={0.5} />
        </mesh>
      ))}
      {/* parapeto */}
      <mesh castShadow position={[0, alto + 0.3, 0.6]}>
        <boxGeometry args={[ancho, 0.4, 0.12]} />
        <Mat c="#e9ecef" />
      </mesh>
      {/* ventanas por piso (dejando el centro para el pórtico) */}
      {Array.from({ length: pisos }).map((_, p) =>
        Array.from({ length: cols }).map((_, c) => {
          const x = (c - (cols - 1) / 2) * 0.9;
          if (Math.abs(x) < 1.9) return null;
          return (
            <group key={`${p}-${c}`} position={[x, 1.2 + p * 1.6, 0.8]}>
              <Ventana luz={(p + c) % 5 === 0} />
            </group>
          );
        }),
      )}
      {/* pórtico: escalones, columnas, frontón con reloj */}
      <group position={[0, 0, 0.8]}>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} castShadow receiveShadow position={[0, 0.07 + k * 0.14, 1.1 - k * 0.22]}>
            <boxGeometry args={[4.2 - k * 0.25, 0.14, 0.5]} />
            <Mat c="#ced4da" />
          </mesh>
        ))}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh castShadow position={[sx * 1.95, 0.62, 0.85]} rotation={[0.55, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 1.1, 8]} />
              <Mat c="#212529" m={0.7} r={0.3} />
            </mesh>
            {[0.45, 1.05].map((z) => (
              <mesh key={z} castShadow position={[sx * 1.95, 0.45 + (1.1 - z) * 0.5, z]}>
                <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
                <Mat c="#212529" m={0.7} r={0.3} />
              </mesh>
            ))}
          </group>
        ))}
        {[-1.5, -0.5, 0.5, 1.5].map((x) => (
          <group key={x} position={[x, 0.56, 0.45]}>
            <Columna alto={2.7} />
          </group>
        ))}
        <mesh castShadow position={[0, 3.32, 0.45]}>
          <boxGeometry args={[4.5, 0.22, 0.6]} />
          <Mat c="#f1f3f5" />
        </mesh>
        <mesh castShadow geometry={frontonGeo} position={[0, 3.43, 0.45]}>
          <Mat c="#f8f9fa" r={0.5} />
        </mesh>
        <group position={[0, 3.78, 0.62]}>
          <Reloj r={0.26} />
        </group>
        {/* puerta doble con marco */}
        <group position={[0, 0.56, 0.02]}>
          <mesh castShadow position={[0, 1.05, 0]}>
            <boxGeometry args={[1.3, 2.1, 0.08]} />
            <Mat c="#f1f3f5" />
          </mesh>
          {[-0.29, 0.29].map((x) => (
            <group key={x} position={[x, 0.98, 0.05]}>
              <mesh castShadow>
                <boxGeometry args={[0.54, 1.9, 0.05]} />
                <Mat c="#5c2e14" r={0.5} />
              </mesh>
              <mesh position={[0, 0.45, 0.03]}>
                <boxGeometry args={[0.36, 0.6, 0.01]} />
                <Vidrio />
              </mesh>
              <mesh position={[-Math.sign(x) * 0.18, -0.1, 0.05]}>
                <sphereGeometry args={[0.035, 12, 10]} />
                <Mat c="#fab005" m={0.9} r={0.2} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
      {/* asta con bandera */}
      <group position={[ancho / 2 - 0.6, alto + 0.5, 0.4]}>
        <mesh castShadow position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 1.8, 10]} />
          <Mat c="#adb5bd" m={0.8} r={0.3} />
        </mesh>
        <mesh castShadow position={[0.3, 1.55, 0]}>
          <boxGeometry args={[0.6, 0.36, 0.01]} />
          <Mat c="#e8590c" />
        </mesh>
      </group>
    </group>
  );
};

/** Edificio moderno de vidrio con bandas de ventanas (algunas encendidas). */
export const EdificioModerno: React.FC<{ ancho?: number; alto?: number; color?: string }> = ({ ancho = 3, alto = 6, color = "#495057" }) => {
  const filas = Math.floor(alto / 0.7);
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, alto / 2, 0]}>
        <boxGeometry args={[ancho, alto, 2]} />
        <Mat c={color} r={0.6} />
      </mesh>
      {Array.from({ length: filas }).map((_, i) => (
        <group key={i} position={[0, 0.5 + i * 0.7, 1.01]}>
          <mesh>
            <boxGeometry args={[ancho - 0.2, 0.42, 0.02]} />
            <Vidrio luz={i % 3 === 1} />
          </mesh>
          <mesh castShadow position={[0, -0.26, 0.04]}>
            <boxGeometry args={[ancho, 0.1, 0.1]} />
            <Mat c="#dee2e6" />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, alto + 0.08, 0]}>
        <boxGeometry args={[ancho + 0.1, 0.16, 2.1]} />
        <Mat c="#343a40" />
      </mesh>
    </group>
  );
};

/** Torre de reloj con techo piramidal. */
export const TorreReloj: React.FC<{ alto?: number }> = ({ alto = 6 }) => {
  const ladrillo = useLadrillo([1, 5]);
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, alto / 2, 0]}>
        <boxGeometry args={[1.1, alto, 1.1]} />
        <meshStandardMaterial map={ladrillo} roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, alto + 0.1, 0]}>
        <boxGeometry args={[1.3, 0.2, 1.3]} />
        <Mat c="#f1f3f5" />
      </mesh>
      <mesh castShadow position={[0, alto + 0.75, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.95, 1.2, 4]} />
        <Mat c="#2b5876" r={0.5} />
      </mesh>
      <group position={[0, alto - 0.7, 0.56]}>
        <Reloj r={0.38} />
      </group>
    </group>
  );
};

/** Farol: poste, brazo y linterna encendida. */
export const Farol: React.FC<{ encendido?: boolean }> = ({ encendido = false }) => (
  <group>
    <mesh castShadow position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.1, 0.13, 0.12, 12]} />
      <Mat c="#212529" m={0.6} r={0.4} />
    </mesh>
    <mesh castShadow position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.035, 0.05, 2.3, 10]} />
      <Mat c="#212529" m={0.6} r={0.4} />
    </mesh>
    <mesh castShadow position={[0, 2.45, 0]}>
      <cylinderGeometry args={[0.1, 0.16, 0.25, 6]} />
      <meshStandardMaterial color="#fff3bf" emissive="#ffd43b" emissiveIntensity={encendido ? 1 : 0.3} />
    </mesh>
    <mesh castShadow position={[0, 2.62, 0]}>
      <coneGeometry args={[0.2, 0.14, 6]} />
      <Mat c="#212529" m={0.6} r={0.4} />
    </mesh>
  </group>
);

/** Bote de basura con tapa. */
export const Bote: React.FC<{ color?: string }> = ({ color = "#2b8a3e" }) => (
  <group>
    <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.2, 0.17, 0.7, 18]} />
      <Mat c={color} r={0.5} />
    </mesh>
    <mesh castShadow position={[0, 0.73, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.06, 18]} />
      <Mat c="#343a40" />
    </mesh>
  </group>
);

/** Seto recortado. */
export const Seto: React.FC<{ largo?: number }> = ({ largo = 2 }) => (
  <mesh castShadow receiveShadow position={[0, 0.3, 0]} scale={[1, 1, 1]}>
    <boxGeometry args={[largo, 0.6, 0.5]} />
    <meshStandardMaterial color="#2b8a3e" roughness={0.95} />
  </mesh>
);

/** Jardinera de piedra con flores. */
export const Jardinera: React.FC<{ largo?: number }> = ({ largo = 1.6 }) => (
  <group>
    <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
      <boxGeometry args={[largo, 0.4, 0.6]} />
      <Mat c="#ced4da" />
    </mesh>
    <mesh position={[0, 0.41, 0]}>
      <boxGeometry args={[largo - 0.1, 0.02, 0.5]} />
      <Mat c="#5c3a1e" />
    </mesh>
    {Array.from({ length: Math.floor(largo * 6) }).map((_, i) => (
      <mesh key={i} castShadow position={[-largo / 2 + 0.12 + i * 0.16, 0.48 + (i % 2) * 0.04, (i % 3) * 0.12 - 0.12]}>
        <sphereGeometry args={[0.06, 8, 6]} />
        <Mat c={["#e03131", "#f59f00", "#d6336c", "#ffffff"][i % 4]} r={0.6} />
      </mesh>
    ))}
  </group>
);

/** Árbol con tronco y copa de varias esferas facetadas. */
export const Arbol: React.FC = () => (
  <group>
    <mesh castShadow position={[0, 0.75, 0]}>
      <cylinderGeometry args={[0.1, 0.16, 1.5, 10]} />
      <Mat c="#5c3a1e" />
    </mesh>
    {[
      [0, 1.9, 0, 0.72],
      [0.42, 1.6, 0.1, 0.5],
      [-0.38, 1.62, -0.12, 0.52],
      [0.1, 2.35, -0.1, 0.45],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} castShadow position={[x, y, z]}>
        <icosahedronGeometry args={[r, 1]} />
        <meshStandardMaterial color={i % 2 ? "#2f9e44" : "#2b8a3e"} roughness={0.8} flatShading />
      </mesh>
    ))}
  </group>
);

/** Banca de parque: tablones, respaldo y patas de hierro. */
export const Banca: React.FC = () => (
  <group>
    {[0, 1, 2].map((k) => (
      <mesh key={k} castShadow receiveShadow position={[0, 0.45, -0.12 + k * 0.12]}>
        <boxGeometry args={[1.4, 0.045, 0.1]} />
        <Mat c="#9c6644" r={0.6} />
      </mesh>
    ))}
    {[0, 1].map((k) => (
      <mesh key={`r${k}`} castShadow position={[0, 0.7 + k * 0.14, -0.2]} rotation={[-0.15, 0, 0]}>
        <boxGeometry args={[1.4, 0.09, 0.04]} />
        <Mat c="#9c6644" r={0.6} />
      </mesh>
    ))}
    {[-0.6, 0.6].map((x) => (
      <group key={x} position={[x, 0, -0.05]}>
        <mesh castShadow position={[0, 0.22, 0.12]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <Mat c="#212529" m={0.6} r={0.4} />
        </mesh>
        <mesh castShadow position={[0, 0.4, -0.15]}>
          <boxGeometry args={[0.05, 0.8, 0.05]} />
          <Mat c="#212529" m={0.6} r={0.4} />
        </mesh>
        <mesh castShadow position={[0, 0.6, 0.05]}>
          <boxGeometry args={[0.05, 0.05, 0.38]} />
          <Mat c="#212529" m={0.6} r={0.4} />
        </mesh>
      </group>
    ))}
  </group>
);
