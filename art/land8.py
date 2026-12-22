"""YILDIZ VADİSİ: grey balbals, white felt, silver, star-stones"""
from lib import *
MODELS = {}; model = reg(MODELS)
GS, GS2, FE, FE2, NV, NV2, SV, SV2, SG, SG2 = 0x9a9cae, 0x5a5c74, 0xece4d4, 0xb0a48e, 0x3a4a8a, 0x222a54, 0xd8dcec, 0x7a7e98, 0xfff0c0, 0xffc868

def balbal(m, h=1.0, xf=lambda g: g, sd=0):
    parts = [rock(0.32, h * 0.52, 0.24, sd, 5, 3, 0.02).at(0, h * 0.42, 0), sphere(0.22, 3).sc(1, 1.15, 0.9).at(0, h * 0.96, 0), cube(0.09, 0.16, 0.09, 0.03).at(0, h * 0.95, 0.2), cube(0.3, 0.06, 0.1, 0.02).at(0, h * 1.02, 0.17), tube([(-0.28, h * 0.55, 0.12), (-0.05, h * 0.46, 0.26), (0.1, h * 0.5, 0.26)], 0.055, 7), tube([(0.28, h * 0.6, 0.12), (0.08, h * 0.5, 0.27), (-0.08, h * 0.56, 0.27)], 0.055, 7), lathe([(0.01, 0), (0.05, 0), (0.09, 0.14), (0.01, 0.14)], 8).at(0, h * 0.5, 0.31)]
    m.add(xf(remesh(parts, 0.032, 2, 900)), GS, GS2, gr=0.25, wear=0.9)

@model('ob:yv_slab')
def _(m):   # a fallen ancestor stone
    balbal(m, 1.75, lambda g: g.sc(1.35, 1, 1.35).rot(0, 0, PI / 2).rot(-0.25).at(1.05, 0.44, 0.02), 3)
    for i, (x, z, s) in enumerate(((-1.02, 0.12, 0.34), (0.95, 0.38, 0.24), (0.2, 0.46, 0.18))): g = rock(s, s * 0.8, s * 0.9, 30 + i, 8, 2).at(x, s * 0.35, z); m.add(g, GS, GS2, wear=0.9)
    for x, s in ((-0.5, 1), (0.55, 2), (1.0, 3)): m.grass(x, 0.42, 14, 0.36, 0.18, 0x3a4a6a, 0x9ab0b8, s)
    P = [(-1.12, 0.74, 0.12), (-0.5, 0.93, 0.18), (0.1, 0.96, 0.2), (0.7, 0.92, 0.2), (1.14, 0.8, 0.14)]; m.add(tube(spline(P, 6), 0.075, 10, prof=lambda t, a: 1 + 0.1 * np.sin(a * 2 + t * 55)), CRIMSON, CRIMSON_D, gr=0.3); m.glow(tube(spline(P, 6) + [0, 0.01, 0.075], 0.017, 5), EMBER, lit=0.5)

@model('ob:yv_sled')
def _(m):   # a yurt cart on its side
    m.add(lathe([(0.01, 0), (0.62, 0), (0.64, 0.05), (0.62, 0.5), (0.4, 0.78), (0.14, 0.92), (0.01, 0.94)], 24, lambda A, y: 1 + 0.018 * np.cos(A * 12)).rot(PI / 2 - 0.35, 0, 0).at(-0.5, 0.5, -0.38), FE, FE2, gr=0.15, wear=0.3)
    for k in range(3): r = 0.64 - 0.02 * k; m.add(tube([(math.sin(a) * r, 0.08 + 0.16 * k, math.cos(a) * r) for a in np.linspace(0, 2 * PI, 34)], 0.026, 6, False).rot(PI / 2 - 0.35, 0, 0).at(-0.5, 0.5, -0.38), 0x9a3a34 if k == 1 else 0x6a4a34, 0x5e1e24)
    for (x, z, R) in ((0.66, 0.2, 0.46), (-0.2, 0.42, 0.4)):
        P = [torus(R, 0.05, 24, 7)] + [tube(line((0.08 * math.cos(a), 0.08 * math.sin(a), 0), (R * math.cos(a), R * math.sin(a), 0), 3), 0.028, 6) for a in np.arange(8) / 8 * 2 * PI] + [lathe([(0.01, -0.1), (0.11, -0.08), (0.11, 0.08), (0.01, 0.12)], 10).rot(PI / 2)]; m.add(join(P).rot(-0.15, 0.25, 0.1).at(x, R + 0.02, z), 0x7a5a44, 0x443022, gr=0.35, wear=0.8)
    for i in range(3): m.plank((0.05, 0.4 + i * 0.22, -0.02), (1.18, 0.36 + i * 0.22, -0.02), 0.2, 0.06, 0x8a6a50, 0x4e3828, i, (0, 0, 1))
    m.danger(-1.12, 1.16, 1.0, 0.1, 0.075, sd=4)

