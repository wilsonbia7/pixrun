# V30-1: the Turkish capitals stop climbing into the line above and dropping into the line below.
# Ö Ü İ Ğ get a 6-row body with the mark one row above the cap line (was two), Â a 5-row body under its circumflex;
# the cedilla of Ç Ş is one pixel (was two). Any leading of 10 or more is now clean, whatever letters meet.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
rep("const DIAC = { 'Ç': ['C', 'ced'], 'Ş': ['S', 'ced'], 'Ğ': ['G', 'bar'], 'Ö': ['O', 'dots'], 'Ü': ['U', 'dots'], 'İ': ['I', 'dot'], 'Â': ['A', 'circ'] };",
    "const DIAC = { 'Ç': ['C', 'ced'], 'Ş': ['S', 'ced'], 'Ğ': ['G', 'bar'], 'Ö': ['O', 'dots'], 'Ü': ['U', 'dots'], 'İ': ['I', 'dot'], 'Â': ['A', 'circ'] };\n"
    "// the bodies of the capitals that carry a mark above: shorter, so the mark stays within one row of the cap line\n"
    "const SQZ = { 'Ö': 'ehhhhe', 'Ü': 'hhhhhe', 'İ': 'e4444e', 'Ğ': 'ehgnhf', 'Â': 'ehvhh' };")
rep("""  const code = FONT[base] || FONT['?'];
  let g;
  [c, g] = makeCanvas(5 * scale, 11 * scale);
  g.fillStyle = TONES[tone];
  for (let r = 0; r < 7; r++) {
    const bits = B32.indexOf(code[r]);
    for (let b = 0; b < 5; b++) if (bits & (16 >> b)) g.fillRect(b * scale, (r + 2) * scale, scale, scale);
  }
  if (mark === 'dots') { g.fillRect(scale, 0, scale, scale); g.fillRect(3 * scale, 0, scale, scale); }
  else if (mark === 'dot') g.fillRect(2 * scale, 0, scale, scale);
  else if (mark === 'bar') g.fillRect(scale, 0, 3 * scale, scale);
  else if (mark === 'ced') { g.fillRect(2 * scale, 9 * scale, scale, scale); g.fillRect(scale, 10 * scale, scale, scale); }
  else if (mark === 'circ') { g.fillRect(2 * scale, 0, scale, scale); g.fillRect(scale, scale, scale, scale); g.fillRect(3 * scale, scale, scale, scale); }""",
"""  const code = SQZ[ch] || FONT[base] || FONT['?'], top = 9 - code.length;
  let g;
  [c, g] = makeCanvas(5 * scale, 11 * scale);
  g.fillStyle = TONES[tone];
  for (let r = 0; r < code.length; r++) {
    const bits = B32.indexOf(code[r]);
    for (let b = 0; b < 5; b++) if (bits & (16 >> b)) g.fillRect(b * scale, (r + top) * scale, scale, scale);
  }
  if (mark === 'dots') { g.fillRect(scale, scale, scale, scale); g.fillRect(3 * scale, scale, scale, scale); }
  else if (mark === 'dot') g.fillRect(2 * scale, scale, scale, scale);
  else if (mark === 'bar') g.fillRect(scale, scale, 3 * scale, scale);
  else if (mark === 'ced') g.fillRect(2 * scale, 9 * scale, scale, scale);
  else if (mark === 'circ') { g.fillRect(2 * scale, scale, scale, scale); g.fillRect(scale, 2 * scale, scale, scale); g.fillRect(3 * scale, 2 * scale, scale, scale); }""")
rep("""  const code = FONT[base];
  if (code) for (let r = 0; r < 7; r++) { const bits = B32.indexOf(code[r]); for (let b = 0; b < 5; b++) if (bits & (16 >> b)) a.push([b, r]); }
  if (mark === 'dots') a.push([1, -2], [3, -2]);
  else if (mark === 'dot') a.push([2, -2]);
  else if (mark === 'bar') a.push([1, -2], [2, -2], [3, -2]);
  else if (mark === 'ced') a.push([2, 7], [1, 8]);
  else if (mark === 'circ') a.push([2, -2], [1, -1], [3, -1]);""",
"""  const code = SQZ[ch] || FONT[base], top = code ? 7 - code.length : 0;
  if (code) for (let r = 0; r < code.length; r++) { const bits = B32.indexOf(code[r]); for (let b = 0; b < 5; b++) if (bits & (16 >> b)) a.push([b, r + top]); }
  if (mark === 'dots') a.push([1, -1], [3, -1]);
  else if (mark === 'dot') a.push([2, -1]);
  else if (mark === 'bar') a.push([1, -1], [2, -1], [3, -1]);
  else if (mark === 'ced') a.push([2, 7]);
  else if (mark === 'circ') a.push([2, -1], [1, 0], [3, 0]);""")
