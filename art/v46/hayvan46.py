"""V46 · animals of the roadside and the small beauty of the road: python hayvan46.py [keys] → ../out/hayvan46.bin   ASSET SLOT (wild folk, road lights)
hy:hb/hh/hf/hr = the hare (body, head, fore and hind leg), hy:tb/tn/tl/tw/to = the crane (body with folded wings, neck and head, a leg, wing, wing tip;
right side, +x), hy:kz = the heap of earth and the pot of gold the fox digs up, fn:<th> = a kerb light of the land, fa:<th> = its flame,
es:<th> = a carved band across the road. Beasts face -z."""
import os, sys, time; H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_ + '/..']
import yoldas as Y
from yoldas import ell, skin, T, fur, eye, ear, lay, sm01, horn
from blocks import *
from blocks41 import STUFF
import pack
MODELS = {}; model = reg(MODELS); GD_, GDD = 0xf0c060, 0x8a5a1c
# ---- the hare: sandy back, white belly, black ear tips
def hc(V, N): n = fbm(V, 14, 3, 3) - .5; c = mix(0xf2e6d2, 0xb08a5c, sm01(-.10, .05, V[:, 1] + n * .10)[:, None]); return lay(c, sm01(.10, .24, V[:, 1] + n * .12) * .7, 0x7c5a3a)
@model('hy:hb', ground=False)
def _(m):   # origin = the middle of the back
    g = skin([ell(0, 0, .02, .13, .15, .22), ell(0, .05, .14, .15, .17, .17), ell(0, -.03, -.16, .10, .12, .13)], 420, .02); m.add(g, 0xffffff, fn=hc, wear=.3, ang=70); fur(m, g, 90, .08, .02, (0, -.3, 1), hc, None, .22, sd=1)
    m.add(ell(0, .05, .33, .05, .065, .055), 0xffffff, 0xe8dcc8); 
@model('hy:hh', ground=False)
def _(m):
    f = lambda V, N: hc(V + [0, .04, 0], N); g = skin([ell(0, .04, -.03, .07, .075, .085), ell(0, .01, -.10, .048, .05, .06), ell(.03, .0, -.06, .04, .045, .05), ell(-.03, .0, -.06, .04, .045, .05)], 260, .013); m.add(g, 0xffffff, fn=f, wear=.3, ang=70)
    m.add(ell(0, .02, -.158, .014, .011, .01), 0x5a3030, 0x3a2020); eye(m, .058, .055, -.065, .017, 0x6a3c1a, 1.15, 0, .7); ear(m, .03, .10, .0, .27, .042, f, 0xe8b8a4, .16, 0x1c1614, .09)
@model('hy:hf', ground=False)
def _(m): m.add(T([(0, .02, 0), (0, -.10, .01), (0, -.20, -.01)], [.038, .026, .022], 8), 0xffffff, fn=hc, wear=.2); m.add(ell(0, -.205, -.03, .024, .018, .045), 0xe8dcc4, 0xb89a74)
@model('hy:hr', ground=False)
def _(m): m.add(skin([ell(0, -.02, .0, .05, .10, .09), T([(0, -.08, .03), (0, -.15, .07)], [.035, .024])], 130, .014), 0xffffff, fn=hc, wear=.2, ang=70); m.add(ell(0, -.18, -.01, .026, .02, .10), 0xe8dcc4, 0xb89a74)
# ---- the crane: ash grey, black throat, a red crown
def tc(V, N): n = fbm(V, 10, 3, 3) - .5; return lay(mix(0xb4bcc8, 0xe4e8ec, sm01(-.08, .14, V[:, 1] + n * .10)[:, None]), sm01(.26, .44, V[:, 2] + n * .1), 0x3c4250)
@model('hy:tb', ground=False)
def _(m):
    g = skin([ell(0, 0, 0, .155, .17, .30, -.12), ell(0, .04, -.22, .10, .11, .15), ell(.09, .03, .05, .08, .13, .28, -.1), ell(-.09, .03, .05, .08, .13, .28, -.1)], 560, .024); m.add(g, 0xffffff, fn=tc, wear=.25, ang=70); fur(m, g, 70, .15, .034, (0, -.1, 1), tc, lambda P, N: P[:, 2] > -.1, .15, sd=2)
    for i in range(9): a = (i - 4) * .15; m.add(T([(a * .5, .06, .22), (a * .8, .06 - abs(a) * .05, .38), (a * 1.0, -.10 - .05 * (i % 2), .52)], [.035, .042, .008], 6, flat=.35), 0x565e70 if i % 2 else 0x343a48, 0x20242e, wear=.4)   # the plumes that hang over the tail
