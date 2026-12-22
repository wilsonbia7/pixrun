"""Boss arenas of the nine lands (ar:<th>:f floor, r rim, o outer ground and backdrop) and the things bosses throw (fx:<name>).
   Radius of the fighting ground: 15 m. Metres, y up."""
from lib import *
MODELS = {}; model = reg(MODELS)
R0 = 15.0

# ---------- the nine palettes: stone a/b, joint, inlay, rim object, rim dark, ground near/far, silhouette, glow ----------
PAL = [
 dict(a=0x8a8674, b=0x67665a, j=0x3a3a30, inl=0xc8a24a, r=0x9a9484, r2=0x55524a, g=0x4e6a34, g2=0x2c3a2a, sil=0x24302a, gl=0xffc050),
 dict(a=0x7a6a4c, b=0x5a4c38, j=0x2a2a1e, inl=0xb8c850, r=0x6a5a3e, r2=0x3a3022, g=0x4a5a34, g2=0x26342c, sil=0x1e2a26, gl=0xd8e060),
 dict(a=0xa89a8c, b=0x7a6e68, j=0x3a322e, inl=0xd8a048, r=0xb07a40, r2=0x5a3a20, g=0x7a6a58, g2=0x3e3632, sil=0x342c30, gl=0xffc868),
 dict(a=0x5e5a78, b=0x444060, j=0x221e34, inl=0xb090f0, r=0x8a7ac0, r2=0x3a3260, g=0x3e3a58, g2=0x221e38, sil=0x1c1830, gl=0xc8a0ff),
 dict(a=0x4c4448, b=0x342e34, j=0xff6a20, inl=0xff9a40, r=0x5a5056, r2=0x2a2428, g=0x3a3034, g2=0x201a1e, sil=0x1a1418, gl=0xff7a28),
 dict(a=0x4a4258, b=0x352e44, j=0x181222, inl=0xc8b890, r=0xd8ccb0, r2=0x7a6a5a, g=0x352c40, g2=0x1a1424, sil=0x140e1e, gl=0xa060d8),
 dict(a=0xb8d4e8, b=0x8ab0d0, j=0x4a7aa0, inl=0xf0faff, r=0xc8e4f4, r2=0x6a9ac0, g=0xdce8f4, g2=0x9ab4d0, sil=0x7a9ac0, gl=0xa0e0ff),
 dict(a=0xd0a878, b=0xa88458, j=0x7a5a3a, inl=0x3a9aa0, r=0xc89868, r2=0x7a5636, g=0xe0b880, g2=0xb8895c, sil=0x9a6e4c, gl=0xffd080),
 dict(a=0x6a7098, b=0x4a4e74, j=0x20244a, inl=0xf0e0b0, r=0x9aa0c0, r2=0x4a4e70, g=0x3e4a6a, g2=0x222a4a, sil=0x1a2040, gl=0xffe8b0),
]
def wedge(r0, r1, a0, a1, h, n=3):
    """one paving stone of a ring: a bevelled wedge, top and four sides"""
    A = np.linspace(a0, a1, n + 1); b = min(0.07, (r1 - r0) * 0.12); V, F = [], []
    e = b / max(r1, 1)
    for (ra, rb, aa, ab, y) in ((r0, r1, 0, 0, 0.0), (r0, r1, 0, 0, h - b), (r0 + b, r1 - b, e, e, h)):
        AA = np.linspace(a0 + aa, a1 - ab, n + 1)
        for a in AA: V.append((math.sin(a) * ra, y, math.cos(a) * ra))
        for a in AA[::-1]: V.append((math.sin(a) * rb, y, math.cos(a) * rb))
    m = 2 * (n + 1)
    for l in (0, 1):
        for i in range(m): j = (i + 1) % m; F.append([l * m + i, l * m + j, l * m + m + j, l * m + m + i])
    o = 2 * m
    for i in range(n): F.append([o + i, o + i + 1, o + m - 2 - i, o + m - 1 - i])
    g = Geo(V, F); return outward(g)
def disc(r, y, seg=48, r0=0.0, rings=1):
    V, F = [], []
    for k in range(rings + 1):
        q = r0 + (r - r0) * k / rings
        for i in range(seg): a = i / seg * 2 * PI; V.append((math.sin(a) * q, y, math.cos(a) * q))
    for k in range(rings):
        for i in range(seg): j = (i + 1) % seg; F.append([k * seg + i, (k + 1) * seg + i, (k + 1) * seg + j, k * seg + j])
    return Geo(V, F)
def paving(m, P, rows, sd, gap=0.02, lift=0.05, drop=0.0, jy=0.0):
    q = rs(sd); D = disc(R0 + 0.6, jy, 60, 0, 10); m.add(D, P['j'], P['j'], gr=0.3, wear=0)
    r = rows[0]
    for k in range(1, len(rows)):
        r1 = rows[k]; n = max(6, int(2 * PI * r1 / (1.55 + 0.25 * (k % 3)))); off = q.uniform(0, 1); L = [[], [], []]
        for i in range(n):
            if q.uniform(0, 1) < drop: continue
            a0 = (i + off) / n * 2 * PI; a1 = a0 + 2 * PI / n; g = wedge(r + gap, r1 - gap, a0 + gap / r1, a1 - gap / r1, jy + 0.05 + lift * q.uniform(-0.4, 1.0), 2 if n > 14 else 3)
            if q.uniform(0, 1) < 0.16: g.rot(q.uniform(-0.012, 0.012), 0, q.uniform(-0.012, 0.012))
            L[i % 3 if q.uniform(0, 1) < 0.8 else 2].append(g)
        for t, X in enumerate(L):
            if X: m.add(join(X), mix(P['a'], P['b'], t * 0.42), P['b'], gr=0.34, f=(1.6, 1.6, 1.6), wear=0.75, sd=sd + k * 3 + t)
        r = r1
def inlay(m, P, sd, r=4.2, y=0.105, glow=True):
    """the land's seal in the middle: a ring, eight points and the tamga"""
    q = rs(sd); A = np.linspace(0, 2 * PI, 49)
    for R_, w in ((r, 0.09), (r * 0.62, 0.06)): m.add(tube([(math.sin(a) * R_, y, math.cos(a) * R_) for a in A], w, 6, False).sc(1, 0.35, 1).at(0, y * 0.65, 0), P['inl'], mix(P['inl'], P['j'], 0.5), spec=0.5, wear=0.5)
    for i in range(8):
        a = i / 8 * 2 * PI; m.add(prism([(0, r * 0.94), (0.24, r * 0.68), (0, r * 0.64), (-0.24, r * 0.68)], 0.05, 0.015).rot(PI / 2, 0, 0).rot(0, a, 0).at(0, y, 0), P['inl'], mix(P['inl'], P['j'], 0.6), spec=0.5, wear=0.6)
    t = tamga(r * 1.7, 0.09).rot(PI / 2, 0, 0).sc(1, 0.4, 1).at(0, y, 0); m.add(t, P['inl'], mix(P['inl'], P['j'], 0.4), spec=0.5, wear=0.5)
