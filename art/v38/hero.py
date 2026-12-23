"""The hero, built to be looked at closely: a real human body (body.py), a kaftan and a cape that hung in the wind (cloth simulation),
armour laced plate by plate. hero(sim='w/sim.npz') builds him at the origin, facing -y, feet on z = 0; ALB[name] = flat colour for the pixel version."""
import sys, os, math, random; sys.path[:0] = ['/home/user/pixrun/art', os.path.dirname(os.path.abspath(__file__))]
import numpy as np, bpy, bmesh
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from scenes import *; from body import *; from poses import STAND
import tex
C = {}   # who is built: see heroes16.py; empty = the Kipchak
COL = {}   # material name → (colour, second colour) in place of his
on = lambda k: 'parts' not in C or k in C['parts']
V3 = Vector; rnd = random.Random(7); PH = 0.0   # PH: where the wind's round stands, 0 to 1 (the last picture runs into the first)
def gusty(A, amp, kv=1.15, ku=.45, hold=.12):   # simulated cloth with a wave running down it
    if C.get('rest'): return A
    nv, nu = A.shape[0], A.shape[1]; v, u = np.mgrid[0:nv, 0:nu]; v = v / (nv - 1); u = u / (nu - 1); du = np.gradient(A, axis=1); dv = np.gradient(A, axis=0); N = np.cross(du, dv); N /= np.maximum(1e-9, np.linalg.norm(N, axis=2, keepdims=True)); w = np.clip((v - hold) / (1 - hold), 0, 1) ** 1.4; g = 2 * math.pi
    h = np.sin(g * (PH - kv * v - ku * u)) + .45 * np.sin(g * (2 * PH - 1.9 * kv * v + .8 * u) + 1) - (np.sin(g * (-kv * v - ku * u)) + .45 * np.sin(g * (-1.9 * kv * v + .8 * u) + 1)) * .35
    return A + N * (w * h * amp)[..., None] + np.stack([w * h * amp * .35, 0 * w, w * h * amp * .30], 2)
def nz(p, f, s=0): return noise.fractal(V3((p[0] * f + s, p[1] * f - s, p[2] * f + 2 * s)), 1, 2, 3)

# ---- materials: every one has a name, the pixel version draws each with its own ramp
def met(name, c, rough=.3, c2=None, bump=.12, sc=30):
    if name in MATS: return MATS[name]
    c, c2 = COL.get(name, (c, c2))
    m = mat(c, rough, c2=c2 if c2 is not None else c, sc=sc, metal=1, bump=bump); m.name = name; MATS[name] = m; return m
def sof(name, c, c2, rough=.85, sc=14, bump=.35, stretch=(1, 1, 1), sheen=0):
    if name in MATS: return MATS[name]
    c, c2 = COL.get(name, (c, c2))
    m = mat(c, rough, c2=c2, sc=sc, bump=bump, stretch=stretch); m.name = name; MATS[name] = m
    if sheen: m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = sheen
    return m
