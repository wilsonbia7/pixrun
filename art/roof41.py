"""V41: no flat tops. roof(m, D, y, th, …) lays what each land walks on: tiles, thatch, pavers, planks, bones, snow. Colours lie far apart, so a tile is still a tile at four screen pixels.
ASSET SLOT (tops): ROOF"""
from lib import *
# kind, light, dark, odd one, grout
ROOF = [('shingle', 0x8c6a48, 0x5a402c, 0x6f8a3c, 0x33241a), ('thatch', 0xa89658, 0x6a5a30, 0x5c6e34, 0x3c3220), ('tile', 0xa2604a, 0x6c3a34, 0x8a8494, 0x3a2830), ('paver', 0x7a6c9c, 0x4c4070, 0x62b8d8, 0x241c38),
        ('plate', 0x6e6068, 0x44383e, 0xa8562c, 0x241a1e), ('paver', 0x6a6078, 0x40384e, 0xb4a88c, 0x1c1826), ('snow', 0xb8cce0, 0x86a4c4, 0x7a5a48, 0x4a5e7a), ('brick', 0xba8a58, 0x86583a, 0x4e9a94, 0x54382a), ('paver', 0x7c80a4, 0x4e5278, 0xb8c0e8, 0x282a48)]
def _tl(w, h, t=0.06, ch=0.035):
    a, b = w / 2, h / 2; V = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a + ch, -b + ch, t), (a - ch, -b + ch, t), (a - ch, b - ch, t), (-a + ch, b - ch, t)]
    return Geo(V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
def roof(m, D, y, th, w=2.36, sd=0, front=0.0, kind=None, t=0.26):
    k, a, b, o, g = ROOF[th]; k = kind or k; q = rs(sd * 7 + th); L = D + front
    m.add(cube(w - 0.1, t, L, 0).at(0, y - t / 2 - 0.09, front - L / 2), g, g, wear=0)   # what shows between them
    def put(x, z, sx, sz, tilt=0.0, dy=0.0, c=None): m.add(_tl(sx, sz, 0.06, 0.03).rot(-PI / 2 + tilt, 0, 0).rot(0, q.uniform(-0.03, 0.03), 0).at(x, y - 0.06 + dy, z), c if c is not None else (o if q.uniform() < 0.11 else mix(a, b, q.choice([0.0, 0.35, 0.75, 1.0]))), b, wear=0.6, gr=0)
    if k in ('shingle', 'tile'):
        n, r = (6, 0.375) if k == 'shingle' else (5, 0.43); R = max(1, round(L / r)); r = L / R
        for j in range(R):
            for i in range(n + (j & 1)): s = w / n; x = -w / 2 + s * (i + 0.5) - (s / 2 if j & 1 else 0); c = min(w / 2 - 0.02, x + s / 2) - max(-w / 2 + 0.02, x - s / 2); c > 0.1 and put((max(-w / 2 + 0.02, x - s / 2) + min(w / 2 - 0.02, x + s / 2)) / 2, front - (j + 0.5) * r, c * 0.94, r * 1.06, 0.09, q.uniform(-0.03, 0.0))
    elif k == 'thatch':
        for j in range(max(1, round(L / 0.5))):
            for i in range(9): x = -w / 2 + (i + 0.5) * w / 9; m.add(tube([(x + q.uniform(-.03, .03), y - 0.07, front - j * 0.5 + 0.03), (x + q.uniform(-.05, .05), y - 0.11 , front - j * 0.5 - 0.5)], [0.12, 0.09], 5, False), o if q.uniform() < .12 else mix(a, b, q.choice([0, .4, .9])), b, gr=0, wear=.6)
            m.add(tube([(-w / 2, y - 0.02, front - j * 0.5 - 0.25), (w / 2, y - 0.02, front - j * 0.5 - 0.25)], 0.03, 4, False), g, g)
    elif k == 'plate':
        for j in range(max(1, round(L / 0.75))):
            for i in range(3): z = front - (j + 0.5) * 0.75; x = (i - 1) * w / 3; put(x, z, w / 3 * 0.95, 0.70, 0, q.uniform(-0.03, 0)); m.rivets([(x + sx * 0.3, y + 0.005, z + sz * 0.26) for sx in (-1, 1) for sz in (-1, 1)], 0.03, 0xb09080)
    elif k == 'snow':
        for j in range(max(1, round(L / 0.5))): put(0, front - (j + 0.5) * 0.5, w * 0.98, 0.46, 0, -0.03, mix(0x8a6a56, 0x5e4438, q.choice([0, .5, 1])))
        for j in range(int(L * 2.2)): r = q.uniform(0.2, 0.5); m.add(sphere(1, 2).sc(r, 0.10, r * q.uniform(.6, 1.1)).at(q.uniform(-w / 2 + r, w / 2 - r), y - 0.03, front - q.uniform(r, max(r + .01, L - r))), mix(0xdce8f4, 0xa8c0dc, q.choice([0, .5, 1])), 0x90acd0, gr=0, wear=0)
        for s in (-1, 1): m.add(tube([(s * (w / 2 - 0.08), y - 0.03 + 0.03 * math.sin(z * 5 + s), front - z) for z in np.linspace(0, L, int(L * 3) + 1)], 0.11, 6, False), 0xd4e2f2, 0x90acd0, gr=0, wear=0)
    else:   # pavers and bricks laid in broken courses
        r = 0.6 if k == 'paver' else 0.34; R = max(1, round(L / r)); r = L / R; n = 4 if k == 'paver' else 5
        for j in range(R):
            E = np.linspace(-w / 2 + 0.02, w / 2 - 0.02, n + 1); E[1:-1] += (0.5 if j & 1 else 0) * w / n + q.uniform(-0.07, 0.07, n - 1); E = [e for e in E if e <= w / 2 - 0.02]
            for u, v in zip(E, E[1:]): v - u > 0.1 and put((u + v) / 2, front - (j + 0.5) * r, (v - u) * 0.95, r * 0.94, 0, q.uniform(-0.05, 0.0))
    if th in (0, 1) and not kind: m.moss(cube(0.5, 0.08, D * 0.45, 0.03, cell=5).at((-1) ** sd * 0.8, y - 0.03, -D * 0.4), thick=0.05, noise=0.7, up=0.3, sd=sd, tris=70)
