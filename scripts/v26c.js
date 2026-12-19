
/* ===== v26c · SERBEST KOŞU: DİYAR KAPISI, OBA VE TENGRİ'NİN ARMAĞANLARI, HAFTALIK YOL, GÜNÜN TAMGASI
   The menu has two modes side by side now: HİKÂYE (the map, parts and stars) and SERBEST KOŞU (a page with three tabs).
   YARIŞ moved up beside PATRON MEYDANI. A tap anywhere still starts the plain endless run from the coast.
   1. DİYAR KAPISI: every land reached in a run (or in the story) opens its gate; a free run can start at any open gate, at the
      speed of that land. A gate run does not touch the distance record: each gate keeps its own best (the metres run from it),
      and it is not sent to the boards. Lands reached before this version open from the best distance.
   2. OBA: in a free run (from the coast, from a gate, the weekly road, the daily tamga), a little after every land's gate the
      road stops for a camp. TENGRİ'NİN ARMAĞANLARI: three cards, choose one; each has a gift and a price, and they stack (two of
      a kind at most) until the run ends: KARTAL GÖZÜ, KURT YÜREĞİ, TULPAR NALI, UMAY'IN ELİ, ALTIN YAĞMURU, DEMİR DERİ, YEL ATI,
      BÖRÜ ULUMASI. The camp also sells for the run's own gold: +40 health, a shield, a magnet, a Kut. The run goes on after a
      countdown. The blessings held show under the health bar.
   3. HAFTALIK YOL: one road for everyone, from a seed made of the week (Monday, as the boards' weeks). The best of every player
      goes to the server (a new table, weekly_runs; its SQL is in docs/SUPABASE.md) and the page shows the week's board.
   4. GÜNÜN TAMGASI: one try a day on the day's road with one rule of the day (YEL YOLU: faster, KIRIK KANAT: 40 health,
      YALIN YOL: no power-ups, TEK CAN: no revive, UZUN GECE: always night), each paying more gold. The try pays a reward by the
      metres and the rule; the rule's runs are kept off the boards.
   5. PAYLAŞ: after a weekly or a daily run (and from the page), a card image of the result: shared with the phone's own share
      sheet where it can, downloaded where it cannot. ===== */

const FRP = { ui: false, tab: 0, sel: 0, msg: '', msgT: 0, lb: {}, lbBusy: 0, lbErr: '', flushing: false };
const GATE = { on: false, w: 0, ph: 'off', z0: 0, res: null };
const WK = { on: false, key: 0, seed: 0, res: null };
const DAY = { on: false, key: 0, mod: null, res: null };
const OBA = { open: false, w: -1, cards: [], pick: -1, bought: {}, bl: {}, n: 0, gold0: 0 };

// the pixel font had no × (every "×1,5" in the game came out as "?")
FONT['×'] = '0ha4ah0'; GLYPHS.clear();

