# Pixrun devir notu

Bu not, projeyi kendi Claude Code ortamından devralacak kişi için yazıldı. Ne yapmak istediğimizi, şimdiye kadar hangi kararları neden verdiğimizi, nelere özellikle dikkat ettiğimizi ve sırada ne olduğunu anlatıyor. Kod tarafının özeti `CLAUDE.md`'de, çalıştırma ve test komutları `README.md`'de.

## Ne yapıyoruz

Pixrun, telefonda dikey oynanan 3D piksel-art bir sonsuz koşu oyunu. Subway Surfers'ın akıcılığını ve vagon üstünde koşma hissini, Dead Cells / Journey havasında karanlık ve dramatik bir dünyayla birleştirmek istiyoruz. Kahraman bir Hun atlı okçusu (yaya koşuyor; at sırtı bölümleri planlı). Dünyalar Türk ve Orta Asya mitolojisinden besleniyor: Tepegöz, Zümrüdüanka, balbal taşları, tuğlar, tamgalar. Amaç sıradan bir koşu oyunu değil; her birkaç yüz metrede "vay" dedirten bir olay, her tuzakta gerçekten düşünülmüş bir tasarım.

Teknik olarak oyun tek bir HTML dosyası (Three.js r159), bütün modeller kodla çiziliyor, gerçek bir piksel render hattı var (düşük iç çözünürlük, keskin büyütme, dünya paletleri, Bayer dithering, 1 px kontur, piksel bloom). Hedef cihaz üst seviye Android. APK en sonda Capacitor ile yapılacak.

## Görsel ve oyun yönü (verilmiş kararlar)

- **Kahraman:** Hun atlı okçusu: keçe börk (kürk kenarlı, siyah at kılı tuğlu), deri kaftan (sol üstte kavuşur, kemerden aşağı yırtmaçlı), bronz plakalı kemer, sırtta kompozit yay, sağ kalçada sadak, uzun yumuşak çizmeler. Zırh yok. Yay şimdilik süs; ok atma mekaniği **istenmedi**.
- **Atmosfer:** her dünyada dramatik ışık; koyu arka plan, doygun ışık kaynakları, sıcak ışık / soğuk gölge. Atmosfer şu hâliyle çok beğenildi, bozulmamalı.
- **Dünyalar (karanlık fantastik set):** 1) Harabe Ormanı, 2) Zehirli Bataklık, 3) Saat Kulesi Harabeleri, 4) Kristal Çekirdek (Nebula ile kristal kanyonun birleşimi). Her dünya 3 km; dünyalar arası ~300 m yumuşak karışım, bir geçiş yapısı ve dünya başlık kartı. **Şu an yalnızca Harabe Ormanı yeni tarza ve yeni tuzaklara geçirildi**; diğer üç dünya oyunda hâlâ eski adlarıyla (Kristal Kanyon, Ay Kolonisi, Nebula) ve eski engellerle duruyor.
- **Orman zemin bölgeleri:** taş yol, tahta köprü, dere geçidi, harabe zemin; her bölgenin kendi tehlikesi var (kırık köprü tahtası, derin su çukuru, dönen dikenli merdane, harabe duvarları, çöken köprü şeridi).
- **Çatı oyunu:** Subway Surfers tarzı uzun vagon/blok dizileri, rampalar, çatıdan çatıya atlama, kenara tutunup tırmanma.
- **Güçlendirmeler:** 4 tane, yaklaşık 45–60 saniyede bir: mıknatıs, kalkan, uçuş, süper zıplama. 2x ve hayalet kaldırıldı (kodda ağırlıkları 0). Uçuş ileride Zümrüdüanka ile değişecek.
- **Büyük olaylar (onaylandı):** 360° burgu yol, anlık dünya değişimi (gölge âlemine ya da altın gök rüyasına geçiş), Tepegöz kovalamacası, Zümrüdüanka'nın kahramanı taşıması + kısa at sırtı bölümleri. Tepegöz yapıldı; diğerleri sırada.
- **Tabelalar ve olaylar** saçma şakalar değil, daha derin bir hikâye taşımalı.
- Boz kurt yalnızca mitolojik figür olarak kullanılabilir, asla siyasi amblem olarak değil.

## Nelere dikkat ediyoruz (kalite çıtası)

