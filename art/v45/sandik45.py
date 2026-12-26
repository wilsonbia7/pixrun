"""V45 · chests, each with a body of its own: python sandik45.py <name>[0|1] … (0 shut, 1 open)"""
import bpy; from parca45 import *; from silah45 import skull45; from esya45 import FUR; rad = math.radians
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
def agir(it, op):   # AĞIR SANDIK: not a box but an anvil that opens: hammered black iron, stone core, rings to drag it by
    w, h, d = 1.72, .74, 1.0; box_(it, w, h, d, .13, 'iron', 2, sd=5) if op else it.a(block(w, h, d, 5, .06, .05, .22).at(0, h / 2, 0), 'iron', 30)
    for x in (-1, 1):
        it.a(block(.30, h + .10, .30, 7, .05, .04, .2).at(x * (w / 2 - .02), h / 2, d / 2 - .02), 'dsteel', 30); it.a(lathe([(.005, 0), (.22, 0), (.26, .10), (.18, .24), (.005, .26)], 8).at(x * (w / 2 - .02), -.12, d / 2 - .02), 'dsteel'); it.a(torus(.20, .055, 22, 9).rot(0, PI / 2, 0).at(x * (w / 2 + .10), .32, 0), 'iron'); it.a(cube(.10, .14, .20, .03).at(x * (w / 2 + .05), .54, 0), 'dsteel')
        rivs(it, [(x * (w / 2 - .02), y, d / 2 + .15) for y in (.16, .38, .60)], .045, 'steel')
    for x in (-.32, .32): it.a(cube(.14, h + .04, .08, .025).at(x, h / 2, d / 2 + .02), 'bronze'); rivs(it, [(x, y, d / 2 + .07) for y in (.12, .34, .56)], .034, 'gold')
    M = lidm(-d / 2, h + .04, -100 if op else 0); j = len(it.P); g = block(w + .16, .30, d + .16, 6, .07, .05, .22).at(0, .17, d / 2); g.V[:, 0] *= 1 - .16 * np.clip((g.V[:, 1] - .05) / .28, 0, 1); it.a(g, 'dsteel', 30)
    for x in (-.32, .32): it.a(cube(.15, .36, d + .24, .03, 2, 9).at(x, .17, d / 2), 'bronze'); rivs(it, [(x, .37, z) for z in (.2, .5, .8)], .034, 'gold')
    it.a(cube(.92, .16, .62, .04).at(0, .38, d / 2), 'iron'); it.a(prism([(-.30, 0), (.42, 0), (.62, .20), (.36, .20), (.30, .14), (-.24, .14)], .34, .03, 2).at(-.04, .46, d / 2), 'steel')   # the anvil on its lid
    for s in (1, -1): it.a(tube([(-s * .20, .66, d / 2 + .02 * s), (s * .34, 1.02, d / 2 + .02 * s)], .035, 8), 'wood'); it.a(cube(.17, .20, .30, .03).rot(0, 0, -s * .98).at(s * .36, 1.04, d / 2 + .02 * s), 'steel' if s > 0 else 'dsteel')
    ram(it, 0, .10, d + .10, .72, 'bronze', 'horn', 'e_gold', .27); it.a(torus(.12, .03, 18, 8).at(0, -.20, d + .22), 'gold'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .3, d - .3, h - .06)
