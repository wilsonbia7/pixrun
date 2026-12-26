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
# ---------- V45 second set: shafts, axe leaves, stars, beasts ----------
LONG = [0.0]   # extra shaft below the grip: 0 for the picture, more for the thing in the hero's hand
def star(it, x, y, z, s, m='e_cyan', d=.03): it.a(pr([(0, .13 * s), (.032 * s, .03 * s), (.075 * s, 0), (.032 * s, -.03 * s), (0, -.13 * s), (-.032 * s, -.03 * s), (-.075 * s, 0), (-.032 * s, .03 * s)], d, .003).at(x, y, z), m)
def rhomb(it, x, y, z, w, h, m, d=.03): it.a(pr([(0, h), (w, 0), (0, -h), (-w, 0)], d, .004).at(x, y, z), m)
def cyl(it, y0, y1, r, m, r2=None, x=0, n=16): it.a(tube([(x, y0, 0), (x, (y0 + y1) / 2, 0), (x, y1, 0)], [r, (r + (r2 or r)) / 2, r2 or r], n), m)
def shaft(it, y0, y1, r=.075, m='wood', bent=.0, sd=1):
    q = rs(sd); y0 -= LONG[0]; n = 7; it.a(tube(spline([(q.uniform(-bent, bent) * (0 < i < n - 1), y0 + (y1 - y0) * i / (n - 1), 0) for i in range(n)], 3), r, 12), m)
    if bent: [it.a(sphere(r * 1.18, 2).sc(1, .7, 1).at(0, y0 + (y1 - y0) * t, 0), m) for t in (.22, .48, .7)]
def band(it, y, r, m='bronze', h=.08, x=0): it.a(lathe([(.01, -h), (r, -h), (r * 1.16, -h * .5), (r * 1.16, h * .5), (r, h), (.01, h)], 18).at(x, y, 0), m)
def leaf(it, P, m, e, k=1, d=.13, groove=None, x=0, y=0):   # a cutting leaf (axe): P = [root top … edge arc … root bottom]; edge arc given apart
    (rt, arc, rb) = P; A = spline([(a, b, 0) for a, b in arc], 5)[:, :2]; c = np.array([rt[0], (rt[1] + rb[1]) / 2]); I = c + (A - c) * .84
    B = np.array([rt] + I.tolist() + [rb]); g = pr([tuple(q) for q in B], d, .02); n = len(A); V = []; F = []
    for s in (1, -1):
        b = len(V); V += [(I[i][0], I[i][1], s * d * .40) for i in range(n)] + [(A[i][0], A[i][1], 0) for i in range(n)]; F += [[b + i, b + i + 1, b + n + i + 1, b + n + i] for i in range(n - 1)]
    h = Geo(np.array(V), F)
    for q, mt in ((g, m), (h, e)):
        q.V[:, 0] *= k; it.a((q if k > 0 else q.flip()).at(x, y, 0), mt)
    if groove: J = c + (A - c) * .62; [it.a((lambda t: (t if k > 0 else t.flip()))(tube([(p[0] * k, p[1], s * d * .52) for p in J], .018, 6)).at(x, y, 0), groove) for s in (1,)]
def eagle(it, x=0, y=0, z=0, s=1.0, k=1, m='silver', beak='gold', eye='e_gold', neck=True):   # an eagle's head from the side, looking to k
    f = lambda g: (lambda h: (h if k > 0 else h.flip()))(g.fn(lambda V: V * [k, 1, 1])).sc(s).at(x, y, z); it.a(f(remesh([sphere(.24, 3).sc(1.08, .95, .85), sphere(.22, 3).sc(.95, 1.3, .8).at(-.06, -.24, 0)], .02, 5, 4000)), m, 60)
    it.a(f(tube(spline([(.14, .02, 0), (.32, .05, 0), (.46, -.04, 0), (.47, -.20, 0)], 5), np.interp(np.linspace(0, 1, 16), [0, .35, .75, 1], [.15, .12, .07, .005]), 12)), beak, 60); it.a(f(tube(spline([(-.02, .13, .16), (.12, .13, .17), (.24, .09, .12)], 4), [.035] * 9, 8)), beak); it.a(f(sphere(.05, 2).at(.10, .05, .185)), eye)
    if neck: [it.a(f(feather(.30 + .05 * (i % 2), .13, .04).rot(0, 0, math.radians(200 + 20 * i)).at(-.10 + .035 * i, -.26 + .02 * abs(i - 2) - .03 * i, .10 + .012 * i)), m) for i in range(5)]
