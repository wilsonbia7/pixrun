# V30-3: atmosphere and light (light shafts, low mist, weather in every world, smoke columns, water glints).
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
for f, nf in [('ambientFx', 'ambientFx__v42'), ('updateCamera', 'updateCamera__v42')]:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + nf + '(', s)
js = open('scripts/v30c.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p93 ok')
