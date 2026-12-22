"""V35: the pages: painted backdrops (v35scn.js, from art/scenes.py) and every menu page anew (v36pages.js)."""
import io, sys, json, re
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
J = lambda n: io.open('scripts/' + n, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p124: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
N = J('v36pages.js'); new = re.findall(r'^function (\w+)\(', N, re.M)
for f in new:   # the page of the same name that stood before steps aside
    q = len(re.findall(r'^function %s\(' % re.escape(f), s, re.M))
    if q > 1: print('mk_p124: %d x function %s' % (q, f)); sys.exit(1)
    if q: s = re.sub(r'^function %s\(' % re.escape(f), 'function %s__v35a(' % f, s, count=1, flags=re.M)
rep('function onButton__v33__v35a(', 'function onButton__v35a(')
rep("function onResizedGL(", J('v35scn.js') + "const KITAJ = " + json.dumps(json.load(open('art/out/scn/kita.json'))) + ";\nfunction onResizedGL(")
# the numbers of a player card, for the new card
rep("function drawNetCard__v35a(", """function netCardRows(c) { const s = c.st || {}; return [['EN UZUN', fmtKm(s.best || 0)], ['EN İYİ PUAN', fmtInt(s.score || 0)], ['TOPLAM YOL', fmtKm(s.road || 0)], ['KOŞU', fmtInt(s.runs || 0)], ['PATRON', fmtInt(s.boss || 0)], ['SANDIK', fmtInt(s.chests || 0)], ['SEVİYE', fmtInt(s.lv || 1)], ['BAŞARIM', fmtInt(s.ach || 0)], ['YARIŞ', fmtInt((s.ghW || 0) + (s.lvW || 0)) + '/' + fmtInt((s.ghN || 0) + (s.lvN || 0))]]; }
function drawNetCard__v35a(""")
# a companion's portrait at its full size (128 art pixels) for its page
rep("function petThumb(p) {\n  if (PTH[p.id] !== undefined) return PTH[p.id];\n  PTH[p.id] = null;", "let PTH_B = null;\nfunction petThumb(p, big) {\n  const PK = p.id + (big ? '_b' : ''); if (PTH[PK] !== undefined) return PTH[PK];\n  PTH[PK] = null; if (big) { const t = PTH_R; PTH_R = PTH_B; PTH_B = t; }")
rep("    const S = 96;\n    if (!PTH_R) {", "    const S = big ? 256 : 96;\n    if (!PTH_R) {")
rep("const N = 32, f = S / N, [cv, gx] = makeCanvas(N, N)", "const N = big ? 128 : 32, f = S / N, [cv, gx] = makeCanvas(N, N)")
rep("    PTH[p.id] = cv;\n  } catch (e) { console.warn('petThumb', e); }\n  return PTH[p.id];", "    PTH[PK] = cv;\n  } catch (e) { console.warn('petThumb', e); }\n  if (big) { const t = PTH_R; PTH_R = PTH_B; PTH_B = t; }\n  return PTH[PK];")
# round things of the hub on the grid
s = re.sub(r"ctx\.beginPath\(\); ctx\.arc\(([^;]+?), 2\.4, 0, PI \* 2\); ctx\.fill\(\);", r"pxDot(\1);", s)
a = s.index("  { const g = ctx.createLinearGradient(0, y0 - 8, 0, xh);"); b = s.index("\n", a); s = s[:a] + "  pxFade(0, xh - 60, W, 60, '#120e1e', 0, 0.75);" + s[b:]
rep("ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.moveTo(x + 12 + q * 4, y + 5.5); ctx.lineTo(x + 12 - q * 4, y); ctx.lineTo(x + 12 - q * 4, y + 11); ctx.fill();", "pxBit(q < 0 ? 'l' : 'r', x + 10, y + 2, '#ffdf94', true);")
rep("  ubx(-4, xh, W + 8, H - xh + 10, 0, '#2a2233', '#16111c'); ctx.fillStyle = '#c89a54'; ctx.fillRect(0, xh, W, 1.2);", "  ctx.fillStyle = '#120e1e'; ctx.fillRect(0, xh, W, H - xh); pxFill(0, Math.round(xh), W, Math.round(H - xh), [], '#241b36', '#120e1e'); kilim(Math.round(xh), true);")
a = s.index("{ const g = ctx.createRadialGradient(px + ps / 2, py + ps / 2, 4,"); b = s.index("ctx.fillRect(px - 8, py - 8, ps + 16, ps + 16); }", a); s = s[:a] + "bkBox('demirci', x + 1, y + 1, w - 2, ps + 20, 60); pxGlow(px + ps / 2, py + ps / 2, ps * 0.62, RLN[it.r], 0.75);" + s[b + len("ctx.fillRect(px - 8, py - 8, ps + 16, ps + 16); }"):]
rep("ctx.fillStyle = '#ffc24a'; ctx.beginPath(); ctx.moveTo(nx + o, y + (lo ? 35 : 44)); ctx.lineTo(nx + o + 12, y + (lo ? 43 : 52)); ctx.lineTo(nx + o, y + (lo ? 51 : 60)); ctx.fill();", "ut('▸', nx + o + 2, y + (lo ? 36 : 45), 22, '#ffc24a', 'l', true);")
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p124 ok')
