/* ==== Karakuş · the great black bird over the clock towers. It flies ahead of the runner; it carries a tower bell and lets it fall into a
   lane (jump it or change lanes), it dives and drives its talons into a lane (change lanes), and it lands on the kerb and sweeps one wing
   across the road at head height (slide). Black plumage with a violet sheen and gold-tipped feathers, so it reads against any sky.
   ASSET SLOT (Karakuş): kkBody / kkHead / kkWing / kkHand / kkTail / kkLeg / kkFoot, kkBellMB (the bell), kkWingSweep (the sweep wing) ==== */
const KK = { f: 0x231d2a, f2: 0x2e2636, f3: 0x3c3246, sheen: 0x5a4676, gold: 0xd8a84a, gold2: 0x9a722e, beak: 0xe2b652, beak2: 0xa07a32, leg: 0xcaa244, claw: 0x161216, eye: 0xffb030, belly: 0x5e505c, belly2: 0x4c404a, white: 0xe2dac8 };
const KK_X = ROAD_HALF + 1.8;
function kkPart(key, fn) { return makeModel(cached('kk:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function kkFeather(m, c, tip, x, y, z, L, w, ry) {   // one flight feather: a long vane from (x, y, z) in direction ry (0 = +x), a gold tip
  const dx = Math.cos(ry), dz = -Math.sin(ry);
  m.box(c, x + dx * L / 2, y, z + dz * L / 2, L, 0.05, w, 0, ry, 0);
  m.box(tip, x + dx * (L - 0.12), y + 0.004, z + dz * (L - 0.12), 0.22, 0.056, w * 1.02, 0, ry, 0);
  m.box(KK.f3, x + dx * L * 0.45, y + 0.03, z + dz * L * 0.45, L * 0.8, 0.02, 0.04, 0, ry, 0);   // the shaft
}
function kkWing(m, s) {   // the arm half of a wing, along +x (s mirrors it)
  m.cyl(8, KK.f2, s * 1.3, 0, 0.12, 0.2, 2.6, 0, 0, PI / 2).box(KK.f3, s * 1.3, 0.06, 0.32, 2.6, 0.16, 0.26).box(KK.sheen, s * 1.3, 0.12, 0.18, 2.4, 0.03, 0.2);
  for (let k = 0; k < 7; k++) m.box(k & 1 ? KK.f3 : KK.f2, s * (0.25 + k * 0.38), 0.03, -0.12, 0.42, 0.08, 0.72, 0, s * (hash(k + 3) - 0.5) * 0.12, 0);   // coverts
  for (let k = 0; k < 8; k++) { const x = s * (0.2 + k * 0.32); m.box(k & 1 ? KK.f : KK.f2, x, -0.04, -0.95, 0.3, 0.05, 1.45); m.box(KK.gold2, x, -0.035, -1.62, 0.27, 0.052, 0.14); }   // secondaries
}
function kkHand(m, s) {   // the hand half: primaries fanning back, the outer ones longest
  m.cyl(6, KK.f2, s * 0.6, 0, 0.12, 0.13, 1.2, 0, 0, PI / 2);
  for (let k = 0; k < 4; k++) m.box(KK.f3, s * (0.15 + k * 0.32), 0.03, -0.06, 0.36, 0.07, 0.6);
  for (let k = 0; k < 9; k++) { const ry = 0.08 + k * 0.12, L = 2.5 + (k < 4 ? -k * 0.08 : -0.32 - (k - 4) * 0.1); kkFeather(m, k & 1 ? KK.f : KK.f2, k % 3 ? KK.gold2 : KK.gold, s * (0.95 - k * 0.1), -0.02 - k * 0.004, 0.1 - k * 0.12, L, 0.3, s > 0 ? ry : PI - ry); }
}
function kkTail(m) { for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.14, L = 2.0 - Math.abs(k - 4) * 0.08; m.box(k & 1 ? KK.f : KK.f2, Math.sin(a) * L / 2, 0, -Math.cos(a) * L / 2, 0.32, 0.05, L, 0, -a, 0); m.box(KK.belly, Math.sin(a) * L * 0.7, 0.005, -Math.cos(a) * L * 0.7, 0.3, 0.054, 0.16, 0, -a, 0); m.box(KK.gold, Math.sin(a) * (L - 0.1), 0.006, -Math.cos(a) * (L - 0.1), 0.3, 0.055, 0.18, 0, -a, 0); } m.box(KK.f2, 0, 0.08, -0.2, 0.7, 0.18, 0.7); }
function kkBody(m) {
  m.sph(KK.f, 0, 0, 0, 0.95, 0.85, 1.7).sph(KK.belly, 0, -0.28, 0.5, 0.78, 0.66, 0.95);
  for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) m.box((r + k) & 1 ? KK.belly2 : KK.belly, k * 0.26, -0.05 - r * 0.24, 1.08 - r * 0.14 - Math.abs(k) * 0.06, 0.25, 0.2, 0.06, 0.35, k * 0.25, 0);   // chest scales
  for (let k = 0; k < 6; k++) m.box(k & 1 ? KK.f3 : KK.f2, 0, 0.76 - k * 0.03, 0.85 - k * 0.42, 0.95 - k * 0.07, 0.08, 0.52, 0.12, 0, 0);   // mantle
  for (let k = 0; k < 11; k++) { const a = -1.35 + k * 0.27; m.box(k & 1 ? KK.gold : KK.f3, Math.sin(a) * 0.62, 0.32 + Math.cos(a) * 0.4, 1.12, 0.2, 0.44, 0.1, -0.45, 0, -a); }   // the gold ruff
  for (const s of [-1, 1]) { m.sph(KK.f2, s * 0.7, 0.3, 0.3, 0.42, 0.4, 0.6); for (let k = 0; k < 4; k++) m.box(KK.f3, s * 0.82, 0.05 - k * 0.12, 0.4 - k * 0.3, 0.06, 0.3, 0.42, 0, 0, s * 0.2); }   // shoulders, flank feathers
}
function kkHead(m) {
  m.cyl(8, KK.f2, 0, -0.12, -0.2, 0.42, 0.8, 1.0, 0, 0);
  m.sph(KK.f, 0, 0.25, 0.3, 0.5, 0.48, 0.62).sph(KK.f2, 0, 0.42, 0.05, 0.42, 0.34, 0.5);
  for (let k = 0; k < 5; k++) m.box(k & 1 ? KK.gold : KK.sheen, (k - 2) * 0.12, 0.66 - Math.abs(k - 2) * 0.04, -0.35, 0.06, 0.06, 1.15, 0.32 + Math.abs(k - 2) * 0.08, (k - 2) * 0.14, 0);   // crest plumes
  for (const s of [-1, 1]) {
    m.box(KK.f3, s * 0.26, 0.5, 0.62, 0.24, 0.08, 0.32, 0.3, 0, s * 0.25);   // brow
    m.box(KK.white, s * 0.36, 0.2, 0.48, 0.05, 0.08, 0.44, 0.2, 0, 0);   // the pale streak under the eye
    m.sph(0x0c0808, s * 0.37, 0.39, 0.67, 0.035, 0.045, 0.02);
    m.gsph(KK.eye, s * 0.34, 0.39, 0.63, 0.075);
  }
  m.box(KK.beak, 0, 0.33, 0.86, 0.3, 0.2, 0.18).box(KK.beak, 0, 0.27, 1.1, 0.26, 0.24, 0.5, 0.12, 0, 0).box(KK.beak2, 0, 0.36, 1.08, 0.12, 0.05, 0.44, 0.12, 0, 0);
  m.cone(6, KK.beak2, 0, 0.1, 1.36, 0.1, 0.36, PI * 0.8, 0, 0).sph(0x2a1a10, 0.07, 0.34, 0.95, 0.025, 0.02, 0.03).sph(0x2a1a10, -0.07, 0.34, 0.95, 0.025, 0.02, 0.03);
}
function kkLeg(m) { m.sph(KK.f2, 0, -0.15, 0, 0.3, 0.42, 0.32); for (let k = 0; k < 5; k++) m.box(k & 1 ? KK.f3 : KK.f, (k - 2) * 0.1, -0.5, 0.05, 0.1, 0.28, 0.06, 0, 0, (k - 2) * 0.12); }
function kkFoot(m) {
  m.cyl(6, KK.leg, 0, -0.25, 0, 0.09, 0.5); for (let k = 0; k < 3; k++) m.cyl(6, KK.gold2, 0, -0.1 - k * 0.13, 0, 0.1, 0.03);
  for (const rz of [-0.4, 0, 0.4]) { m.box(KK.leg, -Math.sin(rz) * 0.2, -0.52, 0.17, 0.08, 0.08, 0.36, 0, -rz, 0); m.cone(5, KK.claw, -Math.sin(rz) * 0.42, -0.56, 0.38, 0.05, 0.24, PI / 2 + 0.6, 0, rz); }
  m.box(KK.leg, 0, -0.5, -0.16, 0.08, 0.08, 0.26).cone(5, KK.claw, 0, -0.58, -0.32, 0.05, 0.2, -(PI / 2 + 0.6), 0, 0);
}
function kkBellMB(m) {   // a bronze tower bell, mouth down, about 1 m tall
  m.cyl(16, CK.bronze, 0, 0.1, 0, 0.56, 0.2).cyl(16, CK.brass2, 0, 0.23, 0, 0.5, 0.1).cyl(16, CK.bronze, 0, 0.5, 0, 0.41, 0.46).cyl(16, CK.brass, 0, 0.63, 0, 0.42, 0.06);
  m.sph(CK.bronze, 0, 0.74, 0, 0.41, 0.2, 0.41).cyl(8, CK.iron2, 0, 0.9, 0, 0.12, 0.14).geo(G.ring, CK.iron2, 0, 1.0, 0, 0.13, 0.13, 0.5);
  for (const [x, y, z] of [[0.38, 0.42, 0.12], [-0.3, 0.55, 0.26], [0.1, 0.3, -0.5]]) m.sph(CK.verd, x, y, z, 0.1, 0.12, 0.06);
  m.box(0x2a1a10, 0.32, 0.36, 0.3, 0.03, 0.28, 0.02, 0, 0.75, 0.2).sph(CK.iron, 0, 0.1, 0, 0.13, 0.13, 0.13);
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; m.box(CK.brass, Math.cos(a) * 0.42, 0.63, Math.sin(a) * 0.42, 0.05, 0.08, 0.04, 0, -a, 0); }   // the cast letters
}
function kkWingSweep() {   // the near wing held out across the road: down from the shoulder, then level, tilted so its face shows; lowest edge ~1.27 m
  const m = new MB(), Y = 1.8, TL = -0.38, ty = (z) => Y + z * Math.sin(-TL);   // ty: height at depth z (z < 0 toward the trailing edge)
  m.beam(KK.f2, [0, 2.75, 0.1], [1.9, Y, 0.1], 0.36).beam(KK.f3, [0, 2.85, 0.32], [1.9, Y + 0.08, 0.32], 0.18);
  m.cyl(8, KK.f2, 5.0, Y, 0.12, 0.2, 6.2, 0, 0, PI / 2).box(KK.sheen, 5.0, Y + 0.13, 0.3, 6.2, 0.04, 0.18);
  for (let k = 0; k < 16; k++) m.box(k & 1 ? KK.f3 : KK.f2, 2.0 + k * 0.4, ty(-0.15) + 0.06, -0.15, 0.42, 0.08, 0.62, TL, (hash(k + 11) - 0.5) * 0.1, 0);
  for (let k = 0; k < 19; k++) { const x = 2.0 + k * 0.32; m.box(k & 1 ? KK.f : KK.f2, x, ty(-0.72), -0.72 * Math.cos(TL), 0.3, 0.05, 1.15, TL, 0, 0); m.box(KK.gold2, x, ty(-1.3) + 0.004, -1.3 * Math.cos(TL), 0.27, 0.052, 0.14, TL, 0, 0); }
  for (let k = 0; k < 9; k++) kkFeather(m, k & 1 ? KK.f : KK.f2, k % 3 ? KK.gold2 : KK.gold, 8.1 - k * 0.08, Y - 0.04 - k * 0.03, 0.1 - k * 0.1, 2.7 - k * 0.1, 0.32, 0.05 + k * 0.1);
  return m.done();
}
Object.assign(OBK, {
  kk_dive: { t: 'wall', h1: 9, d: 2.0, hw: 1.05, nofit: true }, kk_bell: { t: 'low', h1: 0.95, d: 1.4, hw: 1.1, nofit: true },
  kk_wing: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.3, nofit: true }, kk_wingvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['kk_dive', 'kk_wing'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { kk_dive: '↔ PENÇELERDEN KAÇ', kk_bell: '↔ ÇAN DÜŞÜYOR · KAÇ YA DA ATLA', kk_wing: '↓ KANADIN ALTINDAN KAY' });
TRAP_OBJ.kk_wingvis = () => crSweepObj('kk:wingsweep', kkWingSweep, KK_X);
TRAP_AN.kk_wingvis = (o, a) => { crSweepAn(o, a, () => { sfx('swing'); sfx('caw'); addShake(1.5); for (let i = 0; i < 10; i++) addPart(rnd(-ROAD_HALF, ROAD_HALF), rnd(1.2, 1.8), (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1), rnd(0.8, 1.4), pick([KK.f, KK.f3, KK.gold2]), rnd(0.08, 0.14), -1.5); }); };
TRAP_OBJ.kk_bell = () => {
  const g = new THREE.Group(), bell = makeModel(cached('kk:bell', () => { const m = new MB(); kkBellMB(m); return m.done(); }), true, MAT.vcOb); g.add(bell);
  const crater = litObj('kk:crater', (m) => { m.cyl(16, 0x3a3440, 0, 0.01, 0, 1.2, 0.02); for (let k = 0; k < 9; k++) { const t = (k / 9) * PI * 2; m.box(k & 1 ? CK.st2 : CK.st3, Math.cos(t) * 1.15, 0.06, Math.sin(t) * 1.15, 0.42, 0.12 + hash(k + 5) * 0.1, 0.3, (hash(k) - 0.5) * 0.6, -t, (hash(k + 1) - 0.5) * 0.5); } }, false);
  g.add(crater);
  const ring = glowObj('v5:dmark', (m) => dangerMark(m, 1.0)), arrows = glowObj('v5:darrow', (m) => dangerArrows(m, 1.3)), shadow = litObj('v5:dshadow', (m) => m.cyl(16, 0x140a08, 0, 0, 0, 1, 0.01), false);
  shadow.position.y = 0.115; ring.position.y = 0.13; arrows.position.y = 0.14; g.add(shadow, ring, arrows);
  Object.assign(g.userData, { rock: bell, crater, ring, arrows, shadow }); return g;
};
TRAP_AN.kk_bell = (o, a, dt) => {   // the giant's falling rock, with a bell: it swings as it falls and lands upright with a clang
  const U = o.obj.userData, t = o.tr;
  if (!t.p0 && a <= t.aR) t.p0 = { x: CR.side * 6, y: 7, wz: (o.z1 + o.z2) / 2 + 5 };   // (in case the bird was not there to let go)
  TRAP_AN.tg_rock(o, a, dt);
  if (a > t.aL && a <= t.aR) { const e = clamp((t.aR - a) / (t.aR - t.aL), 0, 1); U.rock.rotation.set(Math.sin(e * 9) * 0.5 * (1 - e), e * 2, Math.cos(e * 7) * 0.4 * (1 - e)); }
  else if (t.land && !t.clang) { t.clang = true; U.rock.position.set(0, 0, 0); U.rock.rotation.set(0, 0.4, 0); sfx('clang'); sfx('gong'); }
};
CRS.karakus = {
  intro: 'KARAKUŞ GÖKTE!', outro: 'KARAKUŞ UZAKLAŞTI!',
  cry() { sfx('caw'); sfx('whoosh'); },
  sched(second) { return second ? [['wall', 8], ['drop', 11], ['high', 14], ['wall', 17], ['drop', 20], ['high', 23]] : [['drop', 8], ['wall', 11], ['high', 14], ['drop', 17], ['wall', 20]]; },
  build() {
    const root = new THREE.Group(), R = { root }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    R.body = J(root, 0, 0, 0); R.body.add(kkPart('body', kkBody));
    R.head = J(R.body, 0, 0.55, 1.55); R.head.add(kkPart('head', kkHead));
    R.tail = J(R.body, 0, 0.05, -1.45); R.tail.add(kkPart('tail', kkTail));
    for (const [n, s] of [['L', -1], ['R', 1]]) {
      const w = J(R.body, s * 0.72, 0.38, 0.3); w.add(kkPart('wing' + n, (m) => kkWing(m, s)));
      const h = J(w, s * 2.6, 0, 0); h.add(kkPart('hand' + n, (m) => kkHand(m, s)));
      const lg = J(R.body, s * 0.38, -0.55, 0.35); lg.add(kkPart('leg', kkLeg));
      const ft = J(lg, 0, -0.55, 0); ft.add(kkPart('foot', kkFoot));
      R['w' + n] = w; R['h' + n] = h; R['lg' + n] = lg; R['ft' + n] = ft;
    }
    R.bell = J(R.body, 0, -2.65, 0.3); R.bell.add(makeModel(cached('kk:bell', () => { const m = new MB(); kkBellMB(m); return m.done(); }), true, MAT.vcOb));
    R.ph = 0; return R;
  },
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('kk_dive', lane, zt, th); o.tr = { aI: v.tr.aI }; CR.atk.push(o); }
    else if (k === 'drop') { const o = trapAdd('kk_bell', lane, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null }; CR.atk.push(o); }
    else { const v = trapAdd('kk_wingvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8) }; v.obj.scale.x = CR.side < 0 ? 1 : -1; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd('kk_wing', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, t = time, mid = (o) => (o.z1 + o.z2) / 2;
    let x = s * (ROAD_HALF + 2.8), y = 6.4 + 0.5 * Math.sin(t * 1.3), z = dist + crRel(d, U), ry = PI, pitch = 0.08, roll = s * 0.12 * Math.sin(t * 0.7), flap = 1, up = 0, legs = 1.2, look = s * 0.9, scream = 0;
    if (d < 1.5 * U) { y += 3; flap = 1.3; }
    const dive = crAct(['kk_dive'], 24, 4 + U), sw = crAct(['kk_wingvis'], 30, 2 + 0.8 * U), drop = crAct(['kk_bell'], 22, 2);
    let hideW = null;
    R.bell.visible = CR.atk.some((o) => o.kind === 'kk_bell' && !o.tr.p0 && mid(o) - dist < o.tr.aR + 70);
    if (drop) {   // over the lane, high, then let go
      const a = mid(drop) - dist, tr = drop.tr, w = smooth(clamp((tr.aR + 22 - a) / 14, 0, 1)), rel = a < tr.aR ? smooth(clamp((tr.aR - a) / 12, 0, 1)) : 0, k = w * (1 - rel);
      x = lerp(x, lerp(laneX(drop.lane), s * (ROAD_HALF + 2.8), 0.2), k); y = lerp(y, 7.2, w) + rel * 2.5; z = lerp(z, mid(drop) + 5, k);
      legs = lerp(legs, -0.25, k); look = lerp(look, 0, w); pitch = lerp(pitch, 0.25, k);
      if (!tr.p0 && a <= tr.aR) { R.root.position.set(x, y, zOf(z)); R.root.rotation.set(0, ry, 0); R.root.updateMatrixWorld(true); R.bell.getWorldPosition(_ta); tr.p0 = { x: _ta.x, y: _ta.y, wz: dist - _ta.z }; R.bell.visible = false; sfx('whoosh'); sfx('caw'); }
    }
    if (dive) {   // a stoop onto the lane, landing facing the runner with the wings raised, then away again
      const a = mid(dive) - dist, aI = dive.tr.aI, zt = mid(dive), tx = laneX(dive.lane);
      const k = smooth(clamp((aI + 24 - a) / 16, 0, 1)), back = a < -4 ? smooth(clamp((-4 - a) / U, 0, 1)) : 0, q = k * (1 - back);
      x = lerp(x, tx, q); y = lerp(y, 1.72, q) + Math.sin(q * PI) * 1.2; z = lerp(z, zt, q);
      ry = lerp(PI, s > 0 ? PI * 2 : 0, smooth(q)); pitch = lerp(pitch, 0.75, Math.sin(q * PI) * (a > aI ? 1 : 0.3)); up = q; legs = lerp(legs, a > aI ? -0.7 : 0, q); look = lerp(look, 0, q); flap = lerp(1, 0.25, q);
      if (a <= aI && a > -4) scream = 1;
      if (!dive.tr.done && a <= aI) { dive.tr.done = true; sfx('thud'); sfx('caw'); addShake(4); buzz(30); for (let i = 0; i < 20; i++) { const an = rnd(0, PI * 2); addPart(tx + Math.cos(an) * 0.6, 0.15, zt + Math.sin(an) * 0.6, Math.cos(an) * rnd(2, 5), rnd(1.5, 4), Math.sin(an) * rnd(2, 5), rnd(0.5, 0.9), pick([CK.st, CK.st2, CK.sand2, KK.f3]), rnd(0.07, 0.15), -12); } }
    }
    if (sw) {   // lands on the kerb, wing held back along the road, then swept across
      const a = mid(sw) - dist, aS = sw.tr.aS, k = smooth(clamp((aS + 30 - a) / 14, 0, 1)) * (1 - smooth(clamp((-2 - a) / (0.8 * U), 0, 1)));
      x = lerp(x, s * (KK_X + 0.8), k); y = lerp(y, 2.4, k); z = lerp(z, mid(sw), k); ry = lerp(ry, s > 0 ? PI * 2 : 0, k); pitch = lerp(pitch, -0.1, k); up = Math.max(up, 0.4 * k); legs = lerp(legs, 0, k); look = lerp(look, 0, k); flap = lerp(flap, 0.2, k);
      if (sw.obj.userData.piv.visible && k > 0.5) hideW = s < 0 ? 'R' : 'L';
      const e = smooth(clamp((aS + 16 - a) / 16, 0, 1)); if (e > 0.05 && e < 0.95) scream = 1;
      if (!sw.tr.cry && k > 0.5) { sw.tr.cry = true; sfx('caw'); }
    }
    R.root.position.set(x, y, zOf(z)); R.root.rotation.set(0, ry, 0);
    R.body.rotation.set(pitch, 0, roll);
    // wings: flap in flight; raised over the back on the ground
    R.ph += dt * (5.5 + 2 * flap) * Math.max(0.25, flap);
    const f = Math.sin(R.ph) * 0.65 * flap, fl = Math.sin(R.ph - 0.9) * 0.5 * flap;
    const wz = lerp(f + 0.05, 1.15, up), hz = lerp(fl, -0.55, up);
    R.wR.rotation.set(0, lerp(0, -0.25, up), wz); R.wL.rotation.set(0, lerp(0, 0.25, up), -wz);
    R.hR.rotation.set(0, 0, hz); R.hL.rotation.set(0, 0, -hz);
    R.wL.visible = hideW !== 'L'; R.wR.visible = hideW !== 'R';
    if (flap > 0.6 && Math.sign(Math.sin(R.ph)) !== Math.sign(R.lastF || 1) && Math.sin(R.ph) > 0 && Math.abs(z - dist) < 50) sfx('whoosh');
    R.lastF = Math.sin(R.ph);
    R.lgL.rotation.x = R.lgR.rotation.x = legs; R.ftL.rotation.x = R.ftR.rotation.x = legs > 0.5 ? 0.6 : 0;
    R.tail.rotation.set(0.1 * Math.sin(t * 2) - pitch * 0.4, 0, 0.15 * Math.sin(t * 1.3));
    R.head.rotation.set(-pitch * 0.8 + scream * 0.3 + 0.05 * Math.sin(t * 3), look, Math.sin(t * 30) * 0.05 * scream);
    if (y > 3 && Math.random() < 0.08 * FR) addPart(x + rnd(-2, 2), y - 0.5, z + rnd(-1, 1), rnd(-0.4, 0.4), rnd(-0.8, -0.3), rnd(-0.4, 0.4), rnd(1.4, 2.2), pick([KK.f, KK.f3, KK.gold2]), rnd(0.07, 0.11), -0.5);   // a loose feather
  }
};

/* ==== Yelbegen · the seven-headed giant of the steppe epics, here grown through with the core's crystal. It strides beside the road; one head
   breathes fire into a lane and the fire keeps burning there (change lanes), a frost head breathes across the road and a ridge of ice
   crystals grows out of it (jump), and the big head sweeps a jet of flame across the road at head height (slide).
   ASSET SLOT (Yelbegen): ybPart(torso / arm / leg / neck / head*), the breath jets (R.fire, R.ice), TRAP_OBJ.yb_fire / yb_frostvis / yb_flamevis ==== */
const YB = { skin: 0x5c5070, skin2: 0x4a405c, skinL: 0x72668a, belly: 0x7c6c80, horn: 0xdcd2c2, horn2: 0xa8a090, cry: 0x9ff0ff, cry2: 0xc69aff, crys: 0x7ab8dc, crys2: 0x5a86bc, fur: 0x2c2434, fur2: 0x3e3446, iron: 0x6a6070, eyeF: 0xff8a2a, eyeI: 0x9ff4ff, tooth: 0xf0ead6, mouth: 0x2a0a12, bone: 0xd8d0b4 };
const YB_X = ROAD_HALF + 1.9, _yup = new THREE.Vector3(0, 1, 0), _ydir = new THREE.Vector3();
function ybPart(key, fn) { return makeModel(cached('yb:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function ybCrystal(m, x, y, z, h, r, rx, rz, c, glow) { m.cone(6, c, x, y, z, r, h, rx, 0, rz); if (glow) m.glow(G.cone6, YB.cry, x, y + Math.cos(rx) * h * 0.1, z + Math.sin(rx) * h * 0.1, r * 0.45, h * 0.7, r * 0.45, rx, 0, rz); }
function ybHead(m, big, eye) {
  const S = big ? 1.35 : 1;
  m.sph(YB.skin, 0, 0.2 * S, 0, 0.42 * S, 0.38 * S, 0.46 * S).box(YB.skin2, 0, 0.12 * S, 0.42 * S, 0.44 * S, 0.24 * S, 0.5 * S, 0.1, 0, 0).box(YB.skinL, 0, 0.27 * S, 0.4 * S, 0.34 * S, 0.06 * S, 0.44 * S, 0.12, 0, 0);
  m.box(YB.mouth, 0, 0.0, 0.5 * S, 0.36 * S, 0.05 * S, 0.4 * S);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) m.cone(5, YB.tooth, s * 0.15 * S, -0.04 * S, (0.3 + k * 0.1) * S, 0.025 * S, 0.1 * S, PI, 0, 0);
  for (const s of [-1, 1]) {
    m.cone(6, YB.horn, s * 0.26 * S, 0.45 * S, -0.1 * S, 0.08 * S, 0.55 * S, -0.6, 0, -s * 0.55).cone(5, YB.horn2, s * 0.32 * S, 0.3 * S, -0.25 * S, 0.05 * S, 0.3 * S, -1.1, 0, -s * 0.9);
    m.box(YB.skin2, s * 0.2 * S, 0.34 * S, 0.3 * S, 0.18 * S, 0.07 * S, 0.2 * S, 0.3, 0, s * 0.3);
    m.gsph(eye, s * 0.2 * S, 0.27 * S, 0.38 * S, 0.06 * S);
    m.sph(0x1a1018, s * 0.08 * S, 0.2 * S, 0.68 * S, 0.03 * S, 0.025 * S, 0.02 * S);
  }
  if (big) { for (let k = 0; k < 5; k++) ybCrystal(m, (k - 2) * 0.16, 0.62, -0.1 - Math.abs(k - 2) * 0.05, 0.4 + (k === 2 ? 0.25 : 0), 0.07, -0.25, (k - 2) * 0.25, k & 1 ? YB.crys2 : YB.crys, true); m.geo(G.ring, YB.iron, 0, -0.05, -0.1, 0.5, 0.42, 0.6, PI / 2, 0, 0); }
}
function ybJaw(m, big) { const S = big ? 1.35 : 1; m.box(YB.skin2, 0, -0.06 * S, 0.24 * S, 0.38 * S, 0.12 * S, 0.48 * S).box(YB.mouth, 0, 0.0, 0.24 * S, 0.3 * S, 0.03 * S, 0.42 * S); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) m.cone(5, YB.tooth, s * 0.13 * S, 0.03 * S, (0.12 + k * 0.1) * S, 0.022 * S, 0.09 * S); }
function ybNeck(m, L) { m.cyl(8, YB.skin, 0, L / 2, 0, 0.24, L).cyl(8, YB.belly, 0, L / 2, 0.08, 0.18, L * 0.96); for (let k = 0; k < Math.floor(L / 0.35); k++) { m.cyl(8, YB.skin2, 0, 0.2 + k * 0.35, 0, 0.26, 0.06); ybCrystal(m, 0, 0.25 + k * 0.35, -0.22, 0.28 - k * 0.02, 0.06, -0.6, 0, k & 1 ? YB.crys2 : YB.crys, k % 2 === 0); } }
function ybTorso(m) {
  m.sph(YB.skin, 0, 1.6, -0.05, 1.65, 1.5, 1.15).sph(YB.belly, 0, 0.85, 0.4, 1.2, 0.9, 0.82);
  for (const s of [-1, 1]) { m.sph(YB.skinL, s * 0.6, 2.05, 0.75, 0.62, 0.48, 0.4).sph(YB.skin2, s * 1.6, 2.6, 0, 0.78, 0.66, 0.72); for (let k = 0; k < 3; k++) m.box(YB.skin2, s * 0.45, 1.2 - k * 0.32, 0.98 - k * 0.04, 0.3, 0.06, 0.08, 0.2, 0, 0); }
  for (let k = 0; k < 11; k++) { const a = hash(k + 300) * PI * 2, rr = 0.4 + hash(k + 301) * 0.9; ybCrystal(m, Math.cos(a) * rr, 2.2 + hash(k + 302) * 0.9, -0.85 - hash(k + 303) * 0.3, 0.5 + hash(k + 304) * 0.8, 0.12 + hash(k + 305) * 0.1, -0.9 - hash(k + 306) * 0.5, Math.cos(a) * 0.6, k & 1 ? YB.crys2 : YB.crys, k % 3 === 0); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ybCrystal(m, s * (1.5 + k * 0.25), 3.05 - k * 0.12, -0.15, 0.45 - k * 0.08, 0.1, -0.3, s * (0.5 + k * 0.2), k & 1 ? YB.crys : YB.crys2, k === 0);
  m.cyl(16, YB.fur, 0, 0.12, 0, 1.28, 0.42).cyl(16, YB.iron, 0, 0.3, 0, 1.3, 0.08);
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; m.box(k & 1 ? YB.fur2 : YB.fur, Math.sin(a) * 1.2, -0.35 - hash(k + 320) * 0.2, Math.cos(a) * 1.0, 0.45, 0.7 + hash(k + 321) * 0.3, 0.1, 0, a, 0); }
  for (const [x, z] of [[-0.7, 1.0], [0.75, 0.95]]) { m.sph(YB.bone, x, -0.2, z, 0.2, 0.22, 0.2); m.sph(0x1a1410, x - 0.07, -0.18, z + 0.17, 0.05, 0.05, 0.03).sph(0x1a1410, x + 0.07, -0.18, z + 0.17, 0.05, 0.05, 0.03); }   // trophy skulls on the belt
  m.gbox(YB.cry2, -0.9, 1.5, 0.95, 0.04, 0.9, 0.02, 0, 0, 0.3).gbox(YB.cry2, 1.0, 1.7, 0.9, 0.04, 0.7, 0.02, 0, 0, -0.4).gbox(YB.cry, 0, 2.4, 1.1, 0.5, 0.04, 0.02);   // glowing veins
}
function ybArm(m) { m.sph(YB.skin2, 0, 0, 0, 0.5, 0.5, 0.5).cyl(8, YB.skin, 0, -0.9, 0, 0.38, 1.8); for (let k = 0; k < 2; k++) ybCrystal(m, 0.05, -0.5 - k * 0.6, -0.3, 0.42, 0.08, -1.1, 0.3, YB.crys, k === 0); }
function ybFore(m) { m.cyl(8, YB.skin, 0, -0.85, 0, 0.32, 1.7).cyl(12, YB.iron, 0, -1.2, 0, 0.36, 0.5); for (let k = 0; k < 4; k++) m.box(YB.crys2, Math.cos(k * 1.6) * 0.36, -1.2, Math.sin(k * 1.6) * 0.36, 0.1, 0.4, 0.1, 0, -k * 1.6, 0); }
function ybHand(m) { m.box(YB.skin2, 0, -0.25, 0, 0.6, 0.5, 0.4); for (let k = 0; k < 4; k++) { const x = -0.22 + k * 0.15; m.cyl(6, YB.skin, x, -0.65, 0.05, 0.07, 0.4).cone(5, YB.horn, x, -0.95, 0.08, 0.07, 0.24, PI, 0, 0); } m.cyl(6, YB.skin, 0.33, -0.4, 0.12, 0.08, 0.36, 0, 0, -0.6); }
function ybThigh(m) { m.cyl(8, YB.skin, 0, -0.9, 0, 0.46, 1.8).sph(YB.fur, 0, -0.1, 0, 0.55, 0.4, 0.5); }
function ybShin(m) { m.cyl(8, YB.skin2, 0, -0.87, 0, 0.36, 1.75).cyl(8, YB.fur2, 0, -1.4, 0, 0.42, 0.3); ybCrystal(m, 0, -0.5, 0.32, 0.4, 0.08, 1.1, 0, YB.crys, false); }
function ybFoot(m) { m.box(YB.skin2, 0, -0.18, 0.25, 0.7, 0.36, 1.0); for (let k = 0; k < 3; k++) m.cone(5, YB.horn, -0.22 + k * 0.22, -0.25, 0.85, 0.08, 0.26, PI / 2, 0, 0); }
function ybJet(col, col2) { const m = new MB(); m.glow(G.cyl8, col, 0, 0.5, 0, 0.32, 1, 0.32).glow(G.cyl8, col2, 0, 0.5, 0, 0.15, 1, 0.15); return m.done(); }
const YB_NECKS = [[-1.25, 1.9, 'I'], [-0.85, 2.2, 'F'], [-0.42, 2.0, 'I'], [0, 1.0, 'B'], [0.42, 2.0, 'F'], [0.85, 2.2, 'I'], [1.25, 1.9, 'F']];
CRS.yelbegen = {
  intro: 'YELBEGEN YÜRÜYOR!', outro: 'YELBEGEN DURDU!',
  cry() { sfx('roar'); sfx('rumble'); },
  sched(second) { return second ? [['low', 8], ['wall', 11], ['high', 14], ['wall', 17], ['low', 20], ['high', 23]] : [['wall', 8], ['low', 11], ['wall', 14], ['high', 17], ['low', 20]]; },
  build() {
    const root = new THREE.Group(), R = { root, heads: [] }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    R.hips = J(root, 0, 3.6, 0); R.torso = J(R.hips, 0, 0, 0); R.torso.add(ybPart('torso', ybTorso));
    for (const [x, L, ty] of YB_NECKS) {
      const n = J(R.torso, x, 2.95, 0.15), big = ty === 'B'; n.add(ybPart('neck' + L, (m) => ybNeck(m, L)));
      const h = J(n, 0, L, 0.05); h.add(ybPart('head' + ty, (m) => ybHead(m, big, ty === 'I' ? YB.eyeI : YB.eyeF)));
      const jw = J(h, 0, 0.06 * (big ? 1.35 : 1), 0.1); jw.add(ybPart('jaw' + (big ? 'B' : 'S'), (m) => ybJaw(m, big)));
      R.heads.push({ n, h, jw, ty, x, rz: -x * 0.42, rx: big ? 0.35 : 0.2, mouth: new THREE.Vector3(0, 0.05, big ? 0.85 : 0.65) });
    }
    for (const [n, s] of [['L', -1], ['R', 1]]) {
      const sh = J(R.torso, s * 1.95, 2.5, 0); sh.add(ybPart('arm', ybArm));
      const el = J(sh, 0, -1.8, 0); el.add(ybPart('fore', ybFore));
      const hd = J(el, 0, -1.7, 0); hd.add(ybPart('hand', ybHand));
      const hp = J(R.hips, s * 0.72, 0, 0); hp.add(ybPart('thigh', ybThigh));
      const kn = J(hp, 0, -1.8, 0); kn.add(ybPart('shin', ybShin));
      const ft = J(kn, 0, -1.75, 0); ft.add(ybPart('foot', ybFoot));
      Object.assign(R, { ['sh' + n]: sh, ['el' + n]: el, ['hd' + n]: hd, ['hp' + n]: hp, ['kn' + n]: kn, ['ft' + n]: ft });
    }
    R.fire = new THREE.Mesh(cached('yb:jetF', () => ybJet(0xff7a2a, 0xffe08a)).glow, MAT.glow); R.ice = new THREE.Mesh(cached('yb:jetI', () => ybJet(0x6ae0ff, 0xe8ffff)).glow, MAT.glow);
    R.fire.visible = R.ice.visible = false; root.add(R.fire, R.ice);
    R.ph = 0; return R;
  },
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const o = trapAdd('yb_fire', lane, zt, th); o.tr = { aI: Math.max(20, U * 0.85) }; CR.atk.push(o); }
    else if (k === 'low') { const v = trapAdd('yb_frostvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), side: CR.side }; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd('yb_frost', l, zt, th, { vis: v }); }
    else { const v = trapAdd('yb_flamevis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8) }; v.obj.scale.x = CR.side < 0 ? 1 : -1; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd('yb_flame', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, t = time, mid = (o) => (o.z1 + o.z2) / 2;
    let x = s * (ROAD_HALF + 3.5), z = dist + crRel(d, U), face = PI + s * 0.5, run = 1, roar = d < 2 * U ? 1 : 0, lean = 0;
    const fire = crAct(['yb_fire'], 26, 4 + U), frost = crAct(['yb_frostvis'], 24, 2 + U), flame = crAct(['yb_flamevis'], 30, 2 + 0.8 * U);
    let breath = null;   // [jet mesh, head index, target point (scene)]
    for (const act of [frost, fire, flame]) {   // he stops at the kerb opposite each attack, turned to the road (the poses blend in turn)
      if (!act) continue;
      const a = mid(act) - dist, pre = act === flame ? 30 : act === fire ? 26 : 24, sA = act.tr.aI ?? act.tr.aS;
      const k = smooth(clamp((sA + pre - a) / 12, 0, 1)) * (1 - smooth(clamp((-2 - a) / (0.8 * U), 0, 1)));
      x = lerp(x, s * (YB_X + 1.5), k); z = lerp(z, mid(act) + (act === flame ? 0 : 6), k); face = lerp(face, -s * PI / 2 + (s > 0 ? PI * 2 : 0), k); run = Math.min(run, 1 - k); lean = Math.max(lean, k);
      if (act === fire) {
        if (a < sA + 7 && a > sA - 10) breath = [R.fire, 4, [laneX(fire.lane), 0.3, zOf(mid(fire))]];
        if (a < sA + 12 && a > sA - 10) roar = 1;
      } else if (act === frost) {
        const e = clamp((sA + 14 - a) / 14, 0, 1), fx = lerp(s * ROAD_HALF, -s * ROAD_HALF, e);
        if (a < sA + 16 && a > sA - 2) breath = [R.ice, 2, [fx, 0.3, zOf(mid(frost))]];
        if (a < sA + 18 && a > sA - 2) roar = 1;
        if (!frost.tr.cry && a < sA + 16) { frost.tr.cry = true; sfx('crystalspikes'); sfx('roar'); }
      } else {
        if (a < sA + 18 && a > sA - 4) roar = 1;
        if (!flame.tr.cry && a < sA + 18) { flame.tr.cry = true; sfx('roar'); sfx('ember'); }
      }
    }
    const bigOut = flame ? smooth(clamp((flame.tr.aS + 30 - (mid(flame) - dist)) / 12, 0, 1)) : 0;   // the big head leans out over the road for the flame jet
    R.root.position.set(x, 0, zOf(z)); R.root.rotation.set(0, face, 0);
    // stride
    R.ph += dt * 2 * PI * 0.8 * run;
    const sp = Math.sin(R.ph), cp = Math.cos(R.ph);
    if (run > 0.5 && Math.sign(sp) !== Math.sign(R.lastStep || 1) && Math.abs(z - dist) < 60) { addShake(1.6); sfx('stomp'); for (let i = 0; i < 6; i++) addPart(x + rnd(-1.2, 1.2), 0.2, z + rnd(-1, 1), rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 0.7, pick([0x8a7aa0, 0x6a5a80, YB.crys]), rnd(0.15, 0.3), -6); }
    R.lastStep = sp;
    R.hips.position.y = 3.6 - Math.abs(cp) * 0.25 * run - lean * 0.35; R.hips.rotation.set(0, sp * 0.1 * run, 0);
    R.torso.rotation.set(0.25 * run + 0.35 * lean, s * 0.2 * run, 0);
    R.hpL.rotation.set(-0.6 * sp * run - 0.3 * lean, 0, 0.06); R.hpR.rotation.set(0.6 * sp * run - 0.1 * lean, 0, -0.06);
    R.knL.rotation.set((0.35 + 0.6 * Math.max(0, -cp)) * run + 0.5 * lean, 0, 0); R.knR.rotation.set((0.35 + 0.6 * Math.max(0, cp)) * run + 0.25 * lean, 0, 0);
    R.ftL.rotation.x = -0.15 * run - 0.2 * lean; R.ftR.rotation.x = -0.15 * run;
    R.shL.rotation.set(0.5 * sp * run - 0.9 * lean, 0, -0.18 - 0.3 * lean); R.shR.rotation.set(-0.5 * sp * run - 0.9 * lean, 0, 0.18 + 0.3 * lean);
    R.elL.rotation.set(-0.6 - 0.3 * lean, 0, 0); R.elR.rotation.set(-0.6 - 0.3 * lean, 0, 0);
    // seven heads: each sways on its own; the one breathing reaches toward its target
    R.heads.forEach((H, i) => {
      H.n.rotation.set(H.rx + 0.14 * Math.sin(t * 1.4 + i * 1.3) + 0.3 * lean, 0.18 * Math.sin(t * 0.9 + i), H.rz + 0.1 * Math.sin(t * 1.1 + i * 2.1));
      if (i === 3 && bigOut > 0) H.n.rotation.set(lerp(H.n.rotation.x, 1.0, bigOut), H.n.rotation.y * (1 - bigOut), H.n.rotation.z * (1 - bigOut));
      H.h.rotation.set(-0.2 + 0.1 * Math.sin(t * 2 + i), 0, 0);
      const o = Math.max(roar * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), 0.12 + 0.1 * Math.sin(t * 2.5 + i));
      H.jw.rotation.x = 0.7 * o;
    });
    R.fire.visible = R.ice.visible = false;
    if (breath) {
      const [jet, hi, tgt] = breath, H = R.heads[hi];
      H.n.rotation.x = 0.9; H.h.rotation.x = 0.35; H.jw.rotation.x = 0.8;
      R.root.updateMatrixWorld(true);
      _ta.copy(H.mouth); H.h.localToWorld(_ta); _tb.set(tgt[0], tgt[1], tgt[2]);
      R.root.worldToLocal(_ta); R.root.worldToLocal(_tb);
      const dx = _tb.x - _ta.x, dy = _tb.y - _ta.y, dz = _tb.z - _ta.z, L = Math.hypot(dx, dy, dz);
      jet.visible = true; jet.position.copy(_ta); jet.quaternion.setFromUnitVectors(_yup, _ydir.set(dx / L, dy / L, dz / L));
      const fl = 1 + 0.15 * Math.sin(t * 40); jet.scale.set(fl, L, fl);
      if (Math.random() < 0.6 * FR) addPart(tgt[0] + rnd(-0.5, 0.5), 0.3, dist - tgt[2] + rnd(-0.5, 0.5), rnd(-1.5, 1.5), rnd(1, 3), rnd(-1.5, 1.5), rnd(0.4, 0.7), jet === R.fire ? pick([0xff8a2a, 0xffd060, 0xff5a1a]) : pick([0x9ff4ff, 0xe8ffff, 0x7ab8dc]), rnd(0.07, 0.13), jet === R.fire ? 2 : -4, true);
    }
  }
};
// fire in a lane: it lands at aI and keeps burning until you are past
function ybFireMB(m) {
  m.cyl(16, 0x1a1214, 0, 0.012, 0, 1.25, 0.02);
  for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; m.rock(900 + k, k & 1 ? 0x3a3040 : 0x2a2230, Math.cos(a) * 1.0, 0.04, Math.sin(a) * 1.0, 0.2, 0.08, 0.18); }
}
function ybFlames() { const m = new MB(); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, r = k ? 0.55 : 0; m.glow(G.cone6, k & 1 ? 0xff6a1a : 0xff9a2a, Math.cos(a) * r, 0.9, Math.sin(a) * r, 0.42, 1.8 + hash(k + 40) * 0.9, 0.42); m.glow(G.cone6, 0xffe08a, Math.cos(a) * r * 0.8, 0.6, Math.sin(a) * r * 0.8, 0.22, 1.1, 0.22); } return m.done(); }
TRAP_OBJ.yb_fire = () => {
  const g = new THREE.Group(), scorch = litObj('yb:scorch', ybFireMB, false), fl = new THREE.Mesh(cached('yb:flames', ybFlames).glow, MAT.glow), mk = crMarkObj();
  g.add(scorch, fl, mk); Object.assign(g.userData, { scorch, fl, mk }); return g;
};
TRAP_AN.yb_fire = (o, a) => {
  const U = o.obj.userData, t = o.tr, on = a <= t.aI, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  TRAP_AN.cr_markvis(t.mkO || (t.mkO = { obj: U.mk, tr: { aI: t.aI } }), a);
  U.scorch.visible = on; U.fl.visible = on && a > -8;
  if (!on) return;
  if (!t.lit) { t.lit = true; sfx('ember'); sfx('thud'); addShake(3); buzz(25); }
  const f = 1 + 0.12 * Math.sin(time * 23) + 0.08 * Math.sin(time * 37); U.fl.scale.set(1 + 0.06 * Math.sin(time * 19), f * clamp((t.aI - a) / 3 + 0.3, 0.3, 1), 1 + 0.06 * Math.cos(time * 21)); U.fl.rotation.y = time * 0.8;
  if (Math.random() < 0.7 * FR) addPart(x + rnd(-0.8, 0.8), rnd(0.3, 1.5), zc + rnd(-0.8, 0.8), rnd(-0.4, 0.4), rnd(2, 4), rnd(-0.4, 0.4), rnd(0.4, 0.8), pick([0xff8a2a, 0xffd060, 0xff5a1a]), rnd(0.06, 0.12), 1.5, true);
};
// the ice ridge: crystals grow across the road from the giant's side, finished by aS
function ybCrystalRow() {
  const m = new MB();
  for (let i = 0; i < 15; i++) {
    const x = -4.7 + i * 0.67, h = 0.62 + hash(i + 500) * 0.25;
    m.cone(6, i & 1 ? YB.crys : YB.crys2, x, h / 2, (hash(i + 501) - 0.5) * 0.35, 0.3, h, (hash(i + 502) - 0.5) * 0.3, 0, (hash(i + 503) - 0.5) * 0.4);
    m.cone(6, 0xc8f0ff, x + 0.18, 0.2, 0.15, 0.13, 0.4, 0.2, 0, -0.5).cone(6, 0xa8d8f0, x - 0.16, 0.18, -0.12, 0.12, 0.34, -0.25, 0, 0.5);
    m.glow(G.cone6, YB.cry, x, h * 0.42, 0, 0.12, h * 0.75, 0.12);
  }
  m.box(0xd8f4ff, 0, 0.03, 0, 9.6, 0.06, 1.0);
  return m.done();
}
Object.assign(OBK, {
  yb_fire: { t: 'wall', h1: 9, d: 2.0, hw: 1.05, nofit: true }, yb_frost: { t: 'low', h1: 0.85, d: 1.0, hw: 1.3, nofit: true }, yb_flame: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.3, nofit: true },
  yb_frostvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, yb_flamevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['yb_frost', 'yb_flame'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { yb_fire: '↔ ATEŞTEN KAÇ', yb_frost: '↑ BUZ SIRTI · ZIPLA', yb_flame: '↓ ALEVİN ALTINDAN KAY' });
TRAP_OBJ.yb_frostvis = () => { const g = new THREE.Group(), c = makeModel(cached('yb:icerow', ybCrystalRow), true, MAT.vcOb); g.add(c); g.userData.c = c; return g; };
TRAP_AN.yb_frostvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = clamp((t.aS + 14 - a) / 14, 0, 1), out = a < -4 ? clamp((-4 - a) / 8, 0, 1) : 0;
  U.c.visible = e > 0 && out < 1;
  // grown from the giant's side: a clip that moves across (scale x anchored at that side), and the whole row rises
  const sd = t.side || 1, w = Math.max(0.02, e);
  U.c.scale.set(w, smooth(Math.min(1, e * 1.4)) * (1 - out), 1); U.c.position.set(sd * 4.8 * (1 - w), -out * 0.3, 0);
  if (e > 0 && e < 1 && Math.random() < 0.6 * FR) addPart(sd * (4.8 - 9.6 * e), 0.3, (o.z1 + o.z2) / 2 + rnd(-0.4, 0.4), rnd(-1, 1), rnd(1, 2.5), rnd(-0.5, 0.5), rnd(0.4, 0.7), pick([0xe8ffff, 0x9ff4ff, 0xc8f0ff]), rnd(0.06, 0.1), -5, true);
  if (!t.done && e >= 1) { t.done = true; sfx('shard'); addShake(1.5); }
};
function ybFlameJet() {   // a jet of fire from the big head, down to head height and straight across the road
  const m = new MB();
  for (let i = 0; i < 6; i++) { const f = i / 5; m.glow(G.cyl8, i & 1 ? 0xff7a2a : 0xff9a3a, f * 2.0, 6.2 - f * 4.6, 0, 0.42 - f * 0.08, 1.05, 0.42 - f * 0.08, 0, 0, 0.41); }
  for (let i = 0; i < 12; i++) { const x = 2.4 + i * 0.75, r = 0.36 + 0.08 * Math.sin(i * 1.7); m.glow(G.sph, i & 1 ? 0xff6a1a : 0xff9a2a, x, 1.58 + 0.06 * Math.sin(i * 2.3), (hash(i + 70) - 0.5) * 0.2, 0.46, r, r); m.glow(G.sph, 0xffe08a, x, 1.58, 0, 0.36, r * 0.5, r * 0.5); }
  return m.done();
}
TRAP_OBJ.yb_flamevis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(-YB_X, 0, 0); piv.add(new THREE.Mesh(cached('yb:flamejet', ybFlameJet).glow, MAT.glow)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.yb_flamevis = (o, a) => {
  const e = crSweepAn(o, a, () => { sfx('ember'); addShake(2); });
  const U = o.obj.userData; U.piv.visible = a < o.tr.aS + 16 && a > -6;
  U.piv.scale.set(1, 1 + 0.08 * Math.sin(time * 31), 1 + 0.1 * Math.sin(time * 27));
  if (U.piv.visible && Math.random() < 0.8 * FR) { const sd = o.obj.scale.x < 0 ? 1 : -1, xx = rnd(-ROAD_HALF, ROAD_HALF); if (e > 0.95) addPart(xx, rnd(1.3, 1.9), (o.z1 + o.z2) / 2 + rnd(-0.4, 0.4), rnd(-0.5, 0.5), rnd(0.5, 2), rnd(-0.5, 0.5), rnd(0.3, 0.6), pick([0xff8a2a, 0xffd060]), rnd(0.06, 0.11), 1, true); }
};
