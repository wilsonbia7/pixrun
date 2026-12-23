"""V39 · living things of the road: the herds that cross it (deer, buffalo, wild ram, two-humped camel), the raider and his horse,
the giant whose feet come down on it, the sack thief (Çor) and the raven.
Animals face -z; pivots: body = the ground under it, neck = the withers, head = the poll, legs = the hip / shoulder and the knee.
keys: lf_<g|m|k|d>b n h t f (upper foreleg) r (upper hind leg) l (lower leg); lf_ab ah aa (raider), lf_at (tack); lf_v<a|b|c> foot + leg, lf_vk club; lf_cb ch cl ca; lf_rb rw"""
from lib import *
MODELS = {}; model = reg(MODELS)
def ell(x, y, z, rx, ry, rz, a=0, b=0, c=0, sub=3): return sphere(1, sub).sc(rx, ry, rz).rot(a, b, c).at(x, y, z)
def skin(L, tris, vox=0.04, sm=3): return remesh(join(L), vox, sm, tris)
def horn(P, r, seg=8, n=3): S = spline(P, n); return tube(S, [r * (1 - i / (len(S) - 1)) ** 0.75 + 0.006 for i in range(len(S))], seg)
def coat(lo, mid, hi, y0, y1, stripe=None, sd=3):   # belly, flank, back
    def f(V, N):
        h = np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1); n = fbm(V, 7.0, sd, 3); t = np.clip(h + (n - 0.5) * 0.5, 0, 1)[:, None]
        c = np.where(t < 0.45, mix(lo, mid, np.clip(t / 0.45, 0, 1)), mix(mid, hi, np.clip((t - 0.45) / 0.55, 0, 1)))
        if stripe: k = np.clip(1.4 - np.abs(V[:, 0]) / 0.045, 0, 1) * (N[:, 1] > 0.5); c = c * (1 - k[:, None]) + rgb(stripe) * k[:, None]
        return c
    return f
SP = {   # coat: belly, flank, back, dark points, horn/antler, mane
  'g': dict(c=(0xe8d8bc, 0xa8683a, 0x7a4424, 0x3a2418, 0xd8c09a, 0x5a3420), leg=0.78, sc=(0.82, 0.92, 0.95)),
  'm': dict(c=(0x8a7268, 0x745e58, 0x54423f, 0x352a2c, 0xd8c8ac, 0x3a2e30), leg=1.35, sc=(1.32, 1.18, 1.08)),
  'k': dict(c=(0xf0e6d2, 0xb89468, 0x8a6440, 0x4a3424, 0xc8a870, 0xe8dcc4), leg=0.85, sc=(0.98, 0.98, 0.86)),
  'd': dict(c=(0xe0c08a, 0xc0925a, 0x8e6236, 0x5a3c22, 0x5a3c22, 0x6a4426), leg=1.0, sc=(1.08, 1.12, 1.02)) }
