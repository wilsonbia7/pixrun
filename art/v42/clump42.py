"""python clump42.py <names…> : w/<name>.exr → w/<name>.png, pixel art in flat patches.
Each material has a ramp of steps (dark = colder and towards violet or teal, light = warmer); the light of the render picks the step, a vote among neighbours
rounds the patches, islands under MIN pixels join what is round them. Then lines: dark round every silhouette, a darker step where one thing stands before another,
a lit edge where a thing meets the sun. No dots, no gradients."""
import sys, os, re, json, math, numpy as np, OpenEXR
from PIL import Image
from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__))
# ---- colour in OKLab
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]]); I1, I2 = np.linalg.inv(M1), np.linalg.inv(M2)
s2l = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); l2s = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
oklab = lambda rgb: np.cbrt(s2l(np.asarray(rgb, float)) @ M1.T) @ M2.T
def unlab(q):   # back to sRGB 0..1, less colour until it fits
    q = np.asarray(q, float).copy()
    for _ in range(24):
        r = ((q @ I2.T) ** 3) @ I1.T
        if r.min() > -.002 and r.max() < 1.004: break
        q[1:] *= .95
    return np.clip(l2s(np.clip(r, 0, 1)), 0, 1)
hx = lambda h: np.array([(h >> 16 & 255), (h >> 8 & 255), h & 255]) / 255
def ramp(base, n=6, sat=1.18, dark=.36, light=1.17, vio=34, yel=20):
    Lb, a, b = oklab(base); C = math.hypot(a, b); h = math.degrees(math.atan2(b, a)) % 360; out = []
    for i in range(n):
        t = i / (n - 1); k = dark + (light - dark) * t ** .86; L = min(.97, Lb * k + .035 * (1 - t)); u = (t - .62)   # .62 = the colour itself
        dn = -(h + 70) if h < 105 else 262 - h; dn = max(-vio, min(vio, dn)); up = 100 - h; up = up - 360 if up > 180 else up; up = max(-yel, min(yel, up)); hh = h + (dn * (-u / .62) if u < 0 else up * (u / .38)); c = C * sat * (1.0 - .30 * abs(u) ** 1.3) + (.030 * (-u / .62) if u < 0 else 0)
        out.append(unlab((L, c * math.cos(math.radians(hh)), c * math.sin(math.radians(hh)))))
    return np.array(out)
# ---- the hand-chosen ramps: dark to light. Whatever is not here gets ramp(its own colour)
R = {
 'bark': [0x1c1426, 0x35202e, 0x563236, 0x7e4c3c, 0xa87048, 0xd29c5e],
 'stone': [0x231f38, 0x3f3a54, 0x625c70, 0x8c8486, 0xb9ac9a, 0xe6d8b4, 0xfff4d2],
 'moss': [0x12302e, 0x1f4a34, 0x3a6c34, 0x68943a, 0xa2c048, 0xdce468],
 'leaf': [0x0e2432, 0x14403c, 0x1f603c, 0x3c8638, 0x74ae3a, 0xb4d448, 0xe8f07c],
 'leaf2': [0x14382e, 0x2a6034, 0x568c36, 0x92b83c, 0xcadc50, 0xf4f490],
 'gold': [0x3a1a30, 0x6c2c30, 0xa8482a, 0xdc7a28, 0xf8ac38, 0xffd860, 0xfff2a4],
 'red': [0x2c1230, 0x581c38, 0x902c38, 0xc84630, 0xee7238, 0xffa850, 0xffd890],
 'em_lit': [0xf08a28, 0xffc048, 0xfff0a0], 'em_fire': [0xf0702c, 0xffb038, 0xfff4b0], 'em_water': [0x4ab4d8, 0x9ae4f0, 0xf0ffff], 'em_berry': [0xc8302c, 0xff6a3a, 0xffc890],
 'foam': [0x1c4a7c, 0x2c74a8, 0x4aa8d0, 0x84d4e8, 0xc8f4f4, 0xf4ffff],
 'rockcl': [0x1a1c38, 0x302f50, 0x4e4a68, 0x746e80, 0x9e9490, 0xccbfa2, 0xf2e6ba],
 'tile': [0x14243e, 0x144a5c, 0x147c80, 0x28aa9c, 0x6cd8b8, 0xc8f8d8],
 'brass': [0x3c1c2c, 0x7a3c2c, 0xb8702c, 0xe8a838, 0xffd868, 0xfff6b8],
 'pine': [0x0a1a30, 0x10303c, 0x184c44, 0x2a6c46, 0x4e9048, 0x88b450],
}
RP = {k: np.array([hx(q) for q in v]) for k, v in R.items()}
TH = {5: (.13, .30, .52, .78), 6: (.10, .22, .38, .58, .82), 7: (.08, .18, .31, .47, .66, .88)}
def vote(ix, m, K, n=1, w0=1.4):   # each pixel takes the step most of its neighbours hold
    for _ in range(n):
        S = np.stack([nd.uniform_filter((ix == k).astype(np.float32) * m, 3, mode='constant') * 9 + (ix == k) * w0 for k in range(K)]); ix = np.where(m, S.argmax(0), ix)
    return ix
