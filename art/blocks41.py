"""V41: five more bodies for the block, each built of the land's own stuff: a ox cart (k), town wall (w), fallen tower (y), log pile (l), raft (d). Same measure as blocks.py:
f = front cap z 0 .. -1.5, m = middle z 0 .. -3, half width 1.18, top 3.3. Which land has which: BODY41 (also in v41obs.js).   ASSET SLOT (block bodies)"""
from blocks import *
from roof41 import roof, ROOF
MODELS = {}; model = reg(MODELS)
# timber, dark; stone, dark; cargo cloth, dark; goods
STUFF = [(WD, WD2, 0x8f8a7c, 0x55524c, 0x6a8a50, 0x3c5a34, 0xc89a58), (0x7a6444, 0x463822, 0x6e7258, 0x424630, 0x8a8a48, 0x54562c, 0xb89a50), (0x8a5e44, 0x503428, 0x9a90a0, 0x5e5668, 0x7a4a5a, 0x4a2c3a, 0xc08a40), (0x6e5a82, 0x40345a, 0x7a6ca0, 0x463c6c, 0x4a7aa8, 0x2c4a70, 0x7ad0e8),
         (0x5e4a48, 0x34282a, 0x6a5c64, 0x3c3238, 0x8a4a34, 0x54281e, 0xd87a38), (0x54485a, 0x302838, 0x5e566e, 0x362f44, 0x5a3a52, 0x34202f, 0xd8ccb0), (0x7a5c4c, 0x4a362e, 0x8aa8c8, 0x567698, 0x6a7a94, 0x3c4a62, 0xb4d4ea), (0x9a6e46, 0x62422a, 0xba8e60, 0x825638, 0xa04a3c, 0x642a26, 0xe0b05a), (0x625e84, 0x3a3858, 0x7a80a6, 0x4a4e76, 0x4a4a8a, 0x2c2c5a, 0xc4d0f4)]
def ends(f): return [0.72] if f else [0.75, 2.25]
def cart(m, D, f, th):   # tall wicker sides on two solid wheels, bales lashed under a plank roof
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th + 3)
    core(m, D, H - 0.2, mix(c2, 0x120c0e, 0.5), HW - 0.16, 1.0)
    for s in (-1, 1):
        for z in ends(f):
            m.add(lathe([(0.02, -0.1), (0.78, -0.1), (0.84, -0.03), (0.84, 0.06), (0.78, 0.1), (0.62, 0.12), (0.56, 0.07), (0.22, 0.07), (0.18, 0.16), (0.02, 0.16)], 14).rot(0, 0, -s * PI / 2).at(s * 1.05, 0.84, -z), c, c2, wear=0.9); m.add(side(tile(1.5, 0.16, 0.05, 0.02), s).at(s * 1.12, 0.84, -z), c2, c2)
        for i in range(5):
            y = 1.72 + i * 0.29; m.add(tube([(s * (HW - 0.10 + 0.045 * math.cos(z * 5.2 + i * PI)), y, -z) for z in np.linspace(0, D, int(D * 3) + 1)], 0.14, 5, False), mix(c, c2, 0.2 + 0.6 * (i % 2)), c2, gr=0, wear=0.7)
        for z in ([0.1] if f else []) + list(np.arange(0.75, D, 0.75)): pole(m, (s * 1.14, 1.35, -z), (s * 1.14, H - 0.12, -z), 0.07, c2, c2, 5)
        m.add(side(tile(D, 0.26, 0.1, 0.03), s).at(s * 1.06, 1.42, -D / 2), c, c2, wear=0.9)
    roof(m, D, H, th, 2.36, 1, 0.06 if f else 0, 'shingle' if th not in (6,) else None)
    if f:
        for i, (x, y) in enumerate(((-0.62, 1.85), (0.62, 1.85), (0, 1.85), (-0.35, 2.5), (0.4, 2.5))): m.add(sphere(1, 2).sc(0.36, 0.33, 0.2).at(x, y, -0.02), b if i % 2 else g, b2 if i % 2 else c2, wear=0.4)
        m.add(tile(2.2, 0.28, 0.12, 0.03).at(0, 1.42, 0.0), c, c2, wear=0.9); pole(m, (-0.4, 1.3, 0.02), (-0.28, 0.5, 0.2), 0.08, c, c2, 6, True); pole(m, (0.4, 1.3, 0.02), (0.28, 0.5, 0.2), 0.08, c, c2, 6, True); banner(m, H - 0.4, 0.2, 1.5, 0.52)
