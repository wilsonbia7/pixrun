# V30-2: the action run (an exaggerated lean and stride, a hang in the air, speed lines, an afterimage, a camera dip per step).
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
rep('function runPose__v20a(a, sf) { return runPose__v29(a, sf); }', 'function runPose__v20a(a, sf) { return runPose__v30(a, sf); }')
for f, nf in [('moveLayer', 'moveLayer__v41b'), ('updateCamera', 'updateCamera__v41'), ('drawHUD', 'drawHUD__v41')]:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + nf + '(', s)
js = open('scripts/v30b.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p92 ok')
