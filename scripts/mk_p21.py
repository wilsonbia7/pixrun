# v6-B · power-ups of the steppe (lodestone, round shield, two white doves instead of the jetpack, eagle feather), a fair
# rotation bag every ~25-30 s, themed pickup bursts and hero effects, five blended flight poses, helpers without arrows
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def retire(name):
    rep("function " + name + "(", "function " + name + "__v5(")
for f in ['puModel', 'randomPU', 'puBurst', 'usePU']: retire(f)
js = open('scripts/v6b.js').read()
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
# rotation pace
rep("SP.nextPU = gz + speedFor(gz) * rnd(45, 60);", "SP.nextPU = gz + speedFor(gz) * rnd(24, 32);")
rep("if (z - (SP.lastPU ?? -1e9) < speedFor(z) * 38)", "if (z - (SP.lastPU ?? -1e9) < speedFor(z) * 18)")
rep("SP.nextPU = z0 + 380;", "SP.nextPU = z0 + 240;")
# the hero: flight poses instead of the jetpack crouch; no pack, flames, bubble or horseshoe magnet
rep("""  } else if (hasPU('jetpack')) {
    const f = Math.sin(time * 3);
    hL = -0.25 + f * 0.06; hR = -0.15 - f * 0.06; kL = -0.8; kR = -0.55; sL = 0.4; sR = 0.4; eL = 1.0; eR = 1.0; sLz = 0.45; sRz = -0.45; torsoX = -0.4; bodyX = -0.1;
    wind = -0.7; flare = 0.3; flut = 0.07;
  } else if (PL.air) {""", """  } else if (hasPU('jetpack')) {
    const P = flyPose(dt);
    ({ hL, hR, kL, kR, sL, sR, eL, eR, sLz, sRz, torsoX, torsoY, torsoZ, bodyX, neckX, neckY, wind, flare, flut, lanT } = P);
  } else if (PL.air) {""")
rep("  Rg.pack.visible = jet; Rg.flames.visible = jet; if (jet) Rg.flames.scale.set(1, 0.7 + Math.random() * 0.6, 1);", "  Rg.pack.visible = false; Rg.flames.visible = false; bowHold(jet && FLY.v === 3);")
rep("  Rg.shield.visible = hasPU('shield') && !PL.dead && !menu;", "  Rg.shield.visible = false;")
rep("  Rg.magnet.visible = hasPU('magnet') && !PL.dead && !menu;", "  Rg.magnet.visible = false;")
rep("  scarfStep(dt);\n  slimeFx(dt);", "  scarfStep(dt);\n  slimeFx(dt);\n  puHeroFx(dt);")
# no more rocket fire under the hero (the doves drop a feather now and then, in puHeroFx)
s2 = re.sub(r"  if \(hasPU\('jetpack'\)\) for \(let i = 0; i < 2; i\+\+\) if \(Math\.random\(\) < FR\) addPart\([^\n]*?\);\n  else if \(!PL\.air && PL\.roll > 0", "  if (hasPU('jetpack')) { }\n  else if (!PL.air && PL.roll > 0", s, count=1)
assert s2 != s; s = s2
rep("  syncTiles(); syncProps(); syncEntities(); poseRig(dt);", "  syncTiles(); syncProps(); syncEntities(); puAnim(dt); poseRig(dt);")
# prewarm the new models
rep("  tmp.push(poolGet('pu:kut', kutModel));", "  tmp.push(poolGet('pu:kut', kutModel));\n  doveMesh(1);")
open(p, 'w').write(s)
print('mk_p21 ok')
