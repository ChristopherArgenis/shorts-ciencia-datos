import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { camaraEn, temblor } from "../../kit/three/Camara";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex, useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #5 · "Una encuesta de 2.4 millones de personas falló la elección" (Literary Digest, 1936).
// Datos (Freedman, Pisani y Purves, "Statistics", cap. 19; Squire, Public Opinion Quarterly 1988): la revista mandó
// unos 10 millones de boletas y le regresaron unos 2.4 millones. Las listas salían sobre todo de guías telefónicas y
// registros de autos (además de suscriptores y socios de clubes): en plena Gran Depresión, gente con dinero. Predijo
// a Landon con 57 % y a Roosevelt con 43 %; Roosevelt ganó con 62 % del voto de los dos partidos (60.8 % del total) y
// 46 de los 48 estados. Gallup, con unas 50,000 personas elegidas con método, acertó al ganador.
// Voz: VoxCPM2 local (voz diseñada "C", semilla 7), una toma cortada en 6 frases (scripts/voz-elevenlabs.json).
// Zona segura de Shorts: todo lo importante dentro de x 48–888 · y 288–1248 (src/kit/zona.tsx).
// Coherencia: los colores de la gente son su voto (azul Roosevelt, rojo Landon); los encuestados tienen su boleta
// blanca sobre la cabeza; la cuchara solo toca la capa de arriba; el teléfono de 1936 tiene su cable al auricular.

const S = "err5" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const AZUL = "#1c7ed6";
const ROJO = "#e03131";
const ORO = "#f59f00";
const VERDE = "#40c057";

/* ================= La multitud: un país de votantes ================= */

const COLS = 24;
const FILAS = 40;
const SEP = 0.5;
// Barrio "con dinero" (dueños de teléfono y auto): bloque centrado en el origen, donde cae la sombra de la luz.
const RICO = { c0: 9, c1: 14, f0: 16, f1: 23 };
const esRico = (c: number, f: number) => c >= RICO.c0 && c <= RICO.c1 && f >= RICO.f0 && f <= RICO.f1;
const PIEL = ["#e0ac8a", "#c8957a", "#a8785a", "#8d5a3b", "#f1c7a5"];

type Persona = { x: number; z: number; alto: number; rojo: boolean; rico: boolean; piel: string; c: number; f: number; azar: number };

const PERSONAS: Persona[] = (() => {
  const r = azar(36);
  const out: Persona[] = [];
  for (let f = 0; f < FILAS; f++)
    for (let c = 0; c < COLS; c++) {
      const rico = esRico(c, f);
      out.push({
        x: (c - (COLS - 1) / 2) * SEP + (r() - 0.5) * SEP * 0.3,
        z: 9.75 - f * SEP + (r() - 0.5) * SEP * 0.3,
        alto: 0.9 + r() * 0.2,
        // ~72 % Landon en el barrio rico; ~33 % fuera: en total ≈ 36 % Landon, como en 1936
        rojo: r() < (rico ? 0.72 : 0.33),
        rico,
        piel: PIEL[Math.floor(r() * PIEL.length)],
        c,
        f,
        azar: r(),
      });
    }
  return out;
})();
const N = PERSONAS.length;

/** Selección del barrio rico que crece desde su esquina del frente (k 0..1). */
const selRico = (p: Persona, k = 1) => {
  if (!p.rico) return 0;
  const fc = (p.c - RICO.c0) / (RICO.c1 - RICO.c0);
  const ff = (RICO.f1 - p.f) / (RICO.f1 - RICO.f0);
  return clamp01((k * 1.25 - Math.max(fc * 0.6, ff)) * 6);
};
/** Muestra al azar de Gallup: 1 de cada ~9, repartida por todo el país, que aparece de a poco (k 0..1). */
const selAzar = (p: Persona, k = 1) => (p.azar < 0.15 ? clamp01((k - p.azar / 0.15) * 4 + 0.001) : 0);

const OSCURO = new THREE.Color("#1b2140");

