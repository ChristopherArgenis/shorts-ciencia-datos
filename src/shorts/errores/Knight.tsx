import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import type { V3 } from "../../kit/three/Humanoide";
import { camaraEn, temblor } from "../../kit/three/Camara";
import { Arbol } from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #4 · "Una empresa perdió 460 millones de dólares en 45 minutos" (Knight Capital, 1 ago 2012).
// Datos (orden de la SEC del 16 oct 2013 y su comunicado 2013-222): al instalar código nuevo para el Retail Liquidity
// Program de la NYSE, un técnico no lo copió en uno de los ocho servidores del enrutador SMARS. Una bandera reutilizada
// activó en ese servidor la función vieja "Power Peg", sin uso desde 2003. En unos 45 minutos mandó millones de órdenes:
// más de 4 millones de ejecuciones en 154 acciones, más de 397 millones de acciones, y una pérdida de más de 460 millones
// de dólares. (Algunas notas de prensa de 2012 dicen 440 millones: era la estimación inicial; se usa la cifra de la SEC.)
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.15× cortada en 7 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: el reloj avanza 45 minutos (9:30 → 10:15, apertura de la bolsa de Nueva York); los semáforos miran a los
// autos que controlan; el auto cruza con el verde viejo y choca con el que cruza con su propio verde; las órdenes salen
// del servidor 8 (el único con la etiqueta VIEJO).

const S = "err4" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const NUEVO = "#40c057";
const VIEJO = "#ff922b";
const ROJO = "#fa5252";

/* ================= 1 y 7 · La oficina: reloj y gráfica que se desploma ================= */

