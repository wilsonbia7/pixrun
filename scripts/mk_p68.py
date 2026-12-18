# V19-A · PATRON DÜELLOSU, HEDEFE DOKUNMA, ALTIN DÜZELTMELERİ, HİLE MENÜSÜ (v19a.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

R = [
    # coins on the realm's and the cave's (burgu) road stood at y 0: half sunk in the road; at running height like every other line
    ("for (let z = z0 + 8; z < zT0 - 2; z += 2) addCoin(0, z, 0);", "for (let z = z0 + 8; z < zT0 - 2; z += 2) addCoin(0, z, 0.7);", 1),
    ("for (let z = z0 + 6; z < zT0 - 2; z += 2) addCoin(0, z, 0);", "for (let z = z0 + 6; z < zT0 - 2; z += 2) addCoin(0, z, 0.7);", 1),
    ("addCoin(seq[Math.floor(k / 5) % seq.length], z, 0);", "addCoin(seq[Math.floor(k / 5) % seq.length], z, 0.7);", 2),
    ("for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, y || 0); return; }", "for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, (y || 0) + 0.7); return; }", 2),
    # the final window: a tap strikes only on the weak point; a swipe only strikes when no finger is down (a key)
    ("if (STATE === 'run' && FIN.ph === 'win' && !BTNS.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) { finAct(); return; }",
     "if (STATE === 'run' && FIN.ph === 'win' && !BTNS.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) { if (finTapOk(x, y)) finAct(); return; }", 1),
    ("function doAction__v17c(a) { if (SLC.on && FIN.ph === 'win') { if (!SLC.down) finAct(); return; } doAction__v11c(a); }",
     "function doAction__v17c(a) { if (SLC.on && FIN.ph === 'win') { if (!SLC.down && !ptr) finAct(); return; } doAction__v11c(a); }", 1),
    ("function doAction__v9a(a) { if (STATE === 'run' && FIN.ph === 'win') finAct(); doAction__v8c(a); }",
     "function doAction__v9a(a) { if (STATE === 'run' && FIN.ph === 'win') { if (!ptr) finAct(); return; } doAction__v8c(a); }", 1),
    ("drawText('KAYDIR YA DA DOKUN: VUR!'", "drawText('ZAYIF NOKTAYA DOKUN!'", 1),
    # renames for v19a.js
    ("function chCounter() {", "function chCounter__v19a() {", 1),
    ("function finOpen(who) {\n  finOpen__v15c(who);", "function finOpen__v19a(who) {\n  finOpen__v15c(who);", 1),
    ("function realmCoinK() { let k = realmCoinK__v17c();", "function realmCoinK__v19a() { let k = realmCoinK__v17c();", 1),
    ("function toMenu() { RACE.on = false;", "function toMenu__v19a() { RACE.on = false;", 1),
    ("function drawLogo(cx, y) {", "function drawLogo__v19a(cx, y) {", 1),
    ("function drawMenu() {\n  if (RACE.ui)", "function drawMenu__v19a() {\n  if (RACE.ui)", 1),
    ("function onButton(id) {\n  if (/^peq", "function onButton__v19a(id) {\n  if (/^peq", 1),
    ("function tap(x, y) {\n  if (STATE === 'run' && y > 40 && FIN.ph !== 'win')", "function tap__v19a(x, y) {\n  if (STATE === 'run' && y > 40 && FIN.ph !== 'win')", 1),
    ("function hpDamage(n) {\n  if (n > 0 && STATE === 'run') {\n    if (pw('migfer1')", "function hpDamage__v19a(n) {\n  if (n > 0 && STATE === 'run') {\n    if (pw('migfer1')", 1),
    ("function dashMul() {", "function dashMul__v19a() {", 1),
    ("function startRun() { startRun__v16a();", "function startRun__v19a() { startRun__v16a();", 1),
    ("function update(dt) { update__v17a(dt); edgeUpdate(); }", "function update__v19a(dt) { update__v17a(dt); edgeUpdate(); }", 1),
    ("function drawHUD() { drawHUD__v18b(); rbHud(); }", "function drawHUD__v19a() { drawHUD__v18b(); rbHud(); }", 1),
    ("function resetRun() { resetRun__v18b();", "function resetRun__v19a() { resetRun__v18b();", 1),
]
for a, b, n in R: rep(a, b, n)
rep("/* v3 · obstacle fit:", open('scripts/v19a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p68 ok')
