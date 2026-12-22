"""HARABE ORMANI: rough timber, mossy stone, rope and felt"""
from lib import *
MODELS = {}; model = reg(MODELS)

@model('ob:palisade')
def _(m):
    for i in range(8):
        x = -1.08 + i * 0.308; h = 1.02 + 0.14 * math.sin(i * 2.3); r = 0.135 + 0.012 * math.cos(i * 3)
        a, b = np.array([x, -0.05, -0.16]), np.array([x + 0.03 * math.sin(i), h - 0.26, 0.12]); n = 6; P = np.vstack([line(a, b, n), [b + (b - a) / np.linalg.norm(b - a) * 0.15], [b + (b - a) / np.linalg.norm(b - a) * 0.3]])
        def paint(V, N, b=b): k = np.clip((V[:, 1] - b[1] + 0.02) / 0.05, 0, 1)[:, None]; return mix(mix(BK, BK2, fbm(V * [9, 2, 9], 1.2, i)[:, None]), 0xd8ac74, k)
        m.add(tube(P, [r, r, r, r, r, r * 1.02, r * 0.6, 0.012], 9, prof=lambda t, A: 1 + 0.06 * np.sin(A * 5 + t * 6)), 0, fn=paint, wear=0.5, gr=0.4)
    m.log((-1.2, 0.3, 0.12), (1.2, 0.36, 0.12), 0.085, BK, BK2, sd=3, seg=10); m.log((-1.05, 0.05, -0.55), (-1.0, 0.62, 0.0), 0.08, BK, BK2, sd=5, seg=8); m.log((1.05, 0.05, -0.55), (1.0, 0.62, 0.0), 0.08, BK, BK2, sd=6, seg=8)
    for i in range(8): x = -1.08 + i * 0.308; m.add(rope([(x - 0.13, 0.27, 0.2), (x, 0.33, 0.235), (x + 0.13, 0.42, 0.18)], 0.026, 7), 0xc8a878, 0x8a6a44)
    m.danger(-1.2, 1.2, 0.72, 0.2, 0.075)
    for x, s in ((-1.05, 1), (-0.3, 2), (0.62, 3), (1.1, 4)): m.grass(x, 0.34, 12, 0.34, 0.16, sd=s)
    m.add(rock(0.24, 0.16, 0.2, 4).at(0.95, 0.06, 0.4), ST, ST2, gr=0.3)

@model('ob:cart')
def _(m):   # a turned-over ox cart: its bed is the wall
    for i in range(4): m.plank((-1.12, 0.24 + i * 0.235, 0.12 - i * 0.05), (1.06, 0.2 + i * 0.235, 0.12 - i * 0.05), 0.225, 0.07, WD, WD2, i, (0, 0.2, 1))
    for x in (-0.9, 0.0, 0.88): m.plank((x, 0.08, 0.2), (x, 1.02, -0.0), 0.11, 0.07, WD2, BK2, int(x * 9) + 20, (0, 0, 1))
    for i in range(3): m.plank((-1.0, 0.2, -0.05 - i * 0.24), (1.0, 0.2, -0.05 - i * 0.24), 0.22, 0.06, WD2, BK2, i + 8, (0, 1, 0))
    def wheel(x, y, z, R, ry, rz, sd):
        parts = [torus(R, 0.055, 26, 8)]
        for k in range(8): a = k / 8 * 2 * PI; parts.append(tube(line((0.09 * math.cos(a), 0.09 * math.sin(a), 0), (R * math.cos(a), R * math.sin(a), 0), 3), [0.035, 0.028], 6))
        g = join(parts).rot(0, ry, rz).at(x, y, z); m.add(g, 0x7a5436, 0x4a3020, gr=0.35, f=(6, 6, 6), wear=0.7)
        h = lathe([(0.02, -0.12), (0.1, -0.1), (0.13, 0), (0.1, 0.1), (0.05, 0.13), (0.01, 0.14)], 12).rot(PI / 2).rot(0, ry, rz).at(x, y, z); m.add(h, 0x55505a, 0x2c2a34, spec=0.4)
        t = tube([(math.cos(a) * R * 1.0, math.sin(a) * R, 0) for a in np.linspace(0, 2 * PI, 27)], 0.062, 6, False).rot(0, ry, rz).at(x, y, z)
    wheel(-0.62, 0.52, 0.34, 0.47, 0.12, 0.2, 1); wheel(0.98, 0.34, 0.3, 0.33, -0.6, 0.5, 2)
    m.log((0.2, 0.12, 0.35), (1.15, 0.3, 0.55), 0.05, WD, WD2, sd=9, seg=8)
    m.add(remesh([sphere(0.3, 2).sc(1.3, 0.5, 0.9).at(0.45, 0.08, 0.32), sphere(0.22, 2).sc(1.2, 0.5, 1).at(0.1, 0.06, 0.42)], 0.05, 3, 260).rough(0.05, 8, 2), 0xd8b860, 0xa07c34, gr=0.5, f=(16, 5, 16))
    m.grass(0.4, 0.36, 26, 0.24, 0.32, 0x9a7a30, 0xe8cc78, 3, 0.14); m.danger(-1.16, 1.12, 1.06, 0.02, 0.085, sd=4)

