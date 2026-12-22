#!/usr/bin/env python3
# V33: real typefaces; the new fight (free movement in a round arena); the fight takes the frame over while it stands
import os, base64
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read()
b64 = lambda f: base64.b64encode(open(os.path.join(HERE, '..', 'art', 'fonts', f), 'rb').read()).decode()
css = ''.join("@font-face{font-family:'%s';font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2');%s}\n" % (n, w, b64(f + '-' + r + '.woff2'), 'unicode-range:U+011E-011F,U+0130,U+015E-015F;' if r == 'latin-ext' else '') for n, w, f in (('PxB', 600, 'body'), ('PxT', 700, 'title')) for r in ('latin', 'latin-ext'))
i = s.index('</style>'); s = s[:i] + '\n' + css + s[i:]
# letters
i = s.index('function textW(str, scale) {'); j = s.index('// y = top of capital letters. outline:')
s = s[:i] + rd('v33font.js') + '''function textW(str, scale) { str = String(str); return str.length ? uiW(str, txPx(str, scale), scale >= 2) : 0; }
function drawTextRaw(g, str, x, y, tone, scale, st) { const t = scale >= 2, px = txPx(str, scale); g.font = uiFont(px, t); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const b = y + 7 * scale - (t ? 0.8 * scale : 0); if (st) { g.lineJoin = 'round'; g.lineWidth = st; g.strokeStyle = TONES[tone]; g.strokeText(str, x, b); } else { g.fillStyle = g === ctx && tone === 4 ? '#b6aa98' : g === ctx && tone === 11 ? '#8fdcec' : TONES[tone]; g.fillText(str, x, b); } }
''' + s[j:]
i = s.index("  const x0 = Math.round(align === 'center' ? x - w / 2"); j = s.index("  drawTextRaw(g, str, x0, y0, tone, scale);\n  return w;")
s = s[:i] + '''  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y0 = Math.round(y);
  if (outline >= 0) drawTextRaw(g, str, x0, y0, outline, scale, Math.max(1.6, 1.7 * scale));
''' + s[j:]
# every other place that wrote with the system's letters
rep("g.font = '900 ' + sz + 'px system-ui, Roboto, \"Segoe UI\", Arial, sans-serif';", "g.font = uiFont(sz, true);")
rep("g.font = '900 ' + Math.round(7.5 * k) + 'px system-ui, Roboto, sans-serif';", "g.font = uiFont(Math.round(9 * k));")
for a, b in (("'bold 46px monospace'", 'uiFont(50, true)'), ("'bold 54px monospace'", 'uiFont(58, true)'), ("'bold 18px monospace'", 'uiFont(20)'), ("'bold 16px monospace'", 'uiFont(18)'), ("'12px monospace'", 'uiFont(14)')): s = s.replace('g.font = ' + a, 'g.font = ' + b)
rep("function yqPanel(x, y, w, prog) {", "function yqPanel(x, y, w, prog) { if (FG.on && !prog) return;")
rep("  if (!PGT.length || STATE === 'pause') return;", "  if (!PGT.length || STATE === 'pause' || (FG.on && STATE === 'run')) return;")
# the fight
rep('function update(dt) {', 'function update__v39(dt) {')
rep('function render(dt) {', 'function render__v39(dt) {')
rep('function arnStart(who) {', 'function arnStart__v39(who) {')
rep('function arnEnd(hard) {', 'function arnEnd__v39(hard) {')
rep('function runPose(a, sf) {', 'function runPose__v39(a, sf) {')
rep('function doRevive() {', 'function doRevive__v39() {')
code = '\n'.join(rd(f) for f in ('v33fgfx.js', 'v33fight.js', 'v33bkit.js', 'v33boss.js', 'v33boss2.js', 'v33skill.js', 'v33hud.js')) + '''
function runPose(a, sf) { return FG.on ? fgHeroPose(a, sf) : runPose__v39(a, sf); }
function update(dt) {
  if (!FG.on) { update__v39(dt); return; }
  if (STATE === 'run') { fgFrame(dt); return; }
  frameDt = dt; if (FG.on && STATE !== 'pause') fxpTick(Math.min(0.05, dt) * 0.4);
  update__v16a(dt); if (MEY.on) meyTick(); if (STATE === 'menu' && FG.on) arnEnd(true);
}
function render(dt) { if (FG.on) fgRender(dt); else render__v39(dt); if (!FG.on && FG.fade > 0) { FG.fade = Math.max(0, FG.fade - dt * 1.8); fxg.fillStyle = 'rgba(8,6,14,' + FG.fade + ')'; fxg.fillRect(0, 0, fxc.width, fxc.height); } }
function doRevive() { const f = FG.on, s = STATE; if (!f) { doRevive__v39(); return; } doRevive__v20a(); if (STATE !== s) { fgRevived(); if (SAVE.testRev) NET.runRev++; } }
Object.assign(window.PIXRUN || {}, { fight(k, d) { MEY.diff = d | 0; return meySpawn(k); } });
window.__fg = { FG, FH, FB, BOS, SKD, pick: (id) => fgPick(id) };
'''
a = "function calibrateObs() {"; rep(a, code + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p104 ok')
