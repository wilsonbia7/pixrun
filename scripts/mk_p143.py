# V39: life on the road (art/life.py models, herds, giant, riders, the sack thief, ravens) and a warmer aim ring
import sys, base64, zlib, struct, json; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p143')
z = open('art/out/life.bin', 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
for h in json.loads(raw[28:28 + n]):
    if h[0] not in ks: ks.append(h[0])
p.rep("];\nfor (const r of BLR) for (const k of r.k)", ",\n{ k: %s, b: '%s' }\n];\nfor (const r of BLR) for (const k of r.k)" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
p.add(open('scripts/v39road.js', encoding='utf-8').read())
p.rep("camLife(dt); rfxTick(Math.min(0.05, dt));", "camLife(dt); rfxTick(Math.min(0.05, dt)); if (STATE !== 'pause') lifeTick(Math.min(0.05, dt));")
# the lands' lists: three more big events, one more small one
p.rep("const big = ['anka', 'horse', 'realm', 'rope'], small = ['ayr', 'gz', 'kmp'], b = big[", "const big = ['dev', 'horse', 'akin', 'realm', 'suru', 'rope', 'anka'], small = ['cor', 'ayr', 'gz', 'cor', 'kmp'], b = big[")
p.rep("L.push({ k: 'ayr', at: 330 }, { k: h(1) < 0.5 ? 'kmp' : 'gz', at: 620 });", "L.push({ k: 'ayr', at: 190 }, { k: h(4) < 0.5 ? 'cor' : 'suru', at: 560 }, { k: h(1) < 0.5 ? 'kmp' : 'gz', at: 780 });")
p.rep("else if (ev && h(2) < 0.72)", "else if (ev && h(2) < 0.4)")
p.rep("      case 'ayr': return ayrPlan(z0, zE + 80);", "      case 'suru': case 'dev': case 'akin': return lvPlan(LV_E[k], z0, zE + 40);\n      case 'cor': return corPlan(z0, zE + 20);\n      case 'ayr': return ayrPlan(z0, zE + 80);")
# the story's chapters without a set piece of their own get one of the three
p.rep("function bigPlan(z0, nb) { if (stOn()) return bioPlan(z0, nb);", "function lvStory(z0, nb) { const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN, th = themeAt(z0); if (BIO.on || BIO.done.has(w) || (th >= 4 && K8[th] && K8[th].event) || off < 1150 || off > 2300 || CR.on || TG.on || REALM.ph !== 'off' || ANKA.ph !== 'off' || HORSE.ph !== 'off' || ROPE.ph !== 'off') return false; if (!lvPlan([LV_HERD, LV_RAID, LV_GIANT][(w + th) % 3], z0, Math.min(nb - 60, z0 + 420))) return false; BIO.done.add(w); return true; }\nfunction bigPlan(z0, nb) { if (stOn()) return bioPlan(z0, nb) || lvStory(z0, nb);")
p.rep("function queueIdleWarm() {\n", "function queueIdleWarm() {\n  for (const k of ['gb', 'gh', 'cb', 'ch', 'rb', 'rw', 'ab', 'ah', 'va', 'vk', 'ha']) IDLEQ.push(() => cached('lf_' + k));\n")
p.rep("floatText(h, W / 2, H * 0.3, 0.9, 1.2);", "floatText(h, W / 2, H * 0.3, 1.25, 1.5);")
p.done()
