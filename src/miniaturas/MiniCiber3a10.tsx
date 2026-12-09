import React, { useMemo } from "react";
import * as THREE from "three";
import { Lienzo, type Camara } from "../kit/three/Lienzo";
import { Humanoide, type Aspecto, type V3 } from "../kit/three/Humanoide";
import { CELEBRA, PIENSA, SENALA_FRENTE } from "../kit/three/poses";
import { Puerta } from "../kit/three/Escenario";
import { useLadrillo, useAdoquin, usePasto, Arbol } from "../kit/three/Ciudad";
import { azar } from "../kit/three/Espacio";
import { Poster } from "./Poster";

// Miniaturas póster de Ciberseguridad #3 a #10 (escena 3D con contorno + título de máximo 3 palabras).

const TINTA = "#14110f";

const useTex = (w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

const Pos: React.FC<{ p: V3; r?: number; s?: number; children: React.ReactNode }> = ({ p, r = 0, s = 1, children }) => (
  <group position={p} rotation={[0, r, 0]} scale={s}>
    {children}
  </group>
);

const Caja: React.FC<{ a: V3; p?: V3; c: string; r?: V3; e?: number; m?: number }> = ({ a, p = [0, 0, 0], c, r = [0, 0, 0], e = 0, m = 0.1 }) => (
  <mesh castShadow receiveShadow position={p} rotation={r}>
    <boxGeometry args={a} />
    <meshStandardMaterial color={c} roughness={0.55} metalness={m} emissive={e ? c : "#000"} emissiveIntensity={e} />
  </mesh>
);

const Escena: React.FC<{ cam: Camara; fondo: string; piso?: string; luz?: V3; children: React.ReactNode }> = ({ cam, fondo, piso, luz = [3, 6, 5], children }) => (
  <Lienzo cam={cam} fondo={fondo} ambiente={0.3} luz={{ pos: luz, intensidad: 4 }} contorno={0.004}>
    {piso ? (
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={piso} roughness={0.9} />
      </mesh>
    ) : null}
    {children}
  </Lienzo>
);

const LADRON: Aspecto = { piel: "#c68b59", torso: "#212529", brazos: "#212529", pantalon: "#343a40", zapatos: "#111", cabello: "#111", peinado: "corto" };

/* ---------- #3 · Candado del navegador ---------- */

const Candado: React.FC = () => (
  <group>
    <Caja a={[1.1, 0.9, 0.42]} c="#f2b705" m={0.6} />
    <mesh castShadow position={[0, 0.45, 0]}>
      <torusGeometry args={[0.36, 0.09, 16, 40, Math.PI]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.85} roughness={0.25} />
    </mesh>
    {[-0.36, 0.36].map((x) => (
      <mesh key={x} castShadow position={[x, 0.45, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.2, 16]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.85} roughness={0.25} />
      </mesh>
    ))}
    <mesh position={[0, 0.06, 0.215]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
      <meshStandardMaterial color={TINTA} />
    </mesh>
    <Caja a={[0.07, 0.2, 0.02]} p={[0, -0.08, 0.215]} c={TINTA} />
  </group>
);

const Navegador: React.FC = () => {
  const barra = useTex(1024, 128, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 1024, 128);
    g.font = "bold 64px sans-serif";
    g.textBaseline = "middle";
    g.fillStyle = "#212529";
    g.fillText("banco-segur", 40, 66);
    const w = g.measureText("banco-segur").width;
    g.fillStyle = "#e03131";
    g.fillText("0", 40 + w, 66);
    g.fillStyle = "#212529";
    g.fillText(".com", 40 + w + g.measureText("0").width, 66);
  });
  const pagina = useTex(800, 1000, (g) => {
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 0, 800, 1000);
    g.fillStyle = "#0b3d91";
    g.fillRect(0, 0, 800, 170);
    g.fillStyle = "#fff";
    g.font = "bold 92px sans-serif";
    g.fillText("BANCO", 60, 118);
    g.font = "bold 46px sans-serif";
    ["Usuario", "Contraseña"].forEach((t, i) => {
      g.fillStyle = "#fff";
      g.fillText(t, 80, 300 + i * 220);
      g.fillStyle = "#e9ecef";
      g.fillRect(80, 330 + i * 220, 640, 100);
    });
    g.fillStyle = "#fab005";
    g.fillRect(80, 790, 640, 120);
    g.fillStyle = TINTA;
    g.font = "bold 64px sans-serif";
    g.fillText("ENTRAR", 285, 873);
  });
  return (
    <group>
      <Caja a={[2.7, 3.5, 0.12]} c="#212529" />
      <Caja a={[2.6, 0.5, 0.05]} p={[0, 1.45, 0.07]} c="#495057" />
      {["#fa5252", "#fab005", "#40c057"].map((c, i) => (
        <mesh key={c} position={[-1.12 + i * 0.17, 1.45, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.03, 16]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
      <mesh position={[0.28, 1.45, 0.1]}>
        <planeGeometry args={[1.95, 0.3]} />
        <meshStandardMaterial map={barra} />
      </mesh>
      <mesh position={[0, -0.27, 0.065]}>
        <planeGeometry args={[2.5, 2.85]} />
        <meshStandardMaterial map={pagina} roughness={0.7} />
      </mesh>
    </group>
  );
};

export const Ciber3Escena: React.FC = () => (
  <Escena cam={{ pos: [0.3, 2.9, 7.4], mira: [0.1, 2.55, 0], fov: 40 }} fondo="#0b7285" piso="#c2410c">
    <Pos p={[0, 2.1, -0.3]}>
      <Navegador />
    </Pos>
    <Pos p={[1.45, 0, -0.1]} r={-0.7}>
      <Humanoide pose={PIENSA} aspecto={LADRON} />
    </Pos>
    <Pos p={[-0.35, 0.75, 0.6]} r={0.25} s={1.35}>
      <Candado />
    </Pos>
  </Escena>
);

/* ---------- #4 · La llamada ---------- */

const Auricular: React.FC = () => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.025, 0.025, 0.2, 12]} />
      <meshStandardMaterial color="#c92a2a" />
    </mesh>
    {[-0.1, 0.1].map((y) => (
      <mesh key={y} castShadow position={[0.03, y, 0]}>
        <sphereGeometry args={[0.045, 14, 10]} />
        <meshStandardMaterial color="#c92a2a" />
      </mesh>
    ))}
  </group>
);

