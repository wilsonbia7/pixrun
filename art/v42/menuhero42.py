"""The start page's heroes at twice the detail: python menuhero42.py [ids] → w/mh_<id>.webp (2048 x 2232: twelve wind frames of 512 x 744).
From the renders of ../v38/herofr.py (w/h/<id>_<n>.png, _i.png = what lies where). Every stuff gets its own short palette (dark steps lean to violet, light ones to gold), chosen once
for all twelve frames; patches instead of grain, a dark line round the whole and a thin one where two things meet; the face keeps eyes, brows and mouth.
Alpha = 255 - material (1..31), as the outfits expect."""
import os, sys, io, numpy as np; from multiprocessing import Pool; from PIL import Image; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); sys.path.insert(0, H_); from clump42 import oklab, unlab, islands, s2l, l2s, I1, I2
W, H = 512, 744; R = '../v38/w/h/'
def load(i, n):
    a = Image.open(f'{R}{i}_{n}.png').convert('RGBA'); q = np.asarray(a, np.float32) / 255; q[..., :3] *= q[..., 3:]; q = np.stack([np.asarray(Image.fromarray(q[..., k]).resize((W, H), Image.LANCZOS)) for k in range(4)], -1); al = q[..., 3]; c = q[..., :3] / np.maximum(al, .05)[..., None]
    I = np.asarray(Image.open(f'{R}{i}_{n}_i.png').convert('RGBA')); key = np.where(I[..., 3] > 127, 1 + np.rint(I[..., 0] / 63.75).astype(int) + np.rint(I[..., 1] / 63.75).astype(int) * 8 + np.rint(I[..., 2] / 63.75).astype(int) * 64, 0)
    return np.clip(c, 0, 1), al, key[((np.arange(H) + .5) * 1.5).astype(int)][:, ((np.arange(W) + .5) * 1.5).astype(int)]
def grade(L):   # more body: contrast, colour, violet below and gold above
    l = L[..., 0]; C = np.hypot(L[..., 1], L[..., 2]); l2 = np.clip((l - .52) * 1.10 + .555, .10, .985); k = 1.22 * np.clip(C / .02, 0, 1) + 1.0 * (1 - np.clip(C / .02, 0, 1)); d = np.clip((.48 - l2) / .4, 0, 1); u = np.clip((l2 - .72) / .3, 0, 1); return np.stack([l2, L[..., 1] * k + .010 * d + .002 * u, L[..., 2] * k - .034 * d + .016 * u], -1)
def km(P, k, it=16):
    q = np.quantile(P[:, 0], (np.arange(k) + .5) / k); C = np.array([P[np.argmin(abs(P[:, 0] - v))] for v in q]); w = np.array([1.0, 1.7, 1.7])
    for _ in range(it):
        a = (((P[:, None] - C[None]) * w) ** 2).sum(-1).argmin(1)
        for i in range(k):
            m = a == i
            if m.any(): C[i] = P[m].mean(0)
    return C
W3 = np.array([1.0, 1.7, 1.7])
def smooth(L, m, sr=.05):   # neighbours of the same stuff and a like colour melt together
    for _ in range(5):
        S = L * 1.0; w = np.ones(m.shape); 
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            B = np.roll(L, (dy, dx), (0, 1)); k = np.exp(-(((B - L) * W3) ** 2).sum(-1) / (2 * sr * sr)) * (np.roll(m, (dy, dx), (0, 1)) == m) * (.7 if dy and dx else 1); S += B * k[..., None]; w += k
        L = S / w[..., None]
    return L