def wall(m, D, f, th):   # a stretch of town wall that slid into the road: big stones, a slit, rubble at its foot
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th + 9)
    core(m, D, H - 0.1, mix(s2, 0x100c14, 0.5)); walls(m, D, H - 0.3, s1, s2, 0.8, 0.5, th + 11, f); roof(m, D, H, th, 2.38, 2, 0.05 if f else 0, 'paver')
    for s in (-1, 1):
        if not f: m.add(cube(0.1, 0.9, 0.2, 0).at(s * 1.165, 1.75, -1.5), 0x140e18, 0x140e18, wear=0); m.add(side(tile(0.62, 0.18, 0.12, 0.03), s).at(s * 1.13, 2.28, -1.5), s1, s2, wear=1); m.add(side(tile(0.62, 0.18, 0.12, 0.03), s).at(s * 1.13, 1.22, -1.5), s1, s2, wear=1)
        for i in range(2 if f else 3): m.add(rock(0.42, 0.3, 0.36, 20 + i + th, 6, 1).at(s * 1.06, 0.1, -0.3 - i * D / 3), mix(s1, s2, 0.4), s2, wear=0.8)
    if th in (0, 1): [m.moss(cube(0.24, 0.5, D * 0.6, 0.05, cell=4).at(s * 1.08, H - 0.35, -D / 2), thick=0.07, noise=0.7, up=0.3, sd=4 + s, tris=80) for s in (-1, 1)]
    if th == 3: cluster(m, 1.05, -D / 2, 1.0, 40, n=4)
    if th == 4 and not f: [m.glow(cube(0.03, 0.06, 1.1, 0).rot(0.25 * s, 0, 0).at(s * 1.2, 0.8, -1.4), LV, LV2, 0.6) for s in (-1, 1)]
    if f:
        for i in range(4): m.add(block(0.5, 0.34, 0.3, i + th, 0.04, 0.04, 0.3).at(-0.85 + i * 0.56, 0.17, 0.02), mix(s1, s2, q.uniform()), s2, wear=0.9)
        banner(m, H - 0.4, 0.08, 1.7, 0.6)
