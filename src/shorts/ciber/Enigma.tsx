import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Centro, Corto, type EscenaCorta, linea, Sub } from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import {
  Humanoide,
  mezclaPose,
  type Aspecto,
} from "../../kit/three/Humanoide";
import { DE_PIE, PIENSA, SENALA_FRENTE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { useLadrillo } from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, mirarA } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "./Llamada";
import duraciones from "../../voz-duraciones.json";

// "La máquina "imposible" cayó por un saludo y el clima" — Enigma y el texto conocido (cribs) en Bletchley Park.
// Datos: los mensajes repetían frases predecibles (partes del clima "WETTER", saludos); Enigma nunca cifraba
// una letra como sí misma, lo que permitía descartar posiciones. Defensa: no seas predecible.
// Coherencia: la Enigma a escala ×5 sobre la mesa (la hoja y el lápiz también ×5); lo escrito mira a la cámara;
// la operadora mira la bombe que toca; la palabra adivinada nunca coincide letra a letra en la posición buena.

const S = "ciber5" as const;
const DUR = duraciones[S] as Record<string, number>;
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const SIN_CONTORNO = { outlineParameters: { visible: false } };

/* ---------------- la máquina Enigma ---------------- */

// Fila de adelante (cerca de quien teclea) a la de atrás, como en la máquina real.
const TECLADO = ["PYXCVBNML", "ASDFGHJK", "QWERTZUIO"];

const letraTex = (l: string, fondo: string, tinta: string) => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = fondo;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = tinta;
  g.font = "bold 78px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(l, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const useLetras = (fondo: string, tinta: string) =>
  useMemo(() => {
    const m: Record<string, THREE.Texture> = {};
    for (const l of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") m[l] = letraTex(l, fondo, tinta);
    return m;
  }, [fondo, tinta]);

/** Rotor con muescas en el borde (para que se note el giro). Eje a lo largo de X. */
const Rotor: React.FC<{ giro: number; color: string }> = ({ giro, color }) => (
  <group rotation={[giro, 0, 0]}>
    <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.14, 0.14, 0.12, 24]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.155, 0.155, 0.04, 26]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <Caja
          key={i}
          a={[0.125, 0.03, 0.03]}
          p={[0, Math.cos(a) * 0.14, Math.sin(a) * 0.14]}
          r={[a, 0, 0]}
          c="#5c3a1e"
        />
      );
    })}
  </group>
);

/**
 * Enigma (escala ×5: 1.7 m de ancho). Teclado al frente (+Z), lámparas detrás y tres rotores al fondo.
 * `giro` = ángulo del rotor rápido; `tecla` = letra hundida; `luz` = lámpara encendida (nunca la misma letra).
 */
