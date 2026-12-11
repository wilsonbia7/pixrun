# V8-B · the story book YOL DEFTERİ (v8b.js) + what was left of V8-A: brighter, closer bats; bigger, closer herons;
# big world spheres and dome caps faceted (flat normals) instead of smooth
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
for f in ['drawMenu()', 'onButton(id)', 'worldCard(th, n, start)', 'drawWorldCard()']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v8b(' + args + ' {')
rep("  Rg.root.visible = true; kutStep(dt); lookStep(dt);", "  Rg.root.visible = true; kutStep(dt); lookStep(dt); bookStep(dt);")
# the skills button moves left of centre; the book sits beside it
rep("const w = 104, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 118;", "const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 118;")
# V8-A leftovers: bats fly lower and nearer (they were dots at night); herons nearer
rep("sky({ k: 'bats', t: 0, dur: 10, dir, x: -dir * 28, y: rnd(6, 9), z: rnd(-24, -16) }", "sky({ k: 'bats', t: 0, dur: 10, dir, x: -dir * 28, y: rnd(5, 7.5), z: rnd(-18, -12) }")
# faceted world spheres: decoration (MB_LOD) spheres from 0.25 m and dome caps from 0.25 m take flat normals; the hero rig stays smooth
rep("sph(c, x, y, z, sx, sy, sz, hi, v) { return this._p(this.L, this.lo ? sphFor(sphR(sx, sy, sz) * 0.3, false) : sphFor(sphR(sx, sy, sz), hi), c, x, y, z, sx, sy, sz, 0, 0, 0, v, true); }",
    "sph(c, x, y, z, sx, sy, sz, hi, v) { return this._p(this.L, this.lo ? sphFor(sphR(sx, sy, sz) * 0.3, false) : sphFor(sphR(sx, sy, sz), hi), c, x, y, z, sx, sy, sz, 0, 0, 0, v, !MB_LOD || sphR(sx, sy, sz) < 0.25); }")
rep("geo(geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm) { return this._p(this.L, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm); }",
    "geo(geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm) { return this._p(this.L, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm && !(MB_LOD && (geo === G.hemi || geo === G.hemiS) && Math.max(Math.abs(sx), Math.abs(sz)) >= 0.25)); }")
# big centre texts keep clear of the book's "new page" line
rep("const y = H * 0.29; busy.push([y - 48, y + 26]); }", "const y = H * 0.29; busy.push([y - 48, y + (WCARD.page ? 46 : 26)]); }\n  if (BOOK.noteT > 0 && STATE === 'run') { const y = H * 0.29 + 34; busy.push([y - 12, y + 12]); }")
rep("/* v3 · obstacle fit:", open('scripts/v8b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p33 ok')
