"""A hero's wind round: python herofr.py <id> <from> <to> <of> [scale] [samples] → w/h/<id>_<n>.png (light) and _i.png (what lies where).
Only the part of the approved frame the hero fills: art pixels X0..X0+W0, Y0..Y0+H0 of 270 x 585."""
import sys, time, json; import hero as H; from cliff import *; from heroes16 import HERO
X0, Y0, W0, H0 = 14, 118, 256, 372; os.makedirs('w/h', exist_ok=True)
def shot(name, k, n, sc=3, smp=14, turn=-14):
    s = scene(); H.PH = k / n; q = HERO.get(name.replace('_L', ''), {}); H.C, H.COL = q.get('c', {}), q.get('col', {}); H.hero(); r = bpy.data.objects.new('r', None); s.collection.objects.link(r); [setattr(o, 'parent', r) for o in list(bpy.data.objects) if o.parent is None and o is not r]; r.rotation_euler = (0, 0, math.radians(turn))
    fl = obj(mesh(lambda bm: bm.faces.new([bm.verts.new(p) for p in ((-4, -4, 0), (4, -4, 0), (4, 2, 0), (-4, 2, 0))])), mat(0x7a7048)); fl.visible_camera = False; camera(); sunlight(); area((-2.2, -4.4, 2.4), (0, 0, 1.3), 300, 0xffe2c4, 2.0); area((2.8, -1.2, 1.2), (0, 0, 1.1), 60, 0xa090ff, 1.5); area((1.6, 2.6, 2.4), (0, 0, 1.4), 170, 0xffa050, .9)
    [setattr(o, 'visible_camera', False) for o in bpy.data.objects if o.type == 'LIGHT']
    r = s.render; r.engine = 'CYCLES'; s.cycles.max_bounces = 4; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = 270 * sc, 585 * sc; r.film_transparent = True; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '2')); r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = X0 / 270, (X0 + W0) / 270; r.border_min_y, r.border_max_y = 1 - (Y0 + H0) / 585, 1 - Y0 / 585
    s.cycles.samples = smp; s.cycles.use_denoising = True; s.view_settings.view_transform = 'Standard'; r.filepath = f'w/h/{name}_{k}.png'; bpy.ops.render.render(write_still=True)
    json.dump(sorted({q.material.name for o in bpy.data.objects for q in o.material_slots if q.material}), open(f'w/h/{name}_ids.json', 'w')); flatten('id'); s.cycles.samples = 1; s.cycles.use_denoising = False; r.filter_size = .01; r.filepath = f'w/h/{name}_{k}_i.png'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    if sys.argv[1] == 'look':   # python herofr.py look <id…>: one small picture of each
        for i in sys.argv[2:]:
            t = time.time()
            try: shot('_' + i if 0 else i + '_L', 0, 12, 2, 6)
            except Exception: import traceback; traceback.print_exc()
            print(i, round(time.time() - t), flush=True)
        sys.exit()
    n, a, b, of = sys.argv[1], *map(int, sys.argv[2:5])
    for k in range(a, b): t = time.time(); shot(n, k, of, *(int(q) for q in sys.argv[5:7])); print('all', k, round(time.time() - t), flush=True)
