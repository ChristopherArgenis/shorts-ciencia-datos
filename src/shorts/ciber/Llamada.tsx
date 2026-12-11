import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, FONT, MONO } from "../../kit/theme";
import {
  Centro,
  Corto,
  type EscenaCorta,
  Grande,
  linea,
  Sub,
  usePop,
} from "../../kit/corto";
import { Lienzo, type Camara } from "../../kit/three/Lienzo";
import {
  D,
  Humanoide,
  SENTADO,
  mezclaPose,
  type Aspecto,
  type Pose,
} from "../../kit/three/Humanoide";
import { conPose } from "../../kit/three/Humanoide";
import { DE_PIE, PIENSA } from "../../kit/three/poses";
import { Ventana } from "../../kit/three/Ciudad";
import { camaraEn } from "../../kit/three/Camara";
import { Caja, mirarA, useTex } from "../../kit/three/Utileria";
import { Candado3D } from "./Candado";
import duraciones from "../../voz-duraciones.json";

// "Un chico de 17 años hackeó a Obama… con una llamada" — ingeniería social (Twitter, 15 de julio de 2020).
// Llamaron a empleados fingiendo ser soporte técnico; ~130 cuentas afectadas; > 100,000 USD en bitcoin.
// Regla de la serie: protegerse, no atacar (no se explica cómo hacerlo; la defensa: colgar y verificar).
// Coherencia: los teléfonos son inalámbricos (sin cable); el auricular está en la base o en la mano, nunca en
// los dos; lo que se lee mira a la cámara; las pantallas miran a quien las usa; todo apoyado sobre su superficie.
// Personas reales: solo con texto (tarjetas con inicial), sin parecido físico.

const S = "ciber4" as const;
const DUR = duraciones[S] as Record<string, number>;
const TINTA = "#14110f";
const MESA = 0.785; // altura de la cubierta de los escritorios
const MOSTRADOR = 1.1; // altura de la cubierta del mostrador del hotel
const rad = (d: number) => (d * Math.PI) / 180;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const CHAVO: Aspecto = {
  piel: "#d9a27a",
  torso: "#1971c2",
  brazos: "#1971c2",
  pantalon: "#343a40",
  zapatos: "#f1f3f5",
  cabello: "#3b2414",
  peinado: "copete",
};
const RECEPCIONISTA: Aspecto = {
  piel: "#c68b59",
  torso: "#c92a2a",
  brazos: "#c92a2a",
  pantalon: "#212529",
  zapatos: "#111111",
  cabello: "#2b1a0e",
  peinado: "melena",
};
const EMPLEADOS: Aspecto[] = [
  {
    piel: "#e0ac85",
    torso: "#2b8a3e",
    brazos: "#2b8a3e",
    pantalon: "#343a40",
    zapatos: "#111",
    cabello: "#111",
    peinado: "chongo",
  },
  {
    piel: "#8d5524",
    torso: "#5f3dc4",
    brazos: "#5f3dc4",
    pantalon: "#212529",
    zapatos: "#111",
    cabello: "#111",
    peinado: "corto",
  },
  {
    piel: "#d9a27a",
    torso: "#e67700",
    brazos: "#e67700",
    pantalon: "#343a40",
    zapatos: "#111",
    cabello: "#7a3e12",
    peinado: "coleta",
  },
];

/** Al teléfono: mano derecha junto a la cara (con el auricular). */
const EN_TEL = PIENSA;
const SENTADO_TEL: Pose = {
  ...SENTADO,
  cabeza: D(6, 10, 0),
  hombroD: PIENSA.hombroD,
  codoD: PIENSA.codoD,
  munecaD: PIENSA.munecaD,
  agarreD: 0.7,
};
/** Mano derecha hacia adelante y abajo, a la altura de un mostrador (entrega algo). */
const ENTREGA = conPose(DE_PIE, {
  cabeza: D(18),
  hombroD: D(-48, 0, -4),
  codoD: rad(-18),
  agarreD: 0.35,
});
/** Sentado, mano derecha hacia la base del teléfono sobre el escritorio (cuelga). */
const SENTADO_CUELGA: Pose = {
  ...SENTADO,
  cabeza: D(14, -10, 0),
  hombroD: D(-55, 0, -18),
  codoD: rad(-40),
  agarreD: 0.6,
};

/* ---------------- utilería ---------------- */

/** Auricular inalámbrico (sin cable): cuerpo, pantallita, teclado y antena. Su frente mira a +Z. */
const Auricular: React.FC = () => (
  <group>
    <Caja a={[0.06, 0.2, 0.032]} c="#212529" m={0.3} />
    <Caja a={[0.044, 0.04, 0.004]} p={[0, 0.05, 0.017]} c="#69db7c" e={0.8} />
    {Array.from({ length: 12 }, (_, i) => (
      <Caja
        key={i}
        a={[0.012, 0.01, 0.004]}
        p={[-0.016 + (i % 3) * 0.016, 0.01 - Math.floor(i / 3) * 0.018, 0.017]}
        c="#adb5bd"
      />
    ))}
    <mesh castShadow position={[0.02, 0.125, 0]}>
      <cylinderGeometry args={[0.007, 0.007, 0.06, 8]} />
      <meshStandardMaterial color="#111" />
    </mesh>
  </group>
);

