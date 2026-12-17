# V11-C · PATRON KESME (v11c.js): the final strike's window becomes a slicing duel drawn on the screen
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("  else if (FIN.ph === 'win') { FIN.k = 1; if (FIN.t > 1.7) finMiss(); }", "  else if (FIN.ph === 'win') { FIN.k = 1; if (FIN.t > finWinT()) slcTimeout(); }")
rep("function finStep() {", "function finStep__v11c() {")
rep("function finImpact() {\n  finImpact__v9a();", "function finImpact__v11c() {\n  finImpact__v9a();")
rep("function finAbort() {", "function finAbort__v11c() {")
rep("function doAction(a) {\n  const vy = PL.vy, roll = PL.roll;", "function doAction__v11c(a) {\n  const vy = PL.vy, roll = PL.roll;")
rep("function drawHUD() { drawHUD__v11(); hpHud(); }", "function drawHUD__v11c() { drawHUD__v11(); hpHud(); }")
rep("if (STATE === 'run' && FIN.ph === 'win' && Math.floor(time * 6) % 3) drawText('KAYDIR YA DA DOKUN: VUR!'", "if (STATE === 'run' && FIN.ph === 'win' && !SLC.on && Math.floor(time * 6) % 3) drawText('KAYDIR YA DA DOKUN: VUR!'")
rep("/* v3 · obstacle fit:", open('scripts/v11c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p51 ok')
