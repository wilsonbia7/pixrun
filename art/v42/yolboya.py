"""Hand work on the painted road: every flagstone its own tone, worn patches, cracks, chips, moss in the corners, bright grass in the joints. yolboya.boya(A) → A (h, w, 4), seamless top to bottom."""
import numpy as np, scipy.ndimage as nd
hx = lambda c: np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)
GR = [hx(c) for c in (0x14443c, 0x1f6b42, 0x3f9440, 0x7fc244, 0xc4e45c)]
def lab(M):   # connected pieces, the seam included
    L, n = nd.label(np.vstack([M, M])); h = M.shape[0]; T = L[:h].copy(); B = L[h:]
    for x in np.where(M[0] & M[-1])[0]: a, b = B[0, x], T[0, x]; T[T == b] = a if a else b
    return T
def boya(A, seed=4):
    rd = np.random.default_rng(seed); h, w = A.shape[:2]; I = A[..., :3].astype(float); L = I @ [.3, .59, .11]; sat = I.max(-1) - I.min(-1)
    yy, xx = np.mgrid[0:h, 0:w]; ty = yy / h * 2 * np.pi; tx = xx / w * 2 * np.pi
    def nz(k, s, a=1): r = np.random.default_rng(s); ky = h / w; v = sum(np.cos(ty * int(round(p * ky)) + tx * q + f) / (1 + np.hypot(p, q)) ** .5 for p, q, f in zip(r.uniform(-k, k, 40), r.uniform(-k, k, 40), r.uniform(0, 6.3, 40))); return (v - v.mean()) / v.std()
    n1, n2, n3 = nz(9, 1), nz(26, 2), nz(60, 3)
    grass = (L < 62) & (I[..., 1] >= I[..., 0] + 4) & (I[..., 2] > 34); grass = nd.binary_opening(grass, iterations=1); earth = (abs(I - hx(0x68623a)).sum(-1) < 40)
    top = (L > 138) & (sat < 72) & ~grass; T = lab(top); ids, cnt = np.unique(T[T > 0], return_counts=True); O = I.copy()
    for i, c in zip(ids, cnt):
        M = T == i
        if c < 260: continue
        base = np.median(I[M], 0); kerb = base[2] > base[1] - 2 and base[2] > base[0] - 3
        t = rd.choice(3 if kerb else 5); tint = ((1, 1, 1), (.93, .95, 1.0), (1.05, 1.03, .99))[t] if kerb else ((1.02, .99, .95), (.90, .90, .96), (.96, .90, .88), (.86, .90, .92), (1.06, 1.03, .96))[t]; b = np.clip(base * .93 * tint, 0, 250)
        hi, lo, lo2 = np.clip(b * (1.13, 1.12, 1.06), 0, 255), b * (.86, .85, .92), b * (.70, .68, .80); C = np.zeros((h, w, 3)) + b
        s = rd.uniform(-.35, .35); v = n1 * .7 + n2 * .45 + s; C[v > .85] = hi; C[v < -.75] = lo; C[(n2 * .6 + n3 * .6 < -1.75)] = lo; C[(n2 * .5 + n3 * .7 > 1.95)] = hi
        D = nd.distance_transform_edt(np.vstack([M, M, M]))[h:2 * h]   # rim: worn round the edges, light where the sun meets it
        C[(D < 3 + n2) & (D >= 1)] = np.where((nd.shift(M.astype(int), (2, 0), order=0, mode='wrap') == 0)[(D < 3 + n2) & (D >= 1)][:, None], hi, lo)
        ys, xs = np.where(M & (D > 5))
        if len(ys):
            for _ in range(max(1, int(c / 1500))):   # cracks: a dark line with a light lip under it
                k = rd.integers(len(ys)); y, x = float(ys[k]), float(xs[k]); a = rd.uniform(0, 6.28)
                for _ in range(rd.integers(9, 30)):
                    Y, X = int(y) % h, int(x) % w
                    if not M[Y, X]: break
                    C[Y, X] = lo2; Y1 = (Y + 1) % h; C[Y1, X] = np.where(np.allclose(C[Y1, X], lo2), lo2, hi); a += rd.normal() * .45; y += np.sin(a); x += np.cos(a)
            for _ in range(int(c / 420)):   # chips
                k = rd.integers(len(ys)); Y, X = ys[k], xs[k]; q = rd.integers(2, 4); C[Y, X:X + q] = lo2; C[(Y + 1) % h, X:X + q] = hi
        O[M] = C[M]
        G = M & (D < 5 + 3.2 * n2) & (n1 + .5 * n2 > .75 + rd.uniform(-.3, .5)); G = nd.binary_opening(G, iterations=1); g_ = G & (n3 > .1); O[G] = GR[1] * .8 + b * .2; O[g_] = GR[2] * .85 + b * .15   # moss creeps in from the joint
    e = earth & ~grass; O[e] = hx(0x4e4a38); O[e & (n2 + n3 * .6 > .5)] = hx(0x63603e); O[e & (n1 + n3 > 1.1)] = GR[1]; O[e & (n2 - n3 > 1.7)] = hx(0x8c8468)
    D = nd.distance_transform_edt(np.vstack([grass] * 3))[h:2 * h]; r = D + .6 * n3; g = np.clip(np.digitize(r, (1.4, 2.6, 4.4)) + 1 + (n1 > .5), 1, 4); O[grass] = np.array(GR)[g][grass]
    sh = nd.binary_dilation(np.roll(grass, (2, -1), (0, 1))) & ~grass & (L > 70); O[sh] *= (.62, .66, .74)
    # the medallion of the masons, drawn by hand: gold ring, turquoise ground, eight-pointed star
    cy, cx = 655, 317; Y, X = yy - cy, xx - cx; q = np.hypot(Y, X); sq = lambda s: np.maximum(abs(X), abs(Y)) <= s; di = lambda s: abs(X) + abs(Y) <= s * 1.414; st = lambda s: sq(s) | di(s); lit = (Y + X * -.6) < 0
    G_ = [hx(c) for c in (0x7a3c2c, 0xc07c2c, 0xf0b440, 0xffe48c)]; T_ = [hx(c) for c in (0x145068, 0x1c8088, 0x34ac9c, 0x7cdcc0)]
    def put(M, c): O[M] = c
    put(q < 80, G_[0]); put(q < 78, G_[2]); put((q < 78) & (q > 74) & lit, G_[3]); put((q < 73) & ~lit, G_[1]); put(q < 71, G_[0]); put(q < 69, T_[1]); put((q < 69) & (n2 > .6), T_[2]); put((q < 69) & (n2 < -.9), T_[0]); put((q < 69) & (q > 65), T_[0])
    a_ = np.arctan2(Y, X); put((abs(q - 58) < 3) & (np.cos(a_ * 16) > .3), T_[3]); put(st(39), G_[0]); put(st(37), hx(0xd8c8a0)); put(st(37) & (n1 + n2 < -.4), hx(0xb8a486)); put(st(37) & ~st(34) & lit, hx(0xf4e8c0)); put(st(24), G_[0]); put(st(22), G_[2]); put(st(22) & lit, G_[3]); put(st(15), G_[0]); put(st(13), T_[2]); put(st(13) & lit, T_[3])
    put((q < 80) & (q > 40) & (n1 > 1.35) & (n3 > -.3), GR[2]); k = (q < 72) & (n3 < -2.0); put(k, T_[0])
    out = A.copy(); out[..., :3] = np.clip(np.round(O), 0, 255); return out
