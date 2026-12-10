# v3 · rooftops: the high road. Half-height step blocks you can jump onto (and from them up onto the big blocks), obstacles and
# power-ups on the roofs, a ledge grab (a jump that comes up a little short catches the edge and climbs on), long "yard" patterns
# where trains of blocks run side by side with ramps, gaps and lane hops, picked often enough that a player can live up there
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90]); s = s.replace(a, b)

# ---------- constants, step block model, roof obstacle kinds ----------
rep("const ROLL_TOP = 1.0, STAND_TOP = 1.45;",
"""const ROLL_TOP = 1.0, STAND_TOP = 1.45;
const STEP_H = 1.5, MANTLE_H = 1.3;   // half-height step blocks; a jump whose feet come within MANTLE_H of a roof edge grabs it and climbs on
// obstacles that stand on roofs (the block's top is their floor); the Nebula keeps its roofs clear
const ROOF_KINDS = { low: [['column', 'mosslog'], ['rockfall', 'orecrate'], ['cargo', 'barrels']], high: [['logbridge', 'vinearch'], ['conveyor', 'crystalarch'], ['conduit', 'solararray']] };""")

rep("function buildRamp(th) {",
"""// ASSET SLOT (step block): half-height block, top at STEP_H, 2.3 m wide, L long toward -z. Forest: a fallen masonry block with moss;
// the other worlds get their own material until they are rebuilt
function buildStep(th, L) {
  const m = new MB(), H = STEP_H;
  const pal = [[0x8e887a, 0x7a7466, 0x6a8a3e], [0x7a5636, 0x5e4028, 0x9a7a4a], [0x5c5866, 0x47434f, 0x8a8698], [0x2c2552, 0x221c40, 0x9fe8ff]][th] || [0x8e887a, 0x7a7466, 0x6a8a3e];
  segs(L - 0.06, th === 0 ? 1.5 : 2.0, (zc, l, i) => {
    const c = i & 1 ? pal[1] : pal[0];
    m.box(c, 0, H / 2 - 0.02, zc, 2.3, H - 0.04, l - 0.04, 0, 0, 0, 0.06);
    m.box(shade(c, 0.86), 0, H - 0.03, zc, 2.36, 0.08, l + 0.02);                       // the top course sticks out a little
    for (const y of [0.5, 1.0]) m.box(shade(c, 0.8), 0, y, zc, 2.32, 0.035, l - 0.02);    // mortar lines
    if (th === 0) { m.sph(hash(i * 7) > 0.5 ? C.moss : C.moss2, (hash(i * 3) - 0.5) * 1.2, H + 0.01, zc, 0.5 + hash(i) * 0.3, 0.07, l * 0.4); if (hash(i * 11) > 0.4) m.rock(300 + i, pal[1], (hash(i * 5) > 0.5 ? 1 : -1) * 1.25, 0.12, zc + 0.3, 0.26, 0.2, 0.3); }
    if (th === 3) m.gbox(pal[2], 0, H + 0.005, zc, 2.2, 0.012, 0.06);
  });
  if (th === 0) { m.box(pal[1], 0, H * 0.5, 0.0, 2.2, H * 0.92, 0.04); for (let k = 0; k < 4; k++) m.cyl(5, C.moss2, -0.9 + k * 0.6, H - 0.25 - hash(k) * 0.4, 0.03, 0.02, 0.5 + hash(k * 3) * 0.5); }
  return m.done();
}
function buildRamp(th) {""")

rep("""    const g = makeModel(cached(key, () => v === 'plat' ? buildPlatform(rows * ROW) : v === 'ruin' ? buildRuinWall(rows * ROW) : buildBlock(th, mover, rows * ROW)), true, MAT.vcBlk);""",
"""    const g = makeModel(cached(key, () => v === 'plat' ? buildPlatform(rows * ROW) : v === 'ruin' ? buildRuinWall(rows * ROW) : v === 'step' ? buildStep(th, rows * ROW) : buildBlock(th, mover, rows * ROW)), true, MAT.vcBlk);""")

