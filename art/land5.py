"""ERLİK'İN YERALTI: black stone, old bone, cold iron, corpse-candle light"""
from lib import *
MODELS = {}; model = reg(MODELS)
BSN, BSN2, CD, CD2, PU = 0x544c5e, 0x2c2636, 0xffd27a, 0xd8963a, 0x9a6ac8

def candle(m, x, y, z, h=0.2, r=0.045): m.add(lathe([(0.01, 0), (r * 1.25, 0), (r, 0.03), (r * 0.9, h), (0.01, h)], 9).rough(0.006, 9).at(x, y, z), 0xe8d8b0, 0xb89a68, wear=0.2); m.glow(lathe([(0.002, 0), (0.02, 0.02), (0.014, 0.05), (0.002, 0.09)], 6).at(x, y + h, z), CD, CD2, 6)

@model('ob:er_bones')
def _(m):   # a barrow of skulls and long bones
    m.add(remesh([sphere(0.6, 3).sc(1.9, 0.75, 0.85).at(0, 0.1, 0)], 0.09, 2, 300).rough(0.05, 3).floor(-0.04), BSN2, 0x1c1826); q = rs(6)
    for i, (x, y, z, s, r) in enumerate(((-0.8, 0.02, 0.34, 0.5, 0.2), (-0.2, 0.0, 0.46, 0.56, -0.1), (0.42, 0.02, 0.42, 0.5, 0.15), (0.95, 0.0, 0.3, 0.46, -0.4), (-0.52, 0.38, 0.16, 0.5, -0.15), (0.12, 0.42, 0.2, 0.54, 0.1), (0.7, 0.36, 0.14, 0.48, 0.3))): m.add(skull(s, tris=300).rot(-0.1, r, 0.08 * (-1) ** i).at(x, y, z), BN, BN2, gr=0.2, wear=0.5)
    for i in range(9): x = q.uniform(-1.0, 1.0); a = q.uniform(-0.5, 0.5); P = line((x - 0.3 * math.cos(a), 0.18 + 0.55 * q.uniform(), 0.1 + 0.3 * q.uniform()), (x + 0.3 * math.cos(a), 0.3 + 0.5 * q.uniform(), 0.0 + 0.3 * q.uniform()), 6); m.add(tube(P, [0.075, 0.04, 0.036, 0.04, 0.075], 8), BN, BN2, wear=0.5)
    m.danger(-1.14, 1.14, 0.96, 0.06, 0.075, sd=3); candle(m, -1.05, 0.05, 0.5); candle(m, 0.72, 0.05, 0.6, 0.15)

@model('ob:er_stele')
def _(m):   # a toppled black stele, cut with the tamga of Erlik
    m.add(prism([(-1.18, -0.42), (0.7, -0.46), (0.98, -0.3), (1.2, 0.02), (0.96, 0.34), (0.7, 0.46), (-1.18, 0.42)], 0.44, 0.045).rough(0.018, 3).rot(-0.14).at(0, 0.5, 0), BSN, BSN2, wear=0.9, spec=0.2)
    for i, x in enumerate((-0.9, -0.62, -0.34)): m.add(cube(0.05, 0.5 - 0.08 * i, 0.03, 0.008).rot(-0.14, 0, 0.2 * (-1) ** i).at(x, 0.5, 0.235), PU, 0x5a3a80, wear=0)
    m.add(tamga(1.4, 0.032).rot(-0.14, 0, -PI / 2).at(0.45, 0.5, 0.235), PU, 0x5a3a80, wear=0)
    for i, x in enumerate((-0.98, 0.2, 0.98)): m.add(rock(0.24, 0.17, 0.22, 20 + i, 8, 2).at(x, 0.06, 0.32), BSN, BSN2, wear=0.9)
    m.add(skull(0.36, tris=260).rot(0, -0.3, 0).at(-0.35, 0.0, 0.52), BN, BN2, wear=0.5); candle(m, 0.68, 0.05, 0.5); m.danger(-1.16, 0.9, 0.94, 0.02, 0.075, sd=5)

@model('ob:er_cage')
def _(m):   # a gibbet cage with its last guest
    cage_bars(m, 2.1, 0.88, 0.8, 9, 0.034, 0.04); m.add(cube(2.24, 0.1, 0.94, 0.03).at(0, 0.05, 0), IR, IR2, wear=1, spec=0.35); m.add(skull(0.42, tris=420).rot(0.15, 0.2, 0.1).at(0.25, 0.4, 0.05), BN, BN2, wear=0.5)
    for i in range(4): rib(m, [(0.25, 0.42 - i * 0.07, -0.08), (0.48, 0.36 - i * 0.07, 0.05), (0.4, 0.3 - i * 0.07, 0.24)], 0.03, sub=3); rib(m, [(0.25, 0.42 - i * 0.07, -0.08), (0.02, 0.36 - i * 0.07, 0.05), (0.1, 0.3 - i * 0.07, 0.24)], 0.03, sub=3)
    m.add(tube(spline([(0.25, 0.12, 0.1), (-0.25, 0.14, 0.25), (-0.65, 0.12, 0.1)], 4), [0.05, 0.035, 0.05], 7), BN, BN2); m.add(chain([(-1.1, 0.9, 0.42), (-0.6, 0.6, 0.48), (0.0, 0.86, 0.44)], 0.18, 0.03), IR, IR2, spec=0.4)
    m.danger(-1.14, 1.14, 0.98, 0.42, 0.07, sd=6); m.danger(-1.14, 1.14, 0.98, -0.42, 0.055, sd=7, line3=False)

