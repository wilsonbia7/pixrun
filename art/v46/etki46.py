"""V46 · what the road throws up under him, drawn as pixels: python3 art/v46/etki46.py -> scripts/v46etkiart.js
Strips of 12 frames, grey steps = 1 dark .. 5 lit (0 clear), as in fxbook. ASSET SLOT (run effects):
kick (foot, 72x56), spray (slide, loops, 176x88), skid (lane change, thrown to the left, 176x72), drop (splash of wet ground, 88x96), chip (hard ground: splinters of light, 88x88)."""
import numpy as np, base64, io, os
from PIL import Image
F = 12; HERE = os.path.dirname(os.path.abspath(__file__))
def noise(h, w, c, seed, dx=0., dy=0.):
    g = np.random.default_rng(seed).random((64, 64)); y, x = np.mgrid[0:h, 0:w].astype(float); y = y / c + dy; x = x / c + dx
    i = np.floor(y).astype(int); j = np.floor(x).astype(int); f = y - i; k = x - j; f = f * f * (3 - 2 * f); k = k * k * (3 - 2 * k); i %= 64; j %= 64; a = (i + 1) % 64; b = (j + 1) % 64
    return (g[i, j] * (1 - k) + g[i, b] * k) * (1 - f) + (g[a, j] * (1 - k) + g[a, b] * k) * f
def clean(q):
    m = q > 0; n = sum(np.roll(m, s, a) for s, a in ((1, 0), (-1, 0), (1, 1), (-1, 1))); q = q.copy(); q[m & (n < 2)] = 0; return q
def puffs(H, W, B, f, seed, wrap=None):
    """B = rows (x, y up, r): solid clusters lit from the upper left, torn by noise as they age"""
    y, x = np.mgrid[0:H, 0:W].astype(float); y = H - 1 - y; q = np.zeros((H, W), int); top = np.full((H, W), -9.)
    n = noise(H, W, 7, seed, f * .13, -f * .2) * .6 + noise(H, W, 3.2, seed + 1, 0, -f * .35) * .4
    for cx, cy, r, age in B:
        if r < 1.2: continue
        dx, dy = (x - cx) / r, (y - cy) / (r * .86); d = np.hypot(dx, dy) + (n - .5) * (.5 + .8 * age); m = (d < 1) & ~((age > .45) & (n < (age - .45) * 1.25))
        v = .56 - dx * .34 + dy * .42 - age * .30 + (n - .5) * .5; l = np.clip(np.floor(v * 5) + 1, 1, 5); l = np.where(d > .86, 1, l); z = -cy * .2 - np.abs(d) * .5; up = m & (z > top); q[up] = l[up].astype(int); top[up] = z[up]
    q[y < 1] = 0; return q
def bits(q, P):   # small solid bits with a dark foot
    H, W = q.shape
    for X, Y, s, l in P:
        X, Y, s = int(round(X)), int(round(H - 1 - Y)), int(s)
        if s > 0 and 1 <= X < W - s - 1 and 1 <= Y < H - s - 1: q[Y:Y + s, X:X + s] = l; q[Y + s - 1, X:X + s] = max(1, l - 2)
    return q
def kick():   # a fan of small clouds, the middle ones highest, the outer ones first to let go
    H, W = 56, 72; r = np.random.default_rng(4); K = [(a, (1, .55, .8)[i % 3], r.uniform(0, .16)) for i, a in enumerate((0, -.5, .55, -1.05, 1.1, -.2, .25, -1.4, 1.35))]; J = [(r.uniform(-1, 1), r.uniform(.6, 1.2), r.integers(2, 4)) for _ in range(8)]; O = []
    for f in range(F):
        u = (f + .7) / F; B = []
        for a, l, d in K:
            k = np.clip((u - d) / (1 - d), 0, 1); e = 1 - (1 - k) ** 2.2; B.append((W / 2 + np.sin(a) * 27 * e * (l + .25), 5 + np.cos(a) * 34 * e * l, (3 + 8.5 * (1.1 - .32 * abs(a)) * min(1, k * 4)) * (1 - .62 * k ** 1.6), min(1, k * (1 + .18 * abs(a)))))
        q = clean(puffs(H, W, B, f, 11)); O.append(bits(q, [(W / 2 + a * 32 * u, 4 + v * 78 * u - 62 * u * u, s - (u > .6), 4 if u < .4 else 3) for a, v, s in J if u < .9]))
    return np.concatenate(O, 1)
def spray():
    H, W = 88, 176; r = np.random.default_rng(8); K = [((-1) ** i, r.random(), r.uniform(.25, 1), r.uniform(.6, 1.1)) for i in range(26)]; J = [((-1) ** i, r.random(), r.uniform(.4, 1.1), r.integers(2, 4)) for i in range(18)]; O = []
    for f in range(F):
        B = []; P = []
        for s, p, h, z in K:
            k = (f / F + p) % 1; e = 1 - (1 - k) ** 1.6; B.append((W / 2 + s * (13 + 64 * e * (.55 + .45 * z)), 4 + h * 46 * np.sin(min(1, k * 1.15) * 1.9) , (4 + 11 * z * min(1, k * 3.4)) * (1 - .5 * k), k * .95))
        for s, p, h, z in J: k = (f / F + p) % 1; P.append((W / 2 + s * (14 + 74 * k), 4 + h * 118 * k - 104 * k * k, z - (k > .7), 4 if k < .5 else 3))
        O.append(bits(clean(puffs(H, W, B, f % F, 31)), P))
    return np.concatenate(O, 1)