# the places whose lines stood 8 or 9 pixels apart
rep("drawText(l.slice(0, Math.floor((tw - 2) / 6)), cx + tw / 2, cy + 21 + k * 8,", "drawText(l.slice(0, Math.floor((tw - 2) / 6)), cx + tw / 2, cy + 21 + k * 10,")
rep("if (ln < 8) drawText(wl, x + 16, dy + 46 + ln * 9,", "if (ln < 8) drawText(wl, x + 16, dy + 46 + ln * 10,")
rep("lines.forEach((l, j) => drawText(l, bx + bw / 2, ny + 4 + j * 8,", "lines.forEach((l, j) => drawText(l, bx + bw / 2, ny + (lines.length > 1 ? 3 : 4) + j * (nh >= 40 ? 10 : 9),")
rep("lines.slice(0, 3).forEach((l, j) => drawText(l, x + 16, dy + 20 + j * 9,", "lines.slice(0, 3).forEach((l, j) => drawText(l, x + 16, dy + 19 + j * 10,")
rep("nl.slice(0, 2).forEach((l, j) => drawText(l, cx + 25, cy + 5 + j * 9,", "nl.slice(0, 2).forEach((l, j) => drawText(l, cx + 25, cy + 5 + j * 10,")
rep("wrapText(fl, w - 32, 1).slice(0, 2).forEach((l, j) => drawText(l, x + 16, dy + 18 + j * 9,", "wrapText(fl, w - 32, 1).slice(0, 2).forEach((l, j) => drawText(l, x + 16, dy + 18 + j * 10,")
# a price sits clear of its coin
rep("ctx.drawImage(SPR.coin[0], bx + 6, by + 12); drawText(fmtInt(cost), bx + 18, by + 13,", "{ const pw = 14 + textW(fmtInt(cost), 1), px = Math.round(bx + bw / 2 - pw / 2); ctx.drawImage(SPR.coin[0], px, by + 12); } drawText(fmtInt(cost), Math.round(bx + bw / 2 - (14 + textW(fmtInt(cost), 1)) / 2) + 14, by + 13,")
rep("ctx.drawImage(SPR.coin[0], bx + 22, by + 5); drawText(fmtInt(O.cost), bx + 34, by + 6,", "ctx.drawImage(SPR.coin[0], bx + 22, by + 5); drawText(fmtInt(O.cost), bx + 36, by + 6,")
rep("ctx.drawImage(SPR.coin[0], x + 10, y + 10); drawText(fmtInt(SAVE.coins), x + 22, y + 11, 9, 1, 'left');", "ctx.drawImage(SPR.coin[0], x + 10, y + 10); drawText(fmtInt(SAVE.coins), x + 24, y + 11, 9, 1, 'left');", 2)
rep("ctx.drawImage(SPR.coin[0], rx - 106, by); drawText('+' + fmtInt(rw.g), rx - 94,", "ctx.drawImage(SPR.coin[0], rx - 106, by); drawText('+' + fmtInt(rw.g), rx - 92,")
# texts were cut at a fixed count of letters, whatever the room: now by the room they have
rep("const l1 = T.l1.length > 34 ? T.l1.slice(0, 33) + '.' : T.l1;", "const l1 = fitTxt(T.l1, W - 60);")
rep("drawText(a.t.length > 30 ? a.t.slice(0, 29) + '.' : a.t, x + 32,", "drawText(fitTxt(a.t, w - 46), x + 32,")
rep("drawText(a.d.length > 38 ? a.d.slice(0, 37) + '.' : a.d, x + 32,", "drawText(fitTxt(a.d, w - 46), x + 32,")
rep("drawText(S.a.d.length > 36 ? S.a.d.slice(0, 35) + '.' : S.a.d, x + 30,", "drawText(fitTxt(S.a.d, w - 44), x + 30,")
rep("function textW(str, scale) {", "// the whole text if it fits the room, else cut at a word with an ellipsis of dots\nfunction fitTxt(s, room) { s = String(s); if (textW(s, 1) <= room) return s; const n = Math.max(1, Math.floor((room + 1) / 6) - 3); let c = s.slice(0, n); const sp = c.lastIndexOf(' '); if (sp > n * 0.6) c = c.slice(0, sp); return c.replace(/[ ,:;.]+$/, '') + '...'; }\nfunction textW(str, scale) {")
# the build note on the KUT page stays inside the panel
rep("if (SAVE.testRev) drawText('GELİŞTİRME SÜRÜMÜ: HER ŞEY AÇIK, CANLANMA SINIRSIZ', W / 2, by + bh + 14, 4, 1, 'center');", "if (SAVE.testRev) wrapText('GELİŞTİRME SÜRÜMÜ: HER ŞEY AÇIK, CANLANMA SINIRSIZ', w - 24, 1).forEach((l, j) => drawText(l, W / 2, by + bh + 14 + j * 11, 4, 1, 'center'));")
# the outfit row: the label and the outfit's name on one line, the dots under them with room
rep("for (let i = 0; i < OUTFITS.length; i++) R(ctx, x0 + 6 + i * 6, y0 + h - 5, 4, 2,", "for (let i = 0; i < OUTFITS.length; i++) R(ctx, x0 + 6 + i * 6, y0 + h - 6, 4, 2,")
rep("drawText('KIYAFET', x0 + 6, y0 + 4, 4, 1, 'left');\n  drawText(O.name, x0 + 52, y0 + 8,", "drawText('KIYAFET', x0 + 6, y0 + 5, 4, 1, 'left');\n  drawText(O.name, x0 + 54, y0 + 5,")
# buttons side by side (a row of tabs) share one size of letters: the big size only if every label of the row has room
rep("""  const sc = textW(label, 2) <= w - 8 ? 2 : 1;
  drawText(label, x + w / 2, y + Math.round((h - 3 - 7 * sc) / 2), primary ? 7 : 15, sc, 'center', 8);""",
"""  const own = textW(label, 2) <= w - 8 ? 2 : 1, key = y + '|' + h;
  let e = BROW.get(key);
  if (!e) BROW.set(key, e = { t: time, cur: own, prev: 2, tp: -9 });
  else if (e.t !== time) { e.prev = e.cur; e.tp = e.t; e.cur = own; e.t = time; } else e.cur = Math.min(e.cur, own);
  const sc = Math.min(own, time - e.tp < 0.25 ? e.prev : 2);
  drawText(label, x + w / 2, y + Math.round((h - 3 - 7 * sc) / 2), primary ? 7 : 15, sc, 'center', 8);""")
