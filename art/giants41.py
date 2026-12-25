"""V41: very large obstacles, one jump row (A), one slide row (H) and one two-lane wall (X) per land, over all three lanes (x -3.85 .. 3.85).
A: top at most 1.08. H: nothing under 1.18 between |x| < 3.8. X: x -3.9 .. 1.25, the lane on the right is open.   ASSET SLOT (giant obstacles)"""
from blocks import *
from blocks41 import STUFF
MODELS = {}; model = reg(MODELS)
def edge(m, x0, x1, y, z, r=0.07): m.danger(x0, x1, y, z, r, sd=4)
def dress(m, th, X, z=0.5):   # what the land has put on it since it fell
    q = rs(th + 5)
    for i, x in enumerate(X):
        if th in (0, 1): m.grass(x, z + q.uniform(-.1, .2), 12, 0.4, 0.22, sd=i)
        elif th == 3: cluster(m, x, z, 0.5, 80 + i, n=3)
        elif th == 6: m.add(sphere(1, 2).sc(q.uniform(.35, .6), 0.16, 0.3).at(x, 0.05, z), 0xdce8f4, 0x90acd0, gr=0, wear=0)
        elif th == 7: m.add(sphere(1, 2).sc(q.uniform(.5, .8), 0.2, 0.36).at(x, 0.0, z), 0xd8a868, 0xa87c48, gr=0, wear=0)
        else: m.add(rock(0.3, 0.2, 0.26, i + th, 6, 1).at(x, 0.06, z), STUFF[th][2], STUFF[th][3], wear=0.8)
def balbal(m, th):   # a stone forefather on his back: head left, hands on a cup, a sword at his belt
    s1, s2 = STUFF[th][2], STUFF[th][3]
    b = tube([(-2.2, 0.5, 0), (-1.6, 0.52, 0), (0.2, 0.52, 0), (2.4, 0.48, 0), (3.7, 0.42, 0)], [0.40, 0.56, 0.60, 0.55, 0.44], 12, prof=lambda t, a: 1 + 0.05 * np.cos(a * 4)).fn(lambda V: np.stack([V[:, 0], np.minimum(V[:, 1], 0.98), V[:, 2]], 1)).rough(0.03, 4, 3); m.add(b, s1, s2, gr=0.2, wear=0.9)
    m.add(remesh([sphere(0.52, 3).sc(1.05, 0.95, 0.95).at(-2.95, 0.5, 0), cube(0.4, 0.5, 0.7, 0.08).at(-2.45, 0.46, 0)], 0.07, 4, 700), s1, s2, gr=0.2, wear=0.9)
    m.add(lathe([(0.02, 0.62), (0.3, 0.52), (0.5, 0.2), (0.56, 0), (0.5, -0.02)], 12).rot(0, 0, PI / 2).at(-3.22, 0.5, 0), mix(s1, s2, .5), s2, wear=1)   # helmet
    for dz in (0.2,): m.add(cube(0.1, 0.1, 0.12, 0.02).at(-3.0, 0.72, 0.46), 0x1c1620, 0x1c1620, wear=0); m.add(cube(0.1, 0.1, 0.12, 0.02).at(-3.0, 0.36, 0.5), 0x1c1620, 0x1c1620, wear=0); m.add(cube(0.42, 0.12, 0.14, 0.03).at(-2.74, 0.54, 0.53), s1, s2, wear=1); m.add(tube([(-2.6, 0.76, 0.46), (-2.52, 0.54, 0.56), (-2.6, 0.32, 0.46)], 0.05, 5), s2, s2)
    m.add(tube([(-1.5, 0.95, 0.35), (-0.8, 0.72, 0.62), (-0.2, 0.56, 0.62)], 0.14, 7), s1, s2, wear=1); m.add(tube([(-1.5, 0.15, 0.42), (-0.9, 0.32, 0.64), (-0.2, 0.46, 0.62)], 0.14, 7), s1, s2, wear=1)
    m.add(lathe([(0.02, -0.2), (0.16, -0.18), (0.12, 0), (0.24, 0.2), (0.02, 0.22)], 10).rot(0, 0, PI / 2).at(-0.05, 0.52, 0.66), GD2, 0x8a5a1c, spec=0.4)
    m.add(tube([(0.7, 0.9, 0.36), (0.72, 0.5, 0.64), (0.7, 0.1, 0.42)], 0.07, 5), mix(s1, s2, .6), s2, wear=1); m.plank((0.6, 0.66, 0.62), (2.7, 0.4, 0.58), 0.14, 0.06, mix(s1, s2, .4), s2, 3)
    m.add(tamga(0.9, 0.03).at(1.7, 0.72, 0.56), GD, GD2, spec=0.4); edge(m, -2.1, 3.6, 0.98, 0.18); dress(m, th, (-3.6, -1.9, 0.4, 2.0, 3.5), 0.72)
