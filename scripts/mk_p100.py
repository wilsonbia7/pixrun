# V32: the Meydan is open for quick tries
import io, sys
F = 'work/index.html'
s = io.open(F, encoding='utf-8').read()
def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (old[:60], c)
    s = s.replace(old, new)

# every boss, every level and the rush can be fought straight from the menu
rep("function meyOpen(k) { return allOpen() || encSeen(k) || bstCup(k) > 0; }", "function meyOpen(k) { return true; }   // V32: any boss can be tried straight away")
rep("function meyRushOpen() { return allOpen() || meyBeaten() >= MEY_RUSH_N; }", "function meyRushOpen() { return true; }")
rep("function diffOpen(k, d) { return d === 0 || allOpen() || bstCup(k) >= d; }", "function diffOpen(k, d) { return true; }")
rep("function meyRushDiffOpen(d) { return d === 0 || allOpen() || MEY_RUSH.every((k) => bstCup(k) >= d); }", "function meyRushDiffOpen(d) { return true; }")

# the sprint, the dust, the sash
run = io.open('scripts/v32run.js', encoding='utf-8').read()
rep('function runPose__v30(a, sf) {', 'function runPose__v30old(a, sf) {')
rep('function v29Dust(x, z, n, side, up) {', 'function v29Dust__v29(x, z, n, side, up) {')
rep('function updateParts(dt) {', 'function updateParts__v32(dt) {')
rep('function initRobe() {', 'function initRobe__v32() {')
rep('const GEO = {};', run + '\nconst GEO = {};')
rep("PL.anim += dt * (7 + speed * 0.42);", "PL.anim += dt * (6.6 + speed * 0.29);")
# warm the ruin road: no neon green or cyan
rep("moss: 0x3fd8a8, moss2: 0x2a9c8a,", "moss: 0x6f8a3a, moss2: 0x4c6a2c,")
rep("cyan: 0x3ff0ff, teal: 0x2fe0c8,", "cyan: 0xffc468, teal: 0xd89a48,")
rep("leaf: 0x2fc8a8,", "leaf: 0x5a8a3c,")
rep("if (!emissive) { g.fillStyle = '#231c3c'; g.fillRect(xb - 5, y + 10, 10, 70); }", "if (!emissive) { g.fillStyle = '#241a2a'; g.fillRect(xb - 5, y + 10, 10, 70); }")
rep("g.fillStyle = emissive ? (j === 1 ? 'rgba(84,196,214,0.8)' : 'rgba(64,150,180,0.6)') : (j === 1 ? '#3a86a4' : '#2e6a8c');", "g.fillStyle = emissive ? (j === 1 ? 'rgba(206,146,70,0.6)' : 'rgba(170,112,50,0.45)') : (j === 1 ? '#a8742e' : '#8a5a24');")
rep("g.fillStyle = '#1c4660'; g.beginPath(); g.moveTo(xb, cy);", "g.fillStyle = '#4a3014'; g.beginPath(); g.moveTo(xb, cy);")
rep("g.fillStyle = '#9fdcec'; g.fillRect(xb - 1.5", "g.fillStyle = '#ffe0a0'; g.fillRect(xb - 1.5")

# hit and pickup sparks: four-point glints facing the camera instead of little cubes
rep("sparkMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.7, 0), curveMat(new THREE.MeshBasicMaterial({ color: 0xffffff }), { GLOW_A: '1.0' }), PART_MAX);",
    "sparkMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3, 2.3), curveMat(new THREE.MeshBasicMaterial({ color: 0xffffff, map: glint32Tex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { GLOW_A: '1.0' }), PART_MAX);")
rep("new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 0),", "new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 1),")
rep("_pe.set(p.r + time * 3, p.r * 2, 0); _pq.setFromEuler(_pe); _ps.set(s, s, s);",
    "if (p.glow) { _pq.copy(camera.quaternion).multiply(_pq32.setFromAxisAngle(_z32, p.r + time * 2)); } else { _pe.set(p.r + time * 3, p.r * 2, 0); _pq.setFromEuler(_pe); } _ps.set(s, s, s);")
