"""V50 · the twelve cape and outfit cloths of V45/V48, woven from the same patterns at eight times the size and brought down to four: python pel50.py → w/pel50.json (512 x 704). ASSET SLOT (cape cloth)"""
import os, io, re, json, base64, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter
H0 = os.path.dirname(os.path.abspath(__file__)); K = 8
def load(p, G):
    s = open(p).read().split("if __name__ ==")[0].replace('from pel45 import *', '')
    s = re.sub(r'zeros\(\(H, W', 'zeros((H * K8, W * K8', s); s = re.sub(r'ones\(\(H, W\)', 'ones((H * K8, W * K8)', s); s = s.replace('np.mgrid[0:H, 0:W].astype(float)', '(np.mgrid[0:H * K8, 0:W * K8].astype(float) - 3.5) / K8'); s = s.replace('np.roll(g, 1, 0)', 'np.roll(g, K8, 0)').replace("np.floor(a * 5) / 5", 'a')
    exec(compile(s, p, 'exec'), G)
G = {'K8': K, '__file__': H0 + '/../v45/pel45.py', '__name__': 'x'}; load(H0 + '/../v45/pel45.py', G)
def lay(rp, v):   # the ramp turns softly
    R = G['ram'](rp); n = len(R); t = np.clip(np.asarray(v) * n - .5, 0, n - 1); a = np.minimum(t.astype(int), n - 2); u = np.clip((t - a - .5) * 1.7 + .5, 0, 1)[..., None]; return R[a] * (1 - u) + R[a + 1] * u
def fig(I, pts, c):
    c = np.asarray(c, float); r = int(K * .62); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]; m = xx * xx + yy * yy <= r * r; yy, xx = yy[m], xx[m]
    for x, y in pts: a, b = (int(y * K) + yy), (int(x * K) + xx); q = (a >= 0) & (a < I.shape[0]) & (b >= 0) & (b < I.shape[1]); I[a[q], b[q]] = c
vn0 = G['vn']
def fur(rp, sd, L=9): n = vn0(2.4, L, sd) * .42 + vn0(6, 22, sd + 1) * .30 + vn0(.7, L * .8, sd + 2) * .28; return lay(rp, np.clip(n * 1.25 - .12 + .15 * (G['folds'](4, sd) - .5), 0, .999))
G.update(lay=lay, fig=fig, fur=fur); G['__file__'] = H0 + '/../v48/pel48.py'; load(H0 + '/../v48/pel48.py', G); G.update(lay=lay, fig=fig, fur=fur); X, Y = G['X'], G['Y']
HAIR = {'pelerin1', 'kis', 'pelerin1b', 'pelerin3', 'pykarakus'}; J = {}; T = []
for k, f in dict(pelerin0='pel0', pelerin1='pel1', pelerin2='pel2', pelerin3='pel3', pgalbasti='alb', kis='kis', kul='kul', toren='toren', pelerin1b='pelerin1b', pelerin2b='pelerin2b', pelerin3b='pelerin3b', pykarakus='pykarakus').items():
    I, A = G[f](); I = np.clip(I, 0, 255); w = np.ones(X.shape)
    if k not in HAIR: w = 1 + .055 * np.sin(X * 2 * np.pi / .62) * np.sign(np.sin(Y * 2 * np.pi / 1.24)) + .05 * np.sin(Y * 2 * np.pi / .62)   # warp and weft
    w = w * (1 + .10 * (vn0(1.3, 3.4, 77) - .5)); h = gaussian_filter(I.mean(2), 5); gy, gx = np.gradient(h); w = w * (1 + np.clip(-(gx + gy) * .09, -.16, .20)); I = I * w[..., None]
    if len(J) < 8: I = I * (.80 + .20 * np.clip(1.3 - Y / 176 * .5, 0, 1))[..., None]
    a = A.astype(float); aa = gaussian_filter(a, 2.2); I = I * (1 - .35 * a * np.clip(1 - (gaussian_filter(a, 9) - .5) * 2.4, 0, 1))[..., None]   # a hem catches shade
    m = Image.fromarray(np.dstack([np.clip(I, 0, 255), np.clip((aa - .25) * 2, 0, 1) * 255]).astype('uint8'), 'RGBA').resize((512, 704), Image.LANCZOS); b = io.BytesIO(); m.save(b, 'WEBP', quality=80, alpha_quality=80, method=6); J[k] = base64.b64encode(b.getvalue()).decode(); T.append(m); print(k, len(J[k]) // 1024, flush=True)
json.dump(J, open(H0 + '/w/pel50.json', 'w')); o = Image.new('RGB', (12 * 210, 290), (70, 66, 90))
for i, m in enumerate(T): q = m.resize((205, 282), 1); o.paste(q, (i * 210, 4), q)
o.save(os.environ.get('OUT', '/tmp') + '/pel50.png')