@model('ob:yv_shards')
def _(m):   # a fallen star, broken across the lane
    for i, (x, z, w, h) in enumerate(((-0.82, 0, 0.4, 0.8), (-0.25, -0.05, 0.42, 1.02), (0.34, 0.02, 0.44, 0.95), (0.9, -0.02, 0.36, 0.76), (-0.52, 0.32, 0.26, 0.42), (0.66, 0.34, 0.26, 0.4))): m.add(rock(w, h * 0.62, 0.36 if i < 4 else 0.22, 60 + i, 11, 3 if i < 4 else 2, 0.03).at(x, h * 0.42, z), 0x4a4a66, 0x2a2a42, wear=1.0, spec=0.25)
    for i, (x, y, z, a) in enumerate(((-0.55, 0.3, 0.27, 0.3), (0.05, 0.36, 0.27, -0.2), (0.64, 0.32, 0.27, 0.25), (-0.95, 0.35, 0.3, -0.3), (1.0, 0.3, 0.28, 0.2))): m.glow(prism([(0, 0.24), (-0.05, 0.03), (-0.03, -0.2), (0.04, -0.05)], 0.05, 0).rot(0, 0, a).at(x, y, z), SG, SG2, 1.6)
    m.danger(-1.14, 1.14, 0.86, 0.26, 0.075, sd=6)

def silverpost(m, s, h=2.6):
    m.log((s * 1.12, -0.05, 0), (s * 1.12, h, 0), [0.13, 0.11], 0x7a6478, 0x443850, sd=s + 3, seg=11)
    for y in (0.3, 1.25, h - 0.15): m.add(lathe([(0.12, -0.05), (0.155, -0.05), (0.165, 0), (0.155, 0.05), (0.12, 0.05)], 14).at(s * 1.12, y, 0), SV, SV2, spec=0.6)
    m.add(rock(0.28, 0.2, 0.28, 7 + s, 8, 2).at(s * 1.08, 0.08, 0.05), GS, GS2, wear=0.9)

@model('ob:yv_gate')
def _(m):   # the sky gate: a felt sky-banner in a silver frame
    for s in (-1, 1): silverpost(m, s); m.add(remesh([sphere(0.12, 2).sc(1, 0.8, 1.8).at(0, 0, 0.1), sphere(0.09, 2).sc(0.8, 0.8, 1.4).at(0, -0.04, 0.28), cube(0.04, 0.12, 0.06, 0.01).at(0.05, 0.12, 0), cube(0.04, 0.12, 0.06, 0.01).at(-0.05, 0.12, 0)], 0.028, 2, 220).at(s * 1.12, 2.68, 0), SV, SV2, spec=0.6)
    m.log((-1.2, 2.42, 0), (1.2, 2.42, 0), 0.11, 0x7a6478, 0x443850, sd=5, seg=11); g = cube(1.96, 0.86, 0.26, 0.1, 3, 0.18); g.V[:, 2] += 0.03 * np.sin(g.V[:, 0] * 14); m.add(g.at(0, 1.88, 0), NV, NV2, gr=0.2, wear=0.3)
    q = rs(8)
    for i in range(16): x, y = q.uniform(-0.88, 0.88), q.uniform(1.56, 2.22); r = 0.05 if i % 5 == 0 else 0.022; (m.glow if i % 5 == 0 else m.add)(prism([(math.cos(t) * a * r, math.sin(t) * a * r) for t, a in zip(np.arange(8) / 8 * 2 * PI, [1, 0.35] * 4)], 0.03, 0).at(x, y, 0.16), SG, SG2)
    m.add(torus(0.21, 0.032, 24, 6).at(0, 1.92, 0.17), SV, SV2, spec=0.6); m.add(tamga(0.75, 0.026).at(0, 1.92, 0.17), SV, SV2, spec=0.6); m.danger(-1.0, 1.0, 1.42, 0.1, 0.08, sd=7)

