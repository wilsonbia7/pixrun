"""V39 · the eight small enemies of the lands, jointed. All face +z (toward the runner), metres; pivots in brackets.
fo_t* toad: b body, s throat, l hind leg [hip], f fore leg [shoulder] · fo_s* clock guard: b trunk, h head [neck], a arm [shoulder], l leg [hip], w halberd [grip]
fo_p* spider: b body, l thigh [root], m shin [knee] · fo_a* ember lizard: b chest, c hip+tail root [middle], t tail, h head [neck], l leg [hip]
fo_o* kormos: b hood+chest, r rags (hem) [waist], a arm [shoulder] · fo_i* sand djinn: b trunk, h head, a arm, w whirl · fo_x* star spirit: b, h, a, r · the ice wolf is a beast (fo_wolf parts named lf_w*)"""
from lib import *
MODELS = {}; model = reg(MODELS)
def ell(x, y, z, rx, ry, rz, a=0, b=0, c=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(a, b, c).at(x, y, z)
def skin(L, tris, vox=0.035, sm=3): return remesh(join(L), vox * 0.6, sm * 3, int(tris * 3))   # V42: three times the faces, no flat facets at the fine grid
def horn(P, r, seg=8, n=3): S = spline(P, n); return tube(S, [r * (1 - i / (len(S) - 1)) ** 0.75 + 0.006 for i in range(len(S))], seg)
def grad(lo, hi, y0, y1, top=None, k=0.5, sd=3, f=5.0):
    def g(V, N):
        h = np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1); n = fbm(V, f, sd, 3); c = mix(lo, hi, np.clip(h * 1.1 + (n - 0.5) * 0.7, 0, 1)[:, None])
        if top is not None: c = mix(c, top, (np.clip(N[:, 1], 0, 1) ** 2 * k * np.clip(n * 1.8 - 0.35, 0, 1))[:, None])
        return c
    return g
def rags(n, r0, r1, y0, h, sd, flare=1.0, w=0.3, c=0x1a1420, c2=0x3a2c40, m=None, front=1.0):   # hanging torn strips round a waist
    q = rs(sd)
    for i in range(n):
        a = i / n * 2 * PI + q.uniform(-0.1, 0.1); l = h * q.uniform(0.72, 1.0); W = w * q.uniform(0.8, 1.2); S = 6; V = []; F = []
        for j in range(S):
            t = j / (S - 1); R = r0 + (r1 - r0) * t ** 0.8 * flare + 0.03 * math.sin(t * 5 + i); y = y0 - l * t; ww = W * (0.62 + 0.5 * t) * (1 - 0.75 * max(0, t - 0.72) / 0.28); a2 = a + 0.12 * math.sin(t * 3 + i * 1.7)
            for s in (-1, 0, 1): b = a2 + s * ww / (2 * max(0.12, R)); rr = R + (0.03 if s == 0 else 0); V.append((math.sin(b) * rr, y + (0.05 * q.uniform(-1, 1) if j == S - 1 else 0), math.cos(b) * rr * front))
        for j in range(S - 1):
            for s in range(2): p = j * 3 + s; F.append([p, p + 3, p + 4, p + 1])
        g = Geo(V, F); m.add(g + Geo(np.array(V) * [0.97, 1, 0.97], F).flip(), mix(c, c2, q.uniform(0, 0.5)), c2, wear=0.5, f=(16, 3, 16), gr=0.4)

# ---------- the bog toad: wide, warty, moss on its back
@model('fo_tb', ground=False)
def _(m):
    L = [ell(0, 0.36, -0.12, 0.52, 0.3, 0.6), ell(0, 0.46, 0.22, 0.46, 0.24, 0.42), ell(0, 0.4, 0.5, 0.42, 0.19, 0.24), ell(0, 0.24, 0.1, 0.44, 0.17, 0.5)]
    for s in (1, -1): L += [ell(s * 0.25, 0.64, 0.38, 0.14, 0.14, 0.16), ell(s * 0.42, 0.42, -0.35, 0.22, 0.2, 0.3), ell(s * 0.4, 0.36, 0.28, 0.17, 0.16, 0.2)]
    g = skin(L, 1500, 0.036)
    def f(V, N):   # pale belly, dark bars over the back, a light line down the spine
        c = grad(0xd8c488, 0x5a6a2c, 0.16, 0.46, 0x7a8c3a)(V, N); up = np.clip((V[:, 1] - 0.4) * 9, 0, 1)[:, None]; b = np.clip((np.sin(V[:, 2] * 15 + np.abs(V[:, 0]) * 7 + vn(V, 4, 2) * 2.4) - 0.35) * 4, 0, 1)[:, None]
        c = mix(c, 0x35461c, b * up * 0.8); return mix(c, 0xb8b45a, np.clip(1 - np.abs(V[:, 0]) / 0.035, 0, 1)[:, None] * up * 0.8)
    q = rs(6); nn = g.vnor(); K = [i for i in range(len(g.V)) if g.V[i][1] > 0.4 and nn[i][1] > 0.25 and abs(g.V[i][0]) > 0.06]; P = []
    for i in q.permutation(K):   # warts, one by one, none on another
        if all(np.linalg.norm(g.V[i] - o) > 0.1 for o in P): P.append(g.V[i])
        if len(P) > 34: break
    for v in P: w = q.uniform(0.022, 0.044); m.add(ell(v[0], v[1], v[2], w, w * 0.75, w, sub=2), 0xc8682a if q.uniform() < 0.45 else 0x8a9a44, 0x6a3418 if q.uniform() < 0.5 else 0x4a5a26, wear=0.4, spec=0.35)
    m.add(g, 0x5a6a2c, fn=f, wear=0.7, gr=0.25, f=(8, 8, 8), spec=0.3, ang=70); m.add(tube([(math.sin(a) * 0.43, 0.38 - 0.05 * math.cos(a * 2), 0.42 + math.cos(a) * 0.32) for a in np.linspace(-1.35, 1.35, 13)], 0.016, 6), 0x2a1c14, 0x1a100c)
    for s in (1, -1): m.glow(ell(s * 0.29, 0.68, 0.49, 0.068, 0.062, 0.05, sub=2), 0xffb02a, 0xff6a1a); m.add(ell(s * 0.3, 0.68, 0.535, 0.018, 0.046, 0.016, sub=2), 0x100806, 0x100806); m.add(ell(s * 0.27, 0.73, 0.43, 0.12, 0.05, 0.12, 0.35, 0, s * -0.25), 0x4a5a26, 0x35421c, wear=0.6)
