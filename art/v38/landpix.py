"""python3 landpix.py <land…>: w/l/<land>_*.png → true pixel art → w/l/S<land>.webp (what stands beside the road) + P<land>.webp (horizon) + w/l/<land>.json
Alpha 255 = lit by the hour of the day, 200 = shines by itself. landpix.py cloud → w/l/cloud.webp (light as grey). landpix.py pack → scripts/v38landart.js"""
import io, json, os, sys, base64, numpy as np; from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__))); L_ = np.array([.3, .59, .11])
GLOW = {0: 's4x l1', 1: 'm1 m2 m3 s3 s4 s6 l1 ma mb', 2: 't1 t2 m2 l1 ma mb far near', 3: 't1 t2 t3 t4 m1 m2 m3 m4 m5 m6 s2 s3 s4 s6 l1 ma mb far near', 4: 't1 t3 t4 m2 m4 m6 s2 s4 s5 l1 ma mb far near', 5: 't2 t3 t4 m1 m2 m5 s1 s2 s4 l1 ma mb near', 6: 'm1 l1 mb', 7: 'l1', 8: 't3 m1 m2 m4 s2 s3 s6 l1 ma mb'}
def nb4(A, f=0): p = np.pad(A, [(1, 1), (1, 1)] + [(0, 0)] * (A.ndim - 2), constant_values=f); return p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
def pixels(A, n, line=True, glow=False, thr=.42, cool=False):
    s = 3; h, w = A.shape[0] // s, A.shape[1] // s; B = A[:h * s, :w * s].astype(float).reshape(h, s, w, s, 4).swapaxes(1, 2).reshape(h, w, 9, 4); a = B[..., 3] / 255; k = a.sum(-1); m = k / 9 >= thr; C = (B[..., :3] * a[..., None]).sum(2) / np.maximum(k, 1e-3)[..., None]
    u, d, l, r = nb4(m.astype(int)); c = u + d + l + r; m = (m & (c > 0)) | (~m & (c == 4))
    G = np.zeros_like(m)
    if glow:   # what shines by itself: brighter than any lit thing beside it, and coloured
        mx, mn = C.max(-1), C.min(-1); G = m & (mx > 236) & ((mx - mn > 46) | ((not cool) & (mx > 250) & (mn > 214)))
    q = np.asarray(Image.fromarray(np.where(m[..., None], C, 0).clip(0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.2, 70, 0)), float); C = np.where(m[..., None], C * .45 + q * .55, 0); g = (C @ L_)[..., None]; C = np.clip(g + (C - g) * 1.14, 0, 255); C = np.clip((C - 118) * 1.08 + 122, 0, 255)
    P = C[m]
    if len(P) < 8: return np.zeros((h, w, 4), 'uint8')
    pal = np.asarray(Image.fromarray(P.reshape(1, -1, 3).astype('uint8')).quantize(n, Image.MAXCOVERAGE, kmeans=4).getpalette()[:n * 3], float).reshape(-1, 3); pal = pal[:n]
    ix = np.zeros((h, w), int) - 1; ix[m] = np.concatenate([((p[:, None] - pal[None]) ** 2 @ np.array([.8, 1.2, .6])).argmin(1) for p in np.array_split(P, max(1, len(P) // 20000))])
    for _ in range(2):   # a lone pixel joins its neighbours
        nbs = np.stack(nb4(ix, -1), -1); same = (nbs == ix[..., None]).sum(-1); lone = m & (same == 0)
        L1 = np.where(ix >= 0, (pal[ix] @ L_), 0); nl = np.stack(nb4(L1, 0), -1); ok = nbs >= 0; dd = np.where(ok, abs(nl - L1[..., None]), 999); j = dd.argmin(-1); t = lone & (dd.min(-1) < 60); ix[t] = np.take_along_axis(nbs, j[..., None], -1)[..., 0][t]
    O = np.zeros((h, w, 4), 'uint8'); O[m, :3] = pal[ix[m]]; O[m, 3] = 255; O[G, 3] = 200
    if line:   # a dark edge in the colour of what it holds
        u, d, l, r = nb4(m.astype(int)); cu, cd, cl, cr = nb4(np.where(m[..., None], O[..., :3], 0).astype(float)); k = u + d + l + r; e = ~m & (k > 0); col = (cu + cd + cl + cr) / np.maximum(1, k)[..., None] * np.array([.26, .20, .30]) + np.array([10, 6, 18]); O[e, :3] = col[e]; O[e, 3] = 255
        low = m & (d == 0) & (np.arange(h)[:, None] < h - 2); O[low, :3] = (O[low, :3] * .72).astype('uint8')   # and a darker underside
    return O
def big_clusters(O, n=4):   # islands of fewer than n pixels of one colour join the colour round them: a painter's patches, not a camera's grain
    from collections import Counter
    h, w = O.shape[:2]; key = (O[..., 0].astype(np.int64) << 24) | (O[..., 1].astype(np.int64) << 16) | (O[..., 2].astype(np.int64) << 8) | O[..., 3]
    try: from scipy import ndimage
    except ImportError: return O
    lab = np.zeros((h, w), np.int64); base = 0
    for v in np.unique(key):
        if v & 255 != 255: continue
        l, c = ndimage.label(key == v); lab[l > 0] = l[l > 0] + base; base += c
    sz = np.bincount(lab.ravel(), minlength=base + 1); small = (lab > 0) & (sz[lab] < n)
    for y, x in zip(*np.where(small)):
        c = Counter(key[yy, xx] for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)) if 0 <= yy < h and 0 <= xx < w and key[yy, xx] & 255 == 255 and not small[yy, xx])
        if c: v = c.most_common(1)[0][0]; O[y, x] = (v >> 24 & 255, v >> 16 & 255, v >> 8 & 255, 255)
    return O
load = lambda f: np.asarray(Image.open(f).convert('RGBA'))
def webp(A, f): b = io.BytesIO(); Image.fromarray(A).save(b, 'WEBP', lossless=True, quality=100, method=6, exact=False); open(f, 'wb').write(b.getvalue()); return len(b.getvalue())
def land(t):
    gl = GLOW[t].split(); S = {}; cool = t in (6, 8)
    for f in sorted(os.listdir('w/l')):
        if f.startswith(f'{t}_') and f.endswith('.png') and f[2:-4] not in ('ma', 'mb', 'far', 'near'):
            k = f[2:-4]; A = pixels(load('w/l/' + f), 26 if k[0] == 't' else 20, True, k in gl, cool=cool); m = A[..., 3] > 0; xs, ys = np.where(m.any(0))[0], np.where(m.any(1))[0]
            if not len(xs): print('BOS', t, k); continue
            W = A.shape[1]; x0, x1, y0 = xs[0], xs[-1] + 1, ys[0]; S[k] = (A[y0:, x0:x1], W / 2 - x0)
    ks = sorted(S, key=lambda k: -S[k][0].shape[0]); W = 1024; x = y = row = 0; at = {}
    for k in ks:
        h, w = S[k][0].shape[:2]
        if x + w + 2 > W: x = 0; y += row + 2; row = 0
        at[k] = (x, y); x += w + 2; row = max(row, h)
    H = y + row; H = (H + 3) // 4 * 4; T = np.zeros((H, W, 4), 'uint8'); meta = {}
    for k, (x, y) in at.items(): A, cx = S[k]; h, w = A.shape[:2]; T[y:y + h, x:x + w] = A; meta[k] = [x, y, w, h, round(float(cx), 1)]
    n1 = webp(T, f'w/l/S{t}.webp'); Image.fromarray(T).save(f'w/l/S{t}.png'); n2 = 0
    if os.path.exists(f'w/l/{t}_near.png'):
        # V41: six giants a land. Each in two sizes, both drawn from the same render: 4.5 pixels a unit for near by, 1.5 for afar
        T = np.zeros((1248, 1728, 4), 'uint8'); G6 = [k if os.path.exists(f'w/l/{t}_{k}.png') else 'ma' if i % 2 == 0 else 'mb' for i, k in enumerate(('ma', 'mb', 'mc', 'md', 'me', 'mf'))]
        for i, k in enumerate(G6):
            A = load(f'w/l/{t}_{k}.png'); g_ = k in gl or k[1] > 'b'; B2 = np.asarray(Image.fromarray(A).resize((1728, 1404), Image.LANCZOS)); q = pixels(B2, 30, False, g_, .5, cool); q = big_clusters(q); T[i // 3 * 468:i // 3 * 468 + 468, i % 3 * 576:i % 3 * 576 + 576] = q
            C2 = np.asarray(Image.fromarray(A).resize((576, 468), Image.BOX)); q = pixels(C2, 16, False, g_, .5, cool); T[936 + i // 3 * 156:936 + i // 3 * 156 + 156, 1024 + i % 3 * 192:1024 + i % 3 * 192 + 192] = q
        for k, n, y in (('far', 26, 936), ('near', 26, 1092)):
            Z = pixels(load(f'w/l/{t}_{k}.png'), n, False, k in gl, .5, cool); up = np.maximum.accumulate(Z[..., 3] > 0, 0); hole = up & (Z[..., 3] == 0); c = Z[Z[..., 3] == 255][:, :3]; l = c.sum(1); dk = np.median(c[l <= np.percentile(l, 22)], 0); Z[hole] = [*dk, 255]   # no holes of air under the tops
            T[y:y + Z.shape[0], :1024] = Z[:, :1024]
        n2 = webp(T, f'w/l/P{t}.webp'); Image.fromarray(T).save(f'w/l/P{t}.png'); meta['_'] = [6]
    json.dump(dict(size=[W, H], m=meta), open(f'w/l/{t}.json', 'w')); print(t, len(S), 'parts', (W, H), n1 // 1024, 'KB', 'horizon', n2 // 1024, 'KB')
def clouds():
    """Three banks: small ones lying on the horizon, middle heaps, great ones above. Grey = light on it (0 dark foot .. 255 lit edge)."""
    from sky import noise, soft
    rows = ((56, 26, .020, 3), (92, 9, .055, 5), (150, 5, .095, 7)); T = []
    for h, n, hh, sd in rows:
        w = 1024; Y, X = np.mgrid[0:h, 0:w].astype(float); r = np.random.default_rng(sd); Z = np.zeros((h, w)); nz1, nz2, nz3 = (np.asarray(noise(w, h, f, sd + q, 4)) for f, q in ((14, 1), (18, 2), (60, 3))); Hh = hh * w; X1, Y1 = X + (nz1 - .5) * Hh * .30, Y + (nz2 - .5) * Hh * .28
        for c in range(n):
            cx = (c + r.uniform(.1, .9)) / n * w; WW = Hh * r.uniform(1.1, 2.3); K = int(14 + WW / 6); sc = r.uniform(.55, 1)
            for i in range(K):
                t = r.uniform(-1, 1); k = 1 - abs(t) ** 1.8; ra = r.uniform(.25, .62) * Hh * (.35 + .65 * k) * sc; y0 = h - 6 - k * Hh * sc * r.uniform(0, .85); x = cx + t * WW
                for q in (-w, 0, w): d = 1 - ((X1 - x - q) / ra) ** 2 - ((Y1 - y0) / (ra * .82)) ** 2; Z = np.maximum(Z, np.sqrt(np.clip(d, 0, 1)) * ra)
        Z2 = soft(Z, 1) + (nz3 - .5) * Hh * .035 * (Z > 0); a = (Z2 > Hh * .07) & (Y < h - 5 + 3 * (nz3 - .5) * 2); gy, gx = np.gradient(Z2); N = np.stack([-gx, -gy, np.ones_like(gx) * .8], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); v = N @ np.array([.55, .62, .35]); v = np.array([.55 * 1.0, -.72, .35]) @ np.stack([N[..., 0], N[..., 1], N[..., 2]]).reshape(3, -1); v = v.reshape(h, w); up = np.clip((h - 5 - Y) / (Hh * 1.3), 0, 1); v = .42 + .30 * v + .36 * up; v = np.clip(v, 0, 1); q = np.floor(v * 7) / 6; O = np.zeros((h, w, 4), 'uint8'); O[..., :3] = (np.clip(q, 0, 1) * 255)[..., None]; O[..., 3] = a * 255; T.append(O)
    T = np.concatenate(T); print('cloud', T.shape, webp(T, 'w/l/cloud.webp')); Image.fromarray(T).save('w/l/cloud.png')
def pack():
    b = lambda f: base64.b64encode(open(f, 'rb').read()).decode(); S, P, M = {}, {}, {}
    for t in range(9):
        if os.path.exists(f'w/l/S{t}.webp'): S[t] = b(f'w/l/S{t}.webp'); j = json.load(open(f'w/l/{t}.json')); M[t] = [j['size'], {k: v for k, v in j['m'].items()}]
        if os.path.exists(f'w/l/P{t}.webp'): P[t] = b(f'w/l/P{t}.webp')
    G = {f[:-5]: b('w/l/' + f) for f in sorted(os.listdir('w/l')) if f.startswith('G') and f.endswith('.webp')}
    js = lambda d: '{\n' + ',\n'.join("  %s: '%s'" % kv for kv in d.items()) + '\n}'
    open('../../scripts/v38landart.js', 'w').write('/* ===== V38 · the lands, painted: made by art/v38/lands.py, landlist.py and landpix.py. ASSET SLOT: LSP[land] what stands beside the road, LPN[land] the horizon,\n   LGR[name] road and ground, LCLD the clouds; LSM = where each piece lies on its sheet [x, y, w, h, foot] */\nconst LSP = ' + js(S) + ';\nconst LPN = ' + js(P) + ';\nconst LGR = ' + js(G) + ";\nconst LCLD = '" + b('w/l/cloud.webp') + "';\nconst LSM = " + json.dumps(M, separators=(',', ':')) + ';\n'); print('pack', sum(map(len, S.values())) // 1024, sum(map(len, P.values())) // 1024, sum(map(len, G.values())) // 1024, 'KB')
if __name__ == '__main__':
    for a in sys.argv[1:]: clouds() if a == 'cloud' else pack() if a == 'pack' else land(int(a))
