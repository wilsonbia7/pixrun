# v4-2 · the hero becomes a Hun horse archer on foot: felt cap with a fur brim and a black horsetail plume, a leather kaftan crossed over the
# chest with a knee-length split skirt, a belt of bronze plaques, a composite recurve bow across the back, a quiver at the right hip, tall
# soft boots. No armour. The long crimson scarf is gone (its stretching chain drew the thin line through the frame); the only loose parts
# left are the kaftan skirt and the plume, and both are fixed-length joints: they swing, they cannot stretch.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def cut(a, b, new):
    global s
    assert s.count(a) == 1, ('cut start', a[:80])
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + new + s[j:]

cut("/* ---------- the hero: a hooded wanderer in a long robe", "const JELLY = {", """/* ---------- the hero: a Hun horse archer on foot. A rounded felt cap with a fur brim, ear flaps and a black horsetail plume, a leather
   kaftan crossed over the chest (left over right) and split below the belt, a belt of bronze plaques, a composite recurve bow slung across
   the back, a quiver of arrows at the right hip, tall soft boots. No armour. Loose parts: the kaftan skirt and the plume, both fixed-length
   joints (they swing, they never stretch) ---------- */
// ASSET SLOT (hero): articulated parts in RIG (root › spin › off › body › hips › torso › neck › head; shoulders/elbows, hips/knees;
// the quiver is the swinging hip piece (RIG.lantern); RIG.plume holds the four plume links; RIG.bow the bow); the kaftan skirt (ROBE) is a
// cloth mesh hung from the belt; standing top 1.45 m (STAND_TOP 1.45, the cap's finial reaches 1.5), the tucked ground roll stays under
// ROLL_TOP 1.0; built in metres (RIG_S = 1).
const HERO = { cloak: 0x7a4a2e, cloak2: 0x8c5a36, cloakD: 0x4e2e1c, cloakIn: 0x2a1a12, trim: 0xc89b45, voidC: 0x05040a, eye: 0x1a1210, scarf: 0x9e2c26, scarf2: 0xd06a3a, scarfD: 0x5a1a16,
  wrap: 0xc89266, wrapD: 0xa06e4a, boot: 0x2e2018, pants: 0x3a3446, belt: 0x3a2418, metal: 0xa8884a, lamp: 0xffb850,
  skin: 0xc89266, skinD: 0xa06e4a, fur: 0x6e5238, furD: 0x4a3626, hair: 0x1c1512, hair2: 0x3e3026, bow: 0x6a3a1e, bowB: 0xe0d0a8, string: 0xe8dcc0, felt: 0x9e2c26, feather: 0xe8e0d0, shaft: 0xb89a6a };
""")
cut("function buildWanderer() {", "// the robe: a cloth skirt hung from the belt", r"""function buildWarrior() {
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
    m.geo(G.cyl12, HERO.cloakD, 0, 0.02, 0, 0.155, 0.12, 0.125).geo(G.cyl12, HERO.belt, 0, 0.075, 0, 0.172, 0.052, 0.138);   // kaftan waist, belt
    for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; if (Math.abs(a - PI * 1.5) < 0.3) continue; m.box(HERO.metal, Math.cos(a) * 0.174, 0.075, Math.sin(a) * 0.14, 0.032, 0.036, 0.012, 0, PI / 2 - a, 0); }   // bronze plaques
    m.box(HERO.trim, 0, 0.075, -0.142, 0.07, 0.05, 0.014).box(HERO.metal, 0, 0.075, -0.15, 0.03, 0.02, 0.008);   // the buckle
    m.box(HERO.belt, -0.11, 0.0, 0.13, 0.016, 0.08, 0.01).box(HERO.metal, -0.11, -0.045, 0.132, 0.024, 0.02, 0.012);   // a short strap with the ember stone
  });
  const torso = new THREE.Group(); torso.position.y = 0.06; hips.add(torso);
  solid(torso, (m) => {
    m.geo(G.tcyl12, HERO.cloak, 0, 0.2, 0, 0.165, 0.42, 0.125, PI, 0, 0);                         // the kaftan, broad at the shoulders
    m.sph(HERO.cloak, -0.15, 0.36, 0, 0.075, 0.07, 0.085, true).sph(HERO.cloak, 0.15, 0.36, 0, 0.075, 0.07, 0.085, true);
    m.box(HERO.fur, 0.025, 0.23, -0.124, 0.075, 0.38, 0.024, 0, 0, -0.42).box(HERO.trim, 0.06, 0.23, -0.134, 0.014, 0.38, 0.01, 0, 0, -0.42);   // the crossed front, fur-edged
    m.box(HERO.cloakD, 0, 0.18, 0.124, 0.17, 0.26, 0.01);                                          // a darker back panel
    m.box(HERO.belt, 0.0, 0.22, 0.132, 0.03, 0.52, 0.01, 0, 0, -0.78);                              // the bow sling across the back
    m.geo(G.torus, HERO.fur, 0, 0.42, 0, 0.105, 0.105, 0.14, PI / 2, 0, 0);                          // fur collar
  });
  // the bow: an asymmetric composite recurve (the upper limb longer), bone plates at the grip and at the ears, slung across the back
  const bow = new THREE.Group(); bow.position.set(0.0, 0.22, 0.158); bow.rotation.set(0, 0, 0.82); torso.add(bow);
  solid(bow, (m) => {
    const N = 16, LU = 0.6, LD = 0.5;
    const pt = (u) => { const a = Math.abs(u), L = u > 0 ? LU : LD; let v = -0.16 * Math.pow(a, 1.6); if (a > 0.82) v += 1.7 * (a - 0.82) * (a - 0.82); return [u * L, v + 0.06]; };
    for (let i = 0; i < N; i++) {
      const u0 = -1 + (2 * i) / N, u1 = u0 + 2 / N, a = Math.abs((u0 + u1) / 2), A = pt(u0), B = pt(u1);
      m.beam(a > 0.84 ? HERO.bowB : a < 0.12 ? HERO.belt : HERO.bow, [A[0], A[1], 0], [B[0], B[1], 0], a < 0.12 ? 0.04 : 0.032 - a * 0.012);
    }
    for (const u of [-0.22, 0.22]) { const A = pt(u); m.box(HERO.bowB, A[0], A[1] + 0.004, 0.012, 0.07, 0.012, 0.012, 0, 0, u > 0 ? -0.08 : 0.08); }
    const T0 = pt(-1), T1 = pt(1); m.beam(HERO.string, [T0[0], T0[1], 0], [T1[0], T1[1], 0], 0.009);
  });
  const neck = new THREE.Group(); neck.position.y = 0.43; torso.add(neck);
  const head = new THREE.Group(); head.scale.setScalar(0.84); neck.add(head);
  solid(head, (m) => {
    m.cyl(8, HERO.skinD, 0, 0.0, 0, 0.058, 0.09);
    m.geo(G.sphHi, HERO.skin, 0, 0.13, 0, 0.13, 0.15, 0.14, 0, 0, 0, 0, true);
    m.sph(HERO.skinD, 0, 0.115, -0.135, 0.028, 0.04, 0.03, true);                                  // nose
    for (const s of [-1, 1]) {
      m.box(HERO.eye, 0.048 * s, 0.142, -0.128, 0.034, 0.015, 0.012);                               // narrow dark eyes
      m.box(HERO.hair, 0.05 * s, 0.17, -0.127, 0.044, 0.013, 0.012, 0, 0, 0.14 * s);                 // brows
      m.box(HERO.hair, 0.034 * s, 0.078, -0.13, 0.05, 0.014, 0.014, 0, 0, -0.38 * s);                // a long thin moustache
      m.box(HERO.fur, 0.128 * s, 0.1, 0.012, 0.04, 0.14, 0.09, 0, 0, 0.1 * s);                       // the cap's ear flaps
    }
    m.geo(G.torus, HERO.fur, 0, 0.2, 0, 0.14, 0.14, 0.12, PI / 2, 0, 0);                              // fur brim
    m.geo(G.cone12, HERO.felt, 0, 0.28, 0.012, 0.132, 0.18, 0.132, -0.08, 0, 0, 0, true);             // the felt cap, leaning a little back
    m.sph(HERO.metal, 0, 0.375, 0.02, 0.022, 0.022, 0.022, true).box(HERO.trim, 0, 0.245, -0.11, 0.032, 0.03, 0.01, -0.5, 0, 0);
  });
  // the horsetail plume: a bronze holder at the back of the cap and four links of black horsehair (spring-driven in plumeStep)
  const pr = new THREE.Group(); pr.position.set(0, 0.335, 0.055); pr.rotation.x = -0.5; head.add(pr);
  solid(pr, (m) => m.cyl(8, HERO.metal, 0, -0.01, 0, 0.022, 0.05));
  const plume = []; let par = pr;
  const PW = [0.04, 0.058, 0.062, 0.05];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.y = i ? -0.11 : -0.03; par.add(g);
    const w = PW[i];
    solid(g, (m) => {
      m.box(HERO.hair, 0, -0.056, 0, w, 0.12, w * 0.7);                                             // the body of the tail
      for (const s of [-1, 1]) m.box(i & 1 ? HERO.hair2 : HERO.hair, s * w * 0.42, -0.058, w * 0.1, w * 0.32, 0.118, w * 0.36, 0, 0, s * 0.06);   // loose strands
      if (i === 3) for (let k = -1; k <= 1; k++) m.box(k ? HERO.hair : HERO.hair2, k * 0.018, -0.14, 0, 0.016, 0.07, 0.02, 0, 0, k * 0.22);    // the tip parts into strands
    });
    plume.push(g); par = g;
  }
  const knot = new THREE.Group(); knot.position.set(0, 0.0, 0.1); neck.add(knot);   // (the old scarf anchor; nothing hangs from it now)
  G.armU = limbGeo(0.048, 0.17, 0.042); G.armL = limbGeo(0.042, 0.15, 0.036); G.legU = limbGeo(0.07, 0.25, 0.058); G.legL = limbGeo(0.054, 0.23, 0.045);
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.19 * s, 0.34, 0); torso.add(sh);
    solid(sh, (m) => m.geo(G.armU, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
    solid(el, (m) => {
      m.geo(G.armL, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
      m.cyl(8, HERO.cloakD, 0, -0.1, 0, 0.047, 0.11).cyl(8, HERO.trim, 0, -0.045, 0, 0.049, 0.012);   // leather bracer
      m.sph(HERO.skin, 0, -0.2, -0.008, 0.042, 0.05, 0.038, true);
    });
    return [sh, el];
  };
  const leg = (s) => {
    const hp = new THREE.Group(); hp.position.set(0.085 * s, -0.03, 0); hips.add(hp);
    solid(hp, (m) => m.geo(G.legU, HERO.pants, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const kn = new THREE.Group(); kn.position.y = -0.33; hp.add(kn);
    solid(kn, (m) => {
      m.geo(G.legL, HERO.boot, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);                                // tall soft boot
      m.cyl(8, HERO.furD, 0, 0.0, 0, 0.066, 0.05).cyl(8, HERO.trim, 0, -0.03, 0, 0.06, 0.01);         // boot top
      m.geo(G.sphHi, HERO.boot, 0, -0.3, -0.04, 0.062, 0.058, 0.12, 0, 0, 0, 0, true).sph(HERO.boot, 0, -0.285, -0.155, 0.032, 0.03, 0.035, true);   // foot, turned-up toe
      m.box(HERO.belt, 0, -0.345, -0.04, 0.1, 0.02, 0.21);
    });
    return [hp, kn];
  };
  const [shL, elL] = arm(-1), [shR, elR] = arm(1), [hpL, knL] = leg(-1), [hpR, knR] = leg(1);
  // the quiver at the right hip: a leather case on a strap, arrows with red and white fletching; it swings like the old lantern did
  const lantern = new THREE.Group(); lantern.position.set(0.21, 0.05, 0.07); hips.add(lantern);
  const qv = new THREE.Group(); qv.rotation.set(-0.18, 0, -0.1); lantern.add(qv);
  solid(qv, (m) => {
    m.box(HERO.belt, 0, -0.02, 0, 0.022, 0.07, 0.012);
    m.cyl(8, HERO.cloakD, 0, -0.21, 0, 0.056, 0.34).cyl(8, HERO.trim, 0, -0.06, 0, 0.06, 0.02).cyl(8, HERO.trim, 0, -0.33, 0, 0.06, 0.02).cyl(8, HERO.belt, 0, -0.385, 0, 0.05, 0.03);
    for (let k = 0; k < 5; k++) { const x = ((k % 3) - 1) * 0.022, z = k < 3 ? -0.014 : 0.016; m.box(HERO.shaft, x, 0.0, z, 0.008, 0.12, 0.008).box(k % 2 ? HERO.feather : HERO.felt, x, 0.065, z, 0.006, 0.075, 0.03); }
  });
  const lm = new MB(); lm.gsph(HERO.lamp, 0, 0, 0, 0.022).gsph(0xfff4d0, 0, 0, 0, 0.011);
  const core = new THREE.Mesh(lm.done().glow, MAT.glow); core.position.set(-0.11, -0.065, 0.134); hips.add(core);   // the ember stone on the belt
  const pack = solid(torso, (m) => {   // a small jetpack shown only with the flight power-up (V4-4 replaces it with the Zümrüdüanka)
    m.box(HERO.metal, 0, 0.22, 0.22, 0.28, 0.28, 0.12).box(HERO.trim, 0, 0.37, 0.22, 0.28, 0.04, 0.13);
    for (const s of [-1, 1]) m.cyl(8, HERO.metal, 0.1 * s, 0.06, 0.24, 0.05, 0.1).cyl(8, 0x585266, 0.1 * s, 0.24, 0.29, 0.045, 0.22);
    m.gbox(HERO.lamp, 0, 0.28, 0.282, 0.06, 0.03, 0.01);
  });
  pack.visible = false;
  const fm = new MB();
  for (const s of [-1, 1]) { fm.glow(G.cone8, 0xffb03f, 0.1 * s, -0.12, 0.24, 0.065, 0.38, 0.065, PI, 0, 0).glow(G.cone8, 0xfff1a8, 0.1 * s, -0.03, 0.24, 0.038, 0.2, 0.038, PI, 0, 0); }
  const flames = new THREE.Mesh(fm.done().glow, MAT.glow); flames.visible = false; torso.add(flames);
  const mg = new MB();
  mg.box(0xff4f6d, -0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0, -0.03, 0, 0.25, 0.07, 0.07);
  mg.gbox(0xffffff, -0.09, 0.2, 0, 0.075, 0.05, 0.075).gbox(0xffffff, 0.09, 0.2, 0, 0.075, 0.05, 0.075);
  const magnet = makeModel(mg.done()); magnet.position.y = 1.85; magnet.visible = false; root.add(magnet);
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(0.98, 1), MAT.shield); shield.position.y = 0.74; shield.visible = false; root.add(shield);
  root.updateMatrixWorld(true);
  return { root, spin, off, body, hips, torso, neck, head, knot, shL, elL, shR, elR, hpL, knL, hpR, knR, lantern, core, flames, pack, magnet, shield, meshes, jelly, plume, plumeR: pr, bow };
}
""")
# the kaftan skirt: knee length, leather with a gold line and a fur hem, a gold edge down the front opening
rep("const ROBE = { C: 20, R: 7, L: 0.56,", "const ROBE = { C: 20, R: 7, L: 0.34,")
rep("""  const cA = new THREE.Color(HERO.cloak), cB = new THREE.Color(HERO.cloakD), cT = new THREE.Color(HERO.trim), tmp = new THREE.Color();
  for (let j = 0; j <= C; j++) for (let r = 0; r < R; r++) {
    const i = j * R + r; tmp.copy(j % 2 ? cB : cA).lerp(cA, j % 2 ? 0.45 : 0);
    if (r >= R - 2) { tmp.copy(cT); if (j % 4 >= 2) tmp.multiplyScalar(0.72); }   // a crisp gold band at the hem, patterned
    else if (r === R - 3) tmp.multiplyScalar(0.85);""",
"""  const cA = new THREE.Color(HERO.cloak), cB = new THREE.Color(HERO.cloakD), cT = new THREE.Color(HERO.trim), cF = new THREE.Color(HERO.fur), tmp = new THREE.Color();
  for (let j = 0; j <= C; j++) for (let r = 0; r < R; r++) {
    const i = j * R + r; tmp.copy(j % 2 ? cB : cA).lerp(cA, j % 2 ? 0.6 : 0);
    if (j === C / 2) tmp.copy(cT).multiplyScalar(0.9);                                   // the front opening of the kaftan, gold-edged
    else if (r >= R - 2) { tmp.copy(cF); if (j % 2) tmp.multiplyScalar(0.8); }             // a crisp fur hem
    else if (r === R - 3) { tmp.copy(cT); if (j % 4 >= 2) tmp.multiplyScalar(0.72); }      // gold running into it""")
