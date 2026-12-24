import React, { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Ambiente } from "./Lienzo";
import type { V3 } from "./Humanoide";

// Lienzo "de cine": la misma escena 3D, filmada a través de una lente.
// Basado en la skill «threejs-cinematic-scenes» de Michael Heina (MIT,
// github.com/michaelheina/threejs-cinematic-skill-for-agents): HDR en media precisión con MSAA ×4 → desenfoque por
// profundidad con bokeh ovalado y bordes suaves → bloom en cadena de mips → pasada de película (distorsión de barril,
// aberración cromática, halación, curva Hable, etalonaje "luz cálida / sombras frías", viñeta y grano de película).
// Luz de hora dorada (sol bajo, color según su altura), bruma y cámara en mano. Todo es función pura del tiempo.

const W = 1080;
const H = 1920;

export type CamaraCine = { pos: V3; mira: V3; fov?: number; roll?: number };

/** Cámara en mano (operador): senos lentos sin relación + temblor; ±5 cm, mirada 0.42 %, giro 0.2° × fuerza. */
export const mano = (cam: CamaraCine, s: number, fuerza = 1): CamaraCine => {
  const n = (a: number, b: number, c: number) =>
    Math.sin(s * a + c) * 0.6 + Math.sin(s * b + c * 1.7) * 0.4;
  const d = Math.hypot(cam.mira[0] - cam.pos[0], cam.mira[1] - cam.pos[1], cam.mira[2] - cam.pos[2]);
  const m = 0.0042 * d * fuerza;
  return {
    ...cam,
    pos: [
      cam.pos[0] + 0.05 * fuerza * n(0.71, 1.93, 0.3),
      cam.pos[1] + 0.05 * fuerza * n(0.53, 1.37, 1.1),
      cam.pos[2] + 0.04 * fuerza * n(0.61, 1.71, 2.3),
    ],
    mira: [cam.mira[0] + m * n(0.43, 1.13, 4.1), cam.mira[1] + m * n(0.37, 1.29, 5.3), cam.mira[2]],
    roll: (cam.roll ?? 0) + ((0.2 * Math.PI) / 180) * fuerza * n(0.29, 0.83, 6.7),
  };
};

/** Color del sol según su altura (transmitancia de la atmósfera): 13° ≈ (1, .76, .47) · 34° ≈ (1, .93, .80). */
export const colorSol = (grados: number) => {
  const k = Math.max(0, Math.min(1, (grados - 13) / 21));
  const g = 0.76 + (0.93 - 0.76) * k;
  const b = 0.47 + (0.8 - 0.47) * k;
  return new THREE.Color(1, g, b);
};

/** Posición del sol a partir de azimut (0 = desde +Z, hacia la cámara habitual; 180 = desde el fondo) y altura. */
export const solEn = (azimut: number, altura: number, dist = 20, centro: V3 = [0, 0, 0]): V3 => {
  const a = (azimut * Math.PI) / 180;
  const e = (altura * Math.PI) / 180;
  return [
    centro[0] + Math.sin(a) * Math.cos(e) * dist,
    centro[1] + Math.sin(e) * dist,
    centro[2] + Math.cos(a) * Math.cos(e) * dist,
  ];
};

const RigCine: React.FC<{ cam: CamaraCine; lejos: number }> = ({ cam, lejos }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.up.set(0, 1, 0);
    camera.fov = cam.fov ?? 35;
    camera.near = lejos > 400 ? 0.5 : 0.1;
    camera.far = lejos;
    camera.lookAt(...cam.mira);
    camera.rotateZ(cam.roll ?? 0);
    camera.updateProjectionMatrix();
  });
  return null;
};

/* ---------------- shaders de la cadena ---------------- */

const VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// Desenfoque por profundidad (CoC en píxeles), 48 muestras en ángulo áureo, bokeh ovalado (anamórfico) y bordes suaves.
// Una muestra del fondo no puede desenfocarse encima de un primer plano más nítido.
const DOF = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform vec3 uDof;     // K, foco (m), máximo (px)
uniform float uEdge;   // suavidad de bordes (px)
uniform float uNear;
uniform float uFar;
float linZ(float d){ float z = d*2.0-1.0; return 2.0*uNear*uFar/(uFar+uNear - z*(uFar-uNear)); }
float edgeCoc(vec2 uv){ vec2 p = uv*2.0-1.0; return uEdge*smoothstep(0.30, 1.25, p.x*p.x*0.55 + p.y*p.y*0.75); }
float coc(float z, vec2 uv){ return min(uDof.x*abs(1.0/z - 1.0/uDof.y) + edgeCoc(uv), uDof.z); }
vec3 leer(vec2 uv){ vec3 c = texture2D(tColor, uv).rgb; float l = dot(c, vec3(0.2126,0.7152,0.0722)); return c*min(1.0, 14.0/max(l,1e-4)); }
void main(){
  float z0 = linZ(texture2D(tDepth, vUv).r);
  float c0 = coc(z0, vUv);
  vec3 acc = leer(vUv); float ws = 1.0;
  const int N = 48;
  for (int i = 0; i < N; i++) {
    float fi = float(i);
    float r = uDof.z*sqrt((fi+0.5)/float(N));
    float a = fi*2.39996323;
    vec2 off = vec2(cos(a)*0.60, sin(a))*r/uRes;
    vec2 uv2 = vUv + off;
    float zs = linZ(texture2D(tDepth, uv2).r);
    float cs = coc(zs, uv2);
    if (zs > z0) cs = min(cs, c0*2.0);
    float w = clamp(cs - r + 1.0, 0.0, 1.0);
    acc += leer(uv2)*w; ws += w;
  }
  gl_FragColor = vec4(acc/ws, 1.0);
}
`;

// Primera bajada del bloom: umbral suave + promedio de 4 muestras ponderado (Karis) para que un brillo suelto no parpadee.
const PREFILTRO = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uUmbral;
vec3 k(vec3 c){ float l = dot(c, vec3(0.2126,0.7152,0.0722)); return c/(1.0+l); }
void main(){
  vec3 a = texture2D(tSrc, vUv + uTexel*vec2(-1.0,-1.0)).rgb;
  vec3 b = texture2D(tSrc, vUv + uTexel*vec2( 1.0,-1.0)).rgb;
  vec3 c = texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb;
  vec3 d = texture2D(tSrc, vUv + uTexel*vec2( 1.0, 1.0)).rgb;
  float wa = 1.0/(1.0+dot(a,vec3(0.2126,0.7152,0.0722)));
  float wb = 1.0/(1.0+dot(b,vec3(0.2126,0.7152,0.0722)));
  float wc = 1.0/(1.0+dot(c,vec3(0.2126,0.7152,0.0722)));
  float wd = 1.0/(1.0+dot(d,vec3(0.2126,0.7152,0.0722)));
  vec3 m = (a*wa + b*wb + c*wc + d*wd)/(wa+wb+wc+wd);
  float l = dot(m, vec3(0.2126,0.7152,0.0722));
  float knee = 0.5;
  float s = clamp(l - uUmbral + knee, 0.0, 2.0*knee);
  s = s*s/(4.0*knee + 1e-4);
  float w = max(s, l - uUmbral)/max(l, 1e-4);
  gl_FragColor = vec4(m*w, 1.0);
}
`;

const BAJA = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel*vec2(-1.0,-1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0,-1.0)).rgb
         + texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c*0.25, 1.0);
}
`;

// Subida: nivel actual + tienda de 9 muestras del nivel de abajo.
const SUBE = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform sampler2D tBajo;
uniform vec2 uTexelBajo;
void main(){
  vec2 t = uTexelBajo;
  vec3 u = texture2D(tBajo, vUv).rgb*4.0
    + (texture2D(tBajo, vUv+vec2(t.x,0.0)).rgb + texture2D(tBajo, vUv-vec2(t.x,0.0)).rgb
     + texture2D(tBajo, vUv+vec2(0.0,t.y)).rgb + texture2D(tBajo, vUv-vec2(0.0,t.y)).rgb)*2.0
    + texture2D(tBajo, vUv+t).rgb + texture2D(tBajo, vUv-t).rgb
    + texture2D(tBajo, vUv+vec2(t.x,-t.y)).rgb + texture2D(tBajo, vUv+vec2(-t.x,t.y)).rgb;
  gl_FragColor = vec4(texture2D(tSrc, vUv).rgb + u/16.0, 1.0);
}
`;

