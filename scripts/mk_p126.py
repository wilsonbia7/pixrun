"""V35: the boss fights, deeper (v35boss.js + art/parts.py): parry, gold pieces, one last fury per boss, the last blow, medals."""
import io, sys, re, base64
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p126: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
rep('for (const b of BLB) blLoad(b);\n', "for (const b of BLB) blLoad(b);\nblLoad('" + base64.b64encode(open('art/out/parts.bin', 'rb').read()).decode() + "');\n")
N = io.open('scripts/v35boss.js', encoding='utf-8').read()
for f in re.findall(r'^function\*? (\w+)\(', N, re.M):
    q = re.findall(r'^function(\*?) %s\(' % re.escape(f), s, re.M)
    if len(q) > 1: print('mk_p126: %d x function %s' % (len(q), f)); sys.exit(1)
    if q: s = re.sub(r'^function(\*?) %s\(' % re.escape(f), r'function\1 %s__v35c(' % f, s, count=1, flags=re.M)
# an attack whose piece is broken stays away
rep("let L = B.D.atk.filter((a) => (a.ph || 1) <= B.ph && !(a.if && !a.if()));", "let L = B.D.atk.filter((a) => (a.ph || 1) <= B.ph && !(B.off && B.off[a.id]) && !(a.if && !a.if()));")
# the great circle of Evren may dip under the floor where the camera stands
rep("(i < 3 ? (3 - i) * 0.35 : 0) + (c.y || 0), c.z", "(i < 3 ? (3 - i) * 0.35 : 0) + (c.f ? c.f(c.x + Math.sin(a) * c.r, c.z + Math.cos(a) * c.r) : c.y || 0), c.z")
# her gaze: a hero who stands still keeps the way he faces
rep('else if (FB.vis) h.yaw += angD(', 'else if (FB.vis && !FG.nf) h.yaw += angD(')
# at the rim the camera looks in over the hero, never out of the ring
rep('tx += s * o * 0.8; tz += q * o * 0.8;', 'const e = Math.min(o * 0.8, Math.max(0, (px - tx) * s + (pz - tz) * q - 4.4)); tx += s * e; tz += q * e;')
# Tepegöz's eye grew away from his face: it grows in place now
rep('R.eye.scale.setScalar(1 + (B.brk > 0 ? 0.5 : 0) + 0.9 * W_ + 0.15 * W_ * Math.sin(time * 20));', '{ const e = 1 + (B.brk > 0 ? 0.3 : 0) + 0.9 * W_ + 0.15 * W_ * Math.sin(time * 20); R.eye.scale.setScalar(e); R.eye.position.set(0, 1.15 * (1 - e), 0.96 * (1 - e)); }')
# narrow phones: the buttons stand closer, the great blow never over the hero; his head under the bars on short screens too
rep("""{ id: 'roll', x: r - 68, y: b + 22, r: 25 }, { id: 'sk0', x: r - 74, y: b - 38, r: 22 }, { id: 'sk1', x: r - 38, y: b - 74, r: 22 }, { id: 'sk2', x: r + 14, y: b - 82, r: 22 }]""", """...(W < 330 ? [{ id: 'roll', x: r - 62, y: b + 27, r: 23 }, { id: 'sk0', x: r - 57, y: b - 28, r: 21 }, { id: 'sk1', x: r - 31, y: b - 65, r: 21 }, { id: 'sk2', x: r + 14, y: b - 78, r: 21 }] : [{ id: 'roll', x: r - 68, y: b + 22, r: 25 }, { id: 'sk0', x: r - 74, y: b - 38, r: 22 }, { id: 'sk1', x: r - 38, y: b - 74, r: 22 }, { id: 'sk2', x: r + 14, y: b - 82, r: 22 }])]""")
rep("L.push({ id: 'ult', x: r - 74, y: b - 104, r: 27 })", "L.push({ id: 'ult', x: r - 20, y: b - (W < 330 ? 118 : 127), r: 27 })")
rep("fw = clamp((aT - aH) / 0.69, FG_CAM.fov, 76); const f = fw / 2; let A = Math.max(A0, aT - f * 0.74);", "const kT = clamp(1 - 215 / H, 0.62, 0.74); fw = clamp((aT - aH) * 2 / (kT + 0.64), FG_CAM.fov, H < 700 ? 83 : 78); const f = fw / 2; let A = Math.max(A0, aT - f * kT);")
# fine grain finer than an art pixel only flickers: read one step softer
s = s.replace('texture(uN3, p * 3.7 + 0.71).r', 'texture(uN3, p * 3.7 + 0.71, 1.0).r').replace('texture(uN3, vOP * 3.7 + 0.71).r', 'texture(uN3, vOP * 3.7 + 0.71, 1.0).r')
THREEBIAS = "THREE.ShaderChunk.map_fragment = THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, 0.7 )');\n"
rep("THREE.ShaderChunk.opaque_fragment += '", THREEBIAS + "THREE.ShaderChunk.opaque_fragment += '")
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p126 ok')
