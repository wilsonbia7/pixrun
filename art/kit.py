"""Pixrun model kit for Blender (bpy). Everything is authored straight in game space: x = lane, y = up, z = toward the camera, metres.
A model is a list of parts (mesh + paint). At the end every part gets its paint (two-tone grain, worn edges, dirt), the whole model gets
ambient occlusion and the light of its own glowing parts, both baked into vertex colours, and it is written to a compact binary.
Run:  python art/build.py [land files]      (needs the bpy wheel: pip install bpy)"""
import bpy, bmesh, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

PI = math.pi
CRIMSON, CRIMSON_D, EMBER = 0xc4202c, 0x7c1420, 0xff3b2e      # the danger edge, the same in every land
rs = lambda s=0: np.random.RandomState(int(s) & 0x7fffffff)


def rgb(c):
    if isinstance(c, (tuple, list, np.ndarray)): return np.array(c, float)
    return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float) / 255


def mix(a, b, t):
    a, b = rgb(a), rgb(b); return a + (b - a) * t


# ---------- noise (vectorised value noise) ----------
def _h(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 1440662683 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0


def vn(P, f=1.0, s=0):
    Q = np.asarray(P, float) * f; I = np.floor(Q).astype(np.int64); F = Q - I; F = F * F * (3 - 2 * F)
    i, j, k = I.T; x, y, z = F.T; r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                r = r + _h(i + a, j + b, k + c, s) * (x if a else 1 - x) * (y if b else 1 - y) * (z if c else 1 - z)
    return r


def fbm(P, f=1.0, s=0, o=3):
    r, a, t = 0, 1.0, 0
    for q in range(o): r = r + a * vn(P, f * 2 ** q, s + q * 17); t += a; a *= 0.5
    return r / t


def ridge(P, f=1.0, s=0): return 1 - np.abs(2 * vn(P, f, s) - 1)


# ---------- geometry ----------
def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return X @ Y @ Z


class Geo:
    def __init__(s, V, F): s.V = np.asarray(V, float).reshape(-1, 3); s.F = [list(f) for f in F]
    def copy(s): return Geo(s.V.copy(), s.F)
    def at(s, x=0, y=0, z=0): s.V = s.V + [x, y, z]; return s
    def rot(s, rx=0, ry=0, rz=0): s.V = s.V @ rot(rx, ry, rz).T; return s
    def sc(s, x, y=None, z=None): s.V = s.V * [x, x if y is None else y, x if z is None else z]; return s
    def fn(s, f): s.V = f(s.V); return s
    def flip(s): s.F = [f[::-1] for f in s.F]; return s
    def __add__(s, o): return Geo(np.vstack([s.V, o.V]), s.F + [[i + len(s.V) for i in f] for f in o.F])
    def tris(s):
        T = []
        for f in s.F:
            if len(f) <= 4:
                for i in range(1, len(f) - 1): T.append((f[0], f[i], f[i + 1]))
            else:
                bm = bmesh.new(); vs = [bm.verts.new(s.V[i]) for i in f]; bm.faces.new(vs)
                r = bmesh.ops.triangulate(bm, faces=bm.faces[:]); ix = {v: f[k] for k, v in enumerate(vs)}
                T += [tuple(ix[v] for v in q.verts) for q in bm.faces]; bm.free()
        return np.array(T, int).reshape(-1, 3)
    def vnor(s):
        T = s.tris(); a, b, c = s.V[T[:, 0]], s.V[T[:, 1]], s.V[T[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros_like(s.V)
        for k in range(3): np.add.at(N, T[:, k], n)
        return N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
    def rough(s, amt, f=2.0, sd=0, o=2): s.V = s.V + s.vnor() * ((fbm(s.V, f, sd, o) - 0.5) * 2 * amt)[:, None]; return s
    def floor(s, y=0.0): s.V[:, 1] = np.maximum(s.V[:, 1], y); return s


def join(L):
    r = L[0].copy()
    for g in L[1:]: r = r + g
    return r


def from_bm(bm, free=True):
    bm.verts.index_update(); g = Geo([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces])
    if free: bm.free()
    return g


def to_bm(g):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in g.V]; bm.verts.index_update()
    for f in g.F:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bm.normal_update(); return bm


def to_obj(g):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in g.V], [], g.F); me.update()
    ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob); return ob


