import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { useTexLetras } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "../errores/Cohete";
import { Ficha, formaCelular } from "./Congelada";
import duraciones from "../../voz-duraciones.json";

// Mitos de la IA #5 · "La IA entiende lo que dice" (falso).
// Caso real: GSM-Symbolic (Mirzadeh et al., Apple, oct 2024; ICLR 2025). A problemas de matemáticas de primaria les agregaron una
// frase que parece importante pero no cambia la respuesta (GSM-NoOp). Ejemplo del artículo: "Oliver junta 44 kiwis el viernes,
// 58 el sábado y el domingo el doble que el viernes, pero cinco eran un poco más chicos que el promedio. ¿Cuántos kiwis tiene?"
// (respuesta: 190). Varios modelos restaron los cinco (185). Con esas frases, el rendimiento cayó hasta 65 % en todos los modelos
// probados. Fuentes: arXiv 2410.05229; TechRadar, AppleInsider (oct 2024).
// Three.js (LienzoCine + lente nítida) y textos 2D. Voz VoxCPM2 local (voz "C"). Zona segura: x 48–888 · y 288–1248.

const S = "mit5" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const VIOLETA = "#5f3dc4";
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const rebote = (x: number) => {
  const k = clamp01(x);
  return 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 5) * (1 - k);
};

/** Momentos clave dentro de cada frase (segundos desde que empieza; salen de la transcripción). */
const T = {
  q1: { chiquitos: 1.7, ciento90: 3.5, ochenta: 5.4 },
  q2: { cambias: 2.45, pierde: 3.7 },
  q3: { vio: 1.75, resta: 4.65 },
  q4: { frases: 2.15 },
  q5: { cayeron: 0.85 },
};

/* ================= Kiwis ================= */

const useTexKiwi = () =>
  useTexLetras(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    r.addColorStop(0, "#fffbe0");
    r.addColorStop(0.22, "#e9f5a1");
    r.addColorStop(0.3, "#7cc644");
    r.addColorStop(0.92, "#4c9a1e");
    r.addColorStop(1, "#6b4a2a");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#14110f";
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * Math.PI * 2;
      g.beginPath();
      g.ellipse(128 + Math.cos(a) * 50, 128 + Math.sin(a) * 50, 7, 3.5, a, 0, Math.PI * 2);
      g.fill();
    }
  });

/** Kiwi: cuerpo café peludito; `medio` lo muestra partido (cara verde con semillas). */
const Kiwi: React.FC<{ pos: [number, number, number]; r?: number; giro?: number; medio?: boolean; tex?: THREE.Texture; marca?: number }> = ({ pos, r = 0.2, giro = 0, medio, tex, marca = 0 }) => (
  <group position={pos} rotation={[0, giro, 0]}>
    <mesh castShadow receiveShadow scale={[1.15, 0.9, 0.95]}>
      <sphereGeometry args={[r, 20, 14, 0, Math.PI * 2, medio ? Math.PI / 2 : 0, medio ? Math.PI / 2 : Math.PI]} />
      <meshStandardMaterial color="#7a5230" roughness={1} side={THREE.DoubleSide} />
    </mesh>
    {medio && tex ? (
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.95, 1]} position={[0, 0.002, 0]}>
        <circleGeometry args={[r * 0.98, 28]} />
        <meshStandardMaterial map={tex} roughness={0.35} />
      </mesh>
    ) : null}
    {marca > 0 ? (
      <mesh position={[0, r * 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r * 1.35, r * 1.6, 32]} />
        <meshStandardMaterial color={ROJO} emissive={ROJO} emissiveIntensity={0.5} transparent opacity={marca} />
      </mesh>
    ) : null}
  </group>
);