def outer(m, P, sd, amp=1.6, r1=70, dip=0.0, seg=44, rings=9, snow=False):
    V, F = [], []; q = rs(sd)
    for k in range(rings + 1):
        r = R0 + 0.3 + (r1 - R0) * (k / rings) ** 1.6
        for i in range(seg): a = (i + 0.5 * (k % 2)) / seg * 2 * PI; V.append((math.sin(a) * r, 0, math.cos(a) * r))
    V = np.array(V); rr = np.hypot(V[:, 0], V[:, 2]); t = np.clip((rr - R0) / 22, 0, 1); V[:, 1] = -0.05 - dip * np.clip((rr - R0) / 2.5, 0, 1) + (fbm(V * [1, 0, 1], 0.09, sd, 3) - 0.42) * 2 * amp * t ** 0.8 * (1 + 1.6 * np.clip((rr - 38) / 30, 0, 1))
    for k in range(rings):
        for i in range(seg): j = (i + 1) % seg; F.append([k * seg + i, (k + 1) * seg + i, (k + 1) * seg + j, k * seg + j])
    m.add(Geo(V, F), P['g'], P['g2'], gr=0.4, f=(0.5, 0.5, 0.5), wear=0.2, sd=sd)
def ringpos(n, r, sd, jr=0.6, ja=0.3):
    q = rs(sd); return [((i + q.uniform(-ja, ja)) / n * 2 * PI, r + q.uniform(-jr, jr), q.uniform(0, 1), i) for i in range(n)]
def put(g, a, r, y=0.0, yaw=0.0, s=1.0): return g.copy().sc(s).rot(0, a + PI + yaw, 0).at(math.sin(a) * r, y, math.cos(a) * r)
def spikes(m, P, n, r, h, w, sd, c=None, c2=None, glow=None):
    for a, rr, u, i in ringpos(n, r, sd, 2.4, 0.4):
        g = rock(w * (0.7 + u), h * (0.6 + 0.7 * u), w * (0.7 + u), sd + i, 7, 2, 0.05); m.add(put(g, a, rr, h * 0.25, u * 6), c or P['r'], c2 or P['r2'], gr=0.3, wear=0.8, sd=i)
def sil(m, P, n, r, h, w, sd, shape='peak'):
    """backdrop: large dark shapes against the sky"""
    for a, rr, u, i in ringpos(n, r, sd, 5, 0.35):
        H, W_ = h * (0.6 + 0.8 * u), w * (0.7 + 0.6 * u)
        if shape == 'peak': g = rock(W_, H, W_ * 0.6, sd + i, 9, 2, 0.12)
        elif shape == 'tree': g = join([lathe([(0.05, 0), (W_ * 0.09, 0), (W_ * 0.05, H * 0.55), (0.02, H * 0.6)], 7), rock(W_ * 0.62, H * 0.3, W_ * 0.55, sd + i, 5, 2, 0.2).at(0, H * 0.66, 0), rock(W_ * 0.42, H * 0.24, W_ * 0.4, sd + i + 9, 5, 2, 0.2).at(W_ * 0.2, H * 0.86, 0)])
        elif shape == 'tower': g = join([cube(W_ * 0.5, H, W_ * 0.5, 0.2, 1, 9).at(0, H / 2, 0), cube(W_ * 0.62, H * 0.06, W_ * 0.62, 0.1, 1, 9).at(0, H * 0.8, 0), lathe([(W_ * 0.4, H), (0.02, H * 1.35)], 4).rot(0, PI / 4, 0)])
        elif shape == 'arch': g = tube([(math.cos(t) * W_ * 0.6, math.sin(t) * H, 0) for t in np.linspace(0, PI, 12)], [W_ * 0.12] * 12, 6).rough(0.3, 0.3, i)
        elif shape == 'crystal': g = join([crystal(H, W_ * 0.22, 6, i).rot(0, 0, 0.12), crystal(H * 0.6, W_ * 0.16, 6, i + 3).rot(0, 0, -0.4).at(W_ * 0.25, 0, 0)])
        else: g = rock(W_ * 1.5, H * 0.5, W_ * 0.8, sd + i, 5, 2, 0.1)
        m.add(put(g, a, rr, -1.0, u), P['sil'], mix(P['sil'], P['g2'], 0.6), gr=0.25, f=(0.3, 0.3, 0.3), wear=0.35, sd=i)

ROWS = [0.0, 1.5, 2.9, 4.4, 6.0, 7.7, 9.5, 11.4, 13.3, 15.0]
def base(key, th, **k):   # a floor / rim / outer model with cheap AO rays (large, open surfaces)
    m = Model(key, **k); return m, PAL[th]

# ---- 0 · forest: a mossy stone circle with standing stones and roots ----
@model('ar:0:f')
def _(m):
    P = PAL[0]; paving(m, P, ROWS, 1, 0.03, 0.06, 0.05); inlay(m, P, 1); q = rs(5)
    for i in range(26): a, r = q.uniform(0, 2 * PI), q.uniform(5, 14.6); m.grass(math.sin(a) * r, math.cos(a) * r, 10, 0.24, 0.3, 0x4a7a34, 0x8aa848, i, 0.04)
    for i in range(16): a, r = q.uniform(0, 2 * PI), q.uniform(6, 14); m.add(disc(q.uniform(0.35, 0.95), 0.0, 9, 0, 1).sc(1, 1, q.uniform(0.6, 1)).at(math.sin(a) * r, 0.125, math.cos(a) * r).rough(0.03, 2, i), 0x5a7a34, 0x3e5e28, gr=0.5, f=(5, 5, 5))
@model('ar:0:r')
def _(m):
    P = PAL[0]
    for a, r, u, i in ringpos(14, 17.0, 3, 0.5, 0.12):
        h = 3.2 + 2.2 * u; g = block(1.5, h, 0.8, i, 0.12, 0.1, 0.8).fn(lambda V: V * [1, 1, 1] + np.c_[V[:, 1] * 0.02 * (i % 3 - 1), 0 * V[:, 0], 0 * V[:, 0]]).at(0, h / 2, 0); G2 = put(g, a, r); m.add(G2, P['r'], P['r2'], gr=0.35, wear=0.8, sd=i)
        m.moss(G2, thick=0.06, noise=0.5, up=0.4, sd=i, tris=120)
        if i % 3 == 0: m.add(put(tamga(3.0, 0.07).sc(1, 1, 0.5), a, r - 0.46, 1.9), P['inl'], 0x7a5a20, spec=0.5)
        if i % 4 == 1: m.add(put(block(3.1, 0.6, 0.9, i + 9, 0.1, 0.08, 0.9), a + 2 * PI / 28, r, 5.0), P['r'], P['r2'], gr=0.35, wear=0.8)
    for a, r, u, i in ringpos(9, 18.6, 8, 1, 0.3):   # great roots crawling over the kerb
        p = [(-1.6, 0.0, 1.0), (-0.9, 0.55 + u, 0.3), (0.1, 0.4, -0.7), (0.9, 0.12, -1.6), (1.3, 0, -2.2)]; m.add(put(tube(spline(p, 4), [0.42, 0.36, 0.3, 0.2, 0.06], 8).rough(0.05, 2, i), a, r), 0x6a4a34, 0x3c281c, gr=0.3)
@model('ar:0:o')
def _(m): P = PAL[0]; outer(m, P, 2, 2.2); sil(m, P, 22, 40, 15, 9, 4, 'tree'); sil(m, P, 14, 62, 20, 16, 9, 'peak')