srgb = lambda q: np.clip(l2s(np.clip(((q @ I2.T) ** 3) @ I1.T, 0, 1)), 0, 1)
def one(i):
    F = [load(i, n) for n in range(12)]; ks = np.unique(np.concatenate([np.unique(f[2]) for f in F[:1]])); assert len(ks) <= 32, (i, len(ks)); lab, mats = [], []
    for c, al, key in F:
        on = (al > .5); K = np.searchsorted(ks, key); K = np.where(np.isin(key, ks), np.minimum(K, len(ks) - 1), 0); lone = on & (K == 0)
        if lone.any(): j = nd.distance_transform_edt(K == 0, return_distances=False, return_indices=True); K = np.where(lone, K[j[0], j[1]], K)
        m = np.where(on, K, 0); u = sum(np.roll(m > 0, s, ax).astype(int) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))); m[u == 0] = 0; L = oklab(c); mats.append(m); lab.append(grade(smooth(L, m)))
    pal, off = [np.zeros((1, 3))], {0: 0}; b = 1
    for v in range(1, len(ks)):
        P = np.concatenate([lab[f][mats[f] == v] for f in (0, 4, 8)]); n = len(P) / 3
        if len(P) < 4: off[v] = b; pal.append(np.zeros((1, 3))); b += 1; continue
        P = P[np.random.default_rng(v).permutation(len(P))[:6000]]; k = int(np.clip(min(3 + np.log2(max(n, 8) / 60) * 1.15, 1.5 + (P * W3).std(0).sum() / .021), 3, 11)); C = km(P, k); off[v] = b; pal.append(C); b += k
    PAL = np.concatenate(pal); RGB = np.round(srgb(PAL) * 255); O = np.zeros((H * 3, W * 4, 4), 'uint8'); base = None
    for f in range(12):
        m, L = mats[f], lab[f]; ix = np.zeros((H, W), int)
        for v in range(1, len(ks)):
            q = m == v
            if q.any(): C = PAL[off[v]:off[v] + len(pal[v])]; ix[q] = off[v] + (((L[q][:, None] - C[None]) * W3) ** 2).sum(-1).argmin(1)
        on = m > 0; small = np.isin(m, [v for v in range(1, len(ks)) if (mats[0] == v).sum() < 90]); ix = islands(np.where(small, -9, ix), on & ~small, 4) if small.any() else islands(ix, on, 4); ix = np.where(small, 0, ix)
        if small.any():
            for v in np.unique(m[small]): q = m == v; C = PAL[off[v]:off[v] + len(pal[v])]; ix[q] = off[v] + (((L[q][:, None] - C[None]) * W3) ** 2).sum(-1).argmin(1)
        c = RGB[ix]; dn, rt = np.roll(m, -1, 0), np.roll(m, -1, 1); se = on & ~small & (((dn != m) & (dn > 0)) | ((rt != m) & (rt > 0))) & ((mats[0][..., None] == 0).any(-1) | True); ar = np.bincount(m.ravel(), minlength=len(ks)); se &= ar[m] > 500; c[se] = c[se] * (.62, .55, .68) + (4, 0, 8)
        P = np.pad(on, 1); nb = ((0, 1), (2, 1), (1, 0), (1, 2)); acc = np.zeros((H, W, 3)); k = np.zeros((H, W)); em = np.zeros((H, W), int); pc = np.pad(c * on[..., None], ((1, 1), (1, 1), (0, 0))); pm = np.pad(m, 1)
        for a, d in nb: acc += pc[a:a + H, d:d + W]; k += P[a:a + H, d:d + W]; em = np.maximum(em, pm[a:a + H, d:d + W])
        ed = ~on & (k > 0); ln = acc / np.maximum(1, k)[..., None] * (.20, .16, .27) + (12, 6, 20); c[ed] = ln[ed]; id_ = np.where(ed, em, m); A = np.zeros((H, W, 4), 'uint8'); A[..., :3] = np.where((on | ed)[..., None], np.clip(c, 0, 255), 0); A[..., 3] = np.where(on | ed, 255 - id_, 0)
        if f == 0: base = A; L0 = F[0][0] * F[0][1][..., None]
        else: mv = abs(F[f][0] * F[f][1][..., None] - L0).max(-1) > .05; mv = nd.binary_closing(nd.binary_opening(mv, np.ones((2, 2))), iterations=2); mv = nd.binary_dilation(mv, iterations=2); A = np.where(mv[..., None], A, base)
        O[f // 4 * H:f // 4 * H + H, f % 4 * W:f % 4 * W + W] = A
    im = Image.fromarray(O); im.save(f'w/mh_{i}.webp', 'WEBP', lossless=True, quality=100, method=6); return i, os.path.getsize(f'w/mh_{i}.webp') // 1024, 'KB', len(PAL), 'colours', len(ks)
if __name__ == '__main__':
    IDS = sys.argv[1:] or 'kipcak hun alpkiz kam kaan bedevi ingiliz viking hashashi korsan cin agojie firavun alman mim can'.split()
    with Pool(min(2, len(IDS))) as p: [print(*q, flush=True) for q in p.imap(one, IDS)]
