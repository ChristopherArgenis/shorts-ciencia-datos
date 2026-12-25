import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { azar } from "../../kit/three/Espacio";
import { useTexLetras } from "../../kit/three/Utileria";
import { pistaGiro, pistaPos, useMezclador } from "../../kit/three/Animacion";
import { Multitud } from "../../kit/three/Escenario";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "./Cohete";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #9 · "Pepsi esperaba 2 ganadores y salieron 800,000" (Pepsi Number Fever, Filipinas, 1992).
// Datos: el 25 de mayo de 1992 se anunció el 349 como número ganador del premio mayor (1 millón de pesos, unos US$40,000).
// Debía haber 2 tapitas premiadas, pero el 349 estaba impreso en unas 800,000 (las fuentes dan de 600,000 a 800,000).
// Pagar a todos habría costado unos US$32,000 millones; al final Pepsi dio 500 pesos a 486,170 personas (US$8.9 millones).
// Fuentes: Bloomberg Businessweek (2020), "Number Fever: The Pepsi Contest That Became a Deadly Fiasco";
// Christian Science Monitor (1993); TIME (1993).
// Combina las tres herramientas aprobadas, como el #8: tomas de Blender con Cinematic City (las tapitas en el mostrador y la
// tienda sari-sari, public/cine/err9; escena en blender/err9), piezas animadas con «threejs-animation» (la tómbola, la prensa
// que estampa el 349 y el mar de tapitas) y LienzoCine con la lente nítida del #8. Sin logotipos: la marca solo se nombra.
// Voz: VoxCPM2 local (voz "C", semilla 7), una toma cortada en 7 frases (scripts/voz-elevenlabs.json → err9).
// Zona segura: x 48–888 · y 288–1248.

const S = "err9" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const AZUL = "#1c3faa";
const ORO = "#f59f00";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/* ================= Tomas de Blender ================= */

const Plano: React.FC<{ n: number; foco: [number, number]; zoom: [number, number]; dur: number; s: number; mano?: number }> = ({
  n,
  foco,
  zoom,
  dur,
  s,
  mano: fuerza = 1,
}) => {
  const k = suave(s / dur);
  const z = zoom[0] + (zoom[1] - zoom[0]) * k;
  const dx = (Math.sin(s * 0.71 + n) * 3 + Math.sin(s * 1.9 + 2 * n) * 1.2) * fuerza;
  const dy = (Math.sin(s * 0.53 + 1.3 * n) * 3 + Math.sin(s * 1.37 + n) * 1.2) * fuerza;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b0d12" }}>
      <Img
        src={staticFile(`cine/err9/plano${n}.jpg`)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: `${foco[0]}px ${foco[1]}px`,
          transform: `translate(${dx}px, ${dy}px) scale(${z * 1.012})`,
        }}
      />
    </div>
  );
};

/** Tapitas héroe al frente de la toma 1 (px de pantalla). */
const TAPAS: [number, number] = [470, 1240];
const Z_GANCHO: [number, number] = [1.06, 1.12];

/* ================= Texto en canvas ================= */

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, fuente = "Poppins") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/** Boleto de rifa: papel con borde dentado y, si `num`, el 349 impreso. */
const dibujaBoleto = (g: CanvasRenderingContext2D, fondo: string, num: string | null, tinta = "#c92a2a") => {
  g.fillStyle = fondo;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(0,0,0,0.35)";
  g.setLineDash([10, 10]);
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(150, 0);
  g.lineTo(150, 256);
  g.stroke();
  g.setLineDash([]);
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 246);
  texto(g, "★", 75, 128, 90, tinta, 800);
  if (num) texto(g, num, 330, 136, 150, tinta, 800, MONO);
  else {
    g.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = 0; i < 3; i++) g.fillRect(200, 70 + i * 50, 250 - i * 50, 18);
  }
};

/* ================= 2 · La tómbola (un solo boleto premiado) ================= */