def okcu(it, op):   # OKÇU SANDIĞI: a rider's quiver-case: birch bark stitched to leather, antlers, arrows stowed across the lid
    w, h, d = 2.0, .60, .82; box_(it, w, h, d, .07, 'felt', 1, sd=3) if op else it.a(cube(w, h, d, .06).at(0, h / 2, 0), 'felt'); q = rs(4)
    for i in range(16): y = q.uniform(.10, h - .10); x = q.uniform(-w / 2 + .3, w / 2 - .3); it.a(cube(q.uniform(.10, .26), .022, .02, .004).at(x, y, d / 2 + .004), 'dwood')
    for x in (-1, 1):
        it.a(cube(.24, h + .05, d + .06, .05, 2, 9).at(x * (w / 2 - .10), h / 2, 0) if not op else cube(.24, h + .05, .07, .03).at(x * (w / 2 - .10), h / 2, d / 2 + .01), 'leather'); [it.a(tube([(x * (w / 2 - .26), y, d / 2 + .02), (x * (w / 2 - .17), y + .05, d / 2 + .05)], .018, 6), 'red') for y in np.linspace(.07, h - .1, 6)]; it.a(torus(.11, .032, 18, 8).rot(0, PI / 2, 0).at(x * (w / 2 + .04), .34, 0), 'bronze')
        it.a(tube(spline([(x * .52, .06, d / 2 + .05), (x * .60, .30, d / 2 + .07), (x * .46, .48, d / 2 + .07), (x * .34, .56, d / 2 + .05)], 5), np.linspace(.055, .012, 16), 9), 'horn'); [it.a(tube([(x * a, b, d / 2 + .07), (x * (a + .14), b + .16, d / 2 + .07)], [.036, .005], 7), 'horn') for a, b in ((.58, .20), (.55, .38))]
    it.a(cube(w - .3, .07, .05, .015).at(0, .06, d / 2 + .02), 'leather'); M = lidm(-d / 2, h + .03, -104 if op else 0); j = len(it.P)
    for g in vault(w * .98, .40, d + .04, 's', 1, .07, .60): pass
    it.a(prism([(math.cos(a) * d / 2 * 1.03, math.sin(a) * .26) for a in np.linspace(0, PI, 17)], w * .98, .02, 2).rot(0, PI / 2, 0).at(0, 0, d / 2), 'leather', 60)
    for x in (-.80, .80): it.a(prism([(math.cos(a) * (d / 2 * 1.03 + .03), math.sin(a) * .295) for a in np.linspace(0, PI, 17)], .16, .015, 2).rot(0, PI / 2, 0).at(x, 0, d / 2), 'dleather', 60); rivs(it, [(x, math.sin(a) * .30, d / 2 + math.cos(a) * .45) for a in (.5, 1.0, 1.5)], .03, 'gold')
    for i, (dy, dz) in enumerate(((.31, .14), (.35, .28), (.36, .44), (.33, .60))):   # the arrows
        it.a(tube([(-.92, dy, dz), (.86, dy, dz)], .026, 8), 'wood'); it.a(pr([(.0, .075), (.22, 0), (0, -.075), (.04, 0)], .05, .008).rot(-.5, 0, 0).at(.86, dy, dz), 'steel'); [it.a(pr([(0, .02), (.30, .02), (.24, .11), (-.05, .11)], .02, .004).rot(a, 0, 0).at(-.92, dy, dz), ['red', 'blue', 'red', 'bone'][i]) for a in (0, 1.6, -1.6)]
    for x in (-.42, .42): it.a(tube([(x, .20, .06), (x, .40, .20), (x, .43, .44), (x, .38, .66), (x, .18, .82)], .042, 8), 'red')
    it.a(cube(.26, .30, .07, .05).at(0, -.02, d + .04), 'bronze'); eagle(it, 0, .10, d + .12, .60, 1, 'bronze', 'gold', 'e_gold', False); gem(it, 0, -.12, d + .09, .05, 'turq', 'gold'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .2, d - .2, h - .06)
