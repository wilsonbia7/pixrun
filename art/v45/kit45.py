"""V45 · gear and chests drawn like hand-set pixels. A thing is built from many parts in bpy, each part of ONE stuff; Cycles gives only the light, and the
stuff's own ramp (seven steps, dark = colder, light = warmer) gives the colour. No sheet of parts repainted per rarity: every piece has a body of its own.
Space: x right, y up, z toward the eye. Run with bpyenv python. ASSET SLOT (gear pictures, chest pictures)"""
import sys, os, math, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H_, '..')); sys.path.insert(0, os.path.join(H_, '..', 'v42'))
W_ = os.path.join(H_, 'w'); PI = math.pi
# stuff: (ramp dark → light, metal, rough, bump, bump scale, stretch)
R = {
 'iron': ('14121f 2a2838 454557 676a7c 9096a2 c0c6c8 eef2ea', 1, .42, .5, 9, (1, 1, 1)), 'steel': ('161a30 2c3654 4a5c80 7a90b0 acc2d4 dcecf0 ffffff', 1, .24, .05, 5, (1, 1, 1)),
 'edge': ('3a4664 6c80a0 a0b8cc d0e2ea f0fafa ffffff ffffff', 1, .3, 0, 1, (1, 1, 1)), 'dsteel': ('0e0c1c 1c1a34 302e52 4c4e78 7478a2 a8b0cc e4ecf8', 1, .3, .25, 7, (1, 1, 1)), 'dedge': ('2c2a50 504e84 7c80b4 acb4d8 d8e2f4 ffffff ffffff', 1, .3, 0, 1, (1, 1, 1)),
 'bronze': ('2a1020 56282a 8a4a2e bc7a38 e0aa50 f8da88 fff6cc', 1, .3, .12, 8, (1, 1, 1)), 'gold': ('3a1424 743020 b4601e e69a26 fcca44 ffec8a fffbdc', 1, .22, .06, 8, (1, 1, 1)), 'silver': ('1c1c38 3a3e62 646c92 96a2bc c4d0dc ecf4f4 ffffff', 1, .24, .06, 8, (1, 1, 1)),
 'wood': ('1a0e1a 3a1e24 5e342a 8a5234 b27844 d4a060 f0cc90', 0, .8, .9, 5, (1, 7, 7)), 'dwood': ('120a18 28141f 40222a 5e3630 80503a a4724c c89c6c', 0, .8, .9, 5, (1, 7, 7)), 'woody': ('1a0e1a 3a1e24 5e342a 8a5234 b27844 d4a060 f0cc90', 0, .8, .9, 5, (7, 1, 7)),
 'leather': ('1e0e18 40201e 683626 965432 bc7a44 dca464 f4d098', 0, .6, .5, 14, (1, 1, 1)), 'dleather': ('0e0a16 1e1622 322430 4a3640 685052 8c7068 b49a88', 0, .55, .5, 14, (1, 1, 1)), 'red': ('2a0a22 56102a 8c1a30 c03034 e25a3c f69058 ffcc94', 0, .75, .4, 16, (1, 1, 1)),
 'blue': ('0e0c34 18205a 22408a 3066b8 4e98dc 8accf0 d4f4ff', 0, .7, .4, 16, (1, 1, 1)), 'lapis': ('0c0a2e 141a50 1e3078 2c50a4 467ccc 7cb4ec d0f0ff', .35, .16, .05, 6, (1, 1, 1)), 'turq': ('062232 0a4450 10706c 1ea48c 56d0aa a4f0cc ecfff0', .3, .14, .05, 6, (1, 1, 1)),
 'ruby': ('24041e 4c0828 7c1030 ac1c34 d8343c f86c50 ffd0a8', .3, .12, 0, 1, (1, 1, 1)), 'violet': ('1a0838 3c1266 6c2a9c a050d0 cc86f0 ecc0ff ffffff', .3, .12, 0, 1, (1, 1, 1)), 'amber': ('3a1010 7c2c10 c05a10 f09020 ffc446 ffea94 ffffe4', .3, .12, 0, 1, (1, 1, 1)),
 'bone': ('2e1c2c 5c4044 8e6e5c bc9e7c dcc8a0 f4e8c8 fffdf0', 0, .5, .4, 8, (1, 1, 1)), 'horn': ('1c1018 3c2426 604038 8c6650 b89470 dcc4a0 f8ecd4', .1, .35, .6, 5, (1, 6, 1)), 'fur': ('16121e 2c2632 463e4a 686066 908a88 bcb6aa e8e2d0', 0, .9, .8, 12, (3, 1, 3)),
 'felt': ('2a1c28 54403e 846a58 b09676 d0ba94 ecdcb8 fffae4', 0, .95, .7, 14, (1, 1, 1)), 'black': ('08060e 100c18 1a1524 262032 383044 50465a 6c6272', 0, .9, 0, 1, (1, 1, 1)),
 'e_cyan': ('2a9cd8 58d0f4 a8f4ff f0ffff', 2, 0, 0, 1, 0), 'e_gold': ('f08a1c ffbc34 ffe678 fffcdc', 2, 0, 0, 1, 0), 'e_red': ('d82420 ff5a30 ffa050 ffe8b0', 2, 0, 0, 1, 0), 'e_violet': ('8a3ae0 b86cff dcacff fcf0ff', 2, 0, 0, 1, 0),
 'ice': ('0a2450 1c4e90 3a8cc8 78c8ec b4ecfc e4fcff ffffff', .3, .1, .05, 4, (1, 1, 1)), 'jade': ('0a2424 143e38 24644a 469058 80bc74 bce4a4 f0ffdc', .3, .2, .1, 8, (1, 1, 1)), 'lava': ('0c060e 1e1018 341c24 503038 74484a a07064 d0a890', 0, .7, .9, 6, (1, 1, 1)), 'night': ('0a0820 141038 221c56 362c7a 5444a4 7c6ccc b4a8ec', 0, .8, .3, 14, (1, 1, 1))}