def sword(m, th):   # the blade a giant let fall, point in the earth
    c, c2, s1, s2, b, b2, g = STUFF[th]; r1, r2 = (0x9a7a78, 0x5a4048) if th == 4 else (0x8a90a8, 0x4a4e68)
    V = [(-3.8, .34, .06), (-1.2, .06, .1), (-1.2, .9, .1), (-3.4, .82, .06), (2.0, .04, .1), (2.0, .98, .1), (-1.2, .48, .34), (2.0, .5, .36), (-3.7, .58, .16)]
    m.add(Geo(V, [(0, 1, 6, 8), (8, 6, 2, 3), (1, 4, 7, 6), (6, 7, 5, 2)]), r1, r2, spec=0.4, gr=0.4, f=(1, 6, 1), wear=1); m.add(cube(5.6, 0.86, 0.12, 0.0).at(-0.8, 0.5, 0.0), r2, r2)
    for x in (-2.4, -0.9, 0.7): m.add(cube(0.1, 0.24, 0.06, 0).rot(0, 0, 0.5).at(x, 0.18, 0.2), 0x1c1620, 0x1c1620, wear=0)
    m.glow(tube([(-2.9, 0.55, 0.28), (-1.2, 0.48, 0.37), (1.8, 0.5, 0.39)], 0.03, 4), LV if th == 4 else 0xd06ae0, LV2 if th == 4 else 0x7a3a90, 0.7)
    m.add(tube([(2.15, 0.0, 0.1), (2.1, 0.5, 0.22), (2.15, 1.04, 0.1)], 0.17, 8), GD2, 0x7a5020, spec=0.4); m.log((2.2, 0.5, 0.15), (3.4, 0.46, 0.15), 0.15, 0x5a3438, 0x34202a, sd=2, seg=8); m.add(sphere(0.25, 2).at(3.55, 0.46, 0.15), GD2, 0x7a5020, spec=0.4)
    for i in range(5): m.add(torus(0.17, 0.03, 10, 5).rot(0, PI / 2, 0).at(2.45 + i * 0.2, 0.49, 0.15), GD2, 0x7a5020)
    edge(m, -3.2, 2.0, 0.93, 0.1); dress(m, th, (-3.7, -2.4, -0.5, 1.2, 3.0), 0.6)
