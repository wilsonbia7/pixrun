"""V43 · calmer pictures. python sade43.py yol → w/Y<t>r.webp, Y<t>b.webp: the road and the bridge of every land with their big stones only (speckles gone, coloured
joints quiet, half the contrast); python sade43.py pelerin → w/kipcak43.webp: the first hero's cape with a sun (the old sign, folded, looked like a crooked cross)."""
import os, sys, numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
K = dict(r=(.42, .55), b=(.6, .7))
def calm(f, o, k, ka, med):
    I = np.asarray(Image.open(f).convert('RGB')).astype(float); h, w = I.shape[:2]
    if f.endswith('G0r.webp'):   # the three muddy holes of the forest road: paving from farther along the same lane
        for x0, x1, y0, y1, ys in ((14, 246, 1170, 1560, 330), (222, 346, 236, 390, 800), (400, 566, 480, 612, 960)): I[y0:y1, x0:x1] = I[ys:ys + y1 - y0, x0:x1].copy()
    P = np.vstack([I[-60:], I, I[:60]])
    m = np.stack([nd.median_filter(P[..., c], 9) for c in range(3)], -1); L = P @ [.3, .59, .11]; Lm = nd.median_filter(L, 31)
    joint = (nd.uniform_filter(L, 3) < Lm - 22)   # the dark lines between the stones stay lines
    base = np.stack([nd.gaussian_filter(m[..., c], (46, 26)) for c in range(3)], -1); O = base + (m - base) * k
    lb, n = nd.label(nd.median_filter(joint.astype('uint8'), 3) > 0, np.ones((3, 3))); ob = nd.find_objects(lb); big = np.array([False] + [max(o[0].stop - o[0].start, o[1].stop - o[1].start) > 46 for o in ob]); gj = big[lb]   # only what runs on is a joint, a spot is not
    if med: d = P.mean(-1); far = (np.abs(d - nd.gaussian_filter(d, 60)) > 34) & ~gj; far = nd.uniform_filter(far.astype(float), 15) > .5; O[far] = base[far] * .94   # holes in the paving close
    O[gj] = (base[gj] * .66 + np.array((16, 10, 34)) * .34) * .92
    gy = O @ [.3, .59, .11]; O = gy[..., None] + (O - gy[..., None]) * .92
    O = O[60:-60]; J = I.copy(); yy, xx = np.mgrid[0:h, 0:w]
    e = np.clip((np.abs(xx - w / 2) - w * .455) / (w * .012), 0, 1)[..., None]; O = O * (1 - e) + (O * .35 + I * .65) * e   # kerbs keep more of themselves
    if med:
        cy, cx = h * 655 / 1800, w / 2; q = np.hypot(yy - cy, xx - cx); kk = (q < 84)[..., None]; O = np.where(kk, O * .3 + I * .7, O)
        for x in (w * (.5 - .152), w * (.5 + .152)):   # one quiet line between the lanes
            l = np.abs(xx - x) < 1.6; O[l & (q > 88)] *= .74
    im = Image.fromarray(np.clip(O, 0, 255).astype('uint8')).quantize(40, method=2, dither=0).convert('RGB'); im.save(o, 'webp', lossless=True, quality=60, method=4); print(o, os.path.getsize(o) // 1024, 'KB')
def yol():
    for t in map(int, os.environ.get('L', '012345678')):
        for n in 'rb':
            if os.path.exists(f'w/G{t}{n}.webp'): calm(f'w/G{t}{n}.webp', f'w/Y{t}{n}.webp', *K[n], n == 'r')
def halka():   # the rings: the same drawing, quieter and a little darker, so that the two who fight stand out
    for t in map(int, os.environ.get('L', '012345678')):
        I = np.asarray(Image.open(f'w/G{t}a.webp').convert('RGB')).astype(float); s = I[::4, ::4]; b = np.stack([nd.gaussian_filter(s[..., c], 14) for c in range(3)], -1).repeat(4, 0).repeat(4, 1)[:I.shape[0], :I.shape[1]]
        O = b + (I - b) * .5; g = (O @ [.3, .59, .11])[..., None]; O = (g + (O - g) * .82) * .86; h, w = O.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot(yy - h / 2, xx - w / 2) / (w / 2); e = np.clip((r - .95) / .03, 0, 1)[..., None]; O = O * (1 - e) + I * .8 * e
        im = Image.fromarray(np.clip(O, 0, 255).astype('uint8')).quantize(48, method=2, dither=0).convert('RGB'); o = f'w/Y{t}a.webp'; im.save(o, 'webp', lossless=True, quality=60, method=4); print(o, os.path.getsize(o) // 1024, os.path.getsize(f'w/G{t}a.webp') // 1024)
def pelerin():
    s = open('hero42.py').read(); a = s.index('def CAPE'); H = {}; exec(s[:s.index('def paint')].split('src =')[0].split("g = {'__file__'")[0], H) if False else None
    im = Image.open('w/hero_kipcak.png').convert('RGB'); k = im.size[0] // 384; T = 384 * k; d = ImageDraw.Draw(im); X, Y = 256 * k + 0, T
    R = [(108, 14, 38), (150, 22, 44), (190, 32, 48), (214, 52, 50)]; W = 128 * k; c = X + W // 2; cy = Y + 84 * (W / 256)
    A = np.asarray(im).copy(); r0 = np.array(A); u = W / 256   # wipe the old sign with the cloth beside it (row by row, the folds go on)
    y0, y1 = int(Y + 14 * u), int(Y + 160 * u); xl, xr = int(X + 16 * u), int(X + W - 16 * u)
    for y in range(y0, y1):
        row = A[y, xl:xr].astype(int); gold = (row[:, 1] > 95) & (row[:, 0] > 170) & (row[:, 2] < 150); dark = row.sum(1) < 70; bad = nd.binary_dilation(gold, iterations=5)
        ok = np.where(~bad)[0]
        if len(ok): row[bad] = row[ok[np.abs(ok[None] - np.where(bad)[0][:, None]).argmin(1)]]; A[y, xl:xr] = row
    im = Image.fromarray(A); d = ImageDraw.Draw(im)
    def sun(ox, oy, col, hi=None):
        for i in range(8):
            a = i * np.pi / 4; p = lambda r, da=0: (c + ox + r * u * np.cos(a + da), cy + oy + r * u * np.sin(a + da)); d.polygon([p(40, -.2), p(62), p(40, .2)], fill=col)
        for r, cc in ((34, col), (24, tuple(R[1]) if hi else col), (17, col)): d.ellipse([c + ox - r * u, cy + oy - r * u, c + ox + r * u, cy + oy + r * u], fill=cc)
        if hi: d.arc([c - 32 * u, cy - 32 * u, c + 32 * u, cy + 32 * u], 170, 300, fill=hi, width=max(2, int(4 * u))); d.ellipse([c - 12 * u, cy - 12 * u, c - 2 * u, cy - 2 * u], fill=hi)
    sun(5 * u, 5 * u, (92, 10, 34)); sun(0, 0, (236, 172, 52), (255, 226, 130)); im.save('w/kipcak43.png'); im.save('w/kipcak43.webp', lossless=True, quality=60, method=4); print(os.path.getsize('w/kipcak43.webp'))
for n in sys.argv[1:]: globals()[n]()
