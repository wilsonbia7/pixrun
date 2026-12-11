/* ===== V7-B · fifteen characters on the one rig: the shared body gets real hands, flat knee cops, layered shoulder lames and
   faces with ears, lids, nostrils, chins, hair and beard styles; eleven new warriors join the four (all open from the start).
   Every character is still buildWarrior's skeleton, so every animation fits; a character may swap any joint's base solid
   (restyle: torso, sleeves, forearms, thighs, shins, belt, head, back item, hip item) and the kaftan skirt's length and paint.
   ASSET SLOT (characters): CHARS[i] = { id, name, sub, pal, armour (false: no shared knee cops / bracers), skirt (length, 0 = none),
   robe(col, C, R) skirt paint, dress(R) }. Weapons in the hands hang from RIG.elL / RIG.elR (fist at y −0.215). */
if (!G.cone4) G.cone4 = new THREE.ConeGeometry(1, 1, 4);   // a four-sided point, for the heater shield

/* ---- joints: swap a base solid once ---- */
function reJoint(R, grp, fn) {
  R._re = R._re || new Set();
  if (!R._re.has(grp)) { R._re.add(grp); dropSolid(R, grp.children[0]); }
  return fn ? heroSolid(R, grp, fn) : null;
}
function restyle(R, o) {
  if (o.torso) reJoint(R, R.torso, o.torso);
  if (o.belt) reJoint(R, R.hips, o.belt);
  if (o.sleeve) for (const [g, s] of [[R.shL, -1], [R.shR, 1]]) reJoint(R, g, (m) => o.sleeve(m, s));
  if (o.fore) for (const [g, s] of [[R.elL, -1], [R.elR, 1]]) reJoint(R, g, (m) => o.fore(m, s));
  if (o.thigh) for (const [g, s] of [[R.hpL, -1], [R.hpR, 1]]) reJoint(R, g, (m) => o.thigh(m, s));
  if (o.shin) for (const [g, s] of [[R.knL, -1], [R.knR, 1]]) reJoint(R, g, (m) => o.shin(m, s));
  if (o.head) reJoint(R, R.head, o.head);
  if (o.back !== undefined) { dropSolid(R, R.bow.children[0]); if (o.back) heroSolid(R, R.bow, o.back); }
  if (o.hip !== undefined) { const q = R.lantern.children[0]; dropSolid(R, q.children[0]); if (o.hip) heroSolid(R, q, o.hip); }
  if (o.plume === false) R.plumeR.visible = false;
}

/* ---- small parts ---- */
const tint = (c, k) => { const a = new THREE.Color(c); a.multiplyScalar(k); return a.getHex(); };
// a closed fist at the end of the forearm (palm block, curled fingers, knuckle line, thumb over them); s = −1 left, 1 right
function fist(m, c, s) {
  const cD = tint(c, 0.72);
  m.box(c, 0, -0.196, -0.004, 0.06, 0.07, 0.054);
  m.box(c, 0, -0.226, -0.028, 0.058, 0.032, 0.03);
  for (let k = 0; k < 4; k++) m.box(cD, (k - 1.5) * 0.0145, -0.238, -0.04, 0.011, 0.01, 0.008);
  m.box(c, -s * 0.029, -0.205, -0.03, 0.02, 0.042, 0.02, 0.35, 0, -s * 0.25);
}
// a flat blade segment in the y–z plane at x (thickness along x)
function segYZ(m, c, x, A, B, w, t) { const dy = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dy, dz); m.box(c, x, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, t, L, w, Math.atan2(dz, dy), 0, 0); }
// a blade from point P (y, z) along angle a (0 = up, π/2 = back), length L, base width w, total bend k; spine darker
function bladeYZ(m, x, P, a, L, w, k, cS, cD, n) {
  n = n || 6; let p = P;
  for (let i = 0; i < n; i++) {
    const l = L / n, aa = a + (k * (i + 0.5)) / n, q = [p[0] + Math.cos(aa) * l, p[1] + Math.sin(aa) * l], ww = w * (1 - (0.6 * (i + 1)) / n);
    segYZ(m, cS, x, p, q, ww, 0.01);
    const o = ww * 0.32, py = -Math.sin(aa) * o, pz = Math.cos(aa) * o;
    segYZ(m, cD, x + 0.001, [p[0] + py, p[1] + pz], [q[0] + py, q[1] + pz], ww * 0.22, 0.012);
    p = q;
  }
  return p;
}
// a sword held in the fist: grip through the hand, a guard, the blade trailing back and down (sabre: bend > 0)
function heldSword(m, o) {
  const F = [-0.214, -0.016], a = o.a != null ? o.a : 2.2, d = [Math.cos(a), Math.sin(a)], G0 = [F[0] + d[0] * 0.05, F[1] + d[1] * 0.05];
  segYZ(m, o.grip || 0x3a2418, 0, [F[0] - d[0] * 0.06, F[1] - d[1] * 0.06], G0, 0.024, 0.024);
  m.sph(o.trim || 0xd4a548, 0, F[0] - d[0] * 0.07, F[1] - d[1] * 0.07, 0.018, 0.018, 0.018);
  m.box(o.trim || 0xd4a548, 0, G0[0], G0[1], o.gw || 0.08, 0.016, 0.026, a, 0, 0);
  bladeYZ(m, 0, G0, a, o.len || 0.55, o.w || 0.045, o.bend || 0, o.steel || 0xd4dae2, o.steelD || 0x8a929c, o.n);
}

/* ---- faces: skull, jaw, ears, eyes with lids, nose with nostrils, lips, chin; hair and beard styles ---- */
function faceParts(m, o) {
  const sk = o.skin, skD = o.skinD, lip = o.lip || tint(skD, 0.86), hc = o.hairC != null ? o.hairC : o.beard || o.moust || 0x1a1410, bc = o.beard || o.beardC || hc;
  m.cyl(8, sk, 0, 0.0, 0, 0.058, 0.09).cyl(8, skD, 0, -0.02, 0.0, 0.06, 0.03);
  m.geo(G.sphHi, sk, 0, 0.13, 0, 0.128, 0.148, 0.138, 0, 0, 0, 0, true);
  m.sphR(sk, 0, 0.026, -0.094, 0.036, 0.026, 0.03).sphR(skD, 0, 0.012, -0.084, 0.034, 0.012, 0.024);                    // chin and its shadow
  for (const s of [-1, 1]) {
    if (!o.noEars) m.sphR(sk, 0.13 * s, 0.118, 0.006, 0.016, 0.034, 0.026, 0, 0, 0.12 * s).sphR(skD, 0.137 * s, 0.116, 0.002, 0.008, 0.022, 0.015);   // ears
    m.sphR(skD, 0.046 * s, 0.144, -0.114, 0.034, 0.02, 0.012, 0, 0.3 * s, 0.1 * s);                                       // the eye socket's shade
    m.sphR(o.white || 0xf2ece0, 0.046 * s, 0.142, -0.118, 0.025, 0.012, 0.012, 0, 0.3 * s, 0.12 * s);                     // eye white
    m.sphR(o.eye || 0x2a1a10, 0.044 * s, 0.142, -0.128, 0.0115, 0.0115, 0.006).sphR(0x060506, 0.044 * s, 0.142, -0.132, 0.005, 0.005, 0.003);   // iris, pupil
    m.sphR(o.lid || 0x1a1210, 0.046 * s, 0.152, -0.121, 0.028, 0.0045, 0.01, 0, 0.3 * s, 0.12 * s);                       // upper lid line
    if (o.kohl) m.box(o.kohl, 0.078 * s, 0.146, -0.108, 0.03, 0.005, 0.006, 0, 0.55 * s, -0.12 * s);                       // the kohl wing
    m.sphR(o.brow || hc, 0.048 * s, 0.168, -0.12, 0.036, o.browW || 0.008, 0.014, 0, 0.32 * s, (o.browA != null ? o.browA : 0.18) * s);   // brow
    m.sphR(skD, 0.074 * s, 0.108, -0.102, 0.02, 0.026, 0.012, 0, 0.62 * s, 0);                                           // cheekbone
    if (o.blush) m.sphR(o.blush, 0.064 * s, 0.098, -0.112, 0.022, 0.014, 0.008, 0, 0.6 * s, 0);
    if (o.ear) m.sph(o.ear, 0.136 * s, 0.075, -0.004, 0.012, 0.012, 0.012);                                               // earring
    if (!o.noNose) m.sphR(tint(skD, 0.7), 0.011 * s, 0.083, -0.136, 0.006, 0.004, 0.005);                                // nostril
  }
  if (!o.noNose) m.sphR(sk, 0, 0.12, -0.132, 0.016, 0.046, 0.022, 0.25, 0, 0).sphR(tint(sk, 1.06), 0, 0.09, -0.14, 0.02, 0.016, 0.018);   // nose bridge, tip
  m.sphR(tint(lip, 0.8), 0, 0.061, -0.124, 0.024, 0.005, 0.008).sphR(lip, 0, 0.052, -0.122, 0.02, 0.006, 0.008);          // lips
  if (o.paint) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.box(o.paint, 0.05 * s, 0.112 - k * 0.018, -0.124, 0.03, 0.006, 0.006, 0, 0.3 * s, 0);
  // moustache
  const mk = o.mouK || (o.moust ? 'droop' : null), mc = o.moust || bc;
  for (const s of [-1, 1]) {
    if (mk === 'droop') m.sphR(mc, 0.032 * s, 0.078, -0.124, 0.036, 0.011, 0.012, 0, 0.3 * s, -0.5 * s).sphR(mc, 0.066 * s, 0.05, -0.105, 0.012, 0.03, 0.01, 0, 0.6 * s, -0.2 * s);
    if (mk === 'thin') { m.sphR(mc, 0.028 * s, 0.076, -0.126, 0.03, 0.006, 0.008, 0, 0.3 * s, -0.35 * s); m.box(mc, 0.058 * s, 0.02, -0.112, 0.008, 0.11, 0.008, 0.1, 0, 0.12 * s); }   // a long thin one, down past the chin
    if (mk === 'curl') m.sphR(mc, 0.03 * s, 0.077, -0.126, 0.034, 0.011, 0.012, 0, 0.3 * s, -0.2 * s).sph(mc, 0.064 * s, 0.084, -0.112, 0.012, 0.012, 0.01);
    if (mk === 'full') m.sphR(mc, 0.034 * s, 0.074, -0.126, 0.04, 0.016, 0.016, 0, 0.3 * s, -0.25 * s);
  }
  // beard
  const bk = o.beardK || (o.beard ? 'full' : null);
  if (bk === 'full' || bk === 'braids' || bk === 'big') {
    const big = bk === 'big' ? 1.25 : 1;
    m.sphR(bc, 0, 0.035, -0.07, 0.122, 0.074 * big, 0.08, 0.2, 0, 0).sphR(bc, 0, 0.0 - (big - 1) * 0.08, -0.098, 0.07 * big, 0.06 * big, 0.05, 0.3, 0, 0);
    for (const s of [-1, 1]) m.sphR(bc, 0.112 * s, 0.09, -0.04, 0.026, 0.06, 0.05);                                    // sideburns
    m.sphR(tint(bc, 0.75), 0, 0.054, -0.122, 0.018, 0.008, 0.006);                                                       // the mouth's gap in it
    if (bk === 'braids') for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) m.sph(k & 1 ? tint(bc, 0.82) : bc, 0.03 * s, -0.04 - k * 0.032, -0.1 + k * 0.006, 0.019, 0.02, 0.019); m.cyl(8, o.bead || 0xb8924a, 0.03 * s, -0.17, -0.078, 0.014, 0.018); }
  }
  if (bk === 'wispy') { m.cone(8, bc, 0, -0.03, -0.108, 0.026, 0.12, PI + 0.2, 0, 0); m.sphR(bc, 0, 0.03, -0.11, 0.03, 0.02, 0.02); }   // a pointed chin beard
  if (bk === 'goatee') m.sphR(bc, 0, 0.024, -0.104, 0.03, 0.034, 0.024, 0.2, 0, 0);
  if (bk === 'short') { m.sphR(bc, 0, 0.006, -0.056, 0.12, 0.044, 0.078, 0.15, 0, 0); for (const s of [-1, 1]) m.sphR(bc, 0.11 * s, 0.07, -0.04, 0.03, 0.06, 0.05); }
  if (bk === 'false') { for (let k = 0; k < 5; k++) m.box(k & 1 ? o.bead || 0xd4a548 : bc, 0, 0.0 - k * 0.026, -0.11 - k * 0.004, 0.034 - k * 0.003, 0.026, 0.024); }   // the pharaoh's plaited false beard
  // hair
  const hk = o.hairK;
  if (hk === 'short' || hk === 'long' || hk === 'topknot' || hk === 'slick') {
    m.geo(G.sphHi, hc, 0, 0.19, 0.022, 0.134, 0.118, 0.142, 0, 0, 0, 0, true);
    for (const s of [-1, 1]) m.sphR(hc, 0.118 * s, 0.15, 0.02, 0.026, 0.06, 0.08);                                        // over the temples
    m.sphR(tint(hc, 0.82), 0, 0.22, -0.11, 0.1, 0.03, 0.03, -0.3, 0, 0);                                                  // the hairline's fringe
    m.sphR(hc, 0, 0.11, 0.045, 0.128, 0.12, 0.1);                                                                       // the back of the head, down to the nape
  }
  if (hk === 'long') {
    m.sphR(hc, 0, 0.09, 0.08, 0.13, 0.15, 0.07).sphR(tint(hc, 0.85), 0, 0.0, 0.07, 0.12, 0.08, 0.06);                   // falling to the shoulders at the back
    for (const s of [-1, 1]) m.sphR(hc, 0.122 * s, 0.06, -0.01, 0.03, 0.11, 0.06);                                       // locks by the cheeks
  }
  if (hk === 'topknot') { m.sph(hc, 0, 0.31, 0.03, 0.052, 0.05, 0.052); m.cyl(8, o.pin || 0xd4a548, 0, 0.31, 0.03, 0.058, 0.02); m.box(o.pin || 0xd4a548, 0, 0.32, 0.03, 0.17, 0.008, 0.008); }
  if (hk === 'mongol') {   // shaved crown under the hat; two braids looped behind the ears
    for (const s of [-1, 1]) { m.geo(G.torus, hc, 0.132 * s, 0.07, 0.04, 0.03, 0.045, 0.03, 0, PI / 2, 0); m.sphR(hc, 0.13 * s, 0.13, 0.03, 0.02, 0.04, 0.03); }
  }
}

