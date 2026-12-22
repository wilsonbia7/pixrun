#!/usr/bin/env python3
# V33: gear models from Blender: in the hand and on the icons
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("function eqHeld(R) {", "function eqHeld__v32(R) {"); rep("function hdIcon(it) {", "function hdIcon__v32(it) {")
code = open(os.path.join(HERE, 'v33item.js'), encoding='utf-8').read(); a = "function calibrateObs() {"; rep(a, code + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p106 ok')
