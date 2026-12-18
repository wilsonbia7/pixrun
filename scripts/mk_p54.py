# V13-A · SENİN KAHRAMANIN (v13a.js): the hero made in the menu, armour shown on it, two new ready characters (BÖRÜ ALP, UMAY KAMI)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function loadSave() { loadSave__v12b(); chestFix(); }", "function loadSave__v13a() { loadSave__v12b(); chestFix(); }")
rep("function onButton(id) {\n  if (id === 'choTap') { choTap(); return; }", "function onButton__v13a(id) {\n  if (id === 'choTap') { choTap(); return; }")
rep("function drawMenu() {\n  drawMenu__v12b();", "function drawMenu__v13a() {\n  drawMenu__v12b();")
rep("/* v3 · obstacle fit:", open('scripts/v13a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p54 ok')
