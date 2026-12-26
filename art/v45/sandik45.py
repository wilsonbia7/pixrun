"""V45 · chests, each with a body of its own: python sandik45.py <name>[0|1] … (0 shut, 1 open)"""
import bpy; from parca45 import *
TR = lambda g, M: g.fn(lambda V: V @ M[:3, :3].T + M[:3, 3])
def lidm(z0, y0, a): M = np.eye(4); M[:3, :3] = rot(math.radians(a), 0, 0); M[:3, 3] = [0, y0, z0]; return M   # hinge at the back edge
def box_(it, w, h, d, th, m, n=4, y=0.0, gap=.012, sd=0, m2=None):   # four walls and a floor of real planks lying across
    q = rs(sd)
    for i in range(n):
        ph = h / n; yy = y + ph * (i + .5); mm = m2 if m2 and i % 2 else m
        for z in (d / 2 - th / 2, -d / 2 + th / 2): it.a(block(w, ph - gap, th, sd * 7 + i, .016, .012, .12).at(0, yy, z + q.uniform(-.006, .006)), mm)
        for x in (-w / 2 + th / 2, w / 2 - th / 2): it.a(block(th, ph - gap, d - th * 1.2, sd * 9 + i, .016, .012, .12).at(x, yy, 0), mm)
    it.a(cube(w - .02, .05, d - .02, .01).at(0, y + .04, 0), 'dwood')
def vault(w, r, d, m, n=9, th=.06, sq=.72, gap=.02, sd=0, x=0.0):   # staves of a round lid, half ring from front to back; hinge line at z = 0, y = 0 → centre at z = d/2
    G = []
    for i in range(n):
        a0, a1 = PI * i / n + gap / 2, PI * (i + 1) / n - gap / 2; p = lambda a, r_: (-math.cos(a) * r_ * d / 2 / r, math.sin(a) * r_ * sq)
        o = [p(a0, r), p((a0 + a1) / 2, r * 1.012), p(a1, r)]; i_ = [p(a1, r - th), p(a0, r - th)]; g = prism([(z, y) for z, y in o + i_][::-1], w, .012, 1); g = g.rot(0, PI / 2, 0); G.append(g.at(x, 0, 0))
    return G
def rivs(it, pts, r=.032, m='gold'):
    for p in pts: it.a(sphere(r, 2).sc(1, 1, .7).at(*p), m)
def hoard(it, w, d, y, sd=1, em='e_gold', n=90, extra=True):   # what lies inside
    q = rs(sd); it.a(cube(w, .1, d, .02).at(0, y - .06, 0), 'amber')
    for i in range(n): x, z = q.uniform(-w / 2, w / 2) * .94, q.uniform(-d / 2, d / 2) * .92; hh = .16 * (1 - (2 * x / w) ** 2) * (1 - .4 * (2 * z / d) ** 2); it.a(lathe([(.005, 0), (.075, 0), (.082, .012), (.075, .026), (.05, .022), (.005, .022)], 14).rot(q.uniform(-.8, .8), q.uniform(0, 6), q.uniform(-.8, .8)).at(x, y + hh * q.uniform(.5, 1.1), z), 'gold')
    if extra:
        for k, (x, z, m) in enumerate(((-.45, .1, 'ruby'), (.1, .16, 'turq'), (.5, .02, 'violet'))): it.a(crystal(.16, .085, 6, k, .5).rot(.5, .2, k - 1).at(x * w / 1.6, y + .12, z), m)
