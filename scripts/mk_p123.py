"""V36: the interface at the screen's own resolution over the pixel world: letters (v36text.js, art/uifont.py) and the bricks (v36ui.js)."""
import io, sys
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
J = lambda n: io.open('scripts/' + n, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p123: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
rep("const UIB = '\"PxB\"", J('v37uiart.js') + J('v36text.js') + J('v36ui.js') + "const UIB = '\"PxB\"")
# the old letters and bricks step aside. Sentinels keep the new ones (which stand first in the file) untouched
OLD = ['uiFont(px, title)', 'uiW(str, px, title)', 'ut(str, x, y, px, col, al, o, title, g)', 'textW(str, scale)', 'drawTextRaw(g, str, x, y, tone, scale, st)', 'fitTxt(s, room)', 'fxText(str, x, y, px, alpha, cols, rot)',
       'ubx(x, y, w, h, r, a, b, line, lw)', 'R(g, x, y, w, h, t)', 'dim()', 'uorn(x, y, w, h)', 'panel(x, y, w, h)', 'ubt(label, x, y, w, h, id, k, o)', 'button(label, x, y, w, h, id, primary)', 'chip(x, y, w, h, id, l1, l2, on, tone)', 'rarFrame(x, y, w, h, r, sel)',
       'uic(k, x, y, r, c, sh)', 'tamD(k, x, y, r, c, w)', 'itImg(it, x, y, s)', 'ucell(it, x, y, s, o)', 'ulines(tx, x, y, w, px, c, n)', 'ubar(x, y, w, h, k, a, b)', 'matC(i, x, y, n, need)', 'goldC(x, y, n, bad)', 'powD(x, y, px, al, v)', 'uhead(t, back, o)', 'udot(x, y)', 'costS(C, cx, y)', 'bimg(i, x, y, w, h)',
       'udisc(x, y, r, c0, c1, rim)', 'skIcon(id, x, y, r, col, sh)', 'cupIcon(x, y, c)']
i0 = s.index("const UIB = '\"PxB\"")
head, tail = s[:i0], s[i0:]
for f in OLD:
    a = 'function ' + f
    n = tail.count(a)
    if n == 1: tail = tail.replace(a, 'function ' + f.replace('(', '__v34(', 1)); continue
    if head[:head.index('/* ===== V36 · letters')].count(a) == 1: head = head.replace(a, 'function ' + f.replace('(', '__v34(', 1), 1); continue
    print('mk_p123: %d x %s' % (n, a)); sys.exit(1)
for a in ['const usec = (t', 'const uarr = (x, y, s, d, id)']:
    if tail.count(a) != 1: print('mk_p123: %d x %s' % (tail.count(a), a)); sys.exit(1)
    tail = tail.replace(a, a.replace(' = ', '__v34 = ', 1))
a = "function drawText(str, x, y, tone = 5, scale = 1, align = 'left', outline = -1, g = ctx) {"
assert tail.count(a) == 1; tail = tail.replace(a, a.replace('drawText(', 'drawText__v34('))
s = head + tail
rep("const UC = { gold: '#e6bd72', hi: '#ffe2a0', txt: '#f6ecd6', mut: '#b6aa98', bad: '#ff7a62', ok: '#8fe07a', ink: '#120d18', cy: '#8fd8ff' };", "const UC = { gold: '#e8c486', hi: '#ffe9bf', txt: '#f3eee2', mut: '#a3adc8', bad: '#ff8a76', ok: '#9fdcae', ink: '#070a16', cy: '#a8d8ec' };")
rep("const RBG = [['#5c5864', '#2e2b36'], ['#2f6f86', '#173442'], ['#6a47b8', '#2e1d58'], ['#b07a22', '#4e3108']], RLN = ['#a8a4b0', '#6ad8f4', '#b48aff', '#ffd45a'];", "const RBG = [['#38405e', '#181d32'], ['#1f506e', '#0f2136'], ['#4b3490', '#1b1540'], ['#8e5c22', '#33200f']], RLN = ['#a4aec6', '#72cbe8', '#b795ff', '#ffcb62'];")
rep("  const UIK = Math.max(1, Math.min(3, SCALE));\n", "  const UIK = Math.max(1, Math.min(3, SCALE));   // V36: letters and plates at the screen's own resolution\n")
# the old pages were drawn for letters of this very size: no enlargement
a = s.index('function uscale(f) {'); b = s.index('\n', a); s = s[:a] + 'function uscale(f) { f(); }' + s[b:]
# a finger is wider than a button: the exact one first, else the nearest within 9 units
rep("  for (let i = BTNS.length - 1; i >= 0; i--) { const b = BTNS[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { onButton(b.id); return; } }\n", "  { const b = btnAt(x, y); if (b) { onButton(b.id); return; } }\n")
rep("function hudL__", "function hudL__") if 'function hudL__' in s else None
rep("function panel__v34(", """function btnAt(x, y, fg) {
  let back = null, best = null, bd = 9; for (let i = BTNS.length - 1; i >= 0; i--) { const b = BTNS[i]; if (fg && !b.fg) continue; const full = b.w >= W - 2 && b.h >= H - 2, dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h), d = Math.hypot(dx, dy); if (full) { if (!back) back = b; continue; } if (d === 0 && !back) return b; if (d < bd && !back) { bd = d; best = b; } } return best || back;
}
function panel__v34(""")
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p123 ok')
