#!/usr/bin/env python3
# V33: lands of 1.5 km that end with their boss; at most three events; three hidden tamgas; run input without lifting the finger
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("const WORLD_LEN = 3000, DAY_LEN = 1400,", "let WORLD_LEN = 1500; const DAY_LEN = 1400,")
rep("const CAVE_L = 168, CAVE_SEG", "let CAVE_L = 120; const CAVE_SEG")
rep("CR_SLOTS[themeAt(w * WORLD_LEN + 1500)]", "CR_SLOTS[themeAt((w + 0.5) * WORLD_LEN)]")
rep("&& wz % WORLD_LEN !== 0 ? Math.min(nb - 40, wz - 16) : nb - 40;", "&& wz % WORLD_LEN !== 0 && nebOk(wz) ? Math.min(nb - 40, wz - 16) : stOn() ? nb - 40 : Math.min(nb - 40, nb - WORLD_LEN + lndBs(nb / WORLD_LEN - 1) + 10);")
rep("  return themeAt(wz) === 3 && wz % WORLD_LEN !== 0 && z0 + len > wz - 14 ? wz : 0;", "  return themeAt(wz) === 3 && wz % WORLD_LEN !== 0 && nebOk(wz) && z0 + len > wz - 14 ? wz : 0;")
rep("function nebWarpAt(z0, len) {", "function nebOk(wz) { return stOn() || wz % WORLD_LEN < 900; }   // no light gate in the boss's stretch\nfunction nebWarpAt(z0, len) {")
# the sections
rep("plan = SEC_PLANS[((w % SEC_PLANS.length) + SEC_PLANS.length) % SEC_PLANS.length];", "SPL = stOn() ? SEC_PLANS : SEC_SHORT, plan = SPL[((w % SPL.length) + SPL.length) % SPL.length], lim = stOn() ? 1e9 : lndBs(w);")
rep("    const [t, L] = plan[i]; if (t === 'rhythm') nr++;", "    let [t, L] = plan[i]; if (t === 'rhythm') nr++; if (a + L > lim || (lim < 1e8 && i === plan.length - 1)) L = Math.max(0, lim - a);")
rep("smooth(clamp((off - 400) / 2200, 0, 1))", "smooth(clamp((off / WORLD_LEN - 0.13) / 0.73, 0, 1))")
# the windows of the events: the land's plan decides
rep("w < 1 || ROPE.w >= w || ROPE.ph !== 'off' || off < 40 || off > 140", "w < 1 || ROPE.w >= w || ROPE.ph !== 'off' || (!LND.f && (off < 40 || off > 140))")
rep("  if (off < tgt || off > 2850) return false;", "  if (!LND.f && (off < tgt || off > 2850)) return false;")
rep("  if (hash(w * 4241 + 7) > 0.55) return false;", "  if (!LND.f && hash(w * 4241 + 7) > 0.55) return false;")
rep("  if (off < tgt || off > 2650) return false;", "  if (!LND.f && (off < tgt || off > 2650)) return false;")
rep("  if (hash(w * 3301 + 29) > 0.62) return false;", "  if (!LND.f && hash(w * 3301 + 29) > 0.62) return false;")
rep("  if (off < tgt || off > 2600) return false;", "  if (!LND.f && (off < tgt || off > 2600)) return false;")
rep("(stOn() ? off < 800 || off > 1150 : off < 1700 || off > 2500)", "(stOn() ? off < 800 || off > 1150 : !LND.f)")
rep("if (BIO.done.has(w) || off < 1150 || off > 2600) return false;", "if (BIO.done.has(w) || (!LND.f && (off < 1150 || off > 2600))) return false;")
rep("  if (z0 + len + room > caveZ0(nb) - 20) return false;", "  if (!LND.f && z0 + len + room > caveZ0(nb) - 20) return false; if (LND.f && z0 + len > nb - 60) return false;")
rep("const E = K.event, U = Math.max(15, speed || 14), sched = E.sched(), last", "const E = K.event, U = Math.max(15, speed || 14), sched = LND.f ? E.sched().slice(0, U > 20 ? 3 : 4) : E.sched(), last")
rep("const tail = Math.min(300, w * WORLD_LEN + (free ? 2400 : 1960) - zT1), zX = zT1 + tail;", "const tail = Math.min(300, (LND.f ? nb - 62 : w * WORLD_LEN + (free ? 2400 : 1960)) - zT1), zX = zT1 + tail;")
rep("if (z0 - w * WORLD_LEN > 1500) return false;", "if (!LND.f && z0 - w * WORLD_LEN > 1500) return false;")
# the bosses: a short warning on the road, then the arena
rep("const sched = second ? [['rock', 8], ['sweep', 11], ['rock', 14], ['wave', 17], ['rock', 20], ['sweep', 23]] : [['rock', 8], ['wave', 11], ['rock', 14], ['sweep', 17]];", "const sched = LND.s ? [['rock', 6.5], [second ? 'sweep' : 'wave', 9.5]] : second ? [['rock', 8], ['sweep', 11], ['rock', 14], ['wave', 17], ['rock', 20], ['sweep', 23]] : [['rock', 8], ['wave', 11], ['rock', 14], ['sweep', 17]];")
rep("const fin = (second ? 26.5 : 20.5) * U, len = fin + 6 * U;", "const fin = (LND.s ? 12 : second ? 26.5 : 20.5) * U, len = fin + (LND.s ? 2.5 : 6) * U;")
rep("  if (z0 + len > nb - 70) { TG.next = tgNext(nb + 10); return false; }\n  tgEnsure();\n  TG.on = true; TG.side = chance(0.5) ? -1 : 1; TG.zA = z0 + 4; TG.zF = TG.zA + fin; TG.zB = TG.zA + len; TG.st = 0; TG.rel = -16; TG.ph = 0; TG.atk = []; TG.end = false;\n  let lastLane = 0; const info = [];\n  for (const [k, u] of sched) {\n    const zt = TG.zA + u * U;\n    if (k === 'rock') {\n      const lane = [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)]; lastLane = lane;\n      const o = trapAdd('tg_rock', lane, zt, th); o.tr = { aL: 15,", "  if (!LND.s && z0 + len > nb - 70) { TG.next = tgNext(nb + 10); return false; }\n  tgEnsure();\n  TG.on = true; TG.side = chance(0.5) ? -1 : 1; TG.zA = z0 + 4; TG.zF = TG.zA + fin; TG.zB = TG.zA + len; TG.st = 0; TG.rel = -16; TG.ph = 0; TG.atk = []; TG.end = false;\n  let lastLane = 0; const info = [];\n  for (const [k, u] of sched) {\n    const zt = TG.zA + u * U;\n    if (k === 'rock') {\n      const lane = [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)]; lastLane = lane;\n      const o = trapAdd('tg_rock', lane, zt, th); o.tr = { aL: 15,")
rep("  const th = themeAt(z0), L = stOn() ? storySlots(th) : CR_SLOTS[th]; if (!L) return false;", "  const th = themeAt(z0), L = LND.s ? [[0, LND.kind]] : stOn() ? storySlots(th) : null; if (!L) return false;")
rep("    const id = w * 8 + i; if (CR.done.has(id) || off < L[i][0] || off > L[i][0] + 500) continue;", "    const id = w * 8 + i; if (!LND.s && (CR.done.has(id) || off < L[i][0] || off > L[i][0] + 500)) continue;")
rep("    const sched = D.sched(second), last = sched[sched.length - 1][1], fin = (last + 2.5) * U, len = fin + 5 * U;\n    if (z0 + len > nb - 70) { CR.done.delete(id); return false; }", "    const sched = LND.s ? D.sched(second).slice(0, 2).map((q, j) => [q[0], 6.5 + 3 * j]) : D.sched(second), last = sched[sched.length - 1][1], fin = (last + 2.5) * U, len = fin + (LND.s ? 2.5 : 5) * U;\n    if (!LND.s && z0 + len > nb - 70) { CR.done.delete(id); return false; }")
# the plan itself
rep("function tgPlan(z0, nb) {\n  if (stpOn()", "function tgPlan__v41(z0, nb) {\n  if (stpOn()")
rep("  return w * WORLD_LEN + 1300;\n}", "  return w * WORLD_LEN + 700;\n}")
rep("function resetSpawner(z0) { resetSpawner__v27(z0);", "function resetSpawner(z0) { lndSet(); lndClear(); resetSpawner__v27(z0);")
rep("function resetRun() {\n  resetRun__v36();", "function resetRun() {\n  lndSet(); resetRun__v36();")
# the tamga's mesh, shared with the story's
a = "    const g = makeModel(cached('v26:tamga', () => {\n"; i = s.index(a); j = s.index("    }), false);\n    scene.add(g); STP.obj[i] = g;", i)
body = s[i + len(a):j]; s = s[:i] + "    const g = makeModel(cached('v26:tamga', () => stpTamgaMesh()), false);\n" + s[j + len("    }), false);\n"):]
rep("function stpTamgaObj(i) {", "function stpTamgaMesh() {\n" + body + "}\nfunction stpTamgaObj(i) {")
rep("function stpTick() {\n", "function stpTick() {\n  lndTick();\n")
# speed and tier grow a little more slowly: the lands are shorter and each ends in a fight
rep("function speedFor__v9g(d) { return 14 + 16 * (1 - Math.exp(-d / 2600)); }", "function speedFor__v9g(d) { return 14 + 16 * (1 - Math.exp(-d / 3200)); }")
rep("d < 450 ? 0 : d < 1500 ? 1 : d < 3200 ? 2 : 3; }", "d < 450 ? 0 : d < 1600 ? 1 : d < 3600 ? 2 : 3; }")
# words that counted lands in kilometres
rep("t: 'İKİNCİ DİYAR', d: 'TEK KOŞUDA 3 KM KOŞ'", "t: 'ÜÇÜNCÜ DİYAR', d: 'TEK KOŞUDA 3 KM KOŞ'")
rep("d: 'TEK KOŞUDA 27 KM KOŞ', f: () => [S_().best, 27000]", "d: 'TEK KOŞUDA 13,5 KM KOŞ', f: () => [S_().best, 13500]")
rep("t: 'YARI YOL', d: 'TEK KOŞUDA 12 KM KOŞ', f: () => [S_().best, 12000]", "t: 'YARI YOL', d: 'TEK KOŞUDA 9 KM KOŞ', f: () => [S_().best, 9000]")
# input
rep("  ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, cx: p.x, cy: p.y, t: performance.now(), swiped: false, last: null };", "  ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, fx: e.clientX, fy: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), slow: 0, cx: p.x, cy: p.y, t: performance.now(), swiped: false, last: null };")
i = s.index("  const dx = e.clientX - ptr.x0, dy = e.clientY - ptr.y0;\n  if (Math.abs(dx) < 18"); j = s.index("  if (STATE === 'run') doAction(dir);\n});", i)
s = s[:i] + "  runMove(e);\n" + s[j + len("  if (STATE === 'run') doAction(dir);\n"):]
code = open(os.path.join(HERE, 'v33land.js'), encoding='utf-8').read(); a = "function calibrateObs() {"; rep(a, code + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p105 ok')
