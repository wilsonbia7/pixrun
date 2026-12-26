"""V45 · what lies on the road for the hero, by the same hand as the gear: python kosu45.py → ../out/kosu45.bin (solid pieces) + w/kosu45.json (the small pictures of the run screen)
magnet: a horseshoe of sky iron; shield: the round shield of the steppe; sjump: Tulpar's winged boot; kut: the drop of luck in its ring; ASSET SLOT (pickups)"""
import os, sys, io, json, base64, math, numpy as np; os.environ['BL'] = '1'
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/..']
import bpy, kit, pack, kit45, parca45, esya45 as E
from kit45 import *
from parca45 import *
from el45 import bounds
import pack
def magnet(it):   # arms up, tips of silver, bound in gold; a spark jumps between the poles
    a = np.linspace(-PI, 0, 25); P = [(-.56, 1.62, 0), (-.56, 1.2, 0)] + [(math.cos(q) * .56, .78 + math.sin(q) * .62, 0) for q in a] + [(.56, 1.2, 0), (.56, 1.62, 0)]
    sec = lambda V: np.stack([V[:, 0], V[:, 1], V[:, 2] * .92], -1); it.a(tube(P, .235, 14).fn(sec), 'lapis', 50)
    for s in (1, -1):
        it.a(cube(.50, .40, .46, .07).at(s * .56, 1.80, 0), 'silver', 30); it.a(cube(.56, .13, .52, .04).at(s * .56, 1.54, 0), 'gold', 30); it.a(cube(.55, .10, .51, .04).at(s * .56, 1.02, 0), 'gold', 30); gem(it, s * .56, 1.28, .22, .10, 'e_cyan', 'gold')
        for q in (-.95, -.45): x, y = math.cos(q) * .56 * s, .78 + math.sin(q) * .62; it.a(sphere(.055, 2).at(x, y, .22), 'gold')
    sun(it, 0, .16, .20, .20, 10, 'gold', 'e_gold', .06); [bolt(it, x, 1.78, .04, k, 'e_cyan', t) for x, k, t in ((0, .62, .5),)]
def shield(it):
    disc = lambda r, z, h, m, n=40: it.a(lathe([(.01, z + h), (r * .7, z + h * .96), (r, z + h * .62), (r, z - .05), (.01, z - .05)], n).rot(PI / 2), m, 40)
    disc(1.02, -.05, .10, 'dwood'); it.a(torus(1.0, .085, 44, 9), 'gold'); disc(.93, 0, .10, 'blue')
    [it.a(pr([(-.20, .36), (0, .30), (.20, .36), (.075, .86), (0, .92), (-.075, .86)], .05, .012).rot(0, 0, a).at(0, 0, .08), 'edge') for a in np.arange(8) / 8 * 2 * PI]
    [it.a(pr([(-.05, .48), (0, .42), (.05, .48), (0, .80)], .05, .008).rot(0, 0, a).at(0, 0, .115), 'red') for a in np.arange(8) / 8 * 2 * PI]
    [it.a(sphere(.062, 2).at(math.cos(a) * 1.0, math.sin(a) * 1.0, .075), 'silver') for a in np.arange(16) / 16 * 2 * PI + .2]
    it.a(torus(.37, .06, 30, 8).at(0, 0, .12), 'gold'); it.a(lathe([(.35, .06), (.33, .16), (.24, .27), (.12, .33), (.01, .35)], 28, cap=False).rot(PI / 2), 'silver', 60); star(it, 0, 0, .36, 1.5, 'e_gold', .04)
    [it.a(tube(spline([(x, -.96, 0), (x * 1.2, -1.24, .03), (x * 1.6, -1.52, 0)], 4), np.linspace(.055, .02, 9), 7), 'red') for x in (-.20, -.07, .07, .20)]
def sjump(it):
    E.bot3(it)
def kut(it):
    ring = torus(.62, .085, 40, 10); it.a(ring.at(0, .82, 0), 'gold'); [it.a(sphere(.07, 2).at(math.cos(a) * .62, .82 + math.sin(a) * .62, .07), 'turq' if i % 2 else 'edge') for i, a in enumerate(np.arange(12) / 12 * 2 * PI + .26)]
    it.a(lathe([(.01, .28), (.20, .36), (.31, .54), (.33, .72), (.24, .98), (.10, 1.24), (.01, 1.38)], 22).sc(1, 1, .62), 'e_cyan', 60); it.a(sphere(.10, 2).sc(1, 1.4, .6).at(-.10, .72, .20), 'silver')
    [it.a(tube(spline([(k * .05, .24, .05), (k * .34, .36, .16), (k * .44, .74, .14), (k * .20, 1.10, .10)], 5), np.interp(np.linspace(0, 1, 16), [0, .5, 1], [.03, .055, .012]), 8), 'gold') for k in (1, -1)]
    [wing(it, k, k * .56, .86, -.05, .86, 6, 'edge', 'gold', 10, 70, 2, .18) for k in (1, -1)]; it.a(torus(.12, .036, 16, 7).at(0, 1.58, 0), 'gold'); tassel(it, 0, .18, .55, .085, 'red', 'gold', 9, .02)
