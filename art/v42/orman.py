"""Harabe Ormanı, drawn anew. P[name] = (builder, x0, x1, z0, z1, pixels a metre, stands on the ground)"""
from kit42 import *
BK = lambda: rock('bark', 0x8a5a3c, 0x4a2c26, 0x7a9a34, 1.6)
BKG = lambda: rock('barkg', 0x8a5a3c, 0x4a2c26, 0x7a9a34, .16)
ST = lambda s=1.4: rock('stone', 0xb8a890, 0x7a6c70, 0x7ea238, s)
CL = lambda s=.1: rock('rockcl', 0x9a8878, 0x5a4c58, 0x7ea238, s)
G1, G2, GO_, RD_, PN = lambda: flat('leaf', 0x5c9a32), lambda: flat('leaf2', 0x9ac23a), lambda: flat('gold', 0xf0a030), lambda: flat('red', 0xe0502c), lambda: flat('pine', 0x2a6c46)
MOS, TL, AU, WD, IR = lambda: flat('moss', 0x8aa83a), lambda: flat('tile', 0x2aa0a0), lambda: flat('brass', 0xd89a38), lambda: rock('barkw', 0x8a5a3c, 0x4a2c26, None, 2.4), lambda: flat('iron', 0x3a3444)
WATER, FIRE, LIT = lambda: glow('water', 0xa8e8ff, .8), lambda: glow('fire', 0xffb040, 2.0), lambda: glow('lit', 0xffc858, 2.0)
rn = lambda s: np.random.default_rng(s)
# ---- trees
def oak1(): C, P_, R = tree(8.4, .40, BK(), 3); foliage(C, .30, G1(), 1, G2(), .10); drape([(c[0], c[1] - .9, c[2] - c[3] * .7) for c in C[:6]], 1.0, MOS(), 4)
def oak2(): C, P_, R = tree(7.8, .36, BK(), 9, bend=-.22, forks=7, spread=.46, head=.14); foliage(C, .27, GO_(), 4, RD_(), .08)
def pine_():
    h = 9.6; rd = rn(2); limb([(0, 0, -.1), (.06, 0, h * .5), (0, 0, h * .98)], [.30, .19, .04], BK(), 10); V, F, N_ = [], [], []; Q = np.array(LF['long'], float)
    for i in range(17):   # tiers of boughs; each bough is a feather of small sprays, dark beneath and light on its back
        t = i / 17; Rr = h * .25 * (1 - t) ** .85 + .16; z = h * (.13 + .85 * t); core(0, 0, z - .05, Rr * .55, PN(), i, (1, 1, .5)); n = int(9 + 9 * (1 - t))
        for k in range(n):
            a = 2 * PI * (k + rd.uniform(.1, .9)) / n; d = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-d[1], d[0], 0)); L = Rr * rd.uniform(.86, 1.12); up = rd.uniform(.35, .75)
            if d[1] > .5: continue
            for j in range(int(5 + 9 * (1 - t))):
                q = rd.uniform(.32, 1.0); si = rd.uniform(-1, 1); wd = (1.05 - q) * .55 * L; p = np.array((0, 0, z)) + d * L * q + sd * si * wd + (0, 0, -.42 * L * q * q + .10 * (1 - abs(si)))
                y = V3((d + sd * si * .8 + np.array((0, 0, -.55 + rd.normal() * .1))).tolist()).normalized(); x = y.cross(V3((0, -1, .3))).normalized(); s = rd.uniform(.20, .32) * (.6 + .5 * (1 - t)); o = len(V)
                M = np.array([x, x.cross(y), y]).T; V += ((Q * (s * 1.15, 1, s)) @ M.T + p).tolist(); F.append(tuple(range(o, o + 4))); nn = V3((d[0] * .7 + sd[0] * si * .3, d[1] * .6 - .1, up + .35 * (1 - abs(si)) + rd.normal() * .15)).normalized(); N_ += [tuple(nn)] * 4
    me = bpy.data.meshes.new('pn'); me.from_pydata(V, [], F); obj(me, PN(), smooth=True); me.normals_split_custom_set_from_vertices(N_)
def dead_(): C, P_, R = tree(6.6, .40, BK(), 14, bend=.3, forks=7, spread=.62, z0=.30, head=.05); foliage([(c[0], c[1] - .1, c[2], c[3] * 1.3) for c in C[::2]], .22, G1(), 3, G2(), .3); drape([(c[0], -.2, c[2] - .05) for c in C], 1.15, MOS(), 7, 4, .05)
def maple(): C, P_, R = tree(4.6, .20, BK(), 21, bend=.2, forks=6, spread=.5, head=.15); foliage(C, .22, RD_(), 8, GO_(), .16, kind='maple')
def bush_(): foliage([(x, y, z, r) for x, y, z, r in ((-.9, 0, .55, .62), (-.2, -.1, .85, .78), (.55, 0, .62, .70), (1.1, -.1, .40, .46), (-1.25, -.2, .32, .36))], .22, G1(), 5, G2(), .22); [ball(x, -.95 + abs(x) * .2, z, .055, glow('berry', 0xff5a3a, .8), n=6) for x, z in ((-.7, .7), (-.3, 1.1), (.1, .8), (.4, .5), (.75, .85), (-1.0, .45), (.9, .4))]
# ---- stones
def ornament(x, y, z, w, h, m, t, g, n=None):   # a band of turquoise tile with golden stars
    box(x, y, z, w, .08, h, t, bev=.02); n = n or max(1, int(w / h / 1.1))
    for i in range(n): cx = x - w / 2 + (i + .5) * w / n; [box(cx, y - .05, z, h * .46, .04, h * .46, g, (0, a, 0), .01) for a in (0, PI / 4)]
    for s in (-1, 1): box(x, y - .03, z + s * h * .5, w, .10, h * .14, g, bev=.01)
def ring(cx, cz, r, n, m, gone=(), d=1.0, th=.72, y=0, lip=None, a0=0, a1=PI):
    for i in range(n):
        if i in gone: continue
        a = a0 + (a1 - a0) * (i + .5) / n; box(cx + math.cos(a) * r, y, cz + math.sin(a) * r, th, d, (a1 - a0) * r / n - .02 * th, m, (0, -a, 0), .06 * th)
        if lip: R = r + th * .58; box(cx + math.cos(a) * R, y - .06 * d, cz + math.sin(a) * R, th * .2, d * 1.12, (a1 - a0) * R / n - .01, lip, (0, -a, 0), .03 * th)
