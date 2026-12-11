/* ===== v6-E · the course has an order: every world is a fixed sequence of sections ==========================================
   warm-up → rhythm run → roof line (yard) → trap pass → breather → … → final stretch → gate. Each section has its own pattern source,
   spacing and a sign at its start, so a run reads as a route and not as a random stream:
   - rhythm ('AV YOLU', 'KÜTÜK YOLU', …): generated beat patterns. An obstacle row every B rows (B = 5 / 4 / 3 by tier), the free
     lane moves at most one lane per beat, coins mark the free lane, and the gap to the next chunk is one beat, so the beat never
     breaks. Each section has one motif (slalom, gates, hurdles or a mix) and a small palette of obstacle kinds.
   - yard: the block-train yards (roof running), back to back.
   - trap: the biome's set pieces (forest axes / trees / volleys / boars; swamp geysers, cauldrons, drifting logs, rotten planks;
     clock steam hammers, pendulums, sweeping hands, rolling cogs, cracked floors; core meteors, lasers, rolling geodes, shattering floor).
   - rest: coins, crates, bounce chains and a sure power-up.
   The plan is a pure function of the distance (world index → plan), so the forest's ground zones follow it too: the roof line runs
   over the plank bridge, the trap pass through the ruins, the breather through the ford. */
const SEC_PLANS = [
  [['warm', 150], ['rhythm', 300], ['yard', 380], ['trap', 280], ['rest', 110], ['rhythm', 300], ['trap', 280], ['yard', 380], ['rest', 110], ['rhythm', 250], ['trap', 250]],
  [['warm', 150], ['trap', 240], ['rhythm', 300], ['yard', 400], ['rest', 110], ['trap', 280], ['rhythm', 280], ['rest', 110], ['yard', 380], ['trap', 280], ['rhythm', 200]],
  [['warm', 150], ['rhythm', 280], ['trap', 280], ['rest', 110], ['yard', 400], ['rhythm', 280], ['trap', 300], ['rest', 110], ['yard', 380], ['trap', 240], ['rhythm', 240]]
];
const SEC_NAME = {
  rhythm: ['AV YOLU', 'KÜTÜK YOLU', 'DİŞLİ YOLU', 'IŞIK YOLU'],
  yard: ['KÖPRÜ HATTI', 'MAVNA HATTI', 'KULE HATTI', 'KRİSTAL HAT'],
  trap: ['AVCI TUZAKLARI', 'ZEHİRLİ GEÇİT', 'ÇARK GEÇİDİ', 'KIRIK IŞIK'],
  rest: ['DERE KIYISI', 'SAZLIK', 'AVLU', 'SESSİZ ALAN'],
  final: ['SON DÜZLÜK', 'SON DÜZLÜK', 'SON DÜZLÜK', 'SON DÜZLÜK']
};
const SEC_TYPES = ['rhythm', 'yard', 'trap', 'rest', 'final'];
function secAt(z) {
  const w = Math.floor(z / WORLD_LEN), w0 = w * WORLD_LEN, u = z - w0, plan = SEC_PLANS[((w % SEC_PLANS.length) + SEC_PLANS.length) % SEC_PLANS.length];
  let a = 0, nr = 0;
  for (let i = 0; i < plan.length; i++) {
    const [t, L] = plan[i]; if (t === 'rhythm') nr++;
    if (u < a + L) return { t, a: w0 + a, b: w0 + a + L, i, w, nr };
    a += L;
  }
  return { t: 'final', a: w0 + a, b: w0 + WORLD_LEN, i: plan.length, w, nr };
}
// forest ground zones follow the sections (whole sections, not a coin flip every 100 m); the stone road stays near the gates
function zoneAt(wz) {
  if (themeAt(wz) !== 0) return Z_STONE;
  const b = Math.floor(wz / ZONE_LEN), w0 = Math.floor(wz / WORLD_LEN) * WORLD_LEN, z0 = b * ZONE_LEN;
  if (z0 < w0 + 200 || z0 + ZONE_LEN > w0 + WORLD_LEN - 100) return Z_STONE;
  const s = secAt(z0 + ZONE_LEN / 2);
  return s.t === 'yard' ? Z_BRIDGE : s.t === 'trap' ? Z_RUIN : s.t === 'rest' ? Z_FORD : s.t === 'rhythm' && s.nr === 2 ? Z_FORD : Z_STONE;
}
// a zone's start and end caps (bridge abutments, ford banks, ruin gateways) only where the zone really starts or ends
function zonePart(wz) {
  const k = ((Math.floor(wz / TILE) % 4) + 4) % 4, b = Math.floor(wz / ZONE_LEN), z = zoneAt(wz);
  if (k === 0 && zoneAt((b - 1) * ZONE_LEN + 1) !== z) return 0;
  if (k === 3 && zoneAt((b + 1) * ZONE_LEN + 1) !== z) return 2;
  return 1;
}
const NONYARD_BY_TIER = PATS_BY_TIER.map((l) => l.filter((r) => !r.some((x) => /[bunqtRrP]/.test(x))));
const CHAIN_PATS = PATS.filter((p) => p.slice(1).some((r) => r.includes('P'))).map((p) => p.slice(1));
function pickNon(tier) { let t = tier; if (tier > 0 && chance(0.42)) t = rndi(0, tier - 1); const l = NONYARD_BY_TIER[t]; return l.length ? pick(l) : pick(PATS_BY_TIER[t]); }

