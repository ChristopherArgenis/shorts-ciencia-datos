import React from "react";

/**
 * Zona segura de YouTube Shorts (plantilla de Google para 1080×1920): 288 px arriba (buscador), 192 px a la
 * derecha (Me gusta, comentarios, compartir), 672 px abajo (canal, título, Suscribirme) y 48 px a la izquierda.
 * Todo lo importante (textos, cifras, el objeto que explica la idea) va dentro de x 48–888 · y 288–1248.
 * Revisión: `python3 scripts/zona_segura.py cuadro.png …` pinta en rojo lo que tapa la interfaz.
 */
export const ZONA = { izq: 48, der: 888, arriba: 288, abajo: 1248 } as const;
export const ZONA_ANCHO = ZONA.der - ZONA.izq;
export const ZONA_CENTRO_X = (ZONA.izq + ZONA.der) / 2;

/** Columna centrada dentro de la zona segura (no en el centro del cuadro). */
export const CentroSeguro: React.FC<{
  top: number;
  children: React.ReactNode;
  gap?: number;
}> = ({ top, children, gap = 0 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: ZONA.izq,
      width: ZONA_ANCHO,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap,
    }}
  >
    {children}
  </div>
);
