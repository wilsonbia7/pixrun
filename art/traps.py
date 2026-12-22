"""Moving trap parts. Pivots, sizes and keys are the ones the trap code expects (see TRAP_OBJ in the game)."""
from lib import *
from blocks import tile, side, pole, lgear, wheel
from land3 import cr, cluster, RS, RS2, V1, V2, A1, A2
from land4 import BS, BS2, LV, LV2, RI, RI2, lava, ironpost
from land5 import BSN, BSN2, candle, CD, CD2, PU
from land6 import ice, SN, SN2, FW, FW2, FR, FR2
from land7 import SA, SA2, MB_, MB2, TQ, TQ2, CL, CL2, RG, RG2
from land8 import GS, GS2, FE, FE2, NV, NV2, SV, SV2, SG, SG2
CS, CS2 = 0xc0b6bc, 0x7a7286
MODELS = {}; model = reg(MODELS)
SY = 3.55
def redring(m, pts, r=0.05): m.add(tube(pts, r, 6, False), CRIMSON, CRIMSON_D, gr=0.3)
def circ(R, y, z=0, n=22, ax='y'): return [((math.cos(a) * R, y, math.sin(a) * R) if ax == 'y' else (math.cos(a) * R, math.sin(a) * R, z) if ax == 'z' else (y, math.cos(a) * R, math.sin(a) * R)) for a in np.linspace(0, 2 * PI, n)]

# forest
@model('rollerwheel', ground=False)
def _(m):   # a spiked roller turning in its pit
    m.add(tube(line((-1.05, 0, 0), (1.05, 0, 0), 6), 0.62, 16, prof=lambda t, a: 1 + 0.03 * np.cos(a * 9)), WD, WD2, gr=0.45, f=(1.5, 7, 7), wear=0.9)
    for x in (-0.98, -0.33, 0.33, 0.98): m.add(tube(circ(0.64, x, 0, 20, 'x'), 0.05, 6, False), IR, IR2, spec=0.45, wear=1)
    for i in range(3):
        for k in range(7): a = k / 7 * 2 * PI + i * 0.45; x = -0.66 + i * 0.66; m.add(tube([(x, math.cos(a) * 0.58, math.sin(a) * 0.58), (x, math.cos(a) * 1.07, math.sin(a) * 1.07)], [0.1, 0.004], 5), CRIMSON if k % 7 == 0 else IR, CRIMSON_D if k % 7 == 0 else IR2, spec=0.5, wear=1)
    for s in (-1, 1): m.add(lathe([(0.01, 0), (0.24, 0), (0.2, 0.1), (0.01, 0.12)], 12).rot(0, 0, -PI / 2 * s).at(s * 1.02, 0, 0), IR, IR2, spec=0.45)
@model('stakes', ground=False)
def _(m):
    q = rs(5)
    for i in range(4):
        for k in range(4): x, z = -0.78 + k * 0.52 + 0.08 * (i & 1), -0.8 + i * 0.52; a, b = q.uniform(-0.14, 0.14), q.uniform(-0.14, 0.14); m.log((x, -1.6, z), (x + a, 0.0, z + b), [0.12, 0.09], WD, WD2, sd=i * 4 + k, seg=8); m.add(tube([(x + a, 0.0, z + b), (x + a * 1.2, 0.48, z + b * 1.2)], [0.085, 0.004], 7), 0xe8cc98, 0xa87a4c, wear=0.5); k % 2 == i % 2 and m.add(tube(circ(0.095, 0.02, 0, 9), 0.022, 4, False).at(x + a, 0, z + b), CRIMSON, CRIMSON_D)
@model('pitcover', ground=False)
def _(m):
    q = rs(2)
    for i in range(7): m.add(tube(line((0.0, 0.03, -1.2 + i * 0.4), (1.15, 0.04, -1.2 + i * 0.4 + q.uniform(-0.1, 0.1)), 4), 0.03, 5), WD, WD2)
    for i in range(46): x, z = q.uniform(0, 1.15), q.uniform(-1.2, 1.2); g = Geo([(-0.13, 0, 0), (0, 0.025, -0.075), (0.15, 0, 0), (0, 0.025, 0.075)], [(0, 1, 2), (0, 2, 3)]).rot(q.uniform(-0.2, 0.2), q.uniform(0, 6), q.uniform(-0.2, 0.2)).at(x, 0.06 + 0.03 * q.uniform(), z); m.add(g if g.vnor()[:, 1].mean() > 0 else g.flip(), (0xb0602a, 0x8a4a22, 0xc87a32, 0x7a6a2a)[i % 4], None, ang=70)
