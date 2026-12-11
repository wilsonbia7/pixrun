# v6-H · spawner fix found in the full check: in the crystal core a warp gate stands every 500 m. When a long train yard (32–52 rows,
# about 200–300 m) was picked in front of a warp, the warp branch threw the whole pattern away and left only a short coin line before
# the gate, so 200–270 m of road stayed empty (8–12 s at speed). Yards are now cut to end before the next warp, and when a pattern is
# dropped for a warp the road up to the gate is filled with a mixed rhythm instead.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("""    else if (sec.t === 'yard' && (nb - 40 - z0) / RR > 28 && room > 60 && !(SP.lastYard > z0 - 20)) {
      const y = genYard(tier, Math.min(rndi(32, 52), Math.floor((nb - 40 - z0) / RR)));""",
    """    else if (sec.t === 'yard' && (yardEnd(z0, nb) - z0) / RR > 28 && room > 60 && !(SP.lastYard > z0 - 20)) {
      const y = genYard(tier, Math.min(rndi(32, 52), Math.floor((yardEnd(z0, nb) - z0) / RR)));""")
rep("""SP.rhyEnd = null; SP.rhyAt = null; continue; }
    const len = rows ? rows.length * RR : 24;
    const wz = nebWarpAt(z0, len);
    if (wz) { placeWarp(wz); if (wz - 12 - z0 > 6) coinLine(z0 + 2, Math.min(18, wz - 12 - z0)); SP.cursor = wz + 26; continue; }""",
    """SP.rhyEnd = null; SP.rhyAt = null; continue; }
    const len = rows ? rows.length * RR : 24;
    const wz = nebWarpAt(z0, len);
    if (wz) {
      placeWarp(wz);
      const f0 = Math.max(z0 + 4, SP.rhyEnd != null ? SP.rhyEnd + (speed || 14) * 0.75 : 0);
      if (wz - 16 - f0 > 40) { crFill(f0, wz - 16, tier, th, null, 'mixed'); SP.rhyEnd = null; }   // (v6h) no bare road up to the gate
      else if (wz - 12 - z0 > 6) coinLine(z0 + 2, Math.min(18, wz - 12 - z0));
      SP.cursor = wz + 26; continue;
    }""")
# where a yard may run to: the world's gate, or in the crystal core the next warp gate (nebWarpAt drops anything reaching wz - 14)
rep("function nebWarpAt(z0, len) {",
    "function yardEnd(z0, nb) { const wz = Math.ceil((z0 + 1) / 500) * 500; return themeAt(wz) === 3 && wz % WORLD_LEN !== 0 ? Math.min(nb - 40, wz - 16) : nb - 40; }\nfunction nebWarpAt(z0, len) {")
open(p, 'w').write(s)
print('mk_p27 ok')
