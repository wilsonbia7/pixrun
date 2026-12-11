# Pixrun devir notu

Bu not, projeyi kendi Claude Code ortamından devralacak kişi için yazıldı. Ne yapmak istediğimizi, şimdiye kadar hangi kararları neden verdiğimizi, nelere özellikle dikkat ettiğimizi ve sırada ne olduğunu anlatıyor. Kod tarafının özeti `CLAUDE.md`'de, çalıştırma ve test komutları `README.md`'de.

## Ne yapıyoruz

Pixrun, telefonda dikey oynanan 3D piksel-art bir sonsuz koşu oyunu. Subway Surfers'ın akıcılığını ve vagon üstünde koşma hissini, Dead Cells / Journey havasında karanlık ve dramatik bir dünyayla birleştirmek istiyoruz. Kahraman maskeli bir Kıpçak (Kuman) savaşçısı (yaya koşuyor; at sırtı bölümleri planlı). Dünyalar Türk ve Orta Asya mitolojisinden besleniyor: Tepegöz, Zümrüdüanka, balbal taşları, tuğlar, tamgalar. Amaç sıradan bir koşu oyunu değil; her birkaç yüz metrede "vay" dedirten bir olay, her tuzakta gerçekten düşünülmüş bir tasarım.

Teknik olarak oyun tek bir HTML dosyası (Three.js r159), bütün modeller kodla çiziliyor, gerçek bir piksel render hattı var (düşük iç çözünürlük, keskin büyütme, dünya paletleri, Bayer dithering, 1 px kontur, piksel bloom). Hedef cihaz üst seviye Android. APK en sonda Capacitor ile yapılacak.

## Görsel ve oyun yönü (verilmiş kararlar)

