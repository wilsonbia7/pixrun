"""V37: the two pictures of the camp cut to art pixels and written as scripts/v37oba.js (webp, base64). See art/oba.py"""
import base64, io, json, os
import numpy as np
from PIL import Image, ImageFilter
import oba
def bleed(A, al, n=6):   # colour runs out past the edge, so a filtered edge never goes dark
    A = A.copy(); k = al > 0.5
    for _ in range(n):
        P = np.pad(A, ((1, 1), (1, 1), (0, 0))); M = np.pad(k, 1); s = np.zeros_like(A); c = np.zeros(k.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): m = M[1 + dy:M.shape[0] - 1 + dy, 1 + dx:M.shape[1] - 1 + dx]; s += P[1 + dy:P.shape[0] - 1 + dy, 1 + dx:P.shape[1] - 1 + dx] * m[..., None]; c += m
        q = ~k & (c > 0); A[q] = s[q] / c[q][:, None]; k |= q
    return A
def one(name, alpha, q):
    im = Image.open(os.path.join(oba.OUT, name + '_raw.png')).convert('RGBA'); S = (oba.PW, oba.PH); al = np.asarray(im.getchannel('A').resize(S, Image.BOX), float) / 255; c = im.convert('RGB').resize(S, Image.BOX).filter(ImageFilter.UnsharpMask(0.9, 85, 1)); A = np.asarray(c, float)
    if alpha: a = np.clip((al - 0.35) / 0.3, 0, 1); A = bleed(A, al); im = Image.fromarray(np.dstack([A, a * 255]).round().clip(0, 255).astype('uint8'), 'RGBA')
    else: im = Image.fromarray(A.round().clip(0, 255).astype('uint8'), 'RGB')
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=60); print(name, len(b.getvalue())); return base64.b64encode(b.getvalue()).decode()
def pack(q=(62, 62)):
    n, f = one('gece', True, q[0]), one('ates', False, q[1]); P = lambda x, y, z: [round(300 + x * oba.FPX / (y - oba.CY), 1), round(oba.UP + (oba.CZ - z) * oba.FPX / (y - oba.CY), 1), round(oba.FPX / (y - oba.CY), 1)]
    M = dict(w=oba.PW, h=oba.PH, up=oba.UP, f=oba.FPX, cy=oba.CZ, cz=-oba.CY, fire=P(oba.FIRE[0], oba.FIRE[1], 0.06), roof=[P(x, y, 1.3 * 2.33) for x, y, _ in oba.GERS[:3]])
    open(os.path.join(os.path.dirname(oba.__file__), '..', 'scripts', 'v37oba.js'), 'w').write("/* made by art/oba.py --pack: the camp behind the menu; n = the night, f = the fire's light on it, m = where things stand (picture pixels) */\nconst OBAP = { m: %s,\n  n: '%s',\n  f: '%s' };\n" % (json.dumps(M), n, f)); print(M)
