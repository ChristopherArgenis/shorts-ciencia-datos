import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Centro, Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, type Aspecto } from "../../kit/three/Humanoide";
import { LEE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { useAdoquin, Ventana } from "../../kit/three/Ciudad";
import { azar } from "../../kit/three/Espacio";
import { Caja, useTex } from "../../kit/three/Utileria";
import { Etiqueta, Pop, Velo } from "./Llamada";
import { Entrada, PuertaDoble } from "./DobleLlave";
import { EtiquetaLlave, Llave, Maceta, Tapete as TapeteBase } from "../../miniaturas/MiniCiber3a10";
import duraciones from "../../voz-duraciones.json";

// "La contraseña más usada del mundo cae en 1 segundo" — ataque de diccionario.
// Datos: NordPass "Top 200 Most Common Passwords" 2025 (7.ª edición): en el mundo, 1.º "123456", 2.º "admin",
// 3.º "12345678"; tiempo para descifrarlas: menos de 1 segundo. Defensa: si la tuya se parece, cámbiala.
// Voz: ElevenLabs (Emiliano, es-MX), una toma cortada en 6 frases (scripts/voz-elevenlabs.json).
// Coherencia: llave y etiqueta a tamaño real bajo el tapete; el tapete se levanta por un lado (bisagra en el
// borde izquierdo); el ladrón lee la lista que sostiene; las páginas y letreros miran a la cámara.

const S = "ciber7" as const;
const DUR = duraciones[S] as Record<string, number>;
const TINTA = "#14110f";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const SIN_CONTORNO = { outlineParameters: { visible: false } };

/* ---------------- el tapete con la llave ---------------- */

/** Tapete (×0.7 del de la miniatura: 1.05 × 0.63 m) levantado por la derecha; bisagra en su borde izquierdo. */
const TapeteLevantado: React.FC<{ alza: number }> = ({ alza }) => (
  <group position={[-0.525, 0, 0]} rotation={[0, 0, alza]}>
    <group position={[0.525, 0, 0]} scale={0.7}>
      <TapeteBase />
    </group>
  </group>
);

/** Llave a tamaño real (~16 cm) con su etiqueta "123456" (~15 cm), acostadas en el piso. */
const LlaveReal: React.FC<{ brillo: number }> = ({ brillo }) => (
  <group>
    <group position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0.3]} scale={0.18}>
      <Llave />
    </group>
    <group position={[0.17, 0.007, 0.1]} rotation={[0, -0.2, 0]} scale={0.32}>
      <EtiquetaLlave />
    </group>
    <mesh position={[0.06, 0.003, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.26, 32]} />
      <meshStandardMaterial
        color="#ffe066"
        emissive="#ffd43b"
        emissiveIntensity={1.2 * brillo}
        transparent
        opacity={0.35 * brillo}
        depthWrite={false}
        userData={SIN_CONTORNO}
      />
    </mesh>
  </group>
);

const Porche: React.FC<{ cam: Camara; s: number }> = ({ cam, s }) => (
  <Entrada cam={cam}>
    <group position={[0, 0, 0]}>
      <PuertaDoble color="#2b8a3e" tablero="#37b24d" cerraduras={false} />
    </group>
    <group position={[1.0, 0, 0.35]}>
      <Maceta />
    </group>
    <group position={[0, 0, 0.82]}>
      <TapeteLevantado alza={0.28} />
      <group position={[0.18, 0, 0.0]}>
        <LlaveReal brillo={0.6 + 0.4 * Math.sin(s * 5)} />
      </group>
    </group>
  </Entrada>
);

/* ---------------- 1 · Gancho ---------------- */

const CAM_INICIO: Camara = { pos: [0.3, 1.75, 3.1], mira: [0.1, 0.55, 0.55], fov: 44 };