const TelefonoRetro: React.FC = () => (
  <group>
    <Caja a={[0.62, 0.2, 0.5]} p={[0, 0.1, 0]} c="#c92a2a" />
    <Caja a={[0.5, 0.12, 0.38]} p={[0, 0.24, -0.02]} r={[-0.25, 0, 0]} c="#e03131" />
    <mesh castShadow position={[0, 0.31, 0.1]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
      <cylinderGeometry args={[0.15, 0.15, 0.03, 32]} />
      <meshStandardMaterial color="#f8f9fa" />
    </mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 1.6 + 0.6;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.105, 0.33 + Math.sin(a) * 0.025, 0.1 + Math.sin(a) * 0.1]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 12]} />
          <meshStandardMaterial color={TINTA} />
        </mesh>
      );
    })}
    {/* auricular sobre la horquilla */}
    <group position={[0, 0.42, -0.05]}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.6, 14]} />
        <meshStandardMaterial color="#c92a2a" />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <Caja key={x} a={[0.14, 0.1, 0.18]} p={[x, -0.02, 0]} c="#c92a2a" />
      ))}
    </group>
  </group>
);

const Tarjeta: React.FC<{ nombre: string; color: string; letra: string }> = ({ nombre, color, letra }) => {
  const t = useTex(640, 300, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 640, 300);
    g.fillStyle = color;
    g.beginPath();
    g.arc(130, 150, 95, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.font = "bold 110px sans-serif";
    g.textAlign = "center";
    g.fillText(letra, 130, 190);
    g.textAlign = "left";
    g.fillStyle = TINTA;
    g.font = "bold 64px sans-serif";
    g.fillText(nombre, 250, 135);
    g.fillStyle = "#e03131";
    g.beginPath();
    g.arc(290, 205, 36, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#fff";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(270, 190);
    g.lineTo(310, 222);
    g.moveTo(310, 190);
    g.lineTo(270, 222);
    g.stroke();
    g.fillStyle = "#868e96";
    g.font = "bold 40px sans-serif";
    g.fillText("hackeada", 340, 220);
  });
  return (
    <group>
      <Caja a={[1.32, 0.64, 0.05]} c="#e9ecef" />
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.26, 0.59]} />
        <meshStandardMaterial map={t} />
      </mesh>
    </group>
  );
};

