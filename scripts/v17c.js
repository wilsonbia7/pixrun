/* ===== V17-C · EŞSİZ GÜÇLER, GARANTİ, TENGRİ SANDIĞI, GELİŞTİRİCİ ENVANTERİ
   Sixty of the eighty items (every legendary and divine one, half the others) get a power of their own (PW, keyed by item id), shown as an EŞSİZ GÜÇ line. Common ones nudge a
   number, rare ones add a small rule, legendary and divine ones change how a run plays. Every power hooks into the run through
   the existing wrappers: wStat (reach, recovery, pieces), strike (every n-th strike), stkHit (on a break), hpDamage / hpCrash,
   doAction (jump, slide), keyDrop, realmCoinK, activatePU and a per-frame pwTick. pwBreak(lanes, a0, a1) is the shared
   "break everything breakable in these lanes between a0 and a1 metres ahead" used by the big ones.
   Chests: a pity count per chest (SAVE.pity) guarantees a NADİR every 10th family chest, an EFSANEVİ every 10th ALTIN SANDIK,
   an İLAHİ every 20th TENGRİ SANDIĞI (new, 15.000 gold, 0 / 40 / 45 / 15). The chest grid goes to four columns.
   GELİŞTİRİCİ ENVANTERİ (test mode only, from TEÇHİZAT): all 80 items in one grid, one tap wears or takes off. ===== */
