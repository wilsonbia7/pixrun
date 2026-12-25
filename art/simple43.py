"""V43: the barriers again, plain. One big body per barrier, in the lightest or darkest tone its road does not have, one emblem at most, and a wide
crimson cloth with a toothed hem on the edge that hurts: on top = jump, hanging = slide. Same names and the same boxes as the ones they replace.
ASSET SLOT (barriers): 'ob:<kind>' for every land, low x -1.16 .. 1.16, top 1.0 .. 1.06; high: nothing under 1.28 between |x| < 0.95"""
from blocks import *
MODELS = {}; model = reg(MODELS)
CR1, CR2, GO, GO2, BN, BN2 = 0xd8242c, 0x96141f, 0xffc850, 0xb87a24, 0xf0e4cc, 0xb8a484
# body, its shade, second material, its shade, cloth, its shade
L43 = [(0xa8643a, 0x6a3a22, 0x7c84a0, 0x4a5070, 0x2f6fa8, 0x1c4470), (0xa07a4a, 0x5e4428, 0xa8b088, 0x66704e, 0x8a4aa0, 0x532a68), (0xc07a3c, 0x7a4622, 0xb8a8b8, 0x746478, 0x2a8a8a, 0x175458),
       (0x9a7ad0, 0x5a4090, 0x6a5298, 0x3c2c64, 0xe08a30, 0x98521a), (0x7a6a78, 0x443a48, 0xa89098, 0x64505c, 0xe8902c, 0x9a4e14), (0x8a7490, 0x4e3e58, 0xb0a0b8, 0x6c5c78, 0x4a9a8a, 0x285850),
       (0x9a6442, 0x5e3a28, 0x5a94cc, 0x2f5a94, 0x2f62b0, 0x1c3a74), (0x8a5434, 0x54301e, 0xa8683c, 0x6a3c24, 0x1f8a9a, 0x125460), (0x7a6ab0, 0x443a74, 0x565c98, 0x30345e, 0xe8b040, 0x9c6c1c)]
def teeth(m, w, y, z, h, n=6, back=False):   # the hem: big teeth, nothing finer
    a = w / n
    for i in range(n): x = -w / 2 + (i + 0.5) * a; m.add(prism([(-a / 2, 0.02), (a / 2, 0.02), (a / 2, -h * 0.35), (0, -h), (-a / 2, -h * 0.35)], 0.045, 0.01, 1).at(x, y, z), CR1, CR2, gr=0.08, wear=0.15)
    m.add(cube(w + 0.02, 0.05, 0.05, 0.012).at(0, y - 0.005, z + 0.022), GO, GO2, gr=0.05, spec=0.4, wear=0.3)
def saddle(m, w=2.3, y=1.0, d=0.6, h=0.3, z=0.0, n=5):   # over the top: jump
    m.add(cube(w, 0.08, d + 0.1, 0.03).at(0, y, z), CR1, CR2, gr=0.08, wear=0.3); teeth(m, w, y, z + d / 2 + 0.05, h, n)
def bones_x(m, x, y, z, s=1.0): pass
def emblem(m, y, z, s=0.62, c=GO, c2=GO2): m.add(tamga(s, 0.05).at(0, y, z), c, c2, spec=0.4, wear=0.3)
def feet(m, th, X=(-0.95, 0.95), z=0.36):   # two calm stones where it stands, nothing else
    c, c2 = L43[th][2:4]
    for i, x in enumerate(X): m.add(rock(0.3, 0.16, 0.24, 7 * th + i, 6, 1).at(x, 0.03, z), c, c2, gr=0.1, wear=0.6)
# ---- to jump over
def trunk(m, th, c=None, c2=None, end=0xf0c888, r=0.45, bands=True):
    a, b = L43[th][:2]; c, c2 = c or a, c2 or b
    m.add(tube(line((-1.16, 0.49, 0), (1.16, 0.49, 0), 6), r, 16, False, prof=lambda t, A: 1 + 0.03 * np.sin(A * 6)), c, c2, gr=0.14, f=(1.5, 6, 6), wear=0.7)
    for s in (-1, 1):
        for q, col in ((0.98, c2), (0.84, end), (0.5, mix(end, c, .45)), (0.26, end)): m.add(lathe([(0.0, 0.0), (r * q, 0.0), (r * q, -0.03)], 16).rot(0, 0, -s * PI / 2).at(s * (1.165 + (1 - q) * 0.02), 0.49, 0), col, None, gr=0.03, wear=0)
    for x in (-0.8, 0.8): m.add(cube(0.24, 0.24, 1.0, 0.04).at(x, 0.1, 0), c2, mix(c2, 0x140c10, .4), gr=0.1, wear=0.6)
    if bands: [m.add(torus(r + 0.02, 0.05, 20, 6).rot(0, PI / 2, 0).at(x, 0.49, 0), GO, GO2, spec=0.4, wear=0.3) for x in (-0.98, 0.98)]
    saddle(m, 1.7, 0.97, 0.52, 0.3, 0, 5)