/** Base del teléfono inalámbrico. Con `auricular` lo muestra parado en la base. `suena` hace parpadear el foco. */
const BaseTel: React.FC<{ auricular?: boolean; suena?: number }> = ({
  auricular = true,
  suena = 0,
}) => {
  const encendido = suena > 0 && Math.sin(suena * 18) > 0;
  return (
    <group>
      <Caja a={[0.16, 0.05, 0.14]} p={[0, 0.025, 0]} c="#343a40" m={0.3} />
      <Caja a={[0.08, 0.02, 0.05]} p={[0, 0.055, -0.01]} c="#212529" />
      <Caja
        a={[0.02, 0.012, 0.02]}
        p={[0.05, 0.056, 0.045]}
        c={encendido ? "#51cf66" : "#2b8a3e"}
        e={encendido ? 2 : 0.2}
      />
      {auricular ? (
        <group position={[0, 0.15, -0.01]} rotation={[-0.2, 0, 0]}>
          <Auricular />
        </group>
      ) : null}
    </group>
  );
};

/** Ondas de timbre alrededor de un teléfono que suena (`s` en segundos). */
const Timbre: React.FC<{ s: number }> = ({ s }) => (
  <group>
    {[0, 0.33, 0.66].map((k) => {
      const f = (s * 1.6 + k) % 1;
      return (
        <mesh
          key={k}
          position={[0, 0.12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={0.1 + f * 0.35}
        >
          <torusGeometry args={[1, 0.06, 6, 32]} />
          <meshStandardMaterial
            color="#ffd43b"
            emissive="#ffd43b"
            emissiveIntensity={1.2}
            transparent
            opacity={1 - f}
          />
        </mesh>
      );
    })}
  </group>
);

/** Escritorio: cubierta a la altura MESA, cuatro patas; sin panel al frente (caben las rodillas). */
const Escritorio: React.FC<{ w?: number; d?: number; color?: string }> = ({
  w = 1.3,
  d = 0.62,
  color = "#6b3e1f",
}) => (
  <group>
    <Caja a={[w, 0.05, d]} p={[0, MESA - 0.025, 0]} c={color} />
    {[-1, 1].map((sx) =>
      [-1, 1].map((sz) => (
        <Caja
          key={`${sx}${sz}`}
          a={[0.05, MESA - 0.05, 0.05]}
          p={[sx * (w / 2 - 0.05), (MESA - 0.05) / 2, sz * (d / 2 - 0.05)]}
          c="#3d2412"
        />
      )),
    )}
  </group>
);

/** Monitor con la pantalla mirando a +Z. */
const Monitor: React.FC<{ tex?: THREE.Texture; color?: string }> = ({
  tex,
  color = "#1c7ed6",
}) => (
  <group>
    <Caja a={[0.22, 0.02, 0.16]} p={[0, 0.01, 0]} c="#212529" />
    <Caja a={[0.04, 0.22, 0.04]} p={[0, 0.13, -0.02]} c="#212529" />
    <Caja a={[0.62, 0.38, 0.04]} p={[0, 0.42, 0]} c="#212529" />
    <mesh position={[0, 0.42, 0.021]}>
      <planeGeometry args={[0.57, 0.33]} />
      {tex ? (
        <meshStandardMaterial
          map={tex}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.5}
        />
      ) : (
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
        />
      )}
    </mesh>
  </group>
);

/** Silla de oficina: asiento con la parte de arriba a 0.44 m (donde se apoya SENTADO); respaldo atrás (−Z). */
const Silla: React.FC<{ color?: string }> = ({ color = "#212529" }) => (
  <group>
    <Caja a={[0.46, 0.06, 0.44]} p={[0, 0.41, 0]} c={color} />
    <Caja a={[0.44, 0.5, 0.05]} p={[0, 0.72, -0.24]} c={color} />
    <Caja a={[0.05, 0.36, 0.05]} p={[0, 0.2, 0]} c="#868e96" m={0.6} />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <Caja
          key={i}
          a={[0.3, 0.03, 0.04]}
          p={[Math.sin(a) * 0.15, 0.03, Math.cos(a) * 0.15]}
          r={[0, a + Math.PI / 2, 0]}
          c="#868e96"
          m={0.6}
        />
      );
    })}
  </group>
);

/**
 * Puesto de trabajo: silla en el origen (la persona mira a +Z), escritorio enfrente, monitor en la esquina
 * izquierda girado hacia la persona y la base del teléfono a la derecha.
 * `tel`: 0 = auricular en la base, 1 = en la mano (al oído). `cuelga` 0..1 = mano bajando a la base.
 */
