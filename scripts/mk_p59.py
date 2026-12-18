# V15-B · GÖLGE İKİZ (v15b.js): the hero's shadow at the end of every 24 km loop
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function crPlan(z0, nb) { if (REALM.ph !== 'off'", "function crPlan__v15b(z0, nb) { if (REALM.ph !== 'off'")
rep("function horsePlan(z0, nb) {", "function horsePlan__v15b(z0, nb) {")
rep("function tgPlan(z0, nb) {\n  if (ROPE.ph", "function tgPlan__v15b(z0, nb) {\n  if (ROPE.ph")
rep("function resetSpawner(z0) {\n  resetSpawner__v15a2(z0);", "function resetSpawner__v15b(z0) {\n  resetSpawner__v15a2(z0);")
rep("function finImpact() { finImpact__v13b(); xpGain(300); }", "function finImpact__v15b() { finImpact__v13b(); xpGain(300); }")
rep("function bioPlan(z0, nb) {", "function bioPlan__v15b(z0, nb) {")
rep("/* v3 · obstacle fit:", open('scripts/v15b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p59 ok')
