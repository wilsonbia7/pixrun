"""What runs the traveller down: the Shadow (forest) and eight spirits, one to a land.
Seen from behind and above: a hunched back, a low head, arms that claw forward. ch<land>b = body, ch<land>h = head (pivot: the neck), ch<land>a = right arm (pivot: the shoulder)."""
from lib import *
MODELS = {}; model = reg(MODELS)
def ell(x, y, z, rx, ry, rz, a=0, b=0, c=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(a, b, c).at(x, y, z)
def skin(L, tris, vox=0.042, sm=3): return remesh(join(L), vox, sm, tris)
def tone(lo, hi, top, y0=0.3, y1=1.4, k=0.55):
    """dark below, the land's own colour above, the lightest where the light rakes the back"""
    def f(V, N): h = np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1); n = fbm(V, 5.0, 4, 3); return mix(mix(lo, hi, np.clip(h * 1.1 + (n - 0.5) * 0.7, 0, 1)[:, None]), top, (np.clip(N[:, 1], 0, 1) ** 2 * k * np.clip(n * 1.8 - 0.35, 0, 1))[:, None])
    return f
def body(ridge=1.0, thin=0.0, legs=True):
    k = 1 - thin; L = [ell(0, 0.93, 0.18, 0.6 * k, 0.42 * k, 0.74), ell(0, 0.72, 0.8, 0.42 * k, 0.36, 0.42), ell(0, 1.03, -0.52, 0.25, 0.24, 0.36)]
    for s in (1, -1):
        L += [ell(s * 0.5, 1.02, -0.26, 0.36, 0.33, 0.38), ell(s * 0.27, 1.27, 0.0, 0.17, 0.1, 0.36, 0.1, s * 0.25, s * -0.5)]
        L += [ell(s * (0.5 - 0.05 * i) * k, 0.92 - 0.02 * i, 0.12 + 0.17 * i, 0.14, 0.27, 0.055, 0, s * -0.35, s * 0.25) for i in range(4)]
        if legs: L += [ell(s * 0.47, 0.56, 0.78, 0.22, 0.36, 0.32, 0.5), tube([(s * 0.52, 0.36, 0.62), (s * 0.57, 0.2, 0.92), (s * 0.57, 0.07, 1.0)], [0.15, 0.1, 0.09], 10), ell(s * 0.57, 0.07, 0.84, 0.13, 0.08, 0.24)]
    L += [ell(0, 1.34 - 0.055 * abs(i - 2) ** 1.5 - 0.02 * i, -0.34 + 0.22 * i, 0.075, 0.095 * ridge, 0.09) for i in range(7)]
    return L
def head(snout=0.3, jaw=0.2, w=1.0):
    L = [ell(0, 0.04, -0.12, 0.25 * w, 0.23, 0.3), ell(0, -0.05, -0.36, 0.16 * w, 0.13, snout), ell(0, -0.17, -0.3, 0.14 * w, 0.07, jaw), ell(0, 0.0, 0.1, 0.19, 0.2, 0.24)]
    for s in (1, -1): L += [ell(s * 0.13 * w, 0.17, -0.2, 0.12, 0.06, 0.12, 0, 0, s * -0.3), ell(s * 0.19 * w, -0.05, -0.16, 0.1, 0.12, 0.16)]
    return L
def arm(claw=0.3, thick=1.0):
    t = thick; L = [ell(0.02, -0.04, -0.02, 0.24 * t, 0.26 * t, 0.26 * t), tube([(0.03, -0.05, 0), (0.2, -0.3, -0.12), (0.24, -0.46, -0.3)], [0.19 * t, 0.165 * t, 0.12 * t], 12), tube([(0.24, -0.44, -0.28), (0.2, -0.55, -0.55), (0.12, -0.6, -0.82)], [0.13 * t, 0.15 * t, 0.085 * t], 12), ell(0.11, -0.61, -0.92, 0.13 * t, 0.07 * t, 0.14 * t)]
    F = []
    for i in range(4):
        x = 0.11 + (i - 1.5) * 0.072; L.append(tube([(x, -0.6, -0.98), (x + (i - 1.5) * 0.03, -0.585, -1.1), (x + (i - 1.5) * 0.045, -0.65, -1.2)], [0.042 * t, 0.038 * t, 0.028 * t], 7)); F.append([(x + (i - 1.5) * 0.045, -0.64, -1.19), (x + (i - 1.5) * 0.06, -0.72, -1.19 - claw * 0.45), (x + (i - 1.5) * 0.062, -0.9 + claw * 0.2, -1.19 - claw * 0.7)])
    return L, [tube(f, [0.034, 0.022, 0.003], 6) for f in F]
