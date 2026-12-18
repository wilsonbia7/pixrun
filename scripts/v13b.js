/* ===== V13-B · HESAP SEVİYESİ, YETENEK AĞACI, PROFİL: experience from the road (1 per 5 m), from strikes (+5 a break) and from
   bosses (+300); a level gives one point; three branches of five nodes (SAVAŞÇI, KOŞUCU, KAM) give lasting power on top of the
   equipment (EQS). The gold-bought YETENEKLER stay as they are. A PROFİL page shows the hero, the level and the lifetime numbers. ===== */
const LV_CAP = 30;
const xpNeed = (L) => 300 + 150 * L;   // from level L to L+1
function lvOf(xp) { let L = 1; while (L < LV_CAP && xp >= xpNeed(L)) { xp -= xpNeed(L); L++; } return { L, x: xp, need: L < LV_CAP ? xpNeed(L) : 0 }; }
const TREE = [
  { n: 'SAVAŞÇI', tone: 12, nodes: [
    { id: 'w1', n: 'KESKİN GÖZ', max: 3, d: 'VURUŞ MENZİLİ +%5', fx: (S, k) => { S.rng += 5 * k; } },
    { id: 'w2', n: 'ÇEVİK EL', max: 3, d: 'TOPARLANMA SÜRESİ -%5', fx: (S, k) => { S.cd += 5 * k; } },
    { id: 'w3', n: 'KAN BAĞI', max: 3, d: 'HER KIRIŞ +1 CAN', fx: (S, k) => { S.theal += k; } },
    { id: 'w4', n: 'YILDIRIM DOKUNUŞU', max: 1, d: 'VURUŞ YAN ŞERİTLERE SEKER (YILDIRIM)', fx: (S) => { S.ef.yildirim = (S.ef.yildirim || 0) + 1; } },
    { id: 'w5', n: 'ALP ÖFKESİ', max: 1, d: 'VURUŞ BİR PARÇA DAHA DELER', fx: (S) => { S.tpierce += 1; } }
  ] },
  { n: 'KOŞUCU', tone: 11, nodes: [
    { id: 'k1', n: 'SAĞLAM BEDEN', max: 3, d: 'EN ÇOK CAN +10', fx: (S, k) => { S.hp += 10 * k; } },
    { id: 'k2', n: 'RÜZGAR', max: 3, d: 'ALTIN +%5', fx: (S, k) => { S.gold += 5 * k; } },
    { id: 'k3', n: 'UZUN SOLUK', max: 3, d: 'GÜÇLENDİRME SÜRESİ +%5', fx: (S, k) => { S.pu += 5 * k; } },
    { id: 'k4', n: 'TOPARLANMA', max: 3, d: 'CAN YENİLENMESİ +%20', fx: (S, k) => { S.regen += 20 * k; } },
    { id: 'k5', n: 'SON NEFES', max: 1, d: 'ÖLÜMCÜL DARBEDE BİR KEZ 1 CANLA KALIRSIN', fx: (S) => { S.ef.nefes = (S.ef.nefes || 0) + 1; } }
  ] },
  { n: 'KAM', tone: 16, nodes: [
    { id: 'm1', n: 'KUT IŞIĞI', max: 3, d: 'ALINAN HASAR -%4', fx: (S, k) => { S.def += 4 * k; } },
    { id: 'm2', n: 'SANDIK AVCISI', max: 3, d: 'KIRIŞTA ANAHTAR ŞANSI +%25', fx: (S, k) => { S.tkey += k; } },
    { id: 'm3', n: 'RUH KALKANI', max: 1, d: 'ÇARPINCA ENGELİ İTERSİN (İTME)', fx: (S) => { S.ef.itme = (S.ef.itme || 0) + 1; } },
    { id: 'm4', n: 'ATA RUHU', max: 1, d: 'KOVALAYANI SERSEMLETİRSİN', fx: (S) => { S.ef.sersem = (S.ef.sersem || 0) + 1; } },
    { id: 'm5', n: 'ALBASTI LANETİ', max: 1, d: 'KÜÇÜK DÜŞMANLAR ZEHİRLENİR', fx: (S) => { S.ef.zehir = (S.ef.zehir || 0) + 1; } }
  ] }
];
const TNODE = {}; TREE.forEach((b, bi) => b.nodes.forEach((n, i) => { n.b = bi; n.i = i; TNODE[n.id] = n; }));
const TREE_RESET = 500;
Object.assign(SAVE, { xp: 0, tree: {} });
function treeFix() {
  SAVE.xp = Number.isFinite(SAVE.xp) && SAVE.xp > 0 ? Math.floor(SAVE.xp) : 0;
  const t = SAVE.tree && typeof SAVE.tree === 'object' && !Array.isArray(SAVE.tree) ? SAVE.tree : {}, o = {};
  for (const id in TNODE) { const v = t[id]; if (Number.isInteger(v) && v > 0) o[id] = Math.min(v, TNODE[id].max); }
  SAVE.tree = o;
  // more spent than earned (an old or edited save): give the points back
  if (treeSpent() > lvOf(SAVE.xp).L - 1) SAVE.tree = {};
}
const treeRank = (id) => SAVE.tree[id] || 0;
function treeSpent() { let n = 0; for (const id in SAVE.tree) n += SAVE.tree[id]; return n; }
function treePts() { return lvOf(SAVE.xp).L - 1 - treeSpent(); }
function treeCan(id) { const n = TNODE[id]; if (treeRank(id) >= n.max || treePts() <= 0) return false; return n.i === 0 || treeRank(TREE[n.b].nodes[n.i - 1].id) > 0; }
function treeBuy(id) { if (!treeCan(id)) return false; SAVE.tree[id] = treeRank(id) + 1; writeSave(); eqCalc(); return true; }
function treeReset() { if (!treeSpent() || SAVE.coins < TREE_RESET) return false; SAVE.coins -= TREE_RESET; SAVE.tree = {}; writeSave(); eqCalc(); return true; }
// the tree on top of the equipment: added into EQS after the items, then the caps and health again
function eqCalc() {
  eqCalc__v13b();
  const S = EQS; S.theal = 0; S.tpierce = 0; S.tkey = 0;
  for (const id in SAVE.tree) TNODE[id].fx(S, SAVE.tree[id]);
  S.def = Math.min(60, S.def); S.cd = Math.min(45, S.cd);
  HP.max = 100 + S.hp; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') HP.v = HP.max; else HP.v = Math.min(HP.v, HP.max);
  applyUpgrades();
  return S;
}
function wStat() { const w = wStat__v13b(); w.heal += EQS.theal || 0; w.pierce += EQS.tpierce || 0; return w; }
function loadSave() { loadSave__v13b(); treeFix(); eqCalc(); }