# ---------- obstacles and power-ups with a floor height ----------
rep("""function addObs(kind, lane, zc, th) {
  const d = OBK[kind];
  const o = { type: d.t, kind, lane, z1: zc - d.d / 2, z2: zc + d.d / 2, hw: d.hw, h0: d.h0 || 0, h1: d.h1, theme: th };
  o.obj = obsObj(kind);
  o.obj.position.set(laneX(lane), 0, zOf(zc));""",
"""function addObs(kind, lane, zc, th, base) {
  const d = OBK[kind];
  const o = { type: d.t, kind, lane, z1: zc - d.d / 2, z2: zc + d.d / 2, hw: d.hw, h0: d.h0 || 0, h1: d.h1, theme: th, base: base || 0 };
  o.obj = obsObj(kind);
  o.obj.position.set(laneX(lane), base || 0, zOf(zc));""")
rep("""function addPU(lane, z) {
  const type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula
  PUS.push({ lane, z, type, taken: false, obj: poolGet('pu:' + type, () => puModel(type)) });""",
"""function addPU(lane, z, y) {
  const type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula
  PUS.push({ lane, z, y: y || 0, type, taken: false, obj: poolGet('pu:' + type, () => puModel(type)) });""")
rep("    p.obj.position.set(laneX(p.lane), 0, zOf(p.z));", "    p.obj.position.set(laneX(p.lane), p.y || 0, zOf(p.z));")
rep("if (Math.abs(dz) < 1.0 && Math.abs(laneX(p.lane) - PL.x) < 1.1 && Math.abs(0.95 - pyc) < 1.8)", "if (Math.abs(dz) < 1.0 && Math.abs(laneX(p.lane) - PL.x) < 1.1 && Math.abs((p.y || 0) + 0.95 - pyc) < 1.8)")
rep("""  for (const o of OBS) if (!o.gone && o.lane === lane && z > o.z1 - 0.35 && z < o.z2 + 0.35 && ((o.type === 'block' && y < BLOCK_H) || (o.type === 'low' && y < o.h1 + 0.25) || (o.type === 'high' && y > o.h0 - 0.3 && y < o.h1 + 0.2))) return;""",
"""  for (const o of OBS) { const yb = y - (o.base || 0); if (!o.gone && o.lane === lane && z > o.z1 - 0.35 && z < o.z2 + 0.35 && ((o.type === 'block' && y < (o.h || BLOCK_H)) || (o.type === 'low' && yb > -0.3 && yb < o.h1 + 0.25) || (o.type === 'high' && yb > o.h0 - 0.3 && yb < o.h1 + 0.2))) return; }""")

# ---------- collisions: roof obstacles measure from their floor; the ledge grab ----------
rep("""    const pb = PL.y, pt = PL.y + (PL.roll > 0 ? ROLL_TOP : STAND_TOP);
    let hit = null;
    switch (o.type) {
      case 'block': case 'moving':
        if (pb >= o.h - 0.55) break;
        hit = o.z1 >= prevDist - 0.08 && lat < o.hw ? 'crash' : 'side';
        break;""",
"""    const ob = o.base || 0, pb = PL.y - ob, pt = PL.y - ob + (PL.roll > 0 ? ROLL_TOP : STAND_TOP);
    if (ob > 0 && pb < -0.55) continue;   // a roof obstacle seen from below the roof: the block itself is what stands there
    let hit = null;
    switch (o.type) {
      case 'block': case 'moving':
        if (pb >= o.h - 0.55) break;
        if (PL.air && !PL.springAir && pb >= o.h - MANTLE_H) { ledgeGrab(o); break; }
        hit = o.z1 >= prevDist - 0.08 && lat < o.hw ? 'crash' : 'side';
        break;""")
rep("""function burst(o) {""",
"""// ledge grab: the jump came up a little short of a roof, the wanderer catches the edge and climbs on (a short visual mantle)
function ledgeGrab(o) {
  const lift = o.h - PL.y;
  PL.y = o.h; PL.ground = o.h; PL.vy = 0; PL.air = false; PL.coy = 0; PL.flip = 0; PL.flipT = 0; PL.onRoof = o;
  PL.mantleT = 0.24; PL.mantleL = lift; PL.squash = Math.max(PL.squash, 0.25); jellyKick(1.2); sfx('land');
  for (let i = 0; i < 6; i++) addPart(PL.x + rnd(-0.4, 0.4), o.h + 0.03, dist + 0.3, rnd(-1, 1), rnd(0.5, 1.5), rnd(0.5, 2), 0.4, rnd(0.6, 0.85), rnd(0.05, 0.08), -3);
}
function burst(o) {""")
rep("""  const top = st.y + (st.roll ? ROLL_TOP : STAND_TOP);
  switch (o.type) {
    case 'low': return st.y + (PL.air ? 0.16 : 0) < o.h1;
    case 'high': return top > o.h0 && st.y < o.h1;""",
"""  const ob = o.base || 0, y = st.y - ob, top = y + (st.roll ? ROLL_TOP : STAND_TOP);
  if (ob > 0 && y < -0.55) return false;
  switch (o.type) {
    case 'low': return y + (PL.air ? 0.16 : 0) < o.h1;
    case 'high': return top > o.h0 && y < o.h1;""")

