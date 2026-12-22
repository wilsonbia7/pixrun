"""the gear: 14 weapon families and 6 armour pieces in four rarities, the boss pieces, materials. Authored four times life size;
a weapon stands along +y with its grip at the origin and its face toward +z (the game lays it into the fist, icons are drawn from the front)"""
from lib import *
MODELS = {}; model = reg(MODELS)
ST_ = [(0x9298a0, 0x5c6068), (0xd4dce6, 0x7f8c9e), (0x7c6ab4, 0x2e2456), (0xfaf0d8, 0xcdb078)]
TR_ = [(0x86603c, 0x4e3824), (0xcf9048, 0x7e5024), (0xe0a848, 0x8a5c20), (0xffd060, 0xb8801c)]
WR_ = [(0x6a4630, 0x3a2418), (0x8a3c2a, 0x4a1e18), (0x961f3a, 0x3c0c1c), (0x2f68b4, 0x183660)]
WO_ = [(0x9a6c40, 0x5c4024), (0x7a4c2c, 0x40281a), (0x40303e, 0x1e1420), (0xf0e4c8, 0xb09a70)]
GE_ = [None, 0x2ac8e8, 0xb060ff, 0xffb83a]
V2 = lambda a: np.array(a, float)


class P_:   # the palette of a rarity
    def __init__(s, r): s.r, (s.s, s.s2), (s.t, s.t2), (s.w, s.w2), (s.o, s.o2), s.g = r, ST_[r], TR_[r], WR_[r], WO_[r], GE_[r]


def gem(m, p, x, y, z=0.0, r=0.1, both=True):
    if p.g is None: return
    for k in (1, -1) if both else (1,):
        m.add(torus(r * 1.15, r * 0.28, 14, 6).at(x, y, k * z), p.t, p.t2, spec=0.6)
        g = sphere(r, 2).sc(1, 1, 0.6).at(x, y, k * (z + r * 0.12)); m.glow(g, p.g, 0xffffff if p.r == 3 else p.g, lit=0.7) if p.r >= 2 else m.add(g, p.g, 0x0a7a9a, spec=0.9, wear=0.6)


def grip(m, p, y0, y1, r=0.075, cap=0.12):
    m.add(tube([(0, y0, 0), (0, (y0 + y1) / 2, 0), (0, y1, 0)], [r * 0.9, r * 1.06, r * 0.92], 12, prof=lambda t, a: 1.0), p.w2, 0x18100c, gr=0.3)
    n = int((y1 - y0) / 0.075); m.add(tube([(math.cos(t) * r * 1.02, y0 + (y1 - y0) * i / (n * 8), math.sin(t) * r * 1.02) for i, t in enumerate(np.arange(n * 8 + 1) / 8 * 2 * PI)], r * 0.34, 5), p.w, p.w2, gr=0.3)
    c = [sphere(cap, 2).sc(1, 0.85, 0.8).at(0, y0 - cap * 0.6, 0), lathe([(0.02, -cap * 1.5), (cap, -cap * 1.2), (cap * 1.15, -cap * 0.6), (cap * 0.7, 0), (0.02, 0)], 12).at(0, y0, 0), None, None][min(1, p.r)]
    m.add(c, p.t, p.t2, spec=0.6)
    if p.r >= 2: [m.add(tube(spline([(0, y0 - 0.08, 0), (s * 0.13, y0 - 0.16, 0), (s * 0.1, y0 - 0.32, 0), (0, y0 - 0.36, 0)], 4), [0.05, 0.045, 0.03, 0.012], 7), p.t, p.t2, spec=0.6) for s in (-1, 1)]


def blade(m, p, C, W, t=0.05, serr=0.0, edge=None, rune=0, one=False):
    """a forged blade along the points C (x, y) with half widths W: ground edges, a darker fuller; one = single edge (the back stays thick)"""
    C = spline([(x, y, 0) for x, y in C], 6); n = len(C); w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(W)), W); T, _, _ = frames(C); N = np.stack([T[:, 1], -T[:, 0], T[:, 2] * 0], 1)
    U = [(-1, 0), (-0.72, 0.6), (-0.3, 1), (0.05, 0.72), (0.42, 0.86), (0.72, 0.42), (1, 0)] if one else [(-1, 0), (-0.6, 0.62), (-0.2, 1), (0, 0.66), (0.2, 1), (0.6, 0.62), (1, 0)]
    if one: U[0] = (-1, 0.55)
    ring = U + [(u, -h) for u, h in U[-2 if not one else -2:0:-1]] + ([(-1, -0.55)] if one else []); k = len(ring); V = []; c = []
    for i in range(n):
        th = t * min(1, (n - 1 - i) / 3 + 0.12)
        for u, h in ring: e = w[i] * (1 + (serr * (i % 3 == 1) if abs(u) == 1 and (u > 0 or not one) else 0)); V.append(C[i] + N[i] * u * e + np.array([0, 0, h * th])); c.append(abs(u))
    F = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(n - 1) for j in range(k)] + [list(range(k))[::-1], [(n - 1) * k + j for j in range(k)]]
    c = np.array(c); a, b, d = rgb(p.s), rgb(p.s2), np.minimum(1, rgb(p.s) * 1.25 + 0.08); col = np.where((c > 0.9)[:, None], d, np.where((c < 0.25)[:, None], b * 0.8, a))
    m.add(outward(Geo(V, F)), p.s, fn=lambda V_, N_: col, gr=0.12, f=(3, 9, 3), wear=0.5, spec=0.95, ang=24)
    if p.r >= 2 and rune:
        for q in range(rune):
            i = int(n * (0.16 + 0.6 * (q + 0.5) / rune)); z = t * 0.95
            for s in (-1, 1): sh = [[(0, 0.08), (0.03, 0), (0, -0.08), (-0.03, 0)], [(-0.035, 0.07), (0.035, 0.03), (-0.035, -0.07)], [(0, 0.08), (0.04, 0.0), (0.0, -0.02), (0, -0.08), (-0.03, 0)]][q % 3]; m.glow(prism(sh, 0.02, 0).at(C[i][0], C[i][1], s * z), p.g, lit=0.25)
    if edge: m.glow(tube([C[i] + N[i] * w[i] * 0.99 for i in range(2, n - 1, 2)], 0.014, 4), edge, lit=0.35)


def guard(m, p, y, w=0.34, style=0):
    if style == 0: m.add(cube(w * 2, 0.11, 0.16, 0.035, 2, 9).at(0, y, 0), p.t, p.t2, spec=0.5)
    elif style == 1: m.add(tube(spline([(-w, y + 0.12, 0), (-w * 0.6, y, 0), (0, y - 0.02, 0), (w * 0.6, y, 0), (w, y + 0.12, 0)], 4), [0.05, 0.06, 0.085, 0.06, 0.05], 8), p.t, p.t2, spec=0.6); [m.add(sphere(0.075, 2).at(s * w, y + 0.13, 0), p.t, p.t2, spec=0.6) for s in (-1, 1)]
    elif style == 2:
        for s in (-1, 1): m.add(tube(spline([(0, y, 0), (s * w * 0.55, y + 0.02, 0), (s * w * 1.05, y + 0.2, 0), (s * w * 0.95, y + 0.42, 0)], 5), [0.09, 0.075, 0.05, 0.01], 8), p.t, p.t2, spec=0.6); m.add(tube(spline([(s * 0.1, y - 0.03, 0), (s * w * 0.7, y - 0.12, 0), (s * w * 0.9, y - 0.26, 0)], 4), [0.06, 0.04, 0.008], 7), p.s2, 0x201828, spec=0.5)
    else:   # wings of the sun bird
        for s in (-1, 1):
            for i in range(5): a = 0.1 + i * 0.27; L = w * (1.5 - i * 0.16); m.add(prism([(0, -0.045), (L * 0.7, -0.05), (L, 0.02), (L * 0.6, 0.06), (0, 0.05)], 0.07 - i * 0.006, 0.012, 1).rot(0, 0, a).sc(s, 1, 1).at(s * 0.05, y + i * 0.018, 0) if s > 0 else prism([(0, -0.045), (-L * 0.7, -0.05), (-L, 0.02), (-L * 0.6, 0.06), (0, 0.05)], 0.07 - i * 0.006, 0.012, 1).rot(0, 0, -a).at(-0.05, y + i * 0.018, 0), p.t if i % 2 == 0 else 0xfff0c0, p.t2, spec=0.7)
        m.add(sphere(0.13, 2).sc(1, 1, 0.8).at(0, y + 0.02, 0), p.t, p.t2, spec=0.7)
    gem(m, p, 0, y + (0.02 if style else 0), 0.09, 0.075 + 0.012 * p.r)


