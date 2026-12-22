"""V37: inside the great tent, the picture of YURT, GÖREVLER, YOLDAŞLAR, KÜNYE and CANLI YARIŞ: lattice wall, painted poles running up to
the open ring with the night in it, a hearth, the family's chests under folded quilts, and the old storyteller with a kopuz on the knee.
Drawn by art/scenes.py yurt (then --cut / --pack as every other backdrop). ASSET SLOT (tent): one function per thing, yurt() places them"""
import math, random
import scenes as S
from scenes import *
import oba as O
R, WH, RING, RZ = 3.35, 1.55, 0.62, 3.05
def pt(a, r, z): return (r * math.cos(a), r * math.sin(a), z)
def flame(x, y, z, h, r, c, e, seed, lean=0.0):
    rd = random.Random(seed); f = rd.uniform(0, 6); P = lambda u, v: (x + lean * v * v + 0.10 * h * v * math.sin(v * 5 + f) + r * math.sin(math.pi * min(1, v * 1.02) ** 0.62) * math.cos(2 * PI * u), y + r * math.sin(math.pi * min(1, v * 1.02) ** 0.62) * math.sin(2 * PI * u), z + h * v)
    return grid(P, mat(c, em=e), 12, 14)
def shell():
    A0, A1 = math.radians(-52), math.radians(232); felt = mat(0xcdbb9c, 1, c2=0x8f7a60, sc=4, bump=0.5); red = mat(0x9a3226, 0.7, c2=0x6a1e1c, sc=9); wd = WOOD(0x8a5830, 0x5a3418); gd = mat(0xdca84c, 0.4, metal=0.6)
    grid(lambda u, v: pt(A0 + (A1 - A0) * u, R + 0.05, WH * v), felt, 90, 4)
    grid(lambda u, v: pt(A0 + (A1 - A0) * u, R + 0.1 - (R + 0.1 - RING) * v, WH + (RZ - WH) * (v ** 0.86) + 0.03), felt, 90, 14)
    n = 40; B0, B1 = math.radians(-26), math.radians(206)
    for i in range(n):   # the lattice: two families of slats
        a = B0 + (B1 - B0) * i / n; d = 0.42
        for s in (1, -1): tube([pt(a + s * d * k / 5, R - 0.02 - (0.02 if s > 0 else 0), WH * k / 5) for k in range(6)], 0.021, wd, 5)
    m = 30
    for i in range(m + 1):   # the poles, painted
        a = B0 + (B1 - B0) * i / m; P = [pt(a, R - 0.02 - (R - RING - 0.02) * v, WH + (RZ - WH) * v ** 0.86 - 0.03) for v in (0, 0.08, 0.3, 0.6, 1)]; tube(P, 0.03, red, 6); tube([P[0], P[1]], 0.036, gd, 6)
    def bnd(bm, n=110, rep=32):   # the woven band, only as far round as the wall goes
        uv = bm.loops.layers.uv.new('u'); V = [[bm.verts.new(pt(A0 + (A1 - A0) * i / n, R - 0.07, z)) for i in range(n + 1)] for z in (WH - 0.16, WH + 0.06)]
        for i in range(n):
            q = bm.faces.new((V[0][i + 1], V[0][i], V[1][i], V[1][i + 1]))
            for l, (a, b) in zip(q.loops, ((i + 1, 0), (i, 0), (i, 1), (i + 1, 1))): l[uv].uv = (a / n * rep, b)
    obj(mesh(bnd), O.cloth('b1', O.horns(1, 0x7a2028, 0xecd094, 0x1f3454)), smooth=True)
    for q in range(16):   # tassels under the band
        a = A0 + (A1 - A0) * (q + 0.5) / 16; x, y, z = pt(a, R - 0.1, WH - 0.2); lathe(x, y, z - 0.16, [(0.0, 0), (0.035, 0.02), (0.022, 0.12), (0.012, 0.16)], mat([0xc8482e, 0xe0b050, 0x2c5a86][q % 3], 1), 8)
    bpy.ops.mesh.primitive_torus_add(major_radius=RING, minor_radius=0.075, location=(0, 0, RZ), major_segments=48); bpy.context.object.data.materials.append(red)
    bpy.ops.mesh.primitive_torus_add(major_radius=RING - 0.07, minor_radius=0.022, location=(0, 0, RZ - 0.03), major_segments=48); bpy.context.object.data.materials.append(gd)
    for q in range(3):
        for s in (0, PI / 2): o = (q - 1) * 0.16; c_, s_ = math.cos(s), math.sin(s); tube([(c_ * -RING - s_ * o, s_ * -RING + c_ * o, RZ), (-s_ * o, c_ * o, RZ + 0.22), (c_ * RING - s_ * o, s_ * RING + c_ * o, RZ)], 0.022, red, 6)
    box(0, 0, 9, 9, 9, 0.02, mat(0x16245c, em=1.1)); rd = random.Random(5)
    for i in range(70): ball(rd.uniform(-1.9, 1.9), rd.uniform(-0.2, 4.6), 8.8, rd.choice([0.018, 0.024, 0.036]), mat(0xdfe8ff, em=7), n=5)
    ball(0.42, 2.3, 8.4, 0.26, mat(0xfff0cc, em=3.2), n=18)
