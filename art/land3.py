"""KRİSTAL ÇEKİRDEK: carved relic stone split by living crystal"""
from lib import *
MODELS = {}; model = reg(MODELS)
RS, RS2, V1, V2, A1, A2, T1 = 0x7a6a86, 0x443a54, 0xb478e8, 0x6a3aa8, 0xffc070, 0xd87a3a, 0x8ad0e0

def cr(m, x, y, z, h, r, rx=0, rz=0, c=V1, c2=V2, sd=0, g=False):
    G = crystal(h, r, 6, sd).rot(rx, 0, rz).at(x, y, z); f = lambda V, N=None, y=y, h=h: mix(c2, c, np.clip((V[:, 1] - y) / h, 0, 1)[:, None])
    if g: m.glow(G, c, lit=0.35, fn=f)
    else: m.add(G, c, spec=0.75, ang=14, wear=0.9, gr=0.1, fn=f)

def cluster(m, x, z, s=1.0, sd=0, c=V1, c2=V2, n=6, y=0):
    q = rs(sd)
    for i in range(n): a = q.uniform(0, 2 * PI); k = q.uniform(0.35, 1) if i else 1.15; cr(m, x + math.cos(a) * 0.16 * s * (i > 0), y - 0.03, z + math.sin(a) * 0.12 * s * (i > 0), 0.62 * s * k, 0.1 * s * (0.6 + 0.5 * k), 0.55 * math.sin(a) * (i > 0), -0.55 * math.cos(a) * (i > 0), c, c2, sd * 9 + i, i == 1)

@model('ob:biocrystal')
def _(m):
    g = rock(1.18, 0.34, 0.6, 5, 9, 3).at(0, 0.06, 0).floor(-0.05); m.add(g, RS, RS2, wear=0.8)
    for i, (x, h, r, t) in enumerate(((-0.92, 0.72, 0.16, 0.3), (-0.55, 1.05, 0.21, 0.12), (-0.12, 1.12, 0.24, -0.04), (0.34, 1.02, 0.22, -0.1), (0.74, 0.86, 0.19, -0.22), (1.05, 0.6, 0.14, -0.4))): cr(m, x, 0.02, 0.04 * (-1) ** i, h, r, 0.08 * (-1) ** i, t, V1 if i % 3 else 0xe08ad8, V2, i)
    for i, x in enumerate((-0.75, -0.3, 0.12, 0.55, 0.95)): cr(m, x, 0.05, 0.36, 0.4 + 0.12 * (i & 1), 0.1, 0.4, -0.2 * (i - 2) * 0.5, A1 if i == 2 else V1, A2 if i == 2 else V2, 20 + i, i == 2)
    m.danger(-1.15, 1.15, 0.8, 0.27, 0.07, sd=3)

@model('ob:relicrubble')
def _(m):   # a fallen winged relic
    for i, (x, y, w, h, a) in enumerate(((-0.68, 0.36, 0.95, 0.72, 0.1), (0.4, 0.42, 1.05, 0.82, -0.08), (1.02, 0.22, 0.42, 0.44, 0.3))): m.add(block(w, h, 0.66, 11 + i, 0.05).rot(0, 0.12 * (-1) ** i, a).at(x, y, 0), RS, RS2, wear=0.9)
    m.add(torus(0.24, 0.045, 22, 7).rot(0, -0.12, 0).at(0.4, 0.45, 0.36), GD, GD2, spec=0.5); m.glow(lathe([(0.01, 0), (0.12, 0), (0.01, 0.05)], 14).rot(PI / 2).at(0.4, 0.45, 0.36), A1, lit=0.6)
    for k in (-1, 0, 1): m.add(cube(0.34, 0.05, 0.05, 0.012).rot(0, 0.12, 0.1 + 0.25 * k).at(-0.7, 0.42 + k * 0.17, 0.36), GD, GD2, spec=0.5)
    cluster(m, -0.18, 0.3, 0.9, 3); cluster(m, 0.98, 0.28, 0.7, 5, A1, A2); m.danger(-1.18, 1.12, 0.93, 0.16, 0.075, sd=5)

@model('ob:rollog')
def _(m):   # a fallen crystal obelisk
    g = prism([(-1.2, -0.42), (0.75, -0.46), (1.2, 0), (0.75, 0.46), (-1.2, 0.42)], 0.86, 0.1); m.add(g.rough(0.03, 3).at(0, 0.47, 0), RS, RS2, wear=0.9)
    for x in (-0.95, -0.3, 0.35): m.add(cube(0.1, 0.98, 0.94, 0.03).at(x, 0.47, 0), GD, GD2, spec=0.5, wear=0.8)
    for x in (-0.62, 0.02): m.add(tamga(1.0, 0.03).at(x, 0.48, 0.45), A1, A2, wear=0, spec=0.3)
    cluster(m, 0.95, 0.32, 1.0, 8); cluster(m, -1.05, 0.36, 0.8, 9); m.danger(-1.16, 0.85, 0.96, 0.16, 0.075, sd=5)