# ---- 1 · swamp: a stilted plank platform over poison water ----
@model('ar:1:f')
def _(m):
    P = PAL[1]; q = rs(3); m.add(disc(R0 + 0.4, -0.12, 40, 0, 4), 0x1e2418, 0x1e2418)
    W_ = 0.78; n = int(R0 / W_)
    for i in range(-n, n + 1):
        x = i * W_; L = math.sqrt(max(0, (R0 + 0.3) ** 2 - x * x)); z = -L
        while z < L - 0.3:
            l = min(q.uniform(3.2, 6.5), L - z); g = cube(W_ - 0.05, 0.1, l - 0.05, 0.02, 1, 3.0).at(x, 0.02 + q.uniform(-0.018, 0.018), z + l / 2); g.V[:, 1] += 0.02 * np.sin(g.V[:, 2] * 0.9 + i); t = q.uniform(0, 1); m.add(g, mix(P['a'], P['b'], t), P['b'], gr=0.45, f=(9, 3, 1.1), wear=0.5, sd=i + 40); z += l
    for r in (6.2, 11.8): m.add(tube([(math.sin(a) * r, 0.1, math.cos(a) * r) for a in np.linspace(0, 2 * PI, 49)], 0.07, 6, False), 0x8a7a50, 0x4a3e28, gr=0.3)
    inlay(m, P, 2, 3.9, 0.1)
    for i in range(12): a, r = q.uniform(0, 2 * PI), q.uniform(7, 14.4); m.add(disc(q.uniform(0.3, 0.9), 0, 9, 0, 1).at(math.sin(a) * r, 0.095, math.cos(a) * r).rough(0.02, 2, i), 0x5a7030, 0x36481e, gr=0.5, f=(5, 5, 5))
@model('ar:1:r')
def _(m):
    P = PAL[1]
    for a, r, u, i in ringpos(18, 15.9, 3, 0.2, 0.1):
        h = 1.6 + 1.5 * u; p = tube([(0, -1.4, 0), (0.05, h * 0.5, 0), (0.12 * (u - 0.5), h, 0)], [0.26, 0.23, 0.2], 9).rough(0.03, 3, i); m.add(put(p, a, r), P['r'], P['r2'], gr=0.4, f=(8, 1, 8))
        m.add(put(tube([(0.24 * math.sin(t), 0.9 + 0.02 * t, 0.24 * math.cos(t)) for t in np.linspace(0, 6 * PI, 24)], 0.045, 5), a, r), 0xb8a878, 0x6a5a3a)
        if i % 3 == 0:
            m.add(put(skull(0.9, 2 if i % 2 else 0, True, 500), a, r - 0.1, h + 0.1), BN, BN2, wear=0.6); m.glow(put(sphere(0.07, 2), a, r - 0.32, h + 0.16).at(0.0, 0, 0), 0xd8ff60)
        if i % 3 == 1: b = (i + 1) / 18 * 2 * PI; A = (math.sin(a) * r, h * 0.75, math.cos(a) * r); B = (math.sin(b) * 15.9, 1.3, math.cos(b) * 15.9); m.add(rope(line(A, B, 10, 0.5), 0.05), 0xb8a878, 0x6a5a3a)
    for a, r, u, i in ringpos(8, 20.5, 11, 1.5, 0.3):   # dead mangroves
        m.add(put(join([tube(spline([(0, -1.5, 0), (0.2, 2, 0), (-0.3, 4.2, 0.2), (0.5, 6.4, 0)], 4), [0.55, 0.42, 0.3, 0.08], 9)] + [tube([(0, 0.8, 0), (math.cos(t) * 1.3, 0.4, math.sin(t) * 1.3), (math.cos(t) * 1.8, -1.6, math.sin(t) * 1.8)], [0.2, 0.15, 0.08], 6) for t in np.arange(5) * 1.256] + [tube([(-0.1, 3.4 + k * 0.7, 0.1), (1.3 * (-1) ** k, 4.6 + k * 0.6, 0.6 * (k - 1)), (2.1 * (-1) ** k, 5.0 + k * 0.5, k - 1)], [0.2, 0.1, 0.03], 6) for k in range(3)]).rough(0.05, 2, i), a, r, 0, u * 6), 0x5a5440, 0x2e2a20, gr=0.35)
@model('ar:1:o')
def _(m):
    P = PAL[1]; m.add(disc(70, -1.0, 40, 0, 6), 0x3a4a20, 0x26321c, gr=0.5, f=(0.3, 0.3, 0.3)); q = rs(6)
    for i in range(18): a, r = q.uniform(0, 2 * PI), q.uniform(19, 44); s = q.uniform(1, 3.4); m.add(rock(s, 0.5, s * 0.8, i, 5, 2, 0.1).at(math.sin(a) * r, -0.95, math.cos(a) * r), P['g'], P['g2'], gr=0.4)
    for i in range(30): a, r = q.uniform(0, 2 * PI), q.uniform(17, 34); m.add(disc(q.uniform(0.3, 0.8), -0.96, 9, 0, 1).at(math.sin(a) * r, 0, math.cos(a) * r), 0x6a8a3a, 0x3e5a28)
    sil(m, P, 22, 42, 14, 8, 4, 'tree'); sil(m, P, 16, 60, 17, 13, 12, 'tree')

# ---- 2 · clock ruins: a giant dial, its hour marks and teeth ----
@model('ar:2:f')
def _(m):
    P = PAL[2]; paving(m, P, [0, 1.3, 2.7, 5.4, 8.2, 11.0], 4, 0.02, 0.03); q = rs(2)
    g = tube([(math.sin(a) * 13, 0.06, math.cos(a) * 13) for a in np.linspace(0, 2 * PI, 73)], 1.0, 4, False).sc(1, 0.12, 1).at(0, 0.0, 0); m.add(disc(R0 + 0.2, 0.05, 72, 11.0, 3), P['r'], P['r2'], gr=0.35, f=(1.2, 1.2, 1.2), wear=0.7, spec=0.3)
    for R_, w in ((11.1, 0.12), (14.7, 0.14)): m.add(tube([(math.sin(a) * R_, 0.09, math.cos(a) * R_) for a in np.linspace(0, 2 * PI, 73)], w, 6, False), P['inl'], 0x7a4e22, spec=0.6, wear=0.6)
    for i in range(60):
        a = i / 60 * 2 * PI; big = i % 5 == 0; m.add(cube(0.34 if big else 0.1, 0.07, 2.4 if big else 1.0, 0.02, 1, 3).at(0, 0.1, 12.9 if big else 14.0).rot(0, a, 0), P['inl'] if big else 0x4a3224, 0x6a4420, spec=0.5, wear=0.6)
    G = gear(3.6, 24, 0.1, 0.8, 6, 0.4); m.add(G.rot(PI / 2, 0, 0).at(0, 0.1, 0), BR, BR2, spec=0.5, wear=0.7)
    for L_, w, a in ((9.6, 0.34, 0.7), (6.4, 0.5, 2.6)): m.add(prism([(0, L_), (w, L_ * 0.72), (w * 0.45, L_ * 0.66), (w * 0.4, 0), (-w * 0.4, 0), (-w * 0.45, L_ * 0.66), (-w, L_ * 0.72)], 0.08, 0.02).rot(PI / 2, 0, 0).rot(0, a, 0).at(0, 0.15, 0), 0x3a302c, 0x1e1816, spec=0.5, wear=0.6)
    m.add(lathe([(0.01, 0.34), (0.5, 0.3), (0.62, 0.15), (0.7, 0.05)], 20), GD, GD2, spec=0.7)
