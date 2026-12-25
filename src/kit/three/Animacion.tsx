import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Animación con el sistema de three.js (AnimationClip + KeyframeTrack + AnimationMixer), esqueletos (SkinnedMesh + Bone)
// y morph targets, como enseña la skill «threejs-animation» (CloudAI-X/threejs-skills, MIT, three.js r188).
// Adaptación a Remotion: nunca se usa un reloj ni mixer.update(delta) en tiempo real; cada cuadro llama
// mixer.setTime(t), así la pose depende solo del tiempo y el render puede ir en cualquier orden.
// Reglas de la skill que se respetan: valores = tiempos × tamaño del valor; el mixer escribe primero y los ajustes
// manuales van después; las mallas con esqueleto llevan frustumCulled = false (su esfera no sigue la pose).

export type Pista = THREE.KeyframeTrack;

/** Giro por claves (grados) alrededor de un eje: QuaternionKeyframeTrack con interpolación suave. */
export const pistaGiro = (nombre: string, eje: THREE.Vector3, tiempos: number[], grados: number[]) => {
  const q = new THREE.Quaternion();
  const v: number[] = [];
  for (const g of grados) {
    q.setFromAxisAngle(eje, THREE.MathUtils.degToRad(g));
    v.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nombre}.quaternion`, tiempos, v);
};

/** Posición por claves: VectorKeyframeTrack con curva suave (InterpolateSmooth). */
export const pistaPos = (nombre: string, tiempos: number[], puntos: [number, number, number][]) => {
  const p = new THREE.VectorKeyframeTrack(`${nombre}.position`, tiempos, puntos.flat());
  p.setInterpolation(THREE.InterpolateSmooth);
  return p;
};

/** Escala uniforme por claves. */
export const pistaEscala = (nombre: string, tiempos: number[], valores: number[]) =>
  new THREE.VectorKeyframeTrack(`${nombre}.scale`, tiempos, valores.flatMap((s) => [s, s, s]));

/** Un número cualquiera (morph target, opacidad…) por claves. */
export const pistaNum = (ruta: string, tiempos: number[], valores: number[], suave = true) => {
  const p = new THREE.NumberKeyframeTrack(ruta, tiempos, valores);
  if (suave) p.setInterpolation(THREE.InterpolateSmooth);
  return p;
};

/**
 * Conecta un AnimationMixer a `raiz` y lo pone en el instante `t` en cada cuadro.
 * `clips`: clips a reproducir; `pesos`: peso de cada clip en este instante (mezcla/crossfade sin estado);
 * `desfase`: segundos que se adelanta (o retrasa) cada clip.
 */
export const useMezclador = (
  raiz: React.RefObject<THREE.Object3D | null>,
  clips: THREE.AnimationClip[],
  t: number,
  pesos?: number[],
  desfase?: number[],
) => {
  const mixer = useRef<THREE.AnimationMixer | null>(null);
  const acciones = useRef<THREE.AnimationAction[]>([]);
  useLayoutEffect(() => {
    if (!raiz.current) return;
    const m = new THREE.AnimationMixer(raiz.current);
    acciones.current = clips.map((c) => {
      const a = m.clipAction(c);
      a.setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = true;
      a.play();
      return a;
    });
    mixer.current = m;
    return () => {
      m.stopAllAction();
      m.uncacheRoot(raiz.current!);
      mixer.current = null;
    };
  }, [clips, raiz]);
  useLayoutEffect(() => {
    const m = mixer.current;
    if (!m) return;
    acciones.current.forEach((a, i) => {
      a.enabled = true;
      a.setEffectiveWeight(pesos?.[i] ?? 1);
      a.time = Math.max(0, Math.min(a.getClip().duration, t + (desfase?.[i] ?? 0)));
    });
    m.update(0);
  });
};

/* ---------------- Hélice de ADN con esqueleto ---------------- */

const HUESOS = 14;

/** Geometría de doble hélice a lo largo de +Y (0..alto), con índices y pesos de huesos para un esqueleto en cadena. */
const geoADN = (alto: number, radio: number, vueltas: number) => {
  const partes: THREE.BufferGeometry[] = [];
  const colores: THREE.Color[] = [];
  const N = 160;
  for (const fase of [0, Math.PI]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= N; i++) {
      const y = (i / N) * alto;
      const a = (i / N) * vueltas * Math.PI * 2 + fase;
      pts.push(new THREE.Vector3(Math.cos(a) * radio, y, Math.sin(a) * radio));
    }
    partes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, radio * 0.11, 10, false));
    colores.push(new THREE.Color(fase === 0 ? "#1c7ed6" : "#e8590c"));
  }
  const peld = Math.round(vueltas * 10);
  const tonos = ["#40c057", "#fab005", "#e03131", "#7048e8"];
  for (let i = 0; i < peld; i++) {
    const y = ((i + 0.5) / peld) * alto;
    const a = ((i + 0.5) / peld) * vueltas * Math.PI * 2;
    const g = new THREE.CylinderGeometry(radio * 0.06, radio * 0.06, radio * 2, 8);
    g.rotateZ(Math.PI / 2);
    g.rotateY(-a);
    g.translate(0, y, 0);
    partes.push(g);
    colores.push(new THREE.Color(tonos[i % 4]));
  }
  // une todo en una sola geometría con color por vértice
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  let base = 0;
  partes.forEach((g, k) => {
    const gi = g.index ? g : g;
    const P = gi.attributes.position;
    const Nn = gi.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i));
      nor.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i));
      col.push(colores[k].r, colores[k].g, colores[k].b);
    }
    const I = gi.index!;
    for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + base);
    base += P.count;
    g.dispose();
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  // piel: cada vértice entre los dos huesos más cercanos de la cadena
  const si: number[] = [];
  const sw: number[] = [];
  const paso = alto / (HUESOS - 1);
  for (let i = 0; i < pos.length / 3; i++) {
    const y = pos[i * 3 + 1];
    const f = Math.max(0, Math.min(HUESOS - 1.0001, y / paso));
    const a = Math.floor(f);
    const w = f - a;
    si.push(a, Math.min(a + 1, HUESOS - 1), 0, 0);
    sw.push(1 - w, w, 0, 0);
  }
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  return { geo, paso };
};

/**
 * Clips de la hélice, ambos periódicos (duran `periodo` y empatan al final, para el bucle):
 * "giro" gira la raíz una vuelta completa; "ola" curva la cadena de huesos como una cuerda viva.
 */
export const clipsADN = (periodo: number) => {
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);
  const T8 = Array.from({ length: 9 }, (_, k) => (k / 8) * periodo);
  const giro = new THREE.AnimationClip("giro", periodo, [pistaGiro("", Y, T8, T8.map((_, k) => k * 45))]);
  const ola: Pista[] = [];
  const F = Array.from({ length: 17 }, (_, k) => (k / 16) * periodo);
  for (let i = 1; i < HUESOS; i++)
    ola.push(pistaGiro(`h${i}`, Z, F, F.map((t) => 3.2 * Math.sin((t / periodo) * Math.PI * 4 + i * 0.55))));
  return [giro, new THREE.AnimationClip("ola", periodo, ola)];
};

/** Doble hélice con esqueleto. Se anima con `useMezclador(ref, clipsADN(P), t mod P, [1, pesoOla])`. */
export const ADN = React.forwardRef<THREE.Group, { alto?: number; radio?: number; vueltas?: number; brillo?: number }>(
  ({ alto = 6, radio = 0.55, vueltas = 3.2, brillo = 0.25 }, ref) => {
    const malla = useMemo(() => {
      const { geo, paso } = geoADN(alto, radio, vueltas);
      const huesos: THREE.Bone[] = [];
      for (let i = 0; i < HUESOS; i++) {
        const b = new THREE.Bone();
        b.name = `h${i}`;
        b.position.y = i === 0 ? 0 : paso;
        if (i > 0) huesos[i - 1].add(b);
        huesos.push(b);
      }
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.1,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0,
      });
      mat.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>\n totalEmissiveRadiance = diffuseColor.rgb * ${brillo.toFixed(3)};`,
        );
      };
      const m = new THREE.SkinnedMesh(geo, mat);
      m.add(huesos[0]);
      m.updateMatrixWorld(true);
      m.bind(new THREE.Skeleton(huesos));
      m.castShadow = true;
      m.frustumCulled = false;
      return m;
    }, [alto, radio, vueltas, brillo]);
    return (
      <group ref={ref}>
        <primitive object={malla} />
      </group>
    );
  },
);
ADN.displayName = "ADN";

