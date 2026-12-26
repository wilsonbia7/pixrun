"""V46 · set pieces of the road (nine lands): python engel46.py [keys] → ../out/engel46.bin   ASSET SLOT (set pieces)
uc:m<th>/uc:f<th> = walls of a chasm that cuts the whole road (a 3 m stretch of both sides; the far wall), ur:n/f/s<th> = its broken lips,
hg:<th> = the frame the ropes hang from, hr:grip, dv:drum, ky:<th> = the boulder, kb:<th> = the dam only the boulder breaks (one lane),
ag:<th> = what falls over the chasm and becomes the way (24 m along -z), ak:<th> = its root, a 4 m run-up, kp:<th> = one plank field of the falling
bridge (one lane, 1.5 m), kr:<th> = 3 m of its rope rails"""
import os, sys, time; H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_ + '/..']
from blocks import *
from blocks41 import STUFF
import pack
MODELS = {}; model = reg(MODELS)
XW, DP = 5.6, 9.0
GLOW = [0x3a5a4a, 0x6a7a2c, 0xc88a3a, 0x9a5ae0, 0xff6a24, 0x7a4ad0, 0x7ac0e8, 0xe0a050, 0x7a8ae0]
GD_, GDD = 0xf0c060, 0x8a5a1c
MIST = [0x2c4654, 0x4a5630, 0x6a4a34, 0x5a3a8a, 0xb0441c, 0x46347a, 0x4a78a8, 0x8a5c3a, 0x38428a]
def deep(c, c2, g, k=0.5): return lambda V, N=None: mix(mix(rgb(c) * 1.1, c2, np.clip(fbm(V, 0.9, 3) * 1.6 - 0.3, 0, 1)[:, None]), mix(rgb(c2) * k, g, 0.45), np.clip((-V[:, 1] - 0.6) / 7.5, 0, 1)[:, None])
def mist(th): return lambda V, N=None: mix(rgb(MIST[th]) * .30, rgb(MIST[th]) * .95, (np.floor(np.clip(fbm(V * [.8, 0, 2.2] + 40, .7, th) * 2.6 - .8, 0, 1) * 4) / 4)[:, None])   # what it goes down into, in four hard tones
def face(m, W, th, sd, place):   # a cut through the ground, W wide, facing +z: the road's own courses on top, then living rock in big planes
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(sd); fn = deep(s1, s2, MIST[th]); n = max(2, int(round(W / 1.05)))
    for r in range(2):
        for i in range(n): w = W / n; m.add(place(tile(w * 0.97, 0.42, 0.10 + 0.12 * q.uniform(), 0.04).at(-W / 2 + (i + 0.5) * w, -0.22 - r * 0.43, 0)), s1, s2, fn=fn, wear=0.9)
    nx, y = max(2, int(round(W / 1.7))), -0.86
    for r in range(4):
        h = (1.5, 1.9, 2.2, 2.6)[r]
        for i in range(nx):
            w = W / nx; k = rock(w * 0.66, h * 0.62, 0.55 + 0.3 * q.uniform(), sd * 7 + r * 5 + i, 7, 1).at(-W / 2 + (i + 0.5) * w + q.uniform(-.12, .12), y - h / 2, -0.32 - 0.12 * r); m.add(place(k), s1, s2, fn=fn, wear=0.7, gr=0.3)
        y -= h
    m.add(place(cube(W, DP, 0.1, 0, cell=2).at(0, -DP / 2, -0.55)), s2, s2, fn=fn, wear=0)
    if th in (0, 1):   # roots hang out of the earth
        for i in range(max(1, int(W / 2.4))): x = q.uniform(-W / 2 + .3, W / 2 - .3); m.add(place(tube(spline([(x, -0.3, 0.1), (x + q.uniform(-.2, .2), -1.0, 0.42), (x + q.uniform(-.3, .3), -1.9 - q.uniform(0, .8), 0.34)], 4), np.linspace(0.07, 0.015, 9), 5)), c, c2)
    if th == 3: [cr_(m, place, q.uniform(-W / 2, W / 2), -2.2 - q.uniform(0, 3), q, i) for i in range(max(1, int(W / 2)))]
    if th == 4: [m.glow(place(tube(spline([(x, -1.2, 0.34), (x + .15, -3, 0.5), (x - .1, -6, 0.4)], 3), 0.09, 5)), 0xff9a3a, 0xc83a10, 0.6) for x in np.arange(-W / 2 + 0.8, W / 2, 2.6)]
    if th == 6: icicles_(m, place, W, q)