1. **Her tuzağın gerçek bir işlevi olmalı.** "Engeller çok dandik, bazılarının işlevi yok, oyun çok sıradan" eleştirisi üzerine bütün orman tuzakları baştan yapıldı. Süs gibi duran ama işlevsiz, ya da işlevli ama özensiz çizilmiş hiçbir şey kalmamalı.
2. **Kilitli ama değişken:** tuzakların çarpışması yerleştirildiği anda sabit; görünen animasyon varışa kalan mesafeyle sürülüyor. Oyuncu oraya vardığında tuzak her hızda aynı, önceden işaret edilmiş durumda. Haksız ölüm yok.
3. **Adalet botu her zaman 0 çarpma** (6 tohum × 12,5 km). Bu, her tuzağın kaçınılabilir olduğunun kanıtı. Her aşamada çalıştırılıyor.
4. **Görüntü = hitbox.** Para ve engel kutuları görünenle uyuşmalı; üst üste binen nesne, dünyasına uymayan nesne olmamalı.
5. **Okunabilirlik:** kamera uzağı gösterdiği için tuzaklar iri silüetli ve koyu sahnede seçilecek kadar kontrastlı olmalı. İşaretler sıcak renkli (turuncu halkalar, amber tamgalar, parlayan gözler); bilimkurgu yeşili ışıklar kaldırıldı.
6. **Ani geçiş yok:** dünya değişimleri yumuşak, olaylar önceden haber verilmiş.
7. **Performans:** üst seviye Android'de akıcı; kalite kademeleri iki yönlü otomatik; arka planda oyun durur; sahne değişimlerinde shader derlemesi takılması olmaz (ön ısıtma var).

## Bugünkü durum (V4-3)

Harabe Ormanı'nın tuzakları ve Tepegöz kovalamacası tamamlandı, test edildi, telefonda denenmek üzere yayınlandı. Telefondan FPS ve okunabilirlik geri bildirimi henüz gelmedi; ilk iş bu geri bildirime göre ince ayar.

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

**Test sonucu:** sayfa hatası yok; adalet botu 6 tohumda 12,5 km sıfır çarpma; ölüm/yeniden başlama döngüsü doğru; derleme repodaki dosyalardan birebir yeniden üretilebiliyor.

**Bilinen eksikler:**
- İlk Tepegöz kovalamacası ormanın gece saatine denk geliyor; dev orada çoğunlukla parlayan tek gözlü bir siluet.
- Okçular yol kenarında küçük kalıyor; asıl uyarıyı halkalar ve alevli oklar veriyor.
- Çift dokunuşla hızlanırken devrilmiş ağacın içinden geçilince ağacın görüntüsü yerinde kalıyor (çarpışma doğru, yalnızca görsel).
- Kanyondaki sarkaç hâlâ işlevsiz bir süs; o dünya yeniden yapılınca düzelecek.
- Diğer üç dünya eski tarzda ve eski engellerle.

## Yol haritası (sırayla)

1. **V4-3 ince ayarı:** telefondan gelen FPS / kalite kademesi / okunabilirlik / zorluk geri bildirimine göre.
2. **V4-4 Zümrüdüanka + at sırtı:** uçuş güçlendirmesinin yerine Zümrüdüanka kahramanı pençesinde taşır; kısa at sırtı koşu bölümleri.
3. **V4-5 360° burgu yol + anlık dünya değişimi:** yol kendi ekseninde dönen bir burguya girer; bir anda gölge âlemine ya da altın gök rüyasına geçiş.
4. **Diğer dünyaların yeniden yapımı:** Zehirli Bataklık, Saat Kulesi Harabeleri, Kristal Çekirdek; her biri ormandaki kalitede kendi tuzak setiyle (her tuzağın gerçek işlevi, kilitli-ama-değişken zamanlama, bot doğrulaması).
5. **Sonraki büyük aşamalar (planlı):** mağaza ve kostümler (yıldız parçaları), görevler, günlük ödüller, başarımlar, yeniden doğma, kilidi açılan ikinci karakter (dört ayaklı yaratık fikri vardı); sinyal gücü kombo sistemi, boss, ray üstünde kayma ve zipline, karanlık bölümler.
6. **En son APK:** Capacitor ile.

## Nasıl çalıştık

Her aşama şöyle ilerledi: plan ve sorular → onay → uygulama (yeni bir `scripts/mk_pNN.py` yaması) → hata taraması, duman testi, adalet botu, ekran görüntüleriyle görsel kontrol → telefonda denenecek yere yayın → telefondan geri bildirim → ince ayar. Büyük tasarım kararları hep sorularak alındı. Oyun claude.ai'da özel bir artifact olarak yayınlanıyordu; yeni ortamda kendi artifact'ını açabilir ya da bu reponun GitHub Pages'ini açıp kökteki `index.html`'i telefondan oynayabilirsin.

Yeni bir Claude Code oturumu açarken bu repoyu seçmen yeterli; `CLAUDE.md` otomatik okunur. Başlangıç için Claude'a şunu söylemek iyi olur: "docs/DEVIR_NOTU.md'yi oku, V4-3'ün telefon geri bildirimiyle devam edeceğiz."
