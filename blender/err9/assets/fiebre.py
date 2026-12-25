"""Errores #9 · Pepsi Number Fever (Filipinas, 25 de mayo de 1992), ilustrativo y sin marcas: una tiendita sari-sari de barrio
con techo de lámina, reja verde, tiras de sobrecitos colgando, cajas amarillas de refresco y un poste con cables; en el
mostrador, un montón de tapitas de corona con el forro impreso "349". Plano 1 = las tapitas de cerca; plano 2 = la tienda."""
from lib.core import *
from lib.core import _x
from assets import trees as TR

ZC = 1.0            # altura del mostrador (m)
H = .0062           # alto de una tapita


# ================================================================ tapita de corona (21 pliegues)
def _cap_parts():
    n = 84; a = np.arange(n) * 2 * np.pi / n; f = np.cos(21 * a); c, s = np.cos(a), np.sin(a)
    def ring(r, z): return np.stack([c * r, s * r, np.full(n, z)], 1)
    out = [ring(.0136, H), ring(.0148, H - .0008), ring(.0152 + .0004 * f, H - .0022), ring(.0159 + .0010 * f, .0008), ring(.0164 + .0012 * f, 0)]
    inn = [ring(.0161 + .0012 * f, 0), ring(.0156 + .0010 * f, .0008), ring(.0148 + .0004 * f, H - .0024), ring(.0136, H - .0012)]
    i = np.arange(n); j = (i + 1) % n
    def band(R):
        V = np.vstack(R); F = np.vstack([np.stack([i + k * n, j + k * n, j + (k + 1) * n, i + (k + 1) * n], 1) for k in range(len(R) - 1)]); return V, F
    top = (ring(.0136, H), i[None])                                   # disco de arriba (pintado)
    paint = band(out)
    tin = band([out[-1]] + inn)                                       # borde de abajo y cara interior (lámina)
    rl = .0134; lin = ring(rl, H - .0011)
    uv = np.stack([.5 + c * .5 * .98, .5 - s * .5 * .98], 1)[i[::-1]][None]   # se lee bien con la tapita volteada (giro de 180° en x)
    liner = (lin, i[::-1][None], uv)
    return top, paint, tin, liner


CAP = _cap_parts()


def tapita(b, m, color, rnd):
    (Vt, Ft), (Vp, Fp), (Vi, Fi), (Vl, Fl, UVl) = CAP
    b.add(_x(Vt, m), Ft, color, None, rnd); b.add(_x(Vp, m), Fp, color, None, rnd, True)
    b.add(_x(Vi, m), Fi, 'cap_tin', None, rnd, True); b.add(_x(Vl, m), Fl, 'cap_liner', UVl, rnd)


def montón(c, cx, cy):
    """Montón de tapitas: se apilan con un mapa de alturas (sin atravesarse) y la mitad cae volteada, con el forro a la vista."""
    b = MB('tapitas'); r = rng('tapitas'); g = .002; NX = 200; hf = np.zeros((NX, NX)); o = np.array([cx - NX * g / 2, cy - NX * g / 2])
    def cell(x, y): return int((x - o[0]) / g), int((y - o[1]) / g)
    def put(x, y, yaw, flip, tilt, color):
        i0, j0 = cell(x, y); k = int(.0168 / g); sl = hf[max(i0 - k, 0):i0 + k + 1, max(j0 - k, 0):j0 + k + 1]
        z = ZC + (sl.max() if sl.size else 0)
        m = T(x, y, z) @ R(yaw) @ R(tilt[0], 'x') @ R(tilt[1], 'y') @ ((T(0, 0, H) @ R(180, 'x')) if flip else np.eye(4))
        tapita(b, m, color, r.random())
        ii, jj = np.mgrid[-k:k + 1, -k:k + 1]; d = (ii ** 2 + jj ** 2) <= k * k
        for di, dj in zip(ii[d], jj[d]):
            p, q = i0 + di, j0 + dj
            if 0 <= p < NX and 0 <= q < NX: hf[p, q] = max(hf[p, q], z - ZC + H * .82)
    cols = ['cap_blue'] * 5 + ['cap_red'] * 3 + ['cap_white'] * 2
    # tapitas héroe: al frente, volteadas, el 349 de cara a la cámara (que mira hacia +y)
    for x, y, yaw in ((-.030, -.070, 6), (.004, -.082, -4), (.040, -.066, 9), (-.012, -.040, -10), (.026, -.034, 3)):
        put(cx + x, cy + y, yaw, True, (0, 0), 'cap_blue')
    for k in range(230):
        rr = .125 * math.sqrt(r.random()); a = r.uniform(0, 2 * np.pi); x = cx + rr * math.cos(a) * 1.3; y = cy + .02 + rr * math.sin(a) * .8
        if y < cy - .03 and abs(x - cx) < .07: continue
        put(x, y, r.uniform(0, 360), r.random() < .55, r.uniform(-9, 9, 2), cols[int(r.integers(0, len(cols)))])
    b.obj('tapitas', c)


