# V9-B · KIYAFETLER, İZLER, PAZAR (v9b.js): four outfits per character (a recolouring of the same model through RECOL, patched
# into P(); the faces are built with it off), the outfit row over the character's name, thirteen trails made of the game's own
# particles, and the PAZAR page (trails for star shards, a Kut talisman for a fixed 1.000 gold).
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function P(geo, c, x, y, z, sx, sy, sz, rx, ry, rz, vary, smooth) {\n  let g = geo.clone();",
    "let RECOL = null;   // V9-B: while the hero is built, an outfit's colour map\nfunction P(geo, c, x, y, z, sx, sy, sz, rx, ry, rz, vary, smooth) {\n  if (RECOL) c = RECOL(c);\n  let g = geo.clone();")
rep("function faceParts(m, o) {", "function faceParts__v9b(m, o) {")
rep("function robeRepaint() {", "function robeRepaint__v9b() {")
rep("function buildHero(ci) {", "function buildHero__v9b(ci) {")
rep("function updateParts(dt) {", "function updateParts__v9b(dt) {")
rep("function drawCharSel() {", "function drawCharSel__v9b() {")
rep("function loadSave() { loadSave__v9a(); pgFix(); }", "function loadSave__v9b() { loadSave__v9a(); pgFix(); }")
rep("function startRun() { startRun__v9a(); pgStart(); }", "function startRun__v9b() { startRun__v9a(); pgStart(); }")
rep("function drawMenu() {\n  if (PGUI.open)", "function drawMenu__v9b() {\n  if (PGUI.open)")
rep("function onButton(id) {\n  if (id === 'pgNone')", "function onButton__v9b(id) {\n  if (id === 'pgNone')")
rep("/* v3 · obstacle fit:", open('scripts/v9b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p42 ok')
