# V15-A2 · HALAT YOLU + BURGU MAĞARA (v15a2.js): rope paths after every border, the cave that turns round the runner
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function addPU(lane, z, y) { if (realmZone(z))", "function addPU__v15a2(lane, z, y) { if (realmZone(z))")
rep("function puSpotY(l, z) { return realmZone(z)", "function puSpotY__v15a2(l, z) { return realmZone(z)")
rep("function tgPlan(z0, nb) { if (ANKA.ph", "function tgPlan__v15a2(z0, nb) { if (ANKA.ph")
rep("function updatePowerups(dt) { updatePowerups__v8h(dt);", "function updatePowerups__v15a2(dt) { updatePowerups__v8h(dt);")
rep("function updateLighting() { updateLighting__v8h();", "function updateLighting__v15a2() { updateLighting__v8h();")
rep("function resetSpawner(z0) {\n  resetSpawner__v7d(z0);", "function resetSpawner__v15a2(z0) {\n  resetSpawner__v7d(z0);")
rep("function flyPose(dt) {", "function flyPose__v15a2(dt) {")
rep("function dovesStep(dt) {", "function dovesStep__v15a2(dt) {")
rep("const zM = z0 + 2.2 * U, zR = zM + 1.2 * U, room = nb - 70 - zR;", "const zM = z0 + 2.2 * U, zR = zM + 1.2 * U, room = caveZ0(nb) - 30 - zR;")   # the ride ends before the cave
rep("/* v3 · obstacle fit:", open('scripts/v15a2.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p58 ok')
