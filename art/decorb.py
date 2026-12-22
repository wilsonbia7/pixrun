"""roadside of SAAT KULESİ (limestone, brass, dead clockwork) and KRİSTAL ÇEKİRDEK (night stone, cold crystal)"""
from deco import *
MODELS = {}; model = reg(MODELS)
LS, LS2, SL, SL2 = 0xb8a88c, 0x706254, 0x5a5470, 0x302c44

@model('prop:ckp_wall')
def _(m):
    m.add(block(3.8, 0.36, 0.86, 2, 0.06, 0.04, 0.7).at(0, 0.14, 0), LS, LS2, wear=0.9); top = lambda x: 3.2 - 0.55 * abs(math.sin(x * 2.3 + 0.6)) - 0.9 * max(0, x - 0.6)
    for r in range(8):
        y = 0.32 + r * 0.36; x = -1.8 - (r % 2) * 0.35
        while x < 1.75:
            a, b = max(-1.8, x), min(1.8, x + 0.7); x += 0.7
            if b - a < 0.2 or y + 0.2 > top((a + b) / 2) or (abs((a + b) / 2 + 0.25) < 0.5 and 0.9 < y < 2.3): continue
            m.add(block(b - a - 0.025, 0.335, 0.56, int(a * 40) + r * 31, 0.045, 0.04, 0.35).at((a + b) / 2, y + 0.18, 0), mix(LS, LS2, vn(np.array([[a, y, 1]]), 3)[0] * 0.5), LS2, gr=0.25, wear=0.85)
    m.add(tube([(-0.25 + 0.56 * math.cos(a), 1.75 + 0.62 * math.sin(a), 0.24) for a in np.linspace(0, PI, 9)], 0.09, 6), LS, LS2, wear=0.9); m.add(gear(0.42, 12, 0.1).at(-0.25, 1.5, 0.05), BR, BR2, spec=0.5, wear=0.7)
    stones(m, [(1.5, 0.05, 0.7, 0.3, 0.22, 0.26), (0.9, 0.04, 0.8, 0.2, 0.14, 0.2)], LS, LS2)

@model('prop:ckp_column')
def _(m):
    fl = lambda A, y: 1 - 0.07 * np.abs(np.sin(A * 8)) ** 0.6
    m.add(block(1.7, 0.34, 1.7, 1, 0.06, cell=0.6).at(0, 0.15, 0), LS, LS2, wear=0.9); m.add(lathe([(0.02, 0.3), (0.74, 0.3), (0.78, 0.42), (0.66, 0.52), (0.7, 0.6), (0.56, 0.68), (0.02, 0.68)], 22), LS, LS2, wear=0.8)
    y = 0.66
    for i in range(3): h = 1.35; m.add(lathe([(0.02, 0), (0.54, 0), (0.56, 0.05), (0.545, 0.4), (0.54, 0.9), (0.55, h - 0.05), (0.52, h), (0.02, h)], 32, fl).rot(0, i, 0).at(0.02 * i, y, 0), LS, LS2, gr=0.26, wear=0.8); y += h
    m.add(torus(0.58, 0.07, 22, 6).rot(PI / 2).at(0, 2.02, 0), BR, BR2, spec=0.5); m.add(lathe([(0.02, 0), (0.5, 0), (0.62, 0.2), (0.86, 0.42), (0.86, 0.6), (0.02, 0.6)], 20).at(0.04, y, 0), LS, LS2, wear=0.8)
    for i in range(4): a = i / 4 * 6.283 + 0.78; m.add(torus(0.14, 0.05, 12, 5).at(0.04 + 0.68 * math.cos(a), y + 0.36, 0.68 * math.sin(a)), LS, LS2)
    m.add(rock(0.8, 0.22, 0.7, 7, 9, 2).at(0.05, y + 0.66, 0), LS, LS2, wear=0.8); stones(m, [(1.5, 0.12, 0.3, 0.45, 0.36, 0.4), (2.2, 0.06, -0.2, 0.3, 0.22, 0.3), (1.3, 0.04, -0.9, 0.24, 0.16, 0.24)], LS, LS2)

