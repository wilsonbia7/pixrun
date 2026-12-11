/* ===== v6-F · Tepegöz, closer up. The shepherd-raised giant of Dede Korkut gets a face that moves (a lid that blinks, a jaw that drops
   when he roars, an eye that flares before a throw), a sheepskin over one shoulder, a sling and a ram's horn at the belt, rope-wrapped
   wrists, leather bracers, knee wraps and sandals; he breathes, he roars, and he has a new attack: he tears a dead tree out of the bank
   and sweeps it across the road at ankle height (jump it). The stretch where he wakes and overtakes is no longer bare road: a slalom
   runs there, and another after the fists.
   ASSET SLOT (Tepegöz extras): TG.R.lid (blink), TG.R.jaw / TG.R.maw (roar), TRAP_OBJ.tg_sweepvis (the tree; pivot at the giant's hand) */
const TGX = { wool: 0xd8ccb0, wool2: 0xbcae90, wool3: 0xe8dcc4, rope: 0xa08458, leather: 0x5a3a24, leather2: 0x7a5236, horn: 0xc8b48a, nail: 0xcfc2a0, stud: 0xa87a3a };
function buildTepegoz() {
  const R = buildTepegoz__v6(), J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  // the face: warts, scars, bone earrings, a heavy unibrow, nostrils
  R.head.add(tgPart('head2', (m) => {
    m.box(TGC.hair, 0, 1.6, 0.8, 1.02, 0.12, 0.16, -0.25, 0, 0).box(TGC.hair, -0.42, 1.55, 0.78, 0.3, 0.1, 0.14, -0.2, 0, 0.35).box(TGC.hair, 0.42, 1.55, 0.78, 0.3, 0.1, 0.14, -0.2, 0, -0.35);
    for (const [x, y, z, r] of [[-0.62, 0.95, 0.66, 0.07], [0.55, 0.62, 0.7, 0.06], [0.3, 1.5, 0.66, 0.05], [-0.25, 0.3, 0.75, 0.05]]) m.sph(TGC.skinL, x, y, z, r, r, r * 0.8);
    m.beam(0x5a4a36, [0.48, 1.35, 0.72], [0.7, 0.75, 0.62], 0.03).beam(0x5a4a36, [0.4, 1.32, 0.76], [0.6, 0.72, 0.68], 0.025);   // a claw scar across the cheek
    for (const s of [-1, 1]) { m.geo(G.ring, BONE, s * 0.99, 0.58, 0.06, 0.1, 0.1, 0.4, 0, PI / 2, 0); m.cone(5, BONE, s * 0.99, 0.44, 0.08, 0.04, 0.16, PI, 0, 0); }
    m.box(0x3a2418, -0.07, 0.6, 0.96, 0.05, 0.04, 0.03).box(0x3a2418, 0.07, 0.6, 0.96, 0.05, 0.04, 0.03);
    for (let k = 0; k < 6; k++) m.cone(5, TGC.hair, -0.25 + k * 0.1, -0.2, 0.55, 0.05, 0.28, PI + 0.15, 0, (k - 2.5) * 0.12);   // beard strands
  }));
  R.lid = J(R.head, 0, 1.15, 0.8);
  R.lid.add(tgPart('lid', (m) => { m.sph(TGC.skinD, 0, 0, 0, 0.45, 0.38, 0.34); for (let k = 0; k < 7; k++) m.cone(5, TGC.hair, -0.27 + k * 0.09, -0.3, 0.27, 0.02, 0.1, PI - 0.4, 0, 0); }));
  R.lid.visible = false;
  R.maw = tgPart('maw', (m) => { m.box(0x1a0806, 0, 0, 0, 0.72, 0.34, 0.05); m.box(0x6a1a14, 0, -0.1, -0.02, 0.5, 0.1, 0.04); });
  R.maw.position.set(0, 0.24, 0.63); R.maw.visible = false; R.head.add(R.maw);
  R.jaw = J(R.head, 0, 0.16, 0.3);
  R.jaw.add(tgPart('jaw', (m) => {
    m.box(TGC.skinD, 0, -0.1, 0.18, 0.96, 0.22, 0.5, 0, 0, 0, 0.05).box(0x2a0c08, 0, 0.02, 0.22, 0.78, 0.04, 0.42);
    for (let k = 0; k < 6; k++) m.cone(5, BONE, -0.3 + k * 0.12, 0.08, 0.4, 0.035, 0.12);
    for (const s of [-1, 1]) m.cone(6, 0xf0e8d0, s * 0.36, 0.14, 0.38, 0.055, 0.26, 0.15, 0, s * 0.1);   // lower tusks
    for (let k = 0; k < 7; k++) m.cone(5, k & 1 ? TGC.hair : 0x2e241c, -0.33 + k * 0.11, -0.3, 0.36, 0.07, 0.36, PI + 0.2, 0, (k - 3) * 0.1);
  }));
  R.jaw.visible = false;
  // a sheepskin over the left shoulder, claw scars, chest hair, belly folds
  R.torso.add(tgPart('torso2', (m) => {
    for (let i = 0; i < 13; i++) { const t = i / 12, x = lerp(-1.25, 0.95, t), y = lerp(2.45, 0.55, t), z = 0.25 + Math.sin(t * PI) * 0.82; m.sph([TGX.wool, TGX.wool2, TGX.wool3][i % 3], x, y, z, 0.42 - t * 0.08, 0.36, 0.3); }
    for (let i = 0; i < 6; i++) { const a = i * 1.1; m.sph(TGX.wool2, -1.3 + Math.cos(a) * 0.3, 2.35 + Math.sin(a) * 0.2, -0.2 + Math.sin(a * 1.3) * 0.3, 0.32, 0.28, 0.3); }
    m.sph(0x2a2018, -0.9, 2.62, 0.55, 0.12, 0.1, 0.1).cone(5, TGX.horn, -1.0, 2.68, 0.6, 0.05, 0.2, 0, 0, 1.2);   // the ram's head of the fleece
    m.beam(TGX.rope, [-1.15, 2.3, 0.5], [0.9, 0.7, 0.98], 0.05);
    for (let k = 0; k < 3; k++) m.beam(0x5a4a36, [0.55 + k * 0.14, 1.95, 0.9], [0.85 + k * 0.14, 1.25, 0.86], 0.03);   // claw marks
    for (let k = 0; k < 8; k++) m.cone(5, TGC.hair, -0.2 + (k % 4) * 0.14, 1.75 - (k >> 2) * 0.22, 1.02, 0.04, 0.16, PI / 2 + 0.3, 0, (k % 4 - 1.5) * 0.3);
    for (let k = 0; k < 3; k++) m.box(TGC.skinD, 0.15, 0.95 - k * 0.22, 0.96 - k * 0.03, 0.7 - k * 0.1, 0.04, 0.06);
  }));
  // the belt: a rope with a sling, a ram's horn and a pouch
  R.hips.add(tgPart('belt2', (m) => {
    m.geo(G.torus, TGX.rope, 0, 0.45, 0, 1.08, 0.75, 0.25, PI / 2, 0, 0);
    m.geo(G.hemi, TGX.horn, 0.95, 0.15, 0.55, 0.22, 0.4, 0.16, 0.3, 0, 2.6).cone(6, TGX.horn, 1.05, -0.2, 0.62, 0.08, 0.34, 0.4, 0, 2.2);   // the horn
    m.box(TGX.leather, -0.85, 0.1, 0.62, 0.36, 0.42, 0.18, 0, 0, 0.1).box(TGX.leather2, -0.85, 0.28, 0.72, 0.38, 0.08, 0.06).sph(TGX.stud, -0.85, 0.2, 0.74, 0.05, 0.05, 0.03);
    m.beam(TGX.leather2, [-0.3, 0.42, 0.78], [-0.1, -0.5, 0.85], 0.04).beam(TGX.leather2, [0.25, 0.42, 0.78], [0.05, -0.5, 0.85], 0.04).sph(TGX.leather, -0.02, -0.56, 0.86, 0.14, 0.1, 0.06);   // the sling
  }));
  for (const s of ['L', 'R']) {
    R['el' + s].add(tgPart('bracer', (m) => { m.cyl(12, TGX.leather, 0, -1.25, 0, 0.47, 0.42).cyl(12, TGX.leather2, 0, -1.05, 0, 0.48, 0.05).cyl(12, TGX.leather2, 0, -1.45, 0, 0.48, 0.05); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; m.sph(TGX.stud, Math.cos(a) * 0.47, -1.25, Math.sin(a) * 0.47, 0.05, 0.05, 0.05); } }));
    R['hd' + s].add(tgPart('nails', (m) => { for (let k = 0; k < 4; k++) m.box(TGX.nail, -0.21 + k * 0.14, -0.5, 0.33, 0.08, 0.05, 0.03); m.cyl(8, TGX.rope, 0, 0.05, 0, 0.36, 0.14); }));
    R['kn' + s].add(tgPart('kneewrap', (m) => { m.cyl(12, TGX.leather2, 0, -0.05, 0.02, 0.5, 0.26).cyl(12, TGX.rope, 0, 0.1, 0.02, 0.51, 0.05).cyl(12, TGX.rope, 0, -0.2, 0.02, 0.51, 0.05); }));
    R['ft' + s].add(tgPart('sandal', (m) => { m.box(TGX.leather, 0, -0.29, 0.25, 0.76, 0.06, 1.32); for (const z of [-0.15, 0.25, 0.6]) m.box(TGX.leather2, 0, -0.08, z, 0.74, 0.07, 0.1); m.cyl(8, TGX.leather2, 0, 0.18, 0, 0.36, 0.1); for (let k = 0; k < 5; k++) m.box(TGX.nail, -0.24 + k * 0.12, -0.14, 0.99, 0.06, 0.04, 0.02); }));
  }
  R.lidT = 3; R.jawO = 0;
  return R;
}

