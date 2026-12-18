# V21-D: YOL GÖREVLERİ, three road missions always open, a rank and its score bonus (scripts/v21d.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function loadSave() { loadSave__v18a();", "function loadSave__v24() { loadSave__v18a();"),
    ("function mult() { return mult__v7d()", "function mult__v24() { return mult__v7d()"),
    ("if (mult() > 1) { const sw", "if (mult__v24() > 1) { const sw"),
    ("function pgStart() {", "function pgStart__v24() {"),
    ("function pgTick() {", "function pgTick__v24() {"),
    ("function pgEnd() {", "function pgEnd__v24() {"),
    ("function arnHitTxt(how) {", "function arnHitTxt__v24(how) {"),
    ("function usePU(t) {\n  usePU__v5(t);", "function usePU__v24(t) {\n  usePU__v5(t);"),
    ("function drawBig() { drawBig__v9a();", "function drawBig__v24() { drawBig__v9a();"),
    ("function drawPause() {", "function drawPause__v24() {"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21d.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p74 ok')