def shaft(m, p, y0, y1, r=0.06, bands=2):
    m.add(tube(line((0, y0, 0), (0, y1, 0), 9), [r * 1.05, r, r * 0.96], 11, prof=lambda t, a: 1 + 0.03 * np.sin(a * 4 + t * 9)), p.o, p.o2, gr=0.34, f=(8, 1.2, 8), wear=0.6)
    m.add(tube([(math.cos(t) * r * 1.05, -0.22 + 0.44 * i / 48, math.sin(t) * r * 1.05) for i, t in enumerate(np.arange(49) / 8 * 2 * PI)], r * 0.34, 5), p.w, p.w2)
    for i in range(bands): y = y0 + (y1 - y0) * (0.0 if i == 0 else 0.96 - 0.28 * (i - 1)); m.add(tube([(0, y - 0.05, 0), (0, y - 0.03, 0), (0, y + 0.03, 0), (0, y + 0.05, 0)], [r * 1.15, r * 1.42, r * 1.42, r * 1.15], 12), p.t, p.t2, spec=0.6)
    m.add(tube([(0, y0 - 0.16, 0), (0, y0, 0)], [0.012 if p.r else r, r * 1.2], 10), p.t if p.r else p.o, p.t2 if p.r else p.o2, spec=0.5 if p.r else 0)


def tassel(m, p, y, r=0.07, c=0xc02a34, c2=0x701420, n=9, L=0.36):
    for i in range(n): a = i / n * 2 * PI; m.add(tube(spline([(math.cos(a) * r, y, math.sin(a) * r), (math.cos(a) * r * 2.1, y - L * 0.4, math.sin(a) * r * 2.1), (math.cos(a) * r * 1.9, y - L * (0.9 + 0.2 * (i % 2)), math.sin(a) * r * 1.9)], 3), [0.03, 0.036, 0.004], 5), c, c2, gr=0.4)


def spikes(m, p, y, r, n=8, L=0.12, R=0.045, up=0.0):
    for i in range(n): a = i / n * 2 * PI; d = V2((math.sin(a), up, math.cos(a))); o = V2((0, y, 0)); m.add(tube([o + d * r * 0.85, o + d * (r + L)], [R, 0.006], 7), p.s, p.s2, spec=0.8)


# ---------- weapons ----------
def kilic(m, p):
    r = p.r; C = [[(0, 0.3), (0.0, 1.4), (0.0, 2.7)], [(0, 0.3), (0.03, 1.2), (0.12, 2.1), (0.36, 2.9)], [(0, 0.3), (-0.06, 1.1), (0.02, 2.0), (0.34, 3.0)], [(0, 0.3), (0, 1.5), (0, 3.1)]][r]; W = [[0.14, 0.13, 0.12, 0.005], [0.135, 0.125, 0.15, 0.13, 0.005], [0.16, 0.13, 0.15, 0.19, 0.11, 0.004], [0.17, 0.145, 0.16, 0.2, 0.12, 0.004]][r]
    blade(m, p, C, W, 0.055, 0.35 if r == 2 else 0, None if r < 3 else 0xffd070, 4 if r == 2 else 5, one=r in (1, 2)); guard(m, p, 0.27, [0.3, 0.3, 0.36, 0.42][r], r); grip(m, p, -0.32, 0.22)
def hancer(m, p):
    r = p.r; C = [[(0, 0.2), (0, 1.35)], [(0, 0.2), (-0.08, 0.8), (0.14, 1.5)], [(0, 0.2), (0.12, 0.55), (-0.1, 0.95), (0.06, 1.65)], [(0, 0.2), (0.2, 0.8), (0.02, 1.7)]][r]
    blade(m, p, C, [[0.12, 0.13, 0.004], [0.13, 0.16, 0.12, 0.004], [0.13, 0.12, 0.13, 0.09, 0.004], [0.15, 0.19, 0.14, 0.004]][r], 0.05, 0.3 if r == 2 else 0, None if r < 3 else 0xffe0a0, 3, one=r in (1, 3)); guard(m, p, 0.18, [0.2, 0.22, 0.26, 0.28][r], r); grip(m, p, -0.3, 0.14, 0.07, 0.1)
def cift(m, p):   # one of the pair: a broad curved yatagan
    r = p.r; C = [(0, 0.26), (-0.12, 0.9), (0.06, 1.7), (0.5, 2.35)]; blade(m, p, C, [[0.13, 0.13, 0.17, 0.005], [0.13, 0.13, 0.2, 0.16, 0.004], [0.14, 0.13, 0.22, 0.2, 0.004], [0.15, 0.14, 0.23, 0.22, 0.004]][r], 0.052, 0.3 if r == 2 else 0, None if r < 3 else 0xffc860, 4, one=True); guard(m, p, 0.23, [0.22, 0.24, 0.28, 0.3][r], r); grip(m, p, -0.32, 0.18, 0.072, 0.11)
def topuz(m, p):
    r = p.r; shaft(m, p, -0.35, 1.7, 0.066, 2 + (r > 0))
    if r == 0: m.add(tube([(0, 1.35, 0), (0, 1.6, 0), (0, 1.95, 0), (0, 2.1, 0)], [0.09, 0.24, 0.27, 0.12], 11, prof=lambda t, a: 1 + 0.07 * np.sin(a * 5)), p.o, p.o2, gr=0.3, wear=0.8); [m.add(tube([(math.sin(a) * 0.2, 1.7 + 0.18 * (i % 2), math.cos(a) * 0.2), (math.sin(a) * 0.36, 1.72 + 0.18 * (i % 2), math.cos(a) * 0.36)], [0.035, 0.008], 6), 0x7a7880, 0x44424a, spec=0.7) for i, a in enumerate(np.arange(9) / 9 * 2 * PI)]
    elif r == 1: m.add(sphere(0.26, 3).at(0, 1.92, 0), p.s, p.s2, spec=0.8); spikes(m, p, 1.92, 0.24, 8, 0.15); spikes(m, p, 2.06, 0.2, 5, 0.14, up=0.7); m.add(torus(0.27, 0.035, 20, 7).rot(PI / 2).at(0, 1.92, 0), p.t, p.t2, spec=0.6)
    else:
        n = 6 if r == 2 else 8; m.add(lathe([(0.03, 1.5), (0.13, 1.55), (0.16, 1.9), (0.13, 2.25), (0.05, 2.4), (0.01, 2.56)], 14), p.t, p.t2, spec=0.6)
        for i in range(n): m.add(prism([(0.08, 1.52), (0.24, 1.66), (0.38 + 0.05 * (r == 3), 1.92), (0.24, 2.22), (0.06, 2.34)], 0.06, 0.018, 1).rot(0, i / n * 2 * PI, 0), p.s, p.s2, spec=0.9)
        gem(m, p, 0, 1.92, 0.42 if r == 3 else 0.0, 0.1) if r == 3 else m.glow(torus(0.2, 0.03, 18, 6).rot(PI / 2).at(0, 1.92, 0), p.g, lit=0.4)
def axehead(m, p, y, s=1, k=1.0, dbl=False):
    r = p.r; O = [[(0.05, -0.12), (0.42, -0.3), (0.6, -0.34), (0.66, 0), (0.6, 0.3), (0.42, 0.22), (0.05, 0.12)], [(0.05, -0.12), (0.3, -0.2), (0.52, -0.52), (0.7, -0.4), (0.76, 0), (0.7, 0.34), (0.5, 0.42), (0.32, 0.17), (0.05, 0.12)], [(0.05, -0.14), (0.26, -0.18), (0.4, -0.5), (0.52, -0.78), (0.72, -0.44), (0.8, 0), (0.74, 0.4), (0.6, 0.72), (0.42, 0.42), (0.28, 0.18), (0.05, 0.14)], [(0.05, -0.15), (0.24, -0.16), (0.34, -0.42), (0.3, -0.72), (0.62, -0.6), (0.84, -0.2), (0.86, 0.22), (0.66, 0.62), (0.32, 0.78), (0.36, 0.44), (0.24, 0.17), (0.05, 0.15)]][r]
    for sg in ((1, -1) if dbl else (1,)):
        g = prism([(x * k, v * k) for x, v in O], 0.11 * k, 0.03, 2); X = g.V[:, 0] / k; e = np.clip((X - 0.46) / 0.2, 0, 1)[:, None]; g.V[:, 2] *= 1 - 0.86 * np.clip((X - 0.4) / 0.42, 0, 1); a, b, c = rgb(p.s2), rgb(p.s), np.minimum(1, rgb(p.s) * 1.25 + 0.1); col = np.where(e < 0.5, a + (b - a) * e * 2, b + (c - b) * (e * 2 - 1))
        g.V[:, 0] *= sg * s
        if sg * s < 0: g = g.flip()
        m.add(g.at(0, y, 0), p.s, fn=lambda V, N, col=col: col, spec=0.9, wear=0.6, gr=0.18, f=(6, 6, 6), ang=24)
        for z in (-1, 1):
            if r >= 1: m.add(torus(0.12 * k, 0.022, 14, 5).at(sg * s * 0.3 * k, y, z * 0.06 * k), p.t, p.t2, spec=0.6)
            if r >= 2: m.glow(prism([(0, 0.09), (0.05, 0), (0, -0.09), (-0.05, 0)], 0.02, 0).at(sg * s * 0.3 * k, y, z * 0.064 * k), p.g, lit=0.3)
