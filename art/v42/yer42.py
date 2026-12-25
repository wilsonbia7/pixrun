"""Road, bridge and ground of the other eight lands, painted pixel by pixel (no render): python3 yer42.py [land…] → w/G<land>r|b|g.png + .webp
72 pixels a metre: road and bridge 634 x 1800 (8.8 x 25 m), ground 600 x 600. Every picture repeats without a seam. Light comes from the upper left."""
import sys, io, numpy as np, scipy.ndimage as nd; from PIL import Image
W, H, N = 634, 1800, 600; CX = 317; LN = (CX - 94, CX + 94)
hx = lambda c: np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)
ramp = lambda *c: [hx(x) for x in c]
def noise(h, w, k, s, n=44):   # smooth, repeats both ways
    r = np.random.default_rng(s); y = np.arange(h)[:, None] / h * 2 * np.pi; x = np.arange(w)[None] / w * 2 * np.pi; ky = max(1, h / w); v = 0
    for a, b, f in zip(r.uniform(-k, k, n), r.uniform(-k, k, n), r.uniform(0, 6.3, n)): p, q = int(round(a * ky)), int(round(b)); v = v + np.cos(y * p + x * q + f) / (1 + np.hypot(a, b)) ** .5
    return (v - v.mean()) / v.std()
