"""V42 · the companions: six beasts, four birds, the Kut flame. Faces -z, legs stand on y = 0.
keys: pt_<id>_ b body, n neck [withers], h head [poll], t tail, f / r upper fore / hind leg, l / k lower fore / hind leg; birds: b, w wing [shoulder, right side], o outer wing; pt_kut_a b c
YHI=1 gives the workshop's version for the portraits (art/v42/yoldas42.py): finer skin, seven times the fur. Joints: QJN (also in scripts/v42pet.js)."""
import os
from lib import *
MODELS = {}; model = reg(MODELS); HI = os.environ.get('YHI') == '1'
def ell(x, y, z, rx, ry, rz, a=0, b=0, c=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(a, b, c).at(x, y, z)
def skin(L, tris, vox=0.03, sm=3): return remesh(join(L), vox * (0.42 if HI else 1), sm * (3 if HI else 1), tris * (14 if HI else 1))
def T(P, r, seg=10, **k): S = spline(P, 4); R = np.interp(np.linspace(0, 1, len(S)), np.linspace(0, 1, len(r)), r); return tube(S, list(R), seg * (2 if HI else 1), **k)
def horn(P, r, seg=7, n=3): S = spline(P, n * (2 if HI else 1)); return tube(S, [r * (1 - i / (len(S) - 1)) ** 0.75 + 0.005 for i in range(len(S))], seg * (2 if HI else 1))
sm01 = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def lay(c, k, d): return c + (rgb(d) - c) * np.clip(k, 0, 1)[:, None]   # d over c where k
def fur(m, g, n, l, w, comb, fn, keep=None, lift=0.22, sd=0, hi=1.22, spec=0.0):   # locks lying on the skin g, combed one way: three faces each
    q = rs(40 + sd); t = g.tris(); V = g.V; a, b, c = V[t[:, 0]], V[t[:, 1]], V[t[:, 2]]; X = np.cross(b - a, c - a); ar = np.linalg.norm(X, axis=1); n = int(n * (9 if HI else 1)); w = w * (0.42 if HI else 1); ix = q.choice(len(t), n, p=ar / ar.sum()); u, v = q.uniform(0, 1, n), q.uniform(0, 1, n); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    P = a[ix] + (b - a)[ix] * u[:, None] + (c - a)[ix] * v[:, None]; N = X[ix] / np.maximum(1e-12, ar[ix])[:, None]
    if keep is not None: k = keep(P, N); P, N = P[k], N[k]
    n = len(P)
    if not n: return
    D = np.array(comb(P) if callable(comb) else np.tile(comb, (n, 1)), float) + q.normal(0, 0.16, (n, 3)); D -= N * np.sum(D * N, 1, keepdims=True); D /= np.maximum(1e-9, np.linalg.norm(D, axis=1, keepdims=True)); D += N * lift; S = np.cross(D, N); S /= np.maximum(1e-9, np.linalg.norm(S, axis=1, keepdims=True))
    L = (l * q.uniform(0.65, 1.15, n))[:, None]; W = (w * q.uniform(0.75, 1.2, n))[:, None]; B = P - N * w * 0.5; M = P + D * L * 0.45 + N * W * 0.7; E_ = P + D * L + np.array([0, -0.12, 0]) * L; A = np.stack([B - S * W, B + S * W, M, E_], 1).reshape(-1, 3); F = []
    for i in range(n): k = i * 4; F += [[k, k + 1, k + 2], [k, k + 2, k + 3], [k + 2, k + 1, k + 3]]
    C = np.repeat(np.asarray(fn(P, N), float) * q.uniform(0.9, 1.1, (n, 1)), 4, 0); C[2::4] *= 1.06; C[3::4] = np.minimum(1, C[3::4] * hi); C[0::4] *= 0.9; C[1::4] *= 0.9; m.add(Geo(A, F), 0xffffff, fn=lambda V, N, C=C: C, wear=0, gr=0.05, ang=180, spec=spec, sd=3)
def eye(m, x, y, z, r, c, a=0.5, sl=0.2, pup=0.5, rim=0x100b0e):   # both eyes: rim, iris, pupil, light. a: turned outward, sl: slanted
    for s in (1, -1):
        p = lambda k: (s * (x + math.sin(a) * k), y, z - math.cos(a) * k); E = lambda k, rr, h, d, col, col2=None, sp=0.0, sub=2, dx=0, dy=0: m.add(ell(0, 0, 0, rr, h, d, sub=sub).rot(0, 0, s * sl).at(s * dx, dy, 0).rot(0, -s * a, 0).at(*p(k)), col, col2 or col, spec=sp, wear=0, gr=0, sd=5)
        E(0, r * 1.5, r * 1.12, r * 0.55, rim); E(r * 0.36, r * 1.0, r * 0.86, r * 0.4, c, None, 0.5); E(r * 0.62, r * pup, r * 0.72, r * 0.22, 0x080507); E(r * 0.8, r * 0.24, r * 0.24, r * 0.1, 0xffffff, sub=1, dx=-r * 0.3, dy=r * 0.36)
def ear(m, x, y, z, h, w, fn, inner, out=0.25, tip=None, back=0.05):
    for s in (1, -1):
        g = T([(0, -0.03, 0), (0, h * 0.4, 0.004), (0, h * 0.78, back * 0.6), (0, h, back)], [w, w * 0.86, w * 0.44, 0.004], 8, flat=0.42); f = lambda V, N, h0=y + h * 0.62: (lay(fn(V, N), (V[:, 1] > h0).astype(float), tip) if tip is not None else fn(V, N)); m.add(g.rot(0, s * -0.25, -s * out).at(s * x, y, z), 0xffffff, fn=f, wear=0.2, ang=70)
        i = T([(0, 0.0, 0), (0, h * 0.42, 0.004), (0, h * 0.8, back * 0.6)], [w * 0.62, w * 0.55, 0.004], 7, flat=0.3); m.add(i.at(0, 0, -w * 0.32).rot(0, s * -0.25, -s * out).at(s * x, y, z), inner, inner, wear=0, gr=0.1)
def whisk(m, y, z, c=0xf4f0ea):
    if HI:
        for s in (1, -1):
            for i in range(4): m.add(tube([(s * 0.05, y - i * 0.012, z), (s * 0.13, y + 0.012 - i * 0.02, z + 0.02), (s * 0.2, y + 0.0 - i * 0.034, z + 0.06)], [0.0022, 0.0018, 0.0006], 4), c, c, wear=0)
def paw(m, z0, y, w, fn, claw=0x2a2224, big=1.0):
    g = skin([ell(0, y, z0 - 0.03, w, 0.045 * big, w * 1.25)] + [ell(i * w * 0.44, y - 0.008, z0 - w * 1.2 + abs(i) * w * 0.12, w * 0.32, 0.034 * big, w * 0.42) for i in (-1.4, -0.48, 0.48, 1.4)], 170, 0.018); g.floor(y - 0.035 * big); m.add(g, 0xffffff, fn=fn, wear=0.5, ang=60)
    for i in (-1.4, -0.48, 0.48, 1.4): m.add(horn([(i * w * 0.44, y - 0.004, z0 - w * 1.52 + abs(i) * w * 0.12), (i * w * 0.46, y - 0.022, z0 - w * 1.86 + abs(i) * w * 0.12)], 0.009 * big, 5, 2), claw, claw, wear=0)
def legs(id, fn, k=1.0, hk=1.0, feet='paw', foot=None, pw=0.075, big=1.0, lo=None):   # four pieces. fn(world height)(V, N): the coat; k, hk thickness
    U, L = fn(0.95), (lo or fn)(0.53)
    @model(f'pt_{id}_f', ground=False)
    def _(m): m.add(skin([ell(0, 0.02, 0.01, 0.085 * k, 0.17, 0.12 * k), T([(0, -0.06, 0.02), (0, -0.24, 0.02), (0, -0.44, 0.0)], [0.085 * k, 0.066 * k, 0.05 * k])], 240, 0.024), 0xffffff, fn=U, wear=0.35, ang=70)
    @model(f'pt_{id}_r', ground=False)
    def _(m): m.add(skin([ell(0, -0.04, 0.0, 0.1 * hk, 0.23, 0.17 * hk, 0.15), T([(0, -0.12, 0.01), (0, -0.3, -0.03), (0, -0.44, -0.05)], [0.115 * hk, 0.08 * hk, 0.056 * hk])], 280, 0.024), 0xffffff, fn=U, wear=0.35, ang=70)
    for p, P in (('l', [(0, 0.03, 0), (0, -0.05, -0.004), (0, -0.28, 0.006), (0, -0.42, 0.0), (0, -0.48, -0.015)]), ('k', [(0, 0.03, 0.0), (0, -0.06, 0.035), (0, -0.19, 0.105), (0, -0.33, 0.085), (0, -0.48, 0.055)])):
        @model(f'pt_{id}_{p}', ground=False)
        def _(m, P=P, p=p):
            r = [0.052 * k, 0.05 * k, 0.036 * k, 0.038 * k, 0.042 * k] if p == 'l' else [0.056 * hk, 0.05 * hk, 0.038 * hk, 0.034 * hk, 0.04 * hk]; z = P[-1][2]; m.add(T(P, r, 9), 0xffffff, fn=L, wear=0.35, ang=70)
            if feet == 'paw': paw(m, z, -0.495, pw, L if foot is None else (lambda V, N: np.tile(rgb(foot), (len(V), 1))), big=big)
            else:
                m.add(T([(0, -0.4, z - 0.002), (0, -0.46, z - 0.012)], [0.04 * k, 0.046 * k], 9), 0xffffff, fn=L, wear=0.2)
                for x in ((1, -1) if feet == 'cloven' else (0,)): m.add(ell(x * 0.022 * k, -0.5, z - 0.035, (0.026 if x else 0.055) * k, 0.042, 0.062 * k).floor(-0.53), foot or 0x2a1e1a, 0x120c0c, spec=0.3)
# ---------- the sky wolf, the fox
def canine(id, up, md, lo, dark, eyec, fox=False):
    s = 0.86 if fox else 1.0
    def body(V, N): n = fbm(V, 8, 3, 3) - 0.5; h = V[:, 1] + n * 0.16; c = mix(lo, md, sm01(0.76, 0.93, h)[:, None]); c = lay(c, sm01(1.04, 1.22, h) * (0.92 if not fox else 0.5), up); return lay(c, sm01(-0.42, -0.62, V[:, 2] + n * 0.1) * sm01(1.16, 0.98, V[:, 1]), lo)
    @model(f'pt_{id}_b', ground=False)
    def _(m):
        L = [ell(0, 0.99, -0.38, 0.17 * s, 0.25 * s, 0.25), ell(0, 1.0, -0.1, 0.165 * s, 0.215 * s, 0.34), ell(0, 1.02, 0.22, 0.14 * s, 0.175 * s, 0.3), ell(0, 1.02, 0.44, 0.15 * s, 0.19 * s, 0.2), ell(0, 1.12, -0.46, 0.11, 0.14, 0.2), ell(0, 0.9, -0.52, 0.09, 0.17, 0.12)] + [ell(x * 0.09, 1.04, -0.42, 0.09, 0.21, 0.14, 0.2) for x in (1, -1)] + [ell(x * 0.09, 0.98, 0.45, 0.08, 0.2, 0.15) for x in (1, -1)]
        g = skin(L, 1000); m.add(g, 0xffffff, fn=body, wear=0.3, ang=75); fur(m, g, 150, 0.13, 0.032, (0, -0.35, 1), body, lambda P, N: P[:, 2] > -0.35, sd=1); fur(m, g, 120, 0.19, 0.036, (0, -1, 0.55), body, lambda P, N: P[:, 2] <= -0.3, 0.3, sd=2)
        fur(m, g, 46, 0.15, 0.034, (0, -0.8, 0.5), body, lambda P, N: P[:, 1] < 0.86, 0.35, sd=3)
    def nc(V, N): n = fbm(V, 9, 5, 3) - 0.5; c = mix(lo, md, sm01(0.0, 0.17, V[:, 1] + V[:, 2] * 0.75 + n * 0.12)[:, None]); return lay(c, sm01(0.2, 0.34, V[:, 1] + V[:, 2] * 0.8 + n * 0.12) * (0.9 if not fox else 0.4), up)
    @model(f'pt_{id}_n', ground=False)
    def _(m): g = skin([T([(0, -0.1, 0.1), (0, 0.02, -0.06), (0, 0.15, -0.2)], [0.19 * s, 0.155 * s, 0.12 * s]), ell(0, -0.06, -0.1, 0.13 * s, 0.17 * s, 0.13)], 360); m.add(g, 0xffffff, fn=nc, wear=0.25, ang=75); fur(m, g, 230 if not fox else 170, 0.17 if not fox else 0.13, 0.034, lambda P: np.stack([P[:, 0] * 2.2, np.full(len(P), -0.9), np.full(len(P), 0.75)], 1), nc, lambda P, N: P[:, 2] + 0.5 * P[:, 1] > -0.1, 0.3, sd=4)
    mz = -0.36 if not fox else -0.37; mw = 1.0 if not fox else 0.74
    def hc(V, N):
        n = fbm(V, 14, 6, 2) - 0.5; x, y, z = np.abs(V[:, 0]), V[:, 1] + n * 0.03, V[:, 2]; c = np.tile(rgb(md), (len(V), 1)); c = lay(c, sm01(0.09, 0.16, y) * (0.75 if not fox else 0.2), up); c = lay(c, sm01(0.035, -0.02, y + 0.35 * np.minimum(0, z + 0.14) * 0 - 0.02 * (z < -0.2)), lo); c = lay(c, sm01(0.055, 0.02, x) * sm01(-0.1, -0.2, z) * sm01(-0.03, 0.0, y) * (0.8 if not fox else 0.35), up if not fox else dark)
        if not fox: c = lay(c, sm01(0.03, 0.05, x) * sm01(0.1, 0.075, x) * sm01(0.085, 0.1, y) * sm01(0.135, 0.12, y) * (z < -0.05), lo)
        return c
    @model(f'pt_{id}_h', ground=False)
    def _(m):
        L = [ell(0, 0.045, -0.04, 0.115, 0.105, 0.135), ell(0, 0.02, -0.16, 0.075 * mw, 0.07, 0.11, 0.2), ell(0, -0.022, -0.26, 0.05 * mw, 0.044, 0.11, 0.1), ell(0, -0.03, mz + 0.015, 0.037 * mw, 0.033, 0.034), ell(0, -0.072, -0.2, 0.042 * mw, 0.028, 0.13, 0.12)] + [ell(x * 0.07, -0.015, -0.06, 0.066, 0.08, 0.095) for x in (1, -1)] + [ell(x * 0.045, 0.085, -0.13, 0.034, 0.02, 0.045, 0.3) for x in (1, -1)]
        g = skin(L, 760, 0.017); m.add(g, 0xffffff, fn=hc, wear=0.3, ang=75); m.add(ell(0, -0.008, mz - 0.018, 0.026 * mw + 0.004, 0.021, 0.022), 0x141014, 0x0a080a, spec=0.7, wear=0)
        for x in (1, -1): m.add(T([(0, -0.052, mz + 0.01), (x * 0.036 * mw, -0.056, mz + 0.05), (x * 0.05 * mw, -0.05, -0.2), (x * 0.062 * mw, -0.036, -0.15)], [0.004, 0.006, 0.006, 0.002], 5), 0x1a1214, 0x1a1214, wear=0)
        eye(m, 0.056, 0.056, -0.166, 0.0235, eyec, 0.5, 0.34, 0.42); ear(m, 0.068, 0.12, 0.0, 0.17 if not fox else 0.215, 0.05 if not fox else 0.058, hc, 0xc8a0a0 if not fox else 0xf0d8c4, 0.2, dark if fox else None)
        fur(m, g, 130, 0.11 if not fox else 0.09, 0.024, lambda P: np.stack([P[:, 0] * 7, np.full(len(P), -0.75), np.full(len(P), 0.8)], 1), hc, lambda P, N: (P[:, 2] > -0.085) & (np.abs(P[:, 0]) > 0.06) & (P[:, 1] < 0.08), 0.38, sd=6); fur(m, g, 60, 0.06, 0.02, (0, 0.3, 1), hc, lambda P, N: (P[:, 2] > -0.1) & (P[:, 1] > 0.1), 0.2, sd=7); whisk(m, -0.03, mz + 0.05, 0x3a3436)
    @model(f'pt_{id}_t', ground=False)
    def _(m):
        P = [(0, 0, -0.04), (0, -0.05, 0.12), (0, -0.2, 0.26), (0, -0.4, 0.34)] if not fox else [(0, 0, -0.04), (0, -0.05, 0.16), (0, -0.12, 0.38), (0, -0.06, 0.62), (0, 0.06, 0.78)]; r = [0.05, 0.09, 0.095, 0.02] if not fox else [0.04, 0.1, 0.135, 0.12, 0.02]; g = T(P, r, 10)
        tc = (lambda V, N: lay(lay(np.tile(rgb(md), (len(V), 1)), sm01(0.05, 0.14, fbm(V, 7, 2, 2) * 0.3) * 0.6, up), sm01(-0.27, -0.36, V[:, 1]), dark)) if not fox else (lambda V, N: lay(lay(np.tile(rgb(md), (len(V), 1)), sm01(0.36, 0.5, V[:, 2]) * 0.6, dark), sm01(0.55, 0.62, V[:, 2] + fbm(V, 12, 2, 2) * 0.06), lo))
        m.add(g, 0xffffff, fn=tc, wear=0.2, ang=75); fur(m, g, 200 if not fox else 260, 0.15, 0.032, (0, -0.55, 0.8) if not fox else (0, 0.1, 1), tc, None, 0.32, sd=8)
    def lc(y0):
        def f(V, N): h = V[:, 1] + y0; c = mix(lo, md, sm01(-0.09, 0.04, V[:, 0] * 0 + N[:, 0] ** 2 * 0.12 - N[:, 2] * 0.05 + fbm(V, 9, 1, 2) * 0.05)[:, None]); return lay(c, sm01(0.5, 0.34, h), dark) if fox else lay(c, sm01(0.12, 0.05, h), lo)
        return f
    legs(id, lc, 0.92 if fox else 1.05, 0.86 if fox else 1.0, foot=dark if fox else None, pw=0.05 if fox else 0.066)
canine('bori', 0x3a4866, 0x7d8ca8, 0xe6e8ee, 0x2a3148, 0xffb830); canine('tilki', 0x9a3a14, 0xe0702a, 0xfaf0e0, 0x2a1a1c, 0xf0a830, True)
# ---------- the bear
def bc(up, md, lo, y0, y1):
    def f(V, N): h = np.clip((V[:, 1] - y0) / (y1 - y0) + (fbm(V, 7, 3, 3) - 0.5) * 0.5, 0, 1)[:, None]; return np.where(h < 0.5, mix(lo, md, h * 2), mix(md, up, h * 2 - 1))
    return f
BU, BM, BL = 0xa87448, 0x7a4c2e, 0x4a2c20
@model('pt_ayi_b', ground=False)
def _(m):
    L = [ell(0, 0.98, -0.36, 0.27, 0.34, 0.3), ell(0, 0.95, 0.0, 0.28, 0.33, 0.4), ell(0, 1.0, 0.38, 0.29, 0.34, 0.3), ell(0, 1.27, -0.32, 0.17, 0.16, 0.26)] + [ell(x * 0.17, 1.0, -0.38, 0.14, 0.28, 0.2) for x in (1, -1)] + [ell(x * 0.16, 0.92, 0.42, 0.14, 0.28, 0.2) for x in (1, -1)]
    f = bc(BU, BM, BL, 0.7, 1.36); g = skin(L, 1100, 0.036); m.add(g, 0xffffff, fn=f, wear=0.35, ang=75); fur(m, g, 330, 0.15, 0.042, (0, -0.75, 0.75), f, None, 0.26, sd=1); fur(m, g, 70, 0.2, 0.045, (0, -1, 0.3), f, lambda P, N: P[:, 1] < 0.82, 0.3, sd=2)
@model('pt_ayi_n', ground=False)
def _(m): f = bc(BU, BM, BL, -0.24, 0.3); g = skin([T([(0, -0.08, 0.14), (0, 0.0, -0.08), (0, 0.05, -0.26)], [0.27, 0.23, 0.17])], 360, 0.034); m.add(g, 0xffffff, fn=f, wear=0.3, ang=75); fur(m, g, 200, 0.18, 0.042, (0, -0.9, 0.6), f, None, 0.32, sd=3)
@model('pt_ayi_h', ground=False)
def _(m):
    def f(V, N): n = fbm(V, 14, 6, 2) - 0.5; c = bc(BU, BM, BL, -0.16, 0.2)(V, N); return lay(c, sm01(-0.2, -0.26, V[:, 2] + n * 0.05), 0xc89a6a)
    L = [ell(0, 0.06, -0.06, 0.175, 0.155, 0.17), ell(0, 0.0, -0.22, 0.1, 0.095, 0.11), ell(0, -0.025, -0.31, 0.072, 0.066, 0.08), ell(0, -0.085, -0.24, 0.07, 0.035, 0.12)] + [ell(x * 0.1, -0.01, -0.08, 0.09, 0.11, 0.12) for x in (1, -1)] + [ell(x * 0.06, 0.125, -0.18, 0.05, 0.03, 0.05, 0.3) for x in (1, -1)]
    g = skin(L, 760, 0.021); m.add(g, 0xffffff, fn=f, wear=0.35, ang=75); m.add(ell(0, 0.015, -0.385, 0.04, 0.03, 0.026), 0x181014, 0x0c080a, spec=0.7, wear=0); eye(m, 0.077, 0.082, -0.224, 0.021, 0x8a5020, 0.45, 0.1, 0.62)
    for x in (1, -1):
        m.add(ell(x * 0.145, 0.19, -0.02, 0.06, 0.064, 0.036, 0, -x * 0.3, 0), BM, BL, wear=0.4); m.add(ell(x * 0.142, 0.186, -0.046, 0.036, 0.04, 0.02, 0, -x * 0.3, 0), 0xb08058, 0x8a5a3c, wear=0); m.add(T([(0, -0.058, -0.375), (x * 0.05, -0.064, -0.33), (x * 0.078, -0.05, -0.23)], [0.005, 0.007, 0.003], 5), 0x1c1012, 0x1c1012, wear=0)
    fur(m, g, 200, 0.09, 0.028, lambda P: np.stack([P[:, 0] * 4, np.full(len(P), -0.6), np.full(len(P), 0.9)], 1), f, lambda P, N: P[:, 2] > -0.13, 0.3, sd=5)
@model('pt_ayi_t', ground=False)
def _(m): g = ell(0, -0.03, 0.02, 0.06, 0.07, 0.06); m.add(g, BM, BL, wear=0.4); fur(m, g, 30, 0.09, 0.03, (0, -1, 0.5), bc(BU, BM, BL, -0.2, 0.2), None, 0.3, sd=6)
def bl(y0): return lambda V, N: lay(bc(BU, BM, BL, 0.1 - y0, 1.5 - y0)(V, N), sm01(0.34, 0.1, V[:, 1] + y0), 0x3a2420)
legs('ayi', bl, 1.75, 1.6, foot=0x3a2420, pw=0.105, big=1.25)
# ---------- the snow leopard: rosettes laid by hand of chance, a tail as long as the beast
def spots(P0, r, sd, n, box):   # ring marks: centres scattered, a dark ring with a grey heart
    q = rs(sd); C = q.uniform([b[0] for b in box], [b[1] for b in box], (n * 6, 3)); K = []
    for c in C:
        if all(np.linalg.norm(c - k) > r * 2.1 for k in K): K.append(c)
    return np.array(K)
PW, PG, PD = 0xf6f2ea, 0xccc6c0, 0x3e3a48
def lep(y0, r, sd, box, up=1.0, solid=False):
    K = spots(None, r, sd, 260, box)
    def f(V, N):
        c = mix(PW, PG, sm01(0.86, 1.14, V[:, 1] + y0 + (fbm(V, 6, 2, 2) - 0.5) * 0.12)[:, None] * up); d = np.sqrt(((V[:, None] - K[None]) ** 2).sum(-1)); i = d.argmin(1); d = d[np.arange(len(V)), i] / r + (vn(V, 26, 3) - 0.5) * 0.34; k = sm01(1.0, 0.86, d); h = 0 if solid else sm01(0.56, 0.42, d) * 0.78
        return lay(c, k * (1 - h) * sm01(0.7, 0.84, V[:, 1] + y0), PD)
    return f
@model('pt_bars_b', ground=False)
def _(m):
    L = [ell(0, 1.0, -0.36, 0.165, 0.22, 0.24), ell(0, 0.97, -0.06, 0.165, 0.205, 0.34), ell(0, 1.0, 0.26, 0.15, 0.19, 0.3), ell(0, 1.03, 0.46, 0.155, 0.19, 0.19), ell(0, 1.12, -0.4, 0.11, 0.1, 0.18)] + [ell(x * 0.095, 1.02, -0.4, 0.085, 0.2, 0.14) for x in (1, -1)] + [ell(x * 0.095, 0.97, 0.44, 0.09, 0.2, 0.16) for x in (1, -1)]
    f = lep(0, 0.062, 1, ((-0.2, 0.2), (0.8, 1.26), (-0.62, 0.66))); g = skin(L, 1900, 0.026); m.add(g, 0xffffff, fn=f, wear=0.2, ang=75, gr=0.08); fur(m, g, 60, 0.1, 0.026, (0, -0.8, 0.6), f, lambda P, N: P[:, 1] < 0.86, 0.3, sd=1)
@model('pt_bars_n', ground=False)
def _(m): f = lep(0.95, 0.04, 2, ((-0.16, 0.16), (-0.02, 0.24), (-0.3, 0.16))); g = skin([T([(0, -0.08, 0.12), (0, 0.02, -0.06), (0, 0.1, -0.2)], [0.17, 0.145, 0.12])], 640, 0.024); m.add(g, 0xffffff, fn=f, wear=0.2, ang=75, gr=0.08); fur(m, g, 60, 0.1, 0.026, (0, -0.9, 0.5), f, lambda P, N: P[:, 1] < 0.0, 0.3, sd=2)
@model('pt_bars_h', ground=False)
def _(m):
    K = lep(0.95, 0.017, 5, ((-0.12, 0.12), (0.085, 0.17), (-0.2, 0.1)), solid=True)
    def f(V, N): x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; c = K(V, N); c = lay(c, sm01(-0.16, -0.19, z) * sm01(0.0, -0.02, y), 0xffffff); return lay(c, sm01(0.028, 0.016, np.abs(x - 0.062 - np.maximum(0, z + 0.15) * 0.2)) * sm01(0.045, 0.02, y) * sm01(-0.06, -0.03, y) * (z < -0.1) * 0.9, PD)
    L = [ell(0, 0.055, -0.05, 0.128, 0.115, 0.135), ell(0, 0.02, -0.165, 0.062, 0.055, 0.075), ell(0, -0.068, -0.17, 0.045, 0.03, 0.07)] + [ell(x * 0.034, -0.026, -0.215, 0.044, 0.036, 0.044) for x in (1, -1)] + [ell(x * 0.078, 0.0, -0.07, 0.066, 0.076, 0.09) for x in (1, -1)]
    g = skin(L, 1300, 0.016); m.add(g, 0xffffff, fn=f, wear=0.2, ang=75, gr=0.06); m.add(prism([(-0.026, 0.012), (0.026, 0.012), (0.01, -0.014), (-0.01, -0.014)], 0.026, 0.006).rot(-0.25).at(0, 0.006, -0.246), 0xd88a86, 0xa85a5c, spec=0.3, wear=0); m.add(T([(0, -0.012, -0.262), (0, -0.034, -0.262)], [0.004, 0.004], 5), 0x2a1c20, 0x2a1c20, wear=0)
    for x in (1, -1):
        m.add(T([(0, -0.034, -0.262), (x * 0.03, -0.056, -0.245), (x * 0.07, -0.046, -0.2)], [0.0045, 0.0055, 0.002], 5), 0x2a1c20, 0x2a1c20, wear=0); m.add(ell(x * 0.098, 0.158, -0.01, 0.045, 0.046, 0.026, 0, -x * 0.3, 0), PD, 0x2a2834, wear=0.2); m.add(ell(x * 0.095, 0.155, -0.03, 0.031, 0.033, 0.016, 0, -x * 0.3, 0), PW, 0xd8c8c4, wear=0)
    eye(m, 0.056, 0.052, -0.178, 0.024, 0x8fd0b0, 0.42, 0.22, 0.5); whisk(m, -0.02, -0.235); fur(m, g, 80, 0.07, 0.02, lambda P: np.stack([P[:, 0] * 7, np.full(len(P), -0.8), np.full(len(P), 0.7)], 1), f, lambda P, N: (P[:, 2] > -0.09) & (P[:, 1] < 0.03), 0.4, sd=4)
@model('pt_bars_t', ground=False)
def _(m):
    P = [(0, 0, -0.04), (0, -0.16, 0.13), (0, -0.4, 0.3), (0, -0.46, 0.56), (0, -0.26, 0.78), (0, -0.02, 0.8)]; g = T(P, [0.062, 0.07, 0.076, 0.082, 0.08, 0.04], 11); f = lambda V, N: lay(mix(PW, PG, sm01(-0.3, 0.6, N[:, 1])[:, None]), sm01(0.2, 0.55, np.sin(V[:, 2] * 33 + V[:, 1] * 12)) * sm01(-0.75, -0.3, N[:, 1] + 0.2) + sm01(-0.1, -0.05, V[:, 1]) * (V[:, 2] > 0.7), PD); m.add(g, 0xffffff, fn=f, wear=0.15, ang=75, gr=0.08); fur(m, g, 80, 0.08, 0.024, (0, 0.1, 1), f, None, 0.3, sd=5)
legs('bars', lambda y0: lep(y0, 0.03, int(y0 * 10), ((-0.12, 0.12), (-0.5, 0.2), (-0.2, 0.2)), solid=True), 1.12, 1.05, pw=0.082, big=1.15)
def lpl(y0):
    K = spots(None, 0.024, 9, 60, ((-0.06, 0.06), (-0.4, 0.05), (-0.08, 0.14)))
    return lambda V, N: lay(np.tile(rgb(PW), (len(V), 1)), sm01(1.0, 0.8, np.sqrt(((V[:, None] - K[None]) ** 2).sum(-1)).min(1) / 0.024) * 0.8 * (V[:, 1] > -0.42), PD)
legs('bars', lambda y0: lep(y0, 0.03, int(y0 * 10), ((-0.12, 0.12), (-0.5, 0.2), (-0.2, 0.2)), solid=True), 1.12, 1.05, pw=0.082, big=1.15, lo=lpl)
# ---------- the white deer of the forest, the foal
def tall(id, up, md, lo, dark, eyec):
    hs = id != 'geyik'
    def body(V, N): h = V[:, 1] + (fbm(V, 6, 3, 3) - 0.5) * 0.12; c = mix(lo, md, sm01(0.78, 0.98, h)[:, None]); return lay(c, sm01(1.06, 1.26, h) * 0.8, up)
    @model(f'pt_{id}_b', ground=False)
    def _(m):
        L = [ell(0, 1.02, -0.36, 0.165, 0.23, 0.23), ell(0, 1.0, -0.06, 0.17, 0.215, 0.34), ell(0, 1.03, 0.24, 0.155, 0.185, 0.28), ell(0, 1.07, 0.42, 0.165, 0.2, 0.2), ell(0, 1.17, -0.34, 0.08, 0.1, 0.2), ell(0, 0.98, -0.5, 0.11, 0.15, 0.12)] + [ell(x * 0.09, 1.06, -0.38, 0.08, 0.2, 0.14, 0.25) for x in (1, -1)] + [ell(x * 0.09, 1.0, 0.42, 0.09, 0.22, 0.17) for x in (1, -1)]
        g = skin(L, 1100, 0.028); m.add(g, 0xffffff, fn=body, wear=0.25, ang=75, gr=0.1, spec=0.1 if hs else 0)
        if not hs:   # pale gold marks along the back, as embroidered
            for i in range(9):
                for x in (1, -1): m.add(ell(x * (0.115 + 0.03 * (i % 2)), 1.165 - 0.05 * (i % 2) - 0.012 * abs(i - 4), -0.3 + i * 0.085, 0.014, 0.018, 0.022, 0, 0, x * 0.8, 1), 0xf0c868, 0xd8a040, wear=0, spec=0.3)
            fur(m, g, 60, 0.12, 0.03, (0, -1, 0.35), body, lambda P, N: (P[:, 2] < -0.38) & (P[:, 1] < 1.05), 0.3, sd=1)
    NP = [(0, -0.12, 0.12), (0, 0.12, -0.08), (0, 0.36, -0.2), (0, 0.52, -0.25)]
    @model(f'pt_{id}_n', ground=False)
    def _(m):
        f = lambda V, N: lay(mix(lo, md, sm01(-0.1, 0.12, V[:, 2] + 0.45 * V[:, 1] + (fbm(V, 8, 2, 2) - 0.5) * 0.1)[:, None]), sm01(0.12, 0.24, V[:, 2] + 0.45 * V[:, 1]) * 0.7, up); g = skin([T(NP, [0.18, 0.135, 0.098, 0.088] if hs else [0.17, 0.115, 0.082, 0.076])], 380, 0.024); m.add(g, 0xffffff, fn=f, wear=0.2, ang=75, gr=0.1, spec=0.1 if hs else 0); S = spline(NP, 8); q = rs(4)
        if hs:
            for i in range(34 if not HI else 130):   # the mane falls to one side, a few hairs to the other
                k = q.uniform(0.12, 1); p = S[int(k * (len(S) - 1))]; s = 1 if q.uniform() < 0.75 else -1; b = 0.1 + 0.03 * (1 - k); y, z = p[1] + b * 0.55, p[2] + b * 0.85; l = q.uniform(0.7, 1.15); w = 0.02 if not HI else 0.0095; m.add(tube([(0, y, z), (s * 0.075, y + 0.01 - 0.02 * l, z + 0.012), (s * 0.112, y - 0.11 * l, z + 0.03), (s * 0.1, y - 0.24 * l, z + 0.05)], [w * 0.8, w, w * 0.85, 0.002], 5, flat=0.55), dark, 0x5a3626, wear=0.6, f=(20, 4, 20), gr=0.35, spec=0.2)
        else: fur(m, g, 110, 0.13, 0.026, (0, -1, 0.15), f, lambda P, N: N[:, 2] < 0.1, 0.32, sd=2)
    def hc(V, N):
        x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; c = np.tile(rgb(md), (len(V), 1)); c = lay(c, sm01(0.02, 0.1, y) * 0.5, up); c = lay(c, sm01(-0.04, -0.12, y + z * 0.25) * 0.8, lo)
        if hs: c = lay(c, sm01(-0.4, -0.47, z), 0x4a2a22); c = lay(c, sm01(0.03, 0.018, x) * (N[:, 1] > 0.1) * (z < -0.09) * (z > -0.42), 0xfaf4ea)
        else: c = lay(c, sm01(-0.3, -0.335, z), 0x6a5450)
        return c
    @model(f'pt_{id}_h', ground=False)
    def _(m):
        l = 0.44 if hs else 0.33; w = 1.1 if hs else 0.86; L = [ell(0, 0.0, -0.05, 0.088 * w, 0.1, 0.12), ell(0, -0.055, -0.05 - l * 0.4, 0.062 * w, 0.075 * w, l * 0.4, -0.38), ell(0, -0.135 if hs else -0.105, -0.04 - l * 0.82, 0.05 * w, 0.05 * w, 0.075, -0.3), ell(0, -0.07, -0.1, 0.045 * w, 0.075, 0.1)] + [ell(x * 0.05 * w, -0.035, -0.09, 0.04 * w, 0.075, 0.075) for x in (1, -1)]
        g = skin(L, 700, 0.018); m.add(g, 0xffffff, fn=hc, wear=0.25, ang=75, gr=0.08, spec=0.1 if hs else 0); nz, ny = -0.04 - l * 0.82 - 0.06, -0.135 if hs else -0.1
        eye(m, 0.074 * w, 0.018, -0.12, 0.024, 0x4a2a18 if hs else 0x5a3420, 1.05, 0.12, 0.7)
        for x in (1, -1):
            m.add(ell(x * 0.03 * w, ny + 0.012, nz + 0.012, 0.011, 0.015, 0.012, 0, x * 0.5, 0, 2), 0x140c0e, 0x140c0e, wear=0); m.add(T([(x * 0.008, ny - 0.034, nz + 0.012), (x * 0.044 * w, ny - 0.036, nz + 0.05), (x * 0.05 * w, ny - 0.018, nz + 0.1)], [0.003, 0.004, 0.0015], 5), 0x1c1214, 0x1c1214, wear=0)
            for r_ in (1, 0): m.add(T([(x * 0.05, 0.075, 0.0), (x * (0.075 if hs else 0.11), 0.13 if hs else 0.11, 0.005), (x * (0.08 if hs else 0.2), 0.21 if hs else 0.125, 0.0)], [0.018 + 0.012 * r_, 0.03 + 0.008 * r_, 0.003], 7, flat=0.5).at(0, 0, 0 if r_ else -0.014), md if r_ else 0xd8a090, up if r_ else 0xb87a70, wear=0.2)
        if hs:
            q = rs(6)
            for i in range(9 if not HI else 30): a = q.uniform(-1, 1); wd = 0.017 if not HI else 0.0085; m.add(tube([(a * 0.03, 0.1, 0.02), (a * 0.045, 0.1, -0.06), (a * 0.05, 0.04, -0.125), (a * 0.035, -0.03 - q.uniform(0, 0.05), -0.165)], [wd, wd * 1.1, wd * 0.8, 0.002], 5, flat=0.6), dark, 0x5a3626, wear=0.6, spec=0.2)
        else:   # the antlers of the forest's guide, of old gold
            for x in (1, -1):
                h = lambda P, r, s=7: m.add(horn([(x * a, b, c) for a, b, c in P], r, s), 0xf4d488, 0xb8803a, f=(12, 12, 12), wear=0.8, gr=0.2, spec=0.35)
                h([(0.04, 0.08, 0.0), (0.12, 0.24, 0.1), (0.24, 0.42, 0.14), (0.29, 0.64, 0.06), (0.22, 0.86, -0.06)], 0.024); h([(0.06, 0.12, 0.02), (0.1, 0.2, -0.08), (0.09, 0.3, -0.18)], 0.016, 6); h([(0.17, 0.32, 0.13), (0.28, 0.36, 0.02), (0.33, 0.47, -0.08)], 0.017, 6); h([(0.26, 0.48, 0.13), (0.38, 0.56, 0.08), (0.44, 0.7, 0.0)], 0.017, 6); h([(0.28, 0.66, 0.05), (0.38, 0.76, 0.04), (0.4, 0.88, -0.02)], 0.014, 6); h([(0.27, 0.74, 0.02), (0.16, 0.8, 0.07), (0.11, 0.91, 0.06)], 0.013, 6)
    @model(f'pt_{id}_t', ground=False)
    def _(m):
        if hs:
            q = rs(8)
            for i in range(30 if not HI else 120): a, b = q.uniform(-1, 1), q.uniform(-1, 1); l = q.uniform(0.75, 1.1); wd = 0.019 if not HI else 0.0095; m.add(tube([(a * 0.012, 0.0, -0.03), (a * 0.035, -0.01, 0.075 + b * 0.02), (a * 0.05, -0.16 * l, 0.14 + b * 0.03), (a * 0.045, -0.4 * l, 0.13 + b * 0.03), (a * 0.02, -0.6 * l, 0.1)], [wd, wd * 1.2, wd * 1.2, wd, 0.002], 5, flat=0.6), dark, 0x5a3626, wear=0.6, f=(20, 3, 20), gr=0.35, spec=0.2)
        else: g = ell(0, -0.05, 0.03, 0.045, 0.09, 0.035, -0.4); m.add(g, 0xffffff, lo, wear=0); fur(m, g, 36, 0.09, 0.022, (0, -1, 0.3), lambda P, N: np.ones((len(P), 3)), None, 0.3, sd=5)
    def lc(y0):
        def f(V, N): h = V[:, 1] + y0; c = lay(np.tile(rgb(md), (len(V), 1)), sm01(0.6, 0.3, h) * 0.6, dark if hs else up); return lay(c, sm01(0.2, 0.17, h + 0.02 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 3)), 0xf8f2e8) if hs else c
        return f
    legs(id, lc, 0.92 if hs else 0.76, 0.98 if hs else 0.86, 'hoof' if hs else 'cloven', 0x2c2020 if hs else 0xb8843a)
