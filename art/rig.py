"""python art/rig.py <boss …> → art/out/rig_<boss>.bin
The jointed creatures. The game's own builder gives the rough forms (node art/rigx.js <build> art/rig, not kept in git); here they are
sculpted in Blender: overlapping flesh is fused into one skin (voxel remesh), given relief (folds, veins, cracks, scales), painted
from the rough form, shaded by its hollows and by ambient occlusion of the whole standing body, then thinned to a budget.
Same cache keys and local frames as the rough parts, so the rigs and their animation do not know the difference."""
import sys, os, json, time, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import kit, pack
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.environ.get('RIGSRC', HERE + '/rig')


# ---------- reading the rough parts ----------
def load(k):
    H = json.load(open(f'{SRC}/{k}.json')); B = np.fromfile(f'{SRC}/{k}.bin', '<f4'); out = []
    for h in H:
        if h.get('same') is not None: continue
        a, n = h['P']; P = B[a:a + n].reshape(-1, 3).astype(float); C = B[h['C'][0]:h['C'][0] + h['C'][1]].reshape(-1, 3).astype(float) if h['C'] else np.ones_like(P)
        S = B[h['S'][0]:h['S'][0] + h['S'][1]].astype(float) if h['S'] else np.zeros(len(P)); out.append(dict(key=h['key'], part=h['part'], P=P, C=C, S=S, M=np.array(h['mw']).reshape(4, 4).T))
    return out


def weld(P, C, S):
    q = np.round(P * 4e4).astype(np.int64); u, ix, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); T = inv.reshape(-1, 3)
    n = np.maximum(1, np.bincount(inv, minlength=len(u)))[:, None]; CC = np.zeros((len(u), 3)); np.add.at(CC, inv, C); SS = np.bincount(inv, S, len(u)) / n[:, 0]
    ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); return P[ix], T[ok], CC / n, SS


def comps(n, T):
    p = np.arange(n)
    while True:
        m = np.minimum(np.minimum(p[T[:, 0]], p[T[:, 1]]), p[T[:, 2]]); q = p.copy()
        for k in range(3): np.minimum.at(q, T[:, k], m)
        q = q[q]
        if (q == p).all(): break
        p = q
    return p


class Shell:
    def __init__(s, V, T, C, S): s.V, s.T, s.C, s.S = V, T, C, S; s.lo, s.hi = V.min(0), V.max(0); s.d = np.sort(s.hi - s.lo); s.c = C.mean(0); s.sp = float(S.mean())
    def geo(s): return Geo(s.V, [list(t) for t in s.T])
    def closed(s):
        E = np.sort(np.vstack([s.T[:, [0, 1]], s.T[:, [1, 2]], s.T[:, [2, 0]]]), axis=1); return (np.unique(E, axis=0, return_counts=True)[1] == 2).all()


def shells(r):
    V, T, C, S = weld(r['P'], r['C'], r['S']); p = comps(len(V), T); out = []; root = p[T[:, 0]]
    od = np.argsort(root, kind='stable'); Ts = T[od]; rs_ = root[od]; cut_ = np.r_[0, np.flatnonzero(np.diff(rs_)) + 1, len(rs_)]
    for a, b in zip(cut_[:-1], cut_[1:]):
        t = Ts[a:b]; ix, inv = np.unique(t.ravel(), return_inverse=True); out.append(Shell(V[ix], inv.reshape(-1, 3), C[ix], S[ix]))
    return out


# ---------- sculpting ----------
def near(tree, C, S, T, V, P):
    """colour and gloss of the rough form at each point of the sculpted one"""
    c, s = np.zeros((len(P), 3)), np.zeros(len(P))
    for i, p in enumerate(P):
        h = tree.find_nearest(Vector(p))
        if h[2] is None: continue
        a, b, d = T[h[2]]; va, vb, vd = V[a], V[b], V[d]; q = np.array(h[0]); n = np.cross(vb - va, vd - va); nn = max(1e-12, n @ n)
        w1 = np.cross(vd - vb, q - vb) @ n / nn; w2 = np.cross(va - vd, q - vd) @ n / nn; w1, w2 = min(1, max(0, w1)), min(1, max(0, w2)); w3 = max(0, 1 - w1 - w2); t = w1 + w2 + w3
        c[i] = (C[a] * w1 + C[b] * w2 + C[d] * w3) / t; s[i] = (S[a] * w1 + S[b] * w2 + S[d] * w3) / t
    return c, s