/* ---- experience ---- */
const XPR = { d: 0, run: 0, up: 0 };
function xpGain(n) {
  if (!(n > 0)) return;
  const L0 = lvOf(SAVE.xp).L;
  SAVE.xp += n; XPR.run += n;
  const L1 = lvOf(SAVE.xp).L;
  if (L1 > L0) { XPR.up += L1 - L0; bigText('SEVİYE ' + L1 + '!', 1.4); floatText('+1 YETENEK PUANI', W / 2, H * 0.36, 1, 1.6); sfx('record'); buzz([20, 40, 20]); writeSave(); }
}
function milestones() {
  milestones__v13b();
  if (STATE === 'run') { const k = Math.floor(dist / 5); if (k > XPR.d) { xpGain(k - XPR.d); XPR.d = k; } }
}
function resetRun() { resetRun__v13b(); XPR.d = 0; XPR.run = 0; XPR.up = 0; }
function stkHit(o, perf) {
  const g = o.gone; stkHit__v13b(o, perf);
  if (!g && o.gone && STATE === 'run') { xpGain(5); if (EQS.tkey && Math.random() < EQS.tkey * 0.25 / 80) keyDrop(''); }
}
function finImpact() { finImpact__v13b(); xpGain(300); }

/* ---- the level badge, the bar ---- */
function lvBar(x, y, w, h, tone) {
  const v = lvOf(SAVE.xp), k = v.need ? v.x / v.need : 1;
  R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 18); R(ctx, x + 1, y + 1, Math.round((w - 2) * k), h - 2, tone || 9);
}
function lvBadge(x, y, L) { R(ctx, x, y, 22, 16, 8); R(ctx, x + 1, y + 1, 20, 14, 19); R(ctx, x + 2, y + 2, 18, 12, 9); drawText(String(L), x + 11, y + 5, 8, 1, 'center'); }

