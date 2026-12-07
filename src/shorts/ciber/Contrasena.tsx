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
import { camaraEn, temblor } from "../../kit/three/Camara";
import { rebote, resorte } from "../../kit/three/Fisica";

// "Tu contraseña de 8 letras cae en 2 segundos" — fuerza bruta.
// Velocidad real: una RTX 4090 prueba ~160 mil millones de claves/s (hashcat, MD5); se usa 100 mil millones/s.
// Cálculo propio: 26^8 ≈ 2.1e11 → 2 s; 95^8 → 18 h; 7,776^5 (5 palabras al azar) → 9 años. Ejemplo simplificado.
// Regla de la serie: se explica cómo protegerse, no cómo atacar. Estilo: sombras, sin pasteles, utilería con detalle.

const S = "ciber1" as const;
const FONDO = "#0b132b";
const ACERO = "#3a506b";

const lienzo = (
  w: number,
  h: number,
  dibuja: (g: CanvasRenderingContext2D) => void,
) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
};

/** Tira con letras (o dígitos) alrededor de un dial; se repite para que gire sin fin. */
const useTira = (simbolos: string, fondo = "#1c2541", tinta = "#ffd43b") =>
  useMemo(
    () =>
      lienzo(64 * simbolos.length, 64, (g) => {
        g.fillStyle = fondo;
        g.fillRect(0, 0, 64 * simbolos.length, 64);
        g.fillStyle = tinta;
        g.font = "bold 46px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        [...simbolos].forEach((ch, i) => g.fillText(ch, 32 + i * 64, 34));
        g.fillStyle = "#0b132b";
        for (let i = 0; i <= simbolos.length; i++)
          g.fillRect(i * 64 - 1, 0, 2, 64);
      }),
    [simbolos, fondo, tinta],
  );

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITOS = "0123456789";

/** Dial cilíndrico que gira mostrando símbolos. */
const Dial: React.FC<{
  giro: number;
  simbolos?: string;
  r?: number;
  ancho?: number;
}> = ({ giro, simbolos = LETRAS, r = 0.09, ancho = 0.11 }) => {
  const tira = useTira(simbolos);
  return (
    <mesh castShadow rotation={[giro, 0, Math.PI / 2]}>
      <cylinderGeometry args={[r, r, ancho, 32, 1]} />
      <meshStandardMaterial map={tira} roughness={0.4} metalness={0.3} />
    </mesh>
  );
};

/** Caja de esquinas redondeadas. */
const useCaja = (w: number, h: number, d: number, r: number) =>
  useMemo(() => {
    const s = new THREE.Shape();
    const x = w / 2;
    const y = h / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.quadraticCurveTo(x, -y, x, -y + r);
    s.lineTo(x, y - r);
    s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y);
    s.quadraticCurveTo(-x, y, -x, y - r);
    s.lineTo(-x, -y + r);
    s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: d - 0.06,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 4,
      curveSegments: 8,
    });
    g.translate(0, 0, -(d - 0.06) / 2);
    g.computeVertexNormals();
    return g;
  }, [w, h, d, r]);

