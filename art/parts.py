"""V35 · the gold a boss wears: struck often enough it bursts, and with it one of his attacks is gone (pt:<name>).
   Breakables wear gold. Unit size: inner radius 1 for what goes round a limb; y runs along the limb, +z is the front."""
from lib import *
MODELS = {}; model = reg(MODELS)
G1, G2, R1, R2 = 0xffcf5a, 0x9a5f1c, 0xd8402c, 0x5a1014
def ringx(R, y, r, S=26, w=1.0): return tube([(math.sin(a) * R, y, math.cos(a) * R) for a in np.linspace(0, 2 * PI, S + 1)], r, 7, cap=False)
def shell(y0, y1, r0, r1, t=0.1, S=26, bulge=0.05):   # an open sleeve with thickness
    n = 5; O = [(lerp_(r0, r1, i / n) + bulge * math.sin(PI * i / n) + t, lerp_(y0, y1, i / n)) for i in range(n + 1)]; I = [(lerp_(r0, r1, i / n), lerp_(y0, y1, i / n)) for i in range(n, -1, -1)]
    return lathe(O + I + [O[0]], S, cap=False)
lerp_ = lambda a, b, t: a + (b - a) * t
def gem(m, x, y, z, s, a=0.0): m.add(lathe([(0.01, 0), (s * 1.35, 0), (s * 1.45, s * 0.25), (s * 1.2, s * 0.5), (0.01, s * 0.5)], 14).rot(PI / 2, 0, 0).at(0, 0, z).rot(0, a, 0).at(x, y, 0), G2, 0x6a3a10, spec=0.6); m.glow(sphere(s, 2).sc(1, 1, 0.7).at(0, 0, z + s * 0.45).rot(0, a, 0).at(x, y, 0), 0xff7a4a, 0xc02418)

@model('pt:cuff', ground=False)
def _(m):   # a bracer: sleeve, two rolled rims, rivets, a red stone at the front, tamga at the sides
    m.add(shell(-0.6, 0.6, 1.0, 1.0), G1, G2, gr=0.25, f=(4, 4, 4), wear=0.7, spec=0.7)
    for y in (-0.6, 0.6): m.add(ringx(1.09, y, 0.11), G1, G2, spec=0.8, wear=0.8)
    m.rivets([(math.sin(a) * 1.14, y, math.cos(a) * 1.14) for a in np.arange(12) * PI / 6 for y in (-0.36, 0.36)], 0.06, 0xfff0b0)
    for a in (0, 2 * PI / 3, 4 * PI / 3): gem(m, 0, 0, 1.12, 0.19, a)
    for a in (PI / 3, PI, 5 * PI / 3): m.add(tamga(0.95, 0.055).at(0, 0, 1.17).rot(0, a, 0), 0xfff0b0, G2, spec=0.7, wear=0)
@model('pt:plate', ground=False)
def _(m):   # a dished shield plate lying on +z, 2 m across, embossed
    m.add(lathe([(0.01, 0.34), (0.35, 0.32), (0.72, 0.2), (0.98, 0.0), (0.98, -0.09), (0.7, 0.08), (0.01, 0.2)], 22).rot(PI / 2, 0, 0), G1, G2, gr=0.25, f=(4, 4, 4), wear=0.7, spec=0.7)
    m.add(torus(0.98, 0.09, 26, 7), G1, G2, spec=0.8, wear=0.8); m.add(torus(0.55, 0.045, 22, 6).at(0, 0, 0.28), G2, 0x6a3a10, spec=0.6)
    m.rivets([(math.cos(a) * 0.8, math.sin(a) * 0.8, 0.17) for a in np.arange(10) * PI / 5], 0.07, 0xfff0b0)
    for k in range(4): a = k * PI / 2 + PI / 4; m.add(lathe([(0.01, 0), (0.12, 0), (0.01, 0.4)], 7).rot(0, 0, a - PI / 2).at(math.cos(a) * 1.0, math.sin(a) * 1.0, 0), G1, G2, spec=0.7)
    gem(m, 0, 0, 0.32, 0.2)
@model('pt:crown', ground=False)
def _(m):   # a crown of seven points round a head
    m.add(shell(-0.16, 0.2, 1.0, 1.04, 0.09), G1, G2, gr=0.25, wear=0.7, spec=0.7); m.add(ringx(1.1, -0.16, 0.08), G1, G2, spec=0.8)
    for i in range(7):
        a = i / 7 * 2 * PI; h = 0.95 if i == 0 else 0.6; m.add(prism([(-0.26, 0), (0.26, 0), (0.1, h * 0.55), (0, h), (-0.1, h * 0.55)], 0.1, 0.03).rot(-0.16, 0, 0).at(0, 0.16, 1.07).rot(0, a, 0), G1, G2, spec=0.7, wear=0.8)
        m.glow(sphere(0.075, 2).at(0, 0.32, 1.17).rot(0, a, 0), 0xff7a4a, 0xc02418)
