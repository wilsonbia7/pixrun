"""V50 · python yer50.py cloud | cim | yol | kopru → w/*.webp : clouds with soft bodies, the meadow blade by blade, the forest's road and bridge from their renders (144 px a metre)"""
import sys, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
import net50; from net50 import V42, H_; from paket50 import webp
sys.path.insert(0, V42)
hx = lambda c: np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float) / 255
def noise(h, w, k, s, n=60):   # smooth, repeats both ways; k = waves across
    r = np.random.default_rng(s); y = np.arange(h)[:, None] / h * 2 * np.pi; x = np.arange(w)[None] / w * 2 * np.pi; ky = max(1, h / w); v = np.zeros((h, w), np.float32)
    for a, b, f in zip(r.uniform(-k, k, n), r.uniform(-k, k, n), r.uniform(0, 6.3, n)): p, q = int(round(a * ky)), int(round(b)); v += (np.cos(y * p + f) * np.cos(x * q) - np.sin(y * p + f) * np.sin(x * q)) / (1 + np.hypot(a, b)) ** .5
    return (v - v.mean()) / v.std()
def fbm(h, w, n, s, o=6, e=1.0):   # value noise, repeats sideways; n = cells across, e = how much flatter than wide
    r = np.random.default_rng(s); Z = np.zeros((h, w)); q = 0
    for k in range(o):
        c = n * 2 ** k; m = int(c * e * h / w) + 3; G = r.random((m + 2, c)); X = np.arange(w) / w * c; Y = np.arange(h) / w * c * e; i, j = X.astype(int), Y.astype(int); a, b = X - i, (Y - j)[:, None]; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); i2 = (i + 1) % c; p = .53 ** k; q += p
        Z += p * ((G[j][:, i] * (1 - a) + G[j][:, i2] * a) * (1 - b) + (G[j + 1][:, i] * (1 - a) + G[j + 1][:, i2] * a) * b)
    return Z / q
def cloud(W=2048):   # long evening banks: torn edges, the light falls through them from above and is lost on the way
    out = []
    for h, n, sd, cv in ((112, 9, 3, .50), (184, 7, 5, .47), (300, 5, 7, .45)):
        H = h * 2; w = W * 2; Y = np.arange(H)[:, None] / H; top = nd.gaussian_filter1d(fbm(1, w, n, sd, 4)[0], 30, mode='wrap'); top = (top - top.min()) / np.ptp(top); ht = .16 + .78 * top ** 1.5   # how high each bank rises
        u = np.clip((1 - Y - .07) / ht[None], 0, 2); env = np.clip(1.15 - u ** 1.7, -1, 1) * np.clip((1 - Y) / .42, 0, 1) ** .9 * np.clip((top[None] - .16) / .2, 0, 1)
        d = fbm(H, w, 8, sd + 1, 7, 2.9) * .66 + (1 - abs(2 * fbm(H, w, 12, sd + 2, 6, 2.2) - 1)) * .34; D = np.clip((d - (1 - cv) + (env - .62) * .72) * 3.1, 0, 1) ** 1.15 * (env > 0); D = nd.gaussian_filter(D, .8, mode=('constant', 'wrap'))
        T = np.zeros(w); L = np.zeros((H, w))
        for y in range(H): T = nd.gaussian_filter1d(np.roll(T, -1) * .986 + D[y] * (2.9 / H * 3.2), .7, mode='wrap'); L[y] = np.exp(-T * 2.1)   # the sun stands to the right and high
        V = .26 + .74 * L ** .75; V += .10 * (d - d.mean()) / d.std() * .5; V += np.clip(.5 - D, 0, .5) * .30; Q = np.dstack([np.round(np.clip(V, 0, 1) * 255)] * 3 + [np.round(np.clip(D * 1.05, 0, 1) * 255)]).astype('uint8'); out.append(np.asarray(Image.fromarray(Q).resize((W, h), 1)))
    Z = np.concatenate(out); webp(Z, 'cloud.webp', 88); Image.fromarray(Z).save(H_ + '/w/cloud.png')