/* ---------------- Hoja de calendario con morph targets (pasa la página) ---------------- */

const PASOS = 6;

/**
 * Página que cuelga de la bisagra (y = 0) y baja `largo` metros por la cara frontal de un calendario de escritorio
 * inclinada `alfa` grados. Lleva PASOS morph targets: la página girando sobre la bisagra hasta caer por la cara de atrás,
 * con un leve rizo (la punta va adelantada). `capa` separa las hojas para que no se encimen.
 */
export const geoPagina = (ancho: number, largo: number, alfa: number, capa: number) => {
  const g = new THREE.PlaneGeometry(ancho, largo, 6, 24);
  g.translate(0, -largo / 2, 0);
  const base = g.attributes.position;
  const pose = (phiGrados: number, k: number) => {
    const out: number[] = [];
    const rizo = 28 * Math.sin(k * Math.PI);
    for (let i = 0; i < base.count; i++) {
      const x = base.getX(i);
      const d = -base.getY(i);
      const u = d / largo;
      const phi = THREE.MathUtils.degToRad(phiGrados + rizo * (u - 0.5));
      // separación de la hoja: delante en la cara frontal, detrás en la de atrás
      const sep = k < 0.5 ? capa : -capa;
      out.push(x, -d * Math.cos(phi), d * Math.sin(phi) + sep);
    }
    return out;
  };
  const posBase = pose(alfa, 0);
  base.array.set(posBase);
  base.needsUpdate = true;
  g.computeVertexNormals();
  const pos: THREE.Float32BufferAttribute[] = [];
  const nor: THREE.Float32BufferAttribute[] = [];
  for (let j = 1; j <= PASOS; j++) {
    const k = j / PASOS;
    const phi = alfa + k * (360 - 2 * alfa);
    const t = new THREE.BufferGeometry();
    t.setAttribute("position", new THREE.Float32BufferAttribute(pose(phi, k), 3));
    t.setIndex(g.index);
    t.computeVertexNormals();
    pos.push(t.attributes.position as THREE.Float32BufferAttribute);
    nor.push(t.attributes.normal as THREE.Float32BufferAttribute);
  }
  g.morphAttributes.position = pos;
  g.morphAttributes.normal = nor;
  return g;
};

/** Clip "pasa": muestrea el avance 0→1 en NumberKeyframeTracks, una por morph target (influencias de dos vecinos). */
export const clipPasaPagina = (dur: number) => {
  const N = 4 * PASOS + 1;
  const tiempos = Array.from({ length: N }, (_, i) => (i / (N - 1)) * dur);
  const pistas: Pista[] = [];
  for (let j = 1; j <= PASOS; j++) {
    const v = tiempos.map((t) => {
      const e = t / dur;
      const p = e * e * (3 - 2 * e) * PASOS;
      return Math.max(0, 1 - Math.abs(p - j));
    });
    pistas.push(new THREE.NumberKeyframeTrack(`.morphTargetInfluences[${j - 1}]`, tiempos, v));
  }
  return new THREE.AnimationClip("pasa", dur, pistas);
};