/* ---- YETENEK AĞACI page ---- */
const TRUI = { open: false, sel: 'w1', msg: '', msgT: 0 };
function drawTreePage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'trNone' });
  const nh = Math.max(36, Math.min(46, Math.floor((H - 16 - 196) / 5))), w = Math.min(W - 12, 320), h = 196 + 5 * nh, x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('YETENEK AĞACI', W / 2, y + 8, 9, 2, 'center', 8);
  const v = lvOf(SAVE.xp);
  lvBadge(x + 10, y + 30, v.L);
  drawText(v.need ? fmtInt(v.x) + ' / ' + fmtInt(v.need) + ' XP' : 'EN YÜKSEK SEVİYE', x + 38, y + 30, 15, 1, 'left');
  lvBar(x + 38, y + 40, w - 120, 6, 9);
  const p = treePts();
  drawText(p > 0 ? p + ' PUAN' : '0 PUAN', x + w - 10, y + 34, p > 0 ? 13 : 4, 1, 'right');
  const cw = Math.floor((w - 20) / 3), top = y + 56;
  TREE.forEach((b, bi) => {
    const cx = x + 10 + bi * cw;
    drawText(b.n, cx + cw / 2, top, b.tone, 1, 'center', 8);
    b.nodes.forEach((n, i) => {
      const ny = top + 12 + i * nh, bx = cx + 3, bw = cw - 6, bh = nh - 8, r = treeRank(n.id), can = treeCan(n.id), open = n.i === 0 || treeRank(b.nodes[i - 1].id) > 0;
      if (i) R(ctx, cx + cw / 2 - 1, ny - 8, 2, 8, r || open ? b.tone : 4);
      const sel = TRUI.sel === n.id;
      R(ctx, bx, ny, bw, bh, sel ? 9 : 8); R(ctx, bx + 1, ny + 1, bw - 2, bh - 2, r ? 19 : open ? 14 : 18);
      if (r) R(ctx, bx + 1, ny + 1, 3, bh - 2, b.tone);
      const lines = wrapText(n.n, bw - 8, 1).slice(0, 2);
      lines.forEach((l, j) => drawText(l, bx + bw / 2, ny + 4 + j * 8, r ? 9 : open ? 15 : 4, 1, 'center'));
      for (let q = 0; q < n.max; q++) R(ctx, bx + bw / 2 - n.max * 4 + q * 8 + 1, ny + bh - 7, 6, 4, q < r ? b.tone : 8);
      if (can) { R(ctx, bx + bw - 7, ny + 2, 5, 5, 13); R(ctx, bx + bw - 6, ny + 4, 3, 1, 8); R(ctx, bx + bw - 5, ny + 3, 1, 3, 8); }
      if (!open) lockIco(bx + bw - 13, ny + bh - 15);
      BTNS.push({ x: bx, y: ny, w: bw, h: bh, id: 'trSel_' + n.id });
    });
  });
  // the chosen node
  const n = TNODE[TRUI.sel], b = TREE[n.b], dy = y + h - 116;
  R(ctx, x + 10, dy, w - 20, 74, 8); R(ctx, x + 11, dy + 1, w - 22, 72, 18);
  drawText(n.n, x + 18, dy + 7, b.tone, 1, 'left', 8);
  drawText(treeRank(n.id) + ' / ' + n.max, x + w - 18, dy + 7, 15, 1, 'right');
  wrapText(n.d + (n.max > 1 ? ' (HER KADEME)' : ''), w - 40, 1).slice(0, 3).forEach((l, j) => drawText(l, x + 18, dy + 22 + j * 10, 2, 1, 'left'));
  const open = n.i === 0 || treeRank(b.nodes[n.i - 1].id) > 0;
  const why = treeRank(n.id) >= n.max ? 'TAMAMLANDI' : !open ? 'ÖNCE ÜSTTEKİNİ AL' : treePts() <= 0 ? 'PUAN YOK: SEVİYE ATLA' : '';
  if (why) drawText(why, x + 18, dy + 58, 4, 1, 'left');
  else button('AL (1 PUAN)', x + w - 118, dy + 50, 100, 20, 'trBuy', true);
  const by = y + h - 34, bw = Math.floor((w - 30) / 2);
  button(treeSpent() ? 'SIFIRLA ' + TREE_RESET : 'SIFIRLA', x + 10, by, bw, 24, 'trReset', false);
  button('GERİ', x + 20 + bw, by, bw, 24, 'trBack', true);
  if (TRUI.msgT > 0) { TRUI.msgT -= frameDt || 1 / 60; drawText(TRUI.msg, W / 2, dy - 12, 9, 1, 'center', 8); }
}
function trMsg(s) { TRUI.msg = s; TRUI.msgT = 1.6; }

