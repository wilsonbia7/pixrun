"""Parked blocks (p), movers (v), steps (s), timber platforms (t), ruin walls (r) and ramps, one style per land.
f = front cap, z 0 .. -1.5 (the back cap is the same piece turned round); m = middle, z 0 .. -3. Half width 1.18, top BLOCK_H."""
from lib import *
from land3 import cr, cluster, RS, RS2, V1, V2, A1, A2
from land4 import BS, BS2, LV, LV2, RI, RI2
from land5 import BSN, BSN2, candle, PU
from land6 import ice, SN, SN2, IC, IC2, FW, FW2, FR, FR2
from land7 import MB_, MB2, TQ, TQ2, SA, SA2, RG, RG2, carpet
from land8 import GS, GS2, FE, FE2, NV, NV2, SV, SV2, SG, SG2
CS, CS2 = 0xa69ca4, 0x6a6276
MODELS = {}; model = reg(MODELS)
H = 3.3; HW = 1.16

def banner(m, y=2.95, z=0.06, h=1.5, w=0.62, sd=1):   # the "go round me" mark: a tall crimson banner
    m.add(tube(line((-w * 0.72, y, z), (w * 0.72, y, z), 2), 0.04, 5), GD, GD2, spec=0.5)
    g = cloth(w, h, 3, 5, 0.05, 1.4, 0.12, sd); m.add(g.at(0, y, z + 0.06), CRIMSON, CRIMSON_D, gr=0.25, ang=70, wear=0.2); m.add(tamga(0.95, 0.03).at(0, y - h * 0.42, z + 0.13), GD, GD2, spec=0.4)
