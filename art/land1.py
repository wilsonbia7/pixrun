"""ZEHİRLİ BATAKLIK: drowned timber, eel wicker, beast bones, amber spores"""
from lib import *
MODELS = {}; model = reg(MODELS)
RT, RT2, MD, MD2, SL, SL2, AM = 0x6e5a40, 0x3a2e24, 0x4a3e2a, 0x2c261c, 0x8a9a3a, 0x54662a, 0xe8c04a

def mud(m, w=1.2, d=0.6, sd=0, h=0.12): m.add(remesh([sphere(0.5, 3).sc(w * 2, h * 2, d * 2)], 0.07, 2, 260).rough(0.05, 3, sd).floor(-0.02), MD, MD2, spec=0.25, gr=0.2)

@model('ob:sw_root')
def _(m):
    mud(m, 1.18, 0.6, 1)
    A = [[(-1.2, -0.05, 0.1), (-0.9, 0.55, 0.05), (-0.3, 0.9, 0.0), (0.4, 0.8, 0.1), (0.85, 0.35, 0.2), (1.2, -0.05, 0.3)], [(-1.1, -0.05, 0.42), (-0.6, 0.35, 0.3), (0.0, 0.6, 0.2), (0.6, 0.95, 0), (1.1, 0.7, -0.1), (1.22, -0.05, -0.2)], [(-0.7, -0.05, -0.2), (-0.75, 0.6, -0.1), (-0.2, 0.45, 0.25), (0.3, 0.3, 0.42), (0.75, -0.05, 0.5)], [(-1.2, 0.4, -0.1), (-0.4, 0.62, -0.2), (0.4, 0.55, -0.15), (1.2, 0.35, 0)]]
    for i, p in enumerate(A): m.add(tube(spline(p, 5), [0.17, 0.2, 0.19, 0.16, 0.13] if i < 2 else [0.12, 0.14, 0.12, 0.1], 11, prof=lambda t, a, i=i: 1 + 0.13 * np.sin(a * 3 + t * 9 + i) + 0.07 * np.sin(a * 7 + t * 21)), RT, RT2, gr=0.35, f=(5, 5, 5), wear=0.8)
    m.moss(tube(spline(A[0], 5), 0.2, 11), SL, SL2, 0.04, 0.55, 0.4, 3, 220); m.moss(tube(spline(A[1], 5), 0.19, 11), SL, SL2, 0.04, 0.5, 0.4, 5, 200)
    for i, (x, y, z) in enumerate(((-0.55, 0.2, 0.42), (0.2, 0.14, 0.5), (0.95, 0.16, 0.42))): m.add(sphere(0.1, 2).sc(1, 1.2, 1).at(x, y, z), 0xb88a3a, 0x7a5424, spec=0.3); m.glow(sphere(0.045, 1).at(x, y + 0.05, z + 0.08), AM)
    m.danger(-1.18, 1.18, 1.02, 0.12, 0.075, sd=2)

@model('ob:sw_stakes')
def _(m):   # an eel weir: woven wattle between rotten stakes
    mud(m, 1.2, 0.5, 2)
    for i in range(6): x = -1.1 + i * 0.44; m.log((x, -0.05, 0), (x + 0.03 * math.sin(i * 2), 1.12 + 0.1 * math.sin(i * 1.7), 0.02), [0.085, 0.06], RT, RT2, 0xb09060, i, 9)
    for k in range(8):
        y = 0.16 + k * 0.105; P = [(x, y + 0.015 * math.sin(x * 9 + k), 0.095 * math.sin((x + 1.1) / 0.44 * PI + (k & 1) * PI)) for x in np.linspace(-1.2, 1.2, 34)]
        m.add(tube(P, 0.05, 7, prof=lambda t, a, k=k: 1 + 0.12 * np.sin(t * 40 + k)), mix(0x9a7c4c, 0x5a4830, 0.12 * (k % 4)), 0x54442c, gr=0.35, f=(2, 9, 9), wear=0.7)
    m.moss(cube(2.3, 0.1, 0.2).at(0, 0.92, 0), SL, SL2, 0.05, 0.5, 0.3, 4, 120); m.danger(-1.2, 1.2, 1.0, 0.1, 0.075, sd=3)
    for x, s in ((-0.8, 1), (0.3, 2), (1.05, 3)): m.grass(x, 0.3, 12, 0.5, 0.14, 0x4a5a2a, 0x98a048, s)

