# V19-B · YOLDAŞLAR VE EŞYALAR YENİDEN (v19b.js): animal companions rebuilt, model portraits, item icons as outlined pixel art
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function quadModel(o) {", "function quadModel__v19b(o) {"),
    ("function birdModel(o) {", "function birdModel__v19b(o) {"),
    ("function wispModel(o) {", "function wispModel__v19b(o) {"),
    ("function petView(dt) {\n  if (PETV.id !== (SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '')) petBuild();\n  const M = PETV.M;\n  if (!M || M.kind !== 'human')", "function petView__v19b(dt) {\n  if (PETV.id !== (SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '')) petBuild();\n  const M = PETV.M;\n  if (!M || M.kind !== 'human')"),
    ("function petIcon(p, x, y, sc) {\n  if (p.kind !== 'human')", "function petIcon__v19b(p, x, y, sc) {\n  if (p.kind !== 'human')"),
    ("function itemIcon(it, x, y, sc) {\n  if (!PITEM_DEF[it.fam])", "function itemIcon__v19b(it, x, y, sc) {\n  if (!PITEM_DEF[it.fam])"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v19b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p69 ok')