N_ = list(R); hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
RP = {k: np.array([hx(q) for q in v[0].split()]) for k, v in R.items()}
TH = {0: (.07, .16, .28, .43, .61, .84), 1: (.05, .12, .22, .37, .58, .86)}   # cloth and wood; metal

def paint(f, S, ink=(16, 9, 26), mn=3, gain=1.0):   # <f>.npz (light, stuff, part, depth, cover) → a picture
    from PIL import Image; from clump42 import islands, vote
    D = np.load(f); L, M, P, Z, A = (D[k] for k in 'LMPZA'); h, w = L.shape[0] // S, L.shape[1] // S
    B = lambda q: q[:h * S, :w * S].reshape(h, S, w, S).transpose(0, 2, 1, 3).reshape(h, w, S * S)
    L, M, P, Z, A = B(L), B(M), B(P), B(Z), B(A); m = A.mean(-1) > .46; M = np.where(A > .5, M, 0)
    cnt = np.stack([(M == k + 1).sum(-1) for k in range(len(N_))], -1).astype(float)
    for i, n in enumerate(N_):
        if n in ('edge', 'dedge') or n[:2] == 'e_': cnt[..., i] *= 1.7   # thin bright things keep their pixel
    mt = cnt.argmax(-1); own = M == mt[..., None] + 1; n = np.maximum(own.sum(-1), 1); l = (L * own).sum(-1) / n; hi = np.where(own, L, 0).max(-1); l = (l * .82 + np.minimum(hi, 1.2) * .18) * gain
    pr = np.where(own, P, 0).max(-1); z = np.where(own, Z, 1e3).min(-1); st = np.zeros((h, w), int)
    for i, k in enumerate(N_):
        q = (mt == i) & m
        if not q.any(): continue
        if k[:2] == 'e_': e = q & (np.pad(q, 1)[:-2, 1:-1] & np.pad(q, 1)[2:, 1:-1] & np.pad(q, 1)[1:-1, :-2] & np.pad(q, 1)[1:-1, 2:]); st[q] = 1; st[e] = 3; continue
        st[q] = np.digitize(l[q], TH[1 if R[k][1] >= .3 else 0])
    lit = m & np.isin(mt, [i for i, k in enumerate(N_) if k[:2] != 'e_'])
    # where one part stands before another the one behind goes a step or two darker: the drawn inner line
    for dy, dx, d in ((0, 1, 1), (0, -1, 1), (1, 0, 2), (-1, 0, 1)):
        q = lambda a, v: np.pad(a, 1, constant_values=v)[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx]; e = lit & q(m, False) & (q(pr, 0) != pr) & (q(z, 1e3) < z - .035); st = np.where(e, np.maximum(st - (d + 1), 0), st)
    up = lit & ~np.pad(m, 1)[:-2, 1:-1]; st = np.where(up, np.minimum(st + 1, 6), st); key = mt * 10 + np.clip(st, 0, 6); key = islands(np.where(m, key, -1), m, mn); mt, st = key // 10, key % 10
    O = np.zeros((h, w, 4), 'uint8')
    for i, k in enumerate(N_): q = m & (mt == i); O[q, :3] = RP[k][np.minimum(st[q], len(RP[k]) - 1)]; O[q, 3] = 255
    p = np.pad(m, 1); e = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m; O[e] = (*ink, 255); return Image.fromarray(O)

def convert(f):   # what the renderer wrote → the five sheets painting needs
    import OpenEXR; D = {p.name().split('.')[-1]: next(iter(p.channels.values())).pixels for p in OpenEXR.File(f + '.exr').parts}; C = D['Combined']
    np.savez_compressed(f + '.npz', L=C[..., :3].mean(-1), M=np.round(D['Material Index']).astype(np.int16), P=np.round(D['Object Index']).astype(np.int16), Z=D['Depth'], A=C[..., 3]); os.remove(f + '.exr')