@model('ob:sw_bones')
def _(m):   # the drowned beast: a half-sunk horned skull in front of its ribs
    mud(m, 1.2, 0.8, 3); g = skull(1.0, tris=900).sc(1.15, 1.0, 1.25).rot(-0.12, 0.2, 0.06).at(-0.42, -0.02, 0.25); m.add(g, 0xe0d4b0, 0x8a7a50, gr=0.25, wear=0.6)
    for s in (-1, 1): m.glow(sphere(0.055, 2).at(-0.42 + s * 0.19 + 0.05, 0.46, 0.6), AM); rib(m, [(-0.42 + s * 0.36, 0.72, 0.1), (-0.42 + s * 0.62, 0.95, 0.05), (-0.42 + s * 0.72, 1.12, 0.2), (-0.42 + s * 0.66, 1.2, 0.36)], 0.075, 0x8a7a5c, 0x4a3e2c)
    for i in range(3): x = 0.35 + i * 0.33; rib(m, [(x, -0.05, 0.4), (x + 0.12, 0.5, 0.36), (x + 0.06, 0.95, 0.06), (x - 0.05, 0.7, -0.3), (x - 0.1, -0.05, -0.36)], 0.075, 0xe0d4b0, 0x8a7a50)
    m.add(tube(line((0.1, 0.92, 0.0), (1.2, 0.86, 0.0), 10), 0.085, 9, prof=lambda t, a: 1 + 0.35 * abs(math.sin(t * 16))), 0xd8caa4, 0x8a7a50); m.danger(0.02, 1.2, 1.02, 0.08, 0.07, sd=4); m.danger(-1.05, 0.1, 0.94, 0.28, 0.06, 0.02, 5)

def trunk(m, s, sd, h=2.7): m.add(tube(spline([(s * 1.24, -0.05, 0), (s * 1.14, 0.7, 0.05), (s * 1.18, 1.6, 0), (s * 1.02, h, 0)], 4), [0.24, 0.16, 0.14, 0.12], 11, prof=lambda t, a: 1 + 0.15 * np.sin(a * 4 + t * 6 + sd)), RT, RT2, gr=0.35, f=(8, 2, 8), wear=0.8)

@model('ob:sw_vines')
def _(m):
    for s in (-1, 1): trunk(m, s, s); m.moss(tube(line((s * 1.2, 0, 0), (s * 1.1, 2, 0), 6), 0.19, 10), SL, SL2, 0.04, 0.5, -0.2, 3 + s, 130)
    for i in range(4): m.add(tube(spline([(-1.2, 2.5 - i * 0.12, 0.05 * i - 0.08), (-0.4, 2.3 - i * 0.16, 0.12), (0.4, 2.36 - i * 0.14, 0.1), (1.2, 2.55 - i * 0.1, 0)], 4), 0.1 - 0.01 * i, 9, prof=lambda t, a: 1 + 0.15 * np.sin(a * 3 + t * 20)), RT, RT2, gr=0.35, wear=0.8)
    q = rs(4)
    for i in range(17):
        x = -1.0 + i * 0.125; l = 0.62 + 0.2 * q.uniform(); z = 0.1 * math.sin(i * 2.1) + 0.06; m.add(tube(spline([(x, 2.2, z), (x + 0.03, 1.95, z + 0.05), (x - 0.02, 2.1 - l, z)], 3), [0.06, 0.055, 0.03], 7), SL2 if i % 3 else 0x7a8a3a, 0x3a4a24, gr=0.3, f=(9, 3, 9))
        for k in range(3): y = 2.05 - k * 0.2; m.add(sphere(0.09, 1).sc(1.1, 0.55, 0.7).rot(0.3, i, 0.5 * (-1) ** k).at(x + 0.05 * (-1) ** k, y, z + 0.07), 0x8a9a42, 0x4a5c28, wear=0.3)
    for x in (-0.6, 0.05, 0.7): m.add(sphere(0.15, 2).sc(0.85, 1.15, 0.85).at(x, 1.72, 0.2), 0xb88a3a, 0x7a5424, spec=0.35); m.glow(sphere(0.06, 1).at(x, 1.68, 0.33), AM)
    m.danger(-1.02, 1.02, 1.4, 0.12, 0.08, sd=5)