/** Reloj de pared con manecillas: `min` = minutos desde las 9:30. */
const RelojPared: React.FC<{ min: number }> = ({ min }) => {
  const cara = useTexLetras(512, 512, (g) => {
    g.fillStyle = "#fff9db";
    g.beginPath();
    g.arc(256, 256, 250, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#212529";
    g.font = `700 64px "Poppins"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.fillText(String(i), 256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const l = i % 5 ? 10 : 22;
      g.fillRect(256 + Math.cos(a) * (236 - l) - 2, 256 + Math.sin(a) * (236 - l) - 2, 4, 4);
    }
  });
  const total = 9 * 60 + 30 + min;
  const aMin = -((total % 60) / 60) * Math.PI * 2;
  const aHora = -(((total / 60) % 12) / 12) * Math.PI * 2;
  return (
    <group>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.08, 48]} />
        <meshStandardMaterial color="#c92a2a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.042]}>
        <circleGeometry args={[0.44, 48]} />
        <meshStandardMaterial map={cara} />
      </mesh>
      <group position={[0, 0, 0.06]} rotation={[0, 0, aHora]}>
        <Caja a={[0.05, 0.24, 0.015]} p={[0, 0.1, 0]} c="#212529" />
      </group>
      <group position={[0, 0, 0.075]} rotation={[0, 0, aMin]}>
        <Caja a={[0.03, 0.36, 0.015]} p={[0, 0.16, 0]} c="#212529" />
      </group>
      <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
        <meshStandardMaterial color={ROJO} />
      </mesh>
    </group>
  );
};

const N_GRAF = 40;
const PUNTOS_GRAF = (() => {
  const r = azar(46);
  let y = 0.36;
  return Array.from({ length: N_GRAF }, (_, i) => {
    if (i > 2) y -= 0.012 + r() * 0.03 - (r() < 0.25 ? 0.035 : 0);
    return [-0.66 + (i / (N_GRAF - 1)) * 1.32, Math.max(-0.36, y)] as [number, number];
  });
})();

/** Monitor de escritorio: marco, pantalla con cuadrícula y línea roja que baja según `avance` (0–1). */
const Monitor: React.FC<{ avance: number }> = ({ avance }) => {
  const fondo = useTexLetras(640, 400, (g) => {
    g.fillStyle = "#0b1630";
    g.fillRect(0, 0, 640, 400);
    g.strokeStyle = "#1c3d6e";
    g.lineWidth = 2;
    for (let x = 0; x <= 640; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 400);
      g.stroke();
    }
    for (let y = 0; y <= 400; y += 50) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(640, y);
      g.stroke();
    }
    g.fillStyle = "#69db7c";
    g.font = `700 30px "JetBrains Mono"`;
    g.fillText("CUENTA  $", 18, 40);
  });
  const k = Math.max(2, Math.round(avance * N_GRAF));
  const segs = [];
  for (let i = 0; i < k - 1; i++) {
    const [x0, y0] = PUNTOS_GRAF[i];
    const [x1, y1] = PUNTOS_GRAF[i + 1];
    const l = Math.hypot(x1 - x0, y1 - y0);
    segs.push(
      <mesh key={i} position={[(x0 + x1) / 2, (y0 + y1) / 2, 0.035]} rotation={[0, 0, Math.atan2(y1 - y0, x1 - x0)]}>
        <boxGeometry args={[l + 0.012, 0.028, 0.01]} />
        <meshBasicMaterial color={ROJO} />
      </mesh>,
    );
  }
  const [xu, yu] = PUNTOS_GRAF[k - 1];
  return (
    <group>
      <Caja a={[1.62, 1.0, 0.07]} c="#14110f" />
      <mesh position={[0, 0.02, 0.036]}>
        <planeGeometry args={[1.5, 0.86]} />
        <meshStandardMaterial map={fondo} emissive="#ffffff" emissiveMap={fondo} emissiveIntensity={0.5} />
      </mesh>
      <group position={[0, 0.02, 0]}>
        {segs}
        <mesh position={[xu, yu, 0.045]}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshBasicMaterial color="#ffe3e3" />
        </mesh>
      </group>
      {/* soporte */}
      <Caja a={[0.1, 0.36, 0.06]} p={[0, -0.62, -0.06]} c="#343a40" />
      <Caja a={[0.5, 0.03, 0.3]} p={[0, -0.815, -0.04]} c="#343a40" />
    </group>
  );
};

const Taza: React.FC = () => (
  <group>
    <mesh castShadow position={[0, 0.07, 0]}>
      <cylinderGeometry args={[0.065, 0.055, 0.14, 24]} />
      <meshStandardMaterial color="#fab005" roughness={0.4} />
    </mesh>
    <mesh castShadow position={[0.075, 0.07, 0]}>
      <torusGeometry args={[0.035, 0.012, 8, 16]} />
      <meshStandardMaterial color="#fab005" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.056, 20]} />
      <meshStandardMaterial color="#5c3a1e" />
    </mesh>
  </group>
);

const MESA_Y = 0.78;

export const Oficina: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => {
  const teclado = useTex(256, 96, (g) => {
    g.fillStyle = "#343a40";
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#ced4da";
    for (let f = 0; f < 4; f++) for (let c = 0; c < 14; c++) g.fillRect(6 + c * 18, 8 + f * 21, 14, 16);
  });
  return (
    <Lienzo cam={cam} fondo="#0b7285" ambiente={0.3} luz={{ pos: [-2.5, 5, 4], intensidad: 4 }} contorno={0.004}>
      {/* pared y piso */}
      <mesh receiveShadow position={[0, 2, -0.6]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#0b7285" roughness={0.9} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.8} />
      </mesh>
      {/* reloj en la pared */}
      <group position={[0, 2.5, -0.55]} scale={0.55}>
        <RelojPared min={(t / DUR.q1) * 45} />
      </group>
      {/* escritorio */}
      <Caja a={[2.4, 0.06, 1.0]} p={[0, MESA_Y - 0.03, 0]} c="#8a4b20" />
      {[-1.1, 1.1].map((x) => (
        <Caja key={x} a={[0.08, MESA_Y - 0.06, 0.9]} p={[x, (MESA_Y - 0.06) / 2, 0]} c="#5c3a1e" />
      ))}
      {/* monitor apoyado en la mesa: base en MESA_Y */}
      <group position={[0, MESA_Y + 0.83, -0.15]}>
        <Monitor avance={0.4 + 0.6 * clamp01(t / DUR.q1)} />
      </group>
      {/* teclado y taza */}
      <mesh castShadow receiveShadow position={[0, MESA_Y + 0.015, 0.28]}>
        <boxGeometry args={[0.7, 0.03, 0.24]} />
        <meshStandardMaterial attach="material-0" color="#343a40" />
        <meshStandardMaterial attach="material-1" color="#343a40" />
        <meshStandardMaterial attach="material-2" map={teclado} />
        <meshStandardMaterial attach="material-3" color="#343a40" />
        <meshStandardMaterial attach="material-4" color="#343a40" />
        <meshStandardMaterial attach="material-5" color="#343a40" />
      </mesh>
      <group position={[0.78, MESA_Y, 0.2]}>
        <Taza />
      </group>
      {/* teléfono inalámbrico en su base */}
      <Caja a={[0.22, 0.03, 0.16]} p={[-0.8, MESA_Y + 0.015, 0.18]} c="#212529" />
      <Caja a={[0.07, 0.05, 0.2]} p={[-0.8, MESA_Y + 0.055, 0.18]} c="#c92a2a" />
    </Lienzo>
  );
};

const CAM_INICIO: Camara = { pos: [0.3, 2.2, 6.6], mira: [0.14, 1.55, -0.2], fov: 42 };

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={86} color={ROJO}>
      −$460 millones
    </Grande>
    <Sub size={52} color={C.ink}>
      en solo 45 minutos
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.3, 2.15, 6.2], mira: [0.14, 1.55, -0.2], fov: 42 }]], s);
  return (
    <>
      <Oficina cam={cam} t={s} />
      <Velo alto={520} />
      <TituloGancho />
      <CentroSeguro top={1152}>
        <Pop en={3.6}>
          <Etiqueta fondo={VIEJO} size={50}>
            🖥️ 1 servidor olvidado
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="tick.wav" at={0} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(2.2 * 30)} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(3.6 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2–3 · Analogía: ocho semáforos y uno olvidado ================= */

/** Semáforo (mira a +Z): poste, caja con viseras, tres focos y placa NUEVO/VIEJO. `luz`: 0 rojo, 2 verde. */
const Semaforo: React.FC<{ luz: 0 | 1 | 2; nuevo: boolean; brillo?: number }> = ({ luz, nuevo, brillo = 0 }) => {
  const placaN = useTexLetras(256, 96, (g) => {
    g.fillStyle = NUEVO;
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#0b1630";
    g.font = `400 66px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("NUEVO", 128, 72);
  });
  const placaV = useTexLetras(256, 96, (g) => {
    g.fillStyle = VIEJO;
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = "#0b1630";
    g.font = `400 66px "Lilita One"`;
    g.textAlign = "center";
    g.fillText("VIEJO", 128, 72);
  });
  const col = ["#ff3b3b", "#ffd43b", "#51cf66"];
  return (
    <group>
      <mesh castShadow position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 1.8, 12]} />
        <meshStandardMaterial color="#343a40" metalness={0.5} roughness={0.4} />
      </mesh>
      <Caja a={[0.2, 0.05, 0.2]} p={[0, 0.025, 0]} c="#212529" />
      <Caja a={[0.26, 0.62, 0.2]} p={[0, 2.06, 0]} c="#fcc419" />
      {col.map((c, i) => {
        const y = 2.26 - i * 0.2;
        const on = i === luz;
        return (
          <group key={i} position={[0, y, 0.1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
              <meshStandardMaterial color={on ? c : "#343a40"} emissive={on ? c : "#000"} emissiveIntensity={on ? 1.6 : 0} />
            </mesh>
            <Caja a={[0.18, 0.015, 0.08]} p={[0, 0.085, 0.04]} c="#212529" />
          </group>
        );
      })}
      {/* placa del programa */}
      <group position={[0, 1.42, 0.06]} scale={1 + brillo * 0.25}>
        <Caja a={[0.62, 0.25, 0.02]} c="#14110f" />
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.58, 0.21]} />
          <meshStandardMaterial map={nuevo ? placaN : placaV} />
        </mesh>
      </group>
    </group>
  );
};