@model('fo_ts', ground=False)
def _(m): m.add(ell(0, 0, 0, 0.3, 0.2, 0.2), 0xe8d49a, 0xc8a058, wear=0.2, spec=0.4, gr=0.2)
@model('fo_tl', ground=False)
def _(m): m.add(skin([tube([(0, 0, 0), (0.18, -0.02, 0.2), (0.24, -0.12, 0.3)], [0.17, 0.15, 0.1], 10), tube([(0.24, -0.1, 0.3), (0.2, -0.24, 0.02), (0.22, -0.3, -0.06)], [0.1, 0.075, 0.06], 9), ell(0.26, -0.33, 0.12, 0.11, 0.03, 0.2)] + [tube([(0.26, -0.33, 0.2), (0.26 + a, -0.34, 0.4)], [0.035, 0.022], 6) for a in (-0.1, 0.02, 0.14)], 520, 0.024), 0x55642a, 0x3a4420, fn=grad(0x9a8a50, 0x56662a, -0.34, 0.1, 0x8a9a44), wear=0.6, spec=0.25)
@model('fo_tf', ground=False)
def _(m): m.add(skin([tube([(0, 0, 0), (0.1, -0.14, 0.04), (0.04, -0.28, 0.1)], [0.09, 0.07, 0.05], 9), ell(0.05, -0.31, 0.15, 0.07, 0.025, 0.08)] + [tube([(0.05, -0.31, 0.17), (0.05 + a, -0.32, 0.28)], [0.026, 0.016], 6) for a in (-0.07, 0, 0.08)], 300, 0.02), 0x55642a, 0x3a4420, fn=grad(0x9a8a50, 0x56662a, -0.3, 0.1), wear=0.6, spec=0.25)

# ---------- the guard of the clock ruins: a bronze harness with a turning heart
BZ, BZ2, BZ3 = 0xc88a3c, 0x7a4a1c, 0xf0c060
@model('fo_sb', ground=False)
def _(m):
    m.add(lathe([(0.02, 0.8), (0.2, 0.8), (0.25, 0.9), (0.2, 1.02), (0.24, 1.14), (0.38, 1.36), (0.4, 1.56), (0.3, 1.72), (0.12, 1.78), (0.02, 1.78)], 18).sc(1, 1, 0.72), BZ, BZ2, wear=1.0, spec=0.5, f=(4, 4, 4), gr=0.3); h = lathe([(0.02, 0), (0.2, 0), (0.22, 0.04), (0.2, 0.08), (0.02, 0.08)], 16).rot(PI / 2).at(0, 1.42, 0.22); m.add(h, 0x2a1c18, 0x140c0c)
    m.add(gear(0.2, 10, 0.05, 0.05, 4, 0.045).at(0, 1.42, 0.31), BZ3, BZ, spec=0.7, wear=0.8); m.glow(ell(0, 1.42, 0.33, 0.055, 0.055, 0.03, sub=2), 0xff7a2a, 0xffc060)
    for s in (1, -1):
        m.add(skin([ell(s * 0.42, 1.6, 0, 0.19, 0.17, 0.2)], 200, 0.03), BZ, BZ2, wear=1.0, spec=0.5); m.add(torus(0.17, 0.024, 16, 6, 1, 1).rot(0, PI / 2, s * 0.5).at(s * 0.44, 1.57, 0), BZ3, BZ, spec=0.6)
        for i in range(3): m.add(cube(0.14, 0.24, 0.03, 0.012, 1, 9).rot(s * 0 + 0.1, 0, s * 0.12).at(s * (0.1 + 0.02 * i), 0.76 - 0.02 * i, 0.17 - 0.16 * i), BZ if i % 2 else BZ2, BZ2, wear=0.9, spec=0.4)
        for y in (1.2, 1.3): m.add(ell(s * 0.24, y, 0.2, 0.018, 0.018, 0.012, sub=1), BZ3, BZ3, spec=0.6)
    m.add(cloth(0.36, 0.62, 5, 5, 0.04, 1.2, 0.5, 3, sway=-0.12).at(0, 0.86, 0.19), 0x7c1420, 0x4a0c14, wear=0.4); m.add(tamga(0.5, 0.018).at(0, 0.7, 0.24), BZ3, BZ, spec=0.5)
    m.add(tube([(0.1, 1.7, -0.2), (0.12, 1.95, -0.28), (0.1, 2.15, -0.26)], [0.05, 0.045, 0.05], 8), BZ2, 0x3a2414, wear=0.8)
@model('fo_sh', ground=False)
def _(m):
    m.add(lathe([(0.1, -0.02), (0.15, 0.02), (0.18, 0.12), (0.185, 0.26), (0.14, 0.38), (0.06, 0.46), (0.015, 0.6)], 16).sc(1, 1, 1.06), BZ, BZ2, wear=1.0, spec=0.55, gr=0.3); m.add(cube(0.3, 0.1, 0.05, 0.02, 1, 9).at(0, 0.17, 0.175), 0x140c0c, 0x140c0c); m.add(prism([(-0.03, 0), (0.03, 0), (0.02, 0.26), (-0.02, 0.26)], 0.05, 0.01).at(0, 0.0, 0.2), BZ3, BZ, spec=0.6)
    for s in (1, -1): m.glow(ell(s * 0.075, 0.175, 0.2, 0.036, 0.018, 0.012, 0, 0, s * 0.3, 1), 0xff5a2a, 0xffb060); m.add(horn([(s * 0.17, 0.26, 0), (s * 0.3, 0.32, 0.02), (s * 0.34, 0.48, 0.05)], 0.036, 7), BZ3, BZ2, spec=0.5)
    m.add(torus(0.18, 0.02, 18, 6, 1, 1.05).rot(PI / 2).at(0, 0.28, 0), BZ3, BZ, spec=0.6)