// ---- the tree sweep: an uprooted dead tree, the roots at the giant's hand, swung across the road and left lying there ----
const TGT_L = 11.5, TGT_X = ROAD_HALF + 1.9;
Object.assign(OBK, { tg_sweepvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, tg_sweep: { t: 'low', h1: 0.85, d: 0.9, hw: 1.15, nofit: true } });
TRAP_NONE.add('tg_sweep');
TRAP_HINT.tg_sweep = '↑ AĞAÇ GELİYOR · ZIPLA';
function buildTgTree() {   // along +x from the root ball at the origin, lying at y 0.42
  const m = new MB(), y = 0.42;
  for (let i = 0; i < 5; i++) { const x = 1.0 + i * 2.1, r = 0.42 - i * 0.03; m.cylX(12, i & 1 ? 0x4e4034 : 0x5a4a3c, x, y, 0, r, 2.2); m.box(0x3a2e24, x, y + r - 0.04, 0.12, 1.8, 0.04, 0.06); }
  for (let k = 0; k < 7; k++) { const x = 1.6 + k * 1.4, a = k * 2.3; m.cyl(6, 0x4e4034, x, y + 0.1 + Math.abs(Math.sin(a)) * 0.08, Math.cos(a) * 0.32, 0.07, 0.55, Math.cos(a) * 1.3, 0, 0.6); }   // snapped branches, kept low over the lanes
  m.cylX(8, 0x6a5a48, TGT_L - 0.1, y, 0, 0.18, 0.4).box(0x8a7a60, TGT_L + 0.1, y, 0, 0.04, 0.3, 0.3);   // the broken top
  m.sph(0x3e3024, 0, y + 0.3, 0, 0.9, 0.85, 0.8);   // root ball
  for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2; m.cyl(5, k & 1 ? 0x4a3a2c : 0x3a2e22, -0.3 + Math.cos(a) * 0.2, y + 0.3 + Math.sin(a) * 0.75, Math.sin(a * 1.7) * 0.6, 0.07, 1.3, Math.sin(a) * 1.2, 0, PI / 2 + Math.cos(a) * 0.6); }
  for (let k = 0; k < 6; k++) m.sph(k & 1 ? 0x5a4632 : 0x4a3a28, -0.4 + hash(k + 90) * 0.5, y - 0.2 + hash(k + 91) * 0.8, -0.5 + hash(k + 92), 0.3, 0.25, 0.3);   // earth clods
  for (let k = 0; k < 5; k++) m.sph(C.moss, 2 + k * 1.9, y + 0.36, -0.15 + hash(k + 95) * 0.3, 0.3, 0.07, 0.2);
  return m.done();
}
TRAP_OBJ.tg_sweepvis = () => {
  const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(-TGT_X, 0, 0);
  piv.add(makeModel(cached('tgtree', buildTgTree), true, MAT.vcOb)); g.add(piv);
  const mark = glowObj('tgsweepmark', (m) => { for (let k = 0; k < 3; k++) m.gbox(0xff2418, -2.6 + k * 2.6, 0, 0, 1.6, 0.012, 0.08); }); mark.position.y = 0.13; g.add(mark);
  g.userData.piv = piv; g.userData.mark = mark; return g;
};
TRAP_AN.tg_sweepvis = (o, a, dt) => {
  const U = o.obj.userData, t = o.tr;
  if (!t.init) { t.init = true; t.hit = false; }
  const e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1));   // from lying along the bank (pointing ahead) to across the road
  U.piv.rotation.y = (PI / 2) * (1 - e) * (a > -3 ? 1 : 1 - clamp((-3 - a) / 6, 0, 1) * 0);
  U.piv.visible = a < t.aS + 26;
  U.mark.visible = a < 60 && a > 0; if (U.mark.visible) U.mark.scale.set(1, 1, 1 + 0.4 * Math.sin(time * 10));
  if (!t.hit && e >= 1) { t.hit = true; sfx('thud'); addShake(3); buzz(25); for (let i = 0; i < 20; i++) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-1, 1), rnd(1.5, 4), rnd(-1, 1), rnd(0.5, 0.9), pick([0x7a6a50, 0x5a4a36, C.moss]), rnd(0.08, 0.16), -12); }
  if (e > 0.05 && e < 1 && Math.random() < 0.6 * FR) addPart(laneX(0) + (Math.random() - 0.5) * 8, 0.1, (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-1, 1), rnd(0.5, 1.5), 0, 0.5, 0x7a6a50, rnd(0.1, 0.2), -4);
};

