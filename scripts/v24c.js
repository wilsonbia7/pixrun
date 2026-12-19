/* ===== v24c · PATRON MEYDANI. A new mode from the menu: fight any boss you have met, straight away, in his own land, on the
   level you choose (NORMAL, ÖFKELİ, TENGRİ as v24b opens them), against the clock. PATRON KOŞUSU fights all eleven one after
   another (a breath and +30 health between them; a fall ends it); it opens once three different bosses are beaten.
   The time is the fight's own time (from the first blow of the fight to the boss's fall, summed over a rush), so the intro, the
   finisher and the breaths between bosses do not count. A clean win (no cheat, no auto-fight) goes to the server: the table
   boss_times and the view lb_boss (docs/SUPABASE.md, block 2); SIRALAMA shows the thirty fastest for each boss and level and for
   the rush. Until that SQL has been run the game says so and keeps the times queued. ===== */
const MEY = { ui: false, tab: 'sel', sel: 0, diff: 0, on: false, list: [], i: 0, ph: 'off', wait: 0, t: 0, kills: [], res: null, bad: false,
  lbRush: false, lb: {}, lbErr: '', lbBusy: 0, msg: '', msgT: 0 };
const MEY_RUSH = ENC_BOSS.filter((k) => k !== 'golge').concat(['golge']);   // the shadow is the last
const MEY_RUSH_N = 3;   // different bosses beaten before the rush opens
function meyName(k) { return (ARN_DEF[k] && ARN_DEF[k].name) || ST_BOSS_NAME[k] || k; }
function meyOpen(k) { return allOpen() || encSeen(k) || bstCup(k) > 0; }
function meyBeaten() { return ENC_BOSS.filter((k) => bstCup(k) > 0).length; }
function meyRushOpen() { return allOpen() || meyBeaten() >= MEY_RUSH_N; }
function meyRushDiffOpen(d) { return d === 0 || allOpen() || MEY_RUSH.every((k) => bstCup(k) >= d); }
function meySay(t) { MEY.msg = t; MEY.msgT = 2.2; }
// where a boss lives: the land of the first loop whose boss he is (the shadow: the loop's last land)
function meyZ(k) {
  let th = -1;
  if (k === 'tg') th = 0;
  else for (const t in CR_SLOTS) if (CR_SLOTS[t] && CR_SLOTS[t].some((s) => s[1] === k)) th = +t;
  let w = k === 'golge' ? NTH - 1 : 0;
  if (th >= 0) for (let i = 0; i < NTH; i++) if (worldTheme(i) === th) { w = i; break; }
  return w * WORLD_LEN + 1300;
}