@model('prop:ckp_spire', reach=3)
def _(m):   # a far clock spire: a silhouette with lit windows
    m.add(block(3.6, 11, 3.6, 1, 0.2, 0.12, 2.0).at(0, 5.5, 0), SL, SL2, gr=0.3, wear=0.6); m.add(block(4.2, 0.6, 4.2, 2, 0.14, 0.08, 2.1).at(0, 11.2, 0), LS2, SL2); m.add(block(3.2, 4.4, 3.2, 3, 0.18, 0.1, 1.6).at(0, 13.6, 0), SL, SL2, wear=0.6); m.add(block(3.8, 0.5, 3.8, 4, 0.12, 0.08, 1.9).at(0, 16, 0), LS2, SL2)
    m.add(lathe([(0.02, 16.2), (2.5, 16.2), (1.5, 18.6), (0.75, 21.8), (0.16, 25.0), (0.02, 26)], 8), 0x4a4668, 0x2a2844, wear=0.5, ang=20)
    for s in (-1, 1): m.add(lathe([(0.02, 0), (0.5, 0), (0.5, 3.4), (0.02, 3.4)], 6).at(s * 1.75, 11.4, 1.6), SL, SL2); m.add(lathe([(0.02, 0), (0.62, 0), (0.02, 2.4)], 6).at(s * 1.75, 14.8, 1.6), 0x4a4668, 0x2a2844)
    m.add(torus(1.12, 0.14, 24, 5).at(0, 13.7, 1.66), BR, BR2, spec=0.4); m.glow(lathe([(0.01, 0), (1.05, 0), (1.05, 0.03), (0.01, 0.04)], 24).rot(PI / 2).at(0, 13.7, 1.62), 0xffd890, 0xf0b060, lit=0.8)
    for x, y in ((-0.8, 4), (0.8, 4), (0, 6.6), (-0.8, 9), (0.8, 9)): m.glow(cube(0.34, 0.9, 0.05, 0, 1, 9).at(x, y, 1.83), 0xffc070, lit=0.5)

@model('prop:ckp_lamp')
def _(m):
    m.add(lathe([(0.02, 0), (0.34, 0), (0.36, 0.1), (0.24, 0.2), (0.18, 0.5), (0.1, 0.62), (0.075, 1.6), (0.1, 1.68), (0.07, 1.76), (0.055, 2.9), (0.09, 2.98), (0.02, 3.1)], 12), IR, IR2, spec=0.4, wear=0.6); m.add(torus(0.12, 0.03, 14, 5).rot(PI / 2).at(0, 1.68, 0), BR, BR2, spec=0.6)
    m.add(tube(spline([(0, 2.85, 0), (0.35, 3.3, 0), (0.9, 3.4, 0), (1.22, 3.1, 0)], 4), [0.05, 0.04, 0.03], 6), IR, IR2, spec=0.4); m.add(tube(spline([(0.06, 2.6, 0), (0.4, 2.72, 0), (0.5, 3.05, 0), (0.32, 3.12, 0)], 4), 0.022, 5), BR, BR2, spec=0.6); m.add(gear(0.2, 10, 0.05, 0.07, 4, 0.05).at(0.3, 2.95, 0), BR, BR2, spec=0.6)
    m.add(lathe([(0.02, 3.12), (0.06, 3.08), (0.24, 2.9), (0.25, 2.86), (0.02, 2.87)], 8).at(1.22), IR, IR2, spec=0.4); m.glow(lathe([(0.01, 2.46), (0.1, 2.48), (0.17, 2.66), (0.15, 2.86), (0.01, 2.87)], 10).at(1.22), 0xffcc70, 0xf0983c, lit=0.9); m.add(lathe([(0.02, 2.36), (0.05, 2.4), (0.12, 2.47), (0.02, 2.48)], 8).at(1.22), IR, IR2, spec=0.4)
    for i in range(4): a = i * PI / 2 + 0.4; m.add(tube([(1.22 + 0.11 * math.cos(a), 2.46, 0.11 * math.sin(a)), (1.22 + 0.19 * math.cos(a), 2.66, 0.19 * math.sin(a)), (1.22 + 0.17 * math.cos(a), 2.87, 0.17 * math.sin(a))], 0.012, 4), IR2)

@model('prop:ckp_rubble')
def _(m):
    stones(m, [(0, 0.2, 0, 0.72, 0.5, 0.55), (0.9, 0.1, 0.2, 0.42, 0.34, 0.36), (-0.75, 0.08, 0.3, 0.36, 0.26, 0.32), (0.4, 0.05, 0.65, 0.24, 0.18, 0.2), (1.4, 0.03, -0.2, 0.2, 0.15, 0.2)], LS, LS2)
    m.add(gear(0.62, 14, 0.14).rot(-0.5, 0.4, 0.2).at(0.25, 0.7, 0.2), BR, BR2, spec=0.5, wear=0.8); m.add(block(0.8, 0.34, 0.4, 6, 0.05).rot(0.1, 0.5, 0.4).at(-0.6, 0.42, -0.3), LS, LS2, wear=0.9)

