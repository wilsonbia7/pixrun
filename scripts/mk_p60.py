# V15-C · YOL SEÇİMİ, İKİ SON, ANSİKLOPEDİ (v15c.js): the road into each chapter, two endings, the encyclopedia
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function stBoss(ch) {", "function stBoss__v15c(ch) {")
rep("function storySlots(th) {", "function storySlots__v15c(th) {")
rep("function crEnsure(kind) {", "function crEnsure__v15c(kind) {")
rep("function storyBegin(ch) {", "function storyBegin__v15c(ch) {")
rep("function storyGo() {", "function storyGo__v15c() {")
rep("function updateDayNight() {", "function updateDayNight__v15c() {")
rep("function storyFinish(won) {", "function storyFinish__v15c(won) {")
rep("function drawOver() {\n  if (!stOn()) { drawOver__v9g(); return; }", "function drawOver__v15c() {\n  if (!stOn()) { drawOver__v9g(); return; }")
rep("function drawStoryMap() {", "function drawStoryMap__v15c() {")
rep("function toMenu() { STORY.on = false;", "function toMenu__v15c() { STORY.on = false;")
rep("function finOpen(who) {", "function finOpen__v15c(who) {")
rep("function finImpact() {\n  const k = FIN.who === 'cr' && FIN.kind === 'golge';", "function finImpact__v15c() {\n  const k = FIN.who === 'cr' && FIN.kind === 'golge';")
rep("function drawMenu() {\n  if (PTUI.open)", "function drawMenu__v15c() {\n  if (PTUI.open)")
rep("function onButton(id) {\n  if (id === 'ptNone') return;", "function onButton__v15c(id) {\n  if (id === 'ptNone') return;")
rep("/* v3 · obstacle fit:", open('scripts/v15c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p60 ok')
