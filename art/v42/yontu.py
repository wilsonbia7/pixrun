"""Shapes cut out of a field of distance: skulls with real eye sockets. grid42(f, centre, m) walks out from the centre along each ray to the surface."""
from kit42 import *
import numpy as np
def cap(p, a, b, r):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - r
def ell(p, c, r): r = np.array(r, float); q = (p - np.array(c, float)) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * r.min()
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def sd(a, b, k): return -su(-a, b, k)   # a without b
def carve(f, c, m, M, nu=220, nv=150, far=1.2):
    u, v = np.meshgrid(np.linspace(0, 2 * PI, nu, endpoint=False), np.linspace(.001, PI - .001, nv)); D = np.stack([np.sin(v) * np.sin(u), -np.sin(v) * np.cos(u), np.cos(v)], -1); C = np.array(c, float); T = np.linspace(0, far, 130); S = np.stack([f(C + D * t) for t in T]); i = np.argmax(S > 0, 0); i = np.maximum(i, 1); lo, hi = T[i - 1], T[i]
    for _ in range(9): q = (lo + hi) / 2; o = f(C + D * q[..., None]) > 0; hi = np.where(o, q, hi); lo = np.where(o, lo, q)
    P = (C + D * ((lo + hi) / 2)[..., None]).reshape(-1, 3); F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu)]
    me = bpy.data.meshes.new('carve'); me.from_pydata([tuple(M @ V3(p.tolist())) for p in P], [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(m); o = bpy.data.objects.new('carve', me); bpy.context.scene.collection.objects.link(o); return o
def face(p):
    s = p * np.array([1, 1, 1.0]); s[..., 0] = np.abs(s[..., 0]); d = ell(s, (0, .14, .66), (.41, .50, .39)); d = su(d, ell(s, (0, -.16, .38), (.27, .28, .30)), .16)
    d = su(d, cap(s, (.13, -.40, .33), (.36, .02, .43), .065), .07); d = su(d, cap(s, (.04, -.40, .60), (.29, -.27, .575), .065), .08); d = su(d, cap(s, (0, -.36, .17), (.12, -.32, .17), .115), .09)
    d = sd(d, ell(s, (.165, -.42, .465), (.125, .20, .098)), .035); d = sd(d, ell(s, (.038, -.50, .325), (.034, .14, .062)), .02); d = sd(d, ell(s, (.49, -.13, .60), (.12, .24, .16)), .08); d = sd(d, ell(s, (.33, -.28, .22), (.11, .2, .10)), .06)
    return d + .010 * np.sin(p[..., 0] * 23 + 3 * np.sin(p[..., 2] * 9)) * np.sin(p[..., 1] * 19 + p[..., 2] * 17)
def skull42(x, y, z, s, m, horns=None, rot=0, eye=None):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); dk = flat('mt_1a1018_1a1018', 0x1a1018); lo = s < 3
    carve(face, (0, .02, .50), m, M, 110 if lo else 260, 74 if lo else 170)
    def b(p, r, k, mm): o = ball(0, 0, 0, r, mm, n=12); o.matrix_world = M @ Matrix.Translation(p) @ Matrix.Diagonal((*k, 1)); return o
    for q in (-1, 1): b((q * .165, -.255, .465), .10, (1.15, .5, .9), dk); eye and b((q * .16, -.34, .455), .042, (1, .7, 1), eye)
    b((0, -.40, .325), .05, (1.1, .5, 1.3), dk)
    def tooth(px, py, pz, w, h, up): sweep([M @ V3((px, py, pz)), M @ V3((px * 1.01, py - .012, pz + up * h * .6)), M @ V3((px * 1.0, py + .01, pz + up * h))], [w * s, w * s * .9, w * s * .45], m, 7)
    for i in range(8): a = (i - 3.5) / 3.5; fang = abs(abs(i - 3.5) - 2.5) < .1; tooth(a * .165, -.445 + .085 * a * a, .085, .026, .155 if fang else .085, -1)
    J = [(-.31, -.02, .30), (-.29, -.12, .02), (-.21, -.33, -.10), (-.09, -.44, -.13), (.09, -.44, -.13), (.21, -.33, -.10), (.29, -.12, .02), (.31, -.02, .30)]; sweep([M @ V3(q) for q in J], [s * r for r in (.035, .055, .062, .072, .072, .062, .055, .035)], m, 10)
    for i in range(7): a = (i - 3) / 3; tooth(a * .15, -.435 + .08 * a * a, -.085, .024, .075, 1)
    if horns:
        for q in (-1, 1):
            H = [V3((q * a, b_, c)) for a, b_, c in horns]; sweep([M @ h for h in H], [s * .125 * (1 - i / len(H)) ** .8 + .012 * s for i in range(len(H))], mt('8a7a68', '3a2e30'), 10, up=(0, 1, 0))
            for i in range(9):   # rings near the root
                t = i / 9 * .62 * (len(H) - 1); k = int(t); c = H[k].lerp(H[k + 1], t - k); d = (H[k + 1] - H[k]).normalized() * .018; r = s * (.125 * (1 - t / len(H)) ** .8 + .024); sweep([M @ (c - d), M @ (c + d)], [r, r], mt('a8967c', '4a3a34'), 10, up=(0, 1, 0))
def mt(a, b): n = f'mt_{a}_{b}'; return flat(n, int(a, 16), c2=int(b, 16))
def pillar42(st, gl, gold, lt, base):   # the iron stake the sky turns on: drums of dressed stone, bands of brass with signs, the star it carries
    rd = random.Random(4); base(); R = lambda z: 9.6 - 3.0 * (z / 84); z = 4; j = 0; BD = [20, 42, 62]
    while z < 82:
        h = rd.uniform(3.2, 4.6); n = 13; r = R(z)
        band = len(BD) > 0 and z + h / 2 > BD[0]; band and BD.pop(0)
        if band: lathe(0, 0, z, [(r - .4, -.1), (r + 1.0, .1), (r + 1.4, .6), (r + .7, 1.0), (r + .7, h - 1.0), (r + 1.4, h - .6), (r + 1.0, h - .1), (r - .4, h + .1)], gold, 40); [box(math.cos(a) * (r + .8), math.sin(a) * (r + .8), z + h / 2, .9, .9, h * .36, gl, (0, PI / 4 * (i % 2), a), .05) for i in range(16) for a in (2 * PI * i / 16,)]
        else:
            for i in range(n):
                a = 2 * PI * (i + .5 * (j % 2) + rd.uniform(-.06, .06)) / n
                if math.sin(a) > .35: continue
                q = r + rd.uniform(-.25, .25); box(math.cos(a) * (q - .9), math.sin(a) * (q - .9), z + h / 2, 2 * PI * r / n - .22, 2.2, h - .22, st[rd.randrange(len(st))], (rd.uniform(-.02, .02), 0, a + PI / 2), .28)
            cyl(0, 0, z, r - 1.1, h + .2, gl, .02, 20)
        z += h; j += 1
    lathe(0, 0, z, [(R(z) - .5, -.3), (R(z) + 1.6, .6), (R(z) + 2.2, 1.6), (R(z) - .6, 2.6), (3.0, 3.6), (1.4, 5.0), (.5, 7.0)], gold, 40); c = z + 11.5
    for i in range(8): a = PI * i / 4; l = 6.6 if i % 2 == 0 else 3.8; cone_(c, a, l, lt)
    for q, (R_, z_, t, k) in enumerate(((27, 33, .30, 7), (38, 52, -.22, 9), (24, 72, .26, 6))):   # the ways of the stars around it
        at_ = lambda a: V3((math.cos(a) * R_, math.sin(a) * R_ * .8, z_ + math.cos(a) * R_ * t)); sweep([at_(a) for a in np.linspace(0, 2 * PI, 90)], [.62] * 90, gold, 6, False)
        for i in range(k): p = at_(2 * PI * (i + .3 * q) / k + .5); ball(*p, 1.9 + .8 * (i % 3), lt if i % 3 == 0 else st[i % len(st)], n=12)
def cone_(z, a, l, m): sweep([(0, 0, z), (math.sin(a) * l, 0, z + math.cos(a) * l)], [1.35, .04], m, 5)

def snout(p):   # a beast: low skull, long muzzle, eyes at the sides
    s = p * np.array([1, 1, 1.0]); s[..., 0] = np.abs(s[..., 0]); d = ell(s, (0, .12, .52), (.30, .36, .27)); d = su(d, cap(s, (0, -.10, .42), (0, -.86, .20), .165), .16); d = su(d, cap(s, (0, -.80, .22), (.07, -.92, .20), .12), .08)
    d = su(d, cap(s, (.12, -.12, .60), (.27, .16, .60), .07), .06); d = su(d, cap(s, (.17, -.30, .33), (.29, .20, .38), .055), .05); d = su(d, cap(s, (0, -.30, .58), (0, -.70, .34), .05), .08)
    d = sd(d, ell(s, (.27, -.13, .49), (.13, .13, .095)), .03); d = sd(d, ell(s, (.09, -.94, .29), (.045, .10, .04)), .02); d = sd(d, ell(s, (.24, -.52, .40), (.10, .22, .10)), .06); return d + .007 * np.sin(p[..., 0] * 21) * np.sin(p[..., 1] * 17 + p[..., 2] * 15)
def beast42(x, y, z, s, m, horns=None, rot=0, eye=None):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); dk = flat('mt_1a1018_1a1018', 0x1a1018); carve(snout, (0, -.22, .42), m, M, 240, 150, 1.1)
    def b(p, r, k, mm): o = ball(0, 0, 0, r, mm, n=12); o.matrix_world = M @ Matrix.Translation(p) @ Matrix.Diagonal((*k, 1)); return o
    for q in (-1, 1): b((q * .20, -.12, .49), .095, (.6, 1.1, .85), dk); eye and b((q * .245, -.14, .49), .045, (.7, 1, 1), eye)
    def tooth(px, py, pz, w, h, up): sweep([M @ V3((px, py, pz)), M @ V3((px * 1.04, py - .01, pz + up * h * .6)), M @ V3((px * 1.03, py + .015, pz + up * h))], [w * s, w * s * .8, w * s * .12], m, 7)
    for q in (-1, 1):
        for i in range(8): t = i / 7; tooth(q * (.13 + .05 * t), -.90 + .60 * t, .12 + .06 * t, .030, .20 if i == 1 else .11, -1)
        for i in range(7): t = i / 6; tooth(q * (.11 + .05 * t), -.86 + .58 * t, -.10 + .03 * t, .026, .15 if i == 0 else .08, 1)
        sweep([M @ V3((q * a, b_, c)) for a, b_, c in ((.24, .16, .30), (.23, .10, .02), (.17, -.30, -.12), (.10, -.80, -.14), (.03, -.90, -.13))], [s * r for r in (.04, .07, .062, .05, .045)], m, 10, up=(1, 0, 0))
    horns and skull_horns(M, s, horns)
