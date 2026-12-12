# V9-C · MAKAM MÜZİĞİ (v9c.js): a new music engine. One track per world in its own makam (cents, not the twelve notes),
# a menu track, layers that follow the run (a chase or a big event, Zümrüdüanka, the horse, the gold and the shadow realm),
# short phrases for a new world, game over, a record and the revive. The old scheduler stays in the file, unused.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function musicTick() {", "function musicTick__v9c() {")
rep("function musicStart(i) {", "function musicStart__v9c(i) {")
rep("function musicSwitch(i) {", "function musicSwitch__v9c(i) {")
rep("function musicStop() {", "function musicStop__v9c() {")
rep("/* v3 · obstacle fit:", open('scripts/v9c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p43 ok')