def horn(P, r, seg=8): return tube(spline(P, 3), [r * (1 - i / (len(spline(P, 3)) - 1)) ** 0.8 + 0.004 for i in range(len(spline(P, 3)))], seg)
def three(th, lo, hi, top, claw, spec=0.06, bk=None, hk=None, ak=None, deco=None, hdeco=None, adeco=None, k=0.55, gr=0.3):
    bk, hk, ak = bk or {}, hk or {}, ak or {}
    @model('ch%db' % th, ground=False)
    def _(m):
        g = skin(body(**bk), 3000); m.add(g, lo, hi, fn=tone(lo, hi, top, k=k), wear=0.7, gr=gr, f=(6, 6, 6), spec=spec, ang=60)
        if deco: deco(m, g)
    @model('ch%dh' % th, ground=False)
    def _(m):
        g = skin(head(**hk), 1100, 0.03); m.add(g, lo, hi, fn=tone(lo, hi, top, -0.3, 0.2, k), wear=0.7, gr=gr, f=(9, 9, 9), spec=spec, ang=60)
        if hdeco: hdeco(m, g)
    @model('ch%da' % th, ground=False)
    def _(m):
        L, C = arm(**ak); g = skin(L, 1100, 0.028, 2); m.add(g, lo, hi, fn=tone(mix(lo, hi, 0.6), mix(hi, top, 0.25), top, -0.7, 0.15, k), wear=0.7, gr=gr, f=(9, 9, 9), spec=spec, ang=60)
        for c in C: m.add(c, claw, claw, wear=0.5, spec=0.4)
        if adeco: adeco(m, g)
def eyes(m, c, y=0.1, z=-0.36, x=0.115, r=0.042):
    for s in (1, -1): m.glow(ell(s * x, y, z, r * 1.5, r, r, 0, 0, s * -0.35, 1), c, c)

# 1 · BATAK İYESİ: mud and moss, reeds growing out of its back
def d(m, g):
    m.moss(g, 0x6a8a34, 0x35501f, 0.05, 0.62, 0.35, 5, 700, 2.4); q = rs(4)
    for i in range(22):
        x, z = q.uniform(-0.45, 0.45), q.uniform(-0.45, 0.85); y = 1.3 - abs(x) * 0.5 - max(0, z) * 0.35; h = q.uniform(0.3, 0.75); l = q.uniform(-0.18, 0.18); m.add(tube([(x, y - 0.1, z), (x + l * 0.4, y + h * 0.5, z + 0.06), (x + l, y + h, z + 0.2)], [0.017, 0.013, 0.006], 5, flat=1), 0x8a9a3e, 0x55652a, wear=0.1)
        if i % 3 == 0: m.add(ell(x + l * 0.92, y + h * 0.93, z + 0.18, 0.036, 0.11, 0.036, 0.3, 0, 0, 2), 0x7a4a26, 0x4a2a16, wear=0.3)
    for i in range(6): a = q.uniform(0, 6.28); m.add(lathe([(0.0, 0.0), (0.13, 0.008), (0.16, 0.03)], 10).rot(q.uniform(-0.3, 0.3), 0, q.uniform(-0.4, 0.4)).at(q.uniform(-0.4, 0.4), 1.27, q.uniform(-0.3, 0.5)), 0x4a8a3a, 0x2f6a2c, spec=0.3)