@model('ar:2:r')
def _(m):
    P = PAL[2]
    for a, r, u, i in ringpos(12, 16.7, 3, 0.1, 0.02):
        h = 2.4 + (4.4 if i % 3 == 0 else 1.4 * u); g = join([lathe([(0.02, 0), (0.8, 0), (0.8, 0.35), (0.62, 0.5), (0.56, 0.7), (0.52, h - 0.1), (0.02, h)], 14, lambda A, y: 1 + 0.045 * np.cos(A * 10) * (y > 0.6)).rough(0.03, 2, i)]); m.add(put(g, a, r), P['a'], P['b'], gr=0.3, wear=0.8, sd=i)
        if i % 3 == 0: m.add(put(join([cube(1.7, 0.4, 1.7, 0.08, 1, 1), cube(1.3, 0.2, 1.3, 0.05, 1, 1).at(0, -0.28, 0)]), a, r, h + 0.2), P['a'], P['b'], wear=0.8); m.add(put(decimate(gear(1.2, 14, 0.24, 0.3, 5, 0.22), 520), a, r - 0.1, h + 1.7), BR, BR2, spec=0.5, wear=0.6)
    for a, r, u, i in ringpos(9, 18.8, 6, 0.8, 0.3): m.add(put(decimate(gear(1.5 + 1.6 * u, 18, 0.4, 0.5, 6, 0.3), 620).rot(-0.5 * u, 0, 0.3), a, r, 0.7), BR if i % 2 else IR, BR2 if i % 2 else IR2, spec=0.45, wear=0.7)
@model('ar:2:o')
def _(m): P = PAL[2]; outer(m, P, 6, 1.6); sil(m, P, 13, 44, 24, 9, 4, 'tower'); sil(m, P, 14, 62, 18, 18, 9, 'peak')

# ---- 3 · crystal core: a cave floor cut from violet stone, giant crystals ----
@model('ar:3:f')
def _(m):
    P = PAL[3]; paving(m, P, ROWS, 7, 0.035, 0.07, 0.0); inlay(m, P, 3, 4.2, 0.12); q = rs(4)
    for i in range(9):   # veins of light in the joints
        a = q.uniform(0, 2 * PI); p = [(math.sin(a + 0.14 * math.sin(k * 1.7 + i)) * r, 0.1, math.cos(a + 0.14 * math.sin(k * 1.7 + i)) * r) for k, r in enumerate(np.linspace(5.2, 14.6, 9))]; m.glow(tube(p, [0.05, 0.07, 0.05, 0.07, 0.05, 0.06, 0.05, 0.04, 0.02], 4), P['gl'], 0x6a3ac0, 0.8)
@model('ar:3:r')
def _(m):
    P = PAL[3]
    for a, r, u, i in ringpos(20, 17.0, 3, 0.9, 0.3):
        h = 2.0 + 4.6 * u * u; g = join([crystal(h, 0.45 + 0.35 * u, 6, i).rot(0.18 * (u - 0.5), 0, 0.2 * (0.5 - u)), crystal(h * 0.55, 0.34, 6, i + 5).rot(0.1, 0, 0.55).at(-0.3, 0, 0), crystal(h * 0.42, 0.28, 6, i + 8).rot(-0.2, 0, -0.6).at(0.35, 0, 0.1)]); G2 = put(g, a, r, -0.2, u * 5)
        (m.glow if i % 4 == 0 else m.add)(G2, 0xd0b0ff if i % 4 == 0 else P['r'], 0x7a4ad0 if i % 4 == 0 else P['r2'], **({} if i % 4 == 0 else dict(gr=0.2, spec=0.7, wear=0.6)))
    spikes(m, P, 14, 18.4, 1.6, 1.1, 12, P['b'], P['j'])
@model('ar:3:o')
def _(m): P = PAL[3]; outer(m, P, 3, 2.0); sil(m, P, 18, 38, 15, 8, 4, 'crystal'); sil(m, P, 18, 58, 26, 15, 9, 'peak')

# ---- 4 · ash mountain: cracked basalt plates over fire ----
@model('ar:4:f')
def _(m):
    P = PAL[4]; q = rs(9); m.glow(disc(R0 + 0.3, -0.02, 48, 0, 8), 0xff7a28, 0xc83a10, 0.9)
    pts = [(0.0, 0.0)]
    for k, r in enumerate((2.4, 4.7, 7.0, 9.3, 11.6, 13.7)): n = int(2 * PI * r / 2.35); pts += [(math.sin(a) * r, math.cos(a) * r) for a in (np.arange(n) + q.uniform(0, 1) + q.uniform(-0.14, 0.14, n)) / n * 2 * PI]
    pts = np.array(pts)
    for i, p in enumerate(pts):   # basalt plates = the cells of the points
        A = [np.array([math.sin(a), math.cos(a)]) for a in np.linspace(0, 2 * PI, 25)[:-1]]; poly = [p + d * 2.2 for d in A]
        for j, o in enumerate(pts):
            if j == i or np.hypot(*(o - p)) > 4.4: continue
            mid, d = (p + o) / 2, (o - p) / np.hypot(*(o - p)); out = []
            for k in range(len(poly)):
                a, b = poly[k], poly[(k + 1) % len(poly)]; da, db = np.dot(a - mid, d), np.dot(b - mid, d)
                if da <= 0: out.append(a)
                if da * db < 0: out.append(a + (b - a) * da / (da - db))
            poly = out
            if len(poly) < 3: break
        poly = [a * min(1, R0 / max(np.hypot(*a), 1e-6)) for a in poly]; keep = [poly[0]]
        for a in poly[1:]:
            if np.hypot(*(a - keep[-1])) > 0.22: keep.append(a)
        if len(keep) > 3 and np.hypot(*(keep[0] - keep[-1])) < 0.22: keep.pop()
        if len(keep) < 3: continue
        c = np.mean(keep, 0); h = 0.09 + 0.05 * q.uniform(-1, 1); n = len(keep); V, F = [], []
        for s_, y in ((0.95, -0.2), (0.94, h - 0.06), (0.88, h)):
            for a in keep: v = c + (a - c) * s_; V.append((v[0], y, v[1]))
        for l in (0, 1):
            for k in range(n): w = (k + 1) % n; F.append([l * n + k, l * n + w, l * n + n + w, l * n + n + k])
        F.append([2 * n + k for k in range(n)]); m.add(outward(Geo(V, F)), mix(P['a'], P['b'], q.uniform(0, 1)), P['b'], gr=0.4, f=(2, 2, 2), wear=0.7, sd=i)
    for R_ in (4.3,): m.add(tube([(math.sin(a) * R_, 0.13, math.cos(a) * R_) for a in np.linspace(0, 2 * PI, 49)], 0.09, 6, False), 0x8a5a3a, 0x4a2a1a, spec=0.5)
    m.add(tamga(6.6, 0.1).rot(PI / 2, 0, 0).sc(1, 0.5, 1).at(0, 0.14, 0), 0x9a6a40, 0x4a2a1a, spec=0.5)
