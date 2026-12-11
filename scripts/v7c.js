/* ===== V7-C · two planned big events in every world.
   ZÜMRÜDÜANKA: a few hundred metres into each world the emerald bird of Kaf Dağı (the Simurg of the old tales, who carried the hero up out
   of the underworld on her back) swoops down from behind the camera, slides under the hero and carries him on her back over the road for
   11 s. Underneath it is the doves' flight (same height, same camera, same landing with a short guard), so the physics, the coins and the
   fairness bot are unchanged; a long road of gold in the sky, and a gift of score when she lets him go.
   AT SIRTI: after the realm (v7d.js sets out each world's events) Kırat, the grey steppe horse of the epics, gallops up beside the hero; he leaps into the
   saddle and rides through a run of fences (jump; a whole row is a fence line) and wagons (change lanes). Riding changes nothing in the
   physics (same speed, same jump): the horse is his guard: one crash throws him off instead of ending the run. No slide obstacles are placed
   in a ride, and a slide on horseback is not taken (a fast drop in the air still is).
   ASSET SLOT (Zümrüdüanka): ankaBuild() → R (root › body › head / tail / wings wL,wR › hands hL,hR / legs lgL,lgR › feet ftL,ftR); AK colours
   ASSET SLOT (Kırat): horseBuild() → R (root › body › neck › head, tail, legs lf/rf/lh/rh › low); HS colours; HSC scale; HS_SEAT saddle height */

const ANKA_DUR = 11, HSC = 0.78, HS_SEAT = 1.39 * HSC;
const ANKA = { ph: 'off', zG: 0, z1: 0, side: 1, t: 0, R: null, U: 20, vx: 0, lastX: 0, ph2: 0, cry: false };
const HORSE = { ph: 'off', zM: 0, zE: 0, side: 1, t: 0, R: null, U: 20, x: 0, z: 0, bob: 0, gph: 0, lastStep: 0, thrown: false, vx: 0, lastX: 0, yaw: 0 };
const RIDE = { on: null, k: 0, hopT: 0, v: 0, pv: 0, t: 0, dur: 2, bag: [], arrowT: 99, last: 0 };
const BIG = { ankaW: -1, horseW: -1, lastZ: 0 };

Object.assign(SFX, {
  neigh() { const t = AU.ac.currentTime; tone(620, 0.22, { type: 'sawtooth', vol: 0.045, slide: 1150, attack: 0.02 }); for (let i = 0; i < 5; i++) tone(1060 - i * 90, 0.09, { type: 'sawtooth', vol: 0.035, slide: 900 - i * 90, when: t + 0.2 + i * 0.075 }); noise(0.5, { type: 'bandpass', freq: 1800, q: 3, vol: 0.05, when: t + 0.1 }); },
  hoof() { noise(0.06, { type: 'lowpass', freq: 380, vol: 0.16 }); },
  anka() { const t = AU.ac.currentTime; tone(560, 0.5, { type: 'triangle', vol: 0.08, slide: 980, attack: 0.04 }); tone(980, 0.9, { type: 'sine', vol: 0.06, slide: 640, when: t + 0.35, attack: 0.05 }); tone(1460, 0.7, { type: 'triangle', vol: 0.03, slide: 1180, when: t + 0.4 }); noise(0.8, { type: 'highpass', freq: 3000, freq2: 5000, vol: 0.05 }); }
});

/* ---------- ZÜMRÜDÜANKA: the model (built facing +z like Karakuş, turned round in the scene) ---------- */
const AK = { em: 0x1d8f5e, em2: 0x146c47, em3: 0x2bb578, deep: 0x0d4a34, teal: 0x2fc6b4, teal2: 0x1c8f8a, gold: 0xf2c14a, gold2: 0xc58a2c, red: 0xe0402a, red2: 0xa02420,
  flame: 0xff8a2a, beak: 0xf4c650, beak2: 0xb4842c, eye: 0xff4a1a, claw: 0x1c1410, leg: 0xd8a040, blue: 0x2a5ad0, cream: 0xf6e8c2 };