/** Caja de madera con tablas y un monton de kiwis encima. */
const CajaKiwis: React.FC<{ s: number; tachaEn: number }> = ({ s, tachaEn }) => {
  const tex = useTexKiwi();
  const monton = useMemo(() => {
    const out: { p: [number, number, number]; g: number; m: boolean }[] = [];
    let k = 0;
    for (let capa = 0; capa < 3; capa++)
      for (let i = 0; i < 6 - capa; i++)
        for (let j = 0; j < 4 - capa; j++) {
          out.push({ p: [(i - (5 - capa) / 2) * 0.36, 0.42 + capa * 0.27, (j - (3 - capa) / 2) * 0.36], g: (k * 1.7) % 6, m: capa === 2 && k % 2 === 0 });
          k++;
        }
    return out;
  }, []);
  const k = suave((s - tachaEn) / 0.5);
  return (
    <group>
      {/* mesa */}
      <mesh receiveShadow position={[0, -0.02, 0]}>
        <boxGeometry args={[8, 0.04, 6]} />
        <meshStandardMaterial color="#8a4b20" roughness={0.6} />
      </mesh>
      {/* caja de tablas */}
      {[0.08, 0.26].map((y) => (
        <group key={y}>
          {[-1, 1].map((l) => (
            <mesh key={l} castShadow receiveShadow position={[0, y, l * 0.78]}>
              <boxGeometry args={[2.3, 0.14, 0.06]} />
              <meshStandardMaterial color="#d9a35b" roughness={0.7} />
            </mesh>
          ))}
          {[-1, 1].map((l) => (
            <mesh key={l} castShadow receiveShadow position={[l * 1.12, y, 0]}>
              <boxGeometry args={[0.06, 0.14, 1.6]} />
              <meshStandardMaterial color="#c98a4b" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {[-1.1, 1.1].map((x) =>
        [-0.76, 0.76].map((z) => (
          <mesh key={`${x}${z}`} castShadow position={[x, 0.18, z]}>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshStandardMaterial color="#a0682e" roughness={0.7} />
          </mesh>
        )),
      )}
      <mesh receiveShadow position={[0, 0.22, 0]}>
        <boxGeometry args={[2.2, 0.04, 1.5]} />
        <meshStandardMaterial color="#5c3a21" />
      </mesh>
      {monton.map((m, i) => (
        <Kiwi key={i} pos={[m.p[0], m.p[1] - 0.12, m.p[2]]} r={0.19} giro={m.g} medio={m.m} tex={tex} />
      ))}
      {/* un kiwi partido encima */}
      <Kiwi pos={[0.2, 1.02, 0.05]} r={0.22} medio tex={tex} giro={0.4} />
      {/* los cinco chiquitos, al frente sobre la mesa */}
      {[-0.62, -0.31, 0, 0.31, 0.62].map((x, i) => (
        <group key={x} position={[0, k * 0.15, 0]}>
          <Kiwi pos={[x + 0.3, 0.11, 1.35]} r={0.12} giro={i} marca={k} />
        </group>
      ))}
    </group>
  );
};

/* ================= Examen ================= */

const HojaExamen: React.FC<{ cambiada: boolean }> = ({ cambiada }) => {
  const tex = useTexLetras(640, 820, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 640, 820);
    g.strokeStyle = "#a5d8ff";
    g.lineWidth = 3;
    for (let y = 140; y < 820; y += 56) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(640, y);
      g.stroke();
    }
    g.strokeStyle = "#ffa8a8";
    g.beginPath();
    g.moveTo(70, 0);
    g.lineTo(70, 820);
    g.stroke();
    g.fillStyle = "#212529";
    g.font = '900 60px "Poppins"';
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("EXAMEN", 100, 70);
    g.font = '700 40px "Poppins"';
    const l1 = "Ana tiene 8 ";
    g.fillText(l1, 100, 222);
    const w = g.measureText(l1).width;
    const pal = cambiada ? "peras" : "manzanas";
    if (cambiada) {
      g.fillStyle = "#ffe066";
      g.fillRect(96 + w, 196, g.measureText(pal).width + 10, 52);
    }
    g.fillStyle = "#212529";
    g.fillText(pal, 100 + w, 222);
    g.fillText("y regala 3.", 100, 278);
    g.fillText("¿Cuántas le quedan?", 100, 334);
    g.font = '800 64px "Poppins"';
    g.fillStyle = cambiada ? "#e03131" : "#1864ab";
    g.fillText(cambiada ? "¿ ? ? ?" : "5", 130, 470);
    // calificación arriba, junto al título
    g.lineWidth = 8;
    g.strokeStyle = cambiada ? "#e03131" : "#2b8a3e";
    g.beginPath();
    g.arc(540, 80, 62, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = cambiada ? "#e03131" : "#2b8a3e";
    g.font = '900 72px "Poppins"';
    g.textAlign = "center";
    g.fillText(cambiada ? "5" : "10", 540, 84);
  });
  return (
    <mesh castShadow receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <planeGeometry args={[1.6, 2.05]} />
      <meshStandardMaterial map={tex} roughness={0.85} />
    </mesh>
  );
};

const Lapiz: React.FC<{ s: number }> = ({ s }) => (
  <group position={[0.75, 0.06, -0.05 + Math.sin(s * 2) * 0.03]} rotation={[0, 0.6, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.045, 0.045, 1.2, 6]} />
      <meshStandardMaterial color="#fcc419" roughness={0.5} />
    </mesh>
    <mesh castShadow position={[0, -0.66, 0]}>
      <coneGeometry args={[0.045, 0.14, 6]} />
      <meshStandardMaterial color="#f1d3a8" />
    </mesh>
    <mesh position={[0, -0.72, 0]}>
      <coneGeometry args={[0.016, 0.04, 6]} />
      <meshStandardMaterial color="#343a40" />
    </mesh>
    <mesh castShadow position={[0, 0.64, 0]}>
      <cylinderGeometry args={[0.047, 0.047, 0.1, 12]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.6} />
    </mesh>
    <mesh castShadow position={[0, 0.74, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.1, 12]} />
      <meshStandardMaterial color="#ff8787" />
    </mesh>
  </group>
);

const Examen: React.FC<{ s: number; cambiaEn: number }> = ({ s, cambiaEn }) => {
  const cambiada = s >= cambiaEn;
  const brinco = cambiada ? Math.max(0, Math.sin(clamp01((s - cambiaEn) / 0.35) * Math.PI)) * 0.15 : 0;
  return (
    <group>
      <mesh receiveShadow position={[0, -0.03, 0]}>
        <boxGeometry args={[8, 0.06, 6]} />
        <meshStandardMaterial color="#1864ab" roughness={0.55} />
      </mesh>
      <group position={[0, brinco, 0]} rotation={[0, 0.05, 0]}>
        <HojaExamen key={cambiada ? "b" : "a"} cambiada={cambiada} />
      </group>
      <Lapiz s={s} />
    </group>
  );
};

/* ================= Patrones ================= */

const FILAS = [
  { a: "pero 5 se cayeron", ok: true },
  { a: "pero 5 se comieron", ok: true },
  { a: "pero 5 eran chiquitos", ok: false },
];

const Patrones: React.FC<{ s: number; resta: number }> = ({ s, resta }) => (
  <group>
    <mesh receiveShadow position={[0, 0, -0.5]}>
      <boxGeometry args={[16, 12, 0.1]} />
      <meshStandardMaterial color="#6741d9" roughness={0.8} />
    </mesh>
    {FILAS.map((f, i) => {
      const llega = rebote((s - 0.2 - i * 0.55) / 0.45);
      const y = 0.75 - i * 0.75;
      const malo = !f.ok && s > resta;
      return (
        <group key={f.a}>
          <Ficha key={`a${malo}`} t={f.a} color={malo ? "#ffc9c9" : "#ffffff"} ancho={1.75} alto={0.42} pos={[-0.5, y, 0]} escala={llega} />
          <Ficha t="→" color="#ffd43b" ancho={0.3} alto={0.3} pos={[0.6, y, 0]} escala={llega} />
          <Ficha key={`r${malo}`} t={malo ? "−5 ✗" : "−5"} color={malo ? ROJO : f.ok ? "#8ce99a" : "#ffffff"} tinta={malo ? "#ffffff" : TINTA} ancho={0.66} alto={0.42} pos={[1.15, y, 0]} escala={llega} giro={malo ? -0.08 : 0} />
        </group>
      );
    })}
  </group>
);

/* ================= El chat con el problema real ================= */

type Globo = { yo?: boolean; t: string; color?: string; fondo?: string };

const PROBLEMA: Globo[] = [
  { yo: true, t: "Oliver junta 44 kiwis el viernes, 58 el sábado y el domingo el doble que el viernes, pero 5 eran un poco más chicos. ¿Cuántos kiwis tiene?" },
  { t: "44 + 58 + 88 − 5 = 185 kiwis", color: ROJO },
];

const dibujaChat = (globos: Globo[]) => (g: CanvasRenderingContext2D) => {
  const W = 540;
  const H = 1100;
  g.fillStyle = "#f1f3f5";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#212529";
  g.fillRect(0, 0, W, 120);
  g.fillStyle = "#ffffff";
  g.font = '800 32px "Poppins"';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("💬 Chat con IA (traducido)", W / 2, 66);
  let y = 160;
  for (const b of globos) {
    g.font = '700 34px "Poppins"';
    const ancho = 440;
    const lineas: string[] = [];
    let actual = "";
    for (const p of b.t.split(" ")) {
      const prueba = actual ? `${actual} ${p}` : p;
      if (g.measureText(prueba).width > ancho - 40) {
        lineas.push(actual);
        actual = p;
      } else actual = prueba;
    }
    lineas.push(actual);
    const alto = 30 + lineas.length * 46;
    const x = b.yo ? W - 24 - ancho : 24;
    g.fillStyle = b.fondo ?? (b.yo ? "#1c7ed6" : "#ffffff");
    g.beginPath();
    g.roundRect(x, y, ancho, alto, 28);
    g.fill();
    if (!b.yo) {
      g.strokeStyle = b.color ?? "#ced4da";
      g.lineWidth = 5;
      g.stroke();
    }
    g.fillStyle = b.color ?? (b.yo ? "#ffffff" : "#212529");
    g.textAlign = "left";
    lineas.forEach((l, k) => g.fillText(l, x + 20, y + 38 + k * 46));
    y += alto + 24;
  }
};

const PantallaChat: React.FC<{ globos: Globo[]; W: number; H: number }> = ({ globos, W, H }) => {
  const tex = useTexLetras(540, 1100, dibujaChat(globos));
  return (
    <mesh position={[0, 0, 0.068]}>
      <planeGeometry args={[W - 0.08, H - 0.1]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.2} />
    </mesh>
  );
};

const Celular: React.FC<{ s: number; responde: boolean }> = ({ s, responde }) => {
  const W = 1.0;
  const H = 2.04;
  const forma = useMemo(() => formaCelular(W, H), []);
  const globos = responde ? PROBLEMA : PROBLEMA.slice(0, 1);
  return (
    <group>
      <mesh receiveShadow position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#2b8a3e" roughness={0.7} />
      </mesh>
      <group rotation={[0, -0.18 + Math.sin(s * 1.3) * 0.04, 0.03]}>
        <mesh geometry={forma} castShadow receiveShadow>
          <meshStandardMaterial color="#212529" roughness={0.3} metalness={0.6} />
        </mesh>
        <PantallaChat key={responde ? "b" : "a"} globos={globos} W={W} H={H} />
      </group>
    </group>
  );
};

/* ================= Gráfica de aciertos ================= */

const Barras: React.FC<{ s: number; cae: number }> = ({ s, cae }) => {
  const sube = suave((s - 0.1) / 0.6);
  const baja = suave((s - cae) / 0.7);
  const alto1 = 2.4 * sube;
  const alto2 = 2.4 * sube * (1 - 0.65 * baja);
  return (
    <group>
      <mesh receiveShadow position={[0, -1.2, 0]}>
        <boxGeometry args={[10, 0.1, 6]} />
        <meshStandardMaterial color="#0b7285" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0.5, -1.2]}>
        <boxGeometry args={[10, 6, 0.1]} />
        <meshStandardMaterial color="#0c8599" roughness={0.8} />
      </mesh>
      {[
        [-0.7, alto1, "#8ce99a", "sin la frase"],
        [0.7, alto2, ROJO, "con la frase"],
      ].map(([x, h, c, t]) => (
        <group key={t as string}>
          <mesh castShadow receiveShadow position={[x as number, -1.15 + (h as number) / 2, 0]}>
            <boxGeometry args={[0.95, Math.max(0.02, h as number), 0.95]} />
            <meshStandardMaterial color={c as string} roughness={0.4} />
          </mesh>
          <Ficha t={t as string} color="#ffffff" ancho={1.25} alto={0.3} pos={[x as number, -1.4, 0.55]} />
        </group>
      ))}
    </group>
  );
};

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: `3px solid ${TINTA}` }}>
    Mito #5
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1190 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const camCaja = (s: number, d: number) =>
  mano(
    camaraEn(
      [
        [0, { pos: [0.55, 3.4, 6.4], mira: [0.3, 0.2, 0.4], fov: 40 }],
        [d, { pos: [0.45, 3.2, 6.0], mira: [0.3, 0.2, 0.4], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );

const LienzoCaja: React.FC<{ s: number; d: number; tachaEn: number }> = ({ s, d, tachaEn }) => (
  <LienzoCine
    cam={camCaja(s, d)}
    fondo="#2b8a3e"
    sol={{ pos: [2, 4, 4], color: colorSol(35), intensidad: 4, caja: 3 }}
    cielo={{ arriba: "#ffe8cc", abajo: "#2b8a3e", intensidad: 0.5 }}
    ambiente={0.3}
    lente={NITIDA}
  >
    <CajaKiwis s={s} tachaEn={tachaEn} />
  </LienzoCine>
);

const TituloGancho: React.FC<{ s: number; ia: number }> = ({ s, ia }) => (
  <CentroSeguro top={360}>
    <Etiqueta fondo="#ffffff" size={48}>
      190 kiwis 🥝 · 5 chiquitos
    </Etiqueta>
    <div style={{ height: 10 }} />
    {s >= ia ? (
      <Pop en={ia}>
        <Etiqueta fondo={ROJO} size={54}>
          <span style={{ color: "#ffffff" }}>la IA: “185” ✗</span>
        </Etiqueta>
      </Pop>
    ) : (
      <Etiqueta fondo={C.yellow} size={50}>
        ¿cuántos hay?
      </Etiqueta>
    )}
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoCaja s={s} d={DUR.q1} tachaEn={T.q1.chiquitos} />
      <Velo alto={560} />
      <Chip />
      <TituloGancho s={s} ia={T.q1.ochenta} />
      <Velo alto={300} abajo />
      <Sfx src="error.wav" at={Math.round(T.q1.ochenta * 30)} volume={0.25} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.2, 4.4, 0.95], mira: [0.2, 0, -0.2], fov: 40 }],
        [DUR.q2, { pos: [0.2, 4.1, 0.9], mira: [0.2, 0, -0.2], fov: 40 }],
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
        fondo="#1864ab"
        sol={{ pos: [2, 5, 3], color: colorSol(35), intensidad: 4, caja: 3 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#1864ab", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Examen s={s} cambiaEn={T.q2.cambias} />
      </LienzoCine>
      <Velo alto={480} />
      <CentroSeguro top={320}>
        {s < T.q2.pierde ? (
          <Etiqueta fondo="#ffffff" size={46}>
            memorizó el examen 📝
          </Etiqueta>
        ) : (
          <Pop en={T.q2.pierde}>
            <Etiqueta fondo={C.yellow} size={50}>
              leer ≠ entender
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="whoosh.wav" at={Math.round(T.q2.cambias * 30)} volume={0.3} />
      <Sfx src="error.wav" at={Math.round((T.q2.cambias + 0.2) * 30)} volume={0.22} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.45, -0.2, 9.4], mira: [0.4, -0.22, 0], fov: 40 }],
        [DUR.q3, { pos: [0.42, -0.22, 9.0], mira: [0.4, -0.22, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#5f3dc4"
        sol={{ pos: [2, 3, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#5f3dc4", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Patrones s={s} resta={T.q3.resta} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo={C.yellow} size={52}>
          reconocer patrones
        </Etiqueta>
        <div style={{ height: 12 }} />
        <Pop en={T.q3.vio}>
          <Etiqueta fondo="#ffffff" size={40}>
            “pero 5…” casi siempre = restar
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Ejemplo simplificado</Fuente>
      {FILAS.map((_, i) => (
        <Sfx key={i} src="pop.wav" at={Math.round((0.3 + i * 0.55) * 30)} volume={0.22} />
      ))}
      <Sfx src="error.wav" at={Math.round(T.q3.resta * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [-0.1, 0.15, 5.4], mira: [0.15, 0.08, 0], fov: 40 }],
        [DUR.q4, { pos: [0.0, 0.12, 5.15], mira: [0.15, 0.08, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.3,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#1b4d22"
        sol={{ pos: [-2, 3, 4], color: colorSol(35), intensidad: 4, caja: 3 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#1b4d22", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Celular s={s} responde={s > T.q4.frases} />
      </LienzoCine>
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          Apple · 2024
        </Etiqueta>
        <div style={{ height: 8 }} />
        <Pop en={T.q4.frases}>
          <Etiqueta fondo={C.yellow} size={42}>
            + una frase que no importa
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Problema real del estudio GSM-Symbolic · respuesta correcta: 190</Fuente>
      <Sfx src="ding.wav" at={Math.round(T.q4.frases * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.6, -0.1, 12.0], mira: [0.33, -0.3, 0], fov: 40 }],
        [DUR.q5, { pos: [0.45, -0.3, 11.5], mira: [0.33, -0.3, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#0b7285"
        sol={{ pos: [2, 4, 4], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#0b7285", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Barras s={s} cae={T.q5.cayeron} />
      </LienzoCine>
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          aciertos de la IA
        </Etiqueta>
        <div style={{ height: 4 }} />
        <Pop en={T.q5.cayeron}>
          <Grande size={150} color={ROJO}>
            −65 %
          </Grande>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Caída máxima, en todos los modelos probados · Mirzadeh et al., Apple (2024)</Fuente>
      <Sfx src="boom.wav" at={Math.round(T.q5.cayeron * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoCaja s={0} d={1} tachaEn={99} />
      <Velo alto={560} />
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={360}>
          <Etiqueta fondo={C.yellow} size={50}>
            aunque estén igual de ricos… 🥝
          </Etiqueta>
        </CentroSeguro>
      </div>
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho s={0} ia={99} />
      </div>
      <Velo alto={300} abajo />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: 5 kiwis chiquitos no cuentan", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: el alumno que memorizó el examen", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: reconocer patrones", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: Apple 2024, frases que no importan", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: aciertos −65 %", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT5 = linea(S, ESCENAS).total;

export const KiwisCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

/** Fondo de la miniatura: la caja de kiwis con los cinco chiquitos marcados. */
export const LienzoKiwis: React.FC = () => <LienzoCaja s={3} d={1} tachaEn={0} />;

