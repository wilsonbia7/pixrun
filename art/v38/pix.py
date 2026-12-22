"""Turns the rendered start screen into pixels, two ways.
pix.py A [tag] : true pixel art, 270 wide: every material its own short ramp of colours, a drawn outline, clean clusters
pix.py B [tag] : fine pixels, 540 wide: the model's own light and detail, only gathered on a grid
→ w/pix<A|B><tag>.png (art pixels), and _hero with a clear ground"""
import sys, colorsys, numpy as np; from PIL import Image, ImageFilter
from comp import *
def shift(c, l):   # a darker colour leans to violet, a lighter one to gold
    c = np.array(c, float); L = c @ [.3, .59, .11]
    return c
def km(P, k, it=14):   # colours along the brightness, k steps
    L = P @ np.array([.3, .59, .11]); q = np.quantile(L, (np.arange(k) + .5) / k); C = np.array([P[np.argmin(abs(L - v))] for v in q], float)
    for _ in range(it):
        d = ((P[:, None] - C[None]) ** 2).sum(-1); a = d.argmin(1)
        for i in range(k):
            if (a == i).any(): C[i] = P[a == i].mean(0)
    return C
def heroA(tag, w):
    H = np.asarray(Image.open(f'w/s_hero{tag}.png').convert('RGBA'), float); I = np.asarray(Image.open(f'w/s_id{tag}.png').convert('RGBA')); s = H.shape[1] // w; h = H.shape[0] // s; H, I = H[:h * s, :w * s], I[:h * s, :w * s]
    key = np.where(I[..., 3] > 127, 1 + np.rint(I[..., 0] / 63.75).astype(int) + np.rint(I[..., 1] / 63.75).astype(int) * 8 + np.rint(I[..., 2] / 63.75).astype(int) * 64, 0); ks = np.unique(key); K = np.searchsorted(ks, key)
    B = lambda A: A.reshape(h, s, w, s, *A.shape[2:]).swapaxes(1, 2).reshape(h, w, s * s, *A.shape[2:]); kb, hb = B(K), B(H); n = n0 = len(ks); cnt = np.stack([(kb == i).sum(-1) for i in range(n)], -1)
    solid = cnt[..., 1:].sum(-1) >= s * s * .42; M = cnt.copy().astype(float); M[..., 0] = -1; tot = cnt.reshape(-1, n).sum(0); M *= (1 + .55 * np.exp(-tot / tot.sum() * 60)); lab = np.where(solid, M.argmax(-1), 0)   # small things win a little: a gold rivet stays gold
    col = np.zeros((h, w, 3)); m = (kb == lab[..., None]) & (hb[..., 3] > 100); c = m.sum(-1); col = (hb[..., :3] * m[..., None]).sum(2) / np.maximum(1, c)[..., None]; col[(c == 0)] = hb[c == 0][..., :3].mean(1)
    # gold thread on cloth is a thing of its own, or it turns to mud when the cloth is quieted
    R_, G_, B_ = hb[..., 0], hb[..., 1], hb[..., 2]; ok = hb[..., 3] > 100
    for i in range(1, n0):
        q = lab == i; me = (kb == i) & ok
        if q.sum() < 700 or np.percentile((hb[..., :3] @ [.3, .59, .11])[me], 80) > 125: continue   # cloth only: metal shines
        red = np.median((R_ - B_)[me]) > 40
        for g_, sh_ in (((R_ - B_ > 58) & (G_ > R_ * .50) & (G_ < R_ * .88) & (G_ > 62) & me, .30), ((R_ - B_ > 34) & (G_ <= R_ * .50) & me, .5)):
            if sh_ == .5 and red: continue
            t_ = q & (lab == i) & (g_.sum(-1) >= s * s * sh_)
            if 30 < t_.sum() < q.sum() * .45: lab[t_] = n; col[t_] = ((hb[..., :3] * g_[..., None]).sum(2) / np.maximum(1, g_.sum(-1))[..., None])[t_]; n += 1
    # quiet the cloth: a pixel leans on neighbours of its own thing that are nearly its colour, so that broad clean patches stay
    def lean(col, sg, it):
        for _ in range(it):
            pc = np.pad(col, ((1, 1), (1, 1), (0, 0)), 'edge'); pl = np.pad(lab, 1); S_, W_ = col * 1.0, np.ones((h, w, 1))
            for a, b in ((0, 1), (2, 1), (1, 0), (1, 2), (0, 0), (2, 2), (0, 2), (2, 0)): c_ = pc[a:a + h, b:b + w]; k_ = ((pl[a:a + h, b:b + w] == lab) * np.exp(-((c_ - col) ** 2).sum(-1) / (2 * sg * sg)))[..., None]; S_ = S_ + c_ * k_; W_ = W_ + k_
            col = S_ / W_
        return col
    col = lean(col, 30, 3)
    # local contrast: pixels must say more than a blur does
    g = lambda A, k: np.asarray(Image.fromarray(np.clip(A, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(k)), float); wt = np.repeat(solid[..., None] * 255., 3, 2); bl = g(col * solid[..., None], 2.2) / np.maximum(.05, g(wt, 2.2) / 255); col = np.clip(bl + (col - bl) * 1.28, 0, 255); col = np.clip((col - 14) * 1.22 + 12, 0, 255)
    out = np.zeros_like(col)
    for i in range(1, n):
        q = lab == i; N = q.sum()
        if not N: continue
        P = col[q]; k = 3 if N < 60 else 4 if N < 220 else 5 if N < 900 else 6; C = km(P, k); C = C + (C - C.mean(0)) * .12; L = C @ [.3, .59, .11]; t = (L - L.min()) / max(1, np.ptp(L)); C = C + (t[:, None] - .5) * np.array([14, 4, -16]); out[q] = np.clip(C, 0, 255)[((P[:, None] - km(P, k)[None]) ** 2).sum(-1).argmin(1)]
    # a lone pixel joins its neighbours
    for _ in range(3):
        pad = np.pad(out, ((1, 1), (1, 1), (0, 0)), 'edge'); nb = np.stack([pad[:-2, 1:-1], pad[2:, 1:-1], pad[1:-1, :-2], pad[1:-1, 2:]], 2); same = (abs(nb - out[:, :, None]).sum(-1) < 6).sum(-1); d = abs(nb - out[:, :, None]).sum(-1); lone = solid & (same == 0) & (d.max(-1) < 190); j = d.argmin(-1); out[lone] = np.take_along_axis(nb, j[..., None, None].repeat(3, -1), 2)[:, :, 0][lone]
    # lines: dark where one thing lies over another, darker round the whole figure
    p = np.pad(lab, 1); up, dn, lf, rt = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]; big = np.array([0] + [1] * (n - 1)); inner = solid & (((dn != lab) & (dn > 0)) | ((rt != lab) & (rt > 0))); area_ = np.bincount(lab.ravel(), minlength=n); inner &= (area_[lab] > 150) & (lab < n0) & (dn < n0) & (rt < n0); out[inner] = out[inner] * np.array([.58, .52, .62])
    s4 = np.pad(solid, 1); ed = ~solid & (s4[:-2, 1:-1] | s4[2:, 1:-1] | s4[1:-1, :-2] | s4[1:-1, 2:]); pc = np.pad(out, ((1, 1), (1, 1), (0, 0))); ps = np.pad(solid, 1); acc = np.zeros_like(out); k = np.zeros((h, w))
    for a, b in ((0, 1), (2, 1), (1, 0), (1, 2)): q = ps[a:a + h, b:b + w]; acc += pc[a:a + h, b:b + w] * q[..., None]; k += q
    line = acc / np.maximum(1, k)[..., None] * np.array([.22, .17, .28]) + np.array([12, 6, 20]); out[ed] = line[ed]; A = np.zeros((h, w, 4), 'uint8'); A[..., :3] = np.clip(out, 0, 255); A[..., 3] = (solid | ed) * 255; return A
