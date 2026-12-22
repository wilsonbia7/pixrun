"""python3 art/v38/herosheet.py <id…> → w/sheet_<id>.webp: a hero's wind frames as true pixel art on one sheet (4 across). The body keeps the first
frame's pixels; only what the wind moves is taken from the later ones, with the same few colours. Alpha = 255 - material (1..31), for outfits."""
import os, sys, io, json, numpy as np; from PIL import Image, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); from pix import km
W, H, S = 256, 372, 3; Lw = np.array([.3, .59, .11])
NB = ((0, 1), (2, 1), (1, 0), (1, 2), (0, 0), (2, 2), (0, 2), (2, 0))
def load(i, n, s=S):
    A = np.asarray(Image.open(f'w/h/{i}_{n}.png').convert('RGBA'), float); I = np.asarray(Image.open(f'w/h/{i}_{n}_i.png').convert('RGBA')); key = np.where(I[..., 3] > 127, 1 + np.rint(I[..., 0] / 63.75).astype(int) + np.rint(I[..., 1] / 63.75).astype(int) * 8 + np.rint(I[..., 2] / 63.75).astype(int) * 64, 0)
    B = lambda A: A.reshape(H, s, W, s, *A.shape[2:]).swapaxes(1, 2).reshape(H, W, s * s, *A.shape[2:]); return B(A), B(key)