def tile(w, h, t=0.06, ch=0.035):   # one chamfered face, 10 triangles, facing +z, back at z = 0
    a, b = w / 2, h / 2; V = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a + ch, -b + ch, t), (a - ch, -b + ch, t), (a - ch, b - ch, t), (-a + ch, b - ch, t)]
    return Geo(V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
def side(g, s): return g.rot(0, s * PI / 2, 0)
def lgear(R, n=10, d=0.16):   # a light gear: a toothed plate with a hub, few faces
    A = np.arange(n * 4) / (n * 4) * 2 * PI; rr = np.where((np.arange(n * 4) % 4) < 2, R, R * 0.84); O = np.stack([np.cos(A) * rr, np.sin(A) * rr], 1); I = np.stack([np.cos(A) * R * 0.62, np.sin(A) * R * 0.62], 1); k = n * 4; V = []; F = []
    V = [(x, y, d) for x, y in O] + [(x, y, 0) for x, y in O] + [(x, y, d) for x, y in I] + [(x, y, 0.0) for x, y in I]
    for i in range(k): j = (i + 1) % k; F += [(i, j, 2 * k + j, 2 * k + i)[::-1], (k + i, k + j, j, i), (2 * k + i, 2 * k + j, 3 * k + j, 3 * k + i)]
    g = Geo(V, F); sp = [tile(R * 1.36, R * 0.16, d * 0.8, 0.02).rot(0, 0, a) for a in (0.3, 0.3 + PI / 3, 0.3 + 2 * PI / 3)]
    return join([g] + sp + [lathe([(0.01, d * 1.5), (R * 0.2, d * 1.3), (R * 0.22, 0)], 8).rot(PI / 2) ])
def pole(m, a, b, r, c, c2, seg=7, cap=False, end=None, n=2): m.add(tube(line(a, b, n), r, seg, cap), c, c2, gr=0.45, f=(6, 6, 1.5), wear=0.8); end is not None and m.add(lathe([(0.01, 0), (0.88 * (r if not hasattr(r, '__len__') else r[0]), 0)], seg).rot(PI / 2).at(a[0], a[1], a[2] + 0.012), end, c, wear=0)
def wheel(m, x, y, z, r, c=WD, c2=WD2, w=0.16, n=6):
    P = [torus(r * 0.93, w * 0.42, 14, 4), lathe([(0.01, -0.13), (r * 0.22, -0.1), (r * 0.22, 0.1), (0.01, 0.14)], 7).rot(PI / 2)] + [tube(line((0.1 * math.cos(a), 0.1 * math.sin(a), 0), (r * math.cos(a), r * math.sin(a), 0), 2), 0.045, 3, False) for a in np.arange(n) / n * 2 * PI]
    m.add(join(P).rot(0, PI / 2, 0).at(x, y, z), c, c2, gr=0.35, wear=0.8)
def deck(m, D, y, c, c2, sd=0, n=None, w=2.34, t=0.1):
    n = n or max(2, round(D / 0.6)); q = rs(sd)
    for i in range(n): m.add(tile(w - 0.04 * q.uniform(), D / n * 0.97, t, 0.03).rot(-PI / 2).at(0, y - t, -(i + 0.5) * D / n), mix(c, c2, q.uniform(0, 0.35)), c2, gr=0.4, f=(1.5, 8, 9), wear=0.9)
    for s in (-1, 1): m.add(side(tile(D, t, 0.02, 0.01), s).at(s * (w / 2 - 0.03), y - t / 2 - 0.02, -D / 2), c2, c2, wear=0)
def walls(m, D, h, c, c2, bw, bh, sd=0, front=False, x=HW, y0=0, dep=0.1, chip=0.03):   # coursed masonry on both sides (and the front)
    n = max(1, round((h - y0) / bh)); q = rs(sd)
    for r in range(n):
        yy = y0 + (r + 0.5) * (h - y0) / n
        def row(L):
            k = max(1, round(L / bw)); E = sorted(set([0, L] + [min(L, max(0, (i + 0.5 * (r & 1)) * L / k)) for i in range(k + 1)])); return [(a, b) for a, b in zip(E, E[1:]) if b - a > 0.08]
        for s in (-1, 1):
            for a, b in row(D): m.add(side(tile((b - a) * 0.975, (h - y0) / n * 0.965, dep, 0.05), s).at(s * (x - dep + q.uniform(-0.02, 0.025)), yy, -(a + b) / 2), mix(c, c2, q.uniform(0, 0.45)), c2, wear=0.9)
        if front:
            for a, b in row(2 * x): m.add(tile((b - a) * 0.975, (h - y0) / n * 0.965, dep, 0.05).at((a + b) / 2 - x, yy, -dep + 0.02 + q.uniform(-0.02, 0.025)), mix(c, c2, q.uniform(0, 0.45)), c2, wear=0.9); m.P[-1]['mn'] = 0.6
def slab(m, D, y, t, c, c2, w=2.36, sd=0, front=0.0, **k):
    n = max(1, round(D / 1.0)); L = D + front; q = rs(sd)
    for i in range(n): m.add(tile(w, L / n * 0.985, 0.05, 0.05).rot(-PI / 2).at(0, y - 0.05, front - (i + 0.5) * L / n), mix(c, c2, q.uniform(0, 0.25)), c2, wear=0.9, **k)
    for s in (-1, 1): m.add(side(tile(L, t, 0.03, 0.03), s).at(s * (w / 2 - 0.03), y - t / 2, front - L / 2), c, c2, wear=0.9, **k)
    if front: m.add(tile(w, t, 0.03, 0.03).at(0, y - t / 2, front - 0.02), c, c2, wear=0.9, **k)
def core(m, D, h, c, x=HW - 0.09, y0=0):
    V = [(-x, y0, 0), (-x, h, 0), (x, h, 0), (x, y0, 0), (-x, y0, -D), (-x, h, -D), (x, h, -D), (x, y0, -D)]; m.add(Geo(V, [(0, 3, 2, 1), (0, 1, 5, 4), (3, 7, 6, 2)]), c, c, gr=0.3, wear=0)

# ---------- parked ----------
def p0(m, D, f, h=H):   # a giant hollow log
    k = h / H; g = tube([(0, 1.62 * k, -z) for z in np.linspace(0, D, 4 if f else 6)], 1.14, 26, False, prof=lambda t, a: 1 + 0.045 * np.cos(a * 13 + 0.5 * np.sin(t * 2 * PI))); g.V[:, 1] = np.minimum((g.V[:, 1] - 1.62 * k) * 1.44 * k + 1.62 * k, h - 0.02); g = g.floor(0)
    m.add(g, 0x8a5e3e, 0x5a3a28, gr=0.45, f=(7, 7, 1.2), wear=0.9); m.moss(cube(1.5, 0.1, D * 0.98, 0.04, cell=5).at(0, h - 0.06, -D / 2), thick=0.07, noise=0.6, up=0.35, sd=int(D), tris=150)
    for i in range(int(D)): pole(m, (-1.2, 0.95 * k + 0.5 * (i % 2), -0.6 - i), (-1.0, 0.7 * k + 0.5 * (i % 2), -0.8 - i), 0.12, WD, WD2, 6, True); m.add(rock(0.34, 0.2, 0.34, 70 + i, 6, 1).at((-1) ** i * 1.0, 0.08, -0.6 - i), ST, ST2, wear=0.9)
    if f:
        a = np.linspace(0, 2 * PI, 27)[:-1]; o = np.stack([np.cos(a) * 1.13, np.sin(a) * 1.62], 1); inn = np.stack([np.cos(a) * 0.86, np.sin(a) * 1.26], 1); o[:, 1] = np.clip(o[:, 1] * k + 1.62 * k, 0.0, h - 0.03); inn[:, 1] = np.clip(inn[:, 1] * k + 1.62 * k, 0.14, h - 0.3)
        V = [(x, y, 0.03) for x, y in o] + [(x, y, 0.05) for x, y in inn] + [(x * 0.96, 1.62 * k + (y - 1.62 * k) * 0.96, -1.1) for x, y in inn]; n = 26; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n + (i + 1) % n, 2 * n + i) for i in range(n)] + [list(range(2 * n, 3 * n))]
        m.add(Geo(V, F), 0, fn=lambda V, N: np.where((V[:, 2] > -0.02)[:, None], mix(0xe0bc88, 0xa87a4c, 0.5 + 0.5 * np.sin(np.hypot(V[:, 0], (V[:, 1] - 1.62 * k) / 1.44) * 34)[:, None]), rgb(0x2c1c14)), wear=0.4, ang=50)
        for x, y, s in ((-0.92, 0.0, 0.5), (0.95, 0.0, 0.42), (-0.7, 0, 0.3)): shroom(m, x, 0.0, 0.14, s)
        banner(m, h - 0.32, 0.1, 1.4 * k)
