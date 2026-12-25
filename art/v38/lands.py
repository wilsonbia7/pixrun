"""What stands beside the road and on the horizon of every land. python lands.py <land 0..8> <prop|mark|far|near|all> [names…] → w/l/<land>_<name>.png
A prop is rendered from the front at PX pixels a metre (3 samples a pixel); landpix.py turns the pictures into pixel art and packs one sheet a land."""
import sys, time; from hero import *; from rh import scene; from cliff import rockm, rg, fb, fpine
S_ = 3; PX = 36; D = 40.0
U = random.uniform
def em(name, c, e=3.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new('EM' + name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hexc(c); b.inputs['Emission Color'].default_value = hexc(c); b.inputs['Emission Strength'].default_value = e; MATS[name] = m; return m
rot2 = lambda a: np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
# ---- plants
LEAF = np.array([(-.5, 0, 0), (0, .16, .32), (.5, 0, 0), (0, -.16, -.32)]) * 1.0
def leaves(C, n, s, mats, rd, up=.35, squash=.8):   # C: heads of foliage (x, y, z, r); each leaf looks outwards, so the light rounds the head
    B = [Bag() for _ in mats]; w = np.array([c[3] ** 2 for c in C]); w = w / w.sum()
    for c, k in zip(C, rd.multinomial(n, w)):
        N = rd.normal(size=(k, 3)); N /= np.linalg.norm(N, axis=1, keepdims=True); R = c[3] * (.72 + .30 * rd.random(k) ** .5) * (1 + .22 * np.sin(N[:, 0] * 5 + c[0]) * np.sin(N[:, 2] * 6 + c[2]))
        P = np.array(c[:3]) + N * R[:, None] * (1, 1, squash)
        for p, nn in zip(P, N):
            f = V3(nn + rd.normal(size=3) * .45 + (0, -.15, up)).normalized(); q = f.to_track_quat('Y', 'Z').to_matrix(); a = rd.uniform(0, 6.28); M = np.array(q @ Matrix.Rotation(a, 3, 'Y')); t = nn[2] * .5 + (p[2] - c[2]) / c[3] * .3 + rd.normal() * .30 + .12; k_ = min(len(B) - 1, max(0, int((t + .5) * len(B))))
            B[k_].add((LEAF * s * rd.uniform(.7, 1.3)) @ M.T + p, [(0, 1, 2, 3)])
    for b, m in zip(B, mats):
        if b.n: b.done(m)
def bark(c=0x6a4a38, d=0x2e2022, moss=None): return rockm('bark%x%x' % (c, moss or 0), c, d, moss or c, 7.0) if moss else mat(c, .95, c2=d, sc=5, bump=.8, stretch=(2.2, 2.2, .35))
def trunk(h, r, m, rd, bend=.12, forks=5, reach=.55, z0=.42, up=.55, gnarl=.05, roots=5):   # → the ends of its boughs
    T = []; P = []; x = y = 0; n = 12
    for i in range(n): t = i / (n - 1); q_ = min(1, i / 4); x += q_ * (rd.normal() * gnarl * h / n * 2 + bend * h / n * math.sin(t * 3 + .4)); y += q_ * rd.normal() * gnarl * h / n; P.append(V3((x, y, t * h * .72)))
    P[0] = V3((0, 0, -.1)); R = [r * (1.5 - 1.15 * (i / (n - 1)) ** .6) + (.45 * r if i == 0 else 0) for i in range(n)]; sweep(P, R, m, 10); T.append((P[-1], R[-1]))
    for i in range(roots): a = 2 * PI * i / roots + rd.uniform(-.4, .4); l = r * rd.uniform(2.4, 4.2); sweep([(math.cos(a) * r * .5, math.sin(a) * r * .5, r * 1.3), (math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, r * .45), (math.cos(a) * l, math.sin(a) * l, -.05)], [r * .55, r * .36, r * .10], m, 7)
    for i in range(forks):
        t = z0 + (1 - z0) * (i + .5) / forks; k = min(n - 2, int(t * (n - 1))); p = P[k]; a = i * 2.4 + rd.uniform(-.4, .4); l = h * reach * (1.05 - .55 * t) * rd.uniform(.75, 1.15); d = V3((math.cos(a), math.sin(a) * .8, up * rd.uniform(.6, 1.4))); Q = [p]
        for j in range(5): d = (d + V3(rd.normal(size=3) * .28) + V3((0, 0, .06))).normalized(); Q.append(Q[-1] + d * l / 5)
        r0 = R[k] * .62; sweep(Q, [r0 * (1 - .8 * j / 5) for j in range(6)], m, 7); T.append((Q[-1], r0 * .2)); T.append((Q[3], r0 * .3))
        for j in (2, 3, 4): e = V3((d.x + rd.normal() * .8, d.y + rd.normal() * .5, d.z + rd.normal() * .6)).normalized() * l * .42; Z = [Q[j], Q[j] + e * .5 + V3((0, 0, .03 * h)), Q[j] + e]; sweep(Z, [r0 * .35, r0 * .2, r0 * .05], m, 5); T.append((Z[-1], .01))
    return T
def broad(h, r, cols, seed, bk=None, n=5200, s=.17, **k):   # a leafy tree
    rd = np.random.default_rng(seed); m = bk or bark(); T = trunk(h, r, m, rd, **k); C = [(p.x, p.y, p.z, h * rd.uniform(.10, .165)) for p, _ in T]; C.append((T[0][0].x, 0, h * .84, h * .17)); leaves(C, n, s, [mat(c, .9, c2=c, bump=0) for c in cols], rd)
def bare(h, r, seed, m=None, **k): rd = np.random.default_rng(seed); return trunk(h, r, m or bark(0x5a4a4e, 0x241c26), rd, **{**dict(forks=7, reach=.55, gnarl=.09, z0=.32), **k})
def hang(T, l, m, rd, n=5, w=.05):   # moss or vines hanging from boughs
    B = Bag()
    for p, _ in T:
        for i in range(n):
            q = p + V3((rd.normal() * .35, rd.normal() * .3, rd.normal() * .1)); L = l * rd.uniform(.35, 1.1); a = rd.uniform(0, 3); ax, ay = math.cos(a) * w, math.sin(a) * w; k = 5; V = []; sw = rd.normal() * .12
            for j in range(k + 1): t = j / k; g = (1 - t * .85) * (1 + .5 * math.sin(j * 2.1 + i)); V += [(q.x - ax * g + sw * t * t, q.y - ay * g, q.z - L * t), (q.x + ax * g + sw * t * t, q.y + ay * g, q.z - L * t)]
            B.add(V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(k)])
    B.done(m)
def pine(h, seed, cols=(0x3e6a48, 0x2f5a4a, 0x587a3c), snow=None, tiers=13, w=.25, drop=.34):
    rd = random.Random(seed); m = bark(0x5a3e30, 0x24181a); sweep([(0, 0, -.1), (.02 * h, 0, h * .5), (0, 0, h * .97)], [.034 * h, .022 * h, .004 * h], m, 8); B = [Bag() for _ in cols] + [Bag()]
    for i in range(tiers):
        t = i / tiers; R = h * w * (1 - t) ** .85 + .02 * h; z = h * (.14 + .83 * t); n = int(9 + 7 * (1 - t))
        for k in range(n):
            a = 2 * PI * (k + rd.random() * .7) / n; l = R * rd.uniform(.7, 1.12); d = V3((math.cos(a), math.sin(a), 0)); s = V3((-d.y, d.x, 0)); b = B[rd.randrange(len(cols))]
            for j in range(5):   # needles in tufts along the bough
                q = (j + 1) / 5; p = V3((0, 0, z)) + d * l * q + V3((0, 0, -drop * l * q * q)); ww = l * .20 * (1.25 - q * .8); e = d * l * .26; V = [p - s * ww + V3((0, 0, -.05 * l)), p + e * .5 + V3((0, 0, .06 * l)), p + s * ww + V3((0, 0, -.05 * l)), p + e + V3((0, 0, -.14 * l))]; b.add(V, [(0, 1, 3), (1, 2, 3)]); top = snow is not None and rd.random() < .72
                if top: B[-1].add([v + V3((0, -.01, .035 * h * (1 - t) + .02)) - d * .02 for v in V], [(0, 1, 3), (1, 2, 3)])
    [b.done(mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols) if b.n]
    if B[-1].n: B[-1].done(mat(snow, .8, c2=snow, bump=0))
def grass(n, h, w, cols, seed, lean=.35, bw=.05):
    rd = np.random.default_rng(seed); B = [Bag() for _ in cols]
    for i in range(n):
        x, y = rd.normal() * w * .33, rd.normal() * .22; H = h * rd.uniform(.45, 1) * (1 - .4 * abs(x) / w); a = x / w * 1.2 + rd.normal() * lean; b = bw * rd.uniform(.7, 1.3); V = []; k = 4
        for j in range(k + 1): t = j / k; ox = a * H * t * t * .7; V += [(x + ox - b * (1 - t), y, H * t), (x + ox + b * (1 - t), y + .02, H * t)]
        B[i % len(cols)].add(V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(k)])
    [b.done(mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols)]