const Tombola: React.FC<{ s: number; sale: number }> = ({ s, sale }) => {
  const tambor = useRef<THREE.Group>(null);
  const premio = useRef<THREE.Group>(null);
  const clipsTambor = useMemo(() => {
    const T = [0, 1, 2, 3, 4, 5, 6];
    return [new THREE.AnimationClip("gira", 6, [pistaGiro("", new THREE.Vector3(1, 0, 0), T, T.map((t) => t * 260 - 40 * Math.max(0, t - sale)))])];
  }, [sale]);
  const clipsPremio = useMemo(() => {
    const T = [0, sale, sale + 0.25, sale + 0.7, sale + 1.4];
    return [
      new THREE.AnimationClip("sale", T[4], [
        pistaPos("", T, [
          [0, 0.05, 0],
          [0, 0.05, 0],
          [0.05, 0.42, 0.1],
          [0.02, 0.62, 0.55],
          [0, 0.58, 0.78],
        ]),
        pistaGiro("", new THREE.Vector3(1, 0.25, 0).normalize(), T, [0, 0, 220, 330, 360]),
      ]),
    ];
  }, [sale]);
  useMezclador(tambor, clipsTambor, s);
  useMezclador(premio, clipsPremio, s);
  const oro = useTexLetras(512, 256, (g) => dibujaBoleto(g, "#ffd43b", "349", "#c92a2a"));
  const colores = ["#f1f3f5", "#74c0fc", "#ff8787", "#8ce99a", "#ffe066"];
  const boletos = useMemo(() => {
    const r = azar(4);
    return Array.from({ length: 46 }, () => ({
      p: [(r() - 0.5) * 0.7, (r() - 0.5) * 0.36, (r() - 0.5) * 0.36] as [number, number, number],
      g: [r() * 6, r() * 6, r() * 6] as [number, number, number],
      c: colores[Math.floor(r() * colores.length)],
    }));
  }, []);
  const R = 0.32;
  const L = 0.9;
  return (
    <group>
      {/* mesa roja de feria */}
      <mesh receiveShadow position={[0, -0.62, 0]}>
        <boxGeometry args={[3, 0.06, 2]} />
        <meshStandardMaterial color="#a61e1e" roughness={0.6} />
      </mesh>
      {/* soportes en A */}
      {[-L / 2 - 0.06, L / 2 + 0.06].map((x) => (
        <group key={x} position={[x, -0.3, 0]}>
          {[-1, 1].map((k) => (
            <mesh key={k} castShadow position={[0, 0, k * 0.15]} rotation={[k * 0.45, 0, 0]}>
              <boxGeometry args={[0.04, 0.7, 0.04]} />
              <meshStandardMaterial color="#5c3a1e" roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={tambor}>
        {/* tambor hexagonal: aristas de metal y caras de acrílico */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R, R, L, 6, 1, false]} />
          <meshPhysicalMaterial color="#d0ebff" transparent opacity={0.16} roughness={0.05} metalness={0} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} castShadow position={[0, Math.cos(a) * R, Math.sin(a) * R]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, L, 10]} />
              <meshStandardMaterial color="#ced4da" metalness={1} roughness={0.2} />
            </mesh>
          );
        })}
        {[-L / 2, L / 2].map((x) => (
          <mesh key={x} castShadow position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[R + 0.01, R + 0.01, 0.03, 6]} />
            <meshStandardMaterial color={ORO} metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {boletos.map((b, i) => (
          <mesh key={i} position={b.p} rotation={b.g} castShadow>
            <boxGeometry args={[0.16, 0.08, 0.004]} />
            <meshStandardMaterial color={b.c} roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* eje y manivela */}
      <mesh position={[L / 2 + 0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.3, 12]} />
        <meshStandardMaterial color="#adb5bd" metalness={1} roughness={0.25} />
      </mesh>
      <group ref={premio}>
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.16, 0.004]} />
          <meshStandardMaterial color="#ffd43b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.0025]}>
          <planeGeometry args={[0.32, 0.16]} />
          <meshStandardMaterial map={oro} roughness={0.5} emissive="#ffffff" emissiveMap={oro} emissiveIntensity={0.25} />
        </mesh>
      </group>
    </group>
  );
};

/* ================= 3 · La imprenta que estampa el 349 en todos ================= */

const PASO = 0.2; // separación de boletos en la banda (m)
const VEL = 0.55; // m/s
const Z_SELLO = -0.55;

const Imprenta: React.FC<{ s: number }> = ({ s }) => {
  const sello = useRef<THREE.Group>(null);
  const clips = useMemo(() => {
    // baja y sube cada vez que un boleto pasa debajo (periodo = PASO / VEL)
    const per = PASO / VEL;
    const T: number[] = [];
    const P: [number, number, number][] = [];
    for (let k = 0; k < 40; k++) {
      const t0 = k * per;
      T.push(t0, t0 + per * 0.4, t0 + per * 0.5, t0 + per * 0.62);
      P.push([0, 0.32, Z_SELLO], [0, 0.32, Z_SELLO], [0, 0.07, Z_SELLO], [0, 0.32, Z_SELLO]);
    }
    return [new THREE.AnimationClip("sella", T[T.length - 1], [pistaPos("", T, P)])];
  }, []);
  useMezclador(sello, clips, s);
  const blanco = useTexLetras(512, 256, (g) => dibujaBoleto(g, "#f8f9fa", null));
  const impreso = useTexLetras(512, 256, (g) => dibujaBoleto(g, "#f8f9fa", "349"));
  const per = PASO / VEL;
  // fase del sello: el boleto queda debajo en t0 + per*0.5 → desfase de la banda para que coincida
  const z0 = Z_SELLO - VEL * (per * 0.5);
  const N = 18;
  return (
    <group>
      {/* banda transportadora a lo largo de la pantalla (hacia la cámara) */}
      <mesh receiveShadow position={[0, -0.02, 0.2]}>
        <boxGeometry args={[0.5, 0.04, 3.4]} />
        <meshStandardMaterial color="#212529" roughness={0.85} />
      </mesh>
      {[-0.27, 0.27].map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, 0.0, 0.2]}>
          <boxGeometry args={[0.04, 0.08, 3.4]} />
          <meshStandardMaterial color="#1c7ed6" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, -0.3, 0]}>
        <boxGeometry args={[4, 0.04, 5]} />
        <meshStandardMaterial color="#2b2f36" roughness={0.9} />
      </mesh>
      {/* pórtico de la prensa */}
      {[-0.33, 0.33].map((x) => (
        <mesh key={x} castShadow position={[x, 0.3, Z_SELLO]}>
          <boxGeometry args={[0.06, 0.64, 0.12]} />
          <meshStandardMaterial color={ROJO} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.62, Z_SELLO]}>
        <boxGeometry args={[0.74, 0.1, 0.16]} />
        <meshStandardMaterial color={ROJO} metalness={0.3} roughness={0.4} />
      </mesh>
      <group ref={sello}>
        <mesh castShadow position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.26, 16]} />
          <meshStandardMaterial color="#adb5bd" metalness={1} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.3, 0.06, 0.16]} />
          <meshStandardMaterial color="#343a40" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
      {Array.from({ length: N }, (_, i) => {
        const z = z0 - 1.8 + ((i * PASO + s * VEL) % (N * PASO));
        const listo = z > Z_SELLO + 0.02;
        return (
          <group key={i} position={[0, 0.003, z]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
            <mesh receiveShadow castShadow>
              <planeGeometry args={[0.3, 0.15]} />
              <meshStandardMaterial map={listo ? impreso : blanco} roughness={0.7} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ================= 4 · Un mar de tapitas iguales ================= */

const geoTapita = () => {
  const g = new THREE.CylinderGeometry(0.0165, 0.0164, 0.0062, 84, 3, true);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = clamp01((0.0031 - y) / 0.0062); // 0 arriba, 1 abajo
    const r = 0.0148 + k * 0.0016 + 0.0011 * k * Math.cos(21 * a);
    p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
  }
  g.computeVertexNormals();
  return g;
};

const MarTapitas: React.FC<{ s: number }> = ({ s }) => {
  const nx = 60;
  const nz = 60;
  const n = nx * nz;
  const cuerpo = useRef<THREE.InstancedMesh>(null);
  const forro = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(geoTapita, []);
  const tex = useTexLetras(512, 512, (g) => {
    g.fillStyle = "#d2d0c8";
    g.fillRect(0, 0, 512, 512);
    texto(g, "349", 256, 246, 190, "#1c2030", 900, "Poppins");
    texto(g, "₱1,000,000", 256, 368, 38, "#a61e1e", 800, "Poppins");
  });
  const datos = useMemo(() => {
    const r = azar(9);
    return Array.from({ length: n }, (_, i) => ({
      x: ((i % nx) - (nx - 1) / 2) * 0.036 + (r() - 0.5) * 0.004,
      z: (Math.floor(i / nx) - (nz - 1) / 2) * 0.036 + (r() - 0.5) * 0.004,
      yaw: (r() - 0.5) * 0.5,
      d: r(),
    }));
  }, [n]);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const col = new THREE.Color();
    datos.forEach((d, i) => {
      // aparecen en ola desde el centro: primero una, luego miles
      const dist = Math.hypot(d.x, d.z);
      const k = suave((s * 0.55 - dist * 1.6 - 0.05) / 0.25) * (dist < 0.02 ? 1 : 1);
      const sc = Math.max(0.0001, dist < 0.02 ? 1 : k);
      e.set(0, d.yaw, 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(d.x, 0.0031 * sc, d.z), q, new THREE.Vector3(sc, sc, sc));
      cuerpo.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(d.x, 0.0063 * sc, d.z), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))), new THREE.Vector3(sc, sc, sc));
      forro.current?.setMatrixAt(i, m);
      cuerpo.current?.setColorAt(i, col.set(["#1c3faa", "#1c3faa", "#c92a2a", "#dee2e6"][Math.floor(d.d * 4)]));
    });
    if (cuerpo.current) {
      cuerpo.current.instanceMatrix.needsUpdate = true;
      if (cuerpo.current.instanceColor) cuerpo.current.instanceColor.needsUpdate = true;
    }
    if (forro.current) forro.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh receiveShadow position={[0, -0.002, 0]}>
        <boxGeometry args={[6, 0.004, 6]} />
        <meshStandardMaterial color="#5c2d12" roughness={0.45} />
      </mesh>
      <instancedMesh ref={cuerpo} args={[geo, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" metalness={0.55} roughness={0.3} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={forro} args={[undefined, undefined, n]} receiveShadow frustumCulled={false}>
        <circleGeometry args={[0.0147, 42]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </instancedMesh>
    </group>
  );
};

/* ================= Escenas ================= */

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Etiqueta fondo="#ffffff" size={46}>
      esperaban 2 ganadores
    </Etiqueta>
    <div style={{ height: 6 }} />
    <Grande size={168} color={C.yellow}>
      800,000
    </Grande>
    <Sub size={50} color={C.ink}>
      tapitas con el número premiado
    </Sub>
  </CentroSeguro>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1205 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", textShadow: "0 2px 6px #000" }}>{children}</div>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={1} foco={TAPAS} zoom={Z_GANCHO} dur={DUR.q1} s={s} mano={suave(s / 0.8)} />
      <Velo alto={640} />
      <TituloGancho />
      <Velo alto={380} abajo />
      <Fuente>Pepsi Number Fever · Filipinas, 1992</Fuente>
      <Sfx src="pop.wav" at={0} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const sale = 0.55;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.55, 0.5, 2.6], mira: [0, 0.12, 0], fov: 34 }],
        [DUR.q2, { pos: [0.25, 0.5, 2.25], mira: [0, 0.3, 0.3], fov: 34 }],
      ],
      s,
    ),
    s,
    0.5,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#3b0d0d"
        sol={{ pos: [1.2, 2.4, 2.0], color: colorSol(32), intensidad: 4, caja: 1.5 }}
        cielo={{ arriba: "#ffd8a8", abajo: "#5c1a1a", intensidad: 0.55 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Tombola s={s} sale={sale} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={54}>
          🎟️ como una rifa
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={sale + 0.4}>
          <Etiqueta fondo={ORO} size={46}>
            1 solo boleto premiado
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="ding.wav" at={Math.round((sale + 0.4) * 30)} volume={0.3} />
    </>
  );
};