export const MaquinaEnigma: React.FC<{
  giro?: number;
  tecla?: string;
  luz?: string;
}> = ({ giro = 0.4, tecla, luz }) => {
  const teclas = useLetras("#f8f9fa", "#14110f");
  const apagadas = useLetras("#495057", "#ced4da");
  const encendidas = useLetras("#ffd43b", "#5c3a1e");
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
      {TECLADO.map((fila, f) =>
        fila.split("").map((l, i) => {
          const x = (i - (fila.length - 1) / 2) * 0.16;
          const z = 0.4 - f * 0.15;
          const hundida = l === tecla ? -0.025 : 0;
          return (
            <group key={l} position={[x, 0.4 + hundida, z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.055, 0.055, 0.06, 18]} />
                <meshStandardMaterial color="#f8f9fa" />
              </mesh>
              <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.05, 20]} />
                <meshStandardMaterial map={teclas[l]} userData={SIN_CONTORNO} />
              </mesh>
              <mesh position={[0, -0.03 - hundida, 0]}>
                <cylinderGeometry args={[0.062, 0.062, 0.02, 18]} />
                <meshStandardMaterial
                  color="#adb5bd"
                  metalness={0.7}
                  roughness={0.3}
                />
              </mesh>
            </group>
          );
        }),
      )}
      {/* tablero de lámparas */}
      {TECLADO.map((fila, f) =>
        fila.split("").map((l, i) => {
          const x = (i - (fila.length - 1) / 2) * 0.16;
          const z = -0.08 - f * 0.13;
          const on = l === luz;
          return (
            <group key={`l${l}`} position={[x, 0.385, z]}>
              <mesh>
                <cylinderGeometry args={[0.05, 0.05, 0.02, 18]} />
                <meshStandardMaterial
                  color={on ? "#ffd43b" : "#343a40"}
                  emissive={on ? "#ffd43b" : "#000"}
                  emissiveIntensity={on ? 1.4 : 0}
                />
              </mesh>
              <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.045, 20]} />
                <meshStandardMaterial
                  map={on ? encendidas[l] : apagadas[l]}
                  emissive={on ? "#ffffff" : "#000"}
                  emissiveMap={on ? encendidas[l] : undefined}
                  emissiveIntensity={on ? 1.2 : 0}
                  userData={SIN_CONTORNO}
                />
              </mesh>
            </group>
          );
        }),
      )}
      {/* rotores: el de la derecha gira más rápido */}
      {[-0.22, 0, 0.22].map((x, i) => (
        <group key={x} position={[x, 0.44, -0.52]}>
          <Rotor
            giro={giro / [26 * 26, 26, 1][i]}
            color={["#f1e3c3", "#e9c46a", "#f1e3c3"][i]}
          />
        </group>
      ))}
      {/* tablero de clavijas al frente */}
      <Caja a={[1.5, 0.26, 0.02]} p={[0, 0.17, 0.685]} c="#212529" />
      {Array.from({ length: 13 }, (_, i) => (
        <group key={i}>
          {[0.22, 0.12].map((y) => (
            <mesh
              key={y}
              position={[-0.66 + i * 0.11, y, 0.7]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.018, 0.018, 0.02, 10]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {[
        [-0.44, 0.11],
        [0.0, 0.33],
        [0.22, 0.55],
      ].map(([a, b], i) => (
        <mesh
          key={i}
          castShadow
          position={[(a + b) / 2, 0.17, 0.72]}
          rotation={[0, 0, Math.PI]}
        >
          <torusGeometry args={[(b - a) / 2, 0.016, 8, 24, Math.PI]} />
          <meshStandardMaterial color={["#e03131", "#1c7ed6", "#2b8a3e"][i]} />
        </mesh>
      ))}
    </group>
  );
};

/** Mesa con la Enigma tecleando: cada `cada` segundos se hunde una tecla y se enciende otra lámpara. */
const MesaTeclea: React.FC<{
  cam: Camara;
  s: number;
  claro: string;
  cifrado: string;
  cada?: number;
  children?: React.ReactNode;
}> = ({ cam, s, claro, cifrado, cada = 0.42, children }) => {
  const k = Math.floor(s / cada);
  const fase = s / cada - k;
  const activa = fase < 0.7;
  const i = k % claro.length;
  const giro = (k + clamp01(fase / 0.15)) * ((Math.PI * 2) / 26);
  return (
    <Lienzo
      cam={cam}
      fondo="#0b3d2e"
      ambiente={0.3}
      luz={{ pos: [2, 6, 3], intensidad: 4 }}
      contorno={0.004}
    >
      <MesaFondo />
      <MaquinaEnigma
        giro={giro}
        tecla={activa ? claro[i] : undefined}
        luz={activa ? cifrado[i] : undefined}
      />
      {children}
    </Lienzo>
  );
};

const MesaFondo: React.FC = () => {
  const r = azar(9);
  return (
    <group>
      <Caja a={[8, 0.1, 6]} p={[0, -0.05, 0]} c="#6b3e1f" />
      <Caja a={[3.4, 0.01, 2.6]} p={[0, 0.005, 0]} c="#7f1d1d" />
      {Array.from({ length: 6 }, (_, i) => (
        <Caja
          key={i}
          a={[0.5, 0.004, 0.68]}
          p={[
            (i % 2 ? 1 : -1) * (1.3 + r() * 0.2),
            0.012 + i * 0.002,
            -0.9 + i * 0.32,
          ]}
          r={[0, r() - 0.5, 0]}
          c="#f1e3c3"
        />
      ))}
      <mesh receiveShadow position={[0, 2, -3]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#0b3d2e" roughness={0.9} />
      </mesh>
    </group>
  );
};

/* ---------------- 2D ---------------- */

const ZIG_IZQ = "polygon(0 0, 52% 0, 46% 30%, 55% 55%, 47% 80%, 53% 100%, 0 100%)";
const ZIG_DER =
  "polygon(52% 0, 100% 0, 100% 100%, 53% 100%, 47% 80%, 55% 55%, 46% 30%)";

/** Sello "IMPOSIBLE" que se parte en dos (`roto` 0..1). */
const Sello: React.FC<{ roto: number }> = ({ roto }) => {
  const caja = (clip: string, lado: number) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: clip,
        translate: `${lado * roto * 60}px ${roto * roto * 140}px`,
        rotate: `${lado * roto * 9}deg`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 118,
          color: "#ff4d4d",
          border: "12px solid #ff4d4d",
          borderRadius: 22,
          padding: "0 34px",
          background: "#14110fcc",
          letterSpacing: 4,
        }}
      >
        IMPOSIBLE
      </div>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 250,
        height: 200,
        rotate: "-7deg",
      }}
    >
      {caja(ZIG_IZQ, -1)}
      {caja(ZIG_DER, 1)}
    </div>
  );
};