def from_obj(ob, rm=True):
    d = bpy.context.evaluated_depsgraph_get(); d.update(); e = ob.evaluated_get(d); me = e.to_mesh()
    g = Geo([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons]); e.to_mesh_clear()
    if rm:
        m = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(m)
    return g


def remesh(g, voxel=0.05, smooth=4, tris=900, adapt=0):
    """sculpt: fuse overlapping forms into one skin (voxel remesh → smooth → decimate)"""
    if isinstance(g, list): g = join(g)
    ob = to_obj(g); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = adapt
    if smooth: q = ob.modifiers.new('s', 'SMOOTH'); q.factor = 0.5; q.iterations = smooth
    r = from_obj(ob); n = sum(len(f) - 2 for f in r.F)
    return decimate(r, tris) if n > tris else r


def decimate(g, tris):
    n = sum(len(f) - 2 for f in g.F)
    if n <= tris: return g
    ob = to_obj(g); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; return from_obj(ob)


def cut(a, b, op='DIFFERENCE'):
    A, B = to_obj(a), to_obj(b); m = A.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.solver = 'EXACT'; m.object = B
    g = from_obj(A); me = B.data; bpy.data.objects.remove(B); bpy.data.meshes.remove(me); return g


def bevel(g, w=0.03, seg=2, ang=32):
    bm = to_bm(g); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
    if es: bmesh.ops.bevel(bm, geom=es, offset=w, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return from_bm(bm)


def cube(sx, sy, sz, bev=0.04, seg=2, cell=0.42):
    nx, ny, nz = [max(1, int(round(v / cell))) for v in (sx, sy, sz)]
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for ax, n in ((0, nx), (1, ny), (2, nz)):
        if n > 1:
            es = [e for e in bm.edges if abs(abs((e.verts[0].co - e.verts[1].co)[ax]) - 1) < 1e-4]
            bmesh.ops.subdivide_edges(bm, edges=es, cuts=n - 1, use_grid_fill=True)
    for v in bm.verts: v.co = (v.co[0] * sx, v.co[1] * sy, v.co[2] * sz)
    bev = min(bev, 0.45 * min(sx, sy, sz))
    if bev > 0.004:
        es = [e for e in bm.edges if e.calc_face_angle(0) > 0.6]
        bmesh.ops.bevel(bm, geom=es, offset=bev, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return from_bm(bm)


def block(sx, sy, sz, sd=0, bev=0.05, chip=0.035, cell=0.3):
    """a dressed stone: softened edges, worn corners, uneven faces"""
    g = cube(sx, sy, sz, bev, 2, cell); n = fbm(g.V + sd * 3.1, 2.4, sd, 2) - 0.5
    d = g.V / np.maximum(1e-6, np.array([sx, sy, sz]) / 2); e = np.sort(np.abs(d), axis=1)[:, 1]          # 1 on an edge
    g.V = g.V - g.vnor() * (np.clip(e - 0.55, 0, 1) * np.clip(n + 0.12, 0, 1) * chip * 9 + n * chip * 0.7)[:, None]
    return g


def rock(sx, sy, sz, sd=0, cuts=9, sub=3, rough=0.05, floor=None):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); g = from_bm(bm); r = rs(sd)
    g.V = g.V * (0.86 + 0.34 * fbm(g.V + sd, 1.1, sd))[:, None]
    for _ in range(cuts):
        n = r.normal(size=3); n /= np.linalg.norm(n); d = r.uniform(0.62, 0.86); k = g.V @ n - d; g.V = g.V - np.outer(np.maximum(0, k) * 0.94, n)
    g.V = g.V + g.vnor() * ((fbm(g.V, 3.2, sd + 5) - 0.5) * 2 * rough)[:, None]
    g.V = g.V * [sx, sy, sz]
    if floor is not None: g.floor(floor)
    return g


def frames(P):
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.maximum(1e-9, np.linalg.norm(T, axis=1, keepdims=True))
    u = np.cross(T[0], [0, 0, 1.0]);
    if np.linalg.norm(u) < 1e-3: u = np.cross(T[0], [1.0, 0, 0])
    U = [u / np.linalg.norm(u)]
    for i in range(1, len(P)): v = U[-1] - T[i] * (U[-1] @ T[i]); U.append(v / max(1e-9, np.linalg.norm(v)))
    U = np.array(U); return T, U, np.cross(T, U)


def spline(P, n=4):
    P = [np.asarray(p, float) for p in P]; out = []; at = lambda i: P[max(0, min(len(P) - 1, i))]
    for i in range(len(P) - 1):
        for q in range(n):
            t = q / n; a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-1]); return np.array(out)


