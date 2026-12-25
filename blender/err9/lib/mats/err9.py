"""Materiales del Errores #9 (Pepsi Number Fever, Filipinas 1992): tapitas de corona (pintura metálica, lámina y forro con
el 349 impreso), letrero pintado a mano, cartón escrito con plumón, pinturas saturadas de la tienda, cajas de refresco y vidrio."""
import os, bpy
from lib.materials import material
from lib.mats import base
TEX = os.path.join(os.path.dirname(__file__), '..', '..', 'textures', 'err9')
base.PAINTS.update({
    'tnd_teal':   ((.02, .30, .30), .70, .05, .55, .15),
    'tnd_pink':   ((.55, .10, .22), .70, .05, .55, .15),
    'tnd_lime':   ((.20, .42, .05), .70, .05, .55, .15),
    'tnd_blue':   ((.03, .10, .42), .55, .10, .45, .10),
    'tnd_red':    ((.50, .04, .03), .50, .15, .45, .10),
    'tnd_yellow': ((.75, .48, .02), .55, .02, .35, .05),
    'tnd_green':  ((.02, .25, .08), .55, .05, .40, .08),
})
for n in ('tnd_teal', 'tnd_pink', 'tnd_lime', 'tnd_blue', 'tnd_red', 'tnd_yellow', 'tnd_green'): material(n)(base.paints)


def _new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    return m, N, L, next(n for n in N if n.type == 'BSDF_PRINCIPLED')


def _img(N, L, b, file, rough=.6):
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(os.path.join(TEX, file)), check_existing=True)
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; L.new(uv.outputs[0], t.inputs['Vector'])
    L.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; return t


def _metal(name, col, rough, metal=1.0, coat=.0):
    m, N, L, b = _new(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat and 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = coat
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .04
    L.new(nz.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal']); return m


@material('cap_blue')
def cap_blue(): return _metal('cap_blue', (.02, .07, .40), .28, .55, .6)
@material('cap_red')
def cap_red(): return _metal('cap_red', (.55, .03, .04), .28, .55, .6)
@material('cap_white')
def cap_white(): return _metal('cap_white', (.75, .76, .78), .30, .35, .6)
@material('cap_tin')
def cap_tin(): return _metal('cap_tin', (.72, .70, .66), .22, 1.0)


@material('cap_liner')
def cap_liner():
    m, N, L, b = _new('cap_liner'); _img(N, L, b, 'forro349.png', .55); return m


@material('sign_board')
def sign_board():
    m, N, L, b = _new('sign_board'); _img(N, L, b, 'letrero.png', .7); return m


@material('sign_carton')
def sign_carton():
    m, N, L, b = _new('sign_carton'); _img(N, L, b, 'carton.png', .9); return m


@material('soda_glass')
def soda_glass():
    """Botella de vidrio con refresco de cola: vidrio transparente con volumen oscuro rojizo."""
    m, N, L, b = _new('soda_glass'); b.inputs['Base Color'].default_value = (.9, .9, .9, 1); b.inputs['Roughness'].default_value = .05
    b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = 1.5
    o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); v = N.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (.35, .10, .04, 1)
    v.inputs['Density'].default_value = 60; L.new(v.outputs[0], o.inputs['Volume']); return m


@material('crate_yellow')
def crate_yellow():
    m, N, L, b = _new('crate_yellow'); b.inputs['Base Color'].default_value = (.85, .55, .02, 1); b.inputs['Roughness'].default_value = .45; return m


@material('snack_a', 'snack_b', 'snack_c', 'snack_d')
def snack(name):
    c = {'snack_a': (.70, .05, .05), 'snack_b': (.03, .25, .60), 'snack_c': (.85, .60, .02), 'snack_d': (.05, .45, .12)}[name]
    m, N, L, b = _new(name); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .35
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = .5
    return m


@material('fx_tube')
def fx_tube():
    m, N, L, b = _new('fx_tube'); b.inputs['Emission Color'].default_value = (1, .97, .92, 1); b.inputs['Emission Strength'].default_value = 30; return m


@material('counter_top')
def counter_top():
    """Mostrador de madera barnizada y gastada: vetas con textura de ondas y ruido, barniz con brillo."""
    m, N, L, b = _new('counter_top'); tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'
    w.inputs['Scale'].default_value = 9; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 4
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 8, 1); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], w.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.16, .06, .025, 1); r.color_ramp.elements[1].color = (.42, .19, .07, 1)
    L.new(w.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .32
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = .4
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .08; L.new(w.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    return m