# ================================================================ la tienda
def corrugada(b, x0, x1, y0, z0, y1, z1, mat, paso=.076, amp=.012):
    nx = int((x1 - x0) / paso * 8); xs = np.linspace(x0, x1, nx); dz = amp * np.sin(xs / paso * 2 * np.pi)
    A = np.stack([xs, np.full(nx, y0), z0 + dz], 1); B = np.stack([xs, np.full(nx, y1), z1 + dz], 1)
    i = np.arange(nx - 1); b.add(np.vstack([A, B]), np.stack([i, i + 1, i + 1 + nx, i + nx], 1), mat, None, None, True)


def botella(b, p, cap='cap_red'):
    x, y, z = p
    b.cyl((x, y, z), (x, y, z + .15), .031, 'soda_glass', 18)
    b.cyl((x, y, z + .15), (x, y, z + .21), .031, 'soda_glass', 18, r2=.013)
    b.cyl((x, y, z + .21), (x, y, z + .235), .013, 'soda_glass', 14)
    b.cyl((x, y, z + .235), (x, y, z + .241), .0165, cap, 21)


def caja(b, x, y, z, llena):
    w, d, h = .46, .31, .29
    b.box((x - w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z + .02), 'crate_yellow')
    for zz in (z + .02, z + .13, z + h - .03):
        for (p0, p1) in (((-w / 2, -d / 2), (w / 2, -d / 2 + .012)), ((-w / 2, d / 2 - .012), (w / 2, d / 2)), ((-w / 2, -d / 2), (-w / 2 + .012, d / 2)), ((w / 2 - .012, -d / 2), (w / 2, d / 2))):
            b.box((x + p0[0], y + p0[1], zz), (x + p1[0], y + p1[1], zz + .03), 'crate_yellow')
    for sx in (-1, 1):
        for sy in (-1, 1): b.box((x + sx * w / 2 - (.014 if sx > 0 else 0), y + sy * d / 2 - (.014 if sy > 0 else 0), z), (x + sx * w / 2 + (.0 if sx > 0 else .014), y + sy * d / 2 + (0 if sy > 0 else .014), z + h), 'crate_yellow')
    if llena:
        for i in range(6):
            for j in range(4): botella(b, (x - w / 2 + .04 + i * .076, y - d / 2 + .04 + j * .076, z + .02))


