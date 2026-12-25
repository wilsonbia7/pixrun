"""Cloth of the sixteen heroes, drawn by hand rules: skirt 512 x 192 (once round him, the middle of the back at both ends), cape 256 x 192.
python kumas.py → w/kumas.png (all of them in a row).   ASSET SLOT (cloth 42): KU colours, patterns, hems; SIGN (in ../v38/flat41.py) the sign of each hero"""
import re, os, math, numpy as np; from PIL import Image, ImageDraw
H_ = os.path.dirname(os.path.abspath(__file__)); X6 = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255) if isinstance(c, int) else tuple(int(v) for v in c)
def ramp(c, up=.50, dn=.72):   # five tones of one cloth: the darks lean to violet, the lights to cream
    c = np.array(X6(c), float); d, h = np.array((38, 14, 52.)), np.array((255, 240, 200.)); m = lambda a, b, t: a * (1 - t) + b * t; l = min(1, max(0, (c.min() - 120) / 90)); v1, v2 = m(np.array((74, 48, 104.)), c * .42, 1 - l * .7), m(np.array((176, 150, 196.)), c * .68, 1 - l * .75); return [X6(np.clip(v, 0, 255)) for v in (m(v1, d, dn * .5 * (1 - l * .5)), m(v2, d, .16 * (1 - l)), c, m(c * 1.12, h, up * .42), m(c * 1.1, h, up))]
GOLD = [0x6a3420, 0xb06a28, 0xe8a838, 0xffdc78, 0xfff4c0]; SILV = [0x343650, 0x5c6484, 0x909cb4, 0xc4ccd8, 0xf4f4ec]; BRONZ = [0x3c1c24, 0x7c4028, 0xb87038, 0xe4a860, 0xffe0a0]
_s = open(H_ + '/../v38/flat41.py').read(); SIGN = eval(_s[_s.index('dict(kipcak=[['):_s.index('\ndef lab')])
SIGN.update(alpkiz=[[(6, 9.2), (6, 5)], [(1.8, 1.6), (2.8, 4.6), (6, 5.8), (9.2, 4.6), (10.2, 1.6)], (6, 1.8, 1.3), [(4.2, 9), (7.8, 9)]], alman=[[(6, .8), (6, 9.2)], [(2.4, 2.9), (9.6, 7.1)], [(2.4, 7.1), (9.6, 2.9)]], viking=[[(6, 1), (6, 9)], [(2.6, 1.4), (6, 4.8), (9.4, 1.4)], [(4, 8.8), (8, 8.8)]], can=[(6, 5, 3.4), (6, 5, .9), [(6, .4), (6, 1.8)], [(6, 8.2), (6, 9.6)], [(1.4, 5), (2.8, 5)], [(9.2, 5), (10.6, 5)]])
# cloth, second colour, metal, pattern, what hangs over it, hem motif, cape colour, cape edge motif
KU = dict(hun=(0x2e74a0, 0xa8482c, BRONZ, 'ram', 'fur', 'tri', 0xa8302a, 'tri'), alpkiz=(0xc0302c, 0x1e6474, GOLD, 'tulip', 'lam_g', 'meander', 0x1c6478, 'wave'), kam=(0x5c3c94, 0xb03a2a, GOLD, 'star', 'ribbon', 'zig', 0x8a2a4a, 'zig'),
  kaan=(0xe4d4ac, 0x244c94, GOLD, 'cloud', 'sash', 'meander', 0x244c9c, 'meander'), bedevi=(0x8a5a30, 0xf0e4c8, GOLD, 'stripe_v', 'open', 'check', 0xb03c30, 'check'), ingiliz=(0xeee6d4, 0xc02838, SILV, 'plain', 'cross', 'dag', 0xb82838, 'dag'),
  viking=(0x3c8468, 0xb86a30, BRONZ, 'tartan', 'fur', 'knot', 0x7a4c30, 'knot'), hashashi=(0xe8dfcc, 0xb02c2c, SILV, 'plain', 'sash', 'dag', 0xa82a30, 'zig'), korsan=(0xc42a34, 0xe8d8b0, GOLD, 'dots', 'open', 'zig', 0x8a2030, 'zig'),
  cin=(0x3a2c4c, 0xc83040, GOLD, 'cloud', 'sash', 'wave', 0xb82c40, 'wave'), agojie=(0x2c68c8, 0xf4f0e4, GOLD, 'stripe_h', None, 'tri', 0xc8502c, 'tri'), firavun=(0xf0e8d4, 0x1c8c94, GOLD, 'pleat', 'apron', 'lotus', 0x1c6c8c, 'lotus'),
  alman=(0x4a7a4c, 0xe8d8b0, GOLD, 'plain', None, 'dag', 0x3c7048, 'dag'), mim=(0x34304c, 0xf0ece4, SILV, 'stripe_v', None, 'check', 0xb83048, 'check'), can=(0x2c3c84, 0xb87038, BRONZ, 'gear', 'belt', 'meander', 0x34489c, 'meander'))