def stone(m, th, em=True, c=None, c2=None):
    a, b = L43[th][2:4]; c, c2 = c or a, c2 or b
    m.add(cube(2.32, 0.24, 0.84, 0.06).at(0, 0.12, 0), mix(c, c2, .5), c2, gr=0.08, wear=0.8); m.add(cube(2.16, 0.78, 0.62, 0.09).at(0, 0.6, 0), c, c2, gr=0.08, f=(1.2, 1.2, 1.2), wear=1)
    if em: emblem(m, 0.45, 0.32, 0.5)
    saddle(m, 2.24, 1.0, 0.64)
def fence(m, th, c=None, c2=None):
    a, b = L43[th][:2]; c, c2 = c or a, c2 or b; q = rs(th)
    for x in (-0.98, 0.98): m.add(cube(0.26, 1.0, 0.3, 0.05).at(x, 0.5, 0), c2, mix(c2, 0x140c10, .35), gr=0.1, wear=0.8); m.add(cube(0.24, 0.14, 0.8, 0.04).at(x, 0.07, 0), c2, mix(c2, 0x140c10, .35), gr=0.1, wear=0.8)
    for y, r in ((0.28, 0.012), (0.63, -0.014)): m.add(cube(2.3, 0.28, 0.13, 0.03).rot(0, 0, r).at(0, y, 0.16), c, c2, gr=0.12, f=(1, 7, 7), wear=0.9)
    saddle(m, 2.24, 1.0, 0.36)
def crate(m, th):   # one big chest-like case with iron corners
    c, c2 = L43[th][:2]; I = 0x4a4660
    m.add(cube(2.1, 0.9, 0.7, 0.05).at(0, 0.5, 0), c, c2, gr=0.1, f=(1, 6, 6), wear=0.8)
    for x in (-0.94, 0.0, 0.94): m.add(cube(0.2, 0.94, 0.78, 0.03).at(x, 0.5, 0), I, 0x2a2638, gr=0.06, spec=0.3, wear=0.8)
    for x in (-0.94, 0.94): m.add(rock(0.2, 0.12, 0.4, 3, 6, 1).at(x, 0.02, 0), I, 0x2a2638)
    saddle(m, 2.18, 1.0, 0.72)
def boulder(m, th):
    c, c2 = L43[th][2:4]; m.add(rock(1.18, 0.58, 0.55, 11 + th, 10, 2, 0.02).at(0, 0.5, 0), c, c2, gr=0.08, wear=1); m.add(cube(1.9, 0.24, 0.5, 0.06).at(0, 0.88, 0), c, c2, gr=0.08, wear=1); saddle(m, 2.0, 1.0, 0.54, 0.3, 0, 5)
def skull(m, th):   # one big skull between two crossed thigh bones
    g = remesh([sphere(0.52, 3).sc(1.05, 0.9, 0.85).at(0, 0.56, -0.02), cube(0.6, 0.4, 0.5, 0.1).at(0, 0.2, 0.14)], 0.06, 3, 600); m.add(g, BN, BN2, gr=0.06, wear=0.8)
    for s in (-1, 1): m.add(sphere(0.17, 2).sc(1, 1.1, 0.6).at(s * 0.21, 0.52, 0.4), 0x241420, 0x241420, wear=0); m.add(cube(0.03, 0.2, 0.05, 0.0).at(s * 0.1, 0.1, 0.41), 0x5a4038, None, wear=0)
    m.add(prism([(-0.07, 0), (0.07, 0), (0, 0.14)], 0.08, 0.01, 1).at(0, 0.27, 0.42), 0x241420, None, wear=0)
    for s in (-1, 1): m.add(tube([(s * 1.05, 0.2, 0.05), (s * 0.45, 0.42, 0.0)], 0.14, 9), BN, BN2, gr=0.06, wear=0.8); [m.add(sphere(0.2, 2).at(s * 1.0, y, 0.05), BN, BN2, gr=0.06, wear=0.8) for y in (0.17, 0.4)]; m.add(cube(0.2, 1.0, 0.24, 0.05).at(s * 1.04, 0.5, -0.18), L43[th][1], None, wear=0.6)
    saddle(m, 2.3, 1.02, 0.36, 0.2, -0.08)
