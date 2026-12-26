import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { useTexLetras } from "../../kit/three/Utileria";
import { pistaGiro, pistaNum, pistaPos, useMezclador } from "../../kit/three/Animacion";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "./Cohete";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #10 · "Un barco de guerra se hundió por usar dos reglas" (el Vasa, Estocolmo, 10 de agosto de 1628).
// Datos: el Vasa se volcó y se hundió en su viaje inaugural tras navegar unos 1,300 m. En el pecio se hallaron cuatro reglas
// de carpintero: dos en pies suecos (12 pulgadas) y dos en pies de Ámsterdam (11 pulgadas). El arqueólogo Fred Hocker
// (Museo Vasa) encontró más estructura en la banda de babor que en la de estribor; el barco además pesaba demasiado arriba,
// así que las reglas son una de las causas, no la única. Se escoró a babor.
// Fuentes: Museo Vasa (vasamuseet.se, "Fragment of a carpenter's rule"); The World / PRI (2013); Archaeology (2012).
// Combina las tres herramientas aprobadas, como el #8 y el #9: tomas de Blender con Cinematic City (el Vasa escorándose y
// amarrado al muelle, public/cine/err10; escena en blender/err10), piezas animadas con «threejs-animation» (el librero
// chueco, las dos reglas y el corte del casco que se voltea) y LienzoCine con la lente nítida.
// Voz: VoxCPM2 local (voz "C", semilla 7), una toma cortada en 6 frases (scripts/voz-elevenlabs.json → err10).
// Zona segura: x 48–888 · y 288–1248.

const S = "err10" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const ORO = "#f59f00";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/* ================= Tomas de Blender ================= */

const Plano: React.FC<{ n: number; foco: [number, number]; zoom: [number, number]; dur: number; s: number; mano?: number; giro?: number }> = ({
  n,
  foco,
  zoom,
  dur,
  s,
  mano: fuerza = 1,
  giro = 0,
}) => {
  const k = suave(s / dur);
  const z = zoom[0] + (zoom[1] - zoom[0]) * k;
  const dx = (Math.sin(s * 0.71 + n) * 3 + Math.sin(s * 1.9 + 2 * n) * 1.2) * fuerza;
  const dy = (Math.sin(s * 0.53 + 1.3 * n) * 3 + Math.sin(s * 1.37 + n) * 1.2) * fuerza;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b0d12" }}>
      <Img
        src={staticFile(`cine/err10/plano${n}.jpg`)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: `${foco[0]}px ${foco[1]}px`,
          transform: `translate(${dx}px, ${dy}px) scale(${z * 1.012}) rotate(${giro}deg)`,
        }}
      />
    </div>
  );
};

/** Centro del barco en la toma 1 (px de pantalla). */
const BARCO: [number, number] = [520, 1000];
const Z_GANCHO: [number, number] = [1.05, 1.12];

/* ================= Texto en canvas ================= */

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, fuente = "Poppins") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/** Cinta métrica o regla: marcas cada pulgada (n divisiones) sobre fondo de color. */
const dibujaRegla = (g: CanvasRenderingContext2D, fondo: string, n: number, titulo: string, tinta = "#14110f") => {
  const W = 1024;
  const H = 128;
  g.fillStyle = fondo;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(0,0,0,0.12)";
  for (let i = 0; i < 40; i++) g.fillRect(0, i * 3.2 + (i % 3), W, 1);
  g.strokeStyle = tinta;
  for (let i = 0; i <= n; i++) {
    const x = 14 + (i / n) * (W - 28);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, i === 0 || i === n ? 70 : 46);
    g.stroke();
    if (i > 0 && i < n) texto(g, String(i), x, 72, 26, tinta, 700, MONO);
  }
  texto(g, titulo, W / 2, 106, 30, tinta, 800);
};

/* ================= 2 · El librero medido con dos cintas ================= */

const ALTO = 1.6;
const CORTO = 1.47; // la cinta roja mide "1.6" pero es más corta
const ANCHO_L = 0.9;