@model('ar:4:r')
def _(m):
    P = PAL[4]
    for a, r, u, i in ringpos(17, 17.0, 3, 0.7, 0.2):   # basalt organ pipes
        for k in range(5): h = (1.6 + 3.8 * u) * (1 - 0.14 * k); x, z = ((0, 0), (0.62, 0.2), (-0.6, 0.15), (0.3, -0.55), (-0.32, -0.5))[k]; m.add(put(lathe([(0.02, 0), (0.42, 0), (0.42, h - 0.06), (0.36, h), (0.02, h)], 6).at(x, -0.3, z), a, r, 0, u * 4), P['r'], P['r2'], gr=0.35, wear=0.8, sd=i * 5 + k)
        if i % 4 == 0: m.glow(put(join([rock(0.5, 0.16, 0.5, i, 5, 2, 0.1)]), a, r - 1.2, 0.1), 0xffa040, 0xff5a18)
@model('ar:4:o')
def _(m):
    P = PAL[4]; outer(m, P, 4, 2.4); q = rs(5)
    for i in range(7): a = q.uniform(0, 2 * PI); p = [(math.sin(a + 0.1 * math.sin(k + i)) * r, 0.25 - 0.02 * k, math.cos(a + 0.1 * math.sin(k + i)) * r) for k, r in enumerate(np.linspace(18, 52, 9))]; m.glow(tube(p, 0.7, 5).sc(1, 0.5, 1), 0xff8a30, 0xd83a10)
    sil(m, P, 12, 46, 20, 16, 4, 'peak'); sil(m, P, 10, 64, 32, 24, 9, 'peak')

# ---- 5 · Erlik's underworld: black slabs, ribs of a giant beast ----
@model('ar:5:f')
def _(m):
    P = PAL[5]; paving(m, P, ROWS, 11, 0.03, 0.05); inlay(m, P, 5); q = rs(4)
    for i in range(22): a, r = q.uniform(0, 2 * PI), q.uniform(6, 14.4); m.add(tube([(-0.35, 0.12, 0), (0, 0.17, 0.05), (0.35, 0.12, 0)], [0.07, 0.045, 0.07], 6).rot(0, q.uniform(0, 6), 0).at(math.sin(a) * r, 0, math.cos(a) * r), BN, BN2, wear=0.5)
@model('ar:5:r')
def _(m):
    P = PAL[5]
    for a, r, u, i in ringpos(16, 16.8, 3, 0.05, 0.02):
        s = 1.0 + 0.25 * math.sin(a * 2); p = [(0, -0.8, 1.6), (0, 2.4 * s, 2.0), (0, 5.2 * s, 1.2), (0, 7.0 * s, -1.2), (0, 7.4 * s, -3.4)]; m.add(put(tube(spline(p, 5), [0.5, 0.46, 0.4, 0.3, 0.08], 9).rough(0.04, 2, i), a, r).fn(lambda V: V), P['r'], P['r2'], gr=0.35, wear=0.6, sd=i)
        if i % 2 == 0: m.add(put(skull(1.6 + u, 2, True, 700), a + PI / 16, r - 0.2, 0.55), P['r'], P['r2'], wear=0.6); m.glow(put(join([sphere(0.1, 2).at(-0.2, 0, 0), sphere(0.1, 2).at(0.2, 0, 0)]), a + PI / 16, r - 0.75, 0.75), 0xc080ff, 0x7a30c0)
    spikes(m, P, 16, 18.6, 1.8, 1.0, 21, P['a'], P['j'])
@model('ar:5:o')
def _(m): P = PAL[5]; outer(m, P, 7, 2.2); sil(m, P, 11, 42, 17, 12, 4, 'arch'); sil(m, P, 16, 60, 26, 14, 9, 'peak')

# ---- 6 · white glacier: ice plates, blue depth, pressure ridges ----
@model('ar:6:f')
def _(m):
    P = PAL[6]; paving(m, P, [0, 2.4, 4.9, 7.6, 10.6, 13.0, 15.0], 13, 0.02, 0.04); inlay(m, P, 6); q = rs(6)
    for i in range(12):
        a, r = q.uniform(0, 2 * PI), q.uniform(4, 13); b = a; p = []
        for k in range(6): p.append((math.sin(b) * r, 0.105, math.cos(b) * r)); r += q.uniform(-0.8, 1.2); r = min(r, 14.6); b += q.uniform(-0.12, 0.2)
        m.add(tube(p, 0.03, 4), 0xf4fcff, 0xd0f0ff, spec=0.5)
    for i in range(20): a, r = q.uniform(0, 2 * PI), q.uniform(6, 14.5); m.add(rock(q.uniform(0.5, 1.3), 0.12, q.uniform(0.4, 0.9), i, 5, 2, 0.05).at(math.sin(a) * r, 0.05, math.cos(a) * r), 0xf4f8ff, 0xc8dcf0, gr=0.12)
@model('ar:6:r')
def _(m):
    P = PAL[6]
    for a, r, u, i in ringpos(22, 16.9, 3, 0.7, 0.25):
        h = 1.6 + 3.4 * u; g = join([crystal(h, 0.7, 5, i, 0.5).rot(0.3 * (u - 0.5), 0, 0.3 * (0.5 - u)), crystal(h * 0.6, 0.5, 5, i + 4, 0.5).rot(0.2, 0, 0.7).at(-0.4, 0, 0.1)]); G2 = put(g, a, r, -0.3, u * 6); m.add(G2, P['r'], P['r2'], gr=0.15, spec=0.7, wear=0.7, sd=i); m.snow(G2, thick=0.09, sd=i, tris=110)
@model('ar:6:o')
def _(m): P = PAL[6]; outer(m, P, 8, 2.0); sil(m, P, 14, 44, 17, 14, 4, 'peak'); sil(m, P, 12, 64, 30, 22, 9, 'peak')

# ---- 7 · Taklamakan: a buried court of turquoise tile, broken pillars ----
@model('ar:7:f')
def _(m):
    P = PAL[7]; paving(m, P, ROWS, 17, 0.025, 0.04, 0.12, -0.02); inlay(m, P, 7, 4.2, 0.1); q = rs(7)
    for i in range(40): a = i / 40 * 2 * PI; m.add(cube(0.7, 0.05, 0.7, 0.03, 1, 1).rot(0, PI / 4, 0).at(0, 0.09, 9.5).rot(0, a, 0), P['inl'] if i % 2 else 0xd8e0d0, 0x1e5a66, spec=0.5, wear=0.5)
    for i in range(9): a, r = q.uniform(0, 2 * PI), q.uniform(10, 14.5); m.add(rock(q.uniform(2, 4), 0.3, q.uniform(1.4, 2.6), i, 3, 2, 0.05).at(math.sin(a) * r, -0.02, math.cos(a) * r), P['g'], 0xc09460, gr=0.2)
@model('ar:7:r')
def _(m):
    P = PAL[7]
    for a, r, u, i in ringpos(12, 16.9, 3, 0.15, 0.04):
        h = 2.0 + 4.4 * (1 if i % 3 == 0 else u * 0.7); g = join([cube(1.6, 0.5, 1.6, 0.08, 1, 1).at(0, 0.2, 0), lathe([(0.02, 0.4), (0.62, 0.4), (0.66, 0.55), (0.52, 0.75), (0.48, h - 0.1), (0.02, h - 0.02)], 12).rough(0.04, 2, i)]); m.add(put(g, a, r), P['r'], P['r2'], gr=0.3, wear=0.8, sd=i)
        m.add(put(lathe([(0.55, 0), (0.58, 0.1), (0.55, 0.5), (0.5, 0.56)], 12), a, r, 0.9), P['inl'], 0x1e5a66, spec=0.5, wear=0.6)
        if i % 3 == 0: m.add(put(join([cube(1.5, 0.5, 1.5, 0.12, 1, 1), sphere(0.8, 3).sc(1, 0.9, 1).at(0, 0.5, 0)]), a, r, h + 0.2), P['inl'], 0x1e5a66, spec=0.5, wear=0.5)
    for a, r, u, i in ringpos(12, 19, 8, 1, 0.3): m.add(put(rock(4.5, 1.6, 2.4, i, 3, 2, 0.06), a, r, -0.2, u), P['g'], 0xc09460, gr=0.2)
