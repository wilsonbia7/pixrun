/* ===== V6-B · power-ups of the steppe, in a fair rotation, and two white doves instead of the jetpack
   Rotation: a shuffled bag of the four, so every one comes round (never the same twice in a row), about every 25-30 s.
   Pickups (all built in code, floating in a soft light column, the help colour):
     MIKNATIS TAŞI  a lodestone bound in copper wire with a red tassel; it circles the hero's head and pulls the coins in
     KALKAN         a round steppe shield (wood, red leather, bronze boss and rim); it rides on the left forearm and breaks into
                    splinters when it takes a hit
     AK GÜVERCİNLER two white doves; they swoop in, take the hero by the shoulders and carry him above the road, then let go
                    (the internal key stays 'jetpack' so the flight logic, coins and the bot are untouched)
     KARTAL TÜYÜ    an eagle feather; super jumps, a different acrobatic move every time (V6-C), feathers in the wind
   Helpers on the road no longer wear arrows: the bounce mushrooms breathe out glowing spores, the boost stone has carved wind
   grooves and throws leaves forward. Danger keeps its red crosshair and growing shadow.
   ASSET SLOT (power-ups): puModel(type) · doveMesh(s) (wings on userData.wL / wR, legs userData.legs) · lodestoneGeo · shieldGeo */
PU_NAME.magnet = 'MIKNATIS TAŞI'; PU_NAME.shield = 'KALKAN'; PU_NAME.jetpack = 'AK GÜVERCİNLER'; PU_NAME.sjump = 'KARTAL TÜYÜ';
PU_GLOW.magnet = 0xff7a4a; PU_GLOW.shield = 0xffc85a; PU_GLOW.jetpack = 0xe6f2ff; PU_GLOW.sjump = 0x9cff6a;
PU_DUR.jetpack = 7;
// HUD icons (12×12): the lodestone, the shield, a dove, the feather
PU_ICONS.magnet = ['.....11.....', '....1..1....', '...566665...', '..56776665..', '..51111115..', '..56667665..', '..56666765..', '..51111115..', '...566665...', '....5225....', '....5225....', '.....22.....'];
PU_MAP.magnet = { 5: 8, 6: 5, 7: 3, 1: 17, 2: 12 };
PU_ICONS.shield = ['...555555...', '..59999995..', '.5911111195.', '.5912222195.', '.5912332195.', '.5912342195.', '.5912332195.', '.5912222195.', '.5911111195.', '..59999995..', '...555555...', '............'];
PU_MAP.shield = { 5: 8, 9: 19, 1: 17, 2: 12, 3: 9, 4: 7 };
PU_ICONS.jetpack = ['............', '..55.....55.', '.5775...5775', '.57775.57775', '..5777577775', '...57777775.', '.5557777775.', '5a77777775..', '.555777755..', '...5577775..', '.....5555...', '............'];
PU_MAP.jetpack = { 5: 8, 7: 0, a: 10 };
PU_ICONS.sjump = ['.........555', '........5ff5', '.......5fbb5', '......5bbb5.', '.....5bbg5..', '....5bbg5...', '...5bgg5....', '..5bgg5.....', '..5gg5......', '.5yy5.......', '5yy5........', '555.........'];
PU_MAP.sjump = { 5: 8, f: 15, b: 17, g: 13, y: 9 };

const PU_BAG = { q: [], last: '' };
function randomPU() {
  if (!PU_BAG.q.length) {
    const a = ['magnet', 'shield', 'jetpack', 'sjump'];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a[0] === PU_BAG.last) [a[0], a[3]] = [a[3], a[0]];
    PU_BAG.q = a;
  }
  const t = PU_BAG.q.shift(); PU_BAG.last = t; return t;
}