def tilsim(it, op):   # TILSIM SANDIĞI: a shaman's drum with a lid of hide: round, painted, hung with bells and ribbons
    R_, h = .92, .74; it.a(lathe([(R_ * .90, 0), (R_, .06), (R_ * 1.03, h * .5), (R_, h)], 40, cap=False), 'dwood', 60); it.a(lathe([(R_ * .94, h), (R_ * .92, .10), (.01, .08)], 36, cap=False).flip(), 'black'); it.a(lathe([(.01, 0), (R_ * .9, 0)], 30, cap=False), 'black')
    for y in (.06, h - .03): it.a(tube([(math.cos(a) * R_ * 1.02, y, math.sin(a) * R_ * 1.02) for a in np.linspace(0, 2 * PI, 49)], .055, 9, cap=False), 'bronze')
    n = 18
    for i in range(n): a, b = 2 * PI * i / n, 2 * PI * (i + .5) / n; [it.a(tube([(math.cos(a) * R_ * 1.05, h - .08, math.sin(a) * R_ * 1.05), (math.cos(b + s) * R_ * 1.07, h * .5, math.sin(b + s) * R_ * 1.07), (math.cos(a + s * 2) * R_ * 1.05, .12, math.sin(a + s * 2) * R_ * 1.05)], .020, 6), 'red') for s in (0,)]
    for i in range(9): a = rad(20 + 30 * i); c, s = math.cos(a), math.sin(a); it.a(sphere(.075, 3).at(c * (R_ + .10), h * .62, s * (R_ + .10)), 'gold') if i % 2 else rhomb(it, 0, 0, 0, .001, .001, 'gold')
    M = lidm(-R_ - .22, .34, -66) if op else lidm(-R_, h + .05, 0); j = len(it.P); it.a(lathe([(R_ * 1.07, -.02), (R_ * 1.09, .08), (R_ * .98, .14), (R_ * .6, .20), (.01, .23)], 44, cap=False).at(0, 0, R_), 'felt', 60); it.a(tube([(math.cos(a) * R_ * 1.08, .03, R_ + math.sin(a) * R_ * 1.08) for a in np.linspace(0, 2 * PI, 49)], .060, 9, cap=False, prof=FUR), 'fur')
    top = lambda x, z: .235 - .10 * (x * x + z * z); L = lambda P, m='red', t=.024: it.a(tube([(x, top(x, z) + .02, R_ + z) for x, z in P], t, 7), m)
    L([(math.cos(a) * .66, math.sin(a) * .66) for a in np.linspace(0, 2 * PI, 37)]); L([(math.cos(a) * .20, math.sin(a) * .20) for a in np.linspace(0, 2 * PI, 21)], 'red', .03); [L([(math.cos(a) * .27, math.sin(a) * .27), (math.cos(a) * .40, math.sin(a) * .40)], 'red', .024) for a in np.arange(8) / 8 * 2 * PI]
    for a in np.arange(4) / 4 * 2 * PI + .78: c, s = math.cos(a) * .54, math.sin(a) * .54; L([(c - .09, s + .06), (c, s - .07), (c + .09, s + .06), (c - .09, s + .06)], 'blue', .022)
    gem(it, 0, 0, 0, .001, 'turq'); it.P = it.P[:-2]; it.a(crystal(.62, .17, 6, 4, .4).at(0, .20, R_), 'e_violet'); [it.a(tube(spline([(math.cos(a) * .30, .18, R_ + math.sin(a) * .30), (math.cos(a) * .32, .40, R_ + math.sin(a) * .32), (math.cos(a) * .13, .60, R_ + math.sin(a) * .13)], 5), np.linspace(.06, .008, 11), 9), 'bone') for a in np.arange(5) / 5 * 2 * PI + .3]
    skull45(it, 0, .04, 2 * R_ + .08, .50, 'bone', 'e_violet'); [it.a(tube(spline([(k * .14, .12, 2 * R_ + .04), (k * .36, .20, 2 * R_ + .04), (k * .42, .42, 2 * R_)], 4), np.linspace(.055, .006, 9), 8), 'horn') for k in (1, -1)]
    for i, (a, m) in enumerate(((-.95, 'red'), (-.70, 'blue'), (.70, 'felt'), (.95, 'red'))): c, s = math.sin(a), math.cos(a); it.a(tube(spline([(c * (R_ + .10), .0, R_ + s * (R_ + .10)), (c * (R_ + .16), -.24, R_ + s * (R_ + .16)), (c * (R_ + .13) + .05, -.52, R_ + s * (R_ + .15))], 4), [.055] * 7 + [.045, .03], 7, flat=.45), m)
    it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, 1.2, 1.2, h - .08, em='e_violet')
