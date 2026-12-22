#!/usr/bin/env python3
# V38-B · the interface's bricks in hide, wood and cloth on the art grid (scripts/v38ui.js, pieces: scripts/v38uiart.js)
import sys, re; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p133'); T = open('scripts/v38ui.js', encoding='utf-8').read(); A = open('scripts/v38uiart.js', encoding='utf-8').read()
for m in re.finditer(r'^// @(\S+)\n(.*?)(?=^// @|\Z)', T, re.S | re.M):
    n, b = m.group(1), m.group(2)
    if n == '@add': a, _ = p.span('UK_'); p.t = p.t[:a] + T[:T.index('// @@add')] + A + b.strip('\n') + '\n' + p.t[a:]
    elif n == '@add2': p.add(b)
    else: p.swap(n, b)
p.done()