def nbr(T, n):
    i, j = np.r_[T[:, 0], T[:, 1], T[:, 2]], np.r_[T[:, 1], T[:, 2], T[:, 0]]; return np.r_[i, j], np.r_[j, i]


def blur(X, I, J, n, it=1, k=0.5):
    w = np.maximum(1, np.bincount(I, minlength=n)).astype(float); X = np.array(X, float)
    for _ in range(it):
        if X.ndim == 1: a = np.bincount(I, X[J], n) / w
        else: a = np.stack([np.bincount(I, X[J, q], n) / w for q in range(X.shape[1])], 1)
        X = X * (1 - k) + a * k
    return X


def cavity(V, T, N, it=0):
    """> 0 on ridges, < 0 in creases"""
    I, J = nbr(T, len(V)); d = V[J] - V[I]; d /= np.maximum(1e-9, np.linalg.norm(d, axis=1, keepdims=True)); w = np.maximum(1, np.bincount(I, minlength=len(V))); c = -np.bincount(I, np.sum(N[I] * d, 1), len(V)) / w
    return blur(c, I, J, len(V), it) if it else c


def voro(P, f, sd=0):
    """distances to the nearest and the second nearest cell point"""
    Q = P * f; B = np.floor(Q).astype(np.int64); d1, d2, id1 = np.full(len(Q), 9.0), np.full(len(Q), 9.0), np.zeros(len(Q))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                i, j, k = B[:, 0] + a, B[:, 1] + b, B[:, 2] + c; h = [kit._h(i, j, k, sd + q * 31) for q in range(3)]
                d = np.sqrt((i + 0.15 + 0.7 * h[0] - Q[:, 0]) ** 2 + (j + 0.15 + 0.7 * h[1] - Q[:, 1]) ** 2 + (k + 0.15 + 0.7 * h[2] - Q[:, 2]) ** 2); m = d < d1
                d2 = np.where(m, d1, np.minimum(d2, d)); id1 = np.where(m, h[0], id1); d1 = np.where(m, d, d1)
    return d1, d2, id1


def solid(s):
    """a form left open (sleeve, gown) is capped, otherwise it has no inside to fill"""
    if s.closed(): return s
    bm = to_bm(s.geo()); es = [e for e in bm.edges if len(e.link_faces) == 1]
    if es: bmesh.ops.holes_fill(bm, edges=es, sides=0)
    left = [e for e in bm.edges if len(e.link_faces) == 1]
    if left: bmesh.ops.edgeloop_fill(bm, edges=left)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); g = from_bm(bm); return Shell(g.V, g.tris(), s.C, s.S)