def animal(s):
    D = SP[s]; lo, md, hi, pt, hn, mn = D['c']; sx, sy, sz = D['sc']; k = D['leg']; q = rs(ord(s))
    @model('lf_%sb' % s, ground=False)
    def _(m):
        L = [ell(0, 1.0, 0, 0.27 * sx, 0.3 * sy, 0.72 * sz), ell(0, 1.03, -0.56 * sz, 0.26 * sx, 0.32 * sy, 0.3), ell(0, 1.07, 0.52 * sz, 0.28 * sx, 0.31 * sy, 0.34), ell(0, 1.24, -0.42 * sz, 0.12 * sx, 0.12, 0.24)]
        for x in (1, -1): L += [ell(x * 0.15 * sx, 1.1, 0.56 * sz, 0.16, 0.24 * sy, 0.25), ell(x * 0.15 * sx, 1.02, -0.56 * sz, 0.14, 0.26, 0.19)]
        if s == 'm': L += [ell(0, 1.38, -0.36, 0.2, 0.2, 0.36), ell(0, 0.84, -0.7, 0.12, 0.26, 0.16)]
        if s == 'd': L += [ell(0, 1.5, -0.26, 0.17, 0.34, 0.2, 0.12), ell(0, 1.48, 0.36, 0.17, 0.33, 0.2, -0.1), ell(0, 1.22, 0.05, 0.2, 0.14, 0.5)]
        g = skin(L, 1500); m.add(g, md, fn=coat(lo, md, hi, 0.68, 1.3 if s != 'd' else 1.6, pt if s in 'gk' else None), wear=0.5, gr=0.25, f=(14, 6, 5), ang=70)
        if s == 'g': m.add(ell(0, 1.12, 0.52 * sz + 0.31, 0.12, 0.17, 0.05), 0xf6ecd8, 0xe0d0b0, wear=0); [m.add(ell(x * (0.245 - 0.02 * (i % 3)) * sx, 1.0 + 0.07 * (i % 3), -0.32 + i * 0.12, 0.02, 0.035, 0.045, 0, 0, 0, 1), 0xf0dfc0, 0xf0dfc0, wear=0) for i in range(7) for x in (1, -1)]
        if s in 'kd':
            for i in range(26 if s == 'k' else 16):   # locks of wool
                x = (1 if i & 1 else -1); z = q.uniform(-0.62, 0.6) if s == 'k' else (q.choice([-0.26, 0.36]) + q.uniform(-0.12, 0.12)); y = q.uniform(0.74, 0.98) if s == 'k' else q.uniform(1.62, 1.82)
                xx = x * (0.25 if s == 'k' else 0.09); m.add(tube([(xx, y + 0.08, z), (xx * 1.12, y - 0.06, z + 0.02), (xx * 1.04, y - 0.22, z + 0.05)], [0.06, 0.055, 0.012], 6, flat=0.55), mix(mn, lo, 0.4 if s == 'k' else 0), mn, wear=0.6, f=(20, 4, 20), gr=0.4)
        if s == 'm': m.add(torus(0.23, 0.035, 18, 6, 1.1, 1.35).rot(0.5).at(0, 1.1, -0.72), 0x8a5a34, 0x5a3820, wear=0.7); m.add(lathe([(0.01, 0.16), (0.05, 0.15), (0.075, 0.03), (0.1, 0.0), (0.01, 0.01)], 12).at(0, 0.66, -0.86), GD2, 0x7a5418, spec=0.5)
    @model('lf_%sn' % s, ground=False)
    def _(m):
        P, r = {'g': ([(0, -0.1, 0.1), (0, 0.18, -0.12), (0, 0.42, -0.26), (0, 0.56, -0.34)], [0.2, 0.15, 0.105, 0.1]), 'm': ([(0, -0.04, 0.16), (0, 0.0, -0.12), (0, 0.06, -0.34)], [0.3, 0.27, 0.22]), 'k': ([(0, -0.08, 0.12), (0, 0.14, -0.1), (0, 0.34, -0.26)], [0.24, 0.2, 0.15]), 'd': ([(0, -0.1, 0.16), (0, -0.16, -0.18), (0, 0.06, -0.48), (0, 0.42, -0.6), (0, 0.72, -0.66)], [0.24, 0.19, 0.14, 0.115, 0.11])}[s]
        g = skin([tube(spline(P, 3), r, 12)], 420, 0.032); m.add(g, md, fn=coat(lo if s != 'm' else md, md, hi, -0.2, 0.5), wear=0.5, gr=0.25, f=(12, 5, 12), ang=70)
        n = {'g': 9, 'm': 0, 'k': 14, 'd': 16}[s]; S = spline(P, 6)
        for i in range(n):   # the ruff under the neck
            p = S[1 + int(q.uniform(0, 0.85) * (len(S) - 2))]; x = q.uniform(-0.09, 0.09); m.add(tube([(p[0] + x, p[1] - 0.06, p[2] - 0.05), (p[0] + x * 1.3, p[1] - 0.18, p[2] - 0.07), (p[0] + x * 1.2, p[1] - 0.32, p[2] - 0.02)], [0.05, 0.042, 0.008], 6, flat=0.5), mn, pt if s != 'k' else 0xb89a70, wear=0.6, f=(20, 4, 20), gr=0.4)
    @model('lf_%sh' % s, ground=False)
    def _(m):
        w = {'g': 0.82, 'm': 1.4, 'k': 1.0, 'd': 0.92}[s]; l = {'g': 0.3, 'm': 0.36, 'k': 0.28, 'd': 0.36}[s]; L = [ell(0, 0.02, -0.05, 0.12 * w, 0.125, 0.15), ell(0, -0.09, -0.2, 0.09 * w, 0.095, l * 0.72, -0.5), ell(0, -0.2, -0.17 - l * 0.62, 0.075 * w, 0.075, 0.1)]
        g = skin(L, 520, 0.022); m.add(g, md, fn=lambda V, N: np.where((V[:, 2] < -0.18 - l * 0.45)[:, None], rgb(pt if s != 'g' else 0x4a2e1e), coat(lo, md, hi, -0.24, 0.1)(V, N)), wear=0.5, gr=0.2, f=(12, 12, 12), ang=70)
        for x in (1, -1):
            m.add(ell(x * 0.108 * w, 0.0, -0.13, 0.024, 0.034, 0.034, sub=2), 0x140c0a, 0x140c0a, spec=0.7, wear=0); m.add(ell(x * 0.118 * w, 0.014, -0.15, 0.007, 0.01, 0.009, sub=1), 0xfff4e0, 0xfff4e0, wear=0)
            m.add(ell(x * (0.15 * w + 0.05), 0.06, 0.02, 0.1 if s != 'k' else 0.08, 0.026, 0.05, 0, x * 0.4, x * (0.45 if s == 'g' else -0.1)), md, pt, wear=0.4); m.add(ell(x * 0.034 * w, -0.2, -0.26 - l * 0.62, 0.016, 0.02, 0.012, sub=1), 0x100a0a, 0x100a0a, wear=0)
            if s == 'g':   # antlers: a beam that sweeps back and up, five tines
                A = [(x * 0.06, 0.11, 0.0), (x * 0.2, 0.32, 0.14), (x * 0.36, 0.56, 0.2), (x * 0.4, 0.84, 0.1), (x * 0.3, 1.08, -0.02)]; m.add(horn(A, 0.036), hn, 0x7a5a3a, f=(16, 16, 16), gr=0.35, wear=0.8)
                for a, b, c in (((x * 0.09, 0.16, 0.03), (x * 0.14, 0.26, -0.12), (x * 0.13, 0.4, -0.24)), ((x * 0.25, 0.39, 0.16), (x * 0.4, 0.44, 0.02), (x * 0.46, 0.56, -0.1)), ((x * 0.37, 0.6, 0.19), (x * 0.54, 0.68, 0.14), (x * 0.62, 0.84, 0.06)), ((x * 0.4, 0.82, 0.1), (x * 0.54, 0.94, 0.08), (x * 0.56, 1.08, 0.02)), ((x * 0.38, 0.92, 0.07), (x * 0.24, 1.0, 0.14), (x * 0.18, 1.14, 0.16))): m.add(horn([a, b, c], 0.024, 6), hn, 0x7a5a3a, gr=0.3, wear=0.8)
            if s == 'm': m.add(horn([(x * 0.12, 0.1, -0.02), (x * 0.36, 0.1, 0.06), (x * 0.56, 0.22, 0.16), (x * 0.5, 0.46, 0.22), (x * 0.34, 0.56, 0.2)], 0.075, 10, 4), hn, 0x4a4248, f=(14, 14, 14), gr=0.4, wear=0.8, spec=0.2)
            if s == 'k':
                P = [(x * (0.08 + 0.05 * t), 0.12 + 0.2 * math.sin(t * 1.5) - 0.02 * t, 0.02 + 0.2 * (1 - math.cos(t * 1.5))) for t in np.linspace(0, 3.6, 12)]; m.add(tube(P, [0.062 * (1 - i / 12.5) + 0.006 for i in range(12)], 9, prof=lambda t, a: 1 + 0.09 * math.sin(t * 60)), hn, 0x7a5c38, wear=0.9, gr=0.25)
        if s == 'd': m.add(ell(0, 0.13, -0.02, 0.09, 0.06, 0.12), mn, pt, wear=0.6, gr=0.4, f=(16, 16, 16)); m.add(torus(0.105, 0.014, 14, 5, 1.0, 1.0).rot(1.1).at(0, -0.12, -0.27), 0xa8322c, 0x6a1c1c); [m.add(ell(x * 0.11, -0.2, -0.2, 0.022, 0.05, 0.022, sub=2), 0xd84a34, 0x8a2420) for x in (1, -1)]
    @model('lf_%st' % s, ground=False)
    def _(m):
        if s == 'g': m.add(ell(0, -0.06, 0.05, 0.05, 0.11, 0.04, -0.4), 0xf6ecd8, hi, wear=0)
        elif s == 'k': m.add(ell(0, -0.05, 0.04, 0.05, 0.09, 0.04, -0.4), mn, hi, wear=0.3)
        else: m.add(tube([(0, 0.02, 0), (0, -0.14, 0.12), (0, -0.5, 0.15)], [0.045, 0.028, 0.018], 7), md, hi, wear=0.3); m.add(ell(0, -0.58, 0.15, 0.05, 0.12, 0.05), pt, mn, wear=0.5, f=(20, 4, 20), gr=0.4)
    @model('lf_%sf' % s, ground=False)
    def _(m): m.add(skin([ell(0, -0.02, 0, 0.1 * k + 0.02, 0.17, 0.12 * k + 0.03), tube([(0, -0.08, 0), (0, -0.28, 0.01), (0, -0.43, 0)], [0.09 * k, 0.066 * k, 0.05 * k], 10)], 260, 0.026), md, fn=coat(hi, md, md, -0.45, 0.1), wear=0.5, gr=0.2, ang=70)
    @model('lf_%sr' % s, ground=False)
    def _(m): m.add(skin([ell(0, -0.05, 0.0, 0.12 * k + 0.02, 0.23, 0.16 * k + 0.04), tube([(0, -0.14, -0.02), (0, -0.32, -0.01), (0, -0.45, 0.04)], [0.105 * k, 0.07 * k, 0.048 * k], 10)], 280, 0.026), md, fn=coat(hi, md, md, -0.45, 0.1), wear=0.5, gr=0.2, ang=70)
    @model('lf_%sl' % s, ground=False)
    def _(m):
        m.add(tube([(0, 0.02, 0), (0, -0.05, 0), (0, -0.3, 0.005), (0, -0.4, 0.0), (0, -0.46, -0.02)], [0.05 * k, 0.045 * k, 0.034 * k, 0.045 * k, 0.04 * k], 8), hi if s != 'k' else lo, pt, wear=0.4)
        for x in ((1, -1) if s != 'd' else (0,)): m.add(ell(x * 0.022 * k, -0.5, -0.045, 0.026 * k + (0.03 if s == 'd' else 0), 0.045, 0.055 * k), 0x241c1a, 0x100c0c, spec=0.25)
        if s in 'dm': m.add(ell(0, -0.02, -0.01, 0.055 * k, 0.05, 0.055 * k), pt, hi, wear=0.3)