def mast(m, th):   # the mast and yard of a drowned ship
    c, c2, s1, s2, b, b2, g = STUFF[th]
    m.log((-3.85, 0.48, 0), (3.7, 0.56, 0), [0.46, 0.42, 0.36], c, c2, sd=th, seg=14); [m.add(tube([(x + dx, 0.52 + 0.47 * math.cos(a), 0.47 * math.sin(a)) for a in np.linspace(0, 2 * PI, 14)], 0.05, 5, False), 0xc8a878, 0x8a6a44) for x in (-2.6, 0.1, 2.5) for dx in (0, 0.1, 0.2)]
    for i, x in enumerate((-1.9, -1.0, 0.95, 1.8)): cl = cloth(0.85, 0.8, 5, 5, 0.06, 1.6, 0.5, i); m.add(cl.at(x, 0.93, 0.46), 0xcabf9c, 0x8a7e62, gr=0.3, ang=70, wear=0.5)
    m.log((-0.6, 0.1, 0.7), (1.9, 0.26, 0.58), 0.1, c, c2, sd=5, seg=7); m.add(lathe([(0.02, -0.18), (0.3, -0.14), (0.36, 0.16), (0.3, 0.18), (0.02, 0.1)], 10).rot(0, 0, 1.4).at(3.2, 0.4, 0.44), c, c2)
    edge(m, -3.6, 3.5, 0.98, 0.1); dress(m, th, (-3.6, -2.2, 0.0, 1.4, 3.6), 0.75)
def ribs(m, th):   # under the ribcage of something that was once very big
    q = rs(th); B1, B2 = (0xe8dcc0, 0xa8946c) if th != 5 else (0xd0c4b4, 0x8a7c78)
    m.add(tube([(-3.95, 2.5, -0.1), (-2, 2.75, 0), (0, 2.85, 0), (2, 2.75, 0), (3.95, 2.45, 0.1)], [0.22, 0.27, 0.29, 0.27, 0.2], 9).rough(0.03, 6), B1, B2, gr=0.25, wear=0.8)
    for i in range(11): x = -3.6 + i * 0.72; m.add(prism([(-0.13, 0), (0.13, 0), (0.05, 0.42), (-0.05, 0.42)], 0.2, 0.02, 1).at(x, 2.8 + 0.1 * math.cos(x * .6), 0), B1, B2, wear=0.8)
    for i in range(8):
        x = -3.15 + i * 0.9
        for s in (-1, 1): e = 1.36 + 0.10 * (i % 2); rib(m, [(x, 2.7, 0.1 * s), (x + 0.06, 2.55, 0.62 * s), (x + 0.02, 1.95, 0.78 * s), (x - 0.03, e + 0.05, 0.5 * s)], 0.085, B1, B2, 2)
    for s in (-1, 1): m.log((s * 4.05, -0.1, 0), (s * 3.95, 2.6, 0), 0.2, B1, B2, B1, 4, 8, 0.05); m.add(sphere(0.34, 2).at(s * 3.97, 2.5, 0), B1, B2, wear=0.8)
    m.add(rope([(x, 1.33 + 0.03 * math.sin(x * 5), 0.55) for x in np.linspace(-3.4, 3.4, 26)], 0.075, 7), CRIMSON, CRIMSON_D); [m.pennant(x, 1.62, 0.62, 0.26, 0.32, i) for i, x in enumerate((-2.6, 0.0, 2.6))]
    if th == 6: icicles(m, -3.5, 3.5, 2.62, 0.05, 16, 0.5, 2)
    if th == 1: [m.moss(cube(1.2, 0.2, 0.4, 0.05, cell=4).at(x, 2.86, 0), thick=0.08, noise=0.6, up=0.3, sd=i, tris=60) for i, x in enumerate((-2, 1.6))]