def tube(P, r, seg=10, cap=True, prof=None, tw=0.0, flat=1.0):
    """skin along a path; r = number / list along the path; prof(t, a) radius factor"""
    P = np.asarray(P, float); n = len(P); R = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r))
    T, U, W = frames(P); V = []; A = np.arange(seg) / seg * 2 * PI
    for i in range(n):
        t = i / max(1, n - 1); a = A + tw * t; k = R[i] * (prof(t, A) if prof else 1.0)
        V.append(P[i] + np.outer(np.cos(a) * k, U[i]) + np.outer(np.sin(a) * k * flat, W[i]))
    V = np.vstack(V); F = []
    for i in range(n - 1):
        for s in range(seg): a, b = i * seg + s, i * seg + (s + 1) % seg; F.append([a, b, b + seg, a + seg])
    if cap: F.append(list(range(seg))[::-1]); F.append([(n - 1) * seg + s for s in range(seg)])
    return Geo(V, F)


def lathe(prof, seg=20, flute=None, cap=True, arc=2 * PI):
    prof = np.asarray(prof, float); V = []; A = np.arange(seg) / seg * arc
    for r, y in prof: k = r * (flute(A, y) if flute else np.ones(seg)); V.append(np.stack([np.sin(A) * k, np.full(seg, y), np.cos(A) * k], 1))
    V = np.vstack(V); F = []; n = len(prof)
    for i in range(n - 1):
        for s in range(seg): a, b = i * seg + s, i * seg + (s + 1) % seg; F.append([a, b, b + seg, a + seg])
    if cap: F.append(list(range(seg))[::-1]); F.append([(n - 1) * seg + s for s in range(seg)])
    return outward(Geo(V, F)) if cap else Geo(V, F)


def vol(g):
    T = g.tris(); a, b, c = g.V[T[:, 0]], g.V[T[:, 1]], g.V[T[:, 2]]; return float(np.sum(a * np.cross(b, c)) / 6)


def outward(g): return g.flip() if vol(g) < 0 else g


def prism(poly, d, bev=0.02, seg=2):
    """a flat outline (x, y; counter-clockwise) given thickness d along z, with bevelled edges"""
    poly = [tuple(p) for p in poly]; n = len(poly); A = sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n))
    if A < 0: poly = poly[::-1]
    V = [(x, y, d / 2) for x, y in poly] + [(x, y, -d / 2) for x, y in poly]
    F = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)]
    g = Geo(V, F); return bevel(g, bev, seg, 25) if bev else g


def sphere(r=1, sub=3):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); return from_bm(bm)


def crystal(h, r, sides=6, sd=0, tip=0.35, bev=0.02):
    q = rs(sd); a = np.arange(sides) / sides * 2 * PI + q.uniform(0, 1); k = r * q.uniform(0.8, 1.12, sides); off = q.uniform(-0.3, 0.3, 2) * r
    V = [(math.cos(t) * m * 0.78, -0.04, math.sin(t) * m * 0.78) for t, m in zip(a, k)] + [(math.cos(t) * m, h * (1 - tip) * q.uniform(0.86, 1.05), math.sin(t) * m) for t, m in zip(a, k)] + [(off[0], h, off[1])]
    n = sides; F = [list(range(n))] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)] + [[i + n, 2 * n, (i + 1) % n + n] for i in range(n)]
    g = Geo(V, F); return bevel(g, bev, 1, 12)


def torus(R, r, S=16, s=8, sx=1, sy=1): return tube([(math.cos(a) * R * sx, math.sin(a) * R * sy, 0) for a in np.linspace(0, 2 * PI, S + 1)], r, s, cap=False)


