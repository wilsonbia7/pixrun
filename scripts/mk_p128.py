#!/usr/bin/env python3
# V36-C · hero gear from Blender: the hooks for scripts/v36gear.js
import io, os
P = 'work/index.html'
s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p128: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
for f, a in (('hdFace', '(m, o)'), ('faceParts', '(m, o)'), ('clothTorso', '(m, c, cD, o)'), ('waist', '(m, c, o)'), ('meHelmet', '(m, r)'), ('meArmour', '(m, r)'), ('meCape', '(m, r)'), ('buildMe', '(R, cfg, gear, o)'), ('heroDetail', '(R)'), ('restyle', '(R, o)')):
    rep('\nfunction %s%s {' % (f, a), '\nfunction %s__v35%s {' % (f, a))
rep("  if (ch.armour !== false) heroDetail(R);\n  ch.dress(R);\n", "  if (ch.armour !== false) heroDetail(R);\n  hbDress(ch, R);\n")
rep("function buildHero__v12a(ci) { const k = hzStart(", "function buildHero__v12a(ci) { HBC.id = (CHARS[ci] || CHARS[0]).id; const k = hzStart(")
N = io.open('scripts/v36gear.js', encoding='utf-8').read().replace('/*HBP*/{}', io.open('art/out/gear.json', encoding='utf-8').read())
rep('function init() {\n  loadSave();', N + '\nfunction init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p128 ok')
