"""pieces for the roadside: crowns of leaves, trunks, fires, cliffs"""
from lib import *
UP = np.array([0, 1.0, 0])

def shade(C, R, a, b, k=0.62):
    """leaf colour: dark under the crown, light on top"""
    def f(V, N):
        t = np.clip((V[:, 1] - C[1]) / max(0.01, R[1]) * 0.5 + 0.5, 0, 1); t = np.clip(t * 0.75 + 0.35 * (fbm(V, 2.1, 5) - 0.4), 0, 1)[:, None]; return mix(rgb(b) * k, a, t)
    return f

def leafset(n, C, R, s, sd=0, hang=0.15, low=-0.4, w=0.3, out=0.6):
    q = rs(sd); V, F = [], []
    while len(V) < n * 4:
        u = q.normal(size=3); u /= np.linalg.norm(u)
        if u[1] < low: continue
        p = np.array(C) + u * np.array(R) * q.uniform(0.86, 1.1); t = np.cross(u, q.normal(size=3)); t /= np.linalg.norm(t); d = t * (1 - out) + u * out; d /= np.linalg.norm(d); e = np.cross(d, u); e /= max(1e-6, np.linalg.norm(e)); k = s * q.uniform(0.65, 1.25); o = len(V)
        V += [p, p + d * k * 0.5 + e * k * w - UP * hang * k * 0.3, p + d * k - UP * hang * k, p + d * k * 0.5 - e * k * w - UP * hang * k * 0.3]; F += [[o, o + 1, o + 2, o + 3], [o + 3, o + 2, o + 1, o]]
    return Geo(V, F)

def crown(m, C, R, a, b, sd=0, n=70, s=0.4, core=2, bump=0.5, hang=0.15, low=-0.4, w=0.3):
    R = np.array([R] * 3 if np.ndim(R) == 0 else R, float); g = sphere(1, core); g.V = g.V * (1 - bump / 2 + bump * fbm(g.V * 1.7 + sd * 3.3, 1.0, sd))[:, None] * R * 0.94 + np.array(C); f = shade(C, R, a, b)
    m.add(g, a, fn=f, wear=0.2, gr=0.3, ang=60)
    if n: m.add(leafset(n, C, R, s, sd, hang, low, w), a, fn=f, wear=0, gr=0.35, ang=35)

def trunk(m, P, r, c=BK, c2=BK2, seg=9, sd=0, sub=4, roots=4, rr=None, spread=1.9, bark=0.12):
    P = spline(P, sub); r0 = r[0]; ph = rs(sd).uniform(0, 6, 3); m.add(tube(P, [r[0] * 1.5, r[0]] + list(r[1:]), seg, prof=lambda t, A: 1 + bark * np.sin(A * 3 + ph[0] + t * 2) + bark * 0.6 * np.sin(A * 7 + ph[1] - t * 5)), c, c2, gr=0.35, f=(6, 1.6, 6), wear=0.6)
    for i in range(roots):
        a = (i + rs(sd + i).uniform(-0.25, 0.25)) / roots * 2 * PI; d = np.array([math.cos(a), 0, math.sin(a)]); l = r0 * spread; b = np.array(P[0]); m.add(tube([b + d * r0 * 0.5 + UP * r0 * 1.3, b + d * r0 * 1.2 + UP * r0 * 0.5, b + d * l * 1.2 - UP * 0.04], [r0 * 0.42, r0 * 0.36, r0 * 0.1], 6), c, c2, gr=0.35, wear=0.6)
    return P

def flame(m, x, y, z, s=1.0, c=0xffb040, c2=0xff6a1a, sd=0, n=4):
    q = rs(sd)
    for i in range(n):
        a = q.uniform(0, 6.3); d = 0.13 * s * (i > 0); h = s * (0.62 if i == 0 else q.uniform(0.3, 0.46)); X, Z = x + math.cos(a) * d, z + math.sin(a) * d
        g = tube([(X, y, Z), (X * 1.0, y + h * 0.3, Z), (X + 0.04 * s * math.sin(a * 3), y + h * 0.65, Z), (X + 0.07 * s * math.cos(a * 2), y + h, Z)], [0.07 * s, 0.15 * s if i == 0 else 0.1 * s, 0.07 * s, 0.004], 7); m.glow(g, c2, c, lit=0.8, fn=lambda V, N, y=y, h=h: mix(0xffe8a0 if c == 0xffb040 else mix(c, 0xffffff, 0.6), c2, np.clip((V[:, 1] - y) / h * 1.25, 0, 1)[:, None]))

def stones(m, L, c=ST, c2=ST2, moss=None, sub=2, wear=0.8, spec=0.0, sn=None):
    for i, (x, y, z, sx, sy, sz) in enumerate(L):
        g = rock(sx, sy, sz, int(x * 37 + z * 11) + i, 9, sub).at(x, y, z).floor(-0.12); m.add(g, c, c2, gr=0.3, wear=wear, spec=spec)
        if moss: m.moss(g, *moss, thick=0.05, noise=0.6, up=0.5, sd=i, tris=90)
        if sn: m.snow(g, 0.06, 0.95, 0.4, i, 110)

def cliff(m, W, H, D, n, c, c2, sd=0, lean=0.12, sub=2, cap=None, tall=0.45):
    """a wall of split rock: slabs wedged into each other, broken tops, fallen blocks at the foot"""
    q = rs(sd); G = []
    for row in range(2):
        k = n + (1 - row); w = W / k
        for i in range(k):
            x = -W / 2 + (i + 0.5) * w; e = 1 - 0.3 * abs(2 * x / W) ** 2; h = H * e * (1 - tall + tall * q.uniform(0, 1)) * (1 if row == 0 else 0.55); bw = w * q.uniform(1.12, 1.45); bd = D * q.uniform(0.75, 1.1)
            g = block(bw, h, bd, sd * 9 + i + row * 40, 0.1 * min(bw, 2), 0.1, max(0.75, h / 7)); y = g.V[:, 1] / h + 0.5; g.V[:, 1] += (y > 0.7) * (g.V[:, 0] * q.uniform(-0.55, 0.55) - np.abs(g.V[:, 0]) * q.uniform(0.0, 0.4)); s = 1 - 0.22 * y - 0.12 * (fbm(g.V * [0.6, 0.35, 0.6] + i, 1.0, sd + i) - 0.4); g.V[:, 0] *= s; g.V[:, 2] *= s
            g.rough(0.09, 0.9, sd + i).rot(q.uniform(-0.05, 0.05), q.uniform(-0.45, 0.45), q.uniform(-lean, lean)).at(x, h * 0.5 - 0.3, (q.uniform(-0.25, 0.1) if row == 0 else 0.5) * D); m.add(g, c, c2, gr=0.4, f=(0.9, 2.6, 0.9), wear=0.95, ang=28); G.append(g)
            if cap and row == 0 or cap and i % 2: m.add(capof(g, 0.14, 0.3, i, 0.95, 0.9, 90), cap[0], cap[1], gr=0.15, wear=0.1)
    for i in range(5): x = q.uniform(-W / 2, W / 2); r = q.uniform(0.35, 0.8); m.add(rock(r, r * 0.75, r * 0.8, i + sd, 10, 1).at(x, r * 0.2, D * q.uniform(0.8, 1.15)), c, c2, gr=0.4, wear=0.95)
    return G

def arrows(V): return V