const Pueblo: React.FC<{ sel: (p: Persona) => number; todos?: number; brilloBoleta?: number; minLuz?: number }> = ({ sel, todos = 0, brilloBoleta = 0.55, minLuz = 0.16 }) => {
  const cuerpos = useRef<THREE.InstancedMesh>(null);
  const cabezas = useRef<THREE.InstancedMesh>(null);
  const boletas = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0, 0));
    const q0 = new THREE.Quaternion();
    const c = new THREE.Color();
    const azul = new THREE.Color(AZUL);
    const rojo = new THREE.Color(ROJO);
    PERSONAS.forEach((p, i) => {
      const s = sel(p);
      const luz = Math.max(s, todos);
      const h = 1.7 * p.alto;
      const sube = s * 0.12;
      m.compose(new THREE.Vector3(p.x, h * 0.36 + sube, p.z), q0, new THREE.Vector3(1, p.alto, 1));
      cuerpos.current!.setMatrixAt(i, m);
      cuerpos.current!.setColorAt(i, c.copy(OSCURO).lerp(p.rojo ? rojo : azul, minLuz + (1 - minLuz) * luz));
      m.compose(new THREE.Vector3(p.x, h * 0.83 + sube, p.z), q0, new THREE.Vector3(1, 1, 1));
      cabezas.current!.setMatrixAt(i, m);
      cabezas.current!.setColorAt(i, c.copy(OSCURO).lerp(new THREE.Color(p.piel), minLuz + 0.04 + (0.96 - minLuz) * luz));
      const e = s > 0.02 ? s : 0.0001;
      m.compose(new THREE.Vector3(p.x, h + 0.2 + sube, p.z), q, new THREE.Vector3(e, e, e));
      boletas.current!.setMatrixAt(i, m);
    });
    for (const im of [cuerpos.current!, cabezas.current!, boletas.current!]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  });
  return (
    <group>
      <instancedMesh ref={cuerpos} args={[undefined, undefined, N]} castShadow receiveShadow>
        <capsuleGeometry args={[0.16, 0.82, 4, 10]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={cabezas} args={[undefined, undefined, N]} castShadow>
        <sphereGeometry args={[0.12, 14, 10]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={boletas} args={[undefined, undefined, N]} castShadow>
        <planeGeometry args={[0.24, 0.3]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={brilloBoleta}
          side={THREE.DoubleSide}
          userData={{ outlineParameters: { visible: false } }}
        />
      </instancedMesh>
    </group>
  );
};

const Pais: React.FC<{ cam: Camara; sel: (p: Persona) => number; todos?: number }> = ({ cam, sel, todos }) => {
  const x0 = (RICO.c0 - (COLS - 1) / 2) * SEP - SEP / 2;
  const x1 = (RICO.c1 - (COLS - 1) / 2) * SEP + SEP / 2;
  const z0 = 9.75 - RICO.f1 * SEP - SEP / 2;
  const z1 = 9.75 - RICO.f0 * SEP + SEP / 2;
  return (
    <Lienzo cam={cam} fondo="#0b1f3a" ambiente={0.3} luz={{ pos: [-3, 9, 5], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 50]} />
        <meshStandardMaterial color="#0b7285" roughness={0.9} />
      </mesh>
      {/* el barrio con teléfono y auto: piso dorado con bordillo */}
      <Caja a={[x1 - x0, 0.03, z1 - z0]} p={[(x0 + x1) / 2, 0.015, (z0 + z1) / 2]} c={ORO} m={0.3} />
      {[
        { a: [x1 - x0 + 0.1, 0.1, 0.06], p: [(x0 + x1) / 2, 0.05, z0] },
        { a: [x1 - x0 + 0.1, 0.1, 0.06], p: [(x0 + x1) / 2, 0.05, z1] },
        { a: [0.06, 0.1, z1 - z0], p: [x0, 0.05, (z0 + z1) / 2] },
        { a: [0.06, 0.1, z1 - z0], p: [x1, 0.05, (z0 + z1) / 2] },
      ].map((b, i) => (
        <Caja key={i} a={b.a as [number, number, number]} p={b.p as [number, number, number]} c="#e8590c" />
      ))}
      <Pueblo sel={sel} todos={todos} />
    </Lienzo>
  );
};

const CAM_PAIS: Camara = { pos: [0, 20, 9], mira: [0, 0, 0.4], fov: 40 };

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={128} color={C.yellow}>
      2,400,000
    </Grande>
    <Sub size={52} color={C.ink}>
      personas encuestadas
    </Sub>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam0 = camaraEn([[0, CAM_PAIS], [DUR.q1, { pos: [0, 19.2, 8.6], mira: [0, 0, 0.4], fov: 40 }]], s);
  const cam = s > 4.4 ? temblor(cam0, s, 0.05 * Math.max(0, 1 - (s - 4.4) / 0.5)) : cam0;
  return (
    <>
      <Pais cam={cam} sel={(p) => selRico(p)} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={420} abajo />
      <CentroSeguro top={1165}>
        <Pop en={4.4}>
          <Etiqueta fondo={ROJO} size={50}>
            <span style={{ color: "#ffffff" }}>✖ falló por casi 20 puntos</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="boom.wav" at={Math.round(4.4 * 30)} volume={0.3} />
    </>
  );
};

/* ================= 2 · Analogía: la sopa sin revolver ================= */

/** Sector de 270° (le falta el cuarto que mira a la cámara, +Z), extruido hacia arriba `alto`. Con `hueco`, anillo. */
const geoSector = (r: number, alto: number, hueco = 0) => {
  const a0 = -Math.PI / 4;
  const a1 = (5 * Math.PI) / 4;
  const sh = new THREE.Shape();
  if (hueco > 0) {
    sh.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
    sh.absarc(0, 0, r, a0, a1, false);
    sh.lineTo(Math.cos(a1) * hueco, Math.sin(a1) * hueco);
    sh.absarc(0, 0, hueco, a1, a0, true);
    sh.closePath();
  } else {
    sh.moveTo(0, 0);
    sh.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    sh.absarc(0, 0, r, a0, a1, false);
    sh.closePath();
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: alto, bevelEnabled: false, curveSegments: 48 });
  // la forma está en XY y se extruye en +Z: se acuesta para que suba en +Y y el hueco (−Y de la forma) mire a +Z
  g.rotateX(-Math.PI / 2);
  return g;
};

