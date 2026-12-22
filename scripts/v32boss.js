/* ===== V32 · the bosses' weapons, sculpted: what swings, falls and rolls across the road is a real thing now (feathers,
   hair, clawed arms, linked chains, crystals, curling waves), inside the same hit boxes as before.
   ASSET SLOT: the same cache keys (kk:wingsweep, kk:bell, ab:hairsweep, ab:reachsweep, …) ===== */
// a flat tapered blade from a to b (a feather, a rag, a tongue of flame); wid = the direction of its width
function blade32(m, c, a, b, w, wid, glow, sag) {
  const mid = [a[0] * 0.55 + b[0] * 0.45, a[1] * 0.55 + b[1] * 0.45 + (sag || 0), a[2] * 0.55 + b[2] * 0.45];
  m.tube(c, [a, mid, b], [w * 0.35, w, w * 0.72, 0.004], { seg: 6, sub: 3, flatK: 0.17, n: wid || [1, 0, 0], glow: !!glow, grain: 0.1 });
}
function kkWingSweep() {   // the near wing across the road: a golden-banded arm of bone and three layers of long feathers
  const m = new MB(), Y = 1.86;
  m.tube(KK.f2, [[0, 2.78, 0.1], [1.0, 2.3, 0.2], [1.9, Y, 0.14], [5.0, Y + 0.1, 0.16], [8.2, Y - 0.02, 0.06]], [0.3, 0.22, 0.2, 0.15, 0.06], { seg: 12 });
  m.tube(KK.gold2, [[1.9, Y + 0.17, 0.2], [5.0, Y + 0.24, 0.22], [8.0, Y + 0.08, 0.1]], [0.04, 0.035, 0.012], { seg: 6, spec: 0.7 });
  for (let k = 0; k < 30; k++) { const x = 0.9 + k * 0.25, j = hash(k + 11);   // long flight feathers
    const L = 0.6 + 0.08 * j, y = Y - 0.02 - (x < 2 ? (x - 2) * 0.38 : 0);
    blade32(m, k & 1 ? KK.f2 : KK.f, [x, y, -0.04], [x + 0.3 + j * 0.1, y - L + 0.02, -0.34 - j * 0.14], 0.19, [1, 0.25, 0]);
    blade32(m, k % 3 ? KK.gold2 : KK.gold, [x + 0.22, y - L * 0.8, -0.27 - j * 0.1], [x + 0.35 + j * 0.1, y - L - 0.02, -0.38 - j * 0.14], 0.095, [1, 0.25, 0]); }
  for (let k = 0; k < 34; k++) { const x = 0.8 + k * 0.215, y = Y + 0.09 - (x < 2 ? (x - 2) * 0.38 : 0);   // coverts
    blade32(m, k & 1 ? KK.sheen : KK.f3, [x, y, 0.1], [x + 0.2, y - 0.36 - 0.07 * hash(k + 31), -0.1], 0.13, [1, 0.3, 0]); }
  for (let k = 0; k < 38; k++) { const x = 0.7 + k * 0.19, y = Y + 0.17 - (x < 2 ? (x - 2) * 0.38 : 0);
    blade32(m, k % 4 === 1 ? KK.gold : KK.belly, [x, y, 0.24], [x + 0.11, y - 0.2 - 0.06 * hash(k + 51), 0.14], 0.09, [1, 0.3, 0]); }
  for (let k = 0; k < 8; k++) blade32(m, k & 1 ? KK.f : KK.f2, [8.0 - k * 0.1, Y - 0.02 - k * 0.02, 0.06], [10.7 - k * 0.27, Y + 0.06 - k * 0.075, -0.08 - k * 0.05], 0.13, [0, 1, 0.3]);   // the fingers of the wing tip
  return m.done();
}
function kkBellMB(m) {   // a bronze tower bell, mouth down: a flared lip, moulded bands, a ring of letters, a yoke with its ring
  m.loft(CK.bronze, [[0.02, 0.55], [0.09, 0.57], [0.17, 0.49], [0.34, 0.41], [0.62, 0.37], [0.78, 0.31], [0.88, 0.17], [0.91, 0.08]], { seg: 32, sub: 5, spec: 0.7, grain: 0.22 });
  for (const [y, r, c] of [[0.09, 0.575, CK.brass2], [0.2, 0.48, CK.brass], [0.6, 0.38, CK.brass], [0.67, 0.366, CK.brass2]]) m.loft(c, [[y - 0.022, r * 0.985], [y, r + 0.012], [y + 0.022, r * 0.975]], { seg: 32, sub: 2, open: true, spec: 0.85 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    m.box(CK.brass, ca * 0.392, 0.51, sa * 0.392, 0.014, 0.085, 0.045, 0, -a, 0).box(CK.brass, ca * 0.396, 0.51 + (k % 3 - 1) * 0.028, sa * 0.396, 0.016, 0.016, 0.09, 0, -a, 0);
    m.sph(CK.brass2, ca * 0.45, 0.265, sa * 0.45, 0.03, 0.03, 0.03, true); }
  m.tube(CK.iron2, [[-0.11, 0.9, 0], [-0.12, 1.04, 0], [0, 1.11, 0], [0.12, 1.04, 0], [0.11, 0.9, 0]], 0.038, { seg: 10, spec: 0.5 });
  m.cyl(12, CK.iron2, 0, 0.93, 0, 0.14, 0.05);
  for (const [x, y, z, s] of [[0.37, 0.43, 0.14, 0.1], [-0.3, 0.56, 0.24, 0.08], [0.1, 0.3, -0.42, 0.12]]) m.blob(CK.verd, x, y, z, s * 0.5, s, s * 0.5, { det: 2, amp: 0.4, seed: s * 90 });
  m.tube(0x2a1a10, [[0.3, 0.55, 0.26], [0.36, 0.4, 0.29], [0.33, 0.3, 0.35], [0.4, 0.17, 0.36]], 0.011, { seg: 5 });   // the old crack
  m.cyl(8, CK.iron, 0, 0.22, 0, 0.025, 0.3).sph(CK.iron, 0, 0.07, 0, 0.11, 0.11, 0.11, true);
}
function abHair() {   // a long hank of hair along +x, whipping across at ankle height
  const m = new MB(), C3 = [AB.hair, AB.hair2, AB.hair3];
  for (let k = 0; k < 26; k++) {
    const y = 0.22 + hash(k + 20) * 0.5, z = (hash(k + 21) - 0.5) * 0.62, ph = hash(k + 22) * PI * 2, L = 9.6 + hash(k + 23) * 2.2, pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([0.2 + u * L, lerp(0.45, y + Math.sin(u * 9 + ph) * 0.13 * (0.3 + u), Math.min(1, u * 3)), lerp(0, z + Math.cos(u * 8 + ph) * 0.11, Math.min(1, u * 2.4))]); }
    m.tube(C3[k % 3], pts, [0.085, 0.052, 0.034, 0.004], { seg: 5, sub: 3, grain: 0.3 });
  }
  m.blob(AB.hair2, 0.25, 0.45, 0, 0.48, 0.34, 0.42, { det: 3, amp: 0.25, freq: 3 });
  for (let k = 0; k < 6; k++) { const x = 2.4 + k * 1.5; m.tube(AB.cord, [[x, 0.62, -0.2], [x + 0.1, 0.45, 0.36], [x + 0.2, 0.24, -0.1], [x + 0.14, 0.6, -0.24]], 0.02, { seg: 5 }); }
  return m.done();
}
function abReach() {   // both arms along +x at head height: torn sleeves, knotted elbows, long hooked fingers
  const m = new MB();
  for (const [z, y] of [[-0.3, 1.4], [0.3, 1.46]]) {
    m.tube(AB.robe2, [[0, y + 0.04, z], [1.2, y, z], [2.6, y - 0.02, z]], [0.25, 0.2, 0.14], { seg: 10, ridge: { a: 0.16, n: 7 } });
    m.tube(AB.skin, [[2.4, y, z], [3.9, y + 0.05, z], [5.4, y - 0.04, z], [7.2, y + 0.04, z], [9.0, y, z]], [0.11, 0.08, 0.115, 0.07, 0.085], { seg: 8 });
    m.blob(AB.skinD, 5.4, y - 0.04, z, 0.17, 0.14, 0.14, { det: 2, amp: 0.3 });
    for (let k = 0; k < 16; k++) blade32(m, k & 1 ? AB.robe3 : AB.robe, [1.0 + k * 0.33, y - 0.08, z + (hash(k + 90) - 0.5) * 0.2], [1.2 + k * 0.36, y - 0.3 - hash(k + 91) * 0.1, z + (hash(k + 92) - 0.5) * 0.26], 0.14, [1, 0, 0.25]);
    m.blob(AB.skin, 9.1, y, z, 0.24, 0.1, 0.17, { det: 2, amp: 0.15 });
    for (let k = 0; k < 4; k++) { const dz = -0.14 + k * 0.093, up = (k - 1.5) * 0.02;
      m.tube(AB.skinD, [[9.18, y + up, z + dz * 0.6], [9.55, y + 0.08 + up, z + dz], [9.86, y + up, z + dz * 1.15]], [0.04, 0.034, 0.022], { seg: 6 });
      m.horn(AB.claw, [[9.84, y + up, z + dz * 1.15], [10.04, y - 0.05 + up, z + dz * 1.2], [10.08, y - 0.2 + up, z + dz * 1.2]], 0.026); }
    m.tube(AB.skinD, [[9.05, y - 0.05, z], [9.3, y - 0.2, z + 0.14], [9.58, y - 0.2, z + 0.16]], [0.045, 0.03, 0.02], { seg: 6 });
  }
  return m.done();
}
function buildTgTree() {   // a torn-up pine along +x from its root ball: ridged bark, snapped limbs, roots full of earth
  const m = new MB(), y = 0.44, bark = (t, a) => mixC(0x4a3a2c, 0x6a5640, clamp(Math.sin(a * 13 + t * 9) * 0.9 + 0.35, 0, 1));
  m.tube(bark, [[0.1, y, 0], [2.6, y + 0.03, 0.05], [5.4, y - 0.02, -0.04], [8.0, y + 0.02, 0.02], [TGT_L, y, 0]], [0.5, 0.4, 0.34, 0.28, 0.2], { seg: 18, ridge: { a: 0.09, n: 14 }, grain: 0.35 });
  m.cylX(12, 0xb89a68, TGT_L + 0.02, y, 0, 0.17, 0.06);
  for (let k = 0; k < 9; k++) { const x = 1.4 + k * 1.05, a = k * 2.4; const cz = Math.cos(a), sy = 0.12 + Math.abs(Math.sin(a)) * 0.3;
    m.horn(0x574634, [[x, y + 0.14, cz * 0.22], [x + 0.2, y + sy + 0.14, cz * 0.5], [x + 0.46, y + sy + 0.2, cz * 0.72]], 0.085, { spec: 0 }); }
  m.blob(0x3e3024, 0, y + 0.3, 0, 0.88, 0.82, 0.78, { det: 4, amp: 0.3, freq: 2.8 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    m.tube(k & 1 ? 0x5a4632 : 0x473626, [[-0.3, y + 0.3 + sa * 0.45, ca * 0.45], [-0.6 - hash(k) * 0.3, y + 0.3 + sa * 0.9, ca * 0.8], [-0.5 - hash(k + 3) * 0.6, y + 0.3 + sa * 1.2, ca * 1.05 + 0.2 * sa]], [0.11, 0.055, 0.008], { seg: 6 }); }
  for (let k = 0; k < 8; k++) m.blob(0x6a5238, -0.55 + hash(k + 90) * 0.6, y - 0.2 + hash(k + 91) * 0.9, -0.55 + hash(k + 92) * 1.1, 0.2, 0.17, 0.2, { det: 1, amp: 0.3, flat: true, seed: k });
  for (let k = 0; k < 7; k++) m.blob(C.moss, 1.8 + k * 1.3, y + 0.36 - k * 0.022, -0.12 + hash(k + 95) * 0.24, 0.42, 0.09, 0.2, { det: 2, amp: 0.45, seed: k * 3 });
  return m.done();
}
// a hex crystal from base p, leaning by (rx, rz)
function crystal32(m, c, x, y, z, r, h, rx, rz, ry) { m.loft(c, [[0, r * 0.8], [h * 0.68, r], [h, 0.004]], { seg: 6, sub: 1, flat: true, spec: 0.85, rot: [rx, ry || 0, rz], pos: [x, y, z], grain: 0.3 }); }
// a chain along -x from the pivot: n oval links, every other one turned
function chain32(m, n, step, c1, c2, glowC) {
  for (let i = 0; i < n; i++) { const x = -0.2 - i * step, w = step * 0.84, h = 0.13, pts = [];
    for (let k = 0; k <= 8; k++) { const a = k / 8 * PI * 2, u = Math.cos(a) * w, v = Math.sin(a) * h; pts.push(i & 1 ? [x + u, v, 0] : [x + u, 0, v]); }
    m.tube(i & 1 ? c2 : c1, pts, 0.036, { seg: 6, sub: 2, spec: 0.6 });
    if (glowC && i % 4 === 2) m.gsph(glowC, x, 0, 0, 0.07); }
}
// a hooked, barbed head at the far end of a chain
function hook32(m, x, c, glowC) { m.blob(c, x, 0, 0, 0.34, 0.34, 0.34, { det: 2, amp: 0.1, flat: true, spec: 0.6 }); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; m.horn(c, [[x, Math.sin(a) * 0.25, Math.cos(a) * 0.25], [x - 0.12, Math.sin(a) * 0.52, Math.cos(a) * 0.52], [x - 0.3, Math.sin(a) * 0.6, Math.cos(a) * 0.6]], 0.085); } if (glowC) m.gsph(glowC, x - 0.34, 0, 0, 0.11); }
function elcChainMB() { const m = new MB(); chain32(m, 44, 0.24, ERK.iron, ERK.iron2, ERK.ghost); hook32(m, -10.9, ERK.iron2, ERK.ghost); return m.done(); }
function advChainMB() { const m = new MB(); chain32(m, 44, 0.24, KUL.iron, KUL.iron2, KUL.lava); hook32(m, -10.9, KUL.iron2, KUL.lava2); return m.done(); }
function kbLashMB() { const m = new MB(); chain32(m, 46, 0.24, YV.iron2, YV.iron2, YV.star); hook32(m, -11.2, YV.iron2, YV.star2); m.glow(G.box, YV.star, -5.6, 0, 0, 11, 0.025, 0.025); return m.done(); }
// a low wave across the road: overlapping crests that rear up and curl toward the runner
function wave32(m, c1, c2, rim, rimR, n) {
  for (let i = 0; i < n; i++) { const x = -6.2 + i * 12.4 / (n - 1), h = 0.62 + hash(i + 610) * 0.22, j = (hash(i + 611) - 0.5) * 0.16, pts = [[x + j, 0, -0.42], [x + j, h * 0.62, -0.22], [x, h, 0.08], [x - j, h * 0.86, 0.36], [x - j, h * 0.6, 0.38]];
    m.tube(i & 1 ? c1 : c2, pts, [0.3, 0.36, 0.22, 0.09, 0.015], { seg: 9, sub: 4, flatK: 1.25, n: [1, 0, 0] });
    m.tube(rim, pts.slice(1).map((p) => [p[0], p[1] + 0.05, p[2] + 0.04]), [0.012, rimR, rimR * 0.7, 0.008], { seg: 5, glow: true });
    m.blob(i & 1 ? c2 : c1, x + 0.34, 0.16, 0.06, 0.3, 0.22, 0.4, { det: 2, amp: 0.3, seed: i }); }
}
function glWaveMB() { const m = new MB(); wave32(m, 0x1a1020, 0x2e1c3a, GLG.glow, 0.042, 19); m.box(0x140a18, 0, 0.02, 0, 13, 0.04, 1.0); return m.done(); }
function kcnWaveMB() { const m = new MB(); wave32(m, TK.sand, TK.sand2, 0xfff0c8, 0.026, 19); m.box(TK.sandD, 0, 0.02, 0, 13, 0.04, 1.0); return m.done(); }
function kbWaveMB() { const m = new MB(); wave32(m, 0x6a78b0, 0x8a96cc, YV.star, 0.04, 19); m.box(YV.soil, 0, 0.02, 0, 13, 0.04, 1.0); return m.done(); }
function advWaveMB() {   // a wall of fire: a molten foot and many licking tongues
  const m = new MB();
  for (let i = 0; i < 24; i++) { const x = -6.3 + i * 0.55; m.blob(i & 1 ? KUL.lava : KUL.lava3, x, 0.1, 0, 0.36, 0.17, 0.34, { det: 2, amp: 0.35, seed: i, glow: true }); }
  for (let i = 0; i < 46; i++) { const x = -6.3 + i * 0.28, h = 0.42 + hash(i + 2830) * 0.48, s = (hash(i + 2831) - 0.5) * 0.5, z = (hash(i + 2832) - 0.5) * 0.34;
    blade32(m, i % 3 === 0 ? 0xffd05a : i % 3 === 1 ? KUL.lava2 : KUL.lava, [x, 0.04, z], [x + s, h + 0.08, z * 1.4], 0.15, [1, 0, 0], true); }
  m.box(KUL.crust, 0, 0.02, 0, 13, 0.04, 0.95);
  return m.done();
}
function glSlashMB() {   // a crescent of shadow with a red cutting edge, sweeping across at head height
  const m = new MB(), P = (u, dy, z) => [-0.3 - u * 11.3, Math.sin(u * PI) * 0.34 + dy, z || 0];
  const arc = (dy, z) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => P(u, dy * Math.sin(u * PI), z));
  m.tube(0x241430, arc(0.06), [0.02, 0.24, 0.29, 0.22, 0.02], { seg: 8, flatK: 0.22, n: [0, 1, 0] });
  m.tube(GLG.glow, arc(-0.24, 0.02), [0.008, 0.04, 0.05, 0.036, 0.006], { seg: 6, glow: true });
  m.tube(GLG.glow2, arc(0.32, -0.02), [0.004, 0.018, 0.022, 0.016, 0.003], { seg: 5, glow: true });
  for (let i = 0; i < 16; i++) { const u = 0.08 + i / 17, p = P(u, 0.1 * Math.sin(u * PI)); blade32(m, i & 1 ? 0x1a1020 : 0x3a2048, p, [p[0] + 0.7, p[1] + 0.2 + hash(i + 640) * 0.16, -0.1], 0.1, [0, 1, 0]); }
  return m.done();
}
function kcnLashMB() {   // a braided whip of sand and djinn smoke
  const m = new MB();
  for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = u * 17 + s * PI * 2 / 3, r = 0.2 * (1 - u * 0.55); pts.push([-0.3 - u * 11, Math.sin(a) * r, Math.cos(a) * r]); }
    m.tube(s === 0 ? TK.djinn : s === 1 ? TK.sand : TK.sand3, pts, [0.14, 0.11, 0.08, 0.02], { seg: 7, sub: 3 }); }
  m.glow(G.box, TK.djinn, -5.6, 0, 0, 11, 0.035, 0.035);
  for (let i = 0; i < 10; i++) m.blob(TK.sand2, -1 - i * 1.05, (hash(i + 660) - 0.5) * 0.3, (hash(i + 661) - 0.5) * 0.3, 0.14, 0.14, 0.14, { det: 1, amp: 0.45, flat: true, seed: i });
  return m.done();
}
function akbFrostMB() {   // a ridge of ice crystals thrust up out of the snow
  const m = new MB(), C3 = [BZ.ice, BZ.ice2, BZ.glint, BZ.ice3];
  for (let i = 0; i < 38; i++) { const x = -6.4 + i * 0.345, big = i % 3 === 0, h = big ? 0.66 + hash(i + 4800) * 0.3 : 0.28 + hash(i + 4800) * 0.3;
    crystal32(m, C3[i % 4], x, -0.02, (hash(i + 4802) - 0.5) * 0.44, big ? 0.15 : 0.1, h, (hash(i + 4803) - 0.5) * 0.6, (hash(i + 4801) - 0.5) * 0.6, i); }
  for (let i = 0; i < 16; i++) m.blob(i & 1 ? BZ.snow : BZ.snow2, -6 + i * 0.8, 0.04, 0, 0.55, 0.13, 0.55, { det: 2, amp: 0.35, seed: i });
  m.glow(G.box, BZ.ice, 0, 0.14, 0, 13, 0.02, 0.4);
  return m.done();
}
function akbTailMB() {   // the frost wolf's tail: overlapping shaggy locks of snow fur with blades of ice along the spine
  const m = new MB();
  m.tube((t) => mixC(BZ.snow2, BZ.ice2, t), [[-0.1, 0, 0], [-3.5, 0.07, 0.05], [-7, -0.05, -0.04], [-10.9, 0, 0]], [0.32, 0.3, 0.22, 0.05], { seg: 12 });
  for (let i = 0; i < 70; i++) { const x = -0.4 - i * 0.147, a = i * 2.39996, r = 0.28 - i * 0.0028;
    blade32(m, i & 1 ? BZ.snow : BZ.snow3, [x, Math.sin(a) * r * 0.7, Math.cos(a) * r * 0.7], [x - 0.55, Math.sin(a) * (r + 0.14), Math.cos(a) * (r + 0.14)], 0.13, [0, Math.cos(a), -Math.sin(a)]); }
  for (let i = 0; i < 18; i++) crystal32(m, i & 1 ? BZ.glint : BZ.ice, -0.8 - i * 0.55, 0.22 - i * 0.004, 0, 0.09, 0.42 - i * 0.008, 0, 0.55, i);
  for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; crystal32(m, k & 1 ? BZ.ice2 : BZ.glint, -10.8, 0, 0, 0.14, 0.75, a, 1.25, 0); }
  return m.done();
}

