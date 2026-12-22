"""KÜL DAĞI: basalt, cooled slag, forge iron, lava light"""
from lib import *
MODELS = {}; model = reg(MODELS)
BS, BS2, LV, LV2, RI, RI2 = 0x5e565c, 0x322c34, 0xffb040, 0xff5a1a, 0x7a6660, 0x43363a

def lava(m, P, r=0.03, lit=0.7): m.glow(tube(P, r, 6), LV, LV2, lit)
def hexcol(h, r, sd=0): q = rs(sd); a = np.arange(6) / 6 * 2 * PI + q.uniform(0, 0.4); return prism([(math.cos(t) * r * 0.97, math.sin(t) * r * 0.97) for t in a], h, 0.025).rot(-PI / 2).at(0, h / 2, 0).rough(0.012, 5, sd)

@model('ob:kd_basalt')
def _(m):
    q = rs(3); k = 0
    for row, z in enumerate((-0.26, 0.06, 0.36)):
        for i in range(6):
            x = -1.0 + i * 0.4 + (row & 1) * 0.2; h = (0.98, 0.84, 0.44)[row] * q.uniform(0.8, 1.08); k += 1
            if x > 1.1: continue
            m.add(hexcol(h + 0.05, 0.222, k).at(x, -0.05, z), mix(BS, BS2, q.uniform(0, 0.5)), BS2, wear=1.0, spec=0.12, gr=0.25)
    for i, x in enumerate((-0.8, -0.38, 0.02, 0.42, 0.8)): lava(m, [(x, 0.02, 0.34), (x + 0.03, 0.3, 0.27), (x - 0.02, 0.62, 0.2)], 0.022, 1.2)
    m.danger(-1.16, 1.16, 0.96, 0.12, 0.075, sd=4)

@model('ob:kd_anvil')
def _(m):   # the giant's anvil
    m.add(prism([(-0.62, 0), (0.62, 0), (0.5, 0.2), (0.3, 0.3), (0.28, 0.5), (0.55, 0.62), (0.72, 0.68), (1.22, 0.86), (1.14, 1.0), (0.6, 1.02), (-1.02, 1.02), (-1.08, 0.7), (-0.55, 0.66), (-0.28, 0.5), (-0.3, 0.3), (-0.5, 0.2)], 0.66, 0.045).rough(0.012, 4), 0x6c6470, 0x36303a, wear=1.0, spec=0.35, gr=0.25)
    m.glow(cube(0.8, 0.05, 0.1, 0.015).at(-0.25, 1.05, 0.05), 0xffd070, LV2, 1.0); m.add(cube(0.22, 0.26, 0.4, 0.04).rot(0, 0.3, 0.2).at(0.82, 0.13, 0.36), 0x6c6470, 0x36303a, wear=1, spec=0.35); m.add(tube(line((0.8, 0.15, 0.36), (0.1, 0.08, 0.58), 4), 0.045, 8), WD, WD2)
    m.add(tamga(1.1, 0.03).at(-0.02, 0.82, 0.335).sc(1, 1, 1), 0x8a5a3a, 0x4a2e20, wear=0)
    for i, x in enumerate((-0.85, -0.98, 0.5)): m.add(rock(0.2, 0.15, 0.18, 30 + i, 8, 2).at(x, 0.06, 0.32 - i * 0.2), BS, BS2, wear=1)
    m.danger(-1.05, 1.12, 0.97, 0.33, 0.07, -0.04, 6)

@model('ob:kd_slag')
def _(m):   # cooled crust over a live heart
    core = remesh([rock(1.12, 0.78, 0.55, 5, 4, 3).at(0, 0.12, 0)], 0.09, 4, 420).floor(-0.04); m.glow(core.copy().sc(0.9, 0.9, 0.9), 0xff9a30, LV2, 0.4)
    q = rs(9); V = sphere(1, 2).V; V = V[(V[:, 1] > -0.1)]
    for i, v in enumerate(V):
        if i % 2 and v[2] < 0: continue
        p = np.array([v[0] * 1.02, 0.12 + v[1] * 0.75, v[2] * 0.5]); m.add(rock(0.265, 0.235, 0.14, i, 7, 1, 0.08).rot(0, math.atan2(v[0], v[2] + 0.01), 0).at(*p), BS, BS2, wear=1.0, spec=0.15)
    m.danger(-1.14, 1.14, 0.92, 0.2, 0.075, sd=7)

def ironpost(m, s, h=2.5, r=0.12):
    m.add(block(0.48, 0.3, 0.56, int(3 + s), 0.05).at(s * 1.02, 0.14, 0), BS, BS2, wear=1); m.add(cube(0.22, h, 0.26, 0.03).at(s * 1.08, h / 2, 0), RI, RI2, wear=1, spec=0.35, gr=0.3)
    for y in (0.6, 1.2, 1.9): m.add(cube(0.3, 0.12, 0.34, 0.025).at(s * 1.08, y, 0), IR, IR2, wear=1, spec=0.4)
    m.rivets([(s * 1.08 + dx, y, 0.18) for y in (0.6, 1.2, 1.9) for dx in (-0.09, 0.09)], 0.026)

