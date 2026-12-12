/* ===== V9-A · GÖREVLER: three daily missions and the BAŞARIMLAR (achievements) =====
   Every day (the phone's own calendar day) three missions are drawn from MIS with a seed made of the date, so everybody playing
   on the same day gets the same three: one easy, one medium, one hard, never the same kind twice. A mission is either about one run
   ('TEK KOŞUDA …': the best run of the day counts) or about the whole day (summed over the day's runs). A finished mission pays at
   once (gold and star shards straight into the save, not into the run's coins) and says so with a toast; nothing has to be claimed.
   Achievements (ACH) look at the lifetime stats in SAVE.st and are checked during the run, at its end and in the menu. Sixteen of
   them, one per character ("<NAME> İLE TEK KOŞUDA 2 KM"), open that character's third outfit (V9-B); a few open a trail.
   SAVE.st: lifetime counters and bit masks; SAVE.ach: ids of the earned achievements; SAVE.achSeen: how many the player has seen
   (the menu button blinks while there are more); SAVE.dq: { day, ids, n, c (character for the 'rx' kind), p (progress), done }.
   Star shards (until now only from the crystal core) also come from every boss's final strike (+1), missions and achievements.
   ASSET SLOT (progress): MIS, MIS_RW, ACH, misIcon(), medal() ===== */
Object.assign(SAVE, { st: {}, ach: [], achSeen: 0, dq: {}, misDone: 0 });
const ST0 = { runs: 0, dist: 0, coins: 0, jumps: 0, rolls: 0, pu: 0, kut: 0, near: 0, hits: 0, revive: 0, anka: 0, horse: 0,
  realmG: 0, realmS: 0, boss: 0, worlds: 0, ev: 0, best: 0, bestCoins: 0, clean: 0, chars: 0, outfits: 0, trails: 0 };
const BOSS_BIT = { tg: 0, evren: 1, albasti: 2, karakus: 3, yelbegen: 4, atesdevi: 5, elci: 6, buzcan: 7, kumcin: 8 };
const EV_BIT = { kizil: 0, kul: 1, pus: 2, bereket: 3, yildiz: 4 };
const bitCount = (m) => { let n = 0; while (m) { n += m & 1; m >>>= 1; } return n; };
function pgFix() {
  const st = SAVE.st && typeof SAVE.st === 'object' && !Array.isArray(SAVE.st) ? SAVE.st : {};
  for (const k in ST0) st[k] = Number.isFinite(st[k]) ? st[k] : ST0[k];
  SAVE.st = st;
  if (!Array.isArray(SAVE.ach)) SAVE.ach = [];
  SAVE.ach = SAVE.ach.filter((a) => typeof a === 'string');
  if (!(SAVE.achSeen >= 0)) SAVE.achSeen = 0;
  if (!SAVE.dq || typeof SAVE.dq !== 'object' || Array.isArray(SAVE.dq)) SAVE.dq = {};
  if (!(SAVE.misDone >= 0)) SAVE.misDone = 0;
  // an old save: what the game already knows counts (runs, best distance, the worlds in the book, the upgrades)
  if (st.runs < SAVE.runs) st.runs = SAVE.runs;
  if (st.best < SAVE.bestDist) st.best = SAVE.bestDist;
  st.worlds |= (SAVE.bk || 0) & 255;
}
function loadSave() { loadSave__v9a(); pgFix(); }

