"""The nine lands: PROPS[th] = name: (build, width, height in metres), MARK = the two giants on the horizon, FAR = the last ridge, NEAR = the nearer row.
Far things are built in their own small scale: 4 pixels a unit (far, mark), 6 pixels a unit (near). FAR and NEAR repeat after w."""
import lands as L, math, random, numpy as np
from hero import *; from cliff import rockm, rg, fb
PI = math.pi
def lz(n): return lambda *a, **k: getattr(L, n)(*a, **k)
for n in 'em leaves bark trunk broad bare hang pine grass fern bush flowers shroom stone boulder bricks column arch ivy crystal cmat cluster flame skull ribs lanternp house gear drift spike balbal_ banner'.split(): globals()[n] = lz(n)
nr = np.random.default_rng
AMB = {   # sky = the light from above, key = the sun, rim = the light behind, gr = what the ground throws back
 0: dict(sky=0x7c98b0, key=0xffdf9c, rim=0xffb060, gr=0x4a5a34), 1: dict(sky=0x7a8aa0, key=0xe8f0a0, rim=0xb070e0, gr=0x3e4a30), 2: dict(sky=0x7a80c0, key=0xffc890, rim=0xff8a50, gr=0x4a4454),
 3: dict(sky=0x6a90d0, key=0xc8f0ff, rim=0xff70d8, gr=0x3a4070), 4: dict(sky=0x7a6a80, key=0xffb880, rim=0xff5a20, gr=0x5a2a1c, re=3.4), 5: dict(sky=0x6a5a98, key=0xffa890, rim=0xff3a40, gr=0x4a2038, re=3.2),
 6: dict(sky=0x90b4e8, key=0xfff0e0, rim=0xa0c8ff, gr=0xa0b8d8, ke=3.4), 7: dict(sky=0x90a0c8, key=0xffe0a0, rim=0xffa060, gr=0xb08850), 8: dict(sky=0x7078c8, key=0xd8dcff, rim=0xc080ff, gr=0x3a3c68)}
G0 = (0x2c4a2c, 0x44682c, 0x6e8c34, 0xa0ac44); GO = (0x7a3c1c, 0xb0601e, 0xdc8c28, 0xf4bc48); RD = (0x5a1c1c, 0x94302a, 0xc85030, 0xec8840)
mossy = lambda: stone('mossy', 0x8a8478, 0x46424a, 0x64803a); ruin_ = lambda: stone('ruin', 0xa89c88, 0x5a5254, 0x708a44, 1.6)
GR = lambda c: rockm('gr%x' % c, c, int(c), c)
# ---- pieces shared by several lands
def oak(h, r, cols, seed, **k): return lambda: broad(h, r, cols, seed, bark(0x6e4e3a, 0x2c1e20, 0x5a7038), **k)
def fallen(m, seed=3): sweep([(-1.5, .1, .32), (-.4, 0, .36), (.6, 0, .34), (1.5, -.1, .42)], [.34, .31, .29, .24], m, 14); lathe(-1.5, .1, .32, [(0, 0), (.24, 0), (.25, .03)], mat(0xb08a5c, .9, c2=0x6a4a30, sc=16), 20, (0, -PI / 2, 0)); [sweep([(x, 0, .5), (x + .15, -.1, .95), (x + .3, -.05, 1.15)], [.08, .05, .02], m, 6) for x in (-.6, .7)]; fern(.55, 9, (0x4a7030, 0x6c9038), 3)
def logshroom(): fallen(bark(0x6a4a38, 0x2e2022, 0x5a7a38)); [shroom(x, -.32, h, r, 0xd87038, spots=0xffe8c0, seed=i) for i, (x, h, r) in enumerate(((-.9, .55, .16), (-.62, .42, .11), (.25, .62, .18), (.5, .44, .12)))]
def rocks(m, w, seed, k=3, g=None):
    rd = random.Random(seed); [boulder((i - (k - 1) / 2) * w / k * 1.05 + rd.uniform(-.1, .1), rd.uniform(-.2, .3), w * .16 * rd.uniform(.6, 1), w / k * rd.uniform(.55, .8), m, (1, .8, rd.uniform(.75, 1.05)), seed + i) for i in range(k)]
    if g: grass(26, w * .22, w * .9, g, seed)
def ruinwall(m, w, h, seed, veg=None):
    rd = random.Random(seed); top = [h * (.35 + .65 * abs(fb((x * .55 + seed, seed, 0), 3)) * 1.6) for x in np.linspace(-w / 2, w / 2, 40)]; g = lambda x, z: z > np.interp(x, np.linspace(-w / 2, w / 2, 40), top) or (abs(x - w * .12) < .42 and .9 < z < 2.0); bricks(w, h, .55, m, seed, .75, .36, g); [boulder(rd.uniform(-w / 2, w / 2), -.6 - rd.random() * .3, .12, rd.uniform(.15, .32), m, seed=i + seed) for i in range(9)]
    if veg: ivy([(x, -.3, z) for x, z in [(rd.uniform(-w / 2, w / 2), rd.uniform(.2, h * .6)) for _ in range(14)]], veg, seed)
def archruin(m, w, h, seed, gone, veg=None, glow=None):
    hz = arch(w, h, .9, m, seed, gone); rd = random.Random(seed); [boulder(rd.uniform(-w * .7, w * .7), -.8, .14, rd.uniform(.18, .4), m, seed=i + seed) for i in range(7)]
    if veg: ivy([(s * (w / 2 + .3) + rd.uniform(-.25, .25), -.45, z) for s in (-1, 1) for z in np.linspace(.3, hz, 6)] + [(math.cos(a) * (w / 2 + .3), -.45, hz + .2 + math.sin(a) * (w / 2 + .3)) for a in np.linspace(.3, 1.5, 5)], veg, seed, 1100)
def cols3(m, seed, veg=None):
    column(-1.1, 0, .36, 3.9, m, True, 1); column(.35, .3, .36, 2.5, m, True, 2); o = lathe(1.6, -.3, .38, [(0, 0), (.36, 0), (.34, 1.4), (0, 1.4)], m, 22, (0, PI / 2 - .1, .3)); boulder(.9, -.9, .1, .28, m, seed=4)
    if veg: ivy([(-1.1, -.38, z) for z in np.linspace(.4, 2.6, 6)], veg, seed, 420); fern(.5, 9, veg, 2)
def stand(items):   # several builders side by side: (fn, x, scale)
    for fn, x, s in items:
        b = set(bpy.data.objects); fn(); r = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(r)
        for o in set(bpy.data.objects) - b:
            if o.parent is None and o is not r: o.parent = r
        r.location = (x, 0, 0); r.scale = (s, s, s)
def campfire():
    [sweep([(math.cos(a) * .5, math.sin(a) * .5, .05), (0, 0, .45)], [.07, .05], WOOD(0x5a3a28, 0x1c1214), 7) for a in np.linspace(0, 5.4, 6)]; [boulder(math.cos(a) * .72, math.sin(a) * .6, .08, .15, mossy(), seed=i) for i, a in enumerate(np.linspace(0, 5.6, 9))]; flame(0, 0, .1, 1.3)
def brazier(m, c=0xffa03a, c2=0xffe07a, h=1.5): lathe(0, 0, 0, [(.0, 0), (.34, 0), (.30, .12), (.12, .22), (.10, h * .62), (.18, h * .7), (.46, h * .88), (.50, h), (.42, h), (.3, h * .9), (0, h * .88)], m, 18); flame(0, 0, h * .92, 1.1, c, c2)
def stele(m, h, c, seed, glyph=True):   # a standing stone with a tamga cut in it
    boulder(0, 0, h * .46, h * .52, m, (.46, .26, 1.12), seed, .22, .8)
    if glyph: e = em('ru%x' % c, c, 2.6); y = -h * .150; [sweep([(a * h, y, b * h), (c_ * h, y, d * h)], [.028 * h] * 2, e, 6) for a, b, c_, d in ((0, .30, 0, .72), (0, .56, -.11, .72), (0, .56, .11, .72), (-.09, .38, .09, .38))]
def skullpile(m, n, seed, eye=None):
    rd = random.Random(seed); [skull(x, y, z, .42 * rd.uniform(.8, 1.1), m, rot=rd.uniform(-.7, .7), eye=eye if i % 3 == 0 else None) for i, (x, y, z) in enumerate([(-.6, 0, 0), (-.18, -.2, 0), (.28, -.1, 0), (.7, .1, 0), (-.36, 0, .38), (.08, .0, .40), (.5, .1, .36), (-.12, .05, .76), (.28, .05, .74)][:n])]
def hut(wall, roof, h=2.2, stilts=1.6, lit=0xffc060):
    w = WOOD(0x5a4434, 0x221818); [sweep([(x * 1.15, y, -.2), (x, y, stilts)], [.10, .08], w, 7) for x in (-1.2, -.3, .6, 1.3) for y in (-.7, .7)]; box(0, 0, stilts + .08, 3.4, 2.2, .16, w); [box(x, 0, stilts + h / 2 + .1, .24, 1.7, h * .98, wall, bev=.02) for x in np.linspace(-1.15, 1.15, 11)]; box(.25, -.88, stilts + .9, .7, .08, 1.3, mat(0x1a1216, .6)); box(-.7, -.88, stilts + 1.2, .5, .08, .5, em('hut', lit, 2.2)); rd = nr(4); B = Bag()
    for s in (-1, 1):
        for i in range(420): u, v = rd.random(), rd.random(); x = (u - .5) * 3.4; y = s * (1.35 * v + .02); z = stilts + h + 1.25 - 1.35 * v ** .9; B.add([(x - .09, y, z), (x + .09, y, z), (x + .07, y + s * .3, z - .34 + rd.normal() * .03), (x - .07, y + s * .3, z - .34)], [(0, 1, 2, 3)])
    B.done(roof); lamp(-.7, -1.4, stilts + 1.2, 26, lit, .1)
def tower(m, w, h, seed, roof=None, lit=None, lean=0, gone=.18):   # a square tower of brick, its top broken
    rd = random.Random(seed); g = lambda x, z: z > h * (1 - gone * (1 + 1.6 * fb((x * .7 + seed, seed, 1), 3))); bricks(w, h, w * .8, m, seed, .6, .3, g if not roof else None); [box(s * w * .42, -w * .42, h * .42, w * .18, .2, h * .84, m) for s in (-1, 1)]
    for z in (.32, .62): box(0, -w * .42, h * z, w * .22, .12, w * .42, em('tw%x' % lit, lit, 2) if lit else mat(0x140e16, .8), bev=.01); ball(0, -w * .42, h * z + w * .21, w * .11, em('tw%x' % lit, lit, 2) if lit else mat(0x140e16, .8), (1, .5, 1), 8)
    if roof: lathe(0, 0, h, [(w * .8, 0), (w * .5, w * .5), (w * .14, w * 1.4), (0, w * 1.7)], roof, 4, (0, 0, PI / 4))
# ---- 0 Harabe Ormanı: gold light through an old forest, the stones of a drowned kingdom
def p0():
    ro = lambda: stone('ruin0', 0xa89c88, 0x5a5254, 0x6a8a3c, 1.6)
    return {'t1': (oak(8.2, .34, G0, 1), 7.6, 9.4), 't2': (oak(7.4, .30, GO, 5, bend=-.1), 7.0, 8.6), 't3': (lambda: pine(9.6, 2), 5.6, 9.8), 't4': (lambda: hang(bare(6.4, .32, 7, bark(0x6a5648, 0x2a2024, 0x5a7a34)), 1.3, mat(0x6e8a3a, 1, c2=0x46602a, sc=3), nr(3), 4), 6.6, 7.0),
     'm1': (lambda: archruin(ro(), 2.8, 4.6, 3, (8, 9), (0x34562c, 0x4e7430, 0x7a9a3a)), 5.6, 5.0), 'm2': (lambda: cols3(ro(), 4, (0x34562c, 0x4e7430, 0x7a9a3a)), 4.4, 4.7), 'm3': (lambda: ruinwall(ro(), 4.4, 3.2, 6, (0x34562c, 0x4e7430, 0x7a9a3a)), 5.0, 3.4), 'm4': (lambda: bush(1.25, G0, 3, 2600, .16, 0xff5a3a), 3.4, 2.2), 'm5': (lambda: broad(4.2, .16, RD, 8, bark(), n=2600, s=.15), 4.0, 4.9), 'm6': (lambda: balbal_(1.9, stone('bb0', 0x9a9288, 0x504a52, 0x6a8a3c, 5)), 1.8, 2.4),
     's1': (lambda: grass(60, .95, 1.9, (0x44682c, 0x6e8c34, 0x2c4a2c, 0xa0ac44), 2), 2.4, 1.05), 's2': (lambda: fern(.95, 13, (0x3a6430, 0x5e8a34, 0x86a83e), 4), 2.6, 1.15), 's3': (lambda: flowers(15, .85, 1.7, 0xf4e8ff, 5), 2.2, 1.1), 's4': (lambda: [shroom(x, y, h, r, 0xd04a34, spots=0xfff0dc, seed=i, lean=l) for i, (x, y, h, r, l) in enumerate(((-.35, 0, .95, .42, -.1), (.25, -.1, .62, .30, .15), (.62, 0, .40, .19, .2)))], 1.8, 1.25), 's5': (lambda: rocks(mossy(), 2.2, 3, 3, (0x44682c, 0x6e8c34)), 2.8, 1.35), 's6': (logshroom, 3.8, 1.45), 'l1': (lambda: lanternp(2.7), 1.6, 3.0)}
