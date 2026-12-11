# v7-A · power-ups come round on time (a second pass over every stretch the spawner lays down; Kut on its own clock) and the
# YETENEKLER page: gold buys longer power-ups, five levels each (v7a.js)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function activatePU(t, p) {", "function activatePU__v7(t, p) {")
rep("function onButton(id) {", "function onButton__v7(id) {")
rep("function drawMenu() { drawMenu__v5(); drawCharSel(); }", "function drawMenu__v7() { drawMenu__v5(); drawCharSel(); }")
rep("function addPU(lane, z, y) {", "function addPU__v7(lane, z, y) {")
rep("function spawnAll() {", "function spawnAll__v7() {")
rep("SP.nextPU = gz + speedFor(gz) * rnd(24, 32);", "", 2)   # addPU sets the next one now
rep("/* v3 · obstacle fit:", open('scripts/v7a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p28 ok')
