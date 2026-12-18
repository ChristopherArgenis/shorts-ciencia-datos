import React, { useMemo } from "react";
import * as THREE from "three";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro, ZONA, ZONA_ANCHO } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { Humanoide, conPose, D, geoPieza, type Aspecto, type DatosPieza } from "../../kit/three/Humanoide";
import { DE_PIE } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { usePasto } from "../../kit/three/Ciudad";
import { Caja, useTex } from "../../kit/three/Utileria";
import { useFoto } from "../../kit/three/Foto";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { Compu } from "../ciber/Gusano";
import googleJson from "../../kit/three/piezas/google.json";
import duraciones from "../../voz-duraciones.json";

// Fundadores #1: "Google estuvo en venta por menos de un millón de dólares, y nadie lo quiso."
// Datos: en 1999 Page y Brin ofrecieron Google a Excite por 1 millón y luego por 750,000; George Bell dijo que no
// (Vinod Khosla en Fortune/TechCrunch, 2010; Bell en CNBC, 2015). PageRank: cada enlace cuenta como un voto.
// Alphabet vale más de un millón de millones de dólares (desde 2020).
// Fotos: recreaciones con IA entregadas por el dueño del canal (public/fotos/google/CREDITOS.md), rotuladas en pantalla.
// Personas reales sin rostro: el comprador es un maniquí. Sin logotipos: las marcas van como texto.
// Voz: ElevenLabs (Emiliano, es-MX), una toma a 1.06× cortada en 7 frases (scripts/voz-elevenlabs.json).

const S = "fund1" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const GG = googleJson as Record<string, DatosPieza>;
const ROJO = "#e03131";

/* ---------------- 2D: foto impresa (polaroid) ---------------- */

export const Polaroid: React.FC<{
  src: string;
  pie: string;
  ancho: number;
  x: number;
  y: number;
  giro?: number;
  escala?: number;
  opacidad?: number;
}> = ({ src, pie, ancho, x, y, giro = 0, escala = 1, opacidad = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - ancho / 2,
      top: y,
      width: ancho,
      background: "#fffdf5",
      padding: "18px 18px 14px",
      border: "5px solid #14110f",
      boxShadow: "12px 12px 0 #14110f",
      rotate: `${giro}deg`,
      scale: String(escala),
      opacity: opacidad,
      transformOrigin: "50% 40%",
    }}
  >
    <Img src={staticFile(src)} style={{ width: "100%", display: "block", border: "3px solid #14110f" }} />
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#14110f", marginTop: 10, textAlign: "center" }}>
      {pie}
    </div>
    <div style={{ fontFamily: MONO, fontSize: 20, color: "#868e96", textAlign: "center", marginTop: 2 }}>
      recreación con IA
    </div>
  </div>
);

export const Fuente: React.FC<{ texto: string; top: number }> = ({ texto, top }) => (
  <div style={{ position: "absolute", left: ZONA.izq, width: ZONA_ANCHO, top, textAlign: "center" }}>
    <span
      style={{
        fontFamily: MONO,
        fontSize: 26,
        color: "#ffffff",
        background: "#0b1630dd",
        borderRadius: 12,
        padding: "4px 14px",
      }}
    >
      {texto}
    </span>
  </div>
);

/* ---------------- el garaje con el letrero "SE VENDE" ---------------- */

const usePrecioTex = () =>
  useTex(400, 220, (g) => {
    g.fillStyle = "#fff3bf";
    g.fillRect(0, 0, 400, 220);
    g.strokeStyle = "#14110f";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 390, 210);
    g.fillStyle = ROJO;
    g.font = "900 92px sans-serif";
    g.textAlign = "center";
    g.fillText("$750,000", 200, 140);
  });

