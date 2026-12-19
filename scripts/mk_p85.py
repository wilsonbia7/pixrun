# V24-C: PATRON MEYDANI: any boss from the menu, three levels, the eleven-boss rush, the clock and the online boss boards.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
for f in ['menuPlain()', 'chtBare()', 'yqTick()', 'tgPlan(z0, nb)', 'crPlan(z0, nb)']:
    rep('function ' + f + ' {', 'function ' + f.replace('(', '__v34(', 1) + ' {')
rep("function drawMenu() {\n  if (LIVE.ui)", "function drawMenu__v34() {\n  if (LIVE.ui)")
rep("function onButton(id) {\n  if (id.startsWith('lv')", "function onButton__v34(id) {\n  if (id.startsWith('lv')")
rep("function drawHUD() { drawHUD__v20a(); arnHud(); }", "function drawHUD__v34() { drawHUD__v20a(); arnHud(); }")
rep("function update(dt) { update__v33(dt);", "function update__v34(dt) { update__v33(dt);")
rep("/* v3 · obstacle fit:", open('scripts/v24c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p85 ok')