const CHAVO: Aspecto = { piel: "#d9a27a", torso: "#1971c2", brazos: "#1971c2", pantalon: "#343a40", zapatos: "#f1f3f5", cabello: "#3b2414", peinado: "copete" };

export const Ciber4Escena: React.FC = () => (
  <Escena cam={{ pos: [0, 2.3, 5.6], mira: [0, 2.0, 0], fov: 40 }} fondo="#5f3dc4" piso="#8a5a2b">
    {/* escritorio */}
    <Caja a={[2.2, 0.07, 0.9]} p={[0, 0.78, 0.4]} c="#6b3e1f" />
    {[-1, 1].map((x) => [-0.0, 0.8].map((z) => <Caja key={`${x}${z}`} a={[0.07, 0.78, 0.07]} p={[x, 0.39, z]} c="#4a2a14" />))}
    <Pos p={[0.7, 0.815, 0.55]} r={-0.35} s={1.2}>
      <TelefonoRetro />
    </Pos>
    <Pos p={[-0.15, 0, -0.35]} r={0.15}>
      <Humanoide pose={PIENSA} aspecto={CHAVO} enManoD={<Auricular />} />
    </Pos>
    <Pos p={[-0.85, 2.3, -0.7]} r={0.25} s={0.85}>
      <Tarjeta nombre="Obama" color="#1c7ed6" letra="O" />
    </Pos>
    <Pos p={[0.8, 2.45, -0.9]} r={-0.25} s={0.85}>
      <Tarjeta nombre="Elon Musk" color="#495057" letra="E" />
    </Pos>
    <Pos p={[-0.95, 1.5, -0.5]} r={0.3} s={0.85}>
      <Tarjeta nombre="Apple" color="#2b8a3e" letra="A" />
    </Pos>
  </Escena>
);

/* ---------- #5 · Enigma ---------- */

const FILAS = [9, 8, 9];

