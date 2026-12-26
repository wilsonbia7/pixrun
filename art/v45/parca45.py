"""V45 · the shapes gear is made of: forged blades with their own bright edge, wings of laid feathers, beasts' heads, curled horns, wrapped grips, tassels"""
from kit45 import *
def pr(p, d, b=.012, s=1): return prism(p, d, b, s)
def bl(it, C, W, T=.07, m='steel', e='edge', full=None, nick=0, one=False, sd=1, sub=8, ew=.24):
    """a blade along C (x, y) with half widths W: hollow-ground faces, the cutting edge a strip of its own; full: stuff of the groove; one: only the right side cuts"""
    P = spline([(x, y, 0) for x, y in C], sub); n = len(P); q = rs(sd); w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(W)), W); Tn, _, _ = frames(P); Nn = np.stack([Tn[:, 1], -Tn[:, 0], Tn[:, 2] * 0], 1); t = T * np.minimum(1, (n - 1 - np.arange(n)) / 5 + .1)
    nk = np.ones(n)
    if nick:
        for i in q.choice(np.arange(4, n - 5), nick, False): nk[i] = 1 - q.uniform(.10, .22)
    def strip(us, hs, mt, ang=20, z0=0):
        k = len(us)
        for sg in (1, -1):
            V = np.array([P[i] + Nn[i] * u * w[i] * (nk[i] if abs(u) > .9 and (u > 0 or not one) else 1) + [0, 0, sg * h * t[i]] for i in range(n) for u, h in zip(us, hs)]); F = [[i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j] for i in range(n - 1) for j in range(k - 1)]; it.a(Geo(V, F), mt, ang)
    a = 1 - ew; L = [-1, -.9] if one else [-a]; H = [.5, .72] if one else [.55]
    strip(L + ([-.24, -.14, .14, .24] if full else [-.1, .1]) + [a], H + ([1, .62, .62, 1] if full else [1, 1]) + [.55], m); strip([a, 1], [.55, .0], e)
    if not one: strip([-1, -a], [.0, .55], e)
    if full: strip([-.13, .13], [.66, .66], full)
    return P, Nn, w
def feather(L, w, d=.03, tip=.75): return pr([(0, -w * .35), (L * .35, -w * .5), (L * tip, -w * .46), (L, w * .1), (L * .86, w * .42), (L * .4, w * .5), (0, w * .35)], d, .01)
def wing(it, s, x, y, z, L=1.0, n=6, m='gold', m2=None, a0=8, a1=74, rows=2, w=.17, k=1.0):   # feathers laid from the long tips to the short coverts
    for r in range(rows):
        ln = L * [1, .62, .36][r]; nn = n - r
        for i in range(nn):
            t = i / max(1, nn - 1); a = math.radians(a0 + (a1 - a0) * t); l = ln * (1 - .42 * (1 - t) ** 1.4 if k > 0 else 1 - .5 * t); g = feather(l, w * (1 - .12 * r), .035).rot(0, -.10, a).at(.04, .03 * i, z + .045 * r + .012 * (i % 2)); g.V[:, 0] *= s; g = g if s > 0 else g.flip(); it.a(g.at(x, y, 0), (m2 or m) if r % 2 else m)
def curl(R0, R1, t0, t1, r, c=(0, 0, 0), flip=1, n=30, tip=.25, z=0.0, seg=10, rib=0):   # a horn's spiral in the picture plane
    P = []
    for i in range(n): t = i / (n - 1); a = t0 + (t1 - t0) * t; R_ = R0 + (R1 - R0) * t ** .8; P.append((c[0] + flip * R_ * math.cos(a), c[1] + R_ * math.sin(a), c[2] + z * t))
    g = tube(P, [r * (1 - (1 - tip) * (i / (n - 1)) ** 1.3) for i in range(n)], seg, prof=(lambda t, a: 1 + .10 * np.sin(t * rib * 2 * PI)) if rib else None); return g if flip > 0 else g.flip()
def wrap(it, y0, y1, r=.085, m='leather', w=None, n=7, x=0.0):   # a grip bound on the slant, thread lying between the turns
    it.a(tube([(x, y0, 0), (x, (y0 + y1) / 2, 0), (x, y1, 0)], [r * .94, r * 1.04, r * .94], 14), m)
    k = n * 14; it.a(tube([(x + math.cos(t) * r * 1.04, y0 + (y1 - y0) * i / k, math.sin(t) * r * 1.04) for i, t in enumerate(np.arange(k + 1) / 14 * 2 * PI)], r * (.36 if w is None else .22), 6), w or m)