def fern(h, n, cols, seed):
    rd = np.random.default_rng(seed); B = [Bag() for _ in cols]
    for i in range(n):
        a = 2 * PI * i / n + rd.uniform(-.2, .2); L = h * rd.uniform(.8, 1.3); d = V3((math.cos(a), math.sin(a) * .7, 0)); b = B[i % len(cols)]
        for j in range(13):
            t = (j + .4) / 13; p = d * L * t * .85 + V3((0, 0, h * math.sin(t * 2.3) * (.75 + .35 * (i % 3) / 2))); s = (V3((-d.y, d.x, 0)) + V3((0, 0, .35))) * L * .30 * (1.05 - t) ** .7; b.add([p - s, p + d * .10 * h + V3((0, 0, .04 * h)), p + s, p - d * .09 * h - V3((0, 0, .03 * h))], [(0, 1, 2, 3)])
    [b.done(mat(c, 1, c2=c, bump=0)) for b, c in zip(B, cols)]
def bush(r, cols, seed, n=1500, s=.13, berries=None):
    rd = np.random.default_rng(seed); C = [(rd.normal() * r * .5, rd.normal() * r * .3, r * rd.uniform(.35, .75), r * rd.uniform(.35, .6)) for _ in range(7)]; leaves(C, n, s, [mat(c, .9, c2=c, bump=0) for c in cols], rd)
    if berries:
        for i in range(26): c = C[i % 7]; ball(c[0] + rd.normal() * c[3] * .7, c[1] - c[3] * .85, c[2] + rd.normal() * c[3] * .5, .045, em('berry%x' % berries, berries, .8), n=5)