const R_OLLA = 1.0;
const H_FONDO = 0.08;
const H_CHILE = 0.78;
const H_CREMA = 0.22;
const Y_SOPA = H_FONDO + H_CHILE + H_CREMA; // superficie

const Olla: React.FC<{ cuchara: number }> = ({ cuchara }) => {
  const gPared = useMemo(() => geoSector(R_OLLA, 1.3, R_OLLA - 0.06), []);
  const gFondo = useMemo(() => geoSector(R_OLLA - 0.03, H_FONDO), []);
  const gChile = useMemo(() => geoSector(R_OLLA - 0.07, H_CHILE), []);
  const gCrema = useMemo(() => geoSector(R_OLLA - 0.07, H_CREMA), []);
  const frijoles = useMemo(() => {
    const r = azar(5);
    return Array.from({ length: 34 }, () => {
      const a = -Math.PI / 4 + r() * 1.5 * Math.PI;
      const rr = 0.2 + r() * 0.65;
      return { p: [Math.cos(a) * rr, H_FONDO + 0.08 + r() * (H_CHILE - 0.16), -Math.sin(a) * rr] as [number, number, number], chile: r() < 0.3 };
    });
  }, []);
  // la cuchara baja a la capa de crema (atrás a la derecha), sale y vuelve a bajar
  const baja = Math.sin(clamp01(cuchara) * Math.PI);
  const yCuchara = Y_SOPA + 0.75 - baja * 0.78;
  return (
    <group>
      <mesh castShadow receiveShadow geometry={gPared}>
        <meshStandardMaterial color="#495057" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow receiveShadow geometry={gFondo}>
        <meshStandardMaterial color="#343a40" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh receiveShadow geometry={gChile} position={[0, H_FONDO, 0]}>
        <meshStandardMaterial color="#c92a2a" roughness={0.5} />
      </mesh>
      <mesh receiveShadow geometry={gCrema} position={[0, H_FONDO + H_CHILE, 0]}>
        <meshStandardMaterial color="#fab005" roughness={0.45} />
      </mesh>
      {/* frijoles y chiles en la capa de abajo (se ven por el corte) */}
      {frijoles.map((b, i) =>
        b.chile ? (
          <mesh key={i} castShadow position={b.p} rotation={[0.4, i, 1.2]}>
            <coneGeometry args={[0.04, 0.2, 10]} />
            <meshStandardMaterial color="#2b8a3e" roughness={0.5} />
          </mesh>
        ) : (
          <mesh key={i} castShadow position={b.p} scale={[1, 0.7, 0.7]}>
            <sphereGeometry args={[0.05, 12, 8]} />
            <meshStandardMaterial color="#5c2b1a" roughness={0.5} />
          </mesh>
        ),
      )}
      {/* asas */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} castShadow position={[sx * (R_OLLA + 0.08), 1.12, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.13, 0.035, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#212529" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {/* cuchara de madera: mango inclinado y cuenco */}
      <group position={[0.35, yCuchara, -0.35]} rotation={[0.25, 0, -0.35]}>
        <mesh castShadow position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.035, 0.04, 1.5, 12]} />
          <meshStandardMaterial color="#a0522d" roughness={0.7} />
        </mesh>
        <mesh castShadow rotation={[Math.PI, 0, 0]} scale={[1, 0.6, 1.25]}>
          <sphereGeometry args={[0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#a0522d" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        {/* lo que trae la cuchara: solo crema */}
        {cuchara > 0.5 ? (
          <mesh position={[0, -0.02, 0]} scale={[1, 0.35, 1.2]}>
            <sphereGeometry args={[0.11, 16, 10]} />
            <meshStandardMaterial color="#fab005" roughness={0.45} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

const Cocina: React.FC<{ cam: Camara; cuchara: number }> = ({ cam, cuchara }) => {
  const azulejo = useTex(256, 256, (g) => {
    g.fillStyle = "#c2410c";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#7c2d12";
    g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64, 256);
      g.moveTo(0, i * 64);
      g.lineTo(256, i * 64);
      g.stroke();
    }
  });
  azulejo.wrapS = azulejo.wrapT = THREE.RepeatWrapping;
  azulejo.repeat.set(4, 3);
  const Y_ESTUFA = 0.9;
  return (
    <Lienzo cam={cam} fondo="#7c2d12" ambiente={0.3} luz={{ pos: [-2.5, 6, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow position={[0, 2.5, -1.6]}>
        <planeGeometry args={[10, 7]} />
        <meshStandardMaterial map={azulejo} roughness={0.6} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#343a40" roughness={0.8} />
      </mesh>
      {/* estufa: cuerpo, cubierta, quemador y perillas */}
      <Caja a={[3.0, Y_ESTUFA - 0.05, 2.0]} p={[0, (Y_ESTUFA - 0.05) / 2, -0.4]} c="#e9ecef" />
      <Caja a={[3.1, 0.05, 2.1]} p={[0, Y_ESTUFA - 0.025, -0.4]} c="#212529" m={0.4} />
      {[-0.9, -0.45, 0.45, 0.9].map((x) => (
        <mesh key={x} castShadow position={[x, Y_ESTUFA - 0.25, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 16]} />
          <meshStandardMaterial color="#212529" />
        </mesh>
      ))}
      <mesh castShadow position={[0, Y_ESTUFA + 0.02, 0]}>
        <torusGeometry args={[0.55, 0.03, 8, 32]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} />
      </mesh>
      <group position={[0, Y_ESTUFA + 0.05, 0]}>
        <Olla cuchara={cuchara} />
      </group>
    </Lienzo>
  );
};

const CAM_OLLA: Camara = { pos: [0.3, 4.6, 8.6], mira: [0.15, 1.1, 0], fov: 40 };

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.35, 4.8, 9.2], mira: [0.15, 1.1, 0], fov: 40 }], [DUR.q2, CAM_OLLA]], s);
  // la cuchara entra y sale de la crema entre 0.3 y 1.8 s
  const cuchara = clamp01((s - 0.3) / 1.5);
  return (
    <>
      <Cocina cam={cam} cuchara={cuchara} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.5}>
          <Etiqueta fondo={ORO} size={52}>
            🥄 arriba: “no pica”
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={2.0}>
          <Etiqueta fondo={ROJO} size={52}>
            <span style={{ color: "#ffffff" }}>🌶️ abajo sí pica</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.5 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(2.0 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 3 · Concepto: sesgo de muestreo ================= */

const Barra: React.FC<{ rojo: number; titulo: string }> = ({ rojo, titulo }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#ffffff", width: 180, textAlign: "right" }}>
      {titulo}
    </div>
    <div
      style={{
        width: 520,
        height: 58,
        display: "flex",
        border: "5px solid #14110f",
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "5px 5px 0 #14110f",
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 32,
        color: "#ffffff",
      }}
    >
      <div style={{ width: `${rojo}%`, background: ROJO, display: "flex", alignItems: "center", paddingLeft: 10 }}>
        {rojo >= 20 ? `${Math.round(rojo)}%` : ""}
      </div>
      <div style={{ flex: 1, background: AZUL, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10 }}>
        {100 - rojo >= 20 ? `${Math.round(100 - rojo)}%` : ""}
      </div>
    </div>
  </div>
);

const CAM_BARRIO: Camara = { pos: [0, 12, 6.2], mira: [0, 0, 0.5], fov: 40 };

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0, 19.2, 8.6], mira: [0, 0, 0.4], fov: 40 }], [1.2, CAM_BARRIO], [DUR.q3, { pos: [0, 12.6, 6.5], mira: [0, 0, 0.5], fov: 40 }]], s);
  const k = 0.15 + 0.85 * suave((s - 1.6) / 2.2);
  return (
    <>
      <Pais cam={cam} sel={(p) => selRico(p, k)} />
      <Velo alto={440} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={C.yellow} size={58}>
          sesgo de muestreo
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={460} abajo />
      <CentroSeguro top={1050} gap={16}>
        <Pop en={1.8}>
          <Barra rojo={72} titulo="muestra" />
        </Pop>
        <Pop en={3.0}>
          <Barra rojo={36} titulo="país" />
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(1.8 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(3.0 * 30)} volume={0.28} />
    </>
  );
};