@model('ob:boulder')
def _(m):
    g = rock(1.16, 0.98, 0.78, 21, 13, 3, 0.045).at(0, 0.12, -0.05).floor(-0.05); m.add(g, ST, ST2, gr=0.28, f=(2, 2, 2), wear=0.8, dirt=0.3)
    m.moss(g, MS, MS2, 0.05, 0.66, 0.5, 5, 420)
    g2 = rock(0.42, 0.36, 0.36, 8, 8, 2).at(-0.92, 0.12, 0.42); g3 = rock(0.3, 0.26, 0.28, 9, 8, 2).at(0.98, 0.1, 0.46); m.add(g2, ST2, 0x44443e, gr=0.3, wear=0.8).add(g3, ST, ST2, gr=0.3, wear=0.8); m.moss(g2, MS, MS2, 0.03, 0.7, tris=80)
    t = join([torus(0.2, 0.028, 18, 5), tube(line((0, -0.34, 0), (0, 0.34, 0), 4), 0.028, 5), tube(line((-0.15, 0.24, 0), (0.15, 0.24, 0), 3), 0.028, 5)])
    m.add(t.rot(-0.16, 0, 0.1).at(0.02, 0.5, 0.735), 0xe8dcbc, 0xb8a47c, wear=0)
    P = [(x, 0.86 + 0.12 * math.cos(x * 1.2) - 0.0, 0.45 * math.cos(x * 1.25)) for x in np.linspace(-1.05, 1.05, 14)]
    m.add(rope(P, 0.05, 9, 30), CRIMSON, CRIMSON_D, gr=0.3); m.glow(tube(np.array(P) + [0, 0.02, 0.055], 0.015, 5), EMBER, lit=0.5)
    for x, z, s in ((-0.5, 0.72, 1), (0.42, 0.74, 2), (1.12, 0.3, 3)): m.grass(x, z, 14, 0.36, 0.17, sd=s)
    shroom(m, 0.66, 0.0, 0.66, 0.8, sd=3)

@model('ob:mosslog')
def _(m):
    m.log((-1.2, 0.5, 0), (1.2, 0.52, 0.02), [0.52, 0.48, 0.5], BK, BK2, 0xe0b880, 2, 22, 0.1)
    g = tube(line((-1.18, 0.5, 0), (1.18, 0.52, 0), 12), 0.545, 20); m.moss(g, MS, MS2, 0.05, 0.62, 0.35, 4, 420)
    for x, a, l in ((-0.7, 0.5, 0.42), (0.35, -0.2, 0.34), (0.8, 0.9, 0.3)): m.log((x, 0.55, 0.32), (x + 0.12, 0.55 + math.sin(a) * l * 0.6, 0.34 + l), 0.085, BK, BK2, sd=int(x * 9) + 30, seg=9)
    for i, (x, y, s) in enumerate(((-0.42, 0.72, 0.8), (-0.24, 0.62, 0.6), (0.1, 0.84, 0.7), (0.6, 0.7, 0.9))): shroom(m, x, y, 0.38, s, 0xc86a34 if i & 1 else 0xa8402a, sd=i)
    m.danger(-1.2, 1.2, 1.02, 0.12, 0.07, sd=3)
    for x, s in ((-1.0, 1), (0.0, 2), (0.95, 3)): m.grass(x, 0.56, 16, 0.34, 0.2, sd=s)

