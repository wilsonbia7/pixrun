import sys; sys.path[:0] = ['/home/user/pixrun/art', '.']
from body import *; from poses import *
import bpy; from scenes import *
bpy.ops.wm.read_factory_settings(use_empty=True)
P, G, J, R = body(SHAPE, STAND)
def me(gs, c):
    m = bpy.data.meshes.new('b'); m.from_pydata(P.tolist(), [], [f for g in gs for f in G[g]]); o = obj(m, mat(c, 0.7), smooth=True); return o
me(['body'], 0xb98a68); me([g for g in G if 'eye' in g and 'lash' not in g], 0xe8e0d8)
if len(sys.argv) > 3: me(['helper-tights'], 0x4a5a78)
print('height', P[[i for f in G['body'] for i in f]].min(0), P[[i for f in G['body'] for i in f]].max(0)); print({k: J[k].round(2).tolist() for k in ('wrist.R.head', 'wrist.L.head', 'finger3-1.R.head', 'finger3-1.L.head', 'upperarm01.L.head', 'head.head', 'foot.L.head', 'foot.R.head', 'lowerleg01.L.head', 'neck01.head', 'spine05.head')})
s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .5, 1)
area((-2.5, -4, 3.5), (0, 0, 1), 260, 0xfff0d8, 2); L = sys.argv[2]
import numpy as np
for i, a in enumerate((-35, 150)):
    q = math.radians(a - 90); cam((6 * math.cos(q), 6 * math.sin(q), 1.35), (0, 0, 0.93), 88) if len(sys.argv) <= 4 else cam((2 * math.cos(q), 2 * math.sin(q), 1.62), (0, -0.03, 1.6), 100)
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.use_denoising = True; r.resolution_x, r.resolution_y = 460, 900; r.filepath = f'w/{L}_{i}.png'; bpy.ops.render.render(write_still=True)
