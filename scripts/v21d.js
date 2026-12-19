/* v21d · YOL GÖREVLERİ: three road missions are always open (as in the mission sets of other runners). Each is about one run and
   about how it is played: close calls, zigzags, coins in the air, a boss beaten without a scratch, a brave strike. A mission done
   in a run is ticked at once; after the run it is replaced by a new one. Every three missions raise the RÜTBE (rank): gold, star
   shards and a lasting score bonus (+10 % a rank, up to +100 %). The three show for a few seconds when a run starts and in the
   pause screen. SAVE.yq: { lv, cnt, ids[3], dn[3] }. ASSET SLOT (progress): YQ_POOL, YQ_RANK */
const YQ_POOL = [
  { id: 'near', tx: 'TEK KOŞUDA {n} KEZ KIL PAYI KAÇ', n: [3, 6, 12] },
  { id: 'jumps', tx: 'TEK KOŞUDA {n} KEZ ZIPLA', n: [20, 40, 70] },
  { id: 'rolls', tx: 'TEK KOŞUDA {n} KEZ YERDE KAY', n: [12, 25, 45] },
  { id: 'coins', tx: 'TEK KOŞUDA {n} ALTIN TOPLA', n: [150, 350, 700] },
  { id: 'airc', tx: 'HAVADAYKEN {n} ALTIN TOPLA', n: [10, 25, 50] },
  { id: 'roof', tx: 'VAGON ÜSTÜNDE {n} METRE KOŞ', n: [150, 400, 900] },
  { id: 'dist', tx: 'TEK KOŞUDA {n} METRE KOŞ', n: [1000, 2500, 5000] },
  { id: 'clean', tx: 'DARBE ALMADAN {n} METRE KOŞ', n: [500, 1200, 2500] },
  { id: 'nocoin', tx: 'ALTINA DOKUNMADAN {n} METRE KOŞ', n: [150, 300, 600] },
  { id: 'pu', tx: 'TEK KOŞUDA {n} GÜÇLENDİRME TOPLA', n: [2, 4, 7] },
  { id: 'shield', tx: 'KALKANLA {n} DARBE SAVUŞTUR', n: [1, 1, 2] },
  { id: 'zig', tx: '{n} KEZ ZİKZAK ÇİZ (1 SANİYEDE 3 ŞERİT)', n: [1, 3, 6] },
  { id: 'worlds', tx: 'TEK KOŞUDA {n} DÜNYA GÖR', n: [2, 3, 4] },
  { id: 'horse', tx: 'TEK KOŞUDA {n} KEZ ATA BİN', n: [1, 1, 2] },
  { id: 'boss', tx: 'TEK KOŞUDA {n} PATRON YEN', n: [1, 2, 3] },
  { id: 'bclean', tx: '{n} PATRONU HİÇ DARBE ALMADAN YEN', n: [1, 1, 2] },
  { id: 'anear', tx: 'ARENADA {n} KEZ KIL PAYI KAÇ', n: [3, 6, 10] },
  { id: 'weak', tx: 'PATRONUN ZAYIFLIĞIYLA {n} KEZ VUR', n: [2, 4, 8] },
  { id: 'crit', tx: '{n} CESUR VURUŞ YAP (3 KIL PAYI, SONRA VUR)', n: [1, 2, 3] },
  { id: 'rock', tx: 'KAYAYI GERİ FIRLATIP {n} KEZ VUR', n: [1, 2, 4] }
];
const YQ_RANK = ['ÇIRAK', 'YOLCU', 'ER', 'ALP', 'BAHADIR', 'BEY', 'TARHAN', 'HAN', 'KAĞAN', 'TENGRİ OKU'];
function yqRankName(lv) { return lv < YQ_RANK.length ? YQ_RANK[lv] : YQ_RANK[YQ_RANK.length - 1] + ' ' + (lv - YQ_RANK.length + 2); }
const yqDef = (id) => YQ_POOL.find((q) => q.id === id);
const yqTier = () => Math.min(2, Math.floor((SAVE.yq.lv || 0) / 3));
function yqGoal(i) { const q = yqDef(SAVE.yq.ids[i]); return q ? q.n[yqTier()] : 1; }
function yqText(i) { const q = yqDef(SAVE.yq.ids[i]); return q ? q.tx.replace('{n}', fmtInt(q.n[yqTier()])) : ''; }
function yqPick(not) {
  const opts = YQ_POOL.filter((q) => !not.includes(q.id) && !(q.id === 'horse' && (SAVE.yq.lv || 0) < 1));
  return opts[Math.floor(Math.random() * opts.length)].id;
}
function yqFix() {
  let Y = SAVE.yq;
  if (!Y || typeof Y !== 'object' || Array.isArray(Y)) Y = SAVE.yq = {};
  if (!(Y.lv >= 0)) Y.lv = 0; if (!(Y.cnt >= 0 && Y.cnt < 3)) Y.cnt = 0;
  if (!Array.isArray(Y.ids)) Y.ids = [];
  Y.ids = Y.ids.filter((id, i, a) => yqDef(id) && a.indexOf(id) === i).slice(0, 3);
  while (Y.ids.length < 3) Y.ids.push(yqPick(Y.ids));
  if (!Array.isArray(Y.dn) || Y.dn.length !== 3) Y.dn = [false, false, false];
}
function loadSave() { loadSave__v24(); yqFix(); }
function yqMul() { return 1 + 0.1 * Math.min(10, SAVE.yq && SAVE.yq.lv || 0); }
function mult() { return mult__v24() * yqMul(); }