def arch1():
    m = ST(); hz = 3.0
    for s in (-1, 1): ashlar(.95, hz, 1.0, m, 3 + s, .62, .42, x0=s * 1.95); box(s * 1.95, 0, hz + .11, 1.25, 1.2, .22, m, bev=.05); box(s * 1.95, 0, .12, 1.25, 1.2, .26, m, bev=.05); ornament(s * 1.95, -.52, hz - .42, .93, .36, m, TL(), AU(), 2)
    ring(0, hz + .22, 1.92, 13, m, (8, 9), lip=m)
    foliage([(U(1.5, 2.5), -.62, z, U(.22, .42)) for z in np.linspace(.4, 4.4, 9)] + [(U(-.4, 1.6), -.5, U(4.9, 5.3), .36) for _ in range(5)], .20, G1(), 5, G2(), .12, fill=False, dens=1.3); drape([(x, -.6, 4.9) for x in (.2, .7, 1.2)], .9, MOS(), 3); [boulder(x, -.5, .12, r, m, seed=i) for i, (x, r) in enumerate(((-.7, .32), (-.1, .22), (.75, .28)))]
def pillar(x, y, r, h, m, broken, sd, tile=False):
    box(x, y, .13, r * 3.1, r * 3.1, .26, m, bev=.05); box(x, y, .36, r * 2.6, r * 2.6, .2, m, bev=.05); k = max(3, int(h / .85))
    for i in range(k):
        a = rn(sd * 9 + i).uniform(-.05, .05); lathe(x + a * .3, y, .46 + i * h / k, [(0, 0), (r * 1.02, 0), (r * 1.06, .05), (r * 1.04, h / k * .5), (r * 1.06, h / k - .06), (r * .98, h / k - .015), (0, h / k - .015)] if not (broken and i == k - 1) else [(0, 0), (r, 0), (r * .98, h / k * .35), (r * .55, h / k * .6), (0, h / k * .45)], m, 18)
        for q in range(10): b = 2 * PI * q / 10; (math.sin(b) < .2) and not (broken and i == k - 1) and box(x + a * .3 + math.cos(b) * r * 1.05, y + math.sin(b) * r * 1.05, .46 + (i + .5) * h / k, r * .16, r * .16, h / k * .78, m, (0, 0, b), .02)
    if tile: lathe(x, y, .46 + h * .62, [(r * 1.12, 0), (r * 1.12, .30)], TL(), 18); [lathe(x, y, .46 + h * .62 + q, [(r * 1.16, 0), (r * 1.16, .06)], AU(), 18) for q in (-.06, .30)]
    if not broken: box(x, y, .46 + h + .10, r * 2.5, r * 2.5, .2, m, bev=.04); box(x, y, .46 + h + .32, r * 3.0, r * 3.0, .24, m, bev=.04)
def cols_(): m = ST(); pillar(-1.35, 0, .36, 3.7, m, False, 1, True); pillar(.25, .1, .36, 2.5, m, True, 2); lathe(1.55, -.3, .34, [(0, -.6), (.34, -.6), (.36, 0), (.33, .6), (0, .6)], m, 18, (0, PI / 2 - .08, .25)); foliage([(-1.35 + U(-.35, .35), -.42, z, U(.18, .32)) for z in np.linspace(.4, 2.9, 7)] + [(.25, -.4, z, .24) for z in (.4, .9, 1.4)], .18, G1(), 6, G2(), .15, fill=False, dens=1.2)
def wall_(): m = ST(); ashlar(4.4, 3.2, .7, m, 6, .72, .40, gone=lambda x, z: z > 2.2 - .75 * math.sin(x * 1.9 + 1) + .45 * (x < -1) or (abs(x - .9) < .42 and .9 < z < 1.9)); ornament(-1.35, -.38, 1.60, 1.4, .34, m, TL(), AU(), 4); foliage([(x, -.45, z, U(.22, .38)) for x, z in ((-1.9, 2.3), (-1.5, 2.6), (-.4, 1.3), (.2, 1.0), (1.4, 1.9), (1.9, 1.4), (1.7, .7), (-2.0, .4))], .19, G1(), 7, G2(), .18, fill=False, dens=1.25); [boulder(x, -.6, .1, r, m, seed=i + 4) for i, (x, r) in enumerate(((-.9, .26), (.3, .34), (2.1, .24)))]
def balbal_():   # a standing stone man: moustache, belt, a cup in his hands
    m = ST(2.5); B_ = lambda x, y, z, r, s: ball(x, y, z, r, m, s, 18); lathe(0, 0, 0, [(0, 0), (.42, 0), (.47, .12), (.44, .9), (.48, 1.25), (.36, 1.52), (0, 1.56)], m, 22); B_(0, 0, 1.78, .33, (1, .9, 1.14)); lathe(0, 0, 1.92, [(.37, 0), (.385, .07), (.33, .12), (.22, .27), (.06, .42), (0, .46)], m, 18); box(0, -.31, 1.76, .075, .10, .22, m, bev=.02); box(0, -.28, 1.89, .42, .07, .055, m, bev=.02)
    for s in (-1, 1): sweep([(s * .02, -.33, 1.66), (s * .14, -.32, 1.62), (s * .23, -.27, 1.67)], [.035, .032, .012], m, 6); box(s * .12, -.295, 1.82, .09, .03, .035, IR(), bev=0); sweep([(s * .46, 0, 1.36), (s * .52, -.18, 1.02), (s * .13, -.45, .98)], [.12, .11, .085], m, 9)
    lathe(0, -.48, .97, [(0, 0), (.07, .02), (.12, .16), (0, .14)], AU(), 12); lathe(0, 0, .70, [(.465, 0), (.485, .06), (.465, .12)], TL(), 22); box(0, -.47, .76, .17, .05, .17, AU(), bev=.02); foliage([(-.4, -.25, .2, .20), (.42, -.2, .3, .22), (-.35, -.2, 1.45, .13)], .13, G1(), 3, G2(), .2, fill=False)