def spear(m, th):   # a giant's spear resting on two boulders, its tassels hanging
    c, c2, s1, s2, b, b2, g = STUFF[th]
    m.log((-4.3, 1.72, 0), (3.2, 1.86, 0), 0.24, c, c2, sd=th, seg=10); V = prism([(0, 0.36), (1.35, 0), (0, -0.36), (-0.3, 0)], 0.16, 0.03, 1).at(3.3, 1.87, 0); m.add(V, 0xb0a8b8, 0x6a6478, spec=0.4, wear=1)
    for x in (-3.0, -1.0, 1.0, 2.8): m.add(tube([(x - 0.12, 1.77, 0), (x + 0.12, 1.775, 0)], 0.29, 10), GD2, 0x8a5a1c, spec=0.4)
    for i in range(3): m.add(cloth(1.15, 0.42, 5, 3, 0.04, 1.6, 0.3, i).at(-2.0 + i * 1.95, 1.66, 0.2), CRIMSON if i != 1 else b, CRIMSON_D if i != 1 else b2, ang=70, gr=0.2); m.add(tamga(0.6, 0.03).at(-2.0 + i * 1.95, 1.45, 0.27), GD, GD2)
    m.add(rope([(x, 1.27 + 0.02 * math.sin(x * 5), 0.22) for x in np.linspace(-3.6, 3.4, 22)], 0.07, 7), CRIMSON, CRIMSON_D)
    for s in (-1, 1):
        for i, (y, r) in enumerate(((0.35, 0.75), (1.0, 0.6), (1.5, 0.4) if s < 0 else (1.55, 0.42))): m.add(rock(r, 0.42, r, 7 * i + s + th, 9, 2).at(s * (4.3 + 0.12 * (2 - i)), y, 0), s1, s2, wear=0.9)
    if th == 3: cluster(m, -4.2, 0.6, 1.0, 90, n=4)
def ship(m, th):   # the bow of a ship on its side, its ribs open to the lane you can take
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th)
    def P(u, v): x = -3.9 + u * 5.1; bow = math.sin(min(1, (1 - u) * 1.6) * PI / 2); a = v * PI * 0.5; return (x, 0.15 + (2.95 * (0.62 + 0.38 * u)) * math.sin(a) ** 0.85 * (0.4 + 0.6 * bow), 1.15 * math.cos(a) * bow + 0.05)
    n = 10
    for j in range(8):
        for i in range(n):
            if (i > 7 and j in (3, 5)) or q.uniform() < 0.05: continue
            a, bq, c3, d = P(i / n, j / 8), P((i + 0.97) / n, j / 8), P((i + 0.97) / n, (j + 0.92) / 8), P(i / n, (j + 0.92) / 8); m.add(Geo([a, bq, c3, d], [(0, 1, 2, 3)]), mix(c, c2, q.choice([0, .3, .6, .9])), c2, wear=0.6)
    B = [P(u, v) for u in (0, .33, .66, 1) for v in (0, .5, 1)]; m.add(cube(5.0, 0.3, 2.0, 0).at(-1.35, 0.12, -0.2), c2, 0x1a1214); G = []
    for i in range(6): u = 0.08 + i * 0.176; m.add(tube([(p[0], p[1] * 0.985, p[2] - 0.12) for p in (P(u, v) for v in np.linspace(0, 1, 7))], 0.1, 5), c2, 0x1c1416)
    m.add(Geo([(p[0], p[1], -0.25 if k else p[2] - 0.2) for k in (0, 1) for p in (P(u, v) for u in (0.02, .35, .7, .98) for v in (0, 1))], [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)]), 0x1c1418, 0x1c1418, wear=0)
    m.add(tube([(1.2, 0.1, 1.0), (1.22, 1.6, 0.9), (1.15, 2.6, 0.45), (1.0, 3.15, 0.0)], 0.13, 7), c, c2, wear=1); m.log((-2.3, 2.2, -0.2), (-2.9, 4.6, -0.5), 0.13, c, c2, sd=4, seg=8); m.log((-3.5, 3.9, -0.45), (-1.9, 4.1, -0.4), 0.08, c, c2, sd=5, seg=7)
    m.add(cloth(1.4, 1.5, 6, 6, 0.08, 1.7, 0.5, 2).at(-2.7, 3.95, -0.38), 0xcabf9c, 0x8a7e62, ang=70, gr=0.3); m.add(rope([(-2.9, 4.4, -0.4), (-1.0, 3.2, 0.1), (0.9, 2.8, 0.2)], 0.03, 5), 0xc8a878, 0x8a6a44)
    m.add(tube([(p[0], p[1] + 0.02, p[2] + 0.08) for p in (P(u, 0.42) for u in np.linspace(0.04, 1, 14))], 0.09, 6), GD2, 0x8a5a1c); banner(m, 2.4, 1.0, 1.4, 0.6); dress(m, th, (-3.6, -2.4, -0.9, 0.4, 1.1), 1.25)
