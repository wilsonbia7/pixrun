/* ===== V31 · bosses II: Karakuş, Yelbegen, Ateş Devi, sculpted. Same joints and local frames as the old parts. ===== */
// one feather: a flat vane from a to b, lifted a little on the way, its width lying along `side`, a coloured tip
function v31Feather(m, c, tip, a, b, w, side, lift, spec) {
  const mid = [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55) + (lift || 0), lerp(a[2], b[2], 0.55)];
  m.tube((t) => (t > 0.8 ? tip : c), [a, mid, b], [w * 0.45, w, w * 0.75, 0.01], { seg: 8, sub: 4, flatK: 0.14, n: side, spec: spec === undefined ? 0.4 : spec, grain: 0.14 });
}

/* ---------------- Karakuş: the black bird of the sky, violet sheen, gold-tipped plumage, iron talons ---------------- */
const KK31 = { f: 0x2a2038, f2: 0x3a2c50, f3: 0x4e3a6c, sheen: 0x7458a8, deep: 0x171020, gold: 0xf0bc50, gold2: 0xb8862e, beak: 0xf0c050, beakD: 0x9a6a24, leg: 0xd8a840, claw: 0x1c141c, eye: 0xffb830, belly: 0x66527a, pale: 0xece4d4 };
const kkCol = (t, a, x, y, z) => mixC(mixC(KK31.f, KK31.sheen, clamp((vn3(x * 2.4, y * 2.4, z * 1.4) - 0.45) * 2.4, 0, 0.8)), KK31.deep, clamp(-y * 0.3, 0, 0.6));
V31B('kk:body', (m) => {
  m.tube(kkCol, [[0, -0.05, -1.7], [0, -0.02, -0.9], [0, 0.0, 0], [0, 0.14, 0.8], [0, 0.42, 1.45], [0, 0.55, 1.65]], [0.3, 0.74, 0.96, 0.84, 0.46, 0.3], { seg: 30, sub: 6, spec: 0.4, n: [1, 0, 0], flatK: 0.92 });
  m.blob(KK31.belly, 0, -0.32, 0.55, 0.7, 0.58, 0.85, { det: 3, amp: 0.05, spec: 0.3 });
  // chest scales of feathers, row on row
  for (let r = 0; r < 6; r++) for (let k = -3; k <= 3; k++) {
    const a = k * 0.27 + (r & 1) * 0.13, z = 1.34 - r * 0.2, y = 0.16 - r * 0.2, x = Math.sin(a) * (0.62 + r * 0.04);
    v31Feather(m, (r + k) & 1 ? KK31.belly : KK31.f3, KK31.gold2, [x, y + 0.12, z - 0.14 + Math.cos(a) * 0.04], [x * 1.08, y - 0.2, z + 0.02], 0.1, [1, 0, -Math.sin(a) * 0.8], 0.03);
  }
  // the mantle over the back
  for (let r = 0; r < 5; r++) for (let k = -3; k <= 3; k++) {
    const x = k * (0.22 - r * 0.008), z = 1.05 - r * 0.5 - Math.abs(k) * 0.08, y = 0.9 - k * k * 0.055 - r * 0.04;
    v31Feather(m, (r + k) & 1 ? KK31.f3 : KK31.f2, KK31.sheen, [x, y - 0.1, z + 0.22], [x * 1.12, y - 0.06, z - 0.5], 0.13, [1, 0, 0], 0.07);
  }
  // the gold ruff round the neck
  for (let k = 0; k < 17; k++) { const a = -2.0 + k * 0.25, sa = Math.sin(a), ca = Math.cos(a); v31Feather(m, k & 1 ? KK31.gold : KK31.f3, k & 1 ? KK31.pale : KK31.gold, [sa * 0.42, 0.42 + ca * 0.42, 1.42], [sa * 0.82, 0.3 + ca * 0.72, 0.72 - (k & 1) * 0.16], 0.12, [ca, -sa, 0], 0.05, 0.7); }
  for (const s of S2) { m.blob(kkCol, s * 0.72, 0.3, 0.3, 0.4, 0.38, 0.56, { det: 3, amp: 0.08, seed: s, spec: 0.4 }); for (let k = 0; k < 6; k++) v31Feather(m, KK31.f3, KK31.gold2, [s * 0.82, 0.08 - k * 0.09, 0.6 - k * 0.26], [s * 1.02, -0.28 - k * 0.08, 0.1 - k * 0.3], 0.12, [0, 0.4, -1], 0.02); }
});
V31B('kk:head', (m) => {
  m.tube(kkCol, [[0, -0.3, -0.45], [0, 0.02, -0.12], [0, 0.26, 0.22]], [0.46, 0.38, 0.42], { seg: 22, spec: 0.4 });
  m.blob(kkCol, 0, 0.29, 0.34, 0.47, 0.45, 0.6, { det: 3, amp: 0.035, spec: 0.45 });
  // hooked beak, upper and lower, with a gold cere and nostrils
  m.tube((t) => mixC(KK31.beak, KK31.claw, clamp((t - 0.62) * 2.6, 0, 1)), [[0, 0.36, 0.72], [0, 0.39, 1.05], [0, 0.3, 1.38], [0, 0.11, 1.55], [0, -0.08, 1.52]], [0.24, 0.2, 0.14, 0.075, 0.006], { seg: 16, flatK: 0.82, n: [1, 0, 0], spec: 0.8 });
  m.tube(KK31.beakD, [[0, 0.17, 0.7], [0, 0.13, 1.0], [0, 0.11, 1.3]], [0.16, 0.11, 0.02], { seg: 12, flatK: 0.6, n: [1, 0, 0], spec: 0.6 });
  m.tube(KK31.gold, [[-0.24, 0.4, 0.7], [0, 0.6, 0.76], [0.24, 0.4, 0.7]], [0.03, 0.06, 0.03], { seg: 8, spec: 0.8 });
  for (const s of S2) {
    m.blob(KK31.claw, s * 0.19, 0.42, 1.0, 0.025, 0.035, 0.07, { det: 1, amp: 0 });
    // burning eyes under a sharp brow
    m.blob(KK31.deep, s * 0.34, 0.4, 0.66, 0.14, 0.15, 0.14, { det: 2, amp: 0 });
    m.blob(KK31.eye, s * 0.4, 0.41, 0.71, 0.085, 0.095, 0.085, { det: 2, amp: 0, glow: true, grain: 0 });
    m.blob(0x180800, s * 0.455, 0.41, 0.76, 0.028, 0.055, 0.028, { det: 1, amp: 0, glow: true, grain: 0 });
    m.tube(KK31.f3, [[s * 0.18, 0.56, 0.86], [s * 0.42, 0.57, 0.66], [s * 0.52, 0.66, 0.24]], [0.04, 0.095, 0.02], { seg: 8, spec: 0.5 });
    m.tube(KK31.pale, [[s * 0.4, 0.27, 0.72], [s * 0.47, 0.22, 0.44], [s * 0.46, 0.3, 0.1]], [0.02, 0.035, 0.004], { seg: 5 });
    for (let k = 0; k < 4; k++) v31Feather(m, KK31.f2, KK31.sheen, [s * 0.4, 0.22 - k * 0.1, 0.2], [s * (0.58 + k * 0.03), 0.3 - k * 0.2, -0.4 - k * 0.04], 0.09, [0, 1, 0.3], 0);
  }
  // crest
  for (let k = -3; k <= 3; k++) { const L = 1.15 - Math.abs(k) * 0.16; v31Feather(m, k & 1 ? KK31.sheen : KK31.f3, KK31.gold, [k * 0.09, 0.66 - Math.abs(k) * 0.03, 0.3], [k * 0.24, 1.08 - Math.abs(k) * 0.08, 0.3 - L], 0.085, [1, 0, k * 0.12], 0.14, 0.6); }
});
function kkWing31(m, s) {
  m.tube(KK31.f2, [[s * 0.02, 0.02, 0.14], [s * 0.9, 0.12, 0.34], [s * 1.8, 0.09, 0.22], [s * 2.66, 0.02, 0.14]], [0.3, 0.22, 0.17, 0.13], { seg: 14, spec: 0.45 });
  for (let k = 0; k < 9; k++) { const x = s * (0.14 + k * 0.3), L = 1.55 + 0.25 * Math.sin(k * 0.4); v31Feather(m, k & 1 ? KK31.f : KK31.f2, KK31.gold2, [x, 0.0 - (k & 1) * 0.02, 0.0], [x + s * 0.16, -0.08, -L], 0.19, [1, 0, 0], -0.03); }   // secondaries
  for (let k = 0; k < 11; k++) { const x = s * (0.12 + k * 0.245); v31Feather(m, k & 1 ? KK31.f3 : KK31.f2, KK31.sheen, [x, 0.07, 0.2], [x + s * 0.14, 0.02, -0.82 - hash(k + 3) * 0.14], 0.14, [1, 0, 0], 0.07); }   // coverts
  for (let k = 0; k < 13; k++) { const x = s * (0.1 + k * 0.205); v31Feather(m, k & 1 ? KK31.sheen : KK31.f3, KK31.belly, [x, 0.14, 0.34], [x + s * 0.08, 0.1, -0.24], 0.1, [1, 0, 0], 0.06); }
}
function kkHand31(m, s) {
  m.tube(KK31.f2, [[0, 0.02, 0.14], [s * 0.65, 0.04, 0.16], [s * 1.25, 0.0, 0.02]], [0.13, 0.1, 0.03], { seg: 10, spec: 0.45 });
  for (let k = 0; k < 10; k++) {   // primaries fanning back, long and gold-tipped, the leading ones like fingers
    const ry = 0.06 + k * 0.125, L = 2.75 - k * 0.09 - (k > 4 ? 0.2 : 0), a = [s * (1.0 - k * 0.1), -0.01 - k * 0.006, 0.1 - k * 0.11];
    v31Feather(m, k & 1 ? KK31.f : KK31.f2, k % 3 ? KK31.gold2 : KK31.gold, a, [a[0] + s * Math.cos(ry) * L, a[1] + 0.1 * (1 - k / 10), a[2] - Math.sin(ry) * L], 0.17, [Math.sin(ry), 0, s * Math.cos(ry)], 0.05, 0.55);
  }
  for (let k = 0; k < 6; k++) v31Feather(m, k & 1 ? KK31.f3 : KK31.f2, KK31.sheen, [s * (0.1 + k * 0.17), 0.08, 0.16], [s * (0.55 + k * 0.2), 0.04, -0.72 + k * 0.04], 0.12, [1, 0, s * 0.5], 0.05);
}
for (const [n, s] of [['L', -1], ['R', 1]]) { V31B('kk:wing' + n, (m) => kkWing31(m, s)); V31B('kk:hand' + n, (m) => kkHand31(m, s)); }
V31B('kk:tail', (m) => {
  m.blob(kkCol, 0, 0.02, -0.25, 0.42, 0.24, 0.55, { det: 3, amp: 0.05 });
  for (let k = -5; k <= 5; k++) { const a = k * 0.13, L = 2.55 - Math.abs(k) * 0.09; v31Feather(m, k & 1 ? KK31.f : KK31.f2, k % 2 ? KK31.gold2 : KK31.gold, [Math.sin(a) * 0.2, -Math.abs(k) * 0.012, -0.2], [Math.sin(a) * L, 0.05 - Math.abs(k) * 0.02, -Math.cos(a) * L], 0.17, [Math.cos(a), 0, Math.sin(a)], 0.06, 0.55); }
  for (const s of S2) m.tube((t) => (t > 0.86 ? KK31.eye : KK31.sheen), [[s * 0.12, 0.08, -0.5], [s * 0.5, 0.22, -2.1], [s * 0.8, -0.05, -3.3], [s * 1.15, 0.1, -3.9]], [0.045, 0.035, 0.03, 0.09, 0.005], { seg: 7, flatK: 0.2, n: [1, 0, 0] });
});
V31B('kk:leg', (m) => {
  m.tube(kkCol, [[0, 0.08, 0], [0, -0.25, 0.03], [0, -0.56, 0.01]], [0.34, 0.26, 0.11], { seg: 14 });
  for (let k = 0; k < 10; k++) { const a = k * 0.63; v31Feather(m, k & 1 ? KK31.f3 : KK31.f, KK31.sheen, [Math.sin(a) * 0.24, -0.06, Math.cos(a) * 0.24], [Math.sin(a) * 0.23, -0.62, Math.cos(a) * 0.23], 0.09, [Math.cos(a), 0, -Math.sin(a)], 0); }
});
V31B('kk:foot', (m) => {
  m.tube(KK31.leg, [[0, 0.02, 0], [0, -0.3, 0], [0, -0.5, 0.02]], [0.11, 0.09, 0.11], { seg: 10, ridge: { a: 0.16, n: 6 }, spec: 0.6 });
  for (const [dx, dz] of [[-0.3, 0.34], [0, 0.46], [0.3, 0.34], [0, -0.34]]) {
    m.tube(KK31.leg, [[0, -0.48, 0], [dx * 0.6, -0.52, dz * 0.62], [dx, -0.56, dz]], [0.09, 0.07, 0.05], { seg: 8, ridge: { a: 0.14, n: 4 }, spec: 0.6 });
    m.horn(KK31.claw, [[dx, -0.55, dz], [dx * 1.3, -0.62, dz * 1.3], [dx * 1.32, -0.82, dz * 1.26]], 0.055, { spec: 0.8 });
  }
});