def snake(it, x=0, y=0, z=0, s=1.0, a=0, m='turq', eye='e_gold', fang='bone', tongue=True, open_=True):   # a serpent's head from above, looking up
    f = lambda g: g.sc(s).rot(0, 0, math.radians(a)).at(x, y, z); it.a(f(remesh([sphere(.17, 3).sc(1.15, 1, .7), sphere(.13, 3).sc(.85, 1.35, .7).at(0, .20, .01)], .018, 5, 3000)), m, 60)
    for k in (1, -1): it.a(f(sphere(.042, 2).at(k * .115, .13, .085)), eye); it.a(f(tube(spline([(k * .05, .06, .13), (k * .13, .14, .13), (k * .09, .28, .08)], 4), .022, 6)), m); open_ and it.a(f(tube(spline([(k * .07, .34, .0), (k * .09, .44, .02), (k * .05, .52, .0)], 4), [.03, .03, .028, .024, .02, .016, .012, .008, .002], 7)), fang)
    if tongue: it.a(f(tube([(0, .34, .0), (0, .52, .02)], .018, 6)), 'red'); [it.a(f(tube([(0, .52, .02), (k * .07, .62, .02)], [.017, .004], 6)), 'red') for k in (1, -1)]
def ram(it, x=0, y=0, z=0, s=1.0, m='gold', horn='bronze', eye='e_gold', R0=.30):   # a ram's face, horns curled at the sides
    f = lambda g: g.sc(s).at(x, y, z); it.a(f(remesh([sphere(.20, 3).sc(1, 1, .8).at(0, .10, 0), sphere(.14, 3).sc(.95, 1.5, .9).at(0, -.14, .06), sphere(.10, 3).sc(1.1, .8, .8).at(0, -.30, .08)], .018, 5, 4000)), m, 60)
    for k in (1, -1): it.a(f(curl(R0, .06, math.radians(110), math.radians(-300), .095, (k * .30, .06, .04), k, 34, .25, rib=12)), horn); it.a(f(sphere(.04, 2).sc(1.3, .8, .8).at(k * .11, .07, .15)), eye); it.a(f(sphere(.022, 1).at(k * .05, -.32, .15)), 'black')
def dragon(it, x=0, y=0, z=0, s=1.0, m='ruby', horn='gold', eye='e_gold', k=1):   # a serpent-dragon's head from the side, jaws open to k
    f = lambda g: (lambda h: (h if k > 0 else h.flip()))(g.fn(lambda V: V * [k, 1, 1])).sc(s).at(x, y, z); T_ = lambda P, r: tube(spline([(a, b, c) for a, b, c in P], 5), np.interp(np.linspace(0, 1, 5 * (len(P) - 1) + 1), np.linspace(0, 1, len(r)), r), 12)
    it.a(f(remesh([sphere(.22, 3).sc(1.1, .95, .8), T_([(.05, .06, 0), (.34, .08, 0), (.56, .10, 0), (.66, .16, 0)], [.16, .12, .10, .06]), T_([(.04, -.10, 0), (.28, -.22, 0), (.48, -.22, 0)], [.12, .08, .04])], .018, 5, 5000)), m, 60)
    it.a(f(T_([(-.06, .16, .08), (-.28, .34, .10), (-.56, .36, .08), (-.70, .50, .06)], [.07, .06, .04, .005])), horn); it.a(f(T_([(-.12, .02, .10), (-.32, .08, .12), (-.48, .02, .10)], [.05, .04, .005])), horn); it.a(f(sphere(.045, 2).sc(1.3, .8, 1).at(.10, .12, .165)), eye)
    for i, (px, t) in enumerate(((.56, 1), (.44, .7), (.32, .6))): it.a(f(tube([(px, .02, .05), (px - .02, .02 - .12 * t, .05)], [.03, .003], 7)), 'bone')
    it.a(f(tube([(.44, -.18, .04), (.43, -.06, .04)], [.026, .003], 7)), 'bone')
def bolt(it, x, y, z, s, m='e_cyan', a=0): it.a(pr([(.05, .5), (-.14, .02), (-.02, .04), (-.08, -.5), (.15, .10), (.03, .08), (.16, .5)], .04, .004).sc(s).rot(0, 0, a).at(x, y, z), m)
def flame(it, x, y, z, s, m='e_gold', sd=0):
    for i, (dx, h, r) in enumerate(((0, 1, .20), (-.16, .62, .13), (.17, .70, .14))): it.a(tube(spline([(x + dx * s * .6, y, z), (x + dx * s * 1.2, y + .28 * h * s, z), (x + (dx * .5 + .05) * s, y + .66 * h * s, z), (x + (dx + .10) * s, y + h * s, z)], 4), [r * s * q for q in (.6, .85, 1, 1, .95, .85, .72, .58, .44, .32, .2, .1, .01)], 10), 'e_red' if i else m, 60)
