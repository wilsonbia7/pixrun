"""V42 · the kit of the new pictures. A scene is rendered once and saved with its parts kept apart: colour, light, depth, normal, which object, which material
(multi-layer EXR). clump42.py then draws the pixels: every material has its own steps of tone, light decides the step, small islands are swept away.
python kit42.py <module> <names…>  → w/<name>.exr"""
import sys, os, math, random, time, json
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_, os.path.join(H_, '..', 'v38')]
import numpy as np, bpy, bmesh
from mathutils import Vector as V3, Matrix, noise
_cwd = os.getcwd(); os.chdir(os.path.join(H_, '..', 'v38')); _a, sys.argv = sys.argv, [sys.argv[0]]
import lands as L; from lands import *; sys.argv = _a; os.chdir(_cwd)
U = random.uniform; PI = math.pi
def flat(name, c, rough=1.0, bump=0, sc=8, c2=None):   # a material the pixel painter knows by its name
    if name in MATS: return MATS[name]
    m = mat(c, rough, c2=c2 if c2 is not None else c, sc=sc, bump=bump); m = m.copy() if m.name in [q.name for q in MATS.values()] else m; m.name = name; b = m.node_tree.nodes['Principled BSDF']
    for k in ('Specular IOR Level', 'Specular'):
        if k in b.inputs: b.inputs[k].default_value = 0
    MATS[name] = m; return m
def glow(name, c, e=2.0): m = em(name, c, e); m.name = 'em_' + name; return m
def rock(name, c, dark, moss=None, sc=1.0, bump=.6): m = rockm(name, c, dark, moss if moss is not None else c, sc); m.name = name; return m
def core(x, y, z, r, m, seed=0, s=(1, 1, .82)):
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
        for v in bm.verts: v.co *= r * (1 + .16 * noise.noise(v.co * 2.3 + V3((seed, 0, 0))))
    o = obj(mesh(f), m, (x, y, z)); o.scale = s; return o
LF = {'oak': [(0, 0, 0), (.30, 0, .30), (.24, 0, .62), (0, 0, 1), (-.24, 0, .62), (-.30, 0, .30)], 'long': [(0, 0, 0), (.16, 0, .4), (0, 0, 1), (-.16, 0, .4)], 'maple': [(0, 0, 0), (.42, 0, .30), (.22, 0, .50), (.30, 0, .80), (0, 0, 1), (-.30, 0, .80), (-.22, 0, .50), (-.42, 0, .30)], 'round': [(0, 0, 0), (.34, 0, .25), (.36, 0, .62), (0, 0, .92), (-.36, 0, .62), (-.34, 0, .25)]}
def dk_(m): return flat(m.name + 'dk', 0x406040)
def foliage(C, s, m, seed, m2=None, k2=.15, dens=1.0, kind='oak', dn=.55, mid=None, soft=.22, fill=True, up=.25):
    """Heads of leaves (x, y, z, r). A dark body inside, leaves laid on it like tiles, every leaf lit as the head is lit: the light falls in large patches."""
    rd = np.random.default_rng(seed); P = {0: ([], [], []), 1: ([], [], [])}; C = [tuple(c) for c in C]; mc = np.array(mid if mid else np.mean([c[:3] for c in C], 0)); Q = np.array(LF[kind], float)
    for i, c in enumerate(C):
        if fill: core(c[0], c[1] + c[3] * .10, c[2], c[3] * .74, dk_(m), seed + i)
        n = int(dens * 12 * (c[3] / s) ** 2); N = rd.normal(size=(n, 3)); N /= np.linalg.norm(N, axis=1, keepdims=True); N = N[(N[:, 1] < .45)]
        for nn in N:
            R = c[3] * rd.uniform(.80, 1.10) * (1 + .14 * math.sin(nn[0] * 5 + c[0]) * math.sin(nn[2] * 6 + c[2])); p = np.array(c[:3]) + nn * R * (1, 1, .84); out = V3(nn); d = V3((nn[0] + rd.normal() * .30, nn[1] * .5 + rd.normal() * .2, -dn + nn[2] * .8 + rd.normal() * .30)); d.normalize()
            z = (d); x = z.cross(out + V3((0, -.4, .2))); x = x.normalized() if x.length > .01 else V3((1, 0, 0)); a = rd.normal() * .5; y = x.cross(z); M = np.array([x * math.cos(a) + y * math.sin(a), y, z]).T; sz = s * rd.uniform(.72, 1.25); g = P[1 if m2 is not None and rd.random() < k2 else 0]; o = len(g[0])
            V = (Q * (sz * .95, 1, sz)) @ M.T + p; big = np.array(p) - mc; big /= max(1e-6, np.linalg.norm(big)); nr = nn * .74 + big * .50 + rd.normal(size=3) * soft + (0, 0, up); nr /= np.linalg.norm(nr); g[0].extend(V.tolist()); g[1].append(tuple(range(o, o + len(Q)))); g[2].extend([tuple(nr)] * len(Q))
    for g, mm in ((P[0], m), (P[1], m2)):
        if not g[0]: continue
        me = bpy.data.meshes.new('lv'); me.from_pydata(g[0], [], g[1]); o = obj(me, mm, smooth=True); me.normals_split_custom_set_from_vertices(g[2]); o.visible_shadow = True