def h(m, g):
    m.moss(g, 0x6a8a34, 0x35501f, 0.035, 0.55, 0.3, 7, 260, 4.0); eyes(m, 0xf0d040)
    for s in (1, -1): m.add(horn([(s * 0.14, 0.16, 0.0), (s * 0.34, 0.34, 0.06), (s * 0.36, 0.6, 0.12), (s * 0.24, 0.8, 0.12)], 0.05), 0x7a6444, 0x4a3a26, f=(20, 4, 20), gr=0.5, wear=0.7); m.add(horn([(s * 0.35, 0.44, 0.08), (s * 0.52, 0.52, 0.1), (s * 0.58, 0.68, 0.14)], 0.03, 6), 0x7a6444, 0x4a3a26, wear=0.7)
three(1, 0x2a2a18, 0x55502a, 0x8a8448, 0xcabf96, 0.3, deco=d, hdeco=h, gr=0.4)

# 2 · ÇARK İYESİ: bronze plates over oak, a great wheel turning in its back
def gear(m, r, t, n, P, R, c=0xc08a40, c2=0x7a4e22):
    pts = [];
    for i in range(n * 4): a = i / (n * 4) * 2 * PI; k = r * (1.0 if i % 4 in (0, 1) else 0.83); pts.append((math.cos(a) * k, math.sin(a) * k))
    m.add(prism(pts, t, 0.012, 1).rot(*R).at(*P), c, c2, wear=0.9, spec=0.6); m.add(torus(r * 0.55, t * 0.35, 18, 6).rot(*R).at(*P), BR2, IR2, spec=0.4); m.add(sphere(r * 0.2, 2).at(*P), GD, GD2, spec=0.8)
def d(m, g):
    gear(m, 0.42, 0.1, 12, (0, 1.36, 0.16), (PI / 2 - 0.12, 0, 0)); gear(m, 0.22, 0.09, 9, (0.47, 1.3, -0.2), (PI / 2, 0, -0.5)); gear(m, 0.2, 0.09, 9, (-0.46, 1.27, -0.12), (PI / 2, 0, 0.5)); gear(m, 0.24, 0.08, 10, (0.12, 1.16, 0.74), (PI / 2 + 0.55, 0, 0.1))
    for s in (1, -1):
        for i in range(4): m.add(tube(spline([(s * 0.1, 1.3 - i * 0.05, -0.2 + i * 0.27), (s * 0.42, 1.2 - i * 0.05, -0.16 + i * 0.27), (s * 0.63, 0.9 - i * 0.05, -0.12 + i * 0.26)], 3), 0.035, 6), BR, BR2, wear=0.8, spec=0.5)
def h(m, g):
    eyes(m, 0xffb040, r=0.05); m.add(torus(0.25, 0.03, 18, 6).rot(PI / 2 - 0.3).at(0, 0.12, -0.08), GD, GD2, spec=0.7)
    for s in (1, -1): gear(m, 0.13, 0.06, 8, (s * 0.27, 0.05, 0.0), (0, PI / 2, 0)); m.add(horn([(s * 0.15, 0.2, 0), (s * 0.24, 0.42, 0.1), (s * 0.18, 0.62, 0.28)], 0.055), BR, BR2, wear=0.8, spec=0.5)
def a(m, g):
    for P, r in (((0.2, -0.3, -0.12), 0.2), ((0.21, -0.54, -0.52), 0.17)): m.add(torus(r, 0.03, 16, 6).rot(0.9, 0.3, 0).at(*P), BR, BR2, spec=0.6, wear=0.8)
    gear(m, 0.15, 0.07, 9, (0.17, 0.05, -0.02), (0, PI / 2 - 0.3, 0.3))
three(2, 0x3a2416, 0x7a5230, 0xb08048, 0xd8a050, 0.2, deco=d, hdeco=h, adeco=a)

# 3 · KRİSTAL SÜRÜSÜ: dark stone split open by crystal
CX = [(0x9a78ff, 0x4a2ab8), (0xff9ae8, 0x9a3aa8), (0x8ae0ff, 0x2a6ac8)]
def cryst(m, x, y, z, h, r, R, i): c, c2 = CX[i % 3]; m.add(crystal(h, r, 6, i, 0.4, 0.008).rot(*R).at(x, y, z), c, c2, fn=lambda V, N: mix(c2, c, np.clip(0.35 + 0.5 * N[:, 1] + 0.5 * vn(V, 6, i), 0, 1)[:, None]), wear=1, spec=0.95, ang=12)
def d(m, g):
    q = rs(9)
    for i in range(17):
        t = i / 16; s = (-1) ** i; x = s * q.uniform(0.0, 0.34) * (1 if i % 3 else 0.2); z = -0.4 + t * 1.2; cryst(m, x, 1.2 - abs(x) * 0.45 - max(0, z) * 0.36, z, q.uniform(0.35, 0.85) * (1.1 - 0.5 * abs(t - 0.4)), q.uniform(0.06, 0.12), (0.45 + q.uniform(-0.15, 0.3), 0, -x * 1.6), i)