# ---- small things
def grass_(): tuft(70, 1.0, 1.9, G1(), 2, m2=G2(), bw=.055)
def fern_():
    rd = rn(4); V, F, N_ = [], [], []
    for i in range(12):
        a = -1.25 + 2.5 * i / 11 + rd.normal() * .06; Ln = 1.05 * rd.uniform(.8, 1.15); yy = -.02 * (6 - abs(i - 5.5)) - .1 * rd.random()
        for j in range(12):
            t = (j + .5) / 12; p = np.array((math.sin(a) * Ln * t, yy, Ln * math.cos(a) * t * 1.0 + .25 * Ln * math.sin(t * 2.6) - .30 * Ln * t * t * abs(math.sin(a)))); tang = np.array((math.cos(a), 0, -math.sin(a))); up = np.array((math.sin(a), 0, math.cos(a) - .5 * t)); w = Ln * .24 * (1.08 - t) ** .8
            for s in (-1, 1): o = len(V); q = p + tang * s * w + up * w * .45; V += [p.tolist(), (p + up * .055).tolist(), q.tolist(), (q * .55 + p * .45 - up * .03).tolist()]; F.append((o, o + 1, o + 2, o + 3)); N_ += [tuple(V3((s * .35 + math.sin(a) * .5, -.6, .75 - t * .4)).normalized())] * 4
    me = bpy.data.meshes.new('fn'); me.from_pydata(V, [], F); obj(me, G2(), smooth=True); me.normals_split_custom_set_from_vertices(N_)
def flowers_(c=0xfff0fa, nm='petal', sd=5):
    rd = rn(sd); tuft(46, .62, 1.8, G1(), sd, m2=G2(), bw=.05); m = flat(nm, c); y = flat('gold', 0xf0a030)
    for i in range(13):
        x, z = rd.normal() * .52, rd.uniform(.55, 1.05); sweep([(x * .8, -.25, 0), (x, -.28, z)], [.016, .014], G1(), 4); r = .115 * rd.uniform(.85, 1.25)
        for k in range(5): a = 2 * PI * k / 5 + i; ball(x + math.cos(a) * r, -.34, z + math.sin(a) * r * .9, r * .66, m, (1, .3, 1), 7)
        ball(x, -.40, z, r * .42, y, (1, .5, 1), 6)
def shrooms_():
    m, w, s_ = flat('cap', 0xd8402c), flat('petal', 0xfff0fa), flat('stalk', 0xe8d8b8)
    for i, (x, y, h, r, l) in enumerate(((-.35, 0, .95, .44, -.1), (.28, -.1, .62, .31, .15), (.64, 0, .40, .20, .2), (-.75, -.15, .30, .15, -.2))):
        sweep([(x, y, -.03), (x + l * h * .4, y, h * .5), (x + l * h, y, h * .9)], [r * .30, r * .20, r * .18], s_, 10); X = x + l * h; lathe(X, y, h * .78, [(r * .2, .10 * r), (r * .9, .02 * r), (r, .14 * r), (r * .88, .42 * r), (r * .55, .70 * r), (0, .84 * r)], m, 20); rd = rn(i); [ball(X + math.cos(a) * r * t, y - math.sqrt(max(0, 1 - t * t)) * r * .55 * (1 if k % 2 else .8), h * .78 + r * (.80 - .62 * t * t) - (.22 * r if k % 2 else 0), r * .13, w, (1, .5, .8), 7) for k, (a, t) in enumerate(((0, .15), (0, .62), (PI, .55), (PI, .15), (0, .38), (PI, .80)))]
    tuft(14, .35, 1.6, G1(), 9, m2=G2())
def rocks_(): m = ST(1.2); [boulder(x, y, z, r, m, (1, .8, k), sd) for x, y, z, r, k, sd in ((-.75, 0, .30, .62, .8, 1), (.15, -.15, .24, .46, .85, 2), (.85, .1, .40, .60, 1.0, 3), (-.25, .3, .50, .55, 1, 5))]; tuft(16, .5, 1.0, G1(), 5, x0=-.2, y=-.6, m2=G2()); tuft(10, .4, .6, G1(), 6, x0=1.1, y=-.55, m2=G2())
def log_():
    b = BK(); limb([(-1.5, .1, .34), (-.4, 0, .38), (.6, 0, .36), (1.45, -.1, .42)], [.36, .33, .31, .27], b, 18); lathe(1.45, -.1, .42, [(0, 0), (.25, 0), (.27, -.03)], flat('stalk', 0xe8d8b8), 18, (0, PI / 2 + .05, 0)); m, s_ = flat('cap2', 0xe87c30), flat('stalk', 0xe8d8b8)
    for x, z, r in ((-1.0, .72, .20), (-.7, .66, .14), (.3, .72, .17), (.62, .66, .12)): sweep([(x, -.25, z - .1), (x, -.28, z + .10)], [r * .3, r * .25], s_, 7); lathe(x, -.28, z + .06, [(r, 0), (r * .8, r * .5), (0, r * .8)], m, 14)
    for i, x in enumerate(np.linspace(-1.3, 1.2, 7)): foliage([(x, -.12, .70, .13)], .10, flat('moss', 0x8aa83a), i, fill=True)
    tuft(20, .42, 2.6, G1(), 5, y=-.45, m2=G2())
def lantern_():
    w = WD(); limb([(0, 0, -.05), (.05, 0, 1.4), (-.02, 0, 2.62)], [.10, .08, .065], w, 9); limb([(-.02, 0, 2.52), (.30, 0, 2.80), (.60, 0, 2.70)], [.055, .05, .035], w, 8); limb([(0, 0, 1.95), (.30, 0, 2.74)], [.035, .035], w, 6); x, z = .58, 2.68; g = AU(); sweep([(x, 0, z), (x, 0, z - .16)], [.014, .014], IR(), 5); lathe(x, 0, z - .30, [(.20, 0), (.12, .10), (.03, .15), (0, .16)], g, 8); lathe(x, 0, z - .66, [(0, 0), (.13, 0), (.16, .05), (.13, .07)], g, 8); lathe(x, 0, z - .60, [(.10, 0), (.135, .15), (.115, .30)], LIT(), 10)
    [sweep([(x + math.cos(a) * .125, math.sin(a) * .125, z - .62), (x + math.cos(a) * .155, math.sin(a) * .155, z - .45), (x + math.cos(a) * .135, math.sin(a) * .135, z - .28)], [.014] * 3, g, 4) for a in (-.5, -1.57, -2.64)]; box(0, 0, .14, .34, .34, .28, ST(), bev=.05); [box(0, -.02, 1.3 + i * .09, .2, .2, .05, TL() if i % 2 else flat('cloth', 0xc8342c), bev=.01) for i in range(3)]