def skull_horns(M, s, horns):
    for q in (-1, 1):
        h0 = horns[0]; H = [V3((q * (a - h0[0] + .20), b_ - h0[1] + .14, c - h0[2] + .62)) for a, b_, c in horns]; sweep([M @ h for h in H], [s * .10 * (1 - i / len(H)) ** .8 + .012 * s for i in range(len(H))], mt('8a7a68', '3a2e30'), 10, up=(0, 1, 0))
def stag42(m, m2, lt, gl):   # the great stag of the sky, standing across the light, looking back at the runner
    L = lambda P, R, mm=m, n=12: sweep(P, R, mm, n, up=(0, 1, 0)); u = 26
    L([(-19, 0, u + 25), (-15, 0, u + 26), (-6, 0, u + 25), (6, 0, u + 25.5), (13, 0, u + 28), (17, 0, u + 31)], [3, 7.6, 7.4, 8.0, 8.8, 5.5], n=20); L([(12, 0, u + 29), (18, -.5, u + 38), (21, -1, u + 46), (22, -1.5, u + 50)], [7.6, 5.4, 4.0, 3.6], n=18)
    ball(23, -2, u + 51, 4.4, m, (1.05, 1, 1), 16); L([(24, -2.6, u + 51), (29, -4, u + 49), (32.5, -5, u + 47.6)], [3.6, 2.5, 1.7], n=14); ball(33.6, -5.2, u + 47.6, 1.0, m2, n=8); ball(25.4, -6.0, u + 52.2, .95, gl, n=8)
    for s_ in (-1, 1): L([(19.6, s_ * 3 - 1, u + 53), (15.6, s_ * 6 - 1, u + 55), (13.4, s_ * 7 - 1, u + 54.4)], [1.0, 1.7, .2])
    for x, y, k in ((-14, -4, -1), (-12, 5, .6), (12, -4.5, .4), (15, 5, 2.2)):
        hind = x < 0; P = [(x, y, u + 22), (x + (3.4 if hind else .6), y, u + 12), (x + (-2.4 if hind else .2) + k, y, u + 4), (x + k * .8, y, u - 6), (x + k * .8 + .8, y, u - 11)]; L(P, [5.2 if hind else 4.4, 3.2, 1.7, 1.35, 1.8], m if y < 0 else m2); L([(x + k * .8 + .8, y, u - 11), (x + k * .8 + 1.6, y, u - 13.5)], [1.9, 2.1], m2)
    L([(-19, 0, u + 26), (-22.5, 0, u + 24), (-22.6, 0, u + 19)], [2, 2.2, .3], lt); [L([(14 + i * 1.3, -4.4 - .3 * i, u + 36 - i * 2.8), (15 + i * 1.2, -6, u + 31 - i * 2.8), (14.4 + i * 1.2, -5.2, u + 27 - i * 2.4)], [.5, 1.6, .1], lt) for i in range(5)]
    for s_, dx in ((1, 0), (-1, -4)):   # antlers like bare trees, a star on every tip
        B = [(21 + dx * .5, -1, u + 54), (19 + dx + s_ * 7, 1, u + 60), (19 + dx + s_ * 13, 1, u + 67), (19 + dx + s_ * 12, 0, u + 74)]; L(B, [1.5, 1.35, 1.05, .35], lt)
        for i, (t, ex, ez) in enumerate(((1, 6, 6), (1, -3, 8), (2, 7, 4), (2, -5, 6.5))): p = B[t]; q = (p[0] + s_ * ex, -1, p[2] + ez); L([p, (p[0] + s_ * ex * .75, -1, p[2] + ez * .35), q], [1.0, .75, .2], lt); ball(*q, 1.15, gl, n=10)
        ball(*B[-1], 1.4, gl, n=10)
    rd = random.Random(2); [ball(rd.uniform(-16, 15), -8.4 + rd.uniform(0, .6), u + rd.uniform(20, 31), rd.uniform(.35, .75), gl, n=7) for _ in range(12)]
