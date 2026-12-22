"""V35: the screens inside a run and the fight's plates anew (v35hud.js); small widths put right on the pages."""
import io, sys, re
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p125: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
N = io.open('scripts/v35hud.js', encoding='utf-8').read(); new = re.findall(r'^function (\w+)\(', N, re.M)
for f in new:
    q = len(re.findall(r'^function %s\(' % re.escape(f), s, re.M))
    if q > 1: print('mk_p125: %d x function %s' % (q, f)); sys.exit(1)
    if q: s = re.sub(r'^function %s\(' % re.escape(f), 'function %s__v35b(' % f, s, count=1, flags=re.M)
rep("const hudL = () => Math.min(120, Math.round(W * 0.27)), hudHp", "const hudL = () => clamp(Math.round(W * 0.31), 84, 124), hudHp")
rep("ubt('DEMİRCİYE GÖTÜR', x + 17 + bw", "ubt(bw > 150 ? 'DEMİRCİYE GÖTÜR' : 'DEMİRCİ', x + 17 + bw")
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p125 ok')
