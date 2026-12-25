# V42 sample: Harabe Ormanı at the best quality. PAGE=<copy of work/index.html> python3 scripts/mk_v42a.py. Not part of the released chain.
import sys, os, re, json, base64; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_v42a', dead=True); W = 'art/v42/w/'; b = lambda f: base64.b64encode(open(W + f, 'rb').read()).decode()
# ---- the grid: the world on 540 columns; plates and letters keep their own (270)
p.rep("const WAY_FS = `", "let WAY_FS = `")
p.rep("function APX() { return Math.max(1, Math.min(Math.round(cvs.width / 270), Math.floor(cvs.height / 505))); }", "function UPX() { return Math.max(1, Math.min(Math.round(cvs.width / 270), Math.floor(cvs.height / 505))); }   // an art pixel of plates and letters\nfunction APX() { return Math.max(1, Math.round(UPX() / 2)); }")
L = p.t.split('\n'); keep = ('{ const q = APX(); AW =', 'function onResizedGL()', 'glc.width !== AW *', 'function APX()'); n = 0
for i, l in enumerate(L):
    if 'APX()' in l and len(l) < 20000 and not any(k in l for k in keep): L[i] = l.replace('APX()', 'UPX()').replace('aw = AW, ah = AH', 'aw = Math.ceil(cvs.width / UPX()), ah = Math.ceil(cvs.height / UPX())'); n += 1
p.t = '\n'.join(L); print('plates', n)
p.rep("homeUp.uniforms.a.value.set(glc.width / AW, glc.height,", "homeUp.uniforms.a.value.set(glc.width / HV.w, glc.height,")
# ---- the pictures: the forest twice as fine, every land borrows it in this sample
def cut(name, js, stop='\nconst '):
    a = p.t.index('\nconst ' + name + ' = ') + 1; e = p.t.index(stop, a); p.t = p.t[:a] + 'const ' + name + ' = ' + js + ';' + p.t[e:]
def lst(pat, enc=b):   # a land whose pictures are not drawn yet borrows the forest's (only while working)
    L = []
    for t in range(9):
        q = pat % t; q = q if os.path.exists(W + q) else pat % 0
        if t and q == pat % 0: print('!! borrowed', pat % t)
        L.append(q)
    U = sorted(set(L)); return '(() => { const q = [' + ', '.join(enc(u) for u in U) + ']; return [' + ', '.join('q[%d]' % U.index(l) for l in L) + ']; })()'
if any(not os.path.exists(W + '%s%d.webp' % (k, t)) for t in range(9) for k in 'SP'): print('!! lands missing')
q_ = lambda f: "'%s'" % b(f)
def pair(t): return os.path.exists(W + 'S%d.webp' % t) and os.path.exists(W + '%d.json' % t)
cut('LSP', lst('S%d.webp', q_)); cut('LPN', lst('P%d.webp', q_)); cut('LSM', lst('%d.json', lambda f: json.dumps(json.load(open(W + f)), separators=(',', ':'))), '\n')
cut('LCLD', "'%s'" % b('cloud.webp'), '\n')
a = p.t.index('\nconst LGR = '); e = p.t.index('\n}', a); G = p.t[a:e]
for t in range(9):
    for k in 'rbg': G, c = re.subn(r"(\bG%d%s'?: ')[^']*'" % (t, k), lambda m: m.group(1) + b('G%d%s.webp' % (t, k)) + "'", G); assert c == 1, (t, k, c)
p.t = p.t[:a] + G + p.t[e:]
p.rep("q[2] / 36 * sc", "q[2] / 72 * sc"); p.rep("q[3] / 36 * sc", "q[3] / 72 * sc"); p.rep("K[n][2] > 580", "K[n][2] > 1160")
# ---- what the road wears, at the road's own pixels and without specks
p.t = p.t.replace("[8.8, 12.5], null, null, 0.5), ground: planeXZ(170", "[8.8, 25], null, null, 0.5), ground: planeXZ(170")   # the road picture is 25 m long
p.rep("floor(w * 26.0) / 26.0; float st", "floor(w * 72.0) / 72.0; float st"); p.rep("* step(0.12, hw39(floor(w * 26.0) + 5.0))", ""); p.rep("+ 0.12 * hw39(floor(w * 13.0))", "")
p.rep("if (z > 9 || z < -165) continue;\n    const mg = c.mag > 0;", "const mg = c.mag > 0; if (z > (mg ? 9 : 1.4) || z < -165) continue;")   # a coin that was missed does not stand between the eye and the hero
p.add(open(W + 'hero42.js').read())
p.add(open('scripts/v42look.js', encoding='utf-8').read())
p.add("const YUZ42 = '%s';\n" % b('yuzey.webp') + open('scripts/v42surf.js', encoding='utf-8').read())
# ---- plates, signs and letters on the same grid
UIJ = open('scripts/v42ui.js', encoding='utf-8').read()
for n in re.findall(r'^function (\w+)\(', UIJ, re.M):
    if '\nfunction ' + n + '(' in p.t: p.swap(n, '')   # the coarse one goes
p.add("const UI42 = " + open(W + 'ui42.json').read() + ";\n" + UIJ)
for f in ('PxT', 'PxB'): p.t, c = re.subn(r"(font-family:'%s';[^}]*?base64,)[^)]*\)" % f, lambda m: m.group(1) + b(f + '.woff2') + ')', p.t, count=1); assert c == 1, f
p.rep("if (o) { g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = o === true || o[0] === 'r' ? '#1a0c1c' : o; g.lineWidth = q * 2;", "if (o) { g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = o === true || o[0] === 'r' ? '#1a0c1c' : o; g.lineWidth = q * 1.5;")
p.rep("h = l2 ? 60 : 44, px = fitPx(T.l1, 16, W - 90)", "h = l2 ? 70 : 52, px = fitPx(T.l1, 16, W - 90)"); p.rep("ut(T.l0, x + 54, y + 8, 12.5, UC.gold); ut(cutPx(T.l1, px, w - 62), x + 54, y + 23, px, UC.txt); if (l2) ut(l2, x + 54, y + 42, 13.5, '#ffdc8c');", "ut(T.l0, x + 54, y + 11, 12.5, UC.gold); ut(cutPx(T.l1, px, w - 62), x + 54, y + 29, px, UC.txt); if (l2) ut(l2, x + 54, y + 48, 13.5, '#ffdc8c');")
p.rep("w > 150 ? Math.round(UPX() * 0.7) : Math.round(UPX() * 0.62)", "APX()")
p.done()
