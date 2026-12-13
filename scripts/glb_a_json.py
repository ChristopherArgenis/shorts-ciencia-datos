"""Convierte un .glb de Sculta en JSON compacto (posiciones, normales e índices por pieza) para el kit 3D.

Uso: python scripts/glb_a_json.py pieza.glb src/kit/three/piezas/pieza.json
Así las piezas se importan como JSON (síncrono): nada de cargas asíncronas durante el render de Remotion.
"""
import json, struct, sys
import numpy as np

COMP = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def leer(ruta):
    b = open(ruta, "rb").read()
    _, _, total = struct.unpack_from("<III", b, 0)
    pos, js, binario = 12, None, None
    while pos < total:
        n, tipo = struct.unpack_from("<II", b, pos)
        trozo = b[pos + 8 : pos + 8 + n]
        if tipo == 0x4E4F534A:
            js = json.loads(trozo)
        elif tipo == 0x004E4942:
            binario = trozo
        pos += 8 + n
    return js, binario


def acceso(js, binario, i):
    a = js["accessors"][i]
    v = js["bufferViews"][a["bufferView"]]
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    dt = COMP[a["componentType"]]
    k = NCOMP[a["type"]]
    arr = np.frombuffer(binario, dtype=dt, count=a["count"] * k, offset=off)
    return arr.reshape(a["count"], k) if k > 1 else arr


def matriz(nodo):
    if "matrix" in nodo:
        return np.array(nodo["matrix"], dtype=np.float64).reshape(4, 4).T
    t = np.array(nodo.get("translation", [0, 0, 0]))
    x, y, z, w = nodo.get("rotation", [0, 0, 0, 1])
    s = np.array(nodo.get("scale", [1, 1, 1]))
    R = np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])
    M = np.eye(4)
    M[:3, :3] = R * s
    M[:3, 3] = t
    return M


def main(ent, sal):
    js, binario = leer(ent)
    piezas = {}

    def visita(i, padre):
        nodo = js["nodes"][i]
        M = padre @ matriz(nodo)
        if "mesh" in nodo:
            malla = js["meshes"][nodo["mesh"]]
            nombre = nodo.get("name") or malla.get("name") or f"pieza{i}"
            for prim in malla["primitives"]:
                p = acceso(js, binario, prim["attributes"]["POSITION"]).astype(np.float64)
                p = (np.c_[p, np.ones(len(p))] @ M.T)[:, :3]
                n = acceso(js, binario, prim["attributes"]["NORMAL"]).astype(np.float64)
                n = n @ np.linalg.inv(M[:3, :3]).T
                n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
                idx = acceso(js, binario, prim["indices"]).astype(np.int64)
                d = piezas.setdefault(nombre, {"p": [], "n": [], "i": []})
                base = len(d["p"]) // 3
                d["p"] += np.round(p, 4).ravel().tolist()
                d["n"] += np.round(n, 3).ravel().tolist()
                d["i"] += (idx + base).tolist()
        for h in nodo.get("children", []):
            visita(h, M)

    for r in js["scenes"][js.get("scene", 0)]["nodes"]:
        visita(r, np.eye(4))
    json.dump(piezas, open(sal, "w"), separators=(",", ":"))
    for k, v in piezas.items():
        p = np.array(v["p"]).reshape(-1, 3)
        print(k, len(p), "vértices", p.min(0).round(3), p.max(0).round(3))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
