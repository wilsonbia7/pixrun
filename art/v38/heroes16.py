"""The other fifteen heroes, dressed from the first one's workshop (hero.py): python herofr.py <id> … reads HERO[id] from here.
parts = what of his dress is kept; the rest is made here: hats, hair, coats, shields, what stands in the right hand."""
import hero as H; from hero import *
from poses import X, Y, Z
import copy
# ---------- bodies
def shape(sex='male', race=(('asian', .55), ('caucasian', .45)), mus='maxmuscle', w='averageweight', more=(), sc=1.0):
    L = [(f'macrodetails/{r}-{sex}-young', k) for r, k in race] + [(f'macrodetails/universal-{sex}-young-{mus}-{w}', 1.0)] + [q for q in SHAPE if not q[0].startswith('macrod')] ; f = sex == 'female'
    if f: L = [(n, k * (.3 if n.split('/')[0] in ('chin', 'eyebrows', 'nose', 'head') else 1)) for n, k in L if 'vshape' not in n and 'eyebrows' not in n]
    return [('scale', 1.085 if f else sc)] + L + list(more)
def pose(R=None, L=None, **turn): p = copy.deepcopy(STAND); R and p['arm']['R'].update(R); L and p['arm']['L'].update(L); p['turn'].update({k.replace('_', '.'): v for k, v in turn.items()}); return p
LOW = dict(w=(-.40, -.16, .93), el=(-.6, .6, -.4), hand=(-.10, -.55, -.80), up=(.15, -.85, .5), curl=66)
# ---------- cloth with a pattern in it
def ptn(name, c, c2, f, rough=.85):   # a colour chosen by the place: f(math nodes) → 0..1
    if name in MATS: return MATS[name]
    c, c2 = H.COL.get(name, (c, c2)); m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0])
    def op(o, a, q=None):
        n = N.new('ShaderNodeMath'); n.operation = o
        for i, v in enumerate((a, q)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    v = f(op, *s.outputs); r = N.new('ShaderNodeMix'); r.data_type = 'RGBA'; r.inputs[6].default_value = hexc(c); r.inputs[7].default_value = hexc(c2); L.new(v, r.inputs[0]); L.new(r.outputs[2], b.inputs['Base Color']); MATS[name] = m; return m
stripes = lambda n, c, c2, p, k=.5: ptn(n, c, c2, lambda op, x, y, z: op('GREATER_THAN', op('FRACT', op('MULTIPLY', op('ADD', z, 9.0), 1 / p)), k))
checks = lambda n, c, c2, p: ptn(n, c, c2, lambda op, x, y, z: op('GREATER_THAN', op('ABSOLUTE', op('SUBTRACT', op('GREATER_THAN', op('FRACT', op('MULTIPLY', op('ADD', z, 9.0), 1 / p)), .5), op('GREATER_THAN', op('FRACT', op('MULTIPLY', op('ADD', op('ADD', x, op('MULTIPLY', y, .8)), 9.0), 1 / p)), .5))), .5))
def cloth(n, c, c2=None, rough=.85): return lambda: sof(n, c, c2 if c2 is not None else dk(c), rough, 16, .3, sheen=.3)
dk = lambda c, k=.62: sum(int(((c >> s) & 255) * k) << s for s in (16, 8, 0))
def kaf(b, r, g=0xe0ac50): return lambda: pic('kaftan', *tex.kaftan(b, dk(b, .66), r, dk(r, .7), g, dk(g, .75)))
def cap_(b, g=0xe8b050): return lambda: pic('cape', *tex.cape(b, dk(b, .66), g, dk(g, .75)))
# ---------- the head: a place that turns with it. z = 0 at the brow, front = -y
def headf(P0, J0, J, R):
    M = np.array(R['head']); c0, c1 = np.array(J0['head.head']), np.array(J['head.head']); hb = sorted({i for f in H._HB(P0) for i in f}); top = P0[:, 2][hb].max(); c = np.array([0, P0[hb, 1][P0[hb, 2] > top - .10].mean() - .004, top - .080])
    T = Matrix([[*M[i], (c1 + M @ (c - c0))[i]] for i in range(3)] + [[0, 0, 0, 1]]); at = lambda p: T @ V3(p)
    def put(o): o.matrix_world = T @ o.matrix_basis; return o
    return at, put, V3(M @ np.array([0, 0, 1])), M
rx, ry = .088, .108
def dome(at, m, low, h=.094, r=1.0, flare=0.0, nu=72, nv=26, fold=0.0, nf=9, y=0.0, solid=.006, wob=0, tall=None):
    """a shell over the head, its rim at low(a) for each side a (0 = front, + his left, pi = behind); flare = how it widens below the brow"""
    def f(u, v):
        a = (u - .5) * 2 * PI; lo = low(a); s = v * (PI / 2 * h - min(0, lo) if lo < 0 else math.acos(max(-1, min(1, lo / h))) * h)
        if s < PI / 2 * h: q = s / h; z = h * math.cos(q); k = math.sin(q)
        else: z = -(s - PI / 2 * h); k = 1 + flare * -z
        k *= r + fold * math.cos(nf * a + 2.2 * z * 10 * (.3 + .3 * math.sin(a))) * min(1, max(0, (h * .5 - z) / .1)); zz = z if tall is None else tall(z, k, a); return at((math.sin(a) * rx * k, -math.cos(a) * ry * k + y, zz + wob * noise.noise(V3((a, z * 9, 3)))))
    P = [[f(i / nu, j / nv) for i in range(nu)] for j in range(nv + 1)]; F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new('dome'); me.from_pydata([tuple(p) for r_ in P for p in r_], [], F); o = obj(me, m, smooth=True); t = o.modifiers.new('t', 'SOLIDIFY'); t.thickness = solid; t.offset = 1; return P
def rim(at, z, m, r=.007, k=1.03, tilt=0.0, n=44, flat=1.0, y=0.0, wave=0): q = [at((math.sin(a) * rx * k, -math.cos(a) * ry * k + y, z + tilt * math.cos(a) + wave * abs(math.sin(a)) ** 2)) for a in np.linspace(0, 2 * PI, n)]; return sweep(q, [r] * n, m, 8, flat=flat)
def furband(at, z, hgt=.05, k=1.10, m=None, m2=None, n=900, l=.034, seed=3, amin=0, tilt=0):
    rd = random.Random(seed); A, B = Bag(), Bag(); o0 = at((0, 0, 0))
    for i in range(n):
        a = rd.uniform(amin, 2 * PI - amin); t = rd.uniform(-.5, .5); kk = k * (1 + .10 * math.sqrt(max(0, 1 - 4 * t * t))); p = at((math.sin(a) * rx * kk, -math.cos(a) * ry * kk, z + t * hgt + tilt * math.cos(a))); d = (at((math.sin(a) * rx * 2, -math.cos(a) * ry * 2, z)) - at((0, 0, z))).normalized() + V3((rd.gauss(0, .35), rd.gauss(0, .35), rd.gauss(-.15, .4) + t)); M = (Matrix.Translation(p) @ d.normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()); r_, L_ = rd.uniform(.006, .009), l * rd.uniform(.7, 1.1)
        (A if rd.random() < .7 else B).add([(r_ * math.cos(j * 2 * PI / 5), r_ * math.sin(j * 2 * PI / 5), -.006) for j in range(5)] + [(0, 0, L_)], [(j, (j + 1) % 5, 5) for j in range(5)], np.array(M)[:3])
    dome_ = rim(at, z, m or FUR(), hgt * .5, k * .98, tilt); A.done(m or FUR()); B.done(m2 or sof('furlight', 0xb8a288, 0x7a6450, .95, 9, .2))
def hair(at, up, W, low=lambda a: .046 - .10 * (abs(a) > .9) - .03 * (abs(a) > 1.5), long=0, n=70, seed=5, k=1.03, r=.010, wind=.35, a0=1.15):
    dome(at, HAIR(), low, .090, k, 0, fold=.012, nf=23, solid=.004)
    if long:
        rd = random.Random(seed)
        for i in range(n):
            a = rd.choice((-1, 1)) * (a0 + (PI - a0) * rd.random() ** .8); z = rd.uniform(-.01, .05); p = at((math.sin(a) * rx * k, -math.cos(a) * ry * k, z)); o = at((math.sin(a) * rx * 1.3, -math.cos(a) * ry * 1.25, z - .11)); q = [p, p.lerp(o, .5) + (p - at((0, 0, z))).normalized() * .012, o]; L = long * rd.uniform(.8, 1.1); ph = rd.uniform(0, 6)
            for j in range(1, 7): t = j / 6; q.append(o + V3((0, 0, -L * t)) + W * (wind * L * t * t) + V3((math.sin(a) * .02 * t, -math.cos(a) * .02 * t, 0)) + V3((.6, .4, .15)) * (.10 * L * t * math.sin(4.4 * t - 2 * PI * H.PH + ph * .2)))
            sweep(q, [r * .6, r, r, r, r, r * .9, r * .8, r * .55, .001], HAIR(), 6)
def braid(Q, m=None, r=.0068, tie=(12, 31), n=34, seed=5):
    Q = [V3(np.array([np.interp(t, np.linspace(0, 1, len(Q)), [v[i] for v in Q]) for i in range(3)])) for t in np.linspace(0, 1, n)]
    for e in range(3): sweep([q + V3((math.sin(i * .95 + e * 2.094) * .0075 * r / .0068, math.sin(2 * (i * .95 + e * 2.094)) * .004 - .004, 0)) for i, q in enumerate(Q)], [r * (1 - .25 * i / (n - 1)) for i in range(n)], m or HAIR(), 6)
    for t in tie: t = min(t, n - 2); sweep([Q[t] + V3((0, -.004, .009)), Q[t] + V3((0, -.004, -.009))], [r * 2, r * 2], GOLD(), 10)
    tail(Q[-1], (0, 0, -1), .05, .008, m or HAIR(), V3((.07, .04, .01)), 10, .12, seed, 5)
def sidebraids(at, down=.38, r=.0068, x=.080):
    for s in (-1, 1): braid([at((s * x, -.045, -.05)), at((s * (x + .008), -.062, -.11)), at((s * (x + .012), -.105, -.17)), at((s * (x + .012), -.135, -.23)), at((s * (x + .008), -.140, -.31)), at((s * (x + .012), -.142, -down))], None, r, seed=5 + s)
# ---------- beards: strands from the skin
def strands(P0, G, at, X_, r=.0026, seed=1):
    rd = random.Random(seed)
    for x, z, dx, dy, dz in X_:
        y = skiny(P0, G, x, z)
        if y > .02: continue
        p = np.array([x, y - .001, z]); d = np.array([dx, dy, dz]) * rd.uniform(.8, 1.15); sweep([at(p), at(p + d * .5 + [0, -.004, 0]), at(p + d)], [r, r * .9, r * .2], HAIR(), 5)
def beard(L=.05, full=True, mo=.013, side=True, curl=0, tip=.6):
    def f(P0, G, J0, at, lip):
        rd = random.Random(4); X_ = []
        for q in (-1, 1):
            for i in range(26): t = i / 25; X_.append((q * (.003 + .027 * t), lip + .0125 - .008 * t * t, q * mo, -.003, (-.006 - .010 * t) * (1 - 2 * curl * t)))
        if full:
            for i in range(300):
                a = rd.uniform(-1, 1); x = .060 * math.sin(a * 1.25); k = abs(a); z0 = lip - .012 + .050 * max(0, k - .45) / .55; z = z0 - rd.random() * (.034 - .008 * k); X_.append((x, z, -x * tip * .6 + rd.gauss(0, .003), -.010, -L * (1.15 - .6 * k) * rd.uniform(.7, 1)))
            if side:
                for q in (-1, 1):
                    for i in range(60): X_.append((q * rd.uniform(.054, .066), lip + rd.uniform(-.01, .055), q * .002, -.004, -.018))
        else:
            for i in range(70): x = rd.gauss(0, .0115); X_.append((x, lip - .020 - rd.random() * .022, -x * .3, -.006, -L * rd.uniform(.7, 1)))
        strands(P0, G, at, X_)
    return f
def nobeard(P0, G, J0, at, lip):   # lips only
    m = sof('lip', 0xa8483c, 0x7c3028, .5, 20, .1)
    for q in (0, 1): sweep([at((x, skiny(P0, G, x, lip + .004 - q * .009) - .0012, lip + (.0045 if q == 0 else -.005) - .0008 * abs(x) * 100 * (1 if q == 0 else -1) * .5)) for x in np.linspace(-.019, .019, 7)], [.001, .003, .0036, .0038, .0036, .003, .001], m, 6)
# ---------- what stands in the right hand: a line through the fist
def pole(J):
    k = V3(J['finger3-1.R.head']).lerp(V3(J['finger3-2.R.head']), .5); g = k.lerp(V3(J['finger3-3.R.head']), .5); d = V3((-.035, .02, 1)).normalized(); return (lambda z: g + d * (z - g.z)), d, g
def rings(at, L):
    for z, r, h in L: sweep([at(z - h / 2), at(z - h / 2 + .003), at(z + h / 2 - .003), at(z + h / 2)], [r * .8, r, r, r * .8], GOLD(), 14)
def flatblade(at, d, S, m, e=(.80, -.60, 0), curve=lambda z: 0):   # S: z, half width, half thickness
    e = V3(e).normalized(); n = d.cross(e).normalized(); V, F = [], []; q = [k + (S[i + 1][0] - k) * j / 5 for i, (k, _, _) in enumerate(S[:-1]) for j in range(5)] + [S[-1][0]]; o = 1 if S[-1][0] > S[0][0] else -1; X_ = [o * v[0] for v in S]; S = [(z, float(np.interp(o * z, X_, [v[1] for v in S])), float(np.interp(o * z, X_, [v[2] for v in S]))) for z in q]
    for z, w, t in S: c = at(z) + e * curve(z); V += [c - e * w, c - n * t, c + e * w, c + n * t]
    for i in range(len(S) - 1): F += [(i * 4 + q, i * 4 + (q + 1) % 4, i * 4 + 4 + (q + 1) % 4, i * 4 + 4 + q) for q in range(4)]
    me = bpy.data.meshes.new('bl'); me.from_pydata([tuple(v) for v in V], [], F); return obj(me, m)
BLADE = lambda: sof('blade', 0xd4dce8, 0xa4aebe, .25, 9, .02)
def planted(J, grip=None, wide=.030, curve=0, guard=.11, pom=.024):   # a sword standing on its point, the hand on its grip
    at, d, g = pole(J); z = g.z; e = V3((.95, -.3, 0)).normalized(); ln = z - .15
    flatblade(at, d, [(z - .10, wide, .006), (z - .35, wide, .006), (.25, wide * .8, .005), (.10, wide * .5, .004), (.02, .001, .001)], BLADE(), e, lambda q: curve * 4 * max(0, (z - .1 - q) / ln) * (1 - (z - .1 - q) / ln) if curve else 0)
    sweep([at(q) for q in np.linspace(z - .085, z + .12, 18)], [.0135 + .0014 * (i % 2) for i in range(18)], grip or DLEA(), 10); c = at(z - .09); sweep([c - e * guard, c - e * guard * .5, c, c + e * guard * .5, c + e * guard], [.013, .009, .012, .009, .013], GOLD(), 10); ball(*at(z + .14), pom, GOLD(), n=12); rings(at, [(z - .11, .022, .03)])
def upsword(J, S, curve=0, bend=lambda t: 0, guard=.075, e=(.9, -.45, 0), grip=None, tassel=None, W=None, m=None):
    at, d, g = pole(J); z = g.z; e = V3(e).normalized(); z0 = z + .085; L = S[-1][0]; flatblade(at, d, [(z0 + q, w, t) for q, w, t in S], m or BLADE(), e, lambda q: curve * max(0, (q - z0) / L) ** 2); sweep([at(q) for q in np.linspace(z - .085, z + .075, 14)], [.0130 + .0014 * (i % 2) for i in range(14)], grip or DLEA(), 10); c = at(z + .08); sweep([c - e * guard, c, c + e * guard], [.010, .013, .010], GOLD(), 10); ball(*at(z - .10), .021, GOLD(), n=10); tassel and tail(at(z - .115), (0, 0, -1), tassel, .011, PLUME(), W * .35, 26, .12, 4, 9, 1.0)
def bow(J):   # a recurved bow held upright, its string to the back
    at, d, g = pole(J); zc = g.z; e = V3((.80, .60, 0)).normalized(); P = [];
    for t in np.linspace(-1, 1, 41): k = abs(t); x = .045 - .20 * (1 - (1 - k) ** 2) * 1.0 + (.34 * (k - .74) if k > .74 else 0) if False else .02 + .16 * math.sin(min(1, k / .8) * PI / 2) ** 2 - (.55 * (k - .8) if k > .8 else 0) - .03 * (k < .12); P.append(at(zc + .66 * t) + e * x)
    sweep(P, [.0085 + .0085 * math.cos(t * PI / 2) + (.005 if abs(t) < .13 else 0) for t in np.linspace(-1, 1, 41)], WOODM(), 9, flat=.7); sweep(P[17:24], [.0185] * 7, RED(), 10)
    for i in (8, 13, 27, 32): sweep(P[i:i + 2], [.0175] * 2, GOLD(), 10)
    for i in (0, 40): ball(*P[i], .0125, GOLD(), n=8)
    sweep([P[3], P[37]], [.0022] * 2, sof('string', 0xe8dcc0, 0xc0b090, .8, 9, 0), 5)
# ---------- on the left
def sabre(J, G_=None, len_=.86, curve=.22, m=None):
    k = V3(J['finger3-1.L.head']).lerp(V3(J['finger3-2.L.head']), .6); g = k + V3((-.012, .0, -.030)); q = V3((.20, .93, -.42)).normalized(); L = lambda t: g + q * t + V3((.05 * t * t, 0, -curve * t * t + .10 * t))
    sweep([L(t) for t in np.linspace(-.075, .055, 14)], [.0125 + .0014 * (i % 2) for i in range(14)], RED(), 10, flat=1.25); ball(*L(-.085), .021, GOLD(), n=10); c = L(.062); sweep([c + V3((.012, -.03, -.055)), c, c + V3((-.012, .03, .055))], [.009, .012, .009], GOLD(), 10); T_ = np.linspace(.07, len_, 26); sweep([L(t) for t in T_], [.0235 - .009 * i / 25 for i in range(26)], m or DLEA(), 12, flat=1.5)
    for t, a in ((.085, .030), (.22, .012), (.40, .012), (len_ - .04, .06)): r = .0262 - .009 * (t - .07) / .79; sweep([L(t - a), L(t - a + .004), L(t + a - .004), L(t + a)], [r * .85, r, r, r * .85], GOLD(), 14, flat=1.5)
def quiver(n=9, back=False):
    a, b = V3((-.255, .035, 1.00)), V3((-.33, .20, .50)); u = (b - a).normalized(); s_ = V3((0, 1, 0)).cross(u).normalized(); T = np.linspace(0, 1, 14); sweep([a.lerp(b, t) for t in T], [.043 + .018 * t ** 1.5 for t in T], LEA(), 16, flat=1.5)
    for t in (.03, .5, .96): r = .046 + .018 * t ** 1.5; sweep([a.lerp(b, t) + u * e for e in (-.016, -.012, .012, .016)], [r * .92, r, r, r * .92], GOLD(), 18, flat=1.5)
    for i in range(n):
        o = a + s_ * rnd.uniform(-.02, .02) + V3((0, rnd.uniform(-.034, .034), 0)); dd = (-u + V3((rnd.gauss(0, .05), rnd.gauss(0, .06), 0))).normalized(); sweep([o, o + dd * .20], [.0035, .0035], WOODM(), 6); fm = sof('feather', 0xe8dcc8, 0xb0a090, .9, 30, .2) if i % 2 == 0 else sof('feathr', 0xc83a2a, 0x801c18, .9, 30, .2)
        for g_ in range(3): x = dd.orthogonal().normalized(); x.rotate(Matrix.Rotation(g_ * 2.094, 3, dd)); me = bpy.data.meshes.new('fe'); me.from_pydata([tuple(o + dd * z + x * w) for z, w in ((.115, .003), (.125, .016), (.185, .018), (.198, .003))], [], [(0, 1, 2, 3)]); obj(me, fm)
def frame3(c, nrm, up=(0, 0, 1)): return Matrix(np.vstack([fr(V3(c), V3(nrm), V3(up)), [0, 0, 0, 1]]).tolist())
def slab(M, P, th, m, bulge=0):   # a flat shape with a thickness, P in its plane
    n = len(P); c = np.mean(P, 0); V = [M @ V3((x, y, 0)) for x, y in P] + [M @ V3((x, y, th)) for x, y in P] + [M @ V3((c[0] + (x - c[0]) * .5, c[1] + (y - c[1]) * .5, th + bulge * .75)) for x, y in P] + [M @ V3((c[0], c[1], th + bulge))]
    F = [tuple(range(n - 1, -1, -1))] + [(a * n + i, a * n + (i + 1) % n, a * n + n + (i + 1) % n, a * n + n + i) for a in (0, 1) for i in range(n)] + [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)]; me = bpy.data.meshes.new('slab'); me.from_pydata([tuple(v) for v in V], [], F); return obj(me, m)