@model('ar:7:o')
def _(m): P = PAL[7]; outer(m, P, 9, 3.0); sil(m, P, 9, 44, 15, 8, 4, 'tower'); sil(m, P, 14, 60, 15, 24, 9, 'dune')

# ---- 8 · star valley: a sky map in dark stone, balbals around it ----
@model('ar:8:f')
def _(m):
    P = PAL[8]; paving(m, P, ROWS, 19, 0.025, 0.04); inlay(m, P, 8); q = rs(8); S = []
    for i in range(46): a, r = q.uniform(0, 2 * PI), q.uniform(5.4, 14.4); S.append((math.sin(a) * r, math.cos(a) * r)); s = 0.12 if i % 4 else 0.24; m.glow(prism([(math.cos(t) * k * s, math.sin(t) * k * s) for t, k in zip(np.arange(8) * PI / 4, (1, 0.4) * 4)], 0.03, 0).rot(PI / 2, 0, 0).at(S[-1][0], 0.13, S[-1][1]), P['gl'], 0xffc060)
    for i in range(0, 40, 4):
        for k in range(3): A, B = S[i + k], S[i + k + 1]
        for k in range(3):
            A, B = S[i + k], S[i + k + 1]
            if math.hypot(A[0] - B[0], A[1] - B[1]) < 9: m.add(tube([(A[0], 0.12, A[1]), (B[0], 0.12, B[1])], 0.03, 4), 0xd8dcec, 0x8a90b8, spec=0.6)
@model('ar:8:r')
def _(m):
    P = PAL[8]
    for a, r, u, i in ringpos(18, 16.8, 3, 0.2, 0.06):
        h = 2.3 + 1.3 * u; g = remesh([rock(0.8, h * 0.62, 0.55, i, 5, 3, 0.03).at(0, h * 0.38, 0), sphere(0.42, 3).sc(1, 1.15, 0.9).at(0, h * 0.86, 0), cube(0.15, 0.3, 0.16, 0.04).at(0, h * 0.86, 0.38), cube(0.6, 0.1, 0.2, 0.03).at(0, h * 0.93, 0.32), cube(0.7, 0.16, 0.24, 0.05).at(0, h * 0.5, 0.44)], 0.06, 2, 420); m.add(put(g, a, r), P['r'], P['r2'], gr=0.3, wear=0.9, sd=i)
        if i % 3 == 0: m.glow(put(join([sphere(0.05, 1).at(-0.14, 0, 0.4), sphere(0.05, 1).at(0.14, 0, 0.4)]), a, r, h * 0.88), P['gl'])
    for a, r, u, i in ringpos(9, 19, 8, 0.6, 0.2):   # prayer poles with ribbons
        m.add(put(tube([(0, -0.3, 0), (0.05, 3.4, 0), (0.1, 6.4, 0)], [0.12, 0.09, 0.05], 7), a, r), 0x7a6478, 0x443850)
        for k in range(3): m.add(put(cloth(0.5, 1.7, 3, 5, 0.1, 1.2, 0.1, i * 3 + k).at(0.3, 6.2 - k * 0.7, 0), a, r), (0xb83a34, 0x3a5aa8, 0xece4d4)[k], 0x3a2a40)
@model('ar:8:o')
def _(m): P = PAL[8]; outer(m, P, 10, 2.4); sil(m, P, 14, 46, 17, 16, 4, 'peak'); sil(m, P, 12, 64, 28, 24, 9, 'peak')

# ================= the bosses' weapons: every attack throws or raises a real thing =================
@model('fx:boulder')
def _(m): g = rock(1.0, 0.92, 0.96, 4, 12, 3, 0.06); m.add(g, 0x8a7e70, 0x4e463e, gr=0.35, wear=0.9); m.moss(g, thick=0.05, noise=0.55, up=0.3, sd=2, tris=200)
@model('fx:rockspike')
def _(m):   # a tooth of rock torn out of the ground, 2 m
    for i, (x, z, h, w, t) in enumerate(((0, 0, 1.15, 0.42, 0), (0.42, 0.15, 0.7, 0.3, -0.35), (-0.4, 0.1, 0.8, 0.3, 0.35), (0.1, -0.35, 0.6, 0.3, 0.1))): g = lathe([(0.01, -0.5), (w, -0.4), (w * 0.8, h * 0.5), (w * 0.4, h * 1.2), (0.01, h * 1.75)], 7).rough(0.09, 2.2, i).rot(0, i, t).at(x, 0, z); m.add(g, 0x7a6a5a, 0x3e342c, gr=0.35, wear=0.9, sd=i)
@model('fx:lavaspike')
def _(m):
    for i, (x, z, h, w, t) in enumerate(((0, 0, 1.2, 0.44, 0), (0.42, 0.15, 0.75, 0.3, -0.35), (-0.4, 0.1, 0.85, 0.3, 0.35))): g = lathe([(0.01, -0.5), (w, -0.4), (w * 0.8, h * 0.5), (w * 0.4, h * 1.2), (0.01, h * 1.75)], 7).rough(0.09, 2.2, i).rot(0, i, t).at(x, 0, z); m.add(g, 0x3a3034, 0x1a1416, gr=0.35, wear=0.6, sd=i); m.glow(g.copy().sc(0.9, 0.55, 0.9).at(0, -0.05, 0.03), 0xff7a28, 0xd83a10)
    m.glow(disc(0.9, 0.06, 14, 0, 1), 0xff8a30, 0xd84010)
@model('fx:icespike')
def _(m):
    for i, (x, z, h, w, t) in enumerate(((0, 0, 2.3, 0.34, 0), (0.42, 0.1, 1.5, 0.26, -0.4), (-0.42, 0.1, 1.6, 0.26, 0.4), (0.05, -0.36, 1.2, 0.24, 0.05), (0.1, 0.4, 1.0, 0.2, -0.1))): m.add(crystal(h, w, 5, i, 0.6).rot(0.15 * (i - 2), i, t).at(x, -0.2, z), 0xc8ecff, 0x6aaad8, gr=0.12, spec=0.8, wear=0.8)
