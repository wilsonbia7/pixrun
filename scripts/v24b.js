/* ===== v24b · ZORLUK VE ÖDÜL. Every boss can be fought on three levels (the road is always NORMAL; Patron Meydanı picks):
     NORMAL   as before
     ÖFKELİ   tougher (×1.35), quicker (timings ×0.88, openings ×0.85), blows hurt ×1.25, a new attack: KOR YAĞMURU (embers
              fall on two lanes at once, the third is safe)
     TENGRİ   much tougher (×1.75), much quicker (×0.78, openings ×0.75), blows hurt ×1.5, one more attack before he tires, and
              besides the embers YILDIRIM: three bolts strike where you stood a moment ago (keep moving)
   ÖFKELİ opens once the boss is beaten on NORMAL, TENGRİ once he is beaten on ÖFKELİ.
   GANİMET: the first win on each level gives the boss's own loot. NORMAL: his bronze cup and gold; ÖFKELİ: his own İLAHİ item
   (a weapon or armour that wears and grows like any other, never in a chest, with a power that works in the arena) and a silver
   cup; TENGRİ: a gold cup, gold and stars. Every win is counted, with the best time per level (from the first blow of the fight
   to his fall), and the encyclopedia shows them. ===== */
const ARN_DIFF = [
  { n: 'NORMAL', hp: 1, t: 1, open: 1, hurt: 1, add: [], tone: 15 },
  { n: 'ÖFKELİ', hp: 1.35, t: 0.88, open: 0.85, hurt: 1.25, add: ['embers'], tone: 12 },
  { n: 'TENGRİ', hp: 1.75, t: 0.78, open: 0.75, hurt: 1.5, add: ['embers', 'thunder'], more: 1, tone: 9 }
];
const CUP_N = ['', 'TUNÇ', 'GÜMÜŞ', 'ALTIN'];
// the bosses' own items: id, the family or the armour slot, the name, its arena power
const PG_ITEM = {
  tg: { fam: 'yay', n: 'BASAT YAYI', pw: 'GÖZ AVCISI', d: 'ARENADA ZAYIF NOKTA %30 UZUN AÇIK KALIR' },
  evren: { fam: 'tilsim', n: 'EVREN PULU', pw: 'PUL KALKAN', d: 'ARENADA ALINAN HASAR %20 AZ' },
  albasti: { fam: 'pelerin', n: 'ALBASTI ÖRTÜSÜ', pw: 'SİS ADIMI', d: 'KUSURSUZ KAÇIŞ PENCERESİ İKİ KAT' },
  karakus: { fam: 'migfer', n: 'KARAKUŞ TOLGASI', pw: 'KARA KANAT', d: 'ÖFKE %30 HIZLI DOLAR' },
  yelbegen: { fam: 'balta', n: 'YELBEGEN TEBERİ', pw: 'ÜÇ BAŞ', d: 'ÖFKE VURUŞU %30 GÜÇLÜ' },
  atesdevi: { fam: 'eldiven', n: 'ATEŞ DEVİ KOLÇAĞI', pw: 'KOR', d: 'ARENAYA YARIM ÖFKEYLE GİRER' },
  elci: { fam: 'zirh', n: 'ELÇİ ZIRHI', pw: 'KARA RUH', d: 'HER KUSURSUZ KAÇIŞ +10 CAN' },
  buzcan: { fam: 'bot', n: 'BUZ ÇİZMESİ', pw: 'BUZ YOLU', d: 'HER KIL PAYI +5 CAN' },
  kumcin: { fam: 'bumerang', n: 'KUM CİNİ BUMERANGI', pw: 'HORTUM', d: 'ARENADA KOMBO PUANI İKİ KAT' },
  golge: { fam: 'hancer', n: 'GÖLGE HANÇERİ', pw: 'GÖLGE', d: 'HER SAVAŞTA İLK DARBE KOMBOYU KIRMAZ' },
  kokboz: { fam: 'mizrak', n: 'KÖK BOZ SÜNGÜSÜ', pw: 'YILDIZ ATI', d: 'CESARET İKİ KIL PAYIYLA DOLAR' }
};
const pgId = (k) => 'pg' + k;
for (const k in PG_ITEM) {
  const P = PG_ITEM[k], weapon = !!WFAM[P.fam], id = pgId(k);
  const it = { id, fam: P.fam, slot: weapon ? 'silah' : P.fam, r: 3, n: P.n, ef: (ITEM_DEF[P.fam] ? ITEM_DEF[P.fam][1][2] : []).slice(), boss: k };
  ITEMS.push(it); ITEM[id] = it; PW[id] = { n: P.pw, d: P.d };
}
Object.assign(ARN_HINT, { embers: 'KOR YAĞMURU: TEK BOŞ ŞERİDE GEÇ!', thunder: 'YILDIRIM PEŞİNDE: DURMA!' });
Object.assign(ARN, { diff: 0, diffNext: 0, recd: false, loot: null, cSaved: false });

