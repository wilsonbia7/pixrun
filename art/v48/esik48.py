"""V48 · the start page: the head of a road above a valley, mountains, a lake, a small camp. python esik48.py <dag|vadi|kamp|on> <gun|gece|ates|maske|uzak> [samples] [scale]
→ w/e_<sheet>_<light>.png. Same frame as the old cliff (340 x 680 art units, 35 of them above the picture), so the page keeps counting as it did.
ASSET SLOT (menu scene 48): one function per thing; SHEETS says what stands in which sheet"""
import sys, os, time; HR = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HR + '/../v38', HR + '/..']; os.chdir(HR + '/../v38')
from cliff import *; import cliff as CL
os.chdir(HR); import oba as O; O.MATS = MATS
from mathutils import noise as NS
AW, AH, TOP = 340, 680, 35; EYE, DIST, HZ = 2.1, 7.2, .425; FY = 292.5 / math.tan(math.radians(20))   # art units per radian
SUNX = 46   # the sun, units right of the middle
SUN48 = V3((SUNX / FY, 1, .075)).normalized(); HEARTH = (-1.42, 4.6); TENT = (-2.75, 15.5, 1.0)
def cam():
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle_y = 2 * math.atan(AH / 2 / FY); o = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; o.location = (0, -DIST, EYE); o.rotation_euler = (PI / 2, 0, 0); c.shift_y = -(.5 - (HZ * 585 + TOP) / AH); c.clip_end = 60000; c.clip_start = .05
ux = lambda x, D: x * D / FY   # a place x units right of the middle at the distance D, in metres
# ---- the mountains: ribs and gullies cut into them, snow on what lies flat
def snowy(name, c, c2, sn, z0, z1, sc):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .9; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); sn_ = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], sn_.inputs[0])
    def tex(k, d=9, r=.6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = k; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = r; L.new(g.outputs['Position'], n.inputs['Vector']); return n.outputs[0]
    def mth(op, a, b_=None, c_=None):
        q = N.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b_, c_)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    n1 = tex(sc); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .64; e[0].color, e[1].color = hexc(c2), hexc(c); L.new(n1, r.inputs[0])
    h = mth('DIVIDE', mth('SUBTRACT', s.outputs[2], z0), z1 - z0); k = mth('ADD', mth('MULTIPLY_ADD', sn_.outputs[2], .75, mth('MULTIPLY', h, .75)), mth('MULTIPLY', mth('SUBTRACT', tex(sc * 2.4, 7), .5), .8)); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = .80, .88; L.new(k, mr.inputs[0])
    mx = N.new('ShaderNodeMixRGB'); L.new(mr.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = hexc(sn); L.new(mx.outputs[0], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .22 / sc; L.new(tex(sc * 3, 6), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def range_(D, PK, base, seed, m, depth=.55, nx=760, nz=230, spread=1.0, rough=1.0):   # PK: peaks (x, height over the horizon, half width) in art units
    W_ = 420
    XS, HS_ = [a for a, _ in PK], [b for _, b in PK]
    def hs(x): return float(np.interp(x, XS, HS_)) + 7 * rough * NS.fractal(V3((x / 30 + seed, seed, 0)), 1, 2.1, 7) + 2.4 * rough * NS.fractal(V3((x / 6 + seed, seed, 3)), .9, 2.1, 4)
    C = [hs(-W_ / 2 + W_ * i / nx) for i in range(nx + 1)]; k_ = D / FY
    def f(u, v):
        x = (u - .5) * W_; c = C[min(nx, int(round(u * nx)))]; z = c * (1 - v) ** 1.12 - 26 * v; k = NS.ridged_multi_fractal(V3((x / 30 + seed + .25 * v, v * 1.05 + seed, seed)), 1, 2.1, 7, .9, 2.0); k2 = NS.ridged_multi_fractal(V3((x / 9 + seed, v * 2.4, seed + 5)), .9, 2.1, 5, .9, 2.0)
        e = (v * (1 - v)) ** .5; return (ux(x * spread, D), D - depth * D * .18 * v - (k * .085 + k2 * .030) * D * .5 * e, EYE + (z + (k - .9) * 6.5 * e * rough + (k2 - .9) * 2.2 * e * rough) * k_)
    return grid(f, m, nx, nz)
def dag():
    k = FY; D = 26000; range_(D, [(-215, 70), (-176, 92), (-146, 74), (-112, 128), (-92, 98), (-70, 104), (-48, 70), (-26, 76), (-6, 50), (18, 36), (44, 16), (66, 30), (88, 66), (102, 60), (124, 112), (146, 88), (172, 116), (215, 70)], 16, 3.7, snowy('d1', 0x7c7090, 0x453f66, 0xfaf0f4, EYE - 10 * D / k, EYE + 100 * D / k, 1 / 760))
    D = 16000; range_(D, [(-215, 60), (-180, 68), (-150, 44), (-118, 56), (-92, 36), (-66, 42), (-40, 24), (-12, 18), (20, 9), (46, 4), (74, 14), (98, 36), (118, 30), (150, 62), (180, 50), (215, 66)], 6, 9.2, snowy('d2', 0x6c627e, 0x38355a, 0xe8e0ee, EYE - 10 * D / k, EYE + 86 * D / k, 1 / 440))
# ---- the valley: a lake, woods, the road that climbs to the gap under the sun
ROAD = [(560, 22), (760, 30), (1000, 58), (1400, 78), (2200, 84), (3200, 74), (4200, 50), (5000, 28), (5800, 40), (6600, 62), (7600, 58), (8600, 42), (9800, 46)]   # distance, units right of the middle
def rx(D): return float(np.interp(D, [a for a, _ in ROAD], [b for _, b in ROAD])) + 3 * math.sin(D / 90)
def land_z(x, D):   # metres; x in units
    up = np.interp(D, [300, 4200, 5200, 7000, 9800, 11500], [-46, -48, -20, 90, 250, 300]); s = np.interp(D, [600, 2000, 4500, 7000, 11000], [5, 14, 70, 150, 240]); n = NS.fractal(V3((x / 60 + 3, math.log(D) * 5, 2)), 1, 2.1, 6); side = min(1.6, max(0, (abs(x - 20) - 66) / 90)); return up + s * (n * .42 + side * 1.1) + 1.5 * NS.fractal(V3((x / 7, math.log(D) * 40, 1)), 1, 2.1, 3)
LAKE = lambda x, D: ((x + 8) / 84) ** 2 + ((math.log(D) - math.log(2350)) / .52) ** 2 + .30 * NS.fractal(V3((x / 22, D / 260, 8)), 1, 2, 3)
def vadi():
    m = rockm('vland', 0x7c7448, 0x46543a, 0x5c7a3c, .010)
    def f(u, v):
        D = 320 * (11500 / 320) ** v; x = (u - .5) * 420; z = land_z(x, D); l = LAKE(x, D)
        if l < 1.5: z = z + (-62 - z) * min(1, (1.5 - l) / .4)
        d = abs(x - rx(D)); w = 5200 / D
        if D > 560 and D < 9800 and d < w * 3: z = z - 1.2 * max(0, 1 - d / (w * 3))
        return (ux(x, D), D - DIST, z)
    grid(f, m, 420, 620); w = bpy.data.materials.new('water'); w.use_nodes = True; b = w.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(0x3a5a78); b.inputs['Roughness'].default_value = .08; b.inputs['Metallic'].default_value = .75; obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-1500, 900, -51), (1500, 900, -51), (1500, 5000, -51), (-1500, 5000, -51))])), w)
    rm_ = mat(0xd8b88c, 1, c2=0xa8845e, sc=.05, bump=0); rm_.name = 'yol'; ds = [560 * (9800 / 560) ** (i / 420) for i in range(421)]
    def r(u, v): D = ds[min(420, int(round(v * 420)))]; w_ = (2.6 + 2200 / D) * (1 + .14 * math.sin(D / 31)); x = rx(D) + (u - .5) * w_; z = land_z(rx(D), D); return (ux(x, D), D - DIST, z + .9)
    grid(r, rm_, 4, 420)
    rng = np.random.default_rng(4); B = [Bag(), Bag(), Bag()]; k = 0; t = 0
    def pineV(h):
        V, F = [], []
        for z0, z1, r_ in ((.06, .46, .23), (.26, .66, .18), (.46, .84, .13), (.64, 1.0, .08)):
            o = len(V); n = 9; V += [(r_ * h * (1 + .28 * (i % 2)) * math.cos(2 * PI * i / n), r_ * h * (1 + .28 * (i % 2)) * math.sin(2 * PI * i / n), z0 * h) for i in range(n)] + [(0, 0, z1 * h)]; F += [(o + i, o + (i + 1) % n, o + n) for i in range(n)]
        return V, F
    while k < 8000 and t < 200000:
        t += 1; D = 480 * (21 ** rng.random()); x = (rng.random() - .5) * 400
        if abs(x - rx(D)) < 5 + 2600 / D or LAKE(x, D) < 1.62 or NS.fractal(V3((x / 24, math.log(D) * 9, 7)), 1, 2, 3) + .3 * (rng.random() - .5) < .04: continue
        h = rng.uniform(10, 19) * (1 + D / 5200); a = rng.uniform(0, 6.28); c, s = math.cos(a), math.sin(a); B[k % 3].add(*pineV(h), np.array([[c, -s, 0, ux(x, D)], [s, c, 0, D - DIST], [0, 0, 1, land_z(x, D) - 1]])); k += 1
    for i, (b_, c, c2) in enumerate(zip(B, (0x40603c, 0x30503e, 0x66743a), (0x20382c, 0x18302c, 0x34441f))): mm = mat(c, 1, c2=c2, sc=.06, bump=0); b_.done(mm)
    # stone towers of an old wall, on the slopes beside the gap
    for D, x, h in ((4600, 84, 60), (7200, 18, 90), (8400, 76, 100)):
        z = land_z(x, D); st = rockm('kule', 0x9a8c84, 0x564c58, 0x6a7a44, .05); X_, Y_ = ux(x, D), D - DIST; cyl(X_, Y_, z + h * .5, h * .20, h * 1.1, st, h * .16, 9); cyl(X_, Y_, z + h * 1.08, h * .22, h * .13, st, h * .22, 9)
        for a in range(7): q = a * 2 * PI / 7; box(X_ + math.cos(q) * h * .19, Y_ + math.sin(q) * h * .19, z + h * 1.20, h * .08, h * .08, h * .12, st)