@model('ob:column')
def _(m):
    prof = [(0.4, -0.72), (0.47, -0.7), (0.47, 0.7), (0.4, 0.72)]
    def fl(A, y): return 1 - 0.075 * np.abs(np.sin(A * 7)) ** 0.7
    a = lathe([(0.02, -0.6), (0.4, -0.6), (0.46, -0.56)] + [(0.46, v) for v in np.linspace(-0.4, 0.4, 5)] + [(0.46, 0.56), (0.4, 0.6), (0.02, 0.6)], 42, fl).rough(0.03, 5, 2)
    m.add(a.copy().rot(0, 0, PI / 2).rot(0.4).at(-0.58, 0.46, 0), 0xb0a890, 0x767060, gr=0.24, f=(3, 3, 3), wear=0.8)
    m.add(a.copy().sc(0.98, 0.86, 0.98).rot(1.1, 0, PI / 2 + 0.05).at(0.62, 0.45, 0.06), 0xa8a088, 0x6e685a, gr=0.24, wear=0.8)
    c = block(0.5, 0.26, 1.02, 3, 0.05).rot(0, 0.2, 0.1).at(1.0, 0.52, 0.0); m.add(c, 0xbab29a, 0x7c7666, wear=0.9); m.moss(tube(line((-1.15, 0.46, 0), (1.0, 0.46, 0), 10), 0.475, 18), MS, MS2, 0.035, 0.45, 0.5, 9, 260)
    for i, (x, z) in enumerate(((-0.1, 0.52), (0.36, 0.58), (-0.9, 0.55))): m.add(rock(0.17, 0.13, 0.15, 40 + i, 7, 2).at(x, 0.07, z), 0xa8a088, 0x6e685a, wear=0.9)
    m.danger(-1.18, 1.18, 0.96, 0.1, 0.075, sd=5); m.grass(-0.45, 0.55, 14, 0.3, 0.2, sd=5); m.grass(0.85, 0.6, 12, 0.3, 0.2, sd=6)

@model('ob:tuggate')
def _(m):   # the horse-tail gate: a felt-wrapped drum of a beam hangs over the lane
    posts(m, 2.62, 1.13, 0.12, 1)
    for s in (-1, 1): m.add(block(0.42, 0.3, 0.46, 3 + s).at(s * 1.05, 0.14, 0), ST, ST2, wear=0.8)
    m.log((-1.24, 2.3, 0), (1.24, 2.3, 0), 0.15, WD, WD2, sd=4, seg=12)
    g = cube(1.98, 0.8, 0.34, 0.12, 3, 0.2); g.V[:, 2] += 0.025 * np.sin(g.V[:, 0] * 13) ; m.add(g.at(0, 1.78, 0), 0xd8c49a, 0xa8906a, gr=0.18, f=(6, 2, 6), wear=0.3)
    for i in range(5): x = -0.8 + i * 0.4; m.add(prism([(0, 0.24), (-0.14, 0), (0, -0.24), (0.14, 0)], 0.03, 0.008, 1).at(x, 1.82, 0.19), 0x2e5a66 if i & 1 else 0xa8382a, wear=0.4); m.add(prism([(0, 0.11), (-0.065, 0), (0, -0.11), (0.065, 0)], 0.02, 0).at(x, 1.82, 0.215), 0xf0cc70)
    for x in (-0.98, -0.33, 0.33, 0.98): m.add(rope([(x, 2.4, 0.12), (x, 2.2, 0.2), (x, 1.45, 0.19)], 0.028, 7), 0x6a4a30, 0x3a281a)
    m.danger(-1.02, 1.02, 1.38, 0.08, 0.085, sd=2)
    for s in (-1, 1):
        m.add(sphere(0.1, 2).at(s * 1.13, 2.7, 0), 0xf0c050, 0xb07c28, spec=0.55); P = [(s * 1.13, 2.62, 0.05), (s * 1.2, 2.45, 0.16), (s * 1.21, 2.05, 0.2), (s * 1.18, 1.6, 0.18)]
        m.add(tube(spline(P, 4), [0.05, 0.1, 0.13, 0.1, 0.015], 10, prof=lambda t, A: 1 + 0.16 * np.sin(A * 7 + t * 3)), 0xc8b48c, 0x7a5a3c, gr=0.4, f=(12, 2, 12))

