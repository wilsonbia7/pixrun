# V27: HALKA MEYDAN (the ring arena: the boss in the middle, the hero on a track round him, inner and outer ring, YANAN HALKA).
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
names = ['arnPlan', 'arnNext', 'arnDanger', 'arnHit', 'arnBz', 'toScreen', 'bendPatch', 'updateCamera', 'renderFrame', 'update', 'arnEnd', 'doAction']
for f in names:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + f + '__v37(', s)
# the ring has more lanes than the road
rep("if (nl < -1 || nl > 1) { addShake(2); sfx('lane'); return; }", "if (nl < rgLo() || nl > rgHi()) { addShake(2); sfx('lane'); return; }")
rep("nl >= -1 && nl <= 1 && ARN.dashCd <= 0", "nl >= rgLo() && nl <= rgHi() && ARN.dashCd <= 0")
js = '\n'.join(open('scripts/' + n).read() for n in ['v27a.js'])
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p88 ok')