/* ---- models ---- */
// white birds must stay white against a dusk sky: a little self-light on their own material; the pickup's light column fades upward (additive)
MAT.dove = toon({ vertexColors: true, emissive: 0x4c4a52 }, { NO_AO: '' });
MAT.puBeam = curveMat(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.4 }));
function puBeamGeo(col) {
  const g = new THREE.CylinderGeometry(0.05, 0.27, 2.6, 10, 4, true); g.translate(0, 1.3, 0);
  const c = new THREE.Color(col), P = g.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const u = clamp(P.getY(i) / 2.6, 0, 1), f = (1 - u) * (1 - u) * 0.6; C[i * 3] = c.r * f; C[i * 3 + 1] = c.g * f; C[i * 3 + 2] = c.b * f; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
function doveMesh(s) {
  const g = new THREE.Group(), W = 0xf2f0ea, W2 = 0xd8dbe2, W3 = 0xaeb4c2, BK = 0xe0905a, EY = 0x1b1427, FT = 0xd8705a;
  g.add(makeModel(cached('v6:dove', () => {
    const b = new MB();
    b.sph(W, 0, 0, 0, 0.1, 0.095, 0.19, true).sph(W2, 0, -0.035, 0.02, 0.085, 0.06, 0.15, true);          // body, grey belly
    b.sph(W, 0, 0.075, -0.16, 0.062, 0.062, 0.068, true).sph(W2, 0, 0.04, -0.12, 0.05, 0.04, 0.05, true);   // head, throat
    b.cone(6, BK, 0, 0.066, -0.235, 0.016, 0.05, -PI / 2, 0, 0);                                          // beak
    for (const k of [-1, 1]) b.sph(EY, 0.045 * k, 0.088, -0.19, 0.012, 0.014, 0.012);
    for (let i = -2; i <= 2; i++) b.box(i === 0 ? W : i & 1 ? W2 : W, i * 0.028, 0.006, 0.25, 0.034, 0.014, 0.14, 0.12, i * 0.13, 0);   // tail fan
    return b.done();
  }), false, MAT.dove));
  g.scale.setScalar(s);
  const wing = (k) => {
    const p = new THREE.Group(); p.position.set(0.075 * k, 0.045, -0.02); g.add(p);
    p.add(makeModel(cached('v6:dovew' + k, () => {
      const m = new MB();
      m.box(W, 0.13 * k, 0, 0, 0.26, 0.026, 0.17);
      for (let i = 0; i < 5; i++) m.box(i < 2 ? W3 : W2, (0.28 + i * 0.042) * k, -0.004, 0.02 + i * 0.028, 0.13, 0.014, 0.07, 0, k * (0.15 + i * 0.12), 0);
      m.box(W2, 0.2 * k, -0.01, 0.07, 0.2, 0.012, 0.05);
      return m.done();
    }), false, MAT.dove));
    return p;
  };
  g.userData.wL = wing(-1); g.userData.wR = wing(1);
  const legs = makeModel(cached('v6:dovelegs', () => { const m = new MB(); for (const k of [-1, 1]) { m.cyl(6, FT, 0.035 * k, -0.18, 0.01, 0.011, 0.27).box(FT, 0.035 * k, -0.315, -0.01, 0.05, 0.016, 0.06).box(FT, 0.035 * k, -0.3, -0.035, 0.012, 0.04, 0.012).box(FT, 0.035 * k, -0.3, 0.015, 0.012, 0.035, 0.012); } return m.done(); }), false, MAT.dove);
  legs.visible = false; g.add(legs); g.userData.legs = legs;
  return g;
}
const lodestoneGeo = () => {
  const m = new MB();
  m.rock(77, 0x3c3c48, 0, -0.06, 0, 0.26, 0.3, 0.24, true, 0.4, 0x5c5c6a);
  for (const [y, r] of [[-0.15, 0.2], [-0.01, 0.255], [0.12, 0.2]]) m.cyl(12, 0xc8743a, 0, y, 0, r, 0.035).cyl(12, 0x8a4a22, 0, y - 0.02, 0, r * 1.01, 0.008);
  m.cyl(8, 0x8a4a22, 0, 0.27, 0, 0.022, 0.12).cyl(8, 0xc8743a, 0, 0.34, 0, 0.05, 0.02);
  m.cyl(6, 0xc8242c, 0, -0.34, 0, 0.03, 0.07).cone(8, 0xc8242c, 0, -0.47, 0, 0.075, 0.22, PI, 0, 0).cyl(8, 0xe8c86a, 0, -0.37, 0, 0.034, 0.015);
  for (let k = 0; k < 5; k++) { const a = k * 1.3; m.gsph(0xff8a5a, Math.cos(a) * 0.2, -0.08 + (k % 3) * 0.08, Math.sin(a) * 0.19, 0.022); }
  return m.done();
};
const shieldGeo = (r) => {
  const m = new MB(), R = r || 0.42;
  m.cylZ(24, 0xa87a3a, 0, 0, 0, R, 0.05).cylZ(24, 0x6e4224, 0, 0, 0.012, R * 0.92, 0.05);
  m.cylZ(24, 0xa8322a, 0, 0, 0.03, R * 0.66, 0.02).cylZ(24, 0x6e4224, 0, 0, 0.038, R * 0.42, 0.02);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.box(0xd8a84a, Math.cos(a) * R * 0.54, Math.sin(a) * R * 0.54, 0.044, R * 0.2, 0.03, 0.012, 0, 0, a); }
  for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; m.sph(0xe8c86a, Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95, 0.03, 0.018, 0.018, 0.012); }
  m.sph(0xd8a84a, 0, 0, 0.05, R * 0.24, R * 0.24, R * 0.16, true).sph(0xfff0c0, -R * 0.06, R * 0.07, R * 0.15, R * 0.05, R * 0.05, R * 0.03);
  m.box(0x4a2a18, 0, 0, -0.04, R * 0.6, 0.05, 0.03);
  return m.done();
};
const featherGeo = () => {
  const m = new MB(), N = 11;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), y = -0.36 + t * 0.78, w = 0.05 + Math.sin(t * PI) * 0.1 - t * 0.02, cx = Math.sin(t * 1.4) * 0.05;
    const col = t > 0.84 ? 0xf2ece0 : t > 0.66 ? 0x3a2618 : i & 1 ? 0x6a4a2e : 0x86603a;
    m.box(col, cx - w * 0.1, y, 0, w * 2, 0.08, 0.02, 0, 0, -0.32 + t * 0.12);
  }
  m.beam(0xe8dcc0, [0, -0.5, 0.014], [Math.sin(1.4) * 0.05, 0.44, 0.014], 0.022);
  m.cyl(8, 0x5a3420, 0, -0.44, 0, 0.03, 0.06).sph(0x3fd0c8, 0, -0.5, 0, 0.035, 0.035, 0.035).cyl(6, 0x8a5a2a, 0.02, -0.58, 0, 0.008, 0.12);
  m.gsph(0x9cff6a, 0.02, 0.1, 0.03, 0.02).gsph(0x9cff6a, -0.03, -0.12, 0.03, 0.018);
  return m.done();
};
function puModel(type) {
  if (type === 'kut') return kutModel();
  const grp = new THREE.Group(), spin = new THREE.Group(); spin.position.y = 0.95; grp.add(spin);
  if (type === 'jetpack') { for (const k of [0, 1]) { const d = doveMesh(1.35); d.userData.k = k; spin.add(d); } }
  else if (type === 'magnet') spin.add(makeModel(cached('v6:lode', lodestoneGeo), true));
  else if (type === 'shield') spin.add(makeModel(cached('v6:shield', () => shieldGeo(0.42)), true));
  else if (type === 'sjump') { const f = makeModel(cached('v6:feather', featherGeo), true); f.scale.setScalar(1.2); spin.add(f); }
  else spin.add(makeModel(cached('v6:lode', lodestoneGeo), true));
  const beam = new THREE.Mesh(cached('v6:beam:' + type, () => puBeamGeo(PU_GLOW[type] || 0xffffff)), MAT.puBeam); beam.renderOrder = 3; grp.add(beam);
  grp.userData.spin = spin; grp.userData.type = type;
  return grp;
}
// idle life on the road (runs after syncEntities): doves circle and flap, the feather sways, the stone turns heavily, motes rise
function puAnim(dt) {
  for (const p of PUS) {
    if (p.taken || !p.obj || !p.obj.visible) continue;
    const U = p.obj.userData, sp = U.spin, t = U.type, ah = p.z - dist;
    if (!sp) continue;
    if (t === 'jetpack') {
      sp.rotation.set(0, 0, 0); sp.position.y = 1.15 + Math.sin(time * 2.5 + p.z) * 0.1;
      for (const d of sp.children) { const k = d.userData.k, a = time * 2.4 + k * PI; d.position.set(Math.cos(a) * 0.34, Math.sin(time * 3 + k * 2) * 0.12, Math.sin(a) * 0.34); d.rotation.set(-0.15, -a, (k ? 1 : -1) * 0.3); const fl = Math.sin(time * 14 + k); d.userData.wL.rotation.z = -(0.2 + fl * 0.9); d.userData.wR.rotation.z = 0.2 + fl * 0.9; }
    } else if (t === 'sjump') { sp.rotation.set(0, time * 1.6 + p.z, Math.sin(time * 2.3 + p.z) * 0.18); }
    else if (t === 'magnet') { sp.rotation.set(Math.sin(time * 1.1) * 0.12, time * 1.2 + p.z, 0); }
    else if (t === 'shield') { sp.rotation.set(0, Math.sin(time * 1.4 + p.z) * 0.9, Math.sin(time * 2 + p.z) * 0.08); }
    if (ah > -1 && ah < 70 && Math.random() < 0.3 * FR) { const a = rnd(0, PI * 2); addPart(laneX(p.lane) + Math.cos(a) * 0.45, (p.y || 0) + rnd(0.4, 1.4), p.z + Math.sin(a) * 0.45, 0, rnd(0.6, 1.3), 0, rnd(0.5, 0.9), PU_GLOW[t] || 0xffffff, rnd(0.04, 0.07), -0.5, true); }
  }
}
// pickup: the burst in the power-up's own material
function puBurst(p) {
  puBurst__v5(p);
  const x = laneX(p.lane), y = (p.y || 0) + 1.0;
  if (p.type === 'jetpack' || p.type === 'sjump') for (let i = 0; i < 16; i++) addPart(x + rnd(-0.4, 0.4), y + rnd(-0.2, 0.4), p.z, rnd(-2.5, 2.5), rnd(1, 4), rnd(-1, 1.5), rnd(0.9, 1.5), p.type === 'jetpack' ? pick([0xf2f0ea, 0xffffff, 0xd8dbe2]) : pick([0x6a4a2e, 0xf2ece0, 0x9cff6a]), rnd(0.05, 0.09), -1.2);
  else if (p.type === 'magnet') for (let i = 0; i < 18; i++) { const a = rnd(0, PI * 2); addPart(x + Math.cos(a) * 1.4, y + rnd(-0.5, 0.8), p.z + Math.sin(a) * 1.4, -Math.cos(a) * 4, rnd(-0.5, 0.5), -Math.sin(a) * 4, 0.35, pick([0xffd23a, 0xc8743a, 0xffe98a]), 0.07, 0, true); }
  else if (p.type === 'shield') sparks(x, y, p.z, 18, [0xd8a84a, 0xfff0c0, 0xa8322a], 4.5, 0.55, 0.08);
}
// the shield breaks when it saves the hero: splinters of wood, a ring of bronze sparks
function usePU(t) {
  usePU__v5(t);
  if (t === 'shield') { for (let i = 0; i < 22; i++) addPart(PL.x + rnd(-0.4, 0.4), PL.y + rnd(0.6, 1.4), dist - 0.2, rnd(-4, 4), rnd(2, 6), rnd(-2, 2), rnd(0.6, 1.1), pick([0x6e4224, 0xa8322a, 0xd8a84a]), rnd(0.06, 0.12), -14); floatText('KALKAN KIRILDI', W / 2, H * 0.42, 1, 1.2); }
}