def heroB(tag, w):
    H = Image.open(f'w/s_hero{tag}.png').convert('RGBA'); A = np.asarray(H, float); a = A[..., 3:] / 255; P = Image.fromarray(np.concatenate([A[..., :3] * a, A[..., 3:]], -1).astype('uint8')).resize((w, round(w * 585 / 270)), Image.BOX); A = np.asarray(P, float); al = A[..., 3:]; c = A[..., :3] / np.maximum(1, al) * 255; al = (al > 110) * 255
    g = np.asarray(Image.fromarray(np.clip(c * (al > 0), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)), float); gw = np.asarray(Image.fromarray(np.repeat(al, 3, 2).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)), float) / 255; c = np.clip(c + (c - g / np.maximum(.05, gw)) * .55, 0, 255); c = np.clip((c - 12) * 1.10 + 6, 0, 255); return np.concatenate([c, al], -1).clip(0, 255).astype('uint8')
def quant(A, k, dith=0):
    h, w = A.shape[:2]; B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; A = A + np.tile(B, (h // 4 + 1, w // 4 + 1))[:h, :w, None] * dith; I = Image.fromarray(np.clip(A, 0, 255).astype('uint8')); q = I.quantize(k, Image.Quantize.MAXCOVERAGE if False else Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); return np.asarray(I.quantize(palette=q, dither=Image.Dither.NONE).convert('RGB'), float)
def birds(A, seed=3):   # a flock crossing the sun
    h, w = A.shape[:2]; r = np.random.default_rng(seed); u = w // 270; S = [["#...#", ".#.#.", "..#.."], ["##.##", "..#.."], [".#.#.", "#.#.#"], ["#.#", ".#."]]
    for i in range(13):
        x, y = int(w * (.60 + .024 * i + r.uniform(-.012, .012))), int(h * (.275 - .0065 * i + r.uniform(-.006, .006) + .012 * abs(i - 5) * .4)); s = S[i % 4 if i < 9 else 3]
        for j, l in enumerate(s):
            for k, c in enumerate(l):
                if c == '#' and x + (k + 1) * u < w: A[y + j * u:y + j * u + u, x + k * u:x + k * u + u] = (46, 26, 58)
def motes(A, n, seed=5):   # sparks and petals on the wind
    h, w = A.shape[:2]; r = np.random.default_rng(seed); u = max(1, w // 270)
    for i in range(n):
        x, y = int(r.uniform(.02, .97) * w), int(r.uniform(.40, .97) * h); c = [(255, 214, 130), (255, 170, 96), (238, 92, 78), (255, 240, 200)][i % 4]; k = r.uniform(.55, 1); e = u * (2 if i % 9 == 0 else 1); A[y:y + e, x:x + e] = A[y:y + e, x:x + e] * (1 - k) + np.array(c) * k
        if i % 5 == 0: A[y:y + u, max(0, x - u * 2):x] = A[y:y + u, max(0, x - u * 2):x] * .6 + np.array(c) * .4
if __name__ == '__main__':
    v = sys.argv[1]; tag = sys.argv[2] if len(sys.argv) > 2 else ''; w = 270 if v == 'A' else 540; W, H, hz, I = load(tag); O, d, D = back(W, H, hz, I); Y, X = np.mgrid[0:H, 0:W]; sh = np.exp(-(((X / W - .47) / .26) ** 2 + ((Y / H - .812) / .016) ** 2))[..., None] * .55; O = O * (1 - sh); h = round(w * 585 / 270)
    g = Image.fromarray(np.clip(O, 0, 255).astype('uint8')); s = np.asarray(g.resize((w, h), Image.BOX).filter(ImageFilter.UnsharpMask(1.1 if v == 'A' else .8, 85 if v == 'A' else 60, 1)), float); s = np.asarray(Image.fromarray(s.astype('uint8')), float); m = s.mean(-1, keepdims=True); s = np.clip(m + (s - m) * 1.12, 0, 255); s = (s - 128) * 1.06 + 126
    A = quant(s, 88 if v == 'A' else 200, 9 if v == 'A' else 7); birds(A); h_ = heroA(tag, w) if v == 'A' else heroB(tag, w); a = h_[..., 3:] / 255.; A = A * (1 - a) + h_[..., :3] * a; motes(A, 60)
    Image.fromarray(np.clip(A, 0, 255).astype('uint8')).save(f'w/pix{v}{tag}.png'); Image.fromarray(h_).save(f'w/pix{v}{tag}_hero.png'); print(v, tag, len(np.unique(A.astype('uint8').reshape(-1, 3), axis=0)), 'renk')