def islands(key, m, mn):   # patches under mn pixels join the neighbour they touch most
    h, w = key.shape
    for _ in range(3):
        lab = np.zeros((h, w), np.int32); b = 0
        for v in np.unique(key[m]): l, c = nd.label((key == v) & m); lab[l > 0] = l[l > 0] + b; b += c
        sz = np.bincount(lab.ravel(), minlength=b + 1); small = m & (sz[lab] < mn)
        if not small.any(): break
        ys, xs = np.where(small); P = np.pad(key, 1, constant_values=-1); G = np.pad(m & ~small, 1); o = key.copy(); n4 = [P[ys + 1 + dy, xs + 1 + dx] for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))]; g4 = [G[ys + 1 + dy, xs + 1 + dx] for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))]; N = np.stack(n4, 1); Q = np.stack(g4, 1); cnt = np.stack([((N == N[:, [j]]) & Q).sum(1) * Q[:, j] for j in range(4)], 1); j = cnt.argmax(1); ok = cnt.max(1) > 0; o[ys[ok], xs[ok]] = N[np.arange(len(j)), j][ok]; key = o
    return key
def load(f):
    D = {}
    for p in OpenEXR.File(f).parts:
        for k, c in p.channels.items(): D[k if '.' in k else (p.name() + '.' + k)] = np.asarray(c.pixels, np.float32)
    g = lambda n: next(v for k, v in D.items() if n in k); return D, g
edge_ = lambda M, r: M & ~nd.binary_erosion(M, iterations=r)
# ---- the lands bring their colours in the names of their stuffs: kind_colour_colour…
AIR = {1: (0x1c2a44, 0xf0ffa8), 2: (0x241a4a, 0xffe0a0), 3: (0x141a58, 0xd8fcff), 4: (0x24122a, 0xffc070), 5: (0x1e0e3a, 0xffb088), 6: (0x243a78, 0xfffaf0), 7: (0x3c2050, 0xfff0a8), 8: (0x141850, 0xf0f0ff)}   # what the shadows and the lights of a land lean to
def tones(n, th):
    k, *c = n.removesuffix('dk').split('_'); c = [oklab(hx(int(x, 16))) for x in c]; dk, hi = (oklab(hx(x)) for x in AIR.get(th, (0x1c1840, 0xffe8b0))); mx = lambda a, b, t: a * (1 - t) + b * t; sat = lambda q, g: q * (1, g, g)
    if k == 'cr': q = [mx(c[1], dk, .55), mx(c[1], dk, .15), sat(c[1], 1.2), mx(c[1], c[0], .45), sat(c[0], 1.15), mx(c[0], oklab(hx(0xffffff)), .35), oklab(hx(0xffffff))]
    elif k.startswith('lp'): q = [mx(c[0], dk, .70), mx(c[0], dk, .32), sat(c[0] * (1.02, 1, 1), 1.2), sat(c[1] * (1.06, 1, 1), 1.25), sat(c[2] * (1.04, 1, 1), 1.2), sat(mx(c[2], c[3], .7) * (1.03, 1, 1), 1.15), mx(c[3], hi, .28) * (1.03, 1, 1)]
    else:
        a, b = c[0], (c[1] if len(c) > 1 else c[0]); b = b if abs(a[0] - b[0]) > .08 else a * (.62, 1, 1); b = mx(a, b, .8) if b[0] < a[0] else a * (.66, 1, 1)
        w = max(0, a[0] - .30) * .75; q = [mx(b * (.62, 1, 1), dk, .55), mx(b, dk, .30), mx(b, a, .20), sat(mx(b, a, .52), 1.15), sat(mx(b, a, .84), 1.18), mx(sat(a, 1.15), hi, .10 + w * .35) * (1.04, 1, 1), mx(a, hi, .20 + w) * (1.07, 1, 1)]
    return np.array([unlab((min(.985, x[0]), x[1], x[2])) for x in q])
