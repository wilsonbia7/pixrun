# V15-D · YILDIZ VADİSİ (v15d.js): the ninth land, always last in a loop of nine (27 km), the story's ninth chapter
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("const NTH = 8;", "const NTH = 9;")
# its colours: indigo night to silver, sage steppe grass, star-iron gold to white, felt red-ochre, slate, a violet dusk
rep("      ...ramp(3, 0.22, 0.46, 285, 270, 0.035, 0.055, 0.045)]\n  ];",
    "      ...ramp(3, 0.22, 0.46, 285, 270, 0.035, 0.055, 0.045)],\n"
    "    // 10 · Yıldız Vadisi: indigo night to pale silver, sage steppe grass, star-iron gold to white, felt red and ochre, slate, a violet dusk\n"
    "    () => [...ramp(7, 0.12, 0.9, 275, 250, 0.04, 0.07, 0.03), ...ramp(5, 0.25, 0.76, 140, 110, 0.03, 0.06, 0.05), ...ramp(4, 0.55, 0.97, 75, 95, 0.1, 0.15, 0.06),\n"
    "      ...ramp(3, 0.3, 0.62, 25, 45, 0.08, 0.13, 0.1), ...ramp(3, 0.2, 0.5, 255, 245, 0.015, 0.03, 0.02), ...ramp(3, 0.35, 0.7, 300, 330, 0.06, 0.1, 0.08)]\n  ];")
rep("function buildTex8() {\n  for (const th of [4, 5, 6, 7]) {", "function buildTex8() {\n  for (const th of [4, 5, 6, 7, 8]) {")
rep("function far8Tex() { for (const th of [4, 5, 6, 7]) TEX.far[th]", "function far8Tex() { for (const th of [4, 5, 6, 7, 8]) TEX.far[th]")
rep("function far8Bands(mkBand) {\n  for (const th of [4, 5, 6, 7]) {", "function far8Bands(mkBand) {\n  for (const th of [4, 5, 6, 7, 8]) {")
rep("function loopOrder(L) {", "function loopOrder__v15d(L) {")
rep("function worldTheme(w) { w = Math.max(0, Math.floor(w)); return loopOrder(Math.floor(w / 8))[w % 8]; }", "function worldTheme__v15d(w) { w = Math.max(0, Math.floor(w)); return loopOrder(Math.floor(w / 8))[w % 8]; }")
rep("function stLore(ch) {", "function stLore__v15d(ch) {")
rep("const ST_N = 9, ST_PLAY = 8;", "const ST_N = 9, ST_PLAY = 9;")
rep("function bookUnread() { return (SAVE.bk & ~SAVE.bkRead) & 1023; }", "function bookUnread() { return (SAVE.bk & ~SAVE.bkRead) & 2047; }")
rep("WCARD.page = th >= 0 && th < 8 && bookUnlock(th);", "WCARD.page = th >= 0 && th < 9 && bookUnlock(th === 8 ? 10 : th);")
rep("p.bit < 0 ? 'BAŞLANGIÇ' : p.bit < 8 ? 'BÖLÜM ' + (p.bit + 1) : 'SON'", "p.bit < 0 ? 'BAŞLANGIÇ' : p.bit === 10 ? 'BÖLÜM 9' : p.bit < 8 ? 'BÖLÜM ' + (p.bit + 1) : 'SON'")
rep("if (th >= 0 && th < 8 && !(r.seen", "if (th >= 0 && th < 9 && !(r.seen")
rep("d: 'TEK KOŞUDA 24 KM KOŞ', f: () => [S_().best, 24000]", "d: 'TEK KOŞUDA 27 KM KOŞ', f: () => [S_().best, 27000]")
rep("function realmPlan(z0, nb, w, free) {", "function realmPlan__v15d(z0, nb, w, free) {")
rep("function ankaPlan(z0, nb) {", "function ankaPlan__v15d(z0, nb) {")
rep("d: 'DOKUZ PATRONUN HEPSİNE SON VURUŞ'", "d: 'DOKUZ FARKLI PATRONA SON VURUŞ'")
rep("/* v3 · obstacle fit:", open('scripts/v15d.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p61 ok')