const Puesto: React.FC<{
  aspecto: Aspecto;
  tel: number;
  s: number;
  suena?: boolean;
  cuelga?: number;
  pantalla?: THREE.Texture;
}> = ({ aspecto, tel, s, suena = false, cuelga = 0, pantalla }) => {
  const pose: Pose =
    cuelga > 0
      ? mezclaPose(SENTADO_TEL, SENTADO_CUELGA, clamp01(cuelga))
      : tel > 0
        ? mezclaPose(SENTADO, SENTADO_TEL, clamp01(tel))
        : SENTADO;
  const enMano = tel >= 1 && cuelga < 0.7;
  const monitor: [number, number] = [-0.42, 0.7];
  return (
    <group>
      <Silla />
      <Humanoide
        pose={{ ...pose, pos: [0, 0.5, 0], rotY: 0 }}
        aspecto={aspecto}
        enManoD={enMano ? <Auricular /> : undefined}
      />
      <group position={[0, 0, 0.62]}>
        <Escritorio />
      </group>
      <group
        position={[monitor[0], MESA, monitor[1]]}
        rotation={[0, mirarA(monitor, [0, 0]), 0]}
      >
        <Monitor tex={pantalla} />
      </group>
      <group position={[0.42, MESA, 0.55]} rotation={[0, -0.3, 0]}>
        <BaseTel auricular={!enMano} suena={suena ? s + 0.01 : 0} />
        {suena ? <Timbre s={s} /> : null}
      </group>
      {/* teclado y taza */}
      <Caja a={[0.42, 0.02, 0.14]} p={[-0.05, MESA + 0.01, 0.5]} c="#343a40" />
      <mesh castShadow position={[0.15, MESA + 0.05, 0.75]}>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 16]} />
        <meshStandardMaterial color="#e03131" />
      </mesh>
    </group>
  );
};

/** Tarjeta de perfil que se voltea: frente "verificada" (palomita azul) y reverso "hackeada" (tache rojo). */
const dibujaPerfil = (
  g: CanvasRenderingContext2D,
  nombre: string,
  color: string,
  letra: string,
  hackeada: boolean,
) => {
  g.fillStyle = hackeada ? "#fff5f5" : "#ffffff";
  g.fillRect(0, 0, 640, 300);
  g.fillStyle = color;
  g.beginPath();
  g.arc(130, 150, 95, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#fff";
  g.font = "bold 110px sans-serif";
  g.textAlign = "center";
  g.fillText(letra, 130, 190);
  g.textAlign = "left";
  g.fillStyle = TINTA;
  g.font = `bold ${nombre.length > 7 ? 56 : 64}px sans-serif`;
  g.fillText(nombre, 250, 135);
  g.fillStyle = hackeada ? "#e03131" : "#1c7ed6";
  g.beginPath();
  g.arc(282, 205, 34, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#fff";
  g.lineWidth = 11;
  g.beginPath();
  if (hackeada) {
    g.moveTo(264, 187);
    g.lineTo(300, 223);
    g.moveTo(300, 187);
    g.lineTo(264, 223);
  } else {
    g.moveTo(264, 206);
    g.lineTo(278, 220);
    g.lineTo(302, 192);
  }
  g.stroke();
  g.fillStyle = hackeada ? "#e03131" : "#868e96";
  g.font = "bold 40px sans-serif";
  g.fillText(hackeada ? "hackeada" : "verificada", 330, 220);
};

const Tarjeta: React.FC<{
  nombre: string;
  color: string;
  letra: string;
  giro: number;
}> = ({ nombre, color, letra, giro }) => {
  const frente = useTex(640, 300, (g) =>
    dibujaPerfil(g, nombre, color, letra, false),
  );
  const reverso = useTex(640, 300, (g) =>
    dibujaPerfil(g, nombre, color, letra, true),
  );
  return (
    <group rotation={[0, giro * Math.PI, 0]}>
      <Caja a={[0.84, 0.41, 0.03]} c="#dee2e6" />
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.8, 0.375]} />
        <meshStandardMaterial map={frente} />
      </mesh>
      {/* el reverso se gira 180° para que su texto no salga al revés */}
      <mesh position={[0, 0, -0.016]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.8, 0.375]} />
        <meshStandardMaterial map={reverso} />
      </mesh>
    </group>
  );
};

const PERFILES = [
  { nombre: "Obama", color: "#1c7ed6", letra: "O" },
  { nombre: "Elon Musk", color: "#495057", letra: "E" },
  { nombre: "Apple", color: "#2b8a3e", letra: "A" },
];

/* ---------------- 2D ---------------- */

export const Velo: React.FC<{ alto?: number; abajo?: boolean }> = ({
  alto = 700,
  abajo = false,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      [abajo ? "bottom" : "top"]: 0,
      height: alto,
      background: `linear-gradient(${abajo ? "0deg" : "180deg"}, #0b1630ee 0%, #0b1630aa 55%, transparent)`,
    }}
  />
);

