"""The toolbox of gear.py and golge.py: a module that collects coloured pieces (Mod), and the forms they are made of."""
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