def cr_(m, place, x, y, q, i): m.glow(place(crystal(1.3, 0.2, 6, i).rot(PI / 2 - 0.5, 0, q.uniform(-.5, .5)).at(x, y, 0.1)), 0xc890ff, 0x6a3ab0, 0.5)
def icicles_(m, place, W, q): [m.add(place(lathe([(0.01, -0.9 * k), (0.08 * k + .02, 0)], 6).at(x, -0.92, 0.25)), 0xe4f4ff, 0x8ab4d8, spec=0.6) for x, k in zip(np.arange(-W / 2 + .3, W / 2, 0.62), q.uniform(.5, 1.3, 40))]
def lip(m, P, th, sd, h=0.2):   # broken paving along a line of points
    c, c2, s1, s2, b, b2, g = STUFF[th]; q = rs(sd)
    for i, (x, z) in enumerate(P): m.add(rock(0.34 + .08 * q.uniform(), h * q.uniform(.7, 1.25), 0.27 + .06 * q.uniform(), sd * 31 + i, 7, 1).rot(q.uniform(-.2, .2), q.uniform(0, 6), q.uniform(-.2, .2)).at(x + q.uniform(-.06, .06), 0.02, z + q.uniform(-.08, .08)), s1, s2, wear=0.95)
for th in range(9):
    def mk(th=th):
        c, c2, s1, s2, b, b2, g = STUFF[th]
        @model(f'uc:m{th}', ground=False)
        def _(m):
            [face(m, 3.0, th, 3 + th + (0 if s < 0 else 50), lambda G, s=s: G.at(0, 0, 0).rot(0, -s * PI / 2, 0).at(s * XW, 0, -1.5)) for s in (-1, 1)]
            fl = Geo([(x, -DP + .5 + .35 * math.sin(x * 1.3 + z * 2.1), z) for z in (0, -1, -2, -3) for x in np.linspace(-XW - .6, XW + .6, 9)], [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(3) for j in range(8)])   # the mist it goes down into
            m.glow(fl, MIST[th], MIST[th], .0, fn=mist(th))
        @model(f'uc:f{th}', ground=False)
        def _(m): face(m, 2 * XW + 1.6, th, 90 + th, lambda G: G); m.glow(cube(2 * XW + 2.4, .1, 3, 0, cell=1).at(0, -DP + .45, -.4), MIST[th], MIST[th], .0, fn=mist(th))
        @model(f'ur:n{th}')
        def _(m): lip(m, [(x, 0.16) for x in np.arange(-XW, XW + .1, 0.62)], th, th + 2); m.danger(-3.9, 3.9, 0.24, 0.34, 0.075, sd=th)
        @model(f'ur:f{th}')
        def _(m): lip(m, [(x, -0.14) for x in np.arange(-XW, XW + .1, 0.72)], th, th + 12, 0.16)
        @model(f'ur:s{th}')
        def _(m): [lip(m, [(s * (XW + .12), z) for z in (-0.4, -1.1, -1.9, -2.6)], th, th + 22 + s, 0.2) for s in (-1, 1)]
        @model(f'hg:{th}')
        def _(m):   # two masts beside the road, a yard across, a banner of the land on each
            for s in (-1, 1):
                m.log((s * 7.0, -0.4, 0.5), (s * 6.25, 13.4, 0), [0.40, 0.27], c, c2, sd=th + s, seg=9, step=1.4); m.log((s * 8.7, -0.3, -0.7), (s * 6.45, 8.4, -0.1), [0.24, 0.17], c, c2, sd=th + 3 + s, seg=7, step=1.6)
                for y in (2.2, 8.4, 12.7): m.add(torus(0.42, 0.07, 14, 6).rot(PI / 2).at(s * (7.0 - 0.75 * (y + .4) / 13.8), y, 0.5 - .5 * (y + .4) / 13.8), 0xc8a878, 0x8a6a44)
                for i in range(4): m.add(rock(0.5, 0.36, 0.46, th * 9 + i + s, 7, 1).at(s * 7.0 + math.cos(i * 1.6) * .55, 0.1, .5 + math.sin(i * 1.6) * .5), s1, s2, wear=0.9)
                m.add(cloth(0.9, 2.5, 5, 7, 0.09, 1.4, 0.5, th + s).at(s * 5.6, 12.6, 0.36), b, b2, ang=70); m.add(tamga(0.5, 0.03).at(s * 5.6, 11.6, 0.44), GD_, GDD, spec=0.4)
            m.log((-7.0, 13.0, 0), (7.0, 13.1, 0), [0.26, 0.26], c, c2, sd=th + 7, seg=9, step=1.4)
            for l in (-1, 0, 1): m.add(torus(0.34, 0.08, 14, 6).rot(0, PI / 2, 0).at(l * 2.6, 13.04, 0), GD_, GDD, spec=0.5); m.add(torus(0.34, 0.06, 14, 6).rot(0, PI / 2, 0).at(l * 2.6 + .16, 13.04, 0), 0xc8a878, 0x8a6a44)
        @model(f'ropeStake:{th}')
        def _(m):   # posts stand at the road's edge only; the yard is over his head, the ropes start on it
            for s in (-1, 1):
                m.log((s * 5.0, -.3, .1), (s * 4.75, 3.35, 0), [.26, .20], c, c2, sd=th + s, seg=9, step=1.2); m.log((s * 5.9, -.2, .9), (s * 4.85, 2.5, .1), [.16, .11], c, c2, sd=th + 5 + s, seg=7, step=1.2); m.add(torus(.27, .06, 12, 6).rot(PI / 2).at(s * 4.8, 2.72, 0), GD_, GDD, spec=.4)
                for i in range(3): m.add(rock(.36, .28, .34, th * 9 + i + s, 7, 1).at(s * 5.0 + math.cos(i * 2.1) * .4, .08, .1 + math.sin(i * 2.1) * .4), s1, s2, wear=.9)
                m.add(cloth(.6, 1.2, 4, 5, .06, 1.2, .5, th + s).at(s * 4.2, 2.62, .16), b, b2, ang=70)
            m.log((-5.1, 2.84, 0), (5.1, 2.84, 0), [.16, .16], c, c2, sd=th + 7, seg=8, step=1.4)
            for l in (-1, 0, 1): m.add(torus(.21, .06, 12, 6).rot(0, PI / 2, 0).at(l * 2.6, 2.84, 0), GD_, GDD, spec=.5)
        for kind in range(3):
            @model(f'rope:{th}:{kind}', ground=False)
            def _(m, kind=kind):   # 24 m of the three ropes: climbing, level, coming down
                sm = lambda u: u * u * (3 - 2 * u); y = lambda z: (lambda u: 2.5 + 9.7 * sm(u) if kind == 0 else 12.2 - 9.7 * sm(u) if kind == 2 else 12.2)((12 - z) / 24); q = rs(th * 5 + kind)
                rc = [(0xc8a878, 0x8a6a44), (0x8a9a5a, 0x55603a), (0xb0a890, 0x6c665c), (0xc8b0ff, 0x7a5ac0), (0x8a7a74, 0x4a3e3c), (0xd8d6cc, 0x9a968c), (0xdcecf6, 0x8a9cb4), (0xd8b070, 0x94703c), (0xc0c8f0, 0x6a74b0)][th]
                for l in (-1, 0, 1):
                    for a in (0, PI): m.add(tube([(l * 2.6 + .035 * math.cos(a + z * 2.6), y(z) + .035 * math.sin(a + z * 2.6), z) for z in np.linspace(12, -12, 49 if kind != 1 else 33)], .042, 4, False), rc[0], rc[1], spec=.2)
                    for z in (6.5, -5.5):   # a rag of the land tied on
                        z += q.uniform(-1.5, 1.5); m.add(cloth(.16, .62, 3, 4, .05, 1.4, .8, th + l).at(l * 2.6, y(z) - .04, z), b if (l + kind) % 2 else GD_, b2 if (l + kind) % 2 else GDD, ang=70); m.add(torus(.09, .03, 8, 5).at(l * 2.6, y(z), z), GD_, GDD, spec=.4)
        @model(f'ky:{th}', ground=False)
        def _(m):   # a stone as high as two men, worn round, a tamga cut in it
            r = 1.24; k = sphere(r, 3).rough(0.16, 1.5, th, 3); m.add(k, s1, s2, gr=0.35, f=(2.4,) * 3, wear=1.0)
            q = rs(th)
            for i in range(9): u = q.normal(size=3); u /= np.linalg.norm(u); m.add(rock(0.42, 0.2, 0.38, i + th * 4, 6, 1).rot(math.acos(np.clip(u[1], -1, 1)), 0, 0).rot(0, math.atan2(u[0], u[2]), 0).at(*(u * r * 0.95)), mix(s1, s2, .5), s2, wear=1)
            for a in (0, PI): m.add(tamga(0.9, 0.07).at(0, 0, r * 0.98).rot(0, a + PI / 2, 0), mix(s2, 0x100c14, .4), 0x18121c, wear=0)
            if th == 4: [m.glow(tube(spline([(math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, z) for a in np.linspace(a0, a0 + 1.6, 6)], 3), 0.05, 5), 0xff9a3a, 0xc83a10, .7) for a0, z in ((0, .2), (2.2, -.3), (4.2, .1))]
            if th in (0, 1): m.moss(sphere(r * 1.0, 2), thick=0.08, noise=0.75, up=0.2, sd=th, tris=160)
            if th == 6: m.snow(sphere(r, 2), thick=0.1, tris=160)
        @model(f'kb:{th}')
        def _(m):   # stones and beams heaped shut; cracks of light where the boulder will go through
            q = rs(th + 60); m.add(cube(2.56, 2.7, 0.5, 0.0).at(0, 1.35, -0.3), mix(s2, 0x100c14, .5), wear=0); y = 0
            for r in range(5):
                h = 0.6; o = 0.32 * (r % 2); n = 3
                for i in range(n): m.add(block(0.84, h * .96, 0.5, th * 9 + r * 3 + i, 0.06, 0.05, 0.9).rot(0, q.uniform(-.08, .08), q.uniform(-.03, .03)).at(-0.87 + i * 0.87 + (o - .16) * .3, y + h / 2, 0.04 + q.uniform(-.06, .1)), mix(s1, s2, q.uniform(0, .5)), s2, wear=1)
                y += h
            m.log((-1.25, 0.5, .42), (1.2, 2.5, .40), 0.13, c, c2, sd=th, seg=8); m.log((1.25, 0.4, .5), (-1.15, 2.2, .52), 0.12, c, c2, sd=th + 4, seg=8)
            for i in range(4): m.add(rock(.34, .24, .3, i + th, 6, 1).at(-1 + i * .66, .1, .5), s1, s2, wear=.9)
            m.glow(tube(spline([(-.5, .3, .33), (-.1, 1.0, .36), (-.3, 1.7, .33), (.2, 2.5, .36)], 3), .03, 5), 0xffd070, 0xe08a30, .5); banner(m, 2.95, 0.46, 1.5, 0.58)
        @model(f'ag:{th}', ground=False)
        def _(m): faller(m, th)
        @model(f'ak:{th}')
        def _(m):   # the ground torn up with the root: a run-up of planks and earth to 1.25 m
            m.add(Geo([(-1.2, 0, 0), (1.2, 0, 0), (1.12, 1.2, -4), (-1.12, 1.2, -4), (-1.35, -.05, 0), (1.35, -.05, 0), (1.35, -.05, -4), (-1.35, -.05, -4)], [(0, 1, 2, 3), (1, 5, 6, 2), (4, 0, 3, 7)]), mix(s2, 0x5a4030, .5), 0x2e2220, gr=.4, wear=.6)
            for i in range(8): z = -0.25 - i * .5; y = 1.25 * -z / 4; m.add(cube(2.24, .1, .44, .03).rot(-0.30, 0, rs(i + th).uniform(-.03, .03)).at(0, y + .03, z), mix(c, c2, (i % 3) * .3), c2, gr=.35, f=(2, 9, 9), wear=.9)
            for s in (-1, 1):
                m.add(tube(line((s * 1.12, .1, .1), (s * 1.12, 1.36, -4), 6), .07, 7), GD_, GDD, spec=.4)
                for i in range(4): m.add(rock(.36, .26 + .1 * i, .4, i + th + s, 6, 1).at(s * 1.3, .08 + .12 * i, -.5 - i), s1, s2, wear=.9)
        @model(f'kp:{th}', ground=False)
        def _(m):
            q = rs(th + 70); W_, W2 = {2: (0xb08050, 0x6a4428), 3: (0xb8a0e0, 0x5a4090), 5: (0xd0c4b4, 0x7a6c68), 6: (0xc8dcf0, 0x7a98bc)}.get(th, (0x9a7048, 0x5c402a))
            for i in range(3): m.add(cube(2.5, .13, .44, 0, cell=9).rot(q.uniform(-.02, .02), q.uniform(-.03, .03), q.uniform(-.02, .02)).at(q.uniform(-.04, .04), -.075, -.5 + i * .5), mix(W_, W2, q.uniform(0, .35)), W2, gr=.35, f=(2, 9, 9), wear=.9)
            for s in (-1, 1): m.add(cube(.13, .14, 1.5, 0, cell=9).at(s * .95, -.21, 0), W2, W2, wear=.5)
        @model(f'kr:{th}')
        def _(m):
            for s in (-1, 1):
                m.log((s * 4.3, -1.6, 0), (s * 4.36, 1.55, 0), .12, c, c2, sd=th + s, seg=6, step=1.6); m.add(torus(.14, .04, 8, 4).rot(PI / 2).at(s * 4.36, 1.25, 0), GD_, GDD, spec=.4)
                for y, g_ in ((1.25, .22), (.62, .16)): m.add(tube([(s * 4.36, y - g_ * (1 - (2 * t - 1) ** 2), -3 * t) for t in np.linspace(0, 1, 4)], .045, 4), 0xc8a878, 0x8a6a44)
    mk()