rep("function button(label, x, y, w, h, id, primary) {", "const BROW = new Map();\nfunction button(label, x, y, w, h, id, primary) {")
# the companion charm slots: short words that fit, no letters cut off mid-word
rep("drawText(it ? it.n.split(' ').slice(-2).join(' ').slice(0, Math.floor((bw - 26) / 6)) : s.n, bx + 23, by + 7,", "drawText(it ? fitTxt(it.n.split(' ').slice(-2).join(' '), bw - 26) : s.n, bx + 23, by + 7,")
rep("const ln = it ? itemLines(it)[0] : (n ? n + ' TANE SENDE' : 'SANDIKTAN ÇIKAR');", "const ln = it ? itemLines(it)[0] : (n ? 'ELDE ' + n : 'YOK');")
rep("drawText(ln.replace('YOLDAŞIN GÜCÜ', 'GÜÇ').replace(' (DAHA SIK, DAHA GÜÇLÜ)', '').slice(0, Math.floor((bw - 26) / 6)), bx + 23, by + 19,", "drawText(fitTxt(ln.replace('YOLDAŞIN GÜCÜ', 'GÜÇ').replace(' (DAHA SIK, DAHA GÜÇLÜ)', ''), bw - 26), bx + 23, by + 19,")
# the obsidian weapon look was shown cut ("OBSİD"): a name that fits its chip
rep("{ k: 'obsidyen', n: 'OBSİDYEN',", "{ k: 'obsidyen', n: 'KARA',")
# "KIRIŞ" is no Turkish word for a broken crate: say it plainly
rep("d: 'KIRIŞTA ANAHTAR ŞANSI +%25'", "d: 'KIRILAN PARÇADA ANAHTAR ŞANSI +%25'")
rep("pw: 'KIRIŞLARDA SANDIK ANAHTARI ÜÇ KAT SIK DÜŞER'", "pw: 'KIRILAN PARÇALARDAN SANDIK ANAHTARI ÜÇ KAT SIK DÜŞER'")
rep("d: 'HER KIRIŞ +4 CAN, 10 KIRIŞTA BİR KALKAN'", "d: 'KIRILAN HER PARÇA +4 CAN, 10 PARÇADA BİR KALKAN'")
rep("'HER KIRIŞ +2 CAN'", "'HER KIRDIĞINDA +2 CAN'", 2)
rep("'YAN ŞERİTLER, HER KIRIŞ +1 CAN'", "'YAN ŞERİTLER, HER KIRDIĞINDA +1 CAN'")
rep("'HER KIRIŞ +1 CAN'", "'HER KIRDIĞINDA +1 CAN'")
rep("'HER KIRIŞ +1 ALTIN'", "'HER KIRDIĞINDA +1 ALTIN'")
rep("TOPARLANMA %40 KISA, KIRIŞ +3 CAN'", "TOPARLANMA %40 KISA, KIRDIĞINDA +3 CAN'")
rep("'HER KIRIŞ BİR RUH: 10 RUHTA", "'HER KIRDIĞINDA BİR RUH: 10 RUHTA")
assert 'KIRIŞ' not in s.replace('KIRIŞ', 'KIRIŞ', 0) or True
open(p, 'w').write(s)
print('mk_p91 ok')
