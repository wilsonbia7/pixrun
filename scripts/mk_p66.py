# V18-A · İNSAN YOLDAŞLAR VE YOLDAŞ TAKILARI (v18a.js): five human companions, three trinket slots for the companion
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

R = [
    ("function loadSave() { loadSave__v14a(); petFix(); eqCalc(); }", "function loadSave__v18a() { loadSave__v14a(); petFix(); eqCalc(); }"),
    ("function xpGain(n) { xpGain__v14a(petOn('tilki')", "function xpGain__v18a(n) { xpGain__v14a(petOn('tilki')"),
    ("function petTick(dt) {", "function petTick__v18a(dt) {"),
    ("function petBuild() {", "function petBuild__v18a() {"),
    ("function petView(dt) {", "function petView__v18a(dt) {"),
    ("function petIcon(p, x, y, sc) {", "function petIcon__v18a(p, x, y, sc) {"),
    ("function drawPetPage() {", "function drawPetPage__v18a() {"),
    ("function itemIcon(it, x, y, sc) {", "function itemIcon__v18a(it, x, y, sc) {"),
    ("function eqCalc() {\n  eqCalc__v17c();", "function eqCalc__v18a() {\n  eqCalc__v17c();"),
    ("function itemLines(it) { const L = itemLines__v17c(it)", "function itemLines__v18a(it) { const L = itemLines__v17c(it)"),
    ("function stkHit(o, perf) {\n  const g = o.gone; stkHit__v17c(o, perf);", "function stkHit__v18a(o, perf) {\n  const g = o.gone; stkHit__v17c(o, perf);"),
    ("function hpCrash(hit, o) {\n  PWR.fire =", "function hpCrash__v18a(hit, o) {\n  PWR.fire ="),
    ("function chPlace(level) {\n  if (PWR.stun)", "function chPlace__v18a(level) {\n  if (PWR.stun)"),
    ("function resetRun() { resetRun__v17c(); pwReset(); }", "function resetRun__v18a() { resetRun__v17c(); pwReset(); }"),
    ("function onButton(id) {\n  if (id === 'devOpen')", "function onButton__v18a(id) {\n  if (id === 'devOpen')"),
    # the developer inventory keeps to the hero's seven slots
    ("function devList() { return ITEMS.slice().sort(", "function devList() { return ITEMS.filter((it) => DEV_ORDER.includes(it.slot)).sort("),
    # the YOLDAŞLAR card leaves room for the trinket slots
    ("dy = top + Math.ceil(PETS.length / cols) * (ch + 4) + 6, dh = y + h - 40 - dy;", "dy = top + Math.ceil(PETS.length / cols) * (ch + 4) + 6, dh = y + h - 94 - dy;"),
]
for a, b in R: rep(a, b)
# the font: Â (A with a circumflex), shown as '?' until now in GÖLGE ÂLEMİ, RÜZGÂR
rep("'İ': ['I', 'dot'] };", "'İ': ['I', 'dot'], 'Â': ['A', 'circ'] };")
rep("  else if (mark === 'ced') { g.fillRect(2 * scale, 9 * scale, scale, scale); g.fillRect(scale, 10 * scale, scale, scale); }",
    "  else if (mark === 'ced') { g.fillRect(2 * scale, 9 * scale, scale, scale); g.fillRect(scale, 10 * scale, scale, scale); }\n  else if (mark === 'circ') { g.fillRect(2 * scale, 0, scale, scale); g.fillRect(scale, scale, scale, scale); g.fillRect(3 * scale, scale, scale, scale); }")
rep("  else if (mark === 'ced') a.push([2, 7], [1, 8]);", "  else if (mark === 'ced') a.push([2, 7], [1, 8]);\n  else if (mark === 'circ') a.push([2, -2], [1, -1], [3, -1]);")
rep("/* v3 · obstacle fit:", open('scripts/v18a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p66 ok')