const Enigma: React.FC = () => {
  const r = azar(5);
  return (
    <group>
      {/* caja de madera */}
      <Caja a={[1.7, 0.36, 1.35]} p={[0, 0.18, 0]} c="#7c4a21" />
      <Caja a={[1.56, 0.02, 1.2]} p={[0, 0.365, 0]} c="#1f1f1f" />
      {/* tapa abierta hacia atrás */}
      <group position={[0, 0.36, -0.675]} rotation={[-1.95, 0, 0]}>
        <Caja a={[1.7, 0.06, 1.0]} p={[0, 0, 0.5]} c="#7c4a21" />
        <Caja a={[1.4, 0.01, 0.8]} p={[0, -0.035, 0.5]} c="#a47148" />
      </group>
      {/* teclado */}
      {FILAS.map((n, f) =>
        Array.from({ length: n }, (_, i) => {
          const x = (i - (n - 1) / 2) * 0.16;
          const z = 0.4 - f * 0.15;
          return (
            <group key={`${f}-${i}`} position={[x, 0.4, z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.055, 0.055, 0.06, 18]} />
                <meshStandardMaterial color="#f8f9fa" />
              </mesh>
              <mesh position={[0, -0.03, 0]}>
                <cylinderGeometry args={[0.062, 0.062, 0.02, 18]} />
                <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
              </mesh>
            </group>
          );
        }),
      )}
      {/* tablero de lámparas */}
      {FILAS.map((n, f) =>
        Array.from({ length: n }, (_, i) => {
          const x = (i - (n - 1) / 2) * 0.16;
          const z = -0.08 - f * 0.13;
          const luz = r() < 0.18;
          return (
            <mesh key={`l${f}-${i}`} position={[x, 0.385, z]}>
              <cylinderGeometry args={[0.05, 0.05, 0.02, 18]} />
              <meshStandardMaterial color={luz ? "#ffd43b" : "#495057"} emissive={luz ? "#ffd43b" : "#000"} emissiveIntensity={luz ? 1.6 : 0} />
            </mesh>
          );
        }),
      )}
      {/* rotores */}
      {[-0.22, 0, 0.22].map((x, i) => (
        <group key={x} position={[x, 0.44, -0.52]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.12, 24]} />
            <meshStandardMaterial color={["#f1e3c3", "#e9c46a", "#f1e3c3"][i]} roughness={0.4} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.155, 0.155, 0.04, 12]} />
            <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* tablero de clavijas al frente */}
      <Caja a={[1.5, 0.26, 0.02]} p={[0, 0.17, 0.685]} c="#212529" />
      {Array.from({ length: 13 }, (_, i) => (
        <group key={i}>
          {[0.22, 0.12].map((y) => (
            <mesh key={y} position={[-0.66 + i * 0.11, y, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.02, 10]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {[[-0.44, 0.11], [0.0, 0.33], [0.22, 0.55]].map(([a, b], i) => (
        <mesh key={i} castShadow position={[(a + b) / 2, 0.17, 0.72]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[(b - a) / 2, 0.016, 8, 24, Math.PI]} />
          <meshStandardMaterial color={["#e03131", "#1c7ed6", "#2b8a3e"][i]} />
        </mesh>
      ))}
    </group>
  );
};

export const Ciber5Escena: React.FC = () => {
  const r = azar(9);
  return (
    <Escena cam={{ pos: [0, 2.7, 2.9], mira: [0, 1.05, -0.4], fov: 42 }} fondo="#0b3d2e" piso="#1b4332" luz={[2, 6, 3]}>
      <Caja a={[3.4, 0.06, 2.6]} p={[0, 0.03, 0]} c="#7f1d1d" />
      {Array.from({ length: 6 }, (_, i) => (
        <Caja key={i} a={[0.5, 0.006, 0.68]} p={[(i % 2 ? 1 : -1) * (1.25 + r() * 0.2), 0.065 + i * 0.004, -0.8 + i * 0.35]} r={[0, r() - 0.5, 0]} c="#f1e3c3" />
      ))}
      <Enigma />
    </Escena>
  );
};

/* ---------- #6 · Doble llave ---------- */

const Llave: React.FC<{ color?: string }> = ({ color = "#f2b705" }) => (
  <group>
    <mesh castShadow>
      <torusGeometry args={[0.16, 0.05, 14, 32]} />
      <meshStandardMaterial color={color} metalness={0.75} roughness={0.25} />
    </mesh>
    <mesh castShadow position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.035, 0.66, 14]} />
      <meshStandardMaterial color={color} metalness={0.75} roughness={0.25} />
    </mesh>
    {[0.58, 0.7].map((x) => (
      <Caja key={x} a={[0.06, 0.12, 0.05]} p={[x, -0.08, 0]} c={color} m={0.75} />
    ))}
  </group>
);

const Celular: React.FC<{ codigo?: string }> = ({ codigo = "482 913" }) => {
  const t = useTex(400, 800, (g) => {
    g.fillStyle = "#0b1d3a";
    g.fillRect(0, 0, 400, 800);
    g.fillStyle = "#adb5bd";
    g.font = "bold 34px sans-serif";
    g.textAlign = "center";
    g.fillText("Tu código", 200, 300);
    g.fillStyle = "#51cf66";
    g.font = "bold 84px monospace";
    g.fillText(codigo, 200, 410);
  });
  return (
    <group>
      <Caja a={[0.42, 0.82, 0.05]} c="#111" m={0.4} />
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[0.38, 0.76]} />
        <meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

const Cerrojo: React.FC<{ y: number; teclado?: boolean }> = ({ y, teclado }) => (
  <group position={[0.36, y, 0.06]}>
    <Caja a={[0.22, 0.3, 0.04]} c="#e9c46a" m={0.8} />
    {teclado ? (
      Array.from({ length: 9 }, (_, i) => <Caja key={i} a={[0.045, 0.045, 0.02]} p={[-0.06 + (i % 3) * 0.06, 0.07 - Math.floor(i / 3) * 0.06, 0.03]} c="#212529" />)
    ) : (
      <>
        <mesh position={[0, 0.03, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
          <meshStandardMaterial color={TINTA} />
        </mesh>
        <Caja a={[0.02, 0.07, 0.02]} p={[0, -0.03, 0.025]} c={TINTA} />
      </>
    )}
  </group>
);

const Pared: React.FC<{ z?: number }> = ({ z = -0.08 }) => {
  const ladrillo = useLadrillo([5, 5]);
  return (
    <mesh receiveShadow position={[0, 2.5, z]}>
      <planeGeometry args={[8, 5]} />
      <meshStandardMaterial map={ladrillo} roughness={0.9} />
    </mesh>
  );
};

const PisoAdoquin: React.FC = () => {
  const ad = useAdoquin([6, 6]);
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 1.5]}>
      <planeGeometry args={[8, 4]} />
      <meshStandardMaterial map={ad} roughness={0.85} />
    </mesh>
  );
};

export const Ciber6Escena: React.FC = () => (
  <Escena cam={{ pos: [0.2, 2.0, 5.3], mira: [0, 1.75, 0], fov: 40 }} fondo="#1864ab" piso="#495057">
    <Pared />
    <PisoAdoquin />
    <Pos p={[0, 0, 0]} s={1.25}>
      <Puerta color="#c92a2a" />
      <Cerrojo y={1.35} />
      <Cerrojo y={0.85} teclado />
    </Pos>
    <Pos p={[-0.75, 1.15, 1.3]} r={0.4}>
      <group rotation={[0.2, 0, 0.5]} scale={1.3}>
        <Llave />
      </group>
    </Pos>
    <Pos p={[0.6, 1.05, 1.45]} r={-0.3}>
      <group rotation={[0, 0, -0.15]} scale={1.25}>
        <Celular />
      </group>
    </Pos>
  </Escena>
);

/* ---------- #7 · La llave bajo el tapete ---------- */

const Tapete: React.FC = () => {
  const t = useTex(800, 480, (g) => {
    g.fillStyle = "#b07d3a";
    g.fillRect(0, 0, 800, 480);
    const r = azar(3);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = r() < 0.5 ? "#9a6a2c" : "#c99450";
      g.fillRect(r() * 800, r() * 480, 3, 8);
    }
    g.strokeStyle = "#5c3a12";
    g.lineWidth = 18;
    g.strokeRect(30, 30, 740, 420);
    g.fillStyle = "#5c3a12";
    g.font = "bold 92px sans-serif";
    g.textAlign = "center";
    g.fillText("BIENVENIDO", 400, 275);
  });
  return (
    <group>
      <Caja a={[1.5, 0.035, 0.9]} p={[0, 0.018, 0]} c="#b07d3a" />
      <mesh position={[0, 0.037, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.48, 0.88]} />
        <meshStandardMaterial map={t} roughness={1} />
      </mesh>
    </group>
  );
};

const Etiqueta: React.FC = () => {
  const t = useTex(500, 260, (g) => {
    g.fillStyle = "#fff4d6";
    g.fillRect(0, 0, 500, 260);
    g.fillStyle = "#e03131";
    g.font = "bold 128px monospace";
    g.textAlign = "center";
    g.fillText("123456", 250, 175);
  });
  return (
    <group>
      <Caja a={[0.5, 0.012, 0.26]} c="#fff4d6" />
      <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.48, 0.24]} />
        <meshStandardMaterial map={t} />
      </mesh>
    </group>
  );
};

const Maceta: React.FC = () => (
  <group>
    <mesh castShadow position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.24, 0.17, 0.44, 24]} />
      <meshStandardMaterial color="#c2410c" />
    </mesh>
    {[[0, 0.62, 0, 0.3], [0.14, 0.78, 0.05, 0.2], [-0.13, 0.74, -0.04, 0.22]].map(([x, y, z, s], i) => (
      <mesh key={i} castShadow position={[x, y, z]}>
        <sphereGeometry args={[s, 18, 14]} />
        <meshStandardMaterial color="#2b8a3e" roughness={0.8} />
      </mesh>
    ))}
  </group>
);