def balbal_guard(m, x):
    m.add(remesh([rock(0.34, 0.72, 0.26, 5, 5, 3, 0.02).at(0, 0.66, 0), sphere(0.24, 3).sc(1, 1.15, 0.95).at(0, 1.5, 0), cube(0.1, 0.2, 0.1, 0.03).at(0, 1.47, 0.22), cube(0.36, 0.07, 0.12, 0.02).at(0, 1.6, 0.18), tube([(-0.33, 0.95, 0.08), (-0.1, 0.72, 0.29), (0.12, 0.78, 0.28)], 0.07, 7), tube([(0.33, 0.95, 0.08), (0.1, 0.8, 0.29), (-0.08, 0.92, 0.28)], 0.07, 7)], 0.036, 2, 900).at(x, 0, 0), ST, ST2, gr=0.3, wear=0.9)
    m.add(lathe([(0.27, 0), (0.24, 0.1), (0.12, 0.2), (0.01, 0.3)], 12).at(x, 1.56, 0), BR, BR2, spec=0.5); m.add(cube(0.7, 0.14, 0.56, 0.03).at(x, 0.05, 0), ST, ST2, wear=0.9); m.add(tube(circ(0.3, 0.52, 0, 18), 0.045, 6, False).sc(1.1, 1, 0.9).at(x, 0, 0), CRIMSON, CRIMSON_D)
@model('guards')
def _(m): balbal_guard(m, -1.12); balbal_guard(m, 1.12)
@model('gspear', ground=False)
def _(m):
    m.log((0, -0.4, 0), (0, 2.0, 0), 0.045, WD, WD2, sd=2, seg=7); m.add(tube([(0, 1.95, 0), (0, 2.1, 0), (0, 2.46, 0)], [0.05, 0.13, 0.004], 4).sc(1, 1, 0.45), IR, 0xc8c8d0, spec=0.6, wear=1); m.add(tube([(0, 1.86, 0), (0, 1.98, 0)], 0.065, 7), GD, GD2, spec=0.5); m.add(cloth(0.26, 0.42, 3, 4, 0.04, 2, 0.2, 3).rot(0, 0, 0).at(0.13, 1.88, 0.02), CRIMSON, CRIMSON_D, ang=70)
@model('rolllog', ground=False)
def _(m):
    m.log((0, 0, -1.1), (0, 0, 1.1), 0.44, WD, WD2, 0xe0bc88, 5, 16, 0.08)
    for z in (-0.7, 0.7): m.add(tube(circ(0.46, 0, z, 20, 'z'), 0.035, 6, False), IR, IR2, spec=0.4)
    redring(m, circ(0.47, 0, 0, 20, 'z'), 0.06); m.log((0.3, 0.3, 0.3), (0.5, 0.45, 0.42), 0.07, WD, WD2, sd=3, seg=7)
@model('boarbody', ground=False)
def _(m):
    P = [sphere(0.4, 3).sc(0.95, 0.98, 1.6).at(0, 0.82, -0.2), sphere(0.36, 3).sc(1, 1.12, 1).at(0, 0.92, 0.32), sphere(0.24, 3).sc(0.95, 0.95, 1.3).at(0, 0.8, 0.75), tube([(0, 0.76, 0.85), (0, 0.72, 1.15)], [0.15, 0.115], 12)]
    m.add(remesh(P, 0.042, 2, 1300).rough(0.02, 9), 0x6a4a38, 0x382620, gr=0.5, f=(12, 6, 5), wear=0.5)
    for i in range(12): z = -0.75 + i * 0.11; h = 0.16 + 0.1 * math.sin(i / 11 * PI); m.add(prism([(-0.06, 0), (0.06, 0), (-0.03, h)], 0.05, 0).rot(0, -PI / 2, 0).at(0, 1.17 + 0.08 * math.sin(i / 11 * PI), z), 0x2e2020, 0x1c1414)
    for s in (-1, 1): m.add(tube(spline([(s * 0.11, 0.68, 1.02), (s * 0.22, 0.7, 1.14), (s * 0.2, 0.86, 1.2)], 3), [0.045, 0.035, 0.006], 6), BN, BN2, spec=0.3); m.glow(sphere(0.032, 1).at(s * 0.165, 0.9, 0.93), 0xff7a2a, lit=1); m.add(prism([(-0.09, 0), (0.09, 0), (0.02, 0.2)], 0.05, 0.01).rot(-0.3, 0, -s * 0.5).at(s * 0.17, 1.05, 0.62), 0x4a3228, 0x2a1c18)
    m.add(cube(0.3, 0.08, 0.05).at(0, 0.72, 1.17), 0x2a1c1a, 0x2a1c1a)
