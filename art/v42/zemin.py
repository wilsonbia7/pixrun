"""Road and bridge of the forest seen from above: python zemin.py yol|kopru → w/<name>.exr; python zemin.py cim → w/cim.png (painted, not rendered). 25 m to a repeat, no seam."""
import sys
W, H = 8.8, 25.0; Q = 25 / 3
if __name__ == '__main__' and sys.argv[1:] == ['cim']:
    import numpy as np; from PIL import Image; from clump42 import RP, hx
    n = 600; rd = np.random.default_rng(3); yy, xx = np.mgrid[0:n, 0:n] / n * 2 * np.pi
    def nz(k, s): r = np.random.default_rng(s); return sum(np.cos(xx * a + yy * b + p) / (1 + (a * a + b * b) ** .5) for a, b, p in zip(r.integers(-k, k + 1, 26), r.integers(-k, k + 1, 26), r.uniform(0, 6.3, 26)))
    v = nz(4, 1) + .55 * nz(9, 2); v = (v - v.min()) / (v.max() - v.min()); G = RP['leaf']; T = np.digitize(v, (.34, .50, .72)) + 1; I = G[T] * 255
    st = [[(0, 0), (0, -1), (0, -2), (1, -3), (1, -4)], [(0, 0), (0, -1), (-1, -2), (-1, -3)], [(0, 0), (1, 0), (1, -1), (2, -2), (2, -3), (3, -4)], [(0, 0), (0, -1), (0, -2), (0, -3), (0, -4), (0, -5)]]; tuftp = [(-3, 1), (-1, 0), (1, 3), (3, 2), (0, 3)]
    P = sorted([(rd.integers(0, n), rd.integers(0, n)) for _ in range(5200)])
    for y, x in P:
        t = T[y, x]; e = abs(T[(y - 6) % n, x] - T[(y + 6) % n, x]); 
        if e == 0 and rd.random() < .72: continue
        k = min(5, t + 1); dk = max(0, t - 1); big = rd.random() < .4
        for dx, s in (tuftp if big else tuftp[1:4]):
            for i, (a, b) in enumerate(st[s]):
                X, Y = (x + dx + a) % n, (y + b * (1 + big) // 1) % n; I[Y, X] = G[k if i > 1 else t] * 255; (I.__setitem__(((Y + 1) % n, X), G[k if i > 1 else t] * 255) if big else None)
        for dx in range(-3, 4): I[(y + 1) % n, (x + dx) % n] = G[dk] * 255
    def spr(rows, pal, x, y):
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != '.': I[(y + j) % n, (x + i) % n] = np.array(hx(pal[c])) * 255
    for i in range(26): spr(['.ab.', 'aaab', '.ac.', '..c.'], {'a': 0xffb040, 'b': 0xe07028, 'c': 0x8a3a2c}, *rd.integers(0, n, 2))
    for i in range(30): spr(['.w.w.', 'wwyww', '.wyw.', '..d..'], {'w': 0xfff4fa, 'y': 0xf8c040, 'd': 0x14403c}, *rd.integers(0, n, 2))
    for i in range(16): spr(['.b.', 'byb', '.b.', '.d.'], {'b': 0x7a9cff, 'y': 0xfff0b0, 'd': 0x14403c}, *rd.integers(0, n, 2))
    for i in range(9): spr(['..ssss..', '.sllssd.', 'slllssdd', 'sllsssdd', '.dssddd.', '..kkkk..'], {'s': 0x8c8486, 'l': 0xcfc2a8, 'd': 0x625c70, 'k': 0x14403c}, *rd.integers(0, n, 2))
    Image.fromarray(np.dstack([np.round(I), np.full((n, n), 255)]).astype('uint8')).save('w/cim.png'); print('cim'); sys.exit()
from orman import *
def tl(fn, x, y, r=1.4):   # wherever it shows, over the seam too
    for dy in (-H, 0, H):
        if abs(y + dy) < H / 2 + r: fn(x, y + dy)
RA, RB, RC, KB, EA, DK = (lambda n=n, c=c, d=d: rock(n, c, d, None, 2.2) for n, c, d in (('roada', 0xa89880, 0x7a6c68), ('roadb', 0x988c80, 0x6a6068), ('roadc', 0xb4a080, 0x8a7464), ('kerb', 0x8a8490, 0x5a5468), ('earth', 0x4a5230, 0x33331f), ('dark', 0x181420, 0x181420)))
def slab(m, x, y, w, d, rd, z=0, h=.34, bev=.075): box(x, y, z - h / 2 + rd.uniform(-.05, .035), w, d, h, m, (rd.uniform(-.022, .022), rd.uniform(-.022, .022), rd.uniform(-.010, .010)), bev)
def poly(m, pts, z, rd, h=.3):   # a flagstone of any outline
    c = np.mean(pts, 0); n = len(pts); top = [(c[0] + (p[0] - c[0]) * .93, c[1] + (p[1] - c[1]) * .93, z) for p in pts]; mid = [(p[0], p[1], z - .055) for p in pts]; bot = [(p[0], p[1], z - h) for p in pts]; V = top + mid + bot; F = [tuple(range(n))] + [(i + a * n, i + (a + 1) * n, (i + 1) % n + (a + 1) * n, (i + 1) % n + a * n) for a in (0, 1) for i in range(n)]
    me = bpy.data.meshes.new('pl'); me.from_pydata(V, [], F); me.validate(); obj(me, m, smooth=False)
def yol():
    grid(lambda u, v: ((u - .5) * W * 1.1, (v - .5) * H * 1.1, -.13), EA(), 4, 4); rd = random.Random(11); X = [(-3.86, -1.3), (-1.3, 1.3), (1.3, 3.86)]; B = []
    for li, (a, b) in enumerate(X):
        y = rd.uniform(0, .6); y0 = y
        while y < H + y0 - .5:
            d = rd.uniform(.95, 1.75); 
            if H + y0 - (y + d) < .95: d = H + y0 - y
            cy = y + d / 2 - H / 2; k = rd.random(); m = rd.choice((RA, RA, RB, RC))(); g = .055; sd = rd.random()
            if k < .50: cut = []            # one great slab
            elif k < .86: cut = [rd.uniform(.32, .68)]
            else: cut = [.36, .68]
            xs = [a] + [a + (b - a) * c for c in cut] + [b]
            for i, (p, q) in enumerate(zip(xs, xs[1:])):
                m2 = rd.choice((RA, RA, RB, RC))() if cut else m; s2 = rd.random()
                if s2 < .035: continue
                if s2 < .20 and d > 1.1:   # broken across
                    t = rd.uniform(.35, .65); u_ = t + rd.uniform(-.16, .16); y1, y2 = cy - d / 2 + g / 2, cy + d / 2 - g / 2; e, f = p + g / 2, q - g / 2; yl, yr = y1 + (y2 - y1) * t, y1 + (y2 - y1) * u_; ym = (yl + yr) / 2 + rd.uniform(-.1, .1); xm = (e + f) / 2; z1, z2 = rd.uniform(-.04, .02), rd.uniform(-.06, .0)
                    for dy in (-H, 0, H):
                        if abs(cy + dy) < H / 2 + 1.4: poly(m2, [(e, y1 + dy), (f, y1 + dy), (f, yr + dy - .02), (xm, ym + dy - .02), (e, yl + dy - .02)], z1, rd); poly(m2, [(e, yl + dy + .02), (xm, ym + dy + .02), (f, yr + dy + .02), (f, y2 + dy), (e, y2 + dy)], z2, rd)
                else: tl(lambda X_, Y_: slab(m2, X_, Y_, q - p - g, d - g, random.Random(s2)), (p + q) / 2, cy)
            B.append((li, cy)); y += d
    for s in (-1, 1):   # kerb stones, one in five wears tile and gold
        n = 25
        for i in range(n): sd = rd.random(); y = (i + .5) / n * H - H / 2; tl(lambda X_, Y_: slab(KB(), X_, Y_, .50, H / n - .05, random.Random(sd), .11, .42, .08), s * 4.13, y); i % 5 == 2 and tl(lambda X_, Y_: (box(X_, Y_, .12, .30, .52, .05, TL(), bev=.02), box(X_, Y_, .15, .17, .17, .04, AU(), (0, 0, PI / 4), .01)), s * 4.13, y)
    # one old medallion in the middle lane: eight-pointed star of the masons
    y = 3.4; box(0, y, .0, 2.42, 2.42, .16, RC(), bev=.05); lathe(0, y, .05, [(1.06, 0), (1.10, .05), (.98, .06), (.94, 0)], AU(), 40); lathe(0, y, .03, [(0, .035), (.94, .035)], TL(), 40); [box(0, y, .08, 1.02, 1.02, .05, RA(), (0, 0, a), .02) for a in (0, PI / 4)]; [box(0, y, .12, .46, .46, .05, AU(), (0, 0, a), .02) for a in (0, PI / 4)]; box(0, y, .15, .26, .26, .05, TL(), (0, 0, PI / 4), .02)
    r2 = rn(5); g1, g2 = G1(), G2()
    for i in range(300):
        if r2.random() < .5: x, y = r2.choice([-1.3, 1.3]) + r2.normal() * .05, (r2.random() - .5) * H
        else: x, y = (-1 if r2.random() < .5 else 1) * r2.uniform(3.72, 4.42), (r2.random() - .5) * H
        z = .02 if abs(x) < 3.6 else .10; K = [(r2.uniform(0, 6.28), .20 * r2.uniform(.6, 1.35)) for _ in range(8)]; mm = g2 if r2.random() < .3 else g1
        def one(X_, Y_):
            V, F, N_ = [], [], []
            for a, l in K: d = np.array((math.cos(a), math.sin(a))); p = np.array((-d[1], d[0])) * l * .24; o = len(V); V += [(X_ - p[0], Y_ - p[1], z), (X_ + p[0], Y_ + p[1], z), (X_ + d[0] * l, Y_ + d[1] * l, z + l * .5)]; F.append((o, o + 1, o + 2)); N_ += [tuple(V3((d[0] * .7, d[1] * .7, .7)).normalized())] * 3
            me = bpy.data.meshes.new('t'); me.from_pydata(V, [], F); obj(me, mm, smooth=True); me.normals_split_custom_set_from_vertices(N_)
        tl(one, x, y, .4)
    for i in range(34): x, y, a, s = r2.uniform(-3.8, 3.8), (r2.random() - .5) * H, r2.uniform(0, 6.3), r2.uniform(.10, .17); mm = (GO_, RD_)[r2.random() < .35](); tl(lambda X_, Y_: box(X_, Y_, .07, s, s * .62, .03, mm, (.2, .1, a), .01), x, y, .3)
def kopru():
    box(0, 0, -1.4, 12, 40, .1, DK()); rd = random.Random(4); n = 58
    for i in range(n):
        y = (i + .5) / n * H - H / 2; cut = sorted(rd.sample([-2.4, -1.2, 0, 1.2, 2.4], rd.choice((0, 1, 1)))); xs = [-4.2 + rd.uniform(-.12, .08)] + cut + [4.2 + rd.uniform(-.08, .12)]; m = rock('barkp%d' % rd.randrange(3), 0xa87048, 0x7e4c3c, None, 2.4)
        for p, q in zip(xs, xs[1:]): sd = rd.random(); sd < .985 and tl(lambda X_, Y_: slab(m, X_, Y_, q - p - .03, H / n - .045, random.Random(sd), 0, .12, .03), (p + q) / 2, y); [tl(lambda X_, Y_: ball(X_, Y_, .03, .035, IR(), n=6), e, y) for e in (p + .14, q - .14)]
    for s in (-1, 1): limb([(s * 4.12, -H * .6, .10), (s * 4.12, 0, .10), (s * 4.12, H * .6, .10)], [.17] * 3, WD(), 10); [tl(lambda X_, Y_: lathe(X_, Y_, .10, [(.20, -.10), (.21, 0), (.20, .10)], flat('rope', 0xc8a468), 10, (PI / 2, 0, 0)), s * 4.12, (i + .5) / 10 * H - H / 2, .3) for i in range(10)]
    r2 = rn(5)
    for i in range(20): x, y, a, s = r2.uniform(-3.8, 3.8), (r2.random() - .5) * H, r2.uniform(0, 6.3), .15; tl(lambda X_, Y_: box(X_, Y_, .06, s, s * .62, .03, GO_(), (.2, .1, a), .01), x, y, .3)
if __name__ == '__main__':
    import kit42
    for n in sys.argv[1:]:
        scene(); MATS.clear(); random.seed(7); dict(yol=yol, kopru=kopru)[n](); b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = .42; sun((.75, .9, 1.25), 3.3, 0xffffff); shot42(f'{H_}/w/{n}.exr', -W / 2, W / 2, -H / 2, H / 2, 72, top=True); print('BITTI', n, flush=True)
