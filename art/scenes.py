"""V35: the painted backdrops of the interface's pages, built and lit in Blender (Cycles), then cut to art pixels.
Run: python art/scenes.py [name…]  → art/out/scn/<name>.webp ; art/scenes.py --pack → scripts/v35scn.js
Z is up here, x to the right, y away from the camera; metres. ASSET SLOT (backdrops): one function per place"""
import math, os, sys, random
try:
    import bpy, bmesh
    from mathutils import Vector, Matrix
except ImportError: pass   # cutting and packing need only Pillow and numpy
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'scn'); os.makedirs(OUT, exist_ok=True)
PI = math.pi
def hexc(h, a=1): return tuple((((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)) + (a,)

MATS = {}
def mat(c, rough=0.85, em=0, c2=None, sc=6, metal=0, bump=0.25, stretch=(1, 1, 1)):
    k = (c, rough, em, c2, sc, metal, bump, stretch)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(str(len(MATS))); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if em: b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = hexc(c); b.inputs['Emission Strength'].default_value = em
    else:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 6; r = N.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[1].position = 0.65; r.color_ramp.elements[0].color = hexc(c2 if c2 is not None else c); r.color_ramp.elements[1].color = hexc(c)
        L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], n.inputs['Vector']); L.new(n.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; L.new(n.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[k] = m; return m
WOOD = lambda c=0x6b4326, d=0x3a2214: mat(c, 0.8, c2=d, sc=4, stretch=(1, 1, 6))
STONE = lambda c=0x6a6474, d=0x3c3848: mat(c, 0.95, c2=d, sc=5, bump=0.6)
def obj(me, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o
def mesh(f):
    bm = bmesh.new(); f(bm); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); return me
def box(x, y, z, w, d, h, m, rot=(0, 0, 0), bev=0.03):
    def f(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, w / 3, d / 3, h / 3), segments=2, affect='EDGES')
    return obj(mesh(f), m, (x, y, z), rot)
def cyl(x, y, z, r, h, m, r2=None, n=20, rot=(0, 0, 0), smooth=True):
    me = mesh(lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)); o = obj(me, m, (x, y, z), rot)
    if smooth:
        for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return o
def ball(x, y, z, r, m, s=(1, 1, 1), n=16):
    me = mesh(lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=n * 2, v_segments=n, radius=r)); o = obj(me, m, (x, y, z), smooth=True); o.scale = s; return o
def rock(x, y, z, r, m, s=(1, 1, 1), seed=0):
    rd = random.Random(seed)
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
        for v in bm.verts: v.co *= 0.75 + 0.45 * rd.random()
    o = obj(mesh(f), m, (x, y, z), (0, 0, rd.random() * 6)); o.scale = s; return o
