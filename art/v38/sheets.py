from pix import *; from font_ import Pix, put
def head(S, t, x, y, k=5, c=(255, 232, 160), an='m'): put(S, Pix('jersey-10').mask(t), x, y, c, (240, 170, 90), k=k, an=an)
BG = (34, 24, 44)
# the hero twice, whole and near
S = np.zeros((2300, 2000, 3)); S[:] = BG; 
def on(p, w): i = Image.open(p).convert('RGBA'); b = Image.new('RGBA', i.size, (92, 64, 106, 255)); b.alpha_composite(i); return b
for j, (p, u) in enumerate((('w/pixA_hero.png', 1), ('w/pixB_hero.png', 2))):
    b = on(p, u); q = np.asarray(b.crop((40 * u, 130 * u, 270 * u, 482 * u)).resize((920, 1408), 0).convert('RGB'), float); x = 53 + j * 973; S[110:1518, x:x + 920] = q
    q = np.asarray(b.crop((92 * u, 196 * u, 184 * u, 266 * u)).resize((920, 700), 0).convert('RGB'), float); S[1560:2260, x:x + 920] = q
head(S, 'A · Gerçek piksel çizim', 513, 78); head(S, 'B · Çok detaylı 3D', 1486, 78); Image.fromarray(np.clip(S, 0, 255).astype('uint8')).save('ornek/2_kahraman_A_ve_B.png')
S = np.zeros((2790, 1080, 3)); S[:] = BG
for i, n in enumerate('123'):
    m = np.asarray(Image.open(f'w/menuA{n}.png').convert('RGB'), float); y = i * 930; head(S, {'1': '1 · Kalın ve net', '2': '2 · Eski el yazması', '3': '3 · Klasik atari'}[n], 30, y + 66, an='l'); S[y + 90:y + 90 + 480] = m[20:500]; S[y + 570:y + 570 + 300] = m[1860:2160]
Image.fromarray(np.clip(S, 0, 255).astype('uint8')).save('ornek/3_yazilar_1_2_3.png')
for a, b in (('A1', '1_menu_A_gercek_piksel'), ('B1', '1_menu_B_detayli_3D')): Image.open(f'w/menu{a}.png').save(f'ornek/{b}.png')
