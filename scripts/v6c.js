/* ===== V6-C · the hero: four characters on one rig, more detail, a livelier run, and varied moves =====
   Every move draws its form from a shuffled bag (mkBag/bagNext), so the same form never shows twice in a row:
   lane change on the ground (5), lane change in the air (4), air flip (5), ground roll / slide (5), super jump (5),
   plain jump (5), power-up pickup reaction (5), run flourishes (5).
   ASSET SLOT (characters): CHARS[i] = { name, sub, pal (HERO colour overrides), dress(R) (parts added to or removed from the rig),
   robe(col, C, R) (the kaftan skirt's vertex colours) } — all four share buildWarrior's skeleton, so every animation fits all. */
const HERO_BASE = Object.assign({}, HERO);
function heroSolid(R, grp, fn) {
  const m = new MB(); fn(m); const d = m.done(), g = new THREE.Group();
  if (d.lit) { const me = new THREE.Mesh(d.lit, MAT.vcRig); me.castShadow = true; g.add(me); R.meshes.push(me); }
  if (d.glow) g.add(new THREE.Mesh(d.glow, HILITE));
  grp.add(g); return g;
}
function dropSolid(R, g) {
  g.traverse((c) => { if (c.isMesh) { const i = R.meshes.indexOf(c); if (i >= 0) R.meshes.splice(i, 1); if (c.geometry) c.geometry.dispose(); } });
  if (g.parent) g.parent.remove(g);
}
// detail every character shares: knee cops, boot straps and heels, sleeve bands, glove cuffs, a belt pouch and a knife
function heroDetail(R) {
  for (const [kn, s] of [[R.knL, -1], [R.knR, 1]]) heroSolid(R, kn, (m) => {
    m.sph(HERO.steel, 0, 0.02, -0.052, 0.056, 0.066, 0.034, true).sph(HERO.steelL, 0, 0.034, -0.07, 0.022, 0.02, 0.012);   // knee cop and its boss
    m.cyl(8, HERO.trim, 0, -0.035, -0.0, 0.062, 0.012);                                                                      // its lower rim
    m.cyl(8, HERO.belt, 0, -0.235, 0, 0.051, 0.022).box(HERO.trim, 0.045 * s, -0.235, -0.012, 0.016, 0.026, 0.02);           // ankle strap, buckle on the outside
    m.box(HERO.belt, 0, -0.335, 0.045, 0.07, 0.04, 0.05).box(HERO.fur, 0, -0.355, -0.04, 0.104, 0.012, 0.22);               // heel block, a dark welt round the sole
    m.box(HERO.belt, 0.0, -0.12, -0.05, 0.012, 0.16, 0.008);                                                                 // the boot's front seam
  });
  for (const sh of [R.shL, R.shR]) heroSolid(R, sh, (m) => {
    m.cyl(12, HERO.trim, 0, -0.135, 0, 0.051, 0.018).cyl(12, HERO.scarf, 0, -0.158, 0, 0.0505, 0.012);                       // embroidered sleeve bands
    for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; m.box(HERO.trim, Math.cos(a) * 0.05, -0.158, Math.sin(a) * 0.05, 0.012, 0.012, 0.006, 0, PI / 2 - a, 0); }
  });
  for (const el of [R.elL, R.elR]) heroSolid(R, el, (m) => {
    m.geo(G.tcyl12, HERO.glove, 0, -0.17, 0, 0.052, 0.036, 0.052, PI, 0, 0).cyl(8, HERO.trim, 0, -0.158, 0, 0.054, 0.008);  // flared glove cuff
    for (let k = -1; k <= 1; k++) m.box(HERO.belt, k * 0.016, -0.222, -0.036, 0.01, 0.03, 0.01);                              // knuckle stitching
  });
  heroSolid(R, R.hips, (m) => {
    m.box(HERO.belt, -0.1, 0.02, 0.14, 0.075, 0.085, 0.04).box(HERO.lace, -0.1, 0.058, 0.162, 0.08, 0.034, 0.012).sph(HERO.trim, -0.1, 0.042, 0.17, 0.011, 0.011, 0.006);   // pouch
    m.box(HERO.belt, 0.075, -0.005, 0.15, 0.026, 0.12, 0.02, 0.1, 0, 0).box(HERO.glove, 0.075, 0.075, 0.148, 0.02, 0.05, 0.02, 0.1, 0, 0).sph(HERO.trim, 0.075, 0.105, 0.146, 0.012, 0.012, 0.012);   // knife in its sheath
    for (let k = 0; k < 3; k++) m.box(HERO.trim, -0.155 + k * 0.012, -0.03 - k * 0.025, -0.11 + k * 0.004, 0.008, 0.018, 0.008);   // the belt's hanging rings
  });
}
// a face for the characters without a mask (skin, eyes under brows, nose, mouth; beard and moustache optional)
function faceParts(m, o) {
  const sk = o.skin, skD = o.skinD;
  m.cyl(8, sk, 0, 0.0, 0, 0.058, 0.09);
  m.geo(G.sphHi, sk, 0, 0.13, 0, 0.128, 0.148, 0.138, 0, 0, 0, 0, true);
  m.sphR(sk, 0, 0.12, -0.132, 0.018, 0.045, 0.022, 0.25, 0, 0).sphR(skD, 0, 0.09, -0.138, 0.02, 0.014, 0.016);              // nose
  for (const s of [-1, 1]) {
    m.sphR(0xf2ece0, 0.046 * s, 0.142, -0.118, 0.026, 0.012, 0.012, 0, 0.3 * s, 0.12 * s);                                    // eye white
    m.sphR(o.eye || 0x1a1410, 0.044 * s, 0.142, -0.128, 0.012, 0.012, 0.006);                                                  // iris
    m.sphR(o.brow || 0x1a1410, 0.048 * s, 0.168, -0.12, 0.036, 0.008, 0.014, 0, 0.32 * s, (o.browA || 0.18) * s);             // brow
    m.sphR(skD, 0.072 * s, 0.11, -0.104, 0.02, 0.026, 0.012, 0, 0.62 * s, 0);                                                  // cheekbone
    if (o.blush) m.sphR(o.blush, 0.062 * s, 0.098, -0.112, 0.022, 0.014, 0.008, 0, 0.6 * s, 0);
    if (o.moust) { m.sphR(o.moust, 0.032 * s, 0.078, -0.124, 0.036, 0.011, 0.012, 0, 0.3 * s, -0.5 * s).sphR(o.moust, 0.066 * s, 0.05, -0.105, 0.012, 0.03, 0.01, 0, 0.6 * s, -0.2 * s); }
    if (o.ear) m.sph(o.ear, 0.13 * s, 0.035, -0.02, 0.012, 0.012, 0.012);                                                      // earring
  }
  m.sphR(o.lip || skD, 0, 0.058, -0.124, 0.022, 0.006, 0.008);
  if (o.beard) m.sphR(o.beard, 0, 0.03, -0.1, 0.05, 0.05, 0.04, 0.3, 0, 0);
  if (o.paint) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.box(o.paint, 0.05 * s, 0.112 - k * 0.018, -0.124, 0.03, 0.006, 0.006, 0, 0.3 * s, 0);
}
// the head group's first child is the mask-and-helmet solid; a new character replaces it
function swapHead(R, fn) { dropSolid(R, R.head.children[0]); return heroSolid(R, R.head, fn); }
function braidFromPlume(R, y, z, sc) {   // the plume chain, moved to the back of the head and thinned, becomes a long braid
  R.plumeR.position.set(0, y, z); R.plumeR.scale.set(sc, 1.08, sc);
}
const CHARS = [
  {
    id: 'kipcak', name: 'KIPÇAK SAVAŞÇISI', sub: 'MASKELİ ALP - YAY VE KILIÇ', pal: {},
    robe(col, C, R) { robeBands(col, C, R, [0xc27a2c, 0x9e5c24], 0xd4a548, 0x2e1c14); },
    dress(R) {   // round mirror plates (küzgü) on chest and back, red lacing on the shoulder guards' rims
      heroSolid(R, R.torso, (m) => {
        for (const z of [-1, 1]) {
          m.cylZ(16, HERO.trim, 0, 0.25, 0.132 * z, 0.074, 0.012).cylZ(16, HERO.steelL, 0, 0.25, 0.138 * z, 0.062, 0.012);
          m.sph(HERO.trim, 0, 0.25, 0.146 * z, 0.018, 0.018, 0.008);
          for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.sph(HERO.trim, Math.cos(a) * 0.068, 0.25 + Math.sin(a) * 0.068, 0.142 * z, 0.006, 0.006, 0.005); }
        }
      });
    }
  },
  {
    id: 'hun', name: 'HUN OKÇUSU', sub: 'KÜRK BÖRK - UZUN MENZİL',
    pal: { cloak: 0x2e6a8c, cloak2: 0x245472, cloakD: 0x1c425c, trim: 0xd8b04a, fur: 0x6a4a30, furD: 0x8a6440, steel: 0x8e5c36, steel2: 0x784a2a, steelL: 0xb07c4e, steelD: 0x4e3020, mail: 0x6a4a30, mailD: 0x3a2818, pants: 0x4a3a2e, boot: 0x2e2018, lace: 0x3a2418, hair: 0x1c1614, hair2: 0x2c221e, scarf: 0xb0322a },
    dress(R) {
      swapHead(R, (m) => {
        faceParts(m, { skin: 0xc8906a, skinD: 0xa87050, moust: 0x1c1614, beard: 0x1c1614, browA: 0.28 });
        m.geo(G.cyl12, HERO.fur, 0, 0.215, 0, 0.158, 0.075, 0.164);                                   // the fur brim of the börk
        m.geo(G.sphHi, 0xa8302a, 0, 0.26, 0.0, 0.136, 0.16, 0.142, 0, 0, 0, 0, true);                  // the felt crown, red
        m.geo(G.cone12, 0xa8302a, 0, 0.4, 0.012, 0.085, 0.12, 0.09, -0.12, 0, 0, 0, true);              // pointed top
        m.sph(HERO.trim, 0, 0.47, 0.02, 0.022, 0.022, 0.022, true);
        for (const s of [-1, 1]) m.box(HERO.fur, 0.148 * s, 0.13, 0.015, 0.04, 0.15, 0.1, 0, 0, 0.12 * s);   // ear flaps
        for (let k = -2; k <= 2; k++) m.box(HERO.trim, k * 0.045, 0.255, -0.148, 0.012, 0.03, 0.01);          // gilded studs on the front
      });
      braidFromPlume(R, 0.17, 0.12, 0.55); R.plumeR.rotation.x = -0.2;
      heroSolid(R, R.torso, (m) => { m.box(HERO.scarf, 0, 0.12, 0, 0.36, 0.05, 0.27); m.box(HERO.scarf, 0.12, 0.08, -0.13, 0.05, 0.12, 0.01, 0, 0, 0.2); });   // a red sash
    },
    robe(col, C, R) { robeBands(col, C, R, [0x2e6a8c, 0x245472], 0xd8b04a, 0x6a4a30); }
  },
  {
    id: 'alpkiz', name: 'ALP KIZ', sub: 'BOZKIRIN SİVRİ BÖRKLÜ OKÇUSU',
    pal: { cloak: 0xb22c2a, cloak2: 0x8e2220, cloakD: 0x741a1a, trim: 0xe8c060, fur: 0xf0e6d0, furD: 0xd0c4a8, steel: 0xc8a050, steel2: 0xa8843c, steelL: 0xead07a, steelD: 0x6a5020, mail: 0xa8843c, mailD: 0x5a4420, pants: 0x2a2a3a, boot: 0x5a2a1a, hair: 0x161214, hair2: 0x2a2026, lace: 0x5a1a14 },
    dress(R) {
      swapHead(R, (m) => {
        faceParts(m, { skin: 0xd8a27c, skinD: 0xb8805c, blush: 0xd8806a, lip: 0xa83a34, brow: 0x161214, browA: 0.1, ear: 0xe8c060 });
        m.geo(G.sphHi, 0x161214, 0, 0.15, 0.03, 0.138, 0.14, 0.14, 0, 0, 0, 0, true);                  // hair under the cap
        m.geo(G.cyl12, HERO.trim, 0, 0.225, 0.005, 0.146, 0.04, 0.15);                                  // gold band
        m.geo(G.cone12, 0xf0ead8, 0, 0.42, 0.04, 0.13, 0.42, 0.135, -0.16, 0, 0, 0, true);               // the tall pointed felt cap (white)
        m.geo(G.cone12, 0xb22c2a, 0, 0.56, 0.085, 0.06, 0.16, 0.062, -0.16, 0, 0, 0, true);              // its red tip
        for (let k = 0; k < 5; k++) m.sph(HERO.trim, 0, 0.29 + k * 0.05, -0.12 + k * 0.01, 0.014 - k * 0.0015, 0.014 - k * 0.0015, 0.008);   // gold ornaments up the front
        for (const s of [-1, 1]) m.box(0x161214, 0.118 * s, 0.07, 0.05, 0.03, 0.16, 0.05);              // hair falling at the cheeks
      });
      braidFromPlume(R, 0.12, 0.13, 0.5); R.plumeR.rotation.x = -0.15;
    },
    robe(col, C, R) { robeBands(col, C, R, [0xb22c2a, 0x8e2220], 0xe8c060, 0xf0e6d0); }
  },
  {
    id: 'kam', name: 'KAM', sub: 'DAVULLU ŞAMAN - RUHLARIN DİLİ',
    pal: { cloak: 0x3a2c4a, cloak2: 0x2e2240, cloakD: 0x241a32, trim: 0xc8a050, fur: 0x5a4a3a, furD: 0x7a6a56, steel: 0x8a6a4a, steel2: 0x74583c, steelL: 0xd8ccb0, steelD: 0x4a3a2a, mail: 0x5a4a3a, mailD: 0x2a2018, pants: 0x2a2430, boot: 0x3a2a20, lace: 0x2a1a14, hair: 0x2a2420, hair2: 0x3a302a },
    dress(R) {
      swapHead(R, (m) => {
        faceParts(m, { skin: 0xb88664, skinD: 0x966648, moust: 0x3a302a, beard: 0x3a302a, paint: 0x8a2a2a, browA: 0.22 });
        m.geo(G.cyl12, 0x8a2a2a, 0, 0.215, 0, 0.142, 0.045, 0.148);                                       // red headband
        for (let k = 0; k < 9; k++) {                                                                       // a crown of owl and eagle feathers
          const a = PI * 1.5 + (k - 4) * 0.36, r = 0.13, c = k & 1 ? 0xe8e0cc : 0x6a4a2e;
          m.box(c, Math.cos(a) * r, 0.33, Math.sin(a) * r, 0.04, 0.2 - Math.abs(k - 4) * 0.012, 0.012, Math.sin(a) * 0.35, PI / 2 - a, -Math.cos(a) * 0.35);
          m.box(0x2a2018, Math.cos(a) * r, 0.42 - Math.abs(k - 4) * 0.006, Math.sin(a) * r, 0.042, 0.02, 0.014, Math.sin(a) * 0.35, PI / 2 - a, -Math.cos(a) * 0.35);
        }
        m.geo(G.sphHi, 0x2a2420, 0, 0.2, 0.03, 0.13, 0.08, 0.13, 0, 0, 0, 0, true);                         // the top of the head under the crown
        for (let k = -5; k <= 5; k++) m.box(k & 1 ? 0x2a1a14 : 0xc8a050, k * 0.021, 0.17, -0.142 + Math.abs(k) * 0.004, 0.006, 0.07, 0.006);   // a fringe of beads over the eyes
        for (const s of [-1, 1]) m.box(0xe8e0cc, 0.15 * s, 0.1, 0, 0.012, 0.16, 0.02).box(0x8a2a2a, 0.15 * s, 0.01, 0, 0.016, 0.03, 0.024);   // ribbons at the temples
      });
      R.plumeR.visible = false;
      // the frame drum replaces the bow (bowHold puts it in the left hand while flying)
      dropSolid(R, R.bow.children[0]);
      heroSolid(R, R.bow, (m) => {
        m.cylZ(24, 0x8a5a2a, 0, 0, 0, 0.25, 0.07).cylZ(24, 0xe8d6b0, 0, 0, -0.03, 0.232, 0.014).cylZ(24, 0xd8c49a, 0, 0, 0.03, 0.232, 0.014);
        m.cylZ(24, 0x8a2a2a, 0, 0, -0.038, 0.17, 0.004).cylZ(24, 0xe8d6b0, 0, 0, -0.04, 0.155, 0.004);       // a painted ring
        for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.box(0x8a2a2a, Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.042, 0.022, 0.05, 0.004, 0, 0, a); }   // sun rays
        m.sph(0x8a2a2a, 0, 0, -0.044, 0.03, 0.03, 0.006);
        for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; m.sph(HERO.trim, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0, 0.014, 0.014, 0.014); }   // small bells round the frame
        m.box(0x5a3a1e, 0, 0, 0.03, 0.4, 0.024, 0.016).box(0x5a3a1e, 0, 0, 0.03, 0.024, 0.4, 0.016);           // the cross-grip at the back
      });
      R.bow.position.set(0, 0.2, 0.2); R.bow.rotation.set(0, 0, 0.3); R.bowHome = { p: [0, 0.2, 0.2], r: [0, 0, 0.3] };
      heroSolid(R, R.torso, (m) => {   // ribbons and small bronze mirrors on the coat
        const RC = [0xc83a2a, 0xe8c050, 0x3a7ab8, 0xe8e0cc, 0x4a9a5a];
        for (let k = 0; k < 11; k++) { const a = PI * 0.12 + (k / 10) * PI * 0.76, r = 0.172 - Math.abs(Math.sin(a)) * 0.03; m.box(RC[k % 5], Math.cos(a) * r, 0.17 - (k % 3) * 0.02, Math.sin(a) * r, 0.024, 0.36 + (k % 3) * 0.04, 0.008, 0, PI / 2 - a, 0); }   // ribbons down the back and sides
        for (const x of [-0.07, 0.07]) m.cylZ(12, 0xc8a050, x, 0.28, -0.14, 0.035, 0.012).sph(0xfff0c0, x - 0.01, 0.29, -0.148, 0.01, 0.01, 0.004);
      });
      heroSolid(R, R.hips, (m) => m.beam(0xd8ccb0, [0.16, 0.02, -0.06], [0.2, -0.24, 0.0], 0.014).sph(0x8a2a2a, 0.2, -0.26, 0.0, 0.03, 0.03, 0.03));   // the drumstick at the hip
    },
    robe(col, C, R) {   // an indigo coat in horizontal bands (red, indigo, gold) over a brown fur hem
      const B = [0x2e2240, 0x3a2c4a, 0x9a2a26, 0x3a2c4a, 0xc8a050, 0x5a4a3a, 0x4a3c2e], c = new THREE.Color();
      for (let j = 0; j <= C; j++) for (let r = 0; r < R; r++) { const i = j * R + r; c.setHex(j === C / 2 ? 0xc8a050 : B[r]); if (j % 2 && r < 4) c.multiplyScalar(0.88); col.set([c.r, c.g, c.b], i * 3); }
    }
  }
];
// kaftan skirt bands: pleats in two tones, a gold band with a running zigzag, a fur hem, the front opening in gold
function robeBands(col, C, R, tones, gold, fur) {
  const a = new THREE.Color(tones[0]), b = new THREE.Color(tones[1]), g = new THREE.Color(gold), f = new THREE.Color(fur), c = new THREE.Color();
  for (let j = 0; j <= C; j++) for (let r = 0; r < R; r++) {
    const i = j * R + r;
    c.copy(j % 2 ? b : a).lerp(a, j % 2 ? 0.45 : 0);                       // pleats: a soft two-tone (the columns blend, so no hard stripes)
    if (j === C / 2) c.copy(g).multiplyScalar(0.9);                          // the front opening
    else if (r >= R - 2) { c.copy(f); if (j % 2) c.multiplyScalar(0.84); }   // fur hem
    else if (r === R - 3) { c.copy(g); if (j % 4 >= 2) c.multiplyScalar(0.74); }   // the gold band (rows 4 and 5 sit close: a crisp edge)
    col.set([c.r, c.g, c.b], i * 3);
  }
}
function buildHero(ci) {
  const ch = CHARS[ci] || CHARS[0];
  for (const k in HERO_BASE) HERO[k] = HERO_BASE[k];
  Object.assign(HERO, ch.pal);
  const R = buildWarrior();
  R.bowHome = { p: [0, 0.22, 0.165], r: [0, 0, 0.82] };
  heroDetail(R); ch.dress(R);
  R.root.updateMatrixWorld(true);
  return R;
}
// the kaftan skirt picks up the character's colours (initRobe reads HERO; the patterned ones repaint it)
function robeRepaint() {
  const ch = CHARS[SAVE.char || 0] || CHARS[0];
  if (!ROBE.g || !ch.robe) return;
  const col = ROBE.g.attributes.color; ch.robe(col.array, ROBE.C, ROBE.R); col.needsUpdate = true;
}
function switchChar(i) {
  const n = CHARS.length; i = ((i % n) + n) % n;
  SAVE.char = i; writeSave();
  const old = RIG;
  if (PUFX.arm && PUFX.arm.parent) PUFX.arm.parent.remove(PUFX.arm);
  scene.remove(old.root);
  old.root.traverse((c) => { if (c.isMesh && c.geometry) c.geometry.dispose(); });
  BOWH.held = false;
  MB_LOD = false; RIG = buildHero(i); MB_LOD = true; RIG.root.scale.setScalar(RIG_S); scene.add(RIG.root);
  ROBE.g = null; initRobe(); robeRepaint();
  if (PUFX.arm) RIG.elL.add(PUFX.arm);
  for (let k = 0; k < 4; k++) { PLM.a[k] = k ? -0.2 : 0.55; PLM.v[k] = 0; }
  MV.pick = bagNext(AV.pick); MV.pickT = 0;
  sparks(PL.x, 1.0, dist, 18, [HERO.trim, 0xffffff, HERO.cloak], 3.5, 0.5, 0.07);
}

