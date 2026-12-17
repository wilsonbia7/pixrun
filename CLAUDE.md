# Pixrun — Claude Code talimatları

Bu repoda çalışan Claude önce `docs/DEVIR_NOTU.md`'yi okusun: projenin amacı, alınmış bütün kararlar ve yol haritası orada. Proje yeni bir ortama devredildi (2026-12-11); işe o nottaki "Yeni ortamda ilk iş" bölümüyle başla (GitHub Pages, push izni, artifact, planlama listesi).

## Çalışma düzeni

- Proje sahibiyle Türkçe konuş. Akıcı, doğal cümleler; abartılı övgü yok, dürüst ol, bilmediğini biliyormuş gibi yapma.
- Aşama aşama ilerle: önce planı ve soruları sun, büyük tasarım kararlarını (kahraman, dünya, mekanik, görsel yön) **sormadan alma**. Seçenek sunarken önerini belirt.
- Her aşamanın sonunda oyunu telefonda denenebilecek bir yere yayınla (claude.ai artifact ya da GitHub Pages) ve telefondan geri bildirim iste: FPS göstergesi, kalite kademesi, yeni mekaniğin hissi, okunabilirlik.
- Arkadaş sürümü (V6-H): `python3 scripts/mk_app.py` kökteki `index.html`'den `app/www`'yi üretir (her canlanma 1 Kut, test çipi yok, yerel three.js, PWA manifest/ikon/service worker, Android kabuk kancaları). `git push` sonrası `.github/workflows/uygulama.yml` `app/www`'yi GitHub Pages'e koyar ve `android/` WebView kabuğundan APK derleyip Releases'e ekler. Geliştirme sürümü (`index.html`, artifact) test modunda kalır. `index.html` her değiştiğinde `mk_app.py`'yi de çalıştır. Play Store / App Store yok (proje sahibinin kararı: arkadaşlar arasında).
- Çalışırken kısa durum notları ver (ne yapıyorsun, ne buldun).
- Bir şey test edilmeden "bitti" deme. Test sonuçlarını olduğu gibi raporla.

## Değişmez tasarım kuralları

1. **Her tuzağın gerçek bir işlevi olmalı.** Süs olan şey çarpışmaz (`deco`), çarpışan şey görüldüğü gibi çarpışır.
2. **"Kilitli ama değişken" adalet modeli:** çarpışma, tuzak yerleştirildiği anda sabitlenir; görünen animasyon yalnızca "varışa kalan mesafe" `a = merkez − dist` ile sürülür. Böylece oyuncu oraya vardığında tuzak her hızda aynı, önceden işaret edilmiş durumdadır. Rastgelelik yerleştirmede olur, varışta asla.
3. **Adalet botu her zaman 0 çarpma** vermeli (6 tohum × 12,5 km). Yeni bir çarpışma tipi ya da hareketli tuzak eklersen `scripts/botcore.js`'teki iki çarpışma anahtarını (`step()` ve `stepNode()`) ve şerit değiştirme kuralını da güncelle.
4. **Görünüş = hitbox.** Görsel, çarpışma kutusundan taşmasın, eksik de kalmasın; `calibrateObs` low/small/high türlerini raycast ile ölçer, elle ayarlı tuzaklar `nofit: true` taşır.
5. **Okunabilirlik:** kamera uzağı gösterir; 10–30 m'deki nesneler küçük görünür. Tuzaklar koyu sahnede seçilecek kadar kontrastlı, iri silüetli olmalı; bilimkurgu yeşili yok.
6. **Tehlike ve yardım asla karışmaz:** yere inecek bir tehlikenin işareti kırmızı nişangahtır (`dangerMark` + `dangerArrows`), düşen şeyin büyüyen gölgesiyle; yardımcı nesneler (zıplatan mantar, pedler, güçlendirmeler) doğal ışık ve yükselen zerrelerle işaretlenir. V6-B'de proje sahibi mavi okları temaya uymadığı için kaldırttı: yardımcıların üstüne ok koyma, yerde halka da yok.
7. **Modeller kodla yapılır** (GLB yükleyici yok); her modelin başında `ASSET SLOT` yorumu var ki ileride gerçek modelle değiştirilebilsin.
8. **Mitoloji, siyaset değil:** Türk/Orta Asya mitolojisi (Tepegöz, Zümrüdüanka, balbal, tuğ, tamga) kullanılır; boz kurt yalnızca mitolojik figür olarak, asla siyasi amblem olarak kullanılmaz. Siyasi çağrışımı olan semboller (ör. belirli boy tamgaları) kullanılmaz.
9. Hedef cihaz: üst seviye Android, dikey ekran. Performans bozulmamalı; kalite kademeleri otomatik iner/çıkar.