@model('ob:crystals')
def _(m):
    m.add(rock(1.12, 0.3, 0.55, 15, 9, 3).at(0, 0.05, 0).floor(-0.05), RS, RS2, wear=0.8)
    for i, (x, s, c, c2) in enumerate(((-0.72, 1.35, V1, V2), (0.05, 1.6, T1, 0x3a7a98), (0.78, 1.35, 0xe08ad8, 0x8a3a90))): cluster(m, x, 0.05, s, 30 + i, c, c2, 7)
    m.danger(-1.12, 1.12, 0.7, 0.32, 0.07, sd=7)

def rel_post(m, s, h=2.5):
    y = 0
    for k, b in enumerate((0.44, 0.56, 0.5, 0.5, 0.42)):
        if y > h - 0.2: break
        m.add(block(0.42 - 0.02 * k, b, 0.5 - 0.02 * k, 9 * k + s, 0.04).rot(0, 0.06 * (-1) ** k, 0).at(s * 1.05, y + b / 2, 0), RS, RS2, wear=0.9); y += b
    cluster(m, s * 1.12, 0.3, 0.75, 40 + s)

@model('ob:relicarch')
def _(m):
    for s in (-1, 1): rel_post(m, s, 1.5)
    a = [(-1.24, 1.42), (-0.86, 1.42), (0.86, 1.42), (1.24, 1.42), (1.24, 1.95), (0.7, 2.35), (0, 2.5), (-0.7, 2.35), (-1.24, 1.95)]; m.add(prism(a, 0.5, 0.05).rough(0.02, 4), RS, RS2, wear=0.9)
    m.add(torus(0.28, 0.05, 24, 7).at(0, 1.93, 0.27), GD, GD2, spec=0.5); cr(m, 0, 1.7, 0.24, 0.46, 0.12, c=A1, c2=A2, g=True)
    for s in (-1, 1): m.add(prism([(0.34, -0.1), (0.95, 0.0), (0.9, 0.14), (0.34, 0.12)] if s > 0 else [(-0.34, -0.1), (-0.95, 0.0), (-0.9, 0.14), (-0.34, 0.12)], 0.06, 0.015).at(0, 1.9, 0.27), GD, GD2, spec=0.5)
    m.danger(-0.96, 0.96, 1.42, 0.2, 0.08, sd=6)

@model('ob:crystalarch')
def _(m):   # two crystal trees grown together into a hanging geode
    for s in (-1, 1):
        cr(m, s * 1.16, -0.05, 0, 2.5, 0.2, 0, 0.05 * s, V1, V2, 50 + s); cr(m, s * 1.02, -0.05, 0.16, 1.2, 0.13, 0.05, 0.12 * s, 0xe08ad8, V2, 52 + s); m.add(rock(0.36, 0.26, 0.36, 60 + s, 8, 2).at(s * 1.08, 0.08, 0), RS, RS2, wear=0.8)
    m.add(rock(1.08, 0.46, 0.36, 66, 10, 3).at(0, 2.0, 0), RS, RS2, wear=0.8)
    q = rs(6)
    for i in range(11): x = -0.95 + i * 0.19; cr(m, x, 1.78, 0.12 + 0.1 * (i & 1), 0.32 + 0.08 * q.uniform(), 0.085, PI + 0.15, 0.1 * math.sin(i * 3), V1 if i % 4 else A1, V2 if i % 4 else A2, 70 + i, i % 4 == 0)
    m.danger(-0.98, 0.98, 1.42, 0.24, 0.075, sd=8)

@model('ob:laserbar')
def _(m):   # the relic yoke: a carved bronze-shod beam on crystal chains
    for s in (-1, 1): rel_post(m, s, 2.4)
    m.add(block(1.96, 0.5, 0.46, 3, 0.05).at(0, 1.7, 0), RS, RS2, wear=0.9)
    for x in (-0.8, 0, 0.8): m.add(cube(0.12, 0.56, 0.52, 0.03).at(x, 1.7, 0), GD, GD2, spec=0.5)
    for x in (-0.4, 0.4): m.glow(prism([(0, 0.15), (-0.09, 0), (0, -0.15), (0.09, 0)], 0.04, 0).at(x, 1.72, 0.235), A1, lit=0.6); m.add(torus(0.18, 0.025, 4, 5).at(x, 1.72, 0.235), GD, GD2, spec=0.5)
    for x in (-0.6, 0.6): m.add(chain([(x, 1.95, 0), (x * 1.3, 2.4, 0)]), GD2, 0x6a4418, spec=0.4)
    m.danger(-0.98, 0.98, 1.43, 0.2, 0.08, sd=9)

