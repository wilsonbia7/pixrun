"""V50 · every other flat picture in full, from the renders the pixel pictures were made of: python resim50.py [yol kita boss iz ui kart] → w/<name>50.json. ASSET SLOT (pictures 50)
yol: companions (680 whole, 160 head); kita: the map 1200 x 2040; boss: 640; iz: trails; ui: the few modelled pieces of the interface; kart: the gate cards, 660 x 390 out of the game (w/kart/tam<n>.png)"""
import os, sys, io, json, glob, base64, numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); F = np.float32; A = sys.argv[1:]
def b64(im, q=80):
    im = im.convert('RGBA'); im = im.convert('RGB') if im.getchannel('A').getextrema()[0] == 255 else im; f = io.BytesIO(); im.save(f, 'WEBP', quality=q, alpha_quality=80, method=6); return base64.b64encode(f.getvalue()).decode()
def fin(im, w, sat=1.10, con=1.08, up=4, ink=.5, sharp=50):   # smaller, a little richer, a thin soft dark line outside
    a = np.asarray(im.convert('RGBA'), F); al = a[..., 3:] / 255; p = np.dstack([a[..., :3] * al, a[..., 3:]]); h = round(im.height * w / im.width); p = np.stack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), 1)) for c in range(4)], -1); al = np.clip(p[..., 3:] / 255, 0, 1); c = p[..., :3] / np.maximum(al, .02)
    g = c.mean(-1, keepdims=True); c = g + (c - g) * sat; c = (c - 118) * con + 118 + up; c = c + sharp / 100 * (c - np.stack([nd.gaussian_filter(c[..., i], 1.2) for i in range(3)], -1)) * (al > .95)
    if ink and al.min() < .5: o = np.clip(nd.gaussian_filter(nd.grey_dilation(al[..., 0], size=(3, 3)), .9) * 1.2, 0, 1)[..., None] * ink; t = al + o * (1 - al); c = (c * al + np.array((16, 9, 26)) * o * (1 - al)) / np.maximum(t, .01); al = t
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).round().astype('uint8'), 'RGBA')
def out(n, J): json.dump(J, open(f'w/{n}50.json', 'w')); print(n, {k: (len(v) // 1024 if isinstance(v, str) else '') for k, v in list(J.items())[:40]}, os.path.getsize(f'w/{n}50.json') // 1024, 'KB', flush=True)
Y = '../v42/w/yol/'
if not A or 'yol' in A:
    J = {}
    for f in sorted(glob.glob(Y + '*_b.png')):
        n = os.path.basename(f)[:-6]; old = Image.open(Y + n + '.webp'); im = Image.open(f).convert('RGBA'); s = old.width; pad = Image.new('RGBA', (-(-im.width // 3) * 3, -(-im.height // 3) * 3)); pad.paste(im, (0, 0)); J[n] = b64(fin(pad, s * 2, ink=.5 if n != 'kut' else 0), 80); J[n + '_i'] = b64(fin(Image.open(Y + n + '_i.png'), 160, ink=.6 if n != 'kut' else 0), 82)
    out('yol', J)
if not A or 'kita' in A:
    M = fin(Image.open('../v42/w/r/kita_raw.png'), 1200, 1.12, 1.10, 6, sharp=40).convert('RGBA')
    for q, x, y, h in [('8_ma', 176, 196, 104), ('7_ma', 432, 306, 88), ('6_ma', 160, 402, 88), ('5_ma', 444, 474, 92), ('4_ma', 168, 540, 96), ('3_ma', 436, 622, 96), ('2_ma', 160, 722, 104), ('1_ma', 442, 788, 80), ('ma', 158, 868, 98)]:
        x, y, h = x * 2, y * 2, h * 2; g = Image.open(f'../v42/w/{q}.png').convert('RGBA'); g = g.crop(g.getchannel('A').getbbox()); w = round(g.width * h / g.height); s = np.asarray(fin(g, w, 1.05, 1.05, 0, .7, 20)).astype(F).copy(); h = s.shape[0]; yy, xx = np.mgrid[0:h, 0:w]
        e = np.minimum(xx, w - 1 - xx) + 6 * np.sin(yy * .65) - np.clip(yy - h * .80, 0, None) * 1.4; s[..., 3] *= np.where(yy > h * .8, np.clip(e / 4, 0, 1), 1); m = np.asarray(M).astype(F).copy(); Q, X = np.mgrid[0:2040, 0:1200]; r = np.exp(-np.maximum(0, ((X - x - w * .10) / (w * .46)) ** 2 + ((Q - y + 2) / (h * .10)) ** 2) ** 2)[..., None]; m[..., :3] *= 1 - r * (1 - np.array([.60, .58, .72])); M = Image.fromarray(np.clip(m, 0, 255).astype('uint8')); M.alpha_composite(Image.fromarray(s.astype('uint8')), (x - w // 2, y - h))
    M.convert('RGB').save('w/kita.jpg', quality=88); out('kita', {'kita': b64(M, 74)})
if not A or 'boss' in A: out('boss', {'b_' + os.path.basename(f)[:-4]: b64(fin(Image.open(f), 640, 1.06, 1.10, 4), 78) for f in sorted(glob.glob('../v42/w/bp/*.png'))})
if not A or 'iz' in A:
    from esya50 import soft; n0 = 'kivilcim yaprak kum kar kul atesbocegi gul kristal golge anka altin kut kaf'.split(); B = Image.new('RGBA', (48 * 3 + 96, 96 * 13))
    for i, n in enumerate(n0): [B.paste(soft(f'../v45/w/iz_{n}{v}.npz', 44), (48 * v + 2, 96 * i + 2)) for v in range(3)]; B.paste(soft(f'../v45/w/iz_{n}b.npz', 92), (146, 96 * i + 2))
    w64 = lambda B, n: (B.save(f'w/{n}.webp', quality=86, alpha_quality=90, method=6), B.save(f'w/{n}.png'), base64.b64encode(open(f'w/{n}.webp', 'rb').read()).decode())[2]
    KK = json.load(open('../v45/w/kosu45.json'))['k']; K = Image.new('RGBA', (144 * len(KK), 224)); q = lambda n: [f for f in (f'../v45/w/pu_{n}.npz',) if os.path.exists(f)][0]
    for i, n in enumerate(KK): K.paste(soft(q(n + '70'), 140), (144 * i + 2, 2)); K.paste(soft(q(n + '38'), 76), (144 * i + 2, 146))
    Q = Image.new('RGBA', (432, 144)); [Q.paste(soft(f'../v45/w/sapka_{n}.npz', 140), (144 * i + 2, 2)) for i, n in enumerate(('kis', 'kul', 'toren'))]
    out('iz', {'iz': w64(B, 'iz50'), 'ko': w64(K, 'ko50'), 'sap': w64(Q, 'sap50'), 'kut': b64(soft('../v45/w/pu_kut142.npz', 284), 86)})
if not A or 'ui' in A:
    J = {}
    for n in ('kos', 'bar', 'n_pazar', 'n_kahraman', 'n_oba', 'n_patron', 'n_yurt', 'tagl', 'tagr'): im = Image.open(f'../v38/raw/{n}_raw.png').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); J[n] = [*im.size, b64(fin(im, min(im.width, 900), ink=.5), 82)]
    out('ui', J)
KRP = [(105, 296), (105, 318), (115, 320), (105, 325), (105, 266), (76, 268), (105, 345), (105, 345), (105, 296)]
if 'kart' in A: out('kart', {'d' + os.path.basename(f)[3:-4]: b64((lambda im, q: im.crop((q[0] * 2, q[1] * 2, q[0] * 2 + 660, q[1] * 2 + 390)))(Image.open(f).convert('RGB').resize((1080, 2340), 1), KRP[int(os.path.basename(f)[3:-4])]), 78) for f in sorted(glob.glob('w/kart/tam*.png'))})
if 'mg' in A:   # the three outfits over the large stills: same body, same camera as ../v45/menugiy45.py; laid over the picture as they are
    from esya50 import soft; J = {}
    for f in sorted(glob.glob('../v45/w/mg/*.npz')): n, o = os.path.basename(f)[:-4].rsplit('_', 1); J.setdefault(n, {'p': json.load(open(f'../v45/w/mg/{n}.json'))})[o] = b64(soft(f, 864, .72), 78)
    out('mg', J)