const Librero: React.FC<{ s: number }> = ({ s }) => {
  const cintaA = useRef<THREE.Group>(null);
  const cintaB = useRef<THREE.Group>(null);
  const repisas = useRef<THREE.Group>(null);
  const libros = useRef<THREE.Group>(null);
  const clipCinta = useMemo(() => [new THREE.AnimationClip("sale", 1.2, [pistaNum(".scale[y]", [0, 0.15, 1.1], [0.001, 0.001, 1])])], []);
  const inclina = Math.atan2(ALTO - CORTO, ANCHO_L);
  const clipRepisas = useMemo(
    () => [
      new THREE.AnimationClip("caen", 2.2, [
        pistaPos("", [0, 1.1, 1.6], [
          [0, 0.6, 0],
          [0, 0.6, 0],
          [0, 0, 0],
        ]),
        pistaGiro("", new THREE.Vector3(0, 0, 1), [0, 1.1, 1.6, 1.8], [0, 0, 0, -THREE.MathUtils.radToDeg(inclina)]),
      ]),
    ],
    [inclina],
  );
  const clipLibros = useMemo(
    () => [
      new THREE.AnimationClip("resbalan", 4.2, [
        pistaPos("", [0, 1.9, 2.4, 3.4, 4.2], [
          [-0.25, 0, 0],
          [-0.25, 0, 0],
          [-0.12, 0, 0],
          [0.18, -0.01, 0],
          [0.24, -0.015, 0],
        ]),
      ]),
    ],
    [],
  );
  useMezclador(cintaA, clipCinta, s);
  useMezclador(cintaB, clipCinta, s);
  useMezclador(repisas, clipRepisas, s);
  useMezclador(libros, clipLibros, s);
  const texA = useTexLetras(1024, 128, (g) => dibujaRegla(g, "#ffd43b", 16, "CINTA A"));
  const texB = useTexLetras(1024, 128, (g) => dibujaRegla(g, "#ff8787", 16, "CINTA B"));
  const madera = <meshStandardMaterial color="#9c5a2b" roughness={0.55} />;
  const colLibros = ["#1c3faa", "#c92a2a", "#2b8a3e", "#f59f00", "#5f3dc4", "#0b7285", "#e8590c"];
  return (
    <group>
      <mesh receiveShadow position={[0, -0.01, 0]}>
        <boxGeometry args={[4, 0.02, 3]} />
        <meshStandardMaterial color="#3b5bdb" roughness={0.7} />
      </mesh>
      <mesh receiveShadow position={[0, 1.5, -0.4]}>
        <boxGeometry args={[4, 3, 0.04]} />
        <meshStandardMaterial color="#0b7285" roughness={0.8} />
      </mesh>
      {/* costados: el izquierdo mide 1.6 con la cinta A, el derecho "1.6" con la cinta B (más corta) */}
      <mesh castShadow receiveShadow position={[-ANCHO_L / 2, ALTO / 2, 0]}>
        <boxGeometry args={[0.04, ALTO, 0.32]} />
        {madera}
      </mesh>
      <mesh castShadow receiveShadow position={[ANCHO_L / 2, CORTO / 2, 0]}>
        <boxGeometry args={[0.04, CORTO, 0.32]} />
        {madera}
      </mesh>
      {/* cintas métricas pegadas al frente de cada costado */}
      <group ref={cintaA} position={[-ANCHO_L / 2 - 0.05, 0, 0.17]}>
        <mesh position={[0, ALTO / 2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[ALTO, 0.06]} />
          <meshStandardMaterial map={texA} roughness={0.4} metalness={0.2} />
        </mesh>
      </group>
      <group ref={cintaB} position={[ANCHO_L / 2 + 0.05, 0, 0.17]}>
        <mesh position={[0, CORTO / 2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[CORTO, 0.06]} />
          <meshStandardMaterial map={texB} roughness={0.4} metalness={0.2} />
        </mesh>
      </group>
      {[-ANCHO_L / 2 - 0.05, ANCHO_L / 2 + 0.05].map((x, i) => (
        <mesh key={x} castShadow position={[x, 0.05, 0.19]}>
          <boxGeometry args={[0.1, 0.1, 0.06]} />
          <meshStandardMaterial color={i ? ROJO : ORO} roughness={0.35} />
        </mesh>
      ))}
      {/* repisas: caen en su lugar y quedan chuecas */}
      <group position={[-ANCHO_L / 2, 0, 0]}>
        <group ref={repisas}>
          {[0.42, 0.86, 1.3].map((y) => (
            <mesh key={y} castShadow receiveShadow position={[ANCHO_L / 2, y, 0]}>
              <boxGeometry args={[ANCHO_L + 0.02, 0.03, 0.3]} />
              {madera}
            </mesh>
          ))}
          <group ref={libros}>
            {[0.42, 0.86].map((y, f) =>
              colLibros.map((c, i) => (
                <mesh key={`${f}-${i}`} castShadow position={[ANCHO_L / 2 - 0.1 + i * 0.045, y + 0.015 + 0.13 + (i % 3) * 0.012, 0]}>
                  <boxGeometry args={[0.04, 0.26 + (i % 3) * 0.024, 0.22]} />
                  <meshStandardMaterial color={c} roughness={0.5} />
                </mesh>
              )),
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

/* ================= 3 · Dos reglas: el mismo "pie", distinto tamaño ================= */

const PIE_S = 0.2969; // pie sueco (m)
const PIE_A = 0.2831; // pie de Ámsterdam (m)

const Reglas: React.FC<{ s: number; x10: number }> = ({ s, x10 }) => {
  const sueca = useRef<THREE.Group>(null);
  const holandesa = useRef<THREE.Group>(null);
  const barraS = useRef<THREE.Group>(null);
  const barraA = useRef<THREE.Group>(null);
  const clipS = useMemo(() => [new THREE.AnimationClip("entra", 1, [pistaPos("", [0, 0.4], [[-0.55, 0, -0.05], [0, 0, -0.05]])])], []);
  const clipA = useMemo(() => [new THREE.AnimationClip("entra", 1, [pistaPos("", [0, 0.15, 0.6], [[0.55, 0, 0.05], [0.55, 0, 0.05], [0, 0, 0.05]])])], []);
  const clipBarra = useMemo(() => [new THREE.AnimationClip("crece", x10 + 1.4, [pistaNum(".scale[x]", [0, x10, x10 + 1.2], [1, 1, 10])])], [x10]);
  useMezclador(sueca, clipS, s);
  useMezclador(holandesa, clipA, s);
  useMezclador(barraS, clipBarra, s);
  useMezclador(barraA, clipBarra, s);
  const texS = useTexLetras(1024, 128, (g) => dibujaRegla(g, "#ffd43b", 12, "1 PIE SUECO · 12 PULGADAS"));
  const texA = useTexLetras(1024, 128, (g) => dibujaRegla(g, "#ff8787", 11, "1 PIE DE ÁMSTERDAM · 11 PULGADAS"));
  const regla = (L: number, tex: THREE.Texture, color: string) => (
    <group>
      <mesh castShadow receiveShadow position={[L / 2, 0, 0]}>
        <boxGeometry args={[L, 0.012, 0.075]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[L / 2, 0.0065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[L, 0.075]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
    </group>
  );
  const x0 = -0.15;
  return (
    <group>
      <mesh receiveShadow position={[0, -0.008, 0]}>
        <boxGeometry args={[12, 0.01, 12]} />
        <meshStandardMaterial color="#5c2d12" roughness={0.5} />
      </mesh>
      <group ref={sueca}>
        <group position={[x0, 0, 0]} rotation={[0, 0, 0]}>
          {regla(PIE_S, texS, "#e6a700")}
        </group>
      </group>
      <group ref={holandesa}>
        <group position={[x0, 0, 0]}>{regla(PIE_A, texA, "#e03131")}</group>
      </group>
      {/* barras de "10 pies" que crecen hacia adelante (a lo largo de la pantalla) */}
      <group position={[x0, 0.004, -0.1]} rotation={[0, Math.PI / 2, 0]} visible={s > x10}>
        <group ref={barraS}>
          <mesh castShadow position={[PIE_S / 2, 0, -0.032]}>
            <boxGeometry args={[PIE_S, 0.006, 0.05]} />
            <meshStandardMaterial color="#ffd43b" roughness={0.4} emissive="#ffd43b" emissiveIntensity={0.15} />
          </mesh>
        </group>
        <group ref={barraA}>
          <mesh castShadow position={[PIE_A / 2, 0, 0.032]}>
            <boxGeometry args={[PIE_A, 0.006, 0.05]} />
            <meshStandardMaterial color="#ff6b6b" roughness={0.4} emissive="#ff6b6b" emissiveIntensity={0.15} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/* ================= 5 · Corte del casco: un costado más pesado ================= */

const corteCasco = (grueso: number, sg: number) => {
  // media sección (una banda) del casco, de la quilla a la borda, con su espesor de tablones
  const p: [number, number][] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const z = -1 + t * 2.2;
    const w = z < 0 ? 1.1 * Math.pow((z + 1) / 1, 0.45) : 1.1 - 0.16 * Math.pow(z / 1.2, 1.2);
    p.push([sg * w, z]);
  }
  const s = new THREE.Shape();
  s.moveTo(p[0][0], p[0][1]);
  p.forEach(([x, y]) => s.lineTo(x, y));
  for (let i = n; i >= 0; i--) s.lineTo(p[i][0] - sg * grueso, p[i][1] + (i === 0 ? grueso : 0));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false, curveSegments: 4 });
};

const Corte: React.FC<{ s: number }> = ({ s }) => {
  const casco = useRef<THREE.Group>(null);
  const clip = useMemo(() => {
    const T = [0, 0.35, 1.0, 1.6, 2.1, 3.0];
    return [
      new THREE.AnimationClip("vuelca", 3, [
        pistaGiro("", new THREE.Vector3(0, 0, 1), T, [0, -4, -12, -22, -34, -70]),
        pistaPos("", T, [
          [0, 0, 0],
          [0, 0, 0],
          [0, -0.05, 0],
          [0, -0.12, 0],
          [0, -0.25, 0],
          [0, -0.6, 0],
        ]),
      ]),
    ];
  }, []);
  useMezclador(casco, clip, s);
  const babor = useMemo(() => corteCasco(0.16, 1), []);
  const estribor = useMemo(() => corteCasco(0.07, -1), []);
  const entra = clamp01((s - 1.4) / 0.4);
  return (
    <group>
      {/* agua del puerto */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0b4a5e" roughness={0.15} metalness={0.1} transparent opacity={0.88} />
      </mesh>
      <group ref={casco}>
        <group position={[0, 0, -0.45]}>
          <mesh geometry={babor} castShadow receiveShadow>
            <meshStandardMaterial color={ROJO} roughness={0.55} />
          </mesh>
          <mesh geometry={estribor} castShadow receiveShadow>
            <meshStandardMaterial color="#7a4a24" roughness={0.6} />
          </mesh>
          {/* cubiertas y peso arriba: cañones */}
          {[0.25, 0.85].map((z) => (
            <mesh key={z} castShadow position={[0, z, 0.45]}>
              <boxGeometry args={[2.0 - z * 0.3, 0.05, 0.9]} />
              <meshStandardMaterial color="#9c5a2b" roughness={0.6} />
            </mesh>
          ))}
          {[-0.55, 0, 0.55].map((x) =>
            [0.25, 0.85].map((z) => (
              <mesh key={`${x}${z}`} castShadow position={[x, z + 0.09, 0.45]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.075, 0.42, 12]} />
                <meshStandardMaterial color="#212529" metalness={0.8} roughness={0.35} />
              </mesh>
            )),
          )}
          {/* portas bajas en cada banda */}
          {[1, -1].map((sg) => (
            <mesh key={sg} position={[sg * 1.09, 0.3, 0.45]}>
              <boxGeometry args={[0.04, 0.16, 0.2]} />
              <meshStandardMaterial color="#0b0d12" />
            </mesh>
          ))}
          {/* mástil */}
          <mesh castShadow position={[0, 1.9, 0.45]}>
            <cylinderGeometry args={[0.04, 0.06, 2.6, 12]} />
            <meshStandardMaterial color="#7a4a24" roughness={0.6} />
          </mesh>
        </group>
      </group>
      {/* chorro de agua que entra por la porta de babor cuando se inclina */}
      {entra > 0 ? (
        <group position={[1.0, 0.04, 0]} scale={[entra, entra, entra]}>
          {[
            [0, 0, 0, 0.16],
            [0.18, -0.02, 0.2, 0.11],
            [-0.12, 0.02, -0.22, 0.12],
            [0.1, 0.05, -0.1, 0.09],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[r, 16, 12]} />
              <meshStandardMaterial color="#e7f5ff" roughness={0.4} />
            </mesh>
          ))}
        </group>
      ) : null}
    </group>
  );
};

/* ================= Escenas ================= */

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Etiqueta fondo="#ffffff" size={44}>
      se hundió en su primer viaje
    </Etiqueta>
    <div style={{ height: 6 }} />
    <Grande size={150} color={C.yellow}>
      2 reglas
    </Grande>
    <Etiqueta fondo={ORO} size={44}>
      que no medían lo mismo
    </Etiqueta>
  </CentroSeguro>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1205 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={1} foco={BARCO} zoom={Z_GANCHO} dur={DUR.q1} s={s} mano={suave(s / 0.8)} />
      <Velo alto={640} />
      <TituloGancho />
      <Velo alto={380} abajo />
      <Fuente>El Vasa · Estocolmo, 1628</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.55, 1.05, 3.9], mira: [0, 0.62, 0], fov: 38 }],
        [DUR.q2, { pos: [0.3, 1.0, 3.45], mira: [0, 0.6, 0], fov: 38 }],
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
        fondo="#0b3d4a"
        sol={{ pos: [1.6, 3.0, 2.2], color: colorSol(32), intensidad: 4, caja: 2 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#1c3faa", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Librero s={s} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={46}>
          📏 un librero con 2 cintas métricas
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={2.3}>
          <Etiqueta fondo={ROJO} size={44}>
            <span style={{ color: "#ffffff" }}>los lados no quedan iguales</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="whoosh.wav" at={Math.round(1.1 * 30)} volume={0.2} />
      <Sfx src="boom.wav" at={Math.round(1.6 * 30)} volume={0.15} />
      <Sfx src="tick.wav" at={Math.round(3.3 * 30)} volume={0.25} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const x10 = 3.1;
  const largo = clamp01((s - x10) / 1.2);
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.0, 0.95, 0.3], mira: [0.0, 0, 0.0], fov: 40 }],
        [x10, { pos: [0.0, 1.05, 0.32], mira: [0.0, 0, -0.02], fov: 40 }],
        [x10 + 1.4, { pos: [-0.15, 0.8, -2.74], mira: [-0.15, 0, -3.02], fov: 40 }],
        [DUR.q3, { pos: [-0.15, 0.76, -2.76], mira: [-0.15, 0, -3.02], fov: 40 }],
      ],
      s,
    ),
    s,
    0.15,
  );
  const dif = (PIE_S - PIE_A) * Math.round(1 + 9 * largo) * 100;
  const pies = Math.round(1 + 9 * largo);

  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#1a0f0a"
        sol={{ pos: [0.8, 2.0, 1.2], color: colorSol(32), intensidad: 4, caja: 2.5 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#3b1d0b", intensidad: 0.55 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Reglas s={s} x10={x10} />
      </LienzoCine>
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={ORO} size={54}>
          unidades inconsistentes
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={1.9}>
          <Etiqueta fondo="#ffffff" size={40}>
            mismo número, distinto tamaño
          </Etiqueta>
        </Pop>
        <div style={{ height: 12 }} />
        <div style={{ opacity: s > x10 ? 1 : 0, fontFamily: MONO, fontWeight: 700, fontSize: 42, whiteSpace: "nowrap", color: "#ff8787", textShadow: "0 4px 12px #000" }}>
          {pies === 1 ? "1 pie" : `${pies} pies`}: {dif.toFixed(1)} cm de diferencia
        </div>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(1.9 * 30)} volume={0.25} />
      <Sfx src="whoosh.wav" at={Math.round(x10 * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={2} foco={[560, 900]} zoom={[1.0, 1.08]} dur={DUR.q4} s={s} />
      <Velo alto={720} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={50}>
          ⚓ el Vasa · Estocolmo, 1628
        </Etiqueta>
        <div style={{ height: 14 }} />
        <Pop en={3.2}>
          <Etiqueta fondo={ORO} size={42}>
            reglas suecas: pie de 12 pulgadas
          </Etiqueta>
        </Pop>
        <div style={{ height: 10 }} />
        <Pop en={4.5}>
          <Etiqueta fondo={ROJO} size={42}>
            <span style={{ color: "#ffffff" }}>holandesas: pie de 11 pulgadas</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={380} abajo />
      <Fuente>Fuente: Museo Vasa (vasamuseet.se)</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(3.2 * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(4.5 * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const corte = 2.0;
  const cam = mano({ pos: [0.4, 1.3, 7.6], mira: [0, 0.55, 0], fov: 40 }, s, 0.5);
  const flash = Math.max(0, 1 - Math.abs(s - corte) / 0.14);
  return (
    <>
      {s < corte ? (
        <LienzoCine
          cam={cam}
          fondo="#5c8fc4"
          sol={{ pos: [1.5, 3.2, 3.0], color: colorSol(30), intensidad: 4, caja: 3 }}
          cielo={{ arriba: "#a5d8ff", abajo: "#0b4a5e", intensidad: 0.55 }}
          ambiente={0.3}
          lente={NITIDA}
        >
          <Corte s={s} />
        </LienzoCine>
      ) : (
        <Plano n={1} foco={BARCO} zoom={[1.22, 1.3]} dur={DUR.q5 - corte} s={s - corte} mano={1.5} giro={-(s - corte) * 1.2} />
      )}
      <Velo alto={560} />
      <CentroSeguro top={310}>
        {s < corte ? (
          <>
            <Etiqueta fondo={ROJO} size={46}>
              <span style={{ color: "#ffffff" }}>un costado más pesado</span>
            </Etiqueta>
            <div style={{ height: 10 }} />
            <Etiqueta fondo="#ffffff" size={32}>
              y mucho peso arriba: una de las causas
            </Etiqueta>
          </>
        ) : (
          <>
            <Grande size={140} color={C.yellow}>
              1,300 m
            </Grande>
            <Etiqueta fondo="#ffffff" size={44}>
              y se volcó frente al muelle
            </Etiqueta>
          </>
        )}
      </CentroSeguro>
      <Velo alto={380} abajo />
      <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: flash * 0.6 }} />
      <Sfx src="boom.wav" at={Math.round(1.4 * 30)} volume={0.2} />
      <Sfx src="whoosh.wav" at={Math.round(corte * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const k = suave(s / fin);
  const vuelta = suave((s - (fin - 0.9)) / 0.6);
  const z0 = 1.3 + (Z_GANCHO[0] - 1.3) * k;
  return (
    <>
      <Plano n={1} foco={BARCO} zoom={[z0, z0]} dur={1} s={0} mano={0} />
      <Velo alto={640} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <Velo alto={380} abajo />
      <div style={{ opacity: vuelta }}>
        <Fuente>El Vasa · Estocolmo, 1628</Fuente>
      </div>
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 2 reglas (Blender)", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía librero chueco (Three.js Animation)", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto dos reglas (Three.js Animation)", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo el Vasa en el muelle (Blender)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo corte del casco + 1,300 m", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_ERR10 = linea(S, ESCENAS).total;

export const VasaCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-tension.wav" />;