def ridge(w, h, m, seed, amp=1.0, base=0, f=3, pw=1.0, d=0, nx=260):   # tiles after w: walked on a circle through the noise
    R = f / 2 / PI * 1.0
    def z(u): a = 2 * PI * u; return base + h * max(0, (.5 + amp * .62 * fb((math.cos(a) * R + seed, math.sin(a) * R, seed), 5))) ** pw
    def g(u, v): a = 2 * PI * u; k = rg((math.cos(a) * R * 3 + seed, math.sin(a) * R * 3, v * f * h / w * 3 + seed), 5); return ((u - .5) * w * 1.0, d - (1 - v) * h * .8 - h * .10 * k, z(u) * v + h * .04 * k * (1 - v) - 2 * (1 - v))
    grid(g, m, nx, 40); return z
def wrapat(w, it):   # (x, fn): built at x and once more on the other side of the seam
    for x, fn in it:
        for q in (x - w, x, x + w):
            if abs(q) < w * .75: b = set(bpy.data.objects); fn(); r = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(r); [setattr(o, 'parent', r) for o in set(bpy.data.objects) - b if o.parent is None and o is not r]; r.location.x = q
def at(fn, z=0, s=1, y=0):
    def f():
        b = set(bpy.data.objects); fn(); r = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(r); [setattr(o, 'parent', r) for o in set(bpy.data.objects) - b if o.parent is None and o is not r]; r.location = (0, y, z); r.scale = (s, s, s)
    return f
def wood_(w, n, h, cols, seed, zf=None, kind='broad', y=0):   # a far forest: many small crowns in one mesh a colour
    rd = nr(seed); B = [Bag() for _ in cols]
    for i in range(n):
        x = (rd.random() - .5) * w; H = h * rd.uniform(.55, 1.15); z0 = zf((x / w) + .5) - 1 if zf else 0
        for q in (x - w, x, x + w):
            if abs(q) > w * .54: continue
            r2 = np.random.default_rng(i)
            for j in range(70 if kind == 'broad' else 46):
                if kind == 'broad': c = r2.integers(0, 5); r2b = np.random.default_rng(i * 7 + c); cx, cz = r2b.normal() * H * .20, H * r2b.uniform(.45, .85); a = r2.normal(size=3); a /= np.linalg.norm(a); p = np.array((q + cx + a[0] * H * .20, y + a[1] * H * .2, z0 + cz + a[2] * H * .17)); s = H * .11; nn = a + (0, -.2, .4)
                elif kind == 'pine': t = r2.random() ** .8; R = H * .24 * (1 - t) + .02 * H; a_ = r2.uniform(0, 6.28); p = np.array((q + math.cos(a_) * R, y + math.sin(a_) * R, z0 + H * (.12 + .88 * t))); s = H * .10; nn = np.array((math.cos(a_), math.sin(a_), 1.0))
                f = V3(nn).normalized(); M = np.array(f.to_track_quat('Y', 'Z').to_matrix() @ Matrix.Rotation(r2.uniform(0, 6), 3, 'Y')); k = min(len(B) - 1, max(0, int((nn[2] * .25 + .4 + r2.normal() * .2) * len(B)))); B[k].add((L.LEAF * s * 2.2) @ M.T + p, [(0, 1, 2, 3)])
    [b.done(mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols) if b.n]
def worldtree(w):   # Ulu Kayın, over the ruins of its own temple
    rd = nr(2); m = bark(0x8a7058, 0x3e2c2c, 0x7a8a44); T = trunk(96, 6.6, m, rd, bend=.06, forks=9, reach=.46, z0=.40, up=.5, roots=9, gnarl=.03); C = [(p.x * 1.05, p.y, p.z, rd.uniform(9, 13.5)) for p, _ in T] + [(rd.normal() * 20, rd.normal() * 8, rd.uniform(64, 86), rd.uniform(10, 14)) for _ in range(12)]; leaves(C, 21000, 2.0, [mat(c, .9, c2=c, bump=0) for c in (0x6a3a1c, 0xa8641e, 0xd89430, 0xf8c858, 0xffe898)], rd); hang(T[::3], 13, em('blos', 0xffd070, .9), rd, 3, .35)
    r = stone('ruinm', 0xb0a08a, 0x5a5058, 0x6a8a3c, .3); [at(lambda: arch(9, 20 - i * 2, 4, r, i, (6, 7) if i % 2 else (), 2, 11), 0, 1, -8 + i)() for i in range(1)]
    for x, s, k in ((-38, 1.0, 1), (-25, .8, 2), (30, .95, 3), (43, .75, 4)):
        b = set(bpy.data.objects); arch(9, 21, 4, r, k, (4, 5, 6) if k == 2 else (8, 9) if k == 3 else (), 2, 11); q = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(q); [setattr(o, 'parent', q) for o in set(bpy.data.objects) - b if o.parent is None and o is not q]; q.location = (x, -6, -1); q.scale = (s, s, s)
    wood_(130, 60, 10, G0, 5, y=-14)
def aqueduct(w):
    r = stone('ruinq', 0xa89a88, 0x54485a, 0x6a8a3c, .22); m = rockm('cl0', 0x8a7c70, 0x46404e, 0x5a7a3a, .08); L.spike(-6, 10, 40, 34, m, 3, 0, .4)
    grid(lambda u, v: ((u - .5) * 128, 6 - (1 - v) * 14, (6 + 26 * math.exp(-((u - .42) / .22) ** 2) + 5 * fb((u * 5, 1, 0), 4)) * v), m, 160, 30)
    for i in range(7):
        if i == 4: continue
        b = set(bpy.data.objects); arch(11, 34, 5, r, i, (8, 9, 10) if i == 3 else (1, 2) if i == 5 else (), 2.4, 11); q = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(q); [setattr(o, 'parent', q) for o in set(bpy.data.objects) - b if o.parent is None and o is not q]; q.location = (-50 + i * 16, -8, 2); box(-50 + i * 16, -8, 37.5, 16.2 if i != 3 else 8, 6, 3, r)
    f = em('fall0', 0xbfe4ff, .5); [grid(lambda u, v, k=k: (-18 + k * 1.6 + u * 1.5 + .4 * math.sin(v * 9 + k), -11 - v * 1.5 + math.sin(u * 3) * .3, 36 - 30 * v ** .92 - (k % 3) * 1.4), f, 4, 30) for k in range(4)]; tower(r, 9, 58, 3, mat(0x5a6a70, .7, c2=0x34404a), 0xffc060); wood_(128, 90, 9, G0, 9, y=-16); wood_(128, 26, 9, GO, 10, y=-15)
def far0(w): z = ridge(w, 17, rockm('fr0', 0x6a7a5a, 0x3a4a44, 0x5a7a3e, .10), 2.3, 1.1, 2); wood_(w, 230, 6.5, (0x24402c, 0x36562e, 0x567434, 0x86943c), 3, lambda u: z(u) * .82, 'pine', -8)
def near0(w): z = ridge(w, 5, rockm('ne0', 0x5a6a3e, 0x2e3a2c, 0x5a7a3e, .2), 5.1, 1, 1); wood_(w, 90, 10.5, (0x20382a, 0x34562c, 0x587830, 0x94a040), 4, z, 'broad', -3); wood_(w, 34, 13, (0x1c3428, 0x2c4c34, 0x4c6c38), 8, z, 'pine', -2); r = stone('ruinn', 0xa89c88, 0x5a5254, 0x6a8a3c, .8); wrapat(w, [(-48, at(lambda: arch(4, 11, 1.6, r, 3, (7, 8), .9), 1, 1, -7)), (22, at(lambda: tower(r, 4, 15, 5), 1, 1, -7)), (66, at(lambda: arch(4, 9, 1.6, r, 5, (3, 4), .9), 1, 1, -7))])
# ---- 1 Zehirli Bataklık: sick green water, violet lights, moss over everything
MS = (0x2a3a28, 0x465a2c, 0x74843a, 0xa8b452)
def p1():
    bk = lambda: bark(0x5e5a48, 0x24242a, 0x6a8238); ms = lambda: mat(0x8a9a4a, 1, c2=0x4e602e, sc=3); vi = 0xb060f0
    def cyp(): T = trunk(8.6, .46, bk(), nr(3), forks=7, reach=.42, z0=.5, up=.25, roots=8); rd = nr(4); leaves([(p.x, p.y, p.z, rd.uniform(.7, 1.1)) for p, _ in T], 2600, .17, [mat(c, .9, c2=c, bump=0) for c in MS], rd, squash=.45); hang(T, 2.1, ms(), rd, 5, .06)
    def willow(): T = trunk(6.8, .40, bk(), nr(8), forks=8, reach=.5, z0=.55, up=.6); rd = nr(5); leaves([(p.x, p.y, p.z, rd.uniform(.6, .9)) for p, _ in T], 1500, .16, [mat(c, .9, c2=c, bump=0) for c in MS], rd, squash=.6); hang(T, 3.4, mat(0x748a3c, 1, c2=0x3e5230, sc=3), rd, 11, .07)
    def reeds(): grass(46, 1.6, 1.5, (0x5a7034, 0x8a9444, 0x3a4c2c), 5, .16, .035); [(sweep([(x, -.2, 0), (x * 1.1, -.2, h)], [.015, .012], mat(0x5a6a34), 5), sweep([(x * 1.1, -.2, h), (x * 1.12, -.2, h + .28)], [.05, .05], mat(0x6a3e24, .9), 7)) for x, h in ((-.5, 1.3), (-.15, 1.6), (.3, 1.45), (.55, 1.1))]
    def shr(): [shroom(x, y, h, r, c, 0xb8b0c8, 0xf0d8ff, e, i, l) for i, (x, y, h, r, c, e, l) in enumerate(((-.5, 0, 2.5, .95, vi, .9, -.05), (.65, -.2, 1.5, .62, 0x8a50d8, .7, .1), (.05, -.5, .7, .30, 0xd890ff, 1.3, .1)))]; lamp(0, -1, 1.6, 30, vi, .3)
    bone = lambda: mat(0xd8ccb0, .7, c2=0x8a7e68, sc=6)
    return {'t1': (cyp, 7.6, 8.8), 't2': (willow, 8.0, 7.6), 't3': (lambda: hang(bare(7.4, .36, 12, bk()), 1.4, ms(), nr(6), 5), 7.0, 7.8), 't4': (lambda: bare(5.6, .30, 21, bark(0x4e4450, 0x1c181e)), 6.0, 6.0),
     'm1': (lambda: hut(mat(0x6a5a40, .9, c2=0x3a3028, sc=5), mat(0x7a7a44, 1, c2=0x4a4c30, sc=5)), 4.8, 5.4), 'm2': (shr, 3.2, 3.2), 'm3': (lambda: skull(0, 0, .1, 1.9, bone(), [(.42, .1, .95), (.75, .15, 1.15), (1.0, .1, 1.5), (.98, 0, 1.9)], .35, em('eyes1', 0xc0ff60, 2)), 4.0, 3.9), 'm4': (lambda: bush(1.2, MS, 9, 2400, .16), 3.2, 2.0), 'm5': (lambda: ribs(5, 1.35, 2, bone(), -1.2, .62), 4.2, 2.8), 'm6': (lambda: ruinwall(stone('rw1', 0x7c8474, 0x3a3e44, 0x6a8238, 1.6), 3.8, 2.8, 9, (0x3a5030, 0x5e7434, 0x8a9a44)), 4.4, 3.0),
     's1': (reeds, 2.0, 1.95), 's2': (lambda: fern(.9, 12, (0x3a5430, 0x6a8034, 0x98a848), 6), 2.6, 1.1), 's3': (lambda: [shroom(x, y, h, r, 0x70e0a0, 0xc8d8c0, None, 1.4, i, l) for i, (x, y, h, r, l) in enumerate(((-.4, 0, .7, .28, -.2), (-.05, -.1, .95, .34, .1), (.35, 0, .55, .24, .2), (.62, -.1, .34, .15, .3)))], 1.7, 1.2), 's4': (lambda: flowers(12, .9, 1.6, 0xd080ff, 7, 0x4a6034, .7), 2.0, 1.15), 's5': (lambda: rocks(stone('rk1', 0x767c70, 0x343640, 0x70883a), 2.2, 6, 3, (0x5a7034, 0x8a9444)), 2.8, 1.35), 's6': (lambda: skullpile(bone(), 3, 2, em('eyes1', 0xc0ff60, 2)), 1.7, .75), 'l1': (lambda: lanternp(2.8, 0x90ff70), 1.6, 3.1)}