// ---- the giant's road: the same attacks plus the tree, and a slalom where he wakes and after his fists ----
function crFill(z1, z2, tier, th, lane, motif) {   // (v6g) motif: the intro and outro can carry trains (tier 1+)
  const RR = ROW * rowScale(), B = tier >= 2 ? 3 : tier === 1 ? 4 : 5, n = Math.floor((z2 - z1) / RR / B);
  if (n < 2) return;
  const cur = SP.cursor; SP.cursor = z1;
  if (lane != null) { SP.rhyF = lane; SP.rhyAt = z1; } else SP.rhyAt = null;
  const rows = genRhythm(Math.min(tier, 2), th, motif || 'slalom', Math.min(10, n));
  SP.secPlace = null; placePattern(rows, z1, false);
  SP.rhyAt = null; SP.cursor = cur;
}
function tgNext(z) { const P = NTH * WORLD_LEN; for (let b = Math.floor(z / P) * P; ; b += P) for (const off of [800, 1800]) if (b + off > z) return b + off; }   // (v6f) the forest's two encounters, as the other worlds'
function tgPlan(z0, nb) {
  if (!TG.on && themeAt(z0) !== 0) return crPlan(z0, nb);   // the other worlds have their own creatures (v6f_b)
  if (TG.on || z0 < TG.next || themeAt(z0) !== 0) return false;
  const U = Math.max(15, (speed || 14) * 1.0), second = (z0 % (NTH * WORLD_LEN)) > 1700, th = 0, tier = tierFor(z0);
  const sched = second ? [['rock', 8], ['sweep', 11], ['rock', 14], ['wave', 17], ['rock', 20], ['sweep', 23]] : [['rock', 8], ['wave', 11], ['rock', 14], ['sweep', 17]];
  const fin = (second ? 26.5 : 20.5) * U, len = fin + 5 * U;
  if (z0 + len > nb - 70) { TG.next = tgNext(nb + 10); return false; }
  tgEnsure();
  TG.on = true; TG.side = chance(0.5) ? -1 : 1; TG.zA = z0 + 4; TG.zF = TG.zA + fin; TG.zB = TG.zA + len; TG.st = 0; TG.rel = -16; TG.ph = 0; TG.atk = []; TG.end = false;
  let lastLane = 0; const info = [];
  for (const [k, u] of sched) {
    const zt = TG.zA + u * U;
    if (k === 'rock') {
      const lane = [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)]; lastLane = lane;
      const o = trapAdd('tg_rock', lane, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null }; TG.atk.push(o);
    } else if (k === 'wave') {
      const v = trapAdd('tg_wavevis', 0, zt, th); v.tr = { aS: 22, q: 0.35 }; TG.atk.push(v);
      for (const l of [-1, 0, 1]) trapAdd('tg_wave', l, zt, th, { vis: v });
    } else {
      const v = trapAdd('tg_sweepvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.75) }; v.obj.scale.x = TG.side < 0 ? 1 : -1; TG.atk.push(v);
      for (const l of [-1, 0, 1]) trapAdd('tg_sweep', l, zt, th, { vis: v });
    }
    const cl = k === 'rock' ? [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)] : rndi(-1, 1);
    for (let i = 0; i < 6; i++) addCoin(cl, zt - 2.2 * U + i * 1.5, 0.7);
    info.push({ u, lane: k === 'rock' ? lastLane : null, cl });
  }
  crGapFill(TG.zA, U, info, th, tier);   // (v6g) the stretches between his attacks are not bare
  const f1 = TG.side, f2 = 0;
  const a = trapAdd('tg_fist', f1, TG.zF, th); a.tr = { aI: 18, hit: false };
  const b = trapAdd('tg_fist', f2, TG.zF + 6, th); b.tr = { aI: 24, hit: false };
  TG.fists = [a, b];
  for (let i = 0; i < 8; i++) addCoin(-TG.side, TG.zF - 8 + i * 1.6, 0.7);
  clearProps(TG.side, TG.zA - 30, TG.zB + 40, 15);
  crFill(TG.zA + 1.2 * U, TG.zA + 5.4 * U, tier, th, null, 'mixed');   // while he wakes behind and overtakes
  crFill(TG.zF + 12 + 0.8 * U, TG.zB - 0.4 * U, tier, th, -TG.side, 'trains');   // after the fists, from the lane they left free
  SP.cursor = TG.zB + 10;
  return true;
}