@model('prop:ckp_tower', reach=2.5)
def _(m):   # the great clock tower; its hands are moved by the game (centre 13.8, face at z 1.76)
    m.add(block(4.6, 1.2, 4.2, 1, 0.16, 0.08, 1.1).at(0, 0.5, -0.2), LS, LS2, wear=0.8); m.add(block(3.5, 11, 3.0, 2, 0.14, 0.08, 1.2).at(0, 6.4, 0), 0xa89880, 0x62564e, gr=0.35, f=(1.2, 3, 1.2), wear=0.6)
    for sx in (-1, 1):
        for sz in (-1, 1):
            for k in range(8): m.add(block(0.62, 0.62, 0.62, k * 7 + sx * 3 + sz, 0.05, 0.04, 0.7).at(sx * 1.62, 1.5 + k * 1.32, sz * 1.36), LS, LS2, wear=0.9)
    for y in (4.4, 8.0, 11.7): m.add(block(4.0, 0.34, 3.5, int(y), 0.08, 0.05, 1.3).at(0, y, 0), LS, LS2, wear=0.9)
    m.add(block(3.3, 3.8, 2.8, 5, 0.12, 0.06, 1.2).at(0, 13.75, 0), 0xa89880, 0x62564e, gr=0.35); m.add(torus(1.42, 0.16, 32, 7).at(0, 13.8, 1.5), BR, BR2, spec=0.5); m.glow(lathe([(0.01, 0), (1.34, 0), (1.34, 0.04), (0.01, 0.05)], 30).rot(PI / 2).at(0, 13.8, 1.42), 0xffe0a0, 0xf0c078, lit=0.8)
    for i in range(12): a = i / 12 * 6.283; m.add(cube(0.09, 0.26 if i % 3 else 0.36, 0.05, 0.01, 1, 9).at(0, 1.14, 1.5).rot(0, 0, 0).fn(lambda V, a=a: np.c_[V[:, 0] * math.cos(a) - V[:, 1] * math.sin(a), V[:, 0] * math.sin(a) + V[:, 1] * math.cos(a), V[:, 2]]).at(0, 13.8, 0), 0x3a2a24, wear=0)
    m.add(block(4.1, 0.4, 3.6, 8, 0.1, 0.05, 1.3).at(0, 15.8, 0), LS, LS2, wear=0.9); m.add(lathe([(0.02, 16), (2.7, 16), (2.3, 16.7), (1.2, 18.6), (0.5, 20.9), (0.1, 22.4), (0.02, 22.6)], 8), 0x5a4a6c, 0x322a48, wear=0.6, ang=20, gr=0.3, f=(2, 6, 2)); m.add(sphere(0.2, 2).at(0, 22.4, 0), GD2, 0x7a5020, spec=0.7)
    for x in (-0.95, 0.95): m.add(lathe([(0.02, 0), (0.34, 0), (0.34, 1.5), (0.02, 1.5)], 8).at(x * 1.9, 15.9, 1.4), LS, LS2); m.add(lathe([(0.02, 0), (0.44, 0), (0.02, 1.3)], 8).at(x * 1.9, 17.4, 1.4), 0x5a4a6c, 0x322a48)
    for y in (2.9, 6.3, 9.9): m.glow(prism([(-0.3, 0), (0.3, 0), (0.3, 0.8), (0, 1.15), (-0.3, 0.8)], 0.06, 0).at(0, y - 0.4, 1.51), 0xffb860, 0xe08838, lit=0.7); m.add(tube([(-0.36, y - 0.42, 1.54), (-0.36, y + 0.42, 1.54), (0, y + 0.82, 1.54), (0.36, y + 0.42, 1.54), (0.36, y - 0.42, 1.54)], 0.07, 5), LS, LS2, wear=0.8)
    m.add(gear(0.9, 16, 0.16).at(-1.0, 7.0, 1.56), BR, BR2, spec=0.5, wear=0.7); m.add(gear(0.6, 12, 0.16).at(0.95, 9.9, 1.56), BR, BR2, spec=0.5, wear=0.7)

@model('prop:ckp_gear')
def _(m): m.add(gear(1.55, 18, 0.34, 0.34, 6, 0.22).rot(-0.16, 0.12, 0.1).at(0, 1.5, 0.1), BR, BR2, gr=0.35, spec=0.5, wear=0.85); m.add(gear(0.74, 12, 0.24, 0.2, 4, 0.14).rot(0.5, 0.6, 0).at(1.0, 0.6, 0.85), IR, 0x5a3a28, gr=0.35, spec=0.3, wear=0.8); stones(m, [(-0.9, 0.05, 0.4, 0.4, 0.3, 0.36), (0.3, 0.03, -0.6, 0.5, 0.3, 0.4)], LS, LS2)

@model('prop:ckp_statue')
def _(m):   # the time-keeper: a hooded figure holding an hourglass
    m.add(block(1.3, 0.6, 1.3, 1, 0.07, cell=0.5).at(0, 0.28, 0), LS, LS2, wear=0.9); m.add(block(1.05, 0.18, 1.05, 2, 0.05, cell=0.6).at(0, 0.66, 0), LS, LS2, wear=0.9)
    robe = lathe([(0.02, 0.7), (0.5, 0.7), (0.46, 1.0), (0.36, 1.6), (0.4, 2.1), (0.34, 2.36), (0.15, 2.5), (0.02, 2.52)], 22, lambda A, y: 1 + 0.09 * np.sin(A * 7) * (y < 1.9)); hood = remesh([sphere(0.27, 3).sc(1, 1.12, 1).at(0, 2.66, 0.02), sphere(0.2, 2).sc(1.3, 0.7, 1).at(0, 2.44, 0.02), tube([(0, 2.8, -0.06), (0, 3.04, -0.18)], [0.18, 0.03], 8)], 0.04, 3, 460); hood = cut(hood, sphere(0.17, 2).sc(0.9, 1.15, 1).at(0, 2.62, 0.24))
    m.add(robe, 0xa8a090, 0x6a6258, gr=0.26, wear=0.7); m.add(hood, 0xa8a090, 0x6a6258, gr=0.26, wear=0.7); m.glow(sphere(0.1, 1).sc(1, 1, 0.4).at(0, 2.62, 0.12), 0xffc070, 0xd88838, lit=0.4)
    for s in (-1, 1): m.add(tube(spline([(s * 0.34, 2.24, 0.02), (s * 0.42, 1.9, 0.26), (s * 0.12, 1.78, 0.46)], 4), [0.13, 0.12, 0.07], 8), 0xa8a090, 0x6a6258, wear=0.7)
    for y in (1.6, 1.98): m.add(lathe([(0.01, 0), (0.15, 0), (0.15, 0.05), (0.01, 0.05)], 10).at(0, y, 0.5), BR, BR2, spec=0.6)
    m.glow(lathe([(0.01, 1.65), (0.11, 1.66), (0.1, 1.74), (0.025, 1.815), (0.1, 1.89), (0.11, 1.97), (0.01, 1.98)], 10).at(0, 0, 0.5), 0xffd890, 0xe0a050, lit=0.5)

