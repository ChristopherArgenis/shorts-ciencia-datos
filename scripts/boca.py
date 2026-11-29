"""Apertura de la boca por cuadro (30 fps) a partir del volumen de cada frase de voz.

    python3 scripts/boca.py nano   ->  src/datos/boca-nano.json  {id: [0..1, ...]}
"""
import json, os, sys
import numpy as np
import soundfile as sf

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
short = sys.argv[1]
carpeta = os.path.join(ROOT, "public", "voz", short)
salida = {}
for f in sorted(os.listdir(carpeta)):
    if not f.endswith(".wav"):
        continue
    y, sr = sf.read(os.path.join(carpeta, f))
    if y.ndim > 1:
        y = y.mean(1)
    paso = sr // 30
    n = int(np.ceil(len(y) / paso))
    rms = np.array([np.sqrt(np.mean(y[i * paso:(i + 1) * paso] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms + 1e-9)
    v = np.clip((db + 42) / 26, 0, 1)  # -42 dB cerrado, -16 dB abierto
    v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")
    salida[f[:-4]] = [round(float(x), 2) for x in v]
json.dump(salida, open(os.path.join(ROOT, "src", "datos", f"boca-{short}.json"), "w"), separators=(",", ":"))
print(len(salida), "frases")