@model('hy:tn', ground=False)
def _(m):
    f = lambda V, N: lay(lay(np.tile(rgb(0x2a2e38), (len(V), 1)), sm01(-.02, .06, V[:, 2] + .10 + V[:, 1] * .16), 0xf0f2f4), sm01(.14, .02, V[:, 1]), 0xc4ccd6)
    m.add(T([(0, -.05, .06), (0, .06, -.05), (0, .20, -.07), (0, .36, -.02), (0, .48, -.03), (0, .53, -.09)], [.075, .056, .040, .034, .036, .044], 10), 0xffffff, fn=f, wear=.2, ang=70)
    m.add(ell(0, .535, -.10, .042, .04, .062), 0x2a2e38, 0x14161c); m.add(ell(0, .562, -.10, .028, .02, .04), 0xd83028, 0x8a1418); m.add(horn([(0, .528, -.15), (0, .520, -.22), (0, .505, -.30)], .017, 6, 2), 0xc8b478, 0x6a5a3c); eye(m, .036, .545, -.118, .010, 0xe87028, 1.2, 0, .6)
@model('hy:tl', ground=False)
def _(m):
    m.add(T([(0, .05, 0), (0, -.10, .0), (0, -.32, .02), (0, -.66, 0)], [.055, .034, .016, .013], 7), 0x3a3c44, 0x20222a); m.add(ell(0, -.32, .02, .022, .025, .022), 0x50525c, 0x2a2c34)
    for a in (-.5, 0, .5): m.add(horn([(0, -.655, 0), (math.sin(a) * .11, -.668, -math.cos(a) * .11)], .012, 5, 2), 0x3a3c44, 0x20222a)
def feathers(m, x0, x1, n, L, col, col2, z0=0.0, sw=0.0):
    for i in range(n): u = i / max(1, n - 1); x = x0 + (x1 - x0) * u; l = L * (1 - .25 * abs(u - .4)); m.add(T([(x, 0, z0), (x + sw * u * .5, -.005, z0 + l * .55), (x + sw * u, -.02, z0 + l)], [.034, .040, .012], 6, flat=.22), col, col2, wear=.3)
@model('hy:tw', ground=False)
def _(m): m.add(T([(0, 0, 0), (.24, .02, -.03), (.50, .0, .01)], [.055, .045, .035], 8, flat=.6), 0xdce2ea, 0xa8b0be); feathers(m, .03, .50, 8, .30, 0xd0d8e2, 0x8a94a6, .01)
@model('hy:to', ground=False)
def _(m): m.add(T([(0, 0, 0), (.20, .01, .0), (.36, .0, .05)], [.036, .030, .012], 7, flat=.6), 0xc4ccd8, 0x8a94a6); feathers(m, .02, .34, 7, .32, 0x343a48, 0x14161e, .01, .26)
@model('hy:kz')
def _(m):   # dug earth, a jar on its side, gold that ran out of it
    q = rs(9)
    for i in range(16): a = q.uniform(0, 6.28); r = q.uniform(.45, .8); m.add(rock(q.uniform(.12, .26), q.uniform(.10, .22), q.uniform(.12, .24), i, 6, 1).at(math.cos(a) * r, .05, math.sin(a) * r), 0x6a4a34, 0x3a2620, wear=.8)
    m.add(lathe([(.02, 0), (.24, .02), (.36, .22), (.34, .42), (.20, .58), (.17, .64), (.24, .72), (.22, .74), (.13, .64)], 16).rot(-.9, .3, 0).at(-.08, .22, .18), 0xc07a48, 0x7a4428, spec=.2); m.add(torus(.352, .025, 18, 6).rot(-.9, .3, 0).at(-.03, .40, .0), GD_, GDD, spec=.5)
    for i in range(26): a = q.uniform(0, 6.28); r = q.uniform(0, .42) ** .8; m.add(lathe([(.01, .02), (.085, .02), (.095, 0), (.085, -.02), (.01, -.02)], 10).rot(q.uniform(-.6, .6), 0, q.uniform(-.6, .6)).at(.10 + math.cos(a) * r, .10 + (.42 - r) * .35, -.18 + math.sin(a) * r), 0xffd060, 0xb8781c, spec=.7)
