"""The start screen's place: a ledge above a wide valley at sundown. python cliff.py <bg|haze|hero|id> <width> <samples> [turn]"""
import sys, time; from hero import *; from rh import scene, go
W_, H_ = 270, 585; EYE = 1.56; DIST = 5.75; SUN = V3((.30, 1, .118)).normalized()   # towards the sun
HZ = .425   # where the horizon stands, from the top
def camera():
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(40); o = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; o.location = (.0, -DIST, EYE); o.rotation_euler = (PI / 2, 0, 0); c.shift_y = -(.5 - HZ); c.clip_end = 40000; c.clip_start = .1
def rockm(name, c, c2, g, sc=1.0, moss=None):   # stone in layers: colour by noise and height, green where it lies flat
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .95; q = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc, sc, sc * 2.6); L.new(q.outputs['Position'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; L.new(mp.outputs[0], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .66; e[0].color, e[1].color = hexc(c2), hexc(c); L.new(n.outputs[0], r.inputs[0]); s = N.new('ShaderNodeSeparateXYZ'); L.new(q.outputs['Normal'], s.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .7; L.new(n.outputs[0], a.inputs[0]); L.new(s.outputs[2], a.inputs[2]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = 1.02, 1.16; L.new(a.outputs[0], mr.inputs[0]); mx = N.new('ShaderNodeMixRGB'); L.new(mr.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = hexc(g); L.new(mx.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .12 / sc; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); MATS[name] = m; return m
rg = lambda p, o=5: noise.ridged_multi_fractal(V3(p), 1.0, 2.1, o, .9, 2.0)
fb = lambda p, o=5: noise.fractal(V3(p), 1.0, 2.1, o)
RIV = lambda y: float(np.interp(y, [400, 800, 1000, 1250, 1600, 2100, 3000, 4500, 8000], [-60, -95, -105, -40, 95, 215, 190, 330, 480])) + 14 * math.sin(y / 90)
def valley():
    F0 = -190
    def hgt(x, y): d = abs(x - RIV(y)); w = 30 + .030 * y; t = max(0, d - w); return F0 - 6 * max(0, 1 - d / w) + 3 + min(t * .10, 14) + 120 * (1 - math.exp(-max(0, t - 60 - .05 * y) / (260 + .05 * y))) * (.55 + .35 * rg((x / 420, y / 420, 3), 5)) * (1 + y / 6000) + 6 * fb((x / 60, y / 60, 1), 3)
    m = rockm('land', 0x6e6a48, 0x3e4a38, 0x55703a, .012); nx, ny = 230, 260
    grid(lambda u, v: (lambda y: (lambda x: (x, y, hgt(x, y)))((u - .5) * (420 + 1.15 * y)))(420 * (16 ** v)), m, nx, ny)
    w = bpy.data.materials.new('water'); w.use_nodes = True; b = w.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(0x2a5a74); b.inputs['Roughness'].default_value = .12; b.inputs['Metallic'].default_value = .5; b.inputs['Emission Color'].default_value = hexc(0xffa878); b.inputs['Emission Strength'].default_value = .42; n = w.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .10; bp = w.node_tree.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; q = w.node_tree.nodes.new('ShaderNodeNewGeometry'); w.node_tree.links.new(q.outputs[0], n.inputs[0]); w.node_tree.links.new(n.outputs[0], bp.inputs['Height']); w.node_tree.links.new(bp.outputs[0], b.inputs['Normal']); obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-3000, 400, F0), (3000, 400, F0), (3000, 7000, F0), (-3000, 7000, F0))])), w)
    # the forest: every pine three ragged cones
    rng = np.random.default_rng(4); B = [Bag(), Bag(), Bag()]; k = 0
    def pineV(h):
        V, F = [], []
        for z0, z1, r in ((.10, .52, .21), (.34, .76, .16), (.58, 1.0, .105)):
            o = len(V); n = 7; V += [(r * h * (1 + .2 * (i % 2)) * math.cos(2 * PI * i / n), r * h * (1 + .2 * (i % 2)) * math.sin(2 * PI * i / n), z0 * h) for i in range(n)] + [(0, 0, z1 * h)]; F += [(o + i, o + (i + 1) % n, o + n) for i in range(n)]
        return V, F
    while k < 15000:
        y = 520 * (9 ** rng.random()); x = (rng.random() - .5) * (300 + .75 * y); d = abs(x - RIV(y)) - 30 - .030 * y
        if d < 6 or fb((x / 150, y / 150, 7), 3) + .30 * (rng.random() - .5) < -.06: continue
        z = hgt(x, y); h = rng.uniform(11, 22) * (1 + y / 9000); a = rng.uniform(0, 6.28); c, s = math.cos(a), math.sin(a); B[k % 3].add(*pineV(h), np.array([[c, -s, 0, x], [s, c, 0, y], [0, 0, 1, z - 1]])); k += 1
    for b_, c, c2 in zip(B, (0x3c5a3a, 0x2c4a3c, 0x5a6a34), (0x20382c, 0x18302c, 0x34441f)): b_.done(mat(c, 1, c2=c2, sc=.06, bump=0))
    return hgt