export const Ciber7Escena: React.FC = () => (
  <Escena cam={{ pos: [0.1, 2.4, 3.3], mira: [0, 0.6, 0.3], fov: 42 }} fondo="#3d5a80" piso="#495057" luz={[2.5, 5, 4]}>
    <Pared z={-0.1} />
    <PisoAdoquin />
    <Pos p={[0, 0, -0.05]} s={1.15}>
      <Puerta color="#2b8a3e" />
    </Pos>
    <Pos p={[1.05, 0, 0.15]}>
      <Maceta />
    </Pos>
    <Pos p={[0, 0, 0.75]}>
      <Tapete />
    </Pos>
    <Pos p={[-0.05, 0.05, 0.8]} r={0.35}>
      <group rotation={[Math.PI / 2, 0, 0]} scale={0.8}>
        <Llave />
      </group>
    </Pos>
    <Pos p={[0.3, 0.05, 1.02]} r={-0.15}>
      <Etiqueta />
    </Pos>
  </Escena>
);

/* ---------- #8 · El castillo ---------- */

const Muro: React.FC<{ largo: number; alto: number }> = ({ largo, alto }) => (
  <group>
    <Caja a={[largo, alto, 0.6]} p={[0, alto / 2, 0]} c="#868e96" />
    {Array.from({ length: Math.floor(largo / 0.4) }, (_, i) =>
      i % 2 ? null : <Caja key={i} a={[0.3, 0.28, 0.6]} p={[-largo / 2 + 0.2 + i * 0.4, alto + 0.14, 0]} c="#868e96" />,
    )}
  </group>
);

