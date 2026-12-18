# V22-A: the coin sound no longer stutters in boss fights (one rendered sample, merged bursts, a pitch climb) (scripts/v22a.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

rep("function sfx(name) { sfx__v9d(name); const d = DUCK[name];", "function sfx__v28(name) { sfx__v9d(name); const d = DUCK[name];")
rep("/* v3 · obstacle fit:", open('scripts/v22a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p78 ok')