def gem(it, x, y, z, r, m, rim='gold', sy=1.0):
    it.a(torus(r * 1.18, r * .30, 22, 8).sc(1, sy, 1).at(x, y, z), rim); g = sphere(r, 2).sc(1, sy, .62); it.a(g.at(x, y, z + r * .1), m, 26)
def tassel(it, x, y, L=.5, r=.09, m='red', cap='gold', n=11, sway=.12):
    it.a(sphere(r * .8, 2).at(x, y, 0), cap)
    for i in range(n): a = i / n * 2 * PI; it.a(tube(spline([(x + math.cos(a) * r * .4, y - r * .4, math.sin(a) * r * .4), (x + math.cos(a) * r * 1.2 + sway * .4, y - L * .5, math.sin(a) * r * 1.2), (x + math.cos(a) * r * 1.0 + sway, y - L * (.9 + .12 * (i % 3)), math.sin(a) * r)], 4), [r * .34] * 8 + [r * .12], 6), m)
def wolf(it, x=0, y=0, z=0, s=1.0, m='dsteel', eye='e_gold', teeth='bone', mane='fur'):   # a wolf's head from the side, jaws wide toward +y: the blade comes out of the throat
    f = lambda g: g.sc(s).at(x, y, z); T_ = lambda P, r, n=12: tube(spline([(a, b, c) for a, b, c in P], 5), np.interp(np.linspace(0, 1, 5 * (len(P) - 1) + 1), np.linspace(0, 1, len(r)), r), n)
    if mane:
        for i in range(8): a = math.radians(178 + 118 * i / 7); l = .34 + .12 * (i % 2); c, q = math.cos(a), math.sin(a); it.a(f(tube(spline([(c * .18 - .03, q * .14, -.04), (c * (.22 + l * .6), q * (.18 + l * .6), -.03), (c * (.20 + l), q * (.18 + l) - .05, -.08)], 4), [.12, .13, .13, .12, .10, .08, .05, .03, .004], 7)), mane)
    H = [sphere(.27, 3).sc(1.05, 1.05, .80).at(-.05, .02, 0), T_([(-.12, .10, 0), (-.21, .40, 0), (-.27, .68, 0), (-.24, .84, 0)], [.20, .145, .12, .09]), T_([(.08, .0, 0), (.24, .26, 0), (.30, .56, 0)], [.16, .10, .06])]
    it.a(f(remesh(H, .02, 5, 7000)), m, 60); it.a(f(sphere(.075, 2).sc(1, .9, 1).at(-.29, .84, 0)), 'black')
    for zz in (.10, -.10): it.a(f(pr([(-.10, .06), (-.34, .0), (-.50, -.36), (-.16, -.16)], .07, .02).rot(0, 0, 0).at(0, 0, zz)), m)
    it.a(f(pr([(-.17, .0), (-.32, -.04), (-.42, -.25), (-.20, -.12)], .03, .006).at(0, 0, .15)), 'red')
    it.a(f(T_([(-.30, .12, .16), (-.23, .27, .19), (-.24, .42, .13)], [.05, .06, .03], 9)), m, 60); it.a(f(pr([(-.20, .16), (-.10, .24), (-.12, .33), (-.21, .28)], .06, .01).at(.01, 0, .19)), eye)
    for k, (px, py, dx, l, r) in enumerate(((-.15, .78, .23, .24, .05), (-.12, .62, .15, .15, .04), (-.08, .48, .12, .12, .036), (.27, .54, -.16, .22, .045), (.24, .40, -.11, .13, .036))): it.a(f(tube(spline([(px, py, .05), (px + dx * .6, py + .02, .07), (px + dx, py - .05, .06)], 4), [r, r, r * .9, r * .8, r * .65, r * .5, r * .35, r * .18, .003], 8)), teeth)

def sun(it, x, y, z, r, n=12, m='gold', c='e_cyan', h=.05):
    for i in range(n): a = i / n * 2 * PI; l = r * (1.65 if i % 2 == 0 else 1.35); it.a(pr([(r * .8, -r * .17), (l, 0), (r * .8, r * .17)], h, .008).rot(0, 0, a).at(x, y, z), m)
    it.a(lathe([(.005, 0), (r, 0), (r * 1.04, h * .5), (r * .9, h * 1.1), (r * .55, h * 1.3), (.005, h * 1.4)], 26).rot(PI / 2).at(x, y, z), m); gem(it, x, y, z + h * 1.4, r * .46, c, m)
def moon(R=.3, t=.13, d=.07, op=0.0): a = np.linspace(-1.95, 1.95, 26); return pr([(R * math.sin(q), -R * math.cos(q)) for q in a] + [((R * .80) * math.sin(q) , -R * .80 * math.cos(q) + t) for q in a[::-1] * .99], d, .012)