@model('ob:sw_net')
def _(m):   # the fishers' rack: a beam sagging under nets, pike and a lantern
    for s in (-1, 1): m.log((s * 1.24, -0.05, 0.3), (s * 1.08, 2.4, -0.05), 0.085, RT, RT2, sd=s + 4, seg=9); m.log((s * 1.24, -0.05, -0.35), (s * 1.08, 2.4, 0.05), 0.08, RT, RT2, sd=s + 8, seg=9)
    m.log((-1.24, 2.3, 0), (1.24, 2.32, 0), 0.11, RT, RT2, sd=12, seg=11); g = cube(1.96, 0.66, 0.3, 0.12, 3, 0.14).rough(0.05, 5, 3); g.V[:, 1] -= 0.06 * np.cos(g.V[:, 0] * 1.5); m.add(g.at(0, 1.86, 0), 0x6a7458, 0x3e4838, gr=0.4, f=(12, 12, 12), wear=0.8)
    for i in range(9): m.add(rope([(-0.95 + i * 0.235, 2.25, 0.1), (-0.95 + i * 0.235 + 0.1, 1.9, 0.2), (-0.95 + i * 0.235 - 0.02, 1.5, 0.16)], 0.022, 6), 0xc8b088, 0x8a7450); m.add(rope([(-0.95 + i * 0.235, 2.25, 0.1), (-0.95 + i * 0.235 - 0.1, 1.9, 0.2), (-0.95 + i * 0.235 + 0.02, 1.5, 0.16)], 0.022, 6), 0xc8b088, 0x8a7450)
    for i, x in enumerate((-0.68, -0.2, 0.35, 0.8)):
        m.add(join([sphere(0.13, 2).sc(0.6, 2.2, 0.45), prism([(0, 0), (-0.1, 0.16), (0.1, 0.16)], 0.02, 0).at(0, 0.24, 0)]).rot(0, 0, 0.12 * (-1) ** i).at(x, 1.72, 0.25), 0x9aa8a0, 0x4e5e5c, spec=0.5, fn=lambda V, N: mix(0x4e5e54, 0xd8dcc8, np.clip((V[:, 2] - 0.2) * 8, 0, 1)[:, None]))
    m.danger(-1.02, 1.02, 1.42, 0.1, 0.08, sd=6)

@model('ob:sw_toadstool')
def _(m):   # breakable: a swollen puffball
    m.add(remesh([sphere(0.42, 3).sc(1, 0.95, 1).at(0, 0.45, 0), sphere(0.28, 2).at(0.26, 0.3, 0.16), sphere(0.22, 2).sc(1, 0.7, 1).at(-0.3, 0.2, 0.1)], 0.05, 4, 700), 0xe0c890, 0x9a7a48, gr=0.2, f=(5, 5, 5), wear=0.2, spec=0.12)
    q = rs(2)
    for i in range(20): a, b = q.uniform(0, 2 * PI), q.uniform(0.2, 1.25); p = np.array([math.sin(a) * math.sin(b), math.cos(b), math.cos(a) * math.sin(b)]) * 0.415; m.add(sphere(q.uniform(0.03, 0.06), 1).at(p[0], p[1] * 0.95 + 0.45, p[2]), 0xa8683a, 0x7a4426)
    m.glow(sphere(0.07, 1).sc(1, 0.4, 1).at(0, 0.86, 0), AM); gold_seal(m, 0, 0.5, 0.42, 0.8); m.grass(0, 0.2, 14, 0.24, 0.36, 0x4a5a2a, 0x98a048, 4)

@model('ob:sw_lily')
def _(m):   # breakable: an eel basket
    for k in range(9):
        y = 0.05 + k * 0.095; r = 0.3 + 0.12 * math.sin(k / 8 * PI) - (0.05 if k == 8 else 0); m.add(tube([(math.sin(a) * r * (1 + 0.05 * math.sin(a * 7 + (k & 1) * PI)), y, math.cos(a) * r * (1 + 0.05 * math.sin(a * 7 + (k & 1) * PI))) for a in np.linspace(0, 2 * PI, 43)], 0.052, 6, False), mix(0xb8935c, 0x7a5c38, 0.1 * (k % 4)), 0x6a4e30, gr=0.35, wear=0.7)
    m.add(lathe([(0.01, 0.02), (0.29, 0.02), (0.4, 0.4), (0.27, 0.82), (0.01, 0.84)], 14), 0x4a3824); m.add(rope([(-0.33, 0.6, 0.1), (-0.25, 1.05, 0.05), (0.25, 1.05, 0.05), (0.33, 0.6, 0.1)], 0.035, 7), GD, GD2); m.add(lathe([(0.01, 0.94), (0.2, 0.9), (0.31, 0.84), (0.3, 0.8), (0.01, 0.8)], 16).rough(0.01, 9), 0xa8844e, 0x6a4e30, wear=0.7); gold_seal(m, 0, 0.45, 0.44, 0.8)
