"""V45 · gear and chests: the painted sheets (art/v45/w), the weapons in the hand (art/out/el45.bin), three touches on a chest, plain market and bag cards (v45esya.js)."""
import io, os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v45 gear'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read(); W = '../art/v45/w/'
p.rep("for (const b of BLB) blLoad(b);", "for (const b of BLB) blLoad(b);\nblLoad('%s');\nblLoad('%s');" % tuple(base64.b64encode(open(os.path.join(H, '../art/out/' + f), 'rb').read()).decode() for f in ('el45.bin', 'giy45.bin')))
p.add('const E45 = ' + rd(W + 'esya45.json') + ';\nconst S45 = ' + rd(W + 'sandik45.json') + ';')
lay(p, rd('v45esya.js'))
for n in ('h3Body', 'h3Robe'): p.rep('function %s(' % n, 'function %s__v44(' % n)
p.add('const PEL45 = ' + rd(W + 'pel45.json') + ';\n' + rd('v45giy.js'))
p.rep("const r = EQS.wr, H = WHOLD[fam], key = itKey(fam, r);", "const r = EQS.wr, H = WHOLD[fam], key = BLM['it:' + EQS.wid] ? 'it:' + EQS.wid : itKey(fam, r);")
p.rep('* t * (1 - 0.35 * t * C.r);', '* t * (1 - 0.35 * t * C.r) * 1.0 + ((C.wide || 1) - 1) * 0.16 * (0.4 + t);')
p.rep('const WSC = 0.27', 'const WSC = 0.315')
p.done()
