/* ===== V12-B · SANDIKLAR, ANAHTARLAR, GÖRÜNÜŞLER: five family chests in the PAZAR (KESKİN, AĞIR, OKÇU, ZIRH, TILSIM;
   1.500 gold, odds 70 / 22 / 7 / 1 from SIRADAN to İLAHİ) and the ALTIN SANDIK (6.000 gold, any family, 0 / 55 / 35 / 10).
   A sandık anahtarı opens a family chest for free: it drops now and then from a strike (about 1 in 80 breaks) and always
   from a beaten boss. A duplicate raises the item's level (+12 % each, up to +4); at the top it turns into 300 gold.
   The opening: the chest shakes, the lid flies, a beam in the rarity's colour, the item rises; İLAHİ adds rays and a fanfare.
   Weapon looks (GÖRÜNÜŞ) are bought with star shards and repaint the held weapon. ===== */
const CHEST = [
  { k: 'keskin', n: 'KESKİN SANDIK', fams: ['kilic', 'hancer', 'cift', 'mizrak', 'kamci'], cost: 1500, odds: [70, 22, 7, 1], col: ['#6a4426', '#c8d0da', '#8a929c'] },
  { k: 'agir', n: 'AĞIR SANDIK', fams: ['topuz', 'balta', 'balyoz', 'tirpan'], cost: 1500, odds: [70, 22, 7, 1], col: ['#4a3a2e', '#8a8f96', '#b07a3a'] },
  { k: 'okcu', n: 'OKÇU SANDIĞI', fams: ['yay', 'arbalet', 'sapan', 'bumerang', 'asa'], cost: 1500, odds: [70, 22, 7, 1], col: ['#5a3a22', '#d8b04a', '#2e6a4a'] },
  { k: 'zirh', n: 'ZIRH SANDIĞI', fams: ['migfer', 'zirh', 'eldiven', 'bot'], cost: 1500, odds: [70, 22, 7, 1], col: ['#3a3446', '#9a8cae', '#b02a3a'] },
  { k: 'tilsim', n: 'TILSIM SANDIĞI', fams: ['pelerin', 'tilsim'], cost: 1500, odds: [70, 22, 7, 1], col: ['#2a1a22', '#e8c050', '#8a5cff'] },
  { k: 'altin', n: 'ALTIN SANDIK', fams: null, cost: 6000, odds: [0, 55, 35, 10], col: ['#7a5a1a', '#ffcf3a', '#fff0c0'], gold: true }
];
const LV_MAX = 5, DUP_GOLD = 300;
Object.assign(SAVE, { keys: 0, wskin: '', wskins: [], chests: 0 });
function chestFix() {
  if (!(SAVE.keys >= 0)) SAVE.keys = 0; SAVE.keys = Math.floor(SAVE.keys);
  if (!Array.isArray(SAVE.wskins)) SAVE.wskins = []; SAVE.wskins = SAVE.wskins.filter((k) => WSKIN.some((s) => s.k === k));
  if (typeof SAVE.wskin !== 'string' || (SAVE.wskin && !wsOwn(SAVE.wskin))) SAVE.wskin = '';
}
function loadSave() { loadSave__v12b(); chestFix(); }
// a roll from a chest: rarity by its odds, then an item of that rarity from its families
function chestRoll(C, rnd) {
  rnd = rnd || Math.random;
  let u = rnd() * 100, r = 0; for (; r < 3; r++) { if (u < C.odds[r]) break; u -= C.odds[r]; }
  const pool = ITEMS.filter((it) => it.r === r && (!C.fams || C.fams.includes(it.fam)));
  return pool[Math.floor(rnd() * pool.length)];
}
// give it: new, a level up, or gold at the top level
function chestGive(it) {
  const lv = SAVE.inv[it.id] || 0;
  if (!lv) { SAVE.inv[it.id] = 1; return { kind: 'new', lv: 1 }; }
  if (lv < LV_MAX) { SAVE.inv[it.id] = lv + 1; return { kind: 'up', lv: lv + 1 }; }
  SAVE.coins += DUP_GOLD; return { kind: 'gold', lv };
}
// ---- the opening scene (drawn over the menu) ----
const CHO = { on: false, t: 0, C: null, it: null, res: null, ph: 'shake', parts: [] };
function chestBuy(i, useKey) {
  const C = CHEST[i]; if (!C || CHO.on) return false;
  if (useKey) { if (C.gold || SAVE.keys < 1) return false; SAVE.keys--; }
  else { if (SAVE.coins < C.cost) { SHOP.msg = 'ALTIN YETMİYOR: ' + fmtInt(C.cost - SAVE.coins) + ' DAHA'; SHOP.msgT = 1.8; sfx('deny'); buzz(30); return false; } SAVE.coins -= C.cost; }
  const it = chestRoll(C), res = chestGive(it);
  SAVE.chests = (SAVE.chests || 0) + 1; writeSave(); invFix(); eqCalc();
  Object.assign(CHO, { on: true, t: 0, C, it, res, ph: 'shake', parts: [] });
  sfx('click'); buzz(20);
  return true;
}
function chestDraw(x, y, s, C, lid, shake) {
  const [wood, band, gem] = C.col, P = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + px * s + shake), Math.round(y + py * s), Math.ceil(w * s), Math.ceil(h * s)); };
  // body
  P(0, 8, 24, 12, '#1b1427'); P(1, 9, 22, 10, wood); P(1, 13, 22, 1, '#1b1427');
  P(4, 9, 2, 10, band); P(18, 9, 2, 10, band); P(1, 17, 22, 2, band);
  P(10, 10, 4, 5, band); P(11, 11, 2, 2, '#1b1427');
  // lid (lifted by `lid` 0..1)
  const ly = -lid * 9, la = lid;
  ctx.save(); ctx.globalAlpha = 1 - la * 0.15;
  P(0, 2 + ly, 24, 7, '#1b1427'); P(1, 3 + ly, 22, 5, wood); P(1, 3 + ly, 22, 1, band); P(4, 3 + ly, 2, 5, band); P(18, 3 + ly, 2, 5, band); P(11, 5 + ly, 2, 2, gem);
  ctx.restore();
}
function chestScene() {
  const dt = frameDt || 1 / 60; CHO.t += dt;
  const r = CHO.it.r, Q = RAR[r], cx = W / 2, cy = Math.round(H * 0.5), s = Math.max(4, Math.floor(Math.min(W, 360) / 50));
  ctx.fillStyle = 'rgba(8,6,14,0.86)'; ctx.fillRect(0, 0, W, H);
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'choTap' });
  drawText(CHO.C.n, cx, Math.round(H * 0.16), 9, 2, 'center', 8);
  let lid = 0, shake = 0;
  if (CHO.ph === 'shake') {
    const k = CHO.t / 1.0; shake = Math.sin(CHO.t * 50) * (1 + k * 3);
    if (Math.random() < 0.3 + k) CHO.parts.push({ x: cx + rnd(-12, 12) * s / 2, y: cy + rnd(-4, 8) * s / 2, vx: rnd(-30, 30), vy: rnd(-80, -20), t: 0, c: Q.css });
    if (CHO.t > 1.0) choBurst();
  } else lid = clamp(CHO.t / 0.25, 0, 1);
  // the beam
  if (CHO.ph !== 'shake') {
    const k = clamp(CHO.t / 0.4, 0, 1), bw = (8 + r * 5) * s * k;
    ctx.globalAlpha = 0.35 + 0.1 * Math.sin(time * 6); ctx.fillStyle = Q.css; ctx.fillRect(Math.round(cx - bw / 2), 0, Math.round(bw), cy); ctx.globalAlpha = 1;
    if (r >= 3) { ctx.save(); ctx.translate(cx, cy - 10 * s); ctx.rotate(time * 0.6); ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff0c0'; for (let i = 0; i < 12; i++) { ctx.rotate(PI / 6); ctx.fillRect(-3, 0, 6, Math.max(W, H)); } ctx.restore(); ctx.globalAlpha = 1; }
  }
  chestDraw(Math.round(cx - 12 * s), cy - 10 * s, s, CHO.C, lid, shake);
  // the sparks
  for (let i = CHO.parts.length - 1; i >= 0; i--) { const p = CHO.parts[i]; p.t += dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.2) { CHO.parts.splice(i, 1); continue; } ctx.fillStyle = p.c; ctx.globalAlpha = 1 - p.t / 1.2; ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); }
  ctx.globalAlpha = 1;
  // the item rises
  if (CHO.ph === 'open') {
    const k = smooth(clamp((CHO.t - 0.15) / 0.6, 0, 1)), is = Math.max(3, s - 1), iy = Math.round(cy - 12 * s - k * 9 * s);
    if (k > 0) { ctx.globalAlpha = k; rarFrame(Math.round(cx - 9 * is), iy - is, 18 * is, 18 * is, r, false); itemIcon(CHO.it, Math.round(cx - 8 * is), iy, is); ctx.globalAlpha = 1; }
    if (CHO.t > 0.7) {
      const ty = cy + 13 * s;
      drawText(Q.n, cx, ty, Q.tone, 2, 'center', 8);
      drawText(CHO.it.n, cx, ty + 22, 15, 2, 'center', 8);
      const rs = CHO.res, sub = rs.kind === 'new' ? 'YENİ ' + (CHO.it.slot === 'silah' ? WFAM[CHO.it.fam].n : SLOTS.find((q) => q.k === CHO.it.slot).n) : rs.kind === 'up' ? 'SEVİYE ATLADI: +' + (rs.lv - 1) : 'EN ÜST SEVİYEDE: +' + DUP_GOLD + ' ALTIN';
      drawText(sub, cx, ty + 44, rs.kind === 'new' ? 13 : 9, 1, 'center', 8);
      let ln = 0; for (const l of itemLines(CHO.it)) for (const wl of wrapText(l, Math.min(W - 30, 300), 1)) { if (ln < 7) drawText(wl, cx, ty + 60 + ln * 10, /^EFSUN/.test(l) ? 9 : 15, 1, 'center'); ln++; }
      if (CHO.t > 1.1 && Math.floor(time * 2) % 2) drawText('DOKUN: DEVAM', cx, H - 40, 4, 1, 'center');
    }
  }
}
function choBurst() {
  const r = CHO.it.r, Q = RAR[r], cx = W / 2, cy = Math.round(H * 0.5), s = Math.max(4, Math.floor(Math.min(W, 360) / 50));
  CHO.ph = 'open'; CHO.t = 0; sfx(r >= 3 ? 'record' : r >= 2 ? 'power' : 'buy'); buzz(r >= 2 ? [30, 40, 60] : 30);
  for (let i = 0; i < 40 + r * 30; i++) CHO.parts.push({ x: cx, y: cy - 2 * s, vx: rnd(-160, 160), vy: rnd(-260, -40), t: 0, c: i % 3 ? Q.css : '#fff6d8' });
}
function choTap() {
  if (CHO.ph === 'shake') { choBurst(); return; }
  if (CHO.t < 0.7) { CHO.t = 0.7; return; }
  CHO.on = false;
}
// ---- the PAZAR gets a third tab, SANDIKLAR ----
function drawShopPage() {
  if (CHO.on) { chestScene(); return; }
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'shNone' });
  const w = Math.min(W - 12, 300), h = Math.min(H - 16, 520), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('PAZAR', W / 2, y + 8, 9, 2, 'center', 8);
  ctx.drawImage(SPR.coin[0], x + 10, y + 10); drawText(fmtInt(SAVE.coins), x + 22, y + 11, 9, 1, 'left');
  shardIco(x + w - 12 - textW(fmtInt(SAVE.shards), 1) - 12, y + 9); drawText(fmtInt(SAVE.shards), x + w - 12, y + 11, 16, 1, 'right');
  const tw = Math.floor((w - 28) / 3);
  chip(x + 10, y + 30, tw, 20, 'shTab0', 'İZLER', '', SHOP.tab === 0, 9);
  chip(x + 14 + tw, y + 30, tw, 20, 'shTab1', 'KUT TILSIMI', '', SHOP.tab === 1, 9);
  chip(x + 18 + tw * 2, y + 30, tw, 20, 'shTab2', 'SANDIKLAR', '', SHOP.tab === 2, 9);
  if (SHOP.tab === 0) drawTrailTab(x, y + 58, w, y + h - 40); else if (SHOP.tab === 1) drawKutTab(x, y + 58, w, y + h - 40); else drawChestTab(x, y + 58, w, y + h - 40);
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'shClose', false);
  if (SHOP.msgT > 0) { SHOP.msgT -= frameDt || 1 / 60; drawText(SHOP.msg, W / 2, y + h + 8, /YETMİYOR/.test(SHOP.msg) ? 12 : 9, 1, 'center', 8); }
}
function keyIco(x, y) { R(ctx, x, y + 1, 5, 5, 8); R(ctx, x + 1, y + 2, 3, 3, 9); R(ctx, x + 2, y + 3, 1, 1, 8); R(ctx, x + 5, y + 3, 6, 2, 9); R(ctx, x + 8, y + 5, 1, 2, 9); R(ctx, x + 10, y + 5, 1, 2, 9); }
const CHUI = { sel: 0, odds: false };
function drawChestTab(x, top, w, bot) {
  keyIco(x + 12, top); drawText('ANAHTAR: ' + SAVE.keys, x + 26, top + 1, 9, 1, 'left');
  drawText('DOKUN: SEÇ', x + w - 12, top + 1, 4, 1, 'right');
  const cols = 3, gap = 4, cw = Math.floor((w - 16 - gap * (cols - 1)) / cols), ch = 62, gy = top + 14;
  CHUI.sel = clamp(CHUI.sel, 0, CHEST.length - 1);
  for (let i = 0; i < CHEST.length; i++) {
    const C = CHEST[i], cx = x + 8 + (i % cols) * (cw + gap), cy = gy + Math.floor(i / cols) * (ch + gap), sel = CHUI.sel === i;
    R(ctx, cx, cy, cw, ch, sel ? 9 : 8); R(ctx, cx + 1, cy + 1, cw - 2, ch - 2, sel ? 18 : 14);
    chestDraw(Math.round(cx + cw / 2 - 24), cy + 2 + (sel ? Math.round(Math.sin(time * 5)) : 0), 2, C, 0, 0);
    const nm = C.n.split(' '); nm.forEach((l, j) => drawText(l, cx + cw / 2, cy + 41 + j * 9, C.gold ? 9 : 15, 1, 'center'));
    BTNS.push({ x: cx, y: cy, w: cw, h: ch, id: 'chSel' + i });
  }
  // the chosen chest: what is in it, its odds, buy or open with a key
  const C = CHEST[CHUI.sel], dy = gy + 2 * (ch + gap) + 2, dh = bot - dy - 4;
  R(ctx, x + 8, dy, w - 16, dh, 8); R(ctx, x + 9, dy + 1, w - 18, dh - 2, 18);
  drawText(C.n, x + 16, dy + 6, C.gold ? 9 : 15, 1, 'left', 8);
  const fl = C.fams ? C.fams.map((f) => (WFAM[f] ? WFAM[f].n : SLOTS.find((q) => q.k === f).n)).join(', ') : 'HER AİLE: SİLAH, ZIRH, TILSIM';
  wrapText(fl, w - 32, 1).slice(0, 2).forEach((l, j) => drawText(l, x + 16, dy + 18 + j * 9, 4, 1, 'left'));
  drawText('OLASILIK', x + 16, dy + 40, 15, 1, 'left');
  for (let r = 0; r < 4; r++) {
    const ry = dy + 52 + r * 11, bw = Math.round((w - 140) * C.odds[r] / 100);
    drawText(RAR[r].n, x + 16, ry, RAR[r].tone, 1, 'left');
    R(ctx, x + 78, ry - 1, w - 140, 8, 8); ctx.fillStyle = RAR[r].css; ctx.fillRect(x + 79, ry, Math.max(C.odds[r] ? 1 : 0, bw - 2), 6);
    drawText('%' + C.odds[r], x + w - 16, ry, 15, 1, 'right');
  }
  drawText('AYNISI ÇIKARSA SEVİYE ATLAR (EN ÇOK +4)', x + 16, dy + 98, 4, 1, 'left');
  const bw = Math.floor((w - 40) / 2), bh = 26, by = dy + dh - bh - 6, ok = SAVE.coins >= C.cost;
  R(ctx, x + 16 + 2, by + 2, bw, bh, 8); R(ctx, x + 16, by, bw, bh, 8); R(ctx, x + 17, by + 1, bw - 2, bh - 2, ok ? 10 : 18); R(ctx, x + 17, by + bh - 4, bw - 2, 3, ok ? 17 : 14);
  drawText('AÇ', x + 26, by + 9, ok ? 7 : 4, 1, 'left', ok ? 8 : -1);
  ctx.drawImage(SPR.coin[0], x + 16 + bw - 14 - textW(fmtInt(C.cost), 1) - 12, by + 8); drawText(fmtInt(C.cost), x + 16 + bw - 10, by + 9, ok ? 7 : 4, 1, 'right', ok ? 8 : -1);
  BTNS.push({ x: x + 16, y: by, w: bw, h: bh, id: 'chBuy' });
  const kx = x + 24 + bw, kok = !C.gold && SAVE.keys > 0;
  R(ctx, kx + 2, by + 2, bw, bh, 8); R(ctx, kx, by, bw, bh, 8); R(ctx, kx + 1, by + 1, bw - 2, bh - 2, kok ? 19 : 18); R(ctx, kx + 1, by + bh - 4, bw - 2, 3, 14);
  keyIco(kx + 8, by + 9); drawText(C.gold ? 'ANAHTAR OLMAZ' : 'ANAHTARLA AÇ', kx + 22, by + 9, kok ? 7 : 4, 1, 'left');
  BTNS.push({ x: kx, y: by, w: bw, h: bh, id: 'chKey' });
}
// ---- weapon looks: bought with star shards, they repaint the held weapon (steel, trim, wood) ----
const WSKIN = [
  { k: 'kemik', n: 'KEMİK', cost: 40, steel: 0xe8dcc0, steelD: 0xb0a080, trim: 0x6a4a30, wood: 0x8a6a4a },
  { k: 'obsidyen', n: 'OBSİDYEN', cost: 60, steel: 0x3a3446, steelD: 0x1b1427, trim: 0xb02a3a, wood: 0x1b1427 },
  { k: 'varak', n: 'ALTIN VARAK', cost: 80, steel: 0xffcf3a, steelD: 0xb8902a, trim: 0xfff0c0, wood: 0x6a1a22 },
  { k: 'ay', n: 'GÜMÜŞ AY', cost: 120, steel: 0xf6f0e2, steelD: 0xa2a2a2, trim: 0x8a5cff, wood: 0x2a2140 }
];
function wsOwn(k) { return !k || allOpen() || SAVE.wskins.includes(k); }
function wepModel(m, fam, r, left) {
  const S = WSKIN.find((s) => s.k === SAVE.wskin);
  if (!S) { wepModel__v12b(m, fam, r, left); return; }
  const Q = RAR[r], keep = { steel: Q.steel, steelD: Q.steelD, trim: Q.trim };
  Q.steel = S.steel; Q.steelD = S.steelD; Q.trim = S.trim;
  try { wepModel__v12b(m, fam, r, left); } finally { Object.assign(Q, keep); }
}
function drawSkinRow(x, y, w) {
  drawText('GÖRÜNÜŞ', x + 12, y + 5, 15, 1, 'left');
  const L = [null, ...WSKIN], bw = Math.floor((w - 70 - 4 * (L.length - 1)) / L.length);
  L.forEach((S, i) => {
    const bx = x + 62 + i * (bw + 4), on = (S ? S.k : '') === SAVE.wskin, own = wsOwn(S && S.k);
    R(ctx, bx, y, bw, 16, on ? 9 : 8); R(ctx, bx + 1, y + 1, bw - 2, 14, on ? 18 : 14);
    if (S) { ctx.fillStyle = '#' + S.steel.toString(16).padStart(6, '0'); ctx.fillRect(bx + 3, y + 4, 4, 8); ctx.fillStyle = '#' + S.trim.toString(16).padStart(6, '0'); ctx.fillRect(bx + 3, y + 10, 4, 2); }
    const lab = S ? (own ? S.n.split(' ').pop().slice(0, Math.floor((bw - 12) / 6)) : String(S.cost)) : 'ASIL';
    if (S && !own) shardIco(bx + bw - 6 - textW(lab, 1) - 10, y + 4);
    drawText(lab, bx + bw - 4, y + 5, own ? 15 : SAVE.shards >= S.cost ? 16 : 4, 1, 'right');
    BTNS.push({ x: bx, y, w: bw, h: 16, id: 'wsk' + i });
  });
}
function wsPick(i) {
  const S = i ? WSKIN[i - 1] : null, k = S ? S.k : '';
  if (!wsOwn(k)) {
    if (SAVE.shards < S.cost) { EQUI.msg = 'YILDIZ YETMİYOR: ' + (S.cost - SAVE.shards) + ' DAHA'; EQUI.msgT = 1.6; sfx('deny'); return; }
    SAVE.shards -= S.cost; SAVE.wskins.push(k); EQUI.msg = S.n + ' GÖRÜNÜŞÜ SENİN'; EQUI.msgT = 1.6; sfx('buy');
  } else sfx('equip');
  SAVE.wskin = k; writeSave(); eqRebuild();
}
function drawEqPage() {
  if (CHO.on) { chestScene(); return; }
  drawEqPage__v12b();
  if (!EQS.fam) return;
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 560), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  drawSkinRow(x, y + h - 56, w);
}
// ---- keys in the run: now and then from a strike, always from a beaten boss ----
const KEYR = { n: 0 };
function keyDrop(why) {
  SAVE.keys = (SAVE.keys || 0) + 1; KEYR.n++;
  floatText('SANDIK ANAHTARI +1' + (why ? ' · ' + why : ''), W / 2, H * 0.3, 1, 1.6); sfx('kut'); buzz([20, 30, 20]);
  sparks(PL.x, PL.y + 1.6, dist + 1, 16, [0xffcf3a, 0xfff0c0, 0xb8902a], 3, 0.7, 0.08, 0.6);
}
function stkHit(o, perf) { const g = o.gone; stkHit__v12b(o, perf); if (!g && o.gone && STATE === 'run' && Math.random() < 1 / 80) keyDrop(''); }
function finImpact() { finImpact__v12b(); keyDrop('PATRON'); }
function resetRun() { resetRun__v12b(); KEYR.n = 0; }
function onButton(id) {
  if (id === 'choTap') { choTap(); return; }
  if (CHO.on) return;
  if (id === 'chOpen') { sfx('click'); shopOpen(); SHOP.tab = 2; return; }
  if (id === 'shTab2') { if (SHOP.tab !== 2) { SHOP.tab = 2; sfx('tab'); } return; }
  if (id.startsWith('chSel')) { const i = +id.slice(5); if (CHUI.sel !== i) { CHUI.sel = i; sfx('click'); } return; }
  if (id === 'chBuy') { chestBuy(CHUI.sel, false); return; }
  if (id === 'chKey') { if (CHEST[CHUI.sel].gold || SAVE.keys < 1) { SHOP.msg = CHEST[CHUI.sel].gold ? 'ALTIN SANDIK ANAHTARLA AÇILMAZ' : 'ANAHTARIN YOK: KOŞUDA BUL'; SHOP.msgT = 1.6; sfx('deny'); return; } chestBuy(CHUI.sel, true); return; }
  if (id.startsWith('wsk')) { wsPick(+id.slice(3)); return; }
  onButton__v12b(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (CHO.on) { choTap(); return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !SHOP.open || !(CHO.on || SHOP.tab === 2)) return;
  if (CHO.on) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) choTap(); return; }
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  const k = e.key;
  if (k === 'Escape' || k === 'Backspace') shopClose();
  else if (k === 'Tab') { SHOP.tab = 0; sfx('tab'); }
  else if (k === 'ArrowRight') CHUI.sel = Math.min(CHEST.length - 1, CHUI.sel + 1);
  else if (k === 'ArrowLeft') CHUI.sel = Math.max(0, CHUI.sel - 1);
  else if (k === 'ArrowDown') CHUI.sel = Math.min(CHEST.length - 1, CHUI.sel + 3);
  else if (k === 'ArrowUp') CHUI.sel = Math.max(0, CHUI.sel - 3);
  else if (k === 'Enter' || k === ' ') chestBuy(CHUI.sel, false);
}, true);
// the menu: a SANDIKLAR shortcut beside TEÇHİZAT, with the key count
function drawChestBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 202;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  chestDraw(x + 3, y + 1, 0.75, CHEST[5], 0, 0);
  drawText('SANDIKLAR', x + 24, y + 8, 9, 1, 'left');
  keyIco(x + w - 24, y + 7); drawText(String(SAVE.keys), x + w - 6, y + 8, 15, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'chOpen' });
}
function drawMenu() {
  drawMenu__v12b();
  if (!EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawChestBtn();
}