/** Auto compacto con carrocería redondeada, cabina con ventanas, faros y ruedas con rin (frente a -Z). */
const GEO_CARRO = new RoundedBoxGeometry(0.5, 0.2, 0.95, 3, 0.06);
const GEO_CABINA = new RoundedBoxGeometry(0.44, 0.18, 0.5, 3, 0.06);
const Carro: React.FC<{ color: string }> = ({ color }) => (
  <group>
    <mesh castShadow geometry={GEO_CARRO} position={[0, 0.2, 0]}>
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
    </mesh>
    <mesh castShadow geometry={GEO_CABINA} position={[0, 0.37, 0.05]}>
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
    </mesh>
    {/* parabrisas y ventanas */}
    <Caja a={[0.38, 0.12, 0.01]} p={[0, 0.38, -0.205]} c="#1b1f3b" />
    <Caja a={[0.38, 0.12, 0.01]} p={[0, 0.38, 0.305]} c="#1b1f3b" />
    {[-1, 1].map((l) => (
      <Caja key={l} a={[0.01, 0.11, 0.38]} p={[l * 0.222, 0.38, 0.05]} c="#1b1f3b" />
    ))}
    {/* faros y calaveras */}
    {[-0.16, 0.16].map((x) => (
      <React.Fragment key={x}>
        <Caja a={[0.1, 0.05, 0.02]} p={[x, 0.22, -0.475]} c="#fff3bf" e={0.8} />
        <Caja a={[0.1, 0.05, 0.02]} p={[x, 0.22, 0.475]} c="#e03131" e={0.5} />
      </React.Fragment>
    ))}
    <Caja a={[0.52, 0.05, 0.04]} p={[0, 0.12, -0.48]} c="#212529" />
    <Caja a={[0.52, 0.05, 0.04]} p={[0, 0.12, 0.48]} c="#212529" />
    {[-0.3, 0.3].map((z) =>
      [-1, 1].map((l) => (
        <group key={`${z}${l}`} position={[l * 0.25, 0.1, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.08, 20]} />
            <meshStandardMaterial color="#14110f" roughness={0.8} />
          </mesh>
          <mesh position={[0, l * 0.041, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.005, 16]} />
            <meshStandardMaterial color="#ced4da" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      )),
    )}
  </group>
);