@model('fo_sa', ground=False)
def _(m):   # hangs down
    m.add(tube([(0, 0.02, 0), (0, -0.3, 0)], [0.085, 0.075], 10), BZ2, 0x3a2414, wear=0.9, spec=0.4); m.add(ell(0, -0.33, 0, 0.09, 0.09, 0.09), BZ3, BZ, spec=0.6); m.add(lathe([(0.06, -0.68), (0.085, -0.64), (0.12, -0.42), (0.1, -0.36)], 12), BZ, BZ2, wear=1.0, spec=0.5); m.add(skin([ell(0, -0.74, 0.01, 0.085, 0.085, 0.1), tube([(0.06, -0.72, 0.05), (0.02, -0.78, 0.1)], 0.03, 6)], 160, 0.022), BZ2, 0x3a2414, wear=0.8)
@model('fo_sl', ground=False)
def _(m):
    m.add(tube([(0, 0.04, 0), (0, -0.36, 0.01)], [0.12, 0.085], 10), BZ2, 0x3a2414, wear=0.9, spec=0.4); m.add(ell(0, -0.4, 0.04, 0.105, 0.11, 0.11), BZ3, BZ, spec=0.6); m.add(lathe([(0.075, -0.78), (0.1, -0.74), (0.115, -0.55), (0.09, -0.44)], 12), BZ, BZ2, wear=1.0, spec=0.5); m.add(cube(0.2, 0.1, 0.36, 0.035).at(0, -0.82, 0.06), BZ2, 0x3a2414, wear=0.9)
@model('fo_sw', ground=False)
def _(m):
    m.add(tube([(0, -0.95, 0), (0, 1.25, 0)], 0.028, 8), 0x5a3a24, 0x34200f, f=(20, 3, 20), gr=0.4); m.add(prism([(0.0, 0.62), (0.16, 0.55), (0.36, 0.66), (0.42, 0.86), (0.34, 1.08), (0.14, 1.14), (0.0, 1.04), (0.07, 0.84)], 0.03, 0.012, 1), 0xb8bcc8, 0x5a5e6e, spec=0.7, wear=0.9); m.add(prism([(-0.04, 1.2), (0.04, 1.2), (0, 1.62)], 0.03, 0.01), 0xb8bcc8, 0x5a5e6e, spec=0.7, wear=0.9)
    m.add(tube([(0.4, 0.68, 0), (0.435, 0.86, 0), (0.35, 1.07, 0)], 0.018, 5), CRIMSON, CRIMSON_D); m.add(horn([(-0.02, 0.84, 0), (-0.18, 0.88, 0), (-0.28, 0.78, 0)], 0.04, 7), 0xb8bcc8, 0x5a5e6e, spec=0.6); m.add(torus(0.045, 0.02, 10, 6).rot(PI / 2).at(0, 0.6, 0), BZ3, BZ, spec=0.6)

# ---------- the crystal spider: hangs by its thread, the body all plates and shards
@model('fo_pb', ground=False)
def _(m):
    g = skin([ell(0, 0.06, -0.42, 0.42, 0.34, 0.5), ell(0, 0.0, 0.1, 0.25, 0.18, 0.28), ell(0, -0.02, 0.36, 0.16, 0.13, 0.13)], 900, 0.034).rough(0.012, 7); m.add(g, 0x3a2a5a, fn=grad(0x1c1430, 0x4a3678, -0.2, 0.35, 0x8a6ad0, 0.8), wear=0.8, spec=0.4, ang=60); q = rs(5)
    for i in range(15):
        a = q.uniform(0, 6.28); r = q.uniform(0.05, 0.3); x, z = math.cos(a) * r, -0.44 + math.sin(a) * r * 1.1; m.add(crystal(q.uniform(0.2, 0.46), q.uniform(0.04, 0.085), 6, i, 0.4).rot(z * 0.5 - 0.1, 0, -x * 1.6).at(x, 0.26 - r * 0.25, z), 0xd8a0ff if i % 3 else 0xff8ac8, 0x7a4ac8, spec=0.8, wear=0.6)
    for x, y, r in ((0.05, 0.06, 0.036), (-0.05, 0.06, 0.036), (0.12, 0.03, 0.028), (-0.12, 0.03, 0.028), (0.08, 0.12, 0.02), (-0.08, 0.12, 0.02)): m.glow(ell(x, y, 0.46 - abs(x) * 0.5, r, r, r * 0.7, sub=1), 0xff4a3a, 0xffa060)
    for s in (1, -1): m.add(horn([(s * 0.07, -0.06, 0.44), (s * 0.1, -0.16, 0.54), (s * 0.03, -0.24, 0.52)], 0.04, 7), 0xe8d8ff, 0x8a7ab0, spec=0.6); m.add(tube([(s * 0.12, -0.03, 0.4), (s * 0.22, 0.02, 0.56), (s * 0.18, -0.12, 0.64)], [0.035, 0.03, 0.015], 7), 0x4a3678, 0x1c1430)
    m.add(tamga(0.7, 0.02).rot(-PI / 2 + 0.3).at(0, 0.4, -0.2), 0xffc860, GD2, spec=0.5)
