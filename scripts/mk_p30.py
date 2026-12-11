# v7-C · two planned big events in every world: the Zümrüdüanka carries the hero on her back; Kırat, the grey steppe horse, and a ride
# through fences and wagons (v7c.js)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
for f in ['tgPlan(z0, nb)', 'postLayer(P, fTuck, flipping, slideK, rolling)', 'dovesStep(dt)', 'startFlip(T)', 'doAction(a)', 'updatePowerups(dt)',
          'resetSpawner(z0)', 'addPU(lane, z, y)', 'puSpotY(l, z)']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v7c(' + args + ' {')
rep("bowHold((jet && FLY.v === 3) || sjBow());", "bowHold((jet && FLY.v === 3) || sjBow() || rideBow());")
rep("camLift = lerp(camLift, hasPU('jetpack') ? PL.y * 0.88 : Math.max(PL.ground, PL.y * 0.7) * 0.78, damp(",
    "camLift = lerp(camLift, (hasPU('jetpack') ? PL.y * 0.88 : Math.max(PL.ground, PL.y * 0.7) * 0.78) + rideLift(), damp(")
rep("    die(hit === 'fall' ? 'fall' : 'crash', o);", "    if (horseSave(hit)) continue;\n    die(hit === 'fall' ? 'fall' : 'crash', o);")
rep("    die('caught'); return;", "    if (horseSave('caught')) return;\n    die('caught'); return;")
rep("  headL.position.set(PL.x, PL.y + 1.5, -0.25);", "  headL.position.set(PL.x, PL.y + 1.5 + rideLamp() * 0.5, -0.25 - rideLamp() * 1.5);")
rep("/* v3 · obstacle fit:", open('scripts/v7c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p30 ok')
