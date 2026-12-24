"""Materiales propios del Errores #6: pintura militar arena (con el sombreador de pinturas de la librería), tela de camuflaje,
y emisión para el escape del Scud y su estela."""
import bpy
from lib.materials import material
from lib.mats import base
base.PAINTS.update({
    'mil_tan':   ((.36, .27, .15), .55, .10, .55, .18),
    'mil_olive': ((.075, .085, .045), .58, .12, .50, .20),
    'mil_dark':  ((.035, .034, .030), .50, .10, .40, .10),
    'mil_white': ((.62, .60, .55), .45, .05, .40, .10),
})
for n in ('mil_tan', 'mil_olive', 'mil_dark', 'mil_white'): material(n)(base.paints)

def _emit(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    L.new(e.outputs[0], o.inputs['Surface']); return m

@material('fx_fire')
def fire(): return _emit('fx_fire', (1.0, .55, .18), 60)

@material('fx_fire_core')
def fire_core(): return _emit('fx_fire_core', (1.0, .9, .7), 200)

@material('fx_trail')
def trail():
    """Estela: humo claro y translúcido que se desvanece con el atributo 'fade' (0 cerca del misil, 1 lejos)."""
    m = bpy.data.materials.new('fx_trail'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    o = N.new('ShaderNodeOutputMaterial'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'fade'
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, .70, .42, 1)
    sm = N.new('ShaderNodeBsdfDiffuse'); sm.inputs['Color'].default_value = (.75, .70, .64, 1)
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); mx2 = N.new('ShaderNodeMixShader')
    ad = N.new('ShaderNodeAddShader')
    e1 = N.new('ShaderNodeMath'); e1.operation = 'POWER'; e1.inputs[1].default_value = 6.0
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    L.new(a.outputs['Fac'], inv.inputs[1]); L.new(inv.outputs[0], e1.inputs[0])
    st = N.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 25.0; L.new(e1.outputs[0], st.inputs[0]); L.new(st.outputs[0], em.inputs['Strength'])
    L.new(sm.outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1])
    op = N.new('ShaderNodeMath'); op.operation = 'MULTIPLY'; op.inputs[1].default_value = .55
    L.new(inv.outputs[0], op.inputs[0])
    L.new(op.outputs[0], mx.inputs['Fac']); L.new(tr.outputs[0], mx.inputs[1]); L.new(ad.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], o.inputs['Surface'])
    m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    return m

@material('fx_radar_face')
def radar_face():
    """Cara del radar de arreglo en fase: miles de elementos circulares (patrón de puntos) sobre fondo oscuro."""
    m = bpy.data.materials.new('fx_radar_face'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); uv = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (11, 11, 11)
    v = N.new('ShaderNodeTexVoronoi'); v.feature = 'F1'; v.voronoi_dimensions = '2D'; v.inputs['Randomness'].default_value = 0.0
    L.new(uv.outputs['UV'], mp.inputs[0]); L.new(mp.outputs[0], v.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .30; r.color_ramp.elements[0].color = (.20, .19, .16, 1); r.color_ramp.elements[1].position = .34; r.color_ramp.elements[1].color = (.05, .05, .045, 1)
    L.new(v.outputs['Distance'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .5; b.inputs['Metallic'].default_value = .3
    return m

@material('fx_clock_face')
def clock_face():
    m = bpy.data.materials.new('fx_clock_face'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.80, .76, .64, 1); b.inputs['Roughness'].default_value = .35
    b.inputs['Emission Color'].default_value = (1, .85, .6, 1); b.inputs['Emission Strength'].default_value = .6
    return m

@material('sand')
def sand():
    """Arena compactada del desierto: dos escalas de ruido para el tono, huellas suaves y relieve fino."""
    m = bpy.data.materials.new('sand'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .08; n1.inputs['Detail'].default_value = 6
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3.0; n2.inputs['Detail'].default_value = 8
    for n in (n1, n2): L.new(tc.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.30, .21, .12, 1); r.color_ramp.elements[1].color = (.55, .42, .27, 1)
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .6
    L.new(n1.outputs['Fac'], mx.inputs[0]); L.new(n2.outputs['Fac'], mx.inputs[2]); mx2 = N.new('ShaderNodeMath'); mx2.operation = 'SUBTRACT'; mx2.inputs[1].default_value = .3
    L.new(mx.outputs[0], mx2.inputs[0]); L.new(mx2.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .25; bm.inputs['Distance'].default_value = .02; L.new(n2.outputs['Fac'], bm.inputs['Height']); L.new(bm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .95
    return m
