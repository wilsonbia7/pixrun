"""roadside of TAKLAMAKAN (clay, sand, poplars) and YILDIZ VADİSİ (night steppe)"""
from decorc import *
MODELS = {}; model = reg(MODELS)
CL, CL2, SD, SD2 = 0xd8a468, 0x94623c, 0xf0c888, 0xc08a50

@model('prop:k8_tdune', reach=3)
def _(m):
    n, k = 16, 10; V, F = [], []
    for i in range(n + 1):
        for j in range(k + 1): x = -7.3 + 14.4 * i / n; z = -4.4 + 8.8 * j / k; u = 1 - min(1, math.hypot(x / 7.3, z / 4.4)); c = 0.9 * math.sin(x * 0.42 + 0.6); s = z - c; h = 3.1 * u ** 0.75 * (math.exp(-max(0, s) * 0.95) if s > 0 else math.exp(s * 0.36)); V.append((x, h - 0.12 - (0.6 if u == 0 else 0), z))
    for i in range(n):
        for j in range(k): a = i * (k + 1) + j; F.append([a, a + 1, a + k + 2, a + k + 1])
    m.add(Geo(V, F), SD, None, fn=lambda V, N: mix(SD2, SD, np.clip(0.5 + 0.35 * np.sin(V[:, 2] * 9 + V[:, 0] * 1.5 + 2 * vn(V, 0.8, 2)) + 0.5 * (N[:, 1] - 0.7), 0, 1)[:, None]), gr=0.12, wear=0.8, ang=70)
