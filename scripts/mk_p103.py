#!/usr/bin/env python3
# V33: every small obstacle is a breakable that drops material
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("if ((o.kind === 'crate' || o.kind === 'corecrate') && (PL.roll > 0 || DASH.t > 0 || (PL.air && PL.vy < 0))) { crateBreak(o, true); continue; } hit = 'stumble'; }", "if (isBrk(o)) { crateBreak(o, true); continue; } hit = 'stumble'; }")
rep("if (o.kind === 'crate' || o.kind === 'corecrate') crateBreak(o, false); else if (o.kind === 'beartrap')", "if (o.kind === 'beartrap')")
rep("const coinCrate = (o) => o.kind === 'crate' || o.kind === 'corecrate';", "const coinCrate = (o) => isBrk(o);")
i = s.index("function crateBreak(o, reward) {"); j = s.index("// link the blue mushrooms of one pattern"); s = s[:i] + s[j:]
rep("// (small calibration", "// (small calibration", 0) if False else None
a = "function calibrateObs() {"; rep(a, open(os.path.join(HERE, 'v33brk.js'), encoding='utf-8').read() + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p103 ok')
