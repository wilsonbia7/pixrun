#!/usr/bin/env python3
# V38-C · the start: cliff, giant, pixel hero (scripts/v38home.js; sheets: v38menuart.js, v38heroart.js). The camp of V37 leaves the page
import sys, re; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p134'); rd = lambda n: open('scripts/' + n, encoding='utf-8').read(); J = rd('v38home.js')
# the V37 scene goes whole: from its heading to the drawings of AYARLAR that follow it
a = p.t.index("/* ===== V37 · the menu's place"); b = p.t.index('// ---- pictures of AYARLAR', a); old = p.t[a:b]; p.t = p.t[:a] + p.t[b:]
m = re.search(r'\nconst OBAP = \{[^\n]*\n  n:[^\n]*\n  f:[^\n]*', p.t); assert m; p.t = p.t[:m.start()] + p.t[m.end():]
for n in re.findall(r'^(?:function|const) (\w+)', J, re.M):   # what the page has under the same name makes room
    if re.search(r'\n(?:function %s\(|const %s = )' % (n, n), p.t): a, e = p.span(n); p.t = p.t[:a] + p.t[e:].lstrip('\n')
p.rep("sunL.color.setHex", "sunL.color.setHex", p.t.count("sunL.color.setHex"))
p.add(rd('v38menuart.js') + rd('v38heroart.js') + J)
# another hero steps forward: his name is said for a moment
p.rep("if (STATE === 'menu') switchChar((SAVE.char || 0) + (id === 'chPrev' ? -1 : 1)); return; }", "if (STATE === 'menu') { switchChar((SAVE.char || 0) + (id === 'chPrev' ? -1 : 1)); HOME.nmT = 2.6; } return; }")
p.done()
