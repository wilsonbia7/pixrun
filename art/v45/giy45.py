"""V45 · what the hero wears, as solid pieces on his own bones, and the three outfits cut as clothes of their own: python giy45.py → ../out/giy45.bin, w/pel45.json
Keys: gy:<item id> (helmet, armour, one glove, one boot, collar of the cape), of:<outfit>:<bas|omuz|kol|bot>. Everything is written in the hero's own space
(y up, he looks to -z, soles at 0), so the game only adds the bones. ASSET SLOT (worn gear, outfits, cloth of the capes)"""
import os, sys, io, json, base64, numpy as np, math; os.environ['BL'] = '1'
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/..']
import bpy, kit, pack, esya45 as E, patron45 as B; from parca45 import *; from el45 import R, RP, It; from esya45 import ring, plate, scales, pauld, FUR, rad
def model(it, faces):
    m = kit.Model('x', ground=False); n = sum(len(g.tris()) for g, _, _ in it.P); r = min(1, faces / n)
    for g, s, sm in it.P:
        nf = len(g.tris())
        if r < 1 and nf > 30:
            try: g2 = kit.decimate(g, max(18, int(nf * min(1, r * (1.7 if nf < 160 else 1))))); g = g2 if len(g2.tris()) else g
            except Exception as e: print('dec', s, e)
        if not len(g.tris()): continue
        c = [tuple(int(v) for v in q) for q in RP[s]]; q = lambda i: (c[i][0] << 16) | (c[i][1] << 8) | c[i][2]
        if s[:2] == 'e_': m.glow(g, q(1), q(2), lit=.5)
        else: mt = R[s][1] >= .3; m.add(g, q(4), q(2 if mt else 3), gr=.10, spec=.6 if mt else .04, wear=.55 if mt else .3, ang=sm)
    return m
def put(it, k, at=(0, 0, 0), sq=(1, 1, 1), up=1):   # item space → the hero's space; up=-1 turns it upside down (a glove hangs)
    for g, _, _ in it.P: V = g.V; g.V = np.stack([-V[:, 0] * k * sq[0] * (1 if up > 0 else -1), V[:, 1] * k * sq[1] * up, -V[:, 2] * k * sq[2]], -1) + np.array(at)
    return it
def drop(it, f): it.P = [p for p in it.P if not f(p)]; return it
mk = lambda f: (lambda it: (f(it), it)[1])(It())
HELM = lambda f, k=.172, y=1.325, z=-.062: put(mk(f), k, (0, y, z), (1, 1, 1.08))
def TORSO(f):   # tassets go: they would beat against the thighs, the skirt is his own
    it = mk(f); return put(drop(it, lambda p: p[0].V[:, 1].mean() < .28), .205, (0, .845, -.012), (1.06, 1.0, 1.22))
def GLOVE(f): it = mk(f); return put(it, .150, (.158, .845, -.005), (1, 1.02, 1.10), -1)
def BOOT(f): return put(mk(f), .172, (.085, .0, .018), (1, 1.02, 1.05))
def COLL(f, k=.205):
    it = mk(f); return put(drop(it, lambda p: np.ptp(p[0].V[:, 1]) > 1.2 or p[0].V[:, 1].mean() < 1.45), k * 1.02, (0, .845 - .19 * k, .035), (1.05, 1, 1.35))
# ---- outfits
def furband(it, y, r, t, m='fur', z=0, sz=1.0, x=0, wave=.0): it.a(tube([(math.cos(a) * r + x, y + wave * math.sin(a * 5), math.sin(a) * r * sz + z) for a in np.linspace(0, 2 * PI, 33)], t, 11, cap=False, prof=FUR), m)
def mantle(it, rows, m, tufts, w=(.30, .74), y=(1.96, 1.30), dz=.72):   # a mantle of long hair: locks laid like shingles round the shoulders
    for r in range(rows - 1, -1, -1):
        t = r / max(1, rows - 1); R0 = w[0] + (w[1] - w[0]) * t; Y = y[0] + (y[1] - y[0]) * t; n = tufts + 2 * r
        for i in range(n):
            a = 2 * PI * (i + .5 * (r % 2)) / n; j = math.sin(i * 12.9 + r * 7.7) * .5; L = .42 + .10 * j; c, s = math.cos(a), math.sin(a); P = [(s * R0 * .92, Y + .10, c * R0 * dz * .92), (s * (R0 + .10), Y - L * .35, c * (R0 + .10) * dz), (s * (R0 + .12), Y - L, c * (R0 + .12) * dz)]
            it.a(tube(spline(P, 3), np.interp(np.linspace(0, 1, 7), [0, .45, 1], [.13, .12, .012]), 6, flat=.6), m if (i + r) % 3 else ('bone' if m == 'felt' else m))
