"""V50 · the clear picture: full renders instead of pixels. Pictures: art/v50 (net50.py, paket50.py, yer50.py)"""
import base64, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v50'); H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H) + '/art/v50/w/'; rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read(); b64 = lambda f: base64.b64encode(open(A + f, 'rb').read()).decode()
def pic(name, key, f):   # a picture inside a table of the page is replaced where it stands
    a = p.t.index('\nconst %s = ' % name); m = re.compile(r"(?:['\"]?%s['\"]?\s*:\s*)(['\"])[A-Za-z0-9+/=]+\1" % re.escape(key)).search(p.t, a); assert m, (name, key); s = m.group(0); i = s.index(m.group(1), len(s) - len(s.lstrip('\'"' + key)) if False else s.index(':')); p.t = p.t[:m.start() + i] + "'" + b64(f) + "'" + p.t[m.end():]
LANDS = [n for n in range(9) if all(os.path.exists(A + f % n) for f in ('S%d.webp', 'P%d.webp', 'U%d.json'))]
p.add('const LSU = {' + ','.join('%d:%s' % (n, open(A + 'U%d.json' % n).read()) for n in LANDS) + '};')
# the lands: each one a file of its own (kucult50.py, split.py, v50yukle.js)
assert LANDS == list(range(9)), LANDS
a = p.t.index('\nconst LSP = '); e = p.t.index('\nconst ', a + 5); p.t = p.t[:a] + p.t[e:]; a = p.t.index('\nconst LPN = '); e = p.t.index('\nconst ', a + 5); p.t = p.t[:a] + p.t[e:]; a = p.t.index('\nconst LGR = '); e = p.t.index('\n};', a) + 3
p.t = p.t[:a] + '\nconst LND50 = {\n' + ',\n'.join("%d: [%s]" % (n, ', '.join("'%s'" % b64('k/' + f % n) for f in ('S%d.webp', 'P%d.webp', 'G%dr.webp', 'G%db.webp', 'G%dg.webp', 'G%da.webp'))) for n in LANDS) + '\n};\nconst LND50F = null;' + p.t[e:]
a = p.t.index("\nconst LCLD = '") + 15; p.t = p.t[:a] + b64('cloud.webp') + p.t[p.t.index("'", a):]
p.rep('S = AH / 780', 'S = AH / NET50.k() / 780', 2); p.rep('u.gf.value = GW / AW;', 'u.gf.value = GW / AW * NET50.k();'); p.rep('const fy = (AH / 2) / Math.tan(camera.fov * Math.PI / 360); u.pan.value', 'const fy = (AH / NET50.k() / 2) / Math.tan(camera.fov * Math.PI / 360); u.pan.value')
p.t = p.t.replace('GW = AW * gfRes(QUAL.idx); GH = AH * gfRes(QUAL.idx);', 'GW = Math.round(AW * gfRes(QUAL.idx)); GH = Math.round(AH * gfRes(QUAL.idx));').replace('GW = AW * gfRes(idx); GH = AH * gfRes(idx);', 'GW = Math.round(AW * gfRes(idx)); GH = Math.round(AH * gfRes(idx));')
lay(p, rd('v50net.js'))
lay(p, rd('v50yukle.js'))
m = json.load(open(A + 'menu50.json')); m['P'] = {k: b64('m_%s.webp' % k) for k in m['sz']}; q = lambda v: {k: int(round(x)) if not isinstance(x, list) else [int(round(y)) for y in x] for k, x in v.items()}; m['at'] = q(m['at']); m['sz'] = q(m['sz'])
HE = [f[3:-5] for f in sorted(os.listdir(A)) if f.startswith('mh_')]
p.rep('\nconst HOME = {', '\nconst MN50 = ' + json.dumps(m) + ';\nconst MH50 = {\n' + ',\n'.join("%s: '%s'" % (i, b64('mh_%s.webp' % i)) for i in HE) + '\n};\nconst MK50 = {\n' + ',\n'.join("%s: '%s'" % (i, b64('mk_%s.webp' % i)) for i in HE) + '\n};' + '\nconst HOME = {')
lay(p, rd('v50menu.js'))
# the seven surfaces of everything modelled, four times as fine (yuzey50.py)
a = p.t.index("const YUZ42 = '") + 15; p.t = p.t[:a] + b64('yuz50.webp') + p.t[p.t.index("'", a):]
p.rep('new Uint8Array(128 * 128 * 6 * 4).fill(128), 128, 128, 6)', 'new Uint8Array(512 * 512 * 7 * 4).fill(128), 512, 512, 7)'); p.rep('t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })(), k:', 't.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true; return t; })(), k:')
p.rep("c.width = 128; c.height = 768; const x = c.getContext('2d'); x.drawImage(im, 0, 0); SRF42.t.image.data.set(x.getImageData(0, 0, 128, 768).data)", "c.width = 512; c.height = 3584; const x = c.getContext('2d'); x.drawImage(im, 0, 0); SRF42.t.image.data.set(x.getImageData(0, 0, 512, 3584).data)")
p.rep("toon({ map: tex(c) }, { NO_AO: '' })", 'boardMat50(c)', 4)
# what lives has bare skin unless its colour is loud: it wore the weave of cloth before
p.rep('if (lv > 0.5) { if (c.g > c.r * 1.06 && c.g > c.b * 1.10 && s > 0.2) return 5.0; if (s < 0.16) return mx > 0.55 ? 2.0 : 5.0; if (c.r > c.b * 1.2 && c.g > c.b * 1.08 && s < 0.62) return 5.0; return 2.0; }', 'if (lv > 0.5) { if (c.g > c.r * 1.06 && c.g > c.b * 1.10 && s > 0.2) return 6.0; if (s < 0.16) return mx > 0.55 ? 6.0 : 5.0; if (c.r > c.b * 1.2 && c.g > c.b * 1.08 && s < 0.62) return mx > 0.62 && s < 0.36 ? 6.0 : 5.0; return s < 0.45 ? 6.0 : 2.0; }')
# the bodies of the heroes in full (rig50.py, pak50.py)
HB = [f[3:-4] for f in sorted(os.listdir(A)) if f.startswith('hb_')]
p.rep('T[i * 2 + c - 3] = a / (c === 3 ? 1536 : 1920)', 'T[i * 2 + c - 3] = a / (c === 3 ? 1536 : 1920) / (HB50.has(id) ? 4 : 1)')
p.rep('const q = (y >> 2) * 96 + (x >> 2); if (keep[', 'const q = Math.floor(y * 120 / h) * 96 + Math.floor(x * 96 / w); if (keep[')
p.rep('T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.flipY = false;\n  const im = new Image(); im.onload = () => {\n    const c = document.createElement(', 'T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.flipY = false;\n  const im = new Image(); im.onload = () => {\n    const c = document.createElement(')
tb = lambda n, f: 'Object.assign(%s, {' % n + ','.join('%s:%s' % (i, f(i)) for i in HB) + '});\n'
p.add('const HB50 = new Set(' + json.dumps(HB) + ');\n' + tb('HB3', lambda i: "'" + open(A + 'hb_%s.txt' % i).read() + "'") + tb('HT3', lambda i: "'" + b64('k/ht_%s.webp' % i) + "'") + tb('HM3', lambda i: open(A + 'hm_%s.json' % i).read()))
# ---- the pages: every picture in full (esya50.py, resim50.py, oda50.py)
J = lambda n: json.load(open(A + n + '50.json')); js = lambda o: json.dumps(o, separators=(',', ':'))
def table(name, d):   # a table of the page is written anew where it stands
    m = re.search(r"\n(?:const |  )%s = \{" % name, p.t); assert m, name; a = m.end() - 1; e = p.t.index('}', a); assert '{' not in p.t[a + 1:e], name; p.t = p.t[:a] + js(d) + p.t[e + 1:]