def drapes():   # the door's curtains, drawn aside: the frame of the picture
    for s in (-1, 1):
        ed = lambda v: 0.66 + 0.40 * (1 - (1 - v) ** 2.2)
        def P(u, v): e = ed(v); return (s * (e + u * (1.5 - e)), -3.4 + 0.045 * math.sin(u * 17 + v * 3) * (0.4 + v), 2.02 - 1.45 * v)
        grid(P, mat(0x8a2e26, 1, c2=0x54181c, sc=7, bump=0.5), 60, 30); grid(lambda u, v: (P(0, v)[0] + s * (0.028 * u - 0.008), P(0, v)[1] - 0.03, P(0, v)[2]), mat(0xd8a24a, 0.7), 2, 30)
def floor():
    grid(lambda u, v: (-5 + 10 * u, -5 + 9 * v, 0.02 * math.sin(u * 40) * math.sin(v * 33)), mat(0x5a4636, 1, c2=0x3a2c26, sc=5, bump=0.6), 40, 40)
    O.quad([(-2.5, -2.6, 0.03), (2.5, -2.6, 0.03), (2.3, 1.5, 0.03), (-2.3, 1.5, 0.03)], O.cloth('kilim', O.kilim(), bump=0.5), 50, 40, lambda a, b: (0, 0, 0.012 * math.sin(a * 19 + b * 6) * math.sin(b * 15)))
def hang(a, w, z0, z1, A, seed=0):   # a woven cloth on the wall, along the curve
    d = w / R
    P = [pt(a + d / 2, R - 0.12, z0), pt(a - d / 2, R - 0.12, z0), pt(a - d / 2, R - 0.12, z1), pt(a + d / 2, R - 0.12, z1)]; O.quad(P, O.cloth('hang%d' % seed, A), 20, 10, lambda u, v: (0, 0.02 * math.sin(u * 13 + seed), 0))
    p, q = pt(a + d / 2 + 0.03, R - 0.14, z1), pt(a - d / 2 - 0.03, R - 0.14, z1); tube([p, q], 0.018, WOOD(0x5a3418), 6); [ball(*k, 0.035, mat(0xdca84c, 0.4, metal=0.6), n=8) for k in (p, q)]
def store():   # painted chests under folded quilts
    gd = mat(0xdca84c, 0.4, metal=0.6)
    for x, c, w in ((-0.62, 0x8a2e26, 1.15), (0.62, 0x24507a, 1.15)):
        box(x, 2.42, 0.3, w, 0.5, 0.52, WOOD(c, c - 0x101008 if c > 0x101008 else c), bev=0.03)
        for k in (-0.5, 0.5): box(x + k * w * 0.96, 2.16, 0.3, 0.07, 0.03, 0.52, gd, bev=0.01)
        box(x, 2.16, 0.53, w, 0.03, 0.05, gd, bev=0.01); box(x, 2.16, 0.07, w, 0.03, 0.05, gd, bev=0.01)
        for k in (-0.24, 0.24): cyl(x + k, 2.155, 0.3, 0.13, 0.03, gd, rot=(PI / 2, 0, 0)); cyl(x + k, 2.14, 0.3, 0.085, 0.03, mat(0xe8d8b0, 0.8), rot=(PI / 2, 0, 0)); cyl(x + k, 2.125, 0.3, 0.04, 0.03, gd, rot=(PI / 2, 0, 0))
    z = 0.6
    for i, (c, w) in enumerate([(0xc8482e, 2.3), (0x2f5f8a, 2.2), (0xe0b050, 2.24), (0x7a2a4a, 2.1), (0xd8cdb4, 2.05)]): h = 0.12; box(0.03 * (-1) ** i, 2.42, z + h / 2, w, 0.46, h, mat(c, 1, c2=c - 0x100808 if c > 0x181010 else c, sc=7), bev=0.055); z += h
    for x in (-0.72, 0.72): lathe(x, 2.36, z + 0.0, [(0, 0), (0.24, 0.03), (0.27, 0.09), (0.2, 0.15), (0, 0.17)], mat(0x9a3226 if x < 0 else 0x24507a, 1), 18)