def flowers(n, h, w, col, seed, stem=0x4a6a3a, e=0):
    rd = np.random.default_rng(seed); grass(n * 2, h * .7, w, (stem, 0x34503a), seed + 1); m = em('fl%x' % col, col, e) if e else mat(col, .8, c2=col, bump=0); y_ = mat(0xf4d060, .8, bump=0); B, Y = Bag(), Bag()
    for i in range(n):
        x, z, y = rd.normal() * w * .32, h * rd.uniform(.6, 1.05), -.25 - .1 * rd.random(); sweep([(x * .8, y, 0), (x, y, z)], [.012, .010], mat(stem, 1), 4); r = .075 * rd.uniform(.8, 1.3)
        for k in range(5): a = 2 * PI * k / 5 + i; c = np.array((x + math.cos(a) * r, y - .02, z + math.sin(a) * r)); B.add([c + (-r * .7, 0, 0), c + (0, -.01, -r * .7), c + (r * .7, 0, 0), c + (0, -.01, r * .7)], [(0, 1, 2, 3)])
        Y.add(np.array([(x - .03, y - .05, z), (x, y - .05, z - .03), (x + .03, y - .05, z), (x, y - .05, z + .03)]), [(0, 1, 2, 3)])
    B.done(m); Y.done(y_)
