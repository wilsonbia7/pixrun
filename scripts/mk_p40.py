# Can · SIR BEKÇİSİ (char_can.js): a friend's character, the sixteenth. The model, the mirror face's static, the turning cipher
# wheel (poseRig is wrapped for them), his story in the Yol Defteri and the final strike's 'seal' class (the blade's swing, a
# spinning amber seal flies like the drum's ring)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function poseRig(dt) {\n  const Rg = RIG,", "function poseRig__can(dt) {\n  const Rg = RIG,")
rep("const wz = dist - p.z, n = FIN.cls === 'blade' ? 4 : FIN.cls === 'drum' ? 3 : 2;", "const wz = dist - p.z, n = FIN.cls === 'blade' ? 4 : FIN.cls === 'drum' || FIN.cls === 'seal' ? 3 : 2;")
rep("else if (FIN.cls === 'drum') { const a = time * 20 + i * 2.1;", "else if (FIN.cls === 'drum' || FIN.cls === 'seal') { const a = time * 20 + i * 2.1;")
rep("if (c === 'blade' || c === 'mug') { T('torsoY'", "if (c === 'blade' || c === 'mug' || c === 'seal') { T('torsoY'")
# a long big text (e.g. TEPEGÖZ'ÜN GÖZÜNE VURDUN!) no longer runs off both edges while it pops in (the pop is capped at the screen's width)
rep("fxText(b.str, W / 2, b.y, px * pop, fade, ['#fff6c8', '#ffd23a', '#ff8a1e'], Math.sin(b.t * 9) * 0.02);",
    "fxText(b.str, W / 2, b.y, Math.min(px * pop, (W - 12) / Math.max(4, b.str.length * 0.62)), fade, ['#fff6c8', '#ffd23a', '#ff8a1e'], Math.sin(b.t * 9) * 0.02);")
rep("/* v3 · obstacle fit:", open('scripts/char_can.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p40 ok')
