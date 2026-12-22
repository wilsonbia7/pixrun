"""V37: the interface's hard parts, modelled and lit in Blender: the name PIXRUN with a sword for its I, the brass plate to press, the dark
plate, the ring, and the five signs of the foot bar. Straight view from the front, one unit = one layout unit, three pixels each.
Run: python art/ui.py [name…]  → art/out/ui/<name>_raw.png ; python3 art/ui.py --pack → scripts/v37uiart.js
ASSET SLOT (interface art): one function per piece, SIZE its width and height in layout units"""
import math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenes import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out', 'ui'); os.makedirs(OUT, exist_ok=True)
SIZE = dict(logo=(250, 92), gold=(170, 62), dark=(84, 64), red=(84, 64), ring=(56, 56), n_pazar=(40, 36), n_kahraman=(40, 36), n_oba=(40, 36), n_patron=(40, 36), n_yurt=(40, 36))
KP = 3
def metal(c, c2, rough=0.32, sc=0.12, bump=0.35, stretch=(1, 1, 1), k='m'):
    q = (k, c, c2, rough, sc, stretch)
    if q in MATS: return MATS[q]
    m = bpy.data.materials.new('metal'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Metallic'].default_value = 0.92; b.inputs['Roughness'].default_value = rough
    t = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 7; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.36; r.color_ramp.elements[0].color = hexc(c2); r.color_ramp.elements[1].position = 0.62; r.color_ramp.elements[1].color = hexc(c)
    L.new(t.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], n.inputs['Vector']); L.new(n.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs[0], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.6; L.new(n.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal']); MATS[q] = m; return m
GOLD = lambda: metal(0xf8cc70, 0xdca048, 0.30, 0.16); BRONZE = lambda: metal(0x94683a, 0x6e4a28, 0.40, 0.3); STEEL = lambda: metal(0xe6ecf8, 0xc2ccde, 0.28, 0.25, 0.15)
# here x is right, z is up, the eye looks along +y
def hide(c, c2):   # oiled leather: hardly shines
    m = mat(c, 0.6, c2=c2, sc=0.7, bump=0.9); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.12; return m
def outline(w, h, r, d, n=7, kind='notch'):   # a plate's edge pulled in by d; the corners are bitten out, like the corners of a chest's fittings
    R = max(r + d * 0.42, d * 1.5); P = []
    for sx, sz, a0 in ((1, 1, 180), (-1, 1, 270), (-1, -1, 0), (1, -1, 90)):
        cx, cz = sx * (w / 2), sz * (h / 2); a1 = math.degrees(math.asin(min(1, d / R)))
        for i in range(n + 1): a = math.radians(a0 + a1 + (90 - 2 * a1) * (1 - i / n)); P.append((cx + R * math.cos(a), cz + R * math.sin(a)))
    return P
def loft(L, m, cap=True, smooth=False):   # loops of (points, depth) joined; depth grows towards the eye
    def f(bm):
        V = [[bm.verts.new((x, -d, z)) for x, z in P] for P, d in L]
        for A, B in zip(V, V[1:]):
            for i in range(len(A)): bm.faces.new((A[i], A[(i + 1) % len(A)], B[(i + 1) % len(B)], B[i]))
        if cap: bm.faces.new(V[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj(mesh(f), m, smooth=smooth)
def stroke(P, r, m, y=0, close=False, n=8):
    if close: P = P + [P[0]]
    return tube([(x, -y, z) for x, z in P], r, m, n)
def taper(P, R, m, n=12):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 3; cu.resolution_u = n; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(P) - 1)
    for b, p, r in zip(s.bezier_points, P, R): b.co = p; b.radius = r; b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.use_fill_caps = True; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o
def rivet(x, z, r, m, y=0): return ball(x, -y, z, r, m, (1, 0.7, 1), 14)
def horn(x, z, s, m, y, w=0.9, fl=1):   # one ram's horn curl, the sign woven in every kilim
    P = []
    for i in range(26): t = i / 25; a = -0.6 + t * 4.9; q = s * (1 - 0.72 * t); P.append((x + fl * (q * math.cos(a) * 0.9 + s * 0.15), z + q * math.sin(a)))
    stroke(P, w, m, y)
def horns2(x, z, s, m, y, w=0.9):
    for q in (-1, 1):
        P = [(x, z - s * 1.3), (x + q * s * 0.10, z - s * 0.5)] + [(x + q * (s * 0.95 - s * (0.85 - 0.6 * t) * math.cos(-0.4 + 4.6 * t)), z + s * 0.28 + s * (0.85 - 0.6 * t) * math.sin(-0.4 + 4.6 * t)) for t in [i / 16 for i in range(17)]]; stroke(P, w, m, y)
def plate(w, h, face, rim, r=8, k=1):
    loft([(outline(w, h, r, 0), 0), (outline(w, h, r, 0.5), 1.2), (outline(w, h, r, 1.5), 2.2), (outline(w, h, r, 2.7), 2.2), (outline(w, h, r, 3.6), 1.0)], rim, cap=False); loft([(outline(w, h, r, 3.4), 0.6), (outline(w, h, r, 4.4), 1.0), (outline(w, h, r, 9), 1.7)], face)
def lightsUI(k=1, warm=True):
    area((-160, -230, 210), (0, 0, 0), 5200000 * k, 0xfff0d8, 170); area((190, -160, -120), (0, 0, 0), 1500000 * k, 0xffa860 if warm else 0xa8b8ff, 150); area((160, -40, 200), (0, 0, 0), 2100000 * k, 0xa8c0ff, 120)
def gold():
    w, h = 162, 54; plate(w, h, metal(0xf2c670, 0xe8b862, 0.44, 0.35, 0.45), BRONZE(), 8); e = metal(0x7a4a1e, 0x4a2810, 0.5, 0.2)
    stroke(outline(w, h, 8, 7.2), 0.42, e, 1.5, True); gd = metal(0xffe2a0, 0xf0b850, 0.24, 0.2)
    for q in (-1, 1):
        for z in (0,): horns2_side(q * (w / 2 - 19), z, 6.2, e, 1.9, 0.62, q)
        for z in (-1, 1): rivet(q * (w / 2 - 12.5), z * (h / 2 - 12.5), 1.7, gd, 2.0)
    lightsUI(0.78)
def horns2_side(x, z, s, m, y, w, q):   # the pair of horns lying on its side, opening outwards
    for k in (-1, 1):
        P = [(x - q * s * 1.5, z), (x - q * s * 0.55, z + k * s * 0.10)] + [(x + q * s * 0.22 + q * s * (0.85 - 0.6 * t) * math.sin(-0.4 + 4.6 * t), z + k * (s * 0.95 - s * (0.85 - 0.6 * t) * math.cos(-0.4 + 4.6 * t))) for t in [i / 16 for i in range(17)]]; stroke(P, w, m, y)
    ball(x - q * s * 2.1, -y, z, 1.1, m, (1, 0.6, 1), 10)
def dark(face=(0x232650, 0x191b3c), rim=None, k=0.5):
    w, h = 78, 58; plate(w, h, hide(*face), rim or BRONZE(), 6); g = GOLD(); stroke(outline(w, h, 6, 6.2), 0.28, metal(0xb88848, 0x7a5426, 0.4), 1.25, True)
    for q in (-1, 1):
        for z in (-1, 1): rivet(q * (w / 2 - 9.4), z * (h / 2 - 9.4), 1.15, g, 1.5)
    lightsUI(k)
def red(): dark((0x7c1424, 0x5c0c18), k=0.6)
def ring():
    b = BRONZE(); g = GOLD()
    for r, w, m, y in ((23.5, 2.6, b, 0), (23.5, 0.9, g, 2.2)): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=w, major_segments=72, minor_segments=14, location=(0, -y, 0), rotation=(PI / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(m); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    cyl(0, 1, 0, 23, 1.5, hide(0x232650, 0x191b3c), n=64, rot=(PI / 2, 0, 0))
    for i in range(4): a = i * PI / 2 + PI / 4; rivet(23.5 * math.cos(a), 23.5 * math.sin(a), 1.9, g, 2.4)
    lightsUI(0.55)
# ---- the name
def logo():
    from mathutils import Vector
    f = bpy.data.fonts.load(os.path.join(HERE, 'fonts', 'Almendra-Bold.ttf')); g = metal(0xffd57c, 0xf2bf66, 0.30, 0.30, 0.3); dk = mat(0x2a1210, 0.6, c2=0x160a12, sc=0.1); st = STEEL(); X = []; SZ = 72
    def glyph(ch, m, ex, bev, y, off=0.0):
        c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.font = f; c.size = SZ; c.extrude = ex; c.bevel_depth = bev; c.bevel_resolution = 1; c.offset = off; c.resolution_u = 10; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (PI / 2, 0, 0); o.location = (0, y, 0); c.materials.append(m); return o
    def wd(ch): o = glyph(ch, g, 0, 0, 0); bpy.context.view_layer.update(); b = [Vector(v).x for v in o.bound_box]; r = (min(b), max(b)); bpy.data.objects.remove(o); return r
    W = {c: wd(c) for c in 'PXRUN'}; gap, sw = 2.0, 13; seq = ['P', 'I', 'X', 'R', 'U', 'N']; tot = sum((sw if c == 'I' else W[c][1] - W[c][0]) for c in seq) + gap * 5; x = -tot / 2; bz = -21
    for c in seq:
        if c == 'I': sx = x + sw / 2; x += sw + gap; continue
        for m, ex, bev, y, off in ((dk, 2.0, 0.6, 3.4, 1.9), (g, 2.2, 1.35, 0, -0.9)): o = glyph(c, m, ex, bev, y, off); o.location.x = x - W[c][0]; o.location.z = bz
        x += W[c][1] - W[c][0] + gap
    # the sword: blade down past the line, a ram-horn guard, a red stone in its pommel
    top, tip = bz + 47, bz - 21; hw = 3.7
    def blade(bm):
        P = [(-hw, top - 12), (-hw * 0.86, tip + 10), (0, tip), (hw * 0.86, tip + 10), (hw, top - 12)]; F = [bm.verts.new((sx + a, -1.2, b)) for a, b in P]; C = [bm.verts.new((sx, -4.6, top - 12)), bm.verts.new((sx, -4.0, tip + 9))]; bm.faces.new((F[0], F[1], C[1], C[0])); bm.faces.new((F[1], F[2], C[1])); bm.faces.new((F[2], F[3], C[1])); bm.faces.new((F[3], F[4], C[0], C[1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj(mesh(blade), st); 
    def back(bm): P = [(-hw - 1.7, top - 10), (-hw - 1.2, tip + 9), (0, tip - 3.4), (hw + 1.2, tip + 9), (hw + 1.7, top - 10)]; bm.faces.new([bm.verts.new((sx + a, 3.0, b)) for a, b in P])
    obj(mesh(back), dk)
    for m, r, y in ((dk, 2.9, -2.6), (g, 1.75, 1.5)):
        stroke([(sx - 11.5, top - 7.4), (sx - 9.5, top - 10.6), (sx - 5, top - 11.4), (sx, top - 11), (sx + 5, top - 11.4), (sx + 9.5, top - 10.6), (sx + 11.5, top - 7.4)], r, m, y); rivet(sx - 11.5, top - 6.6, r * 1.25, m, y); rivet(sx + 11.5, top - 6.6, r * 1.25, m, y)
    stroke([(sx, top - 11), (sx, top + 5)], 3.1, dk, -2.6); stroke([(sx, top - 11), (sx, top + 4)], 1.9, mat(0x6a2420, 0.7, c2=0x3a1214, sc=0.3), 1.2)
    for i in range(5): bpy.ops.mesh.primitive_torus_add(major_radius=1.95, minor_radius=0.42, location=(sx, -1.2, top - 8 + i * 2.7), rotation=(0.25, 0, 0)); bpy.context.object.data.materials.append(g)
    rivet(sx, top + 7, 5.0, dk, -2.6); rivet(sx, top + 7, 3.6, g, 1.4); m = mat(0xc01c2c, 0.15, c2=0x8a0e20, sc=0.2, bump=0); rivet(sx, top + 7, 2.0, m, 4)
    lightsUI(1.05)
# ---- the signs of the foot bar
def n_pazar():
    l = mat(0x9a5a2c, 0.75, c2=0x5e3216, sc=0.22, bump=0.6); g = GOLD(); lathe(-3, 0, -13, [(0, 0), (7, 0.2), (10.5, 3.5), (11, 8), (8.4, 13), (4.4, 16.4), (3.6, 18), (6.2, 22), (4.6, 22.4), (0, 20)], l, 26)
    for i in range(9): a = PI + PI * i / 8; tube([(-3 + 4.2 * math.cos(a), 4.2 * math.sin(a), 4), (-3 + 9.5 * math.cos(a), 9.5 * math.sin(a), -2.2)], 0.35, mat(0x5a3016, 0.8))
    tube([(-3 + 4.3 * math.cos(a), 4.3 * math.sin(a), 4.6) for a in [i * PI / 10 for i in range(21)]], 0.95, g); tube([(1.0, -4, 4.4), (3.6, -5, 1.5), (3.2, -5.4, -2)], 0.6, g)
    for x, z, a in ((8, -10.5, 0.2), (12.4, -10.8, -0.35), (10.4, -4.6, 0.12)):
        cyl(x, -7, z, 4.7, 1.3, g, n=28, rot=(PI / 2 - 0.3, 0, a)); cyl(x + 0.05, -7.75, z - 0.25, 3.4, 0.5, metal(0xffe090, 0xe0a040, 0.25), n=28, rot=(PI / 2 - 0.3, 0, a)); box(x, -8.3, z - 0.3, 2.3, 0.6, 2.3, BRONZE(), (0.3, PI / 4, a), 0.1)
    lightsUI(0.8)
def n_kahraman():
    s, g = STEEL(), GOLD(); lathe(0, 0, -5, [(10.2, 0), (10.3, 3), (9.2, 7.4), (6.6, 11.4), (2.9, 14.6), (1.2, 16.2), (0.8, 17.6), (0, 17.8)], s, 40); lathe(0, 0, -6.2, [(10.3, 0), (11.4, 0.4), (11.4, 3.4), (10.3, 3.8)], g, 40); ball(0, 0, 12.8, 1.3, g, n=12)
    for i in range(7): a = PI + PI * i / 6; ball(11.4 * math.cos(a), 11.4 * math.sin(a), -4.3, 0.8, BRONZE(), n=10)
    for i in range(5): a = PI * (1 + i / 4); taper([(10.0 * math.cos(a), 10.0 * math.sin(a), -2.2), (8.6 * math.cos(a), 8.6 * math.sin(a), 4.0), (5.0 * math.cos(a), 5.0 * math.sin(a), 8.4), (0, 0, 11.6)], [0.75, 0.6, 0.5, 0.4], g)
    m = mat(0x9aa4bc, 0.4, c2=0x5c6480, sc=0.8, metal=0.7); d = mat(0x14101c, 1); box(0, -5.6, -10.2, 18.6, 1, 8.4, d)
    for q in (-1, 1):
        for i in range(4):
            for j in range(5): bpy.ops.mesh.primitive_torus_add(major_radius=1.25, minor_radius=0.42, major_segments=12, minor_segments=6, location=(q * (9.3 - i * 1.75), -6.6 - i * 0.7, -7.2 - j * 1.75 + 0.4 * (i % 2)), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(m)
    taper([(0, -11.4, -3), (0, -12.0, -7), (0, -11.6, -10.6)], [1.5, 1.35, 1.0], g)
    for i in range(3): taper([(0, 0, 13.2), (1.6, 0.5 * i, 16.0 - i * 0.3), (6 + i, 0.5 * i, 15.4 - i * 1.6), (10.5 + i * 0.6, 0, 9.4 - i * 2)], [0.7, 1.25, 1.35, 0.15], mat(0xc42a34, 0.9, c2=0x86161e, sc=0.6))
    lightsUI(0.62)
def n_oba():   # the fire: this is where you start from
    w = WOOD(0x7a4a28, 0x3e2414)
    for a, b in (((-11, -4, -12), (7, 1, -5.5)), ((11, -4, -12), (-7, 1, -5.5)), ((0, -9, -13), (0, 2, -6))): tube([a, b], 2.1, w, 10); ball(*a, 2.05, mat(0xc89a64, 0.9, c2=0x9a6a3a, sc=0.8), n=10)
    def fl(s, c, e, y, z0):
        P = [(0, 0), (5.2, 1.6), (6.4, 5), (5.0, 9), (3.4, 11.6), (3.9, 15.5), (1.2, 13.4), (-0.6, 21.5), (-2.8, 15.6), (-4.6, 11.2), (-6.0, 7), (-5.6, 2.6)]
        def f(bm):
            n = len(P); 
            def cr(i, t): p = [P[(i + k - 1) % n] for k in range(4)]; return tuple(0.5 * ((2 * p[1][d]) + (-p[0][d] + p[2][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (-p[0][d] + 3 * p[1][d] - 3 * p[2][d] + p[3][d]) * t ** 3) for d in (0, 1))
            bm.faces.new([bm.verts.new((x * s, y, z0 + z * s)) for x, z in [cr(i, j / 6) for i in range(n) for j in range(6)]])
        obj(mesh(f), mat(c, em=e))
    fl(1.25, 0xd8401a, 0.95, -4, -10); fl(0.98, 0xf98a22, 1.0, -6, -9.6); fl(0.66, 0xffc84a, 1.05, -8, -9.2); fl(0.36, 0xfff2c4, 1.05, -10, -8.6); lamp(0, -16, -4, 60000, 0xff8a34, 3); lightsUI(0.55)
def n_patron():   # a horned skull, its eyes alight
    b = mat(0xe6d8bc, 0.7, c2=0xa88f6a, sc=0.2, bump=0.5); d = mat(0x120810, 1); h = mat(0x7c6248, 0.5, c2=0x3a2a1e, sc=0.35, bump=0.8)
    ball(0, 0, 1.6, 8.4, b, (1.0, 0.95, 0.88), 32); taper([(-5.6, -5.2, 1.8), (0, -7.9, 2.9), (5.6, -5.2, 1.8)], [1.3, 1.7, 1.3], b); taper([(-6.6, -4.6, -4.0), (-4.2, -6.8, -4.9), (-2.0, -7.6, -5.8)], [1.6, 1.5, 0.9], b); taper([(6.6, -4.6, -4.0), (4.2, -6.8, -4.9), (2.0, -7.6, -5.8)], [1.6, 1.5, 0.9], b); loft([([(-4.6, -5), (4.6, -5), (3.7, -11.2), (-3.7, -11.2)], 3), ([(-4.1, -5.2), (4.1, -5.2), (3.2, -10.7), (-3.2, -10.7)], 7.6)], b)
    for q in (-1, 1):
        o = ball(q * 3.6, -7.0, -1.2, 2.7, d, (1.12, 0.5, 0.86), 18); o.rotation_euler = (0, q * 0.32, 0); ball(q * 3.4, -8.5, -1.2, 0.8, mat(0xff7a2a, em=4), (1.3, 0.5, 0.8), 10)
        taper([(q * 5.6, 0, 5.4), (q * 11.0, -1.2, 6.0), (q * 14.8, -2.4, 9.8), (q * 13.6, -3.4, 15.2)], [2.7, 2.35, 1.6, 0.12], h, 16)
        for t in range(3): bpy.ops.mesh.primitive_torus_add(major_radius=2.5 - t * 0.12, minor_radius=0.38, location=(q * (7.0 + t * 1.75), -0.4 - t * 0.35, 5.5 + t * 0.28), rotation=(0, PI / 2 - q * 0.12 * (t + 1), 0)); bpy.context.object.data.materials.append(h)
    ball(0, -8.0, -5.0, 1.15, d, (0.8, 0.5, 1.4), 12)
    for i in range(4): box((i - 1.5) * 1.7, -7.7, -9.6, 0.42, 0.8, 2.6, d, bev=0.1)
    box(0, -8.6, 5.6, 2.1, 1.0, 2.1, GOLD(), (0, PI / 4, 0), 0.2); lightsUI(0.5)
def n_yurt():
    f = mat(0xeadfc8, 1, c2=0xc0ae92, sc=0.25, bump=0.5); r = mat(0xa8302c, 0.9); lathe(0, 0, -13, [(12.6, 0), (12.8, 11)], f, 40); lathe(0, 0, -2, [(13.9, -0.4), (13.6, 0.4), (8.6, 5.0), (3.4, 8.8), (3.1, 9.8), (0, 10)], f, 40); lathe(0, 0, -5.4, [(12.95, 0), (13.05, 2.7)], r, 40); lathe(0, 0, -13, [(12.8, 0), (12.95, 1.7)], mat(0x26406a, 0.9), 40); lathe(0, 0, -2.6, [(14.0, 0), (14.1, 0.6), (13.7, 1.1)], GOLD(), 40); cyl(0, 0, 8.2, 3.5, 1.3, WOOD(0x7a4a28))
    for i in range(11): a = PI + PI * i / 10; tube([(3.4 * math.cos(a), 3.4 * math.sin(a), 6.9), (8.7 * math.cos(a), 8.7 * math.sin(a), 3.2), (13.7 * math.cos(a), 13.7 * math.sin(a), -1.4)], 0.26, mat(0x8a6a48, 1)); ball(13.1 * math.cos(a), 13.1 * math.sin(a), -4.05, 0.85, mat(0xf0d49a, 0.8), n=8)
    box(0, -12.6, -8.4, 8.6, 2.4, 9.6, WOOD(0x8a2e26, 0x5a1c1c), bev=0.4); box(0, -13.7, -8.8, 5.8, 1, 8.2, mat(0xffa440, em=1.5)); box(0, -14.2, -8.8, 0.5, 0.6, 8.2, WOOD(0x6a3a20)); box(0, -14.2, -7.4, 5.8, 0.6, 0.5, WOOD(0x6a3a20)); lamp(0, -20, -9, 9000, 0xff9a40, 3); lightsUI(0.42)

def render(name, smp=int(os.environ.get('SMP', '72'))):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); L.new(g.outputs['Generated'], s.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = a.inputs[2].default_value = 0.5; L.new(s.outputs['Z'], a.inputs[0]); L.new(a.outputs[0], r.inputs['Fac'])
    while len(r.color_ramp.elements) < 5: r.color_ramp.elements.new(0.5)
    for q, (p, c) in zip(r.color_ramp.elements, ((0, 0x5a2a18), (0.42, 0x2a1a24), (0.52, 0x6a6488), (0.66, 0xf0e4d0), (1, 0x7a86c0))): q.position = p; q.color = hexc(c)
    L.new(r.outputs[0], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.75; globals()[name]()
    W, H = SIZE[name]; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, H); c.clip_end = 2000; o = bpy.data.objects.new('c', c); o.location = (0, -400, 0); o.rotation_euler = (PI / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o
    q = sc.render; q.film_transparent = True; q.image_settings.color_mode = 'RGBA'; q.image_settings.file_format = 'PNG'; q.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; q.resolution_x, q.resolution_y = W * KP * 2, H * KP * 2; sc.view_settings.view_transform = 'Standard'; q.threads_mode = 'FIXED'; q.threads = int(os.environ.get('TH', '4')); q.filepath = os.path.join(OUT, name + '_raw.png'); bpy.ops.render.render(write_still=True)
def pack():
    import base64, io
    from PIL import Image, ImageFilter
    R, T = {}, 0
    for n, (w, h) in SIZE.items():
        im = Image.open(os.path.join(OUT, n + '_raw.png')).convert('RGBA').resize((w * KP, h * KP), Image.BOX).filter(ImageFilter.UnsharpMask(0.8, 60, 1)); b = io.BytesIO(); im.save(b, 'WEBP', quality=80 if n in ('logo', 'gold') else 76, alpha_quality=80, method=6); R[n] = (w, h, base64.b64encode(b.getvalue()).decode()); T += len(b.getvalue()); print(n, len(b.getvalue()))
    open(os.path.join(HERE, '..', 'scripts', 'v37uiart.js'), 'w').write('/* made by art/ui.py --pack: the interface\'s modelled parts. [width, height in layout units, picture at three pixels each] */\nconst UIA = {\n' + ',\n'.join("  %s: [%d, %d, '%s']" % (n, w, h, d) for n, (w, h, d) in R.items()) + '\n};\n'); print('total', T)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a[0] != '-']
    if '--pack' in sys.argv: pack()
    else:
        for n in (A or SIZE): render(n)
