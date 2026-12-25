"""V42 · portraits of the companions from their own shapes (art/yoldas.py, workshop version): python yoldas42.py render|paint [ids]
render: Cycles, w/yol/<id>_<v>.png (light) + _i.png (red = stuff, green = joint), v = b (whole, 340 art px) and i (head, 48 art px)
paint: patches from a short palette per stuff, dark outline → w/yol/<id>.webp, <id>_i.webp. People: rendered by insan42.py into the same names."""
import os, sys, math, json, time, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); os.makedirs('w/yol', exist_ok=True); PI = math.pi
QUAD, BIRDS = ['bori', 'geyik', 'tay', 'tilki', 'ayi', 'bars'], ['togrul', 'kuzgun', 'baykus', 'kugu']; NB, NI = 340, 48
def render(ids, sc=3, smp=int(os.environ.get('SMP', 28))):
    os.environ['YHI'] = '1'; sys.path.insert(0, H_ + '/..'); import bpy, yoldas as Y; from lib import Model, Geo, rgb, mix, fbm, vn, tube, spline; from mathutils import Matrix, Vector
    R3 = lambda x=0, y=0, z=0: Matrix.Rotation(y, 4, 'Y') @ Matrix.Rotation(x, 4, 'X') @ Matrix.Rotation(z, 4, 'Z'); TR = lambda *p: Matrix.Translation(p); G2B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    def tint(p):
        g = p['g']; V, N = g.V, g.vnor(); f = p['f']; nz = fbm(V * f + p['sd'], 1.0, p['sd'])
        if p['fn']: C = np.array(p['fn'](V, N), float) * (1 + p['gr'] * .5 * (nz - .5))[:, None]
        else: C = np.tile(rgb(p['c']), (len(V), 1)); C = mix(p['c'], p['c2'], np.clip((nz - .36) / .34, 0, 1)[:, None]) if p['c2'] is not None else C; C = C * (1 + p['gr'] * (vn(V * f * 2.3 + 9, 1., p['sd'] + 1) - .5) * 2)[:, None]
        return np.clip(C, 0, 1)
    MATS = {}
    def mat(spec, glow, coat):
        k = (round(spec, 2), glow, coat)
        if k in MATS: return MATS[k]
        m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'C'; gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs[1].default_value = 2.2 if not glow else 1.6; nt.links.new(a.outputs[0], gm.inputs[0])
        if glow: b.inputs['Base Color'].default_value = (0, 0, 0, 1); nt.links.new(gm.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.0
        else: nt.links.new(gm.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85 - .62 * min(1, spec * 1.3)
        MATS[k] = m; return m
    def put(m, M, joint, stuff0, objs):   # a workshop model into the scene
        ng = 0
        for n, p in enumerate(m.P):
            g = p['g']; T = g.tris(); me = bpy.data.meshes.new('p'); me.from_pydata(g.V.tolist(), [], T.tolist()); col = me.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); C = tint(p); col.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f').ravel()); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); o.matrix_world = G2B @ M; me.materials.append(mat(p['spec'], p['glow'], bool(p['fn'])))
            if p['ang'] > 60 and p['ang'] < 180: [setattr(f, 'use_smooth', True) for f in me.polygons]
            o['stuff'] = 1 if p['fn'] and not p['glow'] else 2 + (hash(str(p['c'])) % 1 if 0 else (stuff0 * 0 + int(p['c'] if not isinstance(p['c'], np.ndarray) else 7) * 7919 % 97)); o['joint'] = joint; objs.append(o)
    MD = lambda k: (lambda m: m)(Y.MODELS[k]())
    def quad(i, objs):
        J = Y.QJN[i]; hoof = i in ('geyik', 'tay'); B = TR(0, 0, 0); put(MD(f'pt_{i}_b'), B, 1, 0, objs); hy = dict(bori=.62, tilki=.6, ayi=.5, bars=.66, geyik=.7, tay=.62)[i]
        n = B @ TR(0, *J['n']) @ R3(dict(ayi=.05).get(i, .1), hy * .45); put(MD(f'pt_{i}_n'), n, 1, 0, objs); h = n @ TR(0, *J['h']) @ R3(dict(geyik=.02, tay=-.05).get(i, -.14), hy * .55, dict(tilki=.12, bori=.05).get(i, 0)) @ Matrix.Scale(J.get('hs', 1), 4); put(MD(f'pt_{i}_h'), h, 2, 0, objs)
        put(MD(f'pt_{i}_t'), B @ TR(0, *J['t']) @ R3(dict(bars=.35, tilki=-.25, bori=-.15).get(i, 0), dict(bars=-.5, tilki=-.5, bori=-.3, tay=-.15).get(i, 0)), 3, 0, objs); st = dict(lf=.16, rf=-.12, lh=-.16, rh=.14)
        for q, (nm, sx, fr) in enumerate((('lf', -1, 1), ('rf', 1, 1), ('lh', -1, 0), ('rh', 1, 0))):
            a = st[nm]; u = B @ TR(sx * J['w'], .95, J['zf'] if fr else J['zr']) @ R3(a); put(MD(f'pt_{i}_' + ('f' if fr else 'r')), u, 4 + q, 0, objs); lo = u @ TR(0, -.42, 0 if fr else -.05) @ R3(-a * (.6 if a > 0 else 1.0)); put(MD(f'pt_{i}_' + ('l' if fr else 'k')), lo, 4 + q, 0, objs)
        return h
    def perched(i):   # sitting upright, wings folded, on a post
        B_ = Y.BIRD[i]; up, md, lo = B_['c']; bar = B_['bar']; m = Model('x', ground=False); sp = .35 if i == 'kuzgun' else .08; sm = Y.sm01; own = i == 'baykus'; f0 = lambda V, N: None
        def f(V, N):
            n = (fbm(V, 24, 3, 2) - .5) * .05; c = mix(md, lo, sm(-.02, -.06, V[:, 2] + .25 * V[:, 1] + n)[:, None]); c = Y.lay(c, sm(.02, .06, V[:, 2] + .25 * V[:, 1]), up)
            if not bar: return c
            k = sm(.35, .75, np.sin(V[:, 1] * 165 + np.abs(V[:, 0]) * 40 + vn(V, 40, 2) * 4)) if not own else sm(.55, .8, np.sin(V[:, 0] * 210 + np.sin(V[:, 1] * 60) * 1.5)) * sm(-.2, .5, np.sin(V[:, 1] * 120))
            return Y.lay(c, k * sm(.02, -.03, V[:, 2] + .25 * V[:, 1]) * sm(.13, .08, V[:, 1]) * .9, bar)
        w = 1.12 if own else 1.0; g = Y.skin([Y.ell(0, 0, 0, .088 * w, .15, .085, -.22), Y.ell(0, .07, -.02, .084 * w, .09, .08), Y.ell(0, -.1, .02, .066, .07, .065), Y.ell(0, .15, -.012, .055, .06, .055)], 900, .013); m.add(g, 0xffffff, fn=f, wear=.1, ang=80, spec=sp * .5); Y.fur(m, g, 130, .05, .013, (0, -1, .1), f, lambda P, N: P[:, 1] < .16, .2, sd=2)
        for s in (1, -1): Y.fur(m, Y.ell(s * .04, -.13, -.02, .034, .05, .036), 60, .05, .011, (0, -1, 0), f, None, .25, sd=4 + s); Y.talons(m, s * .038, -.186, -.018, 0xe8b040 if i != 'kuzgun' else 0x3a3444, 1.0)
        for k in range(-3, 4): Y.feather(m, (k * .009, -.08, .075), (k * .015, -.36 + abs(k) * .008, .15 - abs(k) * .004), .02, up if k % 2 else md, B_['tip'], (0, .3, 1), .02, bar, spec=sp)
        for s in (1, -1):
            for k in range(7): u = k / 6; Y.feather(m, (s * (.088 - .004 * k), .075 - .035 * u, -.02 + .05 * u), (s * (.05 - .035 * u), -.27 + .03 * k * (1 if k < 3 else .6), .06 + .055 * u), .021, md if k % 2 else up, B_['tip'], (s, .1, .3), .0, bar, .6, spec=sp)
            for r, (y0, l, n, c) in enumerate(((.05, .13, 7, up), (.085, .1, 7, md if i != 'kuzgun' else lo), (.115, .075, 6, up), (.135, .055, 5, md if i != 'kuzgun' else lo))):
                for k in range(n): u = k / (n - 1); a = -.55 + 1.35 * u; X, Z = math.cos(a) * (.098 + .003 * r) * w, .015 + math.sin(a) * .083; Y.feather(m, (s * X, y0 - .02 * u, Z), (s * (X + .004), y0 - l - .012 * u, Z + .028), .0165, c, md if c == up else up, (s * math.cos(a), .15, math.sin(a)), .06, spec=sp)
        Y.bhead(m, i, 0, .225 if not own else .225, -.03, 1.12 if own else 1.05); W = Model('x', ground=False)
        W.add(tube([(0, -.95, 0), (.006, -.6, 0), (-.004, -.24, 0), (0, -.2, 0)], [.085, .078, .074, .07], 26).rough(.008, 9), 0x6a4a34, 0x3c281c, f=(30, 3, 30), gr=.4, wear=.8); W.add(Y.ell(0, -.2, 0, .071, .012, .071), 0xb88a5c, 0x7a563a, f=(40, 40, 40)); [W.add(tube([(math.cos(a) * .082, -.3 - q * .022 + .006 * math.sin(a * 3), math.sin(a) * .082) for a in np.linspace(0, 2 * PI, 30)], .0115, 8), 0x2a7a8a if q % 2 else 0xe0c890, 0x164a5a if q % 2 else 0xa88a50, gr=.3) for q in range(4)]; return m, W
    def swan():
        m = Model('x', ground=False); md, up, lo = 0xf8f4f2, 0xdcd8ea, 0xffffff; f = lambda V, N: Y.lay(np.tile(rgb(md), (len(V), 1)), Y.sm01(.02, -.08, V[:, 1]) * .6, up)
        g = Y.skin([Y.ell(0, 0, .02, .125, .1, .19), Y.ell(0, .01, -.1, .1, .095, .11), Y.ell(0, .035, .2, .06, .05, .1)], 900, .016); m.add(g, 0xffffff, fn=f, wear=.1, ang=80); Y.fur(m, g, 130, .05, .014, (0, -.4, 1), f, None, .2, sd=2)
        P = [(0, .02, -.14), (0, .1, -.22), (0, .22, -.215), (0, .33, -.15), (0, .42, -.145), (0, .47, -.2), (0, .468, -.245)]; n = Y.T(P, [.07, .052, .037, .032, .031, .034, .034], 14); m.add(n, 0xffffff, fn=f, wear=.1, ang=80); Y.fur(m, n, 90, .035, .01, (0, -1, .1), f, lambda P, N: P[:, 1] < .4, .16, sd=3); Y.bhead(m, 'kugu', 0, .463, -.262, 1.2)
        for s in (1, -1):   # the wings half lifted, as swans carry them
            for r, (y0, l, c) in enumerate(((.02, .27, up), (.055, .22, md), (.09, .17, up), (.12, .12, md))):
                for k in range(8): u = k / 7; Y.feather(m, (s * (.118 + .022 * u - .012 * r), y0 + .02 * u, -.1 + .17 * u), (s * (.115 + .03 * u - .05 * u * u - .01 * r), y0 + .05 + .07 * u + .012 * r, -.1 + .17 * u + l), .026, c, 0xc8c4dc, (s, .25, 0), -.05, tk=.8)
        for k in range(-4, 5): Y.feather(m, (k * .008, .05, .2), (k * .02, .075 - abs(k) * .004, .36 - abs(k) * .012), .02, md, 0xc8c4dc, (0, 1, 0), .02)
        return m
    for i in ids:
        t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = bpy.context.scene; objs = []; head = None; foot = None
        if i in QUAD: head = quad(i, objs); yaw = PI - .82
        elif i == 'kugu': put(swan(), TR(0, .1, 0), 1, 0, objs); yaw = PI - .95; head = TR(0, .55, -.27)
        elif i in BIRDS: m, w_ = perched(i); put(m, TR(0, 0, 0), 1, 0, objs); put(w_, TR(0, 0, 0), 9, 0, objs); yaw = PI - .62; head = TR(0, .225, -.03)
        elif i == 'kut':
            for q, k in enumerate('abc'): put(MD('pt_kut_' + k), TR(0, 0, -.0 * q), 1 + q, 0, objs)
            yaw = PI - .25; head = TR(0, .02, 0)
        r = bpy.data.objects.new('r', None); s.collection.objects.link(r); [setattr(o, 'parent', r) for o in objs]; r.rotation_euler = (0, 0, yaw); bpy.context.view_layer.update(); body = [o for o in objs if o['joint'] != 9]; V = np.vstack([np.array([o.matrix_world @ v.co for v in o.data.vertices][::3]) for o in body])
        cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; cd.type = 'ORTHO'; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .40, .62, 1); bg.inputs[1].default_value = .55
        def sun(d, e, c, a=.12): l = bpy.data.lights.new('s', 'SUN'); l.energy, l.color, l.angle = e, c, a; o = bpy.data.objects.new('s', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
        sun((.75, .75, -.95), 3.4, (1, .88, .70)); sun((-.9, .35, -.15), .8, (.62, .56, 1)); sun((-.25, -1, -.5), 2.6, (1, .80, .55))
        tilt = .16; fw = Vector((0, math.cos(tilt), -math.sin(tilt))); upv = Vector((0, math.sin(tilt), math.cos(tilt))); U, W_ = V @ np.array((1, 0, 0)), V @ np.array(upv)
        rr = s.render; rr.engine = 'CYCLES'; rr.film_transparent = True; rr.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'; rr.threads_mode = 'FIXED'; rr.threads = int(os.environ.get('TH', 2)); s.cycles.max_bounces = 3
        hp = r.matrix_world @ G2B @ (head @ Vector((0, 0, 0))); hs = dict(bori=.6, tilki=.62, ayi=.62, bars=.52, geyik=.95, tay=.72, togrul=.24, kuzgun=.26, baykus=.27, kugu=.27, kut=.5)[i]; meta = {}
        ids_ = {}
        for v, N, S in (('b', NB, None), ('i', NI, hs)):
            if v == 'b': cx, sz = (U.min() + U.max()) / 2, max(U.max() - U.min(), W_.max() - W_.min()) * 1.03; y0 = W_.min() - sz * .012 if i in QUAD + ['kugu', 'kut'] else W_.min() - sz * .16; cy = y0 + sz / 2; sz = sz * (1.0 if i in QUAD + ['kugu', 'kut'] else 1.2); cy = y0 + sz / 2
            else: d = dict(geyik=(.0, .2), tay=(.03, -.02), bori=(.05, .0), tilki=(.05, .02), ayi=(.03, .02), bars=(.04, .02)).get(i, (0, 0)); cx, cy, sz = hp.x + d[0], hp.dot(upv) + d[1], S
            c = Vector((cx, 0, 0)) + upv * cy - fw * 6; cam.location = c; cam.rotation_euler = fw.to_track_quat('-Z', 'Y').to_euler(); cd.ortho_scale = sz; k = sc if v == 'b' else 8; rr.resolution_x = rr.resolution_y = N * k; s.cycles.samples = smp if v == 'b' else 20; s.cycles.use_denoising = True; rr.filter_size = 1.5; rr.filepath = f'{H_}/w/yol/{i}_{v}.png'; bpy.ops.render.render(write_still=True)
            keep = [(o, o.data.materials[0]) for o in objs]; s.view_settings.view_transform = 'Raw'; bg.inputs[1].default_value = 0
            for o, _ in keep:
                q = (o['stuff'], o['joint'])
                if q not in ids_: m = bpy.data.materials.new('i'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); u = nt.nodes.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = (q[0] / 127, q[1] / 15, 0, 1); nt.links.new(e.outputs[0], u.inputs[0]); ids_[q] = m
                o.data.materials[0] = ids_[q]
            s.cycles.samples = 1; s.cycles.use_denoising = False; rr.filter_size = .01; rr.filepath = f'{H_}/w/yol/{i}_{v}_i.png'; bpy.ops.render.render(write_still=True); s.view_settings.view_transform = 'Standard'; bg.inputs[1].default_value = .55
            for o, m in keep: o.data.materials[0] = m
        print(i, round(time.time() - t0), 's', flush=True)
PEOPLE = ['erten', 'kamana', 'toygar', 'ceri', 'aybike']
def paint(ids):
    from PIL import Image; from scipy import ndimage as nd; from clump42 import oklab, islands; from menuhero42 import grade, km, smooth, srgb, W3
    for i in ids:
        for v, N in (('b', NB), ('i', NI)):
            if not os.path.exists(f'w/yol/{i}_{v}.png'): continue
            a = np.asarray(Image.open(f'w/yol/{i}_{v}.png').convert('RGBA'), 'f') / 255; ins = i in PEOPLE; k = (3 if v == 'b' else 8) if ins else a.shape[0] // N; M_, N = -(-a.shape[0] // k), -(-a.shape[1] // k); fit = lambda q: np.pad(q, ((0, M_ * k - q.shape[0]), (0, N * k - q.shape[1]), (0, 0)), mode='edge'); a = fit(a); q = a.copy(); q[..., :3] *= q[..., 3:]; q = q.reshape(M_, k, N, k, 4).mean((1, 3)); al = q[..., 3]; c = np.clip(q[..., :3] / np.maximum(1e-4, al)[..., None], 0, 1)
            I = np.asarray(Image.open(f'w/yol/{i}_{v}_i.png').convert('RGBA')).astype(int); I = fit(I).reshape(M_, k, N, k, 4).transpose(0, 2, 1, 3, 4).reshape(M_, N, k * k, 4); code = np.where(I[..., 3] > 127, I[..., 0] * 256 + I[..., 1] + 1, 0) if not ins else np.where(I[..., 3] > 127, (1 + np.rint(I[..., 0] / 63.75) + np.rint(I[..., 1] / 63.75) * 5 + np.rint(I[..., 2] / 63.75) * 25).astype(int) * 256 + 1, 0); m = np.zeros((M_, N), int)   # what most of the art pixel is, small things (eyes, nose) first
            on = al > .5; vals, cnt = np.unique(code, return_counts=True); best = np.zeros((M_, N)); area = dict(zip(vals, cnt / k / k))
            for z in vals:
                if z == 0: continue
                s = (code == z).mean(-1) * (1.6 if area[z] < N * N * .004 else 1); t = s > best; m[t] = z; best[t] = s[t]
            m = np.where(on, m, 0); u = sum(np.roll(on, s, ax).astype(int) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))); on &= u > 1; m = np.where(on, m, 0); st, jt = np.where(m > 0, (m - 1) // 256, -1), np.where(m > 0, (m - 1) % 256 // 17, -1); L = grade(smooth(oklab(c), st)) if i != 'kut' else smooth(oklab(c), st); ix = np.zeros((M_, N), int); pal = [np.zeros((1, 3))]; b = 1; small = np.zeros((M_, N), bool)
            for z in np.unique(st[on]):
                P = L[st == z]; n = len(P); kk = int(np.clip(min(3 + np.log2(max(n, 8) / 40) * 1.3, 2 + (P * W3).std(0).sum() / .017), 2, 16)); P2 = P[np.random.default_rng(int(z)).permutation(n)[:6000]]
                if len(P2) < 3: C = P2.mean(0, keepdims=True)
                else: C = km(P2, min(kk, len(P2)))
                ix[st == z] = b + (((P[:, None] - C[None]) * W3) ** 2).sum(-1).argmin(1); pal.append(C); b += len(C); small |= (st == z) & (n < N * N * .004)
            big = on & ~small; ix = np.where(big, islands(np.where(big, ix, -9), big, 5 if v == 'b' else 2), ix); RGB = np.round(srgb(np.concatenate(pal)) * 255); c = RGB[ix].astype(float)
            dn, rt = np.roll(jt, -1, 0), np.roll(jt, -1, 1); leg = lambda q: (q >= 4) & (q < 9); ln = lambda o: (o >= 0) & (o != jt) & ((jt == 2) & (o != 2) | (jt != 2) & (o == 2) & 0 | leg(jt) & leg(o) | (jt == 3) & (o >= 0) | (o == 3)); sd, sr_ = np.roll(st, -1, 0), np.roll(st, -1, 1); se = on & ~small & ((ln(dn) | ln(rt)) if not ins else ((sd >= 0) & (sd != st) | (sr_ >= 0) & (sr_ != st)) & ~np.roll(small, -1, 0) & ~np.roll(small, -1, 1) & (v == 'b')); c[se] = c[se] * (.62, .58, .70) + (4, 1, 8)
            A = np.zeros((M_, N, 4), 'uint8'); P = np.pad(on, 1); pc = np.pad(c * on[..., None], ((1, 1), (1, 1), (0, 0))); acc = sum(pc[y:y + M_, x:x + N] for y, x in ((0, 1), (2, 1), (1, 0), (1, 2))); kn = sum(P[y:y + M_, x:x + N].astype(int) for y, x in ((0, 1), (2, 1), (1, 0), (1, 2))); ed = ~on & (kn > 0)
            if i != 'kut': c[ed] = (acc / np.maximum(1, kn)[..., None] * (.20, .16, .27) + (12, 6, 20))[ed]
            else: ed &= False
            A[..., :3] = np.where((on | ed)[..., None], np.clip(c, 0, 255), 0); A[..., 3] = (on | ed) * 255; f = f'w/yol/{i}{"" if v == "b" else "_i"}.webp'; Image.fromarray(A).save(f, 'WEBP', lossless=True, quality=100, method=6); print(i, v, os.path.getsize(f) // 1024, 'KB', b, 'colours', flush=True)
if __name__ == '__main__':
    ids = sys.argv[2:] or QUAD + BIRDS + ['kut']; (render if sys.argv[1] == 'render' else paint)(ids)
