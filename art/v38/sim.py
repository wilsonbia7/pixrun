import sys; from hero import *
bpy.ops.wm.read_factory_settings(use_empty=True); P, G, J, R = body(SHAPE, STAND); simulate(P, G, J, f'w/sim_{sys.argv[1]}.npz', (sys.argv[1],)); print('bitti')