/* ---- the mode ---- */
function meyStart(list, diff) {
  Object.assign(MEY, { on: true, list: list.slice(), i: 0, ph: 'go', wait: 0, t: 0, kills: [], res: null, bad: netCheatOn(), diff, ui: false, rush: list.length > 1 });
  LIVE.ui = false; NET.ui = false; ENC.open = false; RACE.on = false; RACE.g = null;
  startRun();
  NET.runBad = true;
  tutorialT = 0; if (typeof YQ !== 'undefined') YQ.showT = 0; PGT.length = 0;   // no run hints or road missions over the fight   // a fight in the arena is not a run for the run boards
}
function meySpawn(k) {
  if (TG.obj) TG.obj.visible = false;
  TG.on = false;
  for (const q in CR.M) CR.M[q].root.visible = false;
  CR.on = false;
  ARN.diffNext = MEY.diff; ARN.done = null;
  if (k === 'tg') {
    tgEnsure();
    Object.assign(TG, { on: true, side: 1, zA: dist - 10, zF: dist + 900, zB: dist + 1000, st: 1, rel: -16, ph: 0, atk: [], end: true });
    TG.obj.visible = true; TG.obj.position.set(7, 0, -10);
    return arnStart('tg');
  }
  const R = crEnsure(k);
  Object.assign(CR, { on: true, kind: k, D: CRS[k], R, zA: dist - 10, zF: dist + 900, zB: dist + 1000, side: 1, atk: [], st: 1, ph: 0, end: true, U: 15, th: curTheme });
  R.root.visible = true; R.root.position.set(7, 0, -10);
  return arnStart('cr');
}
function meyTick() {
  if (MEY.msgT > 0) MEY.msgT -= Math.min(0.05, frameDt || 1 / 60);
  if (!MEY.on) return;
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  if (STATE === 'menu') { MEY.on = false; MEY.ph = 'off'; return; }   // left from the pause menu: no result
  // a fall ends it before the run's own end (no revive, no run record: the road was jumped, its distance is not a run)
  if (STATE === 'dying') { if (dyingT > 1.0) meyDone(false); return; }
  if (STATE === 'revive' || STATE === 'over') { meyDone(false); return; }
  if (STATE !== 'run') return;
  if (ARN.on && ARN.auto) MEY.bad = true;
  if (MEY.ph === 'go') { PIXRUN.jump(meyZ(MEY.list[0])); MEY.ph = 'spawn'; MEY.wait = 0.45; return; }
  if (MEY.ph === 'spawn') {
    MEY.wait -= rdt; if (MEY.wait > 0) return;
    if (!meySpawn(MEY.list[MEY.i])) { meyDone(false); return; }
    MEY.ph = 'fight'; return;
  }
  if (MEY.ph === 'fight' && !ARN.on) {
    const L = ARN.loot || { T: ARN.fT, L: [] };
    MEY.kills.push({ k: MEY.list[MEY.i], T: L.T, L: L.L || [], best: !!L.best });
    MEY.t = MEY.kills.reduce((a, b) => a + b.T, 0);
    MEY.i++;
    if (MEY.i >= MEY.list.length) { meyDone(true); return; }
    HP.v = Math.min(HP.max, HP.v + 30); HPFX.g = Math.max(HPFX.g, 0.4);
    bigText('SIRADAKİ: ' + meyName(MEY.list[MEY.i]), 1.4); floatText(MEY.i + ' / ' + MEY.list.length + '  ·  +30 CAN', W / 2, H * 0.45, 1.0, 1.4);
    MEY.ph = 'spawn'; MEY.wait = 1.6;
  }
}
function meyDone(win) {
  const rush = MEY.list.length > 1, key = rush ? 'rush' : MEY.list[0], T = Math.round(MEY.t * 10) / 10;
  let best = false;
  if (win && rush) { const B = bstOf('rush'); B.n++; if (!(B.t[MEY.diff] > 0) || T < B.t[MEY.diff]) { B.t[MEY.diff] = T; best = true; } writeSave(); }
  if (win && !rush) best = !!(MEY.kills[0] && MEY.kills[0].best);
  MEY.res = { win, rush, key, diff: MEY.diff, T, best, kills: MEY.kills.slice(), n: MEY.list.length, list: MEY.list.slice(), sent: false };
  if (win && !MEY.bad && !(SAVE.cheat && (SAVE.cheat.god || SAVE.cheat.boss))) { meyQueue(key, MEY.diff, T); MEY.res.sent = true; }
  MEY.on = false; MEY.ph = 'off';
  toMenu();
  MEY.ui = true; MEY.tab = 'res';
  sfx(win ? 'ach' : 'over');
}

