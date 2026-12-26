import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { camaraEn } from "../../kit/three/Camara";
import { LienzoCine, mano, colorSol } from "../../kit/three/Cine";
import { useTexLetras } from "../../kit/three/Utileria";
import { azar } from "../../kit/three/Espacio";
import { clipPasaPagina, geoPagina, pistaGiro, pistaNum, pistaPos, useMezclador } from "../../kit/three/Animacion";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import { NITIDA } from "../errores/Cohete";
import duraciones from "../../voz-duraciones.json";

// Mitos de la IA #1 · "La IA no sabe cosas: adivina la siguiente palabra".
// Un modelo de lenguaje predice, palabra por palabra (en realidad, por pedacitos llamados tokens), cuál es la continuación
// más probable según el texto con que lo entrenaron; no consulta una lista de datos verdaderos. Los porcentajes del gancho
// son un ejemplo simplificado.
// Ejemplo real: Meta presentó Galactica (15 nov 2022), un modelo de lenguaje para escribir ciencia; generaba artículos con
// tono experto pero con datos y referencias inventados, y Meta retiró la demo pública a los tres días (17 nov 2022).
// Fuente: MIT Technology Review, "Why Meta's latest large language model survived only three days online" (nov 2022).
// "Leyó más de lo que leerías en mil vidas": los modelos actuales se entrenan con billones de tokens (p. ej., 15 billones
// en Llama 3, 2024); una persona que lee mucho no pasa de unos cientos de millones de palabras en toda su vida.
// Hecho con Three.js (LienzoCine con la lente nítida + «threejs-animation») y textos 2D. Voz VoxCPM2 local (voz "C").
// Zona segura: x 48–888 · y 288–1248. Número de la serie solo en el video (chip chico), no en la miniatura.

