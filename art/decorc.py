"""roadside of KÜL DAĞI (basalt, slag, lava), ERLİK'İN YERALTI (purple rock, bone, iron) and AK BUZUL (snow, firs, ice)"""
from deco import *
MODELS = {}; model = reg(MODELS)
BS, BS2, LV, LV2 = 0x5a4c4c, 0x2a2226, 0xff9a3c, 0xd8401a

def seams(m, L, r=0.04, lit=0.5):
    for P in L: m.glow(tube(spline(P, 3), [r, r * 1.1, r * 0.4], 5), LV, LV2, lit=lit)
def basalt(m, L, c=BS, c2=BS2):
    for i, (x, z, r, h) in enumerate(L): t = 0.09 * math.sin(i * 7.3); g = lathe([(0.01, -0.1), (r, -0.1), (r, h * 0.5), (r * 0.99, h - 0.05), (r * 0.88, h), (0.01, h + 0.02)], 6).rot(0, i * 0.4, 0); g.V[:, 1] += (g.V[:, 1] > h - 0.1) * g.V[:, 0] * t * 3; m.add(g.at(x, 0, z), c, c2, gr=0.35, f=(2, 5, 2), wear=0.8, ang=25)

@model('prop:k8_kcone', reach=3)
def _(m):
    g = lathe([(0.02, -0.1), (5.8, -0.1), (4.3, 1.1), (2.8, 2.9), (1.7, 4.9), (1.25, 5.9), (0.9, 5.6), (0.02, 5.0)], 18, lambda A, y: 1 + 0.09 * np.sin(A * 5) + 0.05 * np.sin(A * 11)).rough(0.18, 0.9, 3); m.add(g, BS, BS2, gr=0.4, f=(1.2, 2.4, 1.2), wear=0.9)
    m.glow(lathe([(0.01, 5.2), (1.0, 5.45), (1.0, 5.4), (0.01, 5.1)], 12), LV, LV2, lit=1.0); seams(m, [[(1.15 * math.cos(a), 5.8, 1.15 * math.sin(a)), (1.9 * math.cos(a + 0.1), 4.5, 1.9 * math.sin(a + 0.1)), (3.0 * math.cos(a - 0.08), 2.7, 3.0 * math.sin(a - 0.08)), (4.5 * math.cos(a + 0.05), 1.05, 4.5 * math.sin(a + 0.05))] for a in (0.4, 2.3, 4.4)], 0.11, 0.8)
@model('prop:k8_kcols')
def _(m): basalt(m, [(0, 0, 0.42, 4.2), (0.72, 0.1, 0.4, 3.3), (-0.72, 0.05, 0.4, 3.0), (0.36, 0.64, 0.4, 2.4), (-0.36, 0.64, 0.38, 2.0), (0.36, -0.62, 0.4, 3.7), (-0.36, -0.62, 0.4, 2.7), (1.08, 0.72, 0.36, 1.4), (-1.05, 0.68, 0.36, 1.1), (0, 1.22, 0.36, 0.8)]); seams(m, [[(0.12, 0.9, 1.0), (0.1, 0.4, 1.12), (0.2, 0.02, 1.55)]], 0.05); stones(m, [(1.2, 0.03, -0.4, 0.3, 0.2, 0.3)], BS, BS2)
@model('prop:k8_kcliff', reach=3)
def _(m): cliff(m, 9.6, 10.5, 1.3, 7, BS, BS2, 4, 0.05); seams(m, [[(-2.2, 7.0, 1.05), (-1.9, 5.0, 1.2), (-2.3, 2.6, 1.25), (-2.0, 0.1, 1.35)], [(2.6, 5.5, 1.1), (2.4, 3.4, 1.25), (2.8, 1.4, 1.3), (2.6, 0.1, 1.4)]], 0.14, 0.9)
@model('prop:k8_kbrazier')
def _(m):
    m.add(lathe([(0.02, 0), (0.5, 0), (0.52, 0.14), (0.3, 0.26), (0.22, 0.7), (0.26, 1.0), (0.5, 1.2), (0.62, 1.42), (0.64, 1.5), (0.56, 1.5), (0.4, 1.32), (0.02, 1.26)], 8), BS, BS2, wear=0.9, gr=0.3, ang=20); m.add(torus(0.6, 0.05, 20, 5).rot(PI / 2).at(0, 1.44, 0), BR, BR2, spec=0.5)
    for i in range(4): a = i * PI / 2 + 0.4; m.add(tube(spline([(0.55 * math.cos(a), 1.4, 0.55 * math.sin(a)), (0.74 * math.cos(a), 1.62, 0.74 * math.sin(a)), (0.66 * math.cos(a), 1.9, 0.66 * math.sin(a))], 3), [0.06, 0.04, 0.008], 5), BN, BN2, wear=0.4)
    m.glow(lathe([(0.01, 1.4), (0.46, 1.36), (0.4, 1.33), (0.01, 1.33)], 10), LV, LV2, lit=0.9); flame(m, 0, 1.36, 0, 1.05, sd=2)
