# V10-A · GENİŞ KAMERA (v10a.js): wider view, camera higher and further back
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function onResized() {\n  onResizedGL();", "function onResized__v10a() {\n  onResizedGL();")
rep("function updateCamera(dt) {\n  const k = smooth", "function updateCamera__v10a(dt) {\n  const k = smooth")
rep("function ofOwned(id, k) { return k === 0", "function ofOwned__v10(id, k) { return k === 0")
rep("function trState(T) {\n  if (!T) return { own: true };", "function trState__v10(T) {\n  if (!T) return { own: true };")
rep("'GELİŞTİRME SÜRÜMÜ: CANLANMA SINIRSIZ'", "'GELİŞTİRME SÜRÜMÜ: HER ŞEY AÇIK, CANLANMA SINIRSIZ'")
rep("/* v3 · obstacle fit:", open('scripts/v10a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p47 ok')