/** Letrero de Sculta clavado en el pasto, con su etiqueta de precio que cuelga y se mece. */
const Letrero: React.FC<{ t: number }> = ({ t }) => {
  const precio = usePrecioTex();
  const meneo = 0.16 * Math.sin(t * 2.4) * (0.6 + 0.4 * Math.cos(t * 0.7));
  return (
    <group>
      <mesh castShadow receiveShadow geometry={geoPieza(GG.postes)}>
        <meshStandardMaterial color="#5c3d1e" roughness={0.8} />
      </mesh>
      <mesh castShadow receiveShadow geometry={geoPieza(GG.tabla)}>
        <meshStandardMaterial color="#fff3bf" roughness={0.7} />
      </mesh>
      <mesh castShadow geometry={geoPieza(GG.texto)}>
        <meshStandardMaterial color={ROJO} roughness={0.5} />
      </mesh>
      {/* etiqueta colgada del borde inferior de la tabla */}
      <group position={[0.25, 0.8, 0.03]} rotation={[0, 0, meneo]}>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x * 0.5, -0.08, 0]} rotation={[0, 0, x * 0.6]}>
            <cylinderGeometry args={[0.006, 0.006, 0.16, 6]} />
            <meshStandardMaterial color="#343a40" />
          </mesh>
        ))}
        <mesh castShadow position={[0, -0.28, 0]}>
          <boxGeometry args={[0.46, 0.25, 0.012]} />
          <meshStandardMaterial map={precio} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
};

const CAM_INICIO: Camara = { pos: [0.15, 1.2, 5.0], mira: [0.2, 0.5, 0], fov: 46 };

/** El garaje (recreación con IA) como telón de fondo y el letrero al frente. `t` = tiempo continuo del set. */
export const Garaje: React.FC<{ cam: Camara; t: number }> = ({ cam, t }) => {
  const foto = useFoto("fotos/google/garaje_fuera.jpg");
  const pasto = usePasto();
  return (
    <Lienzo cam={cam} fondo="#6b8fb5" ambiente={0.3} luz={{ pos: [3, 6, 5], intensidad: 4 }} contorno={0.004}>
      {foto ? (
        <mesh position={[0.3, 2.3, -3.2]}>
          <planeGeometry args={[8.6, 8.4]} />
          <meshBasicMaterial map={foto} toneMapped={false} userData={{ outlineParameters: { visible: false } }} />
        </mesh>
      ) : null}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]}>
        <planeGeometry args={[14, 7.6]} />
        <meshStandardMaterial map={pasto} color="#2f9e44" roughness={0.9} />
      </mesh>
      <group position={[0, 0, 0.7]}>
        <Letrero t={t} />
      </group>
    </Lienzo>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={104} color="#ffd43b">
      {"< $1,000,000"}
    </Grande>
    <Sub size={52} color={C.ink}>
      Google estuvo en venta
    </Sub>
  </CentroSeguro>
);

const PieGaraje: React.FC = () => (
  <Fuente texto="El garaje de Menlo Park, 1998 · recreación con IA" top={496} />
);

