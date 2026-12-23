# V38-7: every page is a real place (rooms from Blender), the smithy first
import io, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page
p = Page('mk_p140'); D = os.path.dirname(os.path.abspath(__file__)) + '/'
rd = lambda f: io.open(D + f, encoding='utf-8').read()
p.old('bkd', 'v37')   # still draws the lands' own pictures (d0…d8)
for f in ('pbg', 'hubSm'): p.old(f, 'v37')
# which page is which place
p.rep("const t = SHOP.tab; if (t !== 3) pbg();", "const t = SHOP.tab; if (t !== 3) pbg('pazar', 'sh' + t); else roomLamps('cadir');")
p.rep("ctx.fillStyle = '#1a0e12'; ctx.fillRect(0, 0, W, H); BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'choTap' }); bkd('magara', cy - 240, 290, { foot: 1 }); pxFade(0, cy - 242, W, 130, '#1a0e12', 1, 0);", "pbg('magara', 'cho'); RM.y.cho = cy + 14; BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'choTap' }); pxFade(0, 0, W, 90, '#120a1c', 0.6, 0);")
p.rep("function page(t, back, none, o) { pbg();", "function page(t, back, none, o) { pbg((o && o.room) || 'masa', none);")
i = p.t.index("function drawYurt() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('yurt', 'yu');", 1)
i = p.t.index("function drawPetPage() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('oba', 'pt');", 1)
i = p.t.index("function drawUpPage() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('demir', 'up');", 1)
i = p.t.index("function drawGhPage() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('ata', 'gh');", 1)
i = p.t.index("function drawLivePage() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('oba', 'lv');", 1)
i = p.t.index("function drawProfPage() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('ata', 'pr');", 1)
i = p.t.index("function drawMeySel() {"); p.t = p.t[:i] + p.t[i:].replace("pbg();", "pbg('meydan', 'my');", 1)
i = p.t.index("function drawOba("); p.t = p.t[:i] + p.t[i:].replace("ctx.fillStyle = '#1a0e12'; ctx.fillRect(0, 0, W, H); pbg();", "pbg('oba', 'ob');", 1)
p.rep("page('GÖREVLER', 'pgClose', 'pgNone')", "page('GÖREVLER', 'pgClose', 'pgNone', { room: 'yurt' })")
p.rep("page('EN HIZLILAR', 'meyLbBack', 'meyNone', { gold: false })", "page('EN HIZLILAR', 'meyLbBack', 'meyNone', { gold: false, room: 'meydan' })")
p.rep("page('CANLI YARIŞ', back, 'lvNone', { gold: false })", "page('CANLI YARIŞ', back, 'lvNone', { gold: false, room: 'oba' })")
p.rep("page('ANSİKLOPEDİ', 'encBack', 'encNone')", "page('ANSİKLOPEDİ', 'encBack', 'encNone', { room: land ? 'masa' : 'meydan' })")
p.rep("if (!eq) pbg(); else pxFade(0, 46, W, 70, INK, 0.7, 0);", "if (!eq) pbg(HUB.tab === 'sm' ? 'demir' : 'ata', HUB.tab); else { roomLamps('cadir'); pxFade(0, 46, W, 50, INK, 0.6, 0); }")
p.rep("e = HWIN.on ? Math.min(1, dt * 11) : 1, dy = homePlain()", "e = HWIN.on && HWIN.pl === homePlain() ? Math.min(1, dt * 11) : 1, dy = homePlain()"); p.rep("HWIN.on = true; HOME.dyf =", "HWIN.on = true; HWIN.pl = homePlain(); HOME.dyf =")
p.rep("ctx.fillStyle = '#1a0e12'; ctx.fillRect(0, xh, W, H - xh); pxFill(0, Math.round(xh), W, Math.round(H - xh), [], '#2f1a21', '#1a0e12'); kilim(Math.round(xh), true);", "hideBox(xh); kilim(Math.round(xh), true);")
p.rep("ctx.fillStyle = '#1e0f14'; ctx.fillRect(0, wy, W, H - wy); hline(0, wy, W, 'rgba(236,206,146,0.7)', 'c'); dia(W / 2, wy, 3.4, '#ffe2a4');", "hideBox(wy); kilim(wy, true);")
p.rep("rh * 8 + 24, 9, 'rgba(64,38,47,0.55)', 'rgba(32,17,22,0.62)', BCL[bi] + '88')", "rh * 8 + 24, 9, 'rgba(46,26,36,0.90)', 'rgba(26,14,22,0.93)', BCL[bi] + '88')")
p.rep("c = ok ? '#2c1708' : '#a38e7c'; ut(label, x + w / 2, y + h * 0.33 - px * 0.35, px, c, 'c');", "c = ok ? '#fff2cc' : '#a38e7c', ol = ok ? '#1c0a12' : false; ut(label, x + w / 2, y + h * 0.33 - px * 0.35, px, c, 'c', ol);")
p.rep("ut(cost, x + w / 2, b, 12, ok ? '#6e3f14' : '#a38e7c', 'c'); return;", "ut(cost, x + w / 2, b, 12, ok ? '#ffd9a0' : '#a38e7c', 'c', ol); return;"); p.rep("ut(t, a + 17, b - 0.4, 13, ok ? '#4a2608' : UC.bad);", "ut(t, a + 17, b - 0.4, 13, ok ? '#ffe08a' : UC.bad, 'l', ol);")
p.rep("page('SERBEST KOŞU', 'frX', 'frNone')", "page('SERBEST KOŞU', 'frX', 'frNone', { room: ['masa', 'oba', 'magara'][FRP.tab] })")
p.rep("ctx.globalAlpha = a; dim(); ctx.globalAlpha = 1; BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'glNone', fg: true }); ctx.globalAlpha = a; bkd('meydan', 0, th, { ay: 0.55 }); pxFade(0, 0, W, th, '#1a0e12', 0.3, 0.95); ctx.globalAlpha = 1;", "ctx.globalAlpha = 1; RM.y.loot = Math.round(H * 0.36); pbg('meydan', 'loot'); BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'glNone', fg: true }); pxFade(0, 0, W, th, '#1a0e12', 0.5, 0.2);")
p.rep("ut('BİRİNİ SEÇ', W / 2, y + 2, 22, UC.hi, 'c', false, true);", "pxBand(y + 10, 26, 0.6); ut('BİRİNİ SEÇ', W / 2, y + 2, 22, UC.hi, 'c', true, true);")
i = p.t.index("function meyRes33() {"); p.t = p.t[:i] + p.t[i:].replace("dim(); bkd('meydan', 0, sh, { ay: 0.8 });", "pbg('meydan', 'mres'); bkd('meydan', 0, sh, { ay: 0.8 });", 1)
i = p.t.index("function drawEnding() {"); p.t = p.t[:i] + p.t[i:].replace("dim(); block();", "pbg(ENDP.k === 2 ? 'magara' : 'yurt', 'end'); block();", 1)
p.rep("ut(t, x + 11, y, 12, UC.gold); const a = uiW(t, 12) + 19;", "ut(t, x + 11, y, 12, UC.gold, 'l', true); const a = uiW(t, 12) + 19;")   # a section's name stands on a place now
p.rep("bkd('pazar', y, sh, { ay: 0.62 });", "bkd('pazar', y, sh > 170 ? sh - 46 : sh);"); p.rep("bkd('pazar', y, sh, { ay: 0.7 });", "bkd('pazar', y, sh > 170 ? sh - 46 : sh);"); p.rep("bkd('magara', y, sh, { ay: 0.9 }); const im = scn('s_'", "bkd('magara', y, sh - 14); const im = scn('s_'")
# the strips of V37 are gone, only the lands' pictures and the chests stay
i = p.t.index('const SCNB'); j = p.t.index('};', i); s = p.t[i:j]
for k in ('pazar', 'demirci', 'yurt', 'oba', 'meydan', 'magara'):
    s, n = re.subn(r"\b%s:\s*'[^']*',?\s*" % k, '', s); assert n == 1, k