@model('boarleg', ground=False)
def _(m): m.add(tube([(0, 0, 0), (0, -0.2, 0.02), (0, -0.38, 0)], [0.11, 0.065, 0.055], 7), 0x4a3228, 0x2a1c18); m.add(tube([(0, -0.38, 0.01), (0, -0.47, 0.03)], [0.06, 0.075], 6), 0x1c1414, 0x1c1414)
@model('axegate')
def _(m):
    X = 4.85
    for s in (-1, 1):
        y = 0.0; m.add(block(1.7, 0.5, 1.5, 3 + s, 0.07).at(s * X, 0.25, 0), ST, ST2, wear=0.9)
        for i in range(6): m.add(block(1.18 - 0.03 * i, 1.16, 1.04 - 0.03 * i, 20 + i + 7 * s, 0.06, 0.05, 0.8).rot(0, 0.05 * (-1) ** i, 0).at(s * X, 1.1 + i * 1.15, 0), ST, ST2, wear=0.9)
        m.add(tamga(2.6, 0.035).at(s * X, 3.4, 0.56), CRIMSON, CRIMSON_D); m.add(cloth(0.8, 1.9, 4, 8, 0.06, 1.5, 0.15, 3 + s).at(s * X, 6.9, 0.62), CRIMSON, CRIMSON_D, ang=70)
        for k in range(3): m.grass(s * (X - 0.7 + 0.7 * k), 0.8, 9, 0.5, 0.25, sd=k)
    m.log((-5.9, 7.45, 0), (5.9, 7.45, 0), 0.36, WD, WD2, 0xe0bc88, 7, 12, 0.07, step=1.4); m.log((-5.6, 7.95, -0.1), (5.6, 7.95, -0.1), 0.2, WD, WD2, sd=8, seg=8, step=2.0)
    for x in (-5.2, -4.4, 4.4, 5.2, -1.6, 0, 1.6): m.add(rope([(x + math.sin(a) * 0.02, 7.65 + math.cos(a) * 0.62, math.sin(a) * 0.44) for a in np.linspace(0, 2 * PI, 14)], 0.07, 6), 0xb89a6a, 0x7a6040)
@model('axe', ground=False)
def _(m):   # hangs from the origin
    m.log((0, 0.1, 0), (0, -3.6, 0), 0.085, WD, WD2, sd=3, seg=9)
    for y in (-0.3, -1.4, -2.5): m.add(tube([(0, y, 0), (0, y - 0.18, 0)], 0.115, 8), IR, IR2, spec=0.4)
    for s in (-1, 1):
        a = np.linspace(-0.95, 0.95, 10); E = [(s * (0.12 + 0.98 * math.cos(t) ** 0.6), -3.75 + 0.82 * math.sin(t)) for t in a]; g = prism([(s * 0.1, -4.05), *E, (s * 0.1, -3.45)] if s > 0 else [(s * 0.1, -4.05), *E, (s * 0.1, -3.45)], 0.09, 0.02); m.add(g, 0x9a9aa4, IR2, spec=0.6, wear=1, gr=0.3)
        m.add(tube([(x * 1.01, y, 0) for x, y in E], 0.05, 5), CRIMSON, CRIMSON_D)
    m.add(tube([(0, -3.3, 0), (0, -4.25, 0)], 0.16, 9), IR, IR2, spec=0.45); m.add(tube([(0, -4.25, 0), (0, -4.6, 0)], [0.1, 0.004], 7), IR, IR2, spec=0.5)
@model('archer')
def _(m):   # a stone archer on watch
    m.add(remesh([lathe([(0.01, 0), (0.52, 0), (0.42, 0.5), (0.3, 1.1), (0.36, 1.5), (0.4, 1.8), (0.16, 1.98), (0.01, 2.0)], 14).sc(1, 1, 0.8), sphere(0.24, 3).sc(1, 1.12, 1).at(0, 2.16, 0.02), tube([(-0.36, 1.72, 0), (-0.6, 1.6, 0.25), (-0.66, 1.62, 0.5)], 0.1, 8), tube([(0.36, 1.72, 0), (0.62, 1.62, -0.1), (0.3, 1.62, 0.3)], 0.1, 8), cube(0.32, 0.07, 0.1, 0.02).at(0, 2.24, 0.2)], 0.05, 2, 1100), ST, ST2, gr=0.3, wear=0.9)
    m.add(lathe([(0.27, 0), (0.25, 0.14), (0.12, 0.28), (0.02, 0.44)], 12).at(0, 2.2, 0), BR, BR2, spec=0.5); m.add(tube(circ(0.33, 1.06, 0, 18), 0.055, 6, False).sc(1, 1, 0.82), CRIMSON, CRIMSON_D); [m.glow(sphere(0.03, 1).at(s * 0.09, 2.17, 0.245), 0xff7a2a, lit=1) for s in (-1, 1)]