def chain(P, link=0.16, t=0.028, S=10, s=5):
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(2, int(L[-1] / (link * 0.72))); out = []
    for i in range(n):
        a = (i + 0.5) / n * L[-1]; p = np.array([np.interp(a, L, P[:, k]) for k in range(3)]); q = np.array([np.interp(min(L[-1], a + 0.02), L, P[:, k]) for k in range(3)]) - np.array([np.interp(max(0, a - 0.02), L, P[:, k]) for k in range(3)])
        q /= max(1e-9, np.linalg.norm(q)); u = np.cross(q, [0.3, 0.2, 1]); u /= np.linalg.norm(u); w = np.cross(q, u)
        if i & 1: u, w = w, -u
        g = torus(link * 0.36, t, S, s, 1.45, 0.82); g.V = p + g.V @ np.array([q, u, w]); out.append(g)
    return join(out)


def rope(P, r=0.05, seg=9, tw=14.0, n=None): return tube(P, r, seg, prof=lambda t, a: 1 + 0.16 * np.cos(a * 3), tw=tw)


def line(a, b, n=6, sag=0.0):
    t = np.linspace(0, 1, n); P = np.outer(1 - t, a) + np.outer(t, b); P[:, 1] -= sag * 4 * t * (1 - t); return P


def cloth(w, h, nx=10, ny=8, fold=0.05, k=3.0, torn=0.0, sd=0, hang=True, sway=0.0):
    """a hanging cloth, top edge at y=0, two-sided"""
    q = rs(sd); X, Y = np.meshgrid(np.linspace(-0.5, 0.5, nx + 1), np.linspace(0, 1, ny + 1)); x, y = X.ravel(), Y.ravel()
    cutl = torn * (0.5 + 0.5 * np.sin(x * 31 + sd) * np.sin(x * 13 + 2 * sd)) ; yy = y * (1 - cutl * (y > 0))
    z = fold * (0.35 + 0.65 * y) * np.sin(x * k * 2 * PI + sd + y * 1.3) + sway * y * y; xx = x * w * (1 - 0.06 * y)
    V = np.stack([xx, -yy * h, z], 1); F = [[r * (nx + 1) + c, (r + 1) * (nx + 1) + c, (r + 1) * (nx + 1) + c + 1, r * (nx + 1) + c + 1] for r in range(ny) for c in range(nx)]
    a = Geo(V, F); b = Geo(V - [0, 0, 0.018], F).flip(); return a + b


def blade_tuft(n, h, r, sd=0, w=0.03, lean=0.5):
    q = rs(sd); V, F = [], []
    for i in range(n):
        a, d, hh = q.uniform(0, 2 * PI), r * q.uniform(0, 1) ** 0.5, h * q.uniform(0.55, 1.0); b = q.uniform(0, 2 * PI); l = lean * hh * q.uniform(0.2, 1); ox, oz = math.cos(a) * d, math.sin(a) * d; px, pz = -math.sin(b) * w, math.cos(b) * w
        o = len(V)
        for t, k in ((0, 1), (0.5, 0.75), (1, 0)):
            c = np.array([ox + math.cos(b) * l * t * t, hh * t, oz + math.sin(b) * l * t * t])
            if k: V += [c + [px * k, 0, pz * k], c - [px * k, 0, pz * k]]
            else: V.append(c)
        T = [[0, 1, 3, 2], [2, 3, 4]]; F += [[o + j for j in f] for f in T] + [[o + j for j in f[::-1]] for f in T]
    return Geo(V, F)


def capof(g, thick=0.06, up=0.5, sd=0, noise=0.5, f=2.0, tris=500):
    """a coat (snow, moss, sand) lying on the upward faces of a form"""
    T = g.tris(); a, b, c = g.V[T[:, 0]], g.V[T[:, 1]], g.V[T[:, 2]]; n = np.cross(b - a, c - a); n /= np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True)); ctr = (a + b + c) / 3
    T = T[(n[:, 1] > up) & (fbm(ctr, f, sd) > 1 - noise * 1.25)]
    if len(T) < 4: return None
    ix, inv = np.unique(T.ravel(), return_inverse=True); V = g.V[ix].copy(); T = inv.reshape(-1, 3); E = {}
    for t in T:
        for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): k = (min(e), max(e)); E[k] = E.get(k, 0) + 1
    rim = np.zeros(len(V), bool)
    for (i, j), k in E.items():
        if k == 1: rim[i] = rim[j] = True
    N = Geo(V, [list(t) for t in T]).vnor(); V = V + N * np.where(rim, -0.012, thick * (0.6 + 0.8 * vn(V, 5, sd)))[:, None]
    return decimate(Geo(V, [list(t) for t in T]), tris)


