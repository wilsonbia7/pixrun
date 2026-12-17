# V10-B · BELİRGİN GÜÇLENDİRMELER (v10b.js): bigger power-ups with halo and tall light column, edge flash on pickup
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function puModel(type) {\n  if (type === 'kut')", "function puModel__v10b(type) {\n  if (type === 'kut')")
rep("function puAnim(dt) {\n  for (const p of PUS)", "function puAnim__v10b(dt) {\n  for (const p of PUS)")
rep("function puBurst(p) {\n  puBurst__v5(p);", "function puBurst__v10b(p) {\n  puBurst__v5(p);")
rep("function drawHUD() {\n  drawHUD__v9g();", "function drawHUD__v10b() {\n  drawHUD__v9g();")
rep("function obsObj(kind) {", "function obsObj__v10b(kind) {")
rep("/* v3 · obstacle fit:", open('scripts/v10b.js').read() + "\n/* v3 · obstacle fit:")
print('mk_p48 ok')
open(p, 'w').write(s)