# no scarf tails any more (the robe keeps the shared cloth material)
rep("  SCARF.tails = [makeScarfTail(12, 0.1, 0.14), makeScarfTail(8, 0.09, 0.105)];", "  SCARF.tails = [];   // v4: the scarf is gone; the plume (plumeStep) and the kaftan skirt (ROBE) are the loose parts")
rep("MB_LOD = false; RIG = buildWanderer(); MB_LOD = true;", "MB_LOD = false; RIG = buildWarrior(); MB_LOD = true;")
rep("""function scarfStep(dt) {
  if (!SCARF.tails.length) return;""", """// the horsetail plume: four rigid links, each a damped spring on its own pitch; the run wind sweeps it back, a fall lifts it, a rise
// presses it down, a lane change swings it sideways; angles are clamped so it never folds into the head
const PLM = { a: [0.55, -0.2, -0.2, -0.2], v: [0, 0, 0, 0], z: 0, vz: 0, ly: 0, lx: 0 };
function plumeStep(dt) {
  const P = RIG && RIG.plume; if (!P) return;
  const menu = STATE === 'menu' || STATE === 'boot', run = STATE === 'run' && !PL.dead;
  const h = Math.min(dt, 1 / 30), vy = (PL.y - PLM.ly) / Math.max(dt, 1e-3), vx = (PL.x - PLM.lx) / Math.max(dt, 1e-3); PLM.ly = PL.y; PLM.lx = PL.x;
  const sf = run ? clamp((speed || 14) / 26, 0.4, 1.2) : 0.15;
  // link 0 leaves the cap backwards (never less than 1 rad from hanging straight down with the holder, so it clears the fur brim); the
  // other links curve down under their own weight unless the wind or a fall lifts them
  const air = PL.air && run ? clamp(-vy * 0.045, -0.35, 0.5) : 0;
  const t0 = (run ? 0.5 + 0.2 * sf : menu ? 0.55 + Math.sin(time * 0.7) * 0.06 : 0.55) + air, ti = (run ? -0.2 + 0.06 * sf : -0.26) + air * 0.4;
  const wob = run ? 0.14 * sf : 0.04;
  for (let i = 0; i < 4; i++) {
    const tgt = (i === 0 ? t0 : ti) + Math.sin(time * (9 + i * 2.5) - i * 0.9) * wob * (0.4 + i * 0.3);
    for (let k = 0; k < 2; k++) { PLM.v[i] += ((tgt - PLM.a[i]) * (160 - i * 25) - PLM.v[i] * 11) * h * 0.5; PLM.a[i] += PLM.v[i] * h * 0.5; }
    PLM.a[i] = clamp(PLM.a[i], i === 0 ? 0.5 : -0.6, i === 0 ? 1.6 : 0.5);
    P[i].rotation.x = -PLM.a[i];
  }
  PLM.vz += ((clamp(-vx * 0.04, -0.6, 0.6) - PLM.z) * 90 - PLM.vz * 9) * h; PLM.z += PLM.vz * h;
  P[0].rotation.z = clamp(PLM.z, -0.7, 0.7);
}
function scarfStep(dt) {
  plumeStep(dt);
  if (!SCARF.tails.length) return;""")