@model('prop:k8_kobsid')
def _(m): [m.add(crystal(h, r, 5, i, 0.45).rot(b, i, a).at(x, 0, z), 0x3a3248, 0x18141e, spec=1.0, wear=1.0, ang=14, gr=0.15) for i, (x, z, h, r, a, b) in enumerate(((0, 0, 1.5, 0.24, 0.05, 0), (0.28, 0.2, 1.0, 0.18, -0.35, 0.2), (-0.26, 0.15, 0.85, 0.17, 0.4, 0.1), (0.05, -0.35, 0.95, 0.16, 0, -0.4), (0.1, 0.5, 0.5, 0.12, -0.1, 0.6)))]; stones(m, [(0, 0, 0.05, 0.5, 0.15, 0.6)], BS, BS2, sub=1); seams(m, [[(-0.45, 0.06, 0.4), (-0.1, 0.12, 0.55), (0.3, 0.06, 0.66)]], 0.03, 0.4)
@model('prop:k8_kanvil')
def _(m):
    m.log((0, -0.1, 0), (0, 0.5, 0), 0.42, 0x4a3a34, 0x241c1a, sd=2, seg=12); m.band((0, 0.35, 0), (0, 0.45, 0), 0.45, 0.1); P = [(-0.85, 0.98), (-0.35, 0.86), (-0.16, 0.7), (-0.32, 0.5), (0.34, 0.5), (0.2, 0.72), (0.36, 0.86), (0.6, 0.86), (0.6, 1.04), (-0.4, 1.06)]; m.add(prism(P, 0.42, 0.04, 2), IR, IR2, gr=0.3, spec=0.6, wear=1.0)
    m.log((0.0, 1.1, 0.1), (0.62, 1.16, 0.3), 0.035, WD, WD2, sd=4, seg=6); m.add(cube(0.2, 0.18, 0.34, 0.03).rot(0, 0.3, 0).at(-0.06, 1.13, 0.08), IR, IR2, spec=0.6, wear=1.0); m.glow(cube(0.5, 0.05, 0.08, 0.01, 1, 9).rot(0, -0.5, 0).at(0.2, 1.08, -0.1), 0xffb060, LV2, lit=0.5); stones(m, [(0.62, 0.05, 0.45, 0.24, 0.18, 0.22), (-0.6, 0.04, 0.4, 0.2, 0.14, 0.2)], BS, BS2)
@model('prop:k8_kchain')
def _(m):
    for s in (-1, 1): m.add(lathe([(0.02, 0), (0.26, 0), (0.2, 0.3), (0.14, 0.5), (0.12, 2.7), (0.2, 2.9), (0.02, 3.1)], 6).at(s * 0.82), BS, BS2, wear=0.9, ang=20)
    m.add(chain(line((-0.8, 2.75, 0), (0.8, 2.75, 0), 14, 0.7), 0.2, 0.034, 8, 5), IR, 0x6a3a26, spec=0.4); m.add(chain(line((-0.8, 1.9, 0), (0.8, 1.7, 0), 12, 0.5), 0.2, 0.03, 8, 5), IR, 0x6a3a26, spec=0.4)
@model('prop:k8_ktree')
def _(m):   # a burnt tree, embers still in the bark
    P = trunk(m, [(0, -0.1, 0), (0.2, 1.3, 0), (-0.1, 2.5, 0.1), (0.3, 3.6, 0)], [0.26, 0.19, 0.12, 0.03], 0x3e3434, 0x181416, 8, 3, 4, 5, bark=0.2)
    for i, (u, a, l, h) in enumerate(((0.45, 0.2, 1.4, 1.0), (0.6, 2.6, 1.3, 1.1), (0.7, 4.2, 1.5, 0.8), (0.85, 1.4, 0.9, 0.7), (0.9, 3.5, 0.7, 0.8))): b = P[int(u * (len(P) - 1))]; d = np.array([math.cos(a), 0, math.sin(a)]); m.add(tube(spline([b, b + d * l * 0.55 + UP * h * 0.4, b + d * l * 0.75 + UP * h * 0.8, b + d * l + UP * h], 3), [0.09, 0.05, 0.008], 5), 0x3e3434, 0x181416, wear=0.7); e = b + d * l * 0.6 + UP * h * 0.5; m.add(tube([e, e + d * 0.3 + UP * 0.6], [0.035, 0.005], 4), 0x3e3434, 0x181416)
    seams(m, [[(0.27, 0.2, 0.1), (0.36, 0.8, 0.08), (0.3, 1.5, 0.12)], [(-0.05, 1.6, 0.18), (-0.1, 2.1, 0.22), (-0.02, 2.6, 0.2)]], 0.025, 0.5)