const PW = {
  // SIRADAN
  kilic0: { n: 'ÜÇLÜ KESİŞ', d: 'HER 3. VURUŞTA TOPARLANMA YOK' },
  hancer0: { n: 'ÇEVİK EL', d: 'TOPARLANMA %15 KISA' },
  yay0: { n: 'HAVADAN ATIŞ', d: 'HAVADAYKEN MENZİL +%25' },
  balta0: { n: 'ODUNCU', d: 'HER KIRIŞ +1 ALTIN' },
  mizrak0: { n: 'UZUN SAP', d: 'MENZİL +%10' },
  migfer0: { n: 'KALIN KEÇE', d: 'CAN +12' },
  zirh0: { n: 'YAMALI ZIRH', d: 'ZIRH +%5' },
  bot0: { n: 'SAĞLAM ADIM', d: 'SIYRILMA HASARI YARIYA İNER' },
  topuz0: { n: 'KABUK KIRAN', d: 'KIRILAN HER KÜÇÜK DÜŞMAN +4 CAN' },
  arbalet0: { n: 'HAFİF KURGU', d: 'TOPARLANMA %20 KISA' },
  // NADİR
  cift1: { n: 'İKİZ KESİŞ', d: 'VURUŞ BAŞINA +1 PARÇA' },
  mizrak1: { n: 'YILAN DİŞİ', d: 'ZEHİR EFSUNU, KIRILAN KÜÇÜK DÜŞMAN +5 CAN' },
  balyoz1: { n: 'İNİŞ DALGASI', d: 'YERE İNİNCE ÖNÜNDEKİ 8 M KIRILIR (4 SN DE BİR)' },
  bot1: { n: 'YEL ADIM', d: 'ZIPLAMA %12 YÜKSEK' },
  zirh1: { n: 'OCAK DEMİRİ', d: 'ATEŞ VE LAV HASARI %30 AZ' },
  balta1: { n: 'DÖNEN TEBER', d: 'HER 3. VURUŞTA TEBER FIRLAR: ÜÇ ŞERİTTE 12 M' },
  arbalet1: { n: 'KIVILCIM', d: 'YILDIRIM EFSUNU' },
  topuz1: { n: 'KEMİK KIRAN', d: 'SERSEMLETME EFSUNU' },
  migfer1: { n: 'GÖZCÜ', d: 'KOŞUDAKİ İLK ÇARPMA HASARSIZ' },
  hancer1: { n: 'KAN İÇEN', d: 'KAN ÇEKME EFSUNU, KUSURSUZ VURUŞ +6 CAN' },
  // EFSANEVİ
  kilic2: { n: 'KÜL DALGASI', d: 'HER 5. VURUŞ ŞERİDİNDE 25 M YAKAR' },
  balyoz2: { n: 'BUZ YARIĞI', d: 'HER 4. VURUŞ 1 SN AĞIR ÇEKİM' },
  yay2: { n: 'FIRTINA OKU', d: 'OKLAR YAN ŞERİTLERE DE GİDER' },
  bot2: { n: 'GÖLGE KAYIŞI', d: 'KAYARKEN 0,7 SN DOKUNULMAZ (5 SN DE BİR)' },
  zirh2: { n: 'DİKEN ÖRGÜ', d: 'ALINAN HASAR %25 AZ' },
  balta2: { n: 'ÖFKE', d: 'CANIN YARIDAN AZSA TOPARLANMA %40 KISA, KIRIŞ +3 CAN' },
  mizrak2: { n: 'ATILIŞ', d: 'HER 6. VURUŞTA İLERİ ATILIR: 12 M KIRAR, KISA KORUMA' },
  migfer2: { n: 'ZAMAN BEKÇİSİ', d: 'DONDURMA EFSUNU' },
  arbalet2: { n: 'EJDER ATEŞİ', d: 'HER 4. ATIŞ ÜÇ ŞERİTTE 25 M YAKAR' },
  topuz2: { n: 'RUH YÜKÜ', d: 'HER KIRIŞ BİR RUH: 10 RUHTA MENZİL +%30, TOPARLANMA %20 KISA' },
  kamci2: { n: 'DOLAYAN', d: 'YAN ŞERİTLERE DE UZANIR' },
  tirpan2: { n: 'BİÇEN', d: 'HER 3. VURUŞ ÜÇ ŞERİTTE 15 M BİÇER' },
  sapan2: { n: 'SEKEN TAŞ', d: 'VURUŞ BAŞINA +1 PARÇA' },
  asa2: { n: 'ATEŞ YOLU', d: 'HER 5. VURUŞ ŞERİDİNDEKİ KÜÇÜK DÜŞMANLARI 30 M YAKAR' },
  bumerang2: { n: 'KUZGUN DÖNÜŞÜ', d: 'HER 8. VURUŞ 3 SN MIKNATIS' },
  eldiven2: { n: 'SERİ EL', d: 'KUSURSUZ VURUŞTAN SONRAKİ VURUŞ BEKLEMESİZ' },
  pelerin2: { n: 'GECE KUŞU', d: 'GECE ALTIN +%50, HASAR %15 AZ' },
  tilsim2: { n: 'KUT ANAHTARI', d: 'ANAHTAR %50 İHTİMALLE ÇİFT, PATRON +1 ANAHTAR' },
  hancer2: { n: 'KARA DİKEN', d: 'HER 4. VURUŞ ŞERİDİNDE 15 M DELER' },
  cift2: { n: 'KIZIL İKİZLER', d: 'HER 2. VURUŞ İKİ YAN ŞERİDE DE İNER' },
  // İLAHİ
  kilic3: { n: 'İLK IŞIK', d: '26 M/SN ÜSTÜNDE HER 2. VURUŞ ÜÇ ŞERİTTE 30 M KESER' },
  cift3: { n: 'GÜN İLE AY', d: 'KUSURSUZ VURUŞ TOPARLANMAYI SIFIRLAR, 1 SN AĞIR ÇEKİM' },
  balyoz3: { n: 'GÖKTAŞI', d: 'HER 8. VURUŞTA GÖKTAŞI: ÜÇ ŞERİT 20 M, KOVALAYANIN SONRAKİ SALDIRISI SERSEMLER' },
  zirh3: { n: 'SONSUZ KANAT', d: 'KOŞUDA BİR KEZ CAN BİTİNCE TAM CANLA GÜVERCİNLERLE UÇAR' },
  mizrak3: { n: 'BOYUT SÜNGÜSÜ', d: '12 SN DE BİR 1,2 SN DOKUNULMAZ' },
  balta3: { n: 'KIYAMET', d: 'YAKMA, YILDIRIM, KAN ÇEKME, PATRON KOŞUSUNDA HASAR YARI' },
  yay3: { n: 'YILDIZ YAĞMURU', d: '15 SN DE BİR ÜÇ ŞERİTTE 40 M YILDIZ YAĞAR' },
  bot3: { n: 'TULPAR', d: 'HAVADA BİR KEZ DAHA ZIPLAR' },
  migfer3: { n: 'HER ŞEYİ GÖREN', d: 'BÜTÜN EFSUNLAR İKİ KAT, ALTIN +%30, ANAHTAR ÇİFT' },
  topuz3: { n: 'YUTAN', d: 'HER KIRIŞ +4 CAN, 10 KIRIŞTA BİR KALKAN' },
  hancer3: { n: 'GÖLGE ADIM', d: 'HER KUSURSUZ VURUŞ 1 SN DOKUNULMAZ' },
  arbalet3: { n: 'GÖK GÜRLEMESİ', d: 'HER 3. ATIŞ ÜÇ ŞERİTTE 30 M ŞİMŞEK' },
  kamci3: { n: 'ŞİMŞEK ZİNCİRİ', d: 'HER 4. VURUŞ EN YAKIN 4 PARÇAYA SIÇRAR' },
  tirpan3: { n: 'AY IŞIĞI', d: 'CAN 30 UN ALTINA İNİNCE 5 SN DOKUNULMAZ (KOŞUDA BİR KEZ)' },
  sapan3: { n: 'GÖKTAŞI ATIŞI', d: 'HER 6. ATIŞ ÜÇ ŞERİTTE 20 M EZER' },
  asa3: { n: 'UMAY NEFESİ', d: '20 SN DE BİR +15 CAN, CAN TAMSA KALKAN' },
  bumerang3: { n: 'GÜNEŞ ÇEMBERİ', d: '10 SN DE BİR ÜÇ ŞERİTTE 25 M KESER' },
  eldiven3: { n: 'ŞAHİN GÖZÜ', d: 'MENZİL +%40' },
  pelerin3: { n: 'ANKA TÜYÜ', d: 'UÇUŞ %50 UZUN, UÇARKEN ALTIN İKİ KAT' },
  tilsim3: { n: 'TENGRİ MÜHRÜ', d: 'GÜÇ SÜRESİ +%40, HER GÜÇ +10 CAN' }
};
// the enchantments a power adds
const PW_EF = { mizrak1: ['zehir'], arbalet1: ['yildirim'], topuz1: ['sersem'], hancer1: ['kan'], migfer2: ['donma'], balta3: ['yakma', 'yildirim', 'kan'] };
const pw = (id) => !!(EQS.pw && EQS.pw.has(id));
const PWR = { sn: 0, bn: 0, soul: 0, dj: false, air: false, roll: 0, slamT: 0, slideT: 0, t12: 12, t15: 15, t10: 10, t20: 20, eye: false, wing: false, moon: false, stun: false, free: false, fire: false, sayT: 0 };
function pwReset() { Object.assign(PWR, { sn: 0, bn: 0, soul: 0, dj: false, air: false, roll: 0, slamT: 0, slideT: 0, t12: 12, t15: 15, t10: 10, t20: 20, eye: false, wing: false, moon: false, stun: false, free: false, fire: false, sayT: 0 }); }
function pwSay(t) { if (PWR.sayT > 0) return; PWR.sayT = 0.5; floatText(t, W / 2, H * 0.34, 0.9, 1.0); }
// break everything breakable in these lanes from a0 to a1 metres ahead (filt: only some of it)
function pwBreak(lanes, a0, a1, name, col, filt) {
  let n = 0;
  for (const o of OBS) {
    if (o.gone || !lanes.includes(o.lane) || !stkCan(o) || (filt && !filt(o))) continue;
    const a = o.z1 - dist; if (a < a0 || a > a1 || STK.pend.some((p) => p.o === o)) continue;
    STK.pend.push({ o, t: 0.06 + Math.max(0, a) / 90, perf: false, side: o.lane !== PL.lane }); n++;
  }
  col = col || [0xfff0c0, 0xffd23a, 0xffffff];
  for (const l of lanes) for (let i = 0; i < 10; i++) addPart(laneX(l) + rnd(-0.4, 0.4), 0.4 + Math.random() * 1.2, dist + a0 + 1 + (a1 - a0) * i / 10, 0, 1.5, 0, 0.4, col[i % col.length], 0.09, 0, true, i * 0.025);
  if (name) pwSay(name);
  return n;
}
const ALL3 = [-1, 0, 1];
const FIRE_C = [0xff5a1a, 0xffb02a, 0xffe080], STAR_C = [0xfff6d0, 0xffe080, 0xb8d0ff], MOON_C = [0xf6f0e2, 0xd8d0ff, 0xffffff];