@model('fo_pl', ground=False)
def _(m): m.add(tube(spline([(0, 0, 0), (0.24, 0.14, 0), (0.52, 0.34, 0)], 3), [0.07, 0.06, 0.05, 0.05, 0.045, 0.045, 0.05], 8), 0x4a3678, 0x1c1430, wear=0.8, spec=0.4); m.add(crystal(0.2, 0.04, 5, 2, 0.5).rot(0, 0, 0.5).at(0.48, 0.36, 0), 0xd8a0ff, 0x7a4ac8, spec=0.8)
@model('fo_pm', ground=False)
def _(m): m.add(tube(spline([(0, 0, 0), (0.2, -0.12, 0), (0.36, -0.52, 0), (0.4, -0.86, 0)], 3), [0.05, 0.05, 0.046, 0.042, 0.04, 0.034, 0.03, 0.024, 0.016, 0.004], 7), 0x5a4490, 0x241a40, wear=0.9, spec=0.5); m.add(tube([(0.385, -0.66, 0), (0.4, -0.86, 0)], [0.036, 0.006], 6), 0xe8c8ff, 0x9a6ae0, spec=0.7)

# ---------- the ember lizard: a cracked black hide over fire
def hide(m, g, sd=3):
    def f(V, N): n = fbm(V, 6, sd, 3); r = np.clip((ridge(V, 3.6, sd) - 0.8) * 9, 0, 1)[:, None]; return mix(mix(0x4a3630, 0xa08470, np.clip(n * 1.6 - 0.3 + N[:, 1] * 0.2, 0, 1)[:, None]), 0xff7a1e, r)
    m.add(g, 0x2a1e1c, fn=f, wear=0.6, spec=0.2, ang=60)
@model('fo_ab', ground=False)
def _(m):
    g = skin([ell(0, 0.34, 0.1, 0.3, 0.2, 0.36), ell(0, 0.4, 0.36, 0.24, 0.17, 0.24), ell(0.26, 0.36, 0.28, 0.13, 0.13, 0.15), ell(-0.26, 0.36, 0.28, 0.13, 0.13, 0.15)], 760, 0.032).rough(0.014, 8); hide(m, g)
    for i in range(4): m.add(crystal(0.2 - 0.02 * i, 0.055, 4, i, 0.6).rot(-0.3).at(0, 0.5 - 0.02 * i, 0.4 - i * 0.16), 0x3a2622, 0x1a1010, wear=0.7); m.glow(crystal(0.12, 0.03, 4, i, 0.6, 0).rot(-0.3).at(0, 0.56 - 0.02 * i, 0.38 - i * 0.16), 0xff8a2a, 0xffd060)
@model('fo_ac', ground=False)
def _(m):
    g = skin([ell(0, 0.32, -0.1, 0.27, 0.18, 0.34), tube([(0, 0.32, -0.2), (0, 0.27, -0.5), (0, 0.22, -0.72)], [0.2, 0.15, 0.11], 10), ell(0.24, 0.32, -0.14, 0.13, 0.13, 0.17), ell(-0.24, 0.32, -0.14, 0.13, 0.13, 0.17)], 640, 0.032).rough(0.014, 8, 2); hide(m, g, 5)
    for i in range(4): m.add(crystal(0.16 - 0.02 * i, 0.045, 4, i + 9, 0.6).rot(-0.4).at(0, 0.46 - 0.05 * i, -0.06 - i * 0.16), 0x3a2622, 0x1a1010, wear=0.7)
@model('fo_at', ground=False)
def _(m): g = tube(spline([(0, 0, 0.04), (0, -0.05, -0.3), (0, -0.06, -0.62), (0, 0.02, -0.92)], 3), [0.115, 0.1, 0.09, 0.08, 0.07, 0.055, 0.045, 0.035, 0.024, 0.008], 9).rough(0.008, 8); hide(m, g, 7); m.glow(horn([(0, 0.0, -0.84), (0, 0.06, -0.98), (0, 0.2, -1.04)], 0.045, 6), 0xff8a2a, 0xffd060)
@model('fo_ah', ground=False)
def _(m):
    g = skin([ell(0, 0.03, 0.12, 0.19, 0.13, 0.2), ell(0, -0.01, 0.34, 0.14, 0.09, 0.18), ell(0, 0.0, -0.02, 0.17, 0.15, 0.14)], 520, 0.026).rough(0.01, 9); hide(m, g, 9); m.add(tube([(math.sin(a) * 0.145, -0.03, 0.26 + math.cos(a) * 0.24) for a in np.linspace(-1.3, 1.3, 11)], 0.014, 5), 0xff8a2a, 0xff5a1a)
    for s in (1, -1): m.glow(ell(s * 0.13, 0.11, 0.22, 0.035, 0.032, 0.045, sub=2), 0xffd84a, 0xff9a2a); m.add(horn([(s * 0.13, 0.12, 0.02), (s * 0.24, 0.2, -0.1), (s * 0.26, 0.3, -0.24)], 0.05, 7), 0x5a4038, 0x241614, wear=0.8); m.add(horn([(s * 0.18, 0.02, 0.0), (s * 0.3, 0.04, -0.1), (s * 0.34, 0.1, -0.2)], 0.035, 6), 0x5a4038, 0x241614, wear=0.8)
@model('fo_al', ground=False)
def _(m): g = skin([tube([(0, 0, 0), (0.2, 0.03, 0.02), (0.27, -0.2, 0.06), (0.28, -0.28, 0.08)], [0.1, 0.085, 0.06, 0.055], 9), ell(0.3, -0.31, 0.14, 0.08, 0.03, 0.1)], 300, 0.024); hide(m, g, 11); [m.add(horn([(0.3 + x, -0.3, 0.2), (0.31 + x * 1.4, -0.3, 0.28), (0.31 + x * 1.5, -0.335, 0.32)], 0.02, 5), 0xd8b890, 0x8a6a4a) for x in (-0.05, 0, 0.05)]