@model('prop:k8_kvolc', reach=9)
def _(m):
    g = lathe([(0.02, -0.5), (25.5, -0.5), (18, 5), (11, 13), (6.8, 21), (5.0, 26.5), (3.6, 25.5), (0.02, 23)], 26, lambda A, y: 1 + 0.08 * np.sin(A * 6) + 0.05 * np.sin(A * 13)).rough(0.9, 0.18, 3); m.add(g, BS, BS2, gr=0.4, f=(0.3, 0.6, 0.3), wear=0.9)
    m.glow(lathe([(0.01, 24.2), (4.0, 25.0), (4.0, 24.8), (0.01, 24.0)], 14), LV, LV2, lit=1.5); seams(m, [[(4.8 * math.cos(a), 26.0, 4.8 * math.sin(a)), (7.6 * math.cos(a + 0.12), 19.5, 7.6 * math.sin(a + 0.12)), (12 * math.cos(a - 0.05), 12, 12 * math.sin(a - 0.05)), (19 * math.cos(a + 0.1), 4.6, 19 * math.sin(a + 0.1))] for a in (0.5, 1.7, 2.9, 4.6)], 0.5, 1.0)
@model('prop:k8_kvent')
def _(m): m.add(lathe([(0.02, -0.05), (0.98, -0.05), (0.8, 0.3), (0.55, 0.75), (0.46, 1.1), (0.34, 1.06), (0.02, 0.7)], 14, lambda A, y: 1 + 0.12 * np.sin(A * 4) + 0.06 * np.sin(A * 9)).rough(0.05, 3, 2), BS, BS2, gr=0.4, wear=0.9); m.glow(lathe([(0.01, 0.9), (0.36, 0.95), (0.34, 0.9), (0.01, 0.86)], 9), LV, LV2, lit=0.9); seams(m, [[(0.45 * math.cos(a), 1.05, 0.45 * math.sin(a)), (0.62 * math.cos(a + 0.1), 0.65, 0.62 * math.sin(a + 0.1)), (0.9 * math.cos(a), 0.12, 0.9 * math.sin(a))] for a in (0.6, 2.8, 4.7)], 0.045); stones(m, [(0.8, 0.02, 0.6, 0.22, 0.16, 0.2)], BS, BS2, sub=1)
@model('prop:k8_kstatue')
def _(m):   # the smith-giant's head, thrown down and split
    g = remesh([sphere(1.0, 3).sc(0.95, 1.12, 0.95).at(0, 1.3, 0), cube(1.3, 0.34, 0.5, 0.12).at(0, 1.72, 0.72), cube(0.34, 0.7, 0.5, 0.1).at(0, 1.36, 0.95), cube(1.0, 0.24, 0.4, 0.1).at(0, 0.88, 0.85), cube(1.3, 0.7, 0.9, 0.2).at(0, 0.5, 0.35), sphere(0.24, 2).at(1.0, 1.3, 0.1), sphere(0.24, 2).at(-1.0, 1.3, 0.1)], 0.08, 3, 1100).rot(-0.12, 0.2, 0.16); m.add(g, BS, BS2, gr=0.4, wear=1.0)
    for s in (-1, 1): m.glow(sphere(0.12, 1).sc(1.4, 0.6, 0.5).at(s * 0.36, 1.5, 0.82).rot(-0.12, 0.2, 0.16), LV, LV2, lit=0.6)
    for i in range(3): m.add(tube(spline([((i - 1) * 0.3, 0.4, 1.0), ((i - 1) * 0.36, 0.0, 1.15), ((i - 1) * 0.34, -0.3, 1.1)], 3), [0.2, 0.17, 0.05], 7).at(0, 0.3, 0), BS, BS2, wear=0.9)
    stones(m, [(1.2, 0.05, 0.6, 0.34, 0.26, 0.3), (-1.1, 0.04, 0.7, 0.3, 0.2, 0.3)], BS, BS2)

