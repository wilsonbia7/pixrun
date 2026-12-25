"""The other eight lands with the brush of the forest. The shapes come from art/v38 (landlist.py, land41.py); what they are made of is told anew here: every stuff
carries its own colours in its name ("st_", "mt_", "lf_", "gl_", "cr_"), so clump42.py can give each its own ramp. Names: <land>_<picture>, e.g. 4_t1.
python kit42.py diyar 4_t1 …"""
from kit42 import *; import kit42 as K
import hero, cliff, lands, landlist
A6 = lambda c: '%06x' % (int(c) & 0xffffff)
def nm(m, k, *c): m.name = k + '_' + '_'.join(A6(x) for x in c); return m
_mat, _rock, _em, _cm, _met = hero.mat, cliff.rockm, lands.em, lands.cmat, hero.met
def mat_(c, rough=.85, em=0, c2=None, sc=6, metal=0, bump=.25, stretch=(1, 1, 1)):
    m = _mat(c, rough, em, c2, sc, metal, bump, stretch); return nm(m, 'em' if em else 'lf' if bump == 0 and c2 == c and rough >= .9 else 'mt', c, c2 if c2 is not None else c)
def rock_(name, c, c2, g, sc=1.0, moss=None): m = _rock(name, c, c2, g, sc) if moss is None else _rock(name, c, c2, g, sc, moss); return nm(m, 'st', c, c2, g)
def em_(name, c, e=3.0): return nm(_em(name, c, e), 'em' if e else 'mt', c, c)
def cm_(name, c, c2, e=.5): return nm(_cm(name, c, c2, e), 'cr', c, c2)
def met_(name, c, rough=.3, c2=None, bump=.12, sc=30): return nm(_met(name, c, rough, c2, bump, sc), 'me', c, c2 if c2 is not None else c)
def pal(cols): c = sorted(cols, key=lambda h: (h >> 16 & 255) * .3 + (h >> 8 & 255) * .59 + (h & 255) * .11); return [c[0], c[len(c) // 3], c[-2] if len(c) > 2 else c[-1], c[-1]]
def lfm(cols, k=0):   # one stuff of leaves out of the palette of a plant: the light picks the step
    p = pal(cols); n = 'lp%d_' % k + '_'.join(A6(c) for c in p)
    if n in MATS: return MATS[n]
    m = _mat(p[1], 1, 0, p[1], 6, 0, 0); m = m.copy(); m.name = n; MATS[n] = m; return m
LAST = {}
def leaves_(C, n, s, mats, rd, up=.35, squash=.8):   # mats come as single colours: back to one palette
    cols = [int(m.name.split('_')[1], 16) for m in mats]; small = max(c[3] for c in C) < .42
    foliage(C, s * (1.55 if not small else 1.35), lfm(cols), int(rd.integers(1 << 30)), fill=not small or len(C) < 9, dens=1.0 if not small else 1.2, soft=.20, kind='oak' if s > .1 else 'long')
def grass_(n, h, w, cols, seed, lean=.35, bw=.05): tuft(int(n * 1.4), h, w, lfm(cols), seed, lean, bw * 1.1)
def bush_(r, cols, seed, n=1500, s=.13, berries=None):
    rd = np.random.default_rng(seed); C = [(rd.normal() * r * .5, rd.normal() * r * .3, r * rd.uniform(.35, .75), r * rd.uniform(.42, .66)) for _ in range(7)]; foliage(C, .20, lfm(cols), seed)
    if berries: [ball(C[i % 7][0] + rd.normal() * C[i % 7][3] * .7, C[i % 7][1] - C[i % 7][3] * .98, C[i % 7][2] + rd.normal() * C[i % 7][3] * .5, .06, em_('berry%x' % berries, berries, .8), n=6) for i in range(18)]
def trunk_(h, r, m, rd, **k): return _trunk(h, r * 1.12, m, rd, **k)
_trunk = lands.trunk
import land41   # binds what landlist holds, patched below
def cr(P, k):   # a curve through the points instead of straight sticks
    P = np.array(P, float); n = len(P); Q = []
    for i in range(n - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n - 1)]
        for j in range(k): t = j / k; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return Q + [P[-1]]
_sweep, _lathe = hero.sweep, lands.lathe
def sweep_(P, R, m, n=8, cap=True, flat=1.0, up=(0, 0, 1)):
    P, R = list(P), list(R)
    if tuple(up) == (0, 0, 1) and len(P) > 2: q_ = np.array([tuple(p) for p in P], float); q_ -= q_.mean(0); up = tuple(np.linalg.svd(q_, full_matrices=True)[2][2])   # the side a curve does not turn to: no knots
    if 3 <= len(P) <= 14 and n > 4: q = cr([(*p, r) for p, r in zip(P, R)], 4); P = [V3(x[:3].tolist()) for x in q]; R = [max(.0005, x[3]) for x in q]
    return _sweep(P, R, m, max(n, 10) if n > 5 else n, cap, flat, up)
def lathe_(x, y, z, prof, m, n=24, *a, **k):
    if n > 8:
        n = max(n, 28); p = [np.array(q, float) for q in prof]; g = [0] + [math.acos(max(-1, min(1, float((p[i] - p[i - 1]) @ (p[i + 1] - p[i]) / (np.linalg.norm(p[i] - p[i - 1]) * np.linalg.norm(p[i + 1] - p[i]) + 1e-9))))) for i in range(1, len(p) - 1)] + [0]; o = []
        for i in range(len(p) - 1):   # round only where the outline already meant to be round
            o.append(tuple(p[i]))
            if max(g[i], g[i + 1]) < .95 and max(g[i], g[i + 1]) > .12:
                A, B, C, D = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
                for t in (.25, .5, .75): q = .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t ** 3); o.append((max(0, float(q[0])), float(q[1])))
        prof = o + [tuple(p[-1])]
    return _lathe(x, y, z, prof, m, n, *a, **k)