def napecloth(it, m, r0=.72, r1=.86, y0=.22, y1=-.62, trim=None):   # a cloth from the hat down over the neck, open at the face
    A = np.linspace(rad(62), 2 * PI - rad(62), 25); it.a(Geo_([(math.sin(a) * r, y, math.cos(a) * r) for y, r in ((y0, r0), ((y0 + y1) / 2, (r0 + r1) / 2 + .03), (y1, r1)) for a in A], [[j * 25 + i, j * 25 + i + 1, (j + 1) * 25 + i + 1, (j + 1) * 25 + i] for j in range(2) for i in range(24)]), m, 60)
    if trim: it.a(tube([(math.sin(a) * r1, y1, math.cos(a) * r1) for a in A], .05, 7), trim)
def Geo_(V, F): V2 = [tuple(np.array(v) * [.95, 1, .95]) for v in V]; n = len(V); return kit.Geo(np.array(list(V) + V2, float), [f[::-1] for f in F] + [[i + n for i in f] for f in F])
def kis():   # KIŞ: a white wolf over the shoulders, a tall hat of fur with ear flaps, fur at the wrists and calves
    b = It(); b.a(lathe([(.70, .10), (.74, .5), (.70, .95), (.50, 1.22), (.02, 1.30)], 24, cap=False), 'blue', 60); napecloth(b, 'felt'); furband(b, .26, .78, .24, 'felt'); [b.a(tube(spline([(k * .74, .12, .0), (k * .84, -.30, .06), (k * .74, -.70, .10)], 4), np.interp(np.linspace(0, 1, 9), [0, .6, 1], [.20, .23, .10]), 10, prof=FUR), 'felt') for k in (1, -1)]; b.a(sphere(.17, 3).at(0, 1.34, 0), 'felt'); [b.a(tube([(math.sin(a) * r, y, math.cos(a) * r) for y, r in ((.5, .76), (.95, .72), (1.24, .46))], .028, 6), 'silver') for a in np.linspace(0, 2 * PI, 7)[:-1]]; gem(b, 0, .62, .80, .10, 'ice', 'silver')
    o = It(); mantle(o, 3, 'felt', 11, (.40, .86), (1.92, 1.42), .74); E.wolfface(o, 0, 1.30, .70, .95, 'silver', 'e_cyan')
    k = It(); furband(k, .42, .44, .16, 'felt'); furband(k, .18, .47, .16, 'felt'); k.a(lathe([(.36, .95), (.40, .5)], 16, cap=False), 'blue')
    t = It(); E.boot(t, 'leather'); furband(t, 1.86, .46, .19, 'felt', -.10); furband(t, 1.52, .44, .19, 'felt', -.11); furband(t, 1.18, .42, .18, 'felt', -.11); [t.a(tube([(math.cos(a) * r, y + .10 * math.sin(a), math.sin(a) * r - .11) for a in np.linspace(0, 2 * PI, 19)], .035, 6, cap=False), 'dleather') for y, r in ((.62, .345), (.86, .355))]
    return b, o, k, t