def h(m, g):
    eyes(m, 0xffd8ff)
    for i, (x, l) in enumerate(((-0.17, 0.42), (0.17, 0.46), (-0.05, 0.6), (0.07, 0.5))): cryst(m, x, 0.14, 0.02, l, 0.055, (0.7, 0, -x * 2.2), i)
def a(m, g):
    for i, (x, y, z, l) in enumerate(((0.13, 0.12, 0, 0.42), (0.24, 0.02, 0.05, 0.36), (0.3, -0.36, -0.2, 0.3), (0.26, -0.45, -0.5, 0.26))): cryst(m, x, y, z, l, 0.055, (0.4, 0, -0.7), i)
three(3, 0x241c3a, 0x4a3e70, 0x7a6aa8, 0xc8a8ff, 0.2, deco=d, hdeco=h, adeco=a)

# 4 · ALAZ: a coal that never went out
def ember(m, g, n, sd, r=0.02):   # glowing cracks laid along the skin
    q = rs(sd); V, N = g.V, g.vnor(); ix = [i for i in q.permutation(len(V)) if N[i][1] > 0.05][:n]
    for i in ix:
        p, P = V[i], [V[i] - N[i] * 0.006]; dr = q.normal(size=3)
        for _k in range(6): dr = dr + q.normal(size=3) * 0.5; dr = dr - N[i] * (dr @ N[i]); dr /= np.linalg.norm(dr) + 1e-6; p = p + dr * 0.075; j = int(np.argmin(((V - p) ** 2).sum(1))); p = V[j]; P.append(p + N[j] * 0.004)
        m.glow(tube(P, [r * (1 - abs(t - 0.4)) for t in np.linspace(0, 1, len(P))], 5), 0xffb040, 0xff5a14)
def flame(m, x, y, z, h, r, sd):
    """a tongue of fire blown back over the spine: pale at the root, red at the tip"""
    q = rs(sd); l = q.uniform(-0.14, 0.14)
    for k, (s, o) in enumerate(((1.0, 0.0), (0.62, 0.07), (0.5, -0.08))):
        P = spline([(x + o, y - 0.08, z), (x + o + l * s, y + h * 0.32 * s, z + 0.12 * s), (x + o - l * 0.6 * s, y + h * 0.66 * s, z + 0.3 * s), (x + o + l * s, y + h * s, z + 0.56 * s)], 4); n = len(P)
        m.glow(tube(P, [r * s * (0.75 + 1.1 * t - 1.0 * t * t) * (1 - t) ** 0.55 + 0.003 for t in np.linspace(0, 1, n)], 9), 0xff7a1c, 0xffd860, fn=lambda V, N=None, P=P, s=s: (lambda t: mix(mix(0xffe07a, 0xff7a14, np.clip(t * 2.2, 0, 1)), 0xa81a08, np.clip(t * 2.0 - 0.9, 0, 1)))(np.clip((V[:, 2] - P[0][2]) / (0.56 * s), 0, 1)[:, None]))
def d(m, g):
    ember(m, g, 26, 3); q = rs(5)
    for i in range(12): t = i / 11; x = q.uniform(-0.2, 0.2); flame(m, x, 1.26 - abs(x) * 0.4 - max(0, -0.3 + t * 1.05) * 0.34, -0.36 + t * 1.05, q.uniform(0.35, 0.62) * (1.1 - 0.6 * abs(t - 0.35)), q.uniform(0.07, 0.11), i)
