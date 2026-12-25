"""V41: every hero's picture repainted by hand rules: 24 colours, big clusters, no stray dots; the skirt in three plain tones with a hem, the cape with
one big gold tamga (each hero his own), because the run only ever shows his back.   python flat41.py → scripts/v41heroart.js (HT3 pictures)   ASSET SLOT (cape signs): SIGN"""
import re, base64, io, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(R + '/scripts/v38rigart.js').read(); M = re.findall(r'["\']?(\w+)["\']?: ?["\'](UklG[A-Za-z0-9+/=]{2000,})["\']', src)
N = 24
# strokes on a 12 x 10 board: polylines and circles (cx, cy, r)
SIGN = dict(kipcak=[[(6, 1), (6, 9)], [(3, 1), (3, 4), (9, 4), (9, 1)]], hun=[[(2, 2), (6, 6), (10, 2)], [(6, 6), (6, 9)]], alpkiz=[(6, 3.4, 2.2), [(6, 5.6), (6, 9)], [(4, 7.6), (8, 7.6)]], kam=[(6, 5, 3), [(6, 2), (6, 8)], [(3, 5), (9, 5)]],
  kaan=[(6, 3, 1.9), [(2, 9), (6, 5), (10, 9)]], bedevi=[[(2, 7), (4, 3), (6, 7), (8, 3), (10, 7)]], ingiliz=[[(6, 1), (6, 9)], [(2.4, 4), (9.6, 4)]], viking=[[(6, 1), (6, 9)], [(2.5, 1), (6, 5), (9.5, 1)]], hashashi=[[(3, 1), (9, 9)], [(9, 1), (3, 9)]], korsan=[[(3, 9), (9, 2)], [(3, 2), (9, 9)], (6, 3, 1.6)],
  cin=[[(2, 2), (10, 2)], [(2, 8), (10, 8)], [(6, 2), (6, 8)]], agojie=[[(6, 1), (10, 5), (6, 9), (2, 5), (6, 1)]], firavun=[(6, 2.8, 1.8), [(6, 4.6), (6, 9)], [(3, 6), (9, 6)]], alman=[[(6, 1), (6, 9)], [(3, 5), (9, 5)]], mim=[[(6, 8.6), (2.6, 4.6), (4.2, 2.2), (6, 4), (7.8, 2.2), (9.4, 4.6), (6, 8.6)]], can=[[(4, 2), (2, 5), (4, 8)], [(8, 2), (10, 5), (8, 8)]])
def lab(c): c = np.asarray(c, float) / 255; l = c @ [.3, .59, .11]; return np.stack([l * 1.0, (c[..., 0] - l) * 1.5, (c[..., 2] - l) * 1.3], -1)
def pal_of(px, n, seed=3):   # k-means in a brightness / chroma space; bright saturated colours count for more, or the gold would drown in brown
    q = np.random.RandomState(seed); px = px[q.permutation(len(px))[:9000]]; L = lab(px); s = L[:, 1:]; w = 1 + 5 * np.hypot(s[:, 0], s[:, 1]); C = L[[int(np.argmax(w))]]
    while len(C) < n: d = np.min(((L[:, None] - C[None]) ** 2).sum(-1), 1) * w; C = np.vstack([C, L[int(np.argmax(d * q.uniform(.6, 1, len(d))))]])
    for _ in range(14): a = np.argmin(((L[:, None] - C[None]) ** 2).sum(-1), 1); C = np.stack([np.average(L[a == i], 0, w[a == i]) if (a == i).any() else C[i] for i in range(n)])
    a = np.argmin(((L[:, None] - C[None]) ** 2).sum(-1), 1); return C, np.stack([np.median(px[a == i], 0) if (a == i).any() else [0, 0, 0] for i in range(n)])
def mode(I, mask, r, n):   # the commonest colour round a point, counted only over painted points
    b = np.full(I.shape, -1.0); o = I.copy()
    for k in range(n): c = nd.uniform_filter(((I == k) & mask).astype(float), 2 * r + 1, mode='nearest') + (I == k) * 1e-3; t = c > b; b[t] = c[t]; o[t] = k
    return np.where(mask, o, I)
def clean(I, mask, n, least=10):   # what is smaller than a cluster goes to its neighbours
    for k in range(n):
        l, m = nd.label((I == k) & mask); s = np.bincount(l.ravel()); bad = (s[l] < least) & (l > 0)
        if bad.any(): J = I.copy(); J[bad] = -1; idx = nd.distance_transform_edt((J == -1) | ~mask, return_indices=True)[1]; I = np.where(bad, I[idx[0], idx[1]], I)
    return I