/* ---- the daily missions ---- */
// v: a key of the run's counters (PG.r) for 'run' missions, of the day's sums for the others; n: the target per tier
const MIS = [
  { id: 'rd', tx: 'TEK KOŞUDA {n} METRE KOŞ', run: true, v: 'dist', n: [600, 1500, 3000] },
  { id: 'dd', tx: 'BUGÜN TOPLAM {n} METRE KOŞ', v: 'dist', n: [2000, 5000, 9000] },
  { id: 'rc', tx: 'TEK KOŞUDA {n} ALTIN TOPLA', run: true, v: 'coins', n: [120, 300, 600] },
  { id: 'dc', tx: 'BUGÜN {n} ALTIN TOPLA', v: 'coins', n: [400, 1000, 2000] },
  { id: 'dj', tx: '{n} KEZ ZIPLA', v: 'jumps', n: [40, 100, 200] },
  { id: 'dr', tx: '{n} KEZ YERDE KAY', v: 'rolls', n: [25, 60, 120] },
  { id: 'dp', tx: '{n} GÜÇLENDİRME TOPLA', v: 'pu', n: [3, 6, 10] },
  { id: 'dh', tx: '{n} PATRONA SON VURUŞU YAP', v: 'hits', n: [1, 2, 4] },
  { id: 'dn', tx: '{n} KEZ KIL PAYI KAÇ', v: 'near', n: [5, 12, 25] },
  { id: 'rs', tx: 'TEK KOŞUDA {n} PUAN YAP', run: true, v: 'score', n: [3000, 8000, 16000] },
  { id: 'rn', tx: 'TÖKEZLEMEDEN {n} METRE KOŞ', run: true, v: 'clean', n: [400, 900, 1800] },
  { id: 'dk', tx: 'BUGÜN {n} KOŞU YAP', v: 'runs', n: [3, 5, 8] },
  { id: 'da', tx: 'ZÜMRÜDÜANKA\'NIN SIRTINA {n} KEZ BİN', v: 'anka', n: [1, 1, 2], tiers: [1, 2] },
  { id: 'rw', tx: 'TEK KOŞUDA {n} DÜNYA GÖR', run: true, v: 'worlds', n: [2, 2, 2], tiers: [2] },
  { id: 'rx', tx: '{c} İLE TEK KOŞUDA {n} METRE KOŞ', run: true, v: 'cdist', n: [500, 1000, 2000] },
  { id: 'rz', tx: 'ALTINA DOKUNMADAN {n} METRE KOŞ', run: true, v: 'nocoin', n: [150, 300, 500] }
];
const MIS_RW = [{ g: 150, s: 1 }, { g: 300, s: 2 }, { g: 600, s: 4 }];
function dayKey(d) { d = d || new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function seedRnd(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function misRoll(day) {
  const r = seedRnd(day * 2654435761), ids = [], used = new Set();
  for (let tier = 0; tier < 3; tier++) {
    const opts = MIS.filter((m) => !used.has(m.id) && (!m.tiers || m.tiers.includes(tier)) && !(used.has('rd') && m.id === 'dd') && !(used.has('dd') && m.id === 'rd') && !(used.has('rc') && m.id === 'dc') && !(used.has('dc') && m.id === 'rc'));
    const m = opts[Math.floor(r() * opts.length)]; used.add(m.id); ids.push(m.id);
  }
  return { day, ids, c: Math.floor(r() * CHARS.length), p: [0, 0, 0], done: [false, false, false] };
}
function misToday() {
  const d = dayKey(), q = SAVE.dq;
  if (q.day !== d || !Array.isArray(q.ids) || q.ids.length !== 3 || !q.ids.every((id) => MIS.some((m) => m.id === id))) { SAVE.dq = misRoll(d); writeSave(); }
  const Q = SAVE.dq;
  if (!Array.isArray(Q.p) || Q.p.length !== 3) Q.p = [0, 0, 0];
  if (!Array.isArray(Q.done) || Q.done.length !== 3) Q.done = [false, false, false];
  if (!(Q.c >= 0 && Q.c < CHARS.length)) Q.c = 0;
  return Q;
}
const misDef = (id) => MIS.find((m) => m.id === id);
function misText(i) {
  const Q = misToday(), m = misDef(Q.ids[i]), n = m.n[i];
  return m.tx.replace('{n}', fmtInt(n)).replace('{c}', (CHARS[Q.c] || CHARS[0]).name);
}
function misGoal(i) { const Q = misToday(); return misDef(Q.ids[i]).n[i]; }
function misPay(i) {
  const Q = misToday(); if (Q.done[i]) return;
  const rw = MIS_RW[i];
  Q.done[i] = true; Q.p[i] = Math.max(Q.p[i], misGoal(i));
  SAVE.coins += rw.g; SAVE.shards += rw.s; SAVE.misDone++;
  writeSave();
  pgToast('GÖREV TAMAM', misText(i), '+' + fmtInt(rw.g) + ' ALTIN  +' + rw.s + ' YILDIZ', 9);
  sfx('mission'); buzz([20, 30, 20, 30, 40]);
  achCheck();
}
// a day counter grew by n
function misAddDay(key, n) {
  const Q = misToday();
  for (let i = 0; i < 3; i++) { const m = misDef(Q.ids[i]); if (m.run || m.v !== key || Q.done[i]) continue; Q.p[i] += n; if (Q.p[i] >= m.n[i]) misPay(i); }
}
// a run's value now (run missions keep the day's best)
function misRunVal(i, v) {
  const Q = misToday(); if (Q.done[i]) return;
  const m = misDef(Q.ids[i]);
  if (v > Q.p[i]) Q.p[i] = v;
  if (Q.p[i] >= m.n[i]) misPay(i);
}

/* ---- the run's counters ---- */
const PG = { on: false, r: null, t: 0, ankaPh: 'off', horsePh: 'off', realmOn: false, lastD: 0, lastC: 0, menuT: 0 };
function pgStart() {
  misToday();
  PG.on = true; PG.t = 0; PG.lastD = 0; PG.lastC = 0; PG.ankaPh = 'off'; PG.horsePh = 'off'; PG.realmOn = false;
  PG.r = { dist: 0, coins: 0, score: 0, jumps: 0, rolls: 0, pu: 0, kut: 0, near: 0, hits: 0, anka: 0, horse: 0, realm: 0,
    worlds: 1, seen: 1 << themeAt(0), cleanFrom: 0, clean: 0, nocoin: 0, coinT: false, cdist: 0, ch: SAVE.char || 0 };
  pgAdd('runs');
}
// one more of something: the lifetime stat, the day's missions
function pgAdd(key, n) {
  n = n == null ? 1 : n;
  if (key in SAVE.st) SAVE.st[key] += n;
  if (PG.r && key in PG.r) PG.r[key] += n;
  misAddDay(key, n);
}
function pgTick() {
  if (!PG.on || !PG.r || STATE !== 'run') return;
  const r = PG.r, st = SAVE.st;
  // distance and coins in this run (the day missions get the growth)
  const dd = Math.max(0, dist - PG.lastD), dc = Math.max(0, coinsRun - PG.lastC);
  PG.lastD = dist; PG.lastC = coinsRun;
  r.dist = dist; r.coins = coinsRun; r.score = Math.floor(score);
  if (dd > 0) { st.dist += dd; misAddDay('dist', dd); }
  if (dc > 0) { st.coins += dc; misAddDay('coins', dc); }
  r.clean = Math.max(r.clean, dist - r.cleanFrom);
  if (!r.coinT) r.nocoin = dist;
  r.cdist = misToday().c === r.ch ? dist : 0;
  // worlds, big events, the run's sky event
  const th = curTheme;
  if (th >= 0 && th < 8 && !(r.seen & (1 << th))) { r.seen |= 1 << th; r.worlds++; }
  st.worlds |= r.seen & 255;
  if (ANKA.ph === 'carry' && PG.ankaPh !== 'carry') pgAdd('anka');
  PG.ankaPh = ANKA.ph;
  if (HORSE.ph === 'ride' && PG.horsePh !== 'ride') pgAdd('horse');
  PG.horsePh = HORSE.ph;
  if (REALM.on && !PG.realmOn) { r.realm++; if (REALM.kind === 'gold') st.realmG++; else st.realmS++; }
  PG.realmOn = REALM.on;
  if (RUNEV.k && EV_BIT[RUNEV.k] != null && runEvActive()) st.ev |= 1 << EV_BIT[RUNEV.k];
  if (dist > st.best) st.best = dist;
  if (r.clean > st.clean) st.clean = r.clean;
  if (dist >= 1000) st.chars |= 1 << (r.ch & 31);
  // run missions
  const Q = misToday();
  for (let i = 0; i < 3; i++) { const m = misDef(Q.ids[i]); if (m.run && !Q.done[i]) misRunVal(i, r[m.v] || 0); }
  PG.t += frameDt || 1 / 60;
  if (PG.t > 0.5) { PG.t = 0; achCheck(); }
}
function pgEnd() {
  if (!PG.on) return;
  pgTick();
  PG.on = false;
  const r = PG.r;
  if (r && r.coins > SAVE.st.bestCoins) SAVE.st.bestCoins = r.coins;
  achCheck(); writeSave();
}

/* ---- achievements ---- */
// t: title, d: what to do, f(): progress [have, need], rw: { g gold, s shards, trail, outfit [character id, index] }
const S_ = () => SAVE.st;
const ACH = [
  { id: 'first', t: 'İLK ADIM', d: 'İLK KOŞUNA ÇIK', f: () => [S_().runs, 1], rw: { g: 100 } },
  { id: 'km1', t: 'YOLA ÇIKAN', d: 'TEK KOŞUDA 1 KM KOŞ', f: () => [S_().best, 1000], rw: { g: 200 } },
  { id: 'km3', t: 'İKİNCİ DİYAR', d: 'TEK KOŞUDA 3 KM KOŞ', f: () => [S_().best, 3000], rw: { g: 500, s: 2 } },
  { id: 'km6', t: 'DERİNLERE', d: 'TEK KOŞUDA 6 KM KOŞ', f: () => [S_().best, 6000], rw: { g: 1000, s: 4 } },
  { id: 'km12', t: 'YARI YOL', d: 'TEK KOŞUDA 12 KM KOŞ', f: () => [S_().best, 12000], rw: { g: 2500, s: 8 } },
  { id: 'km24', t: 'KAF DAĞI', d: 'TEK KOŞUDA 24 KM KOŞ', f: () => [S_().best, 24000], rw: { g: 5000, s: 15, trail: 'kaf' } },
  { id: 'tot10', t: 'YOLCU', d: 'TOPLAM 10 KM KOŞ', f: () => [S_().dist, 10000], rw: { g: 300 } },
  { id: 'tot50', t: 'GEZGİN', d: 'TOPLAM 50 KM KOŞ', f: () => [S_().dist, 50000], rw: { g: 1000, s: 3 } },
  { id: 'tot200', t: 'AKINCI', d: 'TOPLAM 200 KM KOŞ', f: () => [S_().dist, 200000], rw: { g: 3000, s: 8 } },
  { id: 'coin1', t: 'KESE', d: 'TOPLAM 1.000 ALTIN TOPLA', f: () => [S_().coins, 1000], rw: { g: 150 } },
  { id: 'coin10', t: 'HAZİNE', d: 'TOPLAM 10.000 ALTIN TOPLA', f: () => [S_().coins, 10000], rw: { g: 1000 } },
  { id: 'coin50', t: 'HAN HAZİNESİ', d: 'TOPLAM 50.000 ALTIN TOPLA', f: () => [S_().coins, 50000], rw: { g: 3000, s: 5 } },
  { id: 'rich', t: 'BEREKETLİ', d: 'TEK KOŞUDA 1.000 ALTIN TOPLA', f: () => [S_().bestCoins, 1000], rw: { g: 800, s: 2 } },
  { id: 'run10', t: 'ALIŞKANLIK', d: '10 KOŞU YAP', f: () => [S_().runs, 10], rw: { g: 200 } },
  { id: 'run50', t: 'SİSİN DOSTU', d: '50 KOŞU YAP', f: () => [S_().runs, 50], rw: { g: 800, s: 2 } },
  { id: 'run200', t: 'SİSİN EFENDİSİ', d: '200 KOŞU YAP', f: () => [S_().runs, 200], rw: { g: 2500, s: 6 } },
  { id: 'tg', t: 'TEK GÖZ', d: 'TEPEGÖZ\'E SON VURUŞU YAP', f: () => [S_().boss & 1, 1], rw: { g: 300, s: 1 } },
  { id: 'boss4', t: 'DEV AVCISI', d: '4 FARKLI PATRONA SON VURUŞ YAP', f: () => [bitCount(S_().boss), 4], rw: { g: 1000, s: 3 } },
  { id: 'boss9', t: 'DESTAN', d: 'DOKUZ PATRONUN HEPSİNE SON VURUŞ', f: () => [bitCount(S_().boss), 9], rw: { g: 3000, s: 8, trail: 'altin' } },
  { id: 'hits25', t: 'SON SÖZ', d: '25 KEZ SON VURUŞU YAP', f: () => [S_().hits, 25], rw: { g: 1500, s: 4 } },
  { id: 'anka', t: 'GÖK YOLCUSU', d: 'ZÜMRÜDÜANKA\'NIN SIRTINA BİN', f: () => [S_().anka, 1], rw: { g: 300 } },
  { id: 'anka10', t: 'ANKA\'NIN DOSTU', d: 'ZÜMRÜDÜANKA\'YA 10 KEZ BİN', f: () => [S_().anka, 10], rw: { g: 1000, s: 3, trail: 'anka' } },
  { id: 'horse', t: 'KIRAT', d: 'KIRAT\'IN SIRTINA BİN', f: () => [S_().horse, 1], rw: { g: 300 } },
  { id: 'realmG', t: 'ALTIN ALEM', d: 'ALTIN ALEME GİR', f: () => [S_().realmG, 1], rw: { g: 300, s: 1 } },
  { id: 'realmS', t: 'GÖLGE ALEMİ', d: 'GÖLGE ALEMİNE GİR', f: () => [S_().realmS, 1], rw: { g: 300, s: 1 } },
  { id: 'world4', t: 'DÖRT DİYAR', d: '4 FARKLI DÜNYA GÖR', f: () => [bitCount(S_().worlds & 255), 4], rw: { g: 800, s: 2 } },
  { id: 'world8', t: 'SİSLER KITASI', d: 'SEKİZ DÜNYANIN HEPSİNİ GÖR', f: () => [bitCount(S_().worlds & 255), 8], rw: { g: 3000, s: 6 } },
  { id: 'ev5', t: 'GÖĞÜN HALLERİ', d: 'BEŞ KOŞU OLAYININ HEPSİNİ YAŞA', f: () => [bitCount(S_().ev), 5], rw: { g: 1000, s: 3 } },
  { id: 'kut10', t: 'KUT SAHİBİ', d: '10 KUT TILSIMI TOPLA', f: () => [S_().kut, 10], rw: { g: 800, s: 2 } },
  { id: 'revive', t: 'YENİDEN DOĞUŞ', d: 'KUT IŞIĞIYLA CANLAN', f: () => [S_().revive, 1], rw: { g: 200 } },
  { id: 'near100', t: 'KIL PAYI', d: '100 KEZ KIL PAYI KAÇ', f: () => [S_().near, 100], rw: { g: 800, s: 2 } },
  { id: 'pu100', t: 'GÜÇ TOPLAYAN', d: '100 GÜÇLENDİRME TOPLA', f: () => [S_().pu, 100], rw: { g: 800, s: 2 } },
  { id: 'clean', t: 'TEMİZ YOL', d: 'TÖKEZLEMEDEN 2 KM KOŞ', f: () => [S_().clean, 2000], rw: { g: 1000, s: 3, trail: 'golge' } },
  { id: 'upOne', t: 'USTA', d: 'BİR YETENEĞİ SONUNA KADAR GELİŞTİR', f: () => [Math.max(...UPG.map(upLv)), UPG_MAX], rw: { g: 1000 } },
  { id: 'upAll', t: 'ER', d: 'BÜTÜN YETENEKLERİ SONUNA KADAR GELİŞTİR', f: () => [UPG.reduce((a, u) => a + upLv(u), 0), UPG_MAX * UPG.length], rw: { g: 5000, s: 10 } },
  { id: 'mis10', t: 'GÖREV ADAMI', d: '10 GÜNLÜK GÖREV TAMAMLA', f: () => [SAVE.misDone, 10], rw: { g: 500, s: 2 } },
  { id: 'mis50', t: 'SÖZÜNÜN ERİ', d: '50 GÜNLÜK GÖREV TAMAMLA', f: () => [SAVE.misDone, 50], rw: { g: 2500, s: 6, trail: 'kut' } },
  { id: 'outfit', t: 'YENİ KAFTAN', d: 'İLK KIYAFETİNİ AL', f: () => [S_().outfits, 1], rw: { g: 200 } },
  { id: 'trail', t: 'İZ BIRAKAN', d: 'İLK İZİNİ AL', f: () => [S_().trails, 1], rw: { s: 2 } },
  { id: 'chars8', t: 'YOLDAŞLAR', d: '8 KARAKTERLE 1 KM KOŞ', f: () => [bitCount(S_().chars), 8], rw: { g: 1500, s: 4 } }
];
// one per character: 2 km in one run with that character opens its third outfit
const ACH_CH_KM = 2000;
for (const ch of CHARS) ACH.push({ id: 'ch_' + ch.id, t: ch.name, d: ch.name + ' İLE TEK KOŞUDA 2 KM', ch: ch.id,
  f: () => [PG.r && STATE === 'run' && (CHARS[PG.r.ch] || {}).id === ch.id ? Math.max(PG.r.dist, (S_()['c_' + ch.id] || 0)) : (S_()['c_' + ch.id] || 0), ACH_CH_KM],
  rw: { g: 300, outfit: [ch.id, 3] } });
const achHas = (id) => SAVE.ach.includes(id);
const ACH_TOAST = [];
function achCheck() {
  if (PG.r && STATE === 'run') { const id = (CHARS[PG.r.ch] || CHARS[0]).id, k = 'c_' + id; if (!(SAVE.st[k] >= PG.r.dist)) SAVE.st[k] = Math.floor(PG.r.dist); }
  let got = false;
  for (const a of ACH) {
    if (achHas(a.id)) continue;
    const [h, n] = a.f(); if (h < n) continue;
    SAVE.ach.push(a.id); got = true;
    const rw = a.rw || {};
    if (rw.g) SAVE.coins += rw.g;
    if (rw.s) SAVE.shards += rw.s;
    if (rw.outfit) ofGive(rw.outfit[0], rw.outfit[1]);
    if (rw.trail) trGive(rw.trail);
    const bits = [rw.g ? '+' + fmtInt(rw.g) + ' ALTIN' : '', rw.s ? '+' + rw.s + ' YILDIZ' : '', rw.outfit ? 'YENİ KIYAFET' : '', rw.trail ? 'YENİ İZ' : ''].filter(Boolean).join('  ');
    pgToast('BAŞARIM', a.t, bits, 15);
  }
  if (got) { writeSave(); sfx('ach'); buzz([20, 30, 60]); }
}

/* ---- hooks into the game ---- */
function startRun() { startRun__v9a(); pgStart(); }
function finishRun() { pgEnd(); finishRun__v9a(); }
function milestones() { milestones__v9a(); pgTick(); }
function doAction(a) {
  const vy = PL.vy, roll = PL.roll;
  doAction__v9a(a);
  if (STATE !== 'run' || !PG.on) return;
  if (a === 'up' && PL.vy !== vy && PL.vy >= JUMP_V - 0.01) pgAdd('jumps');
  if (a === 'down' && roll <= 0 && PL.roll > 0) pgAdd('rolls');
}
function activatePU(t, p) { activatePU__v9a(t, p); if (p && PG.on && t !== 'kut') pgAdd('pu'); }
function gainKut(p) { gainKut__v9a(p); if (PG.on) pgAdd('kut'); }
function nearMiss() { const c = nearCd; nearMiss__v9a(); if (nearCd !== c && PG.on) pgAdd('near'); }
function finImpact() {
  finImpact__v9a();
  if (!PG.on) return;
  pgAdd('hits');
  const b = BOSS_BIT[FIN.kind]; if (b != null) SAVE.st.boss |= 1 << b;
  NEB.shardsRun += 1; floatText('+1 YILDIZ', W / 2, H * 0.5, 0.9, 1.4);
}
function stumble() { stumble__v9a(); if (PG.r) PG.r.cleanFrom = dist; }
function doRevive() { doRevive__v9a(); if (PG.on) pgAdd('revive'); }
function takeCoin(c) { takeCoin__v9a(c); if (PG.r) PG.r.coinT = true; }

/* ---- toasts: one at a time, under the HUD's top row ---- */
const PGT = [];
function pgToast(l0, l1, l2, tone) { PGT.push({ l0, l1, l2, tone, t: 0, D: 2.8 }); if (PGT.length > 6) PGT.splice(1, 1); }
function pgDrawToast() {
  if (!PGT.length || STATE === 'pause') return;
  const T = PGT[0]; T.t += frameDt || 1 / 60;
  if (T.t > T.D) { PGT.shift(); return; }
  const a = clamp(Math.min(T.t / 0.25, (T.D - T.t) / 0.35), 0, 1), sl = Math.round((1 - a) * -26);
  const l1 = T.l1.length > 34 ? T.l1.slice(0, 33) + '.' : T.l1;
  const w = Math.min(W - 16, Math.max(150, textW(l1, 1) + 44, textW(T.l2 || '', 1) + 44)), h = T.l2 ? 40 : 30;
  const x = Math.round(W / 2 - w / 2), y = Math.round((STATE === 'menu' ? 8 : 62) + sl);
  ctx.globalAlpha = a;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + 1, w - 2, 1, T.tone);
  if (T.l0 === 'BAŞARIM') medal(x + 6, y + 7, true); else misIcon(x + 6, y + 7, true);
  drawText(T.l0, x + 26, y + 5, T.tone, 1, 'left');
  drawText(l1, x + 26, y + 15, 15, 1, 'left');
  if (T.l2) drawText(T.l2, x + 26, y + 26, 9, 1, 'left');
  ctx.globalAlpha = 1;
}
function drawBig() { drawBig__v9a(); pgDrawToast(); }

/* ---- small pixel icons ---- */
// a gold medal on a red ribbon (dark when not yet earned)
function medal(x, y, on) {
  const g = on ? 9 : 4, gD = on ? 19 : 5, rb = on ? 12 : 5;
  R(ctx, x + 3, y, 3, 6, rb); R(ctx, x + 9, y, 3, 6, rb); R(ctx, x + 5, y + 3, 5, 3, on ? 17 : 6);
  R(ctx, x + 3, y + 5, 9, 9, 8); R(ctx, x + 2, y + 6, 11, 7, 8); R(ctx, x + 4, y + 6, 7, 7, g); R(ctx, x + 3, y + 7, 9, 5, g);
  R(ctx, x + 6, y + 8, 3, 3, gD); R(ctx, x + 7, y + 7, 1, 5, gD); R(ctx, x + 5, y + 9, 5, 1, gD);
}
// a rolled scroll with a red seal (the daily missions)
function misIcon(x, y, on) {
  R(ctx, x + 1, y + 1, 13, 12, 8); R(ctx, x + 2, y + 2, 11, 10, on ? 15 : 4);
  R(ctx, x, y, 15, 3, 8); R(ctx, x + 1, y + 1, 13, 1, on ? 19 : 5); R(ctx, x, y + 11, 15, 3, 8); R(ctx, x + 1, y + 12, 13, 1, on ? 19 : 5);
  for (let k = 0; k < 3; k++) R(ctx, x + 4, y + 4 + k * 2, 7 - (k === 2 ? 3 : 0), 1, on ? 5 : 6);
  R(ctx, x + 9, y + 8, 4, 4, 8); R(ctx, x + 10, y + 9, 2, 2, on ? 12 : 5);
}
function tick(x, y, t) { for (let i = 0; i < 3; i++) R(ctx, x + i, y + 3 + i, 1, 2, t); for (let i = 0; i < 5; i++) R(ctx, x + 3 + i, y + 4 - i, 1, 2, t); }

/* ---- the GÖREVLER page ---- */
const PGUI = { open: false, tab: 0, pg: 0, flashT: 0 };
const ACH_PER = 6;
function misNews() { return SAVE.ach.length > SAVE.achSeen; }
function drawMisBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 146;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  misIcon(x + 4, y + 4, true);
  const Q = misToday(), nd = Q.done.filter(Boolean).length;
  drawText('GÖREVLER', x + 22, y + 8, 9, 1, 'left');
  drawText(nd + '/3', x + w - 6, y + 8, nd === 3 ? 13 : 15, 1, 'right');
  if (misNews() && Math.floor(time * 2) % 2 === 0) R(ctx, x + w - 7, y - 2, 4, 4, 9);
  BTNS.push({ x, y, w, h, id: 'pgOpen' });
}
function untilMidnight() {
  const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.floor((m - n) / 1000));
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60);
  return (hh ? hh + ' SA ' : '') + mm + ' DK';
}
function drawPgPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'pgNone' });
  const w = Math.min(W - 12, 300), h = Math.min(H - 16, 400), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  misIcon(x + 10, y + 8, true);
  drawText('GÖREVLER', W / 2, y + 8, 9, 2, 'center', 8);
  const tw = Math.floor((w - 24) / 2), na = SAVE.ach.length;
  chip(x + 10, y + 30, tw, 20, 'pgTab0', 'GÜNLÜK', '', PGUI.tab === 0, 9);
  chip(x + 14 + tw, y + 30, tw, 20, 'pgTab1', 'BAŞARIMLAR ' + na + '/' + ACH.length, '', PGUI.tab === 1, 9);
  const top = y + 58, bot = y + h - 40;
  if (PGUI.tab === 0) drawMisTab(x, top, w, bot); else drawAchTab(x, top, w, bot);
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'pgClose', false);
}
function pgBar(x, y, w, h, k, t) { R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 18); const f = Math.round((w - 2) * clamp(k, 0, 1)); if (f > 0) R(ctx, x + 1, y + 1, f, h - 2, t); }
function drawMisTab(x, top, w, bot) {
  const Q = misToday(), rh = 58;
  drawText('HER GÜN ÜÇ YENİ GÖREV', W / 2, top, 15, 1, 'center');
  for (let i = 0; i < 3; i++) {
    const ry = top + 14 + i * (rh + 6), m = misDef(Q.ids[i]), n = m.n[i], p = Math.min(Q.p[i], n), done = Q.done[i], rw = MIS_RW[i];
    R(ctx, x + 6, ry, w - 12, rh, done ? 19 : 18); R(ctx, x + 7, ry + 1, w - 14, rh - 2, 14);
    R(ctx, x + 7, ry + 1, 3, rh - 2, [13, 9, 12][i]);
    drawText(['KOLAY', 'ORTA', 'ZOR'][i], x + 16, ry + 5, [13, 9, 12][i], 1, 'left');
    const L = wrapText(misText(i), w - 34, 1);
    L.slice(0, 2).forEach((l, k) => drawText(l, x + 16, ry + 16 + k * 10, done ? 4 : 15, 1, 'left'));
    const by = ry + rh - 15;
    if (done) { tick(x + 16, by - 1, 13); drawText('TAMAM', x + 28, by, 13, 1, 'left'); }
    else {
      pgBar(x + 16, by - 1, w - 132, 9, p / n, 9);
      const pv = m.v === 'dist' || m.v === 'clean' || m.v === 'nocoin' || m.v === 'cdist' ? fmtInt(p) + ' M' : fmtInt(p);
      drawText(pv + ' / ' + fmtInt(n), x + 16 + (w - 132) / 2, by + 1, 15, 1, 'center', 8);
    }
    const rx = x + w - 12;
    ctx.drawImage(SPR.coin[0], rx - 106, by); drawText('+' + fmtInt(rw.g), rx - 94, by + 1, done ? 4 : 9, 1, 'left');
    shardIco(rx - 40, by - 1); drawText('+' + rw.s, rx - 30, by + 1, done ? 4 : 16, 1, 'left');
  }
  drawText('YENİLERİ ' + untilMidnight() + ' SONRA', W / 2, bot - 14, 4, 1, 'center');
}
function shardIco(x, y) { R(ctx, x + 2, y, 4, 1, 8); R(ctx, x + 1, y + 1, 6, 5, 8); R(ctx, x + 2, y + 6, 4, 1, 8); R(ctx, x + 3, y + 7, 2, 1, 8); R(ctx, x + 2, y + 1, 4, 5, 16); R(ctx, x + 3, y + 2, 1, 3, 11); R(ctx, x + 3, y + 6, 2, 1, 16); }
function achOrder() {   // earned last; among the rest, the closest first
  return ACH.map((a, i) => { const [h, n] = a.f(), d = achHas(a.id); return { a, i, d, k: d ? 2 + i * 1e-4 : 1 - clamp(h / n, 0, 1) + i * 1e-4 }; }).sort((p, q) => p.k - q.k);
}
function drawAchTab(x, top, w, bot) {
  const L = achOrder(), pages = Math.ceil(L.length / ACH_PER);
  PGUI.pg = clamp(PGUI.pg, 0, pages - 1);
  const rh = Math.floor((bot - top - 36) / ACH_PER);
  for (let k = 0; k < ACH_PER; k++) {
    const e = L[PGUI.pg * ACH_PER + k]; if (!e) break;
    const a = e.a, ry = top + k * rh, [h, n] = a.f(), d = e.d;
    R(ctx, x + 6, ry, w - 12, rh - 4, d ? 19 : 18); R(ctx, x + 7, ry + 1, w - 14, rh - 6, 14);
    medal(x + 11, ry + Math.round((rh - 4) / 2) - 7, d);
    drawText(a.t.length > 30 ? a.t.slice(0, 29) + '.' : a.t, x + 32, ry + 5, d ? 9 : 15, 1, 'left');
    drawText(a.d.length > 38 ? a.d.slice(0, 37) + '.' : a.d, x + 32, ry + 15, d ? 4 : 11, 1, 'left');
    const rw = a.rw || {}, parts = [rw.g ? fmtInt(rw.g) + ' ALTIN' : '', rw.s ? rw.s + ' YILDIZ' : '', rw.outfit ? 'KIYAFET' : '', rw.trail ? 'İZ' : ''].filter(Boolean).join(' + ');
    if (d) { tick(x + 32, ry + 24, 13); drawText('KAZANILDI', x + 44, ry + 25, 13, 1, 'left'); }
    else if (n > 1) { pgBar(x + 32, ry + 24, 70, 8, h / n, 9); drawText(parts, x + w - 12, ry + 25, 9, 1, 'right'); }
    else drawText(parts, x + 32, ry + 25, 9, 1, 'left');
  }
  const ny = bot - 28;
  for (const [dd, xa] of [[-1, x + 12], [1, x + w - 12 - 30]]) {
    R(ctx, xa, ny, 30, 24, 8); R(ctx, xa + 1, ny + 1, 28, 22, 18);
    for (let i = 0; i < 7; i++) R(ctx, dd < 0 ? xa + 11 + i : xa + 18 - i, ny + 12 - i, 1, 2 * i + 1, 9);
    BTNS.push({ x: xa, y: ny, w: 30, h: 24, id: dd < 0 ? 'pgPrev' : 'pgNext' });
  }
  drawText((PGUI.pg + 1) + ' / ' + pages, W / 2, ny + 9, 15, 1, 'center');
}
function pgOpen() { PGUI.open = true; PGUI.pg = 0; misToday(); if (SAVE.ach.length > SAVE.achSeen) { PGUI.tab = PGUI.tab || (misToday().done.every(Boolean) ? 1 : 0); } }
function pgClose() { PGUI.open = false; if (PGUI.tab === 1 || SAVE.achSeen < SAVE.ach.length) { SAVE.achSeen = SAVE.ach.length; writeSave(); } }
function pgFlip(d) { const n = Math.ceil(ACH.length / ACH_PER); PGUI.pg = (PGUI.pg + d + n) % n; sfx('click'); }
function drawMenu() {
  if (PGUI.open) { drawPgPage(); return; }
  drawMenu__v9a();
  if (!UPUI.open && !BOOK.open) drawMisBtn();
  PG.menuT += frameDt || 1 / 60;
  if (PG.menuT > 1) { PG.menuT = 0; achCheck(); }
}
function onButton(id) {
  if (id === 'pgNone') return;
  if (id === 'pgOpen') { sfx('click'); pgOpen(); return; }
  if (id === 'pgClose') { sfx('click'); pgClose(); return; }
  if (id === 'pgTab0' || id === 'pgTab1') { const t = +id[5]; if (PGUI.tab !== t) { PGUI.tab = t; PGUI.pg = 0; sfx('tab'); if (t === 1) { SAVE.achSeen = SAVE.ach.length; writeSave(); } } return; }
  if (id === 'pgPrev' || id === 'pgNext') { pgFlip(id === 'pgPrev' ? -1 : 1); return; }
  onButton__v9a(id);
}
const menuBack__v9a = window.__pxMenuBack;
window.__pxMenuBack = () => { if (PGUI.open) { pgClose(); return true; } return menuBack__v9a(); };
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !PGUI.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  const k = e.key;
  if (k === 'Escape' || k === 'Backspace') pgClose();
  else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { if (PGUI.tab === 1) pgFlip(-1); }
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') { if (PGUI.tab === 1) pgFlip(1); }
  else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'Tab') { PGUI.tab = 1 - PGUI.tab; PGUI.pg = 0; sfx('tab'); }
}, true);
{   // a sideways swipe on the achievements turns the page
  let sw = null;
  cvs.addEventListener('pointerdown', (e) => { sw = STATE === 'menu' && PGUI.open && PGUI.tab === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, done: false } : null; });
  cvs.addEventListener('pointermove', (e) => {
    if (!sw || sw.done || e.pointerId !== sw.id || !PGUI.open) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, r = cvs.getBoundingClientRect();
    if (Math.abs(dx) > r.width * 0.12 && Math.abs(dx) > Math.abs(dy) * 1.4) { sw.done = true; pgFlip(dx < 0 ? 1 : -1); }
  });
  cvs.addEventListener('pointerup', () => { sw = null; });
}