def patch():
    for M in (hero, cliff, lands, landlist, land41, sys.modules.get('oba'), sys.modules.get('scenes')):
        if M is None: continue
        for n, f in (('mat', mat_), ('rockm', rock_), ('met', met_), ('sweep', sweep_), ('lathe', lathe_)):
            if hasattr(M, n): setattr(M, n, f)
    K.sweep = sweep_; lands.em, lands.cmat, lands.leaves, lands.grass, lands.bush = em_, cm_, leaves_, grass_, bush_
patch()
# ---- a tree at the side of the road that leans over it, in the stuff of its own land
def bough42(bk, cols, sd, moss=None, tips=None):
    b, u = bk, 3.0; Up = lambda L_: [(x, y, z + u, *r) for x, y, z, *r in L_]
    limb([(3.25, 0, -.1), (3.1, 0, 1.4), (2.95, 0, 2.9), (2.55, 0, 4.6), (1.9, 0, 5.9), (1.0, 0, 6.15), (.1, -.1, 5.7), (-1.0, -.1, 5.35), (-1.7, 0, 4.8)], [.42, .32, .29, .27, .22, .17, .12, .07, .03], b, 12)
    for P_, R_ in ((Up([(.9, 0, 3.05), (.3, -.2, 2.2), (-.2, -.2, 1.5)]), [.10, .07, .02]), ([(2.6, 0, 4.4), (3.2, 0, 5.3), (3.5, 0, 6.0)], [.16, .10, .04]), ([(1.7, 0, 5.9), (1.3, -.1, 6.5), (.7, -.1, 6.9)], [.12, .07, .02]), ([(.3, -.1, 5.8), (-.3, -.1, 6.3), (-1.0, -.1, 6.5)], [.09, .05, .015]), ([(2.8, 0, 3.6), (2.1, -.1, 4.1), (1.5, -.1, 4.0)], [.13, .08, .02])): limb(P_, R_, b, 8)
    C = Up([(1.5, 0, 3.1, .6), (.6, -.1, 2.98, .66), (-.3, -.1, 2.75, .70), (-1.1, -.1, 2.35, .60), (-1.6, 0, 1.85, .42), (.35, -.2, 2.15, .52), (-.15, -.2, 1.55, .40), (2.4, 0, 3.4, .72), (3.3, 0, 3.0, .60), (3.2, 0, 2.3, .45)])
    if cols: foliage(C, .23, lfm(cols), sd)
    if moss: drape([(c[0], c[1] - .3, c[2] - c[3] * .3) for c in C], .95, lfm(moss, 1), sd, 4, .05)
    if tips: [tips(*c[:3], i) for i, c in enumerate(C)]