def faller(m, th):   # 24 m along -z, back at y = 1.25 (round, flattened on top so he runs on it), broken end last
    c, c2, s1, s2, b, b2, g = STUFF[th]; L = 24.0; top = lambda V: np.stack([V[:, 0], np.minimum(V[:, 1], 1.23), V[:, 2]], 1); q = rs(th + 80)
    if th in (0, 1, 7):   # a tree: oak, bog alder, date palm
        R = 1.16; m.add(tube([(0, .16, -z) for z in np.linspace(0, L, 25)], np.linspace(R, R * .86, 25), 14, False, prof=lambda t, a: 1 + .05 * np.sin(a * 5 + t * 9) + .04 * np.sin(a * 11 + t * 30)).fn(top), c, c2, gr=.35, f=(7, 7, 1.2), wear=.7)
        for s in (-1, 1):
            for i, z in enumerate((4.5, 10.5, 16, 20.5)): m.log((s * .8, .4, -z - s), (s * (1.9 + .5 * (i % 2)), .9 + .3 * i % .8, -z - s - 1.3), [.2, .07], c, c2, sd=i, seg=7, step=.8)
        if th != 7: [m.moss(sphere(1, 2).fn(lambda V: V * np.array([.62, .10, 1.3])).at(q.uniform(-.45, .45), 1.17, -z), thick=.04, noise=.5, up=.3, sd=int(z), tris=90) for z in (3, 9, 14, 20)]
        m.add(lathe([(.01, .05), (.5, .0), (R, -.05)], 14).rot(PI / 2).at(0, .16, .02).fn(top), 0xd0a070, 0x9a6a40)
        for i in range(16): z = -.9 - i * 1.45; m.add(cube(1.1 + .3 * (i % 2), .05, .16, 0).at(q.uniform(-.1, .1), 1.25, z), mix(c, 0xffffff, .22), c2, wear=0)
    else:   # a column: drums of stone, brass-bound masonry, crystal, basalt, bone, ice, a sky stone
        A, B = {2: (s1, s2), 3: (0xb898f0, 0x5a3aa0), 4: (0x6a5a62, 0x2e2630), 5: (0xe0d4c0, 0x94806c), 6: (0xcfe6fa, 0x7aa4d0), 8: (s1, s2)}[th]; n = 8; w = L / n; sd = 6 if th in (3, 4) else 14
        for i in range(n):
            z = -(i + .5) * w; k = tube([(0, 0, w * .49), (0, 0, w * .44), (0, 0, -w * .44), (0, 0, -w * .49)], [1.04, 1.16, 1.16, 1.04] if th != 5 else [1.18, .98, .98, 1.18], sd, True, prof=(lambda t, a: 1 - .05 * np.abs(np.sin(a * 5))) if th in (2, 8) else None).rot(0, 0, q.uniform(-.1, .1) if sd > 6 else PI / 6).at(q.uniform(-.05, .05), .14, z).fn(top)
            m.add(k, A, B, gr=.25, wear=1, spec=.35 if th in (3, 6) else 0, ang=30)
            if th in (2, 8) and i % 2: m.add(torus(1.17, .06, 18, 6).at(0, .14, z + w * .5).fn(lambda V: np.stack([V[:, 0], np.minimum(V[:, 1], 1.27), V[:, 2]], 1)), GD_, GDD, spec=.5)
            if th == 4: m.glow(cube(1.5, .03, .07, 0).at(0, 1.24, z + w * .5), 0xff9a3a, 0xc83a10, .6)
            if th == 3: m.glow(cube(.05, .03, w * .7, 0).at(q.uniform(-.7, .7), 1.24, z), 0xe8c8ff, 0x9a5ae0, .5)
            if th == 6: m.snow(cube(1.6, .1, w * .6, .04, cell=3).at(q.uniform(-.2, .2), 1.17, z), thick=.05, tris=50, sd=i)
        m.add(lathe([(.01, .12), (.6, .1), (1.1, .0)], sd).rot(PI / 2).at(0, .14, .02).fn(top), A, B, wear=1)
        if th == 8 or th == 2: m.add(tamga(1.1, .04).at(0, .2, .16), GD_, GDD, spec=.4)
