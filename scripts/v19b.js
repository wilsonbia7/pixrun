/* ===== V19-B · YOLDAŞLAR VE EŞYALAR YENİDEN: the animal companions get real anatomy (chest, tucked belly, haunch, a neck, two-jointed
   legs, paws or hooves, the head of their kind, a tail that streams) and a gait of their kind (the wolf, the fox and the leopard bound,
   the deer and the foal gallop, the bear lumbers); the birds get jointed wings with fingered primaries, the owl a facial disc, the swan
   an S neck; the Kut spirit is a small flame with eyes. The YOLDAŞLAR cards show a portrait rendered from the model itself.
   Item icons: every family drawn again as outlined, shaded 16×16 pixel art (light from the top left), rarity in the metal and the gem.
   ASSET SLOT (companions): QSP (species), qHead / qTail builders, BSP (birds), petThumb(); (items): ICO_DRAW, icoColor() ===== */
/* ---- quadrupeds ---- */
const QSP = {
  bori: { len: 0.42, py: 0.36, rc: 0.12, w: 0.095, nL: 0.1, nA: 0.55, coat: 0x7c776c, coat2: 0x4e4a44, belly: 0xd6cfbf, leg: 0x8a8478, foot: 0x5e5a52, eye: 0xe8c050, head: 'wolf', tail: 'wolf', gait: 'bound', paw: 1 },
  tilki: { len: 0.34, py: 0.26, rc: 0.085, w: 0.07, nL: 0.08, nA: 0.5, coat: 0xd0682a, coat2: 0xa84a1c, belly: 0xf2e6d2, leg: 0x2a1c16, foot: 0x1a120e, eye: 0xe8b040, head: 'fox', tail: 'fox', gait: 'bound', paw: 1 },
  ayi: { len: 0.44, py: 0.3, rc: 0.17, w: 0.15, nL: 0.06, nA: 0.25, coat: 0x5e4029, coat2: 0x46301e, belly: 0x7a5a3c, leg: 0x46301e, foot: 0x2e2016, eye: 0x140c08, head: 'bear', tail: 'bear', gait: 'lumber', paw: 1, hump: 1 },
  bars: { len: 0.44, py: 0.28, rc: 0.1, w: 0.085, nL: 0.07, nA: 0.35, coat: 0xd8d4ca, coat2: 0xb8b2a6, belly: 0xf2eee6, leg: 0xd0cabe, foot: 0xc0b8aa, eye: 0x9ac0a8, head: 'cat', tail: 'cat', gait: 'bound', paw: 1, spots: 0x4a4650 },
  geyik: { len: 0.44, py: 0.46, rc: 0.11, w: 0.085, nL: 0.2, nA: 1.0, coat: 0xece6da, coat2: 0xd6ccbc, belly: 0xfaf6ee, leg: 0xe2dacb, foot: 0x3a2e26, eye: 0x1a120c, head: 'deer', tail: 'deer', gait: 'gallop', paw: 0, horn: 0xe0c890 },
  tay: { len: 0.42, py: 0.48, rc: 0.12, w: 0.085, nL: 0.2, nA: 0.95, coat: 0xa8602e, coat2: 0x8a4a22, belly: 0xc4824e, leg: 0x8a4a22, foot: 0x2a1e18, eye: 0x140c08, head: 'horse', tail: 'horse', gait: 'gallop', paw: 0, mane: 0x2a1a12, sock: 0xf0e8da }
};
const QJ = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
function qPart(fn) { const m = new MB(); fn(m); return makeModel(m.done(), true); }
function qHead(m, Q) {
  const c = Q.coat, cb = Q.belly, k = 0x15100e, e = Q.eye;
  const eyes = (x, y, z, r) => { for (const s of [-1, 1]) { m.sph(k, s * x, y, z, r * 1.25, r * 1.1, r); m.sph(e, s * (x + r * 0.15), y + r * 0.1, z - r * 0.5, r * 0.85, r * 0.8, r * 0.6); m.sph(0x0a0806, s * (x + r * 0.2), y + r * 0.08, z - r * 0.85, r * 0.42, r * 0.55, r * 0.3); m.sph(0xffffff, s * (x + r * 0.05), y + r * 0.45, z - r * 0.9, r * 0.2, r * 0.2, r * 0.15); } };
  if (Q.head === 'wolf' || Q.head === 'fox') {
    const fx = Q.head === 'fox', s = fx ? 0.8 : 1;
    m.sph(c, 0, 0, 0, 0.085 * s, 0.072 * s, 0.085 * s);
    for (const q of [-1, 1]) m.sph(cb, q * 0.06 * s, -0.03 * s, -0.01, 0.045 * s, 0.045 * s, 0.06 * s);   // the pale cheeks (a ruff on the wolf)
    m.sphR(c, 0, -0.022 * s, -0.11 * s, 0.038 * s, 0.033 * s, (fx ? 0.095 : 0.085) * s, 0.12, 0, 0);
    m.sphR(cb, 0, -0.045 * s, -0.1 * s, 0.032 * s, 0.02 * s, 0.075 * s, 0.12, 0, 0);
    m.sph(k, 0, -0.012 * s, -(fx ? 0.2 : 0.188) * s, 0.017 * s, 0.014 * s, 0.014 * s);
    m.box(Q.coat2, 0, 0.055 * s, -0.04 * s, 0.05 * s, 0.02 * s, 0.09 * s, 0.2, 0, 0);   // the darker brow and forehead
    eyes(0.042 * s, 0.018 * s, -0.064 * s, 0.013 * s);
    for (const q of [-1, 1]) {
      const eh = (fx ? 0.1 : 0.075) * s;
      m.cone(6, fx ? 0x2a1c16 : Q.coat2, q * 0.046 * s, 0.07 * s + eh / 2, 0.012, (fx ? 0.036 : 0.03) * s, eh, -0.15, 0, -q * 0.22);
      m.cone(6, fx ? c : cb, q * 0.046 * s, 0.07 * s + eh * 0.45, 0.004, (fx ? 0.024 : 0.02) * s, eh * 0.8, -0.15, 0, -q * 0.22);
    }
  } else if (Q.head === 'bear') {
    m.sph(c, 0, 0, 0, 0.11, 0.095, 0.105);
    m.sph(Q.coat2, 0, 0.03, 0.04, 0.1, 0.08, 0.08);
    m.sphR(cb, 0, -0.03, -0.1, 0.055, 0.048, 0.06, 0.1, 0, 0);
    m.sph(k, 0, -0.012, -0.158, 0.026, 0.02, 0.016);
    eyes(0.05, 0.022, -0.085, 0.011);
    for (const q of [-1, 1]) { m.sph(c, q * 0.078, 0.082, 0.0, 0.034, 0.034, 0.02); m.sph(Q.coat2, q * 0.078, 0.082, -0.012, 0.02, 0.02, 0.01); }
  } else if (Q.head === 'cat') {
    m.sph(c, 0, 0, 0, 0.074, 0.066, 0.074);
    m.sph(cb, 0, -0.022, -0.06, 0.046, 0.032, 0.03);
    for (const q of [-1, 1]) m.sph(cb, q * 0.02, -0.03, -0.072, 0.024, 0.02, 0.016);
    m.sph(0x8a5a5a, 0, -0.008, -0.088, 0.012, 0.009, 0.008);
    eyes(0.034, 0.012, -0.058, 0.012);
    for (const q of [-1, 1]) { m.sph(c, q * 0.048, 0.058, 0.0, 0.026, 0.028, 0.012); m.sph(Q.spots, q * 0.048, 0.06, 0.008, 0.02, 0.022, 0.008); }
    for (let i = 0; i < 6; i++) m.sph(Q.spots, (i % 2 ? 1 : -1) * (0.02 + (i >> 1) * 0.018), 0.05 - (i >> 1) * 0.012, -0.02 + (i >> 1) * 0.02, 0.008, 0.008, 0.008);
  } else if (Q.head === 'deer') {
    m.sph(c, 0, 0, 0, 0.058, 0.062, 0.066);
    m.sphR(c, 0, -0.045, -0.085, 0.036, 0.04, 0.085, -0.55, 0, 0);
    m.sph(0x2a201c, 0, -0.085, -0.15, 0.024, 0.02, 0.018);
    m.sphR(Q.coat2, 0, -0.03, -0.06, 0.03, 0.03, 0.05, -0.55, 0, 0);
    eyes(0.04, 0.012, -0.04, 0.012);
    for (const q of [-1, 1]) { m.sphR(c, q * 0.07, 0.035, 0.02, 0.05, 0.022, 0.016, 0, 0, -q * 0.4); m.sphR(0xc8a8a0, q * 0.07, 0.035, 0.012, 0.038, 0.014, 0.006, 0, 0, -q * 0.4); }
    // the antlers: two beams sweeping up and back, four tines each, gold-white like old bone
    const h = Q.horn;
    for (const q of [-1, 1]) {
      const P = [[q * 0.03, 0.05, 0.0], [q * 0.07, 0.13, 0.02], [q * 0.1, 0.22, 0.05], [q * 0.11, 0.31, 0.03], [q * 0.1, 0.38, -0.01]];
      for (let i = 0; i + 1 < P.length; i++) m.beam(h, P[i], P[i + 1], 0.03 - i * 0.004);
      for (const [i, dx, dy, dz] of [[1, 0.0, 0.07, -0.06], [2, -0.02 * q, 0.08, -0.05], [3, 0.03 * q, 0.07, -0.03], [2, 0.05 * q, 0.06, 0.04]]) m.beam(h, P[i], [P[i][0] + dx * 1.3, P[i][1] + dy * 1.3, P[i][2] + dz * 1.3], 0.018);
    }
  } else {   // a foal: a short head with a white blaze, a soft brush of a mane
    m.sph(c, 0, 0, 0, 0.06, 0.068, 0.07);
    m.sphR(c, 0, -0.06, -0.085, 0.045, 0.05, 0.1, -0.65, 0, 0);
    m.sphR(0x5a3a2a, 0, -0.105, -0.15, 0.04, 0.034, 0.05, -0.65, 0, 0);
    m.box(Q.sock, 0, -0.02, -0.07, 0.022, 0.012, 0.09, -0.6, 0, 0);
    for (const q of [-1, 1]) m.sph(0x1a120e, q * 0.02, -0.13, -0.175, 0.008, 0.01, 0.006);
    eyes(0.05, 0.004, -0.04, 0.013);
    for (const q of [-1, 1]) m.cone(6, c, q * 0.032, 0.085, 0.015, 0.018, 0.06, -0.2, 0, -q * 0.25);
    for (let i = 0; i < 3; i++) m.box(Q.mane, 0, 0.06 - i * 0.012, -0.045 - i * 0.012, 0.03, 0.05, 0.018, -0.6, 0, (i - 1) * 0.3);
  }
}
function qTail(m, Q) {
  const c = Q.coat, t = Q.tail;
  const chain = (n, f) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), [x, y, z, r, col] = f(u, i); m.sph(col, x, y, z, r, r, r * 1.2); } };
  if (t === 'wolf') chain(7, (u, i) => [0, -0.04 - u * 0.12, 0.04 + u * 0.16, 0.035 + Math.sin(u * PI) * 0.02, i === 6 ? 0x2a2622 : i > 3 ? Q.coat2 : c]);
  else if (t === 'fox') chain(9, (u, i) => [0, -0.02 - u * 0.06 + u * u * 0.04, 0.04 + u * 0.24, 0.03 + Math.sin(Math.min(1, u * 1.25) * PI * 0.85) * 0.04, i >= 7 ? 0xf6f0e6 : c]);
  else if (t === 'cat') chain(11, (u, i) => [0, -0.02 - Math.sin(u * PI * 0.8) * 0.1 + u * u * 0.12, 0.04 + u * 0.32, 0.034 - u * 0.006, i % 3 === 1 ? Q.spots : c]);
  else if (t === 'deer') { m.sph(Q.belly, 0, -0.02, 0.0, 0.05, 0.05, 0.03); m.sphR(c, 0, 0.0, 0.03, 0.022, 0.04, 0.018, -0.4, 0, 0); m.sphR(0xffffff, 0, -0.02, 0.035, 0.02, 0.036, 0.014, -0.4, 0, 0); }
  else if (t === 'horse') for (let k = 0; k < 7; k++) m.box(k & 1 ? Q.mane : 0x4a3020, (k - 3) * 0.012, -0.08, 0.06 + Math.abs(k - 3) * 0.006, 0.024, 0.18, 0.024, 0.5, 0, (k - 3) * 0.06);
  else m.sph(c, 0, 0, 0.02, 0.03, 0.03, 0.03);
}
function qBuild(id) {
  const Q = QSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), L = Q.len, py = Q.py, rc = Q.rc, w = Q.w, R = { g, body, legs: [], kind: 'quad', q2: id, Q, h: py };
  const yb = py + rc * 0.35;
  body.add(qPart((m) => {
    m.sph(Q.coat, 0, yb + 0.01, -L * 0.42, w * 1.02, rc * 1.05, rc * 1.15);                 // the chest
    m.sph(Q.belly, 0, yb - rc * 0.35, -L * 0.42, w * 0.8, rc * 0.7, rc * 0.9);                // the pale brisket
    m.sph(Q.coat, 0, yb + rc * (Q.gait === 'gallop' ? 0 : 0.1), 0, w * 0.92, rc * (Q.gait === 'gallop' ? 0.92 : 0.8), L * 0.48);   // the barrel (tucked on the hunters)
    m.sph(Q.belly, 0, yb - rc * 0.38, -0.02, w * 0.72, rc * 0.48, L * 0.36);
    m.sph(Q.coat, 0, yb + 0.005, L * 0.4, w * 1.0, rc * 0.98, rc * 1.1);                    // the haunch
    m.sphR(Q.coat2, 0, yb + rc * 0.7, -0.02, w * 0.55, rc * 0.3, L * 0.55, 0, 0, 0);         // the darker saddle along the back
    if (Q.hump) m.sph(Q.coat2, 0, yb + rc * 0.75, -L * 0.36, w * 0.75, rc * 0.55, rc * 0.7);   // the bear's shoulder hump
    if (Q.head === 'wolf') m.sph(Q.belly, 0, yb + 0.02, -L * 0.55, w * 0.95, rc * 0.95, rc * 0.6);   // the wolf's pale throat ruff
    if (Q.spots) for (let i = 0; i < 26; i++) { const s = i & 1 ? 1 : -1, z = -L * 0.5 + hash(i * 7 + 3) * L, y = yb + (hash(i * 13 + 1) - 0.3) * rc * 1.2; m.sph(Q.spots, s * w * 0.95, y, z, 0.012, 0.016, 0.016); m.sph(Q.coat2, s * w * 0.97, y, z, 0.007, 0.009, 0.009); }
    if (Q.tail === 'deer') m.sph(0xffffff, 0, yb + 0.02, L * 0.52, w * 0.7, rc * 0.7, rc * 0.4);   // the white rump
  }));
  // the neck rises from the chest; its root is what turns and nods (R.head for petView)
  const nk = QJ(body, 0, yb + rc * 0.55, -L * 0.5 - rc * 0.2); R.head = nk;
  const dy = Math.sin(Q.nA), dz = -Math.cos(Q.nA);
  nk.add(qPart((m) => {
    for (let i = 0; i <= 4; i++) { const u = i / 4, r = lerp(w * 0.85, w * 0.6, u); m.sph(Q.coat, 0, dy * Q.nL * u, dz * Q.nL * u, r, r * 1.15, r * 1.05); }
    if (Q.mane) for (let i = 0; i < 7; i++) { const u = i / 6; m.box(Q.mane, 0, dy * Q.nL * u + w * 0.6, dz * Q.nL * u + 0.02, 0.022, 0.06, 0.03, Q.nA - 0.3, 0, 0); }
    if (Q.head === 'deer') for (let i = 0; i < 3; i++) m.sph(Q.belly, 0, dy * Q.nL * (0.2 + i * 0.3) - w * 0.4, dz * Q.nL * (0.2 + i * 0.3) - 0.02, w * 0.5, w * 0.5, w * 0.4);
  }));
  const hd = QJ(nk, 0, dy * Q.nL + 0.02, dz * Q.nL - 0.02); R.skull = hd;
  hd.add(qPart((m) => qHead(m, Q)));
  // legs: an upper limb at the shoulder / hip, a lower limb at the elbow / hock
  const a = py * 0.48, pawH = Q.paw ? 0.022 : 0.03, b = py - a - pawH;
  for (const [n, sx, sz, front] of [['lf', -1, -1, 1], ['rf', 1, -1, 1], ['lh', -1, 1, 0], ['rh', 1, 1, 0]]) {
    const up = QJ(body, sx * w * 0.62, py, sz * L * 0.42); up.userData.front = front;
    up.add(qPart((m) => {
      if (front) m.sph(Q.coat, 0, -a * 0.2, 0, w * 0.42, a * 0.55, w * 0.5).cyl(8, Q.coat, 0, -a * 0.65, 0, w * 0.24, a * 0.75);
      else m.sph(Q.coat, 0, -a * 0.28, 0.012, w * 0.5, a * 0.72, w * 0.62).cyl(8, Q.coat, 0, -a * 0.72, 0.015, w * 0.22, a * 0.6);
    }));
    const lo = QJ(up, 0, -a, front ? 0 : 0.015); up.userData.low = lo;
    lo.add(qPart((m) => {
      const lc = Q.sock && n !== 'rh' ? Q.sock : Q.leg;
      m.sph(Q.leg, 0, 0, 0, w * 0.2, w * 0.2, w * 0.2).cyl(8, Q.leg, 0, -b * 0.45, 0, w * (Q.gait === 'gallop' ? 0.13 : 0.17), b * 0.9);
      if (Q.paw) { m.sph(Q.foot, 0, -b - pawH * 0.4, -w * 0.08, w * 0.24, pawH * 1.1, w * 0.3); for (const q of [-1, 0, 1]) m.sph(Q.foot, q * w * 0.12, -b - pawH * 0.5, -w * 0.3, w * 0.07, pawH * 0.7, w * 0.08); }
      else { m.cyl(8, lc, 0, -b * 0.93, 0, w * 0.15, b * 0.14); m.cyl(8, Q.foot, 0, -b - pawH * 0.5, -0.004, w * 0.17, pawH); }
    }));
    R[n] = up; R.legs.push(up);
  }
  const tl = QJ(body, 0, yb + rc * 0.45, L * 0.5 + rc * 0.45); R.tail = tl;
  tl.add(qPart((m) => qTail(m, Q)));
  noCull(g);
  return R;
}
// the gait: horsePose's sweep and fold, with each kind's own footfall (a bound: the forelegs together, then the hind legs; the bear
// paces), the spine flexing on the bounders, and the tail and head riding it
const Q_OFF = { bound: { lf: 0.0, rf: 0.08, lh: 0.5, rh: 0.58 }, gallop: HS_OFF, lumber: { lf: 0.0, lh: 0.05, rf: 0.5, rh: 0.55 } };
function qPose(M, run, t, dt) {
  const Q = M.Q;
  if (run) {
    const f = Q.gait === 'lumber' ? 2.6 : Q.gait === 'gallop' ? 3.0 : 3.4;
    M.ph = ((M.ph || 0) + dt * f) % 1;
    const ph = M.ph, off = Q_OFF[Q.gait], k = Q.gait === 'lumber' ? 0.7 : 1;
    for (const n of ['lf', 'rf', 'lh', 'rh']) {
      const L = M[n], front = L.userData.front, u = ((ph + off[n]) % 1 + 1) % 1;
      let up, low;
      if (u < 0.42) { const v = u / 0.42; up = lerp(0.6, -0.6, v) * k; low = front ? 0.05 : -0.2; }
      else { const v = (u - 0.42) / 0.58, s = Math.sin(v * PI); up = lerp(-0.6, 0.6, smooth(v)) * k; low = front ? -1.4 * s : 1.0 * s - 0.2; }
      L.rotation.x = up; L.userData.low.rotation.x = low;
    }
    const w2 = Math.sin(ph * PI * 2);
    if (Q.gait === 'bound') { M.body.rotation.x = w2 * 0.1; M.body.position.y = Math.abs(Math.cos(ph * PI * 2)) * 0.05; }
    else if (Q.gait === 'lumber') { M.body.rotation.z = w2 * 0.06; M.body.rotation.x = 0; M.body.position.y = Math.abs(w2) * 0.02; }
    else { M.body.rotation.x = w2 * 0.05; M.body.position.y = Math.abs(w2) * 0.035; }
    M.head.rotation.x = -w2 * 0.1 + (Q.gait === 'gallop' ? -0.25 : 0.1);
    M.tail.rotation.x = Q.tail === 'cat' || Q.tail === 'fox' ? -0.25 + w2 * 0.12 : -0.5 + w2 * 0.15;
  } else {
    for (const n of ['lf', 'rf', 'lh', 'rh']) { M[n].rotation.x = 0; M[n].userData.low.rotation.x = 0; }
    M.body.rotation.set(0, 0, 0); M.body.position.y = Math.sin(t * 2.2) * 0.004;
    M.tail.rotation.x = Q.tail === 'cat' ? 0.1 : -0.15;
    if (M.skull) M.skull.rotation.z = Math.sin(t * 0.9) * 0.08;
  }
}
/* ---- birds ---- */
const BSP = {
  togrul: { body: 0x7a5434, back: 0x5a3a22, belly: 0xece0c6, bar: 0x8a5a34, wing: 0x5e3e24, tip: 0x2a1a12, beak: 0xe8b040, eye: 0x1a120c, cere: 0xe8c040, mous: 1 },
  kuzgun: { body: 0x201c26, back: 0x16121c, belly: 0x2a2632, wing: 0x18141e, tip: 0x0e0c12, beak: 0x1a1a1e, eye: 0x2a2a30, sheen: 0x4a3a6a, wedge: 1, thick: 1 },
  baykus: { body: 0x8a7458, back: 0x6e5a42, belly: 0xe2d4b6, bar: 0x6a5238, wing: 0x705a40, tip: 0x3e3226, beak: 0x3a3028, eye: 0xf0b030, owl: 1 },
  kugu: { body: 0xf4f0e8, back: 0xeae4da, belly: 0xffffff, wing: 0xeee8de, tip: 0xd6cec2, beak: 0xe0702a, eye: 0x14100e, neck: 1, knob: 0x1a1412 }
};
function bBuild(id, size) {
  const B = BSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, wings: [], kind: 'bird', b2: id };
  body.scale.setScalar(size || 1);
  body.add(qPart((m) => {
    m.sph(B.body, 0, 0, 0, 0.1, 0.095, 0.17).sph(B.belly, 0, -0.03, -0.03, 0.085, 0.075, 0.13);
    m.sphR(B.back, 0, 0.05, 0.02, 0.075, 0.03, 0.14, 0.1, 0, 0);
    if (B.bar) for (let i = 0; i < 5; i++) m.box(B.bar, 0, -0.07 + i * 0.012, -0.1 + i * 0.028, 0.1, 0.008, 0.01, 0.4, 0, 0);
    // the tail
    const tw = B.wedge ? 0.07 : 0.05;
    for (let i = 0; i < 5; i++) m.box(i === 2 ? B.tip : B.wing, (i - 2) * tw * 0.4, 0.01, 0.2 + (B.wedge ? 0.03 - Math.abs(i - 2) * 0.012 : 0), 0.035, 0.01, 0.16, 0.12, (i - 2) * 0.14, 0);
    // the head
    let hy = 0.07, hz = -0.15;
    if (B.neck) {   // the swan's S
      const P = [[0, 0.04, -0.12], [0, 0.12, -0.18], [0, 0.22, -0.17], [0, 0.31, -0.13], [0, 0.37, -0.16]];
      for (let i = 0; i + 1 < P.length; i++) m.beam(B.body, P[i], P[i + 1], 0.06 - i * 0.006);
      for (const p of P) m.sph(B.body, p[0], p[1], p[2], 0.034, 0.034, 0.034);
      hy = 0.39; hz = -0.19;
    }
    const hr = B.owl ? 0.085 : B.neck ? 0.045 : 0.065;
    m.sph(B.owl ? B.body : B.body, 0, hy, hz, hr, hr * (B.owl ? 0.95 : 0.92), hr);
    if (B.owl) {
      for (const q of [-1, 1]) { m.sph(B.belly, q * 0.036, hy - 0.005, hz - 0.05, 0.04, 0.045, 0.02); m.sph(0x14100e, q * 0.036, hy, hz - 0.068, 0.022, 0.022, 0.01); m.sph(B.eye, q * 0.036, hy, hz - 0.074, 0.017, 0.017, 0.008); m.sph(0x0a0806, q * 0.036, hy, hz - 0.08, 0.009, 0.009, 0.005); m.cone(6, B.back, q * 0.055, hy + 0.08, hz + 0.01, 0.018, 0.06, -0.2, 0, -q * 0.35); }
      m.cone(6, B.beak, 0, hy - 0.035, hz - 0.075, 0.012, 0.035, PI, 0, 0);
    } else {
      const bl = B.neck ? 0.075 : B.thick ? 0.07 : 0.05, br = B.thick ? 0.022 : B.neck ? 0.016 : 0.018;
      m.cone(8, B.beak, 0, hy - 0.01, hz - hr - bl * 0.42, br, bl, -PI / 2 - 0.25, 0, 0);
      if (B.knob) m.sph(B.knob, 0, hy + 0.005, hz - hr - 0.005, 0.016, 0.016, 0.014);
      if (B.cere) m.sph(B.cere, 0, hy - 0.002, hz - hr * 0.9, 0.02, 0.018, 0.014);
      for (const q of [-1, 1]) { m.sph(0x0a0806, q * hr * 0.7, hy + 0.012, hz - hr * 0.45, 0.012, 0.013, 0.01); m.sph(0xffffff, q * hr * 0.74, hy + 0.018, hz - hr * 0.55, 0.004, 0.004, 0.003); if (B.mous) m.box(0x2a1a12, q * hr * 0.75, hy - 0.025, hz - hr * 0.35, 0.01, 0.04, 0.014, 0.2, 0, 0); }
      if (B.sheen) m.sphR(B.sheen, 0, hy + 0.035, hz + 0.01, 0.04, 0.015, 0.05, 0, 0, 0);
    }
    // feet tucked under
    for (const q of [-1, 1]) m.box(B.owl ? B.belly : 0x3a3028, q * 0.035, -0.09, 0.03, 0.018, 0.03, 0.04);
  }));
  // wings: the arm (inner) and the hand (outer) with fingered primaries; the outer half folds on the downstroke
  for (const q of [-1, 1]) {
    const w = QJ(body, 0.08 * q, 0.04, -0.03);
    w.add(qPart((m) => {
      m.sphR(B.wing, 0.11 * q, 0, 0.01, 0.12, 0.02, 0.085, 0, 0, 0);
      for (let i = 0; i < 5; i++) m.box(i & 1 ? B.back : B.wing, (0.04 + i * 0.04) * q, -0.005, 0.07 + Math.sin(i / 4 * PI) * 0.01, 0.04, 0.01, 0.08, 0, 0, 0);   // the secondaries' trailing edge
      if (B.bar) for (let i = 0; i < 3; i++) m.box(B.bar, (0.06 + i * 0.05) * q, 0.012, 0.02, 0.02, 0.006, 0.09, 0, 0, 0);
    }));
    const o = QJ(w, 0.22 * q, 0, 0); w.userData.out = o;
    o.add(qPart((m) => {
      m.sphR(B.wing, 0.07 * q, 0, 0.0, 0.08, 0.016, 0.06, 0, 0, 0);
      for (let i = 0; i < 5; i++) m.box(i < 2 ? B.wing : B.tip, (0.1 + i * 0.012) * q, -0.004, -0.02 + i * 0.028, 0.13, 0.008, 0.024, 0, (0.15 - i * 0.12) * q, 0);
    }));
    M.wings.push(w);
  }
  noCull(g);
  return M;
}
/* ---- the Kut spirit: a small flame with two eyes ---- */
function wBuild(o) {
  const g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, orbit: [], kind: 'wisp' };
  body.add(qPart((m) => {
    m.gsph(o.c, 0, 0, 0, 0.12); m.gsph(o.c2, 0, -0.01, -0.02, 0.085);
    m.glow(G.cone8, o.c, 0, 0.13, 0.02, 0.07, 0.18, 0.08, 0.15, 0, 0);
    m.glow(G.cone8, o.c2, 0, 0.1, 0.0, 0.045, 0.12, 0.05, 0.1, 0, 0);
    for (const q of [-1, 1]) m.glow(G.cone8, o.c, q * 0.07, 0.07, 0.02, 0.035, 0.1, 0.04, 0.2, 0, -q * 0.6);
    for (const q of [-1, 1]) { m.sph(0x3a2410, q * 0.035, 0.01, -0.1, 0.016, 0.024, 0.01); m.sph(0xffffff, q * 0.031, 0.02, -0.107, 0.005, 0.006, 0.004); }
    m.sph(0x8a4a1a, 0, -0.035, -0.105, 0.012, 0.006, 0.006);
  }));
  for (let i = 0; i < 3; i++) { const e = qPart((m) => { m.gsph(o.c2, 0, 0, 0, 0.026); m.gsph(o.c, 0, 0, 0.03, 0.014); }); body.add(e); M.orbit.push(e); }
  noCull(g);
  return M;
}
// the builders the companion code calls (o is the PETS entry's m; which kind is found by the colours' owner)
function petOf(o) { return PETS.find((p) => p.m === o); }
function quadModel(o) { const p = petOf(o); return p && QSP[p.id] ? qBuild(p.id) : quadModel__v19b(o); }
function birdModel(o) { const p = petOf(o); return p && BSP[p.id] ? bBuild(p.id, o.size) : birdModel__v19b(o); }
function wispModel(o) { return wBuild(o); }
function petView(dt) {
  petView__v19b(dt);
  const M = PETV.M; if (!M || !M.g.visible) return;
  const run = STATE === 'run' || STATE === 'count';
  if (M.q2) qPose(M, run, PETV.t, Math.min(0.05, dt));
  else if (M.b2) for (let i = 0; i < 2; i++) { const w = M.wings[i], q = i ? 1 : -1; w.userData.out.rotation.z = -w.rotation.z * 0.6 + q * 0.05; }
}
/* ---- portraits for the YOLDAŞLAR cards: the model rendered once, kept as a small picture ---- */
const PTH = {};
let PTH_R = null;
function petThumb(p) {
  if (PTH[p.id] !== undefined) return PTH[p.id];
  PTH[p.id] = null;
  try {
    const S = 96;
    if (!PTH_R) {
      const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.01, 20), rt = new THREE.WebGLRenderTarget(S, S);
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x4a3a4a, 2.3)); const d = new THREE.DirectionalLight(0xffffff, 2.0); d.position.set(-1.5, 2.5, -2); sc.add(d);
      PTH_R = { sc, cam, rt, buf: new Uint8Array(S * S * 4) };
    }
    MB_LOD = false;
    let M;
    try { M = p.kind === 'quad' ? quadModel(p.m) : p.kind === 'bird' ? birdModel(p.m) : p.kind === 'wisp' ? wispModel(p.m) : humanModel(p); } finally { MB_LOD = true; }
    const { sc, cam, rt, buf } = PTH_R;
    sc.add(M.g); M.g.updateMatrixWorld(true);
    // the framing: the head and shoulders for a person, the whole animal turned three quarters
    M.g.rotation.y = p.kind === 'human' ? PI + 0.35 : 0.85;
    if (M.wings) { M.wings[0].rotation.z = -0.75; M.wings[1].rotation.z = 0.75; for (const w of M.wings) if (w.userData.out) w.userData.out.rotation.z = w.rotation.z * -0.35; }
    M.g.updateMatrixWorld(true);
    const box = new THREE.Box3(), bb = new THREE.Box3();
    M.g.traverseVisible((o) => { if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(bb); } });
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    if (p.kind === 'human') c.y = box.max.y - sz.y * 0.24;
    const r = p.kind === 'human' ? sz.y * 0.3 : Math.max(sz.x, sz.y, sz.z) * (p.kind === 'wisp' ? 0.95 : 0.52), dd = r / Math.tan(15 * PI / 180);
    cam.position.set(c.x - dd * 0.12, c.y + dd * 0.18, c.z - dd); cam.lookAt(c); cam.updateMatrixWorld(true);
    const keepT = renderer.getRenderTarget(), keepC = renderer.getClearColor(new THREE.Color()), keepA = renderer.getClearAlpha();
    renderer.setRenderTarget(rt); renderer.setClearColor(0xff00ff, 1); renderer.clear(); renderer.render(sc, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, S, S, buf);
    renderer.setRenderTarget(keepT); renderer.setClearColor(keepC, keepA);
    sc.remove(M.g);
    if (p.kind !== 'human') M.g.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
    // down to 32×32 (the game's pixel size), a dark outline around it
    const N = 32, f = S / N, [cv, gx] = makeCanvas(N, N), im = gx.createImageData(N, N), A = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let rr = 0, gg = 0, bb = 0, aa = 0;
      for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const k = ((S - 1 - (y * f + j)) * S + x * f + i) * 4, al = Math.abs(buf[k] - 255) + buf[k + 1] + Math.abs(buf[k + 2] - 255) > 90 ? 1 : 0; rr += buf[k] * al; gg += buf[k + 1] * al; bb += buf[k + 2] * al; aa += al; }
      const o = (y * N + x) * 4;
      if (aa / (f * f) > 0.35) { im.data[o] = rr / aa; im.data[o + 1] = gg / aa; im.data[o + 2] = bb / aa; im.data[o + 3] = 255; A[y * N + x] = 1; }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (A[y * N + x]) continue;
      if ((x > 0 && A[y * N + x - 1]) || (x < N - 1 && A[y * N + x + 1]) || (y > 0 && A[(y - 1) * N + x]) || (y < N - 1 && A[(y + 1) * N + x])) { const o = (y * N + x) * 4; im.data[o] = 0x1b; im.data[o + 1] = 0x14; im.data[o + 2] = 0x27; im.data[o + 3] = 255; }
    }
    gx.putImageData(im, 0, 0);
    PTH[p.id] = cv;
  } catch (e) { console.warn('petThumb', e); }
  return PTH[p.id];
}
function petIcon(p, x, y, sc) {
  const t = p && petThumb(p);
  if (!t) { petIcon__v19b(p, x, y, sc); return; }
  const s = Math.max(1, sc) * 16, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(t, Math.round(x), Math.round(y), s, s);
  ctx.imageSmoothingEnabled = sm;
}
/* ---- item icons: outlined, shaded pixel art ---- */
const ICO = {};
const hx = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
function icoShade(c, k) { const n = parseInt(c.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; } return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1); }
const ICO_METAL = ['#b0683a', '#b88a46', '#c8d0da', '#e8c050'];   // the trinkets' copper, bronze, silver, gold
function icoColor(it) {
  const Q = RAR[it.r];
  return { s: hx(Q.steel), d: hx(Q.steelD), t: hx(Q.trim), w: it.r === 3 ? '#e8dcc0' : '#8a5a32', W: it.r === 3 ? '#b8a888' : '#5e3a20', l: '#5a3418', L: '#9a6a3a', r: '#b8322a', y: '#c8242c', e: '#efe6d2', b: '#2a4a9a', B: '#5a9ad8', k: '#14121a',
    g: ['#d8d0c0', '#5ad0e8', '#b07aff', '#fff0a0'][it.r], c: it.r >= 2 ? '#7a2030' : it.r === 1 ? '#3a5a7a' : '#7a5a3a', m: ICO_METAL[it.r] };
}
const ICO_DRAW = {
  kilic(D) { D.line(5, 11, 12, 4, 's', 2); D.px(13, 3, 's'); D.px(14, 2, 's'); D.line(6, 10, 12, 4, 'h'); D.line(2, 9, 6, 13, 't'); D.line(2, 13, 4, 11, 'w'); D.px(1, 14, 't'); },
  hancer(D) { D.line(7, 9, 11, 5, 's', 2); D.px(12, 4, 's'); D.px(13, 3, 's'); D.line(4, 7, 8, 11, 't'); D.line(3, 12, 5, 10, 'w'); D.px(2, 13, 't'); D.px(6, 9, 'g'); },
  cift(D) { D.line(4, 11, 12, 3, 's'); D.line(5, 11, 12, 4, 'd'); D.line(11, 11, 3, 3, 's'); D.line(10, 11, 3, 4, 'd'); D.line(2, 10, 5, 13, 't'); D.line(10, 13, 13, 10, 't'); D.px(2, 13, 'w'); D.px(1, 14, 'w'); D.px(13, 13, 'w'); D.px(14, 14, 'w'); },
  topuz(D) { D.line(2, 14, 8, 8, 'w', 2); D.disc(10, 5, 3.6, 's'); for (const [x, y] of [[10, 1], [14, 5], [6, 5], [10, 9], [13, 2], [7, 2], [13, 8]]) D.px(x, y, 'd'); D.px(10, 5, 'g'); D.px(3, 13, 't'); },
  balta(D) { D.line(2, 14, 10, 4, 'w', 2); D.rect(9, 2, 4, 6, 's'); D.rect(13, 1, 1, 8, 's'); D.rect(12, 2, 1, 6, 'h'); D.rect(9, 4, 1, 2, 't'); D.px(14, 4, 's'); D.px(14, 5, 's'); },
  balyoz(D) { D.line(2, 14, 9, 7, 'w', 2); D.rect(6, 2, 8, 5, 's'); D.rect(8, 2, 1, 5, 't'); D.rect(11, 2, 1, 5, 't'); D.rect(6, 2, 8, 1, 'h'); },
  mizrak(D) { D.line(1, 14, 10, 5, 'w'); D.line(2, 14, 11, 5, 'W'); D.line(10, 5, 13, 2, 's', 2); D.px(14, 1, 's'); D.px(13, 1, 's'); D.rect(7, 7, 2, 3, 'r'); D.px(6, 9, 'r'); D.px(10, 6, 't'); },
  tirpan(D) { D.line(3, 14, 9, 3, 'w', 2); D.px(5, 10, 't'); D.px(6, 10, 't'); for (let i = 0; i < 9; i++) { const y = 2 + Math.round(i * i / 18); D.px(9 - i, y, 's'); D.px(9 - i, y + 1, i < 8 ? 'd' : 's'); } D.px(10, 2, 't'); },
  kamci(D) { D.line(2, 14, 4, 12, 'w', 2); D.px(5, 11, 't'); D.px(4, 11, 't'); let p = [5, 10]; for (let i = 1; i <= 9; i++) { const q = [5 + i, Math.round(10 - i * 0.85 + Math.sin(i / 1.6) * 1.8)]; D.line(p[0], p[1], q[0], q[1], 'l'); p = q; } D.px(14, 2, 'L'); },
  asa(D) { D.line(2, 14, 9, 6, 'w', 2); D.ring(11, 4, 3.2, 2.2, 't'); D.disc(11, 4, 1.4, 'g'); D.px(4, 12, 't'); D.px(5, 11, 't'); },
  yay(D) { for (let i = 0; i < 14; i++) D.px(10 - Math.round(Math.sin(i / 13 * PI) * 6), 1 + i, 'w'); for (let i = 1; i < 13; i++) D.px(11 - Math.round(Math.sin(i / 13 * PI) * 6), 1 + i, 'W'); D.line(11, 1, 11, 14, 'e'); D.line(2, 8, 12, 8, 'L'); D.px(1, 8, 's'); D.px(2, 7, 's'); D.px(2, 9, 's'); D.px(12, 7, 'r'); D.px(12, 9, 'r'); D.rect(4, 7, 1, 3, 't'); },
  arbalet(D) { D.rect(7, 5, 2, 9, 'w'); for (let x = 1; x <= 14; x++) D.px(x, 5 - Math.round(Math.sin((x - 1) / 13 * PI) * 2.5), 's'); D.line(1, 6, 14, 6, 'e'); D.line(8, 1, 8, 6, 'L'); D.px(8, 1, 's'); D.px(7, 2, 's'); D.px(9, 2, 's'); D.rect(9, 10, 2, 1, 't'); D.rect(7, 13, 2, 1, 't'); },
  sapan(D) { D.rect(7, 9, 2, 5, 'w'); D.line(7, 9, 4, 3, 'w', 2); D.line(8, 9, 11, 3, 'w', 2); D.line(4, 4, 7, 7, 'l'); D.line(11, 4, 8, 7, 'l'); D.rect(7, 7, 2, 2, 'L'); D.px(8, 6, 's'); D.rect(7, 13, 2, 1, 't'); },
  bumerang(D) { D.line(2, 12, 7, 4, 'w', 2); D.line(7, 4, 13, 11, 'w', 2); D.px(7, 3, 't'); D.px(8, 4, 't'); D.px(3, 11, 't'); D.px(12, 11, 't'); D.px(7, 5, 'g'); },
  migfer(D) { for (let y = 3; y <= 9; y++) for (let x = 3; x <= 13; x++) if (Math.hypot(x - 8, (y - 9) * 1.15) <= 5.6) D.px(x, y, 's'); D.line(8, 1, 8, 3, 't'); D.rect(2, 9, 13, 2, 't'); D.rect(3, 11, 3, 3, 'd'); D.rect(11, 11, 3, 3, 'd'); D.rect(8, 9, 1, 3, 's'); D.px(8, 6, 'g'); for (let x = 4; x <= 12; x += 2) D.px(x, 12, 'k'); },
  zirh(D) { D.rect(3, 3, 11, 3, 's'); D.rect(4, 5, 9, 9, 's'); D.rect(7, 3, 3, 2, ''); for (let j = 0; j < 4; j++) D.rect(4, 6 + j * 2, 9, 1, 'd'); D.rect(4, 11, 9, 1, 't'); D.px(8, 11, 'g'); D.rect(2, 3, 1, 4, 'd'); D.rect(14, 3, 1, 4, 'd'); },
  eldiven(D) { D.rect(5, 1, 6, 9, 's'); D.rect(5, 3, 6, 1, 'l'); D.rect(5, 6, 6, 1, 'l'); D.rect(4, 10, 8, 2, 't'); D.rect(5, 12, 5, 3, 'L'); D.rect(10, 12, 2, 2, 'L'); D.px(8, 8, 'g'); },
  bot(D) { D.rect(4, 2, 6, 9, 'L'); D.rect(4, 10, 9, 3, 'L'); D.px(13, 11, 'L'); D.rect(4, 13, 10, 1, 'k'); D.rect(4, 2, 6, 1, 't'); D.rect(4, 5, 6, 1, 'l'); D.rect(4, 8, 6, 1, 'l'); },
  pelerin(D) { for (let y = 3; y <= 14; y++) { const h = Math.round(3 + (y - 3) * 0.42); D.rect(8 - h, y, h * 2, 1, 'c'); } D.line(6, 7, 5, 14, 'C'); D.line(10, 7, 11, 14, 'C'); D.rect(4, 2, 8, 2, 't'); D.px(8, 3, 'g'); },
  tilsim(D) { D.line(4, 1, 7, 5, 'l'); D.line(12, 1, 9, 5, 'l'); D.disc(8, 9, 3.6, 't'); D.disc(8, 9, 2, 'g'); D.px(8, 13, 't'); D.px(8, 14, 't'); },
  ybag(D) { for (let x = 1; x <= 14; x++) { const y = 7 + Math.round(Math.sin(x / 1.6) * 1.4); D.px(x, y, x % 3 ? 'y' : 'e'); D.px(x, y + 1, x % 3 === 1 ? 'e' : 'y'); } D.disc(8, 8, 2.2, 't'); D.px(8, 8, 'g'); D.line(7, 10, 6, 14, 'y'); D.line(9, 10, 10, 14, 'y'); },
  ynazar(D) { D.disc(8, 8, 6.2, 'b'); D.disc(8, 8, 4.2, 'e'); D.disc(8, 8, 2.6, 'B'); D.disc(8, 8, 1.2, 'k'); D.px(7, 6, 'e'); D.px(8, 1, 'm'); },
  ycin(D) { D.line(8, 1, 8, 3, 'l'); for (let y = 4; y <= 11; y++) { const h = Math.round(1.5 + (y - 4) * 0.55); D.rect(8 - h, y, h * 2 + 1, 1, 'm'); } D.rect(2, 11, 13, 2, 'm'); D.rect(3, 12, 11, 1, 't'); D.px(8, 14, 'k'); D.px(8, 13, 'k'); }
};
function icoMake(it) {
  const key = it.fam + ':' + it.r;
  if (ICO[key] !== undefined) return ICO[key];
  const f = ICO_DRAW[it.fam]; if (!f) return (ICO[key] = null);
  const N = 16, G2 = [], col = icoColor(it);
  for (let y = 0; y < N; y++) G2.push(new Array(N).fill(''));
  const put = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && x <= N - 2 && y >= 1 && y <= N - 2) G2[y][x] = k; };
  const D = {
    px: put,
    rect(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, k); },
    line(x0, y0, x1, y1, k, wd) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; put(x, y, k); if (wd === 2) put(x + 1, y, k); } },
    disc(cx, cy, r, k) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r) put(x, y, k); },
    ring(cx, cy, r, r0, k) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r && d >= r0) put(x, y, k); } }
  };
  f(D);
  const [cv, g] = makeCanvas(N, N), at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? G2[y][x] : '');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = G2[y][x];
    if (!k) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) { g.fillStyle = '#1b1427'; g.fillRect(x, y, 1, 1); } continue; }
    let c = k === 'h' ? icoShade(col.s, 0.55) : k === 'C' ? icoShade(col.c, -0.35) : col[k] || '#ff00ff';
    if (k !== 'g' && k !== 'k') { if (!at(x - 1, y) || !at(x, y - 1)) c = icoShade(c, 0.28); else if (!at(x + 1, y) || !at(x, y + 1)) c = icoShade(c, -0.28); }
    g.fillStyle = c; g.fillRect(x, y, 1, 1);
  }
  if (it.r >= 2) { g.fillStyle = it.r === 3 ? '#fff6c8' : '#e0d0ff'; for (const [x, y] of [[13, 13], [14, 13], [13, 14], [12, 13], [13, 12]]) if (!G2[y][x]) g.fillRect(x, y, 1, 1); }
  return (ICO[key] = cv);
}
function itemIcon(it, x, y, sc) {
  const c = it && icoMake(it);
  if (!c) { itemIcon__v19b(it, x, y, sc); return; }
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(x), Math.round(y), 16 * (sc || 1), 16 * (sc || 1));
  ctx.imageSmoothingEnabled = sm;
}