for s in SP: animal(s)

# ---------- the raider: seated on the saddle (origin = the saddle's seat), facing -z
LT, LT2, RD, RD2, FU, FU2, STL, STL2 = 0x6a4228, 0x3c2416, 0xa8262a, 0x5c141c, 0x7a5a40, 0x3e2a1e, 0xb8bcc8, 0x5a5e6e
@model('lf_at', ground=False)
def _(m):   # saddle, cloth, reins: sits on the horse's body (origin = the ground)
    q = tube([(0, 1.30, -0.32), (0, 1.33, 0.0), (0, 1.32, 0.34)], [0.3, 0.33, 0.3], 14); q.V[:, 1] = np.maximum(q.V[:, 1] * 1.0, 1.02 - 0.0 * q.V[:, 2]); m.add(q, RD, RD2, f=(6, 6, 6), wear=0.6)
    for z in (-0.3, 0.32): m.add(tube([(math.sin(a) * 0.34, 1.03 + math.cos(a) * 0.32, z) for a in np.linspace(-1.7, 1.7, 13)], 0.02, 6), GD2, 0x7a5418, spec=0.4)
    m.add(ell(0, 1.42, 0.0, 0.2, 0.08, 0.27), LT, LT2, wear=0.8); m.add(ell(0, 1.52, -0.24, 0.13, 0.12, 0.05, 0.3), LT, LT2, wear=0.8); m.add(ell(0, 1.52, 0.27, 0.16, 0.12, 0.05, -0.3), LT, LT2, wear=0.8)
    for x in (1, -1):
        m.add(tube([(x * 0.12, 1.62, -1.12), (x * 0.18, 1.52, -0.72), (x * 0.1, 1.62, -0.28)], 0.012, 5), LT2, 0x1c100a)
        for i in range(5): m.add(tube([(x * 0.31, 1.06, -0.26 + i * 0.13), (x * 0.33, 0.92, -0.25 + i * 0.13), (x * 0.32, 0.8, -0.24 + i * 0.13)], [0.02, 0.026, 0.006], 5), GD2 if i % 2 else 0xd84a34, 0x7a3a1c)
