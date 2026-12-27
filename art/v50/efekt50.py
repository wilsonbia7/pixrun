"""V50 · the drawn blows and what the road throws up, soft and fine: python efekt50.py → w/efekt50.json. The choreography is that of v42/fxbook42.py and v46/etki46.py;
every strip is a sheet of 4 x 3 frames, red = heat (dark smoke .. white fire), alpha = how thick. ASSET SLOT (FXB38)"""
import os, io, json, base64, math, numpy as np; from PIL import Image; from scipy.ndimage import map_coordinates, gaussian_filter
H0 = os.path.dirname(os.path.abspath(__file__)); F = 12; ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def noise(x, y, c, sd):
    g = np.random.default_rng(sd).random((64, 64)); return map_coordinates(g, [(y / c) % 64, (x / c) % 64], order=1, mode='grid-wrap')
def fbm(x, y, c, sd): n = noise(x, y, c, sd); return .46 * noise(x, y, c, sd) + .27 * noise(x, y, c / 2.1, sd + 1) + .17 * noise(x, y, c / 4.3, sd + 2) + .10 * noise(x, y, c / 8.7, sd + 3)
class Fr:   # one frame in the old picture's measure, k dots to a unit
    def __init__(s, H, W, k): s.H, s.W, s.k = H, W, k; s.y, s.x = (np.mgrid[0:int(H * k), 0:int(W * k)].astype(float) + .5) / k; s.v = np.zeros(s.x.shape); s.a = np.zeros(s.x.shape)
    def put(s, sl, v, a): s.v[sl] = s.v[sl] * (1 - a) + v * a; s.a[sl] = s.a[sl] + (1 - s.a[sl]) * a
    def sl(s, x0, y0, x1, y1): k = s.k; a, b, c, d = max(0, int(y0 * k)), min(s.v.shape[0], int(y1 * k) + 1), max(0, int(x0 * k)), min(s.v.shape[1], int(x1 * k) + 1); return (slice(a, b), slice(c, d)) if b > a and d > c else None
    def puff(s, cx, cy, r, heat, age, sd, thick=.95, sq=1.):
        if r < 1.: return
        q = s.sl(cx - r * 1.5, cy - r * 1.5, cx + r * 1.5, cy + r * 1.5)
        if not q: return
        x, y = s.x[q], s.y[q]; c = max(6., r * 1.05); n = fbm(x + sd * 7.3 - cx * .55, y + sd * 3.1 - cy * .55 + age * r * .5, c, 5 + sd % 7) - .5; dx, dy = (x - cx) / r, (y - cy) / (r * sq); d = np.hypot(dx, dy) - n * (.95 + .35 * age); z = np.sqrt(np.clip(1 - d * d, 0, 1)); l = -dx * .50 - dy * .62 + z * .55 + n * 1.25
        a = (1 - ss(.72 - .25 * age, 1.02, d)) * thick; tear = ss(.0, .30, n + .62 - max(0, age - .40) * 1.55); a = a * tear; v = .10 + .16 * z + heat * (.55 + .30 * z) + l * .27; v = v - .16 * ss(.55, 1.0, d) * (1 - heat * .6); s.put(q, np.clip(v, .02, 1), a)
    def dot(s, x, y, r, v, tx=0., ty=0.):   # a thrown bit with its short trail
        for i in range(5 if tx or ty else 1):
            X, Y, R = x - tx * i * .25, y - ty * i * .25, r * (1 - .16 * i); q = s.sl(X - R * 2, Y - R * 2, X + R * 2, Y + R * 2)
            if q: d = np.hypot(s.x[q] - X, s.y[q] - Y) / R; s.put(q, v * (1 - .12 * i) - .10 * np.clip((s.y[q] - Y) / R, -1, 1), (1 - ss(.62, 1.1, d)) * (1 - .2 * i))
    def ray(s, cx, cy, a, r0, r1, w, v):
        x, y = s.x - cx, cy - s.y; al, pe = x * math.cos(a) + y * math.sin(a), np.abs(-x * math.sin(a) + y * math.cos(a)); t = np.clip((al - r0) / max(1e-3, r1 - r0), 0, 1); wd = np.maximum(.01, w * np.minimum(1, t * 5 + .15) * (1 - t) ** .8); e = pe / wd; m = (1 - ss(.35, 1.0, e)) * (al > r0) * (al < r1); s.put(np.s_[:, :], np.clip(v * (1 - .22 * e * e) * (1 - .18 * t), 0, 1), m)
