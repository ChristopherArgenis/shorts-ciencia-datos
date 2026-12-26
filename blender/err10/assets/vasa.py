"""Errores #10 · el Vasa (Estocolmo, 10 de agosto de 1628), ilustrativo con medidas aproximadas: casco de 47 m de eslora y
11.7 m de manga, dos filas de portas con tapas rojas, popa alta con tallas rojas y doradas, mascarón de león, tres mástiles,
banderas suecas. Con HEEL=1 el barco navega con 4 velas y se escora a babor en medio del puerto (plano 1); si no, está
amarrado al muelle con las velas recogidas (plano 2). Al fondo, la ciudad vieja con la torre de la iglesia y el castillo."""
import os
from lib.core import *
from lib.core import _x
from assets import trees as TR

HEEL = os.environ.get('HEEL') == '1'
XS, XB, D = -24.0, 23.0, 4.8          # popa, proa, calado


def bw(x):
    """Media manga en la línea de agua."""
    if x >= 0: return 5.85 * max(0.0, 1 - (x / XB) ** 2.4) ** .6
    return 5.85 * max(0.0, 1 - (abs(x) / 25.5) ** 3.2) ** .35


def ztop(x):
    z = 5.8
    if x < -8: z += ((-8 - x) / 16) ** 1.5 * 8.5
    if x > 12: z += ((x - 12) / 11) ** 1.6 * 2.2
    return z


def ancho(x, z):
    zt = ztop(x)
    f = ((z + D) / (1 + D)) ** .45 if z <= 1 else 1 - .16 * ((z - 1) / max(zt - 1, 1)) ** 1.2
    return bw(x) * max(f, 0)


def casco(b):
    xs = np.r_[np.linspace(XS, 18, 100), np.linspace(18.2, XB, 30)]; ns = 46; nx = len(xs)
    for sg in (1, -1):
        V = []
        for x in xs:
            zt = ztop(x)
            for s in np.linspace(0, 1, ns):
                z = -D + s * (zt + D); V.append((x, sg * ancho(x, z), z))
        V = np.array(V); i = np.arange(nx - 1)[:, None] * ns + np.arange(ns - 1)[None]; i = i.ravel()
        F = np.stack([i, i + 1, i + ns + 1, i + ns], 1) if sg > 0 else np.stack([i, i + ns, i + ns + 1, i + 1], 1)
        b.add(V, F, 'vs_hull', None, None, True)
    # espejo de popa
    zt = ztop(XS); zz = np.linspace(-D, zt, ns); P = [(XS, ancho(XS, z), z) for z in zz[::-1]] + [(XS, -ancho(XS, z), z) for z in zz]
    b.add(np.array(P), np.arange(len(P))[None], 'vs_hull')


def portas(b):
    """Dos filas de portas por banda, con su tapa roja abierta hacia arriba."""
    for z, xs in ((1.55, np.arange(-15.5, 13.5, 2.35)), (3.75, np.arange(-14.3, 14.5, 2.35))):
        for x in xs:
            for sg in (1, -1):
                y = sg * (ancho(x, z) + .03); h = .34
                b.box((x - h, y - .06, z - h), (x + h, y + .06, z + h), 'interior_dark')
                a = math.radians(112); ty = sg * .72 * math.sin(a); tz = -.72 * math.cos(a); zh = z + h + .02
                P = [(x - .38, y, zh), (x + .38, y, zh), (x + .38, y + ty, zh + tz), (x - .38, y + ty, zh + tz)]
                b.add(np.array(P), [[0, 1, 2, 3]] if sg > 0 else [[0, 3, 2, 1]], 'vs_red')
                b.add(np.array(P) + [0, sg * .02, -.03], [[0, 3, 2, 1]] if sg > 0 else [[0, 1, 2, 3]], 'vs_hull')