@model('archerbow', ground=False)
def _(m):
    m.add(tube(spline([(0, 0.6, 0.42), (0, 0.44, 0.62), (0, 0.18, 0.78), (0, 0.0, 0.72), (0, -0.2, 0.78), (0, -0.5, 0.62), (0, -0.68, 0.42)], 4), [0.02, 0.04, 0.05, 0.05, 0.05, 0.04, 0.02], 6), WD, WD2, spec=0.2); m.add(tube([(0, 0.0, 0.62), (0, 0.0, 0.82)], 0.06, 6), CRIMSON, CRIMSON_D); m.glow(tube([(0, 0.6, 0.42), (0, -0.05, 0.05), (0, -0.68, 0.42)], 0.01, 4), 0xffe0a0, lit=0)

# rollers, one per land: each about 0.52 in radius, axis along z like the game expects (balls for the rest)
@model('sw_driftlog', ground=False)
def _(m):
    m.log((0, 0, -1.12), (0, 0, 1.12), 0.46, 0x7a6848, 0x40341f, 0xb8a878, 6, 16, 0.1); g = tube(line((0, 0, -1.0), (0, 0, 1.0), 9), 0.47, 16); m.add(capof(g, 0.05, 0.3, 4, 0.7, 2.4, 260), 0x8a9a3a, 0x4a5a2c, gr=0.4)
    redring(m, circ(0.49, 0, 0, 20, 'z'), 0.055); m.log((-0.3, 0.3, -0.5), (-0.5, 0.42, -0.62), 0.07, 0x7a6848, 0x40341f, sd=3, seg=7)
@model('ck_rollgearM', ground=False)
def _(m):
    for z in (-0.4, 0.4): m.add(gear(0.52, 14, 0.14, 0.14, 5, 0.08).at(0, 0, z), BR, BR2, spec=0.55, wear=0.9)
    m.add(tube([(0, 0, -0.48), (0, 0, 0.48)], 0.16, 12), GD, GD2, spec=0.5); [m.add(tube([(math.cos(a) * 0.32, math.sin(a) * 0.32, -0.36), (math.cos(a) * 0.32, math.sin(a) * 0.32, 0.36)], 0.045, 6), CRIMSON, CRIMSON_D) for a in np.arange(5) / 5 * 2 * PI]
@model('kd_boulderM', ground=False)
def _(m):
    m.glow(sphere(0.44, 2), LV, LV2, 0.35); V = sphere(1, 1).V
    for i, v in enumerate(V): p = v * 0.4; m.add(rock(0.19, 0.19, 0.11, i, 7, 1, 0.08).rot(-math.asin(max(-1, min(1, v[1]))), math.atan2(v[0], v[2] + 1e-6), 0).at(*p), BS, BS2, wear=1)
@model('er_skullM', ground=False)
def _(m):
    m.add(skull(1.35, tris=1100).at(0, -0.5, -0.02), BN, BN2, gr=0.25, wear=0.6); [m.glow(sphere(0.09, 1).at(s * 0.215, 0.13, 0.4), 0xff7a2a, CRIMSON, 1.5) for s in (-1, 1)]
@model('ak_snowM', ground=False)
def _(m):
    m.add(remesh([sphere(0.52, 3)], 0.07, 1, 520).rough(0.06, 5), SN, SN2, gr=0.1, wear=0.2, spec=0.15); q = rs(3)
    for i in range(7): v = q.normal(size=3); v /= np.linalg.norm(v); m.add(rock(0.12, 0.1, 0.12, i, 7, 1).at(*(v * 0.5)), 0x8a9ab8, 0x54607e, wear=1)
    m.log((-0.35, 0.1, 0.3), (0.35, 0.25, 0.4), 0.05, FW, FW2, sd=3, seg=6); redring(m, circ(0.54, 0, 0, 22, 'x'), 0.04)
@model('tk_tumbleM', ground=False)
def _(m):
    q = rs(8)
    for i in range(24): a = q.normal(size=3); a /= np.linalg.norm(a); b = np.cross(a, q.normal(size=3)); b /= np.linalg.norm(b); R = q.uniform(0.36, 0.54); m.add(tube([(a * math.cos(t) + b * math.sin(t)) * R * (1 + 0.06 * math.sin(t * 7)) for t in np.linspace(0, 4.4, 11)], 0.026, 4), 0xb8904c if i % 3 else 0x8a6434, 0x6a4a28, gr=0.4)
    redring(m, circ(0.5, 0, 0, 20, 'z'), 0.035); m.add(sphere(0.2, 1), 0x5a3e24, 0x3a2818)