circ = lambda r, n=36, a=0, b=2 * PI: [(r * math.cos(a + (b - a) * i / n), r * math.sin(a + (b - a) * i / n)) for i in range(n)]
def feather(p, d, w, L, m, m2=None, side=(1, 0, 0)):
    d = V3(d).normalized(); s = d.cross(V3(side)).cross(d).normalized() if False else V3(side) - d * V3(side).dot(d); s.normalize(); n = s.cross(d); B = V3(p); K = [(0, .25), (.12, .8), (.4, 1), (.72, .95), (.9, .6), (1, .05)]
    for a, b, mm in ((0, 4, m), (3, 6, m2 or m)):
        V = [B + d * L * t + s * w * k * e + n * (L * .06 * t * t) for t, k in K[a:b] for e in (-1, 1)]; me = bpy.data.meshes.new('ft'); me.from_pydata([tuple(v) for v in V], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(b - a - 1)]); o = obj(me, mm); t_ = o.modifiers.new('t', 'SOLIDIFY'); t_.thickness = .004
    sweep([B - d * .02, B + d * L * .9], [.0032, .001], m2 or m, 5)
def torsoline(e, pts, w, d, m, off=.012):   # a strap over the trunk: (side angle, height) points on its surface
    L = [];
    for a, z in pts: z += e['zq']; h, n = e['ch'].ring(e['axp'](z), a, .5, off); L.append((h, n))
    belt(smo([p for p, _ in L], 1, False), [n for _, n in L], w, d, m, close=False)
def buttons(e, a, Z_, r=.010, m=None, off=.016):
    for z in Z_: p, n = e['ch'].ring(e['axp'](z + e['zq']), a, .5, off); ball(*p, r, m or GOLD(), n=8)
def sash(m, h=.075, ends=True, r=.012):
    def f(Q, N_, W):
        for i, z in enumerate(np.linspace(-h / 2, h / 2, 5)): belt([V3(p) + V3((0, 0, z + .004 * math.sin(k * .5 + i))) + V3(n) * (.004 * (i % 2)) for k, (p, n) in enumerate(zip(Q, N_))], N_, h / 4 + .006, r * .7, m())
        if ends:
            p = V3(Q[5]) + V3(N_[5]) * .02; ball(*p, .024, m(), (1, .8, 1.1), n=10)
            for s in (0, 1): q = [p + V3((.012 * s, 0, 0)) + V3((.05 * t * (1 + s) + W.x * .10 * t * t, -.02 * t + W.y * .02 * t, -.36 * t * (1 - .15 * s))) + V3((.030, .02, .0)) * (t * math.sin(5 * t - 2 * PI * H.PH + s)) for t in np.linspace(0, 1, 12)]; belt(q, [V3((.2, -1, .1))] * 12, .040, .005, m(), close=False)
    return f
# ================= the fifteen
HERO = {}
def h_hun(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .02 if abs(a) < .9 else -.05); felt = sof('hat', 0xa8302a, 0x6c1818, .9, 20, .3)
    dome(at, felt, lambda a: .018, .105, 1.10, tall=lambda z, k, a: z if z < .02 else .02 + (z - .02) * 1.55); furband(at, .028, .058, 1.12); [sweep([at((math.sin(a) * rx * r_, -math.cos(a) * ry * r_, z)) for r_, z in ((1.10, .05), (1.02, .085), (.80, .125), (.45, .150), (.05, .160))], [.0036] * 5, GOLD(), 6) for a in np.linspace(0, 2 * PI, 6, endpoint=False)]
    lathe(*at((0, 0, .155)), [(.016, 0), (.018, .008), (.008, .018), (.012, .028), (0, .040)], GOLD(), 14, Matrix(M.tolist()).to_euler()); tail(at((0, .004, .185)), up, .16, .011, PLUME(), W * .7, 26, .30, 3, 9, .8)
    for s in (-1, 1): P_ = [at((s * .098, -.012 + y, z)) for y, z in ((-.030, .015), (.032, .015), (.026, -.060), (0, -.085), (-.024, -.060))]; slab(frame3(at((s * .098, 0, -.03)), M @ np.array([s, 0, 0]), up), [(-.036, .05), (-.034, -.030), (-.018, -.058), (.018, -.058), (.034, -.030), (.036, .05)], .012, FUR(), .006)
    sidebraids(at)
def a_bow(P, J, R, tr, ss, pc, W): bow(J); sabre(J); quiver()
def capelet(e, m, r0=.074, r1=.185, z0=.05, drop=.075, n=80, off=.030, a0=0, dag=0, thick=.007):   # a collar of cloth over the shoulders
    nk = V3(e['J']['neck01.head']); al = Skin(e['P'], e['G']['helper-tights']); nv = 12
    def f(u, v):
        a = (u - .5) * 2 * (PI - a0) + PI; r = r0 + (r1 + .05 * abs(math.sin(a)) - r0) * v * (1 + (dag * abs(math.sin(a * 9)) if v > .9 else 0)); d = V3((math.sin(a), -math.cos(a) * .80, 0)); p = nk + d * r + V3((0, .012, 0)); h = al.b.ray_cast(V3((p.x, p.y, 1.80)), V3((0, 0, -1)), .6); z = (h[0].z if h[0] else nk.z - .16) + off + .035 * (1 - v) - drop * max(0, v - .7) / .3 * .6; return (p.x, p.y, min(z, nk.z + z0 - .10 * v * v + .0))
    A = np.array([[f(i / n, j / nv) for i in range(n + 1)] for j in range(nv + 1)])
    for _ in range(3): A[1:-1, 1:-1] = (A[:-2, 1:-1] + A[2:, 1:-1] + A[1:-1, :-2] + A[1:-1, 2:] + 2 * A[1:-1, 1:-1]) / 6
    o = drape('capelet', A, m, thick); return A
HERO['hun'] = dict(col={'steel': (0x9a6238, 0x5e3820), 'kafplain': (0x2e6a8c, 0x1c425c), 'trouser': (0x4a3a2e, 0x2a2018), 'leather': (0x5a3820, 0x301c10), 'skin': (0xc8906a,), 'fur': (0x7a5434, 0x42291a), 'furlight': (0xa88058, 0x6c4a2e)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'greave', 'skirt', 'lam', 'belt', 'pauld', 'vamb', 'fur', 'clasp', 'straps'}, kaf=kaf(0x2a6288, 0x8a5a2a), head=h_hun, arms=a_bow, skirtlen=.86, beard=beard(.035, False)))
def h_alp(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .030 if abs(a) < .55 else -.02 if abs(a) < 1.0 else -.07); w = sof('hat', 0xf0ead8, 0xb8ac94, .9, 20, .25)
    q = lambda t: (0, .045 * t * t, .035 + .36 * t); P_ = [at(q(t)) for t in np.linspace(0, 1, 14)]
    nu, nv = 40, 16; A = np.array([[tuple(at((math.sin(a) * rx * 1.08 * k, -math.cos(a) * ry * 1.08 * k + .05 * v * v, .030 + .37 * v))) for a in np.linspace(0, 2 * PI, nu + 1)] for v, k in ((v, (1 - v) ** .82 * (1 - .10 * math.sin(v * PI)) + .02) for v in np.linspace(0, 1, nv + 1))]); drape('cone', A, w, .006)
    rim(at, .036, GOLD(), .010, 1.12); rim(at, .062, GOLD(), .004, 1.05); red = sof('hattip', 0xb22c2a, 0x741a1a); A2 = A[11:].copy(); c = A2.mean(1, keepdims=True); drape('tip', c + (A2 - c) * 1.12, red, .006)
    for i in range(7): t = .10 + .10 * i; k = (1 - t) ** .82; ball(*at((0, -ry * 1.10 * k + .05 * t * t, .030 + .37 * t)), .0105 - .0008 * i, GOLD(), (1, .6, 1.2), n=8)
    for s in (-1, 1):   # two golden wings at the sides, plates before the ears
        for i in range(3): feather(at((s * .082, -.062, .055 + .01 * i)), M @ np.array([s * (.35 + .25 * i), -.1, 1]), .010, .115 - .02 * i, GOLD(), GOLD(), M @ np.array([1, 0, 0]))
        for i in range(4): ball(*at((s * .092, -.040, .015 - .022 * i)), .0072, GOLD() if i % 2 == 0 else sof('gem', 0x2a8a9a, 0x14505c, .2, 5, 0), n=8)
    ball(*at((0, -.122, .040)), .013, sof('gem', 0x2a8a9a, 0x14505c, .2, 5, 0), (1, .5, 1.2), n=10); braid([at((-.080, -.045, -.05)), at((-.092, -.062, -.13)), at((-.10, -.115, -.22)), at((-.10, -.140, -.34)), at((-.098, -.140, -.46)), at((-.102, -.140, -.56))], None, .0085, (12, 24, 31), 46); braid([at((.080, -.045, -.05)), at((.092, -.062, -.13)), at((.10, -.115, -.22)), at((.10, -.140, -.34)), at((.098, -.140, -.46)), at((.102, -.140, -.56))], None, .0085, (12, 24, 31), 46)