/* ---- variety: shuffled bags, so a form never repeats back to back ---- */
function mkBag(n) { return { n, q: [], last: -1 }; }
function bagNext(b) {
  if (!b.q.length) {
    const a = []; for (let i = 0; i < b.n; i++) a.push(i);
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    if (a[0] === b.last && a.length > 1) { const t = a[0]; a[0] = a[a.length - 1]; a[a.length - 1] = t; }
    b.q = a;
  }
  return (b.last = b.q.shift());
}
const AV = { lane: mkBag(5), air: mkBag(4), flip: mkBag(5), roll: mkBag(5), sj: mkBag(5), jump: mkBag(5), pick: mkBag(5), fx: mkBag(5) };
const MV = { lane: -1, laneT: 9, laneDir: 1, air: 0, jump: 0, sj: -1, sjAt: -9, sjDur: 1, sjShot: false, flip: 0, flipDir: 1, forceFlip: -1, roll: 0, rollDir: 1, pick: -1, pickT: 9, fx: -1, fxT: 9, fxNext: 6, slashed: false };
const LANE_T = 0.34, PICK_T = 0.72, FX_T = 1.05;

// actions: the original logic runs first; the form of the move is chosen from what it did
function doAction(a) {
  const lane0 = PL.lane, air0 = PL.air, vy0 = PL.vy, side0 = PL.sideT;
  doAction__v5(a);
  if (STATE !== 'run' || PL.dead) return;
  if ((a === 'left' || a === 'right') && PL.lane !== lane0) {
    if (PL.air) { if (PL.sideT === 0 && side0 < 0) MV.air = bagNext(AV.air); else MV.air = 0; }
    else if (PL.roll <= 0) { MV.lane = bagNext(AV.lane); MV.laneT = 0; MV.laneDir = PL.lane - lane0; MV.slashed = false; }
  }
  if (a === 'up' && PL.air && PL.vy > vy0 + 1 && PL.vy >= JUMP_V - 0.01) {
    if (PL.vy >= SJUMP_V - 0.01) {
      MV.sj = bagNext(AV.sj); MV.sjAt = runTime; MV.sjDur = Math.max(0.5, airTimeLeft()); MV.sjShot = false; MV.flipDir = Math.random() < 0.5 ? -1 : 1;
      if (MV.sj === 0) MV.flip = 0; else { PL.flip = 0; PL.flipT = 0; }
    } else { MV.sj = -1; MV.jump = bagNext(AV.jump); }
  }
  void air0;
}
function startFlip(T) {
  startFlip__v5(T);
  if (PL.flip > 0) { MV.flip = MV.forceFlip >= 0 ? MV.forceFlip : bagNext(AV.flip); MV.flipDir = Math.random() < 0.5 ? -1 : 1; }
  MV.forceFlip = -1;
}
function onLand(fs) { MV.sj = -1; onLand__v5(fs); }
function activatePU(t, p) {
  activatePU__v5(t, p);
  if (t !== 'jetpack' && (STATE === 'run' || STATE === 'menu')) { MV.pick = bagNext(AV.pick); MV.pickT = 0; }
}
const sjOn = () => MV.sj > 0 && PL.air && runTime - MV.sjAt < MV.sjDur + 0.25 && !hasPU('jetpack');
const sjU = () => clamp((runTime - MV.sjAt) / MV.sjDur, 0, 1);
const sjEnv = (u) => smooth(clamp(u / 0.16, 0, 1)) * (1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)));
const rollSpins = () => MV.roll === 0 || MV.roll === 2;
const ROLL_DROP = [0, 0.3, 0, 0.12, 0.32];