@model('yv_rollM', ground=False)
def _(m):
    m.add(rock(0.54, 0.52, 0.53, 15, 13, 3, 0.03), 0x5a5a78, 0x30304c, wear=1, spec=0.3); q = rs(1)
    for i in range(9): v = q.normal(size=3); v /= np.linalg.norm(v); m.glow(prism([(0, 0.17), (-0.045, 0), (0, -0.16), (0.045, 0)], 0.1, 0).rot(0, 0, i).rot(-math.asin(v[1]), math.atan2(v[0], v[2]), 0).at(*(v * 0.475)), SG, SG2, 1.4)

# vents: the mouth in the road
def vent(m, c, c2, gc, gc2, sd, spec=0.0, R=0.62):
    q = rs(sd); m.add(lathe([(0.95, -0.02), (0.88, 0.06), (0.62, 0.13), (0.45, 0.14), (0.4, 0.02), (0.38, -0.1)], 22).rough(0.03, 5, sd), c, c2, wear=0.9, spec=spec); m.glow(lathe([(0.01, 0.05), (0.41, 0.06)], 16).flip(), gc, gc2, 0.7) if False else m.glow(lathe([(0.42, 0.06), (0.01, 0.07)], 16), gc, gc2, 0.7)
    for i in range(9): a = i / 9 * 2 * PI + q.uniform(-0.1, 0.1); m.add(rock(0.2, 0.17 + 0.07 * q.uniform(), 0.17, sd * 10 + i, 7, 1).at(math.cos(a) * 0.66, 0.08, math.sin(a) * 0.66), c, c2, wear=1, spec=spec)
    redring(m, circ(0.84, 0.09, 0, 26), 0.045)
for key, a in (('lt:sw_geyser', (0x7a6a48, 0x40331f, 0xc8b848, 0x7a6a20, 1)), ('lt:kd_ventV', (BS, BS2, LV, LV2, 2)), ('lt:ak_crackV', (0xc8e8f8, 0x6aa8d0, 0xa8e0ff, 0x5aa0d8, 3, 0.5)), ('lt:tk_spoutV', (SA, MB2, 0xffe0a0, 0xc89a58, 4)), ('lt:yv_springV', (GS, GS2, SG, 0x8a8ae8, 5))): model(key)(lambda m, a=a: vent(m, *a))

# swinging hazards: a gallows across the lane and the thing that swings from it (pivot SY)
def frame(m, c, c2, end=None, metal=(IR, IR2), h=SY + 0.12, w=1.62, stone=None):
    for s in (-1, 1):
        m.log((s * w, -0.05, 0), (s * w, h + 0.2, 0), [0.15, 0.125], c, c2, end or c, 3 + s, 11); m.log((s * w, h - 0.95, 0), (s * (w - 0.75), h, 0), 0.075, c, c2, sd=5 + s, seg=8)
        if stone: m.add(rock(0.32, 0.26, 0.32, 11 + s, 8, 2).at(s * w, 0.1, 0), *stone, wear=0.9)
        m.add(tube([(s * w, 1.2, 0), (s * w, 1.42, 0)], 0.165, 10), CRIMSON, CRIMSON_D)
        m.add(tube([(s * w, h - 0.2, 0), (s * w, h - 0.02, 0)], 0.16, 10), *metal, spec=0.45)
    m.log((-w - 0.25, h, 0), (w + 0.25, h, 0), 0.13, c, c2, end or c, 9, 11); m.add(tube([(-0.16, h, 0), (0.16, h, 0)], 0.17, 10), *metal, spec=0.45)
for key, a in (('lt:sw_cauldronF', (0x7a6248, 0x40301f, 0xb8a070)), ('lt:ck_pendF', (0x6a4a40, 0x3c2826, None, (BR, BR2))), ('lt:er_swcageF', (0x6a5a62, 0x362c3c)), ('lt:ak_swiceF', (FW, FW2, 0xd8c8b0)), ('lt:tk_swpotF', (0xb08a5c, 0x6a4c30, None, (BR, BR2))), ('lt:yv_swlampF', (0x7a6478, 0x443850, None, (SV, SV2)))): model(key)(lambda m, a=a: frame(m, *a, stone=(ST, ST2)))
@model('lt:kd_crucF')
def _(m):
    for s in (-1, 1): ironpost(m, s * 1.5, SY + 0.2); m.add(tube([(s * 1.6, 1.3, 0), (s * 1.6, 1.5, 0)], 0.19, 8), CRIMSON, CRIMSON_D)
    m.add(cube(3.5, 0.24, 0.3, 0.04).at(0, SY + 0.12, 0), RI, RI2, wear=1, spec=0.35); m.rivets([(x, SY + 0.12, 0.16) for x in np.linspace(-1.5, 1.5, 9)], 0.035)
