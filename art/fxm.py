"""what erupts from the vents, the gate before a land's boss, the hero's landing ring: models that move"""
from deco import *
from land5 import PU
MODELS = {}; model = reg(MODELS)

def jet(m, H, r, c, c2, c3, sd=0, n=3, lit=0, head=0.7, down=False):
    """a rising column of melt / water / sand: twisted strands round a bright core, a breaking crown, drops thrown off"""
    q = rs(sd); f = lambda V, N=None: mix(mix(c2, c, np.clip(0.5 + 0.65 * np.sin(np.arctan2(V[:, 2], V[:, 0]) * 2 + V[:, 1] * 2.6 + sd), 0, 1)[:, None]), c3, (np.clip(np.hypot(V[:, 0], V[:, 2]) / r, 0, 1) < 0.42)[:, None] * 0.8)
    R = [r * 1.25, r * 0.8, r * 0.66, r * 0.7, r * 0.86, r * 1.05]; m.glow(tube(spline([(0, 0, 0), (0.05, H * 0.2, 0.03), (-0.05, H * 0.42, 0), (0.05, H * 0.65, -0.04), (0, H * 0.84, 0), (0, H, 0)], 4), R, 12, prof=lambda t, A: 1 + 0.16 * np.sin(A * 3 + t * 14) + 0.08 * np.sin(A * 7 - t * 25)), c, c2, lit, fn=f)
    for i in range(n): a0 = i / n * 6.283; m.glow(tube([(r * 1.02 * math.cos(a0 + t * 5.4), t * H * 0.98, r * 1.02 * math.sin(a0 + t * 5.4)) for t in np.linspace(0, 1, 18)], [0.02, 0.11, 0.09, 0.12, 0.05], 6), c3, c, lit)
    if down: return
    m.glow(remesh([sphere(head * (0.6 + 0.12 * (i % 2)), 2).at(head * 0.5 * math.cos(i * 1.26), H + 0.12 * (i % 3), head * 0.5 * math.sin(i * 1.26)) for i in range(5)] + [sphere(head * 0.7, 2).at(0, H + 0.3, 0)], 0.11, 3, 360), c, c2, lit, fn=lambda V, N=None: mix(c2, c3, np.clip((V[:, 1] - H + 0.5) / 1.2, 0, 1)[:, None]))
    for i in range(9): a = i * 0.7; k = q.uniform(0.8, 1.5); h = H + q.uniform(-0.7, 0.5); m.glow(tube([(head * k * 0.55 * math.cos(a), h, head * k * 0.55 * math.sin(a)), (head * k * math.cos(a), h + 0.28, head * k * math.sin(a)), (head * k * 1.3 * math.cos(a), h + 0.02, head * k * 1.3 * math.sin(a))], [0.09, 0.07, 0.012], 5), c, c2, lit)
@model('kd_ventC', ground=False)
def _(m): jet(m, 4.6, 0.46, 0xffa838, 0xc8280a, 0xfff0a0, 1)
@model('er_dripC', ground=False)
def _(m): jet(m, 9.0, 0.36, 0xb068f0, 0x4a1a80, 0xf0d8ff, 2, down=True); m.glow(lathe([(0.02, 0.18), (0.5, 0.2), (0.95, 0.1), (1.05, 0.02), (0.02, 0.02)], 18, lambda A, y: 1 + 0.12 * np.sin(A * 5)), 0xb068f0, 0x5a2498, fn=lambda V, N=None: mix(0xd8a8ff, 0x4a1a80, np.clip(np.hypot(V[:, 0], V[:, 2]) / 1.0, 0, 1)[:, None]))
@model('ak_crackC', ground=False)
def _(m):
    jet(m, 4.4, 0.42, 0x9ad8f8, 0x3a7ab8, 0xf4fcff, 3, head=0.6)
    for i in range(7): a = i * 0.9; m.add(crystal(1.3 + 0.5 * (i % 3), 0.15, 5, i, 0.5, 0.01).rot(0.35 * math.sin(a), 0, -0.35 * math.cos(a)).at(0.6 * math.cos(a), -0.1, 0.6 * math.sin(a)), 0xd8f2ff, 0x6aa8d8, spec=0.8, wear=0.9, ang=16)
@model('tk_spoutC', ground=False)
def _(m):   # a dust devil: sand, not light
    f = lambda V, N: mix(0xa87440, 0xf4d090, np.clip(0.5 + 0.6 * np.sin(np.arctan2(V[:, 2], V[:, 0]) * 2 + V[:, 1] * 4.2), 0, 1)[:, None])
    m.add(tube(spline([(0, 0, 0), (0.1, 1.2, 0.05), (-0.08, 2.5, 0), (0.1, 3.7, -0.05), (0, 4.8, 0)], 4), [0.2, 0.34, 0.5, 0.72, 0.9], 14, prof=lambda t, A: 1 + 0.12 * np.sin(A * 3 + t * 16) + 0.06 * np.sin(A * 8 - t * 20)), SD_, fn=f, gr=0.35, wear=0.2, ang=70)
    for i in range(3): a0 = i * 2.09; m.add(tube([((0.3 + 0.75 * t) * math.cos(a0 + t * 8), 0.1 + t * 4.7, (0.3 + 0.75 * t) * math.sin(a0 + t * 8)) for t in np.linspace(0, 1, 24)], [0.03, 0.1, 0.12, 0.03], 5), 0xf4d090, 0xb88048, wear=0.1)
    m.add(torus(0.75, 0.16, 18, 6).rot(PI / 2).rough(0.05, 3, 2).at(0, 0.05, 0), 0xe8c088, 0xa87440, wear=0.2)