# ---------- brushes: clay that is fused into the skin, strokes that cut or raise it ----------
S2 = (-1, 1)
def ell(x, y, z, rx, ry, rz, ax=0, ay=0, az=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(ax, ay, az).at(x, y, z)
def musc(P, R, seg=12, flat=1.0, n=5): return tube(spline(P, n), R, seg, flat=flat)
def st(P, r, h, c=0.0, n=4, fade=True): return dict(P=spline(P, n) if len(P) > 1 else np.array(P, float), r=r, h=h, c=c, fade=fade)
def st2(P, *a, **k): return [st([(s * p[0], p[1], p[2]) for p in P], *a, **k) for s in S2]
def pair(f): return [f(s) for s in S2]


def strokes(V, L):
    h, c = np.zeros(len(V)), np.ones(len(V))
    for s in L:
        P, r = s['P'], s['r']; lo, hi = P.min(0) - r * 2.6, P.max(0) + r * 2.6; ix = np.flatnonzero(((V > lo) & (V < hi)).all(1))
        if not len(ix): continue
        X = V[ix]; best, at = np.full(len(ix), 1e9), np.zeros(len(ix)); n = len(P)
        if n == 1: best = np.sum((X - P[0]) ** 2, 1); at[:] = 0.5
        for i in range(n - 1):
            a, d = P[i], P[i + 1] - P[i]; q = np.clip((X - a) @ d / max(1e-9, d @ d), 0, 1); e = np.sum((X - a - q[:, None] * d) ** 2, 1); m = e < best; best = np.where(m, e, best); at = np.where(m, (i + q) / (n - 1), at)
        w = np.exp(-best / (r * r)) * (np.clip(np.sin(at * PI) * 2.2, 0, 1) if s['fade'] and n > 1 else 1); h[ix] += w * s['h']; c[ix] *= 1 + s['c'] * w
    return h, c


# relief(V, N, u) → height (in units of u), colour factor or (factor, tint, amount). u = body scale: sizes below are for a man-high body
def hide(V, N, u):   # thick skin: pores, a few warts, veins; the folds are strokes
    P = V / u; q = fbm(P, 2.1, 9); d1, d2, _ = voro(P, 13, 3); wart = np.clip(0.3 - d1, 0, 1) / 0.3 * (vn(P, 3.6, 8) > 0.7); f = fbm(P * [1, 2.4, 1], 11, 4); p1, p2, _ = voro(P, 22, 6)
    h = 0.011 * wart + 0.007 * (f - 0.5) + 0.003 * np.clip((p2 - p1) / 0.3, 0, 1); return h, (1 + 0.12 * wart + 0.42 * (q - 0.5) + 0.22 * (f - 0.5)) * (0.94 + 0.07 * np.clip((p2 - p1) / 0.25, 0, 1))


def rockskin(V, N, u):
    P = V / u; d1, d2, i = voro(P + 0.12 * fbm(P, 5, 2)[:, None], 4.6, 5); e = np.clip((d2 - d1) / 0.16, 0, 1); e = e * e * (3 - 2 * e); b1, b2, j = voro(P, 11, 8); g = np.clip((b2 - b1) / 0.13, 0, 1)
    h = 0.034 * e - 0.026 + 0.012 * (i - 0.5) * e + 0.009 * g + 0.012 * (fbm(P, 8, 3) - 0.5); hot = (1 - e) ** 1.5; return h, (0.55 + 0.5 * e + 0.2 * (i - 0.5)) * (0.86 + 0.14 * g), (1.0, 0.33, 0.05), np.clip(hot * 1.15 * np.clip(fbm(P, 1.7, 11) * 2.6 - 0.75, 0, 1), 0, 1)


def coat(V, N, u):   # short hair lying over muscle
    P = V / u; s = fbm(P * [16, 4.5, 16], 1.0, 3); q = fbm(P, 2.4, 5); v = np.clip(ridge(P, 2.8, 21) - 0.94, 0, 1) / 0.06; return 0.010 * (s - 0.5) + 0.004 * v, 1 + 0.26 * (s - 0.5) + 0.22 * (q - 0.5)


def smooth(V, N, u):
    P = V / u; q = fbm(P, 3.0, 5); return 0.005 * (fbm(P, 7, 3) - 0.5), 1 + 0.2 * (q - 0.5)


def lattice(p, q, tip=0.55):
    """overlapping scales: p runs along the body (tips towards +p), q round it; → height 0..1, shade, id"""
    o = np.floor(p); b = q + 0.5 * (o.astype(np.int64) & 1); j = np.floor(b); x = (b - j - 0.5) * 2; y = p - o; e = np.clip((1 - np.abs(x) ** 2.2 * tip - y) / 0.22, 0, 1); lower = 1 - e; h = e * (0.45 + 0.55 * y) + lower * 0.12
    ridge_ = np.clip(1 - np.abs(x) * 3.2, 0, 1) * e; return h + 0.18 * ridge_, 0.60 + 0.44 * e - 0.25 * e * (1 - y) + 0.12 * ridge_, kit._h(o.astype(np.int64), j.astype(np.int64), 0 * o.astype(np.int64), 5)


def scales(V, N, u, row=0.17, wide=0.2, amp=0.050):   # serpent: the body runs along z, the head is towards +z
    P = V / u; R = np.hypot(P[:, 0], P[:, 1]); a = np.arctan2(P[:, 0], P[:, 1]); r0 = max(0.05, float(np.median(R))); n = max(8, round(2 * PI * r0 / wide)); h, k, i = lattice(-P[:, 2] / row + 40, (a + PI) / (2 * PI) * n); bel = np.clip((-P[:, 1] / np.maximum(1e-3, R) - 0.62) / 0.12, 0, 1)
    pl = P[:, 2] / (row * 1.1); f = pl - np.floor(pl); hb = np.clip(f / 0.8, 0, 1) - np.clip((f - 0.8) / 0.2, 0, 1); h = h * (1 - bel) + hb * bel; k = k * (1 - bel) + (0.68 + 0.4 * hb) * bel; return amp * (h - 0.4), 1.3 * k * (0.86 + 0.28 * i)


def crag(V, N, u):   # dragon hide: plates of different size
    P = V / u; d1, d2, i = voro(P, 8.5, 5); e = np.clip((d2 - d1) / 0.24, 0, 1); q = fbm(P, 2.4, 5); return 0.016 * e * (0.6 + 0.8 * i) + 0.01 * (fbm(P, 9, 3) - 0.5), (0.66 + 0.40 * e) * (0.90 + 0.2 * i) * (1 + 0.3 * (q - 0.5))


def plume(V, N, u):   # breast plumage laid in rows from the neck backwards
    P = V / u; R = np.hypot(P[:, 0], P[:, 1]); a = np.arctan2(P[:, 0], P[:, 1]); h, k, i = lattice(-P[:, 2] / 0.13 + 40 + 0.0 * R, (a + PI) / (2 * PI) * 22, 0.7); return 0.022 * (h - 0.4), k * (0.88 + 0.24 * i)


def mane(V, N, u):   # a thick pelt: tufts lying downwards
    P = V / u; a = np.arctan2(P[:, 0], P[:, 2]); w = fbm(P, 2.2, 3); R = np.hypot(P[:, 0], P[:, 2]); h, k, i = lattice(-P[:, 1] / 0.17 + 40 + 1.4 * w, (a + PI) / (2 * PI) * 15 + 1.2 * w, 0.85); s = fbm(P * [15, 4, 15], 1.0, 3)
    return 0.034 * (h - 0.4) + 0.016 * (s - 0.5), (0.72 + 0.32 * k) * (0.9 + 0.2 * i) * (1 + 0.24 * (s - 0.5))


def weave(V, N, u):   # heavy cloth: long folds
    P = V / u; a = np.arctan2(P[:, 0], P[:, 2]); f = np.sin(a * 17 + 2.2 * fbm(P, 1.7, 3) * 3) * np.clip(0.5 + 0.0 * P[:, 1], 0, 1); g = fbm(P, 3.2, 8); return 0.010 * f * (0.4 + g), 1 + 0.10 * f + 0.24 * (g - 0.5)


def wet(V, N, u):   # sand and dust held together by wind
    P = V / u; r = np.sin(P[:, 1] * 62 + 7 * fbm(P, 2.6, 3)); g = fbm(P, 3.2, 8); return 0.005 * r + 0.012 * (g - 0.5), 1 + 0.07 * r + 0.3 * (g - 0.5)


# ---------- one part ----------
def tint(hexes): return np.array([rgb(h) for h in hexes])


def sculpt(L, tris, u, relief, vox, sm=3, clay=(), lines=(), soft=6, ang=180, over=(), even=1.7, esm=1, tone=None):
    """L = overlapping flesh shells, clay = forms laid on them → one skin with relief: V, T, C, S"""
    V0 = np.vstack([s.V for s in L]); o = np.cumsum([0] + [len(s.V) for s in L[:-1]]); T0 = np.vstack([s.T + a for s, a in zip(L, o)]); C0 = np.vstack([s.C for s in L]); S0 = np.concatenate([s.S for s in L])
    tree = BVHTree.FromPolygons([tuple(v) for v in V0], [tuple(int(i) for i in t) for t in T0]); v = vox * u; A = Geo(V0, [list(t) for t in T0])
    for c in clay: A = A + c
    ob = to_obj(A); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = v; m.adaptivity = 0; q = ob.modifiers.new('s', 'SMOOTH'); q.factor = 0.5; q.iterations = sm
    g = from_obj(ob); T = g.tris(); n = len(g.V); I, J = nbr(T, n); C, S = near(tree, C0, S0, T0, V0, g.V); C = blur(C, I, J, n, soft)
    N = blur(g.vnor(), I, J, n, 2); h, c = strokes(g.V, lines); g.V = g.V + N * h[:, None]; N = g.vnor(); r = relief(g.V, N, u); g.V = g.V + N * (r[0] * u)[:, None]
    # the hollows are measured on the dense sculpt and painted in
    N = g.vnor(); cv = np.clip(blur(cavity(g.V, T, N), I, J, n, 2) / 0.15, -1, 1); C = C * (np.array(r[1]) * c * (1 + 0.36 * np.minimum(cv, 0) + 0.26 * np.maximum(cv, 0)))[:, None]
    if tone: C = tone(g.V, C)
    if len(r) > 2: C = mix2(C, np.array(r[2]), r[3])
    if over:
        VO = np.vstack([s.V for s in over]); oo = np.cumsum([0] + [len(s.V) for s in over[:-1]]); TO = np.vstack([s.T + q for s, q in zip(over, oo)]); to = BVHTree.FromPolygons([tuple(q) for q in VO], [tuple(int(i) for i in q) for q in TO]); lim = 0.13 * u
        for i in range(n):
            q = to.find_nearest(Vector(g.V[i]), lim)
            if q[0] is None: continue
            nn = np.array(q[1]); e = g.V[i] - np.array(q[0]); s_ = e @ nn
            if abs(nn @ N[i]) > 0.35 and (nn @ N[i]) > 0 and s_ > -0.012 * u: g.V[i] = np.array(q[0]) - nn * 0.012 * u
    if even:
        p, q, w = g.V[T[:, 0]], g.V[T[:, 1]], g.V[T[:, 2]]; area = float(np.linalg.norm(np.cross(q - p, w - p), axis=1).sum() / 2); v2 = max(v, math.sqrt(2 * area / (even * tris)))
        ob = to_obj(g); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = v2; m.adaptivity = 0; q = ob.modifiers.new('s', 'SMOOTH'); q.factor = 0.5; q.iterations = esm; d = decimate(from_obj(ob), tris)
    else: d = decimate(g, tris)
    D = d.tris(); dt = BVHTree.FromPolygons([tuple(v) for v in g.V], [tuple(int(i) for i in t) for t in T]); C, S = near(dt, np.clip(C, 0, 1), S, T, g.V, d.V); return dict(V=d.V, T=D, C=C, S=S, ang=ang)


def piece(g, c, spec=0.0, ang=50):
    """a finished painted form; c = colour or fn(V) -> colours"""
    T = g.tris(); C = c(g.V) if callable(c) else np.tile(rgb(c), (len(g.V), 1)); return dict(V=g.V, T=T, C=np.array(C, float), S=np.full(len(g.V), spec), ang=ang)


def tufts(b, n, L, w, cols, comb=(0, -1, -0.3), where=None, sd=1, lift=0.35):
    """locks of fur growing out of a sculpted skin: three-sided spikes, combed, darker at the root"""
    V, T = b['V'], b['T']; p, q, r = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(q - p, r - p); ar = np.linalg.norm(fn, axis=1); fn = fn / np.maximum(1e-9, ar)[:, None]; c = (p + q + r) / 3; pr = ar * (where(c, fn) if where else 1); R = rs(sd); ix = R.choice(len(T), n, p=pr / pr.sum())
    a, d = R.uniform(size=n) ** 0.5, R.uniform(size=n); P = (1 - a)[:, None] * p[ix] + (a * (1 - d))[:, None] * q[ix] + (a * d)[:, None] * r[ix]; N = fn[ix]; k = np.array(comb, float); k = k - N * (N @ k)[:, None]; k = k / np.maximum(1e-6, np.linalg.norm(k, axis=1, keepdims=True)) + R.normal(size=(n, 3)) * 0.22
    D = k + N * lift; D /= np.linalg.norm(D, axis=1, keepdims=True); s = np.cross(N, D); s /= np.maximum(1e-6, np.linalg.norm(s, axis=1, keepdims=True)); l = L * R.uniform(0.65, 1.2, n)[:, None]; ww = w * R.uniform(0.75, 1.25, n)[:, None]; B = P - N * 0.25 * ww
    VV = np.stack([B + s * ww, B - s * ww, B + N * ww * 0.9 + D * 0.2 * l, P + D * l * 0.62 + N * ww * 0.35 + s * ww * 0.55, P + D * l * 0.62 + N * ww * 0.35 - s * ww * 0.55, P + D * l - N * ww * 0.3], 1).reshape(-1, 3); o = np.arange(n)[:, None] * 6
    F = np.concatenate([o + np.array([[i, j, m]]) for i, j, m in ((0, 2, 3), (2, 4, 3), (1, 4, 2), (3, 4, 5))], 0).reshape(-1, 3); col = tint(cols)[R.randint(0, len(cols), n)]; sh = np.array([0.62, 0.62, 0.8, 1.0, 1.0, 1.1]); return dict(V=VV, T=F, C=np.clip((col[:, None, :] * sh[None, :, None]).reshape(-1, 3), 0, 1), S=np.zeros(len(VV)), ang=70)


def mix2(A, b, t): return A + (b - A) * np.clip(t, 0, 1)[:, None]


def kept(L, ratio, u, wear=0.6):
    """everything that is not flesh keeps its own shape: thinned where it is finer than anyone can see, worn on its edges"""
    out = []
    for s in L:
        V, T, C, S = s.V, s.T, s.C, s.S; size = s.d[2] / u; n = len(T); want = max(12 if n > 40 else n, int(n * ratio * min(1.0, 0.45 + size * 1.6)))
        if n > 60 and want < n * 0.92:
            g = decimate(Geo(V, [list(t) for t in T]), want); D = g.tris()
            if len(D) >= 8: tr = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(int(i) for i in t) for t in T]); C, S = near(tr, C, S, T, V, g.V); V, T = g.V, D
        N = Geo(V, [list(t) for t in T]).vnor(); c = np.clip(cavity(V, T, N) - 0.05, -0.5, 0.5); nz = fbm(V / u, 9, 3); up = np.clip(c, 0, 0.5) * 2 * wear * (0.5 + nz); lo = np.clip(-c - 0.03, 0, 0.5)
        C = C + (np.minimum(1, C * 1.55 + 0.06) - C) * up[:, None]; C = C * (1 - lo * 0.9)[:, None] * (1 + 0.24 * (fbm(V / u, 5, 7) - 0.5))[:, None]; out.append(dict(V=V, T=T, C=C, S=S, ang=48))
    return out


