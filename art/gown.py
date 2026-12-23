"""V39 · Albastı's gown as real cloth (layered, folded, torn at the hem), the lava crust Ateş Devi wades in"""
from lib import *
MODELS = {}; model = reg(MODELS)
R1, R2, R3, RL = 0x4a5a68, 0x6a7e88, 0x222b38, 0xa8bcc4
def gown(prof, folds, amp, hem, sd, A0=0.0, A1=2 * PI, seg=132, ny=30, ez=0.86, tw=0.0, y1=None):
    """a sheet of cloth round the body: prof = [(y, r)…] from the top; folds pinch sharp at the ridge and hang wide in the valley; the hem is torn"""
    q = rs(sd); Y = np.array([p[0] for p in prof], float); RR = np.array([p[1] for p in prof], float); full = A1 - A0 > 6.2; n = seg if full else seg + 1; a = A0 + (A1 - A0) * np.arange(n) / seg; ph = q.uniform(0, 6, 4)
    ln = 0.5 * np.sin(a * 3 + ph[0]) + 0.35 * np.sin(a * 7 + ph[1]) + 0.4 * np.sin(a * 13 + ph[2]); sh = np.abs(np.sin(a * 17 + ph[3])) ** 0.5; bot = Y[-1] - hem * (0.4 + 0.32 * ln - 0.42 * (sh - 0.6)); V = []; T = []; D = []
    for j in range(ny + 1):
        t = j / ny; y = Y[0] + (bot - Y[0]) * t; r = np.interp(-y, -Y, RR); k = np.clip((Y[0] - y) / (Y[0] - Y[-1]), 0, 1.2) ** 1.5; w = a * folds + ph[0] + 0.5 * np.sin(a * 2 + ph[1]) + tw * t; f = (1 - np.abs(np.sin(w / 2))) ** 1.4; f2 = (1 - np.abs(np.sin(a * folds * 0.9 + ph[2] + 1.0 * t))) ** 2
        rr = r * (1 + amp * k * (f * 1.15 - 0.42) + amp * 0.35 * k * f2 + 0.012 * np.sin(y * 9 + a * 4)); V.append(np.stack([np.sin(a) * rr, y, np.cos(a) * rr * ez], 1)); T.append(np.full(n, t)); D.append(f * k)
    V = np.vstack(V); F = [[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(ny) for i in range(n if full else n - 1)]; return Geo(V, F), np.concatenate(T), np.concatenate(D)
def dye(T, D, top, mid, low, ridge):
    def f(V, N):
        n = min(len(V), len(T)); t = np.resize(T, len(V)); d = np.resize(D, len(V)); c = mix(top, mid, np.clip(t * 1.7, 0, 1)[:, None]); c = mix(c, low, np.clip((t - 0.55) * 2.0, 0, 1)[:, None]); c = mix(c, ridge, np.clip(d * 0.85, 0, 0.8)[:, None]); g = fbm(V, 7, 3, 3); c = mix(c, 0x141a24, np.clip((1 - d) * 0.42 * np.clip(t * 3, 0, 1) + (0.45 - g) * 0.7, 0, 0.62)[:, None]); return c
    return f
def cloth2(m, G, top, mid, low, ridge, inner=0x161c28):
    g, T, D = G; m.add(g, mid, fn=dye(T, D, top, mid, low, ridge), wear=0.35, gr=0.3, f=(20, 5, 20), ang=80); m.add(Geo(np.array(g.V) * [0.975, 1, 0.975], g.F).flip(), inner, 0x0c1018, ang=80)
def ell(x, y, z, rx, ry, rz, sub=3): return sphere(1, sub).sc(rx, ry, rz).at(x, y, z)
@model('ab:robe', ground=False)
def _(m):
    cloth2(m, gown([(3.4, 0.27), (3.24, 0.62), (3.0, 0.57), (2.6, 0.41), (2.38, 0.42), (2.0, 0.5), (1.3, 0.72), (0.6, 0.98), (-0.05, 1.22)], 15, 0.34, 0.75, 3), R3, R1, 0x5e7482, R2)
    cloth2(m, gown([(2.46, 0.45), (2.2, 0.53), (1.7, 0.68), (1.15, 0.86), (0.85, 0.99)], 13, 0.26, 0.8, 8, 0.42, 2 * PI - 0.42, 110, 16), R3, 0x34424f, R2, RL)   # the over-skirt, open in front
    cloth2(m, gown([(3.46, 0.24), (3.32, 0.62), (3.12, 0.78), (2.7, 0.84), (2.2, 0.9)], 12, 0.16, 0.9, 12, 0.75, 2 * PI - 0.75, 100, 14, 0.8), 0x2c3644, 0x3c4a58, R2, RL)   # a torn shawl over the shoulders
    m.add(lathe([(0.41, 2.32), (0.455, 2.36), (0.46, 2.48), (0.42, 2.52)], 30).sc(1, 1, 0.82), 0x6a3a34, 0x3a1c1a, f=(4, 26, 4), gr=0.5); m.add(tube([(math.sin(a) * 0.47, 2.42 + 0.02 * math.sin(a * 9), math.cos(a) * 0.39) for a in np.linspace(0, 2 * PI, 40)], 0.022, 6), 0x8a5a44, 0x4a2a22)
    q = rs(5)
    for k in range(9):
        x = -0.32 + k * 0.08; L = q.uniform(0.3, 0.75); m.add(tube([(x, 2.4, 0.37), (x * 1.15, 2.4 - L * 0.5, 0.47), (x * 1.2, 2.4 - L, 0.52)], 0.012, 5), 0x6a3a34, 0x3a1c1a); m.add(ell(x * 1.2, 2.36 - L, 0.53, 0.042, 0.075, 0.036, 2), 0xe0d6ba, 0x9a8c6c, wear=0.8)
    for s in (1, -1):
        for k in range(4): m.add(tube(spline([(s * (0.44 + k * 0.07), 3.26, -0.16 + k * 0.05), (s * (0.74 + k * 0.05), 3.5, -0.24 + k * 0.07), (s * (0.86 + k * 0.03), 3.86 - k * 0.09, -0.36 + k * 0.08)], 4), [0.075, 0.07, 0.06, 0.052, 0.042, 0.032, 0.022, 0.012, 0.004], 7), 0x34424f, 0x10151e, wear=0.8)
        m.add(tube([(s * 0.5, 3.2, 0.27), (0, 2.78, 0.44), (-s * 0.38, 2.48, 0.33)], 0.022, 6), 0x6a3a34, 0x3a1c1a)
    for k in range(-5, 6): m.add(ell(k * 0.075, 2.92 + abs(k) * 0.036, 0.44 - abs(k) * 0.026, 0.036, 0.055, 0.03, 2).rot(0, 0, 0), 0xe0d6ba, 0x9a8c6c, wear=0.8)
    m.glow(ell(0, 2.78, 0.47, 0.075, 0.1, 0.05, 2), 0x9af0dc, 0xe0fff4); m.add(torus(0.1, 0.016, 18, 6, 1, 1.2).at(0, 2.78, 0.47), 0xc89a48, 0x6a4a1c, spec=0.5)
@model('fo_crust', ground=False)
def _(m):
    q = rs(4); st = 0.74
    for i in range(-6, 7):
        for j in range(-6, 7):
            x = (i + 0.5 * (j % 2)) * st + q.uniform(-0.09, 0.09); z = j * st * 0.86 + q.uniform(-0.09, 0.09); d = math.hypot(x / 3.35, z / 2.75)
            if d > 1.02 or q.uniform() < 0.1: continue
            n = 7; r = st * 0.5 * q.uniform(0.86, 1.06) * (1 if d < 0.85 else 0.8); P = [(math.cos(k / n * 2 * PI) * r * q.uniform(0.84, 1.1), math.sin(k / n * 2 * PI) * r * q.uniform(0.84, 1.1)) for k in range(n)]; h = q.uniform(0.05, 0.11)
            def f(V, N, x=x, z=z): g = fbm(V, 5, 7, 3); e = np.clip(1.15 - np.hypot(V[:, 0] - x, V[:, 2] - z) / r, 0, 1); return mix(0xc8481a, mix(0x2a1c1c, 0x5a4440, np.clip(g * 1.5 - 0.3, 0, 1)[:, None]), np.clip(e * 3.2, 0, 1)[:, None])
            m.add(prism(P, h, 0.025, 1).rot(PI / 2).at(x, h / 2, z).rough(0.012, 6, i * 13 + j), 0x3a2826, fn=f, wear=0.4)
    for k in range(16): a = k / 16 * 2 * PI + q.uniform(-0.1, 0.1); m.add(rock(q.uniform(0.2, 0.4), q.uniform(0.14, 0.3), q.uniform(0.2, 0.36), k, 7, 1).at(math.sin(a) * 3.45, 0.02, math.cos(a) * 2.9), 0x4a3836, 0x1c1314)