def hang(m, y): m.add(chain([(0, 0, 0), (0, y, 0)], 0.2, 0.034), IR, IR2, spec=0.45)
@model('sw_cauldronB', ground=False)
def _(m):
    hang(m, -1.0); [m.add(chain([(0, -0.95, 0), (math.cos(a) * 0.6, -1.4, math.sin(a) * 0.6)], 0.16, 0.026), IR, IR2) for a in (0.5, 2.6, 4.7)]
    m.add(lathe([(0.01, -2.06), (0.32, -2.04), (0.62, -1.85), (0.7, -1.6), (0.6, -1.42), (0.68, -1.36), (0.66, -1.3), (0.55, -1.34), (0.5, -1.44), (0.01, -1.46)], 22).rough(0.012, 5), 0x4e4a54, 0x2a2830, wear=1, spec=0.35); m.glow(lathe([(0.52, -1.4), (0.01, -1.38)], 16), 0xd8c040, 0x8a7a20, 0.8); redring(m, circ(0.71, -1.62, 0, 26), 0.045)
    [m.glow(sphere(0.07 + 0.02 * (i % 3), 1).at(0.35 * math.cos(i * 1.7), -1.36, 0.35 * math.sin(i * 1.7)), 0xf0e070, lit=0.2) for i in range(6)]
@model('ck_pendB', ground=False)
def _(m):
    m.add(cube(0.12, 1.4, 0.07, 0.02).at(0, -0.75, 0), GD, GD2, spec=0.55); m.add(lathe([(0.01, -0.14), (0.5, -0.12), (0.62, 0), (0.5, 0.12), (0.01, 0.16)], 28).rot(PI / 2).at(0, -1.55, 0), BR, BR2, spec=0.6, wear=0.9); m.add(torus(0.4, 0.035, 26, 6).at(0, -1.55, 0.14), GD, GD2, spec=0.5); m.add(tamga(1.5, 0.03).at(0, -1.55, 0.16), GD, GD2, spec=0.5)
    a = np.linspace(PI + 0.5, 2 * PI - 0.5, 14); m.add(tube([(math.cos(t) * 0.63, -1.55 + math.sin(t) * 0.63, 0) for t in a], 0.055, 6), CRIMSON, CRIMSON_D); m.glow(sphere(0.07, 1).at(0, -1.55, 0.18), 0xffc870, lit=0.6)
@model('kd_crucB', ground=False)
def _(m):
    hang(m, -1.05); [m.add(cube(0.08, 0.5, 0.12, 0.02).at(s * 0.62, -1.35, 0), IR, IR2, spec=0.4) for s in (-1, 1)]; m.add(cube(1.36, 0.1, 0.14, 0.02).at(0, -1.08, 0), IR, IR2, spec=0.4)
    m.add(lathe([(0.01, -2.08), (0.42, -2.06), (0.5, -1.9), (0.64, -1.42), (0.66, -1.36), (0.56, -1.36), (0.5, -1.46), (0.01, -1.48)], 20), RI, RI2, wear=1, spec=0.35, gr=0.35); m.glow(lathe([(0.55, -1.42), (0.01, -1.4)], 16), LV, LV2, 1.0); redring(m, circ(0.575, -1.72, 0, 24), 0.045)
    for i in range(4): a = i * 1.57 + 0.4; m.glow(tube([(math.cos(a) * 0.65, -1.38, math.sin(a) * 0.65), (math.cos(a) * 0.62, -1.62, math.sin(a) * 0.62), (math.cos(a) * 0.53, -1.98, math.sin(a) * 0.53)], [0.05, 0.035, 0.045], 5), LV, LV2, 0.6)
@model('er_swcageB', ground=False)
def _(m):
    hang(m, -0.85); m.add(lathe([(0.01, -0.82), (0.2, -0.86), (0.56, -1.05), (0.58, -1.12), (0.5, -1.1), (0.01, -0.95)], 14), IR, IR2, spec=0.4); m.add(lathe([(0.01, -2.02), (0.56, -2.02), (0.58, -1.94), (0.01, -1.92)], 16), IR, IR2, spec=0.4)
    for a in np.arange(9) / 9 * 2 * PI: m.add(tube([(math.cos(a) * 0.54, -1.08, math.sin(a) * 0.54), (math.cos(a) * 0.62, -1.5, math.sin(a) * 0.62), (math.cos(a) * 0.54, -1.96, math.sin(a) * 0.54)], 0.03, 5), IR, IR2, spec=0.4)
    m.add(skull(0.5, tris=360).rot(0.2, 0.2, 0.1).at(0.05, -1.62, 0.12), BN, BN2); [rib(m, [(0, -1.62 - k * 0.08, -0.1), (s * 0.24, -1.68 - k * 0.08, 0.05), (s * 0.1, -1.74 - k * 0.08, 0.24)], 0.028, sub=3) for k in range(3) for s in (-1, 1)]; redring(m, circ(0.63, -1.5, 0, 24), 0.045)
