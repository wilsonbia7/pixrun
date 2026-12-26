"""V46 · what the skills call: python yetenek46.py [keys] → ../out/yetenek46.bin   ASSET SLOT (skill spirits)
The spirits (their colours come from the game: spMat46) look along +z: ru:kurt the leaping wolf, ru:kartal the eagle, ru:yilan the lash that is a snake (1 m long),
ru:mizrak / ru:kama spear and dagger, ru:orak / ru:balta the giant scythe and axe (the end of the shaft at 0, the head at +y), ru:hilal a wave of the blade
(radius 1, lying flat), ru:bum the returning blade, ru:kanat Umay's wings (behind the back), ru:hortum the tornado (4 m).
Solid: yt:kilic the sword of the sky (point on the ground), yt:kalkan a shield of Kut, yt:yada the rain stone, yt:kabuk the ice that shuts (radius 1), yt:kaya the sling's stone"""
import os, sys, time; H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_ + '/..']
import yoldas as Y
from yoldas import *
from blocks41 import STUFF
import pack
MODELS = {}; model = reg(MODELS); GD_, GDD = 0xffd468, 0xa8641c
W1, W2 = 0xffffff, 0xc8d4e8
def both(m, f): [m.add(f(s), W1, W2) for s in (-1, 1)]
@model('ru:kurt', ground=False)
def _(m):   # stretched out in the leap; the mane and the tail are blown to flames
    L = [ell(0, 1.02, -.42, .20, .23, .34), ell(0, 1.08, -.02, .21, .24, .38), ell(0, 1.12, .36, .25, .31, .34), ell(0, 1.26, .66, .18, .22, .28), ell(0, 1.38, .90, .15, .16, .20), ell(0, 1.33, 1.12, .085, .085, .19), ell(0, 1.255, 1.08, .065, .04, .17, .22)]
    for s in (-1, 1):
        L += [ell(s * .15, .98, .46, .10, .22, .13, -.7), ell(s * .16, .96, -.56, .11, .24, .16, .8)]
        L += [T([(s * .15, .92, .55), (s * .15, .78, .86), (s * .15, .80, 1.16), (s * .15, .74, 1.36)], [.085, .06, .045, .06], 8), T([(s * .15, .90, -.62), (s * .16, .74, -.90), (s * .16, .82, -1.20), (s * .16, .70, -1.46)], [.10, .065, .042, .055], 8)]
    m.add(skin(L, 1500, .026), W1, W2)
    for s in (-1, 1): m.add(T([(s * .08, 1.48, .84), (s * .11, 1.64, .78), (s * .10, 1.74, .70)], [.06, .045, .004], 6, flat=.5), W1, W2)
    q = rs(3)
    for i in range(34):   # the mane
        t = q.uniform(0, 1); a = q.uniform(-1.7, 1.7); z = .86 - t * .95; r = .15 + .14 * math.sin(min(1, t * 1.3) * 2.2); x, y = math.sin(a) * r, 1.20 - .10 * t + math.cos(a) * r; l = q.uniform(.24, .46) * (1.1 - .4 * t); m.add(horn([(x, y, z), (x * 1.5, y + l * .30, z - l * .6), (x * 1.6, y + l * .42, z - l * 1.25)], .042, 5), W1, W2)
    for i in range(12): a = i * .52; l = q.uniform(.75, 1.15); m.add(horn([(.03 * math.cos(a), 1.06 + .03 * math.sin(a), -.70), (.12 * math.cos(a), 1.16 + .10 * math.sin(a), -.70 - l * .5), (.10 * math.cos(a + .5), 1.12 + .22 * math.sin(a), -.70 - l)], .06, 6), W1, W2)
def fan(m, n, f, w, c=6):   # feathers: f(i) → root, tip
    for i in range(n):
        for s in (-1, 1): a, b, up = f(i / (n - 1)); g, _ = vane((a[0] * s, a[1], a[2]), (b[0] * s, b[1], b[2]), w, up, -.10 * 1, c); m.add(g, W1, W2)