def keskin(it, op):   # KESKİN SANDIK: an arms trunk: long oak planks, steel hoops that end in blades, two sabres crossed on its face
    w, h, d = 2.1, .62, .86; box_(it, w, h, d, .07, 'wood', 4, sd=2)
    for x in (-.78, .78):
        it.a(cube(.17, h + .06, d + .07, .025, 2, 9).at(x, h / 2, 0) if not op else cube(.17, h + .06, .06, .02, 2, 9).at(x, h / 2, d / 2 + .01), 'iron'); rivs(it, [(x + k * .05, y, d / 2 + .05) for y in (.10, .30, .52) for k in (-1, 1)], .024, 'steel')
        it.a(pr([(-.085, 0), (.085, 0), (0, -.17)], .05, .008).at(x, .0, d / 2 + .03), 'steel')
    for x in (-1, 1): it.a(cube(.05, h * .96, .13, .015).at(x * w / 2, h / 2, d / 2 - .03), 'iron'); it.a(cube(.13, .09, .09, .02).at(x * (w / 2 - .02), .05, d / 2), 'iron'); it.a(torus(.12, .026, 16, 7).rot(0, PI / 2, 0).at(x * (w / 2 + .05), .34, 0), 'steel')
    it.a(cube(w + .03, .08, .05, .015).at(0, .045, d / 2 + .01), 'iron')
    i0 = len(it.P)   # the sabres
    for s in (1, -1):
        j = len(it.P); bl(it, [(-.02, .10), (-.05, .5), (.04, .86), (.20, 1.14)], [.062, .066, .07, .055, .004], .03, 'steel', 'edge', None, one=True); it.a(cube(.22, .05, .07, .015).at(0, .08, 0), 'gold'); it.a(tube([(0, -.2, 0), (0, .08, 0)], .035, 9), 'red'); it.a(sphere(.05, 2).at(0, -.22, 0), 'gold')
        for g, _, _ in it.P[j:]:
            if s < 0: g.V[:, 0] *= -1; g.F = [f[::-1] for f in g.F]
            g.rot(0, 0, -s * .98).at(-s * .46, .10, d / 2 + .085 + (.05 if s > 0 else 0))
    M = lidm(-d / 2, h + .03, -104 if op else 0); j = len(it.P)
    for g in vault(w + .02, .46, d + .04, 'wood', 9, .07, .74): it.a(g.at(0, 0, d / 2), 'wood')
    for x in (-w / 2 + .015, w / 2 - .015): it.a(prism([(math.cos(a) * d / 2 * .93, math.sin(a) * .46 * .70) for a in np.linspace(0, PI, 15)], .05, .01, 1).rot(0, PI / 2, 0).at(x, 0, d / 2), 'dwood')
    for x in (-.78, .78): [it.a(g.at(0, .0, d / 2), 'iron', 60) for g in vault(.17, .49, d + .10, 'iron', 12, .06, .76, 0, x=x)]; rivs(it, [(x, math.sin(a) * .385, d / 2 + math.cos(a) * .485) for a in (.35, .8, 1.25)], .026, 'steel')
    for z in (.0, d + .01): it.a(cube(w + .05, .075, .05, .012).at(0, .02, z), 'iron')
    for k in range(3): it.a(pr([(-.07, 0), (.07, 0), (.02, .24), (-.02, .24)], .04, .006).at((k - 1) * .42, .33, d / 2), 'steel')   # a ridge of blades
    it.a(cube(.26, .30, .07, .03).at(0, -.02, d + .04), 'steel'); gem(it, 0, .02, d + .09, .065, 'ruby', 'gold'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .2, d - .2, h - .06)
