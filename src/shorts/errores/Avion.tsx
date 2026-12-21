import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import type { V3 } from "../../kit/three/Humanoide";
import { camaraEn } from "../../kit/three/Camara";
import { Arbol } from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #3 · "Un avión se quedó sin combustible por confundir kilos con libras" (Air Canada 143,
// el "Planeador de Gimli", 23 de julio de 1983). Datos: el Boeing 767 necesitaba 22,300 kg de combustible; al calcular
// a mano (los medidores no servían) se usó la densidad en libras por litro (1.77) en vez de kilos por litro (0.8),
// así que subieron 22,300 libras (≈ 10,100 kg, menos de la mitad). A 41,000 pies (≈ 12,500 m) se apagaron los motores;
// planeó hasta la antigua base de Gimli (Manitoba) y aterrizó: 61 pasajeros, ningún muerto.
// Fuentes: FAA Lessons Learned (Air Canada 143, C-GAUN) y archivo de la CBC.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.14× cortada en 7 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: los motores no echan estela (están apagados); el tren baja antes de tocar la pista; la báscula marca lo
// que tiene encima; el combustible sube dentro del tanque y se detiene bajo la marca de lo necesario.

const S = "err3" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const KILOS = "#40c057";
const LIBRAS = "#ff922b";

/* ================= el avión ================= */

const lathe = (pts: [number, number][], seg = 40) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );

const extruir = (pts: [number, number][], grosor: number) => {
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  g.translate(0, 0, -grosor / 2);
  return g;
};

const LARGO = 4.2;
const R_F = 0.3;