# words about the hero
rep("a hooded wanderer with a long crimson scarf and a small lantern runs three lanes", "a Hun horse archer with a felt cap, a horsetail plume and a bow on his back runs three lanes")
rep("past logs, collapsing bridges, laser bars and pits", "past logs, collapsing bridges, runaway wagons and pits")
rep("power-ups and a glitch monster chasing behind", "stone guardians, sky wolves and a shadow chasing behind")
rep("IDEA: a pocket arcade cabinet showing a lone wanderer's run through dusk-lit worlds.", "IDEA: a pocket arcade cabinet showing a lone archer's run through dusk-lit worlds.")
rep("// ledge grab: the jump came up a little short of a roof, the wanderer catches the edge", "// ledge grab: the jump came up a little short of a roof, the archer catches the edge")
rep("/* ===== Pixrun 3D · player (logic + articulated hooded wanderer), power-ups, Glitch ===== */", "/* ===== Pixrun 3D · player (logic + articulated Hun archer), power-ups, the Shadow ===== */")
rep("// flips are planned from the airtime left, so the wanderer always lands on its feet", "// flips are planned from the airtime left, so the archer always lands on his feet")

# the quiver swings the other way from the old lantern: the run wind and the stride push its foot back, never forward
rep("  Rg.lantern.rotation.set(clamp(LAN.x, -1.2, 1.4), 0, clamp(LAN.z, -0.8, 0.8));", "  Rg.lantern.rotation.set(-clamp(LAN.x, -1.2, 1.4) * 0.6, 0, clamp(LAN.z, -0.8, 0.8) * 0.6);")

open(p, 'w').write(s)
print('p16 ok')
