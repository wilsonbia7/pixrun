"""TAKLAMAKAN: mudbrick, glazed tile, caravan goods, drifted sand"""
from lib import *
MODELS = {}; model = reg(MODELS)
SA, SA2, MB_, MB2, TQ, TQ2, CL, CL2, RG, RG2 = 0xe8c48a, 0xb88a54, 0xd0a06a, 0x8a5e3a, 0x3a8a94, 0x1e5a66, 0xc87e4c, 0x8a4e2c, 0xa83a34, 0x5e1e24

def sand(m, w=1.2, h=0.22, d=0.6, z=0.2, sd=0): m.add(remesh([sphere(0.5, 3).sc(w * 2, h * 2, d * 2).at(0, 0, z), sphere(0.3, 2).sc(1.6, h * 2.6, 1).at(-w * 0.6, 0.02, z + 0.15)], 0.07, 4, 260).rough(0.02, 4, sd).floor(-0.03), SA, SA2, gr=0.1, f=(3, 14, 6), wear=0.1)
def carpet(m, a, b, r, c, c2, sd=0):
    a, b = np.array(a, float), np.array(b, float); m.add(tube(line(a, b, 14), r, 16, prof=lambda t, A: 1 + 0.012 * np.sin(A * 1 + t * 3)), 0, fn=lambda V, N: np.where((np.sin((V @ ((b - a) / np.linalg.norm(b - a))) * 26 + sd) > 0.35)[:, None], rgb(c2), rgb(c)), wear=0.3, gr=0.25)
    for p, k in ((a, -1), (b, 1)): d = (b - a) / np.linalg.norm(b - a) * k; m.add(join([tube([p + d * 0.012 + (np.array([0, math.cos(t), math.sin(t)]) if abs(d[0]) > 0.5 else np.array([math.cos(t), 0, math.sin(t)])) * r * t / 13 for t in np.linspace(0.5, 12.5, 40)], 0.016, 5)]), 0xe8d0a0, c)

@model('ob:tk_jars')
def _(m):
    sand(m, 1.15, 0.12, 0.5, 0.15)
    for i, (x, z, s, k) in enumerate(((-0.86, 0.02, 1.02, 0), (-0.28, -0.12, 1.1, 1), (0.3, 0.0, 1.04, 2), (0.88, -0.06, 1.06, 1), (-0.56, 0.36, 0.62, 2), (0.6, 0.36, 0.6, 0))):
        c, c2 = ((CL, CL2), (0xb8683c, 0x7a3e22), (TQ, TQ2))[k]; m.add(jar(s, 0.33 * s, 18, 0.62).rough(0.008, 5).at(x, -0.02, z), c, c2, gr=0.2, f=(4, 8, 4), wear=0.8, spec=0.15 + 0.3 * (k == 2))
        for y in (0.42, 0.56): m.add(tube([(x + math.sin(a) * 0.336 * s, y * s, z + math.cos(a) * 0.336 * s) for a in np.linspace(0, 2 * PI, 24)], 0.014, 5, False), 0xf0dcb0, 0xc8a878)
    m.danger(-1.16, 1.16, 0.86, 0.3, 0.07, sd=3); m.add(rope([(-1.16, 0.86, 0.3), (-1.2, 0.8, 0.0), (-1.1, 0.8, -0.35)], 0.05, 8), CRIMSON, CRIMSON_D)

@model('ob:tk_bundle')
def _(m):   # a stack of rolled caravan carpets
    sand(m, 1.2, 0.1, 0.5)
    for (y, z, c, c2, s) in ((0.24, 0.26, RG, 0xe8c070, 1), (0.24, -0.24, TQ, 0xe8d0a0, 2), (0.62, 0.02, 0xc87a34, 0x5e1e24, 3), (0.86, -0.12, RG, TQ, 4)): carpet(m, (-1.12 + 0.05 * s, y, z), (1.1 - 0.04 * s, y + 0.01, z), 0.235 if s < 4 else 0.17, c, c2, s)
    for x in (-0.6, 0.6): m.add(rope([(x, 0.02, 0.5), (x, 0.4, 0.48), (x, 0.86, 0.2), (x, 1.06, -0.1), (x, 0.7, -0.4), (x, 0.02, -0.5)], 0.034, 7), 0xd8b880, 0x8a6a40)
    m.danger(-1.12, 1.12, 1.0, 0.06, 0.075, sd=4)

@model('ob:tk_wall')
def _(m):
    bricks(m, 2.36, 1.1, 0.5, MB_, MB2, 0.46, 0.21, lambda x: 1.06 + 0.05 * math.sin(x * 4) - 0.1 * max(0, abs(x) - 0.9), 4)
    for i, x in enumerate((-0.7, 0.05, 0.78)): m.add(prism([(0, 0.17), (-0.17, 0), (0, -0.17), (0.17, 0)], 0.05, 0.012).at(x, 0.5, 0.26), TQ, TQ2, spec=0.5, wear=0.8); m.add(prism([(0, 0.075), (-0.075, 0), (0, -0.075), (0.075, 0)], 0.03, 0).at(x, 0.5, 0.29), GD, GD2, spec=0.4)
    sand(m, 1.1, 0.2, 0.5, 0.32, 3); m.danger(-1.16, 1.16, 1.0, 0.2, 0.078, sd=5)

