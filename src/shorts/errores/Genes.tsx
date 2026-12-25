import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, solEn, colorSol, type CamaraCine, type Lente } from "../../kit/three/Cine";
import { azar } from "../../kit/three/Espacio";
import { useFuentesListas, useTexLetras } from "../../kit/three/Utileria";
import {
  ADN,
  clipsADN,
  clipPasaPagina,
  geoPagina,
  pistaGiro,
  pistaPos,
  pistaEscala,
  useMezclador,
} from "../../kit/three/Animacion";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #7 · "Excel le cambió el nombre a 27 genes humanos".
// Datos: Ziemann, Eren y El-Osta, "Gene name errors are widespread in the scientific literature", Genome Biology 17:177
// (2016): de 3,597 artículos con listas de genes en Excel (18 revistas, 2005–2015), cerca de 1 de cada 5 tenía genes
// convertidos en fechas o números (SEPT2 → 2-sep, MARCH1 → 1-mar). En 2020 el HGNC (Bruford et al., Nature Genetics)
// cambió los símbolos: SEPT# → SEPTIN#, MARCH# → MARCHF#, MARC# → MTARC#, DEC1 → DELEC1 (unos 27 genes).
// Animación: skill «threejs-animation» (CloudAI-X/threejs-skills, MIT): todo se mueve con AnimationClip + KeyframeTracks
// y un AnimationMixer puesto en el instante exacto de cada cuadro (src/kit/three/Animacion.tsx): la hélice de ADN tiene
// esqueleto (SkinnedMesh, 14 huesos) y mezcla dos clips; las hojas del calendario pasan con morph targets; las fichas
// de la hoja de cálculo, el celular y los artículos llevan pistas de giro, posición y escala.
// Look: LienzoCine de la skill «Three.js Cinematic» (lente, bokeh, bloom, grano). Sin contorno de tinta.
// Mundo en escala real de mesa (metros): modelo de ADN de 62 cm, celular de 15.5 cm, fichas de 11 cm.
// Voz: VoxCPM2 local (voz "C", semilla 7), una toma cortada en 6 frases (scripts/voz-elevenlabs.json → err7).
// Zona segura: x 48–888 · y 288–1248.

const S = "err7" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const AZUL = "#1971c2";
const ORO = "#f59f00";
const VERDE = "#2f9e44";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/** Zonas de la mesa del laboratorio (x en metros). */
const X = { adn: 0, tel: 1.2, hoja: 2.4, cal: 3.6, pap: 4.8 };
const P_ADN = 12;

const LENTE: Lente = { dof: { k: 60, max: 11, bordes: 6 }, exposicion: 1.55, bloom: 0.22, umbral: 1.05, grano: 0.045 };

const CAM_G0: CamaraCine = { pos: [0, 0.37, 0.98], mira: [0, 0.34, 0], fov: 40 };
const CAM_G1: CamaraCine = { pos: [0.02, 0.37, 0.9], mira: [0, 0.34, 0], fov: 40 };

/* ================= Textos en canvas ================= */

const texto = (
  g: CanvasRenderingContext2D,
  t: string,
  x: number,
  y: number,
  size: number,
  color: string,
  peso = 800,
  fuente = "Poppins",
) => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/** Plano con textura que brilla un poco (papel, fichas): no queda negro en la sombra. */
const Cara: React.FC<{ tex: THREE.Texture; a: [number, number]; p?: [number, number, number]; r?: [number, number, number]; luz?: number }> = ({
  tex,
  a,
  p = [0, 0, 0],
  r = [0, 0, 0],
  luz = 0.18,
}) => (
  <mesh position={p} rotation={r} receiveShadow>
    <planeGeometry args={a} />
    <meshStandardMaterial map={tex} roughness={0.7} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={luz} />
  </mesh>
);

/* ================= El laboratorio ================= */

