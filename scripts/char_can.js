/* ===== Can · SIR BEKÇİSİ (a friend's character): the gate-warden who reads locks and gears, a clockmaker's apprentice from the
   Clock Tower. Not a robot and not neon: an old-world craftsman with a little brass technology. A deep indigo quilted kaftan
   under a felt hood with brass ear-discs and a short receiver rod; his face is a black mirror in a brass frame (a kam's toli)
   that crawls with static ("karıncalı"), two amber eyes in it (red while a boss hunts or he stumbles; an Orkhon-style rune when
   he strikes, never a tribe's tamga); a brass cipher wheel on the back, its rings turning like a combination dial; a brass
   bracer with bone keys on the left forearm, a copper cable to it; a seal hammer (a cylinder seal on a haft) in the right hand;
   small padlocks on the harness, a gear buckle, a key ring at the hip.
   ASSET SLOT (characters): CHARS entry 'can'; CAN.tex is the face's static (CAN.W × CAN.H canvas, redrawn ~15 times a second,
   canDraw); RIG.can holds the wheel's turning rings; FIN_CLS.can = 'seal' (the hammer swing, a spinning amber seal flies) ===== */
const CAN = { W: 16, H: 20, cv: null, cx: null, img: null, tex: null, mat: null, t: 0, acc: 0, blink: 3, glyph: 7, gT: 0, dg: 0 };
const CAN_P = { ind: 0x23284a, ind2: 0x1e2240, indD: 0x151830, lea: 0x2a2228, char: 0x1a1a20, pants: 0x1e1e26, brass: 0xc8963c, brassD: 0x8a6428,
  brassL: 0xe0b860, cop: 0xb8683a, bone: 0xe8e0cc, amb: 0xffb347, iron: 0x5a5a62, wood: 0x4a3020, glass: 0x0c1018 };
// the rune shown on the mirror when he strikes: a made-up Orkhon-style mark (no tribe's tamga)
const CAN_RUNE = ['..#.#..', '..#.#..', '...#...', '...#...', '.#####.', '...#...', '..#.#..', '.#...#.', '#.....#'];
function canInit() {
  if (CAN.tex) return;
  const c = document.createElement('canvas'); c.width = CAN.W; c.height = CAN.H;
  CAN.cv = c; CAN.cx = c.getContext('2d'); CAN.img = CAN.cx.createImageData(CAN.W, CAN.H);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  CAN.tex = t; CAN.mat = curveMat(new THREE.MeshBasicMaterial({ map: t }));
  canDraw(0);
}
// one frame of the mirror: dark grain with a few bright "ants", a rolling band, the eyes (or the rune)
function canDraw(dg) {
  const W = CAN.W, H = CAN.H, d = CAN.img.data, band = ((CAN.t * (12 + dg * 22)) % (H + 8)) - 4;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; let l = Math.random(); l = l * l * l * (165 + dg * 60) + 8;
    if (Math.abs(y - band) < 1.2) l += 55;
    d[i] = l * (0.9 + dg * 0.55); d[i + 1] = l * (0.95 - dg * 0.35); d[i + 2] = l * (1.12 - dg * 0.5); d[i + 3] = 255;
  }
  const put = (x, y, c, k) => { const i = (y * W + x) * 4; d[i] = c[0] * k; d[i + 1] = c[1] * k; d[i + 2] = c[2] * k; };
  if (CAN.gT > 0) {
    const x0 = (W - 7) >> 1, y0 = 5;
    for (let r = 0; r < CAN_RUNE.length; r++) for (let q = 0; q < 7; q++) if (CAN_RUNE[r][q] === '#' && Math.random() < 0.93) put(x0 + q, y0 + r, [255, 196, 96], 0.85 + Math.random() * 0.15);
  } else if (CAN.blink > 0.12) {
    const c = dg > 0.35 ? [255, 64, 36] : [255, 179, 71], jx = Math.random() < 0.08 ? (Math.random() < 0.5 ? -1 : 1) : 0;   // a glitch now and then
    for (const [ex, s] of [[2, 1], [10, -1]]) {   // two slanted slits, a dim halo round them
      for (let x = ex - 1; x < ex + 5; x++) for (const y of [6, 9]) put(x + jx, y, c, 0.22);
      for (let x = ex; x < ex + 4; x++) for (let y = 7; y < 9; y++) if (Math.random() < 0.92) put(x + jx, y - ((s > 0 ? x - ex : ex + 3 - x) === 3 && y === 7 ? 1 : 0), c, 0.85 + Math.random() * 0.15);
    }
  }
  CAN.cx.putImageData(CAN.img, 0, 0); CAN.tex.needsUpdate = true;
}
// each frame (after poseRig): the static, the blink, the rune, the wheel's rings
function canTick(dt) {
  const k = RIG && RIG.can; if (!k) return;
  const dg = Math.max(DNG.k, PL.stumbleT > 0 ? 1 : 0);
  CAN.dg = lerp(CAN.dg, dg, damp(6, dt)); CAN.t += dt;
  CAN.blink -= dt; if (CAN.blink < 0) CAN.blink = 2.4 + Math.random() * 3;
  CAN.glyph -= dt; CAN.gT -= dt; if (CAN.glyph < 0) { CAN.gT = 0.45; CAN.glyph = 7 + Math.random() * 5; }
  if (FIN.ph === 'strike' || FIN.ph === 'hit') CAN.gT = Math.max(CAN.gT, 0.1);
  CAN.acc += dt; if (CAN.acc > 1 / (15 + CAN.dg * 10)) { CAN.acc = 0; canDraw(CAN.dg); }
  // the outer ring clicks round a twelfth at a time like a combination dial; the inner ring turns the other way
  const per = 0.7 - CAN.dg * 0.4; k.tick += dt; if (k.tick > per) { k.tick -= per; k.step++; }
  k.r1.rotation.z = (k.step + smooth(clamp(k.tick / 0.14, 0, 1))) * (PI / 6);
  k.r2.rotation.z -= dt * (0.6 + CAN.dg * 2.4);
}