if 'bpy' in sys.modules or os.environ.get('BL'):
    import bpy; from mathutils import Vector, Matrix; import kit as K; from kit import *
    class It:
        def __init__(s): s.P = []
        def a(s, g, m, sm=38): s.P.append((g, m, sm)); return s
        def xf(s, f, i=0):   # everything since part i goes through f
            for q in s.P[i:]: f(q[0])
            return s
    def stuff(n):
        if n in bpy.data.materials: return bpy.data.materials[n]
        _, metal, rough, bump, sc, st = R[n]; m = bpy.data.materials.new(n); m.pass_index = N_.index(n) + 1; m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (.62, .62, .62, 1); b.inputs['Roughness'].default_value = max(rough, .01)
        if metal == 2: b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = tuple((c / 255) ** 2.2 for c in RP[n][1]) + (1,); b.inputs['Emission Strength'].default_value = 2.2; return m
        b.inputs['Metallic'].default_value = .62 if metal == 1 else 0; b.inputs['Coat Weight'].default_value = 1.0 if 0 < metal < 1 else 0; b.inputs['Coat Roughness'].default_value = .06
        if metal == 1: b.inputs['Base Color'].default_value = (.8, .8, .8, 1)
        if bump:
            tc, mp, no, bp, rm = (N.new('ShaderNode' + q) for q in ('TexCoord', 'Mapping', 'TexNoise', 'Bump', 'ValToRGB')); mp.inputs['Scale'].default_value = st; no.inputs['Scale'].default_value = sc; no.inputs['Detail'].default_value = 5; bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .04
            L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], no.inputs['Vector']); L.new(no.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
            if metal != 1: a = .62; rm.color_ramp.elements[0].position = .36; rm.color_ramp.elements[1].position = .62; rm.color_ramp.elements[0].color = (a * .5,) * 3 + (1,); rm.color_ramp.elements[1].color = (a * 1.15,) * 3 + (1,); L.new(no.outputs[0], rm.inputs[0]); L.new(rm.outputs[0], b.inputs['Base Color'])
        return m
    def shot(it, f, px, S=5, scale=None, view=(0, 0), roll=0, mid=None, smp=40, pad=.03, key=1.0, front=0):
        """px: (w, h) in picture pixels; view: (turn, tip) of the eye in degrees; roll: the thing turned in the picture plane"""
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; T = np.array(Matrix.Rotation(math.radians(roll), 3, 'Z')); allv = []
        for i, (g, mt, sm) in enumerate(it.P):
            V = g.V @ T.T; me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], [list(q) for q in g.F]); me.update(); me.materials.append(stuff(mt)); o = bpy.data.objects.new('p%d' % i, me); o.pass_index = i + 1; sc.collection.objects.link(o); allv.append(V)
            for p in me.polygons: p.use_smooth = True
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lim = math.radians(sm)
            for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < lim
            bm.to_mesh(me); bm.free()
        ry, rx = (math.radians(q) for q in view); d = Vector((math.sin(ry) * math.cos(rx), math.sin(rx), math.cos(ry) * math.cos(rx))); X_ = Vector((0, 1, 0)).cross(d).normalized(); q = Matrix((X_, d.cross(X_), d)).transposed().to_quaternion(); E = np.array(q.to_matrix()); V = np.vstack(allv) @ E; lo, hi = V.min(0), V.max(0); c = (lo + hi) / 2 if mid is None else np.array(mid)
        W, H = px; s = scale or max((hi[0] - lo[0]) / (W * (1 - 2 * pad)), (hi[1] - lo[1]) / (H * (1 - 2 * pad))) * W; cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = s if W >= H else s * H / W; cd.clip_end = 100; co = bpy.data.objects.new('c', cd); co.rotation_mode = 'QUATERNION'; co.rotation_quaternion = q; co.location = Vector((E @ np.array([c[0], c[1], 0])).tolist()) + d * 20; sc.collection.objects.link(co); sc.camera = co
        def ar(p, e, z, col=(1, 1, 1)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = z; l.color = col; o = bpy.data.objects.new('l', l); w = E @ np.array([c[0], c[1], 0]) + E @ (np.array(p) * s / 3); o.location = w.tolist(); o.rotation_euler = (Vector((E @ np.array([c[0], c[1], 0])).tolist()) - Vector(w.tolist())).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); l.energy = e * (s / 3) ** 2; l.size = z * s / 3
        ar((-2.6, 3.4, 3.2), 260 * key, 1.6); ar((3.2, 1.0, -2.4), 300, 1.4); ar((-3.4, -.6, 1.2), 26, 2)
        if front: ar((1.5, 1.5, 3.8), front, 1.8)
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc, sp, cr = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sp.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; L.new(sp.outputs[1], mr.inputs[0]); L.new(mr.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .55
        e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.14, .14, .14, 1); e[1].position = 1; e[1].color = (.5, .5, .5, 1)
        for p, v in ((.36, .07), (.48, .20), (.58, .55), (.74, .95), (.84, .35)): q_ = e.new(p); q_.color = (v, v, v, 1)
        r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = smp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; r.film_transparent = True; r.resolution_x, r.resolution_y = W * S, H * S; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THR', '4')); sc.view_settings.view_transform = 'Raw'
        vl = sc.view_layers[0]; vl.use_pass_material_index = vl.use_pass_object_index = vl.use_pass_z = True; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '32'; r.filepath = f + '.exr'; bpy.ops.render.render(write_still=True)
        convert(f)
