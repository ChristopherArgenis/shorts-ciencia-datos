"""Ciudad baja del Golfo al atardecer (ilustrativa): bloques de estuco de 2 a 6 pisos con azoteas planas, pretiles, tinacos,
aires acondicionados de ventana y antenas; avenida con camellón de palmeras. Piezas separadas con su propio 'rnd'.
1 unidad = 1 m, +Y = hacia la ciudad, +Z = arriba. La batería está en el origen; la ciudad empieza en Y = 60."""
from lib.core import *
from assets import kit_roof as K

STUCCO = ['stucco_cream', 'stucco_white_dirty', 'stucco_grey', 'stucco_cream', 'concrete_dirty']
PISO = 3.3


def ventana(seed):
    b = MB(('ven', seed)); w = 1.1 if seed % 3 else 1.6
    b.box((-w/2 - .12, -.05, -.1), (w/2 + .12, .05, 1.55), 'concrete_fin', .015)            # marco de concreto
    b.quad((-w/2, -.06, .05), (w/2, -.06, .05), (w/2, -.06, 1.4), (-w/2, -.06, 1.4), 'glass_window')
    for x in (-w/2, 0, w/2): b.box((x - .025, -.08, .05), (x + .025, -.05, 1.4), 'metal_white')
    if seed % 4 == 1: b.box((-.33, -.55, .1), (.33, -.06, .52), 'metal_white', .02); b.box((-.28, -.56, .16), (.28, -.55, .46), 'metal_grey')   # aire de ventana
    if seed % 5 == 2: b.box((-w/2 - .1, -.75, 1.5), (w/2 + .1, -.06, 1.58), 'metal_grey')                                               # toldo de lámina
    return b.mesh(f'ven{seed}')


def bloque(c, x0, y0, x1, y1, pisos, seed, W):
    r = rng(('blq', seed)); z = pisos * PISO + 1.2; mat = STUCCO[seed % len(STUCCO)]; b = MB(('blq', seed))
    b.box((x0, y0, 0), (x1, y1, z), mat)
    b.box((x0 - .08, y0 - .08, 0), (x1 + .08, y1 + .08, 1.0), 'concrete_dirty')                                   # zócalo
    for k in range(1, pisos):
        if k % 2 == 0: b.box((x0 - .1, y0 - .1, k*PISO + .9), (x1 + .1, y1 + .1, k*PISO + 1.05), 'concrete_fin', .01)   # cornisa
    for lo, hi in (((x0, y0), (x1, y0 + .22)), ((x0, y1 - .22), (x1, y1)), ((x0, y0), (x0 + .22, y1)), ((x1 - .22, y0), (x1, y1))):
        b.box((*lo, z), (*hi, z + .9), mat); b.box((lo[0] - .05, lo[1] - .05, z + .9), (hi[0] + .05, hi[1] + .05, z + .98), 'concrete_fin', .01)
    b.quad((x0, y0, z + .02), (x1, y0, z + .02), (x1, y1, z + .02), (x0, y1, z + .02), 'roof_gravel' if seed % 2 else 'roof_membrane_grey')
    if pisos >= 2:                                                                                                  # planta baja: comercios con persianas
        n = max(1, int((x1 - x0) / 4.5))
        for i in range(n):
            xa = x0 + (i + .12) * (x1 - x0) / n; xb = x0 + (i + .88) * (x1 - x0) / n
            b.box((xa, y0 - .06, .2), (xb, y0 + .02, 2.7), 'metal_galv_dirty' if r.random() < .5 else 'interior_dark')
            b.box((xa - .2, y0 - .9, 2.8), (xb + .2, y0 - .02, 2.92), ['paint_red', 'paint_blue', 'metal_green', 'paint_yellow'][int(r.integers(4))])
    b.obj(f'bloque{seed}', c)
    M = []
    for a, p, q, rot in ((x1 - x0, (x0, y0), (1, 0), 0), (y1 - y0, (x0, y1), (0, -1), 270), (y1 - y0, (x1, y0), (0, 1), 90), (x1 - x0, (x1, y1), (-1, 0), 180)):
        n = int(a / 3.4)
        for i in range(n):
            for k in range(1, pisos):
                M.append(T(p[0] + q[0]*(i + .5)*a/n, p[1] + q[1]*(i + .5)*a/n, k*PISO + .9) @ R(rot))
    instances(f'v{seed}', W, M, c)
    cx, cy, w, d = (x0 + x1)/2, (y0 + y1)/2, x1 - x0, y1 - y0; seed = seed % 6           # pocas variantes de cada utilería: se instancian
    K.put('tank_steel', c, T(x0 + w*.25, y0 + d*.7, z) @ S(.6), seed)
    if seed % 3 == 0: K.put('sat_dish', c, T(x0 + w*.75, y0 + d*.3, z), seed)
    if seed % 2 == 0: K.put('condenser', c, T(cx, y0 + d*.45, z) @ R(90*(seed % 2)), seed)
    if seed % 4 == 1: K.put('lattice_mast', c, T(x0 + w*.6, y0 + d*.75, z), seed)
    if seed % 3 == 1: K.put('split_unit', c, T(x0 + w*.5, y0 + d*.2, z), seed)
    K.put('vent_pipe', c, T(x0 + w*.82, y0 + d*.82, z), seed)