def mountains():
    def ridge(d, h, w, seed, c, c2, sn, z0, PK, nx=300, nz=60):
        m = rockm(f'mt{seed}', c, c2, sn, 3.2 / h)
        def f(u, v):
            x = (u - .5) * w; pk = max([0] + [a * (1 - abs(x - q) / b_) ** 1.12 for q, a, b_ in PK if abs(x - q) < b_]) + .10 + .10 * fb((x / w * 34 + seed, seed, 0), 6); t = 1 - v; k = rg((x / h * .9 + seed, v * 1.5, seed), 6); return (x, d - .9 * h * pk * v - .30 * h * k * v * t * 1.8, z0 + h * pk * t ** 1.2 + .10 * h * (k - 1) * v * (1 - .5 * v))
        grid(f, m, nx, nz)
    ridge(8200, 2300, 5200, 4.3, 0x8a7a92, 0x4e4a70, 0xf4e6ee, -260, [(-1000, .50, 800), (-560, .34, 500), (-60, .40, 460), (330, .10, 300), (930, .50, 560), (1400, .74, 700), (-1500, .7, 700)])
    ridge(5200, 1050, 3600, 9.1, 0x7a6a74, 0x3e3c58, 0xd8c8d0, -230, [(-760, .52, 420), (-330, .22, 300), (90, .16, 260), (800, .78, 400), (1050, .9, 420), (-1100, .8, 400), (560, .22, 200)])
def spire(x, y, r, top, seed, bot=-200, lean=0, trees=6):
    m = rockm('spire', 0x8c7a72, 0x4a4252, 0x56703c, 5.0 / max(12, r)); H = top - bot; n = 120
    def f(u, v): a = 2 * PI * u; z = v; q = 1 + .38 * (1 - v) ** 1.6; k = rg((math.cos(a) * 1.3 + seed, math.sin(a) * 1.3, v * H / r * .30 + seed), 5); st = .07 * math.sin(v * H / r * 5 + 2 * fb((math.cos(a), math.sin(a), v * 4), 2)); R = r * q * (.72 + .26 * k + st) * (1 - .35 * max(0, v - .90) / .1 * .6); return (x + math.cos(a) * R + lean * v * v, y + math.sin(a) * R, bot + H * v + 1.5 * fb((math.cos(a) * 2, math.sin(a) * 2, seed), 3) * r / 12)
    grid(f, m, n, 170); 
    def cap(u, v): p = f(u, 1); q = v; return (p[0] * (1 - q) + (x + lean) * q, p[1] * (1 - q) + y * q, p[2] + r * .16 * math.sin(q * PI / 2) + r * .05 * fb((p[0] / r * 3 * (1 - q), p[1] / r * 3 * (1 - q), seed), 3))
    grid(cap, m, n, 14); rd = random.Random(seed)
    for i in range(trees): a, d = rd.uniform(0, 6.28), rd.uniform(0, .62) * r; fpine(x + lean + math.cos(a) * d, y + math.sin(a) * d, top + r * .10, rd.uniform(.55, 1.0) * max(7, r * .62), seed * 10 + i)