def draw(name, sun=(.62, .74), line=True, mn=5, gain=.74, over=None, wrap=False, edge=1.0, down=1):
    th_ = int(name[0]) if name[0].isdigit() else 0; T3 = {}
    D, g = load(f'{H_}/w/{name}.exr'); J = json.load(open(f'{H_}/w/{name}.json')); S = J['S'] * down; J['px'] /= down; mats = {int(k): v.split('.')[0] for k, v in J['mats'].items()}; own_ = lambda n: '_' in n and n.split('_')[0] in ('mt', 'st', 'lf', 'lp0', 'lp1', 'me', 'cr')
    C = g('Combined'); A = g('DiffCol') if any('DiffCol' in k for k in D) else g('Diffuse Color'); Z = g('Depth').squeeze(); O = g('IndexOB') if any('IndexOB' in k for k in D) else g('Object Index'); I = g('IndexMA') if any('IndexMA' in k for k in D) else g('Material Index'); O, I = O.squeeze(), I.squeeze()
    if Z.ndim == 3: Z = Z[..., 0]
    if O.ndim == 3: O = O[..., 0]
    if I.ndim == 3: I = I[..., 0]
    h, w = Z.shape[0] // S, Z.shape[1] // S; B = lambda X: X[:h * S, :w * S].reshape(h, S, w, S, *X.shape[2:]).swapaxes(1, 2).reshape(h, w, S * S, *X.shape[2:])
    a = B(C[..., 3]); m = a.mean(-1) >= .5; zz = np.where(B(Z) > 1e5, 1e5, B(Z)); near = np.where(a > .5, zz, 1e6).argmin(-1); pick = lambda X: np.take_along_axis(B(X), near[..., None] if X.ndim == 2 else near[..., None, None], 2)[..., 0] if X.ndim == 2 else np.take_along_axis(B(X), near[..., None, None], 2)[..., 0, :]
    # the thing that owns the pixel: the one most of its samples see
    ob = B(np.round(O)); cnt = (ob[..., None] == ob[..., None, :]).sum(-1) * (a > .5); own = cnt.argmax(-1); tk = lambda X: np.take_along_axis(X, own[..., None], 2)[..., 0]; oid = tk(ob).astype(int); mid = tk(B(np.round(I))).astype(int); same = (ob == oid[..., None]) & (a > .5); ws = same / np.maximum(1, same.sum(-1, keepdims=True)); z = (B(Z) * ws).sum(-1)
    rgb = (B(C[..., :3]) * ws[..., None]).sum(2); alb = (B(A[..., :3]) * ws[..., None]).sum(2); lum = lambda X: X @ np.array([.3, .59, .11]); lt = lum(rgb) / np.maximum(lum(alb), .02) * gain
    EMI = None
    if th_ == 4 and any('Emit' in k for k in D): EMI = (B(g('Emit')[..., :3]) * ws[..., None]).sum(2)
    nr = np.where(m, lt, 0); wt = nd.gaussian_filter(m.astype(float), .7); 
    u, d, l, r = (np.roll(m, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))); c = u.astype(int) + d + l + r; m &= c > 0
    out = np.zeros((h, w, 4), np.uint8); Lab = np.zeros((h, w), int); key = np.full((h, w), -1, np.int64); cols = {}
    for q in np.unique(mid[m]):
        n = mats.get(q, '?'); M = m & (mid == q)
        if n.startswith('cr_'): rp = tones(n, th_); v = lum(rgb); lo, hi = np.percentile(v[M], (3, 97)); ix = np.digitize((v - lo) / max(1e-6, hi - lo), (.08, .20, .36, .56, .78, .93)); ix = vote(ix, M, 7, 2); gl = 0
        elif n.startswith('em'):   # shines by itself
            base = hx(int(n.split('_')[1], 16)) if n.startswith('em_') and re.fullmatch('[0-9a-f]{6}', n.split('_')[1]) else np.median(l2s(np.clip(rgb[M] / max(1e-3, np.percentile(rgb[M].max(-1), 90)), 0, 1)), 0); rp = np.stack([unlab(oklab(base) * (.86, 1.1, 1.1)), base, unlab(oklab(base) * (1.06, .7, .7) + (.03, 0, 0))]); v = lum(rgb); lo, hi = np.percentile(v[M], (20, 80)); ix = np.where(v < lo, 0, np.where(v > hi, 2, 1)) if hi - lo > .10 * hi or n != 'em_lit' else np.where(edge_(M, 2), 0, np.where(edge_(M, 5), 1, 2)); K = 3; gl = 1; rp = RP.get('em_' + n[3:], rp)
        else:
            k0 = n if n in RP else next((k for k in RP if n.startswith(k)), None); ov = (over or {}).get(n)
            if ov is not None: rp = np.array([hx(x) for x in ov])
            elif own_(n): rp = tones(n, th_)
            elif k0: rp = RP[k0]
            else: rp = ramp(np.clip(l2s(np.median(alb[M], 0)), 0, 1))
            K = len(rp); th = TH.get(K) or tuple(np.linspace(.12, .85, K - 1)); leaf = n.startswith(('leaf', 'gold', 'red', 'pine', 'moss', 'lp', 'lf'))
            v = lt if leaf else np.where(M, nd.gaussian_filter(np.where(M, lt, 0), .8) / np.maximum(.05, nd.gaussian_filter(M.astype(float), .8)), 0)
            if n.endswith('dk'): v = v * .52
            if n == 'moss': v = v * .8 + .32
            if leaf: gs = lambda s_: nd.gaussian_filter(np.where(M, v, 0), s_) / np.maximum(.05, nd.gaussian_filter(M.astype(float), s_)); v = .46 * v + .30 * gs(2.0) + .30 * gs(7.0)   # the light falls on heads of leaves, not on single ones
            if n == 'rockcl': v = v * .72
            if n in ('stone', 'bark') or n.startswith(('stone', 'rock', 'bark', 'st_', 'mt_')):   # the grain of the stuff nudges the step
                la = np.log(np.maximum(lum(alb), .01)); la = np.where(M, la, 0); md = nd.gaussian_filter(la, 6) / np.maximum(.05, nd.gaussian_filter(M.astype(float), 6)); v = v * np.exp(np.clip(nd.gaussian_filter(np.where(M, la - md, 0), .8), -.6, .6) * .55)
            ix = np.digitize(v, th); ix = vote(ix, M, K, 1 if leaf else 2, 1.6 if leaf else 1.2); gl = 0
            if n.startswith(('stone', 'rock', 'bark')):   # moss where the paint turned green
                ga = alb[..., 1] - alb[..., 0]; g_ = M & (nd.gaussian_filter(np.where(M, ga, 0), 1.0) > .015); g_ = nd.binary_opening(g_, iterations=1) & M
                if g_.any(): km = 900 + q; cols[km] = (RP['moss'], 0); j = np.minimum(np.digitize(v * 1.05, TH[6]), 5); j = vote(j, g_, 6, 1); key[g_] = km * 16 + j[g_]; M = M & ~g_
            if n.startswith('st_') and len(n) > 20 and n.split('_')[3] != n.split('_')[1]:   # what lies on the stone: moss, snow, sand, frost
                c3 = [hx(int(x, 16)) for x in n.split('_')[1:4]]; al = l2s(np.clip(alb, 0, 1)); d3 = [abs(al - c).sum(-1) for c in c3]; g_ = M & (nd.gaussian_filter(np.where(M, np.minimum(d3[0], d3[1]) - d3[2], 0), 1.0) > .02); g_ = nd.binary_opening(g_, iterations=1) & M
                if g_.any(): km = 900 + q; r3 = tones('lp0_' + '_'.join([n.split('_')[3]] * 4), th_); L3 = oklab(c3[2]); r3 = np.array([unlab((min(.985, L3[0] * k_), *(L3[1:] * (1.2 if i < 5 else .9)))) if i > 1 else r3[i] * .5 + unlab((L3[0] * k_, *(L3[1:] * 1.1))) * .5 for i, k_ in enumerate((.42, .56, .72, .86, 1.0, 1.10, 1.2))]); cols[km] = (r3, 0); j = np.minimum(np.digitize(v * 1.10, TH[7]), 6); j = vote(j, g_, 7, 1); key[g_] = km * 16 + j[g_]; M = M & ~g_
            if EMI is not None:   # embers under the skin
                h_ = M & (lum(EMI) > .06)
                if h_.sum() > 6: km = 1900 + q; e_ = lum(EMI); cols[km] = (np.array([hx(x) for x in (0x7a1c14, 0xc83a10, 0xff7a1c, 0xffc040, 0xfff0a0)]), 0); j = np.digitize(e_, np.percentile(e_[h_], (18, 45, 72, 92))); j = vote(j, h_, 5, 1); key[h_] = km * 16 + j[h_]; M = M & ~h_
        cols[q] = (rp, gl); key[M] = q * 16 + ix[M]
    key = islands(key, m, mn)
    # things in front throw a dark line on what is behind; edges that meet the sun are lit
    P = lambda X, dy, dx: nd.shift(X, (dy, dx), order=0, mode='wrap' if wrap else 'constant', cval=0); q = np.where(m, key // 16, 0); t = np.where(m, key % 16, 0); bump_ = np.zeros((h, w), int)
    px = J['px']; dz = .16 * 1 if px > 30 else 1.6
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        zo, mo, oo = P(z, dy, dx), P(m, dy, dx), P(oid, dy, dx); front = mo & m & (oo != oid) & (zo < z - dz); bump_ -= front * (2 if edge > .5 else 1)
    leafq = np.isin(q, [k for k, v in mats.items() if v.startswith(('leaf', 'gold', 'red', 'pine', 'moss', 'lp', 'lf'))]); bump_ = np.where(leafq, np.maximum(bump_, -1), np.maximum(bump_, -2))
    seam = np.zeros((h, w), bool)
    for dy, dx in ((1, 0), (0, 1)): oo, mo, zo = P(oid, dy, dx), P(m, dy, dx), P(z, dy, dx); seam |= m & mo & (oo != oid) & (abs(zo - z) <= dz) & ~leafq   # stone against stone
    bump_ = np.where(seam, np.minimum(bump_, -2), bump_)
    rim = np.zeros((h, w), bool)
    for dy, dx in ((1, 0), (0, -1)):   # above, right
        zo, mo, oo = P(z, dy, dx), P(m, dy, dx), P(oid, dy, dx); rim |= m & (~mo | ((oo != oid) & (zo > z + dz * 2)))
    bump_ = np.where(rim & (bump_ == 0) & (t >= 2) & ~leafq, 1, bump_)
    for k, (rp, gl) in cols.items():
        M = m & (q == k)
        if M.any(): j = np.clip(t + (0 if gl else bump_), 0, len(rp) - 1)[M]; out[M, :3] = np.round(rp[j] * 255); out[M, 3] = 200 if gl else 255
    if line:   # the dark line round the whole, tinted by what it holds
        e = np.zeros((h, w), bool); acc = np.zeros((h, w, 3)); n_ = np.zeros((h, w))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): mo = P(m, dy, dx); f = ~m & mo; e |= f; cc = np.stack([P(out[..., i].astype(float), dy, dx) for i in range(3)], -1); acc += cc * f[..., None]; n_ += f
        cc = acc / np.maximum(1, n_)[..., None]; out[e, :3] = np.round(cc[e] * (.18, .15, .24) + (14, 9, 26)); out[e, 3] = 255
    return out
if __name__ == '__main__':
    for n in sys.argv[1:]: o = draw(n); Image.fromarray(o).save(f'{H_}/w/{n}.png'); print(n, o.shape, len(np.unique(o.reshape(-1, 4), axis=0)), 'renk')
