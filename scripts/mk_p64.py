# V17-A · YOL KENARI (v17a.js): every land's own road edge (kerb and lights), instanced
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

rep("function update(dt) { update__v16a(dt); ghTick(dt); }", "function update__v17a(dt) { update__v16a(dt); ghTick(dt); }")
rep("/* v3 · obstacle fit:", open('scripts/v17a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p64 ok')
