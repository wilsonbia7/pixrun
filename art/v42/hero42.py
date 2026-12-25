"""The hero at twice the detail: python hero42.py [ids] → w/hero42.js (HB3 body, HT3 picture 768 x 960, HM3).
First: cd ../v38; TX=768 TRIS=11000 RO=../v42/w/r python rig3d.py kipcak.   Few colours, clean patches, every dark leans to violet, every light to cream."""
import sys, os, io, re, json, base64, numpy as np; from PIL import Image; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); IDS = sys.argv[1:] or ['kipcak']; NC = 40
def lab(c): c = np.asarray(c, float) / 255; l = c @ [.3, .59, .11]; return np.stack([l, (c[..., 0] - l) * 1.5, (c[..., 2] - l) * 1.3], -1)
def kmeans(px, n, seed=3):
    q = np.random.RandomState(seed); px = px[q.permutation(len(px))[:12000]]; L = lab(px); w = 1 + 5 * np.hypot(L[:, 1], L[:, 2]); C = L[[int(np.argmax(w))]]
    while len(C) < n: d = np.min(((L[:, None] - C[None]) ** 2).sum(-1), 1) * w; C = np.vstack([C, L[int(np.argmax(d * q.uniform(.6, 1, len(d))))]])
    for _ in range(16): a = np.argmin(((L[:, None] - C[None]) ** 2).sum(-1), 1); C = np.stack([np.average(L[a == i], 0, w[a == i]) if (a == i).any() else C[i] for i in range(n)])
    a = np.argmin(((L[:, None] - C[None]) ** 2).sum(-1), 1); return C, np.stack([np.median(px[a == i], 0) if (a == i).any() else [0, 0, 0] for i in range(n)])
def clean(I, mask, n, least):
    for k in range(n):
        l, m = nd.label((I == k) & mask); s = np.bincount(l.ravel()); bad = (s[l] < least) & (l > 0)
        if bad.any(): J = I.copy(); J[bad] = -1; ix = nd.distance_transform_edt((J == -1) | ~mask, return_indices=True)[1]; I = np.where(bad, I[ix[0], ix[1]], I)
    return I
def tone(P):   # colours of the paint box: lifted, richer, darks to violet, lights to cream
    P = P / 255.; l = (P @ [.3, .59, .11])[:, None]; P = np.clip(l + (P - l) * 1.34, 0, 1); P = np.clip(P, 0, 1) ** .74; l = (P @ [.3, .59, .11])[:, None]; d = np.clip(1 - l / .38, 0, 1); h = np.clip((l - .62) / .38, 0, 1); P = P * (1 - d * [.22, .30, .02]) + d * [.075, .04, .12]; return np.clip((P * (1 - h * [.0, .02, .10])) * 255, 0, 255)