# ---- the underworld ----
ER, ER2, BNE, BNE2, PF, PF2 = 0x6a5478, 0x2e2238, 0xd8c8b8, 0x8a7468, 0xd8a0ff, 0x8a48c0
@model('prop:k8_ecliff', reach=3)
def _(m): cliff(m, 10.4, 8.4, 1.5, 7, ER, ER2, 6, 0.08); q = rs(4); [m.add(tube([(x, 0.5 + y, 1.2), (x + 0.1, y + 0.2, 1.7), (x + 0.12, y + 0.7, 2.0)], [0.16, 0.12, 0.01], 6), BNE, BNE2, wear=0.4) for x, y in zip(q.uniform(-4.4, 4.4, 7), q.uniform(0.4, 4.0, 7))]
@model('prop:k8_ecolumn', reach=3)
def _(m): m.add(tube(spline([(0, -0.3, 0), (0.2, 3, 0), (-0.1, 9, 0.1), (0.1, 15, 0), (0, 20.2, 0)], 4), [2.5, 1.35, 0.95, 1.2, 2.4], 12, prof=lambda t, A: 1 + 0.12 * np.sin(A * 4 + t * 3) + 0.08 * np.sin(A * 9 - t * 5)).rough(0.14, 0.8, 2), ER, ER2, gr=0.4, f=(0.9, 1.6, 0.9), wear=0.8); [m.add(chain([(1.2 * math.cos(a) * k, y + 0.25 * math.sin(a * 2), 1.2 * math.sin(a) * k) for a in np.linspace(0, 6.283, 22)], 0.5, 0.08, 7, 4), IR, IR2, spec=0.4) for y, k in ((4.2, 1.06), (5.0, 1.0))]
@model('prop:k8_eroots', ground=False, reach=2)
def _(m):
    q = rs(3)
    for i in range(8): a = i * 0.785; r = q.uniform(0.2, 0.9); l = q.uniform(6, 11); X, Z = r * math.cos(a), r * math.sin(a); m.add(tube(spline([(X * 0.6, 16.4, Z * 0.6), (X * 1.6, 16.4 - l * 0.35, Z * 1.4), (X * 0.9, 16.4 - l * 0.7, Z * 1.1), (X * 1.4, 16.4 - l, Z * 1.3)], 4), [0.34, 0.2, 0.12, 0.02], 6, prof=lambda t, A: 1 + 0.15 * np.sin(A * 3 + t * 12)), 0x5a4650, 0x2a1e28, gr=0.35, wear=0.6)
@model('prop:k8_ebrazier')
def _(m):
    for i in range(3): a = i / 3 * 6.283 + 0.5; m.add(tube(spline([(0.5 * math.cos(a), 0, 0.5 * math.sin(a)), (0.2 * math.cos(a), 0.6, 0.2 * math.sin(a)), (0.42 * math.cos(a), 1.15, 0.42 * math.sin(a))], 4), [0.07, 0.05, 0.05], 6), BNE, BNE2, wear=0.4)
    m.add(skull(0.95, tris=620).at(0, 0.92, -0.05), BNE, BNE2, gr=0.25, wear=0.5); m.add(lathe([(0.02, 1.62), (0.3, 1.62), (0.42, 1.78), (0.36, 1.78), (0.02, 1.7)], 9), IR, IR2, spec=0.4); flame(m, 0, 1.68, 0, 0.9, PF, PF2, 3); [m.glow(sphere(0.07, 1).at(s * 0.155, 1.37, 0.32), PF, PF2, lit=0.4) for s in (-1, 1)]
@model('prop:k8_ebones')
def _(m):
    m.add(skull(1.15, tris=700).rot(-0.2, 0.3, 0.1).at(-0.1, 0.0, 0.9), BNE, BNE2, gr=0.25, wear=0.5)
    for i in range(5): z = 0.3 - i * 0.36; k = 1 - 0.09 * i; [rib(m, [(s * 0.06, 0.95 * k, z), (s * 0.62 * k, 0.9 * k, z - 0.05), (s * 0.78 * k, 0.45 * k, z - 0.08), (s * 0.5 * k, 0.02, z - 0.05)], 0.05, BNE, BNE2, 3) for s in (-1, 1)]
    m.add(join([rock(0.1, 0.1, 0.1, i, 6, 1).at(0, 0.97 - 0.09 * i, 0.4 - i * 0.24) for i in range(8)]), BNE, BNE2, wear=0.6); stones(m, [(0.8, 0.02, 0.4, 0.2, 0.14, 0.2)], ER, ER2, sub=1)
