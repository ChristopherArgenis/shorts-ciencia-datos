import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, CARTEL, FONT, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro, ZONA, ZONA_ANCHO } from "../../kit/zona";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import { geoPieza, Humanoide, type Aspecto, type DatosPieza } from "../../kit/three/Humanoide";
import { CELEBRA } from "../../kit/three/poses";
import { camaraEn } from "../../kit/three/Camara";
import { usePasto } from "../../kit/three/Ciudad";
import { Multitud, Reflector } from "../../kit/three/Escenario";
import { Caja, useFuentesListas, useTex, useTexLetras } from "../../kit/three/Utileria";
import { azar } from "../../kit/three/Espacio";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { Fuente, Polaroid } from "./Google";
import abJson from "../../kit/three/piezas/airbnb.json";
import duraciones from "../../voz-duraciones.json";

// Fundadores #3: "Airbnb estaba por quebrar, y lo salvó el cereal."
// Datos: en 2008 casi nadie rentaba los colchones inflables de AirBed & Breakfast y los fundadores debían miles de dólares
// en tarjetas de crédito. Diseñaron y vendieron cajas de cereal de campaña ("Obama O's" y "Cap'n McCain's") a 40 dólares,
// juntaron unos 30,000 dólares y en enero de 2009 entraron a la aceleradora Y Combinator (Fortune, 2023; TechCrunch, 2015).
// Concepto: sesgo de supervivencia (solo oímos a quien ganó); el cementerio de cajas es un ejemplo simplificado y la
// lotería es la analogía. Guion: historia → giro (sesgo) → analogía → cierre en bucle con la primera frase.
// Fotos: recreaciones con IA entregadas por el dueño del canal (public/fotos/airbnb/CREDITOS.md), solo como polaroids.
// Sin personas reales ni logotipos: las marcas van como texto. Voz: ElevenLabs (Emiliano), una toma a 1.1× en 7 frases.

const S = "fund3" as const;
const DUR = duraciones[S] as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
/** Rebote al aparecer (0 → 1 con un pequeño sobresalto). */
const brinco = (x: number) => {
  const k = clamp01(x);
  return 1 + 1.7 * Math.pow(k - 1, 3) + 0.7 * Math.pow(k - 1, 2);
};
const AB = abJson as Record<string, DatosPieza>;
const TINTA = "#14110f";
const NAVY = "#0b1a4a";
const ROJO = "#e03131";
const AMARILLO = "#ffd43b";
const LIL = `"${CARTEL}"`;

/* ---------------- dibujo en canvas: letras de empaque, estrellas, insignias ---------------- */

type G = CanvasRenderingContext2D;

/** Texto de empaque: Lilita One con borde grueso y sombra dura. */
const letrero = (
  g: G,
  t: string,
  x: number,
  y: number,
  size: number,
  relleno: string,
  borde: string,
  sombra?: string,
  maxW?: number,
) => {
  g.save();
  g.font = `400 ${size}px ${LIL}`;
  g.textAlign = "center";
  g.lineJoin = "round";
  g.lineWidth = size * 0.15;
  if (sombra) {
    const d = size * 0.06;
    g.strokeStyle = sombra;
    g.fillStyle = sombra;
    g.strokeText(t, x + d, y + d, maxW);
    g.fillText(t, x + d, y + d, maxW);
  }
  g.strokeStyle = borde;
  g.strokeText(t, x, y, maxW);
  g.fillStyle = relleno;
  g.fillText(t, x, y, maxW);
  g.restore();
};

const textoPlano = (g: G, t: string, x: number, y: number, size: number, color: string, peso = 800, fam = FONT) => {
  g.font = `${peso} ${size}px "${fam}"`;
  g.textAlign = "center";
  g.fillStyle = color;
  g.fillText(t, x, y);
};

const estrella = (g: G, cx: number, cy: number, r: number, color: string, picos = 5, interno = 0.45) => {
  g.beginPath();
  for (let i = 0; i < picos * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / picos;
    const rr = i % 2 === 0 ? r : r * interno;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = color;
  g.fill();
};

/** Insignia de estrella con picos y texto (por ejemplo "EDICIÓN 2008"). */
const insignia = (g: G, cx: number, cy: number, r: number, fondo: string, lineas: string[], color: string, giro = -0.2) => {
  g.save();
  g.translate(cx, cy);
  g.rotate(giro);
  g.beginPath();
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const rr = i % 2 === 0 ? r : r * 0.84;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = fondo;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = TINTA;
  g.stroke();
  const tam = r * 0.42;
  lineas.forEach((l, i) => {
    g.font = `400 ${i === lineas.length - 1 ? tam * 1.35 : tam}px ${LIL}`;
    g.textAlign = "center";
    g.fillStyle = color;
    g.fillText(l, 0, (i - (lineas.length - 1) / 2) * tam * 1.15 + tam * 0.4, r * 1.6);
  });
  g.restore();
};

const rayos = (g: G, cx: number, cy: number, color: string, n = 18) => {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    g.rotate((Math.PI * 2) / n);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-48, -760);
    g.lineTo(48, -760);
    g.closePath();
    g.fill();
  }
  g.restore();
};

const degradado = (g: G, w: number, h: number, a: string, b: string) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
};

