"""Clouds, twice as fine: w/cloud.png 2048 x 596 (rows of 112, 184, 300), grey = light on it in six flat tones"""
import numpy as np; from PIL import Image; from scipy import ndimage as nd
def noise(w, h, f, seed, o=4):   # value noise that repeats sideways
    r = np.random.default_rng(seed); Z = np.zeros((h, w)); s = 0
    for k in range(o):
        n = f * 2 ** k; m = max(2, int(n * h / w) + 2); G = r.random((m + 3, n)); X = np.arange(w) / w * n; Y = np.arange(h) / w * n; i = X.astype(int); j = Y.astype(int); a = X - i; b = (Y - j)[:, None]; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); i2 = (i + 1) % n; q = .5 ** k; s += q
        Z += q * ((G[j][:, i] * (1 - a) + G[j][:, i2] * a) * (1 - b) + (G[j + 1][:, i] * (1 - a) + G[j + 1][:, i2] * a) * b)
    return Z / s
W = 2048; OUT = []
for h, n, hh, sd in ((112, 22, 40, 3), (184, 9, 104, 5), (300, 5, 190, 7)):
    Y, X = np.mgrid[0:h, 0:W].astype(float); r = np.random.default_rng(sd); n1, n2 = noise(W, h, 26, sd), noise(W, h, 30, sd + 9); X1 = X + (n1 - .5) * hh * .22; Y1 = Y + (n2 - .5) * hh * .22; V = np.zeros((h, W)); A = np.zeros((h, W), bool); base = h - 8
    for c in range(n):
        cx = (c + r.uniform(.15, .85)) / n * W; sc = r.uniform(.5, 1); ww = hh * r.uniform(1.5, 3.0) * sc; L = []
        for i in range(int(26 + ww / 3.2)):
            t = r.uniform(-1, 1); k = (1 - abs(t) ** 1.6) * (.75 + .25 * np.sin(t * 5 + c)); ra = hh * sc * (r.uniform(.17, .30) if i % 3 == 0 else r.uniform(.07, .15)) * (.55 + .55 * k); L.append((base - ra * .35 - k * hh * sc * r.uniform(0, .74), cx + t * ww, ra))
        for y0, x0, ra in sorted(L):   # back ones are high, front ones low
            for q in (-W, 0, W):
                if x0 + q < -300 or x0 + q > W + 300: continue
                a0, a1 = max(0, int(x0 + q - ra * 1.7)), min(W, int(x0 + q + ra * 1.7)); 
                if a1 <= a0: continue
                S = np.s_[:, a0:a1]; dx, dy = (X1[S] - x0 - q) / ra, (Y1[S] - y0) / (ra * .86); d = dx * dx + dy * dy; m = (d < 1) & (Y[S] < base + 2.5 * np.sin(X[S] * .05)); z = np.sqrt(np.clip(1 - d, 0, 1)); up = np.clip((base - Y[S]) / (hh * sc * 1.15), 0, 1); v = .34 + .40 * up + .26 * (-dy * .85 + dx * .30 + z * .15); V[S] = np.where(m, v, V[S]); A[S] |= m
    A = nd.binary_closing(np.pad(A, 6), iterations=2)[6:-6, 6:-6]; l, c = nd.label(A); sz = np.bincount(l.ravel()); A &= sz[l] > hh * hh * .16; V = nd.gaussian_filter(V, 1.6) / np.maximum(nd.gaussian_filter(A.astype(float), 1.6), .4); T = np.digitize(V, (.40, .54, .68, .82, .95)); 
    for k in range(6):   # no crumbs: small islands take the tone round them
        l, c = nd.label((T == k) & A); 
        if c: sz = np.bincount(l.ravel()); sm = (l > 0) & (sz[l] < 26); T = np.where(sm, nd.median_filter(T, 7), T)
    O = np.zeros((h, W, 4), 'uint8'); O[..., :3] = (np.array([.36, .55, .68, .80, .93, 1.0])[T] * 255).astype('uint8')[..., None]; O[..., 3] = A * 255; OUT.append(O)
Z = np.concatenate(OUT); Image.fromarray(Z).save('w/cloud.png'); B = np.zeros((596, 1024, 3)); B[:] = (90, 120, 190); a = Z[:, :1024, 3:] / 255; Image.fromarray((B * (1 - a) + Z[:, :1024, :3] * a).astype('uint8')).save('/tmp/claude-0/s/472705152981/scratchpad/v42/cloud.png')