def shade(parts, u, rays=40, reach=0.55, low=0.16, power=0.95, wet=()):
    """ambient occlusion of the whole body at rest (root space), and light from above"""
    VV, TT, o = [], [], 0
    for r in parts:
        for p in r['L']:
            W = p['V'] @ r['M'][:3, :3].T + r['M'][:3, 3]; p['W'] = W; VV.append(W); TT.append(p['T'] + o); o += len(W)
    A, T = np.vstack(VV), np.vstack(TT); tree = BVHTree.FromPolygons([tuple(v) for v in A], [tuple(int(i) for i in t) for t in T]); hu = float(np.ptp(A[:, 1])); R = reach * u
    q = (np.arange(rays) + 0.5) / rays; w = (np.arange(rays) * 0.618034) % 1; ph = 2 * PI * w; ct, st = np.sqrt(1 - q), np.sqrt(q); H = np.stack([np.cos(ph) * st, np.sin(ph) * st, ct], 1)
    for r in parts:
        fl = np.linalg.det(r['M'][:3, :3]) < 0
        for p in r['L']:
            W, Tq = p['W'], p['T']; N = Geo(W, [list(t) for t in Tq]).vnor() * (-1 if fl else 1); a = np.zeros(len(W))
            for i in range(len(W)):
                n = N[i]; h = np.array([0, 0, 1.0]) if abs(n[2]) < 0.9 else np.array([1.0, 0, 0]); x = np.cross(h, n); x /= max(1e-9, np.linalg.norm(x)); y = np.cross(n, x); D = H[:, :1] * x + H[:, 1:2] * y + H[:, 2:] * n; b = Vector(W[i] + n * 0.012 * u); s = 0.0
                for d in D:
                    t = tree.ray_cast(b, Vector(d), R)
                    if t[3] is not None: s += 1 - 0.75 * t[3] / R
                a[i] = 1 - s / rays
            I, J = nbr(Tq, len(W)); a = blur(a, I, J, len(W), 1); k = np.clip(low + (1.18 - low) * np.clip(a, 0, 1) ** power, 0, 1.06); g = 0.9 + 0.12 * np.clip((W[:, 1] - A[:, 1].min()) / max(1e-6, hu), 0, 1) + 0.05 * N[:, 1]
            if len(wet): k = np.where(np.min(np.linalg.norm(p['C'][:, None] - tint(wet)[None], axis=2), axis=1) < 0.09, np.maximum(k, 0.86), k)   # an eye catches light even in its socket
            sh = np.array([0.80, 0.86, 1.10]) * 0.5 + 0.5   # the shade leans to blue
            p['C'] = np.clip(p['C'] * (k * g)[:, None] * (1 + (sh - 1) * (1 - np.clip(k, 0, 1))[:, None]), 0, 1)