/** Tazón con aritos de cereal, leche y cuchara. */
const tazon = (g: G, cx: number, cy: number) => {
  const rnd = azar(7);
  // cuchara (detrás de los aritos)
  g.save();
  g.translate(cx + 96, cy - 18);
  g.rotate(0.55);
  g.fillStyle = "#dee2e6";
  g.strokeStyle = TINTA;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(-11, -190, 22, 170, 10);
  g.fill();
  g.stroke();
  g.restore();
  // leche
  g.fillStyle = "#fffdf5";
  g.beginPath();
  g.ellipse(cx, cy, 165, 44, 0, 0, Math.PI * 2);
  g.fill();
  // aritos
  for (let i = 0; i < 30; i++) {
    const dy = (rnd() - 0.75) * 70;
    const lim = 150 * Math.sqrt(Math.max(0, 1 - Math.pow((dy + 8) / 70, 2)));
    const x = cx + (rnd() * 2 - 1) * lim;
    const y = cy + dy;
    g.lineWidth = 15;
    g.strokeStyle = rnd() < 0.5 ? "#f4a62a" : "#e8890c";
    g.beginPath();
    g.arc(x, y, 17, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 2.5;
    g.strokeStyle = "#7a3b0c";
    g.beginPath();
    g.arc(x, y, 24.5, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(x, y, 9.5, 0, Math.PI * 2);
    g.stroke();
  }
  // tazón
  g.beginPath();
  g.moveTo(cx - 178, cy);
  g.bezierCurveTo(cx - 168, cy + 190, cx + 168, cy + 190, cx + 178, cy);
  g.closePath();
  g.fillStyle = "#ffffff";
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = ROJO;
  g.fillRect(cx - 200, cy + 52, 400, 30);
  g.fillStyle = "#dee2e6";
  g.fillRect(cx - 200, cy + 118, 400, 60);
  g.restore();
  g.lineWidth = 7;
  g.strokeStyle = TINTA;
  g.stroke();
};

/** Barco de vela sobre olas. */
const barco = (g: G, cx: number, base: number, mar0: number, mar1: number) => {
  // velas
  const vela = (x: number, alto: number, ancho: number) => {
    g.beginPath();
    g.moveTo(x, base - 30 - alto);
    g.quadraticCurveTo(x + ancho * 1.25, base - 30 - alto / 2, x, base - 30);
    g.closePath();
    g.fillStyle = "#fffdf5";
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = TINTA;
    g.stroke();
  };
  g.fillStyle = "#5c3a1e";
  for (const [x, h] of [
    [cx - 70, 190],
    [cx + 20, 240],
  ] as const) {
    g.fillRect(x - 5, base - 30 - h - 20, 10, h + 30);
  }
  vela(cx - 65, 170, 80);
  vela(cx + 25, 220, 95);
  // banderín
  g.fillStyle = ROJO;
  g.beginPath();
  g.moveTo(cx + 25, base - 290);
  g.lineTo(cx + 75, base - 275);
  g.lineTo(cx + 25, base - 260);
  g.fill();
  // casco
  g.beginPath();
  g.moveTo(cx - 175, base - 40);
  g.lineTo(cx + 175, base - 40);
  g.lineTo(cx + 130, base + 25);
  g.lineTo(cx - 130, base + 25);
  g.closePath();
  g.fillStyle = "#8f5a2b";
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = TINTA;
  g.stroke();
  g.fillStyle = AMARILLO;
  g.fillRect(cx - 150, base - 20, 300, 10);
  // mar con crestas
  g.fillStyle = "#1971c2";
  g.fillRect(0, mar0, 600, mar1 - mar0);
  g.fillStyle = "#ffffff";
  for (let x = -20; x < 620; x += 80) {
    g.beginPath();
    g.arc(x + 40, mar0 + 4, 40, Math.PI, 0);
    g.lineTo(x + 80, mar0 + 18);
    g.arc(x + 40, mar0 + 18, 40, 0, Math.PI, true);
    g.fill();
  }
  g.fillStyle = "#1864ab";
  for (let x = -60; x < 620; x += 90) g.fillRect(x + 20, mar0 + 50 + ((x / 90) % 2) * 26, 46, 8);
};

/* ---------------- la caja de cereal ---------------- */

type Marca = "obama" | "mccain";
const W = 600;
const H = 840;

const frenteObama = (g: G) => {
  degradado(g, W, H, "#2a5fe8", "#0f2f8f");
  rayos(g, 300, 640, "#ffffff16");
  g.fillStyle = ROJO;
  g.fillRect(0, 0, W, 96);
  for (let i = 0; i < 7; i++) estrella(g, 45 + i * 85, 50, 26, "#ffffff");
  letrero(g, "OBAMA", 300, 232, 132, "#ffffff", NAVY, NAVY, 540);
  letrero(g, "O's", 300, 400, 178, AMARILLO, NAVY, ROJO, 420);
  tazon(g, 320, 600);
  insignia(g, 104, 470, 78, AMARILLO, ["EDICIÓN", "2008"], "#c92a2a");
  textoPlano(g, "EDICIÓN LIMITADA", 300, H - 108, 26, "#ffffff", 800);
  g.fillStyle = ROJO;
  g.fillRect(0, H - 90, W, 90);
  letrero(g, "¡EL DESAYUNO DEL CAMBIO!", 300, H - 30, 42, "#ffffff", "#7a1010", undefined, 556);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 8;
  g.strokeRect(10, 10, W - 20, H - 20);
};

const frenteMcCain = (g: G) => {
  degradado(g, W, H, "#e03131", "#8f1414");
  rayos(g, 300, 600, "#ffffff16");
  g.fillStyle = NAVY;
  g.fillRect(0, 0, W, 96);
  for (let i = 0; i < 7; i++) estrella(g, 45 + i * 85, 50, 26, "#ffffff");
  letrero(g, "CAP'N", 300, 222, 116, "#ffffff", NAVY, NAVY, 520);
  letrero(g, "McCAIN'S", 300, 360, 118, AMARILLO, NAVY, NAVY, 548);
  barco(g, 330, 620, 650, H - 90);
  insignia(g, 104, 470, 78, AMARILLO, ["EDICIÓN", "2008"], NAVY);
  g.fillStyle = NAVY;
  g.fillRect(0, H - 90, W, 90);
  letrero(g, "¡UN REBELDE EN CADA BOCADO!", 300, H - 30, 40, "#ffffff", "#000000", undefined, 556);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 8;
  g.strokeRect(10, 10, W - 20, H - 20);
};

const ladoCaja = (m: Marca) => (g: G) => {
  const [a, b] = m === "obama" ? ["#2a5fe8", "#0f2f8f"] : ["#e03131", "#8f1414"];
  const banda = m === "obama" ? ROJO : NAVY;
  degradado(g, 200, H, a, b);
  g.fillStyle = banda;
  g.fillRect(0, 0, 200, 96);
  g.fillRect(0, H - 90, 200, 90);
  estrella(g, 100, 50, 28, "#ffffff");
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(18, 130, 164, 560, 14);
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = TINTA;
  g.stroke();
  textoPlano(g, "INFORMACIÓN", 100, 172, 21, TINTA, 900);
  textoPlano(g, "NUTRIMENTAL", 100, 198, 21, TINTA, 900);
  g.fillStyle = TINTA;
  g.fillRect(30, 214, 140, 7);
  const filas = ["Porción 30 g", "Energía 120 kcal", "Grasas 1 g", "Azúcares 9 g", "Fibra 3 g", "Sodio 140 mg", "Hierro 25 %"];
  filas.forEach((f, i) => {
    g.font = `600 17px "${FONT}"`;
    g.textAlign = "left";
    g.fillStyle = TINTA;
    g.fillText(f, 32, 256 + i * 56);
    g.fillStyle = "#adb5bd";
    g.fillRect(30, 272 + i * 56, 140, 3);
  });
  textoPlano(g, "350 g", 100, H - 34, 34, "#ffffff", 900);
};

const tapaCaja = (m: Marca) => (g: G) => {
  g.fillStyle = m === "obama" ? "#1c4fd6" : "#c92a2a";
  g.fillRect(0, 0, W, 200);
  g.fillStyle = "#00000033";
  g.fillRect(0, 0, W, 16);
  g.fillRect(0, 184, W, 16);
  g.fillStyle = TINTA;
  g.fillRect(0, 97, W, 6);
  g.fillStyle = "#ffffff55";
  g.fillRect(36, 40, 4, 120);
  g.fillRect(W - 40, 40, 4, 120);
};

const lienzo = (w: number, h: number, dibuja: (g: G) => void, gris: boolean) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  dibuja(g);
  if (gris) {
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      const v = 52 + l * 0.42;
      d[i] = v;
      d[i + 1] = v + 2;
      d[i + 2] = v + 10;
    }
    g.putImageData(img, 0, 0);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const CACHE = new Map<string, THREE.Material[]>();
/** Materiales de la caja (uno por cara): se dibujan una sola vez por marca y variante. */
const materialesCaja = (m: Marca, gris: boolean) => {
  const clave = `${m}-${gris}`;
  const ya = CACHE.get(clave);
  if (ya) return ya;
  const frente = lienzo(W, H, m === "obama" ? frenteObama : frenteMcCain, gris);
  const lado = lienzo(200, H, ladoCaja(m), gris);
  const tapa = lienzo(W, 200, tapaCaja(m), gris);
  const mk = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.02 });
  const fondo = new THREE.MeshStandardMaterial({ color: gris ? "#495057" : "#d9a066", roughness: 0.8 });
  // orden de boxGeometry: +x, -x, +y, -y, +z (frente), -z
  const mats = [mk(lado), mk(lado), mk(tapa), fondo, mk(frente), mk(frente)];
  CACHE.set(clave, mats);
  return mats;
};

