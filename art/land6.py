"""AK BUZUL: blue ice, driven snow, frosted timber, furs"""
from lib import *
MODELS = {}; model = reg(MODELS)
SN, SN2, IC, IC2, FW, FW2, FR, FR2 = 0xf2f6ff, 0xb8cce8, 0xa8dcf4, 0x4a8ab8, 0x8a7668, 0x54463e, 0xc8a884, 0x7a5a40

def ice(m, g, c=IC, c2=IC2): m.add(g, c, c2, gr=0.12, f=(2.5, 2.5, 2.5), wear=0.9, spec=0.65, ang=24)

@model('ob:ak_drift')
def _(m):   # shoved-up sea ice, snowed over
    for i, (x, z, s, h, a, r) in enumerate(((-0.85, 0.0, 0.42, 1.05, 0.2, 0.2), (-0.3, -0.1, 0.5, 1.2, -0.12, 0.5), (0.3, 0.05, 0.46, 1.12, 0.14, -0.3), (0.86, -0.05, 0.42, 1.0, -0.22, 0.1), (-0.55, 0.3, 0.36, 0.7, 0.3, 0.7), (0.62, 0.32, 0.36, 0.66, -0.3, -0.5))): g = block(s * 1.25, h, s * 0.8, 40 + i, 0.05, 0.06).rot(-0.2, r, a).at(x, h * 0.42, z); ice(m, g); m.snow(g, 0.06, 0.9, 0.5, i, 110)
    m.add(remesh([sphere(0.5, 3).sc(2.3, 0.44, 1.05).at(0, 0.05, 0.22), sphere(0.3, 2).sc(1.3, 0.8, 0.8).at(-0.95, 0.1, 0.4)], 0.07, 4, 380).rough(0.03, 3).floor(-0.03), SN, SN2, gr=0.08, wear=0.1, spec=0.1); m.danger(-1.14, 1.14, 0.95, 0.24, 0.075, sd=3)

@model('ob:ak_sled')
def _(m):   # an overturned dog sled, its load of furs under it
    for i in range(5): m.plank((-1.1, 0.34 + i * 0.145, 0.06 - i * 0.03), (1.1, 0.34 + i * 0.145, 0.06 - i * 0.03), 0.13, 0.05, FW, FW2, i, (0, 0.2, 1))
    for y in (0.24, 1.0): m.add(tube(spline([(-1.24, y + 0.18, 0.2), (-1.1, y, 0.14), (0, y - 0.02, 0.12), (1.1, y, 0.14), (1.24, y + 0.2, 0.22)], 5), 0.055, 8), 0x9a8474, FW2, gr=0.3, wear=0.8)
    for x in (-0.8, -0.27, 0.27, 0.8): m.plank((x, 0.22, 0.12), (x, 1.04, 0.06), 0.09, 0.08, FW2, 0x3a302a, int(x * 9) + 30)
    m.add(remesh([sphere(0.34, 3).sc(1.4, 0.75, 0.9).at(-0.45, 0.14, 0.32), sphere(0.3, 3).sc(1.4, 0.7, 0.9).at(0.45, 0.12, 0.34)], 0.05, 2, 420).rough(0.035, 11).floor(-0.03), FR, FR2, gr=0.4, f=(12, 4, 12), wear=0.4)
    for x in (-0.5, 0.42): m.add(rope([(x, 0.02, 0.58), (x, 0.26, 0.6), (x, 0.4, 0.34), (x, 0.42, 0.1)], 0.028, 7), 0x5a4636, 0x33281f)
    s = cube(2.2, 0.06, 0.24).at(0, 1.04, 0.02); m.snow(s, 0.07, 0.8, 0.3, 3, 160); icicles(m, -1.05, 1.05, 0.98, 0.17, 9, 0.2, 2); m.danger(-1.1, 1.1, 1.02, 0.12, 0.07, sd=4)

@model('ob:ak_log')
def _(m):
    m.log((-1.2, 0.46, 0), (1.2, 0.5, 0), [0.44, 0.42], FW, FW2, 0xd8c8b0, 3, 20, 0.09); g = tube(line((-1.18, 0.46, 0), (1.18, 0.5, 0), 12), 0.45, 18); m.snow(g, 0.11, 0.95, 0.4, 2, 420)
    m.log((-0.5, 0.6, 0.2), (-0.72, 0.95, 0.52), 0.07, FW, FW2, sd=5, seg=8); m.log((0.5, 0.5, 0.3), (0.72, 0.62, 0.62), 0.08, FW, FW2, sd=6, seg=8); icicles(m, -1.1, 1.1, 0.42, 0.42, 14, 0.34, 6)
    m.add(remesh([sphere(0.5, 3).sc(2.4, 0.32, 0.9).at(0, 0.02, 0.2)], 0.07, 3, 220).rough(0.03, 3).floor(-0.03), SN, SN2, gr=0.08, wear=0.1); m.danger(-1.16, 1.16, 0.97, 0.14, 0.075, sd=5)