@model('yv_springC', ground=False)
def _(m): jet(m, 4.6, 0.4, 0xffd890, 0x6a5ac0, 0xfffbe8, 5, head=0.6); [m.glow(crystal(0.42, 0.1, 4, i, 0.5, 0).rot(0.4 * i, i, 0.3).at(0.85 * math.cos(i * 1.05), 1.0 + i * 0.62, 0.85 * math.sin(i * 1.05)), 0xfff6d0, 0xffc860) for i in range(6)]
SD_ = 0xe8c088

@model('lg:gate', reach=2)
def _(m):   # where the road ends and the land's master waits
    A, B = 0x6a6068, 0x363038
    for s in (-1, 1):
        x = s * 5.75; m.add(block(2.0, 0.8, 2.0, s + 3, 0.1, 0.08, 0.7).at(x, 0.36, 0), A, B, gr=0.4, wear=1.0); y = 0.75
        for k in range(5): w = 1.35 - 0.05 * k; m.add(block(w, 1.05, w, k * 3 + s + 7, 0.09, 0.09, 0.5).rot(0, 0.06 * math.sin(k * 2.1 + s), 0).at(x, y + 0.52, 0), A, B, gr=0.4, wear=1.0); y += 1.06
        m.add(block(1.8, 0.45, 1.8, s + 30, 0.08, 0.07, 0.6).at(x, y + 0.2, 0), A, B, wear=1.0)
        for z in (-1, 1): m.add(tube(spline([(x + s * 0.5, y - 0.6, z * 0.5), (x + s * 1.5, y + 0.4, z * 0.7), (x + s * 1.5, y + 1.8, z * 0.55), (x + s * 0.7, y + 2.8, z * 0.3)], 4), [0.3, 0.26, 0.16, 0.02], 8, prof=lambda t, A: 1 + 0.06 * np.sin(t * 60)), BN, BN2, gr=0.35, wear=0.5)
        m.add(lathe([(0.02, 0), (0.34, 0), (0.62, 0.34), (0.66, 0.44), (0.54, 0.42), (0.02, 0.3)], 12).at(x, y + 0.42, 0), IR, IR2, spec=0.4, wear=0.8); flame(m, x, y + 0.74, 0, 1.7, sd=s + 3, n=5)
        m.add(cloth(1.15, 3.3, 7, 10, 0.08, 0.9, 0.35, s + 5).at(x, y - 0.35, 0.86), 0xb02a24, 0x4a1016, gr=0.3, ang=60, wear=0.2); m.add(tamga(2.1, 0.05).at(x, y - 1.7, 0.98), GD, 0x8a5a1c, spec=0.6); m.log((x - 0.75, y - 0.3, 0.88), (x + 0.75, y - 0.3, 0.88), 0.06, WD, WD2, sd=s + 9, seg=7)
        m.add(chain(line((x - s * 0.7, y - 0.3, 0.2), (s * 1.3, y + 0.75, 0.2), 20, 0.7), 0.26, 0.045, 8, 5), IR, 0x5a3a2c, spec=0.4)
    L = spline([(-5.9, 6.35, 0), (-3.0, 7.2, 0), (0, 7.5, 0), (3.0, 7.2, 0), (5.9, 6.35, 0)], 5); m.add(tube(L, [0.42, 0.38, 0.42, 0.38, 0.42], 9).rough(0.07, 1.6, 4), WD, WD2, gr=0.5, f=(1.2, 6, 6), wear=0.9)
    for i in range(3, len(L) - 3, 3): m.add(torus(0.44, 0.06, 14, 5).rot(0, PI / 2).at(*L[i]), 0xd8c49a, 0x8a7450)
    m.add(skull(2.5, tris=1500).at(0, 5.5, 0.35), BN, BN2, gr=0.35, wear=0.7); [m.glow(sphere(0.2, 2).sc(1, 0.8, 0.5).at(s * 0.41, 6.74, 1.24), 0xff5a2a, 0xffc060, lit=1.2) for s in (-1, 1)]
    for s in (-1, 1): m.add(tube(spline([(s * 0.7, 7.3, 0.3), (s * 2.0, 7.9, 0.3), (s * 2.7, 9.1, 0.3), (s * 2.3, 10.2, 0.4)], 5), [0.36, 0.3, 0.2, 0.02], 9, prof=lambda t, A: 1 + 0.07 * np.sin(t * 70)), 0x6a5648, 0x2e241e, gr=0.4, wear=0.8)
    for i in range(7): x = -3.6 + i * 1.2; h = 0.7 + 0.35 * ((i * 5) % 3); (m.add(rope([(x, 6.9, 0.15), (x, 6.9 - h, 0.15)], 0.025, 4), 0xd8c49a, 0x8a7450), m.add(rock(0.1, 0.22, 0.1, i, 7, 1).at(x, 6.8 - h, 0.15), BN, BN2, wear=0.4)) if abs(x) > 1.3 else None
