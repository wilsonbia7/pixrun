"""Six painted surfaces for everything that is modelled: wood, stone, cloth, metal, leaf, hide. 128 px a side, 72 px to a metre, each wraps both ways.
Grey values: 128 = the colour of the thing, under it shadow, over it light. python yuzey.py → w/yuzey.webp (six squares under each other)."""
import numpy as np, scipy.ndimage as nd; from PIL import Image
N = 128; Y, X = np.mgrid[0:N, 0:N]
D3, D2, D1, M0, L1, L2 = 44, 78, 104, 128, 156, 196
def nz(ky, kx, s, n=26): r = np.random.default_rng(s); v = sum(np.cos((Y * a + X * b) * 2 * np.pi / N + f) / (1 + np.hypot(a / ky, b / kx)) for a, b, f in zip(r.integers(-ky, ky + 1, n), r.integers(-kx, kx + 1, n), r.uniform(0, 6.3, n))); return (v - v.mean()) / v.std()
def put(A, y, x, v): A[int(y) % N, int(x) % N] = v
def ahsap(s=1):   # grain runs along x
    r = np.random.default_rng(s); A = np.full((N, N), M0); b = nz(10, 1, s); A[b > .9] = L1; A[b < -.9] = D1
    for _ in range(190):
        y, x, n, f = r.uniform(0, N), r.integers(0, N), r.integers(8, 54), r.uniform(0, 6); v = r.choice((D1, D1, D2, D2, L1, D3), p=(.26, .16, .22, .08, .22, .06))
        for t in range(n): put(A, y + 1.2 * np.sin(t * .07 + f), x + t, v)
    for _ in range(5):
        ky, kx = r.uniform(0, N, 2); dy = (Y - ky + N / 2) % N - N / 2; dx = (X - kx + N / 2) % N - N / 2; q = np.hypot(dy * 1.6, dx); A[q < 7.5] = D1; A[q < 6] = M0; A[q < 4.4] = D2; A[q < 2.2] = D3; A[(q < 8.6) & (q >= 7.5) & (dy < 0)] = L1
    return A
def tas(s=2):
    r = np.random.default_rng(s); A = np.full((N, N), M0); a, b = nz(4, 4, s), nz(11, 11, s + 1); v = a * .7 + b * .5; A[v > .85] = L1; A[v < -.8] = D1; A[(b > 1.6) & (a > 0)] = L2 - 14; A[(b < -1.6)] = D2
    for _ in range(9):
        y, x, h = r.uniform(0, N), r.uniform(0, N), r.uniform(0, 6.3)
        for _ in range(r.integers(10, 34)): put(A, y, x, D3); put(A, y + 1, x, L1); h += r.normal() * .5; y += np.sin(h); x += np.cos(h)
    for _ in range(60): y, x, q = r.integers(0, N), r.integers(0, N), r.integers(1, 4); [put(A, y, x + i, D2) or put(A, y + 1, x + i, L1) for i in range(q)]
    return A
def kumas(s=3):   # folds along x, a hem of stitches
    r = np.random.default_rng(s); A = np.full((N, N), M0); f = np.sin(Y * 2 * np.pi * 5 / N + 1.1 * nz(3, 2, s)); A[f > .72] = L1; A[f < -.62] = D1; A[f < -.93] = D2
    w = ((X + 2 * Y) % 8 == 0) & (r.random((N, N)) < .55); A[w & (A == M0)] = D1; A[((X + 2 * Y) % 8 == 4) & (A == L1) & (r.random((N, N)) < .4)] = L2
    return A
def metal(s=4):
    r = np.random.default_rng(s); A = np.full((N, N), M0); v = nz(9, 9, s); A[v > .8] = L1; A[v > 1.55] = L2; A[v < -.9] = D1; A[v < -1.7] = D2
    for _ in range(34):
        y, x, n, k = r.uniform(0, N), r.uniform(0, N), r.integers(4, 15), r.choice((-1, 1)); c = r.choice((L2, L1, D2))
        for t in range(n): put(A, y + t * k * .5, x + t, c)
    return A
def yaprak(s=5):
    r = np.random.default_rng(s); A = np.full((N, N), D1)
    for y, x in sorted([tuple(r.uniform(0, N, 2)) for _ in range(330)]):
        h = r.uniform(.3, 2.8); l = r.uniform(5, 9); dy = (Y - y + N / 2) % N - N / 2; dx = (X - x + N / 2) % N - N / 2; u, v = dx * np.cos(h) + dy * np.sin(h), -dx * np.sin(h) + dy * np.cos(h); m = (abs(v) < 2.8 * (1 - (u / l) ** 2)) & (abs(u) < l); c = r.choice((M0, M0, L1, L2, D1)); A[nd.binary_dilation(m) & ~m] = D2; A[m] = c; A[m & (abs(v) < .5)] = c - 24
    return A
def deri(s=6):
    r = np.random.default_rng(s); A = np.full((N, N), M0); a, b = nz(5, 5, s), nz(14, 14, s + 1); A[a + .4 * b > 1.0] = L1; A[a + .4 * b < -1.0] = D1; A[(b > 1.9)] = D2
    for _ in range(80):
        y, x, n = r.uniform(0, N), r.uniform(0, N), r.integers(3, 8); c = r.choice((D1, L1, D1))
        for t in range(n): put(A, y + t * .45, x + t, c)
    return A
if __name__ == '__main__':
    T = np.vstack([ahsap(), tas(), kumas(), metal(), yaprak(), deri()]).astype('uint8'); Image.fromarray(T).convert('RGB').save('w/yuzey.webp', lossless=True, quality=100, method=6); import os; print('yuzey', T.shape, os.path.getsize('w/yuzey.webp') // 1024, 'KB')
    c = [(176, 122, 78), (168, 160, 150), (176, 52, 44), (150, 160, 178), (86, 150, 66), (178, 130, 100)]; O = Image.new('RGB', (1170, 780))
    for i in range(6):
        g = T[i * 128:i * 128 + 128].astype(float)[..., None] / 128; col = np.array(c[i]) * np.where(g < 1, g * np.array((1, .97, 1.08)) ** (4 * (1 - g)), g); O.paste(Image.fromarray(np.clip(col, 0, 255).astype('uint8')).resize((384, 384), 0), (i % 3 * 390, i // 3 * 390))
    O.save('/tmp/claude-0/s/472705152981/scratchpad/v42/yuz.png')
