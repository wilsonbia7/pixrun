# V9-A · GÖREVLER (v9a.js): three daily missions (seeded by the calendar day), forty-odd achievements plus one per character, the
# lifetime stats they read (SAVE.st), toasts under the HUD, the GÖREVLER page in the menu. The game's own functions are renamed
# (X -> X__v9a) and wrapped in v9a.js to count jumps, slides, power-ups, Kut, near misses, final strikes, stumbles and revives.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function loadSave() {", "function loadSave__v9a() {")
rep("function startRun() { startRun__v8h(); runEvRoll(); }", "function startRun__v9a() { startRun__v8h(); runEvRoll(); }")
rep("function finishRun() {", "function finishRun__v9a() {")
rep("function milestones() {", "function milestones__v9a() {")
rep("function doAction(a) { if (STATE === 'run' && FIN.ph === 'win') finAct(); doAction__v8c(a); }",
    "function doAction__v9a(a) { if (STATE === 'run' && FIN.ph === 'win') finAct(); doAction__v8c(a); }")
rep("function activatePU(t, p) { applyUpgrades(); activatePU__v7(t, p); }", "function activatePU__v9a(t, p) { applyUpgrades(); activatePU__v7(t, p); }")
rep("function gainKut(p) {", "function gainKut__v9a(p) {")
rep("function nearMiss() {", "function nearMiss__v9a() {")
rep("function finImpact() {", "function finImpact__v9a() {")
rep("function stumble() {", "function stumble__v9a() {")
rep("function doRevive() {", "function doRevive__v9a() {")
rep("function takeCoin(c) {", "function takeCoin__v9a(c) {")
rep("function drawBig() {", "function drawBig__v9a() {")
rep("function drawMenu() {\n  if (BOOK.open)", "function drawMenu__v9a() {\n  if (BOOK.open)")
rep("function onButton(id) {\n  if (id === 'bkNone')", "function onButton__v9a(id) {\n  if (id === 'bkNone')")
rep("/* v3 · obstacle fit:", open('scripts/v9a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p41 ok')