HERO['alpkiz'] = dict(col={'steel': (0xd8ac4c, 0x92682a), 'gold': (0xf0c868, 0xb07c2c), 'kafplain': (0xb22c2a, 0x741a1a), 'trouser': (0x2e2c40, 0x181626), 'leather': (0x7a2a22, 0x441410), 'skin': (0xd8a27c,), 'hair': (0x1c1618, 0x0c090a), 'cord': (0x2a7a8a, 0x144450), 'fur': (0xe8dcc4, 0xa89a80), 'furlight': (0xfaf2e0, 0xc4b69c)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'greave', 'skirt', 'lam', 'belt', 'vamb', 'pauld', 'fur', 'clasp', 'cape', 'mirror'}, kaf=kaf(0xa82a28, 0x1e4a5a), capem=cap_(0x1e5468), head=h_alp, arms=a_bow, shape=shape('female', mus='averagemuscle'), skirtw=1.10, beard=nobeard, brow=.7))
def h_kam(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .03 if abs(a) < .8 else -.06, .30, 80); band = sof('hat', 0x8a2a2a, 0x561416); rim(at, .030, band, .016, 1.08, flat=.5); rim(at, .050, GOLD(), .004, 1.09); rim(at, .010, GOLD(), .004, 1.09)
    a_, b_ = sof('feather', 0xe8e0cc, 0xb0a48c, .9, 30, .2), sof('feathd', 0x5a3c24, 0x342010, .9, 30, .2)
    for i in range(15): a = (i - 7) * .30; d = M @ np.array([math.sin(a) * .42, -math.cos(a) * .20 + .10, 1]); feather(at((math.sin(a) * rx * 1.06, -math.cos(a) * ry * 1.06, .045)), d, .0165, .185 - .006 * abs(i - 7), a_ if i % 2 else b_, sof('feathr', 0xb03a2a, 0x6c1c14, .9, 30, .2) if i % 2 else a_, M @ np.array([math.cos(a), math.sin(a), 0]))
    bone = sof('bone', 0xe0d2b0, 0xa08c68, .6, 12, .3)   # antlers
    for s in (-1, 1):
        q = lambda *p: at((s * p[0], p[1], p[2])); sweep([q(.045, .01, .075), q(.075, .02, .15), q(.125, .03, .215), q(.140, .02, .30), q(.115, .01, .385)], [.012, .011, .010, .008, .002], bone, 8)
        for a, b in (((.085, .022, .165), (.055, -.03, .245)), ((.128, .03, .225), (.195, .02, .285)), ((.140, .02, .295), (.180, -.01, .365)), ((.137, .02, .315), (.095, .0, .345))): sweep([q(*a), q(*[(x + y) / 2 for x, y in zip(a, b)]), q(*b)], [.008, .006, .001], bone, 7)
    for i in range(13): a = (i - 6) * .125; sweep([at((math.sin(a) * rx * 1.10, -math.cos(a) * ry * 1.10, .012)), at((math.sin(a) * rx * 1.13, -math.cos(a) * ry * 1.13, -.028 - .006 * (i % 2)))], [.0030, .0026], band if i % 2 else GOLD(), 5); ball(*at((math.sin(a) * rx * 1.13, -math.cos(a) * ry * 1.13, -.031 - .006 * (i % 2))), .0048, GOLD(), n=6)
    pr = sof('paint', 0x9a2420, 0x6a1410, .6, 20, 0)
def drum(c, n, r, W):
    M = frame3(c, n); sk = sof('skin2', 0xe8d6b0, 0xc4a878, .7, 9, .2); slab(M, circ(r * .95), .012, sk, .006); o = lathe(*c, [(r * .94, -.05), (r, -.05), (r, .014), (r * .94, .016)], WOODM(), 40, V3(n).to_track_quat('Z', 'Y').to_euler()); p = sof('paintr', 0x9a2a22, 0x641410)
    sweep([M @ V3((r * .78 * math.cos(a), r * .78 * math.sin(a), .021)) for a in np.linspace(0, 2 * PI, 40)], [.006] * 40, p, 5); sweep([M @ V3((0, y, .025)) for y in (-r * .7, r * .6)], [.006] * 2, p, 5)
    for y, l in ((.35, .30), (.10, .42), (-.18, .50)): [sweep([M @ V3((0, r * y, .025)), M @ V3((s * r * l * .8, r * (y + .12), .025)), M @ V3((s * r * l, r * (y + .28), .024))], [.0055] * 3, p, 5) for s in (-1, 1)]
    ball(*(M @ V3((0, r * .62, .026))), .026, p, (1, 1, .3) if False else (1, .4, 1), n=10)
    for i in range(9): a = PI + .35 + i * (PI - .7) / 8; q = M @ V3((r * math.cos(a), r * math.sin(a), 0)); tail(q, (0, 0, -1), .13, .006, [PLUME(), sof('ribb', 0x3a7ab8, 0x1e4670), sof('ribg', 0xd8a840, 0x8a6420)][i % 3], W * .3, 5, .1, i, 6, 1); ball(*q, .011, GOLD(), n=7)
def a_kam(P, J, R, tr, ss, pc, W):
    at, d, g = pole(J); sweep([at(z) for z in (.01, .3, .8, 1.3, 1.80)], [.012, .0145, .0135, .0145, .012], WOODM(), 10); rings(at, [(.05, .017, .05), (1.02, .0165, .012), (1.44, .0165, .012), (1.72, .019, .03)]); bone = sof('bone', 0xe0d2b0, 0xa08c68, .6, 12, .3); e = V3((1, -.25, 0)).normalized()
    ball(*at(1.86), .050, bone, (.8, 1.0, 1.05), n=14); [ball(*(at(1.862) + e * (s * .020) + V3((-.02, -.042, 0))), .012, sof('pupil', 0x080606, 0x040303), n=8) for s in (-1, 1)]
    for s in (-1, 1): sweep([at(1.89) + e * s * .03, at(1.93) + e * s * .10, at(2.02) + e * s * .13, at(2.09) + e * s * .09], [.014, .012, .008, .001], bone, 8)
    for i in range(6): a = i * PI / 3; tail(at(1.70) + V3((math.cos(a) * .015, math.sin(a) * .015, 0)), (0, 0, -1), .34, .007, [PLUME(), sof('ribb', 0x3a7ab8, 0x1e4670), sof('ribg', 0xd8a840, 0x8a6420)][i % 3], W * .55, 7, .14, 30 + i, 8, 1)
    drum((.405, -.330, .90), (.30, -1, .10), .225, W)
def x_kam(e):
    A = capelet(e, FUR(), .076, .20, .05, .05); RC = [PLUME(), sof('ribb', 0x3a7ab8, 0x1e4670), sof('ribg', 0xd8a840, 0x8a6420), sof('bone', 0xe0d2b0, 0xa08c68, .6, 12, .3)]
    for i in range(26): a = -1.9 + 3.8 * i / 25; p, n = e['ch'].ring(e['axp'](1.33 + e['zq']), a, .5, .04); tail(p, (0, 0, -1), .24 + .05 * (i % 3), .006, RC[i % 4], e['W'] * .18, 5, .06, i, 7, 1)
    for s in (-1, 1): p, n = e['ch'].ring(e['axp'](1.36 + e['zq']), s * .45, .5, .055); disc(p, n.to_track_quat('Z', 'Y').to_euler(), .036)
    p, n = e['ch'].ring(e['axp'](1.27 + e['zq']), .02, .5, .055); disc(p, n.to_track_quat('Z', 'Y').to_euler(), .046)
HERO['kam'] = dict(col={'kafplain': (0x4a3a68, 0x2a2040), 'trouser': (0x2a2430, 0x16121c), 'leather': (0x54402e, 0x2c2016), 'skin': (0xb88664,), 'hair': (0x3a302a, 0x1c1612), 'fur': (0x6a563e, 0x3a2c1e), 'gold': (0xc89c50, 0x86602a)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'fur'}, kaf=kaf(0x3e3060, 0x8a2824, 0xd0a048), head=h_kam, arms=a_kam, extra=x_kam, skirtlen=1.25, skirtw=1.1, beard=beard(.09, True, .016, tip=.8)))
def h_kaan(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .03 if abs(a) < .8 else -.07); w = sof('hat', 0xe8dcc4, 0xb0a282, .8, 20, .25); dome(at, w, lambda a: .02, .10, 1.06, tall=lambda z, k, a: .02 + (z - .02) * 1.35 if z > .02 else z)
    for a in np.linspace(0, 2 * PI, 8, endpoint=False): sweep([at((math.sin(a) * rx * r_, -math.cos(a) * ry * r_, z)) for r_, z in ((1.07, .055), (.98, .085), (.72, .115), (.36, .135), (.06, .140))], [.0042] * 5, GOLD(), 6)
    furband(at, .030, .056, 1.12); lathe(*at((0, 0, .135)), [(.020, 0), (.022, .008), (.010, .018), (0, .02)], GOLD(), 14, Matrix(M.tolist()).to_euler()); ball(*at((0, 0, .168)), .016, sof('gem', 0xc01c20, 0x700c10, .15, 5, 0), (1, 1, 1.3), n=10); disc(at((0, -.128, .034)), V3(M @ np.array([0, -1, .15])).to_track_quat('Z', 'Y').to_euler(), .022)
    sidebraids(at, .42, .0078)
    for s in (-1, 1): tail(at((s * .04, .115, .01)), (0, .3, -1), .34, .010, PLUME(), W * .6, 14, .12, 8 + s, 8, .9)
def a_kaan(P, J, R, tr, ss, pc, W): planted(J, RED(), .026, .06); sabre(J)
def x_kaan(e):
    torsoline(e, [(-1.0, 1.42), (-.62, 1.37), (-.25, 1.31), (.12, 1.24), (.45, 1.17), (.75, 1.10)], .060, .008, GOLD(), .020); torsoline(e, [(-1.0, 1.42), (-.62, 1.37), (-.25, 1.31), (.12, 1.24), (.45, 1.17), (.75, 1.10)], .024, .012, sof('sash', 0x2a4a8a, 0x162a54), .020)
    for i in range(5): p, n = e['ch'].ring(e['axp'](1.34 - .055 * i + e['zq']), .30 + .11 * i, .5, .022); ball(*p, .010, GOLD(), n=8)