// ---- the giant's extra layers: breath, blink, roar, eye flare, and the tree sweep pose ----
function tgUpdate(dt) {
  tgUpdate__v6(dt);
  if (!TG.on || !TG.R || !TG.obj.visible) { crUpdate(dt); return; }
  const R = TG.R, s = TG.side;
  let roar = 0, flare = 0;
  if (TG.st === 1 && !TG.roared) { TG.roared = true; TG.roarT = 1.6; }
  for (const o of TG.atk) {
    const a = (o.z1 + o.z2) / 2 - dist;
    if (o.kind === 'tg_rock' && a < o.tr.aR + 18 && a > o.tr.aR) flare = Math.max(flare, 1 - (a - o.tr.aR) / 18);
    if (o.kind === 'tg_rock' && a < o.tr.aR + 14 && a > o.tr.aR + 6) roar = Math.max(roar, 0.7);
    if (o.kind === 'tg_wavevis' && a < o.tr.aS + 6 && a > o.tr.aS - 4) roar = 1;
    if (o.kind === 'tg_sweepvis') {
      const t = o.tr, w = clamp((t.aS + 26 - a) / 26, 0, 1);
      if (w > 0 && a > t.aS - 6) {   // he crouches at the kerb, both hands on the roots, and hauls the tree round
        const e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), k = smooth(Math.min(1, w * 2));
        R.root.rotation.y = lerp(R.root.rotation.y, PI + s * PI / 2, k);
        R.hips.position.y = lerp(R.hips.position.y, 2.6, k); R.torso.rotation.set(lerp(R.torso.rotation.x, 0.9 - e * 0.3, k), lerp(0, -s * 0.5, e) * k, 0);
        R.head.rotation.set(-0.4 * k, 0, 0);
        R.knL.rotation.x = lerp(R.knL.rotation.x, 1.0, k); R.knR.rotation.x = lerp(R.knR.rotation.x, 1.0, k); R.hpL.rotation.x = lerp(R.hpL.rotation.x, -0.9, k); R.hpR.rotation.x = lerp(R.hpR.rotation.x, -0.7, k);
        for (const n of ['L', 'R']) { R['sh' + n].rotation.set(lerp(R['sh' + n].rotation.x, 1.2 + e * 0.5, k), 0, (n === 'L' ? -1 : 1) * 0.2); R['el' + n].rotation.set(-0.3 * k, 0, 0); }
        if (e > 0.1 && e < 0.9) roar = Math.max(roar, 0.8);
        if (!t.grunt && w > 0.3) { t.grunt = true; sfx('grunt'); sfx('rumble'); }
      }
    }
  }
  if (TG.end && !TG.roarEnd) { TG.roarEnd = true; TG.roarT = 1.4; }
  if (!TG.end) TG.roarEnd = false;
  TG.roarT = Math.max(0, (TG.roarT || 0) - dt);
  if (TG.roarT > 0) roar = Math.max(roar, Math.min(1, TG.roarT * 2));
  // jaw and maw
  R.jawO = lerp(R.jawO, roar, Math.min(1, dt * 10));
  R.jaw.visible = R.maw.visible = R.jawO > 0.04; R.jaw.rotation.x = 0.62 * R.jawO; R.maw.scale.set(1, 0.3 + R.jawO, 1);
  if (R.jawO > 0.3) R.head.rotation.z = Math.sin(time * 28) * 0.05 * R.jawO;
  // breath and blink
  const br = Math.sin(time * 1.8); R.torso.scale.set(1 + 0.012 * br, 1 + 0.02 * br, 1 + 0.015 * br);
  R.lidT -= dt; if (R.lidT < 0) R.lidT = 2.5 + Math.random() * 3;
  const bl = R.lidT < 0.16 && R.jawO < 0.3 ? Math.sin((R.lidT / 0.16) * PI) : 0;
  R.lid.visible = bl > 0.05; R.lid.scale.set(1, Math.max(0.05, bl), 1); R.lid.position.y = 1.15 + (1 - bl) * 0.2;
  R.eye.visible = bl < 0.6 && Math.sin(time * 1.3) > -0.99; R.eye.scale.setScalar(1 + 0.45 * flare + 0.25 * R.jawO + 0.06 * Math.sin(time * 9));
  crUpdate(dt);
}
