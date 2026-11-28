"""Paradoja de la amistad: red de 1,000 personas con enlace preferencial (Barabási-Albert, m=2).

Calcula cuántas personas tienen menos amigos que el promedio de sus amigos y guarda la red con un
acomodo en 2D (fuerzas tipo Fruchterman-Reingold, hecho con numpy) en src/datos/red-amigos.json.
"""

import json
from pathlib import Path

import numpy as np

r = np.random.default_rng(5)
N, M = 1000, 2

# --- red con enlace preferencial (los nuevos prefieren a los populares) ---
aristas = {(0, 1)}
lista = [0, 1]  # cada persona aparece tantas veces como amigos tiene
for v in range(2, N):
    elegidos = set()
    while len(elegidos) < min(M, v):
        elegidos.add(lista[r.integers(len(lista))])
    for u in elegidos:
        aristas.add((u, v))
        lista += [u, v]
aristas = sorted(aristas)
grado = np.zeros(N, int)
vecinos = [[] for _ in range(N)]
for a, b in aristas:
    grado[a] += 1
    grado[b] += 1
    vecinos[a].append(b)
    vecinos[b].append(a)
prom_amigos = np.array([grado[v].mean() for v in vecinos])
menos = int((grado < prom_amigos).sum())

# --- acomodo por fuerzas ---
pos = r.normal(0, 1, (N, 2))
A = np.array(aristas)
k = 0.06
temp = 0.3
for it in range(260):
    d = pos[:, None, :] - pos[None, :, :]
    dist = np.sqrt((d**2).sum(-1)) + 1e-6
    rep = (k * k / dist**2)[..., None] * d
    mov = rep.sum(1)
    da = pos[A[:, 0]] - pos[A[:, 1]]
    la = np.sqrt((da**2).sum(-1))[:, None] + 1e-6
    atr = da * la / k
    np.add.at(mov, A[:, 0], -atr)
    np.add.at(mov, A[:, 1], atr)
    mov -= pos * 0.02  # gravedad hacia el centro
    largo = np.sqrt((mov**2).sum(-1))[:, None] + 1e-9
    pos += mov / largo * np.minimum(largo, temp)
    temp *= 0.985
pos -= pos.mean(0)
pos *= 7.0 / np.percentile(np.sqrt((pos**2).sum(-1)), 98)  # radio ~7 m

popular = int(grado.argmax())
# "tú": alguien con 3 amigos cuyos amigos promedian cerca de 14 y no son el más popular
cands = [
    i
    for i in range(N)
    if grado[i] == 3 and popular not in vecinos[i] and np.sqrt((pos[i] ** 2).sum()) < 4.5
]
tu = min(cands, key=lambda i: abs(prom_amigos[i] - 14))

datos = {
    "n": N,
    "menos": menos,
    "pct": round(100 * menos / N, 1),
    "prom_grado": round(float(grado.mean()), 1),
    "prom_amigos": round(float(prom_amigos.mean()), 1),
    "mediana": float(np.median(grado)),
    "popular": popular,
    "grado_popular": int(grado[popular]),
    "tu": tu,
    "amigos_tu": [int(grado[v]) for v in vecinos[tu]],
    "nodos": [[round(float(x), 3), round(float(z), 3), int(g)] for (x, z), g in zip(pos, grado)],
    "aristas": [[int(a), int(b)] for a, b in aristas],
}
salida = Path(__file__).resolve().parents[2] / "src" / "datos" / "red-amigos.json"
salida.write_text(json.dumps(datos, separators=(",", ":")))
print({k: v for k, v in datos.items() if k not in ("nodos", "aristas")})
