"""Buttons of carved wood, stitched leather and woven cloth. python ui2.py <name…> ; one unit = one art pixel"""
import sys; sys.path[:0] = ['/home/user/pixrun/art']; import ui as U; from ui import *; from oba import horns, cloth, quad
U.OUT = 'w'; U.KP = 4
U.SIZE.update(kos=(168, 58), bar=(270, 52), tagl=(92, 30), tagr=(76, 30))
def lea(c, c2):   # quiet leather: broad worn patches and a fine grain
    m = mat(c, .55, c2=c2, sc=.06, bump=.35); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25; return m
def rr(w, h, r, d=0, n=6):   # a rounded board, pulled in by d
    w, h, r = w - 2 * d, h - 2 * d, max(.5, r - d); return [(sx * (w / 2 - r) + r * math.cos(math.radians(a0 + 90 * i / n)), sz * (h / 2 - r) + r * math.sin(math.radians(a0 + 90 * i / n))) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for i in range(n + 1)]
def woodm(c=0x8a5430, c2=0x4a2814):
    k = ('wd', c, c2)
    if k in MATS: return MATS[k]
    m = mat(c, .62, c2=c2, sc=.10, bump=.9, stretch=(.35, 1, 3.2)); MATS[k] = m; return m
def stitches(P, m, step=4.6, ln=2.6, y=2, r=.62):
    P = P + [P[0]]; d = 0
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        while d < L: a = d / L; b = min(1, (d + ln) / L); tube([(x0 + (x1 - x0) * a, -y, z0 + (z1 - z0) * a), (x0 + (x1 - x0) * b, -y, z0 + (z1 - z0) * b)], r, m, 6); d += step
        d -= L
def tassel(x, z, L=20, c=0xb8261e, n=9):
    ball(x, -4, z, 2.6, GOLD(), n=12); cyl(x, -4, z - 3.4, 2.2, 2.4, GOLD(), n=14)
    for i in range(n): q = (i - (n - 1) / 2) / n; tube([(x + q * 3.2, -4 - (i % 2), z - 4), (x + q * 6.4, -4 - (i % 2), z - 4 - L * .55), (x + q * 7.2 + .8 * math.sin(i * 2), -4 - (i % 2), z - 4 - L * (.92 + .08 * math.sin(i * 5)))], .85, mat(c if i % 2 else 0x86161a, .85, c2=0x5c0e14, sc=.5), 6)
def corner(w, h, s, m):   # gold fittings on a board's corners
    for q in (-1, 1):
        for k in (-1, 1): X, Z_ = q * w / 2, k * h / 2; loft([([(X + q * 1.2, Z_ + k * 1.2), (X - q * s, Z_ + k * 1.2), (X - q * s * .72, Z_ - k * s * .30), (X - q * s * .30, Z_ - k * s * .72), (X + q * 1.2, Z_ - k * s)][::q * k], y) for y in (0, 4.6)], m); rivet(X - q * 2.8, Z_ - k * 2.8, 1.35, GOLD(), 5)
STI = lambda: mat(0xf0d8a4, .9, c2=0xc8a468, sc=.8)
def kos():
    w, h = 140, 40; loft([(rr(w, h, 5), 0), (rr(w, h, 5), 2.6), (rr(w, h, 5, 1.6), 4), (rr(w, h, 5, 5.2), 4), (rr(w, h, 5, 6.2), 2.4)], woodm(), cap=False); loft([(rr(w, h, 5, 5.6), 1.8), (rr(w, h, 5, 7.6), 2.8), (rr(w, h, 5, 12), 3.4)], lea(0xa82a22, 0x7c1a1c)); stitches(rr(w, h, 5, 8.6), STI(), y=3.5)
    for q in (-1, 1): horns2_side(q * (w / 2 - 21), 0, 6.6, GOLD(), 3.9, .85, q)
    corner(w, h, 11, metal(0xd89a44, 0x9a6224, .42, .3)); [tassel(q * (w / 2 + 5.5), 6, 19) for q in (-1, 1)]; [tube([(q * (w / 2 - 2), -2, 9), (q * (w / 2 + 5.5), -4, 8)], .9, STI(), 6) for q in (-1, 1)]; lightsUI(.46)
def bar():
    w = 276; loft([(rr(w, 40, 1), 0), (rr(w, 40, 1, 1), 1.5)], lea(0x6a4028, 0x4a2a1a)); obj_ = [o for o in bpy.data.objects][-1]; obj_.location.z = -6
    B = cloth('kil', horns(12, 0x8a1e22, 0xf0c874, 0x1c3a52), bump=.2); quad([(-138, -3, 12.5), (138, -3, 12.5), (138, -3, 24), (-138, -3, 24)], B)
    for z in (12, 24.4): tube([(-138, -3.4, z), (138, -3.4, z)], .95, woodm(0x7a4626, 0x40200e), 8)
    for x in range(-134, 138, 6): tube([(x, -1.8, 8.6), (x + 3.2, -1.8, 8.6)], .6, STI(), 6)
    lightsUI(.42)
def tag(w, h):
    loft([(rr(w, h, 6), 0), (rr(w, h, 6), 1.6), (rr(w, h, 6, 1.4), 2.8), (rr(w, h, 6, 6), 3.2)], lea(0x5a3826, 0x40261a)); stitches(rr(w, h, 6, 3.6), STI(), 4.2, 2.3, 3.2, .55); lightsUI(.46)
def tagl(): tag(84, 24)
def tagr(): tag(70, 24)
if __name__ == '__main__':
    for n in sys.argv[1:]: U.__dict__[n] = globals()[n]; U.render(n, 40)