# ---- where we stand: the plateau, the paved head of the road, grass, the camp
EDGE = lambda x: 19.5 + 1.6 * math.sin(x * .35 + 1) + .7 * math.sin(x * 1.1)
PATH = lambda y: float(np.interp(y, [-6, 0, 3, 7, 12, 17, 21], [0, 0, .30, .95, 1.30, .85, .30]))
WIDE = lambda y: float(np.interp(y, [-6, 0, 4, 20], [.92, .86, .80, .90]))
def gz(x, y): return .07 * fb((x * .5, y * .5, 2), 4) * min(1, max(0, (math.hypot(x, y) - .7) / 1.2)) + .10 * max(0, abs(x - PATH(y)) - 1.3) * (.5 + .5 * math.sin(y * .5 + x)) * .5
def zemin():
    m = rockm('toprak', 0x86704e, 0x54443a, 0x5a7238, .9)
    def f(u, v):
        x = (u - .5) * (9 + 14 * v); y = -5.5 + 30 * v ** 1.5; e = EDGE(x); z = gz(x, y) - (.05 if abs(x - PATH(y)) < WIDE(y) else 0)
        if y > e: t = y - e; return (x, e + .35 * t, z - 1.6 * t - .5 * rg((x * .9, t * 1.1, 1), 4) * min(1, t * 2))
        return (x, y, z)
    grid(f, m, 260, 300)
