"""V50 · the pictures of the lands and the skins of the heroes at the weight they ship with: python kucult50.py → w/k/*.webp (page takes these)"""
import os, sys, glob; from PIL import Image; from multiprocessing import Pool
H = os.path.dirname(os.path.abspath(__file__)); W = H + '/w/'; os.makedirs(W + 'k', exist_ok=True)
def one(f):
    n = os.path.basename(f)[:-4 if f.endswith('.png') else -5]; o = W + 'k/' + n + '.webp'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): return n, os.path.getsize(o)
    im = Image.open(f); im.load(); q, a = (60, 72) if n[0] == 'S' else (58, 72) if n[0] == 'P' else (56, 80)
    if n[0] == 'P':   # what reaches the upper edge of its field (smoke, a wing) thins out there instead of being cut
        import numpy as np; A = np.asarray(im.convert('RGBA')).copy()
        for x0, x1, ys, h in ((0, 3456, (0, 936), 120), (3456, 3840, (0, 312, 624, 936, 1248, 1560), 40)):
            for y in ys:
                t = A[y:y + 4, x0:x1, 3].max(0) > 60
                if t.sum() < 6: continue
                r = np.linspace(0, 1, h); r = (r * r * (3 - 2 * r))[:, None]; from scipy.ndimage import binary_dilation; m = binary_dilation(t, iterations=int(h * 1.6)); v = A[y:y + h, x0:x1, 3]; A[y:y + h, x0:x1, 3] = np.where(m[None], v * r, v).astype('uint8')
        im = Image.fromarray(A)
    if n.startswith('ht_'): im = im.resize((1280, 1600), Image.LANCZOS); q = 66
    im.save(o, 'WEBP', quality=q, alpha_quality=a, method=5); return n, os.path.getsize(o)
if __name__ == '__main__':
    L = [W + '%s%d%s.png' % (c, n, s) for n in range(9) for c, s in (('S', ''), ('P', ''), ('G', 'r'), ('G', 'b'), ('G', 'g'), ('G', 'a'))] + sorted(glob.glob(W + 'ht_*.webp')); L = [f for f in L if os.path.exists(f)]
    with Pool(2) as p: R = list(p.imap(one, L))
    print(len(R), sum(b for _, b in R) // 1024, 'KB', [n for n, b in R if b > 900000])
