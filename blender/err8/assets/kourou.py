"""Centro Espacial de Kourou, zona de lanzamiento del Ariane 5 (ilustrativa): claro de pasto en la selva de la Guayana
Francesa, losa de concreto con fosos de llamas, cuatro mástiles pararrayos de celosía con cables, torre de agua, edificios
de servicio, caminos y el mar al norte. 1 unidad = 1 m, la mesa de lanzamiento en el origen, +Z arriba, +Y hacia el mar."""
import os
from lib.core import *
from lib.core import _x
from assets import trees as TR

R_CLARO = 300.0


def suelo(c):
    b = MB('suelo'); L = 9000
    b.quad((-L, -L, 0), (L, -L, 0), (L, 3600, 0), (-L, 3600, 0), 'grass_trop')
    b.box((-70, -70, 0), (70, 70, .25), 'concrete_clean')                                     # losa
    for x in (-11, 11): b.box((x - 3.5, -60, .05), (x + 3.5, 60, .26), 'asphalt')            # vías de la mesa
    b.box((-9, 22, -.5), (9, 60, .27), 'metal_dark')                                          # foso de llamas (tapa oscura)
    for (x0, y0, x1, y1) in ((-4, -900, 4, -70), (70, -3, 600, 3), (-600, 30, -70, 36)): b.box((x0, y0, .02), (x1, y1, .2), 'asphalt')
    b.obj('suelo', c)
    m = MB('mar'); m.quad((-L, 3600, -.5), (L, 3600, -.5), (L, 20000, -.5), (-L, 20000, -.5), 'sea'); m.obj('mar', c)


def selva(c):
    """Dosel continuo: malla con alturas de ruido (20–38 m) fuera del claro; baja a cero en el borde y en la costa."""
    paso = 30.0; xs = np.arange(-6000, 6000 + paso, paso); ys = np.arange(-6000, 3600 + paso, paso)
    X, Y = np.meshgrid(xs, ys); r = np.hypot(X, Y); rr = rng('selva')
    h = 26 + 6*np.sin(X/47 + 1.3)*np.cos(Y/61) + 4*np.sin(X/13.7 + Y/17.1) + 3*np.cos(X/7.3 - Y/9.1) + rr.normal(0, 1.6, X.shape)
    borde = np.clip((r - R_CLARO)/25, 0, 1)
    camino = np.clip((np.abs(X) - 14)/12, 0, 1) * (Y < 0) + (Y >= 0)                        # brecha del camino de acceso
    costa = np.clip((3550 - Y)/80, 0, 1)
    Z = h*borde*np.minimum(camino, 1)*costa - 2
    V = np.stack([X, Y, Z], -1).reshape(-1, 3); nx = len(xs)
    k = (np.arange(len(ys) - 1)[:, None]*nx + np.arange(nx - 1)).ravel()
    F = np.stack([k, k + 1, k + nx + 1, k + nx], 1)
    b = MB('selva'); b.add(V, F, 'jungle', smooth=True); b.obj('selva', c)


def torre_celosia(b, x, y, h, w=3.2, paso=5.0, mat='metal_galv'):
    """Mástil de celosía cuadrado que se afina hacia arriba, con anillos y diagonales."""
    def esq(z):
        s = w*(1 - .55*z/h)/2; return [(x - s, y - s, z), (x + s, y - s, z), (x + s, y + s, z), (x - s, y + s, z)]
    zs = np.arange(0, h + .01, paso)
    for z0, z1 in zip(zs[:-1], zs[1:]):
        A, B = esq(z0), esq(z1)
        for i in range(4):
            b.beam(A[i], B[i], .22, .22, mat); b.beam(B[i], B[(i + 1) % 4], .12, .12, mat)
            b.beam(A[i], B[(i + 1) % 4], .08, .08, mat)
    b.cyl((x, y, h), (x, y, h + 8), .25, mat, 8, r2=.05)
    for z in (h*.3, h*.6, h*.95): b.cbox((x, y, z), (w + .6, w + .6, .5), 'pad_red')        # balizas rojas


def mastiles(c):
    b = MB('mastiles'); P = [(-62, -55), (62, -55), (62, 58), (-62, 58)]; H = 88
    for x, y in P: torre_celosia(b, x, y, H)
    for i in range(4):                                                                          # cables pararrayos (catenaria)
        a, q = P[i], P[(i + 1) % 4]; pts = []
        for t in np.linspace(0, 1, 17): pts.append((a[0] + (q[0] - a[0])*t, a[1] + (q[1] - a[1])*t, H + 7 - 14*4*t*(1 - t)))
        b.tube(pts, .06, 'metal_dark', 6)
    b.obj('mastiles', c)


def servicios(c):
    b = MB('servicios')
    b.cyl((105, 60, 0), (105, 60, 58), 3.2, 'concrete_clean', 24)                              # torre de agua
    b.cyl((105, 60, 58), (105, 60, 64), 4, 'paint_white_worn', 24, r2=11); b.cyl((105, 60, 64), (105, 60, 74), 11, 'paint_white_worn', 32)
    b.cyl((105, 60, 74), (105, 60, 77), 11, 'paint_white_worn', 32, r2=2)
    for (x0, y0, x1, y1, hh, m) in ((-140, -40, -100, -10, 9, 'paint_white_worn'), (-150, 20, -118, 44, 6, 'metal_galv'), (120, -60, 160, -30, 12, 'paint_white_worn'),
                                    (-30, -160, 30, -130, 7, 'paint_white_worn')):
        b.box((x0, y0, 0), (x1, y1, hh), m, .1); b.box((x0 - .3, y0 - .3, hh), (x1 + .3, y1 + .3, hh + .5), 'metal_grey')
        for x in np.arange(x0 + 2, x1 - 2, 4): b.box((x, y0 - .05, hh*.45), (x + 2, y0, hh*.75), 'glass_window')
    b.obj('servicios', c)


def arboles(c):
    """Árboles altos en el borde del claro (dan escala y tapan el horizonte en los planos bajos)."""
    r = rng('arb'); spots = []
    for a in np.linspace(0, 2*np.pi, 150, endpoint=False):
        if abs(np.degrees(a) - 270) < 4: continue                                              # brecha del camino
        rad = R_CLARO + r.uniform(-12, 10)
        spots.append((rad*np.cos(a), rad*np.sin(a), 0, int(r.integers(0, 4)), r.uniform(2.6, 3.4), r.uniform(0, 360)))
    TR.plant('selva_borde', spots, c)


def nubes(c):
    """Cúmulos de buen tiempo, lejos y bajos (dan escala al cielo tropical)."""
    from assets.ariane import esfera
    rr = rng('nubes'); b = MB('nubes')
    for k in range(16):
        cx, cy, cz = rr.uniform(-9000, 9000), rr.uniform(5000, 16000), rr.uniform(900, 1600)
        for j in range(9): esfera(b, (cx + rr.normal(0, 260), cy + rr.normal(0, 160), cz + abs(rr.normal(0, 90))), rr.uniform(180, 380), 'cloud', 16, .12, k*10 + j, .55)
    o = b.obj('nubes', c); o.visible_shadow = False


def build():
    c = collection('kourou')
    suelo(c); selva(c); mastiles(c); servicios(c); arboles(c); nubes(c)