def cintas(b):
    for sg in (1, -1):
        xs = np.linspace(XS + .2, 22.5, 90); b.tube([(x, sg * (ancho(x, ztop(x) - .15) + .06), ztop(x) - .15) for x in xs], .2, 'vs_red', 6, caps=False)
    for z in (.55, 2.75, 4.85):
        for sg in (1, -1):
            xs = [x for x in np.linspace(XS + .3, 21.5, 60) if ancho(x, z) > .6 and z < ztop(x) - .2]
            b.tube([(x, sg * (ancho(x, z) + .1), z) for x in xs], .13, 'vs_rope', 6, caps=False)


def popa(b):
    """Espejo de popa rojo con marcos dorados, dos filas de ventanas, escudo y tallas; galerías laterales."""
    x = XS - .06
    b.box((x - .05, -3.0, 5.2), (x, 3.0, 14.0), 'vs_red')
    for z0 in (7.0, 10.0):
        for yy in np.linspace(-2.2, 2.2, 5):
            b.box((x - .12, yy - .3, z0), (x - .05, yy + .3, z0 + 1.2), 'interior_dark')
            for (lo, hi) in (((yy - .38, z0 - .08), (yy + .38, z0)), ((yy - .38, z0 + 1.2), (yy + .38, z0 + 1.28)), ((yy - .38, z0), (yy - .3, z0 + 1.2)), ((yy + .3, z0), (yy + .38, z0 + 1.2))):
                b.box((x - .18, lo[0], lo[1]), (x - .05, hi[0], hi[1]), 'vs_gold')
    b.box((x - .2, -3.05, 8.6), (x - .05, 3.05, 8.85), 'vs_gold'); b.box((x - .2, -3.05, 11.6), (x - .05, 3.05, 11.85), 'vs_gold')
    b.box((x - .2, -3.05, 13.8), (x - .05, 3.05, 14.2), 'vs_gold')
    b.cyl((x - .1, 0, 12.85), (x - .35, 0, 12.85), .75, 'vs_blue', 24); b.cyl((x - .35, 0, 12.85), (x - .45, 0, 12.85), .5, 'vs_gold', 24)
    for yy in (-2.7, 2.7):
        b.cyl((x - .1, yy, 5.4), (x - .1, yy, 13.8), .2, 'vs_gold', 10)
    for sg in (1, -1):                                   # galerías de los costados de la popa
        y0 = sg * ancho(-20, 9) + sg * .1
        b.box((-22.5, min(y0, y0 + sg * 1.1), 7.2), (-18.3, max(y0, y0 + sg * 1.1), 11.8), 'vs_red')
        for xx in (-21.8, -20.4, -19.0):
            b.box((xx - .3, min(y0 + sg * 1.1, y0 + sg * 1.16), 8.3), (xx + .3, max(y0 + sg * 1.1, y0 + sg * 1.16), 9.6), 'interior_dark')
        b.box((-22.6, min(y0, y0 + sg * 1.2), 7.0), (-18.2, max(y0, y0 + sg * 1.2), 7.25), 'vs_gold')
        b.box((-22.6, min(y0, y0 + sg * 1.2), 11.75), (-18.2, max(y0, y0 + sg * 1.2), 12.0), 'vs_gold')
        b.cyl((-20.4, y0 + sg * .6, 7.0), (-20.4, y0 + sg * .3, 5.6), .55, 'vs_gold', 12, r2=.1)


def proa(b):
    b.box((21.5, -1.0, 5.6), (27.5, 1.0, 6.2), 'vs_red')                         # espolón
    b.box((21.5, -1.05, 6.2), (27.5, 1.05, 6.35), 'vs_gold')
    b.tube([(22, 0, 1.0), (25.5, 0, 4.0), (27.8, 0, 6.3)], .35, 'vs_hull', 8)
    # león dorado saltando al frente: cuerpo, cabeza, melena y patas
    b.add(*_elipsoide((28.6, 0, 7.4), (1.6, .7, .8), 'vs_gold', R(-25, 'y')))
    b.add(*_elipsoide((30.0, 0, 8.4), (.75, .65, .7), 'vs_gold'))
    b.add(*_elipsoide((29.7, 0, 8.4), (.6, 1.0, 1.0), 'vs_gold'))
    for yy in (-.35, .35): b.tube([(29.2, yy, 7.6), (30.3, yy, 7.9), (30.9, yy, 7.4)], .17, 'vs_gold', 6)
    b.cyl((21, 0, 8.0), (40, 0, 15.5), .45, 'vs_hull', 12, r2=.22)              # bauprés
    for sg in (1, -1): b.box((21.2, sg * (ancho(21.2, 7) - .05), 6.9), (22.6, sg * (ancho(21.2, 7) + .05), 8.0), 'vs_gold')


