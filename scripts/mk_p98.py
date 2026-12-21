# V31-5: HD items (weapons, armour, trinkets, coin), item icons rendered from the models, a sharper UI canvas
p = 'work/index.html'
s = open(p).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (old[:80], s.count(old))
    s = s.replace(old, new)

items = open('scripts/v31items.js').read()
rep('const GEO = {};', items + '\nconst GEO = {};')
rep('function coinGeo() {\n  const m = new MB();\n  m.cylZ(24, 0xb8761a', 'function coinGeo__v5() {\n  const m = new MB();\n  m.cylZ(24, 0xb8761a')
rep('function wepModel__v12b(m, fam, r, left) {\n', 'function wepModel__v12b(m, fam, r, left) {\n  if (!MB_LOD) return hdWep(m, fam, r, left);\n')
rep('function itemIcon(it, x, y, sc) {\n  const c = it && icoMake(it);', """function itemIcon(it, x, y, sc) {
  const h = it && hdIcon(it);
  if (h) { const sm0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; const d = 16 * (sc || 1); ctx.drawImage(h, Math.round(x) - 0.5, Math.round(y) - 0.5, d + 1, d + 1); ctx.imageSmoothingEnabled = sm0; return; }
  const c = it && icoMake(it);""")
# the 2D layer keeps its layout in UI pixels but is backed by up to 3× as many real ones, so icons and portraits stay sharp
rep('  cvs.width = W; cvs.height = H;\n  ctx.imageSmoothingEnabled = false;',
    '  const UIK = Math.max(1, Math.min(3, SCALE));\n  cvs.width = W * UIK; cvs.height = H * UIK;\n  ctx.setTransform(UIK, 0, 0, UIK, 0, 0);\n  ctx.imageSmoothingEnabled = false;')
# the gear screen draws its icons larger now that they hold the detail
rep("const isc = sw >= 36 ? 2 : 1, io", "const isc = Math.min(2, (sw - 4) / 16), io")
rep("itemIcon(it, cx + Math.round(tw / 2 - 8), cy + 3, 1);", "itemIcon(it, cx + Math.round(tw / 2 - 10), cy + 1, 1.25);")
open(p, 'w').write(s)
print('mk_p98 ok')
