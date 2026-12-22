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
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p126 ok')