def _elipsoide(c, r, mat, m=None, seg=16):
    th = np.linspace(0, np.pi, seg // 2 + 1); ph = np.arange(seg) * 2 * np.pi / seg; g, f = np.meshgrid(th, ph, indexing='ij')
    V = np.stack([r[0] * np.sin(g) * np.cos(f), r[1] * np.sin(g) * np.sin(f), r[2] * np.cos(g)], -1).reshape(-1, 3)
    if m is not None: V = _x(V, m)
    V = V + np.asarray(c); n = seg; k = (np.arange(len(th) - 1)[:, None] * n + np.arange(n)).ravel(); q = (np.arange(len(th) - 1)[:, None] * n + (np.arange(n) + 1) % n).ravel()
    return V, np.stack([k, q, q + n, k + n], 1), mat, None, None, True


def cubiertas(b):
    for (x0, x1, z) in ((-16, 14, 5.45), (-24, -8, 9.0), (-24, -16, 12.0), (14, 21, 7.4)):
        xs = np.linspace(x0, x1, 24)
        A = np.array([(x, -ancho(x, z) + .05, z) for x in xs]); B = np.array([(x, ancho(x, z) - .05, z) for x in xs])
        i = np.arange(len(xs) - 1); b.add(np.vstack([A, B]), np.stack([i, i + 1, i + 1 + len(xs), i + len(xs)], 1), 'wood_plank')
    b.box((-8.2, -4.6, 5.45), (-7.9, 4.6, 9.0), 'vs_red'); b.box((13.9, -4.6, 5.45), (14.2, 4.6, 7.4), 'vs_red')


MASTILES = {  # x, punta, radio, cofas (z, r), vergas (z, largo)
    'trinquete': (14.0, 41.0, .48, ((21.0, 2.0), (32.5, 1.3)), ((19.0, 20.0), (31.0, 13.0), (39.0, 7.0))),
    'mayor': (-1.0, 49.0, .58, ((24.0, 2.4), (37.0, 1.5)), ((22.0, 24.0), (35.0, 15.5), (45.0, 8.0))),
    'mesana': (-15.0, 31.0, .36, ((20.0, 1.4),), ()),
}


def vela(b, x, z0, z1, w0, w1, amp, seg=(14, 10)):
    nu, nv = seg; V = []; UV = []
    for j in range(nv + 1):
        v = j / nv; z = z0 + (z1 - z0) * v; w = w0 + (w1 - w0) * v
        for i in range(nu + 1):
            u = i / nu; y = (u - .5) * w; dx = amp * math.sin(math.pi * u) * math.sin(math.pi * min(v * 1.1, 1)) ** .8
            V.append((x + dx, y, z)); UV.append((u, v))
    V = np.array(V); UV = np.array(UV); k = np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)[None]; k = k.ravel()
    F = np.stack([k, k + 1, k + nu + 2, k + nu + 1], 1); b.add(V, F, 'vs_sail', UV[F], None, True)