def shroom(x, y, h, r, cap, stalk=0xe4d8c0, spots=None, e=0, seed=0, lean=0):
    m = em('sh%x' % cap, cap, e) if e else mat(cap, .5, c2=int(cap * .6) & 0xffffff if False else cap, sc=8, bump=.1); sweep([(x, y, -.03), (x + lean * h * .4, y, h * .5), (x + lean * h, y, h * .92)], [r * .30, r * .20, r * .17], mat(stalk, .8, c2=0xa8957c), 10); lathe(x + lean * h, y, h * .8, [(0, .55 * r), (r * .35, .52 * r), (r * .72, .36 * r), (r * .96, .08 * r), (r, -.06 * r), (r * .9, -.08 * r), (r * .3, .04 * r), (0, .05 * r)], m, 20)
    if spots:
        rd = random.Random(seed)
        for i in range(9): a, t = rd.uniform(3.3, 6.1), rd.uniform(.2, .8); ball(x + lean * h + math.cos(a) * r * t, y + math.sin(a) * r * t, h * .8 + r * .56 * (1 - t ** 2.2), r * .10, mat(spots, .7), (1, 1, .5), 6)
# ---- stone
def stone(name, c, c2, g=None, sc=2.2): return rockm(name, c, c2, g if g is not None else c, sc)
def boulder(x, y, z, r, m, s=(1, 1, 1), seed=0, k=.45, sharp=1.0):
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
        for v in bm.verts: q = v.co * sharp * 1.1 + V3((seed * 3.1, seed, 0)); d = rg(q, 4); c = noise.cell(q * 1.4) * .10; v.co *= r * (1 - k * .5 + k * .42 * d + c)
    o = obj(mesh(f), m, (x, y, z)); o.scale = s; return o
def bricks(w, h, d, m, seed, bw=.6, bh=.3, gone=None, x0=0, z0=0, y=0, arc=None):   # a wall of separate stones; gone(x, z) → True where the stones have fallen
    rd = random.Random(seed); n = 0
    for j in range(int(h / bh)):
        x = -w / 2 - (bw * .5 if j % 2 else 0)
        while x < w / 2:
            b = bw * rd.uniform(.7, 1.25); a0, a1 = max(-w / 2, x), min(w / 2, x + b); x += b
            if a1 - a0 < .1: continue
            cx, cz = (a0 + a1) / 2, (j + .5) * bh
            if gone and gone(cx, cz): continue
            box(x0 + cx, y + rd.uniform(-.03, .03), z0 + cz, a1 - a0 - .025, d * rd.uniform(.92, 1.05), bh - .025, m, (rd.uniform(-.01, .01), rd.uniform(-.015, .015), 0), .045); n += 1
def column(x, y, r, h, m, broken=True, seed=0, flutes=12, base=True):
    if base: box(x, y, .12, r * 3, r * 3, .24, m); lathe(x, y, .24, [(0, 0), (r * 1.35, 0), (r * 1.4, .08), (r * 1.1, .18), (0, .18)], m, 24)
    def f(u, v): a = 2 * PI * u; k = 1 + .06 * math.cos(a * flutes) + .05 * fb((math.cos(a) * 2 + seed, math.sin(a) * 2, v * h), 4); top = h * (1 - (.10 * (1 + fb((math.cos(a) * 1.4, math.sin(a) * 1.4, seed + 5), 3)) if broken else 0) * (v > .97)); R = r * k * (1 - .12 * v); return (x + math.cos(a) * R, y + math.sin(a) * R, .4 + top * v)
    grid(f, m, 72, 40); p = lambda u, v: tuple(np.array(f(u, 1)) * (1 - v) + np.array((x, y, .4 + h * .97)) * v); grid(p, m, 72, 3)
    if not broken: box(x, y, .4 + h + .1, r * 2.6, r * 2.6, .2, m); lathe(x, y, .4 + h - .25, [(r * .9, 0), (r * 1.3, .25), (0, .25)], m, 24)
