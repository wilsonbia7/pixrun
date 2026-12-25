#!/usr/bin/env python3
"""Make a local test build of Pixrun: local three.js + optional debug hooks.
usage: build_test.py SRC_HTML OUT_DIR [--debug]"""
import sys, shutil, os
src, out = sys.argv[1], sys.argv[2]
debug = '--debug' in sys.argv
s = open(src, encoding='utf-8').read()
cdn = '<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>'
own = 'veri/three-r188.min.js' in s   # r188 comes with the page itself
assert s.count(cdn) == (0 if own else 1)
s = s.replace(cdn, '<script src="three.min.js"></script>')
if debug:
    hook = 'window.PIXRUN = {'
    assert s.count(hook) == 1
    s = s.replace(hook, 'window.__ev = (code) => eval(code);\n' + 'window.__px = () => ({ scene, renderer, OBS, COINS, PROPS, PUS, fps, STATE, GEO, POOLS, PL, SP, DASH, GL, get dist() { return dist; }, get speed() { return speed; }, update, render, idleWarm, IDLEQ, MB, buildTile, G, setQ: (typeof setQuality === "function" ? setQuality : null), setFps: (v) => { fps = v; }, autoQ: () => autoQuality(), QUAL, SAVE, get GF() { return GF; }, get W() { return W; }, get H() { return H; }, sun: sunL, TILES, tap, get time() { return time; }, get runTime() { return runTime; }, ACTIVE, BOOST, laserOn, pendOn, OBK, get deathReason() { return deathReason; }, get GOD() { return GOD; }, doAction, speedFor, resetSpawner, placePattern, PATS, setSpeed: (v) => { speed = v; }, setDist: (d) => { dist = d; }, rowScale, themeAt, tierFor, get RIG() { return RIG; }, THREE, zoneAt: (typeof zoneAt === "function" ? zoneAt : null), get camera() { return camera; }, addObs, blockObj, laneX, zOf, poolPut, ROW, BLOCK_H, NOSE_B, COLLAPSE_PATS: (typeof COLLAPSE_PATS !== "undefined" ? COLLAPSE_PATS : null), addCollapse: (typeof addCollapse === "function" ? addCollapse : null), NEB: (typeof NEB !== "undefined" ? NEB : null), GATES: (typeof GATES !== "undefined" ? GATES : null), get curTheme() { return curTheme; }, ev: (typeof EV_LIST !== "undefined" ? { EV_LIST, EVT, ROADEV, sky, addRoad, resetEvents } : null), neb: (typeof placeWarp === "function" ? { placeWarp, addRing, nebPad, addProp, resetProps, spawnProps, startFlip, crateBreak } : null), trap: (typeof TG !== "undefined" ? { TG, trapAdd, FOREST_PATS, tgPlan, tgReset, tgNext, trapRows, TRAP_AN, treeObj, trapTree, trapAxeGate, trapVolley, trapBoar, trapLog, pickForest } : null), life: (typeof REV !== "undefined" ? { die, stumble, addPU, doRevive, REV } : null) });\n' + hook)
    pg = "  else { o = make(); o.userData.pk = key; scene.add(o); }"
    assert s.count(pg) == 1
    s = s.replace(pg, "  else { o = make(); o.userData.pk = key; scene.add(o); if (window.__lazyOn) (window.__lazy = window.__lazy || []).push('pool:' + key); }")
    cg = "function cached(key, fn) { return GEO[key] || "
    assert s.count(cg) == 1
    s = s.replace(cg, "function cached(key, fn) { if (!GEO[key] && window.__lazyOn) (window.__lazy = window.__lazy || []).push('geo:' + key); return GEO[key] || ")
    for a, b in [
        ("function loop(ts) {\n  requestAnimationFrame(loop);", "function loop(ts) {\n  requestAnimationFrame(loop); if (window.__noLoop) return;"),
        ("    if (GOD || hasPU('ghost') || PL.inv > 0) continue;", "    if (window.__onHit) window.__onHit(hit, o);\n    if (GOD || hasPU('ghost') || PL.inv > 0) continue;"),
        ("SP.colOk = chance(COL_P); }", "SP.colOk = chance(window.__colP != null ? window.__colP : COL_P); }"),
        ("    placePattern(rows, z0, mirror);\n", "    { const __n0 = OBS.length; placePattern(rows, z0, mirror); for (let __i = __n0; __i < OBS.length; __i++) { OBS[__i].pat = rows.join('|'); OBS[__i].mir = mirror; OBS[__i].pz0 = z0; } }\n"),
    ]:
        assert s.count(a) == 1, a
        s = s.replace(a, b)
os.makedirs(out, exist_ok=True)
from split import split
split(s, out)   # as it ships: the page and its veri/ files
if own: print('built', out, 'debug' if debug else '', 'r188'); sys.exit()
tj = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vendor', 'three', 'package', 'build', 'three.min.js')
shutil.copyfile(tj, os.path.join(out, 'three.min.js'))
print('built', out, 'debug' if debug else '')
