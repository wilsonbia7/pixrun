# v5-1 · the hero becomes a masked Kipchak (Cuman) warrior: a tall conical steel helmet with a gilded brow band and a spike that carries a
# red horsehair plume, a silver face mask with a moustache, a mail aventail falling to the shoulders, a lamellar cuirass of small steel plates
# over an ochre kaftan whose split skirt reaches the knees, layered lamellar shoulder guards, steel bracers, a belt of bronze plaques, a
# curved sabre at the left hip, the quiver at the right hip, the composite bow across the back, dark trousers, tall leather boots.
# The rig keeps every joint and name the animations use (RIG.head, RIG.plume, RIG.bow, RIG.lantern = the quiver, the ROBE skirt ...).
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

cut("/* ---------- the hero: a Hun horse archer on foot.", "const JELLY = {", """/* ---------- the hero: a masked Kipchak warrior on foot. A tall conical steel helmet with a gilded brow band, a spike and a red horsehair
   plume; a silver face mask with a moustache; a mail aventail to the shoulders; a lamellar cuirass of small steel plates over an ochre kaftan
   split below the belt; layered lamellar shoulder guards and steel bracers; a belt of bronze plaques, a curved sabre at the left hip, a
   quiver at the right hip, a composite bow across the back; dark trousers and tall leather boots. Loose parts: the kaftan skirt and the
   plume, both fixed-length joints (they swing, they never stretch) ---------- */
// ASSET SLOT (hero): articulated parts in RIG (root › spin › off › body › hips › torso › neck › head; shoulders/elbows, hips/knees;
// the quiver is the swinging hip piece (RIG.lantern); RIG.plume holds the four plume links; RIG.bow the bow); the kaftan skirt (ROBE) is a
// cloth mesh hung from the belt; standing top 1.45 m (STAND_TOP 1.45, the helmet spike reaches about 1.57), the tucked ground roll stays
// under ROLL_TOP 1.0; built in metres (RIG_S = 1).
const HERO = { cloak: 0xc27a2c, cloak2: 0x9a5622, cloakD: 0x8a4e1c, cloakIn: 0x2a1a12, trim: 0xd4a548, voidC: 0x05040a, eye: 0x0e1014, scarf: 0x9e2c26, scarf2: 0xd06a3a, scarfD: 0x5a1a16,
  wrap: 0xc89266, wrapD: 0xa06e4a, boot: 0x3a2618, pants: 0x34343c, belt: 0x3a2418, metal: 0xb8924a, lamp: 0xffb850,
  skin: 0xc89266, skinD: 0xa06e4a, fur: 0x2e1c14, furD: 0x4a3626, hair: 0xc0282c, hair2: 0x86181e, bow: 0x6a3a1e, bowB: 0xe0d0a8, string: 0xe8dcc0, felt: 0xa8302a, feather: 0xe8e0d0, shaft: 0xb89a6a,
  steel: 0xa2aab4, steel2: 0x8c949e, steelL: 0xccd3da, steelD: 0x5c636c, mail: 0x7e8690, mailD: 0x3e444c, mask: 0xc6cbd2, maskD: 0x99a0aa, moust: 0x262a30, lace: 0x4a2a1e, glove: 0x4a3020 };
// the mail aventail: an open cone hung from the helmet rim, the face left free for the mask (front ±54°), with a darker inside
G.avent = new THREE.CylinderGeometry(0.72, 1, 1, 32, 8, true, Math.PI + 0.95, Math.PI * 2 - 1.9);
G.aventIn = (() => { const h = G.avent.clone(), ix = h.index.array, n = h.attributes.normal.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; return h; })();
""")