# ---------- the model ----------
class Model:
    def __init__(s, key, ground=True, ao=1.0, reach=1.1): s.key, s.P, s.ground, s.ao, s.reach = key, [], ground, ao, reach

    def add(s, g, c, c2=None, gr=0.16, f=(3, 3, 3), wear=0.35, spec=0.0, ang=38, glow=False, fn=None, dirt=0.0, sd=None, lit=1.0):
        """c/c2: two tones mixed by noise of frequency f (anisotropic = wood grain); wear: light worn edges, dark creases; fn(V, N) → colour"""
        if g is None: return s
        s.P.append(dict(g=g, c=c, c2=c2, gr=gr, f=np.array(f, float), wear=wear, spec=spec, ang=ang, glow=glow, fn=fn, dirt=dirt, sd=len(s.P) * 7 + 3 if sd is None else sd, lit=lit)); return s

    def glow(s, g, c, c2=None, lit=1.0, fn=None): return s.add(g, c, c2, glow=True, lit=lit, gr=0.05, wear=0, fn=fn)

    # --- shared pieces ---
    def log(s, a, b, r, c=0x5a4030, c2=0x3a2a20, end=0xd0a870, sd=0, seg=14, bark=0.09, bend=0.0, step=0.24):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = max(3, int(L / step) + 1); P = line(a, b, n, -bend); rr = r if np.ndim(r) else [r, r]
        q = rs(sd); ph = q.uniform(0, 6, 5)
        def prof(t, A): return 1 + bark * (0.55 * np.sin(A * 5 + ph[0] + t * 3) * np.sin(A * 9 + ph[1]) + 0.45 * np.sin(A * 13 + ph[2] + 5 * t) + 0.4 * math.sin(t * L * 7 + ph[3]) * np.sin(A * 3 + ph[4]))
        s.add(tube(P, rr, seg, cap=False, prof=prof), c, c2, gr=0.3, f=(9, 9, 9) if abs((b - a)[0]) < 0.5 * L and abs((b - a)[1]) < 0.5 * L else ((2, 9, 9) if abs((b - a)[0]) > 0.6 * L else (9, 2, 9)), wear=0.6, sd=sd)
        d = (b - a) / L
        for p, k, R in ((a, -1, rr[0]), (b, 1, rr[-1])):
            u = np.cross(d, [0.1, 0.9, 0.3]); u /= np.linalg.norm(u); w = np.cross(d, u); V = [p + d * k * 0.0]; F = []; A = np.arange(seg) / seg * 2 * PI
            for j, m in enumerate((0.35, 0.7, 0.97)):
                V += [p + (u * math.cos(t) + w * math.sin(t)) * R * m + d * k * (0.0 if m < 0.9 else -0.005) for t in A]
            for i in range(seg): F.append([0, 1 + i, 1 + (i + 1) % seg])
            for j in range(2):
                for i in range(seg): x, y = 1 + j * seg + i, 1 + j * seg + (i + 1) % seg; F.append([x, x + seg, y + seg, y])
            g = Geo(V, F); T = g.tris()[0]; nn = np.cross(g.V[T[1]] - g.V[T[0]], g.V[T[2]] - g.V[T[0]])
            if nn @ (d * k) < 0: g.flip()
            s.add(g, end, None, wear=0, fn=lambda V, N, p=p, R=R, e=end: rgb(e) * (0.72 + 0.28 * np.cos(np.linalg.norm(V - p, axis=1) / R * 16))[:, None])
        return s

    def plank(s, a, b, w=0.24, t=0.06, c=0x8a6440, c2=0x5a3e28, sd=0, up=(0, 0, 1), warp=0.02, spike=False):
        """a board from a to b; up = direction of its broad face"""
        a, b, up = np.array(a, float), np.array(b, float), np.array(up, float); d = b - a; L = np.linalg.norm(d); d /= L; n = up - d * (up @ d); n /= np.linalg.norm(n); m = np.cross(d, n)
        g = cube(w, L, t, min(0.02, t * 0.3), 1, 0.3); q = rs(sd); y = g.V[:, 1] / L
        if spike: k = np.clip((y - 0.5 + 0.34 / L) / (0.34 / L), 0, 1); g.V[:, 0] *= 1 - k * 0.96
        g.V[:, 2] += warp * np.sin(y * 3 + sd) + (vn(g.V + sd * 5, 5, sd) - 0.5) * 0.016; g.V[:, 0] += (vn(g.V * [0, 1, 0] + sd, 6, sd) - 0.5) * 0.03; g.V[:, 1] += (np.abs(y) > 0.49) * (vn(g.V * [1, 0, 0] + sd, 16, sd) - 0.5) * 0.07 * (0 if spike else 1)
        g.V = (a + b) / 2 + g.V @ np.array([m, d, n]); ax = np.abs(d); f = 11 - 9.5 * ax
        return s.add(g, mix(c, c2, q.uniform(0, 0.45)), c2, gr=0.34, f=f, wear=0.7, sd=sd)

    def band(s, a, b, r, w=0.12, c=0x4a4650, spec=0.35):   # an iron hoop round a beam along a→b centre
        a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); m = (a + b) / 2
        s.add(tube([m - d * w / 2, m - d * w / 2 * 0.99, m + d * w / 2 * 0.99, m + d * w / 2], [r * 0.97, r, r, r * 0.97], 16), c, 0x2a2832, gr=0.2, spec=spec); return s

    def rivets(s, pts, r=0.03, c=0x9a8a70, spec=0.5):
        s.add(join([sphere(r, 1).at(*p) for p in pts]), c, spec=spec, wear=0); return s

    # the danger edge: crimson cloth lashed along the edge that hurts, with a thin ember line. top = jump over it, bottom = slide under it
    def danger(s, x0, x1, y, z=0.0, r=0.085, sag=0.0, sd=1, line3=True):
        n = max(8, int((x1 - x0) / 0.16)); P = line((x0, y, z), (x1, y, z), n, sag); P[:, 1] += 0.012 * np.sin(np.arange(n) * 1.9 + sd)
        s.add(tube(P, r, 10, prof=lambda t, a: 1 + 0.1 * np.sin(a * 2 + t * 55) + 0.05 * np.sin(t * 90)), CRIMSON, CRIMSON_D, gr=0.3, f=(7, 3, 3), wear=0.5)
        for k in range(max(2, int((x1 - x0) / 0.62))):
            x = x0 + (k + 0.5) * (x1 - x0) / max(2, int((x1 - x0) / 0.62)); s.add(tube([(x - 0.03, y - sag * 0.8, z), (x + 0.03, y - sag * 0.8, z)], r * 1.17, 10), 0xe8c88a, 0xa8824a, gr=0.3)
        if line3: Q = P + [0, 0, r * 1.02]; s.glow(tube(Q, 0.017, 5), EMBER, 0xff8a4a, lit=0.5)
        return s

    def pennant(s, x, y, z=0.0, w=0.42, h=0.62, sd=0, side=1):   # crimson pennant: "go round it"
        g = cloth(w, h, 7, 7, 0.05, 1.3, 0, sd); t = -g.V[:, 1] / h; g.V[:, 0] *= 1 - 0.0 * t; k = np.clip((t - 0.62) / 0.38, 0, 1); g.V[:, 1] += k * 0.16 * (1 - np.abs(g.V[:, 0]) / (w / 2)) * h
        s.add(g.at(x, y, z), CRIMSON, CRIMSON_D, gr=0.24, wear=0.2, ang=60)
        s.add(tube(line((x - w * 0.62, y + 0.02, z), (x + w * 0.62, y + 0.02, z), 3), 0.03, 7), 0x3a2a20)
        d = prism([(0, 0.09), (-0.07, 0), (0, -0.09), (0.07, 0)], 0.014, 0); s.add(d.at(x, y - h * 0.4, z + 0.07), 0xf0c060, spec=0.3)
        return s

    def grass(s, x, z, n=14, h=0.3, r=0.2, c=0x4a7a34, c2=0x8aa848, sd=0, y=0):
        g = blade_tuft(n, h, r, sd); return s.add(g.at(x, y, z), c, c2, wear=0, ang=180, fn=lambda V, N, y=y, h=h, c=c, c2=c2: mix(c, c2, np.clip((V[:, 1] - y) / h, 0, 1)[:, None]) * (0.55 + 0.5 * np.clip((V[:, 1] - y) / h, 0, 1))[:, None])

    def moss(s, g, c=0x5a7a34, c2=0x3a5a28, thick=0.03, noise=0.55, up=0.45, sd=3, tris=260, f=2.2): return s.add(capof(g, thick, up, sd, noise, f, tris), c, c2, gr=0.4, f=(8, 8, 8), wear=0.2)
    def snow(s, g, thick=0.07, noise=0.85, up=0.35, sd=3, tris=340): return s.add(capof(g, thick, up, sd, noise, 1.6, tris), 0xf4f8ff, 0xc8d8f0, gr=0.12, f=(3, 3, 3), wear=0.1, spec=0.08)

    # --- finish ---
    def bake(s, rays=36):
        lit = [p for p in s.P if not p['glow']]; out = {}
        VV, TT, o = [], [], 0
        for p in lit: t = p['g'].tris(); p['T'] = t; VV.append(p['g'].V); TT.append(t + o); o += len(p['g'].V)
        if lit:
            A = np.vstack(VV); T = np.vstack(TT); polys = [tuple(int(i) for i in t) for t in T]
            if s.ground: k = len(A); A = np.vstack([A, [[-9, -0.002, -9], [9, -0.002, -9], [9, -0.002, 9], [-9, -0.002, 9]]]); polys += [(k, k + 2, k + 1), (k, k + 3, k + 2)]
            tree = BVHTree.FromPolygons([tuple(v) for v in A], polys)
            q = rs(7); u, v = np.arange(rays) / rays + 0.5 / rays, (np.arange(rays) * 0.618034) % 1; ph = 2 * PI * v; ct = np.sqrt(1 - u); st = np.sqrt(u); H = np.stack([np.cos(ph) * st, np.sin(ph) * st, ct], 1)
        gl = [p for p in s.P if p['glow']]; LP = None
        if gl and lit:
            LP, LC = [], []
            for p in gl:
                t = p['g'].tris(); V = p['g'].V; a, b, c = V[t[:, 0]], V[t[:, 1]], V[t[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n = max(1, min(24, len(t))); ix = rs(1).choice(len(t), n, p=ar / ar.sum())
                LP.append(((a + b + c) / 3)[ix]); LC.append(np.tile(rgb(p['c']) * p['lit'] * ar.sum() / n, (n, 1)))
            LP, LC = np.vstack(LP), np.vstack(LC)
        o = 0; L = []
        for p in lit:
            g = p['g']; V, T = g.V, p['T']; N = g.vnor(); f = p['f']; nz = fbm(V * f + p['sd'], 1.0, p['sd'])
            if p['fn']: C = np.array(p['fn'](V, N), float) * (1 + p['gr'] * 0.5 * (nz - 0.5))[:, None]
            else:
                C = np.tile(rgb(p['c']), (len(V), 1))
                if p['c2'] is not None: C = mix(p['c'], p['c2'], np.clip((nz - 0.36) / 0.34, 0, 1)[:, None])
                C = C * (1 + p['gr'] * (vn(V * f * 2.3 + 9, 1.0, p['sd'] + 1) - 0.5) * 2)[:, None]
            if p['wear']:   # worn edges and creases from the curvature
                cv, ct2 = np.zeros(len(V)), np.zeros(len(V))
                for a, b in ((0, 1), (1, 2), (2, 0)):
                    i, j = np.r_[T[:, a], T[:, b]], np.r_[T[:, b], T[:, a]]; d = V[j] - V[i]; d /= np.maximum(1e-9, np.linalg.norm(d, axis=1, keepdims=True)); np.add.at(cv, i, -np.sum(N[i] * d, 1)); np.add.at(ct2, i, 1)
                cv /= np.maximum(1, ct2); k = np.clip(cv - 0.06, 0, 0.5) * 2 * p['wear'] * (0.55 + 0.9 * nz); C = C + (np.minimum(1, C * 1.5 + 0.1) - C) * k[:, None]; C = C * (1 - np.clip(-cv - 0.02, 0, 0.5) * 1.1 * min(1, p['wear'] * 2))[:, None]
            if s.ao:
                ao = np.zeros(len(V))
                for i in range(len(V)):
                    n = N[i]; t = np.cross(n, [0.31, 0.71, 0.63]); l = np.linalg.norm(t); t = t / l if l > 1e-6 else np.array([1.0, 0, 0]); b = np.cross(n, t); D = H @ np.array([t, b, n]); org = Vector(V[i] + n * 0.006); h = 0.0
                    for d in D:
                        r = tree.ray_cast(org, Vector(d), s.reach)
                        if r[0] is not None: h += 1 - r[3] / s.reach * 0.75
                    ao[i] = h / rays
                k = np.clip(1 - 1.05 * s.ao * ao, p.get('mn', 0.16), 1); C = C * (k ** 1.05)[:, None] * (1 + (1 - k)[:, None] * np.array([-0.06, -0.05, 0.1]))
            if LP is not None:
                d = LP[None] - V[:, None]; r2 = np.sum(d * d, 2) + 0.012; w = np.clip(np.sum(d * N[:, None], 2) / np.sqrt(r2) * 0.8 + 0.2, 0, 1) / r2; C = C + np.minimum(0.75, (w @ LC) * 0.5) * (0.3 + C)
            L.append(dict(V=V, T=T, C=np.clip(C, 0, 1), S=p['spec'], ang=p['ang']))
        if L: out['lit'] = pack(L)
        if gl:
            Q = []
            for p in gl:
                V, T = p['g'].V, p['g'].tris(); nz = fbm(V * 4 + 1, 1.0, p['sd']); C = np.array(p['fn'](V, None), float) if p['fn'] else (mix(p['c'], p['c2'], np.clip((nz - 0.35) / 0.3, 0, 1)[:, None]) if p['c2'] is not None else np.tile(rgb(p['c']), (len(V), 1)))
                Q.append(dict(V=V, T=T, C=np.clip(C, 0, 1), S=0, ang=180))
            out['glow'] = pack(Q)
        return out


def pack(L):
    """split corners by smoothing angle, weld, → arrays"""
    P, Nn, Cc, S, I, o = [], [], [], [], [], 0
    for p in L:
        V, T, C = p['V'], p['T'], p['C']; a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-9; T, fn, ar = T[ok], fn[ok], ar[ok]
        if not len(T): continue
        u = fn / ar[:, None]; m = len(T); cs = math.cos(math.radians(p['ang']))
        cv = T.ravel(); cf = np.repeat(np.arange(m), 3); od = np.argsort(cv, kind='stable'); st = np.searchsorted(cv[od], np.arange(len(V) + 1)); CN = np.zeros((3 * m, 3))
        for v in range(len(V)):
            q = od[st[v]:st[v + 1]]
            if not len(q): continue
            f = cf[q]; D = u[f] @ u[f].T; W = (D >= cs) * ar[f][None]; CN[q] = W @ u[f]
        CN /= np.maximum(1e-9, np.linalg.norm(CN, axis=1, keepdims=True)); key = np.c_[cv, np.round(CN * 40).astype(int)]
        uq, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
        P.append(V[cv[ix]]); Nn.append(CN[ix]); Cc.append(C[cv[ix]]); S.append(np.full(len(ix), p['S'])); I.append(inv + o); o += len(ix)
    P, N, C, S, I = np.vstack(P), np.vstack(Nn), np.vstack(Cc), np.concatenate(S), np.concatenate(I)
    # order vertices by first use: small index deltas
    first = np.full(len(P), -1); order = []; n = 0
    for i in I:
        if first[i] < 0: first[i] = n; order.append(i); n += 1
    order = np.array(order); return dict(P=P[order], N=N[order], C=C[order], S=S[order], I=first[I])
