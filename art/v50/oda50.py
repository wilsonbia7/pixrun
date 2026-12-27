"""V50 · the places behind the inner pages in full. render: SMP=40 python oda50.py <room…> → w/rm/<room>.png (1200 x 2600) and its moving parts, from ../v38/rooms.py;
pack: python oda50.py pack → w/oda50.json {room: {i, p: {part: webp}}}. No patches, no short palette: only a little more light and colour. ASSET SLOT (places 50)"""
import os, sys, io, json, glob, base64; H = os.path.dirname(os.path.abspath(__file__)); O = H + '/w/rm/'
if 'pack' in sys.argv:
    import numpy as np; from PIL import Image, ImageFilter
    def art(f):
        A = np.asarray(Image.open(f).convert('RGB'), np.float32); A = 255 * (A / 255) ** .80; g = np.asarray(Image.fromarray(A.astype('uint8')).filter(ImageFilter.GaussianBlur(28)), np.float32); A = 255 - (255 - A) * (255 - np.clip(g - 96, 0, 255) * .5) / 255
        A = np.asarray(Image.fromarray(np.clip(A, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(2, 60, 1)), np.float32); m = A.mean(-1, keepdims=True); A = m + (A - m) * 1.14; A = (A - 128) * 1.10 + 128; return Image.fromarray(np.clip(A, 0, 255).astype('uint8'))
    G = dict(demir=(.5, .9, 241), pazar=(.5, .86, 241), yurt=(.5, .92, 322), cadir=(.5, .75, 318), magara=(.5, .86, 332), ata=(.5, .7, 312), masa=(.5, .8, 192), meydan=(.5, .8, 306), oba=(.5, .86, 318))
    def gece(im, n, part):   # one pool of light where the thing stands, the rest sinks into the night (was worked out in the page until V49)
        A = np.asarray(im.convert('RGB'), np.float32) / 255; h, w = A.shape[:2]; r, a, b_ = A[..., 0], A[..., 1], A[..., 2]; l = r * .3 + a * .59 + b_ * .11; fire = np.clip((r - b_ - .34) * 3, 0, 1) * np.clip((l - .42) * 4, 0, 1); y, x = np.mgrid[0:h, 0:w].astype(np.float32); g = G[n]
        k = np.full((h, w), .8, np.float32) if part else np.exp(-(((x / w - g[0]) / .52) ** 2 + ((y * 1300 / h - g[2] * 2 * g[1] + 90) / 330) ** 2) * .9); m = np.maximum(.24 + .5 * k, fire * (.92 - .3 * l)); s = np.maximum(.6 + .2 * k, fire * 1.06); c = 1 - fire
        o = np.stack([(l + (r - l) * s) * m + .012 * c, (l + (a - l) * s) * m * (.94 - .04 * fire), (l + (b_ - l) * s) * m * (1 + (.10 - .1 * k) * c) + .022 * c], -1); o += (np.random.default_rng(1).random((h, w, 1)) - .5) / 255; return Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype('uint8'))
    def b(im, q): f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); return base64.b64encode(f.getvalue()).decode()
    J = {}
    for f in sorted(glob.glob(O + '*.png')):
        n = os.path.basename(f)[:-4]
        if '_' in n: continue
        im = gece(art(f).resize((1080, 2340), 1), n, 0); im.save(O + '../oda_%s.jpg' % n, quality=88); J[n] = {'i': b(im, 74), 'p': {}}; P = {}
        for q in sorted(glob.glob(O + n + '_*.png')): P.setdefault(os.path.basename(q)[len(n) + 1:-5], []).append(gece(art(q), n, 1))
        for k, L in P.items(): st = Image.new('RGB', (sum(a.width for a in L), L[0].height)); x = 0; [st.paste(a, (sum(z.width for z in L[:i]), 0)) for i, a in enumerate(L)]; J[n]['p'][k] = b(st, 78)
        print(n, len(J[n]['i']) // 1024, {k: len(v) // 1024 for k, v in J[n]['p'].items()}, flush=True)
    json.dump(J, open(H + '/w/oda50.json', 'w')); sys.exit()
os.makedirs(O, exist_ok=True); os.chdir(H + '/../v38'); sys.path.insert(0, os.getcwd()); s = open('rooms.py').read(); a, k = s.index("if 'pack' in sys.argv:"), s.index('\n', s.index("sys.exit()", s.index("if 'pack' in sys.argv:")) if 'sys.exit()' in s else 0)
s = s.replace('W, H, S = 300, 650, 2', 'W, H, S = 300, 650, 4').replace("w/r/", "../v50/w/rm/"); exec(compile(s, 'rooms.py', 'exec'), {'__name__': '__main__', '__file__': os.getcwd() + '/rooms.py'})