@model('lf_ab', ground=False)
def _(m):
    L = [ell(0, 0.12, 0.02, 0.19, 0.16, 0.16), ell(0, 0.42, -0.02, 0.21, 0.28, 0.15), ell(0, 0.6, 0.0, 0.25, 0.14, 0.14)]; g = skin(L, 700, 0.026); m.add(g, LT, LT2, wear=0.8, f=(6, 6, 6), gr=0.3, spec=0.08)
    for r in range(4):   # scales of the lamellar coat, back and front
        for i in range(12): a = i / 12 * 2 * PI + (r % 2) * 0.26; R = 0.215 - 0.012 * abs(r - 1.6); m.add(cube(0.1, 0.12, 0.018, 0.012, 1, 9).rot(0.12, 0, 0).at(0, 0, R * 0.78 + 0.015).rot(0, a, 0).sc(1.12, 1, 1).at(0, 0.26 + r * 0.1, -0.01), STL if (i + r) % 5 else GD2, STL2, spec=0.45, wear=0.9)
    m.add(torus(0.2, 0.034, 18, 6, 1.02, 0.86).rot(PI / 2).at(0, 0.16, 0), RD, RD2); m.add(join([ell(math.sin(a) * 0.25, 0.68 + 0.02 * math.sin(i * 2.1), math.cos(a) * 0.17, 0.09, 0.075, 0.08, sub=2) for i, a in enumerate(np.linspace(0, 2 * PI, 11)[:-1])]).rough(0.02, 14), FU, FU2, f=(22, 22, 22), gr=0.5, wear=0.9)
    for x in (1, -1):   # the seated legs
        m.add(skin([tube([(x * 0.12, 0.08, 0.02), (x * 0.3, 0.02, -0.22), (x * 0.35, -0.08, -0.34)], [0.12, 0.1, 0.08], 10)], 260, 0.026), 0x4a3a4a, 0x2a2030, wear=0.5); m.add(skin([tube([(x * 0.35, -0.06, -0.34), (x * 0.36, -0.32, -0.26), (x * 0.36, -0.54, -0.22)], [0.085, 0.075, 0.065], 10), ell(x * 0.36, -0.58, -0.3, 0.065, 0.055, 0.14)], 260, 0.024), LT2, 0x1c100a, wear=0.8)
    C = cloth(0.52, 0.86, 8, 8, 0.05, 1.2, 0.35, 5, sway=0.5).at(0, 0.66, 0.16); m.add(C, RD, RD2, wear=0.4, f=(5, 2, 5), gr=0.3)
    m.add(tube([(0.12, 0.16, 0.2), (-0.16, 0.62, 0.22)], [0.07, 0.075], 9), LT, LT2, wear=0.8)
    for i in range(6): x = -0.16 + 0.03 * math.sin(i * 2.2); m.add(tube([(x + 0.02, 0.6, 0.22 + 0.03 * math.cos(i * 2.2)), (x - 0.04, 0.78, 0.23 + 0.03 * math.cos(i * 2.2))], 0.009, 4), 0xc8a060, 0x8a6430); m.add(ell(x - 0.036, 0.76, 0.23 + 0.03 * math.cos(i * 2.2), 0.02, 0.05, 0.008, 0, 0, 0.2, 1), 0xe8dcc0 if i % 2 else 0xc4202c, 0x8a7a68)
