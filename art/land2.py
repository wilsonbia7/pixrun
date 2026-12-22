"""SAAT KULESİ: pale marble, verdigris bronze, fallen clockwork"""
from lib import *
MODELS = {}; model = reg(MODELS)
MB_, MB2, VG = 0xc8c0c4, 0x7e7888, 0x5a8a7a

def brass(m, g, wear=0.8, c=BR, c2=BR2): m.add(g, c, c2, gr=0.22, f=(3, 3, 3), wear=wear, spec=0.45)

@model('ob:ck_gear')
def _(m):   # a tower gear sunk to its axle in the road
    brass(m, gear(1.12, 18, 0.26, 0.26, 5, 0.13).rot(0, 0, 0.1).at(0, -0.08, 0).fn(lambda V: V * [1, 1, 1])); m.P[-1]['g'].floor(-0.08)
    brass(m, gear(0.46, 12, 0.2, 0.12, 4, 0.08).rot(0.15, 0.2, 0.3).at(-0.85, 0.34, 0.3), c=0xb87a4a, c2=0x6a3e24); m.P[-1]['g'].floor(-0.05)
    for i, (x, z, s) in enumerate(((0.8, 0.34, 0.3), (0.42, 0.42, 0.2), (-0.3, 0.4, 0.22), (1.08, 0.05, 0.24))): m.add(rock(s, s * 0.75, s * 0.8, 50 + i, 9, 2).at(x, s * 0.3, z), MB_, MB2, wear=0.9)
    m.danger(-0.98, 0.98, 0.98, 0.18, 0.07, -0.0, 3)

@model('ob:ck_rubble')
def _(m):   # a fallen pediment with its numeral
    g = prism([(-1.2, 0), (1.18, 0), (1.12, 0.4), (0.2, 0.98), (-0.05, 1.0), (-1.16, 0.52)], 0.62, 0.05); g = cut(g, prism([(-0.8, 0.12), (0.8, 0.12), (0.12, 0.8), (-0.08, 0.8)], 0.3, 0).at(0, 0.02, 0.36)); m.add(g.rough(0.012, 4), MB_, MB2, gr=0.18, wear=0.9)
    for x in (-0.28, -0.1, 0.08): m.add(cube(0.08, 0.42, 0.09, 0.015).at(x, 0.36, 0.27), GD, GD2, spec=0.5)
    for s in (-1, 1): m.add(cube(0.08, 0.46, 0.09, 0.015).rot(0, 0, s * 0.36).at(0.3, 0.36, 0.27), GD, GD2, spec=0.5)
    fl = lambda A, y: 1 - 0.08 * np.abs(np.sin(A * 6)) ** 0.7
    m.add(lathe([(0.02, -0.24), (0.3, -0.24), (0.33, -0.2), (0.33, 0.2), (0.3, 0.24), (0.02, 0.24)], 36, fl).rot(PI / 2, 0, 0).rot(0, 0.7, 0).at(0.88, 0.33, 0.36), MB_, MB2, wear=0.9); m.add(rock(0.26, 0.2, 0.22, 9, 9, 2).at(-0.95, 0.12, 0.44), MB_, MB2, wear=0.9)
    P = [(-1.16, 0.6, 0.24), (-0.6, 0.84, 0.26), (-0.05, 1.04, 0.24), (0.2, 1.02, 0.24), (0.7, 0.74, 0.26), (1.14, 0.48, 0.24)]; m.add(tube(spline(P, 5), 0.07, 9, prof=lambda t, a: 1 + 0.1 * np.sin(a * 2 + t * 55)), CRIMSON, CRIMSON_D, gr=0.3); m.glow(tube(spline(P, 5) + [0, 0, 0.075], 0.017, 5), EMBER, lit=0.5)

