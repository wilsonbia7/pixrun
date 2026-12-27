"""V50 · the clear picture: full renders instead of pixels. Pictures: art/v50 (net50.py, paket50.py, yer50.py)"""
import base64, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v50'); H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H) + '/art/v50/w/'; rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read(); b64 = lambda f: base64.b64encode(open(A + f, 'rb').read()).decode()
def pic(name, key, f):   # a picture inside a table of the page is replaced where it stands
    a = p.t.index('\nconst %s = ' % name); m = re.compile(r"(?:['\"]?%s['\"]?\s*:\s*)(['\"])[A-Za-z0-9+/=]+\1" % re.escape(key)).search(p.t, a); assert m, (name, key); s = m.group(0); i = s.index(m.group(1), len(s) - len(s.lstrip('\'"' + key)) if False else s.index(':')); p.t = p.t[:m.start() + i] + "'" + b64(f) + "'" + p.t[m.end():]
LANDS = [n for n in range(9) if os.path.exists(A + 'S%d.webp' % n)]
p.add('const LSU = {' + ','.join('%d:%s' % (n, open(A + 'U%d.json' % n).read()) for n in LANDS) + '};')
def arr(name, n, f):   # LSP, LPN: lists or tables by number
    a = p.t.index('\nconst %s = ' % name); e = p.t.index('\nconst ', a + 5); q = p.t[a:e]; it = list(re.finditer(r"['\"][A-Za-z0-9+/=]{400,}['\"]", q)); m = it[n]; p.t = p.t[:a] + q[:m.start()] + "'" + b64(f) + "'" + q[m.end():] + p.t[e:]
for n in LANDS:
    arr('LSP', n, 'S%d.webp' % n); arr('LPN', n, 'P%d.webp' % n)
    for o in 'rbga':
        if os.path.exists(A + 'G%d%s.webp' % (n, o)): pic('LGR', 'G%d%s' % (n, o), 'G%d%s.webp' % (n, o))
a = p.t.index("\nconst LCLD = '") + 15; p.t = p.t[:a] + b64('cloud.webp') + p.t[p.t.index("'", a):]
p.rep('S = AH / 780', 'S = AH / NET50.k() / 780', 2); p.rep('u.gf.value = GW / AW;', 'u.gf.value = GW / AW * NET50.k();'); p.rep('const fy = (AH / 2) / Math.tan(camera.fov * Math.PI / 360); u.pan.value', 'const fy = (AH / NET50.k() / 2) / Math.tan(camera.fov * Math.PI / 360); u.pan.value')
p.t = p.t.replace('GW = AW * gfRes(QUAL.idx); GH = AH * gfRes(QUAL.idx);', 'GW = Math.round(AW * gfRes(QUAL.idx)); GH = Math.round(AH * gfRes(QUAL.idx));').replace('GW = AW * gfRes(idx); GH = AH * gfRes(idx);', 'GW = Math.round(AW * gfRes(idx)); GH = Math.round(AH * gfRes(idx));')
lay(p, rd('v50net.js'))
m = json.load(open(A + 'menu50.json')); m['P'] = {k: b64('m_%s.webp' % k) for k in m['sz']}; q = lambda v: {k: int(round(x)) if not isinstance(x, list) else [int(round(y)) for y in x] for k, x in v.items()}; m['at'] = q(m['at']); m['sz'] = q(m['sz'])
HE = [f[3:-5] for f in sorted(os.listdir(A)) if f.startswith('mh_')]
p.rep('\nconst HOME = {', '\nconst MN50 = ' + json.dumps(m) + ';\nconst MH50 = {\n' + ',\n'.join("%s: '%s'" % (i, b64('mh_%s.webp' % i)) for i in HE) + '\n};\nconst MK50 = {\n' + ',\n'.join("%s: '%s'" % (i, b64('mk_%s.webp' % i)) for i in HE) + '\n};' + '\nconst HOME = {')
lay(p, rd('v50menu.js'))
# the bodies of the heroes in full (rig50.py, pak50.py)
HB = [f[3:-4] for f in sorted(os.listdir(A)) if f.startswith('hb_')]
p.rep('T[i * 2 + c - 3] = a / (c === 3 ? 1536 : 1920)', 'T[i * 2 + c - 3] = a / (c === 3 ? 1536 : 1920) / (HB50.has(id) ? 4 : 1)')
p.rep('const q = (y >> 2) * 96 + (x >> 2); if (keep[', 'const q = Math.floor(y * 120 / h) * 96 + Math.floor(x * 96 / w); if (keep[')
p.rep('T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.flipY = false;\n  const im = new Image(); im.onload = () => {\n    const c = document.createElement(', 'T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.flipY = false;\n  const im = new Image(); im.onload = () => {\n    const c = document.createElement(')
tb = lambda n, f: 'Object.assign(%s, {' % n + ','.join('%s:%s' % (i, f(i)) for i in HB) + '});\n'
p.add('const HB50 = new Set(' + json.dumps(HB) + ');\n' + tb('HB3', lambda i: "'" + open(A + 'hb_%s.txt' % i).read() + "'") + tb('HT3', lambda i: "'" + b64('ht_%s.webp' % i) + "'") + tb('HM3', lambda i: open(A + 'hm_%s.json' % i).read()))
p.done()