/* ---- what falls from above and rises from below ---- */
V31B('lt:er:stal', (m) => {   // a long dripping fang of the cave roof, ringed with old lime, broken stones at its foot
  const col = (t, a) => mixC(ERK.st2, ERK.st4, clamp(Math.sin(t * 38 + a * 2) * 0.5 + 0.5, 0, 1));
  m.loft(col, [[0, 0.015], [0.7, 0.14], [1.5, 0.33], [2.3, 0.45], [3.0, 0.68], [3.5, 0.78]], { seg: 22, sub: 6, bump: (t, a) => 1 + 0.16 * Math.sin(a * 7 + t * 5) * t + 0.08 * Math.sin(t * 46), grain: 0.45 });
  for (let k = 0; k < 5; k++) { const a = k * 1.35, r = 0.42 + (k % 2) * 0.12; m.loft(col, [[0.9 + (k % 3) * 0.35, 0.01], [2.0 + (k % 2) * 0.2, 0.13], [3.3, 0.24]], { seg: 9, sub: 3, pos: [Math.cos(a) * r, 0, Math.sin(a) * r] }); }
  m.sph(ERK.bone3, 0, 0.02, 0, 0.05, 0.11, 0.05, true);
  for (let k = 0; k < 9; k++) { const a = k * 0.7; m.blob(k & 1 ? ERK.st2 : ERK.st3, Math.cos(a) * (0.8 + (k % 3) * 0.14), 0.08, Math.sin(a) * (0.8 + (k % 3) * 0.14), 0.24, 0.16, 0.22, { det: 1, amp: 0.3, flat: true, seed: k }); }
});
V31B('lt:akb:iceL', (m) => {   // a fallen burst of glacier crystals
  crystal32(m, BZ.ice2, 0, 0, 0, 0.55, 2.0, 0.05, -0.06, 0.3);
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, lean = 0.45 + hash(k + 700) * 0.4; crystal32(m, [BZ.ice, BZ.ice3, BZ.glint][k % 3], Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.42, 0.22 + hash(k + 701) * 0.12, 0.9 + hash(k + 702) * 0.8, Math.sin(a) * lean, -Math.cos(a) * lean, k); }
  for (let k = 0; k < 8; k++) { const a = k * 0.85; m.blob(k & 1 ? BZ.snow : BZ.snow2, Math.cos(a) * 0.85, 0.06, Math.sin(a) * 0.8, 0.4, 0.14, 0.38, { det: 2, amp: 0.3, seed: k }); }
});
V31B('tgrock', (m) => {   // the thrown boulder: broken granite faces, a cap of moss
  const g = (t, a, x, y, z) => mixC(0x625c52, 0x8c8476, clamp(vn3(x * 3, y * 3, z * 3) * 1.6 - 0.3, 0, 1));
  m.blob(g, 0, 0.02, 0, 0.92, 0.66, 0.84, { det: 2, amp: 0.3, freq: 2, flat: true, seed: 3, grain: 0.4 });
  m.blob(g, 0.55, 0.24, 0.22, 0.42, 0.34, 0.38, { det: 1, amp: 0.3, flat: true, seed: 8 }).blob(g, -0.6, -0.15, -0.3, 0.4, 0.3, 0.36, { det: 1, amp: 0.3, flat: true, seed: 12 });
  m.blob(C.moss, -0.1, 0.52, 0.02, 0.62, 0.2, 0.56, { det: 3, amp: 0.45, freq: 3 }).blob(C.moss2, 0.34, 0.42, -0.3, 0.3, 0.13, 0.28, { det: 2, amp: 0.45 });
});
V31B('lt:ad:iron', (m) => {   // a red-hot billet from the forge: chamfered iron bound with riveted straps
  m.box(KUL.iron2, 0, 0.7, 0, 1.36, 1.36, 1.16, 0.2, 0.5, 0.1);
  for (const k of [-0.42, 0.42]) m.box(KUL.iron, k * 0.88, 0.7 + k * 0.09, -k * 0.48, 0.16, 1.46, 1.24, 0.2, 0.5, 0.1);
  m.box(KUL.iron, 0.02, 1.4, 0.14, 0.9, 0.2, 0.84, 0.2, 0.5, 0.1);
  for (let k = 0; k < 10; k++) { const a = k * 2.4; m.sph(KUL.iron, Math.cos(a) * 0.55, 0.3 + (k % 4) * 0.28, 0.66 + Math.sin(a) * 0.08, 0.05, 0.05, 0.05, true); }
  for (let k = 0; k < 6; k++) m.blob(KUL.crust, -0.75 + k * 0.3, 0.08, 0.62, 0.2, 0.14, 0.2, { det: 1, amp: 0.35, flat: true, seed: k + 2 });
});
V31B('yb:flames', (m) => {   // a pillar of fire: a white-gold heart inside many twisting tongues
  for (let k = 0; k < 22; k++) { const a = k * 2.39996, r = 0.1 + (k % 6) * 0.11, h = 2.7 - r * 2.0 + hash(k + 40) * 0.6, ca = Math.cos(a), sa = Math.sin(a), pts = [[ca * r, 0.04, sa * r], [ca * r * 1.25 - sa * 0.18, h * 0.38, sa * r * 1.25 + ca * 0.18], [ca * r * 0.6 + sa * 0.14, h * 0.72, sa * r * 0.6 - ca * 0.14], [ca * r * 0.3, h, sa * r * 0.3]];
    m.tube((t) => mixC(k % 3 === 0 ? 0xffd25a : 0xff8a1e, 0xd82a10, t), pts, [0.13, 0.19, 0.09, 0.004], { seg: 7, sub: 4, flatK: 0.45, glow: true }); }
  m.loft((t) => mixC(0xfff0b0, 0xffa22a, t), [[0.03, 0.3], [0.6, 0.34], [1.3, 0.2], [2.0, 0.02]], { seg: 14, sub: 4, glow: true, bump: (t, a) => 1 + 0.18 * Math.sin(a * 5 + t * 9) });
});
V31B('yb:icerow', (m) => {
  for (let i = 0; i < 17; i++) { const x = -4.7 + i * 0.59, h = 0.62 + hash(i + 500) * 0.25;
    crystal32(m, i & 1 ? YB.crys : YB.crys2, x, -0.02, (hash(i + 501) - 0.5) * 0.3, 0.19, h, (hash(i + 502) - 0.5) * 0.3, (hash(i + 503) - 0.5) * 0.4, i);
    crystal32(m, 0xc8f0ff, x + 0.2, -0.02, 0.16, 0.085, 0.38, 0.3, -0.5, i); crystal32(m, 0xa8d8f0, x - 0.18, -0.02, -0.14, 0.08, 0.32, -0.35, 0.5, i);
    m.glow(G.cone6, YB.cry, x, h * 0.42, 0, 0.07, h * 0.7, 0.07); }
});
V31B('el:hands', (m) => {   // skeleton arms clawing up out of the ground
  for (let i = 0; i < 20; i++) { const x = -6.2 + i * 0.65, h = 0.5 + hash(i + 3880) * 0.3, lean = (hash(i + 3881) - 0.5) * 0.5, tx = x - Math.sin(lean) * h, ty = Math.cos(lean) * h, c = i & 1 ? ERK.ghost2 : ERK.ghost, z = (hash(i + 3882) - 0.5) * 0.25;
    for (const s of [-1, 1]) m.tube(c, [[x + s * 0.035, 0, z], [(x + tx) / 2 + s * 0.04, ty * 0.5, z], [tx + s * 0.02, ty, z]], [0.042, 0.028, 0.035], { seg: 6 });
    m.blob(c, tx, ty + 0.05, z, 0.1, 0.08, 0.06, { det: 1, amp: 0.2 });
    for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.085; m.tube(c, [[tx + d * 0.5, ty + 0.08, z], [tx + d, ty + 0.2, z + 0.03], [tx + d * 1.2, ty + 0.25 - Math.abs(d) * 0.3, z + 0.12]], [0.026, 0.022, 0.006], { seg: 5 }); }
    m.tube(c, [[tx - 0.07, ty + 0.03, z], [tx - 0.19, ty + 0.11, z + 0.04], [tx - 0.21, ty + 0.19, z + 0.1]], [0.028, 0.02, 0.006], { seg: 5 });
    m.blob(0x2a2434, x, 0.03, z, 0.26, 0.08, 0.24, { det: 2, amp: 0.45, seed: i }); }
  m.glow(G.box, 0x8a98a8, 0, 0.02, 0, 13, 0.03, 0.9);
});
V31B('gl:ad:ironG', (m) => {   // the heat showing through the seams of the billet
  for (const [y, z] of [[0.45, 0.64], [0.92, 0.66]]) for (let k = 0; k < 4; k++) m.gbox(k & 1 ? KUL.lava : KUL.lava2, -0.3 + k * 0.2, y + (hash(k + y * 10) - 0.5) * 0.12, z, 0.2, 0.035, 0.02, 0.2, 0.5, (hash(k + 5) - 0.5) * 0.8);
  m.gsph(KUL.lava3, 0.05, 0.7, 0.68, 0.11);
});
