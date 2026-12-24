"""Batería Patriot (ilustrativa, medidas aproximadas): lanzador M901 sobre semirremolque con 4 contenedores a 38°,
radar de arreglo en fase en su remolque, generador, sacos de arena y redes. Más el Scud con su estela y un reloj de poste.
Todo pintado de arena militar; cada pieza separada con su 'rnd'."""
from lib.core import *
from lib.core import _x
from assets import kit_roof as K


def rueda(b, x, y, r=.55, w=.4):
    b.cyl((x - w/2, y, r), (x + w/2, y, r), r, 'rubber_black', 20)
    b.cyl((x - w/2 - .01, y, r), (x + w/2 + .01, y, r), r*.55, 'mil_tan', 16)
    b.cyl((x - w/2 - .03, y, r), (x + w/2 + .03, y, r), r*.18, 'metal_dark', 10)


def remolque(b, L, W=2.5, h=1.25, ejes=(.2, .32)):
    b.box((-W/2, 0, h - .35), (W/2, L, h), 'mil_tan', .03)                       # plataforma
    for x in (-W/2 + .25, W/2 - .25): b.box((x - .12, 0, h - .6), (x + .12, L, h - .35), 'mil_dark')   # largueros
    for f in ejes:
        y = L*f
        for x in (-W/2 + .1, W/2 - .1): rueda(b, x, y)
        b.box((-W/2 + .3, y - .35, h - .75), (W/2 - .3, y + .35, h - .6), 'mil_dark')
    b.box((-.15, L, h - .5), (.15, L + 1.6, h - .3), 'mil_dark')                  # lanza
    b.box((-W/2 - .05, L*.55, h - .55), (-W/2 + .05, L*.85, h - .1), 'mil_olive')    # cajas laterales
    for x in (-W/2 + .3, W/2 - .3): b.box((x - .08, L - .3, 0), (x + .08, L - .1, h - .6), 'metal_dark')   # gatos de apoyo


def lanzador(c, m):
    b = MB('lanzador'); L = 10.0; remolque(b, L)
    b.cyl((0, 3.0, 1.25), (0, 3.0, 1.55), 1.0, 'mil_tan', 24)                    # tornamesa
    E = T(0, 3.0, 1.55) @ R(0) @ T(0, 0, .6) @ R(38, 'x') @ T(0, -1.0, 0)      # contenedores inclinados 38° hacia +Y
    for i, (dx, dz) in enumerate(((-.5, 0), (.5, 0), (-.5, 1.0), (.5, 1.0))):
        Mc = E @ T(dx, 0, dz)
        b.box((-.47, 0, -.47), (.47, 6.0, .47), 'mil_tan', .03, m=Mc)
        for y in (.4, 2.0, 3.8, 5.6): b.box((-.5, y, -.5), (.5, y + .14, .5), 'mil_tan', .01, m=Mc)      # costillas
        b.box((-.42, 6.0, -.42), (.42, 6.04, .42), 'mil_white', m=Mc)          # tapa frontal (frangible)
        b.box((-.42, -.02, -.42), (.42, 0, .42), 'metal_dark', m=Mc)
    b.box((-1.05, .6, -.6), (1.05, 1.0, 1.6), 'mil_tan', m=E)                     # yugo
    b.box((-1.25, -1.2, -.2), (-1.0, 4.0, .2), 'mil_dark', m=E @ T(0, 0, -.6)); b.box((1.0, -1.2, -.2), (1.25, 4.0, .2), 'mil_dark', m=E @ T(0, 0, -.6))
    b.box((.9, 8.0, 1.25), (1.25, 9.4, 2.4), 'mil_olive', .02)                    # generador del lanzador
    b.box((-1.25, 8.2, 1.25), (-.6, 9.6, 2.0), 'mil_tan', .02)
    b.obj('lanzador', c, m)