// Avenida a lo largo de X (entre dos filas de semáforos) y una calle que la cruza a lo largo de Z en X_CRUCE.
// Los semáforos miran a +Z: controlan a los autos que van hacia -Z por la calle que cruza.
const X_CRUCE = 0.6;
const Z_AVENIDA = -0.3;
const ESC_SEM = 0.7;
const COLS = [-1.5, -0.8, -0.1, 1.3];
const LUCES: { x: number; z: number }[] = [
  ...COLS.map((x) => ({ x, z: -1.6 })),
  ...COLS.map((x) => ({ x, z: 1.0 })),
];
const OLVIDADO = 7; // el de adelante a la derecha de la calle que cruza (x 1.3, z 1.0)
const ORDEN_ACT = [0, 1, 2, 3, 4, 5, 6]; // fila de atrás y luego la de adelante; el olvidado nunca

const Calle: React.FC<{ cam: Camara; actualizados: number; brillo: number[]; luzVieja: 0 | 2; choque: number }> = ({
  cam,
  actualizados,
  brillo,
  luzVieja,
  choque,
}) => {
  const asfalto = useTex(1024, 128, (g) => {
    g.fillStyle = "#343a40";
    g.fillRect(0, 0, 1024, 128);
    g.fillStyle = "#fcc419";
    for (let x = 10; x < 1024; x += 64) g.fillRect(x, 61, 36, 6);
  });
  asfalto.wrapS = THREE.RepeatWrapping;
  asfalto.repeat.set(3, 1);
  const cebra = useTex(256, 64, (g) => {
    g.fillStyle = "#343a40";
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#f8f9fa";
    for (let x = 6; x < 256; x += 32) g.fillRect(x, 0, 18, 64);
  });
  // carro A: por el carril derecho hacia -Z, cruza con el verde viejo; carro B: por la calle, de -X a +X
  // carro A (azul): por la calle que cruza hacia -Z, pasa con el verde viejo; carro B (rojo): por la avenida hacia +X
  const k = clamp01(choque / 1.0);
  const zA = 4.2 - (4.2 - 0.83) * k;
  const xB = -3.6 + (3.6 + 0.25) * k;
  const golpe = choque > 1.0;
  return (
    <Lienzo cam={cam} fondo="#1971c2" ambiente={0.3} luz={{ pos: [3, 8, 5], intensidad: 4 }} contorno={0.004}>
      {/* pasto */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -4]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#2b8a3e" roughness={0.9} />
      </mesh>
      {/* banquetas (con hueco para la calle que cruza) y avenida */}
      {[-1.6, 1.0].map((z) => (
        <React.Fragment key={z}>
          <Caja a={[8, 0.06, 0.9]} p={[X_CRUCE - 0.55 - 4, 0.03, z]} c="#ced4da" />
          <Caja a={[8, 0.06, 0.9]} p={[X_CRUCE + 0.55 + 4, 0.03, z]} c="#ced4da" />
        </React.Fragment>
      ))}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, Z_AVENIDA]}>
        <planeGeometry args={[30, 1.6]} />
        <meshStandardMaterial map={asfalto} roughness={0.85} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[X_CRUCE, 0.004, 0]}>
        <planeGeometry args={[1.1, 30]} />
        <meshStandardMaterial color="#343a40" roughness={0.85} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[X_CRUCE, 0.012, Z_AVENIDA + l * 0.95]}>
          <planeGeometry args={[0.28, 1.1]} />
          <meshStandardMaterial map={cebra} roughness={0.8} />
        </mesh>
      ))}
      {/* semáforos */}
      {LUCES.map((L, i) => {
        const nuevo = i !== OLVIDADO && ORDEN_ACT.indexOf(i) < actualizados;
        const luz: 0 | 2 = i === OLVIDADO ? luzVieja : 0;
        return (
          <group key={i} position={[L.x, 0.06, L.z]} scale={ESC_SEM}>
            <Semaforo luz={luz} nuevo={nuevo} brillo={brillo[i] ?? 0} />
          </group>
        );
      })}
      {/* aro rojo en el piso del olvidado */}
      {brillo[OLVIDADO] ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LUCES[OLVIDADO].x, 0.068, LUCES[OLVIDADO].z]}>
          <ringGeometry args={[0.22, 0.32, 40]} />
          <meshBasicMaterial color={ROJO} transparent opacity={brillo[OLVIDADO]} />
        </mesh>
      ) : null}
      {/* árboles */}
      {[
        [-3.6, -2.4],
        [3.4, -2.6],
        [3.3, 2.2],
        [-3.4, 2.0],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={0.8}>
          <Arbol />
        </group>
      ))}
      {/* autos */}
      {choque > 0 ? (
        <>
          <group position={[X_CRUCE, 0.005, zA]} rotation={[0, golpe ? 0.3 : 0, 0]}>
            <Carro color="#1c7ed6" />
          </group>
          <group position={[xB, 0.005, 0.1]} rotation={[0, -Math.PI / 2 + (golpe ? -0.25 : 0), 0]}>
            <Carro color="#e03131" />
          </group>
        </>
      ) : null}
      {golpe ? (
        <group position={[X_CRUCE, 0.5, 0.36]} scale={0.6 * clamp01((choque - 1) / 0.2) * (1 - 0.6 * clamp01((choque - 1.4) / 0.6))}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                <coneGeometry args={[0.07, i % 2 ? 0.3 : 0.45, 4]} />
                <meshBasicMaterial color={i % 2 ? "#ff922b" : "#ffd43b"} />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </Lienzo>
  );
};

