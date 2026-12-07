#!/usr/bin/env python3
"""Sube un Short del repo a YouTube (privado) usando los datos de PUBLICAR.md.

    python tools/youtube-uploader/subir.py Ciber2-Usb            # solo muestra el resumen (revisión)
    python tools/youtube-uploader/subir.py Ciber2-Usb --subir    # sube en privado tras tu visto bueno
    python tools/youtube-uploader/subir.py --lista               # lista los Shorts de PUBLICAR.md

Busca en PUBLICAR.md la entrada cuya miniatura es `Mini<ID>` y toma de ahí título, descripción y hashtags.
Video: out/<ID>.mp4 · Miniatura: out/miniaturas/Mini<ID>.png. Siempre sube PRIVADO (lo publicas tú en Studio).
Los hashtags van como etiquetas y también al final de la descripción (YouTube muestra los 3 primeros).
"""
import argparse
import re
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PUBLICAR = RAIZ / "PUBLICAR.md"
SUBIDOR = Path(__file__).resolve().parent / "youtube_upload.py"


def entradas():
    """Devuelve {ID: {titulo, descripcion, hashtags}} a partir de PUBLICAR.md."""
    texto = PUBLICAR.read_text(encoding="utf-8")
    bloques = re.split(r"\n(?=## )", texto)
    out = {}
    for b in bloques:
        mini = re.search(r"\*\*Miniatura:\*\*\s*`Mini([^`]+)`", b)
        titulo = re.search(r"\*\*Título:\*\*\s*(.+)", b)
        if not (mini and titulo):
            continue
        desc = re.search(r"\*\*Descripción:\*\*\s*\n((?:>.*\n?)+)", b)
        tags = re.search(r"\*\*#:\*\*\s*(.+)", b)
        lineas = [l[1:].strip() for l in desc.group(1).strip().splitlines()] if desc else []
        hashtags = tags.group(1).split() if tags else []
        out[mini.group(1).strip()] = {
            "titulo": titulo.group(1).strip(),
            "descripcion": "\n".join(lineas),
            "hashtags": hashtags,
        }
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("id", nargs="?", help="ID del Short, p. ej. Ciber2-Usb")
    p.add_argument("--subir", action="store_true", help="sube de verdad (sin esto solo muestra el resumen)")
    p.add_argument("--lista", action="store_true", help="lista los Shorts disponibles en PUBLICAR.md")
    p.add_argument("--profile", default="default", help="canal/token a usar (ver README)")
    p.add_argument("--category", default="28", help="28 = Ciencia y tecnología, 27 = Educación")
    a = p.parse_args()

    datos = entradas()
    if a.lista or not a.id:
        for k, v in datos.items():
            listo = "✔" if (RAIZ / "out" / f"{k}.mp4").exists() else "· (falta renderizar)"
            print(f"{k:28s} {listo}  {v['titulo']}")
        return
    if a.id not in datos:
        sys.exit(f"No encuentro '{a.id}' en PUBLICAR.md. Usa --lista para ver los IDs.")

    d = datos[a.id]
    video = RAIZ / "out" / f"{a.id}.mp4"
    mini = RAIZ / "out" / "miniaturas" / f"Mini{a.id}.png"
    tags = [h.lstrip("#") for h in d["hashtags"]]
    descripcion = d["descripcion"] + ("\n\n" + " ".join(d["hashtags"]) if d["hashtags"] else "")

    print("──────── Revisión antes de subir (privado) ────────")
    print(f"Video:      {video} {'✔' if video.exists() else '✘ NO EXISTE'}")
    print(f"Miniatura:  {mini} {'✔' if mini.exists() else '✘ NO EXISTE'}")
    print(f"Título:     {d['titulo']}  ({len(d['titulo'])} caracteres)")
    print(f"Etiquetas:  {', '.join(tags)}")
    print("Descripción:\n" + descripcion)
    print("───────────────────────────────────────────────────")
    if not video.exists():
        sys.exit("Falta el video: renderízalo primero.")
    if not a.subir:
        print("Solo revisión. Si todo está bien, repite el comando con --subir.")
        return

    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(descripcion)
        ruta_desc = f.name
    cmd = [sys.executable, str(SUBIDOR), str(video), "--title", d["titulo"], "--description-file", ruta_desc,
           "--tags", *tags, "--category", a.category, "--profile", a.profile]
    if mini.exists():
        cmd += ["--thumbnail", str(mini)]
    sys.exit(subprocess.call(cmd))


if __name__ == "__main__":
    main()