def hearth():
    rd = random.Random(4)
    for i in range(14): a = 2 * PI * i / 14; rock(0.62 * math.cos(a), 0.05 + 0.5 * math.sin(a), 0.08, rd.uniform(0.11, 0.15), STONE(0x8a8290, 0x4a4452), s=(1.15, 0.9, 0.85), seed=60 + i)
    ball(0, 0.05, 0.03, 0.5, mat(0x1c1618, 1), (1, 0.8, 0.1), 14); ball(0, 0.05, 0.06, 0.34, mat(0xff5a18, em=2.2), (1, 0.8, 0.2), 12); ch = WOOD(0x3e2820, 0x161012)
    for i in range(7): a = i * 2 * PI / 7 + 0.3; tube([(0.52 * math.cos(a), 0.05 + 0.42 * math.sin(a), 0.07), (0.05 * math.cos(a), 0.05 + 0.05 * math.sin(a), 0.36)], 0.05, ch, 8)
    for i, (x, h, r, l) in enumerate([(-0.2, 0.52, 0.105, -0.05), (0.19, 0.56, 0.11, 0.06), (0.0, 0.8, 0.15, 0.0), (-0.09, 0.62, 0.11, -0.03), (0.1, 0.66, 0.11, 0.04)]): flame(x, 0.02, 0.1, h, r, 0xff6a1c, 1.0, i, l); flame(x * 0.92, -0.1, 0.1, h * 0.66, r * 0.66, 0xffb83c, 1.1, i, l * 0.7)
    flame(0, -0.17, 0.1, 0.36, 0.075, 0xfff0b0, 1.2, 9)
    ir = mat(0x2c2830, 0.55, metal=0.7)
    for a in (0.6, 2.5, -1.62 + 0.0): tube([(0.78 * math.cos(a), 0.12 + 0.62 * math.sin(a) * (1 if a > 0 else 0.0) + (0.5 if a < 0 else 0), 0), (0, 0.12, 1.62)], 0.022, ir, 6)
    tube([(0, 0.12, 1.6), (0, 0.12, 1.24)], 0.01, ir, 5); lathe(0, 0.12, 0.86, [(0, 0), (0.17, 0.02), (0.27, 0.12), (0.28, 0.22), (0.22, 0.3), (0.25, 0.33), (0.2, 0.32)], mat(0x3a3438, 0.45, metal=0.8, c2=0x1c181c), 24); tube([(-0.24, 0.12, 1.17), (-0.16, 0.12, 1.3), (0, 0.12, 1.35), (0.16, 0.12, 1.3), (0.24, 0.12, 1.17)], 0.012, ir, 6)