@model('prop:k8_estele')
def _(m): m.add(block(0.72, 2.2, 0.36, 5, 0.09, 0.07, 0.3).at(0, 1.05, 0).rot(0, 0, 0.05), ER, ER2, wear=0.9, gr=0.3); [m.glow(tamga(0.7 - 0.08 * i, 0.022).at(0.02, y, 0.2).rot(0, 0, 0.05), PF, PF2, lit=0.4) for i, y in enumerate((1.75, 1.2, 0.68))]; m.add(skull(0.36, tris=220).at(0.05, 0.0, 0.42), BNE, BNE2); stones(m, [(-0.3, 0.02, 0.2, 0.2, 0.14, 0.2)], ER, ER2, sub=1)
@model('prop:k8_ecage')
def _(m):
    m.add(tube(spline([(-0.9, -0.1, 0), (-0.95, 1.8, 0), (-0.6, 3.2, 0), (0.15, 3.45, 0)], 4), [0.13, 0.1, 0.07, 0.05], 7), BNE, BNE2, wear=0.5); m.add(chain([(0.1, 3.42, 0), (0.1, 2.5, 0)], 0.14, 0.022, 8, 4), IR, IR2, spec=0.4)
    for i in range(9): a = i / 9 * 6.283; m.add(tube(spline([(0.1 + 0.05 * math.cos(a), 2.5, 0.05 * math.sin(a)), (0.1 + 0.36 * math.cos(a), 2.3, 0.36 * math.sin(a)), (0.1 + 0.4 * math.cos(a), 1.6, 0.4 * math.sin(a)), (0.1 + 0.34 * math.cos(a), 1.0, 0.34 * math.sin(a))], 2), 0.018, 4), IR, 0x6a3a26, spec=0.4)
    for y, r in ((1.0, 0.35), (1.6, 0.41), (2.2, 0.38)): m.add(torus(r, 0.026, 16, 5).rot(PI / 2).at(0.1, y, 0), IR, IR2, spec=0.4)
    m.add(lathe([(0.01, 0.95), (0.35, 0.95), (0.35, 1.0), (0.01, 1.0)], 12).at(0.1), IR, IR2); m.add(skull(0.34, tris=240).at(0.1, 1.0, 0.05), BNE, BNE2); m.glow(sphere(0.07, 1).at(0.1, 1.5, 0), PF, PF2, lit=0.6)
@model('prop:k8_echain')
def _(m):
    for s in (-1, 1): m.add(tube(spline([(s * 1.0, -0.1, 0), (s * 0.95, 1.6, 0), (s * 0.7, 2.8, 0), (s * 0.5, 3.15, 0)], 4), [0.2, 0.13, 0.03], 7).rough(0.015, 5), BNE, BNE2, wear=0.5)
    m.add(chain(line((-0.92, 2.1, 0), (0.92, 2.1, 0), 14, 0.55), 0.22, 0.036, 8, 5), IR, 0x6a3a26, spec=0.4); m.add(chain(line((-0.98, 1.2, 0), (0.98, 1.3, 0), 12, 0.4), 0.22, 0.034, 8, 5), IR, 0x6a3a26, spec=0.4); m.add(skull(0.3, tris=200).at(0, 1.2, 0.03), BNE, BNE2)
@model('prop:k8_epalace', reach=6)
def _(m):   # Erlik's palace, far off: nine horns and one lit gate
    m.add(block(27, 9, 4.4, 1, 0.6, 0.3, 4.5).at(0, 4.4, 0), ER, ER2, gr=0.35, f=(0.4, 0.9, 0.4), wear=0.7); m.add(block(15, 9, 4.0, 2, 0.5, 0.3, 4).at(0, 13, 0), ER, ER2, gr=0.35, f=(0.4, 0.9, 0.4), wear=0.7)
    for i, x in enumerate((-13, -9.6, -6.2, -3, 0, 3, 6.2, 9.6, 13)): h = (17, 21, 26, 30, 36, 30, 26, 21, 17)[i]; m.add(tube(spline([(x, 7, 0), (x * 1.04, h * 0.6, 0), (x * 0.92, h * 0.85, 0), (x * 0.8, h, 0)], 3), [1.5, 1.05, 0.5, 0.04], 7), 0x5a4668, 0x281c30, gr=0.35, f=(0.5, 1, 0.5), wear=0.7)
    m.glow(prism([(-1.8, 0), (1.8, 0), (1.8, 4.2), (0, 6.6), (-1.8, 4.2)], 0.3, 0).at(0, 0.2, 2.25), PF, PF2, lit=2.0); [m.glow(cube(0.5, 1.5, 0.2, 0, 1, 9).at(x, y, 2.2), PF, PF2, lit=0.8) for x, y in ((-9, 5), (-5.5, 5), (5.5, 5), (9, 5), (-3.4, 13), (0, 14), (3.4, 13))]
@model('prop:k8_estalag')
def _(m): [m.add(tube([(x, -0.2, z), (x + 0.03 * h, h * 0.45, z), (x - 0.02 * h, h, z)], [r, r * 0.55, 0.02], 9, prof=lambda t, A: 1 + 0.1 * np.sin(A * 4 + t * 7) + 0.09 * np.sin(t * h * 9)), ER, ER2, gr=0.35, wear=0.8) for x, z, h, r in ((0, 0, 4.5, 0.68), (-0.95, 0.4, 2.6, 0.44), (0.62, 0.7, 1.9, 0.36), (-0.3, -0.9, 3.1, 0.48), (-1.2, -0.5, 1.4, 0.3))]
@model('prop:k8_eacid')
def _(m): m.glow(lathe([(0.01, 0.06), (1.35, 0.05), (1.35, 0.03), (0.01, 0.03)], 18, lambda A, y: 1 + 0.12 * np.sin(A * 3) + 0.07 * np.sin(A * 7)), 0xa878c8, 0x54307a, lit=0.25); [m.add(rock(0.24, 0.13, 0.2, i, 7, 1).rot(0, a, 0).at(1.45 * math.cos(a), 0.03, 1.45 * math.sin(a)), ER, ER2, wear=0.9) for i, a in enumerate(np.linspace(0, 6.283, 14)[:-1])]
@model('prop:k8_eshroom')
def _(m): [shroom(m, x, 0, z, s, 0x7a5aa0, 0x34224c, sd=i) for i, (x, z, s) in enumerate(((0, 0, 3.1), (0.5, 0.25, 2.1), (0.2, 0.55, 1.4), (0.7, 0.6, 1.0)))]; [m.glow(sphere(0.045, 1).at(x, y, z), PF, PF2, lit=0.3) for x, y, z in ((0.25, 1.05, 0.52), (-0.3, 1.0, 0.45), (0.1, 1.12, 0.6), (0.6, 0.72, 0.62))]

