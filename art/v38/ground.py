"""The road and the ground of every land, seen from straight above. python ground.py <land…> → w/l/G<land>r|b|g.png (road 8.8 x 12.5 m, bridge the same, ground 8.33 m square);
python3 ground.py pix → w/l/G*.webp. All repeat without a seam: whatever crosses an edge is built on the other side too."""
import sys, os
if 'pix' in sys.argv:
    import numpy as np; from PIL import Image; from landpix import pixels, webp, load
    for f in sorted(os.listdir('w/l')):
        if f[0] == 'G' and f.endswith('.png') and 'p.png' not in f:
            t = int(f[1]); A = load('w/l/' + f).copy(); A[..., 3] = 255; O = pixels(A, 28 if f[2] != 'g' else 22, False, t in (3, 4, 8) or (t == 5 and f[2] == 'r'), .4, t in (6, 8)); print(f, O.shape, webp(O, 'w/l/' + f[:-4] + '.webp') // 1024, 'KB'); Image.fromarray(O).save('w/l/' + f[:-4] + 'p.png')
    sys.exit()
import lands as L; from lands import *; from landlist import *; import landlist
S = 36; W, H, Q = 8.8, 12.5, 25 / 3
def tiled(fn, x, y, w, h, wx=True, wy=True, r=1.0):   # fn(x, y) wherever it shows
    for dx in ((-w, 0, w) if wx else (0,)):
        for dy in (-h, 0, h):
            if abs(x + dx) < w / 2 + r and abs(y + dy) < h / 2 + r: fn(x + dx, y + dy)
def slab(m, x, y, w, d, z, rd, bev=.07, h=.30, tilt=.02): box(x, y, z - h / 2, w, d, h, m, (rd.uniform(-tilt, tilt), rd.uniform(-tilt, tilt), rd.uniform(-.012, .012)), bev)
def paving(ms, seed, split=(1, 2), dl=(.9, 1.7), kerb=None, gap=.05, miss=0, tilt=.02, z=0):
    rd = random.Random(seed); X = [(-3.9, -1.3), (-1.3, 1.3), (1.3, 3.9)]
    for a, b in X:
        n = rd.choice(split); xs = [a + (b - a) * i / n + (rd.uniform(-.15, .15) if 0 < i < n else 0) for i in range(n + 1)]
        for i in range(n):
            ys = [0]
            while ys[-1] < H - dl[0] * 1.2: ys.append(ys[-1] + rd.uniform(*dl))
            ys = [q / ys[-1] * H for q in ys]; off = rd.uniform(0, 1)
            for y0, y1 in zip(ys, ys[1:]):
                if rd.random() < miss: continue
                cy = ((y0 + y1) / 2 + off) % H - H / 2; m = rd.choice(ms); zz = z + rd.uniform(-.045, .03); sd = rd.random()
                def one(x, y): q = random.Random(sd); slab(m, x, y, xs[i + 1] - xs[i] - gap, y1 - y0 - gap, zz, q, tilt=tilt)
                tiled(one, (xs[i] + xs[i + 1]) / 2, cy, W, H, False)
    if kerb:
        n = 11
        for s in (-1, 1):
            for i in range(n): sd = rd.random(); tiled(lambda x, y: slab(kerb, x, y, .46, H / n - .05, .10, random.Random(sd), .06, .4), s * 4.15, (i + .5) / n * H - H / 2, W, H, False)
def base(m, w, h, amp=.04, z=-.10, f=1.2):   # what lies under and between
    def n(x, y): a, b = 2 * PI * x / w, 2 * PI * y / h; k = f; return fb((math.cos(a) * k * w / 6, math.sin(a) * k * w / 6, math.cos(b) * k * h / 6 + 9), 4) + fb((math.sin(b) * k * h / 6, math.cos(a) * k * w / 6, 4), 4)
    grid(lambda u, v: ((u - .5) * w * 1.1, (v - .5) * h * 1.1, z + amp * n((u - .5) * w * 1.1, (v - .5) * h * 1.1)), m, 120, 160)
def tufts(n, cols, w, h, seed, at=None, s=.17, z=.0, wx=False, clump=7):   # grass seen from above: little fans of blades
    rd = np.random.default_rng(seed); B = [Bag() for _ in cols]
    for i in range(n):
        x, y = at(rd) if at else ((rd.random() - .5) * w, (rd.random() - .5) * h); K = [(rd.uniform(0, 6.28), s * rd.uniform(.5, 1.3), int(rd.integers(0, len(cols)))) for _ in range(clump)]
        def one(X, Y):
            for a, l, c in K: d = np.array((math.cos(a), math.sin(a))); p = np.array((-d[1], d[0])) * l * .20; B[c].add([(X - p[0], Y - p[1], z), (X + p[0], Y + p[1], z), (X + d[0] * l, Y + d[1] * l, z + l * .55)], [(0, 1, 2)])
        tiled(one, x, y, w, h, wx, True, .3)
    [b.done(mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols) if b.n]
def seams(rd): 
    if rd.random() < .55: return (rd.choice([-3.9, -1.3, 1.3, 3.9]) + rd.normal() * .06, (rd.random() - .5) * H)
    return ((-1 if rd.random() < .5 else 1) * rd.uniform(3.8, 4.5), (rd.random() - .5) * H)
def litter(n, cols, w, h, seed, s=.09, wx=True, z=.05, e=None):   # leaves, petals, chips
    rd = np.random.default_rng(seed); B = [Bag() for _ in cols]
    for i in range(n):
        x, y, a, k, c = (rd.random() - .5) * w, (rd.random() - .5) * h, rd.uniform(0, 6.3), s * rd.uniform(.6, 1.3), int(rd.integers(0, len(cols))); R = rot2(a); V = (np.array([(-1, 0, 0), (0, -.55, .2), (1, 0, 0), (0, .55, .2)]) * k) @ R.T; tiled(lambda X, Y: B[c].add(V + (X, Y, z), [(0, 1, 2, 3)]), x, y, w, h, wx, True, .2)
    [b.done(em('lt%x' % c, c, e) if e else mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols) if b.n]
def pebbles(n, m, w, h, seed, r=(.05, .22), wx=True):
    rd = random.Random(seed)
    for i in range(n): x, y, q, s = rd.uniform(-.5, .5) * w, rd.uniform(-.5, .5) * h, rd.uniform(*r) ** 1.0, rd.randrange(99); tiled(lambda X, Y: ball(X, Y, 0, q, m, (1, .8 + s % 5 * .1, .6), 6) if q < .12 else boulder(X, Y, 0, q, m, (1, .8, .7), s), x, y, w, h, wx, True, .3)
def planks(ms, seed, rail, dl=.42, gap=.05, under=0x0c0a12):   # a deck: boards across the whole road, a beam along each side
    rd = random.Random(seed); n = round(H / dl); fl = obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-6, -8, -1.2), (6, -8, -1.2), (6, 8, -1.2), (-6, 8, -1.2))])), mat(under, 1))
    for i in range(n):
        cut = sorted(rd.sample([-2.6, -1.3, 0, 1.3, 2.6], rd.choice((1, 1, 2)))); xs = [-4.28 + rd.uniform(-.07, .07)] + cut + [4.28 + rd.uniform(-.07, .07)]
        for a, b in zip(xs, xs[1:]):
            m = rd.choice(ms); z = rd.uniform(-.04, .03); sd = rd.random(); tiled(lambda x, y: slab(m, x, y, b - a - .025, H / n - gap, z, random.Random(sd), .03, .14, .012), (a + b) / 2, (i + .5) / n * H - H / 2, W, H, False)
            for q in (a + .14, b - .14): tiled(lambda x, y: ball(x, y, z + .005, .035, mat(0x2a2228, .5), (1, 1, .5), 6), q, (i + .5) / n * H - H / 2, W, H, False)
    for s in (-1, 1): box(s * 4.12, 0, .12, .24, 14, .24, rail, bev=.05); [tiled(lambda x, y: (box(x, y, .2, .36, .36, .3, rail, bev=.06), lathe(x, y, .34, [(.14, 0), (.15, .06), (0, .12)], met('nail', 0xc89848, .4, 0x7a5424), 10)), s * 4.12, y, W, H, False) for y in (-4.68, -1.56, 1.56, 4.68)]
