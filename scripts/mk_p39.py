# V8-H · run events (v8h.js): one roll at the start of a run colours the whole run (Kızıl Ay, Kül Yağmuru, Pus, Bereket, Yıldız
# Yağmuru or a calm day); the hooks it takes over, the moon's tint in the sky shader, and the event's bonus on the score sites
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
# the moon can be tinted (the red moon of Kızıl Ay): its disc and its halo
rep("nebX: { value: 0 }, aur: { value: 0 },", "nebX: { value: 0 }, aur: { value: 0 }, moonTint: { value: new THREE.Color(1, 1, 1) },")
rep("uniform float nebX; uniform float aur;", "uniform float nebX; uniform float aur; uniform vec3 moonTint;")
rep("col = mix(col, vec3(0.85, 0.9, 1.0), 0.16 * exp(-max(0.0, r1 - 1.0) * 2.4) * (1.0 - edge));",
    "col = mix(col, vec3(0.85, 0.9, 1.0) * moonTint, 0.16 * (2.2 - 1.2 * moonTint.b) * exp(-max(0.0, r1 - 1.0) * 2.4) * (1.0 - edge));")
rep("vec3 mc = mix(mix(vec3(1.0, 0.97, 0.88), vec3(0.8, 0.78, 0.88), cr), ", "vec3 mc = mix(mix(vec3(1.0, 0.97, 0.88), vec3(0.8, 0.78, 0.88), cr) * moonTint, ")
rep("'nebX', 'aur']) skyMat.uniforms[k]", "'nebX', 'aur', 'moonTint']) skyMat.uniforms[k]")
# the hooks v8h.js takes over
rep("function startRun() {\n  audioInit();", "function startRun__v8h() {\n  audioInit();")
rep("function resetRun() { RUN8.seed", "function resetRun__v8h() { RUN8.seed")
rep("function realmCoinK() { return REALM.on", "function realmCoinK__v8h() { return REALM.on")
rep("function updatePowerups(dt) { realmTick(dt);", "function updatePowerups__v8h(dt) { realmTick(dt);")
rep("function updateLighting() { updateLighting__v8d(); bioLight(); }", "function updateLighting__v8h() { updateLighting__v8d(); bioLight(); }")
rep("function drawHUD() {\n  const pb = ", "function drawHUD__v8h() {\n  const pb = ")
# the event's score bonus: on gold picked up, on each kilometre, on the distance run
rep("coinsRun += realmCoinK(); score += 5 * mult();", "coinsRun += realmCoinK(); score += 5 * mult() * runEvScoreK();")
rep("lastKm = km; score += 100 * mult();", "lastKm = km; score += 100 * mult() * runEvScoreK();")
rep("score += (dist - prev) * mult();", "score += (dist - prev) * mult() * runEvScoreK();")
rep("/* v3 · obstacle fit:", open('scripts/v8h.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p39 ok')
