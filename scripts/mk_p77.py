# V21-G: DÜŞMAN KAMPI, a raiders' camp at the roadside sends its warriors out one by one; strike them all for its loot (scripts/v21g.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function makeProp(name) { if (name.startsWith('gz:'))", "function makeProp__v27(name) { if (name.startsWith('gz:'))"),
    ("function tgPlan(z0, nb) {\n  if (Math.random === GEN.f) { const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + 91);", "function tgPlan__v27(z0, nb) {\n  if (Math.random === GEN.f) { const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + 91);"),
    ("function resetSpawner(z0) { resetSpawner__v26(z0);", "function resetSpawner__v27(z0) { resetSpawner__v26(z0);"),
    ("function update(dt) { update__v26(dt); gzTick(); }", "function update__v27(dt) { update__v26(dt); gzTick(); }"),
    ("function stkHit(o, perf) {\n  const g = o.gone; stkHit__v18a(o, perf);", "function stkHit__v27(o, perf) {\n  const g = o.gone; stkHit__v18a(o, perf);"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21g.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p77 ok')