def arch(w, h, d, m, seed, gone=0, th=.55, keys=13):   # two piers and a ring of wedge stones
    r = w / 2; hz = h - r - th
    for s in (-1, 1): bricks(th * 1.25, hz, d, m, seed + s, .8, .36, x0=s * (r + th * .55)); box(s * (r + th * .55), 0, hz + .08, th * 1.6, d * 1.15, .16, m)
    for i in range(keys):
        if i in (gone or ()): continue
        a = PI * (i + .5) / keys; box(math.cos(a) * (r + th * .5), 0, hz + .16 + math.sin(a) * (r + th * .5), th, d, PI * (r + th * .5) / keys - .03, m, (0, -a, 0), .05)
    return hz
def ivy(pts, cols, seed, n=700, s=.13, r=.32): rd = np.random.default_rng(seed); leaves([(x, y, z, r * rd.uniform(.6, 1.3)) for x, y, z in pts], n, s, [mat(c, .9, c2=c, bump=0) for c in cols], rd)
def crystal(x, y, h, r, m, tilt=0, ta=0, n=6, z=-.1):
    lathe(x, y, z, [(0, 0), (r * .82, 0), (r, h * .30), (r * .86, h * .72), (r * .30, h * .93), (0, h)], m, n, (math.sin(ta) * tilt, math.cos(ta) * tilt, ta)); o = bpy.context.scene.collection.objects[-1]; [setattr(p, 'use_smooth', False) for p in o.data.polygons]; return o
