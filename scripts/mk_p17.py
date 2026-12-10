# v4-3 · the forest's traps rebuilt so each one does something real, and the Tepegöz chase. Collision stays fixed where a trap is
# placed (arrival-locked); what the player sees is a function of the distance still to run, so every trap reads the same at any speed.
# New: axe gate (one or two lanes stay open, their blades are hoisted), falling tree (trunk to jump, crown to slide under), rolling logs,
# a covered stake pit, an arrow volley onto marked lanes, a charging boar that may cut across, stone guards that lower their spears,
# a bear trap (stumble); palisade, ox cart, tuğ gate, hunting net, saddle chest replace the old placeholders. The sci-fi glows are gone.
import sys, os
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
here = os.path.dirname(os.path.abspath(__file__))
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

code = '\n'.join(open(os.path.join(here, f)).read() for f in ['v43a.js', 'v43b.js', 'v43c.js', 'v43d.js', 'v43e.js'])
rep("/* v3 · obstacle fit:", code + "\n/* v3 · obstacle fit:")

# entries: trap models come from their own builders; collision-only entries share an empty group
rep("function obsObj(kind) {\n  const nb = nebObsObj(kind); if (nb) return nb;",
    "function obsObj(kind) {\n  if (TRAP_OBJ[kind]) return poolGet('ob:' + kind, TRAP_OBJ[kind]); if (TRAP_NONE.has(kind)) return trapNone();\n  const nb = nebObsObj(kind); if (nb) return nb;")
# pits by ground: covered stake pits on stone and earth, a deep pool in the ford, missing planks on the bridge
rep("return z === Z_BRIDGE ? 'plankgap' : z === Z_RUIN ? 'spikepit' : z === Z_FORD ? 'deeppool' : 'bog'; }",
    "return z === Z_BRIDGE ? 'plankgap' : z === Z_FORD ? 'deeppool' : 'stakepit'; }")
# collision: 'wall' is lethal in its lane at any height (blades, arrows, fists); 'deco' never collides
rep("      case 'high': if (pt > o.h0 && pb < o.h1) hit = 'crash'; break;\n      case 'small':",
    "      case 'high': if (pt > o.h0 && pb < o.h1) hit = 'crash'; break;\n      case 'wall': if (pb < o.h1) hit = lat < o.hw - 0.1 ? 'crash' : 'side'; break;\n      case 'small':")
rep("if (o.kind === 'crate' || o.kind === 'corecrate') crateBreak(o, false); else burst(o); stumble(); continue; }",
    "if (o.kind === 'crate' || o.kind === 'corecrate') crateBreak(o, false); else if (o.kind === 'beartrap') trapSnap(o); else burst(o); stumble(); continue; }")
rep("    case 'high': return top > o.h0 && y < o.h1;\n",
    "    case 'high': return top > o.h0 && y < o.h1;\n    case 'wall': return y < o.h1;\n")
rep("function advUpdate(dt) {\n  advUpdate2(dt); nebUpdate(dt);", "function advUpdate(dt) {\n  advUpdate2(dt); nebUpdate(dt); trapUpdate(dt);")
rep("const d = OBK[k]; if (k === 'pendulum' || k === 'roller' ||", "const d = OBK[k]; if (d.nofit || k === 'pendulum' || k === 'roller' ||")
rep("((o.type === 'block' && y < (o.h || BLOCK_H)) ||", "((o.type === 'block' && y < (o.h || BLOCK_H)) || o.type === 'wall' ||")
# spawner: the giant reserves his stretch of road; forest patterns are mixed into the forest
rep("    const z0 = SP.cursor, nb = Math.ceil((z0 + 1) / WORLD_LEN) * WORLD_LEN, tier = tierFor(z0);\n",
    "    const z0 = SP.cursor, nb = Math.ceil((z0 + 1) / WORLD_LEN) * WORLD_LEN, tier = tierFor(z0);\n    if (tgPlan(z0, nb)) continue;\n")
