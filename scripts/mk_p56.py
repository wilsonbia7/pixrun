# V14-A · YOLDAŞLAR (v14a.js): one companion beside the hero, each with its own power; the YOLDAŞLAR page
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function loadSave() { loadSave__v13b(); treeFix(); eqCalc(); }", "function loadSave__v14a() { loadSave__v13b(); treeFix(); eqCalc(); }")
rep("function eqCalc() {\n  eqCalc__v13b();", "function eqCalc__v14a() {\n  eqCalc__v13b();")
rep("function xpGain(n) {", "function xpGain__v14a(n) {")
rep("function stkHit(o, perf) {\n  const g = o.gone; stkHit__v13b(o, perf);", "function stkHit__v14a(o, perf) {\n  const g = o.gone; stkHit__v13b(o, perf);")
rep("function hpDamage(n) {\n  if (n > 0 && EQS.def)", "function hpDamage__v14a(n) {\n  if (n > 0 && EQS.def)")
rep("function resetRun() { resetRun__v13b();", "function resetRun__v14a() { resetRun__v13b();")
rep("function milestones() {\n  milestones__v13b();", "function milestones__v14a() {\n  milestones__v13b();")
rep("function ambientFx(dt) {", "function ambientFx__v14a(dt) {")
rep("function drawMenu() {\n  if (TRUI.open)", "function drawMenu__v14a() {\n  if (TRUI.open)")
rep("function onButton(id) {\n  if (id === 'trNone'", "function onButton__v14a(id) {\n  if (id === 'trNone'")
rep("/* v3 · obstacle fit:", open('scripts/v14a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p56 ok')
