"""Ariane 5 (vuelo 501, 4 de junio de 1996), ilustrativo con medidas aproximadas: etapa central de 5.4 m de diámetro,
dos aceleradores de 3 m, cofia ojival, toberas; mesa de lanzamiento con mástil umbilical. Con EXPL=1 en el entorno no hay
cohete en la mesa: se construye la estela que sube desde la base y la explosión a unos 3.5 km de altura."""
import os
from lib.core import *
from lib.core import _x

EXPL = os.environ.get('EXPL') == '1'


def esfera(b, c, r, mat, seg=18, ruido=.0, semilla=0, aplana=1.0):
    rr = rng(('esf', semilla)); A = rr.uniform(0, 6.28, 4)
    th = np.linspace(0, np.pi, seg//2 + 1); ph = np.arange(seg)*2*np.pi/seg; g, f = np.meshgrid(th, ph, indexing='ij')
    w = 1 + ruido*(np.sin(3*f + A[0])*np.sin(2*g + A[1]) + .6*np.sin(5*f + A[2] + 3*g) + .4*np.cos(7*g + A[3]))
    V = np.stack([c[0] + r*w*np.sin(g)*np.cos(f), c[1] + r*w*np.sin(g)*np.sin(f), c[2] + r*aplana*w*np.cos(g)], -1).reshape(-1, 3)
    n = seg; k = (np.arange(len(th) - 1)[:, None]*n + np.arange(n)).ravel(); q = (np.arange(len(th) - 1)[:, None]*n + (np.arange(n) + 1) % n).ravel()
    b.add(V, np.stack([k, q, q + n, k + n], 1), mat, None, rr.random(), True)


def acelerador(b, x, z0=6.0):
    """EAP: cilindro de 3.05 m, 31.6 m de alto, punta cónica, bandas oscuras y tobera abajo."""
    r = 1.52
    b.cyl((x, 0, z0), (x, 0, z0 + 27.5), r, 'ar_white', 32)
    b.cyl((x, 0, z0 + 27.5), (x, 0, z0 + 31.6), r, 'ar_white', 32, r2=.25)
    for z in (z0 + 2.0, z0 + 13.5, z0 + 25.5): b.cyl((x, 0, z), (x, 0, z + .35), r + .03, 'ar_grey', 32)
    b.cyl((x, 0, z0), (x, 0, z0 - 3.2), 1.1, 'ar_dark', 24, r2=1.55, caps=False)               # tobera
    for z in (z0 + 4.0, z0 + 26.0): b.beam((x - np.sign(x)*r, 0, z), (np.sign(x)*2.65, 0, z), .3, .3, 'ar_grey')   # uniones


def cohete(c, m):
    b = MB('ariane'); z0 = 6.0; r = 2.7
    b.cyl((0, 0, z0), (0, 0, z0 + 30.5), r, 'ar_white', 48)                                    # etapa central EPC
    for z in (z0 + 1.0, z0 + 10.0, z0 + 22.0): b.cyl((0, 0, z), (0, 0, z + .25), r + .03, 'ar_grey', 48)
    b.cyl((0, 0, z0 + 30.5), (0, 0, z0 + 33.0), r, 'ar_dark', 48)                               # VEB (anillo de equipos)
    b.cyl((0, 0, z0 + 33.0), (0, 0, z0 + 45.0), r, 'ar_white', 48)                              # cofia
    prof = [(1.0, 0), (.97, 1.2), (.88, 2.5), (.72, 3.7), (.5, 4.8), (.22, 5.6), (.05, 6.0)]
    for (ra, za), (rb, zb) in zip(prof[:-1], prof[1:]): b.cyl((0, 0, z0 + 45 + za), (0, 0, z0 + 45 + zb), r*ra, 'ar_white', 48, r2=r*rb, caps=False)
    b.cyl((0, 0, z0), (0, 0, z0 - 2.8), .9, 'ar_dark', 24, r2=1.25, caps=False)               # Vulcain
    for x in (-4.4, 4.4): acelerador(b, x, z0)
    b.box((-.05, -r - .02, z0 + 14), (.05, -r + .02, z0 + 24), 'pad_blue')                     # franja de identificación
    b.obj('ariane', c, m)


def mesa(c, m):
    b = MB('mesa')
    b.box((-11, -9, 0), (11, 9, 5.2), 'pad_steel', .1)
    for x in (-4.4, 0, 4.4): b.cyl((x, 0, 5.21), (x, 0, 5.3), 2.2, 'metal_dark', 24)           # escotillas de las toberas
    for x in (-11, 11):
        for y in (-7, 0, 7): b.box((x - .6 if x < 0 else x, y - .8, 0), (x if x < 0 else x + .6, y + .8, 5.2), 'pad_blue')
    for k in range(6): b.cyl((-12.5 + k*5, -9.5, 0), (-12.5 + k*5, -9.5, .8), .55, 'rubber_black', 16)
    # mástil umbilical de celosía con brazos hacia la etapa central y la cofia
    x0 = -14.5
    for z0_, z1_ in zip(np.arange(5.2, 50, 4), np.arange(9.2, 54, 4)):
        for (dx, dy) in ((-1.2, -1.2), (1.2, -1.2), (1.2, 1.2), (-1.2, 1.2)): b.beam((x0 + dx, dy, z0_), (x0 + dx, dy, z1_), .2, .2, 'metal_galv')
        b.beam((x0 - 1.2, -1.2, z0_), (x0 + 1.2, -1.2, z1_), .1, .1, 'metal_galv'); b.beam((x0 + 1.2, 1.2, z0_), (x0 - 1.2, 1.2, z1_), .1, .1, 'metal_galv')
        b.cbox((x0, 0, z1_), (2.8, 2.8, .25), 'metal_galv')
    for z in (22.0, 38.0, 47.0): b.box((x0 + 1.2, -.5, z), (-2.7, .5, z + .7), 'pad_red'); b.tube([(x0 + 1.5, .6, z), (-6, 1.5, z - 1.5), (-2.8, .8, z - .6)], .12, 'rubber_black', 6)
    b.obj('mesa', c, m)


def camino_estela(t):
    """Trayectoria del vuelo: sube casi vertical y en los últimos segundos se tuerce hacia +X (giro brusco)."""
    t = np.asarray(t, float)
    return np.stack([40*t**2 + 260*np.clip(t - .82, 0, None)**1.6*6, 60*t**2, 40 + 3400*t], -1)


def estela(c):
    rr = rng('estela'); n = 70; seg = 14; b = MB('estela'); V = []; F = []; fade = []
    for i in range(n + 1):
        t = i/n; p = camino_estela(t); rad = 16 + 48*(1 - t)**.8 + rr.normal(0, 2.5)
        w = rr.normal(0, 6, 2)*(1 - t)
        for k in range(seg):
            a = 2*np.pi*k/seg; V.append([p[0] + w[0] + rad*np.cos(a), p[1] + w[1] + rad*np.sin(a), p[2]]); fade.append(1 - t)
    for i in range(n):
        for k in range(seg): F.append([i*seg + k, i*seg + (k + 1) % seg, (i + 1)*seg + (k + 1) % seg, (i + 1)*seg + k])
    b.add(np.array(V), np.array(F), 'fx_trail', smooth=True); o = b.obj('estela', c)
    at = o.data.attributes.new('fade', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.array(fade, np.float32)); o.visible_shadow = False
    # nube de la base (humo del despegue que se queda en el suelo)
    h = MB('humo_base')
    for k in range(26):
        a = rr.uniform(0, 6.28); d = rr.uniform(20, 160); esfera(h, (d*np.cos(a), d*np.sin(a), rr.uniform(5, 30)), rr.uniform(20, 45), 'fx_smoke', 18, .12, k, .6)
    h.obj('humo_base', c)


def explosion(c):
    P = camino_estela(1.0); rr = rng('expl')
    f = MB('bola')
    for k in range(22):
        d = rr.normal(0, 1, 3); d /= np.linalg.norm(d); off = d*rr.uniform(0, 110)*np.array([1, 1, .8])
        esfera(f, P + off*1.6, rr.uniform(70, 170), 'fx_fireball', 24, .16, k)
    f.obj('bola_fuego', c)
    s = MB('nube')
    for k in range(48):
        d = rr.normal(0, 1, 3); d[2] = abs(d[2])*.6 + .2; d /= np.linalg.norm(d); off = d*rr.uniform(220, 520)
        esfera(s, P + off, rr.uniform(90, 190), 'fx_smoke', 20, .14, 100 + k)
    s.obj('nube_humo', c)
    for k in range(16):                                                                          # restos que caen con su estela
        d = rr.normal(0, 1, 3); d[2] = rr.uniform(-.2, .7); d /= np.linalg.norm(d); v = d*rr.uniform(500, 1200)
        pts = [P + v*t + np.array([0, 0, -1500*t*t]) for t in np.linspace(0, rr.uniform(.6, 1.0), 12)]
        tb = MB(('resto', k)); V = []; Fc = []; fd = []; segn = 8
        for i, p in enumerate(pts):
            rad = 9 + 16*(1 - i/11)
            for j in range(segn): a = 2*np.pi*j/segn; V.append([p[0] + rad*np.cos(a), p[1] + rad*np.sin(a), p[2]]); fd.append(1 - i/11*.9)
        for i in range(len(pts) - 1):
            for j in range(segn): Fc.append([i*segn + j, i*segn + (j + 1) % segn, (i + 1)*segn + (j + 1) % segn, (i + 1)*segn + j])
        tb.add(np.array(V), np.array(Fc), 'fx_trail', smooth=True); o = tb.obj(f'resto{k}', c)
        at = o.data.attributes.new('fade', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.array(fd, np.float32)); o.visible_shadow = False
        cab = MB(('cab', k)); esfera(cab, pts[-1], 13, 'fx_fire', 10, 0, k); cab.obj(f'cabeza{k}', c)


def build():
    c = collection('ariane')
    mesa(c, T(0, 0, .25))
    if EXPL:
        estela(c); explosion(c)
    else:
        cohete(c, T(0, 0, .25))
