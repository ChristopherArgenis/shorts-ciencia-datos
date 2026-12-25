"""Materiales del Errores #8 (Ariane 5, Kourou 1996): pinturas del cohete, pasto tropical, selva lejana, mar, fuego,
bola de fuego de la explosión, humo y estela."""
import bpy
from lib.materials import material
from lib.mats import base
base.PAINTS.update({
    'ar_white': ((.70, .70, .68), .38, .02, .25, .04),
    'ar_grey':  ((.36, .37, .38), .42, .04, .30, .06),
    'ar_dark':  ((.045, .046, .05), .40, .10, .35, .05),
    'pad_steel': ((.10, .11, .12), .45, .30, .55, .10),
    'pad_blue': ((.035, .11, .36), .40, .20, .40, .10),
    'pad_red':  ((.45, .05, .03), .40, .20, .40, .10),
})
for n in ('ar_white', 'ar_grey', 'ar_dark', 'pad_steel', 'pad_blue', 'pad_red'): material(n)(base.paints)


def _new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    return m, N, L


def _emit(name, color, strength):
    m, N, L = _new(name)
    for n in list(N): N.remove(n)
    o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    L.new(e.outputs[0], o.inputs['Surface']); return m


@material('fx_fire')
def fire(): return _emit('fx_fire', (1.0, .52, .16), 40)


@material('fx_fire_core')
def fire_core(): return _emit('fx_fire_core', (1.0, .88, .65), 120)


@material('fx_fireball')
def fireball():
    """Bola de fuego: emisión naranja a amarilla con ruido grande (lenguas de fuego) y zonas de hollín oscuro."""
    m, N, L = _new('fx_fireball')
    for n in list(N): N.remove(n)
    o = N.new('ShaderNodeOutputMaterial'); tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = .025; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = .62
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements
    E[0].position = .38; E[0].color = (.05, .025, .015, 1); E[1].position = .66; E[1].color = (1.0, .78, .38, 1)
    e2 = E.new(.52); e2.color = (.95, .32, .06, 1)
    L.new(nz.outputs['Fac'], r.inputs[0])
    em = N.new('ShaderNodeEmission'); L.new(r.outputs[0], em.inputs['Color'])
    st = N.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 55; L.new(nz.outputs['Fac'], st.inputs[0])
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3.0; L.new(st.outputs[0], pw.inputs[0])
    sc = N.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = .0009; L.new(pw.outputs[0], sc.inputs[0])
    L.new(sc.outputs[0], em.inputs['Strength'])
    df = N.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (.06, .045, .04, 1)
    mx = N.new('ShaderNodeAddShader'); L.new(df.outputs[0], mx.inputs[0]); L.new(em.outputs[0], mx.inputs[1])
    L.new(mx.outputs[0], o.inputs['Surface']); return m


@material('fx_smoke')
def smoke():
    """Humo de la nube: gris cálido, mate, con variación grande y un poco de translucidez."""
    m, N, L = _new('fx_smoke'); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .05; nz.inputs['Detail'].default_value = 6
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.20, .18, .17, 1); r.color_ramp.elements[1].color = (.62, .58, .54, 1)
    L.new(nz.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 1.0
    if 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = .15
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .6; L.new(nz.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    return m


@material('fx_trail')
def trail():
    """Estela de humo blanco que se desvanece con el atributo 'fade' (0 cerca de la fuente, 1 lejos)."""
    m, N, L = _new('fx_trail')
    for n in list(N): N.remove(n)
    o = N.new('ShaderNodeOutputMaterial'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'fade'
    sm = N.new('ShaderNodeBsdfDiffuse'); sm.inputs['Color'].default_value = (.82, .80, .77, 1)
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0; L.new(a.outputs['Fac'], inv.inputs[1])
    op = N.new('ShaderNodeMath'); op.operation = 'MULTIPLY'; op.inputs[1].default_value = .8; L.new(inv.outputs[0], op.inputs[0])
    L.new(op.outputs[0], mx.inputs['Fac']); L.new(tr.outputs[0], mx.inputs[1]); L.new(sm.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], o.inputs['Surface']); return m


@material('grass_trop')
def grass():
    """Pasto tropical cortado: verde intenso con manchas secas y relieve fino."""
    m, N, L = _new('grass_trop'); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .04; n1.inputs['Detail'].default_value = 6
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 4.0; n2.inputs['Detail'].default_value = 8
    for n in (n1, n2): L.new(tc.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.035, .085, .018, 1); r.color_ramp.elements[1].color = (.16, .22, .05, 1)
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .5
    L.new(n1.outputs['Fac'], mx.inputs[0]); L.new(n2.outputs['Fac'], mx.inputs[2]); L.new(mx.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .3; L.new(n2.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .9; return m


@material('jungle')
def jungle():
    """Dosel de selva visto de lejos: verdes profundos con copas claras (ruido de celdas) y relieve fuerte."""
    m, N, L = _new('jungle'); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord')
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = .12; L.new(tc.outputs['Object'], v.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .02; nz.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.012, .04, .012, 1); r.color_ramp.elements[1].color = (.10, .19, .04, 1)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs['Factor'].default_value = .5
    L.new(v.outputs['Distance'], mx.inputs['A']); L.new(nz.outputs['Fac'], mx.inputs['B']); L.new(mx.outputs['Result'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1.0; bm.inputs['Distance'].default_value = 3.0; L.new(v.outputs['Distance'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .85; return m


@material('sea')
def sea():
    m, N, L = _new('sea'); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (.02, .09, .12, 1); b.inputs['Roughness'].default_value = .12
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .05; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .15; L.new(nz.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    return m


@material('cloud')
def cloud():
    m, N, L = _new('cloud'); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (.92, .92, .93, 1); b.inputs['Roughness'].default_value = 1.0
    if 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = .3
    return m