rep("if (!rows) for (let t = 0; t < 12; t++) { const c = pickPattern(tier), m = Math.random() < 0.5;",
    "if (!rows) for (let t = 0; t < 12; t++) { const fp = themeAt(z0) === 0 && chance(0.55) ? pickForest(tier) : null, c = fp || pickPattern(tier), m = Math.random() < 0.5;")
rep("return zonePit(zk[key] || (zk[key] = pick(zl[slot])), zc); };\n",
    "return zonePit(zk[key] || (zk[key] = pick(zl[slot])), zc); };\n  const rowSide = trapRows(rows, z0, mirror, th, RR);\n")
rep("        case 'S': addObs(kS, lane, z + RR / 2, th); break;\n",
    "        case 'S': addObs(kS, lane, z + RR / 2, th); break;\n"
    "        case 'O': if (th === 0) trapLog(lane, z + RR / 2, th, rowSide[r]); else addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); break;\n"
    "        case 'D': if (th === 0) trapBoar(lane, z + RR / 2, th, boarSwerve(rows, r, mirror, lane, z0)); else addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); break;\n")
rep("SP.lastYard = -1e9; nebResetSpawner();", "SP.lastYard = -1e9; nebResetSpawner(); tgReset(z0);")
rep("  for (const k in OBK) tmp.push(obsObj(k));\n  calibrateObs();\n",
    "  for (const k in OBK) tmp.push(obsObj(k));\n  for (const c of [-1, 0, 1, 9]) tmp.push(treeObj(c));\n  tgEnsure();\n  calibrateObs();\n")

# the old green rune glows on obstacles become carved grooves (the roadside ruins keep their faint runes)
for a, b in [("NEW_OB.column = () => {", "NEW_OB.ruinarch = () => {"), ("NEW_OB.ruinarch = () => {", "\n};"), ("function buildRuinWall(L) {", "\n}"), ("} else if (kind === 'spikepit') {", "} else {   // deeppool")]:
    i = s.index(a); j = s.index(b, i + len(a)); blk = s[i:j]
    assert 'gbox(0x5affa0' in blk, a
    s = s[:i] + blk.replace('gbox(0x5affa0', 'box(0x4e4a42') + s[j:]
s = s.replace("glow(G.box, 0x3aff8a, 0, -dep + 0.02, 0, w * 0.96, 0.02, len * 0.96)", "box(0x1e1c18, 0, -dep + 0.02, 0, w * 0.96, 0.02, len * 0.96)")
# the ford's deep pool: the water stands higher, with foam at the edge, so the hole reads at a glance
rep("    walls(0x4a5a5a, 1.6);\n    inn.box(0x0e3a5c, 0, -0.42, 0, w, 0.04, len).glow(G.box, 0x4ad8ff, 0, -0.405, -len / 2 + 0.08, w * 0.95, 0.01, 0.06);",
    "    walls(0x4a5a5a, 1.6);\n    inn.box(0x0b2e4a, 0, -0.26, 0, w, 0.04, len).glow(G.box, 0x4ad8ff, 0, -0.245, -len / 2 + 0.08, w * 0.95, 0.01, 0.06);\n"
    "    for (let i = 0; i < 14; i++) { const t = i / 14, e = i % 4; const x = e === 0 ? -w / 2 + 0.06 : e === 1 ? w / 2 - 0.06 : -w / 2 + 0.2 + hash(i + 40) * (w - 0.4), z = e === 0 || e === 1 ? -len / 2 + 0.2 + t * (len - 0.4) : e === 2 ? -len / 2 + 0.06 : len / 2 - 0.06; inn.gsph(0xe8fbff, x, -0.235, z, 0.05 + hash(i + 60) * 0.05); }")
rep("inn.glow(G.ringLo, 0x8fe6ff, -0.5 + i * 0.5, -0.395,", "inn.glow(G.ringLo, 0x8fe6ff, -0.5 + i * 0.5, -0.235,")
rep("inn.gsph(0xbff4ff, -0.8 + hash(i + 21) * 1.6, -0.38,", "inn.gsph(0xbff4ff, -0.8 + hash(i + 21) * 1.6, -0.22,")
open(p, 'w').write(s)
print('mk_p17 ok', len(s))