@model('prop:ckp_arch')
def _(m):
    for s in (-1, 1):
        m.add(block(1.0, 0.4, 1.0, 2 + s, 0.06, cell=0.5).at(0, 0.17, s * 1.75), LS, LS2, wear=0.9); y = 0.36
        for k in range(4): m.add(block(0.72, 0.78, 0.72, k * 5 + s, 0.06, 0.05, 0.4).at(0, y + 0.39, s * 1.75), LS, LS2, wear=0.85); y += 0.79
        m.add(block(0.95, 0.24, 0.95, 9 + s, 0.05, cell=0.5).at(0, y + 0.1, s * 1.75), LS, LS2, wear=0.9)
    for k in range(9):
        a = (k + 0.5) / 9 * PI
        if k == 6: continue
        m.add(block(0.66, 0.6, 0.62, k + 30, 0.05, 0.05, 0.4).rot(-(a - PI / 2), 0, 0).at(0, 3.72 + math.sin(a) * 1.55, math.cos(a) * -1.75), LS, LS2, wear=0.9)
    m.add(tamga(1.1, 0.04).rot(0, PI / 2).at(0.4, 5.25, 0), BR, BR2, spec=0.5); stones(m, [(0.5, 0.04, 0.7, 0.34, 0.26, 0.3), (-0.4, 0.03, -0.5, 0.24, 0.16, 0.24)], LS, LS2)

@model('prop:ckp_bell')
def _(m):   # the fallen bell, half sunk
    P = [(0.02, 0), (1.02, 0), (1.1, 0.08), (0.98, 0.22), (0.84, 0.6), (0.72, 1.1), (0.62, 1.5), (0.42, 1.74), (0.02, 1.8)]; m.add(lathe(P, 26).rot(0.5, 0.3, 0.42).at(0.1, -0.05, 0.2), BR, BR2, gr=0.4, f=(3, 3, 3), spec=0.55, wear=0.8)
    for y, r in ((0.3, 0.97), (1.2, 0.72)): m.add(torus(r, 0.035, 26, 5).rot(PI / 2).at(0, y, 0).rot(0.5, 0.3, 0.42).at(0.1, -0.05, 0.2), GD2, 0x7a5020, spec=0.6)
    m.add(torus(0.18, 0.06, 12, 6).at(0, 1.92, 0).rot(0.5, 0.3, 0.42).at(0.1, -0.05, 0.2), IR, IR2, spec=0.4); stones(m, [(-1.1, 0.06, 0.6, 0.46, 0.3, 0.4), (0.9, 0.05, 1.0, 0.34, 0.24, 0.3), (1.2, 0.06, -0.4, 0.4, 0.3, 0.36)], LS, LS2); m.log((-1.6, 0.1, -0.8), (1.0, 0.3, -0.9), 0.13, WD, WD2, sd=2, seg=9)

# ---- crystal ----
NS, NS2 = 0x544a78, 0x2a2446
CY = [(0x3a78a8, 0xc8f0ff), (0x7a4aa8, 0xf0c8ff), (0x9a7038, 0xffe8b0)]
def shard(m, x, y, z, h, r, a=0, b=0, k=0, sd=0, sides=6):
    lo, hi = CY[k]; g = crystal(h, r, sides, sd, 0.32); m.add(g.rot(b, sd * 0.7, a).at(x, y, z), hi, spec=0.8, wear=0.8, gr=0.12, ang=16, fn=lambda V, N, y=y: mix(lo, hi, np.clip((V[:, 1] - y) / h, 0, 1)[:, None] ** 1.3))
    m.glow(crystal(h * 0.62, r * 0.3, 5, sd, 0.5, 0).rot(b, 0, a).at(x + r * 0.55, y + h * 0.1, z + r * 0.62), hi, lo, lit=0.35)

def cluster(m, L, k, st=None):
    for i, (x, z, h, r, a, b) in enumerate(L): shard(m, x, 0, z, h, r, a, b, k if np.ndim(k) == 0 else k[i % len(k)], i + 3)
    if st: stones(m, st, NS, NS2, sub=1)