def radar(c, m):
    b = MB('radar'); L = 6.5; remolque(b, L, ejes=(.22,))
    b.box((-1.2, .5, 1.25), (1.2, 5.8, 3.2), 'mil_tan', .04)                      # cabina
    for y in (1.2, 2.6, 4.0, 5.2): b.box((-1.22, y, 1.6), (1.22, y + .1, 3.0), 'mil_tan', .01)
    F = T(0, -0.5, 2.2) @ R(-22, 'x')                                              # cara inclinada mirando a +Y... (la cara mira a -Y; se rota el objeto)
    poly = [(-1.4, -1.25), (1.4, -1.25), (1.9, -.4), (1.9, 1.3), (1.2, 2.1), (-1.2, 2.1), (-1.9, 1.3), (-1.9, -.4)]
    for i in range(len(poly)):
        a, q = poly[i], poly[(i + 1) % len(poly)]
        b.add(_x(np.array([[a[0], 0, a[1]], [q[0], 0, q[1]], [q[0], .25, q[1]], [a[0], .25, a[1]]]), F), [[0, 1, 2, 3]], 'mil_tan')
    V = _x(np.array([[p[0], -.02, p[1]] for p in poly]), F); b.add(V, [list(range(len(poly)))[::-1]], 'fx_radar_face', uv=np.array([[(p[0] + 2)/4, (p[1] + 1.3)/4] for p in poly])[None][:, ::-1])
    b.add(_x(np.array([[p[0], .25, p[1]] for p in poly]), F), [list(range(len(poly)))], 'mil_tan')
    for x in (-2.0, 2.0): b.cyl(_x(np.array([[x*.75, .2, 1.0]]), F)[0], _x(np.array([[x*.75, .2, 1.6]]), F)[0], .18, 'mil_olive', 12)  # antenas IFF
    b.box((-.6, 5.8, 1.25), (.6, 6.2, 2.3), 'mil_olive')
    b.obj('radar', c, m)


def generador(c, m):
    b = MB('gen'); remolque(b, 5.0, W=2.3, ejes=(.4,))
    b.box((-1.1, .3, 1.25), (1.1, 4.4, 2.6), 'mil_olive', .05)
    for y in np.arange(.6, 4.2, .18): b.box((1.1, y, 1.6), (1.13, y + .08, 2.3), 'metal_dark')   # rejillas
    b.cyl((.6, 4.0, 2.6), (.6, 4.0, 3.2), .09, 'metal_rust', 10)
    b.obj('generador', c, m)
    for k in range(6): b2 = MB(('cable', k)); b2.tube([(0, 0, .03), (1.2 + k*.2, 1.5, .03), (2.5 + k*.1, 4 + k*.3, .03)], .03, 'rubber_black'); b2.obj(f'cable{k}', c, m @ T(-1.5, 5.2, 0) @ R(-30 - k*12))


def sacos(c, cx, cy, r0, a0, a1, seed):
    for i, a in enumerate(np.linspace(np.radians(a0), np.radians(a1), int(abs(a1 - a0)/9) + 1)):
        K.put('sandbags', c, T(cx + r0*np.cos(a), cy + r0*np.sin(a), 0) @ R(np.degrees(a) + 90), seed + i % 3)


