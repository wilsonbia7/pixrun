#!/usr/bin/env python3
# V38-D · heroes of true proportion: a smaller head on a taller body (all boxes of the game stay as they were)
import sys; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p136')
p.rep('const RIG_S = 1;', 'const RIG_S = 1.065, HEAD_S = 0.80;   // (V38) seven heads tall')
p.rep('function buildHero(ci) { const R = buildHero__v36(ci); footSplit(R); return R; }', 'function buildHero(ci) { const R = buildHero__v36(ci); footSplit(R); if (R.head) R.head.scale.multiplyScalar(HEAD_S); return R; }')
p.done()
