# V16-A · YARIŞ (v16a.js): ghost races without a server: seeded runs, recorded and shared as a code or a link
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

rep("function spawnAll() {\n  spawnAll__v15a();", "function spawnAll__v16a() {\n  spawnAll__v15a();")
rep("function tgPlan(z0, nb) { if (golgePlan(z0, nb)) return true;", "function tgPlan__v16a(z0, nb) { if (golgePlan(z0, nb)) return true;")
rep("function resetSpawner(z0) { resetSpawner__v15b(z0); GLP.done.clear(); }", "function resetSpawner__v16a(z0) { resetSpawner__v15b(z0); GLP.done.clear(); }")
rep("function runEvRoll() {", "function runEvRoll__v16a() {")
rep("function resetRun() { resetRun__v15a(); CAVE.placed.clear(); }", "function resetRun__v16a() { resetRun__v15a(); CAVE.placed.clear(); }")
rep("function update(dt) {", "function update__v16a(dt) {")
rep("function startRun() { if (stOn()) { storyBegin(STORY.ch); return; } startRun__v9g(); }", "function startRun__v16a() { if (stOn()) { storyBegin(STORY.ch); return; } startRun__v9g(); }")
rep("function finishRun() { if (!stOn()) { finishRun__v9g();", "function finishRun__v16a() { if (!stOn()) { finishRun__v9g();")
rep("function toMenu() { ENDP.open = false; toMenu__v15c(); }", "function toMenu__v16a() { ENDP.open = false; toMenu__v15c(); }")
rep("function drawHUD() { drawHUD__v11c(); slcHud(); }", "function drawHUD__v16a() { drawHUD__v11c(); slcHud(); }")
rep("function drawOver() {", "function drawOver__v16a() {")
rep("function onButton(id) {", "function onButton__v16a(id) {")
rep("function drawMenu() {", "function drawMenu__v16a() {")
rep("/* v3 · obstacle fit:", open('scripts/v16a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p62 ok')
