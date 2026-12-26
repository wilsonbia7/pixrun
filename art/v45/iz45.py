"""V45 · the thirteen trails: each leaves things of its own shape, three pictures a trail: python iz45.py → w/iz45.png (24 x 24 cells, 6 across: turns 0..2 small, 3 the big one 48 split)"""
import os, sys, io, json, base64, math, numpy as np; os.environ['BL'] = '1'
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/..']
import kit45, parca45
from kit45 import *
from parca45 import *
from PIL import Image
def slab(P, m, it, d=.10, vein=None):
    it.a(pr(P, d, .02), m)
    if vein: it.a(tube([(x, y, d * .7) for x, y in vein[0]], .035, 5), vein[1])
def kivilcim(it, v): flame(it, 0, 0, 0, 1.1, ('e_gold', 'e_red', 'e_gold')[v], (0, 3, 7)[v])
def yaprak(it, v): m = ('jade', 'amber', 'bronze')[v]; L = [(0, -.9), (.30, -.55), (.46, -.1), (.36, .36), (.0, .95), (-.36, .36), (-.46, -.1), (-.30, -.55)]; g = pr(L, .10, .03).fn(lambda V: np.stack([V[:, 0], V[:, 1], V[:, 2] + .5 * V[:, 0] ** 2], -1)); it.a(g, m); it.a(tube([(0, -1.25, .05), (0, -.6, .10), (0, .75, .12)], [.05, .04, .015], 6), 'wood'); [it.a(tube([(0, y, .11), (k * .28, y + .24, .16)], .024, 5), 'wood') for y in (-.4, -.05, .3) for k in (1, -1)]
def kum(it, v): [it.a(sphere(r, 3).sc(1, .8, .8).at(x, y, z), 'felt' if i % 2 else 'horn', 60) for i, (r, x, y, z) in enumerate(((.52, 0, 0, 0), (.38, .5, -.14, .1), (.40, -.48, -.1, .1), (.26, .2 + v * .1, .42, .1), (.2, -.75, .25 + v * .1, 0)))]
def kar(it, v):
    for a in np.arange(6) / 6 * 2 * PI: it.a(tube([(0, 0, 0), (math.sin(a) * .95, math.cos(a) * .95, 0)], .09, 6), 'ice'); [it.a(tube([(math.sin(a) * r, math.cos(a) * r, 0), (math.sin(a + k * .42) * (r + .26), math.cos(a + k * .42) * (r + .26), 0)], .06, 5), 'edge') for r in ((.52,), (.38, .66), (.60,))[v] for k in (1, -1)]
    it.a(sphere(.20, 2), 'edge')