def balta(m, p): r = p.r; shaft(m, p, -0.5, 2.25, 0.06, 2 + (r > 0)); axehead(m, p, 1.95, 1, [0.85, 0.95, 1.0, 1.0][r], r == 3); m.add(cube(0.2, 0.36, 0.2, 0.04, 2, 9).at(0, 1.95, 0), p.t, p.t2, spec=0.5); r in (1, 2) and m.add(tube([(-0.05, 1.95, 0), (-0.42, 1.95 + 0.06 * r, 0)], [0.075, 0.006], 7), p.s, p.s2, spec=0.8); r >= 1 and m.add(tube([(0, 2.25, 0), (0, 2.62, 0)], [0.06, 0.005], 8), p.s, p.s2, spec=0.8)
def balyoz(m, p):
    r = p.r; shaft(m, p, -0.6, 2.2, 0.07, 2); y = 2.1
    if r == 0: m.add(block(0.95, 0.5, 0.52, 3, 0.05, 0.05, 0.18).at(0, y, 0), ST, ST2, gr=0.3, wear=0.9); [m.add(torus(0.36, 0.03, 4, 6, 0.98, 0.98).rot(0, PI / 2, PI / 4).at(x, y, 0), 0x6a4a30, 0x3a2818) for x in (-0.12, 0.12)]
    elif r == 1: m.add(cube(0.62, 0.42, 0.42, 0.05).at(0, y, 0), p.s2, 0x4a5260, spec=0.6); [(m.add(cube(0.2, 0.54, 0.54, 0.06).at(s * 0.4, y, 0), p.s, p.s2, spec=0.8), m.add(cube(0.06, 0.58, 0.58, 0.02).at(s * 0.29, y, 0), p.t, p.t2, spec=0.6)) for s in (-1, 1)]
    elif r == 2: m.add(cube(0.56, 0.4, 0.42, 0.06).at(0, y, 0), p.s2, 0x201830, spec=0.6); [(m.add(lathe([(0.02, 0), (0.33, 0.02), (0.36, 0.12), (0.26, 0.26), (0.2, 0.3)], 8).rot(0, 0, -s * PI / 2 + PI).at(s * 0.56, y, 0), p.s, p.s2, spec=0.8), [m.add(tube([(s * 0.52, y + math.sin(a) * 0.2, math.cos(a) * 0.2), (s * 0.72, y + math.sin(a) * 0.24, math.cos(a) * 0.24)], [0.05, 0.006], 6), p.t, p.t2, spec=0.7) for a in np.arange(5) / 5 * 2 * PI]) for s in (-1, 1)]; m.glow(torus(0.27, 0.03, 18, 6).rot(0, PI / 2, 0).at(0, y, 0), p.g, lit=0.5)
    else: g = rock(0.5, 0.36, 0.36, 12, 12, 3); m.add(g.at(0, y, 0), 0x6a5e6e, 0x322a3a, wear=1.0, spec=0.3); [m.glow(tube(spline([(math.cos(a) * 0.34, y + math.sin(a) * 0.3, 0.2), (math.cos(a + 0.5) * 0.2, y + math.sin(a + 0.5) * 0.18, 0.34), (math.cos(a + 1.2) * 0.1, y + math.sin(a + 1.2) * 0.12, 0.36)], 3), 0.02, 4), 0xffa030, lit=0.3) for a in np.arange(5) / 5 * 2 * PI]; [m.add(tube(spline([(s * 0.05, y - 0.38, 0), (s * 0.42, y - 0.34, 0.1), (s * 0.58, y, 0.16), (s * 0.4, y + 0.36, 0.1), (0, y + 0.42, 0)], 4), 0.045, 7), p.t, p.t2, spec=0.7) for s in (-1, 1)]
    r and gem(m, p, 0, y, [0, 0.22, 0.22, 0.38][r], 0.09)
def mizrak(m, p):
    r = p.r; shaft(m, p, -1.9, 2.2, 0.052, 3); L = [0.75, 0.95, 1.1, 1.25][r]
    blade(m, p, [(0, 2.2), (0, 2.2 + L)], [[0.06, 0.13, 0.08, 0.004], [0.06, 0.16, 0.12, 0.07, 0.004], [0.07, 0.2, 0.11, 0.12, 0.05, 0.004], [0.07, 0.22, 0.15, 0.1, 0.05, 0.004]][r], 0.05, 0.35 if r == 2 else 0, None if r < 3 else 0xffd070, 2); m.add(tube([(0, 2.06, 0), (0, 2.3, 0)], [0.09, 0.06], 10), p.t, p.t2, spec=0.6); r >= 1 and tassel(m, p, 2.0, 0.07, *([(0xc02a34, 0x701420), (0x6a2a9a, 0x2a1048), (0xf0e8d8, 0xb8a888)][r - 1]))
    if r >= 2: [m.add(tube(spline([(0, 2.25, 0), (s * 0.24, 2.32, 0), (s * 0.34, 2.58 + 0.1 * (r == 3), 0)], 5), [0.06, 0.05, 0.005], 7), p.s, p.s2, spec=0.9) for s in (-1, 1)]; gem(m, p, 0, 2.3, 0.07, 0.07)
def tirpan(m, p):
    r = p.r; shaft(m, p, -1.4, 2.25, 0.058, 3); C = [(0.02, 2.2), (-0.5, 2.42), (-1.0, 2.24), (-1.42, 1.72 - 0.08 * r)]; blade(m, p, C, [[0.12, 0.14, 0.1, 0.004], [0.13, 0.17, 0.13, 0.004], [0.14, 0.22, 0.16, 0.004], [0.15, 0.24, 0.18, 0.004]][r], 0.045, 0.4 if r == 2 else 0, None if r < 3 else 0xffe0a0, 4, one=False)
    m.add(cube(0.2, 0.26, 0.18, 0.04, 2, 9).at(0, 2.2, 0), p.t, p.t2, spec=0.6); m.add(tube([(0, 1.05, 0), (0.24, 1.1, 0)], [0.045, 0.04], 8), p.o, p.o2); r >= 2 and [m.add(tube(spline([(0.05, 2.25, 0), (0.24, 2.4 + 0.12 * i, 0), (0.42 - 0.08 * i, 2.62 + 0.14 * i, 0)], 4), [0.055, 0.04, 0.005], 7), p.t, p.t2, spec=0.6) for i in range(2)]; gem(m, p, 0, 2.2, 0.09, 0.075)