# ---------- patterns: step blocks (T, t with coins), roof obstacles (u low, n high), roof power-up (q) ----------
rep("""    let blk = -1, mov = -1, col = -1;""", """    let blk = -1, mov = -1, col = -1, stp = -1;""")
rep("""      if (blk >= 0 && ch !== 'B' && ch !== 'b') {""",
"""      if (stp >= 0 && ch !== 'T' && ch !== 't') {
        const nr = Math.max(1, Math.floor((z - stp) / ROW + 0.001)), len = nr * ROW;
        const o = { type: 'block', lane, z1: stp - 0.05, z2: stp + len, h: STEP_H, hw: 1.18, theme: th, nose: 0.05, step: true };
        o.obj = blockObj(th, false, nr, 'step'); o.obj.position.set(laneX(lane), 0, zOf(stp)); OBS.push(o); stp = -1;
      }
      if (blk >= 0 && !'Bbunq'.includes(ch)) {""")
rep("""        case 'B': case 'b': if (blk < 0) blk = z; if (ch === 'b') { addCoin(lane, z + RR * 0.25, BLOCK_H + 0.7); addCoin(lane, z + RR * 0.75, BLOCK_H + 0.7); } break;""",
"""        case 'B': case 'b': if (blk < 0) blk = z; if (ch === 'b') { addCoin(lane, z + RR * 0.25, BLOCK_H + 0.7); addCoin(lane, z + RR * 0.75, BLOCK_H + 0.7); } break;
        case 'u': case 'n': {   // roof obstacle: jump it (u) or roll under it (n); the Nebula keeps its roofs clear
          if (blk < 0) blk = z;
          if (th < 3) addObs(pick(ROOF_KINDS[ch === 'u' ? 'low' : 'high'][th]), lane, z + RR / 2, th, BLOCK_H);
          else { addCoin(lane, z + RR * 0.25, BLOCK_H + 0.7); addCoin(lane, z + RR * 0.75, BLOCK_H + 0.7); }
          break;
        }
        case 'q': if (blk < 0) blk = z; addPU(lane, z + RR / 2, BLOCK_H); break;
        case 'T': case 't': if (stp < 0) stp = z; if (ch === 't') { addCoin(lane, z + RR * 0.25, STEP_H + 0.7); addCoin(lane, z + RR * 0.75, STEP_H + 0.7); } break;""")