// the run's own counters (the rest are PG.r's)
const YQ = { r: null, showT: 0, lastC: 0, lastD: 0, lane: 0, laneT: [], near0: 0, ph: 'off', taken0: 0 };
function yqVal(id) {
  const r = YQ.r, p = PG.r; if (!r || !p) return 0;
  switch (id) {
    case 'near': return (p.near || 0) + r.anear;
    case 'jumps': case 'rolls': case 'coins': case 'pu': case 'worlds': case 'horse': case 'clean': case 'nocoin': return p[id] || 0;
    case 'dist': return dist;
    default: return r[id] || 0;
  }
}
function pgStart() {
  pgStart__v24();
  yqFix();
  YQ.r = { anear: 0, airc: 0, roof: 0, shield: 0, zig: 0, boss: 0, bclean: 0, weak: 0, crit: 0, rock: 0 };
  YQ.showT = 4.5; YQ.lastC = coinsRun; YQ.lastD = dist; YQ.lane = PL.lane; YQ.laneT = []; YQ.ph = 'off';
}
function yqDone(i) {
  const Y = SAVE.yq; if (Y.dn[i]) return;
  Y.dn[i] = true; Y.cnt++;
  pgToast('YOL GÖREVİ TAMAM', yqText(i), 'RÜTBE: ' + Y.cnt + ' / 3', 9);
  sfx('mission'); buzz([20, 30, 20]);
  if (Y.cnt >= 3) {
    Y.cnt = 0; Y.lv++;
    const g = 300 * Y.lv, s = 1 + Math.floor(Y.lv / 2);
    SAVE.coins += g; SAVE.shards += s;
    bigText('RÜTBE: ' + yqRankName(Y.lv), 1.6);
    pgToast('YENİ RÜTBE: ' + yqRankName(Y.lv), 'PUAN ÇARPANI ×' + yqMul().toFixed(1), '+' + fmtInt(g) + ' ALTIN  +' + s + ' YILDIZ', 9);
    sparks(PL.x, PL.y + 1.2, dist, 40, [0xffd23a, 0xffffff, 0xfff0c0], 8, 0.8, 0.1, 1);
  }
  writeSave();
}
function yqTick() {
  if (!PG.on || !YQ.r || STATE !== 'run' || PL.dead) return;
  const r = YQ.r, dt = Math.min(0.05, frameDt || 1 / 60);
  const dc = Math.max(0, coinsRun - YQ.lastC), dd = Math.max(0, dist - YQ.lastD); YQ.lastC = coinsRun; YQ.lastD = dist;
  if (PL.air && dc > 0) r.airc += dc;
  if (PL.onRoof && !PL.air) r.roof += dd;
  if (PL.lane !== YQ.lane) { YQ.lane = PL.lane; YQ.laneT.push(time); while (YQ.laneT.length && time - YQ.laneT[0] > 1) YQ.laneT.shift(); if (YQ.laneT.length >= 3) { r.zig++; YQ.laneT = []; } }
  // the arena: a win, a clean win, its close calls
  if (ARN.on) {
    if (YQ.ph === 'off') { YQ.ph = 'fight'; YQ.near0 = ARN.near || 0; YQ.taken0 = ARN.taken || 0; }
    if ((ARN.near || 0) > YQ.near0) { r.anear += ARN.near - YQ.near0; YQ.near0 = ARN.near; }
    if (ARN.ph === 'down' && YQ.ph === 'fight') { YQ.ph = 'won'; r.boss++; if ((ARN.taken || 0) === YQ.taken0) r.bclean++; }
  } else YQ.ph = 'off';
  if (YQ.showT > 0) YQ.showT -= dt;
  const Y = SAVE.yq;
  for (let i = 0; i < 3; i++) if (!Y.dn[i] && yqVal(Y.ids[i]) >= yqGoal(i)) yqDone(i);
}
function pgTick() { pgTick__v24(); yqTick(); }
function pgEnd() {
  const was = PG.on;
  pgEnd__v24();
  if (!was || !SAVE.yq) return;
  const Y = SAVE.yq;
  const old = Y.ids.slice();   // (a mission done this run never comes straight back, in any slot)
  for (let i = 0; i < 3; i++) if (Y.dn[i]) { const keep = Y.ids.filter((_, j) => j !== i); Y.ids[i] = yqPick(keep.concat(old)); Y.dn[i] = false; }
  writeSave();
}
// the counters that live in the arena and the power-ups
function arnHitTxt(how) {
  if (YQ.r && ARN.on) { if (how === 'rock') YQ.r.rock++; else if (how !== 'pet') { if (ARN.critHit) YQ.r.crit++; if (ARN.wkHit) YQ.r.weak++; } }
  return arnHitTxt__v24(how);
}
function usePU(t) { if (t === 'shield' && YQ.r && STATE === 'run') YQ.r.shield++; usePU__v24(t); }

