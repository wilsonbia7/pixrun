# V9-F · PARA DÜZENİ (v9f.js): after the spawner a tidy pass puts the coins where they can be taken: running-height coins inside a
# jump become one arc on the jump itself, lines end a reaction distance before a train / oncoming train / wall, coins inside an
# obstacle go.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function spawnAll() {\n  const c0 = SP.cursor;\n  spawnAll__v7();", "function spawnAll__v9f() {\n  const c0 = SP.cursor;\n  spawnAll__v7();")
rep("/* v3 · obstacle fit:", open('scripts/v9f.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p45 ok')
