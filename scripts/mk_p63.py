# V17-B · YILDIZ VADİSİ's big event (v17b.js): YILKI GEÇİYOR, the wild herd crossing the road; the valley's own cave is in v15a.js
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

rep("function bioPlan(z0, nb) { const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN; if (!stOn() && glLoopEnd(w)", "function bioPlan__v17b(z0, nb) { const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN; if (!stOn() && glLoopEnd(w)")
rep("function golgePlan(z0, nb) {\n  if (stOn() || CR.on", "function golgePlan__v17b(z0, nb) {\n  if (stOn() || CR.on")
rep("/* v3 · obstacle fit:", open('scripts/v17b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p63 ok')
