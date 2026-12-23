# V39: the run answers (blows, camera, the hero's habits, one column of texts), cape and slide in the air
import sys, re; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p142')
for n in ('stkHit', 'crateBreak', 'smash', 'hpCrash', 'nearMiss', 'onLand', 'takeCoin', 'moveLayer', 'timeScale', 'drawFloats'): p.old(n, 'v39')
# the drawn blows' material is shared by the fight and the run
a, e = p.span('fxBook'); L = p.t[a:e]; i = L.index('new THREE.ShaderMaterial('); d = 0
for j in range(i, len(L)):
    d += L[j] == '('; d -= L[j] == ')'
    if d == 0 and L[j] == ')': break
mat = L[i:j + 1]; p.t = p.t[:a] + 'function bkMat() { return ' + mat + '; }\n' + L[:i] + 'bkMat()' + L[j + 1:] + p.t[e:]
p.add(open('scripts/v39run.js', encoding='utf-8').read())
p.rep("floatText(SEC_NAME[s.t][themeAt(dist)], W / 2, H * 0.22, 0.85, 1.7);", "secSay(SEC_NAME[s.t][themeAt(dist)]);")
p.rep("  updateCamera(dt);\n  { const fv = menuFov() +", "  updateCamera(dt); camLife(dt); rfxTick(Math.min(0.05, dt));\n  { const fv = menuFov() + (RFX.f || 0) - RFX.punch * 5 +")
p.rep("utf('Parmağını kaldırmadan çiz, hareketler bağlanır'", "utf('Parmağını çekme, hareketler bağlansın'")
# the afterimage: beside him when he darts, never a veil over him in the air
p.rep("(sf > 0.55 || dashing || Math.abs(V29.vx) > 3 || PL.air) && !(PL.roll > 0)", "(dashing || Math.abs(V29.vx) > 3) && !PL.air && !(PL.roll > 0)")
p.rep("g.root.position.z -= 0.2; g.t = 0;", "g.root.position.z += 0.12; g.t = 0;"); p.rep("0.26 * (1 - g.t / 0.22)", "0.17 * (1 - g.t / 0.22)")
# the cape in the air and in a slide: thrown up by the fall, streaming flat over a crouch
p.rep("const run = STATE === 'run' && !FG.on && Math.abs(time - R36.at) < 0.1 && !PL.air && !(PL.roll > 0); C.r = lerp(C.r || 0, run ? 1 : 0, Math.min(1, h * 7));",
 "const live = STATE === 'run' && !FG.on, rl = live && PL.roll > 0 && !PL.air, run = live && (Math.abs(time - R36.at) < 0.1 || PL.air || rl); C.r = lerp(C.r || 0, run ? 1 : 0, Math.min(1, h * 7)); C.j = lerp(C.j || 0, live && PL.air ? 1 : 0, Math.min(1, h * 12)); C.q = lerp(C.q || 0, rl ? 1 : 0, Math.min(1, h * 12)); const fall = clamp(-(PL.vy || 0) / 12, -0.6, 1);")
p.rep("const base = lerp(calm, fly, C.r) * (1 - o.tuck) + 0.1 * o.tuck - lean * lerp(0.75, 0.95, C.r);",
 "let base = lerp(calm, fly, C.r) * (1 - o.tuck) + 0.1 * o.tuck - lean * lerp(0.75, 0.95, C.r); base = lerp(base, 0.95 + 0.85 * fall + 0.12 * Math.sin(time * 9), C.j); base = lerp(base, clamp(0.55 + lean * 0.25, 0.22, 0.8) + 0.12 * Math.sin(time * 13), C.q);")
p.done()