/* ---- the power-up on the hero ---- */
const PUFX = { lode: null, arm: null, ready: false };
const _pv6 = new THREE.Vector3();
function puFxInit() {
  if (PUFX.ready || !RIG) return;
  PUFX.ready = true;
  PUFX.lode = makeModel(cached('v6:lode', lodestoneGeo), false); PUFX.lode.scale.setScalar(0.42); PUFX.lode.visible = false; scene.add(PUFX.lode);
  PUFX.arm = makeModel(cached('v6:shieldS', () => shieldGeo(0.27)), false); PUFX.arm.visible = false;
  PUFX.arm.position.set(-0.07, -0.11, 0.0); PUFX.arm.rotation.set(0, -PI / 2, 0); RIG.elL.add(PUFX.arm);
}
function puHeroFx(dt) {
  puFxInit(); if (!PUFX.ready) return;
  const live = !PL.dead && STATE !== 'menu' && STATE !== 'boot', blink = (t) => ACTIVE[t] > 2 || Math.floor(time * 8) % 2 === 0;
  const mg = live && hasPU('magnet');
  PUFX.lode.visible = mg && blink('magnet');
  if (mg) {
    const a = time * 2.6;
    PUFX.lode.position.set(PL.x + Math.cos(a) * 0.55, PL.y + 1.7 + Math.sin(time * 4) * 0.08, Math.sin(a) * 0.55);
    PUFX.lode.rotation.set(0, -a, Math.sin(time * 3) * 0.2);
    if (Math.random() < 0.5 * FR) { const b = rnd(0, PI * 2), r = rnd(0.9, 1.6); addPart(PL.x + Math.cos(b) * r, PL.y + rnd(0.6, 2.2), dist + Math.sin(b) * r, -Math.cos(b) * r * 2.2, rnd(-0.4, 0.6), -Math.sin(b) * r * 2.2, 0.38, pick([0xffd23a, 0xffe98a, 0xc8743a]), 0.05, 0, true); }
  }
  const sh = live && hasPU('shield');
  PUFX.arm.visible = sh && blink('shield');
  if (sh && Math.random() < 0.45 * FR) { const b = time * 5 + rnd(0, 0.6), y = PL.y + 0.2 + ((time * 0.9) % 1) * 1.5; addPart(PL.x + Math.cos(b) * 0.62, y, dist + Math.sin(b) * 0.62, 0, 0.4, 0, 0.4, pick([0xffc85a, 0xfff0c0]), 0.045, 0, true); }
  if (live && hasPU('sjump') && PL.air && Math.random() < 0.5 * FR) addPart(PL.x + rnd(-0.15, 0.15), PL.y + 0.1, dist + 0.2, rnd(-0.6, 0.6), rnd(-0.5, 0.5), rnd(1, 3), rnd(0.5, 0.9), pick([0x6a4a2e, 0xf2ece0, 0x9cff6a]), rnd(0.04, 0.07), -1);
  if (live && hasPU('jetpack') && Math.random() < 0.07 * FR) addPart(PL.x + rnd(-0.6, 0.6), PL.y + 2.0, dist + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(-0.6, -0.2), rnd(0.8, 2), rnd(1.2, 1.8), pick([0xf2f0ea, 0xffffff]), rnd(0.05, 0.08), -0.6);
  dovesStep(dt);
}
/* ---- the doves: in (swoop from above and the sides), hold (by the shoulders, wings beating), out (let go, climb away) ---- */
const DOVES = { g: null, ph: 'off', t: 0, from: null };
function dovesStep(dt) {
  if (!DOVES.g) { DOVES.g = [doveMesh(1.9), doveMesh(1.9)]; for (const d of DOVES.g) { d.visible = false; scene.add(d); } }
  const on = hasPU('jetpack') && (STATE === 'run' || STATE === 'pause' || STATE === 'count') && !PL.dead;
  if (on && (DOVES.ph === 'off' || DOVES.ph === 'out')) { DOVES.ph = 'in'; DOVES.t = 0; DOVES.from = [0, 1].map((k) => [PL.x + (k ? 3.4 : -3.4), PL.y + 4.8, 4.5]); }
  if (!on && (DOVES.ph === 'in' || DOVES.ph === 'hold')) { DOVES.ph = 'out'; DOVES.t = 0; DOVES.from = DOVES.g.map((d) => [d.position.x, d.position.y, d.position.z]); }
  if (STATE !== 'pause') DOVES.t += dt;
  if (DOVES.ph === 'in' && DOVES.t > 0.55) DOVES.ph = 'hold';
  if (DOVES.ph === 'out' && DOVES.t > 1.3) DOVES.ph = 'off';
  const fade = ACTIVE.jetpack > 0 && ACTIVE.jetpack < 1.6 && DOVES.ph === 'hold';
  for (let k = 0; k < 2; k++) {
    const d = DOVES.g[k]; d.visible = DOVES.ph !== 'off' && RIG.root.visible;
    if (!d.visible) continue;
    (k ? RIG.shR : RIG.shL).getWorldPosition(_pv6);
    const tx = _pv6.x + (k ? 0.1 : -0.1), ty = _pv6.y + 0.6 + Math.sin(time * 9 + k) * 0.035, tz = _pv6.z + 0.1;
    let x = tx, y = ty, z = tz;
    if (DOVES.ph === 'in') { const u = smooth(clamp(DOVES.t / 0.55, 0, 1)), f = DOVES.from[k]; x = lerp(f[0], tx, u); y = lerp(f[1], ty, u) + Math.sin(u * PI) * 0.5; z = lerp(f[2], tz, u); }
    else if (DOVES.ph === 'out') { const u = DOVES.t / 1.3, f = DOVES.from[k]; x = f[0] + (k ? 1 : -1) * u * 4.5; y = f[1] + u * u * 6 + u * 1.5; z = f[2] - u * 7; }
    d.position.set(x, y, z);
    const hold = DOVES.ph === 'hold';
    d.rotation.set(hold ? 0.3 + Math.sin(time * 15 + k) * 0.05 + (fade ? Math.sin(time * 20) * 0.1 : 0) : -0.45, (k ? -0.14 : 0.14), (k ? -1 : 1) * (hold ? -0.1 : 0.25));
    const fl = Math.sin(time * (hold ? (fade ? 19 : 15) : 11) + k * 0.7);
    d.userData.wL.rotation.z = -(0.3 + fl * 1.0); d.userData.wR.rotation.z = 0.3 + fl * 1.0;
    d.userData.legs.visible = hold;
  }
}
/* ---- the hero in the doves' grip: five poses that follow each other in a shuffled order (blended) ---- */
const FLY = { v: -1, pv: 0, t: 0, dur: 1.8, bag: [], arrowT: 0 };
function flyNext() {
  if (!FLY.bag.length) { FLY.bag = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5); if (FLY.bag[0] === FLY.v) FLY.bag.push(FLY.bag.shift()); }
  FLY.pv = FLY.v < 0 ? 0 : FLY.v; FLY.v = FLY.bag.shift(); FLY.t = 0; FLY.dur = rnd(1.5, 2.3);
}
function flyPoseOf(v, t) {
  const s = Math.sin(t * 2.6), c = Math.cos(t * 2.6);
  switch (v) {
    case 1: { const a = t * 13, si = Math.sin(a); return { hL: si * 0.85, hR: -si * 0.85, kL: -(0.3 + 1.2 * Math.max(0, Math.sin(a + 1.9))), kR: -(0.3 + 1.2 * Math.max(0, Math.sin(a + 1.9 + PI))), sL: -si * 0.6, sR: si * 0.6, eL: 1.1, eR: 1.1, sLz: 0.2, sRz: -0.2, torsoX: -0.22, torsoY: si * 0.12, torsoZ: 0, bodyX: -0.05, neckX: 0.3, neckY: 0, wind: -0.65, flare: 0.3, flut: 0.09, lanT: 0.4 }; }   // running in the air
    case 2: return { hL: -0.25, hR: -0.35, kL: -0.25, kR: -0.4, sL: 0.15, sR: 0.15, eL: 0.12, eR: 0.12, sLz: 1.4 + s * 0.08, sRz: -1.4 + s * 0.08, torsoX: -0.4, torsoY: 0, torsoZ: s * 0.06, bodyX: -0.4, neckX: 0.55, neckY: 0, wind: -0.75, flare: 0.5, flut: 0.1, lanT: 0.7 };   // gliding: arms like wings
    case 3: return { hL: 0.3, hR: 0.05, kL: -0.6, kR: -0.3, sL: 1.5, sR: 1.45, eL: 0.05, eR: 2.3, sLz: 0.08, sRz: -0.35, torsoX: -0.08, torsoY: 0.55, torsoZ: 0, bodyX: 0, neckX: 0.15, neckY: -0.45, wind: -0.6, flare: 0.3, flut: 0.07, lanT: 0.3 };   // drawing the bow
    case 4: return { hL: 0.15, hR: 0.35, kL: -0.9, kR: -0.2, sL: 0.1, sR: 2.7, eL: 0.4, eR: 0.5 + s * 0.4, sLz: 0.4, sRz: -0.35 + Math.sin(t * 11) * 0.3, torsoX: -0.05, torsoY: 0, torsoZ: 0, bodyX: 0, neckX: 0.2 + c * 0.1, neckY: Math.sin(t * 1.6) * 0.65, wind: -0.55, flare: 0.3, flut: 0.07, lanT: 0.2 };   // waving, looking around
    default: return { hL: 0.25 + s * 0.16, hR: 0.1 - s * 0.16, kL: -0.5 - c * 0.12, kR: -0.35 + c * 0.12, sL: 0.15, sR: 0.15, sLz: 0.38 + s * 0.05, sRz: -0.38 + s * 0.05, eL: 0.45, eR: 0.45, torsoX: -0.05, torsoY: 0, torsoZ: s * 0.04, bodyX: 0, neckX: 0.3, neckY: s * 0.2, wind: -0.6, flare: 0.35, flut: 0.08, lanT: 0.3 };   // hanging, legs swaying
  }
}
function flyPose(dt) {
  if (FLY.v < 0) flyNext();
  FLY.t += dt; if (FLY.t > FLY.dur) flyNext();
  const k = smooth(clamp(FLY.t / 0.35, 0, 1)), A = flyPoseOf(FLY.pv, time), B = flyPoseOf(FLY.v, time), o = {};
  for (const n in B) o[n] = lerp(A[n], B[n], k);
  if (FLY.v === 3 && FLY.t > 0.9 && FLY.arrowT < FLY.t - 0.9) {   // loose an arrow: a bright streak down the road
    FLY.arrowT = 99; sfx('whoosh');
    for (let i = 0; i < 10; i++) addPart(PL.x - 0.2, PL.y + 1.15, dist + 0.6 + i * 0.4, 0, 0, 34, 0.35, pick([0xfff0c0, 0xffd23a]), 0.05, 0, true);
  }
  if (FLY.t < 0.05) FLY.arrowT = 0;
  return o;
}
// while drawing the bow it moves from the back to the left hand, and back again afterwards
const BOWH = { held: false };
function bowHold(on) {
  if (!RIG || !RIG.bow || on === BOWH.held) return;
  BOWH.held = on; const b = RIG.bow;
  if (on) { RIG.elL.add(b); b.position.set(0, -0.2, -0.02); b.rotation.set(0, PI / 2, 0.08); }
  else { RIG.torso.add(b); const h = RIG.bowHome || { p: [0, 0.22, 0.165], r: [0, 0, 0.82] }; b.position.set(h.p[0], h.p[1], h.p[2]); b.rotation.set(h.r[0], h.r[1], h.r[2]); }
}

