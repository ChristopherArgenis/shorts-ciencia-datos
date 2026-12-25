"""Texturas del Errores #9: forro de la tapita con el 349, letrero de la tienda y cartón escrito a mano."""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]
def font(fam, size):
    p = subprocess.run(['fc-match', '-f', '%{file}', fam], capture_output=True, text=True).stdout
    return ImageFont.truetype(p, size)
try: LIL = lambda s: ImageFont.truetype('/home/user/shorts-ciencia-datos/public/fonts/LilitaOne-400.woff2', s); LIL(10)
except Exception as e: print('lilita', e); LIL = lambda s: font('Inter:black', s)
rng = np.random.default_rng(3)

# forro: disco gris claro de plástico con "349" impreso en tinta oscura, levemente corrido
W = 1024; im = Image.new('RGB', (W, W), (206, 204, 196)); d = ImageDraw.Draw(im)
n = (rng.normal(0, 6, (W, W))).astype(np.int16)
a = np.clip(np.asarray(im).astype(np.int16) + n[..., None], 0, 255).astype(np.uint8); im = Image.fromarray(a); d = ImageDraw.Draw(im)
for r in (470, 455): d.ellipse((W/2 - r, W/2 - r, W/2 + r, W/2 + r), outline=(180, 178, 170), width=6)
f = font('Inter:black', 330); d.text((W/2, W/2 - 20), '349', font=f, fill=(28, 30, 48), anchor='mm')
f2 = font('Inter:bold', 64); d.text((W/2, W/2 + 230), '₱1,000,000', font=f2, fill=(160, 24, 30), anchor='mm')
im = im.filter(ImageFilter.GaussianBlur(1.2)); im.save(f'{OUT}/forro349.png')

# letrero de la tienda: tabla pintada a mano
im = Image.new('RGB', (2048, 512), (232, 196, 40)); d = ImageDraw.Draw(im)
a = np.asarray(im).astype(np.int16) + rng.normal(0, 7, (512, 2048, 1)).astype(np.int16); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
d.rectangle((18, 18, 2030, 494), outline=(170, 30, 25), width=22)
d.text((1024, 220), 'SARI-SARI STORE', font=LIL(250), fill=(170, 30, 25), anchor='mm')
d.text((1024, 410), 'ALING NENA', font=LIL(110), fill=(25, 60, 140), anchor='mm')
im.save(f'{OUT}/letrero.png')

# cartón escrito con plumón
im = Image.new('RGB', (1024, 768), (176, 132, 82)); d = ImageDraw.Draw(im)
a = np.asarray(im).astype(np.int16) + rng.normal(0, 9, (768, 1024, 1)).astype(np.int16); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
d.text((512, 290), '349', font=LIL(360), fill=(25, 22, 20), anchor='mm')
d.text((512, 600), 'PANALO!', font=LIL(130), fill=(160, 20, 20), anchor='mm')
im = im.rotate(0); im.save(f'{OUT}/carton.png')
print('ok')