@model('lf_ah', ground=False)
def _(m):   # the head: a wolf-fur cap over an iron mask; pivot = the neck
    m.add(skin([ell(0, 0.13, -0.01, 0.105, 0.135, 0.12), tube([(0, -0.06, 0.01), (0, 0.06, 0)], 0.06, 9)], 300, 0.02), 0xb07a52, 0x7a4a30); m.add(ell(0, 0.12, -0.05, 0.1, 0.13, 0.095), STL2, 0x2a2c38, spec=0.5, wear=0.9)
    for x in (1, -1): m.glow(ell(x * 0.042, 0.15, -0.14, 0.02, 0.012, 0.012, 0, 0, x * -0.3, 1), 0xff5a2a, 0xffa040)
    m.add(join([ell(math.sin(a) * 0.12, 0.22, math.cos(a) * 0.125, 0.055, 0.055, 0.05, sub=2) for a in np.linspace(0, 2 * PI, 12)[:-1]]).rough(0.018, 16), FU, FU2, f=(24, 24, 24), gr=0.5, wear=0.9); m.add(lathe([(0.125, 0.22), (0.12, 0.3), (0.075, 0.38), (0.02, 0.43), (0.005, 0.5)], 14), RD, RD2, spec=0.1); m.add(tube([(0, 0.48, 0.0), (0, 0.56, 0.1), (0, 0.44, 0.26), (0, 0.24, 0.3)], [0.02, 0.04, 0.045, 0.008], 7), 0x1c141a, 0x0c080c, f=(24, 4, 24), gr=0.4)
@model('lf_aa', ground=False)
def _(m):   # the right arm and his lance, held level; pivot = the shoulder. The arm points -z
    m.add(skin([ell(0, 0, 0, 0.095, 0.095, 0.095), tube([(0, 0, 0), (0.04, -0.14, -0.14), (0.02, -0.2, -0.36)], [0.085, 0.065, 0.055], 10)], 300, 0.022), 0x4a3a4a, 0x2a2030); m.add(ell(0, 0.03, 0, 0.125, 0.08, 0.125), STL, STL2, spec=0.45, wear=0.9); m.add(ell(0.02, -0.21, -0.4, 0.05, 0.05, 0.055), LT, LT2)
    m.add(tube([(0.02, -0.22, 0.9), (0.02, -0.21, -2.0)], 0.022, 7), 0x7a5030, 0x4a2e1a, f=(20, 20, 3), gr=0.4); m.add(prism([(-0.05, 0), (0, -0.06), (0.05, 0), (0, 0.42)], 0.03, 0.012, 1).rot(-PI / 2).at(0.02, -0.21, -2.0), STL, STL2, spec=0.7, wear=0.9)
    m.add(ell(0.02, -0.21, -1.98, 0.05, 0.05, 0.09), CRIMSON, CRIMSON_D); m.add(cloth(0.46, 0.2, 7, 2, 0.04, 1.2, 0.3, 3).rot(0, PI / 2).at(0.02, -0.23, -1.66), CRIMSON, CRIMSON_D, wear=0.3)
@model('lf_as', reach=0.8)
def _(m):   # three javelins stuck in the road: the crimson edge says jump
    for i, (x, l, a) in enumerate(((-0.62, 1.0, 0.32), (0.02, 1.12, 0.22), (0.6, 0.96, 0.36))):
        m.add(tube([(x, 0.0, -0.1), (x + 0.05, l * 0.95, 0.12 + a)], 0.026, 7), 0x7a5030, 0x4a2e1a, f=(14, 4, 14), gr=0.4); e = (x + 0.05, l * 0.95, 0.12 + a)
        for k in range(3): m.add(ell(e[0] + 0.03 * math.cos(k * 2.1), e[1] - 0.13, e[2] - 0.03 + 0.03 * math.sin(k * 2.1), 0.012, 0.12, 0.04, a, k * 2.1, 0, 1), 0xe8dcc0 if k else CRIMSON, 0x8a7a68)
        m.add(rock(0.17, 0.09, 0.16, i, 6, 2, floor=0).at(x, 0, -0.08), ST2, 0x3a3836, dirt=0.3)
        m.add(torus(0.034, 0.014, 10, 5).rot(PI / 2 - a).at(x + 0.03, l * 0.6, a * 0.6), CRIMSON, CRIMSON_D)
    m.add(rope([(-0.6, 0.62, 0.14), (-0.3, 0.52, 0.12), (0.04, 0.66, 0.16), (0.3, 0.52, 0.14), (0.62, 0.6, 0.17)], 0.024), CRIMSON, CRIMSON_D); [m.add(cloth(0.14, 0.26, 3, 3, 0.02, 1, 0.5, i).at(-0.45 + i * 0.3, 0.55, 0.16), CRIMSON, CRIMSON_D) for i in range(4)]

