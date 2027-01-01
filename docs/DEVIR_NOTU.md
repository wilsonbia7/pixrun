# Pixrun devir notu

Bu not, projeyi kendi Claude Code ortamından devralacak kişi için yazıldı. Ne yapmak istediğimizi, şimdiye kadar hangi kararları neden verdiğimizi, nelere özellikle dikkat ettiğimizi ve sırada ne olduğunu anlatıyor. Kod tarafının özeti `CLAUDE.md`'de, çalıştırma ve test komutları `README.md`'de.

## Yeni ortamda ilk iş (devir: 2026-12-11)

Proje sahibi geliştirmeye başka bir bilgisayar ve Claude Code hesabından devam ediyor. Önceki oturumun Claude hafızası oraya taşınmaz; bilinmesi gereken her şey bu notta, `CLAUDE.md`'de ve `docs/V6_NOTES.md`'de.

**Dalda bekleyen (V54, `v42-ornek`, 2027-01-01):** güçlü savaşçı hareketi, dalgalı tempo, evrede değişen meydan, birleşen saldırılar, kopan parça, 11 bitiş sahnesi, hızlı başlayıp yavaşlayan gelişim, yeni durak sonu ekranı. Yayın proje sahibinin onayını bekler. Ayrıntı `CLAUDE.md` V54.

**Son durum (V53, yayın 2026-12-30):** V42'den V53'e kadar her şey yayında: net görüntü (piksel ızgarası yok), dokuz diyarın yeni resimleri, karanlık akşam havası, oynayarak öğreten öğretici, kendi efsunuyla düşen eşyalar ve tek ekranlık çanta (SIRALA, çift dokunuşla kuşanma), bağlanan yetenekler, tutunulan ve uçuran engeller, baştan çizilen eşya, sandık ve menü, akıcılık çalışması. three.js r188. Sırada arkadaşların denemesi var; telefonda hız henüz ölçülmedi. Ayrıntı `CLAUDE.md` V42-V53.

**Önceki durum (V41, 2026-12-25):** proje sahibi denetimdeki bütün önerileri onayladı ("hepsini önerdiğin gibi tek seferde"). Tek piksel boyu, beş duraklı diyarlar, derinlik katmanları, yeni engeller, elle çizilmiş kahraman, yeni ana menü, üç şiddetli his ve dolan müzik geldi. Sırada proje sahibinin telefonda denemesi var: performans ve denge gerçek cihazda ölçülmedi. Ayrıntı `CLAUDE.md` V41.

**Önceki (V40, 2026-12-23):** proje sahibi koşudaki tekrarı bildirdi (ufuktaki ağaç resim gibi duruyordu). Ufuk, viraj ve yol kenarı canlandı (`mk_p153`, `v40road.js`). Tasarım denetimi yapıldı; menü, karakter, bariyer, koşu ve çözünürlük için fikirler sunuldu, proje sahibinin altı konudaki kararı bekleniyor. Büyük tasarım işinde sıra: önce resim, onay, sonra kod.

**Önceki (V39, 2026-12-23):** proje sahibi telefonda denedi: tasarım tamam, ama hareketler cansız, vuruş hissi zayıf, oyun tekrara düşüyor. Dört alan (koşu, boss savaşları, gelişim, hikâye ve dünya) tek seferde geliştirildi. Sırada proje sahibinin telefonda yeniden denemesi var. Ayrıntı `CLAUDE.md` V39.

**V38 (2026-12-23):** proje sahibinin onayladığı yeni tasarımın yedi adımı da bitti: 1 örnekler, 2 yer açma, 3 ana menü, 4 karakterler, 5 koşu dünyası, 6 bosslar ve savaş, 7 iç sayfalar. Sırada proje sahibinin telefonda denemesi ve ince ayar var. Ayrıntı `CLAUDE.md` V38.

**V37:** proje sahibi menüyü kötü bulduğu için menü baştan yapıldı: arka plan Blender'da kurulup ışığı hesaplanmış bir gece obası, düğme, levha, simge ve logo Blender'da modellendi, düzen tek ana düğmeye indi, sayfa resimleri yenilendi, derlemeye ölü kod temizliği eklendi. Ayrıntı `CLAUDE.md` V37 bölümünde. Açık: arkadaşlardan geri bildirim, kayıt dışa aktarma, gerçek iOS uygulaması, olası motor taşıması.

**Önceki (V36, 2026-12-22):** titreme, sarsıntı ve kasma giderildi; koşu animasyonu, yazı tipleri ve bütün sayfa düzenleri yenilendi; kahraman başları, zırh parçaları ve GÖLGE patronu Blender'dan geçti. Ayrıntı `CLAUDE.md` V36 bölümünde.

**V35 (2026-12-22):** V33 bütün modelleri Blender'a, savaşı serbest harekete, gelişimi MMORPG düzenine taşıdı; V34 patron ve kahraman gövdelerini Blender heykelinden geçirdi. V35'te proje sahibi dört örnek görsel gönderdi (HD piksel sanatı) ve görüntü HD-2D oldu: 3D ışık, piksel ızgarası; bütün arayüz piksel yazı ve yeni sayfalarla baştan tasarlandı; patron savaşına karşılama, kırılan altın parçalar, son öfkeler, BİTİR! ve nişanlar geldi. Ayrıntı `CLAUDE.md` V33, V34, V35 bölümlerinde.

**Önceki (V32, 2026-12-22):** Patron Meydanı'nda bütün patronlar ve zorluklar baştan açık; koşu döngüsü, kuşak, toz ve parıltı yenilendi; orman çalıları/mantarları ve boss saldırı nesneleri baştan modellendi (`mk_p100.py`, `v32run.js`, `v32boss.js`; hitbox ölçüleri aynı). Açık: diğer diyarların yol kenarı dekoru ve engelleri.

**Nerede kaldık (V31, 2026-12-21):** proje sahibi görselleri yetersiz buldu ("bosslar 2 boyutlu, karakterler kötü") ve "tam yüksek çözünürlük 3D, kimliği koru, baştan modelle" dedi. Piksel hattı kalktı (`mk_p94.py`: cihaz çözünürlüğü, MSAA, bloom, yumuşak toon; kontur, LUT, dither yok). Heykel kiti `v31k.js` (loft, tube, blob, plate, fur, parlaklık `aSpec`); boss'lar `v31boss1-3.js` (`mk_p95/96`); kahramanlar `v31hero.js`, yoldaşlar `v31pets.js` (`mk_p97`); silah, eşya, ikon, altın `v31items.js` (`mk_p98`); ay, bulut, uzak siluet `v31sky.js` (`mk_p99`). `!MB_LOD` = yakın plan (HD) model. Yeni parça geometrisi `V31S[önbellek anahtarı]` ile verilir. Kalan: eski tarz saldırı nesneleri (kk:bell, kk:wingsweep, akb:block), yol kenarı dekorları ve engeller eski ayrıntıda, gerçek telefonda FPS ölçümü.

**Önceki (V30, 2026-12-19):** V30'da font ve menü yazıları denetlendi ve düzeltildi (`scripts/textlint.js` 0 sorun), koşu abartılı aksiyon stiline çekildi, dünyalara ışık huzmesi, sis, hava ve duman eklendi; ayrıntı `CLAUDE.md` V30 maddesinde.

**Önceki (V28, 2026-12-19):** proje sahibi 44 maddelik büyük bir istek listesi verdi; temize çekilmiş liste, kararlar ve V10–V16 aşama planı `docs/PLAN_V10.md`'de. V9-G'de (2026-12-16) hikâye modunun iskeleti eklendi. V10-A ve V10-B bitti (geniş kamera, HER ŞEY AÇIK, uzaktan seçilen güçlendirmeler); V10-C (yol kenarı şeritleri) denendi, yayınlanmadı, V15'e kaldı. V11-A bitti: can barı ve kovalayanın eşik saldırıları, karşı vuruş. V11-B bitti: dokunuşla vuruş (kırılabilir parçalar ve küçük düşmanlar), KUSURSUZ savuşturma, darbe efektleri. V11-C bitti: patron kesme (son vuruşta ekrana çizilen çizgiyle iki set zayıf nokta). V12 bitti: 80 eşya (14 silah ailesi, 6 zırh yuvası, 4 nadirlik), efsunlar, TEÇHİZAT sayfası, elde silah modeli, PAZAR'da sandıklar ve açılış animasyonu, koşuda sandık anahtarı, silah görünüşleri. V13 bitti: SENİN KAHRAMANIN (oluşturucu, ad, kuşanılan zırhın modelde görünmesi), BÖRÜ ALP ve UMAY KAMI, hesap seviyesi ve 3 dallı yetenek ağacı, PROFİL sayfası. V21-A/B/C: patron ritmi, kıl payı, zayıflıklar, on patronun arenası ve arena efektleri (silaha özgü atış, art görüntü, sendeleme, yıldızlar) V21-D yol görevleri (hep açık 3 görev, rütbe, puan çarpanı), V21-E yol ayrımı (tehlikeli/güvenli yol), V21-F gizli mağara (işaretin üstünden atlayınca açılır, Yol Defteri'ne 3 yeni sayfa) ve V21-G düşman kampı (3–5 savaşçı, ganimet sandığı) eklendi; V21 listesi bitti. V22: altın sesi takılması giderildi, ana menü iki yan sütuna toplandı (kahraman ortada), yazım hataları düzeltildi. V23: Supabase ile çevrimiçi: SIRALAMA (haftalık, tüm zamanlar, kupalar, oyuncu kartı) ve CANLI YARIŞ (2–4 kişilik oda, aynı anda aynı yol); kurulum `docs/SUPABASE.md`. V25: her patronun kendi saldırı seti (dokuz yeni desen), arenada çift zıplama ve atılma, altın sesi / ondalıklı hasar / hedef işareti hataları düzeldi. V26: hikâye 27 kısma bölündü (sabit yol, üç tamga, balbal kayıt taşı, üç yıldız), SERBEST sayfası (DİYAR KAPISI, HAFTALIK YOL, GÜNÜN TAMGASI; SQL `docs/SUPABASE.md` dördüncü blok), serbest koşuda OBA ve Tengri armağanları, meydanda karşı vuruş, uzak atış, silah gücü ve efsunlar. V27: HALKA MEYDAN (patron ortada, kahraman çevresinde tam tur koşar; yukarı iç halka ×1,3, aşağı dış halka; II. evreden sonra YANAN HALKA; görüntü shader'da bükülür, mantık düz kalır). V28: halkada patronun yan açılarda kaybolması giderildi, savaşa giriş sahnesi, halkaya üç yeni saldırı (SIÇRAYIŞ, ALÇAK SÜPÜRÜŞ, KOVALAYAN DUVAR; patronun elementinde), KUT KIVILCIMI, ipucu kuyruğu, sözlükle yazım taraması, maymun testi. V24: patron savaşları derinleşti (öfke barı ve silaha özel vuruş, kaçış yuvarlanması, kombo, 4. evre CAN HAVLİ), ÖFKELİ/TENGRİ zorlukları, her patronun kendi eşyası ve kupaları, PATRON MEYDANI (menüden patron seç, 11 patronluk koşu, süre tablosu; SQL `docs/SUPABASE.md` üçüncü blok). Artifact sürümü 1797703604-1a13. V14 bitti: 11 yoldaş (kurt, şahin, ak geyik, tay, tilki, ayı, kuzgun, baykuş, kar parsı, kuğu, Kut ruhu), her birinin kendi gücü, modeli ve hikâyesi, YOLDAŞLAR sayfası; yoldaşa eşya yuvası ve insan yoldaşlar yapılmadı. V15-A bitti: dünya kapısından önce temalı mağara, kapıdan sonra halat yolu, dönen burgu mağara. V15-B bitti: her 24 km döngünün sonunda kahramanın gölge ikizi patron olarak gelir. V15-C bitti: bölüm sonu yol seçimi (ak/kara), iki son, ANSİKLOPEDİ. V15-D bitti: YILDIZ VADİSİ (9. diyar ve 9. bölüm, patronu KÖK BOZ AT); döngü 27 km. V16-A bitti: sunucusuz hayalet yarışı (YARIŞ sayfası, kodla ya da #yaris= bağlantısıyla paylaşım, aynı tohum aynı yol). V17-A ve V17-B bitti (2026-12-18): her diyarın kendi yol kenarı (bordür ve fener), YILDIZ VADİSİ'nin büyük olayı YILKI GEÇİYOR! (yabani atlar yolu keser ya da üstünden sıçrar) ve vadinin kendi mağarası. V17-C bitti: proje sahibinin verdiği 40 maddelik listeden 60 eşyaya eşsiz güç, sandıklara garanti kuralı, TENGRİ SANDIĞI ve geliştirme sürümünde GELİŞTİRİCİ ENVANTERİ (kararlar ve sonuç `docs/PLAN_V10.md`'de). V18-A bitti: 5 insan yoldaş (okçu, kam, kalkancı, mızrakçı, izci) ve 3 yoldaş takı yuvası. V18-B bitti: hayalet yarışında rün taşları (rakibi geri iten dört güç, kendine iki güç) ve 1,5 / 4,5 / 7,5 km'de yarış patronları. V19 bitti: üç evreli patron düellosu (can barı, parlayan zayıf noktaya dokunarak vuruş, öfke evreleri ve yeni saldırılar; yalnız hedefe dokunmak vurur), burgu yolda gömülü altınlar ve altın hesabı düzeltildi, PIXRUN yazısına 5 dokunuşla HİLE MENÜSÜ, yoldaş modelleri, portreleri ve eşya simgeleri baştan. V20-A bitti: patron kovalamasının sonunda ARENA (koşu durur, taş halka, Tepegöz önde; kaçarak ve gözüne dokunarak üç evreli savaş). V20-A2: geri bildirim üzerine kahraman dövüş duruşunda, Tepegöz yürür, hücum eder, pençe atar, sendeler, kükrer; yerde parlayan kaya geri fırlatılır; vuruş efektleri; duraklat düğmesi ve karanlık zemin düzeltildi. V20-A3: mantık denetimi; arenada can bitince ölünmüyordu, düzeltildi, diriliş aynı savaşa döner. V29: koşu döngüsü anahtar pozlardan yeniden, şerit değişiminde yaylı yatış (360° dönme kalktı), kalkışta diz sürüşü, dizlerle iniş, toz. V20–V29'un hepsi yayında (son APK v1.44, Pages güncel). Açık işler: arkadaşlardan gelecek geri bildirim; kayıt dışa aktarma (planlama listesi 9); iOS'ta gerçek uygulama istenirse Apple Developer hesabı (yıllık ücretli) + TestFlight gerekir, şimdilik iOS yolu PWA. Kararlar (2026-12-19): HİLE MENÜSÜ kalıyor; Supabase gizli anahtarı proje sahibi tarafından silindi (oyunda yalnızca yayımlanabilir anahtar var).

**Önceki durum (V9-F, 2026-12-12):** V9'dan sonra proje sahibinin bildirdiği para düzeni düzeltildi: atlanan engelin arkasında yerde kalan, tren ve duvar burnuna yapışan paralar artık yok (aşağıda "Para düzeni" bölümü). Kökteki `index.html` = `work/index.html` = V9-F; `app/www` aynı sürümün arkadaş kopyası.

**Önceki durum (V9, 2026-12-12):** planlama listesinin 7. ve 8. maddeleri bitti: günlük görevler, başarımlar, kıyafetler, izler, PAZAR (Kut alma), makamlı müzik, ortam ve adım sesleri (aşağıda "V9" bölümü).

**Önceki durum (V8 sonu + ilk arkadaş karakteri, 2026-12-12):** V8'den sonra proje sahibinin başlattığı ilk iş de bitti: bir arkadaşın karakteri **Can (SIR BEKÇİSİ)**, 16. karakter (aşağıda "Arkadaş karakteri: Can" bölümü). V8 serisinin hepsi bitti: V8-A (Kut ışığı, tema düzeltmeleri, gökyüzü canlıları), V8-B (Yol Defteri), V8-C (düşmanlar), V8-D…G (dört yeni diyar: Kül Dağı, Erlik'in Yeraltı, Ak Buzul, Taklamakan Çölü; 8 dünyalık 24 km döngü ve ilk turdan sonra karışan sıra) ve V8-H (koşudan koşuya değişen olaylar). Ayrıntılar aşağıda "V8-H", "V8-D…G", "V8-C", "V8-B" ve "V8-A" bölümlerinde. Kökteki `index.html` = `work/index.html` = V8-H + Can; `app/www` aynı sürümün arkadaş kopyası. Proje sahibi V8'den sonrasına geçmeden önce denemek ve beklemek istedi: sıradaki iş için en üstteki "Planlama listesi"ne bakıp ona sor (arkadaş karakterleri, haftalık meydan okuma, skor tablosu, kostüm/görevler, ses, kayıt aktarma, mağaza).

