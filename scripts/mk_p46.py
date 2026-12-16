# V9-G · HİKAYE MODU (v9g.js): the menu's HİKAYE button opens the continent map (nine stops, coast to Kaf Dağı); a stop is one land
# with an opening scene (its boss, its legend), the run, the boss near the end and a BÖLÜM TAMAM screen after the final strike.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function speedFor(d) { return 14", "function speedFor__v9g(d) { return 14")
rep("function tierFor(d) { return d < 450", "function tierFor__v9g(d) { return d < 450")
rep("function tgNext(z) { const w0", "function tgNext__v9g(z) { const w0")
rep("function toMenu() {\n  resetRun();", "function toMenu__v9g() {\n  resetRun();")
rep("function finishRun() { pgEnd(); finishRun__v9a(); }", "function finishRun__v9g() { pgEnd(); finishRun__v9a(); }")
rep("function milestones() { milestones__v9d(); stepTick(); }", "function milestones__v9g() { milestones__v9d(); stepTick(); }")
rep("function drawHUD() { runEvFx(); drawHUD__v8h(); runEvHud(); }", "function drawHUD__v9g() { runEvFx(); drawHUD__v8h(); runEvHud(); }")
rep("function drawOver() {\n\n  dim();", "function drawOver__v9g() {\n\n  dim();")
rep("function startRun() {\n  const id = (CHARS", "function startRun__v9g() {\n  const id = (CHARS")
rep("function drawMenu() {\n  if (SHOP.open)", "function drawMenu__v9g() {\n  if (SHOP.open)")
rep("function onButton(id) {\n  if (id === 'shNone') return;", "function onButton__v9g(id) {\n  if (id === 'shNone') return;")
# the bosses of a chapter come near its end; the land's own event comes before them; no realm, horse ride or Zümrüdüanka
rep("const th = themeAt(z0), L = CR_SLOTS[th]; if (!L) return false;", "const th = themeAt(z0), L = stOn() ? storySlots(th) : CR_SLOTS[th]; if (!L) return false;")
rep("if (BIO.done.has(w) || off < 1700 || off > 2500) return false;", "if (BIO.done.has(w) || (stOn() ? off < 800 || off > 1150 : off < 1700 || off > 2500)) return false;")
rep("function bigPlan(z0, nb) { return bioPlan(z0, nb) || bigPlan__v8d(z0, nb); }", "function bigPlan(z0, nb) { if (stOn()) return bioPlan(z0, nb); return bioPlan(z0, nb) || bigPlan__v8d(z0, nb); }")
# the HUD and the land's card count inside the chapter
rep("drawText(fmtKm(dist), W - 6, 26, 11, 1, 'right', 8);", "drawText(fmtKm(stOn() ? dist - STORY.z0 : dist), W - 6, 26, 11, 1, 'right', 8);", 2)
rep("fxText('BÖLGE ' + WCARD.n,", "fxText((stOn() ? 'BÖLÜM ' : 'BÖLGE ') + WCARD.n,")
# the opening scene is a state of its own
rep("    case 'over': overT += dt; updateEvents(dt, false, true); break;", "    case 'over': overT += dt; updateEvents(dt, false, true); break;\n    case 'story': storyIntroUpdate(dt); break;")
rep("  else if (STATE === 'over') drawOver();", "  else if (STATE === 'over') drawOver();\n  else if (STATE === 'story') drawStoryIntro();")
rep("/* v3 · obstacle fit:", open('scripts/v9g.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p46 ok')
