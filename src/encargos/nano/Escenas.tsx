import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import {
  Cielo,
  Galaxia3D,
  Halo,
  Planeta,
  Orbita,
  azar,
} from "../../kit/three/Espacio";
import { Humanoide, poseEn } from "../../kit/three/Humanoide";
import {
  ASPECTO_CONCURSANTE,
  CRUZADO,
  PREOCUPADO,
} from "../../kit/three/poses";
import { camaraEn, temblor } from "../../kit/three/Camara";
import { resorte } from "../../kit/three/Fisica";
import { Laboratorio } from "./Laboratorio";
import { CarboVivo, type Gesto } from "./CarboVivo";
import {
  FrascoSilice,
  Grafeno,
  RolloPoliimida,
  Satelite,
  texto,
} from "./Nano3D";

// Escenas del video (cada una recibe s = segundos desde que empieza y d = duración).

export type PropsEscena = { s: number; d: number };
const cl = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (s: number, a: number, b: number) => cl((s - a) / (b - a));
const suave = (x: number) => x * x * (3 - 2 * x);
const ESPACIO = "#050816";

/** Tierra de caricatura: océano, continentes (ilustrativos) y nubes. */
const useTierra = () =>
  useMemo(
    () =>
      texto(1024, 512, (g) => {
        g.fillStyle = "#1e6fd9";
        g.fillRect(0, 0, 1024, 512);
        const r = azar(11);
        g.fillStyle = "#3fa34d";
        for (let k = 0; k < 9; k++) {
          const cx = r() * 1024;
          const cy = 90 + r() * 330;
          for (let j = 0; j < 28; j++) {
            g.beginPath();
            g.arc(
              cx + (r() - 0.5) * 190,
              cy + (r() - 0.5) * 120,
              18 + r() * 40,
              0,
              Math.PI * 2,
            );
            g.fill();
          }
        }
      }),
    [],
  );