/** Jet bimotor (nariz hacia +X). `tren` 0–1 baja el tren de aterrizaje. */
export const Avion: React.FC<{ tren?: number }> = ({ tren = 0 }) => {
  const fus = useMemo(() => {
    const g = lathe([
      [0, 0],
      [0.1, 0.03],
      [0.19, 0.12],
      [0.26, 0.3],
      [0.295, 0.55],
      [R_F, 0.85],
      [R_F, 3.15],
      [0.27, 3.55],
      [0.19, 3.95],
      [0.08, 4.2],
      [0, 4.22],
    ]);
    // eje Y → -X, y centrado: nariz en +LARGO/2
    g.rotateZ(Math.PI / 2);
    g.translate(LARGO / 2, 0, 0);
    return g;
  }, []);
  const ala = useMemo(
    () =>
      extruir(
        [
          [0, 0],
          [-0.55, 2.25],
          [-0.92, 2.25],
          [-1.1, 0],
        ],
        0.05,
      ),
    [],
  );
  const deriva = useMemo(
    () =>
      extruir(
        [
          [0, 0],
          [-0.55, 0.95],
          [-0.85, 0.95],
          [-0.95, 0],
        ],
        0.05,
      ),
    [],
  );
  const estab = useMemo(
    () =>
      extruir(
        [
          [0, 0],
          [-0.3, 0.85],
          [-0.52, 0.85],
          [-0.62, 0],
        ],
        0.035,
      ),
    [],
  );
  const BLANCO = "#f8f9fa";
  const AZUL = "#1c3d99";
  return (
    <group>
      <mesh castShadow receiveShadow geometry={fus}>
        <meshStandardMaterial color={BLANCO} roughness={0.35} />
      </mesh>
      {/* panza azul */}
      <mesh castShadow position={[-0.1, -0.13, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 0.98]}>
        <capsuleGeometry args={[0.24, 2.5, 6, 20]} />
        <meshStandardMaterial color={AZUL} roughness={0.4} />
      </mesh>
      {/* franja roja y ventanillas en ambos lados */}
      {[-1, 1].map((lado) => (
        <group key={lado}>
          <Caja a={[2.9, 0.035, 0.01]} p={[-0.15, 0.02, lado * (R_F + 0.004)]} c="#e03131" />
          {Array.from({ length: 18 }, (_, i) => (
            <mesh key={i} position={[1.15 - i * 0.14, 0.1, lado * (R_F + 0.006)]}>
              <boxGeometry args={[0.055, 0.075, 0.01]} />
              <meshStandardMaterial color="#1b1f3b" roughness={0.2} />
            </mesh>
          ))}
          {/* cabina */}
          <mesh position={[1.82, 0.12, lado * 0.17]} rotation={[0, lado * 0.9, 0]}>
            <boxGeometry args={[0.16, 0.08, 0.01]} />
            <meshStandardMaterial color="#1b1f3b" roughness={0.1} />
          </mesh>
          {/* ala */}
          <group position={[0.55, -0.12, lado * 0.25]} rotation={[lado * Math.PI / 2, 0, 0]}>
            <mesh castShadow receiveShadow geometry={ala}>
              <meshStandardMaterial color="#ced4da" roughness={0.45} />
            </mesh>
          </group>
          {/* motor con pilón */}
          <group position={[0.42, -0.42, lado * 0.95]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.17, 0.15, 0.62, 24]} />
              <meshStandardMaterial color="#e9ecef" roughness={0.3} />
            </mesh>
            <mesh position={[0.312, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.01, 24]} />
              <meshStandardMaterial color="#212529" />
            </mesh>
            <mesh position={[0.31, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.15, 0.025, 8, 24]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.6} roughness={0.3} />
            </mesh>
            <Caja a={[0.4, 0.2, 0.05]} p={[-0.05, 0.17, 0]} c="#ced4da" />
          </group>
          {/* estabilizador horizontal */}
          <group position={[-1.6, 0.08, lado * 0.12]} rotation={[lado * Math.PI / 2, 0, 0]}>
            <mesh castShadow geometry={estab}>
              <meshStandardMaterial color="#ced4da" roughness={0.45} />
            </mesh>
          </group>
          {/* tren principal */}
          {tren > 0 ? (
            <group position={[0.25, -0.28 - 0.25 * tren, lado * 0.5]}>
              <mesh castShadow position={[0, 0.12, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.28, 8]} />
                <meshStandardMaterial color="#868e96" metalness={0.5} />
              </mesh>
              {[-0.09, 0.09].map((x) => (
                <mesh key={x} castShadow position={[x, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.07, 18]} />
                  <meshStandardMaterial color="#212529" />
                </mesh>
              ))}
            </group>
          ) : null}
        </group>
      ))}
      {/* deriva (cola vertical) */}
      <mesh castShadow geometry={deriva} position={[-1.55, 0.2, 0]}>
        <meshStandardMaterial color={AZUL} roughness={0.4} />
      </mesh>
      <mesh position={[-1.95, 0.75, 0]}>
        <boxGeometry args={[0.3, 0.06, 0.06]} />
        <meshStandardMaterial color="#e03131" />
      </mesh>
      {/* tren delantero */}
      {tren > 0 ? (
        <group position={[1.55, -0.26 - 0.25 * tren, 0]}>
          <mesh castShadow position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.26, 8]} />
            <meshStandardMaterial color="#868e96" metalness={0.5} />
          </mesh>
          <mesh castShadow position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.08, 16]} />
            <meshStandardMaterial color="#212529" />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/* ================= cielo con nubes ================= */

const Nubes: React.FC<{ t: number; y: number; vel?: number }> = ({ t, y, vel = 1.2 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const datos = useMemo(() => {
    const r = azar(33);
    return Array.from({ length: 34 }, () => {
      const cx = (r() - 0.5) * 40;
      const cz = -6 + (r() - 0.5) * 14;
      return Array.from({ length: 6 }, () => ({
        x: cx + (r() - 0.5) * 2.2,
        y: y + r() * 0.5,
        z: cz + (r() - 0.5) * 1.6,
        s: 0.6 + r() * 0.8,
      }));
    }).flat();
  }, [y]);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    datos.forEach((d, i) => {
      let x = d.x - t * vel;
      x = ((((x + 20) % 40) + 40) % 40) - 20;
      o.position.set(x, d.y, d.z);
      o.scale.setScalar(d.s);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, datos.length]} receiveShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={1} flatShading />
    </instancedMesh>
  );
};