def kul():   # KÜL: a hood of ash, one shoulder of cooling lava, torn wrappings
    b = It(); b.a(lathe([(.80, -.30), (.84, .10), (.82, .55), (.66, 1.0), (.34, 1.34), (.02, 1.46)], 24, cap=False, arc=2 * PI).fn(lambda V: V * np.stack([np.ones(len(V)), np.ones(len(V)), np.where(V[:, 2] > 0, .94, 1.16)], -1) + np.stack([V[:, 0] * 0, V[:, 0] * 0, -.30 * np.clip(V[:, 1] - .8, 0, 1)], -1)), 'dleather', 60)
    b.a(tube(spline([(-.62, -.30, .60), (-.60, .30, .66), (-.30, .82, .74), (0, .96, .78), (.30, .82, .74), (.60, .30, .66), (.62, -.30, .60)], 5), .075, 8), 'red'); b.a(lathe([(.02, .02), (.47, .02), (.50, -.02)], 20).rot(PI / 2).sc(1, 1.15, 1).at(0, .32, .83), 'black'); [b.a(sphere(.075, 2).sc(1.4, .7, .7).at(s * .20, .38, .88), 'e_red') for s in (1, -1)]
    o = It(); o.a(tube(spline([(math.sin(a) * .50, 1.80 + .10 * math.sin(a * 3), math.cos(a) * .40) for a in np.linspace(0, 2 * PI, 13)], 3), .17, 9, cap=False), 'dleather'); o.a(tube(spline([(math.sin(a) * .56, 1.66 + .08 * math.sin(a * 2 + 1), math.cos(a) * .46) for a in np.linspace(0, 2 * PI, 13)], 3), .13, 9, cap=False), 'red')
    s = 1; g = remesh([sphere(.40, 3).sc(1.0, .72, 1.0).at(.86, 1.70, 0), sphere(.30, 3).sc(1.0, .8, 1.1).at(1.08, 1.46, 0), sphere(.22, 3).at(.70, 1.92, .05)], .03, 4, 3000); o.a(g, 'lava', 30)
    [o.a(tube(spline([(.80 + .16 * i, 1.98 - .20 * i, z * .30), (1.00 + .16 * i, 2.24 - .18 * i, z * .36), (1.10 + .20 * i, 2.52 - .22 * i, z * .30)], 4), np.linspace(.12, .006, 9), 7), 'lava') for i in range(2) for z in (1, -1)]
    [o.a(tube(spline([(.90 + .50 * math.sin(a) * q, 1.74 + .36 * q * math.cos(a * 1.3), .54 * math.cos(a) * (1 if j % 2 else -1)) for q, a in ((.1, 0 + j), (.6, .5 + j), (1.0, .9 + j))], 4), .05, 6), 'e_red' if j % 2 else 'e_gold') for j in range(6)]
    k = It(); [k.a(tube([(math.cos(a) * (.44 - .10 * y), y + .05 * math.sin(a), math.sin(a) * (.44 - .10 * y)) for a in np.linspace(0, 2 * PI, 17)], .062, 6, cap=False), 'dleather' if i % 3 else 'red') for i, y in enumerate(np.linspace(.10, 1.0, 8))]
    t = It(); E.boot(t, 'dleather'); [t.a(tube([(math.cos(a) * r, y + .08 * math.sin(a), math.sin(a) * r - .11) for a in np.linspace(0, 2 * PI, 17)], .055, 6, cap=False), 'red' if i == 4 else 'lava') for i, (y, r) in enumerate(zip(np.linspace(.6, 1.85, 6), np.linspace(.34, .42, 6)))]; t.a(sphere(.24, 3).sc(1.05, .8, 1.1).at(0, .26, .74), 'lava', 30)
    return b, o, k, t
