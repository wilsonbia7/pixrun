# V13-B · HESAP SEVİYESİ, YETENEK AĞACI, PROFİL (v13b.js): experience and levels, the three-branch tree on top of the equipment, the profile page
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function eqCalc() {\n  const S = { hp: 0,", "function eqCalc__v13b() {\n  const S = { hp: 0,")
rep("function wStat() {\n  const f = EQS.fam", "function wStat__v13b() {\n  const f = EQS.fam")
rep("function milestones() { milestones__v12a(); eqTick(", "function milestones__v13b() { milestones__v12a(); eqTick(")
rep("function stkHit(o, perf) { const g = o.gone; stkHit__v12b(o, perf);", "function stkHit__v13b(o, perf) { const g = o.gone; stkHit__v12b(o, perf);")
rep("function finImpact() { finImpact__v12b();", "function finImpact__v13b() { finImpact__v12b();")
rep("function resetRun() { resetRun__v12b();", "function resetRun__v13b() { resetRun__v12b();")
rep("function loadSave() { loadSave__v13a(); meFix(); }", "function loadSave__v13b() { loadSave__v13a(); meFix(); }")
rep("function drawMenu() {\n  if (CRE.open) { drawCrePage(); return; }", "function drawMenu__v13b() {\n  if (CRE.open) { drawCrePage(); return; }")
rep("function onButton(id) {\n  if (id === 'creNone') return;", "function onButton__v13b(id) {\n  if (id === 'creNone') return;")
rep("/* v3 · obstacle fit:", open('scripts/v13b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p55 ok')
