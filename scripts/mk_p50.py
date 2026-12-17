# V11-B · VURUŞ (v11b.js): a tap strikes with the hero's weapon and breaks breakable pieces and small enemies, a late strike is a
# parry (KUSURSUZ), hit effects (red edge, freeze on a crash, damage numbers, the bar shakes)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function moveLayer(dt, P, menu) { P = moveLayer__v8c(dt, P, menu); if (!menu) finPose(dt, P); return P; }", "function moveLayer__v11b(dt, P, menu) { P = moveLayer__v8c(dt, P, menu); if (!menu) finPose(dt, P); return P; }")
rep("function timeScale() { return Math.min(timeScale__v8c(), FIN.slow); }", "function timeScale__v11b() { return Math.min(timeScale__v8c(), FIN.slow); }")
rep("function tap(x, y) { if (STATE === 'run' && y > 40 && chCounter()) return; tap__v11(x, y); }", "function tap__v11b(x, y) { if (STATE === 'run' && y > 40 && chCounter()) return; tap__v11(x, y); }")
rep("function hpDamage(n) {", "function hpDamage__v11b(n) {")
rep("function hpHud() {", "function hpHud__v11b() {")
rep("function milestones() { milestones__v11(); hpTick(frameDt || 1 / 60); chTick(); }", "function milestones__v11b() { milestones__v11(); hpTick(frameDt || 1 / 60); chTick(); }")
rep("function resetRun() { resetRun__v11(); hpReset(); }", "function resetRun__v11b() { resetRun__v11(); hpReset(); }")
rep("'İKİ KEZ SENDELERSEN GÖLGE YAKALAR'", "'CAN BİTERSE GÖLGE YAKALAR', 'DOKUN: ÖNÜNDEKİ KÜTÜĞÜ, KASAYI, KÜÇÜK DÜŞMANI VUR', 'ÇARPMADAN HEMEN ÖNCE VURURSAN KUSURSUZ', 'HAVADAKİ KAYAYA DOKUN: GERİ VURURSUN'")
rep("      drawText('HAVADA ↓ = HIZLI İNİŞ', W / 2, y0 + 37, 11, 1, 'center');\n", "      drawText('HAVADA ↓ = HIZLI İNİŞ', W / 2, y0 + 37, 11, 1, 'center');\n      drawText('DOKUN = VUR', W / 2, y0 + 50, 8, 1, 'center');\n", 2)
rep("/* v3 · obstacle fit:", open('scripts/v11b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p50 ok')