def beast1(w):   # the bones of a giant, half sunk
    b = mat(0xcfc6a8, .75, c2=0x7a7460, sc=.5, bump=.5); skull(-4, 0, -4, 38, b, [(.42, .1, .90), (.80, .15, 1.0), (1.12, .1, 1.35), (1.18, 0, 1.75), (1.02, -.05, 2.05)], .45, em('eyb', 0xb8ff58, 2.5))
    wood_(130, 70, 9, MS, 6, y=-24)
def shroomt(w): [shroom(x, y, h, r, c, 0xa8a0b8, 0xf0d8ff, e, i, l) for i, (x, y, h, r, c, e, l) in enumerate(((-18, 0, 78, 34, 0x9a50e0, .5, .04), (28, 6, 54, 24, 0x7a48c8, .45, .08), (48, 0, 30, 13, 0xb868f0, .6, .1), (-50, 4, 36, 15, 0x8a50d8, .5, -.1), (6, -8, 22, 9, 0xd890ff, .8, .1)))]; T = [(V3((x, -4 + random.uniform(-6, 6), 58 + (4 if x < 14 else -10))), 0) for x in range(-46, 48, 5)]; hang(T, 26, em('spore', 0xc890ff, .5), nr(2), 2, .3); at(lambda: hut(mat(0x6a5a40, .9, c2=0x3a3028, sc=5), mat(0x7a7a44, 1, c2=0x4a4c30, sc=5)), 0, 3.4, -20)(); wood_(130, 80, 8, MS, 7, y=-26)
def far1(w): z = ridge(w, 7, rockm('fr1', 0x5a644c, 0x343c40, 0x5a6e3a, .1), 3.3, 1, 1); wood_(w, 170, 11, (0x2a3830, 0x40502e, 0x687838, 0x8c9848), 3, z, 'broad', -6)
def near1(w): z = ridge(w, 3, rockm('ne1', 0x4e5838, 0x24302a, 0x5a6e3a, .2), 7.1, 1, 0); rd = nr(4); wrapat(w, [(x, at((lambda s: lambda: hang(bare(11 + s % 4, .5, s, bark(0x5a5648, 0x222228, 0x6a8238)), 2.6, mat(0x748a3c, 1, c2=0x3e5230, sc=1), nr(s), 5, .11))(s), 0, 1, -3)) for s, x in enumerate((-76, -50, -28, -4, 17, 44, 70))]); wood_(w, 60, 6, MS, 9, z, 'broad', -5)
# ---- 2 Saat Kulesi: copper roofs in violet dusk, lit windows, wheels as big as houses
def p2():
    W1 = lambda: mat(0x8a7484, .9, c2=0x5a4a64, sc=3, bump=.4); W2 = lambda: mat(0xb08a6a, .9, c2=0x7a5a54, sc=3, bump=.4); R1 = lambda: mat(0x9a5038, .8, c2=0x5a2a30, sc=6, bump=.5); R2 = lambda: mat(0x4a6a78, .8, c2=0x2a3a54, sc=6, bump=.5); BR = lambda: stone('br2', 0x9a6458, 0x4a3044, None, 1.6); cop = lambda: met('copper', 0xc87838, .35, 0x7a4024); iron = lambda: mat(0x34303e, .5, c2=0x201c28)
    def clockp(): sweep([(0, 0, 0), (0, 0, 3.4)], [.10, .07], iron(), 10); lathe(0, 0, 0, [(0, 0), (.32, 0), (.26, .2), (.12, .4), (0, .4)], iron(), 16); cyl(0, 0, 3.8, .52, .30, cop(), rot=(PI / 2, 0, 0), n=28); cyl(0, -.17, 3.8, .43, .06, em('dial', 0xffe8b0, 1.6), rot=(PI / 2, 0, 0), n=28); [box(math.sin(a) * .36, -.21, 3.8 + math.cos(a) * .36, .04, .03, .09, iron(), (0, a, 0), 0) for a in np.linspace(0, 2 * PI, 12, False)]; box(.07, -.22, 3.92, .05, .03, .30, iron(), (0, .5, 0), 0); box(-.09, -.22, 3.74, .05, .03, .26, iron(), (0, -2.2, 0), 0); lathe(0, 0, 4.26, [(.30, 0), (.1, .16), (.04, .4), (0, .5)], cop(), 14)
    def lampp(): sweep([(0, 0, 0), (0, 0, 3.0)], [.07, .05], iron(), 8); lathe(0, 0, 0, [(0, 0), (.24, 0), (.16, .22), (.08, .4), (0, .4)], iron(), 12); lathe(0, 0, 3.0, [(0, 0), (.13, 0), (.22, .46), (0, .46)], em('gas', 0xffd070, 3), 6); lathe(0, 0, 3.46, [(.27, 0), (.12, .16), (.03, .3), (0, .36)], iron(), 6); lamp(0, -.4, 3.2, 24, 0xffc060, .1); [sweep([(0, 0, 2.7), (s * .3, 0, 2.7)], [.02, .02], iron(), 5) for s in (-1, 1)]
    def fence(): [sweep([(x, 0, 0), (x, 0, 1.25)], [.03, .03], iron(), 6) or lathe(x, 0, 1.24, [(.05, 0), (.05, .06), (0, .22)], cop(), 6) for x in np.linspace(-1.4, 1.4, 10)]; [box(0, 0, z, 3.0, .05, .06, iron(), bev=0) for z in (.25, 1.08)]; [box(x, 0, .7, .22, .22, 1.4, BR()) or ball(x, 0, 1.52, .15, cop(), n=10) for x in (-1.55, 1.55)]
    def crates(): [box(x, y, z + s / 2, s, s, s, WOOD(0x8a5c38, 0x3e2620), (0, 0, r)) or [box(x + a * s * .5, y - s * .51, z + s / 2, .08, .06, s, WOOD(0x5a3a28, 0x241616), bev=0) for a in (-.9, .9)] for x, y, z, s, r in ((-.5, 0, 0, .9, .1), (.5, .1, 0, .8, -.2), (-.1, .1, .9, .7, .3))]; lathe(1.2, -.1, 0, [(0, 0), (.30, 0), (.38, .4), (.30, .8), (0, .8)], WOOD(0x7a4c30, 0x341e1c), 16); [lathe(1.2, -.1, z, [(.35, 0), (.385, .02), (.385, .08), (.35, .1)], iron(), 16) for z in (.12, .58)]
    return {'t1': (lambda: house(3.4, 6.6, 2.6, W1(), R1(), 1), 5.4, 9.9), 't2': (lambda: house(2.8, 5.4, 2.4, W2(), R2(), 5, lean=-.04), 4.8, 8.4), 't3': (lambda: (bricks(1.7, 9.0, 1.7, BR(), 3, .5, .26), box(0, 0, 9.1, 2.1, 2.1, .3, BR()), box(0, 0, 9.4, 1.8, 1.8, .3, BR())), 2.8, 9.8), 't4': (lambda: broad(7.2, .26, RD, 11, bark(0x5a4648, 0x241c28), n=4200), 6.6, 8.5),
     'm1': (lambda: (gear(-.6, 0, 1.55, 1.65, .4, cop()), gear(1.25, -.35, .95, .98, .35, met('brass', 0xd8a848, .35, 0x8a6024), 12), gear(.6, -.5, .3, .6, .3, met('steelg', 0x8a92a4, .4, 0x545c70), 10, .2)), 4.6, 3.4), 'm2': (clockp, 1.6, 4.9), 'm3': (fence, 3.6, 1.8), 'm4': (lambda: archruin(BR(), 2.6, 4.2, 5, (), (0x5a2a20, 0x8a4028, 0xc06a34)), 5.2, 4.5), 'm5': (crates, 3.0, 1.8), 'm6': (lambda: ruinwall(BR(), 4.0, 3.0, 12, (0x5a2a20, 0x8a4028, 0xc06a34)), 4.6, 3.2),
     's1': (lambda: grass(44, .8, 1.8, (0x5a5a58, 0x7a7454, 0x3e4450), 2), 2.3, .9), 's2': (lambda: bush(.75, (0x3a2a38, 0x6a3438, 0xa04c34, 0xd07a3c), 5, 1100, .12), 2.1, 1.3), 's3': (lambda: rocks(BR(), 2.0, 5, 3), 2.6, 1.2), 's4': (lambda: (gear(0, 0, .52, .62, .2, cop(), 12, PI / 2 - .3), sweep([(.6, -.2, .1), (1.1, .1, .16)], [.08, .08], iron(), 8)), 2.2, 1.25), 's5': (lambda: (lathe(0, 0, .02, [(.62, 0), (.60, .08), (.46, .34), (.38, .8), (.22, 1.02), (0, 1.08)], met('brass', 0xd8a848, .35, 0x8a6024), 26, (.0, .5, 0)),), 1.9, 1.35), 's6': (lambda: flowers(12, .7, 1.6, 0xffa860, 7, 0x5a5a4a), 2.0, .95), 'l1': (lampp, 1.0, 4.0)}
def clockt(w):
    st = stone('ct', 0x94788a, 0x4c3e5e, None, .12); cop = met('copper', 0xc87838, .35, 0x7a4024); tr = mat(0x6a5268, .9, c2=0x3a3048, sc=.3); lit = em('ctw', 0xffc060, 2)
    box(0, 0, 32, 20, 18, 64, st, bev=.3); [box(s * 10, -9, 34, 3, 3, 72, tr, bev=.2) for s in (-1, 1)]; [box(0, -9, z, 25, 3, 1.6, tr, bev=.2) for z in (8, 26, 44, 62)]; box(0, 0, 72, 25, 22, 18, st, bev=.3); cyl(0, -11.2, 72, 9.2, 1.4, cop, rot=(PI / 2, 0, 0), n=48); cyl(0, -12, 72, 7.9, 1, em('dial2', 0xffe6a8, 1.9), rot=(PI / 2, 0, 0), n=48); dk = mat(0x2a2030)
    [box(math.sin(a) * 6.6, -12.7, 72 + math.cos(a) * 6.6, .7 if i % 3 else 1.1, .4, 1.7, dk, (0, a, 0), 0) for i, a in enumerate(np.linspace(0, 2 * PI, 12, False))]; box(1.5, -12.8, 74.2, .9, .4, 5.6, dk, (0, .6, 0), 0); box(-1.6, -12.8, 71.4, .9, .4, 4, dk, (0, -1.9, 0), 0)
    lathe(0, 0, 81, [(19, 0), (17, 1.5), (10, 9), (4, 20), (1, 30), (0, 33)], mat(0x4a7078, .6, c2=0x2a3c56, sc=.4, bump=.4), 4, (0, 0, PI / 4)); [lathe(sx * 11, -8, 81, [(2.4, 0), (2.4, 4), (3, 4), (0, 12)], tr, 8) for sx in (-1, 1)]
    for x in (-5, 0, 5):
        for z in (15, 34, 52): box(x, -9.2, z, 2.2, .6, 5.4, lit if (x + z) % 4 else mat(0x1c182c), bev=.05)
    gear(-19, -4, 20, 15, 4, cop, 20, PI / 2, .3); gear(23, -6, 14, 12, 4, met('brass', 0xd8a848, .35, 0x8a6024), 18); gear(38, -2, 7, 8, 3, cop, 14)
    for i, x in enumerate((-54, -40, 36, 52)): at(lambda i=i: house(3.2, 6, 2.6, mat((0x8a7484, 0xa8826a)[i % 2], .9, c2=0x5a4a64, sc=3), mat((0x9a5038, 0x4a6a78)[i % 2], .8, c2=0x4a2a30, sc=6), i), 0, 2.9 - .3 * (i % 2), -14)() or None
    for i, o in enumerate([o for o in bpy.data.objects if o.type == 'EMPTY' and o.name.startswith('g')]): o.location.x = (-54, -40, 38, 53)[i % 4]
