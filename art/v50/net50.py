"""V50 · NET: the same renders as V42, painted without patches. python net50.py <names…> → w/<name>.png
Every stuff keeps its hand-chosen ramp (clump42), but the light runs through it smoothly, the grain of the render stays, edges are soft and the picture keeps
all the pixels of the render (144 a metre). A thin dark edge only round the whole silhouette, drawn into the soft border."""
import sys, os, re, json, numpy as np; from PIL import Image; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); V42 = H_ + '/../v42'; sys.path.insert(0, V42)
import clump42 as C42; from clump42 import load, oklab, l2s, s2l, hx, ramp, tones, RP, TH, I1, I2
srgb = lambda q: np.clip(l2s(np.clip(((q @ I2.T) ** 3) @ I1.T, 0, 1)), 0, 1)
lum = lambda X: X @ np.array([.3, .59, .11])
def gs(X, M, s): return nd.gaussian_filter(np.where(M, X, 0), s) / np.maximum(.05, nd.gaussian_filter(M.astype(float), s))
def flow(v, rp, th):   # the light v through the ramp: the steps' middles are its knots
    e = np.r_[th[0] - (th[1] - th[0]), th, th[-1] + (th[-1] - th[-2]) * 1.1]; k = (e[1:] + e[:-1]) / 2; L = oklab(rp); return np.stack([np.interp(v, k, L[:, i]) for i in range(3)], -1)