def gear(m, th):   # a big gear lying against two stone feet
    c, c2 = 0xe0a040, 0x8a5420; g = lgear(1.14, 12, 0.3); g.V[:, 1] = np.where(g.V[:, 1] < -0.02, g.V[:, 1] * 0.0 - 0.02, g.V[:, 1] * 0.86); m.add(g.at(0, 0.06, -0.1), c, c2, gr=0.06, spec=0.4, wear=0.8)
    for x in (-0.95, 0.95): m.add(cube(0.34, 0.92, 0.5, 0.06).at(x, 0.46, -0.05), L43[th][2], L43[th][3], gr=0.08, wear=1)
    m.add(cube(1.6, 0.86, 0.14, 0.03).at(0, 0.45, -0.16), L43[th][3], mix(L43[th][3], 0x100c18, .4), wear=0.4); saddle(m, 2.26, 1.0, 0.5)
def bell(m, th):
    m.add(lathe([(0.0, 0.92), (0.3, 0.88), (0.44, 0.6), (0.52, 0.3), (0.74, 0.04), (0.7, 0.0)], 20).at(0, 0, 0), 0xe0a040, 0x8a5420, gr=0.06, spec=0.45, wear=0.8); m.add(torus(0.58, 0.05, 22, 6).rot(PI / 2).at(0, 0.24, 0), GO, GO2, spec=0.4)
    for s in (-1, 1): m.add(cube(0.24, 1.0, 0.34, 0.05).at(s * 1.02, 0.5, 0), L43[th][0], L43[th][1], gr=0.1, wear=0.8); m.add(cube(0.5, 0.16, 0.7, 0.04).at(s * 0.95, 0.08, 0), L43[th][1], None, wear=0.8)
    saddle(m, 2.3, 1.02, 0.36)
def gems(m, th, c, c2, g=None):   # five big crystals in a stone tray
    a, b = L43[th][2:4]; m.add(cube(2.3, 0.26, 0.8, 0.06).at(0, 0.13, 0), a, b, gr=0.08, wear=1)
    for i, (x, h, w, r) in enumerate(((-0.86, 0.74, 0.24, 0.16), (-0.45, 0.84, 0.28, 0.06), (0.02, 0.86, 0.32, 0), (0.48, 0.82, 0.27, -0.07), (0.88, 0.72, 0.23, -0.16))): m.add(crystal(h, w, 6, i, 0.3).rot(0, 0, r).at(x, 0.14, 0.04 * (i % 2)), c, c2, gr=0.05, wear=1, spec=0.3)
    for s in (-1, 1): m.add(cube(0.16, 0.96, 0.2, 0.04).at(s * 1.08, 0.5, -0.12), b, None, wear=0.7)
    saddle(m, 2.3, 1.02, 0.34, 0.22, -0.02)
def columns(m, th):   # broken basalt columns, one ember seam
    c, c2 = 0x5e5468, 0x342c3c
    for i, x in enumerate((-0.92, -0.46, 0, 0.46, 0.92)): m.add(lathe([(0.0, 0.94), (0.25, 0.94), (0.28, 0.9), (0.28, 0.0)], 6).at(x, 0, 0.08 * (i % 2)), mix(c, c2, 0.3 * (i % 2)), c2, gr=0.06, wear=1.2)
    m.glow(cube(2.1, 0.07, 0.5, 0.01).at(0, 0.05, 0.14), 0xffa030, 0xff6a18); saddle(m, 2.3, 1.0, 0.6)