/* ================= 4 · Ejemplo: el escritorio de la revista, 1936 ================= */

/** Teléfono de candelero de los años 30: base, columna, bocina, horquilla y auricular colgado con su cable. */
const TelefonoCandelero: React.FC = () => {
  const cable = useMemo(() => {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.05, 0.1),
      new THREE.Vector3(0.12, 0.04, 0.22),
      new THREE.Vector3(0.28, 0.05, 0.16),
      new THREE.Vector3(0.3, 0.3, 0.06),
      new THREE.Vector3(0.24, 0.48, 0.04),
    ]);
    return new THREE.TubeGeometry(curva, 40, 0.012, 8, false);
  }, []);
  const NEGRO = "#16181d";
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.16, 0.19, 0.06, 32]} />
        <meshStandardMaterial color={NEGRO} metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 0.56, 16]} />
        <meshStandardMaterial color={NEGRO} metalness={0.4} roughness={0.35} />
      </mesh>
      {/* bocina mirando al frente */}
      <mesh castShadow position={[0, 0.62, 0.06]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.035, 0.12, 20, 1, true]} />
        <meshStandardMaterial color={NEGRO} metalness={0.4} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* horquilla y auricular colgado a un lado */}
      <mesh castShadow position={[0.07, 0.55, 0]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
        <meshStandardMaterial color="#868e96" metalness={0.8} roughness={0.3} />
      </mesh>
      <group position={[0.2, 0.5, 0.03]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.22, 16]} />
          <meshStandardMaterial color={NEGRO} metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[0, -0.13, 0]}>
          <cylinderGeometry args={[0.05, 0.03, 0.06, 20]} />
          <meshStandardMaterial color={NEGRO} metalness={0.4} roughness={0.35} />
        </mesh>
      </group>
      <mesh castShadow geometry={cable}>
        <meshStandardMaterial color="#3b2f2f" roughness={0.8} />
      </mesh>
    </group>
  );
};

