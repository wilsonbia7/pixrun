// ===== V33 · the end of a fight: who beat the hero, how close it was, and what would help =====
/* fgFall() (v33fight.js) leaves FG.loss = { kind, L, d, k (what the boss had left, 0..1), t, dealt }. Every page that comes after a lost
   fight reads it: the revive panel and the run's end name the boss (dthTxt), PATRON MEYDANI's result page and the card under the run's
   end show his portrait, his health left, your power against his, and the one page of KAHRAMAN that would help most (lossTip).
   ASSET SLOT (portraits): BPIC, art/bosspic.js */
function dthTxt() { return FG.on || FG.loss ? BOS[(FG.on ? ARN.kind : FG.loss.kind)].n + ' SENİ YENDİ' : deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN' : 'ENGELE ÇARPTIN'; }
function rgWant() { return false; }   // the ring of V27 is not used any more: the free field of v33fight.js took its place
function kutPillar() { if (FG.on) { fxBoom(FH.x, FH.z, 3.4, 'gold', 1.6); fxRing(FH.x, 0.2, FH.z, 0.6, 4.2, 0.6, 0xffe08a); return; } kutPillar__v32(); }
// what would help the most: [the words, the button's name, the button's id]
function lossTip(q) {
  const pw = gsPow(), rec = powRec(q.L), W_ = ARN_WEAK[q.kind], it = ITEM[EQS.wid];
  if (atFree() > 0) return ['Harcanmamış ' + atFree() + ' nitelik puanın var. Dağıtırsan hemen güçlenirsin.', 'NİTELİK DAĞIT', 'uiAt'];
  if (treePts() > 0) return ['Harcanmamış ' + treePts() + ' yetenek puanın var. Yeni bir yetenek aç ya da olanı büyüt.', 'YETENEK AÇ', 'uiSk'];
  if (hubBetter()) return ['Çantanda üstündekinden güçlü bir eşya bekliyor.', 'KUŞAN', 'uiEq'];
  if (smithReady() && pw < rec * 1.25) return ['Malzemen yeterli: demircide eşyanı yükselt, gücün artsın.', 'DEMİRCİYE GİT', 'uiSm'];
  if (pw < rec * 0.85) return ['Gücün bu patrona az. Daha düşük seviyeli bir patrondan ganimet topla.', 'TEÇHİZATA BAK', 'uiEq'];
  if (W_ && !(it && W_.fam.includes(it.fam))) return ['Ona en çok ' + listTr(W_.fam.map((f) => WFAM[f].n)) + ' işler: hasarın %25 artar.', 'SİLAH DEĞİŞTİR', 'uiEq'];
  return [cap1(BOS[q.kind].hint || 'Saldırısını bekle, yuvarlan, açığında vur') + '.', 'TEÇHİZATA BAK', 'uiEq'];
}
const listTr = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' ve ' : '') + L[L.length - 1];
function cap1(s) { const l = s.toLocaleLowerCase('tr-TR'); return l.charAt(0).toLocaleUpperCase('tr-TR') + l.slice(1); }
function lossCard(q, x, y, w, h, btn) {
  const im = bossImg(q.kind), D = BOS[q.kind], s = Math.min(92, h * 0.52), pw = gsPow(), rec = powRec(q.L), rt = rec / pw, tx = x + s + 14, tw = w - s - 26;
  ubx(x, y, w, h, 11, '#4a2a30', '#1c1420', 'rgba(230,150,110,0.7)', 1.2); if (im) { ctx.save(); rr(x, y, w, h, 11); ctx.clip(); bimg(im, x + 2, y + 4, s, s); ctx.restore(); }
  { let px = 19; const z = uiW(D.n, px, true); if (z > tw) px *= tw / z; ut(D.n, tx, y + 11, px, '#ffe8c0', 'l', true, true); } ut('SEVİYE ' + q.L + (q.d ? ' · ' + ARN_DIFF[q.d].n : ''), tx, y + 34, 12, '#ffb48a');
  ut('KALAN CANI', tx, y + 52, 10.5, UC.mut); ut('%' + Math.max(1, Math.ceil(q.k * 100)), x + w - 12, y + 50, 14, q.k < 0.25 ? '#ffd86a' : UC.txt, 'r', true); ubar(tx, y + 66, tw, 9, q.k, '#e8503a', '#8a1a1c');
  ut('GÜCÜN ' + fmtInt(pw), tx, y + 82, 11.5, UC.txt); ut('ÖNERİLEN ' + fmtInt(rec), x + w - 12, y + 82, 11.5, rt <= 1.05 ? UC.ok : rt <= 1.4 ? '#ffd86a' : UC.bad, 'r');
  const T = lossTip(q), ty = y + Math.max(s + 10, 104); ctx.fillStyle = 'rgba(230,189,114,0.3)'; ctx.fillRect(x + 12, ty - 4, w - 24, 1); ulines(q.k < 0.12 ? 'Çok az kalmıştı! ' + T[0] : T[0], x + 14, ty + 6, w - 28, 13, UC.hi, 3); if (btn) ubt(T[1], x + 12, y + h - 46, w - 24, 36, T[2], 's', { px: 14 });
}
// PATRON MEYDANI: the result
function meyRes33() {
  const Q = MEY.res, q = !Q.win && Q.loss, hw = (W - 24) / 2, bot = H - 118; dim(); let y = Math.max(20, H * 0.05);
  ut(Q.win ? 'ZAFER!' : 'YENİLDİN', W / 2, y, 36, Q.win ? '#ffe08a' : '#ff8a72', 'c', true, true); y += 44; ut((Q.rush ? 'PATRON KOŞUSU' : BOS[Q.key] ? BOS[Q.key].n : meyName(Q.key)) + ' · ' + ARN_DIFF[Q.diff].n, W / 2, y, 14, UC.txt, 'c', true); y += 28;
  if (Q.win) { ut(fmtT(Q.T), W / 2, y, 30, '#fff4d8', 'c', true, true); y += 36; ut(Q.best ? 'EN İYİ SÜREN!' : 'SÜRE', W / 2, y, 13, Q.best ? UC.ok : UC.mut, 'c', !!Q.best); y += 24; }
  else if (Q.rush) { ut(Q.kills.length + ' / ' + Q.n + ' PATRON YENİLDİ', W / 2, y, 14, UC.gold, 'c'); y += 24; }
  if (q) {   // his picture fills the room between the title and the card
    const ch = 206, im = bossImg(q.kind), rest = bot - y - ch - 14 - (Q.rush && Q.kills.length ? Math.min(4, Q.kills.length) * 17 + 24 : 0), s = Math.min(W * 0.86, rest);
    if (im && s > 90) { const g = ctx.createRadialGradient(W / 2, y + s * 0.55, 4, W / 2, y + s * 0.55, s * 0.62); g.addColorStop(0, 'rgba(230,70,40,0.38)'); g.addColorStop(1, 'rgba(230,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - s * 0.1, W, s * 1.2); bimg(im, W / 2 - s / 2, y, s, s); y += s + 4; }
    lossCard(q, 10, y, W - 20, ch, true); y += ch + 10;
  }
  if (Q.rush && Q.kills.length) { const n = Math.min(Q.kills.length, Math.floor((bot - y - 16) / 17)); if (n > 0) { ubx(10, y, W - 20, n * 17 + 14, 10, '#352b40', '#201a28', 'rgba(200,158,92,0.6)'); Q.kills.slice(-n).forEach((K, i) => { const yy = y + 10 + i * 17; ut(BOS[K.k] ? BOS[K.k].n : meyName(K.k), 22, yy, 12.5, UC.txt); ut(fmtT(K.T), W - 22, yy, 12.5, K.best ? UC.gold : UC.txt, 'r'); }); y += n * 17 + 24; } }
  if (Q.win) { const im = !Q.rush && bossImg(Q.key), s = Math.min(230, bot - y - 40); if (im && s > 80) { ctx.globalAlpha = 0.9; bimg(im, W / 2 - s / 2, y, s, s); ctx.globalAlpha = 1; y += s + 8; } ut(Q.sent ? (NET.off ? 'SÜRE SAKLANDI (ÇEVRİM DIŞI)' : 'SÜRE SIRALAMAYA GÖNDERİLDİ') : 'HİLE AÇIKKEN SÜRE SIRALAMAYA GİRMEZ', W / 2, Math.min(y + 4, bot - 18), 11.5, UC.mut, 'c'); }
  ubt(Q.win ? 'YENİDEN SAVAŞ' : 'TEKRAR DENE', 8, H - 110, W - 16, 52, 'meyAgain', 'r', { px: 21 }); ubt('MEYDAN', 8, H - 52, hw, 40, 'meyResSel', 's', { px: 14 }); ubt('EN HIZLILAR', 16 + hw, H - 52, hw, 40, 'meyResLb', 's', { px: 14 });
}
function drawMeyPage() { if (MEY.tab === 'res' && MEY.res) { BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'meyNone' }); meyRes33(); return; } drawMeyPage__v33(); }
function meyDone(win) { const L = FG.loss; meyDone__v32(win); if (!win && L) MEY.res.loss = L; FG.loss = null; }
// the road: the same card under the run's end. The three panels over a run grow with the screen
function drawOver() {
  uscale(() => { drawOver__v33(); if (!FG.loss || stOn() || (LIVE.st === 'done' && LIVE.ids.length)) return; const w = Math.min(W - 16, 330), y = Math.round(H * 0.17) + 268 + (NEB.shardsRun > 0 ? 20 : 0), h = Math.min(212, H - y - 10); if (h >= 150) lossCard(FG.loss, W / 2 - w / 2, y, w, h, h > 200); });
}
function drawPause() { if (OBA.open) { drawPause__v33(); return; } uscale(() => drawPause__v33()); }
function drawRevive() { uscale(() => drawRevive__v33()); }
function onButton(id) { if (STATE === 'over' && (id === 'uiEq' || id === 'uiSm' || id === 'uiAt' || id === 'uiSk')) toMenu(); return onButton__v33(id); }
// the road's missions that live in a fight: a roll at the last moment, a long combo, skills, a staggered boss
function yqTick() {
  yqTick__v33(); const r = YQ.r; if (!r || !FG.on || !ARN.on) { YQ.fk = ''; return; }
  const k = ARN.key + '|' + FG.n0; if (YQ.fk !== k) { YQ.fk = k; YQ.f0 = [0, 0, 0]; }
  const n = [ARN.perf | 0, ARN.skN | 0, ARN.brN | 0]; ['anear', 'crit', 'rock'].forEach((q, i) => { if (n[i] > YQ.f0[i]) { r[q] += n[i] - YQ.f0[i]; YQ.f0[i] = n[i]; } }); r.weak = Math.max(r.weak, ARN.comboMax | 0);
}
function startRun() { FG.loss = null; return startRun__v33(); }