@model('ob:ck_bell')
def _(m):   # the great bell lying on its side
    pr = [(0.02, 0.62), (0.2, 0.6), (0.3, 0.5), (0.34, 0.3), (0.38, 0.0), (0.45, -0.3), (0.56, -0.52), (0.58, -0.6), (0.52, -0.6), (0.42, -0.42), (0.33, -0.1), (0.28, 0.2), (0.02, 0.34)]
    g = lathe(pr, 30).sc(1.02, 1.75, 1.02).rot(0, 0, PI / 2 + 0.06).at(-0.05, 0.52, 0); m.add(g, 0xb8803c, 0x5a7a62, gr=0.22, f=(2, 2, 2), wear=0.8, spec=0.45)
    for y in (-0.44, 0.02, 0.36): r = 0.59 if y < -0.3 else 0.4 if y < 0.1 else 0.35; m.add(tube([(math.cos(a) * r, y, math.sin(a) * r) for a in np.linspace(0, 2 * PI, 32)], 0.025, 6, False).sc(1.02, 1.75, 1.02).rot(0, 0, PI / 2 + 0.06).at(-0.05, 0.52, 0), 0xd8a050, BR2, spec=0.5)
    m.add(join([torus(0.15, 0.05, 14, 7)]).rot(0, PI / 2, 0).at(-1.14, 0.56, 0), IR, IR2, spec=0.4); m.add(sphere(0.15, 2).at(0.92, 0.3, 0.05), IR, IR2, spec=0.4)
    m.add(tamga(1.3, 0.025).rot(-0.1, 0, 0.06).at(-0.1, 0.52, 0.44), 0xe8b860, BR2, spec=0.5)
    for i, (x, z) in enumerate(((-0.6, 0.5), (0.3, 0.62), (0.85, 0.5))): m.add(rock(0.17, 0.12, 0.15, 70 + i, 8, 2).at(x, 0.07, z), MB_, MB2, wear=0.9)
    m.danger(-1.05, 1.0, 1.0, 0.2, 0.07, -0.02, 4)

def pillar(m, s, h=1.45, c=MB_, c2=MB2):
    m.add(block(0.52, 0.24, 0.56, 5 + s, 0.04).at(s * 1.0, 0.12, 0), c, c2, wear=0.9); fl = lambda A, y: 1 - 0.08 * np.abs(np.sin(A * 6)) ** 0.7
    m.add(lathe([(0.02, 0.22), (0.2, 0.22), (0.19, 0.4), (0.18, h - 0.2), (0.2, h - 0.06), (0.02, h - 0.06)], 36, fl).at(s * 1.02, 0, 0), c, c2, wear=0.9); m.add(block(0.46, 0.16, 0.5, 8 + s, 0.03).at(s * 1.02, h, 0), c, c2, wear=0.9)

@model('ob:ck_beam')
def _(m):
    for s in (-1, 1): pillar(m, s)
    for i, (x, w) in enumerate(((-0.62, 1.2), (0.62, 1.2))): m.add(block(w, 0.52, 0.56, 20 + i, 0.05).rot(0, 0, 0.03 * (-1) ** i).at(x, 1.76, 0), MB_, MB2, wear=0.9)
    m.add(block(2.5, 0.16, 0.72, 24, 0.04).at(0, 2.1, 0), MB_, MB2, wear=0.9); brass(m, gear(0.4, 14, 0.12, 0.1, 5, 0.07).at(0, 1.84, 0.34)); brass(m, gear(0.24, 10, 0.1, 0.07, 4, 0.05).rot(0, 0, 0.2).at(0.52, 1.74, 0.34), c=0xb87a4a, c2=0x6a3e24); brass(m, gear(0.24, 10, 0.1, 0.07, 4, 0.05).rot(0, 0, 0.1).at(-0.52, 1.76, 0.34), c=0xb87a4a, c2=0x6a3e24)
    m.danger(-0.98, 0.98, 1.42, 0.24, 0.08, sd=5)

