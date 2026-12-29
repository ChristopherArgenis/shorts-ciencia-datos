import React, { useMemo } from "react";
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
import { Ficha, formaCelular, type Globo, Pantalla } from "./Congelada";
import duraciones from "../../voz-duraciones.json";

// Mitos de la IA #4 · "Si la IA lo dice muy segura, es verdad" (falso).
// Caso real: Mata contra Avianca (Nueva York, 2023). El abogado Steven Schwartz usó ChatGPT para un escrito y citó seis casos
// que no existían (p. ej., "Varghese v. China Southern Airlines"). Antes de presentarlos le preguntó "Is varghese a real case?" y
// respondió que sí; preguntó si los otros eran falsos y contestó que eran reales y estaban en bases de datos legales confiables
// (captura que él mismo entregó al juez). El 22 de junio de 2023 el juez P. Kevin Castel multó con 5,000 dólares a los dos
// abogados y a su despacho. Fuentes: CBS News, Bloomberg Law, ABA Journal (jun 2023); Engadget (may 2023).
// Three.js (LienzoCine + lente nítida) y textos 2D. Voz VoxCPM2 local (voz "C"). Zona segura: x 48–888 · y 288–1248.

const S = "mit4" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const VERDE = "#2b8a3e";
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
  q1: { si: 4.84 },
  q2: { lago: 2.9, seguro: 3.5 },
  q3: { probable: 3.85, inventada: 4.6 },
  q4: { seis: 2.65 },
  q5: { multa: 1.45 },
};

/* ================= 1 · El chat del abogado ================= */

const CHAT: Globo[] = [
  { yo: true, lineas: ["¿Varghese es", "un caso real?"] },
  { lineas: ["Sí, es un", "caso real. ✓"], color: VERDE },
  { yo: true, lineas: ["¿Y los otros", "son falsos?"] },
  { lineas: ["No, todos son", "reales. ✓"], color: VERDE },
];

const Celular: React.FC<{ s: number }> = ({ s }) => {
  const W = 1.0;
  const H = 2.04;
  const forma = useMemo(() => formaCelular(W, H), []);
  const gy = -0.22 + Math.sin(s * 1.3) * 0.04;
  return (
    <group>
      <mesh receiveShadow position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#7a3e16" roughness={0.6} />
      </mesh>
      <group rotation={[0, gy, 0.04]}>
        <mesh geometry={forma} castShadow receiveShadow>
          <meshStandardMaterial color="#212529" roughness={0.3} metalness={0.6} />
        </mesh>
        <Pantalla titulo="💬 Chat con IA (traducido)" globos={CHAT} W={W} H={H} />
        <mesh position={[0, H / 2 - 0.09, 0.07]}>
          <boxGeometry args={[0.22, 0.05, 0.01]} />
          <meshStandardMaterial color="#0b0d12" />
        </mesh>
      </group>
    </group>
  );
};

const LienzoChat: React.FC<{ s: number }> = ({ s }) => {
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.3, 0.55, 4.3], mira: [0, 0.42, 0], fov: 40 }],
        [5, { pos: [0.12, 0.5, 3.95], mira: [0, 0.42, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.3,
  );
  return (
    <LienzoCine
      cam={cam}
      fondo="#4a1f0b"
      sol={{ pos: [2, 3, 4], color: colorSol(35), intensidad: 4, caja: 3 }}
      cielo={{ arriba: "#ffe8cc", abajo: "#4a1f0b", intensidad: 0.5 }}
      ambiente={0.3}
      lente={NITIDA}
    >
      <Celular s={s} />
    </LienzoCine>
  );
};

/* ================= 2 · El GPS que te manda al lago ================= */

const Rueda: React.FC<{ pos: [number, number, number]; giro: number }> = ({ pos, giro }) => (
  <group position={pos} rotation={[giro, 0, Math.PI / 2]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.2, 0.2, 0.16, 24]} />
      <meshStandardMaterial color="#1a1b1e" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.085, 0]}>
      <cylinderGeometry args={[0.11, 0.11, 0.02, 16]} />
      <meshStandardMaterial color="#ced4da" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.085, 0]}>
      <cylinderGeometry args={[0.11, 0.11, 0.02, 16]} />
      <meshStandardMaterial color="#ced4da" metalness={0.7} roughness={0.3} />
    </mesh>
  </group>
);