def aparejo(b):
    puestas = {('trinquete', 0), ('trinquete', 1), ('mayor', 1)} if HEEL else set()
    for nom, (x, top, r, cofas, vergas) in MASTILES.items():
        b.cyl((x, 0, 3.0), (x, 0, top), r, 'vs_hull', 14, r2=r * .4)
        for z, rc in cofas:
            b.cyl((x, 0, z), (x, 0, z + .5), rc, 'vs_red', 20); b.cyl((x, 0, z + .5), (x, 0, z + .62), rc + .05, 'vs_gold', 20)
        for k, (z, l) in enumerate(vergas):
            b.cyl((x, -l / 2, z), (x, l / 2, z), .26 - .05 * k, 'vs_hull', 10, r2=.26 - .05 * k)
            if (nom, k) in puestas:
                nz = vergas[k - 1][0] + 1.5 if k > 0 else (z - 10.5)
                wbot = vergas[k - 1][1] * .95 if k > 0 else l * 1.05
                vela(b, x + .3, z - .3, nz, l * .95, wbot, 2.2)
                b.tube([(x + .3, -l * .45, z - .2), (x + .3, l * .45, z - .2)], .2, 'vs_sail', 6)
            else:
                b.cyl((x + .25, -l * .44, z - .25), (x + .25, l * .44, z - .25), .38, 'vs_sail', 10)
        # obenques hacia las mesas de guarnición, a cada banda
        zc = cofas[0][0]
        for sg in (1, -1):
            for dx in np.linspace(-2.6, 2.6, 6):
                xb = x + dx; zb = min(ztop(xb), 7.5) + .3
                b.tube([(x + dx * .1, sg * cofas[0][1] * .9, zc), (xb, sg * (ancho(xb, zb - .4) + .25), zb)], .045, 'vs_rope', 4, caps=False)
    # mesana latina
    xm = -15.0
    b.cyl((xm - 7, 0, 13.5), (xm + 5.5, 0, 28.5), .22, 'vs_hull', 10, r2=.12)
    if HEEL:
        P = np.array([(xm - 6.5, .3, 14.2), (xm + 5.0, .3, 27.8), (xm + .5, .3, 12.5)])
        P2 = P + [[.0, 1.2, 0], [0, .6, 0], [0, 1.6, 0]]
        V = np.vstack([P, (P + P2) / 2]); b.add(V, [[0, 3, 5], [3, 1, 4], [4, 2, 5], [3, 4, 5]], 'vs_sail', None, None, True)
    else:
        b.tube([(xm - 6.5, .3, 14.0), (xm + 5.0, .3, 27.5)], .3, 'vs_sail', 8)
    # estays
    b.tube([(-1.0, 0, 36.5), (14.0, 0, 9.0)], .07, 'vs_rope', 5, caps=False)
    b.tube([(14.0, 0, 32.0), (38.0, 0, 14.5)], .07, 'vs_rope', 5, caps=False)
    b.tube([(-15.0, 0, 29.0), (-1.0, 0, 9.5)], .06, 'vs_rope', 5, caps=False)
    b.tube([(-1.0, 0, 48.0), (14.0, 0, 33.0)], .05, 'vs_rope', 5, caps=False)


def banderas(b):
    """Gallardetes en las puntas de los mástiles y la bandera sueca en el asta de popa, ondeando hacia proa."""
    for nom, (x, top, *_r) in MASTILES.items():
        l = 9 if nom == 'mayor' else 6.5
        _tela(b, (x, 0, top - .2), l, .8, 'vs_pennant', .5, 2.2)
    b.cyl((XS - .4, 0, 13.0), (XS - 1.6, 0, 22.5), .1, 'vs_hull', 8)
    _tela(b, (XS - 1.55, 0, 22.2), 6.0, 3.8, 'vs_flag', .45, 1.6, caida=True)


def _tela(b, p0, l, h, mat, amp, ondas, caida=False):
    nu, nv = 24, 4; V = []; UV = []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u = i / nu; v = j / nv; w = h * (1 - .55 * u if mat == 'vs_pennant' else 1)
            x = p0[0] + u * l * (.92 if caida else 1); y = amp * u * math.sin(ondas * 2 * math.pi * u + 1.3); z = p0[2] - v * w - (u * u * .6 if caida else u * .5)
            V.append((x, p0[1] + y, z)); UV.append((u, 1 - v))
    V = np.array(V); UV = np.array(UV); k = np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)[None]; k = k.ravel()
    F = np.stack([k, k + 1, k + nu + 2, k + nu + 1], 1); b.add(V, F, mat, UV[F], None, True)