def altin(it, op):   # ALTIN SANDIK: a king's: repoussé gold, two stags face the ruby, ram horns at the corners
    w, h, d = 1.70, .74, .94; box_(it, w, h, d, .08, 'gold', 1, sd=3) if op else it.a(cube(w, h, d, .04, 2, .2).at(0, h / 2, 0), 'gold')
    for y in (.05, h - .04): it.a(cube(w + .08, .10, .08, .025, 2, 9).at(0, y, d / 2 + .02), 'bronze'); [it.a(cube(.08, .10, d + .06, .025, 2, 9).at(s * (w / 2 + .02), y, 0), 'bronze') for s in (1, -1)]; it.a(tube([(x, y, d / 2 + .075 + .0) for x in np.linspace(-w / 2, w / 2, 40)], .030, 7, prof=lambda t, a: 1 + .35 * np.sin(t * 150)), 'gold')
    it.a(cube(w - .34, h - .26, .03, .01).at(0, h / 2, d / 2 + .012), 'ruby')
    for s in (1, -1):   # stag: body, neck, legs folded, antlers swept back
        F = lambda P, r, m='gold': it.a(tube(spline([(s * x, y, d / 2 + z) for x, y, z in P], 4), np.interp(np.linspace(0, 1, 4 * (len(P) - 1) + 1), np.linspace(0, 1, len(r)), r), 9), m); F([(.60, .30, .05), (.44, .34, .06), (.28, .36, .06)], [.07, .10, .085]); F([(.30, .38, .06), (.22, .50, .07), (.17, .54, .08), (.09, .50, .08)], [.07, .05, .05, .02]); [F(P, [.035, .03, .018]) for P in ([(.30, .30, .07), (.20, .20, .08), (.30, .15, .08)], [(.56, .28, .07), (.62, .18, .08), (.50, .15, .08)])]
        F([(.19, .57, .08), (.32, .62, .08), (.46, .54, .08), (.58, .56, .07)], [.026, .024, .02, .006]); [F([(x, y, .08), (x + .05, y + .08, .08)], [.018, .004]) for x, y in ((.28, .60), (.40, .57), (.50, .54))]
        it.a(cube(.13, h + .04, .13, .035).at(s * w / 2, h / 2, d / 2), 'bronze'); it.a(curl(.17, .05, rad(80), rad(-250), .07, (s * w * .50, .02, d / 2 + .06), s, 26, .5, seg=10, rib=8), 'gold'); gem(it, s * w / 2, h * .62, d / 2 + .08, .06, 'turq', 'gold')
        it.a(lathe([(.01, .04), (.20, .03), (.24, 0), (.01, -.02)], 26).rot(PI / 2).rot(0, s * PI / 2, 0).at(s * (w / 2 + .03), h / 2, 0), 'bronze'); it.a(sphere(.10, 2).at(s * (w / 2 + .05), h / 2, 0), 'ruby', 26)
    M = lidm(-d / 2, h + .04, -100 if op else 0); j = len(it.P); [it.a(g.at(0, 0, d / 2), 'gold' if i % 2 else 'bronze', 60) for i, g in enumerate(vault(w * 1.0, .50, d + .04, 's', 11, .07, .80, .02))]
    for x in (-w / 2, 0, w / 2): [it.a(g.at(0, 0, d / 2), 'gold', 60) for g in vault(.13, .545, d + .13, 's', 14, .06, .81, 0, x=x)]; [gem(it, x, math.sin(a) * .47, d / 2 + math.cos(a) * .565, .045, 'ruby' if x else 'turq', 'bronze') for a in (.55, 1.15)]
    for x in (-w / 2 + .03, w / 2 - .03): it.a(prism([(math.cos(a) * d / 2 * .93, math.sin(a) * .50 * .74) for a in np.linspace(0, PI, 17)], .05, .01, 1).rot(0, PI / 2, 0).at(x, 0, d / 2), 'bronze')
    it.a(cube(w + .06, .10, .08, .025, 2, 9).at(0, .03, d + .03), 'gold')
    [it.a(pr([(-.10, 0), (.10, 0), (.07, .20), (0, .30 + .10 * (i == 2)), (-.07, .20)], .06, .012).at((i - 2) * .21, .42, d / 2), 'gold') for i in range(5)]; [it.a(sphere(.035, 2).at((i - 2) * .21, .76 + .10 * (i == 2), d / 2), 'ruby') for i in range(5)]
    it.a(lathe([(.01, .06), (.20, .05), (.25, 0), (.01, -.03)], 26).rot(PI / 2).at(0, -.02, d + .08), 'gold'); gem(it, 0, -.02, d + .15, .13, 'ruby', 'bronze'); it.xf(lambda g: TR(g, M), j)
    if op: hoard(it, w - .2, d - .2, h - .04)
