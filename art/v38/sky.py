"""A sundown sky with heaped clouds, shaded from heights: sky(w, h, hz, sun) → float rgb"""
import numpy as np
from PIL import Image, ImageFilter
H3 = lambda c: np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)
def ramp(t, S): x = [s[0] for s in S]; return np.stack([np.interp(t, x, [H3(s[1])[k] for s in S]) for k in range(3)], -1)
def soft(Z, k):
    n = k * 6; Z = np.pad(Z, n, 'edge')
    for _ in range(n): Z = (Z + np.roll(Z, 1, 0) + np.roll(Z, -1, 0) + np.roll(Z, 1, 1) + np.roll(Z, -1, 1)) / 5
    return Z[n:-n, n:-n]
def noise(w, h, f, seed, o=5):
    r = np.random.default_rng(seed); A = np.zeros((h, w)); s = 0
    for i in range(o): n = max(2, int(f * 2 ** i)); m = max(2, int(n * h / w) + 1); A += np.asarray(Image.fromarray(r.random((m, n)).astype('f')).resize((w, h), Image.BICUBIC)) * .5 ** i; s += .5 ** i
    return A / s
def sky(w, h, hz, sun):
    Y, X = np.mgrid[0:h, 0:w].astype(float); y = Y / (h * hz); A = ramp(y, [(0, 0x2c2a5e), (.22, 0x4c3a7c), (.45, 0x94508c), (.66, 0xe07478), (.84, 0xffa864), (1.0, 0xffdc92), (3, 0xffdc92)])
    sx, sy = sun[0] * w, sun[1] * h; d = np.hypot(X - sx, Y - sy) / w; A += np.exp(-d * 5)[..., None] * np.array([90, 60, 20]) + np.exp(-d * 1.8)[..., None] * np.array([40, 14, -6])
    X0, Y0 = X, Y
    r = np.random.default_rng(11)   # stars high up
    for i in range(70): a, b = int(r.random() * w), int(r.random() ** 1.6 * h * hz * .5); k = max(1, w // 270); A[b:b + k, a:a + k] += (1 - b / (h * hz * .5)) * r.uniform(40, 150)
    def bank(cx, cy, W, H, n, seed, S, flat=.8):   # a heap of cloud: many round heads on a flat foot
        nonlocal A
        r = np.random.default_rng(seed); Z = np.zeros((h, w)); s_ = H * w; X, Y = X0 + (noise(w, h, .9 / H, seed + 40, 4) - .5) * s_ * 1.1, Y0 + (noise(w, h, .9 / H, seed + 60, 4) - .5) * s_ * .9   # the air pulls every head out of round
        for i in range(n):
            t = r.uniform(-1, 1); k = (1 - abs(t) ** 1.7); x = (cx + t * W) * w; ra = r.uniform(.35, 1) * H * w * (.35 + .65 * k); y0 = (cy * h) - k * H * w * r.uniform(0, 1.25) ; q = 1 - ((X - x) / ra) ** 2 - ((Y - y0) / (ra * flat)) ** 2; Z = np.maximum(Z, np.sqrt(np.clip(q, 0, 1)) * ra)
        nz = noise(w, h, 16, seed + 1, 3)
        for i in range(n * 7):   # small heads over the great ones
            t = r.uniform(-1, 1); k = (1 - abs(t) ** 1.7); x = int((cx + t * W) * w); y0 = int(cy * h - k * H * w * r.uniform(0, 1.9)); ra = r.uniform(.07, .30) * H * w
            if 0 <= x < w and 0 <= y0 < h and Z[y0, x] > 0: q = 1 - ((X - x) / ra) ** 2 - ((Y - y0) / ra) ** 2; Z = np.where(q > 0, np.maximum(Z, Z[y0, x] * .97 + np.sqrt(np.clip(q, 0, 1)) * ra * .38), Z)
        Z2 = soft(Z, max(1, round(w / 540))) + ((nz - .5) * .10 + (noise(w, h, 2.6 / H, seed + 80, 3) - .5) * .16) * H * w * (Z > 0); a = (Z2 > H * w * .10) & (Y0 < cy * h + H * w * .16 * (nz * 2 - .4)); gy, gx = np.gradient(Z2); N = np.stack([-gx, -gy, np.ones_like(gx) * .75], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); L = np.stack([sx - X0, sy - Y0, np.full_like(X0, .10 * w)], -1); L /= np.linalg.norm(L, axis=-1, keepdims=True); l = np.clip((N * L).sum(-1) * .5 + .5, 0, 1); base = np.clip((cy * h - Y0) / (H * w * 1.6), 0, 1); l = l * .62 + .38 * base; l = np.clip(l + np.exp(-d * 4) * .25, 0, 1); C = ramp(l, S); A[a] = C[a]
    far = [(0, 0xb0587c), (.45, 0xd87278), (.7, 0xf69a6c), (.9, 0xffcf86), (1, 0xffedb8)]; mid = [(0, 0x5c3a74), (.35, 0x8a4a82), (.58, 0xc8647e), (.78, 0xf5966c), (.93, 0xffd08a), (1, 0xfff0c0)]; near = [(0, 0x3a2e62), (.35, 0x5c3e7a), (.6, 0x9a5286), (.8, 0xe07a78), (.94, 0xffb878), (1, 0xffe4a8)]
    bank(.20, .335, .34, .055, 26, 1, far); bank(.86, .350, .30, .050, 22, 2, far); bank(.55, .372, .5, .026, 30, 3, far)
    bank(.95, .255, .36, .115, 34, 5, mid); bank(.02, .235, .34, .125, 36, 6, mid); bank(.42, .165, .20, .035, 14, 8, mid, .5)
    bank(1.02, .105, .42, .12, 34, 9, near); bank(-.04, .075, .36, .10, 30, 10, near)
    s = np.hypot(X - sx, Y - sy) / w; return A, s
if __name__ == '__main__': A, s = sky(540, 1170, .425, (.66, .37)); Image.fromarray(np.clip(A, 0, 255).astype('uint8')).save('w/sky.png')
