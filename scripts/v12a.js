/* ===== V12-A · EŞYALAR, EFSUNLAR, TEÇHİZAT: 14 weapon families and 6 armour slots, each in 4 rarities (SIRADAN, NADİR,
   EFSANEVİ, İLAHİ): 80 items. The weapon decides the strike (reach, recovery, how many pieces one strike breaks, whether it
   sweeps the side lanes, its pose and trail); armour raises health, cuts damage, speeds the recovery, adds gold and power-up
   time. Rare and better items carry enchantments (efsun): YAKMA, ZEHİR, DONDURMA, SERSEMLETME, KAN ÇEKME, YILDIRIM, GERİ
   İTME, HIZ, ALTIN BULMA, DİRENÇ. Items are owned in SAVE.inv (id → level 1-5; a duplicate from a chest raises the level,
   +12 % per level) and worn in SAVE.eq (slot → id). Nothing is worn by default, so a fresh save plays exactly as before.
   The development build (allOpen) owns every item. TEÇHİZAT opens from the menu. ===== */
const RAR = [
  { k: 0, n: 'SIRADAN', tone: 2, css: '#c6c6c6', s: 1, steel: 0x8a8f96, steelD: 0x5a5e66, trim: 0x7a5a3a },
  { k: 1, n: 'NADİR', tone: 11, css: '#3fd0e8', s: 1.8, steel: 0xc8d0da, steelD: 0x8a929c, trim: 0xb07a3a },
  { k: 2, n: 'EFSANEVİ', tone: 16, css: '#8a5cff', s: 3, steel: 0x9a8cae, steelD: 0x5a4e6a, trim: 0xb02a3a },
  { k: 3, n: 'İLAHİ', tone: 9, css: '#ffcf3a', s: 4.5, steel: 0xe8dcc0, steelD: 0xb09a6a, trim: 0xe8c050 }
];
// weapon families: kind, reach (m), recovery (s), side lanes too, pieces per strike, pose, what is special
const WFAM = {
  kilic: { n: 'KILIÇ', kind: 'melee', reach: 5.5, cd: 0.8, side: 0, pierce: 1, pose: 'blade', d: 'DENGELİ: ORTA MENZİL, ORTA HIZ' },
  hancer: { n: 'HANÇER', kind: 'melee', reach: 4.2, cd: 0.45, side: 0, pierce: 1, pose: 'stab', d: 'ÇOK HIZLI AMA KISA' },
  cift: { n: 'ÇİFT KILIÇ', kind: 'melee', reach: 5, cd: 0.6, side: 0, pierce: 2, pose: 'twin', d: 'İKİ ELLE: BİR VURUŞTA İKİ PARÇA' },
  yay: { n: 'YAY', kind: 'ranged', reach: 16, cd: 0.95, side: 0, pierce: 1, pose: 'bow', d: 'UZAK MENZİL OK' },
  arbalet: { n: 'ARBALET', kind: 'ranged', reach: 20, cd: 1.25, side: 0, pierce: 3, pose: 'gun', d: 'YAVAŞ AMA OKU ÜÇ PARÇAYI DELER' },
  mizrak: { n: 'MIZRAK', kind: 'melee', reach: 8, cd: 0.9, side: 0, pierce: 2, pose: 'thrust', d: 'UZUN SAPLI: İKİ PARÇAYI ŞİŞLER' },
  topuz: { n: 'TOPUZ', kind: 'melee', reach: 5.5, cd: 0.85, side: 0, pierce: 1, pose: 'blade', heal: 2, d: 'HER KIRIŞ +2 CAN' },
  balta: { n: 'BALTA', kind: 'melee', reach: 5.5, cd: 0.95, side: 1, pierce: 1, pose: 'sweep', d: 'GENİŞ SAVURUŞ: YAN ŞERİTLER DE' },
  balyoz: { n: 'BALYOZ', kind: 'melee', reach: 6.5, cd: 1.3, side: 1, pierce: 2, pose: 'slam', d: 'AĞIR: ÜÇ ŞERİDİ BİRDEN EZER' },
  kamci: { n: 'KAMÇI', kind: 'melee', reach: 9, cd: 0.75, side: 0, pierce: 1, pose: 'whip', d: 'UZAĞA UZANIR, HIZLI DÖNER' },
  tirpan: { n: 'TIRPAN', kind: 'melee', reach: 6, cd: 1.05, side: 1, pierce: 1, pose: 'sweep', heal: 1, d: 'YAN ŞERİTLER, HER KIRIŞ +1 CAN' },
  sapan: { n: 'SAPAN', kind: 'ranged', reach: 14, cd: 0.55, side: 0, pierce: 1, pose: 'sling', d: 'HIZLI ATIŞ' },
  asa: { n: 'ASA', kind: 'ranged', reach: 12, cd: 0.9, side: 1, pierce: 1, pose: 'staff', d: 'ATEŞ YELPAZESİ: ÜÇ ŞERİT' },
  bumerang: { n: 'BUMERANG', kind: 'ranged', reach: 13, cd: 0.8, side: 0, pierce: 2, pose: 'sling', d: 'GİDER, İKİ PARÇA KIRAR, DÖNER' }
};
const WFAM_K = Object.keys(WFAM);
const SLOTS = [
  { k: 'silah', n: 'SİLAH' }, { k: 'migfer', n: 'MİĞFER' }, { k: 'zirh', n: 'ZIRH' }, { k: 'eldiven', n: 'KOLÇAK' },
  { k: 'bot', n: 'ÇİZME' }, { k: 'pelerin', n: 'ÖRTÜ' }, { k: 'tilsim', n: 'TILSIM' }
];
// armour: stat per rarity step (multiplied by RAR[r].s)
const ASTAT = {
  migfer: { hp: 8, def: 3 }, zirh: { hp: 15, def: 5 }, eldiven: { cd: 4, rng: 4 }, bot: { regen: 15, pu: 5 },
  pelerin: { def: 3, gold: 6 }, tilsim: { gold: 5, pu: 6 }
};
const EFS = {
  yakma: { n: 'YAKMA', d: 'KIRILANIN ARDINDAKİ PARÇA DA YANAR' },
  zehir: { n: 'ZEHİR', d: 'ŞERİTTEKİ KÜÇÜK DÜŞMAN ZEHİRLENİP DÜŞER' },
  donma: { n: 'DONDURMA', d: 'KUSURSUZ PENCERESİ GENİŞ, AĞIR ÇEKİM UZUN' },
  sersem: { n: 'SERSEMLETME', d: 'KOVALAYANIN SALDIRISI %40 SERSEMLER' },
  kan: { n: 'KAN ÇEKME', d: 'HER KIRIŞ +2 CAN' },
  yildirim: { n: 'YILDIRIM', d: 'VURUŞ YAN ŞERİTLERE SIÇRAR' },
  itme: { n: 'GERİ İTME', d: '25 SN DE BİR ÇARPMAYI HASARSIZ SAVAR' },
  hiz: { n: 'HIZ', d: 'TOPARLANMA %20 KISA' },
  altin: { n: 'ALTIN BULMA', d: 'ALTIN +%15, KIRILAN PARÇA ALTIN DÜŞÜRÜR' },
  direnc: { n: 'DİRENÇ', d: 'ALINAN HASAR %10 AZ' },
  nefes: { n: 'İKİNCİ NEFES', d: 'KOŞUDA BİR KEZ CAN BİTİNCE 25 CANLA KALKAR' },
  kalkan: { n: 'TENGRİ KALKANI', d: 'KOŞUYA KALKANLA BAŞLAR' }
};
// names [sıradan, nadir, efsanevi, ilahi] and enchantments [nadir, efsanevi, ilahi]
const ITEM_DEF = {
  kilic: [['DEMİR KILIÇ', 'ALP KILICI', 'KURT DİŞİ', 'TENGRİ KILICI'], [['hiz'], ['yakma', 'kan'], ['yildirim', 'donma']]],
  hancer: [['KEMİK HANÇER', 'BIÇKI', 'KARA DİKEN', 'AY HANÇERİ'], [['zehir'], ['zehir', 'hiz'], ['donma', 'kan']]],
  cift: [['İKİZ PALA', 'ÇİFT YATAĞAN', 'KIZIL İKİZLER', 'GÜN İLE AY'], [['kan'], ['yakma', 'hiz'], ['yildirim', 'kan']]],
  yay: [['SÖĞÜT YAY', 'BOYNUZ YAY', 'KARTAL YAYI', 'GÖKYAY'], [['zehir'], ['yakma'], ['yildirim', 'donma']]],
  arbalet: [['TAHTA ARBALET', 'KALE ARBALETİ', 'EJDER ARBALETİ', 'YILDIRIM ARBALETİ'], [['sersem'], ['yakma', 'sersem'], ['yildirim', 'altin']]],
  mizrak: [['SIRIK MIZRAK', 'SÜNGÜ', 'KURT MIZRAĞI', 'GÖK SÜNGÜSÜ'], [['itme'], ['donma', 'kan'], ['yildirim', 'itme']]],
  topuz: [['ODUN TOPUZ', 'DEMİR TOPUZ', 'KARA GÜRZ', 'AK TOPUZ'], [['sersem'], ['sersem', 'direnc'], ['itme', 'kan']]],
  balta: [['ODUN BALTASI', 'TEBER', 'KURT TEBERİ', 'TAMGA TEBER'], [['yakma'], ['kan', 'sersem'], ['yakma', 'yildirim']]],
  balyoz: [['TAŞ BALYOZ', 'DEMİRCİ BALYOZU', 'DAĞ KIRAN', 'GÖKTAŞI BALYOZU'], [['itme'], ['sersem', 'itme'], ['donma', 'direnc']]],
  kamci: [['DERİ KAMÇI', 'AT KAMÇISI', 'YILAN KAMÇI', 'ŞİMŞEK KAMÇI'], [['zehir'], ['zehir', 'hiz'], ['yildirim', 'hiz']]],
  tirpan: [['EKİN TIRPANI', 'ÇAYIR TIRPANI', 'KARA TIRPAN', 'AY TIRPANI'], [['kan'], ['zehir', 'kan'], ['donma', 'yakma']]],
  sapan: [['ÇOBAN SAPANI', 'AVCI SAPANI', 'KARTAL SAPANI', 'GÖKTAŞI SAPANI'], [['altin'], ['hiz', 'altin'], ['yildirim', 'sersem']]],
  asa: [['ARDIÇ ASA', 'KAM ASASI', 'ATEŞ ASASI', 'UMAY ASASI'], [['yakma'], ['yakma', 'donma'], ['yildirim', 'kan']]],
  bumerang: [['KAYIN BUMERANG', 'AVCI BUMERANGI', 'KUZGUN BUMERANG', 'GÜNEŞ BUMERANGI'], [['hiz'], ['altin', 'hiz'], ['yakma', 'yildirim']]],
  migfer: [['KEÇE BÖRK', 'DEMİR MİĞFER', 'KARTAL TOLGASI', 'TENGRİ TOLGASI'], [['direnc'], ['direnc', 'sersem'], ['direnc', 'itme']]],
  zirh: [['DERİ YELEK', 'PULLU ZIRH', 'KARA LAMEL', 'ALTIN LAMEL'], [['direnc'], ['itme', 'direnc'], ['kalkan', 'direnc']]],
  eldiven: [['DERİ ELDİVEN', 'OKÇU ELDİVENİ', 'DEMİR KOLÇAK', 'ŞAHİN KOLÇAĞI'], [['hiz'], ['hiz', 'yakma'], ['hiz', 'donma']]],
  bot: [['KEÇE ÇİZME', 'YOL ÇİZMESİ', 'RÜZGÂR ÇİZMESİ', 'TULPAR ÇİZMESİ'], [['altin'], ['hiz', 'altin'], ['itme', 'hiz']]],
  pelerin: [['YÜN KEPENEK', 'KURT POSTU', 'GECE PELERİNİ', 'ANKA PELERİNİ'], [['altin'], ['zehir', 'direnc'], ['nefes', 'altin']]],
  tilsim: [['KEMİK MUSKA', 'DİŞ MUSKA', 'KUT MUSKASI', 'TENGRİ MUSKASI'], [['altin'], ['altin', 'kan'], ['nefes', 'kalkan']]]
};
const ITEMS = [];
for (const fk in ITEM_DEF) {
  const [names, ef] = ITEM_DEF[fk], weapon = !!WFAM[fk];
  for (let r = 0; r < 4; r++) ITEMS.push({ id: fk + r, fam: fk, slot: weapon ? 'silah' : fk, r, n: names[r], ef: r ? ef[r - 1] : [] });
}
const ITEM = {}; for (const it of ITEMS) ITEM[it.id] = it;
Object.assign(SAVE, { inv: {}, eq: {} });
function invFix() {
  if (!SAVE.inv || typeof SAVE.inv !== 'object' || Array.isArray(SAVE.inv)) SAVE.inv = {};
  for (const k in SAVE.inv) if (!ITEM[k] || !(SAVE.inv[k] >= 1)) delete SAVE.inv[k]; else SAVE.inv[k] = Math.min(5, Math.floor(SAVE.inv[k]));
  if (!SAVE.eq || typeof SAVE.eq !== 'object' || Array.isArray(SAVE.eq)) SAVE.eq = {};
  for (const s in SAVE.eq) { const it = ITEM[SAVE.eq[s]]; if (!it || it.slot !== s || !invHas(it.id)) delete SAVE.eq[s]; }
}
function invHas(id) { return !!SAVE.inv[id] || (allOpen() && !!ITEM[id]); }
function invLv(id) { return SAVE.inv[id] || (allOpen() && ITEM[id] ? 1 : 0); }
function eqItem(slot) { const id = SAVE.eq[slot]; return id && invHas(id) ? ITEM[id] : null; }
function lvK(id) { return 1 + 0.12 * (invLv(id) - 1); }
// the totals of everything worn
const EQS = { hp: 0, def: 0, cd: 0, rng: 0, regen: 0, pu: 0, gold: 0, ef: {}, fam: null, wr: 0, wid: '' };
function eqCalc() {
  const S = { hp: 0, def: 0, cd: 0, rng: 0, regen: 0, pu: 0, gold: 0, ef: {}, fam: null, wr: 0, wid: '' };
  for (const sl of SLOTS) {
    const it = eqItem(sl.k); if (!it) continue;
    const k = RAR[it.r].s * lvK(it.id);
    if (it.slot === 'silah') { S.fam = it.fam; S.wr = it.r; S.wid = it.id; }
    else { const A = ASTAT[it.slot]; for (const st in A) S[st] += A[st] * k; }
    for (const e of it.ef) S.ef[e] = (S.ef[e] || 0) + 1;
  }
  S.def = Math.min(60, S.def + (S.ef.direnc ? 10 * S.ef.direnc : 0)); S.cd = Math.min(45, S.cd); S.hp = Math.round(S.hp);
  Object.assign(EQS, S);
  HP.max = 100 + S.hp; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') HP.v = HP.max; else HP.v = Math.min(HP.v, HP.max);
  applyUpgrades();
  return S;
}
function applyUpgrades() { applyUpgrades__v12a(); const k = 1 + (EQS.pu || 0) / 100; for (const t of ['magnet', 'shield', 'sjump']) PU_DUR[t] *= k; }
function loadSave() { loadSave__v12a(); invFix(); eqCalc(); }
// the weapon's numbers, with rarity and level
function wStat() {
  const f = EQS.fam ? WFAM[EQS.fam] : null, r = EQS.wr, lk = EQS.wid ? lvK(EQS.wid) : 1;
  const base = f || { kind: stkCls__v12a() === 'bow' || stkCls__v12a() === 'gun' ? 'ranged' : 'melee', reach: stkRange__v12a(stkCls__v12a()), cd: STK_CD, side: 0, pierce: 1 };
  const reach = base.reach * (1 + (f ? 0.06 * r : 0) + (lk - 1) * 0.5) * (1 + EQS.rng / 100);
  let cd = base.cd * (1 - (f ? 0.07 * r : 0)) * (1 - EQS.cd / 100); if (EQS.ef.hiz) cd *= Math.pow(0.8, EQS.ef.hiz);
  return { f, kind: base.kind, reach, cd: Math.max(0.3, cd), side: base.side, pierce: base.pierce + (f && r >= 2 ? 1 : 0), heal: (f && f.heal) || 0 };
}
function stkCls() { return EQS.fam ? WFAM[EQS.fam].pose : stkCls__v12a(); }
function stkRange(c) { return wStat().reach; }
const STK_RANGED = new Set(['bow', 'gun', 'sling', 'staff']);
// the targets one strike takes: nearest pieces in the lane (as many as it pierces), the nearest in each side lane for a sweep,
// a jump to the side lanes for YILDIRIM
function stkTargets(ws) {
  const own = [], side = { '-1': null, '1': null };
  for (const o of OBS) {
    if (!stkCan(o)) continue; const a = o.z1 - dist; if (a < -0.3) continue;
    const dl = o.lane - PL.lane;
    if (dl === 0 && a <= ws.reach) own.push([a, o]);
    else if ((dl === 1 || dl === -1) && (ws.side || EQS.ef.yildirim) && a <= ws.reach * (ws.side ? 1 : 1.2) && (!side[dl] || a < side[dl][0])) side[dl] = [a, o];
  }
  own.sort((p, q) => p[0] - q[0]);
  const L = own.slice(0, ws.pierce);
  for (const k of ['-1', '1']) if (side[k]) L.push(side[k]);
  return L;
}
function stkTarget(R) { const L = stkTargets(wStat()); for (const [, o] of L) if (o.lane === PL.lane) return o; return null; }
function strike() {
  if (STK.cd > 0 || PL.dead || STATE !== 'run' || FIN.ph === 'win' || FIN.ph === 'strike') return false;
  const ws = wStat(); STK.cd = STK.cdMax = ws.cd;
  const L = stkTargets(ws), first = L.find((p) => p[1].lane === PL.lane), win = EQS.ef.donma ? 0.2 : 0.13;
  stkAnim(first ? first[1] : null, L);
  L.forEach(([a, o], i) => {
    const ranged = ws.kind === 'ranged', perf = o === (first && first[1]) && a / Math.max(8, speed || 14) < win;
    STK.pend.push({ o, t: (ranged ? 0.05 + Math.max(0, a) / 60 : 0.06) + i * 0.03, perf, side: o.lane !== PL.lane });
  });
  return true;
}
function stkAnim(o, L) {
  STK.cls = stkCls(); STK.st = 0; STK.side = -STK.side;
  const c = EQS.fam ? [RAR[EQS.wr].trim, RAR[EQS.wr].steel, 0xfff0c0] : FIN_COL[STK.cls] || FIN_COL.blade, ranged = STK_RANGED.has(STK.cls);
  const lanes = L && L.length ? [...new Set(L.map((p) => p[1].lane))] : [PL.lane];
  if (ranged) {
    for (const ln of lanes) {
      const t = L && L.find((p) => p[1].lane === ln), tz = t ? (t[1].z1 + t[1].z2) / 2 : dist + stkRange(STK.cls), tx = laneX(ln), n = 10;
      for (let i = 0; i < n; i++) { const k = i / n; addPart(lerp(PL.x, tx, k), PL.y + 1.25, dist + 0.6 + (tz - dist - 0.6) * k, 0, 0, 0, 0.12 + k * 0.08, c[i % 3], STK.cls === 'staff' ? 0.08 : 0.05, 0, true, k * 0.08); }
    }
    if (STK.cls === 'gun') { sparks(PL.x + 0.2, PL.y + 1.25, dist + 0.6, 8, [0xffffff, 0xffe080], 3, 0.18, 0.06); sfx('crack'); } else sfx('whoosh');
  } else {
    const wide = STK.cls === 'sweep' || STK.cls === 'slam', R = wide ? 2.6 : STK.cls === 'thrust' || STK.cls === 'whip' ? 0.5 : 1.1, n = wide ? 18 : 12;
    if (STK.cls === 'thrust' || STK.cls === 'whip') {
      const reach = Math.min(stkRange(STK.cls), 9);
      for (let i = 0; i < n; i++) { const k = i / (n - 1); addPart(PL.x + (STK.cls === 'whip' ? Math.sin(k * PI) * 0.6 * STK.side : 0), PL.y + 1.1 + (STK.cls === 'whip' ? Math.sin(k * PI * 2) * 0.2 : 0), dist + 0.8 + reach * k, 0, 0, 2, 0.14, c[i % 3], 0.06, 0, true, k * 0.06); }
    } else for (let i = 0; i < n; i++) { const q = (i / (n - 1) - 0.5) * 2.4 * STK.side; addPart(PL.x + Math.sin(q) * R, PL.y + (STK.cls === 'slam' ? 0.3 : 1.0) + Math.cos(q) * 0.35, dist + 0.9 + Math.cos(q) * 0.5, Math.sin(q) * 2, 0, 3, 0.16, c[i % 3], 0.07, 0, true, i * 0.006); }
    if (STK.cls === 'slam') { sparks(PL.x, 0.2, dist + 1.5, 16, [0xd8c8a8, 0xffffff, c[0]], 5, 0.4, 0.09, 1); addShake(3); sfx('boulder'); } else sfx('swing');
  }
}
function stkHit(o, perf) {
  if (o.gone) return;
  stkHit__v12a(o, perf);
  const ws = wStat(), x = laneX(o.lane), wz = (o.z1 + o.z2) / 2;
  const heal = ws.heal + 2 * (EQS.ef.kan || 0);
  if (heal) { HP.v = Math.min(HP.max, HP.v + heal); HPFX.g = Math.max(HPFX.g, 0.35); }
  if (EQS.ef.altin) { coinsRun += 2 * EQS.ef.altin; sparks(x, 1.2, wz, 6, [0xffd23a, 0xffe98a], 2.5, 0.4, 0.07, 1); }
  // YAKMA: the next breakable piece behind it in the same lane burns too (no chain)
  if (EQS.ef.yakma && !o.burnt) {
    let nx = null, nz = 1e9;
    for (const q of OBS) { if (q === o || q.lane !== o.lane || !stkCan(q)) continue; const d = q.z1 - o.z2; if (d > 0 && d < 10 * EQS.ef.yakma && d < nz) { nz = d; nx = q; } }
    if (nx) { nx.burnt = true; sparks(x, 1.0, (nx.z1 + nx.z2) / 2, 14, [0xff5a1a, 0xffb02a, 0xffe080], 4, 0.6, 0.09, 1.4); STK.pend.push({ o: nx, t: 0.18, perf: false }); }
  }
  if (EQS.ef.yildirim && o.lane !== PL.lane) sparks(x, 1.6, wz, 10, [0xfff6d0, 0xffe080, 0xffffff], 5, 0.25, 0.06, 0.5);
}
// ZEHİR: now and then a small enemy ahead in the lane falls by itself; İKİNCİ NEFES, GERİ İTME, TENGRİ KALKANI
const EQR = { zT: 0, pushT: 0, wind: false, shield: false };
function eqTick(dt) {
  if (STATE !== 'run' || PL.dead) return;
  if (EQR.pushT > 0) EQR.pushT -= dt;
  if (EQS.regen && HP.calm > 5 && HP.v < HP.max) HP.v = Math.min(HP.max, HP.v + dt * 4 * EQS.regen / 100);
  if (EQS.ef.kalkan && !EQR.shield && runTime > 0.3) { EQR.shield = true; if (!hasPU('shield')) activatePU('shield', null); }
  if (EQS.ef.zehir) {
    EQR.zT -= dt;
    if (EQR.zT <= 0) {
      EQR.zT = 4 / EQS.ef.zehir;
      let best = null, bz = 1e9;
      for (const o of OBS) { if (o.gone || o.lane !== PL.lane || !/^mn_/.test(o.kind)) continue; const a = o.z1 - dist; if (a > 3 && a < 25 && a < bz) { bz = a; best = o; } }
      if (best) { sparks(laneX(best.lane), 1.0, best.z1, 12, [0x9a3ac8, 0x5a1a7a, 0xd8a0ff], 2.5, 0.7, 0.08, -0.4); STK.pend.push({ o: best, t: 0.25, perf: false }); floatText('ZEHİR', W / 2, H * 0.4, 0.8, 0.7); }
    }
  }
}
function hpDamage(n) {
  if (n > 0 && EQS.def) n = Math.max(1, Math.round(n * (1 - EQS.def / 100)));
  let r = hpDamage__v12a(n);
  if (!r && EQS.ef.nefes && !EQR.wind) { EQR.wind = true; HP.v = 25; PL.inv = Math.max(PL.inv, 2); r = true; bigText('İKİNCİ NEFES!', 1.4); sparks(PL.x, 1.2, dist, 24, [0xffe080, 0xffffff, 0xffcf3a], 5, 0.7, 0.09, 1); sfx('power'); }
  return r;
}
function hpCrash(hit, o) {
  if (EQS.ef.itme && EQR.pushT <= 0 && hit !== 'fall') {
    EQR.pushT = 25 / EQS.ef.itme; PL.inv = Math.max(PL.inv, 1.3); PL.slow = 0.4;
    if (o && (o.type === 'low' || o.type === 'high' || o.type === 'small')) { o.gone = true; if (o.obj) burst(o); }
    sparks(PL.x, PL.y + 1.0, dist - 0.3, 18, [0xfff0c0, 0xffd23a, 0xffffff], 5, 0.5, 0.09, 1); sfx('boulder'); addShake(5);
    floatText('GERİ İTME!', W / 2, H * 0.38, 1, 0.9);
    return true;
  }
  return hpCrash__v12a(hit, o);
}
function chPlace(level) {
  if (EQS.ef.sersem && Math.random() < Math.min(0.7, 0.4 * EQS.ef.sersem)) { floatText(chaserName() + ' SERSEMLEDİ', W / 2, H * 0.3, 0.9, 1.2); return true; }
  return chPlace__v12a(level);
}
function realmCoinK() { return realmCoinK__v12a() * (1 + (EQS.gold + 15 * (EQS.ef.altin || 0)) / 100); }
function milestones() { milestones__v12a(); eqTick(frameDt || 1 / 60); }
function resetRun() { resetRun__v12a(); EQR.zT = 2; EQR.pushT = 0; EQR.wind = false; EQR.shield = false; STK.cdMax = wStat().cd; }
// poses for the new families
function stkPose(P) {
  if (STK.st < 0) return;
  const c = STK.cls;
  if (!['stab', 'twin', 'thrust', 'sweep', 'slam', 'whip', 'sling', 'staff'].includes(c)) { stkPose__v12a(P); return; }
  const u = clamp(STK.st / (c === 'stab' ? 0.2 : 0.32), 0, 1), w = Math.sin(u * PI), s = STK.side, T = (n, x) => { P[n] = lerp(P[n], x, w); };
  if (c === 'stab') { T('torsoY', s * 0.3); T('sR', 1.4); T('eR', 0.1); T('sRz', -0.1); }
  else if (c === 'twin') { T('torsoY', s * 0.5); T('sR', 1.5); T('sRz', -0.2 - 1.0 * (1 - u)); T('sL', 1.5); T('sLz', 0.2 + 1.0 * u); T('eR', 0.15); T('eL', 0.15); }
  else if (c === 'thrust') { T('torsoY', 0.5); T('torsoX', -0.3); T('sR', 1.6); T('eR', 0.0); T('sL', 1.2); T('eL', 0.6); }
  else if (c === 'sweep') { T('torsoY', s * 1.0); T('torsoX', -0.15); T('sR', 1.3); T('sRz', -1.2 * s); T('sL', 1.2); T('eL', 0.5); T('neckY', s * 0.4); }
  else if (c === 'slam') { T('sR', 2.6 - 1.6 * u); T('sL', 2.6 - 1.6 * u); T('eR', 0.2); T('eL', 0.2); T('torsoX', -0.35 + 0.7 * u); }
  else if (c === 'whip') { T('torsoY', s * 0.4); T('sR', 2.2 - 0.9 * u); T('eR', 0.8 * (1 - u)); T('sRz', -0.3); }
  else if (c === 'sling') { T('torsoY', 0.5); T('sR', 2.0 - 0.6 * u); T('eR', 0.4); T('sRz', -0.6 + 0.6 * u); }
  else if (c === 'staff') { T('torsoY', 0.3); T('sR', 1.6); T('eR', 0.1); T('sL', 1.5); T('eL', 0.3); }
}
// the recovery bar knows the weapon's own recovery
STK.cdMax = STK_CD;