def limb(P, R, m, n=9): return sweep(P, R, m, n)
def tree(h, r, bk, seed, bend=.15, forks=6, spread=.52, z0=.38, heads=1.0, head=.15, flat_=.8, roots=6):   # a trunk that leans and forks, → heads for foliage
    rd = np.random.default_rng(seed); C = []; n = 14; P = []; x = 0
    for i in range(n): t = i / (n - 1); x = bend * h * .5 * math.sin(t * 2.2) + .035 * h * math.sin(t * 7 + seed); P.append(V3((x, 0, t * h * .74)))
    R = [r * (1.65 - 1.35 * (i / (n - 1)) ** .5) + (.5 * r if i == 0 else 0) for i in range(n)]; limb(P, R, bk, 14)
    for i in range(3): a = i * 2.1; limb([p + V3((math.cos(a + j * .22) * R[j] * .82, math.sin(a + j * .22) * R[j] * .82, 0)) for j, p in enumerate(P[:9])], [q * .30 for q in R[:9]], bk, 6)   # ribs winding up the trunk
    for i in range(roots): a = 2 * PI * i / roots + rd.uniform(-.3, .3); l = r * rd.uniform(3, 5); limb([(math.cos(a) * r * .4, math.sin(a) * r * .4, r * 1.7), (math.cos(a) * r * 1.6, math.sin(a) * r * 1.6, r * .55), (math.cos(a + .2) * l, math.sin(a + .2) * l, -.06)], [r * .62, r * .42, r * .10], bk, 8)
    for i in range(forks):
        t = z0 + (1 - z0) * (i + .4) / forks; k = min(n - 2, int(t * (n - 1))); s_ = 1 if i % 2 else -1; l = h * spread * (1.0 - .5 * t) * rd.uniform(.8, 1.15); d = V3((s_, rd.uniform(-.7, .4), rd.uniform(.35, .9))).normalized(); Q = [P[k]]
        for j in range(6): d = (d + V3(rd.normal(size=3) * .20) + V3((0, 0, .10))).normalized(); Q.append(Q[-1] + d * l / 6)
        limb(Q, [R[k] * .60 * (1 - .82 * j / 6) for j in range(7)], bk, 8); C.append((*Q[-1], h * head * rd.uniform(.9, 1.25) * heads)); C.append((*(Q[4] + V3((rd.normal() * .2, -.2, h * .04))), h * head * rd.uniform(.7, 1.0) * heads))
    T = P[-1]; C += [(T.x, 0, T.z + h * .06, h * head * 1.25 * heads), (T.x + h * .10, -.1 * h, T.z - h * .02, h * head * heads), (T.x - h * .11, -.08 * h, T.z - h * .03, h * head * heads)]; return C, P, R
def tuft(n, h, w, m, seed, lean=.4, bw=.05, y=0, x0=0, m2=None):   # blades that share the light of the whole tuft
    rd = np.random.default_rng(seed); G = [([], [], []), ([], [], [])]
    for i in range(n):
        x = x0 + rd.normal() * w * .30; yy = y + rd.normal() * .16; H = h * rd.uniform(.45, 1) * (1 - .35 * min(1, abs(x - x0) / w)); a = (x - x0) / w * 1.3 + rd.normal() * lean; b = bw * rd.uniform(.7, 1.4); g = G[i % 3 == 0 and m2 is not None]; o = len(g[0]); K = 5
        for j in range(K + 1): t = j / K; ox = a * H * t * t * .8; ww = b * (1 - t ** 1.6); g[0].extend([(x + ox - ww, yy, H * t * (1 - .12 * abs(a) * t)), (x + ox + ww, yy + .01, H * t * (1 - .12 * abs(a) * t))]); nn = V3((a * .5 + (.35 if j > 2 else 0), -.6, .25 + t * .9)).normalized(); g[2].extend([tuple(nn)] * 2)
        g[1].extend([(o + 2 * j, o + 2 * j + 1, o + 2 * j + 3, o + 2 * j + 2) for j in range(K)])
    for g, mm in zip(G, (m, m2)):
        if g[0]: me = bpy.data.meshes.new('gr'); me.from_pydata(g[0], [], g[1]); obj(me, mm, smooth=True); me.normals_split_custom_set_from_vertices(g[2])