tall('geyik', 0xd4d0dc, 0xf0ece8, 0xffffff, 0xb8b0c0, 0x3a2418); tall('tay', 0x8e4420, 0xbe6a34, 0xe0a068, 0x2a1816, 0x3a2010)
QJN = dict(bori=dict(sc=.40, hs=1.22, n=(1.1, -.5), h=(.24, -.28), t=(1.12, .56), w=.095, zf=-.4, zr=.44), tilki=dict(sc=.29, hs=1.22, n=(1.06, -.48), h=(.2, -.26), t=(1.08, .54), w=.08, zf=-.38, zr=.42), ayi=dict(sc=.37, hs=1.08, n=(1.1, -.52), h=(.05, -.32), t=(1.14, .64), w=.17, zf=-.36, zr=.4), bars=dict(sc=.34, hs=1.15, n=(1.08, -.46), h=(.13, -.22), t=(1.12, .58), w=.1, zf=-.38, zr=.42),
    geyik=dict(sc=.46, n=(1.14, -.42), h=(.56, -.27), t=(1.17, .58), w=.09, zf=-.36, zr=.4), tay=dict(sc=.48, n=(1.14, -.42), h=(.55, -.27), t=(1.18, .56), w=.095, zf=-.36, zr=.4))
# ---------- the birds. b in flight, w / o the two joints of the right wing (mirrored in the game)
BIRD = dict(togrul=dict(c=(0x6a4228, 0xb07a44, 0xf4e6cc), bar=0x7a4a2a, tip=0x2c1a16, beak=0xf0b838, eye=0xf0a020, cere=0xf0c040, wl=1.12), kuzgun=dict(c=(0x15121e, 0x2a2540, 0x3a3458), bar=None, tip=0x0c0a12, beak=0x24222c, eye=0x8a6ad0, wl=1.1), baykus=dict(c=(0x5a4230, 0x9a7850, 0xf0e0c0), bar=0x5a3e28, tip=0x3a2a20, beak=0x3a2e2c, eye=0xffa820, wl=0.98), kugu=dict(c=(0xe8e4f0, 0xf8f4f0, 0xffffff), bar=None, tip=0xc8c4d8, beak=0xf07a28, eye=0x1a1216, wl=1.22))
def vane(a, b, w, up=(0, 1, 0), curl=0.0, n=5, cut=0.0):   # one feather from a to b: a bent blade with a ridge, w half-width
    a, b, up = np.array(a, float), np.array(b, float), np.array(up, float); n = n * (2 if HI else 1); d = b - a; L = np.linalg.norm(d); d /= L; s = np.cross(d, up); s /= max(1e-9, np.linalg.norm(s)); u = np.cross(s, d); V, F = [], []
    for i in range(n + 1):
        t = i / n; r = w * min(1, 0.45 + 2.2 * t) * (1 - max(0, t - 0.62) / 0.38 * 0.999) ** 0.55; p = a + d * L * t - u * curl * L * t * t; V += [p - s * r, p + u * w * 0.22, p + s * r]
    for i in range(n): k = i * 3; F += [[k, k + 3, k + 4], [k, k + 4, k + 1], [k + 1, k + 4, k + 5], [k + 1, k + 5, k + 2]]
    g = Geo(V, F); lo = Geo(np.array(V) - u * 0.0016, F).flip(); return g + lo, np.tile(np.repeat(np.linspace(0, 1, n + 1), 3), 2)
