"""Materiales del Errores #10 (el Vasa, Estocolmo 1628): casco de madera embreada con tablones, pintura roja y dorado de las
tallas, velas de lona, cabos, banderas suecas, agua del puerto con espuma, nubes y fachadas de la ciudad vieja."""
import os, bpy
from lib.materials import material
from lib.mats import base
TEX = os.path.join(os.path.dirname(__file__), '..', '..', 'textures', 'err10')
base.PAINTS.update({
    'vs_red':    ((.42, .03, .02), .45, .02, .35, .05),
    'vs_blue':   ((.02, .07, .30), .45, .02, .35, .05),
    'cty_ochre': ((.62, .36, .08), .80, .0, .45, .15),
    'cty_red':   ((.45, .10, .05), .80, .0, .45, .15),
    'cty_cream': ((.70, .62, .45), .80, .0, .45, .15),
    'cty_roof':  ((.22, .07, .04), .70, .05, .50, .10),
    'cty_green': ((.10, .26, .18), .55, .10, .45, .10),
})
for n in ('vs_red', 'vs_blue', 'cty_ochre', 'cty_red', 'cty_cream', 'cty_roof', 'cty_green'): material(n)(base.paints)


def _new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    return m, N, L, next(n for n in N if n.type == 'BSDF_PRINCIPLED')


@material('vs_hull')
def hull():
    """Madera embreada: tablones horizontales (bandas en z) con vetas y variación de tono."""
    m, N, L, b = _new('vs_hull'); tc = N.new('ShaderNodeTexCoord')
    w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Z'; w.inputs['Scale'].default_value = .028
    w.inputs['Distortion'].default_value = .4; w.inputs['Detail'].default_value = 2; L.new(tc.outputs['Object'], w.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .6; nz.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'; L.new(w.outputs['Fac'], mx.inputs[0]); L.new(nz.outputs['Fac'], mx.inputs[1])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.06, .03, .014, 1); r.color_ramp.elements[1].color = (.30, .15, .065, 1)
    L.new(mx.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .72
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .25; bm.inputs['Distance'].default_value = .03
    L.new(w.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal']); return m


@material('vs_gold')
def gold():
    m, N, L, b = _new('vs_gold'); b.inputs['Base Color'].default_value = (.85, .58, .16, 1); b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = .3; return m


@material('vs_sail')
def sail():
    m, N, L, b = _new('vs_sail'); b.inputs['Base Color'].default_value = (.78, .72, .60, 1); b.inputs['Roughness'].default_value = .9
    if 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = .2
    if 'Transmission Weight' in b.inputs: b.inputs['Transmission Weight'].default_value = .08
    tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); w.bands_direction = 'X'; w.inputs['Scale'].default_value = .9
    L.new(tc.outputs['UV'], w.inputs['Vector']); bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .15
    L.new(w.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal']); return m


@material('vs_rope')
def rope():
    m, N, L, b = _new('vs_rope'); b.inputs['Base Color'].default_value = (.06, .04, .025, 1); b.inputs['Roughness'].default_value = .8; return m


def _img(name, file):
    m, N, L, b = _new(name); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(os.path.join(TEX, file)), check_existing=True)
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; L.new(uv.outputs[0], t.inputs['Vector']); L.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .8
    if 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = .2
    return m


@material('vs_flag')
def flag(): return _img('vs_flag', 'bandera.png')


@material('vs_pennant')
def pennant(): return _img('vs_pennant', 'gallardete.png')


@material('sea')
def sea():
    """Agua del puerto: verde azulado oscuro, reflejante, con olas finas y medianas en el relieve."""
    m, N, L, b = _new('sea'); b.inputs['Base Color'].default_value = (.015, .06, .07, 1); b.inputs['Roughness'].default_value = .06
    tc = N.new('ShaderNodeTexCoord'); n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .35; n1.inputs['Detail'].default_value = 8
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 2.2, 1); L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], n1.inputs['Vector'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .35; bm.inputs['Distance'].default_value = .2
    L.new(n1.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal']); return m


@material('foam')
def foam():
    m, N, L, b = _new('foam'); b.inputs['Base Color'].default_value = (.85, .88, .88, 1); b.inputs['Roughness'].default_value = .7
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.4; nz.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], nz.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .45; r.color_ramp.elements[1].position = .62
    L.new(nz.outputs['Fac'], r.inputs[0])
    o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(r.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(b.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs['Surface'])
    m.blend_method = 'HASHED' if hasattr(m, 'blend_method') else None; return m


@material('cloud')
def cloud():
    m, N, L, b = _new('cloud'); b.inputs['Base Color'].default_value = (.92, .92, .93, 1); b.inputs['Roughness'].default_value = 1.0
    if 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = .3
    return m
