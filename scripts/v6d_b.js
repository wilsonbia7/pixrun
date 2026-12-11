/* ---------- v6-D tiles (25 m): road, ground, near deco and far LOD deco ---------- */
// ASSET SLOT (tile decoration, worlds 2 and 3): same return shape as buildTile
function v6hill(variant, amp, start, lift) { return (x, z) => { const ax = Math.abs(x), k = smooth(clamp((ax - start) / 26, 0, 1)); return k * (amp * Math.sin(x * 0.08 + variant) * Math.cos((z / TILE) * PI * 2 + x * 0.04) + amp * 0.7) - lift; }; }
// a dead swamp tree: flared foot, a cracked trunk, crooked bare limbs, grey-green moss hanging in strands
function deadTree(B, m, x, z, k, r) {
  m.cone(6, SW.dead2, x, 0.3 * k, z, 0.5 * k, 0.7 * k);
  for (let j = 0; j < 4; j++) { const a = j * 1.57 + r() * 0.6; m.beam(SW.dead2, [x + Math.cos(a) * 0.15 * k, 0.5 * k, z + Math.sin(a) * 0.15 * k], [x + Math.cos(a) * 0.75 * k, -0.02, z + Math.sin(a) * 0.75 * k], 0.09 * k); }
  B.tcyl(8, SW.dead, x, 1.7 * k, z, 0.24 * k, 3.4 * k);
  m.box(SW.dead2, x + 0.17 * k, 1.5 * k, z, 0.04 * k, 1.6 * k, 0.06 * k).box(SW.dead2, x - 0.1 * k, 2.3 * k, z + 0.14 * k, 0.05 * k, 1.0 * k, 0.04 * k);
  m.cone(5, SW.dead2, x, 3.55 * k, z, 0.12 * k, 0.5 * k);
  for (let j = 0; j < 4; j++) {
    const a = j * 1.75 + r() * 0.8, y = (1.8 + j * 0.42) * k, L = (1.0 + r() * 0.7) * k;
    const e = [x + Math.cos(a) * L, y + L * (0.35 + r() * 0.4), z + Math.sin(a) * L];
    B.beam(SW.dead2, [x, y, z], e, 0.09 * k);
    const e2 = [e[0] + Math.cos(a + 0.6) * L * 0.5, e[1] + L * 0.3, e[2] + Math.sin(a + 0.6) * L * 0.5];
    m.beam(SW.dead2, e, e2, 0.045 * k).beam(SW.dead2, e, [e[0] + Math.cos(a - 0.7) * L * 0.4, e[1] - 0.05, e[2] + Math.sin(a - 0.7) * L * 0.4], 0.035 * k);
    for (let s = 0; s < 4; s++) { const t = 0.35 + s * 0.2, px = x + (e[0] - x) * t, py = y + (e[1] - y) * t, pz = z + (e[2] - z) * t, l = (0.5 + r() * 0.9) * k; m.cyl(5, s & 1 ? 0x8a9a7a : 0x6e7e62, px, py - l / 2, pz, 0.025 * k, l); }
  }
}
function buildSwampTile(variant) {
  const r = mulberry32(1100 + variant * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(variant, 1.2, 9, 0.06), (x) => (Math.abs(x) < 8.4 ? 0.8 : 1));
  for (const s of [-1, 1]) {
    // the boardwalk's outer edge: a stringer, and short piling stubs standing in the water beside it every 6.25 m (no railing:
    // rope-post railings along the walks were removed at the player's request)
    segs(TILE, 5, (zc, l) => B.box(SW.plankD, s * 4.47, -0.02, zc, 0.22, 0.2, l + 0.01));
    for (let z = -3.125; z > -TILE; z -= 6.25) {
      const ln = (r() - 0.5) * 0.14, h = 0.3 + r() * 0.2;
      B.cyl(6, r() < 0.5 ? SW.plank2 : SW.dead2, s * 4.72, h / 2 - 0.05, z, 0.1, h, ln, 0, ln * 0.6);
      m.cyl(6, SW.plankD, s * 4.72, h - 0.04, z, 0.11, 0.04);
      if (r() < 0.4) m.sph(SW.moss, s * 4.72, h - 0.02, z, 0.11, 0.06, 0.11);
    }
    // black water channels beside the walk: glints, lily pads, duckweed, toxic bubbles, cypress knees, reeds and cattails
    segs(TILE, 12.5, (zc, l) => B.box(SW.water, s * 6.3, -0.035, zc, 3.7, 0.06, l + 0.02));
    m.box(SW.mud2, s * 8.2, -0.01, -TILE / 2, 0.36, 0.08, TILE);
    for (let z = -0.6; z > -TILE; z -= 0.9 + r() * 0.9) m.box(0x5e8a80, s * (4.9 + r() * 2.8), 0.0, z, 0.25 + r() * 0.6, 0.004, 0.03);
    for (let i = 0; i < 9; i++) { const x = s * (4.9 + r() * 3.0), z = -r() * TILE, rr = 0.16 + r() * 0.16; m.cyl(12, r() < 0.5 ? SW.lily : SW.lily2, x, 0.0, z, rr, 0.012); if (r() < 0.35) m.sph(r() < 0.5 ? 0xf0c8dc : 0xfff0d0, x, 0.05, z, 0.06, 0.05, 0.06).sph(0xffd060, x, 0.085, z, 0.025, 0.02, 0.025); }
    for (let i = 0; i < 6; i++) m.sph(i & 1 ? SW.slime : 0x5a8a3a, s * (5 + r() * 2.8), -0.005, -r() * TILE, 0.3 + r() * 0.5, 0.012, 0.2 + r() * 0.4);
    for (let i = 0; i < 5; i++) { const x = s * (5 + r() * 2.8), z = -r() * TILE; m.gsph(SW.toxic, x, 0.03, z, 0.03 + r() * 0.05); if (i & 1) m.gsph(SW.toxic, x + 0.12, 0.02, z + 0.08, 0.025); }
    for (let i = 0; i < 7; i++) m.cone(6, SW.dead2, s * (5.2 + r() * 2.8), 0.1, -r() * TILE, 0.07 + r() * 0.05, 0.28 + r() * 0.3);
    for (let i = 0; i < 9; i++) {
      const x = s * (r() < 0.6 ? 4.75 + r() * 0.5 : 7.4 + r() * 0.9), z = -r() * TILE;
      for (let j = 0; j < 7; j++) { const h = 0.55 + r() * 0.75, px = x + (r() - 0.5) * 0.35, pz = z + (r() - 0.5) * 0.35, tx = (r() - 0.5) * 0.3, tz = (r() - 0.5) * 0.3; m.cyl(5, j & 1 ? SW.reed : SW.reed2, px, h / 2, pz, 0.012, h, tx, 0, tz); if (j % 3 === 0) m.sph(SW.cattail, px - tz * h * 0.45, h * 0.93, pz + tx * h * 0.45, 0.035, 0.1, 0.035); }
      mf.cyl(5, SW.reed2, x, 0.45, z, 0.15, 0.9);
    }
    // the bank: dead trees, toxic toadstools, mossy logs with shelf fungus, rocks, sedge, a dark tangle of shrubs further out
    for (let i = 0; i < 3; i++) deadTree(B, m, s * (9 + r() * 9), -r() * TILE, 0.75 + r() * 0.6, r);
    for (let i = 0; i < 7; i++) { const x = s * (8.6 + r() * 8), z = -r() * TILE, sc = 0.45 + r() * 0.55, cap = [SW.violet, 0xb83a5a, 0x7a9a3a, SW.violet2][i & 3], gl = i & 1 ? SW.toxic : 0xd0a0ff; mushroom(m, x, 0, z, sc, cap, gl); if (i < 3) mushroom(mf, x, 0, z, sc, cap, gl, true); }
    for (let i = 0; i < 3; i++) {
      const x = s * (8.8 + r() * 6), z = -r() * TILE, l = 1.8 + r() * 2.2, a = r() * PI;
      B.cyl(12, SW.dead2, x, 0.24, z, 0.24, l, PI / 2, a, 0);
      m.cyl(12, 0x8a7a5a, x + Math.sin(a) * l / 2, 0.24, z + Math.cos(a) * l / 2, 0.21, 0.03, PI / 2, a, 0).sph(SW.moss, x, 0.45, z, 0.32, 0.08, l * 0.3);
      for (let k = 0; k < 3; k++) { const t = (k - 1) * 0.3; m.cyl(8, k & 1 ? 0xd0b878 : 0xb89a5a, x + Math.sin(a) * l * t + Math.cos(a) * 0.24, 0.32, z + Math.cos(a) * l * t - Math.sin(a) * 0.24, 0.12, 0.03); }
      if (i === 0) m.gsph(SW.toxic, x, 0.5, z, 0.04);
    }
    for (let i = 0; i < 8; i++) m.rock(1150 + variant * 40 + i + (s > 0 ? 20 : 0), i & 1 ? SW.dead : SW.dead2, s * (8.5 + r() * 8), -0.02, -r() * TILE, 0.18 + r() * 0.3, 0.12 + r() * 0.2, 0.18 + r() * 0.3, false, 0.45, SW.moss);
    for (let i = 0; i < 18; i++) { const x = s * (8.4 + r() * 9), z = -r() * TILE; for (let k = 0; k < 3; k++) m.cone(5, [SW.moss, SW.moss2, SW.reed2][k], x + (r() - 0.5) * 0.4, 0.18, z + (r() - 0.5) * 0.4, 0.05, 0.36 + r() * 0.3, (r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6); }
    for (let i = 0; i < 5; i++) { const x = s * (11 + r() * 12), z = -r() * TILE, k = 0.8 + r() * 0.8, c = [0x2a3a28, 0x34442c, 0x263224, 0x3a4630][i & 3]; for (let j = 0; j < 5; j++) B.ico(shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.5 * k, (0.5 + r() * 0.5) * k, z + (r() - 0.5) * 1.5 * k, (0.5 + r() * 0.3) * k, (0.4 + r() * 0.25) * k, (0.5 + r() * 0.3) * k); }
  }
  // pilings between the walks every 6.25 m (flat, under any hitbox)
  for (const lx of [-1.3, 1.3]) for (let z = -3.125; z > -TILE; z -= 6.25) m.cyl(8, SW.plankD, lx, 0.02, z, 0.09, 0.05).cyl(8, SW.plank2, lx, 0.05, z, 0.065, 0.02);
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}
// a gear standing on edge, half sunk: yaw a, tilt t; teeth and spokes follow the disc plane
function gearUp(B, m, x, y, z, R, a, t, c, c2) {
  B.cyl(16, c, x, y, z, R, 0.16, t, a, PI / 2);
  m.cyl(12, c2, x, y, z, R * 0.24, 0.3, t, a, PI / 2).cyl(12, c, x, y, z, R * 0.72, 0.18, t, a, PI / 2);
  const dir = (b) => [-Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)];
  for (let k = 0; k < 18; k++) { const b = k / 18 * PI * 2, d = dir(b), py = y + d[1] * (R + 0.07); if (py < -0.05) continue; m.box(c2, x + d[0] * (R + 0.07), py, z + d[2] * (R + 0.07), 0.16, 0.2, 0.17, 0, a + PI / 2, b); }
  for (let k = 0; k < 4; k++) { const b = k * PI / 4, d = dir(b); m.box(c2, x, y, z, R * 1.42, 0.1, 0.12, 0, a + PI / 2, b); void d; }
}
function buildClockTile(variant) {
  const r = mulberry32(1400 + variant * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(variant, 1.6, 9, 0.03), (x) => (Math.abs(x) < 5.6 ? 0.86 : 1));
  for (const s of [-1, 1]) {
    // kerb: dressed stones in 2.5 m pieces, a brass strip along the inside, a capped bollard every 6.25 m
    segs(TILE, 2.5, (zc, l, i) => { B.box(i % 5 === 0 ? CK.st : CK.st2, s * 4.52, 0.1, zc, 0.32, 0.2, l - 0.05, 0, 0, 0, 0.05); m.box(CK.st3, s * 4.52, 0.12, zc - l / 2, 0.34, 0.14, 0.05); });
    m.box(CK.brass2, s * 4.38, 0.15, -TILE / 2, 0.05, 0.1, TILE);
    for (let z = -3.125; z > -TILE; z -= 6.25) { B.box(CK.st, s * 4.56, 0.36, z, 0.34, 0.72, 0.34, 0, 0, 0, 0.05); m.box(CK.st2, s * 4.56, 0.74, z, 0.42, 0.06, 0.42).cyl(8, CK.brass, s * 4.56, 0.8, z, 0.12, 0.08).sph(CK.brass2, s * 4.56, 0.88, z, 0.07, 0.06, 0.07); }
    // a low ruined wall: courses of blocks, broken into gaps here and there, ivy, rubble at its foot
    for (let z = -0.5; z > -TILE; z -= 0.92) {
      const n = Math.abs(Math.sin(z * 0.37 + variant * 1.3 + s * 2.1)), h = 0.35 + 1.15 * n * n;
      if (hash((variant * 97 + Math.round(z * 3) + (s > 0 ? 500 : 0)) | 0) < 0.14) { m.rock(1460 + Math.round(-z) + (s > 0 ? 40 : 0), CK.st2, s * 5.4, -0.02, z, 0.36, 0.2, 0.4); continue; }
      const c = hash(Math.round(z * 7) + s * 13) < 0.3 ? CK.sand2 : CK.st2;
      B.box(c, s * 5.4, h / 2, z, 0.5, h, 0.88, 0, 0, 0, 0.05);
      m.box(shade(c, 0.86), s * 5.4, h + 0.04, z, 0.56, 0.08, 0.9).box(CK.st3, s * 5.4, h * 0.5, z, 0.52, 0.03, 0.89);
      if (h > 0.9) m.box(CK.st3, s * 5.4, h * 0.25, z + 0.2, 0.52, 0.03, 0.3);
      if (r() < 0.3) m.sph(r() < 0.5 ? CK.ivy : CK.ivy2, s * 5.13, h * 0.6, z, 0.08, h * 0.45, 0.42);
      if (r() < 0.25) m.rock(1500 + Math.round(-z * 3) + (s > 0 ? 90 : 0), CK.st, s * 5.0, 0.0, z + 0.3, 0.16, 0.1, 0.16);
    }
    // columns, some snapped off, with fallen drums beside them
    for (let i = 0; i < 3; i++) {
      const x = s * (7 + r() * 6), z = -r() * TILE, broken = r() < 0.5, H = broken ? 1.0 + r() * 1.6 : 4.2 + r() * 1.2;
      B.box(CK.st2, x, 0.2, z, 0.95, 0.4, 0.95, 0, 0, 0, 0.04); m.box(CK.st, x, 0.44, z, 0.8, 0.1, 0.8);
      B.cyl(12, CK.st, x, 0.48 + H / 2, z, 0.32, H);
      for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; m.box(CK.st2, x + Math.cos(a) * 0.31, 0.48 + H / 2, z + Math.sin(a) * 0.31, 0.05, H * 0.96, 0.05, 0, -a, 0); }
      if (broken) { m.rock(1520 + variant * 10 + i + (s > 0 ? 5 : 0), CK.st, x, 0.42 + H, z, 0.34, 0.22, 0.34); B.cyl(12, CK.st, x + s * 1.1, 0.32, z + 0.6, 0.32, 0.8, PI / 2, r() * PI, 0); m.rock(1540 + i + (s > 0 ? 5 : 0), CK.st2, x - s * 0.7, 0, z - 0.5, 0.3, 0.2, 0.3); }
      else { B.box(CK.st2, x, 0.56 + H, z, 0.8, 0.2, 0.8).box(CK.st, x, 0.73 + H, z, 0.98, 0.16, 0.98); m.box(CK.sand2, x, 0.86 + H, z, 0.7, 0.1, 0.7); }
      if (r() < 0.5) m.sph(CK.ivy, x + 0.28, 0.6 + H * 0.3, z, 0.06, H * 0.35, 0.16);
    }
    // half-buried gears and a fallen clock face in the grass
    for (let i = 0; i < 2; i++) { const R = 0.8 + r() * 1.0; gearUp(B, m, s * (8.5 + r() * 8), R * 0.5, -r() * TILE, R, r() * PI, (r() - 0.5) * 0.3, i & 1 ? CK.bronze : CK.brass2, i & 1 ? CK.brass2 : CK.bronze); }
    if ((variant + (s > 0 ? 1 : 0)) & 1) {
      const x = s * (9 + r() * 5), z = -4 - r() * (TILE - 8), a = r() * PI;
      B.cyl(24, CK.face2, x, 0.08, z, 1.25, 0.16); m.geo(G.ring, CK.brass2, x, 0.16, z, 1.26, 1.26, 1.4, PI / 2, 0, 0).cyl(24, CK.face, x, 0.17, z, 1.05, 0.02);
      for (let k = 0; k < 12; k++) { const b = k / 12 * PI * 2; m.box(CK.iron, x + Math.cos(b) * 0.92, 0.185, z + Math.sin(b) * 0.92, k % 3 ? 0.04 : 0.07, 0.01, 0.16, 0, -b + PI / 2, 0); }
      m.box(CK.iron, x + Math.cos(a) * 0.3, 0.2, z + Math.sin(a) * 0.3, 0.07, 0.015, 0.6, 0, -a + PI / 2, 0).box(CK.iron, x + Math.cos(a + 2) * 0.42, 0.21, z + Math.sin(a + 2) * 0.42, 0.05, 0.015, 0.84, 0, -a - 2 + PI / 2, 0).cyl(8, CK.brass, x, 0.22, z, 0.07, 0.03);
    }
    // an iron railing with spear tips on some tiles
    if ((variant >> 1) & 1) { const x = s * (6.6 + r()), z0 = -2 - r() * 10; for (let k = 0; k < 9; k++) { const z = z0 - k * 0.4; if (k === 6) continue; B.box(CK.iron, x, 0.55, z, 0.04, 1.1, 0.04); m.cone(5, CK.iron2, x, 1.15, z, 0.035, 0.1); } m.box(CK.iron, x, 0.95, z0 - 1.2, 0.03, 0.04, 2.5).box(CK.iron, x, 0.25, z0 - 1.6, 0.03, 0.04, 3.3); }
    for (let i = 0; i < 12; i++) m.rock(1560 + variant * 40 + i + (s > 0 ? 20 : 0), i & 1 ? CK.st : CK.st3, s * (6 + r() * 10), -0.02, -r() * TILE, 0.1 + r() * 0.22, 0.07 + r() * 0.14, 0.1 + r() * 0.22);
    for (let i = 0; i < 16; i++) { const x = s * (5.9 + r() * 10), z = -r() * TILE; for (let k = 0; k < 3; k++) m.cone(5, [CK.ivy, CK.ivy2, 0x6a7a44][k], x + (r() - 0.5) * 0.35, 0.16, z + (r() - 0.5) * 0.35, 0.045, 0.32 + r() * 0.25, (r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6); }
    for (let i = 0; i < 4; i++) { const x = s * (12 + r() * 12), z = -r() * TILE, k = 0.8 + r() * 0.7, c = [0x3a4a36, 0x44543c, 0x34402e, 0x4a4a3a][i & 3]; for (let j = 0; j < 4; j++) B.ico(shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.4 * k, (0.5 + r() * 0.5) * k, z + (r() - 0.5) * 1.4 * k, (0.5 + r() * 0.3) * k, (0.4 + r() * 0.25) * k, (0.5 + r() * 0.3) * k); }
  }
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}
function buildTile(th, variant) { return th === 1 ? buildSwampTile(variant) : th === 2 ? buildClockTile(variant) : buildTile__v5(th, variant); }