@model('ob:lasergate')
def _(m):   # a stone eagle with spread wings
    for s in (-1, 1): rel_post(m, s, 1.95)
    m.add(remesh([sphere(0.24, 3).sc(1, 1.25, 1).at(0, 1.95, 0.05), sphere(0.15, 2).at(0, 2.3, 0.16), cube(0.1, 0.1, 0.2, 0.03).at(0, 2.26, 0.32)], 0.035, 3, 500), RS, RS2, wear=0.9)
    for s in (-1, 1):
        for i in range(6): a = 0.22 - i * 0.16; L = 1.0 - 0.05 * i; g = prism([(0, -0.055), (L * 0.8, -0.07), (L, 0), (L * 0.8, 0.07), (0, 0.055)], 0.12, 0.02).rot(0, 0, a).at(0.16, 2.14 - i * 0.085, 0.04 * i - 0.05); g.V[:, 0] *= s; m.add(outward(g), RS if i & 1 else 0x8a7a94, RS2, wear=0.9)
        m.glow(sphere(0.032, 1).at(s * 0.07, 2.35, 0.28), A1)
    m.add(torus(0.13, 0.03, 18, 6).at(0, 1.92, 0.3), GD, GD2, spec=0.5); m.danger(-0.96, 0.96, 1.44, 0.16, 0.08, sd=4)

@model('ob:sporepod')
def _(m):   # breakable: a geode egg
    g = sphere(0.4, 3).sc(1, 1.12, 1).at(0, 0.44, 0).rough(0.03, 5); g = cut(g, rock(0.24, 0.3, 0.3, 4, 8, 2).at(0.08, 0.6, 0.36)); m.add(g, RS, RS2, wear=0.8); m.glow(rock(0.2, 0.25, 0.14, 5, 9, 2).at(0.08, 0.57, 0.16), 0xd890ff, V2, 0.8)
    for i in range(5): cr(m, 0.08 + 0.12 * math.cos(i * 1.3), 0.55 + 0.12 * math.sin(i * 1.3), 0.26, 0.17, 0.045, 1.1, 0.3 * (i - 2) * 0.5, V1, V2, i)
    m.add(tube([(math.sin(a) * 0.405, 0.3, math.cos(a) * 0.405) for a in np.linspace(0, 2 * PI, 28)], 0.032, 6, False), GD, GD2, spec=0.5)

@model('ob:shardlet')
def _(m):   # breakable: a crystal in a gold claw
    m.add(lathe([(0.01, 0), (0.34, 0), (0.36, 0.08), (0.22, 0.14), (0.16, 0.24), (0.01, 0.26)], 8), RS, RS2, ang=25, wear=0.9); cr(m, 0, 0.2, 0, 0.8, 0.22, c=V1, c2=V2, sd=4)
    for k in range(4): a = k / 4 * 2 * PI + 0.4; m.add(tube(spline([(math.sin(a) * 0.14, 0.2, math.cos(a) * 0.14), (math.sin(a) * 0.32, 0.34, math.cos(a) * 0.32), (math.sin(a) * 0.23, 0.58, math.cos(a) * 0.23)], 4), [0.045, 0.035, 0.012], 7), GD, GD2, spec=0.6)

@model('ob:corecrate')
def _(m):   # breakable: a bronze-bound reliquary
    m.add(block(0.82, 0.56, 0.62, 4, 0.05).at(0, 0.3, 0), RS, RS2, wear=0.9); m.add(prism([(-0.44, 0), (0.44, 0), (0.3, 0.24), (-0.3, 0.24)], 0.68, 0.04).at(0, 0.6, 0), 0x8a7a94, RS2, wear=0.9)
    for x in (-0.3, 0.3): m.add(cube(0.08, 0.62, 0.7, 0.02).at(x, 0.3, 0), GD, GD2, spec=0.5)
    gold_seal(m, 0, 0.34, 0.31, 1.0); cluster(m, 0.24, 0.12, 0.45, 6, y=0.8)

@model('ob:shard')
def _(m):   # breakable: an offering lamp
    m.add(lathe([(0.01, 0), (0.28, 0), (0.3, 0.06), (0.12, 0.14), (0.1, 0.36), (0.3, 0.46), (0.36, 0.6), (0.33, 0.62), (0.26, 0.52), (0.01, 0.48)], 14), RS, RS2, wear=0.9); cluster(m, 0, 0, 0.72, 7, A1, A2, 6, 0.5); m.add(tube([(math.sin(a) * 0.345, 0.56, math.cos(a) * 0.345) for a in np.linspace(0, 2 * PI, 24)], 0.03, 6, False), GD, GD2, spec=0.5)