def feather(m, a, b, w, c, tip, up=(0, 1, 0), curl=0.0, bar=None, tk=0.72, spec=0.12):
    g, t = vane(a, b, w, up, curl); t = t[:len(g.V)]
    def f(V, N): C = lay(np.tile(rgb(c), (len(V), 1)), sm01(tk, tk + 0.2, t), tip); return lay(C, (np.sin(t * 21) > 0.35) * 0.55, bar) if bar else C
    m.add(g, c, fn=f, wear=0, gr=0.12, spec=spec, ang=40)
def bcoat(id, y0=0.0, k=1.0):
    up, md, lo = BIRD[id]['c']; bar = BIRD[id]['bar']
    def f(V, N):
        y = V[:, 1] / k - y0; c = mix(lo, md, sm01(-0.03, 0.025, y + (fbm(V, 26, 3, 2) - 0.5) * 0.03)[:, None]); c = lay(c, sm01(0.03, 0.07, y), up)
        return lay(c, sm01(0.1, 0.5, np.sin(V[:, 2] / k * 150 + np.abs(V[:, 0]) / k * 60 + vn(V, 30, 2) * 3)) * sm01(0.01, -0.02, y) * 0.85, bar) if bar else c
    return f
def bhead(m, id, x, y, z, k=1.0):   # the head at (x, y, z), looking to -z
    B = BIRD[id]; up, md, lo = B['c']; at = lambda g: g.sc(k).at(x, y, z); A = lambda g, *a, **q: m.add(at(g), *a, **q); hi = 1.0
    if id == 'baykus':
        def f(V, N): W = (V - [x, y, z]) / k; r = np.hypot(np.abs(W[:, 0]) - 0.036, W[:, 1] + 0.002); c = lay(mix(md, up, sm01(0.02, 0.07, W[:, 1])[:, None]), sm01(0.4, 0.7, vn(W, 60, 3)) * 0.4, up); c = lay(c, (r < 0.047) * (W[:, 2] < -0.03), lo); return lay(c, sm01(0.005, 0.002, abs(r - 0.047)) * (W[:, 2] < -0.02), 0x3a2418)
        g = skin([ell(0, 0, 0, 0.088, 0.08, 0.075), ell(0.034, -0.002, -0.036, 0.046, 0.05, 0.04), ell(-0.034, -0.002, -0.036, 0.046, 0.05, 0.04), ell(0, -0.055, 0.01, 0.075, 0.05, 0.07)], 900, 0.011); m.add(at(g), 0xffffff, fn=f, wear=0.15, ang=80); E = Model('x'); eye(E, 0.037, 0.004, -0.074, 0.0205, B['eye'], 0.24, 0, 0.52)
        for p in E.P: p['g'] = at(p['g']); m.P.append(p)
        A(horn([(0, -0.012, -0.078), (0, -0.024, -0.098), (0, -0.046, -0.09)], 0.012), B['beak'], 0x1a1214, spec=0.5)
        for s in (1, -1):
            for i in range(3): feather(m, tuple(np.array([s * (0.036 + 0.012 * i), 0.055, -0.03 + 0.012 * i]) * k + [x, y, z]), tuple(np.array([s * (0.07 + 0.018 * i), 0.128 - 0.02 * i, -0.012 + 0.016 * i]) * k + [x, y, z]), 0.012 * k, up, B['tip'], (0, 0.2, -1), 0.1)
            for i in range(3): feather(m, tuple(np.array([s * 0.006, 0.022 + 0.004 * i, -0.082]) * k + [x, y, z]), tuple(np.array([s * (0.05 + 0.006 * i), 0.05 + 0.01 * i, -0.062]) * k + [x, y, z]), 0.007 * k, lo, lo, (0, 0, -1))
        return
    if id == 'kugu':
        m.add(at(skin([ell(0, 0, 0, 0.036, 0.036, 0.05), ell(0, -0.008, -0.036, 0.026, 0.026, 0.035)], 420, 0.009)), 0xffffff, fn=lambda V, N: lay(np.tile(rgb(md), (len(V), 1)), sm01(-0.045, -0.055, (V[:, 2] - z) / k) * 1.0, 0x1a1418), wear=0.1, ang=80); A(T([(0, -0.004, -0.058), (0, -0.012, -0.088), (0, -0.024, -0.124)], [0.02, 0.017, 0.011], 9, flat=0.72), B['beak'], 0xd85a18, spec=0.4); A(ell(0, 0.009, -0.064, 0.013, 0.014, 0.014), 0x1a1418, 0x1a1418, spec=0.4); A(ell(0, -0.025, -0.13, 0.008, 0.006, 0.007, sub=2), 0x1a1418, 0x1a1418)
        for s in (1, -1): A(T([(s * 0.012, 0.0, -0.058), (s * 0.028, 0.006, -0.036), (s * 0.032, 0.01, -0.022)], [0.009, 0.007, 0.002], 6), 0x1a1418, 0x1a1418, wear=0)
        E = Model('x'); eye(E, 0.029, 0.012, -0.03, 0.0072, B['eye'], 1.15, 0.0, 0.6)
        for p in E.P: p['g'] = at(p['g']); m.P.append(p)
        return
    rv = id == 'kuzgun'
    def f(V, N):
        W = (V - [x, y, z]) / k; c = lay(mix(md if not rv else up, up, sm01(-0.01, 0.03, W[:, 1])[:, None]), sm01(0.45, 0.6, vn(W, 50, 3)) * 0.5, md)
        if not rv: c = lay(c, sm01(-0.004, -0.018, W[:, 1]) * sm01(0.05, -0.02, W[:, 2]), lo); c = lay(c, sm01(0.016, 0.009, abs(W[:, 2] + 0.03 + 0.25 * W[:, 1])) * sm01(0.012, 0.0, W[:, 1]) * sm01(-0.055, -0.04, W[:, 1]), 0x2c1a16)
        return c
    g = skin([ell(0, 0, 0, 0.058, 0.055, 0.064), ell(0, -0.005, -0.035, 0.042, 0.04, 0.045), ell(0, 0.024, -0.03, 0.042, 0.022, 0.045, 0.15)] + ([ell(0, -0.042, 0.0, 0.044, 0.04, 0.055)] if rv else []), 620, 0.011); m.add(at(g), 0xffffff, fn=f, wear=0.15, ang=80, spec=0.25 if rv else 0)
    if rv: A(T([(0, 0.004, -0.06), (0, 0.004, -0.1), (0, -0.01, -0.136), (0, -0.026, -0.15)], [0.024, 0.021, 0.012, 0.002], 9), B['beak'], 0x0e0c12, spec=0.5); A(T([(0, -0.016, -0.055), (0, -0.018, -0.1), (0, -0.018, -0.13)], [0.016, 0.012, 0.002], 8), 0x14121a, 0x14121a, spec=0.4); fur(m, g, 40, 0.04 * k, 0.008 * k, (0, -1, 0.1), f, lambda P, N: P[:, 1] < y - 0.03 * k, 0.4, sd=3)
    else: A(T([(0, 0.004, -0.066), (0, 0.004, -0.088), (0, -0.012, -0.106), (0, -0.036, -0.104)], [0.021, 0.018, 0.0105, 0.001], 9), B['beak'], 0x8a5a20, spec=0.5, fn=lambda V, N: lay(np.tile(rgb(B['beak']), (len(V), 1)), sm01(-0.086, -0.1, (V[:, 2] - z) / k), 0x3a2a28)); A(T([(0, -0.018, -0.062), (0, -0.022, -0.09)], [0.012, 0.004], 7), 0xb8842c, 0x7a5420, spec=0.4)
    E = Model('x'); eye(E, 0.044, 0.01, -0.04, 0.0135 if not rv else 0.012, B['eye'], 0.95, 0.05, 0.6, B['cere'] if not rv else 0x0a080e)
    for p in E.P: p['g'] = at(p['g']); m.P.append(p)
    for s in (1, -1): A(T([(s * 0.026, 0.028, -0.074), (s * 0.047, 0.03, -0.04), (s * 0.05, 0.026, -0.006)], [0.004, 0.009, 0.002], 6), up, up, wear=0)
