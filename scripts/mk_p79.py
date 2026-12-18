# V22-B: the main menu in two side columns around a larger hero, HİKAYE and YARIŞ under him (scripts/v22b.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

slots = [('drawUpBtn', 'up', "const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 118;"),
         ('drawBookBtn', 'bk', "const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 118;"),
         ('drawMisBtn', 'mis', "const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 146;"),
         ('drawShopBtn', 'shop', "const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 146;"),
         ('drawStoryBtn', 'st', "const w = 214, h = 24, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 174;"),
         ('drawEqBtn', 'eq', "const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 202;"),
         ('drawChestBtn', 'ch', "const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 202;"),
         ('drawPetBtn', 'pet', "const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 258,"),
         ('drawEncBtn', 'enc', "const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 286;"),
         ('drawGhBtn', 'gh', "const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 312;")]
for fn, k, line in slots:
    end = ',' if line.endswith(',') else ';'
    rep(line, "const { w, h, x, y } = msl('%s')%s" % (k, end))
rep("function drawStoryBtn() {\n  const { w, h, x, y } = msl('st');", "function drawStoryBtn__v29() {\n  const { w, h, x, y } = msl('st');")
rep("const w = 104, h = 22, y = Math.round(H * 0.07) + 230, v = lvOf(SAVE.xp), p = treePts();", "const { w, h, y } = msl('pr'), v = lvOf(SAVE.xp), p = treePts();")
rep("for (const [x, id] of [[Math.round(W / 2 - w - 3), 'prOpen'], [Math.round(W / 2 + 3), 'trOpen']]) {", "for (const [x, id] of [[msl('pr').x, 'prOpen'], [msl('tr').x, 'trOpen']]) {")
rep("const xl = Math.round(W / 2 - w - 3), xr = Math.round(W / 2 + 3);", "const xl = msl('pr').x, xr = msl('tr').x;")
rep("const fv = BASE_FOV + (DASH.t", "const fv = menuFov() + (DASH.t")
rep("function drawMenu__v5() {\n  const ly = Math.round(H * 0.07);", "function drawMenu__v5__v29() {\n  const ly = Math.round(H * 0.07);")
rep("/* v3 · obstacle fit:", open('scripts/v22b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p79 ok')