def burst(k):
    N = 192; O = []; r = np.random.default_rng(12); G = N - 8; cx, cy = N / 2, G - 34
    B = [(np.pi * (.5 + s * r.uniform(.02, .60)), r.uniform(.62, 1.06), r.uniform(5, 13), r.uniform(.62, 1)) for s in (-1, 1) for _ in range(21)] + [(np.pi * r.uniform(.12, .88), r.uniform(.15, .55), r.uniform(9, 16), r.uniform(.42, .62)) for _ in range(12)]
    T = [(np.pi * (.5 + (i - 6) * .098 + r.uniform(-.03, .03)), r.uniform(.72, 1.0) * (1 if i % 2 == 0 else .70), r.uniform(8, 13)) for i in range(13)]; J = [(np.pi * r.uniform(.08, .92), r.uniform(.6, 1.25), r.integers(2, 5)) for _ in range(44)]
    for f in range(F):
        u = (f + .6) / F; o = 1 - (1 - u) ** 2.8; q = Fr(N, N, k)
        for i, (a, d, R, e) in enumerate(sorted(B, key=lambda p: -p[1])):
            t = u / (e * 1.06)
            if t >= 1 or u < .06: continue
            q.puff(cx + np.cos(a) * d * 84 * (.30 + .70 * o), cy - np.sin(a) * d * 104 * (.25 + .75 * o) - 10 * u, R * 1.75 * np.sin(np.pi * min(1, t * .92 + .08) ** .62) ** .6, np.clip(1.10 - 1.75 * u + (.35 if d < .56 else 0), 0, 1), max(0, t - .2) / .8, i)
        if u < .50:
            Lr = 96 * (1 - (1 - min(1, u * 3)) ** 2); s0 = Lr * max(0, (u - .16) / .34) ** .9
            for a, l, w in T: q.ray(cx, cy, a, s0 * l, Lr * l, w * (1 - .8 * u), 1.0)
        if u < .26: d = np.hypot(q.x - cx, (q.y - cy + 6) * 1.25) / (30 + 60 * u) + .20 * (fbm(q.x, q.y, 14, 9) - .5); q.put(np.s_[:, :], 1 - .22 * np.clip(d, 0, 1) ** 2, (1 - ss(.55, 1.05, d)) * (1 - ss(.16, .27, u)))
        for a, v, s in J:
            X = cx + np.cos(a) * v * 92 * o; Y = cy - (np.sin(a) * v * 128 * u * 1.5 - 120 * u * u)
            if u > .08 and Y < G - 2: q.dot(X, Y, s * .62 * (1 - .35 * u), 1. if u < .4 else .75 if u < .65 else .32, np.cos(a) * v * 10 * (1 - u), -(np.sin(a) * v * 16 - 20 * u))
        q.a *= 1 - ss(G - 6, G + 4, q.y); O.append(q)
    return O
def wave(k):
    W, H = 320, 80; O = []; r = np.random.default_rng(8); G = H - 4; B = sorted([(r.uniform(.45, 1.08), r.uniform(.1, 1), r.uniform(.6, 1.1), r.uniform(.72, 1), s) for s in (-1, 1) for _ in range(19)], key=lambda b: -b[1])
    for f in range(F):
        u = (f + .6) / F; o = 1 - (1 - u) ** 2.2; q = Fr(H, W, k)
        for i, (c, h, z, e, s) in enumerate(B):
            if u < e: q.puff(W / 2 + s * (10 + 134 * o * c), G - 4 - h * 44 * np.sin(np.pi * min(1, u * 1.1) ** .7) * (c * .8 + .2), 19 * z * np.sin(np.pi * min(1, u / e) ** .6), np.clip(.55 - 1.0 * u, 0, 1), max(0, u / e - .15), i, .9)
        q.a *= 1 - ss(G - 5, G + 3, q.y); O.append(q)
    return O
def star(k):
    N = 128; O = []; r = np.random.default_rng(5); T = [(i * np.pi / 6 + r.uniform(-.13, .13), (1 if i % 3 == 0 else .52 if i % 3 == 1 else .70) * r.uniform(.88, 1.0), 9.5 if i % 3 == 0 else 6) for i in range(12)]
    for f in range(F):
        u = (f + .7) / F; q = Fr(N, N, k); o = 1 - (1 - min(1, u * 1.7)) ** 2.4; ho = max(0, (u - .30) / .70) ** .8; x, y = q.x - 64, q.y - 64; R = np.hypot(x, y)
        if u < .6: q.put(np.s_[:, :], np.full(R.shape, .62), .42 * np.exp(-(R / (16 + 40 * u)) ** 2) * (1 - u / .6))
        if u > .1: rr = 58 * o; q.put(np.s_[:, :], np.full(R.shape, .78), np.exp(-((R - rr) / (2.6 * (1.1 - u))) ** 2) * .65 * (1 - u))
        for c, l, w in T: L = 61 * l * (.25 + .75 * o); q.ray(64, 64, c, L * ho * .98, L, w * (1 - .75 * u), 1.05 - .30 * u)
        co = 17 * np.sin(np.pi * min(1, u * 1.6 + .25)) if u < .47 else 0
        if co > 1: q.put(np.s_[:, :], 1.0, 1 - ss(.6, 1.25, (R + 1.6 * np.sin(np.arctan2(y, x) * 6 + 1)) / co))
        O.append(q)
    return O