# ---- over the road, before the lens
def span1():   # an aqueduct with a frieze
    m = ST(1.0); hz = 4.0
    for s in (-1, 1): ashlar(1.5, hz, 1.5, m, 5 + s, .85, .52, x0=s * 6.35); box(s * 6.35, 0, hz + .16, 1.95, 1.8, .32, m, bev=.06); ornament(s * 6.35, -.8, hz - .60, 1.45, .50, m, TL(), AU(), 2); boulder(s * 7.3, -.6, .2, .6, m, seed=3 + s)
    ring(0, hz + .3, 5.95, 23, m, d=1.5, th=1.0, lip=m); ashlar(16.4, .52, 1.5, m, 8, 1.1, .52, z0=hz + 6.95); ornament(0, -.80, hz + 6.68, 14.2, .42, m, TL(), AU(), 26); box(0, 0, hz + 7.62, 16.6, 1.8, .24, m, bev=.06); [box(x, -.1, hz + 8.05, .85, 1.3, .7, m, bev=.08) for i, x in enumerate(np.linspace(-7.5, 7.5, 9)) if i != 6]
    for s in (-1, 1): ashlar(1.6, 2.9, 1.2, m, 11 + s, .8, .5, x0=s * 6.6, z0=hz + 3.9, y=.1); ashlar(1.1, 1.4, 1.0, m, 21 + s, .8, .5, x0=s * 5.35, z0=hz + 5.4, y=.15)
    foliage([(s * U(6.0, 7.2), -.95, z, U(.3, .55)) for s in (-1, 1) for z in np.linspace(.4, 9.5, 11)] + [(x, -.9, hz + 7.7, U(.3, .5)) for x in (-5, -4.2, -.6, 3.4, 4.4, 5.2)], .26, G1(), 5, G2(), .15, fill=False, dens=1.3); drape([(x, -.98, hz + 7.5) for x in np.linspace(-6.6, 6.6, 15)], 2.0, MOS(), 4, 4, .09)
def span2():   # a hanging bridge with banners
    w = WD(); z = lambda x: 7.9 + (x / 7) ** 2 * 1.5; rp = flat('rope', 0xc8a468); [box(x, 0, z(x), .40, 1.6, .15, w, (0, -x * .06, 0), .02) for x in np.linspace(-7, 7, 29)]; [sweep([(x, y, z(x) + h + .04 * math.sin(x * 4)) for x in np.linspace(-7.4, 7.4, 25)], [.075] * 25, rp, 6) for y in (-.8, .8) for h in (0, 1.0)]; [sweep([(x, -.8, z(x)), (x, -.8, z(x) + 1)], [.045] * 2, rp, 5) for x in np.linspace(-7, 7, 15)]
    for s in (-1, 1): limb([(s * 7.15, -.8, -.1), (s * 7.0, -.8, 5), (s * 6.95, -.8, 11.2)], [.42, .34, .28], w, 12); [lathe(s * 7.0, -.8, h, [(.40, 0), (.44, .08), (.40, .16)], rp, 12) for h in (3.0, 3.2, 3.4, 9.0, 9.2)]; box(s * 7.0, -.8, 10.6, .9, .7, .22, w, bev=.04); lathe(s * 6.98, -.8, 11.2, [(.34, 0), (.30, .2), (0, .5)], AU(), 12); lathe(s * 6.2, -.9, 8.9, [(.12, 0), (.18, .2), (.14, .42)], LIT(), 10); lathe(s * 6.2, -.9, 9.32, [(.24, 0), (.04, .2)], AU(), 10)
    cs = (flat('cloth', 0xc8342c), flat('gold', 0xf0a030), flat('tile', 0x2aa0a0))
    for i, x in enumerate(np.linspace(-5.4, 5.4, 9)):
        q = z(x) - .1; c = cs[i % 3]; grid(lambda u, v, x=x, q=q, i=i: (x + (u - .5) * .62 * (1 - .1 * v), -.88 + .05 * math.sin(v * 6 + i), q - v * (1.25 - .35 * abs(u - .5) * 2 * (v > .8))), c, 8, 14); box(x, -.95, q - .55, .24, .03, .24, cs[(i + 1) % 3], (0, PI / 4, 0), .01)
    drape([(x, -.85, z(x)) for x in np.linspace(-6.4, 6.4, 10)], 1.5, MOS(), 3, 3, .07)
def bough_(g, g2, sd, kind):   # a tree at the side of the road that leans over it
    b, u = BK(), 3.0; U = lambda L: [(x, y, z + u, *r) for x, y, z, *r in L]
    limb([(3.25, 0, -.1), (3.1, 0, 1.4), (2.95, 0, 2.9), (2.55, 0, 4.6), (1.9, 0, 5.9), (1.0, 0, 6.15), (.1, -.1, 5.7), (-1.0, -.1, 5.35), (-1.7, 0, 4.8)], [.42, .32, .29, .27, .22, .17, .12, .07, .03], b, 12); [limb([(3.2, 0, .5), (3.2 + dx * .5, -.15, .15), (3.2 + dx, -.2, -.1)], [.22, .14, .05], b, 8) for dx in (-.9, -.4, .5, .8)]
    limb(U([(.9, 0, 3.05), (.3, -.2, 2.2), (-.2, -.2, 1.5)]), [.10, .07, .02], b, 8); limb([(2.6, 0, 4.4), (3.2, 0, 5.3), (3.5, 0, 6.0)], [.16, .10, .04], b, 8)
    C = U([(1.5, 0, 3.1, .6), (.6, -.1, 2.98, .66), (-.3, -.1, 2.75, .70), (-1.1, -.1, 2.35, .60), (-1.6, 0, 1.85, .42), (.35, -.2, 2.15, .52), (-.15, -.2, 1.55, .40), (2.4, 0, 3.4, .72), (3.3, 0, 3.05, .62)]); foliage(C, .26, g, sd, g2, .14, kind=kind)
    if kind == 'oak': drape([(c[0], c[1] - .4, c[2] - c[3] * .6) for c in C[2:7]], .8, MOS(), sd, 3, .05)
# ---- giants: 128 x 104 units
def hill(m, h, c=0, w=.25, base=5, seed=1, y=14): grid(lambda u, v: ((u - .5) * 130, y - (1 - v) * 40, (base + h * math.exp(-((u - .5 - c) / w) ** 2) + 4 * fb((u * 5 + seed, v * 2, seed), 4)) * v), m, 190, 44)
def skirt(seed, y=-26, r=5.0, g=None, z=3.5, n=30, gap=None): rd = rn(seed); foliage([(x + rd.normal(), y - rd.random() * 4, z + rd.normal() * 1.3, r * rd.uniform(.7, 1.15)) for x in np.linspace(-66, 66, n) if not (gap and abs(x - gap[0]) < gap[1])], 1.45, (g or G1)(), seed, G2(), .12, dens=.9, soft=.18)
def garch(x, y, z, r, hz, m, seed, gone=(), th=2.2, d=4, keys=13, tile=True):
    for s in (-1, 1): ashlar(th * 1.3, hz, d, m, seed + s, 2.6, 1.5, x0=x + s * r, z0=z, y=y, bev=.18, jut=.12); box(x + s * r, y, z + hz + .3, th * 1.8, d * 1.2, .8, m, bev=.18)
    ring(x, z + hz + .6, r, keys, m, gone, d=d, th=th, y=y, lip=m)