/* ---- the totals: added enchantments, the static numbers ---- */
function eqCalc() {
  eqCalc__v17c();
  const S = EQS; S.pw = new Set();
  for (const sl of SLOTS) { const it = eqItem(sl.k); if (it && PW[it.id]) S.pw.add(it.id); }
  for (const id of S.pw) for (const e of PW_EF[id] || []) S.ef[e] = (S.ef[e] || 0) + 1;
  if (pw('migfer0')) S.hp += 12;
  if (pw('zirh0')) S.def += 5;
  if (pw('migfer3')) { for (const e in S.ef) S.ef[e] *= 2; S.gold += 30; }
  if (pw('tilsim3')) S.pu += 40;
  S.def = Math.min(60, S.def); S.cd = Math.min(45, S.cd);
  HP.max = 100 + S.hp; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') HP.v = HP.max; else HP.v = Math.min(HP.v, HP.max);
  applyUpgrades();
  return S;
}
function applyUpgrades() { applyUpgrades__v17c(); if (pw('pelerin3')) PU_DUR.jetpack *= 1.5; }
function wStat() {
  const w = wStat__v17c();
  if (pw('hancer0')) w.cd *= 0.85;
  if (pw('arbalet0')) w.cd *= 0.8;
  if (pw('mizrak0')) w.reach *= 1.1;
  if (pw('yay0') && PL.air) w.reach *= 1.25;
  if (pw('eldiven3')) w.reach *= 1.4;
  if (pw('cift1') || pw('sapan2')) w.pierce += 1;
  if (pw('yay2') || pw('kamci2')) w.side = 1;
  if (pw('balta2') && HP.v < HP.max / 2) w.cd *= 0.6;
  if (pw('topuz2') && PWR.soul >= 10) { w.reach *= 1.3; w.cd *= 0.8; }
  w.cd = Math.max(0.25, w.cd);
  return w;
}
function itemLines(it) { const L = itemLines__v17c(it), P = PW[it.id]; if (P) L.push('EŞSİZ GÜÇ ' + P.n + ': ' + P.d); return L; }
function lnTone(l) { return /^EFSUN/.test(l) ? 9 : /^EŞSİZ/.test(l) ? 16 : 15; }

