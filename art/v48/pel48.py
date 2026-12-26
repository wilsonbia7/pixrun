"""V48 · the cloth of the new capes: python pel48.py → e/pel48.json (128 x 176, top = shoulders). ASSET SLOT (cape cloth, second line)"""
import os, sys; H0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H0 + '/../v45'); from pel45 import *
def pelerin1b():
    I = fur('140c10 2a1a1a 44302a 5e463a 7c604c 9a7c62', 11, 12); d = np.exp(-((X - 64 + 4 * np.sin(Y / 14)) / 15) ** 2); I = I * (1 - .45 * d)[..., None] + hx('0e080c') * (.45 * d)[..., None]
    for s in (-1, 1):
        for i in range(4): x = 64 + s * (40 + i * 5); t = (Y - 146) / 20; m = (abs(X - x - s * 3 * t * t) < 2.4 * (1 - t)) & (t > 0) & (t < 1); I[m] = hx('e8dcc0')
    w = 60 - 8 * np.sin(np.clip((Y - 40) / 110, 0, 1) * math.pi) + 7 * (vn(400, 6, 3) - .5); return I, (abs(X - 64) < w) & (torn(30, 5, 7) | (abs(abs(X - 64) - 47) < 11) & (Y < 166))
def pelerin2b():
    v = folds(4, 2); I = lay('3a0a1e 640f2a 94202e c03a34 e06a44', v * .75 + .2 * (1 - Y / H) + .08 * vn(2, 6, 3)); A = np.ones((H, W), bool); X0 = [4, 26, 48, 64, 80, 102, 124]
    for k in range(6): c = (X0[k] + X0[k + 1]) / 2; r = (X0[k + 1] - X0[k]) / 2; A &= ~((abs(X - c) < r) & (Y > H - 6 - 30 * np.sqrt(np.clip(1 - ((X - c) / r) ** 2, 0, 1))))
    for x in X0: b = abs(X - (64 + (x - 64) * (.25 + .75 * np.clip(Y / H, 0, 1) ** .7))) < 2.6 - 1.4 * Y / H; I[b] = lay('241c30 4a4260 7a7494', np.clip(v + .2, 0, .99))[b]
    for i in range(7):
        for j in range(12): m = disc(5 + j * 11 + 5.5 * (i % 2), 4 + i * 6, 6) & (Y < 5 + i * 6); I[m] = lay('640f2a 94202e e06a44', np.clip(.3 + .1 * (i % 3) + .4 * (vn(4, 4, 9)), 0, .99))[m]
    return I, A
def pelerin3b():
    v = folds(5, 6); I = lay('08081e 10103a 1c1a58 2c2a78 40409a', v * .85); q = np.random.default_rng(8)
    for i in range(34): star(I, q.integers(4, 124), q.integers(6, 80), int(q.random() > .8), hx(['c8d8ff', 'ffffff'][i % 2]))
    for c, y, h, s in (('b48cff', 70, 40, 1.), ('5ef0a8', 100, 52, 2.4), ('7ee8ff', 128, 44, 4.)):
        L0 = y + 9 * np.sin(X / 14 + s) + 5 * np.sin(X / 5.3 + 2 * s); d = L0 - Y; a = np.where((d >= 0) & (d < h * (.6 + .4 * np.sin(X * 1.7 + s) ** 2)), (1 - d / h) ** 1.5 * .85, 0); a = np.floor(a * 5) / 5 * (1 - .4 * (X % 3 < 1)); I = I * (1 - a[..., None]) + hx(c) * a[..., None]; e = abs(d) < 1; I[e] = hx('f0fff8')
    h = Y > H - 13; I[h] = lay('5a6488 a8b8d4 ecf4ff', folds(8, 2))[h]; return I, torn(3, 2)
def pykarakus():
    I = np.zeros((H, W, 3)); A = np.zeros((H, W), bool); R = 9
    for r in range(R - 1, -1, -1):
        t = r / (R - 1); y0 = r * 15; n = 8 - int(t * 2); w = W / n
        for i in range(-1, n + 1):
            cx = (i + .5 + .5 * (r % 2)) * w; Ln = 34 + 16 * t + 5 * ((i * 7 + r) % 3); d = (Y - y0) / Ln; hw = w * .55 * np.sqrt(np.clip(1 - np.clip((d - .35) / .65, 0, 1) ** 1.6, 0, 1)); m = (abs(X - cx) < hw) & (d >= -.05) & (d < 1); s = np.clip(.8 - abs(X - cx) / w - .3 * d + .16 * ((X * (1 if i % 2 else -1) + Y * 2) % 6 < 1), 0, .99); I[m] = lay('2a1048 5c2c8c 9a5cd0' if (i + r) % 5 == 0 else '0c0c18 1c1c30 34344e 565674', s)[m]; A |= m; I[m & (abs(X - cx) < .7)] = hx('8a8ab0')
    return I, A
if __name__ == '__main__':
    J = {}
    for f in (pelerin1b, pelerin2b, pelerin3b, pykarakus): I, A = f(); m = Image.fromarray(np.dstack([np.clip(I, 0, 255), A * 255.]).astype(np.uint8), 'RGBA'); b = io.BytesIO(); m.save(b, 'WEBP', lossless=True, method=6); J[f.__name__] = base64.b64encode(b.getvalue()).decode(); m.save(f'{H0}/e/pel_{f.__name__}.png')
    json.dump(J, open(H0 + '/e/pel48.json', 'w')); print(sum(map(len, J.values())) // 1024, 'KB')