@model('ob:er_rib')
def _(m):   # under the giant's breastbone
    for i, z in enumerate((-0.3, 0.02, 0.34)):
        for s in (-1, 1): rib(m, [(s * 1.12, -0.05, z), (s * 1.26, 0.8, z), (s * 1.18, 1.6, z), (s * 0.7, 2.2, z), (s * 0.08, 2.36, z)], 0.115, sub=5) if False else m.add(tube(spline([(s * 1.1, -0.05, z), (s * 1.22, 0.8, z), (s * 1.16, 1.5, z), (s * 0.72, 2.12, z), (s * 0.05, 2.34, z)], 5), [0.09, 0.13, 0.14, 0.12, 0.1], 10).rough(0.012, 7), BN, BN2, gr=0.22, wear=0.6)
    m.add(tube(line((0, 2.42, -0.6), (0, 2.42, 0.62), 12), 0.17, 10, prof=lambda t, a: 1 + 0.28 * abs(math.sin(t * 15))), BN, BN2, wear=0.6)
    for i, x in enumerate((-0.62, -0.2, 0.22, 0.64)): m.add(cloth(0.42, 0.78 - 0.05 * (i & 1), 5, 6, 0.05, 1.5, 0.22, i).at(x, 2.24 - 0.35 * abs(x) ** 1.6, 0.12), 0x5a3a5e, 0x33203c, gr=0.3, ang=60)
    m.add(skull(0.6, tris=520).at(0, 1.62, 0.3), BN, BN2, wear=0.6)
    for s in (-1, 1): m.glow(sphere(0.04, 1).at(s * 0.1, 1.9, 0.52), CD, lit=3)
    m.add(tube(line((-1.05, 1.5, 0.12), (1.05, 1.5, 0.12), 9), 0.1, 9).rough(0.015, 6), BN, BN2, wear=0.5); m.danger(-1.02, 1.02, 1.42, 0.18, 0.075, sd=8)

@model('ob:er_chainbar')
def _(m):   # a half-dropped portcullis
    for s in (-1, 1):
        y = 0
        for k in range(5): m.add(block(0.4, 0.5, 0.56, 12 * k + s, 0.045).at(s * 1.05, y + 0.25, 0), BSN, BSN2, wear=0.9); y += 0.5
    m.add(block(2.46, 0.3, 0.62, 77, 0.05).at(0, 2.62, 0), BSN, BSN2, wear=0.9)
    for i in range(7): x = -0.78 + i * 0.26; m.add(tube([(x, 2.5, 0.05), (x, 1.62, 0.05), (x, 1.55, 0.05), (x, 1.36, 0.05)], [0.045, 0.045, 0.06, 0.004], 8), IR, 0x6a3a26, gr=0.35, wear=1, spec=0.35)
    for y in (1.72, 2.05, 2.36): m.add(cube(1.72, 0.1, 0.13, 0.02).at(0, y, 0.05), IR, 0x6a3a26, gr=0.35, wear=1, spec=0.35)
    m.rivets([(-0.78 + i * 0.26, y, 0.13) for i in range(7) for y in (1.72, 2.05, 2.36)], 0.026); m.add(skull(0.42, tris=300).at(0, 1.92, 0.12), BN, BN2, wear=0.6); m.danger(-0.9, 0.9, 1.52, 0.16, 0.075, sd=9)
    for s in (-1, 1): candle(m, s * 1.08, 1.5, 0.3, 0.1)

@model('ob:er_skull')
def _(m):   # breakable: a soul jar
    m.add(jar(0.66, 0.36, 18), 0x6a5a7a, 0x3a3048, wear=0.7, spec=0.3); m.add(skull(0.46, tris=420).at(0, 0.58, -0.02), BN, BN2, wear=0.5); m.add(tube([(math.sin(a) * 0.2, 0.62, math.cos(a) * 0.2) for a in np.linspace(0, 2 * PI, 22)], 0.04, 6, False), GD, GD2, spec=0.5); gold_seal(m, 0, 0.33, 0.35, 0.72)
    for s in (-1, 1): m.glow(sphere(0.03, 1).at(s * 0.075, 0.795, 0.15), CD, lit=3)

@model('ob:er_shroom')
def _(m):   # breakable: a grave-goods chest
    m.add(cube(0.86, 0.46, 0.56, 0.03).at(0, 0.27, 0), 0x5a4238, 0x33241f, wear=0.8, f=(2, 9, 9), gr=0.35); m.add(lathe([(0.01, -0.43), (0.29, -0.43), (0.31, -0.4), (0.31, 0.4), (0.29, 0.43), (0.01, 0.43)], 22).rot(0, 0, PI / 2).sc(1, 0.8, 0.94).at(0, 0.5, 0), 0x5a4238, 0x33241f, wear=0.8, f=(2, 9, 9), gr=0.35)
    for x in (-0.36, 0, 0.36): m.add(tube([(x, 0.03, 0.3), (x, 0.5, 0.31), (x, 0.7, 0.2), (x, 0.765, 0), (x, 0.7, -0.2), (x, 0.5, -0.31), (x, 0.03, -0.3)], 0.045, 7), GD, GD2, spec=0.5, wear=0.8)
    gold_seal(m, 0, 0.42, 0.3, 0.75); candle(m, 0.24, 0.74, 0.05, 0.12)