def claywall(m, x, z, w, h, d, sd, top=0.16, ry=0): g = block(w, h, d, sd, 0.12, 0.09, 0.36); g.V[:, 1] += (g.V[:, 1] > h * 0.4) * (fbm(g.V * [1, 0, 1] + sd, 1.8, sd) - 0.55) * top * 4; m.add(g.at(0, h / 2 - 0.1, 0).rot(0, ry, 0).at(x, 0, z), CL, CL2, gr=0.35, f=(1.6, 7, 1.6), wear=0.8)
@model('prop:k8_ttower', reach=2)
def _(m):   # a beacon tower of beaten clay
    g = lathe([(0.02, -0.3), (1.35, -0.3), (1.25, 1.5), (1.05, 3.6), (0.95, 5.4), (0.02, 5.4)], 4).rot(0, PI / 4); g = cube(2.3, 5.8, 2.3, 0.16, 2, 0.5); g.V *= np.stack([1 - 0.12 * (g.V[:, 1] / 2.9 + 1) / 2 * 2] * 1 + [np.ones(len(g.V))] + [1 - 0.12 * (g.V[:, 1] / 2.9 + 1)], 1) if False else 1; k = 1 - 0.14 * (g.V[:, 1] / 2.9 + 1); g.V[:, 0] *= k; g.V[:, 2] *= k; m.add(g.rough(0.06, 1.6, 2).at(0, 2.6, 0), CL, CL2, gr=0.4, f=(1.4, 6, 1.4), wear=0.8)
    for y in (1.3, 2.7, 4.1): [m.log((sx * 0.35 + 0.2, y, -1.35 + 0.1 * y), (sx * 0.35 + 0.2, y, 1.3 - 0.1 * y), 0.07, WD, WD2, sd=int(y * 3 + sx), seg=6) for sx in (-1, 1)]
    m.add(cube(2.1, 0.2, 2.1, 0.05).at(0, 5.55, 0), WD, WD2, gr=0.35)
    for i in range(12): s = i % 4; t = (i // 4 - 1) * 0.62; x, z = ((t, 0.9), (0.9, t), (t, -0.9), (-0.9, t))[s]; m.add(block(0.42, 0.62, 0.42, i, 0.07, 0.07, 0.3).at(x, 5.95, z), CL, CL2, wear=0.9) if i != 5 else None
    m.log((0, 5.6, 0), (0.02, 7.1, 0), 0.05, WD, WD2, sd=3, seg=6); m.add(cloth(0.85, 0.5, 7, 5, 0.06, 1.0, 0.3, 2).at(0.46, 7.0, 0), 0xa83a2c, 0x5c1c1c, ang=60); m.glow(cube(0.3, 0.55, 0.05, 0, 1, 9).at(0, 3.4, 0.98), 0xffb050, 0xd87828, lit=0.6)
    claywall(m, 1.35, 0.7, 0.9, 1.5, 0.5, 5); stones(m, [(1.2, 0.0, 1.3, 0.5, 0.3, 0.4)], SD, SD2, wear=0.2)
@model('prop:k8_twall')
def _(m): claywall(m, -1.6, 0, 2.2, 2.9, 0.62, 3, 0.2); claywall(m, 0.5, 0.05, 2.0, 2.1, 0.6, 6, 0.24); claywall(m, 2.0, 0.0, 1.0, 1.0, 0.56, 8, 0.24); [m.log((x, y, -0.5), (x, y, 0.5), 0.06, WD, WD2, sd=int(x * 9 + y), seg=6) for x, y in ((-2.2, 2.0), (-1.4, 2.0), (-0.6, 1.4), (0.4, 1.4))]; stones(m, [(-0.6, -0.05, 0.6, 1.3, 0.34, 0.5), (1.5, -0.05, 0.5, 1.0, 0.3, 0.6)], SD, SD2, wear=0.2); m.add(jar(0.62, 0.26, 12).rot(0.0, 0, 0.0).at(0.2, 0.18, 0.75), 0xb06a3c, 0x74402a, wear=0.7)
@model('prop:k8_tpoplar', reach=1.6)
def _(m):   # Euphrates poplar: a twisted trunk, a gold crown
    P = trunk(m, [(0, -0.2, 0), (0.35, 0.8, 0.1), (-0.1, 1.6, 0), (0.25, 2.4, 0)], [0.3, 0.22, 0.16, 0.08], 0x8a7258, 0x4a3a2c, 9, 4, 4, 5, bark=0.2); [m.add(tube(spline([P[k], P[k] + np.array(d) * 0.6 + UP * 0.3, P[k] + np.array(d) + UP * h], 3), [0.12, 0.06, 0.02], 6), 0x8a7258, 0x4a3a2c, wear=0.7) for k, d, h in ((7, (0.9, 0, 0.2), 0.6), (8, (-0.8, 0, -0.1), 0.7), (10, (0.2, 0, 0.6), 0.5))]
    for i, (x, y, z, r) in enumerate(((0.2, 3.0, 0, 0.85), (1.1, 2.35, 0.2, 0.6), (-0.95, 2.45, -0.1, 0.62), (0.3, 2.35, 0.6, 0.5))): crown(m, (x, y, z), (r, r * 0.72, r), 0xf0b83c, 0x8a5420, i, 76, 0.27, 2, 0.5)
@model('prop:k8_tbush', reach=0.12)
def _(m): m.grass(0, 0, 60, 0.7, 0.55, 0xa08a48, 0xf0dc90, 3); q = rs(2); [m.add(tube([(0, 0, 0), (0.3 * math.cos(a), 0.45, 0.3 * math.sin(a)), (0.6 * math.cos(a), 0.7, 0.6 * math.sin(a))], [0.025, 0.006], 4), 0x7a5a3c, wear=0) for a in q.uniform(0, 6.3, 7)]
@model('prop:k8_tmesa', reach=5)
def _(m):
    bands = lambda V, N: mix(mix(0x9a5230, 0xc88a50, (0.5 + 0.5 * np.sin(V[:, 1] * 2.1 + 1.2 * vn(V, 0.3, 2)))[:, None]), 0xd0a468, np.clip(N[:, 1] - 0.55, 0, 1)[:, None] * 2)
    g = lathe([(0.02, -0.3), (11.6, -0.3), (9.6, 1.6), (8.4, 2.4), (7.9, 6.2), (7.3, 6.6), (6.9, 9.6), (6.4, 10.2), (0.02, 10.4)], 24, lambda A, y: 1 + 0.12 * np.sin(A * 3 + 1) + 0.06 * np.sin(A * 8) + 0.03 * np.sin(A * 17)).sc(1, 1, 0.74).rough(0.35, 0.5, 3); m.add(g, CL, None, fn=bands, gr=0.25, f=(0.6, 2, 0.6), wear=0.9, ang=30)
    m.add(lathe([(0.02, 0), (1.7, 0), (1.3, 2), (1.1, 6.8), (1.5, 7.2), (1.3, 8.2), (0.02, 8.4)], 12, lambda A, y: 1 + 0.12 * np.sin(A * 4)).rough(0.2, 0.7, 2).at(9.6, 0, 3.4), CL, None, fn=bands, gr=0.25, wear=0.9)
@model('prop:k8_tlamp')
def _(m):
    m.log((0, -0.1, 0), (0.05, 2.4, 0), [0.09, 0.07], WD, WD2, sd=1, seg=8); m.log((-0.2, 2.2, 0), (0.6, 2.34, 0), [0.05, 0.04], WD, WD2, sd=2, seg=6); m.add(rope([(0.45, 2.3, 0), (0.45, 2.05, 0)], 0.016, 4), 0xc8a878)
    g = lathe([(0.02, 1.5), (0.12, 1.5), (0.2, 1.66), (0.2, 1.84), (0.12, 2.0), (0.06, 2.06), (0.02, 2.06)], 12).at(0.45); m.add(g, 0xb8703c, 0x7a4428, wear=0.7); [m.glow(prism([(0, 0.09), (-0.05, 0), (0, -0.09), (0.05, 0)], 0.02, 0).at(0, 1.76, 0.2).rot(0, a, 0).at(0.45), 0xffd070, 0xffa040, lit=0.5) for a in np.linspace(0, 6.283, 7)[:-1]]
    m.add(cloth(0.36, 0.8, 4, 6, 0.04, 1.0, 0.3, 3).at(-0.08, 2.18, 0.05), 0x2e6a7a, 0x1c3a48, ang=60); stones(m, [(0.05, 0, 0.05, 0.4, 0.2, 0.36)], CL, CL2, sub=1)
@model('prop:k8_tbones')
def _(m): m.add(skull(0.7, tris=420).rot(-0.4, 0.1, 0).at(0, -0.08, 1.4), BN, BN2, wear=0.5); [[rib(m, [(s * 0.04, 0.62, z), (s * 0.55, 0.6, z), (s * 0.7, 0.25, z), (s * 0.6, -0.05, z)], 0.045, sub=3) for s in (-1, 1)] for z in (0.7, 0.3, -0.1, -0.5, -0.9)]; m.add(join([rock(0.09, 0.09, 0.09, i, 6, 1).at(0, 0.62 - 0.02 * i, 1.0 - i * 0.24) for i in range(11)]), BN, BN2, wear=0.6); stones(m, [(0.2, -0.05, 0.1, 0.9, 0.16, 1.2)], SD, SD2, wear=0.1)
def ovoo(m, sd, c, c2, rags):
    q = rs(sd)
    for r, y, n in ((0.62, 0.08, 8), (0.46, 0.3, 6), (0.3, 0.52, 4), (0.12, 0.72, 2)): [m.add(rock(0.24, 0.17, 0.22, int(y * 50) + i, 8, 1).at(r * math.cos(i / n * 6.283 + y), y, r * math.sin(i / n * 6.283 + y)), c, c2, gr=0.3, wear=0.9) for i in range(n)]
    m.log((0, 0.4, 0), (0.05, 2.7, 0), 0.045, WD, WD2, sd=3, seg=6)
    for i in range(6): a = i * 1.05; m.add(cloth(0.12, q.uniform(0.6, 1.1), 2, 6, 0.05, 0.6, 0.2, i, sway=0.25).rot(0, a, 0).at(0.04 * math.cos(a) + 0.04, 2.6 - 0.16 * i, 0.04 * math.sin(a)), rags[i % len(rags)], wear=0.1, ang=60)
@model('prop:k8_tovoo')
def _(m): ovoo(m, 2, CL, CL2, (0x2e6a9a, 0xc83a2c, 0xf0ece0, 0xe8b84a))
@model('prop:k8_twell')
def _(m):
    [m.add(block(0.5, 0.3, 0.32, i + k * 9, 0.05, 0.04, 0.3).rot(0, -a + PI / 2, 0).at(0.95 * math.cos(a), 0.14 + k * 0.3, 0.95 * math.sin(a)), CL, CL2, wear=0.9) for k in range(2) for i, a in enumerate(np.linspace(0, 6.283, 13)[:-1] + k * 0.26)]
    m.add(lathe([(0.01, 0.2), (0.8, 0.2), (0.8, 0.16), (0.01, 0.16)], 14), 0x2a5a6a, 0x16323c, spec=0.9, wear=0)
    for s in (-1, 1): m.log((s * 1.05, 0, 0), (s * 0.95, 1.9, 0), 0.07, WD, WD2, sd=s + 4, seg=7)
    m.log((-1.15, 1.85, 0), (1.15, 1.85, 0), 0.08, WD, WD2, sd=7, seg=7); m.add(rope([(0.1, 1.85, 0.08), (0.1, 1.05, 0.08)], 0.02, 4), 0xc8a878); m.add(lathe([(0.02, 0.78), (0.13, 0.78), (0.17, 1.05), (0.15, 1.05), (0.02, 0.85)], 9).at(0.1, 0, 0.08), WD, WD2); m.add(jar(0.55, 0.22, 11).at(1.05, 0, 0.75), 0xb06a3c, 0x74402a, wear=0.7)
def beast(m, c, c2, camel, saddle=True):   # a resting camel / a standing horse, simple and readable from the road
    if camel: P = [sphere(0.52, 3).sc(0.86, 0.8, 1.5).at(0, 0.62, 0), sphere(0.25, 2).sc(0.9, 1.3, 0.9).at(0, 1.12, 0.3), sphere(0.24, 2).sc(0.9, 1.25, 0.9).at(0, 1.1, -0.34), tube(spline([(0, 0.62, 0.75), (0, 0.72, 1.12), (0, 1.3, 1.3), (0, 1.58, 1.34)], 4), [0.24, 0.16, 0.12, 0.12], 9), sphere(0.17, 2).sc(0.8, 0.8, 1.5).at(0, 1.62, 1.5)] + [tube([(s * 0.36, 0.42, z), (s * 0.44, 0.14, z + 0.2), (s * 0.4, 0.08, z - 0.24)], [0.15, 0.11, 0.09], 7) for s in (-1, 1) for z in (0.45, -0.5)]
    else: P = [sphere(0.36, 3).sc(0.84, 0.92, 1.75).at(0, 1.02, 0), sphere(0.33, 2).sc(0.88, 1, 1).at(0, 1.06, -0.42), tube(spline([(0, 1.12, 0.45), (0, 1.38, 0.72), (0, 1.56, 0.92)], 4), [0.26, 0.17, 0.12], 9), tube([(0, 1.58, 0.9), (0, 1.44, 1.2), (0, 1.36, 1.36)], [0.13, 0.1, 0.07], 8)] + [tube([(s * 0.17, 0.9, z), (s * 0.18, 0.5, z + 0.02), (s * 0.17, 0.02, z)], [0.13, 0.07, 0.06], 7) for s in (-1, 1) for z in (0.44, -0.5)]
    m.add(remesh(P, 0.05, 3, 900), c, c2, gr=0.25, f=(4, 4, 4), wear=0.3)
    for s in (-1, 1): m.add(tube([(s * 0.07, 1.7, 1.36 if camel else 0.9), (s * 0.1, 1.86 if camel else 1.76, 1.34 if camel else 0.88)], [0.04, 0.008], 5), c, c2)
    if camel: m.add(cube(1.0, 0.1, 0.5, 0.04).fn(lambda V: np.c_[V[:, 0], V[:, 1] - 0.55 * np.abs(V[:, 0]) ** 1.6, V[:, 2]]).at(0, 1.1, -0.02), 0xa83a2c, 0x5c1c1c, gr=0.3); [m.add(jar(0.42, 0.17, 9).at(s * 0.56, 0.4, 0.0), 0xb06a3c, 0x74402a) for s in (-1, 1)]
    else: m.add(leafset(26, (0, 1.52, 0.6), (0.05, 0.22, 0.3), 0.26, 2, 0.8, -1), 0x2a1e1a, 0x140e0c, wear=0, ang=30); m.add(tube(spline([(0, 1.15, -0.78), (0, 0.95, -1.0), (0, 0.45, -1.05)], 3), [0.07, 0.1, 0.02], 6), 0x2a1e1a, 0x140e0c); m.add(cube(0.7, 0.09, 0.5, 0.04).fn(lambda V: np.c_[V[:, 0], V[:, 1] - 1.3 * np.abs(V[:, 0]) ** 1.8, V[:, 2]]).at(0, 1.38, 0.05), 0xa83a2c, 0x5c1c1c, gr=0.3); m.add(cube(0.34, 0.12, 0.4, 0.05).at(0, 1.44, 0.05), 0x7a4a2c, 0x4a2a1c)
@model('prop:k8_tcamel')
def _(m): beast(m, 0xb88a58, 0x7a5636, True)

# ---- the valley of stars ----
GN, GN2, NT, NT2 = 0x5a7050, 0x263a3c, 0x7a7e98, 0x42465e
@model('prop:k8_ykurgan', reach=3)
def _(m):
    g = lathe([(0.02, -0.6), (5.4, -0.6), (4.6, 0.5), (3.4, 1.6), (1.9, 2.6), (0.02, 3.0)], 20, lambda A, y: 1 + 0.05 * np.sin(A * 5)).rough(0.12, 0.8, 2); m.add(g, GN, GN2, gr=0.35, f=(1.2, 1.2, 1.2), wear=0.3)
    [m.add(rock(0.36, 0.3, 0.3, i, 8, 1).at(5.0 * math.cos(a), 0.12, 5.0 * math.sin(a)), NT, NT2, wear=0.9) for i, a in enumerate(np.linspace(0, 6.283, 17)[:-1])]; m.add(block(0.8, 1.3, 0.3, 3, 0.08, 0.06, 0.4).rot(0, 0, 0.08).at(0, 3.3, 0), NT, NT2, wear=0.9); m.glow(tamga(1.0, 0.035).at(-0.05, 3.4, 0.18), 0xffe8b0, 0xd8a858, lit=0.4); [m.grass(3.6 * math.cos(a), 3.6 * math.sin(a), 10, 0.5, 0.5, 0x33504a, 0x90a878, int(a * 9), y=1.35) for a in (0.5, 1.7, 3.0, 4.2, 5.4)]
@model('prop:k8_ytuft', reach=0.12)
def _(m): m.grass(0, 0, 54, 0.5, 0.46, 0x4a7058, 0xb8d098, 3); q = rs(3); [m.add(sphere(0.03, 1).at(0.3 * math.cos(a), h, 0.3 * math.sin(a)), 0xe8e4ff, wear=0) for a, h in zip(q.uniform(0, 6.3, 6), q.uniform(0.35, 0.55, 6))]
@model('prop:k8_ybalbal')
def _(m): balbal(m, NT, NT2, 4, False, 1.05); m.grass(0, 0.2, 22, 0.3, 0.45, 0x2c4a48, 0x90a878, 2)
@model('prop:k8_yfire')
def _(m): [m.add(rock(0.2, 0.16, 0.18, i, 7, 1).at(0.62 * math.cos(a), 0.06, 0.62 * math.sin(a)), NT, NT2, wear=0.9) for i, a in enumerate(np.linspace(0, 6.283, 10)[:-1])]; [m.log((0.42 * math.cos(a), 0.05, 0.42 * math.sin(a)), (-0.1 * math.cos(a), 0.42, -0.1 * math.sin(a)), 0.055, 0x4a3428, 0x1c1412, sd=i, seg=6) for i, a in enumerate((0.3, 1.6, 2.9, 4.1, 5.3))]; m.glow(sphere(0.26, 1).sc(1, 0.3, 1).at(0, 0.1, 0), 0xff8a3a, 0xd84818, lit=1.0); flame(m, 0, 0.12, 0, 1.25, sd=4, n=5)
@model('prop:k8_yring')
def _(m):
    for i, a in enumerate(np.linspace(0, 6.283, 10)[:-1]): h = 2.3 + 0.9 * math.sin(i * 2.7); m.add(block(0.85, h, 0.5, i, 0.1, 0.09, 0.5).at(0, h / 2 - 0.1, 0).rot(0.05 * math.sin(i), -a + PI / 2, 0.05 * math.cos(i * 3)).at(4.4 * math.cos(a), 0, 4.4 * math.sin(a)), NT, NT2, gr=0.35, wear=0.9); m.glow(tamga(0.8, 0.028).at(0, h * 0.62, 0.27).rot(0, -a - PI / 2, 0).at(4.4 * math.cos(a), 0, 4.4 * math.sin(a)), 0xffe8b0, 0xd8a858, lit=0.3) if i % 2 else None
    for a in (0.0, 2.09): m.add(block(2.6, 0.5, 0.6, int(a * 9) + 3, 0.09, 0.08, 0.6).at(0, 0, 0).rot(0, -a - 0.35 + PI / 2, 0).at(4.3 * math.cos(a + 0.35), 3.1, 4.3 * math.sin(a + 0.35)), NT, NT2, wear=0.9)
@model('prop:k8_yarc', reach=2)
def _(m): P = spline([(0.2, -0.3, 0), (-0.2, 3.4, 0), (-1.8, 6.4, 0), (-4.4, 7.7, 0), (-6.4, 7.0, 0), (-7.3, 5.6, 0)], 4); m.add(tube(P, [0.8, 0.62, 0.5, 0.42, 0.3, 0.1], 9).rough(0.1, 1.3, 2), NT, NT2, gr=0.35, wear=0.9); [m.glow(tamga(1.0, 0.04).at(*(P[k] + np.array([0.0, 0, r]))), 0xffe8b0, 0xd8a858, lit=0.4) for k, r in ((3, 0.68), (7, 0.6), (11, 0.5))]; stones(m, [(0.3, 0, 0.6, 0.6, 0.4, 0.5), (-0.6, 0, -0.5, 0.5, 0.3, 0.5)], NT, NT2); m.add(rope([P[-3], P[-3] - UP * 1.2], 0.02, 4), 0xc8a878); m.glow(crystal(0.5, 0.13, 5, 2, 0.5, 0).rot(PI).at(*(P[-3] - UP * 1.2)), 0xfff0c8, 0xf0c070, lit=0.6)
@model('prop:k8_ycrater', reach=4)
def _(m):   # where a star came down
    n = 24; g = lathe([(3.0, -0.5), (4.6, 0.1), (6.4, 1.6), (7.6, 1.9), (9.6, 0.9), (13.6, -0.5)], n, lambda A, y: 1 + 0.06 * np.sin(A * 5) + 0.04 * np.sin(A * 9), cap=False); g = g if g.vnor()[2 * n][1] > 0 else g.flip(); m.add(g.sc(1, 1, 0.56).rough(0.2, 0.6, 2), 0x5a5a78, 0x2e3048, gr=0.35, wear=0.8, ang=50)
    for i, (x, z, h, r, a) in enumerate(((0, 0, 4.4, 0.8, 0.12), (1.5, 0.3, 2.7, 0.5, -0.4), (-1.3, 0.4, 2.3, 0.5, 0.45))): m.add(crystal(h, r, 6, i, 0.35).rot(0.1, i, a).at(x, -0.3, z), 0xffe8b8, spec=0.8, wear=0.9, ang=16, fn=lambda V, N, h=h: mix(0x6a5a78, 0xffecc0, np.clip(V[:, 1] / h, 0, 1)[:, None]))
    m.glow(lathe([(0.01, -0.1), (3.2, -0.2), (3.2, -0.25), (0.01, -0.2)], 16).sc(1, 1, 0.56), 0xffd890, 0xa87848, lit=1.0)
@model('prop:k8_yshard')
def _(m): [m.add(crystal(h, r, 6, i, 0.4).rot(b, i, a).at(x, -0.1, z), 0xffe8b8, spec=0.8, wear=0.9, ang=16, fn=lambda V, N, h=h: mix(0x6a5a78, 0xffecc0, np.clip(V[:, 1] / h, 0, 1)[:, None])) for i, (x, z, h, r, a, b) in enumerate(((0, 0, 1.9, 0.26, 0.2, 0), (0.42, 0.15, 1.1, 0.18, -0.4, 0.2), (-0.34, 0.2, 0.8, 0.15, 0.6, 0.1)))]; stones(m, [(0.1, -0.02, 0.1, 0.8, 0.22, 0.7), (-0.6, 0, 0.4, 0.26, 0.18, 0.24)], 0x5a5a78, 0x2e3048); m.glow(crystal(0.8, 0.07, 5, 2, 0.5, 0).rot(0.1, 0, 0.2).at(0.12, 0.2, 0.2), 0xfff4d8, 0xf0c070, lit=0.5)
@model('prop:k8_ypoplar', reach=1.6)
def _(m):
    trunk(m, [(0, -0.1, 0), (0.05, 2.5, 0), (0, 5.8, 0)], [0.17, 0.12, 0.04], 0x8a8494, 0x4a4658, 7, 2, 4, 3); f = shade((0, 4.1, 0), (1, 3.2, 1), 0x86a886, 0x1e3a40)
    m.add(lathe([(0.02, 1.0), (0.42, 1.5), (0.6, 2.6), (0.52, 4.2), (0.3, 5.9), (0.02, 7.1)], 12, lambda A, y: 1 + 0.16 * np.sin(A * 4 + y * 2.2) + 0.1 * np.sin(A * 7 - y * 3)).rough(0.06, 2.2, 3), 0x86a886, fn=f, wear=0.1, gr=0.35, ang=60); m.add(leafset(150, (0, 4.0, 0), (0.6, 3.0, 0.6), 0.3, 3, -0.25, -1, 0.34, 0.45), 0x86a886, fn=f, wear=0, gr=0.35, ang=35)
@model('prop:k8_yyurt', reach=1.6)
def _(m): yurt(m, 2.6, 0xd0c8b8, 0x847c78, 0xa83a2c); [m.log((3.0 * math.cos(a), 0, 3.0 * math.sin(a)), (3.0 * math.cos(a), 0.7, 3.0 * math.sin(a)), 0.05, WD, WD2, sd=int(a * 9), seg=6) for a in (0.2, 0.6)]
@model('prop:k8_yhorse')
def _(m): beast(m, 0xc8c4cc, 0x8a869a, False)