const Fondo: React.FC = () => {
  const luces = useMemo(() => {
    const r = azar(7);
    const out: { p: [number, number, number]; c: string; s: number }[] = [];
    const tonos = ["#ffd43b", "#4dabf7", "#ff6b6b", "#69db7c", "#ffa94d"];
    for (let i = 0; i < 70; i++)
      out.push({
        p: [-1.2 + r() * 7.4, 0.12 + r() * 1.1, -0.86 + r() * 0.05],
        c: tonos[Math.floor(r() * tonos.length)],
        s: 0.004 + r() * 0.006,
      });
    return out;
  }, []);
  const frascos = useMemo(() => {
    const r = azar(21);
    const out: { p: [number, number, number]; h: number; rad: number; c: string }[] = [];
    const tonos = ["#0ca678", "#f76707", "#1c7ed6", "#e64980", "#fab005"];
    for (const y of [0.42, 0.86])
      for (let x = -1.1; x < 6.2; x += 0.09 + r() * 0.12)
        out.push({ p: [x, y, -0.78], h: 0.06 + r() * 0.09, rad: 0.018 + r() * 0.02, c: tonos[Math.floor(r() * 5)] });
    return out;
  }, []);
  return (
    <>
      {/* mesa de laboratorio verde petróleo y pared azul profundo */}
      <mesh receiveShadow position={[2.4, -0.02, 0]}>
        <boxGeometry args={[8, 0.04, 1.8]} />
        <meshStandardMaterial color="#0b5d6b" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh receiveShadow position={[2.4, 0.9, -0.9]}>
        <planeGeometry args={[9, 2]} />
        <meshStandardMaterial color="#172a55" roughness={0.9} />
      </mesh>
      {[0.4, 0.84].map((y) => (
        <mesh key={y} castShadow receiveShadow position={[2.4, y - 0.012, -0.8]}>
          <boxGeometry args={[8, 0.024, 0.2]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.6} />
        </mesh>
      ))}
      {frascos.map((f, i) => (
        <group key={i} position={f.p}>
          <mesh castShadow position={[0, f.h / 2, 0]}>
            <cylinderGeometry args={[f.rad, f.rad, f.h, 16]} />
            <meshStandardMaterial color="#d0ebff" transparent opacity={0.35} roughness={0.1} />
          </mesh>
          <mesh position={[0, f.h * 0.3, 0]}>
            <cylinderGeometry args={[f.rad * 0.92, f.rad * 0.92, f.h * 0.6, 16]} />
            <meshStandardMaterial color={f.c} emissive={f.c} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {luces.map((l, i) => (
        <mesh key={i} position={l.p}>
          <sphereGeometry args={[l.s, 10, 8]} />
          <meshBasicMaterial color={l.c} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};

/* ---------- 1 · Modelo de ADN con esqueleto y etiquetas que se voltean ---------- */

/** Ficha que gira sobre su eje horizontal y muestra el otro lado (clip "voltea": giro + leve salto). */
const useVoltea = (dur = 0.5, eje: "x" | "y" = "x") =>
  useMemo(() => {
    const E = eje === "x" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const T = [0, dur / 2, dur];
    return [
      new THREE.AnimationClip("voltea", dur, [
        pistaGiro("", E, T, [0, 90, 180]),
        pistaPos("", T, eje === "x" ? [[0, 0, 0], [0, 0.03, 0.01], [0, 0, 0]] : [[0, 0, 0], [0, 0, 0.012], [0, 0, 0]]),
      ]),
    ];
  }, [dur, eje]);

const texGen = (g: CanvasRenderingContext2D, w: number, h: number, nombre: string, fondo: string, tinta: string, borde: string) => {
  g.fillStyle = fondo;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = borde;
  g.lineWidth = 12;
  g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = borde;
  g.beginPath();
  g.arc(46, h / 2, 16, 0, Math.PI * 2);
  g.fill();
  texto(g, nombre, w / 2 + 22, h / 2 + 4, h * 0.5, tinta, 700, MONO);
};

const EtiquetaGen: React.FC<{ p: [number, number, number]; a: string; b: string; en: number; s: number }> = ({ p, a, b, en, s }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useVoltea(0.5, "y");
  useMezclador(ref, clips, s - en);
  const frente = useTexLetras(600, 200, (g) => texGen(g, 600, 200, a, "#fff8e6", "#212529", AZUL));
  const atras = useTexLetras(600, 200, (g) => texGen(g, 600, 200, b, "#ebfbee", "#0b3d1c", VERDE));
  const W = 0.104;
  const H = 0.035;
  return (
    <group position={p}>
      {/* hilo que la cuelga del eje de la hélice */}
      <mesh position={[-p[0] / 2 - W / 4, 0, -p[2] / 2]} rotation={[0, Math.atan2(p[2], p[0] + W / 2), Math.PI / 2]}>
        <cylinderGeometry args={[0.0007, 0.0007, Math.hypot(p[0] + W / 2, p[2]), 6]} />
        <meshStandardMaterial color="#f1f3f5" roughness={0.6} />
      </mesh>
      <group ref={ref}>
        <mesh castShadow>
          <boxGeometry args={[W, H, 0.002]} />
          <meshStandardMaterial color="#f8f9fa" roughness={0.6} />
        </mesh>
        <Cara tex={frente} a={[W, H]} p={[0, 0, 0.0011]} luz={0.25} />
        <Cara tex={atras} a={[W, H]} p={[0, 0, -0.0011]} r={[0, Math.PI, 0]} luz={0.25} />
      </group>
    </group>
  );
};

const Helice: React.FC<{ t: number; ola: number }> = ({ t, ola }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => clipsADN(P_ADN), []);
  const tt = ((t % P_ADN) + P_ADN) % P_ADN;
  useMezclador(ref, clips, tt, [1, ola]);
  return (
    <group position={[X.adn, 0, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.1, 0.11, 0.024, 40]} />
        <meshStandardMaterial color="#212529" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.02, 12]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.9} roughness={0.25} />
      </mesh>
      <group position={[0, 0.04, 0]}>
        <ADN ref={ref} alto={0.62} radio={0.085} vueltas={3} brillo={0.35} />
      </group>
    </group>
  );
};

/** Escena 1: el modelo de ADN; `nuevos` = segundo en que SEPT2/MARCH1 pasan a SEPTIN2/MARCHF1 (Infinity: nunca). */
const ZonaADN: React.FC<{ t: number; ola: number; s: number; nuevos: number }> = ({ t, ola, s, nuevos }) => (
  <>
    <Helice t={t} ola={ola} />
    <EtiquetaGen p={[-0.05, 0.43, 0.1]} a="SEPT2" b="SEPTIN2" en={nuevos} s={s} />
    <EtiquetaGen p={[0.035, 0.295, 0.1]} a="MARCH1" b="MARCHF1" en={nuevos + 0.35} s={s} />
  </>
);

/* ---------- 2 · Celular con autocorrector ---------- */

const pantalla = (g: CanvasRenderingContext2D, escrito: string, corregido: boolean) => {
  const W = 540;
  const H = 1120;
  const fondo = g.createLinearGradient(0, 0, 0, H);
  fondo.addColorStop(0, "#1b2b5e");
  fondo.addColorStop(1, "#0d1733");
  g.fillStyle = fondo;
  g.fillRect(0, 0, W, H);
  texto(g, "9:41", 70, 40, 26, "#ffffff", 700);
  texto(g, "Mensajes", W / 2, 120, 40, "#ffffff", 800);
  // burbuja recibida
  g.fillStyle = "#364fc7";
  g.beginPath();
  g.roundRect(34, 190, 360, 96, 30);
  g.fill();
  texto(g, "¿cómo se llama?", 214, 238, 32, "#ffffff", 600);
  // campo de texto
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(28, 560, W - 56, 110, 40);
  g.fill();
  g.font = `800 50px "Poppins"`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillStyle = corregido ? "#1864ab" : "#212529";
  g.fillText(escrito, 62, 617);
  const ancho = g.measureText(escrito).width;
  if (corregido) {
    g.fillStyle = "rgba(77,171,247,0.35)";
    g.fillRect(56, 584, ancho + 12, 66);
  } else {
    g.fillStyle = "#1c7ed6";
    g.fillRect(66 + ancho, 588, 5, 58);
  }
  // barra de sugerencias y teclado
  g.fillStyle = "#2b3a67";
  g.fillRect(0, 700, W, 80);
  const sugerencia = corregido ? "Xóchitl" : escrito.length >= 3 ? "Xochimilco" : "";
  texto(g, sugerencia, W / 2, 740, 34, corregido ? "#ced4da" : "#ffd43b", 700);
  g.fillStyle = "#101935";
  g.fillRect(0, 780, W, H - 780);
  const filas = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];
  filas.forEach((f, j) => {
    const n = f.length;
    const ancho = 46;
    const x0 = (W - n * (ancho + 6)) / 2;
    for (let i = 0; i < n; i++) {
      g.fillStyle = "#3b4a7a";
      g.beginPath();
      g.roundRect(x0 + i * (ancho + 6), 806 + j * 84, ancho, 70, 10);
      g.fill();
      texto(g, f[i], x0 + i * (ancho + 6) + ancho / 2, 842 + j * 84, 28, "#ffffff", 600);
    }
  });
};

const Telefono: React.FC<{ s: number }> = ({ s }) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => {
    const T = [0, 0.45, 0.9];
    return [
      new THREE.AnimationClip("levanta", 0.9, [
        pistaGiro("", new THREE.Vector3(1, 0, 0), T, [-90, -40, -13]),
        pistaPos("", T, [[0, 0.004, 0.07], [0, 0.03, 0.03], [0, 0.012, 0]]),
      ]),
    ];
  }, []);
  useMezclador(ref, clips, s);
  // escribe "Xóchitl" letra por letra; el autocorrector lo cambia
  const palabra = "Xóchitl";
  const letras = Math.round(clamp01((s - 2.45) / 0.9) * palabra.length);
  const corrige = s >= 4.15;
  const listo = useFuentesListas();
  const pantallas = useMemo(
    () =>
      Array.from({ length: palabra.length + 2 }, (_, k) => {
        const c = document.createElement("canvas");
        c.width = 540;
        c.height = 1120;
        const fin = k === palabra.length + 1;
        if (listo) pantalla(c.getContext("2d")!, fin ? "Xochimilco" : palabra.slice(0, k), fin);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      }),
    [listo],
  );
  const tex = pantallas[corrige ? palabra.length + 1 : letras];
  const cuerpo = useMemo(() => {
    const w = 0.076;
    const h = 0.156;
    const r = 0.011;
    const f = new THREE.Shape();
    f.moveTo(-w / 2 + r, -h / 2);
    f.lineTo(w / 2 - r, -h / 2);
    f.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    f.lineTo(w / 2, h / 2 - r);
    f.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    f.lineTo(-w / 2 + r, h / 2);
    f.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    f.lineTo(-w / 2, -h / 2 + r);
    f.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 3 });
    g.translate(0, h / 2, -0.003);
    return g;
  }, []);
  return (
    <group position={[X.tel, 0, 0.02]}>
      {/* base de madera con ranura donde se apoya el celular */}
      <mesh castShadow receiveShadow position={[0, 0.006, -0.01]}>
        <boxGeometry args={[0.1, 0.012, 0.075]} />
        <meshStandardMaterial color="#a0522d" roughness={0.55} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.03, -0.042]} rotation={[-0.23, 0, 0]}>
        <boxGeometry args={[0.1, 0.05, 0.012]} />
        <meshStandardMaterial color="#a0522d" roughness={0.55} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.016, 0.022]}>
        <boxGeometry args={[0.1, 0.01, 0.006]} />
        <meshStandardMaterial color="#8b4513" roughness={0.55} />
      </mesh>
      <group ref={ref}>
        <mesh castShadow geometry={cuerpo}>
          <meshStandardMaterial color="#e8590c" roughness={0.4} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.078, 0.0047]}>
          <planeGeometry args={[0.07, 0.145]} />
          <meshStandardMaterial color="#000000" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={1.15} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