def plume(x, y, z, sd):   # one body of smoke, torn by the wind, thinning at its end
    r = random.Random(sd + 3); P = []
    for j in range(30):
        t = j / 29; w = 1.3 + 3.6 * t ** .8 * (1 - .55 * max(0, t - .7) / .3); P.append((x + 17 * t ** 1.7 + r.uniform(-1, 1) * w * .55, y + r.uniform(-1, 1), z + 21 * t ** .8 + r.uniform(-1, 1) * w * .4, w * r.uniform(.55, .95)))
    def f(bm):
        for a, b, c, R in P: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=R, matrix=Matrix.Translation((a, b, c)) @ Matrix.Scale(1.25, 4, (1, 0, 0)))
    o = obj(mesh(f), mat(0x6e5c7c, 1, c2=0x9a80a0, sc=.12, bump=0)); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .32; m.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .8; q.iterations = 5; return o
def works2(w):   # great chimneys and a half-buried wheel
    BR = stone('br2f', 0x9a6458, 0x4a3044, None, .3); cop = met('copper', 0xc87838, .35, 0x7a4024); gear(-22, 4, 34, 36, 7, cop, 28, PI / 2, .12); gear(26, 8, 18, 22, 6, met('brass', 0xd8a848, .35, 0x8a6024), 22)
    for i, (x, h) in enumerate(((8, 74), (18, 60), (44, 82), (55, 52))): lathe(x, -2, 0, [(3.8, 0), (2.6, h * .92), (3.3, h * .94), (3.3, h), (2.2, h), (2.2, h - 2)], BR, 18); plume(x, -2, h, i)
    for i, x in enumerate((-56, -38, -18, 2, 24, 44)): at(lambda i=i: house(3.2, 5, 2.6, mat((0x8a7484, 0xa8826a)[i % 2], .9, c2=0x5a4a64, sc=3), mat((0x9a5038, 0x4a6a78)[i % 2], .8, c2=0x4a2a30, sc=6), i + 7), 0, 2.4, -20)()
    for i, o in enumerate(sorted([o for o in bpy.data.objects if o.type == 'EMPTY' and o.name.startswith('g')], key=lambda o: o.name)): o.location.x = (-56, -38, -18, 2, 24, 44)[i % 6]
def city(w, n, s, seed, hs, y=0, zz=0):
    rd = random.Random(seed); wl = [mat(0x7a6480, .9, c2=0x54466a, sc=.6), mat(0x9a7464, .9, c2=0x604858, sc=.6)]; rf = [mat(0x8a4838, .8, c2=0x542c38, sc=1), mat(0x46606e, .8, c2=0x2a3a54, sc=1)]; lit = em('cwin', 0xffbe5c, 1.8); it = []
    def one(b, h, k, sd):
        def f():
            box(0, y, h / 2 + zz, b, b, h, wl[k % 2], bev=.05); r = random.Random(sd)
            if sd % 3: me = bpy.data.meshes.new('rf'); B = b * .62; me.from_pydata([(-B, y - B, h), (B, y - B, h), (B, y + B, h), (-B, y + B, h), (-B * .1, y, h + b * (1.6 if sd % 4 == 0 else .8)), (B * .1, y, h + b * (1.6 if sd % 4 == 0 else .8))], [], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)]); obj(me, rf[sd % 2], (0, 0, zz))
            else: [box(q * b * .4, y - b * .45, h + b * .12 + zz, b * .16, b * .1, b * .24, wl[k % 2], bev=0) for q in (-1, -.33, .33, 1)]
            for j in range(int(h / (s * .42))):
                for q in (-.28, 0, .28):
                    if r.random() < .34: box(q * b, y - b / 2, (j + .6) * s * .42 + zz, b * .12, .1, s * .2, lit, bev=0)
        return f
    for i in range(n): b = s * rd.uniform(.7, 1.3); it.append(((i + rd.uniform(-.3, .3)) / n * w - w / 2, one(b, s * rd.uniform(*hs), i, rd.randrange(99))))
    wrapat(w, it)
def far2(w): ridge(w, 8, rockm('fr2', 0x6a5a78, 0x403858, 0x6a5a78, .1), 1.3, 1, 0); city(w, 44, 6, 3, (1.2, 4.2), -6)
def near2(w): city(w, 19, 7.4, 8, (.8, 1.75), -2); wood_(w, 26, 6, (0x3a2434, 0x6a3034, 0xa04a34, 0xd0783c), 3, None, 'broad', -9)
# ---- 3 Kristal Çekirdek: blue night that glows from inside, rose light in the stones
C1 = lambda: cmat('teal', 0x8ff4ff, 0x1a6ab0, .55); C2 = lambda: cmat('rose', 0xffb0f0, 0x8a2ab0, .55); C3 = lambda: cmat('viol', 0xc8b8ff, 0x3a34a8, .5); DR = lambda: stone('dr3', 0x5a6098, 0x2a2858, 0x4a78b0, 1.6)
def p3():
    def tree(cols, sd, glow): T = trunk(6.8, .30, bark(0x6a6a9a, 0x2a2850), nr(sd), forks=6, reach=.5); rd = nr(sd + 1); leaves([(p.x, p.y, p.z, rd.uniform(.7, 1.1)) for p, _ in T], 3600, .19, [mat(cols[0], .5, c2=cols[0], bump=0), mat(cols[1], .5, c2=cols[1], bump=0), em('lf%x' % cols[2], cols[2], .6), em('lf%x' % cols[3], cols[3], .9)], rd)
    def isle(): 
        def f(u, v): a = 2 * PI * u; k = v; R = (1.7 if k > .8 else 1.7 * (k / .8) ** .7 + .05) * (1 - .9 * max(0, k - .8) / .2) * (1 + .25 * rg((math.cos(a) * 1.2, math.sin(a) * 1.2, k * 2), 4) - .2); return (math.cos(a) * R, math.sin(a) * R, 2.2 + 2.3 * min(k, .8) / .8 + (.2 * (k - .8) / .2 if k > .8 else 0))
        grid(f, DR(), 70, 50); stand([(lambda: cluster(5, 1.9, .28, C1(), 4, .7), 0, 1)]); o = [q for q in bpy.data.objects if q.name.startswith('g')][-1]; o.location.z = 4.5; [crystal(x, 0, 1.0, .16, C2(), PI - .1, 0, z=3.1) for x in (-.4, .3)]
    return {'t1': (lambda: tree((0x2a4a90, 0x3a80c0, 0x60d0f0, 0xb8f8ff), 3, 0), 7.0, 8.6), 't2': (lambda: tree((0x5a2a80, 0x9a3cb0, 0xe070e0, 0xffc0f4), 9, 0), 7.0, 8.6), 't3': (lambda: cluster(9, 8.6, .75, C1(), 3, 2.0, .5), 6.4, 8.8), 't4': (lambda: cluster(8, 7.0, .66, C2(), 8, 1.8, .5), 6.0, 7.2),
     'm1': (isle, 4.2, 6.7), 'm2': (lambda: cluster(8, 3.2, .34, C3(), 5, 1.2), 4.2, 3.4), 'm3': (lambda: (archruin(DR(), 2.8, 4.5, 7, (6, 7)), cluster(4, 1.5, .18, C1(), 2, 2.2)), 5.6, 4.8), 'm4': (lambda: (rocks(DR(), 2.8, 6, 3), cluster(4, 1.7, .2, C2(), 6, .9)), 3.6, 1.95), 'm5': (lambda: cluster(7, 2.4, .28, C1(), 9, 1.0), 3.4, 2.6), 'm6': (lambda: stele(DR(), 3.2, 0x80f0ff, 4), 2.4, 3.4),
     's1': (lambda: grass(44, .95, 1.7, (0x2a5a98, 0x46a0c8, 0x5a4ab0), 3), 2.2, 1.05), 's2': (lambda: cluster(6, .95, .13, C2(), 3, .7), 2.0, 1.05), 's3': (lambda: [shroom(x, y, h, r, c, 0x9aa8e0, None, 1.3, i, l) for i, (x, y, h, r, c, l) in enumerate(((-.4, 0, .8, .32, 0x60e0ff, -.2), (.1, -.1, 1.05, .38, 0xf080f0, .1), (.55, 0, .5, .22, 0x60e0ff, .2)))], 1.8, 1.4), 's4': (lambda: flowers(13, .85, 1.6, 0xa0f8ff, 5, 0x3a5a9a, 1.0), 2.0, 1.1), 's5': (lambda: rocks(DR(), 2.0, 8, 3, (0x2a5a98, 0x46a0c8)), 2.6, 1.2), 's6': (lambda: cluster(5, .8, .12, C1(), 11, .6), 1.8, .9), 'l1': (lambda: lanternp(2.7, 0x80f0ff, mat(0x4a4a7a, .7, c2=0x24224a)), 1.6, 3.0)}
def core3(w):
    m = rockm('mk3', 0x5a5c94, 0x2c2a5c, 0x4a70a8, .1); rd = random.Random(3); spike(0, 8, 52, 38, m, 2); c1, c2, c3 = C1(), C2(), C3()
    for i in range(26): x = rd.uniform(-1, 1); crystal(x * 40, rd.uniform(-8, 6), (96 - 62 * abs(x) ** .7) * rd.uniform(.55, 1), rd.uniform(3, 6.5) * (1.3 - abs(x)), (c1, c1, c3, c2)[i % 4], abs(x) * .7, 0 if x > 0 else PI, z=-4)
    crystal(0, -10, 100, 9.5, cmat('core', 0xf4ffff, 0x3ab0f0, 1.1), .03)
def isles3(w):
    m = rockm('mi3', 0x5a5c94, 0x2c2a5c, 0x4a80b0, .16); rd = random.Random(6)
    for i, (x, z, r) in enumerate(((-26, 58, 22), (24, 38, 17), (48, 70, 10), (-54, 34, 9), (6, 82, 8))):
        def f(u, v): a = 2 * PI * u; R = r * ((min(v, .8) / .8) ** .62 + .02) * (1 - max(0, v - .8) / .2) * (.8 + .3 * rg((math.cos(a) * 1.3 + i, math.sin(a) * 1.3, v * 2.4), 5)); return (x + math.cos(a) * R, math.sin(a) * R, z - r * 1.35 + r * 1.35 * min(v, .8) / .8 + r * .10 * max(0, v - .8) / .2)
        grid(f, m, 90, 70)
        for k in range(int(3 + r / 4)): q = rd.uniform(-.6, .6); crystal(x + q * r, rd.uniform(-.3, .2) * r, r * rd.uniform(.5, 1.25) * (1 - abs(q)), r * .10, (C1, C2, C3)[k % 3](), abs(q) * .6, 0 if q > 0 else PI, z=z)
        [crystal(x + q * r, 0, r * .55, r * .06, C2(), PI, 0, z=z - r * .75) for q in (-.3, .15)]
    f = em('fall3', 0xa0f0ff, .8); [grid(lambda u, v, k=k: (-30 + k * 1.3 + u * 1.2, -16 - v * 2, 56 - 50 * v), f, 3, 20) for k in range(3)]; near3(130)
