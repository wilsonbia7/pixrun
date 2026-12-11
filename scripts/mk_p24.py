# v6-E · the course: sections with a rhythm (warm-up, rhythm run, roof line, trap pass, breather, final stretch) and a sign at each,
# forest ground zones that follow the sections, and biome traps (swamp geyser / cauldron / drifting log / rotten planks, clock steam
# hammer / pendulum / sweeping hands / rolling cog / cracked floor, core shattering floor)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def retire6(name, sig):
    rep("function " + name + sig, "function " + name + "__v6" + sig)
retire6('spawnAll', '() {')
rep("    placePattern(rows, z0, mirror);\n    advAfterPattern(z0 + len);", "    placePattern(rows, z0, mirror);   // (v5)\n    advAfterPattern(z0 + len);")
retire6('placePattern', '(rows, z0, mirror) {')
retire6('addCollapse', '(lane, z, span, th) {')
retire6('colUpdate', '(o, dt) {')
retire6('zoneAt', '(wz) {')
retire6('zonePart', '(wz) {')
retire6('makeProp', '(name) {')
retire6('trapHints2', '() {')
js = '\n'.join(open('scripts/v6e_' + k + '.js').read() for k in 'ab')
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")
rep("SP.lastYard = -1e9; nebResetSpawner();", "SP.lastYard = -1e9; SP.secKey = -1; SP.sec = null; SP.secPlace = null; SP.rhyAt = null; SP.secShown = null; SP.trapLink = false; SP.rhyEnd = null; nebResetSpawner();")
rep("  for (let r = 1; r <= 8; r++) tmp.push(collapseObj(r));",
    "  for (let r = 1; r <= 8; r++) tmp.push(collapseObj(r));\n  for (let th = 1; th < NTH; th++) for (let r = 1; r <= 4; r++) tmp.push(collapseObjT(r, th));\n  cached('sw_cauldronB', buildCauldron); cached('ck_pendB', buildClockBob);")
open(p, 'w').write(s)
print('mk_p24 ok')