vane = Y.vane
@model('ru:kartal', ground=False)
def _(m):
    m.add(skin([ell(0, 0, 0, .16, .15, .36), ell(0, .05, .34, .11, .11, .15), ell(0, .06, .46, .07, .06, .10), ell(0, 0, -.32, .10, .07, .2)] + [T([(s * .10, .05, .10), (s * .5, .22, .22), (s * .95, .30, .10), (s * 1.45, .26, -.12)], [.10, .075, .05, .015], 8, flat=.6) for s in (-1, 1)], 900, .024), W1, W2)
    m.add(horn([(0, .05, .54), (0, .03, .64), (0, -.05, .66)], .045, 6), W1, W2)
    fan(m, 9, lambda t: ((.18 + .62 * t, .12 + .17 * t, .08 - .02 * t), (.22 + .88 * t, .02 + .14 * t, -.56 - .12 * t), (0, 1, 0)), .085)       # inner row
    fan(m, 8, lambda t: ((.86 + .56 * t, .29, .08 - .20 * t), (1.02 + 1.22 * t, .16 + .16 * t, -.74 + .46 * t), (0, 1, 0)), .075, 7)            # hands
    fan(m, 6, lambda t: ((.03 + .02 * t, 0, -.36), (.04 + .34 * t, -.02, -.98 + .10 * t), (0, 1, 0)), .07)
    for s in (-1, 1): [m.add(horn([(s * .08, -.10, .02), (s * (.10 + .03 * k), -.24, .16), (s * (.10 + .05 * k), -.26, .30 - .03 * k)], .028, 5), W1, W2) for k in (0, 1)]
@model('ru:yilan', ground=False)
def _(m):   # 1 m of snake, its head at +z
    P = [(.085 * math.sin(t * 9.4) * (1 - t * .6), .05 * math.cos(t * 7) * (1 - t), t) for t in np.linspace(0, .94, 26)]; m.add(tube(P, list(np.interp(np.linspace(0, 1, 26), [0, .1, .6, .9, 1], [.008, .020, .036, .030, .034])), 8, prof=lambda t, A: 1 + .16 * np.sin(A * 2 + t * 90)), W1, W2)
    m.add(skin([ell(0, 0, .94, .055, .040, .06), ell(0, .012, .985, .040, .024, .05)], 260, .010), W1, W2); [m.add(horn([(s * .03, -.01, 1.0), (s * .026, -.05, 1.03), (s * .02, -.075, 1.02)], .008, 5), W1, W2) for s in (-1, 1)]; both(m, lambda s: horn([(s * .04, .02, .93), (s * .08, .05, .87), (s * .10, .05, .80)], .014, 5))
def bl(P, d=.05): return prism(P, d, .012, 1)
@model('ru:mizrak', ground=False)
def _(m):
    m.add(tube([(0, 0, -1.5), (0, 0, 1.0)], [.022, .034], 7), W1, W2); m.add(bl([(0, 1.0), (.17, .20), (.10, .12), (.05, 0), (-.05, 0), (-.10, .12), (-.17, .20)], .07).rot(PI / 2, 0, 0).at(0, 0, .98), W1, W2); m.add(bl([(0, .8), (.09, .2), (0, 0), (-.09, .2)], .05).rot(PI / 2, 0, PI / 2).at(0, 0, 1.0), W1, W2)
    for i in range(7): m.add(horn([(.03 * math.cos(i * .9), .03 * math.sin(i * .9), .94), (.13 * math.cos(i * .9), .13 * math.sin(i * .9), .70), (.10 * math.cos(i * .9), .10 * math.sin(i * .9), .40)], .035, 5), W1, W2)
@model('ru:kama', ground=False)
def _(m): m.add(bl([(0, .72), (.075, .16), (.06, 0), (-.06, 0), (-.075, .16)], .045).rot(PI / 2, 0, PI / 2).at(0, 0, 0), W1, W2); m.add(cube(.05, .26, .05, .012).at(0, 0, -.02), W1, W2); m.add(tube([(0, 0, -.03), (0, 0, -.26)], [.028, .034], 6), W1, W2)
@model('ru:orak', ground=False)
def _(m):   # the reaper: 3.4 m of shaft, the blade runs to +z… of the swing
    m.add(tube(spline([(0, 0, 0), (0, 1.2, .08), (0, 2.4, -.04), (0, 3.4, 0)], 4), [.055, .05, .05, .065], 7), W1, W2); n = 15; O, I = [], []
    for i in range(n): t = i / (n - 1); a = t * 1.45; w = .46 * (1 - t) ** .72 + .01; x, y = 2.1 * math.sin(a), 3.36 - 2.0 * (1 - math.cos(a)); O.append((x, y + w * .5)); I.append((x - w * .30, y - w * .5))
    m.add(prism([(-.12, 3.62)] + O + I[::-1] + [(-.12, 3.10)], .06, .012, 1).rot(0, -PI / 2, 0), W1, W2)
    for i in range(5): m.add(horn([(0, 3.50 - .05 * i, -.05), (0, 3.62 - .16 * i, -.30), (0, 3.60 - .26 * i, -.58)], .05, 5), W1, W2)