def palmera(seed):
    r = rng(('palm', seed)); b = MB(('palm', seed)); h = 7 + r.random()*4; inc = r.normal(0, .5, 2)
    pts = [(inc[0]*(t*t)*1.3, inc[1]*(t*t)*1.3, t*h) for t in np.linspace(0, 1, 9)]
    for i in range(8):
        b.cyl(pts[i], pts[i + 1], .24 - .06*i/8, 'st_bark', 10, r2=.24 - .06*(i + 1)/8)
        b.ring(pts[i], .27 - .06*i/8, .2, .1, 'st_bark', 12)
    top = np.array(pts[-1])
    for f in range(14):
        az = f/14*2*np.pi + r.random()*.3; L = 2.6 + r.random()*.9; droop = .35 + r.random()*.5
        sp = []
        for t in np.linspace(0, 1, 9):
            sp.append(top + np.array([np.cos(az)*L*t, np.sin(az)*L*t, .9*t - droop*L*t*t]))
        for i in range(8):
            p0, p1 = sp[i], sp[i + 1]; side = np.array([-np.sin(az), np.cos(az), 0]); wl = .55*np.sin(np.pi*(i + .5)/8) + .05
            for s in (-1, 1):
                q0 = p0 + side*s*wl + np.array([0, 0, -.18*wl]); q1 = p1 + side*s*wl*.9 + np.array([0, 0, -.18*wl])
                b.quad(p0, p1, q1, q0, 'st_leaf') if s > 0 else b.quad(p1, p0, q0, q1, 'st_leaf')
    b.cyl(top - np.array([0, 0, .4]), top + np.array([0, 0, .25]), .32, 'st_bark', 10, r2=.12)
    return b.mesh(f'palm{seed}')


def build():
    c = collection('dhahran'); g = MB('suelo')
    g.box((-900, -200, -.4), (900, 1600, 0), 'sand')                                                         # arena compactada
    g.box((-9, 40, 0), (9, 1600, .02), 'asphalt')                                                            # avenida hacia la ciudad
    g.box((-1.6, 40, .02), (1.6, 1600, .25), 'curb_stone')                                                   # camellón
    for x in (-10.5, 10.5): g.box((x - 1.5, 40, 0), (x + 1.5, 1600, .15), 'concrete_sidewalk')
    for y in np.arange(44, 1600, 9.):
        for x in (-5, 5): g.box((x - .07, y, .02), (x + .07, y + 4, .03), 'paint_white_worn')
    g.box((-600, 52, 0), (600, 58, .02), 'asphalt'); g.box((-600, 300, 0), (600, 308, .02), 'asphalt')        # calles transversales
    g.obj('suelo', c)
    W = [ventana(i) for i in range(8)]
    r = rng('ciudad'); s = 0; lejos = MB('lejos')
    for side in (-1, 1):
        for y0 in np.arange(62, 1500, 26.):
            if 296 < y0 < 312: continue
            x = 13.0
            while x < 300:
                w = 10 + r.random()*16; d = 12 + r.random()*10; far = (y0 > 500) or x > 160
                pisos = int(r.integers(2, 7)) if not far else int(r.integers(2, 5))
                xa, xb = (x, x + w) if side > 0 else (-x - w, -x)
                if y0 < 340 and x < 110: bloque(c, xa, y0, xb, y0 + d, pisos, s, W)
                else: lejos.box((xa, y0, 0), (xb, y0 + d, pisos*PISO + 2), STUCCO[s % 5]); lejos.box((xa, y0, pisos*PISO + 2), (xb, y0 + d, pisos*PISO + 2.8), 'concrete_fin', skip='zZ')
                s += 1; x += w + 3 + r.random()*6
    lejos.obj('lejos', c)
    P = [palmera(i) for i in range(5)]
    M = [T(0, y + r.random()*2, .25) @ R(r.random()*360) for y in np.arange(46, 900, 11.)]
    M += [T(x, y, 0) @ R(r.random()*360) for y in np.arange(0, 40, 9.) for x in (-38, 34)]
    instances('palmas', P, M, c)