def dove(it):   # only a picture: on the road two living doves fly
    it.a(sphere(.46, 3).sc(1.25, .82, .8).rot(0, 0, .35).at(0, .1, 0), 'edge', 60); it.a(sphere(.27, 3).at(.55, .52, .06), 'edge', 60); it.a(lathe([(.085, 0), (.05, .13), (.01, .25)], 9).rot(0, 0, -PI / 2 - .1).at(.80, .50, .08), 'amber'); it.a(sphere(.055, 2).at(.66, .58, .30), 'black'); it.a(torus(.24, .05, 20, 7).rot(1.2, 0, .5).at(.42, .36, .02), 'gold')
    [it.a(feather(.75, .20).rot(0, 0, PI + a).at(-.40, -.02, -.02), 'silver') for a in (-.05, .18, .42)]; wing(it, -1, -.02, .30, .30, 1.25, 8, 'edge', 'gold', 22, 96, 3, .22); wing(it, 1, .12, .36, -.30, 1.15, 7, 'silver', 'edge', 30, 88, 2, .20)
J = {'magnet': (magnet, 1.0, 2600), 'shield': (shield, .92, 2400), 'sjump': (sjump, 1.05, 2600), 'kut': (kut, 1.05, 2400)}
def solid(f, h, faces):
    it = It(); f(it); lo, hi = bounds(it); c = (lo + hi) / 2; k = h / (hi[1] - lo[1]); m = kit.Model('x', ground=False); n = sum(len(g.tris()) for g, _, _ in it.P); r = min(1, faces / n)
    for g, s, sm in it.P:
        g.V = (g.V - c) * k; nf = len(g.tris())
        if r < 1 and nf > 40: 
            g2 = kit.decimate(g, max(24, int(nf * min(1, r * (1.5 if nf < 160 else 1))))); g = g2 if len(g2.tris()) else g
        if not len(g.tris()): continue
        c_ = [tuple(int(v) for v in RP[s][i]) for i in range(len(RP[s]))]; q = lambda i: (c_[i][0] << 16) | (c_[i][1] << 8) | c_[i][2]
        if s[:2] == 'e_': m.glow(g, q(1), q(2), lit=.5)
        else: mt = R[s][1] >= .3; m.add(g, q(4), q(2 if mt else 3), gr=.10, spec=.75 if mt else .06, wear=.45 if mt else .3, ang=sm)
    return m
if __name__ == '__main__':
    out = {'pu:' + k: solid(*v).bake() for k, v in J.items()}; tr = sum(len(v['I']) // 3 for q in out.values() for v in q.values()); b, _ = pack.write(out); open(H + '/../out/kosu45.bin', 'wb').write(b); print(len(out), 'models', tr, 'tris', len(b) // 1024, 'KB', flush=True)
    if 'pic' in sys.argv:
        from PIL import Image
        F = {k: v[0] for k, v in J.items()}; F['jetpack'] = dove; A = Image.new('RGBA', (72 * 5, 72 + 40)); K = ['magnet', 'shield', 'jetpack', 'sjump', 'kut']
        for i, k in enumerate(K):
            for px, y in ((70, 0), (38, 72)): it = It(); F[k](it); q = f'{H}/w/pu_{k}{px}'; shot(it, q, (px, px), 4, view=(18, 8), smp=24); paint(q + '.npz', 4).save(q + '.png'); A.paste(Image.open(q + '.png'), (72 * i + 1, y + 1))
        it = It(); kut(it); q = f'{H}/w/pu_kut142'; shot(it, q, (142, 142), 4, view=(18, 8), smp=32); paint(q + '.npz', 4).save(q + '.png'); B_ = io.BytesIO(); Image.open(q + '.png').save(B_, 'WEBP', lossless=True, method=6)
        A.save(H + '/w/kosu45.png'); b = io.BytesIO(); A.save(b, 'WEBP', lossless=True, method=6); json.dump({'k': K, 'b': base64.b64encode(B_.getvalue()).decode(), 'i': base64.b64encode(b.getvalue()).decode()}, open(H + '/w/kosu45.json', 'w')); print(A.size, len(b.getvalue()) // 1024, 'KB')