const CAJA: [number, number, number] = [0.3, 0.42, 0.1];
const GEO_CAJA = new RoundedBoxGeometry(CAJA[0], CAJA[1], CAJA[2], 2, 0.008);
const MAT_ESPERA = new THREE.MeshStandardMaterial({ color: "#868e96" });

const CajaCereal: React.FC<{ m: Marca; gris?: boolean }> = ({ m, gris = false }) => {
  const listo = useFuentesListas();
  const mats = useMemo(() => (listo ? materialesCaja(m, gris) : MAT_ESPERA), [listo, m, gris]);
  return <mesh castShadow receiveShadow position={[0, CAJA[1] / 2, 0]} geometry={GEO_CAJA} material={mats} />;
};

/** Estampa de precio ($40) pegada al frente de una caja. */
const Estampa: React.FC<{ k: number }> = ({ k }) => {
  const tex = useTexLetras(400, 400, (g) => {
    g.translate(200, 200);
    g.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20;
      const r = i % 2 === 0 ? 196 : 172;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = AMARILLO;
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = TINTA;
    g.stroke();
    letrero(g, "$40", 0, 40, 168, ROJO, TINTA, undefined, 330);
    g.font = `400 54px ${LIL}`;
    g.textAlign = "center";
    g.fillStyle = NAVY;
    g.fillText("LA CAJA", 0, 110);
  });
  if (k <= 0) return null;
  return (
    <mesh position={[0.07, 0.17, CAJA[2] / 2 + 0.004]} rotation={[0, 0, 0.18]} scale={brinco(k) * 0.24}>
      <circleGeometry args={[0.5, 48]} />
      <meshStandardMaterial map={tex} transparent roughness={0.5} userData={{ outlineParameters: { visible: false } }} />
    </mesh>
  );
};

/* ---------------- texturas del cuarto ---------------- */

/** Piso de duela: tablas de madera con veta, juntas y tonos distintos. */
const useDuela = (repetir: number, oscuro = false) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext("2d")!;
    const rnd = azar(oscuro ? 31 : 17);
    const tonos = oscuro
      ? ["#5c2e12", "#6b3518", "#4f2710", "#653214"]
      : ["#b5651d", "#a0522d", "#c4762b", "#9c4f22", "#b86a2a"];
    const alto = 128;
    for (let f = 0; f < 8; f++) {
      let x = -Math.floor(rnd() * 400);
      while (x < 1024) {
        const largo = 320 + Math.floor(rnd() * 420);
        g.fillStyle = tonos[Math.floor(rnd() * tonos.length)];
        g.fillRect(x, f * alto, largo, alto);
        // veta
        g.strokeStyle = oscuro ? "#2b120566" : "#5c2e1255";
        g.lineWidth = 2;
        for (let v = 0; v < 7; v++) {
          const y0 = f * alto + 10 + rnd() * (alto - 20);
          g.beginPath();
          g.moveTo(x, y0);
          for (let s = 0; s <= 8; s++) g.lineTo(x + (largo * s) / 8, y0 + Math.sin(s * 1.3 + v) * 3 * rnd());
          g.stroke();
        }
        // nudo
        if (rnd() < 0.35) {
          g.strokeStyle = oscuro ? "#2b1205aa" : "#5c2e1288";
          g.beginPath();
          g.ellipse(x + largo * rnd(), f * alto + alto / 2, 16, 7, 0, 0, Math.PI * 2);
          g.stroke();
        }
        g.fillStyle = "#2b1205";
        g.fillRect(x + largo - 3, f * alto, 3, alto);
        x += largo;
      }
      g.fillStyle = "#2b1205";
      g.fillRect(0, f * alto + alto - 4, 1024, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repetir, repetir);
    t.anisotropy = 8;
    return t;
  }, [repetir, oscuro]);

/** Papel tapiz verde petróleo con franjas. */
const useTapiz = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0b7285";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#0a6475";
    for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 26, 256);
    g.fillStyle = "#15aabf44";
    for (let x = 45; x < 256; x += 64)
      for (let y = 16; y < 256; y += 64) {
        g.beginPath();
        g.moveTo(x, y - 9);
        g.lineTo(x + 7, y);
        g.lineTo(x, y + 9);
        g.lineTo(x - 7, y);
        g.fill();
      }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 5);
    return t;
  }, []);

/** Vista nocturna de la ciudad para el vidrio de la ventana. */
const useNoche = () =>
  useTex(400, 460, (g) => {
    degradado(g, 400, 460, "#0b1630", "#3b1e6e");
    const rnd = azar(5);
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) g.fillRect(rnd() * 400, rnd() * 220, 2, 2);
    g.fillStyle = "#fff3bf";
    g.beginPath();
    g.arc(300, 80, 34, 0, Math.PI * 2);
    g.fill();
    let x = 0;
    while (x < 400) {
      const w = 40 + rnd() * 50;
      const h = 120 + rnd() * 200;
      g.fillStyle = "#14102b";
      g.fillRect(x, 460 - h, w, h);
      g.fillStyle = "#ffd43b";
      for (let wy = 460 - h + 12; wy < 450; wy += 22)
        for (let wx = x + 8; wx < x + w - 10; wx += 16) if (rnd() < 0.4) g.fillRect(wx, wy, 7, 10);
      x += w + 4;
    }
  });

/** Póster enmarcado de San Francisco. */
const usePoster = () =>
  useTexLetras(420, 560, (g) => {
    degradado(g, 420, 560, "#f08c00", "#e03131");
    g.fillStyle = "#fff3bf";
    g.beginPath();
    g.arc(210, 300, 90, 0, Math.PI * 2);
    g.fill();
    // puente colgante (silueta genérica)
    g.fillStyle = "#7a1010";
    g.fillRect(90, 190, 26, 260);
    g.fillRect(304, 190, 26, 260);
    g.fillRect(0, 380, 420, 18);
    g.strokeStyle = "#7a1010";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, 300);
    g.quadraticCurveTo(103, 380, 103, 195);
    g.quadraticCurveTo(210, 380, 317, 195);
    g.quadraticCurveTo(317, 380, 420, 300);
    g.stroke();
    g.fillStyle = "#1864ab";
    g.fillRect(0, 398, 420, 162);
    letrero(g, "SAN", 210, 92, 74, "#ffffff", TINTA, undefined, 380);
    letrero(g, "FRANCISCO", 210, 160, 70, AMARILLO, TINTA, undefined, 390);
    letrero(g, "2008", 210, 520, 80, "#ffffff", TINTA, undefined, 380);
  });

/* ---------------- 1 · el cuarto: colchones inflables y las cajas de cereal ---------------- */