def talons(m, x, y, z, c=0xe8b040, k=1.0):
    for i in (-1, 0, 1): m.add(T([(x, y + 0.02 * k, z), (x + i * 0.012 * k, y + 0.008 * k, z - 0.018 * k), (x + i * 0.019 * k, y - 0.004 * k, z - 0.036 * k)], [0.0085 * k, 0.0075 * k, 0.006 * k], 6), c, 0x9a6a24, wear=0.3); m.add(horn([(x + i * 0.019 * k, y - 0.002 * k, z - 0.034 * k), (x + i * 0.021 * k, y - 0.004 * k, z - 0.048 * k), (x + i * 0.021 * k, y - 0.018 * k, z - 0.052 * k)], 0.0055 * k, 5, 2), 0x1c1416, 0x1c1416, wear=0)
def birdy(id):
    B = BIRD[id]; up, md, lo = B['c']; f = bcoat(id); wl = B['wl']; sw = id == 'kugu'; sp = 0.35 if id == 'kuzgun' else 0.08
    @model(f'pt_{id}_b', ground=False)
    def _(m):
        g = skin([ell(0, 0, -0.03, 0.082, 0.076, 0.14), ell(0, 0.01, 0.08, 0.06, 0.05, 0.13), ell(0, 0.02, -0.12, 0.064, 0.064, 0.07)], 620, 0.014); m.add(g, 0xffffff, fn=f, wear=0.2, ang=80, spec=sp); fur(m, g, 90, 0.05, 0.014, (0, -0.2, 1), f, lambda P, N: N[:, 1] < 0.4, 0.2, sd=1)
        for i in range(-4, 5): e = 0.07 if id == 'kuzgun' else 0; feather(m, (i * 0.008, 0.02, 0.13), (i * (0.024 if not sw else 0.014), 0.012 - abs(i) * 0.003, 0.33 + e - abs(i) * (0.018 if e else 0.006) - (0.1 if sw else 0)), 0.02, up if i % 2 else md, B['tip'], (0, 1, 0), 0.02, B['bar'], spec=sp)
        if sw: m.add(T([(0, 0.02, -0.12), (0, 0.06, -0.2), (0, 0.12, -0.27), (0, 0.17, -0.35)], [0.055, 0.036, 0.028, 0.03], 11), 0xffffff, fn=lambda V, N: np.tile(rgb(md), (len(V), 1)), wear=0.1, ang=80); bhead(m, id, 0, 0.178, -0.37, 1.0)
        else: bhead(m, id, 0, 0.055 if id != 'baykus' else 0.05, -0.17)
        for s in (1, -1): talons(m, s * 0.034, -0.075, 0.05, 0xe8b040 if not id == 'kuzgun' and not sw else 0x2a2430, 0.8)
    @model(f'pt_{id}_w', ground=False)
    def _(m):   # x > 0: from the shoulder to the wrist, .22 away; the trailing edge at +z
        m.add(T([(-0.03, 0, 0), (0.1, 0.012, -0.035), (0.23, 0.004, -0.03)], [0.036, 0.026, 0.017], 9, flat=0.6), md, up, wear=0.2, spec=sp)
        for i in range(8): u = i / 7; feather(m, (0.0 + u * 0.22, -0.004, -0.01), (0.012 + u * 0.24, -0.012, (0.16 + 0.02 * math.sin(u * PI)) * wl), 0.022, md if i % 2 else up, B['tip'], (0, 1, 0), 0.05, B['bar'], spec=sp)
        for r, (z0, z1, c) in enumerate(((-0.02, 0.085, up), (-0.035, 0.035, md if id != 'kuzgun' else lo))):
            for i in range(8): u = (i + 0.5 * r) / 7.5; feather(m, (u * 0.22, 0.008 + 0.007 * r, z0), (0.008 + u * 0.235, 0.006 + 0.006 * r, z1), 0.018, c, up if r else md, (0, 1, 0), 0.05, spec=sp)
    @model(f'pt_{id}_o', ground=False)
    def _(m):
        m.add(T([(-0.015, 0, -0.03), (0.08, 0.004, -0.034), (0.15, 0, -0.012)], [0.018, 0.013, 0.004], 8, flat=0.6), md, up, wear=0.2, spec=sp)
        for i in range(8): feather(m, (0.005 + i * 0.013, -0.002 - i * 0.0014, -0.026 + i * 0.008), ((0.3 - i * 0.034) * wl, -0.006, (-0.05 + i * 0.03) * wl), 0.0165, up if i % 2 else md, B['tip'], (0, 1, 0), 0.04, B['bar'], 0.55, spec=sp)
        for i in range(6): feather(m, (0.0 + i * 0.016, 0.008, -0.03 + i * 0.003), (0.1 + i * 0.014 - i * 0.012, 0.006, -0.02 + i * 0.022), 0.014, md if id != 'kuzgun' else lo, up, (0, 1, 0), 0.04, spec=sp)
