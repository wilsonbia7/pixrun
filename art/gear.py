"""python art/gear.py [names] → art/out/gear.bin
Heads, hair, beards, hats, helmets, armour and capes of every hero, modelled in Blender (voxel sculpts, bevels, booleans).
Each piece is grey with a colour index per point: the game (scripts/v36gear.js) paints it with the hero's own colours, so outfits and the
hero creator keep working. A colour is a hex number, 'H.steel' (a HERO colour) or a role the game fills in ('skin', 'hair' ...).
Joint space: metres, y up, the hero looks towards -z. Shoulder, forearm and knee pieces are made for the right side (+x is outside)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import *
import pack
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); PI = math.pi; TAU = 2 * PI
lin = lambda *q: (lambda y, a=np.array(q, float): np.interp(y, a[:, 0], a[:, 1]))
TX = lin((-0.05, 0.152), (-0.01, 0.152), (0.06, 0.150), (0.2, 0.158), (0.34, 0.172), (0.42, 0.13), (0.46, 0.07)); TZ = lin((-0.05, 0.112), (-0.01, 0.112), (0.06, 0.112), (0.2, 0.116), (0.34, 0.116), (0.42, 0.09), (0.46, 0.06))


class Mod:
    def __init__(s): s.L, s.pal = [], []
    def ix(s, c):
        if c not in s.pal: s.pal.append(c)
        return s.pal.index(c)
    def put(s, V, T, B, c, ang=42, by=None):
        """by(V) → (mask, colour): points of a second colour"""
        r = np.full(len(V), s.ix(c))
        for m, k in (by(V) if by else []): r[m] = s.ix(k)
        s.L.append(dict(V=np.array(V, float), T=np.array(T, int), C=np.tile(np.clip(np.array(B, float) / 1.4, 0, 1)[:, None], (1, 3)), S=r / 255.0, ang=ang)); return s
    def add(s, g, c, b=1.0, gr=0.12, f=34, wear=0.5, ang=42, tris=None, by=None, fn=None, crisp=None):
        if g is None: return s
        if tris: g = decimate(g, tris)
        T = g.tris(); V = g.V; N = g.vnor(); B = np.full(len(V), float(b)) * (1 + gr * 2 * (fbm(V, f, len(s.L) + 3) - 0.5))
        if wear and len(T) > 20: cv = np.clip(cavity(V, T, N) / 0.3, -1, 1); B = B * (1 + wear * (0.3 * np.maximum(cv, 0) + 0.34 * np.minimum(cv, 0)))
        if fn: B = B * fn(V, N)
        if crisp:      # sharp edges between the colours: each colour gets its own faces
            k = np.zeros(len(T), int); L = crisp(V[T].mean(1))
            for i, (m, _) in enumerate(L): k[m] = i + 1
            for i, cc in enumerate([c] + [q[1] for q in L]):
                t = T[k == i]
                if len(t): u, inv = np.unique(t, return_inverse=True); s.put(V[u], inv.reshape(-1, 3), B[u], cc, ang)
            return s
        return s.put(V, T, B, c, ang, by)
    def mold(s, parts, c, tris, vox=0.0045, sm=3, lines=(), relief=None, b=1.0, by=None, fn=None, ang=60):
        """a sculpt: forms fused into one skin, lines pressed in or raised, relief on top"""
        g = parts[0]; p = sculpt([Shell(g.V, g.tris(), np.full((len(g.V), 3), 0.62), np.zeros(len(g.V)))], tris, 1, relief or plain, vox, sm, parts[1:], list(lines)); B = p['C'].mean(1) / 0.62 * b
        if fn: B = B * fn(p['V'], Geo(p['V'], [list(t) for t in p['T']]).vnor())
        return s.put(p['V'], p['T'], B, c, ang, by)


def plain(V, N, u): return 0 * V[:, 0], 1 + 0.1 * (fbm(V, 16, 4) - 0.5)
def felt(V, N, u): return 0.0012 * (fbm(V, 40, 3) - 0.5), 1 + 0.16 * (fbm(V, 24, 5) - 0.5)
def fur(V, N, u, f=70): q = fbm(V * [1, 0.35, 1], f, 3); return 0.007 * (q - 0.45), 0.72 + 0.62 * q
def strand(ax=(0, 0.2, 0.02), n=24, amp=0.0022, k=0.5):
    n = max(7, round(n * 0.62)); amp *= 1.5; k *= 1.7
    def r(V, N, u):
        a = np.arctan2(V[:, 0] - ax[0], V[:, 2] - ax[2]); w = np.sin(a * n + 5 * fbm(V, 9, 2)) * 0.5 + np.sin(a * n * 2.3 + 2 + 4 * fbm(V, 11, 4)) * 0.3; return amp * w, 1 + k * 0.42 * w
    return r


# ---------- forms ----------
def on(rx, rz, a, y, x0=0, z0=0): return (x0 + math.sin(a) * rx, y, z0 - math.cos(a) * rz)      # a = 0 looks forward
def sheet(P, t, back=True, net=False):
    """a grid of points [j][i] given thickness t against its normal → closed; back=False leaves out the side nobody sees; net: quads split so that every second point joins into a lattice"""
    P = np.array(P, float); m, n = P.shape[:2]; V = P.reshape(-1, 3); F = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]; N = Geo(V, F).vnor(); q = m * n; W = V - N * t
    rim = [j for j in range(n)] + [j * n + n - 1 for j in range(1, m)] + [(m - 1) * n + i for i in range(n - 2, -1, -1)] + [j * n for j in range(m - 2, 0, -1)]
    F2 = F + [[i + q for i in f[::-1]] for f in F] + [[rim[(i + 1) % len(rim)], rim[i], rim[i] + q, rim[(i + 1) % len(rim)] + q] for i in range(len(rim))]; g = outward(Geo(np.vstack([V, W]), F2)); g = g if back else Geo(g.V, [f for f in g.F if min(f) < q])
    if net: g.F = [t for f in g.F for t in (([f[0], f[1], f[2]], [f[0], f[2], f[3]]) if len(f) == 4 and (f[0] % q // n + f[0] % q % n) % 2 == 0 else ([f[1], f[2], f[3]], [f[1], f[3], f[0]]) if len(f) == 4 else (f,))]
    return g
def wrap(prof, a0, a1, n, t, rz=1.0, z0=0.0, fn=None, back=True):
    """a shell round the y axis from angle a0 to a1; prof = [(r, y)]; rz = depth / width; fn(a, y) → radius factor"""
    A = np.linspace(a0, a1, n); return sheet([[on(r * (fn(a, y) if fn else 1), r * rz * (fn(a, y) if fn else 1), a, y, 0, z0) for a in A] for r, y in prof], t, back)
def ring(y, rx, rz, h, t=0.012, n=32, z0=0.0, rnd=0.35, fn=None, solid=False):
    """a band round the axis; rnd = how round its section is; the inside is left out unless it is to be sculpted (solid)"""
    n = n if solid else max(12, round(n * 0.62)); e = h * rnd / 2; pr = [(0, -h / 2), (t, -h / 2 + e), (t, h / 2 - e), (0, h / 2)] if rnd < 0.95 or solid else [(0, -h / 2), (t, 0), (0, h / 2)]; V, F = [], []; m = len(pr)
    for i in range(n):
        a = i / n * TAU
        for d, yy in pr: k = fn(a) if fn else 0; V.append(on(rx + d, rz + d, a, y + yy + k, 0, z0))
    for i in range(n):
        for j in range(m): F.append([i * m + j, i * m + (j + 1) % m, ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j])
    g = outward(Geo(V, F)); return g if solid else Geo(g.V, [f for f in g.F if not {v % m for v in f} == {0, m - 1}])
def dome(prof, n=28, rz=1.05, z0=0.0, fn=None): g = lathe(prof, n, fn); g.V[:, 2] = g.V[:, 2] * rz + z0; return g
def bod(a, y, off=0.0): return (math.sin(a) * (TX(y) + off), y, -math.cos(a) * (TZ(y) + off))
def patch(a0, a1, y0, y1, nu, nv, t, off=0.004, fn=None):
    """a plate lying on the torso; fn(u, v) → (da, dy, doff)"""
    P = []
    for j in range(nv):
        R = []
        for i in range(nu):
            u, v = i / (nu - 1), j / (nv - 1); d = fn(u, v) if fn else (0, 0, 0); R.append(bod(a0 + (a1 - a0) * u + d[0], y1 + (y0 - y1) * v + d[1], off + t + d[2]))
        P.append(R)
    return sheet(P, t, False)
def strap(pts, w, t=0.007, off=0.004, n=5):
    """a strap over the torso through (a, y) points"""
    Q = spline([(a, y, 0) for a, y in pts], n); P = []
    for i in range(len(Q)):
        a, y = Q[i][:2]; d = Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]; r = 0.15; dx, dy = d[0] * r, d[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l; P.append([bod(a + nx * w * k / r, y + ny * w * k, off + t * (1 if abs(k) < 0.45 else 0.55)) for k in (-0.5, 0, 0.5)])
    return sheet(P, t, False)
def knob(a, y, r=0.011, off=0.012): return ell(*bod(a, y, off), r, r, r * 0.8, sub=2)
def lock(P, r, flat=0.6, tip=0.12, seg=8, n=5): return tube(spline(P, n), [r * 0.7, r, r * 0.95, r * 0.65, r * tip], seg, flat=flat)
def lames(a0, a1, n, ytop, h, rad, t=0.007, rz=1.0, gap=0.1, tilt=0.006, x0=0.0, pt=0.25):
    """a row of small plates with pointed lower ends, each tipped out at the foot; rad(y) → (rx, rz)"""
    V, F = [], []; w = (a1 - a0) / n
    for k in range(n):
        A = a0 + (k + 0.5) * w; hw = w * (0.5 - gap / 2); o0 = len(V)
        for v, sh in ((0, 0.9), (0.70, 1.0), (1.0, 0.46)):
            y = ytop - h * v; rx, rz_ = rad(y); o = tilt * v
            for q in (1.0, 0.0):
                for u in (-1, 0, 1): d = o + t * q * (1.0 if u == 0 else 0.55); V.append(on(rx + d, rz_ + d, A + u * hw * sh, y, x0))
        g = lambda j, q, i: o0 + j * 6 + (0 if q else 3) + i
        F += [[g(j, 1, i), g(j, 1, i + 1), g(j + 1, 1, i + 1), g(j + 1, 1, i)] for j in (0, 1) for i in (0, 1)] + [[g(2, 1, i), g(2, 1, i + 1), g(2, 0, i + 1), g(2, 0, i)] for i in (0, 1)] + [[g(j, 0, 0), g(j, 1, 0), g(j + 1, 1, 0), g(j + 1, 0, 0)] for j in (0, 1)] + [[g(j, 1, 2), g(j, 0, 2), g(j + 1, 0, 2), g(j + 1, 1, 2)] for j in (0, 1)]
    return Geo(V, F)


# ---------- faces ----------
def face(m, fem=False):
    k = 0.93 if fem else 1.0; ch = 0.9 if fem else 1.0
    F = [ell(0, 0.178, 0.008, 0.122, 0.112, 0.137), ell(0, 0.106, -0.020, 0.106 * k, 0.1, 0.112), ell(0, 0.052, -0.036, 0.089 * k * k, 0.06, 0.086), ell(0, 0.012 if not fem else 0.016, -0.093, 0.034 * ch * (0.86 if fem else 1), 0.027, 0.030), ell(0, 0.21, -0.062, 0.092, 0.06, 0.066), ell(0, 0.064, -0.106, 0.042, 0.032, 0.026)]
    F += pair(lambda s: ell(s * 0.071 * k, 0.106, -0.087, 0.034, 0.026, 0.034, 0, s * 0.5, s * 0.3)) + pair(lambda s: ell(s * 0.066 * k, 0.034, -0.058, 0.034, 0.03, 0.044))
    if not fem: F += [musc([(-0.084, 0.162, -0.080), (-0.05, 0.178, -0.117), (0, 0.170, -0.128), (0.05, 0.178, -0.117), (0.084, 0.162, -0.080)], [0.010, 0.015, 0.013, 0.015, 0.010])]
    F += [musc([(0, 0.168, -0.125), (0, 0.14, -0.139), (0, 0.112, -0.156 if not fem else -0.152), (0, 0.101, -0.150)], [0.0085 * k, 0.0105 * k, 0.0145 * k, 0.0115 * k])] + pair(lambda s: ell(s * 0.0125 * k, 0.1005, -0.142, 0.0105 * k, 0.0092, 0.0125))
    F += [tube(line((0, -0.075, 0.014), (0, 0.07, 0.012), 6), [0.074, 0.06, 0.056, 0.058] if not fem else [0.066, 0.05, 0.047, 0.05], 20)]
    L = st2([(0.046, 0.1475, -0.13)], 0.021, -0.0135, -0.1) + st2([(0.022, 0.150, -0.134), (0.03, 0.135, -0.134)], 0.010, -0.005, -0.16) + st2([(0.017, 0.098, -0.146), (0.036, 0.079, -0.129), (0.042, 0.058, -0.115)], 0.006, -0.0034, -0.2) + st2([(0.010, 0.0925, -0.148)], 0.0042, -0.0042, -0.5)
    L += [st([(0, 0.088, -0.142), (0, 0.075, -0.136)], 0.0055, -0.0022, -0.1), st([(-0.028, 0.0605, -0.128), (0, 0.0622, -0.136), (0.028, 0.0605, -0.128)], 0.0042, -0.0032, -0.4), st([(-0.022, 0.042, -0.124), (0, 0.040, -0.126), (0.022, 0.042, -0.124)], 0.007, -0.0036, -0.14)] + st2([(0.10, 0.175, -0.07)], 0.026, -0.004, -0.06)
    warm = lambda V, N: 1 - 0.09 * np.exp(-((np.abs(V[:, 0]) - 0.046) ** 2 + (V[:, 1] - 0.147) ** 2) / 0.0007) * (V[:, 2] < -0.05)
    def by(V):
        ax = np.abs(V[:, 0]); fr = V[:, 2] < -0.07; yy = V[:, 1]; lp = fr & (ax < 0.030) & (((yy - 0.0605) / 0.0115) ** 2 + (ax / 0.029) ** 2 < 1) & (V[:, 2] < -0.118); return [(lp, 'lip')]
    m.mold(F, 'skin', 1300, 0.0042, 3, L, lambda V, N, u: (0.0006 * (fbm(V, 60, 2) - 0.5), 1 + 0.08 * (fbm(V, 12, 4) - 0.5)), by=by, fn=warm)
    m.add(musc([(-0.027, 0.0635, -0.1215), (-0.010, 0.0695, -0.1345), (0, 0.0672, -0.1352), (0.010, 0.0695, -0.1345), (0.027, 0.0635, -0.1215)], [0.0018, 0.0052, 0.0046, 0.0052, 0.0018], 7, n=3), 'lip', 0.86, wear=0).add(musc([(-0.024, 0.0605, -0.1215), (-0.009, 0.0548, -0.132), (0.009, 0.0548, -0.132), (0.024, 0.0605, -0.1215)], [0.0018, 0.0066 if fem else 0.0058, 0.0066 if fem else 0.0058, 0.0018], 7, n=3), 'lip', 1.08, wear=0)
    e = 1.1 if fem else 1.0
    for s in (1, -1):
        x = 0.0465 * s; m.add(ell(x, 0.1455, -0.1115, 0.0225 * e, 0.0145 * e, 0.0145, 0, s * 0.25, 0, 2), 'white', 1.0, 0, wear=0); m.add(ell(x - 0.0012 * s, 0.1455, -0.1232, 0.0108 * e, 0.0112 * e, 0.0046, 0, s * 0.1, 0, 2), 'eye', 1.1, 0, wear=0); m.add(ell(x - 0.0012 * s, 0.1455, -0.1268, 0.0052, 0.0056, 0.0022, sub=1), 0x07050a, 1, 0, wear=0); m.add(ell(x + 0.004, 0.1502, -0.1282, 0.0026, 0.0026, 0.0012, sub=1), 0xffffff, 1.3, 0, wear=0)
        m.add(musc([(x - 0.0262 * s, 0.1425, -0.1135), (x - 0.011 * s, 0.1575, -0.1262), (x + 0.009 * s, 0.1585, -0.1250), (x + 0.0275 * s, 0.1475, -0.1085)], [0.0036, 0.0058, 0.0054, 0.0030], 7, 0.8, 4), 'lid', 1, 0.05, wear=0)
        m.add(musc([(x - 0.022 * s, 0.1405, -0.1150), (x, 0.1315, -0.1235), (x + 0.0235 * s, 0.1405, -0.1105)], [0.0022, 0.0036, 0.0022], 6, 0.8, 4), 'skinD', 1, 0.05, wear=0)
        if fem: m.add(musc([(x + 0.019 * s, 0.1545, -0.1165), (x + 0.036 * s, 0.1605, -0.1025)], [0.0034, 0.0008], 5, 0.7), 'lid', 0.8, 0, wear=0)


def ear(m):
    m.mold([ell(0.128, 0.120, 0.006, 0.012, 0.030, 0.019, -0.15, 0.3, -0.12), torus(0.0225, 0.0056, 16, 6, 0.70, 1.15).rot(-0.12, PI / 2 + 0.42, 0).at(0.138, 0.125, 0.009), ell(0.133, 0.092, -0.002, 0.007, 0.010, 0.008), ell(0.136, 0.118, -0.004, 0.005, 0.008, 0.006)], 'skin', 170, 0.0026, 2, [st([(0.142, 0.130, 0.002), (0.144, 0.115, 0.008)], 0.009, -0.006, -0.4)], b=0.97)
def brow(m): m.mold([musc([(-0.027, -0.004, -0.0075), (-0.010, 0.002, -0.0105), (0.012, 0.003, -0.006), (0.034, -0.004, 0.012)], [0.0062, 0.0082, 0.0072, 0.0024], 9, 0.8)], 'brow', 90, 0.0024, 1, relief=lambda V, N, u: (0.0008 * np.sin(V[:, 0] * 900), 1 + 0.3 * np.sin(V[:, 0] * 900)))


def mask(m):   # the Kipchak's silver war face: a proud calm face hammered in steel, gilded brows, an iron moustache
    F = [ell(0, 0.178, 0.006, 0.124, 0.114, 0.139), ell(0, 0.100, -0.024, 0.107, 0.105, 0.112), ell(0, 0.036, -0.05, 0.078, 0.052, 0.078), ell(0, 0.004, -0.096, 0.030, 0.026, 0.030), ell(0, 0.21, -0.062, 0.093, 0.06, 0.068), ell(0, 0.062, -0.106, 0.044, 0.034, 0.028)] + pair(lambda s: ell(s * 0.069, 0.104, -0.092, 0.032, 0.024, 0.032, 0, s * 0.5, s * 0.35))
    F += [musc([(-0.088, 0.170, -0.076), (-0.05, 0.185, -0.120), (0, 0.168, -0.134), (0.05, 0.185, -0.120), (0.088, 0.170, -0.076)], [0.009, 0.014, 0.012, 0.014, 0.009]), musc([(0, 0.172, -0.13), (0, 0.14, -0.144), (0, 0.108, -0.166), (0, 0.097, -0.156)], [0.0095, 0.0115, 0.0155, 0.011])] + pair(lambda s: ell(s * 0.0135, 0.0985, -0.148, 0.011, 0.0095, 0.0125))
    L = st2([(0.024, 0.146, -0.134), (0.048, 0.149, -0.131), (0.078, 0.152, -0.108)], 0.0125, -0.012, -0.2) + st2([(0.018, 0.096, -0.15), (0.040, 0.074, -0.129), (0.05, 0.045, -0.112)], 0.007, -0.004, -0.2) + [st([(0, 0.262, -0.09), (0, 0.19, -0.14)], 0.005, 0.0035, 0.1), st([(-0.026, 0.0585, -0.128), (0, 0.0605, -0.138), (0.026, 0.0585, -0.128)], 0.0048, -0.0045, -0.55)] + st2([(0.112, 0.21, -0.055), (0.115, 0.11, -0.06), (0.09, 0.03, -0.07), (0.03, -0.012, -0.10)], 0.0045, 0.003, 0.12)
    m.mold(F, 'H.mask', 1300, 0.0042, 3, L, lambda V, N, u: (0.0014 * (fbm(V, 46, 2) - 0.5), 1 + 0.12 * (fbm(V, 30, 4) - 0.5)))
    for s in (1, -1):
        m.add(ell(0.0485 * s, 0.1475, -0.1185, 0.0285, 0.0095, 0.0075, 0, -s * 0.36, s * 0.10, 2), 'H.voidC', 1, 0, wear=0)
        m.add(musc([(0.007 * s, 0.166, -0.144), (0.032 * s, 0.183, -0.1435), (0.066 * s, 0.1895, -0.1285), (0.100 * s, 0.180, -0.092)], [0.0065, 0.0096, 0.0088, 0.0026], 8, 0.8, 5), 'H.trim', 1.05, 0.1)
        m.mold([musc([(0.002 * s, 0.081, -0.149), (0.028 * s, 0.079, -0.146), (0.056 * s, 0.057, -0.127), (0.073 * s, 0.024, -0.107), (0.088 * s, 0.026, -0.098)], [0.0085, 0.0125, 0.0108, 0.0068, 0.0016], 9, 0.75)], 'H.moust', 190, 0.003, 1, relief=lambda V, N, u: (0.001 * np.sin((V[:, 1] * 0.8 + np.abs(V[:, 0]) * 0.5) * 900), 1.15 + 0.3 * np.sin((V[:, 1] * 0.8 + np.abs(V[:, 0]) * 0.5) * 900)))
        for x, y, z in ((0.108, 0.105, -0.079), (0.096, 0.056, -0.083), (0.066, 0.014, -0.093)): m.add(ell(x * s, y, z, 0.0075, 0.0075, 0.006, sub=1), 'H.trim', 1, 0, wear=0)
    m.add(tube(line((0, -0.06, 0.01), (0, 0.05, 0.01), 4), 0.058, 14), 'H.mailD', 1, 0.2, 90)


# ---------- hair, beards ----------
CAP = lambda up=0.0: [ell(0, 0.186 + up, 0.014, 0.138, 0.118, 0.147)] + pair(lambda s: ell(s * 0.110, 0.158, 0.022, 0.032, 0.062, 0.078)) + [ell(0, 0.12, 0.060, 0.124, 0.10, 0.092)]
FACE_HOLE = lambda: ell(0, 0.090, -0.118, 0.103, 0.106, 0.082)
def hair_short(m):
    P = [cut(remesh(CAP(), 0.006, 2, 6000), FACE_HOLE())]; q = rs(3)
    for k in range(-4, 5): x = k * 0.024; P.append(lock([(x * 0.6, 0.292, -0.045), (x * 0.95 + 0.01, 0.278, -0.112), (x * 1.12 + 0.022, 0.238, -0.146), (x * 1.2 + 0.034, 0.205 + 0.008 * (k & 1), -0.140)], 0.0205))
    for s in (1, -1):
        for k in range(3): P.append(lock([(s * 0.112, 0.235, -0.07 + k * 0.05), (s * 0.141, 0.19, -0.075 + k * 0.05), (s * 0.140, 0.135 - 0.01 * k, -0.062 + k * 0.055)], 0.0195))
    for k in range(7): a = PI + (k - 3) * 0.36; P.append(lock([on(0.10, 0.11, a, 0.235), on(0.143, 0.15, a, 0.155), on(0.128, 0.140, a + 0.05, 0.062 + 0.01 * (k & 1))], 0.028))
    m.mold(P, 'hair', 1000, 0.0055, 2, relief=strand((0, 0.2, 0.03), 22))
def hair_long(m):
    P = [cut(remesh(CAP(), 0.006, 2, 6000), FACE_HOLE())]
    for k in range(-4, 5):
        if abs(k) < 1: continue
        s = 1 if k > 0 else -1; P.append(lock([(0.012 * s, 0.302, -0.02), (0.05 * s + k * 0.006, 0.29, -0.085), (0.098 * s, 0.235, -0.104 + abs(k) * 0.008), (0.135 * s, 0.17, -0.072 + abs(k) * 0.02), (0.146 * s, 0.10, -0.05 + abs(k) * 0.018)], 0.023))
    for s in (1, -1):
        for k in range(3): P.append(lock([(s * 0.120, 0.21, -0.055 + k * 0.045), (s * 0.150, 0.12, -0.048 + k * 0.045), (s * 0.146, 0.02, -0.045 + k * 0.05), (s * (0.158 + 0.006 * k), -0.055 - 0.012 * k, -0.052 + k * 0.05)], 0.0265))
    for k in range(7): a = PI + (k - 3) * 0.36; P.append(lock([on(0.10, 0.11, a, 0.235), on(0.150, 0.158, a, 0.12), on(0.146, 0.150, a, 0.0), on(0.162, 0.160, a + 0.04, -0.085 - 0.018 * (k & 1))], 0.0335))
    m.mold(P, 'hair', 1350, 0.006, 2, relief=strand((0, 0.2, 0.03), 26))
def hair_topknot(m):
    P = [cut(remesh(CAP(-0.004), 0.006, 2, 6000), FACE_HOLE()), ell(0, 0.322, 0.03, 0.05, 0.043, 0.05), ell(0, 0.352, 0.026, 0.032, 0.026, 0.034), tube(line((0, 0.28, 0.03), (0, 0.31, 0.03), 3), 0.034, 12)]
    for k in range(5): a = k / 5 * TAU; P.append(lock([(math.cos(a) * 0.045, 0.31, 0.03 + math.sin(a) * 0.045), (math.cos(a + 0.9) * 0.053, 0.332, 0.03 + math.sin(a + 0.9) * 0.053), (math.cos(a + 1.9) * 0.03, 0.362, 0.03 + math.sin(a + 1.9) * 0.03)], 0.0165))
    for s in (1, -1): P.append(lock([(s * 0.06, 0.272, -0.092), (s * 0.102, 0.222, -0.112), (s * 0.122, 0.14, -0.086), (s * 0.118, 0.055, -0.083)], 0.0115))
    m.mold(P, 'hair', 1050, 0.0055, 2, relief=strand((0, 0.33, 0.03), 26)); m.add(ring(0.300, 0.036, 0.036, 0.022, 0.009, 18, 0.03), 'pin', 1, 0.05).add(tube(line((-0.10, 0.322, 0.03), (0.10, 0.338, 0.03), 4), [0.004, 0.0055, 0.0055, 0.007], 7), 'pin', 1, 0.05)
def hair_slick(m):
    P = [cut(remesh(CAP(), 0.006, 2, 6000), FACE_HOLE()), lock([(-0.05, 0.288, -0.068), (0.02, 0.30, -0.09), (0.085, 0.272, -0.084), (0.128, 0.21, -0.05)], 0.027), lock([(-0.05, 0.288, -0.068), (-0.095, 0.262, -0.082), (-0.130, 0.20, -0.05)], 0.022)]
    m.mold(P, 'hair', 850, 0.0055, 2, relief=strand((-0.05, 0.27, -0.06), 34, 0.0014))
def hair_mongol(m):   # a shaved crown under the hat, a fringe, two braids looped behind the ears
    for s in (1, -1):
        L = [(0.122 * s, 0.155, 0.045), (0.150 * s, 0.09, 0.028), (0.156 * s, 0.02, 0.050), (0.142 * s, -0.012, 0.085), (0.132 * s, 0.035, 0.108), (0.112 * s, 0.11, 0.10)]
        m.mold([tube(spline(L, 7), [0.016, 0.019, 0.020, 0.019, 0.017, 0.013], 10, prof=lambda t, a: 1 + 0.34 * np.sin(t * 52 + a) )], 'hair', 330, 0.0034, 1, relief=strand((0.14 * s, 0.05, 0.06), 9, 0.001))
        m.add(ring(0, 0.017, 0.017, 0.014, 0.004, 12).at(0.119 * s, 0.14, 0.052), 'pin', 1, 0)
        for k in range(3): m.add(lock([((0.03 + k * 0.03) * s, 0.228, -0.112 + k * 0.012), ((0.044 + k * 0.03) * s, 0.202, -0.136 + k * 0.018), ((0.05 + k * 0.028) * s, 0.176, -0.136 + k * 0.02)], 0.0125, n=3), 'hair', 1, 0.2)
        m.mold([lock([(s * 0.118, 0.215, -0.02), (s * 0.131, 0.17, -0.035), (s * 0.128, 0.11, -0.042)], 0.018)], 'hair', 110, 0.004, 1, relief=strand((s * 0.1, 0.15, 0), 16, 0.001))
def beard(kind):
    def f(m):
        big = kind == 'big'; w = 1.06 if big else 1.0; P = [ell(0, 0.030, -0.060, 0.105 * w, 0.052, 0.074), ell(0, 0.004, -0.092, 0.058 * w, 0.040, 0.040)] + pair(lambda s: ell(s * 0.106, 0.095, -0.030, 0.022, 0.062, 0.034))
        if kind == 'short': P = [ell(0, 0.022, -0.056, 0.100, 0.042, 0.074), ell(0, 0.006, -0.092, 0.050, 0.030, 0.036)] + pair(lambda s: ell(s * 0.107, 0.088, -0.026, 0.018, 0.062, 0.030))
        q = rs(5); n = {'short': 9, 'full': 11, 'big': 13, 'braids': 9}[kind]; drop = {'short': 0.018, 'full': 0.062, 'big': 0.135, 'braids': 0.03}[kind]
        for k in range(n):
            u = (k - (n - 1) / 2) / ((n - 1) / 2); a = u * 1.25; e = drop * (1 - 0.72 * abs(u) ** 1.4); r = 0.098 * w; x, z = math.sin(a) * r, -0.030 - math.cos(a) * r * 0.92; P.append(lock([(x, 0.052, z + 0.012), (x * 1.0, 0.016, z - 0.010), (x * 0.86, -0.012 - e * 0.5, z - 0.012), (x * 0.66 + q.uniform(-0.006, 0.006), -0.022 - e, z + 0.002)], 0.0225 if big else 0.0195))
        cutter = remesh([ell(0, 0.066, -0.142, 0.031, 0.0175, 0.045), ell(0, 0.128, -0.12, 0.094, 0.050, 0.075)], 0.005, 2, 2500); g = cut(remesh(P, 0.0052, 2, 9000), cutter)
        m.mold([g], 'beard', {'short': 620, 'full': 760, 'big': 950, 'braids': 640}[kind], 0.0048, 1, relief=strand((0, 0.1, 0.02), 30, 0.0026, 0.8))
        if kind == 'braids':
            for s in (1, -1): m.mold([tube(spline([(0.030 * s, -0.02, -0.108), (0.034 * s, -0.09, -0.116), (0.030 * s, -0.158, -0.106)], 8), [0.019, 0.0185, 0.013], 10, prof=lambda t, a: 1 + 0.3 * np.sin(t * 34 + a))], 'beard', 240, 0.0036, 1, relief=strand((0.03 * s, 0, -0.1), 9, 0.001)); m.add(ring(-0.156, 0.014, 0.014, 0.022, 0.005, 14).at(0.030 * s, 0, -0.105), 'bead', 1, 0); m.add(lock([(0.030 * s, -0.162, -0.105), (0.030 * s, -0.182, -0.104), (0.031 * s, -0.204, -0.102)], 0.012, 1, n=3), 'beard', 0.9)
    return f
def beard_wispy(m):
    for i, (x, d) in enumerate(((0, 0.115), (-0.011, 0.095), (0.012, 0.09))): m.mold([lock([(x, 0.036, -0.122), (x * 1.1, 0.000, -0.136), (x * 0.9, -0.05, -0.138), (x * 0.3, 0.02 - d, -0.128)], 0.0150)], 'beard', 90, 0.0036, 1, relief=strand((x, 0, -0.10), 9, 0.001))
def beard_goatee(m): m.mold([ell(0, 0.022, -0.112, 0.026, 0.022, 0.018)] + [lock([(x, 0.03, -0.12), (x, -0.004, -0.129), (x * 0.5, -0.044 + abs(x), -0.120)], 0.0145) for x in (-0.013, 0, 0.013)], 'beard', 260, 0.0036, 1, relief=strand((0, 0, -0.09), 16, 0.0012))
def beard_false(m):
    g = tube(spline([(0, 0.010, -0.118), (0, -0.05, -0.142), (0, -0.105, -0.160), (0, -0.140, -0.178)], 9), [0.019, 0.0175, 0.0155, 0.0135], 12, prof=lambda t, a: 1 + 0.13 * np.sin(t * 56)); m.add(g, 'beard', 1, 0.05, wear=1, by=lambda V: [((V[:, 1] * 400).astype(int) % 11 == 0, 'bead')]).add(ell(0, -0.146, -0.184, 0.0155, 0.012, 0.0155, sub=2), 'bead', 1, 0)
def moust(kind):
    P = {'droop': ([(0.002, 0.083, -0.146), (0.030, 0.077, -0.141), (0.058, 0.052, -0.121), (0.070, 0.012, -0.104)], [0.008, 0.0125, 0.0105, 0.0022]), 'thin': ([(0.004, 0.081, -0.146), (0.034, 0.075, -0.137), (0.058, 0.036, -0.118), (0.064, -0.045, -0.104)], [0.005, 0.0078, 0.0062, 0.0016]), 'curl': ([(0.002, 0.082, -0.146), (0.034, 0.072, -0.139), (0.066, 0.072, -0.118), (0.078, 0.094, -0.108), (0.066, 0.104, -0.108)], [0.008, 0.0128, 0.0085, 0.005, 0.0016]), 'full': ([(0.0, 0.083, -0.147), (0.030, 0.074, -0.144), (0.060, 0.050, -0.124), (0.074, 0.018, -0.106)], [0.012, 0.0175, 0.0150, 0.0035])}[kind]
    def f(m):
        for s in (1, -1): m.mold([musc([(x * s, y, z) for x, y, z in P[0]], P[1], 9, 0.75)], 'moust', 150, 0.0031, 1, relief=lambda V, N, u: (0.0009 * np.sin((V[:, 1] * 0.8 + np.abs(V[:, 0]) * 0.5) * 900), 1 + 0.32 * np.sin((V[:, 1] * 0.8 + np.abs(V[:, 0]) * 0.5) * 900)))
    return f


# ---------- helmets and hats ----------
def aventail(m, c, cD, y0=0.198, y1=0.0, r0=0.146, r1=0.186, op=0.98, rows=10, tris=None):
    """mail hanging from the rim, open at the face, a scalloped edge"""
    if cD: Q = np.linspace(op, TAU - op, 13); m.add(sheet([[on(r0 + (r1 - r0) * v ** 1.7 - 0.006, (r0 + (r1 - r0) * v ** 1.7 - 0.006) * 1.04, a, y0 + (y1 - y0) * v, 0, 0.004) for a in Q[::-1]] for v in (0, 0.5, 1)], 0.001, False), cD, 0.9, 0.1, wear=0)
    n = 31; A = np.linspace(op, TAU - op, n); P = []
    for j in range(rows + 1):
        v = j / rows; r = r0 + (r1 - r0) * v ** 1.7; y = y0 + (y1 - y0) * v; bump = 0.0045 if j % 2 else 0.0; P.append([on(r + bump * (0.6 + 0.4 * (i % 2)) + 0.006 * v * math.sin(a * 9), (r + bump) * 1.04 + 0.006 * v * math.sin(a * 9), a, y - (0.012 * (i % 2) if j == rows else 0) - 0.02 * v * max(0, -math.cos(a)), 0, 0.004) for i, a in enumerate(A)])
    m.add(sheet(P, 0.007, False, True), c, 1, 0.16, 90, 0.7, fn=lambda V, N: np.where((np.arange(len(V)) // n + np.arange(len(V)) % n) % 2 == 0, 1.2, 0.66))
def helm(m, st, st2, tr, tris=None, h=0.43, ribs=8, gem=None):
    """a riveted bowl drawn up to a spike: gores with raised ribs, a wide brow band"""
    pr = [(0.146, 0.196), (0.148, 0.225), (0.140, 0.262), (0.118, 0.302), (0.084, 0.340), (0.048, 0.372), (0.024, 0.398), (0.012, h)]
    m.add(dome(spl2(pr, 2), 32, 1.045, 0.004, lambda A, y: 1 + 0.030 * np.exp(-((((A * ribs / TAU) % 1) - 0.5) / 0.11) ** 2) * min(1, (y - 0.19) / 0.04)), st, 1, 0.08, 30, 0.8)
    m.add(ring(0.212, 0.146, 0.153, 0.044, 0.010, 40, 0.004), tr, 1, 0.07).add(ring(0.236, 0.147, 0.154, 0.007, 0.009, 40, 0.004), st2, 1, 0).add(ring(0.188, 0.146, 0.153, 0.007, 0.009, 40, 0.004), st2, 1, 0)
    for k in range(12): a = (k + 0.5) / 12 * TAU; m.add(ell(*on(0.158, 0.165, a, 0.212, 0, 0.004), 0.008, 0.008, 0.008, sub=1), st2, 1.25, 0, wear=0)
    m.add(dome([(0.02, h - 0.045), (0.026, h - 0.035), (0.020, h - 0.02), (0.010, h - 0.012), (0.016, h), (0.012, h + 0.012), (0.004, h + 0.034)], 14, 1), tr, 1.05, 0)
def spl2(P, n): return [tuple(p[:2]) for p in spline([(a, b, 0) for a, b in P], n)]
def hat_kipcak(m):
    helm(m, 'H.steel', 'H.steelL', 'H.trim'); aventail(m, 'H.mail', 'H.mailD')
    m.add(prism([(0, 0.044), (0.030, 0.012), (0.024, -0.026), (0, -0.040), (-0.024, -0.026), (-0.030, 0.012)], 0.012, 0.004).rot(-0.32, 0, 0).at(0, 0.246, -0.157), 'H.trim', 1.08, 0.05).add(ell(0, 0.248, -0.166, 0.011, 0.015, 0.006, sub=2), 0xb0242a, 1.2, 0, wear=0)
def hat_hun(m):   # börk: a deep marten brim, a pointed felt crown stitched in gold, lined ear flaps
    m.mold([ring(0.222, 0.128, 0.136, 0.086, 0.040, 36, 0.002, 0.9, solid=True)], 'H.fur', 900, 0.006, 1, relief=fur)
    m.mold([dome(spl2([(0.138, 0.215), (0.140, 0.262), (0.122, 0.315), (0.088, 0.365), (0.048, 0.412), (0.020, 0.448), (0.006, 0.462)], 3), 32, 1.05, 0.004)], 0xa8302a, 520, 0.007, 1, [st([on(0.143, 0.150, k * TAU / 6, 0.262), on(0.092, 0.097, k * TAU / 6, 0.365), on(0.012, 0.012, k * TAU / 6, 0.455)], 0.006, -0.004, -0.35) for k in range(6)], felt)
    for k in range(6): a = (k + 0.5) * TAU / 6; m.add(tube([on(0.149, 0.156, a, 0.268), on(0.128, 0.134, a, 0.315), on(0.095, 0.10, a, 0.362)], 0.0042, 5), 'H.trim', 1.1, 0, wear=0)
    m.add(ell(0, 0.47, 0.004, 0.018, 0.02, 0.018, sub=2), 'H.trim', 1.1, 0)
    for s in (1, -1): m.mold([ell(s * 0.150, 0.130, 0.016, 0.020, 0.088, 0.055, 0, 0, s * 0.10), ell(s * 0.156, 0.066, 0.012, 0.018, 0.034, 0.042, 0, 0, s * 0.16)], 'H.fur', 300, 0.006, 1, relief=fur)
    m.add(prism([(0, 0.032), (0.022, 0), (0, -0.032), (-0.022, 0)], 0.012, 0.004).rot(-0.1, 0, 0).at(0, 0.222, -0.184), 'H.trim', 1.1, 0.05)
def hat_alpkiz(m):   # the tall felt cap of the golden-dress burials: slim, leaning back, gold beasts up the front
    c = [(0, 0.225, 0.004), (0, 0.32, 0.012), (0, 0.42, 0.034), (0, 0.52, 0.068), (0, 0.60, 0.108)]
    m.mold([tube(spline(c, 6), [0.146, 0.116, 0.080, 0.046, 0.012], 24, prof=lambda t, a: 1 + 0.02 * np.sin(a * 6))], 0xf0ead8, 620, 0.008, 2, [st([(0, 0.24, 0.155), (0, 0.42, 0.125), (0, 0.58, 0.128)], 0.006, -0.004, -0.3)], felt, by=lambda V: [(V[:, 1] > 0.50, 0xb22c2a)])
    m.add(ring(0.229, 0.144, 0.150, 0.046, 0.012, 40, 0.004), 'H.trim', 1, 0.06).add(ring(0.505, 0.050, 0.050, 0.014, 0.008, 18).rot(0.32, 0, 0).at(0, 0.024, -0.098), 'H.trim', 1.1, 0)
    for k in range(4): y = 0.285 + k * 0.058; r = 0.128 - k * 0.030; z = -r + 0.012 + k * 0.022 - 0.004; w = 0.022 - k * 0.003; m.add(prism([(0, w * 1.5), (w, 0), (0, -w * 1.3), (-w, 0)], 0.010, 0.003).rot(-0.42, 0, 0).at(0, y, z), 'H.trim', 1.15, 0)
    for s in (1, -1): m.add(prism([(0, 0.02), (0.055, 0.062), (0.028, 0.012), (0.066, 0.010), (0.026, -0.016), (0, -0.018)], 0.008, 0.0025).sc(s, 1, 1).at(0.018 * s, 0.262, -0.143) if s > 0 else outward(prism([(0, 0.02), (0.055, 0.062), (0.028, 0.012), (0.066, 0.010), (0.026, -0.016), (0, -0.018)], 0.008, 0.0025).sc(-1, 1, 1)).at(-0.018, 0.262, -0.143), 'H.trim', 1.15, 0)
    for k in range(9): a = (k - 4) * 0.33; m.add(ell(*on(0.160, 0.167, a, 0.198, 0, 0.004), 0.006, 0.013, 0.005, sub=1), 'H.trim', 1.2, 0, wear=0)
def feather(h, w=0.024, bend=0.02): n = 6; return sheet([[(w * max(0.0, math.sin(min(1, v * 1.02) * PI * 0.90 + 0.12)) ** 0.7 * u, h * v, bend * v * v - abs(u) * 0.006) for u in (-1, 0, 1)] for v in np.linspace(0, 1, n)], 0.004)
def hat_kam(m):   # an iron-shod band with eagle feathers fanned round it, a bead veil over the eyes, antlers of a young stag
    m.mold([ring(0.212, 0.132, 0.140, 0.052, 0.018, 36, 0.004, 0.7, solid=True)], 0x8a2a2a, 380, 0.006, 1, relief=felt); m.mold([dome([(0.134, 0.20), (0.130, 0.238), (0.104, 0.272), (0.055, 0.292), (0.004, 0.297)], 24, 1.06, 0.006)], 0x2a2420, 220, 0.009, 1, relief=strand((0, 0.3, 0.01), 26))
    for k in range(11):
        a = PI + (k - 5) * 0.34; h = 0.225 - abs(k - 5) * 0.011; g = feather(h, 0.026).rot(0.26, -a + PI, 0); p = on(0.142, 0.150, a, 0.215, 0, 0.004); m.add(g.at(*p), 0xe8e0cc if k & 1 else 0x6a4a2e, 1.05, 0.1, by=lambda V, h=h: [(V[:, 1] > 0.215 + h * 0.70, 0x2a2018)])
    for s in (1, -1): m.mold([musc([(s * 0.080, 0.262, 0.004), (s * 0.128, 0.335, 0.012), (s * 0.142, 0.425, -0.010), (s * 0.118, 0.500, -0.040)], [0.015, 0.013, 0.010, 0.003], 9), musc([(s * 0.130, 0.345, 0.010), (s * 0.182, 0.392, -0.010), (s * 0.196, 0.440, -0.030)], [0.011, 0.008, 0.0025], 8), musc([(s * 0.142, 0.420, -0.008), (s * 0.176, 0.468, -0.022), (s * 0.180, 0.505, -0.040)], [0.009, 0.007, 0.002], 8)], 0xd8ccb0, 420, 0.0045, 2, relief=lambda V, N, u: (0.0014 * (fbm(V * [1, 0.3, 1], 90, 2) - 0.5), 1 + 0.3 * (fbm(V, 20, 3) - 0.5)))
    for k in range(-6, 7):
        for j in range(1 if abs(k) < 4 else 6): m.add(ell(*on(0.153, 0.161, k * 0.165, 0.182 - j * 0.017, 0, 0.004), 0.0062, 0.0078, 0.0055, sub=1), 0xc8a050 if (k + j) % 3 else 0x8a2a2a, 1.15, 0, wear=0)
    m.add(lathe([(0.004, -0.006), (0.026, -0.005), (0.030, 0.0), (0.026, 0.006), (0.004, 0.009)], 18).rot(-PI / 2, 0, 0).at(0, 0.214, -0.160), 'H.trim', 1.15, 0.05)
def hat_kaan(m):   # a sable-brimmed khan's cap: quilted ivory silk in gores, gold cloud studs, a coral finial, two silk tails
    m.mold([ring(0.220, 0.126, 0.134, 0.078, 0.042, 36, 0.002, 0.95, fn=lambda a: 0.014 * math.cos(a), solid=True)], 0x3a2a20, 850, 0.006, 1, relief=fur)
    m.mold([dome(spl2([(0.134, 0.21), (0.144, 0.252), (0.138, 0.300), (0.108, 0.345), (0.062, 0.376), (0.02, 0.390), (0.003, 0.392)], 3), 32, 1.05, 0.004)], 0xe8dcc4, 560, 0.007, 1, [st([on(0.146, 0.153, k * TAU / 8, 0.255), on(0.120, 0.126, k * TAU / 8, 0.34), on(0.012, 0.012, k * TAU / 8, 0.392)], 0.006, -0.0045, -0.35) for k in range(8)], felt)
    for k in range(8): a = (k + 0.5) * TAU / 8; m.add(ell(*on(0.148, 0.155, a, 0.287, 0, 0.004), 0.013, 0.017, 0.008, 0, -a, 0, 2), 0xd8a83a, 1.15, 0, wear=0)
    m.add(dome([(0.032, 0.385), (0.036, 0.394), (0.024, 0.404), (0.016, 0.410)], 16, 1, 0.004), 0xd8a83a, 1.1, 0).add(ell(0, 0.428, 0.004, 0.021, 0.024, 0.021, sub=2), 0xc8242c, 1.15, 0).add(dome([(0.012, 0.448), (0.014, 0.454), (0.005, 0.47), (0.002, 0.482)], 10, 1, 0.004), 0xd8a83a, 1.1, 0)
    for s in (1, -1): m.add(sheet([[(s * (0.040 + 0.012 * v + u * 0.013), 0.200 - 0.27 * v, 0.172 + 0.030 * math.sin(v * 3.4) - 0.01 * v) for u in (-1, 1)] for v in np.linspace(0, 1, 8)], 0.005), 0xc8242c, 1, 0.12)
def hat_bedevi(m):   # keffiyeh: folded cloth over the head, falling to the shoulders and back, checked, held by a double agal
    n = 38; A = np.linspace(0.90, TAU - 0.90, n); P = []; Q = np.linspace(TAU - 0.93, 0.93, 13)
    def chk(V): i = np.arange(len(V)) % (n * 17); return [(((i // n + i % n) % 2 == 0) & (i // n < 15), 0xc0242a)]
    m.add(sheet([[on(0.136 + 0.05 * v ** 1.3, (0.136 + 0.05 * v ** 1.3) * 1.05 + 0.02 * v * max(0, -math.cos(a)), a, 0.255 - 0.36 * v, 0, 0.006) for a in Q] for v in (0, 0.33, 0.66, 1)], 0.001, False), 0xd8d2c6, 0.8, 0.1, wear=0)
    for v in np.linspace(0, 1, 17): y = 0.262 - 0.365 * v; r = 0.142 + 0.050 * v ** 1.3; P.append([on(r + 0.010 * v * math.sin(a * 11), r * 1.05 + 0.012 * v * math.sin(a * 9 + 1) + 0.03 * v * max(0, -math.cos(a)), a, y - 0.02 * v * (i % 2) * (v > 0.95), 0, 0.006) for i, a in enumerate(A)])
    m.add(sheet(P, 0.008, False, True), 0xf2eee6, 1, 0.1, 30, 0.8, by=chk)
    m.mold([dome([(0.146, 0.222), (0.148, 0.25), (0.130, 0.288), (0.085, 0.318), (0.03, 0.330), (0.003, 0.331)], 30, 1.05, 0.006)], 0xf2eee6, 330, 0.008, 1, [st([on(0.14, 0.147, a, 0.27), on(0.05, 0.05, a + 0.3, 0.33)], 0.008, -0.004, -0.2) for a in (0.4, 1.6, 2.7, 4.0, 5.2)], felt)
    m.add(ring(0.226, 0.143, 0.150, 0.022, 0.010, 40, 0.006), 0xe4ded2, 1, 0.05)
    for y, r in ((0.250, 0.151), (0.277, 0.144)): m.mold([torus(r, 0.0145, 36, 9, 1.0, 1.05).rot(PI / 2, 0, 0).at(0, y, 0.006)], 0x141012, 380, 0.005, 1, relief=lambda V, N, u: (0.0014 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 60 + V[:, 1] * 200), 1.2 + 0.4 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 60 + V[:, 1] * 200)))
    for s in (1, -1): m.add(tube(spline([(s * 0.012, 0.255, 0.168), (s * 0.02, 0.17, 0.192), (s * 0.026, 0.06, 0.206)], 4), 0.0045, 6), 0x141012, 1.2, 0).add(ell(s * 0.026, 0.045, 0.207, 0.010, 0.022, 0.010, sub=2), 0x141012, 1.3, 0.2)
def hat_ingiliz(m):   # a mail coif pushed back onto the neck, a plain circlet
    m.mold([torus(0.108, 0.030, 30, 12, 1.0, 1.10).rot(PI / 2, 0, 0).at(0, -0.014, 0.012), ell(0, 0.0, 0.090, 0.085, 0.050, 0.040)], 0x7e8690, 560, 0.006, 2, relief=lambda V, N, u: (0.0022 * np.sin(V[:, 1] * 420) * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 46), 1 + 0.5 * np.sin(V[:, 1] * 420) * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 46)))
    m.add(ring(0.226, 0.139, 0.147, 0.020, 0.010, 40, 0.004), 0xd4a548, 1.05, 0.05)
    for a in (0, 0.62, -0.62): m.add(prism([(0, 0.026), (0.013, 0.006), (0.012, -0.008), (-0.012, -0.008), (-0.013, 0.006)], 0.010, 0.003).rot(0, -a, 0).at(*on(0.150, 0.158, a, 0.236, 0, 0.004)), 0xd4a548, 1.15, 0)
def hat_viking(m):   # a spectacle helm: a round bowl in four plates under crossed bands, brass brows, a mail curtain at the neck
    m.add(dome(spl2([(0.150, 0.196), (0.153, 0.232), (0.140, 0.282), (0.108, 0.322), (0.06, 0.346), (0.004, 0.352)], 2), 26, 1.045, 0.006), 0x8a929c, 1, 0.12, 30, 0.6)
    m.add(ring(0.206, 0.150, 0.157, 0.030, 0.010, 40, 0.006), 0x6a7078, 1, 0.08)
    for ry in (0, PI / 2): P = [[(0.152 * math.cos(t) * 1.03, 0.198 + 0.158 * math.sin(t) * 1.02, w) for w in (-0.016, 0, 0.016)] for t in np.linspace(0, PI, 12)]; g = sheet(P, 0.008, False); g.V[:, 1] = np.maximum(g.V[:, 1], 0.2); m.add(g.rot(0, ry, 0).sc(1, 1, 1.045).at(0, 0, 0.006), 0x6a7078, 1.05, 0.05)
    for s in (1, -1):
        m.mold([torus(0.0315, 0.0098, 20, 8, 1.10, 0.90).rot(0, -s * 0.24, 0).at(0.047 * s, 0.142, -0.134)], 0x6a7078, 200, 0.0035, 1); m.add(musc([(0.012 * s, 0.176, -0.152), (0.045 * s, 0.190, -0.150), (0.086 * s, 0.180, -0.118)], [0.008, 0.0125, 0.005], 8, 0.8), 0xb8924a, 1.15, 0.05)
    m.add(prism([(-0.008, 0.06), (0.008, 0.06), (0.012, -0.034), (0, -0.046), (-0.012, -0.034)], 0.010, 0.003).rot(-0.14, 0, 0).at(0, 0.135, -0.158), 0x6a7078, 1.1, 0)
    m.add(ell(0, 0.360, 0.006, 0.016, 0.014, 0.016, sub=2), 0xb8924a, 1.1, 0)
def hoodie(m, c, trim, tris=900, deep=0.0):
    """a deep pointed hood: one sculpt with folds, a rolled rim round the face, a cowl on the shoulders"""
    P = [ell(0, 0.166, 0.030, 0.160, 0.156, 0.160), ell(0, 0.150, -0.050, 0.140, 0.138, 0.080), ell(0, 0.262, 0.075, 0.095, 0.082, 0.110, 0.5), musc([(0, 0.290, 0.09), (0, 0.292, 0.170), (0, 0.235, 0.225)], [0.070, 0.050, 0.026], 12), ell(0, 0.10, 0.062, 0.132, 0.12, 0.105)] + [torus(0.118, 0.024, 30, 10, 1.0, 1.14).at(0, 0.132, -0.104), ell(0, 0.272, -0.078, 0.070, 0.026, 0.062, 0.30)] + [torus(0.150, 0.052, 30, 12, 1.0, 0.84).rot(PI / 2, 0, 0).at(0, -0.034, 0.012), ell(0, -0.02, 0.09, 0.13, 0.055, 0.055)]
    g = remesh(P, 0.0065, 2, 9000); g = cut(g, ell(0, 0.126, -0.130, 0.102, 0.118, 0.128)); g = cut(g, tube(line((0, -0.2, 0.0), (0, 0.05, 0.0), 3), 0.085, 16))
    L = st2([(0.05, 0.31, -0.05), (0.112, 0.262, 0.03), (0.125, 0.16, 0.10), (0.10, 0.05, 0.13)], 0.012, -0.007, -0.3) + st2([(0.10, 0.27, 0.0), (0.095, 0.25, 0.08), (0.07, 0.24, 0.14)], 0.011, -0.006, -0.26) + st2([(0.148, 0.10, -0.02), (0.150, 0.03, 0.02), (0.165, -0.02, 0.05)], 0.012, -0.007, -0.3) + st2([(0.06, 0.0, 0.145), (0.10, -0.05, 0.13)], 0.012, -0.006, -0.26) + st2([(0.12, -0.01, -0.09), (0.05, -0.045, -0.14)], 0.010, -0.006, -0.26)
    m.mold([g], c, tris, 0.0055, 1, L, felt); 
    if trim: m.add(torus(0.119, 0.0078, 34, 6, 1.0, 1.14).at(0, 0.132, -0.127), trim, 1.1, 0.05)
def hat_hashashi(m):
    hoodie(m, 0xe6e0d2, 0xa8242a); P = [ell(0, 0.062, -0.064, 0.101, 0.060, 0.080), ell(0, 0.100, -0.115, 0.060, 0.026, 0.040), ell(0, 0.028, -0.078, 0.074, 0.040, 0.056)]; m.mold(P, 0x2a2624, 420, 0.006, 2, [st([(-0.10, 0.10 - k * 0.028, -0.09), (0, 0.084 - k * 0.03, -0.158), (0.10, 0.105 - k * 0.026, -0.09)], 0.007, -0.005, -0.4) for k in range(3)], felt)
def hat_korsan(m):   # a real tricorn: a felt crown, three brims rolled up and pinned, gold lace, a skull badge; a bandana under it
    m.mold([dome([(0.140, 0.165), (0.144, 0.20), (0.140, 0.238), (0.10, 0.25)], 28, 1.05, 0.008)], 0xb0242a, 260, 0.007, 1, [st([on(0.142, 0.15, a, 0.18), on(0.144, 0.15, a + 0.2, 0.235)], 0.006, -0.004, -0.3) for a in (0.7, 2.2, 3.6, 5.0)], felt)
    for s in (1, -1): m.add(sheet([[(0.03 * s + s * 0.03 * v + u * 0.016, 0.175 - 0.15 * v, 0.160 + 0.022 * math.sin(v * 3 + s)) for u in (-1, 1)] for v in np.linspace(0, 1, 6)], 0.006), 0xb0242a, 1, 0.1)
    m.mold([dome(spl2([(0.142, 0.228), (0.138, 0.29), (0.122, 0.335), (0.08, 0.358), (0.003, 0.362)], 3), 28, 1.05, 0.006)], 0x1c1c20, 330, 0.008, 1, relief=felt)
    n = 36; A = np.linspace(0, TAU, n + 1)[:-1]; tri = lambda a: abs(math.sin(1.5 * a)) ** 0.9      # 0 at the three corners
    def pt(a, v): t = tri(a); out = 0.150 + (0.118 - 0.062 * t) * v; up = 0.232 + (0.012 + 0.108 * t) * v ** 1.25; return on(out, out * 1.04, a, up, 0, 0.006)
    G = [[pt(a, v) for a in list(A) + [A[0]]] for v in (0, 0.35, 0.7, 1.0)]; g = sheet(G, 0.012); m.add(g, 0x222228, 1, 0.12, 40)
    E = [pt(a, 1.0) for a in list(A) + [A[0]]]; m.add(tube(E, 0.0088, 6, cap=False), 0xe0b040, 1.1, 0.05)
    p = pt(0, 0.62); q = pt(PI / 3, 0.6); m.add(ell(p[0], p[1] + 0.040, p[2] - 0.004, 0.024, 0.022, 0.012, sub=2), 0xf0ece2, 1.1, 0).add(ell(p[0], p[1] + 0.020, p[2] - 0.006, 0.014, 0.011, 0.010, sub=1), 0xf0ece2, 1.05, 0)
    for s in (1, -1): m.add(ell(p[0] + s * 0.0095, p[1] + 0.040, p[2] - 0.0145, 0.0062, 0.0068, 0.004, sub=1), 0x101012, 1, 0, wear=0).add(tube([(p[0] - s * 0.032, p[1] - 0.004, p[2] - 0.006), (p[0] + s * 0.032, p[1] + 0.018, p[2] - 0.004)], 0.005, 6), 0xf0ece2, 1.05, 0)
    m.add(ell(-0.0465, 0.1445, -0.1245, 0.030, 0.026, 0.011, 0, -0.3, 0, 2), 0x141416, 1.1, 0.1); m.add(tube([(x * math.cos(0.3) , 0.155 + x * 0.32, z) for x, z in ((-0.128, 0.03), (-0.118, -0.07), (-0.072, -0.118), (-0.0465, -0.130), (0.02, -0.136), (0.085, -0.104), (0.128, -0.03))], 0.0035, 5), 0x141416, 1.1, 0)
def hat_cin(m):   # a small gold crown over the knot, two silk ribbons
    m.add(dome([(0.050, 0.292), (0.056, 0.302), (0.054, 0.322), (0.060, 0.346)], 24, 1, 0.03, lambda A, y: 1 + 0.05 * np.cos(A * 6)), 0xd4a548, 1.08, 0.05)
    for k in range(6): a = k * TAU / 6; m.add(prism([(0, 0.030), (0.013, 0), (-0.013, 0)], 0.008, 0.002).rot(-0.12, 0, 0).at(0, 0.342, -0.058).rot(0, -a, 0).at(0, 0, 0.03), 0xd4a548, 1.15, 0)
    m.add(ell(0, 0.326, -0.030, 0.010, 0.013, 0.007, sub=2), 0x5aa87a, 1.3, 0)
    for s in (1, -1): m.add(sheet([[(s * (0.016 + 0.020 * v) + u * 0.0125, 0.296 - 0.30 * v, 0.085 + 0.095 * math.sin(min(1, v * 1.5) * 1.5) + 0.012 * math.sin(v * 8 + s)) for u in (-1, 1)] for v in np.linspace(0, 1, 10)], 0.005), 0xb0242a, 1.05, 0.1)
def hat_agojie(m):   # a twisted white band set with cowries, a red crest of cloth, a brass crescent
    m.mold([ring(0.212, 0.143, 0.151, 0.046, 0.027, 40, 0.004, 0.7, solid=True)], 0xece4d8, 400, 0.0055, 1, relief=lambda V, N, u: (0.004 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 16 + V[:, 1] * 120), 1 + 0.18 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 16 + V[:, 1] * 120)))
    for k in range(-3, 4): m.add(ell(*on(0.172, 0.180, k * 0.27, 0.212, 0, 0.004), 0.012, 0.017, 0.009, 0, -k * 0.27, 0, 2), 0xf6f0e2, 1.12, 0, wear=0)
    m.mold([musc([(0, 0.27, -0.09), (0, 0.33, -0.05), (0, 0.345, 0.03), (0, 0.30, 0.115), (0, 0.235, 0.15)], [0.012, 0.024, 0.028, 0.024, 0.010], 10, 1.5)], 0x8a2a22, 300, 0.006, 1, [st([(x, 0.33 + 0.02 * abs(k - 2) * -1, -0.06 + k * 0.045), (-x, 0.33 + 0.02 * abs(k - 2) * -1, -0.05 + k * 0.045)], 0.007, -0.006, -0.3) for k in range(5) for x in (0.03,)], felt)
    m.add(tube([on(0.038, 0.038, a, 0) for a in np.linspace(0.6, TAU - 0.6, 16)], [0.002, 0.007, 0.0085, 0.007, 0.002], 7).rot(PI / 2, 0, 0).at(0, 0.258, -0.146), 0xd4a548, 1.15, 0)
def hat_firavun(m):   # nemes: a stiff pleated cloth in gold and lapis, wings behind the ears, lappets on the chest, cobra and vulture
    GO, LA = 0xe0b040, 0x1e3a8a; stp = lambda V: [((np.floor((V[:, 1] + 0.18 * np.abs(V[:, 0]) + 0.05 * V[:, 2]) / 0.0125) % 2 == 0), LA)]
    n = 23; A = np.linspace(0.92, TAU - 0.92, n); P = []
    for v in np.linspace(0, 1, 20): y = 0.246 - 0.240 * v; w = 0.146 + 0.062 * math.sin(min(1, v * 1.15) * PI * 0.62) ** 1.6; P.append([on(w * (1 - 0.20 * max(0, -math.cos(a)) * v), 0.154 + 0.022 * v, a, y, 0, 0.010) for a in A])
    m.add(sheet(P, 0.010), GO, 1.02, 0.05, 30, 0.6, by=stp)
    m.add(dome(spl2([(0.147, 0.232), (0.147, 0.262), (0.128, 0.300), (0.085, 0.326), (0.03, 0.336), (0.003, 0.337)], 2), 28, 1.05, 0.008), GO, 1.02, 0.05, 30, 0.6, by=lambda V: [((np.floor((V[:, 1] - V[:, 2] * 0.55) / 0.0150) % 2 == 0), LA)])
    m.add(ring(0.226, 0.146, 0.153, 0.030, 0.010, 40, 0.006, fn=lambda a: 0.006 * math.cos(a)), GO, 1.12, 0.04)
    for s in (1, -1): m.add(sheet([[(s * (0.130 - 0.040 * v + u * 0.032), 0.060 - 0.235 * v, -0.050 - 0.085 * min(1, v * 2.2) + 0.004 * abs(u)) for u in np.linspace(-1, 1, 3)] for v in np.linspace(0, 1, 19)], 0.012), GO, 1.03, 0.05, 30, 0.6, by=lambda V: [((np.floor(V[:, 1] / 0.0125) % 2 == 0), LA)]).add(cube(0.068, 0.018, 0.016, 0.004, 1).at(s * 0.090, -0.180, -0.136), GO, 1.12, 0)
    m.mold([musc([(0, 0.12, 0.170), (0, 0.02, 0.176), (0, -0.09, 0.176)], [0.05, 0.030, 0.022], 12)], GO, 170, 0.007, 1, [st([(-0.05, y, 0.20), (0.05, y, 0.20)], 0.006, -0.004, -0.3) for y in (0.02, -0.01, -0.04, -0.07)])
    m.mold([musc([(0, 0.226, -0.158), (0, 0.262, -0.172), (0, 0.292, -0.166), (0, 0.318, -0.176), (0, 0.322, -0.198)], [0.010, 0.013, 0.012, 0.014, 0.007], 10), ell(0, 0.288, -0.168, 0.026, 0.030, 0.010)], GO, 260, 0.004, 1, b=1.15); m.add(ell(0, 0.288, -0.180, 0.009, 0.013, 0.005, sub=1), 0xc8242c, 1.2, 0, wear=0)
def hat_alman(m):   # a Bavarian felt hat: a creased crown, a rolled brim, a cord with tassels, a gamsbart brush
    m.mold([dome(spl2([(0.146, 0.228), (0.134, 0.275), (0.122, 0.320), (0.110, 0.352), (0.07, 0.366), (0.003, 0.360)], 3), 30, 1.09, 0.004)], 0x3a5a3a, 420, 0.007, 1, [st([(0, 0.372, -0.09), (0, 0.366, 0.0), (0, 0.372, 0.09)], 0.024, -0.026, -0.2)] + st2([(0.07, 0.355, -0.085), (0.08, 0.315, -0.10)], 0.018, -0.010, -0.15), felt)
    A = np.linspace(0, TAU, 33); up = lambda a: 0.010 + 0.030 * abs(math.sin(a)) ** 2; m.add(sheet([[on(0.142 + 0.070 * v, 0.150 + 0.078 * v, a, 0.234 - 0.010 * math.sin(v * PI) + up(a) * v * v - 0.012 * v * max(0, math.cos(a)), 0, 0.004) for a in A] for v in (0, 0.35, 0.7, 1.0)], 0.009), 0x335033, 1, 0.12)
    for k, y in enumerate((0.248, 0.262)): m.add(ring(y, 0.140 - k * 0.004, 0.152 - k * 0.004, 0.011, 0.009, 40, 0.004, 1), 0xc8242c if k else 0xe8dcc0, 1.1, 0.05)
    m.add(ell(0.142, 0.262, 0.030, 0.014, 0.020, 0.018, sub=2), 0xd8b050, 1.1, 0)
    q = rs(4)
    for k in range(7): a = (k - 3) * 0.10; L = 0.150 - abs(k - 3) * 0.010; m.add(lock([(0.146, 0.275, 0.030), (0.148 + a * 0.05, 0.275 + L * 0.5, 0.032 + a * 0.12), (0.150 + a * 0.12, 0.275 + L, 0.036 + a * 0.32)], 0.0165, 0.8, 0.5, 6, 3), 0x5a4a3a if k & 1 else 0x3e3228, 1.1, 0.2, by=lambda V, L=L: [(V[:, 1] > 0.275 + L * 0.84, 0xe8dcc0)])
def hat_mim(m):   # a soft beret pulled to one side
    g = ell(0.026, 0.268, 0.004, 0.166, 0.050, 0.166, 0, 0, -0.24); m.mold([g, ell(0.070, 0.252, 0.0, 0.110, 0.042, 0.130, 0, 0, -0.42)], 0x1c1c22, 420, 0.0075, 2, [st([(0.026 + math.cos(a) * 0.05, 0.312 - math.cos(a) * 0.012, math.sin(a) * 0.05), (0.026 + math.cos(a) * 0.145, 0.284 - math.cos(a) * 0.034, math.sin(a) * 0.145)], 0.013, -0.006, -0.2) for a in np.arange(7) * TAU / 7], felt); m.add(ring(0.222, 0.137, 0.145, 0.018, 0.010, 36, 0.004, 0.8), 0x141418, 1.1, 0.05).add(tube(spline([(0.030, 0.312, 0.004), (0.034, 0.330, 0.004), (0.042, 0.340, 0.008)], 3), [0.006, 0.005, 0.006], 7), 0x141418, 1.3, 0)
    for s in (1, -1):
        for y, h in ((0.190, 0.020), (0.106, 0.026)): m.add(prism([(0, h), (0.0062, 0), (0, -h), (-0.0062, 0)], 0.006, 0).rot(-0.12, -s * 0.26, 0).at(0.0465 * s, y, -0.1295 if y > 0.15 else -0.1235), 0x101014, 1, 0, wear=0)
def hat_can(m):   # the sealed one: indigo hood, a black mirror in a riveted brass frame, listeners over the ears, one antenna
    hoodie(m, 'P.ind', None, 850); fy = 0.135
    m.add(lathe([(0.004, -0.014), (0.088, -0.014), (0.103, -0.008), (0.107, 0.002), (0.101, 0.011), (0.090, 0.013), (0.086, 0.006), (0.004, 0.006)], 36).rot(-PI / 2, 0, 0).sc(1, 1.17, 1).at(0, fy, -0.132), 'P.brass', 1.05, 0.06, 40, 0.7)
    m.add(lathe([(0.004, 0.0), (0.087, 0.0), (0.087, 0.003), (0.004, 0.0065)], 30).rot(-PI / 2, 0, 0).sc(1, 1.17, 1).at(0, fy, -0.1375), 'P.glass', 1, 0, wear=0)
    for k in range(12): a = (k + 0.5) / 12 * TAU; m.add(ell(math.cos(a) * 0.098, fy + math.sin(a) * 0.1147, -0.1455, 0.0068, 0.0068, 0.0052, sub=1), 'P.brassL', 1.1, 0, wear=0)
    m.add(prism([(-0.022, 0), (0.022, 0), (0.012, 0.030), (0, 0.042), (-0.012, 0.030)], 0.016, 0.004).at(0, fy + 0.116, -0.138), 'P.brass', 1.1, 0).add(ell(0, fy + 0.133, -0.148, 0.0085, 0.0095, 0.005, sub=1), 'P.amb', 1.3, 0, wear=0)
    for s in (1, -1): m.add(lathe([(0.004, 0), (0.046, 0), (0.052, 0.008), (0.048, 0.022), (0.036, 0.026), (0.030, 0.020), (0.012, 0.022), (0.008, 0.034), (0.003, 0.036)], 24).rot(0, 0, -s * PI / 2).at(s * 0.150, 0.152, 0.016), 'P.brass', 1.05, 0.05, 40, 0.8).add(tube(spline([(s * 0.100, fy + 0.02, -0.128), (s * 0.140, fy + 0.03, -0.09), (s * 0.158, 0.155, -0.022)], 4), 0.0068, 7), 'P.brassD', 1.1, 0)
    m.add(tube(spline([(0.172, 0.190, 0.028), (0.180, 0.250, 0.052), (0.182, 0.318, 0.092)], 4), [0.0062, 0.0048, 0.0040], 7), 'P.brassD', 1.1, 0)
def hat_boru(m):   # the wolf: its scalp and upper jaw worn as a cowl, ears up, fangs over the brow, fur down the neck
    P = [ell(0, 0.262, 0.028, 0.150, 0.092, 0.156), ell(0, 0.292, -0.085, 0.078, 0.046, 0.090, 0.16), ell(0, 0.272, -0.165, 0.048, 0.030, 0.060, 0.12), ell(0, 0.14, 0.092, 0.138, 0.15, 0.076), ell(0, -0.01, 0.092, 0.158, 0.07, 0.074)] + pair(lambda s: ell(s * 0.132, 0.16, 0.03, 0.028, 0.115, 0.062)) + pair(lambda s: ell(s * 0.056, 0.318, -0.075, 0.026, 0.020, 0.034))
    for k in range(9): a = PI + (k - 4) * 0.42; P.append(lock([on(0.140, 0.135, a, 0.06, 0, 0.03), on(0.172, 0.166, a, -0.03, 0, 0.03), on(0.184, 0.178, a, -0.115 - 0.03 * (k & 1), 0, 0.03)], 0.044, 0.6, 0.15))
    for s in (1, -1):
        for k in range(4): P.append(lock([(s * 0.128, 0.21 - k * 0.05, -0.02 + 0.01 * k), (s * 0.150, 0.165 - k * 0.05, -0.05 + 0.01 * k), (s * 0.146, 0.115 - k * 0.05, -0.078 + 0.01 * k)], 0.024, 0.7, 0.12))
    m.mold(P, 0x8a8070, 1150, 0.0062, 2, st2([(0.052, 0.302, -0.122)], 0.017, -0.011, -0.6) + [st([(0, 0.335, 0.05), (0, 0.325, -0.06), (0, 0.300, -0.16)], 0.016, 0.004, -0.2)], lambda V, N, u: tuple(a if i else a * 1.5 for i, a in enumerate(fur(V, N, u, 44))), by=lambda V: [((V[:, 1] > 0.315) & (np.abs(V[:, 0]) < 0.035) & (V[:, 2] > -0.12), 0x5a5448), ((V[:, 1] < -0.06), 0x5a5448), (V[:, 2] < -0.205, 0x2a2622)])
    for s in (1, -1): m.mold([tube([(s * 0.082, 0.318, 0.018), (s * 0.104, 0.385, 0.020), (s * 0.116, 0.452, 0.006)], [0.044, 0.031, 0.004], 12, flat=0.62)], 0x7a7062, 120, 0.0042, 1, [st([(s * 0.098, 0.350, -0.006), (s * 0.110, 0.410, -0.008)], 0.014, -0.013, -0.55)], lambda V, N, u: fur(V, N, u, 60))
    for s in (1, -1):
        m.add(ell(s * 0.056, 0.306, -0.136, 0.0135, 0.0095, 0.009, 0, -s * 0.5, s * 0.3, sub=1), 0xe8b040, 1.4, 0, wear=0)
        for x, z, h in ((0.036, -0.190, 0.040), (0.047, -0.150, 0.026), (0.058, -0.115, 0.022)): m.add(tube([(s * x, 0.258, z), (s * x * 1.02, 0.258 - h * 0.6, z - 0.004), (s * x, 0.258 - h, z + 0.004)], [0.0085, 0.0058, 0.001], 7), 0xf2ead8, 1.15, 0, wear=0)
def hat_umay(m):   # Umay: a gold circlet with rays and swan feathers, long temple pendants
    m.add(ring(0.214, 0.143, 0.151, 0.024, 0.011, 40, 0.004), 0xd8b04a, 1.1, 0.05).add(ring(0.232, 0.145, 0.153, 0.006, 0.010, 40, 0.004), 0xf0d890, 1.1, 0)
    for k in range(-3, 4): h = 0.115 - abs(k) * 0.017; a = k * 0.36; m.add(prism([(0, h), (0.014, 0.012), (0, -0.004), (-0.014, 0.012)], 0.010, 0.0025).rot(0.10, 0, 0).rot(0, -a, 0).at(*on(0.153, 0.161, a, 0.226, 0, 0.004)), 0xd8b04a, 1.15, 0)
    for k in range(9):
        a = PI + (k - 4) * 0.30; h = 0.245 - abs(k - 4) * 0.020; m.add(feather(h, 0.027).rot(0.34, -a + PI, 0).at(*on(0.140, 0.148, a, 0.220, 0, 0.004)), 0xf6f0e4, 1.08, 0.08, by=lambda V, h=h: [(V[:, 1] > 0.22 + h * 0.70, 0x3a2418)])
    m.add(ell(0, 0.222, -0.164, 0.014, 0.017, 0.008, sub=2), 0x3aa8a0, 1.3, 0)
    for s in (1, -1):
        for k in range(5): m.add(ell(s * (0.150 + 0.001 * k), 0.180 - k * 0.030, -0.048 + 0.004 * k, 0.0085, 0.0125, 0.0085, sub=1), 0xd8b04a if k % 2 == 0 else 0x3aa8a0, 1.15, 0, wear=0)
        m.add(prism([(0, 0.016), (0.015, -0.020), (0, -0.032), (-0.015, -0.020)], 0.008, 0.002).rot(0, s * 0.9, 0).at(s * 0.155, 0.018, -0.032), 0xd8b04a, 1.15, 0)
# the helmets anybody can wear, by rarity
def helm0(m):   # a felt börk with a leather brim
    m.mold([dome(spl2([(0.146, 0.196), (0.148, 0.245), (0.128, 0.315), (0.090, 0.380), (0.046, 0.432), (0.012, 0.458), (0.003, 0.462)], 3), 30, 1.05, 0.004)], 'st', 460, 0.008, 1, [st([on(0.150, 0.157, k * TAU / 4 + 0.4, 0.25), on(0.096, 0.10, k * TAU / 4 + 0.4, 0.38), on(0.01, 0.01, k * TAU / 4, 0.46)], 0.007, -0.005, -0.35) for k in range(4)], felt); m.mold([ring(0.214, 0.140, 0.148, 0.050, 0.020, 36, 0.004, 0.9, solid=True)], 'sd', 420, 0.006, 1, relief=fur); m.add(ell(0, 0.468, 0.004, 0.018, 0.018, 0.018, sub=2), 'tr', 1.1, 0)
def helm1(m): helm(m, 'st', 'sd', 'tr'); m.add(prism([(-0.009, 0.065), (0.009, 0.065), (0.013, -0.030), (0, -0.044), (-0.013, -0.030)], 0.010, 0.003).rot(-0.12, 0, 0).at(0, 0.150, -0.160), 'sd', 1.15, 0.05); aventail(m, 'sd', 'sd', 0.190, 0.04, 0.147, 0.170, 1.35, 8)
def plume(m, c, n=9):   # a horsehair crest from the brow to the nape
    P = []
    for k in range(n): t = k / (n - 1); a = -0.9 + t * 2.5; b = (0.0, 0.225 + 0.165 * math.cos(a * 0.92), 0.02 + 0.155 * math.sin(a)); d = np.array([0, math.cos(a), math.sin(a) + 0.42]); d /= np.linalg.norm(d); L = 0.10 + 0.05 * math.sin(t * PI); P.append(lock([b, tuple(np.array(b) + d * L * 0.6), tuple(np.array(b) + d * L + [0, -0.012, 0.022])], 0.024, 0.6, 0.3, 7, 3))
    m.mold(P, c, 520, 0.0065, 1, relief=lambda V, N, u: (0.0026 * np.sin(np.arctan2(V[:, 1] - 0.2, V[:, 2]) * 40), 1 + 0.34 * np.sin(np.arctan2(V[:, 1] - 0.2, V[:, 2]) * 40)))
def cheek(m, c, tr):
    for s in (1, -1): P = [[on(0.147 + 0.004 * v, 0.155 + 0.002 * v, s * (0.86 + 0.30 * v * (1 - u) + 0.52 * u), 0.196 - (0.165 - 0.05 * abs(u - 0.4)) * v, 0, 0.004) for u in np.linspace(0, 1, 6)] for v in np.linspace(0, 1, 6)]; g = sheet(P, 0.008); m.add(g, c, 1.02, 0.08).add(ell(*on(0.158, 0.166, s * 1.18, 0.135, 0, 0.004), 0.013, 0.013, 0.009, sub=2), tr, 1.15, 0)
def helm2(m):   # the eagle: a visor drawn to a beak, winged cheeks, a red crest
    helm(m, 'st', 'sd', 'tr', h=0.40); cheek(m, 'st', 'tr'); plume(m, 'tr'); m.mold([musc([(0, 0.246, -0.150), (0, 0.224, -0.186), (0, 0.186, -0.200), (0, 0.160, -0.186)], [0.022, 0.021, 0.013, 0.003], 10)] + pair(lambda s: musc([(s * 0.008, 0.222, -0.166), (s * 0.060, 0.226, -0.150), (s * 0.116, 0.246, -0.094)], [0.010, 0.013, 0.004], 9)), 'sd', 380, 0.005, 1, b=1.1)
    for s in (1, -1): m.add(ell(s * 0.022, 0.216, -0.182, 0.007, 0.006, 0.006, sub=1), 'tr', 1.5, 0, wear=0)
def helm3(m):   # Tengri's: gold, a sun disc at the brow, a pair of white wings, a white crest
    helm(m, 'st', 'sd', 'tr', h=0.41); cheek(m, 'st', 'tr'); plume(m, 0xf6f0e2)
    m.add(lathe([(0.004, -0.006), (0.030, -0.006), (0.036, 0), (0.030, 0.007), (0.018, 0.009), (0.012, 0.014), (0.003, 0.016)], 20).rot(-PI / 2, 0, 0).at(0, 0.236, -0.166), 'tr', 1.1, 0)
    for k in range(8): a = k * TAU / 8; m.add(prism([(0, 0.060), (0.008, 0.034), (-0.008, 0.034)], 0.007, 0).rot(0, 0, a).at(0, 0.236, -0.166), 'st', 1.2, 0, wear=0)
    for s in (1, -1):
        for k in range(5): g = feather(0.200 - k * 0.026, 0.024, 0.0).rot(0, PI / 2, 0).rot(-0.95 + k * 0.30 - 0.1, 0, 0).rot(0, 0, -s * 0.30); m.add(g.at(s * (0.160 + 0.004 * k), 0.215 - k * 0.012, 0.012 + 0.016 * k), 0xfff6dc, 1.1, 0.08)


# ---------- the body: armour, collars, capes ----------
def rad(off): return lambda y: (float(TX(y)) + off, float(TZ(y)) + off)
def tor_lam(m):   # a lamellar cuirass: six rows of laced plates widening to the chest, leather edges, a gorget
    for r in range(6): y = 0.375 - r * 0.062; n = 20; o = (r & 1) * 0.5 / n * TAU; g = lames(o, o + TAU, n, y, 0.078, rad(0.004 + 0.0012 * r), 0.0085, tilt=0.008); m.add(g, 'H.steel', 1.0 + 0.03 * (r & 1), 0.10, 20, 0.7, by=lambda V, n=n, o=o: [((np.floor((np.arctan2(V[:, 0], -V[:, 2]) - o) / TAU * n) % 3 == 0), 'H.steel2')])
    m.add(wrap([(1, 0.40), (1, 0.19), (1, -0.02)], 0, TAU, 21, 0.004, fn=None, back=False).fn(lambda V: np.stack([V[:, 0] * TX(V[:, 1]) , V[:, 1], V[:, 2] * TZ(V[:, 1])], 1)), 'H.lace', 0.7, 0.1)
    for y, h in ((0.386, 0.022), (-0.006, 0.026)): m.add(ring(y, float(TX(y)) + 0.004, float(TZ(y)) + 0.004, h, 0.014, 40, 0, 0.8), 'H.belt', 1.1, 0.15)
    for k in range(12): a = (k + 0.5) / 12 * TAU; m.add(ell(*bod(a, 0.386, 0.020), 0.0072, 0.0072, 0.0072, sub=1), 'H.trim', 1.15, 0, wear=0)
    for s in (1, -1): m.add(strap([(s * 0.62, 0.36), (s * 0.80, 0.42), (s * 1.57, 0.445), (PI - (0.80 if s > 0 else -0.80) if s > 0 else -(PI - 0.80), 0.42), ((PI - 0.62) * s, 0.36)], 0.045, 0.010, 0.012, 4), 'H.belt', 1.15, 0.15).add(ell(*bod(s * 0.66, 0.374, 0.030), 0.015, 0.015, 0.010, sub=2), 'H.trim', 1.15, 0)
    m.mold([torus(0.098, 0.027, 32, 12, 1.0, 1.10).rot(PI / 2, 0, 0).at(0, 0.425, 0.004)], 'H.mail', 420, 0.006, 1, relief=lambda V, N, u: (0.002 * np.sin(V[:, 1] * 380) * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 42), 1 + 0.45 * np.sin(V[:, 1] * 380) * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 42)))
def tor_kuzgu(m):   # the polished mirror plates on chest and back, held by crossed straps
    for z in (1, -1):
        g = lathe([(0.004, 0), (0.062, 0), (0.076, 0.004), (0.080, 0.012), (0.072, 0.018), (0.060, 0.015), (0.050, 0.013), (0.030, 0.019), (0.014, 0.022), (0.010, 0.032), (0.003, 0.034)], 32).rot(-PI / 2, 0, 0); g = g.at(0, 0.245, -0.128); g = g if z > 0 else g.rot(0, PI, 0)
        m.add(g, 'H.steelL', 1.05, 0.05, 30, 0.7, by=lambda V: [(((V[:, 0] ** 2 + (V[:, 1] - 0.245) ** 2) > 0.0040), 'H.trim'), (((V[:, 0] ** 2 + (V[:, 1] - 0.245) ** 2) < 0.00026), 'H.trim')])
        for k in range(8): a = k * TAU / 8; m.add(prism([(0, 0.046), (0.008, 0.030), (0, 0.020), (-0.008, 0.030)], 0.006, 0).rot(0, 0, a).at(0, 0.245, -0.150).rot(0, 0 if z > 0 else PI, 0), 'H.trim', 1.1, 0, wear=0)
def shoulder(m, c, c2, tr, lace, boss=True, big=1.0):
    """a pauldron: a domed cap with a gilded rim and boss over three flaring courses of plates on the outside"""
    P = []
    for v in np.linspace(0, 1, 5): th = v * 1.35; P.append([(0.020 + math.cos(a) * math.sin(th + 0.05) * 0.082 * big, 0.034 + 0.046 * math.cos(th) - 0.014 * v, math.sin(a) * math.sin(th + 0.05) * 0.086 * big) for a in np.linspace(-2.05, 2.05, 13)])
    m.add(sheet(P, 0.007), c, 1.04, 0.07, 30, 0.6); E = [(p[0] * 1.02, p[1], p[2] * 1.02) for p in P[-1]]; m.add(tube(E, 0.0062, 7), tr, 1.12, 0.03)
    if boss: m.add(lathe([(0.004, 0), (0.020, 0), (0.023, 0.005), (0.016, 0.011), (0.006, 0.018), (0.002, 0.020)], 16).rot(0, 0, -0.9).at(0.068 * big, 0.066, 0), tr, 1.15, 0)
    for r in range(3):
        y = 0.018 - r * 0.036; n = 6; R = (0.078 + 0.0085 * r) * big; g = lames(PI / 2 - 1.32, PI / 2 + 1.32, n, y, 0.052, lambda yy, R=R: (R, R * 1.03), 0.0072, tilt=0.013, x0=0.016); m.add(g, c if r % 2 == 0 else c2, 1.0, 0.1, 25, 0.7)
        m.add(tube([on(R + 0.013, (R + 0.013) * 1.03, a, y - 0.012, 0.016) for a in np.linspace(PI / 2 - 1.3, PI / 2 + 1.3, 9)], 0.0034, 4), lace, 1.1, 0, wear=0)
def sho_lam(m): shoulder(m, 'H.steel', 'H.steel2', 'H.trim', 'H.scarf')
def bracer(m, c, tr, c2, h=0.125, y=-0.092):
    """a splinted forearm guard with flared, gilded rims"""
    pr = [(0.0545, y + h / 2), (0.050, y + h / 2 - 0.014), (0.0465, y), (0.0445, y - h / 2 + 0.014), (0.0490, y - h / 2)]; m.add(wrap(pr, 0, TAU, 17, 0.006, fn=lambda a, yy: 1 + 0.05 * abs(math.cos(a * 4)) ** 6, back=False), c, 1.02, 0.08, 40, 0.8)
    for yy, r in ((y + h / 2 - 0.002, 0.0545), (y - h / 2 + 0.002, 0.0490)): m.add(ring(yy, r - 0.003, r - 0.003, 0.013, 0.009, 22, 0, 0.9), tr, 1.12, 0.03)
    m.add(prism([(0, 0.046), (0.014, 0.012), (0.010, -0.040), (0, -0.052), (-0.010, -0.040), (-0.014, 0.012)], 0.010, 0.003).at(0, y, -0.052), c2, 1.12, 0.05)
def bra_lam(m): bracer(m, 'H.steel', 'H.trim', 'H.steelL')
def knee(m, c, tr, c2):   # a fluted cop with side wings on a strap
    P = [[(math.sin(a) * (0.060 + 0.010 * math.cos(t)) * 1.0, 0.018 + 0.066 * math.sin(t), -0.020 - math.cos(a) * 0.050 * (0.62 + 0.38 * math.cos(t)) - 0.006 * math.exp(-(a / 0.16) ** 2)) for a in np.linspace(-1.25, 1.25, 11)] for t in np.linspace(1.25, -1.2, 8)]; m.add(sheet(P, 0.007), c, 1.04, 0.07, 30, 0.7); m.add(tube(P[0], 0.0055, 6), tr, 1.1, 0).add(tube(P[-1], 0.0055, 6), tr, 1.1, 0)
    m.add(lathe([(0.004, 0), (0.017, 0), (0.019, 0.004), (0.010, 0.010), (0.002, 0.013)], 14).rot(-PI / 2, 0, 0).at(0, 0.024, -0.078), tr, 1.15, 0).add(ring(0.012, 0.058, 0.058, 0.016, 0.005, 22, 0.004), 'H.belt', 1.1, 0.1)
    m.add(wrap([(0.060, -0.045), (0.058, -0.072), (0.056, -0.100)], -0.9, 0.9, 9, 0.006), c2, 1.0, 0.08)
def knee_lam(m): knee(m, 'H.steel', 'H.trim', 'H.steel2')
def belt(m, c, buckle, plaq=None, under=None, n=12, h=0.052, y=0.075, tip=True):
    """a wide belt with a cast buckle, plaques and a hanging tongue"""
    if under: m.add(wrap([(0.158, y + 0.028), (0.160, 0.05), (0.158, 0.0), (0.156, -0.045)], 0, TAU, 25, 0.008, 0.80, fn=lambda a, yy: 1 + 0.012 * math.sin(a * 11), back=False), under, 0.95, 0.12)
    m.add(ring(y, 0.166, 0.132, h, 0.012, 40, 0, 0.5), c, 1.05, 0.16, 50); m.add(ring(y + h * 0.42, 0.170, 0.136, 0.007, 0.011, 40, 0, 1), c, 1.35, 0.1).add(ring(y - h * 0.42, 0.170, 0.136, 0.007, 0.011, 40, 0, 1), c, 1.35, 0.1)
    if plaq:
        for k in range(n):
            a = (k + 0.5) / n * TAU
            if min(a, TAU - a) < 0.30: continue
            m.add(prism([(0, 0.020), (0.016, 0.010), (0.016, -0.010), (0, -0.020), (-0.016, -0.010), (-0.016, 0.010)], 0.012, 0.004).rot(0, -a, 0).at(*on(0.182, 0.148, a, y)), plaq, 1.1, 0.05)
    g = lathe([(0.004, -0.004), (0.036, -0.004), (0.041, 0.004), (0.034, 0.013), (0.026, 0.010), (0.018, 0.016), (0.003, 0.021)], 22).rot(-PI / 2, 0, 0).at(0, y, -0.147); m.add(g, buckle, 1.12, 0.05, 30, 0.8)
    if tip: m.add(sheet([[(0.052 + u * 0.015 + 0.012 * v, y - 0.010 - 0.150 * v, -0.150 - 0.012 * math.sin(v * PI) - 0.010 * v) for u in (-1, 0, 1)] for v in np.linspace(0, 1, 6)], 0.007), c, 1.15, 0.12).add(prism([(-0.017, 0.014), (0.017, 0.014), (0.017, -0.014), (0, -0.030), (-0.017, -0.014)], 0.012, 0.003).at(0.064, y - 0.165, -0.160), buckle, 1.12, 0)
def sabre(m, S=(-0.196, 0.050, -0.055), E=(-0.275, -0.380, 0.255), c='H.belt', tr='H.trim', gr='H.glove'):
    """a sheathed sabre at the left hip"""
    S, E = np.array(S), np.array(E); P = [S + (E - S) * t + np.array([0, -0.022, 0.032]) * 4 * t * (1 - t) for t in np.linspace(0, 1, 11)]; m.add(tube(P, [0.019, 0.018, 0.016, 0.013], 10, flat=1.5), c, 1.1, 0.15, 50)
    for a, b in ((0, 1), (3, 4), (9, 10)): m.add(tube([P[a], P[b]], [0.0225 if a < 5 else 0.0175] * 2, 10, flat=1.4), tr, 1.12, 0.03)
    d = (S - P[1]) / np.linalg.norm(S - P[1]); f = np.array([0, 0.42, -0.90]); G = [S + d * 0.01, S + d * 0.05 + f * 0.012, S + d * 0.10 + f * 0.034, S + d * 0.128 + f * 0.062]; m.add(tube(G, [0.0125, 0.0135, 0.0125, 0.0135], 9), gr, 1.1, 0.2, 90).add(ell(*G[-1], 0.017, 0.016, 0.017, sub=2), tr, 1.12, 0)
    u = np.cross(d, [1, 0, 0]); u /= np.linalg.norm(u); m.add(tube([S - u * 0.060, S - u * 0.03, S, S + u * 0.03, S + u * 0.060], [0.0105, 0.0065, 0.0085, 0.0065, 0.0105], 8), tr, 1.12, 0)
def belt_lam(m): belt(m, 'H.belt', 'H.trim', 'H.metal', 'H.cloak'); sabre(m); m.mold([cube(0.078, 0.082, 0.042, 0.014, 2).at(-0.115, 0.018, 0.142), cube(0.084, 0.040, 0.050, 0.014, 2).at(-0.115, 0.046, 0.143)], 'H.belt', 150, 0.007, 1, b=1.2, relief=lambda V, N, u: (0 * V[:, 0], 1 + 0.2 * (fbm(V, 40, 3) - 0.5))); m.add(ell(-0.115, 0.034, 0.170, 0.0095, 0.0095, 0.006, sub=1), 'H.trim', 1.2, 0, wear=0)
def quiver(m):
    pr = [(0.050, -0.395), (0.056, -0.380), (0.054, -0.30), (0.052, -0.15), (0.060, -0.045), (0.063, -0.040)]; m.add(lathe(pr, 18, cap=False), 'H.lace', 1.1, 0.16, 50); m.add(lathe([(0.004, -0.40), (0.050, -0.397), (0.050, -0.39)], 18, cap=False), 'H.belt', 1, 0.1); m.add(lathe([(0.003, -0.07), (0.058, -0.066)], 16, cap=False).flip(), 'H.belt', 0.4, 0, wear=0)
    for y, r in ((-0.052, 0.058), (-0.20, 0.0525), (-0.345, 0.0545)): m.add(ring(y, r - 0.003, r - 0.003, 0.022, 0.009, 20, 0, 0.7), 'H.trim', 1.1, 0.05)
    m.add(prism([(0, 0.055), (0.018, 0.02), (0.018, -0.03), (0, -0.055), (-0.018, -0.03), (-0.018, 0.02)], 0.010, 0.003).at(0, -0.125, -0.060), 'H.trim', 1.12, 0); m.add(strapz(), 'H.belt', 1.1, 0.1)
    q = rs(2)
    for k in range(6):
        a = k * TAU / 6 + 0.3; x, z = math.cos(a) * 0.030, math.sin(a) * 0.030; t = q.uniform(-0.02, 0.02); m.add(tube([(x, -0.08, z), (x * 1.25, 0.11 + t, z * 1.25)], 0.0042, 5), 'H.shaft', 1.1, 0, wear=0)
        for j in range(3): b = j * TAU / 3 + a; dx, dz = math.cos(b), math.sin(b); g = sheet([[(x * 1.22 + dx * r * w, y + t, z * 1.22 + dz * r * w) for r in (0.0, 1.0)] for y, w in ((0.018, 0.004), (0.034, 0.017), (0.082, 0.015), (0.096, 0.004))], 0.0024); m.add(g, 'H.feather' if k % 2 else 'H.felt', 1.12, 0.1, wear=0)
def strapz(): return sheet([[(u * 0.012, 0.02 - 0.085 * v, -0.004 + 0.05 * v) for u in (-1, 1)] for v in (0, 0.5, 1)], 0.006)
def bow(m):   # a composite recurve: horn belly, bone ears, a bound grip
    LU, LD = 0.60, 0.50
    def pt(u): a = abs(u); L = LU if u > 0 else LD; v = -0.17 * a ** 1.6; v += 2.1 * max(0, a - 0.80) ** 2 * 1.4; return np.array([u * L, v + 0.06, 0])
    U = np.linspace(-1, 1, 33); m.add(tube([pt(u) for u in U], [0.008, 0.013, 0.0175, 0.0165, 0.0125, 0.019, 0.0125, 0.0165, 0.0175, 0.013, 0.008], 9, flat=0.75), 'H.bow', 1.08, 0.2, 50, by=lambda V: [(np.abs(V[:, 0]) > 0.49, 'H.bowB'), (np.abs(V[:, 0]) < 0.065, 'H.belt')])
    for u in (-0.16, 0.16, -0.62, 0.62): p, q = pt(u - 0.02), pt(u + 0.02); m.add(tube([p, q], 0.0195 if abs(u) < 0.3 else 0.0185, 9), 'H.trim', 1.1, 0.03)
    a, b = pt(-0.985), pt(0.985); m.add(tube([a, (a + b) / 2 + [0, 0.004, 0], b], 0.0036, 5), 'H.string', 1.1, 0, wear=0)


# ---- the clothed ----
def collar(m, c, y=0.405, r=0.106, t=0.026, tris=300, rel=felt, tilt=0.0, rz=1.08): m.mold([torus(r, t, 30, 12, 1.0, rz).rot(PI / 2 + tilt, 0, 0).at(0, y, 0.004)], c, tris, 0.0065, 1, relief=rel)
def lapel(m, c, edge, side=1, a0=0.62, y0=0.415, a1=-0.52, y1=0.075, w=0.052, off=0.006):
    P = [(side * a0, y0), (side * (a0 * 0.52 + a1 * 0.06), 0.33), (side * (a0 * 0.05 + a1 * 0.45), 0.21), (side * a1, y1)]; m.add(strap(P, w, 0.012, off, 5), c, 1.05, 0.1)
    if edge is not None: m.add(strap([(a + side * 0.155 * (w / 0.052), y + 0.012) for a, y in P], 0.013, 0.012, off + 0.004, 5), edge, 1.15, 0.05)
def tor_kaan(m):
    lapel(m, 0xd8a83a, 0x2a4a7a, 1); collar(m, 0x3a2a20, 0.410, 0.110, 0.036, 460, fur)
    for a, y in ((-0.40, 0.17), (-0.18, 0.235), (0.02, 0.30)): m.add(knob(a - 0.24, y, 0.014, 0.018), 0xd8a83a, 1.15, 0)
    P = []
    for v in np.linspace(0, 1, 6): P.append([bod(a, 0.405 - 0.115 * v - 0.016 * math.cos(a * 4) * v, 0.012 + 0.026 * v ** 0.6) for a in np.linspace(0.55, TAU - 0.55, 30)])
    m.add(sheet(P, 0.009), 'H.cloak', 0.94, 0.10, 30, 0.7, by=lambda V: [((np.abs(np.arctan2(V[:, 0], -V[:, 2])) < 0.62) & (V[:, 1] < 0.37), 0xd8a83a)]); m.add(tube([(p[0] * 1.01, p[1], p[2] * 1.01) for p in P[-1]], 0.0072, 7), 0xd8a83a, 1.12, 0.04)
def tor_bedevi(m):   # an open bisht over the shoulders, gold-edged; a leather baldric
    n = 27; A = np.linspace(0.50, TAU - 0.50, n); P = []
    for v in np.linspace(0, 1, 7): y = 0.425 - 0.46 * v; P.append([(math.sin(a) * (float(TX(max(0.0, y))) + 0.020 + 0.030 * v + 0.026 * math.exp(-((y - 0.33) / 0.09) ** 2)), y, -math.cos(a) * (float(TZ(max(0.0, y))) + 0.018 + 0.030 * v) + 0.008 * v * math.sin(a * 9)) for a in A])
    m.add(sheet(P, 0.010), 'bi', 1, 0.14, 30, 0.7); [m.add(tube([(p[i][0], p[i][1], p[i][2] - 0.002) for p in P], 0.0095, 7), 0xd4a548, 1.12, 0.05) for i in (0, -1)]; m.add(tube(P[0], 0.0085, 7), 0xd4a548, 1.1, 0.05)
    for k in range(4): m.add(knob(0, 0.37 - k * 0.045, 0.009, 0.006), 0xd4a548, 1.15, 0)
def slv_bedevi(m):   # the bisht's short bell sleeve
    P = [[(0.012 + math.sin(a) * r, y, -math.cos(a) * r * 1.05) for a in np.linspace(0, TAU, 19)] for r, y in ((0.030, 0.082), (0.066, 0.062), (0.078, 0.010), (0.080, -0.06), (0.090, -0.135), (0.096, -0.165))]; m.add(sheet(P, 0.008), 'bi', 1.0, 0.14, 30, 0.7).add(tube(P[-1], 0.0068, 6, cap=False), 0xd4a548, 1.12, 0.05)
def tor_stripe(m):   # a knitted striped shirt: clean bands round the chest
    ys = np.linspace(-0.045, 0.375, 14)
    for k in range(13): m.add(sheet([[bod(a, y, 0.0045) for a in np.linspace(0, TAU, 29)] for y in (ys[k + 1] + 0.0005, ys[k])], 0.002, False), 'w' if k % 2 else 'c', 1.0, 0.1, 30, 0)
def surcoat(m, c, cross):   # a sleeveless surcoat over mail
    P = [];
    for v in np.linspace(0, 1, 13): y = 0.41 - 0.44 * v; P.append([bod(a, y, 0.016 + 0.012 * v + 0.004 * math.sin(a * 8) * v) for a in np.linspace(0, TAU, 49)])
    g = sheet(P, 0.008, False)
    def by(V): a = np.abs(np.arctan2(V[:, 0], -V[:, 2])); a = np.minimum(a, PI - a); return [((a * 0.15 < 0.030) | ((np.abs(V[:, 1] - 0.235) < 0.030) & (a * 0.15 < 0.135)), cross)]
    m.add(g, c, 1.02, 0.08, 30, 0.7, crisp=by)
def tor_ingiliz(m): surcoat(m, 0xeeeae0, 0xc8242c); m.add(ring(0.405, 0.128, 0.092, 0.016, 0.012, 34, 0, 1), 0xd4a548, 1.1, 0.04)
def tor_viking(m):   # a wolfskin over the shoulders pinned with a round brooch
    P = [torus(0.128, 0.050, 32, 12, 1.12, 0.92).rot(PI / 2 + 0.06, 0, 0).at(0, 0.392, 0.008), ell(0, 0.30, 0.116, 0.150, 0.12, 0.038), ell(0, 0.17, 0.134, 0.128, 0.14, 0.032), ell(0, 0.05, 0.146, 0.092, 0.10, 0.026)] + pair(lambda s: ell(s * 0.176, 0.355, 0.010, 0.050, 0.048, 0.070)); m.mold(P, 0x6a5240, 1050, 0.008, 1, relief=lambda V, N, u: tuple(a if i else a * 1.7 for i, a in enumerate(fur(V, N, u, 48))), by=lambda V: [((np.sin(V[:, 1] * 60 + V[:, 0] * 30) > 0.55) & (V[:, 2] > 0.05), 0x8a6e56)])
    m.add(lathe([(0.004, 0), (0.030, 0), (0.035, 0.005), (0.028, 0.012), (0.016, 0.009), (0.008, 0.016), (0.002, 0.018)], 20).rot(-PI / 2, 0, 0).at(0.085, 0.352, -0.150), 0xb8924a, 1.15, 0.05).add(ell(0.085, 0.352, -0.168, 0.010, 0.010, 0.006, sub=1), 0xc8242c, 1.25, 0, wear=0)
    m.add(ring(0.045, 0.150, 0.112, 0.022, 0.010, 36, 0, 0.5), 0xb8924a, 1.08, 0.08)
def tor_hashashi(m):   # crossed wraps, a leather strap of throwing knives, a mantle under the hood
    lapel(m, 0xd8d1c2, 0x3a3430, 1, w=0.060); lapel(m, 0xe6e0d2, 0x3a3430, -1, w=0.060, off=0.014); m.add(strap([(-0.80, 0.41), (-0.30, 0.29), (0.25, 0.16), (0.90, 0.03)], 0.042, 0.010, 0.026, 5), 0x5a3a22, 1.1, 0.14)
    for k in range(4): t = 0.16 + k * 0.22; a = -0.80 + 1.6 * t; y = 0.41 - 0.37 * t; p = bod(a, y, 0.044); m.add(prism([(0, 0.040), (0.0085, 0.012), (0.006, -0.012), (-0.006, -0.012), (-0.0085, 0.012)], 0.007, 0.0015).rot(0, 0, -0.5).rot(0, -a, 0).at(*p), 0xc8d0d8, 1.12, 0, wear=0).add(tube([np.array(p) + [-0.006, -0.012, 0], np.array(p) + [-0.018, -0.036, 0]], 0.0058, 6), 0x2a1a12, 1.2, 0)
def tor_korsan(m):   # a captain's coat: wide lapels, two rows of buttons, a ruffled jabot, epaulettes, a baldric
    for s in (1, -1):
        m.add(patch(s * 0.18, s * 0.86, 0.02, 0.41, 5, 9, 0.011, 0.010, lambda u, v, s=s: (s * 0.10 * (1 - v) * u, 0, 0.010 * math.sin(u * PI))) if s > 0 else outward(patch(-0.86, -0.18, 0.02, 0.41, 5, 9, 0.011, 0.010, lambda u, v: (-0.10 * (1 - v) * (1 - u), 0, 0.010 * math.sin(u * PI)))), 0x921e24, 1.05, 0.1)
        m.add(tube([bod(s * (0.18 + 0.02 * math.sin(v * 3)), 0.02 + 0.39 * v, 0.022) for v in np.linspace(0, 1, 9)], 0.0068, 6), 0xe0b040, 1.12, 0.04)
        for k in range(5): m.add(knob(s * 0.44, 0.33 - k * 0.062, 0.012, 0.026), 0xe0b040, 1.15, 0)
        m.add(lathe([(0.004, 0.006), (0.050, 0.004), (0.058, -0.004), (0.050, -0.012), (0.004, -0.010)], 18).sc(1, 1, 1.1).rot(0, 0, -s * 0.30).at(s * 0.182, 0.398, 0), 0xe0b040, 1.1, 0.1)
        for k in range(9): a = (k - 4) * 0.36 + (0 if s > 0 else PI); x, z = math.cos(a) * 0.055, math.sin(a) * 0.060; m.add(tube([(s * 0.182 + x, 0.390 - s * x * 0.3, z), (s * 0.182 + x * 1.14, 0.356 - s * x * 0.3, z * 1.12)], [0.0062, 0.0048], 5), 0xe0b040, 1.1, 0.1, wear=0)
    m.mold([ell(0, 0.385 - k * 0.028, -0.112 - k * 0.006, 0.040 - k * 0.004, 0.020, 0.018, 0.4) for k in range(4)], 0xf2eee4, 260, 0.0055, 1, relief=lambda V, N, u: (0.004 * np.sin(V[:, 0] * 260), 1 + 0.16 * np.sin(V[:, 0] * 260))); m.add(strap([(-0.95, 0.40), (-0.30, 0.27), (0.35, 0.14), (1.0, 0.02)], 0.046, 0.011, 0.028, 5), 0x3a2418, 1.15, 0.14).add(cube(0.044, 0.050, 0.010, 0.004, 1).rot(0, 0.1, 0.8).at(*bod(-0.05, 0.215, 0.044)), 0xe0b040, 1.15, 0)
    collar(m, 0x6e161a, 0.412, 0.108, 0.026, 260)
def tor_cin(m):   # crossed silk collars, white under red under gold; a stiff winged mantle embroidered with clouds
    lapel(m, 0xe8e2d4, None, -1, a0=0.60, a1=-0.12, y1=0.27, w=0.040); lapel(m, 0xb0242a, 0xd4a548, 1, w=0.058, off=0.012)
    P = []
    for v in np.linspace(0, 1, 6): P.append([(math.sin(a) * (0.122 + 0.118 * v), 0.418 - 0.052 * v - 0.020 * v * v + 0.018 * v * abs(math.sin(a)) ** 3, -math.cos(a) * (0.092 + 0.050 * v)) for a in np.linspace(0.70, TAU - 0.70, 34)])
    m.add(sheet(P, 0.010), 'H.cloak', 1.45, 0.1, 30, 0.6, by=lambda V: [((np.sin(np.arctan2(V[:, 0], V[:, 2]) * 12) * np.sin(np.hypot(V[:, 0], V[:, 2]) * 160) > 0.62), 0xd4a548)]); m.add(tube([(p[0], p[1], p[2]) for p in P[-1]], 0.0085, 7), 0xd4a548, 1.12, 0.05); collar(m, 0xe8e2d4, 0.418, 0.096, 0.016, 180)
def tor_agojie(m):   # a bandolier of cowries, pouches, a brass gorget of stacked rings
    m.add(strap([(-0.95, 0.40), (-0.35, 0.28), (0.30, 0.15), (0.98, 0.02)], 0.052, 0.011, 0.008, 5), 0x5a3a22, 1.1, 0.14)
    for k in range(8): t = (k + 0.5) / 8; a = -0.95 + 1.93 * t; y = 0.40 - 0.38 * t; m.add(ell(*bod(a, y, 0.026), 0.012, 0.0165, 0.009, 0, -a, 0.6, 2), 0xf6f0e2, 1.12, 0, wear=0)
    for k in range(3): m.add(ring(0.418 + k * 0.017, 0.074 - k * 0.005, 0.072 - k * 0.005, 0.015, 0.010, 28, 0.006, 1), 0xd4a548, 1.1, 0.04)
    for k in range(-2, 3): m.mold([cube(0.036, 0.052, 0.030, 0.008, 2).rot(0, -k * 0.36, 0).at(*bod(k * 0.36, 0.022, 0.022)), cube(0.039, 0.020, 0.034, 0.008, 2).rot(0, -k * 0.36, 0).at(*bod(k * 0.36, 0.042, 0.022))], 0x3a2418, 70, 0.006, 1, b=1.25)
    m.add(ring(0.385, 0.148, 0.102, 0.018, 0.010, 34, 0, 0.8), 0xe8e2d4, 1.05, 0.08)
def tor_firavun(m):   # the broad usekh: rows of gold, lapis, carnelian and turquoise beads, drops along the edge
    C = [0xe0b040, 0x1e3a8a, 0xc8442a, 0x3aa8a0, 0xe0b040]
    def pt(q, a): w = abs(math.sin(a)); return (math.sin(a) * (0.110 + 0.0265 * q), 0.436 - 0.019 * q - 0.0028 * q * q - 0.014 * q * (1 - w) ** 1.5, -math.cos(a) * (0.084 + 0.0132 * q))
    for r in range(5): A = np.linspace(0, TAU, 33); P = [[pt(r + v, a) for a in A] for v in (0, 0.5, 1.0)]; m.add(sheet(P, 0.010, False), C[r], 1.05, 0.05, 30, 0.9, fn=lambda V, N, r=r: 1 + 0.20 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 16))
    for k in range(24): a = k / 24 * TAU; p = pt(5.25, a); m.add(ell(p[0], p[1] - 0.008, p[2] * 1.03, 0.0095, 0.017, 0.0085, sub=1), 0xe0b040 if k % 2 else 0x3aa8a0, 1.12, 0, wear=0)
def tor_alman(m):   # leather braces with a stitched chest panel, horn buttons, a green neckerchief
    for s in (1, -1): m.add(strap([(s * 0.36, 0.0), (s * 0.36, 0.20), (s * 0.44, 0.36), (s * 0.70, 0.43), (s * 1.57, 0.452), (s * 2.45, 0.43), (s * 2.72, 0.34), (s * 2.86, 0.18), (s * 2.86, 0.0)], 0.040, 0.011, 0.007, 5), 0x6a4a2a, 1.05, 0.15)
    m.add(patch(-0.46, 0.46, 0.225, 0.300, 7, 4, 0.010, 0.014), 0x6a4a2a, 1.12, 0.12); m.add(patch(-0.34, 0.34, 0.242, 0.283, 7, 3, 0.006, 0.022), 0xe8dcc0, 1.05, 0.05)
    for s in (1, -1): m.add(knob(s * 0.17, 0.262, 0.0125, 0.034), 0x3a6a3a, 1.2, 0).add(knob(s * 0.36, 0.205, 0.0125, 0.024), 0xe8dcc0, 1.12, 0).add(knob(s * 0.36, 0.022, 0.0125, 0.024), 0xe8dcc0, 1.12, 0)
    m.add(prism([(0, 0.018), (0.012, 0.006), (0, -0.014), (-0.012, 0.006)], 0.008, 0.002).at(*bod(0, 0.262, 0.036)), 0xc8242c, 1.2, 0); collar(m, 0xf2eee4, 0.408, 0.100, 0.022, 220); m.mold([ell(0, 0.392, -0.128, 0.020, 0.017, 0.013)] + pair(lambda s: musc([(s * 0.006, 0.392, -0.130), (s * 0.034, 0.402, -0.126), (s * 0.058, 0.392, -0.108)], [0.007, 0.018, 0.010], 9, 0.6)), 0x3a6a3a, 190, 0.005, 1)
def tor_mim(m):   # a red silk scarf with a loose knot, black braces with brass clips
    for s in (1, -1): m.add(strap([(s * 0.42, 0.0), (s * 0.42, 0.20), (s * 0.50, 0.36), (s * 0.75, 0.43), (s * 1.57, 0.452), (s * 2.40, 0.43), (s * 2.70, 0.30), (s * 2.80, 0.0)], 0.026, 0.009, 0.007, 5), 0x141418, 1.2, 0.08).add(cube(0.034, 0.028, 0.010, 0.003, 1).rot(0, -s * 0.42, 0).at(*bod(s * 0.42, 0.028, 0.018)), 0xd4a548, 1.12, 0)
    m.mold([torus(0.104, 0.030, 30, 12, 1.0, 1.08).rot(PI / 2 + 0.10, 0, 0).at(0, 0.412, 0.004), ell(0.020, 0.378, -0.126, 0.024, 0.022, 0.018), musc([(0.020, 0.375, -0.128), (0.036, 0.330, -0.140), (0.030, 0.270, -0.138)], [0.014, 0.022, 0.012], 9, 0.45), musc([(0.018, 0.375, -0.128), (-0.010, 0.335, -0.140), (-0.026, 0.292, -0.134)], [0.012, 0.018, 0.010], 9, 0.45)], 0xc8242c, 460, 0.006, 1, [st([on(0.13, 0.14, a, 0.425), on(0.135, 0.146, a + 0.7, 0.40)], 0.008, -0.005, -0.3) for a in (0.9, 1.8, 2.7, 3.6, 4.5, 5.3)], felt)
def tor_can(m):   # a quilted coat crossed with brass, two harness straps, padlocks, a short felt mantle
    lapel(m, 'P.lea', 'P.brass', 1, w=0.050)
    for s in (1, -1): m.add(strap([(s * 0.60, 0.02), (s * 0.58, 0.20), (s * 0.66, 0.38), (s * 1.57, 0.452), (s * 2.48, 0.38), (s * 2.55, 0.20), (s * 2.55, 0.02)], 0.034, 0.010, 0.018, 5), 'P.lea', 1.12, 0.14)
    for a, y in ((0.60, 0.245), (-0.58, 0.17)): p = bod(a, y, 0.044); m.add(cube(0.040, 0.034, 0.018, 0.005, 2).rot(0, -a, 0).at(*p), 'P.brass', 1.1, 0.05).add(tube([np.array(p) + [math.cos(t) * 0.012 * math.cos(a), 0.017 + math.sin(t) * 0.018, math.cos(t) * 0.012 * math.sin(a)] for t in np.linspace(0, PI, 8)], 0.0036, 6), 'P.brassL', 1.1, 0).add(ell(p[0] * 1.06, p[1] - 0.002, p[2] * 1.075, 0.005, 0.008, 0.004, sub=1), 'P.char', 1, 0, wear=0)
def armour1(m, a, b, t, plate=False):
    m.add(wrap([(1, 0.40), (1, 0.19), (1, -0.02)], 0, TAU, 21, 0.004, back=False).fn(lambda V: np.stack([V[:, 0] * TX(V[:, 1]), V[:, 1], V[:, 2] * TZ(V[:, 1])], 1)), b, 0.6, 0.1)
    if plate:   # a muscled breastplate over the lames
        P = []
        for v in np.linspace(0, 1, 11): y = 0.402 - 0.245 * v; P.append([bod(x, y - 0.018 * math.cos(x * 1.1) * v, 0.014 + 0.016 * math.exp(-((abs(x) - 0.48) / 0.34) ** 2 - ((y - 0.305) / 0.055) ** 2) + 0.008 * math.exp(-(x / 0.10) ** 2)) for x in np.linspace(-1.35, 1.35, 19)])
        g = sheet(P, 0.008, False); m.add(g, a, 1.06, 0.06, 30, 0.7).add(tube([(p[0] * 1.01, p[1], p[2] * 1.02) for p in P[-1]], 0.0068, 7), t, 1.12, 0.03).add(tube([(p[0] * 1.01, p[1], p[2] * 1.02) for p in P[0]], 0.0068, 7), t, 1.12, 0.03); m.add(sheet([[(-q[0], q[1], -q[2]) for q in row] for row in P], 0.008, False), a, 1.0, 0.06, 30, 0.7)
    for r in (range(3, 6) if plate else range(6)): y = 0.375 - r * 0.062; n = 20; o = (r & 1) * 0.5 / n * TAU; m.add(lames(o, o + TAU, n, y, 0.078, rad(0.004 + 0.0012 * r), 0.0085, tilt=0.008), a if r % 2 else b, 1.05 if r % 2 else 1.3, 0.1, 20, 0.7)
    for y, h in ((0.392, 0.020), (-0.006, 0.026)): m.add(ring(y, float(TX(y)) + 0.004, float(TZ(y)) + 0.004, h, 0.014, 40, 0, 0.8), t, 1.05, 0.08)
def arm0(m):   # boiled leather: a moulded vest with cross lacing
    P = []
    for v in np.linspace(0, 1, 10): y = 0.405 - 0.415 * v; P.append([bod(x, y, 0.010 + 0.012 * math.exp(-((min(abs(x), abs(TAU - x)) - 0.48) / 0.34) ** 2 - ((y - 0.30) / 0.06) ** 2)) for x in np.linspace(0.12, TAU - 0.12, 33)])
    m.add(sheet(P, 0.009, False), 'a', 1.06, 0.16, 40, 0.7); [m.add(tube([(q[i][0], q[i][1], q[i][2] - 0.002) for q in P], 0.0075, 7), 'b', 1.2, 0.1) for i in (0, -1)]
    for k in range(6): y = 0.36 - k * 0.062; m.add(tube([bod(-0.13, y, 0.022), bod(0.0, y - 0.018, 0.022), bod(0.13, y - 0.036, 0.022)], 0.0048, 6), 't', 1.1, 0.05).add(tube([bod(0.13, y, 0.022), bod(0.0, y - 0.018, 0.024), bod(-0.13, y - 0.036, 0.022)], 0.0048, 6), 't', 1.1, 0.05)
    m.add(ring(0.10, float(TX(0.1)) + 0.012, float(TZ(0.1)) + 0.012, 0.030, 0.010, 38, 0, 0.6), 'b', 1.2, 0.14); m.add(cube(0.040, 0.040, 0.012, 0.004, 1).at(*bod(0.45, 0.10, 0.026)), 't', 1.12, 0)
def arm1(m): armour1(m, 'a', 'b', 't')
def arm2(m): armour1(m, 'a', 'b', 't', True); m.add(prism([(0, 0.040), (0.026, 0.024), (0.060, 0.036), (0.034, 0.004), (0.016, -0.010), (0, -0.036), (-0.016, -0.010), (-0.034, 0.004), (-0.060, 0.036), (-0.026, 0.024)], 0.012, 0.004).at(*bod(0, 0.285, 0.036)), 't', 1.2, 0)
def arm3(m):
    armour1(m, 'a', 'b', 't', True); p = bod(0, 0.275, 0.034); m.add(lathe([(0.004, 0), (0.026, 0), (0.031, 0.005), (0.022, 0.012), (0.008, 0.017), (0.002, 0.018)], 20).rot(-PI / 2, 0, 0).at(*p), 't', 1.15, 0)
    for k in range(8): m.add(prism([(0, 0.058), (0.008, 0.032), (-0.008, 0.032)], 0.008, 0).rot(0, 0, k * TAU / 8).at(*p), 't', 1.2, 0, wear=0)
def shp(k):
    def f(m):
        if k == 0: P = [[(0.018 + math.cos(a) * math.sin(th + 0.05) * 0.080, 0.032 + 0.046 * math.cos(th) - 0.030 * max(0, th - 0.9), math.sin(a) * math.sin(th + 0.05) * 0.084) for a in np.linspace(-2.0, 2.0, 15)] for th in np.linspace(0, 1.75, 8)]; m.add(sheet(P, 0.009), 'a', 1.06, 0.16, 40, 0.7).add(tube(P[-1], 0.0062, 7), 'b', 1.3, 0.1); [m.add(ell(P[5][i][0] * 1.05, P[5][i][1], P[5][i][2] * 1.05, 0.007, 0.007, 0.007, sub=1), 't', 1.15, 0, wear=0) for i in (3, 5, 7, 9, 11)]
        else: shoulder(m, 'a', 'b', 't', 't', True, 1.0 + 0.05 * k)
        if k >= 2: m.mold([musc([(0.085, 0.070, 0), (0.125, 0.105, 0.0), (0.142, 0.158, 0.012)], [0.020, 0.013, 0.002], 9)] + ([musc([(0.080, 0.066, z), (0.112, 0.090, z * 1.3), (0.126, 0.128, z * 1.5)], [0.015, 0.010, 0.002], 8) for z in (-0.045, 0.045)] if k == 3 else []), 't', 160 if k == 2 else 330, 0.0055, 1, b=1.12)
    return f
def cape(k):
    def f(m):
        n, r = 21, 9; P = []; torn = k == 2
        for j in range(r):
            v = j / (r - 1); R = []
            for i in range(n): u = i / (n - 1) * 2 - 1; a = PI + u * (1.18 + 0.05 * v); w = 0.004 + 0.022 * v; y = 0.408 - 0.70 * v + (0.035 * (abs(math.sin(i * 1.7)) if torn else 0.12 * math.cos(u * 3)) * (v > 0.95)); q = max(0.0, y); f_ = w * math.cos(u * 15) ; R.append((math.sin(a) * (float(TX(q)) + 0.026 + 0.055 * v + f_), y, -math.cos(a) * (float(TZ(q)) + 0.030 + 0.105 * v ** 1.2 + f_)))
            P.append(R)
        def by(V): L = [((V[:, 1] < -0.235), 'e')]; return L if k else [((V[:, 1] < -0.26), 'e')]
        m.add(sheet(P, 0.009), 'c', 1.0, 0.14, 24, 0.9, by=by)
        if k == 1: m.mold([torus(0.130, 0.048, 32, 12, 1.12, 0.94).rot(PI / 2 + 0.05, 0, 0).at(0, 0.398, 0.010)] + pair(lambda s: ell(s * 0.160, 0.365, 0.016, 0.046, 0.040, 0.066)), 0x9a9080, 620, 0.0085, 1, relief=lambda V, N, u: tuple(a if i else a * 1.6 for i, a in enumerate(fur(V, N, u, 50))))
        else: collar(m, 'e', 0.408, 0.108, 0.024 if k == 0 else 0.030, 280)
        for s in (1, -1): m.add(lathe([(0.004, 0), (0.021, 0), (0.025, 0.004), (0.016, 0.011), (0.003, 0.015)], 16).rot(-PI / 2, 0, 0).at(s * 0.098, 0.372, -0.118 - 0.012), 't', 1.15, 0)
        m.add(tube(spline([(-0.098, 0.370, -0.138), (0, 0.345, -0.150), (0.098, 0.370, -0.138)], 5), 0.0052, 6), 't', 1.1, 0.05)
    return f


# ---- what hangs on the back ----
def shield_en(m):   # a heater shield: curved, a red field with three gold lions, a riveted rim
    w, h = 0.195, 0.235; out = lambda v: w * (1 if v < 0.42 else math.cos((v - 0.42) / 0.58 * PI / 2) ** 0.62); P = [[(u * out(v), 0.21 - 2 * h * v, 0.018 - 0.050 * (u * out(v) / w) ** 2) for u in np.linspace(-1, 1, 11)] for v in np.linspace(0, 0.995, 15)]
    m.add(sheet(P, 0.016), 0xc8242c, 1.02, 0.1, 25, 0.4); E = [P[0][i] for i in range(11)] + [p[-1] for p in P[1:]] + [p[0] for p in P[::-1][1:]]; m.add(tube(E, 0.0088, 7, cap=False), 0xd4a548, 1.1, 0.05)
    for k in range(3):
        y = 0.135 - k * 0.095; s = 1.0 - k * 0.17; q = [(-0.082, 0.004), (-0.062, 0.028), (-0.040, 0.024), (-0.030, 0.010), (0.030, 0.012), (0.052, 0.026), (0.080, 0.034), (0.066, 0.012), (0.056, -0.004), (0.060, -0.028), (0.044, -0.028), (0.036, -0.008), (-0.016, -0.008), (-0.022, -0.030), (-0.038, -0.030), (-0.036, -0.008), (-0.054, -0.010), (-0.074, -0.022), (-0.082, -0.016), (-0.062, 0.000)]; m.add(prism([(a * s, b * s) for a, b in q], 0.012, 0).at(0, y, 0.022), 0xe0b040, 1.12, 0.05)
def shield_vik(m):   # a round shield: planks in two colours, an iron boss, a rawhide rim
    P = [[(math.cos(a) * r, math.sin(a) * r, 0.020 - 0.10 * r * r) for a in np.linspace(0, TAU, 33)] for r in (0.05, 0.10, 0.16, 0.22, 0.272)]
    m.add(sheet(P, 0.018), 0xe8dcc0, 0.98, 0.12, 25, 0.4, crisp=lambda V: [((np.floor((np.arctan2(V[:, 1], V[:, 0]) + 0.5 * np.hypot(V[:, 0], V[:, 1]) * 8) / TAU * 8) % 2 == 0), 0xc8242c)], fn=lambda V, N: 1 - 0.3 * (np.abs(((V[:, 0] / 0.068) % 1) - 0.5) > 0.44))
    m.add(tube([(math.cos(a) * 0.272, math.sin(a) * 0.272, 0.004) for a in np.linspace(0, TAU, 41)], 0.0135, 7, cap=False), 0x5a4632, 1.1, 0.15); m.add(lathe([(0.072, 0), (0.074, 0.006), (0.056, 0.010), (0.048, 0.030), (0.028, 0.050), (0.003, 0.058)], 24, cap=False).rot(PI / 2, 0, 0).at(0, 0, 0.018), 0x8a929c, 1.08, 0.08, 30, 0.7)
    for k in range(12): a = k * TAU / 12; m.add(ell(math.cos(a) * 0.245, math.sin(a) * 0.245, 0.018, 0.0088, 0.0088, 0.006, sub=1), 0x9aa2ac, 1.15, 0, wear=0)
def drum(m):   # the kam's frame drum: a stretched hide painted with the world tree, sun and moon; bells and ribbons on the frame
    R = 0.25; m.add(sheet([[(math.cos(a) * r, math.sin(a) * r, z) for a in np.linspace(0, TAU, 29)] for r, z in ((R - 0.004, -0.036), (R + 0.006, -0.030), (R + 0.006, 0.034), (R - 0.004, 0.040))], 0.016), 0x8a5a2a, 1.05, 0.16, 40)
    for z, s in ((-0.032, -1), (0.036, 1)): m.add(outward(lathe([(0.003, 0), (0.12, 0), (0.200, 0), (0.243, -0.006), (0.243, -0.014)], 28, cap=False)).rot(s * PI / 2, 0, 0).at(0, 0, z), 0xe8d6b0, 1.0, 0.16, 14, 0.2)
    zf = 0.040
    for fz, fl in ((zf, 1), (-0.036, -1)): G = [tube([(0, -0.17, fz), (0, 0.10, fz)], 0.0068, 6)] + [tube([(0, y, fz), (s * 0.075, y + 0.050, fz)], 0.0056, 5) for y in (-0.03, 0.02, 0.07) for s in (1, -1)] + [tube([(0, -0.17, fz), (s * 0.060, -0.200, fz)], 0.0056, 5) for s in (1, -1)] + [torus(0.026, 0.0062, 16, 6).at(-0.115, 0.135, fz), torus(0.022, 0.0062, 14, 6).at(0.120, 0.135, fz)] + [torus(0.215, 0.0052, 28, 4).at(0, 0, fz)]; m.add(join(G), 0x8a2a2a, 1.05, 0.1, wear=0)
    for k in range(10): a = k * TAU / 10 + 0.3; m.add(ell(math.cos(a) * 0.268, math.sin(a) * 0.268, 0, 0.015, 0.015, 0.015, sub=1), 'H.trim', 1.12, 0)
def cape_kam(m):   # long ribbons and iron pendants down a shaman's coat, two bronze mirrors on the chest
    C = [0xc83a2a, 0xe8c050, 0x3a7ab8, 0xe8e0cc, 0x4a9a5a]; m.mold([torus(0.128, 0.046, 32, 12, 1.12, 0.94).rot(PI / 2 + 0.05, 0, 0).at(0, 0.396, 0.010)] + pair(lambda s: ell(s * 0.168, 0.362, 0.012, 0.050, 0.042, 0.068)), 'H.fur', 620, 0.0085, 1, relief=lambda V, N, u: tuple(a if i else a * 1.6 for i, a in enumerate(fur(V, N, u, 50))))
    for k in range(11): a = 0.62 * PI + k / 10 * 0.76 * PI; L = 0.40 + 0.05 * (k % 3); m.add(sheet([[(math.sin(a + u * 0.085) * (float(TX(max(0, 0.36 - L * v))) + 0.016 + 0.020 * v), 0.36 - L * v, -math.cos(a + u * 0.085) * (float(TZ(max(0, 0.36 - L * v))) + 0.016 + 0.030 * v + 0.008 * math.sin(v * 6 + k))) for u in (-1, 1)] for v in np.linspace(0, 1, 6)], 0.005), C[k % 5], 1.05, 0.12)
    for s in (1, -1): m.add(lathe([(0.004, 0), (0.032, 0), (0.039, 0.005), (0.032, 0.011), (0.014, 0.008), (0.006, 0.014), (0.002, 0.015)], 22).rot(-PI / 2, 0, 0).at(*bod(s * 0.46, 0.285, 0.014)), 0xc8a050, 1.12, 0.05, 30, 0.8)
    for k in range(-4, 5): m.add(tube([bod(k * 0.17, 0.17, 0.018), bod(k * 0.17, 0.10 + 0.008 * abs(k), 0.020)], [0.0035, 0.0072], 6), 0xd8ccb0 if k % 2 else 0xc8a050, 1.12, 0, wear=0)


def waist_b(m):   # a leather belt over the tunic's waist, a cast buckle, a hanging tongue
    belt(m, 'c', 'buckle', None, 'under', h=0.048)
def waist_s(m):   # a wound silk sash: three folds, a knot at the left front, two tails
    m.add(wrap([(0.158, 0.103), (0.160, 0.05), (0.158, 0.0), (0.156, -0.045)], 0, TAU, 25, 0.008, 0.80, fn=lambda a, yy: 1 + 0.012 * math.sin(a * 11), back=False), 'under', 0.95, 0.12)
    m.mold([ring(0.052 + k * 0.022, 0.158, 0.124, 0.030, 0.020, 40, 0, 1.0, fn=lambda a, k=k: 0.008 * math.sin(a * 2 + k * 2.1), solid=True) for k in range(3)], 'c', 620, 0.0065, 1, relief=lambda V, N, u: (0.0018 * np.sin(V[:, 1] * 420 + 2 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 3)), 1 + 0.22 * np.sin(V[:, 1] * 420 + 2 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 3))))
    m.mold([ell(0.055, 0.074, -0.150, 0.026, 0.023, 0.019, 0, 0, 0.3), musc([(0.052, 0.066, -0.152), (0.070, 0.010, -0.166), (0.078, -0.060, -0.168), (0.090, -0.125, -0.160)], [0.013, 0.021, 0.024, 0.017], 10, 0.38), musc([(0.050, 0.066, -0.152), (0.040, 0.015, -0.164), (0.030, -0.045, -0.168), (0.034, -0.095, -0.160)], [0.012, 0.019, 0.021, 0.015], 10, 0.38)], 'knot', 330, 0.0052, 1, [st([(0.066, 0.03, -0.18), (0.084, -0.12, -0.18)], 0.006, -0.004, -0.4), st([(0.044, 0.03, -0.18), (0.032, -0.09, -0.18)], 0.006, -0.004, -0.4)], felt)


MODS = dict(face_m=face, face_f=lambda m: face(m, True), mask=mask, brow=brow, ear=ear, hair_short=hair_short, hair_long=hair_long, hair_topknot=hair_topknot, hair_slick=hair_slick, hair_mongol=hair_mongol,
            beard_short=beard('short'), beard_full=beard('full'), beard_big=beard('big'), beard_braids=beard('braids'), beard_wispy=beard_wispy, beard_goatee=beard_goatee, beard_false=beard_false, moust_droop=moust('droop'), moust_thin=moust('thin'), moust_curl=moust('curl'), moust_full=moust('full'),
            helm0=helm0, helm1=helm1, helm2=helm2, helm3=helm3, arm0=arm0, arm1=arm1, arm2=arm2, arm3=arm3, sho0=shp(0), sho1=shp(1), sho2=shp(2), sho3=shp(3), cape0=cape(0), cape1=cape(1), cape2=cape(2), cape3=cape(3),
            tor_lam=tor_lam, tor_kuzgu=tor_kuzgu, sho_lam=sho_lam, bra_lam=bra_lam, bracer=lambda m: bracer(m, 'a', 't', 'b'), knee_lam=knee_lam, belt_lam=belt_lam, quiver=quiver, bow=bow, shield_en=shield_en, shield_vik=shield_vik, drum=drum, cape_kam=cape_kam, slv_bedevi=slv_bedevi, waist_b=waist_b, waist_s=waist_s)
for k_, f_ in list(globals().items()):
    if k_.startswith('hat_') or (k_.startswith('tor_') and k_ not in MODS): MODS[k_] = f_


def one(k):
    import time; t = time.time(); m = Mod(); MODS[k](m); q = packs(m.L); q['S'] = np.round(q['S'] * 255) / 255; return k, q, m.pal, sum(len(p['T']) for p in m.L), time.time() - t


if __name__ == '__main__':
    import json, pickle; only = sys.argv[1:]; C = HERE + '/out/gear.pkl'; D = pickle.load(open(C, 'rb')) if os.path.exists(C) else {}; todo = [k for k in MODS if not only or any(k.startswith(o) for o in only)]
    with Pool(4) as p:
        for k, q, pal, n, t in p.imap_unordered(one, todo, 1): D[k] = (q, pal, n); print(f'{k:14s} {n:5d} tris {t:4.1f} s', flush=True)
    D = {k: D[k] for k in MODS if k in D}; pickle.dump(D, open(C, 'wb')); b, _ = pack.write({'hh:' + k: dict(lit=v[0]) for k, v in D.items()}); open(HERE + '/out/gear.bin', 'wb').write(b)
    json.dump({k: v[1] for k, v in D.items()}, open(HERE + '/out/gear.json', 'w'), separators=(',', ':')); print(len(D), 'pieces', sum(v[2] for v in D.values()), 'tris', len(b) // 1024, 'KB')