@model('ru:balta', ground=False)
def _(m):   # both blades wide, the weight of a door
    m.add(tube([(0, 0, 0), (0, 3.55, 0)], [.06, .075], 8), W1, W2); m.add(crystal(.42, .10, 6, 2).at(0, 3.5, 0), W1, W2)
    for s in (-1, 1):
        A = [(.08 * s, 2.70), (.50 * s, 2.55), (1.10 * s, 2.08), (1.30 * s, 2.55), (1.36 * s, 3.00), (1.28 * s, 3.45), (1.04 * s, 3.86), (.50 * s, 3.42), (.08 * s, 3.34)]; m.add(outward(prism(A if s > 0 else A[::-1], .12, .03, 1)).rot(0, PI / 2, 0), W1, W2)
        m.add(torus(.16, .035, 14, 5).rot(0, PI / 2, 0).at(.07, 3.02, -s * .52), W1, W2); m.add(torus(.16, .035, 14, 5).rot(0, PI / 2, 0).at(-.07, 3.02, -s * .52), W1, W2)
    for i in range(5): m.add(torus(.085, .02, 10, 5).rot(PI / 2).at(0, .3 + i * .28, 0), W1, W2)
def crescent(R, w, half, th, n=22):
    V, F = [], []
    for i in range(n + 1):
        t = i / n; a = (t - .5) * 2 * half; k = math.sin(t * PI) ** .7; ro, ri = R, R - w * k - .004; s, c = math.sin(a), math.cos(a); V += [(s * ro, 0, c * ro), (s * (ro - w * k * .35), th * k, c * (ro - w * k * .35)), (s * ri, 0, c * ri), (s * (ro - w * k * .35), -th * k, c * (ro - w * k * .35))]
    for i in range(n): p, q = i * 4, i * 4 + 4; F += [[p + j, p + (j + 1) % 4, q + (j + 1) % 4, q + j] for j in range(4)]
    return outward(Geo(V, F))
@model('ru:hilal', ground=False)
def _(m):
    m.add(crescent(1, .40, 1.25, .07), W1, W2, ang=25)
    for i in range(7): a = (i - 3) * .32; s, c = math.sin(a), math.cos(a); m.add(horn([(s * .66, 0, c * .66), (s * .48, .02, c * .42), (s * .34, 0, c * .12 - .1)], .05, 5), W1, W2)
@model('ru:bum', ground=False)
def _(m):
    for s in (0, 1): m.add(crescent(1, .34, .95, .06, 16).at(0, 0, -.55).rot(0, s * PI, 0), W1, W2, ang=25)
@model('ru:kanat', ground=False)
def _(m):   # seen from behind; folded forward like a hug
    for s in (-1, 1): m.add(T([(s * .06, 1.2, -.12), (s * .42, 1.72, -.28), (s * .95, 1.96, -.18), (s * 1.45, 1.80, .10)], [.05, .07, .055, .015], 7, flat=.7), W1, W2)
    fan(m, 9, lambda t: ((.14 + .74 * t, 1.36 + .56 * t, -.20), (.26 + 1.02 * t, .52 + .46 * t, -.22 + .10 * t), (0, 0, -1)), .10); fan(m, 7, lambda t: ((.88 + .52 * t, 1.94 - .10 * t, -.18 + .24 * t), (1.24 + .80 * t, .92 + .74 * t, -.06 + .34 * t), (0, 0, -1)), .085, 7)
    fan(m, 7, lambda t: ((.16 + .62 * t, 1.44 + .48 * t, -.24), (.22 + .80 * t, 1.04 + .48 * t, -.28), (0, 0, -1)), .085)
@model('ru:hortum', ground=False)
def _(m):   # five bands wound round a funnel
    for i in range(5):
        a0 = i * 2 * PI / 5; n = 30; V, F = [], []
        for j in range(n + 1):
            t = j / n; a = a0 + t * 7.2; r = .34 + 1.35 * t ** 1.25; y = 4.0 * t; w = .20 + .34 * math.sin(t * PI); c, s = math.cos(a), math.sin(a); V += [(c * r, y - w, s * r), (c * (r + .10), y, s * (r + .10)), (c * (r * .96), y + w, s * (r * .96)), (c * (r - .05), y, s * (r - .05))]
        for j in range(n): p, q = j * 4, j * 4 + 4; F += [[p + k, p + (k + 1) % 4, q + (k + 1) % 4, q + k] for k in range(4)]
        m.add(outward(Geo(V, F)), W1, W2, ang=60)