/* ---------------- 1 · Gancho ---------------- */

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, { pos: [0.15, 1.15, 4.5], mira: [0.2, 0.52, 0], fov: 46 }]], s);
  return (
    <>
      <Garaje cam={cam} t={s} />
      <Velo alto={560} />
      <TituloGancho />
      <PieGaraje />
      <Velo alto={330} abajo />
      <CentroSeguro top={1140}>
        <Pop en={3.75}>
          <Etiqueta fondo="#ff8787" size={58}>
            😶 y nadie lo quiso
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(3.75 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía (1/2): el mapa del tesoro arrugado ---------------- */

const useMapaTex = () =>
  useTex(512, 512, (g) => {
    g.fillStyle = "#e3b867";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#d29b45";
    for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 512, (i * 53) % 512, 30, 18);
    // isla
    g.fillStyle = "#74b816";
    g.beginPath();
    g.moveTo(90, 300);
    g.bezierCurveTo(120, 140, 300, 90, 400, 170);
    g.bezierCurveTo(470, 240, 420, 420, 280, 430);
    g.bezierCurveTo(160, 440, 70, 400, 90, 300);
    g.fill();
    g.strokeStyle = "#5c3d1e";
    g.lineWidth = 6;
    g.stroke();
    // camino punteado y la X
    g.setLineDash([16, 14]);
    g.strokeStyle = "#c92a2a";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(130, 340);
    g.bezierCurveTo(200, 260, 260, 360, 330, 230);
    g.stroke();
    g.setLineDash([]);
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(310, 205);
    g.lineTo(360, 255);
    g.moveTo(360, 205);
    g.lineTo(310, 255);
    g.stroke();
    g.strokeStyle = "#5c3d1e";
    g.lineWidth = 12;
    g.strokeRect(14, 14, 484, 484);
  });

const N_MAPA = 40;
const T_ARRUGA = 1.95;

const Mapa: React.FC<{ k: number; tex: THREE.Texture }> = ({ k, tex }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(2.2, 2.2, N_MAPA, N_MAPA), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as ArrayLike<number>), [geo]);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    const z =
      k * 0.22 * (Math.sin(x * 7.1 + 1.3) * Math.cos(y * 6.3) + 0.6 * Math.sin(x * 13 + y * 9.7) + 0.4 * Math.cos(y * 17 - x * 5));
    const enc = 1 - 0.5 * k * (0.6 + 0.4 * Math.sin(x * 3 + y * 2));
    pos.setXYZ(i, x * enc, y * enc, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const gris = new THREE.Color("#ffffff").lerp(new THREE.Color("#8a8178"), k);
  return (
    <mesh castShadow receiveShadow geometry={geo} rotation={[-Math.PI / 2, 0, 0.2 * k]} position={[0, 0.02 + k * 0.12, 0]}>
      <meshStandardMaterial map={tex} color={gris} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  const tex = useMapaTex();
  const k = suave((s - T_ARRUGA) / 0.7);
  const cam = camaraEn(
    [
      [0, { pos: [0.25, 3.3, 2.2], mira: [0.2, 0, -0.25], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [0.25, 2.8, 1.8], mira: [0.2, 0, -0.2], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#5c3d1e" ambiente={0.3} luz={{ pos: [2, 5, 3], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#8f5a2b" roughness={0.8} />
        </mesh>
        <Mapa k={k} tex={tex} />
      </Lienzo>
      <Velo alto={540} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffd43b" size={58}>
          🗺️ un mapa del tesoro…
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <CentroSeguro top={1140}>
        <Pop en={T_ARRUGA}>
          <Etiqueta fondo="#ffffff" size={56}>
            …vendido como papel viejo
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={Math.round(T_ARRUGA * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Analogía (2/2): "un buscador más" ---------------- */

const useBuscadorTex = () =>
  useTex(300, 230, (g) => {
    g.fillStyle = "#f8f9fa";
    g.fillRect(0, 0, 300, 230);
    g.fillStyle = "#1c7ed6";
    g.font = "bold 46px sans-serif";
    g.textAlign = "center";
    g.fillText("Google", 150, 92);
    g.strokeStyle = "#495057";
    g.lineWidth = 5;
    g.strokeRect(36, 122, 228, 40);
  });

const COMPRADOR: Aspecto = {
  piel: "#c8957a",
  torso: "#1c3d7a",
  brazos: "#1c3d7a",
  cuello: "#ffffff",
  pantalon: "#212529",
  zapatos: "#111",
  cabello: "#495057",
  peinado: "corto",
  lentes: true,
};

/** Encoge los hombros: brazos abiertos, antebrazos al frente y cabeza ladeada. */
const encoge = (k: number) =>
  conPose(DE_PIE, {
    cabeza: D(6, 30, 12 * k),
    columna: D(-3 * k),
    hombroI: D(-10 * k, 55 * k, 7 + 22 * k),
    codoI: (-10 - 90 * k) * (Math.PI / 180),
    munecaI: D(0, 0, 0),
    hombroD: D(-10 * k, -55 * k, -7 - 22 * k),
    codoD: (-10 - 90 * k) * (Math.PI / 180),
    munecaD: D(0, 0, 0),
    agarreI: 0,
    agarreD: 0,
  });

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  const tex = useBuscadorTex();
  const k = suave((s - 0.75) / 0.45);
  const cam = camaraEn(
    [
      [0, { pos: [0.0, 1.45, 5.1], mira: [-0.05, 0.9, 0.2], fov: 46 }],
      [DUR.q3 + 0.1, { pos: [0.0, 1.45, 4.7], mira: [-0.05, 0.9, 0.2], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b7285" ambiente={0.3} luz={{ pos: [3, 6, 4], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#1864ab" roughness={0.8} />
        </mesh>
        <Caja a={[0.9, 0.05, 0.65]} p={[0.42, 0.745, 0.1]} c="#8f5a2b" />
        {[0.02, 0.82].map((x) => (
          <Caja key={x} a={[0.06, 0.72, 0.55]} p={[x, 0.36, 0.1]} c="#5c3d1e" />
        ))}
        <group position={[0.42, 0.77, 0]}>
          <Compu pant="#f8f9fa">
            <mesh position={[0, 0.31, 0.206]}>
              <planeGeometry args={[0.28, 0.215]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </Compu>
        </group>
        <group position={[-0.42, 0, 0.55]} rotation={[0, 0.3, 0]}>
          <Humanoide pose={encoge(k)} aspecto={COMPRADOR} />
        </group>
      </Lienzo>
      <Velo alto={540} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={54}>
          🤷 “un buscador más”
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={Math.round(0.75 * 30)} volume={0.25} />
    </>
  );
};

/* ---------------- 3 · Concepto: PageRank (los enlaces son votos) ---------------- */

const usePaginaTex = (destacada: boolean) =>
  useTex(256, 330, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 330);
    g.fillStyle = destacada ? "#f08c00" : "#1c7ed6";
    g.fillRect(0, 0, 256, 50);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 3 === 1 ? "#1c7ed6" : "#868e96";
      g.fillRect(22, 76 + i * 28, 110 + ((i * 47) % 100), 12);
    }
  });

const PAGINAS: [number, number, number][] = [
  [-1.25, 1.75, -0.4],
  [1.45, 1.8, -0.4],
  [-1.45, 0.75, 0.1],
  [1.6, 0.85, 0.1],
  [-0.55, 2.45, -0.8],
  [0.95, 2.5, -0.8],
];
const URNA_Y = 0.6;
const T_VOTOS = 2.6;
const N_VOTOS = 12;
const DUR_VOTO = 0.5;

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const normal = usePaginaTex(false);
  const top = usePaginaTex(true);
  const votos = Array.from({ length: N_VOTOS }, (_, i) => T_VOTOS + i * 0.19);
  const dentro = votos.filter((t0) => s >= t0 + DUR_VOTO).length;
  const crece = 1 + dentro * 0.045;
  const cam = camaraEn(
    [
      [0, { pos: [0.15, 1.5, 6.6], mira: [0.25, 0.75, 0], fov: 46 }],
      [DUR.q4 + 0.1, { pos: [0.15, 1.5, 6.0], mira: [0.25, 0.75, 0], fov: 46 }],
    ],
    s,
  );
  const fuera = suave((s - 1.25) / 0.4);
  return (
    <>
      <Lienzo cam={cam} fondo="#1b2a6b" ambiente={0.3} luz={{ pos: [2, 6, 5], intensidad: 4 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial color="#2b3f8f" roughness={0.85} />
        </mesh>
        {/* urna con la página ganadora encima */}
        <mesh castShadow receiveShadow geometry={geoPieza(GG.urna)}>
          <meshStandardMaterial color="#4dabf7" roughness={0.4} metalness={0.2} />
        </mesh>
        <group position={[0, URNA_Y + 0.05 + 0.45 * crece, 0]} scale={crece}>
          <Caja a={[0.62, 0.82, 0.03]} c="#ffffff" />
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.62, 0.82]} />
            <meshStandardMaterial map={top} roughness={0.7} />
          </mesh>
        </group>
        {PAGINAS.map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]} rotation={[0, -x * 0.15, 0]}>
            <Caja a={[0.5, 0.66, 0.03]} c="#ffffff" />
            <mesh position={[0, 0, 0.017]}>
              <planeGeometry args={[0.5, 0.66]} />
              <meshStandardMaterial map={normal} roughness={0.7} />
            </mesh>
          </group>
        ))}
        {/* cada enlace viaja como una papeleta hasta la ranura de la urna */}
        {votos.map((t0, i) => {
          const u = (s - t0) / DUR_VOTO;
          if (u < 0 || u > 1) return null;
          const [x, y, z] = PAGINAS[i % PAGINAS.length];
          const a = new THREE.Vector3(x, y - 0.2, z + 0.1);
          const b = new THREE.Vector3(0, URNA_Y + 0.02, 0);
          const p = a.lerp(b, suave(u));
          p.y += Math.sin(u * Math.PI) * 0.35;
          return (
            <group key={i} position={p} rotation={[0.3, u * 4, 0]}>
              <Caja a={[0.2, 0.13, 0.01]} c="#ffd43b" />
            </group>
          );
        })}
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={320} gap={10}>
        <Etiqueta fondo="#94d82d" size={60}>
          🗳️ PageRank
        </Etiqueta>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 52, color: C.ink, opacity: s >= T_VOTOS ? 1 : 0 }}>
          votos: {dentro}
        </div>
        <Pop en={T_VOTOS}>
          <Etiqueta fondo="#ffffff" size={50}>
            🔗 1 enlace = 1 voto
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/google/lego.jpg"
          pie="BackRub: así empezó, en Stanford"
          ancho={560}
          x={ZONA.izq + ZONA_ANCHO / 2 - 760 * fuera}
          y={470}
          giro={-4 - 20 * fuera}
        />
      ) : null}
      <Sfx src="whoosh.wav" at={Math.round(1.25 * 30)} volume={0.3} />
      {votos.map((t0, i) => (i % 3 === 0 ? <Sfx key={i} src="pop.wav" at={Math.round((t0 + DUR_VOTO) * 30)} volume={0.18} /> : null))}
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Excite, 1999 ---------------- */

const useContratoTex = () =>
  useTex(512, 680, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 512, 680);
    g.fillStyle = "#14110f";
    g.textAlign = "center";
    g.font = "900 44px sans-serif";
    g.fillText("CONTRATO DE VENTA", 256, 80);
    g.textAlign = "left";
    g.font = "bold 36px sans-serif";
    g.fillText("Empresa:  Google", 50, 180);
    g.fillText("Comprador:  Excite", 50, 250);
    g.fillStyle = "#c92a2a";
    g.font = "900 44px sans-serif";
    g.fillText("Precio:  $750,000", 50, 330);
    g.fillStyle = "#adb5bd";
    for (let i = 0; i < 4; i++) g.fillRect(50, 390 + i * 34, 380 - i * 40, 10);
    g.fillStyle = "#14110f";
    g.fillRect(50, 610, 170, 4);
    g.fillRect(290, 610, 170, 4);
  });

