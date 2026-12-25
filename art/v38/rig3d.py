"""The same heroes for the run and the fight: python rig3d.py <id…> → w/r/<id>.npz + <id>.png
The workshop's hero stands with his arms out; everything on him becomes one skin (voxels), is brought down to a few thousand triangles, and his
colours, folds and shadows are painted onto one small picture. Then the skin is carried over to the game's skeleton, bone by bone.
Picture: body 384 x 384, below it the skirt (256 x 96, once round him, the middle of the back at both ends) and the cape (128 x 96)."""
import sys, os, json, time, math, numpy as np, bpy, bmesh; import hero as H; from cliff import scene; from heroes16 import *; from heroes16 import HERO
from mathutils import Vector, Matrix; from mathutils.kdtree import KDTree
os.makedirs('w/r', exist_ok=True); TRIS, TX = int(os.environ.get('TRIS', 5600)), int(os.environ.get('TX', 384)); KX, RO = TX // 384, os.environ.get('RO', 'w/r')   # TX=768: twice the detail (V42)
ARM = lambda q: dict(w=(q * .56, .02, 1.12), el=(q * .3, .9, -.2), hand=(q * .55, -.05, -.85), up=(0, -1, 0), curl=58)
REST = dict(turn={}, arm={'R': ARM(-1), 'L': ARM(1)})
BN = ['hips', 'torso', 'head', 'shL', 'elL', 'shR', 'elR', 'hpL', 'knL', 'ftL', 'hpR', 'knR', 'ftR']
SX = .158
GJ = {'hips': (0, .70), 'torso': (0, .76), 'head': (0, 1.165), 'shL': (-SX, 1.10), 'elL': (-SX, .86), 'haL': (-SX, .70), 'shR': (SX, 1.10), 'elR': (SX, .86), 'haR': (SX, .70), 'hpL': (-.085, .67), 'knL': (-.085, .34), 'ftL': (-.085, .05), 'hpR': (.085, .67), 'knR': (.085, .34), 'ftR': (.085, .05)}
def tag(b): return lambda n0: [o.__setitem__('bone', b) for o in bpy.data.objects if o not in n0]
def held(b, f, *a, **k): n0 = set(bpy.data.objects); f(*a, **k); [o.__setitem__('bone', b) for o in bpy.data.objects if o not in n0]
def scab(m=None, l=.80, y=.0): a, b = V3((.235, -.10 + y, 1.02)), V3((.335, .34 + y, .62)); u = (b - a).normalized(); T = np.linspace(0, 1, 9); P = [a.lerp(b, t) + V3((0, 0, -.05 * math.sin(PI * t))) for t in T]; sweep(P, [.022, .024, .023, .022, .021, .020, .019, .018, .017], m or sof('sheath', 0x3a2620, 0x20140f, .5), 10, flat=1.5); [sweep([P[i], P[i].lerp(P[i + 1], .3)], [.027, .027], GOLD(), 10, flat=1.5) for i in (0, 3, 5)]; g = a - u * .10; sweep([a - u * .01, g], [.014, .014], DLEA(), 8); ball(*(a - u * .115), .020, GOLD(), n=9); c = a - u * .012; sweep([c + V3((-.05, -.01, .01)), c, c + V3((.05, .01, -.01))], [.009, .012, .009], GOLD(), 8)
def backbow():
    P = [V3((.30 * math.sin(-1.25 + 2.5 * t) * 1.45, .185 + .015 * math.cos(PI * t), 1.24 + .42 * math.cos(PI * t) * 1.0)) for t in np.linspace(0, 1, 2)]; a, b = V3((-.26, .17, 1.58)), V3((.24, .19, .92)); u = (b - a).normalized(); s = V3((u.z, 0, -u.x)); L = [a.lerp(b, t) + s * (-.14 * math.sin(PI * t) + .05 * math.cos(2 * PI * t)) for t in np.linspace(0, 1, 15)]; sweep(L, [.008, .012, .014, .015, .015, .016, .018, .019, .018, .016, .015, .015, .014, .012, .008], WOODM(), 8); sweep([L[0], L[-1]], [.004, .004], sof('string', 0xe8dcc0, 0xc0b090), 5); [sweep([L[i], L[i + 1]], [.019, .019], GOLD(), 8) for i in (2, 11)]
