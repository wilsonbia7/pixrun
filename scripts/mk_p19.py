# v5-1 · revive (test mode: unlimited, default on; otherwise one Kut talisman per revive), the Kut talisman on the road and in the HUD,
# and the danger/help visual languages (red crosshair + growing shadow for the Tepegöz rock and the arrow volley; cyan rising arrows on the
# bounce mushrooms, cyan boost pads, light columns instead of ground rings under power-ups)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
js = open('scripts/v51.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
rep("shards: 0, lit: 0 };", "shards: 0, lit: 0, kut: 0, testRev: true };")
# death → the revive offer
rep("if (dyingT > 1.6) finishRun(); break;", "if (dyingT > 1.3) { if (canRevive()) reviveOffer(); else finishRun(); } break;")
rep("    case 'over': overT += dt; updateEvents(dt, false, true); break;",
    "    case 'over': overT += dt; updateEvents(dt, false, true); break;\n    case 'revive': REV.t += dt; updateEvents(dt, false, true); if (REV.t > REV.D) finishRun(); break;")
rep("  else if (STATE === 'dying') drawDying();", "  else if (STATE === 'dying') drawDying();\n  else if (STATE === 'revive') drawRevive();")
rep("    case 'retry': startRun(); break;", """    case 'retry': startRun(); break;
    case 'revive': doRevive(); break;
    case 'giveup': if (STATE === 'revive') finishRun(); break;
    case 'testrev': SAVE.testRev = !SAVE.testRev; writeSave(); bigText(SAVE.testRev ? 'CANLANMA: TEST (SINIRSIZ)' : 'CANLANMA: KUT', 1.2); break;""")
rep("  else if (STATE === 'pause') { if (k === 'p' ||", "  else if (STATE === 'revive') { if (k === 'Enter' || k === ' ') doRevive(); }\n  else if (STATE === 'pause') { if (k === 'p' ||")
rep("const w = 188, h = 212, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.26);", "const w = 188, h = 238, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.24);")
rep("  chip(x + 14, y + 178, w - 28, 22, 'lit', 'IŞIK: ' + LIT_NAME[SAVE.lit || 0], '', true, 9);",
    "  chip(x + 14, y + 178, w - 28, 22, 'lit', 'IŞIK: ' + LIT_NAME[SAVE.lit || 0], '', true, 9);\n  chip(x + 14, y + 206, w - 28, 22, 'testrev', 'CANLANMA: ' + (SAVE.testRev ? 'TEST' : 'KUT'), '', true, 9);")
rep("deathReason === 'caught' ? 'GLİTCH SENİ YAKALADI'", "deathReason === 'caught' ? 'GÖLGE SENİ YAKALADI'")
# HUD and menu: the talisman count next to the coins
rep("  drawText(fmtInt(coinsRun), 46, 9, 9, 2, 'left', 8);", "  drawText(fmtInt(coinsRun), 46, 9, 9, 2, 'left', 8);\n  { const kx = 46 + textW(fmtInt(coinsRun), 2) + 9; drawKut(kx, 9, 1); drawText(String(SAVE.kut || 0), kx + 10, 10, 11, 1, 'left', 8); }")
rep("  if (SAVE.coins > 0) { ctx.drawImage(SPR.coin[0], Math.round(W / 2 - 30), ly + 87); drawText(fmtInt(SAVE.coins), W / 2 - 16, ly + 88, 9, 1, 'left', 8); }",
    "  if (SAVE.coins > 0) { ctx.drawImage(SPR.coin[0], Math.round(W / 2 - 30), ly + 87); drawText(fmtInt(SAVE.coins), W / 2 - 16, ly + 88, 9, 1, 'left', 8); }\n  if (SAVE.kut > 0) { drawKut(Math.round(W / 2 - 29), ly + 101, 1); drawText(fmtInt(SAVE.kut), W / 2 - 16, ly + 102, 11, 1, 'left', 8); }")
# the talisman on the road: it takes the place of a power-up about once a kilometre
rep("SP.nextPU = z0 + 380;", "SP.nextPU = z0 + 380; SP.nextKut = z0 + 600 + Math.random() * 400;")
rep("  const type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula\n  PUS.push({ lane, z, y: y || 0, type, taken: false, obj: poolGet('pu:' + type, () => puModel(type)) });",
    "  let type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula\n  if (z >= (SP.nextKut ?? 1e9)) { SP.nextKut = z + 900 + Math.random() * 500; type = 'kut'; }\n  PUS.push({ lane, z, y: y || 0, type, taken: false, obj: poolGet('pu:' + type, () => (type === 'kut' ? kutModel() : puModel(type))) });")
rep("{ p.taken = true; activatePU(p.type); puBurst(p); }", "{ p.taken = true; activatePU(p.type, p); puBurst(p); }")
rep("function activatePU(t) {\n", "function activatePU(t, p) {\n  if (t === 'kut') { gainKut(p); return; }\n")
rep("  for (const t of PU_TYPES) tmp.push(poolGet('pu:' + t, () => puModel(t)));", "  for (const t of PU_TYPES) tmp.push(poolGet('pu:' + t, () => puModel(t)));\n  tmp.push(poolGet('pu:kut', kutModel));")
# power-up cubes: a light column under the cube instead of rings on the ground (rings now mean danger)
rep("const hm = new MB(); hm.glow(G.ring, PU_GLOW[type], 0, 0.06, 0, 0.5, 0.5, 0.5, PI / 2, 0, 0).glow(G.ring, PU_GLOW[type], 0, 0.06, 0, 0.32, 0.32, 0.32, PI / 2, 0, 0);",
    "const hm = new MB(); hm.glow(G.cyl8, PU_GLOW[type], 0, 0.3, 0, 0.04, 0.6, 0.04);")
# the Tepegöz rock: red crosshair, arrowheads closing in, a dark shadow that grows while the rock falls
rep("""  const ring = glowObj('tgring', (m) => m.glow(G.ring, 0xff4a1a, 0, 0, 0, 1.05, 1.05, 0.3, PI / 2, 0, 0).glow(G.ring, 0xff8a3a, 0, 0, 0, 0.6, 0.6, 0.3, PI / 2, 0, 0));
  ring.position.y = 0.12; ring.scale.setScalar(1.2); g.add(ring);
  g.userData.rock = rock; g.userData.crater = crater; g.userData.ring = ring; return g;""",
"""  const ring = glowObj('v5:dmark', (m) => dangerMark(m, 1.0)), arrows = glowObj('v5:darrow', (m) => dangerArrows(m, 1.3)), shadow = litObj('v5:dshadow', (m) => m.cyl(16, 0x140a08, 0, 0, 0, 1, 0.01), false);
  shadow.position.y = 0.115; ring.position.y = 0.13; arrows.position.y = 0.14; g.add(shadow, ring, arrows);
  g.userData.rock = rock; g.userData.crater = crater; g.userData.ring = ring; g.userData.arrows = arrows; g.userData.shadow = shadow; return g;""")
rep("    U.ring.visible = a < 64 && !t.land; const k = 1.2 + 0.18 * Math.sin(time * 10); U.ring.scale.set(k, 1, k);",
"""    { const on = a < 64 && !t.land, nr = clamp(1 - a / 44, 0, 1), fe = a > t.aR ? 0 : a > t.aL ? (t.aR - a) / (t.aR - t.aL) : 1;
      U.ring.visible = U.arrows.visible = U.shadow.visible = on;
      if (on) { const p = 1.15 + 0.1 * Math.sin(time * (8 + nr * 16)); U.ring.scale.set(p, 1, p); const ak = 1.2 - 0.5 * nr; U.arrows.scale.set(ak, 1, ak); U.arrows.rotation.y = time * 0.7; const sk = 0.3 + 0.9 * fe * fe; U.shadow.scale.set(sk, 1, sk); } }""")
# the arrow volley: the same red crosshair
rep("    const r = glowObj('volring', (m) => m.glow(G.ring, 0xff5a1a, 0, 0, 0, 1.0, 1.0, 0.35, PI / 2, 0, 0).glow(G.ring, 0xffb04a, 0, 0, 0, 0.55, 0.55, 0.35, PI / 2, 0, 0).gbox(0xff5a1a, 0, 0, 0, 1.6, 0.01, 0.06).gbox(0xff5a1a, 0, 0, 0, 0.06, 0.01, 1.6));",
    "    const r = glowObj('v5:volmark', (m) => { dangerMark(m, 1.0); dangerArrows(m, 1.3); });")
# test hooks
rep("  start: startRun, act: doAction, state: () => STATE,", "  start: startRun, act: doAction, state: () => STATE,\n  revive: () => doRevive(), giveup: () => { if (STATE === 'revive') finishRun(); }, kut: (n) => { if (n != null) SAVE.kut = n; return SAVE.kut; }, testRev: (b) => { if (b != null) SAVE.testRev = !!b; return SAVE.testRev; },")
open(p, 'w').write(s)
print('p19 ok')