def zirh(it, op):   # ZIRH SANDIĞI: a chest in armour: rows of laced plates, shoulder guards over its ends, a war mask for a lock
    w, h, d = 1.7, .78, .95; it.a(cube(w - .06, h, d - .06, .03).at(0, h / 2, 0), 'dleather') if not op else box_(it, w - .04, h, d - .04, .08, 'dwood', 3)
    def scale(ww, hh): return pr([(-ww / 2, hh / 2), (-ww / 2, -hh * .28), (-ww * .3, -hh * .47), (0, -hh * .54), (ww * .3, -hh * .47), (ww / 2, -hh * .28), (ww / 2, hh / 2)], .035, .01)
    def rows(n, m, L, f, y0, dy, ln):   # plates laid like tiles along a face
        for r in range(n):
            for c in range(m): x = (c + .5) / m * L - L / 2; it.a(f(scale(L / m * .93, ln).rot(-.16, 0, 0).at(x, y0 + r * dy, .03 + .008 * (c % 2))), 'steel' if r % 2 else 'dsteel'); it.a(f(sphere(.02, 1).at(x, y0 + r * dy + ln * .32, .075)), 'gold')
            it.a(f(tube(line((-L / 2, y0 + r * dy + ln * .20, .068), (L / 2, y0 + r * dy + ln * .20, .068), 8), .017, 6)), 'red')
    rows(3, 9, w, lambda g: g.at(0, 0, d / 2), .20, .23, .31)
    for s in (1, -1): rows(3, 5, d, lambda g, s=s: g.rot(0, s * PI / 2, 0).at(s * w / 2, 0, 0), .20, .23, .31)
    for x in (-1, 1): it.a(cube(.13, h + .08, .13, .035).at(x * (w / 2), h / 2, d / 2), 'gold'); it.a(lathe([(.005, 0), (.13, 0), (.16, .06), (.11, .15), (.005, .17)], 14).at(x * (w / 2), -.05, d / 2), 'gold')
    it.a(cube(w + .06, .09, .07, .02).at(0, .02, d / 2 + .04), 'gold')
    M = lidm(-d / 2, h + .04, -102 if op else 0); j = len(it.P); n = 11
    for g in vault(w * .82, .42, d + .06, 'dsteel', 7, .07, .9, .03): it.a(g.at(0, 0, d / 2), 'dsteel', 50)
    for i, x in enumerate(np.linspace(-.42, .42, 4)): [it.a(g.at(0, 0, d / 2), 'red' if 0 else 'steel', 60) for g in vault(.05, .45, d + .10, 's', 12, .05, .92, 0, x=x * w / 1.3)]
    for s in (1, -1):   # pauldrons: four plates, one over the other, a gold lip
        for r in range(4): R_ = .53 - .035 * r; x = s * (w / 2 - .20 + .13 * r); G = vault(.20, R_, d + .24 - .05 * r, 's', 12, .05, .92, 0, x=x); [it.a(g.at(0, -.03 * r, d / 2), 'steel' if r % 2 else 'dsteel', 60) for g in G]; r in (0, 3) and [it.a(g.at(0, -.03 * r, d / 2), 'gold', 60) for g in vault(.045, R_ + .022, d + .29 - .05 * r, 's', 12, .05, .92, 0, x=x - s * .09 if r == 0 else x + s * .1)]
        for k in range(3): a = .55 + k * .5; it.a(tube([(s * w * .43, math.sin(a) * .48, d / 2 + math.cos(a) * .58), (s * w * .47, math.sin(a) * .70, d / 2 + math.cos(a) * .80)], [.06, .004], 9), 'gold')
    it.a(cube(w * .84, .09, .08, .02).at(0, .03, d + .03), 'gold')
    z = d + .10; F = [sphere(.23, 3).sc(1, 1.12, .55).at(0, .06, z - .02), sphere(.12, 3).sc(.8, 1.5, .8).at(0, .02, z + .09), tube(spline([(-.2, .19, z + .04), (-.1, .15, z + .13), (0, .10, z + .13), (.1, .15, z + .13), (.2, .19, z + .04)], 4), .042, 9)]; it.a(remesh(F, .018, 5, 6000), 'gold', 60)
    for s in (1, -1): it.a(sphere(.045, 2).sc(1.3, .7, .6).at(s * .10, .08, z + .10), 'e_red'); it.a(tube(spline([(s * .20, .20, z), (s * .36, .30, z), (s * .40, .50, z)], 5), [.055] * 5 + [.035] * 4 + [.006] * 3, 8), 'horn')
    it.a(torus(.14, .03, 18, 8).at(0, -.24, z + .05), 'steel'); it.a(sphere(.07, 2).at(0, -.11, z + .06), 'gold'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .25, d - .25, h - .06)