def hero(k, im):
    A = np.asarray(im).astype(int); H, W = A.shape[:2]; mask = A.sum(-1) > 14; body = mask.copy(); body[384:] = False
    B = nd.median_filter(A, (3, 3, 1)); C, P = pal_of(B[body], N); I = np.argmin(((lab(B)[:, :, None] - C[None, None]) ** 2).sum(-1), -1)
    big = body & (nd.uniform_filter(body.astype(float), 21) > 0.55); J = mode(I, body, 1, N); J2 = mode(mode(I, body, 2, N), body, 2, N); J = np.where(big, J2, J); J = clean(clean(J, body, N, 7), body, N, 7)
    P = np.clip((P - 118) * 1.12 + 124, 0, 255); O = P[J]; O[~body] = A[~body]   # a little more light and contrast: he is small on the screen
    # the skirt: three tones of its cloth, its lapel and its hem
    R_ = A[384:480, 0:256]; c2, p2 = pal_of(R_.reshape(-1, 3), 5, 5); q = nd.median_filter(R_, (7, 7, 1)); i2 = np.argmin(((lab(q)[:, :, None] - c2[None, None]) ** 2).sum(-1), -1); o2 = np.ones(i2.shape, bool); i2 = clean(mode(mode(i2, o2, 3, 5), o2, 3, 5), o2, 5, 60)
    p2 = np.clip((p2 - 118) * 1.1 + 126, 0, 255); O[384:480, 0:256] = p2[i2]
    base = np.median(R_[:70].reshape(-1, 3), 0); gold = np.array([232, 178, 72]); dk = np.array([96, 58, 34])
    for y in range(76, 96): O[384 + y, 0:256] = gold if y in (76, 77, 78, 93, 94, 95) else np.where(((np.arange(256) // 8) & 1)[:, None], gold * .92, base * .5)
    # the cape: one cloth, a darker fold either side, a broad gold hem, the tamga
    c = A[384:480, 256:384].reshape(-1, 3); s = c.max(1) - c.min(1); base = np.median(c[s >= np.percentile(s, 45)], 0); base = np.clip(base * 1.12, 0, 255)
    if s.mean() < 22: base = {'viking': np.array([176, 40, 38]), 'ingiliz': np.array([48, 112, 70])}.get(k, np.array([150, 44, 46]))
    X = Image.new('RGB', (128, 96), tuple(int(v) for v in base)); d = ImageDraw.Draw(X); f = lambda m: tuple(int(max(0, min(255, v * m))) for v in base)
    for x0, x1, m in ((0, 20, .72), (108, 128, .72), (30, 40, .86), (88, 98, .86)): d.rectangle([x0, 0, x1 - 1, 95], fill=f(m))
    d.rectangle([0, 0, 127, 9], fill=f(.6)); G, Gd = tuple(gold), (150, 92, 36); d.rectangle([0, 82, 127, 95], fill=Gd); d.rectangle([0, 84, 127, 91], fill=G)
    for x in range(0, 128, 16): d.rectangle([x + 4, 86, x + 9, 89], fill=Gd)
    u = 5.4; ox, oy = 64 - 6 * u * 1.15, 27
    for off, col in ((3, f(.42)), (0, G)):
        for t in SIGN[k]:
            if isinstance(t, tuple): x, y, r = t; d.ellipse([ox + (x - r) * u * 1.15 + off, oy + (y - r) * u * 1.0 + off, ox + (x + r) * u * 1.15 + off, oy + (y + r) * u * 1.0 + off], outline=col, width=7)
            else:
                pt = [(ox + x * u * 1.15 + off, oy + y * u * 1.0 + off) for x, y in t]; d.line(pt, fill=col, width=8, joint='curve'); [d.rectangle([x - 3.5, y - 3.5, x + 3.5, y + 3.5], fill=col) for x, y in pt]
    O[384:480, 256:384] = np.asarray(X); return Image.fromarray(O.astype(np.uint8))
if __name__ == '__main__':
    out = {}; ims = []
    for k, b in M:
        im = hero(k, Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')); ims.append(im); f = io.BytesIO(); im.save(f, 'WEBP', lossless=True, quality=100, method=6); out[k] = base64.b64encode(f.getvalue()).decode(); print(k, len(im.getcolors(1 << 20)), len(f.getvalue()) // 1024, 'KB', flush=True)
    open(R + '/scripts/v41heroart.js', 'w').write('Object.assign(HT3, ' + json.dumps(out, separators=(',', ':')) + ');\n')
    W = Image.new('RGB', (8 * 384, 960)); [W.paste(im, ((i % 8) * 384, i // 8 * 480)) for i, im in enumerate(ims)]; W.save(os.environ.get('SHEET', '/tmp/flat41.png'))