def fpine(x, y, z, h, seed):   # an old pine with layered boughs
    rd = random.Random(seed); cyl(x, y, z + h * .4, .022 * h, h * .85, WOOD(0x4a3228, 0x281a16), .006 * h, 8); B = Bag(); lean = rd.uniform(-.06, .06)
    for i in range(9):
        t = i / 9; r = h * .24 * (1 - t) ** .8 + .02 * h; zz = h * (.20 + .74 * t); n = 11
        for k in range(n):
            a = 2 * PI * (k + rd.random() * .6) / n; l = r * rd.uniform(.7, 1.15); w = l * .34; dx, dy = math.cos(a), math.sin(a); p = V3((x + lean * h * t, y, z + zz)); tip = p + V3((dx * l, dy * l, -.30 * l)); s = V3((-dy, dx, 0)) * w; mi = p + V3((dx * l * .55, dy * l * .55, -.05 * l)); B.add([p + V3((0, 0, .05 * h)), mi + s, tip, mi - s, mi + V3((0, 0, .06 * h * (1 - t) + .02 * h))], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)])
    B.done(mat([0x3e6a48, 0x2f5a4a, 0x587a3c][seed % 3], 1, c2=0x1c3a32, sc=3, bump=.2))
def falls(x, y, z0, z1, w, seed):   # a fall of water, frayed at its edges
    m = bpy.data.materials.new('fall'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; q = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.2 / w * 2, 1, .06 / w * 2); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 5; L.new(q.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .38, .60; e[0].color, e[1].color = hexc(0x5c5680), hexc(0xd8c4d4); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .16
    R_ = random.Random(seed)
    for k in range(11):   # many strands, each leaping from the edge at its own height
        t = (k / 10 - .5); wd = w * R_.uniform(.07, .24); a_, b_ = R_.uniform(0, .05), R_.uniform(.55, 1.0) if abs(t) > .3 else 1; k_ = R_.uniform(0, 90)
        grid(lambda u, v, t=t, wd=wd, a_=a_, b_=b_, k_=k_: (x + t * w * (1 + .7 * v) + (u - .5) * wd * (.5 + 1.1 * v) * (1 - .8 * v ** 6) + .20 * w * fb((k_, v * 5, seed), 3) + .05 * w * fb((k_ + u * 4, v * 22, seed), 2), y - 3 * v - 1.5 * R_.random() * 0 - .1 * k, z0 + (z1 - z0) * (a_ + (b_ - a_) * v)), m, 6, 60)
    for i in range(14): rd = random.Random(seed * 50 + i); ball(x + rd.uniform(-.9, .9) * w, y - 5, z1 + rd.uniform(-.1, .5) * w, w * rd.uniform(.25, .5), mat(0xe8e4f0, 1, c2=0xc0c8e0, sc=.3), n=8)
def giant():   # far off, taller than the hills: one of the old ones on the move
    st = dict(turn={'spine04': [(X, 16)], 'spine02': [(X, 16)], 'neck02': [(X, 10)], 'head': [(Z, 26), (X, 6)], 'upperleg01.L': [(X, -24)], 'lowerleg01.L': [(X, 22)], 'upperleg01.R': [(X, 15)], 'lowerleg01.R': [(X, 12)]}, arm={'R': dict(w=(-.52, -.42, .78), el=(-.9, .5, 0), hand=(0, -.3, -1), up=(0, -1, 0), curl=30), 'L': dict(w=(.60, .10, .74), el=(.9, .4, 0), hand=(.1, -.2, -1), up=(0, -1, 0), curl=30)})
    P, G, J, R = body([('macrodetails/caucasian-male-young', 1), ('macrodetails/universal-male-young-maxmuscle-maxweight', 1.15), ('torso/torso-vshape-incr', 1), ('head/head-fat-incr', .6)], st); me = bpy.data.meshes.new('g'); F = G['body']; ids = sorted({i for f in F for i in f}); ix = {v: i for i, v in enumerate(ids)}; hc = np.array(J['head.head']); Q = P[ids].copy(); hb = Q[:, 2] > hc[2] - .02; Q[hb] = hc + (Q[hb] - hc) * 1.0; me.from_pydata(Q.tolist(), [], [[ix[i] for i in f] for f in F]); m = rockm('giant', 0x9a8678, 0x3a3044, 0x5a6a44, .016)
    S_ = 372; a = math.radians(38); o = obj(me, m, (-250, 2500, -300), (0, 0, a), True); o.scale = (S_, S_, S_); sb = o.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 2; tx = bpy.data.textures.new('gt', 'MUSGRAVE'); tx.musgrave_type = 'RIDGED_MULTIFRACTAL'; tx.noise_scale = .13; tx.octaves = 5; dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = .013; dm.mid_level = .8; M = Matrix.Translation((-250, 2500, -300)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(S_, 4); H = np.array(R['head']); at = lambda p: M @ V3(hc + H @ np.array(p))
    for s in (-1, 1): sweep([at((s * x, y, z)) for x, y, z in ((.05, -.01, .13), (.11, .02, .17), (.17, .04, .23), (.19, .03, .31), (.165, -.01, .38), (.12, -.05, .42))], [15, 14.5, 12.5, 9.5, 6, 1], mat(0x6a5a50, .8, c2=0x3a3034, sc=.02), 10)
    e = bpy.data.materials.new('eye1'); e.use_nodes = True; b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = hexc(0xffb040); b.inputs['Emission Strength'].default_value = 9; ball(*at((.0, -.128, .078)), 6, e, n=10)
    # a mane of trees on its back and shoulders
    rd = random.Random(3); sk = Skin(np.array([tuple(M @ V3(p)) for p in Q]), [[ix[i] for i in f] for f in F]); n = 0
    while n < 150:
        x, y = rd.uniform(-.34, .34), rd.uniform(-.2, .35); h = sk.b.ray_cast(M @ V3((x, y, 2.4)), V3((0, 0, -1)), 900)
        if h[0] and h[1].z > .35 and h[0].z > -300 + 1.02 * S_ and (h[0] - at((0, 0, .1))).length > 62: cyl(*(h[0] + V3((0, 0, 8))), 5, rd.uniform(14, 26), mat(0x34503c, 1, c2=0x1c3228, sc=.1), 0, 6, smooth=False)
        n += 1
def ledge():
    m = rockm('ledge', 0x9a8478, 0x54464e, 0x5e7a3a, 1.25); rd = np.random.default_rng(8); edge = lambda x: 1.15 + .35 * math.sin(x * 1.9 + .6) + .22 * math.sin(x * 4.7)
    def f(u, v):
        x = (u - .5) * 7.5; y = -6 + v * 9.2; e = edge(x); z = .06 * fb((x * .9, y * .9, 2), 5) * (0.35 if math.hypot(x, y) < .8 else 1)
        if y > e: t = y - e; return (x, e + .25 * t + .20 * fb((x * 2, t * 2, 5), 4), z - 2.4 * t - .4 * rg((x * 1.3, t * 1.5, 1), 4) * min(1, t * 3))
        return (x, y, z)
    grid(f, m, 200, 230); from mathutils.bvhtree import BVHTree as BT; pts = []; hg = lambda x, y: .06 * fb((x * .9, y * .9, 2), 5) * (.35 if math.hypot(x, y) < .8 else 1)
    for i in range(46):   # stones on the ledge, more towards the brink
        x = rd.uniform(-2.2, 2.2); y = rd.uniform(-2.0, 1.1)
        if math.hypot(x, y) < .62 or (abs(x) < .7 and y < 0): continue
        rock(x, y, hg(x, y) + .01, rd.uniform(.03, .12), m, (1, 1, .7), i)
    for x, y, r, sz, s in ((-1.02, .72, .34, .8, 3), (1.12, .80, .40, .9, 5), (1.40, .35, .28, .8, 6), (-1.32, .28, .24, .8, 8), (.72, 1.0, .18, .8, 9)): o = rock(x, y, .05, r, m, (1.1, .9, sz), s); sb = o.modifiers.new('b', 'BEVEL'); sb.width = .02; sb.segments = 1
    V, F = [], []; V2, F2 = [], []; k = 0
    def blade(V, F, x, y, h, w, lx, ly): a = rd.uniform(0, 3.14); z = hg(x, y) - .01; c, s = math.cos(a) * w, math.sin(a) * w; i = len(V); V += [(x - c, y - s, z), (x + c, y + s, z), (x + lx * .35 - c * .8, y + ly * .35 - s * .8, z + h * .55), (x + lx * .35 + c * .8, y + ly * .35 + s * .8, z + h * .55), (x + lx, y + ly, z + h)]; F += [(i, i + 1, i + 3, i + 2), (i + 2, i + 3, i + 4)]
    while k < 15000:   # grass in the wind, thick at the sides and the brink
        x = rd.uniform(-2.4, 2.4); y = rd.uniform(-2.6, 1.25); d = math.hypot(x * .9, y); q = fb((x * 1.6, y * 1.6, 4), 3)
        if d < .55 or y > edge(x) - .02 or q + .35 * min(1.6, d) + .25 * rd.random() < .42: continue
        h = rd.uniform(.05, .17) * (1.5 if rd.random() < .15 else 1); blade(*((V, F) if k % 4 else (V2, F2)), x, y, h, .0055, h * rd.uniform(.25, .75), h * rd.uniform(0, .3)); k += 1
    for V_, F_, c, c2 in ((V, F, 0x7a9a44, 0x3e6a38), (V2, F2, 0xc8b45a, 0x8a8a3c)): me = bpy.data.meshes.new('gr'); me.from_pydata(V_, [], F_); obj(me, mat(c, .9, c2=c2, sc=2, bump=0))
    for i in range(120):   # poppies and pale stars
        x = rd.uniform(-1.5, 1.5); y = rd.uniform(-1.6, .95)
        if math.hypot(x, y) < .66 or fb((x * 2, y * 2, 9), 2) < -.05: continue
        h = rd.uniform(.08, .17); z = hg(x, y); c = [0xe04030, 0xf4ecf8, 0xe04030, 0xf0b840][i % 4]
        for a in range(5): q = a * 1.2566; ball(x + .02 + math.cos(q) * .010, y + math.sin(q) * .010, z + h, .0085, mat(c, .7), n=5)
        ball(x + .02, y - .004, z + h + .004, .006, mat(0x3a2418 if c == 0xe04030 else 0xf0c040, .7), n=5)
def balbal(x, y, rot):   # a stone ancestor, cup in hand, moss on the shoulders
    m = rockm('balbal', 0x8a8280, 0x4e4a56, 0x66803c, 5.0); M = Matrix.Translation((x, y, -.03)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(.05, 4, 'Y')
    def blob(p, r, s, e=(0, 0, 0)): o = ball(0, 0, 0, r, m, n=18); o.matrix_world = M @ Matrix.Translation(p) @ Matrix.Rotation(e[1], 4, 'Y') @ Matrix.Rotation(e[0], 4, 'X') @ Matrix.Diagonal((*s, 1)); return o
    def f(u, v): a = 2 * PI * u; z = v * .86; r = np.interp(v, [0, .3, .62, .80, .93, 1], [.205, .20, .215, .205, .12, .0]); k = 1 + .05 * fb((math.cos(a) * 2, math.sin(a) * 2, z * 4), 4); p = M @ V3((math.copysign(abs(math.cos(a)) ** .75, math.cos(a)) * r * k, math.copysign(abs(math.sin(a)) ** .75, math.sin(a)) * r * .62 * k, z)); return tuple(p)
    grid(f, m, 48, 40); blob((0, -.02, .98), .15, (.86, .78, 1.12)); blob((0, -.125, .985), .03, (.8, .8, 2.0)); blob((0, -.115, 1.045), .055, (1.75, .5, .32)); [blob((s * .052, -.112, 1.010), .024, (1.25, .5, .7)) for s in (-1, 1)]; [blob((s * .03, -.128, .925), .03, (1.3, .5, .32), (0, s * .35)) for s in (-1, 1)]; blob((0, -.012, 1.10), .155, (.92, .86, .55))
    for s in (-1, 1): sweep([M @ V3(p) for p in ((s * .205, -.02, .70), (s * .225, -.08, .56), (s * .15, -.145, .47), (s * .04, -.165, .50))], [.05, .046, .04, .034], m, 10)
    lathe(*(M @ V3((0, -.175, .50))), [(.012, -.05), (.03, -.045), (.012, -.02), (.04, .02), (.043, .05), (.034, .05)], m, 14); o = sweep([M @ V3((.19 * math.cos(a), -.004 + .135 * math.sin(a), .36)) for a in np.linspace(0, 2 * PI, 30)], [.016] * 30, m, 6, False)
def sunlight(k=1): 
    l = bpy.data.lights.new('s', 'SUN'); l.energy = 5.2 * k; l.color = hexc(0xffa862)[:3]; l.angle = .03; o = bpy.data.objects.new('s', l); o.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    w = bpy.context.scene.world; N, L = w.node_tree.nodes, w.node_tree.links; b = N['Background']; t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(t.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; [e.new(.5) for _ in range(2)]
    for q, (p, c) in zip(e, ((.0, 0x3a2c4c), (.5, 0xffb070), (.60, 0xc06a90), (1, 0x4a5aa0))): q.position = p; q.color = hexc(c)
    m = N.new('ShaderNodeMapRange'); m.inputs[1].default_value = -1; L.new(s.outputs[2], m.inputs[0]); L.new(m.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = .62 * k
def flatten(kind):
    """haze: the distance as a grey; id: every material its own flat colour"""
    for i, m in enumerate(sorted({s.material.name for o in bpy.data.objects for s in o.material_slots if s.material})):
        m = bpy.data.materials[m]; N, L = m.node_tree.nodes, m.node_tree.links; o = [n for n in N if n.type == 'OUTPUT_MATERIAL'][0]; e = N.new('ShaderNodeEmission'); L.new(e.outputs[0], o.inputs[0])
        if kind == 'haze': c = N.new('ShaderNodeCameraData'); q = N.new('ShaderNodeMath'); q.operation = 'LOGARITHM'; q.inputs[1].default_value = 10; L.new(c.outputs['View Distance'], q.inputs[0]); q2 = N.new('ShaderNodeMath'); q2.operation = 'MULTIPLY'; q2.inputs[1].default_value = .23; L.new(q.outputs[0], q2.inputs[0]); L.new(q2.outputs[0], e.inputs[0])
        else: k = i + 1; e.inputs[0].default_value = ((k % 5) / 4, (k // 5 % 5) / 4, (k // 25 % 5) / 4, 1); print('ID', k, m.name)
    s = bpy.context.scene; s.view_settings.view_transform = 'Raw'
if __name__ == '__main__':
    k, w, smp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); turn = float(sys.argv[4]) if len(sys.argv) > 4 else 0; tag = sys.argv[5] if len(sys.argv) > 5 else ''; t = time.time(); s = scene(); s.render.film_transparent = True
    if k in ('bg', 'haze'):
        valley(); mountains(); giant(); ledge(); balbal(-.90, .10, .42); spire(-31.5, 165, 9, -3, 3, trees=5); spire(77, 420, 24, 2, 5, trees=8); spire(-118, 640, 30, -20, 7, trees=9); spire(118, 760, 34, -40, 11, trees=9); spire(22, 900, 26, -120, 13, trees=7); falls(-103, 608, -28, -170, 7, 2); falls(54.5, 392, -1, -150, 4.2, 4)
    if k in ('hero', 'id'):
        hero(); r = bpy.data.objects.new('r', None); s.collection.objects.link(r); [setattr(o, 'parent', r) for o in list(bpy.data.objects) if o.parent is None and o is not r]; r.rotation_euler = (0, 0, math.radians(turn))
        fl = obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-4, -4, 0), (4, -4, 0), (4, 2, 0), (-4, 2, 0))])), mat(0x7a7048)); fl.visible_camera = False
    print('built', round(time.time() - t), len(bpy.data.objects), flush=True); camera()
    if k in ('haze', 'id'): flatten(k)
    else:
        sunlight()
        if k == 'hero': area((-2.2, -4.4, 2.4), (0, 0, 1.3), 300, 0xffe2c4, 2.0); area((2.8, -1.2, 1.2), (0, 0, 1.1), 60, 0xa090ff, 1.5); area((1.6, 2.6, 2.4), (0, 0, 1.4), 170, 0xffa050, .9)
        else: area((-3, -5, 4), (0, 0, 0), 160, 0xffd8c0, 3)
    vt = s.view_settings.view_transform; f = f'w/s_{k}{tag}.png'; r = s.render; go.__globals__['bpy']; w2 = w; h2 = round(w * H_ / W_)
    r.engine = 'CYCLES'; s.cycles.samples = smp; s.cycles.use_denoising = k in ('bg', 'hero'); s.cycles.max_bounces = 4; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16' if k == 'haze' else '8'; r.resolution_x, r.resolution_y = w2, h2; r.filepath = f; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); r.film_transparent = True; s.view_settings.view_transform = 'Raw' if k in ('haze', 'id') else 'Standard'
    if k == 'id': r.filter_size = .01
    bpy.ops.render.render(write_still=True); print('all', round(time.time() - t))
