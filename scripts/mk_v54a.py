"""V54-1 · the hero moves like a strong warrior (scripts/v54hareket.js)"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v54a'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
# the pose of the run may set the legs apart
p.rep('wind, flare, flut, lanT } = runPose(a, sf));', 'wind, flare, flut, lanT, legZ = 0 } = runPose(a, sf));')
p.rep('Rg.hpL.rotation.set(hL, 0, 0.04 - legZ); Rg.hpR.rotation.set(hR, 0, -0.04 + legZ);', "Rg.hpL.rotation.set(hL, -y54('L'), 0.04 - legZ - z54('L')); Rg.hpR.rotation.set(hR, y54('R'), -0.04 + legZ + z54('R'));")
# one slide, to either side; no rolling
p.rep('{ MV.roll = bagNext(AV.roll); MV.rollDir = Math.random() < 0.5 ? -1 : 1; }', '{ MV.roll = 3; MV.rollDir = Math.random() < 0.5 ? -1 : 1; }')
# a side step has four forms; the hop on both feet is gone
p.rep('MV.lane = bagNext(AV.lane); MV.laneT = 0;', 'MV.lane = [0, 1, 3, 4][bagNext(AV.lane)]; MV.laneT = 0;')
p.rep('const AV = { lane: mkBag(5)', 'const AV = { lane: mkBag(4)')
p.rep("T('torsoZ', -d * 0.28); if (d > 0) { T('hL', 0.55); T('kL', -0.9); } else { T('hR', 0.55); T('kR', -0.9); }", "T('torsoZ', -d * 0.30); T('hipsY', P.hipsY - 0.06); T('legZ', 0.34); if (d > 0) { T('hL', -0.30); T('kL', -0.12); T('hR', 0.85); T('kR', -1.1); } else { T('hR', -0.30); T('kR', -0.12); T('hL', 0.85); T('kL', -1.1); }")
p.rep("T('torsoX', P.torsoX - 0.12); T('legZ', 0.2);", "T('torsoX', P.torsoX - 0.12); T('legZ', 0.36);")
# the coat is gathered over the thighs while he moves
p.rep('(1 - 0.30 * rk * clamp((ROBE.L - 0.30) / 0.2, 0, 1))', 'lerp(1, Math.min(1, Math.max(0.52, 0.21 / ROBE.L)), W54.hem = lerp(W54.hem, STATE === "run" && !PL.dead ? (FG.on ? 0.55 * FH.mv : 1) : 0, Math.min(1, dt * 7)))')
# a landing with weight: deeper, longer, the arms thrown out
p.rep('if (V29.landT < 0.26) {', 'if (V29.landT < 0.36) {'); p.rep('1 - smooth(clamp((t - 0.045) / 0.2, 0, 1))) * V29.landK;', '1 - smooth(clamp((t - 0.085) / 0.26, 0, 1))) * V29.landK;')
p.rep('P.hipsY -= 0.11 * w; P.hL += 0.5 * w; P.hR += 0.5 * w; P.kL -= 1.0 * w; P.kR -= 1.0 * w;', 'P.hipsY -= 0.20 * w; P.hL = lerp(P.hL, P.hL * 0.5 + 0.92, w); P.hR = lerp(P.hR, P.hR * 0.5 + 0.72, w); P.kL = lerp(P.kL, P.kL * 0.35 - 1.35, w); P.kR = lerp(P.kR, P.kR * 0.35 - 1.35, w); P.legZ = lerp(P.legZ || 0, 0.30, w);')
p.rep('P.torsoX -= 0.24 * w; P.neckX += 0.18 * w; P.sLz += 0.4 * w; P.sRz -= 0.4 * w;', 'P.torsoX -= 0.30 * w; P.neckX += 0.24 * w; P.sLz += 0.45 * w; P.sRz -= 0.45 * w;')
lay(p, rd('v54hareket.js'))
p.done()