@model('ak_swiceB', ground=False)
def _(m):
    for s in (-1, 1): m.add(rope([(0, 0, 0), (s * 0.5, -1.0, 0.1), (s * 0.5, -1.3, 0.5)], 0.045, 7), 0x5a4636, 0x33281f)
    ice(m, block(1.15, 0.85, 0.95, 5, 0.08, 0.05).at(0, -1.5, 0)); m.snow(cube(1.1, 0.1, 0.9).at(0, -1.12, 0), 0.08, 0.7, 0.3, 2, 120); icicles(m, -0.5, 0.5, -1.9, 0.3, 7, 0.22, 3); [m.add(rope([(s * 0.36, -1.06, 0.5), (s * 0.36, -1.96, 0.5), (s * 0.36, -1.98, -0.5), (s * 0.36, -1.04, -0.5), (s * 0.36, -1.06, 0.5)], 0.04, 6), CRIMSON, CRIMSON_D) for s in (-1, 1)]
@model('tk_swpotB', ground=False)
def _(m):
    m.add(rope([(0, 0, 0), (0, -0.95, 0)], 0.05, 7), 0xd8b880, 0x8a6a40); m.add(jar(1.12, 0.56, 22).at(0, -2.08, 0), CL, CL2, wear=0.8, gr=0.2, f=(4, 8, 4))
    for y, r in ((-1.82, 0.53), (-1.3, 0.5)): m.add(tube(circ(r, y, 0, 26), 0.035, 6, False), TQ, TQ2, spec=0.4)
    redring(m, circ(0.585, -1.56, 0, 26), 0.045); [m.add(rope([(0, -0.9, 0), (math.cos(a) * 0.42, -1.12, math.sin(a) * 0.42), (math.cos(a) * 0.56, -1.4, math.sin(a) * 0.56)], 0.032, 6), 0xd8b880, 0x8a6a40) for a in (0.5, 2.6, 4.7)]
@model('yv_swlampB', ground=False)
def _(m):
    m.add(chain([(0, 0, 0), (0, -0.9, 0)], 0.2, 0.034), SV, SV2, spec=0.5); m.add(lathe([(0.01, -0.85), (0.12, -0.9), (0.5, -1.16), (0.55, -1.24), (0.01, -1.2)], 8), NV, NV2, ang=20); m.add(lathe([(0.01, -2.06), (0.2, -2.0), (0.48, -1.86), (0.5, -1.78), (0.01, -1.8)], 8), NV, NV2, ang=20)
    m.glow(lathe([(0.01, -1.82), (0.4, -1.8), (0.47, -1.5), (0.4, -1.22), (0.01, -1.2)], 8), SG, SG2, 1.0); [m.add(cube(0.06, 0.62, 0.06, 0.01).at(math.cos(a) * 0.48, -1.5, math.sin(a) * 0.48), SV, SV2, spec=0.5) for a in np.arange(8) / 8 * 2 * PI]; redring(m, circ(0.52, -1.8, 0, 20), 0.045)

# clock tower
@model('lt:ck_pistonF')
def _(m):
    for s in (-1, 1):
        m.add(block(0.44, 0.5, 1.1, 3 + s, 0.05).at(s * 1.3, 0.24, 0), CS, CS2, wear=0.9); m.add(cube(0.22, 5.0, 0.4, 0.03).at(s * 1.34, 2.9, 0), BR, BR2, spec=0.5, wear=0.9); [m.add(cube(0.34, 0.14, 0.54, 0.03).at(s * 1.34, y, 0), GD, GD2, spec=0.5) for y in (0.9, 2.3, 3.7, 5.1)]; m.add(side(lgear(0.42, 9), s).at(s * 1.42, 3.0, 0), BR, BR2, spec=0.5)
    m.add(cube(3.0, 0.4, 0.8, 0.05).at(0, 5.3, 0), BR, BR2, spec=0.5, wear=0.9); m.add(cube(2.2, 0.06, 1.2, 0.01).at(0, 0.04, 0), 0x3a3040, 0x2a2230); redring(m, [(-1.05, 0.08, -0.58), (1.05, 0.08, -0.58), (1.05, 0.08, 0.58), (-1.05, 0.08, 0.58), (-1.05, 0.08, -0.58)], 0.045)