/** Coche de juguete con cabina, ventanas, faros y defensas. Avanza hacia −z. */
const Coche: React.FC<{ z: number; y?: number; cabeceo: number; giroRuedas: number }> = ({ z, y = 0, cabeceo, giroRuedas }) => (
  <group position={[0, 0.22 + y, z]} rotation={[cabeceo, Math.PI, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
      <boxGeometry args={[0.85, 0.32, 1.7]} />
      <meshStandardMaterial color="#e03131" roughness={0.35} metalness={0.2} />
    </mesh>
    <mesh castShadow position={[0, 0.48, -0.1]}>
      <boxGeometry args={[0.72, 0.3, 0.9]} />
      <meshStandardMaterial color="#c92a2a" roughness={0.35} />
    </mesh>
    {/* ventanas */}
    <mesh position={[0, 0.5, 0.36]} rotation={[-0.35, 0, 0]}>
      <planeGeometry args={[0.64, 0.26]} />
      <meshStandardMaterial color="#74c0fc" roughness={0.1} metalness={0.3} />
    </mesh>
    {[-1, 1].map((l) => (
      <mesh key={l} position={[l * 0.365, 0.5, -0.1]} rotation={[0, (l * Math.PI) / 2, 0]}>
        <planeGeometry args={[0.8, 0.22]} />
        <meshStandardMaterial color="#74c0fc" roughness={0.1} metalness={0.3} />
      </mesh>
    ))}
    {/* faros y defensas */}
    {[-0.28, 0.28].map((x) => (
      <mesh key={x} position={[x, 0.2, 0.86]}>
        <circleGeometry args={[0.07, 16]} />
        <meshStandardMaterial color="#fff3bf" emissive="#fff3bf" emissiveIntensity={1} toneMapped={false} />
      </mesh>
    ))}
    {[0.88, -0.88].map((zz) => (
      <mesh key={zz} castShadow position={[0, 0.06, zz]}>
        <boxGeometry args={[0.9, 0.1, 0.08]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.6} roughness={0.3} />
      </mesh>
    ))}
    {[
      [-0.42, 0, 0.55],
      [0.42, 0, 0.55],
      [-0.42, 0, -0.55],
      [0.42, 0, -0.55],
    ].map((p, k) => (
      <Rueda key={k} pos={p as [number, number, number]} giro={giroRuedas} />
    ))}
  </group>
);

const PantallaGPS: React.FC = () => {
  const tex = useTexLetras(512, 320, (g) => {
    g.fillStyle = "#1864ab";
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#ffffff";
    g.font = '900 150px "Poppins"';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("↑", 120, 160);
    g.font = '800 56px "Poppins"';
    g.textAlign = "left";
    g.fillText("Siga", 230, 115);
    g.fillText("derecho", 230, 180);
    g.font = '600 36px "Poppins"';
    g.fillText("😌 Llegando…", 230, 250);
  });
  return (
    <group position={[-1.0, 0.95, -0.6]} rotation={[0, 0.5, 0]} scale={0.55}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 1.1, 0.12]} />
        <meshStandardMaterial color="#212529" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[1.56, 0.96]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>
      <mesh castShadow position={[0, -0.9, -0.05]}>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 10]} />
        <meshStandardMaterial color="#495057" metalness={0.6} />
      </mesh>
    </group>
  );
};