@model('pt:collar', ground=False)
def _(m):   # a neck ring hung with plates and a bell
    m.add(ringx(1.05, 0, 0.17), G1, G2, gr=0.25, spec=0.8, wear=0.8)
    for i in range(9):
        a = i / 9 * 2 * PI; m.add(prism([(-0.2, 0), (0.2, 0), (0.24, -0.34), (0, -0.56), (-0.24, -0.34)], 0.07, 0.02).rot(-0.28, 0, 0).at(0, -0.12, 1.2).rot(0, a, 0), G1, G2, spec=0.7, wear=0.8); m.add(sphere(0.07, 1).at(0, -0.28, 1.33).rot(0, a, 0), R1, R2, spec=0.6)
    m.add(lathe([(0.03, 0), (0.12, 0), (0.2, -0.12), (0.24, -0.34), (0.32, -0.42), (0.28, -0.44), (0.01, -0.3)], 14).at(0, -0.62, 1.38), 0xffe08a, G2, spec=0.8)
@model('pt:saddle', ground=False)
def _(m):   # a gilded saddle on a red cloth, arched over the back; z forward, back radius 1
    c = np.array([[math.sin(a) * (1.04 + 0.03 * math.cos(z * 9)), math.cos(a) * 1.04 - 0.0, z] for z in np.linspace(-1.0, 1.0, 9) for a in np.linspace(-1.5, 1.5, 15)]); F = [[i * 15 + j, i * 15 + j + 1, (i + 1) * 15 + j + 1, (i + 1) * 15 + j] for i in range(8) for j in range(14)]
    k = Geo(c * [1.03, 1.03, 1], F); g = Geo(np.vstack([k.V, k.V * [1.06, 1.06, 1]]), [f[::-1] for f in F] + [[i + len(k.V) for i in f] for f in F]); m.add(outward(g), R1, R2, gr=0.4, f=(6, 6, 6), wear=0.2)
    for z in (-1.0, 1.0): m.add(tube([(math.sin(a) * 1.1, math.cos(a) * 1.1, z) for a in np.linspace(-1.5, 1.5, 15)], 0.06, 6), G1, G2, spec=0.7)
    m.add(tube([(0, 1.18, -0.55), (0, 1.1, 0), (0, 1.2, 0.5)], [0.42, 0.34, 0.36], 12, flat=1.0), 0x6a3420, 0x2e140c, gr=0.3, spec=0.3)
    for z, h in ((-0.68, 0.62), (0.62, 0.5)): m.add(tube(spline([(-0.5, 1.02, z), (-0.34, 1.3 + h * 0.4, z), (0, 1.2 + h, z * 1.08), (0.34, 1.3 + h * 0.4, z), (0.5, 1.02, z)], 3), 0.12, 7), G1, G2, spec=0.8, wear=0.8)
    for s in (-1, 1): m.add(torus(0.2, 0.05, 14, 5).rot(0, PI / 2, 0).at(s * 1.16, 0.1, 0.1), G1, G2, spec=0.7); gem(m, 0, 0.55, 0.98, 0.14, s * PI / 2)
@model('pt:quiver', ground=False)
def _(m):   # a gilded quiver on the back, mouth up, 1.5 m, arrows in it
    m.add(lathe([(0.01, -0.8), (0.2, -0.8), (0.24, -0.74), (0.3, 0.55), (0.34, 0.6), (0.26, 0.6), (0.2, 0.1), (0.01, 0.1)], 16), 0x5a2a20, 0x24100c, gr=0.3, spec=0.3)
    for y, r in ((-0.72, 0.25), (-0.2, 0.28), (0.52, 0.34)): m.add(ringx(r, y, 0.06, 18), G1, G2, spec=0.8, wear=0.8)
    for i in range(6): a = i * 1.05; x, z = math.sin(a) * 0.13, math.cos(a) * 0.13; m.add(tube([(x, 0.2, z), (x * 1.5, 1.05 + 0.08 * (i % 3), z * 1.5)], 0.025, 5), 0xc8a070, 0x6a4a2c); m.add(prism([(-0.07, 0), (0.07, 0), (0.07, 0.24), (0, 0.32), (-0.07, 0.24)], 0.03, 0.01).rot(0, a, 0).at(x * 1.45, 0.86 + 0.08 * (i % 3), z * 1.45), R1, R2)
    gem(m, 0, 0.15, 0.3, 0.09)