def worldtree():
    C, P_, R = tree(100, 6.0, BKG(), 5, bend=.10, forks=9, spread=.42, z0=.42, head=.105, roots=8); C += [(x, -6, z, r) for x, z, r in ((-20, 66, 11), (18, 70, 12), (0, 84, 13), (-34, 58, 9), (34, 60, 9), (8, 60, 9), (-8, 74, 12), (-28, 70, 9), (28, 72, 9), (-46, 52, 7), (45, 54, 7), (-14, 52, 7), (22, 54, 7), (10, 88, 9), (-12, 86, 9))]; foliage(C, 2.0, GO_(), 6, RD_(), .05, dens=.95, soft=.16, up=.30); rd = rn(3)
    m = ST(.3); [garch(x, -12, 0, r, h, m, i * 7, g, 2.0, 3.4, 11) for i, (x, r, h, g) in enumerate(((-40, 5.5, 14, ()), (-22, 5, 11, (6, 7)), (26, 5.5, 13, (3, 4)), (44, 5, 10, ())))]; skirt(12, -20, 5)
def aque():
    m = ST(.3); hill(CL(), 26, -.02, .20, 5, 3, 6)
    for i in range(7):
        x = -52 + i * 17.2; garch(x, -9, 0, 7.4, 27, m, i * 5, {3: (6, 7, 8), 5: (1, 2)}.get(i, ()), 2.4, 5, 13)
        if i != 4: ashlar(17.2 if i != 3 else 9, 4.4, 5, m, i, 3.4, 1.5, x0=x, z0=37.4, y=-9, bev=.18); ornament(x, -11.7, 38.6, 16 if i != 3 else 8, 1.7, m, TL(), AU(), 8 if i != 3 else 4); [box(x + q, -9, 43, 2.0, 4, 2.2, m, bev=.2) for q in (-6, -2, 2, 6) if i != 3 or abs(q) < 3]
    f = WATER(); grid(lambda u, v: (-6.2 + u * 7.2 + .3 * math.sin(v * 9), -12.2 - v * 2, 40 - 38 * v), flat('foam', 0x7accec), 12, 30); [grid(lambda u, v, k=k: (-6 + k * 1.7 + u * 1.7 + .5 * math.sin(v * 9 + k), -12.5 - v * 2 + math.sin(u * 3) * .4, 40 - 38 * v ** .92 - (k % 3) * 1.4), f, 4, 40) for k in range(4)]
    tw(10, 4, 20, 11, 48, m); foliage([(U(-60, 60), -13, U(36, 46), U(1.6, 3.0)) for _ in range(20)], 1.2, G1(), 5, G2(), .15, fill=False, dens=1.2); skirt(5, -20, 5, gap=(-3, 6)); skirt(8, -25, 3.4, RD_, 2, 12, gap=(-3, 6))
def tw(x, y, z, w, h, m, roof=True):   # a watch tower under a turquoise cone
    n = 10
    for j in range(int(h / 2)):
        for i in range(n): a = 2 * PI * (i + .5 * (j % 2)) / n; math.sin(a) < .3 and box(x + math.cos(a) * w / 2, y + math.sin(a) * w / 2, z + j * 2 + 1, 1.6, w * PI / n - .12, 1.86, m, (0, 0, a), .16)
    lathe(x, y, z + h, [(w * .62, 0), (w * .66, 1.2), (w * .5, 1.6)], m, 20); lathe(x, y, z + h * .62, [(w * .60, 0), (w * .60, 2.4)], TL(), 20); [lathe(x, y, z + h * .62 + q, [(w * .62, 0), (w * .62, .5)], AU(), 20) for q in (-.4, 2.3)]; [box(x + q, y - w * .56, z + h * k, 1.8, .8, 3.4, LIT(), bev=.1) for q, k in ((0, .82), (-1.6, .40))]
    if roof: cone_(x, y, z + h + 1.4, w * .70, w * 1.6)
def cone_(x, y, z, r, h, k=11):   # cone roof in courses of tile, ribs and a finial of brass
    pr = []; [pr.extend([(r * (1 - j / k) + r * .035, h * j / k), (r * (1 - (j + 1) / k) + r * .010, h * (j + 1) / k)]) for j in range(k)]; lathe(x, y, z, pr, TL(), 40, smooth=False) if 'smooth' in lathe.__code__.co_varnames else lathe(x, y, z, pr, TL(), 40)
    for i in range(8): a = 2 * PI * (i + .5) / 8; sweep([(x + math.cos(a) * r * 1.03, y + math.sin(a) * r * 1.03, z), (x, y, z + h * 1.02)], [r * .030, r * .018], AU(), 6)
    lathe(x, y, z - r * .05, [(r * 1.05, 0), (r * 1.09, r * .05), (r * 1.02, r * .10)], AU(), 40); ball(x, y, z + h + r * .08, r * .085, AU(), n=10); ball(x, y, z + h + r * .22, r * .055, AU(), n=8); limb([(x, y, z + h), (x, y, z + h + r * .46)], [r * .03, r * .008], AU(), 6)