const Torre: React.FC = () => (
  <group>
    <mesh castShadow receiveShadow position={[0, 1.6, 0]}>
      <cylinderGeometry args={[0.6, 0.65, 3.2, 24]} />
      <meshStandardMaterial color="#6c757d" roughness={0.8} />
    </mesh>
    <mesh castShadow position={[0, 3.75, 0]}>
      <coneGeometry args={[0.78, 1.3, 24]} />
      <meshStandardMaterial color="#c92a2a" />
    </mesh>
    <Caja a={[0.16, 0.36, 0.05]} p={[0, 2.4, 0.62]} c={TINTA} />
    <mesh castShadow position={[0, 4.6, 0]}>
      <cylinderGeometry args={[0.015, 0.015, 0.5, 8]} />
      <meshStandardMaterial color="#343a40" />
    </mesh>
    <Caja a={[0.34, 0.2, 0.01]} p={[0.17, 4.75, 0]} c="#ffd43b" />
  </group>
);

const GUARDIA: Aspecto = { piel: "#d9a27a", torso: "#1864ab", brazos: "#1864ab", pantalon: "#212529", zapatos: "#111", cabello: "#3b2414", peinado: "corto" };
const VISITANTE: Aspecto = { piel: "#c68b59", torso: "#5f3dc4", brazos: "#5f3dc4", pantalon: "#212529", zapatos: "#111", cabello: "#111", peinado: "corto" };

export const Ciber8Escena: React.FC = () => {
  const pasto = usePasto();
  return (
    <Escena cam={{ pos: [1.2, 3.8, 11], mira: [0, 3.3, 0], fov: 42 }} fondo="#1971c2" luz={[4, 7, 5]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={pasto} roughness={0.95} />
      </mesh>
      {/* foso */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.9]}>
        <planeGeometry args={[9, 1.1]} />
        <meshStandardMaterial color="#1c7ed6" roughness={0.2} metalness={0.3} />
      </mesh>
      <Pos p={[-1.0, 0, 0]}>
        <Muro largo={1.25} alto={2.3} />
      </Pos>
      <Pos p={[1.0, 0, 0]}>
        <Muro largo={1.25} alto={2.3} />
      </Pos>
      <Caja a={[0.8, 0.7, 0.6]} p={[0, 1.95, 0]} c="#868e96" />
      <Caja a={[0.8, 1.6, 0.1]} p={[0, 0.8, -0.2]} c="#1a1a1a" />
      <Pos p={[-1.75, 0, 0]}>
        <Torre />
      </Pos>
      <Pos p={[1.75, 0, 0]}>
        <Torre />
      </Pos>
      {/* puente levadizo bajado */}
      <Caja a={[0.8, 0.08, 1.6]} p={[0, 0.06, 1.05]} c="#8a5a2b" />
      {[-0.38, 0.38].map((x) => (
        <mesh key={x} castShadow position={[x, 1.05, 0.62]} rotation={[0.82, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 2.1, 6]} />
          <meshStandardMaterial color="#343a40" />
        </mesh>
      ))}
      <Pos p={[0.1, 0.1, 0.4]} r={0.3}>
        <Humanoide pose={CELEBRA} aspecto={GUARDIA} />
      </Pos>
      <Pos p={[0.15, 0.1, 1.55]} r={Math.PI - 0.2}>
        <Humanoide pose={SENALA_FRENTE} aspecto={VISITANTE} />
      </Pos>
      <Pos p={[-2.7, 0, 2.2]}>
        <Arbol />
      </Pos>
      <Pos p={[2.8, 0, 2.6]}>
        <Arbol />
      </Pos>
    </Escena>
  );
};

/* ---------- #9 · El gusano ---------- */

const Monitor: React.FC<{ roto: boolean }> = ({ roto }) => (
  <group>
    <Caja a={[0.62, 0.12, 0.5]} p={[0, 0.06, 0]} c="#d6c7a1" />
    <Caja a={[0.56, 0.48, 0.5]} p={[0, 0.39, -0.02]} c="#d6c7a1" />
    <Caja a={[0.42, 0.36, 0.02]} p={[0, 0.4, 0.235]} c={roto ? "#fa5252" : "#40c057"} e={1.2} />
    <Caja a={[0.6, 0.04, 0.2]} p={[0, 0.02, 0.42]} c="#ced4da" />
  </group>
);