@model('prop:crystalB')
def _(m): cluster(m, [(0, 0, 3.1, 0.5, 0.05, 0), (0.7, 0.3, 2.1, 0.36, -0.35, 0.1), (-0.65, 0.2, 1.8, 0.34, 0.42, -0.05), (0.15, 0.75, 1.3, 0.26, -0.05, 0.5), (-0.2, -0.6, 1.5, 0.28, 0.1, -0.4), (1.0, -0.2, 1.0, 0.2, -0.6, -0.1)], 1, [(0, 0.02, 0.2, 1.2, 0.32, 1.0)])
@model('prop:neb_crystal_cyan')
def _(m): cluster(m, [(0, 0, 1.45, 0.24, 0.05, 0), (0.32, 0.12, 0.95, 0.17, -0.4, 0.1), (-0.3, 0.1, 0.8, 0.16, 0.4, 0), (0.05, 0.34, 0.6, 0.13, 0, 0.5)], 0, [(0, 0, 0.1, 0.6, 0.18, 0.5)])
@model('prop:neb_crystal_amber')
def _(m): cluster(m, [(0, 0, 1.15, 0.24, -0.1, 0), (0.34, 0.1, 0.8, 0.18, -0.5, 0), (-0.32, 0.12, 0.9, 0.16, 0.35, 0.1), (0, -0.3, 0.6, 0.13, 0, -0.4)], 2, [(0, 0, 0.05, 0.6, 0.18, 0.5)])
@model('prop:neb_core_crystal')
def _(m): cluster(m, [(0, 0, 1.75, 0.3, 0, 0), (0.3, 0.2, 0.9, 0.16, -0.3, 0.3), (-0.34, 0.1, 1.0, 0.18, 0.36, 0.1), (0.1, -0.35, 0.8, 0.15, -0.1, -0.4)], [0, 1, 0, 1], [(0, 0, 0, 0.62, 0.2, 0.62)])
@model('prop:neb_starstone')
def _(m): stones(m, [(0, 0.12, 0, 0.6, 0.45, 0.5), (0.5, 0.05, 0.3, 0.26, 0.2, 0.24)], NS, NS2); [shard(m, x, y, z, h, 0.07, a, b, 0, i) for i, (x, y, z, h, a, b) in enumerate(((0.1, 0.36, 0.2, 0.32, -0.2, 0.4), (-0.24, 0.3, 0.14, 0.26, 0.5, 0.3), (0.3, 0.26, -0.1, 0.24, -0.7, 0)))]
@model('prop:neb_vein')
def _(m):
    g = rock(1.0, 0.42, 0.86, 9, 11, 2).at(0.05, 0.06, 0).floor(-0.2); m.add(g, NS, NS2, wear=0.8)
    for i in range(4): P = spline([(-0.7 + i * 0.4, 0.3, -0.5), (-0.5 + i * 0.36, 0.5, -0.1), (-0.6 + i * 0.42, 0.42, 0.35), (-0.4 + i * 0.36, 0.1, 0.72)], 3); m.glow(tube(P, [0.03, 0.035, 0.015], 5), 0x9ad8ff, 0x5a8ad0, lit=0.4)

def canopy(m, H, sd, k, limbs):
    P = trunk(m, [(0, -0.2, 0), (0.25, H * 0.35, 0.1), (-0.1, H * 0.62, 0), (0.3, H * 0.85, 0)], [0.44, 0.3, 0.2, 0.08], 0x5a5078, 0x2a2442, 9, sd, 4, 6, spread=2.2, bark=0.14); lo, hi = CY[k]
    for i, (u, a, l, h) in enumerate(limbs):
        b = P[min(len(P) - 1, int(u * (len(P) - 1)))]; d = np.array([math.cos(a), 0, math.sin(a)]); e = b + d * l + UP * h; m.add(tube(spline([b, b + d * l * 0.5 + UP * h * 0.75, e], 3), [0.17, 0.1, 0.03], 6), 0x5a5078, 0x2a2442, gr=0.35, wear=0.6)
        crown(m, e + UP * 0.25, (1.45, 0.75, 1.45), mix(0x6a5aa8, hi, 0.25), mix(0x241c44, lo, 0.2), sd * 9 + i, 56, 0.55, 2, 0.6, 0.25)
        for q in range(4): t = q * 1.57 + i; X = e + np.array([math.cos(t) * 0.8, -0.35, math.sin(t) * 0.8]); L = 0.4 + 0.3 * ((q * 7 + i) % 3) / 2; m.add(tube([X + UP * 0.3, X - UP * L], 0.01, 4, False), 0x6a5a90, wear=0); m.glow(crystal(0.24, 0.05, 5, q, bev=0).rot(PI).at(*(X - UP * L)), hi, lo, lit=0.3)
