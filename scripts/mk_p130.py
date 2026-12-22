#!/usr/bin/env python3
# V36-D · GÖLGE's own body: hooks for scripts/v36golge.js
import io
P = 'work/index.html'
s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p130: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
rep('\nfunction golgeBuild() {', '\nfunction golgeBuild__v35() {'); rep('\nfunction golgeMimic(R) {', '\nfunction golgeMimic__v35(R) {')
# its arms opened inwards like every arm did (z of the two shoulders)
rep("0, lerp(q.sRz, -0.9, ro));", "0, -lerp(q.sRz, -0.9, ro));"); rep("0, lerp(q.sLz, 0.9, ro));", "0, -lerp(q.sLz, 0.9, ro));")
rep('R.shR.rotation.z = -s * 0.3 * k;', 'R.shR.rotation.z = 0.3 * k;'); rep('R.shR.rotation.z = -0.3 * P.wind; }\n    if (R.shL && P.roar)', 'R.shR.rotation.z = 0.3 * P.wind; }\n    if (R.shL && P.roar)')
rep("  build: golgeBuild,\n", "  build: () => golgeBuild(),\n")
rep("{ n: 'OMUZLUK', k: 'plate', at: (R) => R.shR, p: [-0.04, 0.04, 0], r: [0, -PI / 2, 0.3], s: 0.17,", "{ n: 'OMUZLUK', k: 'plate', at: (R) => R.shR, p: [0.150, -0.01, 0], r: [0, PI / 2, -0.12], s: 0.15,")
rep("p: [0.08, 0.35, 0.24], r: [0.1, 0, -0.5], s: 0.42,", "p: [0.03, 0.27, 0.27], r: [0.1, 0, -0.62], s: 0.34,")
N = io.open('scripts/v36golge.js', encoding='utf-8').read()
rep('function init() {\n  loadSave();', N + '\nfunction init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p130 ok')