/* ---------- 3 · Hoja de cálculo hecha de fichas ---------- */

const FILAS: { gen: string; fecha?: string; valor: string; en?: number }[] = [
  { gen: "SEPT2", fecha: "2-sep", valor: "0.82", en: 2.55 },
  { gen: "TP53", valor: "1.37" },
  { gen: "MARCH1", fecha: "1-mar", valor: "2.05", en: 3.35 },
  { gen: "DEC1", fecha: "1-dic", valor: "0.44", en: 4.35 },
  { gen: "MYC", valor: "1.91" },
];
const FICHA: [number, number] = [0.108, 0.044];

const texFicha = (g: CanvasRenderingContext2D, t: string, fondo: string, tinta: string, fuente = MONO) => {
  g.fillStyle = fondo;
  g.fillRect(0, 0, 540, 220);
  g.strokeStyle = "rgba(0,0,0,0.25)";
  g.lineWidth = 8;
  g.strokeRect(4, 4, 532, 212);
  texto(g, t, 270, 116, 118, tinta, fuente === MONO ? 700 : 900, fuente);
};

const Ficha: React.FC<{ p: [number, number, number]; a: string; b?: string; en?: number; s: number; fondo?: string; tinta?: string; fuente?: string }> = ({
  p,
  a,
  b,
  en = Infinity,
  s,
  fondo = "#fff9e8",
  tinta = "#212529",
  fuente = MONO,
}) => {
  const ref = useRef<THREE.Group>(null);
  const clips = useVoltea(0.5, "x");
  useMezclador(ref, clips, s - en);
  const frente = useTexLetras(540, 220, (g) => texFicha(g, a, fondo, tinta, fuente));
  const atras = useTexLetras(540, 220, (g) => texFicha(g, b ?? "", "#ffe3e3", ROJO));
  const [w, d] = FICHA;
  return (
    <group position={p}>
      <group ref={ref} position={[0, 0.006, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, 0.008, d]} />
          <meshStandardMaterial color="#e9ecef" roughness={0.5} />
        </mesh>
        <Cara tex={frente} a={[w * 0.97, d * 0.94]} p={[0, 0.0042, 0]} r={[-Math.PI / 2, 0, 0]} luz={0.22} />
        <Cara tex={atras} a={[w * 0.97, d * 0.94]} p={[0, -0.0042, 0]} r={[Math.PI / 2, 0, 0]} luz={0.22} />
      </group>
    </group>
  );
};

