"""V45 · the cloth of the capes and of the three outfits, set pixel by pixel: python pel45.py → w/pel45.json (128 x 176, top = shoulders). ASSET SLOT (cape cloth)"""
import os, io, json, base64, math, numpy as np; from PIL import Image
H_ = os.path.dirname(os.path.abspath(__file__)); W, H = 128, 176; hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float); ram = lambda s: np.array([hx(q) for q in s.split()])
Y, X = np.mgrid[0:H, 0:W].astype(float); rng = np.random.default_rng(5)
def vn(sx, sy, sd):
    g = np.random.default_rng(sd).random((int(H / sy) + 3, int(W / sx) + 3)); y, x = Y / sy, X / sx; a, b = y.astype(int), x.astype(int); u, v = y - a, x - b; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); return (g[a, b] * (1 - v) + g[a, b + 1] * v) * (1 - u) + (g[a + 1, b] * (1 - v) + g[a + 1, b + 1] * v) * u
def folds(k=5, sd=1): t = Y / H; return .5 + .34 * np.sin(X / W * k * 2 * math.pi + 1.4 * np.sin(t * 2.2 + sd) + sd) * (.35 + .65 * t) + .16 * (vn(18, 60, sd) - .5)
def lay(rp, v): return ram(rp)[np.clip((v * len(rp.split())).astype(int), 0, len(rp.split()) - 1)]
def torn(d, sd, n=9): r = vn(W / n, 400, sd)[0] * .7 + vn(5, 400, sd + 1)[0] * .3; return Y < H - 2 - d * r
RED = '2a0a22 56102a 8c1a30 c03034 e25a3c'; GOLD = '743020 b4601e e69a26 fcca44 ffec8a'
def fig(I, pts, c):
    for x, y in pts:
        if 0 <= int(y) < H and 0 <= int(x) < W: I[int(y), int(x)] = c
def disc(cx, cy, r): return (X - cx) ** 2 + (Y - cy) ** 2 < r * r
def star(I, x, y, s, c=(255, 255, 255)): [fig(I, [(x + d, y), (x - d, y), (x, y + d), (x, y - d)], c) for d in range(s + 1)]
def pel0(): v = folds(4, 1); I = lay('54403e 846a58 b09676 d0ba94 e2cfa8', v * .8 + .16 * vn(3, 3, 4)); p = (abs(X - 88) < 13) & (abs(Y - 112) < 14); I[p] = lay('40201e 683626 965432 bc7a44', v + .1)[p]; e = p & ~((abs(X - 88) < 11) & (abs(Y - 112) < 12)) & ((X + Y) % 4 < 2); I[e] = hx('ecdcb8'); A = torn(16, 3); h = Y > H - 30; I[h] = lay('40201e 683626 965432', v)[h]; s = (abs(Y - (H - 30)) < 1) & (X % 6 < 3); I[s] = hx('ecdcb8'); return I, A
def fur(rp, sd, L=9): n = vn(2.4, L, sd) * .6 + vn(6, 22, sd + 1) * .4; return lay(rp, np.clip(n * 1.25 - .12 + .15 * (folds(4, sd) - .5), 0, .999))
def pel1(): I = fur('16121e 2c2632 463e4a 686066 908a88 b4aea4', 7); d = np.exp(-((X - 64 + 5 * np.sin(Y / 17)) / 11) ** 2); I = I * (1 - .55 * d)[..., None] + hx('1a1424') * (.55 * d)[..., None]; b = np.exp(-((abs(X - 64) - 58) / 9) ** 2); I = I * (1 - .5 * b)[..., None] + hx('d8d0c0') * (.5 * b)[..., None]; w = 58 - 14 * np.sin(np.clip((Y - 60) / 100, 0, 1) * math.pi) + 6 * (vn(400, 5, 9) - .5); A = (abs(X - 64) < w) & (torn(26, 8, 6) | (abs(X - 64) < 9 - (Y - 150) * .12)); paw = (Y > 150) & (abs(abs(X - 64) - 48) < 10) & (Y < 170); A |= paw; return I, A
def pel2():
    v = folds(5, 2); I = lay('0a0a26 101440 1a2260 263488 3a52b0', v * .8 + .1 * (1 - Y / H)); m = disc(64, 46, 17) & ~disc(71, 41, 15); I[m] = lay('96a2bc c4d0dc ecf4f4 ffffff', 1 - (Y - 28) / 40)[m]; q = np.random.default_rng(12)
    for i in range(46): x, y = q.integers(6, 122), q.integers(8, 150); star(I, x, y, int(q.random() > .72) + int(q.random() > .93), hx(['c8d8ff', '8ab0f0', 'ffffff'][i % 3]))
    C = [(26, 92), (44, 82), (58, 96), (80, 90), (98, 104), (92, 124), (70, 120)]; [fig(I, [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 40)[::2]], hx('6a88d0')) for a, b in zip(C, C[1:])]; [star(I, *c, 2) for c in C]; h = Y > H - 12; I[h] = lay('3a3e62 96a2bc ecf4f4', folds(8, 3))[h]; z = (abs(Y - (H - 17) - 2.4 * np.sin(X / 3.2)) < 1); I[z] = hx('c4d0dc'); return I, torn(4, 2)