/* ---- PROFİL page ---- */
const PRUI = { open: false };
function drawProfPage() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'prNone' });
  const w = Math.min(W - 12, 320), h = 268, x = Math.round(W / 2 - w / 2), y = H - h - 8;
  panel(x, y, w, h);
  const ch = CHARS[SAVE.char || 0], v = lvOf(SAVE.xp), st = SAVE.st || {};
  drawText(meOn() ? ch.name : (SAVE.me.name || 'SENİN KAHRAMANIN'), W / 2, y + 8, 9, 2, 'center', 8);
  drawText(meOn() ? 'KENDİ KAHRAMANIN' : 'ŞU AN: ' + ch.name, W / 2, y + 26, 15, 1, 'center');
  lvBadge(x + 10, y + 40, v.L);
  drawText('SEVİYE ' + v.L + (v.need ? '  ·  ' + fmtInt(v.x) + ' / ' + fmtInt(v.need) + ' XP' : '  ·  EN YÜKSEK'), x + 38, y + 40, 15, 1, 'left');
  lvBar(x + 38, y + 50, w - 48, 6, 9);
  const rows = [
    ['EN İYİ PUAN', fmtInt(SAVE.best || 0)], ['EN UZUN', fmtKm(SAVE.bestDist || 0)], ['TOPLAM YOL', fmtKm(st.dist || 0)],
    ['KOŞU', fmtInt(st.runs || SAVE.runs || 0)], ['PATRON', fmtInt(st.boss || 0)], ['SANDIK', fmtInt(SAVE.chests || 0)],
    ['BAŞARIM', SAVE.ach.length + ''], ['EŞYA', Object.keys(SAVE.inv || {}).length + ''], ['AĞAÇ', treeSpent() + ' / ' + (v.L - 1)]
  ];
  const cw = Math.floor((w - 20) / 3);
  rows.forEach(([a, b], i) => {
    const cx = x + 10 + (i % 3) * cw, cy = y + 64 + Math.floor(i / 3) * 30;
    R(ctx, cx + 2, cy, cw - 4, 26, 8); R(ctx, cx + 3, cy + 1, cw - 6, 24, 18);
    drawText(a, cx + cw / 2, cy + 4, 4, 1, 'center'); drawText(b, cx + cw / 2, cy + 14, 9, 1, 'center');
  });
  // what is worn
  const gy = y + 160;
  drawText('KUŞANILAN', x + 12, gy, 15, 1, 'left');
  SLOTS.forEach((s, i) => {
    const it = eqItem(s.k), bx = x + 12 + i * Math.floor((w - 24) / 7), bs = 32;
    R(ctx, bx, gy + 10, bs, bs, 8); R(ctx, bx + 1, gy + 11, bs - 2, bs - 2, 18);
    if (it) { rarFrame(bx, gy + 10, bs, bs, it.r); itemIcon(it, bx + 8, gy + 18, 1); }
  });
  const by = y + h - 62, bw = Math.floor((w - 30) / 2);
  button('KAHRAMANI DÜZENLE', x + 10, by, bw, 24, 'prEdit', false);
  button('YETENEK AĞACI', x + 20 + bw, by, bw, 24, 'prTree', false);
  button('GERİ', x + 10, y + h - 32, w - 20, 24, 'prBack', true);
}

