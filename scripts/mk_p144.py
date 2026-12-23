# V39: the small enemies (art/foes.py), the aim ring
import sys, base64, zlib, struct, json; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p144')
z = open('art/out/foes.bin', 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
for h in json.loads(raw[28:28 + n]):
    if h[0] not in ks: ks.append(h[0])
p.rep("\n];\nfor (const r of BLR) for (const k of r.k)", ",\n{ k: %s, b: '%s' }\n];\nfor (const r of BLR) for (const k of r.k)" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
p.add(open('scripts/v39foes.js', encoding='utf-8').read())
import re
a = p.t.index("if (!STK.mark) { STK.mark = glowObj('v11:aim'"); e = p.t.index("scene.add(STK.mark); }", a); p.t = p.t[:a] + "if (!STK.mark) { STK.mark = aim39(); " + p.t[e:]
p.rep("STK.mark.rotation.z = time * 1.2; }", "STK.mark.rotation.z = time * 0.8; STK.mark.scale.multiplyScalar(0.85); }")
p.done()