/** Libro grueso con portada legible (mira a la cámara, +Z, acostado sobre la mesa). */
const Libro: React.FC<{ portada: THREE.Texture; color: string; a: [number, number, number] }> = ({ portada, color, a }) => (
  <mesh castShadow receiveShadow>
    <boxGeometry args={a} />
    <meshStandardMaterial attach="material-0" color="#f1e3c8" />
    <meshStandardMaterial attach="material-1" color={color} />
    <meshStandardMaterial attach="material-2" color="#f1e3c8" />
    <meshStandardMaterial attach="material-3" color="#f1e3c8" />
    <meshStandardMaterial attach="material-4" map={portada} />
    <meshStandardMaterial attach="material-5" color={color} />
  </mesh>
);

const portada = (g: CanvasRenderingContext2D, fondo: string, l1: string, l2: string, icono: string) => {
  g.fillStyle = fondo;
  g.fillRect(0, 0, 400, 540);
  g.strokeStyle = "#ffd43b";
  g.lineWidth = 12;
  g.strokeRect(20, 20, 360, 500);
  g.fillStyle = "#ffd43b";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `900 ${l2.length > 8 ? 54 : 64}px "Poppins"`;
  g.fillText(l1, 200, 120);
  g.fillText(l2, 200, 195);
  g.font = `170px "Poppins"`;
  g.fillText(icono, 200, 370);
};

const MESA_Y = 0.8;