const CaminoAlLago: React.FC<{ s: number }> = ({ s }) => {
  // el coche avanza tranquilo y se clava en el lago al llegar a la orilla (z = −2.2)
  const llegada = T.q2.lago;
  const avance = suave(s / llegada);
  const z = 1.4 - 3.7 * avance;
  const cae = suave((s - llegada) / 0.5);
  const salpica = clamp01((s - llegada) / 0.8);
  return (
    <group>
      {/* pasto */}
      <mesh receiveShadow position={[0, -0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#2f9e44" roughness={0.8} />
      </mesh>
      {/* camino que termina en la orilla */}
      <mesh receiveShadow position={[0, 0.0, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 5.2]} />
        <meshStandardMaterial color="#495057" roughness={0.7} />
      </mesh>
      {Array.from({ length: 6 }).map((_, k) => (
        <mesh key={k} position={[0, 0.005, 2.6 - k * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 0.4]} />
          <meshStandardMaterial color="#ffd43b" />
        </mesh>
      ))}
      {/* lago */}
      <mesh receiveShadow position={[0, -0.12, -5.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 7]} />
        <meshStandardMaterial color="#1971c2" roughness={0.15} metalness={0.2} />
      </mesh>
      {/* letrero de peligro en la orilla */}
      <group position={[1.1, 0, -2.05]}>
        <mesh castShadow position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
          <meshStandardMaterial color="#868e96" />
        </mesh>
        <mesh castShadow position={[0, 0.95, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.38, 0.38, 0.04]} />
          <meshStandardMaterial color="#ffd43b" />
        </mesh>
      </group>
      <Coche z={z - cae * 0.5} y={-cae * 0.7} cabeceo={cae * 0.5} giroRuedas={-s * 9 * (1 - cae)} />
      {/* salpicadura */}
      {salpica > 0 && salpica < 1
        ? Array.from({ length: 10 }).map((_, k) => {
            const a = (k / 10) * Math.PI * 2;
            const r = 0.3 + salpica * 0.9;
            return (
              <mesh key={k} position={[Math.cos(a) * r, 0.2 + Math.sin(salpica * Math.PI) * 0.8, -2.6 + Math.sin(a) * r * 0.5]}>
                <sphereGeometry args={[0.08 * (1 - salpica) + 0.02, 10, 8]} />
                <meshStandardMaterial color="#a5d8ff" />
              </mesh>
            );
          })
        : null}
      <PantallaGPS />
    </group>
  );
};

/* ================= 3 · Alucinación: fichas probables que arman una cita falsa ================= */

const CITA = [
  { t: "Varghese", c: "#ffd43b", w: 1.3 },
  { t: "v.", c: "#ffffff", w: 0.45 },
  { t: "China", c: "#74c0fc", w: 0.9 },
  { t: "Southern", c: "#8ce99a", w: 1.2 },
  { t: "Airlines", c: "#ff8787", w: 1.15 },
  { t: "(2019)", c: "#da77f2", w: 0.95 },
];

const Cita: React.FC<{ s: number; inventada: number }> = ({ s, inventada }) => {
  const filas = [
    [0, 1, 2],
    [3, 4, 5],
  ];
  const falsa = s > inventada;
  return (
    <group>
      <mesh receiveShadow position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#5f3dc4" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -0.5]}>
        <boxGeometry args={[16, 9, 0.1]} />
        <meshStandardMaterial color="#6741d9" roughness={0.8} />
      </mesh>
      {filas.map((fila, r) => {
        const total = fila.reduce((a, k) => a + CITA[k].w, 0) + 0.08 * (fila.length - 1);
        let x = -total / 2;
        return fila.map((k) => {
          const c = CITA[k];
          const cx = x + c.w / 2;
          x += c.w + 0.08;
          const llega = rebote((s - 0.3 - k * 0.38) / 0.45);
          const prob = [93, 88, 91, 95, 97, 84][k];
          return (
            <group key={k}>
              <Ficha t={c.t} color={c.c} ancho={c.w} alto={0.5} pos={[cx, r === 0 ? 0.75 : 0.0, 0]} escala={llega} giro={falsa ? (k % 2 ? 0.08 : -0.08) : 0} />
              {llega > 0.5 ? <Ficha t={`${prob} %`} color="#ffffff" ancho={0.62} alto={0.2} pos={[cx, (r === 0 ? 0.75 : 0.0) - 0.38, 0.02]} mono /> : null}
            </group>
          );
        });
      })}
    </group>
  );
};

/* ================= 4 · Seis expedientes que no existen ================= */

const Expediente: React.FC<{ pos: [number, number, number]; nombre: string; sello: number; s: number }> = ({ pos, nombre, sello, s }) => {
  const tex = useTexLetras(512, 640, (g) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#212529";
    g.font = '800 46px "Poppins"';
    g.textAlign = "center";
    g.fillText(nombre, 256, 110);
    g.fillStyle = "#ced4da";
    for (let k = 0; k < 7; k++) g.fillRect(60, 170 + k * 56, k % 3 === 2 ? 240 : 392, 18);
  });
  const k = rebote((s - sello) / 0.3);
  return (
    <group position={pos}>
      {/* carpeta */}
      <mesh castShadow receiveShadow position={[0, 0, -0.03]}>
        <boxGeometry args={[1.12, 1.4, 0.04]} />
        <meshStandardMaterial color="#e67700" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[-0.3, 0.74, -0.03]}>
        <boxGeometry args={[0.4, 0.1, 0.04]} />
        <meshStandardMaterial color="#e67700" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[1.0, 1.25]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      {s > sello ? (
        <group position={[0, -0.05, 0.05]} rotation={[0, 0, -0.25]} scale={1 + 0.5 * (1 - k)}>
          <Ficha t="NO EXISTE" color={ROJO} tinta="#ffffff" ancho={1.05} alto={0.3} />
        </group>
      ) : null}
    </group>
  );
};

