"""The start screen's place in three sheets that can slide past each other. python menubg.py <far|giant|ledge> <rgb|haze|mask> [samples]
→ w/m_<sheet>_<kind>.png, twice the art's size. The frame is wider and taller than any phone shows: AW x AH art pixels, same eye as cliff.py."""
import sys, time; from cliff import *
AW, AH, TOP = 340, 680, 35   # TOP: how many art pixels stand above the approved picture's upper edge
def cam_():
    camera(); c = bpy.context.scene.camera.data; f = 292.5 / math.tan(math.radians(20)); c.angle_y = 2 * math.atan(AH / 2 / f); c.shift_y = -(.5 - (HZ * 585 + TOP) / AH)
def mask():
    """fall = red, water = green, grass = blue, all else black"""
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        N, L = m.node_tree.nodes, m.node_tree.links; o = [n for n in N if n.type == 'OUTPUT_MATERIAL']
        if not o: continue
        e = N.new('ShaderNodeEmission'); L.new(e.outputs[0], o[0].inputs[0]); e.inputs[0].default_value = (1, 0, 0, 1) if m.name.startswith('fall') else (0, 1, 0, 1) if m.name.startswith('water') else (0, 0, 0, 1)
    b = bpy.data.materials.new('blue'); b.use_nodes = True; e = b.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 1, 1); b.node_tree.links.new(e.outputs[0], [n for n in b.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'][0].inputs[0])
    for o in bpy.data.objects:
        if o.type == 'MESH' and (o.data.name.startswith('gr') or o.name.startswith('gr')) or o.get('flower'):
            for s in o.material_slots: s.material = b
if __name__ == '__main__':
    k, kind = sys.argv[1:3]; smp = int(sys.argv[3]) if len(sys.argv) > 3 else 5; t = time.time(); s = scene(); s.render.film_transparent = True; G = {}
    def grp(n, f): a = set(bpy.data.objects); f(); G[n] = [o for o in bpy.data.objects if o not in a]
    def far(): valley(); mountains(); [spire(*a, trees=q) for *a, q in ((-31.5, 165, 9, -3, 3, 5), (77, 420, 24, 2, 5, 8), (-118, 640, 30, -20, 7, 9), (118, 760, 34, -40, 11, 9), (22, 900, 26, -120, 13, 7))]; falls(-103, 608, -28, -170, 7, 2); falls(54.5, 392, -1, -150, 4.2, 4)
    if k != 'ledge': grp('far', far); grp('giant', giant)
    grp('ledge', lambda: (ledge(), balbal(-.90, .10, .42)))
    for n, O in G.items():
        for o in O:
            if n == k: continue
            if k == 'giant' and n == 'far': o.is_holdout = True
            else: o.visible_camera = False
    cam_(); print('built', round(time.time() - t), flush=True)
    if kind == 'haze': flatten('haze')
    elif kind == 'mask': mask(); s.view_settings.view_transform = 'Raw'
    else: sunlight(); area((-3, -5, 4), (0, 0, 0), 160, 0xffd8c0, 3)
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = smp; s.cycles.use_denoising = kind == 'rgb'; s.cycles.max_bounces = 4; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16' if kind == 'haze' else '8'; r.resolution_x, r.resolution_y = AW * 2, AH * 2; r.filepath = f'w/m_{k}_{kind}.png'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('TH', '2')); s.view_settings.view_transform = 'Standard' if kind == 'rgb' else 'Raw'
    bpy.ops.render.render(write_still=True); print('all', round(time.time() - t))
