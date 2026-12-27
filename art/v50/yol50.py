"""V50 · python yol50.py [lands…] [r|b|g] → w/G<land>r|b|g.webp : roads, bridges and grounds of all lands as a relief under one light. 144 px a metre: road and bridge 1268 x 3600
(8.8 x 25 m), ground 1024 x 1024 (8.33 m). Every picture repeats without a seam. A field of heights is built (stones, planks, metal, snow, sand), then lit from the upper left.
Alpha: 242 and more = plain, below it glows (0.95 - 0.18 = full light). ASSET SLOT (ground): LGR"""
import sys, os, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
from scipy.spatial import cKDTree
from yer50 import fbm; from paket50 import webp; H_ = os.path.dirname(os.path.abspath(__file__))
F = np.float32; hx = lambda c: np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], F) / 255; ramp = lambda *c: np.array([hx(x) for x in c], F)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * (t[..., None] if a.ndim == 3 or b.ndim == 3 or np.ndim(t) == 2 and np.ndim(a) != 2 else t)
def grad(R, v): k = np.linspace(0, 1, len(R)); return np.stack([np.interp(v, k, R[:, i]) for i in range(3)], -1).astype(F)
def nz(h, w, n, s, o=5):   # value noise, repeats both ways; n = cells across
    r = np.random.default_rng(s); Z = np.zeros((h, w), F); q = 0
    for k in range(o):
        c = n * 2 ** k; m = max(1, round(c * h / w)); G = r.random((m, c)).astype(F); X = np.arange(w) / w * c; Y = np.arange(h) / h * m; i, j = X.astype(int), Y.astype(int); a, b = (X - i).astype(F), (Y - j)[:, None].astype(F); a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); i2, j2 = (i + 1) % c, (j + 1) % m; p = .55 ** k; q += p
        Z += p * ((G[j][:, i] * (1 - a) + G[j][:, i2] * a) * (1 - b) + (G[j2][:, i] * (1 - a) + G[j2][:, i2] * a) * b)
    Z /= q; return (Z - Z.mean()) / Z.std()
