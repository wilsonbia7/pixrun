#!/usr/bin/env python3
# V34-B · packed vertices (scripts/v34pack.js) for every cached model and every road tile
import io, os
F = 'work/index.html'
s = io.open(F, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p121: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
# the gold: one shape close by, a plain one further off (ninety pieces, each drawn again for its shadow, used to be two fifths of a frame)
rep("  coinMesh = new THREE.InstancedMesh(coinGeo(), MAT.coin, COIN_MAX);\n  coinMesh.castShadow = true; coinMesh.frustumCulled = false;\n  coinMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);\n  scene.add(coinMesh);",
    "  const mk = (g) => { const o = new THREE.InstancedMesh(g, MAT.coin, COIN_MAX); o.castShadow = true; o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); return o; };\n  coinMesh = mk(BLM['coin:n'] ? cached('coin:n').lit : coinGeo()); coinFar = mk(BLM['coin:f'] ? cached('coin:f').lit : coinMesh.geometry);")
rep("let coinMesh = null;", "let coinMesh = null, coinFar = null; const COIN_NEAR = 17;")
rep("  let n = 0;\n  const rot = time * 3.4;", "  let n = 0, nf = 0;\n  const rot = time * 3.4;")
rep("    if (c.taken || n >= COIN_MAX) continue;\n    const z = zOf(c.z);\n    if (z > 9 || z < -165) continue;", "    if (c.taken || n >= COIN_MAX || nf >= COIN_MAX) continue;\n    const z = zOf(c.z);\n    if (z > 9 || z < -165) continue;")
rep("    coinMesh.setMatrixAt(n++, _cm);\n  }\n  coinMesh.count = n;\n  coinMesh.instanceMatrix.needsUpdate = true;", "    if (z > -COIN_NEAR) coinMesh.setMatrixAt(n++, _cm); else coinFar.setMatrixAt(nf++, _cm);\n  }\n  coinMesh.count = n; coinFar.count = nf; coinMesh.visible = n > 0; coinFar.visible = nf > 0;\n  coinMesh.instanceMatrix.needsUpdate = true; coinFar.instanceMatrix.needsUpdate = true;")
rep("|| c === coinMesh) {", "|| c === coinMesh || c === coinFar) {")
rep('const FAR_TILE = 70;', 'const FAR_TILE = 50;')
# what hunts the runner in each land (art/chase.py) in place of the clouds of cubes
rep("function syncGlitch(force) {", io.open('scripts/v34chase.js', encoding='utf-8').read() + "function syncGlitch__v33(force) {")
rep("glMesh.geometry = new THREE.IcosahedronGeometry(0.62, 2); }", "glMesh.geometry = new THREE.IcosahedronGeometry(0.62, 1); }")
if not os.environ.get('NOPACK'):
    rep('function cached(key, fn) { return GEO[key] || (GEO[key] = (V31S[key] || fn)()); }', io.open('scripts/v34pack.js', encoding='utf-8').read() + 'function cached(key, fn) { return GEO[key] || (GEO[key] = gqPackM((V31S[key] || fn)())); }')
    rep('function buildTile(th, v) { const K = th >= 4 && K8[th]; return K && K.tile ? K.tile(v) : buildTile__v8d(baseOf(th), v); }', 'function buildTile(th, v) { const K = th >= 4 && K8[th]; return gqPackM(K && K.tile ? K.tile(v) : buildTile__v8d(baseOf(th), v)); }')
io.open(F, 'w', encoding='utf-8').write(s)
print('mk_p121 ok')
