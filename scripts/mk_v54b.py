"""V54-2 · the road goes in waves: warm-up, rise, peak, breath (scripts/v54tempo.js)"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v54b'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
p.rep("v * SEC_GAP[sec.t] * (tier >= 2 ? 0.92 : 1)) + rnd(0, 3);", "v * SEC_GAP[sec.t] * (tier >= 2 ? 0.92 : 1) * gap54(z0)) + rnd(0, 3);")
# the ground of the forest keeps its old order
p.rep("const s = secAt(z0 + ZONE_LEN / 2);", "const s = secAt__v53(z0 + ZONE_LEN / 2);")
p.rep("if (s.t !== 'warm' && z0 < s.a + 60", "if (s.t !== 'warm' && !s.ph && z0 < s.a + 60")
p.rep("    let rows = null, mirror = false;\n    const cp = colPattern(z0);", "    if (sec.ph === 'nefes') { rest54(sec, z0, nb); continue; }\n    let rows = null, mirror = false;\n    const cp = colPattern(z0);")
# a piece of road ends with its phase: what is too long for what is left of it is not taken
p.rep("if (!conflicts(c, z0, m)) { rows = c; mirror = m; break; } }\n    // a rhythm chunk", "if (fit54(c, sec, room, RR) && !conflicts(c, z0, m)) { rows = c; mirror = m; break; } }\n    if (!rows && sec.ph && room < 34) { SP.cursor = z0 + Math.max(6, room); if (room > 10) coinLine(z0 + 2, room - 4); SP.rhyEnd = null; SP.rhyAt = null; continue; }\n    // a rhythm chunk")
p.rep("const lndU = (w) => Math.max(15, speedFor(", "const lndU = (w) => Math.max(15, road54(")
p.rep("(yardEnd(z0, nb) - z0) / RR > 28", "(yard54(z0, nb, sec) - z0) / RR > 28"); p.rep("Math.floor((yardEnd(z0, nb) - z0) / RR)", "Math.floor((yard54(z0, nb, sec) - z0) / RR)")
# the edges of the picture hurry a little more at the peak
p.rep("clamp(0.35 + sf * 0.65 + (dashing ? 0.4 : 0), 0, 1)", "clamp(0.35 + sf * 0.65 + (dashing ? 0.4 : 0) + 0.3 * (TMP.k - 0.3), 0, 1)")
lay(p, rd('v54tempo.js'))
p.done()