export const Etiqueta: React.FC<{
  children: React.ReactNode;
  fondo?: string;
  size?: number;
}> = ({ children, fondo = C.yellow, size = 60 }) => (
  <div
    style={{
      background: fondo,
      color: "#0b1630",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      borderRadius: 24,
      padding: "6px 30px",
      border: `6px solid ${TINTA}`,
      boxShadow: `8px 8px 0 ${TINTA}`,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

export const Pop: React.FC<{ en: number; children: React.ReactNode }> = ({
  en,
  children,
}) => {
  const f = useCurrentFrame();
  const p = usePop(Math.round(en * 30), 10);
  return (
    <div
      style={{
        opacity: f >= Math.round(en * 30) ? 1 : 0,
        scale: String(interpolate(p, [0, 1], [1.3, 1])),
      }}
    >
      {children}
    </div>
  );
};

/* ---------------- 1 · Gancho: el cuarto del chico ---------------- */

const Cama: React.FC = () => (
  <group>
    <Caja a={[1.0, 0.3, 2.0]} p={[0, 0.15, 0]} c="#5c3a1e" />
    <Caja a={[0.94, 0.16, 1.94]} p={[0, 0.38, 0]} c="#f1f3f5" />
    <Caja a={[0.96, 0.06, 1.3]} p={[0, 0.48, 0.32]} c="#c92a2a" />
    <Caja a={[0.6, 0.1, 0.3]} p={[0, 0.51, -0.78]} c="#e9ecef" />
    <Caja a={[1.0, 0.7, 0.06]} p={[0, 0.35, -1.0]} c="#5c3a1e" />
  </group>
);

const CuartoChico: React.FC<{ cam: Camara; children?: React.ReactNode }> = ({
  cam,
  children,
}) => {
  const poster = useTex(300, 420, (g) => {
    g.fillStyle = "#0b7285";
    g.fillRect(0, 0, 300, 420);
    g.fillStyle = "#ffd43b";
    g.beginPath();
    g.arc(150, 170, 90, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e03131";
    g.fillRect(60, 300, 180, 60);
    g.fillStyle = "#fff";
    g.font = "bold 46px sans-serif";
    g.textAlign = "center";
    g.fillText("GAME", 150, 345);
  });
  const juego = useTex(320, 200, (g) => {
    g.fillStyle = "#0b1d3a";
    g.fillRect(0, 0, 320, 200);
    g.fillStyle = "#51cf66";
    for (let i = 0; i < 9; i++)
      g.fillRect(20 + i * 32, 140 - (i % 3) * 30, 22, 22);
  });
  return (
    <Lienzo
      cam={cam}
      fondo="#1864ab"
      ambiente={0.3}
      luz={{ pos: [2.5, 5, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#8a5a2b" roughness={0.8} />
      </mesh>
      {/* pared del fondo (azul) y lateral izquierda (naranja) */}
      <mesh receiveShadow position={[0, 2, -1.6]}>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial color="#1864ab" roughness={0.9} />
      </mesh>
      <mesh
        receiveShadow
        position={[-2.2, 2, 0.5]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[6, 4]} />
        <meshStandardMaterial color="#d9480f" roughness={0.9} />
      </mesh>
      <group position={[0.2, 2.0, -1.58]}>
        <Ventana w={0.9} h={0.8} luz />
      </group>
      <mesh position={[-0.95, 1.75, -1.58]}>
        <planeGeometry args={[0.42, 0.58]} />
        <meshStandardMaterial map={poster} />
      </mesh>
      <group position={[-1.6, 0, -0.55]}>
        <Cama />
      </group>
      {/* escritorio contra la pared del fondo: el monitor mira hacia el cuarto (+Z), donde se sentaría el chico */}
      <group position={[0.75, 0, -1.2]}>
        <Escritorio w={1.2} d={0.6} />
        <group position={[0, MESA, -0.05]}>
          <Monitor tex={juego} />
        </group>
        <group position={[-0.42, MESA, 0.12]} rotation={[0, 0.3, 0]}>
          {/* la base del inalámbrico, sin auricular: lo trae el chico en la mano */}
          <BaseTel auricular={false} />
        </group>
      </group>
      {children}
    </Lienzo>
  );
};

const CAM_CUARTO: Camara = {
  pos: [0.25, 1.65, 4.4],
  mira: [0.1, 1.55, 0],
  fov: 42,
};

const Gancho = () => {
  const s = useCurrentFrame() / 30;
  const cam = camaraEn(
    [
      [0, CAM_CUARTO],
      [DUR.q1 + 0.2, { pos: [0.2, 1.62, 3.8], mira: [0.1, 1.55, 0], fov: 42 }],
    ],
    s,
  );
  return (
    <>
      <CuartoChico cam={cam}>
        {/* el chico mira a la cámara con el auricular al oído (mano derecha = lado izquierdo de la pantalla) */}
        <Humanoide
          pose={{ ...EN_TEL, pos: [-0.4, 0.925, 0.1], rotY: 0.15 }}
          aspecto={CHAVO}
          enManoD={<Auricular />}
        />
        {PERFILES.map((p, i) => (
          <group
            key={p.nombre}
            position={[0.5, 1.95 - i * 0.5, 0.55]}
            rotation={[0, -0.12, 0]}
          >
            <Tarjeta {...p} giro={clamp01((s - 1.2 - i * 0.6) / 0.35)} />
          </group>
        ))}
      </CuartoChico>
      <Velo alto={520} />
      <Centro top={230}>
        <Etiqueta fondo="#ffd43b" size={78}>
          17 años · 📞 1 llamada
        </Etiqueta>
      </Centro>
      {[0, 1, 2].map((i) => (
        <Sfx
          key={i}
          src="pop.wav"
          at={Math.round((1.2 + i * 0.6) * 30)}
          volume={0.3}
        />
      ))}
    </>
  );
};

/* ---------------- 2 · Analogía: el hotel ---------------- */

const Mostrador: React.FC = () => (
  <group>
    <Caja
      a={[2.6, MOSTRADOR - 0.06, 0.6]}
      p={[0, (MOSTRADOR - 0.06) / 2, 0]}
      c="#7c4a21"
    />
    <Caja
      a={[2.7, 0.06, 0.7]}
      p={[0, MOSTRADOR - 0.03, 0]}
      c="#2b2d42"
      m={0.3}
    />
    {[-0.9, -0.3, 0.3, 0.9].map((x) => (
      <Caja key={x} a={[0.5, 0.7, 0.02]} p={[x, 0.5, 0.31]} c="#9c5a2a" />
    ))}
  </group>
);

const Llavero: React.FC = () => {
  const r = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i * 37) % 5 !== 0),
    [],
  );
  return (
    <group>
      <Caja a={[1.5, 0.95, 0.05]} p={[0, 0, 0]} c="#5c3a1e" />
      {r.map((hay, i) => {
        const x = -0.55 + (i % 4) * 0.37;
        const y = 0.28 - Math.floor(i / 4) * 0.3;
        return (
          <group key={i} position={[x, y, 0.04]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.06, 8]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.8} />
            </mesh>
            {hay ? (
              <group position={[0, -0.08, 0.02]}>
                <Caja a={[0.03, 0.1, 0.01]} c="#f2b705" m={0.7} />
                <Caja a={[0.08, 0.06, 0.012]} p={[0, -0.09, 0]} c="#e03131" />
              </group>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

/** Llave maestra acostada: el anillo y la varilla quedan sobre el plano XZ (apoyada en la cubierta). */
const LlaveMaestra: React.FC = () => {
  const etiqueta = useTex(400, 160, (g) => {
    g.fillStyle = "#fff4d6";
    g.fillRect(0, 0, 400, 160);
    g.fillStyle = "#c92a2a";
    g.font = "bold 74px sans-serif";
    g.textAlign = "center";
    g.fillText("MAESTRA", 200, 108);
  });
  return (
    <group>
      <mesh castShadow position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.03, 12, 28]} />
        <meshStandardMaterial
          color="#f2b705"
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh
        castShadow
        position={[0, 0.03, -0.3]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.022, 0.022, 0.4, 12]} />
        <meshStandardMaterial
          color="#f2b705"
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>
      {[-0.4, -0.47].map((z) => (
        <Caja
          key={z}
          a={[0.08, 0.03, 0.04]}
          p={[0.05, 0.03, z]}
          c="#f2b705"
          m={0.75}
        />
      ))}
      {/* etiqueta acostada, con el texto hacia arriba y orientado hacia la cámara */}
      <group position={[0.24, 0.008, 0.12]} rotation={[0, -0.3, 0]}>
        <Caja a={[0.3, 0.012, 0.12]} c="#fff4d6" />
        <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.29, 0.11]} />
          <meshStandardMaterial map={etiqueta} />
        </mesh>
      </group>
    </group>
  );
};

const Campana: React.FC = () => (
  <group>
    <mesh castShadow position={[0, 0.01, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
      <meshStandardMaterial color="#212529" />
    </mesh>
    <mesh castShadow position={[0, 0.02, 0]}>
      <sphereGeometry args={[0.06, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#f2b705" metalness={0.8} roughness={0.2} />
    </mesh>
  </group>
);

const Hotel: React.FC<{ cam: Camara; children?: React.ReactNode }> = ({
  cam,
  children,
}) => {
  const letrero = useTex(700, 160, (g) => {
    g.fillStyle = "#2b2d42";
    g.fillRect(0, 0, 700, 160);
    g.fillStyle = "#ffd43b";
    g.font = "bold 92px sans-serif";
    g.textAlign = "center";
    g.fillText("RECEPCIÓN", 350, 115);
  });
  return (
    <Lienzo
      cam={cam}
      fondo="#7f1d1d"
      ambiente={0.3}
      luz={{ pos: [2, 5, 4], intensidad: 4 }}
      contorno={0.004}
    >
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1b4332" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 2, -1.4]}>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.9} />
      </mesh>
      <group position={[0.3, 1.7, -1.36]}>
        <Llavero />
      </group>
      <mesh position={[0, 0.8, 0.335]}>
        <planeGeometry args={[1.3, 0.3]} />
        <meshStandardMaterial
          map={letrero}
          emissive="#ffffff"
          emissiveMap={letrero}
          emissiveIntensity={0.3}
        />
      </mesh>
      <Mostrador />
      <group position={[-0.95, MOSTRADOR, 0.1]}>
        <Campana />
      </group>
      {/* lámpara de mostrador */}
      <group position={[1.05, MOSTRADOR, -0.1]}>
        <Caja a={[0.14, 0.03, 0.14]} p={[0, 0.015, 0]} c="#212529" />
        <Caja a={[0.025, 0.36, 0.025]} p={[0, 0.2, 0]} c="#adb5bd" m={0.7} />
        <mesh castShadow position={[0, 0.42, 0]}>
          <coneGeometry args={[0.12, 0.14, 20, 1, true]} />
          <meshStandardMaterial color="#2b8a3e" side={THREE.DoubleSide} />
        </mesh>
      </group>
      {children}
    </Lienzo>
  );
};

const Analogia1 = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Hotel
        cam={camaraEn(
          [
            [0, { pos: [0.2, 2.0, 3.4], mira: [0.1, 1.5, -0.3], fov: 42 }],
            [
              DUR.q2,
              { pos: [0.1, 1.95, 3.0], mira: [0.05, 1.5, -0.3], fov: 42 },
            ],
          ],
          s,
        )}
      >
        {/* la recepcionista, detrás del mostrador, contesta el inalámbrico; la base queda en el mostrador sin auricular */}
        <Humanoide
          pose={{ ...EN_TEL, pos: [0, 0.925, -0.65], rotY: 0 }}
          aspecto={RECEPCIONISTA}
          enManoD={<Auricular />}
        />
        <group position={[0.55, MOSTRADOR, -0.05]} rotation={[0, -0.3, 0]}>
          <BaseTel auricular={false} />
        </group>
      </Hotel>
      <Velo alto={520} />
      <Centro top={230}>
        <Pop en={0.25}>
          <Etiqueta fondo="#ffffff" size={66}>
            📞 «Hola, soy el técnico»
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="pop.wav" at={8} volume={0.3} />
    </>
  );
};

const Analogia2 = () => {
  const s = useCurrentFrame() / 30;
  // la llave se desliza sobre la cubierta, de la mano de la recepcionista hacia la cámara
  const k = interpolate(s, [0.2, 1.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const z = -0.15 + (1 - (1 - k) * (1 - k)) * 0.42;
  return (
    <>
      <Hotel
        cam={{ pos: [0.25, 2.05, 1.7], mira: [0.05, 1.2, -0.15], fov: 42 }}
      >
        <Humanoide
          pose={{
            ...mezclaPose(DE_PIE, ENTREGA, clamp01(s / 0.3)),
            pos: [-0.12, 0.925, -0.6],
            rotY: 0,
          }}
          aspecto={RECEPCIONISTA}
        />
        {/* ya colgó: el auricular está en su base */}
        <group position={[0.55, MOSTRADOR, -0.05]} rotation={[0, -0.3, 0]}>
          <BaseTel />
        </group>
        <group position={[-0.2, MOSTRADOR, z]} rotation={[0, 0.5, 0]}>
          <LlaveMaestra />
        </group>
        <pointLight
          position={[-0.1, 1.6, 0.5]}
          color="#ffd43b"
          intensity={1.5}
          distance={1.5}
        />
      </Hotel>
      <Velo alto={480} />
      <Centro top={230}>
        <Pop en={0.9}>
          <Etiqueta fondo="#ffd43b" size={74}>
            🔑 la llave maestra
          </Etiqueta>
        </Pop>
      </Centro>
      <Sfx src="whoosh.wav" at={6} volume={0.3} />
      <Sfx src="ding.wav" at={30} volume={0.3} />
    </>
  );
};

/* ---------------- 3 · Concepto: la computadora blindada contra la persona ---------------- */

const Rack: React.FC<{ s: number }> = ({ s }) => (
  <group>
    <Caja a={[0.8, 2.0, 0.7]} p={[0, 1.0, 0]} c="#212529" m={0.4} />
    {Array.from({ length: 9 }, (_, i) => (
      <group key={i} position={[0, 0.25 + i * 0.2, 0.355]}>
        <Caja a={[0.7, 0.15, 0.02]} c="#343a40" m={0.4} />
        {[0, 1, 2].map((j) => {
          const on = Math.sin(s * 7 + i * 1.7 + j * 2.3) > 0;
          return (
            <Caja
              key={j}
              a={[0.03, 0.03, 0.01]}
              p={[0.22 + j * 0.05, 0, 0.015]}
              c={on ? "#51cf66" : "#1b4332"}
              e={on ? 1.5 : 0}
            />
          );
        })}
      </group>
    ))}
    {/* cadenas cruzadas al frente */}
    {[0.55, -0.55].map((a) => (
      <group key={a} position={[0, 1.0, 0.39]} rotation={[0, 0, a]}>
        {Array.from({ length: 11 }, (_, i) => (
          <mesh
            key={i}
            castShadow
            position={[0, -1.0 + i * 0.2, 0]}
            rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}
          >
            <torusGeometry args={[0.06, 0.018, 8, 16]} />
            <meshStandardMaterial
              color="#adb5bd"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    ))}
    <group position={[0, 0.95, 0.5]} scale={0.42}>
      <Candado3D />
    </group>
  </group>
);

const Oficina: React.FC<{
  cam: Camara;
  children: React.ReactNode;
  muro?: string;
}> = ({ cam, children, muro = "#0b7285" }) => (
  <Lienzo
    cam={cam}
    fondo={muro}
    ambiente={0.3}
    luz={{ pos: [2.5, 5, 4], intensidad: 4 }}
    contorno={0.004}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#495057" roughness={0.7} />
    </mesh>
    <mesh receiveShadow position={[0, 2, -2.2]}>
      <planeGeometry args={[10, 4]} />
      <meshStandardMaterial color={muro} roughness={0.9} />
    </mesh>
    {children}
  </Lienzo>
);

const PANTALLA_TRABAJO = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#e9ecef";
  g.fillRect(0, 0, 320, 190);
  g.fillStyle = "#1c7ed6";
  g.fillRect(0, 0, 320, 34);
  g.fillStyle = "#adb5bd";
  for (let i = 0; i < 5; i++)
    g.fillRect(20, 52 + i * 26, 180 + (i % 2) * 70, 12);
};

const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const pantalla = useTex(320, 190, PANTALLA_TRABAJO);
  const mitad = DUR.q4 * 0.5;
  const cam = camaraEn(
    [
      [0, { pos: [-0.7, 1.7, 3.2], mira: [-0.95, 1.2, -0.5], fov: 44 }],
      [
        mitad - 0.2,
        { pos: [-0.5, 1.7, 3.2], mira: [-0.8, 1.2, -0.5], fov: 44 },
      ],
      [
        mitad + 0.6,
        { pos: [0.75, 1.75, 3.0], mira: [0.75, 1.05, -0.2], fov: 44 },
      ],
    ],
    s,
  );
  return (
    <>
      <Oficina cam={cam}>
        <group position={[-1.05, 0, -0.9]}>
          <Rack s={s} />
        </group>
        <group position={[0.75, 0, -0.55]}>
          <Puesto aspecto={EMPLEADOS[0]} tel={1} s={s} pantalla={pantalla} />
        </group>
      </Oficina>
      <Velo alto={560} />
      <Centro top={220}>
        <Etiqueta fondo="#ffd43b" size={70}>
          ingeniería social
        </Etiqueta>
        <div style={{ marginTop: 24 }}>
          {s < mitad ? (
            <Etiqueta fondo="#69db7c" size={50}>
              🔐 la computadora: blindada
            </Etiqueta>
          ) : (
            <Pop en={mitad}>
              <Etiqueta fondo="#ff8787" size={50}>
                🙋 la persona: se le engaña
              </Etiqueta>
            </Pop>
          )}
        </div>
      </Centro>
      <Sfx src="whoosh.wav" at={Math.round(mitad * 30)} volume={0.3} />
    </>
  );
};

/* ---------------- 4 · Ejemplo real: Twitter, julio de 2020 ---------------- */

const PanelCuentas: React.FC<{ n: number }> = ({ n }) => (
  <group>
    <Caja a={[2.3, 2.25, 0.08]} c="#212529" m={0.3} />
    <Caja a={[2.16, 2.11, 0.01]} p={[0, 0, 0.045]} c="#0b1d3a" />
    {Array.from({ length: 130 }, (_, i) => {
      const col = i % 10;
      const fila = Math.floor(i / 10);
      // se encienden en un orden mezclado (no fila por fila)
      const orden = (i * 47) % 130;
      const roja = orden < n;
      return (
        <Caja
          key={i}
          a={[0.17, 0.12, 0.012]}
          p={[-0.945 + col * 0.21, 0.96 - fila * 0.16, 0.056]}
          c={roja ? "#e03131" : "#1c7ed6"}
          e={roja ? 0.9 : 0.35}
        />
      );
    })}
  </group>
);

const Ejemplo = () => {
  const s = useCurrentFrame() / 30;
  const pantalla = useTex(320, 190, PANTALLA_TRABAJO);
  const contesta = 1.4;
  const corte = DUR.q5 * 0.5;
  const n = Math.round(
    interpolate(s, [corte + 0.4, DUR.q5 - 0.6], [0, 130], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const cam = camaraEn(
    [
      [0, { pos: [0.3, 1.9, 4.6], mira: [0, 1.1, -0.4], fov: 44 }],
      [corte - 0.3, { pos: [0.1, 1.9, 4.2], mira: [0, 1.1, -0.4], fov: 44 }],
      [corte + 0.7, { pos: [0, 1.95, 2.6], mira: [0, 1.95, -2.2], fov: 44 }],
    ],
    s,
  );
  const tel = clamp01((s - contesta) / 0.4);
  return (
    <>
      <Oficina cam={cam} muro="#5f3dc4">
        {[-1.35, 0, 1.35].map((x, i) => (
          <group key={x} position={[x, 0, -0.5 + (i === 1 ? -0.25 : 0)]}>
            <Puesto
              aspecto={EMPLEADOS[i]}
              tel={tel}
              s={s}
              suena={s < contesta}
              pantalla={pantalla}
            />
          </group>
        ))}
        <group position={[0, 1.95, -2.15]}>
          <PanelCuentas n={n} />
        </group>
      </Oficina>
      {s < corte ? (
        <>
          <Velo alto={560} />
          <Centro top={230}>
            <Sub size={46} color={C.dim}>
              Twitter · julio de 2020
            </Sub>
            <div style={{ marginTop: 10 }}>
              <Pop en={contesta}>
                <Etiqueta fondo="#ffffff" size={62}>
                  📞 «Soy de soporte técnico»
                </Etiqueta>
              </Pop>
            </div>
          </Centro>
        </>
      ) : (
        <>
          <Velo alto={640} abajo />
          <Centro top={1230}>
            <div
              style={{
                background: "#0b1630f2",
                border: `6px solid ${TINTA}`,
                borderRadius: 28,
                padding: "10px 40px 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                boxShadow: `10px 10px 0 ${TINTA}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                <Grande size={150} color="#ff8787">
                  {n}
                </Grande>
                <span
                  style={{
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 64,
                    color: C.ink,
                  }}
                >
                  {n === 1 ? "cuenta" : "cuentas"}
                </span>
              </div>
              <Pop en={DUR.q5 - 2.6}>
                <Sub size={50} color={C.yellow}>
                  + 100,000 USD en bitcoin
                </Sub>
              </Pop>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 28,
                  color: C.dim,
                  marginTop: 14,
                }}
              >
                Depto. de Justicia de EE. UU. · 2020
              </div>
            </div>
          </Centro>
        </>
      )}
      <Sfx src="tick.wav" at={6} volume={0.25} />
      <Sfx src="pop.wav" at={Math.round(contesta * 30)} volume={0.3} />
      <Sfx src="whoosh.wav" at={Math.round(corte * 30)} volume={0.3} />
      <Sfx src="ding.wav" at={Math.round((DUR.q5 - 0.6) * 30)} volume={0.35} />
    </>
  );
};

/* ---------------- 5 · Cierre en bucle: cuelga ---------------- */

const Final = () => {
  const s = useCurrentFrame() / 30;
  const pantalla = useTex(320, 190, PANTALLA_TRABAJO);
  const cuelga = clamp01((s - 0.2) / 0.5);
  return (
    <>
      <Oficina
        cam={{ pos: [0.95, 1.6, 1.9], mira: [0.85, 1.0, -0.2], fov: 44 }}
      >
        <group position={[0.75, 0, -0.55]}>
          <Puesto
            aspecto={EMPLEADOS[0]}
            tel={1}
            s={s}
            cuelga={cuelga}
            pantalla={pantalla}
          />
        </group>
      </Oficina>
      <Velo alto={560} />
      <Centro top={230}>
        <Etiqueta fondo="#ffd43b" size={64}>
          📞 cuelga y llama tú
        </Etiqueta>
        <Sub size={44} color={C.ink}>
          al número oficial
        </Sub>
      </Centro>
      <Sfx src="pop.wav" at={Math.round(0.6 * 30)} volume={0.35} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho cuarto 3D", voz: "q1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía hotel 3D", voz: "q2", Comp: Analogia1, aire: 3 },
  { nombre: "2 Analogía llave 3D", voz: "q3", Comp: Analogia2, aire: 5 },
  { nombre: "3 Concepto oficina 3D", voz: "q4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo Twitter 3D", voz: "q5", Comp: Ejemplo, aire: 6 },
  { nombre: "5 Cierre cuelga 3D", voz: "q6", Comp: Final, aire: 3 },
];

export const TOTAL_CIBER4 = linea(S, ESCENAS).total;

export const Llamada: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ff8787" />
);

/** Para la miniatura: el chico con el inalámbrico y las tarjetas ya volteadas ("hackeada"). */
export const LlamadaMini: React.FC = () => (
  <CuartoChico cam={{ pos: [0.2, 1.75, 4.6], mira: [0.1, 1.85, 0], fov: 42 }}>
    <Humanoide
      pose={{ ...EN_TEL, pos: [-0.4, 0.925, 0.1], rotY: 0.15 }}
      aspecto={CHAVO}
      enManoD={<Auricular />}
    />
    {PERFILES.map((p, i) => (
      <group
        key={p.nombre}
        position={[0.5, 1.75 - i * 0.5, 0.55]}
        rotation={[0, -0.12, 0]}
      >
        <Tarjeta {...p} giro={1} />
      </group>
    ))}
  </CuartoChico>
);
