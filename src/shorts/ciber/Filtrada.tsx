import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro, ZONA, ZONA_ANCHO } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { geoPieza, type DatosPieza } from "../../kit/three/Humanoide";
import { camaraEn } from "../../kit/three/Camara";
import {
  EdificioModerno,
  useLadrillo,
  useAdoquin,
} from "../../kit/three/Ciudad";
import { Puerta } from "../../kit/three/Escenario";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "./Llamada";
import llaveJson from "../../kit/three/piezas/llave.json";
import duraciones from "../../voz-duraciones.json";

// "Seguramente tu correo ya se filtró… y puedes comprobarlo hoy" — filtraciones de datos y Have I Been Pwned.
// Datos: Have I Been Pwned (gratuito, de Troy Hunt) superó en octubre de 2025 los 15,300 millones de cuentas
// filtradas; en la voz se dice "más de quince mil millones". Busca por correo y no pide la contraseña.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.06× cortada en 6 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: la llave entra de punta y de canto (como en el ojo de la cerradura); el sobre del espectador mira a la
// cámara; las hojas salen por la grieta del edificio y caen al piso.

const S = "ciber10" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const LL = llaveJson as Record<string, DatosPieza>;

/* ---------------- la montaña de sobres ---------------- */

const useSobreTex = (texto?: string) =>
  useTex(512, 340, (g) => {
    g.fillStyle = texto ? "#ffd43b" : "#f1f3f5";
    g.fillRect(0, 0, 512, 340);
    g.strokeStyle = texto ? "#e67700" : "#868e96";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(256, 180);
    g.lineTo(512, 0);
    g.stroke();
    if (texto) {
      g.fillStyle = "#14110f";
      g.font = "bold 56px sans-serif";
      g.textAlign = "center";
      g.fillText(texto, 256, 285);
    } else {
      g.fillStyle = "#e03131";
      g.fillRect(420, 250, 60, 60);
    }
  });

const R_MONTE = 2.3;
const PENDIENTE = 0.78;
const altura = (d: number) => Math.max(0, R_MONTE - d) * PENDIENTE;
const BOCA_TUBO = 4.3;
const N_MONTE = 1500;
const N_CAEN = 90;
const G = 7;

/** Sobres instanciados: el cerro y los que van cayendo del tubo (`t` en segundos; t=0 = cuadro 0). */
const Sobres: React.FC<{ t: number; tex: THREE.Texture }> = ({ t, tex }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const datos = useMemo(() => {
    const r = azar(1010);
    const monte = Array.from({ length: N_MONTE }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * R_MONTE;
      const y = altura(d) * (0.55 + 0.45 * Math.pow(r(), 0.3));
      return {
        x: Math.cos(a) * d,
        z: Math.sin(a) * d,
        y,
        rx: (r() - 0.5) * 0.9,
        ry: r() * Math.PI,
        rz: (r() - 0.5) * 0.9,
      };
    });
    const caen = Array.from({ length: N_CAEN }, (_, i) => {
      const a = r() * Math.PI * 2;
      const d = r() * 1.1;
      return {
        t0: -6 + i * 0.13,
        x: Math.cos(a) * d,
        z: Math.sin(a) * d,
        giro: 3 + r() * 6,
        ry: r() * Math.PI,
      };
    });
    return { monte, caen };
  }, []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    let c = 0;
    for (const s of datos.monte) {
      o.position.set(s.x, s.y, s.z);
      o.rotation.set(-Math.PI / 2 + s.rx, s.rz, s.ry);
      o.updateMatrix();
      im.setMatrixAt(c++, o.matrix);
    }
    for (const s of datos.caen) {
      const tt = t - s.t0;
      if (tt < 0) continue;
      const piso = altura(Math.hypot(s.x, s.z)) + 0.02;
      const tPiso = Math.sqrt((2 * (BOCA_TUBO - piso)) / G);
      const k = Math.min(1, tt / tPiso);
      const y = BOCA_TUBO - 0.5 * G * Math.min(tt, tPiso) ** 2;
      o.position.set(s.x * k, Math.max(piso, y), s.z * k);
      if (tt >= tPiso) o.rotation.set(-Math.PI / 2, 0, s.ry);
      else o.rotation.set(tt * s.giro, s.ry, tt * s.giro * 0.7);
      o.updateMatrix();
      im.setMatrixAt(c++, o.matrix);
    }
    im.count = c;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, N_MONTE + N_CAEN]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[0.3, 0.2, 0.012]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </instancedMesh>
  );
};