def kamci(m, p):
    r = p.r; grip(m, p, -0.4, 0.42, 0.08, 0.11); m.add(tube([(0, 0.38, 0), (0, 0.5, 0)], [0.11, 0.08], 12), p.t, p.t2, spec=0.6); Q = spline([(0, 0.5, 0), (0.12, 0.95, 0), (0.55, 1.3, 0.04), (1.0, 1.05, 0.08), (0.92, 0.55, 0.12), (0.5, 0.5, 0.16), (0.42, 0.95, 0.2), (0.85, 1.55, 0.2), (1.4, 1.75, 0.12), (1.75, 1.45, 0.06)], 6)
    c = [(0x7a5030, 0x40281a), (0x5a2a1c, 0x2e140e), (0x4e6a3a, 0x24361c), (0xffe49a, 0xd89a30)][r]; m.add(tube(Q, [0.075, 0.06, 0.05, 0.035, 0.022], 8, prof=lambda t, a: 1 + 0.14 * np.cos(a * 3 + t * 130)), *c, gr=0.3); r == 3 and m.glow(tube(Q + [0, 0, 0.055], [0.016, 0.02, 0.012], 4), 0xffd860, lit=0.3)
    if r in (0, 1): m.add(tube([Q[-1], Q[-1] + [0.16, -0.12, 0]], [0.045, 0.006], 7), p.s, p.s2, spec=0.8)
    else: e = Q[-1]; m.add(sphere(0.1, 2).sc(1.3, 0.8, 0.8).at(*e), *c); [m.add(tube([e + [0.06, s * 0.02, 0], e + [0.2, -0.05 + s * 0.07, 0]], [0.03, 0.004], 6), p.s, p.s2, spec=0.9) for s in (-1, 1)]; m.glow(sphere(0.026, 1).at(e[0] + 0.03, e[1] + 0.05, 0.07), p.g, lit=0.2)
    gem(m, p, 0, 0.44, 0.1, 0.06)
def asa(m, p):
    r = p.r; shaft(m, p, -1.8, 2.0, 0.06, 3); y = 2.45
    if r == 0: [m.add(tube(spline([(0, 1.95, 0), (s * 0.2, 2.2, 0.03), (s * 0.24, 2.5, 0), (s * 0.08, 2.72, -0.02)], 4), [0.06, 0.05, 0.04, 0.014], 8), p.o, p.o2, wear=0.7) for s in (-1, 1)]; m.add(crystal(0.42, 0.11, 6, 2).at(0, 2.18, 0), 0xb8a070, 0x6a5a3a, spec=0.5); tassel(m, p, 1.9, 0.06, 0xc8b088, 0x8a7450, 6, 0.3)
    elif r == 1: m.add(torus(0.3, 0.045, 26, 8).at(0, y, 0), p.t, p.t2, spec=0.6); [m.add(torus(0.07, 0.016, 12, 5).at(math.cos(a) * 0.3, y + math.sin(a) * 0.3 - 0.07, 0.02), p.t, p.t2, spec=0.6) for a in (-0.4, -1.1, -2.04, -2.74)]; m.add(sphere(0.13, 2).at(0, y, 0), p.g, 0x0a7a9a, spec=0.9); [m.add(tube([(0, y, 0), (math.cos(a) * 0.29, y + math.sin(a) * 0.29, 0)], 0.018, 5), p.t, p.t2, spec=0.5) for a in np.arange(4) / 4 * 2 * PI + PI / 4]; tassel(m, p, 2.05, 0.06, 0x2a6a8a, 0x143a50, 7, 0.34)
    elif r == 2: [m.add(tube(spline([(math.cos(a) * 0.05, 1.98, math.sin(a) * 0.05), (math.cos(a) * 0.3, 2.2, math.sin(a) * 0.3), (math.cos(a) * 0.26, 2.62, math.sin(a) * 0.26), (math.cos(a) * 0.05, 2.98, math.sin(a) * 0.05)], 5), [0.05, 0.055, 0.04, 0.006], 7), p.s, p.s2, spec=0.7) for a in np.arange(5) / 5 * 2 * PI + 0.3]; m.glow(sphere(0.18, 3).at(0, 2.45, 0), 0xff7a2a, 0xffd060, lit=0.8); m.glow(tube([(0, 2.55, 0), (0.03, 2.75, 0), (0, 2.9, 0)], [0.1, 0.06, 0.004], 8), 0xffa040, lit=0.3)
    else:
        m.add(torus(0.36, 0.045, 30, 8).at(0, y, 0), p.t, p.t2, spec=0.7); [m.add(prism([(-0.035, 0.0), (0.035, 0), (0, 0.24)], 0.05, 0.01, 1).rot(0, 0, a - PI / 2).at(math.cos(a) * 0.38, y + math.sin(a) * 0.38, 0), 0xfff0c0, p.t, spec=0.7) for a in np.arange(8) / 8 * 2 * PI]; m.glow(sphere(0.19, 3).at(0, y, 0), 0xffc040, 0xfff4c0, lit=0.9)
        for s in (-1, 1): [m.add(prism([(0, -0.04), (0.42 - i * 0.07, 0.0), (0, 0.05)], 0.035, 0.008, 1).rot(0, 0 if s > 0 else PI, 0).rot(0, 0, s * (0.35 + 0.3 * i)).at(s * 0.06, 1.98 - 0.03 * i, 0), 0xffffff, 0xd8ccb0, spec=0.3) for i in range(3)]
def yay(m, p):
    r = p.r; H = [1.45, 1.4, 1.5, 1.6][r]; c, c2 = [(0xa87848, 0x64442a), (0xe0d0a8, 0x8a6a44), (0x4a3a5a, 0x20182c), (0xfff4dc, 0xd0b070)][r]
    for s in (-1, 1):
        Q = spline([(0.05, s * 0.14, 0), (-0.14, s * H * 0.38, 0), (-0.06, s * H * 0.72, 0), (0.34, s * H * 0.9, 0), (0.2, s * H * 1.04, 0)] if r else [(0.0, s * 0.14, 0), (0.05, s * H * 0.45, 0), (0.24, s * H * 0.82, 0), (0.44, s * H, 0)], 6)
        m.add(tube(Q, [0.075, 0.07, 0.055, 0.04, 0.02], 9, flat=0.7), c, c2, gr=0.3, f=(3, 9, 3), wear=0.6, spec=0.2 if r else 0); [m.add(tube([Q[i], Q[i + 1]], [0.092, 0.092], 10, flat=0.75), p.t if r else 0x5a3a26, p.t2 if r else 0x3a2418, spec=0.5 if r else 0) for i in ([7, 15] if r else [9])]
        if r == 2: m.add(tube(spline([Q[14], Q[14] + [-0.22, s * 0.06, 0], Q[14] + [-0.3, s * 0.3, 0]], 3), [0.05, 0.035, 0.004], 7), p.t, p.t2, spec=0.6)
        if r == 3: [m.add(prism([(0, -0.04), (0.36 - i * 0.07, 0), (0, 0.05)], 0.035, 0.008, 1).rot(0, 0, PI - s * (0.5 + 0.28 * i)).at(-0.04, s * (0.45 + i * 0.13), 0), 0xffe8a0 if i % 2 else 0xffffff, p.t, spec=0.6) for i in range(4)]
        T = Q[-1] if r else Q[-1]
        m.add(tube([(T[0] + 0.03, T[1] - s * 0.05, 0), (0.5, 0, 0)], 0.011, 4), 0xf0e8d8) if r < 2 else m.glow(tube([(T[0] + 0.03, T[1] - s * 0.05, 0), (0.5, 0, 0)], 0.012, 4), p.g, lit=0.25)
    m.add(tube([(0.045, -0.2, 0), (0.0, 0, 0), (0.045, 0.2, 0)], [0.075, 0.09, 0.075], 10), p.w, p.w2, gr=0.3); gem(m, p, 0.0, 0.0, 0.09, 0.055)
    m.add(tube([(0.5, 0, 0.0), (-1.0, 0, 0.0)], 0.022, 6), p.o, p.o2); m.add(prism([(-1.32, 0), (-1.0, 0.09), (-1.06, 0), (-1.0, -0.09)], 0.05, 0.01, 1), p.s, p.s2, spec=0.9) if r < 3 else m.glow(prism([(-1.4, 0), (-1.0, 0.1), (-1.08, 0), (-1.0, -0.1)], 0.05, 0), 0xffd870, lit=0.3)
    [m.add(prism([(0.5, 0), (0.34, 0.0), (0.26, s * 0.1), (0.42, s * 0.1)], 0.014, 0), [0xc8b8a0, 0xc03a34, 0x8a4ad0, 0xffffff][r], 0x6a5a5a) for s in (-1, 1)]