FL = [(0xffc060, 0xe07020), (0xd8f070, 0x7a9a20), (0xffb050, 0xd06018), (0xd8b0ff, 0x8a50e0), (0xff8a30, 0xc83010), (0xff7a50, 0xb82438), (0xc0f0ff, 0x4aa0d8), (0xffc868, 0xd87820), (0xd0d8ff, 0x6a78e0)]
for th in range(9):
    def mk(th=th):
        c, c2, s1, s2, b, b2, g = STUFF[th]; f1, f2 = FL[th]
        @model(f'fn:{th}')
        def _(m):   # knee high: a foot, a shaft, a cup, a roof on four posts; every land in its own cut
            sd = {2: 8, 3: 6, 4: 5, 6: 6, 8: 8}.get(th, 4); r = lambda P: lathe(P, sd).rot(0, PI / sd, 0)
            m.add(r([(.01, 0), (.30, 0), (.30, .10), (.22, .15), (.13, .20), (.11, .42), (.17, .47), (.26, .52), (.27, .58), (.01, .58)]), s1, s2, wear=1, ang=25)
            for k in range(4): a = PI / 4 + k * PI / 2; m.add(cube(.05, .26, .05, 0).at(math.cos(a) * .21, .70, math.sin(a) * .21), c, c2)
            top = {0: [(.36, 0), (.30, .06), (.12, .20), (.03, .27)], 1: [(.34, 0), (.34, .05), (.10, .16), (.05, .24)], 5: [(.30, 0), (.20, .10), (.10, .34), (.01, .5)], 6: [(.36, 0), (.33, .10), (.18, .20), (.03, .24)], 7: [(.33, 0), (.33, .06), (.25, .18), (.10, .27), (.02, .33)]}.get(th, [(.35, 0), (.28, .07), (.16, .15), (.04, .30)])
            m.add(r([(.01, 0)] + top + [(.01, top[-1][1] + .02)]).at(0, .82, 0), mix(s1, b, .25), mix(s2, b2, .25), wear=1, ang=25)
            if th == 6: m.snow(sphere(1, 2).fn(lambda V: V * np.array([.33, .08, .33])).at(0, .92, 0), thick=.05, tris=70)
            if th in (0, 1): m.moss(sphere(1, 2).fn(lambda V: V * np.array([.27, .07, .27])).at(.05, .93, .02), thick=.03, noise=.5, up=.3, sd=th, tris=60)
        @model(f'fa:{th}', ground=False)
        def _(m): m.glow(lathe([(.01, 0), (.10, .05), (.09, .12), (.03, .22), (.004, .28)], 7), f1, f2, 1.0); m.glow(lathe([(.01, .02), (.055, .06), (.04, .12), (.004, .19)], 6).at(0, 0, .07), 0xfff4d0, f1, 1.2)
        @model(f'es:{th}')
        def _(m):   # flush with the road: two border courses, a row of diamonds between them, brass in every heart
            q = rs(th + 11); p1, p2 = mix(s1, 0x2a2434, .42), mix(s2, 0x1a1624, .45); lt, dk = mix(p1, b, .16), mix(p2, 0x100c18, .35)
            for z in (-.46, .46):
                for i in range(14): m.add(cube(.60, .05, .15, 0).at(-4.03 + i * .62, .004 + q.uniform(-.004, .004), z), mix(p1, p2, q.uniform(0, .5)), p2, wear=.9)
            for i in range(11):
                x = -4.0 + i * .8; m.add(cube(.50, .05, .50, 0).rot(0, PI / 4, 0).at(x, .006, 0), lt if i % 2 else mix(p1, b, .0), p2, wear=.9); m.add(cube(.27, .06, .27, 0).rot(0, PI / 4, 0).at(x, .008, 0), dk, p2, wear=.5)
                if i % 2 == 0: m.add(cube(.10, .07, .10, 0).rot(0, PI / 4, 0).at(x, .010, 0), GD_, GDD, spec=.5)
    mk()
# ---- the wild herd: black and grey beside the bay colt of the companions
Y.tall('yag', 0x4a3c46, 0x362a34, 0x241c26, 0x120e16, 0x2a1810); Y.tall('boz', 0xe4e6ee, 0xb6bcca, 0x868ea0, 0x3c4254, 0x2a2028)
MODELS.update({k: f for k, f in Y.MODELS.items() if k.startswith(('pt_yag_', 'pt_boz_'))})
if __name__ == '__main__':
    t0 = time.time(); only = sys.argv[1:]; out = {}; tr = 0
    for k, f in MODELS.items():
        if only and not any(k.startswith(o) for o in only): continue
        out[k] = f().bake(12); n = sum(len(v['I']) // 3 for v in out[k].values()); tr += n; print(k, n, end=' · ', flush=True)
    b, _ = pack.write(out); open(H_ + '/../out/hayvan46' + ('_t' if only else '') + '.bin', 'wb').write(b); print('\n', len(out), 'models', tr, 'tris', len(b) // 1024, 'KB', round(time.time() - t0, 1), 's')