/* ---- the weapon in the hand: built in the right forearm's frame (the fist at y −0.214, z −0.016), the character's own
   held sword left out while an item is worn ---- */
const EQW = { hide: false };
function heldSword(m, o) { if (EQW.hide) return; heldSword__v12a(m, o); }
// a segment in the x–y plane (seen whole from the front)
function segXY(m, c, z, A, B, w, t) { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); m.box(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, w, L, t, 0, 0, Math.atan2(-dx, dy)); }
function wepModel(m, fam, r, left) {
  const Q = RAR[r], F = [-0.214, -0.016], st = Q.steel, sd = Q.steelD, tr = Q.trim, wood = r === 3 ? 0xe8dcc0 : r === 2 ? 0x2a1a22 : 0x5a3a22;
  const shaft = (a, back, fwd, w, c) => { const d = [Math.cos(a), Math.sin(a)]; segYZ(m, c, 0, [F[0] - d[0] * back, F[1] - d[1] * back], [F[0] + d[0] * fwd, F[1] + d[1] * fwd], w, w); return d; };
  const at = (d, k) => [F[0] + d[0] * k, F[1] + d[1] * k];
  const sx = left ? -1 : 1;
  switch (fam) {
    case 'kilic': heldSword(m, { len: 0.68, w: 0.07, bend: 0.12, a: 2.25, trim: tr, steel: st, steelD: sd, gw: 0.11 }); break;
    case 'hancer': heldSword(m, { len: 0.32, w: 0.06, bend: 0.1, a: 2.4, trim: tr, steel: st, steelD: sd, gw: 0.07, n: 4 }); break;
    case 'cift': heldSword(m, { len: 0.58, w: 0.065, bend: 0.45, a: 2.3, trim: tr, steel: st, steelD: sd, gw: 0.08 }); break;
    case 'topuz': { const d = shaft(2.25, 0.06, 0.42, 0.034, wood); const h = at(d, 0.48); m.sph(st, 0, h[0], h[1], 0.09, 0.09, 0.09); for (let k = 0; k < 8; k++) { const q = (k / 8) * PI * 2; m.box(sd, Math.cos(q) * 0.085, h[0] + Math.sin(q) * 0.085, h[1], 0.04, 0.04, 0.09, 0, 0, q); } m.sph(tr, 0, ...at(d, 0.1), 0.035, 0.035, 0.035); break; }
    case 'balta': { const d = shaft(2.25, 0.06, 0.6, 0.032, wood); const h = at(d, 0.56); for (let k = 0; k < 4; k++) segXY(m, k === 3 ? sd : st, h[1], [0.02 * sx, h[0] + 0.07 - k * 0.04], [(0.2 - Math.abs(k - 1.5) * 0.02) * sx, h[0] + 0.1 - k * 0.07], 0.05, 0.02); m.box(tr, 0, h[0], h[1], 0.05, 0.06, 0.05); break; }
    case 'balyoz': { const d = shaft(2.2, 0.08, 0.64, 0.036, wood); const h = at(d, 0.66); m.box(st, 0, h[0], h[1], 0.3, 0.15, 0.16); m.box(tr, 0, h[0], h[1], 0.31, 0.035, 0.17); m.box(sd, 0.15, h[0], h[1], 0.02, 0.16, 0.17).box(sd, -0.15, h[0], h[1], 0.02, 0.16, 0.17); break; }
    case 'mizrak': { const d = shaft(2.0, 0.55, 0.8, 0.028, wood); const h = at(d, 0.8); bladeYZ(m, 0, h, 2.0, 0.24, 0.07, 0, st, sd, 3); m.box(tr, 0, h[0], h[1], 0.05, 0.04, 0.05); m.sph(0xb0322a, 0, ...at(d, 0.7), 0.04, 0.06, 0.04); break; }
    case 'tirpan': { const d = shaft(2.1, 0.35, 0.72, 0.03, wood); const h = at(d, 0.74); let p = [0, h[0]]; for (let i = 0; i < 6; i++) { const q = [p[0] + 0.075 * sx, p[1] + 0.035 - i * 0.022]; segXY(m, i < 5 ? st : sd, h[1], p, q, 0.06 - i * 0.008, 0.016); p = q; } m.box(tr, 0, h[0], h[1], 0.05, 0.05, 0.05); break; }
    case 'kamci': { const d = shaft(2.2, 0.04, 0.18, 0.034, wood); const h = at(d, 0.18); let p = [0, h[0]]; for (let i = 0; i < 9; i++) { const q = [p[0] + Math.sin(i * 0.7) * 0.05 * sx, p[1] - 0.075]; segXY(m, i === 8 ? tr : 0x5a3418, h[1], p, q, 0.026 - i * 0.002, 0.024); p = q; } break; }
    case 'asa': { const d = shaft(2.05, 0.5, 0.7, 0.03, wood); const h = at(d, 0.76); m.sph(tr, 0, h[0], h[1], 0.065, 0.065, 0.065); m.sph(r >= 2 ? 0xff7a2a : 0xd8b04a, 0, h[0] + d[0] * 0.07, h[1] + d[1] * 0.07, 0.05, 0.05, 0.05); for (let k = 0; k < 3; k++) segXY(m, tr, h[1], [0, h[0]], [(k - 1) * 0.07, h[0] + d[0] * 0.13], 0.014, 0.014); break; }
    case 'yay': { const N = 10, R0 = 0.42; let p = null; for (let i = 0; i <= N; i++) { const t = i / N - 0.5, q = [(-0.09 + Math.cos(t * 2.2) * 0.09 - 0.0) * sx * -1 + 0.0, F[0] + t * R0 * 2]; q[0] = (0.12 * (1 - Math.cos(t * PI * 0.9)) - 0.0) * sx; if (p) segXY(m, i === N / 2 || i === N / 2 + 1 ? tr : wood, F[1], p, q, 0.034, 0.03); p = q; } segXY(m, 0xe8e2d0, F[1], [0.12 * (1 - Math.cos(0.45 * PI)) * sx, F[0] - R0], [0.12 * (1 - Math.cos(0.45 * PI)) * sx, F[0] + R0], 0.008, 0.008); break; }
    case 'arbalet': { m.box(wood, 0, F[0], F[1] - 0.12, 0.05, 0.05, 0.36); segXY(m, st, F[1] - 0.26, [-0.24, F[0] + 0.04], [0, F[0]], 0.04, 0.03); segXY(m, st, F[1] - 0.26, [0, F[0]], [0.24, F[0] + 0.04], 0.04, 0.03); m.box(0xe8e2d0, 0, F[0] + 0.01, F[1] - 0.24, 0.46, 0.008, 0.008); m.box(tr, 0, F[0], F[1] - 0.26, 0.06, 0.06, 0.06); break; }
    case 'sapan': { const d = shaft(2.2, 0.04, 0.14, 0.03, wood); const h = at(d, 0.14); segXY(m, wood, h[1], [0, h[0]], [0.07, h[0] - 0.12], 0.03, 0.03); segXY(m, wood, h[1], [0, h[0]], [-0.07, h[0] - 0.12], 0.03, 0.03); segXY(m, 0x5a3418, h[1], [0.07, h[0] - 0.12], [-0.07, h[0] - 0.12], 0.012, 0.012); m.sph(st, 0, h[0] - 0.13, h[1], 0.03, 0.03, 0.03); break; }
    case 'bumerang': { segXY(m, wood, F[1], [0, F[0]], [0.16 * sx, F[0] - 0.14], 0.06, 0.022); segXY(m, wood, F[1], [0, F[0]], [0.16 * sx, F[0] + 0.14], 0.06, 0.022); m.box(tr, 0, F[0], F[1], 0.06, 0.06, 0.03); break; }
  }
  if (r === 3) m.sph(0xfff6d0, 0, F[0], F[1], 0.016, 0.016, 0.016);
}
function eqHeld(R) {
  const fam = EQS.fam; if (!fam || !R || !R.elR) return;
  const r = EQS.wr;
  R.eqW = heroSolid(R, R.elR, (m) => wepModel(m, fam, r, false));
  if (fam === 'cift') R.eqW2 = heroSolid(R, R.elL, (m) => wepModel(m, 'cift', r, true));
}
function buildHero(ci) {
  EQW.hide = !!EQS.fam;
  let R; try { R = buildHero__v12a(ci); } finally { EQW.hide = false; }
  eqHeld(R);
  return R;
}
function eqRebuild() { eqCalc(); if (typeof RIG !== 'undefined' && RIG) switchChar(SAVE.char || 0); }

