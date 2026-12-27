"""V50 · python yuzey50.py → w/yuz50.webp : the seven surfaces everything modelled wears, 512 x 512 each, under each other: wood, stone, cloth, metal, leaf, hide, skin. Repeats both ways.
Grey 128 = the plain colour of the part. The grain runs along x. ASSET SLOT (surfaces 50)"""
import os, numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree
from yol50 import nz, sm, F; H_ = os.path.dirname(os.path.abspath(__file__)); N = 512; y, x = np.mgrid[0:N, 0:N].astype(F); P2 = 2 * np.pi; rd = np.random.default_rng(5)
def lit(h, k, amb=.45): gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; L = np.array((-.40, -.55, .73)); L /= np.linalg.norm(L); return amb + (1 - amb) * np.clip((-gx * L[0] - gy * L[1] + L[2]) / np.sqrt(gx * gx + gy * gy + 1), 0, 1) / L[2]
ao = lambda h, r, k: 1 - k * np.clip(nd.gaussian_filter(h, r, mode='wrap') - h, 0, 9)
def warp(g, u, v): return nd.map_coordinates(g, [v % N, u % N], order=1, mode='grid-wrap')
def wood():
    n1, n2, g = nz(N, N, 4, 1), nz(N, N, 9, 2), nz(N, N, 64, 3, 3); s = warp(g, x * 1 / 8 * 1.0 + 0, y + 7 * n1); s8 = warp(nz(N, N, 128, 4, 2), x / 16, y * 1 + 5 * n1 + 2 * n2)
    r = np.sin(P2 * (y / N * 9 + .55 * n1)) * .5; h = 1.0 * s + .8 * s8 + .8 * r   # long fibres and broad rings
    for cy, cx in ((120, 130), (380, 400)): d = np.hypot(((x - cx + 256) % N - 256) / 1.9, (y - cy + 256) % N - 256); w = np.exp(-(d / 26) ** 2); h = h * (1 - w) + w * (1.6 * np.cos(d * .75) - 1.0)
    cr = sm(1.3, 2.3, -s - .3 * s8); return lit(h, .20) * (1 + .055 * s + .05 * r) * (1 - .30 * cr) * (1 + .04 * n1)
def stone():
    P = rd.uniform(0, N, (60, 2)); Q = np.vstack([P + (a, b) for a in (-N, 0, N) for b in (-N, 0, N)]); n = [nz(N, N, c, 10 + i) for i, c in enumerate((4, 12, 34, 110))]; d, i = cKDTree(Q).query(np.stack([y + 9 * n[1] + 3 * n[2], x + 9 * np.roll(n[1], 90, 0) + 3 * np.roll(n[2], 50, 1)], -1).reshape(-1, 2), 2); i = i.reshape(N, N, 2) % 60; d = d.reshape(N, N, 2); e = d[..., 1] - d[..., 0]
    tl = rd.normal(0, 1, (60, 3)); h = tl[i[..., 0], 0] * 1.4 + 1.3 * n[1] + .9 * n[2] + .45 * n[3] + 2.4 * sm(0, 5, e) * .6; pit = sm(1.5, 2.4, n[2] * .7 + n[3] * .7); h -= 2.2 * pit; return lit(nd.gaussian_filter(h, .7, mode='wrap'), .19) * ao(h, 5, .06) * (1 + .05 * n[0] + .04 * n[1] + .03 * n[2] + .035 * tl[i[..., 0], 1]) * (1 - .16 * sm(4, 0, e) * sm(-.4, .8, n[0]))
def cloth():
    n1, n2 = nz(N, N, 4, 20), nz(N, N, 40, 21); c = 64; u, v = x / N * c, y / N * c; o = (np.floor(u) + np.floor(v)) % 2; a = [np.clip(np.cos((q % 1 - .5) * np.pi), 0, 1) for q in (u, v)]; h = np.where(o > 0, a[0] ** .6 * (.7 + .3 * a[1]), a[1] ** .6 * (.7 + .3 * a[0])); f = np.sin(P2 * (2 * x + y) / N + 1.6 * n1); h = h * 1.3 + 7 * f * .4; return lit(h, .20, .5) * (1 + .03 * n2 + .03 * n1) * (.90 + .13 * np.where(o > 0, a[0], a[1]))