/** Posición del avión en el gancho (t en s): baja despacio, planeando. */
const posAvion = (t: number): V3 => [0, -0.05 * t, 0];
const ESCALA_AVION = 0.6;

export const Cielo3D: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => (
  <Lienzo cam={cam} fondo="#1971c2" ambiente={0.3} luz={{ pos: [3, 8, 5], intensidad: 4 }} contorno={0.004}>
    <Nubes t={t} y={-5} />
    <group position={posAvion(t)} rotation={[0, 0, -0.05]} scale={ESCALA_AVION}>
      <Avion />
    </group>
  </Lienzo>
);

const CAM_INICIO: Camara = { pos: [8, 6, 4], mira: [0.15, -0.65, -0.3], fov: 42 };

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={124} color={C.yellow}>
      12,000 m
    </Grande>
    <Sub size={50} color={C.ink}>
      …y sin combustible
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [7.4, 5.5, 3.7], mira: [0.15, -0.72, -0.3], fov: 42 }]], s);
  return (
    <>
      <Cielo3D cam={cam} t={s} />
      <Velo alto={540} />
      <TituloGancho />
      <CentroSeguro top={1130}>
        <Pop en={3.3}>
          <Etiqueta fondo={LIBRAS} size={58}>
            ⚖️ kilos ≠ libras
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(3.3 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2–3 · Analogía: la tortillería ================= */

const MOSTRADOR = 1.0;
const H_KG = 0.62; // pila de 10 kg
const H_LB = H_KG * 0.4536; // 10 lb ≈ 4.5 kg

const useTortillaLado = () =>
  useTex(256, 128, (g) => {
    g.fillStyle = "#f2c46d";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#c98a2b";
    g.lineWidth = 2;
    for (let y = 3; y < 128; y += 5) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y + Math.sin(y) * 1.5);
      g.stroke();
    }
  });
const useTortillaTapa = () =>
  useTex(256, 256, (g) => {
    g.fillStyle = "#f2c46d";
    g.fillRect(0, 0, 256, 256);
    const r = azar(12);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(150,80,20,${0.25 + r() * 0.35})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 4 + r() * 10, 3 + r() * 7, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });

const Pila: React.FC<{ h: number; fantasma?: boolean }> = ({ h, fantasma = false }) => {
  const lado = useTortillaLado();
  const tapa = useTortillaTapa();
  if (fantasma)
    return (
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.24, 0.24, h, 40]} />
        <meshBasicMaterial color={KILOS} transparent opacity={0.28} depthWrite={false} />
      </mesh>
    );
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.23, 0.23, h, 40]} />
        <meshStandardMaterial attach="material-0" map={lado} roughness={0.8} />
        <meshStandardMaterial attach="material-1" map={tapa} roughness={0.8} />
        <meshStandardMaterial attach="material-2" map={tapa} roughness={0.8} />
      </mesh>
    </group>
  );
};

