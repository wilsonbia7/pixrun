# V12-B · SANDIKLAR, ANAHTARLAR, GÖRÜNÜŞLER (v12b.js): family chests in the PAZAR, the opening scene, keys from strikes and bosses, weapon looks
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function loadSave() { loadSave__v12a(); invFix(); eqCalc(); }", "function loadSave__v12b() { loadSave__v12a(); invFix(); eqCalc(); }")
rep("function stkHit(o, perf) {\n  if (o.gone) return;\n  stkHit__v12a(o, perf);", "function stkHit__v12b(o, perf) {\n  if (o.gone) return;\n  stkHit__v12a(o, perf);")
rep("function resetRun() { resetRun__v12a();", "function resetRun__v12b() { resetRun__v12a();")
rep("function onButton(id) {\n  if (id === 'eqNone') return;", "function onButton__v12b(id) {\n  if (id === 'eqNone') return;")
rep("function drawShopPage() {\n  dim();", "function drawShopPage__v12b() {\n  dim();")
rep("function drawEqPage() {\n  dim();", "function drawEqPage__v12b() {\n  dim();")
rep("function wepModel(m, fam, r, left) {", "function wepModel__v12b(m, fam, r, left) {")
rep("function finImpact() {\n  const n = SLC.n, all = SLC.all;", "function finImpact__v12b() {\n  const n = SLC.n, all = SLC.all;")
# the PAZAR's keys: the chest tab and the opening scene take their own keys; Tab walks three tabs
rep("  if (STATE !== 'menu' || !SHOP.open) return;\n  e.stopImmediatePropagation(); e.preventDefault();\n  if (e.repeat) return;\n  const k = e.key, n = TRAILS.length + 1;", "  if (STATE !== 'menu' || !SHOP.open || SHOP.tab === 2 || CHO.on) return;\n  e.stopImmediatePropagation(); e.preventDefault();\n  if (e.repeat) return;\n  const k = e.key, n = TRAILS.length + 1;")
rep("else if (k === 'Tab' || k === 'ArrowUp' && SHOP.tab === 1 || k === 'ArrowDown' && SHOP.tab === 1) { SHOP.tab = 1 - SHOP.tab; sfx('tab'); }", "else if (k === 'Tab') { SHOP.tab = (SHOP.tab + 1) % 3; sfx('tab'); }\n  else if (k === 'ArrowUp' && SHOP.tab === 1 || k === 'ArrowDown' && SHOP.tab === 1) { SHOP.tab = 0; sfx('tab'); }")
rep("function drawMenu() {\n  if (EQUI.open && !STMAP.open)", "function drawMenu__v12b() {\n  if (EQUI.open && !STMAP.open)")
rep("/* v3 · obstacle fit:", open('scripts/v12b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p53 ok')
