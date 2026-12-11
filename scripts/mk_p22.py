# v6-C · the hero: four characters on one rig (menu selection), more detail, a fuller run cycle and varied moves
# (lane change, air side move, flip, ground roll/slide, super jump, plain jump, pickup reaction, run flourishes) from shuffled bags
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def retire(name):
    rep("function " + name + "(", "function " + name + "__v5(")
for f in ['doAction', 'startFlip', 'onLand', 'activatePU', 'drawMenu', 'onButton']: retire(f)
js = open('scripts/v6c.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
# the pixel font lacks the middle dot and the two-way arrow (both drew as "?")
rep("'=': '00v0v00',", "'=': '00v0v00', '·': '0004000', '↔': '00ava00',")
rep("'TABELALARDA ESKİ BİR HİKÂYE SAKLI'", "'TABELALARDA ESKİ BİR HİKAYE SAKLI'")
rep("testRev: true, fpsCap: 120 };", "testRev: true, fpsCap: 120, char: 0 };")
# build the chosen character
rep("MB_LOD = false; RIG = buildWarrior(); MB_LOD = true; RIG.root.scale.setScalar(RIG_S);", "MB_LOD = false; RIG = buildHero(SAVE.char || 0); MB_LOD = true; RIG.root.scale.setScalar(RIG_S);")
rep("  scene.add(RIG.root); initSplats();", "  scene.add(RIG.root); initSplats(); robeRepaint();")
# poseRig: new locals
rep("  let wind = 0, flare = 0.1, flut = 0.015, lanT = 0;", "  let wind = 0, flare = 0.1, flut = 0.015, lanT = 0, legZ = 0, hipRY = 0, hipRZ = 0;")
# plain jumps and super jumps by form
rep("""    if (up) { hL = 1.05; kL = -1.55; hR = -0.3; kR = -0.65; sL = 1.1; sR = -0.5; eL = 0.7; eR = 0.85; sLz = 0.3; sRz = -0.3; torsoX = -0.18; neckX = 0.12; }
    else { hL = 0.5; kL = -0.7; hR = 0.1; kR = -0.45; sL = 0.45; sR = 0.35; eL = 0.45; eR = 0.5; sLz = 0.85; sRz = -0.85; torsoX = -0.22; neckX = 0.1; }""",
"""    ({ hL, kL, hR, kR, sL, sR, eL, eR, sLz, sRz, torsoX, neckX, torsoY, neckY, legZ } = airPose({ hL, kL, hR, kR, sL, sR, eL, eR, sLz, sRz, torsoX, neckX, torsoY, neckY, legZ }));""")
# the run cycle
rep("""    const s = Math.sin(a), c = Math.cos(a);
    hL = s * 0.9; hR = -s * 0.9;
    kL = -(0.14 + 1.35 * Math.max(0, Math.sin(a + 1.9))); kR = -(0.14 + 1.35 * Math.max(0, Math.sin(a + 1.9 + PI)));
    sL = -s * 0.45; sR = s * 0.45; eL = 0.75 + Math.max(0, -s) * 0.3; eR = 0.75 + Math.max(0, s) * 0.3; sLz = 0.16; sRz = -0.16;
    hipsY = HB - 0.03 + Math.abs(c) * 0.05; torsoX = -0.26; torsoY = s * 0.16; torsoZ = c * 0.04; neckX = 0.22; neckY = -s * 0.07;
    wind = -(0.18 + sf * 0.22); flare = 0.13 + sf * 0.06; flut = 0.03 + 0.04 * sf; lanT = 0.35 * sf + 0.15 + Math.sin(a * 2) * 0.18;""",
"""    ({ hL, hR, kL, kR, sL, sR, eL, eR, sLz, sRz, hipsY, hipRY, hipRZ, torsoX, torsoY, torsoZ, neckX, neckY, wind, flare, flut, lanT } = runPose(a, sf));""")
V = "hipsY, torsoX, torsoY, torsoZ, bodyX, bodyY, hL, hR, kL, kR, sL, sR, eL, eR, sLz, sRz, neckX, neckY, wind, flare, flut, lanT, legZ, hipRY, hipRZ"
# layer 1: lane-change forms, pickup reactions, run flourishes
rep("  // ---- the ground roll: a forward somersault", "  if (!PL.dead) ({ " + V + " } = moveLayer(dt, { " + V + " }, menu));\n  // ---- the ground roll: a forward somersault")
# the roll's form is chosen when it starts (kept while a roll is re-pressed or a turn is still finishing)
rep("  if (rolling && PL.roll > ROLLV.last + 1e-4) ROLLV.end = -PI * 2 * Math.ceil((1.3 * PI - ROLLV.ang) / (PI * 2));",
    "  if (rolling && PL.roll > ROLLV.last + 1e-4) { if (!(ROLLV.last > 0) && ROLLV.ang === ROLLV.end) { MV.roll = bagNext(AV.roll); MV.rollDir = Math.random() < 0.5 ? -1 : 1; } else if (ROLLV.ang !== ROLLV.end) MV.roll = rollSpins() ? MV.roll : 0; ROLLV.end = rollSpins() ? -PI * 2 * Math.ceil((1.3 * PI - ROLLV.ang) / (PI * 2)) : 0; }")
rep("  const onBall = rolling && !PL.air && PL.roll > unfold;", "  const onBall = rolling && !PL.air && PL.roll > unfold && rollSpins();")
rep("  ROLLV.py = lerp(ROLLV.py, onBall ? ROLL_R : FLIP_PIV, damp(onBall ? 30 : 16, dt));",
    "  ROLLV.drop = lerp(ROLLV.drop || 0, rolling && !PL.air && !rollSpins() ? ROLL_DROP[MV.roll] * ROLLV.k : 0, damp(rolling ? 30 : 14, dt));\n  ROLLV.py = lerp(ROLLV.py, onBall ? ROLL_R : FLIP_PIV, damp(onBall ? 30 : 16, dt));")
rep("  const tuck = Math.max(fTuck, ROLLV.k);", "  const tuck = Math.max(fTuck * (flipping ? FLIP_TUCK[MV.flip] || 1 : 1), rollSpins() ? ROLLV.k : 0);")
# layer 2: flip forms, slides, side forms (after the tuck block)
rep("""    wind = T(wind, 0); flare = T(flare, 0.2); flut = T(flut, 0.02);
  }
  const side = PL.sideT >= 0 && !PL.dead && !menu ? PL.sideDir * PI * 2 * smooth(Math.min(1, PL.sideT / SIDE_T)) : 0;""",
"""    wind = T(wind, 0); flare = T(flare, 0.2); flut = T(flut, 0.02);
  }
  if (!PL.dead && !menu) ({ """ + V + """ } = postLayer({ """ + V + """ }, fTuck, flipping, rollSpins() ? 0 : ROLLV.k, rolling));
  const side = PL.sideT >= 0 && !PL.dead && !menu && !(MV.air > 0) ? PL.sideDir * PI * 2 * smooth(Math.min(1, PL.sideT / SIDE_T)) : 0;""")
rep("  Rg.spin.position.y = ROLLV.py; Rg.off.position.set(0, -ROLLV.ox, ", "  Rg.spin.position.y = ROLLV.py; Rg.off.position.set(0, -ROLLV.ox - (ROLLV.drop || 0), ")
rep("  Rg.spin.rotation.set(flipping ? -PL.flip : ROLLV.ang, 0, -side);", "  spinRot(Rg, flipping, side);")
rep("  Rg.hips.position.set(0, hipsY, 0);", "  Rg.hips.position.set(0, hipsY, 0); Rg.hips.rotation.set(0, hipRY, hipRZ);")
rep("  Rg.hpL.rotation.set(hL, 0, 0.04); Rg.hpR.rotation.set(hR, 0, -0.04);", "  Rg.hpL.rotation.set(hL, 0, 0.04 - legZ); Rg.hpR.rotation.set(hR, 0, -0.04 + legZ);")
rep("bowHold(jet && FLY.v === 3);", "bowHold((jet && FLY.v === 3) || sjBow());")
open(p, 'w').write(s)
print('mk_p22 ok')
