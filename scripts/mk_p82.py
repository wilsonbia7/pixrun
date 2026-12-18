# V23-B: CANLI YARIŞ (Supabase Realtime broadcast rooms): rooms, lobby, synced start, live ghosts, live standings.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
rep("function ghAt(g, t) {", "function ghAt__v31(g, t) {")
rep("function ghHud() {", "function ghHud__v31() {")
rep("function drawOver() {", "function drawOver__v31() {")
rep("function drawMenu() {", "function drawMenu__v31() {")
rep("function onButton(id) { if (id.startsWith('net')", "function onButton__v31(id) { if (id.startsWith('net')")
rep("function finishRun() {", "function finishRun__v31() {")
rep("function toMenu() {", "function toMenu__v31() {")
rep("function update(dt) { update__v30(dt);", "function update__v31(dt) { update__v30(dt);")
rep("/* v3 · obstacle fit:", open('scripts/v23b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p82 ok')
