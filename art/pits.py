"""Pits. pi:<kind> = the hole (walls 2.2 x 2.6 m, 2.6 m deep, the land's hazard at the bottom), pr:<kind> = the broken lip"""
from lib import *
from blocks import tile, side
from land3 import cr, cluster, RS, RS2, V1, V2
from land4 import BS, BS2, LV, LV2, lava
from land5 import BSN, BSN2, PU
from land6 import ice, SN, SN2
from land7 import SA, SA2, MB_, MB2
from land8 import GS, GS2, SG, SG2
CS, CS2 = 0xc0b6bc, 0x7a7286
MODELS = {}; model = reg(MODELS)
W, L, D = 2.2, 2.6, 2.6
def hole(m, c, c2, sd=0, dark=0.35):
    q = rs(sd); fn = lambda V, N: mix(mix(c, c2, 0.5), rgb(c2) * dark, np.clip(-V[:, 1] / D, 0, 1)[:, None])
    for r in range(4):
        h = D / 4; y = -(r + 0.5) * h
        for s in (-1, 1):
            for i in range(3): m.add(side(tile(L / 3, h, 0.05 + 0.07 * q.uniform(), 0.05), -s).at(s * W / 2, y, (i - 1) * L / 3), c, c2, fn=fn, wear=0.7, gr=0.35)
        for i in range(3): m.add(tile(W / 3, h, 0.05 + 0.07 * q.uniform(), 0.05).at((i - 1) * W / 3, y, -L / 2), c, c2, fn=fn, wear=0.7, gr=0.35)
    for z in m.P: z['mn'] = 0.5
    m.add(Geo([(-W / 2, 0, L / 2), (W / 2, 0, L / 2), (W / 2, -D, L / 2), (-W / 2, -D, L / 2)], [(0, 1, 2, 3)]), c2, c2, fn=fn, wear=0)
def pool(m, y, c, c2, lit=0.4, glow=True, n=9):
    V = [(x * W / 2, y + 0.05 * math.sin(x * 5 + z * 7), z * L / 2) for z in np.linspace(-1, 1, n) for x in np.linspace(-1, 1, n)]; F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]
    g = Geo(V, F); fn = lambda V, N=None: mix(c2, c, np.clip(0.5 + 0.6 * np.sin(V[:, 0] * 4 + 1.3 * np.sin(V[:, 2] * 3)) * np.cos(V[:, 2] * 3.4), 0, 1)[:, None]); (m.glow(g, c, c2, lit, fn=fn) if False else m.add(g, c, c2, fn=fn, spec=0.6, wear=0)) if not glow else m.glow(g, c, c2, lit)
def lip(m, c, c2, sd=0, n=15, h=0.13, fn=None):
    q = rs(sd)
    for i in range(n):
        t = i / n * 2 * PI; x = max(-1, min(1, 1.35 * math.cos(t))) * (W / 2 + 0.1); z = max(-1, min(1, 1.35 * math.sin(t))) * (L / 2 + 0.13); g = rock(0.24 + 0.05 * q.uniform(), h * q.uniform(0.7, 1.2), 0.22 + 0.05 * q.uniform(), sd * 20 + i, 7, 1).rot(q.uniform(-0.2, 0.2), q.uniform(0, 6), q.uniform(-0.2, 0.2)).at(x, 0.02, z); m.add(g, c, c2, wear=1) if fn is None else fn(m, g)
    m.danger(-W / 2 - 0.05, W / 2 + 0.05, h + 0.05, L / 2 + 0.14, 0.05, sd=sd)

