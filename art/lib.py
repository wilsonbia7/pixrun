"""pieces shared by the lands"""
from kit import *
BK, BK2, WD, WD2, ST, ST2, MS, MS2 = 0x6a4a34, 0x3c281c, 0x9a6e44, 0x5e4028, 0x8f8a7c, 0x5c5a54, 0x6a8a38, 0x3e5e28
IR, IR2, BR, BR2, GD, GD2, BN, BN2 = 0x5a5764, 0x302e3a, 0xc08a40, 0x7a4e22, 0xffd060, 0xc88a30, 0xe8dcc0, 0xa8946c


def reg(M):
    def model(key, **k):
        def d(f):
            def g(): m = Model(key, **k); f(m); return m
            M[key] = g; return f
        return d
    return model


def shroom(m, x, y, z, s=1.0, c=0xb8542c, c2=0x7a2c1c, sd=0):
    q = rs(sd); l = q.uniform(-0.1, 0.1); m.add(tube([(x, y, z), (x + l * s, y + 0.16 * s, z), (x + l * 1.4 * s, y + 0.3 * s, z)], [0.05 * s, 0.035 * s, 0.04 * s], 7), 0xe8dcc0, 0xb8a888)
    g = lathe([(0.02, 0.27), (0.12, 0.25), (0.2, 0.24), (0.215, 0.27), (0.17, 0.35), (0.09, 0.405), (0.015, 0.42)], 12).sc(s).rot(q.uniform(-0.2, 0.2), 0, q.uniform(-0.2, 0.2)).at(x + l * 1.4 * s, y, z)
    m.add(g, c, c2, f=(9, 9, 9), wear=0.2, spec=0.12)

def posts(m, h=2.5, x=1.16, r=0.13, sd=0, c=WD, c2=WD2):
    for s in (-1, 1): m.log((s * x, -0.05, 0), (s * (x - 0.02), h, 0), [r * 1.12, r], c, c2, sd=sd + s, seg=11)


def skull(s=1.0, horns=0, jaw=True, tris=700):
    """a beast / human skull facing +z, about 1 unit wide at s = 1"""
    P = [sphere(0.42, 3).sc(1, 0.92, 1.05).at(0, 0.55, -0.12), sphere(0.3, 3).sc(1.02, 0.7, 0.8).at(0, 0.34, 0.2), cube(0.36, 0.22, 0.3, 0.08).at(0, 0.16, 0.3), sphere(0.1, 2).at(0.3, 0.38, 0.2), sphere(0.1, 2).at(-0.3, 0.38, 0.2), sphere(0.13, 2).sc(1.2, 0.6, 0.7).at(0.17, 0.62, 0.27), sphere(0.13, 2).sc(1.2, 0.6, 0.7).at(-0.17, 0.62, 0.27)]
    g = remesh(P, 0.045, 5, 1600)
    for sx in (-1, 1): g = cut(g, sphere(0.125, 2).sc(1.1, 0.95, 1.5).at(sx * 0.165, 0.47, 0.4))
    g = cut(g, prism([(-0.06, 0), (0.06, 0), (0, 0.15)], 0.4, 0).at(0, 0.26, 0.42)); return decimate(g, tris).sc(s)


def teeth(m, x0, x1, y, z, n, h=0.07, r=0.028, down=True, c=BN, bend=0.0):
    for i in range(n):
        x = x0 + (i + 0.5) / n * (x1 - x0); k = 1 if down else -1; zz = z - bend * (2 * (x - x0) / (x1 - x0) - 1) ** 2
        m.add(tube([(x, y, zz), (x, y - k * h * 0.6, zz + 0.01), (x, y - k * h, zz)], [r, r * 0.8, 0.004], 6), c, BN2, wear=0.1)


def rib(m, P, r=0.07, c=BN, c2=BN2, sub=5): m.add(tube(spline(P, sub), [r * 1.25, r, r * 0.9, r * 0.75, r * 0.3], 9).rough(0.008, 9), c, c2, gr=0.2, f=(5, 5, 5), wear=0.5)