# ---------- KORMOS: a restless dead one: hood, bone mask, arms of root and bone, no feet
@model('fo_ob', ground=False)
def _(m):
    g = skin([ell(0, 1.4, -0.03, 0.3, 0.3, 0.2), ell(0, 1.15, 0, 0.2, 0.26, 0.15), ell(0, 1.78, 0.02, 0.23, 0.27, 0.24), ell(0, 1.98, -0.1, 0.15, 0.18, 0.18), ell(0.3, 1.5, -0.02, 0.15, 0.12, 0.14), ell(-0.3, 1.5, -0.02, 0.15, 0.12, 0.14)], 900, 0.036).rough(0.02, 5); g = cut(g, ell(0, 1.77, 0.2, 0.155, 0.2, 0.2, sub=2)); g = decimate(g, 1000); m.add(g, 0x2a2034, fn=grad(0x120c18, 0x3c2e4a, 0.9, 1.9, 0x6a5478), wear=0.7, ang=60)
    k = skull(0.4, tris=420).rot(0.1).at(0, 1.56, 0.06); m.add(k, 0xe8dcc0, 0x9a8868, wear=0.8, gr=0.3)
    for s in (1, -1): m.glow(ell(s * 0.066, 1.755, 0.2, 0.03, 0.028, 0.02, sub=1), 0xff4a2a, 0xffb060); m.add(horn([(s * 0.14, 1.98, -0.04), (s * 0.3, 2.12, -0.04), (s * 0.28, 2.3, 0.02)], 0.045, 7), 0x5a4a48, 0x2a2024, wear=0.8); m.add(cloth(0.34, 0.42, 4, 4, 0.03, 1.1, 0.8, 4).rot(0, 0, s * 0.3).at(s * 0.32, 1.52, 0.12), 0x4a2a3a, 0x241420, wear=0.5)
    for i in range(5): rib(m, [(0.02, 1.36 - 0.075 * i, 0.19), (0.13, 1.37 - 0.075 * i, 0.18), (0.2, 1.34 - 0.075 * i, 0.08)], 0.016); rib(m, [(-0.02, 1.36 - 0.075 * i, 0.19), (-0.13, 1.37 - 0.075 * i, 0.18), (-0.2, 1.34 - 0.075 * i, 0.08)], 0.016)
    m.add(chain([(0.26, 1.6, 0.12), (0.12, 1.42, 0.24), (-0.1, 1.26, 0.22), (-0.24, 1.12, 0.1)], 0.09, 0.014), IR, IR2, spec=0.4); m.glow(ell(0, 1.22, 0.1, 0.07, 0.09, 0.05, sub=2), 0xff6a3a, 0xffc070)
@model('fo_or', ground=False)
def _(m): rags(11, 0.17, 0.42, 0.06, 1.05, 3, m=m, w=0.3); rags(7, 0.12, 0.26, 0.04, 0.8, 9, m=m, w=0.24, c=0x3a1a28, c2=0x5a2a38)
@model('fo_oa', ground=False)
def _(m):
    m.add(tube(spline([(0, 0, 0), (0.05, -0.2, 0.02), (0.02, -0.42, 0.04)], 3), [0.05, 0.036, 0.032, 0.036, 0.034, 0.032, 0.045], 8).rough(0.006, 14), BN, BN2, gr=0.3, wear=0.8); m.add(tube(spline([(0.02, -0.42, 0.04), (0.0, -0.62, 0.12), (0, -0.8, 0.2)], 3), [0.045, 0.028, 0.026, 0.026, 0.026, 0.026, 0.034], 8), BN, BN2, gr=0.3, wear=0.8); m.add(ell(0, -0.84, 0.22, 0.05, 0.05, 0.035), BN, BN2)
    for i in range(4): x = (i - 1.5) * 0.034; m.add(horn([(x, -0.86, 0.22), (x * 2.2, -0.98, 0.3), (x * 2.6, -1.12, 0.27), (x * 2.4, -1.2, 0.2)], 0.018, 6), BN, 0x5a4a38, wear=0.7)
    m.add(horn([(0.04, -0.84, 0.22), (0.12, -0.92, 0.28), (0.13, -1.02, 0.28)], 0.018, 6), BN, 0x5a4a38); m.add(cloth(0.24, 0.5, 4, 5, 0.03, 1.1, 0.8, 7).at(0.02, 0.02, 0.0), 0x2a2034, 0x120c18, wear=0.5); m.add(cloth(0.24, 0.42, 4, 5, 0.03, 1.1, 0.8, 8).rot(0, PI / 2).at(0.02, 0.02, 0.0), 0x3a2c48, 0x120c18, wear=0.5)

# ---------- the sand djinn: a turbaned swordsman grown out of a whirl
SD, SD2, SD3 = 0xc89a58, 0x7a5428, 0xf0d090
@model('fo_ib', ground=False)
def _(m):
    g = skin([ell(0, 1.42, 0, 0.34, 0.24, 0.2), ell(0, 1.12, 0, 0.21, 0.26, 0.16), ell(0.13, 1.46, 0.12, 0.15, 0.12, 0.09), ell(-0.13, 1.46, 0.12, 0.15, 0.12, 0.09), ell(0.36, 1.52, 0, 0.15, 0.15, 0.15), ell(-0.36, 1.52, 0, 0.15, 0.15, 0.15), tube([(0, 1.55, 0), (0, 1.74, 0.02)], 0.09, 9)], 820, 0.034); m.add(g, SD, fn=grad(SD2, SD, 0.9, 1.6, SD3), wear=0.8, gr=0.4, f=(6, 14, 6), ang=60)
    m.add(tube([(0.38, 1.62, -0.06), (0.1, 1.3, 0.2), (-0.2, 1.02, 0.12)], [0.055, 0.06, 0.055], 8, flat=0.5), 0x2a4a8a, 0x16284e, wear=0.6); m.add(torus(0.215, 0.05, 18, 7, 1, 0.8).rot(PI / 2).at(0, 1.0, 0), 0x2a4a8a, 0x16284e); m.add(ell(0, 1.0, 0.18, 0.06, 0.06, 0.03), GD, GD2, spec=0.6); m.glow(ell(0, 1.0, 0.21, 0.028, 0.028, 0.014, sub=1), 0xff5a2a, 0xffb060)
    for s in (1, -1): m.add(torus(0.12, 0.022, 14, 6).rot(PI / 2, 0, s * 0.3).at(s * 0.44, 1.4, 0), GD, GD2, spec=0.6)