def pel3():
    I = np.zeros((H, W, 3)); A = np.zeros((H, W), bool); R = 11
    for r in range(R - 1, -1, -1):
        t = r / (R - 1); y0 = 2 + r * 14; n = 9 - int(t * 2); w = W / n; c = ['56102a 8c1a30 c03034', '8c1a30 c03034 e25a3c', 'c03034 e25a3c f69044', 'b4601e e69a26 fcca44'][min(3, int(t * 4))]
        for i in range(-1, n + 1):
            cx = (i + .5 + .5 * (r % 2)) * w; L = 26 + 10 * t; d = (Y - y0) / L; hw = w * .56 * np.sqrt(np.clip(1 - np.clip((d - .45) / .55, 0, 1) ** 2, 0, 1)); m = (abs(X - cx) < hw) & (d >= -.05) & (d < 1); s = np.clip(.75 - abs(X - cx) / w * .9 - .25 * d + .12 * ((X + Y * 2) % 5 < 1), 0, .99); I[m] = lay(c, s)[m]; A |= m; I[m & (abs(X - cx) < .7)] = hx('ffd070'); tip = m & (d > .84); I[tip] = hx('ffe68a' if r % 2 else 'fcb040')
            if r > 6 and i % 2: e = m & disc(cx, y0 + L * .62, 4); I[e] = hx('ffd84a'); e = m & disc(cx, y0 + L * .62, 2); I[e] = hx('2a5aa8')
    return I, A
def alb(): v = folds(6, 4); I = lay('24041e 4c0828 7c1030 ac1c34 d8343c', v); q = np.random.default_rng(3); [fig(I, [(x + 4 * math.sin(y / 23 + x) + dx, y) for y in range(0, int(110 + 60 * q.random())) for dx in ((0, 1) if q.random() > .3 else (0,))], hx('120a18')) for x in q.uniform(26, 102, 26)]; return I, torn(44, 6, 11)
def kis():
    I = fur('8a96b8 b0bad0 d0d8e4 e8eef4 ffffff', 21, 10); b = (Y > 104) & (Y < 134); v = folds(5, 5); I[b] = lay('18205a 22408a 3066b8 4e98dc', v)[b]; [I.__setitem__((abs(Y - y) < 1.2), hx('d8e8f4')) for y in (106, 132)]
    for k in range(5):
        cx = 13 + 25.5 * k
        for a in range(6): c, s = math.cos(a * math.pi / 3), math.sin(a * math.pi / 3); fig(I, [(cx + c * r, 119 + s * r) for r in np.arange(0, 9, .5)] + [(cx + c * 6 + math.cos(a * math.pi / 3 + u) * r, 119 + s * 6 + math.sin(a * math.pi / 3 + u) * r) for u in (.9, -.9) for r in (1, 2, 3)], hx('ffffff'))
    return I, torn(9, 4, 14)