/* ---- item icons: a 16×16 picture drawn from the item's family, tinted by its rarity ---- */
function itemIcon(it, x, y, sc) {
  sc = sc || 1; const Q = RAR[it.r], P = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * sc, y + py * sc, w * sc, h * sc); };
  const st = '#' + Q.steel.toString(16).padStart(6, '0'), sd = '#' + Q.steelD.toString(16).padStart(6, '0'), tr = '#' + Q.trim.toString(16).padStart(6, '0'), wd = it.r === 3 ? '#e8dcc0' : '#6a4426';
  const diag = (x0, y0, n, w, c) => { for (let i = 0; i < n; i++) P(x0 + i, y0 - i, w, w, c); };
  switch (it.fam) {
    case 'kilic': diag(5, 10, 9, 2, st); diag(6, 10, 8, 1, sd); P(2, 11, 5, 2, tr); P(3, 12, 2, 3, wd); break;
    case 'hancer': diag(7, 8, 5, 2, st); P(4, 9, 4, 2, tr); P(4, 11, 2, 3, wd); break;
    case 'cift': diag(3, 11, 8, 1, st); diag(4, 11, 7, 1, sd); for (let i = 0; i < 8; i++) P(12 - i, 11 - i, 1, 1, st); P(1, 12, 4, 1, tr); P(11, 12, 4, 1, tr); break;
    case 'topuz': diag(3, 13, 7, 2, wd); P(9, 2, 5, 5, st); P(8, 4, 7, 1, sd); P(11, 1, 1, 7, sd); break;
    case 'balta': diag(3, 13, 9, 1, wd); P(9, 2, 5, 6, st); P(13, 2, 1, 6, sd); P(9, 4, 2, 2, tr); break;
    case 'balyoz': diag(3, 13, 8, 2, wd); P(7, 1, 8, 6, st); P(7, 3, 8, 1, tr); break;
    case 'mizrak': diag(1, 15, 12, 1, wd); P(12, 1, 3, 3, st); P(13, 0, 2, 2, st); P(10, 5, 2, 2, '#b0322a'); break;
    case 'tirpan': diag(2, 15, 10, 1, wd); for (let i = 0; i < 8; i++) P(11 - i, 3 + Math.round(i * i / 14), 2, 1, st); break;
    case 'kamci': P(2, 12, 2, 3, wd); for (let i = 0; i < 10; i++) P(4 + i, 11 - Math.round(Math.sin(i / 2) * 3) - i / 2, 1, 1, '#5a3418'); P(13, 3, 2, 2, tr); break;
    case 'asa': diag(2, 15, 11, 1, wd); P(11, 1, 4, 4, tr); P(12, 2, 2, 2, it.r >= 2 ? '#ff7a2a' : '#ffe08a'); break;
    case 'yay': for (let i = 0; i < 13; i++) P(4 + Math.round(Math.sin(i / 12 * PI) * 5), 1 + i, 2, 1, wd); P(4, 1, 1, 14, '#e8e2d0'); P(8, 7, 2, 2, tr); break;
    case 'arbalet': P(2, 7, 12, 2, wd); P(7, 3, 2, 10, st); P(12, 6, 3, 4, sd); P(6, 7, 4, 2, tr); break;
    case 'sapan': P(7, 9, 2, 6, wd); P(4, 4, 2, 6, wd); P(10, 4, 2, 6, wd); P(5, 8, 6, 1, '#5a3418'); P(7, 3, 2, 2, st); break;
    case 'bumerang': diag(2, 12, 7, 2, wd); for (let i = 0; i < 7; i++) P(8 + i, 6 + i, 2, 2, wd); P(7, 5, 3, 3, tr); break;
    case 'migfer': P(4, 4, 8, 7, st); P(3, 9, 10, 2, sd); P(7, 1, 2, 3, tr); P(5, 11, 1, 3, sd); P(10, 11, 1, 3, sd); P(6, 7, 4, 1, '#1b1427'); break;
    case 'zirh': P(3, 2, 10, 12, st); for (let j = 0; j < 5; j++) P(3, 3 + j * 2, 10, 1, sd); P(3, 2, 10, 1, tr); P(7, 2, 2, 12, tr); break;
    case 'eldiven': P(5, 3, 6, 8, st); P(5, 11, 6, 3, tr); P(4, 5, 1, 4, sd); P(11, 5, 1, 2, sd); break;
    case 'bot': P(5, 2, 5, 10, wd); P(5, 11, 9, 3, wd); P(5, 4, 5, 1, tr); P(5, 13, 9, 1, sd); break;
    case 'pelerin': P(4, 2, 8, 2, tr); P(3, 4, 10, 10, it.r >= 2 ? '#6a1a22' : '#7a5a3a'); P(3, 13, 2, 2, '#4a2a1a'); P(11, 13, 2, 2, '#4a2a1a'); break;
    case 'tilsim': P(7, 1, 2, 4, '#8a6a4a'); P(5, 5, 6, 6, tr); P(6, 6, 4, 4, it.r >= 2 ? '#e8c050' : st); P(7, 11, 2, 3, tr); break;
  }
}
function rarFrame(x, y, w, h, r, sel) {
  R(ctx, x, y, w, h, sel ? 9 : 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14);
  ctx.fillStyle = RAR[r].css; ctx.fillRect(x + 1, y + h - 3, w - 2, 2); if (r >= 2) { ctx.fillRect(x + 1, y + 1, 2, 2); ctx.fillRect(x + w - 3, y + 1, 2, 2); }
}
// the lines that describe an item
function itemLines(it) {
  const L = [], k = RAR[it.r].s * lvK(it.id);
  if (it.slot === 'silah') {
    const f = WFAM[it.fam], lk = lvK(it.id);
    L.push(f.n + ': ' + f.d);
    L.push('MENZİL ' + (f.reach * (1 + 0.06 * it.r + (lk - 1) * 0.5)).toFixed(1) + ' M  TOPARLANMA ' + (f.cd * (1 - 0.07 * it.r)).toFixed(2) + ' SN');
    L.push('VURUŞ BAŞINA ' + (f.pierce + (it.r >= 2 ? 1 : 0)) + ' PARÇA' + (f.side ? ' + YAN ŞERİTLER' : ''));
  } else {
    const A = ASTAT[it.slot], N = { hp: 'CAN +', def: 'ZIRH %', cd: 'TOPARLANMA -%', rng: 'MENZİL +%', regen: 'YENİLENME +%', pu: 'GÜÇ SÜRESİ +%', gold: 'ALTIN +%' };
    L.push(Object.keys(A).map((s) => N[s] + Math.round(A[s] * k)).join('  '));
  }
  for (const e of it.ef) L.push('EFSUN ' + EFS[e].n + ': ' + EFS[e].d);
  return L;
}