/* ---- every n-th strike ---- */
function strike() {
  const free = PWR.free;
  if (!strike__v17c()) return false;
  const n = ++PWR.sn;
  if (free) { PWR.free = false; STK.cd = 0.08; }
  if (pw('kilic0') && n % 3 === 0) STK.cd = Math.min(STK.cd, 0.08);
  if (pw('hancer2') && n % 4 === 0) pwBreak([PL.lane], -0.3, 15, 'KARA DİKEN', [0x5a1a7a, 0x9a3ac8, 0xffffff]);
  if (pw('cift2') && n % 2 === 0) pwBreak([PL.lane - 1, PL.lane + 1], -0.3, wStat().reach, '', [0xff5a3a, 0xffd23a, 0xffffff]);
  if (pw('arbalet3') && n % 3 === 0) { pwBreak(ALL3, -0.3, 30, 'GÖK GÜRLEMESİ', STAR_C); addShake(2); }
  if (pw('balta1') && n % 3 === 0) pwBreak(ALL3, -0.3, 12, 'DÖNEN TEBER');
  if (pw('kilic2') && n % 5 === 0) pwBreak([PL.lane], -0.3, 25, 'KÜL DALGASI', FIRE_C);
  if (pw('balyoz2') && n % 4 === 0) { STK.slow = Math.max(STK.slow, 1.0); pwSay('BUZ YARIĞI'); }
  if (pw('mizrak2') && n % 6 === 0) { PL.inv = Math.max(PL.inv, 0.8); pwBreak([PL.lane], -0.3, 12, 'ATILIŞ!'); addShake(3); camKick = Math.max(camKick, 0.6); }
  if (pw('arbalet2') && n % 4 === 0) pwBreak(ALL3, -0.3, 25, 'EJDER ATEŞİ', FIRE_C);
  if (pw('kilic3') && speed > 26 && n % 2 === 0) pwBreak(ALL3, -0.3, 30, 'İLK IŞIK', STAR_C);
  if (pw('tirpan2') && n % 3 === 0) pwBreak(ALL3, -0.3, 15, 'BİÇEN', MOON_C);
  if (pw('sapan3') && n % 6 === 0) { pwBreak(ALL3, -0.3, 20, 'GÖKTAŞI!', FIRE_C); addShake(4); }
  if (pw('balyoz3') && n % 8 === 0) { pwBreak(ALL3, -0.3, 20, 'GÖKTAŞI!', FIRE_C); PWR.stun = true; addShake(5); sfx('boulder'); }
  if (pw('bumerang2') && n % 8 === 0) { activatePU('magnet', null); ACTIVE.magnet = Math.min(ACTIVE.magnet, 3); pwSay('KUZGUN DÖNÜŞÜ'); }
  if (pw('asa2') && n % 5 === 0) pwBreak([PL.lane], -0.3, 30, 'ATEŞ YOLU', FIRE_C, (o) => /^mn_/.test(o.kind));
  if (pw('kamci3') && n % 4 === 0) {
    const L = OBS.filter((o) => !o.gone && stkCan(o) && o.z1 - dist > -0.3 && o.z1 - dist < 30 && !STK.pend.some((p) => p.o === o)).sort((p, q) => p.z1 - q.z1).slice(0, 4);
    L.forEach((o, i) => { STK.pend.push({ o, t: 0.08 + i * 0.07, perf: false, side: o.lane !== PL.lane }); sparks(laneX(o.lane), 1.4, o.z1, 10, STAR_C, 5, 0.3, 0.06, 0.5); });
    if (L.length) pwSay('ŞİMŞEK ZİNCİRİ');
  }
  return true;
}
/* ---- on a break ---- */
function stkHit(o, perf) {
  const g = o.gone; stkHit__v17c(o, perf);
  if (g || !o.gone || STATE !== 'run') return;
  const mn = /^mn_/.test(o.kind), heal = (k) => { HP.v = Math.min(HP.max, HP.v + k); HPFX.g = Math.max(HPFX.g, 0.3); };
  PWR.bn++;
  if (pw('balta0')) coinsRun += 1;
  if (mn && pw('topuz0')) heal(4);
  if (mn && pw('mizrak1')) heal(5);
  if (pw('balta2') && HP.v < HP.max / 2) heal(3);
  if (pw('topuz2') && PWR.soul < 10 && ++PWR.soul === 10) pwSay('RUH YÜKÜ DOLDU');
  if (pw('topuz3')) { heal(4); if (PWR.bn % 10 === 0 && !hasPU('shield')) { activatePU('shield', null); pwSay('YUTAN: KALKAN'); } }
  if (perf) {
    if (pw('hancer1')) heal(6);
    if (pw('hancer3')) PL.inv = Math.max(PL.inv, 1);
    if (pw('eldiven2')) PWR.free = true;
    if (pw('cift3')) { STK.cd = 0; STK.slow = Math.max(STK.slow, 1.0); pwSay('GÜN İLE AY'); }
  }
}
/* ---- damage ---- */
function hpCrash(hit, o) {
  PWR.fire = themeAt(dist) === 4 || !!(o && /lav|lava|fire|ates|ateş|alev|magma|kor|ember|kul/.test(o.kind || ''));
  try { return hpCrash__v17c(hit, o); } finally { PWR.fire = false; }
}
function hpDamage(n) {
  if (n > 0 && STATE === 'run') {
    if (pw('migfer1') && !PWR.eye && n >= 30) { PWR.eye = true; PL.inv = Math.max(PL.inv, 1.2); pwSay('GÖZCÜ: HASAR YOK'); return true; }
    let k = 1;
    if (pw('bot0') && n <= 10) k *= 0.5;
    if (pw('zirh1') && PWR.fire) k *= 0.7;
    if (pw('zirh2')) k *= 0.75;
    if (pw('pelerin2') && NIGHT) k *= 0.85;
    if (pw('balta3') && CR.on) k *= 0.5;
    if (k < 1) n = Math.max(1, Math.round(n * k));
  }
  let r = hpDamage__v17c(n);
  if (!r && n > 0 && STATE === 'run' && pw('zirh3') && !PWR.wing) {
    PWR.wing = true; HP.v = HP.max; PL.inv = Math.max(PL.inv, 2.5); r = true;
    activatePU('jetpack', null); bigText('SONSUZ KANAT!', 1.4); sparks(PL.x, 1.2, dist, 30, [0xffffff, 0xfff0c0, 0xffcf3a], 6, 0.8, 0.1, 1); sfx('power');
  }
  if (r && n > 0 && pw('tirpan3') && !PWR.moon && HP.v < 30) { PWR.moon = true; PL.inv = Math.max(PL.inv, 5); bigText('AY IŞIĞI!', 1.2); sfx('power'); }
  return r;
}
function chPlace(level) {
  if (PWR.stun) { PWR.stun = false; floatText(chaserName() + ' SERSEMLEDİ', W / 2, H * 0.3, 0.9, 1.2); return true; }
  return chPlace__v17c(level);
}
function realmCoinK() { let k = realmCoinK__v17c(); if (pw('pelerin2') && NIGHT) k *= 1.5; if (pw('pelerin3') && hasPU('jetpack')) k *= 2; return k; }
function activatePU(t, p) { activatePU__v17c(t, p); if (p && pw('tilsim3') && STATE === 'run') { HP.v = Math.min(HP.max, HP.v + 10); HPFX.g = Math.max(HPFX.g, 0.3); } }
function keyDrop(why) {
  keyDrop__v17c(why);
  if (pw('migfer3') || (pw('tilsim2') && Math.random() < 0.5)) keyDrop__v17c(pw('migfer3') ? 'HER ŞEYİ GÖREN' : 'KUT ANAHTARI');
}
function finImpact() { finImpact__v17c(); if (pw('tilsim2')) keyDrop__v17c('KUT ANAHTARI'); }
/* ---- jump and slide ---- */
function doAction(a) {
  const vy = PL.vy, air = PL.air, roll = PL.roll || 0;
  if (a === 'up' && air && STATE === 'run' && !PL.dead && pw('bot3') && !PWR.dj && !hasPU('jetpack') && (HORSE.ph === 'off' || HORSE.ph === 'wait') && (ANKA.ph === 'off' || ANKA.ph === 'wait') && PL.vy < JUMP_V * 0.6) {
    PWR.dj = true; PL.vy = JUMP_V; PL.stretch = 1.2; sfx('jump');
    sparks(PL.x, PL.y + 0.2, dist, 14, [0xffffff, 0xfff0c0, 0xd8c8a8], 4, 0.4, 0.08, 1); pwSay('TULPAR');
    return;
  }
  doAction__v17c(a);
  if (STATE !== 'run') return;
  if (a === 'up' && pw('bot1') && PL.vy !== vy && PL.vy >= JUMP_V - 0.01) PL.vy *= 1.06;
  if (a === 'down' && pw('bot2') && !(roll > 0) && PL.roll > 0 && PWR.slideT <= 0) { PWR.slideT = 5; PL.inv = Math.max(PL.inv, 0.7); pwSay('GÖLGE KAYIŞI'); }
}
/* ---- every frame in a run ---- */
function pwTick(dt) {
  if (STATE !== 'run' || PL.dead || !EQS.pw || !EQS.pw.size) { PWR.air = PL.air; return; }
  if (PWR.sayT > 0) PWR.sayT -= dt;
  if (PWR.slideT > 0) PWR.slideT -= dt;
  if (PWR.slamT > 0) PWR.slamT -= dt;
  if (!PL.air) PWR.dj = false;
  if (PWR.air && !PL.air && pw('balyoz1') && PWR.slamT <= 0) { PWR.slamT = 4; pwBreak(ALL3, -0.3, 8, 'İNİŞ DALGASI', [0xd8c8a8, 0xffffff, 0xb07a3a]); sparks(PL.x, 0.2, dist + 1.5, 16, [0xd8c8a8, 0xffffff], 5, 0.4, 0.09, 1); addShake(3); }
  PWR.air = PL.air;
  if (pw('mizrak3') && (PWR.t12 -= dt) <= 0) { PWR.t12 = 12; PL.inv = Math.max(PL.inv, 1.2); sparks(PL.x, 1.2, dist, 16, [0xb8d0ff, 0xffffff, 0x8a5cff], 4, 0.5, 0.08, 0.4); pwSay('BOYUT SÜNGÜSÜ'); }
  if (pw('yay3') && (PWR.t15 -= dt) <= 0) { PWR.t15 = 15; pwBreak(ALL3, -0.3, 40, 'YILDIZ YAĞMURU', STAR_C); }
  if (pw('bumerang3') && (PWR.t10 -= dt) <= 0) { PWR.t10 = 10; pwBreak(ALL3, -0.3, 25, 'GÜNEŞ ÇEMBERİ', [0xffcf3a, 0xfff0c0, 0xff9a2a]); }
  if (pw('asa3') && (PWR.t20 -= dt) <= 0) {
    PWR.t20 = 20;
    if (HP.v < HP.max) { HP.v = Math.min(HP.max, HP.v + 15); HPFX.g = Math.max(HPFX.g, 0.4); pwSay('UMAY NEFESİ +15'); }
    else if (!hasPU('shield')) { activatePU('shield', null); pwSay('UMAY NEFESİ: KALKAN'); }
  }
}
function milestones() { milestones__v17c(); pwTick(frameDt || 1 / 60); }
function resetRun() { resetRun__v17c(); pwReset(); }

