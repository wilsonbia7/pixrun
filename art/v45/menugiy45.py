"""V45 · the three outfits on the painted heroes of the start page: python menugiy45.py <hero…> → w/mg/<hero>_<outfit>.png + .json
The hero is stood up as in ../v38/herofr.py (same body, pose, camera); hat, mantle, cuffs and boots of giy45.py are set on his joints, his skin and what
he holds stand before them, and kit45.paint draws them on the sheet's own grid (512 x 744). json: where the old hat goes (head x, brow y, half width)."""
import os, sys, json, math, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); V38 = os.path.join(H_, '..', 'v38'); os.environ['BL'] = '1'; OUT = os.path.join(H_, 'w', 'mg'); os.makedirs(OUT, exist_ok=True); IDS = sys.argv[1:]
sys.path[:0] = [V38, H_, os.path.join(H_, '..')]; os.chdir(V38)
import bpy, bmesh, hero as H; from cliff import scene, camera, sunlight, area; import heroes16 as Q; from body import body
from mathutils import Vector, Matrix
import kit45, giy45 as G
X0, Y0, W0, H0 = 14, 118, 256, 372; SS = 2; norm = lambda v: v / np.linalg.norm(v)
def place(it, tag, f):
    for i, (g, mt, sm) in enumerate(it.P):
        V = f(g.V); me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], [list(q) for q in g.F]); me.update(); me.materials.append(kit45.stuff(mt)); o = bpy.data.objects.new('gy_' + tag, me); place.n += 1; o.pass_index = place.n; bpy.context.scene.collection.objects.link(o)
        for p in me.polygons: p.use_smooth = True
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); lim = math.radians(sm)
        for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < lim
        bm.to_mesh(me); bm.free()
