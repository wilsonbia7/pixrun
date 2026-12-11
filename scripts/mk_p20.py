# v6-A · the screen's own frame rate (120 fps on 120 Hz phones, optional 60 cap), per-frame random effects scaled to 60 fps,
# a HUD in three columns that never meet, big texts in free bands, floating texts that never stack on each other
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
js = open('scripts/v6a.js').read()
def retire(name):   # the script is one strict function: an override needs the old declaration renamed
    rep("function " + name + "(", "function " + name + "__v5(")
for f in ['autoQuality', 'drawFps', 'drawShardHud', 'drawHUD', 'drawBig', 'floatText', 'drawFloats']: retire(f)
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
rep("kut: 0, testRev: true };", "kut: 0, testRev: true, fpsCap: 120 };")
# the loop: no more dropping every other frame (unless the player capped it at 60); sample the screen rate
rep("  if (rawAvg < 10.5) { skipOdd = !skipOdd; if (skipOdd && lastTs) return; }",
    "  if (lastTs) hzSample(ts - lastTs);\n  if (SAVE.fpsCap === 60 && rawAvg < 10.5) { skipOdd = !skipOdd; if (skipOdd && lastTs) return; }")
rep("function update(dt) {\n  time += dt;", "function update(dt) {\n  FR = clamp(dt * 60, 0.05, 3);\n  time += dt;")
# "a chance per frame" effects → a chance per 1/60 s
n0 = len(re.findall(r"Math\.random\(\) < ([^;()]+?)\) addPart", s))
s = re.sub(r"Math\.random\(\) < ([^;()]+?)\) addPart", r"Math.random() < (\1) * FR) addPart", s)
assert n0 >= 12, n0
rep("for (let i = 0; i < 2; i++) addPart(PL.x + pick([-0.1, 0.1])", "for (let i = 0; i < 2; i++) if (Math.random() < FR) addPart(PL.x + pick([-0.1, 0.1])")
rep("{ for (let i = 0; i < 2; i++) addPart(PL.x + rnd(-0.45, 0.45)", "{ for (let i = 0; i < 2; i++) if (Math.random() < FR) addPart(PL.x + rnd(-0.45, 0.45)")
# pause menu: frame-rate cap chip
rep("const w = 188, h = 238, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.24);", "const w = 188, h = 266, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.2);")
rep("  chip(x + 14, y + 206, w - 28, 22, 'testrev', 'CANLANMA: ' + (SAVE.testRev ? 'TEST' : 'KUT'), '', true, 9);",
    "  chip(x + 14, y + 206, w - 28, 22, 'testrev', 'CANLANMA: ' + (SAVE.testRev ? 'TEST' : 'KUT'), '', true, 9);\n  chip(x + 14, y + 234, w - 28, 22, 'fpscap', 'KARE HIZI: ' + (SAVE.fpsCap === 60 ? '60' : 'EKRAN (' + fpsTarget() + ')'), '', true, 9);")
rep("    case 'fps': SAVE.fps = !SAVE.fps; writeSave(); break;", "    case 'fps': SAVE.fps = !SAVE.fps; writeSave(); break;\n    case 'fpscap': SAVE.fpsCap = SAVE.fpsCap === 60 ? 120 : 60; writeSave(); qSlow = 0; qFast = 0; break;")
open(p, 'w').write(s)
print('mk_p20 ok, scaled', n0)