# ---- the glacier ----
SN, SN2, IC, IC2, GR_, GR2 = 0xf2f7ff, 0xb8cce8, 0xc0e4fa, 0x5a94c8, 0x7a8698, 0x46505f
@model('prop:k8_afirs', reach=2)
def _(m):
    for x, z, H, sd in ((0, 0, 6.8, 1), (1.5, 0.7, 4.6, 2), (-1.3, 0.9, 3.8, 3)):
        m.log((x, -0.2, z), (x, H * 0.3, z), [0.17 * H / 6, 0.12 * H / 6], 0x5a4234, 0x32241c, sd=sd, seg=7); n = 5
        for i in range(n):
            u = i / (n - 1); y = H * (0.16 + 0.66 * u); r = H * 0.26 * (1 - 0.78 * u); h = H * 0.3 * (1 - 0.35 * u); f = lambda A, yy, i=i: 1 + 0.2 * np.sin(A * 5 + i * 1.7 + sd) + 0.1 * np.sin(A * 9 + i)
            g = lathe([(0.02, y + h * 0.1), (r * 0.6, y + h * 0.02), (r, y - h * 0.12), (r * 0.98, y - h * 0.04), (r * 0.5, y + h * 0.42), (0.02, y + h)], 12, f).at(x, 0, z); m.add(g, 0x3e6a5a, None, fn=lambda V, N: np.where((N[:, 1] + 0.5 * (fbm(V, 2.6, sd + 3) - 0.5) > 0.42)[:, None], mix(SN2, SN, 0.7), mix(0x1c3c38, 0x4a7a64, fbm(V, 3, sd)[:, None])), gr=0.2, wear=0.2, ang=50)
@model('prop:k8_acliff', reach=3)
def _(m): cliff(m, 9.2, 8.8, 1.3, 6, IC2, 0x3a6494, 3, 0.05, 2, (SN, SN2))
@model('prop:k8_aice')
def _(m): [m.add(crystal(h, r, 6, i, 0.3).rot(b, i, a).at(x, -0.1, z), IC, spec=0.9, wear=0.9, ang=16, gr=0.12, fn=lambda V, N, h=h: mix(IC2, 0xeaf8ff, np.clip(V[:, 1] / h, 0, 1)[:, None])) for i, (x, z, h, r, a, b) in enumerate(((0, 0, 3.2, 0.46, 0.05, 0), (0.62, 0.3, 2.2, 0.34, -0.3, 0.1), (-0.62, 0.2, 1.9, 0.32, 0.35, 0), (0.1, 0.72, 1.3, 0.25, 0, 0.45), (-0.2, -0.6, 1.7, 0.28, 0.1, -0.35)))]; stones(m, [(0, -0.02, 0.2, 1.1, 0.28, 0.9)], SN, SN2, sub=2, wear=0.1)
@model('prop:k8_arock')
def _(m): stones(m, [(0, 0.12, -0.5, 1.2, 0.6, 0.6), (1.4, 0.06, -0.5, 0.7, 0.42, 0.5), (-1.2, 0.05, -0.4, 0.6, 0.36, 0.5)], GR_, GR2, sn=True)
@model('prop:k8_aspire', reach=6)
def _(m):   # far peaks
    for i, (x, h, r) in enumerate(((0, 23, 5.4), (-6.0, 15, 4.4), (6.2, 17, 4.6), (-3.4, 10, 3.8), (3.6, 9, 3.6))): g = lathe([(r * (1 - u) ** 0.85 + 0.02, h * u) for u in np.linspace(0, 1, 11)], 22, lambda A, y, i=i, h=h: 1 + 0.2 * np.sin(A * 3 + i) + 0.13 * np.sin(A * 7 + i * 2 + y * 0.12) + 0.07 * np.sin(A * 13 + y * 0.4)).rough(0.3, 0.5, i + 2).sc(1, 1, 0.62).at(x, -0.3, -0.5 * i); m.add(g, GR_, None, fn=lambda V, N, h=h: np.where((N[:, 1] + 0.6 * (fbm(V, 0.6, 5) - 0.5) + 0.5 * V[:, 1] / h > 0.5)[:, None], mix(SN2, SN, 0.6), mix(0x4a6488, 0x7c94b8, fbm(V, 0.7, 2)[:, None])), gr=0.2, wear=0.6, ang=25)