def hexes(ms, seed, r=.62, miss=0, z=0, wd=W):
    rd = random.Random(seed); dy = H / round(H / (r * 1.5)); nx = round(wd / (r * 1.732)); dx = wd / nx
    for j in range(round(H / dy)):
        for i in range(-nx // 2 - 1, nx // 2 + 2):
            if rd.random() < miss: continue
            m, zz, t = rd.choice(ms), z + rd.uniform(-.07, .04), rd.uniform(-.03, .03); tiled(lambda x, y: cyl(x, y, zz - .15, r * .955, .3, m, r * .90, 6, (t, t, PI / 6), False), (i + (j % 2) * .5) * dx, (j + .5) * dy - H / 2, W, H, False, r=.8)
def lines(c, xs, e, w=.03, z=.05): [box(x, 0, z, w, 14, .03, em('ln%x' % c, c, e), bev=0) for x in xs]
def star(x, y, r, m, z=.03, n=8, k=.42):
    V = [(0, 0, z + .03)]; [V.append((math.cos(PI * i / n + PI / 2) * (r if i % 2 == 0 else r * k), math.sin(PI * i / n + PI / 2) * (r if i % 2 == 0 else r * k), z)) for i in range(2 * n)]
    me = bpy.data.meshes.new('st'); me.from_pydata([(x + a, y + b, c) for a, b, c in V], [], [(0, 1 + i, 1 + (i + 1) % (2 * n)) for i in range(2 * n)]); obj(me, m)
def disc_(x, y, r, m, w=.09, z=.03, n=48): lathe(x, y, z, [(r - w, 0), (r - w, .02), (r, .02), (r, 0)], m, n)
wd = lambda a, b: mat(a, .9, c2=b, sc=5, bump=.5, stretch=(.4, 5, 5))
A0, B0 = (0x44682c, 0x6e8c34, 0x2c4a2c, 0x8aa040), (0x5a4632, 0x3a2e28)
GM = lambda a, g, k: sum(int(((a >> q) & 255) * (1 - k) + ((g >> q) & 255) * k) << q for q in (16, 8, 0))
ST = lambda n, *c: [stone(f'{n}{i}', a, b, GM(a, g, .22 if n in ('r0', 'r1') else 1), 1.6) for i, (a, b, g) in enumerate(c)]
def road(t):
    if t == 0: base(mat(0x4a5230, 1, c2=0x33331f, sc=2), W, H); paving(ST('r0', (0x948c80, 0x665f5e, 0x7e8a5c), (0x867c70, 0x5a5250, 0x6e7c50), (0xa09684, 0x6e6660, 0x86905e)), 3, kerb=stone('k0', 0x7c746c, 0x4c464a, 0x767a5c), miss=.03); tufts(330, A0, W, H, 3, seams, .16); litter(60, (0xdc8c28, 0xf4bc48, 0xb0601e), W, H, 4, .085, False)
    if t == 1: base(mat(0x3e4a30, 1, c2=0x262c26, sc=2), W, H); paving(ST('r1', (0x7c8474, 0x4e5650, 0x74863e), (0x6e7668, 0x444a48, 0x627a3a), (0x868a78, 0x565c54, 0x84943e)), 13, (2, 2, 1), (.7, 1.3), stone('k1', 0x666e60, 0x3a4042, 0x667250), miss=.05, tilt=.04); tufts(420, (0x5a7034, 0x8a9444, 0x3a4c2c, 0x465a2c), W, H, 5, seams, .17); litter(26, (0xb060f0, 0xd890ff), W, H, 4, .06, False)
    if t == 2: base(mat(0x3a3244, 1, c2=0x282436, sc=2), W, H); paving(ST('r2', (0x8a7480, 0x5e4e62, 0x8a7480), (0x7c6676, 0x524258, 0x7c6676), (0x967e84, 0x685666, 0x967e84)), 7, (3, 3), (.42, .55), stone('k2', 0x9a6458, 0x5a3c4c, 0xa87060), .045, tilt=.03); c = met('copper', 0xc87838, .35, 0x7a4024); [box(x, 0, .05, .10, 14, .07, c, bev=.02) for x in (-1.3, 1.3)]
    if t == 3: base(em('un3', 0x2a90d8, .55), W, H, .02); hexes([stone(f'h3{i}', a, b, None, 1.5) for i, (a, b) in enumerate(((0x5a62a4, 0x3a3e7c), (0x525a98, 0x343872), (0x666eb4, 0x444a8c)))], 4, .74); lines(0x7ae8ff, (-1.3, 1.3), 1.3, .05); [box(s * 4.2, 0, .1, .38, 14, .2, stone('k3', 0x4a4a88, 0x2a2a5c), bev=.05) for s in (-1, 1)]; [tiled(lambda x, y: crystal(x, y, .30, .10, C2(), 0), s * 4.2, y, W, H, False) for s in (-1, 1) for y in (-5, -1.7, 1.4, 4.4)]
    if t == 4: base(em('un4', 0xff6018, 1.3), W, H, .03, -.14); hexes([stone(f'h4{i}', a, b, None, 1.5) for i, (a, b) in enumerate(((0x6a5a5e, 0x423640), (0x5e5056, 0x3a3038), (0x766468, 0x4c3e46)))], 9, .70, .0); base(mat(0x4a3e44, 1, c2=0x322830, sc=2), W, H, .10, -.10); [box(s * 4.15, 0, .1, .46, 14, .2, stone('k4', 0x4e4248, 0x2c242c), bev=.05) for s in (-1, 1)]
    if t == 5: base(mat(0x2a1e30, 1, c2=0x1c1424, sc=2), W, H); paving(ST('r5', (0x6e5a78, 0x47384e, 0x6e5a78), (0x62506c, 0x3e3048, 0x62506c), (0x78647e, 0x503e56, 0x78647e)), 5, (1, 1, 2), (1.2, 1.9), stone('k5', 0x54445e, 0x32263a), .06); ir = met('iron5', 0x5a5468, .45, 0x2a2434); [box(x, 0, .04, .12, 14, .06, ir, bev=.02) for x in (-1.3, 1.3)]; [tiled(lambda x, y: ball(x, y, .07, .06, ir, n=8), x, y, W, H, False) for x in (-1.3, 1.3) for y in np.arange(-6, 6.1, 1.0417)]; [tiled(lambda x, y: (disc_(x, y, .62, ir), star(x, y, .5, em('s5', 0xc83a34, .9), .04, 6)), x, y, W, H, False) for x, y in ((0, -3.1), (0, 3.15))]
    if t == 6: base(mat(0xd8e4f4, .9, c2=0xb8cce6, sc=1.5), W, H, .05, -.02); paving(ST('r6', (0x98a8c4, 0x6a7a9c, 0xdce6f6), (0x8c9cba, 0x607092, 0xd0dcf0), (0xa4b4ce, 0x7484a6, 0xe4ecf8)), 6, (1, 2), (1.0, 1.7), stone('k6', 0x8898b8, 0x5a6a8c, 0xe8f0fa), .10, .05); base(mat(0xe4eefa, .9, c2=0xc4d6ec, sc=1.5), W, H, .16, -.045, 1.7)
    if t == 7: base(mat(0xd8a660, 1, c2=0xb8824a, sc=2), W, H, .04, -.05); paving(ST('r7', (0xd0a078, 0x9c7050, 0xe0b080), (0xc49470, 0x906648, 0xd4a478), (0xdaac84, 0xa67a58, 0xe8bc8c)), 8, (1, 2), (.9, 1.6), stone('k7', 0xb88660, 0x80583e, 0xd0a070), .07, .05); base(mat(0xe4b46c, 1, c2=0xcc9654, sc=1.5), W, H, .17, -.055, 1.5)
    if t == 8: base(mat(0x2a2c58, 1, c2=0x1c1e40, sc=2), W, H); paving(ST('r8', (0x6a72ae, 0x464c80, 0x6a72ae), (0x6068a2, 0x3e4476, 0x6068a2), (0x747cb8, 0x4e548a, 0x747cb8)), 9, (1, 1), (1.4, 2.1), stone('k8', 0x565c94, 0x34386a), .05, tilt=.01); g = em('g8', 0xc8d4ff, 1.0); lines(0xc8d4ff, (-1.3, 1.3), .9, .045); [tiled(lambda x, y: (star(x, y, r, g, .04, 8, .3), disc_(x, y, r * 1.25, g, .035, .035)), x, y, W, H, False) for x, y, r in ((0, -3.1, .62), (-2.6, .2, .34), (2.6, .2, .34), (0, 3.15, .62), (-2.6, 6.2, .34), (2.6, 6.2, .34))]
def bridge(t):
    w = {0: ((0x8a6442, 0x54382a), (0x7c5838, 0x4a3024), (0x967050, 0x5e4030)), 1: ((0x6a6448, 0x3e3a30), (0x5e5a42, 0x36342c), (0x767050, 0x464234)), 2: ((0x8a5a44, 0x553640), (0x7c4e3e, 0x4a2e38), (0x966850, 0x60404a)), 3: ((0x5a62a4, 0x343872), (0x525a98, 0x2e3268), (0x666eb4, 0x3e4486)), 4: ((0x5a4a4c, 0x33282e), (0x504044, 0x2c2228), (0x665458, 0x3c3036)), 5: ((0x5e4c66, 0x34263c), (0x54425c, 0x2c2034), (0x685670, 0x3c2e44)), 6: ((0x8a7a78, 0x564c58), (0x7c6e6e, 0x4c444e), (0x968684, 0x605660)), 7: ((0xb08050, 0x74502e), (0xa0744a, 0x68482c), (0xbc8c5c, 0x805a36)), 8: ((0x6a6ea8, 0x3e4274), (0x6064a0, 0x383c6c), (0x767ab4, 0x484c80))}[t]; planks([wd(*c) for c in w], t + 3, wd(w[1][0], w[1][1]), under=(0x101a14, 0x101a10, 0x181420, 0x0c2850, 0xa03410, 0x180c1c, 0x7090b8, 0x8a6030, 0x181c48)[t])
    if t == 0: tufts(60, A0, W, H, 5, lambda rd: ((-1 if rd.random() < .5 else 1) * rd.uniform(3.9, 4.35), (rd.random() - .5) * H), .13, .1)
    if t == 1: tufts(130, (0x5a7034, 0x8a9444, 0x465a2c), W, H, 5, None, .11, .05)
    if t == 6: base(mat(0xf0f6ff, .9, c2=0xc8daf0, sc=1.5), W, H, .17, -.03, 1.9)
    if t == 7: base(mat(0xe4b46c, 1, c2=0xcc9654, sc=1.5), W, H, .16, -.05, 1.6)
    if t in (3, 8): lines(0x7ae8ff if t == 3 else 0xc8d4ff, (-3.86, 3.86), 1.1, .05, .06)
def ground(t):
    if t == 0: base(mat(0x4e6a30, 1, c2=0x3a4a2a, sc=1.2), Q, Q, .10, 0); tufts(1500, A0, Q, Q, 3, None, .24, .03, True); litter(90, (0xdc8c28, 0xf4bc48, 0xc85030), Q, Q, 4, .10); pebbles(9, stone('mossy', 0x8a8478, 0x46424a, 0x64803a), Q, Q, 5)
    if t == 1: base(mat(0x46542c, 1, c2=0x2a3428, sc=1.0), Q, Q, .12, 0); tufts(1100, (0x465a2c, 0x5e7432, 0x2e4030, 0x84943e), Q, Q, 5, None, .24, .03, True); obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-6, -6, -.035), (6, -6, -.035), (6, 6, -.035), (-6, 6, -.035))])), mat(0x54783c, .1, c2=0x2e5a4a, sc=.8, bump=.05)); litter(40, (0xb060f0, 0x90d860), Q, Q, 4, .08)
    if t == 2: base(mat(0x5a4c54, 1, c2=0x423848, sc=1.2), Q, Q, .08, 0); tufts(380, (0x5a5a50, 0x7a7454, 0x484450), Q, Q, 5, None, .20, .03, True); pebbles(60, stone('g2', 0x8a7078, 0x54445a), Q, Q, 5, (.05, .2)); litter(130, (0xc06a34, 0x8a4028, 0xd8963c), Q, Q, 4, .10)
    if t == 3: base(mat(0x3a4688, 1, c2=0x262a60, sc=1.2), Q, Q, .10, 0); tufts(800, (0x2a5a98, 0x3c80b8, 0x4a48a8, 0x6a50c0), Q, Q, 5, None, .20, .03, True); rd = random.Random(4); [tiled(lambda x, y: crystal(x, y, .32, .11, (C1, C2, C3)[i % 3](), .5, i), rd.uniform(-4, 4), rd.uniform(-4, 4), Q, Q) for i in range(18)]
    if t == 4: base(LV('lvg', .85), Q, Q, .14, 0); pebbles(46, stone('bas4', 0x625258, 0x2a2228, 0x4e4448, 1.8), Q, Q, 5, (.06, .3)); litter(60, (0x7a7074, 0x8a8084), Q, Q, 4, .09)
    if t == 5: base(rockm('gg5', 0x5e4a68, 0x33263e, 0x5e4a68, 1.0), Q, Q, .16, 0); pebbles(40, stone('rk5', 0x6a5474, 0x2c2038, 0x5e4a6c, 1.6), Q, Q, 5, (.06, .28)); tufts(170, (0x5a3a5c, 0x7a3444, 0x3a2c4c), Q, Q, 5, None, .2, .03, True); litter(40, (0xd0bca8,), Q, Q, 4, .07)
    if t == 6: base(rockm('gg6', 0xc8d8ee, 0x9cb4d8, 0xf2f7ff, .8), Q, Q, .20, 0, .9); pebbles(7, rockm('sr6', 0x7a88a4, 0x3e4a68, 0xf4f8ff, 1.6), Q, Q, 5); tufts(60, (0x8aa0b8, 0xa8bcd0), Q, Q, 5, None, .16, .03, True)
    if t == 7: grid(lambda u, v: ((u - .5) * Q * 1.1, (v - .5) * Q * 1.1, .055 * math.sin(2 * PI * ((v - .5) * 1.1 * 14 + 1.1 * math.sin(2 * PI * (u - .5) * 1.1) + .5 * math.sin(4 * PI * (u - .5) * 1.1 + 2 * PI * (v - .5) * 1.1)))), mat(0xe8b870, 1, c2=0xd8a45e, sc=1.0, bump=.15), 200, 300); pebbles(12, rockm('rk7', 0xd08a5a, 0x8a5040, 0xecb070, 1.6), Q, Q, 5, (.05, .15)); tufts(26, (0xb09850, 0xd0b868), Q, Q, 5, None, .2, .05, True)
    if t == 8: base(mat(0x343a78, 1, c2=0x262a5c, sc=1.2), Q, Q, .10, 0); tufts(1300, (0x3c4a98, 0x5464b8, 0x2e3470, 0x7a88d8), Q, Q, 5, None, .22, .03, True); litter(70, (0xe0e4ff, 0xd0a0ff), Q, Q, 4, .06, e=1.0); pebbles(8, stone('rk8', 0x7078a8, 0x34365e, 0x5a6ab0, 1.6), Q, Q, 5)
def above(f, w, h):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; o.location = (0, 0, 30); o.rotation_euler = (0, 0, 0); c.ortho_scale = max(w, h); c.clip_end = 100; r = s.render; r.engine = 'CYCLES'; s.cycles.samples = 14; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; r.film_transparent = False; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = round(w * S) * 3, round(h * S) * 3; r.filepath = f; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); s.view_settings.view_transform = 'Standard'; [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    for t in map(int, [a for a in sys.argv[1:] if a.isdigit()]):
        for k, fn, w, h in (('r', road, W, H), ('b', bridge, W, H), ('g', ground, Q, Q)):
            T0 = time.time(); scene(); random.seed(3); fn(t); b = bpy.context.scene.world.node_tree.nodes['Background']; A = AMB[t]; b.inputs[0].default_value = hexc(A['sky']); b.inputs[1].default_value = .85
            for d, e, c, a in (((.7, .55, .62), 3.6, A['key'], .08), ((-.8, -.3, .5), .8, A['rim'], .2)): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = V3(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
            above(f'w/l/G{t}{k}.png', w, h); print('BITTI', t, k, round(time.time() - T0), flush=True)
