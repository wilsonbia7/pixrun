"""The places behind the game's pages, each a tall picture of a real room, on the menu's art grid. python rooms.py <room…> → w/r/<room>.png (two samples a side
to an art pixel) and w/r/<room>_<patch><n>.png, the parts that move (a smith's arm, a fire); python3 rooms.py pack → scripts/v38roomart.js.
The camera stands level, so walls stay upright: row(z, d) = HR + (EYE - z) * F / d. ROOMS: what is built, PATCH: (x, y, w, h, frames) in art pixels."""
import sys, os, time, math
W, H, S = 300, 650, 2; F, EYE, HR, CD = 760, 1.9, 190, 9.0
PATCH = {'demir': dict(usta=(28, 128, 112, 158, 4), ates=(178, 150, 122, 130, 4)), 'yurt': dict(ates=(84, 236, 132, 118, 4)), 'oba': dict(ates=(10, 236, 112, 112, 4)), 'pazar': dict(tuccar=(92, 128, 116, 150, 2)), 'meydan': dict(mesA=(8, 118, 62, 92, 4), mesB=(230, 118, 62, 92, 4))}
ALL = ('demir', 'pazar', 'cadir', 'yurt', 'meydan', 'magara', 'oba', 'masa', 'ata')
COLS = dict(demir=128, pazar=144, cadir=112, yurt=128, meydan=96, magara=112, oba=128, masa=112, ata=112)
if 'pack' in sys.argv:
    import base64, io, numpy as np; from PIL import Image, ImageFilter; from pix import quant
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    def art(f):
        A = np.asarray(Image.open(f).convert('RGB'), float); h, w = A.shape[0] // S, A.shape[1] // S; A = A[:h * S, :w * S].reshape(h, S, w, S, 3).mean((1, 3)); A = 255 * (A / 255) ** .80; g = np.asarray(Image.fromarray(A.astype('uint8')).filter(ImageFilter.GaussianBlur(7)), float); A = 255 - (255 - A) * (255 - np.clip(g - 96, 0, 255) * .5) / 255
        A = np.asarray(Image.fromarray(np.clip(A, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.1, 95, 1)), float); m = A.mean(-1, keepdims=True); A = np.clip(m + (A - m) * 1.08, 0, 255); return np.clip((A - 128) * 1.06 + 131, 0, 255)
    b = lambda im: (lambda q: (im.save(q, 'WEBP', lossless=True, quality=100, method=6), base64.b64encode(q.getvalue()).decode())[1])(io.BytesIO())
    B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; out = []
    for n in ALL:
        if not os.path.exists(f'w/r/{n}.png'): continue
        A = art(f'w/r/{n}.png'); L = [(k, i, art(f'w/r/{n}_{k}{i}.png')) for k, p in PATCH.get(n, {}).items() for i in range(p[4]) if os.path.exists(f'w/r/{n}_{k}{i}.png')]
        big = np.concatenate([A.reshape(-1, 3)] + [q.reshape(-1, 3)[::5] for _, _, q in L]); big = big[:len(big) // 300 * 300].reshape(-1, 300, 3); I = Image.fromarray(big.astype('uint8')); pal = I.quantize(COLS[n], Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE)
        def q(a, x=0, y=0): h, w = a.shape[:2]; d = np.tile(B, (H // 4 + 2, W // 4 + 2))[y % 4:y % 4 + h, x % 4:x % 4 + w, None] * 8; return Image.fromarray(np.clip(a + d, 0, 255).astype('uint8')).quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
        im = q(A); im.save(f'w/r/{n}_px.png'); s = f"{n}: {{ i: '{b(im)}'"; ps = []
        for k, p in PATCH.get(n, {}).items():
            Q = [a for kk, i, a in L if kk == k]
            if len(Q) == p[4]: st = Image.new('RGB', (p[2] * p[4], p[3])); [st.paste(q(a, p[0], p[1]).crop((0, 0, p[2], p[3])), (i * p[2], 0)) for i, a in enumerate(Q)]; st.save(f'w/r/{n}_{k}_px.png'); ps.append(f"{k}: [{p[0]}, {p[1]}, {p[2]}, {p[3]}, {p[4]}, '{b(st)}']")
        out.append(s + (', p: { ' + ', '.join(ps) + ' }' if ps else '') + ' }'); print(n, len(out[-1]) // 1024, 'KB')
    open('../../scripts/v38roomart.js', 'w').write('/* made by art/v38/rooms.py pack: the places behind the pages, one file pixel = one art pixel. i: the picture, p: what moves in it [x, y, w, h, frames, strip] */\nconst ROOMS = {' + ',\n'.join(out) + '};\n'); sys.exit()
import hero as HH; from cliff import *; from lands import *; import heroes16 as H16; from heroes16 import HERO, beard, hair, headf, dome, rim, cloth, kaf, robe, capelet, widesleeve, shape, slab, circ, pose, cap_, furband
rd = random.Random(3); em_ = em
wood = lambda n, a, b, s=(1, 1, 6): mat(a, .8, c2=b, sc=4, bump=.45, stretch=s)
DK, MD, LT = (0x4a2e1e, 0x24140e), (0x6e4528, 0x3a2214), (0x8e5e36, 0x54331c)
def put(x, y, z, f, *a, s=1, rot=0, **k):   # build something at the origin, then carry it to its place
    b4 = set(bpy.data.objects); f(*a, **k); q = bpy.data.objects.new('p', None); bpy.context.scene.collection.objects.link(q); [setattr(o, 'parent', q) for o in set(bpy.data.objects) - b4 if o is not q and o.parent is None]; q.location = (x, y, z); q.scale = (s,) * 3; q.rotation_euler = (0, 0, rot); return q
def folk(cfg, x, y, z, s=1, rot=0): HH.C, HH.COL = cfg['c'], cfg['col']; HH.PH = 0; return put(x, y, z, HH.hero, s=s, rot=rot)
def fist(J, P, k='R'): a, b = V3(J[f'wrist.{k}.head']), V3(J[f'finger3-1.{k}.head']); return a.lerp(b, 1.0) + V3((0, -.02, -.02)), V3(P['arm'][k]['up']).normalized()
# ---------- things
def blade(M, L=1.0, kind=0, m=None):   # a sword on a wall or a rack: M carries it, point down -z
    st = m or STEEL(); go_ = GOLD(); at = lambda x, z, y=0: M @ V3((x, y, z)); n = 26; cv = [.0, .16, .30][kind % 3]; w = [.036, .042, .050][kind % 3]
    P = [(lambda t: (cv * t * t * .6, -L * t, w * (1 - max(0, t - .82) / .18 * (.96 if kind % 3 == 0 else .85)) * (1.18 if kind % 3 == 2 and t > .7 and t < .9 else 1)))(i / n) for i in range(n + 1)]
    me = bpy.data.meshes.new('bl'); V = [at(x + q * h, z, y) for x, z, h in P for q, y in ((-1, 0), (0, -.012), (1, 0), (0, .012))]; Fa = [(i * 4 + a, i * 4 + (a + 1) % 4, i * 4 + 4 + (a + 1) % 4, i * 4 + 4 + a) for i in range(n) for a in range(4)]; me.from_pydata([tuple(v) for v in V], [], Fa); obj(me, st)
    sweep([at(-.12, .01), at(0, .022), at(.12, .01)], [.016, .020, .016], go_, 8); sweep([at(0, .02), at(0, .22)], [.017, .019], DLEA(), 8); ball(*at(0, .245), .030, go_, n=8)
def rmat(x, y, z, ry=0, rz=0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y')
def rshield(x, y, z, r, a, b, k=8):
    M = [mat(a, .7, c2=H16.dk(a), sc=8), mat(b, .7, c2=H16.dk(b), sc=8)]
    for i in range(k): A = [(0, 0)] + [(r * math.cos(t), r * math.sin(t)) for t in np.linspace(2 * PI * i / k, 2 * PI * (i + 1) / k, 6)]; me = bpy.data.meshes.new('s'); me.from_pydata([(x + q, y - .03 * (1 - math.hypot(q, w) / r), z + w) for q, w in A], [], [tuple(range(len(A)))]); obj(me, M[i % 2])
    sweep([(x + r * math.cos(t), y - .01, z + r * math.sin(t)) for t in np.linspace(0, 2 * PI, 40)], [.026] * 40, met('irn', 0x6a7080, .4, 0x3a4050), 8); ball(x, y - .03, z, r * .24, GOLD(), (1, .6, 1), 14)
def barrel(x, y, z, r=.3, h=.8, c=MD):
    n = 14; w = wood('b', *c)
    for i in range(n): a = 2 * PI * i / n; me = bpy.data.meshes.new('st'); V = [((r * (1 + .18 * math.sin(PI * t))) * math.cos(a + q * PI / n * .94) + x, (r * (1 + .18 * math.sin(PI * t))) * math.sin(a + q * PI / n * .94) + y, z + h * t) for t in np.linspace(0, 1, 7) for q in (-1, 1)]; me.from_pydata(V, [], [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(6)]); obj(me, w, smooth=True)
    [lathe(x, y, z + h * t, [(r * k, -.025), (r * k + .012, -.025), (r * k + .012, .025), (r * k, .025)], met('irn', 0x6a7080, .4, 0x3a4050), 28) for t, k in ((.12, 1.09), (.5, 1.20), (.88, 1.09))]
def candle(x, y, z, h=.16, r=.035, e=26, s=1): cyl(x, y, z + h / 2, r, h, mat(0xf0dcae, .5, c2=0xd8b880), n=12); flame(x, y, z + h, .16 * s); lamp(x, y - .12, z + h + .12, e, 0xffa850, .05)
def boards(x0, x1, y, z0, z1, c, seed, n=7, vert=False, gap=.012, d=.08):   # a wall of planks
    r = random.Random(seed); m = [wood('w', c[0], c[1], (1, 1, 6) if vert else (6, 1, 1)), wood('w2', GM_(c[0], .86), GM_(c[1], .9), (1, 1, 6) if vert else (6, 1, 1)), wood('w3', GM_(c[0], 1.14), c[1], (1, 1, 6) if vert else (6, 1, 1))]
    for i in range(n):
        if vert: w = (x1 - x0) / n; box(x0 + (i + .5) * w, y + r.uniform(-.012, .012), (z0 + z1) / 2, w - gap, d, z1 - z0, m[r.randrange(3)], bev=.014)
        else: h = (z1 - z0) / n; box((x0 + x1) / 2, y + r.uniform(-.012, .012), z0 + (i + .5) * h, x1 - x0, d, h - gap, m[r.randrange(3)], bev=.014)
GM_ = lambda c, k: sum(min(255, int(((c >> q) & 255) * k)) << q for q in (16, 8, 0))
def studs(P, y, r=.03): [ball(x, y, z, r, GOLD(), (1, .6, 1), 8) for x, z in P]
def kil(x0, x1, y0, z0, y1, z1, a=0x8a2024, b=0xe0a848, c=0x24384e, rows=9, seed=1, sag=0, nx=40):   # a woven kilim, from edge to edge: bands of stepped lozenges
    T = np.zeros((rows * 10, 80, 3)); K = [np.array(tex.H3(q), float) for q in (a, b, c, 0xe8d8b4, H16.dk(a))]; r = random.Random(seed)
    for j in range(rows * 10):
        k = j // 10; v = j % 10; base = K[[0, 4, 2, 0, 4][k % 5]]
        for i in range(80):
            u = i % 16; d = abs(u - 8) + abs(v - 5) * 1.4; T[j, i] = K[3] if d < 1.8 else K[1] if d < 3.6 else K[2 if k % 5 != 2 else 0] if d < 5.6 else base
            if v in (0,): T[j, i] = K[1]
            if i < 4 or i > 75: T[j, i] = K[4] if (j // 3) % 2 else K[1]
    m = pic(f'kil{a}{c}{rows}', T, None, .95, .5); grid(lambda u, v: (x0 + (x1 - x0) * u, y0 + (y1 - y0) * v - .02 * math.sin(u * 9 + seed), z0 + (z1 - z0) * v - sag * math.sin(PI * u)), m, nx, 24); me = bpy.context.scene.collection.objects[-1].data
    uv = me.uv_layers.new(name='uv'); [uv.data[l].uv.__setitem__(slice(0, 2), ((me.vertices[me.loops[l].vertex_index].co.x - x0) / (x1 - x0), 1 - (me.vertices[me.loops[l].vertex_index].index // (nx + 1)) / 24)) for l in range(len(me.loops))]
    fm = mat(b, .9, c2=GM_(b, .7)); [sweep([(x0 + (x1 - x0) * (i + .5) / 44, y1, z1), (x0 + (x1 - x0) * (i + .5) / 44 + r.uniform(-.01, .01), y1 - .01, z1 - .09)], [.008, .006], fm, 5) for i in range(44)] if abs(z1 - z0) > .3 else None
def jar(x, y, z, s, c, lid=None): pot(x, y, z, s, c); lid and ball(x, y, z + .62 * s, .11 * s, mat(lid, .8), (1, 1, .5), 10)
def flask(x, y, z, s, c): lathe(x, y, z, [(0, 0), (.09, .01), (.12, .08), (.11, .16), (.045, .23), (.04, .32), (.055, .34), (0, .34)], mat(c, .15, em=.9), 16, sc=s); cyl(x, y, z + .37 * s, .035 * s, .07 * s, WOOD())
def coins(x, y, z, r, n, seed, s=.05):
    q = random.Random(seed); g = [GOLD(), met('gold2', 0xf0b850, .25, 0xc07a28)]
    for i in range(n): a = q.uniform(0, 6.28); d = r * math.sqrt(q.random()); h = max(0, (1 - d / r)) * r * .45; cyl(x + math.cos(a) * d, y + math.sin(a) * d * .7, z + h * q.random() ** .5 + .01, s, .014, g[i % 2], n=10, rot=(q.uniform(-.7, .7), q.uniform(-.7, .7), 0))
def frame(m=None): scene(); random.seed(5); np.random.seed(5); b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = hexc(m or 0x3a3258); b.inputs[1].default_value = .42
# ---------- people
SM_P = [pose(R=dict(w=(-.34, -.30, 1.90), el=(-1, .1, .2), hand=(.05, -.2, 1), up=(.1, .75, .75), curl=80), L=dict(w=(.22, -.52, 1.16), el=(.8, .4, -.3), hand=(-.5, -.8, -.1), up=(0, -.1, 1), curl=70), spine03=[(Z, -10), (X, -4)], head=[(X, 10), (Z, 6)]),
        pose(R=dict(w=(-.30, -.46, 1.70), el=(-1, .1, -.2), hand=(.1, -.7, .7), up=(.1, .1, 1), curl=80), L=dict(w=(.22, -.52, 1.16), el=(.8, .4, -.3), hand=(-.5, -.8, -.1), up=(0, -.1, 1), curl=70), spine03=[(Z, -2), (X, 4)], head=[(X, 14), (Z, 2)]),
        pose(R=dict(w=(-.10, -.52, 1.25), el=(-1, .2, -.3), hand=(.35, -.9, -.1), up=(.45, -.85, .3), curl=80), L=dict(w=(.22, -.52, 1.16), el=(.8, .4, -.3), hand=(-.5, -.8, -.1), up=(0, -.1, 1), curl=70), spine03=[(Z, 10), (X, 12)], head=[(X, 16), (Z, -4)]),
        pose(R=dict(w=(-.18, -.50, 1.42), el=(-1, .2, -.3), hand=(.2, -.9, .3), up=(.3, -.5, .8), curl=80), L=dict(w=(.22, -.52, 1.16), el=(.8, .4, -.3), hand=(-.5, -.8, -.1), up=(0, -.1, 1), curl=70), spine03=[(Z, 5), (X, 8)], head=[(X, 14), (Z, 0)])]
def h_usta(P, P0, J, J0, R, W): at, put_, up, M = headf(P0, J0, J, R); hair(at, up, W * .2, lambda a: .03 if abs(a) < .8 else -.05, .10, 70, r=.012); b = sof('band', 0xa83028, 0x6a1814); rim(at, .030, b, .015, 1.10, flat=.5)
def a_usta(P, J, R, tr, ss, pc, W):
    c, d = fist(J, HH.C['pose']); a, b = c - d * .14, c + d * .42; sweep([a, b], [.017, .016], WOODM(), 10); f = V3(d).cross(V3((1, 0, 0))).normalized(); s_ = f.cross(d).normalized(); M = Matrix([[s_[i], f[i], d[i], b[i]] for i in range(3)] + [[0, 0, 0, 1]]); o = box(0, 0, 0, .11, .25, .11, met('hmr', 0x6a7284, .35, 0x3e4454), bev=.02); o.matrix_world = M
def x_usta(e):   # the apron
    m = sof('apron', 0x7a4a28, 0x482a16, .6, 12, .3); H16.torsoline(e, [(-.30, 1.40 + e['zq']), (-.32, 1.2 + e['zq'])], .035, .006, m); H16.torsoline(e, [(.30, 1.40 + e['zq']), (.32, 1.2 + e['zq'])], .035, .006, m); c = e['axp'](1.15 + e['zq'])
    grid(lambda u, v: (lambda a, z: (lambda p: (p.x + (0), p.y - .012 - .05 * max(0, .98 - z) , z))(e['ch'].ring(e['axp'](max(z, 1.02) + e['zq']), a, .5, .012)[0]))((u - .5) * (1.2 + .9 * min(1, v * 2)), 1.36 + e['zq'] - .86 * v), m, 26, 22)
def usta(k): return dict(col={'kafplain': (0xcabb98, 0x988660), 'trouser': (0x3e3430, 0x221c1a), 'leather': (0x4a3020, 0x281810), 'skin': (0xc88c62,), 'hair': (0x4a2e1c, 0x24140c)}, c=dict(parts={'torso', 'trouser', 'belt', 'boots', 'skirt'}, sleeve=.34, kaf=cloth('tun', 0xcabb98, 0x988660), head=h_usta, arms=a_usta, extra=x_usta, skirtlen=.7, beard=beard(.11, True, .020, tip=.8), pose=SM_P[k], shape=shape(race=(('asian', .3), ('caucasian', .7)), w='maxweight', sc=1.04)))
def h_tuc(P, P0, J, J0, R, W):
    at, put_, up, M = headf(P0, J0, J, R); m = sof('tur', 0xe8dcc0, 0xb8a888, .9, 20, .3); dome(at, sof('fez', 0xa02a30, 0x64161c), lambda a: .04, .15, 1.04)
    for i in range(5): rim(at, .030 + .014 * i, m, .021, 1.16 - .02 * i, tilt=.012 * (-1) ** i, y=0)
    ball(*at((0, -.135, .070)), .017, sof('ruby', 0x30a090, 0x186858, .15), n=8); q = at((0, -.128, .085)); sweep([q, q + V3((.0, -.01, .07)), q + V3((.03, 0, .13))], [.006, .010, .001], GOLD(), 6)
def tuccar(k): return dict(col={'kafplain': (0x2a6a72, 0x163e48), 'trouser': (0x5a3a4a, 0x342030), 'leather': (0x6a3e22, 0x3e2212), 'skin': (0xc08a60,), 'hair': (0x2a1a14, 0x120a08), 'gold': (0xe0a848, 0x9c6826)}, c=dict(parts={'torso', 'trouser', 'belt', 'boots', 'skirt'}, kaf=kaf(0x2a6a72, 0x8a2430, 0xe0b050), head=h_tuc, arms=lambda *a: None, extra=lambda e: (robe(e, sof('khaft', 0x8a2838, 0x561420, .8, 14, .3), GOLD(), .4, a0=.62), widesleeve(e, sof('khaft', 0x8a2838, 0x561420), GOLD(), .02, .80, .078, .125)), skirtlen=1.2, beard=beard(.05, True, .022, tip=.9),
    pose=pose(R=dict(w=(-.42, -.42, 1.12 + .10 * k), el=(-.8, .5, -.5), hand=(-.35, -.9, .15), up=(-.6, .1, .8), curl=14), L=dict(w=(.40, -.42, 1.10), el=(.8, .5, -.5), hand=(.3, -.9, -.05), up=(.6, .1, .8), curl=14), spine03=[(Z, 0)], head=[(Z, 3 * k), (X, 3)]), shape=shape(w='maxweight', mus='averagemuscle')))
def h_aks(P, P0, J, J0, R, W): at, put_, up, M = headf(P0, J0, J, R); hair(at, up, W * .1, lambda a: .03 if abs(a) < .8 else -.06, .20, 70); m = sof('kalpak', 0xe8e0d0, 0xb4a894, .95, 12, .3); dome(at, m, lambda a: .03, .22, 1.10, 0); furband(at, .045, .06, 1.14, sof('furb', 0x4a3426, 0x24180f), sof('furb2', 0x6a4e38, 0x3a281c)); rim(at, .10, sof('kr', 0xa02a30, 0x64161c), .006, 1.0)
def a_aks(P, J, R, tr, ss, pc, W): at, d, g = H16.pole(J); sweep([at(z) for z in (.01, .4, .9, 1.4, 1.72)], [.015, .017, .016, .019, .022], WOODM(), 10); q = at(1.72); sweep([q, q + V3((.05, 0, .08)), q + V3((.13, 0, .07)), q + V3((.14, 0, -.01))], [.022, .022, .018, .010], WOODM(), 8)
AKS = dict(col={'kafplain': (0x3a4a6a, 0x202a44), 'trouser': (0x3a3240, 0x201a26), 'leather': (0x5a3a24, 0x342010), 'skin': (0xc89a74,), 'hair': (0xece8e0, 0xb8b2a8), 'gold': (0xe0a848, 0x9c6826)}, c=dict(parts={'torso', 'trouser', 'belt', 'boots', 'skirt'}, kaf=kaf(0x34507a, 0x8a2a2c, 0xe0b050), head=h_aks, arms=a_aks, extra=lambda e: (robe(e, sof('khaf2', 0x6a2a2e, 0x3e1518, .85, 14, .3), GOLD(), .16, a0=.55), capelet(e, FUR(), .076, .19, .05, .06), widesleeve(e, sof('khaf2', 0x6a2a2e, 0x3e1518), GOLD(), .02, .86, .078, .12)), skirtlen=1.5, beard=beard(.17, True, .026, tip=.9), shape=shape(mus='averagemuscle')))
# ---------- fires: k = which frame
def fire_(x, y, z, s, k, e, c=0xff7a2a):
    r = random.Random(40 + k * 7); q = [1.0, .82, 1.14, .92][k % 4]
    for i in range(9): u = (i - 4) / 4; flame(x + u * s * .62 + r.uniform(-.06, .06) * s, y + r.uniform(-.1, .14) * s, z, s * (1.5 - .95 * abs(u)) * r.uniform(.72, 1.25)); 
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT' and o.location.y < y and abs(o.location.x - x) < s and o.data.energy == 40 * 0: pass
    lamp(x, y - s * .7, z + s * .6, e * q, c, .3)
def embers(x, y, z, r, n, seed): q = random.Random(seed); [ball(x + q.uniform(-r, r), y + q.uniform(-r, r) * .5, z + q.uniform(0, .10), q.uniform(.04, .10), q.choice([em('e1', 0xff6a1c, 1.6), em('e2', 0xffa040, 2.0), mat(0x3a2024, 1), em('e3', 0xc83414, 1.2)]), n=6) for _ in range(n)]
def logs(x, y, z, s): [cyl(x + math.cos(a) * .22 * s, y + math.sin(a) * .16 * s, z + .10 * s, .07 * s, .75 * s, wood('lg', *DK), .06 * s, 10, (PI / 2 - .30, 0, a + PI / 2)) for a in (.2, 1.4, 2.6, 3.9, 5.2)]
# ---------- the rooms: b(k) = what stays, m(k) = frame k of what moves
def demir(k, part):
    frame(0x3a3050); st = stone('wl', 0x7a6468, 0x40343e, None, 1.4); area((-3.5, -6, 5.2), (0, 2, 2), 300, 0x7080d8, 4); area((1.5, -7, 3.4), (0, -1, 1.2), 150, 0xffc090, 3)
    bricks(7, 7, .4, st, 4, .78, .40, y=3.0); [box(x, 2.72, 3.5, .30, .30, 7, wood('bm', *DK), bev=.04) for x in (-2.15, 2.15)]; [box(0, 2.4 - 1.2 * j, 4.55, 7, .30, .32, wood('bh', *DK, (6, 1, 1)), bev=.04) for j in range(3)]; grid(lambda u, v: (-4 + 8 * u, 3 - 6 * v, 4.75), wood('cl', 0x3a241a, 0x1c100c, (6, 1, 1)), 4, 4)
    # swords on their racks
    for z in (3.80, 2.62): box(-.35, 2.70, z, 3.0, .10, .13, wood('rk', *LT, (6, 1, 1)), bev=.02); studs([(-.35 + s * 1.38, z) for s in (-1, 1)], 2.62)
    for i in range(7): blade(rmat(-1.62 + i * .42, 2.60, 3.92, 0), 1.06 if i % 2 == 0 else .94, i, [STEEL(), DSTEEL(), met('bronz', 0xd89a50, .3, 0x9a6428)][(i * 2) % 3])
    for i in range(0): x = -1.45 + i * 1.1; blade(rmat(x - .30, 2.58, 3.02 - .12, math.radians(52)), .72, i + 1); blade(rmat(x + .36, 2.60, 3.02 - .12, math.radians(-52)), .72, i + 2)
    rshield(.05, 2.62, 2.10, .34, 0xa82a2e, 0xe0b864); rshield(-1.85, 2.50, 2.25, .32, 0x2a5a78, 0xe0d4b0)
    # the hearth
    sx = 1.42; hs = stone('hr', 0x8a6e66, 0x4a383e, None, 1.8); [box(sx + q * .82, 1.9, .95, .34, 1.2, 1.9, hs, bev=.05) for q in (-1, 1)]; bricks(1.35, 1.12, 1.1, hs, 9, .5, .28, x0=sx, y=1.95, z0=0); [box(sx + math.cos(a) * .78, 1.42, 1.72 + math.sin(a) * .50,   .50, .5, .30, hs, (0, -a + PI / 2, 0), .04) for a in [PI * (i + .5) / 7 for i in range(7)]]; grid(lambda u, v: (sx + (u - .5) * (2.2 - 1.1 * v), 1.35 + .5 * v, 2.32 + 2.9 * v), hs, 14, 24); box(sx, 1.36, 2.30, 2.35, .5, .20, hs, bev=.05); grid(lambda u, v: (sx - .8 + 1.6 * u, 2.45, 1.0 + 1.3 * v), em('glow', 0xc8401a, .8), 2, 2)
    embers(sx, 1.85, 1.12, .66, 90, 3); fire_(sx, 1.9, 1.16, .52, k, 330); lamp(sx - .3, .7, 1.7, 130 * [1, .86, 1.1, .94][k], 0xff8a3a, .4)
    # the anvil on its stump behind the counter, a glowing blade on it
    cyl(-.05, .10, .45, .34, .9, wood('stp', *MD), .30); an = met('anv', 0x8890a6, .35, 0x565e74); box(-.05, .10, .98, .42, .30, .16, an, bev=.03); box(-.05, .10, 1.10, .26, .22, .14, an, bev=.03); box(-.05, .10, 1.25, .78, .34, .19, an, bev=.03); cyl(-.60, .10, 1.27, .11, .42, an, .01, rot=(0, -PI / 2, 0)); box(.10, .04, 1.365, .86, .085, .03, em('hot', 0xffa040, 3.2 if k != 2 else 4.5), (0, 0, .10), .01); lamp(.05, -.15, 1.62, 26 if k != 2 else 70, 0xffa040, .1)
    if k in (2, 3):
        q = random.Random(5 + k)
        for _ in range(46 if k == 2 else 26): a = q.uniform(.1, PI - .1); r = q.uniform(.08, .62 if k == 2 else .85); p = V3((.02 + r * math.cos(a), -.1 - q.random() * .3, 1.42 + r * math.sin(a) * .8 - (.12 if k == 3 else 0))); u = V3((math.cos(a), 0, math.sin(a))) * .035; sweep([p, p + u], [.010, .004], em('spk', 0xffc860, 5), 5)
    folk(usta(k), -.86, .62, .33, 1.12, math.radians(26)); box(-.9, .7, .16, 1.3, .9, .33, wood('pl', *DK, (6, 1, 1)))
    # tools at the right, a barrel for quenching, a lamp on a chain
    barrel(-1.95, .9, .1, .30, 1.05); cyl(-1.95, .9, 1.05, .29, .03, mat(0x2a4a68, .08)); lantern(-1.62, .3, 2.92, s=1.0, e=44); tube([(-1.62, .3, 3.3), (-1.62, .3, 5.2)], .014, met('irn', 0x6a7080, .4, 0x3a4050))
    counter(MD)
    for x, a in ((-1.72, .5), (1.52, -.4)): put(x, -.72, 1.0, lambda: (cyl(0, 0, .05, .05, .10, wood('hh', *LT), n=10), box(0, 0, .16, .16, .34, .13, met('hmr', 0x6a7284, .35, 0x3e4454), bev=.02)), rot=a)
    [rock(1.28 + rd.uniform(-.2, .2), -.62 + rd.uniform(-.1, .1), 1.04, .075, met('ore', 0x8a90a4, .4, 0x4a5064), seed=i) for i in range(6)]
def counter(c, top=1.0, cloth_=None, dark=True):   # we stand at it: a thick board, below it the front runs out of the picture
    box(0, -.72, top - .07, 5.4, .72, .15, wood('ct', *LT, (6, 1, 1)), bev=.03); box(0, -1.06, top - .19, 5.4, .06, .13, wood('ce', *DK, (6, 1, 1)), bev=.02); studs([(-2.1 + .42 * i, top - .19) for i in range(11)], -1.10, .032)
    boards(-2.6, 2.6, -.98, -4.6, top - .25, c, 7, 9, True); [box(x, -1.05, -2, .20, .10, 5.6, wood('cp', *DK), bev=.03) for x in (-1.98, 1.98)]; [box(0, -1.05, z, 5.2, .08, .17, wood('ch', *DK, (6, 1, 1)), bev=.03) for z in (-1.35, -3.5)]
def pazar(k, part):
    frame(0x3a2c5a); sky([(0, 0x4a2448), (.3, 0xd8683a), (.42, 0xf0a058), (.55, 0x9a4a5a), (.75, 0x3c2a5a), (1, 0x17163a)], 40, -4, 22); area((-3, -6, 5), (0, 1, 2), 240, 0x8088e0, 4); area((2.5, -6.5, 3.6), (0, 0, 1.4), 200, 0xffc088, 3)
    boards(-2.4, 2.4, 2.3, 0, 5.4, (0x5a3826, 0x2c1a12), 3, 10, True); [box(x, 1.2, 2.6, .20, .20, 5.4, wood('bm', *DK), bev=.03) for x in (-1.92, 1.92)]
    # shelves full of goods
    r = random.Random(8); CC = [0xb86a3a, 0x3a7a80, 0x8a3a5a, 0xc89a40, 0x5a6a9a, 0x6a8a4a]
    for j, z in enumerate((1.42, 2.10, 2.78)):
        for sgn in (-1, 1): 
            x0 = sgn * 1.28; box(x0, 2.0, z, 1.26, .46, .07, wood('sh', *LT, (6, 1, 1)), bev=.015); x = x0 - .54
            while x < x0 + .50:
                g = r.randrange(6); s = r.uniform(.46, .66)
                if g == 0: jar(x + .1, 1.95, z + .035, s, r.choice(CC), r.choice(CC)); x += .27
                elif g == 1: flask(x + .07, 1.92, z + .035, 1.05, r.choice([0x5ab0d8, 0xe07a4a, 0x9a6ae0, 0xf0c050])); x += .19
                elif g == 2: [cyl(x + .11, 1.95, z + .10 + .115 * q, .055, .42, mat(r.choice(CC), .95, c2=0x2a1a20), n=12, rot=(PI / 2, 0, 0)) for q in range(3)]; x += .25
                elif g == 3: chest(x + .17, 1.95, z + .035, .42, r.choice([0x7a4a24, 0x5a3050, 0x2a4a5a])); x += .36
                elif g == 4: candle(x + .06, 1.85, z + .035, .13, e=9); x += .15
                else: [box(x + .035 + .07 * q, 1.95, z + .16, .06, .24, .25, mat(r.choice(CC), .8, c2=0x2a1a20), bev=.01) for q in range(3)]; x += .25
    kil(-.55, .55, 2.18, 4.2, 2.18, 1.3, rows=10)
    # the awning over us
    n = 11; A_, B_ = mat(0xb02c34, .95, c2=0x7a1a24, sc=20), mat(0xecd8b0, .95, c2=0xc0a478, sc=20)
    for i in range(n): x0, x1 = -2.5 + 5 * i / n, -2.5 + 5 * (i + 1) / n; grid(lambda u, v: (x0 + (x1 - x0) * u, 1.6 - 2.3 * v, 4.5 - .75 * v - .14 * math.sin(PI * v)), A_ if i % 2 else B_, 3, 10); grid(lambda u, v: (x0 + (x1 - x0) * u, -.72, 3.76 - .34 * v * (.55 + .45 * math.sin(PI * u))), A_ if i % 2 else B_, 8, 4)
    P = [(-2.1 + 4.2 * t, -.5, 3.62 - .22 * math.sin(PI * t)) for t in np.linspace(0, 1, 15)]; tube(P, .013, mat(0x20140e)); [lantern(P[i][0], P[i][1], P[i][2] - .34, [0xffb04a, 0xff7a4a, 0xffd070][q % 3], .92, 15) for q, i in enumerate((1, 4, 10, 13))]
    folk(tuccar(k), 0, .52, .36, 1.12, 0); counter(MD); kil(-1.28, 1.28, -1.11, 1.012, -1.13, -1.15, 0x84202a, 0xe0a848, 0x24405a, 13, 3); kil(-1.28, 1.28, -.42, 1.014, -1.11, 1.012, 0x84202a, 0xe0a848, 0x24405a, 4, 3)
    jar(-1.72, -.66, 1.0, .72, 0xb86a3a, 0xe0c080); jar(-1.42, -.80, 1.0, .46, 0x3a7a80, 0xc83a34); coins(1.62, -.74, 1.0, .20, 60, 4); [lathe(1.42 + i * .22, -.48, 1.0, [(0, 0), (.10, 0), (.11, .04), (.015, .15)], mat(c, 1), 14) for i, c in enumerate((0xd84a3a, 0xf0b040, 0x5a9a4a))]
def lattice(r, z1, n=26): 
    m = wood('lt', 0xa86c3a, 0x6a3e20)
    for i in range(n):
        for s in (-1, 1): sweep([(r * math.sin(a), 1.0 + r * math.cos(a) * .8, z) for a, z in ((-1.9 + 3.8 * (i + .5) / n + s * .26 * (t - .5), z1 * t) for t in np.linspace(0, 1, 7))], [.022] * 7, m, 5)
def tentroof(r, z1, zt, rt, cols=(0xb8a07c, 0x7a6448), oy=1.0):
    f = mat(cols[0], .95, c2=cols[1], sc=3, bump=.4); grid(lambda u, v: ((r + (rt - r) * v) * 1.03 * math.sin(-1.75 + 3.5 * u), oy + (r + (rt - r) * v) * 1.03 * math.cos(-1.75 + 3.5 * u) * .8, z1 + (zt - z1) * math.sin(v * PI / 2) ** .9), f, 60, 12); grid(lambda u, v: (r * 1.04 * math.sin(-2.3 + 4.6 * u), oy + r * 1.04 * math.cos(-2.3 + 4.6 * u) * .8, z1 * v), mat(0x8a3034, .95, c2=0x5a1c22, sc=8), 50, 4)
    w = wood('uk', 0xb03a28, 0x701e18); n = 34; [sweep([((r + (rt - r) * t) * math.sin(a), oy + (r + (rt - r) * t) * math.cos(a) * .8, z1 + (zt - z1) * math.sin(t * PI / 2) ** .9 - .03) for t in np.linspace(0, 1, 7)], [.030, .03, .028, .026, .024, .022, .020], w, 6) for a in [2 * PI * i / n for i in range(n)] if math.cos(a) > -.2]
    sweep([(rt * math.sin(a), oy + rt * math.cos(a) * .8, zt) for a in np.linspace(0, 2 * PI, 40)], [.07] * 40, wood('tn', 0xc84a30, 0x7a2418), 8); [sweep([(rt * math.sin(a), oy + rt * math.cos(a) * .8, zt), (0, oy, zt + .30), (-rt * math.sin(a), oy - rt * math.cos(a) * .8, zt)], [.03] * 3, wood('tn', 0xc84a30, 0x7a2418), 6) for a in (.3, .6, 1.87, 2.17)]
    sweep([(r * math.sin(a), oy + r * math.cos(a) * .8, z1) for a in np.linspace(-2.3, 2.3, 50)], [.06] * 50, wood('tn', 0xc84a30, 0x7a2418), 6)
def floorr(c, c2, y0=-7, y1=6, z=0): grid(lambda u, v: (-7 + 14 * u, y0 + (y1 - y0) * v, z + .015 * math.sin(u * 60) * math.sin(v * 50)), mat(c, 1, c2=c2, sc=2.5, bump=.5), 40, 40)
def rack(x, y, rot=0): put(x, y, 0, lambda: ([box(s * .55, 0, .8, .09, .09, 1.6, wood('rk', *MD), bev=.02) for s in (-1, 1)], [box(0, 0, z, 1.2, .08, .08, wood('rh', *MD, (6, 1, 1)), bev=.02) for z in (.45, 1.45)], [blade(rmat(-.40 + .2 * i, -.07, 1.62, .03 * (i - 2)), 1.02 - .1 * (i % 2), i) for i in range(5)]), rot=rot)
def armour(x, y, rot=0):   # a coat of plates on a stand
    def f():
        cyl(0, 0, .5, .035, 1.0, wood('st', *MD)); [box(0, 0, .04, a, b, .07, wood('st2', *DK), bev=.02) for a, b in ((.6, .1), (.1, .6))]; r = lambda t: .25 + .05 * math.sin(t * 5) - .05 * t; g, s = GOLD(), STEEL()
        for j in range(9):
            z = 1.42 - j * .085; R = [.17, .22, .24, .235, .22, .215, .23, .25, .27][j]; n = 16
            for i in range(n): a = 2 * PI * (i + .5 * (j % 2)) / n; o = box(math.sin(a) * R, -math.cos(a) * R * .72, z, .092, .014, .112, s if (i + j) % 5 else g, (.12, 0, a), .01)
        [lathe(q * .27, 0, 1.36, [(.13, -.10), (.135, 0), (.09, .08), (0, .11)], g, 18, (0, q * .5, 0)) for q in (-1, 1)]; lathe(0, 0, 1.56, [(.135, 0), (.14, .06), (.12, .15), (.05, .25), (.012, .33), (0, .38)], s, 24); lathe(0, 0, 1.56, [(.145, 0), (.15, .02), (.145, .045)], g, 24); tail(V3((0, 0, 1.94)), V3((0, .3, .5)), .30, .02, PLUME(), V3((.3, .2, 0)), 24, .3, 3, 9, 1.0)
        lathe(0, 0, .72, [(.30, -.30), (.26, -.05), (.24, .02)], sof('akf', 0x8a2026, 0x561418), 28)
    put(x, y, 0, f, rot=rot)
def cadir(k, part):   # his own tent: his arms wait on their stands, the middle is his
    frame(0x33284a); area((-2.8, -5.5, 4.2), (0, 1, 1), 210, 0xa090e0, 3); area((2.4, -5.2, 3.8), (0, .5, 1), 260, 0xffc890, 2.5); lattice(3.1, 1.6); tentroof(3.1, 1.6, 3.42, .85); sky([(0, 0x2a2a5e), (.5, 0x1c1c48), (1, 0x101030)], 30, 0, 30); floorr(0x7a5a48, 0x4e342a); kil(-1.75, 1.75, 1.9, .02, -7.2, .021, 0x7e1e26, 0xd89c44, 0x24344e, 21, 5)
    armour(-1.18, 1.75, .25); rack(1.18, 1.9, -.25); kil(-.62, .62, 3.0, 1.55, 3.0, .45, 0x24405a, 0xe0b050, 0x8a2430, 8, 6); rshield(-.02, 2.9, 1.95, .27, 0xa82a2e, 0xe0b864); chest(1.55, .55, 0, .78, rot=-.35); chest(1.72, 1.05, 0, .62, 0x5a3050, rot=-.2); jar(-1.72, .75, 0, .78, 0xb86a3a, 0xe0c080); jar(-1.45, .45, 0, .52, 0x3a7a80); [lathe(-1.60 + .12 * i, .1 - .1 * i, 0, [(0, 0), (.25, 0), (.28, .09), (.24, .19), (0, .22)], mat(c, .95, c2=H16.dk(c)), 20) for i, c in enumerate((0x9a2a34, 0xc89040))]
    lantern(-1.05, .9, 2.10, s=1.0, e=70); lantern(1.05, .9, 2.16, s=1.0, e=70); lamp(0, -1.2, 2.6, 90, 0xffc080, .5)
def yurt(k, part):
    frame(0x33284a); area((-2.8, -5.5, 4.2), (0, 1, 1), 170, 0x9088e0, 3); area((2.4, -5.2, 3.6), (0, .5, 1), 150, 0xffc090, 2.5); lattice(3.1, 1.6); tentroof(3.1, 1.6, 3.42, .85); sky([(0, 0x2a2a5e), (.5, 0x1c1c48), (1, 0x101030)], 30, 0, 30); floorr(0x7a5a48, 0x4e342a); kil(-1.9, 1.9, 2.0, .02, -7.2, .021, 0x84202a, 0xe0a848, 0x24405a, 21, 2)
    kil(-2.0, -1.02, 2.75, 1.5, 2.75, .35, 0x24405a, 0xe0b050, 0x8a2430, 7, 6); kil(1.02, 2.0, 2.75, 1.5, 2.75, .35, 0x3a5a3a, 0xe0c070, 0x8a2430, 7, 7); rshield(0, 2.95, 1.98, .27, 0xa82a2e, 0xe0b864); blade(rmat(-.32, 2.9, 2.2, math.radians(40)), .8, 1); blade(rmat(.32, 2.9, 2.2, math.radians(-40)), .8, 1)
    lathe(0, .55, 0, [(.72, 0), (.74, .10), (.60, .13), (.56, .04), (0, .04)], stone('hs', 0x8a7a78, 0x4a4048), 14); logs(0, .5, .05, 1.0); embers(0, .5, .08, .40, 50, 4); fire_(0, .5, .18, .50, k, 230); [sweep([(a, .5 + b, 0), (0, .5, 1.75)], [.025, .02], wood('tr', *DK), 6) for a, b in ((-.62, -.3), (.62, -.3), (0, .6))]; tube([(0, .5, 1.72), (0, .5, 1.22)], .012, met('irn', 0x6a7080, .4, 0x3a4050)); lathe(0, .5, .80, [(0, 0), (.20, .03), (.30, .16), (.31, .30), (.27, .36), (.31, .40), (.28, .40), (.24, .34), (0, .30)], met('kzn', 0x565a68, .45, 0x2e3038), 28)
    folk(AKS, 1.10, 1.0, 0, 1.0, math.radians(-24)); chest(-1.72, 1.7, 0, .80, 0x8a2a2e, rot=.3); chest(-1.75, 1.7, .46, .62, 0x2a4a6a, rot=.3); [lathe(x, y, 0, [(0, 0), (.26, 0), (.29, .09), (.25, .19), (0, .22)], mat(c, .95, c2=H16.dk(c)), 20) for x, y, c in ((-1.15, .35, 0xc89040), (-1.52, .72, 0x9a2a34), (1.72, .25, 0x2a6a72))]; jar(-1.95, 1.05, 0, .72, 0xb86a3a, 0xe0c080); lantern(-1.35, 1.2, 2.02, s=1.0, e=44); lantern(1.72, 1.5, 2.10, s=1.0, e=44)
def meydan(k, part):
    frame(0x3a2448); sky([(0, 0x5a2038), (.35, 0xc84a34), (.5, 0xe88a4a), (.68, 0x7a3050), (1, 0x20143a)], 60, -6, 30); area((0, -7, 5), (0, 0, 1), 210, 0xff9a70, 4); area((-4, -3, 5), (0, 2, 1), 200, 0x7a70d8, 3); st = stone('ms', 0x7a5e60, 0x3c2c38, None, 1.3); dk = stone('md', 0x5a4450, 0x2a2030, None, 1.3)
    q = put(0, 2.6, 0, arch, 2.7, 3.55, .9, st, 5); bricks(3.0, 4.0, .7, st, 11, .8, .4, x0=-3.05, y=2.8); bricks(3.0, 4.0, .7, st, 12, .8, .4, x0=3.05, y=2.8); bricks(3.2, .8, .7, st, 13, .8, .4, x0=0, y=2.8, z0=3.55); [box(-2.4 + .8 * i, 2.7, 4.5, .46, .8, .5, st, bev=.05) for i in range(7)]
    put(0, 2.02, 3.28, skull, 0, 0, 0, .46, mat(0xe8dcc0, .7, c2=0xa8946c, sc=5), [(.42, 0, .75), (.85, -.05, .95), (1.15, -.1, 1.35), (1.1, -.1, 1.8)], 0, em('sk', 0xff5a24, 2.5)); [grid(lambda u, v, s=s: (s * 1.62 - .30 + .60 * u + .02 * math.sin(v * 7), 2.02 - .02 * math.sin(v * 6 + u * 3), 3.4 - 1.8 * v * (1 - .10 * abs(math.sin(u * PI)) * (v > .9))), mat(0x9a1e26, .95, c2=0x5e1018, sc=9), 14, 24) for s in (-1, 1)]; [ball(s * 1.62, 1.95, 2.8, .17, GOLD(), (1, .15, 1), 14) for s in (-1, 1)]
    grid(lambda u, v: (-3 + 6 * u, 6.5, 4.4 * v), mat(0x3a1c2c, 1, c2=0x1c0e1c, sc=1.5), 2, 2); lamp(0, 5.4, .6, 220, 0xff4a2a, .6); grid(lambda u, v: (-7 + 14 * u, -7 + 13.6 * v, .02 * math.sin(u * 60) * math.sin(v * 50)), mat(0x9a6a50, 1, c2=0x5a3a38, sc=2.0, bump=.6), 60, 60); [box(rd.uniform(-2.6, 2.6), rd.uniform(-4, 1.6), rd.uniform(-.005, .01), rd.uniform(.4, .8), rd.uniform(.3, .6), .07, dk, (0, 0, rd.uniform(-.2, .2)), .02) for _ in range(34)]
    for s in (-1, 1): x = s * 1.60; cyl(x, 1.1, .55, .10, 1.1, dk, .14); lathe(x, 1.1, 1.05, [(.06, 0), (.30, .10), (.36, .26), (.30, .26), (.24, .14), (0, .12)], met('brz', 0xa87040, .4, 0x5a3820), 20); embers(x, 1.1, 1.24, .2, 20, 5); fire_(x, 1.1, 1.26, .34, k + (s > 0), 120)
    [put(s * 2.0, .1, 0, lambda: (sweep([(0, 0, 0), (0, 0, 2.2)], [.04, .03], wood('sp', *DK), 7), skull(0, 0, 2.15, .30, mat(0xd8ccb0, .7, c2=0x9a8a68))), rot=-.3 * s) for s in (-1, 1)]; [rock(rd.uniform(-2.2, 2.2), rd.uniform(-2, 1.8), .02, rd.uniform(.04, .12), dk, seed=i) for i in range(26)]
def magara(k, part):
    frame(0x241c40); rk = rockm('cv', 0x6a5670, 0x2c2238, 0x6a5670, 1.0); area((0, -7, 5), (0, 1, 1), 130, 0x8a80e0, 4); area((0, 2, 5.5), (0, .8, .3), 260, 0xffc070, 1.0); lamp(0, 1.4, 1.2, 160, 0xffc050, .5)
    grid(lambda u, v: (lambda a, r: (math.sin(a) * r, 5.2 - 9 * v, 2.2 + math.cos(a) * r * 1.38))(-2.6 + 5.2 * u, 2.25 + .55 * rg((u * 7, v * 5, 1), 5) - .5 * math.cos(v * 2)), rk, 120, 90); grid(lambda u, v: (-5 + 10 * u, 5.0 + .8 * rg((u * 6, v * 6, 9), 5), -.5 + 7 * v), rockm('cb', 0x5a4c78, 0x2a2444, 0x5a4c78, 1.0), 90, 70); lamp(0, 3.0, 3.2, 190, 0x9a90ff, .8); [put(x, 4.0, z, cluster, 6, h, .13, cmat('cz', 0x7a9ae8, 0x3a3a9a, .22), i, .4) for i, (x, z, h) in enumerate(((-1.3, .0, 1.1), (1.2, .0, 1.4), (.1, .0, .7)))]; grid(lambda u, v: (-5 + 10 * u, -7.8 + 16 * v, .10 * rg((u * 9, v * 9, 3), 4) - .1), rockm('cf', 0x5a4a5c, 0x2a2034, 0x5a4a5c, 1.4), 70, 70); [spike(x, y, h, r, rk, i) for i, (x, y, h, r) in enumerate(((-1.7, 2.6, 1.5, .3), (1.85, 2.2, 1.9, .34), (-2.0, .8, .9, .24), (2.05, .4, .7, .2)))]
    [put(x, y, z, lambda r=r, h=h, i=i: lathe(0, 0, 0, [(r, 0), (r * .7, -h * .3), (r * .3, -h * .75), (.01, -h)], rk, 9)) for i, (x, y, z, r, h) in enumerate(((-1.3, 1.6, 5.0, .34, 1.4), (-.5, 2.4, 5.5, .3, 1.1), (.75, 1.8, 5.4, .32, 1.5), (1.45, 1.2, 4.7, .3, 1.0), (0, .4, 5.1, .2, .6)))]
    st = stone('dais', 0x8a7888, 0x4a3e54, None, 1.6); lathe(0, .9, 0, [(0, .30), (1.0, .30), (1.04, .24), (1.04, .15), (1.32, .15), (1.36, .1), (1.36, 0)], st, 10); [coins(x, y, z, r, n, i, .055) for i, (x, y, z, r, n) in enumerate(((-1.35, .9, 0, .62, 330), (1.38, 1.0, 0, .66, 340), (0, 2.1, 0, .9, 260), (-.75, -.1, .02, .28, 60), (.95, -.2, .02, .24, 46)))]; chest(-1.62, 1.6, .1, .7, rot=.4); chest(1.72, 1.7, .15, .72, 0x5a3050, rot=-.4); [jar(x, y, 0, s, c) for x, y, s, c in ((-1.9, .5, .7, 0xb86a3a), (1.95, .3, .8, 0x3a7a80))]; blade(rmat(-1.15, .8, 1.15, .2), .95, 1); blade(rmat(1.30, .7, 1.2, -.25), .95, 2)
    cm = cmat('cy', 0x7ab0e0, 0x3a4a9a, .2); [put(x, y, 0, cluster, 6, h, .10, cm, i, .3) for i, (x, y, h) in enumerate(((-2.0, 1.9, .8), (2.1, 1.3, .7)))]; [put(s * 1.72, .3, 1.75, lambda: (torch(0, 0, 0, .9, 70))) for s in (-1, 1)]
def tentout(x, y, s, seed, c=0xd8c8a4):   # a yurt seen from outside
    def f():
        m = mat(c, .95, c2=H16.dk(c), sc=3, bump=.3); lathe(0, 0, 0, [(1.5, 0), (1.52, 1.25), (1.30, 1.62), (.42, 2.25), (.36, 2.36), (0, 2.42)], m, 36); [lathe(0, 0, z, [(1.54, -.05), (1.56, 0), (1.54, .05)], mat(0x9a2a30, .9, c2=0x5e161c), 36) for z in (.35, 1.22)]; box(0, -1.50, .58, .66, .12, 1.16, mat(0x9a2a30, .9, c2=0x5e161c), bev=.02); box(0, -1.57, .56, .48, .06, .98, em('dr', 0xffa850, 1.5), bev=.01); lathe(0, 0, 2.34, [(.36, 0), (.38, .06), (.30, .1)], wood('tn', 0xc84a30, 0x7a2418), 20); [sweep([(1.57 * math.sin(a), -1.57 * math.cos(a), 1.2), (1.54 * math.sin(a + .3), -1.54 * math.cos(a + .3), .7), (1.57 * math.sin(a + .6), -1.57 * math.cos(a + .6), 1.2)], [.02] * 3, mat(0xe0b050, .8), 5) for a in np.arange(-1.5, 1.5, .6)]
    return put(x, y, 0, f, s=s, rot=seed * .3 - .3)
def oba(k, part):
    frame(0x2a3260); sky([(0, 0x3a3a72), (.22, 0x3e3c78), (.4, 0x2a2c62), (.7, 0x181a48), (1, 0x0e1034)], 90, -8, 60); r = random.Random(2); [ball(r.uniform(-32, 32), 84, r.uniform(6, 52), r.choice((.10, .13, .2)), em('star', 0xf0e8ff, 3), n=5) for _ in range(170)]; ball(13, 80, 33, 4.2, em('moon', 0xfff0cc, 1.25), n=24)
    rk = rockm('mt', 0x6a6a9c, 0x3a3c6c, 0xc8cce8, .05); [grid(lambda u, v, d=d, h=h, s=s: ((u - .5) * 90, d - 12 * (1 - v), h * v * (.35 + .8 * abs(rg((u * 4 + s, s, 0), 5)) * .8) - 2), em('hz%d' % d, c, .75), 160, 12) for d, h, s, c in ((70, 21, 1, 0x3c3e80), (56, 12, 5, 0x2c2f66))]
    sun(math.radians(52), math.radians(210), 2.3, 0x9ab0ff, .1); area((-3, -6, 4), (0, 0, .5), 120, 0x8090e8, 4); grid(lambda u, v: (-26 + 52 * u, -8 + 60 * v, .10 * fb((u * 20, v * 24, 1), 4) - (0 if v < .4 else (v - .4) * 1.0)), mat(0x587848, 1, c2=0x34503e, sc=1.6, bump=.6), 120, 120)
    tentout(-1.35, 4.6, 1.0, 1); tentout(1.95, 6.2, 1.1, 2, 0xc8b490); tentout(-3.6, 10, 1.2, 3, 0xb8a488); tentout(4.6, 12, 1.3, 1)
    x = -1.0; logs(x, 1.0, .02, .95); embers(x, 1.0, .05, .34, 40, 4); [rock(x + math.cos(a) * .55, 1.0 + math.sin(a) * .42, .05, .13, stone('hs', 0x8a7a78, 0x4a4048), seed=i) for i, a in enumerate(np.arange(0, 6.28, .52))]; fire_(x, 1.0, .12, .50, k, 260)
    put(1.22, 3.0, 0, banner, 3.1, 0xa82a34, 0xe0b050, 2); [cyl(1.0, 1.1 + .0, .15, .15, 1.1, wood('lg2', *MD), n=14, rot=(0, PI / 2, .2))]; [put(rd.uniform(-2.4, 2.4), rd.uniform(-3.8, 2.4), 0, grass, 10, .24, .18, [0x5a7a42, 0x3e5a3a, 0x7a9048], i) for i in range(80)]; [put(sx, sy, 0, flowers, 6, .26, .25, c, i) for i, (sx, sy, c) in enumerate(((1.6, -.6, 0xe8d8f0), (-1.9, -1.2, 0xe08a9a), (.6, -2.6, 0xe8d8f0), (-1.1, -2.9, 0xf0c060)))]; lantern(-.35, 3.1, 1.35, s=1.0, e=20); lantern(1.05, 4.5, 1.5, s=1.0, e=20)
def masa(k, part):   # his table by night: maps, a book, a candle. The middle stays bare for the page itself
    frame(0x3a3050); boards(-2.6, 2.6, 2.0, 1.2, 6, (0x4a2e22, 0x24140f), 5, 9, True); area((-3, -5, 6), (0, 0, 1), 220, 0x9a98e8, 4); area((2.6, -6, 4), (0, 0, 1), 240, 0xffc890, 3)
    for z in (2.52, 3.42, 4.3):
        box(0, 1.75, z, 4.6, .5, .08, wood('sh', *LT, (6, 1, 1)), bev=.015); r = random.Random(int(z * 10)); x = -2.0
        while x < 2.0:
            g = r.randrange(9)
            if g < 6: w = r.uniform(.07, .13); h = r.uniform(.42, .66); c = r.choice((0x8a2a30, 0x2a4a6a, 0x3a5a3a, 0x8a5a2a, 0x5a3a6a, 0x6a3a24, 0xb08a4a)); box(x + w / 2, 1.72, z + .04 + h / 2, w, .34, h, mat(c, .7, c2=H16.dk(c), sc=9), (0, r.choice((0, 0, 0, .10)), 0), .012); [box(x + w / 2, 1.545, z + .04 + h * q, w * .96, .01, .025, GOLD(), bev=0) for q in (.2, .8)]; x += w + .012
            elif g == 6: [cyl(x + .08 + .11 * (i % 2), 1.72, z + .10 + .10 * (i // 2), .05, .36, mat(0xe0cc9c, .9, c2=0xb89a68), n=10, rot=(PI / 2, 0, 0)) for i in range(4)]; x += .30
            elif g == 7: put(x + .16, 1.65, z + .04, skull, 0, 0, 0, .26, mat(0xe0d4b8, .7, c2=0xa08c68)); x += .36
            else: jar(x + .13, 1.7, z + .04, .55, r.choice((0xb86a3a, 0x3a7a80, 0x5a6a9a))); x += .32
    # the table falls towards us like a board on an easel
    n = 8; [grid(lambda u, v, i=i: (-2.6 + 5.2 * (u), .9 - 2.0 * (i + v * .985) / n, 1.55 - 6.4 * ((i + v * .985) / n) ** 1.25), wood('tb%d' % (i % 3), *[MD, (0x623c22, 0x341e12), (0x7a4e2e, 0x40261a)][i % 3], (6, 1, 1)), 20, 4) for i in range(n)]
    candle(-1.72, .55, 1.42, .34, .075, 60, 1.7); candle(1.75, .62, 1.45, .22, .07, 46, 1.6); cyl(1.42, .5, 1.44, .10, .16, mat(0x2a3a5a, .2, c2=0x1a2440), n=16); feather_ = [(1.42, .5, 1.5), (1.50, .5, 1.78), (1.64, .5, 2.05), (1.70, .5, 2.22)]; sweep(feather_, [.010, .035, .045, .002], mat(0xf0e8d8, .8, c2=0xc0b098), 6, flat=.3); coins(-1.30, .50, 1.38, .17, 40, 3, .045)
def ata(k, part):   # the stones of the forefathers under the river of stars
    frame(0x26306a); sky([(0, 0x5a4a8a), (.2, 0x4a4488), (.42, 0x2c2e6e), (.7, 0x191b4c), (1, 0x0e1036)], 90, -8, 60); r = random.Random(4)
    for _ in range(420): t = r.uniform(-1, 1); a = r.gauss(0, .16) if r.random() < .62 else r.uniform(-1, 1); x, z = t * 34 + a * 10, 28 + t * 24 - a * 22; ball(x, 84, z, r.choice((.08, .11, .15, .22)), em('st%d' % (_ % 3), (0xf0e8ff, 0xffe0b0, 0xb0c8ff)[_ % 3], 3), n=5)
    [(lambda t, a, c: ball(t * 34 + a * 10, 88 + c, 28 + t * 24 - a * 22, r.uniform(.6, 1.7) * (1.2 - .3 * c), em('mw%d' % c, (0x3e3a86, 0x5448a0, 0x7a66b8)[c], .5), (1.5, .1, .8), 8))(r.uniform(-1, 1), r.gauss(0, (.17, .10, .04)[2 - 0 - (2 - i % 3)]), i % 3) for i in range(520)]
    rk = rockm('mt', 0x4a4a80, 0x26285a, 0x8088c0, .05); [grid(lambda u, v, d=d, h=h, s=s: ((u - .5) * 90, d - 12 * (1 - v), h * v * (.35 + .8 * abs(rg((u * 4 + s, s, 0), 5)) * .8) - 2), em('hz%d' % d, c, .75), 160, 12) for d, h, s, c in ((70, 13, 2, 0x34367a), (52, 7, 7, 0x272a5e))]
    sun(math.radians(50), math.radians(210), 2.2, 0xa8b8ff, .08); area((3, -6, 3), (0, 1, .8), 120, 0xffc890, 3); grid(lambda u, v: (-26 + 52 * u, -8 + 60 * v, .16 * fb((u * 20, v * 24, 1), 4) - (0 if v < .4 else (v - .4) * 1.0)), mat(0x587068, 1, c2=0x344654, sc=1.6, bump=.6), 120, 120); m = stone('bl', 0x9a94a8, 0x565268, 0x7a8a78)
    for x, y, s, a in ((-1.45, 1.8, 1.25, .25), (1.55, 2.1, 1.35, -.25), (-2.5, 5, 1.2, .3), (2.9, 5.6, 1.3, -.2), (-.9, 9, 1.3, 0), (1.2, 11, 1.4, 0)):
        q = balbal_(s, m); q.location = (x, y, 0); q.rotation_euler = (0, 0, a)
    box(0, 3.0, 1.5, 1.05, .42, 3.1, m, bev=.12); g = em('tam', 0xffc060, 2.4); [sweep([(math.cos(a) * .13, 2.76, 2.62 + math.sin(a) * .13) for a in np.linspace(0, 2 * PI, 30)], [.026] * 30, g, 6), sweep([(0, 2.76, 2.34), (0, 2.76, 1.50)], [.028] * 2, g, 6)] + [sweep([(-w, 2.76, z + w * .9), (0, 2.76, z), (w, 2.76, z + w * .9)], [.028] * 3, g, 6) for w, z in ((.17, 2.12), (.25, 1.90), (.33, 1.66))]   # the sun over the tree of the forefathers (no cross)
    [box(rd.uniform(-.34, .34), 2.77, 1.25 - .13 * i, .05, .03, .09, g, (0, rd.choice((-.5, 0, .5)), 0), 0) for i in range(7)]; lamp(0, 2.1, 2.1, 60, 0xffb860, .4)
    [put(rd.uniform(-2.6, 2.6), rd.uniform(-4.2, 2.6), 0, grass, 10, .30, .2, [0x5a7a62, 0x3e5a5a, 0x7a9068], i) for i in range(90)]; [candle(x, y, .02, h, .05, 14, 1.2) for x, y, h in ((-.48, 2.2, .22), (-.28, 2.0, .13), (.34, 2.05, .2), (.55, 2.25, .12))]; [rock(rd.uniform(-2.4, 2.4), rd.uniform(-3.5, 2.6), .02, rd.uniform(.08, .2), m, seed=i) for i in range(16)]
def go_(f, smp, crop=None):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; o.location = (0, -CD, EYE); o.rotation_euler = (PI / 2, 0, 0); c.sensor_fit = 'VERTICAL'; c.angle_y = 2 * math.atan(H / 2 / F); c.shift_y = -(H / 2 - HR) / H; c.clip_end = 400
    [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']; r = s.render; r.engine = 'CYCLES'; s.cycles.samples = smp; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.sample_clamp_indirect = 4; r.resolution_x, r.resolution_y = W * S, H * S; r.film_transparent = False; r.image_settings.color_mode = 'RGB'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); s.view_settings.view_transform = 'Standard'
    if crop: x, y, w, h = crop[:4]; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x / W, (x + w) / W, 1 - (y + h) / H, 1 - y / H
    r.filepath = f; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    os.makedirs('w/r', exist_ok=True); smp = int(os.environ.get('SMP', '28')); only = os.environ.get('ONLY')
    for n in [a for a in sys.argv[1:] if a in ALL]:
        t = time.time(); fr = max([p[4] for p in PATCH.get(n, {}).values()] + [1]) if not only else 1
        for k in range(fr):
            try:
                rd.seed(3); globals()[n](k, None)
                if k == 0: go_(f'w/r/{n}.png', smp)
                if fr > 1: [go_(f'w/r/{n}_{q}{k}.png', smp, p) for q, p in PATCH[n].items() if k < p[4]]
                print('BITTI', n, k, round(time.time() - t), flush=True)
            except Exception: import traceback; traceback.print_exc(); print('HATA', n, k, flush=True); break
