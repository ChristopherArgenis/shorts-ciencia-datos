import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Sfx } from "../../kit/kit";
import { C, MONO } from "../../kit/theme";
import { Corto, type EscenaCorta, Grande, linea, Sub } from "../../kit/corto";
import { CentroSeguro } from "../../kit/zona";
import { Etiqueta, Pop, Velo } from "../ciber/Llamada";
import duraciones from "../../voz-duraciones.json";

// Errores con datos #6 · "Un error de 0.34 segundos dejó pasar un misil" (Patriot, Dhahran, 25 feb 1991).
// Datos (GAO/IMTEC-92-26, 1992; Skeel, SIAM News 1992): el reloj del sistema contaba décimas de segundo y las multiplicaba
// por 1/10 guardado en un registro de 24 bits; 0.1 no tiene escritura exacta en binario y se recortaba (error ≈ 0.000000095 s
// por décima). Tras unas 100 horas encendida, la batería acumulaba 0.3433 s de atraso; la "ventana" del radar se corrió unos
// 687 m y no siguió al Scud, que cayó sobre un cuartel en Dhahran: murieron 28 soldados estadounidenses. El software
// corregido llegó al día siguiente (26 feb).
// Imagen: escena 3D hecha con código en Blender 5.3 (Cycles, CPU) siguiendo la skill «cinematic-blender-shots» del repositorio
// Cinematic City (Prithvi-Web, MIT): ciudad, batería Patriot y Scud ilustrativos, bruma con mapa de sol y etalonaje de esa
// skill. Blender da un fotograma de cine por plano (public/cine/err6) y aquí se mueve la cámara sobre él.
// Voz: VoxCPM2 local (voz "C", semilla 7), una toma cortada en 7 frases (scripts/voz-elevenlabs.json → err6).
// Zona segura: x 48–888 · y 288–1248. Tono respetuoso: sin explosión ni víctimas en pantalla.