// the three, drawn: at the start of a run and in the pause screen
function yqPanel(x, y, w, prog) {
  const Y = SAVE.yq, h = 30 + 3 * 22;
  panel(x, y, w, h);
  drawText('YOL GÖREVLERİ', x + 10, y + 8, 9, 1, 'left');
  drawText(yqRankName(Y.lv) + ' · ' + Y.cnt + '/3', x + w - 10, y + 8, 15, 1, 'right');
  for (let i = 0; i < 3; i++) {
    const yy = y + 26 + i * 22, dn = Y.dn[i];
    R(ctx, x + 10, yy, 10, 10, 8); R(ctx, x + 11, yy + 1, 8, 8, dn ? 13 : 14);
    let t = yqText(i); while (t.length > 4 && textW(t, 1) > w - 40) t = t.slice(0, -2);
    if (t !== yqText(i)) t = t.trim() + '.';
    drawText(t, x + 26, yy + 1, dn ? 13 : 0, 1, 'left');
    if (prog && !dn && YQ.r) { const g = yqGoal(i), v = Math.min(g, Math.floor(yqVal(Y.ids[i]))), bw = w - 36; R(ctx, x + 26, yy + 12, bw, 3, 8); R(ctx, x + 26, yy + 12, Math.round(bw * v / g), 3, 9); }
  }
  return h;
}
function drawBig() {
  drawBig__v24();
  if ((STATE === 'run' || STATE === 'count') && YQ.showT > 0 && SAVE.yq) {
    const a = clamp(Math.min(YQ.showT, 4.5 - YQ.showT) / 0.35, 0, 1), w = Math.min(W - 24, 300);
    ctx.globalAlpha = a; yqPanel(Math.round(W / 2 - w / 2), Math.round(H * 0.62), w, false); ctx.globalAlpha = 1;
  }
}
function drawPause() {
  drawPause__v24();
  if (!SAVE.yq) return;
  const w = Math.min(W - 24, 300), y = Math.round(H * 0.2) + 266 + 10;
  if (y + 100 < H) yqPanel(Math.round(W / 2 - w / 2), y, w, true);
}