const Ventana: React.FC = () => {
  const noche = useNoche();
  const marco = "#f1e3c6";
  const [w, h] = [1.0, 1.15];
  return (
    <group position={[0.75, 1.5, -1.39]}>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={noche} toneMapped={false} />
      </mesh>
      <Caja a={[w + 0.14, 0.08, 0.08]} p={[0, h / 2 + 0.03, 0.04]} c={marco} />
      <Caja a={[w + 0.14, 0.08, 0.08]} p={[0, -h / 2 - 0.03, 0.04]} c={marco} />
      <Caja a={[0.08, h + 0.14, 0.08]} p={[-w / 2 - 0.03, 0, 0.04]} c={marco} />
      <Caja a={[0.08, h + 0.14, 0.08]} p={[w / 2 + 0.03, 0, 0.04]} c={marco} />
      <Caja a={[0.035, h, 0.04]} p={[0, 0, 0.03]} c={marco} />
      <Caja a={[w, 0.035, 0.04]} p={[0, 0.05, 0.03]} c={marco} />
      <Caja a={[w + 0.3, 0.05, 0.16]} p={[0, -h / 2 - 0.09, 0.08]} c={marco} />
      {/* maceta en el alféizar */}
      <group position={[-0.32, -h / 2 - 0.065, 0.08]}>
        <mesh castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.07, 0.05, 0.12, 20]} />
          <meshStandardMaterial color="#c2410c" roughness={0.7} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} castShadow position={[Math.sin(i * 1.3) * 0.04, 0.17 + (i % 2) * 0.04, Math.cos(i * 1.3) * 0.03]} rotation={[0.3 * Math.cos(i), i, 0.5 * Math.sin(i * 2)]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshStandardMaterial color="#2b8a3e" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Poster: React.FC = () => {
  const tex = usePoster();
  return (
    <group position={[-0.75, 1.6, -1.385]} rotation={[0, 0, 0.02]}>
      <Caja a={[0.62, 0.8, 0.03]} c={TINTA} />
      <mesh position={[0, 0, 0.017]}>
        <planeGeometry args={[0.54, 0.72]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
};

const Colchon: React.FC<{ color: string; p: [number, number, number]; giro: number }> = ({ color, p, giro }) => (
  <group position={p} rotation={[0, giro, 0]}>
    <mesh castShadow receiveShadow geometry={geoPieza(AB.colchon)}>
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
    </mesh>
    <mesh castShadow receiveShadow geometry={geoPieza(AB.almohada)}>
      <meshStandardMaterial color="#f8f9fa" roughness={0.8} />
    </mesh>
  </group>
);

/** Tarjeta de crédito genérica (sin marca real) con el sello de límite alcanzado. */
const useTarjeta = (fondo: [string, string]) =>
  useTexLetras(680, 430, (g) => {
    g.beginPath();
    g.roundRect(0, 0, 680, 430, 34);
    g.clip();
    const gr = g.createLinearGradient(0, 0, 680, 430);
    gr.addColorStop(0, fondo[0]);
    gr.addColorStop(1, fondo[1]);
    g.fillStyle = gr;
    g.fillRect(0, 0, 680, 430);
    g.fillStyle = "#ffd8a8";
    g.beginPath();
    g.roundRect(60, 150, 100, 76, 12);
    g.fill();
    g.strokeStyle = "#a6611c";
    g.lineWidth = 4;
    g.stroke();
    letrero(g, "CRÉDITO", 470, 100, 74, "#ffffff", TINTA, undefined, 360);
    g.font = `700 44px "${MONO}"`;
    g.textAlign = "left";
    g.fillStyle = "#ffffff";
    g.fillText("•••• •••• 2008", 60, 300);
    g.save();
    g.translate(370, 330);
    g.rotate(-0.16);
    g.fillStyle = ROJO;
    g.fillRect(-250, -58, 500, 96);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 6;
    g.strokeRect(-240, -48, 480, 76);
    letrero(g, "SIN SALDO", 0, 14, 66, "#ffffff", "#7a1010", undefined, 440);
    g.restore();
  });

const Tarjeta: React.FC<{ fondo: [string, string]; p: [number, number, number]; giro: number; caida: number }> = ({ fondo, p, giro, caida }) => {
  const tex = useTarjeta(fondo);
  if (caida <= 0) return null;
  const k = clamp01(caida);
  const alto = (1 - k * k) * 1.4;
  return (
    <group position={[p[0], p[1] + alto, p[2]]} rotation={[-Math.PI / 2 + (1 - k) * 0.9, 0, giro + (1 - k) * 2.2]}>
      <mesh castShadow receiveShadow position={[0, 0, 0.003]}>
        <planeGeometry args={[0.34, 0.215]} />
        <meshStandardMaterial map={tex} transparent roughness={0.35} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Lámpara de pie al lado del colchón. */
const Lampara: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh castShadow position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.16, 0.18, 0.04, 28]} />
      <meshStandardMaterial color={TINTA} roughness={0.5} />
    </mesh>
    <mesh castShadow position={[0, 0.78, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 1.5, 12]} />
      <meshStandardMaterial color="#e0a800" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh castShadow position={[0, 1.58, 0]}>
      <cylinderGeometry args={[0.16, 0.26, 0.3, 28, 1, true]} />
      <meshStandardMaterial color="#e8590c" side={THREE.DoubleSide} emissive="#e8590c" emissiveIntensity={0.25} />
    </mesh>
  </group>
);

/** Las dos cajas protagonistas, paradas en el piso frente a los colchones. */
const CajasHeroe: React.FC<{ salto?: number; precio?: number }> = ({ salto = 0, precio = 0 }) => {
  const y = Math.sin(Math.PI * clamp01(salto)) * 0.12;
  const y2 = Math.sin(Math.PI * clamp01(salto - 0.15)) * 0.1;
  return (
    <group>
      <group position={[-0.17, y, 1.05]} rotation={[0, 0.2, 0]} scale={1.5}>
        <CajaCereal m="obama" />
        <Estampa k={precio} />
      </group>
      <group position={[0.36, y2, 0.82]} rotation={[0, -0.28, 0]} scale={1.5}>
        <CajaCereal m="mccain" />
      </group>
    </group>
  );
};

const SetDepa: React.FC<{
  cam: Camara;
  cajas?: boolean;
  salto?: number;
  caida?: number;
}> = ({ cam, cajas = true, salto = 0, caida = 0 }) => {
  const duela = useDuela(4);
  const tapiz = useTapiz();
  return (
    <Lienzo cam={cam} fondo="#0b5560" ambiente={0.3} luz={{ pos: [2.5, 5, 4.5], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.5]}>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial map={duela} roughness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, 1.6, -1.4]}>
        <planeGeometry args={[9, 3.2]} />
        <meshStandardMaterial map={tapiz} roughness={0.85} />
      </mesh>
      <Caja a={[9, 0.12, 0.03]} p={[0, 0.06, -1.385]} c="#f1e3c6" />
      <Ventana />
      <Poster />
      <Lampara p={[-1.35, 0, -1.0]} />
      <Colchon color="#1c4fd6" p={[0.1, 0, -0.82]} giro={0.04} />
      <Colchon color="#2b8a3e" p={[0.0, 0, 0.18]} giro={-0.06} />
      {cajas ? <CajasHeroe salto={salto} /> : null}
      <Tarjeta fondo={["#212529", "#495057"]} p={[-0.25, 0.205, 0.2]} giro={0.3} caida={caida} />
      <Tarjeta fondo={["#5f3dc4", "#1c3d7a"]} p={[0.05, 0.208, 0.08]} giro={-0.25} caida={caida - 0.25} />
      <Tarjeta fondo={["#a61e4d", "#5c0f2e"]} p={[0.3, 0.211, 0.32]} giro={0.1} caida={caida - 0.5} />
    </Lienzo>
  );
};