@model('pi:stakepit', ground=False)
def _(m): hole(m, 0x8a6a4a, 0x4a3828, 1); [m.add(tube([(x, -0.35 - 0.3 * i, -L / 2 + 0.04), (x + 0.1, -0.55 - 0.3 * i, -L / 2 + 0.16), (x + 0.05, -0.9 - 0.3 * i, -L / 2 + 0.1)], [0.05, 0.035, 0.01], 5), WD, WD2) for i, x in enumerate((-0.8, -0.1, 0.6))]
@model('pr:stakepit')
def _(m): lip(m, 0x8a6a4a, 0x5a4430, 1); [m.grass(x, z, 7, 0.25, 0.14, sd=i) for i, (x, z) in enumerate(((-1.2, 0.8), (1.2, -0.6), (-1.15, -1.1), (1.15, 1.1)))]
@model('pi:deeppool', ground=False)
def _(m):
    hole(m, ST, ST2, 2); pool(m, -0.24, 0x58c8d8, 0x1e5a7a, 0.3)
    for x, z in ((-0.6, 0.5), (0.5, -0.4), (0.1, 0.8)): m.add(lathe([(0.01, 0), (0.24, 0), (0.25, 0.02), (0.01, 0.03)], 12).at(x, -0.2, z), 0x5a8a4a, 0x35592f)
@model('pr:deeppool')
def _(m): lip(m, ST, ST2, 2, 15, 0.16)
@model('pi:sw_mudpit', ground=False)
def _(m):
    hole(m, 0x6a5a3a, 0x33291c, 3); pool(m, -0.26, 0xc8b040, 0x6a5a1c, 0.35); q = rs(4)
    for i in range(9): m.glow(sphere(q.uniform(0.07, 0.17), 1).sc(1, 0.6, 1).at(q.uniform(-0.85, 0.85), -0.24, q.uniform(-1, 1)), 0xe8d060, 0x9a8428, 0.3)
    m.add(skull(0.5, tris=260).rot(-0.4, 0.4, 0.2).at(0.4, -0.42, -0.4), BN, BN2)
@model('pr:sw_mudpit')
def _(m): lip(m, 0x7a6a48, 0x40331f, 3); [m.grass(x, z, 8, 0.4, 0.12, 0x5a6a2c, 0xa0b048, i) for i, (x, z) in enumerate(((-1.22, 0.4), (1.22, -0.9), (1.2, 0.9)))]
@model('pi:ck_crack', ground=False)
def _(m):
    hole(m, CS, CS2, 4); from blocks import lgear
    for x, y, z, R in ((-0.5, -0.45, 0.35, 0.62), (0.45, -0.6, -0.3, 0.75), (0.55, -0.35, 0.85, 0.38)): m.add(lgear(R, 11).rot(-PI / 2 + 0.15, 0, 0).at(x, y, z), BR, BR2, spec=0.5)
    m.glow(cube(W, 0.05, L).at(0, -1.0, 0), 0xffc060, 0xc87a28, 0.5)
@model('pr:ck_crack')
def _(m): lip(m, CS, CS2, 4, 15, 0.16)
@model('pi:voidpit', ground=False)
def _(m):
    hole(m, RS, 0x2c1e48, 5); pool(m, -1.0, 0xc890ff, 0x6a3ab0, 0.5); q = rs(5)
    for i in range(9): cr(m, q.uniform(-0.9, 0.9), -1.1, q.uniform(-1.1, 1.0), q.uniform(0.7, 1.35), 0.13, q.uniform(-0.25, 0.25), q.uniform(-0.25, 0.25), V1, V2, i, i % 3 == 0)
@model('pr:voidpit')
def _(m): lip(m, RS, RS2, 5); [cluster(m, x, z, 0.5, 90 + i, n=4) for i, (x, z) in enumerate(((-1.2, 0.9), (1.2, -0.9)))]
@model('pi:kd_lavapit', ground=False)
def _(m):
    hole(m, BS, 0x3a2426, 6, 0.8); pool(m, -0.24, 0xffd060, 0xff5a1a, 0.6)
    for i, (x, z) in enumerate(((-0.55, 0.5), (0.45, -0.5), (0.5, 0.8), (-0.6, -0.7))): m.add(rock(0.28, 0.09, 0.24, i, 7, 1).at(x, -0.2, z), BS, BS2, wear=1)
