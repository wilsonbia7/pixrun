"""roadside of HARABE ORMANI and ZEHİRLİ BATAKLIK"""
from deco import *
MODELS = {}; model = reg(MODELS)
LF, LF2 = 0x6a8a3a, 0x24482e

def mushtree(m, H, R, c, c2, sd, lite=False, bend=0.5, small=2):
    q = rs(sd); s = H / 7.0; P = trunk(m, [(0, -0.2, 0), (bend * 0.5, H * 0.3, 0.1), (bend * 0.7, H * 0.6, -0.1), (bend, H * 0.86, 0)], [0.42 * s, 0.34 * s, 0.3 * s, 0.4 * s], 0xd8c4a0, 0x8a7458, 9 if lite else 12, sd, 3 if lite else 4, 0 if lite else 5, spread=2.2, bark=0.07); t = P[-1]; seg = 16 if lite else 26
    if not lite:
        g = lathe([(0.34 * s, 0.1), (0.62 * s, -0.12), (0.72 * s, -0.3), (0.6 * s, -0.22), (0.36 * s, -0.02)], 18, lambda A, y: 1 + 0.12 * np.sin(A * 6) * (y < -0.1), cap=False).at(t[0] * 0.95, H * 0.72, 0); m.add(g, 0xe8d8b8, 0xa89070, gr=0.2, ang=70); m.add(g.copy().flip(), 0xa89070, 0x7a6448, gr=0.2, ang=70)
    def wob(A, y): return 1 + 0.045 * np.sin(A * 3 + sd) + 0.03 * np.sin(A * 7 + sd * 2)
    under = [(0.3 * s, 0.02), (R * 0.45, 0.04), (R * 0.8, -0.12 * s), (R * 0.97, -0.34 * s)]; top = [(R * 1.02, -0.36 * s), (R * 1.03, -0.22 * s), (R * 0.94, 0.12 * s), (R * 0.76, 0.52 * s), (R * 0.5, 0.86 * s), (R * 0.22, 1.05 * s), (0.02, 1.1 * s)]
    ga = lathe([(0.02, 0.02)] + under, seg, lambda A, y: wob(A, y) , cap=False).at(t[0], t[1], t[2]); ga = ga if ga.vnor()[len(ga.V) // 2][1] < 0 else ga.flip()
    m.add(ga, 0xf0dcb0, None, fn=lambda V, N: mix(0xc89a70, 0xf4e2bc, (0.5 + 0.5 * np.sin(np.arctan2(V[:, 0] - t[0], V[:, 2] - t[2]) * seg / 2))[:, None]) * np.clip(0.55 + 0.45 * np.hypot(V[:, 0] - t[0], V[:, 2] - t[2]) / R, 0, 1)[:, None], wear=0, ang=60)
    gt = lathe(top, seg, wob, cap=False).at(t[0], t[1], t[2]); gt = gt if gt.vnor()[-1][1] > 0 else gt.flip(); gt.rough(0.05 * s, 1.2, sd)
    m.add(gt, c, None, fn=lambda V, N: mix(c2, c, np.clip((V[:, 1] - t[1] + 0.35 * s) / (1.3 * s), 0, 1)[:, None] * 0.85 + 0.2 * fbm(V, 1.5, sd)[:, None]), gr=0.25, wear=0.25, spec=0.12, ang=70)
    for i in range(6 if lite else 13):   # warts on the cap
        a, k = q.uniform(0, 6.3), q.uniform(0.15, 0.85); y = np.interp(k * R, [p[0] for p in top[::-1]], [p[1] for p in top[::-1]]); r = s * q.uniform(0.09, 0.2); m.add(sphere(r, 1).sc(1, 0.4, 1).at(t[0] + math.sin(a) * k * R, t[1] + y + 0.02, t[2] + math.cos(a) * k * R), 0xf0e0c0, 0xc8b090, wear=0.1)
    if not lite:
        for i in range(8): a = i / 8 * 6.283 + 0.3; k = R * q.uniform(0.5, 0.8); y = t[1] - 0.1 * s; l = q.uniform(0.3, 0.9) * s; X, Z = t[0] + math.sin(a) * k, math.cos(a) * k; m.add(tube([(X, y, Z), (X + 0.03, y - l * 0.5, Z), (X, y - l, Z)], 0.012, 4, False), 0x8a7a58, wear=0); m.glow(sphere(0.045 * s, 1).at(X, y - l, Z), 0xffc868, 0xffa040, lit=0.35)
        for i in range(small): a = q.uniform(0, 6.3); shroom(m, math.cos(a) * 0.75 * s, 0, math.sin(a) * 0.75 * s, q.uniform(1.0, 1.7) * s, c, c2, sd=i + sd)
        for i in range(3): m.grass(math.cos(i * 2.1) * 0.8, math.sin(i * 2.1) * 0.7, 10, 0.5, 0.25, sd=i + sd)

@model('prop:mush1', reach=2.0)
def _(m): mushtree(m, 7.0, 2.7, 0xc85a3a, 0x7a2a2c, 1, bend=0.7)
@model('prop:mush2', reach=2.0)
def _(m): mushtree(m, 7.4, 2.9, 0x5a5aa0, 0x2c2a5c, 2, bend=-0.4)
@model('prop:mush3', reach=2.0)
def _(m): mushtree(m, 6.0, 2.3, 0xd89a48, 0x8a4a24, 3, bend=0.3, small=3)
@model('prop:bigm1', reach=4)
def _(m): mushtree(m, 22.0, 8.0, 0xb0583e, 0x6a2c30, 4, True, 2.0)
@model('prop:bigm2', reach=4)
def _(m): mushtree(m, 25.0, 9.0, 0x5c5c94, 0x2e2e58, 5, True, -1.6)

@model('prop:palm1', reach=1.6)
def _(m):   # a tree fern: a scaled trunk under a wheel of feathered fronds
    P = trunk(m, [(0, -0.1, 0), (0.5, 2.2, 0), (1.4, 4.3, 0.1), (2.3, 5.7, 0)], [0.24, 0.17, 0.15, 0.17], 0x7a5a3c, 0x4a3424, 8, 3, 5, 4, bark=0.05); t = P[-1]
    for i in range(1, len(P) - 1): m.add(tube([P[i], P[i] + (P[i + 1] - P[i]) * 0.3], [0.21 - 0.004 * i, 0.16], 8, False), 0x8a6a48, 0x4a3424, wear=0.8)
    for i in range(11):
        a = i / 11 * 6.283 + 0.2 * math.sin(i * 5); L = 2.3 + 0.35 * math.sin(i * 7); d = np.array([math.cos(a), 0, math.sin(a)]); e = np.array([-d[2], 0, d[0]]); V, F = [], []; up = 0.75 if i % 2 else 0.35; n = 7
        for k in range(n + 1):
            u = k / n; p = t + d * L * u * (1 - 0.12 * u) + UP * (up * math.sin(u * 2.2) * 1.0 - 1.15 * u * u); w = 0.42 * math.sin(PI * min(1, u * 0.93 + 0.07)) ** 0.7 + 0.01; V += [p - e * w - UP * w * 0.45 + d * 0.16, p, p + e * w - UP * w * 0.45 + d * 0.16]
        for k in range(n):
            o = k * 3
            for A in ([o, o + 1, o + 4], [o + 1, o + 2, o + 5], [o, o + 4, o + 3], [o + 1, o + 5, o + 4]): F += [A, A[::-1]]
        m.add(Geo(V, F), 0x7aa040, fn=lambda V, N, t=t: mix(0x2c5a2c, 0x9ab84c, np.clip(np.linalg.norm(V - t, axis=1) / 2.6, 0, 1)[:, None]), gr=0.3, wear=0, ang=30)
    for i in range(5): a = i * 1.257; m.add(sphere(0.12, 1).at(t[0] + 0.2 * math.cos(a), t[1] - 0.16, t[2] + 0.2 * math.sin(a)), 0xc87838, 0x7a4024)

@model('prop:fern')
def _(m):
    q = rs(2)
    for i in range(9):
        a = i / 9 * 6.283 + q.uniform(-0.2, 0.2); L = q.uniform(0.7, 1.05); d = np.array([math.cos(a), 0, math.sin(a)]); e = np.array([-d[2], 0, d[0]]); V, F = [], []
        for k in range(6): u = k / 5; p = d * L * u + UP * (0.75 * math.sin(u * 2.3) * L * 0.8); w = 0.15 * math.sin(PI * min(1, u * 0.9 + 0.1)) + 0.004; V += [p - e * w, p + UP * 0.03, p + e * w]
        for k in range(5):
            o = k * 3
            for A in ([o, o + 1, o + 4, o + 3], [o + 1, o + 2, o + 5, o + 4]): F += [A, A[::-1]]
        m.add(Geo(V, F), 0x6a9038, fn=lambda V, N: mix(0x1e4628, 0x9cbc50, np.clip(np.hypot(V[:, 0], V[:, 2]) * 0.7 + V[:, 1] * 0.5, 0, 1)[:, None]), wear=0, gr=0.3, ang=30)

@model('prop:bulbs')
def _(m):   # lantern flowers: heavy buds hang from bowed stalks
    q = rs(4)
    for i in range(5):
        a = i / 5 * 6.283; h = q.uniform(1.1, 1.95); d = np.array([math.cos(a), 0, math.sin(a)]); P = spline([d * 0.06, d * 0.14 + UP * h * 0.6, d * 0.3 + UP * h, d * 0.48 + UP * h * 0.9], 3); m.add(tube(P, [0.035, 0.025, 0.02], 5), 0x5a7a3a, 0x2c4a28, wear=0.1); e = P[-1]
        m.glow(lathe([(0.01, -0.2), (0.07, -0.17), (0.095, -0.08), (0.05, 0.0), (0.01, 0.02)], 8).at(*e), 0xffb860, 0xff8a3c, lit=0.5); m.add(lathe([(0.1, -0.09), (0.09, 0.0), (0.03, 0.06), (0.005, 0.07)], 8, lambda A, y: 1 + 0.25 * np.sin(A * 4) * (y < -0.05), cap=False).at(*e), 0x8a4a5c, 0x4a2438, wear=0.2, ang=70)
    m.grass(0, 0, 18, 0.45, 0.32, sd=3)

@model('prop:mossrock')
def _(m): stones(m, [(0, 0.2, 0, 0.95, 0.72, 0.8), (1.0, 0.08, 0.35, 0.5, 0.4, 0.45), (-0.85, 0.05, 0.45, 0.4, 0.3, 0.4)], moss=(MS, MS2), sub=2); m.grass(0.4, 0.75, 12, 0.35, 0.25, sd=1); m.grass(-0.5, 0.8, 10, 0.3, 0.2, sd=2); shroom(m, 0.72, 0.38, 0.5, 0.7, sd=3)

@model('prop:spiky')
def _(m):   # a totem of the old forest folk, grown over
    m.log((0, -0.1, 0), (0.04, 2.7, 0), [0.24, 0.2], BK, BK2, sd=2, seg=10); g = remesh([cube(0.46, 0.7, 0.4, 0.1).at(0.02, 2.45, 0.05), cube(0.16, 0.3, 0.2, 0.05).at(0.02, 2.4, 0.3), cube(0.44, 0.12, 0.16, 0.04).at(0.02, 2.66, 0.24)], 0.045, 2, 420); m.add(g, 0x8a6a48, 0x5a4028, gr=0.35, f=(7, 2, 7), wear=0.8)
    for s in (-1, 1): m.glow(sphere(0.045, 1).at(0.02 + s * 0.13, 2.54, 0.27), 0xffc060, lit=0.5); m.add(tube(spline([(0.02 + s * 0.2, 2.75, 0), (0.02 + s * 0.45, 2.95, 0), (0.02 + s * 0.5, 3.3, 0.05)], 3), [0.07, 0.05, 0.01], 6), BN, BN2, wear=0.4)
    for i, y in enumerate((0.8, 1.35, 1.9)): m.add(rope([(0.25 * math.cos(a), y + 0.05 * math.sin(a * 2), 0.25 * math.sin(a)) for a in np.linspace(0, 6.283, 11)], 0.03, 5, 26), 0xb03a2a if i == 1 else 0xc8a878, 0x6a4a30)
    m.add(cloth(0.3, 0.75, 4, 5, 0.03, 1.2, 0.2, 2).at(0.02, 1.86, 0.27), 0xa83a2c, 0x5c1c1c, ang=60); m.moss(tube(line((0, 0, 0), (0.02, 1.2, 0), 6), 0.27, 10), noise=0.35, up=-0.4, tris=110); m.grass(0, 0.15, 20, 0.4, 0.4, sd=5)

@model('prop:flower')
def _(m):
    q = rs(6)
    for i in range(7):
        a = q.uniform(0, 6.3); r = q.uniform(0.05, 0.42); h = q.uniform(0.7, 1.7); X, Z = math.cos(a) * r, math.sin(a) * r; m.add(tube([(X * 0.4, 0, Z * 0.4), (X * 0.8, h * 0.6, Z * 0.8), (X, h, Z)], [0.022, 0.014], 4), 0x4a7a34, 0x2a4a24, wear=0); c = (0xe87a5a, 0xf0c060, 0xb870c0)[i % 3]; V, F = [(X, h, Z)], []
        for k in range(6): t = k / 6 * 6.283; V += [(X + 0.11 * math.cos(t - 0.35), h + 0.05, Z + 0.11 * math.sin(t - 0.35)), (X + 0.21 * math.cos(t), h + 0.02, Z + 0.21 * math.sin(t)), (X + 0.11 * math.cos(t + 0.35), h + 0.05, Z + 0.11 * math.sin(t + 0.35))]; o = 1 + k * 3; F += [[0, o, o + 1, o + 2], [o + 2, o + 1, o, 0]]
        m.add(Geo(V, F), c, mix(c, 0x401020, 0.4), wear=0, ang=25); m.add(sphere(0.05, 1).at(X, h + 0.04, Z), 0xffe08a, wear=0)
    m.grass(0, 0, 26, 0.6, 0.5, sd=8)

@model('prop:crystalS')
def _(m):
    for x, z, h, r, a, b in ((0, 0, 1.15, 0.2, 0.06, 0.05), (0.28, 0.1, 0.72, 0.14, -0.35, 0.1), (-0.25, 0.08, 0.6, 0.12, 0.4, -0.2), (0.05, 0.3, 0.45, 0.1, 0.05, -0.5)): m.add(crystal(h, r, 6, int(h * 50)).rot(b, 0, a).at(x, 0, z), 0xf0b870, 0xa86a40, spec=0.7, wear=0.7, fn=lambda V, N, h=h: mix(0x7a4a34, 0xffdca0, np.clip(V[:, 1] / h, 0, 1)[:, None]))
    stones(m, [(0, -0.02, 0.05, 0.5, 0.16, 0.4)], 0x7a7468, 0x4a463e, sub=1)

@model('prop:brazier')
def _(m):   # three bent legs carry a hammered bowl; the fire itself is drawn by the game
    for i in range(3): a = i / 3 * 6.283 + 0.5; d = np.array([math.cos(a), 0, math.sin(a)]); m.add(tube(spline([d * 0.62, d * 0.36 + UP * 0.6, d * 0.2 + UP * 1.0, d * 0.42 + UP * 1.5], 3), [0.05, 0.045, 0.04, 0.05], 6), IR, IR2, spec=0.4); m.add(sphere(0.07, 1).at(*(d * 0.44 + UP * 1.55)), GD2, 0x7a5020, spec=0.6)
    m.add(lathe([(0.02, 1.12), (0.22, 1.14), (0.44, 1.32), (0.56, 1.56), (0.6, 1.62), (0.55, 1.62), (0.4, 1.42), (0.02, 1.34)], 16), BR, BR2, spec=0.5, gr=0.3, f=(8, 8, 8), wear=0.7); m.add(torus(0.2, 0.03, 14, 5).rot(PI / 2).at(0, 0.92, 0), IR, IR2, spec=0.4)
    for i in range(7): a = i * 0.9; m.add(rock(0.11, 0.08, 0.1, i, 5, 1).at(0.24 * math.cos(a), 1.5, 0.24 * math.sin(a)), 0x3a2a28, 0x1c1418); 
    m.glow(lathe([(0.01, 1.49), (0.36, 1.48), (0.3, 1.44), (0.01, 1.44)], 12), 0xff8a3a, 0xd84818, lit=0.9)

@model('prop:pillar')
def _(m):
    fl = lambda A, y: 1 - 0.06 * np.abs(np.sin(A * 6)) ** 0.7
    m.add(block(1.5, 0.36, 1.5, 1, 0.06).at(0, 0.16, 0), 0xb0a890, 0x767060, wear=0.9); m.add(lathe([(0.02, 0.3), (0.66, 0.3), (0.7, 0.4), (0.6, 0.5), (0.02, 0.5)], 20), 0xb0a890, 0x767060, wear=0.9)
    y = 0.5
    for i, h in enumerate((1.1, 1.0, 0.95)): m.add(lathe([(0.02, 0), (0.5, 0), (0.53, 0.05)] + [(0.52, v) for v in np.linspace(0.2, h - 0.2, 3)] + [(0.53, h - 0.05), (0.5, h), (0.02, h)], 26, fl).rough(0.03, 3, i).rot(0, i * 0.7, 0.02 * (i - 1)).at(0.03 * i, y, 0.02 * i), 0xb0a890, 0x767060, gr=0.26, wear=0.8); y += h
    g = rock(0.55, 0.32, 0.5, 5, 9, 2).at(0.05, y + 0.1, 0); m.add(g, 0xa8a088, 0x6e685a, wear=0.8); m.moss(g, MS, MS2, 0.06, 0.8, tris=120); m.moss(tube(line((0, 0.5, 0), (0.03, 2.2, 0), 7), 0.56, 14), noise=0.3, up=-0.3, tris=150)
    P = spline([(0.55, 0.0, 0.3), (0.1, 1.0, 0.58), (-0.5, 1.9, 0.2), (-0.1, 2.8, -0.5), (0.5, 3.4, 0.05)], 5); m.add(tube(P, [0.06, 0.045, 0.02], 5), 0x5a4a30, 0x3a2c1c); m.add(join([leafset(5, p, (0.1, 0.1, 0.1), 0.24, i, 0.4) for i, p in enumerate(P[2::2])]), 0x7a9a40, 0x3a5e28, wear=0, ang=30)
    stones(m, [(1.05, 0.08, 0.3, 0.32, 0.22, 0.28), (0.8, 0.05, -0.6, 0.24, 0.16, 0.24)], 0xa8a088, 0x6e685a); m.grass(-0.7, 0.6, 14, 0.4, 0.3, sd=1)

@model('prop:ruin')
def _(m):   # the corner of a fallen house with its arched window
    bricks(m, 1.9, 3.0, 0.42, 0xb0a48c, 0x6e6656, 0.44, 0.25, lambda x: 2.7 - 1.0 * (x + 0.95) + 0.3 * math.sin(x * 9), 3)
    m.P[-1]['g'] = m.P[-1]['g']; G = join([p['g'] for p in m.P]); m.moss(G, MS, MS2, 0.05, 0.5, 0.5, 3, 260)
    for i in range(5): m.add(block(0.4, 0.24, 0.3, i + 40, 0.04).rot(0, i, 0.2 * i).at(0.5 + 0.14 * i, 0.1, 0.5 + 0.12 * math.sin(i * 3)), 0xb0a48c, 0x6e6656, wear=0.8)
    P = spline([(-0.9, 0, 0.3), (-0.6, 1.0, 0.28), (-0.2, 1.6, 0.27), (-0.5, 2.4, 0.26)], 5); m.add(tube(P, [0.06, 0.04, 0.02], 5), 0x5a4a30, 0x3a2c1c); m.add(join([leafset(6, p, (0.14, 0.14, 0.06), 0.26, i, 0.4) for i, p in enumerate(P[1::2])]), 0x7a9a40, 0x3a5e28, wear=0, ang=30); m.grass(0.2, 0.5, 18, 0.45, 0.5, sd=4)

@model('prop:chest')
def _(m):   # an old travel chest, half open and empty: only dressing, the ones worth hitting stand on the road
    for i in range(3): m.plank((-0.36, 0.12 + i * 0.16, 0.3), (0.62, 0.12 + i * 0.16, 0.3), 0.155, 0.05, WD, WD2, i)
    m.add(cube(0.98, 0.46, 0.56, 0.02).at(0.13, 0.27, 0), WD2, BK2, gr=0.3, f=(2, 8, 8)); m.add(lathe([(0.02, -0.5), (0.3, -0.5), (0.31, 0), (0.3, 0.5), (0.02, 0.5)], 14).rot(0, 0, PI / 2).sc(1, 0.6, 1).rot(-0.9).at(0.13, 0.72, -0.24), WD, WD2, gr=0.35, f=(2, 9, 9), wear=0.7)
    for x in (-0.25, 0.5): m.add(cube(0.08, 0.5, 0.62, 0.015).at(x, 0.27, 0.01), IR, IR2, spec=0.4)
    m.grass(-0.35, 0.35, 10, 0.3, 0.2, sd=1); m.grass(0.7, 0.3, 10, 0.3, 0.2, sd=2)

@model('prop:dlantern')
def _(m):
    m.log((0, -0.1, 0), (0.04, 2.25, 0), [0.1, 0.075], WD, WD2, sd=1, seg=8); m.log((-0.12, 2.1, 0), (0.72, 2.24, 0), [0.055, 0.045], WD, WD2, sd=2, seg=7); m.add(chain([(0.5, 2.2, 0), (0.5, 1.98, 0)], 0.09, 0.014, 7, 4), IR, IR2, spec=0.4)
    m.add(lathe([(0.02, 1.98), (0.06, 1.95), (0.19, 1.84), (0.2, 1.81), (0.02, 1.81)], 6).at(0.5), IR, IR2, spec=0.4); m.add(lathe([(0.02, 1.4), (0.15, 1.4), (0.16, 1.45), (0.02, 1.46)], 6).at(0.5), IR, IR2, spec=0.4); m.glow(lathe([(0.01, 1.47), (0.11, 1.48), (0.13, 1.64), (0.1, 1.79), (0.01, 1.8)], 8).at(0.5), 0xffc060, 0xff9a3a, lit=0.9)
    for i in range(6): a = i / 6 * 6.283; m.add(tube([(0.5 + 0.155 * math.sin(a), 1.43, 0.155 * math.cos(a)), (0.5 + 0.165 * math.sin(a), 1.82, 0.165 * math.cos(a))], 0.012, 4), IR2, spec=0.4)
    stones(m, [(0.1, 0.02, 0.1, 0.26, 0.18, 0.24)], moss=(MS, MS2)); m.grass(-0.1, 0.1, 12, 0.35, 0.25, sd=2)

@model('prop:dsign')
def _(m): m.log((0, -0.1, 0), (0.0, 1.95, 0), [0.075, 0.06], WD, WD2, sd=4, seg=8); m.plank((-0.02, 1.62, 0.09), (0.88, 1.7, 0.09), 0.26, 0.05, WD, WD2, 1, spike=True); m.plank((0.3, 1.26, 0.09), (-0.1, 1.24, 0.09), 0.2, 0.05, WD2, BK2, 2); m.grass(0, 0.1, 12, 0.35, 0.2, sd=2)

# ---- swamp ----
SM, SM2 = 0x7a8a48, 0x3a4c30
def drape(m, L, sd=0, c=0x8a9a5c, c2=0x4a5c3a):   # hanging moss
    q = rs(sd); G = []
    for x, y, z in L:
        for k in range(2): l = q.uniform(0.5, 1.5); dx, dz = q.uniform(-0.2, 0.2, 2); w = q.uniform(0.05, 0.11); V = [(x + dx - w, y, z + dz), (x + dx + w, y, z + dz), (x + dx + w * 1.1, y - l * 0.5, z + dz + 0.03), (x + dx - w * 0.9, y - l * 0.5, z + dz + 0.03), (x + dx, y - l, z + dz)]; G.append(Geo(V, [[0, 1, 2, 3], [3, 2, 1, 0], [3, 2, 4], [4, 2, 3]]))
    m.add(join(G), c, c2, gr=0.4, wear=0, ang=40)

def swtree(m, P, r, limbs, sd, leaf=True, knees=3):
    T = trunk(m, P, r, 0x6a6250, 0x34302a, 9, sd, 4, 6, spread=2.6, bark=0.16); L = []
    for (k, a, l, h) in limbs:
        b = T[min(len(T) - 1, int(k * (len(T) - 1)))]; d = np.array([math.cos(a), 0, math.sin(a)]); Q = spline([b, b + d * l * 0.45 + UP * h * 0.7, b + d * l * 0.8 + UP * h * 0.8, b + d * l + UP * h * 0.65], 3); m.add(tube(Q, [r[0] * 0.5, r[0] * 0.3, r[0] * 0.08], 6, prof=lambda t, A: 1 + 0.12 * np.sin(A * 3 + t * 9)), 0x6a6250, 0x34302a, gr=0.35, wear=0.6); L += [Q[-1], Q[-3], Q[len(Q) // 2]]
        if leaf: crown(m, Q[-1] + UP * 0.1, (0.75, 0.42, 0.75), SM, SM2, sd + int(a * 9), 26, 0.34, 1, hang=0.4)
    drape(m, L, sd)
    for i in range(knees): a = i * 2.4 + sd; m.add(tube([(math.cos(a) * 1.1, -0.1, math.sin(a) * 1.1), (math.cos(a) * 1.05, 0.4 + 0.15 * (i % 2), math.sin(a) * 1.05)], [0.13, 0.03], 6), 0x6a6250, 0x34302a, wear=0.7)

@model('prop:swp_tree1', reach=1.6)
def _(m): swtree(m, [(0, -0.1, 0), (0.25, 1.4, 0), (-0.1, 2.7, 0.1), (0.2, 3.7, 0)], [0.3, 0.22, 0.12, 0.05], [(0.55, 0.3, 1.5, 0.9), (0.7, 2.6, 1.6, 0.8), (0.85, 4.4, 1.3, 0.7), (1.0, 1.4, 0.8, 0.7)], 1)
@model('prop:swp_tree2', reach=1.6)
def _(m): swtree(m, [(0, -0.1, 0), (-0.4, 1.5, 0), (0.3, 3.0, 0.1), (0.8, 4.2, 0)], [0.28, 0.2, 0.12, 0.05], [(0.5, 3.4, 1.0, 0.7), (0.75, 0.2, 1.3, 0.6), (1.0, 1.9, 1.2, 0.6)], 2)
@model('prop:swp_tree3', reach=1.6)
def _(m): swtree(m, [(0, -0.1, 0), (0.3, 1.9, 0.1), (0.1, 3.6, 0), (0.3, 5.0, 0)], [0.36, 0.26, 0.16, 0.06], [(0.45, 0.0, 1.9, 0.9), (0.6, 2.1, 1.8, 0.9), (0.75, 4.2, 1.7, 0.8), (0.95, 5.4, 1.3, 0.8), (1.0, 1.0, 1.0, 0.8)], 3)

@model('prop:swp_cypress', reach=2.0)
def _(m):
    P = trunk(m, [(0, -0.1, 0), (0.1, 2.5, 0), (-0.05, 5.0, 0), (0, 6.6, 0)], [0.42, 0.24, 0.14, 0.05], 0x6a6250, 0x302c26, 8, 4, 3, 6, spread=2.4, bark=0.16); L = []
    for i, (y, a, l) in enumerate(((3.4, 0.4, 1.9), (4.0, 2.5, 1.9), (4.6, 4.5, 1.7), (5.3, 1.3, 1.4), (5.8, 3.6, 1.2))):
        d = np.array([math.cos(a), 0, math.sin(a)]); e = d * l + UP * (y + 0.35); m.add(tube([UP * y, d * l * 0.5 + UP * (y + 0.3), e], [0.09, 0.03], 5), 0x6a6250, 0x302c26); crown(m, e, (0.95, 0.3, 0.95), 0x5e7a4a, 0x243a2e, i, 20, 0.4, 1, hang=0.4); L += [e, d * l * 0.6 + UP * (y + 0.2)]
    crown(m, (0, 6.7, 0), (0.9, 0.55, 0.9), 0x5e7a4a, 0x243a2e, 9, 24, 0.4, 1); drape(m, L, 5)

@model('prop:swp_hut', reach=1.6)
def _(m):   # the healer's hut on four crooked stilts
    for x, z in ((-0.95, -0.85), (0.95, -0.85), (-0.95, 0.85), (0.95, 0.85)): m.log((x * 1.15, -0.1, z * 1.15), (x, 1.5, z), 0.1, 0x6a5a48, 0x3a3028, sd=int(x * 9 + z * 5) + 20, seg=7)
    for i in range(7): m.plank((-1.35, 1.52, -1.05 + i * 0.35), (1.35, 1.52, -1.05 + i * 0.35), 0.33, 0.08, 0x7a6248, 0x4a3828, i, (0, 1, 0))
    for i in range(6): m.plank((-0.95 + i * 0.38, 1.56, 0.86), (-0.95 + i * 0.38, 2.95, 0.86), 0.36, 0.07, 0x7a6248, 0x4a3828, i + 9) if i != 3 else None
    for s in (-1, 1): m.add(cube(0.08, 1.4, 1.75, 0.02).at(s * 1.05, 2.25, 0), 0x6e583e, 0x40301f, gr=0.35, f=(7, 1.5, 7), wear=0.6)
    m.add(cube(2.1, 1.4, 0.08, 0.02).at(0, 2.25, -0.86), 0x6e583e, 0x40301f, gr=0.35, f=(7, 1.5, 7)); m.glow(cube(0.34, 1.15, 0.04, 0).at(0.19, 2.15, 0.84), 0xffb050, 0xd87828, lit=0.9)
    for s in (-1, 1): m.add(cube(2.9, 0.16, 1.65, 0.05, 1, 0.4).rough(0.06, 3, s + 2).rot(s * 0.78).at(0, 3.45, s * 0.62), 0x9a8a50, 0x5a5230, gr=0.5, f=(9, 2, 2), wear=0.6)
    m.add(rock(1.4, 0.16, 0.2, 3, 5, 1).at(0, 4.02, 0), SM, SM2); m.log((0.7, 3.4, -0.3), (0.75, 4.5, -0.3), 0.12, 0x5a5650, 0x34322e, sd=9, seg=8); drape(m, [(x, 3.05, 1.22) for x in np.linspace(-1.2, 1.2, 6)], 2)
    for i in range(5): m.plank((-0.3, 0.2 + i * 0.28, 1.65 - i * 0.12), (0.5, 0.2 + i * 0.28, 1.65 - i * 0.12), 0.1, 0.05, WD, WD2, i + 30)
    m.add(skull(0.34, tris=260).at(-0.6, 2.62, 0.95), BN, BN2, wear=0.4)

@model('prop:swp_lamp')
def _(m):
    P = spline([(0, -0.1, 0), (-0.12, 1.5, 0), (0.1, 2.7, 0), (0.62, 3.1, 0), (0.95, 2.85, 0)], 4); m.add(tube(P, [0.13, 0.1, 0.07, 0.04], 7, prof=lambda t, A: 1 + 0.15 * np.sin(A * 3 + t * 8)), 0x6a5a48, 0x34302a, gr=0.35, wear=0.7); m.add(rope([(0.93, 2.87, 0), (0.93, 2.55, 0)], 0.02, 4), 0xc8a878)
    m.add(lathe([(0.02, 2.56), (0.07, 2.53), (0.2, 2.4), (0.21, 2.36), (0.02, 2.37)], 7).at(0.93), 0x5a6a4a, 0x34402e, spec=0.2); m.glow(lathe([(0.01, 1.98), (0.09, 2.0), (0.15, 2.14), (0.13, 2.3), (0.01, 2.36)], 9).at(0.93), 0xffd070, 0xf0a040, lit=0.9)
    for i in range(5): a = i / 5 * 6.283; m.add(tube([(0.93 + 0.08 * math.cos(a), 1.97, 0.08 * math.sin(a)), (0.93 + 0.18 * math.cos(a), 2.15, 0.18 * math.sin(a)), (0.93 + 0.16 * math.cos(a), 2.36, 0.16 * math.sin(a))], 0.012, 4), 0x4a3a28)
    m.add(rope([(0.16 * math.cos(a), 1.2 + 0.03 * math.sin(3 * a), 0.16 * math.sin(a) - 0.0) for a in np.linspace(0, 6.283, 10)], 0.03, 5).at(-0.1), 0xa83a2c, 0x5c1c1c); drape(m, [(0.4, 2.98, 0), (0.7, 3.0, 0)], 3); stones(m, [(0.05, 0, 0.1, 0.3, 0.2, 0.3)], 0x6a6a5c, 0x3c3e36, (SM, SM2))

@model('prop:swp_reeds')
def _(m):
    m.grass(0, 0, 60, 1.75, 0.6, 0x5a7040, 0xa8b060, 1); q = rs(3)
    for i in range(9): a, r = q.uniform(0, 6.3), q.uniform(0.1, 0.6); h = q.uniform(1.2, 1.95); X, Z = math.cos(a) * r, math.sin(a) * r; m.add(tube([(X, 0, Z), (X * 1.15, h, Z * 1.15)], 0.014, 4, False), 0x8a8a50, wear=0); m.add(tube([(X * 1.12, h - 0.26, Z * 1.12), (X * 1.13, h - 0.24, Z * 1.13), (X * 1.15, h - 0.03, Z * 1.15), (X * 1.15, h, Z * 1.15)], [0.02, 0.045, 0.045, 0.01], 6), 0x7a4a2c, 0x4a2c1c, gr=0.3)

@model('prop:swp_shroom')
def _(m):
    for x, z, s, i in ((0, 0, 6.0, 1), (0.75, 0.4, 3.6, 2), (-0.6, 0.45, 2.8, 3), (0.3, 0.9, 2.0, 4)): shroom(m, x, 0, z, s, 0x9a5a8a if i & 1 else 0xb8864a, 0x4a2a50 if i & 1 else 0x6a4424, sd=i)
    q = rs(1)
    for i in range(12): a = q.uniform(0, 6.3); m.add(sphere(q.uniform(0.04, 0.09), 1).sc(1, 0.4, 1).at(0.0 + 0.85 * math.cos(a) * q.uniform(0.3, 1), 2.28 + q.uniform(-0.1, 0.1), 0.85 * math.sin(a) * q.uniform(0.3, 1)), 0xf0e0c8, wear=0)
    m.grass(0, 0.2, 24, 0.5, 0.9, 0x4a6a3a, 0x8a9a50, 5)

@model('prop:swp_chime')
def _(m):   # bone and shell chimes under a crossbar
    m.log((-0.5, -0.1, 0), (-0.42, 2.4, 0), 0.06, 0x6a5a48, 0x3a3028, sd=1, seg=7); m.log((0.5, -0.1, 0), (0.42, 2.4, 0), 0.06, 0x6a5a48, 0x3a3028, sd=2, seg=7); m.log((-0.62, 2.32, 0), (0.62, 2.36, 0), 0.05, 0x6a5a48, 0x3a3028, sd=3, seg=7)
    for i in range(6): x = -0.34 + i * 0.136; l = 0.35 + 0.18 * (i % 3); m.add(tube([(x, 2.32, 0), (x, 2.32 - l, 0)], 0.008, 4, False), 0xc8b890, wear=0); m.add(tube([(x, 2.32 - l, 0), (x, 2.27 - l, 0), (x, 2.02 - l, 0), (x, 1.98 - l, 0)], [0.03, 0.022, 0.02, 0.032], 6), BN, BN2, wear=0.4) if i % 2 else m.add(crystal(0.26, 0.05, 5, i, bev=0).rot(PI).at(x, 2.32 - l, 0), 0xb8a0c8, 0x7a5a8a, spec=0.5)
    m.add(skull(0.26, tris=220).at(0, 2.38, 0.02), BN, BN2, wear=0.4); m.grass(-0.4, 0, 9, 0.3, 0.16, sd=1); m.grass(0.45, 0, 9, 0.3, 0.16, sd=2)

@model('prop:swp_boat')
def _(m):
    V, F = [], []; n = 9
    for i in range(n): u = i / (n - 1) * 2 - 1; w = 0.55 * (1 - abs(u) ** 2.6) + 0.02; h = 0.42 + 0.3 * u * u; z = u * 1.6; b = 0.05 + 0.32 * abs(u) ** 3; V += [(-w, h, z), (-w * 0.72, b + 0.1, z), (0, b, z), (w * 0.72, b + 0.1, z), (w, h, z)]
    for i in range(n - 1):
        for k in range(4): o = i * 5 + k; A = [o, o + 1, o + 6, o + 5]; F += [A, A[::-1]]
    g = Geo(V, F).rot(0, 0, 0.16); m.add(g, 0x7a6248, 0x4a3828, gr=0.4, f=(8, 8, 1.5), wear=0.6, ang=30)
    for s in (0, 4): m.add(tube([V[i * 5 + s] for i in range(n)], 0.04, 5).rot(0, 0, 0.16), WD, WD2, wear=0.7)
    for z in (-0.6, 0.5): m.plank((-0.5, 0.4, z), (0.5, 0.52, z), 0.2, 0.05, WD, WD2, int(z * 9) + 9, (0, 1, 0))
    m.log((0.1, 0.42, -1.2), (0.75, 0.62, 1.3), 0.03, WD, WD2, sd=5, seg=6); m.grass(0.4, 0.6, 16, 0.5, 0.3, 0x5a7040, 0xa8b060, 4); m.grass(-0.5, -0.7, 14, 0.45, 0.3, 0x5a7040, 0xa8b060, 5)


@model('v26:tamga', ground=False)
def _(m):   # the hidden tamga of a land: a gold seal with a burning mark, the same from both sides
    P = [(0.02, -0.06), (0.52, -0.06), (0.55, -0.1), (0.66, -0.1), (0.7, -0.04), (0.7, 0.04), (0.66, 0.1), (0.55, 0.1), (0.52, 0.06), (0.02, 0.06)]; m.add(lathe(P, 30).rot(PI / 2), GD, 0x8a5a1c, gr=0.2, spec=0.8, wear=0.9)
    m.add(lathe([(0.02, -0.064), (0.5, -0.064), (0.5, 0.064), (0.02, 0.064)], 26).rot(PI / 2), 0x8a2a22, 0x4a1418, gr=0.3, spec=0.3, wear=0)
    for s in (-1, 1): m.glow(tamga(1.35, 0.045).at(0, 0, s * 0.075), 0xfff0b0, 0xffc040, lit=0.5)
    for i in range(8): a = i / 8 * 6.283; m.add(sphere(0.055, 1).at(0.61 * math.cos(a), 0.61 * math.sin(a), 0.1), GD, 0x8a5a1c, spec=0.8); m.add(sphere(0.055, 1).at(0.61 * math.cos(a), 0.61 * math.sin(a), -0.1), GD, 0x8a5a1c, spec=0.8)
    for i in range(4): a = i / 4 * 6.283 + 0.785; m.add(crystal(0.2, 0.09, 4, i, 0.6, 0.01).rot(0, 0, a - PI / 2).at(0.68 * math.cos(a), 0.68 * math.sin(a), 0), GD, 0x8a5a1c, spec=0.8)