def flat(A, mask, n, least): B = nd.median_filter(A, (3, 3, 1)) if least > 4 else A; C, P = kmeans(B[mask], n); I = np.argmin(((lab(B)[:, :, None] - C[None, None]) ** 2).sum(-1), -1); return np.where(mask[..., None], tone(P)[clean(clean(I, mask, n, least), mask, n, least)], 0)
X6 = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255)
CLOTH = [0x12304e, 0x1a4a6c, 0x246a8c, 0x3490a8, 0x58b8c0]; REDS = [0x3c0a24, 0x660f2a, 0x981a2c, 0xc8302c, 0xe85838]; GOLDS = [0x6a3420, 0xb06a28, 0xe8a838, 0xffdc78, 0xfff4c0]; PLATE = [0x343650, 0x5c6484, 0x909cb4, 0xc4ccd8, 0xf4f4ec]
def folds(w, h, n, seed, pal, base=2, k=.9):   # cloth in tones: soft tongues of light and shade that widen downwards
    x = np.arange(w)[None] / w; y = np.arange(h)[:, None] / h; f = np.sin(2 * np.pi * n * x + .5 * np.sin(2 * np.pi * (n // 2) * x + seed) + .5 * np.sin(y * 3 + x * 6.283 * 2)) * (.35 + .75 * y); i = base + (f > .52).astype(int) - (f < -.30) - (f < -.80); return np.clip(i, 0, len(pal) - 1)
def SKIRT():   # once round him; the middle of the back is at both ends
    from PIL import ImageDraw
    W, H = 512, 192; i = folds(W, H, 9, 1.0, CLOTH); P = np.array([X6(c) for c in CLOTH]); A = P[i]; im = Image.fromarray(A.astype('uint8')); d = ImageDraw.Draw(im)
    for r in range(3):   # woven rosettes
        for c in range(-1, 12):
            x, y = c * 46.545 + (23 if r % 2 else 0), 22 + r * 44
            for q, k in ((8, 1), (6, 2)): d.polygon([(x, y - q * 1.5), (x + q, y), (x, y + q * 1.5), (x - q, y)], outline=X6(GOLDS[k]))
            d.rectangle([x - 2, y - 3, x + 1, y + 2], fill=X6(GOLDS[3])); [d.rectangle([x + a - 1, y + b - 1, x + a, y + b], fill=X6(GOLDS[2])) for a, b in ((-12, 0), (12, 0), (0, -15), (0, 15))]
    for x0, x1 in ((66, 214), (294, 442)):   # his armoured flaps: rows of plates over one another
        d.rectangle([x0 - 8, 0, x1 + 7, 137], fill=X6(CLOTH[0])); y = 126
        while y > -18:
            for c, x in enumerate(range(x0, x1, 12)):
                d.rectangle([x, y - 18, x + 11, y + 4], fill=X6(PLATE[0])); d.rectangle([x, y - 18, x + 10, y + 2], fill=X6(PLATE[2])); d.rectangle([x, y - 18, x + 3, y + 2], fill=X6(PLATE[3])); d.rectangle([x + 9, y - 18, x + 10, y + 2], fill=X6(PLATE[1])); d.rectangle([x, y + 1, x + 10, y + 2], fill=X6(PLATE[4] if (c * 7 + y) % 5 < 3 else PLATE[3])); d.rectangle([x + 4, y - 12, x + 7, y - 9], fill=X6(REDS[3]))
            y -= 18
        for x in (x0 - 8, x1): d.rectangle([x, 0, x + 7, 137], fill=X6(GOLDS[1])); d.rectangle([x + 1, 0, x + 5, 137], fill=X6(GOLDS[2])); [d.rectangle([x + 2, y, x + 4, y + 4], fill=X6(GOLDS[3])) for y in range(4, 137, 12)]
        d.rectangle([x0 - 8, 132, x1 + 7, 139], fill=X6(GOLDS[1])); d.rectangle([x0 - 8, 133, x1 + 7, 137], fill=X6(GOLDS[2])); d.rectangle([x0 - 8, 133, x1 + 7, 134], fill=X6(GOLDS[3]))
        [d.polygon([(x, 140), (x + 9, 140), (x + 4.5, 152)], fill=X6(REDS[2 + (x // 10) % 2])) for x in range(x0 - 6, x1 + 2, 10)]
    d.rectangle([0, 158, W, H], fill=X6(REDS[1])); d.rectangle([0, 162, W, 184], fill=X6(REDS[2])); d.rectangle([0, 158, W, 163], fill=X6(GOLDS[1])); d.rectangle([0, 159, W, 161], fill=X6(GOLDS[3])); d.rectangle([0, 183, W, H], fill=X6(GOLDS[1])); d.rectangle([0, 184, W, 188], fill=X6(GOLDS[2])); d.rectangle([0, 184, W, 185], fill=X6(GOLDS[3]))
    for x in range(0, W, 32): d.line([(x + 3, 178), (x + 3, 168), (x + 13, 168), (x + 13, 174), (x + 8, 174)], fill=X6(GOLDS[2]), width=3); d.line([(x + 19, 168), (x + 19, 178), (x + 29, 178), (x + 29, 172), (x + 24, 172)], fill=X6(GOLDS[2]), width=3)
    return np.asarray(im)
def CAPE():
    from PIL import ImageDraw
    W, H = 256, 192; i = folds(W, H, 5, .3, REDS); im = Image.fromarray(np.array([X6(c) for c in REDS])[i].astype('uint8')); d = ImageDraw.Draw(im); G = lambda k: X6(GOLDS[k])
    d.rectangle([0, 0, W, 9], fill=X6(REDS[0]))
    for x in (0, W - 14): d.rectangle([x, 0, x + 13, H], fill=G(1)); d.rectangle([x + 2, 0, x + 11, H], fill=X6(REDS[1])); [d.polygon([(x + 6.5, y), (x + 11, y + 6), (x + 6.5, y + 12), (x + 2, y + 6)], fill=G(2)) for y in range(2, H, 16)]
    d.rectangle([0, 162, W, H], fill=G(1)); d.rectangle([0, 164, W, 187], fill=X6(REDS[1])); d.rectangle([0, 163, W, 166], fill=G(3)); d.rectangle([0, 184, W, 190], fill=G(2)); d.rectangle([0, 184, W, 185], fill=G(3))
    [(d.polygon([(x, 181), (x + 8, 169), (x + 16, 181)], fill=G(2)), d.polygon([(x + 5, 181), (x + 8, 176), (x + 11, 181)], fill=X6(REDS[3]))) for x in range(0, W, 16)]
    c = W // 2   # the tamga: a stem with three horns, in a ring of dots
    def sign(o, e, m, h):
        for a, b, w in (((c, 22), (c, 146), 15), ((c - 44, 34), (c - 44, 84), 14), ((c + 44, 34), (c + 44, 84), 14), ((c - 50, 34), (c - 24, 34), 12), ((c + 24, 34), (c + 50, 34), 12), ((c - 50, 88), (c + 50, 88), 14), ((c - 22, 140), (c + 22, 140), 12)): d.line([(a[0] + o, a[1] + o), (b[0] + o, b[1] + o)], fill=X6(m) if isinstance(m, int) else m, width=w)
    sign(5, 0, X6(REDS[0]), 0); sign(0, 0, G(2), 0)
    for a, b in (((c - 5, 24), (c - 5, 82)), ((c - 5, 96), (c - 5, 132)), ((c - 49, 44), (c - 49, 82)), ((c + 39, 44), (c + 39, 82)), ((c - 48, 83), (c + 48, 83)), ((c - 20, 136), (c + 20, 136))): d.line([a, b], fill=G(3), width=4)
    [d.rectangle([c + q * math_x - 3, y - 3, c + q * math_x + 3, y + 3], fill=G(3)) for q in (-1, 1) for math_x, y in ((26, 112), (44, 112), (72, 60), (72, 30))]
    return np.asarray(im)
def paint(A, i='kipcak'):
    O = np.zeros(A.shape); K = A.shape[1] // 384; T = 384 * K; m = A[:T].sum(-1) > 14; O[:T] = flat(A[:T], m, NC, 4 * K)
    import kumas; O[T:, :256 * K] = SKIRT() if i == 'kipcak' else kumas.skirt(i); O[T:, 256 * K:] = CAPE() if i == 'kipcak' else kumas.cape(i)
    return O.astype('uint8')
src = open('../v38/packrig.py').read().split('\njs = lambda')[0]; src = re.sub(r"IDS = '[^']*'\.split\(\)", 'IDS = ' + repr(IDS), src.replace('os.chdir(os.path.dirname(os.path.abspath(__file__)))', 'pass')).replace("reshape(120, 4, 96, 4)", "reshape(120, k.shape[0] // 120, 96, k.shape[1] // 96)")
src = src.replace("Image.fromarray(A[..., :3]).save(f, 'webp', quality=int(os.environ.get('Q', 78)), method=6, alpha_quality=100)", "Q_ = PAINT(A[..., :3].astype(int), i); Image.fromarray(Q_).save(f'w/hero_{i}.png'); Image.fromarray(Q_).save(f, 'webp', lossless=True, quality=100, method=6)")
g = {'__file__': __file__, 'PAINT': paint}; exec(compile(src, 'packrig', 'exec'), g)
open(os.environ.get('OUT', 'w/hero42.js'), 'w').write(''.join('Object.assign(%s, %s);\n' % (n, json.dumps(d, separators=(',', ':'))) for n, d in (('HB3', g['B']), ('HT3', g['T']), ('HM3', g['M']))))
