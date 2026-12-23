# V39-2: the hero's run. A cape filled by the wind, more weight in the hips and shoulders, arms that show beside the body.
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p141'); js = open('scripts/v39hero.js', encoding='utf-8').read()
p.swap('cape3Step', js[js.index('function cape3Step'):]); p.rep('function cape3Step(dt, o) {', js[:js.index('function cape3Step')] + 'function cape3Step(dt, o) {')
p.rep("const bob = -0.036 * C(v - 0.24) + 0.009 * C(2 * (v - 0.02))", "const bob = -0.050 * C(v - 0.24) + 0.012 * C(2 * (v - 0.02))")
p.rep("o.sLz = 0.20 - 0.17 * aL; o.sRz = -(0.20 - 0.17 * aR);", "o.sLz = 0.36 - 0.24 * aL; o.sRz = -(0.36 - 0.24 * aR);")
p.rep("o.hipRY = -0.17 * tw; o.torsoY = 0.31 * tw; o.hipRZ = 0.055 * ld; o.torsoZ = -0.070 * ld;", "o.hipRY = -0.22 * tw; o.torsoY = 0.44 * tw; o.hipRZ = 0.095 * ld; o.torsoZ = -0.150 * ld;")
p.rep("R36.mx || 0 : -0.020 * cL", "R36.mx || 0 : -0.046 * cL")
# the kaftan's skirt: gathered up by the run, its back panels thrown up by the heels, so both legs are seen
p.rep("L = ROBE.L * (1 - 0.3 * o.tuck), TT = ROBE.T", "rk = CAPE3.r || 0, L = ROBE.L * (1 - 0.3 * o.tuck) * (1 - 0.30 * rk * clamp((ROBE.L - 0.30) / 0.2, 0, 1)), TT = ROBE.T")
p.rep("o.wind * (0.65 + 0.45 * bf) + fl * o.flut - o.comp", "o.wind * (0.65 + (0.45 + 1.05 * rk) * bf) + fl * o.flut * (1 + 1.4 * rk) - o.comp - rk * bf * 0.24 * Math.max(0, Math.sin(PI * 2 * (R36.u + (wL > 0.5 ? 0.92 : 0.42))))")
p.done()