/* ---- the calendar and the seeds ---- */
function wkKey(t) { const d = t ? new Date(t) : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d); }
function v26SeedOf(k, salt) { return ((hash((k * 31 + salt) | 0) * 4294967296) >>> 0) | 1; }
function wkLabel(k) { const M = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK']; return (k % 100) + ' ' + M[Math.floor(k / 100) % 100 - 1]; }
const DAY_MODS = [
  { k: 'hiz', n: 'YEL YOLU', d: 'HIZ +%20', gold: 1.5 },
  { k: 'cam', n: 'KIRIK KANAT', d: 'AZAMİ CAN 40', gold: 2 },
  { k: 'yalin', n: 'YALIN YOL', d: 'GÜÇLENDİRME YOK', gold: 1.5 },
  { k: 'tek', n: 'TEK CAN', d: 'CANLANMA YOK', gold: 2 },
  { k: 'gece', n: 'UZUN GECE', d: 'HEP GECE · PUAN ×1,5', gold: 1.25 }
];
function dayMod(k) { return DAY_MODS[Math.floor(hash(((k || dayKey()) * 13 + 5) | 0) * DAY_MODS.length)]; }
function dayDone() { return !!(SAVE.daily && SAVE.daily.k === dayKey()); }

/* ---- the gates ---- */
function gateFix() {
  if (typeof SAVE.gates !== 'number') SAVE.gates = 1;
  if (!SAVE.gateBest || typeof SAVE.gateBest !== 'object' || Array.isArray(SAVE.gateBest)) SAVE.gateBest = {};
  if (!SAVE.gateMig) { const n = Math.min(NTH - 1, Math.floor((SAVE.bestDist || 0) / WORLD_LEN)); for (let i = 0; i <= n; i++) SAVE.gates |= 1 << i; for (let c = 0; c < ST_PLAY; c++) if (stDone(c)) SAVE.gates |= 1 << stTheme(c); SAVE.gateMig = 1; }
}
function gateOpen(i) { gateFix(); return i === 0 || allOpen() || !!(SAVE.gates & (1 << i)); }
function gateCount() { let n = 0; for (let i = 0; i < NTH; i++) if (gateOpen(i)) n++; return n; }
function gateStart(w) {
  frModesOff();
  if (w <= 0) { FRP.ui = false; startRun(); return; }
  Object.assign(GATE, { on: true, w, ph: 'go', z0: 0, res: null }); FRP.ui = false;
  startRun();
}

/* ---- the free runs: what is on, and what it changes ---- */
function frModesOff() { GATE.on = false; GATE.ph = 'off'; WK.on = false; DAY.on = false; }
function obaFree() { return !stOn() && !MEY.on && !RACE.on && LIVE.st !== 'run' && !(navigator.webdriver && !window.__obaTest); }
function obaN(k) { return OBA.bl[k] | 0; }
function obaK(what) {
  if (stOn() || MEY.on) return 1;
  switch (what) {
    case 'pu': return Math.pow(1.5, obaN('kartal')) * Math.pow(0.75, obaN('umay'));
    case 'speed': return Math.pow(1.06, obaN('kartal')) * Math.pow(1.1, obaN('yel'));
    case 'score': return Math.pow(1.5, obaN('kurt')) * Math.pow(0.8, obaN('demir')) * Math.pow(1.35, obaN('yel'));
    case 'gold': return Math.pow(0.8, obaN('tulpar')) * Math.pow(1.6, obaN('altin'));
    case 'hurt': return Math.pow(1.3, obaN('kurt')) * Math.pow(0.65, obaN('demir')) * Math.pow(1.15, obaN('boru'));
    case 'boss': return Math.pow(1.3, obaN('boru'));
  }
  return 1;
}
function dayOn(k) { return DAY.on && DAY.mod && DAY.mod.k === k && !stOn(); }
function speedFor(d) { return speedFor__v36(d) * obaK('speed') * (dayOn('hiz') ? 1.2 : 1); }
function mult() { return mult__v36() * obaK('score') * (dayOn('gece') ? 1.5 : 1); }
function realmCoinK() { return realmCoinK__v36() * obaK('gold') * (DAY.on && DAY.mod ? DAY.mod.gold : 1); }
function activatePU(t, p) {
  if (p && dayOn('yalin')) return;
  activatePU__v36(t, p);
  const k = obaK('pu'); if (k !== 1 && ACTIVE[t] > 0) ACTIVE[t] *= k;
}
function canRevive() { if (dayOn('tek')) return false; return canRevive__v36(); }
function updateDayNight() {
  updateDayNight__v36();
  if (dayOn('gece')) { dayPhase = 0.78; if (!NIGHT) { NIGHT = true; nightCount++; } }
}
function hpDamage(n) {
  if (n > 0 && stpOn() && STATE === 'run') STP.hurt = true;
  return hpDamage__v36(n > 0 ? n * obaK('hurt') : n);
}

/* ---- the start and the end of a run ---- */
function startRun() {
  const seed = !stOn() && (WK.on ? WK.seed : DAY.on ? DAY.seed : 0);
  if (seed) V26.seed = seed;
  try { startRun__v36(); } finally { V26.seed = 0; }
  Object.assign(OBA, { open: false, w: -1, cards: [], pick: -1, bought: {}, bl: {}, n: 0 });
  if (stOn()) return;
  if (GATE.on) { GATE.ph = 'go'; GATE.res = null; NET.runBad = true; recordShown = true; }
  if (WK.on) WK.res = null;
  if (DAY.on) {
    DAY.res = null; NET.runBad = true;
    if (DAY.mod.k === 'cam') { HP.max = 40; HP.v = 40; }
    bigText('GÜNÜN TAMGASI', 1.2); bigText(DAY.mod.n, 1.2);
  }
  if (WK.on) bigText('HAFTALIK YOL', 1.2);
}
function finishRun() {
  const g = GATE.on && GATE.ph === 'run' && !stOn(), b0 = SAVE.bestDist, s0 = SAVE.best, wk = WK.on && !stOn(), dy = DAY.on && !stOn();
  const st = STATE;
  finishRun__v36();
  if (st === 'over') return;
  if (g) {
    SAVE.bestDist = b0; SAVE.best = s0; newRecord = false;
    gateFix();
    const d = Math.max(0, Math.floor(dist - GATE.z0)), k = String(GATE.w), old = SAVE.gateBest[k] | 0;
    GATE.res = { d, best: d > old, old };
    if (d > old) SAVE.gateBest[k] = d;
  }
  if (wk) wkFinish();
  if (dy) dayFinish();
  writeSave();
}
function toMenu() {
  const back = DAY.on ? 2 : WK.on ? 1 : GATE.on ? 0 : -1;
  STORY.part = -1; stpHide();
  OBA.open = false; OBA.bl = {}; OBA.w = -1;
  frModesOff();
  toMenu__v36();
  eqCalc();   // the camp's health and the day's rule end with the run
  if (back >= 0 && STATE === 'menu' && !MEY.ui && !LIVE.ui) { FRP.ui = true; FRP.tab = back; if (back === 1) frLoad(false); }
}

/* ---- the weekly road ---- */
function wkStart() {
  frModesOff();
  WK.on = true; WK.key = wkKey(); WK.seed = v26SeedOf(WK.key, 7); FRP.ui = false;
  startRun();
}
function wkFinish() {
  const d = Math.floor(dist);
  if (!SAVE.wk || SAVE.wk.k !== WK.key) SAVE.wk = { k: WK.key, best: 0, n: 0, s: 0 };
  SAVE.wk.n++;
  const best = d > SAVE.wk.best; if (best) { SAVE.wk.best = d; SAVE.wk.s = Math.floor(score); }
  WK.res = { d, s: Math.floor(score), best, sent: false };
  if (!NET.runBad && !(NET.runRev > 0) && d >= 30) { wkQueue(WK.key, d, Math.floor(score)); WK.res.sent = true; }
}
function wkQueue(week, d, s) {
  if (!SAVE.net.wq) SAVE.net.wq = [];
  SAVE.net.wq.push({ week, dist: d, score: s, hero: netHero(), t: Date.now() });
  if (SAVE.net.wq.length > 20) SAVE.net.wq.splice(0, SAVE.net.wq.length - 20);
  writeSave(); wkFlush();
}
async function wkFlush() {
  if (FRP.flushing || !SAVE.net.wq || !SAVE.net.wq.length || NET.off) return;
  FRP.flushing = true;
  try {
    if (!(await netAuth()) || !(await netProfile(false))) return;
    while (SAVE.net.wq.length) {
      const q = SAVE.net.wq[0];
      const r = await netReq('/rest/v1/weekly_runs', { method: 'POST', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ week: q.week, dist: q.dist, score: q.score, hero: q.hero, created_at: new Date(q.t).toISOString() }) });
      if (!r.ok && (r.status === 0 || r.status === 404 || r.status >= 500)) { if (r.status === 404) FRP.lbErr = 'TABLO YOK'; break; }
      SAVE.net.wq.shift(); writeSave();
      if (r.ok) FRP.lb = {};
    }
  } finally { FRP.flushing = false; }
}
async function frLoad(force) {
  const key = wkKey(), C = FRP.lb[key];
  if (!force && C && Date.now() - C.at < 60000) return;
  FRP.lbBusy++; FRP.lbErr = '';
  try {
    if (!(await netAuth())) { FRP.lbErr = NET.off ? netOffText() : 'BAĞLANILAMADI'; return; }
    wkFlush();
    const r = await netReq('/rest/v1/lb_week?select=user_id,name,hero,dist,tries&week=eq.' + key + '&order=dist.desc&limit=20');
    if (r.status === 404) { FRP.lbErr = 'TABLO YOK'; return; }
    if (!r.ok || !Array.isArray(r.j)) { FRP.lbErr = 'BAĞLANILAMADI'; return; }
    FRP.lb[key] = { at: Date.now(), rows: r.j.map((o) => ({ id: o.user_id, name: netClean(o.name), hero: o.hero || '', d: o.dist | 0, n: o.tries | 0 })) };
  } finally { FRP.lbBusy--; }
}

