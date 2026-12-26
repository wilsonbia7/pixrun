"""V45 sample · one family through its four ranks: python kilic45.py [0 1 2 3]"""
import bpy; from parca45 import *
def k0(it):   # DEMİR KILIÇ: a smith's first sword: raw iron, bitten edge, a bent bar for a guard, bark-brown leather
    bl(it, [(0, .1), (.01, 1.1), (0, 2.25)], [.175, .19, .18, .16, .02], .075, 'iron', 'edge', None, 6, sd=4); it.a(tube(spline([(-.42, .10, 0), (-.2, .02, .02), (0, .03, .02), (.2, .0, .02), (.40, -.05, 0)], 4), .068, 9).rough(.012, 6), 'iron'); it.a(cube(.24, .16, .2, .03).at(0, .04, 0), 'iron')
    wrap(it, -.66, -.04, .088, 'leather', None, 6); it.a(sphere(.125, 3).sc(1, .85, .9).rough(.02, 5).at(0, -.76, 0), 'iron'); it.a(tube(spline([(.05, -.62, .09), (.2, -.74, .1), (.22, -.96, .08)], 4), .02, 6), 'leather'); it.a(sphere(.055, 2).at(.22, -.98, .08), 'bone')
def k1(it):   # ALP KILICI: a rider's sabre: bright steel, ram horns for a guard, turquoise, red tassel
    bl(it, [(-.02, .12), (-.10, .95), (.02, 1.75), (.40, 2.45)], [.15, .16, .175, .19, .13, .008], .07, 'steel', 'edge', 'dsteel', one=True)
    for k in (1, -1): it.a(curl(.20, .045, math.radians(200), math.radians(-250), .072, (k * .27, .20, .04), k, 34, .3, rib=11), 'bronze')
    it.a(cube(.30, .17, .22, .04).at(0, .06, 0), 'bronze'); gem(it, 0, .07, .13, .085, 'turq', 'gold'); it.a(pr([(-.13, 0), (.13, 0), (.07, .26), (0, .34), (-.07, .26)], .17, .02).at(0, .1, 0), 'bronze')
    wrap(it, -.68, -.02, .086, 'red', 'gold', 6); it.a(lathe([(.01, -.24), (.07, -.2), (.13, -.1), (.12, 0), (.085, .05), (.01, .06)], 16).at(0, -.70, 0), 'bronze'); it.a(torus(.12, .026, 16, 6).rot(PI / 2).at(0, -.74, 0), 'gold'); tassel(it, .0, -.98, .46, .075, 'red', 'gold', sway=.18)
def k2(it):   # KURT DİŞİ: the blade comes out of a wolf's jaws, toothed along its back
    P, N, w = bl(it, [(0, .5), (-.05, 1.1), (.0, 1.8), (.22, 2.55)], [.18, .20, .215, .20, .15, .008], .085, 'dsteel', 'dedge', None, one=True)
    for i in range(6, 34, 5):
        if i < len(P) - 4: c = P[i] - N[i] * w[i] * .9; d = -N[i]; it.a(pr([(0, -.10), (.17, .12), (0, .10)], .07, .01).rot(0, 0, math.atan2(d[1], d[0])).at(c[0], c[1], 0), 'dsteel')
    for i, y in enumerate((1.15, 1.45, 1.75)): it.a(pr([(0, .10), (.045, 0), (0, -.10), (-.045, 0)], .03, .004).at(-.0 + .01 * i, y, .085), 'e_gold')
    wolf(it, .02, -.06, .02, 1.12, 'dsteel', 'e_gold', 'bone', 'fur'); wrap(it, -.98, -.34, .092, 'dleather', 'dsteel', 6)
    for i in range(4): a = i / 4 * 2 * PI + PI / 4; it.a(tube(spline([(math.cos(a) * .07, -.98, math.sin(a) * .07), (math.cos(a) * .17, -1.10, math.sin(a) * .17), (math.cos(a) * .13, -1.28, math.sin(a) * .13), (math.cos(a) * .04, -1.36, math.sin(a) * .04)], 4), [.05] * 5 + [.035] * 4 + [.012] * 4, 7), 'dsteel')
    it.a(sphere(.115, 2).at(0, -1.16, 0), 'ruby', 24)
def k3(it):   # TENGRİ KILICI: a blade of sky: night-blue heart with stars in it, eagle's wings, the sun in the moon
    P, N, w = bl(it, [(0, .15), (0, 1.3), (0, 2.75)], [.20, .185, .20, .235, .21, .13, .008], .085, 'silver', 'edge', 'lapis', ew=.26)
    for i, y in enumerate((.62, .98, 1.34, 1.70, 2.05)): s = [1, .75, .9, .75, .6][i]; it.a(pr([(0, .13 * s), (.032 * s, .03 * s), (.075 * s, 0), (.032 * s, -.03 * s), (0, -.13 * s), (-.032 * s, -.03 * s), (-.075 * s, 0), (-.032 * s, .03 * s)], .03, .003).at(0, y, .075), 'e_cyan')
    for k in (1, -1): wing(it, k, k * .08, -.02, .0, .98, 6, 'gold', 'gold', 2, 66, 3, .20)
    sun(it, 0, .10, .16, .155, 14, 'gold', 'e_cyan'); wrap(it, -.80, -.12, .088, 'lapis', 'gold', 6); it.a(torus(.105, .032, 16, 7).rot(PI / 2).at(0, -.80, 0), 'gold'); it.a(moon(.25, .13, .10).at(0, -1.02, 0), 'gold'); it.a(sphere(.085, 2).at(0, -.98, .02), 'e_cyan')
if __name__ == '__main__':
    for r in [int(q) for q in sys.argv[1:]] or range(4): it = It(); globals()['k%d' % r](it); shot(it, os.path.join(W_, 'kilic%d' % r), (144, 144), 5, roll=-42, view=(-10, 8)); print('kilic', r, len(it.P))