def barco(c):
    b = MB('vasa'); casco(b); portas(b); cintas(b); popa(b); proa(b); cubiertas(b); aparejo(b); banderas(b)
    m = (T(0, 0, -1.6) @ R(-31, 'x')) if HEEL else np.eye(4)
    b.obj('vasa', c, m)


# ================================================================ agua, muelle y ciudad
def agua(c):
    b = MB('agua'); b.quad((-3000, -3000, 0), (3000, -3000, 0), (3000, 3000, 0), (-3000, 3000, 0), 'sea'); b.obj('agua', c)
    if HEEL:
        f = MB('espuma'); r = rng('espuma')
        for k in range(70):                                # espuma donde la banda de babor entra al agua
            x = r.uniform(-22, 24); y = r.uniform(4.5, 9.5) + (abs(x) / 24) ** 2 * -3; s = r.uniform(1.2, 3.5)
            f.add(*_elipsoide((x, y, .02), (s, s * .7, .06), 'foam', R(r.uniform(0, 180))))
        for x in np.arange(-15.5, 13.5, 2.35):              # chorros de agua entrando por las portas bajas
            f.add(*_elipsoide((x, 6.3, .6), (.7, .5, .45), 'foam'))
        for k in range(40):
            x = r.uniform(-20, 22); s2 = r.uniform(.8, 2.2)
            f.add(*_elipsoide((x, -r.uniform(1.0, 3.5), .02), (s2, s2 * .6, .05), 'foam', R(r.uniform(0, 180))))
        f.obj('espuma', c)


def muelle(c):
    b = MB('muelle'); r = rng('muelle')
    b.box((-45, -17, 1.2), (35, -8.6, 1.45), 'wood_plank')
    for x in np.arange(-44, 35, 3.2):
        for y in (-8.9, -12.8, -16.7): b.cyl((x, y, -3), (x, y, 1.2), .2, 'vs_hull', 10)
    for x in (-30, -8, 12, 26):
        b.cyl((x, -9.4, 1.45), (x, -9.4, 2.1), .25, 'metal_dark', 14); b.cyl((x, -9.4, 2.1), (x, -9.4, 2.2), .33, 'metal_dark', 14)
        xs = -20 if x < -10 else (5 if x < 20 else 18)
        b.tube([(x, -9.4, 2.0), ((x + xs) / 2, -7.5, 1.2), (xs, -ancho(xs, 4.5) - .2, 4.5)], .06, 'vs_rope', 5)
    for k in range(14):                                     # barriles y cajas
        x = r.uniform(-40, -12); y = -r.uniform(12, 16.5)
        if k % 3: b.cyl((x, y, 1.45), (x, y, 2.45), .38, 'wood_tank', 16); b.cyl((x, y, 1.75), (x, y, 1.8), .395, 'metal_dark', 16); b.cyl((x, y, 2.15), (x, y, 2.2), .395, 'metal_dark', 16)
        else: b.box((x - .5, y - .4, 1.45), (x + .5, y + .4, 2.25), 'wood_plank', .02)
    b.box((-12.5, -9.2, 5.5), (-11.3, -5.6, 5.62), 'wood_plank')                  # pasarela
    b.obj('muelle', c)


def casa(b, x, y, w, d, h, col, r):
    b.box((x - w / 2, y - d, 0), (x + w / 2, y, h), col, .02)
    ph = w * .55; b.prism([(x - w / 2 - .2, y + .2), (x + w / 2 + .2, y + .2), (x + w / 2 + .2, y - d - .2), (x - w / 2 - .2, y - d - .2)], h, h + .3, 'cty_roof')
    b.add(np.array([(x - w / 2 - .2, y + .25, h), (x + w / 2 + .2, y + .25, h), (x, y + .25, h + ph)]), [[0, 1, 2]], col)
    b.add(np.array([(x - w / 2 - .3, y + .3, h), (x, y + .3, h + ph + .2), (x, y - d - .3, h + ph + .2), (x - w / 2 - .3, y - d - .3, h)]), [[0, 1, 2, 3]], 'cty_roof')
    b.add(np.array([(x + w / 2 + .3, y + .3, h), (x + w / 2 + .3, y - d - .3, h), (x, y - d - .3, h + ph + .2), (x, y + .3, h + ph + .2)]), [[0, 1, 2, 3]], 'cty_roof')
    nf = max(2, int(h / 3.2)); nc = max(2, int(w / 2.2))
    for i in range(nf):
        for j in range(nc):
            wx = x - w / 2 + (j + .5) * w / nc; wz = 1.6 + i * (h - 1.5) / nf
            b.box((wx - .35, y, wz), (wx + .35, y + .08, wz + 1.2), 'glass_window')