- **Kahraman (V5-1):** maskeli Kıpçak savaşçısı; proje sahibinin gönderdiği iki referans görsele ve Kıpçak/Kuman teçhizatı araştırmasına göre: yaldızlı alın bantlı, perçinli, uzun konik çelik miğfer ve tepesindeki kırmızı at kılı tuğ; bıyıklı gümüş yüz maskesi (yüz hiç görünmez); miğferden omuzlara inen zincir zırh (aventail); çelik lamel zırh (küçük plakalar, aralarında deri bağcık sıraları); katmanlı lamel omuzluklar; çelik kolluklar; altında hardal/turuncu kaftan, kemerden dize yırtmaçlı etek; bronz plakalı kemer; sol kalçada kavisli kılıç, sağ kalçada sadak, sırtta kompozit yay; koyu şalvar, uzun deri çizme. Yay ve kılıç şimdilik süs; ok atma mekaniği **istenmedi**. (Önceki Hun okçusu V4-2 idi; yerini bu aldı.)
- **Atmosfer:** her dünyada dramatik ışık; koyu arka plan, doygun ışık kaynakları, sıcak ışık / soğuk gölge. Atmosfer şu hâliyle çok beğenildi, bozulmamalı.
- **Dünyalar (karanlık fantastik set):** 1) Harabe Ormanı, 2) Zehirli Bataklık, 3) Saat Kulesi Harabeleri, 4) Kristal Çekirdek (Nebula ile kristal kanyonun birleşimi). Her dünya 3 km; dünyalar arası ~300 m yumuşak karışım, bir geçiş yapısı ve dünya başlık kartı. V6-D'den beri dördü de yeni tarzda; her birinin kendi engelleri, tuzakları, yolu, gökyüzü ve (V6-F'den beri) yaratıkları var.
- **Orman zemin bölgeleri:** taş yol, tahta köprü, dere geçidi, harabe zemin; her bölgenin kendi tehlikesi var (kırık köprü tahtası, derin su çukuru, dönen dikenli merdane, harabe duvarları, çöken köprü şeridi).
- **Çatı oyunu:** Subway Surfers tarzı uzun vagon/blok dizileri, rampalar, çatıdan çatıya atlama, kenara tutunup tırmanma.
- **Güçlendirmeler:** 4 tane, yaklaşık 45–60 saniyede bir, bir sıra torbasından (V6-B: hepsi düzenli gelir, her dünyada): Mıknatıs Taşı, Kalkan, Ak Güvercinler (jetpack'in yerine; iki beyaz güvercin kahramanı omuzlarından tutup kaldırır), Kartal Tüyü (süper zıplama). 2x ve hayalet kaldırıldı (kodda ağırlıkları 0). Zümrüdüanka uçuşu ayrı bir büyük olay olarak planlı.
- **Büyük olaylar (onaylandı):** 360° burgu yol, anlık dünya değişimi (gölge âlemine ya da altın gök rüyasına geçiş), Tepegöz kovalamacası, Zümrüdüanka'nın kahramanı taşıması + kısa at sırtı bölümleri. Tepegöz yapıldı; diğerleri sırada.
- **Görsel dil (V5-1, bir ölüm sebebiydi):** Tepegöz'ün kaya işareti ile zıplatan mantar birbirine çok benziyordu. Kural artık şu: **tehlike = kırmızı nişangah** (dış halka, merkeze kapanan dört ok ucu, kısa artı) ve düşen her şey için **büyüyen koyu gölge**; **yardım = doğal ışık ve yükselen zerreler** (V5-1'deki camgöbeği yukarı okları proje sahibi V6'da temaya uymadığı için kaldırttı; V6-G'de Kristal Çekirdek'in pedlerindeki ok desenleri de gitti), yerde halka asla yok.
- **Canlanma (V5-1):** ölünce kısa bir "CANLAN / BİTİR" teklifi çıkar (7 sn). Gerçek kural: her canlanma **1 Kut tılsımı** (hep 1, artmaz). Kut tılsımı yolda nadir çıkar (yaklaşık her 0,9–1,4 km'de bir güçlendirmenin yerine), kalıcı olarak birikir, HUD'da paranın yanında görünür. Canlanınca olduğun yerden devam edersin: Kut şok dalgası arkandaki 8 m ile önündeki 50 m'yi temizler, 3 saniyelik geri sayım ve 2,6 sn dokunulmazlık. **Oyun bitene kadar test modu açık: canlanma sınırsız ve bedava** (`SAVE.testRev`, varsayılan `true`; duraklat menüsündeki "CANLANMA: TEST/KUT" çipiyle Kut kuralı denenebilir). Oyun bitince varsayılan `false` yapılacak.
- **Tabelalar ve olaylar** saçma şakalar değil, daha derin bir hikâye taşımalı.
- Boz kurt yalnızca mitolojik figür olarak kullanılabilir, asla siyasi amblem olarak değil.

## Nelere dikkat ediyoruz (kalite çıtası)

1. **Her tuzağın gerçek bir işlevi olmalı.** "Engeller çok dandik, bazılarının işlevi yok, oyun çok sıradan" eleştirisi üzerine bütün orman tuzakları baştan yapıldı. Süs gibi duran ama işlevsiz, ya da işlevli ama özensiz çizilmiş hiçbir şey kalmamalı.
2. **Kilitli ama değişken:** tuzakların çarpışması yerleştirildiği anda sabit; görünen animasyon varışa kalan mesafeyle sürülüyor. Oyuncu oraya vardığında tuzak her hızda aynı, önceden işaret edilmiş durumda. Haksız ölüm yok.
3. **Adalet botu her zaman 0 çarpma** (6 tohum × 12,5 km). Bu, her tuzağın kaçınılabilir olduğunun kanıtı. Her aşamada çalıştırılıyor.
4. **Görüntü = hitbox.** Para ve engel kutuları görünenle uyuşmalı; üst üste binen nesne, dünyasına uymayan nesne olmamalı.
5. **Okunabilirlik:** kamera uzağı gösterdiği için tuzaklar iri silüetli ve koyu sahnede seçilecek kadar kontrastlı olmalı. Tehlike işaretleri kırmızı nişangah (amber tamgalar, parlayan gözler de sıcak tonda), yardımcılar camgöbeği yukarı ok; ikisi asla birbirine benzememeli. Bilimkurgu yeşili ışıklar kaldırıldı.
6. **Ani geçiş yok:** dünya değişimleri yumuşak, olaylar önceden haber verilmiş.
7. **Performans:** üst seviye Android'de akıcı; kalite kademeleri iki yönlü otomatik; arka planda oyun durur; sahne değişimlerinde shader derlemesi takılması olmaz (ön ısıtma var).

## Bugünkü durum (V6 bitti: A–G)

**Kökteki `index.html` = V6-G'nin doğrulanmış sürümü** (oynanabilir, adalet botu 6 tohumda 12,5 km 0 çarpma), `work/index.html` ile aynı. Aynı sürüm claude.ai artifact'ında da yayında; telefondan geri bildirim bekleniyor. `bash scripts/build_v2.sh <ad>` depodaki dosyalardan `work/index.html`'i birebir yeniden üretir (kontrol edildi). Ayrıntılı çalışma notları: `docs/V6_NOTES.md`.

**Proje sahibinin V6 isteği (aynen):**

> Oyun 120 fps olsun ama 60 yetersiz geldi gözüme. Karakter tasarımını detaylandır çok detaysız görünüyor. Pyundaki objeler(örneğin kristal vadisindeki bariyerler) bazı noktalarda bazı biyomlarda çok parlıyor veya görünmüyor. Genel olarak renk dengesini kontrol et ve gerekli dezenlemeleri yap. Pyunun temasına uymayacak animasyonlar tasarımlar yapma. Koşarken yerde beliren zıplama güçlendirmesinin üzerinde çıkan mavi oklar oyunun temasına uymuyor onları kaldır veya değiltir. Oyundaki koşu yollarının bi düzeni yok rasgele geçiyor gibi ayrıca biyonların birbirlerinden belirli farklılıkları olması gerekiyor fakat bariyerler bile aynı. Gerekli düzenlemeleri ve eklemeleri araştırıp yap. Oyundaki canavalar neredeyse hiç görünmüyor sadece tepegöz başta geliyor. Tepegözün tasarımı gğzel fakat detayları eksik. Detaylandırıp animasyonlarını iyileştir. Sağ sola geçerken havada takla atarken yerde takla atarken zıplama güçlendirmesi aldığımda uçma özelliğimaldığımda özel ve birbirinden farklı animasyonlar olsun. Her özellik için en az 4 farklı animasyon olsun. Göze tekrar ediyormuş gibi gelmesin. Güçlendirmelerin sıralaması çok kötü. Oyunda bazı güçlendirmelere artık denk gelmiyorum. Güçlendirmelerin animasyonları yetersiz. Animasyonları geliştir gerekiyorsa değiştir. Biyomlara özel tuzaklar koşu yolları yaratıklar olsun. Puanların sırasına üst üste binmemesine dikkat et. Karakter seçebilmek için ana menüye seçenek ekle. Objeler detaysız görünüyor gölgelendirmeler çıkıntılar girintiler her şeyi detaylıca işle. Koşu animasyonu çok sabit görünüyor koşu animasyonunu iyileştir. Jectpack i kaldır ve yerine bizi kaldırıp uçuran iki beyaz güvercin gelsin sağ ve sol omuzumuzdan tutup havaya kaldırsın uçuyormuş gibi. Oyundaki bu ve benzeri mantık ve tema hatalarını tespit edip oyuna uyumluları ile değiştir. Yolları düzene sok ve detaylandır. Tuzakları çeşitlendir. Tüm bunları eksiksiz ve atlamadan yap. Tek seferde yap.

İş yedi alt aşamaya bölündü:

| Aşama | Konu | Durum |
|---|---|---|
| V6-A | 120 fps (kare atlama kaldırıldı, oto kalite hedefi ekran hızına göre), yazıların üst üste binmemesi | bitti (`mk_p20.py`, `v6a.js`) |
| V6-B | güçlendirme sıra torbası (hepsi düzenli gelir), temaya uygun modeller, toplama/aktif animasyonları, jetpack yerine iki beyaz güvercin (omuzlardan tutup kaldırır), mavi oklar kaldırıldı (yardım dili artık doğal ışık ve yükselen zerreler) | bitti (`mk_p21.py`, `v6b.js`) |
| V6-C | daha detaylı kahraman, aynı iskelette 4 karakter + ana menüde karakter seçimi, canlı koşu döngüsü, her hareket için en az 4 animasyon çeşidi | bitti (`mk_p22.py`, `v6c.js`) |
| V6-D | dünyalar: Zehirli Bataklık (Kristal Kanyon'un yerine), Saat Kulesi Harabeleri (Ay Kolonisi'nin yerine), Kristal Çekirdek (Nebula + kanyonun kristalleri); her birinin kendi engelleri, blokları, hareketli blokları, rampaları, çukurları, yolu, zemini, dekoru, gökyüzü/ışığı/sisi, paleti; renk dengesi; gece parlak ışık havuzlarında siyah delik hatası (grade eğrisi) düzeltildi | bitti (`mk_p23.py`, `v6d_a..d.js`) |
| V6-E | parkur düzeni ve yoğunluk (bölümler, ritim, vagon dizileri) + biyoma özel tuzaklar | bitti (`mk_p24.py`, `v6e_a.js`, `v6e_b.js`) |
| V6-F | yaratıklar: Tepegöz detay + animasyon + daha sık; Evren ve Albastı (bataklık), Karakuş (saat kulesi), Yelbegen (kristal çekirdek) | bitti (`mk_p25.py`, `v6f_a.js`, `v6f_b.js`, `v6f_c.js`) |
| V6-G | tema/mantık denetimi, tam regresyon, doküman, yayın, telefondan geri bildirim | bitti (`mk_p26.py`, `v6g.js`); telefondan geri bildirim bekleniyor |

**V6-A…D testleri:** sayfa hatası yok; adalet botu tohum 1 ve 2'de 12,5 km 0 çarpma; ekran görüntüleriyle gündüz/gece kontrol edildi (`docs/ekran/v6d_dunyalar.png`).

### V6-E'de yapılanlar

- **Bölüm planlayıcı** (`v6e_a.js`): her dünya sabit bir bölüm dizisi: ısınma → ritim yolu → çatı/köprü hattı → tuzak geçidi → nefes → … → son düzlük → kapı (`SEC_PLANS`, `secAt(z)`). Her bölümün başında dünyanın kendi tabelası var, oyuncu bölüme girerken adı da ekranda kısa süre görünür (ör. "ZEHİRLİ GEÇİT", "KULE HATTI", "SAZLIK"); ipucu yazılarıyla çakışmaz.
- **Ritim ve vagonlar:** `genRhythm` her B satırda bir engel satırı koyar (B = 5/4/3), serbest şerit vuruş başına en fazla bir şerit kayar, paralar serbest şeridi gösterir. Yeni `genTrains` (Subway Surfers tarzı): iki şeritte vagon dizisi, açık şeritte iki vuruşta bir atla/kay engeli; yandaki vagon bir vuruş erken biter ve oyuncu her zaman bitişik şeride geçer. Bölüm motifleri: slalom, kapılar, engel atlama, karışık, vagonlar. Ritim parçaları arasında serbest şerit taşınır; ritimden sonra başka bir desen geliyorsa araya en az 0,75 s mesafe girer.
- **Tuzak geçitleri:** tuzak → vagon arası → tuzak düzeni; tuzağın kullanmadığı kenar şeride vagon çerçevesi. Çatı/köprü hatları %25 uzadı.
- **Orman zeminleri bölümlere bağlı:** çatı hattı köprüde, tuzak geçidi harabede, nefes derede; zemin başı/sonu parçaları yalnızca zemin gerçekten değişince.
- **Yeni tuzaklar** (`v6e_b.js`, hepsi "kilitli ama değişken"): bataklık çamur gayzeri, sallanan cadı kazanı, kıyıdan yuvarlanan sümüklü kütük, çürük tahta çökmesi; saat kulesi buhar çekici (2,3 m'lik kafa, inince şerit duvar gibi okunur), ızgara çubuklu pirinç sarkaç, yerde dönen yelkovan (atla) ve akrep (altından kay) — kalın, pirinç kenarlı, ışık çizgili; yandan yuvarlanan çift dişli, çatlak taş zemin; kristal çekirdekte kırılan kristal zemin. Desen harfleri: G, Y, O, W/w, X.
- **Ölçümler:** boş yol oranı %62–63 (V6-D %53), engeller arası ortanca süre ~0,6 s (V6-D 1,1 s), tekil engel km başına 35 (V6-D 26), vagon km başına 363–381 m (V6-D 550 m). `node scripts/density2.js build/<ad> 1 12000` bölüm türüne göre verir.
- **Testler:** sayfa hatası yok; adalet botu tohum 1–12, 12,5 km: **0 çarpma**. Ekran görüntüleri: `docs/ekran/v6e_tuzaklar.png`, `node scripts/v6eshots.js`, `node scripts/v6esec.js`.

Açık kalanlar: vagon metresi hâlâ V6-D'nin altında (tekil engeller ve ritim daha sık olduğu için bilerek bırakıldı; telefondan gelecek yoruma göre `genTrains` payı artırılabilir). Tepegöz kovalamacasının seyrekliği V6-F'de düzeldi.

### V6-F'de yapılanlar

- **Yaratık çerçevesi** (`v6f_b.js`): her dünyada iki karşılaşma (dünyanın 800. ve 1800. metresi). Yaratık arkada uyanır, adı ve çığlığıyla gelir, koşucuyu geçip yol kenarında yanında koşar; 5–6 saldırı yapar (aralar hıza bağlı, `U = max(15, hız)`, 3U), her saldırının parası var, kurtulunca 2000 × çarpan bonus. Bir sonraki dünya sınırına taşacak karşılaşma hiç başlamaz. Saldırılar standart hitbox türleriyle (duvar = şerit değiştir, alçak = zıpla, yüksek = kay), varışa kilitli; inecek yer kırmızı nişangahla işaretli; ipuçları satır başına bir kez.
- **Tepegöz** (`v6f_a.js`): yüz detayları, göz kapağı (kırpar), çene (kükrer), koyun postu, kemer, kolluk, çarık; yeni saldırı: yerden süpürdüğü ağaç (zıpla). Kaya, şok dalgası, yumruklar duruyor. Ormanda 800. ve 1800. metrede.
- **Evren** (bataklık, 800. m): dev yılan; ısırık (şerit değiştir), yol kabarır (zıpla), gövde kemeri (altından kay). Gece görünsün diye iri, parlak benekli, yola yakın.
- **Albastı** (bataklık, 1800. m): sis cadısı; pençe (şerit değiştir), yerde sürünen saçlar (zıpla), uzanan kollar (altından kay). Soluk cübbe, parlak saç telleri, etrafında dönen ruh ışıkları.
- **Karakuş** (saat kulesi, iki kez): pençe dalışı (şerit değiştir), şeride bırakılan bronz çan (zıpla), yerden süpüren kanat (altından kay).
- **Yelbegen** (kristal çekirdek, iki kez): yedi başlı dev; ateş başı bir şeridi yakar (şerit değiştir), buz başı yerden buz sırtı çıkarır (zıpla), alev jeti yolun üstünden geçer (altından kay).
- **Testler:** adalet botu 6 tohum × 12,5 km 0 çarpma; olay kaydıyla (scripts/botenc.js) sekiz karşılaşmanın sekizi de tetikleniyor. Ekran görüntüleri: `docs/ekran/v6f_yaratiklar.png`, `node scripts/v6fshots.js <derleme> <klasör> [ön ek]`.

### V6-G'de yapılanlar (tema/mantık denetimi)

- **Kristal Çekirdek'te kalan bilimkurgu izleri** temaya uygun karşılıklarıyla değişti (hitbox'lar aynı): halkalı gezegen → damarları parlayan çatlak kristal ay; enerji sandığı → bronz kuşaklı, tamgalı, kapağından kristal fışkıran taş sandık ("KRİSTAL SANDIK!"); lazer bariyeri → kristal saçak (sarkıtlar 1,2 m'ye iner: altından kay); lazer kapısı → bronz zincirlerin ucunda kristal sarkaçlar; metal menfez → yel kuyusu; yerçekimi rampası → kristal damarlı taş rampa; manyetik ped → Kut taşı; yaylı ped → kristal çiçeği; boru hattı → devrik sütun; gözcü robot küre → süzülen bekçi kristali; metal direkli lambalar → taş direk ve bronz fenerler; "GÖK GEÇİDİ" tabelası sarı-siyah uyarı şeritleri yerine bronz çerçeveli taş tablet. Pedlerde artık ok deseni yok.
- **Mantık:** Nebula'dan kalan "%18 fazladan kalkan" kuralı kaldırıldı (sıra torbası her dünyada karar verir); bitiş ekranında "JETON" yerine "ALTIN"; kristal çekirdeğin tabela yazıları ve üç yeni ipucu; test kısayolu `PIXRUN.jump` artık açılış başlık kartını kapatıyor (test görüntülerinde başka dünyada "BÖLGE 1 HARABE ORMANI" görünüyordu; gerçek oyunda numaralandırma doğruydu).
- **Yoğunluk (regresyonda bulundu):** sekiz yaratık karşılaşması 12 km'nin ~%40'ını kaplıyor ve saldırılarının arası bomboştu (her ~3 saniyede tek olay, en uzun boşluk 12 s; üstelik vagon avlularının yerine denk geliyorlardı). Artık iki saldırı arasında iki engel satırı var (her satırda bir şerit hep açık; ilk satır bir sonraki saldırının para dizisinin şeridine hiç girmez, yani paralar yolu gösterir), karşılaşmanın girişi karışık ritim, çıkışı vagon dizileriyle doluyor. Ölçüm (tohum 1): boş yol %79 → %70 (V6-E %62), olaylar arası p80 her bölümde 1,0–1,3 s, en uzun boşluk 4,6 s.
- **Repo:** `.gitignore`'daki `build/` kuralı `vendor/three/package/build/three.min.js`'i de dışarıda bırakıyordu (yeni klonda test derlemesi `FileNotFoundError` veriyordu); kural `/build/` oldu, Three.js r159 (MIT) yerel kopyası repoya eklendi.
- **Testler:** tam regresyon (sayfa hatası, adalet botu 6 tohum × 12,5 km, duman, ölüm döngüsü, canlanma, arayüz stresi, yoğunluk) aşağıdaki "Son test" satırında. Görüntüler: `docs/ekran/v6g_cekirdek.png`, `node scripts/v6gshots.js`, `node scripts/propiso.js`.

**Son test (V6-G, 2026-12-11):** son derlemede (v6g3) sayfa hatası yok; adalet botu tohum 1–6 × 12,5 km: **0 çarpma**; olay kaydıyla tohum 7 ve 8'de sekiz karşılaşmanın sekizi de tetikleniyor, 0 çarpma; yoğunluk (tohum 1): boş yol %70, olaylar arası p80 1,0–1,3 s. Bir önceki derlemede (v6g2; tek fark karşılaşma dolgusu) duman testi, ölüm/yeniden başlama döngüsü, canlanma testi (15/15 PASS) ve arayüz stresi geçti, adalet botu orada da 6 tohumda 0 çarpma verdi. Repodaki dosyalardan `work/index.html` birebir yeniden üretiliyor (kontrol edildi).

### Sonra

- **Telefondan geri bildirim:** 120 Hz ekranda FPS ve otomatik kalite kademesi, yoğunluk (vagon/engel sıklığı yeterli mi), yaratıkların okunabilirliği ve sıklığı, yeni animasyonların tekrar edip etmediği, karakter seçimi.
- Geri bildirime göre ince ayar (ör. `genTrains` payı, yaratık sıklığı, renk dengesi).
- Yol haritasındaki sıradaki büyük işler: Zümrüdüanka + at sırtı (V4-4), 360° burgu yol + anlık dünya değişimi (V4-5), ardından mağaza/görevler.
- En son: `SAVE.testRev` varsayılanı `false`, APK (Capacitor).
- Artifact: slug `e822a34b-388e-45d0-a4d5-f3c0e2bfbfa7`, herkese açık (yayınlarken `shared_live: "public"`, `artifact_title: "Pixrun"`); son yayın V6-G.

## Önceki durum (V5-1)

V4-3'te Harabe Ormanı'nın tuzakları ve Tepegöz kovalamacası tamamlandı. V5-1'de maskeli Kıpçak savaşçısı, test modu sınırsız canlanma, Kut tılsımı ve tehlike/yardım görsel ayrımı eklendi; telefonda denenmek üzere yayınlandı. Proje sahibinin telefondan gelen son eleştirileri: koşarken çok boş alan var (Subway Surfers'taki tren ve engel sıklığı isteniyor), güçlendirme ile tuzak ayırt edilemiyordu (V5-1'de çözüldü), Tepegöz gibi farklı özellikli birkaç yaratık daha isteniyor.

**Orman tuzakları** (hepsinin işlevi var):

- **Dev Balta Kapısı:** üç şeridin üstünde hilal baltalar sallanır; yaklaşınca bir ya da iki şeridin baltası zincirle yukarı çekilir, üstünde amber tamga yanar. Açık şeride geçmek zorunlu.
- **Devrilen Ağaç:** yol kenarındaki ağaç gıcırdar, yaprak döker, yola devrilir. Gövdenin üstünden atla, dalların kemer yaptığı şeritte altından kay.
- **Yuvarlanan Tomruklar:** yanlardan yola yuvarlanır.
- **Kazıklı Çukur:** dal ve yaprakla örtülü; yaklaşınca örtü çöker, kazıklar fırlar.
- **Gölge Pususu:** yol kenarındaki kaya sütunlarında duman pelerinli okçular; hedef şeritlerde turuncu halka yanar, alevli oklar oraya iner.
- **Yaban Domuzu:** şeridinden üstüne koşar; ileri seviyede son anda yan şeride kırabilir. Kaç ya da atla.
- **Taş Muhafızlar (harabe):** balbal heykelleri; gözleri ve göğüslerindeki işaret yanınca kızıl püsküllü mızraklarını göğüs hizasında çaprazlarlar. Altından kay.
- **Ayı Kapanı:** basarsan kapanır, tökezletir; ikinci tökezleme yakalanma demek.
- Statik engeller: çit, kağnı, tuğ kapısı, av ağı, bağlı tomruk demeti, eğer sandığı.

**Tepegöz kovalamacası:** her orman turunda iki kez (~1. ve ~2. km). Arkada uyanır ("TEPEGÖZ UYANDI!"), yolun kenarından koşucuyu geçip yanında koşar, omzunun üstünden bakar. Hedef halkası yanan şeritlere kaya fırlatır; sıçrayıp inince yol boyunca şok dalgası gelir (zıpla). Finalde kaldırıma diz çöküp iki yumruğunu kendine yakın iki şeride indirir; en uzak şerit kurtuluş yolu. Kurtulunca "TEPEGÖZ GERİDE KALDI!" ve +2000 puan.

**Test sonucu (V5-1):** sayfa hatası yok; adalet botu 6 tohumda 12,5 km sıfır çarpma; canlanma testi (`scripts/revive.js`: çarpma, çukura düşme, Gölge'ye yakalanma, test modu, Kut harcama, süre dolması, vazgeçme, yolda Kut toplama) geçiyor; ölüm/yeniden başlama döngüsü doğru; derleme repodaki dosyalardan birebir yeniden üretilebiliyor.

**Bilinen eksikler:**
- İlk Tepegöz kovalamacası ormanın gece saatine denk geliyor; dev orada çoğunlukla parlayan tek gözlü bir siluet.
- Okçular yol kenarında küçük kalıyor; asıl uyarıyı halkalar ve alevli oklar veriyor.
- Çift dokunuşla hızlanırken devrilmiş ağacın içinden geçilince ağacın görüntüsü yerinde kalıyor (çarpışma doğru, yalnızca görsel).
- Kanyondaki sarkaç hâlâ işlevsiz bir süs; o dünya yeniden yapılınca düzelecek.
- Diğer üç dünya eski tarzda ve eski engellerle.
- Yuvarlanmanın en tepe iki karesinde sadak ya da miğfer 1–5 cm yüksek engelin alt çizgisine (1,1 m) değiyor; görsel, çarpışma doğru.
- Nebula'nın kendi pedleri (springpad, gravvent…) henüz yeni yardım diline geçirilmedi; o dünya yeniden yapılırken geçirilecek.

## Yol haritası (V5-1'de yazıldı; 1, 2 ve 6. maddeler V6'da yapıldı)

1. **V5-2 yoğunluk:** Subway Surfers seviyesinde tren ve engel sıklığı. Boş alanı ölç, desen aralıklarını, tren/avlu sıklığını ve para dizilerini ayarla; bot yine 0 çarpma.
2. **V5-3 yaratıklar (onaylandı, dördü de):** her biri Tepegöz gibi varışa kilitli, botla doğrulanmış, birbirinden farklı mekanikli:
   - **Evren (dev yılan):** yolun altından geçer; yol kabarır (zıpla), gövdesi kemer yapar (altından kay), başı bir şeride saldırır (şerit değiştir).
   - **Karakuş (dev kara kuş):** pençeleriyle bir şeride dalar; kanat rüzgârı seni yan şeride iter.
   - **Albastı (sis cadısı):** sis ve karanlık; sisten kollar uzanır, yalnızca fenerin aydınlattığı tehlikeler görünür.
   - **Yelbegen (yedi başlı dev):** başları ritimle şeritlere ateş ve buz püskürtür.
3. **V4-3 / V5 ince ayarı:** telefondan gelen FPS / kalite kademesi / okunabilirlik / zorluk geri bildirimine göre.
4. **V4-4 Zümrüdüanka + at sırtı:** uçuş güçlendirmesinin yerine Zümrüdüanka kahramanı pençesinde taşır; kısa at sırtı koşu bölümleri.
5. **V4-5 360° burgu yol + anlık dünya değişimi:** yol kendi ekseninde dönen bir burguya girer; bir anda gölge âlemine ya da altın gök rüyasına geçiş.
6. **Diğer dünyaların yeniden yapımı:** Zehirli Bataklık, Saat Kulesi Harabeleri, Kristal Çekirdek; her biri ormandaki kalitede kendi tuzak setiyle (her tuzağın gerçek işlevi, kilitli-ama-değişken zamanlama, bot doğrulaması).
7. **Sonraki büyük aşamalar (planlı):** mağaza ve kostümler (yıldız parçaları), görevler, günlük ödüller, başarımlar, kilidi açılan ikinci karakter (dört ayaklı yaratık fikri vardı); sinyal gücü kombo sistemi, boss, ray üstünde kayma ve zipline, karanlık bölümler.
8. **En son:** test modu canlanmayı kapat (`SAVE.testRev` varsayılanı `false`), APK'yı Capacitor ile yap.

## Nasıl çalıştık

Her aşama şöyle ilerledi: plan ve sorular → onay → uygulama (yeni bir `scripts/mk_pNN.py` yaması) → hata taraması, duman testi, adalet botu, ekran görüntüleriyle görsel kontrol → telefonda denenecek yere yayın → telefondan geri bildirim → ince ayar. Büyük tasarım kararları hep sorularak alındı. Oyun claude.ai'da özel bir artifact olarak yayınlanıyordu; yeni ortamda kendi artifact'ını açabilir ya da bu reponun GitHub Pages'ini açıp kökteki `index.html`'i telefondan oynayabilirsin.

Yeni bir Claude Code oturumu açarken bu repoyu seçmen yeterli; `CLAUDE.md` otomatik okunur. Başlangıç için Claude'a şunu söylemek iyi olur: "docs/DEVIR_NOTU.md'yi oku; V6 bitti, telefondan gelen geri bildirimle ince ayar yapıp yol haritasındaki sıradaki işe (Zümrüdüanka + at sırtı) geçeceğiz."