const Hoja: React.FC<{ s: number }> = ({ s }) => {
  const x0 = X.hoja;
  const zf = (i: number) => -0.12 + i * 0.056;
  return (
    <group>
      <mesh castShadow receiveShadow position={[x0, 0.004, 0.0]}>
        <boxGeometry args={[0.27, 0.008, 0.37]} />
        <meshStandardMaterial color="#1d6f42" roughness={0.6} />
      </mesh>
      <Ficha p={[x0 - 0.06, 0.004, zf(-1)]} a="gen" s={s} fondo={AZUL} tinta="#ffffff" fuente="Poppins" />
      <Ficha p={[x0 + 0.06, 0.004, zf(-1)]} a="nivel" s={s} fondo={AZUL} tinta="#ffffff" fuente="Poppins" />
      {FILAS.map((f, i) => (
        <React.Fragment key={f.gen}>
          <Ficha p={[x0 - 0.06, 0.004, zf(i)]} a={f.gen} b={f.fecha} en={f.en} s={s} />
          <Ficha p={[x0 + 0.06, 0.004, zf(i)]} a={f.valor} s={s} />
        </React.Fragment>
      ))}
    </group>
  );
};

/* ---------- 4 · Calendario de escritorio con morph targets ---------- */

const ALFA = 17;
const PAG: [number, number] = [0.13, 0.15];

