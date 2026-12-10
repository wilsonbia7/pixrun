/* ===== v0.11 · breakable crates, bounce-mushroom chains and launch juice
   Crate ('K' in patterns, and among every world's small kinds): slide into it, fast-fall onto it or dash through it and it bursts
   into coins; running into it upright still breaks it, but you stumble. Bounce chain ('P'): each blue mushroom hops you onto the
   next one (the arc homes onto the mushroom whatever the speed) and the last hop lands on the empty end of the stretch; steer
   between lanes in the air, follow the coins. Fast-fall cancels the hop.
   ASSET SLOT (crate): NEW_OB.crate · (bounce mushroom): NEW_OB.bounceshroom */
Object.assign(OBK, { crate: { t: 'small', h1: 0.85, d: 0.9, hw: 0.55 }, bounceshroom: { t: 'pad', h1: 0, d: 1.5, hw: 1.0 } });
OB_GEO_S.crate = [1, 1, 1];
OB_KINDS.small[0].push('crate', 'crate'); OB_KINDS.small[1].push('crate'); OB_KINDS.small[2].push('crate');
NEW_OB.crate = () => {
  const m = new MB();
  crate(m, 0, 0, 0.85, 0, 0xc08850, 0x7a4a2e);
  m.glow(G.cyl12, 0xffd23a, 0, 0.43, 0.455, 0.17, 0.02, 0.17, PI / 2, 0, 0).glow(G.cyl12, 0xfff0a0, 0, 0.43, 0.468, 0.08, 0.01, 0.08, PI / 2, 0, 0);
  return m.done();
};
NEW_OB.bounceshroom = () => {
  const m = new MB();
  m.tcyl(8, C.stem, 0, 0.15, 0, 0.3, 0.3); m.geo(G.hemi, 0x2fc8ff, 0, 0.26, 0, 0.85, 0.32, 0.75, 0, 0, 0, 0, true);
  for (let k = 0; k < 7; k++) { const a = k * 0.9; m.sph(0xf0fcff, Math.cos(a) * 0.45, 0.48, Math.sin(a) * 0.38, 0.09, 0.04, 0.09); }
  m.glow(G.ring, 0xffd23a, 0, 0.28, 0, 0.8, 0.8, 0.7, PI / 2, 0, 0).gsph(0xfff0a0, 0, 0.6, 0, 0.07);
  return m.done();
};
let hitStop = 0;
function crateBreak(o, reward) {
  o.gone = true; o.hitOnce = true;
  const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2;
  for (let i = 0; i < 14; i++) addPart(x + rnd(-0.35, 0.35), rnd(0.15, 0.8), wz, rnd(-3.5, 3.5), rnd(2.5, 6.5), rnd(1, 6), rnd(0.5, 0.9), pick([0xc08850, 0x7a4a2e, 0xd8a83a, 0xa06a3a]), rnd(0.08, 0.17), -16);
  if (o.obj) { poolPut(o.obj); o.obj = null; }
  sfx('crate'); addShake(reward ? 2.5 : 1.5);
  if (!reward) return;
  hitStop = 0.05;
  for (let i = 0; i < 6; i++) COINS.push({ lane: o.lane, z: wz, y: 0.6, taken: false, mag: 0.001 + i * 0.05, mx: x + rnd(-0.9, 0.9), my: rnd(0.8, 2.4), mz: wz + rnd(0.2, 1.6), x, yy: 0.6 });
  sparks(x, 0.6, wz, 16, [0xffd23a, 0xffe98a, 0xffffff], 4.5, 0.5, 0.09, 2);
  score += 30 * mult(); floatText('SANDIK!', W / 2, H * 0.4, 1.1, 0.8);
}
// link the blue mushrooms of one pattern: each hops to the next, the last one to the end of the stretch; coins trace each hop
function linkChain(pads, endZ) {
  pads.sort((a, b) => a.z1 - b.z1);
  pads.forEach((o, i) => {
    const nx = pads[i + 1], za = (o.z1 + o.z2) / 2, zb = nx ? (nx.z1 + nx.z2) / 2 : endZ, lb = nx ? nx.lane : o.lane;
    o.tz = zb; o.ci = i + 1;
    const T = (zb - za) / speedFor(za), vy = 0.5 * GRAV * T;
    for (let j = 1; j <= 5; j++) { const t = (T * j) / 6; addCoin(j <= 2 ? o.lane : lb, za + (zb - za) * (j / 6), 0.9 + vy * t - 0.5 * GRAV * t * t); }
  });
}
function bounceHop(o) {
  const x = laneX(o.lane), v = Math.max(8, speed * (PL.slow > 0 ? 0.8 : 1) * dashMul()), T = Math.max(0.3, (o.tz - dist) / v);
  PL.vy = 0.5 * GRAV * T; PL.air = true; PL.roll = 0; PL.flip = 0; PL.springAir = true; PL.hopTz = o.tz; PL.stretch = 1; camKick = Math.max(camKick, 0.35);
  sparks(x, 0.4, dist + 0.5, 14, [0x9ff6ff, 0xffd23a, 0xffffff], 4, 0.5, 0.08, 2.5); sfx('boing'); addShake(1.5);
  if (o.ci > 1) { score += 15 * o.ci * mult(); floatText('ZİNCİR x' + o.ci, W / 2, H * 0.36, 1 + o.ci * 0.08, 0.8); }
}

