# checks the v3 yard patterns: (1) a pure ground route exists (tiers 0-1 must have one; steps may be forced only at tier 3),
# (2) wherever a roof ends, the runner who drops off lands on clear ground (a block front is allowed only one row on: a ledge grab)
import re, sys
src = open(sys.argv[1] if len(sys.argv) > 1 else 'scripts/mk_p13.py').read()
a0 = src.index('v3: yards'); pats = re.findall(r"\[(\d), ('[^\]]*')\]", src[a0:src.index('v0.11: crate alley', a0)])
BLOCK = set('Bbunq'); STEP = set('Tt'); OBST = set('LHSKP')
def cell(rows, r, l): return rows[r][l] if 0 <= r < len(rows) else '.'
bad = 0
for i, (tier, body) in enumerate(pats):
    tier = int(tier); rows = re.findall(r"'([^']{3})'", body); n = len(rows)
    # ground route: BFS over (row, lane); a row is passable on the ground unless it holds a block, step or ramp (ramps climb)
    def ground_ok(c, allow_climb):
        if c in BLOCK: return False
        if c in STEP or c in 'Rr': return allow_climb
        return True
    def route(allow_climb):
        cur = {l for l in range(3) if ground_ok(cell(rows, 0, l), allow_climb)}
        for r in range(1, n + 1):
            nxt = set()
            for l in cur:
                for l2 in (l - 1, l, l + 1):
                    if 0 <= l2 < 3 and ground_ok(cell(rows, r, l2), allow_climb) and (l2 == l or ground_ok(cell(rows, r - 1, l2), allow_climb)):
                        nxt.add(l2)
            cur = nxt
            if not cur: return False
        return True
    def escape():
        free = lambda c: c not in BLOCK and c not in STEP and c not in 'Rr'
        for l0 in range(3):
            cur = {l0}; out = False; r = 0
            while r <= n and cur and not out:
                nx = set()
                for l in cur:
                    for l2 in (l - 1, l, l + 1):
                        if not 0 <= l2 < 3: continue
                        c = cell(rows, r, l2)
                        if c == 'R' or c in STEP: out = True
                        elif free(c) and (l2 == l or free(cell(rows, r - 1, l2)) or cell(rows, r - 1, l2) == 'R'): nx.add(l2)
                cur = nx
                if r == n and cur: out = True
                r += 1
            if not out: return 'trapped from lane %d' % l0
        return ''
    g = route(False); gc = route(True)
    msg = []
    e = escape()
    if e: msg.append(e)
    if not g and tier <= 1: msg.append('no ground route (tier %d)' % tier)
    if not gc: msg.append('no route at all')
    if not g and tier == 2 and any(c in STEP for row in rows for c in row): msg.append('step forced at tier 2')
    # roof ends: rows e..e+3 in that lane must be free of obstacles; a block front only at e+1
    for l in range(3):
        for r in range(n):
            if cell(rows, r, l) in BLOCK and cell(rows, r + 1, l) not in BLOCK:
                e = r + 1
                for k in range(0, 4):
                    c = cell(rows, e + k, l)
                    if c in OBST: msg.append('obstacle %s in drop zone lane %d row %d' % (c, l, e + k))
                    front = (c in BLOCK or c in STEP) and not (cell(rows, e + k - 1, l) in BLOCK or cell(rows, e + k - 1, l) in STEP)
                    if front and k != 1: msg.append('front at row %d after roof end lane %d' % (e + k, l))
    print(i, tier, 'OK' if not msg else 'BAD', '; '.join(msg), '' if g else '(climb needed)')
    bad += bool(msg)
print('bad', bad)