/* ---- the server ---- */
function meyQueue(boss, diff, T) {
  if (!SAVE.net.bq) SAVE.net.bq = [];
  SAVE.net.bq.push({ boss, diff, ms: Math.round(T * 1000), hero: netHero(), t: Date.now() });
  if (SAVE.net.bq.length > 30) SAVE.net.bq.splice(0, SAVE.net.bq.length - 30);
  writeSave(); meyFlush();
}
async function meyFlush() {
  if (MEY.flushing || !SAVE.net.bq || !SAVE.net.bq.length || NET.off) return;
  MEY.flushing = true;
  try {
    if (!(await netAuth()) || !(await netProfile(false))) return;
    while (SAVE.net.bq.length) {
      const q = SAVE.net.bq[0];
      const r = await netReq('/rest/v1/boss_times', { method: 'POST', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ boss: q.boss, diff: q.diff, ms: q.ms, hero: q.hero, created_at: new Date(q.t).toISOString() }) });
      if (!r.ok && (r.status === 0 || r.status === 404 || r.status >= 500)) { if (r.status === 404) MEY.lbErr = 'TABLO YOK'; break; }   // offline or the table is not made yet: later
      SAVE.net.bq.shift(); writeSave();
      if (r.ok) MEY.lb = {};
    }
  } finally { MEY.flushing = false; }
}
function meyLbKey() { return (MEY.lbRush ? 'rush' : ENC_BOSS[MEY.sel]) + ':' + MEY.diff; }
async function meyLoad(force) {
  const key = meyLbKey(), [boss, d] = key.split(':'), C = MEY.lb[key];
  if (!force && C && Date.now() - C.at < 60000) return;
  MEY.lbBusy++; MEY.lbErr = '';
  try {
    if (!(await netAuth())) { MEY.lbErr = NET.off ? netOffText() : 'BAĞLANILAMADI'; return; }
    meyFlush();
    const r = await netReq('/rest/v1/lb_boss?select=user_id,name,hero,ms,wins&boss=eq.' + boss + '&diff=eq.' + d + '&order=ms.asc&limit=30');
    if (r.status === 404) { MEY.lbErr = 'TABLO YOK'; return; }
    if (!r.ok || !Array.isArray(r.j)) { MEY.lbErr = 'BAĞLANILAMADI'; return; }
    MEY.lb[key] = { at: Date.now(), rows: r.j.map((o) => ({ id: o.user_id, name: netClean(o.name), hero: o.hero || '', ms: o.ms | 0, n: o.wins | 0 })) };
  } finally { MEY.lbBusy--; }
}

/* ---- the menu button ---- */
MSL_POS.mey = [0, 6];
function meyBtnRect() { const C = mslCols(); return { x: C.xl, y: C.y0 + 6 * C.st, w: C.xr + C.cw - C.xl, h: C.h }; }
function meySwords(x, y) {
  ctx.fillStyle = '#1a0e10'; for (let i = 0; i < 9; i++) { ctx.fillRect(x + i, y + i, 2, 2); ctx.fillRect(x + 8 - i, y + i, 2, 2); }
  ctx.fillStyle = '#e8dcc0'; for (let i = 0; i < 7; i++) { ctx.fillRect(x + i, y + i, 1, 1); ctx.fillRect(x + 8 - i, y + i, 1, 1); }
  ctx.fillStyle = '#ffd23a'; ctx.fillRect(x + 6, y + 6, 3, 1); ctx.fillRect(x, y + 6, 3, 1);
}
function drawMeyBtn() {
  const { x, y, w, h } = meyBtnRect(), k = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.globalAlpha = 0.2 + 0.25 * k; R(ctx, x - 2, y - 2, w + 4, h + 4, 12); ctx.globalAlpha = 1;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#5a1a14'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#7a2a1a'; ctx.fillRect(x + 1, y + 1, w - 2, 3);
  ctx.fillStyle = '#3a0e0a'; ctx.fillRect(x + 1, y + h - 3, w - 2, 2);
  meySwords(x + 8, y + 7); meySwords(x + w - 18, y + 7);
  drawText('PATRON MEYDANI', W / 2, y + 8, 9, 1, 'center', 8);
  BTNS.push({ x, y, w, h, id: 'meyOpen' });
}