def far3(w): ridge(w, 20, rockm('fr3', 0x4a4e88, 0x2a2a60, 0x4668a0, .12), 4.3, 1.4, 0, 5, 1.3); rd = random.Random(2); wrapat(w, [(rd.uniform(-.5, .5) * w, (lambda h, c, t: lambda: crystal(0, -9, h, h * .13, c(), t, 0))(rd.uniform(8, 26), (C1, C2, C3)[i % 3], rd.uniform(-.4, .4))) for i in range(34)])
def near3(w): ridge(w, 5, rockm('ne3', 0x46487c, 0x22224c, 0x4668a0, .25), 6.3, 1.2, 0, 6); rd = random.Random(4); wrapat(w, [(rd.uniform(-.5, .5) * w, (lambda s, c: lambda: at(lambda: cluster(6, 9, .9, c(), s, 3, .6), 0, 1, -5)())(i, (C1, C3, C2)[i % 3])) for i in range(13)]); wood_(w, 34, 7, (0x24305c, 0x3a4c98, 0x7a4cb8, 0x60b0e0), 6, None, 'broad', -3)
# ---- 4 Kül Dağı: black stone, embers under the skin
LV = lambda n='lv', s=1.6, k=.60: lavam(n, s, k)
def lavam(name, sc, k):
    if name in MATS: return MATS[name]
    m = rockm(name, 0x54464a, 0x241c24, 0x4a4046, sc); N, Lk = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = sc * .9; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc * 1.5; mx = N.new('ShaderNodeMixRGB'); mx.inputs[0].default_value = .18; Lk.new(g.outputs['Position'], n.inputs[0]); Lk.new(g.outputs['Position'], mx.inputs[1]); Lk.new(n.outputs[1], mx.inputs[2]); Lk.new(mx.outputs[0], v.inputs[0])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .0; e[0].color = hexc(0xffd060); e[1].position = .075; e[1].color = (0, 0, 0, 1); q = e.new(.03); q.color = hexc(0xff5a14); Lk.new(v.outputs[0], r.inputs[0]); Lk.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.4; return m
def p4():
    bs = lambda: stone('bas4', 0x625258, 0x2a2228, 0x4e4448, 1.8); cb = lambda: bark(0x3e3034, 0x120e12)
    def burnt(sd, h): T = bare(h, .32, sd, cb()); e = em('emb', 0xff6a20, 2.2); rd = nr(sd); [ball(p.x + rd.normal() * .1, p.y - .1, p.z + rd.normal() * .1, .05, e, n=5) for p, _ in T for _ in range(3)]; sweep([(.05, -.33, .3), (.10, -.34, 1.0), (.04, -.32, 1.7), (.12, -.30, 2.3)], [.05, .07, .05, .01], e, 6)
    def basalt(): rd = random.Random(3); [cyl(x, y, h / 2, .38, h, bs(), n=6, rot=(0, 0, .2), smooth=False) for x, y, h in [(i * .66 - 2.0 + (j % 2) * .33, j * .56 - .5, max(.6, 6.2 - abs(i - 2.6) * 1.5 + rd.uniform(-.8, .8) - (1 - j) * .8)) for i in range(7) for j in range(3)]]
    return {'t1': (lambda: burnt(4, 7.4), 7.4, 7.8), 't2': (basalt, 5.4, 6.9), 't3': (lambda: spike(0, 0, 7.6, 1.5, LV(), 4, .10), 4.6, 7.9), 't4': (lambda: burnt(15, 6.0), 6.4, 6.4),
     'm1': (lambda: [spike(x, y, h, r, stone('obs', 0x4a4058, 0x17121c, 0x5a4c60, 1.5), i, l, .2) for i, (x, y, h, r, l) in enumerate(((-.7, 0, 3.6, .5, -.15), (.2, .2, 4.4, .6, .06), (1.0, -.1, 2.6, .42, .22)))], 4.2, 4.6), 'm2': (lambda: rocks(LV(), 3.0, 4, 3), 3.8, 1.9), 'm3': (lambda: ribs(5, 1.35, 2, mat(0x8a7a70, .8, c2=0x3a2c2c, sc=6), -1.2, .62), 4.2, 2.8), 'm4': (lambda: (lathe(0, 0, 0, [(1.35, 0), (.9, .5), (.55, 1.1), (.42, 1.35), (.30, 1.2), (.2, .9), (0, .85)], LV(), 40), flame(0, 0, 1.0, 1.5, 0xff7a24, 0xffd060)), 3.0, 2.5), 'm5': (lambda: ruinwall(bs(), 4.0, 3.0, 8), 4.6, 3.2), 'm6': (lambda: brazier(mat(0x3a3034, .5, c2=0x201a1e)), 1.4, 2.6),
     's1': (lambda: grass(40, .85, 1.7, (0x4a3a3c, 0x7a4a34, 0xb0602c), 2), 2.2, .95), 's2': (lambda: rocks(LV('lvs', 2.4), 1.9, 7, 3), 2.5, 1.15), 's3': (lambda: rocks(bs(), 2.0, 9, 3), 2.6, 1.2), 's4': (lambda: skullpile(mat(0xb0a090, .8, c2=0x5a4a48, sc=6), 4, 2, em('eye4', 0xff6a20, 3)), 1.9, 1.0), 's5': (lambda: flowers(11, .8, 1.5, 0xff8a30, 5, 0x3a2c2c, 1.4), 1.9, 1.05), 's6': (lambda: drift(2.2, .5, stone('ash', 0x7a7074, 0x4a4248, 0x8a8084), 3), 2.6, .7), 'l1': (lambda: lanternp(2.7, 0xff8a30, cb()), 1.6, 3.0)}
def volcano(w):
    m = LV('lvm', .06); k = rockm('vol', 0x5a4a50, 0x2a2028, 0x54484c, .06); H = 76
    def f(u, v): a = 2 * PI * u; r = 7.5 + 56 * (1 - v) ** 1.7; g_ = rg((math.cos(a) * 3, math.sin(a) * 3, v * 1.4), 6); R = r * (1 + .22 * (g_ - .8) * (1 - v * .4)); return (math.cos(a) * R, math.sin(a) * R * .8 + 10, H * v * (1 - .05 * abs(fb((math.cos(a) * 2, math.sin(a) * 2, 3), 3)) * (v > .96)))
    grid(f, k, 260, 120); e = em('lav', 0xff6a1c, 2.8); e2 = em('lav2', 0xffd060, 3.6); rd = random.Random(4)
    for i, (a0, l) in enumerate(((-1.6, 1), (-1.15, .8), (-2.1, .9), (-1.4, .55), (-1.85, .6))):
        P = []; a = a0
        for j in range(26): v = 1 - j / 25 * .96 * l; a += rd.uniform(-.055, .055); q = V3(f((a / 2 / PI) % 1, v)); P.append(q + V3((math.cos(a), math.sin(a), .4)) * 1.0)
        sweep(P, [(1.5 - .5 * j / 25) * (1.15 if i == 0 else .8) for j in range(26)], e, 7, flat=.6); sweep([p + V3((0, -.8, .3)) for p in P], [.5 * (1.15 if i == 0 else .8)] * 26, e2, 6)
    lathe(0, 10, H - 3, [(0, 1), (7.4, 3.5)], e2, 40)
    for i in range(40): t = rd.random(); a = rd.uniform(-1, 1); ball(a * 14 * t + a * 4, 8, H + 22 * t * (1 - abs(a) * .5), .7 * (1.2 - t), e2 if i % 3 else e, n=5)
    s = mat(0x5a4650, 1, c2=0x32262e, sc=.16, bump=.6); g2 = mat(0xb05030, 1, c2=0x5a3034, sc=.16, bump=.5)
    for i in range(46): t = (i / 46) ** .8; r = 4 + 15 * t; a = rd.uniform(-1, 1); o = boulder(a * r * .9 + 14 * t * t, 12 + rd.uniform(-4, 4), H + 2 + 40 * t, r * .42, g2 if i < 9 else s, seed=i, k=.5, sharp=1.2)
def fort4(w):
    m = rockm('f4', 0x5e4e56, 0x2a2028, 0x52464c, .1); bk = stone('f4b', 0x6a585e, 0x2e242c, None, .3); spike(0, 14, 40, 60, m, 6, 0, .5); lit = 0xff7a24
    for x, h, s in ((0, 66, 15), (-20, 46, 11), (20, 50, 11), (-36, 30, 9), (36, 28, 9)): box(x, 0, 14 + h / 2, s, s, h, bk, bev=.3); [box(x + q * s * .36, -s * .5, 14 + h + 1.6, s * .2, 2, 3.6, bk, bev=.1) for q in (-1.2, -.4, .4, 1.2)]; [spike(x + q * s * .5, 0, 15, 1.6, bk, 3, q * .1, .1) for q in (-1, 1)]; [setattr(o, 'location', (0, 0, 14 + h)) for o in bpy.context.scene.collection.objects[-2:]]; [box(x + q * s * .22, -s * .5, 14 + z, s * .10, .8, 4.5, em('f4w', lit, 3), bev=.05) for z in np.arange(8, h - 4, 11) for q in (-1, 1)]
    box(0, -9, 28, 13, 3, 24, bk, bev=.3); box(0, -10.7, 24, 7, .6, 15, em('f4g', 0xff5a14, 2.6), bev=.1); [box(x, -11.2, 24, .7, .6, 15, mat(0x1c1418), bev=0) for x in (-2, 0, 2)]; ridge(128, 9, LV('lvf', .12), 3.3, 1, 0, 4, 1, -20)
def far4(w): ridge(w, 24, rockm('fr4', 0x5a4850, 0x33272f, 0x54464c, .1), 5.7, 1.6, 0, 6, 1.3); ridge(w, 10, LV('lvr', .16), 8.7, 1.5, 0, 7, 1, -12)
def near4(w): ridge(w, 4.5, LV('lvn', .34), 6.9, 1.2, .5, 6); wrapat(w, [(x, at((lambda s: lambda: bare(9 + s % 3 * 1.5, .42, s + 30, bark(0x3a2e32, 0x141014)))(s), 1, 1, -3)) for s, x in enumerate((-72, -44, -15, 12, 38, 68))] + [(x, (lambda s: lambda: spike(0, -2, 8 + s % 3 * 2, 1.6, rockm('sp4', 0x54464a, 0x241c24, 0x4a4046, .6), s, .1))(s)) for s, x in enumerate((-60, -31, -2, 25, 52))])
# ---- 5 Erlik'in Yeraltı: no sky; iron, bone and red fire
def p5():
    rk = lambda: stone('rk5', 0x6a5474, 0x2c2038, 0x5e4a6c, 1.6); bn = lambda: mat(0xd0bca8, .75, c2=0x7a6464, sc=6); ir = lambda: met('iron5', 0x5a5468, .45, 0x2a2434); fr = lambda: em('eye5', 0xff3a30, 3)
    def stal(): [spike(x, y, h, r, rk(), i, l, .3) for i, (x, y, h, r, l) in enumerate(((0, 0, 9.4, 1.5, .02), (-1.5, -.3, 5.0, .85, -.05), (1.6, .1, 3.8, .75, .06)))]
    def pil(): column(0, 0, .62, 6.6, rk(), False, 3, 8); [skull(0, -.62, z, .62, bn(), eye=fr() if i % 2 else None) for i, z in enumerate((1.6, 3.0, 4.4, 5.8))]; [sweep([(-.72, -.1, z), (0, -.74, z - .14), (.72, -.1, z)], [.06] * 3, ir(), 6) for z in (1.4, 2.8, 4.2, 5.6)]
    def bonetree(): T = trunk(6.6, .30, bn(), nr(6), forks=7, reach=.5, gnarl=.1); [skull(p.x, p.y, p.z - .5, .34, bn(), eye=fr()) for p, _ in T[1:9:2]]; [sweep([(p.x, p.y, p.z), (p.x, p.y, p.z - .3)], [.015] * 2, ir(), 4) for p, _ in T[1:9:2]]
    def post(): [box(0, 0, .3, 1.3, 1.1, .6, rk()), sweep([(0, 0, .5), (0, 0, 4.0)], [.30, .24], ir(), 8)]; skull(0, -.1, 3.6, 1.0, bn(), [(.40, .1, .95), (.80, .1, 1.1), (1.05, 0, 1.6), (.95, -.1, 2.1)], 0, fr()); [sweep([(-.3 - .02 * i, -.2, 3.3 - i * .16), (.3, -.26, 3.2 - i * .16)], [.04, .04], ir(), 5) for i in range(5)]
    def tomb(): boulder(0, 0, .95, 1.0, rk(), (.72, .24, 1.05), 3, .2); [sweep([(a, -.27, b), (c, -.27, d)], [.045] * 2, em('t5', 0xff4a30, 2.2), 5) for a, b, c, d in ((0, .6, 0, 1.5), (-.3, 1.2, .3, 1.2), (-.2, .8, .2, .8))]; skull(.75, -.3, 0, .4, bn())
    def candles(): [lathe(x, y, 0, [(.10, 0), (.08, h), (0, h)], mat(0xe0d0b8, .6, c2=0xa89078), 10) or flame(x, y, h, .34, 0xff6a30, 0xffe08a) for x, y, h in ((-.45, 0, .5), (-.2, -.2, .75), (.05, .1, 1.0), (.3, -.1, .6), (.52, 0, .36))]
    C5 = lambda: cmat('blood', 0xff7a70, 0x7a1030, .6)
    return {'t1': (stal, 6.0, 9.7), 't2': (pil, 2.8, 7.7), 't3': (bonetree, 7.0, 7.0), 't4': (lambda: cluster(8, 6.6, .60, C5(), 4, 1.7, .5), 5.6, 6.8), 'm1': (post, 3.2, 6.0), 'm2': (tomb, 2.6, 2.2), 'm3': (lambda: archruin(rk(), 2.8, 4.6, 7, (3,)), 5.6, 4.9), 'm4': (lambda: ribs(5, 1.5, 2, bn(), -1.2, .62), 4.4, 3.0), 'm5': (lambda: brazier(ir(), 0xff4a30, 0xffb060, 1.7), 1.5, 2.8), 'm6': (lambda: [spike(x, y, h, r, rk(), i + 5, l, .3) for i, (x, y, h, r, l) in enumerate(((-.8, 0, 3.0, .6, -.1), (.2, .1, 3.9, .7, .05), (1.1, -.1, 2.1, .5, .12)))], 4.0, 4.1),
     's1': (lambda: skullpile(bn(), 9, 4, fr()), 2.2, 1.35), 's2': (candles, 1.6, 1.4), 's3': (lambda: rocks(rk(), 2.0, 5, 3), 2.6, 1.2), 's4': (lambda: cluster(6, 1.1, .14, C5(), 3, .7), 2.0, 1.2), 's5': (lambda: grass(36, .85, 1.6, (0x5a3a5c, 0x8a3a48, 0x3a2c4c), 4), 2.1, .95), 's6': (lambda: (sweep([(-1.1, 0, 0), (-.6, -.1, .4), (0, 0, .15), (.6, -.1, .45), (1.1, 0, .05)], [.10] * 5, ir(), 8), rocks(rk(), 1.2, 8, 2)), 2.6, .8), 'l1': (lambda: lanternp(2.8, 0xff5a40, mat(0x4a3c4c, .7, c2=0x241c2c)), 1.6, 3.1)}