def p1(m, D, f, h=H):   # wattle store-house on a tarred timber frame, turf roof
    core(m, D, h - 0.1, 0x3a3026)
    for s in (-1, 1):
        for i in range(int(h / 0.4)): y = 0.22 + i * 0.4; m.add(tube([(s * (HW - 0.09 + 0.05 * math.cos(z * 4.2 + i * PI)), y, -z) for z in np.linspace(0, D, int(D * 2.7) + 1)], 0.15, 4, False), 0x9a8a5a if i % 2 else 0x86744a, 0x5a4a30, gr=0.35, wear=0.6)
        for z in ([0.12] if f else []) + list(np.arange(0.75, D, 1.5)): pole(m, (s * HW, -0.05, -z), (s * HW, h - 0.1, -z), 0.1, 0x6a5238, 0x40301f, 6)
    slab(m, D, h, 0.24, 0x7a8a3a, 0x4a5a2c, 2.4, 3, 0.12 if f else 0, gr=0.4); m.grass(0.9, -D / 2, 5, 0.3, 0.4, 0x5a6a2c, 0xa0b048, 3, h - 0.03); m.grass(-0.95, -D / 2, 5, 0.3, 0.4, 0x5a6a2c, 0xa0b048, 4, h - 0.03)
    if f:
        for i in range(int(h / 0.4)): y = 0.22 + i * 0.4; m.add(tube([(x, y, 0.02 + 0.05 * math.cos(x * 6 + i * PI)) for x in np.linspace(-1.05, 1.05, 8)], 0.17, 5), 0x9a8a5a if i % 2 else 0x86744a, 0x5a4a30, gr=0.35, wear=0.6)
        for s in (-1, 1): shroom(m, s * 0.95, 0, 0.3, 0.6, 0xd8a840, 0x9a6a24)
        banner(m, h - 0.35, 0.16, min(1.7, h * 0.7))
def p2(m, D, f, h=H):   # clock-tower masonry with a gear train in its side
    core(m, D, h - 0.1, 0x3a3040); walls(m, D, h - 0.3, CS, CS2, 0.75, 0.5, 3, f)
    slab(m, D, h, 0.3, CS, CS2, 2.4, 5, 0.06 if f else 0); 
    if not f:
        for s in (-1, 1): m.add(side(lgear(0.62), s).at(s * 1.13, 1.6, -1.1), BR, BR2, spec=0.5); m.add(side(lgear(0.38, 8, 0.14), s).at(s * 1.13, 1.05, -1.95), GD, GD2, spec=0.5)
    else:
        for s in (-1, 1): m.add(cube(0.12, h, 0.12, 0).at(s * 1.13, h / 2, 0.02), BR, BR2, spec=0.5, wear=0.8)
        banner(m, h - 0.45, 0.06, min(1.7, h * 0.65))
def p3(m, D, f, h=H):
    core(m, D, h - 0.1, 0x2c2440); walls(m, D, h - 0.26, RS, RS2, 1.0, 0.75, 5, f); slab(m, D, h, 0.26, 0x8a7a96, RS2, 2.36, 5, 0.05 if f else 0)
    for s in (-1, 1): cluster(m, s * 1.08, -D * 0.5, 1.1, 60 + s, n=4); m.add(cube(0.05, 0.09, D * 0.98, 0).at(s * 1.17, h - 0.42, -D / 2), GD, GD2, spec=0.5)
    if f: cluster(m, -0.9, 0.12, 0.95, 71); cluster(m, 0.95, 0.1, 0.8, 72); m.add(cube(2.3, 0.1, 0.06, 0.01).at(0, h - 0.42, 0.04), GD, GD2, spec=0.5); banner(m, h - 0.5, 0.08, min(1.6, h * 0.62))
def p4(m, D, f, h=H):   # a stack of basalt with a furnace showing through
    core(m, D, h - 0.1, BS2); walls(m, D, h - 0.22, BS, BS2, 0.9, 0.62, 6, f); slab(m, D, h, 0.22, 0x6c6068, BS2, 2.4, 4, 0.06 if f else 0)
    for s in (-1, 1):
        if not f: m.glow(cube(0.04, 0.42, 0.62, 0).at(s * 1.17, 0.95, -D / 2), LV, LV2, 0.5); [m.add(cube(0.07, 0.54, 0.07, 0).at(s * 1.2, 0.95, -D / 2 + dz), IR, IR2, spec=0.4) for dz in (-0.21, 0, 0.21)]; m.add(cube(0.1, 0.1, 0.86, 0).at(s * 1.2, 1.25, -D / 2), IR, IR2, spec=0.4); m.add(cube(0.1, 0.1, 0.86, 0).at(s * 1.2, 0.65, -D / 2), IR, IR2, spec=0.4)
        m.add(cube(0.08, 0.14, D * 0.99, 0).at(s * 1.18, h - 0.5, -D / 2), RI, RI2, spec=0.35, wear=1)
    if f:
        m.add(cube(2.36, 0.16, 0.08, 0.02).at(0, h - 0.5, 0.04), RI, RI2, spec=0.35, wear=1); m.rivets([(x, h - 0.5, 0.1) for x in np.linspace(-1.05, 1.05, 7)], 0.035); banner(m, h - 0.55, 0.12, min(1.5, h * 0.6))
        for s in (-1, 1): m.glow(prism([(0, 0.24), (-0.1, 0), (0, -0.24), (0.1, 0)], 0.03, 0).at(s * 0.76, h * 0.38, 0.03), LV, LV2, 1)
