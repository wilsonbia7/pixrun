"""python paket48.py → w/menu48.json: the start page's sheets (esik48.py) in 680 x 1360 art pixels, few colours, no dots. Every sheet holds its lights side by
side: sunset | night | (fire alone). mk: red = water, green = grass that bows, blue = how far off the camp's things stand (twice the haze number), so a beast
that walks behind the tent is behind it."""
import os, sys, io, json, base64, numpy as np; from PIL import Image, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); sys.path[:0] = [H_ + '/../v42', H_ + '/../v38']; from clump42 import oklab, islands; from menuhero42 import km, srgb, W3; os.chdir(H_)
W, H = 680, 1360
def load(n, k):   # four samples to an art pixel, cut hard
    a = np.asarray(Image.open(f'w/e_{n}_{k}.png').convert('RGBA'), float) / 255; al = a[..., 3:]; c = np.concatenate([a[..., :3] ** 2.2 * al, al], -1); c = c.reshape(H, 2, W, 2, 4).mean((1, 3)); q = c[..., 3:]; return np.clip(c[..., :3] / np.maximum(q, 1e-3), 0, 1) ** (1 / 2.2) * 255, q[..., 0] >= .5
def sharp(c, k): return np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.6, k, 2)), float)
def quant(c, k, al, mn=3):
    L = oklab(np.clip(c / 255, 0, 1).astype(np.float32)); P = L[al]; C = km(P[np.random.default_rng(1).permutation(len(P))[:9000]], k, 14); o = np.zeros(al.shape, int)
    for y in range(0, len(o), 40): o[y:y + 40] = (((L[y:y + 40, :, None] - C[None, None]) * W3) ** 2).sum(-1).argmin(-1)
    return np.round(srgb(C) * 255)[islands(o, al, mn)]
def b64(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return base64.b64encode(b.getvalue()).decode()
P, at, A = {}, {}, {}
for n, L in dict(dag=(('gun', 44), ('gece', 30)), vadi=(('gun', 60), ('gece', 44)), kamp=(('gun', 84), ('gece', 60), ('ates', 48)), on=(('gun', 36), ('gece', 26), ('ates', 26))).items():
    I, m = [], None
    for k, col in L:
        c, al = load(n, k); m = al if m is None else m; ys = np.where(m.any(1))[0]; y0, y1 = ys[0] // 2 * 2, (ys[-1] + 2) // 2 * 2; s = c.copy(); s[~al] = c[al].mean(0) if al.any() else 0
        if k != 'ates': g = s.mean(-1, keepdims=True); s = np.clip(g + (s - g) * 1.10, 0, 255); s = sharp(s, 70)
        q = quant(s, col, m); I.append(np.concatenate([np.clip(q, 0, 255), m[..., None] * 255], -1)[y0:y1].astype('uint8'))
    im = Image.fromarray(np.concatenate(I, 1)); P[n] = [im.width // 2, im.height // 2, b64(im)]; at[n] = int(y0) // 2; A[n] = m; print(n, im.size, y0, len(P[n][2]) // 1024, 'KB', flush=True)
def raw(n, k): return np.asarray(Image.open(f'w/e_{n}_{k}.png').convert('RGBA'))
v, k, z = raw('vadi', 'maske'), raw('kamp', 'maske'), raw('kamp', 'uzak'); M = np.zeros((H, W, 3), 'uint8'); M[..., 0] = (v[..., 0] > 120) * 255; M[..., 1] = (k[..., 2] > 120) * 255; Z = z[..., 0].copy(); Z[z[..., 3] < 128] = 127; M[..., 2] = np.minimum(127, Z) * 2; M[~A['kamp'], 2] = 254
P['mk48'] = [W // 2, H // 2, b64(Image.fromarray(M))]; print('mk', len(P['mk48'][2]) // 1024, 'KB'); json.dump(dict(P=P, at=at), open('w/menu48.json', 'w')); print(at, os.path.getsize('w/menu48.json') // 1024, 'KB')