/* ---- the day's tamga ---- */
function dayStart() {
  if (dayDone()) return;
  frModesOff();
  DAY.on = true; DAY.key = dayKey(); DAY.mod = dayMod(DAY.key); DAY.seed = v26SeedOf(DAY.key, 3); FRP.ui = false;
  SAVE.daily = { k: DAY.key, d: 0, s: 0, g: 0, live: true }; writeSave();   // the try is spent when it starts
  startRun();
}
function dayFinish() {
  const d = Math.floor(dist), g = Math.min(1500, Math.round((d / 10) * DAY.mod.gold));
  SAVE.daily = { k: DAY.key, d, s: Math.floor(score), g, m: DAY.mod.k };
  SAVE.coins = Math.floor(SAVE.coins) + g;
  DAY.res = { d, g };
}

/* ---- the camp between the lands ---- */
const BLESS = {
  kartal: { n: 'KARTAL GÖZÜ', s: 'KARTAL', up: 'GÜÇ SÜRELERİ ×1,5', dn: 'HIZ +%6' },
  kurt: { n: 'KURT YÜREĞİ', s: 'KURT', up: 'PUAN ×1,5', dn: 'ALINAN HASAR ×1,3' },
  tulpar: { n: 'TULPAR NALI', s: 'TULPAR', up: 'ŞİMDİ VE HER OBADA KALKAN', dn: 'ALTIN ×0,8' },
  umay: { n: "UMAY'IN ELİ", s: 'UMAY', up: 'AZAMİ CAN +40, CAN DOLAR', dn: 'GÜÇ SÜRELERİ ×0,75' },
  altin: { n: 'ALTIN YAĞMURU', s: 'ALTIN', up: 'ALTIN ×1,6', dn: 'AZAMİ CAN -25' },
  demir: { n: 'DEMİR DERİ', s: 'DEMİR', up: 'ALINAN HASAR ×0,65', dn: 'PUAN ×0,8' },
  yel: { n: 'YEL ATI', s: 'YEL', up: 'PUAN ×1,35', dn: 'HIZ +%10' },
  boru: { n: 'BÖRÜ ULUMASI', s: 'BÖRÜ', up: 'PATRONA VURUŞ ×1,3', dn: 'ALINAN HASAR ×1,15' }
};
const OBA_SHOP = [
  { k: 'can', n: 'CAN +40', c: 60 }, { k: 'shield', n: 'KALKAN', c: 80 }, { k: 'magnet', n: 'MIKNATIS', c: 60 }, { k: 'kut', n: 'KUT', c: 300 }
];
function obaOpen(w) {
  const keys = Object.keys(BLESS).filter((k) => obaN(k) < 2);
  for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  Object.assign(OBA, { open: true, w, cards: keys.slice(0, 3), pick: -1, bought: {}, gold0: coinsRun });
  OBA.n++;
  STATE = 'pause'; sfx('kut'); buzz([20, 30, 20]);
}
function obaClose() {
  const k = OBA.cards[OBA.pick];
  if (k) {
    OBA.bl[k] = obaN(k) + 1;
    if (k === 'umay') { HP.max += 40; HP.v = HP.max; HPFX.g = Math.max(HPFX.g, 0.5); }
    if (k === 'altin') { HP.max = Math.max(30, HP.max - 25); HP.v = Math.min(HP.v, HP.max); }
    bigText(BLESS[k].n, 1.2);
  }
  OBA.open = false;
  if (obaN('tulpar')) activatePU('shield');
  if (AU.ac && AU.ac.state === 'suspended') AU.ac.resume().catch(() => {});
  STATE = 'count'; countdown = 2.4; sfx('count');
}
function obaBuy(i) {
  const S = OBA_SHOP[i]; if (!S || OBA.bought[S.k] || coinsRun < S.c) { sfx('click'); return; }
  coinsRun -= S.c; OBA.bought[S.k] = true; sfx('coin');
  if (S.k === 'can') { HP.v = Math.min(HP.max, HP.v + 40); HPFX.g = Math.max(HPFX.g, 0.5); }
  else if (S.k === 'kut') { SAVE.kut = (SAVE.kut || 0) + 1; writeSave(); }
  else activatePU(S.k);
}
function drawOba() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'obaNone' });
  const w = Math.min(W - 16, 320), x = Math.round(W / 2 - w / 2), h = 452, y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('OBA', W / 2, y + 10, 9, 2, 'center', 8);
  drawText((OBA.w + 1) + '. DİYAR: ' + (ST_SHORT[themeAt(dist)] || ''), W / 2, y + 30, 15, 1, 'center', 8);
  drawText("TENGRİ'NİN ARMAĞANLARI · BİRİNİ SEÇ", W / 2, y + 46, 7, 1, 'center', 8);
  for (let i = 0; i < OBA.cards.length; i++) {
    const k = OBA.cards[i], B = BLESS[k], cy = y + 62 + i * 62, sel = OBA.pick === i;
    R(ctx, x + 12, cy, w - 24, 56, sel ? 9 : 8); R(ctx, x + 13, cy + 1, w - 26, 54, sel ? 17 : 14);
    drawText(B.n + (obaN(k) ? '  ×' + (obaN(k) + 1) : ''), x + 22, cy + 7, sel ? 9 : 15, 1, 'left', 8);
    drawText('+ ' + B.up, x + 22, cy + 23, 13, 1, 'left');
    drawText('- ' + B.dn, x + 22, cy + 37, 12, 1, 'left');
    BTNS.push({ x: x + 12, y: cy, w: w - 24, h: 56, id: 'obaC' + i });
  }
  const sy = y + 62 + 3 * 62 + 6;
  drawText('OBA PAZARI · KOŞUNUN ALTINI: ' + fmtInt(coinsRun), W / 2, sy, 9, 1, 'center', 8);
  const bw = Math.floor((w - 24 - 6) / 2);
  OBA_SHOP.forEach((S, i) => {
    const bx = x + 12 + (i % 2) * (bw + 6), by = sy + 14 + Math.floor(i / 2) * 32, ok = !OBA.bought[S.k] && coinsRun >= S.c;
    button(ok ? S.n + '  ' + S.c : '', bx, by, bw, 26, 'obaB' + i, false);
    if (!ok) { ctx.globalAlpha = 0.5; R(ctx, bx, by, bw, 26, 18); ctx.globalAlpha = 1; drawText(OBA.bought[S.k] ? S.n + ' ALINDI' : S.n + '  ' + S.c, bx + bw / 2, by + 9, OBA.bought[S.k] ? 9 : 4, 1, 'center'); }
  });
  button(OBA.pick >= 0 ? 'YOLA DEVAM' : 'ARMAĞANSIZ DEVAM', x + 12, y + h - 46, w - 24, 34, 'obaGo', OBA.pick >= 0);
}
function obaButton(id) {
  if (!OBA.open) return false;
  if (id === 'obaNone') return true;
  if (/^obaC\d$/.test(id)) { OBA.pick = +id.slice(4); sfx('tab'); return true; }
  if (/^obaB\d$/.test(id)) { obaBuy(+id.slice(4)); return true; }
  if (id === 'obaGo') { sfx('click'); obaClose(); return true; }
  return true;   // nothing else under the camp
}
function obaHud() {
  if (stOn() || STATE === 'menu') return;
  let i = 0;
  for (const k in OBA.bl) { if (!OBA.bl[k]) continue; drawText(BLESS[k].s + (OBA.bl[k] > 1 ? ' ×2' : ''), 8, 78 + i * 11, 9, 1, 'left', 8); i++; }
  if (DAY.on && DAY.mod) drawText('GÜNÜN TAMGASI: ' + DAY.mod.n, 8, 78 + i * 11, 12, 1, 'left', 8);
  else if (WK.on) drawText('HAFTALIK YOL', 8, 78 + i * 11, 7, 1, 'left', 8);
  else if (GATE.on && GATE.ph === 'run') drawText('KAPI: ' + ST_SHORT[GATE.w] + '  ' + fmtKm(Math.max(0, dist - GATE.z0)), 8, 78 + i * 11, 7, 1, 'left', 8);
}

