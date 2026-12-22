"""V37: the menu's place, a camp at night, modelled and lit in Blender (Cycles) and seen by the very camera the game uses there, so the
hero stands on the painted ground. Two pictures are made of it: the night alone (moon and sky) and the fire's light alone; the game adds
them up with a flicker and paints stars, moon, flames, sparks and smoke itself (scripts/v37home.js).
Run: python art/oba.py [gece|ates|hepsi] [scale 0.5..2] [samples]  → art/out/oba/<name>_raw.png ; art/oba.py --pack → scripts/v37oba.js
Camera: (0, -4.5, 1.2), level, focal length 900 art pixels, picture 800 x 960 with the horizon 400 from the top. Hero at (0, 0, 0).
ASSET SLOT (menu scene): one function per thing, oba() places them"""
import math, os, sys, random
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scenes as S
from scenes import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'oba'); os.makedirs(OUT, exist_ok=True)
PW, PH, UP, FPX, CY, CZ = 800, 960, 400, 900, -4.5, 1.2
FIRE = (-0.76, 0.85)
FL = []   # the lights of the second picture
NL = []   # the lights of the first

# ---- pictures woven for cloth: small, hard pixels
def img(name, A):
    A = np.asarray(A, 'uint8'); h, w = A.shape[:2]; im = bpy.data.images.new(name, w, h); P = np.ones((h, w, 4), 'f'); P[..., :3] = (A[::-1] / 255.0); im.pixels = P.ravel().tolist(); im.pack(); return im