def anvil(m, th):
    c, c2 = 0x6e6a88, 0x3a3650; m.add(cube(1.2, 0.3, 0.7, 0.05).at(0, 0.15, 0), c, c2, wear=1, spec=0.3); m.add(cube(0.66, 0.36, 0.46, 0.06).at(0, 0.44, 0), c, c2, wear=1, spec=0.3); m.add(cube(1.5, 0.34, 0.62, 0.05).at(0, 0.78, 0), c, c2, wear=1, spec=0.3)
    for s in (-1, 1): m.add(tube([(s * 0.7, 0.8, 0), (s * 1.0, 0.82, 0), (s * 1.18, 0.86, 0)], [0.2, 0.13, 0.05], 9), c, c2, wear=1, spec=0.3)
    m.glow(cube(1.0, 0.05, 0.72, 0.01).at(0, 0.32, 0), 0xffa030, 0xff6a18); saddle(m, 2.2, 1.0, 0.62)
def jars(m, th):   # three big jars on a sledge
    J = [(0xd87a40, 0x8a4422), (0x2a9aa8, 0x145a66), (0xd87a40, 0x8a4422)]
    m.add(cube(2.3, 0.16, 0.8, 0.04).at(0, 0.08, 0), L43[th][0], L43[th][1], gr=0.1, wear=0.8)
    for i, x in enumerate((-0.74, 0, 0.74)): m.add(lathe([(0.0, 0.92), (0.2, 0.92), (0.17, 0.82), (0.36, 0.62), (0.36, 0.42), (0.2, 0.14)], 16).at(x, 0, 0), *J[i], gr=0.05, spec=0.25, wear=0.6); m.add(torus(0.365, 0.03, 20, 5).rot(PI / 2).at(x, 0.52, 0), BN, BN2, wear=0)
    for s in (-1, 1): m.add(cube(0.14, 0.98, 0.2, 0.03).at(s * 1.1, 0.49, -0.1), L43[th][0], L43[th][1], wear=0.8)
    saddle(m, 2.3, 1.02, 0.34, 0.22)
def ice(m, th):
    m.add(cube(2.24, 0.98, 0.7, 0.1).at(0, 0.48, 0), 0x9ad8ff, 0x5aa0e0, gr=0.06, f=(1.4, 1.4, 1.4), spec=0.3, wear=1.2)
    for x, y, a in ((-0.6, 0.55, 0.6), (0.5, 0.42, 0.7), (0.72, 0.6, 0.6)): m.add(cube(0.07, 0.42, 0.02, 0.0).rot(0, 0, -a).at(x, y, 0.36), 0xf4fcff, None, wear=0)
    m.add(cube(2.4, 0.18, 0.95, 0.08).at(0, 0.05, 0.04), 0xf4f8ff, 0xc8dcf4, wear=0.2); saddle(m, 2.24, 1.0, 0.7)
# ---- to slide under
def posts(m, c, c2, h=2.36, w=0.24, x=1.08, cap=True, base=None):
    for s in (-1, 1):
        m.add(cube(w, h, w + 0.06, 0.05).at(s * x, h / 2, 0), c, c2, gr=0.1, f=(6, 1, 6), wear=0.9); m.add(cube(w + 0.16, 0.26, w + 0.24, 0.05).at(s * (x - 0.02), 0.13, 0), base or c2, None, wear=0.8)
        if cap: m.add(sphere(0.17, 2).at(s * x, h + 0.1, 0), GO, GO2, spec=0.45, wear=0.3)
def gate(m, th, c=None, c2=None):   # one wide cloth between two posts: the land's colour, a gold sign, a crimson hem
    a, b, s1, s2, k, k2 = L43[th]; posts(m, c or a, c2 or b, base=s2); m.add(cube(2.42, 0.2, 0.26, 0.04).at(0, 2.3, 0), c or a, c2 or b, gr=0.1, f=(1, 6, 6), wear=0.9)
    g = cloth(1.88, 0.72, 5, 3, 0.03, 1.2, 0, th); m.add(g.at(0, 2.22, 0.06), k, k2, gr=0.1, ang=70, wear=0.2); emblem(m, 2.02, 0.13, 0.36); m.add(cube(1.88, 0.34, 0.14, 0.03).at(0, 1.66, 0.06), CR1, CR2, gr=0.08, wear=0.2); teeth(m, 1.88, 1.54, 0.1, 0.25, 4)