@model('prop:neb_canopy1', reach=2)
def _(m): canopy(m, 7.0, 1, 0, [(0.6, 0.2, 1.9, 1.4), (0.72, 2.4, 1.7, 1.2), (0.85, 4.3, 1.6, 0.9), (1.0, 1.2, 0.4, 0.8)])
@model('prop:neb_canopy2', reach=2)
def _(m): canopy(m, 8.0, 2, 1, [(0.55, 0.9, 2.0, 1.5), (0.7, 3.0, 2.0, 1.2), (0.82, 5.2, 1.8, 1.0), (1.0, 2.2, 0.5, 0.9)])
@model('prop:neb_canopy3', reach=2)
def _(m): canopy(m, 9.2, 3, 0, [(0.5, 0.0, 2.6, 1.6), (0.66, 2.2, 2.0, 1.5), (0.8, 4.0, 1.9, 1.2), (1.0, 0.6, 0.6, 1.0)])

def float_rock(m, W, H, sd, sub=2, grass=True):
    g = rock(W, H, W, sd, 13, sub, 0.05); g.V[:, 1] = np.where(g.V[:, 1] > 0, g.V[:, 1] * 0.28, g.V[:, 1]); k = np.clip(-g.V[:, 1] / H, 0, 1); g.V[:, 0] *= 1 - 0.62 * k; g.V[:, 2] *= 1 - 0.62 * k; m.add(g, NS, NS2, gr=0.35, f=(1.4, 2.6, 1.4), wear=0.8); m.add(capof(g, 0.1, 0.5, sd, 0.95, 1.0, 160), 0x5a6a8a, 0x3a3a62, gr=0.35, wear=0.1); return g
@model('prop:neb_island', ground=False, reach=2.5)
def _(m):
    float_rock(m, 3.5, 5.6, 4, 2); P = trunk(m, [(0.4, 0.5, 0), (0.7, 1.8, 0), (0.4, 3.0, 0)], [0.26, 0.18, 0.08], 0x5a5078, 0x2a2442, 8, 3, 3, 4); crown(m, (0.4, 3.5, 0), (1.6, 0.95, 1.6), 0x8a78c0, 0x2c2450, 3, 50, 0.5, 2)
    for i, (x, z, h, k) in enumerate(((-1.6, 0.6, 1.9, 0), (-1.1, 1.0, 1.2, 0), (-2.0, -0.2, 1.1, 1), (1.7, 1.2, 1.0, 1))): shard(m, x, 0.5, z, h, 0.24, 0.1 * (i - 1), 0.1, k, i)
    for i in range(5): a = i * 1.257; m.glow(crystal(0.9, 0.12, 5, i, bev=0).rot(PI).at(1.0 * math.cos(a), -2.6 - 0.5 * (i % 2), 1.0 * math.sin(a)), 0x9ad8ff, 0x4a7ac0, lit=0.4)
    m.add(tube(spline([(2.4, 0.5, 1.5), (2.9, 0.3, 1.8), (3.0, -1.4, 1.8), (2.9, -3.0, 1.7)], 4), [0.09, 0.05, 0.01], 5), 0x5a6a8a, 0x3a3a62, wear=0.1)
@model('prop:neb_float_ore', ground=False)
def _(m): m.add(rock(0.72, 0.66, 0.66, 5, 12, 2), NS, NS2, wear=0.9); [shard(m, *(np.array(p) * 0.42), 0.55, 0.11, a, b, k, i) for i, (p, a, b, k) in enumerate((((0.6, 0.9, 0.3), -0.5, 0.2, 0), ((-0.7, 0.8, 0.4), 0.6, 0.3, 0), ((0.1, 0.9, 0.9), 0, 0.8, 1)))]
@model('prop:neb_float_relic', ground=False)
def _(m):   # a broken ring of an older sky-gate turns in the air
    for i in range(7): a = i / 9 * 6.283; m.add(block(0.62, 0.5, 0.5, i, 0.06, 0.05, 0.3).rot(0, 0, 0).at(0, 1.1, 0).fn(lambda V, a=a: np.c_[V[:, 0] * math.cos(a) - V[:, 1] * math.sin(a), V[:, 0] * math.sin(a) + V[:, 1] * math.cos(a), V[:, 2]]), 0x7a70a0, 0x40385e, wear=0.9)
    for i in range(0, 7, 2): a = i / 9 * 6.283; m.glow(tamga(0.6, 0.022).at(0, 1.1, 0.27).fn(lambda V, a=a: np.c_[V[:, 0] * math.cos(a) - V[:, 1] * math.sin(a), V[:, 0] * math.sin(a) + V[:, 1] * math.cos(a), V[:, 2]]), 0xc8e8ff, lit=0.3)
    shard(m, 0, -0.75, 0, 1.4, 0.26, 0, 0, 1, 4, 6); m.add(rock(0.3, 0.26, 0.26, 3, 8, 1).at(0.9, -0.9, 0.2), NS, NS2); m.add(rock(0.2, 0.2, 0.2, 5, 8, 1).at(0.4, -1.4, -0.1), NS, NS2)