/* ---- the records ---- */
function bstOf(k) {
  if (!SAVE.bst || typeof SAVE.bst !== 'object') SAVE.bst = {};
  let B = SAVE.bst[k];
  if (!B || typeof B !== 'object') B = SAVE.bst[k] = { n: 0, c: 0, t: [0, 0, 0] };
  if (!Array.isArray(B.t)) B.t = [0, 0, 0];
  return B;
}
function bstCup(k) { return (SAVE.bst && SAVE.bst[k] && SAVE.bst[k].c) | 0; }
function diffOpen(k, d) { return d === 0 || allOpen() || bstCup(k) >= d; }
function fmtT(s) { if (!(s > 0)) return '-'; const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }

/* ---- the difficulty ---- */
function arnDmgK() { return 1 / ARN_DIFF[ARN.diff | 0].hp; }
function arnStage() {
  const B = arnStage__v33(), d = ARN.diff | 0, op = pw(pgId('tg'));
  if (!d && !op) return B;
  const key = '_v24' + d + (op ? 'o' : '');
  if (B[key]) return B[key];
  const D = ARN_DIFF[d];
  return (B[key] = Object.assign({}, B, { tw: B.tw * D.t, tr: B.tr * D.t, tl: B.tl * D.t, wv: B.wv / D.t, gap: B.gap * D.t, open: B.open * D.open * (op ? 1.3 : 1), n: B.n + (D.more || 0), pool: B.pool.concat(D.add) }));
}
function arnPlan(k) {
  const b = arnBeatLen(), L = arnShuf([-1, 0, 1]), S = arnStage();
  const st = (o) => Object.assign({ k: 'strike', d: 0, tw: S.tw, tf: 0.25 }, o);
  if (k === 'embers') return [st({ v: 'fall', lanes: [-1, 0, 1].filter((x) => x !== L[0]), tw: Math.max(S.tw, 1.5 * b), tf: 0.6, dmg: 22, txt: 'KOR YAĞMURU!', hint: 'embers' })];
  if (k === 'thunder') return [0, 1, 2].map((i) => st({ v: 'pillar', mirror: true, lanes: null, d: i * b, tw: 2 * b, dmg: 24, txt: 'YILDIRIM!', hint: i ? null : 'thunder' }));
  return arnPlan__v33(k);
}
function arnHurt(n, what) {
  const k = ARN.on ? ARN_DIFF[ARN.diff | 0].hurt * (pw(pgId('evren')) ? 0.8 : 1) : 1;
  arnHurt__v33(Math.round(n * k), what);
}

/* ---- the bosses' items at work ---- */
function arnRageK() { return pw(pgId('karakus')) ? 1.3 : 1; }
function arnIWin() { return pw(pgId('albasti')) ? 0.6 : 0.3; }
function arnSpBonus() { return pw(pgId('yelbegen')) ? 1.3 : 1; }
function arnComboBonus() { return pw(pgId('kumcin')) ? 2 : 1; }
function arnComboSave() { if (pw(pgId('golge')) && !ARN.cSaved) { ARN.cSaved = true; floatText('GÖLGE: KOMBO KORUNDU', W / 2, H * 0.27, 0.8, 0.9); return true; } return false; }
function arnOnPerfect() { if (pw(pgId('elci'))) { HP.v = Math.min(HP.max, HP.v + 10); HPFX.g = Math.max(HPFX.g, 0.35); } }
function arnNear(h) {
  arnNear__v33(h);
  if (pw(pgId('buzcan'))) { HP.v = Math.min(HP.max, HP.v + 5); HPFX.g = Math.max(HPFX.g, 0.3); }
  if (pw(pgId('kokboz')) && ARN.nerve >= 2 && !ARN.crit) { ARN.nerve = 3; ARN.crit = true; }
}
function arnStart(who) {
  const ok = arnStart__v33(who); if (!ok) return ok;
  ARN.diff = clamp(ARN.diffNext | 0, 0, 2); ARN.diffNext = 0; ARN.recd = false; ARN.loot = null; ARN.cSaved = false;
  if (pw(pgId('atesdevi'))) ARN.rage = 50;
  if (ARN.diff) { const D = ARN_DIFF[ARN.diff]; bigText(D.n, 1.2); if (!ARN.auto) floatText(ARN.diff === 2 ? 'DARBELER ×1,5 ACITIR · YILDIRIM VE KOR YAĞMURU' : 'DARBELER ×1,25 ACITIR · KOR YAĞMURU', W / 2, H * 0.53, 0.8, 2.2); }
  return ok;
}