def arbalet(m, p):
    r = p.r; m.add(cube(0.17, 1.9, 0.2, 0.04, 2).at(0, 0.35, 0), p.o, p.o2, gr=0.34, f=(8, 1.4, 8), wear=0.6); m.add(cube(0.3, 0.4, 0.24, 0.07).at(0, -0.72, 0), p.o, p.o2, gr=0.3); y = 1.12; W = [0.95, 1.02, 1.1, 1.18][r]
    for s in (-1, 1):
        Q = spline([(0, y, 0.02), (s * W * 0.45, y + 0.16, 0.02), (s * W * 0.85, y + 0.02, 0.02), (s * W, y - 0.22, 0.02)], 6); m.add(tube(Q, [0.085, 0.075, 0.055, 0.03], 8, flat=0.7), p.s, p.s2, spec=0.8); (m.add if r < 2 else lambda g, c: m.glow(g, p.g, lit=0.25))(tube([tuple(Q[-1]), (0, 0.42, 0.1)], 0.014, 4), 0xf0e8d8); m.add(tube([Q[-2], Q[-1]], 0.055, 8), p.t, p.t2, spec=0.6)
        r >= 2 and m.add(tube(spline([Q[9], Q[9] + [s * 0.05, 0.2, 0], Q[9] + [s * 0.2, 0.36, 0]], 3), [0.05, 0.04, 0.004], 7), p.t, p.t2, spec=0.6)
    [m.add(cube(0.23, 0.09, 0.26, 0.025, 1, 9).at(0, v, 0), p.t, p.t2, spec=0.6) for v in ((1.05, 0.42) if r == 0 else (1.2, 0.95, 0.42, -0.35))]; m.add(torus(0.13, 0.026, 14, 6, 1.0, 0.8).at(0, 1.42, 0.02), p.s2, 0x303038, spec=0.5); m.add(tube([(0, 0.4, 0.13), (0, 1.35, 0.13)], 0.028, 6), 0xc8a070, 0x7a5a38)
    m.add(prism([(0, 1.62), (0.08, 1.34), (0, 1.4), (-0.08, 1.34)], 0.06, 0.01, 1).at(0, 0, 0.13), p.s, p.s2, spec=0.9) if r < 3 else m.glow(prism([(0, 1.7), (0.09, 1.34), (0, 1.42), (-0.09, 1.34)], 0.06, 0).at(0, 0, 0.13), 0xffe080, lit=0.4); gem(m, p, 0, 0.7, 0.12, 0.08, False)
def sapan(m, p):
    r = p.r; grip(m, p, -0.42, 0.34, 0.085, 0.11); X = [0.42, 0.45, 0.5, 0.52][r]
    for s in (-1, 1): m.add(tube(spline([(0, 0.3, 0), (s * X * 0.6, 0.62, 0), (s * X, 1.0, 0), (s * X * 0.95, 1.42, 0)], 5), [0.1, 0.09, 0.075, 0.06], 9), p.o, p.o2, gr=0.3, wear=0.7); m.add(tube([(s * X * 0.96, 1.3, 0), (s * X * 0.95, 1.46, 0)], 0.088, 10), p.t, p.t2, spec=0.6); m.add(tube(spline([(s * X * 0.95, 1.36, 0.05), (s * X * 0.5, 0.98, 0.24), (s * 0.12, 0.8, 0.34)], 4), 0.024, 5), 0x4a2a1c, 0x2a1810); r >= 2 and m.add(tube(spline([(s * X, 1.44, 0), (s * X * 1.1, 1.62, 0), (s * X * 0.8, 1.82, 0)], 4), [0.065, 0.045, 0.005], 7), p.s, p.s2, spec=0.7)
    m.add(cube(0.3, 0.2, 0.06, 0.025, 1, 9).at(0, 0.8, 0.34), p.w, p.w2); s = sphere(0.11, 2).at(0, 0.8, 0.42); m.add(s, [0x8a8c90, 0xb8c4d0, 0x5a4a7a, 0][r], 0x4a4c54, spec=0.4) if r < 3 else m.glow(s, 0xffb040, 0xfff0a0, lit=0.6); gem(m, p, 0, 0.42, 0.1, 0.07)
def bumerang(m, p):
    r = p.r; W = [0.15, 0.16, 0.19, 0.2][r]
    for s in (-1, 1): g = tube(spline([(0, 0.12, 0), (s * 0.5, -0.02, 0), (s * 0.92, -0.42, 0), (s * 1.12, -0.92, 0)], 6), [W, W * 1.0, W * 0.9, W * 0.35], 10, flat=0.38); m.add(g, p.o if r < 2 else p.s, p.o2 if r < 2 else p.s2, gr=0.3, wear=0.7, spec=0.2 + 0.25 * r); Q = spline([(s * 0.5, -0.02, 0), (s * 0.92, -0.42, 0)], 4); m.add(tube([Q[1], Q[2]], W * 1.12, 10, flat=0.42), p.t, p.t2, spec=0.6); r and m.add(tube([(s * 1.05, -0.74, 0), (s * 1.14, -1.02, 0)], [W * 0.62, 0.012], 8, flat=0.5), p.s if r < 3 else p.t, p.s2, spec=0.8); r >= 2 and [m.glow(prism([(0, 0.07), (0.03, 0), (0, -0.07), (-0.03, 0)], 0.02, 0).at(s * (0.3 + 0.22 * i), 0.04 - 0.1 * i * i, z * W * 0.4), p.g, lit=0.2) for i in range(2) for z in (-1, 1)]
    m.add(sphere(W * 1.08, 2).sc(1, 1, 0.5).at(0, 0.1, 0), p.t, p.t2, spec=0.6); gem(m, p, 0, 0.1, W * 0.48, 0.09)


# ---------- armour (as it lies on the table: seen from the front, about 2 units tall) ----------
def scales(m, p, f, rows, cols, w, h, c, c2, spec=0.6, a0=-1.35, a1=1.35, t=0.05):
    """overlapping lamellae on a form: f(a, v) → (point, outward normal)"""
    for i in range(rows):
        for j in range(cols + i % 2):
            a = a0 + (a1 - a0) * (j + 0.5 - 0.5 * (i % 2)) / cols; v = (i + 0.5) / rows; o, n = f(a, v); g = prism([(-w / 2, h * 0.5), (-w / 2, -h * 0.25), (0, -h * 0.55), (w / 2, -h * 0.25), (w / 2, h * 0.5)], t, 0.012, 1); g = g.rot(-0.16, math.atan2(n[0], n[2]), 0); m.add(g.at(*(V2(o) + V2(n) * 0.03)), mix(c, c2, 0.35 * ((i + j) % 2)), c2, spec=spec, wear=0.8)
