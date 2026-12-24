"""blender -b --factory-startup -P scripts/creatures/sculpt_all.py -- <work> [--way fuse|cage] <id…>: sculpts roster files into <work>/<id>.npz"""
import importlib.util, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import zlib
import bpy
from kit.sculpt import Creature
args = sys.argv[sys.argv.index("--") + 1:]; work = args.pop(0); way = "fuse"
if args[0] == "--way": way = args[1]; args = args[2:]
for id in args:
    t = time.time()
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    spec = importlib.util.spec_from_file_location("creature", f"{os.path.dirname(os.path.abspath(__file__))}/roster/{id}.py"); made = importlib.util.module_from_spec(spec); spec.loader.exec_module(made); c = Creature(id, zlib.crc32(id.encode()), getattr(made, "BUDGET", 7000), way); made.build(c); c.finish(f"{work}/{id}.npz"); print(f"  {time.time() - t:.1f} s", flush=True)
