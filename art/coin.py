"""The gold on the road: a struck piece with a worn rim, a ring of beads and the eight-pointed star on both faces.
coin:n is what you run through, coin:f stands in further away (there can be ninety on screen, each drawn again for its shadow)."""
from lib import *
MODELS = {}; model = reg(MODELS)
G1, G2, G3 = 0xf4bc34, 0xb87a18, 0xfff0a8
def face(g, s): return g if s > 0 else g.rot(0, PI, 0)
@model('coin:n', ground=False)
def _(m):
    p = [(0.30, -0.040), (0.342, -0.066), (0.398, -0.066), (0.42, -0.044), (0.42, 0.044), (0.398, 0.066), (0.342, 0.066), (0.30, 0.040)]
    d = lathe([(0.001, -0.040)] + p + [(0.001, 0.040)], 26, cap=False).rot(PI / 2); d.V *= (1 + 0.012 * np.sin(np.arctan2(d.V[:, 1], d.V[:, 0]) * 3 + 0.7) * (np.hypot(d.V[:, 0], d.V[:, 1]) > 0.33))[:, None] ** np.array([1, 1, 0])
    m.add(d, G1, G2, fn=lambda V, N: mix(mix(G2, G1, np.clip(np.hypot(V[:, 0], V[:, 1]) / 0.42, 0, 1)[:, None] ** 0.6), G3, (np.clip((np.hypot(V[:, 0], V[:, 1]) - 0.335) / 0.05, 0, 1) * 0.55)[:, None]), wear=0.5, gr=0.12, f=(14, 14, 14), spec=0.9, ang=40)
    st = [(math.sin(i / 16 * 2 * PI) * r, math.cos(i / 16 * 2 * PI) * r) for i in range(16) for r in [0.088 if i & 1 else 0.225]]
    for s in (1, -1):
        c = len(st); V = [(x, y, 0.036) for x, y in st] + [(x * 0.86, y * 0.86, 0.064) for x, y in st] + [(0, 0, 0.074)]; F = [(i, (i + 1) % c, c + (i + 1) % c, c + i)[::-1] for i in range(c)] + [(c + i, 2 * c, c + (i + 1) % c) for i in range(c)]
        m.add(face(Geo(V, F), s), G3, G1, wear=0.4, gr=0.08, spec=0.95, ang=30)
        B = [];
        for i in range(12):
            a = (i + 0.5) / 12 * 2 * PI; x, y, r = math.sin(a) * 0.272, math.cos(a) * 0.272, 0.021; B.append(Geo([(x + math.cos(t) * r, y + math.sin(t) * r, 0.036) for t in (0, PI / 2, PI, 3 * PI / 2)] + [(x, y, 0.06)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]))
        b = B[0]
        for q in B[1:]: b = b + q
        m.add(face(b, s), G3, G1, wear=0, gr=0.05, spec=0.9, ang=60)
@model('coin:f', ground=False)
def _(m):
    d = lathe([(0.001, -0.050), (0.23, -0.044), (0.35, -0.060), (0.42, -0.052), (0.42, 0.052), (0.35, 0.060), (0.23, 0.044), (0.001, 0.050)], 14, cap=False).rot(PI / 2)
    r = lambda V: np.hypot(V[:, 0], V[:, 1])
    m.add(d, G1, G2, fn=lambda V, N: mix(mix(G1, G2, np.exp(-((r(V) - 0.23) / 0.05) ** 2)[:, None] * 0.6), G3, (np.clip((r(V) - 0.33) / 0.05, 0, 1) * 0.5 + (r(V) < 0.12) * 0.8)[:, None]), wear=0, gr=0.05, spec=0.9, ang=50)