place.n = 0
def one(name):
    s = scene(); H.PH = 0; q = Q.HERO.get(name, {}); H.C, H.COL = q.get('c', {}), q.get('col', {}); H.hero()
    SH, PO = H.C.get('shape', H.SHAPE), H.C.get('pose', H.STAND); P, Gr, J, R = body(SH, PO); P0, _, J0, _ = body(SH, {}); at, _, _, M = Q.headf(P0, J0, J, R); J = {k: np.array(v) for k, v in J.items()}
    old = [o for o in bpy.data.objects if o.type == 'MESH']; dg = bpy.context.evaluated_depsgraph_get(); cx = J['spine05.head'][0]; shz = J['upperarm01.L.head'][2]
    for o in old:
        b = np.array([list(o.matrix_world @ Vector(c)) for c in o.bound_box]); ct = b.mean(0); sz = np.ptp(b, axis=0).max(); far = (abs(ct[0] - cx) > .30 and np.ptp(b[:, 0]) < .5) or (sz < .30 and min(np.linalg.norm(ct - J[f'wrist.{q}.head']) for q in 'LR') < .16) or (b[:, 2].max() > J['lowerleg01.L.head'][2] + .12 and b[:, 2].max() < shz - .12 and np.ptp(b[:, 0]) > .22); mats = {m.material.name for m in o.material_slots if m.material}
        if far or 'skin' in mats: o.is_holdout = True
        else: o.hide_render = True
    r = bpy.data.objects.new('r', None); s.collection.objects.link(r); [setattr(o, 'parent', r) for o in list(bpy.data.objects) if o.parent is None and o is not r]
    camera(); [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.type == 'LIGHT']; area((-2.2, -4.4, 2.8), (0, 0, 1.2), 300, 0xffffff, 1.6); area((2.8, -1.2, 1.2), (0, 0, 1.1), 40, 0xffffff, 1.5); area((1.8, 2.6, 2.6), (0, 0, 1.4), 260, 0xffffff, .9); [setattr(o, 'visible_camera', False) for o in bpy.data.objects if o.type == 'LIGHT']
    for m in list(bpy.data.materials): m.name = 'x_' + m.name
    for n in kit45.R: m = kit45.stuff(n); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; mt = kit45.R[n][1] == 1; mt and setattr(b.inputs['Base Color'], 'default_value', (.40, .40, .40, 1)); b.inputs['Roughness'].default_value = max(.38, b.inputs['Roughness'].default_value)
    kit45.stuff('black').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.10, .10, .10, 1)
    w = s.world; w.use_nodes = True; b = w.node_tree.nodes['Background']; [w.node_tree.links.remove(l) for l in list(b.inputs[0].links)]; b.inputs[0].default_value = (.32, .32, .32, 1); b.inputs[1].default_value = .8
    e = s.render; e.engine = 'CYCLES'; s.cycles.samples = 20; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; e.film_transparent = True; e.resolution_x, e.resolution_y = 540 * SS, 1170 * SS; e.threads_mode = 'FIXED'; e.threads = int(os.environ.get('TH', '2')); e.use_border = e.use_crop_to_border = True; e.border_min_x, e.border_max_x = X0 / 270, (X0 + W0) / 270; e.border_min_y, e.border_max_y = 1 - (Y0 + H0) / 585, 1 - Y0 / 585; s.view_settings.view_transform = 'Raw'
    vl = s.view_layers[0]; vl.use_pass_material_index = vl.use_pass_object_index = vl.use_pass_z = True; e.image_settings.media_type = 'MULTI_LAYER_IMAGE'; e.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; e.image_settings.color_depth = '32'
    B = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); A = np.array; shc = (J['upperarm01.L.head'] + J['upperarm01.R.head']) / 2; sx = np.linalg.norm(J['upperarm01.L.head'] - J['upperarm01.R.head']) / 2; kt = .222 * sx / .158; RT = R['spine01']
    T4 = A(bpy.data.objects['r'].matrix_world); hd = lambda V: np.array([list(at(p)) for p in V])
    def pieces(n):
        bs, om, kl, bt = getattr(G, n)(); kh = .158; place(bs, n, lambda V: hd(np.stack([V[:, 0] * kh, -V[:, 2] * kh * 1.10, (V[:, 1] - .14) * kh + .008], 1))); place(om, n, lambda V: shc + (B(V - [0, 1.22, 0]) * [kt * 1.04, kt * 1.12, kt]) @ RT.T)
        for sd in 'LR':
            el, wr = J[f'lowerarm01.{sd}.head'], J[f'wrist.{sd}.head']; d = norm(wr - el); a = norm(np.cross(d, [0, 1, 0]) if abs(d[1]) < .9 else np.cross(d, [1, 0, 0])); c = np.cross(d, a); L = np.linalg.norm(wr - el); it = getattr(G, n)()[2]; place(it, n, lambda V: el + d * (V[:, 1:2] * .74 + .12) * L + a * V[:, 0:1] * .150 + c * V[:, 2:3] * .150)
            kn, an, to = J[f'lowerleg01.{sd}.head'], J[f'foot.{sd}.head'], J[f'foot.{sd}.tail']; up = norm(kn - an); fw = to - an; fw[2] = 0; fw = norm(fw); rt = norm(np.cross(up, fw)); kb = (kn[2] - .07) / 1.98; it = getattr(G, n)()[3]
            def ft(V, kn=kn, an=an, fw=fw, rt=rt, kb=kb): y = V[:, 1:2] * kb; t = np.clip((y - an[2]) / (kn[2] - an[2]), 0, 1); ax = an * (1 - t) + kn * t; ax[:, 2] = y[:, 0]; return ax + rt * V[:, 0:1] * .168 + fw * (V[:, 2:3] + .10) * .200
            place(it, n, ft)
    for n in ('kis', 'kul', 'toren'):
        [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('gy_')]; place.n = 0; pieces(n); [setattr(o, 'parent', r) for o in bpy.data.objects if o.name.startswith('gy_')]; r.rotation_euler = (0, 0, math.radians(-14)); bpy.context.view_layer.update()
        f = f'{OUT}/{name}_{n}'; e.filepath = f + '.exr'; bpy.ops.render.render(write_still=True); kit45.convert(f); im = kit45.paint(f + '.npz', SS, mn=3, gain=float(os.environ.get('GAIN', '.72'))); im.save(f + '.png')
    from bpy_extras.object_utils import world_to_camera_view as wc; c = s.camera; pt = lambda p: (lambda v: ((v.x * 270 - X0) * 2, ((1 - v.y) * 585 - Y0) * 2))(wc(s, c, r.matrix_world @ Vector(p))); a, b = pt(at((0, -.108, -.016))), pt(at((.088, 0, .0))); json.dump([round(a[0]), round(a[1]), round(abs(b[0] - a[0]) * 2.6)], open(f'{OUT}/{name}.json', 'w')); print(name, a, b, flush=True)
if __name__ == '__main__': [one(i) for i in IDS]