xx_ = lambda w: np.arange(w)[None]
def tahta(A, seed=9):   # the bridge: every plank its own tone, grain along it, knots, split ends, moss here and there
    rd = np.random.default_rng(seed); h, w = A.shape[:2]; I = A[..., :3].astype(float); M0 = abs(I - hx(0xd49c5c)).sum(-1) < 60; G0 = nd.binary_opening((I.sum(-1) < 60) & (xx_(w) > 32) & (xx_(w) < w - 34), np.ones((13, 40))); M0 |= nd.binary_erosion(G0, np.ones((5, 7))); I[M0] = hx(0xd49c5c); O = I.copy(); T = lab(M0)   # a missing plank would look like a trap: it is filled
    xx = np.arange(w)
    TN = [hx(c) for c in (0xc48a54, 0xb47a4c, 0xd09c64, 0xa87050, 0xb88c6c, 0x9c7458)]
    for i, c in zip(*np.unique(T[T > 0], return_counts=True)):
        M = T == i
        if c < 300: continue
        ys, xs = np.where(M)
        if ys.max() - ys.min() > h * .8 and xs.max() - xs.min() > 60: ys = (ys + h // 2) % h; M = np.roll(M, h // 2, 0); back = h // 2
        else: back = 0
        y0, x0, x1 = ys.min(), xs.min(), xs.max(); long = x1 - x0 > ys.max() - y0; b = TN[rd.integers(len(TN))] * rd.uniform(.94, 1.05) if long else hx(0xb4804c); hi, lo, lo2 = np.clip(b * (1.14, 1.12, 1.05), 0, 255), b * (.84, .80, .84), b * (.62, .56, .66); C = np.where(back, np.roll(O, back, 0), O) if back else O
        P = np.zeros((h, w, 3)) + b
        if long:
            for _ in range(int((x1 - x0) / 9)):   # grain: long streaks that sway
                y = rd.uniform(ys.min(), ys.max()); x = int(rd.integers(x0, x1)); n = int(rd.integers(14, 90)); q = (lo, lo, hi, lo2)[rd.integers(4)]; f = rd.uniform(0, 6)
                for t in range(n):
                    if x + t < w: P[int(y + 1.3 * np.sin(t * .06 + f)) % h, x + t] = q
            for _ in range(rd.integers(0, 3)):   # knots
                ky, kx = rd.integers(ys.min() + 6, max(ys.min() + 7, ys.max() - 6)), rd.integers(x0 + 8, max(x0 + 9, x1 - 8)); Y, X = np.ogrid[0:h, 0:w]; r = np.hypot((Y - ky) * 1.5, X - kx); P[r < 7] = lo; P[r < 5.4] = b; P[r < 3.9] = lo; P[r < 2.2] = lo2
            P[ys.min():ys.min() + 2] = hi; P[ys.max() - 2:ys.max() + 1] = lo
            if rd.random() < .22:
                s = rd.integers(x0, max(x0 + 1, x1 - 40)); e = np.clip(5 + 3 * np.sin(xx * .19) + 2 * np.sin(xx * .43 + 2), 0, 9); Y, X = np.mgrid[0:h, 0:w]; g = (X > s) & (X < s + rd.integers(30, 90)) & (Y - ys.min() < e); P[g] = GR[1]; P[g & (Y - ys.min() < e - 3)] = GR[2]
        else: Y, X = np.mgrid[0:h, 0:w]; k = (X - x0) / max(1, x1 - x0); P[k > .62] = hi; P[k < .25] = lo; P[((Y * 3 + X * 5) % 97 < 3) & (k < .7)] = lo
        C = C.copy(); C[M] = P[M]; O = np.roll(C, -back, 0) if back else C
    D = (I.sum(-1) < 60); O[D] = O[D] * .4 + np.array((14, 26, 42.)); out = A.copy(); out[..., :3] = np.clip(np.round(O), 0, 255); return out
