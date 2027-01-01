# Pixrun

Telefonda dikey oynanan bir sonsuz koşu ve patron savaşı oyunu. Karanlık, masalsı bir dünya net çizimlerle ve gerçek ışıkla canlanır; yazılar eski atari oyunlarından kalma piksel harflerdir. Ana menüden 18 hazır karakterden biri (maskeli Kıpçak savaşçısı, Hun okçusu, Kaan, Viking, Agojie, firavun, Börü Alp, Umay Kamı…) ya da oyuncunun kendi yaptığı SENİN KAHRAMANIN seçilir; karanlık fantastik dünyalarda koşuyor, tuzaklardan ve yaratıklardan kaçıyor, Zümrüdüanka'nın sırtında uçuyor, Kırat'la dörtnala gidiyor, bir halkadan geçip altın ya da gölge âleme düşüyor ve yolun kendi etrafında döndüğü burgudan geçiyor. Toplanan altınla güçlendirmeler YETENEKLER sayfasından 5 seviyeye kadar uzatılıyor; her gün üç yeni görev, 56 başarım, karakter başına üç kıyafet, PAZAR'da izler ve Kut tılsımı var. Her dünyanın kendi makamında bir chiptune parçası (Hüseyni, Saba, Kürdi, Nihavend, Hicaz, pentatonik, 9/8 aksak), kendi ortam sesleri ve zemine göre adım sesleri var. HTML + Three.js r188; modeller ve resimler `veri/` klasöründe.

<img src="docs/ekran/v53_menu.jpg" width="31%" alt="Ana menü">
<img src="docs/ekran/v53_kosu.jpg" width="31%" alt="Koşu: Harabe Ormanı">
<img src="docs/ekran/v53_buzul.jpg" width="31%" alt="Koşu: Ak Buzul">
<img src="docs/ekran/v53_patron.jpg" width="31%" alt="Patron savaşı: Tepegöz">
<img src="docs/ekran/v53_kahraman.jpg" width="31%" alt="Kahraman sayfası">
<img src="docs/ekran/v53_yurt.jpg" width="31%" alt="Yurt">

## Hemen oyna

`index.html` dosyasını bir tarayıcıda aç (yanındaki `veri/` klasörüyle birlikte; internet gerekmez). En iyisi telefonda dikey ekranda denemek. Masaüstünde ok tuşları da çalışır.

Kontroller: sağa/sola kaydır = şerit değiştir, yukarı = zıpla, aşağı = kay (havadayken aşağı = hızlı iniş); hareketler parmağı kaldırmadan art arda da yapılır. Patron savaşında sol başparmak yürür, sağdaki düğmeler vurur, yuvarlanır ve yetenek kullanır, çift dokunuş = hızlan. Ölünce "CANLAN" (geliştirme sürümünde test modu: sınırsız; arkadaş sürümünde her canlanma 1 Kut). Sağ üstteki FPS göstergesi ve kalite kademesi telefon testinde rapor edilecek değerlerdir.

## Arkadaşlarla oyna (telefona kur)

Arkadaş sürümü `app/www/` klasöründe: oyunun aynısı, yalnızca **her canlanma 1 Kut tılsımı ister** (test çipi yok), three.js yanında gelir (internetsiz çalışır), ana ekran simgesi ve çevrimdışı önbellek vardır.

- **Kurulum sayfası:** https://wilsonbia7.github.io/pixrun/indir.html (oyunun kendisi: https://wilsonbia7.github.io/pixrun/)
  (GitHub Pages açık; her `app/` değişikliği push'lanınca "Uygulama" iş akışı siteyi günceller ve `v1.<çalıştırma no>` adıyla yeni bir APK yayınlar. Skor tablosu, canlı yarış ve çevrimiçi profil yalnızca bu adreslerde ve APK'da çalışır.)
