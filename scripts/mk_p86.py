# V25: every boss his own attacks, the hero moves more in the arena (double jump, dash), three bugs (duel mark, decimals, coin sound).
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a, c); s = s.replace(a, b)
for f in ['arnStrikeObj(v)', 'arnStrikeTick(h, dt)', 'arnDanger()', 'arnNearCheck(pre, taken0)', 'arnPlan(k)', 'doAction(a)', 'floatText(str, x, y, scale, life)', 'hpDamage(n)']:
    rep('function ' + f + ' {', 'function ' + f.replace('(', '__v35(', 1) + ' {')
rep("function update(dt) { update__v34(dt); meyTick(); }", "function update__v35(dt) { update__v34(dt); meyTick(); }")
# the duel refused an arena boss but still drew its mark over him
rep("if (!BD.on) { if (who) bdStart(who); else return; }", "if (!BD.on) { if (who) bdStart(who); if (!BD.on) { BD.win = 0; if (BD.mark) BD.mark.visible = false; return; } }")
rep("floatText('-' + n, 52, 82", "floatText('-' + Math.max(1, Math.round(n)), 52, 82")
rep("arnCraterAt(laneX(l), 0, 0.9); }", "if (!h.noCr) arnCraterAt(laneX(l), 0, 0.9); }")
rep("PL.laneT + dt / 0.14)", "PL.laneT + dt / (ARN.on && ARN.ph === 'fight' ? 0.1 : 0.14))")
rep("const tw = textW(s, 1) + 12, y = 46;", "const tw = textW(s, 1) + 12, y = RUNEV.E ? 60 : 46;")   # under a run event's name and tag
rep("/* v3 · obstacle fit:", open('scripts/v25a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p86 ok')