def cushion(x, y, c, r=0.5): lathe(x, y, 0.03, [(0, 0), (r * 0.94, 0.01), (r, 0.07), (r * 0.92, 0.13), (0, 0.15)], mat(c, 1, c2=c - 0x101008, sc=6), 26); bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.97, minor_radius=0.018, location=(x, y, 0.1)); bpy.context.object.data.materials.append(mat(0xe0b050, 0.8))
def elder(x, y, rot):   # sits with crossed legs, white beard, a hat with a fur rim, the kopuz on the knee
    c, s = math.cos(rot), math.sin(rot); T = lambda u, d, z: (x + u * c - d * s, y + u * s + d * c, z); robe = mat(0x274a78, 1, c2=0x182f54, sc=7, bump=0.5); trim = mat(0xd8a24a, 0.7); inn = mat(0x8e2c26, 1, c2=0x641c1c); sk = mat(0xc08a62, 0.8, c2=0xa87250); fur = mat(0x4a3428, 1, c2=0x2a1c18, sc=22, bump=1.0); wh = mat(0xe8e4dc, 1, c2=0xbcb8b4, sc=16, bump=0.8)
    cushion(x, y, 0x8a2e26, 0.56)
    for k in (-1, 1): tube([T(k * 0.2, 0.05, 0.3), T(k * 0.44, -0.12, 0.29), T(k * 0.3, -0.34, 0.24), T(-k * 0.08, -0.4, 0.22)], 0.135, robe, 12); ball(*T(k * 0.45, -0.13, 0.29), 0.15, robe, n=14); ball(*T(-k * 0.16, -0.42, 0.21), 0.085, mat(0x4a2a1c, 0.9), (1.4, 1, 0.8), 10)
    lathe(*T(0, 0.04, 0.18), [(0.36, 0), (0.33, 0.12), (0.28, 0.3), (0.29, 0.5), (0.27, 0.64), (0.15, 0.74), (0.09, 0.78)], robe, 26); lathe(*T(0, 0.04, 0.44), [(0.295, 0), (0.31, 0.04), (0.295, 0.08)], trim, 26)
    O.quad([T(-0.075, -0.262, 0.52), T(0.075, -0.262, 0.52), T(0.12, -0.215, 0.86), T(-0.12, -0.215, 0.86)], inn, 3, 4)
    for k in (-1, 1): tube([T(k * 0.12, -0.235, 0.88), T(k * 0.09, -0.275, 0.7), T(k * 0.075, -0.3, 0.5)], 0.02, trim, 6)
    ball(*T(0, 0.02, 1.07), 0.155, sk, (0.95, 1, 1.12), 18); ball(*T(0, -0.14, 1.06), 0.03, sk, (0.9, 1.3, 1.3), 10)
    for k in (-1, 1): ball(*T(k * 0.056, -0.125, 1.095), 0.016, mat(0x120c0c, 0.3), n=8); tube([T(k * 0.028, -0.148, 1.13), T(k * 0.07, -0.142, 1.142), T(k * 0.11, -0.11, 1.12)], 0.017, wh, 6); tube([T(0, -0.155, 1.03), T(k * 0.06, -0.15, 1.01), T(k * 0.12, -0.13, 0.95)], 0.024, wh, 7); ball(*T(k * 0.15, 0.02, 1.07), 0.035, sk, n=8)
    lathe(*T(0, -0.09, 0.66), [(0.0, 0.0), (0.05, 0.07), (0.095, 0.17), (0.13, 0.28), (0.12, 0.36), (0.05, 0.4)], wh, 16)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.155, minor_radius=0.058, location=T(0, 0.02, 1.2)); bpy.context.object.data.materials.append(fur); lathe(*T(0, 0.03, 1.2), [(0.16, 0), (0.15, 0.1), (0.09, 0.24), (0.03, 0.31), (0, 0.32)], inn, 20); ball(*T(0, 0.03, 1.53), 0.03, mat(0xdca84c, 0.4, metal=0.6), n=9)
    # the kopuz: a pear of wood across the lap, its neck up to the left shoulder
    a, b = Vector(T(0.22, -0.4, 0.42)), Vector(T(-0.62, -0.34, 0.98)); d = (b - a).normalized(); q = Vector((0, 0, 1)).rotation_difference(d).to_euler(); wd = WOOD(0xa05c2a, 0x6a3416)
    lathe(*a, [(0, -0.16), (0.1, -0.14), (0.15, -0.04), (0.14, 0.06), (0.08, 0.17), (0.035, 0.24)], wd, 20, rot=tuple(q)); tube([tuple(a + d * 0.2), tuple(b)], 0.024, WOOD(0x5a3018), 8); ball(*b, 0.045, wd, n=9); tube([tuple(a + Vector(T(0, -0.1, 0)) - Vector(T(0, 0, 0))), tuple(b + Vector((0, 0, 0.02)))], 0.005, mat(0xf0e4c8), 4)
    for k in (0.02, 0.07): tube([tuple(b + Vector((0, -0.05, k - 0.05))), tuple(b + Vector((0.0, 0.05, k - 0.05)))], 0.01, wd, 5)
    h1, h2 = a + Vector((0, 0, 0.09)) + (Vector(T(0, -0.13, 0)) - Vector(T(0, 0, 0))), a + d * 0.66
    for k, h in ((1, h1), (-1, h2)): e = Vector(T(k * 0.44, -0.12, 0.6)); tube([T(k * 0.27, 0.03, 0.83), tuple(e), tuple(e.lerp(h, 0.82))], 0.088, robe, 12); bpy.ops.mesh.primitive_torus_add(major_radius=0.07, minor_radius=0.022, location=tuple(e.lerp(h, 0.8)), rotation=tuple((h - e).to_track_quat('Z', 'Y').to_euler())); bpy.context.object.data.materials.append(trim); ball(*h, 0.06, sk, n=12)