**V8 planı (2026-12-11, proje sahibiyle birlikte kararlaştırıldı):**

V7'yi denedikten sonra proje sahibi şunları söyledi:
- Yeni yaratıklar (Anka, Kırat) yardımcı gibi; düşman olarak yalnızca Tepegöz'le karşılaşmış.
- Biyomlar birbirine benziyor, oyun bir süre sonra tekrara düşüyor.
- Ana menüde kitap işaretli bir hikâye istiyor: dünyayı keşfeden biri yeni bir kıtaya varıyor, orada hayatta kalıp kurtulmaya çalışıyor. Her karakterin de kendi kültürüne uygun, çok kısa bir hikâyesi olacak.
- Canlanmadaki yanıp sönme kötü görünüyor.
- Temaya uymayan tasarımlar (çok pürüzsüz, çok parlak, renk dışı olanlar; gökyüzündeki hayvanlar) düzeltilmeli.
- Yanardağ patlaması, lav ya da asit zemin, asit yağmuru gibi canlı olaylar istiyor.

Tespitler:
- Evren, Albastı, Karakuş ve Yelbegen düşman, ama hepsi 3,8 km'den sonra çıkıyor. Saldırıları da yola düşen engeller; yaratığın kendisi yanında uçuyor ya da yüzüyor. Bu yüzden düşman gibi okunmuyorlar.
- Kahraman koruma süresince saniyede 14 kez görünüp kayboluyor (`Rg.root.visible`).
- İlk göz denetimi: kristaldeki neon şerit çizgileri, düz ve pürüzsüz bulutlar (bataklıkta pembe), pürüzsüz ay ve gezegenler, kürelerden yapılmış ve her yerde aynı kuşlar, koyu dünyalarda fazla parlak turuncu engel kenarı.