def musket(): a, b = V3((-.20, .165, 1.62)), V3((.17, .185, .86)); u = (b - a).normalized(); P = lambda t: a.lerp(b, t); sweep([P(t) for t in (.18, .55, .72, .85, 1.0)], [.015, .018, .021, .030, .034], WOODM(), 9, flat=1.4); sweep([P(-.12), P(.6)], [.012, .013], STEEL(), 9); [sweep([P(t), P(t + .02)], [.024, .024], GOLD(), 9) for t in (.2, .4, .58)]
def quiver(n=7):
    a, b = V3((-.275, .07, 1.02)), V3((-.345, .23, .66)); u = (b - a).normalized(); s_ = V3((0, 1, 0)).cross(u).normalized(); T = np.linspace(0, 1, 9); sweep([a.lerp(b, t) for t in T], [.034 + .012 * t for t in T], LEA(), 14, flat=1.4)
    for t in (.03, .5, .96): r = .038 + .012 * t; sweep([a.lerp(b, t) + u * e for e in (-.018, -.012, .012, .018)], [r * .9, r, r, r * .9], GOLD(), 14, flat=1.4)
    for i in range(n): o = a + s_ * rnd.uniform(-.02, .02) + V3((0, rnd.uniform(-.03, .03), 0)); sweep([o, o - u * .13], [.006, .006], WOODM(), 5); sweep([o - u * .09, o - u * .15, o - u * .18], [.013, .013, .006], sof('feather', 0xe8dcc8, 0xb0a090, .9, 30, .2) if i % 2 == 0 else sof('feathr', 0xc83a2a, 0x801c18, .9, 30, .2), 4, flat=.5)
BACK = {
    'kipcak': lambda: (held('hips', quiver), held('hips', scab)), 'hun': lambda: (held('hips', quiver), held('hips', scab), held('torso', backbow)), 'alpkiz': lambda: (held('hips', quiver), held('hips', scab)), 'kaan': lambda: (held('hips', quiver), held('hips', scab, sof('sheath', 0x2a4a8a, 0x182c56, .5))),
    'kam': lambda: held('torso', drum, (0, .215, 1.24), (0, 1, .05), .20, V3((0, .3, 0))), 'bedevi': lambda: held('hips', scab), 'ingiliz': lambda: held('hips', scab, sof('sheath', 0x8a1c20, 0x5a1014, .5)), 'viking': lambda: held('hips', scab), 'hashashi': lambda: held('hips', scab, sof('sheath', 0x7a1c1c, 0x4a0e10, .5)),
    'korsan': lambda: held('hips', scab), 'cin': lambda: held('hips', scab, sof('sheath', 0x7a1c24, 0x4a0f14, .4)), 'agojie': lambda: held('torso', musket), 'firavun': lambda: None, 'alman': lambda: None, 'mim': lambda: None, 'can': lambda: None,
    'erten': lambda: (held('hips', quiver), held('torso', backbow)), 'kamana': lambda: held('torso', drum, (0, .215, 1.24), (0, 1, .05), .20, V3((0, .3, 0))), 'toygar': lambda: held('hips', scab), 'ceri': lambda: held('hips', scab, sof('sheath', 0x5a3470, 0x341c44, .5)), 'aybike': lambda: held('hips', quiver)}
def shields(i, J):   # on the left forearm, facing out
    if i not in ('ingiliz', 'viking', 'toygar'): return
    a, b = V3(J['lowerarm01.L.head']), V3(J['wrist.L.head']); u = (b - a).normalized(); c = a.lerp(b, .55); n = V3((0, -1, 0)).cross(u); n = V3((.75, 0, .66)); n = (n - u * n.dot(u)).normalized(); held('elL', EXS[i], c + n * .070, n)