- **iPhone / iPad:** Safari ile aç → Paylaş → Ana Ekrana Ekle. Simgeden açınca tam ekran çalışır; bir kez açtıktan sonra internetsiz de olur.
- **Android:** kurulum sayfasındaki "APK İNDİR" (en son APK: https://github.com/wilsonbia7/pixrun/releases/latest/download/pixrun.apk), indirince dokun, "bilinmeyen uygulamalar" iznini ver. İstersen Chrome → ⋮ → Ana ekrana ekle de olur.

Nasıl üretiliyor:

```bash
python3 scripts/mk_app.py     # index.html → app/www (Kut kuralı, yerel three.js, manifest, ikonlar, service worker)
git push                      # .github/workflows/uygulama.yml: app/www'yi GitHub Pages'e koyar, android/'dan APK derleyip Releases'e ekler
```

`android/` küçük bir Java WebView kabuğudur (Capacitor yok): oyun dosyaları APK'nın içinden sabit bir https adresiyle sunulur (kayıtlar güncellemelerde silinmez), tam ekran, dikey kilit, ekran kararmaz, geri tuşu koşuyu duraklatır / devam ettirir, uygulama arka plana geçince oyun durur ve ses kesilir. İmza anahtarı (`android/pixrun-arkadas.keystore`) bilerek repoda: her yeni APK eskisinin üstüne kurulsun diye. Gizli değildir; Play Store'a çıkılacaksa yeni ve gizli bir anahtar gerekir.

## Klasörler

| Yol | Ne |
|---|---|
| `index.html`, `veri/` | Oynanabilir son sürüm (`work/index.html`, modelleri ve resimleri ayrılmış; ikisi yan yana durmalı) |
| `work/index.pre_p6.html` | Derleme zincirinin başladığı taban dosya |
| `work/index.html` | Derleme çıktısı (temiz, yayınlanan dosya) |
| `work/index.v010.html`, `index.v011.html`, `index.pre_*.html` | Eski sürümlerin anlık görüntüleri (tarihçe) |
| `art/*.py`, `art/out/` | Blender (bpy) ile üretilen modeller ve paketlenmiş çıktıları (V33, V34: patron ve kahraman heykelleri) |
| `scripts/mk_p6.py … mk_p130.py` | Sırayla uygulanan yamalar: her aşama bir yama |
| `scripts/mk_v42a.py … mk_v42n.py`, `art/v42/`, `art/v50/` | V42-V53 yamaları ve resimleri (taban: V41; hepsi `work/index.html` içinde) |
| `scripts/*.js` (builder/pose/v43a–e, v51, v11a … v29a vb.) | Yamaların içine enjekte ettiği oyun kodu parçaları |
| `scripts/build_v2.sh` | Tam derleme: tabandan başlayıp bütün yamaları uygular |
| `scripts/build_test.py` | Yerel test derlemesi (yerel three.js + `--debug` kancaları) |
| `scripts/bot.js`, `botcore.js` | Adalet botu: her tuzağın kaçınılabilir olduğunu kanıtlar |
| `scripts/smoke.js`, `errs.js`, `death.js`, `revive.js`, `trapshots.js`, `herocard.js`, `obgallery.js` | Duman testi, hata taraması, ölüm döngüsü, canlanma/Kut akışı, ekran görüntüleri |
| `patches/` | Erken aşamaların (v0.11 öncesi) yamaları, tarihçe |
| `orig/index.html` | Projenin ilk hali |
| `vendor/three/r188/` | Three.js r188 (MIT) ve nasıl paketlendiği; eski r159 kopyası `vendor/three/package/` altında |
| `app/www/` | Arkadaş sürümü (PWA + APK içeriği), `scripts/mk_app.py` üretir; `app/src/` şablonlar, `app/ikon_kaynak/` ikonların kaynak görüntüleri |
| `android/` | APK kabuğu (Java WebView, Gradle); `.github/workflows/uygulama.yml` derler |
| `docs/DEVIR_NOTU.md` | **Projenin bütün hikâyesi, kararlar, kurallar, yol haritası. Önce bunu oku.** |
| `scripts/mk_v54a.py … mk_v54d.py`, `scripts/v54*.js` | V54 yamaları (taban: V53; henüz `work/index.html` içinde değil) |
| `docs/PLAN_V10.md` | V10'dan V54'e istekler, kararlar ve her aşamanın sonucu |
| `docs/SUPABASE.md` | Çevrimiçi arka uç: tablolar, kurallar, proje sahibinin çalıştırdığı SQL blokları |
| `docs/tasarim/` | Tasarım girdileri (Nebula 50 nesne listesi) |
| `CLAUDE.md` | Claude Code bu repoda açılınca otomatik okur: çalışma kuralları + mimari |

## Derleme

```bash
bash scripts/build_v2.sh v5a      # work/index.html'i baştan üretir, build/v5a/ içine debug derleme koyar
python3 scripts/split.py work/index.html .     # oynanabilir sürümü güncelle (index.html + veri/)
python3 scripts/mk_app.py         # arkadaş sürümünü (app/www) yeniden üret; push'tan önce şart
```

Derleme deterministiktir: repodaki dosyalardan `work/index.html` birebir aynı çıkar (kontrol edildi).

## Testler (Node + Playwright + Chromium)

```bash
node scripts/errs.js build/v5a                    # sayfa hataları (boş çıktı = temiz)
node scripts/smoke.js build/v5a shots/smoke       # bütün dünyalarda duman testi + ekran görüntüleri
node scripts/death.js build/v5a shots/smoke       # tökezleme / ölüm / canlanma teklifi / yeniden başlama döngüsü
node scripts/hptest.js build/v11a 7               # can barı, eşik saldırıları, karşı vuruş, saldırılarda bot
node scripts/stktest.js build/v11b                # dokunuşla vuruş, KUSURSUZ, menzil, kırılmayanlar, darbe efektleri
node scripts/slctest.js build/v11c                # patron kesme: iki set, PARÇALANDI, kısmi kesik, kaçış, tuş
node scripts/eqtest.js build/v12b                 # eşyalar: silah aileleri, zırh, efsunlar, TEÇHİZAT, arkadaş sürümü
node scripts/chesttest.js build/v12b              # sandıklar: olasılık, aile, seviye atlama, anahtar, görünüş
node scripts/vistest.js build/<ad>                      # V34: gizli sanılıp çizilen parça var mı (yol + 11 patron)
FAST=30 node scripts/v33test.js build/<ad> shots/v33   # V33: diyar düzeni, zincir kaydırma, yeni savaş, 66 saldırının farklılığı, ganimet, demirci, hikâye
node scripts/taptest.js build/<ad> 360 780              # V35: her sayfada her düğmeye gerçek dokunuş (320 568 ile de)
node scripts/bossx.js build/<ad> 0                      # V35: saldırı karşılama ve altın parçalar (patronlar 0-3 dörtte bir)
node scripts/fin.js build/<ad> tg,evren                 # V35: son öfkeler: kazanılır, kaybedilir, kendi akar
node scripts/v13test.js build/v13c                # SENİN KAHRAMANIN, zırhın modelde görünmesi, XP, seviye, yetenek ağacı, sayfalar
node scripts/v14test.js build/v14c                # yoldaşlar: her birinin gücü, satın alma, başarıyla kazanma, arkadaş sürümü, sayfa
node scripts/v15ctest.js build/v28h              # V15-V19: bölüm sonu seçimleri, gölge ikiz, YILDIZ VADİSİ, yoldaş savaşçı, hayalet yarışı
node scripts/v16test.js build/v28h; node scripts/v17ctest.js build/v28h; node scripts/v18atest.js build/v28h; node scripts/v18btest.js build/v28h; node scripts/v19atest.js build/v28h
node scripts/v23atest.js build/v28h; node scripts/v23btest.js build/v28h   # çevrimiçi: skor, canlı yarış, profil (ağ sahte)
node scripts/v26test.js build/v28h                # hikâye bölümleri, diyar kapısı, haftalık tohum
node scripts/v29test.js build/v29a                # V29: anahtar pozlu koşu döngüsü, ayak sesi-temas eşleşmesi, şerit yatışı, kalkış, iniş, toz
node scripts/v30test.js build/v30a                # V30: aksiyon koşusu, hız çizgileri, ardıl görüntü, ışık huzmesi, sis, hava, Türkçe işaretler
node scripts/textlint.js build/<ad> 360 780       # her sayfada değen/taşan yazı, eksik harf (0 bad olmalı; 320 568 ve 390 844 ile de)
node scripts/animsheet.js build/v29a shots/an 0; python3 scripts/animsheet.py shots/an an.png   # koşu, şerit, zıplama, kayma kare şeritleri
node scripts/monkey.js build/v28h 7 1500          # maymun testi: rastgele dokunuşlar, sayfa hatası / NaN / yığılma yok
node scripts/revive.js build/v5a shots/r          # canlanma ve Kut tılsımı akışı: hepsi PASS
node scripts/bot.js build/v5a 1 6 12500           # adalet botu: 6 tohum, 12,5 km; beklenen: hits 0
node scripts/trapshots.js build/v5a shots/t1      # tuzak, Tepegöz ve ped sahneleri
node scripts/density2.js build/v5a 1 12000        # bölüm türüne göre yoğunluk (boş yol %, olaylar arası süre)
node scripts/v6fshots.js build/v5a shots/cr       # yaratık karşılaşmaları (tanıtım, kovalamaca, her saldırı)
node scripts/v6gshots.js build/v5a shots/g        # Kristal Çekirdek engelleri, pedleri ve dekorları
node scripts/botdump.js build/v5a 1 4 12500       # bot.js + ilk gerçek çarpmada yolun dökümü (engeller, karşılaşma durumu)
node scripts/gaps.js build/v5a 1 12000            # yoğunluk + 3,5 sn'den uzun her boşluk ve çevresindeki planlayıcı kararları
node scripts/evplan.js build/v5a 1 16000          # her dünyada büyük olayların yeri: Anka, yaratık, âlem, at sırtı
node scripts/v7dshot.js build/v5a shots/d both    # âlem kapısı, 360° burgu ve çıkış (altın + gölge)
node scripts/kutshot.js build/v5a shots/k          # canlanmada Kut ışığı
node scripts/skyshot.js build/v5a shots/g          # gökyüzü canlıları: stüdyo + her dünyada uçuşlar
node scripts/bookshot.js build/v5a shots/b         # Yol Defteri (hikâye kitabı)
node scripts/v8cshot.js build/v5a shots/c8         # V8-C düşmanlar: patron takvimi, son vuruş, kovalayanlar, küçük düşmanlar
node scripts/k8shot.js build/v5a shots/k4 4         # V8-D…G bir diyar (4 Kül, 5 Erlik, 6 Ak Buzul, 7 Taklamakan): kayıt, yol, patron, büyük olay, tuzaklar
START=11950 node scripts/bot.js build/v5a 1 6 15000 # bir diyarın adalet botu (diyar başından 50 m önce başlar)
node scripts/bot.js build/v5a 1 3 27500             # tam tur: sekiz diyar + karışık ikinci turun başı
node scripts/runev.js build/v5a shots/ev            # V8-H koşu olayları: zar, bonuslar, gökyüzü, HUD
node scripts/v7cshot.js build/v5a shots/c both    # Zümrüdüanka uçuşu ve at sırtı
node scripts/ridesheet.js build/v5a shots/rs      # at ve kuş, binicisiyle, birkaç açıdan
node scripts/charsheet.js build/v5a shots/ch      # 16 karakterin önden / arkadan / yakın çekimleri (tek karakter: sona ,15)
node scripts/canshot.js build/v5a shots/can       # Can: tablo, ayna yüzün karıncası ve gözleri, çark halkaları, mühürle son vuruş
node scripts/upshot.js build/v5a shots/u          # YETENEKLER sayfası ve satın almalar
node scripts/v9ashot.js build/v5a shots/a         # V9-A günlük görevler, başarımlar, GÖREVLER sayfası
node scripts/v9bshot.js build/v5a shots/vb        # V9-B kıyafetler, izler, PAZAR, Kut alma
node scripts/v9cshot.js build/v5a shots/vc        # V9-C müzik: makamlar, parçaların ses düzeyi, katmanlar, canlı akış
node scripts/v9dshot.js build/v5a                 # V9-D sesler: hepsi var mı, ortam/adım düzeyleri, ducking
node scripts/coinlay.js build/v5a 1 12000          # para düzeni: atlayışta yerde kalan / tren-duvar burnunda / engel içinde para (hepsi 0)
GRID=6 NODROP=1 node scripts/coinprobe.js build/v5a 1 12000 out.json   # bot her parayı rahat oynayışla almayı dener
ARC=1 node scripts/coinshot.js build/v5a shots/p 3  # atlanan engellerin üstündeki para kavisleri
```

Dalda bekleyen (V54, `v42-ornek`, 2027-01-01): güçlü savaşçı hareketi, dalgalı tempo, evrede değişen meydan, birleşen saldırılar, kopan parça, 11 bitiş sahnesi, hızlı başlayıp yavaşlayan gelişim, yeni durak sonu ekranı. Yayın proje sahibinin onayını bekler. Ayrıntı `CLAUDE.md` V54.

Son durum (V53, yayın 2026-12-30): V42'den V53'e kadar her şey yayında: net görüntü (piksel ızgarası yok), dokuz diyarın yeni resimleri, karanlık akşam havası, oynayarak öğreten öğretici, kendi efsunuyla düşen eşyalar ve tek ekranlık çanta (SIRALA, çift dokunuşla kuşanma), bağlanan yetenekler, tutunulan ve uçuran engeller, baştan çizilen eşya, sandık ve menü, akıcılık çalışması. three.js r188. Sırada arkadaşların denemesi var; telefonda hız henüz ölçülmedi. Ayrıntı `CLAUDE.md` V42-V53.

Önceki durum (V40, 2026-12-23): diyar artık yanından geçiyor. Ufuktaki dev yapılar uzakta doğup büyüyor ve geçip gidiyor, yol kıvrılıyor ve inip çıkıyor, yol kenarı 110 metrede bir karakter değiştiriyor ve her koşu farklı diziliyor.

Önceki durum (V39, 2026-12-23): koşu ve savaş canlandı. Kahramanın pelerini rüzgârla dolar, vuruşlar tok; yolda geyik ve manda sürüleri, yolun üstünden geçen dev, akıncılar ve altın çuvallı bir hırsız var, her diyarın kendi küçük düşmanı var, yolun yüzü değişiyor. Bosslar nefes alıyor, vuruşta sarsılıyor, konuşuyor. Yolda altı insanla karşılaşılıyor (konuşur, armağan verir), hikâyenin 27 kısmının her biri kısa bir konuşmayla açılıyor. Koşu bitince ne kazanıldığı ve en yakın hedef görünüyor.

Önceki durum (V38, 2026-12-23): yeni tasarım tamamlandı. Ana menü artık uçurumda duran gerçek piksel kahraman, uzakta yürüyen dev ve atari harfleriyle açılıyor. 16 kahraman gerçekçi oranlı yeni gövdeleriyle koşuyor; dokuz diyarın her birinin kendi dev ufku, dolu yol kenarı, yolu ve sis üstünde köprüleri var. Bosslar gerçekten dev: her diyarın kendi savaş meydanı, temiz savaş ekranı, büyük vuruş efektleri ve sinema gibi son vuruş geldi (kurallar aynı). İç sayfaların hepsi gerçek bir yer oldu: ustanın çekiç salladığı demirhane, pazar tezgâhı, kahramanın çadırı, aksakalın yurdu, patronun kapısı, sandık mağarası, gece obası, kâtip masası ve ata taşı.

Önceki durum (V37): ana menü baştan yapıldı. Arka plan, Blender'da kurulup ışığı hesaplanan bir gece obası: ateş gerçekten sahneyi aydınlatır, kahraman kilimin üstünde durur. Logo, düğmeler, levhalar ve simgeler de modellendi; ana sayfada tek büyük düğme, altta beş yer var. Başlık yazısı Cinzel.

Önceki durum (V36, 2026-12-22): menü titremesi ve koşudaki sarsıntı kaynağında giderildi, kare başına iş yarıdan aza indi. Koşu, ayağın yoldaki izinden başlayarak yeniden canlandırıldı. Arayüzün yazıları (El Messiri başlıklar, Commissioner metin) ve bütün sayfaların düzeni yenilendi. Kahraman başları, miğferler, zırh parçaları ve GÖLGE patronu Blender'dan çıkıyor; GÖLGE'nin artık kendi gövdesi var.

Önceki durum (V35, 2026-12-22): oyunun görüntüsü HD-2D oldu: 3D aydınlanan dünya diyarın kendi paletiyle piksel ızgarasına çizilir, üstüne yumuşak ışık biner. Arayüz baştan: piksel yazılar, Blender'dan çıkan arka resimler, altta beş yer (PAZAR, KAHRAMAN, YOL, MEYDAN, YURT), yeni pazar, envanter, demirci, sandık açılışı ve koşu içi ekranlar. Patron savaşları derinleşti: kızıl parıltıda saldırı karşılama, her patronda kırılınca bir saldırısını götüren iki altın parça, patron başına ayrı bir son öfke sahnesi, BİTİR! son vuruşu ve üç nişan.

Önceki durum (V34, 2026-12-22): 10 patronun gövdesi Blender'da tek deri olarak yontuldu; 19 kahramanın kıyafeti, çizmesi, kolu ve gövdesi heykelden geçti, gölgeleri Blender'da pişirildi (kıyafet renkleri değişmeden). Kahramanın çizim yükü beşte bire indi. Dokuz diyarın kovalayanı küp bulutundan gerçek yaratığa döndü. Oyunun belleği üçte bir, ormandaki üçgen yükü yarı yarıya azaldı. Tepegöz'ün savaşlarda hep kapalı duran gözü düzeltildi.

Önceki durum (V33, 2026-12-22): engeller, yol kenarı, meydanlar, eşyalar ve efekt gövdeleri Blender ile baştan yapıldı. Diyarlar 1,5 km oldu ve her biri patronuyla bitiyor; patron savaşı serbest hareketli, kombolu ve yetenekli yeni bir motorda, 11 patronun 66 saldırısı birbirinden farklı. Kazanınca üç eşyadan biri seçiliyor; seviye, nitelik, yetenek ağacı, demirci ve takımlarla kahraman gelişiyor. Koşuda parmağı kaldırmadan art arda hareket edilebiliyor.

Önceki durum (V32, 2026-12-22): Patron Meydanı'ndan bütün patronlarla doğrudan savaşılabiliyor; koşu animasyonu, orman dekoru ve patron saldırı nesneleri yenilendi.

Son durum (V31, 2026-12-21): piksel görünümü bırakıldı, oyun yüksek çözünürlüklü 3D çiziliyor; 10 boss, bütün karakterler, yoldaşlar, silah/eşya modelleri ve ikonlar, altın, ay, bulutlar ve uzak dağlar yeniden modellendi.

Önceki durum (V15–V30, 2026-12-19): V30'da font ve menü yazıları baştan denetlendi, koşu abartılı aksiyon stiline çekildi (öne eğik gövde, havada asılı kalma, hız çizgileri, ardıl görüntü), dünyalara ışık huzmesi, katmanlı sis, yaprak/kar/kül ve duman sütunları geldi. V29'da koşu animasyonları baştan: anahtar pozlu koşu döngüsü, şerit değişiminde yaylı yatış, kalkışta diz sürüşü, dizlerle iniş, adım ve kayma tozu. Daha önce: tüneller, gök yolları ve yeni 360° yollar, gölge ikiz patron, bölüm sonu seçimleri ve iki son, dokuzuncu diyar **YILDIZ VADİSİ**, sunucusuz hayalet yarışı (V15–V18); patronlarla üç evreli düello ve ayrı bir **patron meydanı**: on patronun her birinin kendi saldırıları, yorgunluk penceresi ve zayıf noktası (V19–V21, V25); Supabase üstünde çevrimiçi skor tablosu, canlı yarış, kupalar ve profil (V23); dövüş derinliği, öfke ve özel vuruş, zorluk kademeleri ve ödüller, **PATRON MEYDANI** modu (V24); hikâye bölümleri, diyar kapısı ve haftalık ortak tohum (V26); patronun çevresinde dönülen, zemini bükülen **halka meydan** (V27); yan açılarda patronun hep görünmesi, meydana girişte sinematik geçiş, halkada sıçrama/süpürme/kovalama saldırıları, Albastı ve zemin saldırısı düzeltmeleri, yazım denetimi (V28). Plan ve kararlar: `docs/PLAN_V10.md`.

Önceki durum (V10–V14, 2026-12-18): geniş kamera ve uzaktan seçilen güçlendirmeler (V10); iki tökezleme kuralı yerine can barı, kovalayanın eşik saldırıları, dokunuşla vuruş, KUSURSUZ savuşturma ve patronu ekrana çizilen çizgiyle kesme (V11); 80 eşya (14 silah ailesi, 6 zırh yuvası, 4 nadirlik), efsunlar, TEÇHİZAT, PAZAR'da sandıklar ve koşuda sandık anahtarı (V12); SENİN KAHRAMANIN oluşturucusu (ad, ten, göz, saç, sakal, boy, yapı, giysi, boya ve dövme, takı; giyilen zırh bu kahramanın modelinde görünür), iki yeni hazır karakter, hesap seviyesi, SAVAŞÇI / KOŞUCU / KAM yetenek ağacı ve PROFİL sayfası (V13); yanında koşan ya da uçan, her birinin kendi gücü olan 11 yoldaş: kurt, şahin, ak geyik, tay, tilki, ayı, kuzgun, baykuş, kar parsı, kuğu ve Kut ruhu (V14). Plan ve kararlar: `docs/PLAN_V10.md`.

Önceki durum (V9-F, para düzeni): paralar artık engellere göre dizilir. Atlanan bir engelin (kütük, çukur, araba…) hemen arkasına dizilmiş, ancak yere çakılarak alınabilen paralar kalktı; onların yerine doğal atlayışın üstünde bir kavis var, hızlandıkça uzar. Tren ve duvarların önündeki para dizileri burundan bir tepki mesafesi önce biter; engelin içine düşen para kalmadı. Ayrıntı: `docs/DEVIR_NOTU.md` ("Para düzeni").

Önceki durum (V9, ilerleme ve ses): menüde **GÖREVLER** (günün üç görevi, herkese aynı; altın ve yıldız kırıntısı öder) ve **BAŞARIMLAR** (40 genel + karakter başına bir). Karakter adının üstünden **kıyafet** seçilir: ASIL, KIŞ (1.000 altın), KÜL (2.500 altın), TÖREN (o karakterle tek koşuda 2 km). **PAZAR**'da 13 iz (sekizi yıldız kırıntısıyla, beşi başarımla) ve 1.000 altına **Kut tılsımı**. Müzik baştan yazıldı: her dünyanın kendi makamı, çalgısı ve usulü; patron kovalamacasında, Anka uçuşunda, at sırtında ve âlemlerde üstüne katmanlar biner, dünya değişince parça ölçü başında kösle geçer. Her dünyanın ortam sesleri, zemine göre adım sesleri, büyük seslerde müziğin kısılması ve bir kompresör eklendi. Ayrıntı: `docs/DEVIR_NOTU.md` ("V9").

Önceki durum (arkadaş karakteri): 16. karakter **Can, SIR BEKÇİSİ**: Saat Kulesi'nin kilit ve çark ustası bir siber güvenlikçi, ama pirinç ve saat işi düzeyinde (neon yok). Çivit keçe kapüşon, yüzünde pirinç çerçeveli kara bir ayna: üstünde canlı bir karınca ve iki kehribar göz (patron kovalarken kırmızı); sırtında kasa kilidi gibi tıklayarak dönen pirinç bir şifre çarkı; sol kolda kemik tuşlu bileklik, sağ elde mühür çekici, kalçada anahtar halkası. Son vuruşta dönen bir mühür fırlatır, Yol Defteri'nde kendi hikâyesi var. Ayrıntı: `docs/DEVIR_NOTU.md` ("Arkadaş karakteri: Can").

Önceki durum (V8-H): koşudan koşuya değişen olaylar: her koşu başında bir zar (ilk üç koşu sakin): **Kızıl Ay** (kan kırmızısı dolunay, gece altın ×2), **Kül Yağmuru** (gri pus, yağan kül, puan ×1,25), **Pus** (koyu sis, puan ×1,5), **Bereket** (altın ışık, altın ×2), **Yıldız Yağmuru** (kayan yıldızlar, gece puan ×1,25) ya da sakin bir gün. Olay KAÇ!'ın ardından duyurulur, HUD'da mesafenin altında durur; yol ve engeller değişmez.

Önceki durum (V8-D…G): kıta sekiz dünyaya çıktı: **Kül Dağı** (bazalt ve lav; Ateş Devi; YANARDAĞ PATLIYOR!), **Erlik'in Yeraltı** (gökyüzü yok, asit çukurları; Erlik'in Elçisi; MAĞARA ÇÖKÜYOR!), **Ak Buzul** (kar, buz, kuzey ışıkları; Buz Canavarı ve buz kurtları; ÇIĞ GELİYOR!), **Taklamakan Çölü** (kum, serap, bataklık kumu; Kum Cini; KUM FIRTINASI!). Her birinin kendi yolu, dekoru, tuzakları, küçük düşmanı ve şarkısı var. 24 km'lik döngü; çölün sonunda Kaf Dağı turu bitirir, sonraki turlarda diyarların sırası her koşuda başka.