def p5(m, D, f, h=H):   # a crypt wall: niches with skulls
    core(m, D, h - 0.1, 0x181420); walls(m, D, h - 0.24, BSN, BSN2, 1.0, 0.76, 7, f); slab(m, D, h, 0.24, 0x625870, BSN2, 2.4, 6, 0.06 if f else 0)
    for s in (-1, 1):
        if h > 2 and not f:
            for i, z in enumerate((-0.75, -2.2)): m.add(cube(0.05, 0.5, 0.52, 0).at(s * 1.165, 1.5, z), 0x120e1a, 0x120e1a, wear=0); m.add(skull(0.42, tris=130).rot(0, s * PI / 2, 0).at(s * 1.1, 1.27, z), BN, BN2, wear=0.5)
    if f:
        for s in (-1, 1): m.add(skull(0.44, tris=300).at(s * 0.82, h * 0.42, 0.0), BN, BN2, wear=0.5); candle(m, s * 0.95, 0, 0.24, 0.34, 0.07); candle(m, s * 0.75, 0, 0.3, 0.2, 0.06)
        banner(m, h - 0.4, 0.06, min(1.7, h * 0.66))
def p6(m, D, f, h=H):   # cut lake ice, crated in timber, snowed over
    core(m, D, h - 0.2, 0x4a86b4); q = rs(4)
    for r in range(3 if h > 2 else 1):
        hh = (h - 0.28) / (3 if h > 2 else 1)
        for s in (-1, 1):
            for i in range(round(D / 1.5)): ice(m, side(tile(1.47, hh * 0.98, 0.1 + 0.03 * q.uniform(), 0.09), s).at(s * 1.04, (r + 0.5) * hh, -0.75 - 1.5 * i), mix(0x9ad0ec, 0x6cb0d8, q.uniform()), 0x4a86b4)
        if f: [ice(m, tile(1.1, hh * 0.98, 0.12 + 0.03 * q.uniform(), 0.09).at(s * 0.56, (r + 0.5) * hh, -0.06), mix(0x9ad0ec, 0x6cb0d8, q.uniform()), 0x4a86b4) for s in (-1, 1)]
    for s in (-1, 1):
        for z in ([0.1] if f else []) + list(np.arange(0.75, D, 1.5)): m.add(side(tile(0.22, h - 0.2, 0.08, 0.02), s).at(s * 1.13, (h - 0.2) / 2, -z), FW, FW2, gr=0.4, wear=0.9)
        m.add(side(tile(D, 0.2, 0.05, 0.02), s).at(s * 1.17, h * 0.55, -D / 2), FW, FW2, gr=0.4, wear=0.9)
    slab(m, D, h, 0.2, 0xeef4ff, 0xb8cce8, 2.36, 3, 0.08 if f else 0)
    if f:
        icicles(m, -1.1, 1.1, h - 0.22, 0.05, 13, 0.4, 5); m.plank((-1.12, h * 0.2, 0.06), (1.12, h * 0.2, 0.06), 0.2, 0.08, FW, FW2, 3, (0, 0, 1)); banner(m, h - 0.5, 0.1, min(1.5, h * 0.6))
def p7(m, D, f, h=H):   # a mudbrick house, tile band, flat roof
    core(m, D, h - 0.1, MB2); walls(m, D, h - 0.7, MB_, MB2, 0.62, 0.36, 8, f); slab(m, D, h, 0.24, SA, MB2, 2.42, 4, 0.07 if f else 0)
    for s in (-1, 1):
        m.add(side(tile(D, 0.44, 0.05, 0.02), s).at(s * 1.1, h - 0.47, -D / 2), TQ, TQ2, spec=0.45, wear=0.8)
        for i in range(int(D / 0.5)): m.add(prism([(0, 0.15), (-0.13, 0), (0, -0.15), (0.13, 0)], 0.03, 0).rot(0, PI / 2, 0).at(s * 1.17, h - 0.47, -0.25 - i * 0.5), GD if i & 1 else 0xf0dcb0, GD2, spec=0.4)
        for i in range(int(D / 0.75)): pole(m, (s * 0.9, h - 0.8, -0.38 - i * 0.75), (s * 1.3, h - 0.8, -0.38 - i * 0.75), 0.07, 0x9a7048, 0x5a3e28, 5, True)
    if f:
        m.add(cube(2.2, 0.44, 0.1, 0.02).at(0, h - 0.47, 0.0), TQ, TQ2, spec=0.45, wear=0.8)
        for i in range(5): m.add(prism([(0, 0.15), (-0.13, 0), (0, -0.15), (0.13, 0)], 0.03, 0).at(-0.9 + i * 0.45, h - 0.47, 0.06), GD if i & 1 else 0xf0dcb0, GD2, spec=0.4)
        banner(m, h - 0.75, 0.08, min(1.6, h * 0.6)); 
        for s in (-1, 1): m.add(jar(0.62, 0.22, 14).at(s * 0.88, 0, 0.2), 0xc87e4c, 0x8a4e2c, wear=0.8)
