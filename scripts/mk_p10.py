# v2 camera: lower and closer, the hero larger on screen (obstacles still read from far)
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)
rep("const rx = camX, ry = 4.3 + camLift + camKick * 0.8, rz = 5.0;", "const rx = camX, ry = 3.55 + camLift + camKick * 0.8, rz = 4.15;")
rep("const lx = camX * 0.5, ly = 0.85 + camLift * 0.8 + camKick * 0.5, lz = -7.5;", "const lx = camX * 0.5, ly = 1.05 + camLift * 0.8 + camKick * 0.5, lz = -7.5;")
open(p, 'w').write(s)
print('p10 ok')
