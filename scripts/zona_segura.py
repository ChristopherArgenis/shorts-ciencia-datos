"""Pinta sobre cuadros 1080×1920 la zona que tapa la interfaz de YouTube Shorts (ver src/kit/zona.tsx).

Uso: python3 scripts/zona_segura.py salida.png cuadro1.png cuadro2.png ...   (hoja de 4 columnas)
"""
import sys
from PIL import Image, ImageDraw

IZQ, DER, ARRIBA, ABAJO = 48, 888, 288, 1248
W, H = 1080, 1920


def marca(ruta):
    im = Image.open(ruta).convert("RGBA").resize((W, H))
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    rojo = (255, 0, 0, 90)
    d.rectangle([0, 0, W, ARRIBA], fill=rojo)
    d.rectangle([0, ABAJO, W, H], fill=rojo)
    d.rectangle([0, ARRIBA, IZQ, ABAJO], fill=rojo)
    d.rectangle([DER, ARRIBA, W, ABAJO], fill=rojo)
    d.rectangle([IZQ, ARRIBA, DER, ABAJO], outline=(255, 255, 0, 255), width=4)
    return Image.alpha_composite(im, capa).convert("RGB")


if __name__ == "__main__":
    salida, cuadros = sys.argv[1], sys.argv[2:]
    w, h = 360, 640
    cols = 4
    filas = (len(cuadros) + cols - 1) // cols
    hoja = Image.new("RGB", (w * cols, h * filas), "white")
    for i, c in enumerate(cuadros):
        t = marca(c).resize((w, h))
        ImageDraw.Draw(t).text((6, 6), c.split("/")[-1], fill="yellow")
        hoja.paste(t, ((i % cols) * w, (i // cols) * h))
    hoja.save(salida)
    print(salida)