def migfer(m, p):
    r = p.r; f = lambda V: V
    if r == 0:   # felt cap with a fur band
        m.add(lathe([(0.72, 0.1), (0.74, 0.4), (0.62, 0.85), (0.36, 1.25), (0.1, 1.5), (0.01, 1.56)], 22, cap=False), 0xb89a70, 0x7a6040, gr=0.35); m.add(tube([(math.cos(a) * 0.76, 0.12, math.sin(a) * 0.76) for a in np.linspace(0, 2 * PI, 27)], 0.17, 9, cap=False, prof=lambda t, a: 1 + 0.12 * np.sin(a * 7 + t * 90)), 0x6a4a30, 0x38241a, gr=0.6, f=(12, 12, 12)); [m.add(tube([(0, 0.35, 0), (math.sin(a) * 0.0, 1.5, 0)], 0.02, 4), 0x5a3a28) for a in (0,)]; m.add(sphere(0.09, 2).at(0, 1.56, 0), 0xa83a2a, 0x601c14); return
    H = [0, 1.42, 1.5, 1.6][r]; m.add(lathe([(0.7, 0.2), (0.73, 0.45), (0.68, 0.8), (0.48, 1.14), (0.2, H - 0.12), (0.05, H)], 24, flute=lambda A, y: 1 + 0.022 * np.cos(A * 8), cap=False), p.s, p.s2, spec=0.85, wear=0.7); m.add(lathe([(0.66, 0.2), (0.62, 0.9), (0.1, 1.3)], 16, cap=False).flip(), 0x2a2028)
    [m.add(tube(spline([(math.sin(a) * 0.74, 0.3, math.cos(a) * 0.74), (math.sin(a) * 0.71, 0.8, math.cos(a) * 0.71), (math.sin(a) * 0.45, 1.18, math.cos(a) * 0.45), (0, H - 0.04, 0)], 4), 0.032, 6), p.t, p.t2, spec=0.6) for a in np.arange(6) / 6 * 2 * PI]; m.add(tube([(math.cos(a) * 0.74, 0.26, math.sin(a) * 0.74) for a in np.linspace(0, 2 * PI, 25)], 0.075, 8, cap=False), p.t, p.t2, spec=0.6)
    m.add(prism([(-0.07, 0.3), (-0.05, -0.28), (0.05, -0.28), (0.07, 0.3)], 0.06, 0.015, 1).at(0, 0.1, 0.77), p.t, p.t2, spec=0.6)
    for i in range(5):   # mail / lamellar neck guard
        scales(m, p, lambda a, v, i=i: ((math.sin(a) * (0.72 + 0.05 * v), 0.16 - v * 0.62, math.cos(a) * (0.72 + 0.05 * v)), (math.sin(a), 0.1, math.cos(a))), 3, 12, 0.24, 0.3, p.s2, p.s2, a0=0.75, a1=2 * PI - 0.75) if i == 0 else None
    if r == 1: m.add(lathe([(0.03, H - 0.05), (0.09, H), (0.03, H + 0.12), (0.01, H + 0.4)], 10), p.t, p.t2, spec=0.6); [m.add(tube(spline([(0, H + 0.3, 0), (0.1 * s, H + 0.42, -0.1), (0.22 * s, H + 0.12, -0.34)], 4), [0.03, 0.05, 0.005], 6), 0xb02a30, 0x601218, gr=0.4) for s in (-1, 0, 1)]
    if r == 2:   # eagle: a beak over the brow and swept wings
        m.add(tube(spline([(0, 0.95, 0.62), (0, 0.8, 0.86), (0, 0.52, 0.98), (0, 0.34, 0.9)], 4), [0.17, 0.14, 0.08, 0.008], 9), p.t, p.t2, spec=0.6); [m.glow(sphere(0.05, 2).at(s * 0.2, 0.74, 0.7), p.g, lit=0.3) for s in (-1, 1)]
        for s in (-1, 1): [m.add(prism([(0, -0.07), (0.7 - 0.12 * i, 0.02), (0, 0.09)], 0.045, 0.012, 1).rot(0, 0, 0.9 - 0.24 * i).sc(1, 1, 1).rot(0, -0.5, 0).at(0.62, 0.55 + 0.08 * i, 0.05) if s > 0 else prism([(0, -0.07), (-0.7 + 0.12 * i, 0.02), (0, 0.09)], 0.045, 0.012, 1).rot(0, 0, -0.9 + 0.24 * i).rot(0, 0.5, 0).at(-0.62, 0.55 + 0.08 * i, 0.05), p.s if i % 2 else p.s2, p.s2, spec=0.7) for i in range(4)]
    if r == 3:   # crown of tamgas and a sun disc
        [m.add(prism([(-0.13, 0), (0.13, 0), (0.1, 0.24), (0, 0.46 + 0.16 * (i == 0)), (-0.1, 0.24)], 0.05, 0.014, 1).rot(-0.12, a, 0).at(math.sin(a) * 0.76, 0.3, math.cos(a) * 0.76), p.t, p.t2, spec=0.7) for i, a in enumerate(np.arange(9) / 9 * 2 * PI)]; m.add(torus(0.17, 0.035, 18, 6).at(0, 0.62, 0.86), p.t, p.t2, spec=0.7); m.glow(sphere(0.13, 2).sc(1, 1, 0.5).at(0, 0.62, 0.86), 0xffc040, 0xfff4c0, lit=0.6); [m.add(tube(spline([(s * 0.5, 0.95, 0), (s * 0.95, 1.2, -0.05), (s * 0.95, 1.75, -0.1)], 5), [0.1, 0.08, 0.008], 9), 0xfff6e0, 0xd0b478, spec=0.4) for s in (-1, 1)]; m.add(sphere(0.1, 2).at(0, H + 0.02, 0), p.t, p.t2, spec=0.7)
    if r == 1: gem(m, p, 0, 0.62, 0.8, 0.08, False)
def zirh(m, p):
    r = p.r; c, c2 = [(0x9a6a40, 0x5a3a22), (0x4a5a78, 0x28324a), (0x3a2434, 0x1a0e1a), (0x2f5a9a, 0x183058)][r]; ow = lambda y: np.interp(y, [0, 0.5, 1.0, 1.5, 1.9], [0.66, 0.56, 0.66, 0.74, 0.5]); sec = lambda a, y: V2((math.sin(a) * ow(y), y, math.cos(a) * ow(y) * 0.62))
    m.add(lathe([(ow(y), y) for y in np.linspace(0, 1.9, 13)] + [(0.3, 2.0)], 26, cap=False).sc(1, 1, 0.62), c, c2, gr=0.35, wear=0.6); m.add(lathe([(ow(y) * 0.93, y) for y in np.linspace(0, 1.9, 7)], 18, cap=False).sc(1, 1, 0.6).flip(), 0x1c1418)
    f = lambda a, v: (tuple(sec(a, 1.62 - v * 1.5)), (math.sin(a), 0.05, math.cos(a) * 1.3))
    if r == 0: [m.add(tube([(s * 0.06, 0.35 + 0.22 * i, 0.4 + 0.02 * i), (-s * 0.06, 0.5 + 0.22 * i, 0.4 + 0.02 * i)], 0.02, 5), 0xe0c898) for i in range(6) for s in (-1, 1)]; [m.add(tube([tuple(sec(a, y)) for y in np.linspace(0.05, 1.7, 7)], 0.022, 5), 0x4a2e1c, 0x2e1a10) for a in (-0.9, 0.9)]
    else: scales(m, p, f, 6, 9, 0.27, 0.34, p.s, p.s2, 0.75, -1.45, 1.45, 0.045)
    m.add(tube([tuple(sec(a, 0.5) * [1.06, 1, 1.08]) for a in np.linspace(0, 2 * PI, 27)], 0.075, 8, cap=False), p.w, p.w2, gr=0.3); m.add(torus(0.12, 0.035, 14, 6, 1.2, 1).at(0, 0.5, 0.46), p.t, p.t2, spec=0.6)
    for s in (-1, 1):   # shoulders
        n = [1, 3, 3, 4][r]
        for i in range(n): m.add(lathe([(0.3, -0.02), (0.36, -0.02), (0.34, 0.06), (0.2, 0.2), (0.02, 0.24)], 14, cap=False).sc(1.0 - 0.05 * i, 0.8, 1.05).rot(0, 0, -s * (0.55 + 0.3 * i)).at(s * (0.68 + 0.13 * i), 1.68 - 0.17 * i, 0), p.s if r else c, p.s2 if r else c2, spec=0.7 if r else 0, wear=0.8)
        r == 2 and [m.add(tube([(s * (0.78 + 0.1 * i), 1.86 - 0.1 * i, 0.0), (s * (0.98 + 0.16 * i), 2.16 - 0.16 * i, 0.0)], [0.06, 0.005], 7), p.t, p.t2, spec=0.7) for i in range(3)]
        r == 3 and [m.add(prism([(0, -0.05), (0.42 - 0.08 * i, 0.03), (0, 0.07)], 0.04, 0.01, 1).rot(0, 0 if s > 0 else PI, 0).rot(0, 0, s * (0.75 - 0.3 * i)).at(s * 0.72, 1.82 - 0.05 * i, 0.12), p.t if i % 2 else 0xfff4d0, p.t2, spec=0.7) for i in range(4)]
    m.add(tube([(math.sin(a) * 0.36, 1.94, math.cos(a) * 0.25) for a in np.linspace(0, 2 * PI, 19)], [0.08], 8, cap=False), p.t if r else 0x6a4a30, p.t2, spec=0.5 if r else 0)
    if r >= 1: m.add(lathe([(0.02, 0.07), (0.16, 0.055), (0.24, 0.0), (0.24, -0.03), (0.02, -0.03)], 20).rot(PI / 2).at(0, 1.3, 0.5), p.t, p.t2, spec=0.7); gem(m, p, 0, 1.3, 0.55, 0.09, False)
    for i in range(5 if r else 0): a = -0.8 + 0.4 * i; m.add(prism([(-0.13, 0), (0.13, 0), (0.15, -0.42), (0, -0.52), (-0.15, -0.42)], 0.05, 0.014, 1).rot(-0.1, a, 0).at(*(sec(a, 0.08) * [1.03, 1, 1.05])), mix(p.s, p.s2, 0.3 * (i % 2)), p.s2, spec=0.7)