def skid():   # he pushes off: the ground flies to the left
    H, W = 72, 176; r = np.random.default_rng(12); K = [(r.random(), r.uniform(.1, 1), r.uniform(.5, 1), r.uniform(0, .2)) for _ in range(22)]; J = [(r.uniform(.3, 1.1), r.uniform(.4, 1.1), r.integers(2, 5)) for _ in range(16)]; O = []
    for f in range(F):
        u = (f + .6) / F; B = []
        for a, h, s, d in K: k = np.clip((u - d) / (1 - d), 0, 1); e = 1 - (1 - k) ** 2.6; B.append((W - 22 - a * 126 * e, 4 + h * (12 + 30 * a) * e, (3 + 13 * s * min(1, k * 5)) * (1 - .6 * k ** 1.6), k * .98))
        O.append(bits(clean(puffs(H, W, B, f, 51)), [(W - 24 - a * 158 * u, 4 + v * 104 * u - 92 * u * u, s - (u > .6), 4 if u < .4 else 3) for a, v, s in J if u < .92]))
    return np.concatenate(O, 1)
def drop():   # wet ground: a small crown and its beads
    H, W = 96, 88; r = np.random.default_rng(21); J = [(a + r.uniform(-.06, .06), r.uniform(.7, 1.15), r.integers(3, 6)) for a in np.linspace(-1, 1, 13)]; O = []; y, x = np.mgrid[0:H, 0:W].astype(float); y = H - 1 - y; x = x - W / 2 + .5
    for f in range(F):
        u = (f + .6) / F; q = np.zeros((H, W), int); R = 8 + 30 * (1 - (1 - u) ** 2); d = np.hypot(x / R, (y - 9) / (R * .26)); t = .26 * (1 - u) + .05; m = np.abs(d - 1) < t; q[m] = np.where((y > 9)[m], 3, 4)
        if u < .7:   # the crown: thin tongues of water that lean outwards and fall apart
            for i, a in enumerate(np.linspace(-1, 1, 9)):
                hh = (30 + 22 * ((i * 5) % 4) / 3) * np.sin(min(1, u / .7) * np.pi) * (1.05 - .35 * abs(a)); X0 = a * R * .92
                for s in range(int(hh)):
                    v = s / max(hh, 1); X = W / 2 + X0 + a * 13 * v * v; wd = 5.2 * (1 - v) ** .7 * (1 - u * .8) + 1; Y = int(H - 1 - 8 - s); x0 = int(round(X - wd / 2)); x1 = int(round(X + wd / 2)) + 1
                    q[Y, x0:x1] = 3 if v < .55 else 4; q[Y, x0] = 5; q[Y, x1 - 1] = 2 if v < .7 else 4
        for a, v, s in J:
            k = u * 1.12; Y = 9 + v * 165 * k - 158 * k * k
            if Y > 6: X = W / 2 + a * 40 * k; s2 = max(2, s - int(u * 3)); q = bits(q, [(X, Y, s2, 5 if s > 3 else 4)])
        O.append(q)
    return np.concatenate(O, 1)
def chip():   # hard ground: thin splinters of light, thrown up and out
    H, W = 88, 88; r = np.random.default_rng(33); J = [(r.uniform(-1.25, 1.25), r.uniform(.45, 1.15), r.uniform(.6, 1.2)) for _ in range(17)]; O = []
    for f in range(F):
        u = (f + .5) / F; q = np.zeros((H, W), int)
        for a, v, s in J:
            for i in range(9):
                t = max(0, u - i * .011 * s); X = int(W / 2 + np.sin(a) * v * 62 * t); Y = int(H - 4 - (np.cos(a) * v * 128 * t - 96 * t * t)); l = 5 if i < 3 else 4 if i < 6 else 3; w = 2 if i < 4 and u < .7 else 1
                if u > .55 + .4 * s * .8: continue
                if 0 <= X < W - 2 and 0 <= Y < H - 2: q[Y:Y + w, X:X + w] = np.maximum(q[Y:Y + w, X:X + w], l)
        O.append(q)
    return np.concatenate(O, 1)
if __name__ == '__main__':
    S = []; V = []
    for n, fn in (('kick', kick), ('spray', spray), ('skid', skid), ('drop', drop), ('chip', chip)):
        q = fn(); im = Image.fromarray((np.clip(q, 0, 5) * 51).astype('uint8')).convert('RGB'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); S.append("%s: '%s'" % (n, base64.b64encode(b.getvalue()).decode())); print(n, im.size, len(b.getvalue())); V.append(im)
    open(HERE + '/../../scripts/v46etkiart.js', 'w').write("/* made by art/v46/etki46.py. ASSET SLOT (run effects): strips of 12 frames, grey steps = light */\nObject.assign(FXB38, { " + ',\n  '.join(S) + ' });\n')
    W = max(i.size[0] for i in V); o = Image.new('RGB', (W, sum(i.size[1] + 6 for i in V)), (60, 50, 80)); y = 0
    for i in V: o.paste(i, (0, y)); y += i.size[1] + 6
    o.save(HERE + '/w/etki46.png')