def lathe(x, y, z, prof, m, n=24, rot=(0, 0, 0), sc=1):
    def f(bm):
        R = [[bm.verts.new((r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), h)) for i in range(n)] for r, h in prof]
        for a, b in zip(R, R[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj(mesh(f), m, (x, y, z), rot, True); o.scale = (sc, sc, sc); return o
def grid(P, m, nu, nv, smooth=True, loc=(0, 0, 0)):
    def f(bm):
        V = [[bm.verts.new(P(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
        for j in range(nv):
            for i in range(nu): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    return obj(mesh(f), m, loc, smooth=smooth)
def tube(pts, r, m, n=8):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 2; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o
def lamp(x, y, z, e, c, r=0.15): l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = hexc(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); return o
def sun(rx, rz, e, c, a=0.05): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = (rx, 0, rz); bpy.context.scene.collection.objects.link(o)
def area(loc, at, e, c, s=3): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = hexc(c)[:3]; l.size = s; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def cam(loc, at, lens=35):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o

# ---- things that stand in more than one place
def sky(stops, d=60, z0=-6, z1=34, w=140):   # a far wall that glows with the hour's colours
    m = bpy.data.materials.new('sky'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); r = N.new('ShaderNodeValToRGB'); t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ')
    while len(r.color_ramp.elements) < len(stops): r.color_ramp.elements.new(0.5)
    for q, (p, c) in zip(r.color_ramp.elements, stops): q.position = p; q.color = hexc(c)
    L.new(t.outputs['UV'], s.inputs[0]); L.new(s.outputs['Y'], r.inputs['Fac']); L.new(r.outputs['Color'], e.inputs['Color']); L.new(e.outputs[0], o.inputs[0]); e.inputs['Strength'].default_value = 1
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, d, (z0 + z1) / 2), rotation=(PI / 2, 0, 0)); p = bpy.context.object; p.scale = (w, z1 - z0, 1); p.data.materials.append(m); p.visible_shadow = False
def hills(d, c, h, seed, f=0.12, base=-3, w=70, lit=None):
    rd = random.Random(seed); A = [(rd.random() * 6, rd.uniform(0.6, 1.6), rd.random()) for _ in range(5)]
    H = lambda x: h * (0.45 + sum(abs(math.sin(x * f * q + p)) * a for p, q, a in A) / 5)
    def f_(bm):
        n = 90; T = [bm.verts.new((-w + 2 * w * i / n, d, H(-w + 2 * w * i / n))) for i in range(n + 1)]; B = [bm.verts.new((-w + 2 * w * i / n, d, base)) for i in range(n + 1)]
        for i in range(n): bm.faces.new((B[i], B[i + 1], T[i + 1], T[i]))
    o = obj(mesh(f_), mat(c, 1, em=1)); o.visible_shadow = False
def puff(x, z, s, d, c, seed):   # a heap of cloud, lit by itself
    rd = random.Random(seed)
    for i in range(9): u = (i - 4) / 4; ball(x + u * s * 1.5 + rd.uniform(-.2, .2) * s, d + rd.uniform(-1, 1), z + rd.uniform(0, 0.5) * s * (1 - u * u), s * (0.72 - 0.4 * abs(u)) * rd.uniform(0.8, 1.15), mat(c, em=0.62), (1.25, 0.5, 0.75), 10); ball(x + u * s * 1.5 - 0.12 * s, d - 1.6, z + (0.32 + 0.3 * (1 - u * u)) * s, s * (0.5 - 0.3 * abs(u)), mat(c, em=1.05), (1.2, 0.3, 0.6), 10)
def lantern(x, y, z, c=0xffb04a, s=1, e=22):
    lathe(x, y, z, [(0.02, 0.2), (0.1, 0.17), (0.16, 0.05), (0.16, -0.07), (0.1, -0.18), (0.03, -0.2)], mat(c, em=1.5), 12, sc=s); cyl(x, y, z + 0.21 * s, 0.09 * s, 0.05 * s, WOOD(0x3a2416)); cyl(x, y, z - 0.2 * s, 0.07 * s, 0.05 * s, WOOD(0x3a2416)); tube([(x, y, z + 0.22 * s), (x, y, z + 0.5 * s)], 0.012, mat(0x20140e)); lamp(x, y - 0.25, z, e * s, c)
def pot(x, y, z, s, c, seed=0): lathe(x, y, z, [(0, 0), (0.16, 0), (0.27, 0.16), (0.3, 0.32), (0.22, 0.48), (0.13, 0.56), (0.17, 0.62), (0.12, 0.61), (0.09, 0.5)], mat(c, 0.6, c2=c - 0x101010 if c > 0x202020 else c), sc=s)
def rug(P0, P1, w, cols, n=9, sag=0.0, thick=0):   # a carpet hung or laid between two edges, striped
    a, b = Vector(P0), Vector(P1)
    for i in range(n):
        c = cols[i % len(cols)]; grid(lambda u, v, i=i: tuple((a + (b - a) * ((i + v) / n) + Vector((0, 0, -sag * math.sin(PI * (i + v) / n)))) + Vector(((u - 0.5) * w, 0, 0))), mat(c, 1, bump=0.4, sc=30), 8, 2)
def person(x, y, z, s, robe, hat=0xc8b08a, skin=0xb07a52, rot=0, arm=None, kal=True):
    lathe(x, y, z, [(0.34, 0), (0.3, 0.35), (0.22, 0.8), (0.27, 1.1), (0.2, 1.3), (0.08, 1.36)], mat(robe, 0.9, c2=robe), 18, sc=s); ball(x, y - 0.02 * s, z + 1.5 * s, 0.14 * s, mat(skin, 0.7)); cyl(x, y, z + 0.82 * s, 0.24 * s, 0.09 * s, mat(0x7a4a22, 0.5))
    for q in (-1, 1): ball(x + q * 0.055 * s, y - 0.15 * s, z + 1.51 * s, 0.018 * s, mat(0x140c10), n=5); tube([(x + 0.01 * q, y - 0.165 * s, z + 1.445 * s), (x + q * 0.09 * s, y - 0.14 * s, z + 1.41 * s)], 0.018 * s, mat(0x20140e))
    ball(x, y - 0.17 * s, z + 1.47 * s, 0.025 * s, mat(skin, 0.7), n=6)
    if kal: lathe(x, y, z + 1.55 * s, [(0.18, 0), (0.19, 0.08), (0.14, 0.12), (0.09, 0.24), (0, 0.34)], mat(hat, 0.95), 14, sc=s)
    for q in (-1, 1): e = arm[0 if q < 0 else 1] if arm else (q * 0.38, -0.25, 0.75); tube([(x + q * 0.2 * s, y, z + 1.2 * s), (x + (q * 0.34) * s, y - 0.1 * s, z + 0.98 * s), (x + e[0] * s, y + e[1] * s, z + e[2] * s)], 0.075 * s, mat(robe, 0.9, c2=robe)); ball(x + e[0] * s, y + e[1] * s, z + e[2] * s, 0.07 * s, mat(skin, 0.7), n=8)
def chest(x, y, z, s, c=0x7a4a24, m=0xd8a040, rot=0):
    for q in [box(x, y, z + 0.2 * s, 0.8 * s, 0.5 * s, 0.4 * s, WOOD(c), (0, 0, rot)), box(x, y, z + 0.47 * s, 0.82 * s, 0.52 * s, 0.16 * s, WOOD(c), (0, 0, rot), 0.07 * s)]: pass
    for u in (-0.3, 0, 0.3): box(x + u * s * math.cos(rot), y + u * s * math.sin(rot), z + 0.28 * s, 0.07 * s, 0.54 * s, 0.56 * s, mat(m, 0.35, metal=0.8), (0, 0, rot), 0.01)
    box(x + 0.27 * s * math.sin(rot), y - 0.27 * s * math.cos(rot), z + 0.36 * s, 0.13 * s, 0.05 * s, 0.15 * s, mat(0xffd060, 0.3, metal=0.6), (0, 0, rot), 0.01)
def torch(x, y, z, s=1, e=60, c=0xff8a34):
    cyl(x, y, z - 0.35 * s, 0.05 * s, 0.7 * s, WOOD(0x4a2e1a)); lathe(x, y, z, [(0.05, -0.04), (0.15, 0.06), (0.17, 0.12)], mat(0x2c2430, 0.5, metal=0.7), 10, sc=s); fire(x, y, z + 0.1 * s, 0.42 * s); lamp(x, y - 0.3 * s, z + 0.4 * s, e, c)
def fire(x, y, z, s, seed=1):
    rd = random.Random(seed)
    for r, h, c, e, d in [(0.42, 1.0, 0xe8421a, 1.1, 0), (0.31, 0.74, 0xff8a24, 1.25, 0.34), (0.19, 0.46, 0xffd45a, 1.4, 0.62), (0.1, 0.24, 0xfff2c0, 1.5, 0.85)]:
        for q in range(4): a = (q - 1.5) * 0.24; lathe(x + a * s * (0.4 + r), y - d * s * 0.6 - 0.02 * q, z, [(0, 0), (r * s * 0.7, 0.06 * s), (r * s * 0.62, 0.28 * h * s), (r * s * 0.3, 0.66 * h * s), (0, h * s * rd.uniform(0.62, 1.15))], mat(c, em=e), 10)

# ---- the places
def pazar():
    """the night market: striped awnings, lanterns, carpets, a merchant behind his board"""
    sky([(0, 0x3a1c34), (0.2, 0xd8683a), (0.32, 0xf0a058), (0.45, 0x9a4a5a), (0.65, 0x3c2a5a), (1, 0x17163a)], 60, -4, 30); hills(56, 0x5a2c48, 7, 3); hills(50, 0x3a2040, 5, 9, 0.2); hills(44, 0x241636, 3.4, 5, 0.3)
    for x, z, s, q in [(-16, 13, 2.3, 1), (11, 16, 2.8, 2), (24, 11, 1.8, 4), (-28, 17, 2, 7)]: puff(x, z, s, 48, 0xd8785a, q)
    sun(math.radians(68), math.radians(200), 1.3, 0xff9a5a); area((0, -7, 6), (0, 1, 1), 160, 0x5a68c8, 6)
    grid(lambda u, v: (-14 + 28 * u, -4 + 26 * v, 0.05 * math.sin(u * 40) * math.sin(v * 33)), mat(0x5a4038, 1, c2=0x3a2830, sc=3, bump=0.7), 40, 40)
    def stall(x, y, w, cA, cB, s=1):
        for q in (-1, 1): cyl(x + q * w / 2, y - 0.8, 1.15 * s, 0.06, 2.3 * s, WOOD()); cyl(x + q * w / 2, y + 0.9, 1.4 * s, 0.06, 2.8 * s, WOOD())
        n = 9
        for i in range(n): grid(lambda u, v, i=i: (x - w * 0.58 + w * 1.16 * (i + u) / n, y + 1.1 - 2.4 * v, (2.85 - 0.75 * v - 0.16 * math.sin(PI * v)) * s), mat(cA if i % 2 else cB, 0.95, sc=20), 3, 8); grid(lambda u, v, i=i: (x - w * 0.58 + w * 1.16 * (i + u) / n, y - 1.3 - 0.02, (2.1 - 0.3 * v * math.sin(PI * u)) * s), mat(cA if i % 2 else cB, 0.95, sc=20), 6, 3)
        box(x, y - 0.55, 0.45, w * 0.98, 0.7, 0.9, WOOD(0x5a3820)); box(x, y - 0.6, 0.93, w * 1.04, 0.9, 0.09, WOOD(0x7a5030)); grid(lambda u, v: (x - w * 0.36 + w * 0.72 * u, y - 1.07 - 0.012, 0.98 - 0.72 * v), mat(cA, 1), 8, 5); [box(x - w * 0.34 + w * 0.68 * (k + 0.5) / 7, y - 1.09, 0.62, 0.2, 0.012, 0.2, mat(cB, 1), (0, PI / 4, 0), 0) for k in range(7)]; box(x, y - 1.09, 0.88, w * 0.7, 0.012, 0.05, mat(cB, 1), bev=0); box(x, y - 1.09, 0.36, w * 0.7, 0.012, 0.05, mat(cB, 1), bev=0)
    stall(-0.1, 1, 4.1, 0xa82a34, 0xe8d4b0); stall(-5.1, 2.6, 3.2, 0x2a6a72, 0xe0c898); stall(4.9, 2.4, 3.2, 0x6a3a8a, 0xe8c078); stall(-9.4, 5, 3.4, 0xc87a2a, 0x7a2a34); stall(9, 5.2, 3.4, 0x3a5a9a, 0xe0c898)
    person(0.1, 1.5, 0.15, 1.12, 0x3a5a7a, 0xe8d8b8, arm=[(-0.55, -0.7, 0.86), (0.5, -0.75, 0.86)]); person(-4.9, 3, 0.1, 1, 0x7a3a3a); person(3.1, 0.2, 0, 1.02, 0x2c2436, 0x4a3c50, 0x8a5c40); person(-2.9, 0.1, 0, 0.98, 0x3a2838, 0x9a7a4a)
    for x, y, z, s in [(-1.55, -0.2, 1.75, 1.1), (1.5, -0.2, 1.8, 1.1), (-4, 1.2, 1.8, 1), (-6.4, 1.4, 1.8, 1), (3.8, 1, 1.85, 1), (6.2, 1.2, 1.75, 1), (-9, 3.6, 1.8, 1), (8.6, 3.8, 1.8, 1)]: lantern(x, y, z, s=s)
    for x, z, s, c in [(-1.5, 0.98, 0.5, 0xb86a3a), (-1.15, 0.98, 0.38, 0x3a7a80), (1.6, 0.98, 0.5, 0x8a3a5a)]: pot(x, 0.35, z, s, c)
    for i, c in enumerate([0xd84a3a, 0xf0b040, 0x5a9a4a]): lathe(-0.6 + i * 0.32, 0.3, 0.98, [(0, 0), (0.14, 0), (0.15, 0.05), (0.02, 0.19)], mat(c, 1), 12)
    chest(0.95, 0.32, 0.98, 0.42); pot(-2.35, -0.6, 0, 1.0, 0x9a5a34); pot(-2.85, -0.9, 0, 0.75, 0x5a6a7a); chest(2.35, -0.75, 0, 0.95, rot=0.25); pot(3.5, -1.1, 0, 0.8, 0xa86a3a); pot(-4.1, -0.9, 0, 0.9, 0x7a3a3a)
    rug((-3.2, 1.2, 2.5), (-3.2, 1.2, 0.7), 1.0, [0x9a2a34, 0xd8a050, 0x2c3a5a, 0xe0c898, 0x9a2a34]); rug((2.95, 1.6, 2.5), (2.95, 1.6, 0.6), 0.95, [0x2a5a6a, 0xe0c898, 0x8a2a3a, 0xd89040]); rug((0, -1.0, 0.03), (0, -3.6, 0.03), 2.4, [0x7a1c2c, 0xd8a050, 0x2a2440, 0xa83a3a, 0xe0c898, 0x7a1c2c], 13)
    for a, b in [((-7, 0.6, 3.2), (-1.7, 0, 3.1)), ((-1.7, 0, 3.1), (3, -0.2, 3.25)), ((3, -0.2, 3.25), (8, 0.8, 3.1))]:
        P = [tuple(Vector(a).lerp(Vector(b), t / 12) + Vector((0, 0, -0.55 * math.sin(PI * t / 12)))) for t in range(13)]; tube(P, 0.014, mat(0x20140e))
        for t in range(1, 12, 2): p = P[t]; ball(p[0], p[1], p[2] - 0.09, 0.065, mat([0xffb04a, 0xff7a4a, 0xffd88a][t % 3], em=1.9), n=8)
    cam((0, -7.2, 1.9), (0, 1, 1.72), 34)
def demirci():
    """the smithy: a glowing hearth, an anvil with a blade on it, tools on the wall"""
    area((-5, -5, 5), (-1, 2, 1.5), 330, 0x5a6cd0, 5); area((1, -6, 4), (0, 1, 1), 110, 0xc88a70, 4)
    grid(lambda u, v: (-9 + 18 * u, -5 + 12 * v, 0.03 * math.sin(u * 60) * math.sin(v * 50)), STONE(0x4a4048, 0x2a2430), 30, 30)
    rd = random.Random(4)
    for j in range(9):
        x = -8 + (j % 2) * 0.45
        while x < 8: w = rd.uniform(0.7, 1.15); box(x + w / 2, 4.2 + rd.uniform(-0.05, 0.05), 0.25 + j * 0.5, w - 0.05, 0.5, 0.45, STONE([0x5a4c54, 0x4c4450, 0x665660][rd.randrange(3)], 0x322a36), bev=0.07); x += w
    # hearth
    for q in (-1, 1): box(2.3 + q * 1.15, 3.1, 0.85, 0.45, 1.4, 1.7, STONE(0x6a5a5a, 0x3a3034), bev=0.08)
    box(2.3, 3.1, 0.35, 2.4, 1.4, 0.7, STONE(0x6a5a5a, 0x3a3034), bev=0.06); box(2.3, 3.1, 1.95, 3, 1.6, 0.55, STONE(0x7a6860, 0x443838), bev=0.1); grid(lambda u, v: (2.3 + (u - 0.5) * (2.9 - 1.5 * v), 2.4 + 0.6 * v, 2.2 + 2.2 * v), STONE(0x5a4c50, 0x342c34), 8, 8, False)
    for i in range(40): ball(2.3 + rd.uniform(-0.8, 0.8), 2.75 + rd.uniform(-0.25, 0.5), 0.74 + rd.uniform(0, 0.1), rd.uniform(0.06, 0.13), rd.choice([mat(0xff6a1c, em=1.1), mat(0xffa040, em=1.3), mat(0xc83414, em=1), mat(0x3a2020)]), n=6)
    fire(2.3, 2.9, 0.75, 1.0, 3); fire(1.8, 3, 0.75, 0.7, 5); fire(2.8, 3, 0.75, 0.75, 8); lamp(2.3, 1.9, 1.3, 420, 0xff7a2a, 0.4); lamp(2.3, 2.9, 1.7, 90, 0xffa040, 0.3)
    # anvil on its stump, the blade still red
    cyl(-0.2, 0.7, 0.3, 0.42, 0.6, WOOD(0x5a3c24), 0.38); box(-0.2, 0.7, 0.68, 0.5, 0.32, 0.18, mat(0x3a3a48, 0.35, metal=0.9)); box(-0.2, 0.7, 0.84, 0.3, 0.24, 0.2, mat(0x3a3a48, 0.35, metal=0.9)); box(-0.2, 0.7, 1.02, 0.95, 0.34, 0.2, mat(0x4a4a5c, 0.3, metal=0.9)); cyl(-0.86, 0.7, 1.04, 0.1, 0.5, mat(0x4a4a5c, 0.3, metal=0.9), 0.01, rot=(0, -PI / 2, 0))
    box(0.1, 0.66, 1.15, 1.15, 0.1, 0.035, mat(0xffa444, em=1.4), (0, 0, 0.12), 0.01); lamp(0.1, 0.4, 1.45, 40, 0xff8a34)
    for i in range(26): a = rd.uniform(-0.2, PI + 0.2); r = rd.uniform(0.15, 1.1); ball(0.1 + r * math.cos(a), 0.6 + rd.uniform(-0.3, 0.2), 1.2 + r * math.sin(a) * 0.9, rd.uniform(0.012, 0.026), mat(0xffc860, em=1.8), n=5)
    person(-1.05, 1.5, 0, 1.22, 0x5a3a2a, 0x3a2c34, 0xa86c48, arm=[(0.32, -0.62, 1.02), (0.5, -0.35, 1.72)], kal=False); lathe(-1.05, 1.5, 1.98, [(0.17, 0), (0.18, 0.05), (0.1, 0.13), (0, 0.15)], mat(0x8a2a30, 0.9), 14)
    tube([(-0.36, 0.96, 2.1), (0.1, 0.9, 2.42)], 0.035, WOOD()); box(0.14, 0.9, 2.46, 0.16, 0.16, 0.36, mat(0x5a5a6c, 0.3, metal=0.9), (0, 0.6, 0))
    # the wall of tools and blades
    box(-3.2, 3.85, 2.5, 3, 0.1, 0.16, WOOD()); box(-3.2, 3.85, 1.5, 3, 0.1, 0.16, WOOD())
    for i in range(6): x = -4.4 + i * 0.48; tube([(x, 3.7, 1.5), (x, 3.7, 1.95)], 0.035, WOOD(0x4a2c1a)); [lambda: box(x, 3.7, 2.35, 0.09, 0.03, 0.8, mat(0xb8c0d0, 0.25, metal=0.9)), lambda: box(x, 3.7, 2.05, 0.34, 0.14, 0.2, mat(0x6a6a7c, 0.3, metal=0.9)), lambda: cyl(x, 3.7, 2.2, 0.2, 0.05, mat(0xc0c8d8, 0.25, metal=0.9), rot=(PI / 2, 0, 0))][i % 3]()
    for x, z in [(-5.6, 2.2), (4.9, 2.4)]: cyl(x, 3.85, z, 0.5, 0.12, mat(0x9a3034, 0.6), rot=(PI / 2, 0, 0)); cyl(x, 3.8, z, 0.17, 0.2, mat(0xd8a040, 0.3, metal=0.8), rot=(PI / 2, 0, 0)); cyl(x, 3.86, z, 0.56, 0.08, mat(0xc89040, 0.3, metal=0.8), rot=(PI / 2, 0, 0))
    lathe(-3.1, 1.2, 0, [(0.36, 0), (0.44, 0.4), (0.36, 0.85), (0.3, 0.84), (0.3, 0.7)], WOOD(0x6a4428)); cyl(-3.1, 1.2, 0.72, 0.31, 0.02, mat(0x3a5a8a, 0.1)); cyl(-3.1, 1.2, 0.2, 0.425, 0.05, mat(0x4a4a58, 0.4, metal=0.8)); cyl(-3.1, 1.2, 0.62, 0.42, 0.05, mat(0x4a4a58, 0.4, metal=0.8))
    for i in range(7): rock(4.3 + rd.uniform(-0.6, 0.7), 1.4 + rd.uniform(-0.5, 0.5), 0.12 + 0.12 * (i % 3), 0.2, STONE(0x6a7088, 0x3a3c50), seed=i)
    for i in range(4): o = rock(4.4 + rd.uniform(-0.5, 0.6), 1.1 + rd.uniform(-0.3, 0.3), 0.42, 0.12, mat(0x7adcf0, 0.2, em=1.4), (0.6, 0.6, 1.7), seed=20 + i)
    tube([(x, 2.6, 4.2 - 0.9 * math.sin(PI * (x + 7) / 6.2)) for x in [-7 + 0.31 * i for i in range(21)]], 0.03, mat(0x4a4a58, 0.4, metal=0.8)); lantern(-4.7, 2.2, 2.9, s=1.2, e=30)
    cam((0, -6.2, 2.0), (0, 1, 1.6), 33)
def yurt():
    """the camp at night: felt tents with light in them, a fire, tug standards, a wide sky"""
    sky([(0, 0x5a3450), (0.16, 0xb05a5a), (0.26, 0x7a4a7a), (0.42, 0x37356e), (0.7, 0x1a2048), (1, 0x0e1230)], 60, -4, 30); rd = random.Random(2)
    for i in range(90): ball(rd.uniform(-42, 42), 58, 6 + 24 * rd.random() ** 0.7, rd.choice([0.07, 0.07, 0.11]), mat(rd.choice([0xfff4d8, 0xcfe0ff, 0xffd8a0]), em=6), n=4)
    ball(17, 57, 19, 2.6, mat(0xfff0c8, em=2.2), n=20); ball(15.9, 54, 19.8, 2.35, mat(0x1c224c, em=1), n=20); hills(55, 0x3a3462, 9, 13); hills(48, 0x28264c, 6, 21, 0.18); hills(42, 0x1a1a38, 3.6, 8, 0.3)
    for x, z, s, q in [(-19, 14, 2.4, 3), (4, 10, 1.6, 5), (30, 13, 2, 6)]: puff(x, z, s, 46, 0x5a4a86, q)
    sun(math.radians(52), math.radians(150), 0.9, 0x8a9cff); grid(lambda u, v: (-22 + 44 * u, -4 + 40 * v, 0.14 * math.sin(u * 30) * math.sin(v * 21)), mat(0x3a4a3c, 1, c2=0x25303a, sc=4, bump=0.8), 60, 50)
    def ger(x, y, s, lit=True, rot=0):
        lathe(x, y, 0, [(1.5, 0), (1.52, 1.1), (1.62, 1.12), (0.98, 1.72), (0.34, 2.06), (0.3, 2.12), (0, 2.13)], mat(0xe0d0b4, 1, c2=0xb8a488, sc=8), 32, sc=s)
        for h, r in [(0.3, 1.53), (0.95, 1.54)]: lathe(x, y, 0, [(r, h), (r + 0.02, h + 0.05), (r, h + 0.1)], mat(0xa83a34, 1), 32, sc=s)
        lathe(x, y, 0, [(1.64, 1.1), (1.66, 1.17), (1.55, 1.24)], mat(0x2a5a7a, 1), 32, sc=s); cyl(x, y, 2.16 * s, 0.32 * s, 0.1 * s, WOOD(), 0.26 * s)
        box(x, y - 1.5 * s, 0.56 * s, 0.8 * s, 0.12 * s, 1.12 * s, WOOD(0x8a3a2a)); box(x, y - 1.55 * s, 0.53 * s, 0.6 * s, 0.1 * s, 0.98 * s, mat(0xff9a3c, em=1.05) if lit else WOOD(0x6a3a24))
        if lit:
            for q in (-0.15, 0.15): box(x + q * s, y - 1.61 * s, 0.53 * s, 0.03 * s, 0.03, 0.98 * s, WOOD())
            for h in (0.25, 0.53, 0.8): box(x, y - 1.61 * s, h * s, 0.6 * s, 0.03, 0.03 * s, WOOD())
            lamp(x, y - 2.1 * s, 0.7 * s, 60 * s, 0xff9a40)
    ger(-2.7, 3.2, 1.2); ger(3.2, 4.4, 1.25); ger(-7.6, 7, 1.2); ger(8.6, 8, 1.2); ger(0.6, 10, 1.1)
    for i in range(6): a = i * PI / 3; tube([(0.2 + 0.42 * math.cos(a), 0.2 + 0.42 * math.sin(a), 0.03), (0.2 - 0.1 * math.cos(a), 0.2 - 0.1 * math.sin(a), 0.32)], 0.06, WOOD(0x4a2e1c)); 
    for i in range(10): a = i * PI / 5; rock(0.2 + 0.7 * math.cos(a), 0.2 + 0.7 * math.sin(a), 0.08, 0.15, STONE(), seed=i)
    fire(0.2, 0.2, 0.12, 1.05, 4); lamp(0.2, -0.3, 0.9, 260, 0xff8a34, 0.3); lamp(0.2, 0.3, 1.5, 70, 0xffa850)
    for i in range(22): ball(0.2 + rd.uniform(-0.5, 0.6), 0.2 + rd.uniform(-0.3, 0.3), 1.1 + 2.6 * rd.random(), rd.uniform(0.012, 0.024), mat(0xffb050, em=1.7), n=5)
    person(-1.3, 0.7, -0.35, 1.02, 0x3a5a7a, arm=[(-0.3, -0.35, 0.7), (0.4, -0.3, 0.72)]); person(1.8, 0.6, -0.32, 1.0, 0x8a3a34, 0x6a4a34, arm=[(-0.4, -0.3, 0.7), (0.3, -0.3, 0.7)]); person(2.6, 1.4, 0, 1.05, 0x4a4a3a, 0xb89a6a)
    for x, y, h in [(-4.9, 1.6, 3.6), (5.4, 2.2, 3.8)]:
        cyl(x, y, h / 2, 0.05, h, WOOD()); ball(x, y, h + 0.08, 0.13, mat(0xd8a040, 0.3, metal=0.8), n=8)
        for q in range(3): lathe(x + (q - 1) * 0.26, y, h - 0.9, [(0.02, 0.75), (0.09, 0.62), (0.13, 0.2), (0.03, -0.15)], mat([0x2a2028, 0xe0d0b8, 0x2a2028][q], 1), 10)
        box(x, y, h - 0.12, 0.72, 0.05, 0.05, WOOD())
    pot(-0.75, -0.7, 0, 0.6, 0x7a4a34); chest(-3.4, 0.2, 0, 0.9, rot=-0.3); rug((1.4, -0.4, 0.04), (3.3, 0.4, 0.05), 0.9, [0x7a1c2c, 0xd8a050, 0x2a3a5a])
    for i in range(46): x = rd.uniform(-9, 9); y = rd.uniform(-2.6, -1.0); [tube([(x + rd.uniform(-.1, .1), y, 0), (x + rd.uniform(-.2, .2), y, rd.uniform(0.2, 0.5))], 0.015, mat(0x141a24, 1)) for _ in range(4)]
    cam((0, -7.4, 1.75), (0, 2, 1.95), 32)
def meydan():
    """the gate of the arena: two horned stone wardens, crimson banners, a red hour"""
    sky([(0, 0x3a1020), (0.18, 0xc83a2a), (0.3, 0xf0803a), (0.44, 0x8a2a3a), (0.66, 0x3a1c40), (1, 0x160e28)], 60, -4, 32); hills(55, 0x541a2a, 8, 5); hills(47, 0x341426, 5, 12, 0.2); rd = random.Random(8)
    for x, z, s, q in [(-22, 15, 2.6, 2), (20, 17, 3, 9), (4, 20, 1.8, 4)]: puff(x, z, s, 47, 0xb84a3c, q)
    sun(math.radians(64), math.radians(188), 1.6, 0xff6a3a); area((0, -8, 7), (0, 2, 2), 200, 0x5a58b8, 6)
    grid(lambda u, v: (-16 + 32 * u, -5 + 30 * v, 0), STONE(0x4a3a40, 0x2a2028), 20, 20)
    for j in range(-3, 9):
        for i in range(-6, 7): box(i * 1.15 + (j % 2) * 0.55, j * 0.8, 0.02 + rd.uniform(0, 0.05), 1.08, 0.74, 0.08, STONE([0x5a4a52, 0x4a3e48, 0x66545a][rd.randrange(3)], 0x32282e), bev=0.03)
    for j in range(8):
        for q in (-1, 1): box(q * 4.6 + rd.uniform(-.04, .04), 5, 0.4 + j * 0.8, 4.4, 1.2, 0.76, STONE(0x5a4850, 0x322630), bev=0.08)
    for q in (-1, 1): box(q * 2.15, 4.6, 2.6, 0.8, 1.4, 5.2, STONE(0x6a5a60, 0x3a2e38), bev=0.1); box(q * 2.15, 4.55, 5.3, 1.1, 1.7, 0.35, STONE(0x7a686c, 0x443642), bev=0.08)
    box(0, 4.6, 5.75, 5.6, 1.4, 0.7, STONE(0x6a5a60, 0x3a2e38), bev=0.1); box(0, 5.3, 2.4, 3.6, 0.2, 4.9, mat(0xf05a24, em=0.95)); lamp(0, 3.6, 2.2, 300, 0xff4a20, 0.6)
    for i in range(7): tube([(-1.5 + i * 0.5, 4.4, 4.9), (-1.5 + i * 0.5, 4.4, 0.0)], 0.07, mat(0x2a222c, 0.5, metal=0.8))
    for z in (1.2, 2.6, 4): box(0, 4.4, z, 3.5, 0.12, 0.14, mat(0x2a222c, 0.5, metal=0.8))
    ball(0, 3.8, 6.1, 0.75, mat(0xe0d0b8, 0.8, c2=0xb09a84), (1, 0.75, 1)); box(0, 3.55, 5.5, 0.75, 0.6, 0.4, mat(0xe0d0b8, 0.8, c2=0xb09a84)); [ball(q * 0.29, 3.22, 6.05, 0.2, mat(0xff5a24, em=1.4), n=8) for q in (-1, 1)]
    for q in (-1, 1): tube([(q * 0.6, 3.8, 6.5), (q * 1.2, 3.75, 6.75), (q * 1.7, 3.6, 7.2), (q * 1.75, 3.45, 7.8)], 0.16, mat(0xc8b498, 0.7, c2=0x8a7460))
    def warden(x, y, s, f):
        box(x, y, 0.35 * s, 1.8 * s, 1.5 * s, 0.7 * s, STONE(0x5a4c54, 0x322830), bev=0.08); lathe(x, y, 0.7 * s, [(0.72, 0), (0.6, 0.9), (0.52, 1.5), (0.72, 2.1), (0.42, 2.5), (0.2, 2.6)], STONE(0x7a6a70, 0x443842), 16, sc=s); ball(x, y - 0.06 * s, 3.55 * s, 0.38 * s, STONE(0x7a6a70, 0x443842)); lathe(x, y, 3.68 * s, [(0.46, 0), (0.44, 0.14), (0.2, 0.42), (0, 0.6)], STONE(0x6a5a62, 0x3a303a), 14, sc=s)
        for q in (-1, 1): tube([(x + q * 0.36 * s, y, 3.85 * s), (x + q * 0.72 * s, y - 0.05, 4.05 * s), (x + q * 0.8 * s, y - 0.1, 4.5 * s)], 0.1 * s, STONE(0x8a7a7c, 0x54464e)); ball(x + q * 0.15 * s, y - 0.4 * s, 3.58 * s, 0.06 * s, mat(0xff6a2c, em=1.6), n=6); ball(x + q * 0.7 * s, y, 2.75 * s, 0.32 * s, STONE(0x7a6a70, 0x443842)); tube([(x + q * 0.75 * s, y, 2.7 * s), (x + q * 0.7 * s, y - 0.45 * s, 2.0 * s), (x + q * 0.1 * s, y - 0.75 * s, 2.0 * s)], 0.17 * s, STONE(0x7a6a70, 0x443842))
        cyl(x, y - 0.8 * s, 2.2 * s, 0.07 * s, 3.2 * s, STONE(0x8a7a7c, 0x4a3a42)); ball(x, y - 0.8 * s, 3.85 * s, 0.1 * s, STONE(0x9a8a8c, 0x5a4a52), (1, 1, 1.9), 8)
        for q in (-1, 1): grid(lambda u, v, q=q: (x + q * s * (0.06 + 0.5 * u), y - 0.8 * s + (0.05 - 0.1 * v) * (1 - u) * s, 3.45 * s + (v - 0.5) * s * (0.24 + 0.62 * u * u)), STONE(0xa89a9c, 0x6a5a62), 6, 6)
    warden(-4.35, 2.4, 1.18, 1); warden(4.35, 2.4, 1.18, -1)
    for x in (-3.1, 3.1): rug((x, 3.75, 5.0), (x, 3.7, 2.2), 0.8, [0x9a1826, 0x9a1826, 0xd8a050, 0x7a1420, 0x7a1420, 0xd8a050], 11)
    for x, y, s in [(-2.4, 1.0, 1.4), (2.4, 1.0, 1.4)]: cyl(x, y, 0.55, 0.09, 1.1, mat(0x2c2430, 0.5, metal=0.7)); lathe(x, y, 1.05, [(0.08, 0), (0.42, 0.18), (0.48, 0.32), (0.4, 0.3)], mat(0x3a2c38, 0.5, metal=0.7), 14); fire(x, y, 1.25, 0.9, int(x * 3) + 9); lamp(x, y - 0.5, 1.9, 190, 0xff7a2c, 0.3)
    for i in range(30): ball(rd.uniform(-5, 5), rd.uniform(-1, 2), rd.uniform(0.6, 5.6), rd.uniform(0.014, 0.03), mat(0xff9a40, em=1.6), n=5)
    for i in range(9): rock(rd.choice([-1, 1]) * rd.uniform(2.6, 6), rd.uniform(-2.2, 0.2), 0.05, rd.uniform(0.15, 0.4), STONE(0x4a3c44, 0x2a2028), seed=i)
    cam((0, -8.6, 1.5), (0, 2.6, 3.2), 28)

def magara():
    """the treasure cave: dark arches of rock, gold light on a heap of coins and chests, still water"""
    sky([(0, 0x5a2a3a), (0.3, 0xe07a44), (0.5, 0x8a4a6a), (1, 0x2a2458)], 40, -3, 14); hills(38, 0x4a2a4a, 4, 4, 0.2); rd = random.Random(5)
    for x, z, s, q in [(-3, 8, 1.4, 2), (6, 6.4, 1.1, 5)]: puff(x, z, s, 34, 0xe8905a, q)
    sun(math.radians(72), math.radians(182), 1.6, 0xff9a5a); area((0, -7, 5), (0, 1, 1), 120, 0x4a58c0, 5)
    grid(lambda u, v: (-12 + 24 * u, -5 + 26 * v, -0.05 + 0.03 * math.sin(u * 50) * math.sin(v * 37)), mat(0x2a3a5a, 0.12, c2=0x1c2a48, sc=2, bump=0.12), 30, 30); grid(lambda u, v: (-3.6 + 7.4 * u, -1.6 + 6 * v, 0.16 * math.sin(PI * u) ** 0.5 * math.sin(PI * v) ** 0.5), STONE(0x5a4a5a, 0x342a3c), 24, 20)
    def arch(y, w, h, t, c, d, seed):
        r2 = random.Random(seed)
        for i in range(26): a = PI * i / 25; rock(w * math.cos(a), y + r2.uniform(-.5, .5), max(0, h * math.sin(a)), t * r2.uniform(0.7, 1.3), STONE(c, d), (1.2, 1, 1), seed=seed + i)
        for q in (-1, 1):
            for i in range(9): rock(q * (w + 1.2 + r2.uniform(0, 3)), y + r2.uniform(-.5, 1), r2.uniform(0, h + 1), t * 1.7, STONE(c, d), seed=seed + 40 + i + (q > 0) * 20)
        for i in range(12): x = r2.uniform(-w * 0.9, w * 0.9); z = h * math.sqrt(max(0, 1 - (x / w) ** 2)) + 0.1; lathe(x, y, z, [(0, -r2.uniform(0.7, 1.7)), (0.09, -0.45), (0.26, 0.2)], STONE(c, d), 8)
        for i in range(14): rock(r2.uniform(-w - 3, w + 3), y + r2.uniform(-.4, .4), h + r2.uniform(0.9, 2.6), t * 1.9, STONE(c, d), seed=seed + 90 + i)
    arch(9, 5.2, 4.4, 0.9, 0x4a3450, 0x2c2038, 3); arch(4.4, 5.0, 4.3, 0.85, 0x40324e, 0x241c34, 60); arch(-1.6, 5.4, 4.5, 0.8, 0x221c30, 0x120e1c, 130)
    for i in range(170): a = rd.uniform(0, 2 * PI); r = rd.random() ** 0.6 * 1.7; h = 0.75 * (1 - r / 1.75); cyl(r * math.cos(a), 1.5 + r * 0.7 * math.sin(a), 0.2 + h + rd.uniform(-.03, .05), 0.11, 0.03, mat(rd.choice([0xffc83c, 0xf0a42a, 0xffe08a]), 0.3, metal=0.55), n=10, rot=(rd.uniform(-.6, .6), rd.uniform(-.6, .6), 0), smooth=False)
    lathe(0, 1.5, 0.12, [(1.75, 0), (1.2, 0.26), (0.6, 0.56), (0, 0.74)], mat(0xd89428, 0.4, c2=0xa86418, metal=0.4, sc=20), 20); lamp(0, 0.6, 1.5, 130, 0xffc050, 0.4); lamp(0, 2.4, 1.9, 60, 0xffb040)
    chest(-1.75, 0.8, 0.14, 1.15, rot=0.3); chest(1.85, 0.9, 0.14, 1.05, 0x5a2a34, 0xe0b050, -0.35); chest(0.1, 1.7, 0.8, 0.95, 0x2c4a6a, 0xf0d080)
    pot(-0.75, 0.3, 0.14, 0.7, 0x9a5a34); pot(1.0, 0.25, 0.14, 0.6, 0x3a6a72); torch(-3.1, 1.6, 1.4, 1.1, 90); torch(3.2, 1.7, 1.4, 1.1, 90)
    for i in range(16): x = rd.choice([-1, 1]) * rd.uniform(2.6, 4.6); rock(x, rd.uniform(1.4, 4), 0.2, rd.uniform(0.1, 0.2), mat(rd.choice([0x6ad8e8, 0xb48aff, 0x5ab8f0]), 0.2, em=0.75), (0.55, 0.55, 2.6), seed=200 + i)
    cam((0, -7.2, 1.7), (0, 2, 1.95), 33)
CHESTS = {'keskin': (0x7a4e2a, 0xc8d0da, 0x9ab0c8), 'agir': (0x4e3c30, 0x8a8f96, 0xd08a40), 'okcu': (0x4a5a34, 0xd8b04a, 0x5ad08a), 'zirh': (0x4a3c5c, 0xb0a0c4, 0xe04a5a), 'tilsim': (0x5a2a5a, 0xe8c050, 0xb48aff), 'altin': (0xb07a1c, 0xffd860, 0xfff0c0), 'tengri': (0x24507a, 0xf0f4ff, 0x8af0ff), 'kozmetik': (0x8a2a3a, 0xf0c060, 0xff9ac0)}
def sandik(k, op):
    """one chest, three quarters; op: the lid thrown back and gold light inside"""
    w, m, g = CHESTS[k]; W_, M = WOOD(w, max(0, w - 0x202010) if w & 0xff > 0x10 and w & 0xff00 > 0x2000 else w), mat(m, 0.3, metal=0.65, c2=m); sun(math.radians(48), math.radians(-35), 3.2, 0xffe2b8); area((-3, -4, 3), (0, 0, 0.6), 130, 0x8090e0, 3); area((3, 2, 3), (0, 0, 0.6), 90, 0xff9a5a, 2)
    big = k in ('altin', 'tengri'); L, D, Hh = 1.0, 0.62, 0.52
    if op:
        for q in [(0, -D / 2 + 0.05, Hh / 2 + 0.06, 2 * L, 0.1, Hh), (0, D / 2 - 0.05, Hh / 2 + 0.06, 2 * L, 0.1, Hh), (-L + 0.05, 0, Hh / 2 + 0.06, 0.1, D, Hh), (L - 0.05, 0, Hh / 2 + 0.06, 0.1, D, Hh)]: box(*q, W_)
        box(0, 0, 0.42, 1.8, 0.5, 0.1, mat(0xffc83c, em=1.2)); rd = random.Random(3)
        for i in range(46): cyl(rd.uniform(-0.8, 0.8), rd.uniform(-0.2, 0.2), 0.5 + rd.uniform(0, 0.12), 0.09, 0.03, mat(rd.choice([0xffc83c, 0xffe08a, 0xf0a42a]), 0.3, em=0.8), n=9, rot=(rd.uniform(-.7, .7), rd.uniform(-.7, .7), 0), smooth=False)
        lamp(0, -0.1, 0.9, 60, 0xffc050, 0.2)
    else: box(0, 0, Hh / 2 + 0.06, 2 * L, D * 1.2, Hh, W_, bev=0.04)
    d = D * 1.2 if not op else D
    for x in (-0.72, 0.72): box(x, 0, Hh / 2 + 0.06, 0.16, d + 0.06, Hh + 0.03, M, bev=0.02) if not op else [box(x, q * d / 2, Hh / 2 + 0.06, 0.16, 0.08, Hh + 0.03, M, bev=0.02) for q in (-1, 1)]
    for q in (-1, 1): box(q * L, 0, 0.12, 0.08, d + 0.05, 0.12, M, bev=0.02)
    box(0, -d / 2 - 0.01, 0.1, 2.02 * L, 0.05, 0.1, M, bev=0.02); [ball(x, -d / 2 - 0.04, z, 0.035, mat(m, 0.2, metal=0.8), n=6) for x in (-0.95, -0.72, 0.72, 0.95) for z in (0.2, 0.44)]; [ball(x, y, 0.03, 0.07, M, n=8) for x in (-0.9, 0.9) for y in (-d / 2, d / 2)]
    def lid(m4):
        n = 12; r = D * 0.6; V = lambda a, x: m4 @ Vector((x, -r * math.cos(a), 0.36 * math.sin(a) ** 0.8 if a > 0 and a < PI else 0))
        for x0, x1, mt, up in [(-L, L, W_, 0)] + [(x - 0.09, x + 0.09, M, 0.03) for x in (-0.72, 0.72)] + [(-L - 0.02, -L + 0.08, M, 0.02), (L - 0.08, L + 0.02, M, 0.02)]:
            U = lambda a, x, up=up: m4 @ Vector((x, -(r + up) * math.cos(a), (0.36 + up) * max(0, math.sin(a)) ** 0.8)); o = grid(lambda u, v: tuple(U(PI * v, x0 + (x1 - x0) * u)), mt, 2, n)
            for xx in (x0, x1): c = m4 @ Vector((xx, 0, 0)); grid(lambda u, v, xx=xx: tuple((m4 @ Vector((xx, 0, 0))).lerp(U(PI * v, xx), u)), mt, 1, n, False)
        for q in (-1, 1): o = box(0, 0, 0, 2.03 * L, 0.05, 0.09, M, bev=0.015); o.matrix_world = m4 @ Matrix.Translation((0, q * r, 0.02))
        o = box(0, 0, 0, 0.3, 0.07, 0.3, M, bev=0.03); o.matrix_world = m4 @ Matrix.Translation((0, -r - 0.03, -0.02)); o = ball(0, 0, 0, 0.09, mat(g, 0.2, em=0.95), n=10); o.matrix_world = m4 @ Matrix.Translation((0, -r - 0.08, 0.0))
        if big: o = lathe(0, 0, 0, [(0.16, 0), (0.1, 0.08), (0.05, 0.12), (0.12, 0.22), (0, 0.4)], mat(g, 0.2, em=0.8), 8); o.matrix_world = m4 @ Matrix.Translation((0, 0, 0.36))
    lid(Matrix.Translation((0, D * 0.36, Hh + 0.12)) @ Matrix.Rotation(math.radians(-100), 4, 'X') @ Matrix.Translation((0, D * 0.6, 0)) if op else Matrix.Translation((0, 0, Hh + 0.07)))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.75; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); at = Vector((0, 0, 0.62 if op else 0.5)); o.location = at + Vector((-3.2, -6.4, 3.0)); o.rotation_euler = (at - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
def kita():
    """the Continent of Mists from above, painted: the shore below, Kaf Dagi above, a ground and a landmark for each of the nine lands"""
    from mathutils import noise
    XS = [-0.15, 0.55, -0.6, 0.45, -0.5, 0.6, -0.45, 0.35, 0]; P = [(XS[i] * 1.9, -5.1 + i * 1.28) for i in range(9)]; C = [0x5f8a48, 0x6a7a3a, 0x9a8a6a, 0x7a66b8, 0x7a4c40, 0x8a3040, 0xd4e4f4, 0xe0b468, 0x5a6ab0]; D2 = [0x3a6444, 0x46603a, 0x6e6462, 0x4e3c8a, 0x46303a, 0x4c1830, 0x98b4d8, 0xb8844a, 0x38407c]; sr = lambda c: ((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); K = [sr(c) for c in C]; K2 = [sr(c) for c in D2]; rd = random.Random(9)
    nz = lambda x, y, f=1.0, s=0: noise.fractal(Vector((x * f, y * f, s)), 1.0, 2.0, 5)
    edge = lambda x, y: min(1, max(0, (3.1 + 0.35 * nz(y, 3, 0.7) - abs(x + 0.35 * nz(y, 9, 0.45))) / 0.8, )) * min(1, max(0, (y + 6.2 + 0.4 * nz(x, 1, 0.8)) / 0.7)) * min(1, max(0, (7.0 + 0.3 * nz(x, 7, 0.8) - y) / 0.8))
    def cell(x, y):
        q = sorted((math.hypot((x + 0.35 * nz(x, y, 1.1, 5) - px) * 0.55, y + 0.3 * nz(x, y, 1.2, 8) - py), i) for i, (px, py) in enumerate(P)); return q
    def hgt(x, y):
        e = edge(x, y); q = cell(x, y); w = [math.exp(-3.4 * d) for d, _ in q[:3]]; s = sum(w); R_ = lambda i: {0: 0.12 + 0.12 * nz(x, y, 1.3), 1: 0.03 + 0.05 * nz(x, y, 2), 2: 0.16 + 0.1 * nz(x, y, 1.4), 3: 0.2 + 0.22 * abs(nz(x, y, 1.6)), 4: 0.2 + 0.95 * max(0, 1 - math.hypot(x - P[4][0] + 0.75, y - P[4][1] - 0.1) / 1.1) ** 1.2 - 0.5 * max(0, 1 - math.hypot(x - P[4][0] + 0.75, y - P[4][1] - 0.1) / 0.3) + 0.12 * nz(x, y, 2), 5: 0.12 - 0.5 * max(0, 1 - abs(nz(x, y, 0.8, 4)) / 0.12) + 0.12 * nz(x, y, 2), 6: 0.25 + 0.75 * max(0, 1 - 2.1 * abs(nz(x, y, 0.75, 2))) ** 2, 7: 0.16 + 0.08 * math.sin((x + 0.5 * nz(x, y, 0.8)) * 7 + y * 3), 8: 0.3 + 0.35 * abs(nz(x, y, 1.1))}[i]
        h = sum(a * R_(i) for a, (_, i) in zip(w, q[:3])) / s; k = max(0, (y - 5.6) / 1.4); h += 1.9 * k * max(0, 1 - abs(x) / 2.4) * (0.7 + 0.6 * abs(nz(x, y, 1.2))); return -0.25 + e * (0.32 + h)
    n, m_ = 170, 330; bm = bmesh.new(); lay = bm.loops.layers.color.new('c'); V = [[bm.verts.new((-3.9 + 7.8 * i / n, -7.4 + 15.6 * j / m_, hgt(-3.9 + 7.8 * i / n, -7.4 + 15.6 * j / m_))) for i in range(n + 1)] for j in range(m_ + 1)]
    def col(v):
        x, y, z = v.co; q = cell(x, y); i = q[0][1]; t = min(1, max(0, 0.5 + 0.9 * nz(x, y, 2.2, 3))); a = [K2[i][c] + (K[i][c] - K2[i][c]) * t for c in range(3)]
        if z < 0.02: a = list(sr(0xb89a6a))
        if y > 5.6 and z > 0.9: a = list(sr(0xd8e0f0)) if z > 1.35 else list(sr(0x5a5a80))
        if i == 6 and z > 0.62: a = list(sr(0xf0f6ff))
        if i == 4 and z > 0.85: a = list(sr(0x7a4a3a))
        return (*a, 1)
    CO = {}
    for j in range(m_):
        for i in range(n):
            f = bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i])); f.smooth = True
            for l in f.loops:
                if l.vert not in CO: CO[l.vert] = col(l.vert)
                l[lay] = CO[l.vert]
    me = bpy.data.meshes.new('land'); bm.to_mesh(me); bm.free(); mt = bpy.data.materials.new('land'); mt.use_nodes = True; N, Lk = mt.node_tree.nodes, mt.node_tree.links; at = N.new('ShaderNodeVertexColor'); at.layer_name = 'c'; Lk.new(at.outputs[0], N['Principled BSDF'].inputs['Base Color']); N['Principled BSDF'].inputs['Roughness'].default_value = 0.95; obj(me, mt)
    grid(lambda u, v: (-8 + 16 * u, -11 + 22 * v, 0.0 + 0.012 * math.sin(u * 160 + 5 * math.sin(v * 40)) * math.sin(v * 210)), mat(0x24406a, 0.25, c2=0x1a2c52, sc=1.5, bump=0.1), 200, 260)
    def near(i, r, x0=0, y0=0): a = rd.uniform(0, 6.28); d = r * rd.random() ** 0.5; return P[i][0] + x0 + 1.5 * d * math.cos(a), P[i][1] + y0 + 0.8 * d * math.sin(a)
    away = lambda x, y: all(math.hypot(x - px, (y - py)) > 0.27 for px, py in P)
    def put(i, cnt, r, f, x0=0, y0=0):
        for _ in range(cnt):
            x, y = near(i, r, x0, y0); z = hgt(x, y)
            if away(x, y) and z > 0.05: f(x, y, z, rd)
    fir = lambda x, y, z, q: [cyl(x, y, z + 0.1 + k * 0.08, 0.1 - 0.025 * k, 0.13, mat(q.choice([0x35593a, 0x2a4a36, 0x4a6a3a]), 1), 0.01, n=7, smooth=False) for k in range(3)]
    put(0, 60, 0.95, fir); put(1, 26, 0.9, lambda x, y, z, q: [tube([(x, y, z), (x + 0.02, y, z + 0.2)], 0.018, WOOD(0x3a2c24)), ball(x, y, z + 0.24, 0.1, mat(q.choice([0x5a6a34, 0x44562e]), 1), (1, 1, 0.6), 6)]); put(1, 8, 0.8, lambda x, y, z, q: ball(x, y, z - 0.03, q.uniform(0.1, 0.2), mat(0x7ab04a, 0.2, em=0.35), (1.3, 0.8, 0.25), 8))
    put(2, 16, 0.85, lambda x, y, z, q: box(x, y, z + 0.08, 0.08, 0.08, q.uniform(0.12, 0.34), STONE(0xa09888, 0x6a6460), bev=0.01)); x, y = P[2][0] + 0.75, P[2][1] + 0.25; z = hgt(x, y); box(x, y, z + 0.35, 0.26, 0.26, 0.8, STONE(0xa89a84, 0x6a6058)); cyl(x, y, z + 0.92, 0.24, 0.36, mat(0x7a3a34, 1), 0.01, n=4, smooth=False); cyl(x, y - 0.14, z + 0.6, 0.09, 0.02, mat(0xffd890, em=1.2), rot=(PI / 2, 0, 0))
    put(3, 34, 0.9, lambda x, y, z, q: cyl(x, y, z + 0.1, q.uniform(0.03, 0.07), q.uniform(0.2, 0.5), mat(q.choice([0x9a7aff, 0x6ad8f0, 0xd08aff]), 0.2, em=0.7), 0.004, n=5, smooth=False, rot=(q.uniform(-.35, .35), q.uniform(-.35, .35), 0)))
    vx, vy = P[4][0] - 0.75, P[4][1] + 0.1; ball(vx, vy, hgt(vx, vy) + 0.06, 0.2, mat(0xff6a1c, em=1.4), (1, 1, 0.4), 10); lamp(vx, vy, hgt(vx, vy) + 0.7, 26, 0xff6a2a, 0.2); [ball(vx - 0.05 * i, vy + 0.05 * i, hgt(vx, vy) + 0.45 + 0.2 * i, 0.1 + 0.05 * i, mat([0x6a4a4a, 0x5a4550, 0x4a4056][i % 3], 1), n=8) for i in range(5)]; put(4, 10, 0.9, lambda x, y, z, q: rock(x, y, z, 0.09, STONE(0x4a3a3c, 0x2a2026), seed=int(q.random() * 99)))
    put(5, 22, 0.95, lambda x, y, z, q: cyl(x, y, z + 0.12, 0.05, q.uniform(0.2, 0.42), STONE(0x3a1a28, 0x200c18), 0.004, n=5, smooth=False, rot=(q.uniform(-.3, .3), q.uniform(-.3, .3), 0))); put(5, 26, 0.95, lambda x, y, z, q: ball(x, y, z, q.uniform(0.03, 0.09), mat(0xff4a24, em=1.2), (1.6, 0.7, 0.3), 6)); lamp(P[5][0] - 0.6, P[5][1], 0.7, 14, 0xff4a2a)
    put(6, 26, 0.95, lambda x, y, z, q: cyl(x, y, z + 0.12, 0.09, q.uniform(0.2, 0.42), mat(0xc0dcf4, 0.3, c2=0x8ab4dc), 0.004, n=5, smooth=False)); put(7, 9, 0.9, lambda x, y, z, q: cyl(x, y, z + 0.08, 0.13, 0.2, STONE(0xc89a5a, 0x9a6a3a), 0.01, n=4, smooth=False)); put(7, 9, 0.9, lambda x, y, z, q: [tube([(x, y, z), (x + 0.03, y, z + 0.22)], 0.015, WOOD()), ball(x + 0.03, y, z + 0.24, 0.09, mat(0x5a7a3a, 1), (1.2, 1.2, 0.5), 6)])
    put(8, 26, 0.95, lambda x, y, z, q: cyl(x, y, z + 0.1, 0.035, q.uniform(0.15, 0.36), mat(q.choice([0x8ad8ff, 0xffe8a0, 0xb0a0ff]), 0.2, em=0.95), 0.004, n=5, smooth=False)); ball(P[8][0] + 0.8, P[8][1], hgt(P[8][0] + 0.8, P[8][1]) + 0.05, 0.16, mat(0xcff4ff, em=1.5), n=8); lamp(P[8][0] + 0.8, P[8][1], 1.2, 14, 0x8ad0ff)
    for i in range(8):   # the road the traveller walks
        (ax, ay), (bx, by) = P[i], P[i + 1]; k = 17
        for j in range(1, k): t = j / k; x = ax + (bx - ax) * t; y = ay + (by - ay) * t; cyl(x, y, max(hgt(x, y), 0) + 0.02, 0.045, 0.03, mat(0xf0d8a0, 0.9, em=0.55), n=8)
    for i in range(26): x, y = rd.choice([-1, 1]) * rd.uniform(3.0, 4.2), rd.uniform(-7, 7); z = rd.uniform(0.5, 1.0); s_ = rd.uniform(0.7, 1.2); [ball(x + (k - 2) * 0.2 * s_, y + rd.uniform(-.05, .05), z + rd.uniform(0, .06), (0.2 - 0.045 * abs(k - 2)) * s_, mat(0xb8bce8, 1, c2=0xa0a4d8, bump=0), (1.35, 0.8, 0.8), 9) for k in range(5)]
    sun(math.radians(50), math.radians(-52), 2.7, 0xffd8ac, 0.03); area((3, -2, 9), (0, 0, 0), 620, 0x7a88e8, 8)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 14.2; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); at = Vector((0, 0.25, 0)); o.location = at + Vector((0, -9, 16)); o.rotation_euler = (at - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    from bpy_extras.object_utils import world_to_camera_view as wv
    import json; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = SIZE['kita'][0], SIZE['kita'][1]; bpy.context.view_layer.update(); json.dump([[round(q.x, 4), round(1 - q.y, 4)] for q in (wv(bpy.context.scene, o, Vector((px, py, max(0, hgt(px, py))))) for px, py in P)], open(os.path.join(OUT, 'kita.json'), 'w'))
SIZE = {'pazar': (420, 210), 'demirci': (420, 180), 'yurt': (420, 210), 'meydan': (420, 210), 'magara': (420, 210), 'kita': (400, 680)}
CHS = (100, 84)
def render(name, smp=96):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = hexc(0x2a2450); w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    if name[:2] == 's_': sandik(name[2:-1], name[-1] == '1'); W, H = CHS
    else: globals()[name](); W, H = SIZE[name]
    r = sc.render; r.film_transparent = name[:2] == 's_'; r.image_settings.color_mode = 'RGBA' if r.film_transparent else 'RGB'; r.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; r.resolution_x, r.resolution_y = W * 2, H * 2; r.image_settings.file_format = 'PNG'; r.filepath = os.path.join(OUT, name + '_raw.png'); sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.15; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); bpy.ops.render.render(write_still=True)
def cutA(name, sz=None, out=None):   # a figure with a clear ground: few tones, an ink edge
    from PIL import Image, ImageEnhance
    import numpy as np
    im = Image.open(os.path.join(OUT, name + '_raw.png')).convert('RGBA'); C_ = sz or CHS; s = im.resize(C_, Image.BOX); A = np.asarray(s, float).copy(); al = A[..., 3] > 120; s = Image.fromarray(A.astype('uint8')).convert('RGB'); s = ImageEnhance.Contrast(ImageEnhance.Color(s).enhance(1.2)).enhance(1.12); q = s.quantize(28, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'); O = np.zeros((C_[1], C_[0], 4), 'uint8'); O[..., :3] = np.asarray(q); O[..., 3] = al * 255; P = np.pad(al, 1); e = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~al; O[e] = (11, 8, 20, 255); O[~al & ~e] = 0; Image.fromarray(O).save(os.path.join(OUT, (out or name) + '.webp'), lossless=True, quality=100, method=6)
def cut(name, cols=0):
    cols = cols or (120 if name == 'kita' else 72)   # to art pixels: shrink, a little more contrast, few colours, light dither
    from PIL import Image, ImageEnhance, ImageFilter
    import numpy as np
    im = Image.open(os.path.join(OUT, name + '_raw.png')).convert('RGB'); W, H = SIZE[name]
    g = im.filter(ImageFilter.GaussianBlur(9)); a, b = np.asarray(im, float) / 255, np.asarray(g, float) / 255; a = 1 - (1 - a) * (1 - np.clip(b - 0.35, 0, 1) * 0.55); im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
    s = im.resize((W, H), Image.BOX); s = ImageEnhance.Contrast(s).enhance(1.1); s = ImageEnhance.Color(s).enhance(1.18); s = s.filter(ImageFilter.UnsharpMask(0.8, 90, 2)); A = np.asarray(s, float); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47; A = A + np.tile(B, (H // 4 + 1, W // 4 + 1))[:H, :W, None] * 9; s = Image.fromarray(np.clip(A, 0, 255).astype('uint8'))
    q = s.quantize(cols, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); q = s.quantize(palette=q, dither=Image.Dither.NONE).convert('RGB'); q.save(os.path.join(OUT, name + '.webp'), lossless=True, quality=100, method=6); q.resize((W * 3, H * 3), Image.NEAREST).save(os.path.join(OUT, name + '_x3.png')); print(name, os.path.getsize(os.path.join(OUT, name + '.webp')))
def cards():   # the nine lands as the game itself draws them (L<i>.png: 360x780 pictures of the road, made by a test page) → d<i>.webp
    from PIL import Image, ImageEnhance
    Y = [250, 262, 235, 225, 262, 290, 225, 245, 262]
    for i in range(9):
        f = os.path.join(OUT, 'L%d.png' % i)
        if not os.path.exists(f): continue
        q = Image.open(f).convert('RGB').crop((70, Y[i], 290, Y[i] + 130)); q = ImageEnhance.Contrast(q).enhance(1.08); q.quantize(56, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').save(os.path.join(OUT, 'd%d.webp' % i), lossless=True, quality=100, method=6)
if __name__ == '__main__':
    a = sys.argv[1:]
    if '--cards' in a: cards()
    elif '--pack' in a:
        import base64; L = ["%s:'%s'" % (n, base64.b64encode(open(os.path.join(OUT, n + '.webp'), 'rb').read()).decode()) for n in list(SIZE) + ['s_%s%d' % (k, i) for k in CHESTS for i in (0, 1)] + ['h_' + k for k in CHESTS] + ['d%d' % i for i in range(9)] if os.path.exists(os.path.join(OUT, n + '.webp'))]; open(os.path.join(os.path.dirname(OUT), '..', '..', 'scripts', 'v35scn.js'), 'w').write('/* made by art/scenes.py --pack: the painted backdrops of the pages, one file pixel = one art pixel */\nconst SCNB = {' + ',\n'.join(L) + '};\n')
    else:
        for n in [q for q in a if q[0] != '-'] or SIZE:
            if '--cut' not in a: render(n, int(os.environ.get('SMP', '96')))
            if '--raw' not in a: (cutA(n), n[-1] == '0' and cutA(n, (CHS[0] // 2, CHS[1] // 2), 'h' + n[1:-1])) if n[:2] == 's_' else cut(n)