/** Caja fuerte: cuerpo de acero, puerta con bisagra, 8 diales de letras, manija de volante y lingotes dentro. */
const CajaFuerte: React.FC<{
  abre: number;
  giro: number;
  diales?: number;
  simbolos?: string;
  color?: string;
}> = ({ abre, giro, diales = 8, simbolos = LETRAS, color = ACERO }) => {
  const cuerpo = useCaja(1.6, 1.5, 1.2, 0.12);
  const puerta = useCaja(1.4, 1.3, 0.12, 0.08);
  return (
    <group>
      <mesh castShadow receiveShadow geometry={cuerpo} position={[0, 0.85, 0]}>
        <meshPhysicalMaterial
          color={color}
          metalness={0.7}
          roughness={0.35}
          clearcoat={0.5}
        />
      </mesh>
      {/* interior: hueco oscuro con lingotes que brillan */}
      <mesh position={[0, 0.85, 0.607]}>
        <planeGeometry args={[1.28, 1.18]} />
        <meshStandardMaterial color="#05070d" roughness={1} />
      </mesh>
      {[-0.32, 0, 0.32].map((x) =>
        [0, 1].map((k) => (
          <mesh
            key={`${x}${k}`}
            castShadow
            position={[x, 0.36 + k * 0.12, 0.66]}
          >
            <boxGeometry args={[0.26, 0.11, 0.12]} />
            <meshStandardMaterial
              color="#f59f00"
              metalness={0.9}
              roughness={0.2}
              emissive="#f08c00"
              emissiveIntensity={0.25 * abre}
            />
          </mesh>
        )),
      )}
      {/* patas */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} castShadow position={[x, 0.05, 0]}>
          <boxGeometry args={[0.2, 0.1, 1.0]} />
          <meshStandardMaterial color="#1c2541" metalness={0.5} />
        </mesh>
      ))}
      {/* puerta: gira sobre la bisagra izquierda */}
      <group position={[-0.7, 0.85, 0.62]} rotation={[0, -abre * 1.9, 0]}>
        <group position={[0.7, 0, 0.06]}>
          <mesh castShadow receiveShadow geometry={puerta}>
            <meshPhysicalMaterial
              color={color}
              metalness={0.75}
              roughness={0.3}
              clearcoat={0.7}
            />
          </mesh>
          {/* fila de diales */}
          {Array.from({ length: diales }).map((_, i) => (
            <group
              key={i}
              position={[(i - (diales - 1) / 2) * 0.15, 0.32, 0.1]}
            >
              <Dial giro={giro * (1 + i * 0.37) + i} simbolos={simbolos} />
            </group>
          ))}
          <mesh position={[0, 0.32, 0.07]}>
            <boxGeometry args={[diales * 0.15 + 0.06, 0.24, 0.02]} />
            <meshStandardMaterial color="#0b132b" metalness={0.4} />
          </mesh>
          {/* manija de volante */}
          <group position={[0, -0.22, 0.1]} rotation={[0, 0, abre * 3]}>
            <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.17, 0.02, 10, 32]} />
              <meshStandardMaterial
                color="#adb5bd"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
            {[0, 1, 2].map((k) => (
              <mesh key={k} castShadow rotation={[0, 0, (k * Math.PI) / 3]}>
                <boxGeometry args={[0.34, 0.025, 0.025]} />
                <meshStandardMaterial
                  color="#adb5bd"
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            ))}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.06, 16]} />
              <meshStandardMaterial color="#e03131" metalness={0.5} />
            </mesh>
          </group>
          {/* pernos */}
          {[-0.6, 0.6].map((x) =>
            [-0.55, 0.55].map((y) => (
              <mesh
                key={`${x}${y}`}
                position={[x, y, 0.07]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
                <meshStandardMaterial color="#adb5bd" metalness={0.9} />
              </mesh>
            )),
          )}
        </group>
      </group>
      {/* bisagras */}
      {[0.4, -0.4].map((y) => (
        <mesh key={y} castShadow position={[-0.72, 0.85 + y, 0.63]}>
          <cylinderGeometry args={[0.04, 0.04, 0.18, 12]} />
          <meshStandardMaterial color="#adb5bd" metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

const Cuarto: React.FC<{
  cam: Camara;
  children: React.ReactNode;
  fondo?: string;
}> = ({ cam, children, fondo = FONDO }) => (
  <Lienzo
    contorno={0.004}
    cam={cam}
    fondo={fondo}
    ambiente={0.3}
    luz={{ pos: [2.5, 6, 4], intensidad: 4 }}
  >
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#1c2541" roughness={0.6} metalness={0.2} />
    </mesh>
    <mesh receiveShadow position={[0, 3, -2.5]}>
      <planeGeometry args={[30, 8]} />
      <meshStandardMaterial color="#14213d" roughness={0.9} />
    </mesh>
    {children}
  </Lienzo>
);

const Velo: React.FC<{ alto?: number }> = ({ alto = 700 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: alto,
      background: `linear-gradient(${FONDO}f2 0%, ${FONDO}aa 55%, transparent)`,
    }}
  />
);

const Etiqueta: React.FC<{
  children: React.ReactNode;
  fondo?: string;
  size?: number;
}> = ({ children, fondo = C.yellow, size = 60 }) => (
  <div
    style={{
      background: fondo,
      color: FONDO,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      borderRadius: 24,
      padding: "6px 30px",
    }}
  >
    {children}
  </div>
);

const CAM_CAJA: Camara = { pos: [0.6, 1.5, 5.2], mira: [0, 0.85, 0], fov: 46 };

// 1 · Gancho (y cierre): los 8 diales giran y la caja se abre de golpe.
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const abre = resorte(s - 1.6, 1.4, 3.5) * 0.85;
  const cam = temblor(
    camaraEn(
      [
        [0, CAM_CAJA],
        [5, { pos: [0.4, 1.45, 4.6], mira: [0, 0.85, 0], fov: 46 }],
      ],
      s,
    ),
    s,
    Math.max(0, 1 - Math.abs(s - 1.65) * 5) * 0.25,
  );
  return (
    <>
      <Cuarto cam={cam}>
        <CajaFuerte abre={abre} giro={s * 18 * Math.max(0.05, 1 - s / 1.7)} />
        <pointLight
          position={[0, 1, 1.5]}
          color="#ffd43b"
          intensity={1.8 * abre}
          distance={2.5}
        />
      </Cuarto>
      <Velo />
      <Centro top={240}>
        <Grande size={190} color={C.yellow}>
          ⏱ 2 s
        </Grande>
        <Sub size={50} color={C.ink}>
          contraseña de <span style={{ color: "#ff8787" }}>8 letras</span>
        </Sub>
      </Centro>
      <Sfx src="boom.wav" at={49} volume={0.35} />
    </>
  );
};
const Gancho = () => <Portada />;

// 2a · Candado de bici: 4 ruedas de números que prueban todo.
const Candado = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const probadas = Math.min(9999, Math.floor(s * 2600));
  const cuerpo = useCaja(0.9, 0.32, 0.32, 0.12);
  return (
    <>
      <Cuarto cam={{ pos: [0.3, 1.25, 2.4], mira: [0, 0.95, 0], fov: 44 }}>
        {/* rueda de bici al fondo */}
        <group position={[0.2, 1.0, -0.8]}>
          <mesh castShadow>
            <torusGeometry args={[0.7, 0.04, 12, 48]} />
            <meshStandardMaterial color="#111" roughness={0.9} />
          </mesh>
          {Array.from({ length: 16 }).map((_, i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI) / 8]}>
              <boxGeometry args={[1.4, 0.008, 0.008]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.9} />
            </mesh>
          ))}
        </group>
        {/* cable del candado */}
        <mesh castShadow position={[0, 1.25, -0.4]} rotation={[0.3, 0, 0]}>
          <torusGeometry args={[0.45, 0.04, 12, 40, Math.PI * 1.3]} />
          <meshStandardMaterial color="#e03131" roughness={0.4} />
        </mesh>
        {/* cuerpo con 4 ruedas */}
        <mesh castShadow geometry={cuerpo} position={[0, 0.95, 0]}>
          <meshPhysicalMaterial
            color="#212529"
            roughness={0.3}
            clearcoat={0.8}
          />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[(i - 1.5) * 0.16, 0.95, 0.15]}>
            <Dial
              giro={(s * [2, 9, 40, 160][3 - i]) % (Math.PI * 2)}
              simbolos={DIGITOS}
              r={0.1}
              ancho={0.12}
            />
          </group>
        ))}
      </Cuarto>
      <Velo alto={640} />
      <Centro top={240}>
        <Sub size={48} color={C.ink}>
          probadas
        </Sub>
        <Grande size={150} color={C.yellow}>
          {String(probadas).padStart(4, "0")}
        </Grande>
        <Sub size={44} color={C.dim}>
          de 10,000 combinaciones
        </Sub>
      </Centro>
      <Sfx src="tick.wav" at={10} volume={0.25} />
    </>
  );
};