@model('fo_ih', ground=False)
def _(m):
    m.add(skin([ell(0, 0.13, 0.0, 0.125, 0.15, 0.135), ell(0, 0.03, 0.06, 0.08, 0.06, 0.07)], 300, 0.022), SD, SD2, fn=grad(SD2, SD, -0.02, 0.2, SD3), wear=0.6); m.add(skin([ell(0, 0.27, -0.01, 0.2, 0.12, 0.19), ell(0, 0.36, -0.02, 0.12, 0.09, 0.12), tube([(0.17, 0.24, 0.02), (0, 0.31, 0.19), (-0.17, 0.25, 0.02)], 0.055, 8)], 360, 0.024).rough(0.008, 14), 0xe8dcc0, 0xa8946c, f=(4, 22, 4), gr=0.4, wear=0.7)
    m.add(ell(0, 0.29, 0.19, 0.045, 0.055, 0.03), GD, GD2, spec=0.6); m.glow(ell(0, 0.29, 0.215, 0.024, 0.032, 0.014, sub=1), 0xff4a2a, 0xffa060); m.add(tube([(0, 0.32, 0.18), (0.01, 0.46, 0.17), (0.04, 0.56, 0.08)], [0.022, 0.035, 0.008], 6), 0x2a4a8a, 0x16284e); m.add(horn([(0, -0.0, 0.1), (0, -0.14, 0.14), (0.02, -0.26, 0.1)], 0.055, 7), 0x2a1a14, 0x120a08)
    for s in (1, -1): m.glow(ell(s * 0.05, 0.14, 0.125, 0.026, 0.014, 0.014, 0, 0, s * 0.35, 1), 0xffe08a, 0xffa030); m.add(ell(s * 0.055, 0.18, 0.125, 0.045, 0.014, 0.02, 0, 0, s * 0.45, 2), 0x2a1a14, 0x120a08)
@model('fo_ia', ground=False)
def _(m): m.add(skin([tube([(0, 0.02, 0), (0.04, -0.28, 0.0), (0.02, -0.34, 0.02)], [0.11, 0.09, 0.075], 10), tube([(0.02, -0.32, 0.02), (0, -0.56, 0.1), (0, -0.66, 0.14)], [0.085, 0.07, 0.05], 10), ell(0, -0.72, 0.16, 0.065, 0.07, 0.065)], 380, 0.026), SD, fn=grad(SD2, SD, -0.7, 0.1, SD3), wear=0.7, gr=0.4, f=(14, 6, 14)); m.add(lathe([(0.085, -0.62), (0.1, -0.6), (0.105, -0.5), (0.09, -0.46)], 12).at(0, 0, 0.09), GD, GD2, spec=0.6)
@model('fo_ik', ground=False)
def _(m):   # the curved blade, grip at the origin, points +z
    P = [(-0.03, 0.0), (0.03, 0.0), (0.05, 0.3), (0.12, 0.6), (0.28, 0.92), (0.2, 0.68), (0.13, 0.36), (0.1, 0.08), (0.12, 0.0)]; m.add(prism([(-0.02, 0.08), (0.06, 0.08), (0.1, 0.4), (0.2, 0.74), (0.38, 1.06), (0.12, 0.84), (0.0, 0.5)], 0.024, 0.01, 1).rot(PI / 2), 0xd8dce8, 0x7a7e90, spec=0.8, wear=0.9); m.add(tube([(0, 0, -0.12), (0, 0, 0.06)], 0.026, 7), 0x3a2416, 0x1c100a); m.add(cube(0.2, 0.04, 0.04, 0.012, 1, 9).at(0.02, 0, 0.08), GD, GD2, spec=0.6); m.add(ell(0, 0, -0.14, 0.036, 0.036, 0.036), GD, GD2, spec=0.6)
@model('fo_iw', ground=False)
def _(m):   # the whirl: ribbons of sand winding down to a point (origin = the ground)
    for k in range(3):
        P = [(math.sin(t * 7 + k * 2.09) * (0.09 + 0.33 * t ** 0.8), 0.02 + 1.0 * t, math.cos(t * 7 + k * 2.09) * (0.09 + 0.33 * t ** 0.8)) for t in np.linspace(0, 1, 22)]; m.add(tube(P, [0.05 + 0.11 * i / 21 for i in range(22)], 8, flat=0.5).rough(0.02, 6, k), mix(SD, SD3, 0.2 * k), SD2, f=(5, 18, 5), gr=0.5, wear=0.7)
    m.add(lathe([(0.03, 0.02), (0.12, 0.2), (0.17, 0.5), (0.24, 0.86), (0.2, 1.04), (0.02, 1.06)], 14).rough(0.03, 5), SD2, 0x5a3c1c, f=(5, 18, 5), gr=0.5)
    q = rs(6)
    for i in range(7): a = q.uniform(0, 6.28); r = q.uniform(0.3, 0.55); m.add(rock(0.05, 0.045, 0.05, i, 5, 1).at(math.sin(a) * r, q.uniform(0.15, 0.8), math.cos(a) * r), SD2, 0x5a3c1c)