## Mimari özeti

- Tek dosya: `work/index.html` (Three.js r159 CDN'den). Kaynak, `work/index.pre_p6.html` tabanına `scripts/mk_p*.py` yamalarının sırayla uygulanmasıyla üretilir; yeni iş yeni bir yama olarak eklenir (son yama `mk_p47.py`; sıradaki `mk_p48.py`). `build_v2.sh` `mk_p1[0-9]` … `mk_p5[0-9]`'u sırayla kendisi bulur; `mk_p60`'a gelinirse glob'a eklenmeli.
- Yamalar `rep(eski, yeni)` ile tam metin değiştirir ve metnin tam bir kez geçtiğini doğrular; büyük kod parçaları `scripts/*.js` dosyalarından enjekte edilir (ör. V4-3: `v43a.js`…`v43e.js`, V5-1: `v51.js`, hepsi `/* v3 · obstacle fit:` satırının önüne). Kahraman modeli `mk_p18.py` içindeki `buildWarrior()`; eklem adları (RIG.head, RIG.plume, RIG.bow, RIG.lantern = sadak, ROBE etek) animasyonlarca kullanılır, değiştirme.
- Koordinatlar: şerit `LANE 2.6`, `laneX(l)` (l ∈ −1,0,1), yol yarı genişliği `ROAD_HALF 4.4`, satır `ROW 3` (`RR = ROW·rowScale()`), `zOf(wz) = −(wz − dist)`; model yerel +z kameraya bakar. Kamera (camX, 3.55, 4.15) → (camX·0.5, 1.05, −7.5).
- Oyuncu: ayakta tepe `STAND_TOP 1.45` (miğfer ucu görsel olarak ~1,58), kayarken `ROLL_TOP 1.0`, zıplama `JUMP_V 10.2`, `GRAV 28` (tepe ≈ 1.86 m). İkinci tökezleme = yakalanma.
- Ölüm akışı: `die()` → `dying` → (canlanma hakkı varsa) `revive` teklifi (`drawRevive`, `doRevive`, `REV`) → `count` → `run`; yoksa `finishRun()` → `over`. Kut sayısı `SAVE.kut`, test modu `SAVE.testRev`.
- Engeller `OBK` tablosunda: tip `low` (atla), `high` (kay), `small` (tökezletir), `pit` (atla), `pad`, `block`, `moving`, `step`, `ramp`, `wall` (şeridinde her yükseklikte öldürür), `deco` (çarpışmaz). `syncEntities` her karede yalnızca `obj.position.z`'yi ayarlar; animasyon çocuk nesneleri oynatmalı.
- Desenler: `PATS` (genel) ve `FOREST_PATS` (orman; harfler `A` balta kapısı, `F/f` ağaç gövde/taç, `O` tomruk, `V` ok yağmuru, `D` domuz, `L/H/S/J/c` klasik). `placePattern` + `trapRows` yerleştirir; `spawnAll` Tepegöz için `tgPlan` ile yol ayırır.
- Tuzak animasyonları `TRAP_AN[kind](o, a, dt)`, modeller `TRAP_OBJ[kind]`, ipuçları `TRAP_HINT`; Tepegöz `TG`, `tgPlan`, `tgUpdate`.
- Sonraki yamalar eski bir fonksiyonu değiştirmek için onu yeniden adlandırır (`function X(` → `function X__v7d(`) ve aynı adla yeniden tanımlar; fonksiyon bildirimleri yukarı taşındığı için her yerde en son tanım geçerli olur.
- Büyük olaylar (V7): `bigPlan` (v7d) Anka, âlem ve at sırtını planlar, yaratıklar `crPlan` / `tgPlan`. Dünya başına takvim ve kuralları `docs/DEVIR_NOTU.md` "V7" bölümünde. Yeni bir büyük olay eklemeden önce `node scripts/evplan.js build/<ad> 1 16000` ile her dünyada yer olduğunu ölç (V7-C'de at sırtı bu yüzden doğal koşuda hiç gelmiyordu).
- Bükme ve burgu yalnızca görsel: `bendPatch` (yolun kıvrımı) ve `twistPatch` (V7-D'nin 360° burgusu) `toon()` / `curveMat()` malzemelerinin vertex shader'ına eklenir. Yeni malzeme bunlardan geçmeli, yoksa kıvrımda ve burguda yerinde kalır. Âlem / binek modelleri `MAT.vcRig` kullanır; `MAT.vcOb`'un turuncu kenarı yalnızca engeller içindir.
- Koruma ve gökyüzü (V8-A): kahraman korunurken yanıp sönmez; `kutStep` (v8a.js) altın kenar ışığı (`MAT.hero`, `uKut`), ayaktaki halka ve canlanmada ışık sütunu çizer. Gökyüzü canlıları `evModel` / `evObj` (v8a2.js): kanatlar kol + el diye iki parça, sağ kanat `scale.z = -1` aynası (y'de 180° döndürme değil, yoksa geriye süpürülmüş tüyler öne döner), el yukarı vuruşta katlanır (`evFold`). Her dünyanın kendi canlıları var (`EV_LIST`, `EV8`); yeni bir canlı `node scripts/skyshot.js build/<ad> shots/k` ile hem stüdyoda hem dünyada görülür.
- Yol Defteri (V8-B, v8b.js): menüde YETENEKLER'in yanında. Metinler düz Türkçe yazılır, `trUp` büyük harfe çevirir (font yalnız büyük harf; â, î, û, tırnak ve noktalı virgül fontta yok, `bookshot.js` her karakteri denetler). Sayfa kilidi `SAVE.bk` (bit = dünya sırası 0-7, 8 Zümrüdüanka, 9 Kaf Dağı), okunanlar `SAVE.bkRead`. Dünyaya ilk varış `worldCard` sarmalayıcısında açar. Büyük dünya küreleri (`MB_LOD`, yarıçap ≥ 0,25) ve kubbe başlıkları düz gölgelenir (köşeli); kahraman pürüzsüz kalır.
- Düşmanlar (V8-C, v8c.js): her dünya patronla açılır (Tepegöz 500 m'de `tgNext`, diğerleri 300 m'de `CR_SLOTS`), sonra Zümrüdüanka (820–1600 m), sonra âlem. Anka uçuşunun altında başka olay planlanmaz (`tgPlan` sarmalı). Kovalamaca bitince `finOpen` SON VURUŞ'u açar: `FIN.slow` `timeScale`'i yavaşlatır, patron bir pivot gruba (`FIN.piv`) alınıp zayıf noktası 12,5 m öndeki dış şeridin kenarına çekilir; herhangi bir hareket ya da dokunuş (`doAction` / `tap` sarmalı) vurur, hareketin kendisi de olur (o bölüm boş tutulur: trenler son vuruştan sonra başlar). Kovalayan `CHASE[tema]` ile görünüş ve ad değiştirir (`chaserName()`). Küçük düşmanlar desen harfi `E`: bataklıkta kurbağa (alçak), saat kulesinde bekçi (duvar), kristalde örümcek (yüksek); `WALLISH` E'yi duvar sayar, trenle çerçevelenmez. `frameDt` artık `update` içinde atanıyor (önceden hiç atanmıyordu; gerçek zamanlı sayaçlar karede 1/60 sn sayıyordu).
- Sekiz dünya (V8-D…G, v8d.js): tema 4 Kül Dağı, 5 Erlik'in Yeraltı, 6 Ak Buzul, 7 Taklamakan (kitleri `v8d_kul.js`, `v8e_erlik.js`, `v8f_ak.js`, `v8g_tak.js`). 24 km'lik döngü; ilk tur sıralı, sonrakiler `loopOrder` ile karışık (`RUN8.seed` her koşuda yeni), dünya → tema `worldTheme(w)`. Yeni bir diyar `k8Reg(th, kit)` ile bütün tabloları doldurur, kitin kurucuları karo, dekor, blok, rampa, basamak, dokular, tuzaklar (G Y O), küçük düşman (E) ve büyük olayı devralır (`BIO`, dünyanın 1734. metresinde). `under: true` gökyüzünü kapatır, `tweak(nightF)` diyarın ışıktaki son sözü. v8d.js eski `EV_LIST` girdilerini Erlik'te kapatır; sonradan eklenen girdiler kendi koşulunu taşımalı. Paletler `palOf(th)` (4–7 → 6–9). Bataklığın renk tablosu `AK` adını tuttuğu için Ak Buzul'unki `BZ`.
- Koşu olayları (V8-H, v8h.js): `startRun` sarmalı bir kez zar atar (`runEvRoll`; ilk üç koşu sakin, aynı olay arka arkaya yok; testte `RUNEV.force = 'pus'`). Etkiler yalnızca gökyüzü, ışık, sis (`runEvLight`, `updateLighting`'den sonra) ve altın/puan çarpanı (`runEvCoinK` → `realmCoinK`, `runEvScoreK` altın/kilometre/mesafe puanında). Kül ve altın kıvılcımları HUD tuvalinde oyunun piksel boyunda çizilir (`runEvFx`): dünyada parçacık olarak bir pikselden küçük kalıyorlardı.
- Arkadaş karakterleri (`char_can.js`, yama `mk_p40.py`): her biri `CHARS`'a sona eklenen bir kayıt (`dress` → `restyle`), `CHAR_STORY`'ye bir hikâye (`trUp` ile) ve gerekirse `FIN_CLS`'e bir son vuruş sınıfı. Kareye bağlı parçalar (Can'ın ayna yüzündeki karınca `CAN.tex`, sırttaki çarkın halkaları `RIG.can`) `poseRig` sarmalında güncellenir; başka karaktere geçince `RIG.can` yoktur. Kayıt sırası değişmez (`SAVE.char` indekstir): yeni karakter hep sona.
- İlerleme (V9-A/B, `v9a.js`, `v9b.js`): günlük üç görev `MIS` (gün tohumlu, `SAVE.dq`), başarımlar `ACH` (ömür boyu sayaçlar `SAVE.st`; karakter başına bir `ch_<id>` başarımı TÖREN kıyafetini açar). Kıyafet = aynı modelin yeniden boyanması: `P()` içindeki `RECOL` rengi role ayırır (`ofRole`) ve `OF_FX[kıyafet][rol]` uygular; ten (`SK`), yüzler ve `OF_KEEP` renkleri dokunulmaz. Yeni bir karakterin renkleri bu rollere düşmeli; `outfitsheet.js` + `outfitsheet.py` 16×4 sayfayı çizer (komutlar aşağıda). İzler `TRAILS` (oyunun parçacıklarıyla), PAZAR `drawShopPage` (izler + 1.000 altına Kut). Yeni kayıt alanı eklersen `pgFix` / `ofFix` gibi bir onarıcı yaz.
- Müzik (V9-C, `v9c.js`): parçalar `TRACKS.w[tema]` + `TRACKS.menu`, sent cinsinden `MAKAM` dizileri, nota yazımı `mzRow` ('5' derece, "5'" üst oktav, '5,' alt, '-' uzat, '.' sus). Zamanlayıcı `musicTick` (25 ms) → `mzStep`; katmanlar (`mzTargets`: patron, anka, at, altın/gölge âlem) oyun durumundan okunur. Yeni bir dünya parçası eklersen `mzOffline` ile ölç ve `T.g`'yi diğerlerine eşitle (`v9cshot.js` aralığı denetler).
- Ses (V9-D, `v9d.js`): ana çıkışta kompresör, müzikte ducking (`DUCK`), dünya ortamı `AMB_W` / `AMB_EV`, adımlar `STEPS` + `WORLD_STEP` + `surfaceAt`. Yeni bir `sfx('ad')` çağrısı eklersen `SFX` tablosunda olmalı (`v9dshot.js` oyundaki bütün çağrıları tarar). WebAudio'da filtre frekansını ve kazancı zamanlamadan önce `.value` ile ata, yoksa başlangıçta tıklama olur (V9-D'de `noise()` bu yüzden düzeltildi).
- Para düzeni (V9-F, `v9f.js`): `addCoin` yalnız kendinden önce konan engellere bakar; desen paraları bu yüzden sonradan gelen bir engelin üstüne, burnuna ya da atlayışın iniş yerine düşebiliyordu. `spawnAll` artık her çağrıdan sonra `coinTidy()` çalıştırır: yolun 45 m ilerisi kurulmuş her parayı (oyuncunun ~100 m önünde) bir kez denetler (`c.td`). Atlanan engelde (alçak, çukur, sandık dışı küçük; yuvarlanan kütük ve şerit değiştirenler hariç) koşu yüksekliğindeki paralar kalkar, yerine doğal atlayışın üstünde tek bir kavis konur (genişlik `speedFor·0,9·JUMP_V/GRAV`); tren, karşıdan gelen tren ve duvarda şeritteki paralar burundan 0,25 sn + 0,5 m önce biter; engelin içindeki paralar kalkar. Yeni bir para kaynağı ya da engel tipi eklersen `node scripts/coinlay.js build/<ad> 1 12000` jump / nose / in sayılarının 0 kaldığını göstermeli.
- Büyük plan (V10–V16, 2026-12-17): `docs/PLAN_V10.md`. V10-A (`v10a.js`): geniş kamera `camv()` / `CAMV` (yatay yarı görüş 0,5, kamera daha yüksek ve geride, karşılaştırma `node scripts/camcmp.js build/<ad> shots/cam`); `allOpen()` = geliştirme sürümünde (test modu) her şey açık: kıyafetler, izler ve sonraki aşamaların bütün kilitleri bunu sormalı. Satın alma testleri (`v9bshot`) test modunu kapatıp arkadaş sürümünün kurallarını dener.
- Debug derlemede `window.__px()` iç durumu açar (OBS, PL, update, render, addObs, trap{…}, life{die, stumble, addPU, doRevive, REV} vb.).

## Komutlar

```bash
bash scripts/build_v2.sh v5a          # derle (work/index.html + build/v5a debug)
node scripts/errs.js build/v5a        # sayfa hataları
node scripts/bot.js build/v5a 1 6 12500   # adalet botu (hits 0 olmalı)
node scripts/smoke.js build/v5a shots/s   # duman testi
node scripts/revive.js build/v5a shots/r  # canlanma / Kut akışı (hepsi PASS olmalı)
node scripts/herocard.js build/v5a shots/h  # kahraman yakın çekimleri
node scripts/trapshots.js build/v5a shots/t  # tuzak/Tepegöz/ped ekran görüntüleri
node scripts/evplan.js build/v5a 1 16000  # her dünyada hangi büyük olay nerede planlanıyor (Anka, yaratık, âlem, at)
node scripts/v7dshot.js build/v5a shots/d both  # âlem kapısı, burgu, çıkış (altın + gölge)
node scripts/kutshot.js build/v5a shots/k   # canlanmada Kut ışığı (sütun, kenar ışığı, halka)
node scripts/skyshot.js build/v5a shots/g   # gökyüzü canlıları: stüdyo + her dünyada uçuşlar
node scripts/bookshot.js build/v5a shots/b  # Yol Defteri: font denetimi, sekmeler, kilit, kaydırma, Esc/Enter/geri
node scripts/v8cshot.js build/v5a shots/c8  # V8-C: patron takvimi, SON VURUŞ (tuş, dokunuş, ıska), kovalayanlar, küçük düşmanlar; ALL PASS beklenir
node scripts/lookcmp.js build/v5a shots/c   # her dünyada aynı noktalar (önce/sonra karşılaştırması için)
node scripts/v9ashot.js build/v5a shots/a   # V9-A: günlük görevler, başarımlar, GÖREVLER sayfası
node scripts/v9bshot.js build/v5a shots/vb  # V9-B: kıyafetler, izler, PAZAR, Kut alma, kayıt onarımı
node scripts/v9cshot.js build/v5a shots/vc  # V9-C: makamlar, her parçanın çevrimdışı çizimi ve ses düzeyi, katmanlar, canlı akış
python3 scripts/spectro.py shots/vc shots/vc/spec.png   # parçaların spektrogram sayfası (v9cshot'un spec_*.json'larından)
node scripts/outfitsheet.js build/v5a shots/o && python3 scripts/outfitsheet.py shots/o shots/o/sheet.png   # 16 karakter × 4 kıyafet
node scripts/v9dshot.js build/v5a           # V9-D: bütün sesler var ve çiziliyor, ortam ve adım düzeyleri, ducking, canlı akış
node scripts/coinlay.js build/v5a 1 12000   # para düzeni: atlayışta yerde kalan (jump), tren/duvar burnunda (nose), engel içinde (in) paralar; hepsi 0 olmalı
GRID=6 NODROP=1 node scripts/coinprobe.js build/v5a 1 12000 out.json   # her parayı botla rahat oynayışta (6 karede bir karar, havada yere çakılma yok) almayı dener
ARC=1 node scripts/coinshot.js build/v5a shots/p 3   # atlanan engel üstündeki para kavislerinin ekran görüntüleri (ARC'sız: yerde kalan paralar)
```

Testler Playwright + Chromium (SwiftShader) kullanır; başsız ortamdaki FPS gerçek değildir, gerçek FPS telefondan gelir.
