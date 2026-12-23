# V39: Albastı's gown, the crust of Ateş Devi's lava
import sys, base64, zlib, struct, json; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p148')
z = open('art/out/gown.bin', 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
for h in json.loads(raw[28:28 + n]):
    if h[0] not in ks: ks.append(h[0])
p.rep("\n];\nfor (const r of BLR) for (const k of r.k)", ",\n{ k: %s, b: '%s' }\n];\nfor (const r of BLR) for (const k of r.k)" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
p.rep("pool.position.y = 1.25; root.add(pool); R.pool = pool;", "pool.position.y = 1.25; root.add(pool); R.pool = pool; { const c = makeModel(cached('fo_crust'), false, MAT.vcOb); c.position.y = 0.03; pool.add(c); pool.material = pool.material.clone(); pool.material.color.set(0xe08a50); }")
p.done()