def yol():   # worn slabs laid across the way, moss in the joints; the first one is the threshold
    rd = random.Random(12); st = rockm('kaldirim', 0xa49890, 0x625a66, 0x6a7c40, 1.7); st2 = rockm('kaldirim2', 0x94867c, 0x544c58, 0x6a7c40, 1.9); y = -5.0
    while y < 19:
        d = rd.uniform(.34, .52) * (1 + .02 * max(0, y)); w = WIDE(y); x = -w + rd.uniform(-.10, .06)
        while x < w - .12:
            b = rd.uniform(.34, .62); 
            if rd.random() < .07 + .012 * max(0, y): x += b; continue
            o = box(PATH(y) + x + b / 2, y + rd.uniform(-.03, .03), gz(PATH(y) + x, y) + rd.uniform(-.045, -.015), b * .95, d * .93, .11, st if rd.random() < .6 else st2, (rd.uniform(-.03, .03), rd.uniform(-.03, .03), rd.uniform(-.05, .05)), .026); x += b
        y += d
    # the threshold: one long carved stone with a band of ram's horns
    es = O.cloth('esik', O.horns(1, 0x8c8288, 0x5a525e, 0x766a68)); o = box(0, .06, .0, 2.30, .62, .13, rockm('esikt', 0xb0a49a, 0x6a6270, 0x6a7c40, 1.3), (0, 0, 0), .03); O.quad([(-1.08, -.17, .068), (1.08, -.17, .068), (1.08, .29, .068), (-1.08, .29, .068)], es, 5, 1)