def drape(pts, l, m, seed, n=5, w=.07):   # moss hanging in tongues
    rd = np.random.default_rng(seed); V, F, Nn = [], [], []
    for p in pts:
        for i in range(n):
            q = np.array(p[:3]) + (rd.normal() * w * 3, -abs(rd.normal()) * .05, rd.normal() * w); LL = l * rd.uniform(.35, 1.15); K = 6; o = len(V); sw = rd.normal() * .10
            for j in range(K + 1): t = j / K; g = w * (1 - t ** 1.5) * (1 + .35 * math.sin(j * 2.3 + i)); V += [(q[0] - g + sw * t * t, q[1], q[2] - LL * t), (q[0] + g + sw * t * t, q[1], q[2] - LL * t)]; Nn += [(.35, -.8, .55 - t * .9)] * 2
            F += [(o + 2 * j, o + 2 * j + 1, o + 2 * j + 3, o + 2 * j + 2) for j in range(K)]
    me = bpy.data.meshes.new('dr'); me.from_pydata(V, [], F); obj(me, m, smooth=True); me.normals_split_custom_set_from_vertices([tuple(V3(q).normalized()) for q in Nn])
def ashlar(w, h, d, m, seed, bw=.7, bh=.36, gone=None, x0=0, z0=0, y=0, bev=.05, moss=None, jut=.04):   # a wall of dressed stones, each its own thing, so each gets its own edge
    rd = random.Random(seed); T = []
    for j in range(int(round(h / bh))):
        x = -w / 2 - (bw * .5 if j % 2 else 0)
        while x < w / 2 - .02:
            b = bw * rd.uniform(.72, 1.28); a0, a1 = max(-w / 2, x), min(w / 2, x + b); x += b
            if a1 - a0 < .10: continue
            cx, cz = (a0 + a1) / 2, (j + .5) * bh
            if gone and gone(cx, cz): continue
            box(x0 + cx, y + rd.uniform(-jut, jut), z0 + cz, a1 - a0 - .02, d, bh - .02, m, (rd.uniform(-.008, .008), rd.uniform(-.012, .012), 0), bev); T.append((x0 + cx, y - d / 2, z0 + cz + bh / 2, a1 - a0))
    return T
# ---- light and lens
def sun(d, e, c, a=.05): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hexc(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = V3(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def light42(k=1): b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = .42; sun((.95, -.62, 1.05), 3.6, 0xffffff); sun((-.8, -.5, .35), .28, 0xffffff, .5)
def shot42(f, x0, x1, z0, z1, px, S=2, smp=24, el=.10, top=False):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; w, h = x1 - x0, z1 - z0; D = 480
    if top: o.location = ((x0 + x1) / 2, (z0 + z1) / 2, 60); o.rotation_euler = (0, 0, 0)
    else: o.location = ((x0 + x1) / 2, -D * math.cos(el), (z0 + z1) / 2 + D * math.sin(el)); o.rotation_euler = (PI / 2 - el, 0, 0)
    c.ortho_scale = max(w, h); c.clip_start = 1; c.clip_end = 2000; r = s.render; r.engine = 'CYCLES'; s.cycles.samples = smp if px > 30 else 9; s.cycles.use_adaptive_sampling = True; r.use_persistent_data = False; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; r.film_transparent = True; s.cycles.pixel_filter_type = 'BOX'; s.cycles.filter_width = .01 if False else 1.0
    if os.environ.get('HIZLI'): s.cycles.samples = 5; s.cycles.max_bounces = 0; r.resolution_x, r.resolution_y = round(w * px / 2), round(h * px / 2); r.filepath = f[:-4] + '_hizli.png'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', 4)); return bpy.ops.render.render(write_still=True)   # a quick look at the shape
    r.resolution_x, r.resolution_y = round(w * px) * S, round(h * px) * S; r.filepath = f; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', 4)); v = s.view_layers[0]
    v.use_pass_diffuse_color = v.use_pass_normal = v.use_pass_z = v.use_pass_object_index = v.use_pass_material_index = v.use_pass_emit = True
    n = 1; ns = {}
    for q in bpy.data.objects:
        if q.type == 'LIGHT': q.visible_camera = False
        elif q.type == 'MESH': q.pass_index = n % 32000; n += 1
    for i, m in enumerate(bpy.data.materials): m.pass_index = i + 1; ns[i + 1] = m.name
    r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; bpy.ops.render.render(write_still=True); json.dump(dict(mats=ns, S=S, px=px, box=[x0, x1, z0, z1]), open(f[:-4] + '.json', 'w'))
def floor42(c=0x4a5a34, z=-.03): fl = obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-90, -40, z), (90, -40, z), (90, 40, z), (-90, 40, z))])), flat('floor', c)); fl.visible_camera = False
def run(P, names, out):
    t = time.time()
    for n in names:
        fn, x0, x1, z0, z1, px, fl = P[n]; scene(); MATS.clear(); random.seed(7); fn(); floor42() if fl else None; light42(); shot42(f'{out}/{n}.exr', x0, x1, z0, z1, px); print('BITTI', n, round(time.time() - t), flush=True)
if __name__ == '__main__':
    sys.modules['kit42'] = sys.modules['__main__']; import importlib; M = importlib.import_module(sys.argv[1]); os.makedirs(f'{H_}/w', exist_ok=True); run(M.P, sys.argv[2:] or list(M.P), f'{H_}/w')
