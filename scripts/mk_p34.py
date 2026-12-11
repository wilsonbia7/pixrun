# V8-C · enemies that read as enemies (v8c.js): every world opens with its boss (Tepegöz at 0.5 km, the other worlds' creature at
# 0.3 km), red eyes, KAÇ! and a red danger frame; the final strike SON VURUŞ at the end of every chase (a slow moment, a gold mark on
# the weak point, any swipe or tap strikes with the hero's own weapon); the chaser takes each land's shape; small enemies (letter E)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
for f in ['moveLayer(dt, P, menu)', 'timeScale()', 'tgUpdate(dt)', 'doAction(a)', 'tap(x, y)', 'syncGlitch(force)', 'v6Trap(ch, lane, zc, th, side)', 'resetRun()', 'tgPlan(z0, nb)']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v8c(' + args + ' {')
# 1. the order of a world: the boss first, then Zümrüdüanka (0.82-1.6 km), then the realm
rep("if (b + 800 > z) return b + 800; }", "if (b + 500 > z) return b + 500; }")
rep("off >= (w === 0 ? 420 : 260) && off < 760", "off >= 820 && off < 1600")
rep("if (BIG.realmW < w && REALM.ph === 'off' && off >= 1100", "if (BIG.realmW < w && REALM.ph === 'off' && (BIG.ankaW >= w || off >= 1600) && off >= 1100")
# red eyes and the cry to run
rep("gsph(0xffa040, 0, 1.15, 0.94, 0.17).gsph(0xffe0a0, 0, 1.17, 0.98, 0.07)", "gsph(0xff3a1a, 0, 1.15, 0.94, 0.17).gsph(0xffb080, 0, 1.17, 0.98, 0.07)")
rep("if (TG.st === 0) { TG.st = 1; bigText('TEPEGÖZ UYANDI!', 1.8); sfx('roar'); addShake(3); }",
    "if (TG.st === 0) { TG.st = 1; bigText('TEPEGÖZ UYANDI!', 1.8); bigText('KAÇ!', 1.0); dangerPulse(1); sfx('roar'); addShake(3); }")
rep("if (CR.st === 0) { CR.st = 1; bigText(CR.D.intro, 1.8); CR.D.cry(); addShake(3); }",
    "if (CR.st === 0) { CR.st = 1; bigText(CR.D.intro, 1.8); bigText('KAÇ!', 1.0); dangerPulse(1); CR.D.cry(); addShake(3); }")
rep("  drawWorldCard();\n  if (STATE === 'run' || STATE === 'count'", "  drawWorldCard();\n  drawDanger();\n  if (STATE === 'run' || STATE === 'count'")
# 2. the end of a chase opens the final strike (the outro and its points move to a miss); the stretch after it stays clear of trains
rep("if (!TG.end && dist > TG.zF + 9) { TG.end = true; bigText('TEPEGÖZ GERİDE KALDI!', 1.8); sfx('roar'); const pts = 2000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.4); }",
    "if (!TG.end && dist > TG.zF + 9) { TG.end = true; finOpen('tg'); }")
rep("if (!CR.end && dist > CR.zF - 1.5 * CR.U) { CR.end = true; bigText(CR.D.outro, 1.8); CR.D.cry(); const pts = 2000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.4); }",
    "if (!CR.end && dist > CR.zF - 1.5 * CR.U) { CR.end = true; finOpen('cr'); }")
rep("const fin = (second ? 26.5 : 20.5) * U, len = fin + 5 * U;", "const fin = (second ? 26.5 : 20.5) * U, len = fin + 6 * U;")
rep("crFill(TG.zF + 12 + 0.8 * U, TG.zB", "crFill(TG.zF + 12 + 2.4 * U, TG.zB")
rep("fin = (last + 2.5) * U, len = fin + 4 * U;", "fin = (last + 2.5) * U, len = fin + 5 * U;")
rep("crFill(CR.zA + (last + 1.8) * U", "crFill(CR.zA + (last + 3.2) * U")
# 3. the chaser's name follows its land
rep("bigText('GÖLGE PEŞİNDE!', 1.0);", "bigText(chaserName() + ' PEŞİNDE!', 1.0);")
rep("drawText('GÖLGE YAKIN'", "drawText(chaserName() + ' YAKIN'", 2)
rep("'GÖLGE SENİ YAKALADI'", "chaserName() + ' SENİ YAKALADI'", 2)
# an old bug: frameDt was declared but never set, so the real-time timers that read it (the skills page, the book, the danger frame,
# the final strike) ran at 1/60 s per frame, twice too fast on a 120 Hz screen
rep("function update(dt) {\n  FR = clamp(dt * 60, 0.05, 3);", "function update(dt) {\n  frameDt = dt; FR = clamp(dt * 60, 0.05, 3);")
# 4. small enemies: the letter E is placed by v6Trap, counts as a wall for the pattern checks, never framed by a train
rep("if ('GYWw'.includes(ch)", "if ('GYWwE'.includes(ch)")
rep("const WALLISH = 'GBX';", "const WALLISH = 'GBXE';")
rep("if (p.length < 4 || p.some((r) => /[WwO]/.test(r)", "if (p.length < 4 || p.some((r) => /[WwOE]/.test(r)")
rep("/* v3 · obstacle fit:", open('scripts/v8c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p34 ok')