def flag42(c, c2, wd, sd): limb([(3.2, 0, -.1), (3.1, 0, 3.4), (3.0, 0, 7.0)], [.16, .12, .08], wd, 9); sweep([(3.05, 0, 6.6), (-1.75, 0, 6.5)], [.07, .045], wd, 7); sweep([(3.1, 0, 5.3), (1.7, 0, 6.5)], [.05, .05], wd, 6); q = flat('mt_%s_%s' % (A6(c), A6(c)), c); grid(lambda u, v: (1.5 - u * 3.1, .14 * math.sin(v * 6 + u * 5 + sd), 6.5 - v * (2.0 - .5 * abs(math.sin(u * PI * 2.5)) * (v > .85))), q, 46, 40); e = flat('mt_%s_%s' % (A6(c2), A6(c2)), c2); [sweep([(-.05 + a, -.20, 5.65 + b), (-.05 + c_, -.20, 5.65 + d)], [.075] * 2, e, 5) for a, b, c_, d in ((0, -.55, 0, .45), (0, .1, -.4, .45), (0, .1, .4, .45), (-.3, -.3, .3, -.3))]
def gallows(fn, wd): limb([(3.2, 0, -.1), (3.1, 0, 3.4), (2.9, 0, 6.6)], [.22, .18, .14], wd, 9); limb([(3.0, 0, 6.5), (.6, 0, 6.9), (-1.9, 0, 6.7)], [.14, .12, .08], wd, 8); limb([(3.1, 0, 4.7), (1.5, 0, 6.6)], [.09, .09], wd, 7); land41.grp(fn, 0, 0, 3.1, 1.0)
def crys3():
    Q = land41.Q3; [crystal(x, y, h, r, Q(k), t, PI, z=-.2) for x, y, h, r, k, t in ((3.3, 0, 7.6, .52, 0, .42), (3.6, .2, 5.2, .40, 1, .20), (2.7, -.2, 4.0, .30, 2, .66), (3.9, -.1, 3.0, .3, 1, -.1))]
from lands import crystal
B_ = lambda c, d, g=None: lands.bark(c, d, g)
SV, VT, MS = landlist.SV, landlist.VT, landlist.MS
FG = {1: (lambda: bough42(B_(0x6e684e, 0x2c2a30, 0x6a8238), MS, 4, (0x3e5230, 0x748a3c, 0x98a850)), lambda: bough42(B_(0x6e684e, 0x2c2a30, 0x6a8238), None, 9, (0x4e602e, 0x8a9a4a, 0xb0bc60))),
 2: (lambda: flag42(0xb03a34, 0xf0c060, WOOD(0x6a4a3a, 0x2a1c1a), 1), lambda: bough42(mat_(0x5a4450, .9, 0, 0x2e2230), (0x7a2e30, 0xb84e34, 0xe48a3c, 0xf8c060), 5)), 3: (crys3, lambda: bough42(rock_('fb3', 0x8a90c8, 0x3a3c78, 0xa8b8f0, 2), (0x3a68c8, 0x60a8f0, 0xb0ecff, 0xf4b0f8), 6)),
 4: (lambda: bough42(B_(0x4a3a3c, 0x181216), None, 5, None, lambda x, y, z, i: ball(x, y - .1, z, .07, em_('emb', 0xff6a20, 2.2), n=6)), lambda: flag42(0x4a3038, 0xff8a30, WOOD(0x4a3634, 0x1a1214), 3)), 5: (lambda: gallows(land41.chains5_, met_('ir5w', 0x6a6076, .45, 0x2a2434)), lambda: bough42(mat_(0xd0bca8, .8, 0, 0x7a6464, 6), None, 7, (0x5a1c30, 0x982a38, 0xd04a48))),
 6: (lambda: bough42(B_(0x6a5652, 0x2a2228), (0x3e6480, 0x90b4dc, 0xe0ecff, 0xffffff), 3), lambda: flag42(0x3a6ab0, 0xf0f4ff, WOOD(0x6a5448, 0x30262a), 5)), 7: (lambda: flag42(0xd85a30, 0xf8d070, WOOD(0x8a6444, 0x40281e), 2), lambda: bough42(B_(0xa88a68, 0x54403a), (0x5a6434, 0x8a8a3e, 0xb8b050, 0xe0d070), 6)),
 8: (lambda: bough42(mat_(0xe0dcec, .8, 0, 0x5a5478, 5), SV, 3), lambda: bough42(mat_(0xe0dcec, .8, 0, 0x5a5478, 5), VT, 9))}