Önceki durum (V8-C): her dünya patronuyla açılır (kırmızı gözler, KAÇ!, ekran kenarında kırmızı çerçeve); kovalamacanın sonunda **SON VURUŞ**: zaman yavaşlar, patronun zayıf noktası altın bir nişanla yolun kenarına gelir, bir kaydırma ya da dokunuşla kahraman kendi silahıyla vurur (+3000 × çarpan, +25 altın; ıskalamak bir şey kaybettirmez). Kovalayan her dünyada başka (Gölge, Batak İyesi, Çark İyesi, Kristal Sürüsü); bataklıkta zehirli kurbağa, saat kulesinde bronz bekçi, kristalde kristal örümcek. Ayrıntı: `docs/DEVIR_NOTU.md` (V8-C bölümü).

Önceki durum (V8-B): ana menüde YETENEKLER'in yanında **Yol Defteri**: Sisler Kıtası'nın hikâyesi (başlangıç, Gölge, her dünya için bir bölüm, Zümrüdüanka, Kaf Dağı; dünyaya ilk varışta açılır) ve 15 karakterin kısa hikâyeleri (hepsi baştan açık). V8-A'dan kalanlar da bitti: gece yarasaları daha açık renkli, büyük ve yakın; balıkçıllar daha büyük ve yakın; büyük dünya küreleri ve mantar başlıkları köşeli. Ayrıntı: `docs/DEVIR_NOTU.md` (V8-B bölümü).

Önceki durum (V8-A): canlanmada yanıp sönme yerine Kut ışığı (altın kenar ışığı, ayakta sönen halka, gökten inen ışık sütunu); köşeli piksel bulutlar, piksel ay, kristal yolda neon yerine kristal kakmalar, gece daha yumuşak ışık; eklemli kanatlı yeni gökyüzü canlıları (kuzgun, berkut, ak kuğu, balıkçıl, ebabil, yarasa, kristal pervane, ateşböceği), her dünyaya kendi takımı. Hata yok, 6 tohumda 12,5 km sıfır çarpma, canlanma 15/15, ölüm döngüsü doğru, duman testi bütün dünyalarda geçti. Ayrıntı: `docs/DEVIR_NOTU.md` (V8-A bölümü).