/* ---- the page ---- */
function meyPanel() { const w = Math.min(W - 12, 320), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H * 0.05)), h = Math.min(H - y - 10, 600); return { x, y, w, h }; }
function drawMeyPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'meyNone' });
  const P = meyPanel(); panel(P.x, P.y, P.w, P.h);
  if (MEY.tab === 'res' && MEY.res) drawMeyRes(P);
  else if (MEY.tab === 'lb') drawMeyLb(P);
  else drawMeySel(P);
  if (MEY.msgT > 0 && MEY.msg) { const tw = textW(MEY.msg, 1) + 16; R(ctx, Math.round(W / 2 - tw / 2), P.y + P.h - 62, tw, 16, 8); drawText(MEY.msg, W / 2, P.y + P.h - 58, 12, 1, 'center'); }
}
function drawMeySel(P) {
  const { x, y, w, h } = P;
  drawText('PATRON MEYDANI', W / 2, y + 8, 9, 2, 'center', 8);
  drawText('PATRONU SEÇ · ZORLUĞU SEÇ · SÜREYE KARŞI DÖV', W / 2, y + 28, 15, 1, 'center');
  const cols = 3, cw = Math.floor((w - 20) / cols), ch = 30, top = y + 42, n = ENC_BOSS.length;
  for (let i = 0; i < n; i++) {
    const k = ENC_BOSS[i], cx = x + 10 + (i % cols) * cw, cy = top + Math.floor(i / cols) * (ch + 3), op = meyOpen(k), sel = MEY.sel === i;
    R(ctx, cx + 2, cy, cw - 4, ch, sel ? 9 : 8); R(ctx, cx + 3, cy + 1, cw - 6, ch - 2, op ? (sel ? 14 : 19) : 18);
    const nm = op ? meyName(k) : '???';
    drawText(textW(nm, 1) > cw - 22 ? nm.split(' ').pop() : nm, cx + cw / 2 + 4, cy + 6, op ? 15 : 4, 1, 'center');
    const B = SAVE.bst && SAVE.bst[k], t = B && B.t ? B.t[MEY.diff] : 0;
    if (op) drawText(t > 0 ? fmtT(t) : '-', cx + cw / 2 + 4, cy + 17, t > 0 ? 9 : 4, 1, 'center');
    const c = bstCup(k); if (c && op) cupIcon(cx + 6, cy + 4, c);
    BTNS.push({ x: cx + 2, y: cy, w: cw - 4, h: ch, id: 'meyS' + i });
  }
  // the levels
  let yy = top + Math.ceil(n / cols) * (ch + 3) + 6;
  const k = ENC_BOSS[MEY.sel], bw = Math.floor((w - 28) / 3);
  for (let d = 0; d < 3; d++) {
    const op = diffOpen(k, d), bx = x + 10 + d * (bw + 4);
    button(op ? ARN_DIFF[d].n : 'KİLİTLİ', bx, yy, bw, 22, 'meyD' + d, MEY.diff === d);
  }
  yy += 28;
  // the chosen boss
  const B = SAVE.bst && SAVE.bst[k];
  R(ctx, x + 10, yy, w - 20, 46, 8); R(ctx, x + 11, yy + 1, w - 22, 44, 18);
  drawText(meyOpen(k) ? meyName(k) : '???', x + 18, yy + 6, 9, 1, 'left');
  drawText('YENİLDİ: ' + ((B && B.n) || 0) + ' KEZ', x + w - 18, yy + 6, 15, 1, 'right');
  for (let d = 0; d < 3; d++) { const t = B && B.t ? B.t[d] : 0, xx = x + 18 + d * Math.floor((w - 36) / 3); drawText(ARN_DIFF[d].n, xx, yy + 19, t > 0 ? ARN_DIFF[d].tone : 4, 1, 'left'); drawText(fmtT(t), xx, yy + 30, t > 0 ? 15 : 4, 1, 'left'); }
  yy += 52;
  const D = ARN_DIFF[MEY.diff];
  const txt = MEY.diff === 0 ? 'YOLDAKİ GİBİ. İLK ZAFER: TUNÇ KUPA VE ALTIN.' : MEY.diff === 1 ? 'DAHA SERT, DAHA HIZLI, KOR YAĞMURU. İLK ZAFER: ' + (PG_ITEM[k] ? PG_ITEM[k].n : 'EŞYASI') + ' VE GÜMÜŞ KUPA.' : 'ÇOK SERT, YILDIRIM VE KOR. İLK ZAFER: ALTIN KUPA, 500 ALTIN, 5 YILDIZ.';
  for (const l of wrapText(D.n + ': ' + txt, w - 28, 1).slice(0, 3)) { drawText(l, x + 14, yy, 15, 1, 'left'); yy += 10; }
  yy += 6;
  // the boss's own item, and what the rage strike of the weapon in hand is
  const by = y + h - 32 - 3 * 30, it = PG_ITEM[k], pw0 = it && PW[pgId(k)];
  if (it && yy + 50 < by) {
    const own = SAVE.inv && SAVE.inv[pgId(k)] > 0;
    R(ctx, x + 10, yy, w - 20, 50, 8); R(ctx, x + 11, yy + 1, w - 22, 48, 18);
    drawText('GANİMET', x + 18, yy + 5, 4, 1, 'left'); drawText(own ? 'SENDE' : 'ÖFKELİ ZAFERİYLE', x + w - 18, yy + 5, own ? 12 : 4, 1, 'right');
    drawText(it.n, x + 18, yy + 15, 9, 1, 'left');
    if (pw0) wrapText(pw0.n + ': ' + pw0.d, w - 36, 1).slice(0, 2).forEach((l, i) => drawText(l, x + 18, yy + 26 + i * 10, 15, 1, 'left'));
    yy += 56;
  }
  if (yy + 30 < by) {
    const S = ARN_SP[arnSpStyle()] || ARN_SP.bolt;
    for (const l of ['KIL PAYI, SAVUŞTURMA, KUSURSUZ KAÇIŞ: ÖFKE DOLAR', 'ÖFKE DOLUNCA: ' + S.name].slice(0, Math.floor((by - yy) / 10))) { drawText(l, x + 14, yy, 4, 1, 'left'); yy += 10; }
  }
  yy += 4;
  button('DÖVÜŞ!', x + 10, Math.max(yy, by), w - 20, 26, 'meyGo', true);
  const rop = meyRushOpen();
  button(rop ? 'PATRON KOŞUSU (' + MEY_RUSH.length + ')' : 'PATRON KOŞUSU · ' + meyBeaten() + '/' + MEY_RUSH_N + ' PATRON YEN', x + 10, Math.max(yy, by) + 30, w - 20, 24, 'meyRush', false);
  const hw = Math.floor((w - 24) / 2);
  button('SIRALAMA', x + 10, y + h - 32, hw, 24, 'meyLb', false);
  button('GERİ', x + 14 + hw, y + h - 32, hw, 24, 'meyBack', true);
}
function drawMeyLb(P) {
  const { x, y, w, h } = P;
  drawText('EN HIZLILAR', W / 2, y + 8, 9, 2, 'center', 8);
  const hw = Math.floor((w - 24) / 2), k = ENC_BOSS[MEY.sel];
  button(meyName(k), x + 10, y + 28, hw, 22, 'meyLbB', !MEY.lbRush);
  button('PATRON KOŞUSU', x + 14 + hw, y + 28, hw, 22, 'meyLbR', MEY.lbRush);
  const bw = Math.floor((w - 28) / 3);
  for (let d = 0; d < 3; d++) button(ARN_DIFF[d].n, x + 10 + d * (bw + 4), y + 54, bw, 20, 'meyLd' + d, MEY.diff === d);
  const C = MEY.lb[meyLbKey()], top = y + 82, rows = Math.max(1, Math.floor((h - 82 - 44) / 13));
  if (!C) {
    const t = MEY.lbBusy ? 'YÜKLENİYOR...' : MEY.lbErr === 'TABLO YOK' ? 'SUNUCUDA PATRON TABLOSU HENÜZ YOK' : MEY.lbErr || 'YÜKLENİYOR...';
    drawText(t, W / 2, top + 30, MEY.lbErr ? 12 : 15, 1, 'center');
    if (MEY.lbErr === 'TABLO YOK') drawText('SÜRELERİN SIRADA BEKLİYOR', W / 2, top + 44, 4, 1, 'center');
  } else if (!C.rows.length) drawText('HENÜZ KİMSE YOK. İLK SEN OL!', W / 2, top + 30, 15, 1, 'center');
  else C.rows.slice(0, rows).forEach((o, i) => {
    const me = o.id === SAVE.net.uid, ry = top + i * 13;
    if (me) R(ctx, x + 10, ry - 2, w - 20, 12, 14);
    drawText((i + 1) + '.', x + 22, ry, i < 3 ? [9, 15, 12][i] : 4, 1, 'right');
    drawText(o.name, x + 28, ry, me ? 9 : 15, 1, 'left');
    drawText(fmtT(o.ms / 1000), x + w - 16, ry, i < 3 ? 9 : 15, 1, 'right');
  });
  const hw2 = Math.floor((w - 24) / 2);
  button('YENİLE', x + 10, y + h - 32, hw2, 24, 'meyLbF', false);
  button('GERİ', x + 14 + hw2, y + h - 32, hw2, 24, 'meyLbBack', true);
}
function drawMeyRes(P) {
  const { x, y, w, h } = P, Q = MEY.res;
  drawText(Q.win ? 'ZAFER!' : 'YENİLDİN', W / 2, y + 10, Q.win ? 9 : 12, 3, 'center', 8);
  drawText((Q.rush ? 'PATRON KOŞUSU' : meyName(Q.key)) + ' · ' + ARN_DIFF[Q.diff].n, W / 2, y + 38, 15, 1, 'center');
  if (Q.win) {
    drawText('SÜRE ' + fmtT(Q.T), W / 2, y + 54, 9, 2, 'center', 8);
    if (Q.best) drawText('EN İYİ SÜREN!', W / 2, y + 74, 13, 1, 'center');
  } else drawText((Q.rush ? Q.kills.length + ' / ' + Q.n + ' PATRON YENİLDİ' : 'BİR DAHA DENE'), W / 2, y + 58, 15, 1, 'center');
  let yy = y + 92;
  const loot = [];
  for (const K of Q.kills) for (const l of K.L) loot.push(l);
  if (Q.rush) {
    for (const K of Q.kills.slice(-12)) { drawText(meyName(K.k), x + 18, yy, 15, 1, 'left'); drawText(fmtT(K.T), x + w - 18, yy, K.best ? 9 : 15, 1, 'right'); yy += 11; }
    yy += 4;
  }
  if (loot.length) {
    drawText('GANİMET', x + 18, yy, 9, 1, 'left'); yy += 12;
    for (const l of wrapText(loot.join(' · '), w - 36, 1).slice(0, 4)) { drawText(l, x + 18, yy, 15, 1, 'left'); yy += 10; }
    yy += 4;
  }
  if (Q.win) drawText(Q.sent ? (NET.off ? 'SÜRE SAKLANDI (ÇEVRİMDIŞI)' : 'SÜRE SIRALAMAYA GÖNDERİLDİ') : 'HİLE AÇIKKEN SÜRE SIRALAMAYA GİRMEZ', W / 2, Math.min(yy + 4, y + h - 100), 4, 1, 'center');
  const hw = Math.floor((w - 24) / 2);
  button('TEKRAR', x + 10, y + h - 62, w - 20, 26, 'meyAgain', true);
  button('SIRALAMA', x + 10, y + h - 32, hw, 24, 'meyResLb', false);
  button('MEYDAN', x + 14 + hw, y + h - 32, hw, 24, 'meyResSel', false);
}
function meyButton(id) {
  if (!id.startsWith('mey')) return false;
  if (id === 'meyNone') return true;
  sfx('click');
  if (id === 'meyOpen') { MEY.ui = true; MEY.tab = 'sel'; if (!meyOpen(ENC_BOSS[MEY.sel])) MEY.sel = 0; if (!diffOpen(ENC_BOSS[MEY.sel], MEY.diff)) MEY.diff = 0; meyFlush(); return true; }
  if (id === 'meyBack') { MEY.ui = false; return true; }
  if (id.startsWith('meyS')) {
    const i = +id.slice(4), k = ENC_BOSS[i];
    if (!meyOpen(k)) { meySay('ÖNCE YOLDA KARŞILAŞ'); sfx('deny'); return true; }
    MEY.sel = i; if (!diffOpen(k, MEY.diff)) MEY.diff = 0; return true;
  }
  if (id.startsWith('meyD')) {
    const d = +id.slice(4), k = ENC_BOSS[MEY.sel];
    if (!diffOpen(k, d)) { meySay('ÖNCE ' + ARN_DIFF[d - 1].n + ' ZORLUKTA YEN'); sfx('deny'); return true; }
    MEY.diff = d; return true;
  }
  if (id === 'meyGo') { const k = ENC_BOSS[MEY.sel]; if (!meyOpen(k)) { sfx('deny'); return true; } meyStart([k], MEY.diff); return true; }
  if (id === 'meyRush') {
    if (!meyRushOpen()) { meySay(MEY_RUSH_N + ' FARKLI PATRON YENİNCE AÇILIR'); sfx('deny'); return true; }
    if (!meyRushDiffOpen(MEY.diff)) { meySay('KOŞU BU ZORLUKTA: HEPSİNİ ÖNCE ' + ARN_DIFF[MEY.diff - 1].n + ' YEN'); sfx('deny'); return true; }
    for (const k of MEY_RUSH) { SAVE.encS = (SAVE.encS || 0) | encBit(k); }
    meyStart(MEY_RUSH, MEY.diff); return true;
  }
  if (id === 'meyLb' || id === 'meyResLb') { if (id === 'meyResLb' && MEY.res) { MEY.lbRush = MEY.res.rush; MEY.diff = MEY.res.diff; if (!MEY.res.rush) MEY.sel = Math.max(0, ENC_BOSS.indexOf(MEY.res.key)); } MEY.tab = 'lb'; meyLoad(false); return true; }
  if (id === 'meyLbB' || id === 'meyLbR') { MEY.lbRush = id === 'meyLbR'; meyLoad(false); return true; }
  if (id.startsWith('meyLd')) { MEY.diff = +id.slice(5); meyLoad(false); return true; }
  if (id === 'meyLbF') { meyLoad(true); return true; }
  if (id === 'meyLbBack' || id === 'meyResSel') { MEY.tab = 'sel'; if (!diffOpen(ENC_BOSS[MEY.sel], MEY.diff)) MEY.diff = 0; return true; }
  if (id === 'meyAgain' && MEY.res) { const Q = MEY.res; meyStart(Q.list, Q.diff); return true; }
  return true;
}