@model('fx:icepillar')
def _(m): m.add(join([crystal(3.6, 0.8, 6, 3, 0.4), crystal(2.2, 0.5, 5, 6, 0.5).rot(0.1, 0, 0.35).at(-0.5, 0, 0.2), crystal(1.8, 0.45, 5, 9, 0.5).rot(-0.1, 0, -0.4).at(0.55, 0, 0)]).at(0, -0.3, 0), 0xb8e0f8, 0x5a9acc, gr=0.12, spec=0.8, wear=0.8)
@model('fx:icicle')
def _(m): m.add(lathe([(0.01, -1.5), (0.1, -1.1), (0.22, -0.4), (0.36, 0.3), (0.4, 0.7), (0.2, 0.95), (0.01, 1.0)], 9).rough(0.05, 2.4), 0xd0f0ff, 0x6ab0e0, spec=0.8, wear=0.7)
@model('fx:feather')
def _(m):   # a feather as long as a spear; points to +z
    q = rs(3); s = tube([(0, 0, -1.3), (0, 0.04, 0), (0, 0, 1.3)], [0.05, 0.035, 0.012], 6); m.add(s, 0xd8d0c0, 0x8a8070)
    for sx in (-1, 1):
        V, F = [], []; n = 13
        for i in range(n): t = i / (n - 1); z = -0.95 + 2.25 * t; w = 0.34 * math.sin(min(1, t * 1.5 + 0.12) * PI * 0.5) * (1 - t ** 5) + 0.02; V += [(0, 0.03, z), (sx * w, 0.0 + 0.04 * (i % 2), z - 0.32 * (1 - t))]
        for i in range(n - 1): F.append([i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2] if sx < 0 else [i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1])
        g = Geo(V, F); m.add(g + g.copy().at(0, -0.02, 0).flip(), 0x3a3248, 0x16101e, gr=0.3, f=(2, 2, 14), wear=0.2)
    m.glow(lathe([(0.01, 0), (0.05, 0.02), (0.01, 0.5)], 6).rot(PI / 2, 0, 0).at(0, 0, 1.0), 0xff5a4a, 0xc42030)
@model('fx:scale')
def _(m): g = prism([(0, 0.62), (0.36, 0.22), (0.34, -0.2), (0, -0.42), (-0.34, -0.2), (-0.36, 0.22)], 0.1, 0.04).fn(lambda V: np.c_[V[:, 0], V[:, 1], V[:, 2] - 0.35 * V[:, 0] ** 2]); m.add(g.rot(PI / 2, 0, 0), 0x3aa088, 0x1a4a4a, spec=0.7, wear=0.8); m.add(tube([(0, 0.07, -0.36), (0, 0.09, 0.1), (0, 0.05, 0.56)], [0.04, 0.05, 0.02], 6), 0xe8c860, 0x8a6a20, spec=0.6)
@model('fx:fang')
def _(m): m.add(tube(spline([(0, -0.3, 0), (0, 0.6, 0.1), (0, 1.4, 0.4), (0, 1.95, 0.95)], 5), [0.4, 0.34, 0.2, 0.02], 9).rough(0.02, 3), BN, BN2, gr=0.2, wear=0.6)
@model('fx:hand')
def _(m):   # a dead hand reaching out of the ground, 1.9 m
    P = [tube(spline([(0, -0.4, 0), (0.03, 0.5, 0.04), (0, 1.02, 0)], 4), [0.17, 0.12, 0.13], 9), sphere(0.2, 3).sc(1, 1.1, 0.55).at(0, 1.2, 0)]
    for i, x in enumerate((-0.17, -0.06, 0.06, 0.17)): P.append(tube(spline([(x, 1.3, 0), (x * 1.5, 1.58, 0.08), (x * 1.75, 1.78, 0.24), (x * 1.6, 1.84, 0.42)], 3), [0.062, 0.055, 0.046, 0.02], 7))
    P.append(tube(spline([(0.18, 1.12, 0), (0.36, 1.28, 0.1), (0.4, 1.42, 0.26)], 3), [0.065, 0.055, 0.02], 7)); m.add(remesh(P, 0.034, 2, 900), 0x8a92a0, 0x3e4456, gr=0.3, f=(4, 4, 4), wear=0.4)
    m.add(tube([(math.sin(a) * 0.17, 0.55 + 0.02 * a, math.cos(a) * 0.17) for a in np.linspace(0, 4 * PI, 20)], 0.03, 5), 0x3a2a3a, 0x1a1020)
@model('fx:doll')
def _(m):   # a cursed cradle doll, 0.9 m
    m.add(remesh([sphere(0.24, 3).at(0, 0.66, 0), lathe([(0.01, 0), (0.26, 0), (0.3, 0.12), (0.2, 0.4), (0.12, 0.5), (0.01, 0.52)], 14), sphere(0.09, 2).at(-0.26, 0.3, 0.08), sphere(0.09, 2).at(0.26, 0.3, 0.08)], 0.034, 2, 800), 0xb0a090, 0x5a4a48, gr=0.3, wear=0.4)
    m.add(tube([(math.sin(a) * 0.25, 0.12 + 0.05 * a / 3, math.cos(a) * 0.25) for a in np.linspace(0, 5 * PI, 36)], 0.035, 5), 0x9a2a34, 0x4a1018)
    for s in (-1, 1): m.glow(sphere(0.045, 2).at(s * 0.09, 0.69, 0.21), 0xff4030, 0xc01818)
    m.add(tube([(-0.09, 0.57, 0.215), (0, 0.55, 0.235), (0.09, 0.57, 0.215)], 0.012, 4), 0x2a1018)
@model('fx:chain')
def _(m): m.add(chain([(0, 0, z) for z in np.linspace(-0.6, 0.6, 5)], 0.34, 0.06), 0x6a6474, 0x2e2a38, spec=0.6, wear=0.7)
@model('fx:hook')
def _(m): m.add(tube(spline([(0, 0, -0.7), (0, 0, 0.3), (0, 0.32, 0.72), (0, 0.72, 0.5), (0, 0.72, 0.12)], 4), [0.1, 0.1, 0.11, 0.09, 0.01], 8), 0x8a8494, 0x3a3444, spec=0.7, wear=0.8); m.add(tube(spline([(0, 0, 0.2), (0, -0.3, 0.66), (0, -0.66, 0.46), (0, -0.62, 0.1)], 4), [0.1, 0.1, 0.08, 0.01], 8), 0x8a8494, 0x3a3444, spec=0.7, wear=0.8)
@model('fx:spear')
def _(m):   # points to +z, 3 m
    m.add(tube([(0, 0, -1.6), (0, 0, 0.8)], [0.045, 0.05], 7), 0x3a2a34, 0x1a1018); m.add(prism([(0, 0.9), (0.17, 0.2), (0.08, -0.1), (-0.08, -0.1), (-0.17, 0.2)], 0.08, 0.03).rot(PI / 2, 0, 0).at(0, 0, 0.9), 0xb8b0c8, 0x5a5068, spec=0.8, wear=0.9); m.glow(prism([(0, 0.6), (0.05, 0.1), (-0.05, 0.1)], 0.11, 0.01).rot(PI / 2, 0, 0).at(0, 0, 0.9), 0xd090ff, 0x7a30c8)