def cmat(name, c, c2, e=.5):   # crystal: glows from within, darker at the foot
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new('CR' + name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .12; g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = hexc(c2); r.color_ramp.elements[1].color = hexc(c); L.new(s.outputs[2], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = e; MATS[name] = m; return m
def cluster(n, h, r, m, seed, w=1.0, tilt=.6):
    rd = random.Random(seed)
    for i in range(n): x = rd.uniform(-1, 1) * w; k = 1 - abs(x) / w * .6; crystal(x, rd.uniform(-.3, .3) * w, h * k * rd.uniform(.55, 1), r * rd.uniform(.6, 1.2) * k, m, abs(x) / w * tilt + .05, 0 if x > 0 else PI)
def flame(x, y, z, s, c=0xffa03a, c2=0xffe07a, seed=1):
    def f(col, k, e): lathe(x, y - .02 * (1 - k), z, [(0, 0), (.16 * k * s, .06 * s), (.20 * k * s, .20 * s), (.13 * k * s, .42 * s * k), (.05 * k * s, .62 * s * k), (0, .78 * s * k)], em('fire%x' % col, col, e), 12)
    f(c, 1, 2.2); o = lathe(x, y - .16 * s, z, [(0, 0), (.09 * s, .06 * s), (.10 * s, .18 * s), (.05 * s, .34 * s), (0, .46 * s)], em('fire%x' % c2, c2, 3.4), 12); lamp(x, y - .5 * s, z + .4 * s, 40 * s, c, .1)
def skull(x, y, z, s, m, horns=None, rot=0, eye=None):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4)
    def b(p, r, k, mm=m): o = ball(0, 0, 0, r, mm, n=14); o.matrix_world = M @ Matrix.Translation(p) @ Matrix.Diagonal((*k, 1)); return o
    b((0, .1, .62), .46, (1, 1.1, .92)); b((0, -.24, .36), .27, (1.05, .9, .8)); b((0, -.34, .14), .22, (1.0, .7, .55)); dk = em('dark', 0x0c0810, 0); [b((q * .17, -.40, .50), .115, (1.1, .7, 1), eye or dk) for q in (-1, 1)]; b((0, -.47, .34), .05, (.8, .6, 1.5), dk); [b((q * .055, -.49, .13), .035, (.55, .5, 1.6), dk) for q in (-2, -1, 0, 1, 2)]; [b((q * .33, -.2, .40), .13, (.8, 1.4, .7)) for q in (-1, 1)]
    if horns:
        for q in (-1, 1): sweep([M @ V3((q * a, b_, c)) for a, b_, c in horns], [s * .13 * (1 - i / len(horns)) + .012 * s for i in range(len(horns))], mat(0x8a7a68, .7, c2=0x3a2e30, sc=9), 9)
def ribs(n, r, l, m, x0=0, step=.5, turn=.95):
    b4 = set(bpy.data.objects); ribs_(n, r, l, m, x0, step); q = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(q); [setattr(o, 'parent', q) for o in set(bpy.data.objects) - b4 if o is not q]; q.rotation_euler = (0, 0, turn)
def ribs_(n, r, l, m, x0, step):
    sweep([(x0 - .3 + step * i, .2, r * 1.75 + .12 * math.sin(i)) for i in range(n + 1)], [.13] * (n + 1), m, 8)
    for i in range(n):
        x = x0 + step * i; k = 1 - .10 * abs(i - n * .4)
        for s in (-1, 1): sweep([(x, .2, r * 1.75 * k), (x + .05, .2 + s * r * .75, r * 1.45 * k), (x + .1, .2 + s * r, r * .8 * k), (x + .16, .2 + s * r * .8, .0)], [.09, .085, .07, .03], m, 7)
def lanternp(h, c=0xffb850, wood=None):
    w = wood or WOOD(0x6a4630, 0x2e1c18); sweep([(0, 0, -.05), (.03, 0, h * .6), (0, 0, h)], [.07, .06, .05], w, 8); sweep([(0, 0, h * .92), (.30, 0, h * 1.02), (.55, 0, h * .97)], [.045, .04, .03], w, 7); sweep([(-.04, 0, h * .72), (.26, 0, h * .99)], [.03, .03], w, 6); x = .52; z = h * .97; sweep([(x, 0, z), (x, 0, z - .16)], [.012, .012], STEEL(), 5); lathe(x, 0, z - .30, [(0, .16), (.05, .14), (.17, 0), (.15, -.01), (0, 0)], mat(0x3a2c30, .6), 6); cyl(x, 0, z - .46, .105, .27, em('lan%x' % c, c, 2.6), .085, 6); lathe(x, 0, z - .62, [(0, 0), (.13, 0), (.12, .04), (0, .05)], mat(0x3a2c30, .6), 6)
    for k in range(6): a = PI * k / 3; sweep([(x + math.cos(a) * .12, math.sin(a) * .12, z - .60), (x + math.cos(a) * .135, math.sin(a) * .135, z - .30)], [.012, .012], mat(0x2a2024, .6), 4)
    lamp(x, -.3, z - .45, 16, c, .1)
def house(w, h, d, wall, roof, seed, lit=0xffc060, lean=.03, floors=3):
    rd = random.Random(seed); r0 = bpy.data.objects.new('h', None); bpy.context.scene.collection.objects.link(r0); before = set(bpy.data.objects); hh = h / floors; W = w; wd = WOOD(0x4e3428, 0x24161a); lm = em('win%x' % lit, lit, 2.0); dk = mat(0x1c1a2c, .3); z = 0
    for f in range(floors):
        box(0, 0, z + hh / 2, W, d, hh, wall, bev=.02); [box(s * W / 2, -d / 2, z + hh / 2, .13, .12, hh, wd) for s in (-1, 1)]; box(0, -d / 2, z + hh, W + .2, .16, .15, wd); n = max(1, int(W / 1.0))
        for i in range(n):
            x = (i + .5) / n * W - W / 2; on_ = rd.random() < .62; box(x, -d / 2 - .01, z + hh * .5, .46, .06, .66, lm if on_ else dk, bev=.01); [box(x + a, -d / 2 - .05, z + hh * .5, .05, .05, .72, wd, bev=0) for a in (-.25, 0, .25)]; [box(x, -d / 2 - .05, z + hh * .5 + b, .52, .05, .05, wd, bev=0) for b in (-.36, 0, .36)]
            if i < n - 1: box(x + W / n / 2, -d / 2, z + hh / 2, .07, .07, hh * 1.05, wd, (0, rd.choice((-.5, 0, .5)), 0), 0)
        z += hh; W += .32
    H = w * .85 + .6; B = Bag()
    for s in (-1, 1): p = [(0, z + H), (s * (W / 2 + .35), z - .15)]; o = box((p[0][0] + p[1][0]) / 2, 0, (p[0][1] + p[1][1]) / 2, math.hypot(p[1][0], H + .15), d + .5, .14, roof, (0, math.atan2(p[0][1] - p[1][1], p[1][0]) if s > 0 else -math.atan2(p[0][1] - p[1][1], -p[1][0]), 0))
    me = bpy.data.meshes.new('gb'); me.from_pydata([(-W / 2, -d / 2, z), (W / 2, -d / 2, z), (0, -d / 2, z + H - .1), (-W / 2, d / 2, z), (W / 2, d / 2, z), (0, d / 2, z + H - .1)], [], [(0, 1, 2), (3, 5, 4)]); obj(me, wall); box(0, -d / 2 - .02, z + H * .36, .5, .08, .6, lm, bev=.01); box(W * .28, 0, z + H * .75, .42, .42, H * .7, mat(0x7a5a58, .9, c2=0x4a3440), bev=.02); box(-w * .2, -d / 2 - .03, .62, .7, .1, 1.24, WOOD(0x6a4028, 0x2c1a16)); lamp(0, -d / 2 - .8, 1.9, 24, lit, .2)
    for o in set(bpy.data.objects) - before:
        if o.parent is None: o.parent = r0
    r0.rotation_euler = (0, lean, 0); return r0
def gear(x, y, z, r, w, m, n=16, rx=PI / 2, ry=0):
    V = []; F = []; k = n * 4
    for s in (-1, 1):
        for i in range(k): a = 2 * PI * i / k; R = r if i % 4 < 2 else r * .86; V.append((math.cos(a) * R, math.sin(a) * R, s * w / 2))
        for i in range(k): a = 2 * PI * i / k; V.append((math.cos(a) * r * .62, math.sin(a) * r * .62, s * w / 2))
    for i in range(k): j = (i + 1) % k; F += [(i, j, k * 2 + j, k * 2 + i), (k + j, k + i, k * 3 + i, k * 3 + j), (k + i, k + j, j, i), (k * 2 + i, k * 2 + j, k * 3 + j, k * 3 + i)]
    me = bpy.data.meshes.new('gr'); me.from_pydata(V, [], F); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X'); obj(me, m).matrix_world = M; lathe(0, 0, 0, [(0, -w * .7), (r * .2, -w * .7), (r * .2, w * .7), (0, w * .7)], m, 16).matrix_world = M
    for i in range(6): a = PI * i / 3; o = box(0, 0, 0, r * 1.3 / 2, r * .12, w * .7, m); o.matrix_world = M @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((r * .36, 0, 0))
def drift(w, h, m, seed, d=1.2):
    grid(lambda u, v: ((u - .5) * w, (v - .5) * d * 2, h * math.sin(PI * min(1, max(0, u))) ** 1.3 * max(0, 1 - (2 * v - 1) ** 2) * (1 + .4 * fb((u * 4 + seed, v * 2, seed), 4)) - .04), m, 70, 24)
def spike(x, y, h, r, m, seed, lean=0, k=.35):   # a tooth of stone or ice
    def f(u, v): a = 2 * PI * u; q = (1 - v) ** .8; R = r * q * (1 + k * (rg((math.cos(a) * .9 + seed, math.sin(a) * .9, v * h / r * .25 + seed), 5) - .8)); return (x + lean * h * v ** 1.5 + math.cos(a) * R, y + math.sin(a) * R, -.1 + h * v)
    grid(f, m, 80, 80)
def balbal_(s, m, sword=True):
    r0 = bpy.data.objects.new('b', None); bpy.context.scene.collection.objects.link(r0); before = set(bpy.data.objects); from cliff import balbal; MATS['balbal'] = m; balbal(0, 0, .3)
    for o in set(bpy.data.objects) - before:
        if o.parent is None: o.parent = r0
    r0.scale = (s, s, s); return r0
def banner(h, c, c2, seed, m=None):
    sweep([(0, 0, -.05), (0, 0, h)], [.06, .045], m or WOOD(), 8); ball(0, 0, h + .06, .09, GOLD(), n=8); sweep([(-.1, 0, h * .95), (.95, 0, h * .97)], [.03, .025], m or WOOD(), 6)
    def f(u, v): return (.02 + u * .85 + .05 * v * math.sin(v * 5 + seed), .05 * math.sin(v * 6 + u * 3), h * .94 - v * h * .5 * (1 - .16 * abs(math.sin(u * PI * 2.5)) * (v > .9)))
    grid(f, mat(c, .9, c2=c, sc=9, bump=.2), 24, 30); ball(.44, -.09, h * .70, .16, mat(c2, .7), (1, .15, 1), 12); [sweep([(.44 + s * .05, -.1, h * .70 - .12), (.44 + s * .28, -.1, h * .70 + .05), (.44 + s * .2, -.1, h * .70 + .28)], [.03, .03, .015], mat(c2, .7), 5) for s in (-1, 1)]
def shadowless(o): return o
sys.modules['landsmain'] = sys.modules[__name__]
if __name__ == '__main__': sys.modules['lands'] = sys.modules['__main__']
from landlist import PROPS, MARK, FAR, NEAR, AMB   # what each land has
if __name__ == '__main__': import land41   # V41: four more giants a land, spans over the road, boughs before the lens
# ---- pictures
def light(th, kind):
    A = AMB[th]; w = bpy.context.scene.world; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = hexc(A['sky']); b.inputs[1].default_value = A.get('sk', .75)
    def sn(d, e, c, a=.06): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = V3(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    sn((.75, -.85, .95), A.get('ke', 4.2), A['key']); sn((-.9, .7, .55), A.get('re', 2.6), A['rim'], .15); sn((-.6, -1, .25), .7, A['sky'], .3)
def shot(f, x0, x1, z0, z1, px, smp=14, depth=False):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; w, h = x1 - x0, z1 - z0; el = .10; o.location = ((x0 + x1) / 2, -D * math.cos(el) * 12, (z0 + z1) / 2 + D * 12 * math.sin(el)); o.rotation_euler = (PI / 2 - el, 0, 0); c.ortho_scale = max(w, h); c.clip_end = 3000
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = smp; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = round(w * px) * S_, round(h * px) * S_; r.filepath = f; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); s.view_settings.view_transform = 'Standard'
    [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']; bpy.ops.render.render(write_still=True)
def ground_(m=None):   # catches light, unseen
    fl = obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-40, -9, -.03), (40, -9, -.03), (40, 9, -.03), (-40, 9, -.03))])), mat(m or 0x4a4a40)); fl.visible_camera = False
if __name__ == '__main__':
    th, kind = int(sys.argv[1]), sys.argv[2]; want = sys.argv[3:]; os.makedirs('w/l', exist_ok=True); t = time.time()
    if kind in ('prop', 'all'):
        for n, (fn, w, h) in PROPS[th].items():
            if want and n not in want: continue
            scene(); random.seed(7); fn(); ground_(AMB[th].get('gr')); light(th, 'prop'); k_ = 1.34 if n[0] == 't' else 1.24; h = h * 1.07 + .1; shot(f'w/l/{th}_{n}.png', -w * k_ / 2, w * k_ / 2, -.02, h, PX); print('BITTI', th, n, round(time.time() - t), flush=True)
    for K, T, px in (('mark', MARK, 3), ('far', FAR, 4), ('near', NEAR, 6)):
        if kind in (K, 'all'):
            for n, (fn, w, h, z0) in T[th].items():
                if want and n not in want: continue
                scene(); random.seed(5); fn(w); light(th, K); shot(f'w/l/{th}_{n}.png', -w / 2, w / 2, z0, z0 + h, px, 12); print('BITTI', th, n, round(time.time() - t), flush=True)
