# V39: the people of the road (art/folk.py), their talk on the road and before the story's parts
import sys, base64, zlib, struct, json, os; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p151')
z = open('art/out/folk.bin', 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
for h in json.loads(raw[28:28 + n]):
    if h[0] not in ks: ks.append(h[0])
p.rep("\n];\nfor (const r of BLR) for (const k of r.k)", ",\n{ k: %s, b: '%s' }\n];\nfor (const r of BLR) for (const k of r.k)" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
P = {k: 'data:image/png;base64,' + base64.b64encode(open('art/out/folk/%s.png' % k, 'rb').read()).decode() for k in 'aocdeg' if os.path.exists('art/out/folk/%s.png' % k)}
p.add('const FKP = ' + json.dumps(P) + ';\n' + open('scripts/v39folk.js', encoding='utf-8').read())
# each land's list gets one meeting
p.rep("  const tz = [120 + h(5) * 60, 420 + h(6) * 90, 700 + h(7) * 70]", "  if (w === 0) L.unshift({ k: 'yol', at: SAVE.runs <= 2 && !raceLive() && !V26.seed ? 128 : 70 }); else if (!lndLast(w)) L.push({ k: 'yol', at: Math.min(lndBs(w) - 230, 860) });\n  const tz = [120 + h(5) * 60, 420 + h(6) * 90, 700 + h(7) * 70]")
p.rep("      case 'cor': return corPlan(z0, zE + 20);", "      case 'yol': return fkPlan(z0, zE + 20);\n      case 'cor': return corPlan(z0, zE + 20);")
# the story: parts one and two meet one of them in the middle of their road
p.rep("function lvStory(z0, nb) {", "function fkStory(z0) { if (STORY.part > 1 || FK.on || FK.done.has(STORY.ch * 3 + STORY.part) || STORY.part < 0) return false; const o = z0 - Math.floor(z0 / WORLD_LEN) * WORLD_LEN - STP_R[STORY.part][0]; if (o < 360 || o > 480 || KMP.on || CR.on || TG.on || BIO.on) return false; if (!fkPlan(z0, z0 + 400, 'aocdeg'[(STORY.ch * 2 + STORY.part * 3 + 2) % 6])) return false; FK.done.add(STORY.ch * 3 + STORY.part); return true; }\nfunction lvStory(z0, nb) { if (fkStory(z0)) return true;")
p.rep("  gnStart(); lndSet(); resetRun__v36();", "  gnStart(); fkOff(); FK.box = FK.got = null; FK.rage = FK.dmg = 0; FK.done.clear(); lndSet(); resetRun__v36();")
p.rep("function queueIdleWarm() {\n", "function queueIdleWarm() {\n  for (const k of ['a', 'o', 'c', 'd', 'e', 'g']) IDLEQ.push(() => fkRig(k));\n", 1)
p.rep("on = vis > 0.02 && STATE !== 'menu' && !!BLM['ch'", "on = vis > 0.02 && STATE !== 'menu' && STATE !== 'story' && !!BLM['ch'")
p.rep("  if (RFX.sec) {   // the name of the stretch", "  if (RFX.sec && !FK.box) {   // the name of the stretch")   # it waits until the talk is over
p.rep("if (!PGT.length || STATE === 'pause' || STATE === 'over'", "if (!PGT.length || STATE === 'story' || STATE === 'pause' || STATE === 'over'")   # a word that came in waits until the story has been told
p.done()
