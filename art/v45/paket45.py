"""V45 · all painted things on sheets the page can cut: python paket45.py → w/esya45.json {n: names, 72|96|144: [columns, webp]}, w/sandik45.json {s_<k>0|1, h_<k>}
One picture pixel = one art pixel of the run (two screen pixels on a phone): 72 px = 48 units, 96 = 64, 144 = 96. ASSET SLOT (sheets)"""
import os, sys, io, json, base64, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
from kit45 import paint, W_
WP = 'kilic hancer cift yay arbalet mizrak topuz balta balyoz kamci tirpan sapan asa bumerang'.split(); AR = 'migfer zirh eldiven bot pelerin tilsim ybag ynazar ycin'.split()
PG = 'pgtg pgevren pgalbasti pgkarakus pgyelbegen pgatesdevi pgelci pgbuzcan pgkumcin pggolge pgkokboz'.split(); CH = 'keskin agir okcu zirh tilsim altin tengri kozmetik'.split()
NM = [f + str(r) for f in WP + AR for r in range(4)] + PG + ['mt0', 'mt1', 'mt2']; CO = 11
def b64(im): f = io.BytesIO(); im.save(f, 'WEBP', lossless=True, quality=100, method=6, exact=False); return base64.b64encode(f.getvalue()).decode()
def one(n):
    f = f'{W_}/{n}.npz'; L = np.load(f)['L'].shape[0]; g = 1.0 if n[:5] == 'kilic' else .70; o = {}
    for s in (72, 96, 144, 192):
        q = f
        if L % s:   # kilic 720 → 96: the arrays are thinned to a size that divides
            D = np.load(f); m = s * (L // s); i = (np.arange(m) + .5) * L // m; i = i.astype(int); q = f'/tmp/_{n}_{s}.npz'; np.savez(q, **{k: D[k][np.ix_(i, i)] for k in D.files})
        o[s] = paint(q, np.load(q)['L'].shape[0] // s, gain=g, mn=2 if s < 144 else 3)
        if q != f: os.remove(q)
    o[144].save(f'{W_}/{n}.png'); return n, o
def chest(a):
    k, op = a; f = f'{W_}/s_{k}{op}.npz'; return a, paint(f, 3, gain=.60), paint(f, 12, gain=.60, mn=2) if not op else None
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex:
        if 'sandik' not in sys.argv:
            P = dict(ex.map(one, NM)); J = {'n': NM}
            for s in (72, 96, 144):
                A = Image.new('RGBA', (s * CO, s * -(-len(NM) // CO)))
                for i, n in enumerate(NM): A.paste(P[n][s], (i % CO * s, i // CO * s))
                J[str(s)] = [CO, b64(A)]; print(s, A.size, len(J[str(s)][1]) // 1024, 'KB')
            J['192'] = {n: b64(P[n][192]) for n in NM}; print(192, sum(map(len, J['192'].values())) // 1024, 'KB'); json.dump(J, open(W_ + '/esya45.json', 'w'))
        if 'esya' not in sys.argv:
            J = {}
            for (k, op), big, sm in ex.map(chest, [(k, op) for k in CH for op in (0, 1)]):
                big.save(f'{W_}/s_{k}{op}.png'); J[f's_{k}{op}'] = b64(big)
                if sm: J['h_' + k] = b64(sm)
            json.dump(J, open(W_ + '/sandik45.json', 'w')); print('sandık', sum(map(len, J.values())) // 1024, 'KB', big.size, sm and sm.size)
