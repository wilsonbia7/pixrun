#!/usr/bin/env python3
# V37-A · the menu's place: the camp at night behind the hero (scripts/v37oba.js pictures, scripts/v37home.js)
import io
P = 'work/index.html'
s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p131: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
for f in ('skyPaint()', 'renderFrame()', 'updateCamera(dt)', 'updateLighting()', 'menuFov()'): n, r = f.split('('); rep('\nfunction ' + f + ' {', '\nfunction ' + n + '__h36(' + r + ' {')
rep("o.lanT = Math.sin(time * 1.3) * 0.08; o.bodyY = -0.42;", "o.lanT = Math.sin(time * 1.3) * 0.08; o.bodyY = -0.42; if (homeOn()) { const P = HMC.pose; o.bodyY = HMC.face; o.torsoY += P.torsoY; o.neckY = o.neckY * 0.7 + P.neckY; o.sL = P.sL + 0.02 * br; o.sLz = P.sLz + 0.01 * br; o.eL = P.eL + 0.02 * br; o.sR = P.sR + 0.02 * br; o.sRz = P.sRz - 0.012 * br; o.eR = P.eR; o.hipsY -= 0.004; }")
rep("R.hpL.rotation.z = -0.035 + q; R.hpR.rotation.z = 0.035 + q;", "const sp = homeOn() ? HMC.st : 0.035; R.hpL.rotation.z = -sp + q; R.hpR.rotation.z = sp + q;")
rep("tx = menu ? PL.x - 0.95 :", "tx = menu ? PL.x - (homeOn() ? 0.60 : 0.95) :")
N = io.open('scripts/v37oba.js', encoding='utf-8').read() + io.open('scripts/v37home.js', encoding='utf-8').read()
rep('function init() {\n  loadSave();', N + '\nfunction init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p131 ok')