/* ---- the tick ---- */
function frTick() {
  if (FRP.msgT > 0) FRP.msgT -= Math.min(0.05, frameDt || 1 / 60);
  if (STATE !== 'run') return;
  if (GATE.on && GATE.ph === 'go' && !stOn()) {
    const z = GATE.w * WORLD_LEN + 20;
    PIXRUN.jump(z); GATE.z0 = z; GATE.ph = 'run';
    const th = themeAt(z + 1); musicSwitch(th); worldCard(th, GATE.w + 1, z + 3);
    OBA.w = GATE.w;
    return;
  }
  const w = Math.floor(dist / WORLD_LEN);
  // the gates open as the lands are reached
  if (!MEY.on && w >= 0 && w < NTH && !(GATE.on && GATE.ph === 'go')) {
    gateFix();
    if (!(SAVE.gates & (1 << w))) { SAVE.gates |= 1 << w; if (w > 0) floatText('YENİ DİYAR KAPISI: ' + ST_SHORT[w], W / 2, H * 0.4, 0.85, 1.8); }
  }
  // the camp, a little past each gate
  if (OBA.w < 0) OBA.w = w;
  if (w > OBA.w) {
    const off = dist - w * WORLD_LEN;
    if (!obaFree()) OBA.w = w;
    else if (off > 30 && !ARN.on && !CR.on && !TG.on && !KMP.on && FIN.ph === 'off' && !PL.dead && !PL.air && !(DASH && DASH.t > 0)) obaOpen(w);
    else if (off > 700) OBA.w = w;
  }
  // the day without power-ups: none on the road
  if (dayOn('yalin')) for (let i = PUS.length - 1; i >= 0; i--) { const p = PUS[i]; if (!p.taken && p.z < dist + 120) { poolPut(p.obj); PUS.splice(i, 1); } }
}