/* ---- in the run: the clock ---- */
function meyHud() {
  if (!MEY.on || STATE !== 'run') return;
  const t = MEY.t + (ARN.on && MEY.ph === 'fight' ? ARN.fT : 0);
  const s = (MEY.list.length > 1 ? (MEY.i + 1) + '/' + MEY.list.length + '  ' : '') + ARN_DIFF[MEY.diff].n + '  ' + fmtT(t);
  const tw = textW(s, 1) + 12, y = 46;   // top right, under the distance: clear of the boss bar and the rage bar
  ctx.fillStyle = 'rgba(16,10,14,0.7)'; ctx.fillRect(W - 6 - tw, y - 3, tw, 13);
  drawText(s, W - 12, y, 9, 1, 'right', 8);
}

/* ---- the wiring ---- */
function menuPlain() { return menuPlain__v34() && !MEY.ui; }
function yqTick() { if (MEY.on) return; yqTick__v34(); }   // road missions are about runs, the Meydan does not farm them
function chtBare() { return chtBare__v34() && !MEY.ui; }
function drawMenu() {
  if (MEY.ui) { drawMenu__v34(); drawMeyPage(); return; }
  drawMenu__v34();
  if (menuPlain()) drawMeyBtn();
}
function onButton(id) { if (meyButton(id)) return; onButton__v34(id); }
function drawHUD() { drawHUD__v34(); meyHud(); }
function update(dt) { update__v34(dt); meyTick(); }
// no boss of the road comes while the arena of the Meydan stands
function tgPlan(z0, nb) { if (MEY.on) return false; return tgPlan__v34(z0, nb); }
function crPlan(z0, nb) { if (MEY.on) return false; return crPlan__v34(z0, nb); }
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (MEY.ui) { if (MEY.tab !== 'sel') MEY.tab = 'sel'; else MEY.ui = false; return true; } return mb(); }; }
window.__mey = MEY;