def palace5(w):   # Erlik's hall of black iron under a crown of horns
    rk = stone('pk5', 0x5e4868, 0x281c34, 0x54406a, .14); ir = met('iron5', 0x5a5468, .45, 0x2a2434); fr = em('win5', 0xff4a30, 3); bn = mat(0xc8b4a4, .75, c2=0x6a5458, sc=.4)
    for x, h, s in ((0, 58, 26), (-24, 42, 13), (24, 42, 13), (-42, 28, 11), (42, 28, 11)): lathe(x, 0, 0, [(s * .62, 0), (s * .5, h * .7), (s * .56, h * .74), (s * .5, h), (0, h)], rk, 8, (0, 0, PI / 8)); [box(x + q * s * .22, -s * .48, z, s * .07 + .5, 1.2, 5.5, fr, bev=.05) for z in np.arange(14, h - 6, 12) for q in (-1, 0, 1)]; [at((lambda h=h, s=s, xq=x + q * s * .46: lambda: spike(xq, 0, h * .46 + 6, s * .13, ir, 4, 0, .1))(), h - 2, 1, -2)() for q in (-1, 0, 1)]
    skull(0, -10, 32, 27, bn, [(.42, .1, .95), (.95, .1, 1.05), (1.45, 0, 1.45), (1.62, -.05, 2.0), (1.40, -.1, 2.5)], 0, em('ey5', 0xff3020, 4)); box(0, -15, 12, 14, 4, 24, em('gate5', 0xff5030, 2.4), bev=1); [box(x, -17.4, 12, 1, 1, 24, ir, bev=0) for x in np.arange(-6, 7, 3)]; ridge(128, 10, rockm('pr5', 0x5a4666, 0x281c34, 0x54406a, .14), 2.3, 1.4, 0, 6, 1, -20)
def chain5(w):   # a bound giant of stone
    rk = rockm('cg5', 0x6e5876, 0x30223c, 0x5e4a6c, .09); ir = met('iron5', 0x5a5468, .45, 0x2a2434); boulder(0, 0, 30, 30, rk, (1.05, .6, 1.0), 3, .35); boulder(0, -8, 62, 15, rk, (.9, .8, 1.05), 5, .3); [boulder(s * 27, -4, 46, 14, rk, (1, .8, .9), 7 + s, .4) for s in (-1, 1)]; [sweep([(s * 30, -4, 44), (s * 42, -10, 26), (s * 32, -18, 6)], [9, 7.5, 7], rk, 12) for s in (-1, 1)]; [ball(s * 5.4, -19.5, 64, 2.3, em('ey5', 0xff3020, 4), n=8) for s in (-1, 1)]
    for s in (-1, 1): sweep([(s * 7, -6, 74), (s * 17, -5, 82), (s * 23, -6, 92), (s * 20, -8, 101)], [4, 3.2, 2, .3], mat(0x8a7480, .7, c2=0x3a2c3c, sc=.4), 9)
    for s, z0 in ((-1, 100), (1, 100), (-1, 84), (1, 84)):
        a, b = V3((s * 64, 6, z0)), V3((s * 26, -12, 40 if z0 > 90 else 24)); n = 15
        for i in range(n): p = a.lerp(b, i / n) - V3((0, 0, 10 * math.sin(PI * i / n))); torus_ = sweep([p + V3((math.cos(q) * 2.6, (math.sin(q) * 1.6 if i % 2 else 0), (0 if i % 2 else math.sin(q) * 1.7))) for q in np.linspace(0, 2 * PI, 11)], [.75] * 11, ir, 6, False)
    ridge(128, 10, rockm('pr5', 0x5a4666, 0x281c34, 0x54406a, .14), 4.3, 1.4, 0, 6, 1, -22)
def far5(w): ridge(w, 8, rockm('fr5', 0x54406a, 0x30223e, 0x54406a, .12), 3.9, 1.4, 1, 6); rd = random.Random(5); m = rockm('fs5', 0x5a4670, 0x30223e, 0x54406a, .15); wrapat(w, [(rd.uniform(-.5, .5) * w, (lambda s, h: lambda: spike(0, -4, h, h * .13, m, s, 0, .3))(i, rd.uniform(10, 32))) for i in range(30)])
def near5(w): ridge(w, 4, rockm('ne5', 0x4a3a58, 0x22182c, 0x46364e, .3), 7.9, 1.2, .4, 6); rd = random.Random(8); m = rockm('ns5', 0x4e3c5c, 0x24182e, 0x46364e, .4); wrapat(w, [(rd.uniform(-.5, .5) * w, (lambda s, h: lambda: spike(0, -2, h, h * .15, m, s, 0, .35))(i, rd.uniform(5, 14))) for i in range(20)] + [(x, at(lambda: brazier(mat(0x2a2030), 0xff4a30, 0xffb060, 1.7), 2, 1.5, -6)) for x in (-58, -20, 18, 60)])
# ---- 6 Ak Buzul: blue shadows, warm low sun on the snow
SN = lambda: stone('sn6', 0xf0f4ff, 0xb8cce8, 0xfafcff, 1.0); SR = lambda: rockm('sr6', 0x7a88a4, 0x3e4a68, 0xf4f8ff, 1.6); IC = lambda: cmat('ice', 0xe8fbff, 0x5a9ad8, .25)
def p6():
    def snowhut():
        lathe(0, 0, 0, [(1.7, 0), (1.72, .9), (1.6, 1.3), (1.1, 1.9), (.4, 2.25), (0, 2.3)], mat(0xb8a890, .9, c2=0x7a6c68, sc=2), 40); lathe(0, 0, .02, [(1.66, 1.28), (1.72, 1.36), (1.2, 1.98), (.45, 2.40), (0, 2.46)], SN(), 40); [lathe(0, 0, z, [(1.74, 0), (1.77, .05), (1.74, .1)], mat(0x8a3c30, .9), 40) for z in (.35, .85)]; box(0, -1.68, .62, .72, .12, 1.24, em('yd6', 0xffb858, 1.6)); [box(s * .42, -1.70, .65, .12, .16, 1.34, WOOD()) for s in (-1, 1)]; box(0, -1.7, 1.34, 1.0, .18, .14, WOOD()); lamp(0, -2.4, .8, 26, 0xffb050, .2); drift(4.2, .5, SN(), 3, .8)
    def tusks(): b = mat(0xe8dcc8, .6, c2=0x9a8c84, sc=5); [sweep([(s * .55, 0, -.1), (s * 1.3, -.1, .9), (s * 1.6, -.2, 2.2), (s * 1.2, -.3, 3.3), (s * .55, -.4, 3.8)], [.30, .28, .22, .13, .02], b, 12) for s in (-1, 1)]; drift(3.6, .6, SN(), 4, .8)
    def ices(h, sd, w): cluster(7, h, h * .10, IC(), sd, w); drift(w * 2.6, .35, SN(), sd, .6)
    def totem(): w = WOOD(0x7a5440, 0x34242a); sweep([(0, 0, -.1), (0, 0, 3.9)], [.34, .28], w, 12); [(box(0, -.3, z, .62, .2, .5, mat(c, .8), bev=.06), [box(s * .15, -.42, z + .06, .12, .05, .10, mat(0xf8f0e0, .8), bev=0) for s in (-1, 1)], box(0, -.42, z - .14, .30, .05, .07, mat(0x1c1420), bev=0)) for z, c in ((.8, 0x3a6a9a), (1.8, 0xa8443a), (2.8, 0xc89a40))]; [sweep([(s * .2, 0, 3.4), (s * 1.2, 0, 3.75)], [.14, .05], w, 8, flat=.3) for s in (-1, 1)]; ball(0, 0, 3.95, .34, SN(), (1, 1, .5), 12); drift(2.0, .4, SN(), 6, .6)
    pn = lambda h, s: pine(h, s, (0x2c4a5a, 0x3e6470, 0x547c80), 0xf4f8ff, 13)
    return {'t1': (lambda: pn(9.4, 3), 5.6, 9.6), 't2': (lambda: pn(7.2, 8), 4.4, 7.4), 't3': (lambda: ices(8.0, 3, 1.8), 5.8, 8.2), 't4': (lambda: spike(0, 0, 8.4, 1.9, SR(), 5, .05, .4), 5.4, 8.6), 'm1': (snowhut, 4.4, 2.8), 'm2': (tusks, 4.0, 4.1), 'm3': (lambda: ices(3.2, 6, 1.2), 4.0, 3.4), 'm4': (lambda: rocks(SR(), 3.2, 5, 3), 4.0, 2.0), 'm5': (totem, 2.8, 4.4), 'm6': (lambda: hang(bare(5.0, .22, 9, bark(0x6a6474, 0x2e2a3c)), .5, IC(), nr(2), 5, .04), 5.2, 5.4),
     's1': (lambda: drift(2.6, .6, SN(), 2), 3.0, .85), 's2': (lambda: ices(1.0, 4, .7), 2.0, 1.1), 's3': (lambda: rocks(SR(), 2.0, 8, 3), 2.6, 1.2), 's4': (lambda: (grass(34, .8, 1.5, (0x8aa0b8, 0xc0d0e0, 0x5a708c), 4), drift(1.8, .22, SN(), 5, .4)), 2.0, .9), 's5': (lambda: flowers(11, .75, 1.5, 0x9ae0ff, 5, 0x5a8098, .7), 1.9, 1.0), 's6': (lambda: pn(2.0, 5), 1.5, 2.1), 'l1': (lambda: lanternp(2.7), 1.6, 3.0)}
def peak6(w):
    m = rockm('pk6', 0x7a8ab0, 0x44527a, 0xf6f9ff, .10)
    def f(u, v): x = (u - .5) * 128; pk = max(96 * max(0, 1 - abs(x + 8) / 46) ** 1.15, 66 * max(0, 1 - abs(x - 34) / 34) ** 1.1, 46 * max(0, 1 - abs(x + 48) / 30)); k = rg((x / 26, v * 2.2, 3), 6); return (x + 2 * fb((x / 9, v * 4, 1), 3), 14 - 40 * (1 - v) - 11 * k * (1 - v * .5), pk * v ** 1.1 + 6 * (k - .8) * (1 - v) * v * 3)
    grid(f, m, 330, 130); i = cmat('fall6', 0xe8fbff, 0x6ab0e8, .5); [sweep([(-14 + k * 2.2 + math.sin(k * 3), -13 + .2 * k, 52 - (k % 3) * 3), (-13 + k * 2.1, -25, 30), (-13 + k * 2.3, -31, 2)], [1.6, 1.4, .8], i, 7) for k in range(6)]; wood_(128, 60, 8, (0x34506a, 0x4a6c84, 0xc8d8ec, 0xf4f8ff), 3, None, 'pine', -34)