def p8(m, D, f, h=H):   # a kurgan wall of grey stone, silver runes
    core(m, D, h - 0.1, 0x3a3a50); walls(m, D, h - 0.26, GS, GS2, 1.1, 0.8, 9, f); slab(m, D, h, 0.26, 0xaaacbe, GS2, 2.4, 4, 0.06 if f else 0)
    for s in (-1, 1):
        for i in range(int(D / 0.6)): x = -0.35 - i * 0.6; m.add(join([cube(0.03, 0.34, 0.05, 0), cube(0.03, 0.05, 0.2, 0).rot(0.6 * (-1) ** i, 0, 0).at(0, 0.08 * (-1) ** i, 0)]).at(s * 1.175, h - 0.75, x), SV, SV2, spec=0.4)
        m.grass(s * 1.18, -D / 2, 4, 0.34, 0.4, 0x4a5a5a, 0xa8bca8, 4 + s)
    if f: banner(m, h - 0.45, 0.06, min(1.7, h * 0.66)); [m.add(rock(0.3, 0.24, 0.28, 5 + s, 8, 2).at(s * 0.95, 0.1, 0.2), GS, GS2, wear=0.9) for s in (-1, 1)]

# ---------- movers: carts that come at you; two red lamps and a crimson banner on the nose ----------
def bed(m, D, f, c, c2, y=0.9, r=0.58, z0=0.0):
    for s in (-1, 1):
        for z in ([0.72] if f else [0.75, 2.25]): wheel(m, s * 1.07, r, -z, r)
        m.add(side(tile(D, 0.24, 0.08, 0.02), s).at(s * 0.96, y, -D / 2), c, c2, gr=0.4, wear=0.9)
    deck(m, D, y + 0.18, c, c2, 7, w=2.2)
    if f:
        m.add(tile(2.24, 0.3, 0.1, 0.03).at(0, y, 0.02), c, c2, gr=0.4, wear=0.9)
        for s in (-1, 1): m.add(lathe([(0.01, -0.13), (0.1, -0.11), (0.12, 0.1), (0.05, 0.17), (0.01, 0.18)], 8).at(s * 0.98, y + 0.32, 0.14), IR, IR2, spec=0.4); m.glow(sphere(0.085, 1).at(s * 0.98, y + 0.31, 0.2), 0xff5a30, CRIMSON, 1.2)
def v0(m, D, f):
    bed(m, D, f, WD, WD2)
    for i, (x, y) in enumerate(((-0.74, 1.42), (0, 1.42), (0.74, 1.42), (-0.37, 2.06), (0.37, 2.06), (-0.74, 2.7), (0, 2.7), (0.74, 2.7))): pole(m, (x, y, 0.02 if f else 0), (x, y, -D), 0.37, WD if i % 2 else 0x8a5e40, WD2, 10, end=0xe0bc88 if f else None)
    for z in ([0.6] if f else [0.75, 2.25]):
        for s in (-1, 1): pole(m, (s * 1.12, 0.9, -z), (s * 1.12, 3.18, -z), 0.07, WD2, 0x33241a, 5)
    deck(m, D, H, WD, WD2, 20)
    if f: banner(m, 3.0, 0.1, 1.6)
def v1(m, D, f):   # bog sledge stacked with reed bales
    for s in (-1, 1): m.add(tube(([(s * 0.9, 0.55, 0.12), (s * 0.9, 0.25, 0.02)] if f else []) + [(s * 0.9, 0.13, -0.2 if f else 0), (s * 0.9, 0.13, -D)], 0.12, 8), 0x6a5238, 0x40301f, gr=0.35)
    deck(m, D, 0.45, 0x7a6040, 0x463520, 3)
    for r in range(4):
        for s in (-1, 1): y = 0.8 + r * 0.62; m.add(tube([(s * 0.56, y, 0.02 if f else 0), (s * 0.56, y, -D * 0.5), (s * 0.56, y, -D)], 0.34, 11, f).sc(1.6, 0.95, 1).at(s * 0.56 * -0.6, y * 0.05, 0), 0xc0a458 if (r + s) % 2 else 0xa88c46, 0x6a5428, gr=0.4, f=(9, 9, 1.2), wear=0.4)
    for z in ([0.7] if f else [0.75, 2.25]): m.add(rope([(-1.17, 0.4, -z), (-1.18, 1.8, -z), (-1.14, 3.2, -z), (1.14, 3.2, -z), (1.18, 1.8, -z), (1.17, 0.4, -z)], 0.05, 4, 4), 0x6a5a38, 0x3a301e)
    deck(m, D, H, 0x7a6040, 0x463520, 9)
    if f: banner(m, 3.0, 0.42, 1.7); [m.glow(sphere(0.1, 1).at(s * 0.98, 1.0, 0.36), 0xff5a30, CRIMSON, 1.2) for s in (-1, 1)]
def v2(m, D, f):   # a brass clockwork wagon on gear wheels
    for s in (-1, 1):
        for z in ([0.75] if f else [0.75, 2.25]): m.add(side(lgear(0.62), s).at(s * 1.05, 0.62, -z), BR, BR2, spec=0.5)
    m.add(cube(2.1, 2.05, D - 0.01, 0).at(0, 1.98, -D / 2 - (0.03 if f else 0)), 0x4a3a58, 0x2c2238, gr=0.25, wear=0.9)
    for y in (0.98, 1.9, 2.98): m.add(cube(2.26, 0.16, D, 0).at(0, y, -D / 2 + (0.03 if f else 0)), BR, BR2, spec=0.5, wear=0.9)
    for z in ([0.75] if f else [0.75, 2.25]):
        for s in (-1, 1): m.add(cube(0.1, 2.1, 0.16, 0).at(s * 1.09, 1.98, -z), GD, GD2, spec=0.5)
    for s in (-1, 1): m.rivets([(s * 1.13, y, -z) for y in (0.98, 2.98) for z in np.arange(0.375, D, 0.75)], 0.04)
    slab(m, D, H, 0.24, CS, CS2, 2.34, 3)
    if f: banner(m, 2.85, 0.1, 1.5); [(m.add(torus(0.17, 0.04, 16, 6).at(s * 0.78, 1.42, 0.06), GD, GD2, spec=0.5), m.glow(sphere(0.12, 2).sc(1, 1, 0.5).at(s * 0.78, 1.42, 0.05), 0xff5a30, CRIMSON, 1)) for s in (-1, 1)]