HERO['kaan'] = dict(col={'kafplain': (0xe8dcc4, 0xccbfa2), 'trouser': (0x2c3448, 0x161c2a), 'leather': (0x4a2c1e, 0x26150e), 'skin': (0xc8946a,), 'fur': (0x4a3426, 0x22160f), 'furlight': (0x7a5c42, 0x46301f)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb', 'fur', 'clasp', 'cape'}, kaf=kaf(0xe0d2b4, 0x2a4a8a), capem=cap_(0x243e78), head=h_kaan, arms=a_kaan, extra=x_kaan, sash=sash(cloth('sash', 0x2a4a8a), .085), skirtlen=1.08, beard=beard(.045, False, .017)))
def keff(low, k=1.10): return low
def h_bed(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); m = checks('kef', 0xf2eee6, 0xc0242a, .021); dome(at, m, lambda a: .038 if abs(a) < .62 else -.10 - .09 * min(1, (abs(a) - .62) / .8), .098, 1.07, 2.3, fold=.030, nf=8, solid=.007, nv=36)
    for z, k in ((.046, 1.10), (.064, 1.05)): rim(at, z, sof('agal', 0x18141a, 0x0a080c, .7, 30, .4), .0095, k)
    for s in (-1, 1): tail(at((s * .10, -.10, -.16)), V3((s * .3, -.4, -1)), .10, .010, m, W * .3, 12, .15, s + 4, 6)
def spear2(P, J, R, tr, ss, pc, W, tas=True):
    at, d, g = pole(J); sweep([at(z) for z in (.01, .06, .5, 1.0, 1.5, 2.02)], [.011, .0135, .0140, .0140, .0135, .0125], WOODM(), 12); rings(at, [(.05, .017, .05), (1.02, .0165, .012), (1.44, .0165, .012), (1.94, .018, .02), (2.03, .020, .05)]); flatblade(at, d, [(2.05, .010, .010), (2.09, .030, .009), (2.16, .034, .008), (2.27, .020, .006), (2.40, .001, .001)], BLADE()); [tail(at(1.965 - .012 * s), V3((.5, .3, -.4)), .22, .012, sof('tassel', 0x18141a, 0x0a080c), W * .5, 18, .42, 20 + s, 8, .9) for s in range(2)]
def a_bed(P, J, R, tr, ss, pc, W): spear2(P, J, R, tr, ss, pc, W); sabre(J, None, .80, .46)
def robe(e, m, trim, z1=.25, w=.30, a0=.42, flare=1.0, hem=True):   # an open coat over everything, from the shoulders to z1
    zq = e['zq']; nu, nv = 90, 40; K = e['S']['skirt']; ss = Skin(K.reshape(-1, 3), [(j * K.shape[1] + i, j * K.shape[1] + i + 1, (j + 1) * K.shape[1] + i + 1, (j + 1) * K.shape[1] + i) for j in range(K.shape[0] - 1) for i in range(K.shape[1] - 1)]); kz = K[-1, :, 2].mean(); A = np.zeros((nv + 1, nu + 1, 3)); top = 1.415 + zq; pr = None
    for j in range(nv + 1):
        z = top + (z1 - top) * j / nv; t = j / nv; row = []
        for i in range(nu + 1):
            a = a0 + (2 * PI - 2 * a0) * i / nu + .10 * t; c = e['axp'](max(z, 1.0 + zq)); r = 0
            for S_, zz in ((e['ch'], z), (ss, max(z, kz + .03))):
                if S_ is ss and z > 1.03 + zq: continue
                p, _ = S_.ring(V3((c.x, c.y, zz)), a, .8); r = max(r, (p - V3((c.x, c.y, zz))).xy.length)
            r = min(r, .235 if z > 1.05 + zq else 9); row.append(r)
        r = smo(np.array(row)[:, None], 4, False)[:, 0] + .024 + .03 * t * flare
        if pr is not None: r = np.maximum(r, pr * .985)
        pr = r
        for i in range(nu + 1): a = a0 + (2 * PI - 2 * a0) * i / nu + .10 * t; c = e['axp'](max(z, 1.0 + zq)); q = r[i] * (1 + .05 * t * math.sin(a * 11 + 3 * t)); A[j, i] = (c.x + math.sin(a) * q, c.y - math.cos(a) * q, z)
    A = gusty(A, .030, 1.0, 1.4, .45); A[..., 0] += np.linspace(0, 1, nv + 1)[:, None] ** 2 * .05; drape('robe', A, m, .008)
    if trim:
        for i in (0, -1): belt([V3(p) for p in A[:, i]], [V3((math.sin(a0 * (1 if i == 0 else -1)) , -1, 0))] * (nv + 1), .026, .010, trim, close=False)
        if hem: belt([V3(p) for p in A[-1]], [V3((math.sin(a0 + (2 * PI - 2 * a0) * i / nu), -math.cos(a0 + (2 * PI - 2 * a0) * i / nu), 0)) for i in range(nu + 1)], .026, .010, trim, close=False)
    return A
def widesleeve(e, m, trim, t0=.12, t1=.92, r0=.075, r1=.13, sides='LR', cut=0):
    J = e['J']
    for s in sides:
        a, b, w = V3(J[f'upperarm01.{s}.head']), V3(J[f'lowerarm01.{s}.head']), V3(J[f'wrist.{s}.head']); la, lb = (b - a).length, (w - b).length; pt = lambda t: a.lerp(b, t * (la + lb) / la) if t * (la + lb) < la else b.lerp(w, (t * (la + lb) - la) / lb); T = np.linspace(t0, t1, 14); n = 22; V = []
        for t in T:
            c = pt(t); d = (pt(min(1, t + .03)) - pt(t - .03)).normalized(); x = d.cross(V3((0, 0, 1))).normalized(); y = x.cross(d); r = r0 + (r1 - r0) * ((t - t0) / (t1 - t0)) ** 1.6; V.append([tuple(c + x * math.cos(g) * r * .8 + y * math.sin(g) * r + V3((0, 0, -1)) * max(0, -math.sin(g)) * (r - r0) * 1.5 + x * .006 * math.sin(3 * g + t * 20)) for g in np.linspace(0, 2 * PI, n + 1)])
        A = np.array(V); drape('slv', A, m, .006); trim and belt([V3(p) for p in A[-1][:-1]], [(V3(p) - V3(A[-1].mean(0))).normalized() for p in A[-1][:-1]], .022, .006, trim)
def x_bed(e): robe(e, sof('bisht', 0x5a3a22, 0x342012, .85, 14, .3), GOLD(), .20, a0=.55); capelet(e, sof('bisht', 0x5a3a22, 0x342012), .080, .205, .06, .07, off=.066, a0=.42); widesleeve(e, sof('bisht', 0x5a3a22, 0x342012), GOLD(), .02, .52, .078, .12); torsoline(e, [(0, 1.43), (0, 1.30), (0, 1.15)], .020, .004, sof('placket', 0xd0c8b4, 0xa89e88), .012); q = V3((.02, -.20, 1.06 + e['zq'])); sweep([q + V3((-.03, .0, .10)), q + V3((-.01, -.012, .02)), q + V3((.02, -.02, -.07)), q + V3((.09, -.01, -.13))], [.012, .019, .017, .006], GOLD(), 10, flat=1.4); ball(*(q + V3((-.03, 0, .11))), .016, sof('bone', 0xe0d2b0, 0xa08c68), n=8)
SAND = {}
def sandals(e):
    J, P = e['J'], e['P']
    for s in 'LR':
        a, t = V3(J[f'foot.{s}.head']), V3(J[f'toe3-1.{s}.head']); d = V3((t.x - a.x, t.y - a.y, 0)).normalized(); sd = V3((-d.y, d.x, 0)); SO = [(-.075, .030), (-.05, .042), (0, .042), (.06, .046), (.12, .052), (.17, .050), (.205, .034), (.22, .015)]; PL_ = [(x, -w) for x, w in SO] + [(x, w) for x, w in SO[::-1]]; M = Matrix([[d.x, sd.x, 0, a.x], [d.y, sd.y, 0, a.y], [0, 0, 1, .002], [0, 0, 0, 1]]); slab(M, PL_, .016, LEA()); G = Skin(P, [f for f in e['G']['body'] if P[f[0]][2] < .3])
        for x in (.02, .075, .125): L = [(lambda h: h[0] + V3((0, 0, .006)) if h[0] else None)(G.b.ray_cast(a + d * x + sd * y + V3((0, 0, .15 - a.z)), V3((0, 0, -1)), .2)) for y in np.linspace(-.048, .048, 9)]; L = [q for q in L if q]; len(L) > 3 and belt(L, [V3((0, 0, 1))] * len(L), .020, .005, LEA(), close=False)
        belt([a + V3((math.cos(g) * .046, math.sin(g) * .050, .03)) for g in np.linspace(0, 2 * PI, 20, endpoint=False)], [V3((math.cos(g), math.sin(g), 0)) for g in np.linspace(0, 2 * PI, 20, endpoint=False)], .020, .006, LEA())
HERO['bedevi'] = dict(col={'kafplain': (0xf0ece2, 0xd6d0c2), 'trouser': (0xe6e0d2, 0xc8c0ae), 'leather': (0x6a4628, 0x3a2414), 'skin': (0xbe8860,), 'hair': (0x1a1414, 0x0c0909)},
    c=dict(parts={'torso', 'trouser', 'skirt', 'belt'}, kaf=cloth('thobe', 0xf0ece2, 0xd4cebe), head=h_bed, arms=a_bed, extra=lambda e: (x_bed(e), sandals(e)), skirtlen=1.72, skirtw=1.1, beard=beard(.030, True, .015)))
def h_eng(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .050 if abs(a) < .7 else .0 if abs(a) < 1.05 else -.07, .15, 90, wind=.5, r=.012); rim(at, .052, GOLD(), .010, 1.08); rim(at, .036, GOLD(), .006, 1.09)
    for i in range(8): a = i * PI / 4; feather(at((math.sin(a) * rx * 1.08, -math.cos(a) * ry * 1.08, .052)), M @ np.array([math.sin(a) * .12, -math.cos(a) * .12, 1]), .017, .050, GOLD(), GOLD(), M @ np.array([math.cos(a), math.sin(a), 0])); ball(*at((math.sin(a) * rx * 1.12, -math.cos(a) * ry * 1.12, .044)), .0062, sof('gem', 0xb01c24, 0x700c10, .15, 5, 0) if i % 2 == 0 else sof('gem2', 0x2a5ab0, 0x143064, .15, 5, 0), n=7)
def heater(c, n, w, m, fig):
    M = frame3(c, n); S_ = [(-1, 1), (-.98, .35), (-.82, -.25), (-.5, -.80), (0, -1.25), (.5, -.80), (.82, -.25), (.98, .35), (1, 1), (.5, 1.06), (0, 1.08), (-.5, 1.06)][::-1]; Q = [(x * w, y * w) for x, y in S_][::-1]; slab(M, Q, .016, m, .020); sweep([M @ V3((x, y, .010)) for x, y in Q + Q[:1]], [.009] * (len(Q) + 1), STEEL(), 7); fig(M, w)
def lions(M, w):
    for k in range(3):
        y = w * (.62 - .52 * k); q = w * (.50 - .10 * k); z = .036; g = GOLD(); f = lambda P_, r: sweep([M @ V3((x * q, y + yy * q, z)) for x, yy in P_], r, g, 6)
        f([(-.75, .05), (-.2, .12), (.45, .10)], [.012, .017, .015]); ball(*(M @ V3((.66 * q, y + .22 * q, z))), .021 * (1 - .12 * k), g, n=8); f([(-.75, .05), (-1.0, .30), (-.80, .50), (-1.0, .62)], [.007, .006, .006, .008])
        for x in (-.6, -.25, .3): f([(x, .05), (x + .08, -.25), (x - .02, -.42)], [.009, .007, .006])
        f([(.5, .08), (.85, -.02), (.98, .12)], [.008, .007, .006])
def a_eng(P, J, R, tr, ss, pc, W): planted(J, DLEA(), .030, 0, .13); heater((.380, -.335, .93), (.32, -1, .06), .185, sof('shr', 0xb02026, 0x741016, .5, 12, .2), lions)
def cross(e, m, z0=1.08, z1=1.40, zc=1.30, w=.062): torsoline(e, [(.02, z) for z in np.linspace(z0, z1, 9)], w, .004, m, .019); torsoline(e, [(a, zc) for a in np.linspace(-.72, .76, 15)], w, .004, m, .019)
def x_eng(e):
    m = sof('cross', 0xc8242c, 0x8a1218); cross(e, m); nk = e['axp'](1.44 + e['zq']); K = e['S']['skirt']; belt([V3(p) + V3((0, -.014, 0)) for p in K[2:, 110]], [V3((.0, -1, 0))] * (K.shape[0] - 2), .075, .005, m, close=False)
    capelet(e, mailm(), .070, .165, .055, .05)
def mailm(): return ptn('mail', 0xa8b0bc, 0x59606c, lambda op, x, y, z: op('GREATER_THAN', op('ADD', op('SINE', op('MULTIPLY', z, 420)), op('MULTIPLY', op('SINE', op('MULTIPLY', op('ADD', x, y), 330)), .8)), .1), .45)
HERO['ingiliz'] = dict(col={'kafplain': (0xeeeae0, 0xd4cec2), 'trouser': (0x8a929c, 0x4a5058), 'leather': (0x4a3022, 0x281810), 'skin': (0xe8b896,), 'hair': (0xd8ac48, 0x8a6420), 'iris': (0x3a6aa8, 0x1e3c68), 'steel': (0xb4bcc6, 0x7a828e)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'straps2', 'greave', 'skirt', 'belt', 'pauld', 'vamb', 'cape', 'clasp'}, slv=mailm, kaf=cloth('surcoat', 0xeeeae0, 0xd4cec2), capem=cap_(0xa81e26), head=h_eng, arms=a_eng, extra=x_eng, skirtlen=.96, beard=beard(.022, True, .013), shape=shape(race=(('caucasian', 1.0),))))
def h_vik(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .03 if abs(a) < .8 else -.06, .24, 90, r=.013); dome(at, STEEL(), lambda a: .012, .108, 1.09); rim(at, .018, GOLD(), .010, 1.12); sweep([at((0, -ry * 1.12 * math.cos(t), .012 + .115 * math.sin(t))) for t in np.linspace(0, PI, 24)], [.0085] * 24, GOLD(), 6, flat=.6); sweep([at((rx * 1.12 * math.cos(t), 0, .012 + .115 * math.sin(t))) for t in np.linspace(0, PI, 24)], [.0065] * 24, GOLD(), 6, flat=.6)
    for s in (-1, 1): c = (s * .031, -.112, -.006); sweep([at((c[0] + math.cos(t) * .027, c[1] - .006 + .010 * abs(math.cos(t)) * (1 if s * math.cos(t) > 0 else .2), c[2] + math.sin(t) * .021)) for t in np.linspace(0, 2 * PI, 22)], [.0058] * 22, STEEL(), 6); sidebraids(at, .30, .0090)
    sweep([at((0, -.122, .012)), at((0, -.132, -.020)), at((0, -.133, -.045))], [.009, .0085, .006], STEEL(), 8)
def rshield(c, n, r, cols, W, boss=True):
    M = frame3(c, n); k = 8
    for i in range(k): a, b = i * 2 * PI / k, (i + 1) * 2 * PI / k; tw = .55; P_ = [(q * math.cos(a + tw * (q / r)), q * math.sin(a + tw * (q / r))) for q in np.linspace(.02, r * .96, 7)] + [(r * .96 * math.cos(g + tw * .96), r * .96 * math.sin(g + tw * .96)) for g in np.linspace(a, b, 6)[1:-1]] + [(q * math.cos(b + tw * (q / r)), q * math.sin(b + tw * (q / r))) for q in np.linspace(r * .96, .02, 7)]; slab(M, P_, .016, cols[i % 2], 0)
    sweep([M @ V3((r * .97 * math.cos(a), r * .97 * math.sin(a), .008)) for a in np.linspace(0, 2 * PI, 48)], [.012] * 48, LEA(), 7); [ball(*(M @ V3((r * .96 * math.cos(a), r * .96 * math.sin(a), .020))), .0085, STEEL(), n=6) for a in np.linspace(0, 2 * PI, 16, endpoint=False)]; e = V3(n).to_track_quat('Z', 'Y').to_euler(); lathe(*(M @ V3((0, 0, .014))), [(.075, 0), (.072, .008), (.056, .012), (.050, .030), (.030, .046), (0, .050)], STEEL(), 28, e); lathe(*(M @ V3((0, 0, .014))), [(.080, 0), (.080, .010), (.070, .012)], GOLD(), 28, e)
def a_vik(P, J, R, tr, ss, pc, W):
    at, d, g = pole(J); sweep([at(z) for z in (.01, .5, 1.0, 1.5, 1.84)], [.013, .0145, .0145, .014, .0135], WOODM(), 12); rings(at, [(.04, .018, .05), (1.80, .019, .03)]); sweep([at(z) for z in np.linspace(1.10, 1.38, 26)], [.0165 + .0012 * (i % 2) for i in range(26)], DLEA(), 12)
    e = V3((-.85, -.50, 0)).normalized(); n = d.cross(e).normalized(); z = 1.70; Q = [(-.045, .040), (.02, .038), (.10, .080), (.175, .125), (.205, .03), (.200, -.08), (.165, -.165), (.11, -.075), (.02, -.036), (-.045, -.034)]; M = Matrix([[e[i], d[i], -n[i], (at(z) + n * .008)[i]] for i in range(3)] + [[0, 0, 0, 1]]); slab(M, Q, .016, sof('axe', 0x8c96a6, 0x5c6676, .3, 9, .1), .006); M2 = Matrix([[e[i], d[i], n[i], (at(z) - n * .009)[i]] for i in range(3)] + [[0, 0, 0, 1]]); bl = BLADE(); sweep([M @ V3((x, y, .008)) for x, y in ((.175, .125), (.205, .03), (.200, -.08), (.165, -.165))], [.004, .0075, .0075, .004], bl, 6)
    rshield((.390, -.345, .94), (.30, -1, .06), .255, [sof('shr', 0xb83028, 0x7a1814, .6, 12, .2), sof('shw', 0xe8e0d0, 0xb0a48c, .6, 12, .2)], W)
HERO['viking'] = dict(col={'kafplain': (0x4a6a52, 0x2a4032), 'trouser': (0x6a5a48, 0x3e3428), 'leather': (0x5a4028, 0x302014), 'skin': (0xeebc9c,), 'hair': (0xe0b860, 0x946c28), 'iris': (0x4a86b8, 0x284c6c), 'gold': (0xc89c50, 0x86602a), 'fur': (0x7a5e42, 0x3e2c1c), 'steel': (0xa8b0ba, 0x6c747e)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb', 'fur', 'clasp', 'cape', 'straps'}, kaf=cloth('tunic', 0x4a6a52, 0x2a4032), capem=cloth('vcape', 0x54402e, 0x30221a), head=h_vik, arms=a_vik, skirtlen=.72, skirtw=1.30, beard=beard(.085, True, .020, tip=.8), shape=shape(race=(('caucasian', 1.0),), w='maxweight')))

def h_hood(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); m = sof('hat', 0xe8e2d4, 0xc4bcaa, .9, 18, .3); dome(at, m, lambda a: .034 - .12 * max(0, (abs(a) - .52)) if abs(a) < 1.2 else -.15, .104, 1.16, 1.2, fold=.012, nf=5, solid=.010, nv=34, tall=lambda z, k, a: z + .030 * max(0, math.cos(a)) * max(0, z / .1) ** 2); dome(at, sof('hoodin', 0x4a4040, 0x2a2224), lambda a: .044 - .12 * max(0, (abs(a) - .46)) if abs(a) < 1.2 else -.14, .098, 1.10, 1.0, solid=.002)
    v = sof('veil', 0xb03028, 0x7a1c18, .9, 20, .3); A = np.array([[tuple(at((math.sin(a) * rx * (1.05 + .10 * t), -math.cos(a) * ry * (1.12 + .02 * math.cos(3 * a)) - .012 * math.cos(a) * (1 - t), -.034 - .10 * t))) for a in np.linspace(-1.35, 1.35, 23)] for t in np.linspace(0, 1, 9)]); drape('veil', A, v, .005)
def daggers(J):
    at, d, g = pole(J); 
def a_has(P, J, R, tr, ss, pc, W):   # a long curved blade standing before him, a dagger under the left hand
    planted(J, RED(), .021, .085, .07, .019); k = V3(J['finger3-1.L.head']).lerp(V3(J['finger3-2.L.head']), .6); g = k + V3((-.012, .0, -.030)); q = V3((.20, .60, -.78)).normalized(); sweep([g + q * t for t in np.linspace(-.075, .055, 12)], [.0135 + .0012 * (i % 2) for i in range(12)], DLEA(), 10); ball(*(g - q * .085), .019, GOLD(), n=10); c = g + q * .06; sweep([c + V3((-.05, -.01, 0)), c, c + V3((.05, .01, 0))], [.009, .012, .009], GOLD(), 8); sweep([c + q * t + V3((.10 * t * t, 0, 0)) for t in np.linspace(0, .34, 10)], [.024, .024, .023, .022, .021, .020, .018, .015, .011, .004], sof('sheath', 0x7a1c1c, 0x4a0e10, .5), 10, flat=1.5)
def x_has(e):
    m = sof('hat', 0xe8e2d4, 0xc4bcaa, .9, 18, .3); capelet(e, m, .078, .215, .055, .06, dag=0); torsoline(e, [(-1.0, 1.36), (-.5, 1.28), (0, 1.20), (.5, 1.12)], .036, .008, LEA(), .030)
    for i in range(4): p, n = e['ch'].ring(e['axp'](1.33 - .055 * i + e['zq']), -.80 + .42 * i, .5, .042); q = V3((.5, 0, -1)).normalized(); sweep([p - q * .035, p + q * .012], [.007, .008], DLEA(), 8); sweep([p + q * .015, p + q * .062], [.0095, .003], STEEL(), 8)
    e['S'] and None
HERO['hashashi'] = dict(col={'kafplain': (0xe8e2d4, 0xc4bcaa), 'trouser': (0x4a4040, 0x2a2224), 'leather': (0x5a3626, 0x301a12), 'skin': (0xb88058,), 'iris': (0x5a3418, 0x3a200e)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb', 'cape'}, kaf=kaf(0xe4dccc, 0x9a2622), capem=cloth('wcape', 0xe0d8c8, 0xb8ae9c), head=h_hood, arms=a_has, extra=x_has, sash=sash(cloth('sash', 0xb03028, 0x7a1c18), .11), skirtlen=1.12, beard=nobeard))
def coatarms(e, cuff, lace, r0=.066, r1=.068):   # sleeves of a coat with broad turned cuffs
    J = e['J']
    for s in 'LR':
        a, b, w = V3(J[f'upperarm01.{s}.head']), V3(J[f'lowerarm01.{s}.head']), V3(J[f'wrist.{s}.head']); u = (w - b).normalized(); L_ = (w - b).length; P_ = [b + u * L_ * t for t in (.42, .44, .82, .84)]; sweep(P_, [.052, .064, .074, .060], cuff, 22); sweep([b + u * L_ * .80, b + u * L_ * .845], [.075, .0755], lace, 22); sweep([b + u * L_ * t for t in (.80, .92, 1.0)], [.040, .052, .046], sof('linen', 0xf2ece0, 0xcac2b2, .9, 14, .4), 16); [ball(*(b + u * L_ * t + V3((0, -.070, 0))), .008, GOLD(), n=7) for t in (.52, .64, .76)]
def h_kor(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .02 if abs(a) < .8 else -.06, .20, 90, r=.012); ban = sof('ban', 0xb02a24, 0x741816, .9, 20, .3); dome(at, ban, lambda a: .020, .094, 1.06); m = sof('hat', 0x2a2228, 0x141014, .8, 18, .3)
    tri = lambda a: 1.62 + .50 * abs(math.sin(1.5 * a)) ** 1.4   # three corners: before and to both sides behind
    nu = 72; cor = lambda a: (1 + math.cos(3 * a)) / 2; A = np.array([[tuple(at((math.sin(a) * rx * (1.06 + (.50 + .62 * cor(a)) * t), -math.cos(a) * ry * (1.06 + (.42 + .52 * cor(a)) * t), .040 + (.095 * (1 - cor(a)) ** 1.2 + .010) * t ** 1.5))) for a in np.linspace(0, 2 * PI, nu + 1)] for t in np.linspace(0, 1, 9)]); drape('brim', A, m, .008); sweep([V3(p) for p in A[-1]], [.0062] * (nu + 1), GOLD(), 6); dome(at, m, lambda a: .036, .118, 1.07)
    disc(at((-.045, -.135, .085)), V3(M @ np.array([-.3, -1, .2])).to_track_quat('Z', 'Y').to_euler(), .020); [feather(at((-.075, -.095 + .02 * i, .10)), M @ np.array([-.55 - .2 * i, .55, .75]), .024, .22, sof('feather', 0xe8dcc8, 0xb0a090, .9, 30, .2), None, M @ np.array([0, .5, .8])) for i in range(2)]
    ball(*at((-.090, .0, -.055)), .010, GOLD(), n=8); sidebraids(at, .25, .0060)
def a_kor(P, J, R, tr, ss, pc, W):
    upsword(J, [(0, .022, .006), (.2, .024, .006), (.45, .027, .005), (.60, .026, .005), (.70, .014, .004), (.76, .001, .001)], .10, guard=.055); at, d, g = pole(J); n = V3((.45, -.85, 0)).normalized(); sweep([at(g.z + .075) + n * .005, at(g.z + .06) + n * .05, at(g.z) + n * .066, at(g.z - .06) + n * .05, at(g.z - .09)], [.012, .010, .009, .009, .010], GOLD(), 8, flat=2.2); sabre(J, None, .62, .12)
def x_kor(e):
    red = sof('kafplain', 0xa82028, 0x6c1218); A = robe(e, red, GOLD(), .52, a0=.62, flare=1.3); coatarms(e, sof('cuff', 0x24304e, 0x141c30), GOLD())
    for s in (-1, 1): torsoline(e, [(s * .50, z) for z in np.linspace(1.08, 1.40, 8)], .055, .009, sof('cuff', 0x24304e, 0x141c30), .040); buttons(e, s * .46, np.linspace(1.10, 1.38, 6), .0095, None, .052)
    nk = V3(e['J']['neck01.head']); li = sof('linen', 0xf2ece0, 0xcac2b2, .9, 14, .4)
    for i in range(4): p, n = e['ch'].ring(e['axp'](1.42 - .045 * i + e['zq']), .03, .5, .02); ball(*p, .040 - .003 * i, li, (1.15, .45, .75), n=10)
    torsoline(e, [(-1.3, 1.40), (-.6, 1.30), (0, 1.22), (.6, 1.14), (1.1, 1.07)], .050, .010, LEA(), .050); p, n = e['ch'].ring(e['axp'](1.24 + e['zq']), -.15, .5, .065); fr_ = frame3(p, n); slab(fr_, [(-.026, -.022), (.026, -.022), (.026, .022), (-.026, .022)], .008, GOLD(), 0)
    for s in (-1, 1): q = V3(e['J'][f'upperarm01.{"L" if s > 0 else "R"}.head']) + V3((s * .015, 0, .055)); slab(frame3(q, (s * .35, 0, 1), (0, 1, 0)), circ(.062, 20), .014, GOLD(), .010); [sweep([q + V3((s * .048 + .0 * i, .055 * math.cos(i * PI / 11), .0)), q + V3((s * .066, .062 * math.cos(i * PI / 11), -.050))], [.005, .0055], GOLD(), 5) for i in range(12)]
    q = V3((-.115, -.175, 1.075 + e['zq'])); sweep([q + V3((-.05, -.02, .075)), q + V3((-.025, -.015, .05)), q, q + V3((.05, .01, -.10)), q + V3((.09, .02, -.17))], [.016, .015, .013, .012, .011], WOODM(), 9); sweep([q + V3((.03, -.004, -.05)), q + V3((.10, .012, -.185))], [.0105, .0105], STEEL(), 9); ball(*(q + V3((-.056, -.02, .080))), .019, GOLD(), n=9)
HERO['korsan'] = dict(col={'kafplain': (0xa82028, 0x6c1218), 'trouser': (0x3a3448, 0x1e1a28), 'leather': (0x4a2a1c, 0x26140c), 'skin': (0xd09a70,), 'hair': (0x2a1c18, 0x120b0a)},
    c=dict(parts={'torso', 'trouser', 'boots', 'boottop', 'skirt', 'belt'}, tor=cloth('vest', 0xd8c8a0, 0xb4a27a), kaf=cloth('vest', 0xd8c8a0, 0xb4a27a), head=h_kor, arms=a_kor, extra=x_kor, sash=sash(cloth('sash', 0x2a4a8a, 0x182c56), .09), skirtlen=.55, beard=beard(.070, True, .024, tip=.7)))
def h_cin(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .062 if abs(a) < .55 else .01 if abs(a) < 1.0 else -.06, .52, 110, k=1.035, r=.011, wind=.75, a0=1.9)
    ball(*at((0, .012, .118)), .034, HAIR(), (1, 1, .95), n=14); [sweep([at((math.cos(t) * .031, .012 + math.sin(t) * .031, .098)) for t in np.linspace(0, 2 * PI, 20)], [.007] * 20, GOLD(), 7)]
    for i in range(7): a = (i - 3) * .42; feather(at((math.sin(a) * .032, .012 - math.cos(a) * .032, .100)), M @ np.array([math.sin(a) * .30, -math.cos(a) * .18, 1]), .013, .070 - .006 * abs(i - 3), GOLD(), GOLD(), M @ np.array([math.cos(a), math.sin(a), 0]))
    ball(*at((0, -.024, .118)), .0085, sof('gem', 0x2aa07a, 0x14583f, .15, 5, 0), n=8); sweep([at((-.085, .012, .118)), at((.085, .012, .118))], [.0042, .0042], GOLD(), 6); [tail(at((s * .085, .012, .114)), (0, 0, -1), .07, .004, PLUME(), W * .2, 5, .05, 3, 5) for s in (-1, 1)]
    for s in (-1, 1): tail(at((s * .072, -.070, .030)), M @ np.array([s * .30, -.4, -1]), .26, .0042, HAIR(), W * .22, 8, .05, 11 + s, 9)
def a_cin(P, J, R, tr, ss, pc, W): upsword(J, [(0, .017, .005), (.5, .016, .005), (.74, .013, .004), (.82, .001, .001)], guard=.050, tassel=.30, W=W, m=BLADE())
def x_cin(e):
    k = sof('kafplain', 0x241c2c, 0x120d18, .7, 22, .3); red = sof('sash', 0xb02430, 0x741420); widesleeve(e, k, red, .02, .98, .078, .185); L1 = [(-.95, 1.42), (-.55, 1.38), (-.2, 1.31), (.15, 1.23), (.42, 1.15), (.6, 1.08)]
    torsoline(e, [(-a, z) for a, z in L1], .050, .007, red, .018); torsoline(e, L1, .056, .008, red, .024); torsoline(e, L1, .016, .011, GOLD(), .026); capelet(e, k, .076, .150, .045, .02)
    p, n = e['ch'].ring(e['axp'](1.02 + e['zq']), -.25, .5, .06); ball(*p, .020, sof('jade', 0x5ac09a, 0x2c7a60, .2, 9, 0), (1, .4, 1), n=12); tail(p + V3((0, 0, -.02)), (0, 0, -1), .20, .008, PLUME(), e['W'] * .2, 14, .05, 9, 7)
HERO['cin'] = dict(col={'kafplain': (0x2c2236, 0x16101e), 'trouser': (0x241c2c, 0x120d18), 'leather': (0x201820, 0x100b10), 'skin': (0xe0b088,), 'hair': (0x181216, 0x0a0709), 'dleather': (0x7a1c24, 0x4a0f14)},
    c=dict(parts={'torso', 'trouser', 'boots', 'skirt', 'belt', 'cape'}, kaf=kaf(0x261e30, 0xa8222e, 0xd8a848), capem=cap_(0x2a2038, 0xd8a848), head=h_cin, arms=a_cin, extra=x_cin, sash=sash(cloth('sash', 0xb02430, 0x741420), .12), skirtlen=1.55, skirtw=1.05, beard=beard(.030, False, .014), brow=.9, shape=shape(race=(('asian', 1.0),), mus='averagemuscle')))
def h_ago(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .050 if abs(a) < .8 else .0 if abs(a) < 1.3 else -.045, k=1.07); rd = random.Random(3)
    for i in range(260): a, z = rd.uniform(-PI, PI), rd.random(); q = math.acos(z); p = (math.sin(a) * rx * 1.06 * math.sin(q), -math.cos(a) * ry * 1.06 * math.sin(q), .094 * z * 1.06); p[2] < .045 and abs(a) < .8 or ball(*at(p), rd.uniform(.010, .015), HAIR(), n=6)
    rim(at, .042, sof('band', 0xe8e0cc, 0xb8ac94), .012, 1.09, flat=.5); [ball(*at((math.sin(a) * rx * 1.14, -math.cos(a) * ry * 1.14, .042)), .0072, GOLD() if i % 2 else sof('ribb', 0x2f64b0, 0x1a3a6c), n=6) for i, a in enumerate(np.linspace(0, 2 * PI, 26, endpoint=False))]
    feather(at((.045, -.090, .055)), M @ np.array([.30, .2, 1]), .020, .17, sof('feathr', 0xc83a2a, 0x801c18, .9, 30, .2), None, M @ np.array([1, .3, 0])); [ball(*at((s * .091, -.010, -.050)), .013, GOLD(), (.4, 1, 1), n=9) for s in (-1, 1)]
def a_ago(P, J, R, tr, ss, pc, W):   # a long flintlock standing on its butt, a broad blade at the hip
    at, d, g = pole(J); e = V3((.85, -.5, 0)).normalized(); sweep([at(.02) - e * .055, at(.12) - e * .045, at(.30) - e * .020, at(.44), at(.9), at(1.52)], [.030, .032, .024, .019, .0175, .015], WOODM(), 12, flat=1.5); sweep([at(z) + e * .010 for z in (.52, 1.0, 1.80)], [.0125, .0115, .0105], STEEL(), 12); [sweep([at(z - .010) + e * .004, at(z + .010) + e * .004], [.024, .024], GOLD(), 14) for z in (.62, .95, 1.36, 1.50)]
    c = at(.47) + e * .022; sweep([c, c + e * .025 + d * .03, c + e * .012 + d * .065], [.008, .008, .005], STEEL(), 7); sweep([at(.36) + e * .018, at(.38) + e * .045, at(.43) + e * .042, at(.45) + e * .016], [.004] * 4, GOLD(), 6); tail(at(1.44), (0, 0, -1), .20, .008, sof('ribb', 0x2f64b0, 0x1a3a6c), W * .5, 14, .15, 6, 7); sabre(J, None, .60, .02, sof('sheath', 0x7a4a28, 0x43240f, .5))
def x_ago(e):
    torsoline(e, [(-1.1, 1.38), (-.6, 1.30), (0, 1.21), (.6, 1.13), (1.0, 1.08)], .048, .009, LEA(), .022)
    for i in range(8): p, n = e['ch'].ring(e['axp'](1.36 - .035 * i + e['zq']), -.95 + .25 * i, .5, .036); sweep([p + V3((0, 0, .020)), p - V3((0, 0, .022))], [.0085, .0085], WOODM(), 8); ball(*(p + V3((0, 0, .022))), .0088, GOLD(), n=6)
    al = Skin(e['P'], e['G']['helper-tights']); nk = e['axp'](1.44 + e['zq'])
    for k, z in enumerate((1.445, 1.425, 1.405)):
        for i in range(30): a = 2 * PI * i / 30; h = al.b.ray_cast(V3((nk.x + math.sin(a) * (.062 + .012 * k), nk.y - math.cos(a) * (.062 + .012 * k), 1.70)), V3((0, 0, -1)), .5); h[0] and ball(*(h[0] + V3((0, 0, .006))), .0085, [GOLD(), sof('ribb', 0x2f64b0, 0x1a3a6c), sof('band', 0xe8e0cc, 0xb8ac94)][(i + k) % 3], n=6)
    J = e['J']
    for s in 'LR':
        b, w = V3(J[f'lowerarm01.{s}.head']), V3(J[f'wrist.{s}.head']); [sweep([b.lerp(w, t - .02), b.lerp(w, t + .02)], [.043 - .012 * t] * 2, GOLD(), 18) for t in (.60, .72, .84)]; a = V3(J[f'upperarm01.{s}.head']); sweep([a.lerp(b, .54), a.lerp(b, .60)], [.054, .053], GOLD(), 18); kn, an = V3(J[f'lowerleg01.{s}.head']), V3(J[f'foot.{s}.head']); [sweep([kn.lerp(an, t - .02), kn.lerp(an, t + .02)], [.052 - .008 * t] * 2, GOLD(), 18) for t in (.78, .86)]
    sandals(e)
HERO['agojie'] = dict(col={'trouser': (0x2f4a86, 0x1a2a50), 'leather': (0x6a4024, 0x3a2010), 'skin': (0x6a4028,), 'hair': (0x1c1412, 0x0c0808), 'lip': (0x7a3428, 0x54221a)},
    c=dict(parts={'torso', 'trouser', 'skirt', 'belt'}, tor=lambda: stripes('strt', 0x2f64b0, 0xece4d2, .052), sleeve=.30, slv=lambda: stripes('strt', 0x2f64b0, 0xece4d2, .052), kaf=lambda: stripes('strk', 0x2f64b0, 0xece4d2, .085), trouser=.02, head=h_ago, arms=a_ago, extra=x_ago, sash=sash(cloth('sash', 0xc89030, 0x86601c), .09), skirtlen=.66, skirtw=1.20, beard=nobeard, brow=.7, shape=shape('female', (('african', 1.0),), 'maxmuscle')))
def h_fir(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); G_, B_ = sof('nem', 0xe8b848, 0xb8842c, .5, 20, .2), sof('nemb', 0x2a50a0, 0x182e60, .5, 20, .2); nu, nv = 80, 44
    lo = lambda a: .040 if abs(a) < .80 else -.19 if abs(a) < 1.75 else -.15
    P_ = dome(at, G_, lo, .100, 1.09, 0, nu, 4, solid=.001)
    def f(u, v):
        a = (u - .5) * 2 * PI; l = lo(a) - (0 if abs(a) < .6 else .0); s = v * ((PI / 2 * .1 - l) if l < 0 else math.acos(l / .1) * .1)
        if s < PI / 20: z = .1 * math.cos(s / .1); k = math.sin(s / .1)
        else: z = -(s - PI / 20); k = 1 + 3.6 * min(-z, .10) - 1.0 * max(0, -z - .10)
        k *= 1.11; side = min(1, max(0, (abs(a) - .8) / .25)); y = -math.cos(a) * ry * min(k, 1.25 if abs(a) < 1.6 else 9); return tuple(at((math.sin(a) * rx * k * (1 + .10 * side * min(1, max(0, -z / .06))), y - (.035 * max(0, -z - .08) / .1 if .8 < abs(a) < 1.7 else 0), z)))
    VV = [[f(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]; A, B = Bag(), Bag()
    for j in range(nv):
        for i in range(nu): (A if (j // 2) % 2 == 0 else B).add([VV[j][i], VV[j][i + 1], VV[j + 1][i + 1], VV[j + 1][i]], [(0, 1, 2, 3)])
    for b_, m in ((A, G_), (B, B_)): o = b_.done(m, True); t = o.modifiers.new('t', 'SOLIDIFY'); t.thickness = .007
    sweep([at((math.sin(a) * rx * 1.13, -math.cos(a) * ry * 1.13, .042)) for a in np.linspace(-1.5, 1.5, 24)], [.008] * 24, GOLD(), 8, flat=1.5); sweep([at((0, -.124, .045)), at((0, -.140, .070)), at((0, -.132, .100)), at((0, -.150, .118)), at((0, -.165, .108))], [.009, .012, .014, .011, .004], GOLD(), 9, flat=1.6); ball(*at((0, -.150, .085)), .008, sof('gem', 0xb01c24, 0x700c10, .15, 5, 0), n=7)
    c = lipz(P0, None) if 0 else None; ch = [at((0, -.095, -.105)), at((0, -.112, -.135)), at((0, -.120, -.170)), at((0, -.130, -.185))]; sweep(ch, [.011, .013, .015, .008], GOLD(), 10); [sweep([ch[0].lerp(ch[2], t), ch[0].lerp(ch[2], t + .1)], [.0135 + .003 * t] * 2, B_, 10) for t in (.15, .40, .65, .90)]
    for s in (-1, 1): sweep([at((s * .045, -.098, -.004)), at((s * .062, -.080, -.005)), at((s * .074, -.058, -.012))], [.0022, .0030, .0010], sof('kohl', 0x141018, 0x0a080c), 5)
def a_fir(P, J, R, tr, ss, pc, W):
    at, d, g = pole(J); B_ = sof('nemb', 0x2a50a0, 0x182e60, .5, 20, .2); sweep([at(z) for z in (.02, .6, 1.2, 1.78)], [.013, .0135, .0135, .013], GOLD(), 12); [sweep([at(z - .035), at(z + .035)], [.0150, .0150], B_, 12) for z in (.35, .65, .95, 1.48, 1.68)]; e = V3((.9, -.45, 0)).normalized(); [sweep([at(.10), at(.05) + e * s * .035, at(.01) + e * s * .040], [.012, .010, .008], GOLD(), 8) for s in (-1, 1)]
    sweep([at(1.76), at(1.84) - e * .02, at(1.92) - e * .03, at(1.955) + e * .015, at(1.93) + e * .075, at(1.895) + e * .115], [.013, .017, .020, .022, .016, .006], GOLD(), 10); [sweep([at(1.95) - e * (.02 - .01 * k), at(2.03) - e * (.055 - .03 * k)], [.009, .002], GOLD(), 7) for k in (0, 1)]; ball(*(at(1.945) + e * .025 - V3((0, .017, 0))), .007, sof('gem', 0xb01c24, 0x700c10, .15, 5, 0), n=7)
    k = V3(J['finger3-1.L.head']).lerp(V3(J['finger3-2.L.head']), .6); g = k + V3((-.012, .0, -.030)); q = V3((.35, .25, -.90)).normalized(); s_ = V3((.85, -.45, .2)).normalized(); L = [g - q * .08, g, g + q * .10, g + q * .20, g + q * .28 + s_ * .05, g + q * .36 + s_ * .13, g + q * .47 + s_ * .15, g + q * .58 + s_ * .10, g + q * .66 + s_ * .02]; sweep(L[:3], [.013, .013, .013], B_, 9); ball(*L[0], .018, GOLD(), n=9); sweep(L[2:], [.015, .015, .020, .026, .028, .022, .003], sof('bronze', 0xe0a848, 0x9a6420, .3, 9, .1), 8, flat=.35)
def x_fir(e):
    nk = V3(e['J']['neck01.head']); al = Skin(e['P'], e['G']['helper-tights']); B_, G_ = sof('nemb', 0x2a50a0, 0x182e60, .5, 20, .2), GOLD(); T_ = sof('tq', 0x38b0a8, 0x1c6a68, .5, 20, .2); R_ = sof('redc', 0xb83028, 0x7a1814, .5, 20, .2); prev = None
    for k in range(7):
        ring = []
        for i in range(61): a = 2 * PI * i / 60; r = .066 + .0195 * k * (1 + .35 * abs(math.sin(a))); d = V3((math.sin(a), -math.cos(a) * .86, 0)); p = nk + d * r + V3((0, .012, 0)); h = al.b.ray_cast(V3((p.x, p.y, 1.80 + e['zq'])), V3((0, 0, -1)), .6); ring.append(V3((p.x, p.y, min(h[0].z if h[0] else 1.4, nk.z + .06 - .012 * k) + .012)))
        ring = [V3(q) for q in smo([tuple(q) for q in ring], 2)]
        if prev: A = np.array([[tuple(q) for q in prev], [tuple(q) for q in ring]]); drape('collar', A, [G_, B_, G_, T_, G_, R_][k - 1], .008)
        prev = ring
    for i in range(30): q = prev[i * 2]; d = (q - nk); d.z = 0; sweep([q, q + d.normalized() * .010 + V3((0, 0, -.022))], [.006, .008], G_, 6)
    J = e['J']
    for s in 'LR':
        a, b, w = V3(J[f'upperarm01.{s}.head']), V3(J[f'lowerarm01.{s}.head']), V3(J[f'wrist.{s}.head']); [sweep([a.lerp(b, t), a.lerp(b, t + .10)], [.064, .062], m, 20) for t, m in ((.50, G_), (.53, B_))]; [sweep([b.lerp(w, t), b.lerp(w, t + dt)], [.047, .042], m, 20) for t, dt, m in ((.66, .28, G_), (.72, .05, B_), (.83, .05, R_))]; kn, an = V3(J[f'lowerleg01.{s}.head']), V3(J[f'foot.{s}.head']); sweep([kn.lerp(an, .80), kn.lerp(an, .88)], [.050, .048], G_, 20)
    K = e['S']['skirt']; F_ = K[:, 110]; w = .10
    A = np.array([[(p[0] + x * (.7 + .5 * j / 30), p[1] - .055 - .012 * math.cos(x * 12), p[2] - .03 * j / 30) for x in np.linspace(-w * .8, w * .8, 9)] for j, p in enumerate(F_)]); drape('apron', A, G_, .006); [belt([V3((A[j, i, 0], A[j, i, 1] - .006, A[j, i, 2])) for i in range(9)], [V3((0, -1, 0))] * 9, .016, .004, m, close=False) for j, m in ((8, B_), (12, R_), (16, B_), (20, T_), (24, B_), (28, R_))]; sandals(e)
HERO['firavun'] = dict(col={'trouser': (0xf2ecdc, 0xd2cab6), 'skin': (0xb07848,), 'leather': (0xc89838, 0x86601c), 'hair': (0x141014, 0x080608)},
    c=dict(parts={'skirt', 'belt'}, sleeve=0, kaf=cloth('linenk', 0xf2ecdc, 0xd2cab6), trouser=.24, head=h_fir, arms=a_fir, extra=x_fir, skirtlen=.78, beard=nobeard, shape=shape(race=(('african', .4), ('caucasian', .6)))))

MUGR = dict(w=(-.33, -.40, 1.20), el=(-.6, .45, -.75), hand=(.25, -.95, .15), up=(.05, .1, 1), curl=66)
MUGL = dict(w=(.33, -.38, 1.10), el=(.7, .5, -.6), hand=(-.25, -.95, .12), up=(-.05, .1, 1), curl=66)
def h_alm(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .03 if abs(a) < .9 else -.02 if abs(a) < 1.3 else -.075, k=1.06); g = sof('hat', 0x35603c, 0x1e3a26, .9, 20, .3); nu = 60; A = np.array([[tuple(at((math.sin(a) * rx * (1.08 + .52 * t), -math.cos(a) * ry * (1.08 + .46 * t), .042 + .035 * t * abs(math.sin(a)) - .018 * t * math.cos(a)))) for a in np.linspace(0, 2 * PI, nu + 1)] for t in np.linspace(0, 1, 6)]); drape('brim', A, g, .008)
    dome(at, g, lambda a: .036, .125, 1.08, tall=lambda z, k, a: min(z, .118 - .022 * max(0, 1 - abs(math.sin(a)) * k * 2.2))); rim(at, .054, sof('band', 0xc8a050, 0x8a6a2c), .010, 1.09, flat=.5)
    for i in range(3): feather(at((.092, .010 + .012 * i, .058)), M @ np.array([.30 + .1 * i, .35 + .15 * i, 1]), .015, .17 - .02 * i, sof('feather', 0xf2ece0, 0xc0b8a4, .9, 30, .2), sof('feathr', 0xb03a2a, 0x6c1c14, .9, 30, .2) if i == 1 else None, M @ np.array([0, 1, 0]))
def mug(c, q, r=.062, h=.155):
    m = sof('stein', 0xe4e0d8, 0xb8b4ac, .4, 9, .05); b = sof('steinb', 0x2f64b0, 0x1a3a6c, .4, 9, .05); lathe(*(c + V3((0, 0, -h / 2))), [(0, 0), (r, 0), (r * 1.04, .006), (r * .94, .016), (r * .92, h * .9), (r * .98, h), (r * .88, h), (r * .86, h * .9), (0, h * .9)], m, 30)
    for z in (.022, .125): lathe(*(c + V3((0, 0, -h / 2 + z))), [(r * .94, 0), (r * .98, .003), (r * .98, .011), (r * .94, .014)], b, 30)
    [ball(*(c + V3((math.sin(a) * r * .93, -math.cos(a) * r * .93, z))), .0115, b, (1, 1, 1.3), n=7) for a in np.linspace(-1.5, 1.5, 6) for z in (-.022, .022)]; rd = random.Random(4); fo = sof('foam', 0xfffaf0, 0xe4dcc8, .9, 20, .2); [ball(*(c + V3((rd.uniform(-1, 1) * r * .75, rd.uniform(-1, 1) * r * .75, h / 2 + rd.uniform(-.004, .016)))), rd.uniform(.018, .030), fo, n=9) for _ in range(26)]
    ball(*(c + V3((.4 * r, -r * .98, h / 2 - .02))), .014, fo, (1, .7, 1.7), n=8); sweep([c + q * (r * .92) + V3((0, 0, .052)), c + q * (r * 1.7) + V3((0, 0, .046)), c + q * (r * 1.85), c + q * (r * 1.7) + V3((0, 0, -.046)), c + q * (r * .92) + V3((0, 0, -.052))], [.011] * 5, m, 9)
def a_alm(P, J, R, tr, ss, pc, W):
    for s, q in (('R', 1), ('L', -1)): k = V3(J[f'finger3-1.{s}.head']).lerp(V3(J[f'finger3-3.{s}.head']), .45); mug(k + V3((q * .115 * .75, -.045, .010)), V3((-q * .85, .45, 0)).normalized())
def x_alm(e):
    L = LEA(); r_ = sof('knit', 0x3a7a4a, 0x22502e)
    for s in (-1, 1): torsoline(e, [(s * .40, z) for z in np.linspace(1.06, 1.36, 8)] + [(s * .48, 1.40), (s * .62, 1.425)], .040, .007, L, .018); buttons(e, s * .40, (1.12, 1.345), .0125, sof('horn', 0xe8dcc0, 0xb0a080), .026)
    torsoline(e, [(a, 1.27) for a in np.linspace(-.40, .40, 9)], .052, .008, L, .020); p, n = e['ch'].ring(e['axp'](1.27 + e['zq']), 0, .5, .034); [ball(*(p + V3((x, -.002, z))), .010, m, n=7) for x, z, m in ((0, 0, sof('ribg', 0xe8c050, 0xa8842c)), (.013, .008, PLUME()), (-.013, .008, PLUME()), (.008, -.013, PLUME()), (-.008, -.013, PLUME()), (0, .017, PLUME()))]
    J = e['J']; P, G_ = e['P'], e['G']['helper-tights']
    for s in 'LR':
        kn, an = V3(J[f'lowerleg01.{s}.head']), V3(J[f'foot.{s}.head']); so = sof('sock', 0xf0eadc, 0xd0c8b4, .95, 30, .6); d = an - kn
        ls = Skin(P, [f for f in G_ if P[f[0]][2] < kn.z + .12 and P[f[0]][0] * (1 if s == 'L' else -1) > 0]); rg = lambda t, off: [ls.ring(kn + d * t, 2 * PI * i / 24, .3, off) for i in range(24)]; A = np.array([[tuple(p) for p, _ in L_ + L_[:1]] for L_ in [rg(t, .028) for t in np.linspace(.10, .78, 14)]]); drape('sock', A, so, .006); Q = rg(.12, .036); belt([p for p, _ in Q], [n for _, n in Q], .040, .008, so); Q = rg(.17, .038); belt([p for p, _ in Q], [n for _, n in Q], .012, .008, r_)
        Q = [ls.ring(kn + V3((0, 0, .055)), 2 * PI * i / 24, .3, .030) for i in range(24)]; belt([p for p, _ in Q], [n for _, n in Q], .030, .008, L)
HERO['alman'] = dict(col={'kafplain': (0xf2ece0, 0xd2cabb), 'trouser': (0x7a4e2a, 0x4e3018), 'leather': (0x6a4024, 0x3e2412), 'skin': (0xf0bc98,), 'hair': (0xc8602a, 0x803614), 'iris': (0x3f7a50, 0x24482e)},
    c=dict(parts={'torso', 'trouser', 'boots', 'belt'}, trouser=.04, head=h_alm, arms=a_alm, extra=x_alm, beard=beard(.060, True, .024, tip=.4), pose=pose(MUGR, MUGL), shape=shape(race=(('caucasian', 1.0),), w='maxweight', mus='averagemuscle')))
WALR = dict(w=(-.36, -.42, 1.36), el=(-.7, .3, -.9), hand=(-.10, -.12, 1), up=(1, -.15, .1), curl=6)
WALL = dict(w=(.36, -.40, 1.24), el=(.75, .35, -.8), hand=(.12, -.12, 1), up=(-1, -.15, .1), curl=6)
def h_mim(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .045 if abs(a) < .8 else -.02 if abs(a) < 1.3 else -.055); b = sof('hat', 0x241c28, 0x120e14, .9, 22, .3); nu = 60
    f = lambda a, t: at((math.sin(a) * rx * (1.04 + .55 * math.sin(t * PI * .72)) * (1 if t < .69 else (1 - t) / .31) + .035 * min(1, t * 2), -math.cos(a) * ry * (1.04 + .42 * math.sin(t * PI * .72)) * (1 if t < .69 else (1 - t) / .31) + .012, .046 + .075 * math.sin(min(1, t) * PI / 2) + (-.030 * math.sin(a) * math.sin(t * PI)))); A = np.array([[tuple(f(a, t)) for a in np.linspace(0, 2 * PI, nu + 1)] for t in np.linspace(0, 1, 15)]); drape('beret', A, b, .007); sweep([at((.035, .012, .118)), at((.040, .012, .142))], [.006, .004], b, 7); rim(at, .046, b, .009, 1.05)
    k = sof('kohl', 0x141018, 0x0a080c); 
    for s in (-1, 1): [sweep([at((s * .031, -.1165, z0)), at((s * .031, -.1125, z1))], [.0042, .0008], k, 6) for z0, z1 in ((.006, .026), (-.030, -.058))]
def b_mim(P0, G, J0, at, lip): m = sof('liprd', 0xc02430, 0x8a1420, .5, 20, .1); [sweep([at((x, skiny(P0, G, x, lip + .004 - q * .009) - .0014, lip + (.0050 if q == 0 else -.006))) for x in np.linspace(-.019, .019, 7)], [.001, .0036, .0044, .0044, .0044, .0036, .001], m, 6) for q in (0, 1)]
def a_mim(P, J, R, tr, ss, pc, W): pass
def x_mim(e):
    k = sof('trouser', 0x2a2430, 0x16121c)
    for s in (-1, 1): torsoline(e, [(s * .42, z) for z in np.linspace(1.04, 1.36, 8)] + [(s * .50, 1.40), (s * .64, 1.425)], .032, .007, k, .016); buttons(e, s * .42, (1.09,), .0095, None, .026)
    r_ = sof('scarf', 0xc02430, 0x801420, .85, 18, .4); nk = V3(e['J']['neck01.head']); sweep([nk + V3((math.sin(a) * .072, -math.cos(a) * .072 + .008, -.012 - .016 * math.cos(a))) for a in np.linspace(0, 2 * PI, 26)], [.022] * 26, r_, 10); ball(*(nk + V3((.012, -.085, -.036))), .024, r_, n=9)
    for s in (0, 1): q = [nk + V3((.012, -.088, -.045)) + V3((e['W'].x * .34 * t + .03 * s * t, -.04 * t, -.16 * t + .10 * t * t)) + V3((.02, .02, .05)) * (t * math.sin(5 * t - 2 * PI * H.PH + s)) for t in np.linspace(0, 1, 12)]; belt(q, [V3((.2, -1, .3))] * 12, .044 - .01 * s, .006, r_, close=False)
    rs = V3(e['ch'].ring(e['axp'](1.33 + e['zq']), .62, .5, .03)[0]); [ball(*(rs + V3((.013 * math.cos(a), -.012, .013 * math.sin(a)))), .013, r_, n=7) for a in np.linspace(0, 2 * PI, 5, endpoint=False)]; ball(*(rs + V3((0, -.018, 0))), .011, sof('liprd', 0xc02430, 0x8a1420), n=7); sweep([rs, rs + V3((-.004, .0, -.075))], [.004, .003], sof('knit', 0x3a7a4a, 0x22502e), 6)
HERO['mim'] = dict(col={'kafplain': (0xf0eae0, 0xd0c8bc), 'trouser': (0x2a2430, 0x16121c), 'leather': (0x241c28, 0x120e14), 'dleather': (0x18141c, 0x0c0a0e), 'skin': (0xf4eee6,), 'hair': (0x201a20, 0x0e0b0e)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'belt'}, tor=lambda: stripes('strt', 0x242a4a, 0xf0eae0, .050), slv=lambda: stripes('strt', 0x242a4a, 0xf0eae0, .050), glove=cloth('wglove', 0xf6f2ea, 0xd6d0c4), head=h_mim, arms=a_mim, extra=x_mim, beard=b_mim, brow=1.1, pose=pose(WALR, WALL, head=[(Z, -6), (X, 2), (Y, 7)]), shape=shape(race=(('caucasian', 1.0),), mus='averagemuscle', w='minweight')))
def h_can(P, P0, J, J0, R, W):
    at, put, up, M = headf(P0, J0, J, R); m = sof('hat', 0x2a3260, 0x161c3a, .9, 18, .3); dome(at, m, lambda a: .030 - .10 * max(0, (abs(a) - .55)) if abs(a) < 1.2 else -.16, .104, 1.17, 1.2, fold=.012, nf=5, solid=.010, nv=34, tall=lambda z, k, a: z + .028 * max(0, math.cos(a)) * max(0, z / .1) ** 2); sweep([at((math.sin(a) * rx * 1.20, -math.cos(a) * ry * (1.19), (.030 - .10 * max(0, abs(a) - .55)) + .008)) for a in np.linspace(-1.15, 1.15, 26)], [.006] * 26, GOLD(), 7); dome(at, sof('hoodin', 0x1a1c30, 0x0e101c), lambda a: .034 - .10 * max(0, (abs(a) - .5)) if abs(a) < 1.2 else -.15, .098, 1.11, 1.0, solid=.002)
    br = sof('bronze', 0xd8a040, 0x8e5e1e, .35, 9, .1)   # a mask of bronze over the face, a lens and a dial for eyes
    A = np.array([[tuple(at((math.sin(a) * rx * (1.02 - .22 * t), -math.cos(a) * ry * (1.14 - .06 * t), .016 - .135 * t))) for a in np.linspace(-.92, .92, 19)] for t in np.linspace(0, 1, 11)]); drape('mask', A, br, .008)
    for s, r in ((-1, .024), (1, .029)):
        c = at((s * .034, -.128, -.008)); q = V3(M @ np.array([s * .22, -1, 0])); e = q.to_track_quat('Z', 'Y').to_euler(); lathe(*c, [(r * .8, 0), (r, 0), (r, .014), (r * .8, .016)], GOLD(), 24, e); lathe(*c, [(0, .008), (r * .82, .008)], sof('lens', 0x7ad8e0, 0x3a8c9c, .1, 5, 0) if s < 0 else sof('dial', 0xf2e6c4, 0xc8b484, .5, 5, 0), 20, e)
        if s > 0: Mx = frame3(c + q.normalized() * .012, q); [sweep([Mx @ V3((0, 0, 0)), Mx @ V3((x, y, 0))], [.0026, .0014], sof('kohl', 0x141018, 0x0a080c), 5) for x, y in ((0, .020), (.013, .004))]
    for i in range(4): z = -.066 - .013 * i; sweep([at((x, -ry * 1.15 * math.cos(x / rx), z)) for x in np.linspace(-.024, .024, 5)], [.0028] * 5, sof('kohl', 0x141018, 0x0a080c), 5)
def gear(M, r, n, th, m, hole=.30, tooth=.13): P_ = [(r * k * math.cos(a), r * k * math.sin(a)) for i in range(n) for k, a in ((1, (i - .26) * 2 * PI / n), (1 + tooth, (i - .16) * 2 * PI / n), (1 + tooth, (i + .16) * 2 * PI / n), (1, (i + .26) * 2 * PI / n))]; slab(M, P_, th, m, 0); sweep([M @ V3((r * .72 * math.cos(a), r * .72 * math.sin(a), th)) for a in np.linspace(0, 2 * PI, 30)], [r * .035] * 30, GOLD(), 6); ball(*(M @ V3((0, 0, th))), r * .20, STEEL(), n=12); [sweep([M @ V3((0, 0, th)), M @ V3((r * .72 * math.cos(a), r * .72 * math.sin(a), th))], [r * .055] * 2, GOLD(), 6) for a in np.linspace(0, 2 * PI, 5, endpoint=False)]
def a_can(P, J, R, tr, ss, pc, W):   # the seal hammer: a drum of bronze on a long shaft, the seal cut in its face
    at, d, g = pole(J); sweep([at(z) for z in (.01, .6, 1.2, 1.72)], [.013, .0145, .0145, .014], WOODM(), 12); rings(at, [(.04, .019, .06), (1.02, .0168, .012), (1.42, .0168, .012), (1.60, .020, .04)]); br = sof('bronze', 0xd8a040, 0x8e5e1e, .35, 9, .1); c = at(1.76); f = V3((-.50, -.86, .06)).normalized(); e = f.to_track_quat('Z', 'Y').to_euler(); lathe(*(c - f * .115), [(0, 0), (.066, 0), (.078, .012), (.078, .040), (.062, .052), (.062, .175), (.080, .188), (.080, .222), (.068, .232), (0, .232)], br, 30, e); lathe(*(c - f * .115), [(.0635, .085), (.070, .092), (.070, .135), (.0635, .142)], STEEL(), 30, e)
    M = frame3(c + f * .119, f); w = sof('seal', 0xffd890, 0xe09a38, .4, 5, 0); sweep([M @ V3((.048 * math.cos(a), .048 * math.sin(a), 0)) for a in np.linspace(0, 2 * PI, 24)], [.005] * 24, w, 6); [sweep([M @ V3(p) for p in L], [.0055] * len(L), w, 6) for L in ([(0, -.034, 0), (0, .034, 0)], [(-.026, .012, 0), (0, .034, 0), (.026, .012, 0)], [(-.022, -.018, 0), (.022, -.018, 0)])]; tail(at(1.63), (0, 0, -1), .24, .009, sof('ribb', 0x3a7ab8, 0x1e4670), W * .5, 16, .14, 6, 8)
    gear(frame3((.33, -.24, .74), (.35, -1, .1)), .001, 5, .001, br) if 0 else None; q = V3((.30, -.17, .98)); ch = [q, q + V3((.02, -.02, -.10)), q + V3((.03, -.03, -.17))]; sweep(ch, [.006] * 3, GOLD(), 6); M = frame3(ch[-1] + V3((0, 0, -.045)), (.3, -1, .1)); slab(M, circ(.046), .018, GOLD(), .004); slab(Matrix(M) @ Matrix.Translation((0, 0, .012)), circ(.036), .008, sof('dial', 0xf2e6c4, 0xc8b484, .5, 5, 0), .002)
def x_can(e):
    n = sof('kafplain', 0x2a3260, 0x161c3a, .8, 22, .3); br = sof('bronze', 0xd8a040, 0x8e5e1e, .35, 9, .1); capelet(e, sof('hat', 0x2a3260, 0x161c3a), .078, .215, .055, .06); A = robe(e, n, GOLD(), .34, a0=.60, flare=1.0)
    for s in (-1, 1): torsoline(e, [(s * .42, z) for z in np.linspace(1.08, 1.30, 8)], .050, .008, LEA(), .045); buttons(e, s * .42, np.linspace(1.10, 1.28, 4), .0110, None, .060)
    for a, z, r, k in ((.05, 1.27, .040, 9), (.42, 1.20, .028, 7), (-.36, 1.19, .024, 7)): p, nn = e['ch'].ring(e['axp'](z + e['zq']), a, .5, .050); gear(frame3(p, nn), r, k, .010, br)
    gear(frame3((e['axp'](1.22).x, .235, 1.24 + e['zq']), (0, 1, 0)), .30, 16, .035, br); gear(frame3((-.225, .150, 1.40 + e['zq']), (-.25, -1, .0)), .135, 11, .025, br)
HERO['can'] = dict(col={'kafplain': (0x2a3260, 0x161c3a), 'trouser': (0x2c2838, 0x16141e), 'leather': (0x4a3024, 0x281810), 'skin': (0xd8a884,), 'gold': (0xe0a848, 0x9c6826)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb', 'greave'}, kaf=kaf(0x2a3260, 0x5a3a24, 0xe0a848), head=h_can, arms=a_can, extra=x_can, skirtlen=.95, beard=nobeard))
# ================= V42: the five who walk beside the hero (companions). Same body, same workshop; art/v42/yoldas42.py paints their portraits
GAUNT = dict(w=(.30, -.30, 1.10), el=(.95, .45, -.25), hand=(-.35, -.85, .1), up=(.10, -.2, 1), curl=62)
def h_ert(P, P0, J, J0, R, W):   # the young archer: a felt cap folded to one side, a falcon's feather
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .028 if abs(a) < 1.15 else -.06, .12, 60, a0=1.5); w = sof('hat', 0x6a7a3a, 0x3e4a20, .95, 22, .35); dome(at, w, lambda a: .024, .104, 1.09, tall=lambda z, k, a: z if z < .03 else .03 + (z - .03) * (1.35 + .55 * max(0, math.sin(a)))); furband(at, .030, .040, 1.10)
    for i, (L, s) in enumerate(((.27, .20), (.21, .42))): feather(at((.084, -.030 + .02 * i, .050)), M @ np.array([.55 + s, .30, 1]), .021, L, sof('feather', 0xf0e4cc, 0xb0a088, .9, 30, .2), sof('feathd', 0x5a3c24, 0x342010, .9, 30, .2), M @ np.array([0, 1, 0]))
    ball(*at((.094, -.030, .040)), .015, GOLD(), (.6, 1, 1), n=10)
def x_ert(e):
    A = capelet(e, sof('hat', 0x6a7a3a, 0x3e4a20, .95, 22, .35), .078, .20, .05, .055, dag=.05); torsoline(e, [(-1.0, 1.40), (-.6, 1.34), (-.2, 1.26), (.2, 1.18), (.6, 1.10)], .040, .008, LEA(), .030); buttons(e, .10, np.linspace(1.08, 1.30, 5), .009, None, .022)
HERO['erten'] = dict(col={'kafplain': (0x4e8a4c, 0x2a5230), 'trouser': (0x5a4632, 0x34281c), 'leather': (0x7a4a28, 0x442614), 'skin': (0xe0ac80,), 'hair': (0x3a2418, 0x1e120c), 'fur': (0x9a7450, 0x5a3e28), 'furlight': (0xc8a478, 0x8a6a48)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb', 'fur'}, kaf=kaf(0x3e7a44, 0x9a6228), head=h_ert, arms=a_bow, extra=x_ert, skirtlen=.72, beard=nobeard, brow=.8, shape=shape(mus='averagemuscle')))
def h_kmn(P, P0, J, J0, R, W):   # the old mother of drums: a tall felt crown, white hair, coins and shells before the brow
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .028 if abs(a) < .6 else -.02 if abs(a) < 1.0 else -.07, .42, 110, r=.012); w = sof('hat', 0x1e7a80, 0x0e444c, .95, 22, .3); dome(at, w, lambda a: .030, .100, 1.09, tall=lambda z, k, a: z if z < .03 else .03 + (z - .03) * 2.0); red = sof('hatb', 0xe8dcc0, 0xb0a080, .9, 20, .3); rim(at, .040, red, .017, 1.09, flat=.5); rim(at, .062, GOLD(), .005, 1.08); rim(at, .018, GOLD(), .005, 1.10)
    for i in range(9): a = (i - 4) * .30; d = M @ np.array([math.sin(a) * .55, .05, 1]); feather(at((math.sin(a) * rx * .95, -math.cos(a) * ry * .55, .085)), d, .019, .20 - .010 * abs(i - 4), sof('feather', 0xf4ecd8, 0xb8ac94, .9, 30, .2) if i % 2 else sof('feathd', 0x3a4a78, 0x202a4a, .9, 30, .2), sof('feathr', 0xd88a2a, 0x8a4c14, .9, 30, .2), M @ np.array([math.cos(a), math.sin(a), 0]))
    for i in range(11): a = (i - 5) * .15; L = .022 + .012 * (i % 2); sweep([at((math.sin(a) * rx * 1.11, -math.cos(a) * ry * 1.11, .012)), at((math.sin(a) * rx * 1.14, -math.cos(a) * ry * 1.14, .012 - L))], [.0026, .0024], GOLD(), 5); ball(*at((math.sin(a) * rx * 1.14, -math.cos(a) * ry * 1.14, .009 - L)), .0062, sof('shell', 0xfaf2e0, 0xc8b8a0, .5, 12, .1) if i % 2 else GOLD(), (1, .6, 1.3), n=8)
    for s in (-1, 1): braid([at((s * .080, -.045, -.05)), at((s * .092, -.062, -.13)), at((s * .10, -.115, -.22)), at((s * .10, -.140, -.36)), at((s * .102, -.140, -.50))], None, .0095, (12, 24, 31), 40)
def a_kmn(P, J, R, tr, ss, pc, W):   # the beater in the right hand, the drum on the left arm
    at, d, g = pole(J); z = g.z; sweep([at(q) for q in (z - .12, z, z + .12, z + .26)], [.012, .013, .012, .011], WOODM(), 10); ball(*at(z + .29), .042, sof('hatb', 0xe8dcc0, 0xb0a080, .9, 20, .3), (.8, .8, 1.25), n=14); rings(at, [(z + .22, .017, .02), (z - .11, .018, .02)])
    for i in range(3): tail(at(z - .13), (0, 0, -1), .20, .006, [PLUME(), sof('ribb', 0x3a7ab8, 0x1e4670), sof('ribg', 0xd8a840, 0x8a6420)][i], W * .4, 6, .14, 40 + i, 8)
    drum((.385, -.350, 1.00), (.30, -1, .12), .245, W)
def x_kmn(e):
    A = capelet(e, FUR(), .076, .20, .05, .05); RC = [sof('ribt', 0x2a9a98, 0x14585c), sof('ribg', 0xd8a840, 0x8a6420), sof('bone', 0xe0d2b0, 0xa08c68, .6, 12, .3), sof('ribo', 0xd0682a, 0x7a3614)]
    for i in range(24): a = -1.9 + 3.8 * i / 23; p, n = e['ch'].ring(e['axp'](1.33 + e['zq']), a, .5, .04); tail(p, (0, 0, -1), .22 + .05 * (i % 3), .006, RC[i % 4], e['W'] * .16, 5, .06, i, 7, 1)
    for s in (-1, 1): p, n = e['ch'].ring(e['axp'](1.36 + e['zq']), s * .45, .5, .055); disc(p, n.to_track_quat('Z', 'Y').to_euler(), .034)
    p, n = e['ch'].ring(e['axp'](1.27 + e['zq']), .02, .5, .055); disc(p, n.to_track_quat('Z', 'Y').to_euler(), .044)
HERO['kamana'] = dict(col={'kafplain': (0x2a7a80, 0x164a52), 'trouser': (0x3a3040, 0x201a26), 'leather': (0x6a4a34, 0x3a281c), 'skin': (0xc8946c,), 'hair': (0xf0ece4, 0xb0a8a8), 'fur': (0xd8ccb8, 0x9a8c78), 'furlight': (0xf4ecdc, 0xc0b4a0), 'gold': (0xe0ac50, 0x96682a)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'fur'}, kaf=kaf(0x1e6a72, 0xc07028, 0xe0b050), head=h_kmn, arms=a_kmn, extra=x_kmn, skirtlen=1.2, skirtw=1.1, beard=nobeard, brow=.8, pose=pose(None, GAUNT),
        shape=[('scale', 1.02), ('macrodetails/asian-female-old', .6), ('macrodetails/caucasian-female-old', .4), ('macrodetails/universal-female-old-averagemuscle-averageweight', 1.0)]))
def h_toy(P, P0, J, J0, R, W):   # the shield-bearer: a ribbed helm with a spike, mail over the neck
    at, put, up, M = headf(P0, J0, J, R); dome(at, mailm(), lambda a: .02 if abs(a) < .95 else -.13, .094, 1.10, 1.1, fold=.006, nf=9, solid=.006, nv=30); dome(at, STEEL(), lambda a: .020, .106, 1.15, tall=lambda z, k, a: z if z < .03 else .03 + (z - .03) * 1.45)
    for a in np.linspace(0, 2 * PI, 10, endpoint=False): sweep([at((math.sin(a) * rx * r_, -math.cos(a) * ry * r_, z)) for r_, z in ((1.17, .030), (1.10, .062), (.86, .100), (.45, .130), (.05, .142))], [.0050] * 5, GOLD(), 6)
    rim(at, .026, GOLD(), .012, 1.18); lathe(*at((0, 0, .136)), [(.026, 0), (.028, .010), (.012, .022), (.010, .050), (.016, .058), (.006, .070), (0, .110)], GOLD(), 16, Matrix(M.tolist()).to_euler()); tail(at((0, .004, .215)), up, .13, .010, sof('ribb', 0x3a7ab8, 0x1e4670), W * .6, 22, .30, 3, 9, .8); sweep([at((0, -.128, .020)), at((0, -.138, -.015)), at((0, -.139, -.040))], [.010, .0095, .007], GOLD(), 8)
def a_toy(P, J, R, tr, ss, pc, W):   # a flanged mace on its foot, the great shield before him
    at, d, g = pole(J); sweep([at(z) for z in (.55, .9, 1.2, 1.50)], [.013, .0145, .0145, .014], WOODM(), 12); rings(at, [(.56, .019, .03), (1.44, .020, .03)]); st = STEEL(); c = 1.57; lathe(*at(c - .07), [(0, 0), (.022, .004), (.030, .03), (.034, .07), (.030, .11), (.018, .14), (.010, .165), (0, .175)], st, 16)
    for i in range(6):
        a = i * PI / 3; e = V3((math.cos(a), math.sin(a), 0)); n = d.cross(e).normalized(); M = Matrix([[e[k], d[k], n[k], at(c)[k]] for k in range(3)] + [[0, 0, 0, 1]]); slab(M, [(.02, -.055), (.058, -.035), (.074, .0), (.058, .035), (.02, .055)], .010, st, .002)
    rshield((.375, -.365, .92), (.26, -1, .06), .300, [sof('shr', 0x2a6a9a, 0x163e60, .6, 12, .2), sof('shw', 0xe8dcc0, 0xb0a080, .6, 12, .2)], W)
def x_toy(e): capelet(e, mailm(), .080, .215, .045, .05); torsoline(e, [(-1.0, 1.40), (-.6, 1.34), (-.2, 1.26), (.2, 1.18), (.6, 1.10)], .052, .009, LEA(), .038)
HERO['toygar'] = dict(col={'kafplain': (0x2c6896, 0x183c5c), 'trouser': (0x4a3c34, 0x2a201c), 'leather': (0x6a3e24, 0x3a2012), 'skin': (0xd89c70,), 'hair': (0x6a3a1e, 0x3a1c0e), 'steel': (0xc0c8d4, 0x7a8494), 'fur': (0x6a5442, 0x3a2c22)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'greave', 'skirt', 'lam', 'belt', 'pauld', 'vamb', 'clasp', 'straps'}, slv=mailm, kaf=kaf(0x265c86, 0xc09038), head=h_toy, arms=a_toy, extra=x_toy, skirtlen=.80, skirtw=1.15, beard=beard(.080, True, .019, tip=.7), pose=pose(None, GAUNT), shape=shape(w='maxweight', sc=1.03)))
def h_cer(P, P0, J, J0, R, W):   # the captain of spears: a high cone of steel, a long white plume
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .03 if abs(a) < 1.2 else -.06); dome(at, STEEL(), lambda a: .022, .100, 1.12, tall=lambda z, k, a: z if z < .03 else .03 + (z - .03) * 2.15); [rim(at, z, GOLD(), r, k) for z, r, k in ((.026, .012, 1.16), (.055, .005, 1.12), (.090, .0045, .98))]
    for s in (-1, 1): P_ = [(-.036, .05), (-.034, -.030), (-.018, -.066), (.018, -.066), (.034, -.030), (.036, .05)]; slab(frame3(at((s * .102, 0, -.03)), M @ np.array([s, 0, 0]), up), P_, .010, STEEL(), .005); sweep([frame3(at((s * .102, 0, -.03)), M @ np.array([s, 0, 0]), up) @ V3((x, y, .012)) for x, y in P_ + P_[:1]], [.0042] * 7, GOLD(), 6)
    lathe(*at((0, 0, .176)), [(.016, 0), (.018, .010), (.009, .020), (.011, .034), (0, .044)], GOLD(), 14, Matrix(M.tolist()).to_euler()); tail(at((0, .004, .215)), up, .34, .012, sof('plumw', 0xf4ecdc, 0xb8ac98), W * .9, 46, .28, 3, 12, .9); sidebraids(at, .30)
def x_cer(e): capelet(e, FUR(), .076, .195, .045, .05)
HERO['ceri'] = dict(col={'kafplain': (0x8a5a9a, 0x4e2e5c), 'trouser': (0x3c3448, 0x201a2a), 'leather': (0x5a3820, 0x301c10), 'skin': (0xc48a60,), 'hair': (0x1e1816, 0x0e0a0a), 'steel': (0xb8c0cc, 0x727c8c), 'fur': (0x8a6a4a, 0x4a3422), 'furlight': (0xb89468, 0x7a5a3a)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'greave', 'skirt', 'lam', 'belt', 'pauld', 'vamb', 'fur', 'clasp', 'cape'}, kaf=kaf(0x6c3e80, 0xc88a30), capem=cap_(0x5a3470), head=h_cer, arms=a_bed, extra=x_cer, skirtlen=.92, beard=beard(.050, False, .018)))
def h_ayb(P, P0, J, J0, R, W):   # the scout: copper braids, a hood of fox fur with its ears thrown back
    at, put, up, M = headf(P0, J0, J, R); hair(at, up, W, lambda a: .036 if abs(a) < .55 else -.02 if abs(a) < 1.0 else -.07, .16, 60); f = sof('hat', 0xd0723a, 0x8a3e1a, .95, 26, .4); dome(at, f, lambda a: .036 - .13 * max(0, abs(a) - .62) if abs(a) < 1.3 else -.10, .102, 1.13, 1.0, fold=.010, nf=7, solid=.010, nv=32); furband(at, .040, .034, 1.13, f, sof('furlight', 0xfaeedc, 0xc8b49c, .95, 9, .2), 600, .030, amin=0)
    for s in (-1, 1): slab(frame3(at((s * .060, -.030, .100)), M @ np.array([s * .25, -1, .25]), V3(M @ np.array([s * .35, .1, 1]))), [(-.034, 0), (.034, 0), (.018, .050), (.0, .088), (-.018, .050)], .014, f, .006); slab(frame3(at((s * .060, -.037, .104)), M @ np.array([s * .25, -1, .25]), V3(M @ np.array([s * .35, .1, 1]))), [(-.018, 0), (.018, 0), (.0, .055)], .004, sof('furlight', 0xfaeedc, 0xc8b49c), .001); braid([at((s * .080, -.045, -.05)), at((s * .092, -.062, -.13)), at((s * .10, -.115, -.22)), at((s * .10, -.140, -.34)), at((s * .102, -.140, -.44))], None, .0090, (12, 24, 31), 40)
def a_ayb(P, J, R, tr, ss, pc, W):   # a short curved knife ready, a horn at the hip
    upsword(J, [(0, .019, .005), (.18, .021, .005), (.30, .016, .004), (.38, .001, .001)], curve=-.10, guard=.045, W=W); k = V3(J['finger3-1.L.head']); a = k + V3((-.02, .01, -.05)); sweep([a + V3((.02 * math.sin(3 * t), .20 * t, -.18 * t + .24 * t * t)) for t in np.linspace(0, 1, 14)], [.012 + .024 * t for t in np.linspace(0, 1, 14)], sof('bone', 0xe0d2b0, 0xa08c68, .6, 12, .3), 12); [ball(*(a + V3((.02 * math.sin(3 * t), .20 * t, -.18 * t + .24 * t * t))), .016 + .026 * t, GOLD(), (1, .35, 1), n=12) for t in (.25, .7, .98)]
def x_ayb(e):
    f = sof('hat', 0xd0723a, 0x8a3e1a, .95, 26, .4); capelet(e, f, .078, .185, .05, .05, dag=.06); torsoline(e, [(1.0, 1.40), (.6, 1.34), (.2, 1.26), (-.2, 1.18), (-.6, 1.10)], .036, .008, LEA(), .030)
    for i in range(3): p, n = e['ch'].ring(e['axp'](1.31 - .06 * i + e['zq']), .45 - .28 * i, .5, .045); ball(*p, .020, LEA(), (1, .7, 1.2), n=10); ball(*(p + n * .012), .006, GOLD(), n=6)
HERO['aybike'] = dict(col={'kafplain': (0x3a6a8a, 0x204056), 'trouser': (0x6a5038, 0x3e2c1e), 'leather': (0x7a4a2a, 0x442614), 'skin': (0xf0bc94,), 'hair': (0xb8501e, 0x6a260c), 'iris': (0x4a8a5a, 0x244a30), 'fur': (0xd0723a, 0x8a3e1a), 'furlight': (0xfaeedc, 0xc8b49c)},
    c=dict(parts={'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'skirt', 'belt', 'vamb'}, kaf=kaf(0x2e5e80, 0xd08a3a), head=h_ayb, arms=a_ayb, extra=x_ayb, skirtlen=.62, skirtw=1.12, beard=nobeard, brow=.7, shape=shape('female', mus='averagemuscle')))