PH = {}
class Yer:
    def __init__(s, h, w, seed):
        s.h, s.w, s.rd = h, w, np.random.default_rng(seed); s.n = [nz(h, w, c, seed * 9 + i, o) for i, (c, o) in enumerate(((3, 4), (9, 4), (26, 4), (80, 3)))]; s.y, s.x = np.mgrid[0:h, 0:w].astype(F); s.x = s.x / 2; s.y = s.y / 2   # places in half dots, as before
        s.H = np.zeros((h, w), F); s.C = np.zeros((h, w, 3), F); s.G = np.zeros((h, w), F); s.S = np.zeros((h, w), F); s.T = np.zeros((h, w), int); s.id = 0; s.both = w == h
    def edt(s, M, r=60):   # distance inside M, over the seam
        q = np.concatenate([M[-r:], M, M[:r]]); 
        if s.both: q = np.concatenate([q[:, -r:], q, q[:, :r]], 1); return nd.distance_transform_edt(q)[r:-r, r:-r].astype(F)
        return nd.distance_transform_edt(q)[r:-r].astype(F)
    def bl(s, X, k): return nd.gaussian_filter(X, k, mode='wrap' if s.both else ('wrap', 'nearest'))
    def cells(s, P, gap, x0, x1, wob=1.6):
        P = np.array(P); h, w = s.h / 2, s.w / 2; Q = np.vstack([P + (dy, dx) for dy in (-h, 0, h) for dx in ((-w, 0, w) if s.both else (0,))]); d, i = cKDTree(Q).query(np.stack([s.y + wob * s.n[2], s.x + wob * np.roll(s.n[2], 71, 0)], -1).reshape(-1, 2), 2); d = d.reshape(s.h, s.w, 2); i = i.reshape(s.h, s.w, 2)
        e = (d[..., 1] ** 2 - d[..., 0] ** 2) / (2 * np.linalg.norm(Q[i[..., 1]] - Q[i[..., 0]], axis=-1) + 1e-6); M = (e > gap / 2) & (s.x >= x0) & (s.x < x1); s.T = np.where(M, i[..., 0] % len(P) + 1 + s.id, s.T); s.id += len(P); return M
    def hexes(s, r, gap): ny = int(round(900 * 2 / (r * 1.5) / 2)) * 2; dy = 1800 / ny; dx = dy / 1.5 * 3 ** .5; return s.cells([((j + .5) * dy, 317 + (i + .5 * (j % 2)) * dx) for j in range(ny) for i in range(-9, 10)], gap, 39, 595, 1.0)
    def cobbles(s, r, gap, x0, x1): ny = int(1800 / r); dy = 1800 / ny; nx = int(round((x1 - x0) / r / 1.08)); dx = (x1 - x0) / nx; return s.cells([((j + .5 + s.rd.uniform(-.13, .13)) * dy, x0 + (i + .5 * (j % 2) + .25 + s.rd.uniform(-.13, .13)) * dx) for j in range(ny) for i in range(-1, nx + 1)], gap, x0, x1)
    def paving(s, cols, split, dl, gap=4, broken=.12, rnd_=5, warp=1.7):   # slabs lane by lane; corners worn round
        T = np.zeros((s.h, s.w), int); D = np.full((s.h, s.w), -9, F); X = s.x + warp * np.roll(s.n[2], 71, 0); Y = s.y + warp * s.n[2]
        def put(e, f, p, q, cut=None):
            s.id += 1; i0, i1 = int(p * 2) - 12, int(q * 2) + 12; R = np.arange(i0, i1) % s.h; a, b = max(0, int(e * 2) - 10), min(s.w, int(f * 2) + 10); yy = Y[R, a:b] - s.y[R, a:b] + np.arange(i0, i1)[:, None] / 2; xx = X[R, a:b]; g = gap / 2
            dx, dy = np.minimum(xx - e - g, f - g - xx), np.minimum(yy - p - g, q - g - yy); r = rnd_; d = np.where((dx < r) & (dy < r), r - np.hypot(r - dx, r - dy), np.minimum(dx, dy))
            if cut is not None: (t0, t1, sg, ph) = cut; m = p + (q - p) * (t0 + (t1 - t0) * (xx - e) / (f - e)) + 2.2 * np.sin(xx * .16 + ph) + 1.1 * np.sin(xx * .47 + ph * 2); d = np.minimum(d, (yy - m) * sg - 1.0)
            k = d > D[R, a:b]; Z = T[R, a:b]; Z[k & (d > 0)] = s.id; T[R, a:b] = Z; Z = D[R, a:b]; D[R, a:b] = np.maximum(Z, d)
        for a, b in cols:
            y0 = s.rd.uniform(0, 60); ys = [0]
            while ys[-1] < 1800 - dl[0] * 1.3: ys.append(ys[-1] + s.rd.uniform(*dl))
            ys = [q / ys[-1] * 1800 + y0 for q in ys]
            for p, q in zip(ys, ys[1:]):
                n = s.rd.choice(split); xs = [a] + [a + (b - a) * (i + s.rd.uniform(-.16, .16)) / n for i in range(1, n)] + [b]
                for e, f in zip(xs, xs[1:]):
                    if s.rd.random() < broken and q - p > 40: t = (*s.rd.uniform(.3, .7, 2), s.rd.uniform(0, 6)); put(e, f, p, q, (t[0], t[1], -1, t[2])); put(e, f, p, q, (t[0], t[1], 1, t[2]))
                    else: put(e, f, p, q)
        s.T = np.where(T > 0, T, s.T); return T > 0
    def per(s): return s.T.max() + 1
    def stones(s, M, tones, rim=9, hi=5.0, rough=1.0, tint=.07, tilt=1.0, edge=1.16, spec=.10, mott=1.0, sink=1.0):   # worn blocks, each its own tone and lie
        T = s.T * M; m = s.per(); rd = s.rd; E = np.zeros(T.shape, bool)
        for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): E |= np.roll(T, d, ax) != T
        D = s.edt(~E & (T > 0)); s.D = D; B = np.array(tones, F)[rd.integers(0, len(tones), m)] * rd.uniform(1 - tint, 1 + tint, (m, 1)).astype(F); oy, ox = rd.integers(0, s.h, m), rd.integers(0, s.w, m); Y, X = (np.arange(s.h)[:, None] + oy[T]) % s.h, (np.arange(s.w)[None] + ox[T]) % s.w; a, b, c, d = (n[Y, X] for n in s.n); s.own = (a, b, c, d)
        R = rim * (1 + .18 * c); t = np.clip(D / R, 0, 1); dome = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)); L = rd.uniform(-1.5, 1.2, m)[T] * sink; tx, ty = rd.normal(0, .010, m)[T] * tilt, rd.normal(0, .010, m)[T] * tilt
        pit = sm(1.5, 2.6, c * .7 + d * .7) * 1.0; h = dome * hi + L + ((X * tx) % 97 * 0) + (s.x * 2 * tx % 40 - 20) * 0 + rough * (.55 * b + .34 * c + .16 * d) - pit * rough * 1.2
        col = B[T] * (1 + mott * (.055 * a + .070 * b + .040 * c + .028 * d))[..., None]; col = col * (1 - .10 * pit[..., None]); w = np.clip(1 - D / (R * 1.5), 0, 1); col = col * (1 + (edge - 1) * (w * sm(.0, .5, t))[..., None])
        for _ in range(int(M.sum() / 60000 * rough)):   # fine cracks
            pass
        k = T > 0; s.H[k] = h[k]; s.C[k] = col[k]; s.S[k] = spec; return k
    def joint(s, M, R, depth=-5, k=1.0): v = np.clip(.5 + .22 * s.n[2] + .20 * s.n[3], 0, 1); s.C[M] = grad(R, v)[M]; s.H[M] = depth + k * (.8 * s.n[2] + .7 * s.n[3])[M]
    def kerb(s, tones, n=26, **k):
        F_ = np.zeros((s.h, s.w), int); d = 1800 / n; m = (s.y % d > 2) & (s.y % d < d - 2)
        for x0, x1 in ((1.5, 37), (597, 632.5)): q = m & (s.x > x0) & (s.x < x1); F_[q] = s.id + 1 + (s.y[q] // d).astype(int); s.id += n + 1
        s.T = np.where(F_ > 0, F_, np.where((s.x < 39) | (s.x > 595), 0, s.T)); q = s.stones(F_ > 0, tones, rim=11, hi=9, **k); s.H[q] += 3; return q
    def seal(s, y, x, r, G, T_):   # a set stone in a metal frame
        Y, X = s.y - y, s.x - x; q = abs(X) * 1.5 + abs(Y); a = sm(r + 1, r, q); g = sm(r * .66 + 1, r * .66, q); fr = a - g; Y0, Y1, X0, X1 = [int(v) for v in ((y - r - 3) * 2, (y + r + 3) * 2, max(0, (x - r - 3) * 2), (x + r + 3) * 2)]; W = (slice(Y0, Y1), slice(X0, X1)); fr, g, a = fr[W], g[W], a[W]
        s.H[W] = s.H[W] * (1 - a) + a * 13 + 3.0 * fr - 0 * g + g * (r - q[W]) * .45; s.C[W] = s.C[W] * (1 - a[..., None]) + G * fr[..., None] + T_ * g[..., None]; s.S[W] = np.maximum(s.S[W], a * .9)
    def metal(s, a, col, h, spec=.8): s.C[:] = s.C * (1 - a[..., None]) + col * a[..., None]; s.H[:] = s.H * (1 - a) + h * a; s.S[:] = np.maximum(s.S * (1 - a), a * spec)
    def rail(s, x, w, col, rivet=0, hi=7):
        q = s.x - x; a = sm(w + .7, w - .2, abs(q)); c = col * (1 + .06 * s.n[2] + .05 * s.n[3])[..., None]; s.metal(a, c, hi + 5 * np.sqrt(np.clip(1 - (q / w) ** 2, 0, 1)))
        if rivet: r = np.hypot((s.y % rivet) - rivet / 2, q); b = sm(4.6, 3.8, r); s.metal(b, col * 1.12, hi + 6 + 4 * np.sqrt(np.clip(1 - (r / 4.6) ** 2, 0, 1)))
    def light(s, a, R, k=1.0): s.C[:] = s.C * (1 - np.clip(a * 1.4, 0, 1)[..., None]) + grad(R, np.clip(a, 0, 1)) * np.clip(a * 1.4, 0, 1)[..., None]; s.G[:] = np.maximum(s.G, np.clip(a * k, 0, 1))
    def halo(s, c, k=.5, r=9): g = s.bl(s.G, r); s.C += c * (np.clip(g * 1.6, 0, 1) * k * (1 - s.G))[..., None]
    def disc(s, cy, R, draw, base, hb=9):   # a sign in the middle lane, drawn finely: draw(q, a, X, Y) → list of (cover 0..1, colour, height, shine, glow)
        r = R + 3; ss = 3; n = int(r * 4) * ss; v = ((np.arange(n) + .5) / n * 2 - 1) * r; Y, X = np.meshgrid(v, v, indexing='ij'); q = np.hypot(X, Y); a = np.arctan2(X, -Y); C = np.zeros((n, n, 3), F) + base; h = np.full((n, n), hb, F); sp = np.full((n, n), .5, F); g = np.zeros((n, n), F)
        for M, c, dh, sh, gl in draw(q, a, X, Y): C[M] = c; h[M] = hb + dh; sp[M] = sh; g[M] = gl
        A = (q < R).astype(F); dn = lambda Z: Z.reshape(n // ss, ss, n // ss, ss, -1).mean((1, 3)).squeeze(); A2 = dn(A); m = n // ss; y0, x0 = int(cy * 2) - m // 2, 634 - m // 2; W = (slice(y0, y0 + m), slice(x0, x0 + m))
        s.C[W] = s.C[W] * (1 - A2[..., None]) + dn(C) * A2[..., None] * (1 + .05 * s.n[2][W] + .04 * s.n[3][W])[..., None]; s.H[W] = s.H[W] * (1 - A2) + dn(h) * A2; s.S[W] = np.maximum(s.S[W] * (1 - A2), dn(sp) * A2); s.G[W] = np.maximum(s.G[W] * (1 - A2), dn(g) * A2)
    def cover(s, R, th, bias, height=11, rip=0, soft=.55):   # snow or sand lying over the stones, soft and thick
        v = s.n[0] * .62 + s.n[1] * .50 + s.n[2] * .16 + s.n[3] * .04 + bias; t = sm(th, th + soft, v); a = sm(.02, .22, t); d = np.sqrt(np.clip(t, 0, 1)); b = s.bl(s.H, 6); hh = np.maximum(b, 0) * .35 + 3 + height * d + .5 * s.n[2]
        if rip: hh = hh + 2.4 * d * np.sin(s.y * 2 * np.pi / 1800 * rip + 2.0 * s.n[0] + .9 * s.n[1])
        s.C[:] = s.C * (1 - a[..., None]) + grad(R, np.clip(.62 + .12 * s.n[1] + .06 * s.n[2], 0, 1)) * a[..., None]; s.H[:] = s.H * (1 - a) + hh * a; s.S[:] *= 1 - a; s.over = a; return a
    def moss(s, M, R, k, reach=9, height=4):   # a cushion creeping in from the joints
        D = s.edt(M); v = s.n[0] * .6 + s.n[1] * .6 + s.n[2] * .35 - k + np.clip(1 - D / (reach * 2), -.6, 1) * 1.5; a = sm(.35, .8, v); f = nz(s.h, s.w, 150, 77, 2); s.C[:] = s.C * (1 - a[..., None]) + grad(R, np.clip(.42 + .17 * f + .12 * s.n[2], 0, 1)) * a[..., None]; s.H[:] = s.H * (1 - a) + a * (np.maximum(s.H, -1) * .6 + height + 1.5 * f); s.S[:] *= 1 - a; return a
    # ---------- light, then what grows is drawn on top
    def lit(s, amb=.44, sun=.74, k=.30, ao=.055, warm=(1.04, 1.0, .94), cool=(.90, .96, 1.12)):
        H = s.bl(s.H, .7); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * k; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * k; gx[:, 0] = gx[:, -1] = 0; n = 1 / np.sqrt(gx * gx + gy * gy + 1); L = np.array((-.46, -.56, .69)); L = L / np.linalg.norm(L); df = np.clip((-gx * L[0] - gy * L[1] + L[2]) * n, 0, 1)
        sh = np.zeros_like(H)   # what stands higher towards the light throws a short shadow
        for i in range(1, 9): sh = np.maximum(sh, sm(0, 3.0, np.roll(H, (int(round(i * 1.2)), int(round(i))), (0, 1)) - H - i * 1.25))
        o = np.clip(1 - ao * np.clip(s.bl(H, 5) - H, 0, 12) - .025 * np.clip(s.bl(H, 16) - H, 0, 12), .25, 1); v = (df / L[2]); hv = L + np.array((0, -.25, 1)); hv /= np.linalg.norm(hv); sp = np.clip((-gx * hv[0] - gy * hv[1] + hv[2]) * n, 0, 1) ** 26 * s.S
        q = s.C * (np.array(cool, F) * amb * o[..., None] + np.array(warm, F) * (sun * v * (1 - .62 * sh) * (.5 + .5 * o))[..., None]) + (sp * .55 * (1 - sh))[..., None] * (s.C * .5 + .5); return np.where(s.G[..., None] > 0, q * (1 - np.clip(s.G * 1.6, 0, 1)[..., None]) + s.C * np.clip(s.G * 1.6, 0, 1)[..., None], q).astype(F)
def grow(I, blades, both=False, q=3):   # blades [(y, x, height, lean, dark, light, width)] in dots; over the seam; strips keep the work small
    h, w = I.shape[:2]; P = 60; big = np.pad(I, ((P, P), (P, P), (0, 0)), mode='wrap') if both else np.pad(np.pad(I, ((P, P), (0, 0), (0, 0)), mode='wrap'), ((0, 0), (P, P), (0, 0)), mode='edge'); im = Image.fromarray((np.clip(big, 0, 1) * 255).astype('uint8')); L = []
    for b in blades:
        for oy in (-h, 0, h):
            if not -30 < b[0] + oy + P < h + 2 * P + 30: continue
            for ox in ((-w, 0, w) if both else (0,)):
                if -30 < b[1] + ox + P < w + 2 * P + 30: L.append((b[0] + oy + P, b[1] + ox + P, *b[2:]))
    L.sort(key=lambda b: b[0]); ov = Image.new('RGBA', (0, 0)); step = 480; H2 = h + 2 * P; g = lambda c: tuple(int(255 * v) for v in np.clip(c, 0, 1))
    for y0 in range(0, H2, step):
        a0, a1 = max(0, y0 - 60), min(H2, y0 + step + 60); T = im.crop((0, a0, w + 2 * P, a1)).resize(((w + 2 * P) * q, (a1 - a0) * q), 1); d = ImageDraw.Draw(T)
        for y, x, l, k, c0, c1, wd in L:
            if y < a0 - 40 or y - l > a1 + 40: continue
            y = y - a0; m = (x + k * l * .25, y - l * .55); t = (x + k * l * .8, y - l); f = lambda *p: [(a * q, b * q) for a, b in p]; d.polygon(f((x - wd, y), (m[0] - wd * .75, m[1]), (m[0] + wd * .75, m[1]), (x + wd, y)), fill=g(c0)); d.polygon(f((m[0] - wd * .75, m[1]), t, (m[0] + wd * .75, m[1])), fill=g(c1))
        S_ = T.resize((w + 2 * P, a1 - a0), 1); im.paste(S_.crop((0, y0 - a0, w + 2 * P, min(H2, y0 + step) - a0)), (0, y0))
    return np.asarray(im)[P:P + h, P:P + w].astype(F) / 255
def tuft(rd, P, R, l=(9, 20), n=(3, 7), sp=6, wd=1.5):
    B = []
    for y, x in P:
        t = rd.uniform(.0, .3); k = rd.integers(*n)
        for _ in range(k): c = t + rd.uniform(0, .25); B.append((y + rd.uniform(-2, 2), x + rd.uniform(-sp, sp), rd.uniform(*l), rd.uniform(-.8, .8), grad(R, c + .10), grad(R, c + .42), wd * rd.uniform(.8, 1.25)))
    return B
def spots(s, M, n):   # places inside M
    P = np.argwhere(M); return P[s.rd.integers(0, len(P), n)] if len(P) else []
def flower(I, rd, n, pal, r, where=None, both=True):   # little blossoms seen from above
    h, w = I.shape[:2]; q = 4
    for _ in range(n):
        for _ in range(40):
            y, x = rd.uniform(12, h - 12), rd.uniform(12, w - 12)
            if where is None or where[int(y), int(x)]: break
        else: continue
        R = int(r * 2.6) + 2; y0, x0 = int(y) - R, int(x) - R
        if y0 < 0 or x0 < 0 or y0 + 2 * R >= h or x0 + 2 * R >= w: continue
        c = Image.fromarray((np.clip(I[y0:y0 + 2 * R, x0:x0 + 2 * R], 0, 1) * 255).astype('uint8')).resize((2 * R * q,) * 2, 1); d = ImageDraw.Draw(c); a0 = rd.uniform(0, 6); C = R * q; e = lambda u, v, a, col: d.ellipse([C + (u - a) * q, C + (v - a) * q, C + (u + a) * q, C + (v + a) * q], fill=tuple(int(255 * z) for z in np.clip(col, 0, 1)))
        for i in range(5): a = a0 + i * 1.2566; e(np.cos(a) * r + .8, np.sin(a) * r + 1.2, r * .75, hx(pal[0]) * .35)
        for i in range(5): a = a0 + i * 1.2566; e(np.cos(a) * r, np.sin(a) * r, r * .75, hx(pal[0]) * rd.uniform(.88, 1.05))
        e(0, 0, r * .55, hx(pal[1])); I[y0:y0 + 2 * R, x0:x0 + 2 * R] = np.asarray(c.resize((2 * R,) * 2, 1)).astype(F) / 255
    return I
def leaves(I, rd, n, cols, l=9):   # fallen leaves with a shadow
    h, w = I.shape[:2]; q = 4
    for _ in range(n):
        R = int(l * 1.6) + 2; y0, x0 = rd.integers(2, h - 2 * R - 2), rd.integers(2, w - 2 * R - 2); c = Image.fromarray((np.clip(I[y0:y0 + 2 * R, x0:x0 + 2 * R], 0, 1) * 255).astype('uint8')).resize((2 * R * q,) * 2, 1); d = ImageDraw.Draw(c); a = rd.uniform(0, 6.28); u = np.array((np.cos(a), np.sin(a))); v = np.array((-u[1], u[0])); L = l * rd.uniform(.7, 1.15); col = hx(cols[rd.integers(len(cols))]); C = np.array((R, R))
        out = lambda o, k=1.0: [tuple((C + o + u * (t * L) + v * (sg * L * .42 * k * np.sin((t + 1) / 2 * np.pi) ** .8)) * q) for sg, T in ((1, np.linspace(-1, 1, 9)), (-1, np.linspace(1, -1, 9))) for t in T]; g = lambda z: tuple(int(255 * k) for k in np.clip(z, 0, 1))
        d.polygon(out(np.array((1.6, 2.2))), fill=g(np.median(I[y0:y0 + 2 * R, x0:x0 + 2 * R].reshape(-1, 3), 0) * .5)); d.polygon(out(np.zeros(2)), fill=g(col)); d.polygon([tuple((C + u * (t * L) + v * (L * .42 * np.sin((t + 1) / 2 * np.pi) ** .8 * sg)) * q) for sg, T in ((0, np.linspace(-1, 1, 5)), (1, np.linspace(1, -1, 9))) for t in T], fill=g(col * 1.22 + .03)); d.line([tuple((C - u * L * 1.25) * q), tuple((C + u * L * .9) * q)], fill=g(col * .62), width=3)
        I[y0:y0 + 2 * R, x0:x0 + 2 * R] = np.asarray(c.resize((2 * R,) * 2, 1)).astype(F) / 255
    return I
def spike(q, a, n, r1, r2): t = abs(((a / (2 * np.pi) * n + .5) % 1) - .5) * 2 * np.pi / n; A = np.pi / n; return q * (r2 * np.sin(A) * np.cos(t) + (r1 - r2 * np.cos(A)) * np.sin(t)) < r1 * r2 * np.sin(A)
L3 = [(39, 223), (223, 411), (411, 595)]; LN = (223, 411); CY = 655
AU, CU, FE, TQ, IV = hx(0xf0b03c), hx(0xd8793c), hx(0x84789a), hx(0x24a89c), hx(0xf4e6c8); GR = {0: ramp(0x10352a, 0x1b5a35, 0x2f8138, 0x55a53c, 0x8cc848, 0xc8e668), 1: ramp(0x1c3428, 0x2c5030, 0x487034, 0x72943c, 0xa4bc4c, 0xd8e070), 2: ramp(0x3a2844, 0x5a4454, 0x7c6058, 0xa08060, 0xc8a468, 0xf0d080), 3: ramp(0x20246c, 0x2c4090, 0x3868b8, 0x4c98d8, 0x80d0f8, 0xd8fbff), 5: ramp(0x24163a, 0x3c2850, 0x583c68, 0x78507c, 0xa86888, 0xe09098), 7: ramp(0x6c4c28, 0x8c6c34, 0xa08838, 0xc8b04c, 0xf0dc78), 8: ramp(0x1c1c58, 0x2c3080, 0x4450ac, 0x6478d4, 0x9cb0f8, 0xe4ecff)}
W, H = 1268, 3600
def flat(c, h, s, *M): return [(m, c, h, s, 0) for m in M]
def ringed(q, R, a, b, w=5): return [(q < R, a, 2, .9, 0), (q < R - w, b, 0, .2, 0)]
def road(t):
    s = Yer(H, W, 11 + t if t else 9); J = lambda: s.T == 0
    if t == 0:
        M = s.paving(L3, (1, 1, 2, 2), (78, 132), 5, .16, 5); s.joint(J(), ramp(0x1e2a20, 0x2c4428, 0x40602c)); s.stones(M, ramp(0xc2b492, 0xaaa496, 0xd0ba90, 0xa89c98, 0xb8b088)); s.kerb(ramp(0x9c96a8, 0x8c88a0, 0xaaa2ac)); [s.seal(y, x, 15, AU, TQ) for y in np.arange(5) * 360 + 180 for x in (19, 614)]
        ms = s.moss(M, GR[0][:5], 1.10, 8); s.disc(CY, 80, lambda q, a, X, Y: ringed(q, 80, AU, hx(0xc8b898), 7) + [(q < 62, AU, 1, .9, 0), (q < 58, TQ * .9, -1, .7, 0), (spike(q, a, 8, 54, 30), AU, 2, .9, 0), (spike(q, a, 8, 48, 26), IV, 2, .3, 0), (q < 17, AU, 4, .9, 0), (q < 12, TQ * 1.15, 5, .9, 0)], hx(0xc8b898)); I = s.lit()
        B = tuft(s.rd, spots(s, J() & (s.x > 41) & (s.x < 593) & (np.hypot(s.y - CY, s.x - 317) > 84), 620), GR[0]) + tuft(s.rd, spots(s, (abs(s.x - 38) < 6) | (abs(s.x - 596) < 6), 330), GR[0], (12, 30), (4, 8)); I = grow(I, B); I = leaves(I, s.rd, 60, (0xe8842c, 0xf0b438, 0xc8502c, 0xd89838))
    if t == 1:
        M = s.paving(L3, (2, 2, 1, 3), (44, 86), 5, .10, 4, 2.4); s.joint(J(), ramp(0x142420, 0x223828, 0x34502c)); s.stones(M, ramp(0x8c9c80, 0x7c8e78, 0x98a486, 0x74867a, 0x8a9270), spec=.25); G = GR[1]; s.kerb(ramp(0x708070, 0x647468, 0x7c8a74)); s.moss(M, G[:5], .85, 9)
        w = sm(1.05, 1.35, s.n[0] * .7 + s.n[1] * .7) * sm(56, 70, s.x) * sm(578, 564, s.x) * (np.hypot(s.y - CY, s.x - 317) > 90)
        s.disc(CY, 78, lambda q, a, X, Y: ringed(q, 78, hx(0x9cac88), hx(0x64765e), 8) + [((q < 66) & ((q - 14 * a / (2 * np.pi)) % 14 > 6), hx(0x9cb088), 3, .3, 0), (q < 7, hx(0xb8d454), 4, .3, 0)], hx(0x64765e)); I = s.lit(); wv = np.sin(s.y * .20 + 2.2 * s.n[1] + 1.2 * s.n[2]); I = mix(I, I * .30 + hx(0x2f8674) * .62 + (np.clip(wv - .72, 0, 1) * 1.5)[..., None] * hx(0xb8f0d0), w * .82); I = I * (1 - .35 * (sm(.0, .5, w) * sm(1, .5, w)))[..., None]
        B = tuft(s.rd, spots(s, J() & (s.x > 41) & (s.x < 593) & (np.hypot(s.y - CY, s.x - 317) > 84), 720), G) + tuft(s.rd, spots(s, (abs(s.x - 38) < 6) | (abs(s.x - 596) < 6), 320), G, (12, 32), (4, 8)); I = grow(I, B); I = flower(I, s.rd, 40, (0xb87af0, 0xfff0ff), 4.2, J())
    if t == 2:
        M = np.zeros((H, W), bool)
        for a, b in L3: M |= s.cobbles(34, 5, a + 3, b - 3)
        s.joint(J(), ramp(0x221a2c, 0x34283c, 0x4a3a46)); s.stones(M, ramp(0xb090a0, 0x9c7e98, 0xc09c96, 0x927e9a, 0xc8a8a0), rim=17, hi=8, rough=.7, tint=.09, spec=.22); s.kerb(ramp(0xbc6a5c, 0xac5c58, 0xcc7a66), 34); [s.seal(y, x, 15, AU, CU) for y in np.arange(8) * 225 + 110 for x in (19, 614)]; [s.rail(x, 6, CU, 72) for x in LN]
        ln = lambda X, Y, an, r, w: (abs(X * np.cos(an) + Y * np.sin(an)) < w) & (X * np.sin(an) - Y * np.cos(an) > -5) & (X * np.sin(an) - Y * np.cos(an) < r)
        s.disc(CY, 84, lambda q, a, X, Y: [((q > 74) & (np.cos(a * 16) < 0), hx(0x3c3040), -10, .1, 0), (q < 73, CU * 1.1, 4, .9, 0), (q < 60, IV, 0, .25, 0), ((q < 53) & (q > 43) & (np.cos(a * 12) > .93), hx(0x4a2c48), 1, .2, 0), ((q < 53) & (q > 38) & (np.cos(a * 4) > .985), hx(0x8a2c3c), 1, .2, 0), (ln(X, Y, 1.0, 32, 2.6), hx(0x3a2444), 4, .6, 0), (ln(X, Y, -.62, 45, 1.8), hx(0x3a2444), 4, .6, 0), (q < 6, CU * 1.2, 7, .9, 0)], CU); I = s.lit(); B = tuft(s.rd, spots(s, J() & (s.x > 41) & (s.x < 593) & (np.hypot(s.y - CY, s.x - 317) > 88), 90), GR[2], (7, 13), (3, 5)); I = grow(I, B); I = leaves(I, s.rd, 90, (0xf09848, 0xc8603c, 0xe0b048, 0xa84838))
    if t == 3:
        M = s.hexes(48, 7); s.joint(J(), ramp(0x142c7c, 0x1c3a90, 0x2a50b0)); s.stones(M, ramp(0x747cc8, 0x646cb8, 0x848cd4, 0x6c70c0, 0x7c88d8), rim=8, hi=7, rough=.5, spec=.5, tint=.10, edge=1.3); T = s.T; ids = T.max() + 1; cy, cx = np.nan_to_num(nd.mean(s.y, T, range(ids))), np.nan_to_num(nd.mean(s.x, T, range(ids))); an = (T * 31 % 6) * np.pi / 3; d = (s.x - cx[T]) * np.cos(an) + (s.y - cy[T]) * np.sin(an); k = (T > 0) & ((T * 7919 % 97) % 3 > 0) & (abs(s.y - cy[T]) < 70); s.H += np.where(k, sm(9.0, 9.8, d) * np.minimum(s.D * .4, 1) * (d - 9) * .55, 0)
        s.kerb(ramp(0x5a5cb0, 0x5054a4, 0x686cc0), 22, spec=.4); B_ = ramp(0x1c3a90, 0x2a70d0, 0x48c8ff, 0xe8fcff); j = s.T == 0; Dj = s.edt(j); v = sm(-.4, 1.4, s.n[1] + .4 * s.n[2]) * np.clip(Dj / 5, 0, 1) * (s.x > 39) * (s.x < 595); s.light(v * .95, B_); [s.light(np.exp(-((s.x - x) / 1.7) ** 2) * .98, B_) for x in LN]
        s.disc(CY, 78, lambda q, a, X, Y: ringed(q, 78, hx(0x98a0ec), hx(0x4448a8), 7) + [((q < 62) & (q > 58), hx(0x7ce4ff), 1, .5, .7), (spike(q, a, 6, 56, 22), hx(0x3c80e0), 2, .8, .2), (spike(q, a, 6, 48, 19), hx(0x9cecff), 4, .9, .7), (spike(q, a + np.pi / 6, 6, 26, 12), hx(0xf0a0ff), 5, .9, .6), (q < 7, hx(0xf4ffff), 6, .9, 1)], hx(0x4448a8)); s.halo(hx(0x2c8cf0), .55); I = s.lit(); B = []
        for i in range(24):   # crystals at the kerb
            x, y = (28 if i % 2 else 606) * 2 + s.rd.integers(-9, 10), (i + .5) * 150 + s.rd.integers(-40, 40); R = (ramp(0x2a3aa0, 0x3c90e8, 0x80e0ff, 0xf0ffff), ramp(0x5a2a90, 0xb050e0, 0xf0a0ff, 0xffecff))[int(s.rd.random() < .4)]
            for dx, l, k in ((-12, 26, -.5), (12, 30, .5), (0, 46, 0)): B.append((y, x + dx, l, k, grad(R, .45), grad(R, .85), 6)); B.append((y + .1, x + dx + 3, l * .92, k, grad(R, .18), grad(R, .5), 3))
        I = grow(I, B)
    if t == 4:
        M = s.hexes(50, 8); s.joint(J(), ramp(0x2c1218, 0x4a1c1c, 0x6c2820)); s.stones(M, ramp(0x8c7874, 0x786868, 0x9c8880, 0x847076, 0xa48c80), rim=10, hi=8, rough=1.2); s.kerb(ramp(0x6a585c, 0x5c4c54, 0x786668), 24); [s.seal(y, x, 15, hx(0x9c8470), hx(0xff7a28)) for y in np.arange(6) * 300 + 150 for x in (19, 614)]; R = ramp(0x5a1410, 0xb03018, 0xf06420, 0xffb038, 0xfff0a0)
        j = (s.T == 0) & (s.x > 39) & (s.x < 595); Dj = s.edt(j); v = np.clip(.42 + .30 * s.n[1] + .16 * s.n[2], 0, 1) * np.clip(Dj / 5.5, 0, 1); s.light(v, R); [s.light(np.exp(-((s.x - x + 1.6 * s.n[1]) / 1.8) ** 2) * .9, R) for x in LN]
        s.disc(CY, 80, lambda q, a, X, Y: ringed(q, 80, hx(0xa88c80), hx(0x3a1c24), 8) + [(spike(q, a, 12, 64, 32), hx(0xb03018), 2, .4, .3), (spike(q, a, 12, 58, 28), hx(0xf87028), 4, .6, .7), ((spike(q, a, 12, 58, 28)) & (np.sin(a * 12) > 0), hx(0xffb848), 5, .6, .8), (q < 25, hx(0x3a1c24), 5, .3, 0), (q < 21, hx(0xff8c30), 7, .6, .8), (q < 9, hx(0xfff4b0), 8, .6, 1)], hx(0x3a1c24)); s.halo(hx(0xe04818), .6); ash = sm(.9, 1.6, s.n[0] * .7 + s.n[1] * .6 + .3 * s.n[2]) * (s.G < .1); s.C = mix(s.C, np.zeros_like(s.C) + hx(0xa89c98), ash * .38); I = s.lit()
    if t == 5:
        M = s.paving(L3, (1, 1, 2), (84, 138), 6, .16, 5); s.joint(J(), ramp(0x120a1a, 0x20142c, 0x33203e)); s.stones(M, ramp(0x90769a, 0x806890, 0xa084a2, 0x7a6492, 0x98748e), rim=10, rough=1.15, spec=.2); V = ramp(0x3a1448, 0x6c2c78, 0xa850a0, 0xe088cc, 0xffc0ec); s.moss(M, V, 1.55, 6, 3); s.kerb(ramp(0x6a5678, 0x5e4c6e, 0x786284), 22); [s.seal(y, x, 15, FE * 1.1, AU) for y in np.arange(5) * 360 + 180 for x in (19, 614)]; [s.rail(x, 7, FE, 75) for x in LN]
        s.disc(CY, 82, lambda q, a, X, Y: ringed(q, 82, FE * 1.15, hx(0x3a2448), 16) + [((abs(q - 74) < 3.4) & (np.cos(a * 12) > .9), hx(0x2c2038), -1, .2, 0), (spike(q, a, 8, 60, 27), AU, 3, .9, 0), ((spike(q, a, 8, 60, 27)) & (np.sin(a * 8) > 0), AU * 1.12, 4, .9, 0), (q < 18, hx(0x2c2038), 4, .3, 0), (q < 15, hx(0xf8e0c0), 6, .7, .15), ((abs(X) < 3.6) & (abs(Y) < 13), hx(0x2c1430), 6, .5, 0)], hx(0x3a2448)); I = s.lit()
    if t == 6:
        M = s.paving(L3, (1, 2, 2), (70, 124), 5, .14, 5); s.joint(J(), ramp(0x40589c, 0x6484bc, 0x98b4e0)); s.stones(M, ramp(0xacc4e2, 0x9ab4da, 0xb8d0ea, 0xa4bce6, 0xb0c0da), rough=.7, spec=.55, mott=.7); sl = sm(.90, 1.0, np.sin((s.x + s.y * .8) * .045 + 1.2 * s.n[0])) * (s.T > 0); s.C *= (1 + .14 * sl)[..., None]; s.kerb(ramp(0x90a4cc, 0x8496c0, 0x9cb0d4), 24, spec=.4); [s.seal(y, x, 15, AU, hx(0x3c88e0)) for y in np.arange(6) * 300 + 150 for x in (19, 614)]
        def sg(q, a, X, Y):
            br = np.zeros(q.shape, bool)
            for i in range(6): an = i * np.pi / 3; u = X * np.sin(an) - Y * np.cos(an); v = abs(X * np.cos(an) + Y * np.sin(an)); br |= ((v < 2.8) & (u > 0) & (u < 58)) | ((u > 29) & (v < 14) & (abs(v - (u - 30) * .8) < 2.4)) | ((u > 13) & (v < 11) & (abs(v - (u - 14) * .8) < 2.4))
            return ringed(q, 78, hx(0xd8e8fa), hx(0x3478cc), 8) + [(br, hx(0xf4fbff), 5, .8, .25), (q < 7, hx(0xa8e0ff), 6, .9, .4)]
        s.disc(CY, 78, sg, hx(0x3478cc)); q = abs(s.x - 317) / 317; s.cover(ramp(0xa8c0ea, 0xd4e4fa, 0xf4f9ff, 0xffffff), 1.05, 1.0 * np.clip((q - .5) / .5, 0, 1) ** 1.3 - 4 * (np.hypot(s.y - CY, s.x - 317) < 88)); I = s.lit(amb=.50, sun=.64, cool=(.86, .96, 1.16))
    if t == 7:
        M = s.paving(L3, (1, 2, 2), (66, 118), 5, .14, 5); s.joint(J(), ramp(0x7c4c34, 0xa47244, 0xcc9c5c)); s.stones(M, ramp(0xd8a884, 0xc8967a, 0xe4b890, 0xd0a088, 0xdcac7c)); s.kerb(ramp(0xc88c6c, 0xbc7e64, 0xd89c78), 25); [s.seal(y, x, 15, AU, TQ) for y in np.arange(5) * 360 + 180 for x in (19, 614)]
        s.disc(CY, 82, lambda q, a, X, Y: ringed(q, 82, AU, TQ * .92, 7) + [((abs(q - 64) < 3.2) & (np.cos(a * 20) > .2), hx(0x7cdcc0), 1, .6, 0), (spike(q, a, 16, 54, 37), AU, 2, .9, 0), (spike(q, a, 16, 49, 33), hx(0xf08c40), 3, .4, 0), (q < 24, AU, 4, .9, 0), (q < 20, IV, 4, .3, 0), (spike(q, a, 8, 17, 8), TQ, 6, .7, 0)], TQ); q = abs(s.x - 317) / 317; s.cover(ramp(0xc88c50, 0xe8b468, 0xf6cc80, 0xffe4a4), 1.0, 1.05 * np.clip((q - .45) / .55, 0, 1) ** 1.2 - 4 * (np.hypot(s.y - CY, s.x - 317) < 90), 10, 66); I = s.lit(); I = grow(I, tuft(s.rd, np.stack([s.rd.integers(0, H, 34), s.rd.choice([52, 68, 84, 1180, 1200, 1216], 34)], 1), GR[7], (16, 36), (6, 11), 9))
    if t == 8:
        M = s.paving(L3, (1, 1, 1, 2), (100, 150), 5, .10, 5); s.joint(J(), ramp(0x10123c, 0x1e2258, 0x34397e)); s.stones(M, ramp(0x7c84cc, 0x6c74bc, 0x8a90d4, 0x7478c4, 0x8090d8), rough=.6, spec=.4); s.kerb(ramp(0x6064a8, 0x54589c, 0x7074b8), 22, spec=.3); [s.seal(y, x, 15, AU, hx(0x7088f0)) for y in np.arange(5) * 360 + 180 for x in (19, 614)]; SR = ramp(0x4858c0, 0x7088e8, 0xc0d0ff, 0xffffff); [s.light(np.exp(-((s.x - x) / 1.4) ** 2) * .95, SR) for x in LN]
        A = np.zeros((H, W), F)
        for lx in (131, 317, 503):   # signs of the sky
            y = s.rd.integers(100, 190)
            while y < 1700:
                if lx == 317 and abs(y - 655) < 190: y += 170; continue
                P = np.array([(y + s.rd.integers(-60, 61), lx + s.rd.integers(-64, 65)) for _ in range(s.rd.integers(4, 7))], float); P = P[np.argsort(P[:, 0])]; W0 = (slice(int(max(0, (y - 90) * 2)), int(min(1800, y + 90) * 2)), slice(int(max(0, (lx - 92) * 2)), int((lx + 92) * 2))); yy, xx = s.y[W0], s.x[W0]; Z = np.zeros(yy.shape, F)
                for a, b in zip(P, P[1:]): d = b - a; u = np.clip(((yy - a[0]) * d[0] + (xx - a[1]) * d[1]) / (d @ d + 1e-6), 0, 1); Z = np.maximum(Z, .55 * np.exp(-(np.hypot(yy - a[0] - u * d[0], xx - a[1] - u * d[1]) / 1.1) ** 2))
                for i, a in enumerate(P): q = np.hypot(yy - a[0], xx - a[1]); an = np.arctan2(xx - a[1], a[0] - yy); r = 12 if i % 3 == 0 else 8; k = abs(np.sin(an * 2)); Z = np.maximum(Z, np.clip(1.25 * np.exp(-(q / (r * .55 * (1 - .72 * k ** .5) + .6)) ** 1.6), 0, 1))
                A[W0] = np.maximum(A[W0], Z); y += int(s.rd.integers(210, 330))
        s.light(A, SR, .9)
        s.disc(CY, 82, lambda q, a, X, Y: ringed(q, 82, AU, hx(0x2c309c), 7) + [((abs(q - 66) < 1.8) & (np.cos(a * 28) > 0), hx(0xa8bcff), 1, .4, .4), (spike(q, a, 8, 60, 19), hx(0x5464d0), 2, .6, 0), (spike(q, a + np.pi / 4, 4, 60, 18), hx(0x90a8ff), 3, .6, .1), (spike(q, a, 4, 60, 18), hx(0xf4f8ff), 5, .8, .4), ((spike(q, a, 4, 60, 18)) & (np.sin(a * 4) > 0), hx(0xb0c4ff), 5, .8, .2), (q < 11, AU * 1.1, 7, .9, 0)], hx(0x2c309c)); s.halo(hx(0x3c58e0), .5); I = s.lit(); I = grow(I, tuft(s.rd, spots(s, J() & (s.x > 41) & (s.x < 593) & (np.hypot(s.y - CY, s.x - 317) > 88), 150), GR[8], (7, 14), (3, 6)))
    return s, I
BR = {0: ((0xc08a54, 0xb07c4c, 0xcf9a62, 0xa87448), 0x161222), 1: ((0x8c8058, 0x7c7250, 0x9a8c62, 0x74704c), 0x0c1814), 2: ((0xb0745c, 0x9c6654, 0xc08468, 0x946058), 0x181020), 3: ((0x7078c8, 0x6068b8, 0x828ad8, 0x7464c0), 0x102c70), 4: ((0x7c6460, 0x6a5454, 0x8c726a, 0x745c60), 0x2c1014), 5: ((0x7c6484, 0x6c5678, 0x8c7090, 0x745a80), 0x100a18), 6: ((0xa89ca4, 0x988c98, 0xb8acb0, 0xa094a4), 0x283460), 7: ((0xd09c60, 0xc08c54, 0xe0ac70, 0xb88450), 0x3c2018), 8: ((0x7c80cc, 0x6c70bc, 0x8c90d8, 0x7870c4), 0x10103c)}
def bridge(t):   # planks across with grain, knots and nails; a rope or rail at each side
    s = Yer(H, W, 30 + t); P, dk = BR[t]; n = 58; d = 1800 / n; rd = s.rd; s.C[:] = hx(dk); s.H[:] = -16; T = np.zeros((H, W), int); E = []
    for i in range(n):
        cut = sorted(rd.choice([144, 230, 317, 403, 490], rd.choice((0, 1, 1)), False)); xs = [16 + rd.integers(-8, 7)] + list(cut) + [618 + rd.integers(-6, 9)]
        for a, b in zip(xs, xs[1:]): s.id += 1; j = rd.uniform(-.8, .8); T[(s.y > i * d + 2 + .5 * s.n[2]) & (s.y < (i + 1) * d - 1.6 + .5 * s.n[1]) & (s.x > a + .9) & (s.x < b - .9)] = s.id; E.append((s.id, (i + .5) * d, a, b))
    s.T = T; k = s.stones(T > 0, ramp(*P), rim=5, hi=4, rough=.35, tint=.10, mott=.6, spec=.12); m = s.per(); oy = rd.uniform(0, 900, m)[T]; ox = rd.uniform(0, 600, m)[T]
    from scipy.ndimage import map_coordinates
    g = nz(1024, 1024, 26, 5, 5); gr = map_coordinates(g, [((s.y + oy) * 4.4 + 5 * s.n[1]) % 1024, ((s.x + ox) * .22 + 3 * s.n[2]) % 1024], order=1, mode='wrap'); g2 = map_coordinates(g, [((s.y + oy) * 11 + 6 * s.n[1]) % 1024, ((s.x + ox) * .30) % 1024], order=1, mode='wrap'); dark = sm(.5, 1.7, gr) * .30 + sm(.8, 2.0, g2) * .16
    s.C *= np.where(k, 1 - dark + .10 * sm(.4, 1.6, -gr), 1)[..., None]; s.H -= np.where(k, dark * 5, 0)
    for id_, y, a, b in E:
        for x in (a + 11, b - 11):
            r = np.hypot(s.y[int(y * 2) - 9:int(y * 2) + 9, int(x * 2) - 9:int(x * 2) + 9] - y, s.x[int(y * 2) - 9:int(y * 2) + 9, int(x * 2) - 9:int(x * 2) + 9] - x); W0 = (slice(int(y * 2) - 9, int(y * 2) + 9), slice(int(x * 2) - 9, int(x * 2) + 9)); q = sm(3.4, 2.6, r); s.C[W0] = s.C[W0] * (1 - q[..., None]) + hx(0x5c5666) * q[..., None]; s.H[W0] += q * (2.5 - r * .4); s.S[W0] = np.maximum(s.S[W0], q)
        if rd.random() < .5:
            x = rd.uniform(a + 18, max(a + 19, b - 18)); y_ = y + rd.uniform(-5, 5); W0 = (slice(max(0, int(y_ * 2) - 20), int(y_ * 2) + 20), slice(max(0, int(x * 2) - 34), int(x * 2) + 34)); r = np.hypot((s.y[W0] - y_) * 1.5, s.x[W0] - x); q = sm(8, 1, r) * k[W0]; s.C[W0] *= (1 - .55 * q * (.6 + .4 * np.cos(r * 1.9)))[..., None]
    if t in (3, 4):
        R = (ramp(0x1c3a90, 0x2a70d0, 0x48c8ff, 0xe8fcff), ramp(0x5a1410, 0xb03018, 0xf06420, 0xffb038, 0xfff0a0))[t - 3]; v = np.clip(.35 + .30 * s.n[1] + .15 * s.n[2], 0, .95) * (~k); s.light(s.bl(v, 1.2), R)
        if t == 4: D = s.D; b = sm(.7, 1.5, s.n[1] + .5 * s.n[2]) * np.clip(1 - D / 9, 0, 1) * k; s.light(b, R)
        s.halo(hx((0x2c8cf0, 0xe04818)[t - 3]), .5)
    if t == 1: s.moss(k, GR[1][:5], 1.35, 6)
    col = {2: CU, 3: hx(0x70c8ff), 4: FE * .9, 5: FE, 8: AU}.get(t)
    for x in (20, 614):
        if col is not None: s.rail(x, 9, col, 90, 6)
        else:
            q = s.x - x; a = sm(11.5, 10, abs(q)); tw = np.sin((s.y + q * 1.5) * 2 * np.pi / (1800 / 138)); s.metal(a, hx(0xc89858) * (1 + .10 * s.n[3])[..., None], 5 + 9 * np.sqrt(np.clip(1 - (q / 11.5) ** 2, 0, 1)) + 2.4 * tw, .1); s.C *= (1 - .30 * a * sm(-.4, -1, tw))[..., None]
    q = abs(s.x - 317) / 317
    if t == 6: s.cover(ramp(0xa8c0ea, 0xd4e4fa, 0xf4f9ff, 0xffffff), 1.05, 1.0 * np.clip((q - .5) / .5, 0, 1) ** 1.3)
    if t == 7: s.cover(ramp(0xc88c50, 0xe8b468, 0xf6cc80, 0xffe4a4), 1.15, .95 * np.clip((q - .5) / .5, 0, 1) ** 1.2, 9, 66)
    if t == 8:
        for i in range(24): y, x = (i + .5) * 75, (131, 503, 317)[i % 3] + rd.integers(-50, 51); r = np.hypot(s.y - y, s.x - x); an = np.arctan2(s.x - x, y - s.y); s.light(np.where(r < 24, np.clip(1.25 * np.exp(-(r / (7 * (1 - .72 * abs(np.sin(an * 2)) ** .5) + .6)) ** 1.6), 0, 1), 0), ramp(0x4858c0, 0x7088e8, 0xc0d0ff, 0xffffff), .9)
    I = s.lit()
    if t in (0, 1): I = leaves(I, rd, 46, (0xe8842c, 0xf0b438, 0xc8502c, 0xd89838) if t == 0 else (0x9cb048, 0x708c3c, 0xc8b850))
    if t == 1: I = grow(I, tuft(rd, np.stack([rd.integers(0, H, 110), rd.choice([62, 78, 1176, 1192, 1208], 110)], 1), GR[1], (12, 28), (4, 8)))
    if t == 2: I = leaves(I, rd, 50, (0xf09848, 0xc8603c, 0xe0b048))
    return s, I
def ground(t):
    N = 1024; s = Yer(N, N, 50 + t); rd = s.rd; v = np.clip(.46 + .13 * s.n[0] + .08 * s.n[1] + .03 * s.n[2], .1, .9)
    def meadow(R, n, l=(9, 24), dim=.62):
        B = grad(R, v * dim); P = [(y, x) for y, x in rd.uniform(0, N, (n, 2)) if rd.random() < .25 + v[int(y), int(x)]]; L = []
        for y, x in P:
            c = v[int(y), int(x)]
            for _ in range(rd.integers(3, 8)): k = c + rd.uniform(-.16, .2); L.append((y + rd.uniform(-2, 2), x + rd.uniform(-7, 7), rd.uniform(*l) * (.7 + .6 * c), rd.uniform(-.8, .8), grad(R, np.clip(k * dim, 0, 1)), grad(R, np.clip(k * dim + .16, 0, 1)), 1.5))
        return grow(B, L, True)
    def rocks(I, n, a, r=(12, 30)):   # stones half sunk in the ground
        s.H[:] = 0; s.C[:] = I; s.S[:] = 0
        for _ in range(n):
            y, x, q = rd.uniform(0, N), rd.uniform(0, N), rd.uniform(*r); dy, dx = (s.y * 2 - y + N / 2) % N - N / 2, (s.x * 2 - x + N / 2) % N - N / 2; an = np.arctan2(dy, dx); f = 1 + .13 * np.sin(an * 3 + y) + .08 * np.sin(an * 5 + x) + .03 * s.n[2]; d = np.hypot(dx, dy * 1.3) / (q * f); k = sm(1.02, .94, d); s.C[:] = s.C * (1 - k[..., None]) + hx(a) * (rd.uniform(.88, 1.1) * (1 + .08 * s.n[1] + .06 * s.n[2] + .05 * s.n[3]))[..., None] * k[..., None]; s.H[:] = s.H * (1 - k) + k * (q * .75 * np.sqrt(np.clip(1 - d * d, 0, 1)) + 1.2 * s.n[2] + .5 * s.n[3])
        Q = s.lit(amb=.42, sun=.60, k=.45); return Q
    if t == 0: I = meadow(GR[0], 9000); I = rocks(I, 5, 0xb0a894, (9, 20)); I = flower(I, rd, 40, (0xfff4fa, 0xf8c040), 3.6); I = flower(I, rd, 26, (0xffb040, 0xc85a20), 3.2); I = flower(I, rd, 20, (0x8ea8ff, 0xfff0b0), 3)
    if t == 1:
        I = meadow(GR[1], 7600, (10, 28)); I = rocks(I, 7, 0x98a488); w = sm(-1.05, -1.25, s.n[0] + .4 * s.n[1]); wv = np.sin(s.y * .22 + 2.4 * s.n[1]); I = mix(I, I * .14 + hx(0x1f5c54) * .70 + (np.clip(wv - .75, 0, 1) * 1.2)[..., None] * hx(0xb8f0d0), w * .94); I *= (1 - .4 * sm(0, .5, w) * sm(1, .5, w))[..., None]; I = flower(I, rd, 34, (0xb070f0, 0xfff0ff), 5, w < .05)
    if t == 2: I = meadow(GR[2], 5200, (8, 20), .74); I = rocks(I, 9, 0xb898a8); I = leaves(I, rd, 150, (0xf89838, 0xd0582c, 0xe8b440, 0xa84434))
    if t == 3:
        I = meadow(GR[3], 6200, (9, 22), .66); I = rocks(I, 6, 0x7078c4); L = []
        for i in range(34):
            y, x = rd.uniform(0, N, 2); R = (ramp(0x24308c, 0x3c80e0, 0x80e0ff, 0xf0ffff), ramp(0x4a2484, 0xa050d8, 0xe898ff, 0xfff0ff))[i % 2]; z = rd.uniform(.5, 1.1)
            for dx, l, k in ((-11, 24, -.6), (11, 27, .6), (0, 42, 0)): L.append((y, x + dx * z, l * z, k, grad(R, .45), grad(R, .85), 5.5 * z)); L.append((y + .1, x + dx * z + 3 * z, l * .9 * z, k, grad(R, .15), grad(R, .5), 2.8 * z))
        I = grow(I, L, True)
    if t == 4:
        M = s.cells([((j + rd.uniform(-.1, 1.1)) * 64, (i + rd.uniform(-.1, 1.1)) * 64) for j in range(8) for i in range(8)], 7, 0, N, 2.2); s.joint(s.T == 0, ramp(0x2c1218, 0x4a1c1c, 0x6c2820)); s.stones(M, ramp(0x685854, 0x5c4c4e, 0x746460, 0x64545c), rim=10, hi=7, rough=1.6); R = ramp(0x3a1010, 0x8c2414, 0xe85820, 0xffa834, 0xfff0a0); v2 = np.clip(.14 + .36 * s.n[1] + .15 * s.n[2], 0, 1) * np.clip(s.edt(s.T == 0) / 4, 0, 1); s.light(v2, R); s.halo(hx(0xd84018), .5); ash = sm(.6, 1.5, s.n[0] + .4 * s.n[1]) * (s.G < .1); s.C = mix(s.C, np.zeros_like(s.C) + hx(0x9c908e), ash * .35); I = s.lit()
    if t == 5: I = meadow(GR[5], 4200, (8, 20), .60); I = rocks(I, 10, 0x9078a0); I = flower(I, rd, 46, (0xd060c0, 0xffe0a0), 4)
    if t in (6, 7):
        R = ramp(0xb0c8ee, 0xd4e4fa, 0xf0f7ff, 0xffffff) if t == 6 else ramp(0xc88c50, 0xe4ae66, 0xf6cc80, 0xffe4a4); w = np.sin(s.y * 2 * np.pi / 512 * 26 + (2.6 if t == 6 else 1.5) * s.n[0] + s.n[1]); I = grad(R, np.clip(.58 + .10 * s.n[0] + .06 * s.n[1], 0, 1)); s.H[:] = 5 * s.n[0] + 2.6 * s.n[1] + .7 * s.n[2] + (1.1 if t == 6 else 2.6) * w * sm(-.9, .3, s.n[1] + s.n[0]); s.C[:] = I
        I = s.lit(amb=.50, sun=.60, k=.16, cool=(.84, .95, 1.18) if t == 6 else (.96, .94, 1.0)); I = rocks(I / 1.03, 7, 0x90a4cc if t == 6 else 0xd09c74)
        if t == 7: I = grow(I, tuft(rd, rd.uniform(0, N, (16, 2)), GR[7], (16, 34), (7, 12), 9), True)
    if t == 8:
        I = meadow(GR[8], 7400, (9, 22), .66); I = rocks(I, 6, 0x9098d8); I = flower(I, rd, 40, (0xe4ecff, 0xfff0b0), 3.8); I = flower(I, rd, 30, (0xb898ff, 0xfff0b0), 3.2)
    return s, I
if __name__ == '__main__':
    ks = [a for a in sys.argv[1:] if a in 'rbg'] or list('rbg')
    for t in [int(a) for a in sys.argv[1:] if a.isdigit()] or range(9):
        for k in ks:
            s, I = dict(r=road, b=bridge, g=ground)[k](t); O = np.asarray(Image.open(f'{H_}/../v42/w/G{t}{k}.webp').convert('RGB')).reshape(-1, 3).mean(0) / 255; a = np.round((np.where(s.G > .04, .95 - .20 * np.clip(s.G, 0, 1), 1.0)) * 255).astype('uint8')
            m = I.reshape(-1, 3).mean(0); I = np.clip(I * ((O.mean() / m.mean()) ** .8), 0, 1)   # as bright on the whole as the old picture: the lights of the game stay right
            Z = np.dstack([np.round(I * 255).astype('uint8'), a]); webp(Z, f'G{t}{k}.webp', 78); Image.fromarray(Z[..., :3]).save(f'{H_}/w/G{t}{k}.png')