# ---------- the giant whose feet come down on the road (origin = under the sole; toes +z, toward the runner)
def giant(key, st, st2, mos, mos2, glow=None, wrap=0x6a4228):
    @model(key, reach=2.0)
    def _(m):
        L = [ell(0, 0.62, 0.1, 0.82, 0.62, 1.05), ell(0, 0.42, 0.7, 0.92, 0.46, 0.6), ell(0, 1.3, -0.3, 0.66, 0.7, 0.66), tube([(0, 1.2, -0.3), (0.02, 3.0, -0.45), (0.05, 5.4, -0.2), (0.02, 7.6, 0.25), (0, 9.4, 0.1)], [0.68, 0.92, 1.12, 0.86, 1.1], 14), ell(0.0, 7.5, 0.55, 0.72, 0.8, 0.6), tube([(0, 9.0, 0.15), (0, 12, -0.3), (0, 15.5, -0.8), (0.1, 24, -1.5), (0.2, 34, -2)], [1.05, 1.35, 1.7, 2.2, 2.6], 14)]
        for i in range(4): x = -0.62 + i * 0.41; L.append(ell(x * 1.06, 0.3, 1.38 + (0.12 if i in (1, 2) else 0), 0.2, 0.3, 0.36))
        g = remesh(join(L), 0.1, 1, 3400); g.V[:, 0] = np.clip(g.V[:, 0], -0.98, 0.98) * 1.0 if False else g.V[:, 0]; g.rough(0.07, 1.5, 4); g.V[:, 1] = np.maximum(g.V[:, 1], 0)
        def f(V, N): n = fbm(V, 1.6, 9, 3); c = mix(st2, st, np.clip(n * 1.7 - 0.35 + N[:, 1] * 0.25, 0, 1)[:, None]); r = np.clip((ridge(V, 1.4, 3) - 0.86) * 9, 0, 1)[:, None]; return c * (1 - 0.65 * r)
        m.add(g, st, fn=f, wear=1.0, gr=0.35, f=(3, 3, 3), dirt=0.3, ang=48)
        T = [t for t in g.F if g.V[t[0]][2] < 0.75 or g.V[t[0]][1] > 1.4]; m.add(capof(Geo(g.V, T), 0.08, 0.5, 9, 0.6, 1.1, 420), mos, mos2, f=(8, 8, 8), gr=0.4)
        for i in range(4): x = -0.62 + i * 0.41; m.add(ell(x * 1.06, 0.36, 1.68 + (0.12 if i in (1, 2) else 0), 0.15, 0.16, 0.08), 0xd8c8a0, 0x8a7a5c, spec=0.25)
        for k, y in enumerate((2.2, 2.75, 3.3)): m.add(rope([(math.sin(a) * (1.0 + 0.05 * k), y + 0.18 * math.sin(a * 2 + k), math.cos(a) * (1.0 + 0.05 * k) - 0.42) for a in np.linspace(0, 2 * PI, 17)], 0.1, 8, 20), wrap, 0x3c2416, wear=0.7)
        q = rs(3)
        for i in range(9): a = q.uniform(-1.4, 1.4); y = q.uniform(1.3, 2.3); m.add(tube(spline([(math.sin(a) * 1.02, y + 0.3, math.cos(a) * 1.0 - 0.42), (math.sin(a) * 1.12, y - 0.3, math.cos(a) * 1.12 - 0.4), (math.sin(a) * 1.05, y - 0.8, math.cos(a) * 1.12 - 0.35)], 3), [0.05, 0.045, 0.01], 6), mos, mos2)
        m.add(torus(0.94, 0.07, 30, 7, 1.0, 1.34).rot(PI / 2).at(0, 0.1, 0.36), CRIMSON, CRIMSON_D, wear=0.6)
        if glow:
            V, N = g.V, g.vnor(); J = [i for i in q.permutation(len(V)) if V[i][1] < 8][:26]
            for i in J: p = V[i] + N[i] * 0.02; m.glow(ell(*p, 0.05, q.uniform(0.2, 0.5), 0.05, 0, 0, q.uniform(-0.8, 0.8), 1), glow, glow)