export const Tierra: React.FC<{ r?: number; giro: number }> = ({
  r = 1.6,
  giro,
}) => {
  const t = useTierra();
  return (
    <group rotation={[0.35, giro, 0]}>
      <mesh>
        <sphereGeometry args={[r, 64, 48]} />
        <meshStandardMaterial map={t} roughness={0.7} />
      </mesh>
      <mesh>
        <sphereGeometry args={[r * 1.04, 48, 32]} />
        <meshStandardMaterial
          color="#a5d8ff"
          transparent
          opacity={0.18}
          emissive="#74c0fc"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
};

const Espacio: React.FC<{
  cam: Camara;
  children: React.ReactNode;
  sol?: [number, number, number];
}> = ({ cam, children, sol = [6, 3, 4] }) => (
  <Lienzo
    cam={cam}
    fondo={ESPACIO}
    ambiente={0.35}
    luz={{ pos: sol, intensidad: 3, color: "#fff4e0" }}
  >
    <Cielo n={1400} radio={40} />
    {children}
  </Lienzo>
);

// ---------------- laboratorio con Carbo de cuerpo completo ----------------

export const EnLab: React.FC<
  PropsEscena & {
    gesto: (s: number) => Gesto;
    cam?: (s: number) => Camara;
    x?: number;
  }
> = ({ s, gesto, cam, x = 0 }) => {
  const c = cam
    ? cam(s)
    : camaraEn(
        [
          [0, { pos: [0.15, 1.35, 5.9], mira: [0.15, 1.25, 0], fov: 40 }],
          [8, { pos: [0.1, 1.35, 5.3], mira: [0.15, 1.25, 0], fov: 40 }],
        ],
        s,
      );
  return (
    <Laboratorio cam={c}>
      <group position={[x, 0, 0.3]} rotation={[0, 0.15, 0]}>
        <CarboVivo gesto={gesto(s)} />
      </group>
    </Laboratorio>
  );
};

// ---------------- 2 · cielo de noche con satélites cruzando ----------------

export const CieloSat: React.FC<PropsEscena> = ({ s }) => (
  <Espacio cam={{ pos: [0, 0, 6], mira: [0, 0.6 + s * 0.05, 0], fov: 55 }}>
    {[0, 1, 2].map((i) => {
      const t = s * 0.22 + i * 0.37;
      return (
        <group
          key={i}
          position={[
            -4 + ((t * 3) % 8),
            1.8 - i * 1.2 + Math.sin(t) * 0.3,
            -2 - i,
          ]}
          rotation={[0.3, t, 0.2]}
          scale={0.35}
        >
          <Satelite />
        </group>
      );
    })}
    <mesh position={[2.2, 3.1, -6]}>
      <sphereGeometry args={[0.6, 32, 24]} />
      <meshStandardMaterial
        color="#f1f3f5"
        emissive="#dee2e6"
        emissiveIntensity={0.5}
      />
    </mesh>
  </Espacio>
);

// ---------------- 3-4 · la Tierra y sus satélites ----------------

export const TierraSats: React.FC<PropsEscena & { alerta?: number }> = ({
  s,
  alerta = 0,
}) => {
  const cam = temblor(
    { pos: [0, 0.4, 9.2], mira: [0, 0.6, 0], fov: 50 },
    s,
    alerta * 0.25,
  );
  return (
    <Espacio cam={cam}>
      <group position={[0, 0.5, 0]}>
        <Tierra giro={s * 0.25} />
        {[0, 1, 2, 3].map((i) => {
          const r = 2.2 + i * 0.35;
          const inc = [0.3, -0.5, 1.1, -0.15][i];
          const a = s * (0.6 - i * 0.08) + i * 1.6;
          return (
            <group key={i} rotation={[inc, 0, 0]}>
              <Orbita
                r={r}
                color={alerta > 0.5 ? "#ff6b6b" : "#5c7cfa"}
                opacidad={0.5}
              />
              <group
                position={[Math.cos(a) * r, 0, Math.sin(a) * r]}
                rotation={[0, -a, 0]}
                scale={0.18}
              >
                <Satelite />
              </group>
            </group>
          );
        })}
      </group>
      {alerta > 0 ? (
        <pointLight
          position={[0, 2, 4]}
          color="#ff2d2d"
          intensity={30 * alerta}
          distance={12}
        />
      ) : null}
    </Espacio>
  );
};

// ---------------- 6-7 · camiseta: del frío invernal al fuego ----------------

const Nieve: React.FC<{ s: number }> = ({ s }) => {
  const pts = useMemo(() => {
    const r = azar(4);
    return Array.from(
      { length: 160 },
      () => [r() * 5 - 4.6, r() * 4, r() * 3 - 1.5, r()] as const,
    );
  }, []);
  return (
    <group>
      {pts.map(([x, y, z, v], i) => (
        <mesh
          key={i}
          position={[
            x + Math.sin(s * 1.5 + i) * 0.1,
            4 - ((y + s * (0.5 + v * 0.5)) % 4),
            z,
          ]}
        >
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
};

const Fuego: React.FC<{ s: number }> = ({ s }) => (
  <group position={[2.6, 0, -0.3]}>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const h = 0.9 + Math.sin(s * 9 + i * 1.7) * 0.25 + (i % 3) * 0.2;
      return (
        <mesh
          key={i}
          position={[Math.cos(i * 0.9) * 0.25, h / 2, Math.sin(i * 0.9) * 0.25]}
        >
          <coneGeometry args={[0.18, h, 10]} />
          <meshBasicMaterial
            color={i % 2 ? "#ff922b" : "#ffd43b"}
            transparent
            opacity={0.85}
          />
        </mesh>
      );
    })}
    {[0, 1, 2].map((i) => (
      <mesh
        key={`l${i}`}
        position={[0, 0.06, 0]}
        rotation={[0, (i * Math.PI) / 3, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
        <meshStandardMaterial color="#5c3a1e" />
      </mesh>
    ))}
    <pointLight
      position={[0, 1, 0.5]}
      color="#ff922b"
      intensity={25}
      distance={6}
    />
  </group>
);

export const Camiseta: React.FC<PropsEscena> = ({ s, d }) => {
  const k = suave(prog(s, d * 0.45, d * 0.62));
  const x = -1.2 + k * 2.6;
  const pose = poseEn(
    [
      [0, CRUZADO],
      [1, PREOCUPADO],
    ],
    k,
  );
  const tiembla = k < 0.5 ? Math.sin(s * 40) * 0.025 : 0;
  const cam: Camara = {
    pos: [-1.1 + k * 2.3, 1.6, 4.6],
    mira: [-1.1 + k * 2.3, 1.1, 0],
    fov: 48,
  };
  return (
    <Lienzo cam={cam} fondo={k < 0.5 ? "#a5c8e8" : "#3a1d12"} ambiente={0.6}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color={k < 0.5 ? "#f1f3f5" : "#6b4f3a"}
          roughness={0.9}
        />
      </mesh>
      {k < 0.7 ? <Nieve s={s} /> : null}
      <Fuego s={s} />
      {/* pinos nevados */}
      {[-3.4, -2.6, -1.9].map((px, i) => (
        <group key={i} position={[px, 0, -1.8 - i * 0.4]}>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.45, 1.6, 10]} />
            <meshStandardMaterial color="#2b8a3e" />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <coneGeometry args={[0.25, 0.5, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      <Humanoide
        pose={{ ...pose, pos: [x + tiembla, 0.925, 0.4], rotY: 0.3 }}
        aspecto={ASPECTO_CONCURSANTE}
      />
    </Lienzo>
  );
};

// ---------------- 8-9 · peligros: temperatura, radiación y basura espacial ----------------

const Basura: React.FC<{ s: number }> = ({ s }) => {
  const pts = useMemo(() => {
    const r = azar(21);
    return Array.from({ length: 26 }, () => ({
      y: r() * 3 - 1.2,
      z: r() * 2 - 1,
      v: 4 + r() * 4,
      f: r() * 10,
      t: 0.04 + r() * 0.06,
    }));
  }, []);
  return (
    <group>
      {pts.map((p, i) => {
        const x = 6 - ((s * p.v + p.f) % 12);
        return (
          <group key={i} position={[x, p.y, p.z]}>
            <mesh rotation={[s * 3 + i, s * 2, 0]}>
              <dodecahedronGeometry args={[p.t, 0]} />
              <meshStandardMaterial color="#adb5bd" roughness={0.8} />
            </mesh>
            <mesh position={[0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.004, p.t * 0.4, 0.6, 6]} />
              <meshBasicMaterial color="#ffd8a8" transparent opacity={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const Peligros: React.FC<
  PropsEscena & { fases: [number, number, number] }
> = ({ s, fases }) => {
  const [t1, t2, t3] = fases;
  const calor = prog(s, t1, t1 + 0.6);
  const rad = prog(s, t2, t2 + 0.6);
  const bas = prog(s, t3, t3 + 0.4);
  const golpe = bas > 0 ? Math.max(0, 1 - ((s - t3 - 0.8) % 1.6) * 4) : 0;
  const cam = temblor(
    { pos: [0, 0.4, 5.2], mira: [0, 0.3, 0], fov: 48 },
    s,
    golpe * 0.2,
  );
  return (
    <Espacio cam={cam} sol={[-6, 2, 3]}>
      <group position={[0, -5.2, -2]}>
        <Tierra r={4.2} giro={s * 0.05} />
      </group>
      {/* el Sol a la izquierda */}
      <group position={[-4.2, 2.6, -3]}>
        <mesh>
          <sphereGeometry args={[0.7, 32, 24]} />
          <meshBasicMaterial color="#ffe066" />
        </mesh>
        <Halo color="#ffd43b" tam={4} opacidad={0.9} />
      </group>
      <group
        position={[0.2, 0.5, 0]}
        rotation={[0.25, s * 0.25, 0.1]}
        scale={0.9}
      >
        <Satelite />
      </group>
      {/* temperatura: lado iluminado rojo, lado oscuro azul */}
      {calor > 0 ? (
        <>
          <pointLight
            position={[-1.3, 0.8, 0.5]}
            color="#ff4d4d"
            intensity={14 * calor}
            distance={3}
          />
          <pointLight
            position={[1.6, 0.3, 0.4]}
            color="#4dabf7"
            intensity={14 * calor}
            distance={3}
          />
        </>
      ) : null}
      {/* radiación: rayos que viajan del Sol al satélite */}
      {rad > 0
        ? Array.from({ length: 10 }).map((_, i) => {
            const t = (s * 0.9 + i / 10) % 1;
            const x = -3.6 + t * 3.6;
            const y = 2.3 - t * 1.8 + Math.sin(t * 30 + i) * 0.08;
            return (
              <mesh
                key={i}
                position={[x, y + (i % 3) * 0.15 - 0.15, -1.5 + t * 1.5]}
                rotation={[0, 0, -0.45]}
              >
                <boxGeometry args={[0.35, 0.03, 0.03]} />
                <meshBasicMaterial
                  color="#ffe066"
                  transparent
                  opacity={rad * (1 - t * 0.5)}
                />
              </mesh>
            );
          })
        : null}
      {bas > 0 ? <Basura s={s - t3} /> : null}
      {golpe > 0 ? (
        <group position={[0.75, 0.5, 0.4]}>
          <Halo color="#ffffff" tam={1.2 * golpe} opacidad={golpe} />
        </group>
      ) : null}
    </Espacio>
  );
};

// ---------------- 10-11 · oxígeno atómico que desgasta la superficie ----------------

const AtomoO: React.FC<{ pos: [number, number, number]; r?: number }> = ({
  pos,
  r = 0.12,
}) => {
  const t = useMemo(
    () =>
      texto(128, 128, (g) => {
        g.fillStyle = "#ffffff";
        g.font = "bold 90px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("O", 64, 70);
      }),
    [],
  );
  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[r, 20, 16]} />
        <meshPhysicalMaterial
          color="#fa5252"
          roughness={0.3}
          clearcoat={1}
          emissive="#c92a2a"
          emissiveIntensity={0.3}
        />
      </mesh>
      <sprite position={[0, 0, r + 0.01]} scale={[r * 1.5, r * 1.5, 1]}>
        <spriteMaterial map={t} />
      </sprite>
    </group>
  );
};

const HITS = (() => {
  const r = azar(9);
  return Array.from({ length: 40 }, (_, i) => ({
    x: r() * 3 - 1.5,
    z: r() * 1.6 - 0.8,
    t: 0.4 + i * 0.22,
  }));
})();

export const Oxigeno: React.FC<PropsEscena & { escudo?: number }> = ({
  s,
  escudo = 0,
}) => {
  const cam: Camara = { pos: [0, 1.9, 2.9], mira: [0, 0.3, -0.4], fov: 50 };
  return (
    <Espacio cam={cam} sol={[3, 6, 3]}>
      {/* superficie dorada del satélite (aislante térmico) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 2.6, 30, 20]} />
        <meshPhysicalMaterial
          color="#d4a017"
          metalness={0.9}
          roughness={0.35}
          clearcoat={0.6}
        />
      </mesh>
      {escudo > 0 ? (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 2.6]} />
          <meshPhysicalMaterial
            color="#66d9e8"
            transparent
            opacity={0.35 * escudo}
            emissive="#3bc9db"
            emissiveIntensity={0.7 * escudo}
          />
        </mesh>
      ) : null}
      {HITS.map((h, i) => {
        const dt = s - h.t;
        if (dt < -1) return null;
        const vuela = dt < 0;
        const k = vuela ? 1 + dt : 0; // 0..1 mientras vuela
        if (vuela) {
          return (
            <AtomoO
              key={i}
              pos={[
                h.x - 1.5 * (1 - k),
                0.12 + 2.2 * (1 - k),
                h.z - 0.6 * (1 - k),
              ]}
            />
          );
        }
        if (escudo > 0.5) {
          // rebota contra el escudo
          return dt < 1 ? (
            <AtomoO
              key={i}
              pos={[h.x + dt * 1.5, 0.12 + dt * 2.2, h.z + dt * 0.4]}
            />
          ) : null;
        }
        // cráter y pedacitos que salen volando
        return (
          <group key={i} position={[h.x, 0.006, h.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.045 + Math.min(dt, 3) * 0.006, 16]} />
              <meshStandardMaterial color="#5c3d0a" roughness={0.9} />
            </mesh>
            {dt < 0.8
              ? [0, 1, 2].map((j) => (
                  <mesh
                    key={j}
                    position={[
                      Math.cos(j * 2.1) * dt * 0.6,
                      dt * 0.9 - dt * dt * 0.8,
                      Math.sin(j * 2.1) * dt * 0.6,
                    ]}
                  >
                    <boxGeometry args={[0.035, 0.01, 0.035]} />
                    <meshStandardMaterial color="#ffd43b" metalness={0.8} />
                  </mesh>
                ))
              : null}
          </group>
        );
      })}
    </Espacio>
  );
};

// ---------------- 14-15 · un cabello dividido en miles de pedacitos ----------------

const Rebanadas: React.FC<{ k: number }> = ({ k }) => {
  const N = 600;
  const ref = useRef<THREE.InstancedMesh>(null);
  const dat = useMemo(() => {
    const r = azar(3);
    return Array.from({ length: N }, (_, i) => ({
      y: -2 + (i / N) * 4,
      dx: (r() - 0.5) * 4,
      dz: (r() - 0.5) * 3,
      dy: (r() - 0.5) * 1.5,
      rot: r() * 6,
    }));
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    dat.forEach((p, i) => {
      q.setFromEuler(new THREE.Euler(p.rot * k, 0, p.rot * k * 0.5));
      m.compose(
        new THREE.Vector3(p.dx * k, p.y + p.dy * k, p.dz * k),
        q,
        new THREE.Vector3(1, 1, 1),
      );
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]}>
      <cylinderGeometry args={[0.12, 0.12, 4 / N + 0.002, 20]} />
      <meshStandardMaterial color="#8d5a2b" roughness={0.6} />
    </instancedMesh>
  );
};

export const Cabello: React.FC<PropsEscena & { corte: number }> = ({
  s,
  corte,
}) => {
  const k = suave(prog(s, corte, corte + 2.2));
  const cam: Camara = {
    pos: [0.4, 0.3, 5.4 - k * 1.2],
    mira: [0, 0.2, 0],
    fov: 50,
  };
  return (
    <Lienzo cam={cam} fondo="#f3e9dc" ambiente={0.7}>
      <group rotation={[0, 0, 0.25]}>
        {k < 0.01 ? (
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 4, 24]} />
            <meshStandardMaterial color="#8d5a2b" roughness={0.6} />
          </mesh>
        ) : (
          <Rebanadas k={k} />
        )}
      </group>
    </Lienzo>
  );
};

// ---------------- 17-19 · grafeno, nanotubo y sus propiedades ----------------

export const GrafenoEsc: React.FC<
  PropsEscena & {
    enrolla?: number;
    brillo?: number;
    dobla?: number;
    color?: string;
  }
> = ({ s, enrolla = 0, brillo = 0, dobla = 0, color = "#343844" }) => {
  const cam: Camara = {
    pos: [Math.sin(s * 0.25) * 1.2, 0.8 + Math.sin(s * 0.3) * 0.2, 4.4],
    mira: [0, 0.3, 0],
    fov: 50,
  };
  return (
    <Lienzo
      cam={cam}
      fondo="#0d1b3a"
      ambiente={0.9}
      luz={{ pos: [2, 4, 4], intensidad: 2.5 }}
    >
      <group
        position={[0, 0.35, 0]}
        rotation={[
          enrolla > 0 ? 0.2 : -0.45,
          s * 0.15 * enrolla,
          enrolla > 0 ? Math.PI / 2 + dobla : 0,
        ]}
      >
        <Grafeno
          filas={12}
          cols={14}
          a={0.16}
          enrolla={enrolla}
          colorAtomo={color}
          colorEnlace="#8a94ab"
          brillo={brillo}
        />
      </group>
      <pointLight
        position={[0, 2, 2]}
        color="#74c0fc"
        intensity={6}
        distance={6}
      />
    </Lienzo>
  );
};

// ---------------- 20-21 · nanocompuesto y equipo de superhéroes ----------------

export const Compuesto: React.FC<PropsEscena> = ({ s }) => {
  const r = azar(5);
  const piezas = Array.from({ length: 18 }, (_, i) => ({
    x: r() * 2.2 - 1.1,
    z: r() * 1.2 - 0.6,
    t: 0.3 + i * 0.12,
    tipo: i % 2,
  }));
  const cam: Camara = { pos: [0, 2.7, 2.9], mira: [0, 0.1, -0.1], fov: 48 };
  return (
    <Lienzo cam={cam} fondo="#0d1b3a" ambiente={0.85}>
      {/* placa de poliimida (ámbar) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.18, 1.6]} />
        <meshPhysicalMaterial
          color="#e8890c"
          transparent
          opacity={0.85}
          roughness={0.2}
          clearcoat={1}
        />
      </mesh>
      {piezas.map((p, i) => {
        const dt = s - p.t;
        const y = dt < 0 ? 3 : Math.max(0.02, 3 - 4.9 * dt * dt);
        return (
          <group key={i} position={[p.x, y, p.z]}>
            {p.tipo === 0 ? (
              <group scale={0.25} rotation={[-Math.PI / 2, 0, i]}>
                <Grafeno
                  filas={3}
                  cols={3}
                  a={0.16}
                  colorAtomo="#2b2d35"
                  colorEnlace="#5c6170"
                />
              </group>
            ) : (
              <mesh>
                <sphereGeometry args={[0.06, 14, 10]} />
                <meshStandardMaterial color="#f8f9fa" roughness={0.3} />
              </mesh>
            )}
          </group>
        );
      })}
    </Lienzo>
  );
};

const Capa: React.FC<{ color: string; ondea: number }> = ({ color, ondea }) => (
  <mesh
    position={[0, -0.05, -0.18]}
    rotation={[0.35 + Math.sin(ondea) * 0.15, 0, 0]}
  >
    <planeGeometry args={[0.45, 0.6]} />
    <meshStandardMaterial color={color} side={THREE.DoubleSide} />
  </mesh>
);

export const Equipo: React.FC<PropsEscena> = ({ s, d }) => {
  const une = suave(prog(s, d * 0.55, d * 0.85));
  const xs = [-1.2, 0, 1.2];
  const cam: Camara = { pos: [0, 1.0, 4.4], mira: [0, 0.6, 0], fov: 48 };
  return (
    <Lienzo cam={cam} fondo="#1b1f4b" ambiente={0.9}>
      {xs.map((x, i) => {
        const salta = Math.abs(Math.sin(s * 4 + i)) * 0.15 * (1 - une);
        const px = x * (1 - une);
        const py = 0.6 + salta + une * 0.4;
        return (
          <group key={i} position={[px, py, 0]} scale={1 - une * 0.3}>
            {i === 0 ? <RolloPoliimida /> : null}
            {i === 1 ? (
              <group scale={0.5}>
                <Grafeno
                  filas={4}
                  cols={4}
                  a={0.16}
                  colorAtomo="#3b3e48"
                  colorEnlace="#8a94ab"
                />
              </group>
            ) : null}
            {i === 2 ? (
              <group position={[0, -0.15, 0]}>
                <FrascoSilice />
              </group>
            ) : null}
            <Capa
              color={["#e03131", "#1971c2", "#f08c00"][i]}
              ondea={s * 5 + i}
            />
          </group>
        );
      })}
      {une > 0.5 ? (
        <group position={[0, 1.0, 0]}>
          <mesh>
            <sphereGeometry args={[0.9 * une, 32, 24]} />
            <meshPhysicalMaterial
              color="#66d9e8"
              transparent
              opacity={0.25}
              emissive="#3bc9db"
              emissiveIntensity={0.8}
              depthWrite={false}
            />
          </mesh>
        </group>
      ) : null}
      {/* podio */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[2, 2.1, 0.3, 48]} />
        <meshStandardMaterial color="#364fc7" roughness={0.4} />
      </mesh>
    </Lienzo>
  );
};

// ---------------- 22 y 26 · satélites protegidos ----------------

export const SatEscudo: React.FC<PropsEscena> = ({ s }) => {
  const esc = suave(prog(s, 0.2, 1.2));
  const cam: Camara = { pos: [0, 0.6, 4.6], mira: [0, 0.4, 0], fov: 48 };
  const r = azar(2);
  const at = Array.from({ length: 12 }, (_, i) => ({
    y: r() * 1.6 - 0.4,
    z: r() * 1 - 0.5,
    t: i * 0.35,
  }));
  return (
    <Espacio cam={cam}>
      <group position={[0, -5.4, -3]}>
        <Tierra r={4.4} giro={s * 0.05} />
      </group>
      <group position={[0, 0.5, 0]} rotation={[0.2, s * 0.3, 0]}>
        <Satelite escudo={esc} />
      </group>
      {at.map((a, i) => {
        const t = (((s - a.t) % 4.2) + 4.2) % 4.2;
        const llega = 1.6;
        const x =
          t < llega ? -3.2 + (t / llega) * 2.4 : -0.8 - (t - llega) * 1.5;
        const y =
          0.5 +
          a.y +
          (t < llega ? 0 : (t - llega) * 1.2 * (a.y > 0.4 ? 1 : -1));
        return <AtomoO key={i} pos={[x, y, a.z]} r={0.1} />;
      })}
    </Espacio>
  );
};

export const FuturoSats: React.FC<PropsEscena> = ({ s }) => (
  <Espacio cam={{ pos: [0, 1.2, 7.2], mira: [0, 0.3, 0], fov: 50 }}>
    <Tierra giro={s * 0.2} />
    {[0, 1, 2, 3, 4].map((i) => {
      const r = 2.3 + i * 0.3;
      const a = s * 0.5 + i * 1.25;
      return (
        <group key={i} rotation={[[0.3, -0.4, 0.9, -0.2, 0.6][i], 0, 0]}>
          <group
            position={[Math.cos(a) * r, 0, Math.sin(a) * r]}
            rotation={[0, -a, 0]}
            scale={0.2}
          >
            <Satelite escudo={1} />
          </group>
        </group>
      );
    })}
  </Espacio>
);

// ---------------- 23-25 · muestras del estudio (fondo del gráfico) ----------------

export const Muestras: React.FC<PropsEscena> = ({ s }) => {
  const k = prog(s, 0.5, 6);
  const perdidas = [1, 0.53, 0.29];
  return (
    <Lienzo
      cam={{ pos: [0, 1.6, 4.4], mira: [0, 0.3, 0], fov: 46 }}
      fondo="#0d1b3a"
      ambiente={0.9}
    >
      {perdidas.map((p, i) => (
        <group key={i} position={[(i - 1) * 1.2, 0, 0]}>
          <mesh position={[0, 0.3 - (p * k * 0.25) / 2, 0]} castShadow>
            <boxGeometry args={[0.8, 0.6 - p * k * 0.25, 0.8]} />
            <meshPhysicalMaterial
              color={["#e8890c", "#9c6b30", "#6b5a4a"][i]}
              roughness={0.3}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1b2a4e" />
      </mesh>
    </Lienzo>
  );
};

// ---------------- 30 · de lo más pequeño a lo más grande ----------------

export const Zoom: React.FC<PropsEscena> = ({ s, d }) => {
  const f1 = d * 0.33;
  const f2 = d * 0.66;
  if (s < f1) {
    return <GrafenoEsc s={s + 3} d={d} />;
  }
  if (s < f2) {
    const k = prog(s, f1, f2);
    return (
      <Espacio cam={{ pos: [0, 0.4, 2.6 + k * 3], mira: [0, 0.3, 0], fov: 50 }}>
        <group rotation={[0.3, s * 0.4, 0]}>
          <Satelite escudo={1} />
        </group>
      </Espacio>
    );
  }
  const k = prog(s, f2, d);
  return (
    <Espacio
      cam={{ pos: [0, 2 + k * 6, 8 + k * 14], mira: [0, 0, 0], fov: 50 }}
    >
      <Tierra giro={s * 0.2} />
      <group position={[0, -2, -14]} rotation={[0.5, 0, 0]} scale={4}>
        <Galaxia3D t={s * 0.3} n={4000} />
      </group>
    </Espacio>
  );
};

// ---------------- 31 · explorar más lejos ----------------

export const Lejos: React.FC<PropsEscena> = ({ s }) => {
  const z = -s * 1.6;
  return (
    <Espacio cam={{ pos: [0.6, 0.4, 3 + z], mira: [0, 0.2, z - 6], fov: 55 }}>
      <group position={[0, 0, z]} rotation={[0.2, s * 0.6, 0.1]} scale={0.6}>
        <Satelite escudo={1} />
      </group>
      <group position={[-2.5, 1.5, -16]}>
        <Planeta r={2.4} color="#e8a84c" />
        <mesh rotation={[1.2, 0, 0.3]}>
          <torusGeometry args={[3.6, 0.35, 2, 80]} />
          <meshStandardMaterial color="#d9c29a" transparent opacity={0.75} />
        </mesh>
      </group>
    </Espacio>
  );
};

// ---------------- 29 · pruebas en el laboratorio ----------------

export const Pruebas: React.FC<PropsEscena & { gesto: Gesto }> = ({
  s,
  gesto,
}) => (
  <Laboratorio cam={{ pos: [0.2, 1.3, 4.6], mira: [0.3, 1.1, 0], fov: 40 }}>
    <group position={[-0.6, 0, 0.3]} rotation={[0, 0.35, 0]}>
      <CarboVivo gesto={gesto} />
    </group>
    {/* cámara de pruebas: caja de vidrio sobre una mesa con una muestra adentro */}
    <group position={[0.9, 0, 0.2]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1, 0.9, 0.7]} />
        <meshStandardMaterial color="#495057" />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[0.9, 0.7, 0.6]} />
        <meshPhysicalMaterial
          color="#d0ebff"
          transparent
          opacity={0.25}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.4, 0.06, 0.3]} />
        <meshPhysicalMaterial color="#e8890c" clearcoat={1} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const t = (s * 0.8 + i / 8) % 1;
        return (
          <AtomoO
            key={i}
            pos={[-0.35 + (i % 4) * 0.23, 1.5 - t * 0.48, -0.1 + (i % 2) * 0.2]}
            r={0.035}
          />
        );
      })}
      <pointLight
        position={[0, 1.3, 0.4]}
        color="#b197fc"
        intensity={4}
        distance={2}
      />
    </group>
  </Laboratorio>
);

export { resorte };
