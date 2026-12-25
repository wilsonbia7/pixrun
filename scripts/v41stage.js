/* ===================== V41 · THE STOPS =====================
   A land is five short stops of about a minute and its boss. Every stop has a name, one rule of its own, its own hour of the day and its own road (seed).
   The endless run stays beside it, and there the lands change every 500 m: his own land, a stretch of another, his own again with the gate.
   ASSET SLOT (stops): STG41 names and rules, RUL41 the rules, ST_PT the words ===== */
const RUL41 = {
  yol: { n: 'AÇIK YOL', d: 'Yolu tanı, tamgaları topla.', ic: 'star' },
  gece: { n: 'GECE KOŞUSU', d: 'Karanlıkta altın iki kat.', ic: 'eye' },
  cati: { n: 'YÜKSEK YOL', d: 'Kervanın üstünden koş.', ic: 'cam' },
  tuzak: { n: 'TUZAK YOLU', d: 'Her adımda bir tuzak var.', ic: 'aim' },
  kov: { n: 'DEV KOVALIYOR', d: 'Dev peşinde, gölgesinden kaç.', ic: 'skull' },
  at: { n: 'AT SIRTINDA', d: 'Atı yakala, dörtnala geç.', ic: 'star' },
  pusu: { n: 'AKIN', d: 'Akıncılar yanına sokuluyor.', ic: 'atk' },
  suru: { n: 'SÜRÜ', d: 'Üstüne gelen sürüyü yar.', ic: 'atk' },
  hiz: { n: 'DEPAR', d: 'Yol daha hızlı akıyor.', ic: 'star' },
  pus: { n: 'PUS', d: 'Önünü az görürsün, puan artar.', ic: 'eye' },
  altin: { n: 'BEREKET', d: 'Altın iki kat, hepsini topla.', ic: 'star' },
  boss: { n: 'PATRON', d: 'Kapının ardında bekliyor.', ic: 'skull' }
};
const STP_N = 5, STG41 = [
  [['Kıyı Yolu', 'yol'], ['Kağnı Kervanı', 'cati'], ['Atların Çayırı', 'at'], ['Dev İzleri', 'kov'], ['Susan Orman', 'gece']],
  [['Çamur Geçidi', 'tuzak'], ['Sazlık Pususu', 'pus'], ['Sallar', 'cati'], ['Sisli Türkü', 'gece'], ['Kabaran Su', 'suru']],
  [['Duran Saatler', 'yol'], ['Çark Geçidi', 'tuzak'], ['Çatılar', 'cati'], ['Düşen Taşlar', 'hiz'], ['Akıncılar', 'pusu']],
  [['Yankı Yolu', 'altin'], ['Kırık Işık', 'tuzak'], ['Cam Köprü', 'hiz'], ['Donmuş Yüzler', 'gece'], ['Kristal Sürü', 'suru']],
  [['Kızıl Etek', 'hiz'], ['Kül Yağmuru', 'pus'], ['Lav Irmakları', 'tuzak'], ['Demir Kervan', 'cati'], ['Dağın Yüreği', 'kov']],
  [['Zincirli Kapı', 'tuzak'], ['Kemik Yol', 'suru'], ['Fısıltılar', 'pus'], ['Erlik\'in Atlısı', 'pusu'], ['Gölgeden Kaçış', 'hiz']],
  [['Beyaz Ova', 'at'], ['Ayaz Gecesi', 'gece'], ['Çatlayan Buz', 'tuzak'], ['Altımızdaki', 'kov'], ['Donmuş Gemi', 'cati']],
  [['İlk Kum', 'yol'], ['İpek Yolu', 'cati'], ['Kayıp Kent', 'altin'], ['Çöl Akıncıları', 'pusu'], ['Kum Fırtınası', 'pus']],
  [['Yıldız Taşları', 'altin'], ['Bitmeyen Gece', 'gece'], ['Gök Atı', 'at'], ['Kaf\'a Doğru', 'hiz'], ['Son Türkü', 'pusu']]
];
// the hour of each stop: morning, high day, late sun, sunset, dusk; the boss waits at nightfall
const HOUR41 = [0.10, 0.22, 0.33, 0.40, 0.45, 0.47], ZS41 = [40, 480, 40, 480, 260], LEN41 = 830;
STP_R.length = 0; for (const z of ZS41) STP_R.push([z, z + LEN41]); STP_R.push([1350, 0]);
STP_CP.length = 0; for (const z of ZS41) STP_CP.push(z + 440); STP_CP.push(1650);
STP_TG.length = 0; ZS41.forEach((z, i) => STP_TG.push([z + 90 + 14 * i, z + 350 - 12 * i, z + 640 + 9 * i])); STP_TG.push([1420, 1560, 1780]);
STP_CAMP.length = 0; for (let i = 0; i < 5; i++) STP_CAMP.push(ZS41[i] + 520);
const stgName = (ch, p) => p >= STP_N ? tcs(ST_BOSS_NAME[stBoss(ch)] || 'Patron') : STG41[ch][p][0];
const stgNo = (p) => p >= STP_N ? 'Patron' : (p + 1) + '. durak';
const stgRule = () => (stpOn() ? STORY.part >= STP_N ? 'boss' : STG41[STORY.ch][STORY.part][1] : '');
const rul41 = (k) => stpOn() && STORY.part < STP_N && STG41[STORY.ch][STORY.part][1] === k;
// ---- the words: the three old openings keep their places (the first stop, the fourth, the boss); three new ones between them
(() => { const N = [
  ['SÜTUNLARIN ARASINDAN BİR KERVAN GEÇİYOR. KAĞNILARIN ÜSTÜ YOLDAN DAHA GÜVENLİ.', 'ORMANIN ORTASINDA BİR ÇAYIR AÇILDI. SAHİPSİZ BİR AT BAŞINI KALDIRDI, SENİ BEKLİYOR.', 'GÜNEŞ BATTI, KUŞLAR SUSTU. AĞAÇLARIN ARASINDA TEK BİR IŞIK YANIYOR, KIRPILIYOR.'],
  ['SAZLAR BOYUNU AŞTI. SİS O KADAR KALIN Kİ KENDİ ELİNİ ZOR GÖRÜYORSUN.', 'BATAKÇILARIN SALLARI KIYIYA DİZİLMİŞ. ÇAMURA BASMADAN GEÇMENİN TEK YOLU BU.', 'SU KABARDI. BATAKLIKTA NE YAŞIYORSA HEPSİ BİRDEN SANA DOĞRU KAÇIYOR.'],
  ['DUVARLARIN İÇİNDE ÇARKLAR HÂLÂ DÖNÜYOR. BİRİ BU KENTİ KURMUŞ, DURDURMAYI UNUTMUŞ.', 'SOKAKLAR ENKAZ DOLU AMA ÇATILAR SAĞLAM. YUKARIDAN KOŞ.', 'KENTİN ÖBÜR UCUNDAN NAL SESLERİ GELİYOR. AKINCILAR SENİ BULDU.'],
  ['IŞIK BURADA KIRILIYOR, YOL DA ONUNLA BİRLİKTE. GÖRDÜĞÜN HER ŞEY YERİNDE DEĞİL.', 'CAM BİR KÖPRÜ, ALTINDA BOŞLUK. DURURSAN ÇATLAR.', 'KRİSTALLERİN ARASINDAN BİR SÜRÜ FIRLADI. ONLAR DA BİR ŞEYDEN KAÇIYOR.'],
  ['GÖKTEN KÜL YAĞIYOR. YOL BİR GÖRÜNÜYOR, BİR KAYBOLUYOR.', 'YER YARILDI. LAV IRMAKLARININ ARASINDA YALNIZ DAR GEÇİTLER KALDI.', 'DAĞ BİR ADIM ATTI. SONRA BİR ADIM DAHA. ARKANA BAKMA.'],
  ['KEMİKLERDEN DÖŞENMİŞ BİR YOL. ÜSTÜNDE KOŞANLAR ÇOKTAN ÖLMÜŞ, HÂLÂ KOŞUYORLAR.', 'PUSUN İÇİNDEN ADINI SÖYLEYEN SESLER GELİYOR. HİÇBİRİNE CEVAP VERME.', 'KENDİ GÖLGEN SENDEN HIZLI KOŞMAYA BAŞLADI. ONA YETİŞ.'],
  ['GECE İNDİ, AYAZ KESKİNLEŞTİ. GÖKTE YEŞİL IŞIKLAR DOLAŞIYOR, YOLUNU ONLAR GÖSTERSİN.', 'BUZ HER ADIMDA ÇATLIYOR. NEREYE BASTIĞINA DİKKAT ET.', 'BUZA GÖMÜLMÜŞ BİR GEMİ. DİREKLERİNİN ARASINDAN GEÇEN BİR YOL VAR.'],
  ['BİR İPEK KERVANI KUMDA KALMIŞ. DEVECİLER YOK, YÜKLER DURUYOR. ÜSTLERİNDEN GEÇ.', 'KUMUN ALTINDAN BİR KENT ÇIKTI. ALTINLARI HÂLÂ PARLIYOR. ÇABUK OL, KUM GERİ GELİYOR.', 'GÖKYÜZÜ KARARDI. FIRTINA KUMU DUVAR GİBİ KALDIRDI, YOL İÇİNDEN GEÇİYOR.'],
  ['BURADA GECE HİÇ BİTMEZ. YILDIZLAR YAKIN, YOL UZUN.', 'GÖKTEN BİR AT İNDİ. YELESİ YILDIZ TOZU. SENİ TANIYOR GİBİ.', 'YOLDA TANIDIĞIN HERKES SON TÜRKÜYÜ SÖYLÜYOR. AKINCILARIN SONUNCUSU ARKANDA.']];
  N.forEach((n, c) => { const [a, b, z] = ST_PT[c]; ST_PT[c] = [a, n[0], n[1], b, n[2], z]; });
  STK_D.forEach((d, c) => { STK_D[c] = [d[0], null, null, d[1], null, d[2]]; });
})();
// ---- the save: one row of stars for every stop; bit 1 = done. The old three parts turn into stops 1–2, 3–5 and the boss
stpFix = function () {
  if (typeof SAVE.stW !== 'number') SAVE.stW = 0; const n = 9 * (STP_N + 1), S = Array.isArray(SAVE.stS) ? SAVE.stS : [];
  if (S.length !== n) { const A = Array(n).fill(0); if (S.length === 27 || SAVE.stW) for (let c = 0; c < 9; c++) for (let p = 0; p < 3; p++) { const m = ((S[c * 3 + p] | 0) & 7) | (SAVE.stW & (1 << (c * 3 + p)) ? 1 : 0); if (m) for (const q of [[0, 1], [2, 3, 4], [5]][p]) A[c * 6 + q] = q === [0, 2, 5][p] ? m : 1; } SAVE.stS = A; }
  if (!SAVE.stMig) { for (let c = 0; c < ST_PLAY; c++) if (stDone(c)) for (let p = 0; p <= STP_N; p++) SAVE.stS[c * 6 + p] |= 1; SAVE.stMig = 1; }
};
stpWon = (ch, p) => { stpFix(); return !!(SAVE.stS[ch * 6 + p] & 1); };
stpStars = (ch, p) => { stpFix(); return SAVE.stS[ch * 6 + p] | 0; };
stpChStars = (ch) => { let n = 0; for (let p = 0; p <= STP_N; p++) n += stpStarN(stpStars(ch, p)); return n; };
stpPickPart = (i) => { let q = 0; if (i < ST_PLAY) { for (let p = 0; p <= STP_N; p++) if (stpOpen(i, p)) q = p; if (stpWon(i, STP_N)) q = 0; } STMAP.part = q; };
// ---- the rules at work
const secAt__v40 = secAt; secAt = function (z) { const s = secAt__v40(z); if (stpOn() && s.t !== 'final') { if (rul41('cati') && (s.t === 'rhythm' || s.t === 'trap')) return Object.assign({}, s, { t: 'yard' }); if (rul41('tuzak') && (s.t === 'rhythm' || s.t === 'yard')) return Object.assign({}, s, { t: 'trap' }); if (rul41('yol') && s.t === 'trap') return Object.assign({}, s, { t: 'rhythm' }); } return s; };
const speedFor__v40 = speedFor; speedFor = function (d) { return speedFor__v40(d) * (rul41('hiz') ? 1.18 : 1); };
const runEvCoinK__v40 = runEvCoinK; runEvCoinK = () => runEvCoinK__v40() * (rul41('gece') ? 2 : 1);
const STX = { n: 0, z: 0 };
function rulePlan41(z0, nb) {   // the set piece the rule brings: twice a stop at most
  const k = stgRule(), ev = k === 'kov' || k === 'pusu' || k === 'suru' || k === 'at'; if (!ev || STX.n > 1 || z0 < STP.zs + 100 + STX.n * 360 || z0 < STX.z || !STP.ze || z0 > STP.ze - 260 || KMP.on || !stpQuiet(z0, 60)) return false;
  let ok = false; if (k === 'at') ok = HORSE.ph === 'off' && STP.ze - z0 > 330 && horsePlan(z0, nb); else ok = lvPlan(k === 'kov' ? LV_GIANT : k === 'pusu' ? LV_RAID : LV_HERD, z0, STP.ze - 20);
  if (ok) { STX.n++; STX.z = SP.cursor + 60; for (let i = 0; i < 3; i++) if (!STP.laid[i] && STP.tz[i] < SP.cursor) STP.tz[i] = SP.cursor + 6 + i * 4; } return ok;   // a tamga hidden by the ride waits just past it
}
const stpPlan__v40 = stpPlan; stpPlan = function (z0, nb) { if (STORY.part < STP_N && rulePlan41(z0, nb)) return true; return stpPlan__v40(z0, nb); };
const storyBegin__v40 = storyBegin; storyBegin = function (ch) { STX.n = 0; STX.z = 0; return storyBegin__v40(ch); };
const storyGo__v40 = storyGo; storyGo = function () { const r = storyGo__v40(); if (stpOn()) { const k = stgRule(), R = RUL41[k], f = k === 'pus' ? 'pus' : k === 'altin' ? 'bereket' : null; if (f) { RUNEV.force = f; runEvRoll(); RUNEV.force = null; BIGQ.length = 0; } if (k !== 'boss' && !STP.cpUsed) { bigText(R.n, 1.5); } } return r; };
const updateDayNight__v40 = updateDayNight; updateDayNight = function () {
  updateDayNight__v40(); if (!stpOn()) return; const p = Math.min(STORY.part, STP_N); let q = HOUR41[p] + 0.05 * clamp((dist - STP.zs) / LEN41, 0, 1); if (STORY.dark) q = 0.55 + q * 0.7; if (rul41('gece')) q = 0.72 + 0.06 * clamp((dist - STP.zs) / LEN41, 0, 1);
  dayPhase = q; const n = q >= 0.5; if (n !== NIGHT) { NIGHT = n; if (n) nightCount++; }
};
// ---- the free run: his own land, 500 m of another, his own again up to the gate
const SEG41 = 500;
function guest41(w) { const a = worldTheme(w), b = worldTheme(w + 1), z = w > 0 ? worldTheme(w - 1) : -1, L = []; for (let i = 0; i < NTH; i++) if (i !== a && i !== b && i !== z && !(K8[i] && K8[i].under)) L.push(i); return L[Math.floor(hash(w * 19 + rs40() * 7 + 11) * L.length)]; }
themeAt = function (wz) { const z = Math.max(0, wz), w = Math.floor(z / WORLD_LEN); if (!stOn() && WORLD_LEN === 1500 && !MEY.on) { const s = Math.floor((z - w * WORLD_LEN) / SEG41); if (s === 1) return guest41(w); } return worldTheme(w); };
const segL41 = () => (!stOn() && WORLD_LEN === 1500 ? SEG41 : WORLD_LEN), segB41 = () => (segL41() === SEG41 ? 130 : WBLEND);
worldBlend = function (d) { const z = Math.max(0, d), S = segL41(), B = segB41(), s = Math.floor(z / S), into = z - s * S; return { a: themeAt(s * S + 1), b: themeAt(s * S + S + 1), k: smooth(clamp((into - (S - B)) / B, 0, 1)) }; };
propTheme38 = function (z, r) { z = Math.max(0, z); const S = segL41(), B = segB41(), s = Math.floor(z / S), into = z - s * S; if (into > S - B) { const k = (into - (S - B)) / B; if (r < k * k * 0.75) return themeAt(s * S + S + 1); } else if (s > 0 && into < 70 && r < (1 - into / 70) * 0.35) return themeAt(s * S - 1); return themeAt(z); };
// ---- the map's plate: five stops on a line and the boss at its end
function stgRow(s, x0, y, w) {
  const n = STP_N + 1, st = (w - 34) / (n - 1), X = (p) => Math.round(x0 + 17 + p * st), hw = 17; ctx.fillStyle = INK; ctx.fillRect(X(0), y + 12, X(n - 1) - X(0), 4);
  for (let p = 0; p < n - 1; p++) if (stpOpen(s, p + 1)) { ctx.fillStyle = stpWon(s, p) ? '#ffdc8c' : '#775f4b'; ctx.fillRect(X(p), y + 13, X(p + 1) - X(p), 2); }
  for (let p = 0; p < n; p++) { const x = X(p), op = stpOpen(s, p), won = stpWon(s, p), sel = STMAP.part === p, bs = p === STP_N, m = stpStars(s, p); if (sel) pxGlow(x, y + 14, 26, '#ffdc8c', 0.8);
    udisc(x, y + 14, sel ? 14 : 12, won ? '#f2cb7c' : op ? (bs ? '#a83a3a' : '#6a4a8a') : '#523c43', won ? '#b0601e' : op ? '#3f232c' : '#2f1f24', sel ? '#fff4c8' : won ? '#fbe6b4' : '#b8a0d0');
    if (!op) pxBit('lock', x - 3, y + 10, '#cbb6a5'); else if (bs) uic('skull', x, y + 14, 7, won ? '#3a1c0c' : '#ffe6d0'); else ut(String(p + 1), x, y + 8, 16, won ? '#3a1c0c' : '#ffe8c8', 'c', !won);
    if (op) for (let i = 0; i < 3; i++) uic('star', x - 9 + i * 9, y + 33, 4, m & (1 << i) ? '#ffdc8c' : '#775f4b'); { const l = Math.max(2, x - st / 2), r = Math.min(W - 2, x + st / 2); BTNS.push({ x: l, y: y - 4, w: r - l, h: 42, id: 'stPrt' + p }); } }
}

// ---- the stops belong to the road: no boss of the land (Evren in the marsh stood at 300 m) stops a one-minute stop, the sixth stop is the boss
const storySlots__v40 = storySlots; storySlots = function (th) { return stpOn() && STORY.part < STP_N ? null : storySlots__v40(th); };