const Escritorio: React.FC<{ cam: Camara; sobres: number }> = ({ cam, sobres }) => {
  const guia = useTexLetras(400, 540, (g) => portada(g, "#1864ab", "GUÍA", "TELEFÓNICA", "☎"));
  const autos = useTexLetras(400, 540, (g) => portada(g, "#2b8a3e", "REGISTRO", "DE AUTOS", "🚗"));
  const calendario = useTexLetras(400, 480, (g) => {
    g.fillStyle = "#fff9db";
    g.fillRect(0, 0, 400, 480);
    g.fillStyle = "#c92a2a";
    g.fillRect(0, 0, 400, 130);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 92px "Poppins"`;
    g.fillText("1936", 200, 70);
    g.fillStyle = "#212529";
    g.font = `700 30px "JetBrains Mono"`;
    for (let f = 0; f < 5; f++) for (let c = 0; c < 7; c++) {
      const n = f * 7 + c + 1;
      if (n <= 31) g.fillText(String(n), 40 + c * 53, 175 + f * 62);
    }
  });
  const madera = "#8a4b20";
  const datosSobres = useMemo(() => {
    const r = azar(19);
    return Array.from({ length: 14 }, (_, i) => ({ dx: (r() - 0.5) * 0.06, giro: (r() - 0.5) * 0.3, i }));
  }, []);
  return (
    <Lienzo cam={cam} fondo="#364fc7" ambiente={0.3} luz={{ pos: [-2.5, 5, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow position={[0, 2, -0.7]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#364fc7" roughness={0.9} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.8} />
      </mesh>
      {/* calendario colgado en la pared, de frente */}
      <mesh castShadow position={[-0.1, 1.75, -0.68]}>
        <planeGeometry args={[0.6, 0.72]} />
        <meshStandardMaterial map={calendario} roughness={0.7} />
      </mesh>
      {/* escritorio */}
      <Caja a={[2.4, 0.07, 1.1]} p={[0, MESA_Y - 0.035, 0]} c={madera} />
      {[-1.1, 1.1].map((x) => (
        <Caja key={x} a={[0.09, MESA_Y - 0.07, 1.0]} p={[x, (MESA_Y - 0.07) / 2, 0]} c="#5c3a1e" />
      ))}
      {/* teléfono de candelero */}
      <group position={[0.52, MESA_Y, -0.28]}>
        <TelefonoCandelero />
      </group>
      {/* guía telefónica y registro de autos apilados, portada arriba (mira a la cámara inclinada) */}
      {/* guía telefónica y registro de autos parados en un atril de madera, de frente a la cámara */}
      {[
        { x: -0.6, tex: guia, color: "#1864ab", giro: 0.12 },
        { x: -0.02, tex: autos, color: "#2b8a3e", giro: -0.08 },
      ].map((b) => (
        <group key={b.x} position={[b.x, MESA_Y, -0.15]} rotation={[0, b.giro, 0]}>
          {/* atril: base y respaldo inclinado */}
          <Caja a={[0.5, 0.03, 0.3]} p={[0, 0.015, -0.02]} c="#5c3a1e" />
          <Caja a={[0.44, 0.5, 0.03]} p={[0, 0.27, -0.16]} r={[-0.22, 0, 0]} c="#5c3a1e" />
          <group position={[0, 0.03, 0.02]} rotation={[-0.22, 0, 0]}>
            <group position={[0, 0.35, -0.07]}>
              <Libro portada={b.tex} color={b.color} a={[0.5, 0.68, 0.12]} />
            </group>
          </group>
        </group>
      ))}
      {/* pila de sobres que crece: las boletas que salen por correo */}
      {datosSobres.slice(0, Math.round(sobres * datosSobres.length)).map((d) => (
        <group key={d.i} position={[0.5 + d.dx, MESA_Y + 0.012 + d.i * 0.022, 0.3]} rotation={[0, d.giro, 0]}>
          <Caja a={[0.36, 0.018, 0.24]} p={[0, 0, 0]} c="#f8f0e3" />
          <Caja a={[0.07, 0.004, 0.07]} p={[0.12, 0.011, -0.07]} c="#c92a2a" />
        </group>
      ))}
    </Lienzo>
  );
};

const CAM_MESA: Camara = { pos: [0.05, 3.0, 5.6], mira: [0.0, 1.1, 0], fov: 40 };

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.1, 3.1, 6.0], mira: [0.0, 1.1, 0], fov: 40 }], [DUR.q4, CAM_MESA]], s);
  const sobres = clamp01((s - 0.4) / 3.2);
  return (
    <>
      <Escritorio cam={cam} sobres={sobres} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.2}>
          <Etiqueta fondo="#ffffff" size={50}>
            Literary Digest · 1936
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={400} abajo />
      <CentroSeguro top={1172}>
        <Pop en={3.1}>
          <Etiqueta fondo={ORO} size={40}>
            en plena crisis: 💰 gente con dinero
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.2 * 30)} volume={0.28} />
      {[0.8, 1.6, 2.4].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.18} />
      ))}
      <Sfx src="ding.wav" at={Math.round(3.1 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 5 · Resultado: Roosevelt arrasó ================= */

const CAM_LEJOS: Camara = { pos: [0, 25, 13], mira: [0, 0, 0.2], fov: 44 };

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_BARRIO], [1.6, CAM_LEJOS], [DUR.q5 + 0.2, { pos: [0, 25.6, 13.4], mira: [0, 0, 0.2], fov: 44 }]], s);
  const todos = suave((s - 1.5) / 0.6);
  return (
    <>
      <Pais cam={cam} sel={(p) => selRico(p)} todos={todos} />
      <Velo alto={500} />
      <CentroSeguro top={296} gap={14}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff" }}>🔴 Landon · 🔵 Roosevelt</div>
        <Barra rojo={57} titulo="predijo" />
        <Pop en={1.7}>
          <Barra rojo={38} titulo="real" />
        </Pop>
      </CentroSeguro>
      <Velo alto={420} abajo />
      <CentroSeguro top={1100}>
        <Pop en={1.9}>
          <Etiqueta fondo={AZUL} size={46}>
            <span style={{ color: "#ffffff" }}>Roosevelt: 46 de 48 estados</span>
          </Etiqueta>
        </Pop>
        <div
          style={{
            marginTop: 14,
            fontFamily: MONO,
            fontSize: 25,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
            textAlign: "center",
          }}
        >
          Fuente: Freedman, Pisani y Purves, Statistics
        </div>
      </CentroSeguro>
      <Sfx src="boom.wav" at={Math.round(1.7 * 30)} volume={0.28} />
      <Sfx src="pop.wav" at={Math.round(1.9 * 30)} volume={0.25} />
    </>
  );
};

/* ================= 6 · Cierre en bucle: Gallup y 50,000 al azar ================= */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const cam = camaraEn([[0, CAM_LEJOS], [1.4, { pos: [0, 23, 11.5], mira: [0, 0, 0.3], fov: 42 }], [fin, CAM_PAIS]], s);
  const vuelta = suave((s - 3.2) / 0.5);
  const k = clamp01((s - 0.2) / 1.6);
  return (
    <>
      <Pais cam={cam} sel={(p) => selAzar(p, k) * (1 - vuelta) + selRico(p) * vuelta} />
      <Velo alto={560} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={320}>
          <Etiqueta fondo="#ffffff" size={52}>
            Gallup: 50,000 bien elegidos
          </Etiqueta>
        </CentroSeguro>
        <Velo alto={380} abajo />
        <CentroSeguro top={1140}>
          <Pop en={2.0}>
            <Etiqueta fondo={VERDE} size={56}>
              ✅ acertó
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={0} volume={0.28} />
      {[0.4, 0.8, 1.2, 1.6].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.16} />
      ))}
      <Sfx src="ding.wav" at={Math.round(2.0 * 30)} volume={0.28} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 2.4 millones de encuestados 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía la sopa sin revolver 3D", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto sesgo de muestreo 3D", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo guías telefónicas y autos 1936 3D", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo Roosevelt arrasó 3D", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle Gallup 3D", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_ERR5 = linea(S, ESCENAS).total;

export const EncuestaCorto: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />
);

export {
  Pais,
  Pueblo,
  selRico,
  selAzar,
  CAM_PAIS,
  CAM_BARRIO,
  CAM_LEJOS,
  CAM_OLLA,
  CAM_MESA,
  Cocina,
  Escritorio,
  Olla,
  TelefonoCandelero,
  Libro,
  portada,
  Barra,
  TituloGancho,
  RICO,
  COLS,
  SEP,
  MESA_Y,
  DUR,
  AZUL,
  ROJO,
  ORO,
  VERDE,
  clamp01,
  suave,
};
export type { Persona };