const CAM_CALLE: Camara = { pos: [0.3, 7, 19], mira: [0.1, -0.2, -1.5], fov: 22 };

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.3, 7.4, 20], mira: [0.1, -0.2, -1.5], fov: 22 }], [DUR.q2, CAM_CALLE]], s);
  // reprograma 7 de 8, uno cada 0.2 s desde "reprogramar"
  const actualizados = Math.max(0, Math.min(7, Math.floor((s - 0.5) / 0.2) + 1));
  const brillo = LUCES.map((_, i) => {
    if (i === OLVIDADO) return suave((s - 2.05) / 0.25);
    const k = ORDEN_ACT.indexOf(i);
    const t0 = 0.5 + k * 0.2;
    return s > t0 ? Math.max(0, 1 - (s - t0) / 0.3) : 0;
  });
  return (
    <>
      <Calle cam={cam} actualizados={actualizados} brillo={brillo} luzVieja={0} choque={0} />
      <Velo alto={440} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={52}>
          🚦 8 semáforos
        </Etiqueta>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={2.05}>
          <Etiqueta fondo={VIEJO} size={50}>
            7 nuevos · 1 olvidado
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <Sfx key={k} src="tick.wav" at={Math.round((0.5 + k * 0.2) * 30)} volume={0.18} />
      ))}
      <Sfx src="pop.wav" at={Math.round(2.05 * 30)} volume={0.3} />
    </>
  );
};

const T_CHOQUE = 1.62; // s (relativos a q3) en que arrancan los autos; chocan 1 s después, con "choque"

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const base = camaraEn(
    [
      [0, CAM_CALLE],
      [1.3, { pos: [-0.5, 2.0, 10.0], mira: [0.7, -0.2, -1.5], fov: 36 }],
      [DUR.q3, { pos: [-0.5, 2.0, 9.6], mira: [0.7, -0.2, -1.5], fov: 36 }],
    ],
    s,
  );
  const choque = Math.max(0, s - T_CHOQUE);
  const cam = choque > 1 ? temblor(base, s, 0.06 * Math.max(0, 1 - (choque - 1) / 0.6)) : base;
  const brillo = LUCES.map((_, i) => (i === OLVIDADO ? 1 : 0));
  return (
    <>
      <Calle cam={cam} actualizados={7} brillo={brillo} luzVieja={2} choque={choque} />
      <Velo alto={440} />
      <CentroSeguro top={310}>
        <Pop en={0.6}>
          <Etiqueta fondo={NUEVO} size={50}>
            🟢 sigue con lo viejo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={T_CHOQUE + 1.0}>
          <Etiqueta fondo={ROJO} size={58}>
            💥 ¡choque!
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(T_CHOQUE * 30)} volume={0.22} />
      <Sfx src="boom.wav" at={Math.round((T_CHOQUE + 1.0) * 30)} volume={0.35} />
    </>
  );
};

/* ================= 4–6 · El rack de ocho servidores ================= */

const N_SERV = 8;
const ALTO_U = 0.24;
const Y0_RACK = 0.25; // base del primer servidor (el 8, abajo)
const yServidor = (n: number) => Y0_RACK + (N_SERV - n) * (ALTO_U + 0.03) + ALTO_U / 2; // n = 1 (arriba) … 8 (abajo)
const GEO_U = new RoundedBoxGeometry(1.1, ALTO_U, 0.7, 2, 0.02);

