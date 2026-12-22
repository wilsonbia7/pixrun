"""The whole start screen on the picture. menu.py <A|B> <1|2|3> [tag] → w/menu<A|B><n><tag>.png, 1080 wide"""
import sys, math; from pix import *; from font_ import Pix, put
UI = '/home/user/pixrun/art/out/ui/'
FACE = {'1': ('jersey-25', 2, 'jersey-25', 1, 'jersey-10'), '2': ('jacquard-24', 2, 'jacquard-24', 1, 'jacquard-12'), '3': ('press-start-2p', 4, 'press-start-2p', 3, 'press-start-2p')}
v, f = sys.argv[1], sys.argv[2]; tag = sys.argv[3] if len(sys.argv) > 3 else ''; g = 270 if v == 'A' else 540; u = g // 270
A = np.asarray(Image.open(f'w/pix{v}{tag}.png').convert('RGB'), float).copy(); h, w = A.shape[:2]
Y, X = np.mgrid[0:h, 0:w]; y = Y / h
def dim(a, c, k): 
    global A; A = A * (1 - (a * k)[..., None]) + np.array(c, float) * (a * k)[..., None]
dim(np.clip((y - .80) / .16, 0, 1), (18, 10, 26), .62); dim(np.clip((.17 - y) / .17, 0, 1), (22, 14, 44), .45)
def art(p, bw, x, y, k=40, line=True, own=None):   # a modelled piece on the grid, bw wide in layout units, its middle at x, y
    im = Image.open(p).convert('RGBA'); a = np.asarray(im, float); bb = im.getbbox() if own is None else (0, 0) + im.size; W_ = round(bw * u); im = Image.fromarray(np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1).astype('uint8')).crop(bb); H_ = round(W_ * im.height / im.width); q = np.asarray(im.resize((W_, H_), Image.BOX), float); al = q[..., 3:]; c = q[..., :3] / np.maximum(1, al) * 255; s = al[..., 0] > 120
    c = np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1, 90, 1))); c = quant(c.astype(float), k); s = np.pad(s, 1); c = np.pad(c, ((1, 1), (1, 1), (0, 0))); e = np.zeros_like(s)
    if line: e = ~s & (np.roll(s, 1, 0) | np.roll(s, -1, 0) | np.roll(s, 1, 1) | np.roll(s, -1, 1) | np.roll(s, 2, 0))
    x0, y0 = round(x * u - s.shape[1] / 2), round(y * u - s.shape[0] / 2); J, I = np.where(s | e); q = (J + y0 >= 0) & (J + y0 < h) & (I + x0 >= 0) & (I + x0 < w); J, I = J[q], I[q]; A[J + y0, I + x0] = np.where(e[J, I][:, None], np.array([20, 10, 22.]), c[J, I])
def txt(face, t, x, y, top, bot=None, k=1, **o): put(A, Pix(face).mask(t, o.pop('sp', 0)), round(x * u), round(y * u), top, bot, k=k * u, sh=o.pop('sh', 1), **o)
big, kb, but, kk, sm = FACE[f]; CR, GD = (255, 240, 204), (238, 170, 84)
art('w/bar_raw.png', 270, 135, 559, 48, False, own=1)
for i, (n, t) in enumerate((('pazar', 'Pazar'), ('kahraman', 'Kahraman'), ('oba', 'Oba'), ('patron', 'Patron'), ('yurt', 'Yurt'))):
    x = (24, 82, 136, 190, 243)[i]; on = n == 'oba'; art(UI + f'n_{n}_raw.png', 30 if on else 27, x, 552 if on else 555, 28); txt('jersey-10', t, x, 581, (255, 226, 140) if on else (240, 220, 190), (244, 170, 80) if on else (214, 184, 150))
art('w/kos_raw.png', 172, 135, 499, 56, own=1); txt(but, 'Koş!' if f == '2' else 'KOŞ!', 136, {'1': 506, '2': 508, '3': 507}[f], (255, 248, 220), (255, 204, 116), k=kk, sh=2)
art('w/tagl_raw.png', 84, 52, 25, 36); art('w/tagr_raw.png', 74, 223, 25, 36); s_ = f != '3'; txt(sm, 'Seviye 12' if s_ else 'SV 12', 53, 29, CR, (236, 200, 150)); txt(sm, '48.250', 252, 29, (255, 232, 150), (244, 176, 80), an='r')
cx, cy = 200 if s_ else 194, 25   # a coin
for j in range(-5 * u, 5 * u + 1):
    for i in range(-5 * u, 5 * u + 1):
        r = math.hypot(i, j) / u
        if r < 5.6: A[cy * u + j, cx * u + i] = (62, 30, 20) if r > 4.6 else (255, 236, 150) if r > 3.4 and i + j < 0 else (206, 128, 48) if r > 3.4 else (238, 176, 72) if abs(i) + abs(j) > 2 * u else (150, 84, 32)
txt(big, 'Pixrun' if f == '2' else 'PIXRUN', 135, {'1': 112, '2': 112, '3': 104}[f], (255, 244, 196), (236, 138, 56), k=kb, sh=3, bev=u, hi=(255, 255, 240), edge=(44, 16, 34))
Image.fromarray(np.clip(A, 0, 255).astype('uint8')).resize((1080, round(1080 * h / w)), 0).save(f'w/menu{v}{f}{tag}.png')
