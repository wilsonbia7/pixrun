"""V45 · the same new weapons as solid pieces for the hero's hand, in the run and in the fights: python el45.py → ../out/el45.bin
Every part keeps its own stuff; the ramp gives two tones. The grip sits where the old one sat (MAP), so the poses need no change. ASSET SLOT (weapon in hand)"""
import os, sys, numpy as np; os.environ['BL'] = '1'
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/..']
import bpy, kit, pack, parca45, silah45 as W, patron45 as B
from kit45 import It, R, RP
MAP = {   # family: old foot, old top (rank 1), how much bigger the new head may be, turn of the picture
    'kilic': (-.50, 2.9), 'hancer': (-.45, 1.5), 'cift': (-.48, 2.35), 'topuz': (-.51, 2.3), 'balta': (-.66, 2.62), 'balyoz': (-.76, 2.39), 'mizrak': (-2.06, 3.15), 'tirpan': (-1.56, 2.59),
    'kamci': (-.57, 1.78), 'asa': (-1.96, 2.79), 'yay': (-1.47, 1.47), 'arbalet': (-.92, 1.61), 'sapan': (-.58, 1.46), 'bumerang': (-1.02, .28)}
BOSS = {'pgtg': 'yay', 'pgyelbegen': 'balta', 'pgkumcin': 'bumerang', 'pggolge': 'hancer', 'pgkokboz': 'mizrak'}
FAT = 1.16   # the pieces are seen from far: a little thicker than life
def one(it, a, b): a(it)
W.two = one
def bounds(it): V = np.concatenate([q[0].V for q in it.P]); return V.min(0), V.max(0)
def build(f, fam, ref, faces=1500):
    it = It(); f(it); lo, hi = ref; a, b = MAP[fam]; k = (b - a) / (hi[1] - lo[1]); t = a - lo[1] * k; m = kit.Model('x', ground=False); n = sum(len(g.tris()) for g, _, _ in it.P); r = min(1, faces / n)
    for g, s, sm in it.P:
        g.V = g.V * [k * FAT * (-1 if fam == 'kamci' else 1), k, k * FAT] + [0, t, 0]
        if fam == 'kamci': g.flip()
        nf = len(g.tris())
        if r < 1 and nf > 40:
            try: g2 = kit.decimate(g, max(24, int(nf * min(1, r * (1.5 if nf < 160 else 1))))); g = g2 if len(g2.tris()) else g
            except Exception as e: print('dec', s, e)
        if not len(g.tris()): continue
        c = [tuple(int(v) for v in RP[s][i]) for i in range(len(RP[s]))]; q = lambda i: (c[i][0] << 16) | (c[i][1] << 8) | c[i][2]
        if s[:2] == 'e_': m.glow(g, q(1), q(2), lit=.5)
        else: mt = R[s][1] >= .3; m.add(g, q(4), q(2 if mt else 3), gr=.10, spec=.75 if mt else .06, wear=.55 if mt else .3, ang=sm)
    return m
if __name__ == '__main__':
    out, tr = {}, 0; only = sys.argv[1:]
    for fam in MAP:
        src = W; it = It(); getattr(src, fam + '1')(it); ref = bounds(it)
        J = [(f'it:{fam}:{r}', getattr(src, f'{fam}{r}')) for r in range(4)] + [('it:' + k, getattr(B, k)) for k, v in BOSS.items() if v == fam]
        for key, f in J:
            if only and key not in only: continue
            it = It(); f(it); lo, hi = bounds(it); rf = (np.array([0, max(lo[1], ref[0][1] - .5), 0]), ref[1]) if fam not in ('yay', 'bumerang') else (lo, hi)
            out[key] = build(f, fam, ref if fam not in ('yay', 'bumerang') else (lo, hi)).bake(); n = {k: len(v['I']) // 3 for k, v in out[key].items()}; tr += sum(n.values()); print(key, n, flush=True)
    b, h = pack.write(out); open(H + '/../out/el45.bin', 'wb').write(b); print(len(out), 'models', tr, 'tris', len(b) // 1024, 'KB')
