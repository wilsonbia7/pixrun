# V24-B: ZORLUK VE ÖDÜL: three difficulties with their own attacks, the bosses' own items, cups, kill counts and best times.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
for f in ['arnStage()', 'arnPlan(k)', 'arnHurt(n, what)', 'arnNear(h)', 'arnStart(who)', 'drawEncPage()', 'arnDmgK()', 'arnRageK()', 'arnIWin()', 'arnSpBonus()', 'arnComboBonus()', 'arnComboSave()', 'arnOnPerfect()']:
    rep('function ' + f + ' {', 'function ' + f.replace('(', '__v33(', 1) + ' {')
rep("function update(dt) { update__v32(dt);", "function update__v33(dt) { update__v32(dt);")
# the bosses' items never come out of a chest
rep("ITEMS.filter((it) => it.r === r && (!C.fams", "ITEMS.filter((it) => !it.boss && it.r === r && (!C.fams")
rep("ITEMS.filter((q) => q.r === C.pity.r && (!C.fams", "ITEMS.filter((q) => !q.boss && q.r === C.pity.r && (!C.fams")
# the developer inventory grid grows with the eleven boss items (12 rows, not 10)
rep("th = clamp(Math.floor(avail / 10) - gap, 20, 34);", "th = clamp(Math.floor(avail / Math.ceil(L.length / cols)) - gap, 18, 34);")
rep("const dy = gy + 10 * (th + gap) + 4, it = L[DEVI.sel];", "const dy = gy + Math.ceil(L.length / cols) * (th + gap) + 4, it = L[DEVI.sel];")
rep("/* v3 · obstacle fit:", open('scripts/v24b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p84 ok')
