# V31-4: the hero and the whole roster rebuilt on the HD kit: smooth primitives, muscled limbs, faces, hands, hair, mask, plume
p = 'work/index.html'
s = open(p).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (old[:80], s.count(old))
    s = s.replace(old, new)

hero = open('scripts/v31hero.js').read()
rep('const GEO = {};', hero + '\nconst GEO = {};')

rep("G.armU = limbGeo(0.048, 0.17, 0.042); G.armL = limbGeo(0.042, 0.15, 0.036); G.legU = limbGeo(0.07, 0.25, 0.058); G.legL = limbGeo(0.054, 0.23, 0.045);",
    "G.armU = hdLimb(0.047, 0.232, 0.039, 0.12); G.armL = hdLimb(0.04, 0.17, 0.03, 0.15); G.legU = hdLimb(0.075, 0.32, 0.055, 0.11); G.legL = hdLimb(0.055, 0.27, 0.04, 0.18);")

rep('const GEO = {};', open('scripts/v31pets.js').read() + '\nconst GEO = {};')
rep('function qBuild(id) {\n  const Q = QSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), L = Q.len, py = Q.py, rc = Q.rc, w = Q.w, R = { g, body, legs: [], kind: \'quad\', q2: id, Q, h: py };\n  const yb = py + rc * 0.35;\n  body.add(qPart((m) => {\n    m.sph', 'function qBuild__v23(id) {\n  const Q = QSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), L = Q.len, py = Q.py, rc = Q.rc, w = Q.w, R = { g, body, legs: [], kind: \'quad\', q2: id, Q, h: py };\n  const yb = py + rc * 0.35;\n  body.add(qPart((m) => {\n    m.sph')
rep('function bBuild(id, size) {\n  const B = BSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, wings: [], kind: \'bird\', b2: id };\n  body.scale.setScalar(size || 1);\n  body.add(qPart((m) => {\n    m.sph', 'function bBuild__v23(id, size) {\n  const B = BSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, wings: [], kind: \'bird\', b2: id };\n  body.scale.setScalar(size || 1);\n  body.add(qPart((m) => {\n    m.sph')

# the fist and the faces
rep("function fist(m, c, s) {\n", "function fist(m, c, s) {\n  if (!MB_LOD) return hdFist(m, c, s);\n")
rep("function faceParts__v9b(m, o) {\n", "function faceParts__v9b(m, o) {\n  if (!MB_LOD) return hdFace(m, o);\n")

# cloth torsos in one piece, flatter chest muscles
a = s.index("function clothTorso(m, c, cD, o) {")
b = s.index("  if (!o.noFolds)", a)
blk = s[a:b]
s = s[:a] + blk.replace("  o = o || {};\n", "  o = o || {};\n  if (!MB_LOD) hdTorso(m, c); else {\n", 1) + "  }\n" + s[b:]
rep("m.sphR(c, 0.06 * s, 0.3, tzx(0.06, 0.3) + 0.022, 0.062, 0.05, 0.03)", "m.sphR(c, 0.06 * s, 0.3, tzx(0.06, 0.3) + (MB_LOD ? 0.022 : 0.031), 0.062, MB_LOD ? 0.05 : 0.036, 0.03)")

# the Kipchak war mask
a = s.index("    // the silver face mask (the whole face; the helmet and the aventail cover the rest of the head)")
b = s.index("    // the helmet: a gilded brow band with rivets", a)
s = s[:a] + "    hdMask(m);\n" + s[b:]

# the plume of horsehair
a = s.index("      m.box(HERO.hair, 0, -0.056, 0, w, 0.12, w * 0.7);")
b = s.index("    });\n    plume.push(g); par = g;", a)
s = s[:a] + "      hdPlume(m, i, w);\n" + s[b:]
a = s.index("  m.geo(G.sphHi, MK, 0, 0.13, 0, 0.13, 0.15, 0.14, 0, 0, 0, 0, true);\n  m.sphR(MK, 0, 0.118")
b = s.index("  m.geo(G.cyl12, HERO.trim, 0, 0.205, 0, 0.143, 0.045, 0.15);\n  for (let k = 0; k < 12; k++)", a)
s = s[:a] + "  hdMask(m);\n" + s[b:]
open(p, 'w').write(s)
print('mk_p97 ok')
