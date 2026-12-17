# V11-A · CAN BARI (v11a.js): health instead of the two-stumble rule, crashes cost health, the chaser attacks at health thresholds
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function stumble() { stumble__v9a(); if (PG.r) PG.r.cleanFrom = dist; }", "function stumble__v11() { stumble__v9a(); if (PG.r) PG.r.cleanFrom = dist; }")
rep("    if (horseSave(hit)) continue;\n    die(hit === 'fall' ? 'fall' : 'crash', o);", "    if (horseSave(hit)) continue;\n    if (hpCrash(hit, o)) continue;\n    die(hit === 'fall' ? 'fall' : 'crash', o);")
rep("function tap(x, y) {\n  if (STATE === 'run' && FIN.ph === 'win'", "function tap__v11(x, y) {\n  if (STATE === 'run' && FIN.ph === 'win'")
rep("function milestones() {\n  if (!stOn()) { milestones__v9g(); return; }", "function milestones__v11() {\n  if (!stOn()) { milestones__v9g(); return; }")
rep("function resetRun() { RUNEV.k = ''; RUNEV.E = null; RUNEV.on = 0; resetRun__v8h(); }", "function resetRun__v11() { RUNEV.k = ''; RUNEV.E = null; RUNEV.on = 0; resetRun__v8h(); }")
rep("function doRevive() { doRevive__v9a(); if (PG.on) pgAdd('revive'); }", "function doRevive__v11() { doRevive__v9a(); if (PG.on) pgAdd('revive'); }")
rep("function drawHUD() { drawHUD__v10b(); puFlashHud(); }", "function drawHUD__v11() { drawHUD__v10b(); puFlashHud(); }")
rep("TÖKEZLEMEDEN {n} METRE KOŞ", "DARBE ALMADAN {n} METRE KOŞ")
rep("d: 'TÖKEZLEMEDEN 2 KM KOŞ'", "d: 'DARBE ALMADAN 2 KM KOŞ'")
rep("/* v3 · obstacle fit:", open('scripts/v11a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p49 ok')