// Pasada de película.
const PELICULA = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tBloom;
uniform vec2 uRes;
uniform float uTiempo;
uniform float uExpo;
uniform float uBloom;
uniform vec3 uTinte;
uniform float uGrano;
uniform float uDist;
uniform float uCA;
uniform float uVineta;
vec3 hable(vec3 x){ const float A=0.15, B=0.50, C=0.10, D=0.20, E=0.02, F=0.30;
  return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F)) - E/F; }
float h(float n, float s){ return fract(sin(n*12.9898 + s*78.233)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
vec3 aSRGB(vec3 c){ c = clamp(c, 0.0, 1.0);
  return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  // distorsión de barril (con la compresión anamórfica en r²) y aberración cromática
  vec2 p = vUv*2.0 - 1.0;
  vec2 pa = vec2(p.x*uRes.x/uRes.y, p.y);
  float r2 = pa.x*pa.x + pa.y*pa.y*0.26;
  float maxR2 = (uRes.x/uRes.y)*(uRes.x/uRes.y) + 0.26;
  vec2 q = p*(1.0 + uDist*r2)/(1.0 + uDist*maxR2);
  vec2 uv = q*0.5 + 0.5;
  vec2 ca = q*uCA*r2;
  vec3 col;
  col.r = texture2D(tColor, uv - ca).r;
  col.g = texture2D(tColor, uv).g;
  col.b = texture2D(tColor, uv + ca).b;
  vec3 bl = texture2D(tBloom, uv).rgb;
  col += bl*uBloom;
  // halación: el rojo de la película se "escapa" alrededor de las luces fuertes
  col += vec3(1.0, 0.33, 0.12)*max(bl - 1.0, 0.0)*0.085;
  col *= uExpo;
  // desaturar un poco las altas luces y curva Hable
  float lh = dot(col, vec3(0.2126,0.7152,0.0722));
  col = mix(col, vec3(lh), smoothstep(2.0, 9.0, lh)*0.35);
  col = hable(col*1.9)/hable(vec3(11.2));
  // etalonaje: cálido en medios y altas luces, sombras frías, un respiro de negro, curva en S, +10 % de color
  float l = dot(col, vec3(0.2126,0.7152,0.0722));
  col *= mix(vec3(0.98,1.0,1.03), vec3(1.045,1.0,0.91), smoothstep(0.12,0.70,l));
  col  = mix(col, col*vec3(0.90,0.985,1.10), (1.0-smoothstep(0.0,0.38,l))*0.65);
  col  = col*(1.0-0.012) + vec3(0.009,0.010,0.012);
  col  = pow(max(col,0.0), vec3(0.97));
  col  = mix(col, col*col*(3.0-2.0*col), 0.50);
  col  = max(mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, 1.12), 0.0);
  col *= uTinte;
  // viñeta (sobre todo suavidad)
  col *= 1.0 - uVineta*smoothstep(0.35, 1.45, p.x*p.x*0.8 + p.y*p.y*0.55);
  col = aSRGB(col);
  // grano de película: granos redondos que son parte del cuadro, más densos en los medios, nuevo cada 1/24 s
  float f24 = floor(uTiempo*24.0);
  vec2 gp = gl_FragCoord.xy*(1080.0/uRes.y)/1.35 + vec2(h(f24,2.3), h(f24,7.9))*977.0;
  float a = gn(gp) + gn(gp*1.93+17.0)*0.62 + gn(gp*3.71+51.0)*0.38;
  float g = (a - 1.0)*1.35;
  float lg = clamp(dot(col, vec3(0.2126,0.7152,0.0722)), 0.0, 1.0);
  float resp = mix(0.35, 1.0, 4.0*lg*(1.0-lg));
  vec3 croma = vec3(gn(gp*1.1+3.0), gn(gp*1.1+9.0), gn(gp*1.1+27.0)) - 0.5;
  col += (vec3(g) + croma*0.2)*uGrano*resp;
  gl_FragColor = vec4(col, 1.0);
}
`;

export type Lente = {
  /** K, foco en metros (por defecto: distancia a `mira`), desenfoque máximo en px. */
  dof?: { k?: number; foco?: number; max?: number; bordes?: number };
  exposicion?: number;
  bloom?: number;
  umbral?: number;
  tinte?: V3;
  grano?: number;
  /** Distorsión de barril y aberración cromática de la lente (por defecto 0.06 y 0.0034; bajarlas = imagen más nítida). */
  distorsion?: number;
  aberracion?: number;
};

const Cadena: React.FC<{ lente: Lente; foco: number; t: number; lejos: number }> = ({ lente, foco, t, lejos }) => {
  const gl = useThree((s) => s.gl);
  const recursos = useMemo(() => {
    const opciones = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    const escena = new THREE.WebGLRenderTarget(W, H, {
      type: THREE.HalfFloatType,
      samples: 4,
      depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType),
    });
    const dof = new THREE.WebGLRenderTarget(W, H, opciones);
    const niveles = [2, 4, 8, 16, 32].map((d) => new THREE.WebGLRenderTarget(Math.ceil(W / d), Math.ceil(H / d), opciones));
    const subidas = niveles.slice(0, 4).map((n) => new THREE.WebGLRenderTarget(n.width, n.height, opciones));
    const camOrto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    const escenaQuad = new THREE.Scene();
    quad.frustumCulled = false;
    escenaQuad.add(quad);
    const mat = (frag: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const mDof = mat(DOF, {
      tColor: { value: escena.texture },
      tDepth: { value: escena.depthTexture },
      uRes: { value: new THREE.Vector2(W, H) },
      uDof: { value: new THREE.Vector3(150, 10, 12) },
      uEdge: { value: 8 },
      uNear: { value: 0.1 },
      uFar: { value: 160 },
    });
    const mPre = mat(PREFILTRO, { tSrc: { value: dof.texture }, uTexel: { value: new THREE.Vector2(1 / W, 1 / H) }, uUmbral: { value: 1 } });
    const mBaja = mat(BAJA, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    const mSube = mat(SUBE, { tSrc: { value: null }, tBajo: { value: null }, uTexelBajo: { value: new THREE.Vector2() } });
    const mPeli = mat(PELICULA, {
      tColor: { value: dof.texture },
      tBloom: { value: subidas[0].texture },
      uRes: { value: new THREE.Vector2(W, H) },
      uTiempo: { value: 0 },
      uExpo: { value: 1 },
      uBloom: { value: 0.08 },
      uTinte: { value: new THREE.Vector3(1, 1, 1) },
      uGrano: { value: 0.05 },
      uDist: { value: 0.06 },
      uCA: { value: 0.0034 },
      uVineta: { value: 0.18 },
    });
    return { escena, dof, niveles, subidas, camOrto, quad, escenaQuad, mDof, mPre, mBaja, mSube, mPeli };
  }, []);
  useLayoutEffect(
    () => () => {
      const r = recursos;
      [r.escena, r.dof, ...r.niveles, ...r.subidas].forEach((x) => x.dispose());
      [r.mDof, r.mPre, r.mBaja, r.mSube, r.mPeli].forEach((m) => m.dispose());
    },
    [recursos],
  );
  useFrame((st) => {
    const r = recursos;
    const pase = (m: THREE.ShaderMaterial, destino: THREE.WebGLRenderTarget | null) => {
      r.quad.material = m;
      gl.setRenderTarget(destino);
      gl.render(r.escenaQuad, r.camOrto);
    };
    gl.setRenderTarget(r.escena);
    gl.clear();
    gl.render(st.scene, st.camera);
    const d = lente.dof ?? {};
    r.mDof.uniforms.uDof.value.set(d.k ?? 150, d.foco ?? foco, d.max ?? 12);
    r.mDof.uniforms.uEdge.value = d.bordes ?? 8;
    r.mDof.uniforms.uFar.value = lejos;
    r.mDof.uniforms.uNear.value = lejos > 400 ? 0.5 : 0.1;
    pase(r.mDof, r.dof);
    r.mPre.uniforms.uUmbral.value = lente.umbral ?? 1.0;
    pase(r.mPre, r.niveles[0]);
    for (let i = 1; i < r.niveles.length; i++) {
      r.mBaja.uniforms.tSrc.value = r.niveles[i - 1].texture;
      r.mBaja.uniforms.uTexel.value.set(0.5 / r.niveles[i - 1].width, 0.5 / r.niveles[i - 1].height);
      pase(r.mBaja, r.niveles[i]);
    }
    for (let i = r.subidas.length - 1; i >= 0; i--) {
      const bajo = i === r.subidas.length - 1 ? r.niveles[i + 1] : r.subidas[i + 1];
      r.mSube.uniforms.tSrc.value = r.niveles[i].texture;
      r.mSube.uniforms.tBajo.value = bajo.texture;
      r.mSube.uniforms.uTexelBajo.value.set(1 / bajo.width, 1 / bajo.height);
      pase(r.mSube, r.subidas[i]);
    }
    const u = r.mPeli.uniforms;
    u.uTiempo.value = t;
    u.uExpo.value = lente.exposicion ?? 1;
    u.uBloom.value = (lente.bloom ?? 0.08) / 5;
    u.uTinte.value.set(...(lente.tinte ?? [1, 1, 1]));
    u.uGrano.value = lente.grano ?? 0.05;
    u.uDist.value = lente.distorsion ?? 0.06;
    u.uCA.value = lente.aberracion ?? 0.0034;
    pase(r.mPeli, null);
  }, 1);
  return null;
};

export const LienzoCine: React.FC<{
  cam: CamaraCine;
  /** Color del fondo y de la bruma. */
  fondo: string;
  /** Sol: posición (usa `solEn`), intensidad y medio ancho de la caja de sombras alrededor de `centro`. */
  sol: { pos: V3; color?: THREE.Color | string; intensidad?: number; caja?: number; centro?: V3 };
  /** Luz de cielo (arriba) y rebote del suelo (abajo). */
  cielo?: { arriba: string; abajo: string; intensidad?: number };
  ambiente?: number;
  bruma?: number;
  lente?: Lente;
  /** Distancia máxima que ve la cámara (m); por defecto 160. */
  lejos?: number;
  children: React.ReactNode;
}> = ({ cam, fondo, sol, cielo, ambiente = 0.3, bruma = 0, lente = {}, lejos = 160, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const centro = sol.centro ?? [0, 0, 0];
  const objetivo = useMemo(() => new THREE.Object3D(), []);
  objetivo.position.set(...centro);
  const caja = sol.caja ?? 5;
  const foco = Math.hypot(cam.mira[0] - cam.pos[0], cam.mira[1] - cam.pos[1], cam.mira[2] - cam.pos[2]);
  return (
    <ThreeCanvas
      width={W}
      height={H}
      shadows
      dpr={1}
      gl={{ antialias: false }}
      camera={{ fov: cam.fov ?? 35, near: lejos > 400 ? 0.5 : 0.1, far: lejos }}
      style={{ position: "absolute", inset: 0, background: fondo }}
    >
      <RigCine cam={cam} lejos={lejos} />
      <Ambiente intensidad={ambiente} />
      <color attach="background" args={[fondo]} />
      {bruma > 0 ? <fogExp2 attach="fog" args={[fondo, bruma]} /> : null}
      <hemisphereLight args={[cielo?.arriba ?? "#9fb7d6", cielo?.abajo ?? "#6b4a2e", cielo?.intensidad ?? 0.55]} />
      <primitive object={objetivo} />
      <directionalLight
        castShadow
        position={sol.pos}
        target={objetivo}
        intensity={sol.intensidad ?? 4}
        color={sol.color ?? colorSol(13)}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-caja}
        shadow-camera-right={caja}
        shadow-camera-top={caja}
        shadow-camera-bottom={-caja}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {children}
      <Cadena lente={lente} foco={foco} t={f / fps} lejos={lejos} />
    </ThreeCanvas>
  );
};