def cim(N=1024):   # 8.33 m: a soft meadow, tufts and blades in their own light, little flowers
    rd = np.random.default_rng(5); a, b, c = noise(N, N, 3, 1), noise(N, N, 9, 2), noise(N, N, 40, 3); v = .5 + .16 * a + .12 * b + .04 * c; R = np.array([hx(x) for x in (0x10352a, 0x1b5a35, 0x2f8138, 0x55a53c, 0x8cc848, 0xc8e668)]); k = np.linspace(0, 1, 6)
    B = np.stack([np.interp(v * .62, k, R[:, i]) for i in range(3)], -1); q = 2; P = Image.fromarray((np.clip(np.tile(B, (3, 3, 1))[N - 80:2 * N + 80, N - 80:2 * N + 80], 0, 1) * 255).astype('uint8')).resize(((N + 160) * q,) * 2, 1); d = ImageDraw.Draw(P); L = []
    for _ in range(9000):
        x, y = rd.uniform(0, N, 2); t = v[int(y), int(x)]
        if rd.random() > .25 + t: continue
        for _ in range(rd.integers(3, 8)): L.append((y + rd.uniform(-2, 2), x + rd.uniform(-7, 7), rd.uniform(9, 24) * (.7 + .6 * t), rd.uniform(-.75, .75), t + rd.uniform(-.16, .2)))
    L.sort()
    for y, x, h, l, t in L:
        for oy in (-N, 0, N):
            for ox in (-N, 0, N):
                X, Y = x + ox + 80, y + oy + 80
                if not (-30 < X < N + 190 and -30 < Y < N + 190): continue
                w = 1.5; tip = (X + l * h * .7, Y - h); m = (X + l * h * .22, Y - h * .55); f = lambda c: tuple(int(255 * z) for z in np.clip(np.array([np.interp(c, k, R[:, i]) for i in range(3)]), 0, 1)); g = lambda *p: [(a * q, b * q) for a, b in p]
                d.polygon(g((X - w, Y), (m[0] - w * .8, m[1]), (m[0] + w * .8, m[1]), (X + w, Y)), fill=f(t * .62)); d.polygon(g((m[0] - w * .8, m[1]), tip, (m[0] + w * .8, m[1])), fill=f(t * .62 + .16))
    for n, pal, r in ((34, (0xfff4fa, 0xf8c040), 3.4), (22, (0xffb040, 0xc85a20), 3), (18, (0x8ea8ff, 0xfff0b0), 2.8)):
        for _ in range(n):
            x, y = rd.uniform(20, N - 20, 2); x += 80; y += 80; a0 = rd.uniform(0, 6)
            for i in range(5): s, u = x + np.cos(a0 + i * 1.257) * r * 1.1, y + np.sin(a0 + i * 1.257) * r * .8; d.ellipse([(s - r * .72) * q, (u - r * .6) * q, (s + r * .72) * q, (u + r * .6) * q], fill=tuple(int(255 * z) for z in hx(pal[0])))
            d.ellipse([(x - r * .5) * q, (y - r * .4) * q, (x + r * .5) * q, (y + r * .4) * q], fill=tuple(int(255 * z) for z in hx(pal[1])))
    O = np.asarray(P.resize((N + 160,) * 2, 1))[80:80 + N, 80:80 + N]; webp(np.dstack([O, np.full((N, N), 255, 'uint8')]), 'G0g.webp', 82); Image.fromarray(O).save(H_ + '/w/G0g.png')
def road(n, o):
    P, a, g = net50.net(n, gain=.80, edge=0, grain=.9); h, w = a.shape; L = P @ [.3, .59, .11]; sat = P.max(-1) - P.min(-1); n1, n2, n3, n4 = noise(h, w, 9, 1), noise(h, w, 26, 2), noise(h, w, 70, 3, 90), noise(h, w, 190, 4, 120); O = P.copy()
    st = np.clip((L - .42) / .1, 0, 1) * (sat < .34); O *= (1 + st * (.045 * n1 + .055 * n2 + .045 * n3 + .03 * n4))[..., None]
    if n == 'yol':
        G, m = nd.label(nd.binary_erosion(st > .5, iterations=2)); G = nd.grey_dilation(G, 5) * (st > .3); rd = np.random.default_rng(4); t = rd.uniform(-1, 1, (m + 1, 1)) * (.10, .09, .05) + rd.uniform(-.03, .03, (m + 1, 3)); t[0] = 0; T = nd.gaussian_filter(t[G], (1.2, 1.2, 0)); O *= 1 + T; O *= 1 - st[..., None] * (.10, .10, .04)   # every flag its own tone, a little cooler
        joint = np.clip((.36 - L) / .14, 0, 1); D = nd.distance_transform_edt(np.tile(joint < .5, (3, 1)))[h:2 * h]; ms = np.clip(.95 - D / np.clip(10 + 5 * n2 + 5 * n1, 2, 24) + .16 * n3 + .10 * n4, 0, 1) * (D < 26) * (sat < .34); ms = nd.gaussian_filter(ms, 1.2); mc = np.array([np.interp(.45 + .16 * n3 + .13 * n4, (0, .5, 1), c) for c in zip(hx(0x1c4a2c), hx(0x4c8a38), hx(0xa8cc58))]).transpose(1, 2, 0)
        er = np.clip(1 - abs(P - hx(0x68623a)).sum(-1) / .16, 0, 1); er = nd.gaussian_filter(er, 1.5) * (L > .3); sl = np.array([np.interp(.5 + .20 * n2 + .20 * n3 + .22 * n4, (0, .35, .7, 1), c) for c in zip(hx(0x2c2a20), hx(0x4a4632), hx(0x6e6848), hx(0x9a9270))]).transpose(1, 2, 0); O = O * (1 - er[..., None]) + sl * er[..., None]; dg = np.clip((P[..., 2] - P[..., 0]) * 4, 0, 1) * (L < .3); O = O * (1 - .7 * dg[..., None]) + mc * .75 * .7 * dg[..., None]   # bare earth with gravel; the tufts in the joints are grass, not ink
        O = O * (1 - .82 * ms[..., None]) + mc * .82 * ms[..., None]; jm = joint * np.clip(.75 + .4 * n2, 0, 1); O = O * (1 - .7 * jm[..., None]) + mc * .62 * .7 * jm[..., None]
    O = np.round(np.clip(O, 0, 1) * 255).astype('uint8'); webp(np.dstack([O, np.full((h, w), 255, 'uint8')]), f'G0{o}.webp', 80); Image.fromarray(O).save(f'{H_}/w/G0{o}.png')
yol = lambda: road('yol', 'r'); kopru = lambda: road('kopru', 'b')
if __name__ == '__main__': [globals()[n]() for n in sys.argv[1:]]