/* ---- the menu: two modes ---- */
MSL_POS.gh = [1, 6];
function msl(id) {
  if (id === 'st' || id === 'fr') {
    const tw = Math.min(W - 24, 330), x0 = Math.round(W / 2 - tw / 2), y = Math.round(H - 96) - 92, hw = Math.round((tw - 6) / 2);
    return id === 'st' ? { x: x0, y, w: hw, h: 26 } : { x: x0 + hw + 6, y, w: tw - hw - 6, h: 26 };
  }
  if (id === 'gh') { const C = mslCols(); return { x: C.xr, y: C.y0 + 6 * C.st, w: C.cw, h: C.h }; }
  return msl__v36(id);
}
function meyBtnRect() { const C = mslCols(); return { x: C.xl, y: C.y0 + 6 * C.st, w: C.cw, h: C.h }; }
function drawMeyBtn() {
  const { x, y, w, h } = meyBtnRect(), k = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.globalAlpha = 0.2 + 0.25 * k; R(ctx, x - 2, y - 2, w + 4, h + 4, 12); ctx.globalAlpha = 1;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#5a1a14'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#7a2a1a'; ctx.fillRect(x + 1, y + 1, w - 2, 3);
  ctx.fillStyle = '#3a0e0a'; ctx.fillRect(x + 1, y + h - 3, w - 2, 2);
  meySwords(x + 6, y + 7);
  drawText('PATRON MEYDANI', x + 20, y + 8, 9, 1, 'left', 8);
  BTNS.push({ x, y, w, h, id: 'meyOpen' });
}
function frIcon(x, y) {   // a road running to the horizon
  R(ctx, x + 4, y, 3, 2, 9); R(ctx, x + 3, y + 2, 5, 3, 15); R(ctx, x + 2, y + 5, 7, 3, 15); R(ctx, x + 1, y + 8, 9, 3, 15); R(ctx, x + 5, y + 3, 1, 1, 8); R(ctx, x + 5, y + 6, 1, 2, 8); R(ctx, x + 5, y + 9, 1, 2, 8);
}
function drawStoryBtn() {
  drawStoryBtn__v36();
  const { w, h, x, y } = msl('fr');
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 13); R(ctx, x + 1, y + h - 4, w - 2, 3, 19); R(ctx, x + 2, y + 2, w - 4, 1, 15);
  frIcon(x + 8, y + 7);
  drawText('SERBEST', x + 24, y + 5, 7, 2, 'left', 8);
  if (!dayDone()) { const k = Math.sin(time * 5) > 0; R(ctx, x + w - 15, y - 5, 13, 13, 8); R(ctx, x + w - 14, y - 4, 11, 11, k ? 9 : 7); drawText('!', x + w - 9, y - 2, 8, 1, 'center'); }
  BTNS.push({ x, y, w, h, id: 'frOpen' });
}
function drawMenu() {
  drawMenu__v36();
  if (FRP.ui && STATE === 'menu') drawFrPage();
}