const texPagina = (g: CanvasRenderingContext2D, tipo: "gen" | "fecha", grande: string, chico: string) => {
  const W = 420;
  const H = 485;
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, W, H);
  if (tipo === "gen") {
    g.fillStyle = AZUL;
    g.fillRect(0, 0, W, 110);
    texto(g, "GEN HUMANO", W / 2, 64, 40, "#ffffff", 800);
    texto(g, grande, W / 2, 270, grande.length > 5 ? 88 : 100, "#212529", 700, MONO);
    texto(g, chico, W / 2, 400, 34, "#495057", 600);
  } else {
    g.fillStyle = ROJO;
    g.fillRect(0, 0, W, 110);
    texto(g, chico, W / 2, 64, 48, "#ffffff", 900);
    texto(g, grande, W / 2, 300, 230, "#212529", 900);
  }
};

const Pagina: React.FC<{ i: number; dibuja: (g: CanvasRenderingContext2D) => void; en: number; s: number }> = ({ i, dibuja, en, s }) => {
  const tex = useTexLetras(420, 485, dibuja);
  const malla = useMemo(() => {
    const g = geoPagina(PAG[0], PAG[1], ALFA, 0.0012 * (4 - i));
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.75,
      side: THREE.DoubleSide,
      emissive: new THREE.Color("#ffffff"),
      emissiveMap: tex,
      emissiveIntensity: 0.15,
    });
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.93, 0.9, 0.84);")
        .replace(
          "#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\n if (!gl_FrontFacing) totalEmissiveRadiance = vec3(0.1);",
        );
    };
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }, [i, tex]);
  const ref = useMemo(() => ({ current: malla as THREE.Object3D }), [malla]);
  const clips = useMemo(() => [clipPasaPagina(0.65)], []);
  useMezclador(ref, clips, s - en);
  return <primitive object={malla} />;
};

