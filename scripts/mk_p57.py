# V15-A · MAĞARA YOLLARI (v15a.js): a long themed cave before every border gallery
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function tunnelK() {", "function tunnelK__v15a() {")
rep("function addProp(p, z, side, sc) {", "function addProp__v15a(p, z, side, sc) {")
rep("function spawnAll() { spawnAll__v9f(); coinTidy(); }", "function spawnAll__v15a() { spawnAll__v9f(); coinTidy(); }")
rep("function resetRun() { resetRun__v14a();", "function resetRun__v15a() { resetRun__v14a();")
rep("/* v3 · obstacle fit:", open('scripts/v15a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p57 ok')