/** Báscula digital: base, plato y pantalla que mira a la cámara. */
const Bascula: React.FC<{ lectura: string }> = ({ lectura }) => {
  const tex = useTexLetras(320, 120, (g) => {
    g.fillStyle = "#0b3d2e";
    g.fillRect(0, 0, 320, 120);
    g.fillStyle = "#69db7c";
    g.font = `700 74px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText(lectura, 160, 86);
  });
  return (
    <group>
      <Caja a={[0.7, 0.1, 0.6]} p={[0, 0.05, 0]} c="#c92a2a" />
      <mesh castShadow receiveShadow position={[0, 0.115, -0.02]}>
        <cylinderGeometry args={[0.3, 0.3, 0.025, 40]} />
        <meshStandardMaterial color="#ced4da" metalness={0.6} roughness={0.25} />
      </mesh>
      <group position={[0, 0.07, 0.305]} rotation={[-0.35, 0, 0]}>
        <Caja a={[0.46, 0.15, 0.03]} c="#212529" />
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.42, 0.12]} />
          <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
};

const Tortilleria: React.FC<{ cam: Camara; encoge: number; comparar: number }> = ({ cam, encoge, comparar }) => {
  const letrero = useTexLetras(900, 220, (g) => {
    g.fillStyle = "#c2410c";
    g.fillRect(0, 0, 900, 220);
    g.fillStyle = "#fff3bf";
    g.font = `400 150px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("TORTILLERÍA", 450, 165);
  });
  const azulejo = useTex(256, 256, (g) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#f59f00" : "#1971c2";
        g.fillRect(i * 64, j * 64, 64, 64);
        g.fillStyle = "#fff3bf";
        g.beginPath();
        g.arc(i * 64 + 32, j * 64 + 32, 12, 0, Math.PI * 2);
        g.fill();
      }
  });
  azulejo.wrapS = azulejo.wrapT = THREE.RepeatWrapping;
  azulejo.repeat.set(6, 2);
  const h = H_KG + (H_LB - H_KG) * encoge;
  return (
    <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [-2, 5, 4], intensidad: 4 }} contorno={0.004}>
      {/* pared y letrero */}
      <mesh receiveShadow position={[0, 1.8, -0.75]}>
        <planeGeometry args={[6, 3.6]} />
        <meshStandardMaterial color="#e8590c" roughness={0.8} />
      </mesh>
      <mesh position={[0.15, 2.2, -0.73]}>
        <planeGeometry args={[1.3, 0.32]} />
        <meshStandardMaterial map={letrero} />
      </mesh>
      {/* mostrador */}
      <Caja a={[3.4, 0.06, 1.0]} p={[0, MOSTRADOR - 0.03, -0.2]} c="#8a4b20" />
      <mesh receiveShadow position={[0, (MOSTRADOR - 0.06) / 2, 0.301]}>
        <planeGeometry args={[3.4, MOSTRADOR - 0.06]} />
        <meshStandardMaterial map={azulejo} roughness={0.5} />
      </mesh>
      <Caja a={[3.4, MOSTRADOR - 0.06, 0.98]} p={[0, (MOSTRADOR - 0.06) / 2, -0.2]} c="#1864ab" />
      {/* báscula con la pila que te dieron */}
      <group position={[0.05 - 0.38 * comparar, MOSTRADOR, -0.1]}>
        <Bascula lectura={encoge > 0.5 ? "10.0 lb" : "10.0 kg"} />
        <group position={[0, 0.13, -0.02]}>
          <Pila h={h} />
          {encoge > 0 ? <Pila h={H_KG} fantasma /> : null}
        </group>
      </group>
      {/* la pila que pediste (aparece al comparar) */}
      {comparar > 0 ? (
        <group position={[0.62, MOSTRADOR, -0.1]} scale={comparar}>
          <Caja a={[0.5, 0.02, 0.5]} p={[0, 0.01, 0]} c="#e9ecef" />
          <group position={[0, 0.02, 0]}>
            <Pila h={H_KG} />
          </group>
        </group>
      ) : null}
      {/* papel de estraza */}
      <Caja a={[0.5, 0.01, 0.4]} p={[-1.0, MOSTRADOR + 0.005, -0.2]} r={[0, 0.3, 0]} c="#d9a066" />
    </Lienzo>
  );
};

