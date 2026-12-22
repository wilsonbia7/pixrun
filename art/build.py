"""python art/build.py [module …] → art/out/<module>.bin (one blob per file of models; mk_p101.py packs them into the game)"""
import sys, os, time, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, pack
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(HERE + '/out', exist_ok=True)
for name in sys.argv[1:]:
    t0 = time.time(); mod = importlib.import_module(name); only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None; out = {}; tr = 0
    for key, f in mod.MODELS.items():
        if only and key not in only: continue
        try: out[key] = f().bake()
        except Exception as e: import traceback; print('FAIL', name, key, e); traceback.print_exc(); continue
        n = {k: len(v['I']) // 3 for k, v in out[key].items()}; tr += sum(n.values()); print(f'  {key:18s} {n}', flush=True)
    blob, head = pack.write(out); open(f'{HERE}/out/{name}.bin', 'wb').write(blob)
    print(f'{name}: {len(out)} models, {tr} tris, {len(blob)/1024:.0f} KB, {time.time()-t0:.1f} s', flush=True)
