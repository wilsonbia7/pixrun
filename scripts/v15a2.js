/* ===== V15-A2 · HALAT YOLU + BURGU MAĞARA
   HALAT YOLU (the sky path): a little after every world's border gallery three ropes of that world (a vine in the forest, hanging moss in the
   swamp, an iron chain in the clock ruins and on the ash mountain, a thread of light in the crystal core, spider silk in Erlik's realm, a
   frosted rope on the glacier, a caravan rope hung with cloth in the desert) rise from stakes beside the road, one over each lane, and run
   on high above it. The hero takes the rope of his lane with both hands and is carried along hanging from it; a swipe swings him to the
   next rope. Gold hangs under the ropes; the road below keeps its usual patterns. Then the ropes come down again and he lets go.
   (The flight itself is the doves' flight, so the hitboxes, the coins and the bot are the same as theirs.)
   BURGU MAĞARA (a 360° road on the open track): in some caves (V15-A) the whole cave turns a full turn round the runner, now and then two
   turns. Visual only (the same vertex twist as the realm's corkscrew, with radii wide enough to take the whole cave), with only gold in
   the turn. ASSET SLOT (rope): ROPE_LOOK, ropeSeg(th, kind), ropeStake(th); (cave twist): CTW. ===== */
const ROPE_DUR = 7.5, ROPE_Y = 12.2, ROPE_Y0 = 2.5;
const ROPE = { ph: 'off', zG: 0, z1: 0, zE: 0, U: 20, th: 0, t: 0, w: -1, R: null, sw: 0, px: 0 };
const ROPE_NAME = ['SARMAŞIK YOLU', 'SAZ HALATI', 'ZİNCİR YOLU', 'IŞIK İPİ', 'KARA ZİNCİR', 'AĞ YOLU', 'BUZ HALATI', 'KERVAN HALATI'];
// rope colour, the decoration along it, the stakes' material
const ROPE_LOOK = [
  { c: 0x4e5a2a, c2: 0x3a4420, dec: 'leaf', dc: 0x5e8a34, dc2: 0x7aa844 },
  { c: 0x55603a, c2: 0x3c4428, dec: 'moss', dc: 0x6a7a3a, dc2: 0x8a9a4a },
  { c: 0x5c5c66, c2: 0x44444c, dec: 'link', dc: 0x8a6a2a, dc2: 0xb08a3a },
  { c: 0x8a6aff, c2: 0x6a4ad0, dec: 'glow', dc: 0xc0a8ff, dc2: 0x9e86ff },
  { c: 0x3a3634, c2: 0x2a2624, dec: 'ember', dc: 0xff7a2a, dc2: 0xffb040 },
  { c: 0xd8d6cc, c2: 0xb8b6ac, dec: 'web', dc: 0xe8e6dc, dc2: 0xc8c6bc },
  { c: 0x8a7458, c2: 0x6a5840, dec: 'ice', dc: 0xdcecf6, dc2: 0xb8d8ec },
  { c: 0xa48454, c2: 0x84683e, dec: 'cloth', dc: 0xb8402c, dc2: 0x2a9a90 }
];
const ropeYAt = (z) => {   // the ropes' height over the road at world z
  const R = ROPE; if (R.ph === 'off') return ROPE_Y;
  if (z < R.zG + 18) return lerp(ROPE_Y0, ROPE_Y, smooth(clamp((z - (R.zG - 6)) / 24, 0, 1)));
  if (z > R.zE) return lerp(ROPE_Y, ROPE_Y0, smooth(clamp((z - R.zE) / 24, 0, 1)));
  return ROPE_Y;
};
// one 24 m piece of the three ropes: kind 0 rising (local +12 low → -12 high), 1 level, 2 coming down
function ropeSeg(th, kind) {
  const m = new MB(), L = ROPE_LOOK[th] || ROPE_LOOK[0], r = mulberry32(400 + th * 7 + kind);
  const yOf = (lz) => { const u = (12 - lz) / 24; return kind === 0 ? lerp(ROPE_Y0, ROPE_Y, smooth(u)) : kind === 2 ? lerp(ROPE_Y, ROPE_Y0, smooth(u)) : ROPE_Y; };
  for (const x of [-LANE, 0, LANE]) {
    for (let z = 12; z > -12; z -= 1.5) {
      const za = z, zb = z - 1.5, ya = yOf(za), yb = yOf(zb), a = Math.atan2(ya - yb, 1.5);
      if (L.dec === 'link') { m.box(((z * 2) | 0) & 1 ? L.c : L.c2, x, (ya + yb) / 2, (za + zb) / 2, ((z * 2) | 0) & 1 ? 0.05 : 0.16, ((z * 2) | 0) & 1 ? 0.16 : 0.05, 1.6, a, 0, 0); continue; }
      if (L.dec === 'glow') { m.gbox(L.c, x, (ya + yb) / 2, (za + zb) / 2, 0.07, 0.07, 1.55, a, 0, 0); continue; }
      m.cyl(5, ((z * 2) | 0) & 1 ? L.c : L.c2, x, (ya + yb) / 2, (za + zb) / 2, 0.075, 1.56, PI / 2 - a, 0, 0);
    }
    // the world's decoration along the rope
    for (let z = 11; z > -12; z -= 2.2 + r() * 1.2) {
      const y = yOf(z) - 0.08, j = r();
      if (L.dec === 'leaf') { m.box(j < 0.5 ? L.dc : L.dc2, x + (r() - 0.5) * 0.3, y - 0.12, z, 0.34, 0.04, 0.2, 0.3, r() * 3, 0.4); if (j < 0.35) m.cyl(5, L.c2, x, y - 0.5, z, 0.025, 0.8); }
      else if (L.dec === 'moss') { const l = 0.4 + r() * 0.9; m.box(j < 0.5 ? L.dc : L.dc2, x, y - l / 2, z, 0.12, l, 0.08); }
      else if (L.dec === 'link') { if (j < 0.3) m.box(L.dc, x, y, z, 0.22, 0.22, 0.12); }
      else if (L.dec === 'glow') { m.gsph(j < 0.5 ? L.dc : L.dc2, x, y + 0.08, z, 0.09); }
      else if (L.dec === 'ember') { m.gbox(j < 0.5 ? L.dc : L.dc2, x, y + 0.06, z, 0.09, 0.09, 0.35); }
      else if (L.dec === 'web') { if (x < LANE && j < 0.55) { const yb = yOf(z - 0.6); m.box(L.dc2, x + LANE / 2, (y + yb) / 2 - 0.35, z - 0.3, LANE, 0.025, 0.025, 0, 0, (r() - 0.5) * 0.5); m.box(L.dc, x + LANE * 0.3, y - 0.2, z, 0.025, 0.5, 0.025, 0, 0, 0.6); } }
      else if (L.dec === 'ice') { m.cone(6, j < 0.5 ? L.dc : L.dc2, x, y - 0.25, z, 0.06, 0.4 + r() * 0.4, PI, 0, 0); }
      else if (L.dec === 'cloth') { m.box(j < 0.33 ? L.dc : j < 0.66 ? L.dc2 : 0xd8a040, x, y - 0.32, z, 0.03, 0.5, 0.34, 0, 0, (r() - 0.5) * 0.3); }
    }
  }
  return m.done();
}
// where the ropes are tied: a carved post beside each lane rope, tall posts at the road's edges with a crossbar the ropes run over
function ropeStake(th) {
  const m = new MB(), [st, st2, acc] = TUN_STYLE[th] || TUN_STYLE[0], L = ROPE_LOOK[th] || ROPE_LOOK[0];
  for (const x of [-LANE, 0, LANE]) { m.box(st2, x, 0.35, 0, 0.5, 0.7, 0.5).box(st, x, 1.2, 0, 0.32, 2.6, 0.32).box(st2, x, 2.5, 0, 0.44, 0.18, 0.44); m.gbox(acc, x, 1.7, 0.17, 0.12, 0.3, 0.02); m.cyl(6, L.c, x, ROPE_Y0, -0.1, 0.13, 0.3, PI / 2, 0, 0); }
  for (const s of [-1, 1]) { m.box(st, s * (ROAD_HALF + 0.8), 2.2, 0, 0.6, 4.4, 0.6).box(st2, s * (ROAD_HALF + 0.8), 4.5, 0, 0.8, 0.3, 0.8); m.glow(G.cone8, acc, s * (ROAD_HALF + 0.8), 4.95, 0, 0.16, 0.5, 0.16); }
  return m.done();
}
// the grip: a small wheel on the rope and a strap down to his hands
function ropeGrip() {
  const g = new THREE.Group();
  const wheel = makeModel(cached('ropeWheel', () => { const m = new MB(); m.geo(G.cyl12, 0x5a4a3a, 0, 0, 0, 0.2, 0.12, 0.2, 0, 0, PI / 2).box(0x8a8a92, 0, -0.18, 0, 0.06, 0.32, 0.24).box(0x3a2e24, 0, -0.36, 0, 0.5, 0.08, 0.08); return m.done(); }), false);
  const strap = makeModel(cached('ropeStrap', () => { const m = new MB(); m.box(0x6a4a2a, 0, -0.5, 0, 0.06, 1, 0.06); return m.done(); }), false);
  g.add(wheel); g.add(strap); g.userData.wheel = wheel; g.userData.strap = strap; g.visible = false; noCull(g); scene.add(g); return g;
}
PU_ICONS.rope = ['............', '5555555555..', '.0.0.0.0.0..', '.....55.....', '....5005....', '....5005....', '...5.55.5...', '..5..55..5..', '.....55.....', '....5..5....', '...5....5...', '............'];
PU_MAP.rope = { 5: 8, 0: 9 };
function ropePlan(z0, nb) {
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (w < 1 || ROPE.w >= w || ROPE.ph !== 'off' || off < 40 || off > 140) return false;
  if (CR.on || TG.on || BIO.on || ANKA.ph !== 'off' || HORSE.ph !== 'off' || REALM.ph !== 'off') return false;
  const U = Math.max(15, speed || 14), zG = z0 + 2.4 * U, z1 = zG + ROPE_DUR * U;
  if (z1 + 80 > nb - 400) return false;
  const th = themeAt(zG), n = Math.max(1, Math.ceil((z1 - 6 - (zG + 18)) / 24)), zE = zG + 18 + n * 24;
  for (let z = z0 + 6; z < zG - 3; z += 1.6) addCoin(0, z, 0.7 + Math.max(0, (z - (zG - 24)) / 24) * 1.2);   // a trail that rises to the rope
  Object.assign(ROPE, { ph: 'wait', zG, z1, zE, U, th, t: 0, w, sw: 0 });
  // the ropes: the stakes, the rising piece, the level pieces, the piece coming down and the far stakes
  const P = (z, key, mk) => GATES.push({ z, rope: true, obj: poolGet(key, () => makeModel(cached(key, mk))) });
  P(zG - 6, 'ropeStake:' + th, () => ropeStake(th));
  P(zG + 6, 'rope:' + th + ':0', () => ropeSeg(th, 0));
  for (let i = 0; i < n; i++) P(zG + 30 + i * 24, 'rope:' + th + ':1', () => ropeSeg(th, 1));
  P(zE + 12, 'rope:' + th + ':2', () => ropeSeg(th, 2));
  P(zE + 24, 'ropeStake:' + th, () => ropeStake(th));
  SP.cursor = zG + 10;   // the ground below keeps its usual patterns
  return true;
}
function ropeZone(z) { return ROPE.ph !== 'off' && z > ROPE.zG - 4 && z < ROPE.z1 + 6; }
function ropeTick(dt) {
  const R = ROPE; if (R.ph === 'off') return;
  R.t += dt;
  if (R.ph === 'wait' && dist >= R.zG - 2.2 * R.U) { R.ph = 'near'; bigText(ROPE_NAME[R.th] || 'HALAT YOLU', 1.5); }
  if ((R.ph === 'wait' || R.ph === 'near') && dist >= R.zG) {
    if (PL.dead) { R.ph = 'off'; return; }
    R.ph = 'carry'; R.t = 0;
    PU_DUR.jetpack = Math.max(1, (R.zE + 6 - dist) / Math.max(1, speed || R.U)); ACTIVE.jetpack = PU_DUR.jetpack + 5;
    if (!SPR.puIcon.rope) { SPR.puIcon.rope = hudIcon('rope'); SPR.puIcon.dove = SPR.puIcon.dove || SPR.puIcon.jetpack; }
    SPR.puIcon.jetpack = SPR.puIcon.rope;
    PL.roll = 0; PL.vy = 0; PL.rollQ = false; PL.flip = 0; PL.sideT = -1;
    ankaCoins(dist + 16, R.zE - 6);
    sfx('whoosh'); buzz([20, 30]); bigText('TUTUN!', 1.0);
  }
  if (R.ph === 'carry' && !PL.dead && hasPU('jetpack')) ACTIVE.jetpack = Math.max(0.001, (R.zE + 6 - dist) / Math.max(1, speed || R.U));   // the flight lasts as long as the ropes
  if (R.ph === 'carry' && (!hasPU('jetpack') || PL.dead)) {
    R.ph = 'out'; R.t = 0; SPR.puIcon.jetpack = SPR.puIcon.dove || SPR.puIcon.jetpack; applyUpgrades();
    if (!PL.dead) { const pts = 1000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.3); bigText('SAĞLAM İNİŞ', 1.2); }
  }
  if (R.ph === 'out' && dist > R.zE + 40) R.ph = 'off';
}
// his pose on the rope: both hands up on the grip, legs swinging, the body leaning into a swing across
function ropeHang() {
  const s = Math.sin(time * 3.1), sw = ROPE.sw;
  return { hL: 0.3 + s * 0.22, hR: 0.15 - s * 0.22, kL: -0.45 - Math.max(0, s) * 0.3, kR: -0.3 - Math.max(0, -s) * 0.3, sL: 2.95, sR: 2.95, eL: 0.12, eR: 0.12, sLz: 0.2, sRz: -0.2,
    torsoX: 0.04, torsoY: 0, torsoZ: -sw * 0.35, bodyX: 0, neckX: 0.18, neckY: 0, wind: -0.6, flare: 0.4 + s * 0.05, flut: 0.09, lanT: 0.2 };
}
function flyPose(dt) { const o = flyPose__v15a2(dt); return ROPE.ph === 'carry' ? Object.assign(o, ropeHang()) : o; }
const _rpA = new THREE.Vector3(), _rpB = new THREE.Vector3(), _rpC = new THREE.Vector3();
function dovesStep(dt) {
  const on = ROPE.ph === 'carry' && !PL.dead && STATE !== 'menu';
  if (on && DOVES.g) { for (const d of DOVES.g) d.visible = false; DOVES.ph = 'off'; ankaDraw(dt); horseDraw(dt); }
  else dovesStep__v15a2(dt);
  if (!ROPE.R) { if (!on) return; ROPE.R = ropeGrip(); }
  const g = ROPE.R; g.visible = on && RIG.root.visible;
  if (!g.visible) return;
  const vx = (PL.x - ROPE.px) / Math.max(dt, 1e-3); ROPE.px = PL.x; ROPE.sw = lerp(ROPE.sw, clamp(vx * 0.12, -1, 1), damp(6, dt));
  // the hands: from the shoulders through the elbows on by a forearm
  RIG.shL.getWorldPosition(_rpA); RIG.elL.getWorldPosition(_rpB); _rpC.copy(_rpB).multiplyScalar(2).sub(_rpA);
  RIG.shR.getWorldPosition(_rpA); RIG.elR.getWorldPosition(_rpB); _rpC.add(_rpB.multiplyScalar(2).sub(_rpA)).multiplyScalar(0.5);
  const ry = ropeYAt(dist), top = Math.max(ry, _rpC.y + 0.4), lx = laneX(clamp(Math.round(PL.x / LANE), -1, 1));
  g.position.set(lerp(_rpC.x, lx, 0.5), top, _rpC.z);
  g.userData.wheel.position.set(0, 0.2, 0); g.userData.wheel.rotation.set(0, 0, -ROPE.sw * 0.4);
  const len = Math.max(0.1, top - _rpC.y); g.userData.strap.scale.set(1, len, 1); g.userData.strap.position.set(0, 0, 0); g.userData.strap.rotation.set(0, 0, ROPE.sw * 0.3);
  if (STATE === 'run' && Math.random() < 0.25 * FR) addPart(g.position.x, top + 0.2, dist + 0.2, rnd(-0.5, 0.5), rnd(0.2, 1), rnd(1, 3), rnd(0.25, 0.4), pick([0xfff0c0, 0xffd27a]), 0.04, -2, true);
}
function addPU(lane, z, y) { if (ropeZone(z) || ctwZone(z)) { for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, y || 0); return; } addPU__v15a2(lane, z, y); }
function puSpotY(l, z) { return ropeZone(z) || ctwZone(z) ? null : puSpotY__v15a2(l, z); }

