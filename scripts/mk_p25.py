# v6-F · creatures: Tepegöz gets a face that moves, new gear and a tree sweep, and a filled chase; every other world gets its own creature
# encounter (swamp Evren and Albastı, clock tower Karakuş, crystal core Yelbegen) built on the same arrival-locked attacks
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def retire6(name, sig):
    rep("function " + name + sig, "function " + name + "__v6" + sig)
retire6('buildTepegoz', '() {')
retire6('tgPlan', '(z0, nb) {')
retire6('tgUpdate', '(dt) {')
retire6('tgNext', '(z) {')
# a hint for a row across every lane is shown once, not once per lane
rep("    o.hinted = true; const n = HINTS.seen[o.kind] || 0; if (n >= 2) continue; HINTS.seen[o.kind] = n + 1;\n    floatText(h, W / 2, H * 0.3, 0.9, 1.2);",
    "    o.hinted = true; if (any) for (const q of OBS) if (q.kind === o.kind && Math.abs(q.z1 - o.z1) < 1) q.hinted = true;\n    const n = HINTS.seen[o.kind] || 0; if (n >= 2) continue; HINTS.seen[o.kind] = n + 1;\n    floatText(h, W / 2, H * 0.3, 0.9, 1.2);")
js = '\n'.join(open('scripts/v6f_' + k + '.js').read() for k in 'abc')
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
rep("nebResetSpawner(); tgReset(z0);", "nebResetSpawner(); tgReset(z0); crReset();")
rep("  tgEnsure();\n  calibrateObs();", "  tgEnsure();\n  for (const k in CRS) crEnsure(k);\n  calibrateObs();")
open(p, 'w').write(s)
print('mk_p25 ok')