function akPart(key, fn) { return makeModel(cached('ak:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcRig); }
function akFeather(m, c, tip, x, y, z, L, w, ry) {   // one flight feather from (x, y, z) in direction ry (0 = +x): the vane, a coloured tip, the shaft
  const dx = Math.cos(ry), dz = -Math.sin(ry);
  m.box(c, x + dx * L / 2, y, z + dz * L / 2, L, 0.05, w, 0, ry, 0);
  m.box(tip, x + dx * (L - 0.14), y + 0.004, z + dz * (L - 0.14), 0.26, 0.056, w * 1.02, 0, ry, 0);
  m.box(AK.deep, x + dx * L * 0.45, y + 0.03, z + dz * L * 0.45, L * 0.8, 0.02, 0.04, 0, ry, 0);
}
function akWing(m, s) {   // the arm half of a wing along +x (s mirrors): a gold leading edge, emerald coverts, teal secondaries tipped with fire
  m.cyl(8, AK.em2, s * 1.2, 0, 0.12, 0.2, 2.4, 0, 0, PI / 2).box(AK.gold, s * 1.2, 0.1, 0.32, 2.4, 0.08, 0.12);
  for (let k = 0; k < 7; k++) m.box(k & 1 ? AK.em3 : AK.em, s * (0.25 + k * 0.34), 0.03, -0.12, 0.4, 0.08, 0.72, 0, s * (hash(k + 3) - 0.5) * 0.12, 0);
  for (let k = 0; k < 7; k++) m.box(k & 1 ? AK.gold2 : AK.gold, s * (0.3 + k * 0.32), 0.075, 0.14, 0.3, 0.04, 0.12);
  for (let k = 0; k < 8; k++) { const x = s * (0.2 + k * 0.29); m.box(k & 1 ? AK.teal2 : AK.teal, x, -0.04, -0.95, 0.28, 0.05, 1.45); m.box(AK.red, x, -0.035, -1.58, 0.26, 0.052, 0.18); m.gbox(AK.flame, x, -0.03, -1.7, 0.2, 0.04, 0.07); }
}
function akHand(m, s) {   // the hand half: primaries fanning back, emerald with gold and red tips
  m.cyl(6, AK.em2, s * 0.6, 0, 0.12, 0.13, 1.2, 0, 0, PI / 2).box(AK.gold, s * 0.6, 0.08, 0.24, 1.2, 0.06, 0.08);
  for (let k = 0; k < 4; k++) m.box(AK.em3, s * (0.15 + k * 0.32), 0.03, -0.06, 0.36, 0.07, 0.6);
  for (let k = 0; k < 9; k++) { const ry = 0.08 + k * 0.12, L = 2.4 + (k < 4 ? -k * 0.08 : -0.32 - (k - 4) * 0.1); akFeather(m, k & 1 ? AK.em : AK.em3, k % 3 ? AK.gold : AK.red, s * (0.95 - k * 0.1), -0.02 - k * 0.004, 0.1 - k * 0.12, L, 0.3, s > 0 ? ry : PI - ry); }
}
function akTail(m) {   // a fan of long emerald feathers with gold-and-blue eyes, and three streamers that end in flame
  for (let k = 0; k < 9; k++) {
    const a = (k - 4) * 0.13, L = 2.3 - Math.abs(k - 4) * 0.1, sx = Math.sin(a), cz = -Math.cos(a);
    m.box(k & 1 ? AK.em : AK.em3, sx * L / 2, 0, cz * L / 2, 0.3, 0.05, L, 0, -a, 0);
    m.box(AK.gold, sx * (L - 0.45), 0.006, cz * (L - 0.45), 0.32, 0.056, 0.34, 0, -a, 0).box(AK.blue, sx * (L - 0.45), 0.012, cz * (L - 0.45), 0.18, 0.058, 0.18, 0, -a, 0);
    m.box(AK.red, sx * (L - 0.08), 0.006, cz * (L - 0.08), 0.3, 0.055, 0.16, 0, -a, 0);
  }
  for (const s of [-1, 0, 1]) {
    const a = s * 0.09, L = 3.0 - Math.abs(s) * 0.3, sx = Math.sin(a), cz = -Math.cos(a);
    m.box(AK.red2, sx * L / 2, 0.06, cz * L / 2, 0.06, 0.04, L, 0, -a, 0);
    m.box(AK.red, sx * (L - 0.2), 0.06, cz * (L - 0.2), 0.22, 0.05, 0.44, 0, -a, 0).box(AK.flame, sx * (L + 0.08), 0.06, cz * (L + 0.08), 0.16, 0.05, 0.26, 0, -a, 0);
  }
  m.box(AK.em2, 0, 0.08, -0.2, 0.7, 0.18, 0.7);
}
function akBody(m) {
  m.sph(AK.em, 0, 0, 0, 0.9, 0.8, 1.6).sph(AK.gold, 0, -0.26, 0.5, 0.74, 0.62, 0.92);   // emerald body, golden breast
  for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) m.box((r + k) & 1 ? AK.gold2 : AK.gold, k * 0.25, -0.05 - r * 0.23, 1.04 - r * 0.14 - Math.abs(k) * 0.06, 0.24, 0.19, 0.06, 0.35, k * 0.25, 0);   // breast scales
  for (let k = 0; k < 6; k++) m.box(k & 1 ? AK.em3 : AK.em2, 0, 0.72 - k * 0.03, 0.8 - k * 0.4, 0.9 - k * 0.07, 0.08, 0.5, 0.12, 0, 0);   // the mantle the rider sits on
  for (let k = 0; k < 11; k++) { const a = -1.35 + k * 0.27; m.box(k & 1 ? AK.red : AK.gold, Math.sin(a) * 0.6, 0.3 + Math.cos(a) * 0.38, 1.08, 0.19, 0.42, 0.1, -0.45, 0, -a); }   // a ruff of fire round the neck
  for (const s of [-1, 1]) { m.sph(AK.em2, s * 0.66, 0.28, 0.3, 0.4, 0.38, 0.58); for (let k = 0; k < 4; k++) m.box(AK.teal2, s * 0.78, 0.04 - k * 0.12, 0.38 - k * 0.3, 0.06, 0.3, 0.42, 0, 0, s * 0.2); }
  for (let k = 0; k < 5; k++) m.box(k & 1 ? AK.gold : AK.cream, 0, 0.82 - k * 0.02, 0.36 - k * 0.14, 0.5 - k * 0.04, 0.03, 0.12);   // a gold-and-cream saddle of feathers where the rider sits
}
function akHead(m) {
  m.cyl(8, AK.em2, 0, -0.12, -0.2, 0.4, 0.8, 1.0, 0, 0);
  m.sph(AK.em, 0, 0.25, 0.3, 0.48, 0.46, 0.6).sph(AK.em3, 0, 0.42, 0.05, 0.4, 0.32, 0.48);
  for (let k = 0; k < 7; k++) {   // a crest of flame plumes sweeping back
    const t = (k - 3) / 3, ry = -t * 0.3;
    m.box(k & 1 ? AK.red : AK.gold, t * 0.24, 0.7 - Math.abs(t) * 0.08, -0.45, 0.07, 0.07, 1.3, 0.45 + Math.abs(t) * 0.15, ry, 0);
    m.gsph(AK.flame, t * 0.24 + 0.62 * Math.sin(-ry), 0.98 - Math.abs(t) * 0.1, -1.03, 0.07);
  }
  for (const s of [-1, 1]) {
    m.box(AK.deep, s * 0.25, 0.5, 0.6, 0.24, 0.08, 0.3, 0.3, 0, s * 0.25);   // brow
    m.box(AK.gold, s * 0.35, 0.2, 0.46, 0.05, 0.08, 0.44, 0.2, 0, 0);       // a gold streak under the eye
    m.sph(0x0c0808, s * 0.36, 0.39, 0.66, 0.035, 0.045, 0.02);
    m.gsph(AK.eye, s * 0.33, 0.39, 0.62, 0.075);
    for (let k = 0; k < 3; k++) m.box(k & 1 ? AK.red : AK.gold, s * (0.3 + k * 0.03), -0.05 - k * 0.12, 0.18 - k * 0.06, 0.06, 0.34, 0.08, 0.3, 0, s * (0.2 + k * 0.1));   // cheek plumes hanging down
  }
  m.box(AK.beak, 0, 0.33, 0.86, 0.3, 0.2, 0.18).box(AK.beak, 0, 0.27, 1.1, 0.26, 0.24, 0.5, 0.12, 0, 0).box(AK.beak2, 0, 0.36, 1.08, 0.12, 0.05, 0.44, 0.12, 0, 0);
  m.cone(6, AK.beak2, 0, 0.1, 1.36, 0.1, 0.36, PI * 0.8, 0, 0).sph(0x2a1a10, 0.07, 0.34, 0.95, 0.025, 0.02, 0.03).sph(0x2a1a10, -0.07, 0.34, 0.95, 0.025, 0.02, 0.03);
}
function akLeg(m) { m.sph(AK.em2, 0, -0.15, 0, 0.3, 0.42, 0.32); for (let k = 0; k < 5; k++) m.box(k & 1 ? AK.em3 : AK.em, (k - 2) * 0.1, -0.5, 0.05, 0.1, 0.28, 0.06, 0, 0, (k - 2) * 0.12); }
function akFoot(m) {
  m.cyl(6, AK.leg, 0, -0.25, 0, 0.09, 0.5); for (let k = 0; k < 3; k++) m.cyl(6, AK.gold2, 0, -0.1 - k * 0.13, 0, 0.1, 0.03);
  for (const rz of [-0.4, 0, 0.4]) { m.box(AK.leg, -Math.sin(rz) * 0.2, -0.52, 0.17, 0.08, 0.08, 0.36, 0, -rz, 0); m.cone(5, AK.claw, -Math.sin(rz) * 0.42, -0.56, 0.38, 0.05, 0.24, PI / 2 + 0.6, 0, rz); }
}
function ankaBuild() {
  const root = new THREE.Group(), R = { root }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  R.turn = J(root, 0, 0, 0); R.turn.rotation.y = PI;   // she is built facing +z
  R.body = J(R.turn, 0, 0, 0); R.body.add(akPart('body', akBody));
  R.head = J(R.body, 0, 0.55, 1.5); R.head.add(akPart('head', akHead));
  R.tail = J(R.body, 0, 0.05, -1.4); R.tail.add(akPart('tail', akTail));
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const w = J(R.body, s * 0.68, 0.36, 0.3); w.add(akPart('wing' + n, (m) => akWing(m, s)));
    const h = J(w, s * 2.4, 0, 0); h.add(akPart('hand' + n, (m) => akHand(m, s)));
    const lg = J(R.body, s * 0.36, -0.52, 0.2); lg.add(akPart('leg', akLeg));
    const ft = J(lg, 0, -0.55, 0); ft.add(akPart('foot', akFoot));
    R['w' + n] = w; R['h' + n] = h; R['lg' + n] = lg; R['ft' + n] = ft;
  }
  root.scale.setScalar(0.6); root.visible = false; scene.add(root);
  R.ph = 0; return R;
}
const AK_SEAT = [0, 0.86 * 0.6, -0.42 * 0.6];   // the rider's seat on her back, in the scene's terms (she is turned round): up and forward of her centre

/* ---------- KIRAT: the grey steppe horse (built facing −z, in metres, scaled by HSC) ---------- */
const HS = { coat: 0xc4c0b8, coat2: 0xa6a29a, coat3: 0x8a867e, dap: 0xdcd8d0, mane: 0x3a3634, mane2: 0x5a5450, leg: 0x6e6a64, hoof: 0x2a2624, muzzle: 0x4a4442, eye: 0x0e0a08,
  lea: 0x5a3420, lea2: 0x3e2416, red: 0xa8242a, red2: 0x6e161a, gold: 0xd8a848, blue: 0x2a4a8a, felt: 0xe8dcc0, iron: 0x8a8e94 };
function hsPart(key, fn) { return makeModel(cached('hs:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcRig); }
function hsBody(m) {
  m.sph(HS.coat, 0, 1.0, 0, 0.27, 0.31, 0.74).sph(HS.coat2, 0, 0.86, 0.02, 0.22, 0.2, 0.6);         // barrel, belly in shade
  m.sph(HS.coat, 0, 1.04, -0.6, 0.26, 0.31, 0.3).sph(HS.coat, 0, 1.08, 0.58, 0.28, 0.32, 0.34);     // chest, quarters
  for (const s of [-1, 1]) { m.sph(HS.coat, s * 0.14, 1.12, 0.62, 0.16, 0.24, 0.26); m.sph(HS.coat, s * 0.13, 1.06, -0.58, 0.14, 0.24, 0.2); }   // haunches, shoulders
  m.sph(HS.coat, 0, 1.28, -0.42, 0.1, 0.08, 0.22);                                                   // withers
  for (let k = 0; k < 22; k++) {   // dapples, paler on the quarters
    const s = k & 1 ? 1 : -1, z = -0.5 + hash(k * 7 + 1) * 1.3, y = 0.92 + hash(k * 7 + 2) * 0.3, r = 0.045 + hash(k * 7 + 3) * 0.03;
    const half = z > 0.3 ? 0.27 * Math.sqrt(Math.max(0, 1 - ((z - 0.58) / 0.34) ** 2)) + 0.12 : 0.27 * Math.sqrt(Math.max(0, 1 - (z / 0.74) ** 2));
    m.sph(HS.dap, s * (half * Math.sqrt(Math.max(0.2, 1 - ((y - 1.0) / 0.31) ** 2)) - 0.005), y, z, 0.02, r, r);
  }
  // saddle cloth (red felt, a blue field, gold border and medallions) hanging down both flanks
  m.box(HS.red, 0, 1.315, -0.02, 0.34, 0.03, 0.62);
  for (const s of [-1, 1]) {
    m.box(HS.red, s * 0.215, 1.15, -0.02, 0.03, 0.34, 0.62, 0, 0, s * 0.46);
    m.box(HS.blue, s * 0.225, 1.16, -0.02, 0.03, 0.2, 0.44, 0, 0, s * 0.46);
    m.box(HS.gold, s * 0.29, 1.0, -0.02, 0.034, 0.035, 0.64, 0, 0, s * 0.46);
    for (let k = 0; k < 3; k++) m.sph(HS.gold, s * 0.24, 1.15, -0.2 + k * 0.18, 0.014, 0.04, 0.04);
  }
  // the steppe saddle: a seat between a high gold-capped pommel and a cantle; stirrups on leathers; the girth round the barrel
  m.box(HS.lea, 0, 1.36, -0.02, 0.28, 0.06, 0.42).box(HS.felt, 0, 1.392, -0.02, 0.22, 0.02, 0.28);
  m.box(HS.lea2, 0, 1.46, -0.24, 0.26, 0.18, 0.06, -0.25, 0, 0).box(HS.gold, 0, 1.555, -0.265, 0.2, 0.03, 0.07, -0.25, 0, 0);
  m.box(HS.lea2, 0, 1.43, 0.2, 0.28, 0.12, 0.06, 0.25, 0, 0).box(HS.gold, 0, 1.49, 0.215, 0.24, 0.025, 0.06, 0.25, 0, 0);
  for (const s of [-1, 1]) { m.box(HS.lea2, s * 0.2, 1.12, -0.04, 0.02, 0.4, 0.035, 0, 0, s * 0.32); m.geo(G.ring, HS.iron, s * 0.27, 0.9, -0.04, 0.055, 0.055, 0.12, 0, PI / 2, 0); m.box(HS.iron, s * 0.27, 0.85, -0.04, 0.035, 0.015, 0.09); }
  m.geo(G.ring, HS.lea2, 0, 1.0, -0.3, 0.285, 0.325, 0.4);
  // breast collar with gold plates and a red horsetail tassel; the crupper strap to the tail
  m.geo(G.ring, HS.red, 0, 1.06, -0.66, 0.26, 0.22, 0.4, 0.55, 0, 0);
  for (const x of [-0.16, 0, 0.16]) m.sph(HS.gold, x, 0.96 + Math.abs(x) * 0.5, -0.88 + Math.abs(x) * 0.5, 0.035, 0.035, 0.02);
  m.cyl(6, HS.red2, 0, 0.84, -0.88, 0.035, 0.18).sph(HS.gold, 0, 0.94, -0.88, 0.03, 0.03, 0.03);
  m.box(HS.lea2, 0, 1.4, 0.55, 0.04, 0.025, 0.66, -0.12, 0, 0);
}
function hsNeck(m) {   // from the chest up and forward to the poll; the mane falls to the right
  for (let k = 0; k <= 5; k++) { const t = k / 5; m.sph(HS.coat, 0, t * 0.48, -t * 0.34, 0.13 - t * 0.04, 0.2 - t * 0.06, 0.2 - t * 0.07); }
  m.sph(HS.coat2, 0, 0.1, -0.12, 0.1, 0.14, 0.12);
  for (let k = 0; k < 10; k++) { const t = k / 9; m.box(k & 1 ? HS.mane : HS.mane2, 0.05, 0.16 + t * 0.44, 0.13 - t * 0.38, 0.05, 0.22 - t * 0.06, 0.09, 0.62, 0, -0.32); }
}
function hsHead(m) {   // the long head angled down: forehead, round cheek, the face bridge, a soft dark muzzle; ears, forelock, a red bridle with gold
  m.sph(HS.coat, 0, 0.0, -0.06, 0.115, 0.12, 0.14).sph(HS.coat, 0, -0.08, 0.0, 0.11, 0.14, 0.12);
  m.sphR(HS.coat, 0, -0.17, -0.2, 0.085, 0.095, 0.24, -0.71, 0, 0);
  m.sphR(HS.muzzle, 0, -0.29, -0.36, 0.08, 0.085, 0.11, -0.71, 0, 0);
  for (const s of [-1, 1]) {
    m.sph(0x1a1412, s * 0.042, -0.31, -0.45, 0.018, 0.024, 0.012);                               // nostril
    m.sph(HS.eye, s * 0.1, -0.03, -0.12, 0.024, 0.03, 0.034).sph(0xf0ece0, s * 0.112, -0.02, -0.135, 0.006, 0.008, 0.008);
    m.cone(6, HS.coat, s * 0.05, 0.13, 0.02, 0.035, 0.15, -0.25, 0, s * 0.22).cone(6, HS.coat3, s * 0.05, 0.12, 0.0, 0.02, 0.1, -0.25, 0, s * 0.22);   // ear
    m.box(HS.red, s * 0.105, -0.12, -0.15, 0.02, 0.2, 0.025, -0.62, 0, 0);                        // cheek piece
    m.sph(HS.gold, s * 0.115, -0.03, -0.1, 0.014, 0.028, 0.028);                                   // rosette
    m.geo(G.ring, HS.iron, s * 0.08, -0.33, -0.34, 0.028, 0.028, 0.06, 0, PI / 2, 0);              // bit ring
  }
  m.box(HS.mane, 0, 0.05, -0.14, 0.07, 0.13, 0.03, -0.55, 0, 0.1);                                 // forelock
  m.box(HS.red, 0, 0.04, -0.11, 0.24, 0.025, 0.03, -0.2, 0, 0);                                    // brow band
  m.geo(G.ring, HS.red, 0, -0.23, -0.29, 0.1, 0.105, 0.3, 0.86, 0, 0);                             // nose band
  m.box(HS.dap, 0, -0.1, -0.2, 0.03, 0.16, 0.012, -0.71, 0, 0);                                    // a pale stripe down the face
}
function hsLegU(m, front) {
  if (front) m.sph(HS.coat, 0, -0.04, 0, 0.1, 0.17, 0.13).cyl(8, HS.coat, 0, -0.22, 0, 0.072, 0.38).sph(HS.coat2, 0, -0.42, 0, 0.058, 0.06, 0.06);
  else m.sph(HS.coat, 0, -0.06, 0.02, 0.12, 0.22, 0.16).cyl(8, HS.coat, 0, -0.27, 0.03, 0.066, 0.32).sph(HS.coat2, 0, -0.44, 0.04, 0.052, 0.06, 0.07);
}
function hsLegL(m) {   // cannon, fetlock with a little feathering, pastern, hoof
  m.cyl(6, HS.leg, 0, -0.18, 0, 0.043, 0.36).sph(HS.leg, 0, -0.37, 0.01, 0.05, 0.05, 0.055).box(HS.mane2, 0, -0.39, 0.045, 0.05, 0.06, 0.03);
  m.cyl(6, HS.leg, 0, -0.43, -0.012, 0.038, 0.08).cyl(8, HS.hoof, 0, -0.475, -0.025, 0.056, 0.06);
}
function hsTail(m) { m.cyl(6, HS.coat, 0, -0.05, 0.05, 0.05, 0.16, -0.6, 0, 0); for (let k = 0; k < 7; k++) m.box(k & 1 ? HS.mane : HS.mane2, (k - 3) * 0.024, -0.4, 0.15 + Math.abs(k - 3) * 0.01, 0.05, 0.62, 0.05, 0.22, 0, (k - 3) * 0.04); }
function horseBuild() {
  const root = new THREE.Group(), R = { root }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  R.sc = J(root, 0, 0, 0); R.sc.scale.setScalar(HSC);
  R.body = J(R.sc, 0, 0, 0); R.body.add(hsPart('body', hsBody));
  R.neck = J(R.body, 0, 1.18, -0.72); R.neck.add(hsPart('neck', hsNeck));
  R.head = J(R.neck, 0, 0.5, -0.38); R.head.add(hsPart('head', hsHead));
  R.tail = J(R.body, 0, 1.22, 0.9); R.tail.add(hsPart('tail', hsTail));
  R.legs = [];
  for (const [n, x, y, z, front] of [['lf', -0.13, 0.94, -0.6, 1], ['rf', 0.13, 0.94, -0.6, 1], ['lh', -0.14, 0.96, 0.6, 0], ['rh', 0.14, 0.96, 0.6, 0]]) {
    const u = J(R.body, x, y, z); u.add(hsPart(front ? 'legF' : 'legH', (m) => hsLegU(m, front)));
    const l = J(u, 0, front ? -0.42 : -0.44, front ? 0 : 0.04); l.add(hsPart('legL', hsLegL));
    R[n] = u; u.userData.low = l; u.userData.front = front; R.legs.push(u);
  }
  root.visible = false; scene.add(root);
  return R;
}
// the gallop: each leg has a stance (hoof on the ground, sweeping back) and a swing (lifted, folded, carried forward); in the air the
// forelegs fold under and the hind legs stretch back
const HS_OFF = { lf: 0.1, rf: 0.0, lh: 0.6, rh: 0.5 };
function horsePose(R, ph, air, rear) {
  for (const n of ['lf', 'rf', 'lh', 'rh']) {
    const L = R[n], front = L.userData.front, u = ((ph + HS_OFF[n]) % 1 + 1) % 1;
    let up, low;
    if (u < 0.42) { const v = u / 0.42; up = lerp(0.55, -0.55, v); low = front ? 0 : -0.15; }
    else { const v = (u - 0.42) / 0.58, f = Math.sin(v * PI); up = lerp(-0.55, 0.55, smooth(v)); low = front ? -1.5 * f : 0.9 * f - 0.15; }
    if (air > 0) { up = lerp(up, front ? 0.9 : -0.75, air); low = lerp(low, front ? -1.7 : 0.3, air); }
    if (rear > 0) { up = lerp(up, front ? 1.0 : -0.2, rear); low = lerp(low, front ? -1.4 : 0.2, rear); }
    L.rotation.x = up; L.userData.low.rotation.x = low;
  }
}

/* ---------- the planner: hooked in front of the creatures' (an event owns its stretch of road, nothing else spawns there) ---------- */
function bigPlan(z0, nb) {
  if (CR.on || TG.on) return false;
  if (z0 < BIG.lastZ - 60) { BIG.ankaW = BIG.horseW = -1; }   // a new run
  BIG.lastZ = z0;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (BIG.ankaW < w && ANKA.ph === 'off' && off >= (w === 0 ? 420 : 260) && off < 760 && ankaPlan(z0, nb)) { BIG.ankaW = w; return true; }
  if (BIG.horseW < w && HORSE.ph === 'off' && off >= 2330 && off < 2720 && horsePlan(z0, nb)) { BIG.horseW = w; return true; }
  return false;
}
function ankaPlan(z0, nb) {
  const U = Math.max(15, speed || 14), zG = z0 + 2.6 * U, z1 = zG + ANKA_DUR * U;
  if (z1 + 60 > nb - 40) return false;
  for (let z = z0 + 6; z < zG - 6; z += 1.6) addCoin(0, z, 0.7 + Math.max(0, (z - (zG - 30)) / 30) * 1.4);   // a coin trail that rises into her path
  Object.assign(ANKA, { ph: 'wait', zG, z1, U, side: chance(0.5) ? -1 : 1, t: 0, cry: false });
  SP.cursor = zG + 10;   // the ground below the flight keeps its usual patterns
  return true;
}
function ankaZone(z) { return ANKA.ph !== 'off' && z > ANKA.zG - 4 && z < ANKA.z1 + 6; }
function ankaCoins(zA, zB) {   // a road of gold in the sky: runs that change lane, and now and then a sweep across all three lanes
  let lane = PL.lane, k = 0;
  for (let z = zA; z < zB; z += 2, k++) {
    if (k % 30 === 22) for (const l of [-1, 0, 1]) if (l !== lane) for (let j = 0; j < 4; j++) addCoin(l, z + j * 2, JET_H + 0.8);
    if (k % 8 === 0 && k > 0) lane = clamp(lane + (lane === 0 ? pick([-1, 1]) : chance(0.7) ? -Math.sign(lane) : 0), -1, 1);
    addCoin(lane, z, JET_H + 0.8);
  }
}
function horsePlan(z0, nb) {
  const U = Math.max(15, speed || 14), RR = ROW * rowScale(), tier = tierFor(z0);
  const zM = z0 + 2.2 * U, zR = zM + 1.2 * U, room = nb - 70 - zR;
  const n = Math.floor(Math.min(13 * U, room) / RR);
  if (n * RR < 8 * U) return false;
  const rows = horseRows(n, tier);
  if (conflicts(rows, zR, false)) return false;
  for (let z = z0 + 6; z < zR - 4; z += 1.6) addCoin(0, z, 0.7);
  placePattern(rows, zR, false);
  const zE = zR + rows.length * RR + 0.4 * U;
  Object.assign(HORSE, { ph: 'wait', zM, zE, U, side: chance(0.5) ? -1 : 1, t: 0, thrown: false });
  SP.cursor = zE + 0.6 * U; SP.rhyEnd = null; SP.rhyAt = null;
  return true;
}
// a ride: fence lines across the road (jump), two fences with a gap (jump or take the gap), wagons in one or two lanes (change lanes);
// a beat every ~1.1–1.3 s, the coins lead through
function horseRows(n, tier) {
  const rows = [], row = (f) => rows.push([0, 1, 2].map(f).join(''));
  let lane = rndi(0, 2), last = '';
  while (rows.length < n - 7) {
    const r = Math.random(), b = r < 0.3 && last !== 'F' ? 'F' : r < 0.62 ? 'G' : 'W';
    if (b === 'F') row(() => 'J');
    else if (b === 'G') { const free = pick([0, 1, 2].filter((i) => Math.abs(i - lane) <= 1)); row((i) => (i === free ? 'c' : 'L')); lane = free; }
    else {
      const free = pick([0, 1, 2].filter((i) => Math.abs(i - lane) <= 1)), two = tier >= 1 && chance(0.55);
      const blk = two ? [0, 1, 2].filter((i) => i !== free) : [pick([0, 1, 2].filter((i) => i !== free))];
      for (let j = 0; j < 4; j++) row((i) => (blk.includes(i) ? 'B' : i === free ? 'c' : '.'));
      lane = free;
    }
    last = b;
    const gap = (b === 'W' ? 3 : 5) + (tier >= 2 ? 0 : 1);
    for (let j = 0; j < gap; j++) row((i) => (i === lane && j > 0 ? 'c' : '.'));
  }
  return rows;
}

/* ---------- update (game logic: runs with the simulation) ---------- */
function ankaTick(dt) {
  if (ANKA.ph === 'off') return;
  const U = ANKA.U;
  if (ANKA.ph === 'wait' && dist >= ANKA.zG - 2.6 * U) {
    if (PL.dead) { ANKA.ph = 'off'; return; }
    ANKA.ph = 'in'; ANKA.t = 0; if (!ANKA.R) ANKA.R = ankaBuild();
    bigText('ZÜMRÜDÜANKA!', 1.6); sfx('anka'); addShake(2);
  }
  if (ANKA.ph === 'in' && dist >= ANKA.zG) {
    if (PL.dead) { ANKA.ph = 'out'; ANKA.t = 0; return; }
    ANKA.ph = 'carry'; ANKA.t = 0; RIDE.on = 'anka'; RIDE.hopT = 0.35;
    ACTIVE.jetpack = Math.max(ACTIVE.jetpack || 0, ANKA_DUR); PU_DUR.jetpack = ANKA_DUR;
    if (!SPR.puIcon.anka) { SPR.puIcon.anka = hudIcon('anka'); SPR.puIcon.dove = SPR.puIcon.jetpack; }
    PL.roll = 0; PL.vy = 0; PL.rollQ = false; PL.flip = 0; PL.sideT = -1; GL.t = 0;
    ankaCoins(dist + 14, dist + (ANKA_DUR - 1.0) * Math.max(15, speed || U));
    SPR.puIcon.jetpack = SPR.puIcon.anka; sfx('power'); sfx('whoosh'); buzz([30, 40, 30]);
    bigText("ANKA'NIN SIRTINDA", 1.4);
  }
  if (ANKA.ph === 'carry' && (!hasPU('jetpack') || PL.dead)) {
    ANKA.ph = 'out'; ANKA.t = 0; if (RIDE.on === 'anka') RIDE.on = null;
    SPR.puIcon.jetpack = SPR.puIcon.dove; applyUpgrades();
    if (!PL.dead) { const pts = 1500 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.4); bigText("ANKA'NIN ARMAĞANI", 1.4); sfx('anka'); }
  }
  ANKA.t += dt;
  if (ANKA.ph === 'out' && ANKA.t > 3) { ANKA.ph = 'off'; if (ANKA.R) ANKA.R.root.visible = false; }
}
function horseTick(dt) {
  if (HORSE.ph === 'off') return;
  const U = HORSE.U;
  if (HORSE.ph === 'wait' && dist >= HORSE.zM - 2 * U) {
    if (PL.dead) { HORSE.ph = 'off'; return; }
    HORSE.ph = 'come'; HORSE.t = 0; if (!HORSE.R) HORSE.R = horseBuild();
    bigText('KIRAT GELİYOR!', 1.4); sfx('neigh');
  }
  if (HORSE.ph === 'come' && dist >= HORSE.zM) {
    if (PL.dead || hasPU('jetpack')) { horseLeave(false); return; }
    HORSE.ph = 'ride'; HORSE.t = 0; RIDE.on = 'horse'; RIDE.hopT = 0.35;
    PL.roll = 0; PL.rollQ = false; PL.flip = 0; PL.sideT = -1;
    sfx('jump'); sfx('neigh'); buzz(30);
    bigText('AT SIRTINDA!', 1.3); floatText('BİR ÇARPMAYI KARŞILAR', W / 2, H * 0.36, 1, 1.6);
  }
  if (HORSE.ph === 'ride') {
    if (PL.dead) { horseLeave(true); return; }
    if (hasPU('jetpack')) { horseLeave(false); return; }   // the doves (or the bird) take him up
    if (dist >= HORSE.zE) { horseLeave(false); const pts = 800 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.2); }
  }
  HORSE.t += dt;
  if (HORSE.ph === 'leave' && HORSE.t > 2.6) { HORSE.ph = 'off'; if (HORSE.R) HORSE.R.root.visible = false; }
}
function horseLeave(thrown) {
  if (HORSE.ph === 'ride' && !thrown) sfx('jump');
  HORSE.ph = 'leave'; HORSE.t = 0; HORSE.thrown = thrown; if (RIDE.on === 'horse') { RIDE.on = null; RIDE.hopT = thrown ? 0 : 0.35; }
  HORSE.side = PL.x > 0.1 ? 1 : PL.x < -0.1 ? -1 : HORSE.side;
}
// a crash on horseback throws the rider instead of ending the run (the shield, if he has one, is used first)
function horseSave(hit) {
  if (HORSE.ph !== 'ride' || PL.dead) return false;
  horseLeave(true); sfx('neigh'); sfx('stumble'); buzz(80); addShake(7);
  PL.inv = Math.max(PL.inv, 1.5); GL.t = 0;
  if (hit === 'fall') { PL.vy = 11; PL.air = true; }
  bigText('KIRAT DÜŞÜRDÜ!', 1.2);
  return true;
}
const rideLift = () => (HORSE.ph === 'ride' ? 0.45 : 0) + (ANKA.ph === 'carry' ? 0.7 : 0);
const rideBow = () => RIDE.k > 0.6 && ((RIDE.on === 'horse' && RIDE.v === 2) || (RIDE.on === 'anka' && FLY.v === 3));
const rideLamp = () => (RIDE.on ? RIDE.k : 0);   // the night lamp moves ahead of the mount's head, or it would burn it white

/* ---------- the rider: a seat for the legs, a few things to do with the arms (shuffled, blended like the flight's poses) ---------- */
function rideNext() {
  if (!RIDE.bag.length) { RIDE.bag = [0, 0, 1, 2, 3, 4].sort(() => Math.random() - 0.5); if (RIDE.bag[0] === RIDE.v) RIDE.bag.push(RIDE.bag.shift()); }
  RIDE.pv = RIDE.v; RIDE.v = RIDE.bag.shift(); RIDE.t = 0; RIDE.dur = rnd(1.6, 2.6); RIDE.arrowT = 99;
}
function rideArms(v, t) {   // horseback: 0 reins, 1 a raised fist / blade and a war cry, 2 the horse archer's draw, 3 up in the stirrups, 4 a look back and a wave
  const s = Math.sin(t * 2.6);
  switch (v) {
    case 1: return { sL: 0.55, sR: 2.75, eL: 1.05, eR: 0.35 + Math.sin(t * 9) * 0.2, sLz: 0.12, sRz: -0.3, torsoX: -0.05, torsoY: 0, neckX: -0.15, neckY: 0 };
    case 2: return { sL: 1.5, sR: 1.45, eL: 0.05, eR: 2.3, sLz: 0.08, sRz: -0.35, torsoX: -0.08, torsoY: 0.55, neckX: 0.1, neckY: -0.45 };
    case 3: return { sL: 1.0, sR: 1.0, eL: 0.6, eR: 0.6, sLz: 0.15, sRz: -0.15, torsoX: -0.6, torsoY: 0, neckX: 0.5, neckY: 0 };
    case 4: return { sL: 2.4, sR: 0.55, eL: 0.5 + s * 0.3, eR: 1.05, sLz: 0.5 + Math.sin(t * 10) * 0.3, sRz: -0.12, torsoX: -0.1, torsoY: 0.35, neckX: 0.05, neckY: 0.95 };
    default: return { sL: 0.55, sR: 0.55, eL: 1.05, eR: 1.05, sLz: 0.12, sRz: -0.12, torsoX: -0.22 + s * 0.03, torsoY: 0, neckX: 0.15, neckY: Math.sin(t * 0.9) * 0.25 };
  }
}
function postLayer(P, fTuck, flipping, slideK, rolling) {
  P = postLayer__v7c(P, fTuck, flipping, slideK, rolling);
  const live = STATE !== 'menu' && STATE !== 'boot';
  const tgt = live && RIDE.on && !PL.dead ? 1 : 0, dtt = clamp(time - RIDE.last, 0, 0.05); RIDE.last = time;
  RIDE.k = lerp(RIDE.k, tgt, damp(tgt ? 12 : 9, dtt));
  if (RIDE.hopT > 0) RIDE.hopT = Math.max(0, RIDE.hopT - dtt);
  if (!live) { RIDE.k = 0; RIDE.on = null; }
  const k = RIDE.k;
  if (k < 0.002) return P;
  const T = (n, x) => { P[n] = lerp(P[n], x, k); }, horse = RIDE.on === 'horse' || (HORSE.ph === 'leave' && RIDE.on !== 'anka');
  // the seat: thighs forward and apart, shins hanging back along the flanks
  const g = HORSE.gph * PI * 2, post = horse ? Math.sin(g * 2) * 0.05 : 0;
  T('hL', horse ? 1.2 : 1.35); T('hR', horse ? 1.2 : 1.35); T('kL', horse ? -1.75 : -1.9); T('kR', horse ? -1.75 : -1.9); T('legZ', horse ? 0.42 : 0.5);
  T('hipsY', SL_HB); T('bodyX', 0); T('hipRY', 0); T('hipRZ', 0);
  if (horse) {
    if (RIDE.v < 0 || RIDE.t > RIDE.dur) rideNext();
    RIDE.t += dtt;
    const w = smooth(clamp(RIDE.t / 0.35, 0, 1)), A = rideArms(RIDE.pv, time), B = rideArms(RIDE.v, time);
    for (const n in B) T(n, lerp(A[n], B[n], w) + (n === 'torsoX' ? post : 0));
    if (RIDE.v === 3) { T('hL', 0.95); T('hR', 0.95); T('kL', -1.3); T('kR', -1.3); }
    if (RIDE.v === 2 && RIDE.t > 0.9 && RIDE.arrowT > 50) {   // loose an arrow down the road
      RIDE.arrowT = 0; sfx('whoosh');
      for (let i = 0; i < 10; i++) addPart(PL.x - 0.2, PL.y + HS_SEAT + 0.55, dist + 0.6 + i * 0.4, 0, 0, 34, 0.35, pick([0xfff0c0, 0xffd23a]), 0.05, 0, true);
    }
    T('wind', -0.5); T('flare', 0.35); T('flut', 0.08);
  } else { T('torsoX', P.torsoX * 0.6 - 0.15); T('bodyX', 0); }
  // the root rides up onto the saddle (the horse) and hops on and off
  const hop = RIDE.hopT > 0 ? Math.sin((1 - RIDE.hopT / 0.35) * PI) * 0.4 : 0;
  RIG.root.position.y += (horse ? HS_SEAT + 0.06 - SL_HB + HORSE.bob : 0) * k + hop;
  return P;
}
// no flips on horseback, no slide (a fast drop in the air still works, but does not turn into a roll)
function startFlip(T) { if (RIDE.on === 'horse') { PL.flip = 0; PL.flipQ = false; PL.flipW = 0; PL.flipT = 0; return; } startFlip__v7c(T); }
function doAction(a) {
  if (RIDE.on === 'horse' && STATE === 'run' && !PL.dead) {
    if (a === 'down' && !PL.air) return;
    doAction__v7c(a);
    PL.sideT = -1; PL.rollQ = false; PL.roll = 0; return;
  }
  doAction__v7c(a);
}
function updatePowerups(dt) { ankaTick(dt); horseTick(dt); updatePowerups__v7c(dt); }
function resetSpawner(z0) {
  resetSpawner__v7c(z0);
  BIG.ankaW = BIG.horseW = -1; BIG.lastZ = z0;
  if (ANKA.ph === 'carry') applyUpgrades();
  ANKA.ph = 'off'; HORSE.ph = 'off'; RIDE.on = null; RIDE.k = 0; RIDE.hopT = 0;
  if (ANKA.R) ANKA.R.root.visible = false; if (HORSE.R) HORSE.R.root.visible = false;
  if (SPR.puIcon && SPR.puIcon.dove) SPR.puIcon.jetpack = SPR.puIcon.dove;
}
function tgPlan(z0, nb) { if (bigPlan(z0, nb)) return true; return tgPlan__v7c(z0, nb); }
// nothing is put on the ground under her flight
function addPU(lane, z, y) { if (ankaZone(z)) { for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, (y || 0) + 0.7); return; } addPU__v7c(lane, z, y); }
function puSpotY(l, z) { return ankaZone(z) ? null : puSpotY__v7c(l, z); }

/* ---------- render: place and animate the bird and the horse (after the hero is posed) ---------- */
const _akv = new THREE.Vector3();
function dovesStep(dt) {
  const carry = ANKA.ph === 'carry';
  if (carry && DOVES.g) { for (const d of DOVES.g) d.visible = false; DOVES.ph = 'off'; }
  else dovesStep__v7c(dt);
  ankaDraw(dt); horseDraw(dt);
}
function ankaDraw(dt) {
  const R = ANKA.R; if (!R) return;
  const ph = ANKA.ph, on = ph === 'in' || ph === 'carry' || ph === 'out';
  R.root.visible = on && STATE !== 'menu';
  if (!R.root.visible) return;
  const U = ANKA.U, s = ANKA.side, sx = PL.x - AK_SEAT[0], sy = PL.y + SL_HB - 0.06 - AK_SEAT[1], sz = -AK_SEAT[2];
  let x = sx, y = sy, z = sz, yaw = 0, pitch = 0, roll = 0, flap = 0.7, legs = 1.4;
  if (ph === 'in') {   // from high and far ahead she flies at him, turns in a tight loop beside him and comes in under him
    const u = clamp((dist - (ANKA.zG - 2.6 * U)) / (2.6 * U), 0, 1), e = u;
    const p0 = [s * 5, PL.y + 10, -48], p1 = [s * 5, PL.y + 3, 5], q = 1 - e;
    x = q * q * p0[0] + 2 * q * e * p1[0] + e * e * sx; y = q * q * p0[1] + 2 * q * e * p1[1] + e * e * sy; z = q * q * p0[2] + 2 * q * e * p1[2] + e * e * sz;
    const dx = 2 * q * (p1[0] - p0[0]) + 2 * e * (sx - p1[0]), dy = 2 * q * (p1[1] - p0[1]) + 2 * e * (sy - p1[1]), dz = 2 * q * (p1[2] - p0[2]) + 2 * e * (sz - p1[2]);
    yaw = Math.atan2(-dx, -dz); pitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.4);
    const yr = ANKA.pyaw === undefined ? 0 : (yaw - ANKA.pyaw) / Math.max(dt, 1e-3); ANKA.pyaw = yaw;
    ANKA.bank = lerp(ANKA.bank || 0, clamp(yr * 0.35, -0.9, 0.9), damp(5, dt)); roll = ANKA.bank * (1 - e * e);
    flap = 0.4 + 0.6 * e; legs = lerp(0.4, 1.4, smooth(clamp(e * 1.6 - 0.6, 0, 1)));
    if (u > 0.55 && !ANKA.cry) { ANKA.cry = true; sfx('whoosh'); }
  } else if (ph === 'carry') {
    const vx = (PL.x - ANKA.lastX) / Math.max(dt, 1e-3);
    ANKA.vx = lerp(ANKA.vx, vx, damp(6, dt));
    roll = clamp(-ANKA.vx * 0.09, -0.55, 0.55); yaw = clamp(-ANKA.vx * 0.03, -0.2, 0.2); pitch = clamp((JET_H - PL.y) * -0.08, -0.1, 0.35) + Math.sin(time * 1.3) * 0.03;
    y += Math.sin(time * 2.2) * 0.08; flap = ACTIVE.jetpack < 1.2 ? 1.3 : PL.y < JET_H - 0.5 ? 1.2 : 0.55 + 0.25 * Math.max(0, Math.sin(time * 0.7)); legs = 1.4;
    if (Math.random() < 0.2 * FR) for (const w of [-1, 1]) addPart(PL.x + w * rnd(2.4, 3.4), PL.y + 0.2, dist + rnd(-0.6, 0.6), rnd(-0.3, 0.3), rnd(-0.6, -0.1), rnd(1.5, 3), rnd(0.6, 1.1), pick([AK.gold, AK.em3, AK.flame]), rnd(0.05, 0.09), -0.3, true);
    if (Math.random() < 0.18 * FR) addPart(PL.x + rnd(-0.3, 0.3), PL.y + 0.1, dist - rnd(1.6, 2.2), rnd(-0.4, 0.4), rnd(-0.2, 0.3), rnd(1, 2), rnd(0.3, 0.6), pick([AK.flame, AK.red, 0xffd060]), rnd(0.05, 0.08), 0, Math.random() < 0.4);
  } else if (ph === 'out') {   // she lets him go: rolls away to her side and climbs off ahead
    const u = clamp(ANKA.t / 3, 0, 1);
    x = sx + s * u * u * 14; y = sy + u * 1.5 + u * u * 10; z = sz - u * 26; roll = s * -0.7 * Math.sin(Math.min(1, u * 3) * PI / 2); pitch = 0.35 * Math.min(1, u * 4); yaw = -s * 0.3 * u; flap = 1.4; legs = 0.4;
  }
  if (ph !== 'in') ANKA.pyaw = undefined;
  ANKA.lastX = PL.x;
  R.root.position.set(x, y, z);
  R.root.rotation.set(0, yaw, 0); R.body.rotation.set(-pitch, 0, roll);
  if (STATE !== 'pause') R.ph += dt * (3.6 + 2.4 * flap) * Math.max(0.3, flap);
  const f = Math.sin(R.ph) * 0.6 * flap, fl = Math.sin(R.ph - 0.9) * 0.45 * flap;
  R.wR.rotation.set(0, 0, f + 0.05); R.wL.rotation.set(0, 0, -f - 0.05); R.hR.rotation.set(0, 0, fl); R.hL.rotation.set(0, 0, -fl);
  if (flap > 0.9 && Math.sin(R.ph) > 0 && (R.lastF || 0) <= 0) sfx('whoosh');
  R.lastF = Math.sin(R.ph);
  R.lgL.rotation.x = R.lgR.rotation.x = -legs; R.ftL.rotation.x = R.ftR.rotation.x = -legs * 0.4;
  R.tail.rotation.set(0.12 * Math.sin(time * 1.9) + pitch * 0.4, 0.1 * Math.sin(time * 1.3), 0.08 * Math.sin(time * 1.1));
  R.head.rotation.set(0.05 * Math.sin(time * 2.4) + pitch * 0.5, -yaw * 0.6 + 0.12 * Math.sin(time * 0.8), 0);
}
function horseDraw(dt) {
  const R = HORSE.R; if (!R) return;
  const ph = HORSE.ph, on = ph === 'come' || ph === 'ride' || ph === 'leave';
  R.root.visible = on && STATE !== 'menu';
  if (!R.root.visible) return;
  const U = HORSE.U, s = HORSE.side, run = STATE === 'run' || STATE === 'count';
  let x = PL.x, y = PL.y + (PL.fallY || 0), z = 0.0, yaw = 0, air = 0, rear = 0;
  const vx = (PL.x - HORSE.lastX) / Math.max(dt, 1e-3); HORSE.lastX = PL.x; HORSE.vx = lerp(HORSE.vx, vx, damp(8, dt));
  if (ph === 'come') {   // up from behind on the open side, closing in under him
    const u = clamp((dist - (HORSE.zM - 2 * U)) / (2 * U), 0, 1), e = smooth(clamp(u * 1.15 - 0.15, 0, 1));
    x = lerp(s * (ROAD_HALF + 1.4), PL.x, e); z = lerp(3.4, 0, smooth(u)); y = lerp(0, PL.y, e); yaw = -s * 0.35 * Math.sin(e * PI);
  } else if (ph === 'ride') {
    air = clamp((PL.y - PL.ground) / 0.6, 0, 1);
    yaw = -clamp(HORSE.vx * 0.045, -0.4, 0.4);
  } else {   // off to the side and away ahead; thrown: a rear first
    const u = HORSE.t;
    if (HORSE.thrown && u < 0.5) { rear = Math.sin(clamp(u / 0.5, 0, 1) * PI); x = PL.x + s * u * 1.2; }
    else { const v = HORSE.thrown ? u - 0.5 : u; x = lerp(PL.x, s * (ROAD_HALF + 2.2), smooth(clamp(v / 1.2, 0, 1))); z = -v * v * 4 - v * 3; yaw = -s * 0.45 * Math.sin(clamp(v / 1.2, 0, 1) * PI); }
    y = HORSE.thrown && u < 0.5 ? PL.ground : 0;
  }
  if (run && STATE !== 'pause') {
    HORSE.gph += dt * (2.5 + (speed || 14) * 0.03) * (air > 0.5 ? 0.3 : 1);
    const st = Math.floor(HORSE.gph * 2);
    if (st !== HORSE.lastStep) { HORSE.lastStep = st; if (air < 0.2 && ph !== 'off') { sfx('hoof'); if (Math.random() < 0.8 * FR) for (let i = 0; i < 3; i++) addPart(x + rnd(-0.3, 0.3), (ph === 'ride' ? PL.ground : 0) + 0.05, dist - z + rnd(0.2, 0.8), rnd(-0.8, 0.8), rnd(0.4, 1.2), rnd(2, 4), rnd(0.35, 0.55), rnd(0.55, 0.75), rnd(0.06, 0.1), -2); } }
  }
  HORSE.bob = (1 - air) * Math.abs(Math.sin(HORSE.gph * PI * 2)) * 0.06;
  R.root.position.set(x, y + HORSE.bob, z); R.root.rotation.set(0, yaw, 0);
  R.body.rotation.set(air > 0 ? clamp(PL.vy * 0.03, -0.3, 0.3) * air : Math.sin(HORSE.gph * PI * 2) * 0.05 + rear * 0.75, 0, -yaw * 0.25);
  R.neck.rotation.x = 0.12 * Math.sin(HORSE.gph * PI * 2 + 1) - rear * 0.4 - air * 0.15;
  R.head.rotation.x = 0.08 * Math.sin(HORSE.gph * PI * 2 + 1.6) + rear * 0.3;
  R.tail.rotation.set(-0.45 - 0.12 * Math.sin(HORSE.gph * PI * 2) - air * 0.3, 0, 0.1 * Math.sin(time * 3));
  horsePose(R, HORSE.gph, air, rear);
}

/* ---------- HUD: the bird's icon on the flight bar ---------- */
PU_ICONS.anka = ['.....rr.....', '....ryyr....', '...5ggg5....', '..5ggogg5.55', '.5gggggg5ggg', '5ggggggggg5.', '.5ggggggg5..', '..55gyyg5...', '....5yyr5...', '...5rr5rr5..', '..5r5..5r5..', '............'];
PU_MAP.anka = { 5: 8, g: 13, y: 9, r: 12, o: 10 };
