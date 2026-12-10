# Pixrun devir notu

Bu not, projeyi kendi Claude Code ortamından devralacak kişi için yazıldı. Ne yapmak istediğimizi, şimdiye kadar hangi kararları neden verdiğimizi, nelere özellikle dikkat ettiğimizi ve sırada ne olduğunu anlatıyor. Kod tarafının özeti `CLAUDE.md`'de, çalıştırma ve test komutları `README.md`'de.

## Ne yapıyoruz

Pixrun, telefonda dikey oynanan 3D piksel-art bir sonsuz koşu oyunu. Subway Surfers'ın akıcılığını ve vagon üstünde koşma hissini, Dead Cells / Journey havasında karanlık ve dramatik bir dünyayla birleştirmek istiyoruz. Kahraman maskeli bir Kıpçak (Kuman) savaşçısı (yaya koşuyor; at sırtı bölümleri planlı). Dünyalar Türk ve Orta Asya mitolojisinden besleniyor: Tepegöz, Zümrüdüanka, balbal taşları, tuğlar, tamgalar. Amaç sıradan bir koşu oyunu değil; her birkaç yüz metrede "vay" dedirten bir olay, her tuzakta gerçekten düşünülmüş bir tasarım.

Teknik olarak oyun tek bir HTML dosyası (Three.js r159), bütün modeller kodla çiziliyor, gerçek bir piksel render hattı var (düşük iç çözünürlük, keskin büyütme, dünya paletleri, Bayer dithering, 1 px kontur, piksel bloom). Hedef cihaz üst seviye Android. APK en sonda Capacitor ile yapılacak.

## Görsel ve oyun yönü (verilmiş kararlar)

- **Kahraman (V5-1):** maskeli Kıpçak savaşçısı; proje sahibinin gönderdiği iki referans görsele ve Kıpçak/Kuman teçhizatı araştırmasına göre: yaldızlı alın bantlı, perçinli, uzun konik çelik miğfer ve tepesindeki kırmızı at kılı tuğ; bıyıklı gümüş yüz maskesi (yüz hiç görünmez); miğferden omuzlara inen zincir zırh (aventail); çelik lamel zırh (küçük plakalar, aralarında deri bağcık sıraları); katmanlı lamel omuzluklar; çelik kolluklar; altında hardal/turuncu kaftan, kemerden dize yırtmaçlı etek; bronz plakalı kemer; sol kalçada kavisli kılıç, sağ kalçada sadak, sırtta kompozit yay; koyu şalvar, uzun deri çizme. Yay ve kılıç şimdilik süs; ok atma mekaniği **istenmedi**. (Önceki Hun okçusu V4-2 idi; yerini bu aldı.)
- **Atmosfer:** her dünyada dramatik ışık; koyu arka plan, doygun ışık kaynakları, sıcak ışık / soğuk gölge. Atmosfer şu hâliyle çok beğenildi, bozulmamalı.
- **Dünyalar (karanlık fantastik set):** 1) Harabe Ormanı, 2) Zehirli Bataklık, 3) Saat Kulesi Harabeleri, 4) Kristal Çekirdek (Nebula ile kristal kanyonun birleşimi). Her dünya 3 km; dünyalar arası ~300 m yumuşak karışım, bir geçiş yapısı ve dünya başlık kartı. **Şu an yalnızca Harabe Ormanı yeni tarza ve yeni tuzaklara geçirildi**; diğer üç dünya oyunda hâlâ eski adlarıyla (Kristal Kanyon, Ay Kolonisi, Nebula) ve eski engellerle duruyor.
- **Orman zemin bölgeleri:** taş yol, tahta köprü, dere geçidi, harabe zemin; her bölgenin kendi tehlikesi var (kırık köprü tahtası, derin su çukuru, dönen dikenli merdane, harabe duvarları, çöken köprü şeridi).
- **Çatı oyunu:** Subway Surfers tarzı uzun vagon/blok dizileri, rampalar, çatıdan çatıya atlama, kenara tutunup tırmanma.
- **Güçlendirmeler:** 4 tane, yaklaşık 45–60 saniyede bir: mıknatıs, kalkan, uçuş, süper zıplama. 2x ve hayalet kaldırıldı (kodda ağırlıkları 0). Uçuş ileride Zümrüdüanka ile değişecek.
- **Büyük olaylar (onaylandı):** 360° burgu yol, anlık dünya değişimi (gölge âlemine ya da altın gök rüyasına geçiş), Tepegöz kovalamacası, Zümrüdüanka'nın kahramanı taşıması + kısa at sırtı bölümleri. Tepegöz yapıldı; diğerleri sırada.
- **Görsel dil (V5-1, bir ölüm sebebiydi):** Tepegöz'ün kaya işareti ile zıplatan mantar birbirine çok benziyordu. Kural artık şu: **tehlike = kırmızı nişangah** (dış halka, merkeze kapanan dört ok ucu, kısa artı) ve düşen her şey için **büyüyen koyu gölge**; **yardım = camgöbeği/beyaz yukarı oklar**, yerde halka asla yok. Güçlendirme küplerinin altındaki halkalar da ışık sütununa çevrildi, hız pedi camgöbeği oldu.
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

## Bugünkü durum (V5-1)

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

## Yol haritası (sırayla)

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

Yeni bir Claude Code oturumu açarken bu repoyu seçmen yeterli; `CLAUDE.md` otomatik okunur. Başlangıç için Claude'a şunu söylemek iyi olur: "docs/DEVIR_NOTU.md'yi oku, V5-2 (engel ve tren yoğunluğu) ile devam edeceğiz."