def kul():
    v = folds(5, 6); I = lay('0c060e 1a1420 2a2230 3e3444 584c5a', v * .75 + .2 * vn(5, 5, 8)); r = vn(W / 8, 400, 14)[0] * 62 + vn(6, 400, 15)[0] * 24; e = H - 2 - r; A = Y < e; d = e - Y; n = vn(5, 5, 19); I[(d < 5 + 5 * n)] = hx('8a2018'); I[(d < 3.2 + 3 * n)] = hx('e2501e'); I[d < 1.8] = hx('ffc050'); q = np.random.default_rng(8)
    for i in range(7): cx, cy, R = q.integers(14, 114), q.integers(46, 110), q.uniform(3, 7); w = np.hypot(X - cx, (Y - cy) * .7) + 2.5 * (vn(4, 4, 30 + i) - .5); A &= ~(w < R); I[(w >= R) & (w < R + 1.4)] = hx('ffb040'); I[(w >= R + 1.4) & (w < R + 3)] = hx('c03a1c')
    c = abs((vn(20, 30, 40) - .5)) < .012; I[c & (d > 14)] = hx('b83418'); return I, A
def toren():
    v = folds(5, 7); I = lay('56102a 8c1a30 b82834 d84040', v); G = lay('b4601e e69a26 fcca44 ffec8a', np.clip(v * .7 + .3, 0, .99)); g = np.zeros((H, W), bool); g |= (X < 7) | (X > W - 8) | (Y > H - 9); g |= ((X > 11) & (X < 13)) | ((X > W - 14) & (X < W - 12)) | ((Y > H - 15) & (Y < H - 13)); wv = abs(Y - (H - 24) - 4 * np.sin(X / 5.1)) < 1.3; g |= wv & (X > 14) & (X < W - 15)
    x, y = abs(X - 63.5), Y; g |= (x < 2.2) & (y > 34) & (y < 132); g |= (x < 13 - (132 - y) * .8) & (y > 120) & (y < 132)
    for k, (y0, L) in enumerate(((112, 36), (94, 42), (76, 38), (58, 28), (44, 16))): t = np.clip(x / L, 0, 1); c = y0 - 20 * t ** .7 + 9 * np.clip(t - .7, 0, 1) * 3; g |= (abs(y - c) < 1.4) & (x < L); [g.__ior__((x - L * q) ** 2 + (y - (y0 - 20 * q ** .7 - 5)) ** 2 < 8) for q in (.35, .62)]; g |= (x - L) ** 2 + (y - (y0 - 20 + 8)) ** 2 < 10
    s = disc(63.5, 24, 9); g |= s; g |= (abs(np.hypot(X - 63.5, Y - 24) - 13) < 1) & ((np.arctan2(Y - 24, X - 63.5) * 6 / math.pi % 1) < .5); I[g] = G[g]; o = np.roll(g, 1, 0) & ~g; I[o] = I[o] * .45; I[disc(63.5, 24, 4)] = hx('56d0aa'); A = torn(0, 1); fr = Y > H - 6; A &= ~(fr & (X % 4 > 2)); return I, A
if __name__ == '__main__':
    O = {}; S = []
    for k, f in dict(pelerin0=pel0, pelerin1=pel1, pelerin2=pel2, pelerin3=pel3, pgalbasti=alb, kis=kis, kul=kul, toren=toren).items():
        I, A = f(); I = np.clip(I * (.80 + .20 * np.clip(1.3 - Y / H * .5, 0, 1))[..., None], 0, 255); m = Image.fromarray(np.dstack([I, A * 255.]).astype('uint8')); S.append(m); b = io.BytesIO(); m.save(b, 'WEBP', lossless=True, method=6); O[k] = base64.b64encode(b.getvalue()).decode()
    json.dump(O, open(H_ + '/w/pel45.json', 'w')); print({k: len(v) // 1024 for k, v in O.items()}); T = Image.new('RGB', (8 * 260, 360), (60, 60, 80)); [T.paste(m.resize((256, 352), 0), (i * 260, 4), m.resize((256, 352), 0)) for i, m in enumerate(S)]; T.save(H_ + '/w/pel45.png')