@model('hr:grip', ground=False)
def _(m):   # the end of a rope: a bound loop and a gold ring, y = 0 where the hands go
    m.add(torus(.24, .06, 18, 7).at(0, -.18, 0), GD_, GDD, spec=.6); m.add(tube([(0, .05, 0), (0, .22, 0), (0, .5, 0)], [.10, .13, .06], 9), 0xd8c098, 0x9a7a50); m.add(tube([(0, .1, 0), (0, .18, 0)], .15, 9), CRIMSON if 0 else 0x3a6ac0, 0x1c2f6a); tas = lathe([(.01, -.95), (.10, -.9), (.05, -.5), (.02, -.44)], 9); m.add(tas, 0xf4e4c0, 0xb89a60)
@model('dv:drum')
def _(m):   # the shaman's great drum on its low stand: a taut hide, gold rim, felt teeth in blue and cream
    m.add(lathe([(1.0, 0), (1.16, .16), (1.2, .34), (1.14, .50), (1.06, .52)], 28), 0x8a3a2c if 0 else 0x3a5aa8, 0x1e2c62, gr=.2, wear=.6); m.add(lathe([(.01, .53), (.7, .54), (1.05, .52)], 28), 0xf4e4c4, 0xc8a878, gr=.3)
    for i in range(14): a = i / 14 * 2 * PI; m.add(prism([(-.17, .14), (.17, .14), (0, -.16)], .04, .008).at(0, .32, 1.19).rot(0, a, 0), 0xf0dcb4, 0xb8945c)
    m.add(torus(1.12, .065, 30, 7).rot(PI / 2).at(0, .50, 0), GD_, GDD, spec=.6); m.add(torus(1.08, .06, 30, 7).rot(PI / 2).at(0, .06, 0), GD_, GDD, spec=.6)
    m.glow(torus(.62, .035, 26, 5).rot(PI / 2).at(0, .555, 0), 0xffe08a, 0xffb040, .7)
    for a in np.arange(8) / 8 * 2 * PI: m.glow(prism([(0, .30), (.05, .42), (0, .54), (-.05, .42)], .02, 0).rot(-PI / 2).rot(0, a, 0).at(0, .56, 0), 0xffe08a, 0xffb040, .7)
    m.add(tamga(.42, .02).rot(-PI / 2).at(0, .555, 0), 0x8a2a2a if 0 else 0x2c4ea0, 0x1c2f6a)
if __name__ == '__main__':
    t0 = time.time(); only = sys.argv[1:]; out = {}; tr = 0
    for k, f in MODELS.items():
        if only and not any(k.startswith(o) for o in only): continue
        out[k] = f().bake(12); n = sum(len(v['I']) // 3 for v in out[k].values()); tr += n; print(k, n, end=' · ', flush=True)
    b, _ = pack.write(out); open(H_ + '/../out/engel46' + ('_t' if only else '') + '.bin', 'wb').write(b); print('\n', len(out), 'models', tr, 'tris', len(b) // 1024, 'KB', round(time.time() - t0, 1), 's')
