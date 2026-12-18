# V18-B · YARIŞ GÜÇLERİ VE YARIŞ PATRONLARI (v18b.js): race powers that push the ghost back, race bosses at 2, 5 and 9 km
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

R = [
    ("function ghTick(dt) {", "function ghTick__v18b(dt) {"),
    ("function drawHUD() { drawHUD__v16a(); ghHud(); }", "function drawHUD__v18b() { drawHUD__v16a(); ghHud(); }"),
    ("function resetRun() { resetRun__v18a(); PETR.huT = 3; PETR.shT = 0; }", "function resetRun__v18b() { resetRun__v18a(); PETR.huT = 3; PETR.shT = 0; }"),
    # the ghost stands where it is less the penalty, on the road, in the HUD and in the result
    ("const a = ghAt(RACE.g, runTime), lead = dist - a.d;", "const a = ghAtP(runTime), lead = dist - a.d;"),
    ("a = ghAt(RACE.g, runTime);", "a = ghAtP(runTime);"),
    ("fmtKm(RACE.g.dist)", "fmtKm(RACE.g.dist - (RACE.pen || 0))"),
    ("const win = dist > RACE.g.dist;", "const win = dist > RACE.g.dist - (RACE.pen || 0);"),
    ("him: RACE.g.dist", "him: RACE.g.dist - (RACE.pen || 0)"),
]
for a, b in R: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v18b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p67 ok')