@model('prop:neb_ruins')
def _(m):
    bricks(m, 3.4, 2.6, 0.5, 0x7a70a0, 0x40385e, 0.68, 0.36, lambda x: 2.5 - 0.5 * abs(x + 0.4) - 0.5 * math.sin(x * 5), 5)
    for x, h in ((-1.8, 4.4), (2.0, 3.0)): m.add(block(0.8, 0.34, 0.8, int(h), 0.05, cell=0.4).at(x, 0.15, 0.3), 0x7a70a0, 0x40385e, wear=0.9); m.add(lathe([(0.02, 0.3), (0.32, 0.3), (0.28, h * 0.6), (0.27, h - 0.2), (0.4, h), (0.02, h)], 12, lambda A, y: 1 - 0.07 * np.abs(np.sin(A * 3))), 0x7a70a0, 0x40385e, wear=0.8).P[-1]['g'].at(x, 0, 0.3)
    shard(m, -1.8, 4.35, 0.3, 0.55, 0.16, 0, 0, 0, 2); [shard(m, x, 0, 0.9, h, 0.18, a, 0.2, 0, i) for i, (x, h, a) in enumerate(((0.4, 1.0, -0.2), (0.75, 0.7, -0.5), (0.05, 0.6, 0.4)))]; m.glow(tamga(1.3, 0.04).at(-0.5, 1.4, 0.28), 0xc8e8ff, 0x7aa8e0, lit=0.4)
@model('prop:neb_lamp')
def _(m):
    m.add(lathe([(0.02, 0), (0.34, 0), (0.3, 0.2), (0.16, 0.34), (0.1, 1.0), (0.085, 3.4), (0.02, 3.5)], 8), 0x7a70a0, 0x40385e, wear=0.8); m.add(tube(spline([(0, 3.3, 0), (0.1, 4.2, 0), (0.75, 4.65, 0), (1.3, 4.3, 0)], 4), [0.08, 0.06, 0.03], 6), 0x7a70a0, 0x40385e, wear=0.7); m.add(chain([(1.28, 4.3, 0), (1.28, 3.95, 0)], 0.1, 0.014, 7, 4), IR, IR2, spec=0.4)
    m.glow(crystal(0.62, 0.17, 6, 2, 0.4, 0.02).rot(PI).at(1.28, 3.95, 0), 0xe0f4ff, 0x7ab8f0, lit=0.9); m.add(torus(0.2, 0.025, 14, 5).rot(PI / 2).at(1.28, 3.7, 0), BR, BR2, spec=0.6)
    for y in (1.1, 2.3): m.add(torus(0.12, 0.03, 12, 5).rot(PI / 2).at(0, y, 0), BR, BR2, spec=0.6)
@model('prop:neb_palm1')
def _(m):
    P = trunk(m, [(0, -0.1, 0), (0.4, 2.0, 0), (1.2, 4.0, 0), (2.2, 5.4, 0)], [0.24, 0.16, 0.13, 0.14], 0x5a5078, 0x2a2442, 8, 3, 4, 4, bark=0.08); t = P[-1]
    for i in range(9):
        a = i / 9 * 6.283; d = np.array([math.cos(a), 0, math.sin(a)]); e = np.array([-d[2], 0, d[0]]); L = 2.2; V, F = [], []
        for k in range(7): u = k / 6; p = t + d * L * u + UP * (0.9 * math.sin(u * 2.3) - 1.2 * u * u); w = 0.3 * math.sin(PI * min(1, u * 0.92 + 0.08)) + 0.01; V += [p - e * w - UP * w * 0.5, p, p + e * w - UP * w * 0.5]
        for k in range(6):
            o = k * 3
            for A in ([o, o + 1, o + 4, o + 3], [o + 1, o + 2, o + 5, o + 4]): F += [A, A[::-1]]
        m.add(Geo(V, F), 0x7a78c8, fn=lambda V, N, t=t: mix(0x38306a, 0xa8a8f0, np.clip(np.linalg.norm(V - t, axis=1) / 2.4, 0, 1)[:, None]), gr=0.3, wear=0, ang=30)
    for i in range(4): a = i * 1.57; m.glow(sphere(0.11, 1).at(t[0] + 0.2 * math.cos(a), t[1] - 0.2, t[2] + 0.2 * math.sin(a)), 0xd0f0ff, 0x7ab0e8, lit=0.4)
@model('prop:neb_berry')
def _(m): crown(m, (0, 0.35, 0), (0.7, 0.45, 0.65), 0x7a70b8, 0x282048, 2, 60, 0.3, 1); q = rs(2); [m.glow(sphere(0.06, 1).at(*(np.array([math.cos(a) * 0.62 * math.cos(b), 0.38 + 0.4 * math.sin(b), math.sin(a) * 0.62 * math.cos(b)]))), 0xf0b8ff, 0xb070e0, lit=0.25) for a, b in zip(q.uniform(0, 6.3, 11), q.uniform(0.1, 1.3, 11))]
@model('prop:neb_tendril')
def _(m):
    q = rs(5)
    for i in range(7): a = i / 7 * 6.283; h = q.uniform(0.9, 1.6); d = np.array([math.cos(a), 0, math.sin(a)]); P = spline([d * 0.06, d * 0.16 + UP * h * 0.55, d * 0.34 + UP * h * 0.95, d * 0.5 + UP * h * 0.86], 3); m.add(tube(P, [0.045, 0.03, 0.012], 5), 0x6a60a0, 0x322a58, wear=0.2); m.glow(sphere(0.055, 1).at(*P[-1]), 0xb8e8ff, 0x7a9ae8, lit=0.3)
    m.grass(0, 0, 14, 0.4, 0.3, 0x3a3470, 0x7a80c0, 3)