def metal():
    n = [nz(N, N, c, 30 + i) for i, c in enumerate((5, 14, 60))]; P = np.array([((j + rd.uniform(.1, .9)) * N / 12, (i + rd.uniform(.1, .9)) * N / 12) for j in range(12) for i in range(12)]); Q = np.vstack([P + (a, b) for a in (-N, 0, N) for b in (-N, 0, N)]); d = cKDTree(Q).query(np.stack([y, x], -1).reshape(-1, 2), 1)[0].reshape(N, N); h = .0042 * d * d; s = warp(nz(N, N, 128, 34, 2), x / 16, y); L = lit(h * 1.0 + .10 * s, .42, .55); sc = np.zeros((N, N))
    for _ in range(26):
        a = rd.uniform(-.5, .5); cx, cy, l = rd.uniform(0, N), rd.uniform(0, N), rd.uniform(20, 70); dx, dy = (x - cx + 256) % N - 256, (y - cy + 256) % N - 256; u, v = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a); sc += np.exp(-(v / .8) ** 2) * sm(l, l * .5, abs(u)) * .16
    return L * (1 + .05 * n[0] + .04 * n[1] + .025 * s) * (1 - .14 * sm(1.0, 2.0, n[1] + .4 * n[2])) + sc * .6
def leaf():   # little leaves over one another
    im = np.full((N, N), .52, F); rows = sorted([(rd.uniform(0, 1), rd.uniform(0, N), rd.uniform(0, N), rd.uniform(0, P2), rd.uniform(17, 27)) for _ in range(1700)])
    for k, cy, cx, a, l in rows:
        R = int(l * 1.3) + 3; Y, X = np.arange(int(cy) - R, int(cy) + R) % N, np.arange(int(cx) - R, int(cx) + R) % N; W = np.ix_(Y, X); dy, dx = np.mgrid[-R:R, -R:R].astype(F); u, v = (dx * np.cos(a) + dy * np.sin(a)) / l, (-dx * np.sin(a) + dy * np.cos(a)) / l; w = .40 * np.clip(1 - u * u, 0, 1) ** .8 * (1 + .25 * u); m = sm(0, .06, w - abs(v)) * (abs(u) < 1); sh = sm(-.12, .10, .43 * np.clip(1 - ((u * l - 2) / l) ** 2, 0, 1) - abs(v - .10)) * (abs(u) < 1); im[W] *= 1 - .30 * sh * (1 - m)
        t = (.62 + .50 * k) * (1 + .17 * np.sign(v) * -np.cos(a) + .12 * u * np.cos(a) * 0 + rd.uniform(-.07, .07)) * (1 + .10 * np.sin(abs(v) * 40 - u * 16) * .4) * (1 - .22 * np.exp(-(v / .035) ** 2)); im[W] = im[W] * (1 - m) + t * m
    return im / im.mean()
def hide():   # short hair lying one way
    n1, n2 = nz(N, N, 5, 40), nz(N, N, 14, 41); s = warp(nz(N, N, 128, 42, 3), x / 6 * 1.0 // 1 * 0 + x / 8 + 3 * n2, y + 8 * n1 + 3 * n2); s2 = warp(nz(N, N, 64, 43, 3), x / 4, y + 9 * n1); tf = np.sin(P2 * (x / N * 7) + 2.2 * n1 + 1.8 * n2); h = .9 * s + .8 * s2 + .5 * tf; return lit(h, .16, .5) * (1 + .07 * s + .05 * s2 + .05 * tf)
def skin():   # a giant's bare skin: little plates of leather between fine creases, pores, a few deep folds
    n = [nz(N, N, c, 60 + i) for i, c in enumerate((3, 7, 22, 120))]; h = np.zeros((N, N), F)
    for m, w, sd in ((900, 1.0, 1), (220, 1.3, 2)):
        P = np.random.default_rng(sd).uniform(0, N, (m, 2)); Q = np.vstack([P + (a, b) for a in (-N, 0, N) for b in (-N, 0, N)]); d, _ = cKDTree(Q).query(np.stack([y + 7 * n[2] + 9 * n[1], x + 7 * n[1] - 6 * n[2]], -1), k=2); h += w * sm(0, 6, (d[..., 1] - d[..., 0]).astype(F))
    f = np.exp(-(np.abs(n[0] + .35 * n[1]) / .05) ** 2) * .9; h = h + .30 * n[3] + .35 * n[2] - f; return lit(nd.gaussian_filter(h, 1.0, mode='wrap'), .17) * (1 + .07 * n[0] + .06 * n[1]) * (1 - .10 * sm(.7, 1.8, n[2] + .5 * n[1]))
L = []
for f in (wood, stone, cloth, metal, leaf, hide, skin): g = f(); g = g / g.mean(); L.append(np.clip(g / 1.992, 0, 1)); print(f.__name__, round(float(g.std()), 3), round(float(g.min()), 2), round(float(g.max()), 2))
A = np.vstack(L); I = Image.fromarray((A * 255 + .5).astype('uint8')).convert('RGB'); I.save(H_ + '/w/yuz50.webp', quality=72, method=6); I.save(H_ + '/w/yuz50.png'); print(os.path.getsize(H_ + '/w/yuz50.webp') // 1024, 'KB')