/* ---------------- 1 · Gancho ---------------- */

const CAM_INICIO: Camara = { pos: [0, 2.45, 3.7], mira: [0, 0.3, -0.05], fov: 42 };
const CRACK = 2.2;

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_INICIO],
      [DUR.q1 + 0.2, { pos: [0, 2.0, 2.85], mira: [0, 0.3, 0], fov: 42 }],
    ],
    s,
  );
  const roto = clamp01((s - CRACK) / 0.6);
  return (
    <>
      <MesaTeclea cam={cam} s={s + 0.3} claro="WETTER" cifrado="QZRMBW" />
      <Velo alto={560} />
      <Sello roto={roto} />
      <Centro top={1380}>
        <div style={{ display: "flex", gap: 24 }}>
          <Pop en={2.5}>
            <Etiqueta fondo="#ffffff" size={66}>
              👋 un saludo
            </Etiqueta>
          </Pop>
          <Pop en={3.4}>
            <Etiqueta fondo="#ffd43b" size={66}>
              ☀️ el clima
            </Etiqueta>
          </Pop>
        </div>
        <Sub size={40} color={C.ink}>
          Enigma · Segunda Guerra Mundial
        </Sub>
      </Centro>
      <Sfx src="boom.wav" at={Math.round(CRACK * 30)} volume={0.35} />
      <Sfx src="pop.wav" at={Math.round(2.5 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(3.4 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía: el crucigrama gigante ---------------- */

const COLS = 7;
const FILAS_C = 13;
const CELDA = 0.22;
const FILA_PAL = 6;
const PALABRA = "CLIMA";
const ALTO_BASE = 0.35;
const RELLENO = "SOLTAREMNUBICADOPRESAVIENTONORTELUZ";

/** Casillas negras fijas (la fila de la palabra queda libre hasta la columna 4; la 5 la cierra). */
const NEGRAS = (() => {
  const r = azar(21);
  const set = new Set<string>();
  for (let f = 0; f < FILAS_C; f++)
    for (let c = 0; c < COLS; c++) {
      if (f === FILA_PAL) {
        if (c === 5) set.add(`${f}-${c}`);
        continue;
      }
      if (r() < 0.17) set.add(`${f}-${c}`);
    }
  return set;
})();
const BLANCAS = FILAS_C * COLS - NEGRAS.size;

/** Segundo en que se llena cada casilla (en la frase 3): primero la palabra, luego en cadena. */
const tLlena = (f: number, c: number) => {
  if (f === FILA_PAL && c < PALABRA.length) return 0.3 + c * 0.16;
  const d = Math.abs(f - FILA_PAL) + Math.max(0, c - 4);
  return 1.25 + d * 0.16 + ((f * 7 + c * 3) % 5) * 0.03;
};

const Crucigrama: React.FC<{ s3: number }> = ({ s3 }) => {
  const W = COLS * CELDA;
  const H = FILAS_C * CELDA;
  // estado = cuántas casillas ya tienen letra (cambia la textura solo cuando cambia)
  const llenas: string[] = [];
  for (let f = 0; f < FILAS_C; f++)
    for (let c = 0; c < COLS; c++)
      if (!NEGRAS.has(`${f}-${c}`) && s3 >= tLlena(f, c)) llenas.push(`${f}-${c}`);
  const clave = llenas.join(",");
  const tex = useMemo(() => {
    const px = 90;
    const cv = document.createElement("canvas");
    cv.width = COLS * px;
    cv.height = FILAS_C * px;
    const g = cv.getContext("2d")!;
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const k of llenas) {
      const [f, c] = k.split("-").map(Number);
      const esPal = f === FILA_PAL && c < PALABRA.length;
      g.fillStyle = esPal ? "#ffd43b" : "#d3f9d8";
      g.fillRect(c * px + 6, f * px + 6, px - 12, px - 12);
      g.fillStyle = esPal ? "#c92a2a" : "#14110f";
      g.font = "bold 62px sans-serif";
      const l = esPal
        ? PALABRA[c]
        : RELLENO[(f * 13 + c * 7 + f * c * 3 + (f % 3) * 5) % RELLENO.length];
      g.fillText(l, c * px + px / 2, f * px + px / 2 + 4);
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  return (
    <group position={[0, ALTO_BASE, 0]}>
      {/* marco y patas */}
      <Caja a={[W + 0.2, H + 0.2, 0.1]} p={[0, H / 2, -0.05]} c="#7c4a21" />
      {[-1, 1].map((sx) => (
        <Caja
          key={sx}
          a={[0.16, ALTO_BASE + 0.15, 0.6]}
          p={[sx * (W / 2 - 0.1), -ALTO_BASE / 2 + 0.07, 0]}
          c="#5c3a1e"
        />
      ))}
      {Array.from({ length: FILAS_C }, (_, f) =>
        Array.from({ length: COLS }, (_, c) => {
          const negra = NEGRAS.has(`${f}-${c}`);
          return (
            <Caja
              key={`${f}-${c}`}
              a={[CELDA - 0.02, CELDA - 0.02, negra ? 0.06 : 0.03]}
              p={[
                (c - (COLS - 1) / 2) * CELDA,
                H - (f + 0.5) * CELDA,
                negra ? 0.03 : 0.015,
              ]}
              c={negra ? "#14110f" : "#f8f9fa"}
            />
          );
        }),
      )}
      <mesh position={[0, H / 2, 0.032]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          map={tex}
          transparent
          alphaTest={0.1}
          userData={SIN_CONTORNO}
        />
      </mesh>
    </group>
  );
};

const PERSONA: Aspecto = {
  piel: "#c68b59",
  torso: "#1971c2",
  brazos: "#1971c2",
  pantalon: "#343a40",
  zapatos: "#111",
  cabello: "#2b1a0e",
  peinado: "coleta",
};
const POS_PERSONA: [number, number] = [0.98, 1.0];
const ROT_PERSONA = mirarA(POS_PERSONA, [0.15, 0.1]);

const SalaCrucigrama: React.FC<{
  cam: Camara;
  s3: number;
  senala: number;
}> = ({ cam, s3, senala }) => (
  <Lienzo
    cam={cam}
    fondo="#c98a0b"
    ambiente={0.3}
    luz={{ pos: [2.5, 5, 4], intensidad: 4 }}
    contorno={0.004}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#a0522d" roughness={0.8} />
    </mesh>
    <mesh receiveShadow position={[0, 3, -1.2]}>
      <planeGeometry args={[14, 6]} />
      <meshStandardMaterial color="#c98a0b" roughness={0.9} />
    </mesh>
    <Crucigrama s3={s3} />
    <Humanoide
      pose={{
        ...mezclaPose(PIENSA, SENALA_FRENTE, clamp01(senala)),
        pos: [POS_PERSONA[0], 0.925, POS_PERSONA[1]],
        rotY: ROT_PERSONA,
      }}
      aspecto={PERSONA}
    />
  </Lienzo>
);

const Contador: React.FC<{ n: number }> = ({ n }) => (
  <div
    style={{
      fontFamily: MONO,
      fontWeight: 800,
      fontSize: 50,
      color: C.ink,
      background: "#0b1630dd",
      border: `5px solid ${TINTA}`,
      borderRadius: 20,
      padding: "6px 26px",
    }}
  >
    {n} de {BLANCAS} casillas
  </div>
);

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.1, 2.3, 3.0], mira: [0.1, 2.05, 0], fov: 42 }],
      [DUR.q2 + 0.2, { pos: [0.38, 1.8, 5.3], mira: [0.38, 1.7, 0], fov: 42 }],
    ],
    s,
  );
  return (
    <>
      <SalaCrucigrama cam={cam} s3={-1} senala={0} />
      <Velo alto={420} />
      <Centro top={150}>
        <Etiqueta fondo="#ffffff" size={64}>
          🧩 casi imposible desde cero
        </Etiqueta>
      </Centro>
      <Centro top={1660}>
        <Contador n={0} />
      </Centro>
      <Sfx src="whoosh.wav" at={4} volume={0.25} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0.38, 1.8, 5.3], mira: [0.38, 1.7, 0], fov: 42 }],
      [DUR.q3 + 0.2, { pos: [0.32, 1.8, 5.0], mira: [0.32, 1.72, 0], fov: 42 }],
    ],
    s,
  );
  let n = 0;
  for (let f = 0; f < FILAS_C; f++)
    for (let c = 0; c < COLS; c++)
      if (!NEGRAS.has(`${f}-${c}`) && s >= tLlena(f, c)) n++;
  return (
    <>
      <SalaCrucigrama cam={cam} s3={s} senala={(s - 0.1) / 0.4} />
      <Velo alto={420} />
      <Centro top={150}>
        <Pop en={0.3}>
          <Etiqueta fondo="#ffd43b" size={64}>
            ✏️ sabes 1 palabra…
          </Etiqueta>
        </Pop>
      </Centro>
      <Centro top={1660}>
        <Contador n={n} />
      </Centro>
      {PALABRA.split("").map((_, i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((0.3 + i * 0.16) * 30)} volume={0.25} />
      ))}
      <Sfx src="whoosh.wav" at={Math.round(1.25 * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(2.6 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: la hoja con WETTER ---------------- */

const CIFRADO_HOJA = "QZRMBWPXVN";
const CLARO_HOJA = "WETTERKLAR";
const HOJA_Z = 1.75;
const fila = (i: number) => HOJA_Z - 0.745 + 0.27 + i * 0.115;
const T_PISTA = (i: number) => 1.5 + i * 0.18;
const T_RESTO = (i: number) => 2.9 + (i - 6) * 0.22;

const Hoja: React.FC<{ s: number }> = ({ s }) => {
  let nP = 0;
  let nR = 0;
  for (let i = 0; i < 10; i++) {
    if (i < 6 && s >= T_PISTA(i)) nP++;
    if (i >= 6 && s >= T_RESTO(i)) nR++;
  }
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 1050;
    cv.height = 1490;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#fdf6e3";
    g.fillRect(0, 0, 1050, 1490);
    g.strokeStyle = "#a5d8ff";
    g.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      g.moveTo(60, 213 + i * 115);
      g.lineTo(990, 213 + i * 115);
      g.stroke();
    }
    g.strokeStyle = "#c92a2a";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(525, 90);
    g.lineTo(525, 1400);
    g.stroke();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#495057";
    g.font = "bold 56px sans-serif";
    g.fillText("CIFRADO", 290, 150);
    g.fillText("TEXTO", 760, 150);
    if (nP === 6) {
      g.fillStyle = "#ffe066";
      g.fillRect(620, 213, 280, 6 * 115);
    }
    for (let i = 0; i < 10; i++) {
      const y = 270 + i * 115;
      g.fillStyle = "#14110f";
      g.font = "bold 84px monospace";
      g.fillText(CIFRADO_HOJA[i], 290, y);
      if (i < nP) {
        g.fillStyle = "#1c4fd6";
        g.font = "italic bold 92px sans-serif";
        g.fillText(CLARO_HOJA[i], 760, y);
      }
      if (i >= 6 && i - 6 < nR) {
        g.fillStyle = "#2b8a3e";
        g.font = "bold 92px sans-serif";
        g.fillText(CLARO_HOJA[i], 760, y);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [nP, nR]);
  return (
    <group>
      <Caja a={[1.07, 0.006, 1.51]} p={[0, 0.013, HOJA_Z]} c="#e9dfc6" />
      <mesh position={[0, 0.0165, HOJA_Z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.05, 1.49]} />
        <meshStandardMaterial map={tex} userData={SIN_CONTORNO} />
      </mesh>
    </group>
  );
};

/** Lápiz ×5 que va de la punta (origen) hacia +X. */
const Lapiz: React.FC = () => (
  <group>
    <mesh castShadow position={[0.06, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.035, 0.12, 6]} />
      <meshStandardMaterial color="#f4d6a0" />
    </mesh>
    <mesh position={[0.018, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.011, 0.036, 6]} />
      <meshStandardMaterial color="#343a40" />
    </mesh>
    <mesh castShadow position={[0.12 + 0.33, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.035, 0.66, 6]} />
      <meshStandardMaterial color="#f59f00" />
    </mesh>
    <mesh castShadow position={[0.81, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.037, 0.037, 0.06, 12]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh castShadow position={[0.87, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.035, 0.07, 12]} />
      <meshStandardMaterial color="#f783ac" />
    </mesh>
  </group>
);

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0, 3.65, 2.15], mira: [0, 0, 1.75], fov: 42 }],
      [DUR.q4 + 0.2, { pos: [0, 3.45, 2.12], mira: [0, 0, 1.75], fov: 42 }],
    ],
    s,
  );
  // la punta del lápiz sigue la fila que se escribe y luego se aparta
  const k = clamp01((s - 1.3) / 1.2) * 5;
  const punta: [number, number, number] =
    s < 2.7
      ? [0.3, 0.017, fila(Math.min(5, k)) + 0.03]
      : [
          interpolate(s, [2.7, 3.1], [0.3, 0.52], { extrapolateRight: "clamp" }),
          0.017,
          interpolate(s, [2.7, 3.1], [fila(5) + 0.03, fila(9) + 0.2], {
            extrapolateRight: "clamp",
          }),
        ];
  const meneo = s > 1.4 && s < 2.6 ? Math.sin(s * 40) * 0.012 : 0;
  return (
    <>
      <MesaTeclea
        cam={cam}
        s={-1}
        claro="WETTER"
        cifrado="QZRMBW"
      >
        <Hoja s={s} />
        <group
          position={[punta[0] + meneo, punta[1], punta[2]]}
          rotation={[0, -0.6, 0.45]}
        >
          <Lapiz />
        </group>
      </MesaTeclea>
      <Velo alto={380} />
      <Centro top={120}>
        <Pop en={0.2}>
          <Etiqueta fondo="#ffd43b" size={72}>
            🔑 texto conocido
          </Etiqueta>
        </Pop>
      </Centro>
      <Velo alto={380} abajo />
      <Centro top={1600}>
        <div style={{ display: "flex", gap: 20 }}>
          <Pop en={1.6}>
            <Etiqueta fondo="#ffffff" size={52}>
              WETTER = clima ☀️
            </Etiqueta>
          </Pop>
          <Pop en={2.9}>
            <Etiqueta fondo="#8ce99a" size={52}>
              + el resto
            </Etiqueta>
          </Pop>
        </div>
      </Centro>
      <Sfx src="pop.wav" at={6} volume={0.3} />
      {[6, 7, 8, 9].map((i) => (
        <Sfx key={i} src="tick.wav" at={Math.round(T_RESTO(i) * 30)} volume={0.25} />
      ))}
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Bletchley Park y las bombes ---------------- */

const COLORES_TAMBOR = ["#14110f", "#c92a2a", "#f1f3f5"];

/** Bombe: armario con 9 × 12 tambores que giran (fila de arriba = rápida). Frente hacia +Z. */
const Bombe: React.FC<{ s: number }> = ({ s }) => (
  <group>
    <Caja a={[2.1, 0.12, 0.8]} p={[0, 0.06, 0]} c="#212529" />
    <Caja a={[2.0, 1.85, 0.7]} p={[0, 1.045, -0.02]} c="#1d4e5f" />
    <Caja a={[1.86, 1.42, 0.02]} p={[0, 1.18, 0.335]} c="#0f2e38" />
    {/* rejillas laterales y placa de arriba */}
    {[-1, 1].map((sx) =>
      Array.from({ length: 6 }, (_, i) => (
        <Caja
          key={`${sx}${i}`}
          a={[0.02, 0.04, 0.5]}
          p={[sx * 1.005, 0.5 + i * 0.22, -0.02]}
          c="#0f2e38"
        />
      )),
    )}
    <Caja a={[1.6, 0.14, 0.04]} p={[0, 0.3, 0.34]} c="#c9a227" m={0.6} />
    {Array.from({ length: 9 }, (_, f) =>
      Array.from({ length: 12 }, (_, c) => {
        const vel = [6, 1.2, 0.25][f % 3];
        const a = s * vel + c * 0.7 + f;
        return (
          <group
            key={`${f}-${c}`}
            position={[(c - 5.5) * 0.15, 1.83 - f * 0.155, 0.36]}
            rotation={[0, 0, a]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.05, 14]} />
              <meshStandardMaterial color={COLORES_TAMBOR[Math.floor(f / 3)]} />
            </mesh>
            <Caja
              a={[0.016, 0.045, 0.01]}
              p={[0, 0.035, 0.03]}
              c={Math.floor(f / 3) === 2 ? "#c92a2a" : "#ffd43b"}
            />
          </group>
        );
      }),
    )}
  </group>
);

