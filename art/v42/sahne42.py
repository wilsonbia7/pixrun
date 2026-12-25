"""Pictures of the inner pages on the fine grid: python sahne42.py [kita] [sandik] [boss] [kart] -> w/scn42.json (webp, base64), w/scn_<name>.webp.
kita: the map, 600 x 1020 (SC=3 RAWTO=v42/w/r scenes.py kita --raw); sandik: chests 300 x 252 (SC=6 ... s_<k>0 s_<k>1 --raw) and their small ones 100 x 84;
boss: 375 x 375 from bosspic42.js (w/bp); kart: the gate cards 330 x 195, put together from the lands' own new pictures (w/kart/<0..8>.png, kart42.js).
A picture pixel is a pixel of the run's grid (1.5 to a css pixel). Runs with bpyenv python."""
import os, sys, io, json, base64, glob, numpy as np; from PIL import Image, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); sys.path.insert(0, H_); from clump42 import oklab, islands; from menuhero42 import km, srgb, W3; from rooms42 import melt
J = os.environ.get('SCN', 'w/scn42.json'); O = json.load(open(J)) if os.path.exists(J) else {}
def paint(im, sz, k, sat=1.14, con=1.14, up=0.0, ink=False, mn=4, sr=.022, soft=0):   # soft: bright parts are held back so that their drawing stays
    a = im.convert('RGBA'); p = np.asarray(a, float); al = p[..., 3:] / 255; pm = Image.fromarray(np.concatenate([p[..., :3] * al, p[..., 3:]], -1).astype('uint8')).resize(sz, Image.LANCZOS if not ink else Image.BOX); q = np.asarray(pm, float); m = q[..., 3] > 120
    c = q[..., :3] / np.maximum(q[..., 3:] / 255, .02); c = np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.6, 90, 2)), float) / 255
    L = melt(oklab(np.clip(c, 0, 1).astype(np.float32)), 2, sr); l0 = L[..., 0] - soft * np.clip(L[..., 0] - .55, 0, 1) ** 1.2; l = np.clip((l0 - .5) * con + .5 + up, .06, .985); d = np.clip((.45 - l) / .4, 0, 1); L = np.stack([l, L[..., 1] * sat + .006 * d, L[..., 2] * sat - .012 * d], -1)
    P = L[m]; C = km(P[np.random.default_rng(1).permutation(len(P))[:12000]], k); o = np.zeros(L.shape[:2], int)
    for y in range(0, len(o), 40): o[y:y + 40] = (((L[y:y + 40, :, None] - C[None, None]) * W3) ** 2).sum(-1).argmin(-1)
    R = np.zeros((*m.shape, 4), 'uint8'); R[..., :3] = np.round(srgb(C) * 255)[islands(o, m, mn)]; R[..., 3] = m * 255
    if ink: P = np.pad(m, 1); e = (P[:-2, 1:-1] | P[2:, 1:-1] | P[1:-1, :-2] | P[1:-1, 2:]) & ~m; R[e] = (16, 10, 28, 255); m = m | e
    R[~m] = 0; return Image.fromarray(R)
def put(n, im):
    im = im.convert('RGBA')
    if im.getchannel('A').getextrema()[0] == 255: im = im.convert('RGB')
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); O[n] = base64.b64encode(b.getvalue()).decode(); open(f'w/scn_{n}.webp', 'wb').write(b.getvalue()); print(n, im.size, len(b.getvalue()) // 1024, 'KB', flush=True)
A = sys.argv[1:]
if 'kita' in A:   # every land carries its own giant, small, on the side its name leaves free: (picture, middle x, foot y, height)
    M = paint(Image.open('w/r/kita_raw.png').convert('RGB'), (600, 1020), 110, 1.12, 1.08, .02).convert('RGBA')
    for q, x, y, h in [('8_ma', 176, 196, 104), ('7_ma', 432, 306, 88), ('6_ma', 160, 402, 88), ('5_ma', 444, 474, 92), ('4_ma', 168, 540, 96), ('3_ma', 436, 622, 96), ('2_ma', 160, 722, 104), ('1_ma', 442, 788, 80), ('ma', 158, 868, 98)]:
        g = Image.open(f'w/{q}.png').convert('RGBA'); b = g.getchannel('A').getbbox(); g = g.crop(b); w = round(g.width * h / g.height); s = paint(g, (w, h), 40, 1.05, 1.08, ink=True, mn=2, sr=.015).convert('RGBA'); a = np.asarray(s).copy(); yy, xx = np.mgrid[0:h, 0:w]
        e = np.minimum(xx, w - 1 - xx) + 3 * np.sin(yy * 1.3) - np.clip(yy - h * .80, 0, None) * 1.4; a[(e < 0) & (yy > h * .8)] = 0; r = np.zeros((1020, 600), bool); Y, X_ = np.mgrid[0:1020, 0:600]; r |= ((X_ - x - w * .10) / (w * .46)) ** 2 + ((Y - y + 1) / 7.5) ** 2 < 1   # it stands on the ground: worn corners, a short shadow
        m = np.asarray(M).copy(); m[r, :3] = (m[r, :3] * np.array([.62, .60, .74])).astype('uint8'); M = Image.fromarray(m); M.alpha_composite(Image.fromarray(a), (x - w // 2, y - h))
    put('kita', M)
if 'sandik' in A:
    for f in sorted(glob.glob('w/r/s_*_raw.png')):
        n = os.path.basename(f)[:-8]; im = Image.open(f); put(n, paint(im, (300, 252), 44, ink=True))
        if n[-1] == '0': put('h_' + n[2:-1], paint(im, (100, 84), 28, ink=True, mn=2, sr=.015))
if 'boss' in A:
    for f in sorted(glob.glob('w/bp/%s.png' % os.environ.get('B', '*'))): put('b_' + os.path.basename(f)[:-4], paint(Image.open(f), (375, 375), 72, 1.08, 1.12, .0, ink=True, mn=3, sr=.011, soft=.10))
KRP = [(105, 296), (105, 318), (115, 320), (105, 325), (105, 266), (76, 268), (105, 345), (105, 345), (105, 296)]   # the best part of each land's picture
if 'kart' in A:
    for f in sorted(glob.glob('w/kart/tam*.png')): put('d' + os.path.basename(f)[3:-4], Image.open(f).convert('RGB').resize((540, 1170), 0).crop((lambda q: (q[0], q[1], q[0] + 330, q[1] + 195))(KRP[int(os.path.basename(f)[3:-4])])))   # one to one from the game's own grid
json.dump(O, open(J, 'w'))
