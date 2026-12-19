# V24-A: DÖVÜŞ DERİNLİĞİ: rage bar and special strike per weapon family, dodge roll, combo chain, fourth stage and last breath.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
for f in ['arnHit(dmg, how)', 'arnRage()', 'arnHurt(n, what)', 'arnNear(h)', 'arnStun(txt, k)', 'arnStart(who)', 'arnEnd(hard)', 'arnHud()', 'arnPlan(k)', 'tap(x, y)']:
    rep('function ' + f + ' {', 'function ' + f.replace('(', '__v32(', 1) + ' {')
rep("function update(dt) { update__v31(dt);", "function update__v32(dt) { update__v31(dt);")
# the boss bar: a fourth stage in the name and a mark at 12 %
rep("drawText(D.name + (ARN.st > 1 ? (ARN.st === 2 ? ' · II' : ' · III') : ''), W / 2, by - 12, ARN.st >= 3 ? 12 : 9, 1, 'center', 8);",
    "drawText(D.name + (['', '', ' · II', ' · III', ' · IV · CAN HAVLİ'][ARN.st] || ''), W / 2, by - 12, ARN.st >= 3 ? 12 : 9, 1, 'center', 8);")
i = s.index("ARN.st >= 3 ? '#e8402c'"); a = "for (const t of [0.33, 0.66])"; j = s.index(a, i); assert j - i < 400
s = s[:j] + "for (const t of [0.12, 0.33, 0.66])" + s[j + len(a):]
rep("/* v3 · obstacle fit:", open('scripts/v24a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p83 ok')