/* ---- the run: a fuller stride, two flight phases a stride, pelvis and shoulders turning against each other, the head kept level ---- */
function runPose(a, sf) {
  const s = Math.sin(a), c = Math.cos(a), c2 = Math.cos(a * 2), amp = 0.84 + 0.2 * sf;
  const o = {};
  o.hL = s * 0.95 * amp + 0.04; o.hR = -s * 0.95 * amp + 0.04;
  o.kL = -(0.16 + 1.5 * Math.max(0, Math.sin(a + 1.75)) * amp + 0.3 * Math.max(0, -s));
  o.kR = -(0.16 + 1.5 * Math.max(0, Math.sin(a + 1.75 + PI)) * amp + 0.3 * Math.max(0, s));
  o.sL = -s * 0.66 * amp; o.sR = s * 0.66 * amp;
  o.eL = 0.82 + Math.max(0, -s) * 0.6; o.eR = 0.82 + Math.max(0, s) * 0.6;
  o.sLz = 0.13 + Math.max(0, -s) * 0.1; o.sRz = -0.13 - Math.max(0, s) * 0.1;
  o.hipsY = SL_HB - 0.04 + Math.abs(c) * 0.065 * amp;
  o.hipRY = -s * 0.15; o.hipRZ = c * 0.045;
  o.torsoX = -0.24 - sf * 0.08 + c2 * 0.035; o.torsoY = s * 0.32; o.torsoZ = -c * 0.03;
  o.neckX = 0.22 - c2 * 0.03; o.neckY = -(o.torsoY + o.hipRY) * 0.85;
  o.wind = -(0.18 + sf * 0.22); o.flare = 0.13 + sf * 0.06; o.flut = 0.03 + 0.04 * sf; o.lanT = 0.35 * sf + 0.15 + Math.sin(a * 2) * 0.18;
  return o;
}
/* ---- plain jumps (5) and the super jumps that do not flip (4) ---- */
const JP = [
  [{ hL: 1.05, kL: -1.55, hR: -0.3, kR: -0.65, sL: 1.1, sR: -0.5, eL: 0.7, eR: 0.85, sLz: 0.3, sRz: -0.3, torsoX: -0.18, neckX: 0.12 },     // stride
    { hL: 0.5, kL: -0.7, hR: 0.1, kR: -0.45, sL: 0.45, sR: 0.35, eL: 0.45, eR: 0.5, sLz: 0.85, sRz: -0.85, torsoX: -0.22, neckX: 0.1 }],
  [{ hL: 1.55, kL: -2.1, hR: 1.45, kR: -2.0, sL: 0.9, sR: 0.95, eL: 1.25, eR: 1.2, sLz: 0.3, sRz: -0.3, torsoX: -0.38, neckX: 0.32 },        // tuck jump
    { hL: 0.4, kL: -0.55, hR: 0.3, kR: -0.45, sL: 0.3, sR: 0.3, eL: 0.4, eR: 0.4, sLz: 0.95, sRz: -0.95, torsoX: -0.2, neckX: 0.1 }],
  null,                                                                                                                                       // scissor kick (computed)
  [{ hL: 1.45, kL: -0.08, hR: -0.55, kR: -1.75, sL: -0.6, sR: 1.45, eL: 0.6, eR: 0.3, sLz: 0.2, sRz: -0.2, torsoX: -0.55, neckX: 0.42 },    // hurdle
    { hL: 0.7, kL: -0.3, hR: 0.2, kR: -0.9, sL: 0.2, sR: 0.6, eL: 0.5, eR: 0.5, sLz: 0.7, sRz: -0.7, torsoX: -0.3, neckX: 0.2 }],
  [{ hL: 1.2, kL: -1.4, hR: -0.15, kR: -0.2, sL: -0.2, sR: 2.95, eL: 0.4, eR: 0.1, sLz: 0.6, sRz: -0.15, torsoX: 0.05, neckX: -0.4 },        // reach for the sky
    { hL: 0.5, kL: -0.6, hR: 0.15, kR: -0.4, sL: 0.3, sR: 0.5, eL: 0.3, eR: 0.3, sLz: 1.0, sRz: -1.0, torsoX: -0.15, neckX: 0.1 }]
];
function airPose(P) {
  const u = clamp((JUMP_V - PL.vy) / (2 * JUMP_V), 0, 1), k = smooth(clamp((u - 0.3) / 0.35, 0, 1));
  if (sjOn()) return sjPose(P, sjU());
  const v = MV.jump;
  if (v === 2) {   // scissor kick: the legs swap twice
    const w = Math.cos(u * PI * 3), q = 1 - k * 0.5;
    P.hL = 0.25 + w * 0.9 * q; P.hR = 0.25 - w * 0.9 * q; P.kL = -0.35 - Math.max(0, -w) * 0.8; P.kR = -0.35 - Math.max(0, w) * 0.8;
    P.sL = -w * 0.7; P.sR = w * 0.7; P.eL = 0.6; P.eR = 0.6; P.sLz = 0.4 + k * 0.4; P.sRz = -0.4 - k * 0.4; P.torsoX = -0.15; P.neckX = 0.15;
    return P;
  }
  const A = JP[v][0], B = JP[v][1];
  for (const n in A) P[n] = lerp(A[n], B[n], k);
  return P;
}
function sjPose(P, u) {
  const e = sjEnv(u), v = MV.sj, T = (n, x) => { P[n] = lerp(P[n], x, e); };
  const base = JP[0][PL.vy > 0 ? 0 : 1]; for (const n in base) P[n] = base[n];
  if (v === 1) {   // superman: arms ahead, legs together behind (the whole body pitches forward in spinRot)
    T('sL', 2.9); T('sR', 2.75); T('sLz', 0.12); T('sRz', -0.12); T('eL', 0.05); T('eR', 0.15); T('hL', -0.12); T('hR', -0.25); T('kL', -0.12); T('kR', -0.3); T('torsoX', 0.05); T('neckX', -0.65);
  } else if (v === 2) {   // split leap
    T('hL', 1.5); T('kL', -0.05); T('hR', -1.15); T('kR', -0.12); T('sL', 0.3); T('sR', 0.3); T('sLz', 1.45); T('sRz', -1.45); T('eL', 0.1); T('eR', 0.1); T('torsoX', -0.05); T('neckX', -0.1);
  } else if (v === 3) {   // a bow shot at the top of the leap
    T('sL', 1.5); T('sR', 1.45); T('eL', 0.05); T('eR', 2.3); T('sLz', 0.08); T('sRz', -0.35); T('torsoY', 0.55); T('neckY', -0.45); T('hL', 0.6); T('kL', -1.2); T('hR', -0.2); T('kR', -0.6); T('torsoX', -0.05);
    if (!MV.sjShot && u > 0.48) {
      MV.sjShot = true; sfx('whoosh');
      for (let i = 0; i < 12; i++) addPart(PL.x - 0.2, PL.y + 1.2, dist + 0.6 + i * 0.4, 0, 0.3, 34, 0.35, pick([0xfff0c0, 0xffd23a, HERO.trim]), 0.05, 0, true);
    }
  } else if (v === 4) {   // spread eagle, twisting twice
    T('sL', 0.4); T('sR', 0.4); T('sLz', 1.4); T('sRz', -1.4); T('eL', 0.1); T('eR', 0.1); T('hL', 0.3); T('hR', 0.1); T('kL', -0.2); T('kR', -0.2); T('legZ', 0.55); T('neckX', -0.15);
  }
  return P;
}

