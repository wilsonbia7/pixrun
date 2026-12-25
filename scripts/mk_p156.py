#!/usr/bin/env python3
# V41 part 3 · barriers: new block bodies, no flat tops, giant obstacles, a layouter with a memory (scripts/v41obs.js, art/roof41.py, blocks41.py, giants41.py)
import sys, os, base64, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page
p = Page('mk_p156', dead=True); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda n: base64.b64encode(open(R + '/art/out/%s.bin' % n, 'rb').read()).decode()
a = p.t.index('for (const b of BLB) blLoad(b);')
old = '\nblLoad('  # the later blobs win over the first ones
i = p.t.index('const BLB = ['); line = p.t[i:a]
p.t = p.t[:a] + 'for (const b of BLB) blLoad(b);\n' + ''.join("blLoad('%s');\n" % B(n) for n in ('blocks', 'blocks41', 'giants41', 'back41')) + p.t[a + len('for (const b of BLB) blLoad(b);\n'):]
# the body is the block's third letter
p.rep("const t = v === 'plat' ? 't' : v === 'ruin' ? 'r' : v === 'step' ? 's' : mover ? 'v' : 'p', k =", "const t = v === 'plat' ? 't' : v === 'ruin' ? 'r' : v === 'step' ? 's' : mover ? 'v' : v && BLM['bk' + th + v + 'f'] ? v : 'p', k =")
p.rep("const ruin = th === 0 && zoneAt(blk + 0.5) === Z_RUIN, plat = !ruin && th < 2 && Math.random() < 0.45; o.plat = plat; o.obj = blockObj(th, false, nr, ruin ? 'ruin' : plat ? 'plat' : '');", "const bd = body41(th, blk), ruin = th === 0 && bd === 'w' && zoneAt(blk + 0.5) === Z_RUIN, plat = bd === 't'; o.plat = plat; o.obj = blockObj(th, false, nr, ruin ? 'ruin' : plat ? 'plat' : bd === 'p' ? '' : bd);")
# two kinds of low and high obstacle a pattern, row by row, remembered
p.rep("const kL = pick(OB_KINDS.low[th]), kH = pick(OB_KINDS.high[th]), kS = pick(OB_KINDS.small[th]);", "const k2 = (l, s) => { const a = memPick(l, s, 2), b = memPick(l, s, 2); return [a, b]; }, kL2 = k2(OB_KINDS.low[th], 'low'), kH2 = k2(OB_KINDS.high[th], 'high'), kS2 = k2(OB_KINDS.small[th], 'small'), kL = kL2[0], turn = {}, nth = (r, s) => { const T = turn[s] || (turn[s] = []); let i = T.indexOf(r); if (i < 0) i = T.push(r) - 1; return i; }, kr = {}; for (const [s, re] of [['L', /[LJOD]/], ['H', /H/], ['S', /S/]]) { let i = 0; rows.forEach((row, r) => { if (re.test(row)) kr[s + r] = i++ & 1; }); }")
import re
i = p.t.index('function placePattern__v6('); j = p.t.index('\nfunction placeGate(', i); s = p.t[i:j]
s = s.replace("kAt(kL, 'low'", "kAt(kL2[kr['L' + r]], 'low'").replace("kAt(kH, 'high'", "kAt(kH2[kr['H' + r]], 'high'").replace("addObs(kS, lane", "addObs(kS2[kr['S' + r]], lane").replace(", turn = {}, nth = (r, s) => { const T = turn[s] || (turn[s] = []); let i = T.indexOf(r); if (i < 0) i = T.push(r) - 1; return i; }", "")
p.t = p.t[:i] + s + p.t[j:]
# the section's palette: the whole land's set, so the memory has something to choose from
p.rep("return { low: two(OB_KINDS.low[th]), high: two(OB_KINDS.high[th]), small: two(OB_KINDS.small[th]) };", "return { low: OB_KINDS.low[th], high: OB_KINDS.high[th], small: OB_KINDS.small[th] };")
p.rep("ZONE_KINDS[Z_RUIN].low = ['column',", "OB_KINDS.low[0].push('mosslog', 'column'); ZONE_KINDS[Z_RUIN].low = ['column',")
p.rep("const zn = zoneAt(zc), zl = ZONE_KINDS[zn]; if (!zl || !zl[slot]) return zonePit(base, zc); const key = zn + slot; return zonePit(zk[key] || (zk[key] = pick(zl[slot])), zc);", "const zn = zoneAt(zc), zl = ZONE_KINDS[zn]; if (!zl || !zl[slot]) return zonePit(base, zc); const key = zn + slot + base; return zonePit(zk[key] || (zk[key] = memPick(zl[slot], slot, 2)), zc);")
p.add(io.open(R + '/scripts/v41obs.js', encoding='utf-8').read())
p.done()