/* ---- the menu row: PROFİL (left), AĞAÇ (right) ---- */
function drawLvBtns() {
  const w = 104, h = 22, y = Math.round(H * 0.07) + 230, v = lvOf(SAVE.xp), p = treePts();
  for (const [x, id] of [[Math.round(W / 2 - w - 3), 'prOpen'], [Math.round(W / 2 + 3), 'trOpen']]) {
    R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
    BTNS.push({ x, y, w, h, id });
  }
  const xl = Math.round(W / 2 - w - 3), xr = Math.round(W / 2 + 3);
  lvBadge(xl + 3, y + 3, v.L); drawText('PROFİL', xl + 30, y + 5, 9, 1, 'left'); lvBar(xl + 30, y + 14, w - 36, 4, 9);
  for (let q = 0; q < 3; q++) R(ctx, xr + 5 + q * 5, y + 14 - q * 4, 4, 4 + q * 4, [12, 11, 16][q]);
  drawText('AĞAÇ', xr + 24, y + 8, 9, 1, 'left');
  if (p > 0) { R(ctx, xr + w - 24, y + 5, 18, 12, 13); drawText('+' + p, xr + w - 15, y + 8, 8, 1, 'center'); }
}
function drawMenu() {
  if (TRUI.open) { drawTreePage(); return; }
  if (PRUI.open && !CRE.open) { drawProfPage(); return; }
  drawMenu__v13b();
  if (!CRE.open && !CHO.on && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawLvBtns();
}
function onButton(id) {
  if (id === 'trNone' || id === 'prNone') return;
  if (id === 'trOpen') { sfx('click'); TRUI.open = true; return; }
  if (id === 'trBack') { sfx('click'); TRUI.open = false; return; }
  if (id.startsWith('trSel_')) { TRUI.sel = id.slice(6); sfx('tab'); return; }
  if (id === 'trBuy') { if (treeBuy(TRUI.sel)) { trMsg(TNODE[TRUI.sel].n + ' ' + treeRank(TRUI.sel) + '/' + TNODE[TRUI.sel].max); sfx('equip'); buzz(20); } else sfx('deny'); return; }
  if (id === 'trReset') { if (treeReset()) { trMsg('PUANLAR GERİ VERİLDİ'); sfx('equip'); } else { trMsg(treeSpent() ? TREE_RESET + ' ALTIN GEREK' : 'HARCANAN PUAN YOK'); sfx('deny'); } return; }
  if (id === 'prOpen') { sfx('click'); PRUI.open = true; return; }
  if (id === 'prBack') { sfx('click'); PRUI.open = false; return; }
  if (id === 'prEdit') { sfx('click'); PRUI.open = false; creOpen(); return; }
  if (id === 'prTree') { sfx('click'); PRUI.open = false; TRUI.open = true; return; }
  onButton__v13b(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (TRUI.open) { TRUI.open = false; return true; } if (PRUI.open) { PRUI.open = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !(TRUI.open || PRUI.open)) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  const k = e.key;
  if (k === 'Escape' || k === 'Backspace') { TRUI.open = PRUI.open = false; return; }
  if (!TRUI.open) return;
  const n = TNODE[TRUI.sel];
  if (k === 'ArrowUp' || k === 'ArrowDown') TRUI.sel = TREE[n.b].nodes[clamp(n.i + (k === 'ArrowUp' ? -1 : 1), 0, 4)].id;
  else if (k === 'ArrowLeft' || k === 'ArrowRight') TRUI.sel = TREE[(n.b + (k === 'ArrowLeft' ? 2 : 1)) % 3].nodes[n.i].id;
  else if (k === 'Enter' || k === ' ') onButton('trBuy');
}, true);