def eldiven(m, p):
    r = p.r; c, c2 = [(0x9a6a40, 0x5a3a22), (0x7a4a30, 0x40241a), (0x3a2a3e, 0x1c1220), (0x2f5a9a, 0x183058)][r]
    m.add(lathe([(0.44, 0), (0.42, 0.08), (0.34, 0.5), (0.27, 0.95), (0.26, 1.05)], 18, cap=False), c, c2, gr=0.3); m.add(sphere(0.3, 3).sc(1.0, 1.0, 0.62).at(0, 1.25, 0), c, c2, gr=0.3)
    [m.add(tube(spline([(x, 1.42, 0), (x * 1.12, 1.66, 0.02), (x * 1.16, 1.84 - abs(i - 1.3) * 0.05, 0.1)], 3), [0.085, 0.08, 0.055], 8), c, c2, gr=0.3) for i, x in enumerate((-0.2, -0.065, 0.07, 0.2))]; m.add(tube(spline([(0.24, 1.12, 0.06), (0.42, 1.3, 0.1), (0.44, 1.5, 0.14)], 4), [0.1, 0.085, 0.055], 8), c, c2, gr=0.3)
    f = lambda a, v: ((math.sin(a) * (0.42 - 0.15 * (1 - v)), 0.98 - v * 0.8, math.cos(a) * (0.42 - 0.15 * (1 - v))), (math.sin(a), 0.2, math.cos(a)))
    if r == 0: [m.add(tube([(math.sin(a) * (0.43 - 0.17 * k), 0.1 + 0.42 * k * 2, math.cos(a) * (0.43 - 0.17 * k)) for a in np.linspace(0, 2 * PI, 19)], 0.03, 6, cap=False), 0x4a2e1c, 0x2e1a10) for k in (0.0, 0.5, 0.95)]
    else: scales(m, p, f, 3 + (r > 1), 5, 0.3, 0.32, p.s, p.s2, 0.75, -1.3, 1.3); [m.add(prism([(-0.075, -0.09), (0.075, -0.09), (0.07, 0.07), (0, 0.12), (-0.07, 0.07)], 0.05, 0.014, 1).rot(0.05, 0, 0).at(x, 1.46, 0.17), p.s, p.s2, spec=0.8) for x in (-0.2, -0.065, 0.07, 0.2)]; m.add(tube([(math.sin(a) * 0.45, 0.04, math.cos(a) * 0.45) for a in np.linspace(0, 2 * PI, 21)], 0.055, 7, cap=False), p.t, p.t2, spec=0.6); m.add(tube([(math.sin(a) * 0.285, 1.03, math.cos(a) * 0.26) for a in np.linspace(0, 2 * PI, 17)], 0.045, 7, cap=False), p.t, p.t2, spec=0.6)
    r and gem(m, p, 0, 1.24, 0.2, 0.09, False); r == 2 and [m.add(tube([(x, 1.5, 0.2), (x, 1.62, 0.36)], [0.045, 0.004], 6), p.t, p.t2, spec=0.7) for x in (-0.2, -0.065, 0.07, 0.2)]
    r == 3 and [m.add(prism([(0, -0.05), (0.5 - 0.09 * i, 0.03), (0, 0.07)], 0.04, 0.01, 1).rot(0, 0 if s > 0 else PI, 0).rot(0, 0, s * (1.15 - 0.3 * i)).at(s * 0.34, 0.3 + 0.12 * i, 0.12), p.t if i % 2 else 0xfff4d0, p.t2, spec=0.7) for i in range(3) for s in (-1, 1)]
def bot(m, p):
    r = p.r; c, c2 = [(0xb89a70, 0x7a6040), (0x7a4a30, 0x40241a), (0x3a4a6a, 0x1a2238), (0xf4e8cc, 0xb89a68)][r]
    Q = spline([(0, 1.9, -0.1), (0, 1.2, -0.12), (0, 0.55, -0.1), (0, 0.28, 0.1), (0, 0.2, 0.5), (0, 0.17, 0.78)], 5); m.add(tube(Q, [0.4, 0.34, 0.3, 0.33, 0.27, 0.16], 14), c, c2, gr=0.3, wear=0.5); m.add(tube(spline([(0, 0.17, 0.72), (0, 0.24, 0.92), (0, 0.42, 1.0)], 4), [0.15, 0.1, 0.02], 10), c, c2, gr=0.3)
    m.add(prism([(-0.27, -0.35), (0.27, -0.35), (0.3, 0.35), (0.18, 0.78), (0, 0.9), (-0.18, 0.78), (-0.3, 0.35)], 0.12, 0.03, 1).rot(PI / 2).at(0, 0.03, 0.04), 0x3a2418, 0x20140e, wear=0.6); m.add(tube([(math.cos(a) * 0.42, 1.88, math.sin(a) * 0.42 - 0.1) for a in np.linspace(0, 2 * PI, 23)], 0.1 if r in (0,) else 0.06, 8, cap=False, prof=(lambda t, a: 1 + 0.14 * np.sin(a * 6 + t * 80)) if r == 0 else None), p.t if r else 0x6a4a30, p.t2 if r else 0x3a2418, spec=0.5 if r else 0, gr=0.4)
    for y in (0.5, 0.85, 1.2) if r != 0 else (0.62, 1.1): m.add(tube([(math.cos(a) * (0.325 + 0.03 * (y > 1)), y, math.sin(a) * (0.33 + 0.03 * (y > 1)) - 0.11) for a in np.linspace(0, 2 * PI, 19)], 0.04, 6, cap=False), p.w, p.w2); r and m.add(cube(0.14, 0.12, 0.05, 0.015, 1, 9).at(0, y, 0.24), p.t, p.t2, spec=0.6)
    if r >= 1: m.add(prism([(-0.17, -0.22), (0.17, -0.22), (0.2, 0.2), (0, 0.36), (-0.2, 0.2)], 0.06, 0.016, 1).rot(-0.06).at(0, 1.56, 0.32), p.s, p.s2, spec=0.8); m.add(sphere(0.2, 2).sc(1.1, 0.7, 1.1).at(0, 0.24, 0.7), p.s, p.s2, spec=0.8); gem(m, p, 0, 1.56, 0.36, 0.07, False)
    if r >= 2: [m.add(prism([(0, -0.05), (0.62 - 0.12 * i, 0.04), (0, 0.08)], 0.04, 0.01, 1).rot(0, 0 if s > 0 else PI, 0).rot(0, s * 0.5, s * (1.0 - 0.3 * i)).at(s * 0.3, 0.62 + 0.12 * i, -0.2), [p.s, 0xffffff][r - 2], [p.s2, p.t][r - 2], spec=0.5) for i in range(3) for s in (-1, 1)]
def pelerin(m, p):
    r = p.r; c, c2 = [(0xb09468, 0x6e5838), (0x6a5a50, 0x38302c), (0x2c2450, 0x120c28), (0xe05a28, 0x8a1c1c)][r]; g = cloth(1.35, 1.95, 16, 14, 0.11, 2.6, [0.16, 0.24, 0.12, 0.2][r], 3 + r); t = -g.V[:, 1] / 1.95; g.V[:, 0] *= 0.62 + 0.5 * t; g.V[:, 2] += 0.22 * np.cos(g.V[:, 0] * 1.6) - 0.1
    hem = rgb([0x6e5838, 0x9a8a78, 0xb48aff, 0xffd060][r]); m.add(g.at(0, 1.9, 0), c, c2, gr=0.25, wear=0.35, ang=60, fn=lambda V, N: mix(c, c2, np.clip(0.5 + 3.4 * (V[:, 2] - 0.14), 0, 1)[:, None] * -0.8 + 0.8) * np.where(((1.9 - V[:, 1]) / 1.95 > 0.86)[:, None], 0, 1) + hem * np.where(((1.9 - V[:, 1]) / 1.95 > 0.86)[:, None], 0.9, 0))
    m.add(tube(spline([(-0.46, 1.86, 0.1), (-0.24, 1.98, 0.24), (0, 2.0, 0.28), (0.24, 1.98, 0.24), (0.46, 1.86, 0.1)], 4), [0.14, 0.16, 0.14, 0.16, 0.14] if r < 2 else [0.1], 9, prof=(lambda t, a: 1 + 0.14 * np.sin(a * 6 + t * 70)) if r < 2 else None), [0xd8c8a8, 0x8a7868, p.t, p.t][r], [0x9a8866, 0x3a302a, p.t2, p.t2][r], gr=0.5, f=(9, 9, 9), spec=0.6 if r > 1 else 0)
    [m.add(sphere(0.1, 2).sc(1, 1, 0.6).at(s * 0.27, 1.88, 0.32), p.t, p.t2, spec=0.7) for s in (-1, 1)]; m.add(chain([(-0.27, 1.86, 0.36), (0, 1.74, 0.42), (0.27, 1.86, 0.36)], 0.09, 0.016), p.t, p.t2, spec=0.6)
    if r == 1: g = skull(0.42, 0, True, 420).at(0, 1.72, 0.3); g.V[:, 2] *= 1.1; m.add(g, 0x9a8a7a, 0x4a4038, gr=0.4); [m.add(prism([(-0.07, 0), (0.07, 0), (0, 0.2)], 0.06, 0.01, 1).at(s * 0.14, 2.04, 0.3), 0x7a6a5c, 0x3a302a) for s in (-1, 1)]
    if r == 2: [m.glow(prism([(math.cos(a) * q, math.sin(a) * q) for a, q in zip(np.arange(8) / 8 * 2 * PI + 0.39, [0.055, 0.02] * 4)], 0.02, 0).at(x, y, 0.36 - abs(x) * 0.15), 0xd8c0ff, lit=0.1) for x, y in ((-0.3, 1.4), (0.12, 1.55), (0.32, 1.1), (-0.1, 0.95), (-0.38, 0.65), (0.2, 0.6))]
    if r == 3: [m.add(prism([(0, 0.2), (0.09, 0.02), (0, -0.2), (-0.09, 0.02)], 0.035, 0.008, 1).rot(-0.1, 0, 0.12 * x * 3).at(x * (0.7 + 0.4 * k), 1.5 - 0.42 * k, 0.34 - abs(x) * 0.2), [0xffd060, 0xff8a30, 0xd8302a][k], [0xc88020, 0xa83a18, 0x7a1418][k], spec=0.3) for k in range(3) for x in np.linspace(-0.5, 0.5, 5)]; m.glow(sphere(0.1, 2).sc(1, 1, 0.6).at(0, 1.74, 0.44), 0xffb030, 0xfff0a0, lit=0.5)