/* ---- chests: the pity count and the TENGRİ SANDIĞI ---- */
CHEST.forEach((C) => { C.pity = C.gold ? { r: 2, n: 10 } : { r: 1, n: 10 }; });
CHEST.push({ k: 'tengri', n: 'TENGRİ SANDIĞI', fams: null, cost: 15000, odds: [0, 40, 45, 15], col: ['#1e2a5a', '#e8f0ff', '#ffcf3a'], gold: true, pity: { r: 3, n: 20 } });
Object.assign(SAVE, { pity: {} });
function pityFix() { if (!SAVE.pity || typeof SAVE.pity !== 'object' || Array.isArray(SAVE.pity)) SAVE.pity = {}; }
const PITY = { on: null, hit: false };
function chestRoll(C, rnd) {
  let it = chestRoll__v17c(C, rnd);
  if (PITY.on === C && C.pity) {
    const n = (SAVE.pity[C.k] || 0) + 1;
    if (it.r < C.pity.r && n >= C.pity.n) {
      const pool = ITEMS.filter((q) => q.r === C.pity.r && (!C.fams || C.fams.includes(q.fam)));
      it = pool[Math.floor(Math.random() * pool.length)]; PITY.hit = true;
    }
    SAVE.pity[C.k] = it.r >= C.pity.r ? 0 : n;
  }
  return it;
}
function chestBuy(i, useKey) {
  pityFix(); PITY.on = CHEST[i]; PITY.hit = false;
  let ok; try { ok = chestBuy__v17c(i, useKey); } finally { PITY.on = null; }
  if (ok) { CHO.pity = PITY.hit; writeSave(); }
  return ok;
}
function pityLeft(C) { pityFix(); return C.pity.n - (SAVE.pity[C.k] || 0); }
function chestScene() {
  chestScene__v17c();
  if (CHO.on && CHO.pity && CHO.ph === 'open' && CHO.t > 0.7) drawText('GARANTİ!', W / 2, Math.round(H * 0.16) + 22, 9, 1, 'center', 8);
}

