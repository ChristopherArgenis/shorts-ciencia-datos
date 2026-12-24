import sys, runpy, traceback
args = sys.argv[1:]
rest = []
if '--' in args:
    i = args.index('--'); rest = args[i+1:]; args = args[:i]
blend = None; scripts = []; exprs = []; code = 1; render_anim = False; frames = []
k = 0
while k < len(args):
    a = args[k]
    if a in ('-b', '--background', '--factory-startup', '-noaudio'): pass
    elif a == '--python-exit-code': code = int(args[k+1]); k += 1
    elif a in ('--python', '-P'): scripts.append(args[k+1]); k += 1
    elif a == '--python-expr': exprs.append(args[k+1]); k += 1
    elif a in ('-t', '--threads'): k += 1
    elif a == '--version': print('Blender 5.3.1'); sys.exit(0)
    elif a.endswith('.blend'): blend = a
    else: print('[shim] ignoro', a)
    k += 1
import bpy
if blend: bpy.ops.wm.open_mainfile(filepath=blend)
else: bpy.ops.wm.read_factory_settings(use_empty=False)
try:
    for s in scripts:
        sys.argv = ['blender', '--', *rest]
        runpy.run_path(s, run_name='__main__')
    for e in exprs: exec(e, {'bpy': bpy})
except SystemExit as e:
    raise
except Exception:
    traceback.print_exc(); sys.exit(code)
