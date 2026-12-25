"""The nine fighting rings, painted pixel by pixel like the roads (yer42.py), 64 pixels a metre: python3 halka42.py [land…] → w/G<land>a.png + .webp, 2048 x 2048 = 32 m, the ring itself
15.7 m from the middle. Each floor tells its land: sun wheel of the ruins, the turtle's shell, the clock face, the crystal star, the broken lid of the fire, Erlik's nine points,
the frozen lake, the caravan's sun, the map of the sky. No red on the floor: red is what hurts."""
import sys, io, numpy as np, scipy.ndimage as nd; from PIL import Image; import yer42 as Y; from yer42 import hx, ramp, spike, edt, rol, noise, GOLD, TURQ, COPP, IRON, GLOW
N, M_, P2 = 2048, 64, 2 * np.pi
class Halka(Y.Yer):
    def __init__(s, seed, base):
        s.h = s.w = N; s.rd = np.random.default_rng(seed); s.O = np.zeros((N, N, 3)) + hx(base); s.T = np.zeros((N, N), int); s.id = 0; s.both = False; s.y, s.x = np.mgrid[0:N, 0:N]
        t = [noise(512, 512, k, seed * 7 + i) for i, k in enumerate((5, 12, 29, 60))]; s.n = [np.tile(q, (4, 4)) if i > 1 else np.asarray(Image.fromarray(q.astype('float32')).resize((N, N), Image.BICUBIC), float) for i, q in enumerate(t)]
        s.X, s.Y = s.x - N / 2 + .5, s.y - N / 2 + .5; s.q = np.hypot(s.X, s.Y); s.a = np.arctan2(s.X, -s.Y) % P2; s.lit = s.X + s.Y < 0
    def ring(s, r0, r1, n, gap=5, off=0, jit=.16, miss=0, warp=1.2, cut=0):   # a ring of n wedges, r in metres
        r0, r1 = r0 * M_, r1 * M_; rd = s.rd; A = np.sort((off + (np.arange(n) + rd.uniform(-jit, jit, n)) / n) * P2 % P2); j = np.searchsorted(A, s.a) % n; nx, pv = A[j], A[j - 1]; d = np.minimum((nx - s.a) % P2, (s.a - pv) % P2) * s.q; F = np.where((s.q > r0 + gap / 2) & (s.q < r1 - gap / 2) & (d > gap / 2), j + 1 + s.id, 0)
        for k in range(n):
            if rd.random() < miss: F[F == k + 1 + s.id] = 0
            elif rd.random() < cut: a0 = A[k - 1]; w = (A[k] - a0) % P2; t = rd.uniform(.3, .7); b = (r0 + (r1 - r0) * (t + rd.uniform(-.25, .25) * (((s.a - a0) % P2) / w - .5) * 2)) + 4 * s.n[2]; m = F == k + 1 + s.id; F[m & (s.q > b + 2)] = s.id + n + k + 1; F[m & (abs(s.q - b) <= 2)] = 0
        s.id += 2 * n + 1; F = s.warp(F, warp); s.T = np.where(F > 0, F, s.T); return F > 0
    def metal(s, M, R, lw=4):   # a raised piece of metal or inlay: dark line round it, lit above, shaded below, worn
        D = nd.distance_transform_edt(M); o = nd.binary_dilation(M, iterations=3) & ~M; s.O[rol(M, 5, 4) & ~M] *= .72; s.O[o] = R[0]; s.O[M] = R[2]; up = ~rol(M, lw, 0) | ~rol(M, 0, lw); dn = ~rol(M, -lw, 0) | ~rol(M, 0, -lw); s.O[M & dn] = R[1]; s.O[M & up & ~dn] = R[3]; s.O[M & (s.n[1] + .6 * s.n[2] > 1.9)] = R[1]; k = M & (D > lw) & (s.n[2] + s.n[3] < -2.0); s.O[k] = R[3]
    def band(s, r, w, R, riv=0):
        s.metal(abs(s.q - r * M_) < w, R, 3)
        if riv: d = np.hypot((((s.a / P2 * riv) % 1) - .5) * P2 / riv * s.q, s.q - r * M_); s.O[d < w + 6] = R[0]; s.O[d < w + 4] = R[2]; s.O[(d < w + 3) & s.lit] = R[3]
    def segs(s, L, w):   # thick strokes [(x0, y0, x1, y1)] in metres from the middle
        M = np.zeros((N, N), bool)
        for x0, y0, x1, y1 in (np.array(l) * M_ + N / 2 for l in L):
            a, b, c, d = int(max(0, min(y0, y1) - w - 2)), int(min(N, max(y0, y1) + w + 2)), int(max(0, min(x0, x1) - w - 2)), int(min(N, max(x0, x1) + w + 2))
            if b <= a or d <= c: continue
            yy, xx = np.mgrid[a:b, c:d]; dx, dy = x1 - x0, y1 - y0; t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / max(1e-6, dx * dx + dy * dy), 0, 1); M[a:b, c:d] |= np.hypot(xx - x0 - dx * t, yy - y0 - dy * t) < w
        return M
    def glyph(s, r, a, sz, K):   # strokes standing on the ring, feet to the middle
        x, y = np.sin(a) * r, -np.cos(a) * r; c, q = np.cos(a), np.sin(a); p = lambda u, v: (x + (u * c + v * q) * sz, y + (u * q - v * c) * sz); return [(*p(*i), *p(*j)) for i, j in K]
    RN = [((0, -1), (0, 1)), ((-.5, -1), (-.5, 1)), ((.5, -1), (.5, 1)), ((-.5, 1), (.5, 0)), ((-.5, 0), (.5, 1)), ((-.5, -1), (.5, 0)), ((0, 1), (.55, .4)), ((0, 1), (-.55, .4)), ((-.5, 0), (.5, 0))]
    def runes(s, r, n, sz, off=0, w=4.5): return s.segs([l for i in range(n) for l in s.glyph(r, P2 * (i + off) / n, sz, [s.RN[j] for j in s.rd.choice(9, 3, False)])], w)
    def carve(s, M, dk=.52, hi=1.16): s.O[M] = s.O[M] * dk; e = rol(M, 2, 1) & ~M; s.O[e] = np.clip(s.O[e] * hi + 8, 0, 255)
    def spears(s, r0, r1, n, w, off=0, br=.3):   # long lozenges pointing outward
        a = ((s.a / P2 * n - off + .5) % 1 - .5) * P2 / n; u, v = s.q * np.cos(a) / M_, abs(s.q * np.sin(a)) / M_; m = r0 + (r1 - r0) * br; return (u > r0) & (u < r1) & (v < w * np.where(u < m, (u - r0) / (m - r0), (r1 - u) / (r1 - m)))
    def star(s, n, r1, r2, off=0): return spike(s.q / M_, s.a + off * P2 / n, n, r1, r2)
    def facet(s, M, n, R, off=0):   # a star cut like a stone: one side of every ray lit
        s.metal(M, R, 3); k = M & (np.sin(s.a * n + off * P2) > 0) & nd.binary_erosion(M, iterations=4); s.O[k] = R[1]; k = M & (np.sin(s.a * n + off * P2) <= 0) & nd.binary_erosion(M, iterations=4); s.O[k] = R[2]
    def rim(s, tones, sh, n=40, gem=None): M = s.ring(14.72, 15.95, n, 6, jit=.06); s.stones(M, tones, sh, rim=6, crack=.6); q = abs(s.q - 14.70 * M_) < 5; s.O[q] *= .5; gem and [s.gem(15.32, P2 * (i + .5) / (n // 4), gem) for i in range(n // 4)]
    def gem(s, r, a, C, sz=17): G, T_ = C; x, y = np.sin(a) * r * M_, -np.cos(a) * r * M_; dx, dy = s.X - x, s.Y - y; u, v = abs(dx * np.cos(a) + dy * np.sin(a)), abs(dx * np.sin(a) - dy * np.cos(a)); q = u + v * .8; o = dx + dy < 0; s.O[q < sz + 4] = G[0]; s.O[q < sz + 2] = G[2]; s.O[(q < sz + 2) & o] = G[3]; s.O[q < sz - 4] = G[0]; s.O[q < sz - 5.5] = T_[1]; s.O[(q < sz - 5.5) & o] = T_[2]; s.O[np.hypot(dx + 3, dy + 3) < 2.6] = T_[3]
    def tufta(s, n, R, big=.3, where=None): P = np.argwhere(((s.T == 0) if where is None else where) & (s.q < 15.6 * M_) & (s.y < N - 20) & (s.y > 20)); s.tufts(P[s.rd.integers(0, len(P), n)], R, big)
    def core(s, r): return s.q < r * M_
LEAF = ramp(0x1f4a34, 0x3a7c38, 0x72ac3c, 0xc4dc5c)
def h0():   # the sun wheel of the ruins
    s = Halka(1, 0x2c3a30); s.joint(s.T == 0, ramp(0x24322c, 0x34482f, 0x4c6434)); A = ramp(0xb4a894, 0xa4968a, 0xc0b49a, 0x9c9488, 0xb0a07e); B = ramp(0xd0b488, 0xc2a47c, 0xdcc296, 0xb89a78); M = np.zeros((N, N), bool)
    for r0, r1, n, T, c in ((12.6, 14.7, 34, A, .15), (10.6, 12.6, 28, A, .2), (9.0, 10.5, 40, B, 0), (6.9, 9.0, 22, A, .2), (5.0, 6.9, 18, A, .15), (3.5, 5.0, 24, B, 0), (0, 3.5, 8, A, .2)): m = s.ring(r0, r1, n, 6, miss=.02, cut=c); s.stones(m, T, 0x3a2c58, crack=1.1); M |= m
    s.moss(M, LEAF, .55, 10); s.band(9.75, 9, GOLD, 40); s.band(4.25, 7, GOLD, 24); s.facet(s.spears(4.7, 8.7, 8, .46) | s.spears(4.7, 7.0, 8, .30, .5), 16, GOLD); s.facet(s.spears(5.2, 6.4, 8, .15), 16, TURQ); s.carve(s.runes(13.65, 28, .44)); s.facet(s.star(8, 2.9, 1.5), 8, GOLD); s.facet(s.star(8, 2.0, 1.1, .5), 8, TURQ); D = s.core(.75); s.metal(D, GOLD, 4); s.metal(s.core(.45), ramp(0x5a2a10, 0xf0a030, 0xffd860, 0xfff6c0), 4)
    s.rim(ramp(0xa89c8c, 0x988c84, 0xb4a894), 0x3a2c58, 40, (GOLD, TURQ)); s.moss(s.q > 14.75 * M_, LEAF, .3, 10); s.tufta(900, LEAF, .35); s.scat(240, ['.ab', 'aab', 'bb.'], {'a': 0xf8a838, 'b': 0xd86a28}); return s
def h1():   # the turtle that carries the world: thirteen plates
    s = Halka(2, 0x24443c); s.joint(s.T == 0, ramp(0x1a3230, 0x28483a, 0x3a6040)); G = ramp(0x24482c, 0x3e7034, 0x72a03c, 0xb8d454); A = ramp(0x8c9c80, 0x7c8e78, 0x98a486, 0x74867a, 0x8a9270); BR = ramp(0x28382c, 0x6c8450, 0xb0b45c, 0xf0ec98); w = s.core(7.7); s.O[w] = hx(0x1c5450); s.O[w & (s.n[1] > .2)] = hx(0x2a6c60); s.O[w & (np.sin(s.y * .20 + 1.6 * s.n[1]) > .94)] = hx(0x8cd8b0)
    for r0, r1, n, c in ((12.6, 14.7, 32, .2), (10.4, 12.6, 26, .2), (7.8, 10.3, 12, .1)): m = s.ring(r0, r1, n, 7, miss=.03, cut=c); s.stones(m, A, 0x1c3a48, crack=1.2); s.moss(m, G, .2, 11)
    pl = [(0, 0)] + [(np.sin(P2 * i / 6) * 4.75, -np.cos(P2 * i / 6) * 4.75) for i in range(6)]
    for i, (x, y) in enumerate(pl):
        dx, dy = s.X / M_ - x, s.Y / M_ - y; d = np.max([abs(dx * np.cos(t) + dy * np.sin(t)) for t in (np.pi / 6, np.pi / 2, 5 * np.pi / 6)], 0) + .015 * s.n[2]; s.O[(np.roll(d, (10, 8), (0, 1)) < 2.24) & (d >= 2.24)] *= .6
        for k, (r, c) in enumerate(((2.24, 0x687c5c), (1.92, 0x849470), (1.50, 0x9cac7c), (1.02, 0xb4bc88), (.55, 0x7c8c60))): s.id += 1; m = d < r; s.T[m] = s.id; s.stones(m, [hx(c)], 0x1c3a48, crack=.5, rim=5, tint=.05)
        s.moss(d < 2.24, G, .75, 14)
    s.metal(s.star(6, .62, .34), BR, 3); s.metal(s.runes(9.05, 12, .62, .5, 6), BR, 3); s.band(10.36, 6, BR); s.rim(ramp(0x7c8c78, 0x6c7e6e, 0x88987e), 0x1c3040, 40, (BR, ramp(0x145048, 0x2ca07c, 0x70e0a8, 0xe0ffe0))); s.moss(s.q > 14.75 * M_, G, 0, 12); s.tufta(1300, G, .35, (s.T == 0) & (s.q > 7.7 * M_)); m = {'p': 0xb060f0, 'l': 0xe8b0ff, 'd': 0x5a2c8c, 's': 0xe8e0c8}; s.scat(70, ['..ll..', '.lppp.', 'lpppd.', '..ss..', '..ss..'], m, (s.T == 0) & (s.q > 7.7 * M_)); s.scat(40, ['.gggg.', 'gglggg', 'glgg..', 'gggggg', '.gggg.'], {'g': 0x5c9c44, 'l': 0xb0d860}, w & (s.T == 0)); return s
def h2():   # the clock face, the works open in the middle
    s = Halka(3, 0x2c2038); s.joint(s.T == 0, ramp(0x2a2036, 0x3c2e46, 0x54404e)); A = ramp(0xa88898, 0x967a92, 0xb89690, 0x8c7894, 0xc0a098); IV = ramp(0xf4e0bc, 0xecd4ac, 0xf8e8c8); K = ramp(0x1c1230, 0x3c2848, 0x54385c, 0x8c6880); T = [hx(0x3a2444)]
    s.stones(s.ring(13.2, 14.7, 44, 5, cut=.1), A, 0x2a2454); s.stones(s.ring(12.1, 13.2, 60, 5), A, 0x2a2454); s.stones(s.ring(8.6, 11.95, 12, 4, .5 / 12, 0), IV, 0x8c5470, crack=1.3, tint=.03, wear=.7); s.stones(s.ring(6.9, 8.4, 28, 5), A, 0x2a2454)
    s.metal(s.segs([l for i in range(60) for l in s.glyph(11.45, P2 * i / 60, 1, [((0, -.26 if i % 5 == 0 else -.14), (0, .26 if i % 5 == 0 else .14))])], 5), K, 2)
    for i, n in enumerate('XII I II III IIII V VI VII VIII IX X XI'.split()):
        W_ = {'I': .36, 'V': .74, 'X': .74}; u = -sum(W_[c] for c in n) / 2; L = []
        for c in n: x = u + W_[c] / 2; u += W_[c]; L += {'I': [((x, -.72), (x, .72))], 'V': [((x - .26, .72), (x, -.72)), ((x + .26, .72), (x, -.72))], 'X': [((x - .26, .72), (x + .26, -.72)), ((x + .26, .72), (x - .26, -.72))]}[c]
        s.metal(s.segs(s.glyph(10.0, P2 * i / 12, 1, L), 7), K, 3)
    s.band(12.02, 10, COPP, 48); s.band(8.5, 10, GOLD, 36); s.O[s.core(6.7)] = hx(0x241830); s.O[s.core(6.7) & (s.n[1] > .5)] = hx(0x342440)
    def gear(x, y, r, n, R, sp=6, hub=.22, tw=.055):
        dx, dy = s.X / M_ - x, s.Y / M_ - y; q, a = np.hypot(dx, dy), np.arctan2(dx, -dy); d = np.minimum(abs(((a / P2 * sp) % 1) - .5) * P2 / sp * q, 9); m = ((q < r + .28 * (np.cos(a * n) > -.05)) & (q > r * .74)) | (q < r * hub) | ((d < r * tw * 1.4) & (q < r * .8)); s.O[rol(m, 12, 10) & ~m] *= .55; s.metal(m, R, 5); s.metal((abs(q - r * .87) < .05), [R[0], R[0], R[1], R[2]], 2); b = q < r * .09; s.metal(b, GOLD, 3)
    gear(-1.9, 2.5, 1.75, 16, IRON); gear(2.7, 1.9, 1.5, 14, IRON); gear(.3, -3.2, 1.6, 14, IRON); gear(0, 0, 5.35, 40, COPP); gear(1.5, -.9, 1.25, 12, GOLD); gear(-1.1, -1.5, 1.0, 10, IRON); s.band(6.72, 12, GOLD, 24)
    s.metal(s.segs(s.glyph(0, P2 * .155, 1, [((0, -.7), (0, 5.2))]), 8) | s.segs(s.glyph(0, P2 * .155, 1, [((0, 4.4), (0, 4.6))]), 20), ramp(0x1c1230, 0x4a2c68, 0x7c50a0, 0xc498e0), 4); s.metal(s.core(.42), GOLD, 4); s.rim(ramp(0xb8685c, 0xa85a58, 0xc87864), 0x3a1e48, 48, (GOLD, COPP)); s.scat(150, ['.ab.', 'aaab', '.bc.'], {'a': 0xf09848, 'b': 0xc0603c, 'c': 0x7a3440}, s.q > 6.9 * M_); return s
def h3():   # facets of night, the crystal star under them
    s = Halka(4, 0x1c3a90); s.O[s.n[1] > .3] = hx(0x2a70d0); s.O[s.n[1] + .4 * s.n[2] > 1.1] = hx(0x58d0ff); r = 62; dy = r * 1.5; dx = r * 3 ** .5; M = s.cells([((j + .5) * dy, (i + .5 * (j % 2)) * dx) for j in range(-1, 24) for i in range(-1, 21)], 7, 0, N) & s.core(14.65); s.T *= M; s.stones(M, ramp(0x7078c4, 0x6068b4, 0x8088d0, 0x6a6cbc, 0x7884d4), 0x201c6c, crack=.5, chip=.4, rim=6)
    T = s.T; F = (T * 7919 % 97) % 3 * (T > 0); ang = ((T * 31 % 6) * np.pi / 3); ids = T.max() + 1; cy = np.nan_to_num(nd.mean(s.y, T, range(ids))); cx = np.nan_to_num(nd.mean(s.x, T, range(ids))); d = (s.x - cx[T]) * np.cos(ang) + (s.y - cy[T]) * np.sin(ang); k = (T > 0) & (F == 1) & (d > 10) & (s.D > 6); s.O[k] = np.clip(s.O[k] * 1.12 + 5, 0, 255); k = (T > 0) & (F == 2) & (d > 14) & (s.D > 6); s.O[k] *= .90
    L = ramp(0x2a3aa0, 0x3c90e8, 0x80e0ff, 0xf0ffff); V = ramp(0x5a2a90, 0xb050e0, 0xf0a0ff, 0xffecff); hexp = [(np.sin(P2 * i / 6) * 5.4, -np.cos(P2 * i / 6) * 5.4) for i in range(6)]; seg = lambda st: [(*hexp[i], *hexp[(i + st) % 6]) for i in range(6)]
    def glow(M): D = nd.distance_transform_edt(~M); k = D < 13; s.O[k] = s.O[k] * .55 + hx(0x2a70d0) * .45; s.metal(M, L, 2)
    glow(s.segs(seg(2), 6) | s.segs(seg(1), 5) | (abs(s.q - 9.6 * M_) < 5) | (abs(s.q - 2.5 * M_) < 5)); s.facet(s.spears(9.9, 13.8, 12, .34), 24, L); s.facet(s.spears(9.9, 12.0, 12, .22, .5), 24, V); s.facet(s.star(6, 2.1, .9), 6, L); s.facet(s.star(6, 1.3, .6, .5), 6, V); [s.gem(9.6, P2 * i / 12, (L, V), 22) for i in range(12)]; [s.gem(5.4, P2 * i / 6, (L, V), 24) for i in range(6)]
    s.rim(ramp(0x5a5cb0, 0x5054a4, 0x686cc0), 0x1c1c60, 36, (L, V)); return s
def h4():   # the broken lid of the fire
    s = Halka(5, 0x4a2020); v = s.n[1] + .5 * s.n[2]; s.O[v > -.5] = hx(0x9c2c1c); s.O[v > .1] = hx(0xe85420); s.O[v > .8] = hx(0xffa030); s.O[v > 1.5] = hx(0xffe880); P = []
    while len(P) < 150:
        q = s.rd.uniform(0, N, 2)
        if all(np.hypot(*(q - p)) > 128 for p in P) or s.rd.random() < .002: P.append(q)
    M = s.cells(P, 11, 0, N) & s.core(14.65); s.T *= M; s.stones(M, ramp(0x84706c, 0x746264, 0x94807a, 0x7c6a70, 0x9c8478), 0x2c1430, crack=1.6, rim=6); A = nd.binary_dilation(~M & (v > .3) & s.core(14.6), iterations=4) & M; s.O[A] = s.O[A] * .62 + hx(0xff7030) * .38; k = nd.binary_opening((s.n[0] * .6 + s.n[1] * .6 + .3 * s.n[2] > 1.1) & M, iterations=2); s.O[k] = s.O[k] * .55 + hx(0x5c4c54) * .45; s.O[k & (s.n[3] > 1.1)] = hx(0xa89c98)
    F = ramp(0x3a1c24, 0x9c3c20, 0xf07028, 0xffd060); s.band(11.6, 14, IRON, 36); s.band(6.3, 11, IRON, 24); s.facet(s.spears(6.7, 9.9, 9, .44), 18, ramp(0x2c1a24, 0x5c4850, 0x8c7470, 0xc8a890)); s.facet(s.spears(7.0, 9.0, 9, .18), 18, F); s.facet(s.star(9, 4.6, 2.3), 9, ramp(0x2c1a24, 0x4a3840, 0x6c5858, 0xa88c84)); s.facet(s.star(9, 3.4, 1.7), 9, F); s.metal(s.core(1.25), IRON, 5); s.metal(s.core(.85), ramp(0x5a1c1c, 0xf07028, 0xffd060, 0xfff4b0), 5); s.metal(s.runes(13.15, 24, .5, .5), F, 2)
    s.rim(ramp(0x6a585c, 0x5c4c54, 0x786668), 0x241430, 40, (ramp(0x2c1a24, 0x5c4850, 0x8c7470, 0xb89c88), ramp(0x5a1c1c, 0xe05020, 0xffa040, 0xffe890))); return s
def h5():   # Erlik's nine points
    s = Halka(6, 0x1c1226); s.joint(s.T == 0, ramp(0x160e20, 0x241832, 0x382444)); A = ramp(0x8a7094, 0x7a628a, 0x9a7e9c, 0x74608c, 0x926e88); V = ramp(0x4a1c5c, 0x843c88, 0xc068b0, 0xf4a8dc)
    for r0, r1, n, c in ((12.5, 14.7, 27, .1), (9.9, 12.5, 18, .25), (6.6, 9.9, 18, .2), (3.2, 6.6, 9, .2), (0, 3.2, 9, 0)): m = s.ring(r0, r1, n, 7, .5 / n, 0, cut=c); s.stones(m, A, 0x241050, crack=1.5, rim=6); s.moss(m, V, 1.1, 8)
    pt = [(np.sin(P2 * i / 9) * 9.75, -np.cos(P2 * i / 9) * 9.75) for i in range(9)]; s.metal(s.segs([(*pt[i], *pt[(i + 4) % 9]) for i in range(9)], 8), GOLD, 3); s.band(9.98, 16, IRON, 54); s.band(12.45, 11, IRON); s.band(4.5, 8, IRON, 27); s.facet(s.star(9, 3.3, 1.6), 9, IRON); s.facet(s.star(9, 2.3, 1.1), 9, GOLD); s.metal(s.core(.8), IRON, 4); s.metal(s.core(.5), ramp(0x6c3c50, 0xd8b8a8, 0xf8e0c0, 0xfffaf0), 4); s.O[(abs(s.X) < 6) & (abs(s.Y) < 24)] = hx(0x1e1628)
    SK = ['....lllll....', '..llbbbbbbd..', '.lbbbbbbbbbd.', '.lbbbbbbbbbd.', 'lbbbbbbbbbbbd', 'lbkkkbbbkkkbd', 'lbkkkkbkkkkbd', '.bkkkbbbkkkd.', '.dbbbbkbbbbd.', '..dbbkkkbbd..', '...bbbbbbb...', '...bkbkbkb...', '...dbdbdbd...']
    for x, y in pt: q = np.hypot(s.X - x * M_, s.Y - y * M_); s.metal(q < 40, IRON, 4); s.metal(abs(q - 33) < 2.5, GOLD, 2); s.spr([''.join(c * 3 for c in r) for r in SK for _ in range(3)], {'l': 0xfff8ec, 'b': 0xe8d8c8, 'd': 0x9a8090, 'k': 0x241832}, int(x * M_ + N / 2 - 19), int(y * M_ + N / 2 - 20))
    s.metal(s.runes(13.55, 27, .5, .5), ramp(0x3a1c4c, 0x9c60c0, 0xd8a0f0, 0xfff0ff), 2); s.rim(ramp(0x6a5678, 0x5e4c6e, 0x786284), 0x1c1040, 36, (IRON, GOLD)); return s
def h6():   # the frozen lake, swept clear by the wind
    s = Halka(7, 0x5c98dc); v = s.n[0] + .6 * s.n[1]; s.O[v > .5] = hx(0x74b0ec); s.O[v > 1.3] = hx(0x90c8f8); s.O[v < -.7] = hx(0x4884cc); s.O[v < -1.5] = hx(0x3870b8); sl = np.sin((s.X + s.Y * .8) * .024 + 1.4 * s.n[0]); s.O[sl > .975] = hx(0xb4dcfc); A = ramp(0xa4bcdc, 0x94aed4, 0xb0c8e4, 0x9cb4e0, 0xa8b8d4); S = ramp(0x8caad8, 0xc4d8f4, 0xecf4ff, 0xffffff); L = []; rd = s.rd
    def crack(x, y, a, l, w, d=0):
        while l > 0:
            q = rd.uniform(.4, .9); a += rd.uniform(-.5, .5); X, Z = x + np.sin(a) * q, y - np.cos(a) * q; L.append((w, (x, y, X, Z))); x, y = X, Z; l -= q; w *= .95
            if d < 2 and rd.random() < .3: crack(x, y, a + rd.choice((-1, 1)) * rd.uniform(.5, 1.1), l * .5, w * .7, d + 1)
    for i in range(9): crack(np.sin(P2 * i / 9) * 3.6, -np.cos(P2 * i / 9) * 3.6, P2 * i / 9, rd.uniform(6, 11), 4.4)
    M = np.zeros((N, N), bool)
    for w, l in L: M |= s.segs([l], max(1.4, w))
    s.O[rol(M, 4, 3) & ~M] = hx(0x3c78c4); s.O[M] = hx(0xe8f8ff)
    for r0, r1, n, ms in ((12.4, 14.7, 30, .05), (9.0, 10.4, 26, .10), (0, 3.3, 8, 0)): m = s.ring(r0, r1, n, 7, miss=ms, cut=.12); s.O[nd.binary_dilation(m, iterations=6) & ~m] *= .80; s.stones(m, A, 0x2c3c90, crack=.9, rim=5)
    SV = ramp(0x2c4c90, 0x7ca0d8, 0xb8d4f8, 0xffffff); B = ramp(0x1c4888, 0x3c88d0, 0x84ccf8, 0xf4fcff); s.band(3.35, 9, SV, 24); s.facet(s.spears(3.8, 8.3, 8, .40) | s.spears(3.8, 6.3, 8, .26, .5), 16, SV); br = []
    for i in range(6): br += s.glyph(0, P2 * i / 6, 1, [((0, 0), (0, 2.7)), ((0, 1.2), (.5, 1.75)), ((0, 1.2), (-.5, 1.75)), ((0, 1.9), (.42, 2.35)), ((0, 1.9), (-.42, 2.35))])
    s.metal(s.segs(br, 6), B, 3); s.carve(s.runes(13.6, 26, .46, .5)); s.rim(ramp(0x90a4cc, 0x8496c0, 0x9cb0d4), 0x2c3c80, 40, (SV, B)); r = s.q / M_ / 15; k = s.cover(S, 1.15, .85 * np.clip((r - .62) / .4, 0, 1) - 3 * (r < .3), .78); s.scat(200, ['.w.', 'www', '.w.'], {'w': 0xffffff}); return s
def h7():   # the caravan's sun, half given back to the sand
    s = Halka(8, 0xb07848); s.joint(s.T == 0, ramp(0x8c5838, 0xb07c4c, 0xd4a464)); A = ramp(0xd8a884, 0xc8967a, 0xe4b890, 0xd0a088, 0xdcac7c); TQ = ramp(0x2c9890, 0x24848c, 0x44ac9c, 0x1c7484); OR = ramp(0xe08c48, 0xd07c40, 0xec9c58)
    for r0, r1, n, T, c, j in ((12.2, 14.7, 26, A, .2, .16), (11.1, 12.2, 66, TQ, 0, .05), (8.1, 11.1, 18, A, .2, .16), (7.0, 8.1, 48, OR, 0, .05), (3.5, 7.0, 16, A, .2, 0), (0, 3.5, 8, A, 0, .1)): m = s.ring(r0, r1, n, 6, 0, j, .02, cut=c); s.stones(m, T, 0x7a3450, crack=1.1, hl=1.09)
    s.band(11.1, 7, GOLD); s.band(8.1, 7, GOLD); s.facet(s.star(16, 6.7, 4.4), 16, ramp(0x7a3c2c, 0xe07c34, 0xf8a848, 0xffd880)); s.band(3.6, 9, GOLD, 32); s.facet(s.star(8, 3.0, 1.4), 8, TURQ); s.facet(s.star(8, 2.0, 1.0, .5), 8, GOLD); s.metal(s.core(.62), ramp(0x7a3c2c, 0xf0b440, 0xffe48c, 0xfffbe0), 4); s.facet(s.spears(8.5, 10.7, 16, .32, .5), 32, TURQ); s.carve(s.runes(13.4, 22, .5), .6); s.rim(ramp(0xc88c6c, 0xbc7e64, 0xd89c78), 0x6a2c4c, 40, (GOLD, TURQ)); r = s.q / M_ / 15; s.cover(ramp(0xc88c50, 0xe8b468, 0xf6cc80, 0xffe4a4), 1.15, .85 * np.clip((r - .6) / .4, 0, 1) - 3 * (r < .28), .76, 150); s.tufta(60, ramp(0x8c6c34, 0xa08838, 0xc8b04c, 0xf0dc78), .6, s.q > 14 * M_); return s
def h8():   # the map of the sky
    s = Halka(9, 0x1c1e50); s.joint(s.T == 0, ramp(0x181a48, 0x282c68, 0x3c4490)); A = ramp(0x7880c8, 0x6870b8, 0x868cd0, 0x7074c0, 0x7c8cd4); NT = ramp(0x34389c, 0x2c3090, 0x3c42a8); W_, Lb = hx(0xe4ecff), hx(0xa8bcff); rd = s.rd
    s.stones(s.ring(12.6, 14.7, 24, 6, jit=0, cut=.1), A, 0x201860); s.stones(s.ring(5.0, 12.5, 12, 5, jit=0), NT, 0x141048, crack=.5, wear=.8, rim=4, tint=.03); s.stones(s.ring(2.6, 4.95, 12, 5, jit=0), A, 0x201860); s.stones(s.ring(0, 2.55, 8, 5, jit=0), NT, 0x141048); SL = ramp(0x2a2a80, 0x5868d0, 0xa0b8ff, 0xffffff); k = nd.binary_opening((s.n[0] * .5 + s.n[1] * .8 > 1.0) & (s.q > 5.1 * M_) & (s.q < 12.4 * M_) & (s.T > 0), iterations=3); s.O[k] = s.O[k] * .7 + hx(0x7c5cd0) * .3
    for r in (5.7, 8.7, 11.7): s.metal((abs(s.q - r * M_) < 2.6) & (np.cos(s.a * r * 12) > -.5), SL, 1)
    def st(x, y, r): dx, dy = s.X / M_ - x, s.Y / M_ - y; q, a = np.hypot(dx, dy), np.arctan2(dx, -dy); s.O[spike(q, a, 4, r + .07, r * .36 + .03)] = hx(0x4c58b8); s.O[spike(q, a, 4, r, r * .30)] = W_
    for _ in range(170): r, a = rd.uniform(5.3, 12.2), rd.uniform(0, P2); st(np.sin(a) * r, -np.cos(a) * r, rd.uniform(.08, .16))
    for k in range(8):
        R = np.sort(rd.uniform(6.2, 11.4, 5)); a = P2 * k / 8 + rd.uniform(-.28, .28, 5); P = [(np.sin(b) * r, -np.cos(b) * r) for r, b in zip(R, a)]; L = [(*(np.array(p) * .97 + np.array(q) * .03), *q) for p, q in zip(P, P[1:])]; m = s.segs(L, 2.4); s.O[m] = Lb
        for i, p in enumerate(P): st(*p, .42 if i == 2 else .28)
    s.band(12.55, 9, GOLD, 48); s.band(5.0, 8, GOLD, 24); s.facet(s.spears(2.9, 4.8, 12, .26), 24, SL); s.facet(s.star(8, 2.3, .85), 8, SL); s.facet(s.star(4, 2.3, .7), 4, ramp(0x7a5c2c, 0xf0b440, 0xffe48c, 0xfff4d0)); s.metal(s.core(.4), GOLD, 3); s.metal(s.runes(13.6, 24, .48, .5), SL, 2); s.rim(ramp(0x6064a8, 0x54589c, 0x7074b8), 0x1c1854, 40, (GOLD, ramp(0x2c2c80, 0x5064d0, 0xa0b8ff, 0xffffff))); return s
if __name__ == "__main__":
    for t in [int(a) for a in sys.argv[1:]] or range(9):
        s = globals()[f'h{t}'](); A = np.clip(np.round(s.O), 0, 255).astype('uint8'); I = Image.fromarray(A); q = I.quantize(180, dither=0).convert('RGB'); L = np.zeros(A.shape[:2], bool); v = (A.astype(int) << (16, 8, 0)).sum(-1)
        for c in GLOW.get(t, ()): L |= v == c
        if L.any(): q.putalpha(Image.fromarray(np.where(L, 199, 255).astype('uint8')))
        q.save(f'w/G{t}a.png'); b = io.BytesIO(); q.save(b, 'WEBP', lossless=True, quality=100, method=6); open(f'w/G{t}a.webp', 'wb').write(b.getvalue()); print(f'G{t}a', I.size, len(b.getvalue()) // 1024, 'KB', flush=True)
