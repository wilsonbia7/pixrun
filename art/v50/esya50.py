"""V50 · the gear, chests, trails as soft paintings: python esya50.py [esya|sandik|iz|bak name… out] → w/esya50.json, w/sandik50.json
From the same light the pixel pictures came from (../v45/kit45.py shot → npz: light, stuff, part, depth, cover), at full size, each stuff's own ramp run through softly. ASSET SLOT (gear 50)"""
import os, sys, io, json, base64, numpy as np; from PIL import Image; from scipy import ndimage as nd; from concurrent.futures import ProcessPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../v45', H + '/../v42', H + '/..']; from kit45 import R, RP, N_, TH; F = np.float32; W = H + '/w/'
def knots(t, n): t = np.array(t); return np.concatenate([[0], (t[1:] + t[:-1]) / 2, [t[-1] + .16]]) if n == 7 else None
def soft(f, w, gain=1.0, ink=.62):   # → picture w wide
    D = np.load(f); L, M, P, Z, A = (D[k].astype(F) for k in 'LMPZA'); h0, w0 = L.shape; M = np.round(M).astype(int); L = L / np.maximum(A, .35); m = A > .02
    if (M == 0).any() and m.any(): i = nd.distance_transform_edt(M == 0, return_distances=False, return_indices=True); M = M[tuple(i)]; P = P[tuple(i)]; Z = np.where(m, Z, 1e3)
    L = L * gain; C = np.zeros((h0, w0, 3), F); E = np.zeros((h0, w0), bool)
    for i, k in enumerate(N_):
        q = M == i + 1
        if not q.any(): continue
        rp = RP[k].astype(F)
        if k[:2] == 'e_': d = nd.distance_transform_edt(q); d = d[q]; v = np.clip(d / (w0 / 40), 0, 1) * (len(rp) - 1); E |= q; C[q] = np.stack([np.interp(v, range(len(rp)), rp[:, c]) for c in range(3)], -1); continue
        kn = knots(TH[1 if R[k][1] >= .3 else 0], len(rp)); C[q] = np.stack([np.interp(L[q], kn, rp[:, c]) for c in range(3)], -1)
    z = np.where(m, Z, np.nan); zf = np.where(m, Z, 1e3); r = max(1, w0 // 190)   # what lies behind another part goes into its shadow
    for k, a in ((r * 2 + 1, .34), (r * 7 | 1, .24)): near = nd.minimum_filter(zf, k); near = nd.gaussian_filter(np.where(near < 900, near, 0), k / 2) / np.maximum(nd.gaussian_filter((near < 900).astype(F), k / 2), 1e-3); s = np.clip((np.where(m, Z, near) - near - .012) / .16, 0, 1) * ~E; C *= (1 - a * s)[..., None]
    g = C.mean(-1, keepdims=True); C = g + (C - g) * 1.06; X = np.dstack([C * A[..., None], A * 255]); h = round(h0 * w / w0); I = np.stack([np.asarray(Image.fromarray(X[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1); a = np.clip(I[..., 3] / 255, 0, 1); C = I[..., :3] / np.maximum(a, .02)[..., None]
    C = C + .45 * (C - np.stack([nd.gaussian_filter(C[..., c], 1.0) for c in range(3)], -1)) * (a > .9)[..., None]
    o = np.clip(nd.gaussian_filter(nd.grey_dilation(a, size=(3, 3) if w < 260 else (5, 5)), .8 if w < 260 else 1.1) * 1.25, 0, 1) * ink; t = a + o * (1 - a); C = (C * a[..., None] + np.array((16, 9, 26)) * (o * (1 - a))[..., None]) / np.maximum(t, .01)[..., None]
    return Image.fromarray(np.dstack([np.clip(C, 0, 255), t * 255]).round().astype('uint8'), 'RGBA')
def b64(im, q=80): f = io.BytesIO(); im.save(f, 'WEBP', quality=q, alpha_quality=80, method=6); return base64.b64encode(f.getvalue()).decode()
def src(n): return next(f for f in (f'{H}/../v45/w/{n}.npz', f'{H}/../v48/e/{n}.npz') if os.path.exists(f))
GN = lambda n: 1.0 if n[:5] == 'kilic' else .70
def one(n): f = src(n); return n, soft(f, 160, GN(n)), soft(f, 384, GN(n))
CH = 'keskin agir okcu zirh tilsim altin tengri kozmetik'.split()
def chest(a): k, op = a; return a, soft(f'{H}/../v45/w/s_{k}{op}.npz', 900, .60)
if __name__ == '__main__':
    A = sys.argv[1:]
    if A and A[0] == 'bak':
        ns, out = A[1:-1], A[-1]; c = min(6, len(ns)); B = Image.new('RGB', (390 * c, 390 * -(-len(ns) // c)), (24, 26, 34))
        for i, n in enumerate(ns): m = soft(src(n), 384, GN(n)) if n[:2] != 's_' else soft(src(n), 384, .60); B.paste(m, (i % c * 390 + 3, i // c * 390 + 3), m)
        B.save(out); sys.exit()
    E45 = json.load(open(H + '/../v45/w/esya45.json'))['n']; E48 = json.load(open(H + '/../v48/e/esya48.json'))['n']; NM = E45 + E48; CO = 12
    with ProcessPoolExecutor(3) as ex:
        if not A or 'esya' in A:
            P = {n: (a, b) for n, a, b in ex.map(one, NM)}; S = Image.new('RGBA', (160 * CO, 160 * -(-len(NM) // CO)))
            for i, n in enumerate(NM): S.paste(P[n][0], (i % CO * 160, i // CO * 160))
            J = dict(n=NM, co=CO, s=160, sheet=b64(S, 82), big={n: b64(P[n][1], 78) for n in NM}); json.dump(J, open(W + 'esya50.json', 'w')); print(len(NM), 'things', len(J['sheet']) // 1024, sum(map(len, J['big'].values())) // 1024, 'KB')
        if not A or 'sandik' in A:
            J = {}
            for (k, op), im in ex.map(chest, [(k, op) for k in CH for op in (0, 1)]):
                J[f's_{k}{op}'] = b64(im, 80)
                if not op: J['h_' + k] = b64(im.resize((300, round(im.height / 3)), 1), 84)
            json.dump(J, open(W + 'sandik50.json', 'w')); print('chests', im.size, sum(map(len, J.values())) // 1024, 'KB')