def lion42():   # the lion of the caravans: carved mane, a broken nose, one eye socket worn by the wind
    m = landlist.T7(.08) if hasattr(landlist, 'T7') else land41.T7(.08); d = mat_(0x5a3430, .9); bo = lands.boulder; sb = land41.sbox
    bo(-16, 8, 22, 23, m, (1.9, .8, .85), 3, .14); bo(-38, 4, 18, 15, m, (1, .9, 1.1), 8, .14); bo(6, 0, 26, 17, m, (1, .9, 1.3), 4, .12)
    for i in range(15): a = PI * (-.14 + 1.28 * i / 14); bo(22 + math.cos(a) * 17, -2 + 2 * math.sin(a), 48 + math.sin(a) * 17, 7.6, m, (1, .7, 1), 20 + i, .14)   # mane, curl by curl
    for i in range(12): a = PI * (.02 + .96 * i / 11); bo(22 + math.cos(a) * 21, 4, 47 + math.sin(a) * 22, 7.4, m, (1, .8, 1), 50 + i, .14)
    bo(22, -4, 47, 15.5, m, (1, .85, 1.08), 5, .08, .6); bo(22, -15, 39.5, 7.2, m, (1.15, 1, .75), 7, .06, .6); bo(22, -13, 33.5, 5.4, m, (1.1, .8, .6), 9, .06, .6); sweep_([(22, -17.5, 53), (22, -21, 46), (22, -22, 43)], [2.6, 3.2, 3.6], m, 10); ball(22, -23.4, 43, 2.5, d, (1.35, .6, .7), 12)
    for s in (-1, 1): ball(22 + s * 6.6, -16.4, 49.6, 2.9, d, (1.25, .5, .62), 12); sweep_([(22 + s * 2.6, -18.4, 52), (22 + s * 7, -18.2, 54.4), (22 + s * 11.5, -14.5, 52.4)], [1.5, 1.9, 1.0], m, 9); bo(22 + s * 14.5, 0, 63, 5, m, (.8, .5, 1.2), 9 + s, .1); [ball(22 + s * (3.6 + i * 1.6), -21.4 + i * .5, 38.8 - i * .5, .42, d, n=6) for i in range(3)]
    sweep_([(15.5, -18.6, 37), (19, -21.4, 36), (22, -22, 37.4), (25, -21.4, 36), (28.5, -18.6, 37)], [.5, .8, .7, .8, .5], d, 8)
    for x in (10, 34):   # forelegs stretched out, claws in the sand
        bo(x, -8, 9, 9, m, (.95, 1.3, 1.5), 11 + x, .1); bo(x, -20, 3.4, 7.4, m, (1.05, 1.1, .75), 13 + x, .08); [bo(x + q * 4.2, -26, 2, 2.6, m, (.8, 1, 1), 17 + q + x, .05) for q in (-1, 0, 1)]
    sweep_([(-52, 4, 14), (-62, 0, 26), (-58, -2, 42), (-49, -2, 45)], [3.4, 3, 2.5, 2.6], m, 12); bo(-46, -2, 45, 5, m, (1.2, .8, .9), 31, .2); land41.sand(2)