def king():
    m = ST(.16); hill(CL(), 14, 0, .28, 5, 2); Z = 5; g, t = AU(), TL(); P0 = lambda x, y, z: (x, y - 8, z + Z)
    def f(u, v): a = 2 * PI * u; q = 1 - v; R = 10.5 + 8.5 * q ** 1.4 + (1.5 * abs(math.sin(a * 7.5 + .6 * math.sin(v * 5))) - .7) * (.25 + q); return P0(math.cos(a) * R, math.sin(a) * R * .8, v * 34)
    grid(f, m, 300, 30); lathe(*P0(0, 0, 34), [(10.8, 0), (13.5, 9), (14.2, 15), (9, 20), (0, 21)], m, 30); lathe(*P0(0, 0, 32.6), [(11.6, 0), (12.0, 1.4), (11.6, 2.8)], t, 30); box(*P0(0, -9.4, 34), 4.6, 1.2, 4.2, g, bev=.3)
    for j in range(6):   # plates of armour, row over row
        z = 36.5 + j * 2.5; R = 12.6 + j * .52
        for i in range(-6, 7): a = -PI / 2 + i * .215 + (.107 if j % 2 else 0); o = box(*P0(math.cos(a) * R, math.sin(a) * R * .98, z), .9, 2.35, 2.9, m, (0, .16, a), .35)
    lathe(*P0(0, 0, 53), [(7.4, 0), (8.4, 1), (6.8, 5), (5.4, 8)], m, 26); ball(*P0(0, -1, 61), 6.0, m, (.92, .92, 1.15), 22); lathe(*P0(0, -.6, 63.2), [(6.6, 0), (6.9, 1.2), (6.3, 1.8), (5.8, 4.2), (4.0, 7.6), (1.4, 10), (.5, 13), (0, 14.4)], m, 26); lathe(*P0(0, -.6, 63.0), [(6.9, 0), (7.2, .9), (6.9, 1.8)], g, 26); box(*P0(0, -7.0, 60.6), 1.5, 1.8, 4.6, m, bev=.4)
    for s in (-1, 1):
        ball(*P0(s * 2.6, -5.9, 61.4), .95, LIT(), (1.2, .5, .6), 8); box(*P0(s * 2.7, -6.3, 62.7), 3.4, 1.2, .9, m, (0, s * .18, 0), .2); sweep([P0(s * .5, -6.9, 58.6), P0(s * 2.8, -6.6, 57.6), P0(s * 4.6, -5.4, 58.8)], [.8, .75, .25], m, 7); sweep([P0(s * 5.4, -3, 62.4), P0(s * 5.8, -3.2, 55), P0(s * 4.6, -5, 49)], [1.0, 1.1, .3], m, 8)
        ball(*P0(s * 14.5, 0, 50.5), 5.4, m, (1, 1, .82), 18); lathe(*P0(s * 14.7, 0, 47.4), [(5.7, 0), (5.9, .9), (5.6, 1.6)], g, 18, (0, s * .25, 0)); limb([P0(s * 15.5, -1, 48), P0(s * 16.4, -7, 38), P0(s * 4, -15.5, 36)], [3.9, 3.4, 2.6], m, 12); lathe(*P0(s * 11, -11, 37), [(3.6, -1), (3.8, 0), (3.4, 1)], t, 14, (0, s * 1.2, s * .5))
    [ball(*P0(x, -16.6, 36 + q), 1.9, m, (1.2, 1, .9), 10) for x, q in ((-1.6, .8), (1.4, -.6))]; box(*P0(0, -17, 16), 3.4, 1.2, 32, m, bev=.4); box(*P0(0, -17.7, 16), .8, .4, 28, t, bev=.1); box(*P0(0, -17, 33), 12, 1.8, 2.0, g, bev=.4); box(*P0(0, -17, 40), 1.6, 1.6, 6, m, bev=.3); ball(*P0(0, -17, 43.6), 1.7, g, n=10)
    [box(*P0(x, -12.2, z), 3.0, .8, 3.0, g if k else t, (0, PI / 4, 0), .2) for x, z, k in ((-6.4, 27.4, 1), (6.4, 27.4, 1))]; [ball(*P0(math.sin(a) * 13.2, -math.cos(a) * 12.6, 34.0), .8, g, n=8) for a in np.linspace(-1.2, 1.2, 9)]
    foliage([(x, -8 - y, z + Z, r) for x, y, z, r in ((-13, 9, 6, 4), (-14, 8, 12, 3.4), (-12, 9, 18, 2.8), (12, 10, 5, 4), (15, 7, 10, 3), (14, 5, 54, 2.6), (-15, 4, 55, 3), (-11, 10, 25, 2.2), (4, 6, 74, 0.1))], 1.15, G1(), 4, G2(), .15, fill=False, dens=1.3); drape([(s * 16 + q, -13, Z + 44) for s in (-1, 1) for q in (-2, 0, 2)], 10, MOS(), 5, 3, .4)
    [pillar_g(x, -18, 2.4, h, m, i) for i, (x, h) in enumerate(((-46, 28), (-33, 18), (34, 25), (48, 16)))]; skirt(6, -26, 5)
def pillar_g(x, y, r, h, m, i):
    n = int(h / 3.4); box(x, y, 3, r * 3, r * 3, 3, m, bev=.3); [lathe(x + .15 * math.sin(i * 5 + j), y, 4 + j * 3.4, [(0, 0), (r, 0), (r * 1.06, .4), (r * 1.06, 2.9), (r * .97, 3.3), (0, 3.3)], m, 14) for j in range(n)]; lathe(x, y, 4 + n * 3.4, [(0, 0), (r, 0), (r * .7, 1.6), (0, 1.0)], m, 10); lathe(x, y, 4 + (n - 1) * 3.4, [(r * 1.12, .4), (r * 1.12, 2.4)], TL(), 14)
def kumbet():   # a tomb tower of the old khans: eight sides, a turquoise cone, light in the door
    m = ST(.3); hill(CL(), 16, 0, .34, 4, 5); y = -10; R = 20; Zb = 12
    for i in range(6): w = 66 - i * 5; box(0, y - 14 + i * 1.6, Zb - 8 + i * 1.7, w, 26, 1.7, m, bev=.2)
    n = 8; Zw = Zb + 2
    for i in range(n):
        a = 2 * PI * i / n - PI / 2
        if math.sin(a) > .5: continue
        L_ = 2 * R * math.tan(PI / n); cx, cy = math.cos(a) * R, y + math.sin(a) * R; tx, ty = -math.sin(a), math.cos(a); rd = random.Random(i); front = i == 0
        for j in range(19):
            x = -L_ / 2 - (1.3 if j % 2 else 0)
            while x < L_ / 2:
                b = 2.6 * rd.uniform(.8, 1.2); a0, a1 = max(-L_ / 2, x), min(L_ / 2, x + b); x += b
                if a1 - a0 < .4 or (front and abs((a0 + a1) / 2) < 5.4 and j < 13): continue
                q = (a0 + a1) / 2; box(cx + tx * q, cy + ty * q, Zw + j * 1.9 + .95, a1 - a0 - .1, 2, 1.8, m, (0, 0, a + PI / 2), .16)
        for zz, h in ((Zw + 28.2, 3.2), (Zw + 34.4, 1.8)): box(cx + math.cos(a) * 1.1, cy + math.sin(a) * 1.1, zz, L_, .5, h, TL(), (0, 0, a + PI / 2), .05); [box(cx + math.cos(a) * 1.5 + tx * q, cy + math.sin(a) * 1.5 + ty * q, zz, h * .42, .3, h * .42, AU(), (0, k, a + PI / 2), .05) for q in np.linspace(-L_ * .4, L_ * .4, 5) for k in (0, PI / 4)]; [box(cx + math.cos(a) * 1.3 + 0, cy + math.sin(a) * 1.3, zz + s * h * .55, L_, .7, .5, AU(), (0, 0, a + PI / 2), .05) for s in (-1, 1)]
        limb([(cx - tx * L_ / 2, cy - ty * L_ / 2, Zw), (cx - tx * L_ / 2, cy - ty * L_ / 2, Zw + 37)], [1.1, 1.1], m, 9)
    box(0, y - R + 2.6, Zw + 10, 9.5, .5, 20, LIT(), bev=.1); ring(0, Zw + 17, 6.4, 11, m, d=3, th=2.4, y=y - R - .6, lip=AU()); [ashlar(2.4, 17, 3, m, 40 + s, 2.4, 1.7, x0=s * 6.4, z0=Zw, y=y - R - .6, bev=.16) for s in (-1, 1)]; lathe(0, y, Zw + 37, [(23, 0), (24.5, 1.2), (23, 2.6)], m, 8, (0, 0, PI / 8)); cone_(0, y, Zw + 39.4, 23, 34)
    [pillar_g(x, -24, 2.3, h, m, i + 9) for i, (x, h) in enumerate(((-50, 20), (-38, 30), (38, 27), (50, 14)))]; foliage([(x, -29, z, r) for x, z, r in ((-20, 20, 4), (-22, 28, 3.4), (-19, 35, 2.6), (19, 22, 4), (22, 32, 3), (16, 50, 2.6), (-10, 52, 2.4))], 1.2, G1(), 4, G2(), .15, fill=False, dens=1.3); [(lathe(s * 12, -36, Zb + 1, [(1.2, 0), (.6, 2), (1.8, 4)], AU(), 10), lathe(s * 12, -36, Zb + 4.6, [(1.3, 0), (1.6, 1.4), (.7, 3.6), (0, 5)], FIRE(), 10)) for s in (-1, 1)]; skirt(7, -34, 4.6, gap=(0, 16))
