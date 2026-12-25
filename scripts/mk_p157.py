#!/usr/bin/env python3
# V41 part 4 · hero and run (scripts/v41hero.js, v41heroart.js, art/back41.py, art/v38/flat41.py)
import sys, os, base64, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page
p = Page('mk_p157', dead=True); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p.rep("const h3Has = (id) =>", io.open(R + '/scripts/v41heroart.js', encoding='utf-8').read() + "const h3Has = (id) =>")
p.rep("st = 0.90 + 0.20 * sf, v = uL * 2", "st = (0.90 + 0.20 * sf) * G41K.v[0], v = uL * 2")
p.rep("hipsY = SL_HB - 0.075 + bob * (0.92 + 0.16 * sf);", "hipsY = SL_HB - 0.075 + bob * (0.92 + 0.16 * sf) * G41K.v[1];")
p.rep("crLoop(S36_Y, u) * (u - Math.floor(u) > 0.3 ? 0.92 + 0.16 * sf : 1)", "crLoop(S36_Y, u) * (u - Math.floor(u) > 0.3 ? (0.92 + 0.16 * sf) * G41K.v[2] : 1)")
p.add(io.open(R + '/scripts/v41hero.js', encoding='utf-8').read())
p.done()