def ciudad(c):
    b = MB('ciudad'); r = rng('ciudad'); Y = -520
    b.box((-900, Y - 300, -1), (900, Y, 3.0), 'limestone')
    cols = ['cty_ochre', 'cty_red', 'cty_cream', 'cty_ochre', 'cty_red']
    x = -700
    while x < 700:
        w = r.uniform(6, 11); h = r.uniform(10, 19)
        if not (-140 < x < -40): casa(b, x, Y - 2, w, 12, h, cols[int(r.integers(0, len(cols)))], r)
        if r.random() < .6: casa(b, x + r.uniform(-2, 2), Y - 20, w * .9, 12, h + r.uniform(3, 9), cols[int(r.integers(0, len(cols)))], r)
        x += w + r.uniform(.2, 1.5)
    # castillo Tre Kronor: bloque grande con torre central y tres coronas
    b.box((-135, Y - 60, 0), (-45, Y - 8, 26), 'cty_cream', .05)
    for i in range(4):
        for j in range(12): b.box((-131 + j * 7.2, Y - 8, 4 + i * 5.5), (-128 + j * 7.2, Y - 7.9, 6.6 + i * 5.5), 'glass_window')
    b.prism([(-136, Y - 7), (-44, Y - 7), (-44, Y - 61), (-136, Y - 61)], 26, 27, 'cty_roof')
    b.box((-98, Y - 40, 0), (-82, Y - 24, 56), 'cty_cream'); b.cyl((-90, Y - 32, 56), (-90, Y - 32, 80), 8, 'cty_green', 8, r2=.3)
    for k, dz in enumerate((81, 83.5, 86)): b.ring((-90, Y - 32, dz), 1.4 - .3 * k, 1.0 - .3 * k, 1.0, 'vs_gold', 16)
    # torre de la iglesia
    b.box((40, Y - 40, 0), (52, Y - 28, 52), 'cty_red'); b.cyl((46, Y - 34, 52), (46, Y - 34, 82), 8.5, 'cty_green', 8, r2=.2)
    # barcos fondeados
    for x, y in ((-260, -300), (180, -260), (380, -330)):
        b.box((x - 14, y - 3.5, -1), (x + 14, y + 3.5, 3.5), 'vs_hull', .4)
        for dx, hh in ((-7, 22), (3, 28), (11, 18)): b.cyl((x + dx, y, 3), (x + dx, y, hh), .3, 'vs_hull', 8)
    b.obj('ciudad', c, R(180))
    TR.plant('arboles', [(-float(x), -float(Y - 70 - r.uniform(0, 120)), 0, int(r.integers(0, 4)), r.uniform(4, 6), r.uniform(0, 360)) for x in np.linspace(-800, 800, 70)], c)


def nubes(c):
    b = MB('nubes'); r = rng('nubes')
    for k in range(12):
        cx, cy, cz = r.uniform(-3000, 3000), r.uniform(-4200, -2800), r.uniform(500, 900)
        for j in range(9):
            o = r.normal(0, 1, 3) * (110, 60, 18); s = r.uniform(60, 120)
            b.add(*_elipsoide((cx + o[0], cy + o[1], cz + o[2]), (s * 1.8, s, s * .38), 'cloud', None, 14))
    b.obj('nubes', c, R(180))


def build():
    c = collection('vasa')
    barco(c); agua(c); ciudad(c); nubes(c)
    if not HEEL: muelle(c)
