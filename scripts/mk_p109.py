#!/usr/bin/env python3
# V33: the road's last pieces (v33env.js): giving-way lanes, vents, the boss gate, soft speed lines
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep('function drawSpeedLines() {', 'function drawSpeedLines__v32() {'); rep('function lndTick() {', 'function lndTick__v33() {'); rep('function v30DrawLines() {', 'function v30DrawLines__v32() {'); rep('function floatText(', 'function floatText__v33(')
rep("er_drip: k8VentAn([ERK.acid, ERK.acid2, 0xfff8c0, ERK.acidD]", "er_drip: k8VentAn([0xb068f0, 0xd8a8ff, 0xf0d8ff, 0x7a3ac0]")
rep("m.glow(G.cyl16, ERK.acid, 0, 0.1, 0, 1.0, 0.16, 1.0); }, ERK.acid);", "m.glow(G.cyl16, ERK.acid, 0, 0.1, 0, 1.0, 0.16, 1.0); }, 0xb068f0);")
a = "function calibrateObs() {"; rep(a, open(os.path.join(HERE, 'v33env.js'), encoding='utf-8').read() + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p109 ok')
