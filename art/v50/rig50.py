"""The bodies for the run, the fight and the start page in full: python rig50.py <id…> → w/r/<id>.npz + _tex.npy (picture 1536 x 1920).
../v38/rig3d.py with finer skin (voxels of 5 mm, 24000 faces), four times the picture and more room on it for the head."""
import os, sys, re
H_ = os.path.dirname(os.path.abspath(__file__)); os.environ.setdefault('TX', '1536'); os.environ.setdefault('TRIS', '24000'); os.environ['RO'] = H_ + '/w/r'; os.chdir(H_ + '/../v38'); sys.path.insert(0, os.getcwd())
s = open('rig3d.py').read()
def R(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:70]); s = s.replace(a, b)
R("m.voxel_size = .0078", "m.voxel_size = .0050"); R("min(1, 60000 / n0)", "min(1, 200000 / n0)"); R("m.factor = .5; m.iterations = 9", "m.factor = .5; m.iterations = 5")
# fewer faces are taken from the head: a group of points weighs in the second thinning
R("m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, TRIS / n); m.use_collapse_triangulate = True;", """gz = J['neck01.head'][2]; vg = low.vertex_groups.new(name='kaba'); [vg.add([v.index], 1.0 if v.co.z < gz else 0.12, 'REPLACE') for v in low.data.vertices]
    m = low.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, TRIS / n); m.use_collapse_triangulate = True; m.vertex_group = 'kaba'; m.vertex_group_factor = 1.0;""")
# the head gets twice the room on the picture
R("bpy.ops.object.mode_set(mode='OBJECT')\n    tg =", """bpy.ops.object.mode_set(mode='OBJECT'); import bmesh as _b; bm = _b.new(); bm.from_mesh(low.data); L_uv = bm.loops.layers.uv.active; hz = J['neck01.head'][2] + .01
    for f in bm.faces:
        k = 2.0 if f.calc_center_median().z > hz and abs(f.calc_center_median().x) < .16 else 1.0
        f.select = True
        for l in f.loops: l[L_uv].uv = l[L_uv].uv * k + (V2_((40.0, 0.0)) if k > 1 else V2_((0.0, 0.0)))
    bm.to_mesh(low.data); bm.free(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
    tg =""")
R("import Vector, Matrix;", "import Vector, Matrix, Vector as V2_;"); R("img = bpy.data.images.new('b', TX * 2, TX * 2", "img = bpy.data.images.new('b', TX * 2, TX * 2")
R("bpy.data.images.new('c', 512, 192, float_buffer=True)", "bpy.data.images.new('c', 256 * KX, 96 * KX, float_buffer=True)"); R("for y in range(1, 192)", "for y in range(1, 96 * KX)"); R("for y in range(190, -1, -1)", "for y in range(96 * KX - 2, -1, -1)"); R("A[TX:, :256 * KX] = B if KX == 2 else (B[::2, ::2] + B[1::2, ::2] + B[::2, 1::2] + B[1::2, 1::2]) / 4", "A[TX:, :256 * KX] = B")
R("ky, kx = h // 96, w // 128; Q = Q[:96 * ky, :128 * kx].reshape(96, ky, 128, kx, 3).mean((1, 3))", "from PIL import Image as _I; Q = np.stack([np.asarray(_I.fromarray(Q[..., k_].astype('f')).resize((128 * KX, 96 * KX), _I.LANCZOS)) for k_ in range(3)], -1)"); R("Q = np.ones((96, 128, 3)) * c1", "Q = np.ones((96 * KX, 128 * KX, 3)) * c1")
R("x = np.arange(128) / 128; f = .84 + .16 * np.sin(x * 2 * PI * 5.5 + .6) * np.linspace(.4, 1, 96)[:, None]; A[TX:, 256 * KX:] = (Q * f[..., None]).repeat(KX, 0).repeat(KX, 1)", "x = np.arange(128 * KX) / (128 * KX); f = .84 + .16 * np.sin(x * 2 * PI * 5.5 + .6) * np.linspace(.4, 1, 96 * KX)[:, None]; A[TX:, 256 * KX:] = Q * f[..., None]")
R("print(i, 'voxel tris'", "print(i, 'voxel tris'"); exec(compile(s, 'rig3d.py', 'exec'), {**globals(), '__name__': '__main__', '__file__': H_ + '/../v38/rig3d.py'})
