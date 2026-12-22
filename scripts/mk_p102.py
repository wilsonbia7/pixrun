#!/usr/bin/env python3
# V33: blocks, steps, platforms, ruin walls and pits come from the Blender parts
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("cached(key, () => v === 'plat' ? buildPlatform(rows * ROW) : v === 'ruin' ? buildRuinWall(rows * ROW) : v === 'step' ? buildStep(th, rows * ROW) : buildBlock(th, mover, rows * ROW))", "cached(key, () => blkParts(th, mover, rows, v))")
rep("  const d = cached('pit:' + kind, () => (K8_PIT[kind]", "  const d = cached('pit:' + kind, () => (BLM['pi:' + kind] ? blPit : K8_PIT[kind]")
rep("function blockObj(th, mover, rows, v) {", open(os.path.join(HERE, 'v33blk.js'), encoding='utf-8').read() + "function blockObj(th, mover, rows, v) {")
open(W, 'w', encoding='utf-8').write(s); print('mk_p102 ok')
