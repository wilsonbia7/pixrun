"""V50 · python halka50.py [lands…] → w/G<land>a.webp : the nine fighting rings of ../v42/halka42.py (same drawings, same places), built as a relief and lit like the roads (yol50.py). 2048 x 2048 = 32 m."""
import sys, os, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H_ + '/../v42'); import yol50 as Y5; from yol50 import nz, sm, grad, F, grow, tuft, leaves, flower; from paket50 import webp
import halka42 as Q; from yer42 import rol, GLOW
N, M_ = 2048, 64; h1_ = lambda c: Y5.hx(c); r01 = lambda R: np.array(R, F) / 255
class Net(Q.Halka):
    both = False
    def __init__(s, seed, base):
        super().__init__(seed, base); s.n = [np.tile(nz(N, N, c, seed * 9 + i, o), (1, 1)) for i, (c, o) in enumerate(((5, 4), (13, 4), (40, 4), (120, 3)))]; s.H = np.full((N, N), -5, F); s.S = np.zeros((N, N), F); s.B = []; s.L = []
        s.w = s.h = N; s.seed = seed
    def edt(s, M):   # only where there is something
        y, x = np.where(M.any(1))[0], np.where(M.any(0))[0]; o = np.zeros((N, N), F)
        if len(y): W = (slice(max(0, y[0] - 1), y[-1] + 2), slice(max(0, x[0] - 1), x[-1] + 2)); o[W] = nd.distance_transform_edt(M[W])
        return o
    def stones(s, M, tones, sh, hl=1, crack=1, chip=1, rim=3, wear=1, tint=.06):
        T = s.T * M; m = s.T.max() + 1; rd = s.rd; E = np.zeros(T.shape, bool)
        for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): E |= np.roll(T, d, ax) != T
        D = s.edt(~E & (T > 0)); s.D = D; B = np.array(tones, F)[rd.integers(0, len(tones), m)] * rd.uniform(1 - tint, 1 + tint, (m, 1)).astype(F); oy, ox = rd.integers(0, N, m), rd.integers(0, N, m); YY, XX = (np.arange(N)[:, None] + oy[T]) % N, (np.arange(N)[None] + ox[T]) % N; a, b, c, d = (n[YY, XX] for n in s.n)
        t = np.clip(D / (rim * 1.7 * (1 + .18 * c)), 0, 1); k = T > 0; pit = sm(1.5, 2.6, c * .7 + d * .7); h = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) * (3.2 + rim * .5) + rd.uniform(-1.1, 1.0, m)[T] + .5 * b + .35 * c + .16 * d - pit * 1.1
        col = B[T] * (1 + .05 * a + .06 * b + .045 * c + .03 * d - .1 * pit)[..., None] * (1 + .12 * np.clip(1 - D / (rim * 2.6), 0, 1) * sm(0, .5, t))[..., None]; s.O[k] = col[k]; s.H[k] = h[k]; s.S[k] = .16; return k
    def joint(s, M, R): v = np.clip(.5 + .22 * s.n[2] + .2 * s.n[3], 0, 1); s.O[M] = (grad(r01(R), v) * 255)[M]; s.H[M] = -5 + (.8 * s.n[2] + .7 * s.n[3])[M]
    def raise_(s, M, col, h, spec=.9, b=3.0):
        D = s.edt(M); t = np.clip(D / b, 0, 1); base = np.maximum(nd.gaussian_filter(s.H, 8), 0); s.H[M] = (base + h * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)))[M]; s.O[M] = (col * (1 + .05 * s.n[2] + .05 * s.n[3])[..., None])[M]; s.S[M] = spec; return D
    def metal(s, M, R, lw=4): s.raise_(M, R[2] * .8 + R[3] * .2 if len(R) > 3 else R[2], 2.5 + lw, .9, lw + 1.5)
    def facet(s, M, n, R, off=0):
        D = s.raise_(M, R[2] * .85 + R[3] * .15, 3, 1, 2); s.H[M] += np.minimum(D * .42, 7)[M]
    def carve(s, M, dk=.52, hi=1.16): D = s.edt(M); s.H[M] -= np.minimum(D * 1.6, 5)[M]; s.O[M] *= .74
    def moss(s, M, R, k=.75, reach=5):
        D = s.edt(M); v = s.n[0] * .6 + s.n[1] * .6 + s.n[2] * .35 - k + np.clip(1 - D / (reach * 1.6), -.6, 1) * 1.4; a = (sm(.55, .95, v) * M); f = s.n[3]; s.O[:] = s.O * (1 - a[..., None]) + grad(r01(R), np.clip(.42 + .16 * f + .1 * s.n[2], 0, 1)) * 255 * a[..., None]; s.H[:] = s.H * (1 - a) + a * (np.maximum(s.H, -1) * .6 + 4 + 1.2 * f); s.S *= 1 - a
    def cover(s, R, k, bias, sh=.72, rip=0):
        v = s.n[0] * .62 + s.n[1] * .5 + s.n[2] * .16 + s.n[3] * .04 + bias; t = sm(k, k + .55, v); a = sm(.02, .22, t); hh = np.maximum(nd.gaussian_filter(s.H, 6), 0) * .35 + 3 + 11 * np.sqrt(t) + .5 * s.n[2]
        if rip: hh += 2.2 * t * np.sin(s.y * 2 * np.pi / N * rip * 1.4 + 2.2 * s.n[0] + .8 * s.n[1])
        s.O[:] = s.O * (1 - a[..., None]) + grad(r01(R), np.clip(.62 + .12 * s.n[1] + .06 * s.n[2], 0, 1)) * 255 * a[..., None]; s.H[:] = s.H * (1 - a) + hh * a; s.S *= 1 - a; return a > .5
    def rim(s, tones, sh, n=40, gem=None):
        M = s.ring(14.72, 15.95, n, 6, jit=.06); s.stones(M, tones, sh, rim=9); s.H[M] += 5; q = abs(s.q - 14.70 * M_) < 5; s.H[q] = -7; s.O[q] *= .6; gem and [s.gem(15.32, Q.P2 * (i + .5) / (n // 4), gem) for i in range(n // 4)]
    def gem(s, r, a, C, sz=17):
        G, T_ = C; x, y = np.sin(a) * r * M_, -np.cos(a) * r * M_; W = (slice(max(0, int(y + N / 2) - 40), int(y + N / 2) + 40), slice(max(0, int(x + N / 2) - 40), int(x + N / 2) + 40)); dx, dy = s.X[W] - x, s.Y[W] - y; q = abs(dx * np.cos(a) + dy * np.sin(a)) + abs(dx * np.sin(a) - dy * np.cos(a)) * .8; o = sm(sz + 3, sz + 1.5, q); g = sm(sz - 4, sz - 5.5, q)
        s.O[W] = s.O[W] * (1 - o[..., None]) + (G[2] * 1.05) * (o - g)[..., None] + T_[2] * g[..., None]; s.H[W] = np.maximum(s.H[W], 0) * (1 - o * .5) + o * 7 + g * (sz - q) * .55; s.S[W] = np.maximum(s.S[W], o)
    def tufts(s, P, R, big=.35, fan=None): s.B += tuft(s.rd, [p for p in P], r01(R), (7, 17), (3, 7), 5, 1.3)
    def scat(s, n, rows, pal, where=None): s.L.append((n, [int(v) for v in pal.values()], where, len(rows)))
    def spr(s, rows, pal, x, y):   # the skull on its boss, drawn finely
        if len(rows) < 30: return
        q = 6; Z = Image.new('L', (40 * q, 42 * q), 0); K = Image.new('L', Z.size, 0); d, k = ImageDraw.Draw(Z), ImageDraw.Draw(K); e = lambda D, a, b, c, f, v=255: D.ellipse([a * q, b * q, c * q, f * q], fill=v); e(d, 4, 2, 36, 29); d.rounded_rectangle([11 * q, 22 * q, 29 * q, 38 * q], 4 * q, fill=255); e(k, 8, 13, 18, 23); e(k, 22, 13, 32, 23); k.polygon([(20 * q, 22 * q), (17.5 * q, 28 * q), (22.5 * q, 28 * q)], fill=255); [k.line([(u * q, 31 * q), (u * q, 38 * q)], fill=255, width=q) for u in (15, 18.4, 21.7, 25)]
        A = np.asarray(Z.resize((40, 42), 1), F) / 255; B = np.asarray(K.resize((40, 42), 1), F) / 255; W = (slice(y, y + 42), slice(x, x + 40)); h, w = s.H[W].shape; A, B = A[:h, :w], B[:h, :w]; D = nd.distance_transform_edt(A > .5); s.O[W] = s.O[W] * (1 - A[..., None]) + (np.array((236, 222, 204)) * (1 - B[..., None]) + np.array((34, 22, 48)) * B[..., None]) * A[..., None]; s.H[W] = s.H[W] * (1 - A) + A * (8 + 7 * np.sqrt(np.clip(D / 14, 0, 1)) - 7 * B); s.S[W] = A * .3 * (1 - B)
def make(t):
    ns = dict(vars(Q)); ns['Halka'] = Net
    class L(Net):
        def __init__(s, *a): super().__init__(*a); s.T0 = 1
    for k in ('nd',): pass
    f = getattr(Q, f'h{t}'); s = type(f)(f.__code__, ns, f.__name__, f.__defaults__)()
    O = np.clip(s.O, 0, 255).astype('uint8'); v = (O.astype(int) << (16, 8, 0)).sum(-1); G = np.zeros((N, N), F)
    if t in (3, 4):   # light under the floor where no stone lies
        o = (s.T == 0) & (s.H < 0); V = s.n[1] + .5 * s.n[2]; D = np.clip(s.edt(o) / 5, 0, 1); R = (Y5.ramp(0x1c3a90, 0x2a70d0, 0x48c8ff, 0xe8fcff), Y5.ramp(0x5a1410, 0xb03018, 0xf06420, 0xffb038, 0xfff0a0))[t - 3]; g = np.clip(.40 + .26 * V, 0, .95) * D * o; a = np.clip(g * 1.4, 0, 1)[..., None]; s.O[:] = s.O * (1 - a) + grad(R, g) * 255 * a; G = np.maximum(G, g)
    if t in (3, 8):   # drawn lines of light
        C = O / 255.; k = (C.max(-1) > .86) & (C[..., 2] > .9) & (C[..., 0] < (.80 if t == 3 else 1.0)) & (s.q < 14.6 * M_); g = nd.gaussian_filter(k.astype(F), .7) * .75; G = np.maximum(G, g)
    y = Y5.Yer.__new__(Y5.Yer); y.h = y.w = N; y.both = True; y.H = nd.gaussian_filter(s.H, .8); y.C = nd.gaussian_filter(np.clip(s.O, 0, 255).astype(F) / 255, (.6, .6, 0)); y.S = nd.gaussian_filter(s.S, .7); y.G = G; y.n = s.n
    if G.any(): y.halo(h1_((0x2c8cf0, 0xe04818)[t - 3] if t < 8 else 0x3c58e0), .5, 7)
    I = y.lit(k=.34, amb=.46, sun=.72); I = I + .5 * (I - nd.gaussian_filter(I, (1.1, 1.1, 0))); I = np.clip(I, 0, 1)
    if s.B: I = grow(I, s.B)
    for n, c, w, r in s.L:
        if t in (0, 2): I = leaves(I, s.rd, int(n * .7), c[:3], 7)
        elif t in (1, 3, 5): I = flower(I, s.rd, n // 2, (c[0], c[1]), 3.4, w)
    return s, I, G
if __name__ == '__main__':
    for t in [int(a) for a in sys.argv[1:]] or range(9):
        s, I, G = make(t); O = np.asarray(Image.open(f'{H_}/../v42/w/G{t}a.webp').convert('RGB')).astype(F) / 255; k = s.q < 15.6 * M_; I = np.clip(I * (O[k].mean() / I[k].mean()) ** .8, 0, 1); a = np.round(np.where(G > .04, .95 - .20 * np.clip(G, 0, 1), 1) * 255).astype('uint8'); Z = np.dstack([np.round(I * 255).astype('uint8'), a]); webp(Z, f'G{t}a.webp', 78); Image.fromarray(Z[..., :3]).save(f'{H_}/w/G{t}a.png')