# yard patterns: near → far, 3 m rows scaled with speed. Ground runners always have a way through; roof runners get coins and
# lane hops; a gap of one row is a jump (or a ledge grab), a roof that ends drops you onto clear ground
rep("""  // v0.11: crate alley, crates among obstacles, bounce-mushroom chains""",
"""  // v3: yards (the high road)
  [0, '.c.', '.R.', '.r.', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.', '...', '...'],
  [0, 'c..', 'R..', 'r..', 'bB.', 'bB.', 'bb.', '.b.', '.b.', '.b.', '.b.', '...', '...'],
  [0, '.c.', '.c.', '.t.', '.t.', '.t.', '...', '.c.', '.c.'],
  [0, '..c', '..R', '..r', '..b', '..b', '..q', '..b', '..b', '...', '...'],
  [1, '.R.', '.r.', '.b.', '.b.', '.b.', '...', '.b.', '.b.', '.b.', '.b.', '...', '...'],
  [1, 'R..', 'r..', 'b..', 'bB.', 'bb.', '.b.', '.b.', '.u.', '.b.', '.b.', '...', '...'],
  [1, '.c.', '.t.', '.tb', '..b', '..b', '..b', '..b', '...', '...'],
  [1, '.c.', '.R.', '.r.', '.b.', '.u.', '.b.', '.b.', '.b.', '...', '...'],
  [1, 'c.c', 'R.R', 'r.r', 'b.b', 'b.b', 'bLb', 'b.b', 'q.b', '..b', '...', '...'],
  [1, '..c', '.t.', '.t.', 'bt.', 'b..', 'b..', 'b..', 'b..', '...', '...'],
  [2, '..R', '..r', '.Bb', '.bb', '.nb', '.b.', '.b.', '.b.', '.b.', '...', '...'],
  [2, 'R..', 'r..', 'b..', 'u..', 'bB.', 'bb.', '.n.', '.b.', '.b.', '.b.', '...', '...'],
  [2, '.R.', '.r.', '.b.', '...', '.b.', '.b.', '.u.', '.b.', '...', '.b.', '.b.', '...', '...'],
  [2, 'c.R', 'H.r', 'c.b', 'c.b', 'LBb', '.bb', '.b.', '.q.', '.b.', '.b.', '...', '...'],
  [3, 'R.R', 'r.r', 'b.b', 'u.b', 'b.n', 'bLb', 'b.b', '..b', '.Bb', '.b.', '.n.', '.b.', '...', '...'],
  [3, '.R.', '.r.', '.b.', '.u.', '.b.', '...', '.bB', '.bb', '..n', '..b', '..b', '...', '...'],
  [3, '.c.', '.t.', '.t.', 'Bb.', 'bb.', 'n..', 'b..', 'b.R', 'b.r', '..b', '..b', '..u', '..b', '...', '...'],
  // v0.11: crate alley, crates among obstacles, bounce-mushroom chains""")

# yards are picked often: half of the picks from the second tier on, a third in the first
rep("""function pickPattern(tier) { let t = tier; if (tier > 0 && Math.random() < 0.42) t = rndi(0, tier - 1); const l = PATS_BY_TIER[t]; return l[Math.floor(Math.random() * l.length)]; }""",
"""const YARD_BY_TIER = PATS_BY_TIER.map((l) => l.filter((r) => r.some((x) => /[bunqt]/.test(x))));
function pickPattern(tier) {
  let t = tier; if (tier > 0 && Math.random() < 0.42) t = rndi(0, tier - 1);
  const y = YARD_BY_TIER[t], l = y.length && Math.random() < (tier === 0 ? 0.25 : 0.35) ? y : PATS_BY_TIER[t];
  return l[Math.floor(Math.random() * l.length)];
}""")

# ---------- mantle pose (visual only) ----------
rep("""  if (!menu && !PL.dead) { PL.turn = lerp(PL.turn, clamp(PL.lean * 0.03, -0.35, 0.35), damp(12, dt)); bodyY = -PL.turn * 0.8; }
  // ---- the ground roll""",
"""  if (!menu && !PL.dead) { PL.turn = lerp(PL.turn, clamp(PL.lean * 0.03, -0.35, 0.35), damp(12, dt)); bodyY = -PL.turn * 0.8; }
  if (PL.mantleT > 0 && !PL.dead && !menu) {   // ledge grab: hands on the edge, one knee up, the body comes up from below
    PL.mantleT = Math.max(0, PL.mantleT - dt); const k = smooth(PL.mantleT / 0.24), T = (x, y) => lerp(x, y, k);
    sL = T(sL, 2.5); sR = T(sR, 2.3); sLz = T(sLz, 0.2); sRz = T(sRz, -0.2); eL = T(eL, 0.5); eR = T(eR, 0.6); hL = T(hL, 1.5); kL = T(kL, -2.0); hR = T(hR, -0.2); kR = T(kR, -0.4);
    torsoX = T(torsoX, -0.55); neckX = T(neckX, -0.25); Rg.root.position.y -= Math.min(1.1, PL.mantleL || 0.6) * k; flare = T(flare, 0.25);
  }
  // ---- the ground roll""")
rep("hopTz: null, roofT: '' });", "hopTz: null, roofT: '', mantleT: 0, mantleL: 0 });")

open(p, 'w').write(s)
print('p13 ok')