def fn(name, *rs):   # inside the last definition of a function
    a = max(p.t.rfind('\nfunction %s(' % name), p.t.rfind('\nconst %s = ' % name)); assert a > 0, name; e = p.t.find('\n}', a); l = p.t.find('\n', a + 1); e = l if p.t[a:l].rstrip().endswith('}') or p.t[a:l].rstrip().endswith(';') else e; q = p.t[a:e]
    for o, n in rs: assert o in q, (name, o); q = q.replace(o, n)
    p.t = p.t[:a] + q + p.t[e:]
yol = J('yol'); table('PT42', {k: v for k, v in yol.items() if k[-2:] != '_i'}); table('PI42', {k[:-2]: v for k, v in yol.items() if k[-2:] == '_i'})
iz = J('iz'); p.t = re.sub(r"\nconst IZ45 = \"[^\"]*\"", lambda m: '\nconst IZ45 = ' + js(iz['iz']), p.t, count=1); a = p.t.index(', KO45 = {'); a = p.t.index('"i": "', a) + 6; p.t = p.t[:a] + iz['ko'] + p.t[p.t.index('"', a):]; a = p.t.index(', SAP45 = "') + 11; p.t = p.t[:a] + iz['sap'] + p.t[p.t.index('"', a):]
for n in ('E45', 'E48', 'S45', 'MG45'): a = p.t.index('\nconst %s = {' % n); e = p.t.index('\n', a + 1); print(n, (e - a) // 1024, 'KB out')
a = p.t.index('"b": "', p.t.index(', KO45 = {')) + 6; p.t = p.t[:a] + iz['kut'] + p.t[p.t.index('"', a):]
p.rep('g.drawImage(YUI42, 0, 0); const A', 'g.drawImage(YUI42, 0, 0, 128, 768); const A')
E5 = J('esya'); LAT = {'eb': E5['big'], 'mg': J('mg'), 'sc': J('sandik'), 'od': {}}; E5['big'] = {}; a = p.t.index('\nconst E45 = {'); e = p.t.index('\n', a + 1); p.t = p.t[:a] + '\nconst E45 = ' + js({'n': [], '72': [1, ''], '96': [1, ''], '144': [1, ''], '192': {}}) + ';\nconst E50 = ' + js(E5) + ';' + p.t[e:]
a = p.t.index('\nconst E48 = {'); e = p.t.index('\n', a + 1); p.t = p.t[:a] + '\nconst E48 = ' + js({'n': [], '72': [1, ''], '96': [1, ''], '144': [1, ''], '192': {}}) + ';' + p.t[e:]
a = p.t.index('\nconst S45 = {'); e = p.t.index('\n', a + 1); p.t = p.t[:a] + '\nconst S45 = ' + '{};' + p.t[e:]
a = p.t.index('\nconst MG45 = {'); e = p.t.index('\n', a + 1); p.t = p.t[:a] + '\nconst MG45 = {};\nconst MG50 = {}, UI50 = ' + js(J('ui')) + ';' + p.t[e:]
ro = p.t.index('\nconst ROOMS = {'); re_ = p.t.index('\n', ro + 1); R0 = json.loads(p.t[p.t.index('{', ro):re_].rstrip().rstrip(';')); R1 = J('oda') if os.path.exists(A + 'oda50.json') else {}
for n, r in R0.items():   # the places of the inner pages: only their measures stay with the page
    q = R1.get(n) or {'i': r['i'], 'p': {k: v[5] for k, v in (r.get('p') or {}).items()}}; LAT['od'][n] = {'i': q['i'], 'p': q['p']}; r['i'] = ''
    for v in (r.get('p') or {}).values(): v[5] = ''
p.t = p.t[:ro] + '\nconst ROOMS = ' + js(R0) + ';' + p.t[re_:]
p.rep('\nconst HOME = {', '\nconst LAT50 = ' + js(LAT) + ';\nconst LAT50F = null;\nconst HOME = {')
for f in ('dia', 'udisc', 'artPut', 'pxCoin'): fn(f, ('hU42()', 'u150()'))
lay(p, rd('v50ui.js'))
# blows, dust, water, cloth (efekt50.py, pel50.py)
def bare(name, d):   # a flat table of pictures, whatever its quotes
    a = p.t.index('\nconst %s = {' % name); e = p.t.index('}', a); p.t = p.t[:a] + '\nconst %s = ' % name + js(d) + p.t[e + 1:]
bare('FXB38', J('efekt')); a = p.t.index('\nObject.assign(FXB38, {'); e = p.t.index('});', a) + 3; p.t = p.t[:a] + p.t[e:]
bare('PEL45', J('pel')); bare('PEL48', {})
lay(p, rd('v50fx.js')); lay(p, rd('v50gec.js'))
p.rep("float k = floor(sin(vV * 3.1416) * 4.0 + 0.5) / 4.0; if (k < 0.1) discard;", "float k = sin(vV * 3.1416); k *= k; if (k < 0.02) discard;")
p.rep("a = floor(clamp(a, 0.0, 1.0) * 3.0 + 0.5) / 3.0;", "a = clamp(a, 0.0, 1.0);", 4)   # no more steps in light, smoke, trails and puddles
p.rep("a = r < 0.5 ? 0.85 : r < 0.8 ? 0.22 : 0.0; else if", "a = 0.9 * smoothstep(0.62, 0.30, r) + 0.24 * smoothstep(1.0, 0.45, r); else if"); p.rep("a = floor(smoothstep(1.0, 0.35, r + (n - 0.5) * 0.9) * 2.0 + 0.5) / 2.0;", "a = smoothstep(1.0, 0.30, r + (n - 0.5) * 0.9);"); p.rep("a = step(abs(q.x) * 0.8 + abs(q.y), 0.9);", "a = smoothstep(0.95, 0.72, abs(q.x) * 0.8 + abs(q.y));")
p.rep("a = floor(k * 1.05 * pow(vU.y, 1.7) * 4.0 + 0.45) / 4.0; if (a < 0.1) discard;", "a = clamp(k * 1.05 * pow(vU.y, 1.7), 0.0, 1.0); if (a < 0.02) discard;"); p.rep("mix(uC, uD, floor(k * vU.y * 3.0) / 3.0)", "mix(uC, uD, k * vU.y)")
a = p.t.index('\nlet WAY_FS = `'); e = p.t.index('`;', a); q = p.t[a:e]
for o, n in (("vec2 q = floor(w * 72.0) / 72.0;", "vec2 q = w;"), ("c1 = step(0.68, cv) ;", "c1 = smoothstep(0.62, 0.78, cv);"), ("if (c1 > 0.5) { diffuseColor.rgb = mix(diffuseColor.rgb, mix(uWy[1], uWy[2], step(0.74, n2 )) * (0.75 + 0.4 * n), 0.72);", "if (c1 > 0.01) { diffuseColor.rgb = mix(diffuseColor.rgb, mix(uWy[1], uWy[2], smoothstep(0.68, 0.80, n2)) * (0.62 + 0.4 * n) * (0.35 + 0.9 * dot(diffuseColor.rgb, vec3(0.8))), 0.50 * c1);"), ("float wt = step(0.66, pd)", "float wt = smoothstep(0.645, 0.665, pd)"), ("if (wt > 0.5) {", "if (wt > 0.01) {"), ("step(0.6, rp)", "smoothstep(0.52, 0.68, rp)"), ("step(0.86, rp)", "smoothstep(0.78, 0.9, rp)"), ("mix(diffuseColor.rgb, wc, 0.82)", "mix(diffuseColor.rgb, wc, 0.82 * wt)"), ("else diffuseColor.rgb *= 1.0 - 0.32 * step(0.63, pd)", "diffuseColor.rgb *= 1.0 - 0.3 * (1.0 - wt) * smoothstep(0.60, 0.65, pd)"), ("step(rt + 0.1 * n, 0.24)", "smoothstep(0.30, 0.18, rt + 0.1 * n)")):
    assert q.count(o) == 1, o; q = q.replace(o, n)
p.t = p.t[:a] + q + p.t[e:]
N_, L_ = 'THREE.NearestFilter', 'THREE.LinearFilter'
for o, k in (('finMarkCanvas()); t.magFilter = %s; t.minFilter = %s;', 2), ('finMarkCanvas()); t.magFilter = t.minFilter = %s;', 1), ('RMT.magFilter = RMT.minFilter = %s;', 1), ('t.magFilter = t.minFilter = %s; return SHD41.tex[k] = t;', 1), ('new THREE.WebGLRenderTarget(1216, 800, { minFilter: %s, magFilter: %s,', 1)): p.rep(o.replace('%s', N_), o.replace('%s', L_), k)
p.rep('n = 128, c = document.createElement(', 'n = 256, c = document.createElement('); p.rep('q[i] = Math.floor(clamp(l * 1.3, 0, 0.99) * 4) * 64 + 20;', 'q[i] = 20 + 235 * clamp(l * 1.3, 0, 0.99);')
p.add('Object.assign(SCNB, ' + js({**J('kita'), **J('boss'), **(J('kart') if os.path.exists(A + 'kart50.json') else {})}) + ');\nfor (const k in SCI) delete SCI[k];\nfor (const k in SCNB) if (k.startsWith("b_")) { BPIC[k.slice(2)] = "data:image/webp;base64," + SCNB[k]; delete BIM[k.slice(2)]; }')
# what the new pictures have put out of work
a = p.t.index('\nconst HSHB = {'); e = p.t.index('\n};', a) + 3; ids = re.findall(r"\n\s*['\"]?(\w+)['\"]?\s*:", p.t[a:e]); assert len(ids) == 16, ids; p.t = p.t[:a] + '\nconst HSHB = ' + js({i: 1 for i in ids}) + ';' + p.t[e:]
def thin(name, keep=()):   # the old texts of a table whose entries are written anew further down
    a = p.t.index('\nconst %s = {' % name); e = p.t.index('\n};', a); q = re.sub(r"(['\"]?(\w+)['\"]?\s*:\s*)(['\"])[A-Za-z0-9+/=]{400,}\3", lambda m: m.group(0) if m.group(2) in keep or m.group(2) not in HB else m.group(1) + "''", p.t[a:e]); p.t = p.t[:a] + q + p.t[e:]
thin('HB3'); thin('HT3'); a = p.t.index('\nconst CLFP = {'); e = p.t.index('}', a); p.t = p.t[:a] + re.sub(r"(['\"])[A-Za-z0-9+/=]{400,}\1", "'" + base64.b64encode(open(A + 'bos.webp', 'rb').read()).decode() + "'", p.t[a:e]) + p.t[e:]
p.rep('w: c.width, h: c.height };', 'w: c.width / (c.k50 || 1), h: c.height / (c.k50 || 1) };', 4); p.rep('t.magFilter = rx || smoothFar ? THREE.LinearFilter : THREE.NearestFilter;', 't.magFilter = THREE.LinearFilter;')
p.rep("  return (CLF46[th] = m);", "  gmat38(th, 'g').userData.cl = m; m.userData = {}; m.map = gmat38(th, 'g').map; return (CLF46[th] = m);"); p.rep('if (CLF46[th]) return CLF46[th];', "if (CLF46[th]) { gmat38(th, 'g'); return CLF46[th]; }")
p.rep("for (const k of 'rbg') gmat38(th, k); }", "for (const k of 'rbg') gmat38(th, k, true); }")
p.rep("{ landTex('P', n); landTex('S', n); } }", 'land50Next(n); }')
p.done()
