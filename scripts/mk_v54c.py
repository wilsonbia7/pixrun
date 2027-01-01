"""V54-3 · bosses: the ground changes with his temper, attacks tied in pairs, broken pieces worth a rare material, an ending for each"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v54c'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
p.rep("if (B.D.phase) B.D.phase(B.ph); yield 0.9;", "if (B.D.phase) B.D.phase(B.ph); ac54Open(B.ph); yield 1.15;")
p.rep("if (!ARN.auto) matAdd(Math.random() < 0.6 ? 0 : 1, 1);\n", "{ const q = inA(v.x + vx, v.z + vz, 12); ptGift54(q[0], q[1], d.k, ws); }\n")
lay(p, rd('v54meydan.js')); lay(p, rd('v54bitis.js'))
p.done()