/* ---- the SERBEST KOŞU page ---- */
function drawFrPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'frNone' });
  const w = Math.min(W - 12, 330), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H * 0.04)), h = Math.min(H - y - 10, 620);
  panel(x, y, w, h);
  drawText('SERBEST KOŞU', W / 2, y + 10, 9, 2, 'center', 8);
  button('X', x + w - 30, y + 8, 22, 20, 'frX', false);
  const tabs = ['KAPILAR', 'HAFTALIK', 'GÜNLÜK'], tw = Math.floor((w - 24 - 8) / 3);
  tabs.forEach((t, i) => button(t, x + 12 + i * (tw + 4), y + 34, tw, 24, 'frT' + i, FRP.tab === i));
  const cy = y + 68;
  if (FRP.tab === 0) drawFrGates(x, cy, w, h - 68);
  else if (FRP.tab === 1) drawFrWeek(x, cy, w, h - 68);
  else drawFrDay(x, cy, w, h - 68);
  if (FRP.msgT > 0) drawText(FRP.msg, W / 2, y + h - 16, 9, 1, 'center', 8);
}
function drawFrGates(x, y, w, h) {
  gateFix();
  drawText('DİYAR KAPISI: ULAŞTIĞIN DİYARDAN BAŞLA', W / 2, y, 15, 1, 'center', 8);
  const cw = Math.floor((w - 24 - 8) / 3), ch = 58;
  for (let i = 0; i < NTH; i++) {
    const cx = x + 12 + (i % 3) * (cw + 4), cy = y + 16 + Math.floor(i / 3) * (ch + 4), op = gateOpen(i), sel = FRP.sel === i;
    R(ctx, cx, cy, cw, ch, sel ? 9 : 8); R(ctx, cx + 1, cy + 1, cw - 2, ch - 2, sel ? 17 : op ? 14 : 18);
    drawText((i + 1) + '.', cx + 6, cy + 6, op ? 9 : 4, 1, 'left');
    const nm = ST_SHORT[i].split(' ');
    drawText(nm[0], cx + 6, cy + 18, op ? 15 : 4, 1, 'left'); if (nm[1]) drawText(nm.slice(1).join(' '), cx + 6, cy + 28, op ? 15 : 4, 1, 'left');
    const b = i === 0 ? SAVE.bestDist | 0 : SAVE.gateBest[String(i)] | 0;
    drawText(op ? (b ? fmtKm(b) : 'YENİ') : 'KİLİTLİ', cx + 6, cy + 42, op ? 11 : 4, 1, 'left');
    BTNS.push({ x: cx, y: cy, w: cw, h: ch, id: 'frG' + i });
  }
  let ty = y + 16 + 3 * (ch + 4) + 6;
  const L = wrapText(FRP.sel === 0 ? 'KIYIDAN BAŞLAYAN KLASİK KOŞU. MESAFE REKORUN BURADA YAZILIR.' : 'KAPIDAN KOŞU MESAFE REKORUNA YAZILMAZ, HER KAPININ KENDİ EN İYİSİ VAR. O DİYARIN HIZIYLA BAŞLARSIN.', w - 32, 1);
  for (const l of L) { drawText(l, x + 16, ty, 4, 1, 'left'); ty += 11; }
  ty += 4;
  for (const l of wrapText("DİYAR GEÇİŞLERİNDE OBA KURULUR: TENGRİ'NİN ARMAĞANLARINDAN BİRİNİ SEÇ, KOŞUNUN ALTINIYLA ALIŞVERİŞ YAP.", w - 32, 1)) { drawText(l, x + 16, ty, 7, 1, 'left'); ty += 11; }
  const op = gateOpen(FRP.sel);
  button(op ? (FRP.sel === 0 ? 'KIYIDAN KOŞ' : (FRP.sel + 1) + '. KAPIDAN KOŞ') : 'ÖNCE O DİYARA ULAŞ', x + 12, Math.min(y + h - 44, ty + 10), w - 24, 34, 'frGo', op);
}
function drawFrWeek(x, y, w, h) {
  const key = wkKey(), my = SAVE.wk && SAVE.wk.k === key ? SAVE.wk : null;
  drawText('HAFTALIK YOL · ' + wkLabel(key) + ' HAFTASI', W / 2, y, 9, 1, 'center', 8);
  let ty = y + 14;
  for (const l of wrapText('HERKES AYNI YOLU KOŞAR. YOL HER PAZARTESİ DEĞİŞİR. EN İYİ KOŞUN SUNUCUYA GİDER.', w - 32, 1)) { drawText(l, x + 16, ty, 4, 1, 'left'); ty += 11; }
  ty += 4;
  drawText('SENİN EN İYİN', x + 16, ty, 15, 1, 'left'); drawText(my ? fmtKm(my.best) + '  (' + my.n + ' DENEME)' : 'HENÜZ YOK', x + w - 16, ty, my ? 11 : 4, 1, 'right');
  ty += 16;
  const bw = Math.round((w - 30) * 0.64);
  button('HAFTANIN YOLUNU KOŞ', x + 12, ty, bw, 32, 'frWk', true);
  button('PAYLAŞ', x + 18 + bw, ty, w - 30 - bw, 32, 'frWkSh', false);
  ty += 42;
  drawText('HAFTANIN TABLOSU', x + 16, ty, 9, 1, 'left', 8);
  button('YENİLE', x + w - 76, ty - 4, 62, 18, 'frWkR', false);
  ty += 18;
  const C = FRP.lb[key];
  if (FRP.lbErr && !C) drawText(FRP.lbErr === 'TABLO YOK' ? 'SUNUCUDA HAFTALIK TABLO HENÜZ YOK' : FRP.lbErr, W / 2, ty + 10, 4, 1, 'center');
  else if (!C) drawText(FRP.lbBusy ? 'YÜKLENİYOR...' : 'TABLO BOŞ', W / 2, ty + 10, 4, 1, 'center');
  else if (!C.rows.length) drawText('BU HAFTA KİMSE KOŞMADI. İLK SEN OL!', W / 2, ty + 10, 4, 1, 'center');
  else {
    const me = SAVE.net && SAVE.net.uid;
    C.rows.slice(0, Math.max(3, Math.floor((y + h - ty - 10) / 13))).forEach((r, i) => {
      const ry = ty + i * 13, mine = me && r.id === me;
      if (mine) R(ctx, x + 12, ry - 2, w - 24, 12, 17);
      drawText((i + 1) + '. ' + r.name, x + 16, ry, mine ? 9 : i < 3 ? 7 : 15, 1, 'left');
      drawText(fmtKm(r.d), x + w - 16, ry, 11, 1, 'right');
    });
  }
}
function drawFrDay(x, y, w, h) {
  const M = dayMod(), done = dayDone(), D = SAVE.daily;
  drawText('GÜNÜN TAMGASI', W / 2, y, 9, 1, 'center', 8);
  fxText(M.n, W / 2, y + 30, 18, 1, ['#fff0e0', '#ffb04a', '#c0602a'], 0);
  drawText(M.d + '  ·  ALTIN ×' + String(M.gold).replace('.', ','), W / 2, y + 50, 15, 1, 'center', 8);
  let ty = y + 70;
  for (const l of wrapText('GÜNDE TEK HAK. HERKES AYNI GÜN AYNI YOLU, AYNI KURALLA KOŞAR. ÖDÜL: HER 10 METRE İÇİN BİR ALTIN, KURALIN ÇARPANIYLA (EN ÇOK 1500).', w - 32, 1)) { drawText(l, x + 16, ty, 4, 1, 'left'); ty += 11; }
  ty += 10;
  if (done) {
    drawText('BUGÜNKÜ HAKKINI KULLANDIN', W / 2, ty, 13, 1, 'center', 8); ty += 16;
    if (D && !D.live) { drawText(fmtKm(D.d) + '  ·  +' + fmtInt(D.g) + ' ALTIN', W / 2, ty, 11, 1, 'center', 8); ty += 16; }
    drawText('YARIN YENİ TAMGA', W / 2, ty, 4, 1, 'center'); ty += 18;
    button('PAYLAŞ', x + 12, ty, w - 24, 32, 'frDaySh', false);
  } else button('TEK HAKKINI KULLAN', x + 12, ty, w - 24, 36, 'frDay', true);
}