@model('ob:kd_chain')
def _(m):   # a crusher block slung on chains
    for s in (-1, 1): ironpost(m, s, 2.6)
    m.add(cube(2.46, 0.2, 0.34, 0.03).at(0, 2.55, 0), RI, RI2, wear=1, spec=0.35); m.add(prism([(-0.95, 1.45), (0.95, 1.45), (1.0, 1.62), (0.86, 2.08), (-0.86, 2.08), (-1.0, 1.62)], 0.5, 0.04), 0x6c6470, 0x36303a, wear=1, spec=0.35, gr=0.3)
    for x in (-0.6, 0, 0.6): m.add(chain([(x, 2.06, 0), (x, 2.5, 0)], 0.2, 0.034), IR, IR2, spec=0.45, wear=0.8)
    m.rivets([(-0.8 + i * 0.32, y, 0.26) for i in range(6) for y in (1.6, 1.98)], 0.034); m.glow(prism([(0, 0.13), (-0.2, 0), (0, -0.13), (0.2, 0)], 0.03, 0).at(0, 1.79, 0.255), LV, LV2, 0.7)
    m.danger(-0.97, 0.97, 1.42, 0.22, 0.08, sd=8)

@model('ob:kd_arch')
def _(m):   # a furnace mouth
    for s in (-1, 1):
        y = 0
        for k in range(5): m.add(block(0.46, 0.3, 0.6, 10 * k + s, 0.04).at(s * 1.0, y + 0.15, 0), BS, BS2, wear=1); y += 0.3
    m.add(prism([(-1.24, 1.45), (1.24, 1.45), (1.24, 2.1), (0.95, 2.5), (-0.95, 2.5), (-1.24, 2.1)], 0.6, 0.05).rough(0.015, 4), BS, BS2, wear=1); m.glow(cube(1.5, 0.42, 0.06, 0.01).at(0, 1.92, 0.27), LV, LV2, 0.6)
    for i in range(8): m.add(cube(0.07, 0.52, 0.09, 0.015).at(-0.7 + i * 0.2, 1.92, 0.33), IR, IR2, wear=1, spec=0.4)
    for y in (1.66, 2.18): m.add(cube(1.72, 0.09, 0.12, 0.02).at(0, y, 0.33), IR, IR2, wear=1, spec=0.4)
    m.danger(-0.98, 0.98, 1.43, 0.28, 0.08, sd=9)

@model('ob:kd_ember')
def _(m):   # breakable: an ember urn
    m.add(jar(0.85, 0.4, 18).rough(0.01, 5), 0x4a4248, 0x2a242c, wear=0.9, spec=0.25); m.glow(lathe([(0.01, 0.8), (0.18, 0.8), (0.14, 0.86), (0.01, 0.9)], 10), LV, LV2, 1.4)
    q = rs(2)
    for i in range(5): a = i / 5 * 2 * PI + 0.3; lava(m, [(math.sin(a + 0.1 * math.sin(k * 2)) * r, y, math.cos(a + 0.1 * math.sin(k * 2)) * r) for k, (r, y) in enumerate(((0.36, 0.24), (0.402, 0.36), (0.408, 0.46), (0.375, 0.6)))], 0.014, 0.8)
    m.add(tube([(math.sin(a) * 0.235, 0.77, math.cos(a) * 0.235) for a in np.linspace(0, 2 * PI, 24)], 0.034, 6, False), GD, GD2, spec=0.5); gold_seal(m, 0, 0.42, 0.4, 0.7)

@model('ob:kd_cruc')
def _(m):   # breakable: an ore bin
    for s in (-1, 1): m.add(cube(0.84, 0.6, 0.07, 0.02).rot(0.12 * s, 0, 0).at(0, 0.36, s * 0.33), RI, RI2, wear=1, spec=0.3, gr=0.3); m.add(cube(0.07, 0.6, 0.66, 0.02).rot(0, 0, -0.12 * s).at(s * 0.42, 0.36, 0), RI, RI2, wear=1, spec=0.3, gr=0.3)
    for i in range(9): m.add(rock(0.15, 0.13, 0.14, i, 8, 2).at(-0.26 + (i % 3) * 0.26, 0.66 + 0.06 * (i % 2), -0.2 + (i // 3) * 0.2), GD if i % 3 == 1 else BS, GD2 if i % 3 == 1 else BS2, wear=1, spec=0.4 if i % 3 == 1 else 0.1)
    m.add(cube(0.98, 0.08, 0.86, 0.02).at(0, 0.64, 0), IR, IR2, wear=1, spec=0.4); m.P.pop(); m.add(cut(cube(1.0, 0.09, 0.86, 0.02), cube(0.82, 0.3, 0.66, 0)).at(0, 0.64, 0), IR, IR2, wear=1, spec=0.4); gold_seal(m, 0, 0.36, 0.385, 0.8)
    for x in (-0.34, 0.34):
        for z in (-0.3, 0.3): m.add(lathe([(0.01, -0.04), (0.1, -0.04), (0.1, 0.04), (0.01, 0.04)], 12).rot(0, 0, PI / 2).at(x, 0.08, z), IR, IR2, spec=0.4)