Kararlar (soru-cevap): dört yeni biyomun hepsi (**Kül Dağı**, **Erlik'in Yeraltı**, **Ak Buzul**, **Taklamakan Çölü**); düşmanlara karşı **kaç + son vuruş** (kovalamacanın sonunda karakter kendi silahıyla zayıf noktaya vurur); kıtanın hikâyesi **biyoma vardıkça** açılır (karakter hikâyeleri baştan açık); sıra **önce düzeltmeler**.

Aşamalar:
- **V8-A:** Kut ışığı canlanma (ışık sütunu, altın parıltı, küçülen halka) + güçlendirme bitişinde yavaş solma + ölçümlü tema denetimi ve düzeltmeler + her dünyaya kendi gökyüzü canlıları.
- **V8-B:** Yol Defteri: Sisler Kıtası hikâyesi, biyom başına bir bölüm, 15 karakter hikâyesi.
- **V8-C:** düşmanlar: ilk patron ilk kilometrede, saldırıyı yaratığın kendisi yapar, son vuruş, biyoma özel kovalayan, küçük ve sık düşmanlar.
- **V8-D…G:** yeni biyomlar teker teker. Her birinin kendi zemin kuralı, büyük olayı ve düşmanı var: Temir Han'ın ateş devleri, Kormos ruhları, buz kurtları, kum cinleri. Toplam 8 dünya, 24 km'lik döngü; ilk turdan sonra sıra karışır.
- **V8-H:** koşudan koşuya değişen olaylar (Kızıl Ay gecesi vb.), tam test, yayın.

**Önce bunları kontrol et:**

1. **GitHub Pages açık** (2026-12-12'de repo sahibi Settings → Pages → Source: **GitHub Actions** yaptı; `has_pages: true`). Bu bulut ortamının GitHub vekil sunucusu `repos/…/pages` API'sini, "Re-run failed jobs"u ve `workflow_dispatch`'i engelliyor (403); Claude bir yayını yeniden başlatmak isterse `app/` altında gerçek bir değişiklik push'lamalı. Adresler: `https://wilsonbia7.github.io/pixrun/` (oyun) ve `.../pixrun/indir.html` (kurulum: iPhone'da Safari → Paylaş → Ana Ekrana Ekle; Android'de APK). Kontrol: `gh api repos/wilsonbia7/pixrun/actions/runs --jq '.workflow_runs[0]'`.
2. **Push izni:** yeni hesap farklı bir GitHub hesabına bağlıysa repo sahibi onu Settings → Collaborators'tan **Write** izniyle eklemeli ve Claude GitHub uygulamasının `wilsonbia7/pixrun`'a erişimi olmalı. Repo herkese açık olduğu için okuma her durumda çalışır, push çalışmaz.
3. **Artifact:** claude.ai'daki Pixrun artifact'ı (slug aşağıda, "Sonra" bölümünde) önceki hesaba ait; başka bir hesap onu yeniden yayınlayamaz. Yeni ortamda geliştirme sürümünü telefonda denemek için ya kendi artifact'ını aç (kökteki `index.html`, test modu açık), ya da Pages açıldıktan sonra arkadaş sürümünü kullan (Kut kuralı; test modu yok).
4. **Araçlar:** testler Node + Playwright + Chromium ister (claude.ai bulut ortamında hazır geliyor; `require('playwright')` çalışmalı). `scripts/mk_icons.py` Python Pillow ister. Android'i yerelde Gradle ile derlemeye uğraşma: Gradle `dl.google.com`'a gider, önceki ortamda kapalıydı; APK GitHub Actions'ta derleniyor. Java kaynağını değiştirirsen en azından `javac` ile denetle, sonra push'la ve Actions koşusunun yeşil bittiğine bak (`gh api "repos/wilsonbia7/pixrun/actions/runs?per_page=3"`).

**Açık kalan tek hata kaydı:** v6g3'te tohum 9'da bir kez görülen orman çarpması (aşağıda V6-H, "Bulunan 2"), yeniden üretilemedi. Bot bir gün yine çarpma verirse `node scripts/botdump.js` dökümüyle desen yakalanır.

**Planlama listesi (V6-H sonunda proje sahibine sunuldu; V7'de 5 ve 6, V9'da 7 ve 8 yapıldı; 2'nin ilki Can):**

1. Arkadaşların telefonlarından geri bildirim topla, ona göre ince ayar (FPS / kalite kademesi, yoğunluk, zorluk, yaratık sıklığı, okunabilirlik).
2. Arkadaşların karakterleri (ilki, Can, 2026-12-12'de eklendi; sıradakiler aynı yoldan: `char_can.js` örnek): proje sahibi arkadaşlarına karakter tasarım istemi yazdırıyor; gelen tasarımlar ana menüdeki karakter seçimine eklenecek (aynı iskelet, `buildWarrior()` ve V6-C'nin karakter sistemi; kurallar: Türk/Orta Asya mitolojisi havası, karanlık fantastik, piksel-art, yüz maskesi/miğfer serbest, siyasi sembol yok).
3. Haftalık ortak tohumlu meydan okuma + paylaşılabilir rekor kartı (arka uç gerekmez: herkes aynı yolu koşar, skor görsel olarak paylaşılır).
4. Çevrimiçi skor tablosu (arka uç gerekir: ör. küçük bir sunucu ya da hazır bir servis; hile önleme düşünülmeli).
5. ~~Zümrüdüanka uçuşu + at sırtı bölümleri (V4-4).~~ V7-C'de yapıldı.
6. ~~360° burgu yol + anlık dünya değişimi (V4-5).~~ V7-D'de yapıldı.
7. ~~İlerleme: altınla güçlendirme yükseltme (V7-A), kostümler, günlük görevler, başarımlar, altınla Kut alma.~~ V9-A/B'de yapıldı.
8. ~~Ses ve müzik: dünyaya ve yaratığa özel.~~ V9-C/D'de yapıldı.
9. Kayıt dışa aktarma (kodla taşıma; telefon değişince ilerleme kaybolmasın).
10. İleride Play Store / TestFlight.

Önerilen sıra (V7 sonrası): önce 1 (V7'nin büyük olayları ve 15 karakter telefonda nasıl duruyor), sonra 2 ve 3, sonra 7'nin kalanı ve 8. Hangisiyle başlanacağını proje sahibine sor; büyük tasarım kararlarını sormadan alma.

**Her yeni sürümde:** `bash scripts/build_v2.sh <ad>` → testler (en az `errs`, `bot` 6 tohum, `revive`, `smoke`) → `python3 scripts/split.py work/index.html .` → `python3 scripts/mk_app.py` → commit + push. Push sonrası APK (`v1.<n>`) ve site kendiliğinden güncellenir; arkadaşlar APK'yı yeniden indirip eskisinin üstüne kurar, PWA kendini yeniler.

## Ne yapıyoruz

Pixrun, telefonda dikey oynanan yüksek çözünürlüklü 3D bir sonsuz koşu oyunu (V31 öncesi piksel-art idi). Subway Surfers'ın akıcılığını ve vagon üstünde koşma hissini, Dead Cells / Journey havasında karanlık ve dramatik bir dünyayla birleştirmek istiyoruz. Kahraman maskeli bir Kıpçak (Kuman) savaşçısı (yaya koşuyor; at sırtı bölümleri planlı). Dünyalar Türk ve Orta Asya mitolojisinden besleniyor: Tepegöz, Zümrüdüanka, balbal taşları, tuğlar, tamgalar. Amaç sıradan bir koşu oyunu değil; her birkaç yüz metrede "vay" dedirten bir olay, her tuzakta gerçekten düşünülmüş bir tasarım.

Teknik olarak oyun tek bir HTML dosyası (Three.js r188) ve yanındaki `veri/` klasörü, bütün modeller kodla çiziliyor, V31'den beri cihaz çözünürlüğünde çiziliyor (MSAA, bloom, yumuşak toon); aşağıda anlatılan eski piksel hattı (düşük iç çözünürlük, keskin büyütme, dünya paletleri, Bayer dithering, 1 px kontur, piksel bloom). Hedef cihaz üst seviye Android. V6-H'den beri arkadaşlar arasında dağıtılan bir sürüm var: iPhone'da Safari → Ana Ekrana Ekle (PWA), Android'de APK (küçük bir WebView kabuğu, GitHub Actions derliyor) ya da Chrome → Ana ekrana ekle.

## Görsel ve oyun yönü (verilmiş kararlar)

- **Kahraman (V5-1):** maskeli Kıpçak savaşçısı; proje sahibinin gönderdiği iki referans görsele ve Kıpçak/Kuman teçhizatı araştırmasına göre: yaldızlı alın bantlı, perçinli, uzun konik çelik miğfer ve tepesindeki kırmızı at kılı tuğ; bıyıklı gümüş yüz maskesi (yüz hiç görünmez); miğferden omuzlara inen zincir zırh (aventail); çelik lamel zırh (küçük plakalar, aralarında deri bağcık sıraları); katmanlı lamel omuzluklar; çelik kolluklar; altında hardal/turuncu kaftan, kemerden dize yırtmaçlı etek; bronz plakalı kemer; sol kalçada kavisli kılıç, sağ kalçada sadak, sırtta kompozit yay; koyu şalvar, uzun deri çizme. Yay ve kılıç şimdilik süs; ok atma mekaniği **istenmedi**. (Önceki Hun okçusu V4-2 idi; yerini bu aldı.)
- **Atmosfer:** her dünyada dramatik ışık; koyu arka plan, doygun ışık kaynakları, sıcak ışık / soğuk gölge. Atmosfer şu hâliyle çok beğenildi, bozulmamalı.
- **Dünyalar (karanlık fantastik set):** 1) Harabe Ormanı, 2) Zehirli Bataklık, 3) Saat Kulesi Harabeleri, 4) Kristal Çekirdek (Nebula ile kristal kanyonun birleşimi). Her dünya 3 km; dünyalar arası ~300 m yumuşak karışım, bir geçiş yapısı ve dünya başlık kartı. V6-D'den beri dördü de yeni tarzda; her birinin kendi engelleri, tuzakları, yolu, gökyüzü ve (V6-F'den beri) yaratıkları var.
- **Orman zemin bölgeleri:** taş yol, tahta köprü, dere geçidi, harabe zemin; her bölgenin kendi tehlikesi var (kırık köprü tahtası, derin su çukuru, dönen dikenli merdane, harabe duvarları, çöken köprü şeridi).
- **Çatı oyunu:** Subway Surfers tarzı uzun vagon/blok dizileri, rampalar, çatıdan çatıya atlama, kenara tutunup tırmanma.
- **Güçlendirmeler:** 4 tane, yaklaşık 45–60 saniyede bir, bir sıra torbasından (V6-B: hepsi düzenli gelir, her dünyada): Mıknatıs Taşı, Kalkan, Ak Güvercinler (jetpack'in yerine; iki beyaz güvercin kahramanı omuzlarından tutup kaldırır), Kartal Tüyü (süper zıplama). 2x ve hayalet kaldırıldı (kodda ağırlıkları 0). Zümrüdüanka uçuşu ayrı bir büyük olay olarak planlı.
- **Büyük olaylar (onaylandı):** 360° burgu yol, anlık dünya değişimi (gölge âlemine ya da altın gök rüyasına geçiş), Tepegöz kovalamacası, Zümrüdüanka'nın kahramanı taşıması + kısa at sırtı bölümleri. Tepegöz yapıldı; diğerleri sırada.
- **Görsel dil (V5-1, bir ölüm sebebiydi):** Tepegöz'ün kaya işareti ile zıplatan mantar birbirine çok benziyordu. Kural artık şu: **tehlike = kırmızı nişangah** (dış halka, merkeze kapanan dört ok ucu, kısa artı) ve düşen her şey için **büyüyen koyu gölge**; **yardım = doğal ışık ve yükselen zerreler** (V5-1'deki camgöbeği yukarı okları proje sahibi V6'da temaya uymadığı için kaldırttı; V6-G'de Kristal Çekirdek'in pedlerindeki ok desenleri de gitti), yerde halka asla yok.
- **Canlanma (V5-1):** ölünce kısa bir "CANLAN / BİTİR" teklifi çıkar (7 sn). Gerçek kural: her canlanma **1 Kut tılsımı** (hep 1, artmaz). Kut tılsımı yolda nadir çıkar (yaklaşık her 0,9–1,4 km'de bir güçlendirmenin yerine), kalıcı olarak birikir, HUD'da paranın yanında görünür. Canlanınca olduğun yerden devam edersin: Kut şok dalgası arkandaki 8 m ile önündeki 50 m'yi temizler, 3 saniyelik geri sayım ve 2,6 sn dokunulmazlık. **Geliştirme sürümünde (kökteki `index.html`, artifact) test modu açık: canlanma sınırsız ve bedava** (`SAVE.testRev`, varsayılan `true`; duraklat menüsündeki "CANLANMA: TEST/KUT" çipiyle Kut kuralı denenebilir). **Arkadaş sürümünde (`app/www`, V6-H) Kut kuralı sabit**, çip yok.
- **Tabelalar ve olaylar** saçma şakalar değil, daha derin bir hikâye taşımalı.
- Boz kurt yalnızca mitolojik figür olarak kullanılabilir, asla siyasi amblem olarak değil.

## Nelere dikkat ediyoruz (kalite çıtası)

1. **Her tuzağın gerçek bir işlevi olmalı.** "Engeller çok dandik, bazılarının işlevi yok, oyun çok sıradan" eleştirisi üzerine bütün orman tuzakları baştan yapıldı. Süs gibi duran ama işlevsiz, ya da işlevli ama özensiz çizilmiş hiçbir şey kalmamalı.
2. **Kilitli ama değişken:** tuzakların çarpışması yerleştirildiği anda sabit; görünen animasyon varışa kalan mesafeyle sürülüyor. Oyuncu oraya vardığında tuzak her hızda aynı, önceden işaret edilmiş durumda. Haksız ölüm yok.
3. **Adalet botu her zaman 0 çarpma** (6 tohum × 12,5 km). Bu, her tuzağın kaçınılabilir olduğunun kanıtı. Her aşamada çalıştırılıyor.
4. **Görüntü = hitbox.** Para ve engel kutuları görünenle uyuşmalı; üst üste binen nesne, dünyasına uymayan nesne olmamalı.
5. **Okunabilirlik:** kamera uzağı gösterdiği için tuzaklar iri silüetli ve koyu sahnede seçilecek kadar kontrastlı olmalı. Tehlike işaretleri kırmızı nişangah (amber tamgalar, parlayan gözler de sıcak tonda), yardımcılar doğal ışık ve yükselen zerreler (V6-B'den beri ok yok); ikisi asla birbirine benzememeli. Bilimkurgu yeşili ışıklar kaldırıldı.
6. **Ani geçiş yok:** dünya değişimleri yumuşak, olaylar önceden haber verilmiş.
7. **Performans:** üst seviye Android'de akıcı; kalite kademeleri iki yönlü otomatik; arka planda oyun durur; sahne değişimlerinde shader derlemesi takılması olmaz (ön ısıtma var).

## Para düzeni (V9-F, bitti, 2026-12-12)

Proje sahibi V9'u oynarken paraların dizilişinin dağınık olduğunu söyledi: bazıları bariyerlere çok yakın duruyor, bazıları alınamıyordu.

**Sebep.** `addCoin` bir parayı yalnızca kendinden önce konmuş engellere karşı denetliyordu. Desen satırları parayı ve engeli sırayla koyduğu için, sonradan gelen bir engelin burnundaki ya da bir atlayışın iniş yerindeki paralar hiç denetlenmiyordu. Hız arttıkça sorun büyüyor: `speedFor` 2,6 km'de 24 m/sn, 6 km'de ~28,7 m/sn. Zıplama 0,73 sn sürdüğü için bir atlayış 17–20 m yol alıyor. Alçak engelin 5–11 m arkasına dizilmiş yer paraları havada geçiliyor, ancak aşağı kaydırıp yere çakılınca alınabiliyordu. Trenlerin ve blokların burnundan 1–1,5 m önce duran paralar da ya kaçıyor ya da almak için çarpmayı göze almak gerekiyordu.

**Düzeltme (`v9f.js`, yama `mk_p45.py`).** `spawnAll` her çağrıdan sonra `coinTidy()` çalıştırır. Bu geçiş, yolun 45 m ilerisi kurulmuş her parayı bir kez denetler (`c.td`); o an para oyuncunun ~100 m önündedir, görüş alanında hiçbir şey yer değiştirmez.
- **Atlanan engeller** (alçak, çukur, sandık dışı küçük): şeritte koşu yüksekliğinde (zeminden 0,3–0,95 m) bir para doğal atlayışın içine düşüyorsa, o atlayıştaki bütün paralar kalkar. Yerlerine engelin ortasına oturan tek bir kavis konur. Kavisin yarı genişliği `max(speedFor·0,9·JUMP_V/GRAV, engel yarısı + 1)`, yüksekliği zıplamanın tepesini izler (zemin + 0,7 m'den zemin + 2,56 m'ye).
- **Tren, karşıdan gelen tren, duvar:** şeritte, tavanın altında kalan paralar burundan 0,25 sn + 0,5 m önce biter. Hareketli trende burnun yeri, oyuncu oraya vardığında olacağı yere göre hesaplanır.
- **Engelin içinde kalan paralar** kalkar.
- **Dokunulmayanlar:** yuvarlanan kütük, dikenli kütük ve şerit değiştiren engeller hareket ettiği için tuzak desenine aittir. Sandık yuvarlanınca kırılır, paraları ödüldür. Koşu sırasında oyuncunun yakınına konan paralara da dokunulmaz (yaratık düşürmeleri, atılma). Çatı paraları rampayla alınır, bu bilerek böyle.

**Ölçüm.** `coinlay.js` her parayı ~70 m önden bir kez inceler (tohum 1):

| | V9 (önce) | V9-F (sonra) |
|---|---|---|
| 0–12 km para | 3107 (258/km) | 3403 (283/km) |
| atlayışta yerde kalan (jump) | 193 (%6,2) | 0 |
| tren/duvar burnunda (nose) | 16 (%0,5) | 0 |
| engel içinde (in) | 0 | 0 |
| 12–24 km jump / nose | 191 (%8,4) / 13 (%0,6) | 0 / 0 |

V9'da jump sayısı ormanda 75, bataklıkta 50, saat kulesinde 38, kristalde 30'du.

`coinprobe.js` her paraya ilk 28 m'den ulaşıldığında botla onu almayı dener. Rahat oynayış ayarında (`GRID=6 NODROP=1`: 6 karede bir karar, havada yere çakılma yok) tohum 1, 0–12 km sonucu: V9'da 2687 paradan 101'i (%3,8), V9-F'de 3101 paradan 127'si (%4,1) alınamadı. V9-F'dekilerin 126'sı çatı yüksekliğinde: 117'si çatı parası, 9'u vagon üstündeki engellerin kavisi. Bunlar ölçüm artığıdır, çünkü bot 28 m önden yerde başlar ve o mesafede çatıya çıkamaz. Kalan biri, oyuncu iki şerit uzaktayken basamak bloğunun üstündeki paradır. V9'daki iki gerçek yer parası (blok burnundan 1–1,45 m önce) artık yok. Başka tohumlarda at sırtı paraları da alınamaz görünür; sebebi botun modelinin atın kaldırmasını bilmemesi.

**Testler (build/v9f):** adalet botu 1–6 × 12 500 m her tohumda hits 0, selfCheck []; `errs` temiz; `smoke` EXIT 0; `revive` 15/15 PASS. `coinshot.js` (`ARC=1`) kavisleri ekranda gösterir: araba, tahta boşluk, kütük, derin gölet, kazıklı çukur.

## V9: ilerleme, ses ve müzik (bitti, 2026-12-12)

Proje sahibi planlama listesinin 7. ve 8. maddelerini "eksiksiz" istedi. Soru-cevapla verilen kararlar şunlar. Kostümde **ikisi birden**: her karakterin üç kıyafet çeşidi olacak, ayrıca bütün karakterlerin giyebildiği izler; izler yıldız kırıntısıyla alınacak, birkaçı yalnız başarımla açılacak. Görevde **yalnız günlük 3 görev**: ödül altın ve yıldız kırıntısı, giriş serisi yok. Kut'ta **sabit fiyat, sınırsız**. Müzikte **makamlı chiptune**: 8-bit ses kalır; ezgiler Hicaz, Uşşak, Kürdi ve pentatonik dizilerde; dombra/kopuz çekişleri, kös ve gırtlak (hoomei) dem sesi var. Her dünyanın kendi parçası var; patron ve büyük olaylarda üstüne katmanlar biner.

Yeni dosyalar şunlar:
- Kaynak: `scripts/v9a.js`, `v9b.js`, `v9c.js`, `v9d.js`.
- Yamalar: `mk_p41.py` (V9-A), `mk_p42.py` (V9-B), `mk_p43.py` (V9-C), `mk_p44.py` (V9-D).
- Denetim betikleri: `scripts/v9ashot.js`, `v9bshot.js`, `v9cshot.js`, `v9dshot.js`.
- Görsel kontrol: `scripts/spectro.py` (müzik spektrogramları) ve `outfitsheet.js` / `outfitsheet.py` (16 karakter × 4 kıyafet sayfası).

### V9-A: günlük görevler ve başarımlar (`v9a.js`)
- **Günlük görevler:** telefonun takvim gününden tohumlanan üç görev gelir; aynı gün oynayan herkes aynı üçünü alır. Biri kolay, biri orta, biri zordur ve aynı türden iki görev çıkmaz. Görev havuzu `MIS`'te 16 tür:
  - koşu ve gün mesafesi, altın;
  - zıplama, kayma, güçlendirme, son vuruş, kıl payı;
  - puan, tökezlemeden koşmak, koşu sayısı;
  - Anka'ya binmek, iki dünya görmek;
  - "<günün karakteri> ile koşmak", altına dokunmadan koşmak.

  "TEK KOŞUDA" görevlerinde günün en iyi koşusu sayılır, öbürleri gün boyu toplanır. Biten görev hemen öder (`MIS_RW`: 150/300/600 altın ve 1/2/4 yıldız kırıntısı), hiçbir şeyin "alınması" gerekmez. Ödülü bir bildirim ve kendi sesi duyurur.
- **Başarımlar (`ACH`):** 40 genel başarım var. Bunlara karakter başına birer tane eklenir: "<AD> İLE TEK KOŞUDA 2 KM", bu da o karakterin TÖREN kıyafetini açar. Ömür boyu sayaçlar `SAVE.st`'de tutulur. Eski kayıtlar yükleme sırasında tamamlanır: koşu sayısı, en iyi mesafe ve defterde açık dünyalar sayılır. Başarımlar koşuda, koşu sonunda ve menüde denetlenir. Görülmemiş başarım varken menü düğmesi yanıp söner (`SAVE.achSeen`).
- **Yıldız kırıntısı:** önceden yalnızca Kristal Çekirdek'te çıkıyordu. Artık her patrona son vuruş +1 verir; görevler ve başarımlar da kırıntı verir.
- **GÖREVLER sayfası** menüde yer alır. İki sekmesi var: GÜNLÜK ve BAŞARIMLAR (kaydırmalı). Klavyede ←/→ sekme değiştirir, Esc kapatır.

### V9-B: kıyafetler, izler ve PAZAR (`v9b.js`)
- **Kıyafetler:** her karakterin dört kıyafeti var.
  - ASIL: karakterin kendi renkleri.
  - **KIŞ:** 1.000 altın.
  - **KÜL:** 2.500 altın.
  - **TÖREN:** başarımla açılır (o karakterle tek koşuda 2 km).

  Kıyafet, aynı modelin yeniden boyanmasıdır. Kahraman kurulurken her parçanın rengi `RECOL`'den geçer (`P()` içine yamalı). Renk, ton, doygunluk ve açıklığına göre bir role ayrılır: kumaş, koyu deri, beyaz kumaş, metal, altın süs ya da neredeyse siyah. Sonra kıyafetin o roldeki rengini alır. Ten (`SK` tablosu ve yüzlerin kendi tenleri), yüzler (`faceParts` RECOL kapalıyken kurulur) ve neredeyse siyah parçalar olduğu gibi kalır. Kaftan eteğinin köşe renkleri de aynı işlemden geçer.

  Menüde karakter adının üstündeki satır dört kıyafeti gezer. Kilitli bir kıyafet kahramanın üstünde önizlenir, yanında fiyatı ya da onu açan başarım yazar. Koşu her zaman giyili kıyafetle başlar.

  KÜL kıyafetinin süs rengi **yanık bakır**dır: ilk sürümde büyük altın yüzeyler (başlık, zırh) parlak turuncu yanıyordu.
- **İzler (`TRAILS`, 13 tane):** bütün karakterler giyer. Oyunun kendi parçacıklarıyla ayaktan ya da gövdeden saçılırlar: koşarken dünyada kalıp geride düşerler, menüde kameraya doğru süzülürler.
  - Sekizi yıldız kırıntısıyla alınır (6–12 kırıntı): KIVILCIM, YAPRAK, KUM, KAR, KÜL, ATEŞBÖCEĞİ, GÜL, KRİSTAL.
  - Beşi başarımla açılır: GÖLGE (TEMİZ YOL), ANKA TÜYÜ (ANKA'NIN DOSTU), ALTIN IŞIK (DESTAN: dokuz patron), KUT IŞIĞI (SÖZÜNÜN ERİ: 50 görev), KAF YILDIZLARI (KAF DAĞI: tek koşuda 24 km).
- **PAZAR** menüde GÖREVLER'in yanındadır ve iki sekmesi var:
  - İZLER: al, giy, çıkar ("İZ YOK").
  - KUT TILSIMI: **1.000 altına 1 Kut**; fiyat hep aynı, sınır yok.

  Yetmeyen altın ya da kırıntı kırmızı uyarı verir, başarılı alım altın renkli yazıyla bildirilir.
- **Kayıt:** `SAVE.outfit` ({karakter: indeks}), `SAVE.owned` (['karakter:indeks']), `SAVE.trail`, `SAVE.trails`. Bozuk kayıt onarılır. Bu sürümden önce kazanılmış başarımlar ödüllerini yine verir.

### V9-C: makamlı müzik motoru (`v9c.js`)
- **Diziler (`MAKAM`, sent cinsinden):**

  | Makam | Sentler |
  |---|---|
  | Hüseyni | 0 165 294 498 702 906 1065 |
  | Uşşak | 0 165 294 498 702 906 996 |
  | Saba | 0 165 294 400 702 792 996 |
  | Kürdi | 0 90 294 498 702 792 996 |
  | Nihavend | 0 204 294 498 702 792 1088 |
  | Hicaz | 0 113 385 498 702 883 996 |
  | Pentatonik | 0 316 498 702 1018 |

  Koma aralıkları (165, 1065 vb.) gerçek frekansla çalınır, Batı perdesine yuvarlanmaz.
- **Parçalar (`TRACKS.w[0..7]` + `TRACKS.menu`):** her biri 16 ölçüdür (A+B) ve 32 ölçü boyunca çalar. İkinci geçişte ezgiyi başka bir çalgı alır, üstüne ikinci ses biner.

  | Dünya | Makam, durak, tempo | Çalgı | Özellik |
  |---|---|---|---|
  | Harabe Ormanı | Hüseyni, la, 128 | zurna → kopuz | düyek usulü |
  | Zehirli Bataklık | Saba, re, 112 | ney → zurna | — |
  | Saat Kulesi | Kürdi, mi, 132 | 8-bit pulse → kopuz | saat tıkırtısı |
  | Kristal Çekirdek | Nihavend, do, 120 | çan → ney | — |
  | Kül Dağı | Hicaz, re, 140 | zurna | kös, sert davul |
  | Erlik'in Yeraltı | Saba, la (pes), 104 | ney → kopuz | ağır dem, kös |
  | Ak Buzul | pentatonik, mi, 124 | ney → kopuz | gırtlak demi, ıslıklı harmonikler |
  | Taklamakan | Hicaz, la, 150 | zurna → kopuz | **9/8 aksak** |
  | Menü | Uşşak, la (pes), 92 | kopuz → ney | sakin |

  Ses düzeyleri parça başına bir otobüs kazancıyla eşitlendi (`T.g`). Ölçü, 200 Hz üstündeki enerji: dünyalar ≈ 0,0095, menü daha kısık.
- **Çalgılar:**
  - zurna: 12,5 % darbe dalgası, geç gelen vibrato, legato kayış;
  - pulse;
  - ney: üçgen dalga ve nefes gürültüsü;
  - çan: 1 / 2,76 / 5,4 kısmileri;
  - kopuz/dombra: Karplus-Strong çekiş, önbellekli (`mzKS`);
  - davul ve kös: `mzDrum`, karakterler D d T K B t k h x s;
  - gırtlak demi (`mzDrone`): sürekli testere ve alt kare dalga → alçak geçiren → ünlü bant filtresi → Q 28'lik ıslık filtresi.
- **Katmanlar:** oyunun durumuna göre yumuşakça (1,2 sn'de) girer, 2,2 sn'de çıkar.
  - Patron kovalamacası ve SON VURUŞ (`bossHunting()`): oktav ikizi, ilk vuruşta kös, sekizlik davul, pes ostinato.
  - Anka uçuşu: tiz ney ve çanlar; büyük davul hafifler.
  - At sırtı: dörtnal kopuz ve dörtnal davulu.
  - Altın âlem: çan arpejleri.
  - Gölge âlemi: ezgi %45 kısılır, dem yükselir, kös girer.
- **Geçişler:** dünya değişince yeni parça bir sonraki ölçü çizgisinde girer. Araya kös ve yeni makamda yükselen bir zurna geçişi (`mzSting('world')`) girer. Ölüm ezgisi Saba'da inen bir kopuz, ney ve kös; rekor ezgisi bir Hicaz fanfarıdır. Canlanma kendi tremolosuyla parçayı yeniden başlatır. Menünün artık kendi müziği var. Müzik kapatılınca her şey susar.
- Test yardımcısı `mzOffline(key, bars, katmanlar, ezgi)`: bir parçayı `OfflineAudioContext`'te çizer; tepe, RMS, 200 Hz üstü RMS ve NaN değerlerini döndürür.

### V9-D: efektler, ortam, adım sesleri, karışım (`v9d.js`)
- **Karışım:** müzik bir ducking kazancından geçer (`AU._duck`). Ana çıkışta bir kompresör var: −12 dB, oran 4, atak 4 ms. Büyük sesler müziği kısa süre kısar (`DUCK` tablosu): çarpma, kilometre, canlanma, kükreme, patlama, gümbürtü, uluma, Kut, güçlendirme, rekor, görev, başarım, kapı, alım.
- **Ortam sesleri (`AMB_W`, `AMB_EV`):** her dünyanın kendi zemin uğultusu ve ara sıra gelen olayları var.

  | Dünya | Ortam olayları |
  |---|---|
  | Orman | kuş, yaprak hışırtısı |
  | Bataklık | kurbağa, kabarcık, sinek vızıltısı |
  | Saat Kulesi | uzak çan, cırcır, zil |
  | Kristal | uğultu ve çınlama |
  | Kül Dağı | çatırtı, lav fokurtusu |
  | Erlik | damla, zincir, inilti |
  | Ak Buzul | rüzgâr süpürmesi, buz çatırtısı |
  | Taklamakan | kum savruntusu, deve çanı |

  İki zincir arasında geçişli çalınırlar. Koşuda tam, menüde %55, âlemde %45 düzeyde çalarlar. Efektler kapalıyken susarlar. Düzeyleri ölçülerek ayarlandı: her dünyada 200 Hz üstü 0,0015–0,0035 aralığında (son ölçüm 0,0017–0,0022), yani müziğin kabaca beşte biri.
- **Adım sesleri (`STEPS`):** 11 zemin var: taş, tahta, su, çamur, pirinç, kristal, kül, kaya, kar, kum, çatı. Zemin dünyaya göre seçilir (`WORLD_STEP`). Ormanda zemin bölgesi belirler: taş yol, köprü, dere, harabe. Çatıda ve âlemde kendi sesleri var.

  Adımlar koşu döngüsünün ayak basma anına bağlıdır (`stepTick`: `PL.anim` her π'de bir). Havada, binekte ve ölüyken adım sesi çıkmaz. İnişte adım sesi 1,5 kat güçlü çalar.
- **Yeni sesler:** kristal dikenleri, alım, ret, giyme, sekme. Görev sesi bir Uşşak dombra süslemesi ve çandır; başarım sesi bir Hicaz zurna çağrısı, kös ve çandır. Oyunun çağırdığı 70 sesin hepsi var ve hepsi çiziliyor (`v9dshot.js` denetler).
- **Temel oyunda bulunan bir hata düzeltildi (`noise()`):** filtre frekansı patlamanın başında varsayılan 350 Hz'ten sıçrıyordu. Kazanç da başlangıçtan önceki alt örnekte 1'di. Bu yüzden bazı kısa gürültü seslerinde istenenin ~20 katı tıklama oluyordu: 0,04'lük bir patlamadan 0,42 tepe. Artık `f.frequency.value` ve `g.gain.value = 0` zamanlamadan önce atanıyor (`mk_p44.py`; `swell()` de aynı biçimde).

### Testler (build/v9)
Ölçümler build/v9 üzerinde, son sürümle alındı.

| Test | Sonuç |
|---|---|
| Adalet botu (1–6 × 12 500 m) | her tohumda hits 0, selfCheck [] |
| `errs` | temiz |
| `revive` | iki koşuda da 15/15 PASS |
| `smoke`, `death` | EXIT 0 |
| `bookshot` | eksik glif yok, hata yok |
| `canshot` | 20/20 |
| `v8cshot` | 59/59 ALL PASS |
| `runev` | 21/21 |
| `v9ashot` | 36/36 |
| `v9bshot` | 42/42 |
| `v9cshot` | 56/56 |
| `v9dshot` | 39/39 |

Ayrıntılar:
- `v9ashot`: görev zarı (aynı gün aynı görevler), ilerleme, ödeme, başarımlar, sayfa, kayıt onarımı, yeni gün.
- `v9bshot`: kıyafet satırı, önizleme, yetersiz altın, alım, TÖREN'in başarımla açılması, koşunun giyili kıyafetle başlaması, izler, PAZAR, Kut alma, kayıt.
- `v9cshot`, parça ölçümleri:
  - her dünya parçası 200 Hz üstünde 0,0095–0,0096, menü 0,0065;
  - saniyede 8–123 ses düğümü;
  - katmanlar: patron 0,0096 → 0,0152, at 0,0119, altın 0,0107; Anka'da RMS düşer; gölgede dem öne çıkar;
  - üç katman birden tepe 0,32.
- `v9cshot`, canlı akış: menü parçası, orman, Kül Dağı'na geçiş, Anka ve patron katmanları, canlanma, menüye dönüş, müziği kapatma.
- `v9dshot`:
  - oyunun çağırdığı 70 sesin hepsi var ve 74 sesin hepsi çiziliyor (NaN, kırpılma ya da sessizlik yok);
  - ortam düzeyleri; adım düzeyleri; saniyede 4,4 adım;
  - ormanda zemin bölgesi, Ak Buzul'da kar, çatı, âlem, havada adım yok;
  - çarpmada müziğin 0,40'a inip geri gelmesi, ölümde solma, efektler kapalıyken sessizlik.

Başsız Chromium'da ses donanımı yok: sesler `OfflineAudioContext` ile çizilip sayılarla ölçüldü. Gerçek kulak testi proje sahibinin telefonunda.

## Arkadaş karakteri: Can, SIR BEKÇİSİ (bitti, 2026-12-12)

Yeni dosyalar: `scripts/char_can.js`, yama `scripts/mk_p40.py`; denetim/çekim betiği `scripts/canshot.js`.

**Nereden geldi.** Proje sahibinin bir arkadaşı kendini oyuna koymak için "Tamgacı" adında bir mistik hacker tasarımı gönderdi. Proje sahibi tasarımı pek beğenmedi ve şu kararı verdi: karakter sıfırdan bir **siber güvenlikçi** olacak, ama çok gelecekçi değil; dünyamıza uyacak, yine de teknolojiden yoksun olmayacak ("hafif teknolojik"). Renkler bana bırakıldı ("havalı olsun"). Yüzün **karıncalı** (televizyon karıncası gibi) olması ilk mesajda istendi. Yüz sorusu ise cevapsız kaldı, o yüzden bu kısım benim yorumum. Oyundaki adı arkadaşın seçtiği **Can**. Arkadaşın takma adı oyunda geçmez.

**Tasarım.** Can, Saat Kulesi'nin son bekçisinin çırağı, kilit ve çark ustası; Erlik'in casuslarının kapılara vurduğu kara damgaları söküp kapıları yeniden mühürler. Teknoloji pirinç ve saat işi düzeyinde kalır: neon yok, bilimkurgu yeşili yok.
- **Baş:** koyu çivit keçe kapüşon. Ucu sırta yatar, omuzlara kısa bir pelerin iner. Kulak hizasında iki pirinç "dinleyici" disk var; sağdakinden kısa bir alıcı çubuk çıkar, ucunda kehribar bir boncuk.
- **Yüz:** pirinç çerçeveli, perçinli kara bir **ayna** (kam'ın toli'si). Üstündeki karınca canlıdır: 16×20'lik bir `CanvasTexture` saniyede ~15 kez yeniden çizilir. Karıncanın içinde bir şerit kayar, iki eğik **kehribar göz** durur. Gözler arada kırpışır ve kayar.
  - Patron kovalarken (`DNG.k`) ya da kahraman tökezlerken gözler **kırmızıya** döner ve karınca hızlanır.
  - Son vuruşta, bir de 7–12 sn'de bir, aynada Orhun yazısını andıran uydurma bir **rün** belirir. Bu bir boyun tamgası değildir: Tamgacı tasarımındaki kapüşon tamgası Kayı tamgasına benzediği için kullanılmadı (kural 8).
- **Sırt (oyun kamerasının gördüğü imza):** dişli kenarlı pirinç bir **şifre çarkı**.
  - Dış halka kemik renginde ve on iki işaretlidir. Kasa kilidi gibi tık tık on ikide bir döner; tehlikede daha hızlı döner.
  - İç halka çivit renginde ve sekiz kehribar pencerelidir. Ters yöne döner. Ortada anahtar deliği olan bir göbek var.
  - Uçuşta (`bowHold`) çark sol ele geçer.
- **Gövde:** kapitone çivit kaftan, deri kenarlı çapraz yaka, pirinç düğmeler. İki küçük asma kilitli deri koşum. Sol göğüste üç sinyal lambalı pirinç levha, dik deri yaka. Sırtta çarkın çapraz kayışları ve sol omza giden iki **bakır kablo**.
- **Kollar:** sol önkolda kemik tuşlu pirinç bir **bileklik**: 3×4 tuş, üçü yanık. Bu, Tamgacı'nın klavyesine bir selam. Bakır kablo omuzdan bu bilekliğe iner. Sağ elde **mühür çekici**: sapın ucunda enine bir silindir mühür, iki yüzü kehribar parlar.
- **Bel ve alt:** dişli biçimli pirinç toka, deri kese, bakır tel kangalı. Kalçada sallanan **anahtar halkası** (`hip` yuvası; beş anahtar). Koyu şalvar, pirinç tokalı çizmeler.
- **Etek:** 0,42 uzunluğunda çivit kaftan. Ön açıklık kömür rengi; etek ucunda kemik ve pirinç karelerden "sıfır-bir" gibi okunan bir şerit.
- **Palet:** çivit `0x23284a`, koyu çivit `0x151830`, kömür deri `0x2a2228`, pirinç `0xc8963c` / `0x8a6428`, bakır `0xb8683a`, kemik `0xe8e0cc`, kehribar ışık `0xffb347`.

**Son vuruş:** yeni sınıf `seal` (`FIN_CLS.can`). Kılıcın savuruş pozu kullanılır; zayıf noktaya kehribar bir mühür, davulunki gibi dönerek uçar. Vururken aynada rün yanar.

**Teknik.** `CHARS`'a 16. kayıt (indeks 15; kayıtlar hep sona eklenir, çünkü `SAVE.char` indekstir). `canDress` `restyle` ile bütün eklemleri değiştirir. Ayna yüzü `R.head`'e bağlı bir oval `CircleGeometry`'dir ve tek ortak malzemeyi kullanır: `CAN.mat = curveMat(MeshBasicMaterial({ map: CAN.tex }))`, yani yolun kıvrımına ve burguya uyar, ışıktan etkilenmez. Hayalet güçlendirmesinde kahramanın parlak parçaları gibi yerinde kalır.
- Çarkın iki halkası `R.bow` altındaki iki ayrı gruptadır (`RIG.can.r1` / `r2`).
- `poseRig` sarmalı (`canTick`) her karede karıncayı, kırpışmayı, rünü ve halkaları günceller. Başka karakterdeyken hiçbir şey yapmaz.
- Hikâye `CHAR_STORY.can` (Yol Defteri'nde 16/16). Ek bir küçük düzeltme: uzun büyük yazılar (ör. TEPEGÖZ'ÜN GÖZÜNE VURDUN!) beliriş animasyonunda ekranın iki yanından taşıyordu; büyüme artık ekran genişliğiyle sınırlı (`drawBig`).

**Testler (build/can2):**
- `canshot.js`: 20/20 PASS. Denetlenenler: tablo, hikâye, sınıf, aynanın başa bağlı olması, karıncanın kareden kareye değişmesi, kehribar gözler, tökezlerken kırmızı gözler, çark halkalarının dönmesi, çarkın sırtta durması, Tepegöz'e son vuruş (`seal`, rün, isabet), başka karaktere geçip geri dönme, hata yok.
- Diğerleri: `bookshot.js` (eksik glif yok, Can'ın sayfası sığıyor; betik artık bütün karakter sayfalarını geziyor), `charsheet.js` / `charmenu.js` çekimleri, `errs` temiz. Ayrıca adalet botu 1–6 × 12 500 m'de her tohumda 0 çarpma (noPlan 0, selfCheck boş), `revive` 15/15, `smoke` ve `death` EXIT 0.

**APK iş akışı:** V8-D…H push'unda `apk` işi kodumuz yüzünden değil, Maven Central'ın 429 "Too Many Requests" cevabı yüzünden düştü (Gradle bağımlılıkları inmedi). `uygulama.yml`'ye `setup-java` için Gradle önbelleği (`cache: gradle`) ve derlemeye bir kez, 60 sn sonra tekrar deneme eklendi.

## V8-H (bitti, 2026-12-12)

Yeni dosyalar: `scripts/v8h.js`, yama `scripts/mk_p39.py`; denetim/çekim betiği `scripts/runev.js`.

**Koşu olayları.** Her koşunun başında bir kez zar atılır; olay bütün koşu boyunca sürer. Oyuncunun ilk üç koşusu hep sakin geçer (`SAVE.runs > 3`), aynı olay arka arkaya gelmez (`RUNEV.last`). Ağırlıklar ve etkiler:
- **KIZIL AY** (2): gece gökyüzü kızıla döner, dolunay kan kırmızısı ve biraz daha büyük (ormanda ve kristalde gökyüzü shader'ının ayı `moonTint` ile boyanır, diğer diyarlarda `BIGMOON` sprite'ı), ay ışığı kırmızı, gece canlıları daha sık çıkar. Bonus: **gece altın ×2**. Erlik'in Yeraltı'nda ay görünmez, orada bonus da yok.
- **KÜL YAĞMURU** (2): sıcak gri pus, sönük turuncu güneş, sis 120 m'ye iner; kül taneleri ve aralarında birkaç kor yağar. Bonus: **puan ×1,25**.
- **PUS** (2): koyu sis (yakın 9 m, uzak 78 m), uzak tepeler sise gömülür, güneş solgun, ay ve kuzey ışıkları sisin içinde kaybolur. Bonus: **puan ×1,5**.
- **BEREKET** (1): gündüz altın ışık, yükselen altın kıvılcımlar. Bonus: **altın ×2**.
- **YILDIZ YAĞMURU** (2): gece daha mor bir gökyüzü, saniyede bir kayan yıldız, arada dörtlü yağmurlar. Bonus: **gece puan ×1,25**.
- **Sakin gün** (3): hiçbir şey.

Başta KAÇ!'ın ardından olayın adı ve bonusu büyük yazıyla gelir; HUD'da mesafenin altında olayın adı ve bonusu durur (bonus beklerken, ör. gündüz Kızıl Ay'da, gri). Gökyüzü değişimi ilk 2,5 sn'de yumuşakça gelir. Olaylar yalnızca gökyüzüne, ışığa, sise ve altın/puan çarpanına dokunur; yol, engeller ve planlayıcı aynı, yani adalet değişmez. Puan çarpanı altın toplamaya, kilometre ödülüne ve koşulan mesafeye uygulanır (`runEvScoreK`; kayan yazılardaki büyük ödüller `mult()` ile kalır, ekranda küsuratlı sayı çıkmasın diye). Altın çarpanı `realmCoinK` sarmalında.

**Teknik.** `startRun` sarmalı zarı atar (`runEvRoll`), `resetRun` sarmalı olayı temizler (menüye dönünce iz kalmaz). Işık `updateLighting` sarmalında (`runEvLight`), her karede ışık hesaplandıktan sonra çalışır: `SKYT`/`SKYH`, `hemi`, `sunL`, sis ve uzak bant renkleri her kare baştan hesaplandığı için birikme olmaz. Adım `updatePowerups` sarmalında (`runEvStep`: kayan yıldızlar, gece canlısı sıklığı). Kül taneleri ve altın kıvılcımları HUD tuvalinde, oyunun piksel boyunda (2–3 px) çizilir (`runEvFx`): dünyada parçacık olarak çizildiklerinde bir oyun pikselinden küçük kalıp kontur geçişinde kayboluyorlardı. Test için `RUNEV.force = 'kizil'` vb. bir sonraki koşuyu o olayla başlatır.

**Testler (build/v8h, son sürüm):** `runev.js` 21/21 PASS (zar: ilk üç koşuda olay yok, arka arkaya aynı olay yok, 20 000 atışta dağılım; her olayın bonusu gündüz ve gece, kırmızı ay ve büyük ay, yeraltında ay yok, pus mesafesi, kül/kıvılcım çizimi, menüde temizlik, hata yok). Adalet botu 1–6 × 12 500 m: hepsinde hits 0 (gerçek olmayan 2, 2, 3, 3, 2, 3), noPlan 0, selfCheck []. **Tam tur** 1–3 × 27 500 m (sekiz diyar + karışık ikinci turun başı): hits 0, noPlan 0. Döngü sırası: 200 tohumda ikinci tur 200 farklı sıra, hepsi geçerli permütasyon, sınırda aynı diyar 0. Canlanma 15/15 PASS; ölüm ve duman EXIT 0; errs temiz; dört yeni diyarın denetimi (`k8shot.js`, aşağıda) son derlemede de her diyarda 12/12 PASS (patronlar 352, 306, 457 ve 348 m'de açılıyor).

## V8-D…G (bitti, 2026-12-12)

Yeni dosyalar: `scripts/v8d.js` (ortak altyapı), `v8d_kul.js`, `v8e_erlik.js`, `v8f_ak.js`, `v8g_tak.js`; yamalar `mk_p35.py` (V8-D: yeniden adlandırmalar, paletler 6–9, v8d.js + Kül Dağı), `mk_p36.py` (Erlik), `mk_p37.py` (Ak Buzul + gökyüzü shader'ında kuzey ışıkları), `mk_p38.py` (Taklamakan); genel diyar denetimi `scripts/k8shot.js <kök> <çıktı> <tema 4..7>`.

**Ortak altyapı (v8d.js).**
- Kıta dört diyardan sekize çıktı: Kristal Çekirdek'ten sonra Kül Dağı (tema 4, 12–15 km), Erlik'in Yeraltı (5, 15–18), Ak Buzul (6, 18–21), Taklamakan Çölü (7, 21–24). Çölün sonunda Kaf Dağı ufukta yükselir; ona varmak turu bitirir (KAF DAĞI!, +100 altın).
- İlk tur hikâyenin sırasını korur. Sonraki her tur sekiz diyarı yeni bir sırayla dağıtır (`loopOrder`, `RUN8.seed` her koşuda yeni); iki turun sınırında aynı diyar gelmez. Ormanın Tepegöz'ü ormanı nereye düşerse izler (`tgNext`).
- Yeni bir diyar `k8Reg(th, kit)` ile takılır. Kit bütün dünya tablolarını doldurur: ad, tabela, bölüm adları, gökyüzü, ışık (`light(N, elev, p)`), renk ayarı, engel türleri, çöküş zemini, şarkı, kovalayan, patron yuvası, desenler. Kitin kurucuları karo, yakın/arka/uzak dekor, blok ve vagonlar, rampa, basamak, uzak silüetler, yol ve zemin dokuları, biyom tuzakları (G Y O), küçük düşman (E) ve büyük olayı devralır. Kayıt olmayan diyar bir kardeşinin görünüşünü ödünç alır (`K8_BASE`).
- `under: true` (Erlik) güneşi, ayı, yıldızları, bulutları ve gökyüzü canlılarını kapatır. `tweak(nightF)` diyarın ışıktaki son sözü; ör. karda fener havuzu ×0,4, çölde ×0,55.
- **Büyük olay:** her diyarın kendi olayı var, yaratık kovalamacası gibi planlanıyor (takvimli saldırılar, yolu gösteren altınlar, doldurulmuş boşluklar). Dünyanın 1734. metresinde başlar, âlemden sonra, attan önce gelir; içindeyken kendi gökyüzü, ışığı ve parçacıkları yükselir (`BIO`, `bioPlan`, `bioLight`). Büyük olayı olan diyarda âlem yalnızca erken gelir.
- Ortak kurucular: `k8PitB` (çukur), `k8StepB`, `k8RampB`, `k8VentObj` / `k8VentAn` (yaklaştıkça kaynayıp fışkıran menfez), `k8RollObj` / `rollAcross` (yandan yuvarlanan), `swingBob` (sallanan), `k8FallAn` (gökten kırmızı işaretli şeride düşen).

**Dört diyar** (her birinde kendi zemin kuralı, büyük olayı, patronu ve küçük düşmanı):
- **Kül Dağı** (V8-D): bazalt sütunlu yol, kızgın lav çatlakları; tütüp duran bir dağın altında kül ve demirci ocakları. Tuzaklar: ateş menfezi (G), sallanan erimiş demir potası (Y), yuvarlanan kızgın kaya (O). Küçük düşman: Kor Kertenkelesi çatlaktan şeride sıçrar (zıpla). Patron: Temir Han'ın Ateş Devi, lav ırmağında belinden yukarısı (demir fırlatır, ateş duvarı, yanan zincir); son vuruş "ATEŞ DEVİ LAVA DEVRİLDİ!". Büyük olay: **YANARDAĞ PATLIYOR!** (ateş bombaları; her biri tek şeridi soğumuş kabuk bırakan lav akıntıları). Şarkı 136 bpm.
- **Erlik'in Yeraltı** (V8-E): kemik kenarlı, amber runlu kayrak yol; sarı kükürt asidi çukurları. Gökyüzü yok, mağara yarasaları var. Tuzaklar: tavandan damlayan asit (G), sallanan kafes (Y), yuvarlanan kafatası (O). Küçük düşman: yerden şeride yükselen Kormos ruhu (şerit değiştir). Patron: Erlik'in Elçisi, kemik pelerinli, demir boynuzlu maskeli kara gölge (asit, yerden eller, zincir); son vuruş "ELÇİNİN MASKESİ KIRILDI!". Büyük olay: **MAĞARA ÇÖKÜYOR!** (düşen sarkıtlar; her biri tek şeridi kemik taşlı bırakan asit seli). Şarkı 104 bpm.
- **Ak Buzul** (V8-F): sıkışmış kar yolu, tekerlek izleri, buz lekeleri; buz çatlağı çukurları; köknarlar, yurtlar, dilek ağacı, balballar. Gece teal-mor kuzey ışıkları (`aur` uniform'u; âlemde ve tipide sönük). Tuzaklar: buz gayzeri (G), sallanan buz sarkıtları (Y), yuvarlanan kar topu (O). Küçük düşman: buz kurdu karın içinden şeride atlar (şerit değiştir); kırağıdan bir canavar, kurt simgesi değil. Patron: Buz Canavarı, ev büyüklüğünde çömelmiş buzul hayvanı (buz kütlesi, buz dikenleri, kuyruk); son vuruş "BUZ CANAVARI PARÇALANDI!". Büyük olay: **ÇIĞ GELİYOR!** (yuvarlanan buz blokları; her biri tek şeridi açık bırakan kar kaymaları). Şarkı 112 bpm. Renk tablosunun adı `BZ`, çünkü `AK` bataklığın eski tablosuna ait.
- **Taklamakan Çölü** (V8-G): kum altında küçük düzensiz taş döşeme, kum dalgaları, deve izleri; bataklık kumu çukurları; uzakta kumullar, yardanglar ve serap. Haki palet, gece mor gölge. Tuzaklar: kum fışkırığı (G), sallanan küpler (Y), çalı yuvarlağı (O). Küçük düşman: yoldan şeride yükselen kum cini (şerit değiştir). Patron: Kum Cini, kumulun içinden yükselen dönen kum hunisi (kaya, kum dalgası, kırbaç); son vuruş "KUM CİNİ DAĞILDI!". Büyük olay: **KUM FIRTINASI!** (şeride kayıp duran hortumlar; her biri tek şeridi açık bırakan kum yığınları). Şarkı 126 bpm.

**Bu aşamada düzeltilenler:** Erlik'in runları kırmızı tehlike işaretine benzediği için amber, sönük ve uzun yapıldı; karodaki kor şeritleri kaldırıldı. Omuzlardaki lekeler yalnız sol omuza çiziliyordu (`blotches` x=0'dan çizer; `translate` ile düzeldi, aynı kalıp üç diyarda da var). Ak Buzul'da gündüz yol şeftali görünüyordu (renk ayarı soğutuldu, güneş kısıldı), gece fener havuzu karda patlıyordu (`tweak` kancası). Kurt önden bir yumru gibi görünüyordu (dörtte üç poz, dikenler, büyük gözler). Taklamakan'da yol dama tahtası gibiydi (küçük taşlar ve yumuşak kum ile baştan yapıldı); gece zeytin yeşiline dönüyordu (haki palet ve mor gece rampası); serap düzlemi ekranı beyaza boğuyordu (daraltıldı, yoldan 41 m'den uzağa alındı).

**Testler:** her diyar için `k8shot.js` 12/12 PASS (kayıt, her türün modeli, kendi yol/zemin/uzak bant/şarkı, gündüz ve gece yol, patronun açılışı ~350 m'de, her saldırı, son vuruşun açılıp vurması, büyük olayın 1734 m'de planlanması ve gökyüzü, G/Y/O tuzakları, küçük düşman ve sıraları, hata yok). Adalet botu her diyar için ayrı (`START=<diyar başı − 50> node scripts/bot.js build/<ad> 1 6 <diyar sonu>`): Kül, Erlik, Ak Buzul, Taklamakan 6'şar tohumda hits 0, noPlan 0.

## V8-C (bitti, 2026-12-11)

Yeni dosyalar: `scripts/v8c.js`, yama `scripts/mk_p34.py`; çekim/denetim betiği `v8cshot.js`. `revive.js` değişti (aşağıda).

**Patronlar baştan ve düşman gibi.**
- Her dünya patronuyla açılır: ormanda Tepegöz 500 m'de (`tgNext`), bataklıkta Evren, saat kulesinde Karakuş, kristalde Yelbegen 300 m'de (`CR_SLOTS`). Zümrüdüanka patrondan sonra (820–1600 m), âlem ondan sonra. Anka uçuşunun altına başka olay planlanmaz.
- Hepsinin gözü kırmızı; kükreme KAÇ! yazısı ve ekran kenarında kırmızı tehlike çerçevesiyle gelir (`drawDanger`, `dangerPulse`).

**SON VURUŞ.** Kovalamaca bitince patron yolun önüne atılır; zaman yavaşlar (`FIN.slow` → `timeScale`) ve zayıf noktasında (Tepegöz'ün gözü, yılanın başı, cadının yüzü, kuşun başı, Yelbegen'in büyük başı) altın bir nişan durur. Herhangi bir kaydırma ya da dokunuş vurur: kahraman kendi silahıyla (kılıç, yay, tüfek, davul, bira kupası, mim yayı) vurur, patron yoldan savrulur, +3000 × çarpan ve +25 altın. Iska bir şey kaybettirmez. O bölüm engelsiz tutulur (kovalamacanın kapanış treni sonra başlar), vuran kaydırma aynı zamanda güvenli bir hareket olur.

**Kovalayan her dünyada başka:** ormanın Gölge'si, Batak İyesi, Çark İyesi, Kristal Sürüsü (`CHASE`, `chaserName()`). Dört yeni dünyanın kovalayanları da tabloda hazır.

**Küçük düşmanlar (desen harfi `E`):** bataklıkta zehirli kurbağa şeride sıçrar (zıpla), saat kulesinde bronz bekçi şeride adım atar (şerit değiştir), kristalde örümcek ipiyle iner (kay). Hepsinden önce kırmızı halka (`cr_markvis`).

**Düzeltmeler.** `frameDt` artık `update` içinde atanıyor (önceden hiç atanmıyordu; gerçek zamanlı sayaçlar her karede 1/60 sn sayıyordu). Örümcek bacakları 0,85'e küçüldü; son vuruş nişanı her ekran oranında görünür alanda.

**Test değişikliği.** `revive.js`'in Kut toplama adımı 900 m'ye atlıyordu; V8-C'de Anka penceresi 820 m'de başladığı için atlama Anka'yı hemen planlıyor, yol desensiz kalıyor ve tılsım yerleşmiyordu. Adım artık 600 m'ye atlıyor, Anka'yı yapılmış sayıyor, 240 kare bekliyor ve tılsımı kahramanın yüksekliğine getiriyor (tanrı kipi kahramanı çatıya çıkarmış olabiliyor).

**Testler (build/v8c):** v8cshot ALL PASS; errs temiz. Adalet botu 1–6 × 12500: hepsinde hits 0; gerçek olmayan isabet 0, 3, 4, 4, 3, 2; noPlan 0; selfCheck []. Canlanma 15/15 PASS. Ölüm ve duman EXIT 0.

## V8-B (bitti, 2026-12-11)

Yeni dosyalar: `scripts/v8b.js` (Yol Defteri), yama `scripts/mk_p33.py`; çekim betiği `bookshot.js`. `v8a2.js` V8-A'dan kalanlar için değişti.

**Yol Defteri.** Ana menüde YETENEKLER'in yanında (artık ikisi ortanın iki yanında) **YOL DEFTERİ** düğmesi; okunmamış sayfa varsa üstünde yanıp sönen bir nokta.
- İki sekme: **SİSLER KITASI** (12 sayfa: başlangıç, Gölge, sekiz dünya, Zümrüdüanka, Kaf Dağı) ve **YOLCULAR** (15 karakterin her birine kendi kültürüne uygun kısa bir hikâye).
- Hikâye sayfaları oynayarak açılır: bir dünyaya ilk varışta (`worldCard` sarmalı) o dünyanın sayfası, Zümrüdüanka'nın sırtında bit 8, döngünün sonunda (Kaf Dağı) bit 9. Açılanlar `SAVE.bk`, okunanlar `SAVE.bkRead` bit alanlarında. Kilitli sayfada başlık "? ? ?", bir asma kilit ve "BU SAYFA HENÜZ BOŞ…" diye başlayan bir satır. Yeni sayfa açılınca dünya kartının altında "YOL DEFTERİNE YENİ SAYFA" yazar (`uiBusyBands` bu satırı da tanır; büyük yazılar üstüne binmez).
- Henüz eklenmemiş dört dünyanın (Kül Dağı, Erlik'in Yeraltı, Ak Buzul, Taklamakan) sayfaları şimdiden yazılı; o dünyalar gelince kendiliğinden açılacaklar (bitler 4–7).
- Kullanım: oklar, kaydırma, klavyede ←/→ ya da A/D sayfa, ↑/↓ ya da Tab sekme, Esc/Backspace geri. Android geri tuşu `window.__pxMenuBack` ile kitabı kapatır.
- Yazı tipi yalnızca büyük harf: metinler `trUp` ile büyütülür (i→İ, ı→I). Fontta Â/Î/Û, tırnak ve noktalı virgül yok; metinler buna göre yazıldı. Asit için yeşil denmedi ("köpüren sarı gölcükler"; CLAUDE.md kural 5).
- Panel genişliği en fazla 300 px, ölçek 1; yükseklik en uzun sayfaya göre ayarlanır (en uzunu 10 satır, W 390'da).

**V8-A'dan kalanlar.**
- Gece yarasaları: kahverengi-kızıl gövde, kor rengi gözler, daha alçak ve yakın uçuş (y 5–7,5, z -18…-12); eskiden gece göğünde nokta gibiydiler.
- Balıkçıllar daha büyük (`EV_SCALE.heron` 3,0) ve daha yakın; yarasa ölçeği 2,8.
- Dünyadaki büyük küreler ve kubbe kapakları köşeli (düz normal): `MB_LOD` açıkken 0,25 m'den büyük küreler ve yarım küreler. Kahraman iskeleti pürüzsüz kalır.

**Testler (build/v8b):**
- bookshot: eksik glif yok; Enter menüyü bozmuyor (gerçek tuş basımı ile; sentetik `dispatchEvent` dinleyici sırasını karıştırıyor), varış sayfaları açıyor ve kaydediyor, sekme/kaydırma/ok tuşları/geri tuşu çalışıyor, YETENEKLER sayfası bozulmadı, kitap dışına dokunmak bir şey yapmıyor; errors [].
- skyshot: 7 stüdyo + 12 dünya karesi, errors []. Köşeli küreler için önce/sonra kareleri: kırılma yok.
- errs: temiz. Adalet botu 1–6 × 12500: hepsinde hits 0; gerçek olmayan isabet 2, 2, 3, 0, 1, 1; noPlan 0; selfCheck [].
- Canlanma: 15/15 PASS. Ölüm: üç döngü de doğru (tökezleme → ölüm → canlanma teklifi). Duman: dört dünyaya da ulaşıldı, EXIT 0.

## V8-A (bitti, 2026-12-11)

Yeni dosyalar: `scripts/v8a.js` (Kut ışığı), `scripts/v8a2.js` (tema düzeltmeleri, gökyüzü canlıları), yama `scripts/mk_p32.py`; çekim betikleri `kutshot.js`, `skyshot.js`, `lookcmp.js`.

**Kut ışığı (yanıp sönme yerine).** Kahraman korunurken artık görünüp kaybolmuyor (`Rg.root.visible` hep açık). Bunun yerine:
- Altın kenar ışığı: kahraman malzemesi `MAT.hero` (`kutPatch`, `uKut`); `MAT.vcRig` kullanan kahraman parçaları ve atkı/etek buna geçer (`kutAdopt`). Bloom maskesi de aynı ışıktan.
- Ayakta 30 parçalı altın halka: koruma azaldıkça parça parça söner, bitince 16 kıvılcımla dağılır. Korunurken yükselen altın zerreler.
- Canlanmada gökten 0,18 sn'de inen ışık sütunu, sonra 0,85 sn'de incelip söner (`kutPillar`, `doRevive` sarmalı).
- Atılma (`DASH.t`) kendi koruması; ona halka çizilmez.
- Canlanma geri sayımında ekran ~1,5 sn bembeyaz kalıyordu (eski hata: `flash` yalnızca `updateEvents`'te azalıyordu, `count` durumunda o çalışmıyor); `kutStep` artık orada da azaltıyor.
- Biten mıknatıs ve kalkan son 2 saniyede yanıp sönmek yerine küçülerek solar (`puEndK`).

**Tema düzeltmeleri (ölçüm + göz: `lumscan` 30 kare, `lookcmp` önce/sonra).**
- Bulutlar: pürüzsüz küre kümeleri yerine düz ve koyu tabanlı, köşeli (ico) yığınlar (`cloudGeo`). Dünya başına ton (`CLOUD_TINT`: bataklıkta yeşilimsi gri sis, saat kulesinde kül, kristalde leylak) ve biçim (bataklıkta daha basık). Yan durmaları için y dönüşleri ±0,35 rad'a sınırlandı: uçtan görünen yığın sütun gibi duruyordu.
- Büyük ay: 256 px pürüzsüz küre yerine 28 px, dört düz tonlu, piksel kraterli ay (`bigMoonCanvas`).
- Kristal yol: şerit çizgilerindeki neon tüpler yerine koyu bir oluğa oturmuş üçer kesik kristal; kenar ışıkları daha sönük (`nebulaRoadCanvas` içinde).
- Engellerin turuncu kenarı gece 0,62'ye iner (`uObK`; okunabilirlik gündüz aynı).
- Gece ışığı: kafa spotu sıcak meşale rengi (0xffe4bc) ve %30 daha zayıf. Kahramanın ışık havuzunun kendi malzemesi var; fenerlerin 0,55'i (`LANPOOL`, opaklık çizim anında ayarlanır çünkü `MAT.pool` karenin sonunda değişiyor). Ormanda yolu bembeyaz yakıyordu.
- Kristal dünyanın gezegeni zaten pikselliydi, dokunulmadı.

**Gökyüzü canlıları.** Tüm kuşlar köşeli (oktahedron gövde, kutu tüyler). Kanat iki parçalı: kol ve el. Sağ kanat `scale.z = -1` ile aynalanır; y'de 180° döndürmek geriye süpürülmüş tüyleri öne çevirirdi. El yukarı vuruşta katlanır, aşağı vuruşta açılır (`evFold`). Sürüler çırpma ile süzülme arasında yumuşak geçer (`evFlap`). Tünekteki kargalar kanatlarını yanlarına indirir.

| Dünya | Gündüz | Gece |
|---|---|---|
| Orman | kuzgun sürüsü, berkut (altın kartal), V düzeninde ak kuğular | yarasalar |
| Bataklık | gri balıkçıllar, ak kuğular | yarasalar, yol kenarında ateşböcekleri |
| Saat kulesi | kuzgunlar, kuleler arasında dönen ebabiller, berkut | yarasalar |
| Kristal | ışıklı kristal pervaneler (göz lekeleri ve kanat kenarı parlar) | aynı |

- Kanat çırpma hızları: kargalar 10,5 rad/sn, yarasalar 21 (34'tü), berkut süzülürken kanatlar hafif yukarıda.
- Yeni modeller `EV_NAMES` ile önceden derlenir (ilk çıkışta takılma yok).

**Testler (build/v8a):**
- errs: temiz.
- Adalet botu 1–6 × 12500: hepsinde hits 0; gerçek olmayan isabet 2, 2, 0, 1, 1, 0; noPlan 0. (Bot sonda özet JSON'u `shots/` klasörüne yazamayınca "FAIL ENOENT" basıyor; klasör yoksa önce `mkdir shots`. Oyunla ilgisi yok.)
- Canlanma: 15/15 PASS. Ölüm: döngüler doğru. Duman: dört dünyaya da ulaşıldı (çift tökezleme sonrası "run" kalkan yüzünden, beklenen). `app/www` errs: temiz.
- `kutshot`: sütun, kenar ışığı, halkanın sönmesi; errors []. `skyshot`: 7 stüdyo + 12 dünya karesi, errors [].

## V7 (bitti: A–D, 2026-12-11)

**Proje sahibinin V7 isteği (özet; asıl mesaj argolu olduğu için burada özetlendi):** kalıcı ilerleme, 360° burgu yol ve anlık dünya değişimi, planlanmış büyük olaylar (planlama listesindeki 5. madde: Zümrüdüanka uçuşu ve at sırtı). Güçlendirmeler toplanan parayla geliştirilebilsin: ayrı bir bölüm ("yetenekler gibi"), örneğin kalkan her seviyede birkaç saniye daha uzun sürsün, en fazla 5 seviye. Güçlendirmeler çok seyrek gelmeye başladı, buna bakılsın. Yeni karakterler (hepsi araştırılarak, görünce hangi milletten olduğu anlaşılacak geleneksel kıyafetlerle, bizim dünyamıza uygun savaşçılar): Arap; Cengiz Han (adı yalnızca "Kaan", iki kılıç, kendisi gibi giyinsin; miğfer olsa da olur olmasa da); İngiliz (sarışın); Viking; Hasan Sabbah dönemi Haşhaşi (yüzü kapalı); korsan; Çinli (geleneksel kıyafet); Afrikalı (ırkçı çağrışım olmadan); Mısır firavunu; uzun çoraplı, elinde bira, turuncu sakallı Alman; Fransız mim. Kıpçak ve diğer eski karakterler "tuhaf duruyor", daha detaylı olsun.

**Sorulan sorular ve cevaplar:** yükseltme parası → **altın**; yeni karakterler → **hepsi baştan açık**; Afrikalı karakter → **Dahomey Amazonu (Agojie)**; Arap karakter → **çöl savaşçısı (Bedevi)**.

| Aşama | Konu | Durum |
|---|---|---|
| V7-A | Güçlendirme sıklığı: V6'da güçlendirme yalnızca sıradan bir desenden sonraki boşluğa düşüyordu, Kut da bir güçlendirmenin yerini alıyordu; ölçüm: 466 sn'de 6 güçlendirme (~78 sn'de bir). Artık her bölümden sonra boş bir yer aranıyor (boş şerit ya da vagon çatısı): koşunun 20–26 sn'sinde bir güçlendirme, Kut kendi saatiyle ayrıca. Ana menüde **YETENEKLER**: altınla her güçlendirme 5 seviyeye kadar uzar (mıknatıs +2,5 sn, kalkan +6 sn, güvercinler +1,2 sn, süper zıplama +2,5 sn her seviyede; fiyatlar 400 / 1200 / 2800 / 5500 / 9500 altın; `SAVE.upMag/upShd/upJet/upSj`) | bitti (`mk_p28.py`, `v7a.js`) |
| V7-B | 15 karakter aynı iskelette: ortak gövdeye gerçek eller, diz kapakları, katmanlı omuzluklar; eski karakterler detaylandı; 11 yeni karakter, hepsi baştan açık: Kaan (Cengiz Han görünümü, iki kılıç), Bedevi çöl savaşçısı, İngiliz şövalye, Viking, Haşhaşi, korsan, Çinli, Agojie, firavun, Alman bira bayramcısı, Fransız mim | bitti (`mk_p29.py`, `v7b.js`) |
| V7-C | **Zümrüdüanka:** her dünyanın başında (260–760 m) kuş arkadan iner, kahramanı sırtına alır, 11 sn yolun üstünde taşır (altında güvercin uçuşunun fiziği: bot ve çarpışma değişmez). **At sırtı (Kırat):** at yanına gelir, kahraman eyere sıçrar; çit ve vagon dizisi; at bir çarpmayı karşılar (kahraman düşer, koşu bitmez). Gece feneri at sırtında atın başının önüne taşınır (`rideLamp`; yoksa atın kafasını beyaza yakıyordu) | bitti (`mk_p30.py`, `v7c.js`) |
| V7-D | **Âlem kapısı + 360° burgu yol:** büyük bir halkadan geçince dünya tek karede değişir: zemin ve yol kenarı kaybolur, yol âlemin göğünde sürer. **Altın Gök Rüyası** (bulut denizi, yüzen adalar ve altın köşkler, alçak büyük güneş; altınlar ×2) ve **Gölge Âlemi** (uçurum, kara kaya parçaları, yukarıdan sarkan kuleler, kızıl taçlı kara güneş; puan ×2) sırayla gelir. Kapıdan biraz sonra yol kendi ekseni etrafında tam tur döner (yalnızca para dizisi var; dönen yolun altında sarmal çizer), çıkışta +1000 × çarpan; sonra âlemde normal desenler, çıkış halkasıyla eve dönüş | bitti (`mk_p31.py`, `v7d.js`) |

### Dünya içindeki olay takvimi (V7-D'de yeniden düzenlendi)

Bir dünya 3 km. V6'da: Anka yeri yoktu, yaratık ~800 m ve ~1800 m'de (her karşılaşma ~700–900 m sürüyor). V7-C'de at sırtı 2330–2720 m penceresine konmuştu ama `scripts/evplan.js` ile ölçünce doğal bir koşuda **at hiç gelmiyordu** (ikinci yaratık o pencereyi her seferinde yiyordu; V7-C'nin testleri atı `jump` ile çağırdığı için görülmemişti). Âlem de at da ~350 m istiyor; ikisine birden yer yoktu. Karar (V7-D): ikinci karşılaşması birincinin tekrarı olan dünyalarda (ormandaki ikinci Tepegöz kovalamacası, ikinci Karakuş, ikinci Yelbegen) tekrar kaldırıldı, yerine âlem ve at sırtı geldi. Bataklık iki farklı yaratığını (Evren, Albastı) koruyor; orada âlem ve at yok.

| Dünya | Sıra (yaklaşık, m) |
|---|---|
| Orman | Anka 420–700 → Tepegöz 800–1270 → Altın âlem 1560–2000 → at 2100–2430 |
| Bataklık | Anka 350–710 → Evren 850–1660 → Albastı 1800–2650 |
| Saat Kulesi | Anka 370–740 → Karakuş 820–1640 → Gölge âlemi 1900–2400 → at 2420–2900 |
| Kristal Çekirdek | Anka 370–790 → Yelbegen 810–1640 → Altın âlem 1910–2400 → at 2500–2920 |

Âlem türü bu "boş" dünyalar arasında sırayla değişir (orman altın, saat kulesi gölge, kristal altın, sonraki orman gölge…). Kurallar `v7d.js`'teki `bigPlan` / `realmPlan` / `bigFree` / `realmKind`'da; yaratıklar âlem bitmeden başlamaz (`crPlan` sarmalayıcısı). Yeni bir büyük olay eklenecekse önce `node scripts/evplan.js build/<ad> 1 16000` ile dünya başına yer ölç.

### V7-D teknik notları

- **Burgu yalnızca görseldir:** `twistPatch` her `toon` / `curveMat` malzemesinin vertex shader'ına `bendPatch` ile birlikte eklenir; dünya uzayında yol ekseni etrafında (yükseklik `TW_H`) döndürür: eksene `TW_R0` (10 m) içindekiler tam, `TW_R1`'de (13 m) sıfır. Oyun mantığı, çarpışma ve bot dönüşü görmez. Gökyüzü aynı açıyla yolun kaybolma noktası etrafında döner (`uSR`). **Kural:** yeni bir malzeme bu yamalardan geçmezse burguda yerinde kalır.
- Âlemde zemin, dekor, parıltı ve yol kenarı nesneleri gizlenir (yaratık nesneleri hariç); dönüşte bütün karolar yeniden kurulur (`realmHideWorld`).
- Âlem modelleri `MAT.vcRig` kullanır (`MAT.vcOb`'un turuncu tehlike kenarı yalnızca engellerde).
- LUT'a iki palet eklendi: 4 (altın rüya: lavanta gölgeden kremaya, kehribar, gül/şeftali, fildişi altın), 5 (gölge âlemi). Gökyüzü shader'ı iki âlemi kendisi çiziyor (`uRealm`).
- Âlem bölgesinde güçlendirme yerine para konur (`addPU`, `puSpotY` sarmalayıcıları).

### Son test (V7, build/v7d)

**build/v7d = kökteki `index.html`, 2026-12-11.**

- **Adalet botu:** tohum 1–6 × 12,5 km, **0 çarpma**; `noPlan` 0. Dokunulmazken olan, gerçek sayılmayan temaslar tohum başına 0–4.
- **`evplan.js`:** tohum 1–2 × 16 km. Her dünyada Anka var. Bataklık dışındaki dünyalarda âlem ve at sırtı geliyor, bataklıkta iki yaratık (yukarıdaki tablo).
- **Doğal koşu:** olaylar gerçekten oynanıyor: Anka taşıması 472. m'de, âlem 1569–2005 m'de, at sırtı 2116–2423 m'de.
- **`v7dshot.js both`:** iki âlemde de kapı, giriş, burgu (θ 0 → 2π), çıkış ve eve dönüş çekildi; sayfa hatası yok.
- **Diğer testler:** errs temiz; revive 15/15 PASS; ölüm döngüsü doğru; smoke bütün dünyalarda geçti.

V7-A/B/C'nin kendi testleri (`upshot`, `charsheet`, `charmenu`, `ridesheet`, `v7cshot`) o aşamalarda temiz geçti.

**Görsel ayarlar:**
- Altın rüyada yol önce camgöbeği/beyaz, buz gibi görünüyordu. Paletteki gök mavisi dilim fildişi altınla değiştirildi ve ışık biraz kısıldı.
- Kameraya yakın geçen halkalar koyu lacivert şeritler çiziyordu. Halka yarıçapı 8,8 m'ye, burgu yarıçapı 10/13 m'ye çekildi.
- Kapı parlaması 0,22'ye indi.

**Telefonda bakılacaklar:** burgunun hızı ve mide bulandırıp bulandırmadığı (dönüş 5,5 U ≈ 5,5 sn), âlemdeki okunabilirlik (özellikle gölge âleminde engeller), olay sıklığı (ikinci yaratığın kaldırılması hissediliyor mu).

## V6 kaydı (A–H)

**V6-H sonunda kökteki `index.html` V6-H'nin doğrulanmış sürümüydü** (V6-G + Kristal Çekirdek boş yol düzeltmesi), `work/index.html` ile aynıydı; o sürüm claude.ai artifact'ında da yayındaydı; arkadaş sürümü `app/www` (bkz. aşağıda V6-H). `bash scripts/build_v2.sh <ad>` depodaki dosyalardan `work/index.html`'i birebir yeniden üretir (kontrol edildi). Ayrıntılı çalışma notları: `docs/V6_NOTES.md`.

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
| V6-H | proje sahibinin ayrı isteği: detaylı tam kontrol, iOS/Android'e kurulabilir arkadaş sürümü, planlama listesi | bitti (`mk_p27.py`, `mk_app.py`, `android/`, `.github/workflows/uygulama.yml`) |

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

### V6-H'de yapılanlar (tam kontrol + telefona kurulum)

Proje sahibinin isteği: "Tüm kontrolleri yapmanı rica ediyorum. Oyunu iOS ve Android'de indirilebilir hale getirelim, arkadaşlar ile kendi aramızda oynarız. Kontrolden sonra neler yapabileceğimizi listele, planlama yapalım. Kontrolü detaylı yap." Verdiği kararlar: arkadaş sürümünde **her canlanma 1 Kut** (test çipi gizli); iPhone için **Safari → Ana Ekrana Ekle** (PWA); Android için **APK + Ana Ekrana Ekle**.

- **Tam kontrol (v6g3 üzerinde):** adalet botu tohum 1–12 × 12,5 km; olay kaydıyla tohum 13–14 (8/8 karşılaşma, 0 çarpma); sayfa hatası taraması; duman testi; ölüm döngüsü; canlanma (hepsi PASS); arayüz stresi (360×640 ve 412×915); yoğunluk (tohum 1–2); güçlendirme, karakter ve hareket görüntüleri (gözle kontrol edildi); 36 km sızıntı testi (yığın 250→271 MB'de duruyor, doku 89'da sabit, geometri artışı her turda azalıyor: sızıntı yok); karo maliyeti.
- **Bulunan 1 (düzeltildi, `mk_p27.py`):** Kristal Çekirdek'te her 500 m'de bir ışınlanma kapısı var. Kapının önüne uzun bir vagon sahası (32–52 satır, 200–300 m) denk gelince planlayıcı sahayı atıp yalnızca kısa bir altın dizisi bırakıyordu: 200–270 m boş yol (8–12 sn). Artık saha bir sonraki kapıdan önce bitecek kadar kısaltılıyor (`yardEnd`) ve bir desen kapı yüzünden atılırsa kapıya kadar karışık ritimle dolduruluyor. Sonuç: tohum 1–2'de en uzun boşluk 12 sn'den 5 sn'nin altına indi; kalan 4–5 sn'lik boşluklar bilinçli nefes yerleri (dünya kapıları, yaratık girişleri).
- **Bulunan 2 (açık):** v6g3'te tohum 9, 2798 m'de (orman sonu, vagon deseni `c..|cBB|LBB|…`) 2 yandan çarpma verdi, bot o anda plan bulamadı. Aynı tohumla 5 kez yeniden koşturuldu, 24 tohumluk orman taraması (72 km) ve v6h'nin 12 tohumluk regresyonu yapıldı: tekrar etmedi. Neden yeniden üretilemedi: botun başlamasından önce menüde geçen kare sayısı makinenin yüküne bağlı ve rastgele sayı dizisini kaydırıyor; koşular birebir tekrar etmiyor. `scripts/botdump.js` artık bot başlarken tohumu yeniden kuruyor ve ilk gerçek çarpmada çevredeki bütün engelleri, karşılaşma durumunu yazıyor; bir dahaki sefere düzen yakalanır. (Yeniden tohumlamaya rağmen koşular hâlâ birkaç kare oynuyor; tam determinizm için oyunda zamana bağlı başka bir kaynak daha var, bulunmadı.)
- **Arkadaş sürümü:** `scripts/mk_app.py` kökteki `index.html`'den `app/www`'yi üretir: three.js yanında (internetsiz çalışır), canlanma kuralı Kut'a sabit, duraklat menüsünden CANLANMA çipi kalktı (panel kısaldı), PWA manifesti (tam ekran, dikey), iOS ana ekran etiketleri, service worker (index ağdan, gerisi önbellekten; çevrimdışı çalışır), Android kabuğu için `__pxBack` / `__pxSleep` / `__pxWake` kancaları. İkonlar oyunun kendi kahramanından (`scripts/iconshot.js` + `scripts/mk_icons.py`, kaynaklar `app/ikon_kaynak/`). `app/www/indir.html` arkadaşlar için kurulum sayfası.
- **Android:** `android/` küçük bir Java WebView kabuğu (Capacitor yerine; bağımlılık yok, her şey elimizde): dosyalar APK içinden `https://appassets.androidplatform.net/` adresiyle sunulur (localStorage kalıcı), tam ekran + dikey kilit + ekran kararmaz, kamera çentiği kadar boşluk bırakılır, geri tuşu koşuyu duraklatır / duraklatmadan devam ettirir / sonuç ekranından menüye döner / menüde uygulamayı kapatır, arka plana geçince oyun durur ve ses kesilir. İmza anahtarı `android/pixrun-arkadas.keystore` bilerek repoda (her yeni APK eskisinin üstüne kurulsun diye); gizli değil, Play Store için yeni ve gizli bir anahtar gerekir. Java kaynağı yerelde Android 15 (API 35) çerçeve kütüphanesine karşı derlenip denetlendi; tam Gradle derlemesi bu ortamda yapılamadı (dl.google.com kapalı), GitHub Actions'ta yapılıyor.
- **Yayın:** `.github/workflows/uygulama.yml` main'e her push'ta `app/www`'yi GitHub Pages'e koyar ve APK'yı derleyip `v1.<n>` adıyla Releases'e ekler (en son APK: `releases/latest/download/pixrun.apk`). Pages'in bir kez açılması gerekir: repo Settings → Pages → Source: **GitHub Actions**.
- **Tarayıcı testi (app/www):** dış istek yok; `testRev` kilitli `false`; geri tuşu kancaları doğru durumlara geçiyor; Kut'suz ölünce teklif yok, oyun bitiyor; 2 Kut'la canlanınca 1 Kut kalıyor; manifest ve ikonlar 200; sayfa hatası yok.

**Son test (V6-H, build/v6h = kökteki `index.html`, 2026-12-11):** adalet botu tohum 1–12 × 12,5 km: **0 çarpma** (gerçek olmayanlar dahil 0); olay kaydıyla tohum 13 ve 14'te sekiz karşılaşmanın sekizi tetikleniyor, 0 çarpma; sayfa hatası yok; duman testi bütün dünyalarda geçti; ölüm/canlanma/yeniden başlama döngüsü doğru; canlanma testi 15/15 PASS; arayüz stresi 360×640 ve 412×915'te hatasız; yoğunluk tohum 1–3: boş yol %67–70, olaylar arası p80 1,0–1,4 s, en uzun boşluk 5,7 sn (önce 12 sn). Repodaki dosyalardan `work/index.html` birebir yeniden üretiliyor (kontrol edildi).

### Sonra

- **Telefondan geri bildirim:** 120 Hz ekranda FPS ve otomatik kalite kademesi, yoğunluk (vagon/engel sıklığı yeterli mi), yaratıkların okunabilirliği ve sıklığı, yeni animasyonların tekrar edip etmediği, karakter seçimi.
- Geri bildirime göre ince ayar (ör. `genTrains` payı, yaratık sıklığı, renk dengesi).
- Sıradaki işler: en üstteki "Planlama listesi" (proje sahibi seçecek). Oradaki 5. ve 6. madde (Zümrüdüanka + at sırtı, burgu yol + âlem) V7'de yapıldı.
- Arkadaş sürümü hazır (V6-H): her yeni sürümde `python3 scripts/mk_app.py` + push yeter, APK ve site kendiliğinden güncellenir. Mağazalara (Play Store / App Store) çıkmak istenirse: gizli yeni imza anahtarı, AAB, gizlilik politikası; iOS için Apple geliştirici hesabı.
- Artifact: slug `e822a34b-388e-45d0-a4d5-f3c0e2bfbfa7`, herkese açık (yayınlarken `shared_live: "public"`, `artifact_title: "Pixrun"`); son yayın V9-F para düzeni (sürüm 1797062803-74a7, 2026-12-12; ondan önce V9 1797058854-d869, Can / Sır Bekçisi 1797042099-1d2d, V8-H 1797039132-4e1d). Bu oturumun hesabı artifact'ın sahibi; V8-A…H, Can, V9 ve V9-F buradan yayınlandı. Başka bir hesaptan yayınlanamaz (bkz. "Yeni ortamda ilk iş").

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

## Yol haritası (V5-1'de yazıldı; 1, 2, 6 ve 8. maddeler V6'da yapıldı; güncel liste en üstte "Planlama listesi")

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
8. **En son:** test modu canlanmayı kapat, APK yap. **Yapıldı (V6-H), planlanandan farklı:** test modu yalnızca arkadaş sürümünde kapalı (`mk_app.py`), geliştirme sürümü test modunda kalıyor; APK Capacitor yerine bağımlılıksız kendi WebView kabuğumuzla (`android/`).

## Nasıl çalıştık

Her aşama şöyle ilerledi: plan ve sorular → onay → uygulama (yeni bir `scripts/mk_pNN.py` yaması) → hata taraması, duman testi, adalet botu, ekran görüntüleriyle görsel kontrol → telefonda denenecek yere yayın → telefondan geri bildirim → ince ayar. Büyük tasarım kararları hep sorularak alındı. Geliştirme sürümü claude.ai'da bir artifact olarak yayınlanıyordu (önceki hesapta); arkadaş sürümü GitHub Pages ve Releases'ten dağıtılıyor. Yeni ortamda geliştirme sürümü için kendi artifact'ını aç.

Yeni bir Claude Code oturumu açarken `wilsonbia7/pixrun` reposunu seç (`main`); `CLAUDE.md` otomatik okunur. Başlangıç için Claude'a şunu söylemek iyi olur: "docs/DEVIR_NOTU.md'yi oku, özellikle en üstteki 'Yeni ortamda ilk iş' bölümünü. V6-H bitti (tam kontrol + arkadaş sürümü). Önce GitHub Pages ve push iznini kontrol et, sonra planlama listesinden hangisiyle başlayacağımızı bana sor."
