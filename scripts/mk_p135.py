#!/usr/bin/env python3
# V38-D · the pages were painted for a blue night; their dark blues become dusk plum and their pale blues parchment, tone for tone
import sys, re, colorsys; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p135'); n = 0
def warm(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if not (.58 < h < .735) or s < .12 or (s > .5 and .25 < l < .75) or l > .86: return None
    h, s = (.945, min(.34, s * .62)) if l < .34 else (.075, min(.34, s * .8)); return [round(v * 255) for v in colorsys.hls_to_rgb(h, l, s)]
def hx(m):
    global n; q = warm(*[int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4)]); n += bool(q); return "'#%02x%02x%02x'" % tuple(q) if q else m.group(0)
def rg(m):
    global n; q = warm(*map(int, m.groups())); n += bool(q); return 'rgba(%d,%d,%d,' % tuple(q) if q else m.group(0)
for A, B in (('/* ===== V37 · the interface\'s bricks', '\nlet COINP = null;'), ('/* ===== V33 · ARAYÜZ', "/* ===== V33 · the road's last pieces"), ('/* ===== V35 · the pages', '/* ===== V35 · boss fights, deeper')):
    a = p.t.index(A); b = p.t.index(B, a); q = p.t[a:b]; q = '\n'.join(l if l.startswith(('const TX38', 'const SKN38')) else re.sub(r'rgba\((\d+), ?(\d+), ?(\d+), ?', rg, re.sub(r"'#([0-9a-f]{6})'", hx, l)) for l in q.split('\n')); p.t = p.t[:a] + q + p.t[b:]
# room for the taller letters
p.rep("const a = foot ? 13 : 0, nm", "const a = foot ? 15 : 0, nm"); p.rep("st = rh < 46 ? 12.5 : 14, y1 = iy - (L.length * st + 8) / 2;", "st = rh < 46 ? 12.5 : 15, y1 = iy - (L.length * st + 9.5) / 2;")
p.rep('Savunmayı çok kırar', 'Savunmayı\\u00a0çok\\u00a0kırar')
print(n, 'colours'); p.done()
