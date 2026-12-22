"""Roads that give way: ct<land> = 3 m of the trench under a side lane, ce<land> = its far end, cr<land> = the broken edge along it, colchunk[:land] = the loose piece of road that falls"""
from pits import *
MODELS = {}; model = reg(MODELS)
SEG, DP = 3.0, 1.9
#        wall         wall2     rim        rim2      pool colours (None: dry)            y      chunk colours
PAL = {0: (WD, WD2, WD, WD2, (0x58b8c8, 0x14506a, 0.12), -0.75, None), 1: (MS2, 0x2c2a1c, WD, WD2, (0x86a03c, 0x26381a, 0.15), -0.7, None), 2: (CS, 0x4a4458, CS, CS2, None, -1.7, (0xc8bcc8, 0x8a8096)), 3: (RS, RS2, RS, RS2, (0x9a80f0, 0x2a1a58, 0.35), -1.5, (0x7a6aa8, 0x4a3e70)),
       4: (BS, 0x3a2426, BS, BS2, (0xffc850, 0xe0481a, 0.6), -0.6, (0x7a6a64, 0x443838)), 5: (BSN, 0x241c30, BSN, BSN2, (0x9a70cc, 0x34205a, 0.3), -0.8, (0x7a6a90, 0x443a58)), 6: (0x9ad0ec, 0x2a5a88, 0xd8ecfa, 0x8ab8dc, (0x7ac8f0, 0x20507e, 0.3), -1.0, (0xd8ecfa, 0x9ac4e4)), 7: (SA, MB2, SA, MB2, None, -1.1, (0xe8c088, 0xb08450)), 8: (GS, 0x2a2c50, GS, GS2, (0xffe0a0, 0x4a4a98, 0.45), -1.1, (0x9a98b4, 0x62607e))}
def wall(m, th, w, h, c, c2, sd, put):   # one face of the trench, laid in courses
    q = rs(sd); fn = lambda V, N: mix(mix(c, c2, 0.45), rgb(c2) * 0.35, np.clip(-V[:, 1] / h, 0, 1)[:, None])
    if th in (0, 1):
        n = max(3, int(w / 0.5))
        for i in range(n): m.add(put(tile(w / n * 0.96, h, 0.06 + 0.05 * q.uniform(), 0.03).at((i + 0.5) / n * w - w / 2, -h / 2, 0)), c, c2, fn=fn, wear=0.7, gr=0.45, f=(9, 1.2, 9))
        m.add(put(cube(w, 0.13, 0.1, 0.02, 1, 0.8).at(0, -0.42, 0.1)), WD, WD2, wear=0.8, gr=0.4)
    else:
        for r in range(4):
            y = -(r + 0.5) * h / 4; k = 4 if w > 2.5 else 3; o = (r % 2) * 0.5
            for i in range(k): m.add(put(tile(w / k * 0.985, h / 4 * 0.96, 0.05 + 0.1 * q.uniform(), 0.05).at((i + 0.5) / k * w - w / 2, y, 0)), c, c2, fn=fn, wear=0.8, gr=0.4)
    for z in m.P: z['mn'] = 0.45
    b = Geo([(-w / 2, 0.0, -0.02), (w / 2, 0.0, -0.02), (w / 2, -h, -0.02), (-w / 2, -h, -0.02)], [(3, 2, 1, 0)]); m.add(put(b), c2, c2, fn=lambda V, N: np.repeat((rgb(c2) * 0.3)[None], len(V), 0), wear=0)
def surf(m, th, y):
    p = PAL[th][4]; nx, nz = 7, 9
    V = [(x * W / 2, y + 0.035 * math.sin(x * 5 + z * PI * 2 + th), z * SEG / 2) for z in np.linspace(-1, 1, nz) for x in np.linspace(-1, 1, nx)]; F = [(i * nx + j, (i + 1) * nx + j, (i + 1) * nx + j + 1, i * nx + j + 1) for i in range(nz - 1) for j in range(nx - 1)]
    t = lambda V, N=None: np.clip(0.5 + 0.55 * np.sin(V[:, 0] * 3.1 + 1.2 * np.sin(V[:, 2] / SEG * PI * 4)) * np.cos(V[:, 2] / SEG * PI * 4 + th), 0, 1)[:, None]
    if p is None: c, c2 = ((0x3a3444, 0x141218) if th == 2 else (0xe8bc80, 0x9a6a3a)); m.add(Geo(V, F), c, c2, fn=lambda V, N: mix(c2, c, t(V)), wear=0, gr=0.3)
    elif th == 0: m.add(Geo(V, F), p[0], p[1], fn=lambda V, N: mix(p[1], p[0], t(V)), spec=0.9, wear=0)
    else: m.glow(Geo(V, F), p[0], p[1], p[2], fn=lambda V, N=None: mix(p[1], p[0], t(V) ** 1.6 * 0.8 + 0.06))