def tower(m, D, f, th):   # a round tower lying on its side: rings of stone, windows, a floor of the sky inside
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th + 21); R = 1.14; hy = 1.62
    m.add(tube([(0, hy, -z) for z in np.linspace(0, D, 3)], 1.04, 20, False).fn(lambda V: np.stack([V[:, 0], np.clip((V[:, 1] - hy) * 1.52 + hy, 0, H - 0.12), V[:, 2]], 1)), mix(s2, 0x100c14, 0.4), wear=0)
    n = 9; cr = 2 if f else 4
    for j in range(cr):   # courses round the barrel
        zz = -(j + 0.5) * D / cr
        for i in range(n):
            for s in (-1, 1):
                a = -1.25 + (i + (0.5 if j & 1 else 0)) * 2.45 / n; y = hy + math.sin(a) * hy * 1.0; y > 0.05 and y < H - 0.16 and not (not f and j in (1, 2) and i in (4, 5)) and m.add(_side(0.33, D / cr * 0.95, a, s).at(s * math.cos(a) * 1.07, y, zz), mix(s1, s2, q.choice([0, .3, .7, 1])), s2, wear=0.9)
    if not f:
        for s in (-1, 1): m.add(cube(0.12, 0.62, 0.8, 0.02).at(s * 1.08, hy + 0.14, -1.5), 0x140e18, 0x140e18, wear=0); m.add(side(tile(1.1, 0.14, 0.12, 0.03), s).at(s * 1.1, hy + 0.52, -1.5), c, c2, wear=1)
    roof(m, D, H, th, 1.9, 3, 0.03 if f else 0, 'paver')
    if f:
        for i in range(16): a = i / 16 * 2 * PI; x, y = math.cos(a) * 0.94, hy + math.sin(a) * 1.38; m.add(block(0.36, 0.3, 0.3, i + th, 0.04, 0.04, 0.3).rot(0, 0, a + PI / 2).at(x, max(0.16, min(H - 0.2, y)), -0.08), mix(s1, s2, q.uniform()), s2, wear=0.9)
        m.add(cube(1.7, 2.6, 0.05, 0).at(0, hy, -0.5), s2, mix(s2, 0x18101a, .4), wear=0)   # choked with its own stones: nobody runs in there
        for i in range(15): r = q.uniform(0.24, 0.36); m.add(rock(r, r * .8, 0.22, i + 40, 7, 1).at(q.uniform(-0.6, 0.6), 0.25 + (i // 3) * 0.52 + q.uniform(-.08, .08), -0.34), mix(s1, s2, q.uniform(.1, .8)), s2, wear=0.9)
        banner(m, H - 0.42, 0.14, 1.6, 0.56)
def _side(w, d, a, s): return tile(w, d, 0.09, 0.04).rot(-PI / 2).rot(0, 0, -s * (PI / 2 - a) if s > 0 else (PI / 2 - a))
def logs(m, D, f, th):   # a pile of trunks: twelve rings to look at, three rounded backs to run on
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th + 31); r = 0.41
    core(m, D, H - 0.5, mix(c2, 0x100a0a, 0.5), HW - 0.35)
    for j in range(4):
        for i in range(3):
            if not f and i == 1 and j < 3: continue
            x = (i - 1) * 0.77; y = r + j * 0.827; k = mix(c, c2, q.choice([0, .4, .8])); pole(m, (x, y, 0.02 * q.uniform() if f else 0), (x, y, -D), r, k, c2, 10, end=None)
            if f:
                for rr, cc in ((0.40, mix(k, c2, .4)), (0.34, 0xd8ac74), (0.24, 0xb07c4c), (0.15, 0xe2bc88), (0.07, 0x9a683e)): m.add(lathe([(0.01, 0), (rr, 0)], 10).rot(PI / 2).at(x, y, 0.03 + (0.4 - rr) * 0.04), cc, cc, wear=0, gr=0)
            if j == 3 and th not in (6,):
                for z in np.arange(0.35, D, 0.7): m.add(cube(0.3, 0.03, 0.12, 0).at(x + q.uniform(-.12, .12), y + r - 0.004, -z), mix(c2, 0x201410, .3), c2, wear=0)
    if th == 6:
        for j in range(int(D * 2)): rr = q.uniform(0.22, 0.4); m.add(sphere(1, 2).sc(rr, 0.12, rr).at(q.uniform(-0.8, 0.8), H - 0.04, -q.uniform(0.25, D - 0.25)), mix(0xdce8f4, 0xa8c0dc, q.uniform()), 0x90acd0, wear=0, gr=0)
    else: m.moss(cube(1.8, 0.1, D * 0.6, 0.04, cell=4).at(0, H - 0.09, -D / 2), thick=0.05, noise=0.75, up=0.4, sd=th, tris=90) if th < 2 else None
    for z in ends(f):
        m.add(tube([(-1.19, 0.1, -z), (-1.19, H - 0.36, -z), (-0.78, H + 0.0, -z), (0.78, H + 0.0, -z), (1.19, H - 0.36, -z), (1.19, 0.1, -z)], 0.05, 5, False), 0xb89a68, 0x7a6240, wear=0.4)
        for s in (-1, 1): pole(m, (s * 1.2, -0.05, -z - 0.22), (s * 1.17, H - 0.5, -z - 0.22), 0.08, c, c2, 5)
    if f: banner(m, H - 0.35, 0.1, 1.35, 0.5)
def raft(m, D, f, th):   # a raft hauled up on barrels: cross logs, a deck of planks, nets at its side
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(th + 41)
    core(m, D, H - 0.3, mix(c2, 0x100a0a, 0.55), HW - 0.4)
    bar = [(0.02, -0.5), (0.36, -0.5), (0.45, -0.2), (0.47, 0), (0.45, 0.2), (0.36, 0.5), (0.02, 0.5)]
    for z in ([0.36] if f else [0.75, 2.25]):
        for s in (-1, 1):
            for y in (0.5, 1.55): m.add(lathe(bar, 10).at(s * 0.7, y, -z), mix(c, c2, q.uniform(0, 0.6)), c2, wear=0.7); [m.add(lathe([(0.455, yy), (0.485, yy), (0.485, yy + 0.09), (0.455, yy + 0.09)], 10).at(s * 0.7, y, -z), 0x6a5a5a, 0x3a3034, spec=0.2) for yy in (-0.28, 0.2)]
    for i in range(max(2, round(D / 0.5))): zz = -(i + 0.5) * D / max(2, round(D / 0.5)); pole(m, (-1.18, 2.36, zz), (1.18, 2.36, zz), 0.2, mix(c, c2, q.choice([0, .4, .8])), c2, 7, True)
    for s in (-1, 1):
        m.add(side(tile(D, 0.5, 0.1, 0.03), s).at(s * 1.08, H - 0.42, -D / 2), c, c2, wear=0.9)
        for i in range(int(D / 0.5)): m.add(tube([(s * 1.2, H - 0.3, -0.25 - i * 0.5), (s * 1.21, 2.1 - 0.4 * (i % 2), -0.25 - i * 0.5 - 0.2)], 0.03, 4, False), 0xc0a878, 0x8a7450)
    roof(m, D, H, th, 2.36, 4, 0.05 if f else 0, 'snow' if th == 6 else 'plate' if th == 5 else 'shingle' if th == 1 else None)
    if f:
        m.add(tile(2.3, 0.42, 0.1, 0.03).at(0, H - 0.42, 0.0), c, c2, wear=0.9)
        for s in (-1, 1): m.add(torus(0.24, 0.06, 12, 6).at(s * 0.86, 2.0, 0.12), 0xc0a878, 0x8a7450)
        banner(m, H - 0.5, 0.14, 1.5, 0.52)
BODY41 = {0: 'kwyl', 1: 'dlkw', 2: 'wyk', 3: 'wyd', 4: 'kwy', 5: 'wyd', 6: 'dlkw', 7: 'kwy', 8: 'wyd'}; FN = dict(k=cart, w=wall, y=tower, l=logs, d=raft)
if __name__ != '__main__':
    for th, B in BODY41.items():
        for x in B:
            for f, D in ((True, 1.5), (False, 3.0)): (lambda fn, D, f, th: model(f"bk{th}{x}{'f' if f else 'm'}")(lambda m: fn(m, D, f, th)))(FN[x], D, f, th)
