# Pixrun — Claude Code talimatları

Bu repoda çalışan Claude önce `docs/DEVIR_NOTU.md`'yi okusun: projenin amacı, alınmış bütün kararlar ve yol haritası orada.

## Çalışma düzeni

- Proje sahibiyle Türkçe konuş. Akıcı, doğal cümleler; abartılı övgü yok, dürüst ol, bilmediğini biliyormuş gibi yapma.
- Aşama aşama ilerle: önce planı ve soruları sun, büyük tasarım kararlarını (kahraman, dünya, mekanik, görsel yön) **sormadan alma**. Seçenek sunarken önerini belirt.
- Her aşamanın sonunda oyunu telefonda denenebilecek bir yere yayınla (claude.ai artifact ya da GitHub Pages) ve telefondan geri bildirim iste: FPS göstergesi, kalite kademesi, yeni mekaniğin hissi, okunabilirlik.
- APK yok: Capacitor ile APK en sonda, her şey bitince yapılacak.
- Çalışırken kısa durum notları ver (ne yapıyorsun, ne buldun).
- Bir şey test edilmeden "bitti" deme. Test sonuçlarını olduğu gibi raporla.

## Değişmez tasarım kuralları

1. **Her tuzağın gerçek bir işlevi olmalı.** Süs olan şey çarpışmaz (`deco`), çarpışan şey görüldüğü gibi çarpışır.
2. **"Kilitli ama değişken" adalet modeli:** çarpışma, tuzak yerleştirildiği anda sabitlenir; görünen animasyon yalnızca "varışa kalan mesafe" `a = merkez − dist` ile sürülür. Böylece oyuncu oraya vardığında tuzak her hızda aynı, önceden işaret edilmiş durumdadır. Rastgelelik yerleştirmede olur, varışta asla.
3. **Adalet botu her zaman 0 çarpma** vermeli (6 tohum × 12,5 km). Yeni bir çarpışma tipi ya da hareketli tuzak eklersen `scripts/botcore.js`'teki iki çarpışma anahtarını (`step()` ve `stepNode()`) ve şerit değiştirme kuralını da güncelle.
4. **Görünüş = hitbox.** Görsel, çarpışma kutusundan taşmasın, eksik de kalmasın; `calibrateObs` low/small/high türlerini raycast ile ölçer, elle ayarlı tuzaklar `nofit: true` taşır.
5. **Okunabilirlik:** kamera uzağı gösterir; 10–30 m'deki nesneler küçük görünür. Tuzaklar koyu sahnede seçilecek kadar kontrastlı, iri silüetli olmalı; ışıklı işaretler (halka, tamga, göz) sıcak tonlarda, bilimkurgu yeşili yok.
6. **Modeller kodla yapılır** (GLB yükleyici yok); her modelin başında `ASSET SLOT` yorumu var ki ileride gerçek modelle değiştirilebilsin.
7. **Mitoloji, siyaset değil:** Türk/Orta Asya mitolojisi (Tepegöz, Zümrüdüanka, balbal, tuğ, tamga) kullanılır; boz kurt yalnızca mitolojik figür olarak, asla siyasi amblem olarak kullanılmaz. Siyasi çağrışımı olan semboller (ör. belirli boy tamgaları) kullanılmaz.
8. Hedef cihaz: üst seviye Android, dikey ekran. Performans bozulmamalı; kalite kademeleri otomatik iner/çıkar.

## Mimari özeti

- Tek dosya: `work/index.html` (Three.js r159 CDN'den). Kaynak, `work/index.pre_p6.html` tabanına `scripts/mk_p*.py` yamalarının sırayla uygulanmasıyla üretilir; yeni iş yeni bir `scripts/mk_p18.py` yaması olarak eklenir (`build_v2.sh` `mk_p1[0-9].py`'leri kendisi bulur; 20 ve sonrası için betikteki deseni güncelle).
- Yamalar `rep(eski, yeni)` ile tam metin değiştirir ve metnin tam bir kez geçtiğini doğrular; büyük kod parçaları `scripts/*.js` dosyalarından enjekte edilir (ör. V4-3: `v43a.js`…`v43e.js`, `/* v3 · obstacle fit:` satırının önüne).
- Koordinatlar: şerit `LANE 2.6`, `laneX(l)` (l ∈ −1,0,1), yol yarı genişliği `ROAD_HALF 4.4`, satır `ROW 3` (`RR = ROW·rowScale()`), `zOf(wz) = −(wz − dist)`; model yerel +z kameraya bakar. Kamera (camX, 3.55, 4.15) → (camX·0.5, 1.05, −7.5).
- Oyuncu: ayakta tepe `STAND_TOP 1.45`, kayarken `ROLL_TOP 1.0`, zıplama `JUMP_V 10.2`, `GRAV 28` (tepe ≈ 1.86 m). İkinci tökezleme = yakalanma.
- Engeller `OBK` tablosunda: tip `low` (atla), `high` (kay), `small` (tökezletir), `pit` (atla), `pad`, `block`, `moving`, `step`, `ramp`, `wall` (şeridinde her yükseklikte öldürür), `deco` (çarpışmaz). `syncEntities` her karede yalnızca `obj.position.z`'yi ayarlar; animasyon çocuk nesneleri oynatmalı.
- Desenler: `PATS` (genel) ve `FOREST_PATS` (orman; harfler `A` balta kapısı, `F/f` ağaç gövde/taç, `O` tomruk, `V` ok yağmuru, `D` domuz, `L/H/S/J/c` klasik). `placePattern` + `trapRows` yerleştirir; `spawnAll` Tepegöz için `tgPlan` ile yol ayırır.
- Tuzak animasyonları `TRAP_AN[kind](o, a, dt)`, modeller `TRAP_OBJ[kind]`, ipuçları `TRAP_HINT`; Tepegöz `TG`, `tgPlan`, `tgUpdate`.
- Debug derlemede `window.__px()` iç durumu açar (OBS, PL, update, render, addObs, trap{…} vb.).

## Komutlar

```bash
bash scripts/build_v2.sh v4c          # derle (work/index.html + build/v4c debug)
node scripts/errs.js build/v4c        # sayfa hataları
node scripts/bot.js build/v4c 1 6 12500   # adalet botu (hits 0 olmalı)
node scripts/smoke.js build/v4c shots/s   # duman testi
node scripts/trapshots.js build/v4c shots/t  # tuzak/Tepegöz ekran görüntüleri
```

Testler Playwright + Chromium (SwiftShader) kullanır; başsız ortamdaki FPS gerçek değildir, gerçek FPS telefondan gelir.