def v3(m, D, f):   # a relic barge riding on crystals
    g = prism([(-1.12, 0), (1.12, 0), (1.16, 0.5), (1.16, 2.35), (1.02, 2.62), (-1.02, 2.62), (-1.16, 2.35), (-1.16, 0.5), (-0.8, -0.0)], D - 0.02, 0.04).at(0, 0.62, -D / 2); m.add(g, RS, RS2, wear=0.9)
    for i in range(int(D * 0.7) or 1): z = -0.7 - i * 1.4; [cr(m, s * 0.7, 0.72, z, 0.55, 0.13, PI, 0.12 * s, V1, V2, i + 5, i % 3 == 0) for s in (-1, 1)]
    for s in (-1, 1): m.add(cube(0.06, 0.12, D, 0.0).at(s * 1.17, 1.25, -D / 2), GD, GD2, spec=0.5); m.add(cube(0.06, 0.12, D, 0.0).at(s * 1.17, 2.75, -D / 2), GD, GD2, spec=0.5); cluster(m, s * 1.12, -D / 2, 0.9, 80 + s, n=4, y=1.3)
    slab(m, D, H, 0.14, 0x8a7a96, RS2, 2.2, 5)
    if f: banner(m, 2.9, 0.06, 1.5); cluster(m, -0.85, 0.05, 0.8, 84, y=0.9); cluster(m, 0.85, 0.05, 0.8, 85, y=0.9); m.add(cube(2.2, 0.12, 0.06).at(0, 2.75, 0.02), GD, GD2, spec=0.5)
