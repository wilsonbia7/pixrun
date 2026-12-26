/* ===================== V48 · YENİ EŞYALAR =====================
   A second thing for every family at NADİR, EFSANEVİ and İLAHİ (…b) and one more relic for each boss (py…). Pictures art/v48/yeni48.py, in the hand
   and on the body art/v48/model48.py, cloth art/v48/pel48.py.
   YENI[id] = [name, the enchantments it likes, its power's name, what the power says, the power itself]; the power (all of it is really there):
     e  { enchantment: value }   added to the sum of what is worn          m  [when, %]   strikes harder when …
     x  [[on, when, n, do, v], …]   on 'hit': every n-th blow (counted while 'when' holds); 'perfect' 'hurt' 'roll': at once, then n seconds of rest
        when: any full (own life over 90%) low (his under 30%) cold burn pois both (burning and frozen) brk (guard broken)
        do: fire ice poison dark stone (a burst of v% strength) bolt (lightning, v%) tri (three bursts of v%) burn pois cold (v s) heal (v% life) rage (v) stg (guard, v) inv (v s)
     r  [n, lanes, metres]   on the road every n-th blow breaks what stands in 1 or 3 lanes that far
   ASSET SLOT (gear, second line) ===== */
const YENI = {
  kilic1b: ['AKINCI PALASI', ['avci', 'hiz'], 'AKIN', 'Saldırı hızın %6 artar. Yolda her 4. vuruş 16 m öteyi kırar.', { e: { hiz: 6 }, r: [4, 1, 16] }],
  kilic2b: ['KOR KILICI', ['yakma', 'korlu'], 'KOR DAMLASI', 'Her 6. vuruş yakar. Yanan düşmana %12 fazla vurursun.', { e: { korlu: 12 }, x: [['hit', 'any', 6, 'burn']] }],
  kilic3b: ['BUZ ŞAFAĞI', ['donma', 'buzkir'], 'KIRILAN BUZ', 'Her 8. vuruş dondurur. Donan düşmana her 3. vuruşta buz %70 güçle patlar.', { x: [['hit', 'any', 8, 'cold', 1.4], ['hit', 'cold', 3, 'ice', 70]] }],
  hancer1b: ['KOÇ HANÇERİ', ['sersem', 'hiz'], 'TOS', 'Her 5. vuruş savunmayı 14 yıpratır.', { x: [['hit', 'any', 5, 'stg', 14]] }],
  hancer2b: ['AKREP İĞNESİ', ['zehir', 'agu'], 'İĞNE', 'Her 5. vuruş zehirler. Zehirli düşmana %12 fazla vurursun.', { e: { agu: 12 }, x: [['hit', 'any', 5, 'pois']] }],
  hancer3b: ['ANKA TIRNAĞI', ['yakma', 'kan'], 'KÜLDEN KAN', 'Her 7. vuruş yakar. Yanan düşmana her 4. vuruş canının %3 kadarını doldurur.', { x: [['hit', 'any', 7, 'burn'], ['hit', 'burn', 4, 'heal', 3]] }],
  cift1b: ['ÇİFT NACAK', ['avci', 'sersem'], 'ODUN YARAN', 'Küçük düşmanlara %25 fazla vurursun. Yolda her 5. vuruş üç şeridi kırar.', { e: { avci: 25 }, r: [5, 3, 10] }],
  cift2b: ['ŞAHİN PENÇESİ', ['kan', 'sonkan'], 'AV KOKUSU', 'Düşmanın canı %30 altındayken %22 fazla vurursun.', { m: ['low', 22] }],
  cift3b: ['BUZ İLE ATEŞ', ['yakma', 'donma'], 'ZIT KARDEŞLER', 'Hem yanan hem donan düşman her 3. vuruşta %150 güçle patlar.', { e: { yakma: 8, donma: 6 }, x: [['hit', 'both', 3, 'fire', 150]] }],
  yay1b: ['BOZKIR YAYI', ['hiz', 'avci'], 'AT ÜSTÜNDE', 'Kaçınca 2 saniye %14 hızlı atarsın.', { e: { simsad: 14 } }],
  yay2b: ['EJDER YAYI', ['yakma', 'korlu'], 'EJDER NEFESİ', 'Her 7. ok yakar. Yanan düşman her 5. okta %60 güçle patlar.', { x: [['hit', 'any', 7, 'burn'], ['hit', 'burn', 5, 'fire', 60]] }],
  yay3b: ['YILDIRIM YAYI', ['yildirim', 'zincir'], 'ÇATAL ŞİMŞEK', 'Okların %7 olasılıkla şimşek çağırır, şimşek %30 olasılıkla bir daha çakar.', { e: { yildirim: 7, zincir: 30 } }],
  arbalet1b: ['ZEMBEREK', ['sersem', 'hiz'], 'SANDIKLI OK', 'Saldırı hızın %5 artar. Yolda her 4. atış 24 m öteyi kırar.', { e: { hiz: 5 }, r: [4, 1, 24] }],
  arbalet2b: ['AKREP ARBALETİ', ['zehir', 'agu'], 'KUYRUK', 'Kusursuz kaçış zehirler. Zehirli düşmana her 5. ok %50 güçle patlar.', { x: [['perfect', 'any', 2, 'pois'], ['hit', 'pois', 5, 'poison', 50]] }],
  arbalet3b: ['GÜNEŞ ARBALETİ', ['yakma', 'korlu'], 'GÜN IŞIĞI', 'Her 8. ok güneş gibi %130 güçle patlar ve yakar.', { x: [['hit', 'any', 8, 'fire', 130], ['hit', 'any', 8, 'burn']] }],
  mizrak1b: ['TUĞLU MIZRAK', ['sersem', 'kan'], 'TUĞ', 'Aldığın hasar %5 azalır. Canın doluyken %8 fazla vurursun.', { e: { direnc: 5 }, m: ['full', 8] }],
  mizrak2b: ['DENİZ YABASI', ['donma', 'zehir'], 'DALGA', 'Kusursuz kaçışta dalga %80 güçle vurur ve 1 saniye dondurur.', { x: [['perfect', 'any', 3, 'ice', 80], ['perfect', 'any', 3, 'cold', 1]] }],
  mizrak3b: ['GÜN MIZRAĞI', ['yakma', 'korlu'], 'ÖĞLE VAKTİ', 'Canın doluyken %18 fazla vurursun. Her 7. vuruş yakar.', { m: ['full', 18], x: [['hit', 'any', 7, 'burn']] }],
  topuz1b: ['ŞEŞPER', ['sersem', 'kan'], 'BEYLİK', 'Darbe yiyince düşmanın savunması 25 yıpranır.', { x: [['hurt', 'any', 3, 'stg', 25]] }],
  topuz2b: ['BUZ GÜRZÜ', ['donma', 'buzkir'], 'BUZ TUTMASI', 'Her 6. vuruş 1,4 saniye dondurur.', { x: [['hit', 'any', 6, 'cold', 1.4]] }],
  topuz3b: ['AY GÜRZÜ', ['sersem', 'donma'], 'DOLUNAY', 'Her 10. vuruşta ay iner: %200 güç, savunma 20 yıpranır.', { x: [['hit', 'any', 10, 'ice', 200], ['hit', 'any', 10, 'stg', 20]] }],
  balta1b: ['SAVAŞ NACAĞI', ['kan', 'kanborc'], 'KAN KOKUSU', 'Canın yarının altındayken %20 fazla vurursun.', { e: { kanborc: 20 } }],
  balta2b: ['KIZIL BALTA', ['yakma', 'korlu'], 'ÇATLAK', 'Her 7. vuruş yakar. Yanan düşmana her 4. vuruşta kor %70 güçle patlar.', { x: [['hit', 'any', 7, 'burn'], ['hit', 'burn', 4, 'fire', 70]] }],
  balta3b: ['ŞİMŞEK BALTA', ['yildirim', 'zincir'], 'GÖK YARAN', 'Her 7. vuruşta %100 güçle şimşek düşer.', { e: { yuklu: 100 } }],
  balyoz1b: ['KALE BALYOZU', ['sersem', 'avci'], 'SUR YIKAN', 'Her 4. vuruş savunmayı 14 yıpratır. Yolda her 4. vuruş üç şeridi kırar.', { x: [['hit', 'any', 4, 'stg', 14]], r: [4, 3, 12] }],
  balyoz2b: ['MAMUT KIRAN', ['donma', 'buzkir'], 'BUZ ÇAĞI', 'Donan düşmana %22 fazla vurursun.', { e: { donma: 5 }, m: ['cold', 22] }],
  balyoz3b: ['GÜN BALYOZU', ['yakma', 'korlu'], 'ÖĞLE GÜNEŞİ', 'Her 6. vuruşta güneş doğar: %120 güç, düşman yanar.', { x: [['hit', 'any', 6, 'fire', 120], ['hit', 'any', 6, 'burn']] }],
  kamci1b: ['ZİNCİR KAMÇI', ['sersem', 'kan'], 'DİKENLİ UÇ', 'Her 5. vuruşta dikenli uç bir daha çarpar, %50 güçle.', { x: [['hit', 'any', 5, 'stone', 50]] }],
  kamci2b: ['DİKENLİ SARMAŞIK', ['zehir', 'agu'], 'SARILAN DİKEN', 'Her 6. vuruş zehirler. Zehir üst üste bindikçe her kat %35 ağırlaşır.', { e: { derin: 35 }, x: [['hit', 'any', 6, 'pois']] }],
  kamci3b: ['ANKA KUYRUĞU', ['yakma', 'korlu'], 'YEDİ TÜY', 'Kusursuz kaçış yakar. Yanan düşmana %18 fazla vurursun.', { e: { korlu: 18 }, x: [['perfect', 'any', 2, 'burn']] }],
  asa1b: ['BOYNUZLU ASA', ['zehir', 'kan'], 'ORMAN ŞİFASI', 'Her 8. vuruş canının %3 kadarını doldurur.', { x: [['hit', 'any', 8, 'heal', 3]] }],
  asa2b: ['YILAN ASA', ['zehir', 'agu'], 'ÇATAL DİL', 'Her 5. vuruş zehirler. Zehir üst üste bindikçe her kat %40 ağırlaşır.', { e: { derin: 40 }, x: [['hit', 'any', 5, 'pois']] }],
  asa3b: ['HAYAT AĞACI', ['kan', 'donma'], 'KÖK SALAN', 'Her 6. vuruş canının %3 kadarını doldurur. Canın doluyken %15 fazla vurursun.', { m: ['full', 15], x: [['hit', 'any', 6, 'heal', 3]] }],
  tirpan1b: ['HASAT ORAĞI', ['kan', 'sonkan'], 'HASAT', 'Verdiğin hasarın %1 kadarı can olur. Yolda her 4. vuruş üç şeridi biçer.', { e: { kan: 1 }, r: [4, 3, 11] }],
  tirpan2b: ['BUZ TIRPANI', ['donma', 'buzkir'], 'SAÇAK', 'Donan düşmana kritik şansın %20 artar. Her 9. vuruş dondurur.', { e: { buzkir: 20 }, x: [['hit', 'any', 9, 'cold', 1.4]] }],
  tirpan3b: ['GECE YARISI', ['kan', 'sonkan'], 'SON SAAT', 'Canı %30 altındaki düşmana her 3. vuruşta gölge de vurur, %80 güçle.', { x: [['hit', 'low', 3, 'dark', 80]] }],
  sapan1b: ['BOYNUZ SAPAN', ['avci', 'hiz'], 'SÜRÜ BEKÇİSİ', 'Küçük düşmanlara %20, bütün düşmanlara canın doluyken %7 fazla vurursun.', { e: { avci: 20 }, m: ['full', 7] }],
  sapan2b: ['ATEŞ SAPANI', ['yakma', 'korlu'], 'KIZGIN TAŞ', 'Her 5. taş yakar.', { x: [['hit', 'any', 5, 'burn']] }],
  sapan3b: ['AY SAPANI', ['donma', 'yildirim'], 'KAYAN YILDIZ', 'Her 9. taşta yıldız kayar: %150 güç.', { x: [['hit', 'any', 9, 'ice', 150]] }],
  bumerang1b: ['GEYİK BUMERANGI', ['avci', 'kan'], 'GERİ DÖNÜŞ', 'Her 4. atış dönerken bir daha vurur, %40 güçle.', { x: [['hit', 'any', 4, 'stone', 40]] }],
  bumerang2b: ['BUZ KANADI', ['donma', 'buzkir'], 'KIŞ RÜZGÂRI', 'Donan düşmana %20 fazla vurursun.', { e: { donma: 5 }, m: ['cold', 20] }],
  bumerang3b: ['AY BUMERANGI', ['yildirim', 'hiz'], 'AY DÖNGÜSÜ', 'Kusursuz kaçışta ay geri döner: %130 güç.', { x: [['perfect', 'any', 2, 'ice', 130]] }],
  migfer1b: ['KURT BÖRKÜ', ['avci', 'kanborc'], 'SÜRÜ', 'Küçük düşmanlara %25 fazla vurursun.', { e: { avci: 25 } }],
  migfer2b: ['BOYNUZLU TOLGA', ['direnc', 'kanborc'], 'BOĞA ÖFKESİ', 'Darbe yiyince öfken 14 dolar.', { x: [['hurt', 'any', 2, 'rage', 14]] }],
  migfer3b: ['ANKA TOLGASI', ['korlu', 'uzun'], 'ATEŞ SORGUCU', 'Yanan düşmana %18 fazla vurursun.', { m: ['burn', 18] }],
  zirh1b: ['ZİNCİR ZIRH', ['direnc', 'tazekan'], 'SIK HALKA', 'Aldığın hasar %5 azalır.', { e: { direnc: 5 } }],
  zirh2b: ['EJDER PULU', ['alevkab', 'direnc'], 'KIZGIN PUL', 'Sana vuran yanar. Yanan düşman %12 zayıf vurur.', { e: { alevkab: 12 } }],
  zirh3b: ['YILDIZ ZIRHI', ['buzzrh', 'kalkan'], 'KUYRUKLU YILDIZ', 'Darbe yiyince yıldız düşer: %130 güç, 6 saniyede bir.', { x: [['hurt', 'any', 6, 'bolt', 130]] }],
  eldiven1b: ['DEMİRCİ ELDİVENİ', ['sersem', 'yakma'], 'NASIRLI EL', 'Her 6. vuruş savunmayı 12 yıpratır.', { x: [['hit', 'any', 6, 'stg', 12]] }],
  eldiven2b: ['AYI PENÇESİ', ['kan', 'sonkan'], 'AYI KUCAĞI', 'Verdiğin hasarın %1,2 kadarı can olur.', { e: { kan: 1.2 } }],
  eldiven3b: ['GÜNEŞ KOLÇAĞI', ['yakma', 'korlu'], 'ALTIN IŞIN', 'Her 9. vuruş %90 güçle patlar ve yakar.', { x: [['hit', 'any', 9, 'fire', 90], ['hit', 'any', 9, 'burn']] }],
  bot1b: ['MAHMUZLU ÇİZME', ['simsad', 'kilpay'], 'DÖRTNALA', 'Kaçınca 2 saniye %10 hızlı vurursun. Kıl payı kaçış 6 altın.', { e: { simsad: 10, kilpay: 6 } }],
  bot2b: ['KOR ÇİZMESİ', ['korad', 'hiz'], 'YANAN İZ', 'Kaçtığın yerde ateş kalır, %25 güçle yakar.', { e: { korad: 25 } }],
  bot3b: ['BULUT ÇİZMESİ', ['simsad', 'donan'], 'YAĞMUR ÖNCESİ', 'Kusursuz kaçışta %90 güçle şimşek düşer.', { x: [['perfect', 'any', 2, 'bolt', 90]] }],
  pelerin1b: ['AYI POSTU', ['direnc', 'tazekan'], 'KIŞ UYKUSU', 'Aldığın hasar %4 azalır. Küçük düşman ölünce canının %4 kadarı dolar.', { e: { direnc: 4, tazekan: 4 } }],
  pelerin2b: ['EJDER KANADI', ['alevkab', 'patkor'], 'ALEV FIRTINASI', 'Yanan düşman her 5. vuruşta %55 güçle patlar.', { e: { patkor: 55 } }],
  pelerin3b: ['KUZEY IŞIĞI', ['ayazk', 'buzzrh'], 'YEŞİL ATEŞ', 'Kaçınca düşman 1 saniye donar, 5 saniyede bir.', { x: [['roll', 'any', 5, 'cold', 1]] }],
  tilsim1b: ['NAZAR TAŞI', ['uzun', 'altin'], 'KEM GÖZ', 'Savaşta ilk darbeyi savarsın.', { e: { itme: 1 } }],
  tilsim2b: ['KURT MÜHRÜ', ['sonkan', 'yildirim'], 'ULUMA', 'Darbe yiyince 5 saniye %20 fazla vurursun.', { e: { oc: 20 } }],
  tilsim3b: ['ANKA YUMURTASI', ['patkor', 'nefes'], 'KÜLDEN DOĞUŞ', 'Öldüren darbede bir kez ayağa kalkarsın. Kusursuz kaçış yakar.', { e: { nefes: 1 }, x: [['perfect', 'any', 3, 'burn']] }]
};
// one more relic of each boss
const YPG = {
  tg: ['migfer', 'TEPEGÖZ TACI', ['korlu', 'direnc'], 'TEK GÖZ', 'Savunması kırılan düşmana %25 fazla vurursun.', { m: ['brk', 25] }],
  evren: ['kamci', 'EVREN KUYRUĞU', ['zehir', 'agu'], 'DÜNYAYI SARAN', 'Her 6. vuruş zehirler. Zehirli düşmana her 4. vuruş %80 güçle patlar.', { x: [['hit', 'any', 6, 'pois'], ['hit', 'pois', 4, 'poison', 80]] }],
  albasti: ['tilsim', 'ALBASTI SAÇI', ['sonkan', 'uzun'], 'DERİN UYKU', 'Kusursuz kaçış canının %5 kadarını doldurur.', { x: [['perfect', 'any', 3, 'heal', 5]] }],
  karakus: ['pelerin', 'KARAKUŞ KANADI', ['ayazk', 'direnc'], 'FIRTINA KUŞU', 'Kaçınca %90 güçle şimşek düşer, 4 saniyede bir.', { x: [['roll', 'any', 4, 'bolt', 90]] }],
  yelbegen: ['topuz', 'YELBEGEN KAFATASI', ['yakma', 'kan'], 'ÇOK BAŞ', 'Her 7. vuruşta üç kafa birden ısırır, her biri %45 güçle.', { x: [['hit', 'any', 7, 'tri', 45]] }],
  atesdevi: ['balyoz', 'VOLKAN ÇEKİCİ', ['yakma', 'korlu'], 'PATLAYAN DAĞ', 'Her 7. vuruş yakar. Yanan düşmana her 5. vuruşta dağ %160 güçle patlar.', { x: [['hit', 'any', 7, 'burn'], ['hit', 'burn', 5, 'fire', 160]] }],
  elci: ['tirpan', 'ELÇİNİN ORAĞI', ['kan', 'sonkan'], 'RUH BİÇEN', 'Canı %30 altındaki düşmana %18 fazla vurursun, her 4. vuruş %4 can verir.', { m: ['low', 18], x: [['hit', 'low', 4, 'heal', 4]] }],
  buzcan: ['eldiven', 'BUZCAN PENÇESİ', ['donma', 'buzkir'], 'DONDURAN EL', 'Her 7. vuruş 1,6 saniye dondurur. Donana %12 fazla vurursun.', { m: ['cold', 12], x: [['hit', 'any', 7, 'cold', 1.6]] }],
  kumcin: ['bot', 'KUM CİNİ ÇARIĞI', ['simsad', 'sis'], 'HORTUM', 'Kaçınca kum hortumu %100 güçle vurur, 4 saniyede bir.', { x: [['roll', 'any', 4, 'stone', 100]] }],
  golge: ['zirh', 'GÖLGE ZIRHI', ['oc', 'direnc'], 'YOK OLAN', 'Darbe yiyince 1,5 saniye dokunulmaz olursun, 12 saniyede bir.', { x: [['hurt', 'any', 12, 'inv', 1.5]] }],
  kokboz: ['asa', 'YILDIZ ASASI', ['yildirim', 'zincir'], 'DÜŞEN YILDIZLAR', 'Her 8. vuruşta üç yıldız düşer, her biri %50 güçle.', { x: [['hit', 'any', 8, 'tri', 50]] }]
};
const pyId = (k) => 'py' + k;
{
  const add = (id, fam, r, n, ef, P, d, o, boss) => { const it = { id, fam, slot: WFAM[fam] ? 'silah' : fam, r, n, ef, nw: 1 }; if (boss) it.boss = boss; ITEMS.push(it); ITEM[id] = it; PW[id] = Object.assign({ n: P, d }, o); };
  for (const id in YENI) { const Y = YENI[id]; add(id, id.slice(0, -2), +id.slice(-2, -1), Y[0], Y[1], Y[2], Y[3], Y[4]); }
  for (const k in YPG) { const Y = YPG[k]; add(pyId(k), Y[0], 3, Y[1], Y[2], Y[3], Y[4], Y[5], k); }
  // the first relics: their powers spoke of the old arena; now each does what it says in the fight of today
  const F = {
    pgtg: ['Savunması kırılan düşmana %20 fazla vurursun.', { m: ['brk', 20] }], pgevren: ['Aldığın hasar %10 azalır.', { e: { direnc: 10 } }], pgalbasti: ['Kaçarken %40 daha uzun dokunulmazsın.', {}],
    pgkarakus: ['Kusursuz kaçışta öfken %30 fazla dolar.', {}], pgyelbegen: ['Her 8. vuruşta üç baş birden ısırır, her biri %40 güçle.', { x: [['hit', 'any', 8, 'tri', 40]] }], pgatesdevi: ['Savaşa yarım öfkeyle girersin.', {}],
    pgelci: ['Kusursuz kaçış canının %8 kadarını doldurur.', {}], pgbuzcan: ['Kusursuz kaçış 1,4 saniye dondurur. Yolda kıl payı kaçış 5 can verir.', { e: { donan: 1.4 } }], pgkumcin: ['Her 6. atışta hortum %90 güçle vurur.', { x: [['hit', 'any', 6, 'stone', 90]] }],
    pggolge: ['Savaşta ilk darbeyi savarsın.', { e: { itme: 1 } }], pgkokboz: ['Kusursuz kaçış öfkeni 10 doldurur, canın doluyken %10 fazla vurursun.', { m: ['full', 10], x: [['perfect', 'any', 1, 'rage', 10]] }],
    // the great ones of the first line do in the fight what they do on the road
    kilic2: ['Her 5. vuruş şeridinde 25 m yakar, savaşta %70 güçle patlar.', { x: [['hit', 'any', 5, 'fire', 70]] }], hancer2: ['Her 4. vuruş şeridinde 15 m deler, savaşta %40 güçle.', { x: [['hit', 'any', 4, 'dark', 40]] }],
    balyoz2: ['Her 4. vuruş 1 saniye ağır çekim, savaşta düşmanı 0,8 saniye dondurur.', { x: [['hit', 'any', 4, 'cold', 0.8]] }], arbalet2: ['Her 4. atış üç şeritte 25 m yakar, savaşta %50 güçle patlar.', { x: [['hit', 'any', 4, 'fire', 50]] }],
    tirpan2: ['Her 3. vuruş üç şeritte 15 m biçer, savaşta %35 güçle.', { x: [['hit', 'any', 3, 'dark', 35]] }], balyoz3: ['Her 8. vuruşta göktaşı: üç şerit 20 m, savaşta %160 güç.', { x: [['hit', 'any', 8, 'fire', 160]] }],
    sapan3: ['Her 6. atış üç şeritte 20 m ezer, savaşta %110 güçle.', { x: [['hit', 'any', 6, 'fire', 110]] }], arbalet3: ['Her 3. atış üç şeritte 30 m şimşek, savaşta %50 güçle.', { x: [['hit', 'any', 3, 'bolt', 50]] }],
    kamci3: ['Her 4. vuruş en yakın 4 parçaya sıçrar, savaşta %60 güçle şimşek.', { x: [['hit', 'any', 4, 'bolt', 60]] }], kilic3: ['Hızlıyken her 2. vuruş üç şeritte 30 m keser, savaşta her 6. vuruş %110 güçle.', { x: [['hit', 'any', 6, 'bolt', 110]] }]
  };
  for (const id in F) if (PW[id]) Object.assign(PW[id], { d: F[id][0] }, F[id][1]);
}
// ---- the pictures lie on sheets of their own
E48.n.forEach((n, i) => { EX45[n] = 1000 + i; }); Object.assign(PEL45, PEL48);
function esSheet(s, b) { const k = b ? 'b' + s : s; let i = ES45[k]; if (!i) { i = ES45[k] = new Image(); i.src = 'data:image/webp;base64,' + (b ? E48 : E45)[s][1]; } return i.complete && i.naturalWidth ? i : null; }
setTimeout(() => { for (const s of [72, 96, 144]) esSheet(s, 1); }, 900);
// ---- the powers at work
const PX48 = { n: {}, t: {}, q: [] };
const cnd48 = (c) => (c === 'any' ? true : c === 'full' ? FH.hp > FH.max * 0.9 : c === 'low' ? FB.hp < FB.max * 0.3 : c === 'cold' ? cold48() : c === 'burn' ? burn48() : c === 'pois' ? pois48() > 0 : c === 'both' ? cold48() && burn48() : c === 'brk' ? FB.brk > 0 : false);
const PXC = { fire: '#ffb05a', ice: '#bfeaff', poison: '#b8e878', dark: '#c79aff', stone: '#ffe0a8' };
function pwOn() { const on = GFT.S && GFT.S.on, L = []; if (on) for (const s in on) { const P = PW[on[s].id]; if (P && (P.x || P.m)) L.push([on[s].b || on[s].id, P]); } return L; }
function pwAct(k, v) {
  const B = FB, h = FH; if (k === 'heal') { const n = Math.round(h.max * v / 100); h.hp = Math.min(h.max, h.hp + n); fgNum(h.x, 2.2, h.z, '+' + n, '#8fe07a', 0.85); fxSpark(h.x, 1, h.z, 6, 0xffffff, 0x8fe07a, 4, 0.12); return; }
  if (k === 'rage') { h.rage = Math.min(100, h.rage + v); return; } if (k === 'inv') { h.inv = Math.max(h.inv, v); fxBoom(h.x, h.z, 1, 'dark', 0.4); return; } if (B.hp <= 0) return;
  if (k === 'burn') setBurn48(1); else if (k === 'pois') setPois48(1); else if (k === 'cold') setCold48(v); else if (k === 'stg') { if (B.brk <= 0 && !B.noStg) { B.stg += v * 1; fxSpark(B.x, 1.4, B.z, 8, 0xffffff, 0xffe08a, 7, 0.14); } }
  else if (k === 'bolt') bolt48(v / 100); else if (k === 'tri') for (let i = 0; i < 3; i++) PX48.q.push([0.08 + 0.13 * i, 'bolt', v, i]);
  else { fxBoom(B.x + rnd(-0.4, 0.4), B.z + rnd(-0.4, 0.4), 1.3 + Math.min(1.4, v / 130), k, 0.55); fgChip(h.S.atk * v / 100, PXC[k]); sfx('thud'); fgShake(2 + v / 50); }
}
function pwFire(on) { for (const [id, P] of pwOn()) (P.x || []).forEach((x, i) => { if (x[0] !== on || !cnd48(x[1])) return; const k = id + i; if (on === 'hit') { PX48.n[k] = (PX48.n[k] || 0) + 1; if (PX48.n[k] % x[2]) return; } else { if (PX48.t[k] > 0) return; PX48.t[k] = x[2]; } pwAct(x[3], x[4]); }); }
function pwTick48(dt) { for (const k in PX48.t) if (PX48.t[k] > 0) PX48.t[k] -= dt; for (let i = PX48.q.length - 1; i >= 0; i--) { const q = PX48.q[i]; if ((q[0] -= dt) > 0) continue; PX48.q.splice(i, 1); if (FB.hp > 0) { const a = q[3] * 2.1; fxBoom(FB.x + Math.sin(a) * 0.9, FB.z + Math.cos(a) * 0.9, 1.3, 'star', 0.5); fgChip(FH.S.atk * q[2] / 100, '#fff0b0'); sfx('crack'); } } }
const pwMul48 = () => { let k = 0; for (const [, P] of pwOn()) if (P.m && cnd48(P.m[0])) k += P.m[1]; return 1 + k / 100; };
// on the road: every n-th blow
const _strike__v48 = strike;
strike = function () { if (!_strike__v48()) return false; for (const id of EQS.pw || []) { const P = PW[id]; if (P && P.r && PWR.sn % P.r[0] === 0) { pwBreak(P.r[1] === 3 ? ALL3 : [PL.lane], -0.3, P.r[2], P.n); addShake(2); } } return true; };