def low(x, y):   # a low round table with cups and bread
    wd = WOOD(0x7a4a28, 0x4a2a16); cyl(x, y, 0.3, 0.4, 0.05, wd, n=28); [cyl(x + 0.24 * math.cos(a), y + 0.24 * math.sin(a), 0.16, 0.035, 0.26, wd, n=8) for a in (0.7, 2.4, 3.9, 5.5)]
    for i, (u, v, c) in enumerate([(-0.2, -0.12, 0xe8e0cc), (0.05, -0.2, 0x2f5f8a), (0.22, 0.02, 0xe8e0cc)]): lathe(x + u, y + v, 0.33, [(0.03, 0), (0.055, 0.03), (0.075, 0.08), (0.068, 0.08), (0.05, 0.04)], mat(c, 0.4), 14)
    ball(x - 0.06, y + 0.1, 0.36, 0.12, mat(0xc8883c, 0.8, c2=0xa8641e), (1.2, 1, 0.5), 14)
def stand(x, y, a):   # arms at rest: a shield, a bow and a quiver
    O.rack(x, y, a)
def yurt():
    MATS.clear(); O.MATS.clear(); S.MATS.clear()
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value = hexc(0x28305c); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    shell(); drapes(); floor(); store(); hearth(); elder(1.14, -0.12, math.radians(-16)); stand(-1.12, 1.45, math.radians(16)); low(-1.02, -0.5); cushion(-1.3, 0.3, 0x24507a, 0.36)
    hang(math.radians(90), 2.3, 1.2 - 0.02, 1.5, O.horns(8, 0x24406a, 0xe6c88a, 0x7a2028), 1); hang(math.radians(40), 1.3, 0.35, 1.36, O.kilim(), 2); hang(math.radians(140), 1.3, 0.35, 1.36, O.kilim(), 3)
    for x, y in ((-1.05, 1.95), (1.15, 2.0)): tube([(x, y, 0), (x, y, 1.25)], 0.022, mat(0x2c2830, 0.5, metal=0.8), 6); lantern(x, y, 1.36, 0xffb865, 0.5, 12)
    lamp(0, -0.35, 0.55, 60, 0xffa468, 0.22); lamp(0, -0.2, 1.75, 34, 0xffbe88, 0.5); area((0.3, 0.2, 5.5), (0, 0.6, 0), 420, 0x86a0ff, 0.9); area((0, -4.4, 3.0), (0, 1, 1.0), 85, 0x7088e0, 3)
    for q in (-1, 1): lamp(q * 0.55, -3.75, 1.5, 3.2, 0xffa468, 0.2)
    cam((0.14, -5.3, 1.18), (0.14, 1.2, 1.5), 34)

def oba():   # the camp from the horses' side: the page of the companions and of the race with friends
    MATS.clear(); O.MATS.clear(); S.MATS.clear(); O.FL.clear(); O.NL.clear(); w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs[0].default_value = hexc(0x3a4690); w.inputs[1].default_value = 0.4
    O.oba(); sky([(0, 0x6a4a7c), (0.12, 0x4a3c78), (0.3, 0x2c2c64), (0.6, 0x161a44), (1, 0x0c1030)], 236, -16, 130, 560); rd = random.Random(2)
    for i in range(120): ball(rd.uniform(-150, 150), 228, 22 + 96 * rd.random() ** 0.8, rd.choice([0.19, 0.19, 0.32]), mat(rd.choice([0xfff4d8, 0xcfe0ff, 0xffd8a0]), em=5), n=4)
    ball(26, 222, 58, 7.2, mat(0xfff0cc, em=1.6), n=24)
    for i, (x, y) in enumerate([(-6.6, 13), (-8.2, 15), (-9.6, 12), (-7.4, 17.5), (-11, 15), (-10, 19), (-12.6, 18), (-5.6, 18), (12, 20), (14, 23)]): O.pine(x, y, -0.05, rd.uniform(2.6, 4.2), 40 + i)
    x0, y0 = O.FIRE; o = [(-0.13, 0.36, 0.07, -0.03), (0.12, 0.38, 0.07, 0.04), (0.0, 0.62, 0.1, 0.0), (-0.06, 0.46, 0.075, -0.02)]
    for i, (x, h, r_, l) in enumerate(o): flame(x0 + x, y0, 0.06, h, r_, 0xff6a1c, 1.0, i, l); flame(x0 + x * 0.9, y0 - 0.08, 0.06, h * 0.64, r_ * 0.64, 0xffb83c, 1.1, i, l * 0.7)
    flame(x0, y0 - 0.12, 0.06, 0.26, 0.05, 0xfff0b0, 1.2, 9)
    for m in bpy.data.materials:
        if 'em' in m: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = min(m['em'], 1.15)
    for q in O.FL: q.data.energy *= 0.62
    cam((0.55, -3.9, 1.05), (-0.35, 4, 1.42), 30)