// 2b · Tarjeta gráfica: ventiladores, luces y un chorro de claves.
const Tarjeta = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const pcb = useCaja(2.4, 0.9, 0.12, 0.05);
  const claves = Array.from({ length: 40 }, (_, i) => {
    const t = (s * 1.6 + i / 40) % 1;
    return {
      x: 1.3 + t * 2.4,
      y: 0.9 + Math.sin(i * 7.1) * 0.35 + t * 0.6,
      z: Math.cos(i * 3.3) * 0.4,
      t,
      i,
    };
  });
  return (
    <>
      <Cuarto cam={{ pos: [0.9, 1.6, 3.4], mira: [0.7, 0.9, 0], fov: 46 }}>
        <group position={[0, 0.9, 0]} rotation={[0, 0.25, 0]}>
          <mesh castShadow geometry={pcb}>
            <meshPhysicalMaterial
              color="#343a40"
              metalness={0.6}
              roughness={0.35}
              clearcoat={0.6}
            />
          </mesh>
          {/* tira de luces */}
          <mesh position={[0, 0.44, 0.07]}>
            <boxGeometry args={[2.2, 0.03, 0.02]} />
            <meshStandardMaterial
              color="#7048e8"
              emissive="#7048e8"
              emissiveIntensity={1.5}
            />
          </mesh>
          {[-0.75, 0, 0.75].map((x) => (
            <group key={x} position={[x, -0.02, 0.08]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.33, 0.33, 0.03, 32, 1, true]} />
                <meshStandardMaterial color="#111" side={THREE.DoubleSide} />
              </mesh>
              <group rotation={[0, 0, s * 25]}>
                {Array.from({ length: 9 }).map((_, k) => (
                  <mesh
                    key={k}
                    castShadow
                    rotation={[0.35, 0, (k * Math.PI * 2) / 9]}
                    position={[0, 0, 0.01]}
                  >
                    <boxGeometry args={[0.04, 0.3, 0.01]} />
                    <meshStandardMaterial color="#1c2541" metalness={0.4} />
                  </mesh>
                ))}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.04, 20]} />
                  <meshStandardMaterial color="#e03131" />
                </mesh>
              </group>
            </group>
          ))}
          {/* placa trasera dorada (conectores) */}
          <mesh position={[0.1, -0.5, 0]}>
            <boxGeometry args={[1.4, 0.08, 0.06]} />
            <meshStandardMaterial
              color="#f59f00"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
        {claves.map((c) => (
          <mesh
            key={c.i}
            position={[c.x, c.y, c.z]}
            rotation={[c.t * 6, c.t * 4, 0]}
          >
            <boxGeometry args={[0.08, 0.05, 0.02]} />
            <meshStandardMaterial
              color={c.i % 3 ? "#51cf66" : "#ffd43b"}
              emissive={c.i % 3 ? "#2f9e44" : "#f08c00"}
              emissiveIntensity={0.9}
            />
          </mesh>
        ))}
      </Cuarto>
      <Velo alto={640} />
      <Centro top={240}>
        <Grande size={100} color={C.yellow}>
          100,000,000,000
        </Grande>
        <Sub size={48} color={C.ink}>
          claves por segundo 🎮
        </Sub>
      </Centro>
    </>
  );
};

