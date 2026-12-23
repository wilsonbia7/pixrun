"""V39 · the people of the road: the white-bearded elder, the blind bard, the shepherd girl (and her lost kid), the smith's apprentice,
the caravan man (and his pack camel's load), the wounded raider.
Everybody faces -z. fk_<k>b body (origin = the ground), fk_<k>h head (pivot = the neck, y 1.44 · S), fk_<k>a right arm (pivot = the shoulder,
hanging down, what the hand holds is on it), fk_<k>l left arm; fk_kid the little goat, fk_mat what lies about them"""
from lib import *
MODELS = {}; model = reg(MODELS)
def ell(x, y, z, rx, ry, rz, a=0, b=0, c=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(a, b, c).at(x, y, z)
def skin(L, tris, vox=0.022, sm=3): return remesh(join(L), vox, sm, tris)
SK1, SK2 = 0xd8a27a, 0x9a6648
def robe(m, c, c2, y0=0.05, w=0.27, waist=0.19, sh=0.215, folds=11, amp=0.12, hem=None, sd=1, open_=False):   # a coat to the shins, belted, its folds pulled by the belt
    ph = rs(sd).uniform(0, 6); prof = [(0.09, 1.45), (sh * 0.8, 1.42), (sh, 1.33), (sh * 0.99, 1.2), (waist, 0.98), (waist * 1.08, 0.9), (w * 0.86, 0.6), (w, y0 + 0.12), (w * 1.03, y0)]
    g = lathe([(r, y) for r, y in prof[::-1]], 34, flute=lambda A, y: 1 + amp * max(0, 1 - y / 0.98) ** 1.2 * (0.6 * np.sin(A * folds + ph + y * 2) + 0.4 * np.sin(A * 5 + ph)), cap=False).sc(1.12, 1, 0.82); m.add(g, c, c2, wear=0.45, f=(9, 3, 9), gr=0.35, ang=75)
    m.add(lathe([(w * 1.0, y0 - 0.005), (w * 1.05, y0 + 0.01), (w * 1.035, y0 + 0.09)], 34, flute=lambda A, y: 1 + amp * 0.95 * (0.6 * np.sin(A * folds + ph + y * 2) + 0.4 * np.sin(A * 5 + ph)), cap=False).sc(1.12, 1, 0.82), hem or GD2, c2)
    m.add(prism([(-0.05, 0), (0.05, 0), (0.04, 0.9), (-0.03, 0.9)], 0.012, 0.004, 1).rot(0.05, 0, 0).at(0.03, 0.5, -waist * 0.94), hem or GD2, c2)
def belt(m, c=0x7a4a2a, y=0.94, r=0.205, buckle=True):
    m.add(tube([(math.cos(a) * r * 1.13, y, math.sin(a) * r * 0.86) for a in np.linspace(0, 2 * PI, 25)], 0.032, 7), c, 0x3a2214)
    if buckle: m.add(lathe([(0.0, 0), (0.05, 0.0), (0.05, 0.014), (0.0, 0.022)], 12).rot(-PI / 2).at(0, y, -r * 0.86 - 0.024), GD, GD2, spec=0.5)
def boots(m, c=0x5a3a28, x=0.115):
    for s in (1, -1): m.add(skin([tube([(s * x, 0.36, 0.0), (s * x, 0.1, 0.0)], [0.085, 0.072], 9), ell(s * x, 0.055, -0.07, 0.072, 0.06, 0.15), ell(s * x, 0.075, -0.2, 0.04, 0.04, 0.05)], 260), c, 0x2a1810, wear=0.8)
def head(m, sk=SK1, sk2=SK2, eye=0x241a18, brow=0x4a3426, blind=False, old=False, fem=False):
    k = 0.94 if fem else 1; m.add(skin([ell(0, 0.15, 0, 0.095 * k, 0.125, 0.112), ell(0, 0.085, -0.035, 0.07 * k, 0.07, 0.07), ell(0, 0.12, -0.11, 0.02, 0.04, 0.026), ell(0, 0.1, -0.128, 0.022, 0.018, 0.018), *[ell(s * 0.05, 0.11, -0.078, 0.032, 0.03, 0.026) for s in (1, -1)], *[ell(s * 0.1 * k, 0.13, 0.005, 0.014, 0.034, 0.022) for s in (1, -1)], tube([(0, -0.08, 0.01), (0, 0.05, 0.0)], 0.056 * k, 10)], 620, 0.014), sk, sk2, wear=0.4, spec=0.08)
    for s in (1, -1):
        if blind: m.add(tube([(s * 0.02, 0.148, -0.112), (s * 0.042, 0.142, -0.112), (s * 0.064, 0.15, -0.1)], 0.005, 5), 0x4a2c20, 0x2a1810)
        else: m.add(ell(s * 0.041, 0.15, -0.1, 0.019, 0.013, 0.012, sub=2), 0xf4ece0, 0xc8b8a8); m.add(ell(s * 0.041, 0.149, -0.11, 0.0095, 0.0115, 0.006, sub=2), eye, eye)
        m.add(tube([(s * 0.016, 0.178, -0.112), (s * 0.045, 0.186, -0.108), (s * 0.075, 0.172, -0.088)], [0.007, 0.01 if not fem else 0.006, 0.005], 5), brow, brow)
    m.add(tube([(-0.024, 0.062, -0.1), (0, 0.058, -0.108), (0.024, 0.062, -0.1)], 0.006, 5), 0x9a4a40, 0x6a2a24)
def hairs(m, L, c, c2): [m.add(tube(spline(P, 3), [r * (1 - i / (3 * (len(P) - 1))) ** 0.6 + 0.003 for i in range(3 * (len(P) - 1) + 1)], 6), c, c2, f=(24, 4, 24), gr=0.4) for P, r in L]
def beard(m, n, L, c, c2, w=0.085, z=-0.07, sd=0):
    q = rs(sd); hairs(m, [([(x, 0.06 + 0.35 * abs(x), z + abs(x) * 0.5), (x * 1.1, 0.0 - L * 0.4, z - 0.045 + abs(x) * 0.25), (x * 0.55 + q.uniform(-0.01, 0.01), -L * q.uniform(0.8, 1.05) * (1 - abs(x) * 3.2), z - 0.04)], 0.026) for x in np.linspace(-w, w, n)], c, c2)
    hairs(m, [([(s * 0.006, 0.084, -0.128), (s * 0.05, 0.068, -0.115), (s * 0.085, 0.01, -0.08)], 0.014) for s in (1, -1)], c, c2)
def arm(m, c, c2, sk=SK1, bend=0.25, cuff=GD2, x=0.0):   # hangs down, the forearm forward
    e = (x + 0.02, -0.27, 0.03); h = (x, -0.27 - 0.24 * math.cos(bend), 0.03 - 0.24 * math.sin(bend) - 0.02)
    m.add(skin([ell(0, 0, 0, 0.082, 0.085, 0.08), tube([(0, 0, 0), e, h], [0.078, 0.066, 0.062], 10)], 300), c, c2, wear=0.5, gr=0.3); m.add(torus(0.062, 0.014, 14, 6).rot(PI / 2 - bend).at(*h), cuff, c2); q = (h[0], h[1] - 0.05 * math.cos(bend), h[2] - 0.05 * math.sin(bend)); m.add(skin([ell(*q, 0.036, 0.05, 0.036), ell(q[0] - 0.02, q[1], q[2] - 0.02, 0.014, 0.03, 0.014)], 120, 0.014), sk, SK2); return q
def furband(m, r, y, c, c2, t=0.045, n=11): m.add(join([ell(math.sin(a) * r, y + 0.006 * math.sin(i * 2.4), math.cos(a) * r * 1.08, t, t * 0.95, t, sub=2) for i, a in enumerate(np.linspace(0, 2 * PI, n + 1)[:-1])]).rough(0.014, 16), c, c2, f=(24, 24, 24), gr=0.5, wear=0.9)
# ---- 1 the elder: Ak Sakal
@model('fk_ab', ground=False)
def _(m):
    boots(m, 0x6a4a34); robe(m, 0xe4dcc8, 0x9a8c78, 0.06, 0.29, 0.2, 0.22, 11, 0.12, 0x9a3a34, 1); belt(m, 0x9a3a34, buckle=False); m.add(tube([(0.05, 0.93, -0.2), (0.08, 0.7, -0.24), (0.07, 0.5, -0.25)], [0.028, 0.03, 0.036], 7), 0x9a3a34, 0x5a1c1c)
    C = cloth(0.6, 1.05, 10, 9, 0.05, 1.6, 0.15, 3, sway=0.2).at(0, 1.42, 0.17); m.add(C, 0x5a6a8a, 0x2e3a56, wear=0.4, f=(6, 2, 6), gr=0.3); furband(m, 0.2, 1.4, 0xcfc4b0, 0x8a7c68, 0.055, 12)
    m.add(tamga(0.55, 0.014).at(0, 1.18, -0.2), GD, GD2, spec=0.4)
@model('fk_ah', ground=False)
def _(m):
    head(m, 0xcf9a76, 0x8c5c44, 0x3a4a5a, 0xe8e4da, old=True); beard(m, 9, 0.44, 0xf0ece2, 0xb4aea2, 0.088, -0.06, 2); m.add(lathe([(0.112, 0.21), (0.116, 0.25), (0.1, 0.36), (0.06, 0.47), (0.015, 0.52), (0.0, 0.52)], 18).sc(1, 1, 1.06), 0xf0e8d6, 0xb0a48c, f=(8, 8, 8)); furband(m, 0.108, 0.215, 0xd8ccb6, 0x94866e, 0.036, 12)
    hairs(m, [([(s * 0.095, 0.18, 0.04), (s * 0.12, 0.02, 0.05), (s * 0.12, -0.12, 0.04)], 0.03) for s in (1, -1)], 0xe8e4da, 0xa8a296)
@model('fk_aa', ground=False)
def _(m):
    q = arm(m, 0xe4dcc8, 0x9a8c78, bend=0.9, cuff=0x9a3a34); x, y, z = q; m.add(tube(spline([(x, y - 0.92, z + 0.02), (x + 0.01, y - 0.3, z), (x - 0.01, y + 0.3, z - 0.01), (x + 0.02, y + 0.72, z)], 4), [0.02, 0.021, 0.022, 0.024, 0.023, 0.022, 0.024, 0.026, 0.028, 0.03, 0.028, 0.026, 0.022], 8), 0x7a5434, 0x46301e, f=(18, 4, 18), gr=0.4)
    m.add(tube([(x + 0.09 * math.cos(a), y + 0.82 + 0.09 * math.sin(a), z) for a in np.linspace(-1.2, 4.0, 14)], [0.026] * 13 + [0.012], 7), 0x7a5434, 0x46301e); m.glow(ell(x, y + 0.82, z, 0.034, 0.042, 0.034, sub=2), 0xffd070, 0xfff0c0)
    for i in range(3): m.add(ell(x + 0.05 - i * 0.05, y + 0.66 - i * 0.02, z - 0.03, 0.012, 0.06, 0.004, 0, 0, 0.3 - i * 0.3, 1), 0xe8dcc0, 0x8a7a68)
@model('fk_al', ground=False)
def _(m): arm(m, 0xe4dcc8, 0x9a8c78, bend=0.5, cuff=0x9a3a34)
# ---- 2 the blind bard: Ozan, seated on a stone with his kopuz
@model('fk_ob', ground=False)
def _(m):
    m.add(rock(0.46, 0.34, 0.4, 5, 9, 3, floor=0).at(0, 0, 0.1), ST, ST2, dirt=0.4); g = skin([ell(0, 0.42, 0.06, 0.2, 0.15, 0.17), ell(0, 0.68, 0.05, 0.19, 0.26, 0.135), ell(0, 0.87, 0.04, 0.215, 0.1, 0.12), *[tube([(s * 0.1, 0.42, 0.0), (s * 0.19, 0.45, -0.3), (s * 0.17, 0.42, -0.4)], [0.12, 0.1, 0.09], 10) for s in (1, -1)]], 900); m.add(g, 0x3e5a4c, 0x1e3028, wear=0.5, gr=0.35, f=(8, 5, 8))
    m.add(cloth(0.56, 0.44, 10, 5, 0.05, 1.6, 0.2, 4).rot(0.12).at(0, 0.46, -0.41), 0x3e5a4c, 0x1e3028, wear=0.4); m.add(cloth(0.6, 0.84, 10, 8, 0.05, 1.4, 0.3, 7).at(0, 0.92, 0.18), 0xb87a3a, 0x6a3e1c, wear=0.4)
    for s in (1, -1): m.add(skin([tube([(s * 0.17, 0.42, -0.38), (s * 0.17, 0.1, -0.36)], [0.085, 0.07], 9), ell(s * 0.17, 0.05, -0.43, 0.066, 0.055, 0.14)], 240), 0x5a3a28, 0x2a1810, wear=0.8)
    belt(m, 0xb87a3a, 0.5, 0.18, False); m.add(join([ell(math.sin(a) * 0.17, 0.93, 0.04 + math.cos(a) * 0.12, 0.06, 0.045, 0.055, sub=2) for a in np.linspace(0, 2 * PI, 10)[:-1]]).rough(0.012, 14), 0x8a6a4a, 0x523a26, f=(22, 22, 22), gr=0.5)
    K = lambda x, y, z: (x * math.cos(0.42) - y * math.sin(0.42), 0.56 + x * math.sin(0.42) + y * math.cos(0.42), -0.26 + z); m.add(ell(0, 0, 0, 0.15, 0.19, 0.07).rot(0, 0, 1.15).at(-0.1, 0.56, -0.27), 0xb06a34, 0x6a3a1a, f=(4, 16, 4), gr=0.4, spec=0.25); m.add(ell(0, 0, 0, 0.115, 0.15, 0.03).rot(0, 0, 1.15).at(-0.1, 0.56, -0.325), 0xe8d0a0, 0xa88850)
    m.add(tube([(-0.02, 0.6, -0.29), (0.5, 0.84, -0.3)], [0.026, 0.019], 8), 0x6a3a1a, 0x3a1e0e, spec=0.2); m.add(tube([(0.48, 0.83, -0.3), (0.58, 0.86, -0.27)], [0.028, 0.022], 7), 0x6a3a1a, 0x3a1e0e)
    for i in range(3): m.add(tube([(-0.19, 0.51 + i * 0.012, -0.357), (0.5, 0.835 + i * 0.008, -0.322)], 0.0035, 4), 0xf4ecd8, 0xc8b898)
@model('fk_oh', ground=False)
def _(m):
    head(m, 0xc48c66, 0x80523a, brow=0x8a8078, blind=True, old=True); beard(m, 7, 0.24, 0xa8a098, 0x68625c, 0.08, -0.06, 5); m.add(tube([(math.sin(a) * 0.107, 0.156 + 0.01 * math.cos(a), math.cos(a) * 0.118) for a in np.linspace(0, 2 * PI, 22)], 0.017, 6), 0xb87a3a, 0x6a3e1c)
    m.add(skin([ell(0, 0.23, 0.01, 0.112, 0.07, 0.125), ell(0.05, 0.28, 0.04, 0.09, 0.06, 0.09)], 260), 0x7a3a2c, 0x46201a, wear=0.5); hairs(m, [([(x, 0.2, 0.1), (x * 1.2, 0.02, 0.13), (x, -0.16, 0.12)], 0.034) for x in (-0.08, -0.03, 0.03, 0.08)], 0x98908a, 0x5c5652)
@model('fk_oa', ground=False)
def _(m): arm(m, 0x3e5a4c, 0x1e3028, bend=1.5, cuff=0xb87a3a)
@model('fk_ol', ground=False)
def _(m): arm(m, 0x3e5a4c, 0x1e3028, bend=1.9, cuff=0xb87a3a)
# ---- 3 the shepherd girl: Başak
@model('fk_cb', ground=False)
def _(m):
    boots(m, 0x8a3a30, 0.1); robe(m, 0xb8443a, 0x6a201e, 0.24, 0.27, 0.155, 0.18, 13, 0.15, 0xf0d8a0, 7); belt(m, 0xf0d8a0, 0.95, 0.165)
    m.add(skin([ell(0, 1.18, 0.0, 0.19, 0.17, 0.135), ell(0, 1.33, 0, 0.185, 0.07, 0.11)], 420), 0xe8dcc0, 0x9a8a6c, f=(20, 20, 20), gr=0.5, wear=0.8); [m.add(prism([(-0.04, 0), (0.04, 0), (0.05, 0.38), (-0.05, 0.38)], 0.02, 0.006, 1).rot(-0.04).at(s * 0.055, 1.0, -0.142), 0x3a6a6a, 0x1e3a3c) for s in (1, -1)]
    for i in range(6): m.add(ell(-0.075 + i * 0.03, 1.3 - 0.03 * math.sin(i / 5 * PI), -0.128, 0.013, 0.013, 0.013, sub=1), GD if i % 2 else 0x4ac0c0, GD2)
    m.add(skin([ell(-0.2, 0.86, 0.04, 0.09, 0.1, 0.06)], 160), LT_, 0x4a2c18, wear=0.8); m.add(tube([(-0.2, 0.92, 0.0), (0, 1.2, -0.15), (0.14, 1.36, -0.02), (0, 1.2, 0.14), (-0.2, 0.92, 0.06)], 0.012, 5), LT_, 0x4a2c18)
LT_ = 0x8a5a34
@model('fk_ch', ground=False)
def _(m):
    head(m, 0xe4b08a, 0xa87252, 0x2a3a2a, 0x3a2418, fem=True); hairs(m, [([(s * 0.07, 0.22, -0.05), (s * 0.115, 0.1, 0.0), (s * 0.11, -0.1, -0.04), (s * 0.1, -0.3, -0.09), (s * 0.095, -0.44, -0.1)], 0.036) for s in (1, -1)], 0x4a2c1a, 0x241208); [m.add(torus(0.026, 0.01, 10, 5).rot(PI / 2).at(s * 0.098, -0.34, -0.095), GD, GD2) for s in (1, -1)]
    m.add(capof(ell(0, 0.165, 0.005, 0.108, 0.125, 0.122), 0.022, 0.2, 1, 0.1, 2, 300), 0x4a2c1a, 0x241208); m.add(lathe([(0.115, 0.215), (0.118, 0.25), (0.1, 0.29), (0.05, 0.31), (0.0, 0.315)], 18).sc(1, 1, 1.05), 0x3a6a6a, 0x1e3a3c); m.add(torus(0.117, 0.013, 20, 6, 1, 1.05).rot(PI / 2).at(0, 0.222, 0), GD, GD2, spec=0.4)
    for i in range(7): a = -0.75 + i * 0.25; m.add(lathe([(0, 0), (0.014, 0), (0.014, 0.004), (0, 0.006)], 8).rot(-PI / 2, -a).at(math.sin(a) * 0.122, 0.196, -math.cos(a) * 0.128), GD, GD2, spec=0.5)
@model('fk_ca', ground=False)
def _(m):
    x, y, z = arm(m, 0xf0e4cc, 0xa89878, 0xe4b08a, 0.8, 0xb8443a); m.add(tube([(x, y - 0.86, z + 0.06), (x, y + 0.5, z - 0.03)], 0.016, 7), 0x9a6e44, 0x5e4028); m.add(tube([(x + 0.075 - 0.075 * math.cos(a), y + 0.5 + 0.1 * math.sin(a), z - 0.03) for a in np.linspace(0, 3.9, 12)], [0.017] * 11 + [0.01], 6), 0x9a6e44, 0x5e4028)
@model('fk_cl', ground=False)
def _(m): arm(m, 0xf0e4cc, 0xa89878, 0xe4b08a, 0.4, 0xb8443a)
@model('fk_kid', ground=False)
def _(m):   # the lost kid: white, a bell on a red string
    m.add(skin([ell(0, 0.36, 0, 0.11, 0.12, 0.22), ell(0, 0.42, -0.2, 0.075, 0.12, 0.08, 0.5), ell(0, 0.56, -0.29, 0.065, 0.065, 0.085), ell(0, 0.53, -0.37, 0.042, 0.042, 0.055), ell(0, 0.46, 0.23, 0.03, 0.055, 0.03, -0.5), *[tube([(x * 0.065, 0.32, z), (x * 0.07, 0.16, z + 0.01), (x * 0.07, 0.03, z)], [0.045, 0.026, 0.024], 8) for x in (1, -1) for z in (-0.15, 0.15)]], 900, 0.018), 0xf6f0e4, 0xb8a890, f=(16, 16, 16), gr=0.35, wear=0.8)
    for s in (1, -1): m.add(ell(s * 0.095, 0.57, -0.26, 0.05, 0.016, 0.026, 0, 0, s * -0.4, 2), 0xe0b8a0, 0xa87a68); m.add(ell(s * 0.05, 0.575, -0.335, 0.013, 0.015, 0.011, sub=2), 0x1c1414, 0x1c1414); m.add(tube([(s * 0.03, 0.61, -0.27), (s * 0.04, 0.67, -0.25), (s * 0.045, 0.7, -0.22)], [0.016, 0.012, 0.004], 6), 0xa89070, 0x6a5840)
    [m.add(ell(s * 0.07, 0.022, z - 0.01, 0.024, 0.022, 0.03, sub=2), 0x3a2c26, 0x1c1410) for s in (1, -1) for z in (-0.15, 0.15)]; m.add(torus(0.078, 0.013, 16, 6).rot(PI / 2 + 0.5).at(0, 0.46, -0.22), CRIMSON, CRIMSON_D); m.add(lathe([(0.03, 0), (0.026, 0.03), (0.01, 0.045), (0, 0.046)], 10).at(0, 0.36, -0.3), GD, GD2, spec=0.5)
# ---- 4 the smith's apprentice: Temir
@model('fk_db', ground=False)
def _(m):
    boots(m, 0x3a2c28, 0.13); [m.add(skin([tube([(s * 0.1, 0.9, 0), (s * 0.125, 0.6, 0.0), (s * 0.13, 0.3, 0.01)], [0.115, 0.1, 0.085], 10)], 260), 0x5a5048, 0x2c2622, wear=0.6) for s in (1, -1)]
    m.add(skin([ell(0, 0.92, 0, 0.19, 0.13, 0.145), ell(0, 1.12, 0, 0.215, 0.25, 0.15), ell(0, 1.32, 0, 0.26, 0.1, 0.135), *[ell(s * 0.1, 1.24, -0.09, 0.11, 0.09, 0.07) for s in (1, -1)]], 700), 0xc88a62, 0x86543a, wear=0.4, spec=0.12)
    m.add(prism([(-0.17, 0), (0.17, 0), (0.17, 0.42), (0.13, 0.86), (-0.13, 0.86), (-0.17, 0.42)], 0.03, 0.01, 2).rot(-0.02).at(0, 0.44, -0.165), 0x7a4c2c, 0x40261a, f=(10, 6, 10), gr=0.45, wear=1.0); belt(m, 0x40261a, 0.94, 0.195); [m.add(tube([(s * 0.12, 1.28, -0.16), (s * 0.14, 1.42, -0.02), (-s * 0.06, 1.2, 0.16)], 0.018, 6), 0x40261a, 0x20120c) for s in (1, -1)]
    q = rs(3); [m.glow(ell(q.uniform(-0.13, 0.13), q.uniform(0.5, 0.95), -0.183, 0.006, 0.006, 0.004, sub=1), 0xff8a3a, 0xffc060) for _ in range(4)]
@model('fk_dh', ground=False)
def _(m):
    head(m, 0xc88a62, 0x86543a, 0x2a2018, 0x1c1412); m.add(tube([(math.sin(a) * 0.104, 0.215 + 0.012 * math.cos(a), math.cos(a) * 0.12) for a in np.linspace(0, 2 * PI, 22)], 0.02, 6), 0xb8443a, 0x6a201e); hairs(m, [([(math.sin(a) * 0.07, 0.25, math.cos(a) * 0.08), (math.sin(a) * 0.12, 0.31, math.cos(a) * 0.12 + 0.02), (math.sin(a) * 0.13, 0.36, math.cos(a) * 0.14 + 0.05)], 0.036) for a in np.linspace(0, 2 * PI, 12)[:-1]] + [([(0, 0.25, 0), (0.01, 0.34, 0.02), (0.0, 0.39, 0.06)], 0.05)], 0x241a18, 0x100a0a)
@model('fk_da', ground=False)
def _(m):
    x, y, z = arm(m, 0xc88a62, 0x86543a, 0xc88a62, 1.1, 0x40261a); m.add(tube([(x, y - 0.05, z + 0.16), (x, y + 0.08, z - 0.38)], 0.02, 7), 0x8a5e3a, 0x4a301c); m.add(cube(0.1, 0.22, 0.12, 0.02, 1, 0.1).rot(0.24).at(x, y + 0.085, z - 0.39), 0x8a8c98, 0x46485a, spec=0.5, wear=0.9)
@model('fk_dl', ground=False)
def _(m): x, y, z = arm(m, 0xc88a62, 0x86543a, 0xc88a62, 1.3, 0x40261a); m.add(prism([(-0.03, 0), (0.03, 0), (0.026, 0.5), (0, 0.6), (-0.026, 0.5)], 0.018, 0.006, 1).rot(-PI / 2 + 0.3).at(x, y, z), 0xd8dce8, 0x7a8090, spec=0.6); m.glow(ell(x, y + 0.17, z - 0.52, 0.024, 0.05, 0.03, -0.9, sub=2), 0xff7a2a, 0xffc86a)
# ---- 5 the caravan man: Kervancı Sart
@model('fk_eb', ground=False)
def _(m):
    boots(m, 0x6a3a5a, 0.12); robe(m, 0x8a5a9a, 0x4a2a5a, 0.1, 0.36, 0.27, 0.24, 12, 0.1, 0xf0c860, 9); m.add(ell(0, 1.0, -0.06, 0.25, 0.2, 0.2), 0x8a5a9a, 0x4a2a5a, wear=0.4, f=(9, 3, 9)); belt(m, 0xf0c860, 0.93, 0.275, False); m.add(cloth(0.2, 0.36, 5, 4, 0.03, 1, 0.1, 2).at(0.14, 0.93, -0.255), 0xf0c860, 0xa87a2a)
    furband(m, 0.215, 1.38, 0xf4ecdc, 0xa89c88, 0.065, 12); m.add(ell(0.22, 0.86, -0.17, 0.065, 0.085, 0.06), 0xb08a54, 0x6e4e2a, f=(14, 14, 14)); m.add(rope([(0.18, 0.95, -0.2), (0.22, 0.94, -0.22), (0.26, 0.95, -0.17)], 0.012), GD2, 0x6a4a1a)
@model('fk_eh', ground=False)
def _(m):
    head(m, 0xd09a70, 0x92603e, 0x2a2018, 0x2a1c14); beard(m, 7, 0.17, 0x2e2018, 0x140c08, 0.075, -0.06, 8)
    for i in range(5): a = i * 0.35; m.add(tube([(math.sin(t) * (0.125 - i * 0.008), 0.215 + i * 0.03 + 0.022 * math.sin(t * 2 + a), math.cos(t) * (0.135 - i * 0.008)) for t in np.linspace(0, 2 * PI, 24)], 0.03, 7), 0xf0e4cc if i % 2 else 0xe08a4a, 0x9a7a54)
    m.add(ell(0, 0.33, 0, 0.075, 0.05, 0.08), 0xf0e4cc, 0x9a7a54); m.glow(ell(0, 0.27, -0.155, 0.017, 0.024, 0.012, sub=2), 0xff5a4a, 0xffa080); m.add(torus(0.02, 0.006, 12, 5).at(0, 0.27, -0.155), GD, GD2)
@model('fk_ea', ground=False)
def _(m): x, y, z = arm(m, 0x8a5a9a, 0x4a2a5a, 0xd09a70, 1.2, 0xf0c860); m.add(ell(x, y + 0.02, z - 0.04, 0.05, 0.03, 0.05), 0xb08a54, 0x6e4e2a); [m.add(lathe([(0, 0), (0.028, 0), (0.028, 0.008), (0, 0.01)], 9).rot(0.5 * k, 0, 0.4 * k).at(x + 0.02 * k, y + 0.045, z - 0.05 + 0.018 * k), GD, GD2, spec=0.6) for k in (-1, 0, 1)]
@model('fk_el', ground=False)
def _(m): arm(m, 0x8a5a9a, 0x4a2a5a, 0xd09a70, 0.5, 0xf0c860)
# ---- 6 the wounded raider: Kara Börü's man, sitting against his shield
@model('fk_gb', ground=False)
def _(m):
    m.add(skin([ell(0, 0.14, 0.04, 0.2, 0.15, 0.17), ell(0, 0.42, 0.06, 0.2, 0.27, 0.145), ell(0, 0.62, 0.05, 0.235, 0.1, 0.13)], 620), 0x4a3a34, 0x241a18, wear=0.8, gr=0.4)
    for r in range(4):
        for i in range(12): a = i / 12 * 2 * PI + (r % 2) * 0.26; m.add(cube(0.1, 0.11, 0.018, 0.012, 1, 9).rot(0.12).at(0, 0, 0.17).rot(0, a, 0).sc(1.14, 1, 1).at(0, 0.27 + r * 0.095, 0.055), 0x8a8c98 if (i * 3 + r) % 7 else 0x4a4c58, 0x3a3c4a, spec=0.35, wear=1.0)
    m.add(skin([tube([(0.1, 0.13, -0.05), (0.17, 0.4, -0.3), (0.16, 0.36, -0.36)], [0.11, 0.09, 0.085], 10), tube([(0.16, 0.36, -0.34), (0.15, 0.08, -0.44)], [0.08, 0.068], 9), ell(0.15, 0.05, -0.52, 0.06, 0.05, 0.13), tube([(-0.1, 0.12, -0.05), (-0.15, 0.13, -0.42), (-0.16, 0.1, -0.76)], [0.11, 0.09, 0.065], 10), ell(-0.16, 0.12, -0.82, 0.055, 0.1, 0.06)], 800), 0x5a4430, 0x2c2018, wear=0.8)
    m.add(tube([(-0.2, 0.18, -0.36), (-0.08, 0.2, -0.38), (-0.1, 0.06, -0.4), (-0.22, 0.1, -0.38), (-0.2, 0.2, -0.42), (-0.08, 0.2, -0.44)], 0.02, 6), 0xe8dcc8, 0xb04a40); m.add(lathe([(0.02, 0.07), (0.1, 0.06), (0.36, 0.03), (0.4, 0.0), (0.4, -0.02), (0.02, 0.0)], 26).rot(-PI / 2 + 0.25).at(0, 0.42, 0.3), 0x7a3a2c, 0x401c16, f=(8, 8, 8), gr=0.4, wear=0.9); m.add(torus(0.39, 0.022, 28, 6).rot(0.25).at(0, 0.42, 0.29), 0x8a8c98, 0x46485a, spec=0.4)
    m.add(cloth(0.6, 0.6, 8, 6, 0.05, 1.3, 0.5, 6).rot(0.3).at(0, 0.66, 0.16), 0x7a2a2c, 0x40141a)
@model('fk_gh', ground=False)
def _(m):
    head(m, 0xc4916a, 0x845438, 0x241a18, 0x241a18); beard(m, 5, 0.08, 0x2a1e18, 0x120c0a, 0.07, -0.055, 3); m.add(tube([(math.sin(a) * 0.106, 0.2 + 0.035 * math.sin(a), math.cos(a) * 0.12) for a in np.linspace(0, 2 * PI, 22)], 0.024, 6), 0xe8dcc8, 0xa8988a); m.add(ell(0.06, 0.225, -0.1, 0.03, 0.02, 0.012, sub=2), 0xa8302c, 0x7a1c1c)
    hairs(m, [([(math.sin(a) * 0.06, 0.26, math.cos(a) * 0.07 + 0.01), (math.sin(a) * 0.12, 0.2, math.cos(a) * 0.12 + 0.03), (math.sin(a) * 0.125, 0.02, math.cos(a) * 0.12 + 0.05)], 0.04) for a in np.linspace(-2.0, 2.0, 8)] + [([(0, 0.24, -0.05), (0, 0.29, 0.02), (0, 0.22, 0.11)], 0.075)], 0x2a1e18, 0x120c0a)
@model('fk_ga', ground=False)
def _(m): arm(m, 0x4a3a34, 0x241a18, 0xc4916a, 0.7, 0x8a8c98)
@model('fk_gl', ground=False)
def _(m): arm(m, 0x4a3a34, 0x241a18, 0xc4916a, 1.5, 0x8a8c98)
# ---- what lies about them
@model('fk_fire')
def _(m):
    [m.add(rock(0.13, 0.11, 0.12, i, 6, 2, floor=0).at(math.sin(a) * 0.36, 0, math.cos(a) * 0.36), ST, ST2) for i, a in enumerate(np.linspace(0, 2 * PI, 10)[:-1])]; [m.add(tube([(math.sin(a) * 0.28, 0.04, math.cos(a) * 0.28), (-math.sin(a) * 0.05, 0.3, -math.cos(a) * 0.05)], [0.045, 0.035], 7), BK, 0x1c1210) for a in (0.2, 1.8, 3.1, 4.6)]; m.glow(ell(0, 0.05, 0, 0.2, 0.05, 0.2, sub=2), 0xff6a2a, 0xffb04a)
@model('fk_anvil')
def _(m):
    m.add(tube([(0, 0, 0), (0, 0.48, 0)], [0.24, 0.21], 14), BK, BK2, gr=0.4); m.add(cube(0.18, 0.12, 0.2, 0.02).at(0, 0.54, 0), IR, IR2, spec=0.4); m.add(cube(0.2, 0.12, 0.46, 0.025).at(0, 0.66, 0), 0x7a7c8a, 0x3e4050, spec=0.5, wear=1.0); m.add(tube([(0, 0.67, -0.2), (0, 0.69, -0.34), (0, 0.71, -0.46)], [0.07, 0.05, 0.012], 9), 0x7a7c8a, 0x3e4050, spec=0.5); m.glow(prism([(-0.02, 0), (0.02, 0), (0.02, 0.24), (-0.02, 0.24)], 0.02, 0.005, 1).rot(-PI / 2).at(0, 0.735, 0.08), 0xff7a2a, 0xffc86a)
@model('fk_load')
def _(m):
    for i, (x, z, s, c, c2) in enumerate(((0, 0, 1.0, 0xb08a54, 0x6e4e2a), (0.46, 0.12, 0.8, 0x9a4a3a, 0x5a2420), (-0.4, 0.16, 0.86, 0x4a6a6a, 0x26383c))): g = skin([ell(0, 0.24 * s, 0, 0.26 * s, 0.25 * s, 0.24 * s), ell(0, 0.5 * s, 0, 0.09 * s, 0.1 * s, 0.09 * s)], 340, 0.03); m.add(g.at(x, 0, z), c, c2, f=(14, 14, 14), gr=0.35, wear=0.7); m.add(rope([(x + math.sin(a) * 0.09 * s, 0.46 * s, z + math.cos(a) * 0.09 * s) for a in np.linspace(0, 2 * PI, 9)], 0.02), GD2, 0x6a4a1a)
    m.add(tube([(-0.55, 0.12, -0.3), (0.55, 0.12, -0.3)], 0.12, 12), 0xb8443a, 0x6a201e, f=(30, 4, 4), gr=0.5); m.add(tube([(-0.5, 0.33, -0.22), (0.5, 0.33, -0.22)], 0.1, 12), 0x3a5a8a, 0x1e3050, f=(30, 4, 4), gr=0.5)