/** Tubo que vierte sobres desde arriba (con bridas). */
const Tubo: React.FC = () => (
  <group position={[0, BOCA_TUBO, 0]}>
    <mesh castShadow position={[0, 2.5, 0]}>
      <cylinderGeometry args={[0.42, 0.42, 5, 32, 1, true]} />
      <meshStandardMaterial
        color="#5c7cfa"
        metalness={0.5}
        roughness={0.35}
        side={THREE.DoubleSide}
      />
    </mesh>
    {[0.08, 1.4].map((y) => (
      <mesh key={y} castShadow position={[0, y, 0]}>
        <torusGeometry args={[0.44, 0.06, 12, 40]} />
        <meshStandardMaterial color="#364fc7" metalness={0.6} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

const POS_TUYO: [number, number, number] = [0.25, altura(0.85) + 0.08, 0.8];

/** El sobre del espectador, atrapado en el cerro, mirando a la cámara. */
const SobreTuyo: React.FC<{ t: number; tex: THREE.Texture }> = ({ t, tex }) => (
  <group position={POS_TUYO} rotation={[-0.42, 0.1, 0.05]} scale={1.3}>
    <mesh position={[0, 0, -0.012]}>
      <planeGeometry args={[0.78, 0.56]} />
      <meshBasicMaterial
        color="#ffe066"
        transparent
        opacity={0.55 + 0.35 * Math.sin(t * 5)}
        toneMapped={false}
      />
    </mesh>
    <Caja a={[0.68, 0.45, 0.02]} c="#fab005" />
    <mesh position={[0, 0, 0.011]}>
      <planeGeometry args={[0.68, 0.45]} />
      <meshStandardMaterial map={tex} roughness={0.7} />
    </mesh>
  </group>
);

const CAM_INICIO: Camara = {
  pos: [0.1, 2.8, 5.0],
  mira: [0.4, 0.75, 0],
  fov: 58,
};

const Montana: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => {
  const normal = useSobreTex();
  const tuyo = useSobreTex("tu@correo.com");
  return (
    <Lienzo
      cam={cam}
      fondo="#1b2a6b"
      ambiente={0.3}
      luz={{ pos: [3, 7, 5], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#2b3f8f" roughness={0.85} />
      </mesh>
      <Tubo />
      <Sobres t={t} tex={normal} />
      <SobreTuyo t={t} tex={tuyo} />
    </Lienzo>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={92} color={C.ink}>
      15,000,000,000+
    </Grande>
    <Sub size={50} color={C.ink}>
      cuentas filtradas
    </Sub>
  </CentroSeguro>
);

/* ---------------- 1 · Gancho ---------------- */

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_INICIO],
      [DUR.q1 + 0.1, { pos: [0.1, 2.6, 4.4], mira: [0.4, 0.8, 0], fov: 58 }],
    ],
    s,
  );
  return (
    <>
      <Montana cam={cam} t={s} />
      <Velo alto={640} />
      <TituloGancho />
      <Velo alto={330} abajo />
      <CentroSeguro top={1150}>
        <Pop en={2.85}>
          <Etiqueta fondo="#94d82d" size={56}>
            🔎 compruébalo hoy
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(2.85 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía (1/2): una copia entre miles de llaves ---------------- */

const METALES = [
  "#e0a526",
  "#adb5bd",
  "#c27c2c",
  "#d9b44a",
  "#868e96",
  "#f0c75e",
];
const N_LLAVES = 700;
const ESC_LLAVE = 0.5;
const R_CERRO = 1.25;
const altoLlaves = (d: number) => Math.max(0, R_CERRO - d) * 0.55;

const CerroLlaves: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const r = azar(77);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < N_LLAVES; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * R_CERRO;
      o.position.set(
        Math.cos(a) * d,
        0.08 + altoLlaves(d) * (0.5 + 0.5 * Math.pow(r(), 0.4)),
        Math.sin(a) * d,
      );
      o.rotation.set((r() - 0.5) * 0.8, r() * Math.PI * 2, (r() - 0.5) * 0.8);
      o.scale.setScalar(ESC_LLAVE);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, col.set(METALES[i % METALES.length]));
    }
    im.count = N_LLAVES;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geoPieza(LL.llave), undefined, N_LLAVES]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial metalness={0.75} roughness={0.3} />
    </instancedMesh>
  );
};

/** La copia de tu llave: dorada, con llavero rojo. Acostada; la punta hacia +x. */
const TuLlave: React.FC = () => (
  <group>
    <mesh castShadow geometry={geoPieza(LL.llave)}>
      <meshStandardMaterial
        color="#ffd43b"
        metalness={0.7}
        roughness={0.25}
        emissive="#ffd43b"
        emissiveIntensity={0.25}
      />
    </mesh>
    <mesh castShadow position={[-0.2, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.07, 0.018, 10, 28]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
    </mesh>
    <Caja a={[0.2, 0.02, 0.13]} p={[-0.36, 0, 0]} c="#e03131" />
  </group>
);

const Deposito: React.FC = () => {
  const lado = 3.0;
  return (
    <group>
      <Caja a={[lado, 0.08, lado]} p={[0, 0.04, 0]} c="#364fc7" m={0.4} />
      {[-1, 1].map((k) => (
        <React.Fragment key={k}>
          <Caja
            a={[lado, 0.45, 0.08]}
            p={[0, 0.26, (k * lado) / 2]}
            c="#4263eb"
            m={0.4}
          />
          <Caja
            a={[0.08, 0.45, lado]}
            p={[(k * lado) / 2, 0.26, 0]}
            c="#4263eb"
            m={0.4}
          />
        </React.Fragment>
      ))}
    </group>
  );
};

const T_CAE = 0.5;
const DUR_CAE = 1.0;
const FIN_LLAVE: [number, number, number] = [
  0.15,
  0.08 + altoLlaves(0.35) + 0.04,
  0.3,
];

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const k = clamp01((s - T_CAE) / DUR_CAE);
  const y = interpolate(k * k, [0, 1], [3.0, FIN_LLAVE[1]]);
  const giro = (1 - k) * 7;
  const cam = camaraEn(
    [
      [0, { pos: [0.0, 3.4, 4.6], mira: [0.4, 0.45, 0], fov: 46 }],
      [
        DUR.q2 + 0.1,
        { pos: [0.1, 2.7, 3.4], mira: [0.35, 0.4, 0.15], fov: 46 },
      ],
    ],
    s,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b2a6b"
        ambiente={0.3}
        luz={{ pos: [2.5, 6, 4], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 16]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.85} />
        </mesh>
        <Deposito />
        <CerroLlaves />
        <group
          position={[FIN_LLAVE[0], y, FIN_LLAVE[2]]}
          rotation={[giro * 0.6, giro, giro * 0.3]}
          scale={ESC_LLAVE * 1.7}
        >
          <TuLlave />
        </group>
      </Lienzo>
      <Velo alto={600} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffd43b" size={58}>
          🔑 una copia de tu llave
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <CentroSeguro top={1150}>
        <Pop en={2.6}>
          <Etiqueta fondo="#ffffff" size={56}>
            …entre miles más
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(T_CAE * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round((T_CAE + DUR_CAE) * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(2.6 * 30)} volume={0.25} />
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): cambia la cerradura ---------------- */

const CERR: [number, number, number] = [0.38, 1.25, 0.03]; // frente de la hoja de la puerta
const T_SALE = 0.4;
const T_ENTRA = 1.5;
const T_PRUEBA = 2.55;

/** Cilindro de la cerradura (rosa fija + bombín que sale o entra por el frente). */
const Bombin: React.FC<{ color: string; z: number; giro?: number }> = ({
  color,
  z,
  giro = 0,
}) => (
  <group position={[0, 0, z]} rotation={[0, 0, giro]}>
    <mesh castShadow geometry={geoPieza(LL.bombin)}>
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.25} />
    </mesh>
  </group>
);

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const ladrillo = useLadrillo([4, 3]);
  // bombín viejo (dorado) sale hacia el frente y cae; el nuevo (azul acero) entra y gira para asentarse
  const kSale = suave((s - T_SALE) / 0.7);
  const viejoZ = 0.25 * kSale;
  const viejoY = -(Math.max(0, s - T_SALE - 0.55) ** 2) * 6;
  const kEntra = suave((s - T_ENTRA) / 0.6);
  const nuevoZ = 0.3 * (1 - kEntra);
  // la copia se acerca de punta, choca y rebota
  const kPrueba = clamp01((s - T_PRUEBA) / 0.35);
  const rebote =
    s > T_PRUEBA + 0.35 ? Math.min(1, (s - T_PRUEBA - 0.35) / 0.3) : 0;
  const llaveZ = interpolate(kPrueba, [0, 1], [0.55, 0.2]) + rebote * 0.18;
  const cam = camaraEn(
    [
      [0, { pos: [0.05, 1.5, 1.75], mira: [0.5, 1.1, 0.05], fov: 40 }],
      [
        DUR.q3 + 0.1,
        { pos: [0.12, 1.45, 1.5], mira: [0.5, 1.1, 0.05], fov: 40 },
      ],
    ],
    s,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b2a6b"
        ambiente={0.3}
        luz={{ pos: [2, 4, 5], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow position={[0, 1.5, -0.08]}>
          <planeGeometry args={[6, 3]} />
          <meshStandardMaterial
            map={ladrillo}
            color="#c4512b"
            roughness={0.85}
          />
        </mesh>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color="#5c3d1e" roughness={0.8} />
        </mesh>
        <Puerta color="#0b7285" />
        <group position={CERR}>
          <mesh castShadow geometry={geoPieza(LL.rosa)}>
            <meshStandardMaterial
              color="#ced4da"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
          {s < T_SALE + 1.2 ? (
            <group position={[0, viejoY, 0]}>
              <Bombin color="#f0c75e" z={viejoZ} giro={kSale * 0.8} />
            </group>
          ) : null}
          {s >= T_ENTRA ? (
            <Bombin color="#4dabf7" z={nuevoZ} giro={(1 - kEntra) * 3} />
          ) : null}
          {s >= T_PRUEBA - 0.2 ? (
            // de punta hacia la puerta (-z) y de canto (hoja vertical, como entra en el ojo)
            <group
              position={[0, 0, 0.06 + llaveZ]}
              rotation={[0, Math.PI / 2, 0]}
            >
              <group
                rotation={[Math.PI / 2, 0, 0]}
                position={[0.06, 0, 0]}
                scale={0.32}
              >
                <TuLlave />
              </group>
            </group>
          ) : null}
        </group>
      </Lienzo>
      <Velo alto={600} />
      <CentroSeguro top={320}>
        {s < 2.2 ? (
          <Etiqueta fondo="#ffffff" size={56}>
            🤷 no sabes quién la tiene
          </Etiqueta>
        ) : (
          <Pop en={2.2}>
            <Etiqueta fondo="#4dabf7" size={56}>
              🔒 cambia la cerradura
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={330} abajo />
      <CentroSeguro top={1150}>
        <Pop en={T_PRUEBA + 0.35}>
          <Etiqueta fondo="#ff8787" size={52}>
            ❌ la copia ya no entra
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(T_SALE * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round((T_ENTRA + 0.6) * 30)} volume={0.3} />
      <Sfx
        src="boom.wav"
        at={Math.round((T_PRUEBA + 0.35) * 30)}
        volume={0.25}
      />
    </>
  );
};

/* ---------------- 3 · Concepto: la filtración ---------------- */

const useHojaTex = () =>
  useTex(256, 330, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 330);
    g.fillStyle = "#1c7ed6";
    g.fillRect(0, 0, 256, 44);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 2 ? "#adb5bd" : "#495057";
      g.fillRect(20, 66 + i * 28, 120 + ((i * 53) % 90), 12);
    }
  });

const GRIETA: [number, number, number] = [0.2, 3.3, 1.02];
const N_HOJAS = 220;

const useGrietaGeo = () =>
  useMemo(() => {
    const p = [
      [-0.55, 0.05],
      [-0.25, 0.22],
      [-0.05, 0.05],
      [0.2, 0.3],
      [0.35, 0.08],
      [0.6, 0.18],
      [0.45, -0.05],
      [0.2, -0.22],
      [0.0, -0.08],
      [-0.3, -0.25],
    ];
    const sh = new THREE.Shape();
    sh.moveTo(p[0][0], p[0][1]);
    p.slice(1).forEach(([x, y]) => sh.lineTo(x, y));
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false });
  }, []);

