# V21-E: YOL AYRIMI, a stone ridge splits the road into a danger and a safe corridor (scripts/v21e.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function makeProp(name) { return name.startsWith('k8_')", "function makeProp__v25(name) { return name.startsWith('k8_')"),
    ("function tgPlan(z0, nb) { if (Math.random === GEN.f)", "function tgPlan__v25(z0, nb) { if (Math.random === GEN.f)"),
    ("function resetSpawner(z0) { const mr = Math.random; Math.random = genSeed(-11);", "function resetSpawner__v25(z0) { const mr = Math.random; Math.random = genSeed(-11);"),
    ("function doAction(a) {\n  const vy = PL.vy", "function doAction__v25(a) {\n  const vy = PL.vy"),
    ("function update(dt) {\n  update__v23(dt);", "function update__v25(dt) {\n  update__v23(dt);"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21e.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p75 ok')
