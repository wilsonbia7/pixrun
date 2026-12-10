# Pixrun

Telefonda dikey oynanan, 3D piksel-art bir sonsuz koşu oyunu. Kahraman bir Hun atlı okçusu (yaya); karanlık fantastik dünyalarda koşuyor, tuzaklardan kaçıyor, Tepegöz'den kurtuluyor. Tek dosya HTML + Three.js r159; bütün modeller kodla yapılıyor (GLB yok).

![Orman tuzakları](docs/ekran/final_traps.png)
![Tepegöz kovalamacası](docs/ekran/final_tepegoz.png)

## Hemen oyna

`index.html` dosyasını bir tarayıcıda aç (Three.js CDN'den yüklendiği için internet gerekir). En iyisi telefonda dikey ekranda denemek. Masaüstünde ok tuşları da çalışır.

Kontroller: sağa/sola kaydır = şerit değiştir, yukarı = zıpla, aşağı = kay (havadayken aşağı = hızlı iniş), çift dokunuş = hızlan. Sağ üstteki FPS göstergesi ve kalite kademesi telefon testinde rapor edilecek değerlerdir.

## Klasörler

| Yol | Ne |
|---|---|
| `index.html` | Oynanabilir son sürüm (= `work/index.html`) |
| `work/index.pre_p6.html` | Derleme zincirinin başladığı taban dosya |
| `work/index.html` | Derleme çıktısı (temiz, yayınlanan dosya) |
| `work/index.v010.html`, `index.v011.html`, `index.pre_*.html` | Eski sürümlerin anlık görüntüleri (tarihçe) |
| `scripts/mk_p6.py … mk_p17.py` | Sırayla uygulanan yamalar: her aşama bir yama |
| `scripts/*.js` (builder/pose/v43a–e vb.) | Yamaların içine enjekte ettiği oyun kodu parçaları |
| `scripts/build_v2.sh` | Tam derleme: tabandan başlayıp bütün yamaları uygular |
| `scripts/build_test.py` | Yerel test derlemesi (yerel three.js + `--debug` kancaları) |
| `scripts/bot.js`, `botcore.js` | Adalet botu: her tuzağın kaçınılabilir olduğunu kanıtlar |
| `scripts/smoke.js`, `errs.js`, `death.js`, `trapshots.js`, `obgallery.js` | Duman testi, hata taraması, ölüm döngüsü, ekran görüntüleri |
| `patches/` | Erken aşamaların (v0.11 öncesi) yamaları, tarihçe |
| `orig/index.html` | Projenin ilk hali |
| `vendor/three/package/build/three.min.js` | Three.js r159 (MIT, testler için yerel kopya) |
| `docs/DEVIR_NOTU.md` | **Projenin bütün hikâyesi, kararlar, kurallar, yol haritası. Önce bunu oku.** |
| `docs/tasarim/` | Tasarım girdileri (Nebula 50 nesne listesi) |
| `CLAUDE.md` | Claude Code bu repoda açılınca otomatik okur: çalışma kuralları + mimari |

## Derleme

```bash
bash scripts/build_v2.sh v4c      # work/index.html'i baştan üretir, build/v4c/ içine debug derleme koyar
cp work/index.html index.html     # oynanabilir sürümü güncelle
```

Derleme deterministiktir: repodaki dosyalardan `work/index.html` birebir aynı çıkar (kontrol edildi).

## Testler (Node + Playwright + Chromium)

```bash
node scripts/errs.js build/v4c                    # sayfa hataları (boş çıktı = temiz)
node scripts/smoke.js build/v4c shots/smoke       # bütün dünyalarda duman testi + ekran görüntüleri
node scripts/death.js build/v4c shots/smoke       # tökezleme / ölüm / yeniden başlama döngüsü
node scripts/bot.js build/v4c 1 6 12500           # adalet botu: 6 tohum, 12,5 km; beklenen: hits 0
node scripts/trapshots.js build/v4c shots/t1      # tuzak ve Tepegöz sahneleri
```

Son durum (V4-3): hata yok, 6 tohumda 12,5 km sıfır çarpma, ölüm döngüsü doğru.