const NODOS: [number, number][] = [
  [-1.2, -2.6], [0.6, -2.4], [1.5, -1.2], [-0.5, -1.0], [-1.6, 0.2], [0.4, 0.3], [1.5, 1.2], [-0.8, 1.5],
];
const ROTOS = [1, 3, 4];
const ENLACES: [number, number][] = [[0, 1], [1, 2], [0, 3], [1, 3], [3, 4], [3, 5], [2, 5], [5, 6], [4, 7], [5, 7]];

const Cable: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz);
  return (
    <mesh position={[(a[0] + b[0]) / 2, 0.03, (a[1] + b[1]) / 2]} rotation={[Math.PI / 2, 0, -Math.atan2(dx, dz)]}>
      <cylinderGeometry args={[0.025, 0.025, l, 8]} />
      <meshStandardMaterial color="#22b8cf" emissive="#22b8cf" emissiveIntensity={0.9} />
    </mesh>
  );
};

const Gusano: React.FC = () => (
  <group>
    {Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      const x = -t * 0.9;
      const z = Math.sin(t * Math.PI * 2) * 0.12;
      const s = 0.13 - t * 0.06;
      return (
        <mesh key={i} castShadow position={[x, s, z]}>
          <sphereGeometry args={[s, 18, 14]} />
          <meshStandardMaterial color={i % 2 ? "#82c91e" : "#5c940d"} />
        </mesh>
      );
    })}
    {[-0.06, 0.06].map((z) => (
      <group key={z} position={[0.07, 0.19, z]}>
        <mesh>
          <sphereGeometry args={[0.04, 12, 10]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
        <mesh position={[0.03, 0, 0]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color={TINTA} />
        </mesh>
      </group>
    ))}
  </group>
);

export const Ciber9Escena: React.FC = () => (
  <Escena cam={{ pos: [0, 4.4, 4.3], mira: [0, 0.2, -0.9], fov: 44 }} fondo="#0b1d3a" piso="#1c2541" luz={[3, 7, 4]}>
    {ENLACES.map(([a, b], i) => (
      <Cable key={i} a={NODOS[a]} b={NODOS[b]} />
    ))}
    {NODOS.map(([x, z], i) => (
      <Pos key={i} p={[x, 0, z]} r={-0.2 + (i % 3) * 0.2}>
        <Monitor roto={ROTOS.includes(i)} />
      </Pos>
    ))}
    <Pos p={[0.3, 0, 1.0]} r={2.4} s={1.4}>
      <Gusano />
    </Pos>
  </Escena>
);

/* ---------- #10 · La montaña de correos ---------- */

const useSobreTex = (texto?: string) =>
  useTex(512, 340, (g) => {
    g.fillStyle = texto ? "#ffd43b" : "#f8f9fa";
    g.fillRect(0, 0, 512, 340);
    g.strokeStyle = texto ? "#e67700" : "#adb5bd";
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(256, 190);
    g.lineTo(512, 0);
    g.stroke();
    if (texto) {
      g.fillStyle = TINTA;
      g.font = "bold 54px sans-serif";
      g.textAlign = "center";
      g.fillText(texto, 256, 290);
    }
  });

const Sobre: React.FC<{ map: THREE.Texture; color: string }> = ({ map, color }) => (
  <group>
    <Caja a={[0.5, 0.33, 0.02]} c={color} />
    <mesh position={[0, 0, 0.011]}>
      <planeGeometry args={[0.5, 0.33]} />
      <meshStandardMaterial map={map} roughness={0.8} />
    </mesh>
  </group>
);

const Lupa: React.FC = () => (
  <group>
    <mesh castShadow>
      <torusGeometry args={[0.42, 0.06, 16, 48]} />
      <meshStandardMaterial color={TINTA} roughness={0.4} />
    </mesh>
    <mesh>
      <circleGeometry args={[0.41, 40]} />
      <meshStandardMaterial color="#a5d8ff" transparent opacity={0.25} roughness={0.05} />
    </mesh>
    <mesh castShadow position={[0.46, -0.46, 0]} rotation={[0, 0, Math.PI / 4]}>
      <cylinderGeometry args={[0.06, 0.07, 0.6, 16]} />
      <meshStandardMaterial color="#c92a2a" />
    </mesh>
  </group>
);

export const Ciber10Escena: React.FC = () => {
  const normal = useSobreTex();
  const tuyo = useSobreTex("tu@correo.com");
  const sobres = useMemo(() => {
    const r = azar(21);
    return Array.from({ length: 150 }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 2.2;
      const y = Math.max(0.05, (2.2 - d) * 0.75) * (0.6 + r() * 0.5);
      return { p: [Math.cos(a) * d, y, Math.sin(a) * d - 0.5] as V3, rot: [r() * 3, r() * 3, r() * 3] as V3 };
    });
  }, []);
  return (
    <Escena cam={{ pos: [0, 2.8, 4.3], mira: [0, 1.5, -0.3], fov: 42 }} fondo="#c92a2a" piso="#7f1d1d" luz={[3, 6, 4]}>
      {sobres.map((s, i) => (
        <group key={i} position={s.p} rotation={s.rot}>
          <Sobre map={normal} color="#f8f9fa" />
        </group>
      ))}
      <group position={[0.1, 1.75, 0.45]} rotation={[-0.25, 0.1, 0.08]} scale={1.9}>
        <Sobre map={tuyo} color="#ffd43b" />
      </group>
      <pointLight position={[0.1, 2.1, 1.3]} color="#ffd43b" intensity={2.5} distance={3} />
      <group position={[0.3, 1.6, 0.8]} rotation={[-0.25, 0, 0]} scale={0.75}>
        <Lupa />
      </group>
    </Escena>
  );
};

