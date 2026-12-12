# V8-G · Taklamakan Çölü (v8g_tak.js: the land kit of theme 7, its boss the Kum Cini, its event KUM FIRTINASI!, the sand djinn)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v8g_tak.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p38 ok')