p.t = p.t[:i] + s + p.t[j:]
p.rep("ctx.fillStyle = '#1a0e12'; ctx.fillRect(0, y, W, h); pxFill(0, y, W, h, [], '#2e1a21', '#1a0e12'); kilim(y, true); ubx(8, y + 10, W - 16, 28, 5, INK, null,", "hideBox(y); kilim(y, true); ubx(8, y + 10, W - 16, 28, 5, '#160b0f', null,")
# a PC's browser (one dot to a pixel, 430-635 dots wide) got a page as wide as that; now it is 360 units wide like a phone's
p.rep("if (SCALE > 1 && devW / SCALE < 318) SCALE--;", "if (SCALE > 1 && devW / SCALE < 318) SCALE--; if (SCALE === 1 && devW > 430) SCALE = devW / 360;")
p.rep("cvs.width = W * UIK; cvs.height = H * UIK;\n  ctx.setTransform(UIK, 0, 0, UIK, 0, 0);", "cvs.width = Math.round(W * UIK); cvs.height = Math.round(H * UIK);\n  ctx.setTransform(cvs.width / W, 0, 0, cvs.height / H, 0, 0);")
p.rep("bkd('oba', 0, ah, { ay: 0.75 });", "bkd('oba', 0, ah - 62);")   # the fire stands on top of the kam's words
# the tent behind the 3D body: gear, dress, the maker
p.rep("mode: { value: 0 }, dimB: { value: 1 }, fade: { value: 1 } };", "mode: { value: 0 }, dimB: { value: 1 }, fade: { value: 1 }, tRm: { value: null }, rm: { value: new THREE.Vector4(0, 0, 0, 0) } };")
p.rep("uniform vec4 hf, hs; uniform sampler2D tH, t3, d3,", "uniform vec4 hf, hs, rm; uniform sampler2D tRm; uniform sampler2D tH, t3, d3,")
p.rep("  // the hero\n  if (mode > 0.5 && mode < 1.5)", """  // a page of his own: the tent stands there in place of the cliff
  if (rm.z > 0.5) { L = vec2(0.0); q = p - rm.xy; q.y = q.y < 0.0 ? -1.0 - q.y : q.y; q.x = q.x < 0.0 ? -1.0 - q.x : q.x > 299.0 ? 599.0 - q.x : q.x; q.y = q.y > 649.0 ? 1299.0 - q.y : q.y; col = texture2D(tRm, (q + 0.5) / vec2(300.0, 650.0)).rgb; vec2 e = (p - vec2(res.x * 0.5, rm.w)) / vec2(46.0, 9.0); col *= 1.0 - 0.42 * step(dot(e, e), 1.0) * step(1.5, mode); }
  // the hero
  if (mode > 0.5 && mode < 1.5)""")
p.rep("  for (int i = 0; i < 34; i++) { float fi = float(i), sp = 9.0", "  if (rm.z < 0.5) for (int i = 0; i < 34; i++) { float fi = float(i), sp = 9.0")
p.rep("if (body) homeBody(); fsPass(homeMat, HOME.R);", "roomBack(q, e); if (body) homeBody(); fsPass(homeMat, HOME.R);")
p.t = p.t.replace("function init() {\n  loadSave();", rd('v38roomart.js').rstrip('\n') + '\n' + rd('v38rooms.js').rstrip('\n') + '\nfunction init() {\n  loadSave();', 1)
p.done()