def kozmetik(it, op):   # KIYAFET SANDIĞI: a bride's chest: red felt appliqué, tassels, a folded kaftan on top
    w, h, d = 1.80, .66, .90; box_(it, w, h, d, .08, 'red', 1, sd=3) if op else it.a(cube(w, h, d, .07, 3).at(0, h / 2, 0), 'red')
    for x in (-.46, .46): [it.a(curl(.15, .03, rad(a0), rad(a0 + 330), .030, (x + k * .16, h / 2 + .02, d / 2 + .02), k, 24, .5, seg=7), 'felt') for k in (1, -1) for a0 in (-90,)]; rhomb(it, x, h / 2 + .02, d / 2 + .02, .05, .10, 'blue', .04)
    for x in (-1, 1): it.a(cube(.10, h + .02, .10, .03).at(x * (w / 2 - .01), h / 2, d / 2 - .01), 'gold'); it.a(lathe([(.005, 0), (.10, 0), (.13, .06), (.005, .14)], 14).at(x * (w / 2 - .05), -.07, d / 2 - .04), 'gold'); [it.a(curl(.14, .03, rad(-90), rad(240), .03, (0, 0, 0), k, 22, .5, seg=7).at(k * .15, 0, 0).rot(0, x * PI / 2, 0).at(x * (w / 2 + .02), h / 2, 0), 'felt') for k in (1, -1)]
    it.a(cube(w, .07, .05, .015).at(0, .05, d / 2 + .02), 'gold'); M = lidm(-d / 2, h + .03, -102 if op else 0); j = len(it.P); it.a(prism([(math.cos(a) * d / 2 * 1.05, math.sin(a) * .30) for a in np.linspace(0, PI, 19)], w * 1.02, .03, 2).rot(0, PI / 2, 0).at(0, 0, d / 2), 'blue', 60)
    for x in (-w / 2 + .06, 0, w / 2 - .06): it.a(prism([(math.cos(a) * (d / 2 * 1.05 + .03), math.sin(a) * .335) for a in np.linspace(0, PI, 19)], .12, .015, 2).rot(0, PI / 2, 0).at(x, 0, d / 2), 'gold', 60)
    [it.a(curl(.12, .03, rad(-90), rad(240), .024, (0, 0, 0), k, 20, .5, seg=6).at(k * .13, 0, 0).rot(-.95, 0, 0).at(x, .22, d - .02), 'felt') for x in (-.44, .44) for k in (1, -1)]; it.a(cube(w + .04, .07, .06, .015).at(0, .02, d + .02), 'gold'); [tassel(it, x, -.02, .36, .05, 'red' if i % 2 else 'felt', 'gold', 8, .02) for i, x in enumerate((-.78, -.24, .24, .78))]; [it.P[-k][0].at(0, 0, d + .07) for k in range(1, 4 * 9 + 1)]
    if not op: [it.a(cube(.72 - .06 * i, .10, .52, .04, 3).rot(0, .06 * (i - 1), 0).at(0, .36 + .10 * i, d / 2), m) for i, m in enumerate(('felt', 'blue', 'red'))]; it.a(tube([(-.12, .36, d / 2 + .29), (-.12, .64, d / 2 + .27), (-.10, .67, d / 2), (-.12, .6, d / 2 - .26)], .03, 7), 'gold'); it.a(sphere(.06, 2).at(-.12, .50, d / 2 + .30), 'gold')
    gem(it, 0, -.02, d + .08, .10, 'e_gold', 'gold'); it.xf(lambda g: TR(g, M), j)
    if op: [it.a(cube(.60, .10, .6, .04, 3).rot(0, .1 * k, .05 * k).at(x, h - .06 + .06 * (k % 2), 0), m) for k, (x, m) in enumerate(((-.55, 'blue'), (0, 'felt'), (.55, 'red'), (-.25, 'violet'), (.3, 'gold')))]
if __name__ == '__main__':
    for a in sys.argv[1:]: n, op = a[:-1], a[-1] == '1'; it = It(); globals()[n](it, op); shot(it, os.path.join(W_, 's_' + a), (300, 270), int(os.environ.get('SS', '3')), view=(-27, 21), smp=20, front=190); print(a, len(it.P), flush=True)