@model('prop:neb_totem')
def _(m):
    m.add(block(1.0, 0.3, 1.0, 1, 0.06, cell=0.5).at(0, 0.13, 0), 0x7a70a0, 0x40385e, wear=0.9); y = 0.28
    for i in range(4): m.add(block(0.72 - 0.07 * i, 0.7, 0.72 - 0.07 * i, i + 5, 0.08, 0.05, 0.3).rot(0, 0.2 * (i % 2), 0).at(0, y + 0.35, 0), 0x7a70a0, 0x40385e, wear=0.9); m.glow(tamga(0.95 - 0.1 * i, 0.03).at(0, y + 0.35, 0.375 - 0.035 * i), 0xc8e8ff, 0x7aa8e0, lit=0.4) if i % 2 == 0 else m.add(torus(0.46 - 0.03 * i, 0.035, 16, 5).rot(PI / 2).at(0, y + 0.06, 0), BR, BR2, spec=0.6); y += 0.7
    shard(m, 0, y - 0.05, 0, 0.6, 0.17, 0, 0, 1, 3)
@model('prop:neb_arch', reach=2)
def _(m):
    for s in (-1, 1): cl = spline([(s * 7.0, -0.2, 0), (s * 6.9, 4.5, 0.1), (s * 5.4, 8.6, 0), (s * 2.6, 11.5, 0), (0, 12.4, 0)], 4); m.add(tube(cl, [1.05, 0.7, 0.55, 0.5, 0.6], 9).rough(0.16, 1.1, 3 + s), NS, NS2, gr=0.35, wear=0.8); [shard(m, *cl[k], h, 0.22, -s * a, 0.2, j % 2, k) for j, (k, h, a) in enumerate(((3, 1.2, 0.9), (6, 1.5, 0.6), (9, 1.3, 0.3), (12, 1.7, 0.1)))]
    for i in range(7): x = -3 + i; m.glow(crystal(0.7 + 0.4 * (i % 3), 0.1, 5, i, bev=0).rot(PI).at(x, 11.6 - abs(x) * 0.42, 0), 0xb8e0ff, 0x5a8ad8, lit=0.4)
@model('prop:neb_column1')
def _(m): m.add(block(1.1, 0.3, 1.1, 1, 0.05, cell=0.5).at(0, 0.13, 0), 0x7a70a0, 0x40385e, wear=0.9); m.add(lathe([(0.02, 0.28), (0.44, 0.28), (0.38, 0.45), (0.36, 1.6), (0.34, 3.3), (0.46, 3.55), (0.46, 3.7), (0.02, 3.7)], 20, lambda A, y: 1 - 0.07 * np.abs(np.sin(A * 5))), 0x7a70a0, 0x40385e, wear=0.8); m.glow(torus(0.38, 0.025, 20, 4).rot(PI / 2).at(0, 1.3, 0), 0xc8e8ff, 0x7aa8e0, lit=0.4); shard(m, 0, 3.66, 0, 0.42, 0.14, 0, 0, 0, 2)
@model('prop:neb_column2')
def _(m): m.add(block(1.1, 0.3, 1.1, 2, 0.05, cell=0.5).at(0, 0.13, 0), 0x7a70a0, 0x40385e, wear=0.9); m.add(lathe([(0.02, 0.28), (0.44, 0.28), (0.38, 0.45), (0.36, 1.2), (0.33, 1.8), (0.02, 1.9)], 20, lambda A, y: 1 - 0.07 * np.abs(np.sin(A * 5))), 0x7a70a0, 0x40385e, wear=0.8); m.add(rock(0.36, 0.2, 0.34, 4, 8, 2).at(0, 1.86, 0), 0x7a70a0, 0x40385e, wear=0.9); stones(m, [(0.62, 0.05, 0.35, 0.28, 0.22, 0.26)], 0x7a70a0, 0x40385e); shard(m, -0.35, 0.2, 0.42, 0.7, 0.13, 0.3, 0.2, 0, 2)
@model('prop:neb_beacon')
def _(m): m.add(lathe([(0.02, 0), (0.32, 0), (0.28, 0.16), (0.14, 0.3), (0.1, 0.8), (0.08, 1.9), (0.18, 2.05), (0.02, 2.06)], 8), 0x7a70a0, 0x40385e, wear=0.8); [m.add(tube([(0.12 * math.cos(a), 2.0, 0.12 * math.sin(a)), (0.2 * math.cos(a), 2.22, 0.2 * math.sin(a)), (0.1 * math.cos(a), 2.46, 0.1 * math.sin(a))], [0.025, 0.012], 5), BR, BR2, spec=0.6) for a in (0.4, 1.97, 3.54, 5.11)]; m.glow(sphere(0.11, 1).at(0, 2.2, 0), 0xe8f6ff, 0xa8d0ff, lit=0.6)