# ---------- yard generator: long connected roof runs (the "high road") ----------
s = open(p).read()
rep("""function spawnAll() {""",
r"""/* v3 · yard sections: a spine of block trains that hands the roof runner from lane to lane (overlaps of 2-3 rows to hop, or a
   one-row gap to jump), ramps (or step blocks) at the fronts, coins along the roofs, roof obstacles and power-ups; the ground keeps a
   route at every row and its own obstacles; wherever a roof ends the runner who drops off lands on clear ground. Each yard is
   checked before it is used (ground route BFS, roof drop zones) and regenerated if it fails */
function yardCheck(g) {
  const n = g.length, cl = (r, l) => (r >= 0 && r < n ? g[r][l] : '.'), BL = 'Bbunq', ST = 'Tt', OB = 'LHSKP';
  // from EVERY lane at the first row a runner must have a way out: run on the ground to the end, or get onto a ramp (at its first
  // row, from beside it too) or a step block (a jump); a ramp's second row cannot be entered from the side
  const free = (c) => !BL.includes(c) && !ST.includes(c) && c !== 'R' && c !== 'r';
  for (let l0 = 0; l0 < 3; l0++) {
    let cur = new Set([l0]), out = false;   // the row before the pattern is clear road
    for (let r = 0; r <= n && cur.size && !out; r++) {
      const nx = new Set();
      for (const l of cur) for (const l2 of [l - 1, l, l + 1]) {
        if (l2 < 0 || l2 > 2) continue; const c = cl(r, l2);
        if (c === 'R' || ST.includes(c)) { out = true; break; }
        if (free(c) && (l2 === l || free(cl(r - 1, l2)) || cl(r - 1, l2) === 'R')) nx.add(l2);
      }
      cur = nx; if (r === n && cur.size) out = true;
    }
    if (!out) return false;
  }
  for (let l = 0; l < 3; l++) for (let r = 0; r < n; r++) if (BL.includes(cl(r, l)) && !BL.includes(cl(r + 1, l))) {
    for (let k = 0; k < 4; k++) { const c = cl(r + 1 + k, l), p = cl(r + k, l); if (OB.includes(c)) return false; if ((BL.includes(c) || ST.includes(c)) && !(BL.includes(p) || ST.includes(p)) && k !== 1) return false; }
  }
  return true;
}
function genYard(tier, nRows) {
  for (let at = 0; at < 40; at++) {
    const g = Array.from({ length: nRows }, () => ['.', '.', '.']), trains = [];
    let lane = rndi(0, 2), r0 = 2, r1 = 2 + rndi(6, 10);
    g[0][lane] = 'R'; g[1][lane] = 'r';
    while (true) {
      r1 = Math.min(r1, nRows - 4); trains.push({ lane, r0, r1 });
      if (r1 >= nRows - 4 - 5) break;
      if (tier >= 1 && Math.random() < 0.22) { r0 = r1 + 1; r1 = r0 + rndi(5, 9); }   // a one-row gap: jump it (or grab the far edge)
      else {   // hop to the next lane: the new train starts beside the old one
        const nl = lane === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1, n0 = Math.max(r0 + 3, r1 - rndi(2, 3));
        if (n0 >= 2 && g[n0 - 1][nl] === '.' && g[n0 - 2][nl] === '.') {   // every train you could run into from the ground has a way up at its front
          if (tier >= 2 && Math.random() < 0.35) { g[n0 - 2][nl] = 't'; g[n0 - 1][nl] = 't'; } else { g[n0 - 2][nl] = 'R'; g[n0 - 1][nl] = 'r'; }
        }
        lane = nl; r0 = n0; r1 = n0 + rndi(6, 11);
      }
    }
    for (const t of trains) for (let i = t.r0; i < t.r1; i++) g[i][t.lane] = 'b';
    // roof dressing: obstacles to jump or roll under (never on a train's first two rows, its last row or where a hop lands), power-ups
    for (const t of trains) for (let i = t.r0 + 2; i < t.r1 - 1; i++) {
      const side = (l) => l >= 0 && l < 3 && 'Bbunq'.includes(g[i][l]);
      if (side(t.lane - 1) || side(t.lane + 1)) continue;
      const u = Math.random();
      if (tier >= 1 && u < 0.11) { g[i][t.lane] = Math.random() < 0.55 ? 'u' : 'n'; i += 3; }
      else if (u < 0.13) g[i][t.lane] = 'q';
    }
    // ground: obstacles and coins in the free lanes, never in a drop zone, never closing the last free lane of a row
    for (let i = 2; i < nRows - 1; i += rndi(3, 5)) {
      const free = [0, 1, 2].filter((l) => g[i][l] === '.' && g[i - 1][l] === '.' && (i + 1 >= nRows || g[i + 1][l] === '.'));
      if (free.length < 2) continue;
      const l = free[rndi(0, free.length - 1)], u = Math.random();
      g[i][l] = tier === 0 ? (u < 0.5 ? 'c' : u < 0.8 ? 'L' : 'S') : u < 0.4 ? 'L' : u < 0.7 ? 'H' : u < 0.85 ? 'S' : 'c';
    }
    const rows = g.map((x) => x.join(''));
    if (yardCheck(rows)) return rows;
  }
  return null;
}
function spawnAll() {""")
rep("""    if (cp) [rows, mirror] = cp;
    else for (let t = 0; t < 12; t++) {""",
"""    if (cp) [rows, mirror] = cp;
    else if (Math.random() < (tier === 0 ? 0.14 : 0.22) && (nb - 40 - z0) / (ROW * rowScale()) > 28 && !(SP.lastYard > z0 - 60)) {
      const y = genYard(tier, Math.min(rndi(30, 52), Math.floor((nb - 40 - z0) / (ROW * rowScale()))));
      if (y && !conflicts(y, z0, false)) { rows = y; SP.lastYard = z0 + y.length * ROW * rowScale(); }
    }
    if (!rows) for (let t = 0; t < 12; t++) {""")
