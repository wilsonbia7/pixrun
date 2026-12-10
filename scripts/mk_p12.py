# v3 · feel: hitboxes measured from the models, no model reaching into the next lane, timed traps locked to the player's arrival,
# a shifting barrier that slides once and early, a generous coin pickup, first-encounter hints
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90]); s = s.replace(a, b)

# --- obstacle fit, measured once at prewarm ---
rep("function prewarm() {",
"""/* v3 · obstacle fit: each obstacle model is measured once (raycasts through the band the hero occupies) and its hitbox follows
   what the player sees: low/small = top of that band, high = underside above the lane; no model reaches into the next lane */
const OBFIT = {}, OB_YOFF = { spikelog: 0.48, rollog: 0.48 };
function calibrateObs() {
  const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  for (const k in OBK) {
    const d = OBK[k]; if (k === 'pendulum' || k === 'roller' || (d.t !== 'low' && d.t !== 'small' && d.t !== 'high')) continue;
    const g = obsObj(k); g.position.set(0, OB_YOFF[k] || 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
    const ms = []; g.traverse((m) => { if (m.isMesh && m.geometry && m.material !== MAT.pool) ms.push(m); });
    const box = new THREE.Box3(); for (const m of ms) box.expandByObject(m);
    const half = Math.max(-box.min.x, box.max.x), sx = half > 1.24 ? 1.24 / half : 1, F = { sx, sy: 1 };
    let top = 0, under = 99;
    for (const x of [-0.36, 0, 0.36]) for (const f of [-0.3, 0, 0.3]) {
      const z = f * d.d;
      rc.set(v.set(x, 8, z), dn); rc.far = 9; const a = rc.intersectObjects(ms, false)[0]; if (a) top = Math.max(top, a.point.y);
      rc.set(v.set(x, 0.04, z), up); rc.far = 7; const b = rc.intersectObjects(ms, false)[0]; if (b && b.point.y > 0.5) under = Math.min(under, b.point.y);
    }
    if (d.t === 'high') {
      if (under < 50) {
        if (under < ROLL_TOP + 0.14) { F.sy = (ROLL_TOP + 0.16) / under; under *= F.sy; }
        d.h0 = clamp(under - 0.04, ROLL_TOP + 0.08, STAND_TOP - 0.12);
      }
    } else {
      if (top < 0.05) top = box.max.y;
      d.h1 = clamp(top, 0.25, 1.32);
    }
    d.hw = Math.min(d.hw, Math.max(d.t === 'small' ? 0.3 : 0.7, half * sx - 0.05));
    OBFIT[k] = F; poolPut(g);
  }
}
function prewarm() {""")
rep("  for (const k in OBK) tmp.push(obsObj(k));\n", "  for (const k in OBK) tmp.push(obsObj(k));\n  calibrateObs();\n")
rep("  o.obj.scale.set(Math.random() < 0.5 ? -1 : 1, 1, 1);\n  o.obj.rotation.y = d.t === 'small' ? rnd(-0.6, 0.6) : rnd(-0.04, 0.04);",
    "  const F = OBFIT[kind]; o.obj.scale.set((Math.random() < 0.5 ? -1 : 1) * (F ? F.sx : 1), F ? F.sy : 1, 1);\n  o.obj.rotation.y = d.t === 'small' ? rnd(-0.6, 0.6) : rnd(-0.04, 0.04);")