/* ---------------- títulos 2D ---------------- */

/** Letra de empaque en 2D (Lilita One) con borde grueso y sombra dura. */
const Cartel: React.FC<{ children: React.ReactNode; size: number; color: string; borde?: string }> = ({
  children,
  size,
  color,
  borde = TINTA,
}) => {
  const base: React.CSSProperties = {
    fontFamily: CARTEL,
    fontSize: size,
    lineHeight: 1,
    whiteSpace: "nowrap",
    letterSpacing: size * 0.01,
  };
  return (
    <div style={{ position: "relative", ...base }}>
      <div
        style={{
          color: borde,
          WebkitTextStroke: `${Math.round(size * 0.13)}px ${borde}`,
          textShadow: `${Math.round(size * 0.05)}px ${Math.round(size * 0.06)}px 0 ${borde}`,
        }}
      >
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, color }}>{children}</div>
    </div>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300} gap={6}>
    <Cartel size={70} color="#ffffff">
      Airbnb casi quiebra…
    </Cartel>
    <Cartel size={96} color={AMARILLO}>
      y lo salvó el
    </Cartel>
    <Cartel size={168} color="#ff6b6b">
      CEREAL
    </Cartel>
  </CentroSeguro>
);

/* ---------------- 1 · Gancho ---------------- */

const CAM_INICIO: Camara = { pos: [0.12, 0.95, 3.75], mira: [0.12, 0.3, 0.9], fov: 46 };
const CAM_CERCA: Camara = { pos: [0.12, 0.9, 3.58], mira: [0.12, 0.29, 0.9], fov: 46 };
const T_SALVO = 2.3;

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn([[0, CAM_INICIO], [DUR.q1 + 0.1, CAM_CERCA]], s);
  return (
    <>
      <SetDepa cam={cam} salto={(s - T_SALVO) / 0.45} />
      <Velo alto={720} />
      <TituloGancho />
      <Sfx src="pop.wav" at={Math.round(T_SALVO * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 2 · Historia: 2008, colchones vacíos y deudas ---------------- */

const T_POL_FUERA = 1.75;
const T_DEUDA = 3.4;
const T_MILES = 3.86;

const Historia = () => {
  const s = useCurrentFrame() / 30;
  const fuera = suave((s - T_POL_FUERA) / 0.4);
  const cam = camaraEn(
    [
      [0, { pos: [0.05, 2.35, 2.35], mira: [0.05, 0.12, -0.2], fov: 46 }],
      [T_DEUDA, { pos: [0.05, 2.1, 2.0], mira: [0.05, 0.12, -0.05], fov: 46 }],
      [DUR.q2 + 0.1, { pos: [0.05, 1.85, 1.75], mira: [0.05, 0.15, 0.1], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <SetDepa cam={cam} cajas={false} caida={(s - T_DEUDA) / 0.45} />
      <Velo alto={560} />
      <CentroSeguro top={296} gap={8}>
        <Grande size={104} color={AMARILLO}>
          2008
        </Grande>
        <Etiqueta fondo="#ffffff" size={46}>
          🛏️ casi nadie rentaba
        </Etiqueta>
        {s >= T_MILES ? (
          <Pop en={T_MILES}>
            <Etiqueta fondo="#ff8787" size={46}>
              💳 debían miles de dólares
            </Etiqueta>
          </Pop>
        ) : null}
      </CentroSeguro>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/airbnb/departamento.jpg"
          pie="Su depa con colchones inflables"
          ancho={540}
          x={ZONA.izq + ZONA_ANCHO / 2 - 900 * fuera}
          y={560}
          giro={-3 - 14 * fuera}
        />
      ) : null}
      <Fuente texto="Fortune, 2023 · TechCrunch, 2015" top={1205} />
      <Sfx src="whoosh.wav" at={Math.round(T_POL_FUERA * 30)} volume={0.25} />
      <Sfx src="tick.wav" at={Math.round((T_DEUDA + 0.4) * 30)} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(T_MILES * 30)} volume={0.25} />
    </>
  );
};

/* ---------------- 3 · Historia: armaron el cereal (mesa de cocina) ---------------- */

const useAzulejo = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e9ecef";
    g.fillRect(0, 0, 256, 256);
    const rnd = azar(9);
    for (let f = 0; f < 8; f++)
      for (let k = -1; k < 5; k++) {
        const x = k * 64 + (f % 2) * 32;
        g.fillStyle = rnd() < 0.5 ? "#1971c2" : "#1864ab";
        g.fillRect(x + 3, f * 32 + 3, 58, 26);
      }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 2);
    return t;
  }, []);

/** Pistola de silicón parada sobre su mango, con su cable. */
const Pistola: React.FC = () => {
  const cable = useMemo(() => {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.02, 0),
      new THREE.Vector3(-0.1, 0.006, 0.05),
      new THREE.Vector3(-0.05, 0.006, 0.16),
      new THREE.Vector3(0.12, 0.006, 0.2),
      new THREE.Vector3(0.3, 0.006, 0.26),
      new THREE.Vector3(0.42, -0.1, 0.27),
      new THREE.Vector3(0.44, -0.7, 0.3),
    ]);
    return new THREE.TubeGeometry(curva, 60, 0.006, 8, false);
  }, []);
  return (
    <group>
      <mesh castShadow geometry={cable}>
        <meshStandardMaterial color={TINTA} roughness={0.6} />
      </mesh>
      <Caja a={[0.045, 0.12, 0.05]} p={[0, 0.06, 0]} r={[0, 0, -0.15]} c="#e8590c" />
      <Caja a={[0.2, 0.075, 0.055]} p={[0.06, 0.15, 0]} c="#e8590c" />
      <Caja a={[0.03, 0.05, 0.02]} p={[0.03, 0.1, 0]} c={TINTA} />
      <mesh castShadow position={[0.18, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.018, 0.05, 12]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[-0.07, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.08, 12]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.3} />
      </mesh>
    </group>
  );
};

/** Plantilla de cartón desdoblada (así empieza cada caja). */
const usePlantilla = () =>
  useTex(360, 260, (g) => {
    g.fillStyle = "#d9a066";
    g.fillRect(0, 0, 360, 260);
    g.strokeStyle = "#8f5a2b";
    g.lineWidth = 3;
    g.setLineDash([10, 8]);
    for (const x of [60, 160, 200, 300]) {
      g.beginPath();
      g.moveTo(x, 20);
      g.lineTo(x, 240);
      g.stroke();
    }
    for (const y of [50, 210]) {
      g.beginPath();
      g.moveTo(20, y);
      g.lineTo(340, y);
      g.stroke();
    }
  });