def kul(it, v): it.a(rock(.62, .50, .44, 3 + v, 10, 2, .12), 'lava', 26); it.a(rock(.36, .30, .3, 5 + v, 8, 2, .1).at(.12, .06, .30), 'e_red' if v != 1 else 'iron', 26); flame(it, -.1, .35, .1, .55, 'e_red', v * 3) if v != 1 else None
def atesbocegi(it, v): it.a(sphere(.30, 3).sc(.8, 1.2, .8).at(0, -.30, 0), 'e_gold', 60); it.a(sphere(.24, 2).at(0, .18, 0), 'dleather'); it.a(sphere(.15, 2).at(0, .46, 0), 'black'); [it.a(sphere(.38, 2).sc(1, .42 + .14 * v, .15).rot(0, 0, k * (.5 + v * .35)).at(k * .42, .36, 0), 'ice') for k in (1, -1)]
def gul(it, v): g = pr([(0, -.8), (.42, -.42), (.66, .1), (.52, .58), (.14, .52), (0, .40), (-.14, .56), (-.52, .56), (-.66, .1), (-.42, -.42)], .12, .04).fn(lambda V: np.stack([V[:, 0], V[:, 1], V[:, 2] + (.7 - .5 * (v == 1)) * V[:, 0] ** 2 + .25 * V[:, 1] ** 2], -1)); it.a(g, 'ruby' if v != 2 else 'red'); it.a(tube([(0, -.8, .06), (0, 0, .10)], [.07, .02], 6), 'bone')
def kristal(it, v): [it.a(crystal(h, w, 6, i + 2, .4).rot(0, 0, a).at(x, -.7, 0), 'ice' if (i + v) % 2 else 'violet', 24) for i, (h, w, a, x) in enumerate(((1.5, .32, .05, 0), (.95, .22, .55, -.2), (.85, .22, -.6, .2))[:3 if v != 1 else 1])]
def golge(it, v): [it.a(tube(spline([(x, y, 0), (x + .30, y + .30, 0), (x - .05, y + .60, 0), (x + .22, y + .98, 0)], 5), np.interp(np.linspace(0, 1, 16), [0, .35, 1], [.10, r, .02]), 10), m) for x, y, r, m in ((-.25, -.6, .30, 'violet'), (.12, -.85, .24, 'night'), (-.62, -.35, .18, 'night'))[:3 - (v == 1)]]
def anka(it, v): it.a(feather(1.9, .56).rot(0, 0, PI / 2).at(0, -.8, 0), 'jade'); it.a(tube(spline([(0, -1.2, .05), (0, 0, .07), (.05, .95, .05)], 4), [.05] * 5 + [.02] * 4, 6), 'gold'); it.a(sphere(.22, 2).sc(1, 1.4, .3).at(.02, .55, .06), 'gold'); it.a(sphere(.12, 2).sc(1, 1.3, .3).at(.02, .55, .14), ('lapis', 'ruby', 'turq')[v])
def altin(it, v): it.a(pr([(math.sin(a) * r, math.cos(a) * r) for i, a in enumerate(np.arange(8) / 8 * 2 * PI) for r in [(1.0, .24)[i % 2] if v != 1 else (.8, .3)[i % 2]]], .12, .04), 'e_gold'); it.a(sphere(.20, 2), 'e_gold')
def kut(it, v): it.a(lathe([(.01, -.75), (.32, -.62), (.48, -.3), (.42, .02), (.20, .45), (.01, .95)], 20).sc(1, 1, .6), ('e_cyan', 'e_cyan', 'e_gold')[v], 60); it.a(torus(.62, .05, 26, 7).rot(1.2, .3 * v, 0).at(0, -.2, 0), 'gold')
def kaf(it, v): it.a(pr([(math.sin(a) * r, math.cos(a) * r) for i in range(10) for a in [i / 10 * 2 * PI] for r in [(.95, .40)[i % 2]]], .20, .05), ('edge', 'lapis', 'silver')[v]); it.a(sphere(.16, 2).at(0, 0, .14), 'e_cyan')
T = (kivilcim, yaprak, kum, kar, kul, atesbocegi, gul, kristal, golge, anka, altin, kut, kaf)
if __name__ == '__main__':
    A = Image.new('RGBA', (24 * 3 + 48, 48 * len(T))); 
    for i, f in enumerate(T):
        if len(sys.argv) > 1 and f.__name__ not in sys.argv[1:]: continue
        for v in range(3):
            it = It(); f(it, v); q = f'{H}/w/iz_{f.__name__}{v}'; shot(it, q, (22, 22), 5, view=(22 - 20 * v, 6), roll=(20, -35, 70)[v] if f in (yaprak, gul, anka, kristal) else (0, 12, -14)[v], smp=16, mid=None); paint(q + '.npz', 5, mn=2).save(q + '.png'); im = Image.open(q + '.png'); A.paste(im, (24 * v + 1, 48 * i + 1))
        it = It(); f(it, 0); q = f'{H}/w/iz_{f.__name__}b'; shot(it, q, (46, 46), 4, view=(18, 8), roll=20 if f in (yaprak, gul, anka) else 0, smp=20); paint(q + '.npz', 4).save(q + '.png'); A.paste(Image.open(q + '.png'), (73, 48 * i + 1))
    A.save(H + '/w/iz45.png'); b = io.BytesIO(); A.save(b, 'WEBP', lossless=True, method=6); json.dump(base64.b64encode(b.getvalue()).decode(), open(H + '/w/iz45.json', 'w')); print(A.size, len(b.getvalue()) // 1024, 'KB')