def tengri(it, op):   # TENGRİ SANDIĞI: an ark of the sky: night-blue stone in gold, an eagle folded over the lid, stars that burn, the sun in the moon
    w, h, d = 1.62, .72, .96; f = lambda V: V * np.stack([1 + .11 * np.clip(V[:, 1] / h, 0, 1.0), np.ones(len(V)), 1 + .13 * np.clip(V[:, 1] / h, 0, 1.0)], -1)
    if op: j0 = len(it.P); [it.a(cube(w, h, .07, .02, 2, .2).at(0, h / 2, s * (d / 2 - .035)), 'lapis') for s in (1, -1)]; [it.a(cube(.07, h, d, .02, 2, .2).at(s * (w / 2 - .035), h / 2, 0), 'lapis') for s in (1, -1)]; it.a(cube(w - .04, .05, d - .04, .01).at(0, .05, 0), 'black')
    else: j0 = len(it.P); it.a(cube(w, h, d, .03, 2, .2).at(0, h / 2, 0), 'lapis')
    F = lambda g: g.at(0, 0, d / 2); B = lambda s: (lambda g: g.rot(0, s * PI / 2, 0).at(s * w / 2, 0, 0))
    for L, P in ((w, F), (d, B(1)), (d, B(-1))):   # frames, a scroll in each corner, stars between
        for y in (.05, h - .04): it.a(P(cube(L + .05, .09, .07, .022, 2, 9).at(0, y, .02)), 'gold')
        for s in (1, -1):
            it.a(P(cube(.10, h, .07, .022, 2, 9).at(s * L / 2, h / 2, .02)), 'gold')
            for u in (1, -1): it.a(P(curl(.13, .03, math.radians(90 * u), math.radians(90 * u + 400 * u), .027, (s * (L / 2 - .20), h / 2 + u * .155, .03), s, 26, .5, seg=7)), 'gold')
        for k, (x, y, r) in enumerate([(-.30, .47, .055), (.30, .47, .055), (-.21, .22, .04), (.21, .22, .04)] if L == w else [(0, .36, .07), (0, .14, .035), (0, .58, .035)]): it.a(P(pr([(0, r * 1.7), (r * .35, r * .35), (r * 1.7, 0), (r * .35, -r * .35), (0, -r * 1.7), (-r * .35, -r * .35), (-r * 1.7, 0), (-r * .35, r * .35)], .03, .003).at(x, y, .01)), 'e_cyan')
    it.xf(lambda g: g.fn(f), j0)
    for x in (-1, 1): it.a(curl(.17, .05, math.radians(80), math.radians(-250), .07, (x * w * .50, .02, d / 2 + .02), x, 26, .5, seg=10, rib=8), 'gold')
    M = lidm(-d * .565, h + .04, -100 if op else 0); j = len(it.P); W2, D2 = w * 1.12, d * 1.13
    for g in vault(W2, .52, D2, 's', 14, .07, .84, 0): it.a(g.at(0, 0, D2 / 2), 'lapis', 60)
    for x in (-W2 / 2 + .03, W2 / 2 - .03): it.a(prism([(math.cos(a) * D2 / 2 * .93, math.sin(a) * .52 * .80) for a in np.linspace(0, PI, 19)], .05, .01, 1).rot(0, PI / 2, 0).at(x, 0, D2 / 2), 'lapis'); [it.a(g.at(0, 0, D2 / 2), 'gold', 60) for g in vault(.10, .555, D2 + .07, 's', 14, .06, .85, 0, x=x)]
    it.a(cube(W2 + .06, .11, .08, .025, 2, 9).at(0, .03, D2 + .02), 'gold'); it.a(cube(W2 + .06, .11, .08, .025, 2, 9).at(0, .03, -.02), 'gold')
    for s in (1, -1):   # the wings lie over the vault
        for r in range(3):
            for i in range(7 - r):
                t = i / (6 - r); L_ = [.92, .60, .36][r] * (1 - .35 * t); g = feather(L_, .17, .03).fn(lambda V: V * [1, 1, 1]); a = math.radians(-16 + 62 * t); g = g.rot(0, 0, a); u, v = g.V[:, 0] + .10, g.V[:, 1] + .03 + .05 * i; z_ = g.V[:, 2]; th = np.clip(.50 + v * 1.55, .05, 2.6); R_ = .555 + .035 * r + .012 * (i % 2) + z_ + .02
                g.V = np.stack([s * u, np.sin(th) * R_ * .86, D2 / 2 + np.cos(th) * R_ * D2 / 1.04], -1); it.a(g if s > 0 else g.flip(), ['silver', 'gold', 'silver'][r])
    z = D2 + .02; it.a(remesh([sphere(.19, 3).sc(1, .95, 1).at(0, .47, z - .04), sphere(.20, 3).sc(1.05, 1.3, .7).at(0, .24, z - .02)], .018, 5, 5000), 'silver', 60)   # the eagle looks down over the lock: brow, eyes, a hooked beak
    for i in range(7): a_ = (i - 3) * .30; it.a(feather(.30, .13, .03).rot(0, 0, -PI / 2 + a_).at(math.sin(a_) * .08, .32, z + .10 - .02 * abs(i - 3)), 'gold' if i % 2 else 'silver')
    it.a(tube(spline([(0, .50, z + .10), (0, .49, z + .24), (0, .40, z + .32), (0, .27, z + .27)], 5), np.interp(np.linspace(0, 1, 16), [0, .35, .7, 1], [.105, .095, .06, .006]), 12), 'gold', 60)
    for s in (1, -1): it.a(tube(spline([(s * .03, .53, z + .16), (s * .11, .58, z + .13), (s * .20, .60, z + .02)], 4), [.032] * 9, 8), 'gold'); it.a(sphere(.040, 2).at(s * .105, .515, z + .125), 'e_cyan')
    sun(it, 0, -.10, z + .06, .15, 14, 'gold', 'e_cyan', .045)
    it.a(lathe([(.005, 0), (.17, 0), (.14, .05), (.07, .09), (.055, .16), (.09, .20), (.005, .22)], 20).at(0, .43, D2 / 2), 'gold'); it.a(moon(.25, .13, .09).at(0, .89, D2 / 2), 'gold'); it.a(sphere(.105, 3).at(0, .94, D2 / 2), 'e_cyan'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .1, d - .1, h - .05)
if __name__ == '__main__':
    for a in sys.argv[1:]: n, op = a[:-1], a[-1] == '1'; it = It(); globals()[n](it, op); shot(it, os.path.join(W_, 's_' + a), (300, 270), int(os.environ.get('SS', '4')), view=(-27, 21), smp=20, front=190); print(a, len(it.P))