cut("function buildWarrior() {", "// the robe: a cloth skirt hung from the belt", r"""function buildWarrior() {
  const meshes = [], jelly = [];
  const solid = (grp, fn) => {
    const m = new MB(); fn(m); const d = m.done(), g = new THREE.Group();
    if (d.lit) { const me = new THREE.Mesh(d.lit, MAT.vcRig); me.castShadow = true; g.add(me); meshes.push(me); }
    if (d.glow) g.add(new THREE.Mesh(d.glow, HILITE));
    grp.add(g); return g;
  };
  // one ring of lamellar plates around an ellipse (a = 1.5π is the front); plates alternate two steels, now and then a bright one
  const plates = (m, y, rx, rz, n, h, row, skip) => {
    const per = PI * (3 * (rx + rz) - Math.sqrt((3 * rx + rz) * (rx + 3 * rz))), w = (per / n) * 0.84;
    for (let k = 0; k < n; k++) {
      const a = ((k + (row & 1) * 0.5) / n) * PI * 2;
      if (skip && skip(a)) continue;
      const c = (k + row) % 3 === 0 ? HERO.steel2 : HERO.steel;
      m.box(c, Math.cos(a) * rx, y, Math.sin(a) * rz, w, h, 0.012, 0, PI / 2 - a, 0);
    }
  };
  const root = new THREE.Group(), spin = new THREE.Group(), off = new THREE.Group(), body = new THREE.Group();
  spin.position.y = FLIP_PIV; off.position.y = -FLIP_PIV; root.add(spin); spin.add(off); off.add(body);
  const hips = new THREE.Group(); hips.position.y = SL_HB; body.add(hips);
  solid(hips, (m) => {
    m.geo(G.cyl12, HERO.cloak, 0, 0.02, 0, 0.155, 0.12, 0.125).geo(G.cyl12, HERO.belt, 0, 0.075, 0, 0.172, 0.052, 0.138);   // kaftan at the waist, belt
    for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; if (Math.abs(a - PI * 1.5) < 0.3) continue; m.box(HERO.metal, Math.cos(a) * 0.174, 0.075, Math.sin(a) * 0.14, 0.032, 0.036, 0.012, 0, PI / 2 - a, 0); }   // bronze plaques
    m.box(HERO.trim, 0, 0.075, -0.142, 0.07, 0.05, 0.014).box(HERO.metal, 0, 0.075, -0.15, 0.03, 0.02, 0.008);   // the buckle
    m.box(HERO.belt, -0.11, 0.0, 0.13, 0.016, 0.08, 0.01).box(HERO.metal, -0.11, -0.045, 0.132, 0.024, 0.02, 0.012);   // a short strap with the ember stone
    // the sabre at the left hip: a slightly curved leather scabbard with gilded fittings, hanging back; the hilt leans forward
    const S = [-0.2, 0.05, -0.05], E = [-0.27, -0.36, 0.25], N = 7, pt = (t) => { const b = 4 * t * (1 - t) * 0.035; return [S[0] + (E[0] - S[0]) * t, S[1] + (E[1] - S[1]) * t - b * 0.58, S[2] + (E[2] - S[2]) * t + b * 0.82]; };
    for (let i = 0; i < N; i++) { const A = pt(i / N), B = pt((i + 1) / N); m.beam(i === N - 1 ? HERO.trim : HERO.belt, A, B, i === N - 1 ? 0.018 : 0.024 - i * 0.0012); }
    for (const t of [0.08, 0.34]) { const A = pt(t), B = pt(t + 0.04); m.beam(HERO.trim, A, B, 0.03); }
    m.box(HERO.trim, S[0], S[1] + 0.012, S[2] - 0.012, 0.03, 0.016, 0.07, 0.62, 0, 0);                       // the crossguard
    m.beam(HERO.glove, [S[0], S[1] + 0.02, S[2] - 0.02], [S[0] + 0.004, S[1] + 0.085, S[2] - 0.1], 0.016);    // the grip, leather-wrapped
    m.sph(HERO.trim, S[0] + 0.005, S[1] + 0.095, S[2] - 0.112, 0.018, 0.018, 0.018, true);                     // pommel
  });
  const torso = new THREE.Group(); torso.position.y = 0.06; hips.add(torso);
  solid(torso, (m) => {
    m.geo(G.tcyl12, HERO.lace, 0, 0.2, 0, 0.165, 0.42, 0.125, PI, 0, 0);                         // the leather lacing that shows between the plates
    m.sph(HERO.steel2, -0.15, 0.36, 0, 0.075, 0.07, 0.085, true).sph(HERO.steel2, 0.15, 0.36, 0, 0.075, 0.07, 0.085, true);
    // the lamellar cuirass: seven overlapping rows of small steel plates, laced in staggered courses
    for (let r = 0; r < 7; r++) { const y = 0.045 + r * 0.056, t = (y + 0.01) / 0.42, k = 0.7 + 0.3 * t; plates(m, y, 0.165 * k + 0.006, 0.125 * k + 0.006, 28, 0.05, r); }
    m.box(HERO.belt, 0, 0.405, -0.122, 0.2, 0.026, 0.012).box(HERO.belt, 0, 0.405, 0.122, 0.2, 0.026, 0.012);   // the leather edging at the top of the cuirass
    for (let k = -2; k <= 2; k++) m.box(HERO.trim, k * 0.04, 0.405, -0.13, 0.014, 0.014, 0.006);               // gilded rivets along it
    m.box(HERO.belt, 0.0, 0.22, 0.14, 0.03, 0.52, 0.01, 0, 0, -0.78);                               // the bow sling across the back
    m.geo(G.torus, HERO.mail, 0, 0.42, 0, 0.1, 0.1, 0.13, PI / 2, 0, 0, 0.16);                         // a mail collar under the aventail
  });
  // the bow: an asymmetric composite recurve (the upper limb longer), bone plates at the grip and at the ears, slung across the back
  const bow = new THREE.Group(); bow.position.set(0.0, 0.22, 0.165); bow.rotation.set(0, 0, 0.82); torso.add(bow);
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
    m.cyl(8, HERO.mailD, 0, 0.0, 0, 0.058, 0.09);
    // the silver face mask (the whole face; the helmet and the aventail cover the rest of the head)
    m.geo(G.sphHi, HERO.mask, 0, 0.13, 0, 0.13, 0.15, 0.14, 0, 0, 0, 0, true);
    m.sphR(HERO.mask, 0, 0.118, -0.132, 0.019, 0.05, 0.022, 0.25, 0, 0).sphR(HERO.maskD, 0, 0.088, -0.14, 0.02, 0.015, 0.016);   // the nose and its tip
    for (const s of [-1, 1]) {
      m.sphR(HERO.eye, 0.047 * s, 0.144, -0.124, 0.034, 0.0075, 0.012, 0, 0.3 * s, 0.22 * s);        // narrow almond eye slits, set stern
      m.sphR(HERO.maskD, 0.049 * s, 0.163, -0.123, 0.04, 0.007, 0.016, 0, 0.32 * s, 0.26 * s);       // the brow ridges, raised in the metal
      m.sphR(HERO.steelD, 0.049 * s, 0.158, -0.121, 0.036, 0.0035, 0.012, 0, 0.32 * s, 0.26 * s);    // their shadow line
      m.sphR(HERO.moust, 0.03 * s, 0.079, -0.124, 0.034, 0.011, 0.012, 0, 0.3 * s, -0.42 * s);      // the moustache, drooping ...
      m.sphR(HERO.moust, 0.06 * s, 0.063, -0.11, 0.012, 0.02, 0.01, 0, 0.6 * s, -0.25 * s);           // ... down to the jaw
      m.sphR(HERO.maskD, 0.07 * s, 0.112, -0.108, 0.02, 0.028, 0.012, 0, 0.62 * s, 0);                // cheekbones
    }
    m.sphR(HERO.moust, 0, 0.058, -0.123, 0.016, 0.005, 0.008);                                          // the mouth slit
    // the helmet: a gilded brow band with rivets, a steep two-stage conical bowl, a small gilded plaque at the front, a spike with a knob
    m.geo(G.cyl12, HERO.trim, 0, 0.205, 0, 0.143, 0.045, 0.15);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.box(HERO.steelL, Math.cos(a) * 0.145, 0.205, Math.sin(a) * 0.152, 0.014, 0.014, 0.012, 0, PI / 2 - a, 0); }
    m.geo(G.tcyl12, HERO.steel, 0, 0.26, 0, 0.142, 0.07, 0.148, 0, 0, 0, 0, true);
    m.geo(G.cone12, HERO.steel, 0, 0.35, 0, 0.1, 0.11, 0.105, 0, 0, 0, 0, true);
    m.geo(G.cyl12, HERO.steelD, 0, 0.297, 0, 0.101, 0.008, 0.106);                                      // the joint between the two stages
    m.box(HERO.trim, 0, 0.258, -0.131, 0.04, 0.04, 0.01, 0.56, 0, PI / 4).box(HERO.lace, 0, 0.258, -0.136, 0.016, 0.016, 0.006, 0.56, 0, PI / 4);   // a gilded diamond plaque at the front
    m.cyl(8, HERO.steel, 0, 0.43, 0, 0.012, 0.06).sph(HERO.trim, 0, 0.41, 0, 0.02, 0.02, 0.02, true);   // the spike and its gilded knob
    // the mail aventail from the rim to the shoulders, open at the face
    m.geo(G.avent, HERO.mail, 0, 0.1075, 0.01, 0.195, 0.165, 0.205, 0, 0, 0, 0.16).geo(G.aventIn, HERO.mailD, 0, 0.1075, 0.01, 0.193, 0.165, 0.203);
  });
  // the horsehair plume: a red tuğ from the spike, four links (spring-driven in plumeStep), streaming back over the helmet
  const pr = new THREE.Group(); pr.position.set(0, 0.455, 0.0); pr.rotation.x = -0.5; head.add(pr);
  solid(pr, (m) => m.cyl(8, HERO.trim, 0, -0.005, 0, 0.018, 0.03).cyl(8, HERO.hair2, 0, -0.03, 0, 0.026, 0.03));   // the gilded socket and the bound root of the tail
  const plume = []; let par = pr;
  const PW = [0.046, 0.066, 0.07, 0.056];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.y = i ? -0.11 : -0.02; par.add(g);
    const w = PW[i];
    solid(g, (m) => {
      m.box(HERO.hair, 0, -0.056, 0, w, 0.12, w * 0.7);                                             // the body of the tail
      for (const z of [-1, 1]) m.box(HERO.hair2, 0, -0.062, z * w * 0.32, w * 0.62, 0.112, w * 0.3, z * 0.05, 0, 0);   // fuller in depth
      for (const s of [-1, 1]) m.box(i & 1 ? HERO.hair2 : HERO.hair, s * w * 0.42, -0.058, w * 0.1, w * 0.32, 0.118, w * 0.36, 0, 0, s * 0.06);   // loose strands
      if (i === 3) for (let k = -1; k <= 1; k++) m.box(k ? HERO.hair : HERO.hair2, k * 0.02, -0.14, 0, 0.018, 0.07, 0.022, 0, 0, k * 0.22);    // the tip parts into strands
    });
    plume.push(g); par = g;
  }
  const knot = new THREE.Group(); knot.position.set(0, 0.0, 0.1); neck.add(knot);   // (the old scarf anchor; nothing hangs from it now)
  G.armU = limbGeo(0.048, 0.17, 0.042); G.armL = limbGeo(0.042, 0.15, 0.036); G.legU = limbGeo(0.07, 0.25, 0.058); G.legL = limbGeo(0.054, 0.23, 0.045);
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.19 * s, 0.34, 0); torso.add(sh);
    solid(sh, (m) => {
      m.geo(G.armU, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);                                 // the kaftan sleeve
      // the shoulder guard: a domed cap over three flared courses of lamellar, each with its lacing line
      m.sph(HERO.steel, 0.012 * s, 0.022, 0, 0.078, 0.056, 0.084, true);
      for (let k = 0; k < 3; k++) {
        const r = 0.07 + k * 0.008, y = -0.012 - k * 0.04;
        m.geo(G.tcyl12, k & 1 ? HERO.steel2 : HERO.steel, 0.012 * s, y, 0, r, 0.046, r * 1.06, 0, 0, 0, 0, true);
        m.cyl(12, HERO.lace, 0.012 * s, y - 0.025, 0, r + 0.002, 0.008);
      }
    });
    const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
    solid(el, (m) => {
      m.geo(G.armL, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
      m.cyl(8, HERO.steel, 0, -0.092, 0, 0.049, 0.13).cyl(8, HERO.trim, 0, -0.028, 0, 0.051, 0.012).cyl(8, HERO.trim, 0, -0.156, 0, 0.051, 0.012);   // steel bracer, gilded rims
      m.box(HERO.steelL, 0, -0.092, -0.05, 0.012, 0.11, 0.008);                                       // its ridge
      m.sph(HERO.glove, 0, -0.2, -0.008, 0.042, 0.05, 0.038, true);                                    // leather glove
    });
    return [sh, el];
  };
  const leg = (s) => {
    const hp = new THREE.Group(); hp.position.set(0.085 * s, -0.03, 0); hips.add(hp);
    solid(hp, (m) => m.geo(G.legU, HERO.pants, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const kn = new THREE.Group(); kn.position.y = -0.33; hp.add(kn);
    solid(kn, (m) => {
      m.geo(G.legL, HERO.boot, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);                                // tall leather boot
      m.cyl(8, HERO.belt, 0, 0.0, 0, 0.066, 0.05).cyl(8, HERO.trim, 0, -0.03, 0, 0.06, 0.01);         // boot top, gilded band
      m.geo(G.sphHi, HERO.boot, 0, -0.3, -0.04, 0.062, 0.058, 0.12, 0, 0, 0, 0, true).sph(HERO.boot, 0, -0.285, -0.155, 0.032, 0.03, 0.035, true);   // foot, turned-up toe
      m.box(HERO.belt, 0, -0.345, -0.04, 0.1, 0.02, 0.21);
    });
    return [hp, kn];
  };
  const [shL, elL] = arm(-1), [shR, elR] = arm(1), [hpL, knL] = leg(-1), [hpR, knR] = leg(1);
  // the quiver at the right hip: a leather case with gilded bands, arrows with red and white fletching; it swings like the old lantern did
  const lantern = new THREE.Group(); lantern.position.set(0.21, 0.05, 0.07); hips.add(lantern);
  const qv = new THREE.Group(); qv.rotation.set(-0.18, 0, -0.1); lantern.add(qv);
  solid(qv, (m) => {
    m.box(HERO.belt, 0, -0.02, 0, 0.022, 0.07, 0.012);
    m.cyl(8, HERO.lace, 0, -0.21, 0, 0.056, 0.34).cyl(8, HERO.trim, 0, -0.06, 0, 0.06, 0.02).cyl(8, HERO.trim, 0, -0.33, 0, 0.06, 0.02).cyl(8, HERO.belt, 0, -0.385, 0, 0.05, 0.03);
    m.box(HERO.trim, 0, -0.2, -0.057, 0.03, 0.1, 0.006);                                               // a gilded plate on the case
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
  const magnet = makeModel(mg.done()); magnet.position.y = 1.95; magnet.visible = false; root.add(magnet);
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(0.98, 1), MAT.shield); shield.position.y = 0.74; shield.visible = false; root.add(shield);
  root.updateMatrixWorld(true);
  return { root, spin, off, body, hips, torso, neck, head, knot, shL, elL, shR, elR, hpL, knL, hpR, knR, lantern, core, flames, pack, magnet, shield, meshes, jelly, plume, plumeR: pr, bow };
}
""")
# words about the hero
rep("a Hun horse archer with a felt cap, a horsetail plume and a bow on his back runs three lanes", "a masked Kipchak warrior in a conical helmet and lamellar armour, a red horsehair plume streaming behind, runs three lanes")
rep("IDEA: a pocket arcade cabinet showing a lone archer's run through dusk-lit worlds.", "IDEA: a pocket arcade cabinet showing a lone masked warrior's run through dusk-lit worlds.")
rep("/* ===== Pixrun 3D · player (logic + articulated Hun archer), power-ups, the Shadow ===== */", "/* ===== Pixrun 3D · player (logic + articulated Kipchak warrior), power-ups, the Shadow ===== */")

open(p, 'w').write(s)
print('p18 ok')
