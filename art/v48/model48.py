"""V48 · the second line in the hand and on the body: python model48.py → ../out/el48.bin (it:<id>), ../out/giy48.bin (gy:<id>). ASSET SLOT (weapon in hand, worn gear, second line)"""
import os, sys, numpy as np; os.environ['BL'] = '1'
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../v45', H + '/..']
import el45 as L, giy45 as Y, pack, silah45 as W, yeni48 as N; from el45 import It, bounds, MAP
W.two = lambda it, a, b, *r: a(it)
FC = dict(migfer=1400, zirh=2100, eldiven=800, bot=900, pelerin=900); PUT = dict(migfer=Y.HELM, zirh=Y.TORSO, eldiven=Y.GLOVE, bot=Y.BOOT, pelerin=Y.COLL); DROP = dict(pykumcin=lambda p: p[0].V[:, 1].mean() > .95 or p[1] == 'e_gold')
def one(n):
    f, F = getattr(N, n), N.fam(n)
    if F == 'tilsim': return None
    if F in MAP:
        it = It(); getattr(W, F + '1')(it); ref = bounds(it); it = It(); f(it); lh = bounds(it); m = L.build(f, F, lh if F in ('yay', 'bumerang') else ref, 1700); k = 'it:' + n
    else:
        g = (lambda it: (f(it), Y.drop(it, DROP[n]))) if n in DROP else f; m = Y.model(PUT[F](g), FC[F]); k = 'gy:' + n
    b = m.bake(); print(k, {a: len(v['I']) // 3 for a, v in b.items()}, flush=True); return k, b
if __name__ == '__main__':
    import pickle; a = sys.argv[1:]
    if a and a[0] == 'pk':
        J = {}; [J.update(pickle.load(open(f, 'rb'))) for f in a[1:]]
        for n, t in (('el48', 'it:'), ('giy48', 'gy:')): b, h = pack.write({k: J[k] for k in sorted(J) if k[:3] == t}); open(f'{H}/../out/{n}.bin', 'wb').write(b); print(n, len(b) // 1024, 'KB')
    else: pickle.dump(dict(filter(None, map(one, a[1:]))), open(a[0], 'wb'))
