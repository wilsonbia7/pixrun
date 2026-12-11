# v6-G · theme audit: crystal moon instead of the ringed planet, stone reliquaries instead of energy crates, core sign texts, the power-up
# bag decides in every world; the core's lasers, vents, pads, pipes and sentries become stone, bronze and crystal
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function planetCanvas() {", "function planetCanvas__v6() {")
rep("  let type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula",
    "  let type = randomPU();   // (v6g) the bag decides in every world")
rep("function coreShards(o, x, wz) { addShards(Math.random() < 0.25 ? 2 : 1, x, 0.8, wz); floatText('ÇEKİRDEK!', W / 2, H * 0.4, 1.1, 0.8); }",
    "function coreShards(o, x, wz) { addShards(Math.random() < 0.25 ? 2 : 1, x, 0.8, wz); floatText('KRİSTAL SANDIK!', W / 2, H * 0.4, 1.1, 0.8); }")
rep("function buildNebProp(name) {", "function buildNebProp__v6g(name) {")
rep("function gateCanvas(name) {", "function gateCanvas__v6g(name) {")
# the laser gate's far-off flicker goes with the lasers (the crystal gate stands still)
rep("} else if (o.kind === 'lasergate') { const u = o.obj.userData;", "} else if (o.kind === 'lasergate__v6g') { const u = o.obj.userData;")
rep("['JETON', '+' + fmtInt(coinsRun), 9]", "['ALTIN', '+' + fmtInt(coinsRun), 9]")
# the debug jump clears the opening world card (test shots used to show BÖLGE 1 HARABE ORMANI in other worlds)
rep("lastKm = Math.floor(d / 1000); updateDayNight(); curTheme = themeAt(d); spawnAll();",
    "lastKm = Math.floor(d / 1000); updateDayNight(); curTheme = themeAt(d); WCARD.th = -1; spawnAll();")
for a, b in [('Lazer Bariyeri', 'Kristal Saçak'), ('Terminal Boru Hattı', 'Devrik Sütun'), ('Süzülen Gözcü Küre', 'Süzülen Bekçi Kristali'),
             ('Röle Lambası', 'Kristal Fener'), ('Manyetik İvme Platformu', 'Kut Taşı'), ('Yerçekimi İtme Rampası', 'Kristal Damarlı Rampa'),
             ('Yaylı Fırlatma Rampası', 'Kristal Çiçeği'), ('Zemin Menfezi', 'Yel Kuyusu'), ('Enerji Çekirdeği Sandığı', 'Kristal Sandık'),
             ('Yıldız Feneri Dubası', 'Taş Kandil'), ('Enerji Çeşmesi', 'Işık Pınarı')]:
    rep("name: '" + a + "'", "name: '" + b + "'")
rep("/* v3 · obstacle fit:", open('scripts/v6g.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p26 ok')