# ---------- the star spirit: an antlered mask over a cloak of night, a star for a heart
NG, NG2, NG3 = 0x2a2a68, 0x12123a, 0x6a6ac8
@model('fo_xb', ground=False)
def _(m):
    g = skin([ell(0, 1.38, 0, 0.27, 0.27, 0.19), ell(0, 1.08, 0, 0.18, 0.26, 0.14), ell(0.27, 1.52, 0, 0.15, 0.13, 0.14), ell(-0.27, 1.52, 0, 0.15, 0.13, 0.14), tube([(0, 1.5, 0), (0, 1.72, 0)], 0.08, 9)], 620, 0.034); m.add(g, NG, fn=grad(NG2, NG, 0.8, 1.6, NG3), wear=0.7, ang=60); m.glow(prism([(math.sin(i * PI / 4) * (0.13 if i % 2 == 0 else 0.045), math.cos(i * PI / 4) * (0.13 if i % 2 == 0 else 0.045)) for i in range(8)][::-1], 0.03, 0).at(0, 1.36, 0.2), 0xfff0b0, 0xffc860)
    m.add(torus(0.17, 0.014, 20, 6).at(0, 1.36, 0.195), GD, GD2, spec=0.6)
    for i in range(12): a = (i - 5.5) * 0.27; m.add(ell(math.sin(a) * 0.35, 1.58 - 0.02 * abs(i - 5.5), -math.cos(a) * 0.2, 0.06, 0.02, 0.16, -0.7, a + PI, 0, 2), NG3 if i % 2 else 0x4a4aa0, NG2, wear=0.7, f=(20, 4, 4), gr=0.3)
@model('fo_xh', ground=False)
def _(m):
    m.add(skin([ell(0, 0.14, -0.02, 0.14, 0.17, 0.14)], 260, 0.024), NG2, NG); m.add(skin([ell(0, 0.13, 0.08, 0.115, 0.16, 0.07), ell(0, 0.02, 0.1, 0.06, 0.07, 0.05)], 300, 0.02), 0xf0ead8, 0xb8a888, wear=0.7)
    for s in (1, -1):
        m.glow(ell(s * 0.05, 0.16, 0.145, 0.026, 0.02, 0.012, 0, 0, s * 0.3, 1), 0xffe9a8, 0xffc860); A = [(s * 0.08, 0.26, 0), (s * 0.2, 0.42, -0.02), (s * 0.26, 0.62, 0.02), (s * 0.18, 0.8, 0.04)]; m.add(horn(A, 0.03), 0xe0d8f0, 0x7a70a8, wear=0.8, spec=0.3)
        for a, b, c in (((s * 0.14, 0.34, 0), (s * 0.08, 0.46, 0.08), (s * 0.06, 0.56, 0.1)), ((s * 0.24, 0.54, 0), (s * 0.36, 0.6, 0.02), (s * 0.42, 0.72, 0.02))): m.add(horn([a, b, c], 0.02, 6), 0xe0d8f0, 0x7a70a8, wear=0.8); m.glow(crystal(0.06, 0.018, 4, 1, 0.5, 0).at(*c), 0xfff0b0, 0xffc860)
    m.add(tube([(0, 0.2, 0.15), (0, 0.27, 0.13)], 0.012, 5), CRIMSON, CRIMSON_D)
@model('fo_xr', ground=False)
def _(m): rags(12, 0.15, 0.44, 0.06, 1.0, 5, m=m, w=0.32, c=NG2, c2=NG3); rags(8, 0.1, 0.28, 0.04, 0.84, 7, m=m, w=0.26, c=0x3a3a88, c2=0x8a8ae0)
@model('fo_xa', ground=False)
def _(m):
    m.add(skin([tube([(0, 0.02, 0), (0.04, -0.3, 0.02), (0.0, -0.56, 0.12), (0, -0.66, 0.16)], [0.075, 0.055, 0.045, 0.035], 9), ell(0, -0.71, 0.17, 0.045, 0.055, 0.035)], 260, 0.022), 0xd0c8e8, 0x8a80b8, wear=0.5); [m.add(horn([((i - 1.5) * 0.024, -0.74, 0.18), ((i - 1.5) * 0.045, -0.84, 0.22), ((i - 1.5) * 0.05, -0.92, 0.2)], 0.014, 5), 0xd0c8e8, 0x8a80b8) for i in range(4)]
    m.add(cloth(0.34, 0.6, 5, 5, 0.04, 1.1, 0.6, 7).at(0.02, 0.02, -0.03), NG, NG2, wear=0.5); m.add(cloth(0.3, 0.5, 4, 5, 0.03, 1.1, 0.6, 8).rot(0, PI / 2).at(0.02, 0.02, 0.0), NG3, NG2, wear=0.5); m.glow(ell(0, -0.8, 0.24, 0.05, 0.05, 0.05, sub=1), 0xfff0b0, 0xffc860)

# ---------- the wolf (ice): a beast like those of life.py, faces -z
@model('lf_wb', ground=False)
def _(m):
    q = rs(8); g = skin([ell(0, 0.98, -0.02, 0.2, 0.22, 0.56), ell(0, 1.0, -0.42, 0.23, 0.29, 0.28), ell(0, 1.02, 0.44, 0.19, 0.22, 0.24), ell(0, 1.2, -0.42, 0.13, 0.12, 0.22)], 700, 0.034); C = grad(0x9ac0e0, 0x3a5888, 0.72, 1.2, 0x5a80b8); m.add(g, 0x5a80b0, fn=C, wear=0.8, spec=0.3, gr=0.3, f=(14, 6, 5), ang=60)
    for i in range(30):   # the ruff: blades of frozen fur
        a = q.choice([-1, 1]) * q.uniform(0.5, 2.3); z = q.uniform(-0.62, -0.12); r = 0.26; m.add(horn([(math.sin(a) * r * 0.85, 1.04 + math.cos(a) * r, z), (math.sin(a) * r * 1.15, 1.06 + math.cos(a) * r * 1.2, z + 0.14), (math.sin(a) * r * 1.3, 1.02 + math.cos(a) * r * 1.35, z + 0.3)], 0.045, 5, 2), mix(0x8ac0ec, 0x3a62a0, q.uniform(0, 0.8)), 0x24427a, spec=0.5, wear=0.5)
    for i in range(5): m.add(crystal(0.24 - 0.03 * i, 0.05, 5, i, 0.5).rot(0.5).at(0, 1.18 - 0.01 * i, -0.2 + i * 0.16), 0xe0f8ff, 0x6ab0e8, spec=0.8)
