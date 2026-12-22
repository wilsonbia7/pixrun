#!/usr/bin/env python3
# V36-B · the run from the feet up (scripts/v36run.js), the arms' outward swing the right way round, a calmer cadence
import io
P = 'work/index.html'
s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p129: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
rep('\nfunction runPose__v30(a, sf) {', '\nfunction runPose__v32(a, sf) {')
rep('\nfunction poseRig(dt) {', '\nfunction poseRig__v36(dt) {')
rep('\nfunction buildHero(ci) {', '\nfunction buildHero__v36(ci) {')
# every pose is written with + = away from the body on the left, - = away on the right; the joint turns the other way, so the arms went into the chest
rep('  Rg.shL.rotation.set(sL, 0, sLz); Rg.shR.rotation.set(sR, 0, sRz);', '  Rg.shL.rotation.set(sL, 0, -sLz); Rg.shR.rotation.set(sR, 0, -sRz);')
rep('  PL.anim += dt * (6.6 + speed * 0.29);', '  PL.anim += dt * (6.3 + speed * 0.22);')
rep("const GH_LIMBS = ['body', 'hips', 'torso', 'neck', 'hpL', 'hpR', 'knL', 'knR',", "const GH_LIMBS = ['body', 'hips', 'torso', 'neck', 'hpL', 'hpR', 'knL', 'knR', 'ftL', 'ftR',")
# the skirt rides over the calf that folds up behind and over the shin that reaches in front, not only over the thighs
rep("  ROBE.lv += ((clamp(o.lat, -0.45, 0.45) - ROBE.lx) * 90", "  const LG = [[o.hL, RIG.knL.rotation.x], [o.hR, RIG.knR.rotation.x]].map(([a, k]) => { const f = 0.33 * Math.sin(a) + 0.29 * Math.sin(a + k), d = 0.33 * Math.cos(a) + 0.29 * Math.cos(a + k); return [f, d, smooth(clamp((ROBE.L + 0.13 - d) / 0.13, 0, 1)) * (1 - o.tuck)]; });\n  ROBE.lv += ((clamp(o.lat, -0.45, 0.45) - ROBE.lx) * 90")
rep("const flo = hS > 0.12", "const flo0 = hS > 0.12")
rep("cei = hS < -0.12 ? -bf * need(-hS) : 9;", "cei0 = hS < -0.12 ? -bf * need(-hS) : 9, lf = lerp(LG[1][0], LG[0][0], wL), ld = lerp(LG[1][1], LG[0][1], wL), lw = lerp(LG[1][2], LG[0][2], wL), cei = lf < 0.03 && lw > 0 ? Math.min(cei0, -Math.pow(bf, 0.35) * Math.atan2(0.05 - lf, ld + 0.05) * lw) : cei0, flo = lf > 0.16 && lw > 0 ? Math.max(flo0, Math.pow(ff, 0.35) * Math.atan2(lf - 0.04, ld + 0.05) * lw) : flo0;")
# the sash waves like cloth in the wind instead of lying flat on it
rep("lift = run ? 5.2 : menu ? 1.2 : 0;", "lift = run ? 3.9 : menu ? 1.2 : 0;")
rep("(Math.sin(time * 9 - i * 0.6 + ti * 1.3) * 0.75 + Math.sin(time * 19 + i * 1.3) * 0.25) * sf * 7 * fl;", "(Math.sin(time * 8.5 - i * 0.85 + ti * 1.3) * 0.85 + Math.sin(time * 17 + i * 1.3) * 0.15) * sf * (run ? 24 : 7) * fl;")
rep("const tw = Math.sin(time * 7 + i * 0.45 + ti * 1.7) * 0.55 * sf * (i / n)", "const tw = (run ? 0.85 : 0.25) * (i / n) * (ti ? -1 : 1) + Math.sin(time * 7 - i * 0.6 + ti * 1.7) * 0.55 * sf * (i / n)")
# standing in the menu: the weight on one leg and slowly over to the other, both boots on the ground
a = s.index("    const br = Math.sin(time * 1.9);\n    hipsY = HB - 0.01"); b = s.index("  } else if (PL.dead && deathReason === 'crash') {", a)
s = s[:a] + "    ({ hL, hR, kL, kR, sL, sR, eL, eR, sLz, sRz, hipsY, hipRY, hipRZ, torsoX, torsoY, torsoZ, neckX, neckY, wind, flare, flut, lanT, bodyY } = menuPose36());\n" + s[b:]
N = io.open('scripts/v36run.js', encoding='utf-8').read()
rep('function init() {\n  loadSave();', N + '\nfunction init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p129 ok')