def giant6(w):   # a frost giant asleep on its throne of ice
    m = rockm('gi6', 0x8aa0c8, 0x4a5c88, 0xf8fbff, .09); i = cmat('ice', 0xe8fbff, 0x5a9ad8, .3); boulder(0, 6, 40, 27, m, (.95, .6, 1.2), 4, .35); boulder(0, -6, 76, 14, m, (.86, .85, 1.1), 6, .3); [boulder(s * 25, 0, 56, 13, m, (1, .8, .9), 8 + s, .4) for s in (-1, 1)]; [sweep([(s * 28, -2, 54), (s * 35, -14, 36), (s * 22, -26, 26)], [8, 7, 6.5], m, 12) for s in (-1, 1)]; [sweep([(s * 11, -8, 22), (s * 15, -30, 24), (s * 15, -32, -2)], [11, 10, 9], m, 12) for s in (-1, 1)]; [ball(s * 4.8, -17, 78, 1.7, em('ey6', 0x90e8ff, 4), n=8) for s in (-1, 1)]
    [crystal(x * 11, -15 + abs(x) * 2, 25 - abs(x) * 9, 2.2, i, PI, 0, z=68) for x in np.linspace(-1, 1, 7)]; [crystal(x * 12, -4, 22 - 9 * abs(x), 2.0, i, x * .5, 0, z=86) for x in np.linspace(-1, 1, 5)]; [crystal(s * (38 + 7 * k), 10, 78 - 20 * k, 5.5 - k, i, s * (.1 + .12 * k), 0) for s in (-1, 1) for k in range(3)]; ridge(128, 9, rockm('gr6', 0xc0d0ea, 0x7a90b8, 0xf8fbff, .12), 3.3, 1.2, 0, 4, 1, -30)
def far6(w): ridge(w, 30, rockm('fr6', 0x7a8cb4, 0x4c5c88, 0xf4f8ff, .12), 2.7, 1.7, 0, 6, 1.25)
def near6(w): z = ridge(w, 5, rockm('ne6', 0xd0dcf0, 0x8aa0c8, 0xf8fbff, .3), 4.7, 1, 1); wood_(w, 74, 11, (0x2e4a60, 0x426680, 0xbccfe6, 0xf4f8ff), 3, z, 'pine', -3)
# ---- 7 Taklamakan: gold dust, long shadows, a buried city
SA = lambda: rockm('sa7', 0xe0a860, 0xa86a40, 0xf0c078, 1.6); MB = lambda: stone('mb7', 0xd8a070, 0x94603e, 0xe0ac78, 1.4)
def p7():
    def palm(): m = bark(0x9a7048, 0x4a3024); P = [(.0, 0, -.1), (.12, 0, 2), (.45, 0, 4.4), (1.0, 0, 6.6)]; sweep(P, [.30, .22, .18, .16], m, 10); [lathe(*(np.array(P[1]) * (1 - t) + np.array(P[2]) * t), [(.2, 0), (.24, .1), (.18, .12)], m, 10) for t in np.linspace(-.9, 1, 10)]; rd = nr(3); B = [Bag(), Bag(), Bag()]
    # the crown is set on the last point
    def palmf():
        palm(); rd = nr(3); B = [Bag(), Bag(), Bag()]
        for i in range(15):
            a = i * 2.4; LN = rd.uniform(2.2, 3.0); d = V3((math.cos(a), math.sin(a) * .8, 0)); up = rd.uniform(.2, 1.1)
            for j in range(20): t = (j + 1) / 20; p = V3((1.0, 0, 6.6)) + d * LN * t + V3((0, 0, up * LN * t * .9 - LN * 1.15 * t * t)); s = V3((-d.y, d.x, 0)); ln = .55 * math.sin(PI * min(1, t * .9 + .08)) + .06; [B[(i + j) % 3].add([p, p + d * .10, p + s * q * ln + d * .22 + V3((0, 0, -.25 * ln)), p + s * q * ln * .5 + V3((0, 0, .02))], [(0, 1, 2, 3)]) for q in (-1, 1)]
        [b.done(mat(c, .9, c2=c, bump=0)) for b, c in zip(B, (0x5a7034, 0x7e9040, 0xa8ac50))]; [ball(1.0 + math.cos(q) * .22, -.15, 6.4 + math.sin(q) * .12, .12, mat(0xb0602c), n=6) for q in range(6)]
    def pill(): 
        def f(u, v): a = 2 * PI * u; st = 1 + .16 * math.sin(v * 21 + fb((math.cos(a), math.sin(a), v * 3), 3) * 2) + .3 * fb((math.cos(a) * 1.2, math.sin(a) * 1.2, v * 4), 4); R = np.interp(v, [0, .1, .5, .72, .9, 1], [1.7, 1.15, .78, 1.0, 1.35, .5]) * st; return (math.cos(a) * R, math.sin(a) * R, 8.4 * v - .1)
        grid(f, rockm('pl7', 0xd88a54, 0x8a4a38, 0xf0b070, 1.2), 90, 110); p = lambda u, v: tuple(np.array(f(u, 1)) * (1 - v) + np.array((0, 0, 8.4)) * v); grid(p, rockm('pl7', 0xd88a54, 0x8a4a38, 0xf0b070, 1.2), 90, 3)
    def head(): m = stone('st7', 0xd0a07c, 0x8a5c48, 0xe8b880, 2.0); boulder(0, 0, 1.9, 1.5, m, (.82, .8, 1.25), 3, .12, .5); [ball(s * .42, -1.02, 2.25, .24, mat(0x5a3830, .9), (1.2, .5, .55), 10) for s in (-1, 1)]; sweep([(0, -1.12, 2.5), (0, -1.36, 1.75), (0, -1.15, 1.6)], [.10, .20, .12], m, 8); sweep([(-.42, -1.08, 1.2), (0, -1.20, 1.14), (.42, -1.08, 1.2)], [.05, .08, .05], mat(0x6a4438, .9), 8); [sweep([(s * .15, -1.18, 2.62), (s * .5, -1.12, 2.70), (s * .82, -.9, 2.55)], [.10, .11, .06], m, 8) for s in (-1, 1)]; lathe(0, 0, 3.05, [(1.12, 0), (1.18, .3), (.9, .75), (.3, 1.1), (0, 1.15)], m, 28); [boulder(s * 1.18, -.1, 2.0, .3, m, (.5, .8, 1.3), 4, .2) for s in (-1, 1)]; drift(4.6, .9, SA(), 4, 1.5)
    def pots(): [pot(x, y, 0, s, c, i) for i, (x, y, s, c) in enumerate(((-.6, 0, 1.7, 0xb0603c), (.15, .1, 2.2, 0xc88850), (.75, -.1, 1.4, 0x8a4a3c)))]; drift(2.0, .2, SA(), 3, .5)
    bn = lambda: mat(0xf0e0c4, .75, c2=0xa8906c, sc=6)
    return {'t1': (palmf, 6.6, 8.4), 't2': (pill, 4.6, 8.6), 't3': (lambda: (tower(MB(), 3.2, 7.4, 4), drift(4.8, .8, SA(), 3, 2)), 5.0, 7.7), 't4': (lambda: broad(5.0, .30, (0x5a5c34, 0x7c7c3e, 0xa09c4c, 0xc4b860), 17, bark(0xa08468, 0x54403a), n=2200, s=.13, gnarl=.14), 5.6, 5.9), 'm1': (head, 4.8, 4.5), 'm2': (lambda: (ribs(5, 1.2, 2, bn(), -.7, .55), skull(-1.75, -.2, .0, .8, bn(), rot=-.5), drift(4.6, .4, SA(), 2, 1)), 4.8, 2.6), 'm3': (lambda: banner(4.2, 0xb0402c, 0xf0c060, 3), 1.8, 4.5), 'm4': (lambda: rocks(rockm('rk7', 0xd08a5a, 0x8a5040, 0xecb070, 1.6), 3.0, 4, 3), 3.8, 1.9), 'm5': (lambda: (archruin(MB(), 2.6, 4.2, 5, (7, 8)), drift(5, .7, SA(), 5, 1.4)), 5.4, 4.5), 'm6': (lambda: (ruinwall(MB(), 4.0, 2.8, 8), drift(4.4, .7, SA(), 6, 1.4)), 4.6, 3.0),
     's1': (lambda: grass(40, .9, 1.7, (0xb09850, 0xd0b868, 0x806a3c), 2), 2.2, 1.0), 's2': (lambda: bush(.75, (0x7a6a3c, 0xa08c4c, 0xc4ac60), 5, 800, .11), 2.1, 1.25), 's3': (lambda: drift(2.8, .65, SA(), 7), 3.2, .9), 's4': (pots, 2.2, 1.45), 's5': (lambda: rocks(rockm('rk7', 0xd08a5a, 0x8a5040, 0xecb070, 1.6), 2.0, 9, 3), 2.6, 1.2), 's6': (lambda: (skull(0, 0, .0, .7, bn(), [(.42, .1, .85), (.9, .1, .9), (1.3, 0, 1.2)], .3), drift(2.0, .2, SA(), 3, .5)), 2.4, 1.1), 'l1': (lambda: lanternp(2.7, 0xffb850, WOOD(0x8a6440, 0x402820)), 1.6, 3.0)}
def colossus7(w):   # a king of stone, buried to the chest
    m = rockm('co7', 0xd49a6c, 0x8a5440, 0xf0bc80, .10); d = mat(0x5a3430, .9); boulder(0, 6, 14, 36, m, (1.25, .6, .82), 3, .22); boulder(0, 0, 60, 20, m, (.80, .82, 1.15), 5, .10, .6); lathe(0, 0, 70, [(16.8, 0), (18.4, 3), (17, 5), (13, 12), (9, 20), (3.5, 29), (0, 31)], m, 40); [lathe(0, 0, z, [(18, 0), (19, 1), (18, 2)], met('gold7', 0xe0a848, .4, 0x9a6428), 40) for z in (70, 74)]
    [ball(s * 6, -15.2, 64, 3.1, d, (1.25, .5, .5), 10) for s in (-1, 1)]; sweep([(0, -16, 68), (0, -20, 57), (0, -17, 54.5)], [1.6, 3.2, 1.8], m, 8); sweep([(-6, -15.6, 49), (0, -17.2, 48), (6, -15.6, 49)], [.8, 1.3, .8], d, 8); [sweep([(s * 2, -16.8, 69), (s * 7, -16, 70.5), (s * 11.5, -12, 68)], [1.5, 1.7, 1], m, 8) for s in (-1, 1)]; [sweep([(s * 2.5, -16.5, 51), (s * 7, -15.5, 47), (s * 9, -13.5, 40)], [1.6, 1.4, .5], m, 7) for s in (-1, 1)]; sweep([(0, -15, 45), (0, -16, 38), (0, -13, 30)], [5, 4, 1], m, 9); [boulder(s * 16.5, 0, 59, 4.5, m, (.5, .8, 1.5), 4, .2) for s in (-1, 1)]
    grid(lambda u, v: ((u - .5) * 130, -34 + 50 * v, (9 + 9 * fb((u * 3, v * 1.5, 2), 4) + 5 * math.sin(u * 7 + v * 2)) * (.3 + v) + 11 * math.exp(-((u - .8) / .14) ** 2)), rockm('du7', 0xe4b068, 0xb0743e, 0xf4c880, .1), 160, 60)
