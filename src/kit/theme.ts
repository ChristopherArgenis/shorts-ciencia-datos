import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fuentes locales (public/fonts) para que el render no dependa de internet.
export const FONT = "Poppins";
export const MONO = "JetBrains Mono";
/** Letra de empaque (cajas de cereal, carteles): Lilita One, licencia OFL. */
export const CARTEL = "Lilita One";

/** Se cumple cuando todas las fuentes ya están registradas (para dibujar texto en canvas). */
export const FUENTES_LISTAS = Promise.all([
  loadFont({ family: FONT, url: staticFile("fonts/Poppins-600.woff2"), weight: "600" }),
  loadFont({ family: FONT, url: staticFile("fonts/Poppins-800.woff2"), weight: "800" }),
  loadFont({ family: FONT, url: staticFile("fonts/Poppins-900.woff2"), weight: "900" }),
  loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono-700.woff2"), weight: "700" }),
  loadFont({ family: CARTEL, url: staticFile("fonts/LilitaOne-400.woff2"), weight: "400" }),
]);

export const C = {
  bg: "#0b1020",
  bg2: "#18204a",
  ink: "#ffffff",
  dim: "#a3abd6",
  green: "#3ddc84",
  yellow: "#ffd166",
  coral: "#ff6b5b",
  blue: "#5b8cff",
  purple: "#c792ea",
};

export const HANDLE = "@UniversoCienciaDatos";