/** Un servidor del rack: frente con número, rejilla, foquitos y pantallita NUEVO / VIEJO / POWER PEG. */
const Servidor: React.FC<{ n: number; estado: "viejo" | "nuevo" | "alerta"; parpadeo?: number }> = ({
  n,
  estado,
  parpadeo = 0,
}) => {
  const num = useTexLetras(96, 96, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 96, 96);
    g.fillStyle = "#0b1630";
    g.font = `700 76px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText(String(n), 48, 76);
  });
  const pantalla = (txt: string, bg: string, fg: string) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 320, 96);
    g.fillStyle = fg;
    g.font = `700 ${txt.length > 6 ? 50 : 64}px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText(txt, 160, 70);
  };
  const tN = useTexLetras(320, 96, pantalla("NUEVO", "#0b3d2e", "#69db7c"));
  const tV = useTexLetras(320, 96, pantalla("VIEJO", "#3d2200", "#ffa94d"));
  const tA = useTexLetras(320, 96, pantalla("POWER PEG", "#3d0000", "#ff6b6b"));
  const tex = estado === "nuevo" ? tN : estado === "viejo" ? tV : tA;
  const led = estado === "nuevo" ? NUEVO : estado === "viejo" ? VIEJO : ROJO;
  const encendido = estado !== "alerta" || parpadeo > 0.5;
  return (
    <group>
      <mesh castShadow receiveShadow geometry={GEO_U}>
        <meshStandardMaterial color="#343a40" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* número */}
      <mesh position={[-0.46, 0, 0.352]}>
        <planeGeometry args={[0.14, 0.14]} />
        <meshStandardMaterial map={num} />
      </mesh>
      {/* rejilla */}
      {Array.from({ length: 7 }, (_, i) => (
        <Caja key={i} a={[0.018, 0.15, 0.01]} p={[-0.3 + i * 0.04, 0, 0.352]} c="#14110f" />
      ))}
      {/* pantallita */}
      <mesh position={[0.17, 0, 0.352]}>
        <planeGeometry args={[0.36, 0.11]} />
        <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.6} />
      </mesh>
      {/* foquitos */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.42 + i * 0.045, 0, 0.356]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshStandardMaterial
            color={encendido ? led : "#212529"}
            emissive={encendido ? led : "#000"}
            emissiveIntensity={encendido ? 2 : 0}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Paquete de código nuevo (cubo azul con "</>"), que vuela hacia un servidor. */
const Paquete: React.FC = () => {
  const t = useTexLetras(128, 128, (g) => {
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#ffffff";
    g.font = `700 50px "JetBrains Mono"`;
    g.textAlign = "center";
    g.fillText("</>", 64, 82);
  });
  return (
    <mesh castShadow>
      <boxGeometry args={[0.2, 0.2, 0.2]} />
      <meshStandardMaterial map={t} roughness={0.4} />
    </mesh>
  );
};

// Órdenes que escupe el servidor 8: tarjetitas verdes (compra) y rojas (venta) en fuente.
const N_ORD = 260;
/** `fuera` (miniaturas): las órdenes salen hacia los lados y solo se ven lejos del frente del rack, sin tapar los servidores. */
const Ordenes: React.FC<{ t: number; fuera?: boolean }> = ({ t, fuera = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const datos = useMemo(() => {
    const r = azar(8);
    return Array.from({ length: N_ORD }, (_, i) => ({
      t0: (i / N_ORD) * 3.6 + r() * 0.05,
      vx: (r() - 0.5) * 2.6,
      vy: 2.4 + r() * 1.8,
      vz: 0.6 + r() * 1.2,
      gx: r() * 6,
      gy: r() * 6,
      compra: r() < 0.5,
    }));
  }, []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    const cV = new THREE.Color(NUEVO);
    const cR = new THREE.Color(ROJO);
    datos.forEach((d, i) => {
      const k = t - d.t0;
      const vx = fuera ? Math.sign(d.vx || 1) * (1.9 + Math.abs(d.vx)) : d.vx;
      const x = 0.2 + vx * k;
      if (k < 0 || k > 1.6 || (fuera && Math.abs(x) < 0.8)) {
        o.position.set(0, -50, 0);
        o.scale.setScalar(0.001);
      } else {
        o.position.set(x, yServidor(8) + d.vy * k - 3.2 * k * k, 0.4 + d.vz * k);
        o.rotation.set(d.gx * k * 3, d.gy * k * 3, 0);
        o.scale.setScalar(1);
      }
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, d.compra ? cV : cR);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_ORD]} castShadow>
      <boxGeometry args={[0.2, 0.12, 0.012]} />
      <meshStandardMaterial roughness={0.5} userData={{ outlineParameters: { visible: false } }} />
    </instancedMesh>
  );
};

type EstadoRack = { nuevos: number; alerta: boolean; parpadeo: number; paquete?: { n: number; k: number }; ordenes?: number; ordenesFuera?: boolean };