EXS = {}
def setup():
    import inspect, heroes16 as Q
    src = lambda f: inspect.getsource(f)
    for i, fn, w in (('ingiliz', 'heater', 'a_eng'), ('viking', 'rshield', 'a_vik'), ('toygar', 'rshield', 'a_toy')):
        s = src(getattr(Q, w)); k = s.index(fn + '((') + len(fn) + 1; d = 0   # his shield as in the picture, only elsewhere
        for j in range(k - 1, len(s)):
            d += s[j] in '([{'; d -= s[j] in ')]}'
            if d == 0: break
        args = s[k:j]; depth = 0; parts = ['']
        for ch in args:
            depth += ch in '([{'; depth -= ch in ')]}'
            if ch == ',' and depth == 0: parts.append('')
            else: parts[-1] += ch
        EXS[i] = eval('lambda c, n: %s(c, n, %s)' % (fn, ', '.join(parts[2:]).replace('.24', '.20')), {**Q.__dict__, 'W': V3((0, .3, 0))})
# ---------- paint: every stuff as light it gives back: its colour, the shade between folds, a soft light from above; metal shines in bands
def paint():
    for m in bpy.data.materials:
        if not m.use_nodes or 'pnt' in m: continue
        N, L = m.node_tree.nodes, m.node_tree.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None); o = next((n for n in N if n.type == 'OUTPUT_MATERIAL'), None)
        if not b or not o: continue
        m['pnt'] = 1; e = N.new('ShaderNodeEmission'); ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 6; ao.inputs['Distance'].default_value = .09; g = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], sp.inputs[0])
        def ramp(S):
            r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = S[0][0]; r.color_ramp.elements[1].position = S[-1][0]
            for x, _ in S[1:-1]: r.color_ramp.elements.new(x)
            for q, (x, v) in zip(r.color_ramp.elements, S): q.color = (v, v, v, 1)
            f = N.new('ShaderNodeMapRange'); f.inputs[1].default_value = -1; L.new(sp.outputs[2], f.inputs[0]); L.new(f.outputs[0], r.inputs[0]); return r.outputs[0]
        def mul(a, q): n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = 'MULTIPLY'; n.inputs[0].default_value = 1; n.clamp_result = False; L.new(a, n.inputs[6]); L.new(q, n.inputs[7]); return n.outputs[2]
        sf, mt = ramp([(0, .62), (.5, .88), (1, 1.0)]), ramp([(0, .30), (.42, .42), (.56, .80), (.70, 1.0), (.80, .74), (1, .92)]); a2 = N.new('ShaderNodeGamma'); a2.inputs[1].default_value = .30 if m.name.startswith('hair') else 1.25; L.new(ao.outputs[0], a2.inputs[0])
        bc = b.inputs['Base Color']; c = bc.links[0].from_socket if bc.links else None
        if c is None: q = N.new('ShaderNodeRGB'); q.outputs[0].default_value = bc.default_value; c = q.outputs[0]
        mi = b.inputs['Metallic']; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[0].default_value = mi.default_value; mi.links and L.new(mi.links[0].from_socket, x.inputs[0]); L.new(sf, x.inputs[6]); L.new(mt, x.inputs[7]); L.new(mul(mul(c, x.outputs[2]), a2.outputs[0]), e.inputs[0]); L.new(e.outputs[0], o.inputs[0])
        gl = next((v for k, v in (('lens', 1.6), ('seal', 1.5)) if m.name.startswith(k)), 1.22 if mi.default_value > .5 else 1.06); e.inputs[1].default_value = gl
KEEP = {'skin', 'eye', 'pupil', 'iris', 'hair', 'lip', 'liprd', 'kohl', 'lens', 'dial', 'gem', 'foam', 'jade', 'hoodin', 'mouth', 'lash', 'brow'}
def mask():   # the same bake once more: white where a colour is his own and no outfit may change it
    for m in bpy.data.materials:
        if 'pnt' not in m: continue
        e = next(n for n in m.node_tree.nodes if n.type == 'EMISSION'); [m.node_tree.links.remove(l) for l in [*e.inputs[0].links]]; v = 1. if m.name.split('.')[0] in KEEP else 0.; e.inputs[0].default_value = (v, v, v, 1); e.inputs[1].default_value = 1