const Plantilla: React.FC<{ p: [number, number, number]; giro: number }> = ({ p, giro }) => {
  const tex = usePlantilla();
  return (
    <mesh castShadow receiveShadow position={p} rotation={[0, giro, 0]}>
      <boxGeometry args={[0.36, 0.004, 0.26]} />
      <meshStandardMaterial attach="material-0" color="#b5651d" />
      <meshStandardMaterial attach="material-1" color="#b5651d" />
      <meshStandardMaterial attach="material-2" map={tex} roughness={0.9} />
      <meshStandardMaterial attach="material-3" color="#b5651d" />
      <meshStandardMaterial attach="material-4" color="#b5651d" />
      <meshStandardMaterial attach="material-5" color="#b5651d" />
    </mesh>
  );
};

const MESA_Y = 0.775;
const FILA: { x: number; z: number; m: Marca; giro: number }[] = [
  { x: -0.36, z: -0.22, m: "mccain", giro: 0.08 },
  { x: 0, z: -0.24, m: "obama", giro: -0.04 },
  { x: 0.36, z: -0.22, m: "mccain", giro: -0.1 },
  { x: -0.19, z: 0.12, m: "obama", giro: 0.12 },
  { x: 0.19, z: 0.12, m: "mccain", giro: -0.12 },
];

/** Carta de aceptación dentro de un sobre abierto. */
const useCartaTex = () =>
  useTexLetras(520, 380, (g) => {
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, 520, 380);
    letrero(g, "¡ACEPTADOS!", 260, 112, 92, "#2b8a3e", TINTA, undefined, 480);
    textoPlano(g, "Aceleradora", 260, 196, 36, "#495057", 800);
    letrero(g, "Y Combinator", 260, 262, 60, NAVY, "#fffdf5", undefined, 470);
    textoPlano(g, "enero de 2009", 260, 330, 34, "#495057", 600);
  });

