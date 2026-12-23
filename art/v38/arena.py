"""The nine fighting rings, seen from straight above. python arena.py <land…> → w/l/G<land>a.png (32 m square, the ring itself 15.8 m from the middle);
python3 arena.py pix → w/l/G*a.webp, packed with the roads by landpix.py pack. Each ring tells its land: sun of the ruins, shell in the swamp, clock face, crystal hexes,
cracked basalt, Erlik's nine pointed star, the frozen lake, the desert's sun wheel, the map of the stars."""
import sys, os
S = 26; D = 32.0
if 'pix' in sys.argv:
    from PIL import Image; from landpix import pixels, webp, load
    for t in range(9):
        f = f'w/l/G{t}a.png'
        if os.path.exists(f): A = load(f).copy(); A[..., 3] = 255; O = pixels(A, 30, False, t in (3, 4, 5, 8), .4, t in (6, 8)); print(t, O.shape, webp(O, f'w/l/G{t}a.webp') // 1024, 'KB'); Image.fromarray(O[..., :3]).save(f'w/l/G{t}ap.png')
    sys.exit()
import ground as G; from ground import *; D = 32.0; S = 26
P2 = 2 * PI; pt = lambda r, a: (math.sin(a) * r, math.cos(a) * r)
def wedge(r0, r1, a0, a1, z, m, h=.3, bev=.06, tilt=0, rd=None):   # a stone of a ring
    n = max(1, round((a1 - a0) * r1 / .5)); O = [pt(r1, a0 + (a1 - a0) * i / n) for i in range(n + 1)] + ([pt(r0, a1 - (a1 - a0) * i / n) for i in range(n + 1)] if r0 > .05 else [(0, 0)]); c = pt((r0 + r1) / 2, (a0 + a1) / 2); tx, ty = ((rd.uniform(-tilt, tilt), rd.uniform(-tilt, tilt)) if rd else (0, 0))
    def b(bm): V = [bm.verts.new((x, y, z + (x - c[0]) * tx + (y - c[1]) * ty)) for x, y in O]; f = bm.faces.new(V); e = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v.co, 'z', v.co.z - h) for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj(mesh(b), m); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2; q.limit_method = 'ANGLE'; return o
def ring(ms, r0, r1, n, seed, z=0, gap=.05, off=0, miss=0, tilt=.015, jit=.12, **k):
    rd = random.Random(seed); A = [off + (i + rd.uniform(-jit, jit)) / n * P2 for i in range(n)] + [0]; A[-1] = A[0] + P2
    for a, b in zip(A, A[1:]):
        if rd.random() < miss: continue
        g = gap / ((r0 + r1) / 2); wedge(r0 + gap / 2, r1 - gap / 2, a + g / 2, b - g / 2, z + rd.uniform(-.04, .03), rd.choice(ms), tilt=tilt, rd=rd, **k)
def band(r0, r1, m, z=.03, h=.05, n=120): lathe(0, 0, z, [(r0, 0), (r0, h), (r1, h), (r1, 0)], m, n)
def ray(r0, r1, a, w0, w1, m, z=.03, h=.05): p = lambda r, s: (math.sin(a) * r + math.cos(a) * s, math.cos(a) * r - math.sin(a) * s); V = [p(r0, -w0), p(r0, w0), p(r1, w1), p(r1, -w1)]; me = bpy.data.meshes.new('ray'); me.from_pydata([(x, y, q) for q in (z, z + h) for x, y in V], [], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); obj(me, m)
def spear(r0, r1, a, w, m, z=.03): p = lambda r, s: (math.sin(a) * r + math.cos(a) * s, math.cos(a) * r - math.sin(a) * s); rm = r0 + (r1 - r0) * .3; V = [(*p(r0, 0), z), (*p(rm, w), z), (*p(r1, 0), z), (*p(rm, -w), z), (*p(rm, 0), z + .012)]; me = bpy.data.meshes.new('sp'); me.from_pydata(V, [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); obj(me, m)
def starn(n, r0, r1, m, z=.03, off=0, h=.06): V = [(0, 0, z + h)]; [V.append((*pt(r1 if i % 2 == 0 else r0, off + PI * i / n), z)) for i in range(2 * n)]; me = bpy.data.meshes.new('sn'); me.from_pydata(V, [], [(0, 1 + (i + 1) % (2 * n), 1 + i) for i in range(2 * n)]); obj(me, m)
def poly(n, r, w, m, off=0, step=1, z=.035): [seg(pt(r, off + P2 * i / n), pt(r, off + P2 * (i + step) / n), w, m, z) for i in range(n)]
def seg(a, b, w, m, z=.035): dx, dy = b[0] - a[0], b[1] - a[1]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, math.hypot(dx, dy), w, .05, m, (0, 0, math.atan2(dy, dx)), 0)
def rune(r, a, s, m, seed, z=.05):   # old Turkic looking strokes, turned to the middle
    rd = random.Random(seed); x, y = pt(r, a); c, q = math.cos(-a), math.sin(-a); p = lambda u, v: (x + (u * c - v * q) * s, y + (u * q + v * c) * s); K = [((0, -1), (0, 1)), ((-.5, -1), (-.5, 1)), ((.5, -1), (.5, 1)), ((-.5, 1), (.5, 0)), ((-.5, 0), (.5, 1)), ((-.5, -1), (.5, 0)), ((0, 1), (.55, .4)), ((0, 1), (-.55, .4)), ((-.5, 0), (.5, 0))]
    for i, j in rd.sample(K, 3): seg(p(*i), p(*j), .085, m, z)