const S = "err6" as const;
const DUR = duraciones[S] as Record<string, number>;
const ROJO = "#e03131";
const ORO = "#f59f00";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/** Fotograma de Blender con cámara virtual: acercamiento lento hacia un punto + leve cámara en mano. */
const Plano: React.FC<{
  n: number;
  /** Punto de interés en px de pantalla (1080×1920). */
  foco: [number, number];
  zoom: [number, number];
  dur: number;
  oscuro?: number;
}> = ({ n, foco, zoom, dur, oscuro = 0 }) => {
  const s = useCurrentFrame() / 30;
  const k = suave(s / dur);
  const z = zoom[0] + (zoom[1] - zoom[0]) * k;
  const dx = Math.sin(s * 0.71 + n) * 3 + Math.sin(s * 1.9 + 2 * n) * 1.2;
  const dy = Math.sin(s * 0.53 + 1.3 * n) * 3 + Math.sin(s * 1.37 + n) * 1.2;
  const giro = Math.sin(s * 0.29 + n) * 0.12;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0b0d12" }}>
      <Img
        src={staticFile(`cine/err6/plano${n}.jpg`)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: `${foco[0]}px ${foco[1]}px`,
          transform: `translate(${dx}px, ${dy}px) scale(${z * 1.012}) rotate(${giro}deg)`,
        }}
      />
      {oscuro > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(5,7,12,${oscuro})` }} /> : null}
    </div>
  );
};

const TituloGancho: React.FC = () => (
  <CentroSeguro top={300}>
    <Grande size={150} color={C.yellow}>
      0.34 s
    </Grande>
    <Sub size={50} color={C.ink}>
      de error en un reloj
    </Sub>
  </CentroSeguro>
);

/* 1 · Gancho: lanzador Patriot al atardecer, el Scud ya en el cielo. */
const Gancho = () => {
  return (
    <>
      <Plano n={1} foco={[390, 801]} zoom={[1, 1.06]} dur={DUR.q1} />
      <Velo alto={560} />
      <TituloGancho />
      <Velo alto={420} abajo />
      <CentroSeguro top={1150}>
        <Pop en={1.9}>
          <Etiqueta fondo={ROJO} size={50}>
            <span style={{ color: "#ffffff" }}>✖ el Patriot no vio el misil</span>
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="whoosh.wav" at={0} volume={0.18} />
      <Sfx src="boom.wav" at={Math.round(1.9 * 30)} volume={0.22} />
    </>
  );
};

/** Reloj digital que se atrasa: muestra cuánto se ha ido quedando atrás. */
const Contador: React.FC<{ titulo: string; valor: string; color: string }> = ({ titulo, valor, color }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      background: "#0b1630dd",
      border: `4px solid ${color}`,
      borderRadius: 22,
      padding: "10px 26px",
      minWidth: 330,
    }}
  >
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#ced4da" }}>{titulo}</div>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 60, color }}>{valor}</div>
  </div>
);

/* 2 · Analogía: un reloj de calle que se atrasa un poquito cada hora. */
const Analogia = () => {
  const s = useCurrentFrame() / 30;
  const horas = Math.floor(interpolate(s, [0.4, 2.6], [1, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <>
      <Plano n={2} foco={[540, 1010]} zoom={[1.02, 1.12]} dur={DUR.q2} />
      <Velo alto={420} />
      <CentroSeguro top={310}>
        <Pop en={0.2}>
          <Etiqueta fondo={ORO} size={50}>
            ⏰ se atrasa poquito cada hora
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={440} abajo />
      <CentroSeguro top={1090}>
        <Pop en={0.4}>
          <Contador titulo={`hora ${horas}`} valor={`−${(horas * 0.0034).toFixed(4)} s`} color={horas > 90 ? ROJO : C.yellow} />
        </Pop>
      </CentroSeguro>
      {[0.6, 1.2, 1.8, 2.4].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.16} />
      ))}
      <Sfx src="ding.wav" at={Math.round(2.6 * 30)} volume={0.22} />
    </>
  );
};

/* 3 · Concepto: 0.1 no cabe exacto en binario; la computadora lo recorta (24 bits). */
const BITS = "0.00011001100110011001100";
const RESTO = "110011001…";
const Concepto = () => {
  const s = useCurrentFrame() / 30;
  const corte = suave((s - 2.3) / 0.5);
  return (
    <>
      <Plano n={3} foco={[565, 1042]} zoom={[1.0, 1.08]} dur={DUR.q3} oscuro={0.15} />
      <Velo alto={460} />
      <CentroSeguro top={310}>
        <Etiqueta fondo={C.yellow} size={58}>
          error de redondeo
        </Etiqueta>
      </CentroSeguro>
      <CentroSeguro top={560} gap={10}>
        <Pop en={0.9}>
          <div
            style={{
              background: "#0b1630e6",
              border: "4px solid #ffffff",
              borderRadius: 22,
              padding: "16px 22px",
              textAlign: "center",
              width: 800,
            }}
          >
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: "#ced4da" }}>0.1 en binario (24 bits)</div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#ffffff", marginTop: 8, wordBreak: "break-all" }}>
              {BITS}
              <span
                style={{
                  color: ROJO,
                  opacity: 1 - 0.75 * corte,
                  textDecoration: corte > 0.3 ? "line-through" : "none",
                }}
              >
                {RESTO}
              </span>
            </div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: ROJO, marginTop: 6, opacity: corte }}>✂ se recorta</div>
          </div>
        </Pop>
      </CentroSeguro>
      <Velo alto={420} abajo />
      <CentroSeguro top={1120}>
        <Pop en={3.0}>
          <Etiqueta fondo="#ffffff" size={46}>
            0.1 → 0.0999999046…
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.9 * 30)} volume={0.25} />
      <Sfx src="whoosh.wav" at={Math.round(2.3 * 30)} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(3.0 * 30)} volume={0.25} />
    </>
  );
};

/* 4 · Ejemplo real: la batería de Dhahran, 100 horas encendida, 0.34 s de atraso. */
const Ejemplo1 = () => {
  const s = useCurrentFrame() / 30;
  const k = interpolate(s, [1.4, 4.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const horas = Math.round(100 * k);
  return (
    <>
      <Plano n={4} foco={[540, 900]} zoom={[1.0, 1.07]} dur={DUR.q4} />
      <Velo alto={440} />
      <CentroSeguro top={300}>
        <Pop en={0.1}>
          <Etiqueta fondo="#ffffff" size={46}>
            Dhahran, Arabia Saudita · 1991
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Velo alto={520} abajo />
      <CentroSeguro top={985} gap={14}>
        <Pop en={1.4}>
          <div style={{ display: "flex", gap: 18 }}>
            <Contador titulo="encendido" valor={`${horas} h`} color={C.yellow} />
            <Contador titulo="atraso" valor={`${(0.3433 * k).toFixed(2)} s`} color={k > 0.95 ? ROJO : "#ffffff"} />
          </div>
        </Pop>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 24,
            color: "#e9ecef",
            background: "#0b1630cc",
            borderRadius: 14,
            padding: "6px 16px",
          }}
        >
          Fuente: GAO/IMTEC-92-26 (1992)
        </div>
      </CentroSeguro>
      <Sfx src="pop.wav" at={Math.round(0.1 * 30)} volume={0.25} />
      {[1.8, 2.6, 3.4, 4.2].map((t) => (
        <Sfx key={t} src="tick.wav" at={Math.round(t * 30)} volume={0.16} />
      ))}
      <Sfx src="ding.wav" at={Math.round(4.7 * 30)} volume={0.25} />
    </>
  );
};

/* 5 · El radar busca donde el Scud ya no está (≈ 687 m de diferencia sobre su trayectoria). */
const CABEZA: [number, number] = [585, 966];
const VENTANA: [number, number] = [680, 418];
const Ejemplo2 = () => {
  const s = useCurrentFrame() / 30;
  const caja = suave((s - 0.3) / 0.4);
  const marca = suave((s - 1.3) / 0.4);
  const parpadeo = 0.6 + 0.4 * Math.abs(Math.sin(s * 6));
  return (
    <>
      <Plano n={5} foco={[620, 700]} zoom={[1.0, 1.04]} dur={DUR.q5 + 2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect
          x={VENTANA[0] - 85}
          y={VENTANA[1] - 85}
          width={170}
          height={170}
          fill="none"
          stroke={ROJO}
          strokeWidth={7}
          strokeDasharray="22 12"
          opacity={caja * parpadeo}
        />
        <circle cx={CABEZA[0]} cy={CABEZA[1]} r={46} fill="none" stroke={C.yellow} strokeWidth={6} opacity={marca} />
        <line
          x1={VENTANA[0] - 30}
          y1={VENTANA[1] + 95}
          x2={CABEZA[0] + 10}
          y2={CABEZA[1] - 55}
          stroke="#ffffff"
          strokeWidth={4}
          strokeDasharray="10 8"
          opacity={marca}
        />
      </svg>
      <div style={{ position: "absolute", right: 1080 - (VENTANA[0] - 100), top: VENTANA[1] - 30, opacity: caja }}>
        <Etiqueta fondo={ROJO} size={34}>
          <span style={{ color: "#ffffff" }}>radar: aquí</span>
        </Etiqueta>
      </div>
      <div style={{ position: "absolute", right: 1080 - (CABEZA[0] - 60), top: CABEZA[1] - 30, opacity: marca }}>
        <Etiqueta fondo={C.yellow} size={34}>
          Scud: aquí
        </Etiqueta>
      </div>
      <Velo alto={380} abajo />
      <CentroSeguro top={1140}>
        <Pop en={1.6}>
          <Etiqueta fondo="#ffffff" size={50}>
            ≈ 700 m de diferencia
          </Etiqueta>
        </Pop>
      </CentroSeguro>
      <Sfx src="tick.wav" at={Math.round(0.3 * 30)} volume={0.2} />
      <Sfx src="pop.wav" at={Math.round(1.3 * 30)} volume={0.25} />
    </>
  );
};

/* 6 · Murieron 28 soldados: la misma vista, oscurecida, sin efectos. */
const Victimas = () => {
  const s = useCurrentFrame() / 30;
  return (
    <>
      <Plano n={5} foco={[620, 700]} zoom={[1.04, 1.06]} dur={DUR.q6} oscuro={0.35 + 0.25 * suave(s / 0.6)} />
      <CentroSeguro top={640} gap={14}>
        <Grande size={140} color="#ffffff">
          28
        </Grande>
        <Sub size={54} color="#ffffff">
          soldados murieron
        </Sub>
        <div style={{ fontFamily: MONO, fontSize: 28, color: "#ced4da" }}>25 de febrero de 1991</div>
      </CentroSeguro>
    </>
  );
};

/* 7 · El arreglo llegó un día tarde… y vuelve al gancho (bucle). */
const Final = () => {
  const s = useCurrentFrame() / 30;
  const fin = DUR.q7 + 6 / 30;
  const sale = suave((s - 1.1) / 0.3);
  const vuelta = suave((s - 1.4) / 0.4);
  return (
    <>
      <Plano n={1} foco={[390, 801]} zoom={[1.1, 1.0]} dur={fin} />
      <Velo alto={560} />
      <div style={{ opacity: 1 - sale }}>
        <CentroSeguro top={310}>
          <Etiqueta fondo={ORO} size={50}>
            🛠 el arreglo llegó el 26 de feb
          </Etiqueta>
        </CentroSeguro>
        <CentroSeguro top={1120}>
          <Etiqueta fondo={ROJO} size={50}>
            <span style={{ color: "#ffffff" }}>un día tarde</span>
          </Etiqueta>
        </CentroSeguro>
      </div>
      <div style={{ opacity: vuelta }}>
        <TituloGancho />
      </div>
      <Velo alto={420} abajo />
      <Sfx src="pop.wav" at={0} volume={0.22} />
    </>
  );
};

const ESCENAS: EscenaCorta[] = [
  { nombre: "1 Gancho 0.34 s", voz: "q1", Comp: Gancho, aire: 0 },
  { nombre: "2 Analogía reloj que se atrasa", voz: "q2", Comp: Analogia, aire: 0 },
  { nombre: "3 Concepto error de redondeo", voz: "q3", Comp: Concepto, aire: 0 },
  { nombre: "4 Ejemplo Dhahran 100 h", voz: "q4", Comp: Ejemplo1, aire: 0 },
  { nombre: "4 Ejemplo radar a 700 m", voz: "q5", Comp: Ejemplo2, aire: 0 },
  { nombre: "4 Ejemplo 28 soldados", voz: "q6", Comp: Victimas, aire: 0 },
  { nombre: "5 Cierre en bucle", voz: "q7", Comp: Final, aire: 6 },
];

export const TOTAL_ERR6 = linea(S, ESCENAS).total;

export const MisilCorto: React.FC = () => <Corto short={S} escenas={ESCENAS} acento={C.yellow} musica="music-tension.wav" />;