/* ---- helpers on the road: spores and wind, no arrows ---- */
TRAP_OBJ.bounceshroom = () => makeModel(cached('v5:bshroom', () => shroomGeo(0x2fc8ff, 0xf0fcff)), true, MAT.vcOb);
TRAP_OBJ.springshroom = () => makeModel(cached('v5:sshroom', () => shroomGeo(0xff4f9a, 0xfff0f6)), true, MAT.vcOb);
function sporeAnim(o, a, cols) {
  if (o.used || a > 70 || a < -3) return;
  o.obj.scale.y = 1 + Math.sin(time * 4.5 + o.z1) * 0.06;
  if (Math.random() < 0.55 * FR) { const r = rnd(0, 0.75), b = rnd(0, PI * 2); addPart(laneX(o.lane) + Math.cos(b) * r, rnd(0.45, 0.7), (o.z1 + o.z2) / 2 + Math.sin(b) * r * 0.7, rnd(-0.15, 0.15), rnd(1.3, 2.4), rnd(-0.15, 0.15), rnd(0.7, 1.1), pick(cols), rnd(0.05, 0.09), -0.3, true); }
}
TRAP_AN.bounceshroom = (o, a) => sporeAnim(o, a, [0x9ff6ff, 0xffffff, 0x5ff0ff]);
TRAP_AN.springshroom = (o, a) => sporeAnim(o, a, [0xffb0d8, 0xffffff, 0xff7ab8]);
TRAP_OBJ.boostpad = () => makeModel(cached('v6:windstone', () => {
  const m = new MB();
  m.box(0x5a5f6e, 0, 0.035, 0, 1.9, 0.07, 1.55, 0, 0, 0, 0.08);
  m.box(0x6c7282, 0, 0.075, 0, 1.75, 0.02, 1.4, 0, 0, 0, 0.06);
  for (let s = 0; s < 3; s++) {   // three carved wind swirls, glowing faintly green
    const cx = (s - 1) * 0.58;
    for (let i = 0; i < 9; i++) { const t = i / 8, a = t * PI * 1.7, r = 0.08 + t * 0.2; m.gbox(i > 6 ? 0xeafff4 : 0x7dffc8, cx + Math.cos(a) * r * 0.8, 0.09, -0.2 + Math.sin(a) * r - t * 0.35, 0.06, 0.012, 0.05, 0, a, 0); }
  }
  for (const s of [-1, 1]) m.box(0x464a58, s * 0.97, 0.05, 0, 0.06, 0.1, 1.6);
  return m.done();
}), true, MAT.vcOb);
TRAP_AN.boostpad = (o, a) => {
  if (a > 60 || a < -2) return;
  if (Math.random() < 0.5 * FR) addPart(laneX(o.lane) + rnd(-0.8, 0.8), rnd(0.12, 0.4), (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-0.2, 0.2), rnd(0.2, 0.8), rnd(-5, -2.5), rnd(0.5, 0.8), pick([0x7dffc8, 0xa8e070, 0xd8f0a0, 0x6aa040]), rnd(0.04, 0.07), 0.4, Math.random() < 0.4);
};