def kick(k):
    H, W = 56, 72; r = np.random.default_rng(4); K = [(a, (1, .55, .8)[i % 3], r.uniform(0, .16)) for i, a in enumerate((0, -.5, .55, -1.05, 1.1, -.2, .25, -1.4, 1.35))]; J = [(r.uniform(-1, 1), r.uniform(.6, 1.2), r.integers(2, 4)) for _ in range(14)]; O = []
    for f in range(F):
        u = (f + .7) / F; q = Fr(H, W, k)
        for i, (a, l, d) in enumerate(K): t = np.clip((u - d) / (1 - d), 0, 1); e = 1 - (1 - t) ** 2.2; q.puff(W / 2 + np.sin(a) * 27 * e * (l + .25), H - 5 - np.cos(a) * 34 * e * l, (3 + 9.5 * (1.1 - .32 * abs(a)) * min(1, t * 4)) * (1 - .55 * t ** 1.6), .32 * (1 - t), min(1, t * (1.02 + .18 * abs(a))), i, .85, .9)
        for a, v, s in J:
            if u < .9: q.dot(W / 2 + a * 32 * u, H - 4 - (v * 78 * u - 62 * u * u), s * .42 * (1 - .4 * u), .62 if u < .4 else .42)
        O.append(q)
    return O
def spray(k):
    H, W = 88, 176; r = np.random.default_rng(8); K = [((-1) ** i, r.random(), r.uniform(.25, 1), r.uniform(.6, 1.1)) for i in range(26)]; J = [((-1) ** i, r.random(), r.uniform(.4, 1.1), r.integers(2, 4)) for i in range(26)]; O = []
    for f in range(F):
        q = Fr(H, W, k)
        for i, (s, p, h, z) in enumerate(K): t = (f / F + p) % 1; e = 1 - (1 - t) ** 1.6; q.puff(W / 2 + s * (13 + 64 * e * (.55 + .45 * z)), H - 4 - h * 46 * np.sin(min(1, t * 1.15) * 1.9), (4 + 12 * z * min(1, t * 3.4)) * (1 - .4 * t), .22 * (1 - t), t * .98, i, .82, .9)
        for s, p, h, z in J: t = (f / F + p) % 1; q.dot(W / 2 + s * (14 + 74 * t), H - 4 - (h * 118 * t - 104 * t * t), z * .45 * (1 - .4 * t), .60)
        O.append(q)
    return O
def skid(k):
    H, W = 72, 176; r = np.random.default_rng(12); K = [(r.random(), r.uniform(.1, 1), r.uniform(.5, 1), r.uniform(0, .2)) for _ in range(24)]; J = [(r.uniform(.3, 1.1), r.uniform(.4, 1.1), r.integers(2, 5)) for _ in range(24)]; O = []
    for f in range(F):
        u = (f + .6) / F; q = Fr(H, W, k)
        for i, (a, h, s, d) in enumerate(K): t = np.clip((u - d) / (1 - d), 0, 1); e = 1 - (1 - t) ** 2.6; q.puff(W - 22 - a * 126 * e, H - 4 - h * (12 + 30 * a) * e, (3 + 14 * s * min(1, t * 5)) * (1 - .5 * t ** 1.6), .26 * (1 - t), t, i, .85, .9)
        for a, v, s in J:
            if u < .92: q.dot(W - 24 - a * 158 * u, H - 4 - (v * 104 * u - 92 * u * u), s * .40 * (1 - .4 * u), .60 if u < .4 else .42)
        O.append(q)
    return O
