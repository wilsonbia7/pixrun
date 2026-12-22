#!/usr/bin/env python3
# V33: the interface: new boxes under the old pages, a new main menu, KAHRAMAN, PATRON MEYDANI, the spoils, the land bar
import os, base64
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
for f in ['R', 'dim', 'panel', 'button', 'chip', 'rarFrame', 'drawEqPage', 'drawMeySel', 'drawMeyPage', 'drawMenu', 'onButton', 'updateCamera', 'drawEncPage', 'drawHUD__v8h', 'hpHud', 'drawDashHud', 'pgDrawToast', 'yqPanel', 'syncGlitch__v8c']: rep('function %s(' % f, 'function %s__v32(' % f)
B = ['drawMenu__v5', 'drawCharSel', 'drawUpBtn', 'drawBookBtn', 'drawMisBtn', 'drawShopBtn', 'drawStoryBtn', 'drawEqBtn', 'drawChestBtn', 'drawLvBtns', 'drawPetBtn', 'drawEncBtn', 'drawGhBtn', 'drawNetBtn', 'drawLiveBtn', 'drawMeyBtn', 'drawCreBtn']   # the old menu's pieces are drawn by menu33
for f in B: rep('function %s(' % f, 'function %s__v32(' % f)
rep("function drawHUD() { v30DrawLines(); drawHUD__v41(); }", "function drawHUD() { v30DrawLines(); drawHUD__v41(); drawLand(); }")
rep("if (ITEM[id]) { SAVE.inv[id] = Math.max(1, SAVE.inv[id] || 0); L.push(PG_ITEM[k].n); } L.push(CUP_N[2] + ' KUPA'); }", "L.push(CUP_N[2] + ' KUPA'); }")   # the boss's own item is now one of the three spoils
rep("drawText('YETENEKLER', W / 2, y + 8, 9, 2, 'center', 8);", "drawText('GÜÇLENDİRME', W / 2, y + 8, 9, 2, 'center', 8);")
P = os.path.join(HERE, '..', 'art', 'out', 'boss'); pic = ', '.join("%s: 'data:image/webp;base64,%s'" % (f[:-5], base64.b64encode(open(os.path.join(P, f), 'rb').read()).decode()) for f in sorted(os.listdir(P)) if f.endswith('.webp'))
code = open(os.path.join(HERE, 'v33ui.js'), encoding='utf-8').read() + ''.join('function %s() {}\n' % f for f in B)
rep("8, 78 + i * 11, ", "10, 112 + i * 14, ", 4)
a = "function calibrateObs() {"; rep(a, 'const BPIC = { ' + pic + ' };\n' + code + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p108 ok')