KU.update(erten=(0x4a8a4c, 0x9a6228, BRONZ, 'ram', 'open', 'tri', 0x6a7a3a, 'tri'), kamana=(0x227880, 0xd0782c, GOLD, 'star', 'ribbon', 'zig', 0x1e6a72, 'zig'), toygar=(0x2c6896, 0xe0c890, GOLD, 'dots', 'lam_g', 'meander', 0x265c86, 'meander'), ceri=(0x7a4a90, 0xe0b050, GOLD, 'tulip', 'sash', 'wave', 0x5a3470, 'wave'), aybike=(0x34688c, 0xd88a40, BRONZ, 'cloud', None, 'dag', 0xd0723a, 'dag'))
SIGN.update({k: SIGN['hun'] for k in ('erten', 'kamana', 'toygar', 'ceri', 'aybike')})
def folds(w, h, n, seed, base=2):
    x = np.arange(w)[None] / w; y = np.arange(h)[:, None] / h; f = np.sin(2 * np.pi * n * x + .5 * np.sin(2 * np.pi * (n // 2) * x + seed) + .5 * np.sin(y * 3 + x * 12.566)) * (.35 + .75 * y); return np.clip(base + (f > .52).astype(int) - (f < -.30) - (f < -.80), 0, 4)
def motif(d, k, x, y, a, b, c):   # one figure of a woven cloth round (x, y): a = main tone, b = its light, c = the second colour
    P = lambda *p, f=a: d.polygon([(x + q, y + r) for q, r in p], fill=f); R = lambda x0, y0, x1, y1, f=a: d.rectangle([x + x0, y + y0, x + x1, y + y1], fill=f); L = lambda *p, w=3, f=a: d.line([(x + q, y + r) for q, r in p], fill=f, width=w, joint='curve')
    if k == 'ram': [(L((0, 8), (0, -2), (s * 5, -8), (s * 11, -6), (s * 12, 0), (s * 7, 2), w=3)) for s in (-1, 1)]; R(-1, -2, 1, 9); R(-2, 11, 2, 14, b)
    elif k == 'tulip': P((0, -12), (5, -3), (0, 5), (-5, -3)); [P((s * 4, -4), (s * 10, -11), (s * 9, 0), (s * 3, 6)) for s in (-1, 1)]; R(-1, 5, 1, 13); P((0, -8), (2, -3), (0, 1), (-2, -3), f=c)
    elif k == 'star': P((0, -9), (3, -3), (9, 0), (3, 3), (0, 9), (-3, 3), (-9, 0), (-3, -3)); R(-1, -1, 1, 1, b)
    elif k == 'cloud': [d.arc([x + p, y + q, x + p + r, y + q + r], s, e, fill=a, width=3) for p, q, r, s, e in ((-14, -5, 11, 90, 360), (-6, -11, 13, 160, 30), (4, -5, 11, 180, 90))]; L((-10, 6), (12, 6)); R(-1, -3, 1, -1, b)
    elif k == 'dots': R(-3, -3, 2, 2); R(-3, -3, 0, 0, b)
    elif k == 'gear': d.ellipse([x - 9, y - 9, x + 9, y + 9], outline=a, width=3); [R(int(12 * math.cos(t)) - 2, int(12 * math.sin(t)) - 2, int(12 * math.cos(t)) + 1, int(12 * math.sin(t)) + 1) for t in np.arange(8) * math.pi / 4]; R(-2, -2, 1, 1, b)
def hem(d, W, y0, h, k, met, ground, light):   # a woven band: metal, ground with its motif, metal
    M = [X6(c) for c in met]; g = [X6(c) for c in ground]; d.rectangle([0, y0, W, y0 + h], fill=g[1]); d.rectangle([0, y0, W, y0 + 5], fill=M[1]); d.rectangle([0, y0 + 1, W, y0 + 3], fill=M[3]); d.rectangle([0, y0 + h - 8, W, y0 + h], fill=M[1]); d.rectangle([0, y0 + h - 7, W, y0 + h - 3], fill=M[2]); d.rectangle([0, y0 + h - 7, W, y0 + h - 6], fill=M[3])
    t, b = y0 + 8, y0 + h - 10; n = b - t; f = M[2]; hi = M[3]; l = X6(light)
    for x in range(0, W, 32):
        if k == 'meander': d.line([(x + 3, b), (x + 3, t + 2), (x + 13, t + 2), (x + 13, t + 8), (x + 8, t + 8)], fill=f, width=3); d.line([(x + 19, t + 1), (x + 19, b - 1), (x + 29, b - 1), (x + 29, b - 7), (x + 24, b - 7)], fill=f, width=3)
        elif k == 'tri': [(d.polygon([(x + q, b), (x + q + 8, t), (x + q + 16, b)], fill=f), d.polygon([(x + q + 5, b), (x + q + 8, t + n * .5), (x + q + 11, b)], fill=l)) for q in (0, 16)]
        elif k == 'zig': d.line([(x, b), (x + 8, t), (x + 16, b), (x + 24, t), (x + 32, b)], fill=f, width=4); [d.rectangle([x + q, t, x + q + 2, t + 2], fill=l) for q in (15, 31)]
        elif k == 'wave': [(d.arc([x + q, t, x + q + 14, t + 14], 150, 400, fill=f, width=3), d.rectangle([x + q + 6, t + 6, x + q + 8, t + 8], fill=l)) for q in (0, 16)]
        elif k == 'check': [d.rectangle([x + q, t + (r * n) // 2, x + q + 7, t + ((r + 1) * n) // 2 - 1], fill=f if (q // 8 + r) % 2 else l) for q in (0, 8, 16, 24) for r in (0, 1)]
        elif k == 'dag': [d.polygon([(x + q, t), (x + q + 15, t), (x + q + 8, b)], fill=f) for q in (0, 16)]; [d.rectangle([x + q, t + 2, x + q + 2, t + 4], fill=l) for q in (7, 23)]
        elif k == 'knot': [(d.line([(x + q, t), (x + q + 16, b)], fill=f, width=4), d.line([(x + q, b), (x + q + 6, b - n * .38)], fill=hi, width=4), d.line([(x + q + 10, t + n * .38), (x + q + 16, t)], fill=hi, width=4)) for q in (0, 16)]
        elif k == 'lotus': [(d.polygon([(x + q + 8, t), (x + q + 11, b), (x + q + 5, b)], fill=l), d.polygon([(x + q + 1, t + 3), (x + q + 6, b), (x + q + 3, b)], fill=f), d.polygon([(x + q + 15, t + 3), (x + q + 13, b), (x + q + 10, b)], fill=f)) for q in (0, 16)]
def plates(d, x0, x1, y1, pl, dot, tr):
    pl = [X6(c) for c in pl]; tr = [X6(c) for c in tr]; d.rectangle([x0 - 8, 0, x1 + 7, y1 + 11], fill=(20, 14, 34)); y = y1
    while y > -18:
        for c, x in enumerate(range(x0, x1, 12)): d.rectangle([x, y - 18, x + 10, y + 2], fill=pl[2]); d.rectangle([x, y - 18, x + 3, y + 2], fill=pl[3]); d.rectangle([x + 9, y - 18, x + 10, y + 2], fill=pl[1]); d.rectangle([x, y + 1, x + 10, y + 2], fill=pl[4] if (c * 7 + y) % 5 < 3 else pl[3]); d.rectangle([x + 4, y - 12, x + 7, y - 9], fill=X6(dot))
        y -= 18
    for x in (x0 - 8, x1): d.rectangle([x, 0, x + 7, y1 + 11], fill=tr[1]); d.rectangle([x + 1, 0, x + 5, y1 + 11], fill=tr[2]); [d.rectangle([x + 2, y, x + 4, y + 4], fill=tr[3]) for y in range(4, y1 + 6, 12)]
    d.rectangle([x0 - 8, y1 + 6, x1 + 7, y1 + 13], fill=tr[1]); d.rectangle([x0 - 8, y1 + 7, x1 + 7, y1 + 11], fill=tr[2]); d.rectangle([x0 - 8, y1 + 7, x1 + 7, y1 + 8], fill=tr[3])
def skirt(i):
    c, c2, met, pat, over, hm, *_ = KU[i]; W, H = 512, 192; C, D, M = ramp(c), ramp(c2), [X6(q) for q in met]; seed = sum(map(ord, i)) % 7; I = folds(W, H, 9, seed)
    if pat == 'pleat': x = np.arange(W)[None] + (np.arange(H)[:, None] * 0); I = np.array([1, 2, 2, 2, 3, 3, 4, 3, 2, 2, 1, 0])[(x // 2 % 12)] + 0 * I
    A = np.array(C)[I]; sh = np.array([.45, .72, 1, 1.08, 1.14])[np.minimum(I, 4)][..., None]
    y, x = np.mgrid[:H, :W]
    if pat == 'stripe_v': m = (x % 64 > 22) & (x % 64 < 42); A[m] = np.array(D)[I[m]]; m = np.isin(x % 64, (18, 19, 45, 46)); A[m] = np.array(D)[I[m]]
    if pat == 'stripe_h': m = (y % 36 > 17); A[m] = np.array(D)[I[m]]
    if pat == 'tartan':
        for m in ((x % 64 > 40), (y % 48 > 30)): A[m] = A[m] * .72 + np.array(ramp(c2))[I[m]] * .0
        for m in (np.isin(x % 64, (18, 19, 20)), np.isin(y % 48, (12, 13, 14))): A[m] = np.array(D)[I[m]]
        m = np.isin(x % 64, (52, 53)) | np.isin(y % 48, (39, 40)); A[m] = np.array(ramp(0xe0c070))[I[m]]
    im = Image.fromarray(np.clip(A, 0, 255).astype('uint8')); d = ImageDraw.Draw(im); dark = sum(X6(c)) < 420; f, hi = (M[2], M[3]) if dark else (D[2], D[4])
    if pat in ('ram', 'tulip', 'star', 'cloud', 'dots', 'gear'):
        st = {'dots': 32, 'star': 42.67}.get(pat, 51.2); rh = {'dots': 26, 'star': 34}.get(pat, 44)
        [motif(d, pat, k * st + (st / 2 if r % 2 else 0), 20 + r * rh, f, hi, X6(D[3])) for r in range(int(140 // rh) + 1) for k in range(-1, int(W // st) + 2)]
    if over == 'lam_g': [plates(d, a, b, 108, GOLD, 0x1e8494, GOLD) for a, b in ((66, 210), (300, 444))]
    if over == 'fur':   # a hide over the hips with a ragged edge
        F = ramp(0x8a6040 if i == 'hun' else 0x9a8468); q = np.random.RandomState(4)
        for y0 in (46, 30, 14, 0):
            for x0 in range(-6, W, 10): h = q.randint(12, 26); d.polygon([(x0, y0), (x0 + 14, y0), (x0 + 7 + q.randint(-3, 4), y0 + h)], fill=F[2 + (x0 // 10 + y0) % 2] if q.rand() > .25 else F[1])
        [d.line([(x0 + 7, 44), (x0 + 7 + q.randint(-2, 3), 60)], fill=F[4], width=2) for x0 in range(0, W, 20)]
    if over == 'ribbon':   # the shaman's hanging ribbons and bells
        for k, x0 in enumerate(range(8, W, 28)): col = ramp((0xb03a2a, 0xe0b040, 0x2a8a8a, 0xe8dcc4)[k % 4]); l = 92 + (k * 37) % 44; d.rectangle([x0, 0, x0 + 9, l], fill=col[2]); d.rectangle([x0, 0, x0 + 2, l], fill=col[3]); d.rectangle([x0 + 8, 0, x0 + 9, l], fill=col[1]); d.polygon([(x0, l), (x0 + 9, l), (x0 + 4.5, l + 9)], fill=col[2]); d.ellipse([x0, l + 6, x0 + 9, l + 15], fill=X6(GOLD[2])); d.rectangle([x0 + 2, l + 8, x0 + 4, l + 10], fill=X6(GOLD[4]))
    if over in ('sash', 'open', 'cross', 'apron', 'belt'):   # the front, and what falls down the back
        for x0, w in ((256, 34), (0, 22), (512, 22)) if over in ('sash', 'apron') else ((256, 40 if over == 'open' else 12),):
            d.rectangle([x0 - w, 0, x0 + w, 158], fill=D[2]); d.rectangle([x0 - w, 0, x0 - w + 5, 158], fill=D[1]); d.rectangle([x0 + w - 5, 0, x0 + w, 158], fill=D[1]); d.rectangle([x0 - w * .3, 0, x0, 158], fill=D[3]); [d.rectangle([x, 0, x + 2, 158], fill=M[2]) for x in (x0 - w, x0 + w - 2)]
            if over == 'apron': [d.polygon([(x0 - w + 4, y), (x0, y + 10), (x0 + w - 4, y), (x0 + w - 4, y + 5), (x0, y + 15), (x0 - w + 4, y + 5)], fill=X6((0xe8a838, 0xc83c34, 0xffdc78)[(y // 22) % 3])) for y in range(4, 140, 22)]
            elif over == 'sash': [d.polygon([(x0, y), (x0 + 8, y + 9), (x0, y + 18), (x0 - 8, y + 9)], fill=M[2]) for y in range(14, 140, 32)]; [d.polygon([(x0, y + 5), (x0 + 4, y + 9), (x0, y + 13), (x0 - 4, y + 9)], fill=D[0]) for y in range(14, 140, 32)]
        if over == 'cross':
            for x0 in (0, 128, 384, 512): d.rectangle([x0 - 7, 34, x0 + 7, 122], fill=D[2]); d.rectangle([x0 - 28, 58, x0 + 28, 72], fill=D[2]); d.rectangle([x0 - 7, 34, x0 - 4, 122], fill=D[3]); d.rectangle([x0 - 28, 58, x0 + 28, 60], fill=D[3])
    hem(d, W, 158, 34, hm, met, D if over != 'open' else C, D[4] if dark else C[4]); return np.asarray(im)
def strokes(d, i, met, back, W=256, u=13.4, oy=20):   # the hero's sign: a shadow, the metal, a light on its upper left
    M = [X6(c) for c in met]; P = lambda x, y, o: (W / 2 + (x - 6) * u + o, oy + y * u + o)
    for o, col, w in ((5, back, 15), (0, M[2], 15), (-4, M[3], 4)):
        for t in SIGN[i]:
            if isinstance(t, tuple): x, y, r = t; a, b = P(x - r, y - r, o * (o > 0)), P(x + r, y + r, o * (o > 0)); q = 7; d.ellipse([a[0] - q, a[1] - q, b[0] + q, b[1] + q], outline=col, width=15) if o >= 0 else d.arc([a[0] - 4, a[1] - 4, b[0] + 4, b[1] + 4], 170, 290, fill=col, width=4)
            else:
                p = [P(x, y, o) for x, y in t]; d.line(p, fill=col, width=w, joint='curve'); h = w / 2; [d.rectangle([x - h, y - h, x + h, y + h], fill=col) for x, y in p] if o >= 0 else None
def cape(i):
    *_, c, ed = KU[i]; met = KU[i][2]; W, H = 256, 192; C = ramp(c); M = [X6(q) for q in met]; im = Image.fromarray(np.array(C)[np.minimum(folds(W, H, 5, sum(map(ord, i)) % 5), 3)].astype('uint8')); d = ImageDraw.Draw(im); d.rectangle([0, 0, W, 9], fill=C[0])
    for x in (0, W - 14): d.rectangle([x, 0, x + 13, H], fill=M[1]); d.rectangle([x + 2, 0, x + 11, H], fill=C[1]); [d.polygon([(x + 6.5, y), (x + 11, y + 6), (x + 6.5, y + 12), (x + 2, y + 6)], fill=M[2]) for y in range(2, H, 16)]
    strokes(d, i, met, C[0]); hem(d, W, 160, 32, ed, met, C, C[4]); return np.asarray(im)
if __name__ == '__main__':
    T = Image.new('RGB', (2 * 776, 8 * 196), (60, 50, 80))
    for k, i in enumerate(KU): T.paste(Image.fromarray(skirt(i)), (k % 2 * 776, k // 2 * 196)); T.paste(Image.fromarray(cape(i)), (k % 2 * 776 + 514, k // 2 * 196))
    T.save(os.environ.get('SHEET', 'w/kumas.png'))