/* ---- the win: count it, time it, give the loot ---- */
function arnRecord() {
  const k = ARN.kind, d = ARN.diff | 0, B = bstOf(k), T = Math.round(ARN.fT * 10) / 10, L = [];
  B.n++;
  const best = !(B.t[d] > 0) || T < B.t[d];
  if (best) B.t[d] = T;
  for (let q = B.c; q <= d; q++) {   // the first win on this level (and any level below it not yet won)
    B.c = q + 1;
    if (q === 0) { SAVE.coins = Math.floor(SAVE.coins) + 150; L.push(CUP_N[1] + ' KUPA', '+150 ALTIN'); }
    if (q === 1) { const id = pgId(k); if (ITEM[id]) { SAVE.inv[id] = Math.max(1, SAVE.inv[id] || 0); L.push(PG_ITEM[k].n); } L.push(CUP_N[2] + ' KUPA'); }
    if (q === 2) { SAVE.coins = Math.floor(SAVE.coins) + 500; SAVE.shards = (SAVE.shards || 0) + 5; L.push(CUP_N[3] + ' KUPA', '+500 ALTIN', '+5 YILDIZ'); }
  }
  ARN.loot = { k, d, T, best, L, n: B.n };
  writeSave();
  if (!ARN.auto) {
    if (L.length) { bigText('GANİMET!', 1.2); floatText(L.join(' · '), W / 2, H * 0.47, 1.0, 2.6); }
    floatText('SÜRE ' + fmtT(T) + (best ? '  · EN İYİ!' : ''), W / 2, H * 0.43, 0.9, 2.2);
  }
  if (L.length) { sfx('ach'); sfx('gong'); for (let i = 0; i < 30; i++) addPart(PL.x + rnd(-1, 1), PL.y + rnd(1, 2.5), dist + rnd(-0.5, 0.5), rnd(-3, 3), rnd(2, 6), rnd(-2, 2), 0.9, pick([0xffd23a, 0xfff0c0, 0xe8c050]), 0.09, 6, true); }
}
function arnV24bTick() {
  if (ARN.on && ARN.ph === 'down' && !ARN.recd) { ARN.recd = true; arnRecord(); }
}
function update(dt) { update__v33(dt); arnV24bTick(); }

/* ---- the encyclopedia: the cups, the count and the best times ---- */
function cupIcon(x, y, c) {
  const col = ['#5a4a3a', '#c8844a', '#d8dce4', '#ffd23a'][c] || '#5a4a3a';
  ctx.fillStyle = '#1a0e10'; ctx.fillRect(x - 1, y - 1, 9, 10);
  ctx.fillStyle = col; ctx.fillRect(x, y, 7, 4); ctx.fillRect(x + 2, y + 4, 3, 2); ctx.fillRect(x + 1, y + 6, 5, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + 1, y + 1, 1, 2);
}
function drawEncPage() {
  drawEncPage__v33();
  if (ENC.tab !== 1) return;
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 560), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  const cols = 3, cw = Math.floor((w - 20) / cols), ch = 24, top = y + 58, n = ENC_BOSS.length;
  for (let i = 0; i < n; i++) { const k = ENC_BOSS[i], c = bstCup(k); if (c && encSeen(k)) cupIcon(x + 10 + (i % cols) * cw + 6, top + Math.floor(i / cols) * (ch + 3) + 3, c); }
  const k = ENC_BOSS[ENC.sel]; if (!k || !encSeen(k)) return;
  const B = (SAVE.bst && SAVE.bst[k]) || null, dy = top + Math.ceil(n / cols) * (ch + 3) + 6, dh = y + h - 40 - dy, by = dy + dh - 44;
  R(ctx, x + 12, by - 2, w - 24, 42, 18);
  ctx.fillStyle = 'rgba(240,224,192,0.25)'; ctx.fillRect(x + 18, by - 2, w - 36, 1);
  drawText('YENİLDİ: ' + ((B && B.n) || 0) + ' KEZ', x + 18, by + 3, 15, 1, 'left');
  const c = bstCup(k); for (let i = 1; i <= 3; i++) cupIcon(x + w - 22 - (3 - i) * 12, by + 2, c >= i ? i : 0);
  for (let d = 0; d < 3; d++) {
    const t = B && B.t ? B.t[d] : 0, xx = x + 18 + d * Math.floor((w - 36) / 3);
    drawText(ARN_DIFF[d].n, xx, by + 16, t > 0 ? ARN_DIFF[d].tone : 4, 1, 'left');
    drawText(fmtT(t), xx, by + 26, t > 0 ? 15 : 4, 1, 'left');
  }
  if (bstCup(k) >= 2 && PG_ITEM[k]) drawText('GANİMET: ' + PG_ITEM[k].n, x + 18, by - 12, 9, 1, 'left');
}
