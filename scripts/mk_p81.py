# V23-A: ÇEVRİMİÇİ (Supabase): anonymous account, the clean-run queue, SIRALAMA (week, all time, cups) and player cards.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
rep("function drawMenu() {", "function drawMenu__v30() {")
rep("function onButton(id) {", "function onButton__v30(id) {")
rep("function startRun() {", "function startRun__v30() {")
rep("function doRevive() {", "function doRevive__v30() {")
rep("function finishRun() {", "function finishRun__v30() {")
rep("function chtBare() {", "function chtBare__v30() {")
rep("function update(dt) { update__v27(dt);", "function update__v30(dt) { update__v27(dt);")
rep("/* v3 · obstacle fit:", open('scripts/v23a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p81 ok')