def ops(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def solid_all(objs):   # all of it closed, as one mesh
    dg = bpy.context.evaluated_depsgraph_get(); V, F, n = [], [], 0
    for o in objs:
        bm = bmesh.new(); bm.from_mesh(o.evaluated_get(dg).data); nb = sum(1 for e in bm.edges if len(e.link_faces) == 1); bm.free()
        if nb > 5 and o.name != 'fill': t = o.modifiers.new('zz', 'SOLIDIFY'); t.thickness = .018; t.offset = -.6   # open cloth and shells get a wall
    dg.update()
    for o in objs:
        if o.data.name.startswith('lash'): continue
        e = o.evaluated_get(dg); me = e.to_mesh(); q = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3); M = np.array(o.matrix_world); V.append(q @ M[:3, :3].T + M[:3, 3]); F += [tuple(i + n for i in p.vertices) for p in me.polygons]; n += len(q); e.to_mesh_clear()
    me = bpy.data.meshes.new('all'); me.from_pydata(np.vstack(V).tolist(), [], F); o = bpy.data.objects.new('LOW', me); bpy.context.scene.collection.objects.link(o); return o
def shells(o):   # only what can be seen from outside stays
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); seen, kill = set(), []
    for f in bm.faces:
        if f.index in seen: continue
        st, L = [f], []; seen.add(f.index)
        while st:
            a = st.pop(); L.append(a)
            for e in a.edges:
                for b in e.link_faces:
                    if b.index not in seen: seen.add(b.index); st.append(b)
        vol = sum(a.verts[0].co.dot(a.verts[i].co.cross(a.verts[i + 1].co)) for a in L for i in range(1, len(a.verts) - 1)) / 6
        if vol < 2e-6: kill += L
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free()
def build(i, parts, c2):
    s = scene(); q = HERO.get(i, {}); c = dict(q.get('c', {})); c.update(rest=1, pose=REST, wind=(0, .32, -.05), **c2)
    if parts is not None: c['parts'] = parts
    H.C, H.COL = c, q.get('col', {}); H.PH = 0; return s, H.hero()
ALLP = {'torso', 'trouser', 'glove', 'boots', 'boottop', 'straps2', 'greave', 'skirt', 'cape', 'lam', 'mirror', 'straps', 'belt', 'hip', 'pauld', 'vamb', 'fur', 'clasp'}
def join(objs):   # many things as one: baking walks through its objects one by one
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); return [bpy.context.view_layer.objects.active]
def bake(low, high, img, ex, far, margin, n=6):
    high = join(high) if len(high) > 1 else high
    m = bpy.data.materials.new('bk'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; low.data.materials.clear(); low.data.materials.append(m); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = n; s.cycles.use_denoising = False; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('TH', '2')); s.view_settings.view_transform = 'Standard'
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in high]; low.select_set(True); bpy.context.view_layer.objects.active = low
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=ex, max_ray_distance=far, margin=margin, use_clear=True); global LAST; LAST = high; P = np.zeros(img.size[0] * img.size[1] * 4, 'f'); img.pixels.foreach_get(P); return P.reshape(img.size[1], img.size[0], 4)[::-1]
def weights(i, r):   # each point of MakeHuman's body → share of every bone of ours
    P = r['P']; rig = json.load(open(D + '/rigs/default_weights.mhw'))['weights']; W = np.zeros((len(P), len(BN)))
    def of(b):
        s = b[-1] if b[-2:] in ('.L', '.R') else ''; n = b.split('.')[0]
        if n.startswith(('spine05', 'spine04', 'pelvis', 'root')): return 'hips'
        if n.startswith(('spine', 'breast', 'clavicle', 'shoulder')): return 'torso'
        if n.startswith('neck01'): return 'torso'
        if n.startswith('upperarm'): return 'sh' + s
        if n.startswith(('lowerarm', 'wrist', 'finger', 'metacarpal')): return 'el' + s
        if n.startswith('upperleg'): return 'hp' + s
        if n.startswith('lowerleg'): return 'kn' + s
        if n.startswith(('foot', 'toe')): return 'ft' + s
        return 'head'
    for b, L in rig.items():
        k = BN.index(of(b))
        for v, w in L: W[v, k] += w
    return W / np.maximum(1e-9, W.sum(1, keepdims=True))