const useNoTex = () =>
  useTex(300, 300, (g) => {
    g.strokeStyle = ROJO;
    g.lineWidth = 18;
    g.beginPath();
    g.arc(150, 150, 130, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = ROJO;
    g.font = "900 150px sans-serif";
    g.textAlign = "center";
    g.fillText("NO", 150, 205);
  });

const T_FOTO_FUERA = 2.45;
const T_PRECIO = 3.28;
const T_SELLO = 5.55;

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const contrato = useContratoTex();
  const no = useNoTex();
  const baja = s < T_SELLO ? suave((s - (T_SELLO - 0.45)) / 0.45) : 1 - suave((s - T_SELLO - 0.25) / 0.4);
  const marca = s >= T_SELLO;
  const cam = camaraEn(
    [
      [0, { pos: [0.25, 3.0, 2.0], mira: [0.2, 0.6, -0.25], fov: 46 }],
      [DUR.q5 + 0.1, { pos: [0.25, 2.8, 1.8], mira: [0.2, 0.6, -0.2], fov: 46 }],
    ],
    s,
  );
  const fotoFuera = suave((s - T_FOTO_FUERA) / 0.35);
  return (
    <>
      <Lienzo cam={cam} fondo="#2b3f8f" ambiente={0.3} luz={{ pos: [2, 5, 3], intensidad: 4 }} contorno={0.004}>
        <Caja a={[2.4, 0.06, 1.6]} p={[0, 0.72, 0]} c="#8f5a2b" />
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#1c3d7a" roughness={0.85} />
        </mesh>
        <group position={[0.1, 0.752, -0.1]} rotation={[-Math.PI / 2, 0, 0.06]}>
          <mesh receiveShadow>
            <planeGeometry args={[0.72, 0.95]} />
            <meshStandardMaterial map={contrato} roughness={0.8} />
          </mesh>
          {marca ? (
            <mesh position={[0.1, -0.2, 0.002]} rotation={[0, 0, -0.25]} scale={1 + 0.4 * (1 - suave((s - T_SELLO) / 0.15))}>
              <planeGeometry args={[0.27, 0.27]} />
              <meshBasicMaterial map={no} transparent toneMapped={false} userData={{ outlineParameters: { visible: false } }} />
            </mesh>
          ) : null}
        </group>
        <group position={[0.212 + 0.45 * (1 - baja), 0.755 + 0.4 * (1 - baja), 0.094]}>
          <mesh castShadow geometry={geoPieza(GG.sello)}>
            <meshStandardMaterial color="#c92a2a" roughness={0.45} />
          </mesh>
        </group>
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={6}>
        <Grande size={120} color={C.ink}>
          1999
        </Grande>
        {s >= T_PRECIO ? (
          <Pop en={T_PRECIO}>
            <Etiqueta fondo="#ffd43b" size={56}>
              Excite: ¿$750,000?
            </Etiqueta>
          </Pop>
        ) : null}
        {s >= T_SELLO ? (
          <Pop en={T_SELLO}>
            <Etiqueta fondo="#ff8787" size={56}>
              ❌ dijo que no
            </Etiqueta>
          </Pop>
        ) : null}
      </CentroSeguro>
      <Fuente texto="Fortune y TechCrunch, 2010 · CNBC, 2015" top={1200} />
      {fotoFuera < 1 ? (
        <Polaroid
          src="fotos/google/servidores.jpg"
          pie="Los primeros servidores de Google"
          ancho={560}
          x={ZONA.izq + ZONA_ANCHO / 2 + 820 * fotoFuera}
          y={470}
          giro={3 + 18 * fotoFuera}
        />
      ) : null}
      <Sfx src="whoosh.wav" at={Math.round(T_FOTO_FUERA * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(T_PRECIO * 30)} volume={0.3} />
      <Sfx src="boom.wav" at={Math.round(T_SELLO * 30)} volume={0.35} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real (2/2): hoy vale más de un millón de millones ---------------- */

const Hoy = () => {
  const s = useCurrentFrame() / 30;
  const k = suave((s - 0.2) / 1.35);
  const valor = Math.exp(Math.log(750000) + (Math.log(1e12) - Math.log(750000)) * k);
  const redondo = k >= 1 ? 1e12 : Math.round(valor / 1000) * 1000;
  const cam = camaraEn(
    [
      [0, { pos: [0.15, 1.6, 5.4], mira: [0.2, 0.9, 0], fov: 46 }],
      [DUR.q6 + 0.1, { pos: [0.4, 3.6, 9.5], mira: [0.2, 1.4, -1.0], fov: 46 }],
    ],
    s,
  );
  const encoge = interpolate(k, [0, 1], [1, 0.62]);
  return (
    <>
      <Garaje cam={cam} t={s + 10} />
      <div style={{ position: "absolute", inset: 0, background: "#0b163066" }} />
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Grande size={68} color="#69db7c">
          ${redondo.toLocaleString("en-US")}
          {k >= 1 ? "+" : ""}
        </Grande>
        <Sub size={46} color={C.ink}>
          vale hoy Alphabet (Google)
        </Sub>
      </CentroSeguro>
      <Polaroid
        src="fotos/google/garaje_dentro.jpg"
        pie="Empezó en este garaje"
        ancho={520}
        x={ZONA.izq + ZONA_ANCHO / 2}
        y={560}
        giro={-3}
        escala={encoge}
      />
      <Fuente texto="valor de mercado de Alphabet, desde 2020" top={1180} />
      <Sfx src="ding.wav" at={Math.round(1.55 * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 0.2;
  const cam = camaraEn([[0, { pos: [0.15, 1.15, 4.5], mira: [0.2, 0.52, 0], fov: 46 }], [fin, CAM_INICIO]], s);
  const fuera = suave((s - 1.7) / 0.45);
  return (
    <>
      <Garaje cam={cam} t={s - fin} />
      <Velo alto={560} />
      <div style={{ opacity: fuera }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - fuera }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#ffd43b" size={60}>
            💡 si rechazan tu idea…
          </Etiqueta>
        </CentroSeguro>
      </div>
      <PieGaraje />
      <Velo alto={330} abajo />
      <Sfx src="pop.wav" at={0} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho se vende 3D", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía mapa 3D", voz: "q2", Comp: Analogia1, aire: 0 },
  { nombre: "2 Analogía buscador 3D", voz: "q3", Comp: Analogia2, aire: 0 },
  { nombre: "3 Concepto PageRank 3D", voz: "q4", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Excite 3D", voz: "q5", Comp: Ejemplo, aire: 0 },
  { nombre: "4 Ejemplo hoy", voz: "q6", Comp: Hoy, aire: 0 },
  { nombre: "5 Cierre en bucle 3D", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_FUND1 = linea(S, ESCENAS).total;

export const GoogleCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />;