/* ---- the shared armoured body, refined: fists in place of the glove balls, slimmer shoulder lames, flat knee cops ---- */
function heroDetail(R) {
  heroDetail__v7(R);
  for (const kn of [R.knL, R.knR]) dropSolid(R, kn.children[kn.children.length - 1]);   // the v6 knee solid (a round ball that read as a white knee) ...
  for (const [kn, s] of [[R.knL, -1], [R.knR, 1]]) heroSolid(R, kn, (m) => {           // ... comes back with its straps and heel, and a flat knee cop
    m.cyl(8, HERO.belt, 0, -0.235, 0, 0.051, 0.022).box(HERO.trim, 0.045 * s, -0.235, -0.012, 0.016, 0.026, 0.02);
    m.box(HERO.belt, 0, -0.335, 0.045, 0.07, 0.04, 0.05).box(HERO.fur, 0, -0.355, -0.04, 0.104, 0.012, 0.22).box(HERO.belt, 0.0, -0.12, -0.05, 0.012, 0.16, 0.008);
  });
  // knee cops: a flat fluted plate with side wings and a small boss
  for (const [kn, s] of [[R.knL, -1], [R.knR, 1]]) heroSolid(R, kn, (m) => {
    m.sphR(HERO.steel2, 0, 0.018, -0.056, 0.058, 0.07, 0.026, -0.12, 0, 0).sphR(HERO.steel, 0, 0.024, -0.064, 0.044, 0.054, 0.018, -0.12, 0, 0);
    for (const w of [-1, 1]) m.box(HERO.steel2, 0.05 * w, 0.012, -0.034, 0.012, 0.06, 0.05, 0, 0.5 * w, 0);
    m.sph(HERO.trim, 0, 0.028, -0.084, 0.012, 0.012, 0.008).box(HERO.steelD, 0, -0.028, -0.06, 0.07, 0.008, 0.02);
  });
  for (const [el, s] of [[R.elL, -1], [R.elR, 1]]) {   // the forearm: sleeve, bracer with a ridge and gilded rims, a fist
    reJoint(R, el, (m) => {
      m.geo(G.armL, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
      m.cyl(8, HERO.steel, 0, -0.092, 0, 0.049, 0.13).cyl(8, HERO.trim, 0, -0.028, 0, 0.051, 0.012).cyl(8, HERO.trim, 0, -0.156, 0, 0.051, 0.012);
      m.box(HERO.steelL, 0, -0.092, -0.05, 0.012, 0.11, 0.008).box(HERO.steelD, 0.05 * s, -0.092, 0, 0.006, 0.1, 0.03);
      fist(m, HERO.glove, s);
    });
  }
  for (const [sh, s] of [[R.shL, -1], [R.shR, 1]]) reJoint(R, sh, (m) => {   // sleeve and a pauldron of curved lames on the outer side only
    m.geo(G.armU, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
    m.sph(HERO.steel, 0.016 * s, 0.026, 0, 0.068, 0.04, 0.074, true).sph(HERO.trim, 0.03 * s, 0.06, 0, 0.012, 0.012, 0.012);
    for (let k = 0; k < 4; k++) for (let j = -3; j <= 3; j++) {
      const a = (s > 0 ? 0 : PI) + j * 0.34, r = 0.06 + k * 0.007, y = 0.0 - k * 0.034;
      m.box((j + k) % 3 === 0 ? HERO.steel2 : HERO.steel, Math.cos(a) * r + 0.016 * s, y, Math.sin(a) * r, 0.032, 0.04, 0.01, 0, PI / 2 - a, 0);
      m.box(HERO.lace, Math.cos(a) * (r + 0.003) + 0.016 * s, y - 0.02, Math.sin(a) * (r + 0.003), 0.034, 0.005, 0.006, 0, PI / 2 - a, 0);
    }
  });
}

/* ---- cloth bodies for the unarmoured ---- */
// the torso as cloth (wider at the shoulders), shoulder masses, two front folds; at height y the front surface is z ≈ −(0.0875 + 0.089 y)
const trX = (y) => 0.165 * (0.7 + 0.3 * clamp(y / 0.42, 0, 1)), trZ = (y) => 0.125 * (0.7 + 0.3 * clamp(y / 0.42, 0, 1));
const tzx = (x, y) => -trZ(y) * Math.sqrt(Math.max(0.05, 1 - (x / trX(y)) ** 2)) - 0.004, tzF = (y) => tzx(0, y);
// a flat piece lying on the torso's curved cloth at (x, y): turned to follow the surface, tilted with the taper; o.back for the back
function onT(m, c, x, y, w, h, d, o) {
  o = o || {};
  const rx = trX(y), rz = trZ(y), u = clamp(x / rx, -0.96, 0.96), th = (o.back ? 1 : -1) * Math.acos(u), ct = Math.cos(th), st = Math.sin(th);
  let nx = ct / rx, nz = st / rz; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
  const off = (o.off || 0) + 0.003 + d / 2;
  m.box(c, rx * ct + nx * off, y, rz * st + nz * off, w, h, d, (o.back ? 1 : -1) * 0.089 * Math.abs(st), Math.atan2(-rz * ct, -rx * st), (o.back ? -1 : 1) * (o.rz || 0));
}
// a strap or edge laid over the torso from (x0, y0) to (x1, y1), in short pieces that each follow the surface
function strapT(m, c, x0, y0, x1, y1, w, d, o) {
  o = o || {}; const L = Math.hypot(x1 - x0, y1 - y0), n = o.n || Math.max(2, Math.round(L / 0.035)), rz = Math.atan2(-(x1 - x0), y1 - y0);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; onT(m, c, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w, (L / n) * 1.2, d, { off: o.off, rz, back: o.back }); }
}
function clothTorso(m, c, cD, o) {
  o = o || {};
  m.geo(G.tcyl12, c, 0, 0.2, 0, 0.165, 0.42, 0.125, PI, 0, 0);
  m.sph(c, -0.15, 0.36, 0, 0.075, 0.07, 0.085, true).sph(c, 0.15, 0.36, 0, 0.075, 0.07, 0.085, true);
  if (!o.noFolds) for (const x of [-0.06, 0.07]) strapT(m, cD, x, 0.06, x + 0.012, 0.3, 0.008, 0.004, { off: -0.004 });
  if (o.pecs) for (const s of [-1, 1]) m.sphR(c, 0.06 * s, 0.3, tzx(0.06, 0.3) + 0.022, 0.062, 0.05, 0.03).sphR(cD, 0.06 * s, 0.255, tzx(0.06, 0.255) + 0.02, 0.05, 0.008, 0.02);
}
// a ring around the torso at height y (bands, stripes, edges), slightly proud of the cloth
function torsoRing(m, c, y, h, k) { m.geo(G.cyl12, c, 0, y, 0, trX(y) * (k || 1.03), h, trZ(y) * (k || 1.03)); }
function plainArm(m, c, s, cuff) { m.geo(G.armU, c, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true); if (cuff) m.cyl(8, cuff, 0, -0.17, 0, 0.05, 0.02); }
function plainFore(m, c, hand, s, o) {
  o = o || {};
  m.geo(G.armL, c, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
  if (o.wide) m.geo(G.tcyl12, c, 0, -0.13, 0, o.wide, 0.12, o.wide, PI, 0, 0).geo(G.tcyl12, o.wideIn || tint(c, 0.6), 0, -0.135, 0, o.wide * 0.86, 0.12, o.wide * 0.86, PI, 0, 0);   // a wide sleeve's mouth
  if (o.cuff) m.cyl(8, o.cuff, 0, -0.16, 0, 0.048, 0.03);
  if (o.wrist) m.cyl(8, o.wrist, 0, -0.17, 0, 0.042, 0.022);
  fist(m, hand, s);
}
function plainThigh(m, c, o) { o = o || {}; m.geo(G.legU, c, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true); if (o.band) m.cyl(8, o.band, 0, -0.3, 0, 0.06, 0.03); }
// shins and feet: 'boot' (tall), 'shoe', 'sandal' (bare shin, straps), 'sock' (knee sock + shoe), 'wrap' (leg wraps), 'slipper' (curled toe)
function plainShin(m, k, o) {
  const c = o.c, cD = tint(c, 0.7), sole = o.sole || 0x241a14;
  if (k === 'boot' || k === 'slipper') m.geo(G.legL, c, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
  else m.geo(G.legL, o.leg, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true);
  if (k === 'boot') { m.cyl(8, cD, 0, 0.0, 0, 0.066, 0.05); if (o.trim) m.cyl(8, o.trim, 0, -0.03, 0, 0.06, 0.01); }
  if (k === 'sock') { m.geo(G.legL, o.sock, 0, 0.002, 0, 1.08, 1.0, 1.08, 0, 0, 0, 0, true); m.cyl(8, tint(o.sock, 0.84), 0, -0.02, 0, 0.064, 0.03); for (let i = 0; i < 4; i++) m.box(tint(o.sock, 0.78), 0, -0.08 - i * 0.03, -0.056, 0.05, 0.006, 0.006); }
  if (k === 'wrap') for (let i = 0; i < 6; i++) m.cyl(8, i & 1 ? o.wrap : tint(o.wrap, 0.82), 0, -0.04 - i * 0.04, 0, 0.058 - i * 0.002, 0.036, 0.18 * (i & 1 ? 1 : -1), 0, 0);
  if (k === 'sandal') {
    m.geo(G.sphHi, o.leg, 0, -0.3, -0.04, 0.055, 0.045, 0.11, 0, 0, 0, 0, true);
    m.box(c, 0, -0.345, -0.04, 0.09, 0.02, 0.21); for (const y of [-0.31, -0.25, -0.19]) m.cyl(8, c, 0, y, 0, 0.056, 0.012);
    m.box(c, 0, -0.32, -0.1, 0.07, 0.012, 0.012);
    return;
  }
  const toe = k === 'slipper' ? 1 : 0;
  m.geo(G.sphHi, c, 0, -0.3, -0.04, 0.062, 0.056, 0.118, 0, 0, 0, 0, true);
  if (toe) m.sph(c, 0, -0.28, -0.16, 0.026, 0.03, 0.03).sph(c, 0, -0.255, -0.17, 0.016, 0.02, 0.016);                    // turned-up toe
  m.box(sole, 0, -0.345, -0.04, 0.1, 0.02, 0.21).box(tint(sole, 0.8), 0, -0.345, 0.052, 0.08, 0.03, 0.05);
  if (k === 'shoe' || k === 'sock') { m.box(o.buckle || cD, 0, -0.27, -0.09, 0.05, 0.02, 0.03); }
}
// a sash or belt with a knot / buckle at the front
function waist(m, c, o) {
  o = o || {};
  m.geo(G.cyl12, o.under || c, 0, 0.02, 0, 0.155, 0.12, 0.125);
  m.geo(G.cyl12, c, 0, 0.075, 0, 0.172, o.h || 0.05, 0.138);
  if (o.knot) { m.sph(o.knot, 0.05, 0.075, -0.14, 0.03, 0.026, 0.018); m.box(o.knot, 0.06, 0.01, -0.142, 0.03, 0.12, 0.01, 0, 0, 0.1).box(tint(o.knot, 0.8), 0.035, 0.0, -0.14, 0.026, 0.1, 0.01, 0, 0, -0.1); }
  if (o.buckle) m.box(o.buckle, 0, 0.075, -0.142, 0.05, 0.042, 0.012).box(tint(o.buckle, 0.6), 0, 0.075, -0.148, 0.026, 0.02, 0.006);
}
function robeCols(col, C, R, o) {
  const a = new THREE.Color(o.a), b = new THREE.Color(o.b != null ? o.b : o.a), c = new THREE.Color();
  for (let j = 0; j <= C; j++) for (let r = 0; r < R; r++) {
    const i = j * R + r, jj = j % C;
    c.copy(j % 2 ? b : a);
    if (o.stripe && (jj % o.stripe.n) < (o.stripe.w || 1)) c.setHex(o.stripe.c);
    if (o.front != null && Math.abs(jj - C / 2) <= (o.fw || 0)) c.setHex(o.front);
    else if (o.hem != null && r >= R - (o.hemR || 1)) { c.setHex(o.hem); if (j % 2) c.multiplyScalar(0.86); }
    else if (o.band != null && r === R - 1 - (o.hemR || 1)) c.setHex(o.band);
    if (o.top != null && r === 0) c.setHex(o.top);
    col.set([c.r, c.g, c.b], i * 3);
  }
}

/* ---- the Kipchak's mask, with relief: sockets, gilded brows, a riveted rim, a sculpted moustache ---- */
function kipcakHead(m) {
  const MK = 0xb8bec8, MD = 0x8a909a, MDD = 0x5c626c;
  m.cyl(8, HERO.mailD, 0, 0.0, 0, 0.058, 0.09);
  m.geo(G.sphHi, MK, 0, 0.13, 0, 0.13, 0.15, 0.14, 0, 0, 0, 0, true);
  m.sphR(MK, 0, 0.118, -0.134, 0.019, 0.05, 0.022, 0.25, 0, 0).sphR(MD, 0, 0.088, -0.142, 0.02, 0.015, 0.016);
  for (const s of [-1, 1]) {
    m.sphR(MDD, 0.047 * s, 0.144, -0.118, 0.038, 0.02, 0.014, 0, 0.3 * s, 0.2 * s);                    // a deep socket ...
    m.sphR(HERO.eye, 0.047 * s, 0.144, -0.126, 0.032, 0.0075, 0.012, 0, 0.3 * s, 0.22 * s);             // ... and the slit in it
    m.sphR(HERO.trim, 0.05 * s, 0.168, -0.124, 0.042, 0.008, 0.016, 0, 0.32 * s, 0.26 * s);            // gilded brows
    m.sphR(MD, 0.07 * s, 0.108, -0.11, 0.024, 0.032, 0.014, 0, 0.62 * s, 0);                           // cheek plates
    m.sphR(HERO.moust, 0.03 * s, 0.079, -0.126, 0.036, 0.012, 0.013, 0, 0.3 * s, -0.42 * s).sphR(HERO.moust, 0.062 * s, 0.06, -0.112, 0.013, 0.024, 0.011, 0, 0.6 * s, -0.25 * s);
    for (let k = 0; k < 4; k++) m.sph(HERO.trim, 0.112 * s, 0.07 + k * 0.04, -0.07 + k * 0.006, 0.008, 0.008, 0.006);   // rivets down the mask's edge
    m.box(MDD, 0.1 * s, 0.13, -0.09, 0.006, 0.16, 0.012, 0, 0.9 * s, 0);                               // the edge line
  }
  m.sphR(MDD, 0, 0.058, -0.125, 0.018, 0.005, 0.008).sphR(MD, 0, 0.03, -0.11, 0.034, 0.024, 0.02);      // mouth slit, chin
  m.geo(G.cyl12, HERO.trim, 0, 0.205, 0, 0.143, 0.045, 0.15);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.box(HERO.steelL, Math.cos(a) * 0.145, 0.205, Math.sin(a) * 0.152, 0.014, 0.014, 0.012, 0, PI / 2 - a, 0); }
  m.geo(G.tcyl12, HERO.steel, 0, 0.26, 0, 0.142, 0.07, 0.148, 0, 0, 0, 0, true);
  m.geo(G.cone12, HERO.steel, 0, 0.35, 0, 0.1, 0.11, 0.105, 0, 0, 0, 0, true);
  m.geo(G.cyl12, HERO.steelD, 0, 0.297, 0, 0.101, 0.008, 0.106);
  m.box(HERO.trim, 0, 0.258, -0.131, 0.04, 0.04, 0.01, 0.56, 0, PI / 4).box(HERO.lace, 0, 0.258, -0.136, 0.016, 0.016, 0.006, 0.56, 0, PI / 4);
  m.cyl(8, HERO.steel, 0, 0.43, 0, 0.012, 0.06).sph(HERO.trim, 0, 0.41, 0, 0.02, 0.02, 0.02, true);
  m.geo(G.avent, HERO.mail, 0, 0.1075, 0.01, 0.195, 0.165, 0.205, 0, 0, 0, 0.16).geo(G.aventIn, HERO.mailD, 0, 0.1075, 0.01, 0.193, 0.165, 0.203);
  for (let k = 0; k < 9; k++) { const a = PI * 1.5 + (k - 4) * 0.28 + PI; m.box(HERO.mailD, Math.cos(a) * 0.19, 0.04, Math.sin(a) * 0.2 + 0.01, 0.006, 0.12, 0.006, 0, PI / 2 - a, 0); }   // rows in the mail at the back
}

/* ---- the new warriors ---- */
const SK = {
  kaan: [0xc8946a, 0xa47250], arab: [0xbe8860, 0x9a6844], eng: [0xf0c8a8, 0xd4a488], vik: [0xeebc9c, 0xcc987c],
  ass: [0xae7a56, 0x8a5c3e], pir: [0xd6a07a, 0xb07a58], cn: [0xe8c49e, 0xc89e7a], ago: [0x5e3c2a, 0x42281c],
  egy: [0xb87a50, 0x925a38], ger: [0xf0c0a0, 0xd09a80], mime: [0xf4f0ec, 0xd6d0ca]
};
CHARS.push(
  { // KAAN — the khan of the steppe: an ivory deel crossed to the right, gold brocade edges, a sable-brimmed hat with a gold finial,
    // the Mongol braids looped behind the ears, a thin long moustache and a pointed beard; two sabres, the bow and quiver on his back
    id: 'kaan', name: 'KAAN', sub: 'BOZKIRIN HANI - İKİ KILIÇ', armour: false, skirt: 0.48,
    pal: { cloak: 0xe8dcc4, cloak2: 0xd8ccb2, cloakD: 0xc4b698, trim: 0xd8a83a, fur: 0x3a2a20, furD: 0x5a4430, pants: 0x2c3448, boot: 0x2a1e18, belt: 0x2a4a7a, glove: 0xc8946a, lace: 0x3a2418 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xe8dcc4, b: 0xdacdb2, hem: 0x3a2a20, hemR: 1, band: 0xd8a83a, front: 0xd8a83a }); },
    dress(R) {
      const [sk, skD] = SK.kaan;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x221e1c, hairK: 'mongol', beardC: 0x2e2a26, beardK: 'wispy', mouK: 'thin', browA: 0.28, eye: 0x1c120c });
          m.geo(G.cyl12, 0x3a2a20, 0, 0.215, 0.0, 0.158, 0.07, 0.166);                                            // sable brim
          for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2; m.box(0x4e3a2c, Math.cos(a) * 0.16, 0.215, Math.sin(a) * 0.168, 0.03, 0.072, 0.012, 0, PI / 2 - a, 0); }   // fur tufts
          m.geo(G.sphHi, 0xe8dcc4, 0, 0.27, 0.0, 0.13, 0.12, 0.136, 0, 0, 0, 0, true);                            // the ivory crown of the hat
          for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.box(0xd8a83a, Math.cos(a) * 0.1, 0.31, Math.sin(a) * 0.104, 0.008, 0.1, 0.006, Math.sin(a) * 0.5, PI / 2 - a, -Math.cos(a) * 0.5); }   // gold seams
          m.cyl(8, 0xd8a83a, 0, 0.39, 0, 0.026, 0.03).sph(0xc8242c, 0, 0.42, 0, 0.022, 0.03, 0.022, true).cyl(8, 0xd8a83a, 0, 0.45, 0, 0.008, 0.03);   // finial with a red stone
          for (const s of [-1, 1]) m.box(0xc8242c, 0.07 * s, 0.19, 0.12, 0.016, 0.22, 0.008, 0.25, 0, 0.1 * s);   // two red ribbons behind
        },
        torso: (m) => {
          clothTorso(m, HERO.cloak, HERO.cloakD);
          const y0 = 0.4, y1 = 0.12;
          strapT(m, 0xd8a83a, -0.04, y0, 0.12, y1, 0.034, 0.008); strapT(m, 0x2a4a7a, -0.03, y0, 0.13, y1, 0.012, 0.006, { off: 0.008 });   // the crossed collar edge, gold over blue
          m.geo(G.torus, 0x3a2a20, 0, 0.405, 0, 0.11, 0.1, 0.125, PI / 2, 0, 0, 0.2);                                  // fur collar
          for (const [x, y] of [[0.105, 0.16], [0.07, 0.24]]) m.sph(0xd8a83a, x + 0.03, y, tzx(x + 0.03, y) - 0.004, 0.012, 0.012, 0.01);   // knot buttons
          for (const y of [0.2, 0.3]) for (const s of [-1, 1]) onT(m, 0xcab894, 0.085 * s, y, 0.06, 0.006, 0.004, { rz: 0.3 * s });   // brocade pattern
        },
        belt: (m) => {
          waist(m, 0x2a4a7a, { under: HERO.cloak, knot: 0x2a4a7a, h: 0.06 });
          for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; m.box(0xd8a83a, Math.cos(a) * 0.175, 0.075, Math.sin(a) * 0.141, 0.024, 0.026, 0.01, 0, PI / 2 - a, 0); }
          m.box(0xd8a83a, -0.11, 0.0, 0.13, 0.016, 0.08, 0.01).cyl(8, 0x6a4a2a, -0.11, -0.06, 0.13, 0.025, 0.05);   // a flint pouch
        },
        sleeve: (m, s) => plainArm(m, HERO.cloak2, s),
        fore: (m, s) => { plainFore(m, HERO.cloak2, sk, s, { cuff: 0x3a2a20 }); heldSword(m, { len: 0.6, w: 0.05, bend: 0.32, a: 2.15, trim: 0xd8a83a, grip: 0x2a1e18 }); },
        thigh: (m) => plainThigh(m, HERO.pants),
        shin: (m) => plainShin(m, 'slipper', { c: 0x2a1e18, trim: 0xd8a83a }),
        plume: false
      });
    }
  },
  { // BEDEVİ — the desert warrior: a red-and-white checked keffiyeh under the black double agal, a white thobe to the ankles, a brown
    // bisht with gold edges over the shoulders, a curved khanjar at the front of the belt, a scimitar in the hand, sandals
    id: 'bedevi', name: 'BEDEVİ', sub: 'ÇÖLÜN SAVAŞÇISI - PALA VE HANÇER', armour: false, skirt: 0.6,
    pal: { cloak: 0xf0ece2, cloak2: 0xe2ddd0, cloakD: 0xcac4b4, trim: 0xd4a548, fur: 0x5a3a22, pants: 0xe6e0d2, belt: 0x5a3a22, glove: 0xbe8860 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xf0ece2, b: 0xe2ddd0, hem: 0xd8d2c4, front: 0xe8e2d6 }); },
    dress(R) {
      const [sk, skD] = SK.arab, BI = 0x5a3a22;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x141010, beardC: 0x161212, beardK: 'short', mouK: 'full', browA: 0.22, browW: 0.01, eye: 0x24160c, noEars: true });
          m.geo(G.sphHi, 0xf2eee6, 0, 0.17, 0.02, 0.15, 0.15, 0.156, 0, 0, 0, 0, true);                         // the keffiyeh over the head
          for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const a = PI * 0.15 + (j / 6) * PI * 0.7, y = 0.11 + i * 0.04; if ((i + j) % 2) continue; m.box(0xc0242a, Math.cos(a) * 0.152, y, Math.sin(a) * 0.158 + 0.02, 0.03, 0.03, 0.006, 0, PI / 2 - a, 0); }   // the red check at the back
          for (const s of [-1, 1]) { m.box(0xf2eee6, 0.15 * s, 0.03, 0.03, 0.03, 0.26, 0.15, 0, 0, 0.06 * s); for (let i = 0; i < 4; i++) m.box(0xc0242a, 0.166 * s, 0.1 - i * 0.06, 0.03, 0.004, 0.026, 0.12); }   // its sides falling to the shoulders
          m.box(0xf2eee6, 0, 0.0, 0.1, 0.26, 0.26, 0.05);                                                        // and the back
          m.box(0xf2eee6, 0, 0.23, -0.13, 0.25, 0.03, 0.04);                                                     // the fold over the brow
          m.geo(G.torus, 0x141012, 0, 0.255, 0.01, 0.145, 0.15, 0.06, PI / 2, 0, 0, 0.18).geo(G.torus, 0x141012, 0, 0.285, 0.015, 0.14, 0.145, 0.06, PI / 2, 0, 0, 0.18);   // the black double agal
          m.box(0x141012, 0, 0.27, 0.15, 0.02, 0.08, 0.02).box(0x141012, 0.02, 0.16, 0.16, 0.01, 0.14, 0.01);   // its tassels at the back
        },
        torso: (m) => {
          clothTorso(m, 0xf0ece2, 0xd2ccbe);
          strapT(m, 0xd2ccbe, 0, 0.26, 0, 0.41, 0.014, 0.004);                                               // the thobe's front placket
          for (let k = 0; k < 3; k++) m.sph(0xd4a548, 0, 0.38 - k * 0.04, tzF(0.38 - k * 0.04) - 0.004, 0.007, 0.007, 0.005);
          // the bisht: an open brown cloak from the shoulders, gold-edged at the front
          for (const s of [-1, 1]) { m.box(BI, 0.13 * s, 0.2, 0.0, 0.05, 0.42, 0.26, 0, 0, 0.06 * s); m.box(0xd4a548, 0.115 * s, 0.19, -0.134, 0.022, 0.32, 0.01, 0, 0.2 * s, 0.06 * s); }
          m.box(BI, 0, 0.2, 0.13, 0.32, 0.44, 0.04).box(tint(BI, 0.8), 0, 0.2, 0.152, 0.01, 0.4, 0.006);
          m.geo(G.torus, BI, 0, 0.41, 0, 0.12, 0.12, 0.13, PI / 2, 0, 0, 0.16);
        },
        belt: (m) => {
          waist(m, 0x6a4628, { under: 0xf0ece2, h: 0.045, buckle: 0xd4a548 });
          const S = [0.02, 0.06, -0.15]; for (let i = 0; i < 6; i++) { const t = i / 6, u = (i + 1) / 6, curve = (v) => [S[0] + 0.07 * v * v, S[1] - 0.18 * v, S[2] - 0.02 * v + 0.05 * v * v * v]; const A = curve(t), B = curve(u); m.beam(i === 5 ? 0xd4a548 : 0xb0802a, A, B, 0.04 - i * 0.004); }   // the khanjar's sheath, J-curved
          m.box(0xd4a548, 0.02, 0.1, -0.152, 0.03, 0.06, 0.02).sph(0xc8c0a8, 0.02, 0.14, -0.152, 0.02, 0.02, 0.016);
        },
        sleeve: (m, s) => { plainArm(m, 0xe8e2d6, s); m.box(BI, 0.03 * s, -0.04, 0, 0.11, 0.2, 0.11); },
        fore: (m, s) => { plainFore(m, 0xe8e2d6, sk, s, { wide: 0.062, wideIn: 0xb8b2a4 }); if (s > 0) heldSword(m, { len: 0.62, w: 0.06, bend: 0.5, a: 2.25, trim: 0xd4a548, grip: 0x2a1a10, gw: 0.06 }); },
        thigh: (m) => plainThigh(m, 0xe6e0d2),
        shin: (m) => plainShin(m, 'sandal', { c: 0x6a4628, leg: sk }),
        back: null, hip: null, plume: false
      });
    }
  },
  { // İNGİLİZ ŞÖVALYE — fair hair to the jaw, a mail hauberk under a white surcoat with St George's red cross, a sword at the hip, a heater
    // shield with three gold lions on the back, mail chausses and steel poleyns
    id: 'ingiliz', name: 'İNGİLİZ ŞÖVALYE', sub: 'ASLAN YÜREKLİ - KILIÇ VE KALKAN', armour: true, skirt: 0.42,
    pal: { cloak: 0xeeeae0, cloak2: 0x8a929c, cloakD: 0xd6d0c2, trim: 0xd4a548, steel: 0xb4bcc6, steel2: 0x969ea8, steelL: 0xd8dee4, steelD: 0x5c636c, mail: 0x7e8690, mailD: 0x4a5058, pants: 0x7e8690, boot: 0x4a3a2c, belt: 0x3a2418, glove: 0x5a4028, lace: 0x4a5058 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xeeeae0, b: 0xe2ddd0, hem: 0xc8242c, hemR: 1, front: 0xc8242c, fw: 1 }); },
    dress(R) {
      const [sk, skD] = SK.eng, HC = 0xe0b850;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: HC, hairK: 'long', beardC: 0xc89a3a, beardK: 'short', brow: 0xb88a30, browA: 0.12, eye: 0x3a6aa8, blush: 0xe8a088, lip: 0xc07868 });
          m.box(tint(HC, 0.85), 0, 0.25, -0.07, 0.2, 0.04, 0.1, -0.35, 0, 0);                                     // fringe swept to the side
          m.geo(G.torus, 0x7e8690, 0, 0.0, 0.0, 0.1, 0.1, 0.12, PI / 2, 0, 0, 0.2);                               // the mail coif, down at the neck
        },
        torso: (m) => {
          clothTorso(m, 0x7e8690, 0x4a5058, { noFolds: true });
          for (let r = 0; r < 9; r++) { const y = 0.02 + r * 0.045; torsoRing(m, r & 1 ? 0x6e767e : 0x8a929a, y, 0.01, 1.01); }   // mail courses
          m.geo(G.tcyl12, 0xeeeae0, 0, 0.165, 0, 0.165 * 1.035, 0.35, 0.125 * 1.04, PI, 0, 0);   // the sleeveless surcoat over the mail
          for (const back of [false, true]) { strapT(m, 0xc8242c, 0, 0.0, 0, 0.33, 0.05, 0.005, { back, off: 0.006 }); strapT(m, 0xc8242c, -0.12, 0.23, 0.12, 0.23, 0.05, 0.005, { back, off: 0.006 }); }   // St George's cross
          torsoRing(m, 0xd4a548, 0.335, 0.012, 1.06);
        },
        belt: (m) => {
          waist(m, 0x3a2418, { under: 0xeeeae0, buckle: 0xd4a548 });
          const S = [-0.2, 0.05, -0.05], E = [-0.26, -0.4, 0.22];
          m.beam(0x2a1a12, S, E, 0.034).beam(0xd4a548, [E[0], E[1] + 0.02, E[2] - 0.01], E, 0.038);              // the scabbard, a gilded chape
          m.box(0xd4a548, S[0], S[1] + 0.012, S[2] - 0.012, 0.022, 0.016, 0.11, 0.55, 0, 0);                       // the cross guard
          m.beam(0x3a2418, [S[0], S[1] + 0.02, S[2] - 0.02], [S[0] + 0.004, S[1] + 0.1, S[2] - 0.11], 0.02).sph(0xd4a548, S[0] + 0.005, S[1] + 0.11, S[2] - 0.124, 0.022, 0.022, 0.022, true);
        },
        back: (m) => {   // the heater shield, white with three gold lions (simple passant shapes), slung on the back
          m.box(0x3a2418, 0, 0.03, 0.0, 0.37, 0.36, 0.03); m.cone(4, 0x3a2418, 0, -0.2, 0.0, 0.26, 0.12, PI, PI / 4, 0);   // the wooden heater shape
          m.box(0xc8242c, 0, 0.03, 0.018, 0.35, 0.34, 0.012); m.cone(4, 0xc8242c, 0, -0.19, 0.018, 0.245, 0.11, PI, PI / 4, 0);
          for (let k = 0; k < 3; k++) { const y = 0.14 - k * 0.1, w = 0.15 - k * 0.025; m.box(0xe0b040, 0, y, 0.028, w, 0.03, 0.008).box(0xe0b040, -w / 2 + 0.012, y + 0.028, 0.028, 0.026, 0.04, 0.008).box(0xe0b040, w / 2 - 0.006, y - 0.024, 0.028, 0.018, 0.03, 0.008).box(0xe0b040, -w / 2 - 0.01, y + 0.01, 0.028, 0.03, 0.01, 0.008); }   // three gold lions passant
          m.box(0xd4a548, 0, 0.205, 0.026, 0.36, 0.016, 0.01);
        },
        hip: null, plume: false
      });
      R.bow.position.set(0.0, 0.22, 0.175); R.bow.rotation.set(0, 0, 0.12); R.bowHome = { p: [0, 0.22, 0.175], r: [0, 0, 0.12] };
    }
  },
  { // VİKİNG — braided fair beard, a rounded helmet with a spectacle guard, a fur cloak, a wool tunic, leg wraps, a bearded axe in the
    // hand, a round painted shield on the back and a drinking horn at the hip
    id: 'viking', name: 'VİKİNG', sub: 'KUZEYİN AKINCISI - BALTA VE KALKAN', armour: false, skirt: 0.26,
    pal: { cloak: 0x4a6a52, cloak2: 0x3e5a46, cloakD: 0x2e4436, trim: 0xb8924a, fur: 0x6a5240, pants: 0x6a5a48, belt: 0x3a2418, glove: 0xeebc9c },
    robe(col, C, R) { robeCols(col, C, R, { a: 0x4a6a52, b: 0x42604a, hem: 0xb8924a, hemR: 1 }); },
    dress(R) {
      const [sk, skD] = SK.vik, HC = 0xd8b060;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: HC, hairK: 'long', beardC: 0xd0a050, beardK: 'braids', moust: 0xc89848, mouK: 'droop', brow: 0xb8903c, browA: 0.24, eye: 0x4a7ab0, blush: 0xe0907a, bead: 0x9aa2ac });
          m.geo(G.hemi, 0x8a929c, 0, 0.19, 0.01, 0.15, 0.16, 0.155);                                               // the rounded helmet bowl
          m.geo(G.cyl12, 0x6a7078, 0, 0.2, 0.01, 0.153, 0.024, 0.158);
          m.box(0x6a7078, 0, 0.29, 0.01, 0.018, 0.14, 0.3, 0.0, 0, 0).box(0x6a7078, 0, 0.29, 0.01, 0.3, 0.14, 0.018);   // the cross bands
          for (const s of [-1, 1]) { m.geo(G.torus, 0x6a7078, 0.046 * s, 0.142, -0.13, 0.032, 0.026, 0.02, 0, 0, 0, 0.12); }   // spectacle guard
          m.box(0x6a7078, 0, 0.12, -0.146, 0.018, 0.08, 0.012);                                                    // nasal
        },
        torso: (m) => {
          clothTorso(m, 0x4a6a52, 0x2e4436);
          torsoRing(m, 0xb8924a, 0.05, 0.02); m.box(0xb8924a, 0, 0.36, tzF(0.36) - 0.002, 0.1, 0.012, 0.006);
          for (let k = 0; k < 4; k++) m.box(0xb8924a, -0.035 + k * 0.023, 0.33, tzF(0.33) - 0.003, 0.012, 0.012, 0.006, 0, 0, PI / 4);   // woven trim
          // the fur cloak over the shoulders, pinned at the right with a round brooch
          m.geo(G.torus, 0x6a5240, 0, 0.4, 0.0, 0.15, 0.14, 0.15, PI / 2, 0, 0, 0.3); m.box(0x6a5240, 0, 0.2, 0.135, 0.34, 0.44, 0.04);
          for (let k = 0; k < 7; k++) m.box(0x8a6e56, -0.15 + k * 0.05, 0.0, 0.15, 0.04, 0.06, 0.02, 0, 0, (k & 1 ? 1 : -1) * 0.2);
          m.cylZ(12, 0xb8924a, 0.11, 0.36, tzx(0.11, 0.36) - 0.01, 0.03, 0.012).sph(0xc8242c, 0.11, 0.36, tzx(0.11, 0.36) - 0.018, 0.01, 0.01, 0.006);
        },
        belt: (m) => { waist(m, 0x3a2418, { under: 0x4a6a52, buckle: 0x9aa2ac }); m.box(0x5a3a22, -0.12, 0.01, -0.12, 0.06, 0.08, 0.03); m.beam(0x2a1a12, [0.16, 0.06, -0.06], [0.2, -0.16, 0.0], 0.03).box(0x9aa2ac, 0.2, -0.17, 0.0, 0.03, 0.02, 0.03); },   // pouch, seax
        sleeve: (m, s) => plainArm(m, 0x42604a, s),
        fore: (m, s) => {
          plainFore(m, 0x42604a, sk, s, { wrist: 0x9aa2ac });
          if (s > 0) {   // the bearded axe: an ash haft, the head trailing down and back
            const F = [-0.214, -0.016]; segYZ(m, 0x7a5a3a, 0, [F[0] + 0.03, F[1] - 0.12], [F[0] - 0.3, F[1] + 0.36], 0.026, 0.026);
            const H = [F[0] - 0.27, F[1] + 0.33]; m.box(0x8a929c, 0, H[0] - 0.04, H[1] - 0.02, 0.014, 0.16, 0.1, 0.9, 0, 0).box(0xc8d0d8, 0, H[0] - 0.1, H[1] - 0.06, 0.016, 0.03, 0.12, 0.9, 0, 0);
            m.box(0x5a6068, 0, H[0] + 0.01, H[1] + 0.01, 0.03, 0.05, 0.04, 0.9, 0, 0);
          }
        },
        thigh: (m) => plainThigh(m, 0x6a5a48),
        shin: (m) => plainShin(m, 'wrap', { c: 0x4a3626, leg: 0x6a5a48, wrap: 0xa89878 }),
        back: (m) => {   // the round shield: planks painted in two colours, an iron boss, a rawhide rim
          m.cylZ(24, 0x7a5a3a, 0, 0, 0, 0.27, 0.03);
          for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + PI / 8; m.box(k & 1 ? 0xc8242c : 0xe8dcc0, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.018, 0.09, 0.24, 0.006, 0, 0, a - PI / 2); }   // painted sectors
          m.sph(0x7a8088, 0, 0, 0.028, 0.06, 0.06, 0.04, true).geo(G.torus, 0x4a3a2a, 0, 0, 0.0, 0.27, 0.27, 0.08, 0, 0, 0, 0.1);   // iron boss, rawhide rim
          for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.sph(0x9aa2ac, Math.cos(a) * 0.235, Math.sin(a) * 0.235, 0.02, 0.01, 0.01, 0.008); }
        },
        hip: (m) => { m.box(0x3a2418, 0, -0.02, 0, 0.02, 0.07, 0.012); for (let i = 0; i < 5; i++) m.cyl(8, i === 4 ? 0x2a1a12 : i & 1 ? 0xd8c8a0 : 0xe8dcc0, 0, -0.08 - i * 0.05, -0.01 * i * i * 0.6, 0.04 - i * 0.006, 0.05, -0.15 * i, 0, 0); },   // the drinking horn
        plume: false
      });
      R.bow.position.set(0.0, 0.2, 0.18); R.bow.rotation.set(0, 0, 0); R.bowHome = { p: [0, 0.2, 0.18], r: [0, 0, 0] };
    }
  },
  { // HAŞHAŞİ — Alamut's shadow: a deep hood, the face veiled to the eyes, an off-white robe over dark under-robes, a red sash, leather
    // bracers with a blade along the left wrist, throwing knives on a cross strap, a curved dagger held low in the right hand
    id: 'hashashi', name: 'HAŞHAŞİ', sub: 'ALAMUT\'UN GÖLGESİ - HANÇER', armour: false, skirt: 0.46,
    pal: { cloak: 0xe6e0d2, cloak2: 0xd6cfc0, cloakD: 0xb8b0a0, trim: 0xa8242a, pants: 0x3a3430, belt: 0xa8242a, glove: 0x4a3020 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xe6e0d2, b: 0xd8d1c2, hem: 0x3a3430, hemR: 1, front: 0x3a3430, fw: 1 }); },
    dress(R) {
      const [sk, skD] = SK.ass;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: 0x7a5440, skinD: 0x5a3c2c, hairC: 0x141010, browA: 0.32, browW: 0.011, eye: 0x2a1a0c, white: 0xd8d0c0, noEars: true, noNose: true });   // the upper face, in the hood's shadow
          m.sphR(0x2a2624, 0, 0.065, -0.07, 0.128, 0.08, 0.078, 0.1, 0, 0);                                        // the veil over nose and mouth
          for (let k = 0; k < 3; k++) m.box(0x1c1a18, 0, 0.09 - k * 0.026, -0.148 + k * 0.004, 0.15 - k * 0.02, 0.005, 0.008, 0.2, 0, 0);   // its folds
          m.geo(G.sphHi, 0xe6e0d2, 0, 0.18, 0.05, 0.158, 0.18, 0.17, 0, 0, 0, 0, true);                            // the hood, set back off the face
          m.cone(12, 0xe6e0d2, 0, 0.3, 0.1, 0.09, 0.16, -0.9, 0, 0);                                               // its point, falling back
          m.geo(G.torus, 0xd8d2c4, 0, 0.165, -0.11, 0.128, 0.16, 0.08, 0, 0, 0, 0.12);                             // the hood's rolled rim round the opening
          m.geo(G.ring, 0xa8242a, 0, 0.165, -0.132, 0.13, 0.162, 0.06);                                            // a thin red trim on it
          m.sphR(0xe6e0d2, 0, 0.3, -0.07, 0.11, 0.05, 0.07, -0.4, 0, 0);                                           // the peak over the brow
          m.box(0xe6e0d2, 0, 0.0, 0.11, 0.26, 0.2, 0.08);                                                          // the hood's fall on the back
        },
        torso: (m) => {
          clothTorso(m, 0xe6e0d2, 0xb8b0a0);
          for (const s of [-1, 1]) strapT(m, 0x3a3430, 0.0, 0.41, 0.09 * s, 0.08, 0.04, 0.004);              // the dark under-robe showing at the crossing
          strapT(m, 0x5a3a22, 0.14, 0.02, -0.12, 0.41, 0.04, 0.008);                                             // a strap across
          for (let k = 0; k < 5; k++) { const t = k / 4, x = 0.1 - 0.19 * t, y = 0.08 + 0.27 * t; onT(m, 0xc8d0d8, x, y + 0.025, 0.012, 0.05, 0.006, { off: 0.01, rz: 0.58 }); onT(m, 0x2a1a12, x, y - 0.012, 0.016, 0.03, 0.008, { off: 0.01, rz: 0.58 }); }   // throwing knives
        },
        belt: (m) => { waist(m, 0xa8242a, { under: 0xe6e0d2, knot: 0xa8242a, h: 0.07 }); m.box(0x5a3a22, 0.13, 0.0, -0.1, 0.05, 0.07, 0.03); },
        sleeve: (m, s) => plainArm(m, 0xd6cfc0, s),
        fore: (m, s) => {
          plainFore(m, 0xd6cfc0, 0x3a2a1e, s, { cuff: 0x3a2a1e });
          m.cyl(8, 0x4a3020, 0, -0.1, 0, 0.05, 0.11); for (let k = 0; k < 3; k++) m.cyl(8, 0x2a1a12, 0, -0.06 - k * 0.04, 0, 0.052, 0.008);   // leather bracer
          if (s < 0) m.box(0xc8d0d8, 0.0, -0.17, -0.05, 0.008, 0.16, 0.016).box(0x8a929c, 0.0, -0.09, -0.05, 0.02, 0.03, 0.02);   // the wrist blade
          if (s > 0) heldSword(m, { len: 0.26, w: 0.04, bend: 0.6, a: 2.5, trim: 0x8a929c, grip: 0x2a1a12, gw: 0.04, n: 4 });
        },
        thigh: (m) => plainThigh(m, 0x3a3430),
        shin: (m) => plainShin(m, 'boot', { c: 0x3a2a1e }),
        back: (m) => { m.beam(0x2a1a12, [-0.08, 0.2, 0], [0.12, -0.22, 0], 0.03); m.box(0x8a929c, -0.09, 0.22, 0, 0.06, 0.012, 0.02, 0, 0, 0.45).beam(0x3a2418, [-0.1, 0.23, 0], [-0.13, 0.3, 0], 0.02); },   // a short sword across the back
        hip: null, plume: false
      });
      R.bow.position.set(0.0, 0.2, 0.17); R.bow.rotation.set(0, 0, 0); R.bowHome = { p: [0, 0.2, 0.17], r: [0, 0, 0] };
    }
  },
  { // KORSAN — the sea wolf: a black tricorn with a white skull and gold lace over a red bandana, an eyepatch, a black curled beard, a long
    // red coat with gold buttons and wide cuffs over a white shirt, a baldric, a cutlass in the hand, a flintlock in the sash, a gold earring
    id: 'korsan', name: 'KORSAN', sub: 'DENİZ KURDU - PALA VE TABANCA', armour: false, skirt: 0.44,
    pal: { cloak: 0xa8242a, cloak2: 0x921e24, cloakD: 0x6e161a, trim: 0xe0b040, pants: 0x2a2a34, belt: 0x2a1a12, glove: 0xd6a07a },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xa8242a, b: 0x981f25, hem: 0xe0b040, hemR: 1, front: 0x1c1c24, fw: 2 }); },
    dress(R) {
      const [sk, skD] = SK.pir;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x161214, hairK: 'long', beardC: 0x161214, beardK: 'full', moust: 0x161214, mouK: 'curl', browA: 0.3, browW: 0.011, ear: 0xe0b040, eye: 0x2a1a10 });
          m.sphR(0x101012, -0.046, 0.143, -0.126, 0.03, 0.026, 0.012, 0, -0.3, 0); m.box(0x101012, 0, 0.17, -0.02, 0.27, 0.008, 0.28, 0, 0, -0.42);   // the eyepatch and its cord
          m.geo(G.sphHi, 0xb0242a, 0, 0.2, 0.01, 0.14, 0.1, 0.148, 0, 0, 0, 0, true); m.box(0xb0242a, 0.04, 0.16, 0.15, 0.03, 0.12, 0.02, 0.4, 0, 0.2);   // the bandana and its tails
          m.geo(G.tcyl12, 0x161618, 0, 0.3, 0.01, 0.15, 0.11, 0.156);                                              // the tricorn's crown
          m.geo(G.cyl12, 0x1e1e22, 0, 0.255, 0.01, 0.25, 0.012, 0.25);                                             // the brim's floor
          for (let k = 0; k < 3; k++) { const a = PI / 2 + (k / 3) * PI * 2, c = Math.cos(a), sn = Math.sin(a);   // three brims turned up, a corner to the front
            m.box(0x161618, c * 0.125, 0.3, sn * 0.125 + 0.01, 0.43, 0.09, 0.024, 0, PI / 2 - a, 0);
            m.box(0xe0b040, c * 0.137, 0.345, sn * 0.137 + 0.01, 0.43, 0.012, 0.012, 0, PI / 2 - a, 0); }       // gold lace on the edges
          const sz = -0.21;                                                                                        // the front corner
          m.sph(0xf0ece2, 0, 0.31, sz, 0.026, 0.024, 0.01); for (const s of [-1, 1]) { m.sph(0x101012, 0.01 * s, 0.312, sz - 0.009, 0.007, 0.007, 0.004); m.box(0xf0ece2, 0.03 * s, 0.28, sz - 0.002, 0.05, 0.008, 0.006, 0, 0, 0.6 * s); }   // skull and bones
        },
        torso: (m) => {
          clothTorso(m, 0xa8242a, 0x6e161a);
          strapT(m, 0xf2eee4, 0, 0.1, 0, 0.41, 0.11, 0.006); for (let k = 0; k < 4; k++) onT(m, 0xf6f2ea, 0, 0.37 - k * 0.022, 0.07 - k * 0.01, 0.024, 0.012, { off: 0.006 + k * 0.004 });   // shirt and jabot
          for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const y = 0.34 - k * 0.06; m.sph(0xe0b040, 0.075 * s, y, tzx(0.075, y) - 0.004, 0.011, 0.011, 0.008); }   // gold buttons
          for (const s of [-1, 1]) strapT(m, 0x6e161a, 0.07 * s, 0.4, 0.11 * s, 0.26, 0.05, 0.008);                // lapels
          strapT(m, 0x3a2418, 0.13, 0.4, -0.13, 0.02, 0.045, 0.01, { off: 0.008 }); onT(m, 0xe0b040, 0.02, 0.23, 0.03, 0.03, 0.006, { off: 0.02 });   // the baldric
        },
        belt: (m) => {
          waist(m, 0x2a1a12, { under: 0x1c1c24, h: 0.05, buckle: 0xe0b040 }); m.geo(G.cyl12, 0x2a3a6a, 0, 0.03, 0, 0.176, 0.06, 0.142);   // a blue sash under the belt
          m.box(0x4a3020, -0.07, 0.07, -0.16, 0.03, 0.03, 0.15, 0.7, 0.3, 0).box(0x8a929c, -0.08, 0.13, -0.19, 0.02, 0.02, 0.12, 0.7, 0.3, 0).sph(0xe0b040, -0.06, 0.04, -0.11, 0.02, 0.02, 0.02);   // the flintlock tucked in
        },
        sleeve: (m, s) => plainArm(m, 0x921e24, s),
        fore: (m, s) => { plainFore(m, 0x921e24, sk, s, { wide: 0.066, wideIn: 0xe0b040, wrist: 0xf2eee4 }); if (s > 0) heldSword(m, { len: 0.5, w: 0.06, bend: 0.35, a: 2.2, trim: 0xe0b040, grip: 0x2a1a12, gw: 0.07 }); },
        thigh: (m) => plainThigh(m, 0x2a2a34),
        shin: (m) => plainShin(m, 'boot', { c: 0x241a14, trim: 0x5a3a22 }),
        hip: (m) => { m.box(0x3a2418, 0, -0.02, 0, 0.02, 0.06, 0.012); m.cyl(8, 0x3a5a2a, 0, -0.16, 0, 0.05, 0.16).sph(0x3a5a2a, 0, -0.08, 0, 0.05, 0.03, 0.05).cyl(8, 0x3a5a2a, 0, -0.04, 0, 0.018, 0.06).cyl(8, 0x8a6a4a, 0, -0.005, 0, 0.02, 0.02); },   // a rum bottle
        back: null, plume: false
      });
    }
  },
  { // ÇİN KILIÇ USTASI — a black hanfu with red-and-gold edges crossed right over left, wide sleeves, a red sash with a jade pendant,
    // the hair in a topknot under a small gold crown and pin, a long thin moustache, a straight jian in the hand, cloth shoes
    id: 'cin', name: 'ÇİN KILIÇ USTASI', sub: 'HANFU - JİAN KILICI', armour: false, skirt: 0.56,
    pal: { cloak: 0x1e1c24, cloak2: 0x18161e, cloakD: 0x121016, trim: 0xd4a548, pants: 0x1e1c24, belt: 0xb0242a, glove: 0xe8c49e },
    robe(col, C, R) { robeCols(col, C, R, { a: 0x1e1c24, b: 0x24222a, hem: 0xb0242a, hemR: 1, band: 0xd4a548, front: 0xb0242a, fw: 0 }); },
    dress(R) {
      const [sk, skD] = SK.cn;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x141214, hairK: 'topknot', moust: 0x141214, mouK: 'thin', beardC: 0x141214, beardK: 'goatee', browA: 0.26, eye: 0x2a1a10, pin: 0xd4a548 });
          m.cyl(12, 0xd4a548, 0, 0.29, 0.03, 0.06, 0.05).box(0xd4a548, 0, 0.33, 0.03, 0.03, 0.04, 0.08);         // the small gold crown over the knot
          m.box(0xb0242a, 0, 0.28, 0.1, 0.02, 0.16, 0.01, 0.3, 0, 0);                                             // a red ribbon behind
        },
        torso: (m) => {
          clothTorso(m, 0x1e1c24, 0x121016);
          strapT(m, 0xe8e2d4, 0.07, 0.41, -0.04, 0.3, 0.05, 0.004);                                                 // the white inner collar
          strapT(m, 0xb0242a, 0.05, 0.41, -0.12, 0.11, 0.045, 0.008, { off: 0.004 }); strapT(m, 0xd4a548, 0.065, 0.41, -0.105, 0.11, 0.01, 0.006, { off: 0.012 });   // the collar edge crossing right over left
          for (const y of [0.16, 0.26]) for (const s of [-1, 1]) onT(m, 0x2e2a36, 0.1 * s, y, 0.045, 0.035, 0.004, { rz: PI / 4 });   // cloud-scroll pattern
        },
        belt: (m) => {
          waist(m, 0xb0242a, { under: 0x1e1c24, h: 0.07 }); m.box(0xd4a548, 0, 0.11, -0.14, 0.3, 0.008, 0.008);
          m.box(0xb0242a, -0.06, -0.02, -0.142, 0.012, 0.12, 0.006).sphR(0x5aa87a, -0.06, -0.1, -0.14, 0.024, 0.032, 0.01).box(0xb0242a, -0.06, -0.15, -0.14, 0.01, 0.06, 0.004);   // the jade pendant on its cord
        },
        sleeve: (m, s) => plainArm(m, 0x18161e, s),
        fore: (m, s) => {
          plainFore(m, 0x18161e, sk, s, { wide: 0.085, wideIn: 0xb0242a });
          if (s > 0) heldSword(m, { len: 0.6, w: 0.034, bend: 0, a: 2.3, trim: 0xd4a548, grip: 0xb0242a, gw: 0.06, steel: 0xdce2ea });   // the straight double-edged jian
          if (s > 0) m.box(0xb0242a, 0, -0.17, 0.07, 0.01, 0.12, 0.012, 0.4, 0, 0);                                // its tassel
        },
        thigh: (m) => plainThigh(m, 0x1e1c24),
        shin: (m) => plainShin(m, 'shoe', { c: 0x141216, sole: 0xe8e2d4, leg: 0xe8e2d4 }),
        back: (m) => { m.beam(0x2a1a12, [-0.18, 0.22, 0], [0.2, -0.24, 0], 0.03).beam(0xd4a548, [0.17, -0.2, 0], [0.2, -0.24, 0], 0.034); },   // the jian's scabbard across the back
        hip: null, plume: false
      });
      R.bow.position.set(0.0, 0.2, 0.17); R.bow.rotation.set(0, 0, 0); R.bowHome = { p: [0, 0.2, 0.17], r: [0, 0, 0] };
    }
  },
  { // AGOJİE — a warrior of the Dahomey Amazons: a blue-and-white striped sleeveless tunic, knee breeches, a cartridge belt of cowries,
    // a white headband with a small crest, a short machete in the hand, a long musket slung on the back, armlets, bare feet
    id: 'agojie', name: 'AGOJİE', sub: 'DAHOMEY AMAZONU - PALA VE TÜFEK', armour: false, skirt: 0.24,
    pal: { cloak: 0x2a4a8a, cloak2: 0x2a4a8a, cloakD: 0x1e3666, trim: 0xd4a548, pants: 0x2a4a8a, belt: 0x5a3a22, glove: 0x5e3c2a },
    robe(col, C, R) { robeCols(col, C, R, { a: 0x2a4a8a, b: 0x2a4a8a, stripe: { n: 2, w: 1, c: 0xe8e2d4 }, hem: 0x8a2a22, hemR: 1 }); },
    dress(R) {
      const [sk, skD] = SK.ago;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x100c0a, hairK: 'short', browA: 0.2, eye: 0x1a0e08, lip: 0x5a2e26, lid: 0x140c08, ear: 0xd4a548, white: 0xece4d8 });
          m.geo(G.cyl12, 0xece4d8, 0, 0.2, 0.01, 0.142, 0.05, 0.15);                                               // the white headband
          for (let k = 0; k < 7; k++) { const a = PI * 1.5 + (k - 3) * 0.3; m.sph(0xf2ead8, Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.158, 0.012, 0.016, 0.008); }   // cowries on it
          m.box(0x8a2a22, 0, 0.3, 0.02, 0.03, 0.1, 0.12).box(0x8a2a22, 0, 0.34, 0.05, 0.026, 0.06, 0.08);           // a small red crest
        },
        torso: (m) => {
          clothTorso(m, 0x2a4a8a, 0x1e3666, { noFolds: true });
          for (let r = 0; r < 10; r++) if (r & 1) torsoRing(m, 0xe8e2d4, 0.02 + r * 0.04, 0.02, 1.012);            // the stripes
          onT(m, sk, 0, 0.395, 0.1, 0.04, 0.006, { off: 0.004 });                                                  // the neck opening
          // the cartridge belt across the chest, a row of cowries
          strapT(m, 0x5a3a22, -0.14, 0.02, 0.13, 0.41, 0.045, 0.01, { off: 0.006 });
          for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7, x = -0.14 + 0.27 * t, y = 0.02 + 0.39 * t; onT(m, 0xf2ead8, x, y, 0.018, 0.024, 0.012, { off: 0.016 }); }
          for (let k = 0; k < 6; k++) m.box(0x3a2418, -0.11 + k * 0.045, 0.02, -0.14, 0.03, 0.045, 0.03);           // cartridge pouches
        },
        belt: (m) => { waist(m, 0x5a3a22, { under: 0x2a4a8a, h: 0.06 }); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.sph(0xf2ead8, Math.cos(a) * 0.176, 0.075, Math.sin(a) * 0.142, 0.012, 0.016, 0.008); } },
        sleeve: (m, s) => { plainArm(m, sk, s); m.cyl(8, 0xd4a548, 0, -0.06, 0, 0.052, 0.024); m.cyl(8, 0x2a4a8a, 0, 0.02, 0, 0.06, 0.05); },
        fore: (m, s) => {
          plainFore(m, sk, sk, s, { wrist: 0xd4a548 });
          if (s > 0) heldSword(m, { len: 0.42, w: 0.07, bend: 0.12, a: 2.25, trim: 0x8a6a4a, grip: 0x2a1a12, gw: 0.03, steel: 0xc8ccd2 });   // the machete
        },
        thigh: (m) => { plainThigh(m, 0x2a4a8a); },
        shin: (m) => { plainShin(m, 'sandal', { c: 0x5a3a22, leg: sk }); m.cyl(8, 0xd4a548, 0, -0.27, 0, 0.05, 0.016); },
        back: (m) => {   // the musket: a long dark stock, an iron barrel, brass bands
          m.beam(0x5a3a22, [-0.2, -0.28, 0], [0.04, 0.1, 0], 0.05).beam(0x5a3a22, [0.04, 0.1, 0], [0.24, 0.42, 0], 0.03).beam(0x4a4e56, [0.0, 0.06, -0.012], [0.28, 0.5, -0.012], 0.022);
          for (const t of [0.3, 0.6]) m.box(0xd4a548, 0.0 + 0.28 * t, 0.06 + 0.44 * t, -0.012, 0.04, 0.012, 0.04, 0, 0, -0.56);
          m.beam(0x8a6a4a, [-0.16, -0.2, 0.02], [0.2, 0.38, 0.02], 0.012);                                         // the sling
        },
        hip: (m) => { m.box(0x3a2418, 0, -0.02, 0, 0.02, 0.06, 0.012); m.sph(0xc8a060, 0, -0.12, 0, 0.06, 0.08, 0.06).cyl(8, 0x8a6a4a, 0, -0.04, 0, 0.02, 0.04); },   // the powder gourd
        plume: false
      });
      R.bow.position.set(0.0, 0.2, 0.16); R.bow.rotation.set(0, 0, 0.6); R.bowHome = { p: [0, 0.2, 0.16], r: [0, 0, 0.6] };
    }
  },
  { // FİRAVUN — the nemes headcloth in gold and lapis stripes with the cobra at the brow, the plaited false beard, kohl, the broad usekh
    // collar of gold, lapis and carnelian, a bare chest, gold armlets, the white shendyt kilt with a pleated gold apron, a khopesh, sandals
    id: 'firavun', name: 'FİRAVUN', sub: 'NİL\'İN HÜKÜMDARI - KHOPEŞ', armour: false, skirt: 0.22,
    pal: { cloak: 0xf2eee4, cloak2: 0xb87a50, cloakD: 0xd8d2c4, trim: 0xe0b040, pants: 0xb87a50, belt: 0xe0b040, glove: 0xb87a50 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0xf2eee4, b: 0xe6e0d2, front: 0xe0b040, fw: 2, hem: 0xe6e0d2 }); },
    dress(R) {
      const [sk, skD] = SK.egy, GO = 0xe0b040, LA = 0x1e3a8a;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x141010, beardC: 0x1e3a8a, beardK: 'false', bead: GO, browA: 0.12, browW: 0.01, eye: 0x1a0e08, kohl: 0x0e0a0a, lid: 0x0e0a0a, noEars: true });
          m.geo(G.sphHi, GO, 0, 0.18, 0.02, 0.15, 0.16, 0.158, 0, 0, 0, 0, true);                                // the nemes over the head
          for (let k = 0; k < 7; k++) { const y = 0.1 + k * 0.035; m.geo(G.cyl12, LA, 0, y, 0.035, 0.155 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.18) / 0.17) ** 2)) + 0.002, 0.012, 0.155 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.18) / 0.17) ** 2)) + 0.002); }   // lapis stripes round it
          m.box(GO, 0, 0.22, -0.142, 0.27, 0.04, 0.02);                                                            // the gold brow band
          for (const s of [-1, 1]) {                                                                                // the lappets falling to the chest
            m.box(GO, 0.15 * s, 0.07, -0.02, 0.04, 0.24, 0.13, 0, 0, 0.12 * s); m.box(GO, 0.16 * s, -0.08, -0.06, 0.05, 0.16, 0.08);
            for (let k = 0; k < 6; k++) m.box(LA, 0.166 * s, 0.15 - k * 0.04, -0.04, 0.006, 0.016, 0.1);
          }
          m.box(GO, 0, 0.12, 0.12, 0.26, 0.2, 0.06).cyl(8, GO, 0, -0.01, 0.13, 0.03, 0.08);                          // the back, gathered in a queue
          m.cyl(8, GO, 0, 0.25, -0.15, 0.016, 0.05).sph(GO, 0, 0.29, -0.158, 0.022, 0.03, 0.018).sph(0xc8242c, 0, 0.29, -0.174, 0.008, 0.008, 0.004);   // the uraeus cobra
        },
        torso: (m) => {
          clothTorso(m, sk, skD, { noFolds: true, pecs: true });
          strapT(m, skD, 0, 0.06, 0, 0.22, 0.008, 0.003, { off: -0.002 });                                               // the belly line
          // the usekh collar: concentric rows of gold, lapis, carnelian and turquoise beads
          const CR = [GO, LA, 0xc8442a, 0x3aa8a0, GO];
          for (let r = 0; r < 5; r++) { const rr = 0.11 + r * 0.022; m.geo(G.cyl12, CR[r], 0, 0.405 - r * 0.012, 0, rr * 1.18, 0.018, rr); }
          for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; m.sph(GO, Math.cos(a) * 0.22, 0.34, Math.sin(a) * 0.19, 0.01, 0.018, 0.01); }
        },
        belt: (m) => {
          waist(m, GO, { under: 0xf2eee4, h: 0.05 });
          for (let k = 0; k < 6; k++) m.box(k & 1 ? LA : 0xc8442a, -0.1 + k * 0.04, 0.075, -0.142, 0.03, 0.03, 0.006);   // inlay on the belt
          m.box(GO, 0, -0.08, -0.15, 0.1, 0.24, 0.012); for (let k = 0; k < 5; k++) m.box(tint(GO, 0.78), -0.04 + k * 0.02, -0.08, -0.158, 0.004, 0.22, 0.004);   // the pleated apron
          m.box(0xe8e2d4, 0, -0.2, -0.16, 0.08, 0.02, 0.012);
        },
        sleeve: (m, s) => { plainArm(m, sk, s); m.cyl(8, GO, 0, -0.06, 0, 0.052, 0.03); m.cyl(8, LA, 0, -0.06, 0, 0.053, 0.01); },
        fore: (m, s) => {
          plainFore(m, sk, sk, s, { wrist: GO });
          if (s > 0) {   // the khopesh: a short straight neck, then the sickle hook
            const F = [-0.214, -0.016]; segYZ(m, 0x2a1a12, 0, [F[0] + 0.05, F[1] - 0.05], [F[0] - 0.05, F[1] + 0.05], 0.026, 0.026);
            const P = bladeYZ(m, 0, [F[0] - 0.05, F[1] + 0.05], 2.4, 0.16, 0.03, 0, 0xd8b070, 0xa08040, 3);
            bladeYZ(m, 0, P, 2.4, 0.28, 0.07, 1.9, 0xd8b070, 0xa08040, 6);
          }
        },
        thigh: (m) => plainThigh(m, sk),
        shin: (m) => plainShin(m, 'sandal', { c: 0xc8a060, leg: sk }),
        back: null, hip: null, plume: false
      });
    }
  },
  { // ALMAN — the beer-festival runner: a green felt Tirolean hat with a chamois brush, a big ginger beard, a white-and-red checked shirt,
    // leather lederhosen with embroidered H-braces, cream knee socks, haferl shoes, a foaming stein in each hand
    id: 'alman', name: 'ALMAN', sub: 'BİRA BAYRAMI - İKİ KOCA BARDAK', armour: false, skirt: 0,
    pal: { cloak: 0xf2eee4, cloak2: 0xf2eee4, cloakD: 0xd8d2c4, trim: 0x3a6a3a, pants: 0x6a4a2a, belt: 0x5a3a20, glove: 0xf0c0a0 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0x6a4a2a }); },
    dress(R) {
      const [sk, skD] = SK.ger, GB = 0xd8602a, LH = 0x6a4a2a;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: GB, hairK: 'short', beardC: GB, beardK: 'big', moust: tint(GB, 0.9), mouK: 'full', brow: tint(GB, 0.85), browA: 0.08, browW: 0.011, eye: 0x3a6aa8, blush: 0xe88a70, lip: 0xc06a5a });
          m.geo(G.cyl12, 0x2e4a2e, 0, 0.23, 0.0, 0.2, 0.016, 0.21);                                                // the hat's brim
          m.geo(G.tcyl12, 0x3a5a3a, 0, 0.3, 0.0, 0.12, 0.13, 0.13, 0, 0, 0, 0, true); m.box(0x3a5a3a, 0, 0.37, 0.0, 0.02, 0.02, 0.2);   // crown with its pinched top
          m.geo(G.cyl12, 0xc8242c, 0, 0.255, 0.0, 0.122, 0.02, 0.132);                                             // a red cord
          m.cyl(8, 0xd8c8a0, 0.1, 0.33, 0.07, 0.012, 0.04); for (let k = 0; k < 7; k++) m.box(k & 1 ? 0xe8dcc0 : 0x5a4a3a, 0.1 + (k - 3) * 0.008, 0.38, 0.08, 0.01, 0.1, 0.012, 0, 0, (k - 3) * 0.12);   // the gamsbart brush
        },
        torso: (m) => {
          clothTorso(m, 0xf2eee4, 0xd8d2c4, { noFolds: true });
          for (let r = 0; r < 9; r++) for (let k = 0; k < 10; k++) { if ((r + k) & 1) continue; const a = PI * 1.5 + (k - 4.5) * 0.3, y = 0.03 + r * 0.045; m.box(0xc8242c, Math.cos(a) * trX(y) * 1.02, y, Math.sin(a) * trZ(y) * 1.02, 0.03, 0.03, 0.004, 0, PI / 2 - a, 0); }   // the red check
          for (const s of [-1, 1]) for (const back of [false, true]) strapT(m, LH, 0.05 * s, 0.0, 0.065 * s, 0.41, 0.035, 0.008, { back, off: 0.006 });   // the braces
          onT(m, LH, 0, 0.28, 0.15, 0.07, 0.01, { off: 0.008 }); onT(m, 0xe8dcc0, 0, 0.28, 0.1, 0.045, 0.004, { off: 0.018 }); for (const s of [-1, 1]) m.sph(0x3a6a3a, 0.03 * s, 0.28, tzx(0.03, 0.28) - 0.026, 0.014, 0.014, 0.006);   // the embroidered cross panel
          m.box(0x3a6a3a, 0, 0.405, tzF(0.405) - 0.01, 0.05, 0.03, 0.01);                                         // a green tie at the collar
        },
        belt: (m) => {   // the lederhosen's waist with a flap at the front
          waist(m, LH, { under: LH, h: 0.06 }); m.box(LH, 0, 0.0, -0.13, 0.16, 0.1, 0.03); m.box(0xe8dcc0, 0, 0.02, -0.148, 0.1, 0.03, 0.004);
          for (const s of [-1, 1]) m.sph(0xc8c0a8, 0.07 * s, 0.03, -0.148, 0.01, 0.01, 0.006);
        },
        sleeve: (m, s) => plainArm(m, 0xf2eee4, s),
        fore: (m, s) => {   // sleeves rolled up, a stein in each hand: grey stoneware, a pewter lid, beer foam spilling
          plainFore(m, sk, sk, s, { wrist: 0xf2eee4 }); m.cyl(8, 0xe2ddd0, 0, -0.02, 0, 0.05, 0.05);
          m.cyl(12, 0xc8c4bc, 0, -0.22, -0.11, 0.06, 0.16).cyl(12, 0x3a5aa0, 0, -0.27, -0.11, 0.062, 0.02).cyl(12, 0x3a5aa0, 0, -0.17, -0.11, 0.062, 0.02);
          m.sph(0xf6f2e8, 0, -0.13, -0.11, 0.066, 0.04, 0.066).sph(0xf6f2e8, 0.03, -0.16, -0.16, 0.02, 0.04, 0.02);   // foam over the rim and running down
          m.box(0xc8c4bc, 0, -0.22, -0.04, 0.014, 0.08, 0.03);                                                    // the handle in the fist
        },
        thigh: (m) => { m.geo(G.legU, LH, 0, 0, 0, 1.08, 1.0, 1.08, 0, 0, 0, 0, true); m.box(0x4a3018, 0, -0.27, -0.064, 0.06, 0.04, 0.012); m.cyl(8, 0x5a3a20, 0, -0.3, 0, 0.074, 0.02); for (let k = 0; k < 3; k++) m.box(0xe8dcc0, 0.074 * (k & 1 ? 1 : -1) * 0, -0.1 - k * 0.05, -0.07, 0.03, 0.006, 0.004); },
        shin: (m) => plainShin(m, 'sock', { c: 0x3a2618, leg: sk, sock: 0xe8e0cc, buckle: 0xc8c0a8 }),
        back: null, hip: (m) => { m.box(0x3a2418, 0, -0.02, 0, 0.02, 0.06, 0.012); m.geo(G.torus, 0xa0662a, 0, -0.12, 0, 0.06, 0.06, 0.05, 0, 0, 0, 0.18); m.box(0xa0662a, 0, -0.12, 0, 0.012, 0.1, 0.018, 0, 0, 0.5).box(0xa0662a, 0, -0.12, 0, 0.012, 0.1, 0.018, 0, 0, -0.5); for (let k = 0; k < 5; k++) m.box(0xf6f2e8, (k - 2) * 0.02, -0.08 - (k & 1) * 0.04, -0.016, 0.006, 0.006, 0.004); },   // a pretzel
        plume: false
      });
    }
  },
  { // FRANSIZ MİM — the silent artist: a white face, black diamond marks through the eyes, arched brows, red lips, a black beret, a red
    // neckerchief, a navy-and-white Breton striped shirt, black braces and trousers, white gloves, black shoes
    id: 'mim', name: 'FRANSIZ MİM', sub: 'SESSİZ SANATÇI - GÖRÜNMEZ DUVAR', armour: false, skirt: 0,
    pal: { cloak: 0xf2eee4, cloak2: 0xf2eee4, cloakD: 0xd8d2c4, trim: 0x101014, pants: 0x141418, belt: 0x101014, glove: 0xf6f4f0 },
    robe(col, C, R) { robeCols(col, C, R, { a: 0x141418 }); },
    dress(R) {
      const [sk, skD] = SK.mime;
      restyle(R, {
        head: (m) => {
          faceParts(m, { skin: sk, skinD: skD, hairC: 0x141214, hairK: 'slick', brow: 0x101014, browA: -0.3, browW: 0.007, eye: 0x2a2a3a, lip: 0xc8242c, lid: 0x101014 });
          for (const s of [-1, 1]) { m.box(0x101014, 0.046 * s, 0.17, -0.124, 0.006, 0.04, 0.006, 0, 0.3 * s, 0); m.box(0x101014, 0.046 * s, 0.112, -0.124, 0.006, 0.036, 0.006, 0, 0.3 * s, 0); }   // the black diamond marks above and below the eyes
          m.sphR(0xc8242c, 0, 0.056, -0.126, 0.026, 0.01, 0.008);                                                // red lips, a little fuller
          m.geo(G.sphHi, 0x141418, 0.03, 0.27, 0.0, 0.15, 0.05, 0.15, 0, 0, -0.2, 0, true); m.cyl(8, 0x141418, 0.03, 0.31, 0.0, 0.008, 0.03);   // the beret, tilted
        },
        torso: (m) => {
          clothTorso(m, 0xf2eee4, 0xd8d2c4, { noFolds: true });
          for (let r = 0; r < 9; r++) torsoRing(m, 0x1e2a5a, 0.03 + r * 0.045, 0.02, 1.012);                       // the Breton stripes
          for (const s of [-1, 1]) for (const back of [false, true]) strapT(m, 0x101014, 0.06 * s, 0.0, 0.07 * s, 0.41, 0.025, 0.006, { back, off: 0.008 });   // braces
          m.geo(G.torus, 0xc8242c, 0, 0.405, 0, 0.11, 0.1, 0.125, PI / 2, 0, 0, 0.2); m.box(0xc8242c, 0.03, 0.35, tzF(0.35) - 0.016, 0.03, 0.08, 0.01, 0, 0, 0.3).box(0xc8242c, -0.01, 0.34, tzF(0.34) - 0.016, 0.03, 0.07, 0.01, 0, 0, -0.3);   // the neckerchief
        },
        belt: (m) => waist(m, 0x141418, { under: 0x141418, h: 0.05 }),
        sleeve: (m, s) => { plainArm(m, 0xf2eee4, s); for (let k = 0; k < 4; k++) m.cyl(8, 0x1e2a5a, 0, -0.02 - k * 0.045, 0, 0.05, 0.018); },
        fore: (m, s) => { plainFore(m, 0xf2eee4, 0xf6f4f0, s, { cuff: 0xf6f4f0 }); for (let k = 0; k < 3; k++) m.cyl(8, 0x1e2a5a, 0, -0.02 - k * 0.045, 0, 0.046, 0.018); },   // white gloves
        thigh: (m) => plainThigh(m, 0x141418),
        shin: (m) => plainShin(m, 'shoe', { c: 0x0e0e10, leg: 0x141418, sole: 0x0a0a0c, buckle: 0x202024 }),
        back: null, hip: null, plume: false
      });
    }
  }
);

/* ---- the Kipchak's new mask; the shared body for all with armour ---- */
CHARS[0].dress = ((d) => (R) => { d(R); reJoint(R, R.head, kipcakHead); })(CHARS[0].dress);
function buildHero(ci) {
  const ch = CHARS[ci] || CHARS[0];
  for (const k in HERO_BASE) HERO[k] = HERO_BASE[k];
  Object.assign(HERO, ch.pal);
  const R = buildWarrior();
  R.bowHome = { p: [0, 0.22, 0.165], r: [0, 0, 0.82] };
  if (ch.armour !== false) heroDetail(R);
  ch.dress(R);
  R.root.updateMatrixWorld(true);
  return R;
}
function robeRepaint() {
  const ch = CHARS[SAVE.char || 0] || CHARS[0];
  ROBE.L = ch.skirt != null ? ch.skirt || 0.34 : 0.34;
  if (ROBE.me) ROBE.me.visible = ch.skirt !== 0;
  robeRepaint__v7();
}
