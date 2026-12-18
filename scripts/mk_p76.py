# V21-F: GİZLİ MAĞARA, a rune in the road and a door at the roadside open a short hidden cave with a chest (scripts/v21f.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function makeProp(name) { return name.startsWith('ayr:')", "function makeProp__v26(name) { return name.startsWith('ayr:')"),
    ("function tgPlan(z0, nb) {\n  if (Math.random === GEN.f)", "function tgPlan__v26(z0, nb) {\n  if (Math.random === GEN.f)"),
    ("function resetSpawner(z0) { resetSpawner__v25(z0);", "function resetSpawner__v26(z0) { resetSpawner__v25(z0);"),
    ("function update(dt) {\n  update__v25(dt);", "function update__v26(dt) {\n  update__v25(dt);"),
    ("function tunnelK() {\n", "function tunnelK__v26() {\n"),
    ("function addProp(p, z, side, sc) { if (Math.abs(p.x) < 18 && inCave(z, 4)) return;", "function addProp__v26(p, z, side, sc) { if (Math.abs(p.x) < 18 && inCave(z, 4)) return;"),
    ("function bookUnread() { return (SAVE.bk & ~SAVE.bkRead) & 2047; }", "function bookUnread__v26() { return (SAVE.bk & ~SAVE.bkRead) & 2047; }"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21f.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p76 ok')