const S = "mit1" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const VIOLETA = "#5f3dc4";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, peso = 800, fuente = "Poppins") => {
  g.fillStyle = color;
  g.font = `${peso} ${size}px "${fuente}"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};

/* ================= Fichas de palabras ================= */

const Ficha: React.FC<{ t: string; color: string; tinta?: string; ancho?: number; pos?: [number, number, number] }> = ({
  t,
  color,
  tinta = "#14110f",
  ancho = 0.9,
  pos = [0, 0, 0],
}) => {
  const tex = useTexLetras(512, 192, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 512, 192);
    texto(g, t, 256, 100, t.length > 6 ? 84 : 100, tinta, 800);
  });
  return (
    <group position={pos}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[ancho, 0.34, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.061]}>
        <planeGeometry args={[ancho * 0.96, 0.32]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
    </group>
  );
};

/** Escena del gancho: "El cielo es ___" y tres candidatas con su barra de probabilidad (ejemplo simplificado). */
const CANDIDATAS = [
  { t: "azul", p: 0.71, color: "#ffd43b" },
  { t: "gris", p: 0.12, color: "#a5d8ff" },
  { t: "bonito", p: 0.08, color: "#ffc9c9" },
];

const Barra: React.FC<{ x: number; p: number; color: string; s: number; k: number }> = ({ x, p, color, s, k }) => {
  const ref = useRef<THREE.Group>(null);
  const alto = 1.3 * p + 0.05;
  const clip = useMemo(() => [new THREE.AnimationClip("sube", 1.2, [pistaNum(".scale[y]", [0, 1.0 + k * 0.1], [0.75, 1])])], [k]);
  useMezclador(ref, clip, s);
  const tex = useTexLetras(256, 128, (g) => {
    g.fillStyle = "rgba(20,16,40,0.85)";
    g.beginPath();
    g.roundRect(8, 10, 240, 108, 24);
    g.fill();
    texto(g, `${Math.round(p * 100)}%`, 128, 66, 80, "#ffffff", 800, MONO);
  });
  return (
    <group position={[x, 0, 0]}>
      <group ref={ref}>
        <mesh castShadow receiveShadow position={[0, alto / 2, 0]}>
          <boxGeometry args={[0.56, alto, 0.36]} />
          <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.08} />
        </mesh>
      </group>
      <mesh position={[0, 0.2, 0.21]}>
        <planeGeometry args={[0.6, 0.3]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

const Prediccion: React.FC<{ s: number; vuela: number }> = ({ s, vuela }) => {
  const azul = useRef<THREE.Group>(null);
  const xs = [-0.85, 0, 0.85];
  const clip = useMemo(
    () => [
      new THREE.AnimationClip("vuela", vuela + 0.9, [
        pistaPos("", [0, vuela, vuela + 0.7], [
          [xs[0], 1.3 * 0.71 + 0.25, 0],
          [xs[0], 1.3 * 0.71 + 0.25, 0],
          [0.96, 1.76, 0.05],
        ]),
        pistaGiro("", new THREE.Vector3(0, 0, 1), [0, vuela, vuela + 0.35, vuela + 0.7], [0, 0, 12, 0]),
      ]),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vuela],
  );
  useMezclador(azul, clip, s);
  return (
    <group>
      <mesh receiveShadow position={[0, -0.02, 0]}>
        <boxGeometry args={[12, 0.04, 8]} />
        <meshStandardMaterial color="#2b1d6e" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 3, -1.2]}>
        <boxGeometry args={[12, 7, 0.1]} />
        <meshStandardMaterial color="#3b2a8f" roughness={0.8} />
      </mesh>
      {/* la frase arriba, con el hueco que la IA tiene que llenar */}
      <Ficha t="El" color="#ffffff" ancho={0.45} pos={[-1.135, 1.76, 0]} />
      <Ficha t="cielo" color="#ffffff" ancho={0.78} pos={[-0.44, 1.76, 0]} />
      <Ficha t="es" color="#ffffff" ancho={0.45} pos={[0.255, 1.76, 0]} />
      <mesh position={[0.96, 1.76, -0.02]}>
        <boxGeometry args={[0.82, 0.34, 0.04]} />
        <meshStandardMaterial color="#1b1250" roughness={0.6} />
      </mesh>
      {CANDIDATAS.map((c, k) => (
        <Barra key={c.t} x={xs[k]} p={c.p} color={c.color} s={s} k={k} />
      ))}
      <group ref={azul}>
        <Ficha t="azul" color="#ffd43b" ancho={0.78} />
      </group>
      <Ficha t="gris" color="#a5d8ff" ancho={0.78} pos={[xs[1], 1.3 * 0.12 + 0.25, 0]} />
      <Ficha t="bonito" color="#ffc9c9" ancho={0.78} pos={[xs[2], 1.3 * 0.08 + 0.25, 0]} />
    </group>
  );
};

export const LienzoPrediccion: React.FC<{ s: number; vuela: number }> = ({ s, vuela }) => {
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [0.25, 1.4, 8.2], mira: [0, 0.6, 0], fov: 40 }],
        [6, { pos: [0.1, 1.35, 7.8], mira: [0, 0.6, 0], fov: 40 }],
      ],
      s,
    ),
    s,
    0.3,
  );
  return (
    <LienzoCine
      cam={cam}
      fondo="#1b1250"
      sol={{ pos: [2.5, 5, 4], color: colorSol(35), intensidad: 4, caja: 5 }}
      cielo={{ arriba: "#ffe8cc", abajo: "#2b1d6e", intensidad: 0.5 }}
      ambiente={0.3}
      lente={NITIDA}
    >
      <Prediccion s={s} vuela={vuela} />
    </LienzoCine>
  );
};

/* ================= 2 · El teclado del celular ================= */

const dibujaPantalla = (g: CanvasRenderingContext2D, escrito: string, elegido: boolean) => {
  const W = 540;
  const H = 1100;
  g.fillStyle = "#f1f3f5";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1c7ed6";
  g.fillRect(0, 0, W, 120);
  texto(g, "Mensajes", W / 2, 72, 40, "#ffffff", 800);
  // burbuja recibida
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(30, 170, 330, 90, 30);
  g.fill();
  texto(g, "¿Qué tal, abuelo?", 195, 215, 30, "#212529", 600);
  // caja de texto con lo escrito
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(24, 560, W - 48, 96, 48);
  g.fill();
  g.strokeStyle = "#1c7ed6";
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = "#212529";
  g.font = `700 46px "Poppins"`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(escrito, 56, 609);
  const w = g.measureText(escrito).width;
  g.fillStyle = "#1c7ed6";
  g.fillRect(60 + w, 584, 5, 50);
  // barra de sugerencias
  g.fillStyle = "#dee2e6";
  g.fillRect(0, 680, W, 100);
  const sug = ["noches", "días", "tardes"];
  sug.forEach((t, i) => {
    const x = W / 6 + (i * W) / 3;
    if (t === "días") {
      g.fillStyle = elegido ? "#1c7ed6" : "#ffd43b";
      g.beginPath();
      g.roundRect(x - 80, 694, 160, 72, 20);
      g.fill();
    }
    texto(g, t, x, 731, 40, t === "días" && elegido ? "#ffffff" : "#212529", t === "días" ? 800 : 600);
  });
  // teclado
  g.fillStyle = "#ced4da";
  g.fillRect(0, 780, W, H - 780);
  const filas = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
  filas.forEach((f, r) => {
    const kw = W / 10.4;
    const x0 = (W - f.length * kw) / 2;
    f.split("").forEach((c, i) => {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.roundRect(x0 + i * kw + 4, 800 + r * 88, kw - 8, 76, 10);
      g.fill();
      texto(g, c, x0 + i * kw + kw / 2, 838 + r * 88, 34, "#212529", 600);
    });
  });
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(130, 1068 - 4, 280, 30, 10);
  g.fill();
};

const Celular: React.FC<{ s: number; elige: number }> = ({ s, elige }) => {
  const cuerpo = useRef<THREE.Group>(null);
  const antes = useTexLetras(540, 1100, (g) => dibujaPantalla(g, "Buenos", false));
  const despues = useTexLetras(540, 1100, (g) => dibujaPantalla(g, "Buenos días", true));
  const clip = useMemo(
    () => [
      new THREE.AnimationClip("gira", 4, [
        pistaGiro("", new THREE.Vector3(0, 1, 0), [0, 2, 4], [-16, -6, -10]),
      ]),
    ],
    [],
  );
  useMezclador(cuerpo, clip, s);
  const W = 1.0;
  const H = 2.04;
  const forma = useMemo(() => {
    const r = 0.14;
    const sh = new THREE.Shape();
    sh.moveTo(-W / 2 + r, -H / 2);
    sh.lineTo(W / 2 - r, -H / 2);
    sh.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    sh.lineTo(W / 2, H / 2 - r);
    sh.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2);
    sh.lineTo(-W / 2 + r, H / 2);
    sh.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r);
    sh.lineTo(-W / 2, -H / 2 + r);
    sh.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 10 });
    g.translate(0, 0, -0.04);
    return g;
  }, []);
  const toque = s > elige;
  return (
    <group>
      <mesh receiveShadow position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0b7285" roughness={0.6} />
      </mesh>
      <group ref={cuerpo} position={[0, 0, 0]}>
        <mesh geometry={forma} castShadow receiveShadow>
          <meshStandardMaterial color="#212529" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[W - 0.08, H - 0.1]} />
          <meshStandardMaterial map={toque ? despues : antes} emissiveMap={toque ? despues : antes} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.2} />
        </mesh>
        <mesh position={[0, H / 2 - 0.09, 0.07]}>
          <boxGeometry args={[0.22, 0.05, 0.01]} />
          <meshStandardMaterial color="#0b0d12" />
        </mesh>
        {[0.45, 0.25].map((y) => (
          <mesh key={y} castShadow position={[W / 2 + 0.03, y, 0]}>
            <boxGeometry args={[0.03, 0.14, 0.04]} />
            <meshStandardMaterial color="#343a40" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {/* toque en la sugerencia: onda que se abre */}
        {s > elige && s < elige + 0.5 ? (
          <mesh position={[0, -0.319, 0.075]} scale={0.6 + 1.6 * (s - elige)}>
            <ringGeometry args={[0.09, 0.11, 40]} />
            <meshBasicMaterial color="#1c7ed6" transparent opacity={1 - (s - elige) * 2} toneMapped={false} />
          </mesh>
        ) : null}
        {s > elige - 0.15 && s < elige + 0.1 ? (
          <mesh position={[0, -0.319, 0.075]}>
            <circleGeometry args={[0.07, 32]} />
            <meshBasicMaterial color="#1c7ed6" transparent opacity={0.4} toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

/* ================= 3 · Mil vidas de lectura ================= */

const FILAS = 25;
const COLS = 40;
const Libreros: React.FC<{ s: number; ola: number }> = ({ s, ola }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = FILAS * COLS;
  const LIBROS = 6;
  const datos = useMemo(() => {
    const r = azar(4);
    const cols = ["#c92a2a", "#1c3faa", "#2b8a3e", "#f59f00", "#5f3dc4", "#0b7285", "#e8590c"];
    return Array.from({ length: n * LIBROS }, (_, i) => ({
      pila: Math.floor(i / LIBROS),
      k: i % LIBROS,
      giro: (r() - 0.5) * 0.5,
      c: new THREE.Color(cols[Math.floor(r() * cols.length)]),
    }));
  }, [n]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    datos.forEach((d, i) => {
      const col = d.pila % COLS;
      const fil = Math.floor(d.pila / COLS);
      const x = (col - (COLS - 1) / 2) * 0.5;
      const z = -fil * 0.5;
      // la pila 0 (al frente, al centro) aparece primero; luego la ola hacia el fondo
      const dist = Math.hypot(col - (COLS - 1) / 2, fil) / 40;
      const k = d.pila === Math.floor((COLS - 1) / 2) ? 1 : suave((s - ola - dist * 1.6) / 0.3);
      o.position.set(x, 0.035 + d.k * 0.07, z);
      o.rotation.set(0, d.giro, 0);
      o.scale.setScalar(Math.max(0.0001, k));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, d.c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      <mesh receiveShadow position={[0, 0, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#5c2d12" roughness={0.7} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n * LIBROS]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.065, 0.24]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  );
};

/* ================= 4–5 · Galactica: el artículo inventado y los tres días ================= */

const dibujaArticulo = (g: CanvasRenderingContext2D) => {
  const W = 600;
  const H = 820;
  g.fillStyle = "#fdfcf7";
  g.fillRect(0, 0, W, H);
  g.fillStyle = VIOLETA;
  g.fillRect(0, 0, W, 70);
  texto(g, "GALACTICA · artículo generado", W / 2, 38, 28, "#ffffff", 800);
  texto(g, "Un estudio sobre la gravedad", W / 2, 130, 34, "#212529", 800);
  texto(g, "de los osos en el espacio", W / 2, 172, 34, "#212529", 800);
  texto(g, "Resumen", 90, 236, 24, "#495057", 800);
  g.fillStyle = "#adb5bd";
  for (let i = 0; i < 16; i++) {
    const y = 270 + i * 30;
    g.fillRect(50, y, i % 5 === 4 ? 320 : 500, 12);
  }
  texto(g, "E = mc² · ∂ψ/∂t = 0.73", W / 2, 770, 30, "#343a40", 700, MONO);
};

const Pagina: React.FC<{ i: number; dibuja: (g: CanvasRenderingContext2D) => void; en: number; s: number }> = ({ i, dibuja, en, s }) => {
  const tex = useTexLetras(420, 485, dibuja);
  const malla = useMemo(() => {
    const g = geoPagina(0.42, 0.485, 16, 0.004 * (4 - i));
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.12 });
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.93, 0.9, 0.84);");
    };
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }, [i, tex]);
  const ref = useMemo(() => ({ current: malla as THREE.Object3D }), [malla]);
  const clips = useMemo(() => [clipPasaPagina(0.5)], []);
  useMezclador(ref, clips, s - en);
  return <primitive object={malla} />;
};

const hojaDia = (n: number) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 420, 485);
  g.fillStyle = ROJO;
  g.fillRect(0, 0, 420, 110);
  texto(g, "NOVIEMBRE 2022", 210, 60, 38, "#ffffff", 900);
  texto(g, `${n}`, 210, 280, 230, "#212529", 900);
  texto(g, `día ${n - 14}`, 210, 430, 40, "#868e96", 700);
};

const Calendario: React.FC<{ s: number; pasa: [number, number] }> = ({ s, pasa }) => {
  const ALFA = 16;
  const a = THREE.MathUtils.degToRad(ALFA);
  const alto = 0.485 * Math.cos(a) + 0.02;
  const L = alto / Math.cos(a);
  const paginas = [
    { dibuja: hojaDia(15), en: pasa[0] },
    { dibuja: hojaDia(16), en: pasa[1] },
    { dibuja: hojaDia(17), en: Infinity },
  ];
  return (
    <group>
      {[1, -1].map((lado) => (
        <mesh key={lado} castShadow receiveShadow position={[0, alto / 2, lado * (alto / 2) * Math.tan(a) - lado * 0.01 * Math.cos(a)]} rotation={[lado * -a, 0, 0]}>
          <boxGeometry args={[0.45, L, 0.01]} />
          <meshStandardMaterial color="#343a40" roughness={0.7} />
        </mesh>
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <mesh key={k} castShadow position={[-0.18 + k * 0.045, alto + 0.005, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.016, 0.003, 8, 20]} />
          <meshStandardMaterial color="#ced4da" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      <group position={[0, alto, 0.008]}>
        {paginas.map((p, i) => (
          <Pagina key={i} i={i} dibuja={p.dibuja} en={p.en} s={s} />
        ))}
      </group>
    </group>
  );
};

const Articulo: React.FC<{ s: number; sello: number | null }> = ({ s, sello }) => {
  const tex = useTexLetras(600, 820, dibujaArticulo);
  const texSello = useTexLetras(512, 160, (g) => {
    g.strokeStyle = ROJO;
    g.lineWidth = 14;
    g.strokeRect(10, 10, 492, 140);
    texto(g, "INVENTADO", 256, 84, 92, ROJO, 900);
  });
  const sel = useRef<THREE.Group>(null);
  const clip = useMemo(
    () => [
      new THREE.AnimationClip("sella", 1.2, [
        pistaPos("", [0, 0.25, 0.4, 0.9], [
          [0.05, 0.9, 0.0],
          [0.05, 0.08, 0.0],
          [0.05, 0.12, 0.0],
          [0.6, 1.2, -0.2],
        ]),
      ]),
    ],
    [],
  );
  useMezclador(sel, clip, sello === null ? -1 : s - sello);
  const marca = sello !== null && s > sello + 0.25;
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0.06]}>
        <planeGeometry args={[0.6, 0.82]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      {marca ? (
        <mesh position={[0.0, 0.005, 0.06]} rotation={[-Math.PI / 2, 0, 0.18]}>
          <planeGeometry args={[0.44, 0.1375]} />
          <meshBasicMaterial map={texSello} transparent toneMapped={false} />
        </mesh>
      ) : null}
      {sello !== null ? (
        <group ref={sel}>
          <mesh castShadow position={[0, 0.03, 0]}>
            <boxGeometry args={[0.2, 0.05, 0.12]} />
            <meshStandardMaterial color={ROJO} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.1, 16]} />
            <meshStandardMaterial color="#7a4a24" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.05, 20, 14]} />
            <meshStandardMaterial color="#7a4a24" roughness={0.6} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

const Escritorio: React.FC<{ s: number; sello: number | null; pasa: [number, number] | null }> = ({ s, sello, pasa }) => (
  <group>
    <mesh receiveShadow position={[0, -0.03, 0]}>
      <boxGeometry args={[6, 0.06, 6]} />
      <meshStandardMaterial color="#8a4b20" roughness={0.55} />
    </mesh>
    <group position={[0, 0, 0.15]}>
      <Articulo s={s} sello={sello} />
    </group>
    {pasa ? (
      <group position={[0.02, 0, -0.62]}>
        <Calendario s={s} pasa={pasa} />
      </group>
    ) : null}
  </group>
);

/* ================= Escenas ================= */

const Chip: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 300, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: VIOLETA, padding: "6px 14px", borderRadius: 10, border: "3px solid #14110f" }}>
    Mito #1
  </div>
);

const Fuente: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1205 }) => (
  <CentroSeguro top={top}>
    <div style={{ fontFamily: MONO, fontSize: 25, color: "#f1f3f5", background: "rgba(8,10,16,0.72)", padding: "6px 14px", borderRadius: 8 }}>{children}</div>
  </CentroSeguro>
);

const TituloGancho: React.FC = () => (
  <CentroSeguro top={330}>
    <Etiqueta fondo="#ffffff" size={46}>
      la IA no sabe nada
    </Etiqueta>
    <div style={{ height: 10 }} />
    <Etiqueta fondo={C.yellow} size={50}>
      solo adivina la siguiente palabra
    </Etiqueta>
  </CentroSeguro>
);

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoPrediccion s={s} vuela={2.4} />
      <Velo alto={600} />
      <Chip />
      <TituloGancho />
      <Velo alto={340} abajo />
      <Fuente top={1180}>Ejemplo simplificado</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.3} />
      <Sfx src="pop.wav" at={Math.round(3.1 * 30)} volume={0.3} />
    </>
  );
};

const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const elige = Math.min(3.0, DUR.q2 - 0.6);
  const cam = mano(camaraEn([[0, { pos: [0.3, 0.0, 7.0], mira: [0, -0.3, 0], fov: 40 }], [DUR.q2, { pos: [0.15, -0.05, 6.7], mira: [0, -0.3, 0], fov: 40 }]], s), s, 0.3);
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#0b4a5e"
        sol={{ pos: [2, 3, 4], color: colorSol(35), intensidad: 4, caja: 3 }}
        cielo={{ arriba: "#ffe8cc", abajo: "#0b4a5e", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
      >
        <Celular s={s} elige={elige} />
      </LienzoCine>
      <Velo alto={460} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={46}>
          📱 como el teclado de tu celular
        </Etiqueta>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="tick.wav" at={Math.round(elige * 30)} volume={0.35} />
    </>
  );
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const ola = 1.9;
  const cam = mano(
    camaraEn(
      [
        [0, { pos: [-0.25, 0.75, 1.6], mira: [-0.25, 0.15, 0], fov: 40 }],
        [ola, { pos: [-0.2, 0.9, 1.9], mira: [-0.2, 0.15, -0.4], fov: 40 }],
        [ola + 2.4, { pos: [0.0, 6.5, 4.5], mira: [0, 0, -7.5], fov: 40 }],
        [DUR.q3, { pos: [0.0, 6.8, 4.8], mira: [0, 0, -7.6], fov: 40 }],
      ],
      s,
    ),
    s,
    0.25,
  );
  const mil = Math.round(1 + 999 * suave((s - ola) / 2.2));
  return (
    <>
      <LienzoCine
        cam={cam}
        fondo="#2b1408"
        sol={{ pos: [3, 8, 6], color: colorSol(32), intensidad: 4, caja: 14, centro: [0, 0, -6] }}
        cielo={{ arriba: "#ffe8cc", abajo: "#3b1d0b", intensidad: 0.5 }}
        ambiente={0.3}
        lente={NITIDA}
        lejos={60}
      >
        <Libreros s={s} ola={ola} />
      </LienzoCine>
      <Velo alto={620} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={C.yellow} size={54}>
          modelo de lenguaje
        </Etiqueta>
        <div style={{ height: 14 }} />
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 64, color: "#ffffff", textShadow: "0 4px 14px #000" }}>
          {mil === 1 ? "1 vida" : `${mil.toLocaleString("en-US")} vidas`} leyendo
        </div>
        <div style={{ height: 10 }} />
        <Pop en={Math.min(3.7, DUR.q3 - 1.6)}>
          <Etiqueta fondo="#ffffff" size={36}>
            aprendió qué palabra suele seguir
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={300} abajo />
      <Sfx src="whoosh.wav" at={Math.round(ola * 30)} volume={0.3} />
    </>
  );
};

const camEscritorio = (s: number, d: number) =>
  mano(
    camaraEn(
      [
        [0, { pos: [0.02, 1.9, 1.0], mira: [0.02, 0, 0.08], fov: 40 }],
        [d, { pos: [0.02, 1.8, 0.96], mira: [0.02, 0, 0.08], fov: 40 }],
      ],
      s,
    ),
    s,
    0.2,
  );

const LienzoEscritorio: React.FC<{ s: number; cam: ReturnType<typeof camaraEn>; sello: number | null; pasa: [number, number] | null }> = ({ s, cam, sello, pasa }) => (
  <LienzoCine
    cam={cam}
    fondo="#1a0f0a"
    sol={{ pos: [1.2, 2.5, 1.5], color: colorSol(30), intensidad: 4, caja: 2 }}
    cielo={{ arriba: "#ffe8cc", abajo: "#3b1d0b", intensidad: 0.55 }}
    ambiente={0.3}
    lente={NITIDA}
  >
    <Escritorio s={s} sello={sello} pasa={pasa} />
  </LienzoCine>
);

const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <LienzoEscritorio s={s} cam={camEscritorio(s, DUR.q4)} sello={null} pasa={null} />
      <Velo alto={560} />
      <CentroSeguro top={310}>
        <Etiqueta fondo="#ffffff" size={46}>
          Meta · Galactica · 2022
        </Etiqueta>
        <div style={{ height: 10 }} />
        <Pop en={2.7}>
          <Etiqueta fondo={VIOLETA} size={42}>
            <span style={{ color: "#ffffff" }}>una IA para escribir ciencia</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Fuente>Fuente: MIT Technology Review (nov 2022)</Fuente>
      <Sfx src="whoosh.wav" at={0} volume={0.25} />
    </>
  );
};

const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const sello = 1.1;
  const p1 = Math.min(1.75, DUR.q5 - 1.6);
  const p2 = p1 + 0.55;
  const cambia = p2;
  return (
    <>
      <LienzoEscritorio
        s={s}
        cam={mano(
          camaraEn(
            [
              [0, { pos: [0.02, 1.8, 0.96], mira: [0.02, 0, 0.08], fov: 40 }],
              [p1 - 0.45, { pos: [0.02, 1.76, 0.94], mira: [0.02, 0, 0.08], fov: 40 }],
              [p1 - 0.05, { pos: [0.02, 0.62, 1.45], mira: [0.02, 0.27, -0.62], fov: 40 }],
              [DUR.q5, { pos: [0.02, 0.6, 1.38], mira: [0.02, 0.27, -0.62], fov: 40 }],
            ],
            s,
          ),
          s,
          0.2,
        )}
        sello={sello}
        pasa={[p1, p2]}
      />
      <Velo alto={600} />
      <CentroSeguro top={310}>
        {s < cambia ? (
          <>
            <Etiqueta fondo="#ffffff" size={44}>
              sonaba experta…
            </Etiqueta>
            <div style={{ height: 10 }} />
            <Pop en={sello + 0.25}>
              <Etiqueta fondo={ROJO} size={44}>
                <span style={{ color: "#ffffff" }}>pero inventaba datos</span>
              </Etiqueta>
            </Pop>
          </>
        ) : (
          <>
            <Etiqueta fondo="#ffffff" size={44}>
              la retiraron en
            </Etiqueta>
            <Grande size={130} color={C.yellow}>
              3 días
            </Grande>
          </>
        )}
      </CentroSeguro>
      <Velo alto={340} abajo />
      <Sfx src="boom.wav" at={Math.round((sello + 0.25) * 30)} volume={0.25} />
      <Sfx src="whoosh.wav" at={Math.round(p1 * 30)} volume={0.2} />
      <Sfx src="whoosh.wav" at={Math.round(p2 * 30)} volume={0.2} />
      <Sfx src="ding.wav" at={Math.round((cambia + 0.5) * 30)} volume={0.3} />
    </>
  );
};

const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q6 + 6 / 30;
  const vuelta = suave((s - (fin - 0.7)) / 0.5);
  return (
    <>
      <LienzoPrediccion s={0} vuela={2.4} />
      <Velo alto={600} />
      <div style={{ opacity: vuelta }}>
        <Chip />
        <TituloGancho />
      </div>
      <Velo alto={340} abajo />
      <div style={{ opacity: vuelta }}>
        <Fuente top={1180}>Ejemplo simplificado</Fuente>
      </div>
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho: adivina la siguiente palabra", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía: el teclado del celular", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto: modelo de lenguaje, mil vidas leyendo", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo: Galactica (Meta, 2022)", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo: inventaba datos, retirada en 3 días", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q6", Comp: Final, aire: 6 },
];

export const TOTAL_MIT1 = linea(S, ESCENAS).total;

export const SiguientePalabraCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-curious.wav" />;