// 3 · Concepto: cada letra más multiplica ×26 (cubos que caen con rebote).
const Cubo: React.FC<{
  letra: string;
  pos: [number, number, number];
  color: string;
}> = ({ letra, pos, color }) => {
  const t = useMemo(
    () =>
      lienzo(128, 128, (g) => {
        g.fillStyle = color;
        g.fillRect(0, 0, 128, 128);
        g.fillStyle = "#ffffff";
        g.font = "bold 90px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(letra, 64, 70);
      }),
    [letra, color],
  );
  const g = useCaja(0.3, 0.3, 0.3, 0.05);
  return (
    <mesh castShadow receiveShadow geometry={g} position={pos}>
      <meshPhysicalMaterial map={t} roughness={0.35} clearcoat={0.6} />
    </mesh>
  );
};
const COLORES = [
  "#e03131",
  "#1971c2",
  "#2f9e44",
  "#f08c00",
  "#7048e8",
  "#0c8599",
  "#d6336c",
  "#5c940d",
];
const Concepto = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const n = Math.min(8, Math.floor(s / 0.45) + 1);
  const comb = Math.pow(26, n);
  return (
    <>
      <Cuarto cam={{ pos: [0, 1.5, 5.0], mira: [0, 0.35, 0], fov: 46 }}>
        {Array.from({ length: n }).map((_, i) => {
          const dt = s - i * 0.45;
          const y = 0.15 + rebote(Math.max(0, dt), 1.4, 0.4);
          return (
            <Cubo
              key={i}
              letra={"PERRITOS"[i]}
              pos={[(i - 3.5) * 0.34, y, 0]}
              color={COLORES[i]}
            />
          );
        })}
      </Cuarto>
      <Velo alto={680} />
      <Centro top={240}>
        <Etiqueta>fuerza bruta</Etiqueta>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 70,
            color: C.ink,
            marginTop: 14,
          }}
        >
          26<sup style={{ fontSize: 40 }}>{n}</sup> ={" "}
          {comb.toLocaleString("en-US")}
        </div>
        <Sub size={44} color={C.dim}>
          cada letra más: <span style={{ color: C.yellow }}>×26</span>
        </Sub>
      </Centro>
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx
          key={i}
          src="pop.wav"
          at={Math.round(i * 0.45 * 30) + 8}
          volume={0.2}
        />
      ))}
    </>
  );
};