const Hojas: React.FC<{ s: number; tex: THREE.Texture }> = ({ s, tex }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const vuelos = useMemo(() => {
    const r = azar(4242);
    return Array.from({ length: N_HOJAS }, (_, i) => ({
      t0: 0.3 + r() * 4.6,
      vx: (r() - 0.5) * 1.6,
      vy: 0.3 + r() * 0.8,
      vz: 0.9 + r() * 1.1,
      giro: 2 + r() * 4,
      fase: r() * 6,
      yaw: r() * Math.PI,
      piso: 0.01 + (i % 6) * 0.006,
    }));
  }, []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    const g = 2.2; // las hojas planean
    let c = 0;
    for (const v of vuelos) {
      const t = s - v.t0;
      if (t < 0) continue;
      const h = GRIETA[1] - v.piso;
      const tPiso = (v.vy + Math.sqrt(v.vy * v.vy + 2 * g * h)) / g;
      const tt = Math.min(t, tPiso);
      o.position.set(
        GRIETA[0] + v.vx * tt + Math.sin(tt * 3 + v.fase) * 0.15,
        GRIETA[1] + v.vy * tt - 0.5 * g * tt * tt,
        GRIETA[2] + v.vz * tt,
      );
      if (t >= tPiso) {
        o.position.y = v.piso;
        o.rotation.set(-Math.PI / 2, 0, v.yaw);
      } else
        o.rotation.set(
          Math.sin(tt * v.giro) * 1.2,
          v.yaw + tt,
          Math.cos(tt * v.giro) * 0.6,
        );
      o.updateMatrix();
      im.setMatrixAt(c++, o.matrix);
    }
    im.count = c;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, N_HOJAS]}
      castShadow
      receiveShadow
    >
      <planeGeometry args={[0.24, 0.31]} />
      <meshStandardMaterial
        map={tex}
        roughness={0.8}
        side={THREE.DoubleSide}
        userData={{ outlineParameters: { visible: false } }}
      />
    </instancedMesh>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const hoja = useHojaTex();
  const grieta = useGrietaGeo();
  const adoquin = useAdoquin([3, 3]);
  const abre = suave(s / 0.5);
  const cam = camaraEn(
    [
      [0, { pos: [1.4, 3.0, 12.5], mira: [0.8, 2.6, 0.6], fov: 50 }],
      [DUR.q4 + 0.1, { pos: [1.7, 2.8, 10.6], mira: [0.8, 2.4, 1.0], fov: 50 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo
        cam={cam}
        fondo="#1b2a6b"
        ambiente={0.3}
        luz={{ pos: [3, 8, 6], intensidad: 4 }}
        contorno={0.004}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial
            map={adoquin}
            color="#adb5bd"
            roughness={0.85}
          />
        </mesh>
        <EdificioModerno ancho={3} alto={6.4} color="#0b7285" />
        <mesh geometry={grieta} position={GRIETA} scale={[abre, abre, 1]}>
          <meshBasicMaterial
            color={Math.sin(s * 8) > 0 ? "#ff2b2b" : "#14110f"}
            toneMapped={false}
          />
        </mesh>
        <Hojas s={s} tex={hoja} />
      </Lienzo>
      <Velo alto={600} />
      <CentroSeguro top={320} gap={14}>
        <Etiqueta fondo="#ff8787" size={62}>
          📂 filtración de datos
        </Etiqueta>
        <Pop en={1.85}>
          <Etiqueta fondo="#ffffff" size={50}>
            🏢 hackean a una empresa
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <CentroSeguro top={1150}>
        <Pop en={3.4}>
          <Etiqueta fondo="#ffd43b" size={52}>
            📋 tus datos → a listas
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="boom.wav" at={0} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(1.85 * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(3.4 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Have I Been Pwned ---------------- */

const T_CUENTA = [0.4, 3.4];
const T_ESCRIBE = 5.5;
const T_BUSCA = 6.6;
const T_RESULT = 7.1;
const CORREO = "tu@correo.com";
const FILAS = [
  "Tienda en línea · 2019",
  "Red social · 2021",
  "App de juegos · 2023",
];

const Navegador: React.FC<{ s: number }> = ({ s }) => {
  const k = suave((s - T_CUENTA[0]) / (T_CUENTA[1] - T_CUENTA[0]));
  const cuenta = Math.round((15e9 * k) / 1e8) * 1e8;
  const letras = Math.floor(clamp01((s - T_ESCRIBE) / 0.8) * CORREO.length);
  const busca = s >= T_BUSCA && s < T_BUSCA + 0.25;
  const res = s >= T_RESULT;
  return (
    <div
      style={{
        position: "absolute",
        left: ZONA.izq + 24,
        width: ZONA_ANCHO - 48,
        top: 300,
        background: "#ffffff",
        borderRadius: 34,
        border: "6px solid #14110f",
        boxShadow: "0 14px 0 #14110f",
        overflow: "hidden",
        fontFamily: FONT,
        color: "#14110f",
      }}
    >
      <div
        style={{
          background: "#e9ecef",
          borderBottom: "5px solid #14110f",
          padding: "14px 24px",
          fontFamily: MONO,
          fontSize: 30,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <span>🔒</span>
        <span>haveibeenpwned.com</span>
      </div>
      <div
        style={{
          padding: "18px 30px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 52 }}>Have I Been Pwned</div>
        <div
          style={{
            marginTop: 8,
            background: "#2b8a3e",
            color: "#ffffff",
            fontWeight: 900,
            fontSize: 32,
            borderRadius: 14,
            padding: "2px 18px",
          }}
        >
          gratis
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 64,
            marginTop: 12,
            color: "#c92a2a",
          }}
        >
          {cuenta.toLocaleString("en-US")}+
        </div>
        <div style={{ fontWeight: 800, fontSize: 36, color: "#495057" }}>
          cuentas filtradas
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 20, width: "100%" }}>
          <div
            style={{
              flex: 1,
              border: "5px solid #14110f",
              borderRadius: 18,
              padding: "12px 18px",
              fontFamily: MONO,
              fontSize: 36,
              color: letras ? "#14110f" : "#adb5bd",
              minHeight: 46,
            }}
          >
            {letras ? CORREO.slice(0, letras) : "tu correo"}
            {s >= T_ESCRIBE && s < T_BUSCA && Math.floor(s * 4) % 2 === 0
              ? "|"
              : ""}
          </div>
          <div
            style={{
              background: "#1c7ed6",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: 36,
              borderRadius: 18,
              border: "5px solid #14110f",
              padding: "12px 20px",
              scale: busca ? "0.92" : "1",
            }}
          >
            🔎
          </div>
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#495057",
            marginTop: 10,
          }}
        >
          no pide tu contraseña
        </div>
        <div style={{ width: "100%", marginTop: 10 }}>
          {res ? (
            <Pop en={T_RESULT}>
              <div
                style={{
                  background: "#e03131",
                  color: "#ffffff",
                  fontWeight: 900,
                  fontSize: 38,
                  borderRadius: 18,
                  padding: "8px 14px",
                  textAlign: "center",
                }}
              >
                😱 Apareció en 3 filtraciones
              </div>
              {FILAS.map((f, i) => (
                <div
                  key={f}
                  style={{
                    opacity: s >= T_RESULT + 0.25 + i * 0.2 ? 1 : 0,
                    fontSize: 30,
                    fontWeight: 800,
                    padding: "5px 6px",
                    borderBottom: "3px solid #dee2e6",
                  }}
                >
                  ⚠️ {f}
                </div>
              ))}
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 24,
                  color: "#868e96",
                  marginTop: 4,
                  textAlign: "center",
                }}
              >
                Ejemplo simplificado
              </div>
            </Pop>
          ) : null}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 26,
            color: "#ffffff",
            background: "#0b1630",
            borderRadius: 12,
            padding: "4px 14px",
            marginTop: 6,
          }}
        >
          Fuente: Have I Been Pwned, 2025
        </div>
      </div>
    </div>
  );
};

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const ang = 0.25 - s * 0.03;
  const cam: Camara = {
    pos: [Math.sin(ang) * 6, 3.2, Math.cos(ang) * 6],
    mira: [0.4, 1.6, 0],
    fov: 58,
  };
  return (
    <>
      <Montana cam={cam} t={s + 4} />
      <div
        style={{ position: "absolute", inset: 0, background: "#0b1630aa" }}
      />
      <Navegador s={s} />
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(T_CUENTA[1] * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(T_BUSCA * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(T_RESULT * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 0.2;
  const cam = camaraEn(
    [
      [0, { pos: [0.1, 2.6, 4.4], mira: [0.4, 0.8, 0], fov: 58 }],
      [fin, CAM_INICIO],
    ],
    s,
  );
  const fuera = suave((s - 2.2) / 0.45);
  return (
    <>
      <Montana cam={cam} t={s - fin} />
      <Velo alto={640} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#ff8787" size={60}>
            ⚠️ si aparece…
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={1150}>
          <Pop en={1.0}>
            <Etiqueta fondo="#94d82d" size={60}>
              🔑 cambia esa clave
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      </div>
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={0} volume={0.3} />
      <Sfx src="ding.wav" at={30} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho sobres 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía llaves 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía cerradura 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto filtración 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Have I Been Pwned", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "5 Cierre cambia la clave 3D", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_CIBER10 = linea(S, ESCENAS).total;

export const FiltradaCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />
);