@model('ob:ak_arch')
def _(m):   # an ice gate: a frozen wave across the lane
    for s in (-1, 1):
        for i, (dx, h, r) in enumerate(((0, 1.7, 0.26), (0.13, 1.1, 0.18), (-0.1, 0.6, 0.14))): ice(m, crystal(h, r, 6, 9 * i + s, 0.25, 0.02).rot(0.06 * i, 0, s * 0.04).at(s * (1.05 + dx * 0.5), -0.05, 0.12 * i))
    g = remesh([rock(0.62, 0.48, 0.32, 3, 6, 3).at(-0.62, 1.98, 0), rock(0.62, 0.52, 0.34, 4, 6, 3).at(0.0, 2.02, 0), rock(0.62, 0.48, 0.32, 5, 6, 3).at(0.64, 1.96, 0)], 0.055, 2, 900); g.V[:, 1] = np.maximum(g.V[:, 1], 1.52); ice(m, g); m.snow(g, 0.1, 0.9, 0.45, 3, 320); icicles(m, -0.98, 0.98, 1.56, 0.16, 12, 0.2, 5); icicles(m, -0.98, 0.98, 1.58, -0.1, 9, 0.18, 6)
    m.danger(-1.0, 1.0, 1.46, 0.26, 0.075, sd=6)

@model('ob:ak_gate')
def _(m):   # hunters' gate: hide stretched under a snowed beam
    for s in (-1, 1): m.log((s * 1.14, -0.05, 0), (s * 1.12, 2.5, 0), [0.14, 0.12], FW, FW2, 0xd8c8b0, 2 + s, 11); m.add(remesh([sphere(0.3, 2).sc(1.1, 0.7, 1)], 0.06, 2, 90).at(s * 1.1, 0.05, 0.05).floor(-0.02), SN, SN2, gr=0.08, wear=0.1)
    m.log((-1.24, 2.35, 0), (1.24, 2.35, 0), 0.15, FW, FW2, 0xd8c8b0, 7, 12); m.snow(tube(line((-1.2, 2.35, 0), (1.2, 2.35, 0), 12), 0.155, 14), 0.1, 0.95, 0.4, 2, 260)
    g = cube(1.98, 0.78, 0.24, 0.1, 3, 0.16); g.V[:, 2] += 0.05 * np.sin(g.V[:, 0] * 8 + g.V[:, 1] * 3); m.add(g.rough(0.025, 9).at(0, 1.84, 0), FR, FR2, gr=0.4, f=(10, 3, 10), wear=0.4)
    for x in (-0.86, -0.43, 0, 0.43, 0.86): m.add(rope([(x, 2.46, 0.14), (x, 2.2, 0.17), (x, 1.5, 0.16)], 0.026, 7), 0x5a4636, 0x33281f)
    m.add(skull(0.42, tris=360).at(0, 1.7, 0.12), BN, BN2, wear=0.5)
    for s in (-1, 1): rib(m, [(s * 0.12, 2.0, 0.16), (s * 0.34, 2.1, 0.2), (s * 0.44, 2.32, 0.22), (s * 0.36, 2.5, 0.24)], 0.035, 0x9a8a74, 0x54483c)
    icicles(m, -1.0, 1.0, 2.24, 0.14, 11, 0.22, 3); m.danger(-1.0, 1.0, 1.43, 0.1, 0.08, sd=7)

@model('ob:ak_shard')
def _(m):   # breakable: gold frozen in a block of ice
    g = block(0.78, 0.84, 0.66, 3, 0.07, 0.05).at(0, 0.4, 0); ice(m, g, 0xc0e8fa, 0x6aaad0); m.snow(g, 0.07, 0.9, 0.6, 1, 120)
    q = rs(3); m.add(join([lathe([(0.01, 0), (0.1, 0), (0.1, 0.03), (0.01, 0.03)], 12).rot(PI / 2 + q.uniform(-0.4, 0.4), q.uniform(-0.5, 0.5), 0).at(q.uniform(-0.22, 0.22), 0.2 + 0.1 * i, 0.325) for i in range(5)]), GD, GD2, spec=0.6); gold_seal(m, 0.0, 0.42, 0.335, 0.6)
    for s in (-1, 1): m.add(rope([(s * 0.26, -0.01, 0.36), (s * 0.26, 0.82, 0.36), (s * 0.26, 0.87, 0), (s * 0.26, 0.82, -0.36)], 0.032, 7), GD, GD2)

@model('ob:ak_cairn')
def _(m):   # breakable: a hunter's cache, furs roped on a crate
    m.add(cube(0.8, 0.42, 0.6, 0.03).at(0, 0.23, 0), FW, FW2, wear=0.8, f=(2, 9, 9), gr=0.35); m.add(remesh([sphere(0.3, 3).sc(1.35, 0.62, 1).at(0, 0.56, 0), sphere(0.22, 3).sc(1.2, 0.6, 1).at(0.05, 0.75, 0)], 0.045, 2, 480).rough(0.03, 12), FR, FR2, gr=0.4, f=(12, 4, 12), wear=0.4)
    for x in (-0.2, 0.2): m.add(rope([(x, 0.02, 0.32), (x, 0.42, 0.33), (x, 0.68, 0.24), (x, 0.88, 0.0), (x, 0.68, -0.24), (x, 0.02, -0.32)], 0.032, 7), GD, GD2)
    gold_seal(m, 0, 0.26, 0.3, 0.75); m.snow(sphere(0.3, 3).sc(1.2, 0.5, 0.9).at(0.05, 0.76, 0), 0.05, 0.6, 0.6, 2, 90)