def city7(w):
    rk = rockm('me7', 0xc87c50, 0x84483a, 0xecb070, .10); mb = stone('mb7f', 0xdca878, 0x9a6848, 0xe4b480, .3); lathe(0, 14, 0, [(58, 0), (52, 14), (50, 22), (47, 24), (46, 33), (0, 34)], rk, 60); rd = random.Random(4); dk = mat(0x4a2c2c)
    for i in range(24): x = rd.uniform(-40, 40); h = rd.uniform(8, 20) * (1.35 - abs(x) / 50); b = rd.uniform(5, 10); y = -26 + rd.uniform(0, 16); box(x, y, 33 + h / 2, b, b, h, mb, bev=.3); [box(x + q * b * .3, y - b / 2, 33 + h * .6, b * .12, .4, h * .16, dk, bev=0) for q in (-1, 0, 1)]
    for x, h in ((-24, 46), (12, 58), (32, 38)): lathe(x, -14, 33, [(4.4, 0), (3.2, h * .8), (4.2, h * .82), (4.2, h * .88), (3.0, h * .88), (2.8, h * .95), (0, h * 1.06)], mb, 16); [lathe(x, -14, 33 + h * k, [(4, 0), (4.3, .6), (3.8, 1.2)], met('tile7', 0x4a9aa0, .5, 0x2a6478), 16) for k in (.3, .55)]
    ball(-4, -16, 51, 11, met('tile7', 0x4a9aa0, .5, 0x2a6478), (1, 1, 1.1), 18); box(-4, -16, 42, 20, 20, 17, mb, bev=.3); grid(lambda u, v: ((u - .5) * 130, -60 + 40 * v, (6 + 8 * fb((u * 3 + 4, v * 1.5, 2), 4) + 4 * math.sin(u * 8 + v * 2)) * (.3 + v)), rockm('du7', 0xe4b068, 0xb0743e, 0xf4c880, .1), 160, 60)
def dune(w, h, seed, m, d, nx=240): 
    def f(u, v): a = 2 * PI * u; z = h * (.55 + .30 * math.sin(a * 2 + seed) + .22 * math.sin(a * 5 + seed * 2)); s = .5 + .5 * math.sin(a * 5 + seed * 3 + v * 2.2); return ((u - .5) * w, d - (1 - v) * h * 1.5 + s * h * .3 * (1 - v), max(.2, z) * v ** .8)
    grid(f, m, nx, 30)
def far7(w): ridge(w, 17, rockm('fr7', 0xc88458, 0x8a5448, 0xe8b078, .12), 3.1, 1.8, 0, 5, 1.2); dune(w, 9, 1, rockm('du7', 0xe4b068, 0xb0743e, 0xf4c880, .1), -16)
def near7(w): dune(w, 6, 2.2, rockm('dn7', 0xe8b46c, 0xb87a42, 0xf8d08a, .2), 0); wrapat(w, [(-58, at(lambda: tower(MB(), 4, 11, 3), 1, 1, -5)), (30, at(lambda: archruin(MB(), 4, 8, 5, (7, 8)), 1, 1, -5)), (4, at(lambda: tower(MB(), 3, 8, 9), 1, 1, -5)), (70, at(lambda: column(0, 0, .8, 9, MB()), 1, 1, -5)), (64, at(lambda: column(0, 0, .8, 5, MB()), 1, 1, -5))]); dune(w, 3, 5.2, rockm('dn7', 0xe8b46c, 0xb87a42, 0xf8d08a, .2), -9)
# ---- 8 Yıldız Vadisi: silver birches, star-lit stones, the pillar that holds the sky
SV = (0x3a3c80, 0x6064b8, 0x9aa0e8, 0xe0e4ff); VT = (0x4a2a78, 0x7c48b0, 0xb880e8, 0xf0d0ff)
def p8():
    rk = lambda: stone('rk8', 0x7078a8, 0x34365e, 0x5a6ab0, 1.6); bir = lambda: mat(0xe0dcec, .8, c2=0x4a4460, sc=5, bump=.3, stretch=(.6, .6, 3.2))
    def birch(cols, sd, h=8.4): broad(h, .22, cols, sd, bir(), 4600, .16, forks=7, reach=.36, up=1.1, roots=4)
    def deer():
        m = stone('dr8', 0xa8b0e0, 0x565a90, 0xc0c8f0, 3); boulder(0, 0, 1.75, .8, m, (1.15, .5, .62), 3, .15); [sweep([(x, y, 1.6), (x + .04, y, .85), (x - .03, y, .05)], [.17, .09, .07], m, 8) for x in (-.62, .62) for y in (-.18, .2)]; sweep([(.65, 0, 2.0), (1.0, 0, 2.6), (1.05, 0, 3.0)], [.30, .19, .15], m, 10); sweep([(1.0, 0, 3.05), (1.35, 0, 2.95), (1.58, 0, 2.86)], [.17, .13, .07], m, 9); g = em('ant8', 0xd8e0ff, 2.2)
        for s in (-1, 1): P = [(1.0, s * .08, 3.15), (.85, s * .3, 3.7), (.55, s * .5, 4.3), (.75, s * .6, 4.9)]; sweep(P, [.06, .05, .04, .015], g, 6); [sweep([P[k], (P[k][0] + .42, P[k][1], P[k][2] + .42)], [.04, .01], g, 5) for k in (1, 2)]
        box(0, 0, .02, 2.6, 1.2, .3, rk())
    def isle8():
        def f(u, v): a = 2 * PI * u; R = 1.8 * ((min(v, .8) / .8) ** .7 + .03) * (1 - .95 * max(0, v - .8) / .2) * (.8 + .3 * rg((math.cos(a) * 1.2, math.sin(a) * 1.2, v * 2), 4)); return (math.cos(a) * R, math.sin(a) * R, 1.6 + 2.0 * min(v, .8) / .8 + .2 * max(0, v - .8) / .2)
        grid(f, rk(), 70, 50); at(lambda: birch(SV, 5, 4.4), 3.6, 1)(); [ball(x, -.6, z, .06, em('st8', 0xf0f4ff, 4), n=5) for x, z in ((-.8, 1.4), (.5, 1.0), (1.2, 2.0), (-1.4, 2.4))]
    return {'t1': (lambda: birch(SV, 3), 6.2, 9.4), 't2': (lambda: birch(VT, 7), 6.2, 9.4), 't3': (isle8, 4.6, 8.4), 't4': (lambda: pine(8.8, 6, (0x2c3c78, 0x4a5ca8, 0x7a88d0), 0xe0e8ff), 5.2, 9.0), 'm1': (deer, 3.6, 5.1), 'm2': (lambda: stele(rk(), 3.4, 0xc0d0ff, 5), 2.4, 3.6), 'm3': (lambda: archruin(rk(), 2.8, 4.6, 9, ()), 5.4, 4.9), 'm4': (lambda: cluster(7, 2.6, .28, cmat('star8', 0xf0f4ff, 0x4a50b8, .7), 5, 1.0), 3.4, 2.8), 'm5': (lambda: bush(1.15, VT, 3, 2200, .16), 3.1, 2.0), 'm6': (lambda: cols3(rk(), 3), 4.4, 4.7),
     's1': (lambda: grass(50, .95, 1.8, (0x4a58a8, 0x8a98e0, 0x343c78), 2), 2.3, 1.05), 's2': (lambda: flowers(16, .85, 1.7, 0xf0f4ff, 5, 0x4a58a0, 1.6), 2.2, 1.1), 's3': (lambda: flowers(13, .8, 1.5, 0xd8a0ff, 9, 0x4a4a90, 1.2), 2.0, 1.05), 's4': (lambda: rocks(rk(), 2.0, 5, 3, (0x4a58a8, 0x8a98e0)), 2.6, 1.2), 's5': (lambda: fern(.9, 12, (0x3a4a98, 0x6a7cd0, 0xa8b4f0), 3), 2.5, 1.1), 's6': (lambda: cluster(5, .9, .12, cmat('star8', 0xf0f4ff, 0x4a50b8, .7), 8, .6), 1.8, 1.0), 'l1': (lambda: lanternp(2.7, 0xd0dcff, mat(0x5a5a80, .7, c2=0x2a2a4c)), 1.6, 3.0)}
def pillar8(w):   # Temir Kazık: the iron stake the sky turns on
    ir = met('ir8', 0x8088b8, .4, 0x4a5084); g = em('gl8', 0xdce6ff, 2.6); rk = rockm('pr8', 0x6a72a8, 0x34386a, 0x8a98d8, .10); lathe(0, 0, 0, [(11, 0), (8, 8), (6.2, 30), (5.2, 70), (4.2, 101), (0, 101)], ir, 10); [lathe(0, 0, z, [(r, 0), (r + 1.6, .8), (r + 1.6, 2.2), (r, 3)], met('gold8', 0xe0b860, .3, 0x9a6c34), 10) for z, r in ((10, 8), (32, 6.2), (54, 5.6), (76, 5))]; [box(0, -6.6 + z * .02, z, 1.1, 1.2, 14, g, bev=.1) for z in (21, 44, 66, 90)]
    rd = random.Random(3)
    for R, z, t, n in ((26, 40, .34, 26), (36, 62, -.26, 34), (22, 84, .22, 22)):
        for i in range(n): a = 2 * PI * i / n + rd.uniform(-.06, .06); boulder(math.cos(a) * R, math.sin(a) * R * .8, z + math.cos(a) * R * t, rd.uniform(1.2, 2.8), rk, (1.2, 1, .8), i, .4)
        sweep([(math.cos(a) * R, math.sin(a) * R * .8, z + math.cos(a) * R * t) for a in np.linspace(0, 2 * PI, 60)], [.28] * 60, g, 5, False)
    ridge(128, 22, rk, 5.3, 1.5, 0, 5, 1.2, -4); wood_(128, 60, 8, SV, 4, None, 'broad', -24)
def deer8(w):   # the great stag on its hill, stars in the antlers
    m = rockm('dg8', 0x98a2dc, 0x4c5290, 0xc8d0ff, .16); g = em('an8', 0xe4ecff, 2.8); rk = rockm('pr8', 0x6a72a8, 0x34386a, 0x8a98d8, .10)
    grid(lambda u, v: ((u - .5) * 130, 16 - (1 - v) * 40, (8 + 22 * math.exp(-((u - .5) / .22) ** 2) + 5 * fb((u * 5, v * 2, 3), 4)) * v), rk, 180, 40)
    b = set(bpy.data.objects); boulder(0, 0, 17.5, 8, m, (1.25, .5, .62), 3, .12); [sweep([(x, y, 16), (x + (.6 if x > 0 else -.8), y, 8.5), (x, y, 0)], [2.1, 1.0, .7], m, 8) for x in (-7, 7) for y in (-1.8, 2)]; sweep([(7, 0, 19), (10.5, 0, 26), (11.5, 0, 31)], [3.6, 2.4, 1.8], m, 10); sweep([(11, 0, 31.6), (15, 0, 30.6), (17.6, 0, 29.2)], [2.1, 1.6, .9], m, 9)
    for s in (-1, 1):
        P = [(11, s, 33), (8.5, s * 4, 40), (3, s * 7, 47), (4.5, s * 8, 56), (9, s * 8, 62)]; sweep(P, [.9, .8, .7, .5, .1], g, 6)
        for k in (1, 2, 3): e = (P[k][0] + 6, P[k][1], P[k][2] + 6.5); sweep([P[k], e], [.6, .1], g, 5); ball(*e, 1.0, g, n=6)
    r = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(r); [setattr(o, 'parent', r) for o in set(bpy.data.objects) - b if o is not r]; r.location = (-6, -8, 27); r.scale = (1.12,) * 3; wood_(128, 70, 8, VT, 4, None, 'broad', -26)
def far8(w): z = ridge(w, 26, rockm('fr8', 0x6068a4, 0x363a70, 0x98a4e0, .12), 6.3, 1.7, 0, 6, 1.2)
def near8(w): z = ridge(w, 5, rockm('ne8', 0x4a5290, 0x282c5c, 0x6a78c0, .3), 2.7, 1, 1); wood_(w, 46, 11, (0x2c3070, 0x5056a8, 0x8a92dc, 0xd0d8ff), 3, z, 'broad', -3); wood_(w, 34, 11, (0x3c2468, 0x6a409c, 0xa070d8, 0xe0c0ff), 5, z, 'broad', -3); wood_(w, 26, 13, (0x242c60, 0x3c4a90, 0x6a78c0), 7, z, 'pine', -2)
PROPS = {i: f() for i, f in enumerate((p0, p1, p2, p3, p4, p5, p6, p7, p8))}
MARK = {i: {'ma': (a, 128, 104, -2), 'mb': (b, 128, 104, -2)} for i, (a, b) in enumerate(((worldtree, aqueduct), (beast1, shroomt), (clockt, works2), (core3, isles3), (volcano, fort4), (palace5, chain5), (peak6, giant6), (colossus7, city7), (pillar8, deer8)))}
FAR = {i: {'far': (f, 256, 36, -2)} for i, f in enumerate((far0, far1, far2, far3, far4, far5, far6, far7, far8))}
NEAR = {i: {'near': (f, 1024 / 6, 17, -1)} for i, f in enumerate((near0, near1, near2, near3, near4, near5, near6, near7, near8))}