def h(m, g):
    ember(m, g, 7, 8, 0.014); eyes(m, 0xfff0a0, r=0.05)
    for i, (x, z) in enumerate(((0, 0.0), (-0.12, 0.06), (0.12, 0.05), (0, 0.16))): flame(m, x, 0.2, z, 0.42 - 0.06 * i, 0.075, i + 20)
    for s in (1, -1): m.add(horn([(s * 0.18, 0.14, -0.05), (s * 0.42, 0.22, 0.0), (s * 0.5, 0.46, -0.08)], 0.06), 0x2a2022, 0x120c0e, wear=0.9)
def a(m, g): ember(m, g, 9, 6, 0.014)
three(4, 0x140e10, 0x3a2c2c, 0x5e4a46, 0xffa040, 0.12, deco=d, hdeco=h, adeco=a, k=0.4)

# 5 · KARA KORMOS: a black spirit in rags, ram's horns and a bone mask
def d(m, g):
    q = rs(2)
    for i in range(6):
        P = [(s, 1.33 - abs(s) ** 1.6 * 0.5 - i * 0.075, -0.32 + i * 0.2 + abs(s) * 0.12) for s in np.linspace(-0.66, 0.66, 13)]; V = []; n = len(P)
        for r in range(5): V += [(x * (1 + 0.05 * r), y - 0.05 * r - 0.03 * r * abs(x) + 0.03 + (0.05 * q.uniform() if r == 4 else 0), z + 0.085 * r + (0.1 * q.uniform() if r == 4 else 0)) for x, y, z in P]
        F = [(r * n + k, r * n + k + 1, (r + 1) * n + k + 1, (r + 1) * n + k) for r in range(4) for k in range(n - 1)]; c = Geo(V, F); m.add(c + c.copy().at(0, -0.02, -0.01).flip(), 0x3a2650, 0x140c20, f=(9, 3, 3), gr=0.5, wear=0.5, ang=60)
    for i in range(6): m.add(horn([(0, 1.3 - i * 0.045, -0.3 + i * 0.2), (0, 1.5 - i * 0.05, -0.24 + i * 0.2), (0, 1.62 - i * 0.055, -0.1 + i * 0.2)], 0.05), BN, BN2, wear=0.7)
def h(m, g):
    eyes(m, 0xf4e8ff, r=0.05); m.add(skin([ell(0, 0.08, -0.3, 0.22, 0.2, 0.18), ell(0, -0.05, -0.55, 0.12, 0.1, 0.16)], 320, 0.03), BN, BN2, wear=0.8, spec=0.15)
    for s in (1, -1): P = [(s * (0.17 + 0.23 * math.sin(t * 1.0) + 0.04 * t), 0.2 + 0.2 * math.sin(t * 1.15), 0.02 + 0.26 * (1 - math.cos(t * 1.1)) - 0.03 * t) for t in np.linspace(0, 4.6, 14)]; m.add(tube(P, [0.085 * (1 - i / 14) + 0.012 for i in range(14)], 9, prof=lambda t, A: 1 + 0.1 * math.sin(t * 60)), 0x8a7a68, 0x4a3e38, wear=0.8, spec=0.15)
def a(m, g):
    for i, (P, r) in enumerate((((0.21, -0.54, -0.5), 0.17), ((0.16, -0.58, -0.68), 0.14))): m.add(torus(r, 0.03, 14, 5).rot(0.2, 0.2, 0).at(*P), 0x3a2650, 0x140c20, wear=0.5)
three(5, 0x0e0a16, 0x2a2038, 0x4a3c60, 0xe8dcc0, 0.1, bk=dict(thin=0.08), deco=d, hdeco=h, adeco=a, k=0.4)

# 6 · AYAZ: old ice under fresh snow
def ice(m, x, y, z, l, r, R): m.add(tube([(0, 0, 0), (0, l * 0.5, 0), (0, l, 0)], [r, r * 0.6, 0.004], 6).rot(*R).at(x, y, z), 0xd8f2ff, 0x5aa0d8, spec=0.9, wear=0.8, ang=25)
def d(m, g):
    m.snow(g, 0.075, 0.8, 0.42, 4, 800); q = rs(6)
    for i in range(16): t = i / 15; x = q.uniform(-0.3, 0.3); z = -0.42 + t * 1.2; ice(m, x, 1.24 - abs(x) * 0.45 - max(0, z) * 0.34, z, q.uniform(0.3, 0.66), q.uniform(0.04, 0.075), (0.75, 0, -x * 1.5))
    for s in (1, -1):
        for i in range(5): ice(m, s * 0.56, 0.78, -0.1 + i * 0.17, 0.26 + 0.1 * (i % 2), 0.035, (PI, 0, s * 0.1))
