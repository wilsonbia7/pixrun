"""V41: what a hero carries on his back, because the run shows nothing else. Unit = the hero's metre; the plate of the back is z = 0, +z away from him, y up.   ASSET SLOT (back gear)"""
from lib import *
MODELS = {}; model = reg(MODELS)
def arrows(m, x0, y0, n, col, h=0.26):
    q = rs(n)
    for i in range(n):
        a = -0.16 + 0.32 * i / max(1, n - 1); x, z = x0 + (i - (n - 1) / 2) * 0.028, 0.055 + 0.022 * (i % 2); d = np.array([math.sin(a), math.cos(a), 0]); L = h * q.uniform(.8, 1.05); p = np.array([x, y0, z])
        m.add(tube([p, p + d * L], 0.009, 4, True), 0xd8b070, 0x8a6236); m.add(prism([(-0.024, 0), (0, 0.022), (0.024, 0), (0.024, 0.085), (-0.024, 0.085)], 0.012, 0).rot(0, 0, -a).at(*(p + d * (L - 0.07))), col, col, wear=0)
@model('bk41:quiver', ground=False)
def _(m):   # a leather quiver across the back, seven arrows over the shoulder
    g = Model('x', ground=False); P = [(-0.0, -0.30, 0.05), (0, 0.18, 0.06)]
    m.add(tube(P, [0.062, 0.085], 8, True), 0x8a4a2a, 0x54281a, gr=0.2, wear=0.7)
    for y, r in ((-0.27, .072), (-0.06, .082), (0.16, .094)): m.add(tube([(0, y - 0.018, 0.055), (0, y + 0.018, 0.055)], r, 8), GD, GD2, spec=0.4)
    m.add(tamga(0.17, 0.011).at(0, 0.05, 0.145), GD, GD2); arrows(m, 0, 0.17, 7, 0xe8e0cc); [m.add(prism([(-0.024, 0), (0, 0.022), (0.024, 0), (0.024, 0.085), (-0.024, 0.085)], 0.014, 0).at(x, 0.36, 0.075), 0xd03a34, 0x8a2020, wear=0) for x in (-0.05, 0.045)]
def shieldm(m, R, c, c2, field):
    m.add(lathe([(0.004, 0.075), (R * .3, 0.07), (R * .75, 0.045), (R * .97, 0.01), (R * .97, -0.01), (0.004, 0.02)], 18).rot(PI / 2, 0, 0), c, c2, gr=0.15, wear=0.5); m.add(torus(R * .97, 0.02, 18, 5), GD, GD2, spec=0.4)
    m.add(lathe([(0.004, 0.13), (R * .16, 0.115), (R * .24, 0.07)], 10).rot(PI / 2, 0, 0), GD, GD2, spec=0.5); field(m)
@model('bk41:shield', ground=False)
def _(m):   # a round felt shield with a sun of eight rays
    def f(m): [m.add(prism([(-0.018, 0), (0.018, 0), (0.006, 0.10), (-0.006, 0.10)], 0.016, 0).at(0, 0.055, 0.066).rot(0, 0, k * PI / 4), GD, GD2, wear=0) for k in range(8)]
    shieldm(m, 0.205, 0xb83434, 0x7a2024, f)
@model('bk41:oval', ground=False)
def _(m):   # a tall oval shield of hide
    m.add(lathe([(0.004, 0.06), (0.10, 0.052), (0.165, 0.01), (0.165, -0.008), (0.004, 0.012)], 16).rot(PI / 2, 0, 0).sc(1, 1.62, 1), 0xd8b880, 0x9a7848, wear=0.4); m.add(torus(0.165, 0.016, 18, 5).sc(1, 1.62, 1), 0x6a3a24, 0x42241a)
    m.add(tube([(0, -0.27, 0.055), (0, 0.27, 0.055)], 0.016, 5, True), 0x5a3422, 0x3a2016); [m.add(prism([(-0.05, 0), (0, 0.045), (0.05, 0), (0, -0.045)], 0.014, 0).at(0, y, 0.062), 0x3a5a9a if y else 0xc83a30, 0x2a3a6a, wear=0) for y in (-0.14, 0, 0.14)]
