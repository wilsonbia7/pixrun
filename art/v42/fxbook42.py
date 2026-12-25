"""The big blows as pixel art: python3 art/v42/fxbook42.py → w/fxbook.json. Twice as fine as v38, three strips of 12 frames, grey = heat (0 clear, 1..5 from smoke to white):
burst (192x192: earth and fire thrown up), wave (320x80: a wall of dust running outwards both ways), star (128x128: the flash of a hit)."""
import numpy as np, base64, io; from PIL import Image
rg = np.random.default_rng(7)
def noise(h, w, c, seed):
    r = np.random.default_rng(seed); g = r.random((h // c + 3, w // c + 3)); y, x = np.mgrid[0:h, 0:w] / c; i, j = y.astype(int), x.astype(int); f, g_ = y - i, x - j; f = f * f * (3 - 2 * f); g_ = g_ * g_ * (3 - 2 * g_); return (g[i, j] * (1 - g_) + g[i, j + 1] * g_) * (1 - f) + (g[i + 1, j] * (1 - g_) + g[i + 1, j + 1] * g_) * f
def lev(v, a): q = np.clip(np.floor(v * 5) + 1, 1, 5); q[~a] = 0; return q
def clean(q):
    m = q > 0; n = sum(np.roll(m, s, a) for s, a in ((1, 0), (-1, 0), (1, 1), (-1, 1))); q = q.copy(); q[m & (n == 0)] = 0; return q
F = 12; Z = 2
def puffs(H, W, L, u):   # round heads of smoke and fire, back to front; each is lit from the upper left, the young ones glow, the old ones shrink away
    y, x = np.mgrid[0:H, 0:W].astype(float); q = np.zeros((H, W), int); n = noise(H, W, 11, 5) - .5; m = noise(H, W, 5, 6) - .5
    for cx, cy, R, heat in L:
        if R < 1.5: continue
        r = R * (1 + .16 * n + .07 * m) if R > 5 else R; dx, dy = (x - cx) / r, (y - cy) / r; d = dx * dx + dy * dy; A = d < 1
        if not A.any(): continue
        z = np.sqrt(np.clip(1 - d, 0, 1)); l = (-dx * .52 - dy * .66 + z * .54); v = 1.1 + heat * 2.6 + l * 1.45 + .35 * n; k = np.clip(np.round(v), 1, 5).astype(int); k[A & (d > .80) & (l < .15)] = np.minimum(k[A & (d > .80) & (l < .15)], 1 + int(heat > .5)); q[A] = k[A]
    return q
def burst():   # a flash with sharp rays, a short ball of fire, then a crown of small puffs that opens in the middle: who stands there is seen again at once
    N = 192; O = []; r = np.random.default_rng(12); G = N - 8; cx, cy = N / 2, G - 34; yy, xx = np.mgrid[0:N, 0:N].astype(float)
    B = [(np.pi * (.5 + s * r.uniform(.02, .60)), r.uniform(.62, 1.06), r.uniform(5, 13), r.uniform(.62, 1)) for s in (-1, 1) for _ in range(21)] + [(np.pi * r.uniform(.12, .88), r.uniform(.15, .55), r.uniform(9, 16), r.uniform(.42, .62)) for _ in range(12)]
    T = [(np.pi * (.5 + (i - 6) * .098 + r.uniform(-.03, .03)), r.uniform(.72, 1.0) * (1 if i % 2 == 0 else .70), r.uniform(8, 13)) for i in range(13)]; J = [(np.pi * r.uniform(.08, .92), r.uniform(.6, 1.25), r.integers(2, 5)) for _ in range(30)]
    for f in range(F):
        u = (f + .6) / F; o = 1 - (1 - u) ** 2.8; L = []
        for a, d, R, e in sorted(B, key=lambda p: -p[1]):
            k = u / e
            if k >= 1 or u < .10: continue
            L.append((cx + np.cos(a) * d * 84 * (.30 + .70 * o), cy - np.sin(a) * d * 104 * (.25 + .75 * o) - 10 * u, R * 1.5 * np.sin(np.pi * min(1, k * .92 + .08) ** .62) ** .6, 1.10 - 1.75 * u + (.35 if d < .56 else 0)))
        q = puffs(N, N, L, u)
        if u < .50:   # rays
            Lr = 96 * (1 - (1 - min(1, u * 3)) ** 2); s0 = Lr * max(0, (u - .16) / .34) ** .9
            for a, l, w in T:
                X, Y = xx - cx, cy - yy; al, pe = X * np.cos(a) + Y * np.sin(a), abs(-X * np.sin(a) + Y * np.cos(a)); wd = w * (1 - .8 * u) * (1 - al / (Lr * l + 1e-3)); m = (al > s0 * l) & (al < Lr * l) & (pe < wd); q = np.where(m, np.maximum(q, np.where(pe < wd * .5, 5, 4)), q)
        if u < .20: q[(np.hypot((xx - cx), (yy - cy + 6) * 1.25) < 30 + 60 * u) & (yy < cy + 22)] = 5
        for a, v, s in J:   # stones and sparks
            X = cx + np.cos(a) * v * 92 * o; Y = cy - (np.sin(a) * v * 128 * u * 1.5 - 120 * u * u)
            if u > .08 and 2 < Y < G - 2 and 2 < X < N - 8: q[int(Y):int(Y) + s, int(X):int(X) + s] = 5 if u < .35 else 4 if u < .6 else 2
        q[G + 3:] = 0; O.append(q)
    return np.concatenate(O, 1)
def wave():
    W, H = 320, 80; O = []; r = np.random.default_rng(8); G = H - 4; B = sorted([(r.uniform(.45, 1.08), r.uniform(.1, 1), r.uniform(.6, 1.1), r.uniform(.72, 1), s) for s in (-1, 1) for _ in range(15)], key=lambda b: -b[1])
    for f in range(F):
        u = (f + .6) / F; o = 1 - (1 - u) ** 2.2; L = [(W / 2 + s * (10 + 134 * o * c), G - 4 - h * 44 * np.sin(np.pi * min(1, u * 1.1) ** .7) * (c * .8 + .2), 17 * z * np.sin(np.pi * min(1, u / e) ** .6), .75 - 1.0 * u) for c, h, z, e, s in B if u < e]; q = puffs(H, W, L, u); q[G + 2:] = 0; O.append(q)
    return np.concatenate(O, 1)
def star():   # a hit: sharp tapering rays leap out of a hot core, the core tears open, the points fly off
    N = 128; O = []; r = np.random.default_rng(5); y, x = np.mgrid[0:N, 0:N] - (N - 1) / 2; R = np.hypot(x, y); T = [(i * np.pi / 6 + r.uniform(-.13, .13), (1 if i % 3 == 0 else .52 if i % 3 == 1 else .70) * r.uniform(.88, 1.0), 9.5 if i % 3 == 0 else 6) for i in range(12)]
    for f in range(F):
        u = (f + .7) / F; q = np.zeros((N, N), int); o = 1 - (1 - min(1, u * 1.7)) ** 2.4; ho = max(0, (u - .30) / .70) ** .8
        for c, l, w in T:
            al, pe = x * np.cos(c) + y * np.sin(c), np.abs(-x * np.sin(c) + y * np.cos(c)); L = 61 * l * (.25 + .75 * o); s0 = L * ho * .98; W = w * (1 - .75 * u); p = (al - s0) / max(1, L - s0); wd = np.where(p < .22, p / .22 * .9 + .1, (1 - p) / .78) * W * (1 if ho else 1); wd = np.where(ho == 0, (1 - al / L) * W, wd); m = (al > s0) & (al < L) & (pe < wd); e = pe / np.maximum(wd, .1); q = np.where(m, np.maximum(q, np.clip(np.round(5.4 - e * 1.5 - u * 2.6), 1, 5).astype(int)), q)
        co = 17 * np.sin(np.pi * min(1, u * 1.6 + .25)) if u < .47 else 0
        if co > 1: j = R + 2.2 * np.sin(np.arctan2(y, x) * 6 + 1); q[j < co] = 5; q[(j >= co) & (j < co + 2.5)] = np.maximum(q[(j >= co) & (j < co + 2.5)], 4)
        O.append(q)
    return np.concatenate(O, 1)
import scipy.ndimage as nd
def solid(q):   # patches, not grain: every pixel takes the step most of its neighbours hold; small islands go; the under side a step darker
    O = []
    for f in np.split(q, F, 1):
        for _ in range(2): V = np.stack([nd.uniform_filter((f == k).astype(float), 3) + (f == k) * .12 for k in range(6)]); f = V.argmax(0)
        l, c = nd.label(f > 0); z = np.bincount(l.ravel()); f = np.where((f > 0) & (z[l] < 5), 0, f); e = (f > 1) & (np.roll(f, -2, 0) == 0); f = np.where(e, f - 1, f); O.append(f)
    return np.concatenate(O, 1)
import os, json; os.chdir(os.path.dirname(os.path.abspath(__file__))); R = {}; prev = []
for n, f in (('burst', burst), ('wave', wave), ('star', star)):
    q = solid(f()) if n != 'star' else f(); q = q.astype(int); im = Image.fromarray((q * 51).astype('uint8')).convert('RGB'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); R[n] = base64.b64encode(b.getvalue()).decode(); print(n, im.size, len(b.getvalue())); prev.append(im)
json.dump(R, open('w/fxbook.json', 'w')); W = max(i.size[0] for i in prev); o = Image.new('RGB', (W, sum(i.size[1] + 6 for i in prev)), (40, 30, 60)); y = 0
for i in prev: o.paste(i, (0, y)); y += i.size[1] + 6
o.save('w/fxbook42.png')