def balbal(m, c, c2, sd=0, snow=False, s=1.0):   # a stone father: a warrior holding a cup
    g = remesh([block(0.7, 1.25, 0.46, sd, 0.14).at(0, 0.6, 0), sphere(0.29, 3).sc(0.95, 1.15, 0.9).at(0, 1.55, 0.02), cube(0.62, 0.2, 0.42, 0.08).at(0, 1.2, 0.0), cube(0.09, 0.24, 0.12, 0.03).at(0, 1.55, 0.28), cube(0.36, 0.06, 0.1, 0.02).at(0, 1.68, 0.25), cube(0.3, 0.06, 0.08, 0.02).at(0, 1.4, 0.25), tube([(-0.36, 1.1, 0.1), (-0.3, 0.75, 0.25), (-0.04, 0.72, 0.28)], 0.075, 7), tube([(0.36, 1.1, 0.1), (0.32, 0.6, 0.25), (0.06, 0.62, 0.28)], 0.075, 7), lathe([(0.02, 0), (0.07, 0), (0.1, 0.16), (0.02, 0.16)], 8).at(0, 0.72, 0.3), cube(0.68, 0.07, 0.48, 0.02).at(0, 0.46, 0.0)], 0.038, 2, 900).sc(s).rot(0, 0, 0.05); m.add(g, c, c2, gr=0.35, wear=1.0)
    if snow: m.snow(g, 0.06, 0.95, 0.5, 2, 140)
    return g
@model('prop:k8_abalbal')
def _(m): balbal(m, GR_, GR2, 2, True); stones(m, [(0, -0.02, 0.1, 0.6, 0.16, 0.5)], SN, SN2, sub=1, wear=0.1)
@model('prop:k8_alamp')
def _(m):
    m.log((0, -0.1, 0), (0.03, 2.3, 0), [0.1, 0.08], 0x6a5040, 0x3a2c24, sd=3, seg=8); m.add(cube(0.5, 0.08, 0.5, 0.02).at(0.03, 1.72, 0), WD, WD2, gr=0.3); m.add(cube(0.62, 0.1, 0.62, 0.03).at(0.03, 2.28, 0), WD, WD2, gr=0.3); [m.log((0.03 + sx * 0.2, 1.72, sz * 0.2), (0.03 + sx * 0.2, 2.26, sz * 0.2), 0.03, WD, WD2, sd=sx + sz * 2 + 9, seg=5) for sx in (-1, 1) for sz in (-1, 1)]
    g = lathe([(0.02, 2.3), (0.46, 2.3), (0.3, 2.46), (0.02, 2.6)], 8).at(0.03); m.add(g, SN, SN2, wear=0.1); m.glow(lathe([(0.01, 1.78), (0.12, 1.8), (0.16, 1.98), (0.1, 2.18), (0.01, 2.2)], 8).at(0.03), 0xffc868, 0xff9a3a, lit=1.0); icicles(m, -0.24, 0.3, 2.26, 0.3, 5, 0.22, 3); stones(m, [(0, -0.02, 0.05, 0.4, 0.16, 0.36)], SN, SN2, sub=1, wear=0.1)
@model('prop:k8_atree')
def _(m):   # the wishing birch: bare, hung with cloth strips
    P = trunk(m, [(0, -0.1, 0), (0.08, 1.3, 0), (-0.05, 2.5, 0), (0.1, 3.6, 0)], [0.14, 0.1, 0.06, 0.015], 0xe0dcd8, 0x8a8684, 8, 2, 4, 3, bark=0.06); [m.add(cube(0.12, 0.03, 0.05, 0).at(0.02 * i, 0.3 + 0.34 * i, 0.11 - 0.006 * i), 0x2a2828, wear=0) for i in range(7)]
    for i, (u, a, l, h) in enumerate(((0.45, 0.3, 0.8, 0.8), (0.55, 2.5, 0.8, 0.7), (0.68, 4.4, 0.7, 0.7), (0.8, 1.4, 0.5, 0.6))):
        b = P[int(u * (len(P) - 1))]; d = np.array([math.cos(a), 0, math.sin(a)]); e = b + d * l + UP * h; m.add(tube(spline([b, b + d * l * 0.6 + UP * h * 0.4, e], 3), [0.045, 0.006], 5), 0xd8d4d0, 0x7a7674); f = b + d * l * 0.6 + UP * h * 0.4; m.add(cloth(0.09, 0.5, 2, 5, 0.03, 0.6, 0.2, i).at(*f), (0xb03a2c, 0x3a6a9a, 0xe0b04a, 0xf0ece0)[i], wear=0.1, ang=60)
    stones(m, [(0, -0.03, 0.05, 0.6, 0.18, 0.5)], SN, SN2, sub=1, wear=0.1)