def v4(m, D, f):   # an iron ore wagon
    for s in (-1, 1):
        for z in ([0.72] if f else [0.75, 2.25]): m.add(lathe([(0.01, -0.09), (0.5, -0.09), (0.56, -0.05), (0.56, 0.09), (0.01, 0.12)], 12).rot(0, 0, PI / 2 * s).at(s * 1.05, 0.54, -z), IR, IR2, spec=0.4, wear=1)
        m.add(cube(0.14, 1.75, D, 0).rot(0, 0, -0.06 * s).at(s * 1.05, 1.75, -D / 2), RI, RI2, gr=0.4, wear=1, spec=0.35)
        for z in ([0.75] if f else [0.75, 2.25]): m.add(cube(0.12, 1.9, 0.14, 0).rot(0, 0, -0.06 * s).at(s * 1.13, 1.75, -z), IR, IR2, wear=1, spec=0.4)
        m.add(cube(0.2, 0.14, D, 0).at(s * 1.1, 2.65, -D / 2), IR, IR2, wear=1, spec=0.4); m.rivets([(s * 1.19, 2.65, -z) for z in np.arange(0.375, D, 0.75)], 0.04)
    m.add(cube(2.0, 0.24, D, 0).at(0, 0.98, -D / 2), IR, IR2, wear=1, spec=0.35)
    if f: m.add(cube(2.16, 1.75, 0.14, 0.03).at(0, 1.75, 0), RI, RI2, gr=0.4, wear=1, spec=0.35); m.add(cube(2.3, 0.14, 0.2, 0.03).at(0, 2.65, 0), IR, IR2, spec=0.4, wear=1); banner(m, 2.6, 0.12, 1.3); [m.glow(sphere(0.1, 1).at(s * 0.88, 1.2, 0.12), 0xff5a30, CRIMSON, 1.2) for s in (-1, 1)]
    q = rs(4)
    for i in range(int(D * 1.4)): m.add(rock(0.3, 0.3, 0.34, i, 6, 1).at((-0.9, 0.9)[i % 2], 2.9 + 0.06 * q.uniform(), -0.35 - (i // 2) * 1.4), BS if i % 4 else 0x8a5a3a, BS2, wear=1)
    slab(m, D, H, 0.2, 0x6c6068, BS2, 2.2, 3)
def v5(m, D, f):   # a hearse of bones
    bed(m, D, f, 0x5a4a52, 0x33283a); m.add(cube(1.9, 1.7, D, 0).at(0, 1.98, -D / 2 - 0.02), 0x2e2636, 0x1c1624, wear=0.8)
    for s in (-1, 1):
        for z in ([0.5, 1.1] if f else [0.375, 1.125, 1.875, 2.625]): m.add(tube(spline([(s * 0.95, 1.05, -z), (s * 1.2, 1.7, -z), (s * 1.16, 2.5, -z), (s * 0.85, 3.05, -z)], 2), [0.05, 0.095, 0.095, 0.05], 6), BN, BN2, wear=0.6)
    slab(m, D, H, 0.22, 0x625870, BSN2, 2.3, 3)
    if f: m.add(skull(1.0, tris=700).at(0, 1.12, 0.0), BN, BN2, wear=0.6); [m.glow(sphere(0.07, 1).at(s * 0.16, 1.6, 0.36), 0xff6a30, CRIMSON, 2) for s in (-1, 1)]; banner(m, 3.05, 0.1, 0.8, 1.3)
def v6(m, D, f):   # a freight sledge of ice blocks under furs
    for s in (-1, 1): m.add(tube(([(s * 0.95, 0.75, 0.16), (s * 0.95, 0.35, 0.08)] if f else []) + [(s * 0.95, 0.13, -0.25 if f else 0), (s * 0.95, 0.13, -D)], 0.11, 6), FW, FW2, gr=0.35); [pole(m, (s * 0.95, 0.15, -z), (s * 0.95, 0.62, -z), 0.07, FW, FW2, 4) for z in np.arange(0.5, D, 1.0)]
    deck(m, D, 0.72, FW, FW2, 3, w=2.24)
    for i in range(int(D / 1.5)): ice(m, cube(2.0, 1.25, 1.42, 0.07, 1).at(0, 1.36, -0.75 - i * 1.5), 0x9ad0ec, 0x4a86b4)
    g = cube(2.24, 1.1, D, 0.1, 1, 0.75).at(0, 2.62, -D / 2); m.add(g.rough(0.03, 6), FR, FR2, gr=0.4, f=(8, 3, 8), wear=0.4)
    for z in ([0.75] if f else [0.75, 2.25]): m.add(rope([(-1.12, 0.7, -z), (-1.17, 2.4, -z), (-1.05, 3.2, -z), (1.05, 3.2, -z), (1.17, 2.4, -z), (1.12, 0.7, -z)], 0.045, 4, 4), 0x5a4636, 0x33281f)
    slab(m, D, H, 0.14, 0xe4eefa, 0xb8cce4, 2.2, 4)
    if f: banner(m, 3.0, 0.1, 1.6); [m.glow(sphere(0.1, 1).at(s * 0.95, 1.0, 0.16), 0xff5a30, CRIMSON, 1.2) for s in (-1, 1)]
def v7(m, D, f):   # a caravan wagon of rolled carpets
    bed(m, D, f, 0xa8784c, 0x6a4a30)
    for i, (x, y, r) in enumerate(((-0.72, 1.44, 0.36), (0, 1.44, 0.36), (0.72, 1.44, 0.36), (-0.36, 2.04, 0.36), (0.36, 2.04, 0.36), (-0.72, 2.64, 0.36), (0, 2.64, 0.36), (0.72, 2.64, 0.36))): c, c2 = ((RG, 0xe8c070), (TQ, 0xe8d0a0), (0xc87a34, RG2))[i % 3]; m.add(tube([(x, y, 0.02 if f else 0), *[(x, y, -zz) for zz in np.linspace(0, D, int(D / 0.375) + 1)[1:]]], r, 7, f), 0, fn=lambda V, N, c=c, c2=c2: np.where((np.sin(V[:, 2] * 2 * PI / 0.75 + 0.8) > 0.55)[:, None], rgb(c2), rgb(c)), wear=0.3, gr=0.25)
    for z in ([0.6] if f else [0.75, 2.25]): m.add(rope([(-1.12, 0.95, -z), (-1.13, 2.6, -z), (-1.0, 3.12, -z), (1.0, 3.12, -z), (1.13, 2.6, -z), (1.12, 0.95, -z)], 0.05, 4, 4), 0xe8d0a0, 0x8a6a40)
    deck(m, D, H, 0xb08a5c, 0x6a4c30, 9)
    if f: banner(m, 3.05, 0.08, 1.4)
def v8(m, D, f):   # a felt-walled wagon under the stars
    bed(m, D, f, 0x7a6478, 0x443850); m.add(cube(2.16, 1.95, D, 0).at(0, 2.08, -D / 2 - 0.02), FE, FE2, gr=0.18, wear=0.4)
    for s in (-1, 1):
        for y in (1.25, 2.85): m.add(cube(0.07, 0.17, D, 0.0).at(s * 1.09, y, -D / 2), NV, NV2)
        for i in range(int(D / 0.75)): m.add(prism([(math.cos(t) * r, math.sin(t) * r) for t, r in zip(np.arange(10) / 10 * 2 * PI + PI / 10, [0.2, 0.09] * 5)], 0.04, 0).rot(0, PI / 2, 0).at(s * 1.09, 2.05, -0.375 - i * 0.75), NV if i & 1 else 0xa83a34, NV2)
    slab(m, D, H, 0.22, 0xaaacbe, GS2, 2.3, 4)
    if f: banner(m, 3.0, 0.06, 1.5); [m.add(cube(2.1, 0.17, 0.05).at(0, y, 0.0), NV, NV2) for y in (1.25, 2.85)]

# ---------- timber platform and ruin wall ----------
def t0(m, D, f, c=WD, c2=WD2):
    for s in (-1, 1):
        for z in ([0.14] if f else [0.75, 2.25]): pole(m, (s * 1.05, -0.05, -z), (s * 1.05, H - 0.2, -z), 0.13, c, c2, 7)
        pole(m, (s * 1.08, H - 0.32, 0.04 if f else 0), (s * 1.08, H - 0.32, -D), 0.12, c, c2, 6, True)
        a, b = (0.2, 1.4) if f else (0.75, 2.25); pole(m, (s * 1.1, 0.3, -a), (s * 1.1, H - 0.4, -b), 0.07, c, c2, 5); pole(m, (s * 1.08, H - 0.4, -a), (s * 1.08, 0.3, -b), 0.07, c, c2, 5)
    deck(m, D, H, c, c2, 30)
    if f: m.log((-1.15, H - 0.3, 0.02), (1.15, H - 0.3, 0.02), 0.12, c, c2, sd=8, seg=8); m.plank((-1.0, 0.4, 0.04), (1.0, H - 0.5, 0.04), 0.18, 0.07, c, c2, 11, (0, 0, 1)); m.plank((1.0, 0.4, 0.0), (-1.0, H - 0.5, 0.0), 0.18, 0.07, c, c2, 12, (0, 0, 1)); banner(m, H - 0.45, 0.14, 1.7)
def r0(m, D, f):
    core(m, D, H - 0.1, ST2); walls(m, D, H - 0.28, ST, ST2, 0.85, 0.6, 3, f, chip=0.05); slab(m, D, H, 0.28, 0x9a988e, ST2, 2.38, 6, 0.05 if f else 0)
    for s in (-1, 1): m.moss(cube(0.3, 0.3, D * 0.7, 0.05, cell=4).at(s * 1.05, H - 0.2, -D / 2), thick=0.07, noise=0.6, up=0.4, sd=5 + s, tris=70); m.grass(s * 1.15, -D / 2, 5, 0.35, 0.4, sd=s + 4)
    if f: banner(m, H - 0.4, 0.06, 1.8); m.add(rock(0.4, 0.3, 0.3, 5, 8, 2).at(0.95, 0.12, 0.2), ST, ST2, wear=0.9)

P = [p0, p1, p2, p3, p4, p5, p6, p7, p8]; V = [v0, v1, v2, v3, v4, v5, v6, v7, v8]
LAND = [0]
def slab(m, D, y, t, c, c2, w=2.36, sd=0, front=0.0, **k):   # V41: what was a flat slab is the land's own roof
    from roof41 import roof
    if y > 2.9: roof(m, D, y, LAND[0], w, sd, front, None, t)
    else: roof(m, D, y, LAND[0], w, sd, front, None, min(t, 0.2))
def put(key, fn, *a, **k):
    def go(m): LAND[0] = int(key.split(':')[1]) if ':' in key else int(key[2]); fn(m, *a, **k)
    model(key)(go)
for i in range(9):
    for f, D in ((True, 1.5), (False, 3.0)): e = 'f' if f else 'm'; put(f'bk{i}p{e}', P[i], D, f); put(f'bk{i}v{e}', V[i], D, f); put(f'bk{i}s{e}', P[i], D, f, 1.5)
for f, D in ((True, 1.5), (False, 3.0)): e = 'f' if f else 'm'; put('bk0t' + e, t0, D, f); put('bk1t' + e, t0, D, f, 0x7a6040, 0x463520); put('bk0r' + e, r0, D, f)

RAMP = [(WD, WD2, ST, ST2), (0x8a7048, 0x4e3c26, 0x6a5238, 0x40301f), (0xb0a0b0, CS2, CS, CS2), (0x9a88a8, RS2, RS, RS2), (0x7a6c70, BS2, BS, BS2), (0x6e647c, BSN2, BSN, BSN2), (0xe4eefa, 0xa8c4de, FW, FW2), (SA, MB2, MB_, MB2), (0xb0b2c4, GS2, GS, GS2)]
def ramp(m, th):   # 6 m long, 0 to 3.3 m: a clear run-up with gold kerbs
    c, c2, w, w2 = RAMP[th]; n = 10; k = H / 6; an = math.atan(k); L = math.hypot(6, H)
    for i in range(n): u = (i + 0.5) / n; m.add(tile(2.16, L / n * 0.975, 0.1, 0.03).rot(-PI / 2 + an).at(0, u * H - 0.09, -u * 6 + 0.04), mix(c, c2, 0.3 * (i & 1)), c2, gr=0.35, f=(1.5, 8, 9), wear=0.9); m.P[-1]['mn'] = 0.78
    for s in (-1, 1):
        for i in range(6):   # stepped side wall, one stone per metre
            h0, h1 = i * k, (i + 1) * k; V = [(0, 0, -i), (0, 0, -i - 1), (0, h1, -i - 1), (0, h0, -i)]; g = Geo([(x + s * 1.02, y, z) for x, y, z in V], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)]); m.add(g, w, w2, gr=0.4, wear=0)
            for r in range(int(h1 / 0.55)): yy = 0.28 + r * 0.55; yy + 0.25 < h0 + 0.3 and m.add(side(tile(0.95, 0.52, 0.09, 0.04), s).at(s * 1.0, yy, -i - 0.5), mix(w, w2, 0.4 * ((i + r) % 2)), w2, wear=0.9)
        m.add(tube([(s * 1.12, 0.07, 0.02), (s * 1.12, H + 0.06, -5.98)], 0.09, 6), GD, GD2, spec=0.5, wear=0.8)
    for i in range(3): u = 0.2 + i * 0.3; m.add(prism([(0, 0.3), (-0.3, 0.02), (-0.3, -0.12), (0, 0.14), (0.3, -0.12), (0.3, 0.02)], 0.05, 0).rot(-PI / 2 + an).at(0, u * H + 0.05, -u * 6), GD, GD2, spec=0.5)
for i in range(9): put(f'ramp:{i}', ramp, i)