def tienda(c):
    b = MB('tienda'); r = rng('tienda')
    # calle, banqueta y piso
    b.box((-30, -30, -.05), (30, 40, 0), 'asphalt')
    b.box((-9, -1.7, 0), (9, 0, .1), 'concrete_sidewalk')
    b.box((-2.6, 0, 0), (2.6, 3.6, .1), 'concrete_dirty')
    # muro de block pintado con la ventana-mostrador (de -1.3 a 1.3, de 1.0 a 2.3 m)
    t = .15
    for lo, hi in (((-2.6, 0, .1), (-1.3, t, 2.85)), ((1.3, 0, .1), (2.6, t, 2.85)), ((-1.3, 0, .1), (1.3, t, ZC - .05)), ((-1.3, 0, 2.3), (1.3, t, 2.85))):
        b.box(lo, hi, 'tnd_teal', .01)
    b.box((-2.6, t, .1), (-2.45, 3.6, 2.85), 'tnd_teal'); b.box((2.45, t, .1), (2.6, 3.6, 2.85), 'tnd_teal'); b.box((-2.6, 3.45, .1), (2.6, 3.6, 2.85), 'tnd_pink')
    b.box((-2.62, -.01, .1), (2.62, t + .01, .32), 'tnd_red')                    # zoclo
    # mostrador de madera que sale a la calle
    b.box((-1.38, -.42, ZC - .05), (1.38, .2, ZC), 'counter_top', .006)
    for x in (-1.2, 1.2): b.beam((x, -.36, ZC - .05), (x, -.02, ZC - .32), .05, .05, 'wood_plank')
    # reja verde con la ventanita para atender
    for x in np.arange(-1.25, 1.27, .1):
        if abs(x) < .3: b.box((x - .006, -.012, 1.32), (x + .006, .0, 2.3), 'tnd_green')
        else: b.box((x - .006, -.012, ZC), (x + .006, .0, 2.3), 'tnd_green')
    for z in (ZC + .01, 1.32, 1.7, 2.05, 2.28): b.box((-1.3, -.016, z), (1.3, .004, z + .02), 'tnd_green')
    for x in (-1.3, 1.3): b.box((x - .02, -.018, ZC), (x + .02, .01, 2.3), 'tnd_green')
    # letrero pintado y cartón con el 349
    b.quad((-1.32, -.03, 2.34), (1.32, -.03, 2.34), (1.32, -.03, 2.8), (-1.32, -.03, 2.8), 'sign_board', 'unit')
    b.quad((.48, -.03, 1.45), (1.08, -.03, 1.43), (1.09, -.03, 1.88), (.49, -.03, 1.9), 'sign_carton', 'unit')
    # adentro: repisas con productos, tiras de sobrecitos colgando y un tubo de luz
    for z in (1.05, 1.45, 1.85, 2.25):
        b.box((-2.3, 2.9, z), (2.3, 3.45, z + .025), 'wood_plank')
        x = -2.25
        while x < 2.2:
            w = r.uniform(.07, .16); hh = r.uniform(.12, .3); k = int(r.integers(0, 5))
            if k == 4: botella(b, (x + .035, 3.15, z + .025), 'cap_blue'); x += .075; continue
            b.box((x, 3.0 + r.uniform(0, .08), z + .025), (x + w, 3.3, z + .025 + hh), ['snack_a', 'snack_b', 'snack_c', 'snack_d'][k]); x += w + .01
    for x in np.arange(-1.15, 1.2, .16):
        if abs(x) < .32: continue
        for k in range(int(r.integers(5, 9))):
            z = 2.22 - k * .085; b.quad((x - .04, .12, z - .075), (x + .04, .12, z - .075), (x + .04, .12, z), (x - .04, .12, z), ['snack_a', 'snack_b', 'snack_c', 'snack_d'][(k + int(x * 10)) % 4])
        b.box((x - .002, .118, z - .02), (x + .002, .122, 2.28), 'metal_galv')
    b.cyl((-.6, 1.6, 2.7), (.6, 1.6, 2.7), .02, 'fx_tube', 12)
    # techo de lámina con volado sobre la banqueta y sus postes
    corrugada(b, -3.0, -1.0, 3.8, 3.35, -1.45, 2.98, 'metal_galv_dirty'); corrugada(b, -1.0, 1.0, 3.8, 3.35, -1.45, 2.98, 'metal_rust')
    corrugada(b, 1.0, 3.0, 3.8, 3.35, -1.45, 2.98, 'metal_galv_dirty')
    for x in (-2.8, 2.8): b.box((x - .05, -1.35, .1), (x + .05, -1.25, 2.99), 'wood_plank')
    b.box((-3.0, -1.4, 2.9), (3.0, -1.3, 2.99), 'wood_plank')
    b.box((-2.6, -.05, 2.85), (2.6, .15, 3.25), 'tnd_teal')
    # cajas de refresco apiladas a la izquierda
    for k, (x, y) in enumerate(((-2.15, -.55), (-1.62, -.55), (-1.9, -1.0))):
        n = 3 if k < 2 else 2
        for j in range(n): caja(b, x, y, .1 + j * .3, j == n - 1)
    # dos bancos de plástico rojos frente al mostrador y un charco en la calle
    for x, y, yaw in ((.55, -.95, 12), (-.55, -1.05, -20)):
        m = T(x, y, .1) @ R(yaw)
        for sx in (-1, 1):
            for sy in (-1, 1): b.cyl(_x([[sx * .14, sy * .14, 0]], m)[0], _x([[sx * .11, sy * .11, .42]], m)[0], .018, 'tnd_red', 10)
        b.cyl(_x([[0, 0, .42]], m)[0], _x([[0, 0, .45]], m)[0], .17, 'tnd_red', 28)
    b.quad((-1.6, -4.2, .003), (1.4, -4.6, .003), (1.8, -3.0, .003), (-1.2, -2.7, .003), 'kit_puddle')
    # vecinos: casa rosa de dos pisos a la izquierda y casa verde a la derecha
    b.box((-9, .2, .1), (-2.65, 6, 5.6), 'tnd_pink', .02); b.box((2.65, .3, .1), (9, 6, 3.0), 'tnd_lime', .02)
    for x0 in (-8.2, -6.2, -4.2):
        for z0 in (1.1, 3.8):
            b.box((x0, .12, z0), (x0 + 1.2, .22, z0 + 1.2), 'glass_window'); b.box((x0 - .06, .08, z0 - .06), (x0 + 1.26, .14, z0 + 1.26), 'tnd_blue')
    b.box((-8.8, -.7, 3.2), (-3.0, .2, 3.3), 'concrete_dirty')
    for x in np.arange(-8.7, -3.0, .12): b.box((x, -.68, 3.3), (x + .02, -.62, 4.2), 'metal_dark')
    b.box((-8.8, -.7, 4.18), (-3.0, -.6, 4.24), 'metal_dark')
    for x0 in (3.4, 6.2): b.box((x0, .2, 1.0), (x0 + 1.5, .32, 2.2), 'glass_window'); b.box((x0 - .06, .16, .94), (x0 + 1.56, .24, 2.26), 'tnd_yellow')
    corrugada(b, 2.65, 9.0, 6.2, 3.3, -.4, 2.95, 'metal_rust')
    # edificio alto al fondo con tinaco
    b.box((-4, 9, 0), (5, 15, 9.5), 'stucco_cream', .03)
    for x0 in np.arange(-3.4, 4.6, 1.6):
        for z0 in (1.2, 4.0, 6.8): b.box((x0, 8.9, z0), (x0 + .9, 9.0, z0 + 1.3), 'glass_window')
    b.cyl((2.8, 12, 9.5), (2.8, 12, 11.1), .7, 'tnd_blue', 24)
    # poste de luz con cables enredados y transformador
    px, py = 2.25, -1.95
    b.cyl((px, py, 0), (px, py, 8.5), .16, 'concrete_clean', 16, r2=.11)
    b.box((px - 1.0, py - .06, 7.6), (px + 1.0, py + .06, 7.72), 'wood_plank')
    b.cyl((px + .35, py + .25, 6.2), (px + .35, py + .25, 7.1), .26, 'metal_galv', 18)
    for k in range(9):
        z = 7.7 - k * .18 + r.uniform(-.05, .05); y2 = r.uniform(-2.5, 1.5); dz = r.uniform(.5, 1.4)
        pts = [(px + (-1 + .25 * (k % 9)) * .9, py, z)] + [(px - s * 16, py + (y2 - py) * s, z - dz * 4 * s * (1 - s)) for s in np.linspace(.08, 1, 9)]
        b.tube(pts, .009, 'rubber_black', 5)
        if k % 2: b.tube([(px, py, z - .2)] + [(px + s * 3.0, py - s * .4, z - .2 - .5 * 4 * s * (1 - s)) for s in np.linspace(.1, 1, 6)] + [(px + 3.0, py - .4, 3.0)], .009, 'rubber_black', 5)
    b.tube([(px - 2, py, 7.3), (-2.3, -.2, 2.95)], .009, 'rubber_black', 5)
    b.obj('tienda', c)
    TR.plant('arboles', [(-6.5, 7.5, 0, 1, 1.1, 20), (8.5, 6.8, 0, 2, 1.25, 80), (11, 3, 0, 0, 1.0, 140)], c)


def build():
    c = collection('fiebre')
    tienda(c)
    montón(c, 0.0, -.20)