@model('pr:kd_lavapit')
def _(m): lip(m, BS, BS2, 6, 16, 0.17)
@model('pi:er_acidpit', ground=False)
def _(m):
    hole(m, BSN, 0x241c30, 7); pool(m, -0.4, 0xc8a0f0, 0x5a3a8a, 0.35)
    for i, (x, z, a) in enumerate(((-0.6, 0.3, 0.2), (0.0, -0.5, -0.3), (0.6, 0.35, 0.3))): m.add(tube([(x, -0.6, z), (x + 0.05 * a, -0.2, z), (x + 0.15 * a, 0.1, z + 0.05)], [0.07, 0.055, 0.06], 6), BN, BN2); [m.add(tube([(x + 0.15 * a + k * 0.035, 0.1, z + 0.05), (x + 0.15 * a + k * 0.07, 0.25, z + 0.08), (x + 0.15 * a + k * 0.06, 0.34, z + 0.16)], [0.022, 0.018, 0.006], 4), BN, BN2) for k in (-1.5, -0.5, 0.5, 1.5)]
@model('pr:er_acidpit')
def _(m): lip(m, BSN, BSN2, 7); m.add(skull(0.4, tris=240).rot(0, 0.5, 0).at(-1.15, 0.05, 1.15), BN, BN2)
@model('pi:ak_icepit', ground=False)
def _(m):
    hole(m, 0x9ad0ec, 0x2a5a88, 8, 0.6); q = rs(8)
    for i in range(13): m.add(crystal(q.uniform(0.7, 1.5), 0.15, 5, i, 0.7, 0).rot(q.uniform(-0.15, 0.15), 0, q.uniform(-0.15, 0.15)).at(q.uniform(-0.95, 0.95), -1.15, q.uniform(-1.15, 1.1)), 0xd0f0ff, 0x4a8ab8, spec=0.6, ang=15)
    m.glow(cube(W, 0.05, L).at(0, -1.1, 0), 0x8ad0ff, 0x4a90c8, 0.4)
@model('pr:ak_icepit')
def _(m): lip(m, 0xd8ecfa, 0x8ab8dc, 8, 15, 0.16)
@model('pi:tk_quick', ground=False)
def _(m):
    hole(m, SA, MB2, 9, 0.7); n = 26; R = 9; V = [(0, -1.2, 0)]; F = []
    for r in range(1, R + 1):
        for a in range(n): t = a / n * 2 * PI; k = r / R; x, z = math.cos(t) * k * 1.6, math.sin(t) * k * 1.8; V.append((max(-1.1, min(1.1, x)), -1.2 + 1.08 * k ** 1.4 + 0.05 * math.sin(t * 3 + r * 1.1), max(-1.3, min(1.3, z))))
    for a in range(n): F.append((0, 1 + (a + 1) % n, 1 + a))
    for r in range(R - 1):
        for a in range(n): i = 1 + r * n + a; j = 1 + r * n + (a + 1) % n; F.append((i, j, j + n, i + n))
    m.add(Geo(V, F), SA, SA2, fn=lambda V, N: mix(SA, 0x9a6a3a, np.clip(0.5 + 0.7 * np.sin(np.arctan2(V[:, 2], V[:, 0]) * 3 + np.hypot(V[:, 0], V[:, 2]) * 7.7), 0, 1)[:, None]), wear=0.2)
    m.add(skull(0.6, tris=300).rot(-0.5, 0.3, 0.2).at(0.35, -0.85, -0.4), BN, BN2); [rib(m, [(-0.7 + k * 0.2, -0.75, 0.2), (-0.72 + k * 0.2, -0.3, 0.3), (-0.5 + k * 0.2, -0.05, 0.45)], 0.04) for k in range(3)]
@model('pr:tk_quick')
def _(m): lip(m, SA, MB2, 9, 15, 0.12)
@model('pi:yv_crater', ground=False)
def _(m):
    hole(m, GS, 0x2a2c50, 10, 0.6); pool(m, -0.75, 0xffe8a0, 0x5a5ac8, 0.6); m.add(rock(0.6, 0.55, 0.55, 5, 11, 2).at(0.05, -0.55, 0), 0x4a4a66, 0x2a2a42, wear=1)
    for i in range(6): a = i * 1.05; m.glow(prism([(0, 0.3), (-0.06, 0), (0, -0.28), (0.06, 0.0)], 0.06, 0).rot(-0.5, a, 0.2).at(0.05 + math.sin(a) * 0.5, -0.4, math.cos(a) * 0.46), SG, SG2, 1.5)
@model('pr:yv_crater')
def _(m): lip(m, GS, GS2, 10, 15, 0.16)