def cliffs(m, h, x0, x1, seed, y=6, d=12):
    n = 9; rd = random.Random(seed)   # upright slabs, one before the other
    for i in range(n): x = x0 + (x1 - x0) * (i + .5) / n; w = (x1 - x0) / n * rd.uniform(1.1, 1.6); hh = h * rd.uniform(.74, 1.0); boulder(x, y - d * rd.uniform(.2, .8), hh * .45, 1, m, (w * .72, d * .7, hh * .60), seed * 3 + i, .30, .8)
def falls():
    m = CL(.12); cliffs(m, 78, -62, -10, 3); cliffs(m, 70, 10, 62, 8); cliffs(m, 54, -16, 16, 5, 16, 8); f = WATER(); grid(lambda u, v: (-7.4 + u * 14.8, 3 - v * 3, 56 - 55 * v), flat('foam', 0x7accec), 20, 40); [grid(lambda u, v, k=k: (-7 + k * 2.0 + u * 2.0 + .5 * math.sin(v * 8 + k * 2), 2 - v * 4 + math.sin(u * 3) * .4, 55 - 53 * v ** .94 - (k % 3) * 1.6), f, 4, 50) for k in range(7)]
    s_ = ST(.3); garch(0, -8, 52, 9.5, 12, s_, 3, (), 2.4, 6, 13); ashlar(66, 3.4, 6, s_, 9, 3.2, 1.7, x0=0, z0=75.6, y=-8, bev=.18); ornament(0, -11.5, 77.2, 64, 1.5, s_, TL(), AU(), 30); [box(x, -10.6, 80.4, 2, 1.8, 3, s_, bev=.2) for x in range(-32, 34, 6)]; tw(-43, -7, 58, 10, 24, s_); foliage([(x, -8, z, r) for x, z, r in ((-51, 60, 4), (-45, 58, 3.6), (-38, 60, 4), (-11, 51, 3), (-7, 50, 2.4), (8, 50, 2.6), (12, 52, 3), (-56, 72, 6), (-30, 74, 5), (-22, 66, 5), (-16, 56, 5), (15, 57, 5), (22, 66, 5), (34, 70, 6), (46, 72, 7), (57, 68, 6), (-50, 40, 4), (-30, 30, 3.6), (30, 38, 4), (50, 26, 4))], 1.5, G1(), 6, G2(), .14); drape([(x, -12, z) for x, z in ((-22, 62), (-16, 52), (15, 53), (22, 62), (-30, 70), (34, 66), (-50, 36), (30, 34))], 13, MOS(), 4, 5, .5); [boulder(x, -16, 2, r, m, seed=i) for i, (x, r) in enumerate(((-10, 5), (-3, 3.4), (5, 4), (12, 5.4)))]; skirt(9, -24, 5.0, gap=(0, 11))
def stump():
    m = BKG()
    def f(u, v): a = 2 * PI * u; R = (18 + 17 * (1 - v) ** 3) * (1 + .11 * abs(math.sin(a * 6.5 + v * 1.2)) + .06 * fb((math.cos(a) * 2, math.sin(a) * 2, v * 2), 4)); return (math.cos(a) * R, math.sin(a) * R * .8, v * (62 + 9 * math.sin(a * 5 + 1) + 7 * math.sin(a * 11)))
    grid(f, m, 300, 80); lm = LIT(); w = WD(); r_ = flat('cap', 0xd8402c)
    for x, z, r in ((-8, 41, 2.8), (7, 30, 3.2), (-3, 53, 2.2), (9, 49, 2.2), (-11, 26, 2.2)): Y = -16.4 - (1 - z / 62) ** 3 * 13; ball(x, Y, z, r, lm, (1, .4, 1.15), 12); sweep([(x + math.cos(q) * r * 1.12, Y - 1.2, z + math.sin(q) * r * 1.3) for q in np.linspace(0, 2 * PI, 16)], [.62] * 16, w, 6); box(x, Y - 1.4, z, .5, .5, r * 2.2, w, bev=.05); box(x, Y - 1.4, z, r * 2, .5, .5, w, bev=.05); lathe(x, Y - .6, z + r * 1.3, [(r * 1.7, 0), (r * .8, r * .8), (0, r * 1.1)], r_, 14)
    box(0, -30, 10, 9, 2, 15, w, bev=.5); ball(0, -29.8, 17, 4.5, w, (1, .3, 1), 14); box(0, -31.2, 10, 6.4, .6, 12, lm, bev=.4); [box(0, -36 + i * 2, 1.2 + i * .9, 12 - i, 2.4, 1.6, ST(.4), bev=.3) for i in range(3)]
    for x, z, r in ((-24, 37, 9), (24, 25, 10), (-23, 20, 7), (21, 44, 7)): lathe(x, -6, z, [(r * .3, -1.2), (r * .92, -.5), (r, .4), (r * .82, 2.0), (r * .4, 3.1), (0, 3.4)], flat('cap2', 0xe87c30), 24)
    sweep([(-20, -12, 38), (-6, -22, 35), (8, -20, 34)], [.3] * 3, flat('rope', 0xc8a468), 5); C = [(x, y, z, r) for x, y, z, r in ((-26, -2, 72, 9), (-14, -8, 78, 10), (0, -10, 80, 10), (13, -6, 80, 11), (26, 0, 73, 9), (-34, 0, 64, 7), (35, 0, 64, 7), (6, -2, 90, 9), (-9, 0, 90, 9))]; foliage(C, 2.1, G1(), 3, G2(), .12, dens=1.0, soft=.16, up=.35); drape([(c[0], c[1] - 7, c[2] - c[3] * .6) for c in C for _ in range(2)], 13, MOS(), 4, 3, .5); [limb([(0, 0, 50), (s * 13, 0, 64), (s * 28, -2, 74)], [6, 3.4, 1], m, 9) for s in (-1, 1)]; skirt(11, -32, 5, gap=(0, 9))