@model('ob:ck_hands')
def _(m):   # the clock face fell and wedged across the lane, hands and all
    for s in (-1, 1): pillar(m, s, 1.3)
    d = lathe([(0.01, 0.06), (0.98, 0.06), (1.1, 0.1), (1.16, 0.06), (1.16, -0.1), (0.01, -0.1)], 40).rot(PI / 2).at(0, 2.42, 0); d = cut(d, cube(3, 2, 1, 0).at(0, 0.36, 0)); m.add(d, 0xe8dcc4, 0xb0a08a, gr=0.12, wear=0.5, fn=lambda V, N: np.where((np.hypot(V[:, 0], V[:, 1] - 2.42) > 0.99)[:, None], rgb(BR), rgb(0xe8dcc4)))
    for k in range(5, 14): a = -k / 12 * 2 * PI + PI / 2; m.add(cube(0.06, 0.2, 0.05, 0.012).rot(0, 0, a - PI / 2).at(math.cos(a) * 0.84, 2.42 + math.sin(a) * 0.84, 0.08) if 2.42 + math.sin(a) * 0.84 > 1.45 else None, 0x3a3040, spec=0.3)
    m.add(prism([(-0.05, -0.1), (0.05, -0.1), (0.07, 0.5), (0, 0.8), (-0.07, 0.5)], 0.05, 0.012).rot(0, 0, 2.1).at(0, 2.3, 0.14), 0x3a3448, spec=0.5); m.add(prism([(-0.06, -0.1), (0.06, -0.1), (0.09, 0.3), (0, 0.55), (-0.09, 0.3)], 0.05, 0.012).rot(0, 0, -2.0).at(0, 2.3, 0.18), 0x3a3448, spec=0.5); m.add(sphere(0.09, 2).at(0, 2.3, 0.2), GD, GD2, spec=0.6)
    m.danger(-1.06, 1.06, 1.42, 0.06, 0.085, sd=7)

@model('ob:ck_cog')
def _(m):   # breakable: a mantel clock
    m.add(block(0.86, 0.12, 0.5, 3, 0.03).at(0, 0.06, 0), 0x7a4a34, 0x4a2a20, wear=0.6, spec=0.2); a = [(-0.34, 0.1), (0.34, 0.1), (0.34, 0.62)] + [(0.34 * math.cos(t), 0.62 + 0.34 * math.sin(t)) for t in np.linspace(0.2, PI - 0.2, 9)] + [(-0.34, 0.62)]; m.add(prism(a, 0.38, 0.035), 0x8a5638, 0x54301f, wear=0.7, spec=0.2, gr=0.25, f=(3, 9, 3))
    m.add(lathe([(0.01, 0.03), (0.24, 0.03), (0.26, 0.05), (0.29, 0.03), (0.29, 0), (0.01, 0)], 24).rot(PI / 2).at(0, 0.6, 0.19), GD, GD2, spec=0.6, fn=lambda V, N: np.where((np.hypot(V[:, 0], V[:, 1] - 0.6) < 0.245)[:, None], rgb(0xf4ead0), rgb(GD)))
    for a, l in ((0.6, 0.17), (-1.1, 0.12)): m.add(cube(0.025, l, 0.02, 0.005).at(0, l / 2, 0).rot(0, 0, a).at(0, 0.6, 0.235), 0x3a2a30)
    for s in (-1, 1): m.add(lathe([(0.01, 0), (0.05, 0), (0.035, 0.1), (0.04, 0.4), (0.06, 0.46), (0.01, 0.48)], 10).at(s * 0.36, 0.12, 0.2), GD, GD2, spec=0.6)
    m.add(sphere(0.06, 2).at(0, 1.0, 0), GD, GD2, spec=0.6)

@model('ob:ck_lamp')
def _(m):   # breakable: a toppled tower lantern
    m.add(lathe([(0.01, 0), (0.34, 0), (0.36, 0.06), (0.28, 0.12), (0.01, 0.12)], 8), IR, IR2, spec=0.4, ang=25); m.add(lathe([(0.01, 0.72), (0.38, 0.72), (0.4, 0.76), (0.2, 0.92), (0.1, 0.96), (0.08, 1.04), (0.01, 1.06)], 8), IR, IR2, spec=0.4, ang=25)
    for k in range(8): a = k / 8 * 2 * PI; m.add(tube(line((math.sin(a) * 0.29, 0.1, math.cos(a) * 0.29), (math.sin(a) * 0.35, 0.74, math.cos(a) * 0.35), 3), 0.025, 6), GD, GD2, spec=0.5)
    m.glow(lathe([(0.01, 0.12), (0.22, 0.12), (0.28, 0.7), (0.01, 0.7)], 8), 0xffc060, 0xff9a3a, 0.35); m.add(torus(0.1, 0.022, 12, 6).at(0, 1.14, 0), GD, GD2, spec=0.5)
