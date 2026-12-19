# V28: the way into a fight is a scene; the ring's own blows (leap, sweep, chasing fire), its sparks, the full-circle wave.
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
names = ['arnStart', 'arnTick', 'arnPlan', 'arnNext', 'arnDanger', 'updateCamera', 'drawHUD', 'doAction', 'tap', 'update', 'arnEnd', 'arnScreen', 'arnOpenWatch', 'arnFakeSync', 'arnFakeTap']
for f in ['floatText']:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + f + '__v39(', s)
for f in names:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + f + '__v38(', s)
js = '\n'.join(open('scripts/' + n).read() for n in ['v28a.js'])
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p89 ok')