rep("SP.colZ = -1; SP.colOk = false;", "SP.colZ = -1; SP.colOk = false; SP.lastYard = -1e9;")
open(p, 'w').write(s)
print('p13b ok')
# the camera climbs with the runner (faster and higher than before, so a roof never hides the hero)
s = open(p).read()
rep("camLift = lerp(camLift, hasPU('jetpack') ? PL.y * 0.88 : PL.ground * 0.6, damp(3, dt));",
    "camLift = lerp(camLift, hasPU('jetpack') ? PL.y * 0.88 : Math.max(PL.ground, PL.y * 0.7) * 0.78, damp(PL.ground > camLift ? 5 : 3.5, dt));")
open(p, 'w').write(s)
print('p13c ok')
# first-encounter hints for the high road: step blocks and ramps
s = open(p).read()
rep("""    const key = o.kind === 'pendulum' || o.kind === 'lasergate' || o.kind === 'laserbar' ? 'roll' : o.kind === 'spiketrap' || o.kind === 'spikelog' || o.kind === 'rollog' ? 'jump' : o.kind === 'shifter' ? 'watch' : '';
    if (!key || Math.abs(laneX(o.lane) - PL.x) > 1.4) continue;
    o.hinted = true; const n = HINTS.seen[o.kind] || 0; if (n >= 2) continue; HINTS.seen[o.kind] = n + 1;
    floatText(key === 'roll' ? '↓ ALTINDAN KAY' : key === 'jump' ? '↑ ÜSTÜNDEN ATLA' : '← KAYAN BARİYER →', W / 2, H * 0.3, 0.9, 1.1);""",
"""    const key = o.step ? 'step' : o.type === 'ramp' ? 'ramp' : o.kind === 'pendulum' || o.kind === 'lasergate' || o.kind === 'laserbar' ? 'roll' : o.kind === 'spiketrap' || o.kind === 'spikelog' || o.kind === 'rollog' ? 'jump' : o.kind === 'shifter' ? 'watch' : '';
    if (!key || Math.abs(laneX(o.lane) - PL.x) > 1.4 || (key === 'ramp' && PL.y > 1)) continue;
    const hk = o.kind || key; o.hinted = true; const n = HINTS.seen[hk] || 0; if (n >= 2) continue; HINTS.seen[hk] = n + 1;
    floatText(key === 'roll' ? '↓ ALTINDAN KAY' : key === 'jump' ? '↑ ÜSTÜNDEN ATLA' : key === 'step' ? '↑ ÜSTÜNE ZIPLA' : key === 'ramp' ? '↑ RAMPADAN ÇATIYA ÇIK' : '← KAYAN BARİYER →', W / 2, H * 0.3, 0.9, 1.1);""")
open(p, 'w').write(s)
print('p13d ok')
