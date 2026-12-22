/* ===== V33 · DİYAR DÜZENİ: a land of the open road is 1.5 km and always ends the same way: its boss waits at the end, before the
   mountain gate. On the way there are at most three events, drawn from the run's seed (the phoenix, the horse, a realm, the rope road
   or the land's own disaster; a fork, a hidden cave or a camp), and three hidden TAMGAS: one over an obstacle (jump), one behind a
   breakable (strike), one off the gold's line. All three make the boss enter the arena already broken. The last land of a loop has two
   bosses: its own half way, and the hero's own shadow at the end. (Story chapters keep their 3 km and their parts.)
   ASSET SLOT (land): LND_BIG / LND_SMALL events, LND_BOSS who waits where, stpTamgaObj the tamga ===== */
const LND = { s: false, f: false, w: -1, plan: null, boss: new Set(), T: [], got: {}, obj: [], dbl: new Set() };
const lndGot = (w) => LND.got[w] || (LND.got[w] = [0, 0, 0]);
const lndFull = () => !stOn() && !MEY.on && lndGot(Math.floor(Math.max(0, dist) / WORLD_LEN)).every(Boolean);
const LND_BOSS = { 0: ['tg'], 1: ['evren', 'albasti'], 2: ['karakus'], 3: ['yelbegen'], 4: ['atesdevi'], 5: ['elci'], 6: ['buzcan'], 7: ['kumcin'], 8: ['kokboz'] };
function lndSet() { const st = stOn(); WORLD_LEN = st ? 3000 : 1500; CAVE_L = st ? 168 : 120; }
const lndLast = (w) => w % NTH === NTH - 1;
function lndKind(w) { if (lndLast(w)) return 'golge'; const L = LND_BOSS[worldTheme(w)] || ['tg']; return L[Math.floor(w / NTH + (L.length > 1 ? hash(RUN8.seed % 9973 + w * 7) * 2 : 0)) % L.length]; }
const lndU = (w) => Math.max(15, speedFor(Math.max(0, w * WORLD_LEN + 880)));
const lndBs = (w) => WORLD_LEN - 22 - CAVE_L - 100 - 14 * lndU(w);   // where the end boss's stretch begins, metres into the land
const lndLv = (w) => 1 + 3 * Math.max(0, w);   // the level of the boss at the end of the land
function lndPlanOf(w) {
  if (LND.plan && LND.w === w) return LND.plan;
  LND.w = w; const h = (k) => hash((RUN8.seed % 99991) + w * 131 + k * 17), th = worldTheme(w), ev = !!(th >= 4 && K8[th] && K8[th].event);
  const big = ['anka', 'horse', 'realm', 'rope'], small = ['ayr', 'gz', 'kmp'], b = big[(Math.floor((RUN8.seed % 997) / 7) + w) % big.length], s = small[(Math.floor((RUN8.seed % 991) / 5) + w) % small.length], L = [];
  if (w === 0) L.push({ k: 'ayr', at: 330 }, { k: h(1) < 0.5 ? 'kmp' : 'gz', at: 620 });   // the first land is gentle: a fork and one small thing
  else if (lndLast(w)) L.push({ k: 'boss2', at: 150 }, { k: s, at: 560 });
  else if (ev && h(2) < 0.72) L.push({ k: 'bio', at: 150 }, { k: s, at: 600 });
  else if (h(3) < 0.5) L.push({ k: b, at: b === 'rope' ? 60 : 150 }, { k: s, at: 580 }); else L.push({ k: s, at: 160 }, { k: b, at: 440 });
  const tz = [120 + h(5) * 60, 420 + h(6) * 90, 700 + h(7) * 70].map((o) => Math.min(o, lndBs(w) - 60));
  if (th === 3) for (const E of L) E.at = Math.max(E.at, 530 + E.at * 0.1);   // the light gate at 500 m comes first
  LND.T = LND.T.filter((T) => T.w >= w - 1);
  LND.plan = { w, L, tz, laid: [0, 0, 0] }; return LND.plan;
}
function lndClear() { LND.boss.clear(); LND.dbl.clear(); LND.plan = null; LND.w = -1; LND.T.length = 0; LND.got = {}; LND.s = LND.f = false; for (const o of LND.obj) if (o) o.visible = false; }
const lndBusy = (z0) => CR.on || TG.on || ARN.on || (BIO.on && z0 < BIO.zB + 10) || (REALM.ph !== 'off' && z0 < REALM.zX + 30) || (ANKA.ph !== 'off' && z0 < ANKA.z1 + 40) || (HORSE.ph !== 'off' && z0 < HORSE.zE + 10) || (ROPE.ph !== 'off' && z0 < ROPE.zE + 20) || (KMP.on && z0 < KMP.zE + 4) || (AYR.on && z0 < AYR.zE + 4) || (GZ.on && z0 < GZ.zC1 + 8);
function lndTry(k, z0, w, zE) {   // zE: the event must be over by here
  const nbF = zE + 22 + CAVE_L; LND.f = true;
  try {
    switch (k) {
      case 'anka': return ankaPlan(z0, nbF - 60);
      case 'horse': return horsePlan(z0, nbF);
      case 'realm': return realmPlan(z0, nbF - 90, w, false);
      case 'rope': return ropePlan(z0, zE + 400);
      case 'bio': return bioPlan(z0, zE + 60);
      case 'ayr': return ayrPlan(z0, zE + 80);
      case 'gz': return gzPlan(z0, zE + 200);
      case 'kmp': return kmpPlan(z0, zE + 200);
      case 'boss2': LND.dbl.add(w); return lndBossLay(z0, w, LND_BOSS[worldTheme(w)][0], zE);
    }
  } finally { LND.f = false; }
  return false;
}
function lndBossLay(z0, w, kind, zE) {
  LND.s = true; LND.kind = kind;
  try { if (kind === 'tg') { TG.next = z0 - 1; TG.on = false; return tgPlan__v7c(z0, zE + 70); } CR.on = false; return crPlan__v7d(z0, zE + 70); } finally { LND.s = false; }
}
function lndGen(z0, salt, fn) {   // each thing draws from its own seeded stream; the stream is put back when nothing is laid
  if (Math.random !== GEN.f) return fn();
  const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + salt); speed = speedFor(Math.max(0, z0 - 150));
  if (fn()) return true; GEN.r = r0; speed = s0; return false;
}
function landPlan(z0, nb) {
  const w = Math.floor(z0 / WORLD_LEN), w0 = w * WORLD_LEN, off = z0 - w0, P = lndPlanOf(w), bs = lndBs(w); GLP.done.add(w);
  if (off >= bs) {
    if (LND.boss.has(w)) return false;
    if (lndBusy(z0)) return false;
    LND.boss.add(w);
    if (raceLive() && (rbZone(z0) || evCrossRb(z0, 14 * lndU(w)))) return false;
    if (!lndGen(z0, 401, () => lndBossLay(z0, w, lndKind(w), caveZ0(nb) + 40))) return false;
    if (SP.cursor > caveZ0(nb) - 14) CAVE.placed.add(nb);
    return true;
  }
  if (lndBusy(z0)) return false;
  if (LND.w === w && lndTam(z0, w0, P)) return true;
  for (let i = 0; i < P.L.length; i++) {
    const E = P.L[i]; if (E.done || off < E.at) continue;
    const nx = P.L[i + 1], zE = w0 + bs - 8;
    if (nx && !nx.done && off >= nx.at) { E.done = 1; continue; }
    if (nebWarpAt(z0, 260) && E.k !== 'rope') return false;
    if (lndGen(z0, 77 + i * 19, () => lndTry(E.k, z0, w, zE))) { E.done = 1; if (nx) nx.at = Math.max(nx.at, SP.cursor - w0 + 40); return true; }
    if (off > E.at + 170) E.done = 1;
    return false;
  }
  return false;
}
// the three hidden tamgas of the land
function lndTam(z0, w0, P) {
  if (MEY.on) return false;
  for (let i = 0; i < 3; i++) {
    if (P.laid[i] || z0 < w0 + P.tz[i]) continue;
    const free = [-1, 0, 1].filter((l) => laneFree(l, z0) && laneFree(l, z0 + 0.1)); if (!free.length) return false;
    return lndGen(z0, 311 + i, () => {
      P.laid[i] = 1; const th = themeAt(z0 + 10), lane = pick(free), U = Math.max(15, speed || 14), zc = z0 + 8 + U * 0.4; let y = 1.15;
      if (i === 0) { addObs(pick(OB_KINDS.low[th].filter((k) => OBK[k].t === 'low' && k !== 'meteor' && k !== 'rollog')), lane, zc, th); y = 2.75; }
      else if (i === 1) { addObs('crate', lane, zc - 3.2, th); for (const l of [-1, 0, 1]) if (l !== lane) for (let d = -4; d < 6; d += 1.5) addCoin(l, zc + d, 0.7); }
      else for (const l of [-1, 0, 1]) if (l !== lane) for (let d = -6; d < 8; d += 1.5) addCoin(l, zc + d, 0.7);
      if (!raceLive()) LND.T.push({ i, w: P.w, z: zc, lane, y, got: false });   // a race has no tamgas to find, but it must lay the same road as the run it is against
      for (let k = 0; k < 3; k++) SP.busy[k] = Math.max(SP.busy[k], zc + 8 + U * 0.3);
      SP.cursor = Math.max(SP.cursor, zc + 10 + U * 0.3); SP.minNext = Math.max(SP.minNext || 0, SP.cursor); return true;
    });
  }
  return false;
}
function lndTick() {
  if (stOn() || STATE === 'menu') { for (const o of LND.obj) if (o) o.visible = false; return; }
  for (const T of LND.T) {
    const oi = T.i + 3 * (T.w % 2), o = LND.obj[oi] || (LND.obj[oi] = (() => { const g = makeModel(cached('v26:tamga', () => stpTamgaMesh()), false); scene.add(g); return g; })()), a = T.z - dist;
    if (T.got || a < -6 || a > 150 || FG.on) { o.visible = false; continue; }
    o.visible = true; o.position.set(laneX(T.lane), T.y + 0.12 * Math.sin(time * 3 + T.i), zOf(T.z)); o.rotation.y = time * 2.2; o.scale.setScalar(0.92);
    if (Math.random() < 0.2) addPart(laneX(T.lane) + rnd(-0.4, 0.4), T.y + rnd(-0.4, 0.4), T.z + rnd(-0.3, 0.3), 0, rnd(0.4, 1.0), 0, 0.5, pick([0xffd23a, 0xfff0c0]), 0.06, -1, true);
    if (STATE === 'run' && !PL.dead && Math.abs(a) < 1.4 && Math.abs(laneX(T.lane) - PL.x) < 1.25 && Math.abs(PL.y + 1.0 - T.y) < 1.35) {
      T.got = true; const G_ = lndGot(T.w); G_[T.i] = 1; o.visible = false; const n = G_.reduce((q, v) => q + v, 0);
      sfx('kut'); buzz([15, 20, 15]); flash = Math.max(flash, 0.05); score += 500 * mult(); if (typeof matAdd === 'function') matAdd(1, 1);
      sparks(laneX(T.lane), T.y, T.z, 30, [0xffd23a, 0xfff0c0, 0xffffff], 5, 0.7, 0.09, 1); floatText('TAMGA ' + n + '/3  ·  +1 KUT TAŞI', W / 2, H * 0.32, 1, 1.2);
      if (n === 3) { bigText('ÜÇ TAMGA!', 1.3); floatText('PATRON SERSEM BAŞLAYACAK', W / 2, H * 0.37, 0.9, 1.6); }
    }
  }
}
function tgPlan(z0, nb) {
  if (stOn()) return tgPlan__v41(z0, nb);
  if (MEY.on || STATE === 'menu') return false;
  if (Math.random === GEN.f) { GEN.r = genSeed(Math.round(z0 * 8)); speed = speedFor(Math.max(0, z0 - 150)); }
  return landPlan(z0, nb);
}
// a land's sections, up to its boss
const SEC_SHORT = [
  [['warm', 130], ['rhythm', 170], ['yard', 260], ['rest', 60], ['trap', 400]],
  [['warm', 110], ['trap', 180], ['rhythm', 190], ['rest', 60], ['yard', 460]],
  [['warm', 120], ['yard', 270], ['trap', 170], ['rest', 60], ['rhythm', 400]]
];
// ---- run input: the finger may stay on the glass. A turn of the finger gives the next move at once; the same way again needs a second
// flick (the finger slows, then goes) or simply more way (a long drag moves lane after lane)
const PTRK = { q: 18, more: 0.15, rest: 55 };
function runMove(e) {
  const x = e.clientX, y = e.clientY, t = performance.now(), p = ptr, vx = x - p.lx, vy = y - p.ly, dt = Math.max(1, t - p.lt), v = Math.hypot(vx, vy) / dt; p.lx = x; p.ly = y; p.lt = t;
  if (v < 0.09 || dt > 90) { p.slow = (p.slow || 0) + dt; if (p.slow > PTRK.rest) { p.last = null; p.x0 = x; p.y0 = y; } } else p.slow = 0;
  // the anchor follows the finger while it goes on the same way, so the way back is measured from where it turned
  if (p.last === 'left') p.x0 = Math.min(p.x0, x); else if (p.last === 'right') p.x0 = Math.max(p.x0, x); else if (p.last === 'up') p.y0 = Math.min(p.y0, y); else if (p.last === 'down') p.y0 = Math.max(p.y0, y);
  if (p.last === 'left' || p.last === 'right') p.y0 = lerp(p.y0, y, Math.abs(vx) > Math.abs(vy) * 1.6 ? 0.5 : 0); else if (p.last) p.x0 = lerp(p.x0, x, Math.abs(vy) > Math.abs(vx) * 1.6 ? 0.5 : 0);
  let dx = x - p.x0, dy = y - p.y0, dir = '';
  if (Math.abs(dx) >= PTRK.q || Math.abs(dy) >= PTRK.q) dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  if (!dir && p.last) { const fx = x - p.fx, fy = y - p.fy, m = Math.max(52, Math.min(window.innerWidth, 520) * PTRK.more), k = p.last; if ((k === 'left' && fx < -m) || (k === 'right' && fx > m) || (k === 'up' && fy < -m * 1.3) || (k === 'down' && fy > m * 1.3)) dir = k; }
  if (!dir) return;
  p.last = dir; p.swiped = true; p.x0 = p.fx = x; p.y0 = p.fy = y; p.slow = 0;
  if (STATE === 'run') doAction(dir);
}