/* ---- TEÇHİZAT: the equipment page ---- */
const EQUI = { open: false, slot: 0, sel: 0, scroll: 0, msg: '', msgT: 0 };
function eqList(slot) { return ITEMS.filter((it) => it.slot === SLOTS[slot].k && invHas(it.id)).sort((a, b) => b.r - a.r || a.fam.localeCompare(b.fam)); }
function drawEqBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 - w - 3), y = Math.round(H * 0.07) + 202;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  const wi = eqItem('silah'); if (wi) itemIcon(wi, x + 3, y + 3, 1); else itemIcon(ITEM.kilic0, x + 3, y + 3, 1);
  drawText('TEÇHİZAT', x + 22, y + 8, 9, 1, 'left');
  const n = SLOTS.filter((s) => eqItem(s.k)).length; drawText(n + '/7', x + w - 6, y + 8, 15, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'eqOpen' });
}
function drawEqPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'eqNone' });
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 560), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('TEÇHİZAT', W / 2, y + 8, 9, 2, 'center', 8);
  // the totals
  const S = EQS, tl = ['CAN ' + (100 + S.hp), 'ZIRH %' + Math.round(S.def), 'TOPAR. -%' + Math.round(S.cd)], tl2 = ['MENZİL +%' + Math.round(S.rng), 'ALTIN +%' + Math.round(S.gold + 15 * (S.ef.altin || 0)), 'GÜÇ +%' + Math.round(S.pu)];
  tl.forEach((t, i) => drawText(t, x + 12 + i * Math.floor((w - 24) / 3), y + 28, 15, 1, 'left'));
  tl2.forEach((t, i) => drawText(t, x + 12 + i * Math.floor((w - 24) / 3), y + 38, 15, 1, 'left'));
  // the seven slots
  const sw = Math.floor((w - 16 - 6 * 3) / 7), sy = y + 52;
  for (let i = 0; i < 7; i++) {
    const sx = x + 8 + i * (sw + 3), it = eqItem(SLOTS[i].k), on = EQUI.slot === i;
    if (it) rarFrame(sx, sy, sw, sw + 10, it.r, on); else { R(ctx, sx, sy, sw, sw + 10, on ? 9 : 8); R(ctx, sx + 1, sy + 1, sw - 2, sw + 8, 18); }
    const isc = sw >= 36 ? 2 : 1, io = Math.round((sw - 16 * isc) / 2);
    if (it) itemIcon(it, sx + io, sy + 3, isc); else { ctx.globalAlpha = 0.25; itemIcon({ fam: i === 0 ? 'kilic' : SLOTS[i].k, r: 0 }, sx + io, sy + 3, isc); ctx.globalAlpha = 1; }
    drawText(SLOTS[i].n.slice(0, Math.floor((sw - 2) / 6)), sx + sw / 2, sy + sw + 1, on ? 9 : 4, 1, 'center');
    BTNS.push({ x: sx, y: sy, w: sw, h: sw + 10, id: 'eqSlot' + i });
  }
  // the owned items for that slot
  const L = eqList(EQUI.slot), cols = 4, gap = 4, tw = Math.floor((w - 16 - gap * (cols - 1)) / cols), th = 44, ly = sy + sw + 16, rowsVis = Math.max(1, Math.floor((y + h - 172 - ly) / (th + gap)));
  EQUI.sel = clamp(EQUI.sel, 0, Math.max(0, L.length - 1));
  const rows = Math.ceil(L.length / cols); EQUI.scroll = clamp(EQUI.scroll, 0, Math.max(0, rows - rowsVis));
  if (!L.length) drawText('BU YUVAYA EŞYAN YOK: SANDIK AÇ', W / 2, ly + 14, 4, 1, 'center');
  for (let i = EQUI.scroll * cols; i < Math.min(L.length, (EQUI.scroll + rowsVis) * cols); i++) {
    const it = L[i], j = i - EQUI.scroll * cols, cx = x + 8 + (j % cols) * (tw + gap), cy = ly + Math.floor(j / cols) * (th + gap), worn = SAVE.eq[it.slot] === it.id;
    rarFrame(cx, cy, tw, th, it.r, EQUI.sel === i);
    itemIcon(it, cx + Math.round(tw / 2 - 8), cy + 3, 1);
    const nm = it.n.split(' '); nm.slice(0, 2).forEach((l, k) => drawText(l.slice(0, Math.floor((tw - 2) / 6)), cx + tw / 2, cy + 21 + k * 8, RAR[it.r].tone, 1, 'center'));
    if (worn) { tick(cx + 3, cy + 3, 13); }
    if (invLv(it.id) > 1) drawText('+' + (invLv(it.id) - 1), cx + tw - 3, cy + 4, 9, 1, 'right');
    BTNS.push({ x: cx, y: cy, w: tw, h: th, id: 'eqSel' + i });
  }
  if (rows > rowsVis) {
    const arr = (bx, by, up, id) => { R(ctx, bx, by, 26, 12, 8); R(ctx, bx + 1, by + 1, 24, 10, 18); for (let i = 0; i < 4; i++) R(ctx, bx + 13 - i - 1, by + (up ? 3 + i : 8 - i), 2 + i * 2, 1, 9); BTNS.push({ x: bx, y: by, w: 26, h: 12, id }); };
    if (EQUI.scroll > 0) arr(x + w - 66, ly + rowsVis * (th + gap) - 2, true, 'eqUp');
    if (EQUI.scroll < rows - rowsVis) arr(x + w - 36, ly + rowsVis * (th + gap) - 2, false, 'eqDn');
  }
  // the chosen item
  const dy = y + h - 168, it = L[EQUI.sel];
  R(ctx, x + 8, dy, w - 16, 108, 8); R(ctx, x + 9, dy + 1, w - 18, 106, 18);
  if (it) {
    rarFrame(x + 14, dy + 6, 36, 36, it.r, false); itemIcon(it, x + 16, dy + 8, 2);
    drawText(it.n + (invLv(it.id) > 1 ? ' +' + (invLv(it.id) - 1) : ''), x + 56, dy + 8, RAR[it.r].tone, 1, 'left', 8);
    drawText(RAR[it.r].n + ' ' + (it.slot === 'silah' ? WFAM[it.fam].n : SLOTS.find((s) => s.k === it.slot).n), x + 56, dy + 19, 4, 1, 'left');
    let ln = 0;
    for (const l of itemLines(it)) for (const wl of wrapText(l, w - 40, 1)) { if (ln < 6) drawText(wl, x + 16, dy + 46 + ln * 9, /^EFSUN/.test(l) ? 9 : 15, 1, 'left'); ln++; }
    const worn = SAVE.eq[it.slot] === it.id, bw = 92, bh = 20, bx = x + w - 16 - bw, by = dy + 6;
    button(worn ? 'ÇIKAR' : 'KUŞAN', bx, by, bw, bh, worn ? 'eqOff' : 'eqOn', !worn);
  }
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'eqClose', false);
  if (EQUI.msgT > 0) { EQUI.msgT -= frameDt || 1 / 60; drawText(EQUI.msg, W / 2, y + h + 6, 9, 1, 'center', 8); }
}
function eqWear(on) {
  const L = eqList(EQUI.slot), it = L[EQUI.sel]; if (!it) return;
  if (on) { SAVE.eq[it.slot] = it.id; EQUI.msg = it.n + ' KUŞANILDI'; sfx('equip'); buzz(20); }
  else { delete SAVE.eq[it.slot]; EQUI.msg = it.n + ' ÇIKARILDI'; sfx('click'); }
  EQUI.msgT = 1.4; writeSave(); eqRebuild();
}
function eqOpen() { EQUI.open = true; EQUI.msgT = 0; eqPick(EQUI.slot); }
function eqPick(i) { EQUI.slot = i; const L = eqList(i), w = SAVE.eq[SLOTS[i].k], j = L.findIndex((it) => it.id === w); EQUI.sel = Math.max(0, j); EQUI.scroll = Math.max(0, Math.floor(EQUI.sel / 4) - 1); }
function drawMenu() {
  if (EQUI.open && !STMAP.open) { drawEqPage(); return; }
  drawMenu__v12a();
  if (!STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawEqBtn();
}
function onButton(id) {
  if (id === 'eqNone') return;
  if (id === 'eqOpen') { sfx('click'); eqOpen(); return; }
  if (id === 'eqClose') { sfx('click'); EQUI.open = false; return; }
  if (id.startsWith('eqSlot')) { const i = +id.slice(6); if (EQUI.slot !== i) { eqPick(i); sfx('tab'); } return; }
  if (id.startsWith('eqSel')) { const i = +id.slice(5); if (EQUI.sel === i) { const it = eqList(EQUI.slot)[i]; if (it && SAVE.eq[it.slot] !== it.id) eqWear(true); } else { EQUI.sel = i; sfx('click'); } return; }
  if (id === 'eqOn') { eqWear(true); return; }
  if (id === 'eqOff') { eqWear(false); return; }
  if (id === 'eqUp') { EQUI.scroll--; sfx('click'); return; }
  if (id === 'eqDn') { EQUI.scroll++; sfx('click'); return; }
  onButton__v12a(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (EQUI.open) { EQUI.open = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !EQUI.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  const k = e.key, n = eqList(EQUI.slot).length;
  if (k === 'Escape' || k === 'Backspace') EQUI.open = false;
  else if (k === 'Tab') { eqPick((EQUI.slot + 1) % 7); sfx('tab'); }
  else if (k === 'ArrowRight') { EQUI.sel = Math.min(n - 1, EQUI.sel + 1); }
  else if (k === 'ArrowLeft') { EQUI.sel = Math.max(0, EQUI.sel - 1); }
  else if (k === 'ArrowDown') { EQUI.sel = Math.min(n - 1, EQUI.sel + 4); }
  else if (k === 'ArrowUp') { EQUI.sel = Math.max(0, EQUI.sel - 4); }
  else if (k === 'Enter' || k === ' ') { const it = eqList(EQUI.slot)[EQUI.sel]; if (it) eqWear(SAVE.eq[it.slot] !== it.id); }
  const rowsVis = 3; if (EQUI.sel < EQUI.scroll * 4) EQUI.scroll = Math.floor(EQUI.sel / 4); else if (EQUI.sel >= (EQUI.scroll + rowsVis) * 4) EQUI.scroll = Math.floor(EQUI.sel / 4) - rowsVis + 1;
}, true);