export const SalaServidores: React.FC<{ cam: Camara; e: EstadoRack }> = ({ cam, e }) => {
  const piso = useTex(256, 256, (g) => {
    g.fillStyle = "#495057";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#212529";
    g.lineWidth = 4;
    g.strokeRect(2, 2, 252, 252);
    g.fillStyle = "#343a40";
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) g.fillRect(30 + i * 36, 30 + j * 36, 12, 12);
  });
  piso.wrapS = piso.wrapT = THREE.RepeatWrapping;
  piso.repeat.set(12, 12);
  const altoRack = Y0_RACK + N_SERV * (ALTO_U + 0.03) + 0.15;
  let paq: V3 | null = null;
  if (e.paquete) {
    const { n, k } = e.paquete;
    const yS = yServidor(n);
    paq = [1.6 - 1.4 * suave(k), yS + 0.5 * Math.sin(Math.PI * k), 0.55 - 0.3 * suave(k)];
  }
  return (
    <Lienzo cam={cam} fondo="#5f3dc4" ambiente={0.3} luz={{ pos: [-2.5, 6, 5], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial map={piso} roughness={0.8} />
      </mesh>
      <mesh receiveShadow position={[0, 3, -1.2]}>
        <planeGeometry args={[24, 6]} />
        <meshStandardMaterial color="#5f3dc4" roughness={0.9} />
      </mesh>
      {/* racks vecinos (apagados) para dar contexto */}
      {[-1.75, 1.75].map((x) => (
        <group key={x} position={[x, 0, -0.35]}>
          <Caja a={[1.3, altoRack, 0.8]} p={[0, altoRack / 2, 0]} c="#1b1f3b" />
          {Array.from({ length: N_SERV }, (_, i) => (
            <Caja key={i} a={[1.1, ALTO_U, 0.02]} p={[0, yServidor(i + 1), 0.405]} c="#2b2f4a" />
          ))}
        </group>
      ))}
      {/* el rack: postes, techo y base */}
      {[-0.62, 0.62].map((x) => (
        <Caja key={x} a={[0.08, altoRack, 0.8]} p={[x, altoRack / 2, 0]} c="#1b1f3b" />
      ))}
      <Caja a={[1.32, 0.08, 0.8]} p={[0, altoRack - 0.04, 0]} c="#1b1f3b" />
      <Caja a={[1.32, 0.12, 0.8]} p={[0, 0.06, 0]} c="#1b1f3b" />
      <Caja a={[1.2, altoRack - 0.2, 0.04]} p={[0, altoRack / 2, -0.38]} c="#14110f" />
      {Array.from({ length: N_SERV }, (_, i) => {
        const n = i + 1;
        const estado = n === 8 ? (e.alerta ? "alerta" : "viejo") : n <= e.nuevos ? "nuevo" : "viejo";
        return (
          <group key={n} position={[0, yServidor(n), 0.02]}>
            <Servidor n={n} estado={estado} parpadeo={n === 8 ? e.parpadeo : 0} />
          </group>
        );
      })}
      {paq ? (
        <group position={paq} rotation={[0.4, (e.paquete?.k ?? 0) * 3, 0]}>
          <Paquete />
        </group>
      ) : null}
      {e.alerta ? (
        <pointLight position={[0, yServidor(8), 0.8]} color={ROJO} intensity={e.parpadeo > 0.5 ? 3 : 0.5} distance={2.5} />
      ) : null}
      {e.ordenes !== undefined ? <Ordenes t={e.ordenes} fuera={e.ordenesFuera} /> : null}
    </Lienzo>
  );
};

const CAM_RACK: Camara = { pos: [1.2, 2.3, 10.2], mira: [0.22, 0.65, 0], fov: 38 };

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [1.3, 2.4, 10.8], mira: [0.22, 0.65, 0], fov: 38 }], [DUR.q4, CAM_RACK]], s);
  // 7 paquetes entran de arriba abajo entre 1.9 y 3.5 s ("actualizaron siete servidores")
  const T0 = 1.9;
  const PASO = 0.24;
  const k = (s - T0) / PASO;
  const nuevos = Math.max(0, Math.min(7, Math.floor(k)));
  const paquete = k >= 0 && k < 7 ? { n: Math.floor(k) + 1, k: k - Math.floor(k) } : undefined;
  return (
    <>
      <SalaServidores cam={cam} e={{ nuevos, alerta: false, parpadeo: 0, paquete }} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.7}>
          <Etiqueta fondo={C.yellow} size={56}>
            error de despliegue
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={3.7}>
          <Etiqueta fondo={VIEJO} size={50}>
            ✖ el 8 se quedó viejo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.7 * 30)} volume={0.28} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((T0 + (i + 1) * PASO) * 30)} volume={0.2} />
      ))}
      <Sfx src="boom.wav" at={Math.round(3.7 * 30)} volume={0.2} />
    </>
  );
};