def gear(R, n=14, d=0.16, hub=0.22, spokes=5, tooth=0.12):
    out = []
    for i in range(n):
        a = i / n * 2 * PI; w = PI / n
        for da, r in ((-0.98, R - tooth), (-0.52, R - tooth), (-0.34, R), (0.34, R), (0.52, R - tooth)): out.append(((r * math.cos(a + da * w)), r * math.sin(a + da * w)))
    g = prism(out, d, 0, 1); ri = R - tooth * 2.1; h = lathe([(ri, -d), (ri, d)], 28).rot(PI / 2); g = cut(g, h); g = bevel(g, 0.014, 1, 40); P = [g]
    for k in range(spokes): P.append(cube(ri * 2 if spokes % 2 == 0 and k < spokes // 2 else ri + 0.04, 0.12 * R + 0.04, d * 0.62, 0.02, 1, 9).at(0 if spokes % 2 == 0 else (ri + 0.04) / 2, 0, 0).rot(0, 0, k / spokes * 2 * PI))
    P.append(lathe([(0.01, -d * 0.75), (hub * 0.8, -d * 0.75), (hub, -d * 0.6), (hub, d * 0.6), (hub * 0.8, d * 0.75), (hub * 0.4, d * 0.85), (0.01, d * 0.85)], 16).rot(PI / 2)); return join(P)


def icicles(m, x0, x1, y, z, n, h=0.3, sd=0, c=0xd8f0ff, c2=0x8abede):
    q = rs(sd); G = []
    for i in range(n): x = x0 + (i + q.uniform(0.2, 0.8)) / n * (x1 - x0); l = h * q.uniform(0.4, 1); r = 0.035 + 0.045 * l / h; G.append(tube([(x, y + 0.05, z), (x, y - l * 0.45, z), (x + q.uniform(-0.01, 0.01), y - l, z)], [r, r * 0.55, 0.003], 7))
    m.add(join(G), c, c2, spec=0.6, wear=0.3, gr=0.1)


def jar(h=0.9, r=0.38, seg=20, lip=0.6): return lathe([(0.02, 0), (0.55 * r, 0), (0.62 * r, 0.03 * h), (0.86 * r, 0.24 * h), (r, 0.5 * h), (0.9 * r, 0.72 * h), (0.55 * r, 0.88 * h), (0.46 * r, 0.92 * h), (lip * r, 0.98 * h), (lip * r, h), (0.44 * r, h), (0.38 * r, 0.9 * h), (0.02, 0.86 * h)], seg)


def tamga(s=1.0, t=0.03): return join([torus(0.17 * s, t, 16, 6), tube(line((0, -0.27 * s, 0), (0, 0.27 * s, 0), 3), t, 6), tube(line((-0.12 * s, 0.19 * s, 0), (0.12 * s, 0.19 * s, 0), 3), t, 6)])


def cage_bars(m, w, h, d, n=5, r=0.028, y0=0.0, c=IR, c2=IR2):
    for i in range(n):
        x = -w / 2 + w * i / (n - 1)
        for z in (-d / 2, d / 2): m.add(tube(line((x, y0, z), (x, y0 + h, z), 5), r, 7).rough(0.004, 12), c, 0x6a3a26, gr=0.3, f=(5, 5, 5), spec=0.3)
    for i in range(1, 3):
        z = -d / 2 + d * i / 3
        for x in (-w / 2, w / 2): m.add(tube(line((x, y0, z), (x, y0 + h, z), 5), r, 7), c, 0x6a3a26, gr=0.3, spec=0.3)
    for y in (y0, y0 + h): m.add(cube(w + 0.1, 0.07, d + 0.1, 0.02) if y == y0 or True else None, c, c2, spec=0.3).P[-1]['g'].at(0, y, 0)


def gold_seal(m, x, y, z, s=0.7):   # breakables wear gold: this one is worth hitting
    m.add(lathe([(0.01, 0), (0.17 * s, 0), (0.19 * s, 0.02), (0.17 * s, 0.045), (0.01, 0.05)], 16).rot(PI / 2).at(x, y, z), GD2, 0x8a5a1c, spec=0.5); m.add(tamga(0.62 * s, 0.018 * s).at(x, y, z + 0.055), 0xfff0b0, GD, spec=0.6, wear=0)


def bricks(m, w, h, d, c, c2, bw=0.42, bh=0.2, top=None, sd=0, chip=0.03):
    """a broken course wall; top(x) = its height at x"""
    q = rs(sd); r = 0; y = 0
    while y < h - 0.02:
        x = -w / 2 - (r % 2) * bw / 2
        while x < w / 2 - 0.02:
            a, b = max(-w / 2, x), min(w / 2, x + bw); x += bw
            if b - a < 0.08 or (top and y + bh * 0.6 > top((a + b) / 2)): continue
            m.add(block(b - a - 0.02, bh - 0.02, d * q.uniform(0.92, 1.04), r * 31 + int(a * 50) + 99, 0.03, chip, 0.24).at((a + b) / 2, y + bh / 2, q.uniform(-0.015, 0.015)), mix(c, c2, q.uniform(0, 0.4)), c2, gr=0.22, wear=0.8)
        y += bh; r += 1
