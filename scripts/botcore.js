// Pixrun fairness bot - runs inside the page (debug build). It keeps a faithful copy of the player physics and the
// collision rules, searches short action plans over a 1.5 s horizon and replans whenever its plan stops being safe.
// Every real hit is logged together with what the planner believed at that moment, so a death can be classified as
// "no plan existed" (pattern problem) or "plan existed" (bot / model problem).
window.__botInstall = function () {
  const X = window.__px();
  const DT = 1 / 60, LANE = 2.6, PHW = 0.42, PD = 0.35, ROLL_TOP = 1.0, STAND_TOP = 1.45;
  const GRAV = 28, JUMP_V = 10.2, SJUMP_V = 15.2, FASTDROP_V = 26, ROLL_T = 0.74, JET_H = 6.8;
  const smooth = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const HORIZON = 90; // steps

  function snap() {
    const P = X.PL;
    return {
      x: P.x, fromX: P.fromX, toX: P.toX, laneT: P.laneT, lane: P.lane, prevLane: P.prevLane, y: P.y, vy: P.vy, air: !!P.air,
      roll: P.roll, rollQ: !!P.rollQ, coy: P.coy || 0, springAir: !!P.springAir, glideT: P.glideT || 0, hopTz: P.hopTz != null ? P.hopTz : null, slow: P.slow || 0, inv: P.inv || 0, ground: P.ground || 0,
      dist: X.dist, speed: X.speed, time: X.time, runTime: X.runTime, dashT: X.DASH.t, boostT: X.BOOST.t,
      jet: (X.ACTIVE.jetpack || 0) > 0, sjump: (X.ACTIVE.sjump || 0) > 0, ghost: (X.ACTIVE.ghost || 0) > 0, stumbles: 0
    };
  }
  function snapObs(s) {
    const out = [];
    for (const o of X.OBS) {
      if (o.gone || o.__hit) continue;
      if (o.z2 < s.dist - (o.kind === 'kaya46' ? 40 : 3) || o.z1 > s.dist + 95) continue;
      out.push({ type: o.type, kind: o.kind, lane: o.lane, z1: o.z1, z2: o.z2 + (o.kind === 'kaya46' ? 1.2 : 0), hw: o.hw, h0: o.h0 || 0, h1: o.h1, h: o.h, base: o.base || 0, v: o.v || 0, used: !!o.used, cd: o.cd || 0, sh: o.sh || null, tz: o.tz, gone: false, ref: o });
    }
    return out;
  }
  function act(s, a) {
    if (a === 'L' || a === 'R') {
      if (s.laneT < 0.6) return false;
      const nl = s.lane + (a === 'L' ? -1 : 1);
      if (nl < -1 || nl > 1) return false;
      s.prevLane = s.lane; s.lane = nl; s.fromX = s.x; s.toX = nl * LANE; s.laneT = 0; return true;
    }
    if (s.jet) return false;
    if (a === 'U') { if (s.air && !(s.coy > 0)) return false; s.coy = 0; s.roll = 0; s.vy = s.sjump ? SJUMP_V : JUMP_V; s.air = true; return true; }
    if (a === 'D') { if (s.air) { s.vy = Math.min(s.vy, -FASTDROP_V); s.rollQ = true; s.hopTz = null; s.glideT = 0; return true; } s.roll = ROLL_T; return true; }
    return false;
  }
  function computeGround(s, obs) {
    let g = 0;
    const pz = s.dist;
    for (const o of obs) {
      if (o.type !== 'block' && o.type !== 'moving' && o.type !== 'ramp') continue;
      if (pz < o.z1 - 0.3 || pz > o.z2 + 0.15) continue;
      if (Math.abs(s.x - o.lane * LANE) > o.hw + 0.05) continue;
      let gh;
      if (o.type === 'ramp') gh = o.h * clamp((pz - o.z1) / (o.z2 - o.z1), 0, 1);
      else { if (s.y < o.h - 0.55) continue; gh = o.h; }
      if (gh > g) g = gh;
    }
    s.ground = g;
  }
  const laserOn = (o, t) => true;   // v3: arrival-locked
  const pendOn = (o, t) => true;
  const spikesOn = (o, t) => true;
  // one game step; returns 2 = death, 1 = stumble/side this step, 0 = fine
  function step(s, obs) {
    s.time += DT; s.runTime += DT;
    s.speed += (X.speedFor(s.dist) - s.speed) * (1 - Math.exp(-0.5 * DT));
    const v = s.speed * (s.slow > 0 ? 0.8 : 1) * (s.dashT > 0 ? 1.6 : s.boostT > 0 ? 1.22 : 1);
    const prev = s.dist; s.dist += v * DT;
    // updatePlayer
    if (s.laneT < 1) { s.laneT = Math.min(1, s.laneT + DT / 0.14); s.x = s.fromX + (s.toX - s.fromX) * smooth(s.laneT); }
    computeGround(s, obs);
    if (s.jet) { s.y += (JET_H - s.y) * (1 - Math.exp(-4 * DT)); s.vy = 0; s.air = true; s.roll = 0; }
    else if (s.air || s.y > s.ground + 0.01) {
      if (s.hopTz != null) { const R = s.hopTz - s.dist; if (R > 0.3) { const Tr = R / Math.max(8, v); s.vy = (0.5 * GRAV * Tr * Tr - s.y) / Tr; } }
      s.air = true; s.vy -= GRAV * (s.glideT > 0 && s.vy < 0 ? 0.3 : 1) * DT; s.y += s.vy * DT; if (s.glideT > 0) s.glideT -= DT;
      if (s.y <= s.ground) { s.y = s.ground; s.vy = 0; s.air = false; s.springAir = false; s.hopTz = null; s.glideT = 0; if (s.rollQ) { s.rollQ = false; s.roll = ROLL_T; } }
    } else s.y = s.ground;
    if (!s.air) s.coy = 0.12; else if (s.coy > 0) s.coy -= DT;
    if (s.roll > 0) s.roll -= DT;
    if (s.slow > 0) s.slow -= DT;
    if (s.inv > 0) s.inv -= DT;
    // updateMovers: shifters, dash/boost timers, spike logs, vehicles
    for (const o of obs) {
      if (o.gone) continue;
      if (o.sh && o.sh.b !== o.sh.a) { const A = o.sh.at || 50, Ln = o.sh.len || 16, k = Math.min(1, Math.max(0, (A - (o.z1 - s.dist)) / Ln)); o.lane = k < 0.5 ? o.sh.a : o.sh.b; }
    }
    if (s.dashT > 0) s.dashT -= DT;
    if (s.boostT > 0) s.boostT -= DT;
    for (const o of obs) {
      if (o.gone) continue;
      if (o.kind === 'spikelog' || o.kind === 'rollog') {
        const ahead = o.z1 - s.dist;
        if (ahead > 3 && ahead < 70) {
          let blocked = false;
          for (const q of obs) if (q !== o && q.lane === o.lane && !q.gone && q.z2 <= o.z1 + 0.01 && o.z1 - q.z2 < Math.max(9, s.speed * 0.85)) { blocked = true; break; }
          if (!blocked) { o.z1 -= 2.2 * DT; o.z2 -= 2.2 * DT; }
        }
      }
    }
    for (const o of obs) if (o.type === 'moving' && !o.gone) { o.z1 -= o.v * DT; o.z2 -= o.v * DT; }
    // collide
    const pz = s.dist; let res = 0;
    for (const o of obs) {
      if (o.gone || (o.cd && o.cd > s.runTime)) continue;
      if (o.z2 < prev - PD || o.z1 > pz + PD) continue;
      const lat = Math.abs(s.x - o.lane * LANE);
      if (lat > o.hw + PHW) continue;
      if (o.kind === 'lasergate' && !laserOn(o, s.time)) continue;
      if (o.kind === 'pendulum' && !pendOn(o, s.time)) continue;
      if (o.kind === 'spiketrap' && !spikesOn(o, s.time)) continue;
      if (s.springAir && o.type !== 'pad') continue;
      const ob = o.base || 0, pb = s.y - ob, pt = s.y - ob + (s.roll > 0 ? ROLL_TOP : STAND_TOP);
      if (ob > 0 && pb < -0.55) continue;
      let hit = null;
      switch (o.type) {
        case 'block': case 'moving': if (pb >= o.h - 0.55 && o.kind !== 'kaya46') break; if (o.kind !== 'kaya46' && s.air && !s.springAir && pb >= o.h - 1.3) { s.y = o.h; s.ground = o.h; s.vy = 0; s.air = false; s.coy = 0; break; } hit = (o.kind === 'kaya46' || o.z1 >= prev - 0.08) && lat < o.hw ? 'crash' : 'side'; break;
        case 'ramp': { const rh = o.h * clamp((pz - o.z1) / (o.z2 - o.z1), 0, 1); if (pb < rh - 0.7 && o.z1 < prev - 0.3) hit = 'side'; break; }
        case 'low': if (pb + (s.air ? 0.16 : 0) < o.h1) hit = lat < o.hw - 0.1 ? 'crash' : 'side'; break;
        case 'high': if (pt > o.h0 && pb < o.h1) hit = 'crash'; break;
        case 'wall': if (pb < o.h1) hit = lat < o.hw - 0.1 ? 'crash' : 'side'; break;
        case 'small': if (pb + (s.air ? 0.16 : 0) < o.h1) { if (o.kind !== 'beartrap') { o.gone = true; continue; } hit = 'stumble'; } break;
        case 'pad': if (!o.used && pb < 0.35 && lat < o.hw) { o.used = true; if (o.kind === 'boostpad' || o.kind === 'magpad') s.boostT = 1.8; else if (o.kind === 'bounceshroom' || o.kind === 'springpad' || o.kind === 'halat46') { const T = Math.max(0.3, (o.tz - s.dist) / Math.max(8, v)); s.vy = 0.5 * GRAV * T; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = o.tz; } else if (o.kind === 'gravvent') { s.vy = 13; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = null; s.glideT = 2.0; } else { s.vy = 17.5; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = null; } } break;
        case 'pit': if (pb < 0.05 && lat < o.hw - 0.15 && pz > o.z1 + 0.35 && pz < o.z2 - 0.35) hit = 'fall'; break;
        default: break;
      }
      if (!hit) continue;
      if (s.dashT > 0 && hit !== 'fall') { o.gone = true; continue; }
      if (s.ghost || s.inv > 0) continue;
      if (hit === 'stumble') { o.gone = true; s.stumbles++; s.slow = 0.6; res = Math.max(res, 1); continue; }
      if (hit === 'side') { o.cd = s.runTime + 0.45; const b = s.prevLane; s.lane = b; s.fromX = s.x; s.toX = b * LANE; s.laneT = 0; s.stumbles++; s.slow = 0.6; res = Math.max(res, 1); continue; }
      return 2;
    }
    return res;
  }
  function clone(s0, obs0) {
    const s = Object.assign({}, s0), map = new Map(), obs = obs0.map((o) => { const c = Object.assign({}, o); map.set(o, c); return c; });
    return [s, obs];
  }
  // simulate a plan (list of {a, f} with f = frame offset); stumbles cost, deaths fail
  function sim(s0, obs0, plan, steps) {
    const [s, obs] = clone(s0, obs0);
    let ai = 0;
    for (let i = 0; i < steps; i++) {
      while (ai < plan.length && plan[ai].f <= i) { if (!act(s, plan[ai].a)) return { ok: false, invalid: true }; ai++; }
      const r = step(s, obs);
      if (r === 2) return { ok: false, dead: true, at: i };
    }
    if (ai < plan.length) return { ok: false, invalid: true };
    return { ok: true, stumbles: s.stumbles, end: s };
  }
  // ---- planner: breadth-first search over frames with state merging (any number of actions, one per 2 frames) ----
  let searches = 0, searchMs = 0;
  const CAP = 300;
  function keyOf(s) {
    return s.lane + '|' + Math.round(s.x * 20) + '|' + Math.round(s.y * 25) + '|' + Math.round(s.vy * 4) + '|' + (s.roll > 0 ? Math.round(s.roll * 30) : 0) + '|' + (s.rollQ ? 1 : 0) + (s.springAir ? 1 : 0) + (s.hopTz != null ? 1 : 0) + (s.coy > 0 ? 1 : 0) + (s.glideT > 0 ? 1 : 0) + '|' + s.stumbles + '|' + (s.boostT > 0 ? 1 : 0) + (s.slow > 0 ? 1 : 0) + '|';
  }
  // obstacle positions per frame are (almost) independent of the player: compute them once per search
  function buildFrames(s0, obs0, H) {
    const frames = [obs0.map((o) => Object.assign({}, o))];
    const b = { time: s0.time, dist: s0.dist, speed: s0.speed, slow: s0.slow, boostT: s0.boostT, dashT: s0.dashT };
    for (let i = 1; i <= H; i++) {
      b.time += DT; b.speed += (X.speedFor(b.dist) - b.speed) * (1 - Math.exp(-0.5 * DT));
      const v = b.speed * (b.slow > 0 ? 0.8 : 1) * (b.dashT > 0 ? 1.6 : b.boostT > 0 ? 1.22 : 1);
      b.dist += v * DT; if (b.slow > 0) b.slow -= DT;
      const obs = frames[i - 1].map((o) => Object.assign({}, o));
      for (const o of obs) if (o.sh && o.sh.b !== o.sh.a) { const A = o.sh.at || 50, Ln = o.sh.len || 16, k = Math.min(1, Math.max(0, (A - (o.z1 - b.dist)) / Ln)); o.lane = k < 0.5 ? o.sh.a : o.sh.b; }
      if (b.dashT > 0) b.dashT -= DT;
      if (b.boostT > 0) b.boostT -= DT;
      for (const o of obs) if (o.kind === 'spikelog' || o.kind === 'rollog') {
        const ahead = o.z1 - b.dist;
        if (ahead > 3 && ahead < 70) { let blocked = false; for (const q of obs) if (q !== o && q.lane === o.lane && q.z2 <= o.z1 + 0.01 && o.z1 - q.z2 < Math.max(9, b.speed * 0.85)) { blocked = true; break; } if (!blocked) { o.z1 -= 2.2 * DT; o.z2 -= 2.2 * DT; } }
      }
      for (const o of obs) if (o.type === 'moving') { o.z1 -= o.v * DT; o.z2 -= o.v * DT; }
      frames.push(obs);
    }
    return frames;
  }
  // player step against precomputed frames; flags: per-obstacle char ('.', 'g' gone, 'u' used pad, 'c' side-hit)
  function stepNode(s, before, after, flags) {
    s.time += DT; s.runTime += DT;
    s.speed += (X.speedFor(s.dist) - s.speed) * (1 - Math.exp(-0.5 * DT));
    const v = s.speed * (s.slow > 0 ? 0.8 : 1) * (s.dashT > 0 ? 1.6 : s.boostT > 0 ? 1.22 : 1);
    const prev = s.dist; s.dist += v * DT;
    if (s.laneT < 1) { s.laneT = Math.min(1, s.laneT + DT / 0.14); s.x = s.fromX + (s.toX - s.fromX) * smooth(s.laneT); }
    computeGround(s, before);
    if (s.jet) { s.y += (JET_H - s.y) * (1 - Math.exp(-4 * DT)); s.vy = 0; s.air = true; s.roll = 0; }
    else if (s.air || s.y > s.ground + 0.01) {
      if (s.hopTz != null) { const R = s.hopTz - s.dist; if (R > 0.3) { const Tr = R / Math.max(8, v); s.vy = (0.5 * GRAV * Tr * Tr - s.y) / Tr; } }
      s.air = true; s.vy -= GRAV * (s.glideT > 0 && s.vy < 0 ? 0.3 : 1) * DT; s.y += s.vy * DT; if (s.glideT > 0) s.glideT -= DT;
      if (s.y <= s.ground) { s.y = s.ground; s.vy = 0; s.air = false; s.springAir = false; s.hopTz = null; s.glideT = 0; if (s.rollQ) { s.rollQ = false; s.roll = ROLL_T; } }
    } else s.y = s.ground;
    if (!s.air) s.coy = 0.12; else if (s.coy > 0) s.coy -= DT;
    if (s.roll > 0) s.roll -= DT;
    if (s.slow > 0) s.slow -= DT;
    if (s.inv > 0) s.inv -= DT;
    if (s.dashT > 0) s.dashT -= DT;
    if (s.boostT > 0) s.boostT -= DT;
    const pz = s.dist; let res = 0, fl = flags;
    for (let j = 0; j < after.length; j++) {
      const o = after[j], f = fl.charCodeAt(j);
      if (f === 103 || f === 99) continue; // g, c
      if (o.cd && o.cd > s.runTime) continue;
      if (o.z2 < prev - PD || o.z1 > pz + PD) continue;
      const lat = Math.abs(s.x - o.lane * LANE);
      if (lat > o.hw + PHW) continue;
      if (o.kind === 'lasergate' && !laserOn(o, s.time)) continue;
      if (o.kind === 'pendulum' && !pendOn(o, s.time)) continue;
      if (o.kind === 'spiketrap' && !spikesOn(o, s.time)) continue;
      if (s.springAir && o.type !== 'pad') continue;
      const ob = o.base || 0, pb = s.y - ob, pt = s.y - ob + (s.roll > 0 ? ROLL_TOP : STAND_TOP);
      if (ob > 0 && pb < -0.55) continue;
      let hit = null;
      switch (o.type) {
        case 'block': case 'moving': if (pb >= o.h - 0.55 && o.kind !== 'kaya46') break; if (o.kind !== 'kaya46' && s.air && !s.springAir && pb >= o.h - 1.3) { s.y = o.h; s.ground = o.h; s.vy = 0; s.air = false; s.coy = 0; break; } hit = (o.kind === 'kaya46' || o.z1 >= prev - 0.08) && lat < o.hw ? 'crash' : 'side'; break;
        case 'ramp': { const rh = o.h * clamp((pz - o.z1) / (o.z2 - o.z1), 0, 1); if (pb < rh - 0.7 && o.z1 < prev - 0.3) hit = 'side'; break; }
        case 'low': if (pb + (s.air ? 0.16 : 0) < o.h1) hit = lat < o.hw - 0.1 ? 'crash' : 'side'; break;
        case 'high': if (pt > o.h0 && pb < o.h1) hit = 'crash'; break;
        case 'wall': if (pb < o.h1) hit = lat < o.hw - 0.1 ? 'crash' : 'side'; break;
        case 'small': if (pb + (s.air ? 0.16 : 0) < o.h1) { if (o.kind !== 'beartrap') { fl = fl.slice(0, j) + 'g' + fl.slice(j + 1); continue; } hit = 'stumble'; } break;
        case 'pad': if (f !== 117 && !o.used && pb < 0.35 && lat < o.hw) { fl = fl.slice(0, j) + 'u' + fl.slice(j + 1); if (o.kind === 'boostpad' || o.kind === 'magpad') s.boostT = 1.8; else if (o.kind === 'bounceshroom' || o.kind === 'springpad' || o.kind === 'halat46') { const T = Math.max(0.3, (o.tz - s.dist) / Math.max(8, v)); s.vy = 0.5 * GRAV * T; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = o.tz; } else if (o.kind === 'gravvent') { s.vy = 13; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = null; s.glideT = 2.0; } else { s.vy = 17.5; s.air = true; s.roll = 0; s.springAir = true; s.hopTz = null; } } break;
        case 'pit': if (pb < 0.05 && lat < o.hw - 0.15 && pz > o.z1 + 0.35 && pz < o.z2 - 0.35) hit = 'fall'; break;
        default: break;
      }
      if (!hit) continue;
      if (s.dashT > 0 && hit !== 'fall') { fl = fl.slice(0, j) + 'g' + fl.slice(j + 1); continue; }
      if (s.ghost || s.inv > 0) continue;
      if (hit === 'stumble') { fl = fl.slice(0, j) + 'g' + fl.slice(j + 1); s.stumbles++; s.slow = 0.6; res = 1; continue; }
      if (hit === 'side') { fl = fl.slice(0, j) + 'c' + fl.slice(j + 1); const b = s.prevLane; s.lane = b; s.fromX = s.x; s.toX = b * LANE; s.laneT = 0; s.stumbles++; s.slow = 0.6; res = 1; continue; }
      return [2, fl];
    }
    return [res, fl];
  }
  // forced: optional first action {a, f} the plan must start with (window analysis)
  // goal (coin probe): { z, x, y } - only plans that pass through the coin's pickup box (the game's own test) and live on count
  function search(s0, obs0, allowStumble, forced, horizon, goal) {
    const H = horizon || HORIZON, t0 = performance.now(); searches++;
    const frames = buildFrames(s0, obs0, H);
    if (forced && !Array.isArray(forced)) forced = [forced];
    const fLast = forced && forced.length ? Math.max(...forced.map((q) => q.f)) : -1;
    let front = [{ s: Object.assign({}, s0), fl: '.'.repeat(obs0.length), parent: null, a: null, f: -1, nAct: 0, got: false }];
    const gotIt = (s) => goal && Math.abs(goal.z - s.dist) < 1.15 && Math.abs(goal.x - s.x) < 1.2 && goal.y > s.y - 0.4 && goal.y < s.y + (s.roll > 0 ? ROLL_TOP : STAND_TOP) + 0.6;
    let n = 0;
    for (let i = 0; i < H; i++) {
      const next = new Map();
      for (const node of front) {
        let opts;
        if (forced && i <= fLast) { const fa = forced.find((q) => q.f === i); opts = [fa ? fa.a : null]; }
        else { opts = [null]; if (i % ((goal && goal.grid) || 2) === 0 && i < H - 6) opts.push('L', 'R', 'U', 'D'); }
        for (const a of opts) {
          const s = Object.assign({}, node.s);
          if (a === 'D' && goal && goal.noDrop && s.air) continue;   // comfort mode: no slam-down from the air
          if (a && !act(s, a)) continue;
          const st0 = s.stumbles;
          const [r, fl] = stepNode(s, frames[i], frames[i + 1], node.fl); n++;
          if (r === 2) continue;
          if (s.stumbles > st0 && !allowStumble) continue;
          const nd = { s, fl, parent: node, a, f: i, nAct: node.nAct + (a ? 1 : 0), got: node.got || gotIt(s) };
          const k = keyOf(s) + fl + (nd.got ? 'G' : ''), old = next.get(k);
          if (!old || nd.nAct < old.nAct) next.set(k, nd);
        }
      }
      front = [...next.values()];
      if (!front.length) break;
      if (front.length > CAP) {
        const per = Math.floor(CAP / 3), by = { '-1': [], '0': [], '1': [] };
        for (const nd of front) by[nd.s.lane].push(nd);
        front = [];
        for (const k in by) { const g = by[k]; g.sort((p, q) => (q.got - p.got) || p.s.stumbles - q.s.stumbles || p.nAct - q.nAct || (p.s.air - q.s.air) || (p.s.roll > 0) - (q.s.roll > 0)); for (let j = 0; j < Math.min(per, g.length); j++) front.push(g[j]); }
      }
    }
    searchMs += performance.now() - t0;
    if (goal) front = front.filter((nd) => nd.got);
    if (!front.length) return { plan: null, n };
    const rampAhead = (l) => obs0.some((o) => (o.type === 'ramp' || (o.type === 'block' && o.h < 2)) && o.lane === l && o.z1 > s0.dist && o.z1 < s0.dist + 45);
    const roofBias = window.__ROOF ? { '-1': rampAhead(-1), '0': rampAhead(0), '1': rampAhead(1) } : null;
    const cost = (nd) => nd.s.stumbles * 100 + nd.nAct + (nd.s.air ? 0.5 : 0) + (nd.s.lane !== 0 ? 0.3 : 0) + (nd.s.roll > 0 ? 0.2 : 0) - (roofBias ? nd.s.ground * 3 + (roofBias[nd.s.lane] ? 2.5 : 0) : 0);
    let best = front[0]; for (const nd of front) if (cost(nd) < cost(best)) best = nd;
    const plan = []; for (let nd = best; nd && nd.parent; nd = nd.parent) if (nd.a) plan.unshift({ a: nd.a, f: nd.f });
    return { plan, n, stumbles: best.s.stumbles };
  }
  // ---- bot driver ----
  const B = { plan: null, planStart: 0, lastSearch: null, hits: [], noPlan: 0, replans: 0, frames: 0, verifyFail: 0 };
  const hitSeen = new WeakSet();
  window.__onHit = (hit, o) => {
    if (hitSeen.has(o)) return; hitSeen.add(o); o.__hit = true;
    const P = X.PL;
    B.hits.push({ hit, kind: o.kind, type: o.type, lane: o.lane, z1: +o.z1.toFixed(1), d: +X.dist.toFixed(1), speed: +X.speed.toFixed(1), theme: themeOf(X.dist), pat: o.pat || '', mir: !!o.mir, pz0: o.pz0 ? +(X.dist - o.pz0).toFixed(1) : null,
      pl: { lane: P.lane, x: +P.x.toFixed(2), y: +P.y.toFixed(2), air: !!P.air, roll: +P.roll.toFixed(2), laneT: +P.laneT.toFixed(2) }, ghost: (X.ACTIVE.ghost || 0) > 0, inv: +(P.inv || 0).toFixed(2), dash: X.DASH.t > 0, shield: (X.ACTIVE.shield || 0) > 0, jet: (X.ACTIVE.jetpack || 0) > 0,
      lastSearch: B.lastSearch, planLeft: B.plan ? B.plan.map((p) => p.a + '@' + (p.f - (B.frames - B.planStart))) : null });
  };
  function themeOf(d) { return Math.floor(d / 3000) % 4; }
  B.roofF = 0; B.stepF = 0;
  B.tick = function () {
    B.frames++; if (!X.PL.air && X.PL.y > 2.9) B.roofF++; else if (!X.PL.air && X.PL.y > 1.3) B.stepF++;
    const s = snap(), obs = snapObs(s);
    const rel = B.plan ? B.plan.map((p) => ({ a: p.a, f: p.f - (B.frames - B.planStart) })).filter((p) => p.f >= 0) : null;
    let need = !rel || (window.__ROOF && B.frames % 12 === 0);
    if (rel) { const v = sim(s, obs, rel, HORIZON); if (!v.ok || v.stumbles > 0) { need = true; if (B.plan.length || !v.ok) B.verifyFail++; } }
    if (need) {
      let r = search(s, obs, false), stage = 1;
      if (!r.plan) { r = search(s, obs, true); stage = 2; }
      B.replans++;
      B.lastSearch = { d: +s.dist.toFixed(1), stage: r.plan ? stage : -1, plan: r.plan ? r.plan.map((p) => p.a + '@' + p.f).join(' ') : 'NONE', n: r.n };
      if (!r.plan) { B.noPlan++; B.plan = null; return; }
      B.plan = r.plan; B.planStart = B.frames;
    }
    const due = B.plan.filter((p) => p.f - (B.frames - B.planStart) <= 0);
    for (const p of due) X.doAction(p.a === 'L' ? 'left' : p.a === 'R' ? 'right' : p.a === 'U' ? 'up' : 'down');
    B.plan = B.plan.filter((p) => p.f - (B.frames - B.planStart) > 0);
  };
  B.stats = () => ({ roof: +(B.roofF / Math.max(1, B.frames)).toFixed(3), step: +(B.stepF / Math.max(1, B.frames)).toFixed(3), searches, searchMs: Math.round(searchMs), replans: B.replans, noPlan: B.noPlan, verifyFail: B.verifyFail, frames: B.frames });
  // model self-check: predict the next n frames with no input, compare with the real game
  B.selfCheck = function (n, actions) {
    const s0 = snap(), obs0 = snapObs(s0), [s, obs] = clone(s0, obs0), errs = [];
    for (let i = 0; i < n; i++) {
      const a = actions && actions[i]; if (a) { act(s, a); X.doAction(a === 'L' ? 'left' : a === 'R' ? 'right' : a === 'U' ? 'up' : 'down'); }
      step(s, obs); X.update(DT);
      const P = X.PL; const e = { i, dx: +(s.x - P.x).toFixed(4), dy: +(s.y - P.y).toFixed(4), dd: +(s.dist - X.dist).toFixed(4) };
      if (Math.abs(e.dx) > 1e-3 || Math.abs(e.dy) > 1e-3 || Math.abs(e.dd) > 1e-3) errs.push(e);
    }
    return errs.slice(0, 5);
  };
  B.snap = snap; B.snapObs = snapObs; B.search = search; B.sim = sim; B.HORIZON = HORIZON;
  window.__bot = B;
  return true;
};