const CAM_TORT: Camara = { pos: [0.5, 2.3, 5.0], mira: [0.3, 1.3, -0.1], fov: 40 };

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.5, 2.4, 5.4], mira: [0.3, 1.32, -0.1], fov: 40 }], [DUR.q2, CAM_TORT]], s);
  const encoge = suave((s - 2.55) / 0.45);
  return (
    <>
      <Tortilleria cam={cam} encoge={encoge} comparar={0} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.8}>
          <Etiqueta fondo={KILOS} size={56}>
            pides: 10 kilos
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1158}>
        <Pop en={2.55}>
          <Etiqueta fondo={LIBRAS} size={56}>
            te dan: 10 libras
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.8 * 30)} volume={0.28} />
      <Sfx src="whoosh.wav" at={Math.round(2.55 * 30)} volume={0.22} />
      <Sfx src="pop.wav" at={Math.round(2.6 * 30)} volume={0.28} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const comparar = suave(s / 0.4);
  const cam = camaraEn([[0, CAM_TORT], [DUR.q3, { pos: [0.5, 2.25, 4.8], mira: [0.3, 1.3, -0.1], fov: 40 }]], s);
  return (
    <>
      <Tortilleria cam={cam} encoge={1} comparar={comparar} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <div style={{ display: "flex", gap: 20 }}>
          <Etiqueta fondo={LIBRAS} size={50}>
            10 lb ≈ 4.5 kg
          </Etiqueta>
          <Etiqueta fondo={KILOS} size={50}>
            10 kg
          </Etiqueta>
        </div>
      </CentroSeguro>
      <CentroSeguro top={1158}>
        <Pop en={1.05}>
          <Etiqueta fondo="#ffffff" size={56}>
            ½ menos de la mitad
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="boom.wav" at={Math.round(1.05 * 30)} volume={0.2} />
    </>
  );
};

/* ================= 4–5 · El tanque de combustible ================= */

const R_T = 0.7;
const H_T = 1.4;
const BASE_T = 0.45;