/* ---------- BURGU MAĞARA: the cave turns round the runner ---------- */
const CTW = { on: false, nb: 0, zT0: 0, zT1: 0, dir: 1, ann: 0, th: 0, U: 20, done: new Set() };
function ctwZone(z) { return CTW.on && z > CTW.zT0 - 8 && z < CTW.zT1 + 6; }
function ctwPlan(z0, nb) {
  if (nb <= 0 || CTW.done.has(nb) || CTW.on) return false;
  const c0 = caveZ0(nb), c1 = caveZ1(nb);
  if (z0 < c0 - 60 || z0 > c0 + 40) return false;
  CTW.done.add(nb);
  if (CR.on || TG.on || BIO.on || ANKA.ph !== 'off' || HORSE.ph !== 'off' || REALM.ph !== 'off' || ROPE.ph !== 'off') return false;
  if (!chance(0.65)) return false;
  const U = Math.max(15, speed || 14), zT0 = Math.max(z0 + 1.2 * U, c0 + 26), room = c1 - 14 - zT0;
  let turns = chance(0.4) ? 2 : 1, Lz = turns * 4.6 * U;
  if (Lz > room) { turns = 1; Lz = Math.min(5 * U, room); }
  if (Lz < 3.6 * U) return false;
  const zT1 = zT0 + Lz;
  for (let z = z0 + 6; z < zT0 - 2; z += 2) addCoin(0, z, 0);   // a line into the turn, then a weave that the turning cave draws into a spiral
  const seq = [0, 1, 1, 0, -1, -1];
  for (let z = zT0, k = 0; z < zT1; z += 2, k++) addCoin(seq[Math.floor(k / 5) % seq.length], z, 0);
  Object.assign(CTW, { on: true, nb, zT0, zT1, dir: (chance(0.5) ? 1 : -1) * turns, ann: 0, th: 0, U });
  SP.cursor = zT1 + 0.6 * U;
  return true;
}
function ctwTick() {
  const C = CTW; if (!C.on) return;
  if (C.ann < 1 && dist > C.zT0 - 0.8 * C.U) { C.ann = 1; bigText(Math.abs(C.dir) > 1 ? 'ÇİFT BURGU!' : 'BURGU MAĞARA!', 1.3); sfx('whoosh'); }
  if (C.ann < 2 && dist > C.zT1 + 0.3 * C.U) { C.ann = 2; if (!PL.dead) { const pts = 800 * Math.abs(C.dir) * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.3); } }
  if (dist > C.zT1 + 90) { C.on = false; C.th = 0; }
}
function ctwFrame() {
  const C = CTW; if (!C.on || STATE === 'menu' || REALM.ph !== 'off') return;
  if (dist > C.zT0 - 340 && dist < C.zT1 + 80) {
    const Lz = C.zT1 - C.zT0, s0 = C.zT0 - dist, t = clamp(-s0 / Lz, 0, 1), th = C.dir * PI * 2 * t * t * (3 - 2 * t);
    U.uTwA.value.set(s0, Lz, TW_H + 3.2, 1); U.uTwB.value.set(th, C.dir, 17, 21); C.th = th;
    const s = skyMat.uniforms, vp = toScreen(camera.position.x, camera.position.y, camera.position.z - 450);
    s.uSR.value.set(Math.cos(-th), Math.sin(-th), Math.max(1, vp[0] * GF), (H - vp[1]) * GF);
    curveTarget = 0; curveTimer = Math.max(curveTimer, 2);
  } else if (REALM.ph === 'off') { U.uTwA.value.w = 0; skyMat.uniforms.uSR.value.z = 0; C.th = 0; }
}

/* ---------- hooks ---------- */
function tgPlan(z0, nb) {
  if (ROPE.ph !== 'off' && z0 < ROPE.z1 + 40) return false;   // nothing big under the ropes
  if (ropePlan(z0, nb) || ctwPlan(z0, nb)) return true;
  return tgPlan__v15a2(z0, nb);
}
function updatePowerups(dt) { updatePowerups__v15a2(dt); ropeTick(dt); ctwTick(); }
function updateLighting() { updateLighting__v15a2(); ctwFrame(); }
function resetSpawner(z0) {
  resetSpawner__v15a2(z0);
  if (ROPE.ph === 'carry') { SPR.puIcon.jetpack = SPR.puIcon.dove || SPR.puIcon.jetpack; applyUpgrades(); }
  ROPE.ph = 'off'; ROPE.w = -1; if (ROPE.R) ROPE.R.visible = false;
  CTW.on = false; CTW.th = 0; CTW.done.clear();
}