def pixels(hb, kb, ks, mem):   # mem: what the first frame decided (ramps, which cloth has gold thread)
    s2 = hb.shape[2]; K = np.searchsorted(ks, kb); K = np.where(np.isin(kb, ks), K, 0); n0 = len(ks); cnt = np.stack([(K == i).sum(-1) for i in range(n0)], -1); solid = cnt[..., 1:].sum(-1) >= s2 * .42; first = 'tot' not in mem; mem.setdefault('tot', cnt.reshape(-1, n0).sum(0)); tot = mem['tot']
    M = cnt.astype(float); M[..., 0] = -1; M *= 1 + .55 * np.exp(-tot / tot.sum() * 60); lab = np.where(solid, M.argmax(-1), 0); m = (K == lab[..., None]) & (hb[..., 3] > 100); c = m.sum(-1); col = (hb[..., :3] * m[..., None]).sum(2) / np.maximum(1, c)[..., None]; col[c == 0] = hb[c == 0][..., :3].mean(1); mat = lab.copy()
    R_, G_, B_ = hb[..., 0], hb[..., 1], hb[..., 2]; ok = hb[..., 3] > 100; n = n0
    for i in range(1, n0):
        for kind in (0, 1):
            tag = f'{i}g{kind}'; me = (K == i) & ok; q = mat == i
            if first:
                if q.sum() < 700 or np.percentile((hb[..., :3] @ Lw)[me], 80) > 125 or (kind and np.median((R_ - B_)[me]) > 40): mem[tag] = 0; continue
            if not first and not mem[tag]: continue
            g_ = ((R_ - B_ > 58) & (G_ > R_ * .50) & (G_ < R_ * .88) & (G_ > 62) if not kind else (R_ - B_ > 34) & (G_ <= R_ * .50)) & me; t_ = q & (lab == i) & (g_.sum(-1) >= s2 * (.5 if kind else .30))
            if first: mem[tag] = int(30 < t_.sum() < q.sum() * .45)
            if mem[tag]: lab[t_] = n0 + i * 2 + kind; col[t_] = ((hb[..., :3] * g_[..., None]).sum(2) / np.maximum(1, g_.sum(-1))[..., None])[t_]
    for _ in range(3):   # broad clean patches
        pc = np.pad(col, ((1, 1), (1, 1), (0, 0)), 'edge'); pl = np.pad(lab, 1); S_, W_ = col * 1., np.ones((H, W, 1))
        for a, b in NB: c_ = pc[a:a + H, b:b + W]; k_ = ((pl[a:a + H, b:b + W] == lab) * np.exp(-((c_ - col) ** 2).sum(-1) / 1800))[..., None]; S_ += c_ * k_; W_ += k_
        col = S_ / W_
    g = lambda A, k: np.asarray(Image.fromarray(np.clip(A, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(k)), float); wt = np.repeat(solid[..., None] * 255., 3, 2); bl = g(col * solid[..., None], 2.2) / np.maximum(.05, g(wt, 2.2) / 255); col = np.clip(bl + (col - bl) * 1.28, 0, 255); col = np.clip((col - 14) * 1.22 + 12, 0, 255); out = np.zeros_like(col)
    for i in np.unique(lab[lab > 0]):
        q = lab == i; P = col[q]; N = len(P); k = f'r{i}'
        if k not in mem:
            C = km(P, 3 if N < 60 else 4 if N < 220 else 5 if N < 900 else 6); D = C + (C - C.mean(0)) * .12; L = D @ Lw; t = (L - L.min()) / max(1, np.ptp(L)); mem[k] = (C, np.clip(D + (t[:, None] - .5) * np.array([14, 4, -16]), 0, 255))
        C, D = mem[k]; out[q] = D[((P[:, None] - C[None]) ** 2).sum(-1).argmin(1)]
    for _ in range(3):
        pad = np.pad(out, ((1, 1), (1, 1), (0, 0)), 'edge'); nb = np.stack([pad[:-2, 1:-1], pad[2:, 1:-1], pad[1:-1, :-2], pad[1:-1, 2:]], 2); d = abs(nb - out[:, :, None]).sum(-1); lone = solid & ((d < 6).sum(-1) == 0) & (d.max(-1) < 190); j = d.argmin(-1); out[lone] = np.take_along_axis(nb, j[..., None, None].repeat(3, -1), 2)[:, :, 0][lone]
    ar = mem.setdefault('area', np.bincount(mat.ravel(), minlength=n0)); p = np.pad(mat, 1); dn, rt = p[2:, 1:-1], p[1:-1, 2:]; inner = solid & (((dn != mat) & (dn > 0)) | ((rt != mat) & (rt > 0))) & (ar[mat] > 150) & (lab < n0); out[inner] *= np.array([.58, .52, .62])
    ps = np.pad(solid, 1); pc = np.pad(out, ((1, 1), (1, 1), (0, 0))); pm = np.pad(mat, 1); acc = np.zeros_like(out); k = np.zeros((H, W)); em = np.zeros((H, W), int)
    for a, b in NB[:4]: q = ps[a:a + H, b:b + W]; acc += pc[a:a + H, b:b + W] * q[..., None]; k += q; em = np.maximum(em, pm[a:a + H, b:b + W])
    ed = ~solid & (k > 0); line = acc / np.maximum(1, k)[..., None] * np.array([.22, .17, .28]) + np.array([12, 6, 20]); out[ed] = line[ed]; idm = np.where(ed, em, mat); A = np.zeros((H, W, 4), 'uint8'); A[..., :3] = np.clip(out, 0, 255); A[..., 3] = np.where(solid | ed, 255 - idm, 0); return A
def sheet(i, n=12):
    mem = {}; F = [load(i, 0)]; ks = np.unique(F[0][1]); assert len(ks) <= 32, len(ks); base = pixels(*F[0], ks, mem); R = [base]; ref = F[0][0].copy(); ref[..., :3] *= ref[..., 3:] / 255; ch = []
    for k in range(1, n):
        hb, kb = load(i, k); P = pixels(hb, kb, ks, mem); h2 = hb.copy(); h2[..., :3] *= h2[..., 3:] / 255; d = abs(h2 - ref).mean(2).max(-1); mv = d > 9; q = np.pad(mv, 1); c = sum(q[a:a + H, b:b + W].astype(int) for a, b in NB); mv = (mv & (c > 1)) | (c > 3); R.append(np.where(mv[..., None], P, base)); ch.append(mv.mean())
    A = np.zeros((H * ((n + 3) // 4), W * 4, 4), 'uint8')
    for k, r in enumerate(R): A[k // 4 * H:k // 4 * H + H, k % 4 * W:k % 4 * W + W] = r
    im = Image.fromarray(A); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); open(f'w/sheet_{i}.webp', 'wb').write(b.getvalue()); im.save(f'w/sheet_{i}.png')
    names = json.load(open(f'w/h/{i}_ids.json')) if os.path.exists(f'w/h/{i}_ids.json') else None; print(i, 'moving %.1f%%' % (100 * np.mean(ch)), len(b.getvalue()), 'bytes', len(ks), 'materials', [int(k) for k in ks]); return im
if __name__ == '__main__':
    for i in sys.argv[1:]: sheet(i)