/* ---- the end of a free run: the gate, the week and the day say how it went ---- */
function frOverStrip() {
  if (stOn() || STATE !== 'over') return;
  let t1 = '', t2 = '', c2 = 15, share = '';
  if (GATE.on && GATE.res) { t1 = 'DİYAR KAPISI · ' + ST_SHORT[GATE.w]; t2 = fmtKm(GATE.res.d) + (GATE.res.best ? '  ·  KAPININ YENİ EN İYİSİ!' : '  ·  EN İYİ ' + fmtKm(GATE.res.old)); c2 = GATE.res.best ? 9 : 15; }
  else if (WK.on && WK.res) { t1 = 'HAFTALIK YOL · ' + wkLabel(WK.key); t2 = fmtKm(WK.res.d) + (WK.res.best ? '  ·  HAFTANIN EN İYİN!' : '  ·  EN İYİN ' + fmtKm(SAVE.wk.best)); c2 = WK.res.best ? 9 : 15; share = 'ovSh'; }
  else if (DAY.on && DAY.res) { t1 = 'GÜNÜN TAMGASI · ' + DAY.mod.n; t2 = 'ÖDÜL +' + fmtInt(DAY.res.g) + ' ALTIN'; c2 = 9; share = 'ovSh'; }
  if (!t1) return;
  const w = Math.min(W - 24, 236), x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.035);
  panel(x, y, w, 38);
  drawText(t1, x + 10, y + 7, 9, 1, 'left', 8); drawText(t2, x + 10, y + 21, c2, 1, 'left', 8);
  if (share) button('PAYLAŞ', x + w - 62, y + 8, 54, 22, share, false);
}