@model('ck_hammer', ground=False)
def _(m):
    m.add(cube(0.36, 4.3, 0.36, 0.04).at(0, 3.4, 0), BR, BR2, spec=0.5, wear=0.9); m.add(cube(2.16, 1.15, 1.1, 0.08).at(0, 0.68, 0), 0x6c6470, 0x36303a, wear=1, spec=0.35, gr=0.25); [m.add(cube(2.24, 0.14, 1.18, 0.03).at(0, y, 0), GD, GD2, spec=0.5) for y in (0.32, 1.1)]; m.add(gear(0.4, 12, 0.1, 0.12, 4, 0.08).at(0, 0.72, 0.58), GD, GD2, spec=0.5); m.add(cube(2.2, 0.1, 1.14, 0.03).at(0, 0.11, 0), CRIMSON, CRIMSON_D); [m.add(cube(0.14, 0.14, 0.14).at(0.0, y, 0.2), GD, GD2, spec=0.5) for y in np.arange(1.6, 5.4, 0.42)]
def hand(m, y0, top):
    m.add(prism([(-1.7, -0.12), (-1.1, -0.36), (0.0, -0.3), (0.6, -0.17), (7.4, -0.12), (7.7, -0.4), (9.45, 0), (7.7, 0.4), (7.4, 0.12), (0.6, 0.17), (0.0, 0.3), (-1.1, 0.36), (-1.7, 0.12)], 0.62, 0.05).rot(-PI / 2).at(0, y0 + 0.44, 0), 0x4a3a58, 0x2c2238, spec=0.35, wear=1)
    for s in (-1, 1): m.add(tube([(0.6, y0 + (0.8 if top else 0.1), s * 0.17), (7.4, y0 + (0.8 if top else 0.1), s * 0.13), (7.7, y0 + (0.8 if top else 0.1), s * 0.4), (9.4, y0 + (0.8 if top else 0.1), 0)], 0.065, 6), CRIMSON, CRIMSON_D)
    m.add(lathe([(0.01, 0), (0.42, 0), (0.44, 0.1), (0.4, 0.84), (0.2, 0.92), (0.01, 0.94)], 18).at(0, y0 - 0.02, 0), GD, GD2, spec=0.5)
    for x in np.arange(1.2, 7.4, 1.0): m.glow(cube(0.5, 0.03, 0.09).at(x, y0 + 0.77, 0), 0xffc870, 0xd89040, 0.3)
@model('ck_handL', ground=False)
def _(m): hand(m, 0.1, True)
@model('ck_handH', ground=False)
def _(m): hand(m, 1.3, False)

# crystal
@model('ob:meteorRock', ground=False)
def _(m):
    m.add(rock(0.62, 0.52, 0.6, 5, 10, 3, 0.03).at(0, 0.02, 0), RS, RS2, wear=1, spec=0.2); q = rs(4)
    for i in range(11): v = q.normal(size=3); v /= np.linalg.norm(v); cr(m, *(v * [0.4, 0.34, 0.4]), 0.34, 0.09, math.acos(max(-1, min(1, v[1]))) * (1 if v[2] > 0 else -1), -v[0] * 0.8, V1 if i % 3 else A1, V2 if i % 3 else A2, i, i % 3 == 0)
@model('ob:spikePlate')
def _(m):
    m.add(cube(2.3, 0.16, 1.26, 0.05).at(0, 0.08, 0), RS, RS2, wear=0.9); m.add(cut(cube(2.1, 0.06, 1.06, 0.01), cube(1.86, 0.2, 0.84)).at(0, 0.17, 0), GD, GD2, spec=0.5); redring(m, [(-1.12, 0.17, -0.6), (1.12, 0.17, -0.6), (1.12, 0.17, 0.6), (-1.12, 0.17, 0.6), (-1.12, 0.17, -0.6)], 0.04)
    for i in range(5):
        for k in range(3): m.add(lathe([(0.12, 0), (0.12, 0.03), (0.07, 0.035)], 8).at(-0.76 + i * 0.38, 0.155, -0.27 + k * 0.27), 0x2c2440, 0x2c2440)
@model('ob:spikes', ground=False)
def _(m):
    for i in range(5):
        for k in range(3): cr(m, -0.76 + i * 0.38, 0, -0.27 + k * 0.27, 0.86 - 0.1 * (k == 1), 0.09, 0, 0, 0xe06a7a if (i + k) % 2 else V1, CRIMSON_D if (i + k) % 2 else V2, i * 3 + k, (i + k) % 3 == 0)
