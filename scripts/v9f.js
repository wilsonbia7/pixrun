/* ===== V9-F · PARA DÜZENİ: coins the player can actually take =====
   addCoin only looked at the obstacles placed before the coin, so a pattern's coin row ran straight up to the next row's barrier,
   into the nose of a train or under the flight of a jump: from ~2.5 km on (24-30 m/s) a jump is 17-20 m long, so the ground coins
   just behind a barrier could only be taken by slamming down from the air. A tidy pass now runs after the spawner, on each coin once
   the course 45 m beyond it is placed (still ~100 m ahead of the player, so nothing moves in sight):
   - a jump obstacle (low, small but a crate, pit) with running-height coins of its lane inside its natural jump: those coins (and an
     arc already there) give way to one clean arc that follows the jump at the speed the player will have there, centred on the
     obstacle, so the line says "jump here" and an ordinary jump takes every coin;
   - a train, a train coming the other way (where it will be when the player gets there), a wall: running-height coins from a
     reaction distance (0.25 s + 0.5 m) before its front to its end go, so the line ends while there is still time to change lane;
   - a coin left inside an obstacle goes.
   Obstacles that move in collision space (rolling logs, lane shifters) and crates (a roll breaks them) keep their coins as they are;
   coins placed near the player at run time (dash, flights, creature drops) are not touched.
   ASSET SLOT (coins): coinTidy() ===== */
const COIN_TP = JUMP_V / GRAV, COIN_PEAK = (JUMP_V * JUMP_V) / (2 * GRAV);
const coinMover = (o) => o.kind === 'spikelog' || o.kind === 'rollog' || o.kind === 'shifter' || !!o.sh;
const coinCrate = (o) => o.kind === 'crate' || o.kind === 'corecrate';
const coinJumpOb = (o) => (o.type === 'low' || o.type === 'pit' || (o.type === 'small' && !coinCrate(o))) && !coinMover(o);
const coinRunH = (y, base) => { const yb = y - base; return yb > 0.3 && yb < 0.95; };   // a coin at running height on that floor
function coinInside(lane, z, y) {
  for (const o of OBS) {
    if (o.gone || o.lane !== lane || z < o.z1 - 0.35 || z > o.z2 + 0.35 || o.type === 'moving' || o.type === 'deco' || o.type === 'pad' || coinCrate(o) || coinMover(o)) continue;
    const yb = y - (o.base || 0);
    if (o.type === 'block' && y < (o.h || BLOCK_H) && y > (o.base || 0)) return true;
    if (o.type === 'wall' && yb < o.h1) return true;
    if ((o.type === 'low' || o.type === 'small') && yb > -0.3 && yb < o.h1 + 0.25) return true;
    if (o.type === 'high' && yb > o.h0 - 0.35 && yb < o.h1 + 0.2) return true;
    if (o.type === 'ramp' && z > o.z1 && z < o.z2 && y < o.h * clamp((z - o.z1) / (o.z2 - o.z1), 0, 1) + 0.3) return true;
  }
  return false;
}
const coinNear = (lane, z, y) => COINS.some((c) => !c.taken && c.lane === lane && Math.abs(c.z - z) < 0.95 && Math.abs(c.y - y) < 0.7);
function coinTidy() {
  const lim = SP.cursor - 45, v0 = Math.max(10, speed || 14);
  const fresh = [];
  for (const c of COINS) {
    if (c.td || c.taken || c.mag > 0 || c.z > lim) continue;
    c.td = true;
    if (c.z - dist > 40) fresh.push(c);   // placed by the spawner, far ahead
  }
  if (!fresh.length) return;
  const zA = fresh.reduce((m, c) => Math.min(m, c.z), 1e9) - 25, zB = fresh.reduce((m, c) => Math.max(m, c.z), -1e9) + 25;
  const near = OBS.filter((o) => !o.gone && o.z2 > zA && o.z1 < zB);
  const drop = new Set();
  // trains, oncoming trains and walls: the line has to end in time to change lane
  const front = (lane, z, y) => {
    const v = Math.max(v0, speedFor(z) * 0.9);
    for (const o of near) {
      if (o.lane !== lane || coinMover(o)) continue;
      let a = o.z1, b = o.z2, F = 0.25 * v + 0.5;
      if (o.type === 'moving') { const T = Math.max(0, z - dist) / v; a -= (o.v || 0) * T; b -= (o.v || 0) * T; F = 0.25 * (v + (o.v || 0)) + 0.5; }
      else if (o.type === 'block') { if (y >= (o.h || BLOCK_H) - 0.55 || (o.base || 0) > 0) continue; }
      else if (o.type === 'wall') { if (y - (o.base || 0) >= o.h1) continue; }
      else continue;
      if (z > a - F && z < b + 0.3) return true;
    }
    return false;
  };
  for (const c of fresh) if (front(c.lane, c.z, c.y)) drop.add(c);
  // jumps: running-height coins inside the jump give way to one arc on the jump itself
  const arcs = [];
  for (const o of near.filter(coinJumpOb).sort((p, q) => p.z1 - q.z1)) {
    const base = o.base || 0, zc = (o.z1 + o.z2) / 2, v = Math.max(v0, speedFor(zc) * 0.9), half = Math.max(v * COIN_TP, (o.z2 - o.z1) / 2 + 1);
    const inJump = (c) => c.lane === o.lane && c.z > zc - half - 0.6 && c.z < zc + half + 0.6;
    if (!fresh.some((c) => !drop.has(c) && inJump(c) && coinRunH(c.y, base))) continue;
    for (const c of fresh) if (inJump(c) && c.y - base < COIN_PEAK + 1.2 && c.y - base > 0.3) drop.add(c);
    arcs.push({ lane: o.lane, base, zc, half });
  }
  for (const c of fresh) if (!drop.has(c) && coinInside(c.lane, c.z, c.y)) drop.add(c);
  if (drop.size) for (let i = COINS.length - 1; i >= 0; i--) if (drop.has(COINS[i])) COINS.splice(i, 1);
  for (const A of arcs) {
    const n = Math.max(4, Math.round((2 * A.half) / 1.5)), st = (2 * A.half) / n;
    for (let j = 1; j < n; j++) {
      const z = A.zc - A.half + j * st, u = (z - A.zc) / A.half, y = A.base + 0.7 + COIN_PEAK * (1 - u * u);
      if (coinInside(A.lane, z, y) || front(A.lane, z, y) || coinNear(A.lane, z, y)) continue;
      COINS.push({ lane: A.lane, z, y, taken: false, mag: 0, mx: 0, my: 0, mz: 0, x: 0, yy: 0, td: true });
    }
  }
}
function spawnAll() { spawnAll__v9f(); coinTidy(); }
