# V8-E · Erlik'in Yeraltı (v8e_erlik.js: the land kit of theme 5, its boss Erlik'in Elçisi, its event MAĞARA ÇÖKÜYOR!, the Kormos)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v8e_erlik.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p36 ok')