@model('bk41:drum', ground=False)
def _(m):   # the shaman's drum
    m.add(tube([(math.cos(a) * 0.2, math.sin(a) * 0.2, 0.035) for a in np.linspace(0, 2 * PI, 19)], 0.03, 5, False), 0x8a4a2a, 0x54281a); m.add(lathe([(0.004, 0.05), (0.195, 0.045)], 18).rot(PI / 2, 0, 0), 0xe8d4a4, 0xb89a68, wear=0.2)
    m.add(tamga(0.42, 0.016).at(0, 0, 0.058), 0xb03030, 0x7a2020, wear=0); [m.add(prism([(-0.02, 0), (0.02, 0), (0.028, -0.13), (-0.028, -0.13)], 0.012, 0).at(math.sin(a) * 0.2, -math.cos(a) * 0.2, 0.05).rot(0, 0, 0), c, c, wear=0) for a, c in ((-0.6, 0x3a7a9a), (0, 0xd8a840), (0.6, 0xb03030))]
@model('bk41:pack', ground=False)
def _(m):   # a traveller's pack with a rolled felt on top
    m.add(cube(0.27, 0.27, 0.13, 0.05, 2, 9).at(0, -0.06, 0.06), 0x8a6238, 0x553a22, gr=0.2, wear=0.7); m.add(cube(0.285, 0.12, 0.145, 0.04, 2, 9).at(0, 0.05, 0.065), 0xa87a46, 0x6a4a2a, wear=0.7)
    m.log((-0.19, 0.165, 0.055), (0.19, 0.165, 0.055), 0.058, 0xb8423a, 0x7a2824, 0xe8c078, 1, 8, 0.02); [m.add(tube([(x, 0.225, 0.055), (x, 0.17, 0.125), (x, -0.16, 0.135)], 0.013, 4), 0x4a2c1c, 0x2e1a12) for x in (-0.08, 0.08)]; m.add(cube(0.05, 0.045, 0.02, 0).at(-0.08, 0.0, 0.147), GD, GD2, wear=0); m.add(cube(0.05, 0.045, 0.02, 0).at(0.08, 0.0, 0.147), GD, GD2, wear=0)
@model('bk41:blades', ground=False)
def _(m):   # two short swords crossed, hilts over the shoulders
    for s in (-1, 1):
        a = s * 0.62; f = lambda y, z=0.05 + 0.02 * s: (math.sin(a) * y, math.cos(a) * y - 0.02, z)
        m.add(tube([f(-0.3), f(0.17)], [0.022, 0.034], 5, True), 0x3a2a34, 0x221820); m.add(tube([f(0.17), f(0.20)], 0.055, 6, True), GD, GD2, spec=0.4); m.add(tube([f(0.2), f(0.33)], 0.019, 5, True), 0x9a3030, 0x5a1c1c); m.add(sphere(0.028, 1).at(*f(0.345)), GD, GD2); [m.add(tube([f(y), f(y + .03)], 0.036, 5, True), GD2, 0x7a5020) for y in (-0.26, -0.02)]
@model('bk41:axe', ground=False)
def _(m):   # a long axe across the back
    a = 0.5; f = lambda y: (math.sin(a) * y, math.cos(a) * y, 0.05); m.add(tube([f(-0.36), f(0.40)], 0.02, 6, True), 0x8a5a34, 0x54341e); m.add(prism([(0, -0.05), (0.09, -0.12), (0.15, -0.02), (0.13, 0.10), (0, 0.05)], 0.03, 0.004, 1).rot(0, 0, -a).at(*f(0.30)), 0xc8ccd8, 0x7a8094, spec=0.5); m.add(tube([f(0.24), f(0.36)], 0.034, 6, True), GD, GD2)
