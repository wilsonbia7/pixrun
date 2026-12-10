/* ---------- the hero: a hooded wanderer. Pointed hood with a dark face and two warm eyes, a shoulder mantle, a two-piece cape that
   streams in the wind, a long crimson scarf (two cloth tails simulated each frame), wrapped legs, a small lantern at the hip ---------- */
// ASSET SLOT (hero): articulated parts in RIG (root › spin › off › body › hips › torso › neck › head; shoulders/elbows, hips/knees;
// cape halves capeL/capeR with lower flaps capeL2/capeR2, lantern); the scarf tails are dynamic ribbons in world space (SCARF);
// standing top 1.45 m (STAND_TOP 1.45), the knee slide stays under ROLL_TOP 1.0; built in metres (RIG_S = 1).
const HERO = { cloak: 0x434b6e, cloak2: 0x5b6590, cloakIn: 0x1d1d33, trim: 0xc89b45, voidC: 0x05040a, eye: 0xffe0a0, scarf: 0xc0243c, scarf2: 0xf05048, scarfD: 0x6e1226,
  wrap: 0xc9b690, wrapD: 0x8f7f62, boot: 0x3a2a26, pants: 0x25233a, belt: 0x4a3326, metal: 0x34303e, lamp: 0xffc062 };
const JELLY = { red: HERO.scarf, blue: 0x8c8496, green: 0xb7ab92, ink: 0x120d1c };   // particle colours of the old slime hooks: scarf red, cool dust, warm dust
const SL_HB = 0.7, FLIP_PIV = 0.74, SIDE_T = 0.4;    // hip height; flips and side rolls turn around the tucked body's centre
const HILITE = curveMat(new THREE.MeshBasicMaterial({ vertexColors: true }), { GLOW_A: '0.25' });
function limbGeo(r, len) { const g = new THREE.CapsuleGeometry(r, len, 4, 10); g.translate(0, -len / 2, 0); return g; }
function buildWanderer() {
  const meshes = [], jelly = [];
  const solid = (grp, fn) => {
    const m = new MB(); fn(m); const d = m.done(), g = new THREE.Group();
    if (d.lit) { const me = new THREE.Mesh(d.lit, MAT.vcRig); me.castShadow = true; g.add(me); meshes.push(me); }
    if (d.glow) g.add(new THREE.Mesh(d.glow, HILITE));
    grp.add(g); return g;
  };
  const root = new THREE.Group(), spin = new THREE.Group(), off = new THREE.Group(), body = new THREE.Group();
  spin.position.y = FLIP_PIV; off.position.y = -FLIP_PIV; root.add(spin); spin.add(off); off.add(body);
  const hips = new THREE.Group(); hips.position.y = SL_HB; body.add(hips);
  solid(hips, (m) => {
    m.box(HERO.pants, 0, 0.0, 0, 0.27, 0.15, 0.18).box(HERO.belt, 0, 0.065, 0, 0.29, 0.05, 0.2);
    m.box(HERO.belt, -0.16, -0.02, 0.02, 0.07, 0.12, 0.12).box(HERO.trim, -0.16, 0.01, -0.045, 0.03, 0.03, 0.01);   // satchel on the left hip
  });
  const torso = new THREE.Group(); torso.position.y = 0.04; hips.add(torso);
  solid(torso, (m) => {
    m.geo(G.tcyl12, HERO.cloak, 0, 0.2, 0, 0.18, 0.42, 0.12, PI, 0, 0);
    // shoulder mantle with a gold hem, hanging from the hood
    m.geo(G.cone12, HERO.cloak2, 0, 0.335, 0.005, 0.28, 0.27, 0.23);
    m.geo(G.cyl16, HERO.trim, 0, 0.205, 0.005, 0.283, 0.022, 0.233);
    m.geo(G.cone12, HERO.cloakIn, 0, 0.19, 0.005, 0.262, 0.02, 0.215, PI, 0, 0);
  });
  // a small jetpack shown only with the power-up
  const pack = solid(torso, (m) => {
    m.box(HERO.metal, 0, 0.22, 0.2, 0.3, 0.3, 0.12).box(HERO.trim, 0, 0.38, 0.2, 0.3, 0.04, 0.13);
    for (const s of [-1, 1]) m.cyl(8, HERO.metal, 0.1 * s, 0.05, 0.22, 0.05, 0.1).cyl(8, 0x585266, 0.1 * s, 0.24, 0.27, 0.045, 0.22);
    m.gbox(HERO.lamp, 0, 0.28, 0.262, 0.06, 0.03, 0.01);
  });
  pack.visible = false;
  const neck = new THREE.Group(); neck.position.y = 0.42; torso.add(neck);
  const head = new THREE.Group(); neck.add(head);
  solid(head, (m) => {
    m.geo(G.sphHi, HERO.cloak, 0, 0.135, 0.02, 0.16, 0.18, 0.185, 0, 0, 0, 0, true);
    m.geo(G.cone12, HERO.cloak, 0, 0.27, 0.0, 0.11, 0.17, 0.12, -0.32, 0, 0, 0, true);   // a peak over the brow gives the hood its point
    m.geo(G.cone12, HERO.cloak, 0, 0.0, 0.11, 0.17, 0.2, 0.1, PI - 0.25, 0, 0, 0, true);  // the back of the hood drapes onto the shoulders
    m.geo(G.sphHi, HERO.voidC, 0, 0.115, -0.105, 0.112, 0.125, 0.08, 0, 0, 0, 0, true);  // the dark face
    m.geo(G.torus, HERO.cloak2, 0, 0.12, -0.13, 0.118, 0.133, 0.09);                     // rim of the hood opening
    m.gbox(HERO.eye, -0.042, 0.125, -0.19, 0.034, 0.016, 0.01).gbox(HERO.eye, 0.042, 0.125, -0.19, 0.034, 0.016, 0.01);
  });
  // scarf wrap and knot (the long tails are simulated, see SCARF)
  const knot = new THREE.Group(); knot.position.set(0, 0.0, 0.1); neck.add(knot);
  solid(neck, (m) => {
    m.geo(G.torus, HERO.scarf, 0, 0.0, 0.0, 0.125, 0.125, 0.15, PI / 2, 0, 0);
    m.geo(G.torus, HERO.scarfD, 0, -0.035, 0.0, 0.135, 0.135, 0.11, PI / 2, 0, 0);
    m.sph(HERO.scarf, 0, -0.005, 0.12, 0.055, 0.05, 0.045, true);
  });
  G.armU = limbGeo(0.052, 0.17); G.armL = limbGeo(0.046, 0.15); G.legU = limbGeo(0.072, 0.24); G.legL = limbGeo(0.06, 0.22);
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.2 * s, 0.35, 0); torso.add(sh);
    solid(sh, (m) => m.geo(G.armU, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const el = new THREE.Group(); el.position.y = -0.25; sh.add(el);
    solid(el, (m) => {
      m.geo(G.armL, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
      m.cyl(8, HERO.wrap, 0, -0.12, 0, 0.05, 0.08).cyl(8, HERO.wrapD, 0, -0.165, 0, 0.051, 0.012);
      m.sph(HERO.wrap, 0, -0.225, -0.01, 0.05, 0.055, 0.045, true);
    });
    return [sh, el];
  };
  const leg = (s) => {
    const hp = new THREE.Group(); hp.position.set(0.095 * s, -0.04, 0); hips.add(hp);
    solid(hp, (m) => m.geo(G.legU, HERO.pants, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const kn = new THREE.Group(); kn.position.y = -0.33; hp.add(kn);
    solid(kn, (m) => {
      m.geo(G.legL, HERO.wrap, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
      for (let i = 0; i < 4; i++) m.cyl(8, HERO.wrapD, 0, -0.04 - i * 0.055, 0, 0.063, 0.012, 0.18 * (i % 2 ? 1 : -1), 0, 0);   // bandage turns
      m.box(HERO.boot, 0, -0.29, -0.03, 0.11, 0.1, 0.2).box(HERO.boot, 0, -0.335, -0.035, 0.12, 0.03, 0.23);
    });
    return [hp, kn];
  };
  const [shL, elL] = arm(-1), [shR, elR] = arm(1), [hpL, knL] = leg(-1), [hpR, knR] = leg(1);
  // cape: two halves hinged across the upper back, each with a lower flap that lags behind (so the cloth bends as it streams)
  const cape = new THREE.Group(); cape.position.set(0, 0.35, 0.11); torso.add(cape);
  const half = (s) => {
    const up = new THREE.Group(); up.position.x = 0.075 * s; cape.add(up);
    solid(up, (m) => { m.box(HERO.cloak, 0.072 * s, -0.17, 0, 0.17, 0.36, 0.025); m.box(HERO.cloakIn, 0.072 * s, -0.17, -0.015, 0.16, 0.35, 0.01); });
    const strips = [];
    [[0.03, 0.27], [0.085, 0.33], [0.14, 0.22]].forEach(([x, L], i) => {
      const lo = new THREE.Group(); lo.position.set(x * s, -0.35, 0); up.add(lo);
      solid(lo, (m) => {
        m.box(i === 1 ? HERO.cloak2 : HERO.cloak, 0, -L / 2, 0, 0.058, L, 0.024); m.box(HERO.cloakIn, 0, -L / 2, -0.014, 0.052, L - 0.01, 0.008);
        m.box(HERO.trim, 0, -L + 0.012, 0.003, 0.058, 0.022, 0.028);
      });
      strips.push(lo);
    });
    return [up, strips];
  };
  const [capeL, capeL2] = half(-1), [capeR, capeR2] = half(1);
  // lantern on the right hip: swings on its hook, warm glow
  const lantern = new THREE.Group(); lantern.position.set(0.19, 0.0, 0.05); hips.add(lantern);
  solid(lantern, (m) => {
    m.box(HERO.metal, 0, -0.05, 0, 0.012, 0.1, 0.012);
    m.box(HERO.metal, 0, -0.115, 0, 0.085, 0.018, 0.085).box(HERO.metal, 0, -0.235, 0, 0.09, 0.02, 0.09);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(HERO.metal, 0.036 * x, -0.175, 0.036 * z, 0.012, 0.11, 0.012);
    m.cone(8, HERO.metal, 0, -0.095, 0, 0.05, 0.035);
  });
  const lm = new MB(); lm.gsph(HERO.lamp, 0, -0.175, 0, 0.042).gsph(0xfff4d0, 0, -0.175, 0, 0.022);
  const core = new THREE.Mesh(lm.done().glow, MAT.glow); lantern.add(core);
  const fm = new MB();
  for (const s of [-1, 1]) { fm.glow(G.cone8, 0xffb03f, 0.1 * s, -0.13, 0.22, 0.065, 0.38, 0.065, PI, 0, 0).glow(G.cone8, 0xfff1a8, 0.1 * s, -0.04, 0.22, 0.038, 0.2, 0.038, PI, 0, 0); }
  const flames = new THREE.Mesh(fm.done().glow, MAT.glow); flames.visible = false; torso.add(flames);
  const mg = new MB();
  mg.box(0xff4f6d, -0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0, -0.03, 0, 0.25, 0.07, 0.07);
  mg.gbox(0xffffff, -0.09, 0.2, 0, 0.075, 0.05, 0.075).gbox(0xffffff, 0.09, 0.2, 0, 0.075, 0.05, 0.075);
  const magnet = makeModel(mg.done()); magnet.position.y = 1.85; magnet.visible = false; root.add(magnet);
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(0.98, 1), MAT.shield); shield.position.y = 0.74; shield.visible = false; root.add(shield);
  root.updateMatrixWorld(true);
  return { root, spin, body, hips, torso, neck, head, knot, shL, elL, shR, elR, hpL, knL, hpR, knR, cape, capeL, capeL2, capeR, capeR2, lantern, core, flames, pack, magnet, shield, meshes, jelly };
}
// the scarf: two cloth tails (verlet chains) drawn as ribbons in world space; wind is the run speed, they trail, flutter and twist
const SCARF = { tails: [], mat: null };
function makeScarfTail(n, seg, w) {
  const pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const c1 = new THREE.Color(HERO.scarf), c2 = new THREE.Color(HERO.scarf2), cg = new THREE.Color(HERO.trim), cd = new THREE.Color(HERO.scarfD);
  for (let i = 0; i < n; i++) {
    const c = i === n - 3 || i === n - 5 ? cg : i % 4 === 1 ? c2 : c1;
    for (let k = 0; k < 2; k++) { const cc = k ? c.clone().lerp(cd, 0.35) : c; col.set([cc.r, cc.g, cc.b], (i * 2 + k) * 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  const me = new THREE.Mesh(g, SCARF.mat); me.frustumCulled = false; me.castShadow = true; scene.add(me);
  return { n, seg, w, p: new Float32Array(n * 3), o: new Float32Array(n * 3), me, g, ok: false };
}
function initScarf() {
  SCARF.mat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp, side: THREE.DoubleSide });
  SCARF.mat.onBeforeCompile = bendPatch;
  SCARF.tails = [makeScarfTail(12, 0.1, 0.14), makeScarfTail(8, 0.09, 0.105)];
}