giant('lf_va', 0xa89c86, 0x5e564a, 0x4e6430, 0x2a3a1c)
giant('lf_vb', 0x5a4c4a, 0x2a2226, 0x4a3a34, 0x2a1e1c, 0xff7a2a, 0x3a2a26)
giant('lf_vc', 0xb8b4c4, 0x6a6a88, 0xf0f4ff, 0xb8c8e4, None, 0x5a4a6a)
@model('lf_vk', ground=False, reach=1.6)
def _(m):   # the club: a whole trunk with its roots, lying along x, swung over the road. The crimson band says: under it
    m.log((-4.4, 0, 0), (5.2, 0.0, 0), [0.62, 0.34], 0x6a4a34, 0x3c281c, sd=4, seg=16, bark=0.12, step=0.5); q = rs(8)
    for i in range(9): a = i / 9 * 2 * PI; m.add(tube(spline([(-4.2, math.sin(a) * 0.4, math.cos(a) * 0.4), (-4.8, math.sin(a) * 0.8, math.cos(a) * 0.8), (-5.2, math.sin(a + 0.4) * 1.1, math.cos(a + 0.4) * 1.0)], 3), [0.2, 0.11, 0.015], 7).rough(0.03, 4), 0x5e4028, 0x2e1e14, wear=0.7)
    for x in (-3.0, -1.2, 0.8, 2.8): r = 0.56 - 0.03 * (x + 4); m.add(tube([(x - 0.12, 0, 0), (x + 0.12, 0, 0)], r + 0.03, 16), IR, IR2, spec=0.4, wear=0.8); [m.add(tube([(x, math.sin(a) * r, math.cos(a) * r), (x, math.sin(a) * (r + 0.32), math.cos(a) * (r + 0.32))], [0.085, 0.004], 7), 0xc8c4b8, IR2, spec=0.4) for a in np.arange(0, 6.28, 0.9)]
    m.add(tube([(-4.0, -0.5, 0.2), (4.8, -0.36, 0.14)], 0.05, 7), CRIMSON, CRIMSON_D)

# ---------- ÇOR, the sack thief: knee-high, long-eared, a sack of gold bigger than himself (origin = the ground under him, faces -z)
SK, SK2 = 0x8a5a78, 0x4a2a48
@model('lf_cb', ground=False)
def _(m):   # trunk and sack
    m.add(skin([ell(0, 0.42, -0.02, 0.16, 0.2, 0.14), ell(0, 0.58, -0.06, 0.15, 0.1, 0.12)], 260, 0.024), SK, SK2, wear=0.5); m.add(torus(0.165, 0.04, 14, 6, 1.0, 0.9).rot(PI / 2).at(0, 0.36, -0.02), LT, LT2)
    g = skin([ell(0, 0.78, 0.26, 0.36, 0.36, 0.33), ell(0.06, 0.6, 0.3, 0.33, 0.24, 0.29), ell(0, 1.1, 0.16, 0.1, 0.12, 0.1)], 620, 0.034); g.rough(0.018, 8); m.add(g, 0xb08a54, 0x6e4e2a, f=(14, 14, 14), gr=0.35, wear=0.7); m.add(rope([(math.sin(a) * 0.105, 1.08, 0.17 + math.cos(a) * 0.1) for a in np.linspace(0, 2 * PI, 11)], 0.026), LT, LT2)
    m.add(tamga(0.8, 0.026).at(0, 0.76, 0.6), GD, GD2, spec=0.4, wear=0); q = rs(4)
    for i in range(9): m.add(lathe([(0.01, 0), (0.065, 0.002), (0.07, 0.014), (0.01, 0.018)], 10).rot(q.uniform(0, 3), 0, q.uniform(0, 3)).at(q.uniform(-0.1, 0.1), 1.2 + q.uniform(0, 0.08), 0.15 + q.uniform(-0.08, 0.08)), GD, GD2, spec=0.7)
@model('lf_ch', ground=False)
def _(m):   # head; pivot = the neck
    m.add(skin([ell(0, 0.12, -0.02, 0.17, 0.155, 0.16), ell(0, 0.05, -0.12, 0.12, 0.09, 0.1)], 340, 0.024), SK, SK2, wear=0.5, spec=0.08)
    for x in (1, -1):
        m.add(horn([(x * 0.13, 0.13, 0.02), (x * 0.32, 0.2, 0.06), (x * 0.52, 0.34, 0.12)], 0.075, 9), mix(SK, 0xe08a8a, 0.3), SK2, wear=0.5); m.glow(ell(x * 0.07, 0.14, -0.165, 0.034, 0.04, 0.02, sub=2), 0xffd84a, 0xffa830); m.add(horn([(x * 0.06, 0.24, 0.0), (x * 0.09, 0.34, -0.02), (x * 0.05, 0.42, 0.02)], 0.028, 7), BN, BN2)
    m.add(horn([(0, 0.09, -0.16), (0, 0.06, -0.3), (0, 0.0, -0.36)], 0.04, 8), mix(SK, 0xe08a8a, 0.4), SK2)