def packs(L):
    """like kit.pack, but gloss is kept per vertex"""
    Q = [dict(V=p['V'], T=p['T'], C=np.c_[p['C'], p['S']], S=0, ang=p['ang']) for p in L]; m = pack4(Q); return m


def pack4(L):
    m = kit.pack([dict(V=p['V'], T=p['T'], C=p['C'], S=0, ang=p['ang']) for p in L]); m['S'] = np.clip(m['C'][:, 3], 0, 1); m['C'] = m['C'][:, :3]; return m


def build(k, B):
    t0 = time.time(); R = load(k); u = B.get('u', 1.0); out = {}; parts = []; rep_ = []
    fl = tint(B.get('flesh', []))
    for r in R:
        if r['key'] == '?' or r['key'].startswith('lt:') or any(r['key'].startswith(q) for q in B.get('skip', [])): continue
        sh = shells(r)
        if r['part'] == 'glow': out.setdefault(r['key'], {})['glow'] = dict(kit.pack([dict(V=s.V + np.array(B.get('shift', {}).get(r['key'], (0, 0, 0))), T=s.T, C=s.C, S=0, ang=180) for s in kept_glow(sh, u)])); continue
        cfg = dict(B, **B.get('parts', {}).get(r['key'], {})); F, K = [], []; v = cfg.get('vox', 0.03); uu = cfg.get('u', u); fl = tint(cfg.get('flesh', []))
        for s in sh:
            f = len(fl) and np.min(np.linalg.norm(fl - s.c, axis=1)) < cfg.get('tol', 0.11) and s.sp < cfg.get('sp', 0.22) and s.d[0] > v * uu * cfg.get('thick', 2.6) and (s.d[2] > cfg.get('min', 0.12) * uu)
            if f: F.append(s)
            elif not cfg.get('drop') or np.min(np.linalg.norm(tint(cfg['drop']) - s.c, axis=1)) > 0.09: K.append(s)
        L = []
        cl = cfg['clay']() if 'clay' in cfg else {}; ln = []
        for q in cl.get('st', []): ln += q if isinstance(q, list) else [q]
        ad = []
        for q in cl.get('add', []): ad += q if isinstance(q, list) else [q]
        if F: L.append(sculpt([solid(s) for s in F], cfg.get('tris', 4000), uu, cfg.get('relief', hide), v, cfg.get('smooth', 3), ad, ln, cfg.get('soft', 6), cfg.get('ang', 180), [s for s in K if np.min(np.linalg.norm(tint(cfg['over']) - s.c, axis=1)) < 0.09] if cfg.get('over') else (), cfg.get('even', 1.7), cfg.get('esm', 1), cfg.get('tone')))
        for f in cfg.get('make', []): L += f(L[0] if L else None)
        L += kept(K, cfg.get('keep', 0.7), u); parts.append(dict(r, L=L)); rep_.append(f"{r['key'].split(':')[-1]}:{len(r['P']) // 3}>{sum(len(p['T']) for p in L)}({len(F)}f)")
    shade(parts, u, B.get('rays', 40), B.get('reach', 0.55), B.get('low', 0.16), wet=B.get('wet', ()))
    for r in parts: out.setdefault(r['key'], {})['lit'] = packs(r['L'])
    blob, head = pack.write(out); open(f'{HERE}/out/rig_{k}.bin', 'wb').write(blob); a, b = sum(len(r['P']) // 3 for r in R), sum(len(v['I']) // 3 for m in out.values() for v in m.values())
    print(' '.join(rep_)); print(f'{k}: {len(out)} parts, {a} → {b} tris, {len(blob) / 1024:.0f} KB, {time.time() - t0:.1f} s', flush=True)


def kept_glow(L, u):
    out = []
    for s in L:
        if len(s.T) > 200:
            g = decimate(s.geo(), max(120, int(len(s.T) * 0.55))); tr = BVHTree.FromPolygons([tuple(v) for v in s.V], [tuple(int(i) for i in t) for t in s.T]); C, S = near(tr, s.C, s.S, s.T, s.V, g.V); s = Shell(g.V, g.tris(), C, S)
        out.append(s)
    return out


if __name__ == '__main__':
    from sculpts import BOSS
    for k in sys.argv[1:]: build(k, BOSS[k])