def beam(m, th, c=None, c2=None, r=0.3):   # one thick beam on two chains, wrapped in the crimson cloth
    a, b, s1, s2, k, k2 = L43[th]; posts(m, s1, s2, 2.36, 0.26, 1.08, False, s2); m.add(cube(2.5, 0.22, 0.4, 0.05).at(0, 2.42, 0), s1, s2, gr=0.08, wear=0.9)
    for x in (-0.6, 0.6): m.add(cube(0.12, 0.5, 0.1, 0.02).at(x, 2.16, 0), 0x4a4660, 0x2a2638, spec=0.3, wear=0.6)
    m.add(tube(line((-0.94, 1.72, 0), (0.94, 1.72, 0), 5), r, 14, prof=lambda t, A: 1 + 0.03 * np.sin(A * 6)), c or a, c2 or b, gr=0.12, f=(1.4, 6, 6), wear=0.7)
    m.add(cube(1.86, 0.32, 0.68, 0.06).at(0, 1.58, 0), CR1, CR2, gr=0.08, wear=0.2); teeth(m, 1.86, 1.54, 0.36, 0.25, 4)
def lintel(m, th, c=None, c2=None, em=True, snow=False):   # a heavy stone over two pillars
    a, b, s1, s2, k, k2 = L43[th]; c, c2 = c or s1, c2 or s2; posts(m, c, c2, 1.66, 0.3, 1.06, False)
    m.add(cube(2.44, 0.78, 0.62, 0.1).at(0, 2.0, 0), c, c2, gr=0.08, f=(1.2, 1.2, 1.2), wear=1.1); em and emblem(m, 2.08, 0.32, 0.46)
    if snow: m.add(cube(2.5, 0.16, 0.7, 0.07).at(0, 2.42, 0), 0xf4f8ff, 0xc8dcf4, wear=0.2)
    m.add(cube(1.84, 0.32, 0.7, 0.05).at(0, 1.62, 0), CR1, CR2, gr=0.08, wear=0.2); teeth(m, 1.84, 1.55, 0.37, 0.26, 4)
K43 = {'palisade': (fence, 0), 'cart': (crate, 0), 'boulder': (boulder, 0), 'mosslog': (trunk, 0), 'column': (stone, 0), 'tuggate': (gate, 0), 'huntnet': (beam, 0), 'guard': (lintel, 0), 'ruinarch': (lintel, 0),
       'sw_root': (trunk, 1), 'sw_stakes': (fence, 1), 'sw_bones': (skull, 1), 'sw_vines': (gate, 1), 'sw_net': (beam, 1), 'ck_gear': (crate, 2), 'ck_rubble': (stone, 2), 'ck_bell': (bell, 2), 'ck_beam': (beam, 2), 'ck_hands': (gate, 2),
       'biocrystal': (lambda m, t: gems(m, t, 0x5ae0e8, 0x2a90c8), 3), 'relicrubble': (stone, 3), 'crystals': (lambda m, t: gems(m, t, 0xe07af0, 0x9a3ac0), 3), 'laserbar': (beam, 3), 'relicarch': (lintel, 3), 'lasergate': (gate, 3), 'crystalarch': (lambda m, t: lintel(m, t, 0xc07ae8, 0x7a3ab0), 3),
       'kd_basalt': (columns, 4), 'kd_anvil': (anvil, 4), 'kd_slag': (stone, 4), 'kd_chain': (beam, 4), 'kd_arch': (lintel, 4), 'er_bones': (skull, 5), 'er_stele': (stone, 5), 'er_cage': (fence, 5), 'er_rib': (lambda m, t: lintel(m, t, BN, BN2), 5), 'er_chainbar': (gate, 5),
       'ak_drift': (ice, 6), 'ak_sled': (crate, 6), 'ak_log': (trunk, 6), 'ak_arch': (lambda m, t: lintel(m, t, None, None, True, True), 6), 'ak_gate': (gate, 6), 'tk_jars': (jars, 7), 'tk_bundle': (lambda m, t: trunk(m, t, 0x1f8a9a, 0x125460, 0xffe0a0), 7), 'tk_wall': (stone, 7), 'tk_arch': (lintel, 7), 'tk_beam': (gate, 7),
       'yv_slab': (stone, 8), 'yv_sled': (crate, 8), 'yv_shards': (lambda m, t: gems(m, t, 0xffe088, 0xc88a30), 8), 'yv_gate': (lintel, 8), 'yv_rope': (gate, 8)}
for _k, (_f, _t) in K43.items(): (lambda k, f, t: model('ob:' + k)(lambda m: f(m, t)))(_k, _f, _t)