const Imprime = () => {
  const s = useCurrentFrame() / 30;
  const per = PASO / VEL;
  const golpes = Array.from({ length: Math.ceil(DUR.q3 / per) }, (_, k) => k * per + per * 0.5);
  const copias = Math.round(1 + Math.pow(clamp01(s / (DUR.q3 - 0.4)), 3.2) * 799999);
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.45, 1.05, 1.15], mira: [0, 0, -0.2], fov: 38 }],
        [DUR.q3, { pos: [0.35, 0.95, 0.95], mira: [0, 0, -0.3], fov: 38 }],
      ],
      s,
    ),
    s,
    0.4,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#10151f"
        sol={{ pos: [1.0, 2.6, 1.2], color: colorSol(35), intensidad: 4, caja: 1.6 }}
        cielo={{ arriba: "#a5d8ff", abajo: "#343a40", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Imprenta s={s} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={50}>
          🖨️ la imprenta copió el número
        </Etiqueta>
        <div style={{ height: 14 }} />
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 74,
            color: copias > 2 ? "#ff8787" : C.yellow,
            textShadow: "0 4px 14px #000",
          }}
        >
          349 × {copias.toLocaleString("en-US")}
        </div>
      </CentroSeguro>
      <Velo alto={340} abajo />
      {golpes
        .filter((t) => t < DUR.q3)
        .map((t) => (
          <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.18} />
        ))}
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.02, 0.13, 0.11], mira: [0, 0, 0], fov: 36 }],
        [0.5, { pos: [0.03, 0.2, 0.18], mira: [0, 0, 0], fov: 36 }],
        [DUR.q4, { pos: [0.25, 1.05, 0.95], mira: [0, 0, -0.08], fov: 36 }],
      ],
      s,
    ),
    s,
    0.2,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#1a0f0a"
        sol={{ pos: [0.8, 2.2, 1.4], color: colorSol(30), intensidad: 4, caja: 1.4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#3b1d0b", intensidad: 0.55 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <MarTapitas s={s} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={ORO} size={62}>
          duplicado
        </Etiqueta>
        <div style={{ height: 14 }} />
        <Pop en={0.9}>
          <Sub size={46} color={C.ink}>
            un dato que debía ser único se repite
          </Sub>
        </Pop>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="whoosh.wav" at={Math.round(0.5 * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={2} foco={[560, 860]} zoom={[1.0, 1.08]} dur={DUR.q5} s={s} />
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={52}>
          🇵🇭 Filipinas · 25 de mayo de 1992
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={360} abajo />
      <CentroSeguro top={1060}>
        <Pop en={1.2}>
          <Etiqueta fondo={ORO} size={44}>
            el 349 salió en ~800,000 tapitas
          </Etiqueta>
        </Pop>
        <div style={{ height: 10 }} />
        <Pop en={2.2}>
          <Etiqueta fondo="#ffffff" size={38}>
            premio: ₱1,000,000 (≈ US$40,000)
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(1.2 * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const k = suave(s / (DUR.q6 - 0.5));
  const monto = 32000 * Math.pow(k, 1.6);
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0, 2.2, 9], mira: [0, 1.3, 0], fov: 40 }],
        [DUR.q6, { pos: [0, 16, 15], mira: [0, 0, -4], fov: 40 }],
      ],
      s,
    ),
    s,
    0.6,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#13203a"
        sol={{ pos: solPlaza, color: colorSol(28), intensidad: 4, caja: 30, centro: [0, 0, -6] }}
        cielo={{ arriba: "#a5d8ff", abajo: "#7a4a1e", intensidad: 0.5 }}
        ambiente={0.3}
        lejos={400}
        lente={NITIDA}
      >
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#8a5a2b" roughness={0.9} />
        </mesh>
        <group position={[0, 0, -6]}>
          <Multitud filas={40} columnas={40} sep={0.62} semilla={9} resaltar={() => null} />
        </group>
      </LienzoCine>
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Etiqueta fondo="#ffffff" size={44}>
          si les pagaba a todos
        </Etiqueta>
        <div style={{ height: 8 }} />
        <Grande size={118} color={C.yellow}>
          US${Math.round(monto).toLocaleString("en-US")}
        </Grande>
        <Sub size={48} color={C.ink}>
          millones de dólares
        </Sub>
      </CentroSeguro>
      <Velo alto={380} abajo />
      <CentroSeguro top={1110}>
        <Pop en={DUR.q6 - 1.4}>
          <Etiqueta fondo={AZUL} size={34}>
            <span style={{ color: "#ffffff" }}>al final dio ₱500 a 486,170 personas</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Fuente>Fuente: Bloomberg (2020) · CS Monitor (1993)</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="ding.wav" at={Math.round((DUR.q6 - 0.6) * 30)} volume={0.3} />
    </>
  );
};

const solPlaza: [number, number, number] = [-20, 30, 22];

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const k = suave(s / fin);
  const vuelta = suave((s - (fin - 0.9)) / 0.6);
  const z0 = 1.3 + (Z_GANCHO[0] - 1.3) * k;
  return (
    <>
      <Plano n={1} foco={TAPAS} zoom={[z0, z0]} dur={1} s={0} mano={0} />
      <Velo alto={640} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <Velo alto={380} abajo />
      <div style={{ opacity: vuelta }}>
        <Fuente>Pepsi Number Fever · Filipinas, 1992</Fuente>
      </div>
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 800,000 tapitas (Blender)", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía rifa (Three.js Animation)", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "2 Analogía imprenta (Three.js Animation)", voz: "q3", Comp: Imprime, aire: 0 },
  { nombre: "3 Concepto duplicado (Three.js)", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Filipinas 1992 (Blender)", voz: "q5", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo 32,000 millones (Three.js)", voz: "q6", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR9 = linea(S, ESCENAS).total;

export const PepsiCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;