@model('lf_wn', ground=False)
def _(m): g = skin([tube(spline([(0, -0.08, 0.12), (0, 0.06, -0.12), (0, 0.18, -0.28)], 3), [0.21, 0.17, 0.13], 11)], 260, 0.03); m.add(g, 0xc8e6f8, fn=grad(0x8ab4dc, 0x3a5888, -0.2, 0.2), wear=0.7, spec=0.3)
@model('lf_wh', ground=False)
def _(m):
    m.add(skin([ell(0, 0.02, -0.06, 0.135, 0.125, 0.15), ell(0, -0.04, -0.25, 0.075, 0.065, 0.17), ell(0, -0.04, -0.38, 0.05, 0.045, 0.05)], 420, 0.02), 0xc8e6f8, fn=grad(0xa8d0ec, 0x34507e, -0.12, 0.08), wear=0.7, spec=0.3); m.add(skin([ell(0, -0.13, -0.24, 0.06, 0.028, 0.15)], 120, 0.018), 0x9ac4e4, 0x5a8ab8); m.add(ell(0, -0.02, -0.43, 0.028, 0.022, 0.02), 0x14202e, 0x14202e, spec=0.5)
    for s in (1, -1):
        m.glow(ell(s * 0.07, 0.05, -0.18, 0.024, 0.016, 0.018, 0, 0, s * -0.4, 1), 0xff4a3a, 0xffa080); m.add(horn([(s * 0.08, 0.1, 0.0), (s * 0.11, 0.26, 0.02), (s * 0.12, 0.37, 0.05)], 0.065, 6), 0x3a5888, 0x1c305a, wear=0.6)
        for i in range(3): m.add(tube([(s * 0.04, -0.075, -0.36 + i * 0.07), (s * 0.042, -0.13 + 0.015 * i, -0.36 + i * 0.07)], [0.013, 0.002], 5), 0xffffff, 0xd8f0ff, spec=0.6)
        for i in range(4): m.add(horn([(s * 0.12, 0.02 - i * 0.05, -0.02), (s * 0.2, 0.0 - i * 0.06, 0.08), (s * 0.23, -0.04 - i * 0.07, 0.2)], 0.035, 5, 2), 0x6a9ad0, 0x24427a, spec=0.5)
@model('lf_wt', ground=False)
def _(m): m.add(tube(spline([(0, 0, -0.02), (0, -0.04, 0.2), (0, -0.14, 0.42), (0, -0.2, 0.6)], 3), [0.05, 0.08, 0.1, 0.12, 0.125, 0.12, 0.1, 0.07, 0.04, 0.008], 9).rough(0.02, 9), 0x5a80b8, 0x24427a, f=(6, 6, 16), gr=0.4, wear=0.7)
def paw(m, y, z):
    m.add(skin([ell(0, y, z, 0.066, 0.045, 0.085)] + [ell(x, y - 0.012, z - 0.075 + abs(x) * 0.35, 0.026, 0.028, 0.045) for x in (-0.045, -0.015, 0.015, 0.045)], 260, 0.022), 0xd8f0ff, 0x7ab0e0, wear=0.5)
    for x in (-0.045, -0.015, 0.015, 0.045): m.add(tube([(x, y - 0.01, z - 0.115 + abs(x) * 0.35), (x, y - 0.03, z - 0.15 + abs(x) * 0.35)], [0.011, 0.002], 5), 0x24384e, 0x14202e)
def feather(m, P, l, sd, c=0x8ac0ec):   # ice fur trailing from the back of a leg
    q = rs(sd)
    for (y, z) in P:
        for s in (-1, 0, 1): m.add(horn([(s * 0.035, y, z), (s * 0.05, y - l * 0.35, z + l * 0.55), (s * 0.045, y - l * 0.9, z + l * q.uniform(0.75, 1.0))], 0.03, 5, 2), mix(c, 0x3a62a0, q.uniform(0, 0.7)), 0x24427a, spec=0.5, wear=0.5)
@model('lf_wf', ground=False)
def _(m):
    m.add(skin([ell(0, 0.03, 0.0, 0.115, 0.2, 0.16), ell(0, -0.1, 0.03, 0.095, 0.17, 0.12), tube([(0, -0.12, 0.03), (0, -0.3, 0.035), (0, -0.44, 0)], [0.095, 0.074, 0.062], 12)], 260, 0.024), 0xb8dcf4, fn=grad(0x7aa4d0, 0x3a5888, -0.45, 0.1, 0x6a94c8), wear=0.6); feather(m, [(-0.02, 0.12), (-0.14, 0.11), (-0.26, 0.09), (-0.36, 0.06)], 0.15, 4)
@model('lf_wr', ground=False)
def _(m):
    m.add(skin([ell(0, 0.0, 0.02, 0.135, 0.25, 0.21), ell(0, -0.14, -0.05, 0.1, 0.17, 0.13), tube([(0, -0.16, -0.05), (0, -0.33, 0.0), (0, -0.45, 0.04)], [0.1, 0.074, 0.06], 12)], 280, 0.024), 0xb8dcf4, fn=grad(0x7aa4d0, 0x3a5888, -0.45, 0.1, 0x6a94c8), wear=0.6); feather(m, [(-0.04, 0.17), (-0.16, 0.12), (-0.28, 0.08)], 0.16, 7)
@model('lf_wl', ground=False)
def _(m):
    m.add(skin([ell(0, 0.0, 0.0, 0.064, 0.07, 0.072), tube([(0, 0.02, 0), (0, -0.12, 0.008), (0, -0.3, 0.0), (0, -0.45, -0.012)], [0.062, 0.054, 0.046, 0.054], 12)], 200, 0.022), 0x6a90c0, 0x2a4676, fn=grad(0xa8d0ec, 0x4a72a8, -0.5, 0.0), wear=0.6); paw(m, -0.485, -0.045); feather(m, [(-0.04, 0.045), (-0.14, 0.04)], 0.1, 11)