# ---- rows that repeat
def far_(w=256):
    rd = rn(4); R = w / (2 * PI) / 26; z = lambda x: 11 + 6.5 * math.sin(2 * PI * x / w * 2 + 1) + 3.5 * math.sin(2 * PI * x / w * 5) + 1.2 * math.sin(2 * PI * x / w * 13); grid(lambda u, v: ((u - .5) * w * 1.15, 8 - (1 - v) * 16, z((u - .5) * w * 1.15) * v), flat('leaf', 0x5c9a32), 300, 10); V, F, N_ = [], [], []
    for i in range(330):
        x0 = rd.uniform(-w / 2, w / 2); H = rd.uniform(6, 12.5); y = rd.uniform(-9, 2)
        for x in (x0, x0 - w, x0 + w):
            if abs(x) > w * .56: continue
            for k in range(5):
                t = k / 5; r = H * .20 * (1 - t) + .3; zz = z(x0) - 3 + H * (.10 + .80 * t); o = len(V); n = 7
                for j in range(n): a = 2 * PI * j / n + k; V.append((x + math.cos(a) * r, y + math.sin(a) * r, zz)); N_.append(tuple(V3((math.cos(a), math.sin(a), .35)).normalized()))
                V.append((x, y, zz + H * .26)); N_.append((0, -.2, .98)); F += [(o + j, o + (j + 1) % n, o + n) for j in range(n)]
    me = bpy.data.meshes.new('ff'); me.from_pydata(V, [], F); obj(me, PN(), smooth=True); me.normals_split_custom_set_from_vertices(N_)
def near_(w=1024 / 6):
    rd = rn(6); C, D_ = [], []
    for x0 in np.linspace(-w / 2, w / 2, 40, endpoint=False):
        h = 5.5 + 3 * math.sin(2 * PI * x0 / w * 3) + rd.uniform(-1, 2.4); r = rd.uniform(2.2, 3.8); (D_ if rd.random() < .13 else C).extend([(x + 0, rd.uniform(-3, 3), h, r) for x in (x0, x0 - w, x0 + w) if abs(x) < w * .53]); C.extend([(x, -4, h - 4.4, 3.4) for x in (x0, x0 - w, x0 + w) if abs(x) < w * .53])
    foliage(C, 1.15, G1(), 5, G2(), .12, mid=(0, 0, -60), soft=.16); foliage(D_, 1.15, GO_(), 6, RD_(), .15, mid=(0, 0, -60), soft=.16); m = ST(.6); [garch(x, -7, 0, 3.2, 6.4, m, i, g, 1.1, 2, 9) for i, (x, g) in enumerate(((-48, (5, 6)), (62, ())))]; tw(20, -7, 0, 3.4, 6.6, m)
P = {'t1': (oak1, -4.8, 4.8, -.02, 8.6, 72, 1), 't2': (oak2, -4.4, 4.4, -.02, 8.2, 72, 1), 't3': (pine_, -3.2, 3.2, -.02, 9.9, 72, 1), 't4': (dead_, -4.2, 4.6, -.02, 7.0, 72, 1),
 'm1': (arch1, -3.0, 3.0, -.02, 5.9, 72, 1), 'm2': (cols_, -2.3, 2.6, -.02, 5.0, 72, 1), 'm3': (wall_, -2.7, 2.7, -.02, 3.6, 72, 1), 'm4': (bush_, -1.8, 1.9, -.02, 1.9, 72, 1), 'm5': (maple, -2.8, 2.8, -.02, 5.0, 72, 1), 'm6': (balbal_, -.8, .8, -.02, 2.5, 72, 1),
 's1': (grass_, -1.5, 1.5, -.02, 1.2, 72, 1), 's2': (fern_, -1.4, 1.4, -.02, 1.4, 72, 1), 's3': (flowers_, -1.4, 1.4, -.02, 1.4, 72, 1), 's4': (shrooms_, -1.2, 1.2, -.02, 1.5, 72, 1), 's5': (rocks_, -1.7, 1.7, -.02, 1.4, 72, 1), 's6': (log_, -2.0, 2.0, -.02, 1.3, 72, 1), 's7': (lambda: flowers_(0x6a8cff, 'petalb', 12), -1.4, 1.4, -.02, 1.4, 72, 1), 'l1': (lantern_, -.3, .9, -.02, 3.0, 72, 1),
 'o1': (span1, -8.9, 8.9, -.02, 12.6, 72, 1), 'o2': (span2, -8.0, 8.0, -.02, 11.9, 72, 1), 'f1': (lambda: bough_(G1(), G2(), 3, 'oak'), -2.4, 4.2, -.02, 7.2, 72, 1), 'f2': (lambda: bough_(RD_(), GO_(), 8, 'maple'), -2.4, 4.2, -.02, 7.2, 72, 1),
 'ma': (worldtree, -64, 64, -2, 102, 9, 0), 'mb': (aque, -64, 64, -2, 102, 9, 0), 'mc': (king, -64, 64, -2, 102, 9, 0), 'md': (kumbet, -64, 64, -2, 102, 9, 0), 'me': (falls, -64, 64, -2, 102, 9, 0), 'mf': (stump, -64, 64, -2, 102, 9, 0),
 'far': (far_, -128, 128, -2, 34, 8, 0), 'near': (near_, -512 / 6, 512 / 6, -2, 15, 12, 0)}