P = {}
for t in range(1, 9):
    for n, (fn, w, h) in landlist.PROPS[t].items():
        if n in ('f1', 'f2'): P[f'{t}_{n}'] = (FG[t][n == 'f2'], -2.4, 4.2, -.02, 7.2, 72, 1); continue
        if n in ('o1', 'o2'): P[f'{t}_{n}'] = (fn, -8.9, 8.9, -.02, 12.4, 72, 1); continue
        k_ = 1.34 if n[0] == 't' else 1.24; P[f'{t}_{n}'] = (fn, -w * k_ / 2, w * k_ / 2, -.02, h * 1.07 + .1, 72, 1)
    for n, (fn, w, h, z0) in landlist.MARK[t].items(): P[f'{t}_{n}'] = ((lambda fn=fn, w=w: fn(w)), -64, 64, -2, 102, 9, 0)
    P[f'{t}_far'] = ((lambda f=landlist.FAR[t]['far'][0]: f(256)), -128, 128, -2, 34, 8, 0); P[f'{t}_near'] = ((lambda f=landlist.NEAR[t]['near'][0]: f(1024 / 6)), -512 / 6, 512 / 6, -1, 16, 12, 0)
P['7_mc'] = (lion42, *P['7_mc'][1:])
import yontu
for M_ in (lands, landlist, land41): setattr(M_, 'skull', yontu.skull42)
def pillar_(w):
    st = [rock_('pl%d' % i, c, 0x4a4c98, g, 3) for i, (c, g) in enumerate(((0xa8b0e8, 0xd0d8ff), (0x98a0dc, 0xc8d0ff), (0xb8bcec, 0xe0e4ff)))]; gl = em_('plg', 0xd8f0ff, 2.4); go = met_('plm', 0xe8b860, .35, 0x7a4a2c); lt = em_('pls', 0xfff4d0, 3)
    rk = rock_('pr8', 0x6a72a8, 0x34386a, 0x8a98d8, .10); yontu.pillar42(st, gl, go, lt, lambda: (landlist.ridge(w, 13, rk, 5.3, 1.5, 0, 5, 1.2, -4), landlist.wood_(w, 60, 8, SV, 4, None, 'broad', -24)))
P['8_ma'] = (lambda: pillar_(128), *P['8_ma'][1:])
def beastly(fn):   # bones of animals carry the head of an animal
    def g():
        for M_ in (landlist, land41): M_.skull = yontu.beast42
        fn()
        for M_ in (landlist, land41): M_.skull = yontu.skull42
    return g
for k_ in ('4_md', '7_me'): P[k_] = (beastly(P[k_][0]), *P[k_][1:])
def stag_(w):
    m = rock_('sg1', 0xa8b0e8, 0x4c5298, 0xd8deff, .3); m2 = rock_('sg2', 0x7078b8, 0x3a3e80, 0x8a94d8, .3); lt = mat_(0xe8ecff, .8, 0, 0x9098dc, 3); gl = em_('sgs', 0xfff4d0, 3); rk = rock_('pr8', 0x6a72a8, 0x34386a, 0x8a98d8, .10)
    yontu.stag42(m, m2, lt, gl); landlist.grid(lambda u, v: ((u - .5) * 130, 16 - (1 - v) * 40, (6 + 10 * math.exp(-((u - .5) / .26) ** 2) + 4 * landlist.fb((u * 5, v * 2, 3), 4)) * v), rk, 180, 40); landlist.wood_(w, 60, 8, SV, 4, None, 'broad', -24)
P['8_mb'] = (lambda: stag_(128), *P['8_mb'][1:])