/* ---- layer 1 (after the base pose): lane-change forms, pickup reactions, run flourishes ---- */
const L1V = ['hipsY', 'torsoX', 'torsoY', 'torsoZ', 'bodyX', 'bodyY', 'hL', 'hR', 'kL', 'kR', 'sL', 'sR', 'eL', 'eR', 'sLz', 'sRz', 'neckX', 'neckY', 'wind', 'flare', 'flut', 'lanT', 'legZ', 'hipRY', 'hipRZ'];
function moveLayer(dt, P, menu) {
  const run = STATE === 'run' && !PL.dead, busy = PL.roll > 0 || PL.flip > 0 || hasPU('jetpack') || PL.mantleT > 0;
  // lane change on the ground
  if (MV.laneT < LANE_T) {
    if (run) MV.laneT += dt;
    const u = clamp(MV.laneT / LANE_T, 0, 1), w = Math.sin(u * PI), d = MV.laneDir, v = MV.lane, T = (n, x, k) => { P[n] = lerp(P[n], x, (k == null ? w : k)); };
    if (busy || PL.air || !run) MV.laneT = LANE_T;
    else if (v === 0) {   // cross-step: the outer leg crosses over, the body leans in
      T('torsoZ', -d * 0.28); if (d > 0) { T('hL', 0.55); T('kL', -0.9); } else { T('hR', 0.55); T('kR', -0.9); } T(d > 0 ? 'sLz' : 'sRz', d > 0 ? 0.75 : -0.75);
    } else if (v === 1) {   // slash-dash: a low lunge, the right arm sweeping across
      T('hipsY', P.hipsY - 0.12); T('kL', P.kL - 0.45); T('kR', P.kR - 0.45); T('torsoY', d * 0.6); T('torsoX', -0.45);
      T('sR', 1.5); T('sRz', -0.25 - 1.1 * (1 - u)); T('eR', 0.15);
      if (!MV.slashed && u > 0.3) { MV.slashed = true; for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * 2.2; addPart(PL.x + Math.sin(q) * 0.7, PL.y + 1.0 + Math.cos(q) * 0.25, dist - 0.3, d * 2, 0.2, 2, 0.22, pick([0xfff4d0, 0xffffff, HERO.trim]), 0.045, 0, true); } }
    } else if (v === 2) {   // side hop on both feet
      RIG.root.position.y += Math.sin(u * PI) * 0.24; T('kL', -1.3); T('kR', -1.25); T('hL', 0.75); T('hR', 0.7); T('sLz', 0.95); T('sRz', -0.95); T('legZ', 0.18);
    } else if (v === 3) {   // pivot: a full turn on one foot
      P.bodyY += d * PI * 2 * smooth(u); T('sLz', 1.1); T('sRz', -1.1); T('eL', 0.3); T('eR', 0.3); T('kL', -0.5);
    } else {   // shoulder dip into the turn, the outer arm thrown wide
      T('torsoZ', -d * 0.55); T('neckX', 0.35); T('neckY', d * 0.3); T(d > 0 ? 'sLz' : 'sRz', d > 0 ? 1.15 : -1.15); T(d > 0 ? 'eL' : 'eR', 0.15);
    }
  }
  // the pickup reaction (also when a new character is chosen in the menu)
  if (MV.pickT < PICK_T) {
    MV.pickT += dt;
    const u = clamp(MV.pickT / PICK_T, 0, 1), w = smooth(clamp(u / 0.16, 0, 1)) * (1 - smooth(clamp((u - 0.72) / 0.28, 0, 1))), v = MV.pick, T = (n, x) => { P[n] = lerp(P[n], x, w); };
    if (busy) MV.pickT = PICK_T;
    else if (v === 0) { T('sR', 2.65); T('eR', 1.7); T('sRz', -0.2); T('neckX', -0.15); }                                  // fist pump
    else if (v === 1) { T('sL', 1.05); T('eL', 2.25); T('sLz', -0.45); T('neckX', -0.35); T('torsoX', P.torsoX + 0.15); }   // a hand to the chest, head up
    else if (v === 2) { T('sR', 1.55); T('eR', 0.05); T('sRz', -0.05); T('neckY', -0.2); T('torsoY', -0.3); }             // pointing ahead
    else if (v === 3) { T('sL', 0.4); T('sR', 0.4); T('sLz', 1.35); T('sRz', -1.35); T('eL', 0.2); T('eR', 0.2); T('neckX', -0.3); }   // arms flung wide
    else { P.bodyY += PI * 2 * smooth(clamp(u / 0.6, 0, 1)); T('sLz', 0.9); T('sRz', -0.9); }                             // a quick spin
  }
  // run flourishes every few seconds of plain running
  if (run && !PL.air && !busy && MV.laneT >= LANE_T && MV.pickT >= PICK_T) {
    if (MV.fxT >= FX_T) { MV.fxNext -= dt; if (MV.fxNext <= 0) { MV.fx = bagNext(AV.fx); MV.fxT = 0; MV.fxNext = rnd(5, 9); } }
  } else if (MV.fxT < FX_T && (busy || PL.air)) MV.fxT = FX_T;
  if (MV.fxT < FX_T && run) {
    MV.fxT += dt;
    const u = clamp(MV.fxT / FX_T, 0, 1), w = smooth(clamp(u / 0.2, 0, 1)) * (1 - smooth(clamp((u - 0.7) / 0.3, 0, 1))), v = MV.fx, T = (n, x) => { P[n] = lerp(P[n], x, w); };
    if (v === 0) { T('neckY', 1.15); T('torsoY', P.torsoY + 0.35); T('neckX', 0.05); }                                      // a glance back: is the Shadow there?
    else if (v === 1) { T('sR', 2.7); T('eR', 2.05); T('sRz', -0.6); T('neckX', 0.32); }                                    // settles the helmet
    else if (v === 2) { T('sR', -0.95); T('eR', 1.45); T('sRz', -0.38); T('neckY', 0.35); }                                 // touches the quiver
    else if (v === 3) { T('sL', 0.35); T('eL', 1.25); T('sLz', 0.02); }                                                    // a hand on the sabre's hilt
    else { P.sL *= 1 + 0.7 * w; P.sR *= 1 + 0.7 * w; P.eL += 0.3 * w; P.eR += 0.3 * w; P.torsoX -= 0.16 * w; P.hipsY -= 0.02 * w; }   // a burst: harder arms, lower
  }
  return P;
}
/* ---- layer 2 (after the tuck): the flip forms, the slides, the side-roll forms ---- */
const FLIP_TUCK = [1, 0.15, 0.35, 0.2, 0.75];
function postLayer(P, fTuck, flipping, slideK, rolling) {
  if (flipping && MV.flip > 0) {
    const w = fTuck, v = MV.flip, T = (n, x) => { P[n] = lerp(P[n], x, w); };
    if (v === 1) { T('sL', 2.9); T('sR', 2.9); T('sLz', 0.25); T('sRz', -0.25); T('eL', 0.1); T('eR', 0.1); T('hL', 0.12); T('hR', 0.08); T('kL', -0.12); T('kR', -0.1); T('neckX', -0.2); T('torsoX', 0.08); }   // layout
    else if (v === 2) { T('sL', 1.2); T('sR', 1.2); T('sLz', -0.55); T('sRz', 0.55); T('eL', 2.2); T('eR', 2.2); T('hL', 0.15); T('hR', 0.05); T('kL', -0.15); T('kR', -0.1); T('legZ', -0.1); }        // corkscrew, arms folded
    else if (v === 3) { T('hL', 0.9); T('hR', -0.7); T('kL', -0.15); T('kR', -0.25); T('sL', 0.2); T('sR', 0.2); T('sLz', 1.5); T('sRz', -1.5); T('eL', 0.1); T('eR', 0.1); T('legZ', 0.3); }        // side aerial, open
    else if (v === 4) { T('sL', 2.6); T('sR', 2.6); T('eL', 0.4); T('eR', 0.4); T('sLz', 0.35); T('sRz', -0.35); T('neckX', -0.45); }                                                          // backflip
  }
  if (slideK > 0.001 && !rollSpins()) {
    const w = slideK, v = MV.roll, T = (n, x) => { P[n] = lerp(P[n], x, w); };
    if (v === 1) {   // knee slide, leaning back with the arms thrown out
      T('hL', 0.05); T('hR', 0.15); T('kL', -1.62); T('kR', -1.55); T('torsoX', 0.78); T('neckX', -0.35); T('sL', -0.6); T('sR', -0.45); T('sLz', 1.0); T('sRz', -1.0); T('eL', 0.3); T('eR', 0.3); T('flare', 0.7); T('torsoY', 0); T('torsoZ', 0);
    } else if (v === 3) {   // feet-first slide: the body tips back over the feet, one leg out, a hand trailing on the ground
      T('bodyX', 1.05); T('hL', 0.45); T('kL', -0.1); T('hR', 0.95); T('kR', -1.35); T('torsoX', -0.5); T('neckX', 0.55); T('sL', -1.1); T('sLz', 0.45); T('eL', 0.2); T('sR', 1.5); T('eR', 0.5); T('sRz', -0.3); T('torsoY', 0); T('torsoZ', 0);
    } else if (v === 4) {   // crouch-dash: still running, folded flat, arms swept back
      P.kL = lerp(P.kL, P.kL * 1.25 - 0.55, w); P.kR = lerp(P.kR, P.kR * 1.25 - 0.55, w); P.hL = lerp(P.hL, P.hL * 0.7 + 0.55, w); P.hR = lerp(P.hR, P.hR * 0.7 + 0.55, w);
      T('torsoX', -1.15); T('neckX', 0.95); T('sL', -1.3); T('sR', -1.3); T('sLz', 0.28); T('sRz', -0.28); T('eL', 0.12); T('eR', 0.12); T('torsoY', 0); T('torsoZ', 0);
    }
  }
  if (rolling && MV.roll === 2 && slideK <= 0.001) { const w = ROLLV.k; P[MV.rollDir > 0 ? 'sR' : 'sL'] = lerp(P[MV.rollDir > 0 ? 'sR' : 'sL'], 2.4, w); }   // shoulder roll: one arm leads
  if (PL.sideT >= 0 && !PL.dead) {   // the side forms in the air (the barrel roll is the original one)
    const u = Math.min(1, PL.sideT / SIDE_T), w = Math.sin(u * PI), d = PL.sideDir, v = MV.air, T = (n, x) => { P[n] = lerp(P[n], x, w); };
    if (v === 1) { P.bodyY += d * PI * 2 * smooth(u); T('sLz', 1.2); T('sRz', -1.2); T('legZ', 0.25); }                       // a flat twist
    else if (v === 2) { T('hL', 1.7); T('hR', 1.7); T('kL', -2.2); T('kR', -2.2); T('sL', 1.2); T('sR', 1.2); T('eL', 1.6); T('eR', 1.6); }   // tilted tuck
    else if (v === 3) { T('legZ', 0.7); T(d > 0 ? 'hR' : 'hL', 0.4); T('sLz', 1.25); T('sRz', -1.25); T('torsoZ', d * 0.4); }   // a side kick
  }
  return P;
}
// the body's turn: flips by form, the shoulder roll's tilt, the superman's pitch, the eagle's twist, the tilted side tuck
function spinRot(Rg, flipping, side) {
  let x = ROLLV.ang, y = 0, z = -side;
  if (flipping) {
    const f = PL.flip, v = MV.flip;
    if (v === 2) { x = -f; y = f * MV.flipDir; }
    else if (v === 3) { x = 0; z += f * MV.flipDir; }
    else if (v === 4) x = f;
    else x = -f;
  } else if (MV.roll === 2 && ROLLV.ang !== 0) z += 0.62 * ROLLV.k * MV.rollDir;
  if (sjOn()) {
    const u = sjU(), e = sjEnv(u);
    if (MV.sj === 1) x += -1.2 * e;
    else if (MV.sj === 4) y += MV.flipDir * PI * 4 * smooth(clamp((u - 0.08) / 0.8, 0, 1));
  }
  if (PL.sideT >= 0 && MV.air === 2 && !PL.dead) z += -PL.sideDir * Math.sin(Math.min(1, PL.sideT / SIDE_T) * PI) * 0.85;
  Rg.spin.rotation.set(x, y, z);
}
const sjBow = () => sjOn() && MV.sj === 3 && sjU() > 0.12 && sjU() < 0.82;