def tas(x, y, rot, h, seed):   # a standing stone with cut signs
    m = rockm('dikili', 0x9c928e, 0x524c5a, 0x687c3e, 2.6); M = Matrix.Translation((x, y, -.05)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(.04 * (-1) ** seed, 4, 'Y')
    def f(u, v):
        a = 2 * PI * u; q = v; r = np.interp(q, [0, .1, .7, .9, 1], [.27, .245, .20, .15, 0]); ca, sa = math.cos(a), math.sin(a); k = 1 + .06 * fb((ca * 2 + seed, sa * 2, q * 5), 5); return tuple(M @ V3((math.copysign(abs(ca) ** .55, ca) * r * k, math.copysign(abs(sa) ** .55, sa) * r * .55 * k, q * h + .05 * math.sin(3 * ca) * (q > .9))))
    grid(f, m, 80, 90); dk = mat(0x342e3a, 1); gd = mat(0xc89a50, .5, metal=.6); z = h * .72
    T = lambda u, w: M @ V3((u, -.118 - .012 * (1 - abs(u) * 5), w))
    for P in ([(-.10, z), (0, z + .13), (.10, z)], [(0, z + .13), (0, z - .20)], [(-.09, z - .08), (0, z - .02), (.09, z - .08)]): O.tube([T(*p) for p in P], .013, dk, 5)
    for w in (.30, .38): O.tube([T(u, h * w + .012 * math.sin(u * 60)) for u in np.linspace(-.15, .15, 13)], .010, dk, 5)
    for i in range(5): rock(x + .35 * math.cos(i * 1.3 + seed), y + .24 * math.sin(i * 1.3 + seed), .04, .07 + .03 * (i % 3), m, (1.2, 1, .7), i + seed * 9)
def cimen(n=150000):
    rng = np.random.default_rng(8); P = [([], []) for _ in range(3)]; k = 0
    while k < n:
        v = rng.random(); y = -5.2 + 25.5 * v ** 1.45; w = 1.6 + .20 * (y + 7.2); x = rng.uniform(-w, w); d = abs(x - PATH(y)) - WIDE(y); q = fb((x * .8, y * .8, 4), 3)
        if y > EDGE(x) - .05 or d < -.12 or (d < .25 and rng.random() > .35 + d) or q + .5 * min(1.4, d) + .2 * rng.random() < .10: continue
        if math.hypot(x - HEARTH[0], y - HEARTH[1]) < 1.02 + .3 * q or math.hypot(x - TENT[0], y - TENT[1]) < 1.9: continue
        h = rng.uniform(.06, .20) * (1.6 if rng.random() < .10 else 1) * (1 + .03 * max(0, y)); t = .0052 * (1 + .16 * max(0, y)); V, F = P[2 if rng.random() < .10 else k % 2]; a = rng.uniform(0, 3.14); z = gz(x, y) - .02; c, s = math.cos(a) * t, math.sin(a) * t; lx, ly = h * rng.uniform(.1, .7), h * rng.uniform(-.1, .3); i = len(V)
        V += [(x - c, y - s, z), (x + c, y + s, z), (x + lx * .35 - c * .8, y + ly * .35 - s * .8, z + h * .55), (x + lx * .35 + c * .8, y + ly * .35 + s * .8, z + h * .55), (x + lx, y + ly, z + h)]; F += [(i, i + 1, i + 3, i + 2), (i + 2, i + 3, i + 4)]; k += 1
    for (V, F), c, c2 in zip(P, (0x6c8c40, 0x55783c, 0xc4b05a), (0x34562f, 0x2a4a30, 0x86803c)): me = bpy.data.meshes.new('gr'); me.from_pydata(V, [], F); obj(me, mat(c, .9, c2=c2, sc=1.4, bump=0))
    for i in range(260):
        y = -3 + 17 * rng.random() ** 1.3; x = rng.uniform(-1, 1) * (1.6 + .2 * (y + 7.2))
        if abs(x - PATH(y)) < WIDE(y) + .1 or y > EDGE(x) - .2 or fb((x * 1.1, y * 1.1, 9), 2) < .02 or math.hypot(x - HEARTH[0], y - HEARTH[1]) < 1.2 or math.hypot(x - TENT[0], y - TENT[1]) < 2: continue
        h = rng.uniform(.12, .24); z = gz(x, y); c = [0xe04030, 0xf4ecf8, 0xe86a3a, 0xf0b840][i % 4]; r = .013 * (1 + .09 * max(0, y)); [ball(x + math.cos(a * 1.2566) * r, y + math.sin(a * 1.2566) * r, z + h, r * .8, mat(c, .7), n=5) for a in range(5)]; cyl(x, y, z + h / 2, r * .2, h, mat(0x4a6a34), n=4)
def ladin(x, y, z, h, seed):   # a spruce: whorls of drooping boughs, every bough a frond with its own needles
    rd = random.Random(seed); cyl(x, y, z + h * .45, .020 * h, h * .92, WOOD(0x4a3228, 0x281a16), .004 * h, 8); B = [Bag(), Bag()]; W_ = 24; lean = rd.uniform(-.02, .02)
    for i in range(W_):
        t = i / W_; r = h * (.215 * (1 - t) ** .85 + .012); zz = h * (.10 + .87 * t); n = 10 if t < .7 else 7
        for k in range(n):
            a = 2 * PI * (k + rd.random() * .8) / n + i; l = r * rd.uniform(.72, 1.18); dx, dy = math.cos(a), math.sin(a); p = V3((x + lean * h * t, y, z + zz)); s = V3((-dy, dx, 0)); m = 9; V = []; F = []
            for j in range(m + 1):
                q = j / m; c = p + V3((dx * l * q, dy * l * q, -l * (.10 * q + .34 * q * q) + .10 * l * max(0, q - .8))); w = l * .20 * (math.sin(PI * min(1, q * 1.05 + .10)) ** .8) * (1 if j % 2 else .52) + .002 * h; d_ = V3((0, 0, -.45 * w)); V += [c + s * w + d_ - V3((dx, dy, 0)) * w * -.5, c + V3((0, 0, .02 * l)), c - s * w + d_ + V3((dx, dy, 0)) * w * .5]
                if j: o = 3 * (j - 1); F += [(o, o + 3, o + 4, o + 1), (o + 1, o + 4, o + 5, o + 2)]
            B[rd.random() < .35].add(V, F)
    for b_, c, c2 in zip(B, (0x44685a, 0x5c7a50), (0x203c38, 0x2c4a38)): b_.done(mat(c, 1, c2=c2, sc=2.2, bump=.15))
def kamp():
    zemin(); yol(); cimen(); tas(1.22, 1.55, -.22, 1.62, 1); tas(-1.20, .95, .30, .56, 2)
    O.ger(TENT[0], TENT[1], TENT[2], -PI / 2 + .42, 3, warm=1.2); O.hearth(*HEARTH); O.logseat(HEARTH[0] + .75, HEARTH[1] + .72, .95, .13, .5); O.logseat(HEARTH[0] - .82, HEARTH[1] + .55, .9, .13, -.7); O.standard(-1.05, 12.2, 2.9, 0x7a2028); O.rack(-2.35, 8.9, .35); O.kettle(HEARTH[0] - .48, HEARTH[1] - .20, 1.0)
    # an iron pot hung from three poles over the fire
    wd = WOOD(0x5a3c26, 0x2c1c12); X_, Y_ = HEARTH
    for a in (.5, 2.6, 4.7): O.tube([(X_ + .52 * math.cos(a), Y_ + .52 * math.sin(a), 0), (X_ + .02 * math.cos(a), Y_ + .02 * math.sin(a), 1.22), (X_ - .05 * math.cos(a), Y_ - .05 * math.sin(a), 1.32)], .022, wd, 6)
    lathe(X_, Y_, .56, [(0, -.12), (.10, -.11), (.17, -.04), (.18, .05), (.155, .10), (.17, .12), (.15, .12), (.13, .05)], mat(0x2c2830, .5, metal=.8), 20); O.tube([(X_, Y_, 1.2), (X_, Y_, .84)], .006, mat(0x2c2830, .5, metal=.8)); O.tube([(X_ - .16, Y_, .67), (X_ - .10, Y_, .82), (X_ + .10, Y_, .82), (X_ + .16, Y_, .67)], .008, mat(0x2c2830, .5, metal=.8))
    for x, y, h, s in ((3.05, 10.5, 6.0, 1), (3.9, 13.5, 7.2, 2), (3.35, 16.4, 5.0, 3), (-5.0, 18.3, 5.4, 4), (2.55, 18.6, 3.2, 5)): ladin(x, y, gz(x, y) - .1, h, s)
    m = rockm('kaya', 0x8e8284, 0x4c4654, 0x66803c, 1.2)
    for x, y, r, s in ((1.75, 3.2, .34, 3), (2.15, 2.7, .22, 4), (-1.95, 2.2, .30, 5), (2.5, 7.6, .5, 6), (-1.75, -.9, .20, 7), (1.55, -1.3, .17, 8), (-4.1, 11, .6, 9)): rock(x, y, gz(x, y) + r * .2, r, m, (1.2, 1, .8), s)
    for i in range(130): rd = random.Random(i * 7 + 1); y = rd.uniform(-3.5, 14); x = PATH(y) + rd.choice((-1, 1)) * (WIDE(y) + rd.uniform(-.05, .5)); rock(x, y, gz(x, y) + .005, rd.uniform(.02, .07), m, (1, 1, .6), i)
def on():   # what stands before us, near the glass: dark grass and a stone in each lower corner
    rng = np.random.default_rng(5); V, F = [], []
    for k in range(2600):
        sd = -1 if k % 2 else 1; x = sd * (.40 + .55 * rng.random() ** .7); y = -5.3 + rng.uniform(-.25, .4); h = rng.uniform(.10, .40) * (.35 + 1.1 * (abs(x) - .4)); a = rng.uniform(-.5, .5); t = .0028; z = 1.28; lx = h * rng.uniform(-.2, .55); i = len(V); V += [(x - t, y, z), (x + t, y, z), (x + lx * .4 - t * .8, y, z + h * .6), (x + lx * .4 + t * .8, y, z + h * .6), (x + lx, y + a * .05, z + h)]; F += [(i, i + 1, i + 3, i + 2), (i + 2, i + 3, i + 4)]
    me = bpy.data.meshes.new('gr'); me.from_pydata(V, [], F); obj(me, mat(0x44603a, .9, c2=0x1e3428, sc=6, bump=0))
# ---- light
def world(L, k):
    w = bpy.context.scene.world; N, K = w.node_tree.nodes, w.node_tree.links; b = N['Background']; t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); K.new(t.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; [e.new(.5) for _ in range(len(L) - 2)]
    for q, (p, c) in zip(e, L): q.position = p; q.color = hexc(c)
    m = N.new('ShaderNodeMapRange'); m.inputs[1].default_value = -1; K.new(s.outputs[2], m.inputs[0]); K.new(m.outputs[0], r.inputs[0]); K.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = k
def sunL(d, e, c, a=.02): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = V3(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def light(kind, k):
    if kind == 'gun':
        far = k in ('dag', 'vadi'); sunL((.50, .62, .30) if far else (.46, 1, .26), 5.0 if far else 4.6, 0xff9a58); world([(.0, 0x3a2c4c), (.5, 0xffa070), (.60, 0xb86094), (1, 0x5058a0)], .62)
        if not far: area((-3, -7, 5), (0, 2, 0), 260, 0xffc8b0, 4)
    elif kind == 'gece': sunL((-.55, .55, .72), 2.1, 0x9ab4ff); world([(.0, 0x10122a), (.5, 0x2c3866), (.62, 0x1c2550), (1, 0x141a40)], .60)
    elif kind == 'ates':
        world([(0, 0), (1, 0)], 0); X_, Y_ = HEARTH
        for z, e, r in ((.42, 60, .16), (.95, 90, .20)): O.light(X_, Y_ - .05, z, e, 0xff8a38, r, O.FL)
def maske():   # water = red, road = green, grass = blue
    b = {}
    for n, c in (('k', (0, 0, 0, 1)), ('r', (1, 0, 0, 1)), ('g', (0, 1, 0, 1)), ('b', (0, 0, 1, 1))): m = bpy.data.materials.new('mk' + n); m.use_nodes = True; e = m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = c; m.node_tree.links.new(e.outputs[0], [q for q in m.node_tree.nodes if q.type == 'OUTPUT_MATERIAL'][0].inputs[0]); b[n] = m
    for o in bpy.data.objects:
        for s in o.material_slots: n = s.material.name if s.material else ''; s.material = b['b' if o.type == 'MESH' and o.data.name.startswith('gr') else 'r' if n.startswith('water') else 'g' if n.startswith('yol') else 'k']
SHEETS = dict(dag=dag, vadi=vadi, kamp=kamp, on=on)
if __name__ == '__main__':
    k, kind = sys.argv[1:3]; smp = int(sys.argv[3]) if len(sys.argv) > 3 else 24; sc = float(sys.argv[4]) if len(sys.argv) > 4 else 4; t = time.time(); s = scene(); s.render.film_transparent = True
    SHEETS[k](); O.FL and [setattr(o.data, 'energy', o.data.energy * (1 if kind == 'ates' else 0)) for o in O.FL if hasattr(o, 'data')]
    for m in bpy.data.materials:   # what glows by itself glows only in the fire's picture
        if m.use_nodes and kind in ('gun', 'gece'):
            for n in m.node_tree.nodes:
                if n.type == 'EMISSION': n.inputs[1].default_value *= .04 if kind == 'gun' else .10
    cam(); light(kind, k) if kind in ('gun', 'gece', 'ates') else None; print('built', round(time.time() - t), len(bpy.data.objects), flush=True)
    if kind == 'uzak': flatten('haze')
    if kind == 'maske': maske()
    r = s.render; r.engine = 'CYCLES'; raw = kind in ('uzak', 'maske'); s.cycles.samples = 2 if raw else smp; s.cycles.use_denoising = not raw; s.cycles.max_bounces = 3; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16' if kind == 'uzak' else '8'; r.resolution_x, r.resolution_y = round(AW * sc), round(AH * sc); r.filepath = HR + f'/w/e_{k}_{kind}.png'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); s.view_settings.view_transform = 'Raw' if raw else 'Standard'
    if raw: r.filter_size = .01
    bpy.ops.render.render(write_still=True); print('all', round(time.time() - t))