const CAM_OCHO: Camara = { pos: [0.85, 1.0, 4.4], mira: [0.12, 0.25, 0], fov: 42 };

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam0 = camaraEn([[0, CAM_RACK], [1.6, CAM_OCHO], [DUR.q5, { pos: [0.8, 0.98, 4.2], mira: [0.12, 0.25, 0], fov: 42 }]], s);
  const alerta = s > 1.85;
  const cam = alerta ? temblor(cam0, s, 0.02 * Math.max(0, 1 - (s - 1.85) / 0.5)) : cam0;
  const parpadeo = alerta ? (Math.floor(s * 6) % 2 ? 1 : 0) : 0;
  return (
    <>
      <SalaServidores cam={cam} e={{ nuevos: 7, alerta, parpadeo }} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.35}>
          <Etiqueta fondo="#ffffff" size={50}>
            Knight Capital · 1 ago 2012
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1060}>
        <Pop en={2.4}>
          <Etiqueta fondo={ROJO} size={46}>
            ⚠️ despertó “Power Peg”
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={3.3}>
          <Etiqueta fondo={VIEJO} size={44}>
            sin usarse desde 2003
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.35 * 30)} volume={0.28} />
      <Sfx src="boom.wav" at={Math.round(1.85 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(2.4 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(3.3 * 30)} volume={0.25} />
    </>
  );
};

const Contador: React.FC<{ n: number }> = ({ n }) => (
  <div
    style={{
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: 92,
      color: C.yellow,
      lineHeight: 1,
      fontVariantNumeric: "tabular-nums",
      textShadow: "6px 6px 0 #14110f",
    }}
  >
    {n.toLocaleString("en-US")}
  </div>
);

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.8, 0.98, 4.2], mira: [0.12, 0.25, 0], fov: 42 }], [1.6, CAM_RACK], [DUR.q6, { pos: [1.25, 2.35, 10.6], mira: [0.22, 0.65, 0], fov: 38 }]], s);
  const n = Math.round(4_000_000 * Math.pow(clamp01(s / 3.3), 1.6));
  return (
    <>
      <SalaServidores cam={cam} e={{ nuevos: 7, alerta: true, parpadeo: Math.floor(s * 6) % 2, ordenes: s }} />
      <Velo alto={460} />
      <CentroSeguro top={300}>
        <Contador n={n} />
        <div style={{ height: 10 }} />
        <Etiqueta fondo="#ffffff" size={44}>
          🟩 compra · 🟥 venta
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <CentroSeguro top={1080}>
        <Pop en={3.3}>
          <Etiqueta fondo={NUEVO} size={46}>
            397 millones de acciones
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
          Fuente: SEC, orden del 16 oct 2013
        </div>
      </CentroSeguro>
      {Array.from({ length: 10 }, (_, i) => (
        <Sfx key={i} src="tick.wav" at={Math.round(i * 0.33 * 30)} volume={0.14} />
      ))}
      <Sfx src="ding.wav" at={Math.round(3.3 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 7 · Cierre en bucle ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const cam = camaraEn([[0, { pos: [0.35, 2.4, 7.6], mira: [0.14, 1.6, -0.2], fov: 42 }], [fin, CAM_INICIO]], s);
  const fuera = suave((s - 2.75) / 0.4);
  return (
    <>
      <Oficina cam={cam} t={s - fin} />
      <Velo alto={520} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={320}>
          <Etiqueta fondo="#94d82d" size={56}>
            ✅ revisa cada copia
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={1150}>
          <div style={{ display: "flex", gap: 10 }}>
            {Array.from({ length: 8 }, (_, i) => {
              const ok = s > 0.5 + i * 0.2;
              return (
                <div
                  key={i}
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 14,
                    border: "5px solid #14110f",
                    boxShadow: "5px 5px 0 #14110f",
                    background: ok ? NUEVO : "#ffffff",
                    fontFamily: MONO,
                    fontWeight: 700,
                    fontSize: 44,
                    color: "#0b1630",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {ok ? "✔" : i + 1}
                </div>
              );
            })}
          </div>
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.3} />
      {Array.from({ length: 8 }, (_, i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((0.5 + i * 0.2) * 30)} volume={0.18} />
      ))}
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 460 millones en 45 minutos 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía ocho semáforos 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía el olvidado causa el choque 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto error de despliegue 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Knight Capital Power Peg 3D", voz: "q5", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo cuatro millones de operaciones 3D", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR4 = linea(S, ESCENAS).total;

export const KnightCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={ROJO} musica="music-tension.wav" />
);