/* ---- dust in the world's own colours (the old slime hooks read JELLY.blue / JELLY.green) ---- */
const DUSTC = [[0x8c8496, 0xb7ab92], [0x6a7a4a, 0x8a8058], [0x9a8a7a, 0xc0b49a], [0x8a7ab8, 0xc8b8f0]];
Object.defineProperty(JELLY, 'blue', { get: () => (DUSTC[curTheme] || DUSTC[0])[0] });
Object.defineProperty(JELLY, 'green', { get: () => (DUSTC[curTheme] || DUSTC[0])[1] });

/* ---- the menu: choose the character ---- */
function drawCharSel() {
  const ch = CHARS[SAVE.char || 0] || CHARS[0];
  const w = Math.min(W - 64, 210), h = 38, x0 = Math.round(W / 2 - w / 2), y0 = Math.round(H - 96);   // under the hero's boots, above the start prompt
  panel(x0, y0, w, h);
  const sc = textW(ch.name, 2) <= w - 12 ? 2 : 1;
  drawText(ch.name, W / 2, y0 + (sc === 2 ? 6 : 9), 9, sc, 'center', 8);
  drawText(ch.sub, W / 2, y0 + 25, 15, 1, 'center', 8);
  for (let i = 0; i < CHARS.length; i++) R(ctx, Math.round(W / 2 - CHARS.length * 4 + i * 8), y0 + h + 4, 5, 3, i === (SAVE.char || 0) ? 9 : 18);
  BTNS.push({ x: x0, y: y0, w, h, id: 'chNext' });
  for (const [d, xa] of [[-1, x0 - 28], [1, x0 + w + 4]]) {
    R(ctx, xa, y0 + 6, 24, 26, 8); R(ctx, xa + 1, y0 + 7, 22, 24, 14);
    for (let i = 0; i < 7; i++) R(ctx, d < 0 ? xa + 8 + i : xa + 15 - i, y0 + 19 - i, 1, 2 * i + 1, 9);   // a filled triangle, tip outward
    BTNS.push({ x: xa, y: y0 + 6, w: 24, h: 26, id: d < 0 ? 'chPrev' : 'chNext' });
  }
}
function drawMenu() { drawMenu__v5(); drawCharSel(); }
function onButton(id) {
  if (id === 'chPrev' || id === 'chNext') { sfx('click'); if (STATE === 'menu') switchChar((SAVE.char || 0) + (id === 'chPrev' ? -1 : 1)); return; }
  onButton__v5(id);
}
