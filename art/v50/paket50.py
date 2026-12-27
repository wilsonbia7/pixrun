"""V50 · python paket50.py sheet|horizon|ground|hero|menu [land or hero ids] : what the page carries, smooth and in full detail (lossy WebP, the alpha exact).
sheet: each picture at the scale its nearness asks for (small things 144 px a metre, trees 100, giants of the roadside 72); LSU = where it lies in the sheet.
Alpha of land pictures: 0..204 = how much is there, up to 255 = it glows."""
import sys, os, io, json, numpy as np; from PIL import Image; from scipy import ndimage as nd
import net50; from net50 import net, small, img, H_, V42
W_ = H_ + '/w/'; PM = dict(s=2, l=2, m=2, t=1.4, f=1.3, o=1)
def webp(A, f, q=84, mode=None):
    im = Image.fromarray(A, mode); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, exact=False, alpha_quality=100); open(W_ + f, 'wb').write(b.getvalue()); print(f, A.shape, len(b.getvalue()) // 1024, 'KB', flush=True)
def enc(P, a, g): return np.round(np.concatenate([np.clip(P, 0, 1), (a * np.where(g > .5, 1, .8))[..., None]], -1) * 255).astype('uint8')
def sheet(LT):
    pre = f'{LT}_' if LT else ''; sz, M = json.load(open(f'{V42}/w/{LT}.json')); S = {}
    for k in M:
        if k == '_': continue
        J = json.load(open(f'{V42}/w/{pre}{k}.json')); P, a, g = net(pre + k); q = PM[k[0]]; x, y, w, h, c = M[k]; x0 = round((-J['box'][0] * 72 - c) * 2); H2 = P.shape[0]; box = (max(0, H2 - 2 * h), H2, x0, x0 + 2 * w)   # the same frame as before: size and foot stay
        P, a, g = P[box[0]:box[1], box[2]:box[3]], a[box[0]:box[1], box[2]:box[3]], g[box[0]:box[1], box[2]:box[3]].astype(float)
        if q != 2: r = q / 2; sh = (max(1, round(a.shape[1] * r)), max(1, round(a.shape[0] * r))); g = np.asarray(Image.fromarray(g.astype(np.float32)).resize(sh, Image.BOX)); P, a = small(P, a, r)
        S[k] = enc(P, a, g)
    W = 3072; ks = sorted(S, key=lambda k: -S[k].shape[0]); sh, at = [], {}   # shelves: each takes the first row that still has room
    for k in ks:
        h, w = S[k].shape[:2]; r = next((r for r in sh if r[1] >= h and r[2] + w + 8 <= W), None)
        if r is None: r = [sh[-1][0] + sh[-1][1] + 8 if sh else 4, h, 4]; sh.append(r)
        at[k] = (r[2], r[0]); r[2] += w + 8
    H = (sh[-1][0] + sh[-1][1] + 7) // 4 * 4; T = np.zeros((H, W, 4), 'uint8')
    for k, (x, y) in at.items(): h, w = S[k].shape[:2]; T[y:y + h, x:x + w] = S[k]
    webp(T, f'S{LT}.webp'); json.dump([[W, H], {k: [*at[k], S[k].shape[1], S[k].shape[0]] for k in ks}], open(W_ + f'U{LT}.json', 'w')); Image.fromarray(T).save(W_ + f'S{LT}.png')
def horizon(LT):   # 4096 x 2856: six giants 1152 x 936, the same six small at their side, the far row 4096 x 576, the near row 4096 x 408
    pre = f'{LT}_' if LT else ''; T = np.zeros((2856, 4096, 4), 'uint8')
    for i, k in enumerate(('ma', 'mb', 'mc', 'md', 'me', 'mf')):
        P, a, g = net(pre + k); g = g.astype(np.float32); n = lambda s: np.asarray(Image.fromarray(g).resize(s, Image.BOX)); r = 1152 / a.shape[1]; A, b = small(P, a, r); T[i // 3 * 936:i // 3 * 936 + 936, i % 3 * 1152:i % 3 * 1152 + 1152] = enc(A, b, n((1152, 936))); A, b = small(P, a, r / 3); T[i * 312:i * 312 + 312, 3456:3840] = enc(A, b, n((384, 312)))
    for k, y in (('far', 1872), ('near', 2448)):
        P, a, g = net(pre + k, edge=.25); m = a > .5; up = np.maximum.accumulate(m, 0); hole = up & ~m; c = P[m]; l = c.sum(1); d = np.median(c[l <= np.percentile(l, 22)], 0); f = np.where(hole, 1 - a, 0)[..., None]; P = P * (1 - f) + d * f; a = np.where(up, np.maximum(a, hole), a); Z = enc(P, a, g); T[y:y + Z.shape[0], :4096] = Z[:, :4096]
    webp(T, f'P{LT}.webp', 80); Image.fromarray(T).save(W_ + f'P{LT}.png')
if __name__ == '__main__':
    for t in sys.argv[2:]: globals()[sys.argv[1]](int(t) if t.isdigit() else t)