rep("sf.gbox(0x7dff9a, kx - Math.sign(kx) * 0.13, 0.11, z, 0.025, 0.012, 0.55); sff.gbox(0x7dff9a,", "sf.gbox(0xc8862e, kx - Math.sign(kx) * 0.13, 0.11, z, 0.02, 0.01, 0.22); sff.gbox(0xc8862e,")
rep("sff.gbox(0xc8862e, kx - Math.sign(kx) * 0.13, 0.11, z, 0.025, 0.012, 0.55);", "sff.gbox(0xc8862e, kx - Math.sign(kx) * 0.13, 0.11, z, 0.02, 0.01, 0.22);")
rep("sf.gsph(0x9effc8, kx, 0.16, z, 0.035)", "sf.gsph(0xffd890, kx, 0.16, z, 0.03)")
rep("gc = i & 1 ? 0x5ce8f0 : 0x8ef0c0;", "gc = i & 1 ? 0xffb860 : 0xffe0a0;")
rep("m.gbox(0x5affa0, x - s * 0.31,", "m.gbox(0xffb050, x - s * 0.31,")
rep("m.gbox(0x5affa0, s * 4.62, y,", "m.gbox(0xffb050, s * 4.62, y,")
rep("for (let j = 0; j < 6; j++) B.ico(shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.6 * k,", "for (let j = 0; j < 6; j++) leaf32(m, mf, shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.6 * k,")
rep("for (let j = 0; j < 5; j++) B.sph(shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.1 * k, (0.35 + r() * 0.35) * k, z + (r() - 0.5) * 1.1 * k, (0.45 + r() * 0.25) * k, (0.38 + r() * 0.2) * k, (0.45 + r() * 0.25) * k, true)",
    "for (let j = 0; j < 5; j++) leaf32(m, mf, shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.1 * k, (0.35 + r() * 0.35) * k, z + (r() - 0.5) * 1.1 * k, (0.45 + r() * 0.25) * k, (0.38 + r() * 0.2) * k, (0.45 + r() * 0.25) * k)")
for a, b in [("(5.0 + r() * 8), z = -r() * TILE, sc = 0.5 + r() * 0.4, cc = [0x3a4470", "(5.0 + r() * 8), z = -r() * TILE, sc = 0.5 + r() * 0.4, cc = [0x3a4470")]: pass
rep("const AMB = [[0xc4ff6a, 0xffe86a, 0xff8ad8, 0x7dffd0],", "const AMB = [[0xffd870, 0xffb050, 0xffe8b0, 0xff9a60],")
rep("function nebCanopy(m, h, r, capC, gillC, seed) {\n  const rr = mulberry32(seed), lean = (rr() - 0.5) * 0.3,", "function nebCanopy__v31(m, h, r, capC, gillC, seed) {\n  const rr = mulberry32(seed), lean = (rr() - 0.5) * 0.3,")
rep("caps = [[NB.violet, 0xff9a4a], [0xff7a3d, NB.cyan], [0xc04fff, 0x9effc8]][i - 1];", "caps = [[0x8a4a5c, 0xe8c090], [0xb0603a, 0xf0d0a0], [0x6a4a78, 0xd8b898]][i - 1];")
# footfalls kick earth, not leftover jelly drops
rep("if (Math.random() < (0.7) * FR) addPart(fx + rnd(-0.05, 0.05), PL.ground + 0.05, dist - 0.05, rnd(-0.5, 0.5), rnd(0.3, 0.9), rnd(1.5, 3.5), rnd(0.3, 0.45), pick([JELLY.blue, JELLY.green]), rnd(0.05, 0.08), -1);",
    "dust32(fx, PL.ground + 0.05, dist - 0.12, rnd(-0.3, 0.3), rnd(0.2, 0.5), rnd(-0.3, 0.3), rnd(0.26, 0.38), rnd(0.36, 0.5), 0.34);")

rep("addPart(PL.x + rnd(-0.2, 0.2), PL.ground + 0.03, dist + 0.15, rnd(-0.5, 0.5), rnd(0.2, 0.9), rnd(0.5, 2), 0.35, rnd(0.6, 0.85), 0.06, -2);",
    "dust32(PL.x + rnd(-0.2, 0.2), PL.ground + 0.03, dist - 0.1, rnd(-0.3, 0.3), rnd(0.1, 0.35), rnd(-0.2, 0.2), rnd(0.18, 0.28), rnd(0.3, 0.42), 0.22);")
# V32: sculpted boss weapons
boss = io.open('scripts/v32boss.js', encoding='utf-8').read()
for fn in ['kkWingSweep()', 'kkBellMB(m)', 'abHair()', 'abReach()', 'buildTgTree()', 'elcChainMB()', 'advChainMB()', 'kbLashMB()', 'glWaveMB()', 'kcnWaveMB()', 'kbWaveMB()', 'advWaveMB()', 'glSlashMB()', 'kcnLashMB()', 'akbFrostMB()', 'akbTailMB()']:
    name = fn.split('(')[0]
    rep('function ' + fn + ' {', 'function ' + name + '__v31' + fn[len(name):] + ' {')
rep('const GEO = {};', boss + '\nconst GEO = {};')

# V32: a jump of the knot (new run, teleport, coming down from the phoenix) re-lays the sash instead of stretching it to the sky
rep("if (!T.ok) { for (let i = 0; i < n; i++) { const k = i * 3; p[k] = o[k] = _sa.x + ox;", "if (T.ok && Math.abs(_sa.x - T.lx) + Math.abs(_sa.y - T.ly) + Math.abs(_sa.z - p[2]) > 1.4) T.ok = false;\n    if (!T.ok) { for (let i = 0; i < n; i++) { const k = i * 3; p[k] = o[k] = _sa.x + ox;")
io.open(F, 'w', encoding='utf-8').write(s)
print('mk_p100 ok')
