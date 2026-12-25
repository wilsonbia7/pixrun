"""V41: the start page's heroes repainted by hand rules: few colours, patches instead of glitter, a face that is seen. All twelve wind frames of a hero share
one palette, and what does not move keeps the first frame's pixels. The alpha (255 - material, for the outfits) is left as it is.
python menuhero41.py [ids] → scripts/v41menuhero.js   ASSET SLOT (menu heroes)"""
import sys, os, re, io, json, base64
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from flat41 import clean, R
W, H = 256, 372
def hero(a):
    k, b = a; A = np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA')); al = A[..., 3]; on = al > 200; mat = np.where(on, 255 - al.astype(int), 0); C0 = A[..., :3].astype(float); F = lambda i: (slice(i // 4 * H, i // 4 * H + H), slice(i % 4 * W, i % 4 * W + W))
    er = np.ones_like(on); er[:] = nd.binary_erosion(on, iterations=1); line = on & ~er                       # the dark edge round him stays whole
    # where his face is: skin, high up, near the middle
    f0 = F(0); c = C0[f0]; m = mat[f0]; yy, xx = np.mgrid[0:H, 0:W]; hs = np.array([.3, .59, .11]); l = c @ hs; sat = c.max(-1) - c.min(-1)
    skin = on[f0] & (yy > 70) & (yy < 165) & (abs(xx - 115) < 42) & (c[..., 0] > 120) & (c[..., 0] > c[..., 1] + 14) & (c[..., 1] > c[..., 2] + 6) & (sat < 130) & (sat > 28); best = None
    for v in np.unique(m[skin]):
        s = skin & (m == v)
        if s.sum() > 24 and (best is None or s.sum() > best[1].sum()): best = (v, s)
    # each stuff in four or five plain tones of its own: the light on it is smoothed first, so a tone is a patch and not a glitter; a third of the fine drawing stays (scales, folds)
    LM = C0 @ hs; O = C0.copy(); T = np.zeros(on.shape, int); base_i = 1; ramps = []; g = lambda v, m, r: nd.gaussian_filter(np.where(m, v, 0.), r) / np.maximum(1e-3, nd.gaussian_filter(m.astype(float), r))
    CH = np.stack([(C0[..., 0] - LM), (C0[..., 2] - LM)], -1) / (LM[..., None] * .6 + 46); parts = []
    for v in np.unique(mat[er]):   # a patterned stuff falls apart into its colours first: cloth, hem, thread
        m = er & (mat == v); n = int(m.sum())
        if n < 180: continue
        h = CH[m]; cen = h[[int(np.argmin(h[:, 0])), int(np.argmax(h[:, 0])), int(np.argmin(h[:, 1]))]] if n > 5000 else h.mean(0)[None]
        for _ in range(14): j_ = ((h[:, None] - cen[None]) ** 2).sum(-1).argmin(1); cen = np.array([h[j_ == j].mean(0) if (j_ == j).any() else cen[j] for j in range(len(cen))])
        L_ = np.zeros(len(cen), int); used = []
        for j in range(len(cen)):
            q = [u for u in used if np.hypot(*(cen[u] - cen[j])) < .17]; L_[j] = q[0] if q and True else j; used += [] if q else [j]
        lab_ = np.full(on.shape, -1); lab_[m] = L_[j_]
        if len(used) > 1:   # a thread one pixel wide stays, dust goes
            lab_ = np.where(m, clean(np.where(m, lab_, 0), m, len(cen), 4), -1)
        for j in used: parts.append(m & (lab_ == j))
    for m in parts:
        n = int(m.sum())
        if n < 40: continue
        q = .66 * g(LM, m, 1.15)[m] + .34 * LM[m]; k_ = 5 if n > 900 * 12 else 4 if n > 200 * 12 else 3 if n > 300 else 2; e = np.percentile(q, np.linspace(6, 97, k_)); 
        for _ in range(12): i_ = abs(q[:, None] - e[None]).argmin(1); e = np.array([q[i_ == j].mean() if (i_ == j).any() else e[j] for j in range(k_)])
        i_ = abs(q[:, None] - e[None]).argmin(1); T[m] = base_i + i_; c = C0[m]; mc = c.mean(0); ml = mc @ hs
        for j in range(k_):
            w = i_ == j; col = c[w].mean(0) if w.any() else mc; l0 = col @ hs; hue = mc * (l0 / max(ml, 1)); col = .55 * col + .45 * hue; l1 = (l0 - ml) * 1.12 + ml + 7; col = l1 + (col - l0) * (1.18 if j else 1.05); ramps.append((base_i + j, np.clip(col, 6, 250)))
        base_i += k_
    done_ = T > 0; T = clean(T, done_, base_i, 5)
    for t, col in ramps: O[done_ & (T == t)] = col
    O[line] = C0[line] * .8
    if best is not None:   # the face keeps its fine drawing and gets the light
        ys, xs = np.where(best[1]); cy, cx = np.median(ys), np.median(xs); near = nd.binary_dilation(best[1] & (abs(yy - cy) < 16) & (abs(xx - cx) < 14), iterations=2)
        for i in range(12):
            s = F(i); o = O[s]; b_ = near & er[s]; o[b_] = C0[s][b_]; sk = b_ & (mat[s] == best[0]); o[sk] = np.clip(o[sk] * 1.20 + 10, 0, 255); O[s] = o
    # what the wind does not touch is one and the same picture in all twelve
    base, bc = O[f0].copy(), C0[f0]
    for i in range(1, 12): s = F(i); same = (abs(C0[s] - bc).max(-1) < 3) & (mat[s] == mat[f0]) & on[s]; same = nd.binary_erosion(same, iterations=2) | (same & nd.binary_opening(same, iterations=2)); o = O[s]; o[same] = base[same]; O[s] = o
    D = np.dstack([np.where(on[..., None], np.rint(O), 0), np.where(on, al, 0)]).astype('uint8'); im = Image.fromarray(D); f = io.BytesIO(); im.save(f, 'WEBP', lossless=True, quality=100, method=6, exact=False)
    n = len({tuple(v) for v in D[f0][er[f0]][:, :3]}); return k, base64.b64encode(f.getvalue()).decode(), D[f0], n, best and int(best[1].sum())
if __name__ == '__main__':
    src = open(R + '/scripts/v38heroart.js').read(); M = re.findall(r"\n\s*(\w+): '(UklG[^']+)'", src); M = [m for m in M if len(sys.argv) < 2 or m[0] in sys.argv[1:]]
    with Pool(4) as p: L = p.map(hero, M, 1)
    for (k, b, d, n, s), (_, b0) in zip(L, M): print(k, len(b0) // 1024, '→', len(b) // 1024, 'KB', n, 'colours, skin', s)
    if len(sys.argv) < 2: open(R + '/scripts/v41menuhero.js', 'w').write('const MH41 = ' + json.dumps({k: b for k, b, *_ in L}, separators=(',', ':')) + ';\n')
    S = Image.new('RGB', (8 * 256, (len(L) + 7) // 8 * 372), (214, 130, 104))
    for i, (_, _, d, _, _) in enumerate(L): d = d.copy(); d[..., 3] = np.where(d[..., 3] > 200, 255, 0); q = Image.fromarray(d); S.paste(q, (i % 8 * 256, i // 8 * 372), q)
    S.save(os.environ.get('SHEET', '/tmp/menuhero41.png'))
