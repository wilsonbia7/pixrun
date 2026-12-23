"""The big blows as pixel art: python3 fxbook.py → ../../scripts/v38fxart.js. Three strips of 8 frames, grey = heat (0 clear, 1..5 from smoke to white):
burst (96x96: earth and fire thrown up), wave (160x40: a wall of dust running outwards both ways), star (64x64: the flash of a hit)."""
import numpy as np, base64, io; from PIL import Image
rg = np.random.default_rng(7)
def noise(h, w, c, seed):
    r = np.random.default_rng(seed); g = r.random((h // c + 3, w // c + 3)); y, x = np.mgrid[0:h, 0:w] / c; i, j = y.astype(int), x.astype(int); f, g_ = y - i, x - j; f = f * f * (3 - 2 * f); g_ = g_ * g_ * (3 - 2 * g_); return (g[i, j] * (1 - g_) + g[i, j + 1] * g_) * (1 - f) + (g[i + 1, j] * (1 - g_) + g[i + 1, j + 1] * g_) * f
def lev(v, a): q = np.clip(np.floor(v * 5) + 1, 1, 5); q[~a] = 0; return q
def clean(q):
    m = q > 0; n = sum(np.roll(m, s, a) for s, a in ((1, 0), (-1, 0), (1, 1), (-1, 1))); q = q.copy(); q[m & (n == 0)] = 0; return q
F = 8
def burst():
    N = 96; O = []; r = np.random.default_rng(3); B = [(r.uniform(-1, 1), r.uniform(.25, 1), r.uniform(.6, 1.15), r.uniform(0, .25)) for _ in range(26)]; J = [(r.uniform(-1.2, 1.2), r.uniform(.7, 1.25), r.integers(1, 3)) for _ in range(34)]; y, x = np.mgrid[0:N, 0:N].astype(float); y = N - 4 - y; x = x - N / 2 + .5
    for f in range(F):
        u = (f + .6) / F; e = 1 - (1 - u) ** 2.4; H = np.zeros((N, N)); A = np.zeros((N, N), bool); n = noise(N, N, 9, 20 + f // 2) * .6 + noise(N, N, 4, 40 + f) * .4
        for a, h, s, d in B:
            k = max(0, min(1, (u - d) / (1 - d))); ek = 1 - (1 - k) ** 2; cx = a * 30 * ek; cy = h * 62 * ek * (1 - abs(a) * .35); R = (5 + 14 * s * np.sin(min(1, k * 1.5 + .12) * np.pi * .62)) * (1 - .55 * max(0, u - .55) / .45)
            if k <= 0: continue
            D = np.hypot(x - cx, (y - cy) * 1.05) / R + (n - .5) * (.55 + .7 * u); A |= D < 1; H = np.maximum(H, (1 - D) * (1.25 - u * 1.15) * (1.1 - .45 * h) + (.10 if u < .6 else 0) + np.clip((y - cy) / R, -1, 1) * .10)
        A &= ~((u > .5) & (n < (u - .5) * 1.05)); A &= y > -2; q = lev(np.clip(H * 1.15, 0, .99), A)
        for a, v, s in J:   # stones thrown out
            t = u * 1.15; X = a * 44 * t + N / 2; Y = N - 6 - (v * 118 * t - 86 * t * t)
            if 0 < Y < N - 3 and 0 < X < N - 3: q[int(Y):int(Y) + s, int(X):int(X) + s] = 5 if u < .35 else 2 if u < .7 else 1
        O.append(clean(q))
    return np.concatenate(O, 1)
def wave():
    W, H = 160, 40; O = []; y, x = np.mgrid[0:H, 0:W].astype(float); y = H - 2 - y; x = np.abs(x - W / 2 + .5)
    for f in range(F):
        u = (f + .7) / F; e = 1 - (1 - u) ** 2; n = noise(H, W, 8, 60 + f // 2) * .6 + noise(H, W, 4, 80 + f) * .4; c = 6 + 66 * e; h = (10 + 20 * np.sin(min(1, u * 1.6) * np.pi / 2)) * (1 - .6 * u); w = 9 + 12 * u
        D = np.hypot((x - c) / w, (y - h * .30) / h) + (n - .5) * (.8 + .5 * u); tail = (x < c) & (y < h * .42 * (n * 1.5) * np.clip((x / c - .25) * 1.5, 0, 1)); A = (D < 1) | tail; A &= ~((u > .5) & (n < (u - .5) * 1.1)); v = np.where(D < 1, (1 - D) * .9 + y / h * .22, .1) * (1.1 - .75 * u); O.append(clean(lev(np.clip(v, 0, .99), A)))
    return np.concatenate(O, 1)
def star():
    N = 64; O = []; y, x = np.mgrid[0:N, 0:N].astype(float); y -= N / 2 - .5; x -= N / 2 - .5; a = np.arctan2(y, x); r = np.hypot(x, y); K = [(rg.uniform(0, 6.28), rg.uniform(.55, 1)) for _ in range(9)]
    for f in range(F):
        u = (f + .5) / F; A = np.zeros((N, N), bool); H = np.zeros((N, N))
        for q, l in K: d = np.abs((a - q + np.pi) % (2 * np.pi) - np.pi); L = 31 * l * (1 - (1 - min(1, u * 1.9)) ** 2); r0 = 31 * l * max(0, u * 1.35 - .35); w = .34 * (1 - u) * (1 - np.clip(r / max(L, 1), 0, 1)) + .02; m = (d < w) & (r < L) & (r > r0); A |= m; H = np.maximum(H, np.where(m, 1 - r / max(L, 1) * .7 - u * .35, 0))
        c = 11 * np.sin(min(1, u * 1.7) * np.pi); m = r < c; A |= m; H = np.where(m, 1.0, H); O.append(clean(lev(np.clip(H, 0, .99), A)))
    return np.concatenate(O, 1)
S = []; prev = []
for n, f in (('burst', burst), ('wave', wave), ('star', star)):
    q = f(); im = Image.fromarray((q * 51).astype('uint8')).convert('RGB'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); S.append("%s: '%s'" % (n, base64.b64encode(b.getvalue()).decode())); print(n, im.size, len(b.getvalue())); prev.append(im)
open('../../scripts/v38fxart.js', 'w').write("/* ===== V38 · blows drawn as pixels: made by art/v38/fxbook.py. ASSET SLOT: FXB38 = strips of 8 frames, grey steps = heat ===== */\nconst FXB38 = { " + ',\n  '.join(S) + ' };\n')
W = max(i.size[0] for i in prev); o = Image.new('RGB', (W, sum(i.size[1] + 6 for i in prev)), (40, 30, 60)); y = 0
for i in prev: o.paste(i, (0, y)); y += i.size[1] + 6
o.save('w/fxbook.png')