def carry(V, N, W, J, HK=.86):   # from his joints to the game's
    B = lambda n: np.array(J[n]); g = lambda k: np.array([-GJ[k][0], 0, GJ[k][1]]); out, nrm = np.zeros_like(V), np.zeros_like(N); K = .80
    seg = {'hips': ('spine05.head', None), 'torso': None}
    ls, rs = B('upperarm01.L.head'), B('upperarm01.R.head'); hl = B('upperleg01.L.head'); y0 = (ls[1] + hl[1]) / 2; cx = (ls[0] + rs[0]) / 2; ks = (GJ['shL'][1] - GJ['hpL'][1]) / (ls[2] - hl[2]); T = lambda v: np.stack([(v[:, 0] - cx) * K, (v[:, 1] - y0) * K, GJ['hpL'][1] + (v[:, 2] - hl[2]) * ks], 1); nk = B('head.head'); Tn = T(nk[None])[0]
    for k, b in enumerate(BN):
        w = W[:, k:k + 1]
        if w.max() == 0: continue
        if b in ('hips', 'torso'): p, R = T(V), np.eye(3)
        elif b == 'head': p, R = (V - nk) * HK + Tn, np.eye(3)
        else:
            s = b[-1]; a, e, A, E_, wd = {'sh': ('upperarm01', 'lowerarm01', 'sh', 'el', K), 'el': ('lowerarm01', 'wrist', 'el', 'ha', K), 'hp': ('upperleg01', 'lowerleg01', 'hp', 'kn', K), 'kn': ('lowerleg01', 'foot', 'kn', 'ft', K), 'ft': ('foot', None, 'ft', None, K)}[b[:2]]; a = B(f'{a}.{s}.head'); A = g(A + s)
            if e is None: p = np.stack([(V[:, 0] - a[0]) * K, (V[:, 1] - a[1]) * K, V[:, 2] * (A[2] / a[2]) - A[2]], 1) + A; R = np.eye(3)
            else:
                e = B(f'{e}.{s}.head'); E_ = g(E_ + s); u = (e - a) / np.linalg.norm(e - a); U = (E_ - A) / np.linalg.norm(E_ - A); R = minrot(u, U); L = np.linalg.norm(E_ - A) / np.linalg.norm(e - a); d = V - a; t = d @ u; q = (d - t[:, None] * u) * wd; lim = np.linalg.norm(e - a); t2 = np.where(t > lim, lim * L + (t - lim) * K, t * L); p = (q + t2[:, None] * u) @ R.T + A
        out += w * p; nrm += w * (N @ R.T)
    return out, nrm / np.maximum(1e-9, np.linalg.norm(nrm, axis=1, keepdims=True))