/* ---------------- Yelbegen: the seven-headed giant, stone-violet hide, crystals growing from his back ---------------- */
const YB31 = { skin: 0x76648e, skinD: 0x4c3e64, skinL: 0x9886ac, belly: 0xb09aa8, horn: 0xe8dcc8, hornD: 0xb0a088, cry: 0x9ff0ff, cry2: 0xc69aff, crys: 0x8ad0f0, crys2: 0x8a6ad8, fur: 0x3a2e48, fur2: 0x5a4a6a, iron: 0x6a6478, ironL: 0xa0a0b4, eyeF: 0xff8a2a, eyeI: 0x9ff4ff, tooth: 0xfff4dc, mouth: 0x2a0a14, bone: 0xe4dabe };
const ybSkin = (t, a, x, y, z) => mixC(YB31.skin, vn3(x * 2.4, y * 2.4, z * 2.4) > 0.55 ? YB31.skinD : YB31.skinL, clamp(Math.abs(vn3(x * 3.6, y * 3.6, z * 3.6) - 0.5) * 1.7, 0, 0.85));
// a cluster of faceted crystals pointing along (dx, dy, dz)
function v31Crystal(m, x, y, z, dx, dy, dz, L, r, c, glow) {
  const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d;
  m.tube(c, [[x, y, z], [x + dx * L * 0.65, y + dy * L * 0.65, z + dz * L * 0.65], [x + dx * L, y + dy * L, z + dz * L]], [r * 0.8, r, 0.004], { seg: 5, sub: 1, spec: 0.95, grain: 0.3, flat: true });
  if (glow) m.tube(YB31.cry, [[x + dx * L * 0.68, y + dy * L * 0.68, z + dz * L * 0.68], [x + dx * L * 1.05, y + dy * L * 1.05, z + dz * L * 1.05]], [r * 0.5, 0.004], { seg: 5, sub: 1, glow: true });
}
V31B('yb:torso', (m) => {
  m.loft(ybSkin, [[-0.1, 1.05, 0.82, 0, 0], [0.5, 1.12, 0.9, 0, 0.1], [1.2, 1.5, 1.08, 0, 0.12], [2.0, 1.9, 1.15, 0, 0.02], [2.6, 1.98, 0.98, 0, -0.1], [3.05, 1.4, 0.72, 0, -0.1], [3.25, 0.6, 0.4, 0, -0.05]], { seg: 40, sub: 5, bump: (t, a) => 1 + 0.03 * Math.abs(Math.sin(a * 3 + t * 6)) });
  m.blob(YB31.belly, 0, 0.75, 0.62, 0.88, 0.78, 0.5, { det: 3, amp: 0.05 });
  for (let k = 0; k < 4; k++) m.tube(YB31.hornD, [[-0.66 + k * 0.05, 1.2 - k * 0.3, 0.95], [0, 1.14 - k * 0.3, 1.14 - k * 0.02], [0.66 - k * 0.05, 1.2 - k * 0.3, 0.95]], [0.02, 0.055, 0.02], { seg: 6, flatK: 0.5 });   // belly plates
  for (const s of S2) {
    m.blob(YB31.skinL, s * 0.68, 2.0, 0.86, 0.76, 0.56, 0.36, { det: 3, amp: 0.05 });
    m.blob(ybSkin, s * 1.75, 2.55, 0, 0.72, 0.64, 0.7, { det: 3, amp: 0.09, seed: s + 4 });
    m.tube(YB31.cry2, [[s * 0.3, 1.4, 1.12], [s * 0.75, 1.55, 1.14], [s * 0.9, 1.1, 0.98], [s * 1.25, 0.95, 0.66]], [0.02, 0.035, 0.028, 0.008], { seg: 6, glow: true });   // glowing veins
    for (let k = 0; k < 3; k++) v31Crystal(m, s * (1.75 + k * 0.2), 2.95 - k * 0.1, -0.1, s * (0.35 + k * 0.3), 1, -0.25, 0.95 - k * 0.18, 0.17 - k * 0.02, k & 1 ? YB31.crys : YB31.crys2, k === 0);
  }
  for (let k = 0; k < 16; k++) { const a = hash(k + 300) * PI * 2, rr = 0.3 + hash(k + 301) * 1.0, x = Math.cos(a) * rr, y = 1.5 + hash(k + 302) * 1.4; v31Crystal(m, x, y, -0.92, x * 0.5, 0.35 + hash(k + 303) * 0.5, -1, 0.55 + hash(k + 304) * 0.9, 0.13 + hash(k + 305) * 0.11, k & 1 ? YB31.crys2 : YB31.crys, k % 4 === 0); }
  // a bronze gorget with a burning seal, chains across the chest
  m.tube(0xc89040, [[-1.5, 2.85, 0.5], [-0.8, 2.6, 1.08], [0, 2.45, 1.2], [0.8, 2.6, 1.08], [1.5, 2.85, 0.5]], [0.08, 0.14, 0.17, 0.14, 0.08], { seg: 10, flatK: 0.45, spec: 0.85 });
  m.blob(0xf0c050, 0, 2.3, 1.22, 0.3, 0.3, 0.1, { det: 3, amp: 0, spec: 0.9 });
  m.blob(0xff6a2a, 0, 2.3, 1.33, 0.13, 0.15, 0.06, { det: 2, amp: 0, glow: true, grain: 0 });
  for (const s of S2) for (let k = 0; k < 11; k++) { const t = k / 10, x = s * lerp(1.42, 0.12, t), y = lerp(2.75, 1.0, t), z = lerp(0.66, 1.2, Math.sin(t * PI / 2)); m.loft(YB31.ironL, [[-0.035, 0.085, 0.085], [0.035, 0.085, 0.085]], { seg: 8, sub: 1, open: false, spec: 0.8, rot: [k & 1 ? PI / 2 : 0.4, 0, s * 0.7], pos: [x, y, z] }); }
  // neck sockets
  for (const x of [-1.25, -0.85, -0.42, 0, 0.42, 0.85, 1.25]) m.blob(YB31.skinD, x, 2.98, 0.12, 0.3, 0.2, 0.32, { det: 2 });
  // belt, fur skirt, trophy skulls
  m.loft(YB31.fur, [[-0.12, 1.2, 0.96], [0.14, 1.26, 1.02], [0.34, 1.18, 0.94]], { seg: 36, sub: 3 });
  m.loft(YB31.iron, [[0.24, 1.27, 1.03], [0.32, 1.31, 1.07], [0.4, 1.24, 1.0]], { seg: 36, sub: 2, open: true, spec: 0.7 });
  v31Beads(m, YB31.ironL, 0, 0.32, 0, 1.31, 1.07, -PI, PI * 0.88, 16, 0.075, 0.8);
  for (let k = 0; k < 30; k++) { const a = k / 30 * PI * 2, sa = Math.sin(a), ca = Math.cos(a), L = 0.75 + 0.35 * hash(k + 320); m.tube(k % 3 ? YB31.fur : YB31.fur2, [[sa * 1.14, 0.0, ca * 0.92], [sa * 1.3, -0.45, ca * 1.08], [sa * 1.28, -L, ca * 1.04]], [0.14, 0.11, 0.008], { seg: 6, sub: 3, grain: 0.35 }); }
  for (const x of [-0.72, 0.74]) { m.blob(YB31.bone, x, -0.12, 1.14, 0.22, 0.24, 0.2, { det: 3, amp: 0.04 }); for (const s of S2) m.blob(0x1a1420, x + s * 0.08, -0.1, 1.33, 0.055, 0.06, 0.03, { det: 1 }); m.blob(YB31.bone, x, -0.33, 1.2, 0.12, 0.08, 0.1, { det: 2 }); }
});
for (const L of [1.0, 1.9, 2.0, 2.2]) V31B('yb:neck' + L, (m) => {
  m.tube((t, a, x, y, z) => (z > 0.1 ? (Math.floor(y * 6) & 1 ? YB31.belly : mixC(YB31.belly, YB31.skinD, 0.35)) : ybSkin(t, a, x, y, z)), [[0, -0.05, 0], [0, L * 0.35, -0.04], [0, L * 0.7, 0.03], [0, L + 0.08, 0.05]], [0.29, 0.21, 0.18, 0.23], { seg: 16, sub: 7 });
  for (let k = 0; k < Math.floor(L / 0.3); k++) v31Crystal(m, 0, 0.25 + k * 0.3, -0.2, 0, 0.55, -1, 0.34 - k * 0.022, 0.065, k & 1 ? YB31.crys2 : YB31.crys, false);
});
function ybHead31(m, big, eye) {
  const S = big ? 1.35 : 1, P = (x, y, z) => [x * S, y * S, z * S], T = (c, pts, r, o) => m.tube(c, pts.map((q) => P(...q)), r.map((v) => v * S), o);
  m.blob(ybSkin, 0, 0.24 * S, -0.02 * S, 0.41 * S, 0.36 * S, 0.42 * S, { det: 3, amp: 0.05, seed: S });
  T(ybSkin, [[0, 0.24, 0.16], [0, 0.2, 0.45], [0, 0.15, 0.7]], [0.27, 0.2, 0.13], { seg: 16, flatK: 0.82, n: [1, 0, 0] });   // snout
  m.blob(YB31.mouth, 0, 0.06 * S, 0.42 * S, 0.19 * S, 0.05 * S, 0.3 * S, { det: 2, amp: 0 });
  for (const s of S2) {
    T(YB31.skinD, [[s * 0.06, 0.4, 0.62], [s * 0.2, 0.44, 0.38], [s * 0.38, 0.46, 0.06]], [0.035, 0.085, 0.03], { seg: 8 });   // brow
    m.blob(0x1a0c18, s * 0.21 * S, 0.31 * S, 0.32 * S, 0.1 * S, 0.085 * S, 0.08 * S, { det: 2, amp: 0 });
    m.blob(eye, s * 0.23 * S, 0.31 * S, 0.37 * S, 0.062 * S, 0.05 * S, 0.045 * S, { det: 2, amp: 0, glow: true, grain: 0 });
    m.blob(0x140400, s * 0.25 * S, 0.31 * S, 0.415 * S, 0.012 * S, 0.042 * S, 0.01 * S, { det: 1, amp: 0, glow: true, grain: 0 });
    m.blob(0x1a1018, s * 0.075 * S, 0.21 * S, 0.81 * S, 0.028 * S, 0.022 * S, 0.02 * S, { det: 1, amp: 0 });
    for (let k = 0; k < 5; k++) m.horn(YB31.tooth, [P(s * (0.17 - k * 0.018), 0.07, 0.28 + k * 0.095), P(s * (0.18 - k * 0.018), 0.0, 0.29 + k * 0.095), P(s * (0.17 - k * 0.018), -0.06, 0.28 + k * 0.095)], 0.028 * S);
    m.horn(YB31.horn, [P(s * 0.25, 0.46, -0.04), P(s * 0.48, 0.74, -0.14), P(s * 0.52, 0.98, -0.02), P(s * 0.42, 1.1, 0.18)], 0.095 * S, { ridge: { a: 0.14, n: 7 } });
    m.horn(YB31.hornD, [P(s * 0.34, 0.2, -0.16), P(s * 0.55, 0.22, -0.3), P(s * 0.66, 0.34, -0.42)], 0.055 * S);
    T(YB31.skin, [[s * 0.36, 0.22, 0.0], [s * 0.52, 0.34, -0.1], [s * 0.64, 0.52, -0.24]], [0.09, 0.07, 0.008], { seg: 8, flatK: 0.4 });   // ears
  }
  for (let k = 0; k < 4; k++) v31Crystal(m, 0, (0.52 - k * 0.05) * S, (0.2 - k * 0.19) * S, 0, 1, -0.6, (0.26 - k * 0.02) * S, 0.05 * S, YB31.crys2, false);
  if (big) {
    for (let k = -2; k <= 2; k++) v31Crystal(m, k * 0.19, 0.64, -0.1 - Math.abs(k) * 0.04, k * 0.3, 1, -0.3, 0.5 + (k === 0 ? 0.32 : 0.1 * (2 - Math.abs(k))), 0.085, k & 1 ? YB31.crys2 : YB31.crys, true);
    m.tube(0xf0c050, [[-0.52, 0.5, 0.2], [-0.3, 0.6, 0.45], [0, 0.63, 0.53], [0.3, 0.6, 0.45], [0.52, 0.5, 0.2]], [0.04, 0.055, 0.06, 0.055, 0.04], { seg: 8, spec: 0.9 });
    m.blob(0xff4a3a, 0, 0.66, 0.6, 0.075, 0.09, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
  }
}
V31B('yb:headF', (m) => ybHead31(m, false, YB31.eyeF));
V31B('yb:headI', (m) => ybHead31(m, false, YB31.eyeI));
V31B('yb:headB', (m) => ybHead31(m, true, YB31.eyeF));
for (const [k, S] of [['B', 1.35], ['S', 1]]) V31B('yb:jaw' + k, (m) => {
  m.tube(YB31.skinD, [[0, -0.03 * S, 0.02 * S], [0, -0.09 * S, 0.3 * S], [0, -0.05 * S, 0.62 * S]], [0.2 * S, 0.15 * S, 0.06 * S], { seg: 14, flatK: 0.55, n: [1, 0, 0] });
  m.tube(0xb03048, [[0, -0.02 * S, 0.1 * S], [0, 0.0, 0.34 * S], [0, 0.02 * S, 0.55 * S]], [0.08 * S, 0.075 * S, 0.01], { seg: 8, flatK: 0.4, n: [1, 0, 0] });
  for (const s of S2) for (let j = 0; j < 4; j++) m.horn(YB31.tooth, [[s * (0.14 - j * 0.016) * S, -0.06 * S, (0.16 + j * 0.11) * S], [s * (0.15 - j * 0.016) * S, 0.0, (0.17 + j * 0.11) * S], [s * (0.14 - j * 0.016) * S, 0.05 * S, (0.16 + j * 0.11) * S]], 0.025 * S);
  for (let j = -2; j <= 2; j++) m.horn(YB31.hornD, [[j * 0.06 * S, -0.14 * S, 0.3 * S], [j * 0.08 * S, -0.27 * S, 0.34 * S], [j * 0.09 * S, -0.36 * S, 0.3 * S]], 0.035 * S);
});
V31B('yb:arm', (m) => {
  m.tube(ybSkin, [[0, 0.12, 0], [0, -0.55, 0.05], [0, -1.2, 0.02], [0, -1.85, 0]], [0.6, 0.44, 0.46, 0.3], { seg: 18, sub: 7 });
  m.blob(ybSkin, 0, -0.75, 0.14, 0.4, 0.58, 0.36, { det: 3, amp: 0.05 });
  for (let k = 0; k < 3; k++) v31Crystal(m, 0.05, -0.35 - k * 0.45, -0.28, 0.35, 0.5, -1, 0.6 - k * 0.08, 0.11, k & 1 ? YB31.crys2 : YB31.crys, k === 0);
});
V31B('yb:fore', (m) => {
  m.tube(ybSkin, [[0, 0.04, 0], [0, -0.45, 0.04], [0, -1.1, 0.02], [0, -1.72, 0]], [0.32, 0.45, 0.33, 0.25], { seg: 18, sub: 7 });
  m.loft(YB31.iron, [[-1.56, 0.33, 0.33], [-1.3, 0.38, 0.38], [-0.98, 0.43, 0.43], [-0.86, 0.45, 0.45]], { seg: 24, spec: 0.75 });
  for (const y of [-1.52, -0.9]) m.loft(0xf0c050, [[y - 0.04, 0.4, 0.4], [y, y < -1 ? 0.37 : 0.48, y < -1 ? 0.37 : 0.48], [y + 0.04, 0.4, 0.4]], { seg: 24, sub: 2, open: true, spec: 0.9 });
  for (let k = 0; k < 6; k++) { const a = k * PI / 3; v31Crystal(m, Math.sin(a) * 0.38, -1.2, Math.cos(a) * 0.38, Math.sin(a), 0.2, Math.cos(a), 0.24, 0.07, YB31.crys2, false); }
});
V31B('yb:hand', (m) => {
  m.blob(ybSkin, 0, -0.24, 0, 0.36, 0.32, 0.28, { det: 3, amp: 0.05 });
  for (let k = 0; k < 4; k++) { const x = -0.23 + k * 0.155; m.tube(YB31.skin, [[x, -0.34, 0.08], [x * 1.1, -0.66, 0.16], [x * 1.12, -0.86, 0.08]], [0.1, 0.085, 0.065], { seg: 9 }); m.horn(YB31.horn, [[x * 1.12, -0.84, 0.08], [x * 1.14, -1.0, 0.12], [x * 1.1, -1.1, 0.02]], 0.065); }
  m.tube(YB31.skin, [[0.26, -0.18, 0.08], [0.45, -0.38, 0.2], [0.4, -0.58, 0.26]], [0.13, 0.1, 0.06], { seg: 9 });
});
V31B('yb:thigh', (m) => {
  m.tube(ybSkin, [[0, 0.15, 0], [0, -0.5, 0.06], [0, -1.15, 0.04], [0, -1.82, 0]], [0.6, 0.56, 0.43, 0.34], { seg: 18, sub: 7 });
  m.fur([YB31.fur, YB31.fur2], 0, -0.15, 0, 0.6, 0.36, 0.62, { n: 130, len: 0.45, w: 0.08 });
});
V31B('yb:shin', (m) => {
  m.tube(ybSkin, [[0, 0.06, 0], [0, -0.5, -0.06], [0, -1.15, 0], [0, -1.74, 0]], [0.36, 0.45, 0.28, 0.27], { seg: 18, sub: 7 });
  m.loft(YB31.iron, [[-1.62, 0.34, 0.36], [-1.3, 0.37, 0.39], [-1.12, 0.36, 0.38]], { seg: 24, spec: 0.75 });
  m.fur([YB31.fur2, YB31.fur], 0, -1.6, 0, 0.42, 0.16, 0.44, { n: 80, len: 0.24, w: 0.06 });
  v31Crystal(m, 0, -0.1, 0.28, 0, 0.45, 1, 0.5, 0.12, YB31.crys, true);
});
V31B('yb:foot', (m) => {
  m.blob(ybSkin, 0, -0.16, 0.22, 0.42, 0.24, 0.6, { det: 3, amp: 0.06 });
  for (let k = -1; k <= 1; k++) { m.blob(YB31.skinD, k * 0.24, -0.23, 0.74, 0.14, 0.13, 0.2, { det: 2 }); m.horn(YB31.horn, [[k * 0.24, -0.2, 0.86], [k * 0.27, -0.22, 1.06], [k * 0.29, -0.34, 1.14]], 0.085); }
});

/* ---------------- Ateş Devi: a smith-giant of cracked basalt, lava in his seams, obsidian horns and an iron hammer ---------------- */
const ADV31 = { rock: 0x4a3c38, rock2: 0x6a564c, rockD: 0x2c2422, ash: 0x9c928c, lava: 0xff5a14, lava2: 0xffa22a, lava3: 0xffe07a, obs: 0x2a2438, iron: 0x5c6070, ironD: 0x383c48, ironL: 0x9aa0b4, leather: 0x8a4c28, leatherD: 0x54301c, brass: 0xd8a040, smoke: 0x8a807c };
const advRock = (t, a, x, y, z) => { const n = vn3(x * 3.1, y * 3.1, z * 3.1); return n > 0.6 ? ADV31.rock2 : n < 0.36 ? ADV31.rockD : ADV31.rock; };
// a jagged glowing seam through the given points
function v31Seam(m, pts, r, c) { const q = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; q.push([(a[0] + b[0]) / 2 + (hash(i * 7 + a[0] * 31) - 0.5) * 0.18, (a[1] + b[1]) / 2 + (hash(i * 13 + a[1] * 17) - 0.5) * 0.18, (a[2] + b[2]) / 2 + 0.02], b); } m.tube(c || ADV31.lava, q, [r * 0.3, r, r * 0.75, r * 0.25], { seg: 5, sub: 2, glow: true, grain: 0 }); }
const advStone = (m, x, y, z, rx, ry, rz, seed, c) => m.blob(c || advRock, x, y, z, rx, ry, rz, { det: 1, amp: 0.2, freq: 1.8, seed, flat: true, spec: 0.18 });
V31B('adv:torso', (m) => {
  // stumps of legs, then the hunched mass of the trunk
  for (const s of S2) { m.tube(advRock, [[s * 0.66, 1.35, 0], [s * 0.82, 0.72, 0.1], [s * 0.86, 0.12, 0.08]], [0.62, 0.5, 0.56], { seg: 14, flat: true }); advStone(m, s * 0.86, 0.16, 0.28, 0.58, 0.28, 0.72, s + 9); v31Seam(m, [[s * 0.6, 1.1, 0.56], [s * 0.86, 0.75, 0.62], [s * 0.82, 0.4, 0.6]], 0.045); }
  m.loft(ADV31.rockD, [[0.8, 0.9, 0.66], [1.4, 1.12, 0.82], [2.3, 1.5, 0.98], [3.0, 1.62, 0.9], [3.55, 1.0, 0.6], [3.75, 0.4, 0.3]], { seg: 30, sub: 3 });
  for (const s of S2) {
    advStone(m, s * 0.72, 2.62, 0.62, 0.82, 0.62, 0.45, s + 2);   // chest slabs
    advStone(m, s * 1.55, 3.18, -0.02, 0.82, 0.62, 0.76, s + 5);   // shoulders
    advStone(m, s * 0.55, 1.82, 0.6, 0.55, 0.36, 0.36, s + 7);
    advStone(m, s * 0.95, 2.1, -0.55, 0.75, 0.85, 0.55, s + 12);
    for (let k = 0; k < 3; k++) m.horn(ADV31.obs, [[s * (1.45 + k * 0.28), 3.6 - k * 0.14, -0.15], [s * (1.75 + k * 0.34), 4.15 - k * 0.2, -0.25], [s * (1.82 + k * 0.4), 4.62 - k * 0.32, -0.2]], 0.2 - k * 0.035, { spec: 0.9, flat: true, seg: 5 });
    v31Seam(m, [[s * 0.1, 3.15, 1.0], [s * 0.7, 3.25, 0.98], [s * 1.35, 2.95, 0.82]], 0.075);
    v31Seam(m, [[s * 0.12, 2.3, 1.02], [s * 0.85, 2.05, 0.92], [s * 1.35, 2.3, 0.6]], 0.06, ADV31.lava2);
  }
  advStone(m, 0, 2.7, -0.55, 1.25, 1.05, 0.7, 21);
  v31Seam(m, [[0, 3.35, 0.88], [0, 2.75, 1.08], [0.06, 2.2, 1.06]], 0.11, ADV31.lava2);
  m.blob(ADV31.lava3, 0, 2.66, 1.04, 0.2, 0.24, 0.12, { det: 2, amp: 0.1, glow: true, grain: 0 });   // the furnace in his chest
  // apron, belt with brass studs, harness
  m.plate(ADV31.leather, 0, 1.5, 0, 1.28, 1.05, 1.06, -0.66, 1.32, 1.35, 1.25, { t: 0.08, rim: ADV31.leatherD });
  m.loft(ADV31.ironD, [[1.64, 1.22, 0.96], [1.76, 1.3, 1.02], [1.88, 1.2, 0.94]], { seg: 36, sub: 2, spec: 0.7 });
  v31Beads(m, ADV31.brass, 0, 1.76, 0, 1.33, 1.05, -PI, PI * 0.9, 20, 0.08, 0.9);
  m.blob(ADV31.brass, 0, 1.76, 1.1, 0.24, 0.24, 0.1, { det: 2, amp: 0, spec: 0.9 }); m.blob(ADV31.lava2, 0, 1.76, 1.2, 0.09, 0.09, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
  for (const s of S2) m.tube(ADV31.leatherD, [[s * 1.2, 3.62, 0.2], [s * 0.82, 3.0, 1.06], [s * 0.45, 1.9, 1.1]], 0.1, { seg: 7, flatK: 0.4 });
});
V31B('adv:head', (m) => {
  advStone(m, 0, 0.5, -0.02, 0.62, 0.62, 0.56, 31);
  advStone(m, 0, 0.8, 0.34, 0.58, 0.18, 0.26, 33, ADV31.rock2);   // brow
  advStone(m, 0, 0.3, 0.4, 0.42, 0.26, 0.28, 35);
  for (const s of S2) {
    m.blob(0x180806, s * 0.25, 0.59, 0.5, 0.16, 0.11, 0.08, { det: 2, amp: 0 });
    m.blob(ADV31.lava2, s * 0.25, 0.58, 0.56, 0.11, 0.07, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
    m.blob(ADV31.lava3, s * 0.25, 0.58, 0.6, 0.05, 0.045, 0.025, { det: 1, amp: 0, glow: true, grain: 0 });
    m.horn(ADV31.obs, [[s * 0.4, 0.86, 0.1], [s * 0.86, 1.16, 0.0], [s * 1.06, 1.62, 0.1], [s * 0.94, 2.0, 0.34]], 0.19, { spec: 0.9, ridge: { a: 0.14, n: 6 } });
    v31Seam(m, [[s * 0.1, 0.96, 0.52], [s * 0.3, 1.08, 0.3], [s * 0.5, 0.92, 0.3]], 0.035);
  }
  m.blob(0x1a0602, 0, 0.26, 0.64, 0.27, 0.1, 0.06, { det: 2, amp: 0 });
  m.blob(ADV31.lava2, 0, 0.26, 0.66, 0.22, 0.06, 0.04, { det: 2, amp: 0.1, glow: true, grain: 0 });
  for (let k = -2; k <= 2; k++) { m.horn(ADV31.ash, [[k * 0.1, 0.36, 0.68], [k * 0.102, 0.3, 0.72], [k * 0.104, 0.23, 0.69]], 0.042); }
  // beard of smoke and flame, a crest of fire
  for (let k = -4; k <= 4; k++) { const x = k * 0.12, L = 0.55 + (4 - Math.abs(k)) * 0.14; m.tube((t) => mixC(ADV31.rockD, ADV31.smoke, clamp(t * 1.3, 0, 1)), [[x, 0.12, 0.52 - Math.abs(x) * 0.3], [x * 1.2, -0.2, 0.66 - Math.abs(x) * 0.3], [x * 1.35, -L, 0.5 - Math.abs(x) * 0.2]], [0.1, 0.095, 0.006], { seg: 7, ridge: { a: 0.35, n: 4 } }); if (k % 2) m.tube(ADV31.lava2, [[x, 0.02, 0.64], [x * 1.2, -0.28, 0.72], [x * 1.3, -L * 0.75, 0.62]], [0.022, 0.03, 0.003], { seg: 5, glow: true, grain: 0 }); }
  for (let k = -3; k <= 3; k++) { const x = k * 0.14; m.tube((t) => mixC(ADV31.lava, ADV31.lava3, t), [[x, 0.96, -0.02], [x * 1.3, 1.32 - Math.abs(k) * 0.05, -0.16], [x * 1.45 + 0.08, 1.68 - Math.abs(k) * 0.12, -0.42]], [0.085, 0.065, 0.004], { seg: 6, glow: true, grain: 0 }); }
});
function advArm31(m, side, hammer) {
  advStone(m, side * 0.15, -0.28, 0, 0.56, 0.58, 0.54, 41 + side);
  m.tube(advRock, [[side * 0.16, -0.4, 0], [side * 0.22, -1.1, -0.02], [side * 0.2, -1.8, 0.05]], [0.42, 0.34, 0.32], { seg: 12, flat: true });
  advStone(m, side * 0.24, -1.1, 0.04, 0.42, 0.5, 0.42, 43 + side);
  advStone(m, side * 0.2, -1.86, 0.06, 0.4, 0.34, 0.4, 45 + side);
  m.tube(advRock, [[side * 0.2, -1.9, 0.08], [side * 0.2, -2.5, 0.22], [side * 0.2, -3.0, 0.36]], [0.34, 0.46, 0.3], { seg: 12, flat: true });
  m.loft(ADV31.iron, [[-2.86, 0.42, 0.42], [-2.56, 0.5, 0.5], [-2.26, 0.47, 0.47]], { seg: 20, spec: 0.75, pos: [side * 0.2, 0, 0.2], rot: [0, 0, 0] });
  v31Beads(m, ADV31.brass, side * 0.2, -2.56, 0.2, 0.52, 0.52, -PI, PI * 0.8, 10, 0.07, 0.9);
  v31Seam(m, [[side * 0.52, -0.5, 0.3], [side * 0.62, -1.1, 0.3], [side * 0.5, -1.7, 0.34]], 0.055);
  advStone(m, side * 0.2, -3.18, 0.4, 0.42, 0.36, 0.42, 47 + side);
  for (let k = 0; k < 4; k++) advStone(m, side * 0.2 - 0.27 + k * 0.18, -3.34, 0.72, 0.11, 0.17, 0.17, 49 + k, ADV31.rock2);
  if (!hammer) return;
  m.tube(ADV31.leatherD, [[0.2, -3.2, -0.1], [0.2, -3.2, 1.4], [0.2, -3.2, 2.8]], 0.1, { seg: 9, ridge: { a: 0.2, n: 14 } });
  m.blob(ADV31.brass, 0.2, -3.2, -0.14, 0.16, 0.16, 0.16, { det: 2, amp: 0, spec: 0.9 });
  m.loft(ADV31.ironD, [[-0.62, 0.34, 0.34], [-0.5, 0.5, 0.5], [0, 0.44, 0.44], [0.5, 0.5, 0.5], [0.62, 0.34, 0.34]], { seg: 8, sub: 2, spec: 0.8, flat: true, rot: [0, 0, PI / 2], pos: [0.2, -3.2, 3.12] });
  for (const x of [-0.46, 0.46]) m.loft(ADV31.brass, [[-0.05, 0.52, 0.52], [0, 0.56, 0.56], [0.05, 0.52, 0.52]], { seg: 8, sub: 1, spec: 0.9, open: true, rot: [0, 0, PI / 2], pos: [0.2 + x, -3.2, 3.12] });
  for (const s of S2) { m.blob(ADV31.lava2, 0.2 + s * 0.64, -3.2, 3.12, 0.04, 0.24, 0.24, { det: 2, amp: 0, glow: true, grain: 0 }); }
  v31Seam(m, [[-0.14, -3.14, 3.6], [0.2, -3.24, 3.63], [0.55, -3.1, 3.6]], 0.045, ADV31.lava2);
}
V31B('adv:armR', (m) => advArm31(m, 1, true));
V31B('adv:armL', (m) => advArm31(m, -1, false));