def tamga(s, m, z=.06): disc_(0, 0, s, m, .13 * s, z, 64); seg((0, -1.75 * s), (0, 1.35 * s), .20 * s, m, z); seg((-.62 * s, -1.75 * s), (.62 * s, -1.75 * s), .20 * s, m, z); seg((-.95 * s, 0), (.95 * s, 0), .12 * s, m, z)
def scatter(n, r0, r1, seed): rd = np.random.default_rng(seed); return lambda rd=rd: pt(math.sqrt(rd.uniform(r0 * r0, r1 * r1)), rd.uniform(0, P2))
def tuftring(n, cols, R, seed, s=.17, z=.0): rd0 = random.Random(seed); tufts(n, cols, 99, 99, seed, lambda rd: pt(R[int(rd.integers(0, len(R)))] + rd.normal() * .08, rd.uniform(0, P2)), s, z)
def rim(t, m, n=36, seed=9, h=.26): ring([m], 14.75, 15.75, n, seed, h, .07, h=.6, bev=.10, tilt=.03)
def floor(m, r=17, amp=.05, z=-.10, f=.7): grid(lambda u, v: ((u - .5) * 2 * r, (v - .5) * 2 * r, z + amp * fb(((u - .5) * r * f, (v - .5) * r * f, 3), 4)), m, 220, 220)
def arena(t):
    if t == 0:
        floor(mat(0x4a5230, 1, c2=0x33331f, sc=2)); a = ST('r0', (0x948c80, 0x665f5e, 0x7e8a5c), (0x867c70, 0x5a5250, 0x6e7c50), (0xa09684, 0x6e6660, 0x86905e)); b = ST('r0b', (0xb09a78, 0x7a6654, 0x86905e), (0xa28c6c, 0x6c5a4a, 0x7e8a5c)); g = met('gold0', 0xd8a040, .35, 0x7a5020)
        for r0, r1, n, M in ((12.6, 14.7, 30, a), (10.6, 12.6, 26, a), (9.0, 10.6, 24, b), (7.2, 9.0, 20, a), (5.4, 7.2, 16, a), (3.6, 5.4, 12, b), (0, 3.6, 8, a)): ring(M, r0, r1, n, int(r1 * 10), miss=.02 if r1 < 14 else .05)
        band(9.72, 9.86, g); band(4.42, 4.56, g); [spear(4.7, 8.9 if i % 2 == 0 else 6.9, P2 * i / 16, .42 if i % 2 == 0 else .26, g) for i in range(16)]; tamga(1.35, g); [rune(13.6, P2 * i / 24, .42, g, i) for i in range(24)]; rim(0, stone('k0', 0x7c746c, 0x4c464a, 0x767a5c)); tuftring(1500, A0, (3.6, 5.4, 7.2, 9.0, 10.6, 12.6, 14.72, 15.8, 12.6, 14.72), 3, .17)
        litter(260, (0xdc8c28, 0xf4bc48, 0xb0601e), D, D, 4, .11, False)
    if t == 1:
        floor(mat(0x3e4a30, 1, c2=0x262c26, sc=2)); a = ST('r1', (0x7c8474, 0x4e5650, 0x74863e), (0x6e7668, 0x444a48, 0x627a3a), (0x868a78, 0x565c54, 0x84943e)); c = met('bron1', 0x8aa070, .4, 0x3c5a48); e = em('ru1', 0xc8b26a, .55); w = mat(0x4a7040, .08, c2=0x2a5648, sc=.8, bump=.05)
        for i in range(6):   # the shell: thirteen plates
            q = P2 * i / 6; x, y = pt(4.9, q); cyl(x, y, -.13, 2.62, .3, a[i % 3], 2.45, 6, (.02, .02, PI / 6), False); [disc_(x, y, r, c, .06, .16, 6) for r in (1.7,)]
        cyl(0, 0, -.10, 2.62, .3, a[1], 2.45, 6, (0, 0, PI / 6), False); ring(a, 7.9, 10.4, 12, 5, 0, .10); ring(a, 10.5, 12.5, 24, 6, 0, .07, miss=.06); ring(a, 12.6, 14.7, 30, 7, 0, .07, miss=.10); tamga(1.1, e, .14); [rune(9.2, P2 * (i + .5) / 12, .62, e, 40 + i) for i in range(12)]; band(10.40, 10.52, c)
        rim(1, stone('k1', 0x666e60, 0x3a4042, 0x667250)); obj(mesh(lambda bm: bm.faces.new([bm.verts.new((*pt(15.4, -P2 * i / 60), -.055)) for i in range(60)])), w); tuftring(1900, (0x5a7034, 0x8a9444, 0x3a4c2c, 0x465a2c), (7.8, 10.45, 12.55, 14.72, 14.72, 15.8), 5, .19); litter(90, (0xb060f0, 0x90d860), D, D, 4, .08, False)
    if t == 2:
        floor(mat(0x3a3244, 1, c2=0x282436, sc=2)); a = ST('r2', (0x8a7480, 0x5e4e62, 0x8a7480), (0x7c6676, 0x524258, 0x7c6676), (0x967e84, 0x685666, 0x967e84)); b = [stone('ivo', 0xd8c4a0, 0x9a8468, None, 1.4)]; c = met('copper', 0xc87838, .35, 0x7a4024); g = met('brass', 0xe0a848, .3, 0x8a5a28); k = mat(0x2a2430, .6)
        ring(a, 13.2, 14.7, 36, 3); ring(a, 12.0, 13.2, 36, 4); ring(b, 8.6, 11.9, 12, 5, .03, .06, PI / 12, jit=0, bev=.05); ring(a, 6.9, 8.5, 24, 6); band(11.86, 12.08, c); band(8.46, 8.66, c); [seg(pt(11.25, P2 * i / 60), pt(11.7, P2 * i / 60), .06 if i % 5 else .16, k, .10) for i in range(60)]
        num = 'XII I II III IIII V VI VII VIII IX X XI'.split()
        for i, n in enumerate(num):
            q = P2 * i / 12; w = {'I': .34, 'V': .62, 'X': .62}; L = sum(w[x] for x in n); u = -L / 2
            for x in n:
                cx = u + w[x] / 2; u += w[x]; p = lambda s, v: (lambda R: (math.sin(q) * R + math.cos(q) * s, math.cos(q) * R - math.sin(q) * s))(10.0 + v); K = {'I': [((0, -.75), (0, .75))], 'V': [((-.24, .75), (0, -.75)), ((.24, .75), (0, -.75))], 'X': [((-.24, .75), (.24, -.75)), ((.24, .75), (-.24, -.75))]}[x]; [seg(p(cx + s[0], s[1]), p(cx + e[0], e[1]), .13, k, .10) for s, e in K]
        gear(0, 0, .02, 5.6, 1.0, c, 28, 0, 0); disc_(0, 0, 4.5, k, 4.4, .02, 64); [ray(.5, 4.5, P2 * i / 6 + .3, .22, .14, c, .04, .1) for i in range(6)]; [(gear(*pt(2.7, P2 * i / 3 + .8), .1, 1.45, .32, g if i % 2 else c, 14, 0, 0), disc_(*pt(2.7, P2 * i / 3 + .8), .5, k, .4, .2)) for i in range(3)]; gear(0, 0, .2, 1.25, .35, g, 12, 0, 0); band(6.62, 6.86, g); rim(2, stone('k2', 0x9a6458, 0x5a3c4c, 0xa87060), 48); litter(120, (0xc06a34, 0x8a4028, 0xd8963c), D, D, 4, .10, False)
    if t == 3:
        floor(em('un3', 0x1c5a9c, .40)); M = [stone(f'h3{i}', a, b, None, 1.5) for i, (a, b) in enumerate(((0x5a62a4, 0x3a3e7c), (0x525a98, 0x343872), (0x666eb4, 0x444a8c)))]; rd = random.Random(4); e = em('ln3', 0x9ad0f0, .85); r = 1.0
        for j in range(-11, 12):
            for i in range(-10, 11):
                x, y = (i + (j % 2) * .5) * r * 1.732, j * r * 1.5
                if math.hypot(x, y) < 14.6: z = rd.uniform(-.06, .05); cyl(x, y, z - .15, r * .955, .3, rd.choice(M), r * .90, 6, (rd.uniform(-.02, .02), rd.uniform(-.02, .02), PI / 6), False)
        poly(6, 5.2, .11, e, 0, 1, .09); poly(6, 5.2, .11, e, 0, 2, .09); band(9.5, 9.62, e, .06); band(2.3, 2.42, e, .06); [(crystal(*pt(9.56, P2 * i / 12), .5, .30, C2(), 0), spear(9.9, 13.6, P2 * i / 12, .28, e, .07)) for i in range(12)]; crystal(0, 0, .5, .8, C1(), 0); [crystal(*pt(1.35, P2 * i / 6), .4, .28, C3(), 0) for i in range(6)]; rim(3, stone('k3', 0x4a4a88, 0x2a2a5c), 30); [crystal(*pt(15.2, P2 * (i + .5) / 30), .9, .20, C2(), 0) for i in range(30)]
    if t == 4:
        floor(em('un4', 0xff6018, 1.5), z=-.14); M = [stone(f'h4{i}', a, b, None, 1.5) for i, (a, b) in enumerate(((0x6a5a5e, 0x423640), (0x5e5056, 0x3a3038), (0x766468, 0x4c3e46)))]; rd = random.Random(8); P = [(0, 0)]   # broken plates over the fire: cells about scattered seeds
        while len(P) < 95:
            q = pt(math.sqrt(rd.uniform(0, 15.4 ** 2)), rd.uniform(0, P2))
            if min(math.hypot(q[0] - a, q[1] - b) for a, b in P) > 1.75 or rd.random() < .004: P.append(q)
        for i, (x, y) in enumerate(P):   # each cell cut from a big square by the half ways to its neighbours
            V = [(x - 4, y - 4), (x + 4, y - 4), (x + 4, y + 4), (x - 4, y + 4)]
            for j, (a, b) in enumerate(P):
                if j == i or math.hypot(a - x, b - y) > 9: continue
                dx, dy = a - x, b - y; L = math.hypot(dx, dy); gp = .07 if (i * 7 + j * 7) % 5 else .16; lim = L / 2 - gp; f = lambda p: ((p[0] - x) * dx + (p[1] - y) * dy) / L - lim; N = []
                for p, q in zip(V, V[1:] + V[:1]):
                    u, w = f(p), f(q)
                    if u <= 0: N.append(p)
                    if (u < 0) != (w < 0) and u != w: k = u / (u - w); N.append((p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k))
                V = N
                if len(V) < 3: break
            if len(V) < 3: continue
            z = rd.uniform(-.05, .05); tx, ty = rd.uniform(-.02, .02), rd.uniform(-.02, .02)
            def b(bm): f = bm.faces.new([bm.verts.new((p[0], p[1], z + (p[0] - x) * tx + (p[1] - y) * ty)) for p in V]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v.co, 'z', v.co.z - .3) for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            o = obj(mesh(b), rd.choice(M)); q = o.modifiers.new('b', 'BEVEL'); q.width = .08; q.segments = 2; q.limit_method = 'ANGLE'
        e = em('em4', 0xffa030, 1.6); ir = met('ir4', 0x4a4048, .4, 0x241c22); band(6.0, 6.5, ir, .0, .13); band(6.2, 6.3, e, .10); [spear(6.6, 9.2, P2 * i / 9, .36, ir, .08) for i in range(9)]; starn(5, 1.0, 2.9, ir, .08); disc_(0, 0, .75, e, .7, .13); band(11.4, 11.7, ir, 0, .12); [rune(12.9, P2 * i / 18, .5, e, 90 + i, .09) for i in range(18)]; rim(4, stone('k4', 0x4e4248, 0x2c242c), 30)
    if t == 5:
        floor(mat(0x2a1e30, 1, c2=0x1c1424, sc=2)); a = ST('r5', (0x6e5a78, 0x47384e, 0x6e5a78), (0x62506c, 0x3e3048, 0x62506c), (0x78647e, 0x503e56, 0x78647e)); ir = met('iron5', 0x5a5468, .45, 0x2a2434); e = em('s5', 0xd83a34, 1.3); bn = mat(0xd0bca8, .8, c2=0x9a8474, sc=3)
        for r0, r1, n in ((12.4, 14.7, 27), (10.0, 12.4, 18), (6.4, 10.0, 18), (3.2, 6.4, 9), (0, 3.2, 9)): ring(a, r0, r1, n, int(r1 * 10), 0, .06, jit=0, miss=0)
        band(9.8, 10.2, ir, 0, .12); band(12.3, 12.55, ir, 0, .10); poly(9, 9.7, .13, e, 0, 4, .06); band(4.35, 4.5, e, .05); starn(9, 1.3, 2.9, ir, .05); disc_(0, 0, .8, e, .5, .14); [(disc_(*pt(9.98, P2 * i / 9), .62, ir, .6, .10), skull(*pt(9.98, P2 * i / 9), .16, .42, bn)) for i in range(9)]; [rune(13.5, P2 * (i + .5) / 27, .5, e, 60 + i, .06) for i in range(27)]; rim(5, stone('k5', 0x54445e, 0x32263a), 36); [cyl(*pt(15.25, P2 * i / 36), .5, .16, .7, ir, .02, 6) for i in range(36)]
    if t == 6:
        ice = mat(0x8ab8e0, .12, c2=0x5a8cc4, sc=.35, bump=.06); floor(ice, amp=.0, z=0); rd = random.Random(6); wh = mat(0xe8f4ff, .6); 
        def crack(p, a, l, w, d=0):
            while l > 0: s = rd.uniform(.5, 1.1); a += rd.uniform(-.5, .5); q = (p[0] + math.sin(a) * s, p[1] + math.cos(a) * s); seg(p, q, w, wh, .0); p = q; l -= s; w *= .93; (d < 2 and rd.random() < .25) and crack(p, a + rd.choice((-1, 1)) * rd.uniform(.5, 1.1), l * .5, w * .7, d + 1)
        [crack(pt(3.4, P2 * i / 9), P2 * i / 9, rd.uniform(6, 11), .11) for i in range(9)]; a = ST('r6', (0x98a8c4, 0x6a7a9c, 0xdce6f6), (0x8c9cba, 0x607092, 0xd0dcf0), (0xa4b4ce, 0x7484a6, 0xe4ecf8)); ring(a, 12.4, 14.7, 30, 3, .06, .08, miss=.05, tilt=.03); ring(a, 9.2, 10.4, 24, 5, .05, .08, miss=.12); ring(a, 0, 3.2, 8, 6, .06, .06); s = met('silv', 0xd8e4f4, .3, 0x7a8cac); band(3.2, 3.42, s, .02, .1); starn(8, .7, 2.6, s, .09); [spear(3.7, 8.4 if i % 2 == 0 else 6.2, P2 * i / 8, .36, s, .03) for i in range(8)]
        rim(6, stone('k6', 0x8898b8, 0x5a6a8c, 0xe8f0fa), 32); sn = mat(0xe8f2fc, .9, c2=0xc4d6ec, sc=1.5); grid(lambda u, v: ((u - .5) * 34, (v - .5) * 34, -.42 + .30 * min(1.6, math.hypot((u - .5) * 34, (v - .5) * 34) / 11) + .30 * fb(((u - .5) * 17, (v - .5) * 17, 5), 4)), sn, 240, 240)
    if t == 7:
        floor(mat(0xd8a660, 1, c2=0xb8824a, sc=2), z=-.05); a = ST('r7', (0xd0a078, 0x9c7050, 0xe0b080), (0xc49470, 0x906648, 0xd4a478), (0xdaac84, 0xa67a58, 0xe8bc8c)); b = ST('r7b', (0x4a90a0, 0x2c6272, 0xe0b080), (0x3e8292, 0x285664, 0xd4a478)); r = ST('r7c', (0xb85a3c, 0x7e3a2c, 0xe0b080), (0xa84e34, 0x6e3228, 0xd4a478)); g = mat(0xc87a2c, .8, c2=0x9a5420, sc=5)
        ring(a, 12.2, 14.7, 24, 3, miss=.05); ring(b, 11.2, 12.15, 48, 4, jit=.03); ring(a, 8.0, 11.15, 16, 5); ring(r, 7.1, 7.95, 40, 6, jit=.03); ring(a, 3.4, 7.05, 16, 7); ring(b, 2.5, 3.35, 24, 8, jit=.03); ring(a, 0, 2.45, 8, 9); starn(16, 4.2, 6.7, g, .05); disc_(0, 0, 3.5, g, .16, .06, 64); starn(8, .7, 2.1, g, .06); [spear(8.4, 10.8, P2 * (i + .5) / 16, .36, g, .05) for i in range(16)]; [rune(13.4, P2 * i / 18, .5, mat(0x7a4a34, .8), 130 + i, .06) for i in range(18)]
        rim(7, stone('k7', 0xb88660, 0x80583e, 0xd0a070), 32); sn = mat(0xe4b46c, 1, c2=0xcc9654, sc=1.5); grid(lambda u, v: ((u - .5) * 34, (v - .5) * 34, -.34 + .24 * min(1.6, math.hypot((u - .5) * 34, (v - .5) * 34) / 11) + .34 * fb(((u - .5) * 13, (v - .5) * 13, 5), 4)), sn, 240, 240)
    if t == 8:
        floor(mat(0x1a1c40, 1, c2=0x121430, sc=2)); a = ST('r8', (0x6a72ae, 0x464c80, 0x6a72ae), (0x6068a2, 0x3e4476, 0x6068a2), (0x747cb8, 0x4e548a, 0x747cb8)); e = em('g8', 0xc8d4ff, 1.2); y = em('y8', 0xffd890, 1.3); dk = stone('nt8', 0x34396e, 0x20244c, None, 1.0)
        ring(a, 12.6, 14.7, 24, 3, 0, .05, jit=0); ring([dk], 5.0, 12.5, 12, 4, 0, .04, jit=0, bev=.04); ring(a, 2.6, 4.95, 12, 5, 0, .05, jit=0); ring(a, 0, 2.55, 6, 6, 0, .05, jit=0); [band(r, r + .07, e, .04) for r in (5.6, 8.7, 11.8, 2.6)]; starn(8, .6, 2.3, y, .05); [spear(2.9, 4.8, P2 * i / 8, .24, e, .05) for i in range(8)]; rd = random.Random(12)
        for k in range(8):   # constellations: a few stars and the lines between them
            q = P2 * k / 8; Q_ = sorted([pt(rd.uniform(6.2, 11.4), q + rd.uniform(-.30, .30)) for _ in range(5)], key=lambda p: math.hypot(*p)); [seg(u, v, .05, e, .05) for u, v in zip(Q_, Q_[1:])]; [star(u[0], u[1], rd.uniform(.26, .5), y if i == 2 else e, .08, 4, .32) for i, u in enumerate(Q_)]
        [star(*pt(rd.uniform(5.8, 11.6), rd.uniform(0, P2)), .13, e, .05, 4, .35) for _ in range(90)]; [rune(13.6, P2 * (i + .5) / 24, .48, e, 200 + i, .05) for i in range(24)]; rim(8, stone('k8', 0x565c94, 0x34386a), 32)
if __name__ == '__main__':
    G.S = S
    for t in map(int, [a for a in sys.argv[1:] if a.isdigit()]):
        T0 = time.time(); scene(); random.seed(3); arena(t); b = bpy.context.scene.world.node_tree.nodes['Background']; A = AMB[t]; b.inputs[0].default_value = hexc(A['sky']); b.inputs[1].default_value = .85
        for d, e, c, a in (((.7, .55, .62), 3.6, A['key'], .08), ((-.8, -.3, .5), .8, A['rim'], .2)): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = V3(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        above(f'w/l/G{t}a.png', D, D); print('BITTI', t, round(time.time() - T0), flush=True)