def edt(M, both=False): h, w = M.shape; return nd.distance_transform_edt(np.tile(M, (3, 3 if both else 1)))[h:2 * h, (w if both else 0):(2 * w if both else w)]
def rol(M, dy, dx): return np.roll(M, (dy, dx), (0, 1))
class Yer:
    def __init__(s, h, w, seed, base): s.h, s.w = h, w; s.rd = np.random.default_rng(seed); s.O = np.zeros((h, w, 3)) + hx(base); s.T = np.zeros((h, w), int); s.n = [noise(h, w, k, seed * 7 + i) for i, k in enumerate((5, 14, 34, 70))]; s.y, s.x = np.mgrid[0:h, 0:w]; s.id = 0; s.both = w == N
    def put(s, M, c): s.O[M] = c
    # ---- what lies where
    def warp(s, F, k=1.6): Y = (s.y + np.round(k * s.n[2] + .7 * k * s.n[3]).astype(int)) % s.h; X = np.clip(s.x + np.round(k * rol(s.n[2], 37, 11)).astype(int), 0, s.w - 1); return F[Y, X]
    def paving(s, cols, split, dl, gap=3, broken=.12, warp=1.4):   # slabs lane by lane
        F = np.zeros((s.h, s.w), int); rd = s.rd
        for a, b in cols:
            y0 = int(rd.integers(0, 60)); ys = [0]
            while ys[-1] < s.h - dl[0] * 1.3: ys.append(ys[-1] + rd.uniform(*dl))
            ys = [int(q / ys[-1] * s.h) + y0 for q in ys]
            for p, q in zip(ys, ys[1:]):
                n = rd.choice(split); xs = [a] + [int(a + (b - a) * (i + rd.uniform(-.16, .16)) / n) for i in range(1, n)] + [b]
                for e, f in zip(xs, xs[1:]):
                    s.id += 1; R = np.arange(p + gap, q) % s.h; F[R[:, None], np.arange(e + gap, f)[None]] = s.id
                    if rd.random() < broken and q - p > 40:   # cracked right across
                        t0, t1 = rd.uniform(.3, .7, 2); s.id += 1; c = np.arange(e, f); m = p + (q - p) * (t0 + (t1 - t0) * (c - e) / max(1, f - e)) + 3 * np.sin(c * .21 + rd.uniform(0, 6))
                        for i, X in enumerate(c): Y = np.arange(int(m[i]), q) % s.h; Z = F[Y, X] > 0; F[Y[Z], X] = s.id; F[int(m[i]) % s.h, X] = F[(int(m[i]) + 1) % s.h, X] = 0
        F = s.warp(F, warp); s.T = np.where(F > 0, F, s.T); return F > 0
    def cells(s, P, gap, x0, x1):   # the stone nearest to each point
        from scipy.spatial import cKDTree
        P = np.array(P); Q = np.vstack([P + (dy, 0) for dy in (-s.h, 0, s.h)] if not s.both else [P + (dy, dx) for dy in (-s.h, 0, s.h) for dx in (-s.w, 0, s.w)]); d, i = cKDTree(Q).query(np.stack([s.y + .8 * s.n[3], s.x + .8 * rol(s.n[3], 31, 5)], -1).reshape(-1, 2), 2); d = d.reshape(s.h, s.w, 2); i = i.reshape(s.h, s.w, 2)
        q = Q[i[..., 1]] - Q[i[..., 0]]; e = (d[..., 1] ** 2 - d[..., 0] ** 2) / (2 * np.linalg.norm(q, axis=-1) + 1e-6); M = (e > gap / 2) & (s.x >= x0) & (s.x < x1); s.T = np.where(M, i[..., 0] % len(P) + 1 + s.id, s.T); s.id += len(P); return M
    def hexes(s, r, gap, x0, x1): ny = int(round(s.h / (r * 1.5) / 2)) * 2; dy = s.h / ny; dx = dy / 1.5 * 3 ** .5; return s.cells([((j + .5) * dy, CX + (i + .5 * (j % 2)) * dx) for j in range(ny) for i in range(-9, 10)], gap, x0, x1)
    def cobbles(s, r, gap, x0, x1): ny = int(s.h / r); dy = s.h / ny; nx = int(round((x1 - x0) / r / 1.08)); dx = (x1 - x0) / nx; return s.cells([((j + .5 + s.rd.uniform(-.13, .13)) * dy, x0 + (i + .5 * (j % 2) + .25 + s.rd.uniform(-.13, .13)) * dx) for j in range(ny) for i in range(-1, nx + 1)], gap, x0, x1)
    # ---- how it is painted
    def stones(s, M, tones, sh, hl=1.13, crack=1.0, chip=1.0, rim=3, wear=1.0, tint=.06):   # every stone its own tone, worn patches, a lit edge above and a dark one below, cracks and chips
        T = s.T * M; ids = np.unique(T[T > 0]); m = T.max() + 1; rd = s.rd; B = np.array(tones)[rd.integers(0, len(tones), m)] * rd.uniform(1 - tint, 1 + tint, (m, 1)); lift = rd.uniform(-.55, .55, m); oy, ox = rd.integers(0, s.h, m), rd.integers(0, s.w, m); Y, X = (s.y + oy[T]) % s.h, (s.x + ox[T]) % s.w; n1, n2, n3 = s.n[1][Y, X], s.n[2][Y, X], s.n[3][Y, X]
        b = B[T]; S = hx(sh); hi = np.clip(b * hl + 6, 0, 255); lo = b * .80 + S * .12; lo2 = b * .52 + S * .22; hh = np.clip(b * (hl + .13) + 14, 0, 255); C = b.copy(); v = n1 * .75 + n2 * .5 + lift[T]
        C[v > 1.0 / wear] = hi[v > 1.0 / wear]; k = v < -.95 / wear; C[k] = lo[k]; k = (n2 * .5 + n3 * .8 > 1.9); C[k] = hi[k]; k = (n2 * .6 + n3 * .7 < -1.8); C[k] = lo[k]
        E = np.zeros((s.h, s.w), bool)
        for dy, dx in ((1, 0), (0, 1), (-1, 0), (0, -1)): E |= rol(T, dy, dx) != T
        D = edt(~E & (T > 0), s.both); U = np.zeros((s.h, s.w)); R_ = rim + .9 * n2
        up = np.zeros((s.h, s.w), bool); dn = up.copy()
        for q in range(1, rim + 1): up |= (rol(T, q, 0) != T) | (rol(T, 0, q) != T); dn |= (rol(T, -q, 0) != T) | (rol(T, 0, -q) != T)
        r = (D < R_); a = r & up & ~dn; C[a] = hi[a]; a = r & (rol(T, 1, 0) != T); C[a] = hh[a]; a = r & dn & ~up; C[a] = lo[a]; a = (rol(T, -1, 0) != T) | (rol(T, 0, -1) != T); C[a] = lo2[a]
        k = M & (T > 0); s.O[k] = C[k]; j = ~k & (rol(k, 2, 0) | rol(k, 2, 2)) & M if False else (~k & rol(k, 3, 1)); s.O[j] = s.O[j] * .62
        ys, xs = np.where(k & (D > 5)); nA = len(ys)
        if nA:
            for _ in range(int(nA / 2300 * crack)):
                i = rd.integers(nA); y, x = float(ys[i]), float(xs[i]); t = T[ys[i], xs[i]]; a = rd.uniform(0, 6.28); L2, HI = lo2[ys[i], xs[i]], hi[ys[i], xs[i]]
                for _ in range(rd.integers(9, 32)):
                    Yy, Xx = int(y) % s.h, int(x) % s.w
                    if T[Yy, Xx] != t: break
                    s.O[Yy, Xx] = L2; Z = (Yy + 1) % s.h
                    if T[Z, Xx] == t: s.O[Z, Xx] = HI
                    a += rd.normal() * .45; y += np.sin(a); x += np.cos(a)
            for i in rd.integers(0, nA, int(nA / 560 * chip)): Yy, Xx = ys[i], xs[i]; q = rd.integers(2, 4); s.O[Yy, Xx:Xx + q] = lo2[Yy, Xx]; s.O[(Yy + 1) % s.h, Xx:Xx + q] = hi[Yy, Xx]
        s.D = D; return k
    def joint(s, M, R):   # the ground between: three tones, a shadow under each edge
        n = s.n[2] + .6 * s.n[3]; s.O[M] = R[1]; s.O[M & (n > .6)] = R[2]; s.O[M & (n < -.7)] = R[0]
    def moss(s, M, R, k=.75, reach=5):   # creeps in from the joints
        D = edt(M, s.both); G = M & (D < reach + 3.4 * s.n[2]) & (s.n[0] * .7 + s.n[1] * .6 > k); G = nd.binary_opening(G); g = s.n[3] + .5 * s.n[2]; s.O[G] = R[1]; s.O[G & (g > .2)] = R[2]; s.O[G & (g > 1.2)] = R[3]; s.O[G & (rol(G, -1, 0) == 0)] = R[0]
    def cover(s, R, k, bias, sh=.72, rip=0):   # sand or snow lying over: four tones, a soft lit edge, a shadow on the stone
        v = s.n[0] * .55 + s.n[1] * .55 + s.n[2] * .22 + s.n[3] * .07 + bias; M = v > k; M = nd.binary_opening(nd.binary_closing(M, iterations=2), iterations=2); s.O[(rol(M, 3, 2) | rol(M, 2, 1)) & ~M] *= sh
        D = edt(M, s.both); q = s.n[1] * .7 + s.n[2] * .5; s.O[M] = R[2]; s.O[M & (q > .8)] = R[3]; s.O[M & (q < -.9)] = R[1]
        if rip: w = np.sin(s.y * 2 * np.pi / s.h * rip + 2.2 * s.n[0] + .8 * s.n[1]); s.O[M & (w > .72)] = R[3]; s.O[M & (w < -.80)] = R[1]
        e = M & (D < 3.2 + s.n[3] * .6); up = rol(M, 2, 0) & rol(M, 0, 2); s.O[e & ~up] = R[3]; s.O[e & up & ~(rol(M, -3, 0) & rol(M, 0, -3))] = R[0]; return M
    ST = [[(0, 0), (0, -1), (0, -2), (1, -3), (1, -4)], [(0, 0), (0, -1), (-1, -2), (-1, -3)], [(0, 0), (1, 0), (1, -1), (2, -2), (2, -3), (3, -4)], [(0, 0), (0, -1), (0, -2), (0, -3), (0, -4), (0, -5)]]
    def tufts(s, P, R, big=.35, fan=((-4, 1), (-2, 0), (0, 3), (2, 2), (4, 3), (1, 0))):   # blades: root dark, tips lit
        for y, x in sorted(map(tuple, P)):
            b = s.rd.random() < big; F = fan if b else fan[1:4]
            for dx in range(-4 if b else -2, 5 if b else 3): s.O[(y + 1) % s.h, (x + dx) % s.w] = R[0]
            for dx, k in F:
                for i, (a, c) in enumerate(s.ST[k]):
                    if 0 <= x + dx + a < s.w or s.both: c2 = c * 2 if b else c; t = min(3, 1 + i // 2 + int(s.rd.random() < .25)); s.O[(y + c2) % s.h, (x + dx + a) % s.w] = R[t]; b and s.O.__setitem__(((y + c2 + 1) % s.h, (x + dx + a) % s.w), R[max(0, t - 1)])
    def spr(s, rows, pal, x, y):
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != '.' and (s.both or 0 <= x + i < s.w): s.O[(y + j) % s.h, (x + i) % s.w] = hx(pal[c])
    def scat(s, n, rows, pal, where=None):
        for _ in range(n):
            y, x = s.rd.integers(0, s.h), s.rd.integers(0, s.w)
            for _ in range(30):
                if where is None or where[y, x]: s.spr(rows, pal, int(x), int(y)); break
                y, x = s.rd.integers(0, s.h), s.rd.integers(0, s.w)
    def rail(s, x, w, R, rivet=0):   # a band of metal along the road
        q = s.x - x; M = abs(q) <= w; s.O[M] = R[2]; s.O[M & (q < -w * .35)] = R[3]; s.O[M & (q > w * .45)] = R[1]; s.O[(q == w + 1) | (q == -w - 1)] = R[0]; s.O[M & (s.n[2] + s.n[3] > 1.7)] = R[1]; s.O[M & (s.n[2] + s.n[3] < -2.1)] = R[3]; s.O[(q > w + 1) & (q < w + 5)] *= .72
        if rivet: r = np.hypot((s.y % rivet) - rivet / 2, q); s.O[r < 4.4] = R[0]; s.O[r < 3.4] = R[2]; s.O[(r < 3.4) & ((s.y % rivet) - rivet / 2 + q < -1)] = R[3]
    def line(s, xs, col, w=1.5, br=4, k=0):   # light in a groove
        for x in xs: q = abs(s.x - x + (np.round(1.2 * s.n[1]) if k else 0)); s.O[q < br + 1] = s.O[q < br + 1] * .45 + hx(col[0]) * .55; s.O[q < w + 1] = hx(col[1]); s.O[q < w] = hx(col[2])
    def disc(s, cy, R, draw):   # a sign in the middle lane: draw(q, a, X, Y, lit) → list of (mask, colour)
        Y, X = s.y - cy, s.x - CX; q = np.hypot(Y, X); a = np.arctan2(X, -Y); lit = Y + X < 0
        s.O[(np.hypot(Y - 3, X - 3) < R + 2) & (q >= R)] *= .62
        for M, c in draw(q, a, X, Y, lit): s.O[M & (q < R + 1)] = c
star = lambda q, a, n, r1, r2: q < r2 + (r1 - r2) * np.clip(1 - abs(((a / (2 * np.pi) * n + .5) % 1) - .5) * 2, 0, 1) ** 1.0 * (r2 / (r2 + (r1 - r2) * .55)) ** .0
def spike(q, a, n, r1, r2):   # a star with straight sides
    t = abs(((a / (2 * np.pi) * n + .5) % 1) - .5) * 2 * np.pi / n; A = np.pi / n; return q * (r1 * np.sin(t) * 0 + r2 * np.sin(A - t) + r1 * np.sin(t) * 1.0 if False else (r2 * np.sin(A) * np.cos(t) + (r1 - r2 * np.cos(A)) * np.sin(t))) < r1 * r2 * np.sin(A)
L3 = [(39, 223), (223, 411), (411, 595)]; KR = [(2, 37), (597, 632)]
def kerb(s, tones, sh, n=26, deco=None, **k):
    s.O[(s.x < 39) | (s.x > 595)] *= .7; F = np.zeros((s.h, s.w), int); d = s.h / n
    for x0, x1 in KR:
        for i in range(n): s.id += 1; F[int(i * d) + 3:int((i + 1) * d), x0:x1] = s.id
    F = s.warp(F, 1.0); s.T = np.where((s.x < 39) | (s.x > 595), F, s.T); M = F > 0; s.stones(M, tones, sh, rim=4, **k)
    for x in (38, 39, 40, 41): s.O[:, x] *= .60
    s.O[:, 592:596] *= .80
    if deco:
        for i in range(2, n, 5):
            for x in (19, 614): deco(x, int((i + .5) * d))
def rhomb(s, G, T_):
    def f(x, y):
        X, Y = abs(s.x - x), abs(s.y - y); q = X * 1.5 + Y; o = (s.x - x) + (s.y - y) < 0; s.O[q < 21] = G[0]; s.O[q < 19] = G[2]; s.O[(q < 19) & o] = G[3]; s.O[q < 14] = G[0]; s.O[q < 12.5] = T_[1]; s.O[(q < 12.5) & o] = T_[2]; s.O[q < 4] = T_[3]
    return f
GOLD = ramp(0x7a3c2c, 0xc07c2c, 0xf0b440, 0xffe48c); TURQ = ramp(0x145068, 0x1c8088, 0x34ac9c, 0x7cdcc0); COPP = ramp(0x5a2a30, 0xa8543a, 0xdc8448, 0xffc488); IRON = ramp(0x1e1628, 0x4a405c, 0x786c8c, 0xb0a4c4); RED = ramp(0x5a1426, 0xa82a34, 0xe84c40, 0xffa078)
RD = {}
def road(t):
    def D(f): RD[t] = f; return f
    return D
def joints(s, k=8): return np.argwhere((s.T == 0) & (s.x > 41) & (s.x < 593))[::1]
def pick(s, P, n): return P[s.rd.integers(0, len(P), n)] if len(P) else []
@road(1)
def r1():   # sunk causeway: small wet stones, moss, green water between
    s = Yer(H, W, 11, 0x2a3a2c); s.joint(s.T == 0, ramp(0x1c2c28, 0x2c4430, 0x3e5a34)); M = s.paving(L3, (2, 2, 1, 3), (44, 86), 4, .10, 2.2); s.stones(M, ramp(0x8c9c80, 0x7c8e78, 0x98a486, 0x74867a, 0x8a9270), 0x1c3a48, crack=1.2); G = ramp(0x24482c, 0x3e7034, 0x72a03c, 0xb8d454); s.moss(M, G, .15, 9)
    w = (s.n[0] * .6 + s.n[1] * .8 + .1 * s.n[2] > 1.62) & (s.x > 60) & (s.x < 575); w = nd.binary_opening(w, iterations=3); s.O[nd.binary_dilation(w, iterations=2) & ~w] *= .70; s.O[w] = s.O[w] * .30 + hx(0x3c8c74) * .70; b = np.sin(s.y * .23 + 1.6 * s.n[1]); s.O[w & (b > .93)] = hx(0xb8f0c0); s.O[w & (rol(w, 1, 0) == 0)] = hx(0x1c4c4c)   # shallow, the stones show through
    kerb(s, ramp(0x708070, 0x647468, 0x7c8a74), 0x1c3040); s.moss((s.x < 38) | (s.x > 596), G, -.1, 9); s.tufts(pick(s, joints(s), 330), G); s.tufts([(y, x) for y, x in zip(s.rd.integers(0, H, 90), s.rd.choice([30, 36, 41, 594, 599, 605], 90))], G, .7)
    def sg(q, a, X, Y, l): R = ramp(0x34463c, 0x64765e, 0x98a884, 0xc8d4a4); sp = (q - 7 * a / (2 * np.pi) * 2) % 14; return [(q < 72, R[0]), (q < 70, R[2]), ((q < 70) & (q > 64) & l, R[3]), ((q < 70) & (q > 64) & ~l, R[1]), (q < 62, R[1]), ((q < 60), R[2]), ((q < 58) & (sp < 5) & (q > 6), R[0]), ((q < 58) & (sp >= 5) & (sp < 7) & (q > 6), R[3]), (q < 5, G[3]), ((q < 72) & (s.n[1] + s.n[2] * .4 > .9), G[1]), ((q < 72) & (s.n[1] + s.n[2] * .4 > .9) & (s.n[3] > .3), G[2])]
    s.disc(655, 72, sg); m = {'p': 0xb060f0, 'l': 0xe8b0ff, 'd': 0x5a2c8c, 's': 0xe8e0c8}; s.scat(22, ['.ll..', 'lppp.', 'pppd.', '.ss..', '.ss..'], m, s.T == 0); return s
@road(2)
def r2():   # the clockmakers' street: setts, copper rails, a dial
    s = Yer(H, W, 12, 0x3a2c40); s.joint(s.T == 0, ramp(0x2a2036, 0x3c2e46, 0x54404e)); M = np.zeros((H, W), bool)
    for a, b in L3: M |= s.cobbles(34, 4, a + 4, b - 3)
    s.stones(M, ramp(0xa88898, 0x967a92, 0xb89690, 0x8c7894, 0xc0a098), 0x2a2454, crack=.25, chip=.5, tint=.08); kerb(s, ramp(0xb8685c, 0xa85a58, 0xc87864), 0x3a1e48, 34, rhomb(s, GOLD, COPP), crack=.5); [s.rail(x, 6, COPP, 72) for x in LN]
    s.tufts(pick(s, joints(s), 60), ramp(0x3a3448, 0x6a5a48, 0xa08a50, 0xd8c070), 0)
    def sg(q, a, X, Y, l): tooth = np.cos(a * 16) > -.1; ln = lambda an, r, w: (abs(X * np.cos(an) + Y * np.sin(an)) < w) & (X * np.sin(an) - Y * np.cos(an) > -4) & (X * np.sin(an) - Y * np.cos(an) < r); return [((q < 68) | ((q < 80) & tooth), COPP[0]), ((q < 66) | ((q < 78) & (np.cos(a * 16) > .1)), COPP[2]), ((q > 58) & (q < 78) & ((q < 66) | (np.cos(a * 16) > .1)) & l, COPP[3]), (q < 57, COPP[0]), (q < 55, hx(0xf4e4c0)), ((q < 55) & ~l & (q > 50), hx(0xc8a88c)), ((q < 50) & (q > 41) & (np.cos(a * 12) > .93), hx(0x4a2c48)), ((q < 50) & (q > 37) & (np.cos(a * 4) > .985), hx(0x8a2c3c)), (ln(1.0, 30, 2.4), hx(0x3a2444)), (ln(-.62, 42, 1.6), hx(0x3a2444)), (q < 6, COPP[0]), (q < 4.5, COPP[3])]
    s.disc(655, 80, sg); s.scat(46, ['.ab.', 'aaab', '.bc.'], {'a': 0xf09848, 'b': 0xc0603c, 'c': 0x7a3440}); return s
@road(3)
def r3():   # facets of night-blue stone with light running under them
    s = Yer(H, W, 13, 0x1c3a90); s.O[s.n[1] > .3] = hx(0x2a70d0); s.O[s.n[1] + .4 * s.n[2] > 1.1] = hx(0x58d0ff); M = s.hexes(48, 6, 39, 595); s.stones(M, ramp(0x7078c4, 0x6068b4, 0x8088d0, 0x6a6cbc, 0x7884d4), 0x201c6c, crack=.35, chip=.4, rim=4); T = s.T
    F = np.array([0, 1, 2])[(T * 7919 % 97) % 3 * (T > 0)]; ang = ((T * 31 % 6) * np.pi / 3); ids = T.max() + 1; cy = np.nan_to_num(nd.mean(s.y, T, range(ids))); cx = np.nan_to_num(nd.mean(s.x, T, range(ids))); d = (s.x - cx[T]) * np.cos(ang) + (s.y - cy[T]) * np.sin(ang); k = (T > 0) & (F == 1) & (d > 8) & (abs(s.y - cy[T]) < 70) & (s.D > 4); s.O[k] = np.clip(s.O[k] * 1.12 + 5, 0, 255); k = (T > 0) & (F == 2) & (d > 12) & (s.D > 4); s.O[k] *= .90
    kerb(s, ramp(0x5a5cb0, 0x5054a4, 0x686cc0), 0x1c1c60, 22, crack=.3); s.line(LN, (0x2a70d0, 0x48c8ff, 0xd8fbff), 1.6, 5); C = [ramp(0x2a3aa0, 0x3c90e8, 0x80e0ff, 0xf0ffff), ramp(0x5a2a90, 0xb050e0, 0xf0a0ff, 0xffecff)]
    for i in range(20):   # crystals growing at the kerb
        x, y, R, h = (28 if i % 2 else 606) + s.rd.integers(-6, 7), int((i + .5) * 90 + s.rd.integers(-25, 26)), C[s.rd.random() < .4], int(s.rd.integers(16, 32))
        for ox, k in ((0, 1.0), (-8, .6), (8, .7)):
            for j in range(int(h * k)): w = 5 if j < h * k - 6 else max(0, (int(h * k) - j) * 5 // 6); Y = (y - j) % H; X = x + ox + (ox * j) // 40; s.O[Y, X - w:X] = R[3] if j > h * k - 8 else R[2]; s.O[Y, X:X + w + 1] = R[1]; s.O[Y, X - w - 1] = R[0]; s.O[Y, X + w + 1] = R[0]
    B = ramp(0x1c2c80, 0x3c80e0, 0x7ce4ff, 0xf4ffff)
    def sg(q, a, X, Y, l): return [(q < 74, B[0]), (q < 72, hx(0x5458b4)), ((q < 72) & (q > 66) & l, hx(0x98a0ec)), ((q < 60) & (q > 56), B[2]), (spike(q, a, 6, 54, 24), B[1]), (spike(q, a, 6, 48, 20), B[2]), (spike(q, a, 6, 48, 20) & (np.sin(a * 6) > 0), B[3]), (spike(q, a + np.pi / 6, 6, 26, 12), hx(0xf0a0ff)), (q < 7, B[3])]
    s.disc(655, 74, sg); return s
@road(4)
def r4():   # basalt lids over fire
    s = Yer(H, W, 14, 0x4a2020); v = s.n[1] + .5 * s.n[2]; s.O[v > -.5] = hx(0x9c2c1c); s.O[v > .1] = hx(0xe85420); s.O[v > .8] = hx(0xffa030); s.O[v > 1.5] = hx(0xffe880); M = s.hexes(50, 6, 39, 595); s.stones(M, ramp(0x84706c, 0x746264, 0x94807a, 0x7c6a70, 0x9c8478), 0x2c1430, crack=.8, rim=4)
    A = nd.binary_dilation(~M & (v > .3) & (s.x > 41) & (s.x < 593), iterations=3) & M; s.O[A] = s.O[A] * .62 + hx(0xff7030) * .38
    k = (s.n[0] * .6 + s.n[1] * .6 + .3 * s.n[2] > .95) & M; k = nd.binary_opening(k, iterations=2); s.O[k] = s.O[k] * .55 + hx(0x5c4c54) * .45; s.O[k & (s.n[3] > 1.1)] = hx(0xa89c98)   # ash
    kerb(s, ramp(0x6a585c, 0x5c4c54, 0x786668), 0x241430, 24, rhomb(s, ramp(0x2c1a24, 0x5c4850, 0x8c7470, 0xb89c88), ramp(0x5a1c1c, 0xe05020, 0xffa040, 0xffe890))); s.line(LN, (0x8c2c1c, 0xf06820, 0xffd860), 1.4, 4, 1); R = ramp(0x3a1c24, 0x7c2c20, 0xf07028, 0xffd060)
    def sg(q, a, X, Y, l): sn = np.sin(a * 12 + q * .10); return [(q < 76, R[0]), (q < 74, hx(0x8c7470)), ((q < 74) & (q > 67) & l, hx(0xb89c88)), ((q < 74) & (q > 67) & ~l, hx(0x6a5458)), (q < 64, R[0]), (spike(q, a, 12, 60, 30), R[1]), (spike(q, a, 12, 56, 28), R[2]), (spike(q, a, 12, 56, 28) & (np.sin(a * 12) > 0), R[3]), (q < 25, R[0]), (q < 23, R[2]), ((q < 23) & l, R[3]), (q < 11, R[0]), (q < 8, hx(0xfff4b0))]
    s.disc(655, 76, sg); return s
@road(5)
def r5():   # Erlik's road: great plum slabs bound in iron
    s = Yer(H, W, 15, 0x1c1226); s.joint(s.T == 0, ramp(0x160e20, 0x241832, 0x382444)); M = s.paving(L3, (1, 1, 2), (84, 138), 5, .16, 1.4); s.stones(M, ramp(0x8a7094, 0x7a628a, 0x9a7e9c, 0x74608c, 0x926e88), 0x241050, crack=1.5, rim=4); V = ramp(0x4a1c5c, 0x843c88, 0xc068b0, 0xf4a8dc); s.moss(M, V, 1.0, 5); kerb(s, ramp(0x6a5678, 0x5e4c6e, 0x786284), 0x1c1040, 22, rhomb(s, IRON, GOLD)); [s.rail(x, 7, IRON, 75) for x in LN]
    Bn = {'b': 0xe8d8c8, 'l': 0xfff8ec, 'd': 0x8a7080}; s.scat(16, ['.lb.....', 'lbbbbbd.', '.bdbbblb', '......bd'], Bn); s.scat(7, ['.lbbb.', 'lbbbbb', 'lkbkbd', 'bbkbbd', '.bdbd.'], {**Bn, 'k': 0x241832})
    def sg(q, a, X, Y, l): return [(q < 78, IRON[0]), (q < 76, IRON[2]), ((q < 76) & (q > 70) & l, IRON[3]), ((q < 76) & (q > 70) & ~l, IRON[1]), (q < 63, IRON[0]), (q < 61, hx(0x3a2448)), ((abs(q - 69) < 3) & (np.cos(a * 12) > .9), IRON[0]), (spike(q, a, 8, 58, 26), GOLD[0]), (spike(q, a, 8, 54, 23), GOLD[2]), (spike(q, a, 8, 54, 23) & (np.sin(a * 8) > 0), GOLD[3]), (q < 17, IRON[0]), (q < 15, hx(0xf8e0c0)), ((abs(X) < 3.4) & (abs(Y) < 13), IRON[0])]
    s.disc(655, 78, sg); return s
@road(6)
def r6():   # frozen flags under blown snow
    s = Yer(H, W, 16, 0x6a88b8); s.joint(s.T == 0, ramp(0x486498, 0x6c8cc0, 0xa0bce4)); M = s.paving(L3, (1, 2, 2), (70, 124), 4, .14, 1.6); s.stones(M, ramp(0xa4bcdc, 0x94aed4, 0xb0c8e4, 0x9cb4e0, 0xa8b8d4), 0x2c3c90, crack=.8); sl = np.sin((s.x + s.y * .8) * .045 + 1.2 * s.n[0]); k = M & (sl > .965) & (s.D > 5); s.O[k] = np.clip(s.O[k] * 1.14 + 10, 0, 255)
    kerb(s, ramp(0x90a4cc, 0x8496c0, 0x9cb0d4), 0x2c3c80, 24, rhomb(s, GOLD, ramp(0x1c3c88, 0x3470c8, 0x60a8f0, 0xd0f0ff))); q = abs(s.x - CX) / CX; S = ramp(0x8caad8, 0xc4d8f4, 0xecf4ff, 0xffffff); B = ramp(0x1c4888, 0x3c88d0, 0x84ccf8, 0xf4fcff)
    def sg(q, a, X, Y, l):
        br = np.zeros_like(q, bool)
        for i in range(6): an = i * np.pi / 3; u = X * np.sin(an) - Y * np.cos(an); v = abs(X * np.cos(an) + Y * np.sin(an)); br |= ((v < 2.8) & (u > 0) & (u < 56)) | ((u > 14) & (abs(v - (u - 30) * .8) < 2.6) & (v < 14) & (u > 29)) | ((abs(v - (u - 14) * .8) < 2.6) & (v < 11) & (u > 13))
        return [(q < 74, B[0]), (q < 72, hx(0xb8cce8)), ((q < 72) & (q > 65) & l, S[3]), (q < 63, B[0]), (q < 61, B[1]), ((q < 61) & (s.n[1] > .5), hx(0x4c9ce0)), (br, S[3]), (br & (X + Y > 0) & (s.n[3] > 0), B[2]), (q < 6, B[2])]
    s.disc(655, 74, sg); s.cover(S, 1.02, .95 * np.clip((q - .55) / .45, 0, 1) ** 1.3 - 3 * (np.hypot(s.y - 655, s.x - CX) < 84), .78); s.scat(60, ['.w.', 'www', '.w.'], {'w': 0xffffff}); return s
@road(7)
def r7():   # the caravan road, half given back to the desert
    s = Yer(H, W, 17, 0xb07848); s.joint(s.T == 0, ramp(0x8c5838, 0xb07c4c, 0xd4a464)); M = s.paving(L3, (1, 2, 2), (66, 118), 4, .14, 1.6); s.stones(M, ramp(0xd8a884, 0xc8967a, 0xe4b890, 0xd0a088, 0xdcac7c), 0x7a3450, crack=1.2, hl=1.09); kerb(s, ramp(0xc88c6c, 0xbc7e64, 0xd89c78), 0x6a2c4c, 25, rhomb(s, GOLD, TURQ)); q = abs(s.x - CX) / CX
    def sg(q, a, X, Y, l): return [(q < 78, GOLD[0]), (q < 76, GOLD[2]), ((q < 76) & (q > 71) & l, GOLD[3]), ((q < 76) & (q > 71) & ~l, GOLD[1]), (q < 69, TURQ[0]), (q < 67, TURQ[1]), ((q < 67) & (s.n[2] > .5), TURQ[2]), ((abs(q - 59) < 3) & (np.cos(a * 20) > .2), TURQ[3]), (spike(q, a, 16, 50, 34), GOLD[0]), (spike(q, a, 16, 47, 31), hx(0xf08c40)), (spike(q, a, 16, 47, 31) & l, hx(0xffb858)), (q < 23, GOLD[0]), (q < 21, hx(0xf4e4c0)), (spike(q, a, 8, 17, 8), TURQ[1])]
    s.disc(655, 78, sg); s.cover(ramp(0xc88c50, 0xe8b468, 0xf6cc80, 0xffe4a4), 1.0, .95 * np.clip((q - .5) / .5, 0, 1) ** 1.2 - 3 * (np.hypot(s.y - 655, s.x - CX) < 86), .76, 66); s.tufts(np.stack([s.rd.integers(0, H, 26), s.rd.choice([26, 34, 42, 590, 600, 608], 26)], 1), ramp(0x8c6c34, 0xa08838, 0xc8b04c, 0xf0dc78), .6); return s
@road(8)
def r8():   # slabs of night with the sky drawn on them
    s = Yer(H, W, 18, 0x1c1e50); s.joint(s.T == 0, ramp(0x181a48, 0x282c68, 0x3c4490)); M = s.paving(L3, (1, 1, 1, 2), (100, 150), 4, .10, 1.2); s.stones(M, ramp(0x7880c8, 0x6870b8, 0x868cd0, 0x7074c0, 0x7c8cd4), 0x201860, crack=.8, rim=4); kerb(s, ramp(0x6064a8, 0x54589c, 0x7074b8), 0x1c1854, 22, rhomb(s, GOLD, ramp(0x2c2c80, 0x5064d0, 0xa0b8ff, 0xffffff)), crack=.5); s.line(LN, (0x5868d0, 0xa0b8ff, 0xffffff), 1.3, 4); rd = s.rd; Wt = hx(0xe4ecff); Lb = hx(0xa8bcff)
    for lx in (131, CX, 503):   # signs of the sky, one after another down each lane
        y = int(rd.integers(100, 190))
        while y < H - 90:
            if lx == CX and abs(y - 655) < 190: y += 170; continue
            P = np.array([(y + rd.integers(-60, 61), lx + rd.integers(-64, 65)) for _ in range(rd.integers(4, 7))]); P = P[np.argsort(P[:, 0])]
            for a, b in zip(P, P[1:]):
                n = int(np.hypot(*(b - a)))
                for i in range(n): Yy, Xx = (a + (b - a) * i / n).astype(int); (i % 7 < 5) and s.O.__setitem__((slice(Yy % H, Yy % H + 2), slice(Xx, Xx + 2)), Lb)
            for i, (a, b) in enumerate(P): q = np.hypot(s.y - a, s.x - b); an = np.arctan2(s.x - b, a - s.y); r = 11 if i % 3 == 0 else 7; s.O[spike(q, an, 4, r + 3, 4.6)] = hx(0x4c58b8); s.O[spike(q, an, 4, r, 3.2)] = Wt
            y += int(rd.integers(210, 330))
    B = ramp(0x1c1c5c, 0x4854c0, 0xa8bcff, 0xffffff)
    def sg(q, a, X, Y, l): return [(q < 80, GOLD[0]), (q < 78, GOLD[2]), ((q < 78) & (q > 73) & l, GOLD[3]), ((q < 78) & (q > 73) & ~l, GOLD[1]), (q < 71, B[0]), (q < 69, hx(0x30349c)), ((q < 69) & (s.n[1] > .6), hx(0x4448b8)), ((abs(q - 62) < 2) & (np.cos(a * 28) > 0), B[2]), (spike(q, a, 8, 57, 18), B[1]), (spike(q, a + np.pi / 4, 4, 57, 17), B[2]), (spike(q, a, 4, 57, 17), B[3]), (spike(q, a, 4, 57, 17) & (np.sin(a * 4) > 0), B[2]), (q < 10, GOLD[2]), ((q < 10) & l, GOLD[3])]
    s.disc(655, 80, sg); s.tufts(pick(s, joints(s), 90), ramp(0x20205c, 0x3c4cb0, 0x7890f0, 0xd0dcff), .1); return s
def bridge(t):   # planks across, grain, knots, nails, what the land leaves on them
    R = {1: ((0x8c8058, 0x7c7250, 0x9a8c62, 0x74704c), 0x1c3a38, 0x101c18), 2: ((0xb0745c, 0x9c6654, 0xc08468, 0x946058), 0x3a1c4c, 0x1c1428), 3: ((0x7078c8, 0x6068b8, 0x828ad8, 0x7464c0), 0x201c70, 0x1c50b0), 4: ((0x7c6460, 0x6a5454, 0x8c726a, 0x745c60), 0x2c1430, 0xe05020), 5: ((0x86688c, 0x745a80, 0x967898, 0x7c5c78), 0x241050, 0x180c20), 6: ((0xb0a09c, 0x9c8e92, 0xc0b0a8, 0x948890), 0x3c4488, 0x5c80b8), 7: ((0xd89c60, 0xc88a54, 0xe4ac70, 0xc08458), 0x7a3440, 0x7a4828), 8: ((0x848acc, 0x7278bc, 0x9298d8, 0x7c78c8), 0x201c64, 0x141648)}[t]
    s = Yer(H, W, 30 + t, R[2]); n = 58; d = H / n; F = np.zeros((H, W), int); E = []; rd = s.rd
    if t in (3, 4): v = s.n[1] + .5 * s.n[2]; s.O[v > .2] = hx((0x48c0ff, 0xff9030)[t - 3]); s.O[v > 1.1] = hx((0xc8f8ff, 0xffe070)[t - 3])
    for i in range(n):
        cut = sorted(rd.choice([144, 230, 317, 403, 490], rd.choice((0, 1, 1)), False)); xs = [int(16 + rd.integers(-8, 7))] + list(cut) + [int(618 + rd.integers(-6, 9))]
        for a, b in zip(xs, xs[1:]): s.id += 1; F[int(i * d) + 3:int((i + 1) * d), a + 1:b - 1] = s.id; E.append((int((i + .5) * d), a, b))
    F = s.warp(F, .8); s.T = F; M = F > 0; s.stones(M, ramp(*R[0]), R[1], crack=.25, chip=.2, rim=3, wear=.45, tint=.07); S = hx(R[1])
    for y, a, b in E:   # grain
        c = s.O[y, (a + b) // 2].copy(); lo, lo2, hi = c * .82 + S * .10, c * .58 + S * .2, np.clip(c * 1.14 + 5, 0, 255)
        for _ in range(int((b - a) / 8)):
            yy, xx, m, q, f = y + rd.uniform(-10, 10), int(rd.integers(a + 4, b - 6)), int(rd.integers(14, 90)), (lo, lo, hi, lo2)[rd.integers(4)], rd.uniform(0, 6)
            for u in range(min(m, b - 5 - xx)): s.O[int(yy + 1.3 * np.sin(u * .06 + f)) % H, xx + u] = q
        for _ in range(rd.integers(0, 2)): ky, kx = y + rd.integers(-5, 6), rd.integers(a + 12, max(a + 13, b - 12)); Y, X = np.ogrid[max(0, ky - 8):ky + 9, max(0, kx - 9):kx + 10]; r = np.hypot((Y - ky) * 1.5, X - kx); Z = s.O[max(0, ky - 8):ky + 9, max(0, kx - 9):kx + 10]; r = r[:Z.shape[0], :Z.shape[1]]; Z[r < 7] = lo; Z[r < 5.4] = c; Z[r < 3.9] = lo; Z[r < 2.2] = lo2
        for x in (a + 10, b - 11): s.O[y - 2:y + 2, x - 2:x + 2] = hx(0x2c2430); s.O[y - 2:y, x - 2:x] = hx(0xb0a8b4)
    # the rope or rail at each side
    rp = {2: COPP, 3: ramp(0x2a3aa0, 0x3c90e8, 0x80e0ff, 0xf0ffff), 4: IRON, 5: IRON, 8: GOLD}.get(t)
    for x in (20, 614):
        if rp: s.rail(x, 9, rp, 90)
        else:
            q = s.x - x; m = abs(q) < 10; s.O[abs(q) < 12] = hx(0x3a2420); tw = (s.y + q * 1.3) % 13; Q = ramp(0x7c5030, 0xb48048, 0xe0b46c, 0xffe0a0); s.O[m] = Q[2]; s.O[m & (tw < 4)] = Q[1]; s.O[m & (tw < 1.6)] = Q[0]; s.O[m & (q < -4) & (tw > 5)] = Q[3]; s.O[m & (q > 6)] = Q[1]
    if t == 1: G = ramp(0x24482c, 0x3e7034, 0x72a03c, 0xb8d454); s.moss(M & (s.x > 32) & (s.x < 602), G, .55, 6); s.tufts(np.stack([rd.integers(0, H, 70), rd.choice([30, 38, 46, 588, 596, 604], 70)], 1), G, .5)
    if t == 4: D = edt(M); g = s.n[1] + .4 * s.n[2]; k = M & (D < 5 + 2 * s.n[2]) & (g > .9); s.O[k] = hx(0x8c2c24); k &= D < 3.4 + s.n[3]; s.O[k] = hx(0xf06828); s.O[k & (D < 1.8)] = hx(0xffc850)
    if t == 5: s.scat(14, ['.lb.....', 'lbbbbbd.', '.bdbbblb', '......bd'], {'b': 0xe8d8c8, 'l': 0xfff8ec, 'd': 0x8a7080}); 
    q = abs(s.x - CX) / CX
    if t == 6: s.cover(ramp(0x8caad8, 0xc4d8f4, 0xecf4ff, 0xffffff), 1.0, 1.0 * np.clip((q - .5) / .5, 0, 1) ** 1.3, .78)
    if t == 7: s.cover(ramp(0xc88c50, 0xe8b468, 0xf6cc80, 0xffe4a4), 1.1, .9 * np.clip((q - .5) / .5, 0, 1) ** 1.2, .76, 66)
    if t == 8:
        for i in range(24): y, x = int((i + .5) * 75), int((131, 503, CX)[i % 3] + rd.integers(-50, 51)); qq = np.hypot(s.y - y, s.x - x); an = np.arctan2(s.x - x, y - s.y); s.O[spike(qq, an, 4, 13, 4.4)] = hx(0x4c58b8); s.O[spike(qq, an, 4, 10, 3)] = hx(0xf4f8ff)
    return s
def ground(t):
    s = Yer(N, N, 50 + t, 0); v = s.n[0] + .55 * s.n[1] + .12 * s.n[3]; rd = s.rd
    def field(R, th=(-.55, .25, 1.15)): T = np.digitize(v, th); s.O = np.array(R)[T].copy(); return T
    def meadow(R, n, big=.4, flat=.72):   # grass clings to the borders of the tones, the middles stay calm
        mid = sum(R[1:5]) / 4; T = field([mid + (c - mid) * .52 for c in R[1:5]], (-.75, .15, 1.0)); e = np.zeros((N, N), bool)
        for q in (6, -6): e |= rol(T, q, 0) != T
        P = [(y, x) for y, x in zip(rd.integers(0, N, n), rd.integers(0, N, n)) if e[y, x] or rd.random() > flat]
        for y, x in sorted(P): i = T[y, x]; s.tufts([(y, x)], [R[max(0, i)], R[i + 1], R[min(len(R) - 1, i + 2)], R[min(len(R) - 1, i + 3)]], big)
    def rocks(n, a, b, sh, r=(8, 20)):   # a stone in three tones with its shadow
        for _ in range(n):
            y, x, q = rd.integers(0, N), rd.integers(0, N), rd.uniform(*r); dy, dx = (s.y - y + N / 2) % N - N / 2, (s.x - x + N / 2) % N - N / 2; an = np.arctan2(dy, dx); f = 1 + .13 * np.sin(an * 3 + y) + .08 * np.sin(an * 5 + x); d = np.hypot(dx, dy * 1.35) / (q * f); s.O[np.hypot(dx - 3, (dy - 4) * 1.35) / (q * f) < 1.08] *= .60; s.O[d < 1.08] = hx(sh) * .7; s.O[d < 1] = hx(b); l = (dx * .8 + dy) / q + .18 * s.n[3]; s.O[(d < .95) & (l < .12)] = hx(a); s.O[(d < .9) & (l < -.45)] = np.clip(hx(a) * 1.16 + 8, 0, 255); s.O[(d < .97) & (l > .72)] = hx(sh)
    if t == 1:
        meadow(ramp(0x1c3428, 0x2c5030, 0x487034, 0x72943c, 0xa4bc4c, 0xd8e070), 4200); w = nd.binary_opening(s.n[0] + .4 * s.n[1] < -1.35, iterations=4); s.O[nd.binary_dilation(w, iterations=3)] = hx(0x1c3428); s.O[w] = hx(0x2c7468); s.O[w & (s.n[1] > .1)] = hx(0x3c9080); s.O[w & (np.sin(s.y * .26 + 1.5 * s.n[1]) > .92)] = hx(0xa8f0c0); s.scat(26, ['.gg.', 'gggl', 'gglg', '.gg.'], {'g': 0x72b044, 'l': 0xc0e060}, w)
        s.scat(20, ['..ll..', '.lpppp', 'lpppwd', 'ppwppd', '..ss..', '..ss..'], {'p': 0xa050e0, 'l': 0xe0a0ff, 'd': 0x5a2890, 'w': 0xfff0ff, 's': 0xe8e0c8}, ~w); rocks(5, 0x98a488, 0x748470, 0x3c5450)
    if t == 2: meadow(ramp(0x3a2844, 0x5a4454, 0x7c6058, 0xa08060, 0xc8a468, 0xf0d080), 2600, .3); rocks(9, 0xb898a8, 0x8c7090, 0x4c3868); s.scat(130, ['.ab.', 'aaab', '.ac.', '..c.'], {'a': 0xf89838, 'b': 0xd0582c, 'c': 0x7a2c3c}); s.scat(60, ['.ab', 'aab', 'ab.'], {'a': 0xffd060, 'b': 0xd88830})
    if t == 3:
        meadow(ramp(0x20246c, 0x2c4090, 0x3868b8, 0x4c98d8, 0x80d0f8, 0xd8fbff), 3000, .35); C = {'l': 0xf0ffff, 'm': 0x80e0ff, 'd': 0x3c80e0, 'k': 0x24308c}; V = {'l': 0xfff0ff, 'm': 0xe898ff, 'd': 0xa050d8, 'k': 0x4a2484}
        for q in (C, V): s.scat(13, ['...l....', '..lmk...', '..lmdk..', 'l.lmdk.l', 'lmlmdklm', 'lmdmdkmd', '.mdmddd.', '..kkkk..'], q); s.scat(20, ['.l.', 'lmd', 'lmd', '.k.'], q)
    if t == 4:
        field(ramp(0x3a2c34, 0x4c3c40, 0x60504e, 0x7a6860)); M = s.cells([((j + rd.uniform(-.1, 1.1)) * 75, (i + rd.uniform(-.1, 1.1)) * 75) for j in range(8) for i in range(8)], 10, 0, N); s.stones(M, ramp(0x685854, 0x5c4c4e, 0x746460, 0x64545c), 0x2c1430, crack=.6, rim=4); c = s.n[1] + .5 * s.n[2]; L = ~M; s.O[L] = hx(0x3a2028); D = edt(L, True); s.O[L & (D > 1.6)] = hx(0x8c2c1c); s.O[L & (D > 2.2) & (c > -.6)] = hx(0xe85420); s.O[L & (D > 3) & (c > -.1)] = hx(0xffa030); s.O[L & (D > 3.6) & (c > .7)] = hx(0xffe880)
        rocks(16, 0x8c7874, 0x685658, 0x34242e, (6, 18)); s.scat(60, ['ab', 'bc'], {'a': 0xb0a4a0, 'b': 0x8c7c7c, 'c': 0x4c3c40}); s.scat(26, ['.a', 'ab'], {'a': 0xffd060, 'b': 0xff7028})
    if t == 5: meadow(ramp(0x24163a, 0x3c2850, 0x583c68, 0x78507c, 0xa86888, 0xe09098), 1500, .3, .8); rocks(9, 0x9c80a4, 0x6c5880, 0x2c1c48); s.scat(40, ['..a..', '.aba.', 'abcba', '.aba.', '..d..', '..d..'], {'a': 0xc050b0, 'b': 0xf090d0, 'c': 0xffe0a0, 'd': 0x4a1c50}); s.scat(15, ['.lb.....', 'lbbbbbd.', '.bdbbblb', '......bd'], {'b': 0xe8d8c8, 'l': 0xfff8ec, 'd': 0x8a7080})
    if t == 6:
        field(ramp(0xa4c0e8, 0xc8dcf6, 0xe8f2ff, 0xffffff), (-1.0, -.1, .9)); w = np.sin(s.y * 2 * np.pi / N * 26 + 2.6 * s.n[0] + s.n[1]); s.O[(w > .94) & (v < .9)] = hx(0xffffff); s.O[(w < -.95) & (v > -1)] = hx(0xb4ccee); rocks(7, 0xa0b0d0, 0x7888b0, 0x40508c); s.tufts(np.stack([rd.integers(0, N, 40), rd.integers(0, N, 40)], 1), ramp(0x6c88b8, 0x5c7890, 0x8ca498, 0xd0dcc8), .5); s.scat(60, ['.w.', 'wcw', '.w.'], {'w': 0xffffff, 'c': 0xb0e8ff})
    if t == 7:
        field(ramp(0xe4ae66, 0xecb86c, 0xf6cc80, 0xffdc94), (-1.1, -.1, 1.0)); w = np.sin(s.y * 2 * np.pi / N * 26 + 1.5 * s.n[0] + .5 * s.n[1]); c = s.n[1] * .6 + s.n[0] * .6; s.O[(w > .70) & (c > -.7)] = hx(0xffe4a4); s.O[(w < -.80) & (c > -.7)] = hx(0xe4ac66); s.O[(w < -.96) & (c > .3)] = hx(0xd89c5c); rocks(9, 0xe0a478, 0xb87858, 0x7c4450); s.tufts(np.stack([rd.integers(0, N, 34), rd.integers(0, N, 34)], 1), ramp(0x9c6c3c, 0x98843c, 0xc4b04c, 0xf0e080), .7); s.scat(8, ['.llb..', 'lbbbbd', 'bkbkbd', '.bbbd.', '.d.d..'], {'l': 0xfffaf0, 'b': 0xf0dcc0, 'd': 0xb08868, 'k': 0x6c3c40})
    if t == 8: meadow(ramp(0x1c1c58, 0x2c3080, 0x4450ac, 0x6478d4, 0x9cb0f8, 0xe4ecff), 3600, .35); rocks(6, 0xa0a8e0, 0x6c74b8, 0x2c2c70); s.scat(44, ['..w..', '..w..', 'wwyww', '..w..', '..w..'], {'w': 0xe4ecff, 'y': 0xfff0b0}); s.scat(46, ['.p.', 'pyp', '.p.', '.d.'], {'p': 0xd8a0ff, 'y': 0xfff4d0, 'd': 0x24246c})
    return s
GLOW = {3: (0x48c8ff, 0xd8fbff, 0x58d0ff, 0x7ce4ff, 0xf4ffff, 0x80e0ff, 0xf0ffff, 0xf0a0ff, 0xffecff, 0xc8f8ff, 0x48c0ff), 4: (0xe85420, 0xffa030, 0xffe880, 0xf06820, 0xffd860, 0xf07028, 0xffd060, 0xfff4b0, 0xf06828, 0xffc850, 0xff9030, 0xffe070, 0xff7028), 5: (0xffe0a0,), 8: (0xa0b8ff, 0xffffff, 0xe4ecff, 0xf4f8ff, 0xfff0b0, 0xfff4d0)}   # what shines by itself
if __name__ == '__main__':
    ks = [a for a in sys.argv[1:] if a in 'rbg']
    for t in [int(a) for a in sys.argv[1:] if a.isdigit()] or range(1, 9):
        for k, f in (('r', lambda: RD[t]()), ('b', lambda: bridge(t)), ('g', lambda: ground(t))):
            if ks and k not in ks: continue
            A = np.clip(np.round(f().O), 0, 255).astype('uint8'); I = Image.fromarray(A); q = I.quantize(200, dither=0).convert('RGB'); L = np.zeros(A.shape[:2], bool); v = (A.astype(int) << (16, 8, 0)).sum(-1)
            for c in GLOW.get(t, ()): L |= v == c
            if L.any(): q.putalpha(Image.fromarray(np.where(L, 199, 255).astype('uint8')))
            q.save(f'w/G{t}{k}.png'); b = io.BytesIO(); q.save(b, 'WEBP', lossless=True, quality=100, method=6); open(f'w/G{t}{k}.webp', 'wb').write(b.getvalue()); print(f'G{t}{k}', I.size, len(b.getvalue()) // 1024, 'KB', flush=True)