/* biome trap passes. Letters on top of the usual ones: G = the lane-closing trap (swamp mud geyser, clock steam hammer, core meteor),
   Y = a swinging trap to slide under (forest log pendulum, swamp cauldron, clock pendulum, core laser gate), O = a roller that comes
   across from the roadside (forest log, swamp drifting log, clock cog; the core's geode rolls down the lane), W / w = a whole row to
   jump / slide (clock: the minute hand / the hour hand sweeping across the road; elsewhere a row of the world's low / high kind),
   X = floor that gives way (forest bridge planks, rotten boardwalk, cracked flagstones over the clockwork, shattering crystal floor) */
const BIOME_TRAPS = {
  1: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'],
    [0, 'c..', 'c..', '...', '.O.', '...', '...'],
    [0, '...', 'X.c', 'X.c', 'X..', '...', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'],
    [1, '...', 'G.G', '...', '...', '.c.', '.c.'],
    [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'],
    [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'],
    [1, '.c.', '.c.', '...', 'GSG', '...', '...'],
    [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'],
    [2, '...', 'YYY', '...', '...', 'O..', '...', '...'],
    [2, 'c..', 'c.G', 'c..', '...', 'GG.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'],
    [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'],
    [3, '...', '.G.', '...', 'Y.Y', '...', '.G.', '...', 'OOO', '...', '...']
  ],
  2: [
    [0, '...', '.Y.', '...', '...', 'c.c', '...'],
    [0, '...', 'W..', '...', '...', '.c.', '...'],
    [0, 'c..', 'c..', '...', '.G.', '...', '...'],
    [1, '...', 'G.G', '...', '...', '.c.', '.c.'],
    [1, '...', 'w..', '...', '...', '...', 'X.c', 'X.c', '...'],
    [1, '...', '.O.', '...', '...', 'Y..', '...', '...'],
    [1, '...', 'Y.Y', '...', '...', '.G.', '...', '...'],
    [2, '...', 'W..', '...', '...', '...', 'w..', '...', '...'],
    [2, '...', 'G.G', '...', '.Y.', '...', 'XXc', 'XXc', '...', '...'],
    [2, '...', 'OO.', '...', '...', '..G', '...', '...'],
    [2, '...', 'YYY', '...', '...', '...', 'W..', '...', '...'],
    [3, '...', 'GG.', '...', '...', '.GG', '...', '...', 'W..', '...', '...'],
    [3, '...', 'w..', '...', '...', 'G.G', '...', 'O.O', '...', '...'],
    [3, '...', 'Y.Y', '...', 'X.X', 'X.X', '...', '...', 'w..', '...', '...']
  ],
  3: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'],
    [1, '...', 'G.G', '...', '...', '.Y.', '...', '...'],
    [1, '...', 'X.c', 'X.c', 'X..', '...', '..G', '...'],
    [2, '...', 'W..', '...', '...', 'G.G', '...', '...'],
    [2, '...', '.O.', '...', '...', 'Y.Y', '...', '...'],
    [2, '...', 'w..', '...', '...', 'XXc', 'XXc', '...', '...'],
    [3, '...', 'GG.', '...', '...', '.GG', '...', '...', 'W..', '...', '...'],
    [3, '...', 'Y.Y', '...', '.G.', '...', 'X.X', 'X.X', '...', '...'],
    [3, '...', 'O.O', '...', '...', 'w..', '...', '...', 'G.G', '...', '...']
  ]
};
const TRAP_BY_TIER = {};
for (const th in BIOME_TRAPS) { TRAP_BY_TIER[th] = [[], [], [], []]; for (const p of BIOME_TRAPS[th]) { const r = p.slice(1); while (r.length > 3 && r[r.length - 1] === '...' && r[r.length - 2] === '...') r.pop(); TRAP_BY_TIER[th][p[0]].push(r); } }
function pickTrap(th, tier) {
  if (th === 0) return pickForest(tier);
  const L = TRAP_BY_TIER[th]; let t = tier; if (tier > 0 && chance(0.35)) t = rndi(0, tier - 1);
  for (; t >= 0; t--) if (L[t].length) { const p = pick(L[t]); return tier >= 1 && chance(0.75) ? trainFrame(p) || p : p; }
  return null;
}
// a set piece framed by a train: an edge lane the pattern never uses carries a train beside it (never with whole-row traps, rollers or
// a swinging trap in the middle lane, and every row keeps a lane that is not a wall); at most 7 rows, so the train stays within the prewarmed lengths
const WALLISH = 'GBX';
function trainFrame(p) {
  if (p.length < 4 || p.some((r) => /[WwO]/.test(r) || r[1] === 'Y')) return null;   // rollers come in from the side, a gallows next to it would touch the train
  const free = [0, 2].filter((l) => p.every((r) => r[l] === '.' || r[l] === 'c'));
  if (!free.length) return null;
  const l = pick(free), a = 1, b = Math.min(p.length - 1, a + 7);
  if (b - a < 2) return null;
  const out = p.map((r, i) => (i >= a && i < b ? r.slice(0, l) + 'B' + r.slice(l + 1) : r));
  for (const r of out) if ([0, 1, 2].every((k) => WALLISH.includes(r[k]))) return null;
  return out;
}
// breathers: coin lines and snakes, crate alleys (roll into them for gold), bounce chains
const REST_PATS = [
  ['c..', 'c..', 'c..', '.c.', '.c.', '.c.', '..c', '..c', '..c', '.c.', '.c.'],
  ['...', '.K.', '...', 'K.K', '...', '.K.', '...', '...'],
  ['c.c', 'c.c', 'c.c', '.c.', '.c.', 'c.c', 'c.c', '...'],
  ['.c.', '.c.', '.c.', 'cKc', '.c.', '.c.', '...'],
  ['..c', '.c.', 'c..', '.c.', '..c', '.c.', 'c..', '...']
];
function restPattern(tier) { return tier >= 1 && chance(0.3) && CHAIN_PATS.length ? pick(CHAIN_PATS) : pick(REST_PATS); }

/* train runs (the 'trains' motif): two lanes carry trains, the third is the runner's; one obstacle to jump or slide per stretch in the
   free lane, then the train beside it ends a beat early and the runner steps over (always to an adjacent lane, never across a train).
   Stretches are two beats long so a train stays within the prewarmed block lengths; a train that carries on into the next stretch
   leaves a two-row gap, a new one starts a row late, so the step over always has a beat and a row */
function rhyStart() { return SP.rhyAt != null && Math.abs(SP.rhyAt - SP.cursor) < 0.5 ? SP.rhyF : rndi(-1, 1); }
function genTrains(tier, th, nBeats) {
  const B = tier >= 2 ? 3 : 4, n = Math.max(2, nBeats) * B, g = Array.from({ length: n }, () => ['.', '.', '.']);
  const freeObs = () => { const u = Math.random(); return tier >= 1 && th >= 1 && u < 0.18 ? 'Y' : u < 0.6 ? 'L' : 'H'; };
  let f = rhyStart(), r = 0, prevTrain = [false, false, false];
  while (r < n) {
    const len = 2 * B;
    if (r + len > n) { for (let k = r; k < n; k++) g[k][f + 1] = 'c'; break; }
    let nf = f + (chance(0.5) ? -1 : 1); if (nf < -1 || nf > 1) nf = 2 * f - nf;
    const now = [false, false, false];
    for (const l of [-1, 0, 1]) {
      if (l === f) continue;
      const s0 = prevTrain[l + 1] ? 2 : 1, end = l === nf ? len - B : len;
      if (end - s0 < 2) continue;   // never a one-row stub of a train (it reads as a gap you could take)
      for (let k = s0; k < end; k++) g[r + k][l + 1] = 'B';
      now[l + 1] = l !== nf;
    }
    for (let k = 0; k < len; k++) g[r + k][f + 1] = k === B - 1 ? freeObs() : 'c';
    for (let k = len - B; k < len; k++) if (g[r + k][nf + 1] === '.') g[r + k][nf + 1] = k === len - 1 ? 'c' : '.';
    prevTrain = now; f = nf; r += len;
  }
  const out = g.map((x) => x.join('')); out.B = B; out.endF = f; return out;
}

/* rhythm chunks: a beat row every B rows; the free lane drifts by one lane at most per beat; coins run along the free lane */
function genRhythm(tier, th, motif, nBeats) {
  if (tier >= 1 && (motif === 'trains' || (motif === 'mixed' && chance(0.5)))) return genTrains(tier, th, nBeats);
  const B = tier >= 2 ? 3 : tier === 1 ? 4 : 5, out = [];
  let open = rhyStart(), lastFull = -3;
  const block = () => {
    const u = Math.random();
    if (tier >= 2 && th >= 1 && u < 0.14) return 'G';
    if (tier >= 1 && u < (th === 0 ? 0.08 : 0.24)) return 'Y';
    return u < 0.62 ? 'L' : u < 0.88 ? 'H' : 'S';
  };
  for (let b = 0; b < nBeats; b++) {
    const prev = open, row = ['.', '.', '.'];
    const m = motif === 'mixed' ? (chance(0.5) ? 'slalom' : 'gates') : motif;
    if (tier >= 1 && b - lastFull >= 2 && b > 0 && (m === 'hurdle' ? chance(0.55) : motif === 'mixed' ? chance(0.18) : false)) {
      const f = chance(0.55) ? 'L' : 'H'; row[0] = row[1] = row[2] = f; lastFull = b;
      if (f === 'L') row[open + 1] = 'J';
    } else if (m === 'gates' && tier >= 1) {
      open = Math.max(-1, Math.min(1, prev + rndi(-1, 1)));
      for (const l of [-1, 0, 1]) if (l !== open) row[l + 1] = block();
    } else {   // slalom (and hurdle sections between their hurdles): the runner's lane is closed, one step aside is free
      const opts = [prev - 1, prev + 1].filter((l) => l >= -1 && l <= 1);
      open = opts.length === 2 ? (chance(0.5) ? opts[0] : opts[1]) : opts[0];
      row[prev + 1] = tier === 0 ? (chance(0.6) ? 'L' : chance(0.5) ? 'S' : 'H') : block();
      if (tier >= 2 && chance(0.25)) { const o2 = [-1, 0, 1].find((l) => l !== prev && l !== open); if (o2 != null) row[o2 + 1] = block(); }
    }
    for (let k = 1; k < B; k++) { const g = ['.', '.', '.']; if (k >= 1) g[open + 1] = 'c'; out.push(g.join('')); }
    out.push(row.join(''));
  }
  out.B = B; out.endF = open;
  return out;
}

/* ---- the spawner, section by section ---- */
const SEC_GAP = { warm: 0.95, rhythm: 0.5, yard: 0.45, trap: 0.66, rest: 0.85, final: 0.6 };
function secKinds(th) {
  const two = (l) => { const a = pick(l); let b = pick(l); for (let i = 0; i < 4 && b === a; i++) b = pick(l); return [a, b]; };
  return { low: two(OB_KINDS.low[th]), high: two(OB_KINDS.high[th]), small: two(OB_KINDS.small[th]) };
}
function secSign(s, th, z) {
  const side = (SP.secSide = -(SP.secSide || 1)), x = side * (ROAD_HALF + 1.8);
  clearProps(side, z - 4, z + 4, 7.5);
  addProp({ n: 'sec:' + th + ':' + s.t, x, ry: -side * 0.35 }, z, side);
}
function secEnter(z0, th, tier) {
  const s = secAt(z0), key = s.w * 64 + s.i;
  if (SP.secKey !== key || !SP.sec) {
    SP.secKey = key; s.th = th;
    s.motif = tier === 0 ? 'slalom' : pick(tier >= 2 ? ['slalom', 'gates', 'hurdle', 'mixed', 'trains', 'trains', 'trains', 'trains'] : ['slalom', 'gates', 'mixed', 'trains', 'trains', 'trains']);
    s.kinds = secKinds(th);
    if (s.t === 'rest') SP.nextPU = Math.min(SP.nextPU, z0 + 8);
    if (s.t !== 'warm' && z0 < s.a + 60 && !TG.on && !CR.on && STATE === 'run') secSign(s, th, Math.max(z0 - 3, dist + 40));
    SP.sec = s;
  }
  return SP.sec;
}
function secPattern(sec, tier, th, room, RR) {
  switch (sec.t) {
    case 'warm': return pickNon(Math.min(tier, 1));
    case 'rhythm': { const B = tier >= 2 ? 3 : tier === 1 ? 4 : 5, n = Math.floor(room / RR / B); return n >= 3 ? genRhythm(tier, th, sec.motif, Math.min(8, n)) : pickNon(tier); }
    case 'yard': return YARD_BY_TIER[tier].length && chance(0.65) ? pick(YARD_BY_TIER[tier]) : pickNon(tier);
    case 'trap': {   // set piece, train link, set piece …: between two set pieces a single train stretch instead of bare road
      if (SP.trapLink && tier >= 1 && room > RR * 8) { const c = genTrains(tier, th, 2); delete c.B; c.link = true; return c; }
      return pickTrap(th, tier) || pickNon(tier);
    }
    case 'rest': return restPattern(tier);
    default: {   // the final stretch: train runs, set pieces and the classic patterns, mixed
      const B = tier >= 2 ? 3 : 4, n = Math.floor(room / RR / B), u = Math.random();
      if (tier >= 1 && n >= 4 && u < 0.4) return genTrains(tier, th, Math.min(6, n));
      return u < 0.7 ? pickTrap(th, tier) || pickNon(tier) : pickNon(tier);
    }
  }
}
function spawnAll() {
  const ahead = dist + 150;
  let guard = 0;
  while (SP.cursor < ahead && guard++ < 24) {
    const z0 = SP.cursor, nb = Math.ceil((z0 + 1) / WORLD_LEN) * WORLD_LEN, tier = tierFor(z0), th = themeAt(z0);
    if (tgPlan(z0, nb)) continue;
    const sec = secEnter(z0, th, tier), RR = ROW * rowScale(), room = Math.min(sec.b, nb - 40) - z0;
    let rows = null, mirror = false;
    const cp = colPattern(z0);
    if (cp) [rows, mirror] = cp;
    else if (sec.t === 'yard' && (nb - 40 - z0) / RR > 28 && room > 60 && !(SP.lastYard > z0 - 20)) {
      const y = genYard(tier, Math.min(rndi(32, 52), Math.floor((nb - 40 - z0) / RR)));
      if (y && !conflicts(y, z0, false)) { rows = y; SP.lastYard = z0 + y.length * RR; }
    }
    if (!rows) for (let t = 0; t < 12; t++) { const c = secPattern(sec, tier, th, room, RR); if (!c) continue; const m = c.B ? false : chance(0.5); if (!conflicts(c, z0, m)) { rows = c; mirror = m; break; } }
    // a rhythm chunk only runs straight on into another rhythm chunk (its free lane carries over); anything else waits 0.75 s
    if (rows && !rows.B && SP.rhyEnd != null && z0 - SP.rhyEnd < (speed || 14) * 0.75) { SP.cursor = SP.rhyEnd + (speed || 14) * 0.75; SP.rhyEnd = null; SP.rhyAt = null; continue; }
    const len = rows ? rows.length * RR : 24;
    const wz = nebWarpAt(z0, len);
    if (wz) { placeWarp(wz); if (wz - 12 - z0 > 6) coinLine(z0 + 2, Math.min(18, wz - 12 - z0)); SP.cursor = wz + 26; continue; }
    if (z0 + len > nb - 30) { placeGate(nb); if (nb - 24 - z0 > 6) coinLine(z0 + 2, Math.min(18, nb - 26 - z0)); for (let z = nb - 16; z < nb + 18; z += 1.6) addCoin(0, z, 0.7 + Math.max(0, Math.sin((z - nb + 16) / 34 * PI * 3)) * 0.9); SP.cursor = nb + 36; continue; }
    if (!rows) { coinLine(z0 + 2, 18); SP.cursor = z0 + 24; continue; }
    SP.secPlace = sec;
    placePattern(rows, z0, mirror);
    SP.secPlace = null;
    if (sec.t === 'trap') SP.trapLink = !rows.link && chance(0.75);
    if (sec.t !== 'rhythm') advAfterPattern(z0 + len);
    const v = speed || 14, gz0 = z0 + len;
    const gap = rows.B ? (gz0 + RR * rows.B < sec.b ? 0 : 2 * RR) : Math.max(8, v * SEC_GAP[sec.t] * (tier >= 2 ? 0.92 : 1)) + rnd(0, 3);
    const gz = z0 + len;
    if (gz + gap > SP.nextPU) {
      const lanes = [-1, 0, 1].filter((l) => laneFree(l, gz + gap));
      if (lanes.length) addPU(pick(lanes), gz + gap * 0.5);
      SP.nextPU = gz + speedFor(gz) * rnd(24, 32);
    } else if (chance(sec.t === 'rest' ? 0.8 : 0.38) && gap > 8) coinLine(gz + 2, gap - 4);
    SP.cursor = Math.max(gz + gap, SP.minNext || 0);
    if (rows.endF != null) { SP.rhyF = rows.endF; SP.rhyAt = gz + gap; } else SP.rhyAt = null;
    SP.rhyEnd = rows.B ? gz : null;
  }
}
// a pattern placed inside a section uses that section's small palette of kinds, so a stretch reads as one place (the forest's ground
// zones still swap in their own hazards); the new trap letters are placed after the usual ones
function placePattern(rows, z0, mirror) {
  const th = themeAt(z0), RR = ROW * rowScale(), ext = [], s = SP.secPlace;
  const clean = rows.map((row, r) => { let o = ''; for (let l = 0; l < 3; l++) { const ch = row[l]; if ('GYWw'.includes(ch) || (ch === 'O' && th !== 0)) { ext.push([r, l, ch]); o += '.'; } else o += ch; } return o; });
  const sv = [OB_KINDS.low[th], OB_KINDS.high[th], OB_KINDS.small[th]], own = s && s.kinds && s.th === th && s.t !== 'warm';
  if (own) { OB_KINDS.low[th] = s.kinds.low; OB_KINDS.high[th] = s.kinds.high; OB_KINDS.small[th] = s.kinds.small; }
  try { placePattern__v6(clean, z0, mirror); } finally { if (own) { OB_KINDS.low[th] = sv[0]; OB_KINDS.high[th] = sv[1]; OB_KINDS.small[th] = sv[2]; } }
  const rowDone = new Set(), side = {};
  for (const [r, l, ch] of ext) {
    const lane = mirror ? 1 - l : l - 1, zc = z0 + r * RR + RR / 2;
    if (ch === 'W' || ch === 'w') { if (!rowDone.has(r)) { rowDone.add(r); trapRow(zc, th, ch === 'w'); } continue; }
    if (side[r] == null) side[r] = chance(0.5) ? -1 : 1;
    v6Trap(ch, lane, zc, th, side[r]);
  }
}

// the section's name, once, as the runner actually enters it (the roadside sign carries it too); not during the giant's chase
function trapHints2() {
  trapHints2__v6();
  if (STATE !== 'run' || PL.dead) return;
  const s = secAt(dist), key = s.w * 64 + s.i;
  if (SP.secShown === key) return;
  const first = SP.secShown == null; SP.secShown = key;
  if (!first && !TG.on && !CR.on && s.t !== 'warm' && dist - s.a < 30) floatText(SEC_NAME[s.t][themeAt(dist)], W / 2, H * 0.22, 0.85, 1.7);
}