def h(m, g):
    m.snow(g, 0.045, 0.7, 0.4, 5, 260); eyes(m, 0x7ad0ff, r=0.05)
    for s in (1, -1): m.add(horn([(s * 0.15, 0.18, -0.02), (s * 0.4, 0.36, 0.06), (s * 0.46, 0.68, 0.14), (s * 0.36, 0.92, 0.2)], 0.06), 0xc8ecff, 0x4a90cc, spec=0.9, wear=0.8)
    for i in range(5): ice(m, (i - 2) * 0.075, -0.2, -0.36, 0.2 - 0.03 * abs(i - 2), 0.028, (PI, 0, 0))
def a(m, g):
    m.snow(g, 0.04, 0.75, 0.45, 8, 220)
    for i in range(4): ice(m, 0.24, -0.5 - 0.02 * i, -0.28 - i * 0.13, 0.18 + 0.05 * (i % 2), 0.026, (PI, 0, 0))
three(6, 0x3a6a9a, 0x8ac0e4, 0xe8f6ff, 0xd8f4ff, 0.6, deco=d, hdeco=h, adeco=a)

# 7 · KUM HORTUMU: a storm that learned to run; the wind goes round it in bands
def d(m, g):
    for i in range(6):
        r0, y0 = 0.5 + 0.09 * i, 0.12 + i * 0.21; P = [(math.cos(t + i * 1.3) * (r0 + 0.05 * t), y0 + 0.035 * t, 0.35 + math.sin(t + i * 1.3) * (r0 + 0.05 * t) * 0.9) for t in np.linspace(0, 4.4, 20)]; m.add(tube(P, [0.055 * math.sin(PI * (k + 0.6) / 20.2) + 0.004 for k in range(20)], 7, flat=0.45), 0xf0cc90, 0xb08048, wear=0.4, f=(3, 14, 3), gr=0.4)
    q = rs(3)
    for i in range(9): t = i / 8; m.add(horn([(0, 1.24 - max(0, t - 0.3) * 0.4, -0.38 + t * 1.15), (q.uniform(-0.06, 0.06), 1.5 - max(0, t - 0.3) * 0.44, -0.2 + t * 1.15), (0, 1.58 - max(0, t - 0.3) * 0.46, 0.06 + t * 1.15)], 0.08), 0xe8c088, 0x9a6a3a, wear=0.5, f=(4, 14, 4), gr=0.4)
def h(m, g):
    eyes(m, 0xff7a20, r=0.05)
    for s in (1, -1): m.add(horn([(s * 0.16, 0.15, 0.0), (s * 0.36, 0.2, 0.18), (s * 0.4, 0.34, 0.48), (s * 0.28, 0.46, 0.76)], 0.07), 0xe8c088, 0x9a6a3a, wear=0.6, f=(4, 14, 4), gr=0.4)
def a(m, g):
    for i in range(2): P = [(0.2 + math.cos(t) * 0.2, -0.32 - i * 0.2 + 0.03 * t, -0.16 - i * 0.34 + math.sin(t) * 0.2) for t in np.linspace(0, 5.0, 16)]; m.add(tube(P, [0.032 * math.sin(PI * (k + 0.6) / 16.2) + 0.003 for k in range(16)], 6), 0xf0cc90, 0xb08048, wear=0.4)
three(7, 0x7a5230, 0xc09058, 0xf0d09a, 0x5a3a22, 0.05, bk=dict(legs=False), deco=d, hdeco=h, adeco=a, gr=0.45)

# 0 · GÖLGE: the runner's own shadow stood up; the game wraps it in smoke
def d(m, g):
    for i in range(8): m.add(horn([(0, 1.28 - i * 0.045, -0.4 + i * 0.18), (0, 1.5 - i * 0.05, -0.28 + i * 0.18), (0, 1.66 - i * 0.055, -0.04 + i * 0.18)], 0.075), 0x181026, 0x06040a, wear=0.3)