const Calendario: React.FC<{ s: number }> = ({ s }) => {
  const a = THREE.MathUtils.degToRad(ALFA);
  const alto = PAG[1] * Math.cos(a) + 0.008;
  const L = alto / Math.cos(a);
  const paginas: { dibuja: (g: CanvasRenderingContext2D) => void; en: number }[] = [
    { dibuja: (g) => texPagina(g, "gen", "SEPT2", "septina 2"), en: 1.0 },
    { dibuja: (g) => texPagina(g, "fecha", "2", "SEPTIEMBRE"), en: 2.7 },
    { dibuja: (g) => texPagina(g, "gen", "MARCH1", "ubiquitina ligasa"), en: 3.75 },
    { dibuja: (g) => texPagina(g, "fecha", "1", "MARZO"), en: Infinity },
  ];
  return (
    <group position={[X.cal, 0, 0]}>
      {/* caballete de cartón: dos tapas inclinadas y la espiral arriba */}
      {[1, -1].map((lado) => (
        <mesh
          key={lado}
          castShadow
          receiveShadow
          position={[0, alto / 2, lado * (alto / 2) * Math.tan(a) - lado * 0.004 * Math.cos(a)]}
          rotation={[lado * -a, 0, 0]}
        >
          <boxGeometry args={[PAG[0] + 0.012, L, 0.004]} />
          <meshStandardMaterial color="#343a40" roughness={0.7} />
        </mesh>
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <mesh key={k} castShadow position={[-0.056 + k * 0.014, alto + 0.002, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.0055, 0.0009, 8, 20]} />
          <meshStandardMaterial color="#ced4da" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      <group position={[0, alto, 0.003]}>
        {paginas.map((p, i) => (
          <Pagina key={i} i={i} dibuja={p.dibuja} en={p.en} s={s} />
        ))}
      </group>
    </group>
  );
};

/* ---------- 5 · Cinco artículos, uno con el error ---------- */

const texArticulo = (g: CanvasRenderingContext2D, n: number, malo: boolean) => {
  const W = 500;
  const H = 340;
  g.fillStyle = "#fdfdfb";
  g.fillRect(0, 0, W, H);
  g.fillStyle = ["#1864ab", "#2b8a3e", "#862e9c", "#e67700", "#0b7285"][n];
  g.fillRect(0, 0, W, 54);
  texto(g, `Artículo ${n + 1}`, W / 2, 30, 30, "#ffffff", 800);
  const genes = malo ? ["2-sep", "TP53", "1-mar", "MYC"] : ["SEPT2", "TP53", "MARCH1", "MYC"];
  genes.forEach((t, k) => {
    const y = 84 + k * 62;
    g.fillStyle = k % 2 ? "#f1f3f5" : "#e7f5ff";
    g.fillRect(24, y, 452, 56);
    const mal = malo && (k === 0 || k === 2);
    texto(g, t, 150, y + 30, 34, mal ? ROJO : "#212529", 700, MONO);
    texto(g, ["0.82", "1.37", "2.05", "1.91"][k], 370, y + 30, 30, "#495057", 700, MONO);
  });
};

const Articulo: React.FC<{ n: number; p: [number, number, number]; giro: number; en: number; s: number }> = ({ n, p, giro, en, s }) => {
  const malo = n === 2;
  const ref = useRef<THREE.Group>(null);
  const clips = useMemo(() => {
    const T = [0, 0.25, 0.5];
    const pistas = [
      pistaPos("", T, [[0.03, 0.22, 0.06], [0.01, 0.06, 0.015], [0, 0, 0]]),
      pistaGiro("", new THREE.Vector3(0, 1, 0), T, [giro + 35, giro + 8, giro]),
    ];
    if (malo) pistas.push(pistaEscala("sello", [0, 1.8, 2.0, 2.15], [0.001, 0.001, 1.35, 1]));
    return [new THREE.AnimationClip("cae", malo ? 2.15 : 0.5, pistas)];
  }, [giro, malo]);
  useMezclador(ref, clips, s - en);
  const tex = useTexLetras(500, 340, (g) => texArticulo(g, n, malo));
  const sello = useTexLetras(400, 140, (g) => {
    g.strokeStyle = ROJO;
    g.lineWidth = 14;
    g.strokeRect(10, 10, 380, 120);
    texto(g, "ERROR", 200, 76, 92, ROJO, 900);
  });
  const w = 0.125;
  const d = 0.085;
  return (
    <group position={p}>
      <group ref={ref}>
        <mesh castShadow receiveShadow position={[0, 0.0006, 0]}>
          <boxGeometry args={[w, 0.0012, d]} />
          <meshStandardMaterial color="#f8f9fa" roughness={0.8} />
        </mesh>
        <Cara tex={tex} a={[w, d]} p={[0, 0.0013, 0]} r={[-Math.PI / 2, 0, 0]} luz={0.2} />
        {malo ? (
          <group name="sello" position={[0.03, 0.0016, -0.021]} rotation={[0, 0.2, 0]} scale={0.001}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.058, 0.0203]} />
              <meshStandardMaterial map={sello} transparent roughness={0.6} emissive="#ffffff" emissiveMap={sello} emissiveIntensity={0.3} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
};

const Articulos: React.FC<{ s: number }> = ({ s }) => {
  const giros = [4, -3, 2, -5, 3];
  return (
    <group position={[X.pap, 0, 0]}>
      {giros.map((g, n) => (
        <Articulo key={n} n={n} giro={g} p={[(n % 2 ? 0.006 : -0.006), n * 0.0014, -0.1 + n * 0.045]} en={0.05 + n * 0.13} s={s} />
      ))}
    </group>
  );
};

/* ================= El mundo completo ================= */

type Estado = { adnT: number; ola?: number; nuevos?: number; tel?: number; hoja?: number; cal?: number; pap?: number; s: number };

const Laboratorio: React.FC<{ cam: CamaraCine; zona: number; e: Estado; lente?: Lente }> = ({ cam, zona, e, lente = LENTE }) => (
  <LienzoCine
    cam={cam}
    fondo="#0d1630"
    bruma={0.32}
    sol={{ pos: solEn(30, 38, 4, [zona, 0, 0]), color: colorSol(26), intensidad: 5.5, caja: 0.5, centro: [zona, 0.1, 0] }}
    cielo={{ arriba: "#5c7cfa", abajo: "#3d2a1c", intensidad: 0.55 }}
    ambiente={0.18}
    lente={lente}
  >
    <Fondo />
    <ZonaADN t={e.adnT} ola={e.ola ?? 0.6} s={e.s} nuevos={e.nuevos ?? Infinity} />
    <Telefono s={e.tel ?? 0} />
    <Hoja s={e.hoja ?? 0} />
    <Calendario s={e.cal ?? 0} />
    <Articulos s={e.pap ?? 0} />
    {/* lámpara cálida de escritorio a la izquierda (contraluz y brillo en el ADN) */}
    <pointLight position={[zona - 0.35, 0.55, 0.25]} intensity={0.35} distance={2} decay={2} color="#ffc078" />
  </LienzoCine>
);

/* ================= Escenas ================= */

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={150} color={C.yellow}>
      27 genes
    </Grande>
    <Sub size={50} color={C.ink}>
      renombrados por culpa de Excel
    </Sub>
  </CentroSeguro>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1205 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#dee2e6", textShadow: "0 2px 6px #000" }}>{children}</div>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = mano(camaraEn([[0, CAM_G0], [DUR.q1, CAM_G1]], s), s, 0.6 * suave(s / 0.8));
  return (
    <>
      <Laboratorio cam={cam} zona={X.adn} e={{ adnT: s, s, nuevos: 0.75 }} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={380} abajo />
      <Fuente>Fuente: HGNC · Nature Genetics (2020)</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
      <Sfx src="tick.wav" at={Math.round(0.85 * 30)} volume={0.3} />
      <Sfx src="tick.wav" at={Math.round(1.2 * 30)} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const base = camaraEn(
    [
      [0, { pos: [X.tel + 0.03, 0.12, 0.6], mira: [X.tel, 0.038, 0.0], fov: 38 }],
      [DUR.q2, { pos: [X.tel - 0.01, 0.115, 0.53], mira: [X.tel, 0.042, 0.0], fov: 38 }],
    ],
    s,
  );
  const cam = mano(base, s, 0.7);
  return (
    <>
      <Laboratorio cam={cam} zona={X.tel} e={{ adnT: s + 4.3, s: 0, tel: s }} />
      <Velo alto={500} />
      <CentroSeguro top={320}>
        <Etiqueta fondo="#ffffff" size={56}>
          📱 como el autocorrector
        </Etiqueta>
      </CentroSeguro>
      <CentroSeguro top={1150}>
        <Pop en={4.15}>
          <Etiqueta fondo={ROJO} size={48}>
            <span style={{ color: "#ffffff" }}>✖ cambió lo que escribiste</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.18} />
      {[2.55, 2.7, 2.85, 3.0, 3.15, 3.3].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.12} />
      ))}
      <Sfx src="pop.wav" at={Math.round(4.15 * 30)} volume={0.3} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const base = camaraEn(
    [
      [0, { pos: [X.hoja + 0.05, 0.86, 0.74], mira: [X.hoja + 0.01, 0, -0.02], fov: 38 }],
      [DUR.q3, { pos: [X.hoja + 0.01, 0.8, 0.69], mira: [X.hoja, 0, -0.02], fov: 38 }],
    ],
    s,
  );
  const cam = mano(base, s, 0.6);
  return (
    <>
      <Laboratorio cam={cam} zona={X.hoja} e={{ adnT: s + 10, s: 0, hoja: s }} />
      <Velo alto={520} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={ORO} size={60}>
          conversión automática
        </Etiqueta>
        <div style={{ height: 18 }} />
        <Pop en={2.4}>
          <Sub size={44} color={C.ink}>
            adivina el tipo de dato
          </Sub>
        </Pop>
        <Pop en={4.4}>
          <Sub size={44} color={C.ink}>
            y lo cambia <span style={{ color: "#ff8787" }}>sin avisar</span>
          </Sub>
        </Pop>
      </CentroSeguro>
      <Velo alto={360} abajo />
      {FILAS.filter((f) => f.en).map((f) => (
        <Sfx key={f.gen} src="tick.wav" at={Math.round((f.en ?? 0) * 30)} volume={0.3} />
      ))}
      <Sfx src="pop.wav" at={Math.round(4.45 * 30)} volume={0.25} />
    </>
  );
};

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const base = camaraEn(
    [
      [0, { pos: [X.cal + 0.04, 0.15, 0.72], mira: [X.cal, 0.064, 0.02], fov: 36 }],
      [DUR.q4, { pos: [X.cal - 0.02, 0.14, 0.64], mira: [X.cal, 0.066, 0.02], fov: 36 }],
    ],
    s,
  );
  const cam = mano(base, s, 0.6);
  const segundo = s >= 3.0;
  return (
    <>
      <Laboratorio cam={cam} zona={X.cal} e={{ adnT: s + 16, s: 0, cal: s }} />
      <Velo alto={500} />
      <CentroSeguro top={320}>
        {segundo ? (
          <Pop en={3.0}>
            <Etiqueta fondo="#ffffff" size={58}>
              MARCH1 → 1 de marzo
            </Etiqueta>
          </Pop>
        ) : (
          <Pop en={1.0}>
            <Etiqueta fondo="#ffffff" size={58}>
              SEPT2 → 2 de septiembre
            </Etiqueta>
          </Pop>
        )}
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="whoosh.wav" at={Math.round(1.0 * 30)} volume={0.22} />
      <Sfx src="whoosh.wav" at={Math.round(2.7 * 30)} volume={0.18} />
      <Sfx src="whoosh.wav" at={Math.round(3.75 * 30)} volume={0.22} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const base = camaraEn(
    [
      [0, { pos: [X.pap + 0.02, 0.9, 0.62], mira: [X.pap, 0, 0.03], fov: 36 }],
      [DUR.q5, { pos: [X.pap, 0.84, 0.57], mira: [X.pap, 0, 0.03], fov: 36 }],
    ],
    s,
  );
  const cam = mano(base, s, 0.6);
  return (
    <>
      <Laboratorio cam={cam} zona={X.pap} e={{ adnT: s + 21, s: 0, pap: s }} />
      <Velo alto={560} />
      <CentroSeguro top={300}>
        <Grande size={130} color={C.yellow}>
          1 de cada 5
        </Grande>
        <Sub size={44} color={C.ink}>
          artículos con listas de genes
        </Sub>
      </CentroSeguro>
      <Velo alto={360} abajo />
      <Fuente top={1200}>Fuente: Ziemann et al., Genome Biology (2016)</Fuente>
      {[0, 1, 2, 3, 4].map((n) => (
        <Sfx key={n} src="tick.wav" at={Math.round((0.3 + n * 0.13) * 30)} volume={0.18} />
      ))}
      <Sfx src="boom.wav" at={Math.round((0.31 + 2.0) * 30)} volume={0.25} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const base = camaraEn([[0, { pos: [0.06, 0.32, 0.62], mira: [0, 0.33, 0], fov: 40 }], [fin, CAM_G0]], s);
  const vuelta = suave((s - 1.75) / 0.45);
  const cam = mano(base, s, 0.6 * (1 - suave((s - 1.4) / 0.9)));
  return (
    <>
      {/* la hélice llega exacto al instante 0 de su ciclo en el último cuadro: empata con el primero */}
      <Laboratorio cam={cam} zona={X.adn} e={{ adnT: P_ADN + s - fin, s }} />
      <Velo alto={560} />
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - vuelta }}>
        <CentroSeguro top={330}>
          <Etiqueta fondo="#ffffff" size={56}>
            🔒 Excel no iba a cambiar
          </Etiqueta>
        </CentroSeguro>
      </div>
      <Velo alto={380} abajo />
      <div style={{ opacity: vuelta }}>
        <Fuente>Fuente: HGNC · Nature Genetics (2020)</Fuente>
      </div>
      <Sfx src="whoosh.wav" at={0} volume={0.2} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 27 genes renombrados", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía autocorrector", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto conversión automática", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo calendario SEPT2 MARCH1", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo 1 de cada 5 artículos", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_ERR7 = linea(S, ESCENAS).total;

export const GenesCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;

export { Laboratorio as LaboratorioGenes, CAM_G0 as CAM_GENES, X as ZONAS_GENES };
