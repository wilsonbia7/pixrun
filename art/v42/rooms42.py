"""The places behind the inner pages at twice the detail: python rooms42.py [room ...] → w/room_<name>[_<part>].webp (600 x 1300, moving parts side by side).
From the renders of ../v38/rooms.py. No sprinkled dots: neighbours of a like colour melt together, then one short palette for the whole room and its parts."""
import os, sys, numpy as np; from scipy import ndimage; from multiprocessing import Pool; from PIL import Image, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); sys.path.insert(0, H_); from clump42 import oklab, unlab, islands, I1, I2, l2s
from menuhero42 import km, srgb, W3; R = '../v38/w/r/'
ALL = dict(demir=88, pazar=96, cadir=80, yurt=88, meydan=72, magara=80, oba=88, masa=80, ata=80); PART = dict(demir=dict(usta=(112, 158, 4), ates=(122, 130, 4)), yurt=dict(ates=(132, 118, 4)), oba=dict(ates=(112, 112, 4)), pazar=dict(tuccar=(116, 150, 2)), meydan=dict(mesA=(62, 92, 4), mesB=(62, 92, 4)))
def melt(L, n, sr):   # neighbours of a like colour become one patch
    for _ in range(n):
        B = L * 1.0; w = np.ones(L.shape[:2])
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): q = np.pad(L, ((1, 1), (1, 1), (0, 0)), 'edge')[1 + dy:1 + dy + L.shape[0], 1 + dx:1 + dx + L.shape[1]]; k = np.exp(-(((q - L) * W3) ** 2).sum(-1) / (2 * sr ** 2)); B += q * k[..., None]; w += k
        L = B / w[..., None]
    return L
def pic(f, sz=None):
    a = Image.open(f).convert('RGB'); a = a.crop((0, 0, *sz)) if sz else a; A = np.asarray(a, float); A = 255 * (A / 255) ** .78; g = np.asarray(Image.fromarray(A.astype('uint8')).filter(ImageFilter.GaussianBlur(14)), float); A = 255 - (255 - A) * (255 - np.clip(g - 96, 0, 255) * .5) / 255
    A = np.asarray(Image.fromarray(np.clip(A, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(2.2, 130, 2)), float); L = oklab(np.clip(A / 255, 0, 1).astype(np.float32))
    L = melt(L, 2, .026)
    l = L[..., 0]; l2 = (l - .5) * 1.20 + .515; l2 = np.where(l2 > .78, .78 + .19 * np.tanh((l2 - .78) / .19), l2).clip(.08, .985)   # bright things keep their form instead of running into one flat white
    # lamps, flames and glass: a light has a dark rim, a body and a pale heart
    hot = ndimage.binary_opening(l > .84, iterations=2); lab, m = ndimage.label(hot)
    if m:
        dep = ndimage.distance_transform_edt(hot); top = ndimage.maximum(dep, lab, range(m + 1)); top[0] = 1; u = np.clip(dep / np.maximum(top[lab], 3), 0, 1) ** .8; warm = np.clip(L[..., 2] / .06, 0, 1)
        l2 = np.where(hot, .60 + .37 * u, l2); L = L.copy(); L[..., 1] = np.where(hot, L[..., 1] + warm * (.115 * (1 - u) ** 1.2 + .010), L[..., 1]); wm = ndimage.mean(L[..., 2], lab, range(m + 1))[lab] > .035; L[..., 2] = np.where(hot & wm, np.maximum(L[..., 2], .115), L[..., 2]); L[..., 2] = np.where(hot, L[..., 2] * (1 - .25 * u) + warm * .035 * (1 - u), L[..., 2])
    d = np.clip((.45 - l2) / .4, 0, 1); return np.stack([l2, L[..., 1] * 1.16 + .006 * d, L[..., 2] * 1.16 - .010 * d], -1)
def one(n):
    A = pic(f'{R}{n}.png'); P = {k: [pic(f'{R}{n}_{k}{i}.png', (w * 2, h * 2)) for i in range(c)] for k, (w, h, c) in PART.get(n, {}).items()}; big = np.concatenate([A.reshape(-1, 3)] + [q.reshape(-1, 3)[::3] for v in P.values() for q in v]); ch = np.hypot(big[:, 1], big[:, 2]); hu = ((np.arctan2(big[:, 2], big[:, 1]) + np.pi) * 24 / 6.2832).astype(int) % 24 * 5 + (big[:, 0] * 4.99).astype(int) + 200 * (ch < .035); cnt = np.bincount(hu); pr = 1 / cnt[hu] ** .55; C = km(big[np.random.default_rng(1).choice(len(big), 9000, False, pr / pr.sum())], ALL[n], 12); RGB = np.round(srgb(C) * 255).astype('uint8')
    def ix(L):
        o = np.empty(L.shape[:2], int)
        for y in range(0, L.shape[0], 50): o[y:y + 50] = (((L[y:y + 50, :, None] - C[None, None]) * W3) ** 2).sum(-1).argmin(-1)
        return islands(o, np.ones(o.shape, bool), 4)
    out = [('', RGB[ix(A)])] + [('_' + k, np.concatenate([RGB[ix(q)] for q in v], 1)) for k, v in P.items()]; r = 0
    for s, a in out: f = f'w/room_{n}{s}.webp'; Image.fromarray(a).save(f, 'WEBP', lossless=True, quality=100, method=6); r += os.path.getsize(f)
    return n, r // 1024, 'KB'
if __name__ == '__main__':
    L = [a for a in sys.argv[1:] if a in ALL] or list(ALL)
    with Pool(2) as p: [print(*q, flush=True) for q in p.imap(one, L)]
