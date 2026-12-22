import sys, time; from hero import *
def scene(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; return s
def go(s, f, w, h, smp, alpha=True):
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = smp; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; r.film_transparent = alpha; [setattr(o, 'visible_camera', False) or setattr(o.data.cycles, 'is_portal', False) for o in bpy.data.objects if o.type == 'LIGHT']; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = w, h; r.filepath = f; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '4')); s.view_settings.view_transform = 'Standard'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    t = time.time(); s = scene(); hero(); print('built', round(time.time() - t), 's', len(bpy.data.objects)); s.world.node_tree.nodes['Background'].inputs[0].default_value = (.20, .22, .34, 1)
    LL = 0; area((-2.4, -3.2, 3.0), (0, 0, 1.1), 210, 0xffe6c4, 1.5); area((2.6, 2.4, 2.6), (0, 0, 1.2), 320, 0xff9a50, 1.2); area((-2.8, 2, 1.8), (0, 0, 1.1), 120, 0x9080ff, 1.5)
    [setattr(o, 'visible_camera', False) for o in bpy.data.objects if o.type == 'LIGHT']
    V = {'on': (-28, 1.12, 82, 0, 1.18, 7), 'yuz': (-22, 1.62, 90, 0, 1.60, 2.2), 'arka': (158, 1.2, 82, 0, 1.18, 7), 'bacak': (-26, .5, 90, 0, .42, 4.2), 'sol': (40, 1.12, 82, 0, 1.12, 7), 'gogus': (-24, 1.3, 90, 0, 1.25, 3.6)}
    for k in sys.argv[3].split(','): a, z, lens, x, tz, d = V[k]; q = math.radians(a - 90); cam((d * math.cos(q), d * math.sin(q), z), (x, 0, tz), lens); go(s, f'w/{sys.argv[1]}_{k}.png', *(int(q) for q in sys.argv[2].split('x')), int(sys.argv[4]) if len(sys.argv) > 4 else 16)
    print('all', round(time.time() - t))