def pic(name, A, metal=None, rough=.8, bump=.25, sheen=.25):   # a woven picture; metal = where the thread is gold
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = sheen
    def im(n, A, dat=False):
        h, w = A.shape[:2]; i = bpy.data.images.new(n, w, h); P = np.ones((h, w, 4), 'f'); P[..., :3] = A[::-1] / 255.; i.pixels.foreach_set(P.ravel()); i.pack()
        if dat: i.colorspace_settings.name = 'Non-Color'
        t = N.new('ShaderNodeTexImage'); t.image = i; return t
    t = im(name, A); L.new(t.outputs[0], b.inputs['Base Color'])
    if metal is not None: g = im(name + 'm', np.repeat(metal[..., None] * 255., 3, 2), True); L.new(g.outputs[0], b.inputs['Metallic']); r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = rough; r.inputs[4].default_value = .34; L.new(g.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .003; L.new(g.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m
STEEL = lambda: met('steel', 0x9aa4b4, .33, 0x6c7688)
DSTEEL = lambda: met('dsteel', 0x5a6474, .42, 0x3c4452)
GOLD = lambda: met('gold', 0xe0a040, .28, 0xa86a20)
LEA = lambda: sof('leather', 0x6a3e22, 0x3e2212, .55, 18)
DLEA = lambda: sof('dleather', 0x3a2620, 0x20140f, .5, 18)
RED = lambda: sof('cord', 0xb02a24, 0x7c1818, .8, 30)
FUR = lambda: sof('fur', 0x8a7460, 0x4a3a30, .95, 9, .2)
HAIR = lambda: sof('hair', 0x2a1c18, 0x120b0a, .45, 40, .3)
PLUME = lambda: sof('plume', 0xc0281e, 0x7a1210, .6, 20, .2)
WOODM = lambda: sof('wood', 0x7a4a28, 0x43240f, .6, 6, .3, (1, 1, .15))

class Bag:   # many small things in one mesh
    def __init__(s): s.V, s.F, s.n = [], [], 0
    def add(s, V, F, M=None):
        V = np.asarray(V, float)
        if M is not None: M = np.asarray(M, float); V = V @ M[:3, :3].T + M[:3, 3]
        s.V.append(V); s.F += [tuple(i + s.n for i in f) for f in F]; s.n += len(V)
    def done(s, m, smooth=False):
        me = bpy.data.meshes.new(m.name); me.from_pydata(np.vstack(s.V).tolist(), [], s.F); return obj(me, m, smooth=smooth)
def plate(w, h, d, bow=.25):   # an armour scale: rounded below, bulging out; x wide, y up (0 = laced edge, hangs to -h), z out
    P = [(-.5, 0), (-.5, -.72), (-.36, -.94), (0, -1.04), (.36, -.94), (.5, -.72), (.5, 0)]; c = (0, -.5); V = []
    for k, z in ((1, 0), (1, d * .55), (.74, d)): V += [((c[0] + (x - c[0]) * k) * w, (c[1] + (y - c[1]) * k) * h, z + bow * d * (1 - (2 * x) ** 2)) for x, y in P]
    n = len(P); F = [tuple(range(n - 1, -1, -1))]; [F.append((a * n + i, a * n + (i + 1) % n, a * n + n + (i + 1) % n, a * n + n + i)) for a in (0, 1) for i in range(n)]; F.append(tuple(range(2 * n, 3 * n))); return V, F
def fr(o, z, y):   # a place to put something: z out, y up
    z = V3(z).normalized(); y = V3(y); y = (y - z * y.dot(z)).normalized(); x = y.cross(z); return np.array([[x[i], y[i], z[i], o[i]] for i in range(3)])
def sweep(P, R, m, n=8, cap=True, flat=1.0, up=(0, 0, 1)):   # a tube whose thickness changes
    P = [V3(p) for p in P]; V, F = [], []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = V3(up) if abs(t.dot(V3(up))) < .95 else V3((1, 0, 0)); a = t.cross(u).normalized(); b = a.cross(t)
        for k in range(n): q = 2 * PI * k / n; V.append(p + a * math.cos(q) * R[i] + b * math.sin(q) * R[i] * flat)
    for i in range(len(P) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    if cap: F += [tuple(range(n - 1, -1, -1)), tuple(range((len(P) - 1) * n, len(P) * n))]
    me = bpy.data.meshes.new('sw'); me.from_pydata([tuple(v) for v in V], [], F); o = obj(me, m, smooth=True); return o
def tail(root, d, L, r, m, wind=(0, 0, 0), n=26, sp=.25, seed=0, k=9, grav=1.0):   # a tail of hair or horsehair in the wind
    rd = random.Random(seed); root, d, w = V3(root), V3(d).normalized(), V3(wind)
    for i in range(n):
        q = V3((rd.gauss(0, 1), rd.gauss(0, 1), rd.gauss(0, 1))) * sp; p = root + V3((rd.uniform(-1, 1), rd.uniform(-1, 1), rd.uniform(-1, 1))) * r; v = (d + q * .5).normalized(); P, R = [p.copy()], [r * .3]; l = L * rd.uniform(.75, 1.05); ph = rd.uniform(0, 6)
        for j in range(1, k): t = j / (k - 1); g_ = 5.2 * t - 2 * PI * PH + ph * .16 + seed; v = (v + (w * (.55 + .5 * t) + V3((0, 0, -.42 * grav)) + q * .12) * .55 + V3((0, 0, .10 * math.sin(6 * t + ph) + .30 * w.length * min(1, t * 1.6) * math.sin(g_))) + V3((.12, .16, 0)) * w.length * t * math.sin(g_ + 1.3)).normalized(); p = p + v * l / k; P.append(p.copy()); R.append(r * .34 * (1 - t ** 2.2) + .0006)
        sweep(P, R, m, 5)

# ---- casting onto the body: where armour, straps and trims lie
class Skin:
    def __init__(s, V, F): s.b = BVHTree.FromPolygons([tuple(v) for v in V], F)
    def ring(s, c, a, out=.6, off=0):   # from outside towards the axis point c, from the side a (0 = front, + = his left)
        d = V3((math.sin(a), -math.cos(a), 0)); h = s.b.ray_cast(V3(c) + d * out, -d, out)
        if h[0] is None: return V3(c) + d * .14, d
        n = h[1] if h[1].dot(d) > 0 else -h[1]; return h[0] + n * off, n
def smo(A, k, wrap=True):
    A = np.array(A, float)
    for _ in range(k): A = (np.roll(A, 1, 0) + 2 * A + np.roll(A, -1, 0)) / 4 if wrap else np.vstack([A[:1], (A[:-2] + 2 * A[1:-1] + A[2:]) / 4, A[-1:]])
    return A
def belt(P, N, w, d, m, name='b', up=None, close=True):   # a strap lying on the points P
    P, N = [V3(p) for p in P], [V3(n).normalized() for n in N]; n = len(P); V, F = [], []
    for i in range(n):
        t = (P[(i + 1) % n] - P[i - 1]) if close else (P[min(n - 1, i + 1)] - P[max(0, i - 1)]); u = N[i].cross(t).normalized() * w / 2
        for a, b in ((-1, 0), (-.86, d), (.86, d), (1, 0)): V.append(P[i] + u * a + N[i] * b)
    for i in range(n if close else n - 1):
        for k in range(3): j = (i + 1) % n; F.append((i * 4 + k, j * 4 + k, j * 4 + k + 1, i * 4 + k + 1))
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); o = obj(me, m); return o

PELV = .97267   # how high the first hero's hips are: the cloths were hung on him
GUST = {'skirt': (3.6, 1.2, .5), 'cape': (10.5, 2.6, 2.6)}   # the wind's pull at its height (m/s²), it comes and goes
def simulate(P, G, J, fn, which=('skirt', 'cape')):
    """the kaftan's skirts and the cape fall and blow; everything else is stiff"""
    sc = bpy.context.scene; T = [f for f in G['helper-tights']]; me = bpy.data.meshes.new('col'); me.from_pydata(P.tolist(), [], T); me.update(); [setattr(v, 'co', v.co + v.normal * (.040 if v.co.z > 1.0 else .022)) for v in me.vertices if len(me.vertices)]; 
    if 'cape' in which:   # the cape also lies on the skirts and on the armour over them
        K = np.load(fn.replace('cape', 'skirt'))['skirt']; h_, w_ = K.shape[:2]; c_ = K.mean((0, 1)); D_ = K - np.array([c_[0], c_[1], 0]); r_ = np.linalg.norm(D_[..., :2], axis=2, keepdims=True); K = K + np.concatenate([D_[..., :2] / r_ * .035, 0 * r_], 2); n_ = len(me.vertices); Q_ = [tuple(v.co) for v in me.vertices] + K.reshape(-1, 3).tolist(); F_ = [tuple(p.vertices) for p in me.polygons] + [(n_ + j * w_ + i, n_ + (j + 1) * w_ + i, n_ + (j + 1) * w_ + i + 1, n_ + j * w_ + i + 1) for j in range(h_ - 1) for i in range(w_ - 1)]; me = bpy.data.meshes.new('col2'); me.from_pydata(Q_, [], F_)
    co = obj(me, mat(0x888888)); co.modifiers.new('c', 'COLLISION'); co.collision.thickness_outer = .012; co.collision.cloth_friction = 8
    pel, nk = V3(J['spine05.head']), V3(J['neck01.head']); out = {}
    def cloth_(name, g, nu, nv, pin, wt, stiff, close=False):
        V, F = [], []
        for j in range(nv + 1):
            for i in range(nu + 1): V.append(g(i / nu, j / nv))
        w = nu + 1
        for j in range(nv):
            for i in range(nu): F.append((j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i))
        m = bpy.data.meshes.new(name); m.from_pydata(V, [], F); o = obj(m, mat(0x888888), smooth=True); vg = o.vertex_groups.new(name='pin'); [vg.add([i], pin(i % w / nu, (i // w) / nv), 'REPLACE') for i in range(len(V)) if pin(i % w / nu, (i // w) / nv) > 0]
        c = o.modifiers.new('cl', 'CLOTH'); s = c.settings; s.quality = 5; s.mass = wt; s.tension_stiffness = s.compression_stiffness = 22 * stiff; s.shear_stiffness = 8 * stiff; s.bending_stiffness = .35 * stiff; s.air_damping = 1.2; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; c.collision_settings.collision_quality = 2; c.collision_settings.distance_min = .008; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .006; out[name] = (o, nu, nv)
    # skirts: from the front opening round and past it again
    def sk(u, v): a = (-.10 + 1.20 * u) * 2 * PI; r = .175 + .30 * v; k = .85 + .15 * abs(math.sin(a)); return (pel.x + math.sin(a) * r * (1.0 + .012 * u), pel.y - .005 - math.cos(a) * r * k * (1 + .05 * u) , 1.06 - .56 * v)
    if 'skirt' in which: cloth_('skirt', sk, 120, 30, lambda u, v: 1 if v < .12 else 0, .35, 1.0)
    def cp(u, v):
        a = (u - .5) * 2; q = a * (1.38 - .3 * v); x = math.sin(q) * (.25 + .26 * v); y = .060 + math.cos(q) * (.140 + .24 * v); return (nk.x + x, nk.y + y - .02, 1.515 - .045 * a * a - 1.24 * v)
    if 'cape' in which: cloth_('cape', cp, 64, 72, lambda u, v: 1 if v < .035 else 0, .3, .8)
    for loc, rot_, st in (((0, 3, 1), (PI / 2 + .1, 0, .75), 0), ):
        pass
    N = int(os.environ.get('FR', '58')); sc.frame_start = 1; sc.frame_end = N
    for o, _, _ in out.values(): o.modifiers['cl'].point_cache.frame_end = N
    import time; t0 = time.time()
    for f in range(1, N + 1):
        k = min(1, max(0, f - 14) / 14); g = GUST[which[0]]; sc.gravity = (g[0] * k * (1 + .35 * math.sin(f * .42)), g[1] * k * (1 + .45 * math.sin(f * .61 + 1)), -9.8 + g[2] * k * (1 + .5 * math.sin(f * .33)))
        sc.frame_set(f)
        if f % 8 == 0: print('kare', f, round(time.time() - t0), flush=True)
    dg = bpy.context.evaluated_depsgraph_get(); R = {}
    for k, (o, nu, nv) in out.items(): e = o.evaluated_get(dg).to_mesh(); A = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', A); R[k] = A.reshape(nv + 1, nu + 1, 3)
    np.savez(fn, **R)
    for o in [co] + [q[0] for q in out.values()]: bpy.data.objects.remove(o)
def RESTSK(J, nu=60, nv=20): pel = J['spine05.head']; return np.array([[(pel[0] + math.sin((-.1 + 1.2 * i / nu) * 2 * PI) * (.17 + .15 * j / nv + .006 * i / nu), pel[1] - math.cos((-.1 + 1.2 * i / nu) * 2 * PI) * (.15 + .14 * j / nv + .006 * i / nu), 1.06 - .56 * j / nv) for i in range(nu + 1)] for j in range(nv + 1)])
def drape(name, A, m, thick, sub=1, flip=False):   # the simulated cloth, with its picture and a thickness
    nv, nu = A.shape[0] - 1, A.shape[1] - 1; w = nu + 1; me = bpy.data.meshes.new(name); F = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)]; me.from_pydata(A.reshape(-1, 3).tolist(), [], F); uv = me.uv_layers.new(name='u')
    for p in me.polygons:
        for l in p.loop_indices: v = me.loops[l].vertex_index; uv.data[l].uv = (v % w / nu, 1 - (v // w) / nv)
    o = obj(me, m, smooth=True); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub; t = o.modifiers.new('t', 'SOLIDIFY'); t.thickness = thick; t.offset = 0; return o

def offlegs(K, P, G, J, off):   # no leg through the skirt: its points are pushed out to the leg's own outline
    V = np.array([P[i] for i in sorted({i for f in G['helper-tights'] for i in f})]); K = K.copy(); sh = K.shape; Q = K.reshape(-1, 3)
    for s, q in (('L', 1), ('R', -1)):
        h, k, a = (np.array(J[f'{n}.{s}.head']) for n in ('upperleg01', 'lowerleg01', 'foot')); v = V[(V[:, 0] * q > -.01) & (V[:, 2] < h[2] + .02)]; ax = lambda z: np.stack([np.interp(z, [a[2], k[2], h[2]], [a[i], k[i], h[i]]) for i in (0, 1)], 1); dv = v[:, :2] - ax(v[:, 2]); rv, av = np.hypot(*dv.T), np.arctan2(dv[:, 1], dv[:, 0]); d = Q[:, :2] - ax(Q[:, 2]); r, t = np.hypot(*d.T), np.arctan2(d[:, 1], d[:, 0])
        for i in np.where((r < .17) & (Q[:, 2] < h[2] - .04) & (d[:, 0] * q > -.05))[0]:
            w = (abs(v[:, 2] - Q[i, 2]) < .035) & (abs((av - t[i] + PI) % (2 * PI) - PI) < .45)
            if w.any() and (n := rv[w].max() + off) > r[i]: Q[i, :2] += d[i] / max(r[i], 1e-4) * (n - r[i])
    return Q.reshape(sh)
def hero(sim=None):
    rnd.seed(7); _FB.clear(); SH, PO = C.get('shape', SHAPE), C.get('pose', STAND); P, G, J, R = body(SH, PO); P0, _, J0, _ = body(SH, {}); sim = sim or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'w/sim.npz')
    S = {k: np.load(sim.replace('.npz', '_' + k + '.npz'))[k] for k in ('skirt', 'cape') if os.path.exists(sim.replace('.npz', '_' + k + '.npz'))}
    if len(S) < 2: print('KUMASSIZ'); S = {'skirt': S.get('skirt', RESTSK(J)), 'cape': S.get('cape')}
    if C.get('rest'): S = {'skirt': RESTSK(J, 120, 30), 'cape': None}   # for the game's body (rig3d.py): nothing blows
    W = V3(C.get('wind', (.75, .45, .1)))   # the wind
    q = J['spine05.head'][2] / PELV; ln = C.get('skirtlen', 1)   # the cloths were hung on the first hero: carried over to this one's height, made longer or shorter
    if q != 1 or ln != 1 or C.get('skirtw', 1) != 1 or C.get('capelen', 1) != 1:
        K = S['skirt'] * np.array([1, 1, q]); wz = 1.06 * q; dn = np.clip((wz - K[..., 2]) / .5, 0, 1)[..., None]; cc = K.mean((0, 1)); K[..., :2] = cc[:2] + (K[..., :2] - cc[:2]) * (1 + (C.get('skirtw', 1) - 1) * dn); K[..., 2] = np.maximum(.03, wz - (wz - K[..., 2]) * ln); S['skirt'] = K
        if S['cape'] is not None: K = S['cape'] * np.array([1, 1, q]); wz = K[0, :, 2].mean(); lc = C.get('capelen', 1); K[..., 2] = wz - (wz - K[..., 2]) * lc; y0 = K[0, :, 1].mean(); K[..., 1] = y0 + (K[..., 1] - y0) * lc; S['cape'] = K
    S0 = S['skirt']; S = {'skirt': gusty(S['skirt'], .010, 1.0, 2.0, .45), 'cape': S['cape'] if S['cape'] is None else gusty(S['cape'], .042)}
    if on('skirt'): S['skirt'] = offlegs(S['skirt'], P, G, J, .034)
    used = lambda fs: sorted({i for f in fs for i in f})
    def part(fs, m, off=0.0, fold=0.0, ff=9, sub=1, seed=0, sq=(1, 1, 1), name='p', V=None):   # a garment cut from the body's own surface
        V = P if V is None else V; ids = used(fs); ix = {v: i for i, v in enumerate(ids)}; me = bpy.data.meshes.new(name); me.from_pydata([V[i] for i in ids], [], [[ix[i] for i in f] for f in fs]); me.update(); o = obj(me, m, smooth=True)
        if off or fold:
            for v in [*me.vertices]: q = v.co; me_n = v.normal; k = off + fold * (nz((q.x * sq[0], q.y * sq[1], q.z * sq[2]), ff, seed) * 1.2 + .3); v.co = q + me_n * k
        if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
        return o
    c0 = lambda f, A=P0: A[list(f)].mean(0)
    TI, BO = G['helper-tights'], G['body']; hip = J0['spine05.head'][2]; elz = lambda f: c0(f); kz = J0['lowerleg01.L.head'][2]; sh = J0['upperarm01.L.head']; wr = J0['wrist.L.head']; el = J0['lowerarm01.L.head']
    arm = lambda f: abs(c0(f)[0]) > sh[0] - .012 and c0(f)[2] > .8 * hip + .1 and abs(c0(f)[0]) > .155
    # kaftan body, sleeves, trousers
    KAF = C['kaf']() if 'kaf' in C else pic('kaftan', *tex.kaftan()); PLAIN = sof('kafplain', 0x1f4a5c, 0x123040, .8, 22, .3, sheen=.4); TR = sof('trouser', 0x4a3a4a, 0x2a2030, .9, 14)
    PT = C['tor']() if 'tor' in C else PLAIN; PS = C['slv']() if 'slv' in C else PLAIN
    if on('torso'): part([f for f in TI if not arm(f) and c0(f)[2] > hip - .02], PT, .010, .003, name='torso')
    ax = lambda f: (abs(c0(f)[0]) - sh[0]) / (wr[0] - sh[0])
    sl = C.get('sleeve', .82)
    if sl: part([f for f in TI if arm(f) and ax(f) < sl], PS, .016, .013, 16, 2, 3, (1, 1, 2.2), 'sleeve')
    tl = C.get('trouser', -.16)
    if on('trouser'): part([f for f in TI if not arm(f) and kz + tl < c0(f)[2] < hip + .02], TR, .020, .018, 11, 2, 5, (1, 1, 1.8), 'trouser')
    # skin, gloves, eyes
    SK = pic_skin(P0, J0); hd = [f for f in BO if c0(f)[2] > J0['neck01.head'][2] - .05 and abs(c0(f)[0]) < .14]; part(hd, SK, sub=2, name='skin')
    bare = [f for f in BO if (arm(f) and sl < .8 and ax(f) <= .84) or (not arm(f) and ((not on('torso') and hip - .05 < c0(f)[2] <= J0['neck01.head'][2] + .02) or (tl > -.1 and .09 < c0(f)[2] < kz + tl + .06) or (not on('boots') and c0(f)[2] < .25)))]
    if bare: part(bare, SK, sub=1, name='bare')
    hand = [f for f in BO if ax(f) > .80 and arm(f)]; part(hand, C['glove']() if 'glove' in C else DLEA() if on('glove') else SK, .0035 if on('glove') else .0005, sub=1, name='glove'); face(P, P0, G, J, J0, R)
    under = Skin(P, TI); ub = Skin(P, [f for f in TI if not arm(f)])
    # ---- boots
    for s in 'LR' if on('boots') else '':
        q = 1 if s == 'L' else -1; leg = [f for f in TI if not arm(f) and .10 < c0(f)[2] < kz + .02 and c0(f)[0] * q > 0]; part(leg, LEA(), .015, .005, 14, 2, 8, (1, 1, 1.5), 'boot'); a, t = V3(J[f'foot.{s}.head']), V3(J[f'toe3-1.{s}.head']); d = V3((t.x - a.x, t.y - a.y, 0)).normalized(); sd = V3((-d.y, d.x, 0)); V, F = [], []; n = 18
        SEC = [(-.075, .030, .05, .05), (-.06, .044, .048, .09), (-.01, .048, .05, .13), (.05, .046, .046, .115), (.10, .051, .040, .083), (.15, .054, .034, .066), (.19, .046, .031, .056), (.225, .028, .036, .046), (.25, .012, .058, .02), (.252, .004, .078, .008)]
        for x, w, zc, h in SEC:
            for k in range(n): g = 2 * PI * k / n; zz = zc + math.sin(g) * h * (.5 if math.sin(g) < 0 else .62); V.append(V3((a.x, a.y, 0)) + d * x + sd * math.cos(g) * w + V3((0, 0, max(.012 + (.02 * max(0, x - .2) / .05), zz))))
        for i in range(len(SEC) - 1):
            for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
        F += [tuple(range(n)), tuple(range((len(SEC) - 1) * n, len(SEC) * n))]; me = bpy.data.meshes.new('ft'); me.from_pydata([tuple(v) for v in V], [], F); o = obj(me, LEA(), smooth=True); sb = o.modifiers.new('s', 'SUBSURF'); sb.render_levels = 1
        me = bpy.data.meshes.new('sole'); SO = [(x, w * 1.06) for x, w, _, _ in SEC[:8]]; V = [V3((a.x, a.y, z)) + d * x + sd * w * e for z in (0, .02) for e in (-1, 1) for x, w in SO]; n = 8; F = [(i, i + 1, n + i + 1, n + i) for i in range(7)] + [(2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i) for i in range(7)] + [(e * n + i, e * n + i + 1, (2 + e) * n + i + 1, (2 + e) * n + i) for e in (0, 1) for i in range(7)] + [(0, n, 3 * n, 2 * n), (7, n + 7, 3 * n + 7, 2 * n + 7)]; me.from_pydata([tuple(v) for v in V], [], F); obj(me, DLEA())
        kn = V3(J[f'lowerleg01.{s}.head']); lt = lambda t: kn.lerp(a, t); lg = Skin(P, leg)
        def rng(t, off, n=36): L = [lg.ring(lt(t), 2 * PI * i / n, .3, off) for i in range(n)]; return smo([p for p, _ in L], 2), [p - lt(t) for p, _ in L]
        if on('boottop'): belt(*rng(.03, .026), .030, .006, GOLD()); belt(*rng(.09, .022), .05, .006, DLEA())
        for t in (.76, .88) if on('straps2') else (): belt(*rng(t, .019), .020, .006, DLEA()); p, nn = lg.ring(lt(t), .9 * q, .3, .026); B = Bag(); B.add(*boxy(.020, .024, .006), fr(p, nn, (0, 0, 1))); B.done(GOLD())
        if not on('greave'): continue
        # knee and shin: a greave of long splints under a bossed cup
        fwd = V3((d.x, d.y, 0)); sh_ = lambda t, g, off: lg.ring(lt(t), g, .3, off); a0 = math.atan2(d.x, -d.y)
        for i in range(-3, 4):
            L = [sh_(t, a0 + .36 * i, .021) for t in np.linspace(.16, .68, 8)]; belt(smo([p for p, _ in L], 2, False), [n_ for _, n_ in L], .024, .007, STEEL(), close=False)
        [belt(*rng(t, .032), .014, .004, GOLD() if t == .20 else DLEA()) for t in (.20, .64)]; p, nn = sh_(.045, a0, .020); nn = (fwd + V3((0, 0, .15))).normalized(); disc(p + nn * .008, nn.to_track_quat('Z', 'Y').to_euler(), .050)
    # ---- cloths out of the wind
    if on('skirt'): drape('skirt', S['skirt'], KAF, .006)
    if on('cape') and S['cape'] is not None: drape('cape', S['cape'], C['capem']() if 'capem' in C else pic('cape', *tex.cape()), .007)
    # ---- armour. The trunk's axis bends with the spine
    zz = [J[f'spine0{i}.head'] for i in (5, 4, 3, 2, 1)] + [J['neck01.head']]; axp = lambda z: V3((np.interp(z, [q[2] for q in zz], [q[0] for q in zz]), np.interp(z, [q[2] for q in zz], [q[1] for q in zz]) - .01, z))
    def tr(z, off, n=72): L = [ub.ring(axp(z), 2 * PI * i / n, .5, 0) for i in range(n)]; Q = smo([p for p, _ in L], 4); c = np.array(axp(z)); D_ = Q - c; r = np.linalg.norm(D_, axis=1, keepdims=True); return c + D_ * (r + off) / r, D_ / r
    LA, LB, LC = Bag(), Bag(), Bag(); pl = plate(.0225, .047, .005)
    zq = J['spine05.head'][2] - PELV   # everything on the trunk moves with the hips' height
    for k, z in enumerate(np.arange(1.075, 1.40, .031) + zq) if on('lam') else ():   # rows from below; each hangs over the one beneath
        Q, N_ = tr(z + .045, .020 + .0010 * k); n = len(Q); L = np.linalg.norm(np.roll(Q, -1, 0) - Q, axis=1); c = np.r_[0, np.cumsum(L)]; m = int(c[-1] / .0235)
        for i in range(m):
            t = (i + .5 * (k % 2)) / m * c[-1]; j = min(n - 1, np.searchsorted(c, t) - 1 if t > 0 else 0); f = (t - c[j]) / L[j]; p = Q[j] * (1 - f) + Q[(j + 1) % n] * f; nn = N_[j] * (1 - f) + N_[(j + 1) % n] * f; a = math.atan2(p[0] - axp(z).x, -(p[1] - axp(z).y))
            if z > 1.34 + zq and abs(abs(a) - PI / 2) < .72: continue   # room for the arms
            (LB if i % 6 == 0 else LA).add(*pl, fr(p + nn * .003, nn + V3((0, 0, .10)) if False else V3(nn) + V3((0, 0, .12)), (0, 0, 1)))
        if z < 1.34 + zq: o = belt([V3(p) + V3(n_) * .0065 + V3((0, 0, -.009)) for p, n_ in zip(Q, N_)], N_, .005, .003, RED())
    if on('lam'): LA.done(STEEL()); LB.done(GOLD())
    ch = Skin(P, TI)
    # the mirror on the chest and the straps that hold it
    p, nn = ch.ring(axp(1.325 + zq), J['spine01.head'][0] * 0 + .05, .5, .034); nn = V3((.05, -1, .10)).normalized(); q = V3(nn).to_track_quat('Z', 'Y').to_euler(); on('mirror') and disc(p + V3((0, -.006, 0)), q, .084)
    for s in (-1, 1) if on('straps') else ():   # over the shoulders
        L = []
        for i in range(15):
            t = i / 14; g = PI * t; c = V3((s * (.075 + .03 * math.sin(g)), .0, 1.40 + zq)); d = V3((0, -math.cos(g), math.sin(g) * 1.05)); h = ch.b.ray_cast(c + d * .4, -d, .5); L.append((h[0] + d * .021 if h[0] else c + d * .15, d))
        belt(smo([p for p, _ in L], 2, False), [n_ for _, n_ in L], .042, .006, LEA(), close=False); belt(smo([p + V3(n_) * .004 for p, n_ in L], 2, False), [n_ for _, n_ in L], .010, .005, GOLD(), close=False)
    if on('straps'): Q, N_ = tr(1.335 + zq, .030); belt(Q, N_, .030, .005, LEA())
    # belts
    Q, N_ = tr(1.055 + zq, C.get('beltr', .034)); n = len(Q); C.get('sash') and C['sash'](Q, N_, W); B = Bag()
    if on('belt'): belt(Q, N_, .052, .007, DLEA())
    for i in range(0, n, 4) if on('belt') else (): B.add(*boxy(.026, .036, .006, .3), fr(V3(Q[i]) + V3(N_[i]) * .008, N_[i], (0, 0, 1)))
    p, nn = V3(Q[0]), V3(N_[0])
    if on('belt'): B.done(GOLD()); disc(p + nn * .012, nn.to_track_quat('Z', 'Y').to_euler(), .036)
    Q2 = [V3(p) + V3(n_) * .010 + V3((0, 0, -.030 - .045 * max(0, math.sin(2 * PI * i / n)) )) for i, (p, n_) in enumerate(zip(Q, N_))]; on('belt') and belt(Q2, N_, .024, .005, LEA())
    # lamellar skirts: over the hips, open before and behind
    A = S0; sF = [(j * A.shape[1] + i, j * A.shape[1] + i + 1, (j + 1) * A.shape[1] + i + 1, (j + 1) * A.shape[1] + i) for j in range(A.shape[0] - 1) for i in range(A.shape[1] - 1)]; ss = Skin(A.reshape(-1, 3), sF); T1, T2 = Bag(), Bag(); pl2 = plate(.0265, .056, .006); pc = V3((J['spine05.head'][0], J['spine05.head'][1], 0))
    HZ_ = np.arange(.700, 1.045, .038)[C.get('hip0', 0):] + zq
    for s in (-1, 1) if on('hip') else ():
        n = 40; RR = {}
        for k, z in enumerate(HZ_):
            c = V3((pc.x, pc.y, z)); L = [];
            for i in range(n + 1):
                a = s * (.42 + 1.95 * i / n); rs = []
                for dz in (-.02, 0, .02): p, _ = ss.ring(c + V3((0, 0, dz)), a, .7); rs.append((p - c).xy.length)
                L.append(max(rs))
            r = np.array(L); r = np.maximum(smo(r[:, None], 6, False)[:, 0], r - .012) + .016; RR[k] = r
        ks = sorted(RR); 
        for k in ks[-2::-1]: RR[k] = np.maximum(RR[k], RR[k + 1] * .985)
        for k, z in zip(ks, HZ_):
            c = V3((pc.x, pc.y, z)); pts = [c + V3((math.sin(s * (.42 + 1.95 * i / n)), -math.cos(s * (.42 + 1.95 * i / n)), 0)) * RR[k][i] for i in range(n + 1)]; l = np.r_[0, np.cumsum([(pts[i + 1] - pts[i]).length for i in range(n)])]; m = int(l[-1] / .0278); inn = .012 * (len(ks) - k) if False else 0
            for i in range(m):
                t = (i + .5) / m * l[-1]; j = min(n - 1, int(np.searchsorted(l, t)) - 1); f = (t - l[j]) / (l[j + 1] - l[j]); p = pts[j].lerp(pts[j + 1], f); nn = (p - c); nn.z = 0; nn.normalize(); up = RR[min(k + 1, ks[-1])][j] - RR[max(k - 1, 0)][j]; (T2 if i in (0, m - 1) else T1).add(*pl2, fr(p + V3((0, 0, .03)) + nn * .004, nn + V3((0, 0, .16)), (nn * up * 1.0 + V3((0, 0, .076)))))
            belt([p + (p - c).normalized() * .008 + V3((0, 0, .021)) for p in pts], [(p - c).normalized() for p in pts], .006, .003, RED(), close=False)
    if on('hip'): T1.done(STEEL()); T2.done(GOLD())
    # ---- shoulders and forearms
    for s in 'LR':
        a, b, w = V3(J[f'upperarm01.{s}.head']), V3(J[f'lowerarm01.{s}.head']), V3(J[f'wrist.{s}.head']); q = 1 if s == 'L' else -1; d = (b - a).normalized(); out = V3((q, 0, .35)); out = (out - d * out.dot(d)).normalized(); fw = d.cross(out) * -q; armS = Skin(P, [f for f in TI if arm(f) and c0(f)[0] * q > 0])
        def rad(c, dr, dflt=.06): h = armS.b.ray_cast(c + dr * .25, -dr, .25); return (h[0] - c).length if h[0] else dflt
        if on('pauld'): shoulder(s, a, b, q, d, out, fw, rad, sm=smo)
        if on('vamb'): vamb(b, w, q)
    # ---- fur on the shoulders
    FB, FB2 = Bag(), Bag(); allS = Skin(P, TI); nk = V3(J['neck01.head']); cone = lambda r, l: ([(r * math.cos(k * 2 * PI / 5), r * math.sin(k * 2 * PI / 5), 0) for k in range(5)] + [(0, 0, l)], [(k, (k + 1) % 5, 5) for k in range(5)])
    for i in range(3400 if on('fur') else 0):
        a = rnd.uniform(-PI, PI); v = rnd.random(); f = math.cos(a)   # f = 1 before, -1 behind
        r = .078 + v * (.120 + .075 * abs(math.sin(a)) + .03 * max(0, -f)); d = V3((math.sin(a), -math.cos(a) * .82, 0)); p = nk + d * r + V3((0, .012, 0)); h = allS.b.ray_cast(V3((p.x, p.y, 1.75 + zq)), V3((0, 0, -1)), .5); base = h[0].z if h[0] else 1.40 + zq
        if abs(a) < .34 and v > .35: continue
        p.z = min(base + .030 + .040 * math.sin(PI * min(1, v * 1.1)), 1.575 + zq - .5 * v * .25) if h[0] else 1.42 + zq; dr = (d + V3((0, 0, .55 - 1.5 * v)) + V3((rnd.gauss(0, .28), rnd.gauss(0, .28), rnd.gauss(0, .2))) + W * .25).normalized(); M = np.array([[*r_] for r_ in (Matrix.Translation(p) @ dr.to_track_quat('Z', 'Y').to_matrix().to_4x4())])[:3]; (FB if rnd.random() < .7 else FB2).add(*cone(rnd.uniform(.006, .010), rnd.uniform(.035, .062)), M)
    if on('fur'): FB.done(FUR()); FB2.done(sof('furlight', 0xb8a288, 0x7a6450, .95, 9, .2))
    for s in (-1, 1) if on('clasp') else (): p, nn = allS.ring(axp(1.44 + zq), s * .42, .5, .05); disc(p + V3((0, -.012, .01)), nn.to_track_quat('Z', 'Y').to_euler(), .030)   # clasps and their chain
    C.get('head', helm)(P, P0, J, J0, R, W); C.get('arms', arms)(P, J, R, tr, ss, pc, W)
    if 'extra' in C: C['extra'](dict(P=P, P0=P0, G=G, J=J, J0=J0, R=R, W=W, tr=tr, axp=axp, ch=ch, zq=zq, S=S, pc=pc, tex=tex))
    return dict(J=J, P=P)
def shoulder(s, a, b, q, d, out, fw, rad, sm):
    SP, SG = Bag(), Bag(); pl3 = plate(.0265, .054, .006)
    for k in range(6):
        t = .115 + .036 * k * 1.0; c = a + d * (t - .055); L = []
        for i in range(15): g = -1.75 + 3.5 * i / 14; dr = out * math.cos(g) + fw * math.sin(g); L.append((c + dr * (min(.105, rad(c, dr, .075)) + .026 + .0035 * k), dr))
        Q = sm([p for p, _ in L], 3, False); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; m = int(l[-1] / .0275)
        for i in range(m): tt = (i + .5) / m * l[-1]; j = min(13, int(np.searchsorted(l, tt)) - 1); f = (tt - l[j]) / (l[j + 1] - l[j]); p = V3(Q[j] * (1 - f) + Q[j + 1] * f); nn = L[j][1].lerp(L[j + 1][1], f); (SG if i in (0, m - 1) else SP).add(*pl3, fr(p + nn * .003, nn - d * .14, -d))
        belt([V3(p) + n_ * .007 + d * .012 for p, (_, n_) in zip(Q, L)], [n_ for _, n_ in L], .006, .003, RED(), close=False)
    SP.done(STEEL()); SG.done(GOLD())
    # a cap on top: a bossed shell with a rim
    n_ = (out - d * .75).normalized(); c = a + out * .012 - d * .004; e = n_.to_track_quat('Z', 'Y').to_euler(); pr = [(.074, -.010), (.078, .0), (.073, .018), (.058, .036), (.036, .048), (.016, .053), (0, .054)]; o = lathe(*c, pr, STEEL(), 26, e); M_ = Matrix.Translation(c) @ e.to_matrix().to_4x4()
    for i in range(8): g = 2 * PI * i / 8; sweep([M_ @ V3((math.cos(g) * r * 1.02, math.sin(g) * r * 1.02, z)) for r, z in pr[1:-1]], [.0032] * 5, GOLD(), 5)
    lathe(*c, [(.074, -.012), (.083, -.006), (.082, .004), (.074, .006)], GOLD(), 26, e); disc(M_ @ V3((0, 0, .050)), e, .026)
def vamb(b, w, q):
    # vambrace: splints on leather, a gold edge at each end
    u = (w - b).normalized(); o2 = V3((q, 0, .2)); o2 = (o2 - u * o2.dot(u)).normalized(); f2 = u.cross(o2); ln = (w - b).length; rr = lambda t: .050 - .016 * t
    sweep([b + u * ln * t for t in (.30, .32, .6, .96, .98)], [rr(.3) - .004, rr(.3), rr(.6), rr(1), rr(1) - .004], LEA(), 20); VB = Bag(); vp = plate(.017, ln * .56, .005, .6)
    for i in range(12): g = 2 * PI * i / 12; dr = o2 * math.cos(g) + f2 * math.sin(g); VB.add(*vp, fr(b + u * ln * .36 + dr * (rr(.4) + .001), dr + u * .03, -u))
    VB.done(STEEL())
    for t in (.32, .655, .95): sweep([b + u * (ln * t + e) for e in (-.010, -.007, .007, .010)], [rr(t) + .001, rr(t) + .008, rr(t) + .008, rr(t) + .001], GOLD(), 20)
def boxy(w, h, d, k=.18):   # a small bossed plate: x wide, y up, z out
    V = [(x * w / 2 * s, y * h / 2 * s, z) for s, z in ((1, 0), (1, d * .5), (1 - k, d)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F = [(3, 2, 1, 0)] + [(a * 4 + i, a * 4 + (i + 1) % 4, a * 4 + 4 + (i + 1) % 4, a * 4 + 4 + i) for a in (0, 1) for i in range(4)] + [(8, 9, 10, 11)]; return V, F
def disc(p, e, r):   # a round boss of steel in a gold rim, with a ring of beads
    lathe(*p, [(0, 0), (r * .70, 0), (r * .72, r * .06), (r * .5, r * .13), (r * .2, r * .17), (0, r * .17)], STEEL(), 28, e); lathe(*p, [(r * .68, -r * .05), (r * .70, r * .12), (r * .80, r * .17), (r * .95, r * .12), (r, 0), (r * .97, -r * .06)], GOLD(), 28, e); lathe(*p, [(0, r * .30), (r * .10, r * .28), (r * .17, r * .20), (r * .20, r * .13)], GOLD(), 18, e); M = Matrix.Translation(p) @ e.to_matrix().to_4x4()
    for i in range(14 if r > .05 else 0): q = M @ V3((r * .50 * math.cos(i * PI / 7), r * .50 * math.sin(i * PI / 7), r * .13)); ball(*q, r * .045, GOLD(), n=5)
def pic_skin(P0, J0):   # skin: warmer cheeks, nose and ears, a shadow of beard, by the place on the face at rest
    m = bpy.data.materials.new('skin'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(COL.get('skin', (0xc08a64,))[0]); b.inputs['Roughness'].default_value = .55; b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.02, .008, .004); MATS['skin'] = m; return m
def face(P, P0, G, J, J0, R):
    H = np.array(R['head']); c0 = np.array(J0['head.head']); c1 = np.array(J['head.head']); at = lambda p: V3(H @ (np.array(p) - c0) + c1)
    for s in 'lr':
        ids = sorted({i for f in G[f'helper-{s}-eye'] for i in f}); E = P0[ids]; c = E.mean(0); r = (E[:, 2].max() - E[:, 2].min()) / 2; q = 1 if s == 'l' else -1; m = sof('eye', 0xe8e0d6, 0xd8d0c8, .25, 5, 0); ball(*at(c), r, m, n=14); g = V3((.10, -1, -.04)).normalized(); g = np.array(g)
        ir = at(c + g * r * .50); ball(*ir, r * .585, sof('iris', 0x5a3418, 0x3a200e, .2, 60, 0), n=12); ball(*at(c + g * r * .86), r * .30, sof('pupil', 0x080606, 0x040303, .1, 5, 0), n=10)
        me = bpy.data.meshes.new('lash'); L = [f for k, fs in G.items() if k.startswith(f'helper-{s}-eyelashes') for f in fs]; me.from_pydata(P.tolist(), [], L); obj(me, HAIR())
        # brow: short hairs along the ridge
        bw = C.get('brow', 1)
        for i in range(34): t = i / 33; x = .013 + .042 * t; y0 = skiny(P0, G, q * x, c[2] + r * (1.30 + .55 * math.sin(PI * min(1, t * .8 + .1)))); p = np.array([q * x, y0 - .001, c[2] + r * (1.12 + .60 * math.sin(PI * min(1, t * .75 + .12)))]); d = np.array([q * .010, -.001, .004 - .010 * t]); sweep([at(p), at(p + d * .5 + [0, -.002, 0]), at(p + d)], [.0024 * bw * (1 - .4 * t), .0022 * bw * (1 - .4 * t), .0006], HAIR(), 5)
    mo = np.array(J0['oris05.head']) if 'oris05.head' in J0 else None; mz = J0['jaw.head'][2]; lip = lipz(P0, G)
    if 'beard' in C: C['beard'](P0, G, J0, at, lip); return
    for q in (-1, 1):   # moustache and a short beard on the chin
        for i in range(26): t = i / 25; x = q * (.004 + .026 * t); z = lip + .0125 - .008 * t * t; y = skiny(P0, G, x, z); p = np.array([x, y - .001, z]); d = np.array([q * .013, -.002, -.006 - .010 * t]); sweep([at(p), at(p + d * .5 + [0, -.003, 0]), at(p + d)], [.0026, .0024, .0005], HAIR(), 5)
        for i in range(8): t = i / 7; p = np.array([q * (.030 + .003 * t), skiny(P0, G, q * .031, lip - .012 * t) - .002, lip + .002 - .022 * t]); sweep([at(p), at(p + [q * .002, 0, -.012]), at(p + [q * .001, .001, -.022])], [.0026, .0022, .0005], HAIR(), 5)
    for i in range(80): x = rnd.gauss(0, .0125); z = lip - .020 - rnd.random() * .024; y = skiny(P0, G, x, z); p = np.array([x, y - .001, z]); sweep([at(p), at(p + [x * .05, -.005, -.012]), at(p + [-x * .2, -.004, -.026 - .012 * rnd.random()])], [.0026, .0022, .0005], HAIR(), 5)
_FB = {}
def skiny(P0, G, x, z):   # the face's surface at rest, seen from before
    if 'b' not in _FB: _FB['b'] = BVHTree.FromPolygons([tuple(v) for v in P0], [f for f in G['body'] if P0[f[0]][2] > 1.4])
    h = _FB['b'].ray_cast(V3((x, -.5, z)), V3((0, 1, 0))); return h[0].y if h[0] else -.1
def lipz(P0, G):   # where the mouth is: the deepest crease under the nose
    nose = max((-(skiny(P0, G, 0, z)), z) for z in np.arange(1.50, 1.80, .002))[1]; Z_ = np.arange(nose - .05, nose - .018, .001); y = np.array([skiny(P0, G, 0, z) for z in Z_]); k = np.convolve(y, np.ones(9) / 9, 'same'); i = np.argmax((y - k)[5:-5]) + 5; return Z_[i]
def helm(P, P0, J, J0, R, W):
    H = np.array(R['head']); c0, c1 = np.array(J0['head.head']), np.array(J['head.head']); hb = [i for f in _HB(P0) for i in f]; top = P0[:, 2][hb].max(); c = np.array([0, P0[hb, 1][P0[hb, 2] > top - .10].mean() - .004, top - .080]); T4 = Matrix([[*H[i], (c1 + H @ (c - c0))[i]] for i in range(3)] + [[0, 0, 0, 1]]); at = lambda p: T4 @ V3(p); parts = []
    def put(o): o.matrix_world = T4 @ o.matrix_basis; return o
    rx, ry = .092, .112   # the skull's half width and depth plus room
    prof = [(1.0, .012), (1.005, .03), (.97, .062), (.85, .098), (.62, .132), (.36, .160), (.18, .184), (.10, .206), (.07, .222)]; o = lathe(0, 0, 0, prof, STEEL(), 32); o.scale = (rx, ry, 1); put(o)
    for i in range(8):   # ribs between the plates
        g = 2 * PI * i / 8 + PI / 8; sweep([at((math.cos(g) * r * rx * 1.02, math.sin(g) * r * ry * 1.02, z)) for r, z in prof], [.0045] * len(prof), GOLD(), 6)
    o = lathe(0, 0, 0, [(1.0, .004), (1.05, .006), (1.065, .020), (1.05, .036), (1.0, .040)], GOLD(), 40); o.scale = (rx, ry, 1); put(o); B = Bag()
    for i in range(18): g = 2 * PI * i / 18; n_ = V3((math.cos(g) / rx, math.sin(g) / ry, 0)).normalized(); q = V3((math.cos(g) * rx * 1.06, math.sin(g) * ry * 1.06, .021)); p = at(q); ball(*p, .0062, sof('gem', 0xa01818, 0x700c10, .15, 5, 0) if i % 2 else DSTEEL(), n=6)
    # brow: two curving eyebrows of gold that meet in a short nose guard
    for s in (-1, 1): sweep([at((s * x, y, z)) for x, y, z in ((.004, -.121, .002), (.018, -.121, .012), (.040, -.110, .013), (.062, -.090, .004))], [.0062, .0058, .005, .002], GOLD(), 8)
    sweep([at((0, -.122, .012)), at((0, -.126, -.012)), at((0, -.127, -.030))], [.006, .0052, .003], GOLD(), 8)
    lathe(*at((0, 0, .218)), [(.011, 0), (.014, .006), (.008, .014), (.012, .024), (.006, .036), (.003, .062), (0, .066)], GOLD(), 14, Matrix(H.tolist()).to_euler()); tail(at((0, .004, .252)), V3(H @ np.array([.1, .3, 1])), .36, .016, PLUME(), W * .75, 46, .30, 3, 11, .55)
    # aventail: scales on leather, open before the face
    AA, AG = Bag(), Bag(); pa = plate(.0195, .040, .005); up = V3(H[:, 2])
    for k in range(5):
        n = int((2 * PI - 1.72) * (rx + ry) / 2 * (1.06 + .05 * k) / .0200)
        for i in range(n):
            g = PI / 2 + ((i + .5 * (k % 2) + .25) / n - .5) * (2 * PI - 1.86); f = 1.04 + .045 * k; p = V3((math.cos(g) * rx * f, math.sin(g) * ry * f, .010 - .028 * k)); nn = V3((math.cos(g) / rx, math.sin(g) / ry, 0)).normalized() + V3((0, 0, .18)); (AG if k == 4 else AA).add(*pa, fr(at(p), V3(H @ np.array(nn)), up))
    AA.done(STEEL()); AG.done(GOLD())
    # two braids fall before the shoulders
    for s in (-1, 1):
        p = [at((s * .080, -.045, -.05)), at((s * .088, -.062, -.11)), at((s * .092, -.105, -.17)), at((s * .092, -.135, -.23)), at((s * .088, -.140, -.31)), at((s * .092, -.142, -.38))]; Q = [V3(Vector(np.array([np.interp(t, np.linspace(0, 1, 6), [v[i] for v in p]) for i in range(3)]))) for t in np.linspace(0, 1, 34)]
        for e in range(3): sweep([q + V3((math.sin(i * .95 + e * 2.094) * .0075, math.sin(2 * (i * .95 + e * 2.094)) * .004 - .004, 0)) for i, q in enumerate(Q)], [.0068 * (1 - .25 * i / 33) for i in range(34)], HAIR(), 6)
        for t in (12, 31): sweep([Q[t] + V3((0, -.004, .009)), Q[t] + V3((0, -.004, -.009))], [.0135, .0135], GOLD(), 10)
        tail(Q[-1], (0, 0, -1), .05, .008, HAIR(), W * .1, 10, .12, 5 + s, 5)
def _HB(P0): _, G = load(); return [f for f in G['body'] if P0[f[0]][2] > 1.45 and abs(P0[f[0]][0]) < .12]
def arms(P, J, R, tr, ss, pc, W):
    # the spear in the right hand: ash shaft, leaf blade, a tug of red horsehair
    k = V3(J['finger3-1.R.head']).lerp(V3(J['finger3-2.R.head']), .5); w_ = V3(J['wrist.R.head']); h = (k - w_).normalized(); pm = V3(np.array(R['wrist.R']) @ np.array([0, 0, 0])) if False else None; g = k.lerp(V3(J['finger3-3.R.head']), .5); d = V3((-.035, .02, 1)).normalized(); at = lambda z: g + d * (z - g.z)
    sweep([at(z) for z in (.01, .06, .5, 1.0, 1.5, 2.02)], [.011, .0135, .0140, .0140, .0135, .0125], WOODM(), 12)
    for z, r, h_ in ((.05, .017, .05), (1.02, .0165, .012), (1.44, .0165, .012), (1.94, .018, .02), (2.03, .020, .05)): sweep([at(z - h_ / 2), at(z - h_ / 2 + .003), at(z + h_ / 2 - .003), at(z + h_ / 2)], [r * .8, r, r, r * .8], GOLD(), 14)
    sweep([at(z) for z in np.linspace(1.10, 1.38, 30)], [.0155 + .0012 * (i % 2) for i in range(30)], RED(), 12)
    V, F = [], []; e = V3((.55, -.83, 0)).normalized(); n_ = d.cross(e).normalized()
    for z, w, t in ((2.05, .010, .010), (2.08, .022, .009), (2.13, .038, .008), (2.19, .036, .007), (2.28, .020, .005), (2.36, .001, .001)): c = at(z); V += [c - e * w, c - n_ * t, c + e * w, c + n_ * t]
    for i in range(5): F += [(i * 4 + q, i * 4 + (q + 1) % 4, i * 4 + 4 + (q + 1) % 4, i * 4 + 4 + q) for q in range(4)]
    me = bpy.data.meshes.new('bl'); me.from_pydata([tuple(v) for v in V], [], F); obj(me, met('blade', 0xc8d0dc, .18, 0xa0a8b8, .03))
    for s in range(3): tail(at(1.965 - .012 * s) + V3((0, 0, 0)), V3((.5, .3, -.4)), .34, .015, PLUME(), W * .62, 26, .42, 20 + s, 9, .9)
    # the sabre on the left hip: the hand rests on its hilt
    k = V3(J['finger3-1.L.head']).lerp(V3(J['finger3-2.L.head']), .6); hd = V3(J['wrist.L.head']); g = k + V3((-.012, .0, -.030)); q = V3((.20, .93, -.42)).normalized(); up = V3((0, 0, 1)); L = lambda t: g + q * t + V3((.05 * t * t, 0, -.22 * t * t + .10 * t))
    sweep([L(t) for t in np.linspace(-.075, .055, 14)], [.0125 + .0014 * (i % 2) for i in range(14)], RED(), 10, flat=1.25); ball(*L(-.085), .021, GOLD(), n=10); c = L(.062); sweep([c + V3((.012, -.03, -.055)), c, c + V3((-.012, .03, .055))], [.009, .012, .009], GOLD(), 10)
    T_ = np.linspace(.07, .86, 26); sweep([L(t) for t in T_], [.0235 - .009 * i / 25 for i in range(26)], DLEA(), 12, flat=1.5)
    for t, a in ((.085, .030), (.22, .012), (.40, .012), (.82, .06)): r = .0262 - .009 * (t - .07) / .79; sweep([L(t - a), L(t - a + .004), L(t + a - .004), L(t + a)], [r * .85, r, r, r * .85], GOLD(), 14, flat=1.5)
    # the quiver on the right hip
    a, b = V3((-.255, .035, 1.00)), V3((-.33, .20, .50)); u = (b - a).normalized(); s_ = V3((0, 1, 0)).cross(u).normalized(); n = 14
    sweep([a.lerp(b, t) for t in np.linspace(0, 1, n)], [.043 + .018 * t ** 1.5 for t in np.linspace(0, 1, n)], LEA(), 16, flat=1.5)
    for t in (.03, .5, .96): r = .046 + .018 * t ** 1.5; sweep([a.lerp(b, t) + u * e for e in (-.016, -.012, .012, .016)], [r * .92, r, r, r * .92], GOLD(), 18, flat=1.5)
    for i in range(9):
        o = a + s_ * rnd.uniform(-.02, .02) + V3((0, rnd.uniform(-.034, .034), 0)); dd = (-u + V3((rnd.gauss(0, .05), rnd.gauss(0, .06), 0))).normalized(); sweep([o, o + dd * .20], [.0035, .0035], WOODM(), 6); fm = sof('feather', [0xe8dcc8, 0xc83a2a][i % 2], [0xb0a090, 0x801c18][i % 2], .9, 30, .2) if i % 2 == 0 else sof('feathr', 0xc83a2a, 0x801c18, .9, 30, .2)
        for g_ in range(3): x = dd.orthogonal().normalized(); x.rotate(Matrix.Rotation(g_ * 2.094, 3, dd)); me = bpy.data.meshes.new('fe'); me.from_pydata([tuple(o + dd * z + x * w) for z, w in ((.115, .003), (.125, .016), (.185, .018), (.198, .003))], [], [(0, 1, 2, 3)]); obj(me, fm)
