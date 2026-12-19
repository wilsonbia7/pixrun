# V29: the run cycle from key poses, the banked lane change, the push-off and the reach in the air, the landing, the dust.
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
rep('function runPose__v20a(a, sf) {', 'function runPose__v20aOld(a, sf) {')
# the pivot (a whole turn on one foot) gives way to a banked side step
rep("""    } else if (v === 3) {   // pivot: a full turn on one foot
      P.bodyY += d * PI * 2 * smooth(u); T('sLz', 1.1); T('sRz', -1.1); T('eL', 0.3); T('eR', 0.3); T('kL', -0.5);""",
"""    } else if (v === 3) {   // banked side step: low, the outer leg pushing, the outer arm out for balance, the head into the move
      T('hipsY', P.hipsY - 0.07); T('torsoZ', -d * 0.4); T('torsoX', P.torsoX - 0.12); T('legZ', 0.2); T('neckY', d * 0.28);
      if (d > 0) { T('sLz', 1.0); T('eL', 0.35); T('hR', P.hR + 0.35); } else { T('sRz', -1.0); T('eR', 0.35); T('hL', P.hL + 0.35); }""")
for f in ['moveLayer', 'onLand']:
    c = len(re.findall(r'(?m)^function ' + f + r'\(', s)); assert c == 1, (f, c)
    s = re.sub(r'(?m)^function ' + f + r'\(', 'function ' + f + '__v40(', s)
js = open('scripts/v29a.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p90 ok')