/* ---- the share card ---- */
function shareCard(kind) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 480;
  const g = c.getContext('2d'), wk = kind === 'wk';
  const D = wk ? (WK.res && WK.on ? WK.res.d : SAVE.wk && SAVE.wk.k === wkKey() ? SAVE.wk.best : 0) : (DAY.res && DAY.on ? DAY.res.d : SAVE.daily && SAVE.daily.k === dayKey() ? SAVE.daily.d : 0);
  const sky = g.createLinearGradient(0, 0, 0, 480); sky.addColorStop(0, '#1b1440'); sky.addColorStop(0.55, '#7a3a5a'); sky.addColorStop(1, '#e8a060');
  g.fillStyle = sky; g.fillRect(0, 0, 360, 480);
  g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(180, 300, 54, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2a1a30'; for (let i = 0; i < 9; i++) { const hx = i * 45 - 10, hh = 40 + ((i * 37) % 60); g.fillRect(hx, 330 - hh, 50, hh + 4); }
  g.fillStyle = '#3a2a2a'; g.beginPath(); g.moveTo(150, 330); g.lineTo(210, 330); g.lineTo(330, 480); g.lineTo(30, 480); g.closePath(); g.fill();
  g.fillStyle = '#ffd23a'; for (let i = 0; i < 6; i++) { const t = i / 6, y0 = 334 + t * t * 146; g.fillRect(178 - t * 2, y0, 4 + t * 4, 6 + t * 10); }
  g.textAlign = 'center'; g.fillStyle = '#ffd23a'; g.font = 'bold 46px monospace'; g.fillText('PIXRUN', 180, 70);
  g.fillStyle = '#fff0e0'; g.font = 'bold 18px monospace';
  g.fillText(wk ? 'HAFTALIK YOL · ' + wkLabel(wkKey()) : 'GÜNÜN TAMGASI · ' + dayMod().n, 180, 108);
  g.font = 'bold 54px monospace'; g.fillStyle = '#ffffff'; g.fillText(fmtKm(D), 180, 180);
  g.font = 'bold 16px monospace'; g.fillStyle = '#ffe0c0'; g.fillText(netHero() || 'YOLCU', 180, 214);
  g.fillText('SEN DE AYNI YOLU KOŞ', 180, 238);
  g.font = '12px monospace'; g.fillStyle = '#fff0e0'; g.fillText('wilsonbia7.github.io/pixrun', 180, 466);
  const text = 'PIXRUN ' + (wk ? 'HAFTALIK YOL' : 'GÜNÜN TAMGASI') + ': ' + fmtKm(D) + ' · https://wilsonbia7.github.io/pixrun/';
  FRP.lastCard = c;
  c.toBlob(async (b) => {
    if (!b) return;
    try {
      const f = new File([b], 'pixrun.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'PIXRUN', text }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'pixrun.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      FRP.msg = 'KART İNDİRİLDİ'; FRP.msgT = 2;
    } catch (e) { FRP.msg = 'PAYLAŞILAMADI'; FRP.msgT = 2; }
  }, 'image/png');
}

/* ---- the buttons ---- */
function frButton(id) {
  if (id === 'frOpen') { sfx('click'); FRP.ui = true; if (FRP.tab === 1) frLoad(false); return true; }
  if (id === 'ovSh') { sfx('click'); shareCard(WK.on ? 'wk' : 'day'); return true; }
  if (id === 'retry' && DAY.on && !stOn()) { sfx('click'); toMenu(); return true; }   // one try a day
  if (id === 'retry' && (GATE.on || WK.on) && !stOn()) { sfx('click'); startRun(); return true; }
  if (!FRP.ui) return false;
  if (id === 'frNone') return true;
  if (id === 'frX') { sfx('click'); FRP.ui = false; return true; }
  if (/^frT\d$/.test(id)) { const t = +id.slice(3); if (FRP.tab !== t) { FRP.tab = t; sfx('tab'); if (t === 1) frLoad(false); } return true; }
  if (/^frG\d$/.test(id)) { const i = +id.slice(3); if (FRP.sel !== i) { FRP.sel = i; sfx('tab'); } return true; }
  if (id === 'frGo') { if (gateOpen(FRP.sel)) { sfx('click'); gateStart(FRP.sel); } else sfx('click'); return true; }
  if (id === 'frWk') { sfx('click'); wkStart(); return true; }
  if (id === 'frWkR') { sfx('click'); frLoad(true); return true; }
  if (id === 'frWkSh') { sfx('click'); if (SAVE.wk && SAVE.wk.k === wkKey() && SAVE.wk.best) shareCard('wk'); else { FRP.msg = 'ÖNCE BU HAFTANIN YOLUNU KOŞ'; FRP.msgT = 2; } return true; }
  if (id === 'frDay') { sfx('click'); dayStart(); return true; }
  if (id === 'frDaySh') { sfx('click'); shareCard('day'); return true; }
  return true;
}

/* ---- the wiring ---- */
function onButton(id) {
  if (obaButton(id)) return;
  if (frButton(id)) return;
  if (stpButton(id)) return;
  onButton__v36(id);
  if (id === 'stOpen' || /^stSel\d+$/.test(id)) stpPickPart(STMAP.sel);
}
function drawPause() { if (OBA.open) { drawOba(); return; } drawPause__v36(); }
function drawHUD() { drawHUD__v36(); stpHud(); obaHud(); }
function drawOver() {
  if (stpOverOwn()) { drawStpOver(); return; }
  drawOver__v36();
  stpOverAfter(); frOverStrip();
}
function update(dt) { update__v36(dt); v26aTick(); stpTick(); frTick(); }
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (OBA.open) return true; if (FRP.ui) { FRP.ui = false; return true; } return mb(); }; }
setTimeout(() => { wkFlush(); }, 5000);
window.__fr = { FRP, GATE, WK, DAY, OBA, STP, V26A };