const Tanque: React.FC<{ cam: Camara; nivel: number; meta?: boolean }> = ({ cam, nivel, meta = true }) => {
  const letrero = useTexLetras(512, 128, (g) => {
    g.fillStyle = "#fcc419";
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#14110f";
    g.font = `400 72px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("COMBUSTIBLE", 256, 92);
  });
  const h = Math.max(0.01, H_T * nivel);
  return (
    <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [-2.5, 5, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#495057" roughness={0.9} />
      </mesh>
      {/* patas y tapas */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return <Caja key={i} a={[0.08, BASE_T, 0.08]} p={[Math.cos(a) * 0.45, BASE_T / 2, Math.sin(a) * 0.45]} c="#212529" />;
      })}
      <mesh castShadow position={[0, BASE_T, 0]}>
        <cylinderGeometry args={[R_T + 0.06, R_T + 0.06, 0.08, 40]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, BASE_T + H_T + 0.15, 0]}>
        <cylinderGeometry args={[R_T + 0.06, R_T + 0.06, 0.24, 40]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* combustible */}
      <mesh position={[0, BASE_T + 0.04 + h / 2, 0]}>
        <cylinderGeometry args={[R_T - 0.03, R_T - 0.03, h, 40]} />
        <meshStandardMaterial color="#f59f00" emissive="#e8590c" emissiveIntensity={0.25} roughness={0.3} />
      </mesh>
      {/* vidrio */}
      <mesh position={[0, BASE_T + 0.04 + H_T / 2, 0]}>
        <cylinderGeometry args={[R_T, R_T, H_T, 40, 1, true]} />
        <meshStandardMaterial color="#d0ebff" transparent opacity={0.22} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* marcas */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[0, BASE_T + 0.04 + (H_T * (i + 1)) / 10, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R_T + 0.005, 0.006, 4, 40, 0.7]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {/* meta: lo que se necesitaba */}
      {meta ? (
        <mesh position={[0, BASE_T + 0.04 + H_T * 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R_T + 0.02, 0.022, 8, 48]} />
          <meshBasicMaterial color={KILOS} />
        </mesh>
      ) : null}
      {/* letrero */}
      <mesh position={[0, BASE_T + H_T + 0.15, R_T + 0.065]}>
        <planeGeometry args={[0.8, 0.2]} />
        <meshStandardMaterial map={letrero} />
      </mesh>
      {/* manguera */}
      <mesh castShadow position={[0.45, BASE_T + H_T + 0.42, -0.1]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.045, 0.045, 0.5, 12]} />
        <meshStandardMaterial color="#212529" />
      </mesh>
    </Lienzo>
  );
};

const CAM_TANQUE: Camara = { pos: [0.3, 3.0, 8.4], mira: [0.17, 0.6, 0], fov: 38 };

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_TANQUE], [DUR.q4, { pos: [0.3, 2.9, 8.0], mira: [0.17, 0.6, 0], fov: 38 }]], s);
  return (
    <>
      <Tanque cam={cam} nivel={0} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.8}>
          <Etiqueta fondo={C.yellow} size={58}>
            error de conversión
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1050}>
        <Pop en={2.3}>
          <Etiqueta fondo={KILOS} size={46}>
            ✔ 1 litro = 0.8 kilos
          </Etiqueta>
        </Pop>
        <div style={{ height: 16 }} />
        <Pop en={3.1}>
          <Etiqueta fondo={LIBRAS} size={46}>
            ✖ usaron 1.77 (libras)
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.8 * 30)} volume={0.28} />
      <Sfx src="ding.wav" at={Math.round(2.3 * 30)} volume={0.22} />
      <Sfx src="boom.wav" at={Math.round(3.1 * 30)} volume={0.2} />
    </>
  );
};

const NIVEL_REAL = 0.4536 * 0.98;

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_TANQUE], [DUR.q5, { pos: [0.3, 2.9, 8.0], mira: [0.17, 0.6, 0], fov: 38 }]], s);
  const nivel = NIVEL_REAL * suave((s - 1.0) / 2.3);
  return (
    <>
      <Tanque cam={cam} nivel={nivel} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.7}>
          <Etiqueta fondo={KILOS} size={50}>
            necesitaba 22,300 kg
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1050}>
        <Pop en={3.3}>
          <Etiqueta fondo={LIBRAS} size={46}>
            subieron 22,300 lb
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={4.0}>
          <Etiqueta fondo="#ffffff" size={46}>
            = solo 10,100 kg
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.7 * 30)} volume={0.28} />
      <Sfx src="whoosh.wav" at={Math.round(1.0 * 30)} volume={0.18} />
      <Sfx src="pop.wav" at={Math.round(3.3 * 30)} volume={0.28} />
      <Sfx src="boom.wav" at={Math.round(4.0 * 30)} volume={0.2} />
    </>
  );
};

/* ================= 6 · Aterriza planeando ================= */

const useCampoTex = () =>
  useTex(512, 512, (g) => {
    const r = azar(17);
    const col = ["#2f9e44", "#5c940d", "#f59f00", "#2b8a3e", "#e67700", "#74b816"];
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        g.fillStyle = col[Math.floor(r() * col.length)];
        g.fillRect(i * 64, j * 64, 64, 64);
        g.strokeStyle = "rgba(0,0,0,0.15)";
        g.lineWidth = 2;
        for (let k = 6; k < 64; k += 8) {
          g.beginPath();
          g.moveTo(i * 64, j * 64 + k);
          g.lineTo(i * 64 + 64, j * 64 + k);
          g.stroke();
        }
      }
  });

const usePistaTex = () =>
  useTex(128, 1024, (g) => {
    g.fillStyle = "#343a40";
    g.fillRect(0, 0, 128, 1024);
    g.fillStyle = "#f8f9fa";
    for (let y = 20; y < 1024; y += 80) g.fillRect(60, y, 8, 44);
    g.fillRect(6, 0, 6, 1024);
    g.fillRect(116, 0, 6, 1024);
  });

const T_TOCA = 4.0;
const Y_TOCA = 0.39; // altura del avión (escala 0.6) con el tren tocando el piso
/** Trayectoria de aterrizaje: el avión avanza a +X y baja hasta la pista (y del tren ≈ 0.53). */
const posAterriza = (t: number): V3 => {
  const x = -9 + t * 2.4;
  const k = clamp01(t / T_TOCA);
  const y = Y_TOCA + 3.2 * (1 - k) * (1 - k);
  return [x, y, 0];
};

const Aterriza: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => {
  const campo = useCampoTex();
  const pista = usePistaTex();
  campo.wrapS = campo.wrapT = THREE.RepeatWrapping;
  campo.repeat.set(4, 4);
  const p = posAterriza(t);
  const cabeceo = 0.1 * (1 - suave((t - T_TOCA + 0.6) / 0.9));
  return (
    <Lienzo cam={cam} fondo="#4dabf7" ambiente={0.3} luz={{ pos: [4, 9, 6], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={campo} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <planeGeometry args={[1.6, 40]} />
        <meshStandardMaterial map={pista} roughness={0.8} />
      </mesh>
      {[
        [-3, -3.5],
        [2, -4],
        [6, -3.2],
        [-6, 3.5],
        [4, 4.2],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={0.8}>
          <Arbol />
        </group>
      ))}
      <group position={p} rotation={[0, 0, cabeceo]} scale={ESCALA_AVION}>
        <Avion tren={suave((t - 0.8) / 0.8)} />
      </group>
    </Lienzo>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const p = posAterriza(Math.min(s, 5));
  const cam: Camara = {
    pos: [p[0] + 6.5, p[1] + 2.6, 5.2],
    mira: [p[0] + 0.15, p[1] - 0.45, -0.3],
    fov: 42,
  };
  return (
    <>
      <Aterriza cam={cam} t={s} />
      <Velo alto={460} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={48}>
          🔇 motores apagados
        </Etiqueta>
        <div style={{ height: 14 }} />
        <Pop en={2.8}>
          <Etiqueta fondo="#74c0fc" size={48}>
            🛬 aterrizó planeando
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <CentroSeguro top={1080}>
        <Pop en={4.2}>
          <Etiqueta fondo={KILOS} size={50}>
            61 pasajeros · 0 muertos
          </Etiqueta>
        </Pop>
        <div
          style={{
            marginTop: 16,
            fontFamily: MONO,
            fontSize: 25,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
            textAlign: "center",
          }}
        >
          Air Canada 143 (23 jul 1983) · Fuentes: FAA, CBC
        </div>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(T_TOCA * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(4.2 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 7 · Cierre en bucle ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const cam = camaraEn([[0, { pos: [9.6, 7.2, 4.8], mira: [0.15, -0.6, -0.3], fov: 42 }], [fin, CAM_INICIO]], s);
  const fuera = suave((s - 2.4) / 0.45);
  return (
    <>
      <Cielo3D cam={cam} t={s - fin} />
      <Velo alto={540} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#94d82d" size={58}>
            ✅ revisa las unidades
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={1130}>
          <Pop en={1.2}>
            <div style={{ display: "flex", gap: 18 }}>
              <Etiqueta fondo={KILOS} size={52}>
                kg
              </Etiqueta>
              <Etiqueta fondo="#ffffff" size={52}>
                ≠
              </Etiqueta>
              <Etiqueta fondo={LIBRAS} size={52}>
                lb
              </Etiqueta>
            </div>
          </Pop>
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(1.2 * 30)} volume={0.25} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho avión sin combustible 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía tortillería 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía menos de la mitad 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto factor equivocado 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo tanque a la mitad 3D", voz: "q5", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo aterriza planeando 3D", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR3 = linea(S, ESCENAS).total;

export const AvionCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={LIBRAS} musica="music-tension.wav" />
);