def scud(c, pos, dirv, largo_estela=700):
    d = np.asarray(dirv, float); d /= np.linalg.norm(d); M, _ = frame(pos, np.asarray(pos) + d)
    b = MB('scud'); b.cyl((0, 0, 0), (0, 0, 9.5), .44, 'mil_white', 24); b.cyl((0, 0, 9.5), (0, 0, 11.3), .44, 'mil_dark', 24, r2=.02)
    for k in range(4):
        a = k*np.pi/2; b.add([[np.cos(a)*.44, np.sin(a)*.44, 0], [np.cos(a)*1.2, np.sin(a)*1.2, -.2], [np.cos(a)*1.2, np.sin(a)*1.2, .8], [np.cos(a)*.44, np.sin(a)*.44, 1.8]], [[0, 1, 2, 3], [3, 2, 1, 0]], 'mil_dark')
    b.obj('scud', c, M)
    f = MB('fuego'); f.cyl((0, 0, 0), (0, 0, -3.5), .5, 'fx_fire', 16, r2=.05); f.cyl((0, 0, -.1), (0, 0, -1.6), .26, 'fx_fire_core', 12, r2=.02); f.obj('fuego', c, M)
    t = MB('estela'); n = 60; segs = []
    rr = rng('estela')
    for i in range(n):
        z0, z1 = -3 - largo_estela*(i/n)**1.3, -3 - largo_estela*((i + 1)/n)**1.3; r0, r1 = .6 + 9*(i/n), .6 + 9*((i + 1)/n)
        w0 = rr.normal(0, 1.5, 2)*i/n; w1 = rr.normal(0, 1.5, 2)*(i + 1)/n
        seg = 12; V = []; Fc = []
        for j, (z, rad, w) in enumerate(((z0, r0, w0), (z1, r1, w1))):
            for k in range(seg): a = 2*np.pi*k/seg; V.append([w[0] + rad*np.cos(a), w[1] + rad*np.sin(a), z])
        for k in range(seg): Fc.append([k, (k + 1) % seg, seg + (k + 1) % seg, seg + k])
        t.add(V, Fc, 'fx_trail', rnd=i/n)
    o = t.obj('estela', c, M)
    me = o.data; at = me.attributes.new('fade', 'FLOAT', 'POINT'); zs = np.array([v.co.z for v in me.vertices]); at.data.foreach_set('value', np.clip(-zs/largo_estela, 0, 1).astype(np.float32))
    o.visible_shadow = False


def reloj(c, m):
    b = MB('reloj'); b.cyl((0, 0, 0), (0, 0, .5), .28, 'metal_black', 20); b.cyl((0, 0, .5), (0, 0, 3.6), .11, 'metal_black', 16)
    for z in (.5, 1.2, 3.4): b.ring((0, 0, z), .16, .1, .06, 'metal_black', 16)
    b.box((-.42, -.42, 3.6), (.42, .42, 4.5), 'metal_black', .03)
    for a in range(4):
        Mf = T(0, 0, 4.05) @ R(90*a) @ T(0, -.43, 0)
        V = [[np.cos(t)*.35, -.0, np.sin(t)*.35] for t in np.linspace(0, 2*np.pi, 33)[:-1]]
        b.add(_x(np.array(V), Mf), [list(range(32))[::-1]], 'fx_clock_face')
        for k in range(12):
            ang = k*np.pi/6; b.box((-.012, -.015, .27), (.012, -.005, .33), 'metal_black', m=Mf @ R(-np.degrees(ang), 'y'))
        b.box((-.018, -.03, -.02), (.018, -.02, .2), 'metal_black', m=Mf @ R(-300, 'y'))            # horaria (10:10)
        b.box((-.012, -.04, -.02), (.012, -.03, .29), 'metal_black', m=Mf @ R(-60, 'y'))            # minutero
    b.cyl((0, 0, 4.5), (0, 0, 4.85), .3, 'metal_black', 16, r2=.05)
    b.obj('reloj', c, m)


def build():
    c = collection('patriot')
    lanzador(c, T(2, 0, 0) @ R(8))
    lanzador(c, T(-22, 16, 0) @ R(-14))
    radar(c, T(-13, -6, 0) @ R(180 - 10))                                       # la cara mira hacia +Y (la ciudad)
    generador(c, T(-20, -10, 0) @ R(70))
    sacos(c, 2, 4, 9, 20, 160, 1); sacos(c, -13, -3, 6.5, 30, 150, 4)
    K.put('crates', c, T(9, -6, 0) @ R(20), 2); K.put('cable_spool', c, T(-30, -18, 0), 1); K.put('gas_bottle', c, T(7, -8, 0), 3)
    for k, (x, y) in enumerate(((10, -14), (-28, -2), (14, 8))): K.put('pallet', c, T(x, y, 0) @ R(17*k), k)
    reloj(c, T(10.6, 48.6, .15) @ R(-20))
    scud(c, (60, 820, 320), (-.18, -.35, -1))