@model('ob:yv_rope')
def _(m):   # the prayer line, thick with ribbons and tails
    for s in (-1, 1): silverpost(m, s, 2.4)
    m.add(rope(line((-1.12, 2.3, 0), (1.12, 2.3, 0), 18, 0.16), 0.085, 10, 34), 0xe8dcc0, 0x9a8a6a); q = rs(3)
    for r in range(2):
        for i in range(12): x = -0.96 + i * 0.175; c = (0xb83a34, NV, FE, 0xd8a040)[(i + r) % 4]; y = 2.24 - 0.13 * (1 - x * x); m.add(cloth(0.19, y - 1.44 + 0.08 * q.uniform(-1, 1) * (1 - r), 3, 6, 0.045, 0.9, 0.1, i * 3 + r).at(x, y, 0.09 - 0.17 * r), c, None, gr=0.25, ang=70, wear=0.1)
    for x in (-0.72, 0.0, 0.72): y = 2.12; m.add(tube(spline([(x, y + 0.02, 0.1), (x, y - 0.12, 0.16), (x, y - 0.42, 0.18), (x, y - 0.66, 0.16)], 4), [0.04, 0.08, 0.1, 0.015], 9, prof=lambda t, A: 1 + 0.16 * np.sin(A * 7 + t * 3)), 0xe8e4dc, 0x9a948c, gr=0.35, f=(12, 2, 12)); m.add(sphere(0.055, 2).at(x, y + 0.04, 0.12), SV, SV2, spec=0.6)
    m.danger(-1.02, 1.02, 1.43, 0.02, 0.08, sd=8)

@model('ob:yv_bowl')
def _(m):   # breakable: a silver kumis cauldron
    m.add(lathe([(0.01, 0.12), (0.2, 0.12), (0.36, 0.26), (0.42, 0.46), (0.37, 0.64), (0.32, 0.68), (0.35, 0.74), (0.31, 0.76), (0.27, 0.68), (0.01, 0.64)], 24).rough(0.006, 6), SV, SV2, spec=0.65, wear=0.6)
    for k in range(3): a = k / 3 * 2 * PI + 0.5; m.add(tube([(math.sin(a) * 0.26, 0.2, math.cos(a) * 0.26), (math.sin(a) * 0.36, 0.1, math.cos(a) * 0.36), (math.sin(a) * 0.34, 0, math.cos(a) * 0.34)], [0.05, 0.045, 0.06], 8), SV, SV2, spec=0.6)
    for s in (-1, 1): m.add(torus(0.12, 0.026, 14, 6).at(s * 0.4, 0.62, 0), GD, GD2, spec=0.6)
    m.add(tube([(math.sin(a) * 0.425, 0.46, math.cos(a) * 0.425) for a in np.linspace(0, 2 * PI, 28)], 0.024, 6, False), GD, GD2, spec=0.6); gold_seal(m, 0, 0.44, 0.41, 0.75); m.add(lathe([(0.01, 0.76), (0.31, 0.74), (0.01, 0.84)], 18), FE, FE2)

@model('ob:yv_tuft')
def _(m):   # breakable: a star-stone on a felt cushion
    m.add(remesh([cube(0.78, 0.3, 0.6, 0.14, 3)], 0.05, 3, 260).at(0, 0.15, 0), NV, NV2, gr=0.2, wear=0.3); m.add(rock(0.3, 0.32, 0.28, 5, 11, 3, 0.02).at(0, 0.54, 0), 0x4a4a66, 0x2a2a42, wear=1, spec=0.3)
    for i in range(5): a = i * 1.26; m.glow(prism([(0, 0.13), (-0.035, 0.0), (0, -0.12), (0.03, 0.0)], 0.05, 0).rot(0, a, 0.3).at(math.sin(a) * 0.235, 0.54 + 0.05 * (-1) ** i, math.cos(a) * 0.235), SG, SG2, 2)
    for x in (-0.36, 0.36):
        for z in (-0.27, 0.27): m.add(tube([(x, 0.2, z), (x * 1.12, 0.12, z * 1.12), (x * 1.14, 0.0, z * 1.14)], [0.03, 0.05, 0.015], 7), GD, GD2, spec=0.3)
    m.add(tube([(math.sin(a) * 0.32, 0.3, math.cos(a) * 0.27) for a in np.linspace(0, 2 * PI, 24)], 0.035, 6, False), GD, GD2, spec=0.5)