def net(name, gain=.74, k=1.0, grain=.55, edge=.55, over=None):
    th_ = int(name[0]) if name[0].isdigit() and name[1] == '_' else 0; D, g = load(f'{V42}/w/{name}.exr'); J = json.load(open(f'{V42}/w/{name}.json')); mats = {int(a): b.split('.')[0] for a, b in J['mats'].items()}
    G = lambda *n: next((g(q) for q in n if any(q in a for a in D)), None); sq = lambda X: X[..., 0] if X.ndim == 3 else X
    C = G('Combined'); A = G('DiffCol', 'Diffuse Color')[..., :3]; I = np.round(sq(G('IndexMA', 'Material Index'))).astype(int); EM = G('Emit', 'Emission'); al = np.clip(C[..., 3], 0, 1); m = al > .02; rgb = C[..., :3] / np.maximum(al, 1e-3)[..., None]
    bad = m & ~np.isin(I, [a for a in mats if a > 0])   # soft border: takes the stuff beside it
    if bad.any(): j = nd.distance_transform_edt(~(m & ~bad), return_distances=False, return_indices=True); I = np.where(bad, I[j[0], j[1]], I); A = np.where(bad[..., None], A[j[0], j[1]], A)
    lt = lum(rgb) / np.maximum(lum(A), .02) * gain; lt = np.minimum(lt, 2.2); O = np.zeros((*m.shape, 3)); own = lambda n: '_' in n and n.split('_')[0] in ('mt', 'st', 'lf', 'lp0', 'lp1', 'me', 'cr'); glow = np.zeros(m.shape, bool)
    for q in np.unique(I[m]):
        n = mats.get(q, '?'); M = m & (I == q)
        if n.startswith('em'):   # shines by itself: a hot heart, a coloured rim
            base = hx(int(n.split('_')[1], 16)) if re.fullmatch('em_[0-9a-f]{6}.*', n) else np.median(l2s(np.clip(rgb[M] / max(1e-3, np.percentile(rgb[M].max(-1), 90)), 0, 1)), 0); b = oklab(base); d = nd.distance_transform_edt(M); h = np.clip(d / max(3, np.percentile(d[M], 85)), 0, 1)[..., None]
            O[M] = (b * (.88, 1.15, 1.15) * (1 - h) + (b * (1.05, .55, .6) + (.05, 0, 0)) * h)[M]; glow |= M; continue
        if n.startswith('cr_'): rp = tones(n, th_); v = lum(rgb); lo, hi = np.percentile(v[M], (3, 97)); O[M] = flow(gs((v - lo) / max(1e-6, hi - lo), M, .7), rp, (.08, .20, .36, .56, .78, .93))[M]; continue
        k0 = n if n in RP else next((a for a in RP if n.startswith(a)), None); rp = tones(n, th_) if own(n) else RP[k0] if k0 else ramp(np.clip(l2s(np.median(A[M], 0)), 0, 1))
        K = len(rp); th = TH.get(K) or tuple(np.linspace(.12, .85, K - 1)); leaf = n.startswith(('leaf', 'gold', 'red', 'pine', 'moss', 'lp', 'lf')); v = gs(lt, M, .6)
        if n.endswith('dk'): v = v * .52
        if n == 'moss': v = v * .8 + .32
        if n == 'rockcl': v = v * .72
        if leaf: v = .55 * v + .26 * gs(lt, M, 5) + .26 * gs(lt, M, 16)   # heads of leaves gather the light, every leaf still turns its own way
        else: v = .80 * v + .20 * gs(lt, M, 6)
        lab = flow(v, rp, th); la = np.log(np.maximum(lum(A), .004)); d = np.where(M, la - gs(la, M, 14), 0); lab[..., 0] *= np.exp(np.clip(d, -.7, .5) * grain * .42)   # the grain of the stuff itself
        own_c = oklab(np.clip(l2s(A), 0, 1)); md = np.median(own_c[M], 0); lab[..., 1:] += np.clip(own_c[..., 1:] - md[1:], -.07, .07) * .75   # moss on stone, rust on iron keep their colour
        O[M] = lab[M]
    if EM is not None:
        E3 = EM[..., :3]; e = lum(E3); cr = np.isin(I, [q for q, n in mats.items() if n.startswith('cr_')]); h = m & (e > .06) & ~glow & ~cr & (E3[..., 0] > 1.6 * E3[..., 2])   # only fire is painted as fire: a crystal shines in its own colour
        if h.sum() > 20: L = oklab(np.stack([hx(x) for x in (0x7a1c14, 0xc83a10, 0xff7a1c, 0xffc040, 0xfff0a0)])); u = np.percentile(e[h], (8, 40, 65, 85, 97)); O[h] = np.stack([np.interp(e, u + np.arange(5) * 1e-6, L[:, i]) for i in range(3)], -1)[h]; glow |= h
    # contact shade: what stands behind another thing darkens towards it
    Z = sq(G('Depth')); Z = np.where(Z > 1e5, 1e5, Z); f = nd.gaussian_filter(np.where(m, np.minimum(Z, 1e3), 0), 5) / np.maximum(.05, nd.gaussian_filter(m.astype(float), 5)); span = .5 if J.get('px', 72) > 30 else 6; O[..., 0] *= np.where(m & ~glow, 1 - .34 * np.clip((Z - f) / span, 0, 1), 1)
    ins = nd.distance_transform_edt(al > .5); O[..., 0] *= np.where(m & ~glow, 1 - edge * np.clip(1 - ins / 2.6, 0, 1), 1)
    P = srgb(O); P[~m] = 0; j = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); P = np.where(m[..., None], P, P[j[0], j[1]]); a = al.copy()   # colour runs on under the clear border: no dark fringe when it is made smaller
    if k != 1: P, a = small(P, a, k)
    return P, a, glow
def small(P, a, k):   # to k of the size, weighted by what is there
    h, w = max(1, round(a.shape[0] * k)), max(1, round(a.shape[1] * k)); r = lambda X: np.asarray(Image.fromarray(X.astype(np.float32)).resize((w, h), Image.LANCZOS)); q = np.clip(r(a), 0, 1); w0 = np.maximum(a, 1e-3); s = np.maximum(r(w0), 1e-3); return np.clip(np.stack([r(P[..., i] * w0) / s for i in range(3)], -1), 0, 1), q
def img(P, a): return np.round(np.concatenate([P, a[..., None]], -1) * 255).astype('uint8')
if __name__ == '__main__':
    for n in sys.argv[1:]: P, a, _ = net(n); Image.fromarray(img(P, a)).save(f'{H_}/w/{n}.png'); print(n, a.shape, flush=True)