def mk(th):
    c, c2, r1, r2, p, py, ch = PAL[th]
    @model('ct%d' % th, ground=False)
    def _(m):
        q = rs(th + 40)
        for s in (-1, 1): wall(m, th, SEG, DP, c, c2, th * 5 + s + 2, lambda g, s=s: side(g, -s).at(s * W / 2, 0, 0))
        surf(m, th, py)
        if th == 0: [m.add(shroom_reed(q, i), 0x5a8a3c, 0x2c4a24, wear=0) for i in range(5)]
        if th in (0, 1): m.log((-W / 2, -0.36, 0.0), (W / 2, -0.4, 0.1), 0.075, WD, WD2, sd=th + 4, seg=7)
        if th == 1: m.add(skull(0.34, tris=200).rot(-0.4, 0.6, 0.2).at(0.4, py - 0.02, 0.5), BN, BN2); [rib(m, [(-0.6 + k * 0.2, py - 0.1, -0.7), (-0.62 + k * 0.2, py + 0.3, -0.62), (-0.4 + k * 0.2, py + 0.42, -0.5)], 0.035, sub=3) for k in range(3)]
        if th == 2: m.add(gear(0.72, 14, 0.14).rot(-PI / 2 + 0.2, 0, 0).at(-0.35, -1.45, 0.5), BR, BR2, spec=0.5, wear=0.8); m.add(gear(0.5, 11, 0.14).rot(-PI / 2 - 0.15, 0, 0).at(0.55, -1.5, -0.6), IR, 0x5a3a28, spec=0.4, wear=0.8); [m.add(crystal(0.62, 0.07, 4, i, 0.6, 0.005).at(q.uniform(-0.95, 0.95), -1.72, q.uniform(-1.4, 1.4)), IR, IR2, spec=0.6) for i in range(9)]
        if th == 3: [cr(m, q.uniform(-0.95, 0.95), -1.6, q.uniform(-1.4, 1.4), q.uniform(0.5, 1.0), 0.12, q.uniform(-0.2, 0.2), q.uniform(-0.2, 0.2), sd=i) for i in range(9)]
        if th == 4: [m.add(rock(q.uniform(0.18, 0.34), 0.1, q.uniform(0.16, 0.3), i, 7, 1).at(q.uniform(-0.85, 0.85), py + 0.03, -1.3 + i * 0.42), BS, BS2, wear=1) for i in range(7)]
        if th == 5:
            for i in range(5):
                x, z, a = q.uniform(-0.8, 0.8), -1.2 + i * 0.6, q.uniform(-0.3, 0.3); m.add(tube([(x, py - 0.2, z), (x + 0.05 * a, py + 0.2, z), (x + 0.15 * a, py + 0.46, z + 0.05)], [0.07, 0.05, 0.055], 6), BN, BN2); [m.add(tube([(x + 0.15 * a + k * 0.035, py + 0.46, z + 0.05), (x + 0.15 * a + k * 0.07, py + 0.6, z + 0.08), (x + 0.15 * a + k * 0.06, py + 0.68, z + 0.16)], [0.022, 0.018, 0.006], 4), BN, BN2) for k in (-1.5, -0.5, 0.5, 1.5)]
        if th == 6: [m.add(crystal(q.uniform(0.6, 1.1), 0.13, 5, i, 0.7, 0).rot(q.uniform(-0.15, 0.15), 0, q.uniform(-0.15, 0.15)).at(q.uniform(-0.95, 0.95), -1.2, q.uniform(-1.4, 1.4)), 0xd0f0ff, 0x4a8ab8, spec=0.6, ang=15) for i in range(11)]
        if th == 7: [m.add(tube([(x, -1.3, z), (x + 0.03, -0.62, z + 0.04)], [0.06, 0.008], 6), WD, WD2, wear=0.8) for x, z in zip(q.uniform(-0.9, 0.9, 11), np.linspace(-1.35, 1.35, 11))]; m.add(skull(0.36, tris=200).rot(-0.4, 0.4, 0.2).at(-0.3, -1.14, 0.3), BN, BN2)
        if th == 8: [m.glow(crystal(q.uniform(0.3, 0.6), 0.09, 5, i, 0.6, 0).rot(q.uniform(-0.3, 0.3), 0, q.uniform(-0.3, 0.3)).at(q.uniform(-0.9, 0.9), -1.2, -1.2 + i * 0.5), SG, SG2, 0.5) for i in range(6)]
    @model('ce%d' % th, ground=False)
    def _(m): wall(m, th, W + 0.1, DP, c, c2, th * 5 + 9, lambda g: g)
    @model('cr%d' % th, ground=False)
    def _(m):
        q = rs(th + 70)
        for s in (-1, 1):
            if th in (0, 1): m.log((s * (W / 2 + 0.09), 0.05, -SEG / 2), (s * (W / 2 + 0.09), 0.05, SEG / 2), 0.085, WD, WD2, sd=th * 3 + s + 4, seg=7)
            else: [m.add(rock(0.2 + 0.06 * q.uniform(), 0.1 + 0.05 * q.uniform(), 0.24, th * 20 + i + s, 7, 1).rot(0, q.uniform(0, 6), 0).at(s * (W / 2 + 0.12), 0.02, -SEG / 2 + (i + 0.5) * SEG / 8), r1, r2, wear=1) for i in range(8)]
    @model('colchunk' + (':%d' % th if th else ''), ground=False)
    def _(m):
        q = rs(th + 90)
        if ch is None:
            for i in range(3): m.add(cube(W, 0.07, 0.415, 0.018, 1, 0.55).rough(0.008, 3, i).at(0.02 * (i - 1), -0.005 + 0.008 * (i % 2), 0.44 - i * 0.44), (0xc89a62 if th == 0 else 0x9a8a5c), (0x7a5230 if th == 0 else 0x5a4a30), gr=0.5, f=(1.3, 9, 9), wear=1.0); [m.add(sphere(0.028, 1).sc(1, 0.5, 1).at(x, 0.036, 0.44 - i * 0.44), IR, IR2) for x in (-1.0, 1.0)]
            for x in (-0.86, 0.86): m.add(cube(0.12, 0.08, 1.28, 0.02).at(x, -0.075, 0), WD2, WD2)
        else:
            a, b = ch; X = [-1.1, -0.42, 0.36, 1.1]
            for i in range(3):
                for k in range(2):
                    x0, x1 = X[i] + (0.12 if k and 0 < i else 0), X[i + 1] + (0.12 if k and i < 2 else 0); m.add(block(x1 - x0 - 0.035, 0.12, 0.62, i * 3 + k + th, 0.03, 0.03, 0.4).at((x0 + x1) / 2, -0.03 + 0.012 * q.uniform(-1, 1), 0.33 - k * 0.66), a, b, gr=0.4, f=(3, 3, 3), wear=1.0)
            P = lambda s: spline([(-1.05, 0.036, 0.1 * s), (-0.4, 0.038, -0.18 * s), (0.3, 0.037, 0.2 * s), (1.05, 0.036, -0.1 * s)], 3); m.add(tube(P(1), 0.016, 4), 0x2a1c22, 0x1a1218, wear=0)
def shroom_reed(q, i): x, z = q.choice([-1, 1]) * q.uniform(0.7, 1.0), -1.3 + i * 0.6; return join([tube([(x + 0.03 * k, -0.95, z), (x + 0.05 * k, -0.6, z), (x + 0.1 * k, -0.35 - 0.06 * k, z + 0.03)], [0.014, 0.012, 0.004], 4) for k in range(-1, 2)])
for th in range(9): mk(th)
