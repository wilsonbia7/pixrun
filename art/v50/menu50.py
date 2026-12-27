"""The start page in full: python menu50.py hero <ids> → w/mh_<id>.webp (1152 x 1674, true coverage in alpha) and w/mk_<id>.webp (384 x 558: red = how far the wind
moves it, green = material 1..31 x 8, as the outfits expect); python menu50.py sahne → w/m_*.webp + w/menu50.json (the sheets of esik48.py as rendered, 1360 wide)."""
import os, sys, json, numpy as np; from PIL import Image; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); R = '../v38/w/h/'
def mats(i):   # the same numbers as ../v42/menuhero42.py
    key = lambda I: np.where(I[..., 3] > 127, 1 + np.rint(I[..., 0] / 63.75).astype(int) + np.rint(I[..., 1] / 63.75).astype(int) * 8 + np.rint(I[..., 2] / 63.75).astype(int) * 64, 0)
    a = key(np.asarray(Image.open(f'{R}{i}_0_i.png').convert('RGBA')))[((np.arange(744) + .5) * 1.5).astype(int)][:, ((np.arange(512) + .5) * 1.5).astype(int)]; ks = np.unique(a)
    b = key(np.asarray(Image.open(f'w/h/{i}_i.png').convert('RGBA'))); m = np.searchsorted(ks, b); m = np.where(np.isin(b, ks), np.minimum(m, len(ks) - 1), 0); return m
def hero(i):
    im = Image.open(f'w/h/{i}.png').convert('RGBA'); a = np.asarray(im, np.float32) / 255; al = a[..., 3:]; c = a[..., :3]
    c = np.clip(c, 0, 1); l = c @ (.3, .59, .11); g = l[..., None]; c = np.clip(g + (c - g) * 1.06, 0, 1)
    j = nd.distance_transform_edt(al[..., 0] < .5, return_distances=False, return_indices=True); c = np.where(al < .5, c[j[0], j[1]], c)   # colour runs on past the edge, so no dark seam when drawn smaller
    W, H = 1152, 1674; f = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((W, H), Image.LANCZOS)); A = f(al[..., 0]); P = np.stack([f(c[..., k] * 1) for k in range(3)], -1)
    P = P + .45 * (P - nd.gaussian_filter(P, (1.0, 1.0, 0))); Image.fromarray((np.clip(np.concatenate([P, A[..., None]], -1), 0, 1) * 255 + .5).astype('uint8')).save(f'w/mh_{i}.webp', quality=88, method=6, alpha_quality=95, exact=False)
    F = np.stack([np.asarray(Image.open(f'{R}{i}_{n}.png').convert('RGBA').resize((384, 558), Image.BOX), np.float32) / 255 for n in range(12)]); F[..., :3] *= F[..., 3:]
    mv = np.abs(F - F.mean(0)).max(-1).max(0); mv = nd.maximum_filter(mv, 5); mv = np.clip((mv - .10) / .30, 0, 1); mv = nd.gaussian_filter(nd.maximum_filter(nd.binary_opening(mv > .35, np.ones((4, 4))).astype(float), 7), 9); mv = np.clip(mv * 1.15, 0, 1)
    m = mats(i)[((np.arange(558) + .5) * 4).astype(int)][:, ((np.arange(384) + .5) * 4).astype(int)]; Image.fromarray(np.stack([(mv * 255).astype('uint8'), (m * 8).astype('uint8'), 0 * m.astype('uint8')], -1)).save(f'w/mk_{i}.webp', lossless=True, quality=100, method=6)
    print(i, os.path.getsize(f'w/mh_{i}.webp') // 1024, os.path.getsize(f'w/mk_{i}.webp') // 1024, 'KB', int(mats(i).max()), 'stuffs', flush=True)
E = '../v48/w/e_'; op = lambda n, k: Image.open(f'{E}{n}_{k}.png').convert('RGBA')
def sahne():   # sheets side by side, sunset | night (| fire); 4 texels to a unit of the page
    at, sz = {}, {}
    for n, L in dict(dag=('gun', 'gece'), vadi=('gun', 'gece'), kamp=('gun', 'gece', 'ates'), on=('gun', 'gece', 'ates')).items():
        I, m = [], None
        for k in L:
            a = np.asarray(op(n, k), np.float32); al = a[..., 3]
            if m is None: m = al; ys = np.where((al > 100).any(1))[0]; y0, y1 = ys[0] // 4 * 4, min(2720, (ys[-1] + 4) // 4 * 4); j = nd.distance_transform_edt(al < 128, return_distances=False, return_indices=True)
            c = a[..., :3]; c = np.where((al < 128)[..., None], c[j[0], j[1]], c)
            if k != 'ates': g = c.mean(-1, keepdims=True); c = g + (c - g) * 1.08; c = c + .5 * (c - nd.gaussian_filter(c, (1.1, 1.1, 0)))
            I.append(np.concatenate([np.clip(c, 0, 255), m[..., None]], -1)[y0:y1].astype('uint8'))
        im = Image.fromarray(np.concatenate(I, 1)); im.save(f'w/m_{n}.webp', quality=84, method=6, alpha_quality=92); at[n] = y0 / 4; sz[n] = [im.width / 4, im.height / 4]; print(n, im.size, y0, os.path.getsize(f'w/m_{n}.webp') // 1024, 'KB', flush=True)
    s = lambda n, k: np.asarray(op(n, k).resize((680, 1360), Image.BOX)); v, k, z = s('vadi', 'maske'), s('kamp', 'maske'), s('kamp', 'uzak'); M = np.zeros((1360, 680, 3), 'uint8'); M[..., 0] = v[..., 0]; M[..., 1] = k[..., 2]; Z = z[..., 0].copy(); Z[z[..., 3] < 128] = 127; M[..., 2] = np.minimum(127, Z) * 2; M[k[..., 3] < 128 if k[..., 3].min() < 128 else np.asarray(op('kamp', 'gun').resize((680, 1360), Image.BOX))[..., 3] < 128, 2] = 254
    Image.fromarray(M).save('w/m_mk48.webp', lossless=True, quality=100, method=6); print('mk48', os.path.getsize('w/m_mk48.webp') // 1024); sz['mk48'] = [170 * 2, 680]; json.dump(dict(at=at, sz=sz), open('w/menu50.json', 'w')); print(at, sz)
if __name__ == '__main__': hero(sys.argv[2]) if sys.argv[1] == 'hero' else sahne()