@model('ob:huntnet')
def _(m):   # a bulging hunters' net, heavy with rocks and bones
    for s in (-1, 1): m.log((s * 1.18, -0.05, -0.1), (s * 1.06, 2.55, 0), [0.13, 0.09], BK, BK2, sd=6 + s, seg=10); m.add(rock(0.24, 0.2, 0.24, 60 + s, 7, 2).at(s * 1.08, 0.1, 0.1), ST, ST2, wear=0.8)
    m.log((-1.2, 2.45, 0), (1.2, 2.42, 0), 0.09, BK, BK2, sd=9, seg=10)
    f = lambda u, v: np.array([(u - 0.5) * 2.05, 2.4 - v * (0.92 + 0.08 * math.sin(u * PI)), (0.06 + 0.34 * math.sin(u * PI) ** 0.7 * math.sin(min(1, v * 1.08) * PI) ** 0.8)])
    for i in range(9): m.add(rope([f(np.clip((i + k * 3 / 7 - 1.5) / 8, 0, 1), k / 7) for k in range(8)], 0.03, 6, 22), 0xb89868, 0x7a5e3a); m.add(rope([f(np.clip((i - k * 3 / 7 + 1.5) / 8, 0, 1), k / 7) for k in range(8)], 0.03, 6, 22), 0xa88858, 0x6a5032)
    r = rs(5)
    for i in range(9): m.add(rock(0.2, 0.17, 0.16, 70 + i, 7, 2).at(-0.8 + (i % 5) * 0.4 + r.uniform(-0.05, 0.05), 1.68 + (i // 5) * 0.32, 0.08), ST if i & 1 else ST2, 0x4a4840, wear=0.8)
    m.add(tube(spline([(-0.7, 2.0, 0.24), (-0.3, 2.08, 0.32), (0.0, 1.98, 0.3)], 3), [0.07, 0.04, 0.04, 0.07], 8), 0xe8dcc0, 0xb8a47c); m.danger(-1.05, 1.05, 1.42, 0.12, 0.08, 0.03, 6)

@model('ob:ruinarch')
def _(m):
    for s in (-1, 1):
        y = 0
        for k, h in enumerate((0.5, 0.46, 0.44)): m.add(block(0.5 - 0.02 * k, h, 0.6, 7 * k + s, 0.05).rot(0, 0.07 * (k - 1) * s, 0).at(s * 1.0, y + h / 2, 0), 0xa89f88, 0x6c6658, wear=0.9); y += h
    for i, (x, w, h) in enumerate(((-0.82, 0.8, 0.62), (0, 0.8, 0.74), (0.84, 0.76, 0.58))): g = block(w, h, 0.62, 30 + i, 0.05).rot(0, 0, 0.04 * (i - 1)).at(x, 1.4 + h / 2, 0); m.add(g, 0xb4aa92, 0x767060, wear=0.9); m.moss(g, MS, MS2, 0.05, 0.6, 0.6, i, 140)
    m.add(join([torus(0.17, 0.03, 16, 5), tube(line((0, -0.28, 0), (0, 0.28, 0), 3), 0.03, 5)]).at(0, 1.8, 0.33), 0x4a463c, 0x2e2c26, wear=0)
    for i, x in enumerate((-0.6, -0.2, 0.45)): m.add(tube(spline([(x, 2.05, 0.3), (x + 0.05, 1.8, 0.38), (x - 0.02, 1.62, 0.36)], 3), [0.03, 0.02], 6), MS2, MS)
    m.danger(-0.98, 0.98, 1.4, 0.27, 0.075, sd=8); m.grass(-1.05, 0.42, 12, 0.3, 0.16, sd=5); m.grass(1.05, 0.4, 12, 0.3, 0.16, sd=6)

@model('ob:crate')
def _(m):   # breakable: gold rope, gold tamga
    for i in range(4):
        y = 0.12 + i * 0.205
        for s in (-1, 1): m.plank((-0.42, y, s * 0.42), (0.42, y, s * 0.42), 0.2, 0.05, WD, WD2, i * 3 + s, (0, 0, s)); m.plank((s * 0.42, y, -0.42), (s * 0.42, y, 0.42), 0.2, 0.05, WD, WD2, i * 3 + s + 40, (s, 0, 0))
    for i in range(4): m.plank((-0.42, 0.85, -0.32 + i * 0.213), (0.42, 0.85, -0.32 + i * 0.213), 0.205, 0.05, WD, WD2, i + 90, (0, 1, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): m.add(cube(0.12, 0.9, 0.12, 0.02).at(sx * 0.43, 0.45, sz * 0.43), 0x5a5560, 0x34323c, spec=0.35, wear=0.8)
    for z in (-1, 1): m.add(cube(0.94, 0.1, 0.1, 0.02).at(0, 0.06, z * 0.44), 0x5a5560, 0x34323c, spec=0.35, wear=0.8).add(cube(0.94, 0.1, 0.1, 0.02).at(0, 0.84, z * 0.44), 0x5a5560, 0x34323c, spec=0.35, wear=0.8)
    m.add(join([torus(0.15, 0.024, 16, 6), tube(line((0, -0.22, 0), (0, 0.22, 0), 3), 0.024, 6), tube(line((-0.1, 0.15, 0), (0.1, 0.15, 0), 3), 0.024, 6)]).at(0, 0.46, 0.475), 0xffd060, 0xd89a30, spec=0.6)
    m.add(rope([(-0.5, 0.5, 0.0), (-0.48, 0.92, 0), (0, 0.93, 0.03), (0.48, 0.92, 0), (0.5, 0.5, 0)], 0.035, 8, 20), 0xe8c070, 0xa87c3a)

@model('ob:fo_urn')
def _(m):   # breakable: a storage jar bound with gold cord
    m.add(lathe([(0.02, 0), (0.24, 0), (0.33, 0.12), (0.41, 0.34), (0.4, 0.52), (0.29, 0.7), (0.2, 0.77), (0.22, 0.84), (0.26, 0.88), (0.2, 0.89), (0.16, 0.8), (0.02, 0.78)], 22).rough(0.012, 4), 0xc87a48, 0x8a4a2c, gr=0.2, f=(4, 9, 4), wear=0.6, spec=0.12)
    m.add(join([tube([(math.sin(a) * 0.405, y + 0.03 * math.sin(a * 9), math.cos(a) * 0.405) for a in np.linspace(0, 2 * PI, 40)], 0.018, 5, False) for y in (0.32, 0.5)]), 0xf0e0b8, 0xc8a878)
    m.add(rope([(math.sin(a) * 0.25, 0.73, math.cos(a) * 0.25) for a in np.linspace(0, 2 * PI, 22)], 0.036, 7, 30), 0xffd060, 0xc88a30); m.add(sphere(0.2, 2).sc(1, 0.42, 1).at(0, 0.88, 0), 0xd8c49a, 0x9a8258)
    for s in (-1, 1): m.add(tube(spline([(s * 0.2, 0.78, 0), (s * 0.36, 0.8, 0), (s * 0.38, 0.6, 0)], 4), 0.035, 7), 0xc87a48, 0x8a4a2c)
    m.grass(0.3, 0.25, 9, 0.24, 0.12, sd=2)
