"""V35: the screens inside a run and the fight's plates anew (v36hud.js); small widths put right on the pages."""
import io, sys, re
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p125: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
N = io.open('scripts/v36hud.js', encoding='utf-8').read(); new = re.findall(r'^function (\w+)\(', N, re.M)
for f in new:
    q = len(re.findall(r'^function %s\(' % re.escape(f), s, re.M))
    if q > 1: print('mk_p125: %d x function %s' % (q, f)); sys.exit(1)
    if q: s = re.sub(r'^function %s\(' % re.escape(f), 'function %s__v35b(' % f, s, count=1, flags=re.M)
rep("const hudL = () => Math.min(120, Math.round(W * 0.27)), hudHp", "const hudL = () => clamp(Math.round(W * 0.31), 84, 124), hudHp")
rep("ubt('DEMİRCİYE GÖTÜR', x + 17 + bw", "ubt(bw > 150 ? 'DEMİRCİYE GÖTÜR' : 'DEMİRCİ', x + 17 + bw")
rep("if (!quiet) floatText('YENİ YOLDAŞ: ' + p.n, W / 2, H * 0.3, 1, 2);", "if (!quiet) pgToast('YENİ YOLDAŞ', p.n, '', 7);")   # it lay across the land's name
# V36: the hero's pages in the night-blue glass of the rest (they were warm brown boxes)
a = s.index("function hubEq("); b = s.index("function hubButton(", a); q = s[a:b]
for x, y in (("'#352b40', '#201a28'", "UK_.a0, UK_.a1"), ("'#332a3e', '#201a28'", "UK_.a0, UK_.a1"), ("'#3a2c34', '#1e1722'", "UK_.a0, UK_.a1"), ("'#2a2333', '#1b1622', 'rgba(230,189,114,0.7)'", "UK_.a0, UK_.a1, UK_.gl"), ("'rgba(52,42,64,0.75)', 'rgba(30,24,38,0.75)'", "'rgba(30,38,72,0.55)', 'rgba(13,17,36,0.62)'"),
             ("'rgba(200,158,92,0.6)'", "UK_.ln"), ("'rgba(200,158,92,0.5)'", "UK_.ln"), ("'#4c4158', '#2c2435', 'rgba(200,158,92,0.7)'", "UK_.a0, UK_.a1, UK_.gl"), ("'#5a4a6a' : '#2a2233'", "'rgba(232,194,124,0.34)' : 'rgba(6,9,22,0.6)'"), ("'rgba(160,140,120,0.35)'", "UK_.ln"),
             ("'#3a3444'", "'#2c3560'"), ("'#1c1424'", "'#10152c'"), ("'#221d29'", "'#12172e'"), ("'#7a7080'", "'#66719a'"), ("'#a8a0b0'", "'#a3adc8'"), ("'#2a2630', '#16121c'", "'#232c54', '#0f1428'"), ("'#6a6050'", "'#66719a'"), ("'#6a5a34'", "'#7a6230'"), ("'#c9bfe0'", "'#c3cbe4'"), ("'#e0d6f6'", "'#e6eaf6'"), ("'#8a7ab0'", "'#8f9cc8'"), ("'#241b36', '#120e1e'", "'#131a36', '#0a0e1e'"), ("'#120e1e'", "'#0a0e1e'"), ("'rgba(18,13,24,0.8)'", "'rgba(8,11,26,0.82)'"), ("'rgba(150,140,160,0.3)'", "'rgba(150,164,210,0.3)'")):
    if x not in q: print('mk_p125: hub colour %r' % x); sys.exit(1)
    q = q.replace(x, y)
for x, y in (("let yy = py + ps + 10; const A", "let yy = py + ps + 17; const A"), ("bh, worn ? 'hbOff' : 'hbOn', worn ? 's' : 'p');", "bh, worn ? 'hbOff' : 'hbOn', worn ? 's' : 'p', { px: 16 });")):
    if q.count(x) != 1: print('mk_p125: hub %r' % x); sys.exit(1)
    q = q.replace(x, y)
s = s[:a] + q + s[b:]
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p125 ok')