/* ---- the parts ---- */
function canHead(m) {
  const P = CAN_P, fy = 0.135;
  m.cyl(8, P.char, 0, 0.0, 0, 0.058, 0.09);
  m.geo(G.sphHi, 0x14141a, 0, 0.13, 0, 0.122, 0.142, 0.13, 0, 0, 0, 0, true);                       // the head in the hood's shadow
  m.geo(G.torus, P.char, 0, 0.02, -0.01, 0.085, 0.09, 0.1, PI / 2, 0, 0, 0.1);                       // a dark scarf at the neck
  // the hood: deep indigo felt, set back off the face, a point falling back, a rolled rim with a brass edge
  m.geo(G.sphHi, P.ind, 0, 0.17, 0.05, 0.15, 0.172, 0.166, 0, 0, 0, 0, true);
  m.cone(12, P.ind, 0, 0.235, 0.165, 0.075, 0.17, -1.75, 0, 0);                                    // its point, lying down the back
  m.sphR(P.ind2, 0, 0.29, -0.05, 0.09, 0.035, 0.06, -0.45, 0, 0);                                     // a soft fold over the brow
  m.geo(G.torus, P.indD, 0, 0.158, -0.108, 0.125, 0.152, 0.08, 0, 0, 0, 0.12);
  for (const s of [-1, 1]) m.box(P.indD, 0.1 * s, 0.2, 0.02, 0.006, 0.16, 0.1, 0.1, 0, 0.25 * s);   // folds on the hood's sides
  m.box(P.ind, 0, 0.0, 0.115, 0.26, 0.2, 0.08);                                                       // the hood's fall on the back
  for (let k = 0; k < 4; k++) m.box(P.indD, 0, 0.17 - k * 0.06, 0.2 + (k < 1 ? 0.005 : 0), 0.2, 0.006, 0.01);   // its quilting
  // the black mirror (a kam's toli) in a riveted brass frame, a small crest on top
  m.geo(G.cyl24, P.brass, 0, fy, -0.13, 0.1, 0.02, 0.116, PI / 2, 0, 0, 0, true);
  m.geo(G.cyl24, P.glass, 0, fy, -0.141, 0.089, 0.006, 0.104, PI / 2, 0, 0);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; m.sph(P.brassL, Math.cos(a) * 0.095, fy + Math.sin(a) * 0.11, -0.142, 0.007, 0.007, 0.005); }
  m.box(P.brass, 0, fy + 0.122, -0.136, 0.03, 0.02, 0.014).sph(P.amb, 0, fy + 0.124, -0.145, 0.008, 0.008, 0.005);
  // brass ear-discs (the hood's "listeners"), arms from the frame to them, a short receiver rod with an amber bead on the right
  for (const s of [-1, 1]) {
    m.cylX(12, P.brass, 0.163 * s, 0.15, 0.015, 0.046, 0.024).cylX(12, P.char, 0.176 * s, 0.15, 0.015, 0.032, 0.006).cylX(12, P.brassD, 0.18 * s, 0.15, 0.015, 0.016, 0.006);
    for (let k = 0; k < 3; k++) m.box(P.brassD, 0.179 * s, 0.15 + (k - 1) * 0.012, 0.015, 0.004, 0.004, 0.05);   // its grille
    m.beam(P.brassD, [0.1 * s, fy + 0.01, -0.125], [0.155 * s, 0.15, -0.01], 0.012);
  }
  m.beam(P.brassD, [0.17, 0.19, 0.03], [0.178, 0.27, 0.075], 0.01);
  m.gsph(P.amb, 0.179, 0.276, 0.078, 0.013);
}
function canTorso(m) {
  const P = CAN_P;
  clothTorso(m, P.ind, P.indD, { noFolds: true });
  for (let k = 0; k < 6; k++) torsoRing(m, P.indD, 0.07 + k * 0.06, 0.006, 1.008);                    // the quilting
  for (const x of [-0.1, 0.1]) for (const back of [false, true]) strapT(m, P.indD, x, 0.04, x * 0.92, 0.38, 0.006, 0.003, { back });
  // the kaftan's crossing: a leather band edged in brass, brass buttons
  strapT(m, P.lea, 0.11, 0.4, -0.05, 0.03, 0.05, 0.006, { off: 0.002 }); strapT(m, P.brass, 0.137, 0.4, -0.023, 0.03, 0.008, 0.007, { off: 0.003 });
  for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, x = 0.11 - 0.16 * t, y = 0.4 - 0.37 * t; m.sph(P.brassL, x, y, tzx(x, y) - 0.012, 0.011, 0.011, 0.008); }
  // the harness: straps over both shoulders, front and back, two small padlocks on the front
  for (const s of [-1, 1]) for (const back of [false, true]) strapT(m, P.lea, 0.1 * s, 0.41, 0.075 * s, 0.03, 0.032, 0.008, { back, off: 0.008 });
  for (const [x, y] of [[0.085, 0.25], [-0.082, 0.17]]) {
    onT(m, P.brass, x, y, 0.032, 0.028, 0.012, { off: 0.016 }); m.sph(P.char, x, y - 0.002, tzx(x, y) - 0.036, 0.005, 0.008, 0.004);
    m.geo(G.ring, P.brassL, x, y + 0.022, tzx(x, y) - 0.026, 0.012, 0.013, 0.012);
  }
  // a brass plate on the left chest with three signal lamps
  onT(m, P.brassD, -0.06, 0.285, 0.06, 0.024, 0.006, { off: 0.01 });
  for (let k = 0; k < 3; k++) { const x = -0.08 + k * 0.02; if (k < 2) m.gsph(P.amb, x, 0.285, tzx(x, 0.285) - 0.024, 0.006); else m.sph(P.bone, x, 0.285, tzx(x, 0.285) - 0.022, 0.006, 0.006, 0.004); }
  m.geo(G.torus, P.lea, 0, 0.41, 0, 0.105, 0.1, 0.122, PI / 2, 0, 0, 0.2);                            // a stand collar
  m.geo(G.tcyl12, P.ind, 0, 0.378, 0.005, 0.232, 0.1, 0.172, 0, 0, 0, 0, true);                         // the hood's short mantle over the shoulders
  m.geo(G.cyl12, P.indD, 0, 0.329, 0.005, 0.234, 0.008, 0.174).geo(G.cyl12, P.brassD, 0, 0.322, 0.005, 0.226, 0.006, 0.168);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; m.box(P.indD, Math.cos(a) * 0.205, 0.378, Math.sin(a) * 0.152 + 0.005, 0.006, 0.09, 0.006, -Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6); }   // its folds
  // on the back: the wheel's leather cross and two copper cables to the left shoulder
  for (const s of [-1, 1]) strapT(m, P.lea, 0.13 * s, 0.39, -0.1 * s, 0.05, 0.03, 0.008, { back: true, off: 0.01 });
  strapT(m, P.cop, -0.03, 0.16, -0.135, 0.4, 0.012, 0.01, { back: true, off: 0.02 }); strapT(m, P.cop, 0.0, 0.14, -0.11, 0.41, 0.01, 0.01, { back: true, off: 0.022 });
}
function canBelt(m) {
  const P = CAN_P;
  waist(m, P.lea, { under: P.ind, h: 0.055 });
  m.cylZ(12, P.brass, 0, 0.075, -0.146, 0.03, 0.012).cylZ(12, P.char, 0, 0.075, -0.153, 0.012, 0.004);   // the gear buckle
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.box(P.brass, Math.cos(a) * 0.034, 0.075 + Math.sin(a) * 0.034, -0.146, 0.012, 0.012, 0.01, 0, 0, a); }
  m.box(P.lea, -0.13, 0.03, -0.085, 0.05, 0.065, 0.04).box(P.brass, -0.13, 0.05, -0.107, 0.012, 0.012, 0.006);   // a pouch
  m.box(P.lea, -0.155, 0.03, 0.03, 0.04, 0.06, 0.05);
  for (let k = 0; k < 3; k++) m.geo(G.ring, P.cop, 0.168 + k * 0.004, 0.035 - k * 0.006, 0.06, 0.036, 0.036, 0.036, 0, PI / 2, 0);   // a coil of copper wire
}
// the key ring that swings at the hip
function canKeys(m) {
  const P = CAN_P;
  m.box(P.lea, 0, -0.02, 0, 0.02, 0.05, 0.012);
  m.geo(G.ring, P.iron, 0, -0.08, 0, 0.042, 0.042, 0.042);
  const KC = [P.brass, P.iron, P.brassD, P.brassL, P.iron];
  for (let k = 0; k < 5; k++) {
    const a = (k - 2) * 0.32, x0 = Math.sin(a) * 0.035, y0 = -0.08 - Math.cos(a) * 0.035, L = 0.07 + (k % 2) * 0.02, x1 = x0 + Math.sin(a) * L, y1 = y0 - Math.cos(a) * L;
    m.geo(G.ring, KC[k], x0 + Math.sin(a) * 0.012, y0 - Math.cos(a) * 0.012, 0, 0.012, 0.012, 0.012);
    m.beam(KC[k], [x0 + Math.sin(a) * 0.022, y0 - Math.cos(a) * 0.022, 0], [x1, y1, 0], 0.008);
    m.box(KC[k], x1 + Math.cos(a) * 0.01, y1 + Math.sin(a) * 0.01 + 0.01, 0, 0.02, 0.012, 0.006, 0, 0, -a);
  }
}
// the seal hammer: a haft through the fist, a brass cylinder seal across its end, the seal's faces glowing amber
function canHammer(m) {
  const P = CAN_P, F = [-0.214, -0.016], a = 2.35, d = [Math.cos(a), Math.sin(a)], p = [-Math.sin(a), Math.cos(a)], at = (t, u) => [F[0] + d[0] * t + p[0] * (u || 0), F[1] + d[1] * t + p[1] * (u || 0)];
  segYZ(m, P.wood, 0, at(-0.05), at(0.3), 0.022, 0.022);
  m.sph(P.brass, 0, ...at(-0.06), 0.018, 0.018, 0.018);
  for (const t of [0.06, 0.2]) { const q = at(t); m.geo(G.cyl12, P.brassD, 0, q[0], q[1], 0.015, 0.012, 0.015, a, 0, 0); }   // bands on the haft
  const E = at(0.31);
  m.geo(G.cyl12, P.brass, 0, E[0], E[1], 0.04, 0.14, 0.04, a + PI / 2, 0, 0, 0, true);
  for (const u of [-0.062, 0.062]) { const q = at(0.31, u); m.geo(G.cyl12, P.brassD, 0, q[0], q[1], 0.045, 0.016, 0.045, a + PI / 2, 0, 0); }
  for (const u of [-0.02, 0.02]) { const q = at(0.31, u); m.geo(G.cyl12, P.brassD, 0, q[0], q[1], 0.042, 0.005, 0.042, a + PI / 2, 0, 0); }
  for (const u of [-0.071, 0.071]) { const q = at(0.31, u); m.glow(G.cyl12, P.amb, 0, q[0], q[1], 0.028, 0.004, 0.028, a + PI / 2, 0, 0); }
}
// the cipher wheel on the back: a toothed brass plate, a fixed bezel with an index notch; the rings are built in canDress
function canWheel(m) {
  const P = CAN_P;
  m.box(P.brassD, 0, 0, -0.045, 0.08, 0.08, 0.06);                                                    // the mount against the back
  m.cylZ(24, P.brassD, 0, 0, 0, 0.2, 0.05);
  for (let k = 0; k < 18; k++) { const a = (k / 18) * PI * 2; m.box(P.brass, Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0, 0.034, 0.03, 0.042, 0, 0, a); }
  m.geo(G.ring, P.brassL, 0, 0, 0.027, 0.19, 0.19, 0.19);
  m.box(P.brassL, 0, 0.192, 0.032, 0.026, 0.03, 0.012).box(P.amb, 0, 0.176, 0.036, 0.008, 0.012, 0.006);   // the index notch
  for (let k = 0; k < 4; k++) { const a = PI / 4 + (k / 4) * PI * 2; m.sph(P.brassL, Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.03, 0.01, 0.01, 0.008); }
}
function canRing1(m) {   // bone, with twelve marks: the combination
  const P = CAN_P;
  m.cylZ(24, P.bone, 0, 0, 0.03, 0.168, 0.012).cylZ(24, P.brassD, 0, 0, 0.032, 0.128, 0.012);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * PI * 2, c = Math.cos(a), s = Math.sin(a), r = 0.148;
    m.box(P.char, c * r, s * r, 0.037, k % 3 ? 0.006 : 0.016, 0.022, 0.004, 0, 0, a - PI / 2);
    if (k % 3 === 0) m.box(P.char, c * (r + 0.01), s * (r + 0.01), 0.037, 0.016, 0.004, 0.004, 0, 0, a - PI / 2);
  }
}
function canRing2(m) {   // indigo, with eight amber windows, round a keyhole hub
  const P = CAN_P;
  m.cylZ(24, P.ind, 0, 0, 0.04, 0.12, 0.012);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; if (k % 2) m.gbox(P.amb, Math.cos(a) * 0.092, Math.sin(a) * 0.092, 0.047, 0.018, 0.018, 0.004, 0, 0, a); else m.box(P.brassD, Math.cos(a) * 0.092, Math.sin(a) * 0.092, 0.047, 0.018, 0.018, 0.004, 0, 0, a); }
  m.cylZ(16, P.brass, 0, 0, 0.05, 0.055, 0.014);
  m.sph(P.char, 0, 0.012, 0.058, 0.014, 0.014, 0.004).box(P.char, 0, -0.012, 0.058, 0.012, 0.03, 0.004);   // the keyhole
}
function canDress(R) {
  const P = CAN_P;
  canInit();
  restyle(R, {
    head: canHead, torso: canTorso, belt: canBelt,
    sleeve: (m, s) => {
      plainArm(m, P.ind2, s); m.sph(P.lea, 0.01 * s, -0.005, 0, 0.07, 0.055, 0.075);                 // a leather shoulder cap
      m.cyl(8, P.brass, 0, -0.15, 0, 0.05, 0.014);
      if (s < 0) m.box(P.cop, 0.0, -0.08, 0.05, 0.01, 0.17, 0.01);                                  // the cable runs down to the bracer
    },
    fore: (m, s) => {
      plainFore(m, P.ind2, P.lea, s, { cuff: P.lea });
      if (s < 0) {   // the brass bracer with bone keys, three of them lit
        m.cyl(8, P.brassD, 0, -0.1, 0, 0.052, 0.12).cyl(8, P.brassL, 0, -0.042, 0, 0.055, 0.012).cyl(8, P.brassL, 0, -0.158, 0, 0.055, 0.012);
        m.box(P.brassD, 0, -0.1, 0.054, 0.052, 0.1, 0.008).box(P.cop, 0.0, -0.02, 0.05, 0.01, 0.04, 0.01);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
          const x = (c - 1) * 0.015, y = -0.064 - r * 0.024;
          if ((r * 3 + c) % 5 === 1) m.gbox(P.amb, x, y, 0.06, 0.011, 0.016, 0.006); else m.box(P.bone, x, y, 0.06, 0.011, 0.016, 0.006);
        }
      } else { m.cyl(8, P.brass, 0, -0.13, 0, 0.05, 0.03); canHammer(m); }
    },
    thigh: (m) => plainThigh(m, P.pants, { band: P.lea }),
    shin: (m, s) => { plainShin(m, 'boot', { c: P.lea, trim: P.brass }); m.cyl(8, P.char, 0, -0.13, 0, 0.058, 0.02).box(P.brass, 0.055 * s, -0.13, 0, 0.012, 0.026, 0.022); },
    back: canWheel, hip: canKeys, plume: false
  });
  // the mirror's static: a flat oval just in front of the glass
  const face = new THREE.Mesh(new THREE.CircleGeometry(1, 24), CAN.mat);
  face.scale.set(0.085, 0.1, 1); face.position.set(0, 0.135, -0.1448); face.rotation.y = PI; R.head.add(face);
  // the wheel's two turning rings
  const r1 = new THREE.Group(), r2 = new THREE.Group(); R.bow.add(r1); R.bow.add(r2);
  heroSolid(R, r1, canRing1); heroSolid(R, r2, canRing2);
  R.can = { r1, r2, tick: 0, step: 0 };
  R.bow.position.set(0, 0.2, 0.2); R.bow.rotation.set(0, 0, 0); R.bowHome = { p: [0, 0.2, 0.2], r: [0, 0, 0] };
}
CHARS.push({
  id: 'can', name: 'CAN', sub: 'SIR BEKÇİSİ - MÜHÜR ÇEKİCİ', armour: false, skirt: 0.42,
  pal: { cloak: CAN_P.ind, cloak2: CAN_P.ind2, cloakD: CAN_P.indD, trim: CAN_P.brass, pants: CAN_P.pants, belt: CAN_P.lea, glove: CAN_P.lea },
  robe(col, C, R) {
    robeCols(col, C, R, { a: CAN_P.ind, b: CAN_P.ind2, hem: CAN_P.brass, hemR: 1, band: CAN_P.indD, front: CAN_P.char, fw: 1 });
    const BITS = '10110010011101001011', c = new THREE.Color();   // the hem in bone and brass, like a line of ones and zeros
    for (let j = 0; j <= C; j++) { const jj = j % C; if (Math.abs(jj - C / 2) <= 1) continue; c.setHex(BITS[jj] === '1' ? CAN_P.bone : CAN_P.brass); col.set([c.r, c.g, c.b], (j * R + R - 1) * 3); }
  },
  dress: canDress
});
CHAR_STORY.can = trUp('Saat Kulesi\'nin son bekçisinin çırağıydı. Çarkların ve kilitlerin dilini ondan öğrendi, her kapının bir sırrı olduğunu da. Erlik\'in casusları kapılara kara damgalar vurup yolları bozunca ustası sırtına şifre çarkını bağladı, eline mühür çekicini verdi. Can diyar diyar koşar, kötü damgaları söker, kapıları yeniden mühürler. Yüzündeki kara ayna karıncalanırsa yakında bir lanet var demektir.');
FIN_CLS.can = 'seal';
FIN_COL.seal = [0xffb347, 0xfff0c0, 0xffd27a];
function poseRig(dt) { poseRig__can(dt); canTick(dt); }