def mudpost(m, s, h=2.2, sd=0):
    y = 0
    while y < h - 0.05: m.add(block(0.46 - y * 0.03, 0.22, 0.58 - y * 0.03, int(y * 50) + s + 3, 0.035).at(s * 1.02, y + 0.11, 0), mix(MB_, MB2, 0.25 * ((y * 5) % 1)), MB2, wear=0.9); y += 0.22
    m.add(remesh([sphere(0.35, 2).sc(1, 0.6, 1)], 0.07, 2, 90).at(s * 1.05, 0.0, 0.15).floor(-0.02), SA, SA2, gr=0.1, wear=0.1)

@model('ob:tk_arch')
def _(m):   # a tiled caravanserai gate
    for s in (-1, 1): mudpost(m, s, 1.5)
    a = [(-1.24, 1.44), (-0.8, 1.44), (0.8, 1.44), (1.24, 1.44), (1.24, 2.5), (-1.24, 2.5)]; m.add(prism(a, 0.6, 0.05).rough(0.015, 4), MB_, MB2, wear=0.9); m.add(cube(1.9, 0.62, 0.06, 0.015).at(0, 1.98, 0.3), TQ, TQ2, spec=0.5, gr=0.2, wear=0.8)
    for i in range(5):
        x = -0.76 + i * 0.38; m.add(prism([(math.cos(t) * r, math.sin(t) * r) for t, r in zip(np.arange(16) / 16 * 2 * PI, [0.15, 0.085] * 8)], 0.04, 0.006, 1).at(x, 1.98, 0.335), 0xf0dcb0 if i & 1 else GD, GD2, spec=0.4)
    for x in np.linspace(-1.05, 1.05, 5): m.add(block(0.3, 0.2, 0.6, int(x * 9) + 40, 0.03).at(x, 2.58, 0), MB_, MB2, wear=0.9)
    m.danger(-0.98, 0.98, 1.42, 0.28, 0.08, sd=6)

@model('ob:tk_beam')
def _(m):   # an awning beam hung with rolled rugs and saddlebags
    for s in (-1, 1): m.log((s * 1.16, -0.05, 0), (s * 1.1, 2.5, 0), [0.12, 0.1], 0xb08a5c, 0x6a4c30, sd=s + 3, seg=10)
    m.log((-1.24, 2.4, 0), (1.24, 2.4, 0), 0.11, 0xb08a5c, 0x6a4c30, sd=6, seg=10); carpet(m, (-1.0, 2.05, 0.0), (1.0, 2.05, 0.0), 0.22, RG, 0xe8c070, 2); carpet(m, (-1.0, 1.66, 0.02), (1.0, 1.66, 0.02), 0.2, TQ, 0xe8d0a0, 5)
    for x in (-0.78, 0, 0.78): m.add(rope([(x, 2.5, 0.05), (x, 2.2, 0.24), (x, 1.86, 0.22), (x, 1.5, 0.18), (x, 1.44, 0.0)], 0.032, 7), 0xd8b880, 0x8a6a40)
    for i in range(12): x = -0.94 + i * 0.17; m.add(tube([(x, 2.3, 0.12), (x, 2.24, 0.24), (x + 0.01, 2.12, 0.25)], [0.02, 0.03, 0.01], 6), GD if i & 1 else RG, GD2 if i & 1 else RG2)
    m.danger(-1.0, 1.0, 1.42, 0.08, 0.08, sd=7)

@model('ob:tk_skull')
def _(m):   # breakable: a glazed oil amphora
    m.add(jar(0.92, 0.36, 20, 0.55), TQ, TQ2, gr=0.2, f=(4, 8, 4), wear=0.8, spec=0.5)
    for s in (-1, 1): m.add(tube(spline([(s * 0.17, 0.86, 0), (s * 0.36, 0.86, 0), (s * 0.34, 0.6, 0)], 4), 0.035, 7), TQ, TQ2, spec=0.5)
    for y, r in ((0.32, 0.33), (0.62, 0.335), (0.88, 0.2)): m.add(tube([(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * PI, 26)], 0.022, 6, False), GD, GD2, spec=0.5)
    gold_seal(m, 0, 0.47, 0.35, 0.72); m.add(sphere(0.35, 2).sc(1.1, 0.25, 1).at(0, 0, 0.05).floor(-0.02), SA, SA2, gr=0.1, wear=0)

@model('ob:tk_bush')
def _(m):   # breakable: a camel saddlebag chest
    m.add(cube(0.84, 0.5, 0.5, 0.06, 3).at(0, 0.28, 0), 0xb0703c, 0x6a3e22, wear=0.8, gr=0.25); carpet(m, (-0.4, 0.62, 0), (0.4, 0.62, 0), 0.15, RG, 0xe8c070, 2)
    for x in (-0.26, 0.26): m.add(cube(0.1, 0.56, 0.56, 0.02).at(x, 0.28, 0), 0x5a3420, 0x33200f, wear=0.8); m.add(cube(0.15, 0.13, 0.05, 0.02).at(x, 0.34, 0.29), GD, GD2, spec=0.6)
    gold_seal(m, 0, 0.3, 0.25, 0.7)
    for i in range(8): x = -0.38 + i * 0.108; m.add(tube([(x, 0.5, 0.26), (x, 0.42, 0.29), (x, 0.36, 0.285)], [0.018, 0.028, 0.008], 6), GD if i & 1 else RG, GD2 if i & 1 else RG2)