def drop(k):
    H, W = 96, 88; r = np.random.default_rng(21); J = [(a + r.uniform(-.06, .06), r.uniform(.7, 1.15), r.integers(3, 6)) for a in np.linspace(-1, 1, 21)]; O = []
    for f in range(F):
        u = (f + .6) / F; q = Fr(H, W, k); x, y = q.x - W / 2, H - q.y; R = 8 + 30 * (1 - (1 - u) ** 2); d = np.hypot(x / R, (y - 9) / (R * .26)); t = .20 * (1 - u) + .05; q.put(np.s_[:, :], np.where(y > 9, .50, .78), np.exp(-((d - 1) / t) ** 2) * (.9 - .5 * u)); q.put(np.s_[:, :], .45, .30 * (1 - ss(.7, 1.0, d)) * (1 - u))
        if u < .7:
            for i, a in enumerate(np.linspace(-1, 1, 13)):
                hh = (28 + 26 * ((i * 5) % 4) / 3) * np.sin(min(1, u / .7) * np.pi) * (1.05 - .35 * abs(a)); X0 = a * R * .92; v = np.clip((y - 8) / max(hh, 1), 0, 1); X = X0 + a * 13 * v * v + .8 * np.sin(y * .5 + i); wd = 3.2 * (1 - v) ** .6 * (1 - u * .8) + .6; e = np.abs(x - X) / wd; m = (1 - ss(.55, 1.05, e)) * (y > 7) * (y < 8 + hh); q.put(np.s_[:, :], np.clip(.42 + .5 * ss(.4, .9, e) + .25 * v, 0, 1), m * .82)
        for a, v, s in J:
            t = u * 1.12; Y = 9 + v * 165 * t - 158 * t * t
            if Y > 6: q.dot(W / 2 + a * 40 * t, H - Y, max(1.1, s * .5 - u * 1.4), .92, a * 3, -(v * 13 - 26 * t) * .5)
        O.append(q)
    return O
def chip(k):
    H, W = 88, 88; r = np.random.default_rng(33); J = [(r.uniform(-1.25, 1.25), r.uniform(.45, 1.15), r.uniform(.6, 1.2)) for _ in range(24)]; O = []
    for f in range(F):
        u = (f + .5) / F; q = Fr(H, W, k)
        for a, v, s in J:
            if u > .55 + .32 * s: continue
            P = [(W / 2 + np.sin(a) * v * 62 * t, H - 4 - (np.cos(a) * v * 128 * t - 96 * t * t)) for t in (max(0, u - i * .012 * s) for i in range(10))]
            for i in range(9, -1, -1): q.dot(P[i][0], P[i][1], (1.25 - .09 * i) * (1.1 - .5 * u), 1 - .055 * i)
        O.append(q)
    return O
import sys; from multiprocessing import Pool
JB = dict(burst=(burst, 2., 82), wave=(wave, 2., 78), star=(star, 2., 86), kick=(kick, 3., 80), spray=(spray, 2.4, 78), skid=(skid, 2.4, 78), drop=(drop, 2.8, 84), chip=(chip, 2.6, 86))
def run(n):
    f, k, ql = JB[n]; O = f(k); h, w = O[0].v.shape; w4, h4 = (w + 3) // 4 * 4, (h + 3) // 4 * 4; S = np.zeros((h4 * 3, w4 * 4, 4))
    for i, q in enumerate(O):
        a = np.clip(q.a, 0, 1); e = np.ones_like(a); g = 3; e[:, :g] = 0; e[:, -g:] = 0; e[:g] = 0; a = a * gaussian_filter(e, 1.5); y, x = i // 4 * h4, i % 4 * w4; v = np.where(a > .02, q.v, .4); S[y:y + h, x:x + w, :3] = np.clip(v, 0, 1)[..., None]; S[y:y + h, x:x + w, 3] = a
    im = Image.fromarray((S * 255).astype('uint8'), 'RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=ql - 14, alpha_quality=80, method=6); return n, im, base64.b64encode(b.getvalue()).decode()
if __name__ == '__main__':
    R = {}; V = []
    with Pool(3) as p:
        for n, im, b in p.imap(run, sorted(JB, key=lambda n: n != 'burst')): R[n] = b; V.append((n, im)); print(n, im.size, len(b) // 1024, 'KB', flush=True)
    json.dump(R, open(H0 + '/w/efekt50.json', 'w')); P = np.array([[.16, .05, .17], [.55, .13, .16], [.95, .45, .16], [1, .86, .45], [1, 1, .92]]); o = Image.new('RGB', (2 * 1000, 4 * 560), (52, 44, 78))
    for j, (n, im) in enumerate(V):
        a = np.array(im).astype(float) / 255; t = a[..., 0] * 4; i = np.clip(t.astype(int), 0, 3); c = P[i] + (P[i + 1] - P[i]) * (t - i)[..., None]; q = Image.fromarray((np.dstack([c, a[..., 3]]) * 255).astype('uint8'), 'RGBA'); q.thumbnail((990, 550), 1); o.paste(q, (j % 2 * 1000, j // 2 * 560), q)
    o.save(os.environ.get('OUT', '/tmp') + '/efekt50.png')