/* ---------- Pósters ---------- */

export const MiniCiber3: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={<Ciber3Escena />}
    lineas={[
      { t: "NO TE", color: "#14110f", size: 170, franja: "#ffd43b", giro: -5 },
      { t: "FÍES", color: "#ff6b6b", size: 240, giro: -3 },
    ]}
  />
);

export const MiniCiber4: React.FC = () => (
  <Poster
    acento="#ff6b6b"
    fondo={<Ciber4Escena />}
    lineas={[
      { t: "SOLO", color: "#14110f", size: 170, franja: "#ff6b6b", giro: -5 },
      { t: "LLAMÓ", color: "#ffd43b", size: 230, giro: -3 },
    ]}
  />
);

export const MiniCiber5: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={<Ciber5Escena />}
    lineas={[
      { t: "ROTA POR", color: "#14110f", size: 150, franja: "#ffd43b", giro: -5 },
      { t: "REPETIR", color: "#ff6b6b", size: 200, giro: -3 },
    ]}
  />
);

export const MiniCiber6: React.FC = () => (
  <Poster
    acento="#51cf66"
    fondo={<Ciber6Escena />}
    lineas={[
      { t: "DOBLE", color: "#14110f", size: 170, franja: "#51cf66", giro: -5 },
      { t: "LLAVE", color: "#ffd43b", size: 230, giro: -3 },
    ]}
  />
);

export const MiniCiber7: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={<Ciber7Escena />}
    lineas={[
      { t: "¿LA", color: "#14110f", size: 170, franja: "#ffd43b", giro: -5 },
      { t: "TUYA?", color: "#ff6b6b", size: 240, giro: -3 },
    ]}
  />
);

export const MiniCiber8: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={<Ciber8Escena />}
    lineas={[
      { t: "UN SOLO", color: "#14110f", size: 160, franja: "#ffd43b", giro: -5 },
      { t: "CLIC", color: "#ff6b6b", size: 250, giro: -3 },
    ]}
  />
);

export const MiniCiber9: React.FC = () => (
  <Poster
    acento="#94d82d"
    fondo={<Ciber9Escena />}
    lineas={[
      { t: "SE LE", color: "#14110f", size: 170, franja: "#94d82d", giro: -5 },
      { t: "ESCAPÓ", color: "#ff6b6b", size: 210, giro: -3 },
    ]}
  />
);

export const MiniCiber10: React.FC = () => (
  <Poster
    acento="#ffd43b"
    fondo={<Ciber10Escena />}
    lineas={[
      { t: "BÚSCATE", color: "#14110f", size: 150, franja: "#ffd43b", giro: -5 },
      { t: "AQUÍ", color: "#ffd43b", size: 250, giro: -3 },
    ]}
  />
);
