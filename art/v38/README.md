# V38 örnek resimleri (onaylanan yön)

Seçim: **A** (gerçek piksel çizim) ve **3** (klasik atari harfi, Press Start 2P). Onaylanan resimler `ornek/` içinde.

Sıra (Blender Python = bpy 5.x, `cd art/v38 && mkdir -p w`):

1. `python sim.py skirt`, sonra `FR=64 python sim.py cape`: kaftan eteği ve pelerin rüzgârda.
2. `python cliff.py bg|haze 540 12` ve `python cliff.py hero|id 1080 30 -14`: arazi, uzaklık, kahraman, malzeme haritası.
3. `python ui2.py kos bar tagl tagr`: ahşap, deri, kilim parçaları.
4. `python3 pix.py A` (270 piksel genişlik), `python3 menu.py A 3`: ekranın tamamı.

- İnsan gövdesi MakeHuman'ın CC0 verisinden: `git clone https://github.com/makehumancommunity/makehuman`, yolu `MH=` ile verilir.
- `id` çizimi malzeme başına düz renk verir. Render değerleri 127/128 arasında titretir, bu yüzden `pix.py` aşağı değil en yakına yuvarlar.
- Yazılar `font/` içinde, SIL OFL 1.1.