def head(m, th):   # a forefather's head, taller than a house door, sunk to the lip
    s1, s2 = STUFF[th][2], STUFF[th][3]
    g = remesh([sphere(1.7, 3).sc(1.3, 1.05, 0.62).at(-1.35, 1.5, -0.1), cube(3.4, 1.5, 1.7, 0.2).at(-1.35, 0.5, -0.05), cube(0.62, 1.15, 0.5, 0.12).at(-1.35, 1.2, 1.0), cube(3.3, 0.34, 0.5, 0.12).at(-1.35, 2.0, 0.8), sphere(0.42, 2).sc(1.1, .8, .6).at(-2.35, 1.1, 0.72), sphere(0.42, 2).sc(1.1, .8, .6).at(-0.35, 1.1, 0.72)], 0.13, 4, 1500).floor(-0.05)
    g.V[:, 0] = np.clip(g.V[:, 0], -3.9, 1.22); m.add(g.rough(0.04, 3, 2), s1, s2, gr=0.3, f=(2, 2, 2), wear=1)
    for x in (-2.35, -0.35): m.add(prism([(-0.42, 0), (0, 0.2), (0.42, 0), (0, -0.16)], 0.12, 0.02, 1).at(x, 1.62, 0.92), 0x18121c, 0x18121c, wear=0); m.glow(sphere(0.09, 1).at(x, 1.62, 1.0), 0xffb050, EMBER, 0.8)
    for s in (-1, 1): m.add(tube([(-1.35, 0.66, 1.2), (-1.35 + s * 0.6, 0.6, 1.14), (-1.35 + s * 1.15, 0.24, 0.92)], [0.16, 0.13, 0.05], 7), mix(s1, s2, .5), s2, wear=1)
    m.add(lathe([(2.05, 0), (1.95, 0.3), (1.6, 0.9), (0.8, 1.35), (0.02, 1.7)], 16).sc(1.18, 0.75, 0.62).at(-1.35, 2.2, -0.1).fn(lambda V: np.stack([np.clip(V[:, 0], -3.9, 1.22), V[:, 1], V[:, 2]], 1)), mix(s1, s2, .55), s2, wear=1, gr=0.3); m.add(torus(1.0, 0.05, 20, 5).rot(PI / 2).sc(2.4, 1, 1.24).at(-1.35, 2.42, -0.1).fn(lambda V: np.stack([np.clip(V[:, 0], -3.92, 1.26), V[:, 1], V[:, 2]], 1)), GD2, 0x8a5a1c, spec=0.4)
    m.add(tamga(1.5, 0.05).at(-1.35, 2.78, 1.08), GD, GD2, spec=0.4); banner(m, 2.35, 1.24, 1.3, 0.5) if False else m.pennant(0.95, 2.3, 1.0, 0.5, 1.1, 1); m.pennant(-3.6, 2.3, 1.0, 0.5, 1.1, 2); dress(m, th, (-3.7, -2.5, -1.3, 0.0, 1.1), 1.35)
G41 = {0: (balbal, spear, head), 1: (mast, ribs, ship), 2: (sword, spear, head), 3: (balbal, spear, head), 4: (sword, ribs, head), 5: (sword, ribs, head), 6: (mast, ribs, ship), 7: (balbal, ribs, ship), 8: (balbal, spear, head)}
if __name__ != '__main__':
    for th, L in G41.items():
        for k, fn in zip('AHX', L): (lambda fn, th: model(f'g41:{k}{th}')(lambda m: fn(m, th)))(fn, th)