const OPERADORA: Aspecto = {
  piel: "#e0ac85",
  torso: "#1b2a4a",
  brazos: "#1b2a4a",
  pantalon: "#1b2a4a",
  zapatos: "#111",
  cabello: "#5a3a1e",
  peinado: "chongo",
};
const POS_OP: [number, number] = [-0.3, 1.05];

const Sala: React.FC<{ cam: Camara; s: number }> = ({ cam, s }) => {
  const ladrillo = useLadrillo([6, 3]);
  return (
    <Lienzo
      cam={cam}
      fondo="#3b2a1e"
      ambiente={0.3}
      luz={{ pos: [3, 5, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#7a4a24" roughness={0.8} />
      </mesh>
      {/* pared de ladrillo a la izquierda y al fondo */}
      <mesh receiveShadow position={[-1.6, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[14, 4]} />
        <meshStandardMaterial map={ladrillo} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 2, -4.5]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial map={ladrillo} roughness={0.9} />
      </mesh>
      {/* dos bombes contra la pared izquierda, mirando hacia +X */}
      {[0.35, -2.1].map((z) => (
        <group key={z} position={[-1.15, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <Bombe s={s} />
        </group>
      ))}
      {/* lámparas colgantes */}
      {[0.3, -2.0].map((z) => (
        <group key={z} position={[0.2, 3.1, z]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.8, 6]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.28, 0.2, 20, 1, true]} />
            <meshStandardMaterial color="#2b8a3e" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#fff3bf" emissive="#ffd43b" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
      {/* la operadora mira la bombe que ajusta */}
      <Humanoide
        pose={{
          ...mezclaPose(DE_PIE, SENALA_FRENTE, clamp01((s - 0.4) / 0.6)),
          pos: [POS_OP[0], 0.925, POS_OP[1]],
          rotY: mirarA(POS_OP, [-1.15, 0.95]),
        }}
        aspecto={OPERADORA}
      />
    </Lienzo>
  );
};

const CIFRADO_LARGO = "BWKQEMSJEVEZZ";
const PISTA = "WETTER";
const CW = 68;
const PASO = 0.55;
const choques = (k: number) =>
  PISTA.split("")
    .map((l, i) => (CIFRADO_LARGO[k + i] === l ? i : -1))
    .filter((i) => i >= 0);

/** Compara la pista con el cifrado en cada posición; si una letra cae sobre sí misma, se descarta. */
const Comparador: React.FC<{ s: number }> = ({ s }) => {
  const paso = Math.max(0, (s - 0.2) / PASO);
  const k = Math.min(7, Math.floor(paso));
  const fase = paso - Math.floor(paso);
  const mov = k < 7 ? interpolate(fase, [0.75, 1], [0, 1], { extrapolateLeft: "clamp" }) : 0;
  const x = (k + mov) * CW;
  const evalua = s > 0.2 && fase < 0.75;
  const malas = evalua ? choques(k) : [];
  let descartadas = 0;
  for (let j = 0; j <= k; j++) if (choques(j).length && (j < k || evalua)) descartadas++;
  const ancho = CIFRADO_LARGO.length * CW;
  const celda = (l: string, fondo: string, borde: string, color: string) => (
    <div
      style={{
        width: CW - 8,
        height: CW + 6,
        margin: 4,
        borderRadius: 10,
        background: fondo,
        border: `4px solid ${borde}`,
        color,
        fontFamily: MONO,
        fontWeight: 900,
        fontSize: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      {l}
    </div>
  );
  return (
    <div
      style={{
        background: "#0b1630f2",
        border: `6px solid ${TINTA}`,
        borderRadius: 28,
        boxShadow: `10px 10px 0 ${TINTA}`,
        padding: "18px 24px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.ink }}>
        Enigma nunca cambia una letra por sí misma
      </div>
      <div style={{ width: ancho, marginTop: 12 }}>
        <div style={{ display: "flex" }}>
          {CIFRADO_LARGO.split("").map((l, i) => {
            const mala = malas.some((m) => m + k === i);
            return (
              <React.Fragment key={i}>
                {celda(l, mala ? "#ff6b6b" : "#e9ecef", mala ? "#c92a2a" : TINTA, TINTA)}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ display: "flex", translate: `${x}px 0` }}>
          {PISTA.split("").map((l, i) => {
            const mala = malas.includes(i);
            return (
              <React.Fragment key={i}>
                {celda(l, mala ? "#ff6b6b" : "#ffd43b", mala ? "#c92a2a" : TINTA, TINTA)}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 50,
          marginTop: 10,
          color: malas.length ? "#ff8787" : evalua ? "#8ce99a" : C.dim,
          minHeight: 62,
        }}
      >
        {evalua ? (malas.length ? "✗ descartada" : "✓ posible") : " "}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 30, color: C.dim }}>
        posiciones descartadas: {descartadas}
      </div>
    </div>
  );
};

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const corte = 4.42;
  const cam = camaraEn(
    [
      [0, { pos: [2.5, 1.9, 3.9], mira: [-1.0, 1.05, -0.8], fov: 46 }],
      [corte, { pos: [2.2, 1.85, 3.5], mira: [-1.0, 1.1, -0.6], fov: 46 }],
      [DUR.q5 + 0.2, { pos: [2.6, 2.6, 4.3], mira: [-0.9, 0.75, -0.7], fov: 48 }],
    ],
    s,
  );
  const sb = s - corte;
  return (
    <>
      <Sala cam={cam} s={s} />
      <Velo alto={520} />
      <Centro top={140}>
        <Etiqueta fondo="#ffd43b" size={62}>
          ☀️ cada mañana: WETTER
        </Etiqueta>
        <Sub size={42} color={C.ink}>
          parte del clima alemán
        </Sub>
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.dim, marginTop: 6 }}>
          Bletchley Park · TNMOC
        </div>
      </Centro>
      {sb > 0 ? (
        <>
          <Velo alto={720} abajo />
          <Centro top={1170}>
            <Comparador s={sb} />
            <Pop en={corte + 4.25}>
              <div style={{ marginTop: 14 }}>
                <Etiqueta fondo="#ff8787" size={60}>
                  ✗ miles de opciones
                </Etiqueta>
              </div>
            </Pop>
          </Centro>
        </>
      ) : null}
      <Sfx src="whoosh.wav" at={Math.round(corte * 30)} volume={0.3} />
      {Array.from({ length: 8 }, (_, k) => (
        <Sfx
          key={k}
          src={choques(k).length ? "tick.wav" : "ding.wav"}
          at={Math.round((corte + 0.2 + k * PASO) * 30)}
          volume={0.25}
        />
      ))}
      <Sfx src="boom.wav" at={Math.round((corte + 4.25) * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0, 2.0, 2.95], mira: [0, 0.3, 0.05], fov: 42 }],
      [DUR.q6 + 0.1, CAM_INICIO],
    ],
    s,
  );
  const tacha = clamp01((s - 0.5) / 0.35);
  return (
    <>
      <MesaTeclea cam={cam} s={s} claro="NOMBRE" cifrado="JRXQAP" />
      <Velo alto={640} />
      <Centro top={190}>
        <div
          style={{
            position: "relative",
            background: "#ffffff",
            border: `6px solid ${TINTA}`,
            borderRadius: 24,
            boxShadow: `8px 8px 0 ${TINTA}`,
            padding: "4px 36px",
            fontFamily: MONO,
            fontWeight: 900,
            fontSize: 92,
            color: TINTA,
          }}
        >
          Nombre2025!
          <div
            style={{
              position: "absolute",
              left: 20,
              top: "50%",
              height: 14,
              width: `${tacha * 92}%`,
              background: "#e03131",
              borderRadius: 7,
              rotate: "-4deg",
            }}
          />
        </div>
        <Pop en={0.9}>
          <Sub size={54} color={C.yellow}>
            lo predecible se adivina
          </Sub>
        </Pop>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(0.5 * 30)} volume={0.35} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho Enigma 3D", voz: "q1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía crucigrama 3D", voz: "q2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía palabra 3D", voz: "q3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto hoja WETTER 3D", voz: "q4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo Bletchley 3D", voz: "q5", Comp: Ejemplo, aire: 6 },
  { nombre: "5 Cierre predecible 3D", voz: "q6", Comp: Final, aire: 3 },
];

export const TOTAL_CIBER5 = linea(S, ESCENAS).total;

export const EnigmaCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />
);
