"""blender -b --factory-startup -P scripts/creatures/sculpt_all.py -- <work> <id…>: sculpts roster files into <work>/<id>.npz"""
import importlib.util, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import zlib
import bpy
from kit.sculpt import Creature
import sets
args = sys.argv[sys.argv.index("--") + 1:]; work = args.pop(0)
for id in args:
    t = time.time()
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    if id.startswith("set-"): _, planet, step = id.split("-"); c = Creature(id, zlib.crc32(id.encode())); sets.build(c, planet, int(step)); c.finish(f"{work}/{id}.npz"); continue
    spec = importlib.util.spec_from_file_location("creature", f"{os.path.dirname(os.path.abspath(__file__))}/roster/{id}.py"); made = importlib.util.module_from_spec(spec); spec.loader.exec_module(made); c = Creature(id, zlib.crc32(id.encode())); made.build(c); c.finish(f"{work}/{id}.npz"); print(f"  {time.time() - t:.1f} s", flush=True)