def h(m, g):
    eyes(m, 0xff8a2a, r=0.055)
    for s in (1, -1): m.add(horn([(s * 0.16, 0.14, 0.0), (s * 0.3, 0.32, 0.14), (s * 0.3, 0.46, 0.4)], 0.06), 0x181026, 0x06040a, wear=0.3)
three(0, 0x050308, 0x120c1c, 0x2a2040, 0x4a3a60, 0.1, bk=dict(thin=0.1), deco=d, hdeco=h, k=0.5)

# 8 · GECE TİNİ: the night of the star valley on four limbs: a stag's crown and the constellations along its back
def d(m, g):
    q = rs(12); V, N = g.V, g.vnor(); up = [i for i in range(len(V)) if N[i][1] > 0.35 and V[i][1] > 0.95]; S = []
    for i in q.permutation(up):
        if all(np.linalg.norm(V[i] - V[j]) > 0.24 for j in S): S.append(i)
        if len(S) >= 20: break
    for k, i in enumerate(S): m.glow(crystal(0.085 if k % 3 else 0.13, 0.03 if k % 3 else 0.045, 4, k, 0.5, 0).at(*(V[i] + N[i] * 0.02)), 0xffe9a8, 0xffc860)
    for k, i in enumerate(S):
        for j in sorted(S, key=lambda j: np.linalg.norm(V[i] - V[j]))[1:3]:
            P = [];
            for t in np.linspace(0, 1, 7): p = V[i] * (1 - t) + V[j] * t; c = int(np.argmin(((V - p) ** 2).sum(1))); P.append(V[c] * 0.5 + p * 0.5 + N[c] * 0.035)
            m.glow(tube(P, 0.009, 4), 0x9ab0ff, 0x6a80e0)
    for i in range(15):   # a cloak of night-owl feathers over the shoulders
        for s in (1, -1): x = s * (0.16 + (i % 5) * 0.12); z = -0.42 + (i // 5) * 0.16; y = 1.3 - (i % 5) ** 1.5 * 0.05 - (i // 5) * 0.03; m.add(ell(x, y, z, 0.085, 0.022, 0.19, 0.22, 0, s * -0.12 * (i % 5), 2), 0x3a4488 if i % 2 else 0x2a3068, 0x141838, wear=0.7, f=(24, 4, 4), gr=0.35)
def h(m, g):
    eyes(m, 0xffe08a, r=0.055)
    for s in (1, -1):
        A = [(s * 0.13, 0.16, 0.0), (s * 0.34, 0.36, 0.08), (s * 0.5, 0.66, 0.1), (s * 0.44, 0.98, 0.04)]; m.add(horn(A, 0.055), 0xc8c0e8, 0x5a5690, wear=0.9, spec=0.3)
        for a, b, c in (((s * 0.3, 0.32, 0.07), (s * 0.24, 0.5, -0.06), (s * 0.16, 0.62, -0.12)), ((s * 0.46, 0.56, 0.1), (s * 0.66, 0.66, 0.06), (s * 0.76, 0.82, 0.0)), ((s * 0.5, 0.74, 0.09), (s * 0.34, 0.86, 0.02), (s * 0.28, 1.0, -0.04))): m.add(horn([a, b, c], 0.034, 6), 0xc8c0e8, 0x5a5690, wear=0.9, spec=0.3); m.glow(crystal(0.07, 0.022, 4, 1, 0.5, 0).at(*c), 0xffe9a8, 0xffc860)
        m.glow(crystal(0.09, 0.03, 4, 1, 0.5, 0).at(*A[-1]), 0xffe9a8, 0xffc860)
def a(m, g):
    for i in range(5): m.add(ell(0.2 + 0.01 * i, 0.08 - i * 0.1, 0.05 - i * 0.05, 0.07, 0.022, 0.17, 0.5, 0, -0.9, 2), 0x3a4488 if i % 2 else 0x2a3068, 0x141838, wear=0.7)
three(8, 0x10122e, 0x282e62, 0x5a66b0, 0xe8dcb0, 0.25, deco=d, hdeco=h, adeco=a, k=0.5)