def run(i):
    t0 = time.time(); T_ = lambda n: print('  ', i, n, round(time.time() - t0, 1), flush=True); q = HERO.get(i, {}); own = q.get('c', {}).get('parts', ALLP); cap = 'cape' in own; A = np.zeros((TX + 96 * KX, TX, 3), 'f'); MK = np.zeros((TX + 96 * KX, TX), bool)
    # 1 · body
    s, r = build(i, own - {'skirt', 'hip', 'cape'} | ({'trouser'} if i == 'firavun' else set()), dict(arms=lambda P, J, *a: (BACK[i](), shields(i, J)))); J, P = r['J'], r['P']; wz = J['spine05.head'][2]; W0 = weights(i, r); hi = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in [*hi]:
        if o.data.name.split('.')[0] in ('skirt', 'apron'): bpy.data.objects.remove(o); hi.remove(o); continue
        if o.data.name.split('.')[0] == 'robe' or (not o.get('bone') and o.data.name.split('.')[0] not in ('skin', 'bare', 'trouser', 'boot', 'fill', 'torso', 'sock') and len(o.data.vertices) and max(v.co.z for v in o.data.vertices) > wz - .02 and min(v.co.z for v in o.data.vertices) < wz - .25):   # of a long coat only what is above the belt: the rest is cloth of its own
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < wz - .02], context='FACES'); bm.to_mesh(o.data); bm.free()
        elif len(o.data.vertices) > 4 and not o.get('bone'):   # a hem left alone
            z = [(o.matrix_world @ v.co) for v in [*o.data.vertices][::max(1, len(o.data.vertices) // 40)]]; sx = max(p.x for p in z) - min(p.x for p in z); zz = max(p.z for p in z)
            if zz < wz - .06 and i == 'firavun' and sx < .34 and min(p.y for p in z) < r['J']['spine05.head'][1] - .16: bpy.data.objects.remove(o); hi.remove(o); continue
            if zz < wz - .10 and sx > .34 and ('robe' in str(q.get('c', {}).get('extra', '')) or True) and min(p.x for p in z) < -.15 and max(p.x for p in z) > .15: bpy.data.objects.remove(o); hi.remove(o)
    hc = (V3(J['head.head']) + V3(J['head.tail'])) / 2; ez = V3(J['head.head']).z - .005
    for o in hi:
        if o.data.name.split('.')[0] == 'skin':
            for v in o.data.vertices:
                if v.co.z > ez and v.co.y > hc.y - .01: v.co.y = hc.y - .01 + (v.co.y - hc.y + .01) * .62; v.co.x = hc.x + (v.co.x - hc.x) * .88
                if v.co.z > hc.z + .05: v.co.z = hc.z + .05 + (v.co.z - hc.z - .05) * .75
    P = P.copy(); q_ = (P[:, 2] > ez) & (P[:, 1] > hc.y - .02); P[q_] = np.array(hc) + (P[q_] - np.array(hc)) * .70
    if i in BACKHAIR: ball(hc.x, hc.y + .034, hc.z - .012, .094 if i in ('hun', 'alpkiz', 'kaan', 'alman') else .099, MATS.get('hair') or HAIR(), n=14); hi.append(bpy.context.scene.objects[-1])
    if i in FALL:   # a full fall of hair over the nape, thick overlapping locks
        L, rr = FALL[i]
        for lay, dy in ((0, .0), (1, .014)):
            for q in range(9): a_ = (q - 4) * .30 + lay * .15; bx, by = math.sin(a_), math.cos(a_); z0 = hc.z + .050; l_ = L * (1 - .10 * abs(q - 4) / 4) * (1 - .12 * lay); sweep([V3((hc.x + bx * (.070 + .020 * min(1, 3 * t) + .012 * t), hc.y + by * (.074 + .026 * min(1, 3 * t) + dy) , z0 - l_ * t)) for t in np.linspace(0, 1, 9)], [rr * k for k in (.7, 1, 1.05, 1.05, 1, .95, .85, .62, .2)], MATS.get('hair') or HAIR(), 8); hi.append(bpy.context.scene.objects[-1])
    if i in FALL:   # locks drawn downwards come out inside out: turn them, or they bake black
        for o in hi:
            if o.data.name.split('.')[0] != 'dome' and any(q.material and q.material.name.startswith('hair') for q in o.material_slots): bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); print('turned', o.name)
    ff = [f for f in load()[1]['body']]; me = bpy.data.meshes.new('fill'); me.from_pydata(P.tolist(), [], ff); fi = bpy.data.objects.new('fill', me); s.collection.objects.link(fi); fi.data.materials.append(MATS['skin'])
    T_('built'); low = solid_all(hi + [fi]); T_('joined %d' % len(low.data.polygons)); ops(low); m = low.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0078; bpy.ops.object.modifier_apply(modifier='r'); n0 = 2 * len(low.data.polygons); T_('voxel'); m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 60000 / n0); bpy.ops.object.modifier_apply(modifier='d'); T_('60k'); shells(low); n = sum(len(p.vertices) - 2 for p in low.data.polygons)
    m = low.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 9; bpy.ops.object.modifier_apply(modifier='s'); m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, TRIS / n); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); shells(low)
    for p in low.data.polygons: p.use_smooth = True
    bpy.data.objects.remove(fi); print(i, 'voxel tris', n, '→', len(low.data.polygons), round(time.time() - t0), flush=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(75), island_margin=.005, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    tg = [(o, o['bone']) for o in hi if o.get('bone')]; kt = None; dg = bpy.context.evaluated_depsgraph_get()
    if tg:
        L = []
        for o, b in tg: e = o.evaluated_get(dg).to_mesh(); L += [(o.matrix_world @ v.co, BN.index(b)) for v in e.vertices]
        kt = KDTree(len(L)); [kt.insert(p, k) for k, (p, _) in enumerate(L)]; kt.balance()
    T_('uv'); paint(); img = bpy.data.images.new('b', TX * 2, TX * 2, float_buffer=True); img.colorspace_settings.name = 'sRGB'; B = bake(low, hi, img, .012, .05, 6); srgb = lambda c: np.maximum(c, 0) ** .82; B = srgb(B[..., :3]); B = (B[::2, ::2] + B[1::2, ::2] + B[::2, 1::2] + B[1::2, 1::2]) / 4; A[:TX] = B; mask(); img.scale(TX, TX); MK[:TX] = bake(low, LAST, img, .012, .05, 3, 1)[..., 0] > .5
    T_('baked'); me = low.data; nv = len(me.vertices); V = np.zeros(nv * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); N = np.zeros(nv * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
    kd = KDTree(len(P)); use = sorted({v for k in ('body', 'helper-tights') for f in load()[1][k] for v in f}); [kd.insert(P[v], v) for v in use]; kd.balance(); W = np.zeros((nv, len(BN)))
    for v in range(nv):
        L_ = kd.find_n(V[v], 6); ws = np.array([1 / (d + .004) ** 2 for _, _, d in L_]); W[v] = (W0[[k for _, k, _ in L_]] * ws[:, None]).sum(0) / ws.sum(); d0 = L_[0][2]
        if d0 > .055 and V[v][2] > wz - .05 and V[v][2] < J['neck01.head'][2] + .05 and abs(V[v][0]) < .34 and V[v][1] > .1: W[v] = 0; W[v, BN.index('torso')] = 1
        if kt:
            p, k, d = kt.find(V[v])
            if d < .014 and d < d0 * .9: W[v] = 0; W[v, L[k][1]] = 1
    # the two strongest
    ed = np.array([e.vertices[:] for e in me.edges])
    for _ in range(2): S_ = W.copy(); c = np.ones(nv); np.add.at(S_, ed[:, 0], W[ed[:, 1]]); np.add.at(S_, ed[:, 1], W[ed[:, 0]]); np.add.at(c, ed[:, 0], 1); np.add.at(c, ed[:, 1], 1); rig_ = W.max(1) > .999; W2 = S_ / c[:, None]; W = np.where(rig_[:, None], W, W2)
    o2 = np.argsort(-W, 1)[:, :2]; w2 = np.take_along_axis(W, o2, 1); w2 /= w2.sum(1, keepdims=True); WW = np.zeros_like(W); np.put_along_axis(WW, o2, w2, 1); V2, N2 = carry(V, N, WW, J)
    uv = me.uv_layers[0].data; key, VI, IX = {}, [], []
    for p in me.polygons:
        t = []
        for l in p.loop_indices: v = me.loops[l].vertex_index; u = uv[l].uv; k = (v, round(u.x * 4096), round(u.y * 4096)); (k in key) or (key.__setitem__(k, len(VI)), VI.append((v, u.x, u.y))); t.append(key[k])
        IX.append(t)
    VI = np.array(VI); vi = VI[:, 0].astype(int); UV = np.stack([VI[:, 1], (1 - VI[:, 2]) * TX / (TX + 96 * KX)], 1)
    T_('skin'); # 2 · the skirt, unrolled
    hem = 0; zt = wz + .05
    if 'skirt' in own:
        s, r = build(i, own & {'skirt', 'hip', 'torso'} | {'skirt'}, dict(arms=lambda *a: None, head=lambda *a: None)); pel = V3(r['J']['spine05.head']); hi = []
        for o in [o for o in bpy.data.objects if o.type == 'MESH']:
            n = o.data.name.split('.')[0]; z = [o.matrix_world @ V3(c) for c in o.bound_box]; mid = sum((p for p in z), V3()) / 8
            if n in ('skin', 'bare', 'glove', 'sleeve', 'slv', 'torso', 'capelet', 'lash', 'trouser', 'boot') or (mid.z > wz + .02 and n != 'robe') or (max(p.z for p in z) > wz + .12 and n != 'robe') or (n not in ('skirt', 'robe', 'apron') and max(p.x for p in z) - min(p.x for p in z) < .30 and max(p.z for p in z) - min(p.z for p in z) < .25 and not (i == 'firavun' and mid.y < pel.y - .12)): bpy.data.objects.remove(o)
            else: hi.append(o)
        dg = bpy.context.evaluated_depsgraph_get(); zs = [min((o.matrix_world @ v.co).z for v in o.data.vertices) for o in hi]; hem = min(zs); nu, nv_ = 96, 24; R_ = .62; vv = [(pel.x - math.cos(PI / 2 + 2 * PI * a / nu) * R_, pel.y + math.sin(PI / 2 + 2 * PI * a / nu) * R_, zt + (hem + .004 - zt) * b / nv_) for b in range(nv_ + 1) for a in range(nu + 1)]
        me = bpy.data.meshes.new('cyl'); F = [(b * (nu + 1) + a, b * (nu + 1) + a + 1, (b + 1) * (nu + 1) + a + 1, (b + 1) * (nu + 1) + a) for b in range(nv_) for a in range(nu)]; me.from_pydata(vv, [], F); U_ = me.uv_layers.new(name='u')
        for p in me.polygons:
            for l in p.loop_indices: v = me.loops[l].vertex_index; U_.data[l].uv = (v % (nu + 1) / nu, 1 - (v // (nu + 1)) / nv_)
        cy = bpy.data.objects.new('CYL', me); s.collection.objects.link(cy); me.update()
        if me.polygons[0].normal.dot(V3(me.polygons[0].center) - V3((pel.x, pel.y, me.polygons[0].center.z))) < 0: me.flip_normals()
        paint(); img = bpy.data.images.new('c', 512, 192, float_buffer=True); img.colorspace_settings.name = 'sRGB'; B = bake(cy, hi, img, .01, .60, 0); al = B[..., :3].sum(-1) > .003; B = srgb(B[..., :3])
        for y in range(1, 192): B[y][~al[y]] = B[y - 1][~al[y]]; al[y] |= al[y - 1]
        for y in range(190, -1, -1): B[y][~al[y]] = B[y + 1][~al[y]]; al[y] |= al[y + 1]
        A[TX:, :256 * KX] = B if KX == 2 else (B[::2, ::2] + B[1::2, ::2] + B[::2, 1::2] + B[1::2, 1::2]) / 4
    # 3 · the cape
    if cap:
        H.C, H.COL = q.get('c', {}), q.get('col', {}); MATS.pop('cape', None); cm = (H.C['capem']() if 'capem' in H.C else pic('cape', *tex.cape())); im = next((n.image for n in cm.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image.colorspace_settings.name == 'sRGB'), None)
        if im: w, h = im.size; Q = np.zeros(w * h * 4, 'f'); im.pixels.foreach_get(Q); Q = Q.reshape(h, w, 4)[::-1, :, :3]; ky, kx = h // 96, w // 128; Q = Q[:96 * ky, :128 * kx].reshape(96, ky, 128, kx, 3).mean((1, 3))
        else: c = [np.array(hexc(k)[:3]) ** (1 / 2.2) for k in H.COL.get(cm.name, (0, 0))] if cm.name in H.COL else None; c1 = np.array([(QC[i] >> k & 255) / 255 for k in (16, 8, 0)]); Q = np.ones((96, 128, 3)) * c1
        x = np.arange(128) / 128; f = .84 + .16 * np.sin(x * 2 * PI * 5.5 + .6) * np.linspace(.4, 1, 96)[:, None]; A[TX:, 256 * KX:] = (Q * f[..., None]).repeat(KX, 0).repeat(KX, 1)
    np.savez(f'{RO}/{i}.npz', v=V2[vi], n=N2[vi], uv=UV, b=o2[vi], w=w2[vi, 0], ix=np.array(IX), hem=hem, wz=wz, zt=zt, cape=cap, knee=J['lowerleg01.L.head'][2], hip=J['upperleg01.L.head'][2]); np.save(f'{RO}/{i}_tex.npy', np.dstack([(np.clip(A, 0, 1) * 255).astype('uint8'), np.where(MK, 255, 254).astype('uint8')])); print(i, 'BITTI', len(vi), 'verts', len(IX), 'tris', round(time.time() - t0), flush=True)
FALL = {'erten': (.17, .020), 'kamana': (.40, .023), 'aybike': (.36, .022)}
BACKHAIR = {'hun', 'alpkiz', 'kam', 'korsan', 'cin', 'alman', 'kaan'}
QC = {'hashashi': 0xe0d8c8, 'viking': 0x54402e}
if __name__ == '__main__':
    setup()
    for i in sys.argv[1:]:
        try: run(i)
        except Exception: import traceback; traceback.print_exc()