for i in BIRD: birdy(i)
# ---------- the Kut flame: three shells of light and a face
def flame(h, r, n, amp, sd, seg=22):
    q = rs(sd); ph = q.uniform(0, 6, 4); Y = np.linspace(0, 1, 18 if not HI else 60); seg = seg * (3 if HI else 1); V, F = [], []
    for j, t in enumerate(Y):
        R = r * (math.sin(min(1, t * 2.35) * PI / 2) ** 0.7) * (1 - max(0, t - 0.32) / 0.68) ** 1.15 + 0.001
        for i in range(seg): a = i / seg * 2 * PI; k = 1 + amp * t * (math.sin(a * n + ph[0] + t * 5) + 0.5 * math.sin(a * 2 + ph[1] - t * 6)); V.append((math.cos(a) * R * k + 0.05 * h * t * t * math.sin(t * 6 + ph[2]), h * (t + amp * 0.35 * t * math.sin(a * n + ph[0] + t * 5)) - r * 0.8, math.sin(a) * R * k))
    for j in range(len(Y) - 1):
        for i in range(seg): a, b = j * seg + i, j * seg + (i + 1) % seg; F.append([a, a + seg, b + seg, b])
    F.append(list(range(seg))); return Geo(V, F)
for key, (h, r, n, amp, c, c2, c3) in dict(a=(0.42, 0.125, 5, 0.34, 0xff7a1c, 0xffa030, 0xe0481a), b=(0.31, 0.1, 4, 0.26, 0xffc03a, 0xffdc70, 0xff9a28), c=(0.2, 0.074, 3, 0.18, 0xfff6d0, 0xfff0b0, 0xffd868)).items():
    @model(f'pt_kut_{key}', ground=False)
    def _(m, h=h, r=r, n=n, amp=amp, c=c, c2=c2, c3=c3, key=key):
        g = flame(h, r, n, amp, 3); g.at(0, 0, dict(a=0.03, b=-0.012, c=-0.05)[key]); m.glow(g, c, c2, fn=lambda V, N: lay(mix(c, c2, sm01(-r, h * 0.3, V[:, 1])[:, None]), sm01(h * 0.35, h * 0.85, V[:, 1]), c3))
        if key == 'c':
            for s in (1, -1): m.add(ell(s * 0.03, -0.005, -0.118, 0.0115, 0.018, 0.008), 0x3a1c14, 0x3a1c14, wear=0); m.add(ell(s * 0.033, 0.002, -0.125, 0.0038, 0.005, 0.003, sub=1), 0xffffff, 0xffffff, wear=0); m.add(T([(0, -0.032, -0.122), (s * 0.009, -0.031, -0.122), (s * 0.015, -0.026, -0.12)], [0.0032, 0.0032, 0.001], 5), 0x6a2a14, 0x6a2a14, wear=0)