@model('lf_cl', ground=False)
def _(m): m.add(skin([tube([(0, 0.02, 0), (0, -0.14, -0.05), (0, -0.26, 0.03)], [0.07, 0.055, 0.04], 9), ell(0, -0.29, -0.06, 0.055, 0.035, 0.13)], 180, 0.02), SK, SK2, wear=0.5)
@model('lf_ca', ground=False)
def _(m): m.add(skin([tube([(0, 0, 0), (0.05, 0.06, 0.12), (0.0, 0.3, 0.2)], [0.045, 0.04, 0.035], 8), ell(0, 0.34, 0.2, 0.05, 0.05, 0.05)], 160, 0.018), SK, SK2, wear=0.5)
# ---------- the raven (origin = under its feet, faces -z); the wing's pivot = the shoulder, spread along +x
@model('lf_rb', ground=False)
def _(m):
    m.add(skin([ell(0, 0.2, 0.02, 0.085, 0.09, 0.17, 0.35), ell(0, 0.31, -0.13, 0.062, 0.062, 0.07)], 260, 0.018), 0x2a2834, 0x12101a, spec=0.35, wear=0.5, f=(20, 20, 8)); m.add(horn([(0, 0.31, -0.18), (0, 0.3, -0.25), (0, 0.275, -0.29)], 0.026, 6), 0x4a4650, 0x24222a, spec=0.3)
    m.add(prism([(-0.05, 0), (0.05, 0), (0.085, 0.24), (0, 0.27), (-0.085, 0.24)], 0.012, 0).rot(PI / 2 + 0.25).at(0, 0.17, 0.15), 0x1c1a26, 0x0c0a12); [(m.add(tube([(x * 0.035, 0.13, 0.03), (x * 0.04, 0.0, 0.0)], 0.009, 5), 0x3a3638, 0x1c1a1c), m.glow(ell(x * 0.048, 0.325, -0.165, 0.011, 0.012, 0.012, sub=1), 0xff6a3a, 0xff6a3a)) for x in (1, -1)]
@model('lf_rw', ground=False)
def _(m):
    for i in range(7): l = 0.52 - 0.05 * abs(i - 1.5); a = -0.15 + i * 0.2; m.add(prism([(0, -0.02), (l * 0.8, -0.034), (l, 0.0), (l * 0.8, 0.034), (0, 0.02)], 0.01, 0).rot(PI / 2, -a, 0).at(0.04 + 0.03 * i * 0.2, 0.004 * i, 0.02 + 0.012 * i), 0x2a2834 if i % 2 else 0x201e2a, 0x0e0c14, spec=0.3)
    m.add(ell(0.13, 0.012, 0.03, 0.15, 0.02, 0.07), 0x2e2c3a, 0x14121c, spec=0.3)
def hand(key, st, st2, mos, mos2):
    @model(key, ground=False, reach=2.0)
    def _(m):   # the fist round the club's grip (the club lies along x) and the forearm that goes up out of sight
        L = [ell(0, 0.55, -0.1, 0.72, 0.62, 0.66), tube([(0.1, 0.8, -0.1), (0.5, 3.0, -0.3), (0.9, 6.0, -0.2), (1.2, 10, 0.0), (1.4, 14, 0.2), (1.8, 30, 1)], [0.55, 0.82, 1.05, 0.95, 1.2, 1.8], 14)]
        for i in range(4): x = -0.52 + i * 0.35; L += [ell(x, 0.35, 0.5, 0.18, 0.34, 0.24), ell(x, -0.15, 0.48, 0.17, 0.3, 0.2), ell(x, -0.45, 0.12, 0.16, 0.17, 0.3)]
        g = remesh(join(L), 0.1, 2, 1900).rough(0.05, 1.6, 4)
        def f(V, N): n = fbm(V, 1.6, 9, 3); r = np.clip((ridge(V, 1.4, 3) - 0.86) * 9, 0, 1)[:, None]; return mix(st2, st, np.clip(n * 1.7 - 0.35 + N[:, 1] * 0.25, 0, 1)[:, None]) * (1 - 0.65 * r)
        m.add(g, st, fn=f, wear=1.0, gr=0.35, f=(3, 3, 3), ang=48); m.add(capof(g, 0.09, 0.3, 5, 0.75, 1.1, 300), mos, mos2, f=(8, 8, 8), gr=0.4)
        for k in range(3): m.add(rope([(0.45 + 0.1 * k + math.sin(a) * 0.86, 2.5 + k * 0.5 + 0.1 * math.sin(a * 2), -0.28 + math.cos(a) * 0.86) for a in np.linspace(0, 2 * PI, 15)], 0.1, 7, 20), 0x6a4228, 0x3c2416)
hand('lf_ha', 0xa89c86, 0x5e564a, 0x4e6430, 0x2a3a1c); hand('lf_hb', 0x5a4c4a, 0x2a2226, 0x4a3a34, 0x2a1e1c); hand('lf_hc', 0xb8b4c4, 0x6a6a88, 0xf0f4ff, 0xb8c8e4)
