# V42: the companions, new from the bones: art/yoldas.py (beasts, birds, the flame), art/v38 bodies of the five people (w/yol42.js), portraits w/yol/*.webp
import sys, os, base64, zlib, struct, json, re; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_v42d', dead=True); W = 'art/v42/w/'
z = open('art/out/yoldas.bin', 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
for h in json.loads(raw[28:28 + n]):
    if h[0] not in ks: ks.append(h[0])
p.rep("];\nfor (const r of BLR) for (const k of r.k)", ",\n{ k: %s, b: '%s' }\n];\nfor (const r of BLR) for (const k of r.k)" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
z = open('art/out/foes.bin', 'rb').read(); a = p.t.index('"fo_tb"'); a = p.t.index("b: '", a) + 4; p.t = p.t[:a] + base64.b64encode(z).decode() + p.t[p.t.index("'", a):]   # the small enemies with three times the faces (art/foes.py, same keys)
js = open('scripts/v42pet.js', encoding='utf-8').read()
for f in ('qBuild', 'bBuild', 'wBuild', 'humanModel', 'petIcon', 'petThumb'):   # each takes the place of the old one of its name
    m = re.search(r'^function %s\(.*?^}\n' % f if not re.search(r'^function %s\(.*}\n' % f, js, re.M) or f != 'petThumb' else r'^function %s\(.*}\n' % f, js, re.M | re.S if f != 'petThumb' else re.M); p.swap(f, m.group(0)); js = js.replace(m.group(0), '')
IDS = 'bori togrul geyik kuzgun tay tilki ayi baykus bars kugu kut erten kamana toygar ceri aybike'.split(); pic = {}
for q in ('', '_i'):
    pic[q] = '{' + ', '.join("%s: '%s'" % (i, base64.b64encode(open(f'{W}yol/{i}{q}.webp', 'rb').read()).decode()) for i in IDS if os.path.exists(f'{W}yol/{i}{q}.webp') or print('!! no picture', i, q)) + '}'
p.add(js + 'const PT42 = %s,\n  PI42 = %s;\n' % (pic[''], pic['_i']))
if os.path.exists(W + 'yol42.js'): p.add(open(W + 'yol42.js').read())
# the page: the picture stands on the ground
a = p.t.index("s = Math.max(1, Math.floor(clamp(sh * 0.66, 100, 230) / 128 * K) / K) * 128, bob"); a = p.t.rindex(' const K = uK(),', 0, a); e = p.t.index(' ctx.globalAlpha = 1; ut(p.n, W / 2, y + 20, 26,', a); p.t = p.t[:a] + ' petStage42(p, y, sh, own);' + p.t[e:]
# the flame lives by itself
p.rep("  const M = PETV.M; if (!M || !M.g.visible) return;\n  const run = STATE === 'run' || STATE === 'count';", "  const M = PETV.M; if (!M || !M.g.visible) return; if (M.sh) wLive(M, PETV.t);\n  const run = STATE === 'run' || STATE === 'count';")
# the people run beside him, not at the edge of the picture
p.rep("PL.x + want * 1.25, tz = run ? 0.35 : 0.3,", "PL.x + want * 1.02, tz = run ? -0.35 : 0.3,")
# the small cards of the lands look at what stands in the picture, not at its middle
p.rep("simg42(im, 220, Math.round(110 - sw / 2), clamp(Math.round(62 - sh / 2), 0, 130 - sh), sw, sh, x, y, w, h);", "simg42(im, 220, clamp(Math.round(LCF42[i][0] - sw / 2), 0, 220 - sw), clamp(Math.round(LCF42[i][1] - sh / 2), 0, 130 - sh), sw, sh, x, y, w, h);")
p.add('const LCF42 = [[80, 50], [126, 62], [72, 62], [94, 60], [77, 60], [96, 52], [106, 60], [92, 60], [56, 52]];   // ASSET SLOT (land cards 42): where each land\'s landmark stands, of 220 x 130')
# the chaser's bar stands above the name of the land, not on it (short phones)
p.rep("y0 = BIGQ.length ? 166 : 116;", "y0 = BIGQ.length && !(WCARD.th >= 0 && dist >= WCARD.start) ? 166 : 116;")
p.done()