/* ---- GELİŞTİRİCİ ENVANTERİ: test mode only, every item in one grid, one tap wears it ---- */
const DEVI = { open: false, sel: -1 };
const DEV_ORDER = ['silah', 'migfer', 'zirh', 'eldiven', 'bot', 'pelerin', 'tilsim'];
function devList() { return ITEMS.slice().sort((a, b) => DEV_ORDER.indexOf(a.slot) - DEV_ORDER.indexOf(b.slot) || b.r - a.r || a.fam.localeCompare(b.fam)); }
function devWear(it) {
  if (SAVE.eq[it.slot] === it.id) { delete SAVE.eq[it.slot]; EQUI.msg = it.n + ' ÇIKARILDI'; sfx('click'); }
  else { SAVE.eq[it.slot] = it.id; EQUI.msg = it.n + ' KUŞANILDI'; sfx('equip'); buzz(15); }
  EQUI.msgT = 1.2; writeSave(); eqRebuild();
}
function drawDevInv() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'eqNone' });
  const w = Math.min(W - 12, 340), h = Math.min(H - 16, 600), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('GELİŞTİRİCİ ENVANTERİ', W / 2, y + 8, 9, 2, 'center', 8);
  drawText('DOKUN: KUŞAN / ÇIKAR', W / 2, y + 28, 4, 1, 'center');
  const L = devList(), cols = 8, gap = 3, tw = Math.floor((w - 16 - gap * (cols - 1)) / cols);
  const gy = y + 42, avail = y + h - 150 - gy, th = clamp(Math.floor(avail / 10) - gap, 20, 34);
  L.forEach((it, i) => {
    const cx = x + 8 + (i % cols) * (tw + gap), cy = gy + Math.floor(i / cols) * (th + gap), worn = SAVE.eq[it.slot] === it.id;
    rarFrame(cx, cy, tw, th, it.r, DEVI.sel === i);
    itemIcon(it, cx + Math.round(tw / 2 - 8), cy + Math.max(1, Math.round(th / 2 - 9)), 1);
    if (worn) tick(cx + 2, cy + 2, 13);
    if (PW[it.id]) { ctx.fillStyle = RAR[it.r].css; ctx.fillRect(cx + tw - 4, cy + 2, 2, 2); }
    BTNS.push({ x: cx, y: cy, w: tw, h: th, id: 'devSel' + i });
  });
  const dy = gy + 10 * (th + gap) + 4, it = L[DEVI.sel];
  R(ctx, x + 8, dy, w - 16, 74, 8); R(ctx, x + 9, dy + 1, w - 18, 72, 18);
  if (it) {
    drawText(it.n, x + 16, dy + 6, RAR[it.r].tone, 1, 'left', 8);
    drawText(RAR[it.r].n + ' ' + (it.slot === 'silah' ? WFAM[it.fam].n : SLOTS.find((s) => s.k === it.slot).n), x + w - 16, dy + 6, 4, 1, 'right');
    const P = PW[it.id], lines = P ? wrapText('EŞSİZ GÜÇ ' + P.n + ': ' + P.d, w - 32, 1) : ['EŞSİZ GÜCÜ YOK'];
    lines.slice(0, 3).forEach((l, j) => drawText(l, x + 16, dy + 20 + j * 9, P ? 16 : 4, 1, 'left'));
    const ef = it.ef.concat(PW_EF[it.id] || []);
    if (ef.length) drawText('EFSUN: ' + ef.map((e) => EFS[e].n).join(', '), x + 16, dy + 50, 9, 1, 'left');
  } else drawText('BİR EŞYAYA DOKUN', W / 2, dy + 30, 4, 1, 'center');
  const bw = Math.floor((w - 36) / 2), by = dy + 80;
  button('İLAHİLERİ KUŞAN', x + 14, by, bw, 22, 'devBest', true);
  button('HEPSİNİ ÇIKAR', x + 22 + bw, by, bw, 22, 'devNone', false);
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'devClose', false);
  if (EQUI.msgT > 0) { EQUI.msgT -= frameDt || 1 / 60; drawText(EQUI.msg, W / 2, y + h + 6, 9, 1, 'center', 8); }
}
function drawEqPage() {
  if (DEVI.open && !CHO.on) { drawDevInv(); return; }
  drawEqPage__v17c();
  if (CHO.on || !allOpen()) return;
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 560), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  button('GELİŞTİRİCİ', x + w - 76, y + 6, 68, 16, 'devOpen', false);
}
function onButton(id) {
  if (id === 'devOpen') { sfx('click'); DEVI.open = true; DEVI.sel = -1; return; }
  if (id === 'devClose') { sfx('click'); DEVI.open = false; return; }
  if (id.startsWith('devSel')) { const i = +id.slice(6), it = devList()[i]; devWear(it); DEVI.sel = i; return; }
  if (id === 'devBest') { SAVE.eq = { silah: 'kilic3' }; for (const s of DEV_ORDER.slice(1)) SAVE.eq[s] = s + '3'; EQUI.msg = 'İLAHİLER KUŞANILDI'; EQUI.msgT = 1.2; sfx('equip'); writeSave(); eqRebuild(); return; }
  if (id === 'devNone') { SAVE.eq = {}; EQUI.msg = 'HEPSİ ÇIKARILDI'; EQUI.msgT = 1.2; sfx('click'); writeSave(); eqRebuild(); return; }
  onButton__v17c(id);
}
function eqOpen() { DEVI.open = false; eqOpen__v17c(); }
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (DEVI.open) { DEVI.open = false; return true; } return mb(); }; }