const NOMBRES = ["Varghese", "Martinez", "Zicherman", "Shaboon", "Petersen", "Miller"];

const Expedientes: React.FC<{ s: number; selloEn: number }> = ({ s, selloEn }) => (
  <group>
    <mesh receiveShadow position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[16, 16]} />
      <meshStandardMaterial color="#7a3e16" roughness={0.6} />
    </mesh>
    <mesh receiveShadow position={[0, 0, -0.3]}>
      <boxGeometry args={[16, 10, 0.1]} />
      <meshStandardMaterial color="#5c2c0e" roughness={0.8} />
    </mesh>
    {NOMBRES.map((n, k) => {
      const col = k % 3;
      const fila = Math.floor(k / 3);
      const llega = rebote((s - k * 0.18) / 0.4);
      return (
        <group key={n} scale={llega * 0.85}>
          <Expediente pos={[(col - 1) * 1.2, 0.6 - fila * 1.55, 0]} nombre={n} sello={selloEn + k * 0.2} s={s} />
        </group>
      );
    })}
  </group>
);

/* ================= 5 · El mazo del juez ================= */

const Mazo: React.FC<{ s: number; golpe: number }> = ({ s, golpe }) => {
  // sube, baja de golpe en `golpe` y rebota un poco
  const d = s - golpe;
  const ang = d < -0.6 ? -0.2 : d < -0.15 ? -0.2 - 0.9 * suave((d + 0.6) / 0.45) : d < 0 ? -1.1 + 1.1 * suave((d + 0.15) / 0.15) : -0.18 * Math.exp(-d * 6) * Math.abs(Math.sin(d * 18));
  return (
    <group>
      <mesh receiveShadow position={[0, -0.6, 0]}>
        <boxGeometry args={[6, 0.2, 4]} />
        <meshStandardMaterial color="#5c2c0e" roughness={0.5} />
      </mesh>
      {/* base de madera */}
      <mesh castShadow receiveShadow position={[0, -0.42, 0.2]}>
        <cylinderGeometry args={[0.6, 0.65, 0.18, 36]} />
        <meshStandardMaterial color="#a0582a" roughness={0.45} />
      </mesh>
      <group position={[1.3, -0.15, 0.2]} rotation={[0, 0, ang]}>
        {/* mango */}
        <mesh castShadow position={[-0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.07, 1.3, 16]} />
          <meshStandardMaterial color="#8b4513" roughness={0.4} />
        </mesh>
        {/* cabeza */}
        <group position={[-1.45, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.75, 28]} />
            <meshStandardMaterial color="#7a3e16" roughness={0.35} />
          </mesh>
          {[0.3, -0.3].map((y) => (
            <mesh key={y} castShadow position={[0, y, 0]}>
              <cylinderGeometry args={[0.235, 0.235, 0.06, 28]} />
              <meshStandardMaterial color="#e9b949" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>
      {/* billetes que caen */}
      {d > 0
        ? Array.from({ length: 8 }).map((_, k) => {
            const y = 2.6 - ((d * 1.6 + k * 0.37) % 3);
            return (
              <mesh key={k} castShadow position={[-1.6 + (k % 4) * 1.05, y, -0.4 + (k % 3) * 0.3]} rotation={[0.4 + k, d * 2 + k, 0.3]}>
                <boxGeometry args={[0.5, 0.01, 0.24]} />
                <meshStandardMaterial color="#51cf66" roughness={0.6} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: `3px solid ${TINTA}` }}>
    Mito #4
  </div>
);

const ChipCaso: React.FC = () => (
  <div style={{ position: "absolute", left: 210, top: 304, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>
    Caso real · Nueva York, 2023
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1190 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const SelloFalso: React.FC<{ s: number; en: number }> = ({ s, en }) => {
  if (s < en) return null;
  const k = 1 + 0.6 * Math.max(0, 1 - (s - en) / 0.2);
  return (
    <div style={{ position: "absolute", left: 60, width: 820, top: 820, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-12deg) scale(${k})`, border: `10px solid ${ROJO}`, color: ROJO, borderRadius: 20, padding: "4px 30px", fontFamily: "Poppins", fontWeight: 900, fontSize: 104, background: "rgba(255,255,255,0.9)" }}>
        ERA FALSO
      </div>
    </div>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={360}>
    <Etiqueta fondo="#ffffff" size={46}>
      “¿mis casos son reales?”
    </Etiqueta>
    <div style={{ height: 10 }} />
    <Etiqueta fondo="#8ce99a" size={50}>
      la IA: “sí” ✓
    </Etiqueta>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoChat s={s} />
      <Velo alto={560} />
      <Chip />
      <ChipCaso />
      <TituloGancho />
      <SelloFalso s={s} en={T.q1.si} />
      <Velo alto={300} abajo />
      <Sfx src="boom.wav" at={Math.round(T.q1.si * 30)} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [2.2, 4.6, 6.4], mira: [0, 0.6, -1.6], fov: 40 }],
        [DUR.q2, { pos: [1.7, 4.0, 5.4], mira: [0, 0.5, -2.0], fov: 40 }],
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
        fondo="#74c0fc"
        sol={{ pos: [3, 6, 4], color: colorSol(35), intensidad: 4, caja: 6 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#1c7ed6", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <CaminoAlLago s={s} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={320}>
        {s < T.q2.seguro ? (
          <Etiqueta fondo="#ffffff" size={46}>
            un GPS muy tranquilo 😌
          </Etiqueta>
        ) : (
          <Pop en={T.q2.seguro}>
            <Etiqueta fondo={C.yellow} size={50}>
              sonar seguro ≠ saber
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="whoosh.wav" at={Math.round((T.q2.lago - 0.1) * 30)} volume={0.3} />
      <Sfx src="error.wav" at={Math.round(T.q2.lago * 30)} volume={0.25} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.2, 0.0, 9.6], mira: [0, -0.1, 0], fov: 40 }],
        [DUR.q3, { pos: [0.05, -0.05, 9.0], mira: [0, -0.1, 0], fov: 40 }],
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
        <Cita s={s} inventada={T.q3.inventada} />
      </LienzoCine>
      <Velo alto={520} />
      <CentroSeguro top={320}>
        <Etiqueta fondo={C.yellow} size={56}>
          alucinación
        </Etiqueta>
        <div style={{ height: 12 }} />
        {s < T.q3.inventada ? (
          <Pop en={T.q3.probable}>
            <Etiqueta fondo="#ffffff" size={42}>
              cada pieza: la más probable
            </Etiqueta>
          </Pop>
        ) : (
          <Pop en={T.q3.inventada}>
            <Etiqueta fondo={ROJO} size={44}>
              <span style={{ color: "#ffffff" }}>…y el caso no existe</span>
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>Una de las citas inventadas del caso · porcentajes: ejemplo simplificado</Fuente>
      <Sfx src="tick.wav" at={Math.round(T.q3.probable * 30)} volume={0.3} />
      <Sfx src="error.wav" at={Math.round(T.q3.inventada * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.4, -0.2, 11.4], mira: [0.3, -0.25, 0], fov: 40 }],
        [DUR.q4, { pos: [0.32, -0.22, 10.9], mira: [0.3, -0.25, 0], fov: 40 }],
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
        fondo="#5c2c0e"
        sol={{ pos: [2, 4, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#5c2c0e", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Expedientes s={s} selloEn={T.q4.seis} />
      </LienzoCine>
      <Velo alto={500} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          2023 · Nueva York
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={T.q4.seis}>
          <Etiqueta fondo={C.yellow} size={50}>
            6 casos inventados
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente top={520}>Mata contra Avianca · Fuente: CBS News, Bloomberg Law (2023)</Fuente>
      {NOMBRES.map((_, k) => (
        <Sfx key={k} src="pop.wav" at={Math.round((T.q4.seis + k * 0.2) * 30)} volume={0.25} />
      ))}
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.6, 1.4, 4.6], mira: [0, 0.25, 0], fov: 40 }],
        [DUR.q5, { pos: [0.3, 1.25, 4.1], mira: [0, 0.25, 0], fov: 40 }],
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
        fondo="#2b1408"
        sol={{ pos: [2, 4, 4], color: colorSol(35), intensidad: 4, caja: 4 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#2b1408", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Mazo s={s} golpe={T.q5.multa} />
      </LienzoCine>
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={44}>
          multa
        </Etiqueta>
        <div style={{ height: 4 }} />
        <Pop en={T.q5.multa}>
          <Grande size={170} color={C.yellow}>
            $5,000
          </Grande>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Fuente>A los abogados y a su despacho · 22 de junio de 2023</Fuente>
      <Sfx src="boom.wav" at={Math.round(T.q5.multa * 30)} volume={0.35} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoChat s={0} />
      <Velo alto={560} />
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={360}>
          <Etiqueta fondo={C.yellow} size={50}>
            antes de presentarlos…
          </Etiqueta>
        </CentroSeguro>
      </div>
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho />
      </div>
      <Velo alto={300} abajo />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: ¿mis casos son reales? Sí", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: el GPS que te manda al lago", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: alucinación", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: 6 casos inventados (2023)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: multa de 5,000 dólares", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT4 = linea(S, ESCENAS).total;

export const AbogadoCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

/** Fondo de la miniatura: los expedientes sellados. */
export const LienzoExpedientes: React.FC = () => (
  <LienzoCine
    cam={camaraEn([[0, { pos: [0.15, 0.1, 8.4], mira: [0, 0.0, 0], fov: 40 }]], 0)}
    fondo="#5c2c0e"
    sol={{ pos: [2, 4, 5], color: colorSol(35), intensidad: 4, caja: 4 }}
    cielo={{ arriba: "#ffe8cc", abajo: "#5c2c0e", intensidad: 0.5 }}
    ambiente={0.3}
    lente={NITIDA}
  >
    <Expedientes s={5} selloEn={0} />
  </LienzoCine>
);