@model('prop:k8_asled')
def _(m):
    for s in (-1, 1): m.add(tube(spline([(s * 0.36, 0.06, -1.05), (s * 0.36, 0.05, 0.6), (s * 0.36, 0.16, 1.1), (s * 0.34, 0.5, 1.35)], 4), 0.045, 6), WD, WD2, wear=0.8); [m.log((s * 0.36, 0.06, z), (s * 0.34, 0.38, z), 0.03, WD, WD2, sd=int(z * 9 + s) + 9, seg=5) for z in (-0.8, 0, 0.7)]
    for i in range(4): m.plank((-0.3 + i * 0.2, 0.4, -1.0), (-0.3 + i * 0.2, 0.4, 0.85), 0.18, 0.04, WD, WD2, i, (0, 1, 0))
    g = remesh([sphere(0.34, 2).sc(1, 0.7, 1.1).at(0, 0.62, -0.4), cube(0.55, 0.34, 0.5, 0.1).at(0, 0.6, 0.3)], 0.06, 3, 300); m.add(g, 0xa08058, 0x6a5038, gr=0.35, wear=0.4); m.add(rope(line((-0.36, 0.45, 0.0), (0.36, 0.45, 0.0), 8, -0.45), 0.025, 5), 0xd8c49a, 0x8a7450); m.snow(g, 0.06, 0.9, 0.5, 2, 90)
def yurt(m, R, felt, felt2, band, snow=False, sd=0):
    h = R * 0.62; w = lathe([(0.02, -0.05), (R, -0.05), (R * 1.01, h * 0.5), (R * 0.99, h), (0.02, h)], 24, lambda A, y: 1 + 0.012 * np.sin(A * 12)); r = lathe([(0.02, h), (R * 1.05, h - 0.06), (R * 1.03, h + 0.06), (R * 0.62, h + R * 0.36), (R * 0.2, h + R * 0.52), (R * 0.18, h + R * 0.58), (0.02, h + R * 0.6)], 24, lambda A, y: 1 + 0.015 * np.sin(A * 12)); m.add(w, felt, felt2, gr=0.2, f=(2, 4, 2), wear=0.3); m.add(r, felt, felt2, gr=0.2, f=(2, 3, 2), wear=0.4)
    for y in (h * 0.3, h * 0.86): m.add(tube([(R * 1.02 * math.cos(a), y, R * 1.02 * math.sin(a)) for a in np.linspace(0, 6.283, 26)], 0.05, 5, False), band, 0x5c1c1c, gr=0.3)
    for i in range(8): a = i / 8 * 6.283; m.add(rope([(R * 1.05 * math.cos(a), h, R * 1.05 * math.sin(a)), (R * 0.66 * math.cos(a), h + R * 0.36, R * 0.66 * math.sin(a)), (R * 0.2 * math.cos(a), h + R * 0.55, R * 0.2 * math.sin(a))], 0.022, 4), 0x9a7a50, 0x5a4028)
    m.add(torus(R * 0.2, 0.04, 14, 5).rot(PI / 2).at(0, h + R * 0.6, 0), WD, WD2); m.add(cube(R * 0.42, h * 0.86, 0.12, 0.03).at(0, h * 0.42, R * 0.99), 0xa84a2c, 0x5c241c, gr=0.3, f=(8, 2, 8)); m.add(tube([(-R * 0.23, 0, R * 1.05), (-R * 0.23, h * 0.88, R * 1.05), (R * 0.23, h * 0.88, R * 1.05), (R * 0.23, 0, R * 1.05)], 0.05, 5), WD, WD2); m.glow(cube(R * 0.1, h * 0.7, 0.03, 0, 1, 9).at(R * 0.02, h * 0.4, R * 0.99 + 0.075), 0xffb858, 0xf08a34, lit=0.8)
    m.add(prism([(0, 0.16), (-0.1, 0), (0, -0.16), (0.1, 0)], 0.02, 0).at(-R * 0.1, h * 0.55, R * 0.99 + 0.075), GD2, spec=0.4)
    if snow: m.snow(r, 0.1, 0.8, 0.3, 2, 220)
@model('prop:k8_ayurt', reach=1.6)
def _(m): yurt(m, 2.3, 0xd8ccb4, 0x9a8c78, 0x3a5a8a, True); stones(m, [(1.9, 0, 1.4, 0.6, 0.25, 0.5), (-2.0, 0, 1.1, 0.5, 0.22, 0.5)], SN, SN2, wear=0.1)
