#!/usr/bin/env python3
# V38-A · the arcade letters: Press Start 2P for names, buttons and big numbers, Jersey 10 for what is read (art/v38/uifont.py)
import sys, re, json; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p132'); F = json.load(open('art/v38/ui_fonts.json'))
for n, k in (('PxT', 'T'), ('PxB', 'B')):
    p.t, c = re.subn(r"(@font-face\{font-family:'%s';font-display:block;src:url\(data:font/woff2;base64,)[^)]*" % n, lambda m: m.group(1) + F[k], p.t); assert c == 1
p.t, c = re.subn(r"\n@font-face\{font-family:'PxS'[^\n]*", '', p.t); assert c == 1
p.rep("UFS = '\"PxS\", system-ui, sans-serif'", "UFS = UFB"); p.rep("for (const f of ['PxT', 'PxB', 'PxS'])", "for (const f of ['PxT', 'PxB'])")
T = open('scripts/v38text.js', encoding='utf-8').read()
for m in re.finditer(r'^// @(\S+)\n(.*?)(?=^// @|\Z)', T, re.S | re.M): p.swap(m.group(1), m.group(2))
p.done()