# --- timed traps, locked to arrival: the danger is always on when the player gets there; the motion far ahead is the warning ---
rep("function laserOn(o) { return ((time + o.z1 * 0.137) % 1.9) < 1.15; }", "function laserOn(o) { return true; }   // v3: locked to arrival (the beam flickers far ahead and burns solid from 30 m)")
rep("function pendOn(o) { return Math.abs(Math.sin(time * 2.1 + o.z1 * 0.31)) < 0.42; }", "function pendOn(o) { return true; }   // v3: the swing is phased by distance, so the log is always at the bottom as the player passes")
rep("function spikesOn(o) { return ((time + o.z1 * 0.173) % 1.7) < 0.95; }", "function spikesOn(o) { return true; }   // v3: the spikes rise 26 m ahead and stay up")
rep("u.pend.rotation.z = 1.2 * Math.sin(time * 2.1 + o.z1 * 0.31); }", "u.pend.rotation.z = 1.2 * Math.sin(Math.max(0, o.z1 - dist) * 0.16); }")
rep("if (u.gm) u.gm.visible = laserOn(o); }", "if (u.gm) { const ah = o.z1 - dist; u.gm.visible = ah < 30 || Math.sin(time * 22) > 0.2; } }")
rep("""  const u = o.obj.userData, ph = (time + o.z1 * 0.173) % 1.7;
  const k = ph < 0.1 ? ph / 0.1 : ph < 0.95 ? 1 : ph < 1.07 ? 1 - (ph - 0.95) / 0.12 : 0;
  u.spikes.position.y = -0.8 * (1 - k);
  u.warn.visible = ph < 0.95 || (ph > 1.38 && Math.sin(time * 40) > 0);""",
"""  const u = o.obj.userData, ah = o.z1 - dist;
  const k = ah > 26 ? 0 : ah > 22 ? (26 - ah) / 4 : 1;
  u.spikes.position.y = -0.8 * (1 - k);
  u.warn.visible = k > 0 || Math.sin(time * 30) > 0;""")
# shifting barrier: slides once, from its first lane to the second, between 50 and 34 m ahead
rep("      if (ahead > 28 && o.sh.b !== o.sh.a) { const k = 0.5 - 0.5 * Math.cos(time * 2.4 + o.sh.ph); o.sh.x = lerp(laneX(o.sh.a), laneX(o.sh.b), k); o.lane = k < 0.5 ? o.sh.a : o.sh.b; }\n      else o.sh.x = lerp(o.sh.x, laneX(o.lane), Math.min(1, dt * 8));",
    "      if (o.sh.b !== o.sh.a) { const k = smooth(clamp((50 - ahead) / 16, 0, 1)); o.sh.x = lerp(laneX(o.sh.a), laneX(o.sh.b), k); o.lane = k < 0.5 ? o.sh.a : o.sh.b; if (k > 0 && k < 1 && Math.random() < 0.5) addPart(o.sh.x + rnd(-0.6, 0.6), 0.08, o.z1, rnd(-1, 1), rnd(0.4, 1.2), rnd(-0.5, 0.5), 0.35, rnd(0.55, 0.75), 0.07, -2); }\n      else o.sh.x = laneX(o.lane);")

# --- coins: a generous pickup volume that covers the whole body (head included) and a little more ---
rep("    if (Math.abs(dz) < 0.9 && Math.abs(laneX(c.lane) - PL.x) < 1.0 && Math.abs(c.y - pyc) < 1.25) takeCoin(c);",
    "    if (Math.abs(dz) < 1.15 && Math.abs(laneX(c.lane) - PL.x) < 1.2 && c.y > PL.y - 0.4 && c.y < PL.y + (PL.roll > 0 ? ROLL_TOP : STAND_TOP) + 0.6) takeCoin(c);")

# --- first-encounter hints for the traps that ask for one specific move ---
rep("function floatText(str, x, y, scale, life) {",
"""const HINTS = { seen: {} };
function trapHints() {
  if (STATE !== 'run' || PL.dead) return;
  for (const o of OBS) {
    if (o.gone || o.hinted) continue;
    const ah = o.z1 - dist; if (ah > 34 || ah < 14) continue;
    const key = o.kind === 'pendulum' || o.kind === 'lasergate' || o.kind === 'laserbar' ? 'roll' : o.kind === 'spiketrap' || o.kind === 'spikelog' || o.kind === 'rollog' ? 'jump' : o.kind === 'shifter' ? 'watch' : '';
    if (!key || Math.abs(laneX(o.lane) - PL.x) > 1.4) continue;
    o.hinted = true; const n = HINTS.seen[o.kind] || 0; if (n >= 2) continue; HINTS.seen[o.kind] = n + 1;
    floatText(key === 'roll' ? '↓ ALTINDAN KAY' : key === 'jump' ? '↑ ÜSTÜNDEN ATLA' : '← KAYAN BARİYER →', W / 2, H * 0.3, 0.9, 1.1);
  }
}
function floatText(str, x, y, scale, life) {""")
rep("function advUpdate2(dt) {\n  if (STATE !== 'run') return;", "function advUpdate2(dt) {\n  if (STATE !== 'run') return;\n  trapHints();")
open(p, 'w').write(s)
print('p12 ok')