// 4 · Ejemplo real: 8 letras (abierta, 2 s) vs 5 palabras al azar (cerrada, 9 años).
const PALABRAS = ["gato", "nube", "tren", "mango", "silla"];
const Comparar = () => {
  const f = useCurrentFrame();
  const s = f / 30;
  const p = usePop(Math.round(3.4 * 30), 9);
  const anos = Math.min(
    9,
    Math.floor(
      interpolate(s, [3.4, 5.4], [0, 9], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  return (
    <>
      <Cuarto cam={{ pos: [0, 2.1, 7.0], mira: [0, 0.9, 0], fov: 46 }}>
        <group position={[-0.85, 0, 0]} scale={0.72}>
          <CajaFuerte abre={0.85} giro={0} />
          <pointLight
            position={[0, 1, 1.5]}
            color="#ffd43b"
            intensity={1.6}
            distance={2.5}
          />
        </group>
        <group position={[0.85, 0, 0]} scale={0.72}>
          <CajaFuerte
            abre={0}
            giro={s * 6}
            diales={5}
            simbolos={"ABCDEFGHIJ"}
            color="#2a9d8f"
          />
        </group>
        {PALABRAS.map((w, i) => (
          <group
            key={w}
            position={[
              1.0 + (i - 2) * 0.27,
              1.32 + rebote(Math.max(0, s - 2.6 - i * 0.12), 0.8, 0.35),
              0.2,
            ]}
            scale={0.8}
          >
            <Cubo
              letra={w[0].toUpperCase()}
              pos={[0, 0, 0]}
              color={COLORES[i + 2]}
            />
          </group>
        ))}
      </Cuarto>
      <Velo alto={620} />
      <Centro top={230}>
        <div
          style={{
            display: "flex",
            gap: 60,
            fontFamily: FONT,
            fontWeight: 900,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 40, color: C.dim }}>8 letras</div>
            <div style={{ fontFamily: MONO, fontSize: 110, color: "#ff8787" }}>
              2 s
            </div>
          </div>
          <div style={{ textAlign: "center", opacity: s >= 2.6 ? 1 : 0.25 }}>
            <div style={{ fontSize: 40, color: C.dim }}>5 palabras al azar</div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 110,
                color: "#69db7c",
                scale: interpolate(p, [0, 1], [1.4, 1]),
              }}
            >
              {s >= 3.4 ? `${anos} años` : "…"}
            </div>
          </div>
        </div>
        <div
          style={{ fontFamily: MONO, fontSize: 28, color: C.dim, marginTop: 8 }}
        >
          ejemplo simplificado · 1 tarjeta gráfica · contraseña filtrada
        </div>
      </Centro>
      <Sfx src="ding.wav" at={Math.round(3.4 * 30)} volume={0.35} />
    </>
  );
};

const Final = () => <Portada />;

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho caja fuerte 3D", voz: "k1", Comp: Gancho, aire: 4 },
  { nombre: "2 Analogía candado 3D", voz: "k2", Comp: Candado, aire: 3 },
  { nombre: "2 Analogía tarjeta 3D", voz: "k3", Comp: Tarjeta, aire: 5 },
  { nombre: "3 Concepto fuerza bruta 3D", voz: "k4", Comp: Concepto, aire: 5 },
  { nombre: "4 Ejemplo 2 s vs 9 años 3D", voz: "k5", Comp: Comparar, aire: 6 },
  { nombre: "5 Cierre en bucle", voz: "k6", Comp: Final, aire: 3 },
];

export const TOTAL_CIBER1 = linea(S, ESCENAS).total;

export const Contrasena: React.FC = () => (
  <Corto short={S} escenas={ESCENAS} acento="#ffd43b" />
);

/** Caja fuerte abierta, para la miniatura. */
export const ContrasenaMini: React.FC = () => (
  <Cuarto cam={CAM_CAJA}>
    <CajaFuerte abre={0.85} giro={0.6} />
    <pointLight
      position={[0, 1, 1.5]}
      color="#ffd43b"
      intensity={1.8}
      distance={2.5}
    />
  </Cuarto>
);
