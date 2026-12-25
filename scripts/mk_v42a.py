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
all9 = lambda v: "((q) => Array(9).fill(q))('%s')" % v
cut('LSP', all9(b('S0.webp'))); cut('LPN', all9(b('P0.webp'))); cut('LSM', '((q) => Array(9).fill(q))(' + json.dumps(json.load(open(W + '0.json')), separators=(',', ':')) + ')', '\n')
cut('LCLD', "'%s'" % b('cloud.webp'), '\n')
a = p.t.index('\nconst LGR = '); e = p.t.index('\n}', a); G = p.t[a:e]
for k in 'rbg': G, c = re.subn(r"(\bG0%s'?: ')[^']*'" % k, lambda m: m.group(1) + b('G0%s.webp' % k) + "'", G); assert c == 1, (k, c)
G = '\n'.join(l for l in G.split('\n') if not re.match(r"\s*'?G[1-8][rbg]'?:", l)); p.t = p.t[:a] + G + p.t[e:]
p.rep("pxTex(LGR['G' + th + k], 2, 1)", "pxTex(LGR['G' + th + k] || LGR['G0' + k], 2, 1)")
p.rep("q[2] / 36 * sc", "q[2] / 72 * sc"); p.rep("q[3] / 36 * sc", "q[3] / 72 * sc"); p.rep("K[n][2] > 580", "K[n][2] > 1160")
# ---- what the road wears, at the road's own pixels and without specks
p.t = p.t.replace("[8.8, 12.5], null, null, 0.5), ground: planeXZ(170", "[8.8, 25], null, null, 0.5), ground: planeXZ(170")   # the road picture is 25 m long
p.rep("floor(w * 26.0) / 26.0; float st", "floor(w * 72.0) / 72.0; float st"); p.rep("* step(0.12, hw39(floor(w * 26.0) + 5.0))", ""); p.rep("+ 0.12 * hw39(floor(w * 13.0))", "")
p.rep("if (z > 9 || z < -165) continue;\n    const mg = c.mag > 0;", "const mg = c.mag > 0; if (z > (mg ? 9 : 1.4) || z < -165) continue;")   # a coin that was missed does not stand between the eye and the hero
p.add(open(W + 'hero42.js').read())
p.add(open('scripts/v42look.js', encoding='utf-8').read())
p.add("const YUZ42 = '%s';\n" % b('yuzey.webp') + open('scripts/v42surf.js', encoding='utf-8').read())
p.done()