const Sobre: React.FC<{ abre: number; sale: number }> = ({ abre, sale }) => {
  const carta = useCartaTex();
  const solapa = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.45, 0);
    sh.lineTo(0.45, 0);
    sh.lineTo(0, -0.32);
    sh.lineTo(-0.45, 0);
    return new THREE.ShapeGeometry(sh);
  }, []);
  return (
    <group>
      <mesh castShadow position={[0, 0.02 + sale * 0.48, -0.004]}>
        <planeGeometry args={[0.8, 0.58]} />
        <meshStandardMaterial map={carta} side={THREE.DoubleSide} />
      </mesh>
      <Caja a={[0.9, 0.6, 0.02]} p={[0, 0, 0.012]} c="#e9c46a" />
      <Caja a={[0.22, 0.12, 0.004]} p={[0.27, -0.17, 0.024]} c="#e03131" />
      <group position={[0, 0.3, 0.0]} rotation={[abre * Math.PI * 0.9, 0, 0]}>
        <mesh geometry={solapa} position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial color="#d4a72c" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

const SetMesa: React.FC<{ cam: Camara; arma: number; precio: number; sobre?: { cae: number; abre: number; sale: number } }> = ({
  cam,
  arma,
  precio,
  sobre,
}) => {
  const duela = useDuela(4);
  const tabla = useDuela(1);
  const azulejo = useAzulejo();
  return (
    <Lienzo cam={cam} fondo="#c2410c" ambiente={0.3} luz={{ pos: [2, 5, 4], intensidad: 4 }} contorno={0.004}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial map={duela} roughness={0.55} />
      </mesh>
      {/* pared: pintura terracota arriba y azulejo azul detrás de la mesa */}
      <mesh receiveShadow position={[0, 2, -0.95]}>
        <planeGeometry args={[9, 4]} />
        <meshStandardMaterial color="#c2410c" roughness={0.85} />
      </mesh>
      <mesh receiveShadow position={[0, 1.15, -0.94]}>
        <planeGeometry args={[9, 0.8]} />
        <meshStandardMaterial map={azulejo} roughness={0.35} />
      </mesh>
      <Caja a={[9, 0.05, 0.05]} p={[0, 1.57, -0.92]} c="#f1e3c6" />
      {/* mesa de madera */}
      <mesh castShadow receiveShadow position={[0, MESA_Y - 0.025, 0]}>
        <boxGeometry args={[1.5, 0.05, 0.95]} />
        <meshStandardMaterial map={tabla} roughness={0.5} />
      </mesh>
      {[
        [-0.68, -0.4],
        [0.68, -0.4],
        [-0.68, 0.4],
        [0.68, 0.4],
      ].map(([x, z]) => (
        <Caja key={`${x}${z}`} a={[0.06, MESA_Y - 0.05, 0.06]} p={[x, (MESA_Y - 0.05) / 2, z]} c="#5c3a1e" />
      ))}
      {FILA.map((b, i) => {
        const k = clamp01((arma - i * 0.18) / 0.3);
        return (
          <group key={i} position={[b.x, MESA_Y, b.z]} rotation={[0, b.giro, 0]} scale={[1, Math.max(0.01, brinco(k)), 1]}>
            <CajaCereal m={b.m} />
            {i === 3 ? <Estampa k={precio} /> : null}
          </group>
        );
      })}
      <Plantilla p={[-0.55, MESA_Y + 0.002, 0.3]} giro={0.25} />
      <Plantilla p={[-0.53, MESA_Y + 0.006, 0.31]} giro={0.1} />
      <group position={[0.5, MESA_Y, 0.28]} rotation={[0, -0.5, 0]}>
        <Pistola />
      </group>
      {sobre && sobre.cae > 0 ? (
        <group position={[0, MESA_Y + 0.55 * 0.3 + (1 - suave(sobre.cae)) * 1.2, 0.33]} rotation={[-0.12, 0, 0.04]} scale={0.55}>
          <Sobre abre={sobre.abre} sale={sobre.sale} />
        </group>
      ) : null}
    </Lienzo>
  );
};

const T_ARMA = 0.55;
const T_NOMBRES = 1.44;
const T_PRECIO = 2.75;
const T_POL3 = 1.2;

const Armado = () => {
  const s = useCurrentFrame() / 30;
  const fuera = suave((s - T_POL3) / 0.4);
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.95, 3.05], mira: [0, 0.78, 0], fov: 46 }],
      [DUR.q3 + 0.1, { pos: [-0.02, 1.85, 2.8], mira: [-0.02, 0.8, 0.02], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <SetMesa cam={cam} arma={(s - T_ARMA) / 0.4} precio={(s - T_PRECIO) / 0.35} />
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Etiqueta fondo={AMARILLO} size={52}>
          ✂️ armaron cereal
        </Etiqueta>
        {s >= T_NOMBRES ? (
          <Pop en={T_NOMBRES}>
            <div style={{ display: "flex", gap: 18 }}>
              <Cartel size={58} color="#74c0fc">
                Obama O's
              </Cartel>
              <Cartel size={58} color="#ff8787">
                Cap'n McCain's
              </Cartel>
            </div>
          </Pop>
        ) : null}
      </CentroSeguro>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/airbnb/armado.jpg"
          pie="Las armaron a mano, una por una"
          ancho={540}
          x={ZONA.izq + ZONA_ANCHO / 2 + 900 * fuera}
          y={560}
          giro={3 + 14 * fuera}
        />
      ) : null}
      {s >= T_PRECIO ? (
        <CentroSeguro top={1110}>
          <Pop en={T_PRECIO}>
            <Cartel size={92} color={AMARILLO}>
              $40 la caja
            </Cartel>
          </Pop>
        </CentroSeguro>
      ) : null}
      <Sfx src="whoosh.wav" at={Math.round(T_POL3 * 30)} volume={0.25} />
      {FILA.map((_, i) => (
        <Sfx key={i} src="pop.wav" at={Math.round((T_ARMA + 0.4 * i * 0.18 + 0.12) * 30)} volume={0.18} />
      ))}
      <Sfx src="ding.wav" at={Math.round(T_PRECIO * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Historia: juntaron $30,000 y los aceptaron ---------------- */

const T_CUENTA = 0.15;
const T_ACELERA = 1.5;

const Aceptados = () => {
  const s = useCurrentFrame() / 30;
  const cuenta = Math.round((30000 * suave((s - T_CUENTA) / 0.9)) / 100) * 100;
  const fuera = suave((s - (T_ACELERA - 0.3)) / 0.35);
  const cae = (s - T_ACELERA + 0.15) / 0.35;
  const abre = suave((s - T_ACELERA - 0.25) / 0.3);
  const sale = suave((s - T_ACELERA - 0.5) / 0.45);
  const cam = camaraEn(
    [
      [0, { pos: [-0.02, 1.85, 2.8], mira: [-0.02, 0.8, 0.02], fov: 46 }],
      [T_ACELERA, { pos: [0, 1.75, 2.6], mira: [0, 0.88, 0.1], fov: 46 }],
      [DUR.q4 + 0.1, { pos: [0, 1.7, 2.45], mira: [0, 0.9, 0.15], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <SetMesa cam={cam} arma={10} precio={10} sobre={{ cae, abre, sale }} />
      <Velo alto={560} />
      <CentroSeguro top={296} gap={4}>
        <Grande size={112} color="#69db7c">
          ${cuenta.toLocaleString("en-US")}
        </Grande>
        <Sub size={46} color={C.ink}>
          {s >= T_ACELERA ? "…y una aceleradora los aceptó" : "juntaron con el cereal"}
        </Sub>
      </CentroSeguro>
      {fuera < 1 ? (
        <Polaroid
          src="fotos/airbnb/dinero.jpg"
          pie="Lo que juntaron con el cereal"
          ancho={500}
          x={ZONA.izq + ZONA_ANCHO / 2 - 900 * fuera}
          y={560}
          giro={-3 - 14 * fuera}
        />
      ) : null}
      <Fuente texto="Fortune, 2023 · TechCrunch, 2015" top={1205} />
      <Sfx src="ding.wav" at={Math.round((T_CUENTA + 0.9) * 30)} volume={0.3} />
      <Sfx src="whoosh.wav" at={Math.round((T_ACELERA - 0.3) * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round((T_ACELERA + 0.75) * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 5 · Concepto: sesgo de supervivencia (cementerio de cajas) ---------------- */

const SOBREVIVE_Z = -0.9;
const TUMBAS = (() => {
  const rnd = azar(11);
  const out: { x: number; z: number; giro: number; inclina: number; m: Marca }[] = [];
  for (let f = 0; f < 8; f++)
    for (let c = 0; c < 6; c++) {
      const x = (c - 2.5) * 0.55 + (rnd() - 0.5) * 0.12;
      const z = 0.2 - f * 0.62 + (rnd() - 0.5) * 0.12;
      if (Math.abs(x) < 0.42 && z > SOBREVIVE_Z - 0.35) continue; // pasillo y lugar de la sobreviviente
      out.push({ x, z, giro: (rnd() - 0.5) * 0.6, inclina: (rnd() - 0.5) * 0.5, m: rnd() < 0.5 ? "obama" : "mccain" });
    }
  return out;
})();

const T_SESGO = 0.42;
const T_QUEBRARON = 1.5;
const T_SOLO = 2.75;

const Sesgo = () => {
  const s = useCurrentFrame() / 30;
  const pasto = usePasto();
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.05, 0.95], mira: [0, 0.32, SOBREVIVE_Z], fov: 46 }],
      [1.3, { pos: [0, 2.3, 2.3], mira: [0, 0.05, SOBREVIVE_Z - 0.3], fov: 46 }],
      [DUR.q5 + 0.1, { pos: [0, 2.5, 2.55], mira: [0, 0.0, SOBREVIVE_Z - 0.4], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#0b1630" ambiente={0.18} luz={{ pos: [3, 6, 4], intensidad: 1.6 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={pasto} color="#2b8a3e" roughness={0.9} />
        </mesh>
        {TUMBAS.map((t, i) => (
          <group key={i} position={[t.x, -0.03, t.z]} rotation={[t.inclina * 0.35, t.giro, t.inclina]}>
            <CajaCereal m={t.m} gris />
          </group>
        ))}
        {/* la sobreviviente: a color y con reflector */}
        <group position={[0, 0, SOBREVIVE_Z]} scale={1.5}>
          <CajaCereal m="obama" />
        </group>
        <Reflector pos={[0, 4, SOBREVIVE_Z + 2]} objetivo={[0, 0.3, SOBREVIVE_Z]} intensidad={70} />
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Pop en={T_SESGO}>
          <Etiqueta fondo={AMARILLO} size={50}>
            ⚠️ sesgo de supervivencia
          </Etiqueta>
        </Pop>
        {s >= T_SOLO ? (
          <Pop en={T_SOLO}>
            <Cartel size={62} color="#ffffff">
              solo oímos a quien ganó
            </Cartel>
          </Pop>
        ) : null}
      </CentroSeguro>
      {s >= T_QUEBRARON ? (
        <CentroSeguro top={1120}>
          <Pop en={T_QUEBRARON}>
            <Etiqueta fondo="#adb5bd" size={36}>
              🪦 nadie cuenta las que quebraron
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      ) : null}
      <Fuente texto="Ejemplo simplificado" top={1205} />
      <Sfx src="whoosh.wav" at={Math.round(0.2 * 30)} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(T_SESGO * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round(T_SOLO * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 6 · Analogía: preguntarle al ganador de la lotería ---------------- */

const GANADOR: Aspecto = {
  piel: "#c68642",
  torso: "#e8590c",
  brazos: "#e8590c",
  pantalon: "#1c3d7a",
  zapatos: "#212529",
  cabello: "#2b1d0e",
  peinado: "copete",
};

const useBoleto = () =>
  useTexLetras(360, 180, (g) => {
    g.fillStyle = AMARILLO;
    g.fillRect(0, 0, 360, 180);
    g.strokeStyle = TINTA;
    g.lineWidth = 8;
    g.strokeRect(4, 4, 352, 172);
    g.setLineDash([8, 8]);
    g.beginPath();
    g.moveTo(270, 10);
    g.lineTo(270, 170);
    g.stroke();
    letrero(g, "PREMIO", 135, 112, 70, ROJO, TINTA, undefined, 240);
  });

const Boleto: React.FC = () => {
  const tex = useBoleto();
  return (
    <mesh position={[0, 0.06, 0.03]} rotation={[0, 0, 0.2]}>
      <planeGeometry args={[0.24, 0.12]} />
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} emissive="#ffd43b" emissiveIntensity={0.2} />
    </mesh>
  );
};

const CONFETI = (() => {
  const rnd = azar(23);
  const colores = [AMARILLO, "#ff6b6b", "#74c0fc", "#69db7c", "#ffffff"];
  return Array.from({ length: 60 }, () => ({
    x: (rnd() - 0.5) * 2.2,
    z: (rnd() - 0.5) * 1.2,
    y0: 2.2 + rnd() * 1.6,
    v: 0.5 + rnd() * 0.5,
    giro: rnd() * 6,
    c: colores[Math.floor(rnd() * colores.length)],
  }));
})();

const Confeti: React.FC<{ s: number }> = ({ s }) => (
  <group>
    {CONFETI.map((p, i) => {
      const y = p.y0 - ((s * p.v) % 3.4);
      return (
        <mesh key={i} position={[p.x + Math.sin(s * 2 + i) * 0.05, y < 0.01 ? 0.01 : y, p.z]} rotation={[p.giro + s * 3, p.giro, s * 2]}>
          <planeGeometry args={[0.05, 0.03]} />
          <meshBasicMaterial color={p.c} side={THREE.DoubleSide} />
        </mesh>
      );
    })}
  </group>
);

const Telon: React.FC = () => (
  <group position={[0, 0, -2.6]}>
    {Array.from({ length: 26 }, (_, i) => (
      <mesh key={i} receiveShadow position={[(i - 12.5) * 0.22, 2, (i % 2) * 0.08]}>
        <cylinderGeometry args={[0.13, 0.13, 4, 16]} />
        <meshStandardMaterial color={i % 2 ? "#a61e1e" : "#8b1515"} roughness={0.7} />
      </mesh>
    ))}
  </group>
);

const T_PREGUNTA = 1.6;
const T_RESPUESTA = 2.35;

const Loteria = () => {
  const s = useCurrentFrame() / 30;
  const piso = useDuela(4, true);
  const cam = camaraEn(
    [
      [0, { pos: [0, 1.4, 8.2], mira: [0, 0.98, 0.3], fov: 46 }],
      [DUR.q6 + 0.1, { pos: [0, 1.35, 7.6], mira: [0, 1.0, 0.3], fov: 46 }],
    ],
    s,
  );
  return (
    <>
      <Lienzo cam={cam} fondo="#1a0b2e" ambiente={0.22} luz={{ pos: [2, 6, 4], intensidad: 1.8 }} contorno={0.004}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[10, 8]} />
          <meshStandardMaterial map={piso} roughness={0.5} />
        </mesh>
        <Telon />
        <group position={[0, 0, -1.4]}>
          <Multitud filas={3} columnas={10} sep={0.5} semilla={4} apagar={() => true} />
        </group>
        <group position={[0, 0, 0.4]}>
          <Humanoide pose={CELEBRA} aspecto={GANADOR} enManoD={<Boleto />} />
        </group>
        <Confeti s={s} />
        <Reflector pos={[0, 5, 2.2]} objetivo={[0, 1, 0.4]} intensidad={80} />
      </Lienzo>
      <Velo alto={560} />
      <CentroSeguro top={300} gap={10}>
        <Etiqueta fondo={AMARILLO} size={46}>
          🎟️ es como preguntarle
        </Etiqueta>
        <Etiqueta fondo="#ffffff" size={46}>
          al ganador de la lotería
        </Etiqueta>
      </CentroSeguro>
      {s >= T_PREGUNTA ? (
        <div style={{ position: "absolute", left: 60, top: 560 }}>
          <Pop en={T_PREGUNTA}>
            <Globo cola="der">¿conviene jugar?</Globo>
          </Pop>
        </div>
      ) : null}
      {s >= T_RESPUESTA ? (
        <div style={{ position: "absolute", left: 500, top: 800 }}>
          <Pop en={T_RESPUESTA}>
            <Globo cola="izq" fondo="#69db7c">
              ¡Claro que sí!
            </Globo>
          </Pop>
        </div>
      ) : null}
      {s >= T_RESPUESTA ? (
        <CentroSeguro top={1150}>
          <Pop en={T_RESPUESTA + 0.2}>
            <Etiqueta fondo="#adb5bd" size={36}>
              🤐 los que perdieron no opinan
            </Etiqueta>
          </Pop>
        </CentroSeguro>
      ) : null}
      <Sfx src="pop.wav" at={Math.round(T_PREGUNTA * 30)} volume={0.25} />
      <Sfx src="ding.wav" at={Math.round(T_RESPUESTA * 30)} volume={0.3} />
    </>
  );
};

/** Globo de diálogo con cola hacia un lado. */
const Globo: React.FC<{ children: React.ReactNode; cola: "izq" | "der"; fondo?: string }> = ({ children, cola, fondo = "#ffffff" }) => (
  <div style={{ position: "relative" }}>
    <div
      style={{
        background: fondo,
        color: TINTA,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 40,
        borderRadius: 30,
        padding: "10px 26px",
        border: `6px solid ${TINTA}`,
        boxShadow: `8px 8px 0 ${TINTA}`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
    <div
      style={{
        position: "absolute",
        bottom: -26,
        [cola === "der" ? "right" : "left"]: 40,
        width: 0,
        height: 0,
        borderLeft: "18px solid transparent",
        borderRight: "18px solid transparent",
        borderTop: `30px solid ${TINTA}`,
      }}
    />
  </div>
);

/* ---------------- 7 · Cierre en bucle ---------------- */

const T_TERCO = 1.54;
const T_REGRESA = 2.45;

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 0.35;
  const cam = camaraEn([[0, CAM_CERCA], [T_REGRESA, CAM_CERCA], [fin, CAM_INICIO]], s);
  const titulo = suave((s - T_REGRESA) / 0.5);
  return (
    <>
      <SetDepa cam={cam} />
      <Velo alto={720} />
      <div style={{ opacity: titulo }}>
        <TituloGancho />
      </div>
      <div style={{ opacity: 1 - titulo }}>
        <CentroSeguro top={300} gap={14}>
          <Etiqueta fondo="#ff8787" size={54}>
            ❌ no copies el cereal
          </Etiqueta>
          {s >= T_TERCO ? (
            <Pop en={T_TERCO}>
              <Etiqueta fondo="#94d82d" size={58}>
                ✅ copia la terquedad
              </Etiqueta>
            </Pop>
          ) : null}
        </CentroSeguro>
      </div>
      <Sfx src="pop.wav" at={Math.round(T_TERCO * 30)} volume={0.3} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: casi quiebra, lo salvó el cereal", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Historia: 2008, colchones y deudas", voz: "q2", Comp: Historia, aire: 0 },
  { nombre: "3 Historia: armaron cereal a $40", voz: "q3", Comp: Armado, aire: 0 },
  { nombre: "4 Historia: $30,000 y aceptados", voz: "q4", Comp: Aceptados, aire: 0 },
  { nombre: "5 Concepto: sesgo de supervivencia", voz: "q5", Comp: Sesgo, aire: 0 },
  { nombre: "6 Analogía: ganador de la lotería", voz: "q6", Comp: Loteria, aire: 0 },
  { nombre: "7 Cierre en bucle", voz: "q7", Comp: Final, aire: 12 },
];

export const TOTAL_FUND3 = linea(S, ESCENAS).total;

export const AirbnbCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />;

export { SetDepa, CajaCereal, Cartel, CAM_INICIO as CAM_AIRBNB };