const Cronometro: React.FC<{ t: number; rojo: boolean }> = ({ t, rojo }) => (
  <div
    style={{
      background: "#0b1630ee",
      border: `6px solid ${TINTA}`,
      borderRadius: 30,
      boxShadow: `8px 8px 0 ${TINTA}`,
      padding: "4px 40px",
      fontFamily: MONO,
      fontWeight: 900,
      fontSize: 120,
      color: rojo ? "#ff6b6b" : C.ink,
    }}
  >
    ⏱ {t.toFixed(1)} s
  </div>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.35, 1.35, 2.35], mira: [0.15, 0.25, 0.8], fov: 44 }]], s);
  const t = Math.min(0.8, Math.max(0, (s - 2.4) * 1.0));
  const listo = s > 3.25;
  return (
    <>
      <Porche cam={cam} s={s} />
      <Velo alto={520} />
      <Centro top={150}>
        <Cronometro t={t} rojo={listo} />
        <div style={{ height: 14 }} />
        <Pop en={3.3}>
          <Etiqueta fondo="#ff8787" size={58}>
            🔓 adivinada
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="tick.wav" at={Math.round(2.4 * 30)} volume={0.25} />
      <Sfx src="boom.wav" at={Math.round(3.3 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía: la calle de los tapetes ---------------- */

const Casita: React.FC<{ color: string; puerta: string; s: number; i: number }> = ({ color, puerta, s, i }) => (
  <group>
    {/* fachada y techo de dos aguas */}
    <Caja a={[2.4, 2.9, 0.3]} p={[0, 1.45, -0.15]} c={color} />
    {[-1, 1].map((sx) => (
      <Caja key={sx} a={[1.45, 0.12, 0.6]} p={[sx * 0.62, 3.25, -0.1]} r={[0, 0, -sx * 0.5]} c="#7f1d1d" />
    ))}
    <group scale={0.95}>
      <PuertaDoble color={puerta} tablero={puerta} cerraduras={false} />
    </group>
    {[-0.85, 0.85].map((x) => (
      <group key={x} position={[x, 1.55, 0]}>
        <Ventana w={0.5} h={0.7} luz={false} />
      </group>
    ))}
    <group position={[0, 0, 0.6]} scale={0.8}>
      <TapeteLevantado alza={0.45} />
      <group position={[0.2, 0, 0]}>
        <LlaveReal brillo={0.6 + 0.4 * Math.sin(s * 5 + i)} />
      </group>
    </group>
  </group>
);

const COLORES_CASA = ["#e8590c", "#1971c2", "#f08c00", "#5f3dc4", "#0b7285", "#c92a2a"];
const PUERTAS = ["#2b8a3e", "#c92a2a", "#1864ab", "#e67700", "#2b8a3e", "#5f3dc4"];

const Calle: React.FC<{ cam: Camara; s: number }> = ({ cam, s }) => {
  const ad = useAdoquin([4, 16]);
  return (
    <Lienzo cam={cam} fondo="#74c0fc" ambiente={0.3} luz={{ pos: [3, 6, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
        <planeGeometry args={[8, 24]} />
        <meshStandardMaterial map={ad} roughness={0.85} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[-1.4, 0, 1.0 - i * 2.5]} rotation={[0, Math.PI / 2, 0]}>
          <Casita color={COLORES_CASA[i]} puerta={PUERTAS[i]} s={s} i={i} />
        </group>
      ))}
    </Lienzo>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [1.6, 2.2, 3.4], mira: [-1.0, 0.9, -2.4], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [1.3, 2.0, 2.4], mira: [-1.0, 0.8, -3.2], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Calle cam={cam} s={s} />
      <Velo alto={440} />
      <Centro top={150}>
        <Pop en={1.6}>
          <Etiqueta fondo="#ffd43b" size={62}>
            🔑 bajo el tapete
          </Etiqueta>
        </Pop>
        <div style={{ height: 14 }} />
        <Pop en={3.2}>
          <Sub size={52} color={C.ink}>
            …ahí busca todo el mundo
          </Sub>
        </Pop>
      </Centro>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((0.6 + i * 0.25) * 30)} volume={0.15} />
      ))}
      <Sfx src="pop.wav" at={Math.round(1.6 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía: la lista de escondites ---------------- */

const ESCONDITES = [
  "bajo el tapete",
  "en la maceta",
  "sobre el marco",
  "en el buzón",
  "bajo una piedra",
  "en el foco",
  "tras la reja",
  "en el zapato",
  "bajo la banca",
  "en el medidor",
  "en el árbol",
  "con el vecino",
  "en el auto",
  "bajo el escalón",
];
const ANCHO_LISTA = 0.6;
const LARGO_PISO = 3.0;
const ALTO_MANOS = 1.12;
const Z_MANOS = 0.36;

const textoLista = (g: CanvasRenderingContext2D, w: number, h: number, desde: number, titulo: boolean) => {
  g.fillStyle = "#fff8e6";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#e9d8a6";
  g.lineWidth = 4;
  for (let y = 0; y < h; y += 120) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.textBaseline = "middle";
  let y = 70;
  if (titulo) {
    g.fillStyle = "#c92a2a";
    g.font = "bold 62px sans-serif";
    g.textAlign = "center";
    g.fillText("ESCONDITES", w / 2, 70);
    g.fillText("FAVORITOS", w / 2, 140);
    y = 260;
  }
  g.textAlign = "left";
  for (let i = desde; i < ESCONDITES.length && y < h; i++, y += 120) {
    g.fillStyle = "#14110f";
    g.font = "bold 60px sans-serif";
    g.fillText(`${i + 1}. ${ESCONDITES[i]}`, 30, y);
  }
};

const Lista: React.FC<{ largo: number }> = ({ largo }) => {
  const arriba = useTex(600, 1120, (g) => textoLista(g, 600, 1120, 0, true));
  const piso = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 600;
    cv.height = 3000;
    textoLista(cv.getContext("2d")!, 600, 3000, 8, false);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  const l = Math.max(0.01, largo);
  const tex = useMemo(() => piso.clone(), [piso]);
  tex.repeat.set(1, l / LARGO_PISO);
  tex.offset.set(0, 1 - l / LARGO_PISO);
  tex.needsUpdate = true;
  return (
    <group>
      {/* parte que cuelga de las manos hasta el piso */}
      <mesh position={[0, ALTO_MANOS / 2, Z_MANOS]}>
        <planeGeometry args={[ANCHO_LISTA, ALTO_MANOS]} />
        <meshStandardMaterial map={arriba} side={THREE.DoubleSide} />
      </mesh>
      {/* parte que se desenrolla por el piso hacia la cámara */}
      <mesh position={[0, 0.004, Z_MANOS + l / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ANCHO_LISTA, l]} />
        <meshStandardMaterial map={tex} />
      </mesh>
      <mesh castShadow position={[0, 0.045, Z_MANOS + l]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, ANCHO_LISTA, 20]} />
        <meshStandardMaterial color="#fff8e6" />
      </mesh>
    </group>
  );
};

const LADRON: Aspecto = {
  piel: "#c68b59",
  torso: "#212529",
  brazos: "#212529",
  pantalon: "#343a40",
  zapatos: "#111",
  cabello: "#111",
  peinado: "corto",
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const ad = useAdoquin([6, 6]);
  const cam = camaraEn(
    [
      [0, { pos: [0, 2.3, 4.0], mira: [0, 0.85, 0.7], fov: 46 }],
      [DUR.q3 + 0.1, { pos: [0, 2.6, 4.4], mira: [0, 0.75, 1.0], fov: 46 }],
    ],
    s,
  );
  const largo = LARGO_PISO * clamp01((s - 0.2) / 2.4) ** 0.8;
  return (
    <>
      <Lienzo cam={cam} fondo="#1864ab" ambiente={0.3} luz={{ pos: [2.5, 6, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={ad} color="#adb5bd" roughness={0.85} />
        </mesh>
        <Humanoide pose={{ ...LEE, pos: [0, 0.925, 0], rotY: 0 }} aspecto={LADRON} />
        <Lista largo={largo} />
      </Lienzo>
      <Velo alto={380} />
      <Centro top={130}>
        <Etiqueta fondo="#ffffff" size={60}>
          📜 la lista de los ladrones
        </Etiqueta>
      </Centro>
      <Sfx src="whoosh.wav" at={6} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: el diccionario ---------------- */

const PALABRAS = [
  ["123456", "password", "qwerty", "111111", "abc123", "admin"],
  ["12345678", "iloveyou", "000000", "123123", "dragon", "monkey"],
  ["654321", "superman", "letmein", "987654", "hola123", "futbol"],
];

const pagina = (g: CanvasRenderingContext2D, k: number) => {
  g.fillStyle = "#fffdf5";
  g.fillRect(0, 0, 420, 560);
  g.fillStyle = "#c92a2a";
  g.font = "bold 40px serif";
  g.textAlign = "center";
  g.fillText(["A–Z", "más usadas", "comunes"][k], 210, 52);
  g.textAlign = "left";
  PALABRAS[k].forEach((w, i) => {
    g.fillStyle = "#14110f";
    g.font = "bold 46px monospace";
    g.fillText(w, 40, 130 + i * 72);
    g.fillStyle = "#e03131";
    g.font = "bold 40px sans-serif";
    g.fillText("✗", 360, 130 + i * 72);
  });
};

const Diccionario: React.FC<{ s: number }> = ({ s }) => {
  const p0 = useTex(420, 560, (g) => pagina(g, 0));
  const p1 = useTex(420, 560, (g) => pagina(g, 1));
  const p2 = useTex(420, 560, (g) => pagina(g, 2));
  const pags = [p0, p1, p2];
  const W = 0.3;
  const H = 0.4;
  const PASO = 0.32;
  const k = Math.max(0, Math.floor((s - 0.4) / PASO));
  const fase = clamp01(((s - 0.4) % PASO) / PASO);
  return (
    <group>
      {/* tapas y bloques de páginas */}
      <Caja a={[2 * W + 0.04, 0.02, H + 0.03]} p={[0, 0.01, 0]} c="#7f1d1d" />
      {[-1, 1].map((sx) => (
        <Caja key={sx} a={[W, 0.035, H]} p={[(sx * W) / 2, 0.0375, 0]} c="#f1e3c3" />
      ))}
      {/* página izquierda y derecha fijas */}
      <mesh position={[-W / 2, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={pags[(k + 2) % 3]} userData={SIN_CONTORNO} />
      </mesh>
      <mesh position={[W / 2, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={pags[(k + 1) % 3]} userData={SIN_CONTORNO} />
      </mesh>
      {/* la hoja que pasa: gira desde la derecha sobre el lomo */}
      {s > 0.4 ? (
        <group position={[0, 0.058, 0]} rotation={[0, 0, Math.PI * fase]}>
          <mesh position={[W / 2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={pags[k % 3]} userData={SIN_CONTORNO} />
          </mesh>
          {/* reverso de la hoja: se lee derecho cuando queda a la izquierda */}
          <mesh position={[W / 2, -0.001, 0]} rotation={new THREE.Euler(-Math.PI / 2, 0, Math.PI, "ZYX")}>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={pags[(k + 2) % 3]} userData={SIN_CONTORNO} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.95, 0.85], mira: [0, 0.78, 0.04], fov: 42 }],
      [DUR.q4 + 0.1, { pos: [0, 1.8, 0.75], mira: [0, 0.78, 0.04], fov: 42 }],
    ],
    s,
  );
  const probadas = Math.floor(Math.max(0, s - 0.4) ** 2.2 * 4000);
  return (
    <>
      <Lienzo cam={cam} fondo="#5c3a1e" ambiente={0.3} luz={{ pos: [1.5, 4, 2.5], intensidad: 4 }} contorno={0.004}>
        <Caja a={[2.4, 0.06, 1.6]} p={[0, 0.72, 0]} c="#6b3e1f" />
        <group position={[0, 0.75, 0]}>
          <Diccionario s={s} />
          {/* lupa a un lado */}
          <group position={[0.5, 0.01, 0.15]} rotation={[0, 0.6, 0]}>
            <mesh castShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
              <torusGeometry args={[0.07, 0.012, 10, 28]} />
              <meshStandardMaterial color="#212529" />
            </mesh>
            <Caja a={[0.16, 0.02, 0.03]} p={[0.15, 0.012, 0]} c="#7c4a21" />
          </group>
        </group>
      </Lienzo>
      <Velo alto={440} />
      <Centro top={140}>
        <Pop en={1.3}>
          <Etiqueta fondo="#ffd43b" size={64}>
            📖 ataque de diccionario
          </Etiqueta>
        </Pop>
      </Centro>
      <Velo alto={440} abajo />
      <Centro top={1560}>
        <Pop en={2.4}>
          <Etiqueta fondo="#ffffff" size={50}>
            primero, las más repetidas
          </Etiqueta>
        </Pop>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: C.ink, marginTop: 14 }}>
          probadas: {probadas.toLocaleString("en-US")}
        </div>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(1.3 * 30)} volume={0.3} />
      {Array.from({ length: 12 }, (_, i) => (
        <Sfx key={i} src="tick.wav" at={Math.round((0.4 + i * 0.32) * 30)} volume={0.12} />
      ))}
    </>
  );
};

/* ---------------- 4 · Ejemplo real: el podio de NordPass 2025 ---------------- */

const placa = (g: CanvasRenderingContext2D, texto: string, color: string) => {
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 480, 300);
  g.strokeStyle = color;
  g.lineWidth = 18;
  g.strokeRect(9, 9, 462, 282);
  g.fillStyle = "#14110f";
  g.textAlign = "center";
  g.font = `bold ${texto.length > 6 ? 86 : 110}px monospace`;
  g.fillText(texto, 240, 150);
  g.fillStyle = "#e03131";
  g.font = "bold 60px sans-serif";
  g.fillText("< 1 s", 240, 250);
};

const numero = (g: CanvasRenderingContext2D, n: string) => {
  g.fillStyle = "#1c2e5a";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#ffd43b";
  g.font = "bold 190px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(n, 128, 140);
};

const PODIO = [
  { x: 0, alto: 0.95, n: "1", texto: "123456", color: "#f2b705" },
  { x: -0.56, alto: 0.65, n: "2", texto: "admin", color: "#adb5bd" },
  { x: 0.56, alto: 0.45, n: "3", texto: "12345678", color: "#c2410c" },
];

const Podio: React.FC<{ s: number }> = ({ s }) => {
  const placas = [
    useTex(480, 300, (g) => placa(g, PODIO[0].texto, PODIO[0].color)),
    useTex(480, 300, (g) => placa(g, PODIO[1].texto, PODIO[1].color)),
    useTex(480, 300, (g) => placa(g, PODIO[2].texto, PODIO[2].color)),
  ];
  const nums = [useTex(256, 256, (g) => numero(g, "1")), useTex(256, 256, (g) => numero(g, "2")), useTex(256, 256, (g) => numero(g, "3"))];
  // el letrero del primer lugar "cae al instante": se va de espaldas y rebota
  const c = clamp01((s - 7.4) / 0.35);
  const caida = -(Math.PI / 2) * c * c + (c >= 1 ? Math.abs(Math.sin((s - 7.75) * 18)) * Math.exp(-(s - 7.75) * 8) * 0.25 : 0);
  return (
    <group>
      {PODIO.map((p, i) => (
        <group key={p.n} position={[p.x, 0, 0]}>
          <Caja a={[0.54, p.alto, 0.6]} p={[0, p.alto / 2, 0]} c="#1c2e5a" />
          <Caja a={[0.56, 0.04, 0.62]} p={[0, p.alto, 0]} c={p.color} m={0.6} />
          <mesh position={[0, p.alto / 2, 0.301]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshStandardMaterial map={nums[i]} userData={SIN_CONTORNO} />
          </mesh>
          {/* letrero sobre el escalón (bisagra en su borde de abajo, atrás) */}
          <group position={[0, p.alto + 0.02, -0.05]} rotation={[i === 0 ? caida : 0, 0, 0]}>
            <Caja a={[0.5, 0.32, 0.03]} p={[0, 0.16, 0]} c={p.color} />
            <mesh position={[0, 0.16, 0.016]}>
              <planeGeometry args={[0.48, 0.3]} />
              <meshStandardMaterial map={placas[i]} userData={SIN_CONTORNO} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

const Confeti: React.FC<{ s: number }> = ({ s }) => {
  const r = azar(77);
  const piezas = Array.from({ length: 60 }, () => ({
    x: (r() - 0.5) * 2.2,
    z: (r() - 0.5) * 1.2,
    v: 0.6 + r() * 0.6,
    d: r() * 0.6,
    c: ["#ffd43b", "#ff6b6b", "#51cf66", "#4dabf7", "#f783ac"][Math.floor(r() * 5)],
    g: r() * 6,
  }));
  const t = s - 2.8;
  if (t < 0) return null;
  return (
    <group>
      {piezas.map((p, i) => {
        const y = 2.6 - (t - p.d) * p.v;
        if (t < p.d || y < 0.02) return null;
        return <Caja key={i} a={[0.04, 0.005, 0.03]} p={[p.x + Math.sin(t * 3 + p.g) * 0.05, y, p.z]} r={[t * 4 + p.g, p.g, t * 3]} c={p.c} />;
      })}
    </group>
  );
};

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.6, 4.6], mira: [0, 0.95, 0], fov: 44 }],
      [4.0, { pos: [0, 1.5, 4.1], mira: [0, 0.95, 0], fov: 44 }],
      [DUR.q5 + 0.1, { pos: [0, 1.5, 3.95], mira: [0, 0.95, 0], fov: 44 }],
    ],
    s,
  );
  const digitos = "123456".split("");
  const tDig = [4.02, 4.5, 5.0, 5.5, 6.1, 6.55];
  return (
    <>
      <Lienzo cam={cam} fondo="#3b0764" ambiente={0.3} luz={{ pos: [1.5, 5, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#5f3dc4" roughness={0.7} />
        </mesh>
        <mesh receiveShadow position={[0, 2, -1.5]}>
          <planeGeometry args={[12, 4]} />
          <meshStandardMaterial color="#3b0764" />
        </mesh>
        <Podio s={s} />
        <Confeti s={s} />
      </Lienzo>
      <Velo alto={460} />
      <Centro top={140}>
        <Etiqueta fondo="#ffd43b" size={62}>
          🏆 las más usadas del mundo
        </Etiqueta>
        <div style={{ fontFamily: MONO, fontSize: 32, color: C.dim, marginTop: 10 }}>NordPass · 2025</div>
      </Centro>
      <Velo alto={460} abajo />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1580, display: "flex", justifyContent: "center", gap: 14 }}>
        {digitos.map((d, i) =>
          s >= tDig[i] ? (
            <Pop key={i} en={tDig[i]}>
              <Grande size={130} color={i === digitos.length - 1 && s > 7.4 ? "#ff6b6b" : C.ink}>
                {d}
              </Grande>
            </Pop>
          ) : null,
        )}
      </div>
      <Centro top={1770}>
        <Pop en={7.4}>
          <Etiqueta fondo="#ff8787" size={56}>
            ⚡ cae al instante
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="ding.wav" at={Math.round(2.8 * 30)} volume={0.3} />
      {tDig.map((t, i) => (
        <Sfx key={i} src="pop.wav" at={Math.round(t * 30)} volume={0.22} />
      ))}
      <Sfx src="boom.wav" at={Math.round(7.6 * 30)} volume={0.35} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, { pos: [0.35, 1.35, 2.35], mira: [0.15, 0.25, 0.8], fov: 44 }], [DUR.q6 + 0.05, CAM_INICIO]], s);
  return (
    <>
      <Porche cam={cam} s={s} />
      <Velo alto={520} />
      <Centro top={160}>
        <Etiqueta fondo="#ffffff" size={60}>
          ¿la tuya se parece?
        </Etiqueta>
        <div style={{ height: 16 }} />
        <Pop en={1.5}>
          <Etiqueta fondo="#69db7c" size={70}>
            🔁 cámbiala
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(1.5 * 30)} volume={0.35} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho tapete 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía calle 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía lista 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto diccionario 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo podio NordPass 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "5 Cierre cámbiala 3D", voz: "q6", Comp: Final, aire: 2 },
];

export const TOTAL_CIBER7 = linea(S, ESCENAS).total;

export const TapeteCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />;

