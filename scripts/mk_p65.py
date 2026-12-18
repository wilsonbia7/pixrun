# V17-C · EŞSİZ GÜÇLER (v17c.js): item powers, chest pity, TENGRİ SANDIĞI, the developer inventory
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

R = [
    ("function eqCalc() {\n  eqCalc__v14a();", "function eqCalc__v17c() {\n  eqCalc__v14a();"),
    ("function applyUpgrades() { applyUpgrades__v12a();", "function applyUpgrades__v17c() { applyUpgrades__v12a();"),
    ("function wStat() { const w = wStat__v13b();", "function wStat__v17c() { const w = wStat__v13b();"),
    ("function itemLines(it) {", "function itemLines__v17c(it) {"),
    ("function strike() {\n  if (STK.cd > 0", "function strike__v17c() {\n  if (STK.cd > 0"),
    ("function stkHit(o, perf) {\n  const g = o.gone; stkHit__v14a(o, perf);", "function stkHit__v17c(o, perf) {\n  const g = o.gone; stkHit__v14a(o, perf);"),
    ("function hpCrash(hit, o) {\n  if (EQS.ef.itme", "function hpCrash__v17c(hit, o) {\n  if (EQS.ef.itme"),
    ("function hpDamage(n) {\n  if (n > 0 && STATE === 'run' && petOn('kut')", "function hpDamage__v17c(n) {\n  if (n > 0 && STATE === 'run' && petOn('kut')"),
    ("function chPlace(level) {\n  if (EQS.ef.sersem", "function chPlace__v17c(level) {\n  if (EQS.ef.sersem"),
    ("function realmCoinK() { return realmCoinK__v12a()", "function realmCoinK__v17c() { return realmCoinK__v12a()"),
    ("function activatePU(t, p) { activatePU__v9a(t, p);", "function activatePU__v17c(t, p) { activatePU__v9a(t, p);"),
    ("function keyDrop(why) {", "function keyDrop__v17c(why) {"),
    ("function finImpact() {\n  const k = FIN.kind;", "function finImpact__v17c() {\n  const k = FIN.kind;"),
    ("function doAction(a) { if (SLC.on && FIN.ph === 'win')", "function doAction__v17c(a) { if (SLC.on && FIN.ph === 'win')"),
    ("function milestones() { milestones__v14a();", "function milestones__v17c() { milestones__v14a();"),
    ("function resetRun() {\n  resetRun__v16a();", "function resetRun__v17c() {\n  resetRun__v16a();"),
    ("function chestRoll(C, rnd) {", "function chestRoll__v17c(C, rnd) {"),
    ("function chestBuy(i, useKey) {", "function chestBuy__v17c(i, useKey) {"),
    ("function chestScene() {", "function chestScene__v17c() {"),
    ("function drawEqPage() {\n  if (CHO.on) { chestScene(); return; }\n  drawEqPage__v12b();", "function drawEqPage__v17c() {\n  if (CHO.on) { chestScene(); return; }\n  drawEqPage__v12b();"),
    ("function onButton(id) {\n  switch (id) {\n    case 'ghOpen'", "function onButton__v17c(id) {\n  switch (id) {\n    case 'ghOpen'"),
    ("function eqOpen() {", "function eqOpen__v17c() {"),
]
for a, b in R: rep(a, b)
# the power lines get their own colour
rep("/^EFSUN/.test(l) ? 9 : 15", "lnTone(l)", 2)
# a taller detail panel on TEÇHİZAT (eight lines)
rep("rowsVis = Math.max(1, Math.floor((y + h - 172 - ly) / (th + gap)))", "rowsVis = Math.max(1, Math.floor((y + h - 192 - ly) / (th + gap)))")
rep("const dy = y + h - 168, it = L[EQUI.sel];\n  R(ctx, x + 8, dy, w - 16, 108, 8); R(ctx, x + 9, dy + 1, w - 18, 106, 18);",
    "const dy = y + h - 188, it = L[EQUI.sel];\n  R(ctx, x + 8, dy, w - 16, 128, 8); R(ctx, x + 9, dy + 1, w - 18, 126, 18);")
rep("{ if (ln < 6) drawText(wl, x + 16, dy + 46 + ln * 9,", "{ if (ln < 8) drawText(wl, x + 16, dy + 46 + ln * 9,")
# the chest grid: four columns, the guarantee line, the key message
rep("const cols = 3, gap = 4, cw = Math.floor((w - 16 - gap * (cols - 1)) / cols), ch = 62, gy = top + 14;", "const cols = 4, gap = 4, cw = Math.floor((w - 16 - gap * (cols - 1)) / cols), ch = 62, gy = top + 14;")
rep("drawText('AYNISI ÇIKARSA SEVİYE ATLAR (EN ÇOK +4)', x + 16, dy + 98, 4, 1, 'left');",
    "drawText('AYNISI ÇIKARSA SEVİYE ATLAR (EN ÇOK +4)', x + 16, dy + 98, 4, 1, 'left');\n  if (C.pity) drawText('GARANTİ: ' + C.pity.n + ' AÇILIŞTA EN AZ ' + RAR[C.pity.r].n + ' (' + pityLeft(C) + ' KALDI)', x + 16, dy + 109, RAR[C.pity.r].tone, 1, 'left');")
rep("CHUI.sel = Math.min(CHEST.length - 1, CHUI.sel + 3);", "CHUI.sel = Math.min(CHEST.length - 1, CHUI.sel + 4);")
rep("CHUI.sel = Math.max(0, CHUI.sel - 3);", "CHUI.sel = Math.max(0, CHUI.sel - 4);")
rep("CHEST[CHUI.sel].gold ? 'ALTIN SANDIK ANAHTARLA AÇILMAZ'", "CHEST[CHUI.sel].gold ? CHEST[CHUI.sel].n + ' ANAHTARLA AÇILMAZ'")
rep("/* v3 · obstacle fit:", open('scripts/v17c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p65 ok')
