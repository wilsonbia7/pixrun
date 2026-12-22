#!/usr/bin/env python3
# V34-A · heroes: brightness baked in Blender (art/heroes.py) laid over any outfit, and welded geometry
import io, base64, os
F = 'work/index.html'
s = io.open(F, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p120: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
b = '' if os.environ.get('NOHZB') or not os.path.exists('art/out/heroes.bin') else base64.b64encode(open('art/out/heroes.bin', 'rb').read()).decode()
rep('function cached(key, fn) { return', io.open('scripts/v34hero.js', encoding='utf-8').read().replace('/*HZB*/', b) + '\nfunction cached(key, fn) { return')
rep('let R; try { R = buildHero__v12a(ci); } finally { EQW.hide = false; }', 'let R; try { R = buildHero__v12a(ci); } finally { EQW.hide = false; }\n  if (!MB_LOD) heroBake(R.root, (CHARS[ci] || CHARS[0]).id);')
# the sculpted limbs stand in while a hero is built
rep('function buildHero__v12a(ci) {', 'function buildHero__v12a(ci) { const k = hzStart(ci >= CHARS.length - 1 && /^yol_/.test((CHARS[ci] || CHARS[0]).id)); try { return buildHero__v33a(ci); } finally { HZL.on = k.on; HZL.hem = k.hem; } }\nfunction buildHero__v33a(ci) {')
rep('function plainShin(m, k, o) {', 'function plainShin(m, k, o) { const s = HZL.sh; HZL.sh = k; HZL.ft = 0; try { return plainShin__v33(m, k, o); } finally { HZL.sh = s; } }\nfunction plainShin__v33(m, k, o) {')
rep('function clothTorso(m, c, cD, o) {', 'function clothTorso(m, c, cD, o) { if (HZL.on && !MB_LOD && typeof c === \'number\') { hzPut(m, hzSkin(c) ? \'chest_s\' : \'chest_c\', c, 0, 0, 0, 1, 1, 1, true); return; } return clothTorso__v33(m, c, cD, o); }\nfunction clothTorso__v33(m, c, cD, o) {')
rep('function torsoRing(m, c, y, h, k) {', 'function torsoRing(m, c, y, h, k) { if (HZL.on) k = (k || 1.03) + 0.025;')
# an outfit's colours: the fingers follow the palm (their darker tint used to be read as cloth)
rep('function hdFist(m, c, s) {', 'function hdFist(m, c, s) { const r = RECOL; if (r) c = r(c); RECOL = null; try { hdFist__v33(m, c, s); } finally { RECOL = r; } }\nfunction hdFist__v33(m, c, s) {')
io.open(F, 'w', encoding='utf-8').write(s)
print('mk_p120 ok', len(b) // 1024, 'KB')