def tilsim(m, p):
    r = p.r; [m.add(tube(spline([(s * 0.05, 1.32, 0), (s * 0.42, 1.65, -0.03), (s * 0.5, 2.1, -0.06), (0, 2.42, -0.08)], 6), 0.032, 6), [0x7a5030, 0x5a3424, p.t2, p.t][r], [0x4a2e1c, 0x2e1a10, p.t2, p.t2][r], spec=0.4 if r > 1 else 0) for s in (-1, 1)]
    if r == 0: m.add(tube(spline([(-0.34, 1.0, 0), (-0.1, 1.12, 0), (0.12, 1.1, 0), (0.36, 1.0, 0)], 4), [0.1, 0.06, 0.06, 0.1], 9), BN, BN2, wear=0.6); [m.add(sphere(0.1, 2).at(s * 0.4, 1.0 + 0.06 * k, 0), BN, BN2) for s in (-1, 1) for k in (-1, 1)]; [m.add(tube([(x, 1.05, 0), (x, 0.55 - 0.1 * (x == 0), 0)], [0.02, 0.05], 6), [0xa83a2a, 0x7a5030][int(x == 0)], 0x4a2018) for x in (-0.16, 0, 0.16)]; m.add(torus(0.1, 0.03, 12, 6).at(0, 1.24, 0), 0x7a5030); return
    if r == 1: [m.add(tube(spline([(x, 1.22, 0), (x * 1.15, 0.9, 0.04), (x * 1.0, 0.56 - 0.14 * (abs(x) < 0.1), 0.1)], 4), [0.1, 0.085, 0.006], 9), 0xf4ead0, BN2, wear=0.4, spec=0.3) for x in (-0.36, 0, 0.36)]; m.add(tube([(-0.5, 1.26, 0), (0.5, 1.26, 0)], 0.07, 9), p.t, p.t2, spec=0.6); [m.add(tube([(x, 1.14, 0), (x, 1.3, 0)], 0.12, 10), p.t, p.t2, spec=0.6) for x in (-0.36, 0, 0.36)]; gem(m, p, 0, 1.26, 0.09, 0.08); return
    R = 0.52; m.add(lathe([(0.02, 0.08), (R * 0.7, 0.07), (R * 0.76, 0.11), (R, 0.1), (R * 1.04, 0), (R, -0.1), (R * 0.76, -0.11), (0.02, -0.08)], 28).rot(PI / 2).at(0, 0.8, 0), p.t, p.t2, spec=0.75, wear=0.8); [m.add(sphere(0.045, 1).at(math.cos(a) * R * 0.88, 0.8 + math.sin(a) * R * 0.88, 0.1), 0xffffff if r == 3 else p.s, p.s2, spec=0.6) for a in np.arange(12) / 12 * 2 * PI]; m.add(torus(0.11, 0.035, 12, 6).at(0, 1.38, 0), p.t, p.t2, spec=0.7)
    g = crystal(0.62, 0.17, 6, 4, 0.4).at(0, 0.5, 0.06) if r == 2 else prism([(math.cos(a) * q, math.sin(a) * q) for a, q in zip(np.arange(16) / 16 * 2 * PI + PI / 2, [0.36, 0.17] * 8)], 0.12, 0.02, 1).at(0, 0.8, 0.09); m.glow(g, p.g, 0xffffff if r == 2 else 0xfff4c0, lit=0.7); r == 3 and m.add(sphere(0.1, 2).sc(1, 1, 0.7).at(0, 0.8, 0.16), 0x2f68b4, 0x183660, spec=0.9)
    [m.add(tube([(x, 0.34 + abs(x) * 0.3, 0), (x, 0.06 + abs(x) * 0.5, 0)], [0.016, 0.05], 6), p.t, p.t2, spec=0.6) for x in (-0.24, 0, 0.24)]
F_ = dict(kilic=kilic, hancer=hancer, cift=cift, topuz=topuz, balta=balta, balyoz=balyoz, mizrak=mizrak, tirpan=tirpan, kamci=kamci, asa=asa, yay=yay, arbalet=arbalet, sapan=sapan, bumerang=bumerang, migfer=migfer, zirh=zirh, eldiven=eldiven, bot=bot, pelerin=pelerin, tilsim=tilsim)
for k_, f_ in F_.items():
    for r_ in range(4): model(f'it:{k_}:{r_}', ground=False)(lambda m, f=f_, r=r_: f(m, P_(r)))


# ---------- materials ----------
@model('mt:0', ground=False)
def ore(m):   # iron: two bars and a lump
    for x, y, a in ((-0.35, 0.2, 0.1), (0.4, 0.2, -0.12), (0.02, 0.58, 0.04)): g = cube(0.62, 0.34, 1.0, 0.05).rot(0, a, 0); g.V[:, 0] *= 1 - 0.28 * (g.V[:, 1] > 0); m.add(g.at(x, y, 0), 0xc4ccd8, 0x6a7280, spec=0.85, wear=0.9)
@model('mt:1', ground=False)
def kut(m): [m.add(crystal(h, w, 6, i + 2, 0.4).rot(0, 0, a).at(x, 0, z), 0x8ae8ff, 0x2a7ac0, spec=0.95, wear=1.0) for i, (h, w, a, x, z) in enumerate(((1.35, 0.26, 0.04, 0, 0), (0.95, 0.2, 0.42, -0.25, 0.05), (0.85, 0.2, -0.45, 0.26, 0.08), (0.55, 0.15, 0.1, 0.1, 0.26)))]; m.glow(crystal(0.85, 0.1, 5, 9, 0.5).at(0, 0.15, 0.2), 0xd8fbff, lit=0.4)
@model('mt:2', ground=False)
def oz(m):   # a boss's essence: a caged, burning heart
    m.glow(sphere(0.34, 3).at(0, 0.7, 0), 0xff7a2a, 0xffe08a, lit=0.9)
    for a in np.arange(5) / 5 * 2 * PI + 0.3: m.add(tube(spline([(math.cos(a) * 0.12, 0.08, math.sin(a) * 0.12), (math.cos(a) * 0.52, 0.4, math.sin(a) * 0.52), (math.cos(a) * 0.46, 0.95, math.sin(a) * 0.46), (math.cos(a) * 0.08, 1.42, math.sin(a) * 0.08)], 5), [0.07, 0.085, 0.06, 0.008], 8), 0x3a2430, 0x180c14, spec=0.5, wear=0.8)
    m.add(lathe([(0.02, -0.02), (0.24, 0), (0.28, 0.1), (0.14, 0.2), (0.02, 0.22)], 14), 0xb07a3a, 0x6a4420, spec=0.6)