def cloth(name, A, rough=1, bump=0.3):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = N.new('ShaderNodeTexImage'); t.image = img(name, A); t.interpolation = 'Closest'; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 5; mx = N.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 0.55
    L.new(t.outputs['Color'], mx.inputs[1]); L.new(n.outputs['Fac'], mx.inputs[2]); L.new(mx.outputs[0], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; L.new(n.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal']); MATS[name] = m; return m
H3 = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255)
HORN = ["....##..........##....", "...#..#........#..#...", "..#....#......#....#..", "..#.##.#......#.##.#..", "..#..#.#......#.#..#..", "...##..#......#..##...", ".......#......#.......", "........#....#........", ".........####.........", ".........####.........", "........#....#........", ".......#......#......."]
def horns(w, bg, fg, ed):   # a band of ram's horns between two edges
    h = 18; A = np.zeros((h, w * 22, 3), 'uint8'); A[:] = H3(bg); A[:2] = A[-2:] = H3(ed)
    for k in range(w):
        for y, r in enumerate(HORN):
            for x, c in enumerate(r):
                if c == '#': A[y + 3, k * 22 + x] = H3(fg)
    return A
def kilim(w=132, h=92):
    A = np.zeros((h, w, 3), 'uint8'); A[:] = H3(0x6a1f26); q = lambda x0, y0, x1, y1, c: A.__setitem__((slice(y0, y1), slice(x0, x1)), H3(c)); q(0, 0, w, 3, 0x2a1a20); q(0, h - 3, w, h, 0x2a1a20); q(0, 0, 3, h, 0x2a1a20); q(w - 3, 0, w, h, 0x2a1a20)
    q(4, 4, w - 4, 5, 0xc99a4c); q(4, h - 5, w - 4, h - 4, 0xc99a4c); q(4, 4, 5, h - 4, 0xc99a4c); q(w - 5, 4, w - 4, h - 4, 0xc99a4c); q(6, 6, w - 6, 14, 0x1f2c48); q(6, h - 14, w - 6, h - 6, 0x1f2c48); q(6, 6, 14, h - 6, 0x1f2c48); q(w - 14, 6, w - 6, h - 6, 0x1f2c48)
    for x in range(8, w - 8, 6):
        for y0 in (8, h - 12): A[y0 + 1:y0 + 3, x:x + 3] = H3(0xd8b070); A[y0:y0 + 4, x + 1] = H3(0xd8b070)
    for y in range(16, h - 14, 6):
        for x0 in (8, w - 12): A[y:y + 3, x0 + 1:x0 + 3] = H3(0xd8b070); A[y + 1, x0:x0 + 4] = H3(0xd8b070)
    for cx in (34, 66, 98):
        for y in range(h):
            for x in range(w):
                d = abs(x - cx) + abs(y - h // 2) * 0.62
                if 16 < x < w - 16 and 16 < y < h - 16: A[y, x] = H3([0xd8b070, 0x6a1f26, 0x24405e, 0xc4793a, 0x2a1a20, 0x6a1f26][min(5, int(d // 3.1))]) if d < 16.4 else A[y, x]
    return A
def quad(P, m, nu=1, nv=1, fn=None):   # four corners (ll, lr, ur, ul) with a picture on it
    P = [Vector(p) for p in P]
    def f(bm):
        uv = bm.loops.layers.uv.new('u'); V = [[bm.verts.new((P[0].lerp(P[1], i / nu)).lerp(P[3].lerp(P[2], i / nu), j / nv) + (Vector(fn(i / nu, j / nv)) if fn else Vector())) for i in range(nu + 1)] for j in range(nv + 1)]
        for j in range(nv):
            for i in range(nu):
                q = bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]));
                for l, (a, b) in zip(q.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (a / nu, b / nv)
    return obj(mesh(f), m, smooth=True)
def band(x, y, r0, r1, z0, z1, m, n=72, rep=1):
    def f(bm):
        uv = bm.loops.layers.uv.new('u'); A = [bm.verts.new((x + r0 * math.cos(2 * PI * i / n), y + r0 * math.sin(2 * PI * i / n), z0)) for i in range(n)]; B = [bm.verts.new((x + r1 * math.cos(2 * PI * i / n), y + r1 * math.sin(2 * PI * i / n), z1)) for i in range(n)]
        for i in range(n):
            q = bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
            for l, (a, b) in zip(q.loops, ((i, 0), (i + 1, 0), (i + 1, 1), (i, 1))): l[uv].uv = (a / n * rep, b)
    return obj(mesh(f), m, smooth=True)
def light(x, y, z, e, c, r, L): l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = hexc(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); L.append(o); return o
def glowm(c, e):   # shines only in the fire's picture
    k = ('glow', c, e)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('G%06x' % c); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(0x2a1a14); b.inputs['Emission Color'].default_value = hexc(c); b.inputs['Emission Strength'].default_value = e; m['em'] = e; MATS[k] = m; return m

# ---- ground
def ground():
    rng = np.random.default_rng(5); n = 200
    def hgt(x, y): return 0.05 * math.sin(x * 1.3 + 1) * math.sin(y * 0.9) * min(1, max(0, (math.hypot(x, y) - 1.4) / 3)) + (0.9 * math.sin(x * 0.13 + 2) * math.sin(y * 0.11 + 1) + 0.018 * y if y > 16 else 0) * min(1, max(0, (y - 16) / 16))
    m = bpy.data.materials.new('ground'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 1
    g = N.new('ShaderNodeNewGeometry'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], no.inputs['Vector']); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 14; n2.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], n2.inputs['Vector'])
    vd = N.new('ShaderNodeVectorMath'); vd.operation = 'DISTANCE'; vd.inputs[1].default_value = (-0.3, 0.7, 0); L.new(g.outputs['Position'], vd.inputs[0]); ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = 2.6; L.new(no.outputs['Fac'], ma.inputs[0]); L.new(vd.outputs['Value'], ma.inputs[2])
    r = N.new('ShaderNodeValToRGB'); mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = 0.2; L.new(ma.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], r.inputs['Fac']); r.color_ramp.elements[0].position = 0.52; r.color_ramp.elements[0].color = hexc(0x6b5340); r.color_ramp.elements[1].position = 0.8; r.color_ramp.elements[1].color = hexc(0x2e4430)
    r2 = N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = 0.35; r2.color_ramp.elements[0].color = (0.35, 0.35, 0.4, 1); r2.color_ramp.elements[1].position = 0.7; r2.color_ramp.elements[1].color = (1.2, 1.15, 1.05, 1); L.new(n2.outputs['Fac'], r2.inputs['Fac']); mx = N.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L.new(r.outputs[0], mx.inputs[1]); L.new(r2.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.9; bp.inputs['Distance'].default_value = 0.05; L.new(n2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    grid(lambda u, v: (lambda x, y: (x, y, hgt(x, y)))((u - 0.5) * (12 + 130 * v * v), -4.2 + 64 * v ** 2.2), m, 120, 140)
    # pebbles where people walk
    for i in range(170):
        a, d = rng.uniform(0, 6.28), 0.75 + 2.6 * rng.random() ** 0.8; x, y = -0.3 + d * math.cos(a), 0.7 + d * math.sin(a)
        if -0.95 < x < 1.1 and -0.8 < y < 0.75: continue
        rock(x, y, hgt(x, y) + 0.005, rng.uniform(0.018, 0.06), STONE(0x7d7580, 0x4a4656), s=(1, 1, 0.6), seed=i)
    # grass: every blade a bent triangle, thick away from the trodden ground
    V, F = [], []; k = 0; cnt = 0
    while cnt < 78000:
        k += 1; v = rng.random(); y = -3.4 + 32 * v ** 1.9; w = 1.2 + 0.36 * (y + 4.5); x = rng.uniform(-w, w); d = math.hypot((x + 0.3) * 0.92, y - 0.7); q = math.sin(x * 2.1 + 3) * math.sin(y * 1.7) * 0.35 + 0.25 * math.sin(x * 5.3 + y * 4.1)
        if d + q < 2.05 or (d + q < 2.9 and rng.random() > (d + q - 2.05) / 0.85) or (k % 3 and math.sin(x * 1.7 + 1.3 * math.sin(y)) * math.sin(y * 1.1 + x) < -0.35): continue
        if any(math.hypot(x - a, y - b) < c for a, b, c in GERS): continue
        h = rng.uniform(0.09, 0.24) * (1.25 if rng.random() < 0.1 else 1) * (1 + 0.012 * y); a = rng.uniform(0, 6.28); t = rng.uniform(0.004, 0.009) * (1 + 0.12 * max(0, y)); bx, by = rng.normal(0.02, 0.05), rng.normal(0, 0.04); z = hgt(x, y); c, s_ = math.cos(a) * t, math.sin(a) * t; i = len(V)
        V += [(x - c, y - s_, z), (x + c, y + s_, z), (x + bx * 0.4 - c * 0.7, y + by * 0.4 - s_ * 0.7, z + h * 0.55), (x + bx * 0.4 + c * 0.7, y + by * 0.4 + s_ * 0.7, z + h * 0.55), (x + bx, y + by, z + h)]; F += [(i, i + 1, i + 3, i + 2), (i + 2, i + 3, i + 4)]; cnt += 1
    me = bpy.data.meshes.new('grass'); me.from_pydata(V, [], F); m = mat(0x5a7a44, 0.9, c2=0x2c4a3a, sc=1.1, bump=0); obj(me, m)
    for i in range(60):   # small pale flowers
        x, y = rng.uniform(-3.2, 3.2), rng.uniform(0.4, 9);
        if math.hypot(x + 0.3, y - 0.7) < 2.3 or any(math.hypot(x - a, y - b) < c for a, b, c in GERS): continue
        ball(x, y, hgt(x, y) + rng.uniform(0.14, 0.24), 0.018 + 0.002 * y, mat([0xe8e4f4, 0xf0d890, 0xd0a8d8][i % 3], 0.8), n=5)
    return hgt

# ---- the tents
def ger(x, y, s, face, seed=0, door=True, warm=1.0):
    """felt over a lattice: a wall that bellies a little, a roof with seams and ropes, woven bands, a painted door that faces (angle)"""
    rd = random.Random(seed); R0, WH = 1.62, 1.28; felt = mat(0xd9ccb4, 1, c2=0xa3927c, sc=5, bump=0.6)
    def wall(u, v):
        a = 2 * PI * u; r = R0 + 0.05 * math.sin(PI * v) + 0.012 * math.sin(a * 26) * (1 - v * 0.4) + 0.012 * math.sin(a * 7 + 5 * v + seed); return (x + s * r * math.cos(a), y + s * r * math.sin(a), s * (0.02 + WH * v))
    def roof(u, v):
        a = 2 * PI * u; e = 1 - v; r = 0.34 + (R0 + 0.1 - 0.34) * e; sag = -0.07 * math.sin(PI * v) ; return (x + s * (r + 0.008 * math.sin(a * 26)) * math.cos(a), y + s * (r + 0.008 * math.sin(a * 26)) * math.sin(a), s * (WH - 0.02 + 0.98 * v ** 0.9 + sag + 0.012 * abs(math.sin(a * 13))))
    grid(wall, felt, 156, 8); grid(roof, felt, 156, 12)
    hb = cloth('horn_red', horns(1, 0x7a2028, 0xe6c88a, 0x20304c)); band(x, y, s * (R0 + 0.075), s * (R0 + 0.075), s * (WH - 0.27), s * (WH - 0.03), hb, 96, 26)
    hb2 = cloth('horn_blue', horns(1, 0x22365a, 0xd8b878, 0x7a2028)); band(x, y, s * (R0 + 0.06), s * (R0 + 0.066), s * 0.02, s * 0.17, hb2, 96, 30)
    band(x, y, s * (R0 + 0.125), s * (R0 - 0.02), s * (WH - 0.03), s * (WH + 0.115), cloth('trim', horns(1, 0xb98a46, 0x5a2a24, 0x3a1c1c)), 96, 34)
    rope = mat(0x8a6a48, 1, c2=0x5a4430)
    for i in range(16):   # ropes from the ring down to the wall
        a = 2 * PI * (i + 0.5) / 16; b_ = a + 0.2 * (1 if i % 2 else -1); tube([(x + s * 0.4 * math.cos(a), y + s * 0.4 * math.sin(a), s * (WH + 0.97)), (x + s * 1.1 * math.cos((a + b_) / 2), y + s * 1.1 * math.sin((a + b_) / 2), s * (WH + 0.39)), (x + s * (R0 + 0.13) * math.cos(b_), y + s * (R0 + 0.13) * math.sin(b_), s * (WH + 0.05)), (x + s * (R0 + 0.09) * math.cos(b_), y + s * (R0 + 0.09) * math.sin(b_), s * (WH - 0.5))], 0.013 * s, rope, 5)
    for h in (0.48, 0.78): band(x, y, s * (R0 + 0.066), s * (R0 + 0.066), s * h, s * (h + 0.035), rope, 72)
    wd = WOOD(0x6a3c22, 0x3a2012); cyl(x, y, s * (WH + 0.99), s * 0.38, s * 0.12, wd, s * 0.33, 24)
    for i in range(6): a = PI * i / 6; tube([(x - s * 0.34 * math.cos(a), y - s * 0.34 * math.sin(a), s * (WH + 1.03)), (x, y, s * (WH + 1.17)), (x + s * 0.34 * math.cos(a), y + s * 0.34 * math.sin(a), s * (WH + 1.03))], 0.018 * s, wd, 5)
    ball(x, y, s * (WH + 1.0), 0.24 * s, glowm(0xff9a48, 1.6 * warm), (1, 1, 0.3), 12)
    if not door: return
    c, q = math.cos(face), math.sin(face); T = lambda u, d, z: (x + s * ((R0 + d) * c - u * q), y + s * ((R0 + d) * q + u * c), s * z); rz = face + PI / 2; red = WOOD(0x8a2e26, 0x5a1c1c); gd = mat(0xd8a24a, 0.4, metal=0.7)
    for u in (-0.43, 0.43): box(*T(u, 0.06, 0.62), 0.12 * s, 0.24 * s, 1.26 * s, red, (0, 0, rz), 0.02); box(*T(u, 0.2, 0.62), 0.05 * s, 0.03 * s, 1.16 * s, gd, (0, 0, rz), 0.005)
    box(*T(0, 0.07, 1.2), 1.0 * s, 0.28 * s, 0.14 * s, red, (0, 0, rz), 0.02); box(*T(0, 0.05, 0.05), 0.98 * s, 0.32 * s, 0.1 * s, wd, (0, 0, rz), 0.02); box(*T(0, 0.22, 1.2), 0.8 * s, 0.03 * s, 0.06 * s, gd, (0, 0, rz), 0.005)
    # the warm inside, a felt curtain drawn to one side
    P = [T(-0.37, 0.04, 0.1), T(0.37, 0.04, 0.1), T(0.37, 0.04, 1.13), T(-0.37, 0.04, 1.13)]; quad(P, glowm(0xffa24c, 2.6 * warm))
    quad([T(0.02, 0.12, 0.1), T(0.38, 0.12, 0.1), T(0.38, 0.12, 1.13), T(0.2, 0.12, 1.13)], cloth('curt', horns(4, 0x8a5a34, 0x4a2a20, 0x6a2026)), 10, 6, lambda a, b: (0.03 * s * math.sin(a * 9), 0.03 * s * math.sin(a * 9 + 1), 0))
    tube([T(0.2, 0.0, 0.7), T(0.12, 0.0, 0.72), T(0.04, 0.0, 0.66)], 0.02 * s, wd); cyl(*T(-0.15, -0.0, 0.52), 0.07 * s, 0.1 * s, wd)
    light(*T(-0.05, 0.55, 0.62), 26 * s * s * warm, 0xff9440, 0.2, FL)
GERS = [(2.45, 7.5, 2.4), (-3.7, 12.6, 2.3), (4.2, 19.5, 2.2), (-1.0, 24, 2.2), (-9.5, 22, 2.3)]

# ---- the horse at rest: a skeleton with thickness
def skin(P, E, m, loc, rot, s=1, lv=2):
    me = bpy.data.meshes.new('sk'); me.from_pydata([p[:3] for p in P], E, []); o = obj(me, m, loc, (0, 0, rot)); o.scale = (s, s, s); md = o.modifiers.new('s', 'SKIN'); md.use_smooth_shade = True
    for i, p in enumerate(P): r = p[3]; o.data.skin_vertices[0].data[i].radius = (r, p[4] if len(p) > 4 else r)
    o.data.skin_vertices[0].data[0].use_root = True; o.modifiers.new('b', 'SUBSURF').render_levels = lv; return o
def horse(x, y, z, s, rot, c=0x8f8a92, c2=0x5c5866):
    m = mat(c, 0.75, c2=c2, sc=3, bump=0.1); P = [(0, 0, 1.12, 0.27, 0.29), (0.34, 0, 1.13, 0.26, 0.30), (0.58, 0, 1.13, 0.2, 0.27), (-0.34, 0, 1.15, 0.26, 0.27), (-0.6, 0, 1.13, 0.2, 0.23)]; E = [(0, 1), (1, 2), (0, 3), (3, 4)]
    def ch(a, L):
        i = a
        for q in L: P.append(q); E.append((i, len(P) - 1)); i = len(P) - 1
    ch(2, [(0.78, 0.0, 1.0, 0.13, 0.19), (0.98, 0.02, 0.76, 0.1, 0.14), (1.12, 0.04, 0.54, 0.09, 0.11), (1.2, 0.05, 0.4, 0.085, 0.1), (1.25, 0.06, 0.22, 0.065, 0.07), (1.27, 0.06, 0.1, 0.055, 0.055)])
    for q in (-1, 1):
        d = 0.09 * q; ch(1, [(0.42 + d, 0.13 * q, 0.86, 0.1, 0.12), (0.43 + d, 0.14 * q, 0.56, 0.058, 0.065), (0.42 + d * 1.3, 0.14 * q, 0.3, 0.036, 0.04), (0.42 + d * 1.4, 0.14 * q, 0.1, 0.04, 0.045), (0.45 + d * 1.4, 0.14 * q, 0.02, 0.055, 0.06)])
        ch(3, [(-0.5 + d, 0.13 * q, 0.86, 0.12, 0.17), (-0.5 + d, 0.14 * q, 0.62, 0.075, 0.085), (-0.62 + d, 0.14 * q, 0.42, 0.045, 0.05), (-0.58 + d, 0.14 * q, 0.12, 0.038, 0.042), (-0.55 + d, 0.14 * q, 0.02, 0.055, 0.06)])
    skin(P, E, m, (x, y, z), rot, s); C, Q = math.cos(rot), math.sin(rot); T = lambda a, b, h: (x + s * (a * C - b * Q), y + s * (a * Q + b * C), z + s * h); hr = mat(0x241e2a, 0.9, c2=0x14101a)
    for i in range(9): u = (i - 4) * 0.012; tube([T(-0.74, u, 1.2), T(-0.9, u * 2, 1.1), T(-0.93, u * 3.5, 0.75), T(-0.88 - abs(u), u * 4, 0.32 + 0.03 * (i % 3))], 0.022 * s, hr, 5)
    for i in range(16): t = i / 15; a, h = 0.6 + 0.5 * t, 1.38 - 0.62 * t - 0.12 * t * t; tube([T(a, 0.02, h), T(a + 0.06, 0.1, h - 0.04), T(a + 0.03, 0.15, h - 0.24)], 0.018 * s, hr, 5)
    for q in (-1, 1): tube([T(1.12, 0.04 + 0.055 * q, 0.63), T(1.1, 0.05 + 0.08 * q, 0.75)], 0.022 * s, m, 6)
    # a felt saddle cloth and a high wooden saddle
    sd = cloth('sadc', horns(3, 0x7a2028, 0xe0bc78, 0x22365a))
    for q in (-1, 1): quad([T(-0.28, 0.31 * q, 0.86), T(0.26, 0.31 * q, 0.86), T(0.26, 0.05 * q, 1.45), T(-0.28, 0.05 * q, 1.45)], sd, 4, 6, lambda a, b, q=q: (-Q * 0.08 * s * q * math.sin(PI * b), C * 0.08 * s * q * math.sin(PI * b), 0))
    box(*T(0, 0, 1.45), 0.44 * s, 0.24 * s, 0.07 * s, WOOD(0x5a3018, 0x32190e), (0, 0, rot), 0.03); box(*T(0.2, 0, 1.53), 0.07 * s, 0.2 * s, 0.2 * s, WOOD(0x8a5a2a), (0, 0, rot), 0.03); box(*T(-0.2, 0, 1.52), 0.07 * s, 0.24 * s, 0.17 * s, WOOD(0x8a5a2a), (0, 0, rot), 0.03)

# ---- far things
def ranges():
    rng = np.random.default_rng(3)
    from mathutils import noise
    def ridge(d, h, w, seed, c, snow, z0, nz=34, nx=220, PK=None):
        m = bpy.data.materials.new('rid'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 1; g = N.new('ShaderNodeNewGeometry'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sx.inputs[0]); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 0.35; no.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], no.inputs['Vector'])
        a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = h * 0.8; L.new(no.outputs['Fac'], a.inputs[0]); L.new(sx.outputs['Z'], a.inputs[2]); q = N.new('ShaderNodeMath'); q.operation = 'DIVIDE'; q.inputs[1].default_value = h * 1.6; L.new(a.outputs[0], q.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = snow; r.color_ramp.elements[1].position = snow + 0.05; r.color_ramp.elements[0].color = hexc(c); r.color_ramp.elements[1].color = hexc(0xe8eefc); L.new(q.outputs[0], r.inputs['Fac']); L.new(r.outputs[0], b.inputs['Base Color'])
        def f(u, v):
            x = (u - 0.5) * w; t = 1 - v; e = noise.fractal((x / w * 9 + seed, seed, 0), 1.0, 2.2, 6); pk = max(0.12, 0.5 + 0.75 * e) if not PK else max(max(0, a * (1 - abs(x - c) / b) ** 1.15 if abs(x - c) < b else 0) for c, a, b in PK) + 0.10 + 0.13 * noise.fractal((x / 7 + seed, seed, 0), 1.0, 2.2, 6); y = d - 0.55 * h * pk * v * 1.4; k = noise.ridged_multi_fractal((x / h * 1.1 + seed, v * 1.6, seed), 1.0, 2.1, 5, 0.9, 2.0)
            return (x, y - 0.18 * h * k * v * t * 2.2, z0 + h * pk * t ** 1.25 + 0.07 * h * (k - 1) * v)
        o = grid(f, m, nx, nz, smooth=False); return o
    ridge(128, 27, 170, 4.3, 0x4a567e, 0.55, -1, PK=[(-11, 0.80, 17), (5, 0.56, 13), (20, 0.70, 15), (-31, 0.66, 18), (38, 0.6, 16), (-52, 0.6, 20), (58, 0.7, 20)]); ridge(84, 9.5, 120, 9.1, 0x333c60, 0.93, -1); ridge(56, 3.6, 90, 14.7, 0x222c44, 1.2, -0.6)
def pine(x, y, z, h, seed):
    rd = random.Random(seed); cyl(x, y, z + h * 0.1, 0.03 * h, h * 0.25, WOOD(0x3a281e, 0x20140e)); m = mat(0x2c4a40, 1, c2=0x16281f, sc=3, bump=0.5)
    for i in range(7):
        t = i / 7; r = h * 0.21 * (1 - t) ** 0.85 + 0.03; zz = z + h * (0.14 + 0.8 * t); n = 13
        def f(bm, r=r, i=i):
            top = bm.verts.new((0, 0, h * 0.2)); R = [bm.verts.new((r * (1 if k % 2 else 0.68) * rd.uniform(0.85, 1.12) * math.cos(2 * PI * k / (2 * n)), r * (1 if k % 2 else 0.68) * rd.uniform(0.85, 1.12) * math.sin(2 * PI * k / (2 * n)), -h * 0.03 * (k % 2) + rd.uniform(-1, 1) * 0.006 * h)) for k in range(2 * n)]
            for k in range(2 * n): bm.faces.new((R[k], R[(k + 1) % (2 * n)], top))
        obj(mesh(f), m, (x, y, zz), (rd.uniform(-.05, .05), rd.uniform(-.05, .05), rd.uniform(0, 6)))

# ---- near the fire
def hearth(x, y):
    rd = random.Random(8)
    for i in range(13): a = 2 * PI * i / 13; rock(x + 0.36 * math.cos(a), y + 0.36 * math.sin(a), 0.05, rd.uniform(0.075, 0.115), STONE(0x827a86, 0x4a4452), s=(1.1, 0.9, 0.85), seed=30 + i)
    ball(x, y, 0.015, 0.3, mat(0x1c1618, 1, c2=0x0c0a0c), (1, 1, 0.12), 14); ball(x, y, 0.03, 0.2, glowm(0xff5a18, 3.0), (1, 1, 0.22), 12)
    ch = WOOD(0x3e2820, 0x161012)
    for i in range(6): a = i * PI / 3 + 0.3; tube([(x + 0.33 * math.cos(a), y + 0.33 * math.sin(a), 0.05), (x + 0.03 * math.cos(a), y + 0.03 * math.sin(a), 0.27)], 0.034, ch, 8)
def logseat(x, y, l, r, a): c, q = math.cos(a), math.sin(a); cyl(x, y, r * 0.92, r, l, WOOD(0x5e4230, 0x32221a), rot=(PI / 2, 0, a + PI / 2)); [cyl(x + e * c * (l / 2 + 0.004), y + e * q * (l / 2 + 0.004), r * 0.92, r * 0.86, 0.01, mat(0xb08a5c, 1, c2=0x7a5a3a, sc=14), rot=(PI / 2, 0, a + PI / 2)) for e in (-1, 1)]
def standard(x, y, h, c=0x201a24):   # a tug: a pole with a gilded ball and tails of horsehair
    cyl(x, y, h / 2, 0.026, h, WOOD(0x6a4426, 0x3a2414)); gd = mat(0xe0aa4c, 0.35, metal=0.85); ball(x, y, h + 0.07, 0.065, gd, n=14); lathe(x, y, h - 0.03, [(0.03, 0), (0.09, 0.02), (0.05, 0.06), (0.02, 0.08)], gd, 14); rd = random.Random(3)
    for i in range(34): a = 2 * PI * i / 34; r = 0.07; l = rd.uniform(0.4, 0.56); tube([(x + 0.04 * math.cos(a), y + 0.04 * math.sin(a), h - 0.02), (x + r * 1.15 * math.cos(a), y + r * 1.15 * math.sin(a), h - 0.12), (x + r * 1.1 * math.cos(a) + 0.03, y + r * math.sin(a), h - 0.12 - l * 0.6), (x + r * 0.75 * math.cos(a) + 0.08, y + r * 0.7 * math.sin(a), h - 0.1 - l)], 0.011, mat(c, 0.9, c2=0x382e3c), 5)
    quad([(x + 0.02, y, h - 1.02), (x + 0.62, y - 0.04, h - 0.95), (x + 0.6, y - 0.02, h - 0.72), (x + 0.02, y, h - 0.66)], cloth('penn', horns(2, 0x7a2028, 0xe6c88a, 0x20304c)), 14, 4, lambda a, b: (0, 0.05 * math.sin(a * 8), -0.12 * a + 0.03 * math.sin(a * 7 + 1)))
def rack(x, y, a):   # spears, a round shield and a bow on a wooden stand
    c, q = math.cos(a), math.sin(a); T = lambda u, d, z: (x + u * c - d * q, y + u * q + d * c, z); wd = WOOD(0x6a4426, 0x3a2414); ir = mat(0xb8c0d0, 0.3, metal=0.9); gd = mat(0xd8a24a, 0.35, metal=0.8)
    for u in (-0.42, 0.42): tube([T(u, -0.2, 0), T(u, 0, 1.0)], 0.028, wd); tube([T(u, 0.2, 0), T(u, 0, 1.0)], 0.028, wd)
    tube([T(-0.56, 0, 0.98), T(0.56, 0, 0.98)], 0.03, wd); tube([T(-0.46, 0, 0.42), T(0.46, 0, 0.42)], 0.022, wd)
    for u, h in ((-0.3, 1.86), (0.34, 1.72)): tube([T(u - 0.05, -0.22, 0.02), T(u + 0.03, 0.06, h)], 0.015, wd); lathe(*T(u + 0.034, 0.075, h), [(0.012, -0.04), (0.02, 0), (0.042, 0.07), (0.02, 0.18), (0, 0.27)], ir, 8); ball(*T(u + 0.03, 0.06, h - 0.05), 0.035, mat(0xa83a34, 1), (1, 1, 1.5), 8)
    sh = T(0.02, -0.17, 0.62); rx = PI / 2 - 0.16
    for r, d, m in ((0.33, 0.05, mat(0x7a2028, 0.7, c2=0x4a1420, sc=10)), (0.225, 0.075, mat(0x24405e, 0.7, c2=0x16283e, sc=10)), (0.15, 0.09, mat(0x7a2028, 0.7, c2=0x4a1420))): cyl(*sh, r, d, m, r * 0.96, 32, (rx, 0, a))
    for r in (0.33, 0.225): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.016, location=T(0.02, -0.2, 0.62), rotation=(rx, 0, a)); bpy.context.object.data.materials.append(gd)
    ball(*T(0.02, -0.235, 0.625), 0.07, gd, (1, 0.7, 1), 14)
    for i in range(8): b = 2 * PI * i / 8; ball(*T(0.02 + 0.275 * math.cos(b), -0.215 - 0.04 * math.sin(b), 0.62 + 0.272 * math.sin(b)), 0.02, gd, n=7)
    B = [(-0.5, 1.36), (-0.6, 1.22), (-0.56, 1.02), (-0.47, 0.88), (-0.45, 0.8), (-0.47, 0.72), (-0.56, 0.58), (-0.6, 0.38), (-0.5, 0.24)]; tube([T(u, -0.06, z) for u, z in B], 0.017, WOOD(0x8a5228, 0x4a2814)); tube([T(-0.5, -0.06, 1.36), T(-0.5, -0.06, 0.24)], 0.004, mat(0xe8dcc0))
def kettle(x, y, s): lathe(x, y, 0, [(0, 0.0), (0.12, 0.01), (0.17, 0.1), (0.14, 0.22), (0.08, 0.28), (0.075, 0.3), (0, 0.33)], mat(0xb8763a, 0.35, c2=0x7a4a24, metal=0.8), 20, sc=s); tube([(x + 0.14 * s, y, 0.12 * s), (x + 0.24 * s, y, 0.2 * s), (x + 0.27 * s, y, 0.29 * s)], 0.018 * s, mat(0xb8763a, 0.35, metal=0.8)); tube([(x - 0.09 * s, y, 0.28 * s), (x - 0.05 * s, y, 0.42 * s), (x + 0.05 * s, y, 0.42 * s), (x + 0.09 * s, y, 0.28 * s)], 0.01 * s, mat(0x3a2a20, 0.6, metal=0.6))
def lamppost(x, y, h, k=1.0):
    wd = WOOD(0x5a3a22, 0x32200f); tube([(x, y, 0), (x, y, h)], 0.03, wd); tube([(x, y, h - 0.05), (x + 0.15, y, h + 0.03), (x + 0.3, y, h - 0.02)], 0.018, wd); X = x + 0.3; z = h - 0.24; ir = mat(0x2c2830, 0.5, metal=0.8); lathe(X, y, z, [(0.02, 0.15), (0.075, 0.1), (0.09, 0.05), (0.09, -0.08), (0.06, -0.1)], glowm(0xffb050, 5), 8); cyl(X, y, z + 0.12, 0.1, 0.03, ir, 0.05, 8); cyl(X, y, z - 0.1, 0.085, 0.03, ir, n=8); tube([(X, y, z + 0.13), (X, y, h - 0.02)], 0.006, ir)
    for i in range(4): a = PI / 4 + i * PI / 2; tube([(X + 0.09 * math.cos(a), y + 0.09 * math.sin(a), z - 0.1), (X + 0.09 * math.cos(a), y + 0.09 * math.sin(a), z + 0.11)], 0.008, ir, 5)
    light(X, y - 0.16, z, 9 * k, 0xffa040, 0.08, FL)
def oba():
    hg = ground(); ranges()
    ger(2.45, 7.5, 1.3, math.radians(-134), 1); ger(-3.7, 12.6, 1.3, math.radians(-62), 2); ger(4.2, 19.5, 1.25, math.radians(-105), 3); ger(-1.0, 24, 1.25, math.radians(-90), 4, warm=0.8); ger(-9.5, 22, 1.3, math.radians(-60), 5)
    horse(-1.72, 8.0, hg(-1.72, 8.0), 1.0, math.radians(-14), 0xb8b2b8, 0x8a8490); horse(0.35, 15.5, hg(0.35, 15.5), 0.98, math.radians(200), 0x6a4a34, 0x3a2820)
    rd = random.Random(12)
    for i, (x, y) in enumerate([(-7.6, 27), (-6.1, 30), (-9.4, 29), (-4.6, 33), (7.6, 27), (9.2, 30), (6.2, 32), (10.8, 28), (-12, 33), (13, 33), (2.2, 36), (3.6, 38), (-2.6, 38), (0.4, 40), (-7.4, 38), (6.6, 40)]): pine(x, y, hg(x, y) - 0.1, rd.uniform(3.6, 5.6), i)
    hearth(*FIRE); logseat(-1.62, 1.75, 0.85, 0.12, 1.15); logseat(-0.72, 2.2, 0.95, 0.125, 0.1); kettle(-0.33, 1.12, 0.7)
    standard(-1.28, 3.9, 2.75); rack(1.2, 2.1, 0.32); box(1.62, 3.5, 0.2, 0.6, 0.42, 0.4, WOOD(0x6a4226, 0x3a2414), (0, 0, 0.3)); S.chest(1.55, 3.3, 0, 0.62, rot=0.35); S.pot(0.72, 3.9, 0, 0.62, 0x8a5236); S.pot(0.95, 4.1, 0, 0.44, 0x5a6a72)
    quad([(-0.78, -0.66, 0.018), (0.94, -0.66, 0.018), (0.94, 0.6, 0.018), (-0.78, 0.6, 0.018)], cloth('kilim', kilim(), bump=0.5), 60, 44, lambda a, b: (0, 0, 0.007 * math.sin(a * 21 + b * 7) * math.sin(b * 17) + 0.006))
    for q in (-0.78, 0.94):
        for i in range(30): y = -0.65 + 1.24 * i / 29; tube([(q, y, 0.014), (q + (0.07 if q > 0 else -0.07), y + 0.006 * math.sin(i * 7), 0.008)], 0.006, mat(0xc8b08a, 1), 4)
    # the fire's light: a low hot heart and a softer high one
    light(FIRE[0], FIRE[1] - 0.05, 0.42, 150, 0xff7a28, 0.16, FL); light(FIRE[0] + 0.05, FIRE[1] - 0.1, 0.95, 120, 0xff9a40, 0.3, FL)
    s = bpy.data.lights.new('moon', 'SUN'); s.energy = 2.6; s.color = hexc(0x9db4ff)[:3]; s.angle = 0.03; o = bpy.data.objects.new('moon', s); o.rotation_euler = Vector((-0.8, -0.2, -0.5)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); NL.append(o)
    a = bpy.data.lights.new('fill', 'AREA'); a.energy = 110; a.color = hexc(0x6a7cd8)[:3]; a.size = 7; o = bpy.data.objects.new('fill', a); o.location = (1.5, -4.5, 5); o.rotation_euler = (Vector((0, 3, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); NL.append(o)

def camera():
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 24 * FPX / PH; c.shift_y = (UP - PH / 2) / PH; c.clip_end = 400; o = bpy.data.objects.new('c', c); o.location = (0, CY, CZ); o.rotation_euler = (PI / 2, 0, 0); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
def render(which='hepsi', scale=2.0, smp=140):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); FL.clear(); NL.clear(); sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = hexc(0x3a4690); oba(); camera()
    r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'; sc.cycles.samples = int(smp); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02; sc.cycles.sample_clamp_indirect = 4; r.resolution_x, r.resolution_y = int(PW * scale), int(PH * scale); sc.view_settings.view_transform = 'Standard'; r.use_persistent_data = True; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4'))
    for n in (['gece', 'ates'] if which == 'hepsi' else [which]):
        f = n == 'ates'; bg.inputs[1].default_value = 0.0 if f else 0.55
        for o in FL: o.hide_render = not f
        for o in NL: o.hide_render = f
        for m in bpy.data.materials:
            if 'em' in m: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = m['em'] if f else 0
        r.filepath = os.path.join(OUT, n + '_raw.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    A = sys.argv[1:]
    if '--pack' in A:
        import oba_pack; oba_pack.pack()
    else: render(A[0] if A else 'hepsi', float(A[1]) if len(A) > 1 else 2.0, int(A[2]) if len(A) > 2 else 140)