def toren():   # TÖREN: the tall cap of a golden prince, wings of gold at the shoulders, a collar of plates
    b = It(); b.a(lathe([(.72, .08), (.76, .40), (.66, .95), (.42, 1.75), (.16, 2.55), (.02, 2.70)], 24, cap=False), 'red', 60); napecloth(b, 'red', trim='gold'); ring(.16, .78, .12, 'gold', b); ring(.44, .78, .05, 'gold', b); [b.a(plate(.24, .44, .05).rot(-.18, a, 0).at(math.sin(a) * .74, .78, math.cos(a) * .74), 'gold') for a in np.linspace(0, 2 * PI, 11)[:-1]]
    [b.a(tube(spline([(k * .10, .50, .78), (k * .40, 1.00, .56), (k * .10, 1.60, .46)], 4), np.linspace(.07, .02, 9), 7), 'gold') for k in (1, -1)]; sun(b, 0, .84, .78, .20, 12, 'gold', 'e_cyan', .06); b.a(sphere(.13, 2).at(0, 2.74, 0), 'gold'); [b.a(feather(.8, .16).rot(0, 0, PI / 2 + k * .22).at(k * .06, 2.60, -.05), 'bone') for k in (1, 0, -1)]; [b.a(tube([(k * .74, .06, .1), (k * .78, -.5, .1)], .035, 6), 'gold') for k in (1, -1)]; [gem(b, k * .78, -.55, .1, .09, 'ruby', 'gold') for k in (1, -1)]
    o = It(); [scales(o, lambda a, v: ((math.sin(a) * (.42 + .50 * v), 1.98 - .42 * v, math.cos(a) * (.42 + .50 * v) * .74), (math.sin(a), 0, math.cos(a))), 3, 12, .36, .42, ['gold', 'lapis', 'red'], 0, 2 * PI, tilt=.75)]; ring(1.98, .42, .09, 'red', o, .76); [wing(o, s, s * .74, 1.66, -.04, .92, 6, 'gold', 'red', 14, 78, 3, .19) for s in (1, -1)]; sun(o, 0, 1.50, .74, .24, 14, 'gold', 'e_cyan', .07)
    k = It(); k.a(lathe([(.52, 0), (.42, .5), (.32, 1.0)], 18, cap=False), 'red', 60); ring(.02, .53, .07, 'gold', k); ring(.30, .47, .04, 'gold', k); ring(.98, .33, .06, 'gold', k); [rhomb(k, 0, .62, z, .09, .16, 'gold') for z in (.40, -.40)]
    t = It(); E.boot(t, 'red', sole='gold'); [E.cuffb(t, y, r, .06, 'gold') for y, r in ((1.86, .43), (1.20, .365), (.62, .345))]; t.a(plate(.42, .60, .06).rot(-.06).at(0, 1.54, .33), 'gold'); gem(t, 0, 1.56, .39, .09, 'turq', 'gold')
    return b, o, k, t
def jobs():
    J = {}
    for r in range(4): J[f'gy:migfer{r}'] = (lambda r=r: HELM(getattr(E, f'migfer{r}')), 1300); J[f'gy:zirh{r}'] = (lambda r=r: TORSO(getattr(E, f'zirh{r}')), 2000); J[f'gy:eldiven{r}'] = (lambda r=r: GLOVE(getattr(E, f'eldiven{r}')), 700); J[f'gy:bot{r}'] = (lambda r=r: BOOT(getattr(E, f'bot{r}')), 800); J[f'gy:pelerin{r}'] = (lambda r=r: COLL(getattr(E, f'pelerin{r}')), 800)
    J['gy:pgkarakus'] = (lambda: HELM(B.pgkarakus), 1300); J['gy:pgatesdevi'] = (lambda: GLOVE(B.pgatesdevi), 700); J['gy:pgelci'] = (lambda: TORSO(B.pgelci), 2000); J['gy:pgbuzcan'] = (lambda: BOOT(B.pgbuzcan), 800); J['gy:pgalbasti'] = (lambda: COLL(B.pgalbasti), 800)
    for n, f in (('kis', kis), ('kul', kul), ('toren', toren)):
        S = {}
        def get(i, f=f, S=S): S or S.update(enumerate(f())); return S[i]
        J[f'of:{n}:bas'] = (lambda g=get: put(g(0), .172, (0, 1.325, -.062), (1, 1, 1.08)), 1400); J[f'of:{n}:omuz'] = (lambda g=get: put(g(1), .205, (0, .845, -.004), (1.06, 1.0, 1.22)), 2000); J[f'of:{n}:kol'] = (lambda g=get: put(g(2), .150, (.158, .845, -.005), (1, 1.02, 1.1), -1), 600); J[f'of:{n}:bot'] = (lambda g=get: put(g(3), .172, (.085, 0, .018), (1, 1.02, 1.05)), 800)
    return J
if __name__ == '__main__':
    J = jobs(); out, tr = {}, 0
    for k in (sys.argv[1:] or J):
        f, n = J[k]; it = f(); V = np.concatenate([p[0].V for p in it.P]); out[k] = model(it, n).bake(); c = {a: len(v['I']) // 3 for a, v in out[k].items()}; tr += sum(c.values()); print(k, c, V.min(0).round(2), V.max(0).round(2), flush=True)
    if not sys.argv[1:]: import pack; b, h = pack.write(out); open(H + '/../out/giy45.bin', 'wb').write(b); print(len(out), 'models', tr, 'tris', len(b) // 1024, 'KB')