# ---- solid
@model('yt:kilic', ground=False)
def _(m):   # five metres of the sky's sword
    B, B2 = 0xfff4cc, 0xe8b850; m.add(prism([(0, 0), (.30, .62), (.33, 3.3), (-.33, 3.3), (-.30, .62)], .13, .05, 1), B, B2, spec=.8, ang=22, wear=.4); m.glow(prism([(0, .5), (.06, .9), (.07, 3.1), (-.07, 3.1), (-.06, .9)], .16, .01, 1), 0xfffbe8, 0xffd468, .9)
    g = [(-.95, 3.42), (-.62, 3.26), (.62, 3.26), (.95, 3.42), (1.02, 3.72), (.60, 3.54), (-.60, 3.54), (-1.02, 3.72)]; m.add(prism(g, .26, .05, 1), GD_, GDD, spec=.7); [m.add(sphere(.13, 2).at(s * 1.0, 3.72, 0), 0xe05a3a, 0x7a1c1c, spec=.8) for s in (-1, 1)]
    m.add(tube([(0, 3.5, 0), (0, 4.5, 0)], [.10, .09], 9), 0x7a2430, 0x4a1420); [m.add(torus(.105, .024, 12, 5).rot(PI / 2).at(0, 3.68 + i * .17, 0), GD_, GDD) for i in range(5)]; m.add(crystal(.42, .19, 8, 1).at(0, 4.5, 0), GD_, GDD, spec=.7)
    for z in (.10, -.10): m.add(tamga(.62, .03).at(0, 2.6, z), 0xd8862a, 0x8a4a14)
@model('yt:kalkan', ground=False)
def _(m):
    m.add(lathe([(.01, .10), (.16, .10), (.20, .05), (.44, .02), (.50, .05), (.54, .02), (.54, -.03), (.01, -.02)], 20).rot(PI / 2), GD_, GDD, spec=.6, ang=30); m.add(lathe([(.21, .062), (.42, .034), (.42, .01), (.21, .03)], 20, cap=False).rot(PI / 2), 0x9a2834, 0x5a141e); m.add(tamga(.30, .03).at(0, 0, .12), 0xfff0b8, 0xd8a040)
    for i in range(10): a = i * PI / 5; m.add(sphere(.028, 1).at(math.cos(a) * .47, math.sin(a) * .47, .055), 0xfff0c0, GD_)
@model('yt:yada', ground=False)
def _(m):   # the stone that calls the weather, in two hoops
    m.add(crystal(1.1, .34, 6, 4, .4, .02).at(0, -.55, 0), 0xe8fbff, 0x5aa8d0, spec=.9, ang=20); m.glow(crystal(.86, .2, 6, 4, .4, 0).at(0, -.43, 0), 0xf4ffff, 0x9ae0f8, 1.0)
    for r, a, b in ((.62, .5, 0), (.76, -.4, .9)): m.add(torus(r, .035, 30, 6).rot(PI / 2 + a, 0, b), GD_, GDD, spec=.6); [m.add(cube(.09, .09, .09, .015).at(r * math.cos(k * PI / 2), r * math.sin(k * PI / 2), 0).rot(PI / 2 + a, 0, b), 0xfff0b8, GD_) for k in range(4)]
@model('yt:kabuk')
def _(m):   # blades of ice all round, leaning in
    q = rs(5)
    for i in range(15):
        a = i * 2 * PI / 15 + q.uniform(-.1, .1); h = q.uniform(.7, 1.0) * (1.35 if i % 3 == 0 else .8); r = 1.0 + q.uniform(-.06, .12); m.add(crystal(h, .17 + .07 * (i % 3 == 0), 5, i, .55, .01).rot(-.32, 0, q.uniform(-.2, .2)).rot(0, a, 0).at(math.sin(a) * r, -.05, math.cos(a) * r), 0xeefaff, 0x58b0ea, spec=.8, ang=18, wear=.5)
@model('yt:kaya', ground=False)
def _(m):
    m.add(rock(1.0, .92, .96, 21, 11, 2), 0x8a7a72, 0x4a3e44, wear=1); m.add(tamga(.62, .07).at(0, 0, .43), 0xffb040, 0xc8481a)
    for i in range(6): a = i * 1.05; m.glow(tube([(math.cos(a) * .47, math.sin(a) * .42, -.1), (math.cos(a + .4) * .40, math.sin(a + .4) * .36, .24), (math.cos(a + .2) * .18, math.sin(a + .2) * .18, .46)], [.02, .035, .015], 5), 0xffd070, 0xe85a1a, 1.0)
if __name__ == '__main__':
    t0 = time.time(); only = sys.argv[1:]; out = {}; tr = 0
    for k, f in MODELS.items():
        if only and not any(k.startswith(o) for o in only): continue
        out[k] = f().bake(12); n = sum(len(v['I']) // 3 for v in out[k].values()); tr += n; print(k, n, end=' · ', flush=True)
    b, _ = pack.write(out); open(H_ + '/../out/yetenek46' + ('_t' if only else '') + '.bin', 'wb').write(b); print('\n', len(out), 'models', tr, 'tris', len(b) // 1024, 'KB', round(time.time() - t0, 1), 's')