@model('fx:skullfire')
def _(m): m.add(skull(1.1, 0, True, 700), BN, BN2, wear=0.6); m.glow(join([sphere(0.09, 2).at(-0.14, 0.05, 0.26), sphere(0.09, 2).at(0.14, 0.05, 0.26)]), 0xc080ff, 0x7a30d0)
@model('fx:meteor')
def _(m): g = rock(0.9, 0.86, 0.9, 7, 14, 3, 0.08); m.add(g, 0x4a3a38, 0x1e1616, gr=0.4, wear=0.6); m.glow(rock(0.84, 0.8, 0.84, 7, 14, 3, 0.16), 0xff9a3a, 0xe04a14)
@model('fx:star')
def _(m): g = prism([(math.cos(t) * k, math.sin(t) * k) for t, k in zip(np.arange(10) * PI / 5 + PI / 2, (0.55, 0.24) * 5)], 0.22, 0.08); m.glow(g, 0xfff6d0, 0xffc860); m.add(torus(0.62, 0.035, 26, 6).rot(0.5, 0.4, 0), 0xd8dcec, 0x7a7e98, spec=0.7)
@model('fx:moonshard')
def _(m): m.add(tube([(math.cos(a) * 0.75, math.sin(a) * 0.75, 0) for a in np.linspace(-1.9, 1.9, 15)], [0.02 + 0.26 * math.sin(PI * i / 14) for i in range(15)], 9).rough(0.03, 4), 0xe8ecff, 0x8a90c0, spec=0.4, wear=0.5)
@model('fx:sandblade')
def _(m): m.add(tube([(math.sin(a) * 1.6, 0, math.cos(a) * 1.6 - 1.2) for a in np.linspace(-1.25, 1.25, 17)], [0.02 + 0.2 * math.sin(PI * i / 16) for i in range(17)], 8).sc(1, 1.8, 1).rough(0.05, 3), 0xe8c890, 0xa87a48, gr=0.4, f=(6, 6, 6))
@model('fx:hourglass')
def _(m):
    for y in (-1.3, 1.3): m.add(lathe([(0.01, -0.12), (1.0, -0.12), (1.06, 0), (1.0, 0.12), (0.01, 0.12)], 20).at(0, y, 0), GD, GD2, spec=0.7, wear=0.5)
    for k in range(4): a = k * PI / 2 + PI / 4; m.log((math.cos(a) * 0.88, -1.25, math.sin(a) * 0.88), (math.cos(a) * 0.88, 1.25, math.sin(a) * 0.88), 0.07, 0x7a4a2a, 0x3a2010, sd=k, seg=8)
    m.add(lathe([(0.72, -1.18), (0.74, -0.7), (0.3, -0.12), (0.1, 0), (0.3, 0.12), (0.74, 0.7), (0.72, 1.18)], 20, cap=False), 0x9adce0, 0x3a8a94, spec=0.9); m.glow(lathe([(0.01, -1.16), (0.76, -1.16), (0.6, -0.72), (0.05, -0.4)], 16), 0xffd890, 0xd8954a)
@model('fx:sandhand')
def _(m):   # a djinn's hand of sand, open, 4 m wide
    P = [sphere(1.0, 3).sc(1.1, 0.5, 1.0), tube([(0, -1.6, -0.6), (0, -0.3, -0.4)], [0.8, 0.7], 10)]
    for i, x in enumerate((-0.85, -0.3, 0.3, 0.85)): P.append(tube(spline([(x, 0.0, 0.5), (x * 1.35, 0.55, 1.2), (x * 1.5, 1.2, 1.5), (x * 1.4, 1.75, 1.2)], 3), [0.32, 0.28, 0.23, 0.1], 8))
    P.append(tube(spline([(0.9, 0, -0.1), (1.6, 0.5, 0.2), (1.7, 1.15, 0.4)], 3), [0.34, 0.27, 0.1], 8)); m.add(remesh(P, 0.11, 2, 1300), 0xe8c48a, 0xa8784a, gr=0.4, f=(5, 5, 5), wear=0.4)
@model('fx:portal')
def _(m):   # a gate of the dead, 3.4 m
    m.add(tube([(math.cos(a) * 1.5, 1.7 + math.sin(a) * 1.75, 0) for a in np.linspace(-0.35, PI + 0.35, 20)], [0.2, 0.26] * 10, 8).rough(0.06, 2), 0x4a3e58, 0x1e1628, gr=0.3, wear=0.7)
    for i in range(7): a = i / 6 * PI; m.add(lathe([(0.01, 0), (0.12, 0), (0.01, 0.6)], 6).rot(0, 0, a - PI / 2).at(math.cos(a) * 1.7, 1.7 + math.sin(a) * 1.95, 0), BN, BN2)
    m.add(skull(1.0, 2, False, 500).at(0, 3.65, 0.2), BN, BN2)
@model('fx:rider')
def _(m):   # a ghost horseman, faces +z
    P = [tube(spline([(0, 1.35, -0.95), (0, 1.42, 0), (0, 1.5, 0.75)], 3), [0.36, 0.38, 0.36], 10), tube(spline([(0, 1.6, 0.7), (0, 2.2, 1.15), (0, 2.35, 1.4)], 3), [0.3, 0.2, 0.17], 9), sphere(0.2, 3).sc(0.8, 0.9, 1.9).at(0, 2.2, 1.62)]
    for x, z, f in ((-0.2, 0.7, 0.7), (0.2, 0.75, 0.3), (-0.2, -0.85, -0.5), (0.2, -0.8, -0.2)): P.append(tube(spline([(x, 1.3, z), (x, 0.75, z + f * 0.5), (x, 0.1, z + f)], 3), [0.17, 0.1, 0.07], 7))
    P += [tube([(0, 1.6, -0.1), (0, 2.3, -0.05)], [0.24, 0.2], 9), sphere(0.17, 3).at(0, 2.62, 0.02), tube([(0.24, 2.2, 0), (0.5, 1.9, 0.4), (0.42, 1.9, 0.9)], [0.1, 0.08, 0.06], 7)]
    m.add(remesh(P, 0.06, 2, 1500), 0x7a70a0, 0x2e2848, gr=0.3, f=(3, 3, 3), wear=0.5); m.add(tube([(0.45, 1.9, -0.8), (0.45, 2.0, 2.6)], [0.035, 0.04], 6), 0x3a3040, 0x1a1020); m.glow(lathe([(0.01, 0), (0.1, 0.1), (0.01, 0.6)], 6).rot(PI / 2, 0, 0).at(0.45, 2.0, 2.5), 0xd0a0ff, 0x8040d0)
    for s in (-1, 1): m.glow(sphere(0.045, 2).at(s * 0.09, 2.26, 1.86), 0xd0a0ff); m.glow(sphere(0.03, 2).at(s * 0.06, 2.65, 0.17), 0xd0a0ff)
@model('fx:axe')
def _(m):   # the giant's axe head on a haft, lies along +z
    m.log((0, 0, -2.2), (0, 0, 2.2), 0.12, 0x6a4a34, 0x3c281c, sd=3, seg=9); m.add(prism([(0.1, 0.5), (1.3, 0.95), (1.55, 0), (1.3, -0.95), (0.1, -0.5)], 0.2, 0.08).rot(PI / 2, 0, 0).at(0, 0, 1.6), IR, IR2, spec=0.6, wear=0.9); m.add(torus(0.18, 0.06, 14, 6).at(0, 0, 2.1), GD, GD2, spec=0.6)
@model('fx:egg')
def _(m): m.add(lathe([(0.01, 0), (0.3, 0.04), (0.5, 0.3), (0.52, 0.6), (0.36, 1.0), (0.01, 1.16)], 18).rough(0.02, 3), 0x4a4258, 0x241e30, gr=0.4, f=(5, 5, 5), spec=0.3)
@model('fx:mound')
def _(m): m.add(rock(1.5, 0.7, 1.5, 5, 6, 3, 0.12), 0x7a6a54, 0x3e3428, gr=0.4)
